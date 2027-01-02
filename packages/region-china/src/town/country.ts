import { P, mix, smoothstep, type Builder, type SiteProp, type Vec3 } from '@ah/kit';
import { GRAND, MOAT, OUT, STREET } from './plan';
import { hills, river, toWater } from './river';
import { LOT, Layers, between, canopy, frame, house, rng, tree, type HouseSort, type TreeSort } from './small';
import { freeIn, lotUntil, onHighway, take } from './taken';

/*
 * Everything outside the walls that is not a plot of the history: the houses of the west suburb, the rows along the
 * station road and north of the railway, the blocks of the new district, the villages of the plain, the fish ponds
 * with their mulberry dykes, the woods, reeds, tea and the rows of trees.
 *
 * Every lot is asked for from `taken.ts`, which knows all plots, roads, rails and waters with their years, and is given
 * for as long as nothing else takes its ground. A group of houses is split into parts that are rebuilt some years apart,
 * so that no single year changes a whole village.
 */
type P2 = [number, number];
type Lie = (x: number, z: number) => number;
interface Spot {
  x: number;
  z: number;
  rot: number;
}
interface Phase {
  from: number;
  /** Until the next phase if not given. */
  to?: number;
  sort: HouseSort | [HouseSort, HouseSort];
  /** The share of the spots that are built on. */
  fill?: number;
  /** Years between one part and the next. */
  spread?: number;
  /** The same for the end of the phase (a fire or a clearance takes all parts at once: 0). */
  ends?: number;
}
const END = 2100;
const props: { id: string; since: number; until: number; draw: ((L: Layers, lie: Lie) => void)[] }[] = [];
const group = new Map<string, (typeof props)[number]>();
function put(id: string, since: number, until: number, draw: (L: Layers, lie: Lie) => void): void {
  const key = `${id}-${since}-${until}`;
  let g = group.get(key);
  if (!g) {
    group.set(key, (g = { id: until >= END ? `${id}-${since}` : key, since, until, draw: [] }));
    props.push(g);
  }
  g.draw.push(draw);
}

/** Houses on a list of spots, age by age. */
function settle(id: string, spots: Spot[], phases: Phase[], parts = 3, gone = END): void {
  const r = rng(id.split('').reduce((t, c) => t * 31 + c.charCodeAt(0), 7) % 100000);
  const per = Math.ceil(spots.length / parts);
  const luck = spots.map(() => r());
  phases.forEach((p, k) => {
    spots.forEach((s, i) => {
      const part = Math.floor(i / per);
      if (((luck[i] * 7.3 + k * 0.37) % 1) > (p.fill ?? 1)) return;
      const sort = typeof p.sort === 'string' ? p.sort : p.sort[(luck[i] * 5.1) % 1 < 0.62 ? 0 : 1];
      const from = Math.round(p.from + part * (p.spread ?? 6));
      const next = phases[k + 1];
      const to = p.to !== undefined ? Math.round(p.to + part * (p.ends ?? p.spread ?? 6)) : next ? Math.round(next.from + part * (next.spread ?? 6)) : END;
      const [w, d] = LOT[sort];
      const free = lotUntil(s.x, s.z, w, d, s.rot, from, 4);
      if (free === null) return;
      const until = Math.min(to, free, gone);
      if (until - from < 9) return;
      take(s.x, s.z, w, d, s.rot, from, until >= END ? Infinity : until);
      const seed = Math.round(luck[i] * 1e5) + k;
      put(id, from, until, (L, lie) => house(L, frame(s.x, lie(s.x, s.z), s.z, s.rot), sort, rng(seed)));
    });
  });
}
const line = (x0: number, z0: number, x1: number, z1: number, step: number, rot: number): Spot[] => {
  const len = Math.hypot(x1 - x0, z1 - z0);
  return Array.from({ length: Math.floor(len / step) + 1 }, (_, i) => ({ x: x0 + ((x1 - x0) * i * step) / len, z: z0 + ((z1 - z0) * i * step) / len, rot }));
};
const grid = (x0: number, z0: number, x1: number, z1: number, dx: number, dz: number, rot = 0): Spot[] => {
  const out: Spot[] = [];
  for (let z = z0; z <= z1; z += dz) for (let x = x0; x <= x1; x += dx) out.push({ x, z, rot });
  return out;
};

const [S, N, E, W] = [0, Math.PI, Math.PI / 2, -Math.PI / 2];

function suburbs(): void {
  // ---- the west suburb, between the moat and the Grand Canal: both sides of its street from the Song. Burnt by the
  // Qing troops themselves in 1860, built again in twenty years. North of the city canal it is kept as an old street
  const west = [-281.9, -258.1] as const;
  for (const [id, z0, z1] of [['suburb-north', -236, -20], ['suburb-south', 20, 232]] as const) {
    const both = (step: number) => [...line(west[0], z0, west[0], z1, step, E), ...line(west[1], z0, west[1], z1, step, W)];
    settle(`${id}-huts`, both(13), [{ from: 640, to: 1010, sort: 'hut', fill: 0.75, spread: 12 }], 3);
    settle(`${id}-shops`, both(5.04), [{ from: 1030, to: 1860, ends: 0, sort: 'shop', fill: 0.94, spread: 14 }], 5);
    // (the burning is one event, the rebuilding goes house by house)
    settle(`${id}-rows`, both(5.04), [{ from: 1867, to: id === 'suburb-north' ? undefined : 1988, ends: 3, sort: 'shop', fill: id === 'suburb-north' ? 0.96 : 0.9, spread: 4 }], id === 'suburb-north' ? 5 : 4);
  }
  settle('suburb-flats', [...line(-285, 46, -285, 210, 42, E), ...line(-254.9, 46, -254.9, 210, 42, W)], [{ from: 1989, sort: 'slab', spread: 3 }], 4);

  // ---- along the station road from 1906: shop rows on its south side, sheds and yards behind the moat's bank
  settle('station-shops', line(-246, -322.2, 246, -322.2, 5.04, N), [{ from: 1909, to: 1987, ends: 1, sort: 'shop', fill: 0.9, spread: 4 }], 6);
  settle('station-flats', line(-232, -318, 240, -318, 43, N), [{ from: 1994, sort: 'slab', spread: 3 }], 4);
  settle('station-sheds', grid(-280, -302, 240, -302, 31, 20), [{ from: 1915, sort: 'shed', to: 1985, ends: 1, fill: 0.7, spread: 5 }], 4);
  // the farther side of the Grand Canal: warehouses from the station's years
  settle('canal-sheds', [...line(-345, -318, -345, -160, 30, E), ...line(-345, -80, -345, -22, 30, E)], [{ from: 1925, to: 1994, sort: 'shed', fill: 0.8, spread: 6 }], 3);

  // ---- north of the railway: single-storey rows of the factories from 1958, flats instead of them from the 1980s
  const north: Spot[] = [-385, -431, -450, -487, -506].flatMap((z) => line(-228, z, 232, z, 37, S));
  settle('workers-rows', north, [{ from: 1956, to: 1981, ends: 1, sort: 'brickrow', fill: 0.85, spread: 3 }], 7);
  settle('workers-flats', [-384, -439, -490, -512].flatMap((z) => line(-226, z, 236, z, 44, S)), [{ from: 1989, sort: 'slab', fill: 0.9, spread: 2 }], 6);
  settle('north-sheds', grid(-262, -640, 290, -640, 34, 24), [{ from: 1988, sort: 'shed', fill: 0.7, spread: 3 }], 4);

  // ---- the new district on the paddies east of the town, from 1994
  settle('district-works', grid(290, -312, 670, -262, 33, 24), [{ from: 1996, sort: 'shed', fill: 0.85, spread: 3 }], 5);
  settle('district-flats', [...grid(284, -226, 500, -166, 44, 28), ...grid(286, 40, 440, 40, 44, 28), ...grid(286, 108, 420, 170, 44, 28), ...grid(290, 200, 450, 228, 44, 28)], [{ from: 1998, sort: 'slab', fill: 0.92, spread: 3 }], 5);
  settle('district-towers', [...grid(548, -222, 680, -90, 34, 33), ...grid(650, 52, 676, 226, 30, 34), ...grid(484, 212, 640, 226, 40, 30)], [{ from: 2008, sort: ['tower', 'office'], fill: 0.95, spread: 2 }], 5);
  settle('district-offices', [...grid(284, -56, 420, -28, 37, 26), ...grid(530, -56, 680, -28, 37, 26), ...grid(484, 44, 640, 62, 37, 26), ...grid(290, -130, 320, -96, 37, 26)], [{ from: 2009, sort: 'office', fill: 0.9, spread: 2 }], 4);
  settle('ring-towers', grid(390, -400, 690, -400, 50, 40), [{ from: 2013, sort: 'tower', fill: 0.75, spread: 3 }], 3);
  settle('ring-flats', grid(376, -460, 690, -460, 45, 30), [{ from: 2005, sort: 'slab', fill: 0.85, spread: 2 }], 3);
  // ---- what is left between the blocks: the vegetable beds of the workers' families, later little gardens and car parks
  settle('yards-north', grid(-248, -546, 296, -290, 26.5, 20), [{ from: 1959, to: 1988, sort: 'beds', fill: 0.62, spread: 2 }, { from: 1993, sort: ['square', 'carpark'], fill: 0.72, spread: 2 }], 7);
  settle('yards-district', grid(270, -238, 690, 232, 26.5, 20), [{ from: 2004, sort: ['square', 'carpark'], fill: 0.72, spread: 2 }], 8);
  settle('yards-suburb', [...grid(-286, 30, -286, 232, 26, 20), ...grid(-254, 30, -254, 232, 26, 20)], [{ from: 1996, sort: 'square', spread: 2 }], 3);
}

// ------------------------------------------------------------------ the villages

/** [name, x, z, how many houses in a row, rows, the year it is first lived in, the year it is cleared for the town]. Houses look south. */
const VILLAGES: [string, number, number, number, number, number, number?][] = [
  ['canal', -460, -46, 7, 2, -380],
  ['south-west', -150, 466, 9, 2, -120],
  ['south', 190, 462, 8, 2, 180],
  ['foot', -640, 470, 7, 2, -420],
  ['east', 560, 332, 8, 2, 60],
  ['north-west', -470, -480, 8, 2, 330, 2003],
  ['north-east', 470, -470, 8, 2, 40, 2001],
  ['north', -90, -560, 8, 2, -200, 1999],
  ['paddies', 470, -20, 7, 2, 240, 2002],
  ['far-east', 640, -170, 7, 2, 420, 1995],
  ['bend', -640, 110, 6, 2, 640],
  ['far-south', -330, 590, 8, 2, 700],
  ['far-south-east', 380, 590, 8, 2, 960],
  ['far-north', 250, -760, 8, 2, 1010],
  ['far-west', -720, -420, 7, 2, 1080],
];
function villages(): void {
  VILLAGES.forEach(([name, x, z, n, rows, since, gone], v) => {
    const r = rng(1229 + v * 17);
    const spots: Spot[] = [];
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < n; i++) spots.push({ x: x + (i - (n - 1) / 2) * 15.2 + between(r, -0.9, 0.9), z: z + (j - (rows - 1) / 2) * 21 + between(r, -1.5, 1.5) + Math.sin((i + v) * 0.9) * 2.5, rot: between(r, -0.07, 0.07) });
    settle(`village-${name}`, spots, [
      { from: since, sort: 'hut', fill: 0.55, spread: 30 },
      { from: 760 + v * 14, sort: ['hut', 'cottage'], fill: 0.8, spread: 25 },
      // fire and flight in the Taiping war left gaps that filled slowly
      { from: 1290 + v * 9, sort: 'cottage', fill: 0.95, to: 1860, spread: 0 },
      { from: 1866 + (v % 5), sort: 'cottage', fill: 0.85, spread: 5 },
      { from: 1982 + (v % 4), sort: ['box', 'box'], fill: 0.95, spread: 3 },
      { from: 2003 + (v % 5), sort: ['box', 'villa'], spread: 4 },
    ], 3, gone);
    // the trees of a village: a camphor at each end, bamboo behind, willows and a pond in front
    const ok = freeIn(since, gone ?? 2026);
    const plant = (sort: TreeSort, dx: number, dz: number, h: number, gap: number) => {
      const [px, pz] = [x + dx, z + dz];
      if (ok(px, pz, gap)) put(`village-green-${name}`, since, gone ?? END, (L, lie) => tree(L, rng(Math.round(px * 9 + pz)), sort, px, lie(px, pz), pz, h));
    };
    const half = (n * 15.2) / 2;
    plant('camphor', -half - 6, 4, 13, 3);
    plant('camphor', half + 5, -6, 11, 3);
    for (let i = 0; i < 9; i++) plant('bamboo', -half + (i * half * 2) / 9 + between(r, 0, 4), -22 - between(r, 0, 5), between(r, 6, 8), 2.4);
    for (let i = 0; i < 5; i++) plant(i % 2 ? 'willow' : 'plum', -half + 8 + (i * half * 2) / 5, 23 + between(r, 0, 4), i % 2 ? 7 : 4.5, 2);
  });
  // new farmhouses in a line along the farm road, on the river's side, from the 1980s
  settle('farm-road-houses', line(-330, 350, 260, 350, 15.5, N), [{ from: 1984, to: 2004, sort: 'box', fill: 0.5, spread: 3 }, { from: 2004, sort: ['box', 'villa'], fill: 0.6, spread: 3 }], 4);
  // greenhouses of plastic sheet on the paddies south of the river
  settle('greenhouses', [...grid(-300, 520, -60, 520, 8.6, 34), ...grid(90, 530, 330, 530, 8.6, 34), ...grid(-480, -250, -400, -250, 8.6, 34)], [{ from: 1992, sort: 'greenhouse', fill: 0.94, spread: 3 }], 6);
}

// ------------------------------------------------------------------ the fish ponds

const DYKE = 3.2;
const WET = mix(P.water, P.paddyWater, 0.45);
/**
 * Fish ponds between raised dykes of their own mud, the dykes planted with mulberries for the silkworms; the worms'
 * droppings feed the fish. A system of the 16th century here. The mulberries go in the 1950s and 1960s, the ponds stay.
 */
function ponds(): void {
  const r = rng(1540);
  const beds: P2[] = [];
  for (let z = -292; z <= 240; z += 30) for (let x = -520; x <= -350; x += 44) beds.push([x, z]);
  for (let z = 500; z <= 560; z += 30) for (let x = -50; x <= 60; x += 44) beds.push([x, z]);
  for (let z = -60; z <= 250; z += 30) for (let x = -700; x <= -600; x += 44) beds.push([x, z]);
  beds.forEach(([x, z], i) => {
    const from = 1560 + Math.floor(i / 6) * 9;
    const [w, d] = [43, 29];
    const free = lotUntil(x, z, w, d, 0, from, 7);
    if (free === null || hills(x, z) > 0.05) return;
    const until = Math.min(free, END);
    take(x, z, w, d, 0, from, until >= END ? Infinity : until);
    put('fish-ponds', from, until, (L, lie) => {
      const f = frame(x, lie(x, z), z);
      const [u, v, e] = [w / 2, d / 2, DYKE];
      const bank = 0x8c8a5c;
      // the dykes: a ring of sloping ground round the water
      const T = L.of(bank);
      const ring = (k: number, y: number): Vec3[] => [f(-u + k, y, v - k), f(u - k, y, v - k), f(u - k, y, -v + k), f(-u + k, y, -v + k)];
      const [a, b, c, g] = [ring(0, -0.05), ring(0.9, 0.55), ring(e - 0.9, 0.55), ring(e, 0.1)];
      for (const [p, q] of [[a, b], [b, c], [c, g]]) for (let s = 0; s < 4; s++) T.quad(p[s], p[(s + 1) % 4], q[(s + 1) % 4], q[s]);
      L.of(WET).quad(...(ring(e - 0.5, 0.16) as [Vec3, Vec3, Vec3, Vec3]));
    });
    const last = Math.min(until, 1952 + (i % 5) * 4);
    const seed = Math.floor(r() * 1e5);
    put('mulberry-dykes', from, last, (L, lie) => {
      const q = rng(seed);
      const y = lie(x, z) + 0.5;
      for (let s = -w / 2 + 3; s < w / 2; s += 5.2) for (const k of [-1, 1]) tree(L, q, 'mulberry', x + s, y, z + k * (d / 2 - DYKE / 2), between(q, 2.4, 3.1));
    });
  });
}

// ------------------------------------------------------------------ woods, reeds, tea, rows of trees

/** Copses of the plain: [x, z, radius, until]. The wood of the marshes goes field by field as the polders are laid out. */
const COPSES: [number, number, number, number][] = [];
{
  const r = rng(514);
  for (let i = -8; i <= 8; i++) for (let j = -8; j <= 8; j++) {
    const [x, z] = [60 + i * 105 + between(r, -38, 38), -60 + j * 105 + between(r, -38, 38)];
    const [k, far] = [r(), Math.hypot(x - 20, z + 20)];
    if (far > 980 || hills(x, z) > 2) continue;
    // (near the city the fields come first; inside the walls it all goes with their building)
    const until = Math.abs(x) < 250 && z > -290 && z < 270 ? -520 : far < 400 ? -380 + k * 620 : k < 0.25 ? -340 + k * 1200 : k < 0.6 ? 180 + k * 400 : k < 0.9 ? 560 + k * 420 : Infinity;
    COPSES.push([x, z, between(r, 24, 44), Math.round(until / 20) * 20]);
  }
}
/** How much of a wood covers a point in a year. */
export const wooded = (x: number, z: number, year: number): number => {
  let most = 0;
  for (const [cx, cz, rad, until] of COPSES) {
    const d = Math.hypot(x - cx, z - cz);
    if (d < rad + 8 && year < until) most = Math.max(most, 1 - smoothstep(rad - 4, rad + 8, d));
  }
  return most;
};

/** The marsh: clumps of reeds and alders on the undrained land between the copses, gone as the polders are laid out. */
function marsh(): void {
  const q = rng(610);
  const phases = [-520, -60, 300, 600];
  const ok = phases.map((to) => freeIn(-600, to));
  for (let i = 0; i < 1500; i++) {
    const [x, z, k] = [60 + between(q, -620, 620), -60 + between(q, -620, 620), q()];
    // wet ground lies in patches
    if (Math.sin(x * 0.021 + Math.sin(z * 0.017) * 2) + Math.cos(z * 0.024 + x * 0.006) < 0.35 || wooded(x, z, -599) > 0.3) continue;
    const city = Math.abs(x) < 250 && z > -290 && z < 270;
    const n = city ? 0 : Math.hypot(x, z) < 330 ? 1 : k < 0.5 ? 2 : 3;
    if (!ok[n](x, z, 1.2)) continue;
    const big = between(q, 1.3, 2.6);
    const turn = q() * 3;
    put('marsh', -600, phases[n], (L, lie) => {
      const y = lie(x, z) - 0.1;
      if (k > 0.93) return tree(L, rng(i), 'willow', x, y, z, 5 + big);
      const T = L.of(k < 0.4 ? 0x8f9a55 : k < 0.7 ? 0x7c8f4c : 0xa59a62);
      for (let m = 0; m < 3; m++) {
        const a = turn + m * 1.05;
        const [u, v] = [Math.cos(a) * big, Math.sin(a) * big];
        T.tri([x - u, y, z - v], [x + u, y, z + v], [x + u * 0.4, y + big, z + v * 0.5]);
        T.tri([x + u, y, z + v], [x - u, y, z - v], [x - u * 0.5, y + big * 0.85, z - v * 0.4]);
      }
    });
  }
}

function woods(): void {
  COPSES.forEach(([cx, cz, rad, until], i) => {
    const q = rng(77 + i);
    const ok = freeIn(-600, until === Infinity ? 2026 : until);
    const id = `woods-${cx < 20 ? 'w' : 'e'}${cz < 0 ? 'n' : 's'}`;
    const n = Math.round((rad * rad) / 38);
    for (let k = 0; k < n; k++) {
      const [a, m] = [q() * 6.283, Math.sqrt(q()) * rad];
      const [x, z] = [cx + Math.cos(a) * m, cz + Math.sin(a) * m];
      const s = q();
      if (!ok(x, z, 2.5) || (Math.abs(x) < 185 && Math.abs(z) < 95)) continue;
      put(id, -600, until === Infinity ? END : until, (L, lie) => tree(L, rng(i * 100 + k), s < 0.2 ? 'willow' : s < 0.45 ? 'camphor' : 'round', x, lie(x, z), z, 8 + s * 6));
    }
  });
  // ---- the hills: pines above, bamboo in the folds; from the Tang tea in rows on the lower slopes, with plums and loquats
  const q = rng(1010);
  const ok = freeIn(-600, 2026);
  for (let k = 0; k < 800; k++) {
    const [x, z] = [-1010 + between(q, -440, 470), 610 + between(q, -470, 330)];
    const y = hills(x, z);
    const [s, h] = [q(), q()];
    if (y < 3.5 || !ok(x, z, 3)) continue;
    const far = Math.hypot(x + 760, z - 420) > 260;
    if (far && s < 0.45) continue;
    const tea = y < 15 && x > -930;
    const band: [number, number] = tea ? [-600, 860] : [-600, END];
    put(tea ? 'hill-foot-woods' : 'hill-woods', ...band, (L, lie) => {
      if (far) canopy(L, rng(k), x, lie(x, z), z, 7 + h * 3, 6 + h * 3);
      else tree(L, rng(k), s < 0.6 ? 'pine' : s < 0.8 ? 'bamboo' : 'round', x, lie(x, z), z, 7 + h * 5);
    });
  }
  // the tea: hedges along the slope
  for (let k = 0; k < 12; k++) {
    const rad = 455 - k * 11;
    for (let a = -1.15; a < -0.1; a += 0.034) {
      const at = (t: number): P2 => [-1010 + Math.cos(t) * rad, 610 + Math.sin(t) * rad];
      const [x, z] = at(a + 0.015);
      if (hills(x, z) < 1 || Math.abs(Math.sin(a * 9 + k * 0.2)) < 0.16 || !ok(x, z, 2) || !ok(...at(a), 2) || !ok(...at(a + 0.03), 2)) continue;
      put('hill-tea', 860, END, (L, lie) => {
        const [p, e] = [at(a), at(a + 0.03)];
        const [y0, y1] = [lie(...p), lie(...e)];
        const T = L.of(k % 2 ? 0x4f7a3a : 0x5a8642);
        const [nx, nz] = [Math.cos(a) * 0.8, Math.sin(a) * 0.8];
        for (const s of [-1, 1]) {
          const base = (p2: P2, y: number): Vec3 => [p2[0] + nx * s, y - 0.2, p2[1] + nz * s];
          const top = (p2: P2, y: number): Vec3 => [p2[0], y + 0.95, p2[1]];
          if (s > 0) T.quad(base(p, y0), top(p, y0), top(e, y1), base(e, y1));
          else T.quad(top(p, y0), base(p, y0), base(e, y1), top(e, y1));
        }
      });
      if (k % 4 === 2 && q() < 0.3) put('hill-orchard', 1060, END, (L, lie) => tree(L, rng(Math.round(x)), 'plum', x, lie(x, z), z, 4.2));
    }
  }
}

/** Reeds in the shallows, and willows on the banks of the river. */
function banks(): void {
  const q = rng(408);
  const ok = freeIn(-600, 2026);
  const dry = freeIn(1100, 2026);
  for (let i = 0; i + 1 < river.path.length; i++) {
    const [[ax, az, h], [bx, bz]] = [river.path[i], river.path[i + 1]];
    const len = Math.hypot(bx - ax, bz - az);
    if (Math.abs((ax + bx) / 2) > 900) continue;
    const [nx, nz] = [-(bz - az) / len, (bx - ax) / len];
    for (let s = 0; s < len; s += 3.4) for (const side of [-1, 1]) {
      if (Math.sin((s + i * 90) * 0.05 * side) < 0.1 - q() * 0.35) continue;
      // find the water's edge from the middle line outward
      let m = h - 4;
      const at = (d: number): P2 => [ax + ((bx - ax) * s) / len + nx * side * d, az + ((bz - az) * s) / len + nz * side * d];
      while (m < h + 9 && toWater(...at(m)) < -0.4) m += 0.7;
      const [x, z] = at(m);
      if (Math.abs(toWater(x, z)) > 2 || onHighway(x, z, 2) || (Math.abs(x - 45) < 8 && z > 360) || (Math.abs(x + 313) < 18 && z > 350 && z < 396) || (Math.abs(z + 100) < 9 && x < -760)) continue;
      const [tone, turn, big] = [q(), q() * 3, between(q, 1.5, 2.6)];
      put('reeds', -600, END, (L) => {
        const T = L.of(tone < 0.5 ? 0x8f9a55 : tone < 0.8 ? 0x7f9350 : 0xa89a62);
        for (let k = 0; k < 2; k++) {
          const a = turn + k * 1.5;
          const [u, v] = [Math.cos(a) * big * 0.7, Math.sin(a) * big * 0.7];
          const y = -1.35;
          T.tri([x - u, y, z - v], [x + u, y, z + v], [x + u * 0.5, y + big, z + v * 0.6]);
          T.tri([x + u, y, z + v], [x - u, y, z - v], [x - u * 0.4, y + big * 0.9, z - v * 0.5]);
        }
      });
      const [wx, wz] = at(m + 7);
      if (q() < 0.13 && ok(wx, wz, 1.5) && dry(wx, wz, 2)) put('trees-river', 700, END, (L, lie) => tree(L, rng(Math.round(wx)), 'willow', wx, lie(wx, wz), wz, between(rng(Math.round(wz)), 6, 9)));
    }
  }
}

/** Trees in rows: along the old highway from the 1930s, the deep slim redwoods of every canal and country road from about 1970. */
function rows(): void {
  const plant = (id: string, from: number, to: number, sort: TreeSort, h: number, a: P2, b: P2, step: number) => {
    const ok = freeIn(from, to);
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    for (let s = 0; s <= len; s += step) {
      const [x, z] = [a[0] + ((b[0] - a[0]) * s) / len, a[1] + ((b[1] - a[1]) * s) / len];
      if (!ok(x, z, 0.6)) continue;
      put(id, from, to >= 2026 ? END : to, (L, lie) => tree(L, rng(Math.round(x * 3 + z)), sort, x, lie(x, z), z, h * between(rng(Math.round(x + z * 5)), 0.85, 1.12)));
    }
  };
  for (const s of [-1, 1]) {
    plant('trees-motor-road', 1936, 1985, 'camphor', 9, [-345, -334 + s * 8], [-430, -334 + s * 8], 13);
    plant('trees-motor-road', 1936, 1985, 'camphor', 9, [-430, -334 + s * 8], [-600, -330 + s * 8], 13);
    plant('trees-motor-road', 1936, 1985, 'camphor', 9, [265, -334 + s * 8], [700, -331 + s * 8], 13);
    plant('trees-farm-road', 1971, 2026, 'redwood', 12, [-340, 300 + s * 6.5], [660, 300 + s * 6.5], 8);
    plant('trees-lake-road', 1972, 1995, 'redwood', 12, [-340, -105 + s * 8], [-770, -101 + s * 8], 8);
    plant('trees-lake-road-new', 1997, 2026, 'redwood', 12, [-400, -105 + s * 14], [-770, -101 + s * 14], 9);
    plant('trees-south-road', 1973, 2026, 'redwood', 12, [45 + s * 8, 430], [45 + s * 8, 480], 8);
    plant('trees-south-road', 1973, 2026, 'redwood', 12, [45 + s * 8, 480], [70 + s * 8, 640], 8);
    plant('trees-grand-canal', 1974, 2026, 'redwood', 13, [(GRAND.west[0] + GRAND.west[1]) / 2 + s * 20.5, -400], [(GRAND.west[0] + GRAND.west[1]) / 2 + s * 20.5, -900], 8);
    // shelter belts beside the expressway
    for (const d of [34, 41]) {
      plant('belt-expressway', 1999, 2026, 'redwood', 10, [-550 + s * d, -600], [-560 + s * d, -380], 9);
      plant('belt-expressway', 1999, 2026, 'redwood', 10, [-560 + s * d, -300], [-551 + s * d, -130], 9);
      plant('belt-expressway-south', 2001, 2026, 'redwood', 10, [-540 + s * d, 450], [-460 + s * d, 720], 9);
    }
    plant('trees-ring', 2006, 2026, 'round', 7, [-300, -532 + s * 22], [700, -532 + s * 22], 12);
  }
  // the banks of the city canal west of the town, and of the moat on the land side
  for (const s of [-1, 1]) plant('trees-city-canal', 900, 2026, 'willow', 7.5, [-340, s * 13.5], [-730, s * 13.5], 19);
  plant('trees-moat', 1080, 2026, 'willow', 7, [MOAT.west[0] + 10, MOAT.north[0] - 4.5], [MOAT.east[1], MOAT.north[0] - 4.5], 21);
  plant('trees-south-bank', 1080, 2026, 'willow', 7, [-320, GRAND.south[1] + 4], [660, GRAND.south[1] + 4], 23);
  plant('trees-station-road', 1932, 2026, 'camphor', 8.5, [-292, OUT.stationRoad + 6.4], [250, OUT.stationRoad + 6.4], 14);
  // parks of the new century: the strip between the moat and the station road, round the lake, between the blocks of the district
  const park = (id: string, from: number, x0: number, x1: number, z0: number, z1: number, n: number, seed: number) => {
    const r = rng(seed);
    const ok = freeIn(from, 2026);
    for (let k = 0; k < n; k++) {
      const [x, z, s] = [between(r, x0, x1), between(r, z0, z1), r()];
      if (ok(x, z, 2.2)) put(id, from, END, (L, lie) => tree(L, rng(k + seed), s < 0.4 ? 'round' : s < 0.6 ? 'plum' : s < 0.8 ? 'camphor' : 'redwood', x, lie(x, z), z, 5 + s * 4));
    }
  };
  park('park-moat', 2002, -290, 250, -316, -291, 90, 21);
  park('park-suburb', 1995, -297, -245, 22, 236, 60, 22);
  park('park-north', 1992, -250, 290, -530, -372, 130, 23);
  park('park-district', 2001, 262, 690, -235, 230, 300, 24);
  park('park-trumpet', 1998, -560, -345, 40, 212, 90, 27);
  park('park-trumpet', 1998, -690, -565, 110, 260, 50, 28);
  park('park-lake', 2008, 455, 650, 190, 250, 40, 25);
  park('yards-north', 1960, -250, 250, -520, -372, 60, 26);
}

/** How much of the land is farmed: no crops in the suburb, by the station, in the district, in woods or between the ramps. */
export const fertile = (x: number, z: number, year = 1000): number => {
  let k = 1 - wooded(x, z, year);
  const inside = (x0: number, x1: number, z0: number, z1: number) => {
    const d = Math.min(x - x0, x1 - x, z - z0, z1 - z);
    if (d > -6) k = Math.min(k, 1 - smoothstep(-6, 4, d));
  };
  k = Math.min(k, 1 - smoothstep(1.5, 5, hills(x, z)));
  if (year > 600) inside(GRAND.west[1], MOAT.west[0], -290, 240);
  if (year > 900) inside(MOAT.west[0], 250, OUT.stationRoad, MOAT.north[0]);
  if (year > 1900) inside(-300, 260, -378, MOAT.north[0]);
  if (year > 1950) inside(-262, 262, -525, -370);
  if (year > 1985) {
    inside(-262, 300, -660, -500);
    // (the loop and the ramps of the trumpet, and the ground round the toll plaza)
    inside(-565, -335, 104, 215);
    inside(-418, -332, STREET.N2, 110);
    inside(-700, -560, 110, 260);
  }
  if (year > 2000) {
    inside(258, 720, -500, 236);
    inside(-400, 720, -575, -495);
  }
  return k;
};

/** Called once, by the site, when the plots have taken their ground (`takePlots`). */
export function countryProps(): SiteProp[] {
  suburbs();
  villages();
  ponds();
  woods();
  marsh();
  banks();
  rows();
  return props.map((g): SiteProp => ({
    id: g.id,
    since: g.since,
    ...(g.until >= END ? {} : { until: g.until }),
    build(b: Builder, ground: Lie) {
      const L = new Layers();
      for (const d of g.draw) d(L, ground);
      L.add(b);
    },
  }));
}
