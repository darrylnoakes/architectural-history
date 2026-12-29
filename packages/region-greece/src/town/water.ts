import { P, caique, mix, roundship, type Builder, type SiteProp, type Vec3 } from '@ah/kit';
import { RIVER_HALF, X, ground, riverZ, type P2 } from './plan';
import { Bag, Layers, frame, lowTree, rng } from './small';

/*
 * The torrent's bed, the silted harbour of the old city, and what lies on the shore.
 *
 * The engine fills the torrent's channel with water at y -1.2; for most of the year it is a bed of gravel with a
 * thread of water in it, so a sheet of gravel covers it but for the thread. The bridges' plots lay their own length of
 * bed, and before they are built a dated piece lies there.
 *
 * The inner harbour is dug by a prop inside the rectangle of the sea, so the sea's own water stands in it. After about
 * 600 it fills with silt: first a shallow marsh, and from about 1000 it is level ground.
 */
const BED = -1.05;
const GRAVEL = P.wadiGravel;
const DAMP = mix(P.wadiGravel, P.mud, 0.35);
const BRIDGES: { x: number; half: number; until: number; id: string }[] = [
  { id: 'main', x: X.south, half: 8, until: -1250 }, { id: 'country', x: 330, half: 8, until: -1250 }, { id: 'viaduct', x: X.viaduct, half: 16, until: 2008 },
];
/** Years in which no bridge stands on the main plot: the gravel is laid again there. */
const FORDS: P2[] = [[-1100, 120], [1051, 1640]];
const wander = (x: number) => 1.7 * Math.sin(x * 0.047) + 0.8 * Math.sin(x * 0.4);
function bed(b: Builder, x0: number, x1: number, step: number): void {
  const [G, D] = [new Bag(), new Bag()];
  const n = Math.max(1, Math.round((x1 - x0) / step));
  const sec = (x: number): Vec3[] => {
    const calm = Math.min(1, ...BRIDGES.map((c) => Math.max(0, (Math.abs(x - c.x) - c.half) / 30)));
    const t = wander(x) * calm;
    const z = riverZ(x);
    const e = RIVER_HALF + 0.8;
    const h = 0.05 * Math.sin(x * 1.3);
    return ([[-e, -0.98], [t - 1.3, BED + h], [t - 0.3, BED - 0.4], [t + 0.3, BED - 0.4], [t + 1.3, BED - h], [e, -0.98]] as P2[]).map(([o, y]) => [x, y, z + o]);
  };
  let p = sec(x0);
  for (let i = 1; i <= n; i++) {
    const q = sec(x0 + ((x1 - x0) * i) / n);
    for (const [k, T] of [[0, G], [1, D], [3, D], [4, G]] as const) T.quad(p[k], p[k + 1], q[k + 1], q[k]);
    p = q;
  }
  G.add(b, GRAVEL);
  D.add(b, DAMP);
}
const FAR = 1500;
const gap = (id: string, x: number, half: number, since: number | undefined, until: number): SiteProp => ({ id: `water-bed-${id}`, ...(since === undefined ? {} : { since }), until, build: (b) => bed(b, x - half, x + half, 4) });

/** Oleander, plane and tamarisk along the banks. */
const thicket: SiteProp = {
  id: 'slopes-torrent-thicket',
  build(b) {
    const [L, r] = [new Layers(), rng(41)];
    for (let x = -640; x < 660; x += 8) {
      const [k, h, s, j] = [r(), r(), r() < 0.5 ? 1 : -1, r()];
      const px = x + j * 7;
      if (k > 0.6 || BRIDGES.some((c) => Math.abs(px - c.x) < c.half + 12)) continue;
      const pz = riverZ(px) + s * (RIVER_HALF + 1.8 + j * 1.8);
      if (k < 0.46) lowTree(L, 'bush', px, ground(px, pz), pz, 1.3 + h * 1.5, h);
      else lowTree(L, 'fig', px, ground(px, pz), pz, 5 + h * 4, h);
    }
    L.add(b);
  },
};

// ------------------------------------------------------------------ the silted harbour

/** The basin's outline and its channel to the sea, anticlockwise as seen on a map with north up. */
export const BASIN = { x0: -290, x1: -122, z0: -410, z1: -381, channel: [-134, -122] as P2 };
const wet = mix(P.sand, P.water, 0.35);
const basin: SiteProp = {
  id: 'water-inner-harbour',
  since: -700,
  until: 620,
  build(b) {
    const { x0, x1, z0, z1, channel: [c0, c1] } = BASIN;
    b.dig([[x0, z0], [x0, z1], [x1, z1], [x1, z0]], 2.7, { slope: 5, color: wet });
    b.dig([[c0, -476], [c0, z0 + 6], [c1, z0 + 6], [c1, -476]], 2.7, { slope: 3, color: wet, open: [1, 3] });
    // moles of rough stone at its mouth, and ships at rest
    const L = new Layers();
    const r = rng(8);
    for (const x of [c0 - 4, c1 + 4]) for (let z = -486; z < -468; z += 2.2) L.box(r() < 0.5 ? P.fieldStone : P.limestone, (u, y, v) => [x + u, y, z + v], -1.3 - r() * 0.4, 1.3 + r() * 0.4, -2.6, 0.15 + r() * 0.25, -1.2, 1.2);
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
    const f = frame(X.station, 0, -470.4);
    for (let i = 0; i < 11; i++) L.box(f, -22 + i * 4, -18.05 + i * 4, -2.6, 0.92 + (i % 3) * 0.02, -1.6, 1.6);
    L.add(b, P.limestone);
    for (const x of [-16, 0, 15]) caique(b, [X.station + x, -1.2, -474.6], Math.PI / 2, { len: 8.5, masts: 1, beached: false, sail: false });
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
      const cuts = BRIDGES.map((c) => [c.x - c.half, c.x + c.half]).sort((p, q) => p[0] - q[0]);
      bed(b, -FAR, -700, 40);
      let from = -700;
      for (const [a, c] of cuts) {
        bed(b, from, a, 6);
        from = c;
      }
      bed(b, from, 700, 6);
      bed(b, 700, FAR, 40);
    },
  },
  ...BRIDGES.map((c) => gap(c.id, c.x, c.half, undefined, c.until)),
  ...FORDS.map(([a, c], i) => gap(`ford-${i + 1}`, X.south, 8, a, c)),
  thicket,
  basin,
  marsh,
  boats('early', -2700, -600, [[74, -466.5, 0.2], [88, -467, -0.1], [118, -466, 0.3]], true, 6),
  boats('old-shore', -600, 1862, [[84, -466.5, 0.2], [98, -467, -0.1], [112, -466, 0.3], [240, -466, 0.1]], true),
  boats('gulf-first', -700, 1080, [[-30, -545, 1.2]], false, 6),
  ships('gulf-round', -600, 600, [[60, -560, 1.9], [-180, -600, -1.2]]),
  plainQuay,
  boats('gulf', 1080, 1960, [[30, -540, 1.4], [-160, -580, -1.1], [250, -600, 2]], false, 11),
  boats('new-shore', 1862, 2026, [[84, -466.5, 0.2], [98, -467, -0.1], [300, -466, 0.2], [318, -467, -0.2], [352, -466, 0.1]], true),
];
