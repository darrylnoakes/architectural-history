import { P, mix, tint, type SiteProp } from '@ah/kit';
import { eras } from '../eras';
import { plots } from '../plots';
import { MOUND, SYNAGOGUE, ground, rim, type P2 } from './plan';
import { block, sizeOf, stays, strips, type Block } from './sizes';
import { roads } from './roads';
import { Layers, awning, frame, jars, lowCar, lowPear, lowTree, oven, pen, plainHouse, rng, rubble, stones, straw, wood, type Fr, type LowTree } from './small';
import { freeIn, reserve } from './taken';
import { WALLED } from './wallground';

/*
 * The insides of the blocks: what lies between and behind the houses of the town in each age.
 *
 * `fill` looks for free rectangles on the settled ground, the largest first, and gives each a use of its age: walled
 * vegetable gardens, a few fruit trees in a wall, a vine on poles, a beaten yard with its oven, a pen with its dung heap,
 * a threshing or drying floor, a well, a ruined house that nobody has cleared, and from the 1950s car parks, sheds,
 * washing lines and playgrounds. Blind alleys lead in from the lanes. The places tried are the same in every age, so a
 * garden stays where it is until something is built on it. Ruins lie only where a house has stood before.
 *
 * Nothing here is placed by hand: a plot or a road may be moved, and the gardens make room.
 */
const END = 2026;
type Use = 'garden' | 'grove' | 'arbour' | 'yard' | 'pen' | 'floor' | 'well' | 'ruin' | 'waste' | 'pits' | 'cars' | 'shed' | 'washing' | 'play' | 'scrub';
type Shares = Partial<Record<Use, number>>;
type Area = readonly [x0: number, x1: number, z0: number, z1: number];
const HILL: Area = [98, 332, -84, 42];
const CROSS: Area = [-34, 78, -152, 106];
const TOWN: Area = [-214, 78, -153, 104];

const VILLAGE: Shares = { garden: 1, grove: 1.4, yard: 4, pen: 2.2, floor: 0.7, waste: 1, pits: 1.6 };
const HAMLET: Shares = { ruin: 3, waste: 1.6, garden: 1.6, grove: 2, yard: 2, pen: 1.8, floor: 0.6, pits: 0.6 };
const JUDAEAN: Shares = { garden: 3, grove: 2.6, arbour: 1.4, yard: 3, pen: 1.2, well: 0.5, floor: 0.4 };
const FULL: Shares = { garden: 3.4, grove: 2.6, arbour: 1.6, yard: 2.8, pen: 0.8, well: 0.6, floor: 0.4 };
const SHAKEN: Shares = { ruin: 4.5, garden: 1.6, grove: 1.2, yard: 1.8, pen: 1, waste: 2.4, well: 0.3 };
const OLD_TOWN: Shares = { ruin: 2.4, garden: 3, grove: 2.8, arbour: 1, yard: 2, pen: 1.4, floor: 0.5, well: 0.5, waste: 1 };
const LATE: Shares = { ruin: 1.4, garden: 3.2, grove: 3.2, arbour: 1.2, yard: 2.2, pen: 1, well: 0.5, waste: 0.6 };
const FIFTIES: Shares = { ruin: 4, waste: 2.4, garden: 1.6, grove: 2, shed: 1.6, washing: 1.8, yard: 0.6, scrub: 1.4 };
const MODERN: Shares = { cars: 3, shed: 1.6, washing: 1.6, play: 0.8, grove: 2.6, garden: 1, scrub: 2.6, ruin: 0.7 };
/** [from, to, where, uses, how much of the free ground is used] */
const AGES: [number, number, Area, Shares, number][] = [
  [-1740, -1600, HILL, VILLAGE, 0.6], [-1600, -1550, HILL, VILLAGE, 0.7], [-1540, -1400, HILL, { ...VILLAGE, ruin: 1 }, 0.7], [-1400, -1150, HILL, VILLAGE, 0.7],
  [-1150, -1050, HILL, { ...VILLAGE, ruin: 2.4 }, 0.75], [-1050, -960, HILL, { ...VILLAGE, ruin: 1 }, 0.75], [-960, -900, HILL, VILLAGE, 0.75], [-900, -733, HILL, VILLAGE, 0.75], [-733, -586, HILL, { ...VILLAGE, ruin: 2 }, 0.6],
  [-586, -450, HILL, HAMLET, 0.6], [-450, -330, HILL, HAMLET, 0.65], [-330, -225, HILL, HAMLET, 0.65], [-225, -142, HILL, HAMLET, 0.65],
  [-130, -40, CROSS, JUDAEAN, 0.7], [-40, 66, CROSS, JUDAEAN, 0.8], [66, 135, CROSS, { ...JUDAEAN, ruin: 1.6 }, 0.8], [135, 212, CROSS, { ...FULL, ruin: 1.6 }, 0.8], [212, 300, CROSS, FULL, 0.9],
  [300, 400, CROSS, { ...FULL, ruin: 0.8 }, 0.85], [400, 490, CROSS, FULL, 0.9], [490, 640, CROSS, FULL, 0.9], [640, 716, CROSS, FULL, 0.9],
  [716, 749, TOWN, { ...FULL, waste: 1.5 }, 0.7], [749, 790, TOWN, { ...FULL, ruin: 2.4, waste: 1.2 }, 0.85], [790, 900, TOWN, FULL, 0.92], [900, 1033, TOWN, FULL, 0.92], [1033, 1070, TOWN, { ...FULL, ruin: 3, waste: 1.4 }, 0.9],
  [1070, 1140, TOWN, SHAKEN, 0.8], [1140, 1187, TOWN, SHAKEN, 0.8], [1187, 1270, TOWN, SHAKEN, 0.8], [1270, 1348, TOWN, OLD_TOWN, 0.85], [1348, 1420, TOWN, { ...OLD_TOWN, ruin: 4 }, 0.85], [1420, 1516, TOWN, { ...OLD_TOWN, ruin: 3.4 }, 0.85], [1516, 1690, TOWN, OLD_TOWN, 0.85],
  [1690, 1800, TOWN, OLD_TOWN, 0.9], [1800, 1856, TOWN, OLD_TOWN, 0.9], [1856, 1885, TOWN, OLD_TOWN, 0.9], [1885, 1929, TOWN, LATE, 0.9], [1929, 1951, TOWN, LATE, 0.9],
  [1951, 1964, TOWN, FIFTIES, 0.85], [1964, 1975, TOWN, { ...MODERN, ruin: 1.6, waste: 1 }, 0.8], [1975, 1990, TOWN, MODERN, 0.85], [1990, 2006, TOWN, MODERN, 0.85], [2006, END, TOWN, MODERN, 0.85],
];

interface Spot {
  use: Use;
  x: number;
  z: number;
  /** Size along x and z, and its own turn (a quarter turn or none) and chance. */
  w: number;
  d: number;
  k: number;
  seed: number;
}
interface Way {
  x: number;
  z0: number;
  z1: number;
}

// ------------------------------------------------------------------ finding the ground

interface Ground {
  b: Block;
  from: number;
  to: number;
}
const WIDE = { main: 6.6, lane: 5.2, path: 2, highway: 18 };
const built: Ground[] = [];
const lived: Ground[] = [];
/** Sites of houses, whatever their years: the plain houses of about 1100 BC stand on them. */
const sites: Block[] = [];
for (const p of plots) {
  const [hw, hd] = sizeOf(p.lineage, 'x');
  if (p.lineage === 'home' && Math.abs(Math.sin(2 * p.rotY)) < 0.01) sites.push(block(p.x, p.z, hw, hd, p.rotY));
  for (const s of stays(p)) {
    const [w, d] = sizeOf(p.lineage, s.stage);
    const g = { b: block(p.x, p.z, w, d, p.rotY), from: s.from, to: s.to };
    built.push(g);
    if (p.lineage === 'home' || p.lineage === 'villa') lived.push(g);
  }
}
for (const r of roads) for (const b of strips(r.pts, WIDE[r.kind])) built.push({ b, from: r.since ?? -Infinity, to: r.until ?? Infinity });
built.push(...WALLED);
/** Old trees that stand by themselves (scenery.ts), kept clear. */
const TREES: P2[] = [[-6, -62], [78, 30], [96, 68]];
for (const [x, z] of TREES) built.push({ b: block(x, z, 8, 8, 0), from: -Infinity, to: Infinity });

/** Half-metre tallies of taken ground over an area, to ask at once whether a rectangle is free. */
function tally([x0, x1, z0, z1]: Area, taken: Block[], level: number) {
  const [n, m] = [Math.ceil(x1 - x0) * 2, Math.ceil(z1 - z0) * 2];
  const hit = new Uint8Array(n * m);
  const flat = new Map<number, boolean>();
  for (let i = 0; i < n; i += 4) for (let j = 0; j < m; j += 4) flat.set((i >> 2) * 4096 + (j >> 2), Math.abs(ground(x0 + i / 2 + 1, z0 + j / 2 + 1) - level) < 0.12 && (level === 0 || rim(x0 + i / 2 + 1, z0 + j / 2 + 1)[0] < -11));
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) if (!flat.get((i >> 2) * 4096 + (j >> 2))) hit[i * m + j] = 1;
  for (const t of taken) {
    const [ex, ez] = [Math.abs(t.w * t.cos) + Math.abs(t.d * t.sin) + 1, Math.abs(t.w * t.sin) + Math.abs(t.d * t.cos) + 1];
    for (let i = Math.max(0, Math.floor((t.x - ex - x0) * 2)); i < Math.min(n, (t.x + ex - x0) * 2); i++)
      for (let j = Math.max(0, Math.floor((t.z - ez - z0) * 2)); j < Math.min(m, (t.z + ez - z0) * 2); j++) {
        const [dx, dz] = [x0 + i / 2 + 0.25 - t.x, z0 + j / 2 + 0.25 - t.z];
        if (Math.abs(dx * t.cos - dz * t.sin) < t.w + 0.6 && Math.abs(dx * t.sin + dz * t.cos) < t.d + 0.6) hit[i * m + j] = 1;
      }
  }
  const sum = new Int32Array((n + 1) * (m + 1));
  const at = (i: number, j: number) => i * (m + 1) + j;
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) sum[at(i + 1, j + 1)] = sum[at(i, j + 1)] + sum[at(i + 1, j)] - sum[at(i, j)] + hit[i * m + j];
  return (x: number, z: number, w: number, d: number): boolean => {
    const [a, c, e, f] = [Math.floor((x - w / 2 - x0) * 2), Math.ceil((x + w / 2 - x0) * 2), Math.floor((z - d / 2 - z0) * 2), Math.ceil((z + d / 2 - z0) * 2)];
    if (a < 0 || e < 0 || c > n || f > m) return false;
    return sum[at(c, f)] - sum[at(a, f)] - sum[at(c, e)] + sum[at(a, e)] === 0;
  };
}
/** The rectangles tried, the largest first: length, breadth, and how far apart the places tried are. */
const TRY: [number, number, number][] = [[17, 13, 5], [13, 10, 4], [10, 8, 3], [8, 6, 3], [5.6, 5, 3]];
/** What fits a small piece of ground only, and what needs a large one. */
const LEAST: Record<Use, number> = { garden: 60, grove: 45, arbour: 25, yard: 25, pen: 40, floor: 75, well: 25, ruin: 75, waste: 25, pits: 25, cars: 125, shed: 25, washing: 25, play: 75, scrub: 25 };
const MOST: Partial<Record<Use, number>> = { well: 50, arbour: 85, pen: 90, pits: 50, shed: 85, washing: 85, waste: 140 };

/** From the middle of a street to the outer edge of its pavement, by its surface: main street, lane (STREET_STYLES of apps/town/src/world/land.ts). */
const EDGE = { track: [1.7, 1.1], mud: [2.1, 1.3], cobble: [2.7, 1.7], paved: [3.5, 2.3], setts: [4.8, 3.7], macadam: [5, 3.9], tarmac: [5.2, 4.2] };

/** The settled ground of an age, laid out. */
function fill([from, to, area, shares, full]: (typeof AGES)[number]): { spots: Spot[]; ways: Way[] } {
  const near = (l: Ground[], x: number, z: number, m: number) => l.some(({ b: t }) => Math.abs((x - t.x) * t.cos - (z - t.z) * t.sin) < t.w + m && Math.abs((x - t.x) * t.sin + (z - t.z) * t.cos) < t.d + m);
  const here = built.filter((g) => g.from < to && g.to > from);
  const homes = lived.filter((g) => g.from < to && g.to > from);
  const old = lived.filter((g) => g.from < from - 10 && g.to < to && g.to > from - 460);
  // (the plain houses of the twelfth and eleventh centuries BC stand on house sites, see below)
  const gap = from < -960 && to > -1150;
  const taken = here.map((g) => g.b);
  if (gap) taken.push(...sites);
  const level = area === HILL ? MOUND.h : 0;
  const free = tally(area, taken, level);
  const got: [number, number, number, number][] = [];
  const clear = (x: number, z: number, w: number, d: number) => free(x, z, w, d) && !got.some(([u, v, p, q]) => Math.abs(u - x) < (p + w) / 2 + 0.55 && Math.abs(v - z) < (q + d) / 2 + 0.55);
  const spots: Spot[] = [];
  const ways: Way[] = [];
  const r = rng(4001);
  // blind alleys, from the edge of the lanes into the middle of the blocks
  const steady = homes.filter((g) => Math.min(g.to, to) - Math.max(g.from, from) > (to - from) * 0.7);
  const edge = EDGE[eras.find((e) => e.from <= (from + to) / 2 && e.to > (from + to) / 2)?.env.streets ?? 'track'];
  if (area !== HILL)
    for (const road of roads) {
      if (road.kind === 'path' || (road.since ?? -9999) > from || (road.until ?? 9999) < to || road.pts.length !== 2) continue;
      const [[ax, az], [bx, bz]] = road.pts;
      if (az !== bz) continue;
      const off = (road.kind === 'main' ? 6.6 : 5.2) + 1.2;
      for (const s of [-1, 1])
        for (let x = Math.min(ax, bx) + 9 + r() * 4; x < Math.max(ax, bx) - 8; x += 1.5) {
          for (const long of [27, 21]) {
            const [z0, z1] = [az + s * off, az + s * (off + long)];
            const start = az + s * edge[road.kind === 'main' ? 0 : 1];
            // (one to thirty metres of a side of a lane, and only where there are homes along it and at its end)
            if (ways.some((w) => Math.abs(w.x - x) < (Math.abs(w.z0 - start) < 0.5 ? 30 : 9) && Math.min(w.z0, w.z1) < Math.max(start, z1) + 2 && Math.max(w.z0, w.z1) > Math.min(start, z1) - 2) || !clear(x, (z0 + z1) / 2, 2.4, long) || !near(steady, x, (z0 + z1) / 2, 7) || !near(steady, x, z1, 8)) continue;
            ways.push({ x, z0: start, z1 });
            got.push([x, (z0 + z1) / 2, 2.2, long]);
            break;
          }
        }
    }
  // (in the small town of the Persian and Greek centuries people till the empty ground of the old one)
  const far = area === HILL && from >= -586 ? 34 : 0;
  const total = Object.values(shares).reduce((a, c) => a + c, 0);
  TRY.forEach(([long, broad, step], n) => {
    for (let x = area[0]; x < area[1]; x += step)
      for (let z = area[2]; z < area[3]; z += step) {
        const [jx, jz, k, u, turn, q, size] = [r(), r(), r(), r(), r(), r(), r()];
        const [w0, d0] = turn < 0.5 ? [long, broad] : [broad, long];
        const [w, d] = [w0 * (0.86 + size * 0.14), d0 * (0.86 + jx * 0.14)];
        const [px, pz] = [x + (jx - 0.5) * step, z + (jz - 0.5) * step];
        if (k > full * (0.7 + n * 0.09) || !clear(px, pz, w, d)) continue;
        let t = u * total;
        let use: Use = 'yard';
        for (const [name, share] of Object.entries(shares) as [Use, number][]) if ((t -= share) <= 0) {
          use = name;
          break;
        }
        const size2 = w * d;
        const was = near(old, px, pz, 5);
        if (use === 'ruin' && !was) use = from >= 1951 ? 'scrub' : 'waste';
        if (size2 < LEAST[use] || size2 > (MOST[use] ?? 999)) use = from >= 1951 ? (size2 > 100 ? 'cars' : 'grove') : size2 > 60 ? (u < 0.5 ? 'garden' : 'grove') : u < 0.5 ? 'yard' : 'waste';
        if (use === 'waste' || use === 'ruin' ? !was && !near(homes, px, pz, 22 + far) : !near(from >= -586 && from < -450 ? old : homes, px, pz, use === 'garden' || use === 'grove' ? 17 + far : 11)) continue;
        spots.push({ use, x: px, z: pz, w, d, k: q, seed: Math.floor(q * 9999) + n });
        got.push([px, pz, w, d]);
      }
  });
  for (const [x, z, w, d] of got) reserve(x, z, w + 0.5, d + 0.5, 0, from, to);
  return { spots, ways };
}

// ------------------------------------------------------------------ drawing it

const EARTH = mix(P.rendzinaSoil, P.mudPlasterLevant, 0.45);
const SOIL = mix(P.rendzinaSoil, P.oakDark, 0.32);
const DUNG = mix(P.oakDark, P.rendzinaSoil, 0.4);
const GREENS = [mix(P.leaf, P.oliveLeaf, 0.35), mix(P.leaf, P.wheatRipe, 0.25), P.leafDark, mix(P.leafDark, P.leaf, 0.5)];
const WALLS = [mix(P.fieldStone, P.rendzinaSoil, 0.2), P.fieldStone, mix(P.fieldStone, P.mudPlasterLevant, 0.5)];
const CLOTH = [P.white, P.linenSail, 0x6f8fa6, 0xb0573f, 0xcdb35c];

/** A flat sheet of ground, its corners cut a little so that it does not look ruled. */
function sheet(L: Layers, f: Fr, w: number, d: number, color: number, y = 0.06, cut = 0.9): void {
  const [a, c] = [w / 2, d / 2];
  const T = L.of(color);
  const e: P2[] = [[-a + cut, c], [a - cut * 0.7, c], [a, c - cut], [a, -c + cut * 0.8], [a - cut, -c], [-a + cut * 0.6, -c], [-a, -c + cut], [-a, c - cut * 0.7]];
  for (let i = 0; i < e.length; i++) T.tri(f(0, y, 0), f(e[i][0], y, e[i][1]), f(e[(i + 1) % 8][0], y, e[(i + 1) % 8][1]));
}
/** A wall round a piece of ground, with a gap in its front: whole, or broken down in places. */
function ring(L: Layers, f: Fr, w: number, d: number, h: number, color: number, r: () => number, whole = 1): void {
  const [a, c, t] = [w / 2 - 0.25, d / 2 - 0.25, 0.22];
  const run = (x0: number, z0: number, x1: number, z1: number) => {
    const n = whole < 1 ? 3 : 1;
    for (let i = 0; i < n; i++) {
      const v = whole < 1 ? r() : 1;
      if (v < (1 - whole) * 0.5) continue;
      const [p, q] = [i / n, (i + 1) / n];
      const [u0, u1, v0, v1] = [x0 + (x1 - x0) * p, x0 + (x1 - x0) * q, z0 + (z1 - z0) * p, z0 + (z1 - z0) * q];
      L.box(tint(color, (i % 2) * 0.03 - 0.015), f, Math.min(u0, u1) - (x0 === x1 ? t : 0), Math.max(u0, u1) + (x0 === x1 ? t : 0), -0.1, h * (whole < 1 ? 0.3 + v * 0.7 : 1), Math.min(v0, v1) - (z0 === z1 ? t : 0), Math.max(v0, v1) + (z0 === z1 ? t : 0));
    }
  };
  run(-a, -c, a, -c);
  run(-a, -c, -a, c);
  run(a, -c, a, c);
  run(-a, c, -0.8, c);
  run(0.8, c, a, c);
}
/** A pomegranate, a lemon, a mulberry and so on, by the age: the small trees of a town garden. */
const fruit = (year: number, k: number): [LowTree, number] =>
  k < 0.34 ? ['fig', 3.8] : k < 0.52 ? ['almond', 3] : k < 0.64 ? ['olive', 4.2] : k < 0.86 ? (year >= 900 ? ['citrus', 3] : ['fig', 3.2]) : year >= 1500 && k < 0.94 ? ['street', 5.6] : year >= -140 ? ['palm', 8] : ['almond', 3.4];

function draw(L: Layers, s: Spot, year: number, y: number): void {
  const r = rng(s.seed + 17);
  const quarter = Math.floor(s.k * 4);
  const [w, d] = quarter % 2 ? [s.d, s.w] : [s.w, s.d];
  const f = frame(s.x, y, s.z, (quarter * Math.PI) / 2);
  const at = (x: number, z: number): [number, number, number] => f(x, 0, z);
  const tree = (x: number, z: number, k: number, small = 1) => {
    const [kind, h] = fruit(year, k);
    const p = at(x, z);
    lowTree(L, kind, p[0], p[1], p[2], h * (0.85 + r() * 0.35) * small, r());
  };
  const here = (x: number, z: number, turn = 0): Fr => {
    const p = at(x, z);
    return frame(p[0], p[1], p[2], (quarter * Math.PI) / 2 + turn);
  };
  const wall = WALLS[Math.floor(r() * 3)];
  const modern = year >= 1950;
  /** (a prickly pear hedge does for a wall from about 1700) */
  const hedged = year >= 1700 && year < 1950 && r() < 0.35;
  const fence = (h: number) => {
    if (!hedged) return ring(L, f, w, d, h, modern ? P.concrete : wall, r);
    for (let x = -w / 2 + 1; x <= w / 2 - 0.9; x += 2.1) for (const z of [-d / 2 + 0.9, d / 2 - 0.9]) if (Math.abs(x) > 1.2 || z < 0) lowPear(L, ...at(x, z), r());
    for (let z = -d / 2 + 3; z <= d / 2 - 2.8; z += 2.1) for (const x of [-w / 2 + 0.9, w / 2 - 0.9]) lowPear(L, ...at(x, z), r());
  };
  switch (s.use) {
    case 'garden': {
      sheet(L, f, w, d, SOIL, 0.05, 0.2);
      fence(0.9 + r() * 0.6);
      const [n, m] = [Math.max(2, Math.floor((w - 3) / 2)), d > 9 ? 2 : 1];
      for (let i = 0; i < n; i++)
        for (let j = 0; j < m; j++) {
          const [bx, len, c] = [-w / 2 + 1.6 + ((w - 3.2) * (i + 0.5)) / n, (d - 3.4) / m - 0.5, r()];
          const z = -d / 2 + 1.5 + ((d - 3.2) * (j + 0.5)) / m;
          if (c < 0.16) continue;
          if (c < 0.3) tree(bx, z, r(), 0.85);
          else L.box(GREENS[Math.floor(c * 40) % 4], f, bx - 0.55, bx + 0.55, 0.02, 0.2 + c * 0.35, z - len / 2, z + len / 2);
        }
      return;
    }
    case 'grove': {
      if (!modern) sheet(L, f, w, d, mix(SOIL, EARTH, 0.6), 0.05, 0.5);
      if (!modern) fence(0.8 + r() * 0.5);
      const step = 4.1;
      const pick = r();
      for (let x = -w / 2 + 2.2; x <= w / 2 - 2; x += step) for (let z = -d / 2 + 2.2; z <= d / 2 - 2; z += step) if (r() < 0.86) tree(x + r() * 0.6 - 0.3, z + r() * 0.6 - 0.3, (pick + r() * 0.3) % 1);
      return;
    }
    case 'arbour': {
      sheet(L, f, w, d, EARTH);
      const [a, c] = [Math.min(w, 6.4) / 2 - 0.5, Math.min(d, 5) / 2 - 0.5];
      for (const x of [-a, 0, a]) for (const z of [-c, c]) L.box(P.oakDark, f, x - 0.07, x + 0.07, 0, 2.3, z - 0.07, z + 0.07);
      const T = L.of(GREENS[Math.floor(r() * 2)]);
      for (const h of [2.32, 2.6]) for (const q of [1, -1]) {
        const [u, v] = [a + 0.5 - (h - 2.32) * 1.6, c + 0.5 - (h - 2.32) * 1.6];
        const e: P2[] = q > 0 ? [[-u, v], [u, v], [u, -v], [-u, -v]] : [[-u, -v], [u, -v], [u, v], [-u, v]];
        T.quad(...(e.map(([x, z]) => f(x, h, z)) as [number, number, number][] as [[number, number, number], [number, number, number], [number, number, number], [number, number, number]]));
      }
      if (w * d > 45) jars(L, here(a - 0.3, d / 2 - 1), 4);
      return;
    }
    case 'yard': {
      sheet(L, f, w, d, EARTH);
      oven(L, here(-w / 2 + 1.3, -d / 2 + 1.3));
      if (r() < 0.7) wood(L, here(w / 2 - 1.5, -d / 2 + 1));
      if (r() < 0.6) jars(L, here(-w / 2 + 1.6, d / 2 - 1), 3 + Math.floor(r() * 5));
      if (w * d > 55) awning(L, here(w / 2 - 2.4, d / 2 - 2), 3, 2.4, r() < 0.6 ? P.reedMat : P.linenSail);
      if (w * d > 80) {
        tree(0, -d / 2 + 2.6, r());
        straw(L, here(-w / 2 + 2.2, 0.8), 0.8);
      }
      return;
    }
    case 'pen': {
      sheet(L, f, w, d, mix(EARTH, DUNG, 0.4));
      pen(L, here(-w * 0.12, -d * 0.08), w * 0.66, d * 0.7, wall, 1.1);
      L.heap(DUNG, f, w / 2 - 1.3, d / 2 - 1.3, [[1.2, 0], [0.8, 0.45], [0, 0.75]], 7);
      straw(L, here(w / 2 - 1.4, -d / 2 + 1.4), 0.7);
      return;
    }
    case 'floor': {
      const R = Math.min(w, d) / 2 - 0.4;
      L.heap(mix(P.mizziLimestone, EARTH, 0.4), f, 0, 0, [[R, 0], [R, 0.09], [0, 0.1]], 14);
      L.heap(mix(P.wheatStubble, P.wheatRipe, 0.4), f, R * 0.2, 0, [[R * 0.6, 0.08], [R * 0.5, 0.26], [0, 0.34]], 9);
      return;
    }
    case 'well': {
      sheet(L, f, w, d, mix(P.mizziLimestone, EARTH, 0.55));
      L.heap(P.mizziLimestone, f, 0, 0, [[0.95, 0], [0.95, 0.7], [0.55, 0.7], [0.5, 0.35]], 9);
      L.heap(P.windowDark, f, 0, 0, [[0.52, 0.36], [0, 0.36]], 9);
      L.box(P.mizziLimestone, f, 1.5, 2.6, 0, 0.45, -0.3, 0.3);
      return;
    }
    case 'pits':
      sheet(L, f, w, d, EARTH);
      for (const [x, z] of [[-1.3, -1], [1.1, -0.7], [0, 1.3]] as P2[]) {
        L.heap(P.fieldStone, f, x, z, [[0.8, 0], [0.75, 0.2], [0.55, 0.2]], 8);
        L.heap(P.windowDark, f, x, z, [[0.56, 0.12], [0, 0.12]], 8);
      }
      return;
    case 'ruin': {
      // what is left of a house: the foot of its walls about two rooms and a court, fallen stone, weeds and a wild fig
      const stone = mix(P.fieldStone, P.mizziLimestone, r() * 0.6);
      sheet(L, f, w, d, mix(EARTH, stone, 0.35), 0.05, 1.2);
      ring(L, f, w - 1, d - 1, 1.1 + r() * 0.9, stone, r, 0.45);
      const m = -d / 2 + d * 0.42;
      for (const [x0, x1] of [[-w / 2 + 0.8, -w * 0.12], [w * 0.05, w / 2 - 0.8]]) if (r() < 0.8) L.box(stone, f, x0, x1, 0, 0.5 + r() * 1.3, m - 0.25, m + 0.25);
      if (r() < 0.8) L.box(tint(stone, 0.03), f, -0.25, 0.25, 0, 0.5 + r() * 1.6, -d / 2 + 0.7, m);
      rubble(L, here(-w * 0.25, -d * 0.26), 0.85, stone);
      rubble(L, here(w * 0.2, d * 0.2, 1), 0.7, tint(stone, -0.04));
      stones(L, here(w * 0.28, -d * 0.24), 0.9, stone);
      for (let i = 0; i < 4; i++) lowTree(L, 'bush', ...at((r() - 0.5) * (w - 2.4), (r() - 0.5) * (d - 2.4)), 0.6 + r() * 0.7, r());
      if (r() < 0.45) lowTree(L, 'fig', ...at(w * 0.3, d * 0.02), 3 + r(), r());
      return;
    }
    case 'waste':
      L.heap(mix(EARTH, r() < 0.5 ? DUNG : P.fieldStone, 0.35), here(-w * 0.12, 0, r() * 3), 0, 0, [[1.9, 0], [1.2, 0.35], [0.5, 0.55], [0, 0.6]], 8, 0.75);
      if (w * d > 45) stones(L, here(w * 0.24, d * 0.2), 0.9, P.fieldStone);
      for (let i = 0; i < 2 + w * d * 0.03; i++) lowTree(L, 'bush', ...at((r() - 0.5) * (w - 1.6), (r() - 0.5) * (d - 1.6)), 0.5 + r() * 0.6, r());
      if (year >= 1700 && r() < 0.5) lowPear(L, ...at(-w / 2 + 1.3, d / 2 - 1.3), r());
      return;
    case 'cars': {
      sheet(L, f, w, d, year < 1975 ? mix(P.gravel, EARTH, 0.4) : P.tarmac, 0.06, 0.1);
      const n = Math.floor((w - 1) / 2.7);
      for (let i = 0; i <= n; i++) {
        const x = -((n * 2.7) / 2) + i * 2.7;
        if (year >= 1975) L.box(P.white, f, x - 0.05, x + 0.05, 0.05, 0.075, -d / 2 + 0.4, -d / 2 + 5.2);
        if (i < n && r() < (year < 1975 ? 0.35 : 0.72)) lowCar(L, here(x + 1.35, -d / 2 + 2.8, r() < 0.5 ? Math.PI : 0), [P.white, 0xb9bdbd, 0x4b4f54, 0x34506e, 0x8f2f2a][Math.floor(r() * 5)]);
      }
      return;
    }
    case 'shed': {
      const [a, c, h] = [Math.min(2.6, w / 2 - 0.4), Math.min(2, d / 2 - 0.5), 2.2];
      sheet(L, f, w, d, mix(P.concrete, EARTH, 0.4));
      const tin = [P.asbestosSheet, mix(P.asbestosSheet, P.terracotta, 0.35), 0x7f9696][Math.floor(r() * 3)];
      L.box(r() < 0.5 ? P.concrete : mix(P.oakDark, P.concrete, 0.4), f, -a, a, 0, h, -c, c);
      L.box(tin, f, -a - 0.25, a + 0.25, h, h + 0.12, -c - 0.25, c + 0.35);
      L.box(P.oakDark, f, -0.5, 0.5, 0, 1.9, c, c + 0.05);
      if (w > 7) L.heap(P.castIron, f, w / 2 - 1, 0, [[0.5, 0], [0.5, 1], [0, 1]], 7);
      return;
    }
    case 'washing': {
      sheet(L, f, w, d, mix(P.concrete, EARTH, 0.6));
      const a = Math.min(w, 7) / 2 - 0.6;
      for (const x of [-a, a]) {
        L.box(P.steel, f, x - 0.05, x + 0.05, 0, 2, -0.05, 0.05);
        L.box(P.steel, f, x - 0.05, x + 0.05, 1.95, 2.02, -1, 1);
      }
      for (const z of [-0.95, 0, 0.95])
        for (let x = -a + 0.3; x < a - 0.9; x += 1.05) {
          const q = r();
          if (q < 0.3) continue;
          L.box(CLOTH[Math.floor(q * 50) % 5], f, x, x + 0.75, 1.95 - 0.6 - q * 0.6, 1.95, z - 0.01, z + 0.01);
        }
      return;
    }
    case 'play': {
      sheet(L, f, w, d, year < 1995 ? P.sand : mix(0x8a5a48, P.sand, 0.25), 0.06, 0.1);
      const [red, blue] = [0xb8483a, 0x3f7196];
      for (const x of [-3.2, 0.4]) for (const s2 of [-1, 1]) L.box(blue, f, x - 0.06, x + 0.06, 0, 2.3, -d / 4 + s2 * 0.8 - 0.06, -d / 4 + s2 * 0.8 + 0.06);
      L.box(blue, f, -3.3, 0.5, 2.25, 2.36, -d / 4 - 0.06, -d / 4 + 0.06);
      for (const x of [-2.3, -0.7]) L.box(red, f, x - 0.25, x + 0.25, 0.5, 0.56, -d / 4 - 0.15, -d / 4 + 0.15);
      L.box(red, f, 2.2, 3.3, 0, 1.6, 0.4, 1.4);
      const T = L.of(P.steel);
      for (const q of [1, -1]) {
        const e = q > 0 ? [f(2.4, 0.15, 4), f(3.1, 0.15, 4), f(3.1, 1.62, 1.4), f(2.4, 1.62, 1.4)] : [f(2.4, 1.6, 1.4), f(3.1, 1.6, 1.4), f(3.1, 0.13, 4), f(2.4, 0.13, 4)];
        T.quad(e[0], e[1], e[2], e[3]);
      }
      L.box(P.oakDark, f, -3, -1.2, 0.35, 0.45, d / 2 - 1.2, d / 2 - 0.8);
      return;
    }
    case 'scrub':
      for (let i = 0; i < 3 + w * d * 0.05; i++) lowTree(L, r() < 0.85 ? 'bush' : 'olive', ...at((r() - 0.5) * (w - 2.6), (r() - 0.5) * (d - 2.6)), 0.6 + r() * 1.1, r());
  }
}

/** (worked out here, once, so that the scenery that comes after finds this ground taken) */
const laid = AGES.map((age) => fill(age));
const insides: SiteProp[] = AGES.map(([since, until, area], n) => ({
  id: `yards-blocks-${n + 1}`,
  since,
  ...(until < END ? { until } : {}),
  build: (b) => {
    const L = new Layers();
    const y = area === HILL ? MOUND.h : 0;
    for (const w of laid[n].ways) {
      const c = since >= 1951 ? mix(P.tarmac, P.concrete, 0.4) : mix(EARTH, P.oakDark, 0.42);
      sheet(L, frame(w.x, y, (w.z0 + w.z1) / 2), 2.2, Math.abs(w.z1 - w.z0), c, 0.05, 0.3);
    }
    for (const s of laid[n].spots) draw(L, s, since, y);
    L.add(b);
  },
}));

// ------------------------------------------------------------------ the mound between two towns

/*
 * After the fires of about 1150 BC people went on living on the mound, in houses the exhibition has no type for: the first
 * pillared house is of about 1050 BC. Plain houses with a walled yard stand on the old house sites until that site is built on.
 */
const HUTS: P2[] = [[-1146, -1125], [-1125, -1100], [-1100, -1074], [-1074, -1050], [-1050, -1035], [-1035, -1020], [-1020, -1005], [-1005, -985], [-985, -965]];
interface Hut {
  x: number;
  z: number;
  rotY: number;
  w: number;
  h: number;
  u: number;
}
const hutsOf = HUTS.map(([since, until]): Hut[] => {
  const here = built.filter((g) => g.from < until && g.to > since).map((g) => g.b);
  const open = (x: number, z: number, m: number) => !here.some((t) => Math.abs((x - t.x) * t.cos - (z - t.z) * t.sin) < t.w + m && Math.abs((x - t.x) * t.sin + (z - t.z) * t.cos) < t.d + m);
  const r = rng(811);
  const got: Hut[] = [];
  for (const p of plots) {
    const [k, w, h, u] = [r(), 6.2 + r() * 1.8, 2.5 + r() * 0.5, r()];
    if (p.lineage !== 'home' || Math.abs(Math.sin(2 * p.rotY)) > 0.01 || rim(p.x, p.z)[0] > -12 || k > 0.84) continue;
    if (got.some((g) => Math.hypot(g.x - p.x, g.z - p.z) < 11.6) || !open(p.x, p.z, 4.9)) continue;
    got.push({ x: p.x, z: p.z, rotY: p.rotY, w, h, u });
    reserve(p.x, p.z, w + 2.6, 11, p.rotY, since, until);
  }
  return got;
});
const huts = HUTS.map(([since, until], n): SiteProp => ({
  id: `houses-iron-${n + 1}`,
  since,
  until,
  build: (b) => {
    const L = new Layers();
    const COLORS = [mix(P.mudBrickCanaan, P.mudPlasterLevant, 0.6), P.mudPlasterLevant, mix(P.mudPlasterLevant, P.fieldStone, 0.3)];
    for (const { x, z, rotY, w, h, u } of hutsOf[n]) {
      const f = frame(x, MOUND.h, z, rotY);
      const wall = COLORS[Math.floor(u * 3)];
      plainHouse(L, frame(...f(0, 0, -1.9), rotY), w + 2, 5.4, h, wall, mix(P.mudPlasterLevant, P.rendzinaSoil, 0.35), false);
      const a = (w + 2) / 2;
      for (const e of [-a, a - 0.35]) L.box(wall, f, e, e + 0.35, 0, 1.5, 0.8, 5);
      L.box(wall, f, -a, -0.6, 0, 1.4, 4.7, 5);
      L.box(wall, f, 0.6, a, 0, 1.4, 4.7, 5);
      if (u < 0.6) oven(L, frame(...f(a - 1.3, 0, 2.4), rotY));
      if (u > 0.35) jars(L, frame(...f(-a + 1.4, 0, 1.8), rotY), 4);
    }
    L.add(b);
  },
}));

// ------------------------------------------------------------------ the estates while they are built

const site = (x: number, z: number, w: number, d: number, from: number, to: number, seed: number) => ({ x, z, w, d, from, to, seed });
/** Building sites on the ground of each estate block for the three or four years before it is lived in. */
const works = plots.flatMap((p, i) => {
  const s = p.id.startsWith('walkup-') || p.id.startsWith('estate-flats-1') || p.id.startsWith('estate-flats-2') || p.id === 'culture-house' ? stays(p)[0] : undefined;
  if (!s || s.from > 1966) return [];
  const [w, d] = sizeOf(p.lineage, s.stage);
  const from = p.id.startsWith('walkup-') ? Math.max(1953, s.from - 5) : Math.max(1952, s.from - 2);
  return s.from - from < 1 ? [] : [{ ...site(p.x, p.z, w, d, from, s.from, i), rotY: p.rotY, id: p.id }];
});
for (const s of works) reserve(s.x, s.z, s.w, s.d, s.rotY, s.from, s.to);
const sitesOfWork = works.map((s): SiteProp => ({
  id: `works-site-${s.id}`,
  since: s.from,
  until: s.to,
  build: (b) => {
    const [L, r] = [new Layers(), rng(s.seed)];
    const f = frame(s.x, 0, s.z, s.rotY);
    const at = (x: number, z: number) => frame(...f(x, 0, z), s.rotY);
    sheet(L, f, s.w - 1.5, s.d - 1.5, mix(EARTH, P.sand, 0.4), 0.05, 2.5);
    // the frame of the first floors: slabs on posts, the end walls begun in blocks
    const long = s.w > 40;
    const [a, c, n] = [long ? 19 : 6, long ? 5 : 6, long ? 7 : 3];
    const z0 = long ? -s.d / 2 + 10 : 0;
    for (let k = 0; k < (long ? 2 : 2); k++) {
      const y = k * 2.9;
      const reach = k === 1 ? a * (0.2 + r() * 0.6) : a;
      L.box(P.concreteRaw, f, -a, reach, y + 2.65, y + 2.85, z0 - c, z0 + c);
      for (let i = 0; i < n; i++) for (const z of [-c + 0.3, c - 0.3]) {
        const x = -a + 0.3 + ((2 * a - 0.6) * i) / (n - 1);
        if (x <= reach) L.box(P.concreteRaw, f, x - 0.18, x + 0.18, y, y + 2.65, z0 + z - 0.18, z0 + z + 0.18);
      }
      if (k === 0) for (let i = 0; i + 1 < n; i++) if (r() < 0.55) {
        const [x0, x1] = [-a + 0.5 + ((2 * a - 0.6) * i) / (n - 1), -a + 0.1 + ((2 * a - 0.6) * (i + 1)) / (n - 1)];
        L.box(P.concrete, f, x0, x1, y, y + 0.8 + r() * 1.8, z0 + c - 0.4, z0 + c - 0.2);
      }
    }
    const zz = z0 + c + 4;
    L.heap(P.sand, f, -a + 2, zz, [[2, 0], [1.3, 0.8], [0, 1.5]], 8);
    L.heap(P.gravel, f, -a + 6, zz + 0.5, [[1.6, 0], [1, 0.7], [0, 1.2]], 8);
    for (let i = 0; i < 3; i++) L.box(tint(P.concrete, i * 0.02), f, a - 5 + i * 1.7, a - 3.7 + i * 1.7, 0, 0.8 + (i % 2) * 0.4, zz - 0.6, zz + 0.6);
    wood(L, at(0, zz + 0.4));
    if (long) {
      // (a hut for the tools, and the mixer beside it)
      L.box(P.asbestosSheet, f, 20, 25, 0, 2.3, 8, 11);
      L.heap(P.castIron, f, 12, 9, [[0.5, 0.4], [0.8, 1], [0.4, 1.6]], 7);
    }
    L.add(b);
  },
}));
/** Rows of huts of asbestos sheet, put up in 1950 for families who waited for the blocks: gone as the blocks came. */
const HUT_AGES: P2[] = [[1950, 1953], [1953, 1957], [1957, 1960]];
const asbestos = HUT_AGES.map(([since, until]): SiteProp => {
  const open = freeIn(since, until);
  const at: P2[] = [];
  for (const z of [174, 190, 206, 256, 272]) for (let x = -236; x < -112; x += 12.5) if (Math.abs(x + 171) > 1 && open(x, z, 6)) at.push([x, z]);
  for (const z of [174, 188]) for (let x = 6; x < 84; x += 12.5) if (open(x, z, 6)) at.push([x, z]);
  for (const [x, z] of at) reserve(x, z, 11, 9, 0, since, until);
  return {
    id: `houses-asbestos-${since}`,
    since,
    until,
    build: (b) => {
      const [L, r] = [new Layers(), rng(505)];
      for (const [x, z] of at) {
        const f = frame(x, ground(x, z), z - 0.8);
        const [a, c, h] = [4.1, 2.4, 2.35];
        const wall = [P.asbestosSheet, mix(P.asbestosSheet, P.limewashNile, 0.5), mix(P.asbestosSheet, P.linenSail, 0.5)][Math.floor(r() * 3)];
        L.box(wall, f, -a, a, 0, h, -c, c);
        const T = L.of(mix(P.asbestosSheet, P.concreteDark, 0.3));
        T.quad(f(-a - 0.3, h - 0.05, c + 0.35), f(a + 0.3, h - 0.05, c + 0.35), f(a + 0.3, h + 1.15, 0), f(-a - 0.3, h + 1.15, 0));
        T.quad(f(a + 0.3, h - 0.05, -c - 0.35), f(-a - 0.3, h - 0.05, -c - 0.35), f(-a - 0.3, h + 1.15, 0), f(a + 0.3, h + 1.15, 0));
        const G = L.of(wall);
        G.tri(f(a, h, c), f(a, h, -c), f(a, h + 1.1, 0));
        G.tri(f(-a, h, -c), f(-a, h, c), f(-a, h + 1.1, 0));
        L.box(0x4f7a78, f, -0.45, 0.45, 0, 1.95, c, c + 0.05);
        for (const q of [-2.6, 2]) L.box(P.windowDark, f, q, q + 0.9, 1, 1.8, c, c + 0.04);
        sheet(L, frame(x, ground(x, z), z + 3.2), 6, 2.6, EARTH, 0.05, 0.4);
        if (r() < 0.6) L.box(GREENS[Math.floor(r() * 4)], frame(x, ground(x, z), z), 3.4, 4.6, 0, 0.35, 2.3, 4.2);
      }
      L.add(b);
    },
  };
});

// ------------------------------------------------------------------ the forecourts of three synagogues

/*
 * Their ark wall is towards Jerusalem, so they stand askew to their streets. The corner between the front of the plot and
 * the pavement is paved: a path to the gate, a low wall at the street, trees in squares of earth, a bench.
 * [corners of the paved ground, first and last at the front of the plot; where the path leaves the street; the gate]
 */
interface Court {
  id: string;
  since: number;
  corners: P2[];
  street: P2;
  gate: P2;
  paving: number;
  path: number;
  wall: number;
  high: number;
  trees: [number, number, LowTree, number][];
}
const n: P2 = [Math.sin(SYNAGOGUE), Math.cos(SYNAGOGUE)];
const front = (x: number, z: number, d: number, side: number): P2 => [x + n[0] * (d / 2 + 0.05) + n[1] * side, z + n[1] * (d / 2 + 0.05) - n[0] * side];
const COURTS: Court[] = [
  { id: 'colony', since: 1890, corners: [front(-410, 240, 32, -11.5), [-431.9, 221.4], [-431.9, 241.2], front(-410, 240, 32, 11.5)].map(([x, z]) => [x, z] as P2), street: [-431.9, 231.6], gate: front(-410, 240, 32, 0), paving: mix(P.rendzinaSoil, P.mizziLimestone, 0.5), path: P.mizziLimestone, wall: mix(P.mizziLimestone, P.sand, 0.4), high: 0.7, trees: [[-427.6, 226.2, 'cypress', 8], [-421.6, 223.8, 'cypress', 8], [-429.4, 237.4, 'street', 5]] },
  { id: 'estate', since: 1956, corners: [front(-171, 180, 26, -17), [-196, 158.6], [-196, 172], front(-171, 180, 26, 11)], street: [-187.5, 158.6], gate: front(-171, 180, 26, 0), paving: mix(P.concrete, EARTH, 0.35), path: P.concreteWhite, wall: P.concrete, high: 0.6, trees: [[-181, 161.6, 'street', 5], [-192.6, 162.4, 'street', 5], [-192.4, 170.4, 'citrus', 3.2]] },
  { id: 'concrete', since: 1969, corners: [front(-8, 182, 34, -16.4), [-33.6, 158.8], [-33.6, 187.6], front(-8, 182, 34, 16.4)], street: [-33.6, 173], gate: front(-8, 182, 34, 0), paving: mix(P.concrete, P.sand, 0.3), path: P.concreteWhite, wall: P.concreteWhite, high: 0.55, trees: [[-30, 162.4, 'olive', 4.6], [-23, 162.4, 'olive', 4.6], [-30.6, 180.6, 'olive', 4.6], [-30, 168.4, 'palm', 8]] },
];
for (const c of COURTS) {
  const [a, , , e] = c.corners;
  const deep = Math.max(...c.corners.map(([x, z]) => (x - a[0]) * n[0] + (z - a[1]) * n[1]));
  for (let k = 0; k < 4; k++) {
    const wide = Math.hypot(e[0] - a[0], e[1] - a[1]) * (1 - k * 0.24);
    const [mx, mz] = [(a[0] + e[0]) / 2 + n[0] * deep * (k + 0.5) * 0.25, (a[1] + e[1]) / 2 + n[1] * deep * (k + 0.5) * 0.25];
    reserve(mx, mz, wide, deep * 0.25, SYNAGOGUE, c.since, Infinity);
  }
}
const courts = COURTS.map((c): SiteProp => ({
  id: `yards-forecourt-${c.id}`,
  since: c.since,
  build: (b) => {
    const L = new Layers();
    const up = (x: number, z: number, h: number): [number, number, number] => [x, ground(x, z) + h, z];
    /** A four-cornered piece of paving in small pieces that follow the ground. */
    const pave = (q: P2[], color: number, h: number, m: number) => {
      const T = L.of(color);
      const p = (s: number, t: number) => {
        const i = (k: 0 | 1) => (q[0][k] * (1 - s) + q[1][k] * s) * (1 - t) + (q[3][k] * (1 - s) + q[2][k] * s) * t;
        return up(i(0), i(1), h);
      };
      const turn = (q[1][0] - q[0][0]) * (q[3][1] - q[0][1]) - (q[1][1] - q[0][1]) * (q[3][0] - q[0][0]);
      for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) {
        const [s, t, u, v] = [i / m, j / m, (i + 1) / m, (j + 1) / m];
        if (turn < 0) T.quad(p(s, t), p(u, t), p(u, v), p(s, v));
        else T.quad(p(s, t), p(s, v), p(u, v), p(u, t));
      }
    };
    pave(c.corners, c.paving, 0.06, 6);
    const [dx, dz] = [c.gate[0] - c.street[0], c.gate[1] - c.street[1]];
    const D = Math.hypot(dx, dz);
    const [sx, sz] = [(-dz / D) * 1.25, (dx / D) * 1.25];
    pave([[c.street[0] - sx, c.street[1] - sz], [c.gate[0] - sx, c.gate[1] - sz], [c.gate[0] + sx, c.gate[1] + sz], [c.street[0] + sx, c.street[1] + sz]], c.path, 0.1, 4);
    // the wall along the street sides, open where the path goes through between two posts
    c.corners.slice(0, 3).forEach(([ax, az], i) => {
      const [bx, bz] = c.corners[i + 1];
      const len = Math.hypot(bx - ax, bz - az);
      const rot = Math.atan2(-(bz - az), bx - ax);
      const steps = Math.max(1, Math.round(len / 2.2));
      for (let k = 0; k < steps; k++) {
        const [t0, t1] = [k / steps, (k + 1) / steps];
        const [mx, mz] = [ax + (bx - ax) * ((t0 + t1) / 2), az + (bz - az) * ((t0 + t1) / 2)];
        if (Math.hypot(mx - c.street[0], mz - c.street[1]) < 2.4) continue;
        L.box(c.wall, frame(...up(mx, mz, 0), rot), -len / steps / 2, len / steps / 2, -0.2, c.high, -0.14, 0.14);
      }
    });
    const along = Math.abs(dx) > Math.abs(dz);
    for (const s of [-1, 1]) L.box(tint(c.wall, 0.02), frame(...up(c.street[0] + (along ? 0 : s * 1.75), c.street[1] + (along ? s * 1.75 : 0), 0)), -0.25, 0.25, -0.2, c.high + 0.8, -0.25, 0.25);
    for (const [x, z, kind, h] of c.trees) {
      L.box(SOIL, frame(...up(x, z, 0)), -0.8, 0.8, 0, 0.12, -0.8, 0.8);
      lowTree(L, kind, x, ground(x, z), z, h, 0.37);
    }
    const [x, z] = [c.gate[0] + n[0] * 3 + n[1] * 5.5, c.gate[1] + n[1] * 3 - n[0] * 5.5];
    L.box(c.since < 1900 ? P.oakDark : c.path, frame(...up(x, z, 0), SYNAGOGUE), -1, 1, 0.32, 0.45, -0.22, 0.22);
    for (const s of [-0.7, 0.7]) L.box(c.wall, frame(...up(x, z, 0), SYNAGOGUE), s - 0.1, s + 0.1, 0, 0.32, -0.18, 0.18);
    L.add(b);
  },
}));

export const blockProps: SiteProp[] = [...insides, ...huts, ...sitesOfWork, ...asbestos, ...courts];
