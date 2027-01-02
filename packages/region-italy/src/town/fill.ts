import { P, mix, tint, type SiteProp } from '@ah/kit';
import { field, type P2 } from './plan';
import { Layers, awning, cart, frame, goat, hedge, jars, lowCar, lowTree, pen, rng, straw, wood, type Fr, type LowTree } from './small';
import { PAVED } from './fabric';
import { during, nearest } from './taken';
import { ground } from './works';

/*
 * What lies between and behind the houses in each age.
 *
 * The free ground near houses is found by laying everything that stands in those years on a grid of one metre and
 * looking for rectangles that nothing touches, the largest first, each turned square to what is nearest. In the old
 * town they are kitchen gardens (orti), orchards in a wall, vines on poles, yards with their woodpile and dung heap;
 * most of them lie just inside the walls, where a town that was planned larger than it ever grew kept its green. In the
 * new quarters they are the gardens of the villas, allotments, and from the 1950s the lawns, pines, car parks and rows
 * of lock-up garages between the blocks of flats. A plot or a street may be moved, and they make room.
 */
const END = 2026;
type Use = 'orto' | 'broilo' | 'vine' | 'yard' | 'pen' | 'well' | 'green' | 'cars' | 'boxes' | 'lawn' | 'pines' | 'play' | 'bocce' | 'washing' | 'field' | 'waste' | 'works' | 'court';
type Shares = Partial<Record<Use, number>>;
type Area = readonly [x0: number, x1: number, z0: number, z1: number];
/** Inside the walls; with the suburb across the bridge; and everything the modern town covers. */
const WALLED: Area = [-140, 137, -119, 74];
const SUBURB: Area = [-260, 250, -119, 210];
const MODERN: Area = [-420, 500, -250, 420];

const ROMAN: Shares = { orto: 2.4, broilo: 2, vine: 1.6, yard: 2, court: 1.4, well: 0.5 };
const THIN: Shares = { orto: 4, broilo: 2.4, vine: 1, yard: 1.6, pen: 2, waste: 1, well: 0.3 };
const DENSE: Shares = { orto: 3.4, broilo: 2.2, vine: 1.5, yard: 2.6, pen: 0.8, well: 0.5, court: 0.8 };
const CALM: Shares = { orto: 3, broilo: 3, vine: 1.4, yard: 1.8, court: 1.8, green: 1, well: 0.4 };
const CENTRO: Shares = { green: 3.6, court: 2.6, cars: 1.1, orto: 1.2, broilo: 1, washing: 0.6 };
const GAS: Shares = { orto: 3.6, green: 2.6, broilo: 1.8, yard: 1.4, vine: 0.8, washing: 0.5 };
const FIFTIES: Shares = { orto: 2.6, green: 2, yard: 1, washing: 1, lawn: 1.4, waste: 1.2, pines: 1, works: 0.5, bocce: 0.4 };
const BOOM: Shares = { lawn: 2.2, pines: 2, cars: 2.4, boxes: 1, green: 1.6, orto: 1, play: 0.4, waste: 1, washing: 0.5, bocce: 0.4, works: 0.5 };
const TODAY: Shares = { lawn: 3, pines: 2.6, cars: 2.6, boxes: 1, green: 2.4, play: 0.6, orto: 0.7, bocce: 0.3 };

/** [from, to, where, uses, how much of the free ground is used, how near a house] */
const AGES: [number, number, Area, Shares, number, number][] = [
  [-720, -420, WALLED, { ...THIN, waste: 0 }, 0.4, 9], [-420, -190, WALLED, { ...THIN, waste: 0 }, 0.5, 10], [-190, -20, WALLED, ROMAN, 0.7, 12], [-20, 180, WALLED, ROMAN, 0.85, 12], [180, 400, WALLED, ROMAN, 0.85, 12], [400, 560, WALLED, { ...THIN, waste: 2 }, 0.7, 14],
  [560, 780, WALLED, THIN, 0.55, 18], [780, 970, WALLED, THIN, 0.6, 18], [970, 1070, WALLED, THIN, 0.8, 18], [1070, 1190, WALLED, DENSE, 0.9, 20], [1190, 1310, SUBURB, DENSE, 0.95, 20], [1310, 1430, SUBURB, DENSE, 0.95, 20],
  [1430, 1560, SUBURB, DENSE, 0.95, 20], [1560, 1700, SUBURB, CALM, 0.95, 20], [1700, 1864, SUBURB, CALM, 0.95, 20],
  [1864, 1884, MODERN, CALM, 0.95, 16], [1884, 1905, MODERN, GAS, 0.95, 15], [1905, 1926, MODERN, GAS, 0.95, 15], [1926, 1945, MODERN, GAS, 0.95, 15], [1945, 1956, MODERN, FIFTIES, 0.9, 16],
  [1956, 1965, MODERN, FIFTIES, 0.9, 15], [1965, 1973, MODERN, BOOM, 0.92, 14], [1973, 1981, MODERN, BOOM, 0.95, 14], [1981, 1992, MODERN, BOOM, 0.95, 15], [1992, 2007, MODERN, TODAY, 0.9, 15], [2007, END, MODERN, TODAY, 0.9, 15],
];

const RING: P2[] = [[1, 0], [-1, 0], [0, 1], [0, -1], [0.7, 0.7], [0.7, -0.7], [-0.7, 0.7], [-0.7, -0.7]];

interface Spot {
  use: Use;
  x: number;
  z: number;
  w: number;
  d: number;
  rotY: number;
  seed: number;
}
/** What fits a small piece of ground only, and what needs a large one (square metres). */
const LEAST: Partial<Record<Use, number>> = { orto: 30, broilo: 60, cars: 130, boxes: 100, lawn: 60, pines: 60, play: 90, bocce: 60, works: 90, pen: 40 };
const MOST: Partial<Record<Use, number>> = { well: 40, vine: 110, yard: 130, pen: 110, washing: 70, court: 130, waste: 130 };
const TRY: [number, number, number][] = [[24, 15, 6], [18, 12, 5], [13, 10, 4], [10, 7.5, 3], [7.5, 5.5, 3], [5.5, 4, 2.5]];

interface Filled {
  spots: Spot[];
  /** Places for single trees on what is left. */
  trees: [number, number, number][];
  paved: (x: number, z: number) => boolean;
}
const done = new Map<number, Filled>();
function fill(n: number): Filled {
  const had = done.get(n);
  if (had) return had;
  const [from, to, area, shares, full, reach] = AGES[n];
  const [x0, x1, z0, z1] = area;
  const [W, D] = [x1 - x0, z1 - z0];
  const hit = new Uint8Array(W * D);
  const lived = new Uint8Array(W * D);
  const old = (x: number, z: number) => x > WALLED[0] && x < WALLED[1] && z > WALLED[2] && z < WALLED[3];
  const lay = (into: Uint8Array, t: { x: number; z: number; w: number; d: number; cos: number; sin: number }, m: number) => {
    const [ex, ez] = [Math.abs((t.w + m) * t.cos) + Math.abs((t.d + m) * t.sin), Math.abs((t.w + m) * t.sin) + Math.abs((t.d + m) * t.cos)];
    for (let i = Math.max(0, Math.floor(t.x - ex - x0)); i < Math.min(W, t.x + ex - x0 + 1); i++)
      for (let j = Math.max(0, Math.floor(t.z - ez - z0)); j < Math.min(D, t.z + ez - z0 + 1); j++) {
        const [dx, dz] = [x0 + i + 0.5 - t.x, z0 + j + 0.5 - t.z];
        if (Math.abs(dx * t.cos - dz * t.sin) < t.w + m && Math.abs(dx * t.sin + dz * t.cos) < t.d + m) into[i * D + j] = 1;
      }
  };
  for (const t of during(from, to > 1860 ? to : to + 9)) {
    lay(hit, t, t.kind === 'road' && PAVED.has(t.id!) ? 3 : 0.9);
    if (t.kind === 'house' || (t.kind === 'plot' && t.w < 40)) lay(lived, t, reach + 3);
  }
  // (nothing within five metres of the water; asked of a coarse grid first)
  const N = 8;
  for (let bi = 0; bi < W; bi += N) for (let bj = 0; bj < D; bj += N) {
    if (field.at(x0 + bi + N / 2, z0 + bj + N / 2).e > 5 + N) continue;
    for (let i = bi; i < Math.min(W, bi + N); i++) for (let j = bj; j < Math.min(D, bj + N); j++) if (lived[i * D + j] && !hit[i * D + j] && field.at(x0 + i + 0.5, z0 + j + 0.5).e < 5) hit[i * D + j] = 1;
  }
  const r = rng(4001);
  const spots: Spot[] = [];
  const total = Object.values(shares).reduce((a, c) => a + c, 0);
  TRY.forEach(([long, broad, step], level) => {
    for (let x = x0 + 2; x < x1; x += step)
      for (let z = z0 + 2; z < z1; z += step) {
        const [jx, jz, k, u, turn, s] = [r(), r(), r(), r(), r(), r()];
        const [px, pz] = [x + (jx - 0.5) * step, z + (jz - 0.5) * step];
        const at = Math.floor(px - x0) * D + Math.floor(pz - z0);
        if (!lived[at] || hit[at] || k > full * (0.74 + level * 0.07)) continue;
        // (a circle that fits inside the rectangle however it is turned tells most of them apart at once)
        const c0 = broad * 0.42 - 0.8;
        if (RING.some(([a, c]) => hit[Math.floor(px + a * c0 - x0) * D + Math.floor(pz + c * c0 - z0)])) continue;
        const near = nearest(px, pz, 24, from, to);
        const rotY = near ? Math.atan2(near.sin, near.cos) + (turn < 0.5 ? 0 : Math.PI / 2) : 0;
        const [w, d] = [long * (0.84 + jx * 0.16), broad * (0.84 + jz * 0.16)];
        const [cos, sin] = [Math.cos(rotY), Math.sin(rotY)];
        let ok = true;
        for (let a = -w / 2; ok && a <= w / 2 + 0.01; a += Math.min(1, w / Math.ceil(w)))
          for (let c = -d / 2; c <= d / 2 + 0.01; c += Math.min(1, d / Math.ceil(d))) {
            const [i, j] = [Math.floor(px + a * cos + c * sin - x0), Math.floor(pz - a * sin + c * cos - z0)];
            if (i < 0 || j < 0 || i >= W || j >= D || hit[i * D + j] || !lived[i * D + j]) {
              ok = false;
              break;
            }
          }
        if (!ok) continue;
        const h = ground(px, pz);
        if ([[w, d], [w, -d], [-w, d], [-w, -d]].some(([a, c]) => Math.abs(ground(px + (a * cos + c * sin) / 2, pz + (c * cos - a * sin) / 2) - h) > 0.35)) continue;
        let t = u * total;
        let use: Use = 'orto';
        for (const [name, share] of Object.entries(shares) as [Use, number][]) if ((t -= share) <= 0) {
          use = name;
          break;
        }
        // (the old town keeps its gardens and courts when the new quarters get lawns and car parks)
        if (from >= 1900 && old(px, pz)) {
          t = u * 9.1;
          for (const [name, share] of Object.entries(from < 1957 ? CALM : CENTRO) as [Use, number][]) if ((t -= share) <= 0) {
            use = name;
            break;
          }
        }
        const size = w * d;
        if (size < (LEAST[use] ?? 0) || size > (MOST[use] ?? 999)) use = from >= 1957 ? (size > 130 ? 'lawn' : 'green') : size > 34 ? (u < 0.55 ? 'orto' : from >= 1864 ? 'green' : 'broilo') : 'yard';
        spots.push({ use, x: px, z: pz, w, d, rotY, seed: Math.floor(s * 99991) });
        lay(hit, { x: px, z: pz, w: w / 2, d: d / 2, cos, sin }, 0.7);
      }
  });
  const trees: [number, number, number][] = [];
  for (let x = x0 + 2; x < x1; x += 5) for (let z = z0 + 2; z < z1; z += 5) {
    const [px, pz, k] = [x + r() * 4, z + r() * 4, r()];
    const [i, j] = [Math.floor(px - x0), Math.floor(pz - z0)];
    if (k < 0.55 && i > 0 && j > 0 && i < W - 1 && j < D - 1 && lived[i * D + j] && !hit[i * D + j] && !hit[(i - 1) * D + j] && !hit[(i + 1) * D + j] && !hit[i * D + j + 1] && !hit[i * D + j - 1]) trees.push([px, pz, k / 0.55]);
  }
  const out: Filled = { spots, trees, paved: old };
  done.set(n, out);
  return out;
}

// ------------------------------------------------------------------ drawing it

const SOIL = mix(P.earth, P.oakDark, 0.3);
const EARTH = mix(P.earth, P.gravel, 0.35);
const GREENS = [mix(P.leaf, P.olive, 0.3), mix(P.leaf, P.crop, 0.25), P.leafDark, mix(P.leafDark, P.leaf, 0.5)];
const LAWN = mix(P.grass, P.meadow, 0.4);
const HEDGE = mix(P.leafDark, P.leaf, 0.25);
const CLOTH = [P.white, 0xe8dcc0, 0x6f8fa6, 0xb0573f, 0xcdb35c];
const CARS: Record<'old' | 'sixties' | 'eighties' | 'now', number[]> = {
  old: [0x1c1c1e, 0x2a2420, 0x40302a, 0x26303a],
  sixties: [0xd9d4c6, 0x9fc0cf, P.cream, 0xb7453a, 0x5d7a52, 0xe0c060, 0x34495e],
  eighties: [0xc8402f, 0xe8e6de, 0x35557a, 0x8f9a98, 0x6a4a34, 0xb9b6ac, 0x2f5a48],
  now: [0xc9ced2, 0xf0efea, 0x30343a, 0x3f6f9c, 0xa33a34, 0x7b8086, 0x51565c],
};
export const carColours = (year: number): number[] => (year < 1950 ? CARS.old : year < 1978 ? CARS.sixties : year < 2000 ? CARS.eighties : CARS.now);

function sheet(L: Layers, f: Fr, w: number, d: number, color: number, y = 0.06, cut = 0.7): void {
  const [a, c] = [w / 2, d / 2];
  const T = L.of(color);
  const e: P2[] = [[-a + cut, c], [a - cut * 0.7, c], [a, c - cut], [a, -c + cut * 0.8], [a - cut, -c], [-a + cut * 0.6, -c], [-a, -c + cut], [-a, c - cut * 0.7]];
  for (let i = 0; i < 8; i++) T.tri(f(0, y, 0), f(e[i][0], y, e[i][1]), f(e[(i + 1) % 8][0], y, e[(i + 1) % 8][1]));
}
function ring(L: Layers, f: Fr, w: number, d: number, h: number, color: number, t = 0.18): void {
  const [a, c] = [w / 2 - t, d / 2 - t];
  for (const [u0, u1, v0, v1] of [[-a - t, a + t, -c - t, -c + t], [-a - t, -a + t, -c, c], [a - t, a + t, -c, c], [-a - t, -0.7, c - t, c + t], [0.7, a + t, c - t, c + t]]) L.box(color, f, u0, u1, -0.15, h, v0, v1);
}

function draw(L: Layers, s: Spot, year: number): void {
  const r = rng(s.seed + 17);
  const y = ground(s.x, s.z);
  const f = frame(s.x, y, s.z, s.rotY);
  const sub = (x: number, z: number, turn = 0): Fr => frame(s.x + x * Math.cos(s.rotY) + z * Math.sin(s.rotY), y, s.z - x * Math.sin(s.rotY) + z * Math.cos(s.rotY), s.rotY + turn);
  const { w, d } = s;
  const tree = (kind: LowTree, x: number, z: number, h: number) => {
    const [tx, , tz] = f(x, 0, z);
    lowTree(L, kind, tx, y, tz, h, r());
  };
  const fruit = (): [LowTree, number] => {
    const k = r();
    return k < 0.55 ? ['fruit', 3.6 + r()] : k < 0.72 ? ['olive', 4] : k < 0.88 || year < 1000 ? ['fruit', 4.6] : year >= 1550 ? ['mulberry', 4.8] : ['elm', 5];
  };
  const walled = year < 1864 && w * d > 70;
  const stone = mix(P.rubble, P.pietraForte, 0.5);
  switch (s.use) {
    case 'orto': {
      sheet(L, f, w, d, SOIL);
      if (walled) ring(L, f, w, d, 1.7, stone);
      const n = Math.floor((d - 1.6) / 1.5);
      for (let i = 0; i < n; i++) {
        const z = -d / 2 + 1.2 + i * 1.5;
        for (const [a, c] of [[-w / 2 + 0.9, -0.5], [0.5, w / 2 - 0.9]]) if (r() < 0.9) L.box(GREENS[Math.floor(r() * 4)], f, a, c - r() * 0.8, 0, 0.18 + r() * 0.4, z - 0.34, z + 0.34);
      }
      if (w > 9) tree(fruit()[0], w / 2 - 1.8, -d / 2 + 1.6, 3.8);
      return;
    }
    case 'broilo': {
      sheet(L, f, w, d, mix(LAWN, P.meadow, 0.5));
      if (walled) ring(L, f, w, d, 2, stone);
      for (let x = -w / 2 + 2; x <= w / 2 - 1.8; x += 4.3) for (let z = -d / 2 + 2; z <= d / 2 - 1.8; z += 4.2) if (r() < 0.9) {
        const [kind, h] = fruit();
        tree(kind, x + (r() - 0.5) * 0.7, z + (r() - 0.5) * 0.7, h);
      }
      return;
    }
    case 'vine': {
      sheet(L, f, w, d, EARTH);
      const h = 2.3;
      for (let x = -w / 2 + 0.6; x <= w / 2 - 0.5; x += 2.6) for (const z of [-d / 2 + 0.6, d / 2 - 0.6]) L.box(P.oakSilver, f, x - 0.06, x + 0.06, 0, h, z - 0.06, z + 0.06);
      for (let x = -w / 2 + 0.5; x < w / 2 - 0.6; x += 1.3) L.box(GREENS[Math.floor(r() * 3)], f, x, x + 0.95, h - 0.08, h + 0.2 + r() * 0.15, -d / 2 + 0.3, d / 2 - 0.3);
      return;
    }
    case 'yard':
      sheet(L, f, w, d, EARTH);
      wood(L, sub(-w / 2 + 1.3, -d / 2 + 0.8));
      if (r() < 0.5) straw(L, sub(w / 2 - 1.8, -d / 2 + 1.8), 0.8);
      if (r() < 0.4 && w > 6) cart(L, sub(0, d / 2 - 1.6, 1.2 + r()), r() < 0.5 ? P.thatch : null);
      else jars(L, sub(w / 2 - 1.2, d / 2 - 1), 4);
      if (r() < 0.5) tree(fruit()[0], -w / 2 + 1.6, d / 2 - 1.4, 3.6);
      return;
    case 'pen':
      sheet(L, f, w, d, mix(EARTH, P.oakDark, 0.2));
      pen(L, f, w - 0.4, d - 0.4, stone, 0.95);
      for (let i = 0; i < 4; i++) goat(L, sub((r() - 0.5) * (w - 3), (r() - 0.5) * (d - 3), r() * 6), r() < 0.7 ? 0xe4dcc8 : 0x6a5644);
      return;
    case 'well':
      sheet(L, f, w, d, mix(P.cobble, P.pietraForte, 0.3));
      L.heap(P.travertine, f, 0, 0, [[0.95, 0], [0.9, 0.85], [0.6, 0.85], [0.6, 0.3], [0, 0.3]], 8);
      for (const x of [-0.85, 0.85]) L.box(P.oakDark, f, x - 0.07, x + 0.07, 0, 2.4, -0.07, 0.07);
      L.box(P.oakDark, f, -0.95, 0.95, 2.3, 2.45, -0.08, 0.08);
      return;
    case 'court':
      sheet(L, f, w, d, year < 1000 ? mix(P.travertine, P.gravel, 0.4) : mix(P.cotto, P.cobble, 0.55), 0.06, 0.1);
      if (r() < 0.5) tree(year > 1500 && r() < 0.5 ? 'lime' : 'fruit', 0, 0, 4.6);
      for (let i = 0; i < 3; i++) L.heap(P.terracotta, f, -w / 2 + 1 + i * 1.1, -d / 2 + 0.7, [[0.2, 0], [0.32, 0.5]], 6);
      for (let i = 0; i < 3; i++) L.heap(GREENS[i], f, -w / 2 + 1 + i * 1.1, -d / 2 + 0.7, [[0.34, 0.5], [0.4, 0.8], [0, 1.2]], 5);
      return;
    case 'green': {
      sheet(L, f, w, d, LAWN);
      for (const z of [-d / 2 + 0.4, d / 2 - 0.4]) hedge(L, f, -w / 2 + 0.3, z > 0 ? -0.9 : w / 2 - 0.3, z, 0.9, HEDGE);
      hedge(L, f, 0.9, w / 2 - 0.3, d / 2 - 0.4, 0.9, HEDGE);
      const T = L.of(P.gravel);
      T.quad(f(-0.7, 0.075, d / 2), f(0.7, 0.075, d / 2), f(0.7, 0.075, -d / 2 + 1), f(-0.7, 0.075, -d / 2 + 1));
      for (const x of [-w / 4 - 0.4, w / 4 + 0.4]) {
        const k = r();
        if (k < 0.3) tree('cypress', x, -d / 2 + 2, 7 + r() * 3);
        else if (k < 0.62) tree('lime', x, (r() - 0.5) * (d - 5), 5 + r() * 2.5);
        else if (k < 0.8 && w > 12) tree('umbrella', x, 0, 9 + r() * 3);
        else tree('fruit', x, (r() - 0.5) * (d - 4), 4);
        if (w > 9) L.heap(mix(P.leaf, [0xd8697a, 0xe0b53c, 0xd9d2e0][Math.floor(r() * 3)], 0.45), f, x, d / 2 - 1.7, [[1.1, 0], [1, 0.4], [0, 0.55]], 7, 0.6);
      }
      return;
    }
    case 'washing': {
      sheet(L, f, w, d, EARTH);
      const z = 0;
      for (const x of [-w / 2 + 0.8, w / 2 - 0.8]) L.box(P.oakSilver, f, x - 0.05, x + 0.05, 0, 2.2, z - 0.05, z + 0.05);
      for (let x = -w / 2 + 1.1; x < w / 2 - 1.7; x += 1.1) if (r() < 0.8) L.box(CLOTH[Math.floor(r() * 5)], f, x, x + 0.85, 2.1 - 0.7 - r() * 0.6, 2.1, z - 0.02, z + 0.02);
      return;
    }
    case 'cars': {
      const tar = year < 1970 ? mix(P.gravel, P.asphalt, 0.35) : P.asphalt;
      sheet(L, f, w, d, tar, 0.06, 0.2);
      const c = carColours(year);
      const rows = d > 12 ? [-d / 2 + 2.9, d / 2 - 2.9] : [-d / 2 + 2.9];
      const lines = L.of(0xdedbd0);
      for (const z of rows) for (let x = -w / 2 + 1.6; x < w / 2 - 1.3; x += 2.6) {
        if (year >= 1970) lines.quad(f(x - 1.34, 0.08, z + 2.3), f(x - 1.24, 0.08, z + 2.3), f(x - 1.24, 0.08, z - 2.3), f(x - 1.34, 0.08, z - 2.3));
        if (r() < (year < 1965 ? 0.4 : 0.74)) lowCar(L, sub(x, z + (r() - 0.5) * 0.4, r() < 0.5 ? 0 : Math.PI), c[Math.floor(r() * c.length)]);
      }
      if (year >= 1975 && w > 14) for (const x of [-w / 2 + 0.3, w / 2 - 0.3]) tree('lime', x, 0, 5 + r());
      return;
    }
    case 'boxes': {
      // lock-up garages in a row, doors to the yard in front
      sheet(L, f, w, d, mix(P.asphalt, P.gravel, 0.3), 0.06, 0.2);
      const c = -d / 2 + 2.8;
      const wall = mix(P.plaster, P.concrete, 0.4);
      L.box(wall, f, -w / 2 + 0.4, w / 2 - 0.4, -0.1, 2.4, c - 2.6, c + 2.6);
      L.box(P.concrete, f, -w / 2 + 0.2, w / 2 - 0.2, 2.4, 2.58, c - 2.8, c + 2.9);
      for (let x = -w / 2 + 0.7; x < w / 2 - 2.8; x += 2.75) L.box([0x6f7f72, 0x7a6a5a, 0x8b9094][Math.floor(r() * 3)], f, x, x + 2.35, 0, 2.1, c + 2.58, c + 2.64);
      if (d > 11) lowCar(L, sub((r() - 0.5) * (w - 6), d / 2 - 2.4, Math.PI / 2), carColours(year)[2]);
      return;
    }
    case 'pines':
    case 'lawn': {
      sheet(L, f, w, d, tint(LAWN, (r() - 0.5) * 0.03));
      const n = Math.max(1, Math.round((w * d) / 62));
      for (let i = 0; i < n; i++) {
        const k = r();
        const grown = Math.min(1, 0.55 + Math.max(0, year - 1955) / 90);
        const at: P2 = [(r() - 0.5) * (w - 3.4), (r() - 0.5) * (d - 3.4)];
        if (s.use === 'pines' ? k < 0.7 : k < 0.16) tree('umbrella', ...at, (9 + r() * 3) * grown);
        else if (k < 0.55) tree('lime', ...at, (6.5 + r() * 2) * grown);
        else if (k < 0.68) tree('pine', ...at, (10 + r() * 3) * grown);
        else if (k < 0.78) tree('cypress', ...at, (8 + r() * 3) * grown);
        else tree('bush', ...at, 1.1 + r() * 0.7);
      }
      if (s.use === 'lawn') {
        hedge(L, f, -w / 2 + 0.4, w / 2 - 0.4, -d / 2 + 0.4, 0.8, HEDGE);
        if (r() < 0.6) L.box(P.oak, f, -0.9, 0.9, 0.38, 0.46, d / 2 - 1.4, d / 2 - 1);
      }
      return;
    }
    case 'play':
      sheet(L, f, w, d, mix(LAWN, P.gravel, 0.4));
      for (const x of [-1.6, 1.6]) {
        L.box(0xb7453a, f, x - 0.05, x + 0.05, 0, 2.3, -0.05, 0.05);
        L.box(P.steel, f, x * 0.3 - 0.2, x * 0.3 + 0.2, 0.5, 0.56, -0.15, 0.15);
        for (const t of [-0.17, 0.17]) L.box(P.steel, f, x * 0.3 + t - 0.015, x * 0.3 + t + 0.015, 0.56, 2.25, -0.015, 0.015);
      }
      L.box(0xb7453a, f, -1.7, 1.7, 2.25, 2.35, -0.05, 0.05);
      L.box(0x3f6f9c, f, w / 4 - 0.5, w / 4 + 0.5, 0, 1.7, -2, -1.2);
      L.of(0xe0c060).quad(f(w / 4 - 0.35, 1.7, -1.2), f(w / 4 - 0.35, 0.15, 1.6), f(w / 4 + 0.35, 0.15, 1.6), f(w / 4 + 0.35, 1.7, -1.2));
      for (const x of [-w / 2 + 1.6, w / 2 - 1.6]) tree('lime', x, -d / 2 + 1.6, 6);
      return;
    case 'bocce':
      sheet(L, f, w, d, LAWN);
      for (const z of [-1.6, 1.6]) {
        L.of(mix(P.gravel, P.ochreWash, 0.3)).quad(f(-w / 2 + 1, 0.08, z + 1.3), f(w / 2 - 1, 0.08, z + 1.3), f(w / 2 - 1, 0.08, z - 1.3), f(-w / 2 + 1, 0.08, z - 1.3));
        L.box(P.oakDark, f, -w / 2 + 1, w / 2 - 1, 0, 0.25, z * 1.9 - 0.05, z * 1.9 + 0.05);
      }
      tree('lime', -w / 2 + 1.4, -d / 2 + 1, 6);
      tree('lime', w / 2 - 1.4, d / 2 - 1, 6);
      return;
    case 'works':
      sheet(L, f, w, d, EARTH);
      for (let i = 0; i < 3; i++) L.box(i % 2 ? P.cotto : P.concrete, f, -w / 2 + 1 + i * 2.1, -w / 2 + 2.5 + i * 2.1, 0, 0.7 + r() * 0.7, -1, 0.2);
      L.heap(P.gravel, f, w / 4, 1, [[1.8, 0], [0.9, 0.9], [0, 1.3]], 7);
      awning(L, sub(w / 4, -d / 2 + 2), 3.4, 2.6, P.steel);
      return;
    case 'waste':
      sheet(L, f, w, d, mix(P.grass, P.earth, 0.4));
      for (let i = 0; i < 4; i++) tree('bush', (r() - 0.5) * (w - 2), (r() - 0.5) * (d - 2), 0.8 + r() * 0.9);
      return;
    case 'field':
      return;
  }
}

/** Each age is drawn in four parts that change some years apart, so that the whole town does not turn at once. */
const PARTS = 4;
const part = (x: number, z: number) => (x < 10 ? 0 : 1) + (z < 5 ? 0 : 2);
export const fillProps: SiteProp[] = AGES.flatMap(([from, to], n) =>
  Array.from({ length: PARTS }, (_, q): SiteProp => ({
    id: `yards-${from}-${q + 1}`,
    since: from + (from > 1860 ? 0 : q * 3),
    until: to >= END ? undefined : to + (to > 1860 ? 0 : q * 3),
    build(b) {
      const L = new Layers();
      const { spots, trees, paved } = fill(n);
      for (const s of spots) if (part(s.x, s.z) === q) draw(L, s, from);
      for (const [x, z, k] of trees) if (part(x, z) === q) {
        const inTown = paved(x, z);
        const kind: LowTree = from < 1864 || inTown ? (k < 0.4 ? 'fruit' : k < 0.6 ? 'olive' : k < 0.75 ? 'cypress' : 'bush') : k < 0.25 ? 'umbrella' : k < 0.45 ? 'lime' : k < 0.6 ? 'cypress' : k < 0.72 ? 'pine' : 'bush';
        lowTree(L, kind, x, ground(x, z), z, kind === 'bush' ? 1 + k : kind === 'cypress' ? 7 + k * 5 : kind === 'umbrella' ? 8 + k * 6 : 4 + k * 3, k);
      }
      L.add(b);
    },
  })),
);
