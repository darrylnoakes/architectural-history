import { P, barStones, caique, mix, reedBed, roundship, tint, type Builder, type SiteProp, type Vec3 } from '@ah/kit';
import { BRIDGES, X, Z, field, ground, type P2 } from './plan';
import { Bag, Layers, frame, lowTree, rng } from './small';

/*
 * The torrent's bed, the silted harbour of the old city, and what lies on the shore.
 *
 * The engine fills the torrent's channel with water at y -1.2; for most of the year it is a bed of gravel with a
 * thread of water that winds from side to side in it, so a sheet of gravel covers it but for the thread. The bridges'
 * plots lay their own length of bed, and while no bridge stands a dated piece lies there. Near the sea the water stands
 * open and reeds grow in it.
 *
 * The inner harbour is dug by a prop inside the rectangle of the sea, so the sea's own water stands in it. After about
 * 600 it fills with silt: first a shallow marsh, and from about 1000 it is level ground.
 */
const BED = -1.05;
const GRAVEL = mix(P.wadiGravel, P.limestone, 0.25);
const DAMP = mix(P.wadiGravel, P.mud, 0.35);
const course = field.courses[0];
/** Distance along the torrent of the place nearest a point. */
const sAt = (x: number, z: number): number => field.along(x, z);
/** Where each bridge's own bed lies, with the years in which it does (the engine's ground shows between them). */
const CUTS: { id: string; s: number; half: number; spans: [number | undefined, number][] }[] = [
  { id: 'main', ...BRIDGES.main, half: 8, spans: [[undefined, -1250], [-1100, 120], [1051, 1640]] as [number | undefined, number][] },
  { id: 'country', ...BRIDGES.country, half: 8, spans: [[undefined, -1250]] as [number | undefined, number][] },
  { id: 'west', ...BRIDGES.west, half: 8, spans: [[undefined, 120]] as [number | undefined, number][] },
  { id: 'coast', ...BRIDGES.coast, half: 8, spans: [[undefined, 1640]] as [number | undefined, number][] },
  { id: 'viaduct', ...BRIDGES.motorway, half: 15, spans: [[undefined, 2014]] as [number | undefined, number][] },
].map(({ id, x, z, half, spans }) => ({ id, s: sAt(x, z), half, spans })).sort((a, b) => a.s - b.s);
/** The places where the gravel ends and the marsh begins. */
const MOUTH = sAt(-390, -292);
const rows = Array.from({ length: course.n }, (_, i) => ({ s: course.s[i], x: course.x[i], z: course.z[i], half: course.half[i], dx: course.dx[i], dz: course.dz[i] })).filter((q) => q.s <= MOUTH + 8);
const row = (s: number): { x: number; z: number; half: number; nx: number; nz: number } => {
  let i = 1;
  while (i + 1 < rows.length && rows[i].s < s) i++;
  const [p, q] = [rows[i - 1], rows[i]];
  const t = Math.min(1, Math.max(0, (s - p.s) / (q.s - p.s || 1)));
  const [dx, dz] = [p.dx + (q.dx - p.dx) * t, p.dz + (q.dz - p.dz) * t];
  return { x: p.x + (q.x - p.x) * t, z: p.z + (q.z - p.z) * t, half: p.half + (q.half - p.half) * t, nx: -dz, nz: dx };
};
function bed(b: Builder, s0: number, s1: number, step: number): void {
  const [G, D, K] = [new Bag(), new Bag(), new Bag()];
  const n = Math.max(1, Math.round((s1 - s0) / step));
  const sec = (s: number): Vec3[] => {
    const q = row(s);
    const calm = Math.min(1, ...CUTS.map((c) => Math.max(0, (Math.abs(s - c.s) - c.half) / 26)));
    const t = (0.58 * Math.sin(s * 0.041) + 0.22 * Math.sin(s * 0.13 + 1)) * (q.half - 2.6) * calm;
    const e = q.half + 0.5;
    const h = 0.06 * Math.sin(s * 0.9);
    // (the bank on the thread's far side is a bar: higher, and paler)
    const [l, r] = [-0.97 + Math.max(0, t) * 0.05, -0.97 + Math.max(0, -t) * 0.05];
    return ([[-e, l], [(t - e) / 2 - 0.6, l + 0.03 + h], [t - 1.5, BED], [t - 0.4, BED - 0.45], [t + 0.4, BED - 0.45], [t + 1.5, BED], [(t + e) / 2 + 0.6, r + 0.03 - h], [e, r]] as P2[]).map(([o, y]) => [q.x + q.nx * o, y, q.z + q.nz * o]);
  };
  let p = sec(s0);
  for (let i = 1; i <= n; i++) {
    const q = sec(s0 + ((s1 - s0) * i) / n);
    for (const [k, T] of [[0, K], [1, G], [2, D], [4, D], [5, G], [6, K]] as const) T.quad(p[k], q[k], q[k + 1], p[k + 1]);
    p = q;
  }
  G.add(b, GRAVEL);
  D.add(b, DAMP);
  K.add(b, tint(GRAVEL, 0.05));
}

/** Oleander, plane and tamarisk along the banks, as the ages leave them standing. */
const CLEAR = [[-145, 262, 22], [-145, 318, 22], [330, 262, 20], [330, 318, 20], [-440, 155, 26], [-385, -242, 26], [-387, -170, 18], [-411, -138, 26], [-600, -48, 40], [-332, -240, 24]];
const thicket: SiteProp = {
  id: 'slopes-torrent-thicket',
  build(b) {
    const [L, r] = [new Layers(), rng(41)];
    for (let s = 20; s < field.length() - 70; s += 6.5) for (const side of [1, -1] as const) {
      const [k, h, j] = [r(), r(), r()];
      if (k > 0.68) continue;
      const big = k < 0.13;
      const q = field.beside(s + j * 5, side, big ? 3.4 + j * 2 : 1.2 + j * 1.6);
      if (CLEAR.some(([x, z, d]) => Math.hypot(q.x - x, q.z - z) < d) || field.edge(q.x, q.z) < 0.8 || Math.hypot(q.x - 50, q.z + 20) > 760) continue;
      const y = ground(q.x, q.z);
      if (big) lowTree(L, 'street', q.x, y, q.z, 8 + h * 5, h);
      else {
        lowTree(L, 'bush', q.x, y, q.z, 1.2 + h * 1.3, h);
        // oleander in flower
        if (k > 0.45) L.heap(h < 0.7 ? 0xc9788f : 0xe9dfda, frame(q.x, y, q.z), 0.1, 0.1, [[0, 0.95 + h * 0.9], [0.5, 1.15 + h], [0, 1.5 + h * 1.3]], 5);
      }
    }
    L.add(b);
  },
};
const stones: SiteProp = {
  id: 'water-bars',
  build(b) {
for (let s = 40, i = 0; s < MOUTH - 20; s += 52, i++) {
      if (CUTS.some((c) => Math.abs(s - c.s) < c.half + 14)) continue;
      const q = field.beside(s, i % 2 ? 1 : -1, -2.6);
      barStones(b, () => -0.98, [q.x, q.z], 9, 3, { n: 14, yaw: q.yaw, seed: i + 3, color: GRAVEL });
    }
  },
};

// ------------------------------------------------------------------ the silted harbour

/** The basin's outline and its channel to the sea, anticlockwise as seen on a map with north up. */
export const BASIN = { x0: -290, x1: -122, z0: -280, z1: -251, channel: [-134, -122] as P2 };
const wet = mix(P.sand, P.water, 0.35);
const basin: SiteProp = {
  id: 'water-inner-harbour',
  since: -700,
  until: 620,
  build(b) {
    const { x0, x1, z0, z1, channel: [c0, c1] } = BASIN;
    b.dig([[x0, z0], [x0, z1], [x1, z1], [x1, z0]], 2.7, { slope: 5, color: wet });
    b.dig([[c0, -346], [c0, z0 + 6], [c1, z0 + 6], [c1, -346]], 2.7, { slope: 3, color: wet, open: [1, 3] });
    // moles of rough stone at its mouth, and ships at rest
    const L = new Layers();
    const r = rng(8);
    for (const x of [c0 - 4, c1 + 4]) for (let z = -356; z < -338; z += 2.2) L.box(r() < 0.5 ? P.fieldStone : P.limestone, (u, y, v) => [x + u, y, z + v], -1.3 - r() * 0.4, 1.3 + r() * 0.4, -2.6, 0.15 + r() * 0.25, -1.2, 1.2);
    L.add(b);
  },
};
const marsh: SiteProp = {
  id: 'water-marsh',
  since: 620,
  until: 1000,
  build(b) {
    const { x0, x1, z0, z1 } = BASIN;
    b.dig([[x0 + 10, z0 + 5], [x0 + 14, z1 - 3], [x1 - 40, z1 - 4], [x1 - 34, z0 + 6]], 2.05, { slope: 9, color: mix(P.mud, P.summerGrass, 0.3) });
    const [L, r] = [new Layers(), rng(77)];
    for (let i = 0; i < 90; i++) {
      const [x, z, h] = [x0 + r() * (x1 - x0 - 20), r() < 0.5 ? z0 + 5 + r() * 6 : z1 - 4 - r() * 6, r()];
      L.heap(mix(P.reedMat, P.oliveLeaf, 0.3 + h * 0.3), (u, y, v) => [x + u, ground(x, z) - 0.7 + y, z + v], 0, 0, [[0.5, 0], [0.7, 1.1 + h], [0, 1.8 + h]], 5);
    }
    L.add(b);
  },
};

// ------------------------------------------------------------------ boats on the shingle and on the gulf

const boats = (id: string, since: number, until: number, at: [x: number, z: number, rot: number][], beached: boolean, len = 7.5): SiteProp => ({
  id: `boats-${id}`, since, until,
  build(b) {
    at.forEach(([x, z, rot], i) => {
      const y = beached ? Math.max(ground(x, z), 0) : -1.2;
      caique(b, [x, y, z], rot, { len: len + (i % 3) * 0.8, masts: 1, beached, sail: false });
    });
  },
});
/** A plain quay of squared stone, where the steamers' quay was until 1928. */
const plainQuay: SiteProp = {
  id: 'quay-plain', since: 1931, until: 1968,
  build(b) {
    const L = new Bag();
    const f = frame(X.station, 0, -340.4);
    for (let i = 0; i < 11; i++) L.box(f, -22 + i * 4, -18.05 + i * 4, -2.6, 0.92 + (i % 3) * 0.02, -1.6, 1.6);
    L.add(b, P.limestone);
    for (const x of [-16, 0, 15]) caique(b, [X.station + x, -1.2, -344.6], Math.PI / 2, { len: 8.5, masts: 1, beached: false, sail: false });
  },
};
const ships = (id: string, since: number, until: number, at: [number, number, number][]): SiteProp => ({
  id: `boats-${id}`, since, until,
  build: (b) => at.forEach(([x, z, rot]) => roundship(b, [x, -1.2, z], rot, { sail: true, len: 13 })),
});
export const waterProps: SiteProp[] = [
  {
    id: 'water-bed',
    build(b) {
      let from = 0;
      for (const c of CUTS) {
        bed(b, from, c.s - c.half, 6);
        from = c.s + c.half;
      }
      bed(b, from, MOUTH, 6);
    },
  },
  ...CUTS.flatMap((c) => c.spans.map(([since, until], i): SiteProp => ({ id: `water-bed-${c.id}${i ? `-${i}` : ''}`, ...(since === undefined ? {} : { since }), until, build: (b) => bed(b, c.s - c.half, c.s + c.half, 4) }))),
  thicket,
  stones,
  {
    id: 'water-mouth-reeds',
    build(b) {
      for (const [s, side] of [[-26, 1], [-12, -1], [2, 1], [14, -1], [24, 1]] as const) reedBed(b, field.line(MOUTH + s - 11, MOUTH + s + 11, side, -1.2), { w: 3, seed: s + 40, density: 0.7 });
    },
  },
  basin,
  marsh,
  boats('early', -2700, -600, [[74, -336.5, 0.2], [88, -337, -0.1], [118, -336, 0.3]], true, 6),
  boats('old-shore', -600, 1862, [[84, -336.5, 0.2], [98, -337, -0.1], [112, -336, 0.3], [240, -336, 0.1]], true),
  boats('gulf-first', -700, 1080, [[-30, -415, 1.2]], false, 6),
  ships('gulf-round', -600, 600, [[60, -430, 1.9], [-180, -470, -1.2]]),
  plainQuay,
  boats('gulf', 1080, 1960, [[30, -410, 1.4], [-160, -450, -1.1], [250, -470, 2]], false, 11),
  boats('new-shore', 1862, 1886, [[84, -336.5, 0.2], [98, -337, -0.1], [300, -338, 0.2], [318, -338, -0.2]], true),
  boats('west-shore', 1886, 1931, [[14, -336.5, 0.2], [30, -337, -0.1], [318, -338, -0.2], [300, -338, 0.1]], true),
  boats('beach', 1931, 2026, [[-120, -337, 0.2], [-132, -336.5, -0.1]], true),
];
