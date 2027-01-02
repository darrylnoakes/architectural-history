import type { SiteProp } from '@ah/kit';
import { X, Z, ground, shore, type P2 } from './plan';
import './agora';
import { claim, spans } from './claims';
import { height, house, type HouseLot, type Style } from './house';
import { E1, PORT_X, PORT_Z, roads } from './roads';
import { block, type Block } from './sizes';
import { Layers, rng } from './small';
import { reserve } from './taken';

/*
 * The houses between the houses.
 *
 * The plots are the buildings that can be opened and read about; here the streets between them are closed. Along each
 * side of each street narrow lots are set out one after another wherever the ground is free, and each lot is built on,
 * altered and given up through the ages (house.ts draws the house of each age). Neighbours do not change in one year:
 * each quarter has its own round of years.
 *
 * The ancient city fills from about 640 BC, lies in ruins from 146 BC, is built up again as a Roman colony from about
 * AD 20 to 120, and thins after 400. The medieval town stands on the old forum and under the rock from about 1050 to
 * 1312, the Ottoman one from 1480 to 1822. After the earthquake of 1858 the new town by the sea is built in some
 * fifteen years, falls in 1928, is built up low again, and turns into flats from 1955.
 */
const END = 2026;
// the temple's hill, the forum, the spring's court, the ground dug since 1896
claim(block(X.harbour - 72, 96, 92, 62, 0), -900);
claim(block(-4, 164, 152, 56, 0), -700, 640);
claim(block(50, -14, 28, 30, 0));
claim(block(-30, 130, 290, 226, 0), 1896);
claim(block(-90, -190, 60, 40, 0), 1858); // (the works by the line)

type Life = (h: HouseLot, from: number, to: number) => [year: number, style: Style | null][];
interface Lot extends HouseLot {
  quarter: number;
  b: Block;
  from: number;
  to: number;
  life: [number, Style | null][];
  foot: number;
  y: number;
}
const lots: Lot[] = [];
const r = rng(4107);
const quarterOf = (x: number, z: number): number => Math.floor((x + 730) / 145) + 10 * Math.floor((z + 420) / 118);
/** Puts a house on a rectangle of ground for each stretch of years in which it is free. */
function build(h: Omit<HouseLot, 'n'>, from: number, to: number, life: Life, least: number, slope = 1.3): boolean {
  const b = block(h.x, h.z, h.w - 0.06, h.d - 0.06, h.rotY);
  const at = (u: number, v: number): P2 => [h.x + b.cos * u * b.w + b.sin * v * b.d, h.z - b.sin * u * b.w + b.cos * v * b.d];
  const corners = ([[-1, -1], [1, -1], [1, 1], [-1, 1], [0, 1]] as P2[]).map(([u, v]) => at(u, v));
  if (corners.some(([x, z]) => shore(x, z) < 2.2)) return false;
  const ys = corners.map(([x, z]) => ground(x, z));
  const y = Math.max(ys[2], ys[3], ys[4], (ys[0] + ys[1]) / 2);
  const foot = y - Math.min(...ys);
  if (Math.max(...ys) - y > slope || foot > slope + 0.4) return false;
  const free = spans(b, from, to).filter(([a, c]) => c - a >= least);
  for (const [a, c] of free) {
    claim(b, a, c, -0.1);
    reserve(h.x, h.z, h.w, h.d, h.rotY, a, c, false, true);
    const lot: Lot = { ...h, n: lots.length, quarter: quarterOf(h.x, h.z), b, from: a, to: c, life: [], foot, y };
    lot.life = life(lot, a, c);
    lots.push(lot);
  }
  return free.length > 0;
}
interface RowOpts {
  wide: [number, number];
  deep: number[];
  sides?: (1 | -1)[];
  from?: number;
  to?: number;
  /** Share of the lots left open. */
  spare?: number;
  least?: number;
  slope?: number;
}
/** Sets lots out along both sides of a street. */
function row(pts: P2[], half: number, since: number, until: number, life: Life, o: RowOpts): void {
  const seg = pts.slice(1).map((q, i) => {
    const [a, len] = [pts[i], Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1])];
    return { a, u: [(q[0] - a[0]) / len, (q[1] - a[1]) / len] as P2, len, s: 0 };
  });
  let long = 0;
  for (const g of seg) {
    g.s = long;
    long += g.len;
  }
  const at = (s: number): P2 => {
    const g = seg.find((q) => s <= q.s + q.len) ?? seg[seg.length - 1];
    return [g.a[0] + g.u[0] * (s - g.s), g.a[1] + g.u[1] * (s - g.s)];
  };
  for (const side of o.sides ?? ([1, -1] as const))
    for (let s = (o.from ?? 0) + 0.3; s < Math.min(long, o.to ?? long) - o.wide[0] * 0.6; ) {
      const [wr, k, q, gap] = [r(), r(), r(), r()];
      const w = o.wide[0] + wr * (o.wide[1] - o.wide[0]);
      let done = 0;
      for (const wide of [w, o.wide[0] * 0.85, o.wide[0] * 0.68]) {
        const [p0, p1] = [at(s), at(Math.min(long, s + wide))];
        const l = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) || 1;
        const u: P2 = [(p1[0] - p0[0]) / l, (p1[1] - p0[1]) / l];
        const n: P2 = [-u[1] * side, u[0] * side];
        for (const d of o.deep) {
          const off = half + d / 2;
          const [x, z] = [p0[0] + u[0] * (wide / 2) + n[0] * off, p0[1] + u[1] * (wide / 2) + n[1] * off];
          if (gap < (o.spare ?? 0)) {
            done = wide;
            break;
          }
          if (build({ x, z, rotY: Math.atan2(-n[0], -n[1]), w: wide, d, k, q, half }, since, until, life, o.least ?? 40, o.slope)) {
            done = wide;
            break;
          }
        }
        if (done) break;
      }
      s += done || 1.5;
    }
}
const street = (id: string): P2[] => {
  const q = roads.find((v) => v.id === id);
  if (!q) throw new Error(`no street ${id}`);
  return q.pts as P2[];
};
/** A few houses standing about a place, each turned its own way. */
function cluster(x: number, z: number, rad: number, count: number, since: number, until: number, life: Life, seed: number, size: [number, number, number, number] = [5, 7.5, 4.5, 6], slope = 1): void {
  const t = rng(seed);
  for (let i = 0, got = 0; i < count * 9 && got < count; i++) {
    const [a, m] = [t() * 6.283, Math.sqrt(t()) * rad];
    const h = { x: x + Math.cos(a) * m, z: z + Math.sin(a) * m, rotY: Math.round(t() * 4) * 1.571 + (t() - 0.5) * 0.9, w: size[0] + t() * (size[1] - size[0]), d: size[2] + t() * (size[3] - size[2]), k: t(), q: t(), half: 1.5 };
    if (build(h, since, until, life, 60, slope)) got++;
  }
}

// ------------------------------------------------------------------ the lives of the lots

/** A year of its own for each lot, in steps, so that the houses of a quarter that change together are one piece. */
const years = (h: HouseLot, a: number, c: number, step: number, what = 0): number => {
  const t = (h.k * 7.13 + h.q * 3.7 + what * 0.37) % 1;
  const q = quarterOf(h.x, h.z);
  return a + Math.round((t * (c - a)) / step) * step + Math.round((((q * 7) % 11) / 11) * step * 0.9);
};
const ancient: Life = (h) => {
  const first = h.q < 0.55 ? years(h, -650, -560, 45) : years(h, -540, -470, 35);
  const back = years(h, -40, 104, 24);
  // (the outer quarters are not all settled again)
  const again = h.k < (Math.hypot(h.x - 10, h.z - 130) < 170 || h.z < -60 ? 0.96 : 0.72);
  const left = years(h, 400, 550, 50, 1);
  return [[first, 'court'], [-146, 'ruin'], ...(h.q < 0.3 ? [[-40, null] as [number, null]] : []), ...(again ? [[back, 'roman'], [left, 'ruin'], [left + 130, null]] : [[40, null]]) as [number, Style | null][]];
};
const medieval: Life = (h) => [[years(h, 1052, 1150, 33), 'medieval'], [h.q < 0.5 ? 1312 : years(h, 1318, 1346, 14), 'ruin'], [h.k < 0.5 ? 1390 : 1430, null]];
const ottoman: Life = (h) => [[h.q < 0.4 ? years(h, 1480, 1580, 50) : years(h, 1610, 1750, 46), 'ottoman'], [1822, 'ruin'], [h.k < 0.35 ? years(h, 1829, 1841, 6) : years(h, 1842, 1850, 4), h.k < 0.35 ? 'village' : null], [1858, 'ruin'], [1866, null]];
/** The old village after the earthquake, and the houses of concrete that follow. */
const village: Life = (h) => [[years(h, 1860, 1905, 15), 'village'], ...(h.k > 0.42 ? [[years(h, 1960, 2000, 10), 'low'] as [number, Style]] : [])];
const newTown: Life = (h) => {
  const shed = h.q > 0.9;
  const list: [number, Style | null][] = [[years(h, 1860, 1884, 8), 'neo']];
  const fell = h.k < 0.8;
  if (fell) list.push([1928, 'ruin'], [years(h, 1929, 1935, 3), 'quake']);
  if (!shed) list.push([years(h, 1956, 1988, 8, 1), 'flats']);
  return list;
};
const edge: Life = (h) => [[years(h, 1924, 1927, 3), 'refugee'], ...(h.q < 0.84 ? [[years(h, 1962, 1998, 9, 1), h.q < 0.5 ? 'flats' : 'low'] as [number, Style]] : [])];
const suburb: Life = (h) => [[years(h, 1960, 2000, 10), h.q < 0.35 ? 'flats' : 'low']];
const mud = (a: number, c: number): Life => (h) => [[years(h, a, a + (c - a) * 0.4, 30), 'mud'], [Math.round(c - (c - a) * 0.15 * h.q), null]];

// ------------------------------------------------------------------ where they stand

const TOWNHOUSE: RowOpts = { wide: [9.5, 12.5], deep: [15, 12.5, 10], spare: 0.02 };
const has = (id: string) => roads.some((v) => v.id === id);
const city = ['lane-e1', 'lane-e2', 'lane-e3', 'lane-e4', 'lane-e5', 'lane-e6', 'lane-w0', 'lane-w1', 'lane-w2', 'lane-stoa', 'lane-spring', 'lane-north', 'street-e1', 'street-e2', 'street-e3', 'street-west'];
row(street('harbour-road'), 4.2, -650, 800, ancient, { ...TOWNHOUSE, from: 30, to: 246, deep: [12.5, 10], spare: 0.1 });
row(street('south-road-first'), 4.2, -650, 800, ancient, TOWNHOUSE);
row(street('west-road'), 4.2, -650, 800, ancient, { ...TOWNHOUSE, to: 142 });
for (const id of city) if (has(id)) row(street(id), 3, -650, 800, ancient, TOWNHOUSE);
for (const i of PORT_Z.keys()) row([[PORT_X[0], PORT_Z[i]], [PORT_X[PORT_X.length - 1], PORT_Z[i]]], 3, -600, 800, ancient, TOWNHOUSE);
row([[PORT_X[0], Z.coast], [PORT_X[PORT_X.length - 1], Z.coast]], 4, -600, 800, ancient, TOWNHOUSE);
row([[4, Z.quay], [PORT_X[PORT_X.length - 1], Z.quay]], 4.2, -600, 800, ancient, { ...TOWNHOUSE, sides: [1] });
for (const x of PORT_X) row([[x, Z.quay], [x, PORT_Z[1]]], 3, -600, 800, ancient, TOWNHOUSE);

// the medieval town on the forum, its suburb under the rock, and the Ottoman town after it on much the same lines
const OLD: RowOpts = { wide: [7.2, 10.5], deep: [12, 9.5, 7.5], spare: 0.05 };
const LATER: RowOpts = { wide: [6.6, 9.6], deep: [13, 10.5, 8.6], spare: 0.05 };
const crooked = roads.filter((v) => v.id.startsWith('alley-')).map((v) => v.id);
const UNDER: P2[] = [[-112, 337], [-84, 341], [-40, 338], [0, 343], [44, 339], [84, 342]];
for (const [life, o, since, until, lanes] of [
  [medieval, OLD, 1050, 1440, ['lane-e2', 'lane-e3', 'lane-e4', 'lane-e5', 'lane-spring-again', 'lane-stoa', 'lane-forum', 'street-e1', 'street-e2']],
  [ottoman, LATER, 1478, 1868, ['lane-e2', 'lane-e3', 'lane-e4', 'lane-e5', 'lane-spring-again', 'lane-forum', 'street-e1', 'street-e2', 'street-e3']],
] as [Life, RowOpts, number, number, string[]][]) {
  row(street('south-road-first'), 3.8, since, until, life, o);
  row([[0, 40], [0, 117], [0, 138]], 3.8, since, until, life, o);
  row(street('under-rock'), 2.2, since, until, life, { ...o, slope: 3 });
  row(UNDER, 1.6, since, until, life, { ...o, spare: 0.12, slope: 4.2, deep: [9.5, 8] });
  for (const id of crooked) row(street(id), 1.75, since, until, life, o);
  for (const id of lanes) if (has(id)) row(street(id), 2.8, since, until, life, o);
  row([[E1, 138.7], [X.south, 138.7]], 2.8, since, until, life, o);
}
// what people built between the walls of the rock
cluster(2, 436, 46, 26, 560, 1822, (h) => [[years(h, 600, 900, 50), 'medieval'], [years(h, 1470, 1620, 30), 'ottoman']], 31, [6, 9, 5.5, 8], 1.2);
cluster(-30, 418, 26, 8, 620, 1822, (h) => [[years(h, 640, 1000, 60), 'medieval'], [years(h, 1470, 1620, 30), 'ottoman']], 32, [6, 8, 5.5, 7], 1.2);

// the villages before the city
cluster(287, 112, 58, 20, -2700, -2150, mud(-2690, -2150), 33);
cluster(287, 116, 56, 14, -2000, -1420, mud(-1990, -1420), 34);
cluster(290, 112, 62, 24, -1420, -1120, mud(-1420, -1130), 35);
for (const [i, [x, z]] of ([[190, 104], [-200, 190], [70, 84], [-60, 190]] as P2[]).entries()) cluster(x, z, 34, i < 3 ? 9 : 5, -990, -640, mud(-980, -645), 40 + i, [4.5, 6, 6, 9]);

// the old village from 1860
const VILLAGE: RowOpts = { wide: [9, 13], deep: [12, 10], spare: 0.16, least: 30 };
for (const id of ['village-e2', 'village-e3', 'village-e4', 'village-e5', 'village-street-1', 'village-street-2']) row(street(id), 2.6, 1859, END, village, VILLAGE);

// the new town: first along the streets that run with the shore, then along the avenues
const BLOCK: RowOpts = { wide: [11, 14.5], deep: [15.5, 13, 10.5], spare: 0.03, least: 22 };
for (const z of [Z.coast, Z.quay, Z.inland]) row([[59, z], [295, z]], z === Z.inland ? 4.4 : 5.25, 1859, END, newTown, { ...BLOCK, ...(z === Z.quay ? { sides: [1] as (1 | -1)[] } : {}) });
for (const z of [Z.coast, Z.quay, Z.inland]) {
  const o = { ...BLOCK, ...(z === Z.quay ? { sides: [1] as (1 | -1)[] } : {}) };
  row([[4, z], [59, z]], z === Z.inland ? 4.4 : 5.25, 1859, END, newTown, o);
  row([[295, z], [413, z]], z === Z.inland ? 4.4 : 5.25, 1923, END, edge, o);
  row([[-58, z], [-5, z]], z === Z.inland ? 4.4 : 5.25, 1923, END, edge, o);
}
for (const x of [59, 118, 177, 236, 295]) row([[x, Z.quay + 5], [x, Z.inland + 34]], x === X.station ? 5.25 : 4.4, 1859, END, newTown, BLOCK);
for (const x of [0, 354, 413]) row([[x, Z.quay + 5], [x, Z.inland + 34]], x ? 4.4 : 5.25, 1923, END, edge, BLOCK);
// along the road to the old city, the road to the Isthmus and the coast road: houses of our own day
row([[0, -160], [0, -113]], 5.5, 1957, END, suburb, { ...BLOCK, spare: 0.05 });
row([[-120, -297], [-300, -297]], 4.5, 1957, END, suburb, { ...BLOCK, sides: [-1, 1], spare: 0.1 });
for (const x of [-118, -177, -236]) row([[x, -242], [x, -184]], 4.5, 1957, END, suburb, BLOCK);
row([[14, Z.isthmus], [330, Z.isthmus]], 5.5, 1957, END, suburb, { ...BLOCK, spare: 0.1, sides: [1] });
row([[-280, -242], [-112, -242], [-60, -256]], 5.5, 1957, END, suburb, { ...BLOCK, spare: 0.15 });

// ------------------------------------------------------------------ the pieces

interface Piece {
  lot: Lot;
  style: Style;
  from: number;
  to: number;
}
const pieces: Piece[] = [];
const groups = new Map<string, Piece[]>();
for (const h of lots) {
  const l = h.life.filter(([y]) => y < h.to).sort((p, q) => p[0] - q[0]);
  l.forEach(([y, style], i) => {
    const [from, to] = [Math.max(y, h.from), Math.min(l[i + 1]?.[0] ?? h.to, h.to)];
    if (!style || to <= from) return;
    // (a few years before the ground is taken are no reason to build)
    if (style !== 'ruin' && to - from < 9) return;
    const p = { lot: h, style, from, to };
    pieces.push(p);
    const key = `${h.quarter}:${from}:${to}`;
    const g = groups.get(key);
    if (g) g.push(p);
    else groups.set(key, [p]);
  });
}
/** What stands against a house on its left and right in the middle of its years. */
const near = (p: Piece, s: number): number => {
  const year = Math.min(p.to - 1, p.from + 30);
  const h = p.lot;
  const [x, z] = [h.x + h.b.cos * s * (h.w / 2 + 0.7), h.z - h.b.sin * s * (h.w / 2 + 0.7)];
  let best = 0;
  for (const q of pieces) {
    if (q.from > year || q.to <= year || q.lot === h) continue;
    const [dx, dz] = [x - q.lot.x, z - q.lot.z];
    if (Math.abs(dx) > 18 || Math.abs(dz) > 18) continue;
    if (Math.abs(dx * q.lot.b.cos - dz * q.lot.b.sin) < q.lot.b.w && Math.abs(dx * q.lot.b.sin + dz * q.lot.b.cos) < q.lot.b.d) best = Math.max(best, height(q.lot, q.style));
  }
  return best;
};
export const fabricProps: SiteProp[] = [...groups.entries()].map(([key, list]): SiteProp => {
  const { from, to } = list[0];
  return {
    id: `houses-${key.replace(/:/g, '-')}`,
    since: from,
    ...(to >= END ? {} : { until: to }),
    solid: true,
    build(b) {
      const L = new Layers();
      for (const p of list) {
        house(L, p.lot, p.style, from, p.lot.y, { left: near(p, -1), right: near(p, 1) }, p.lot.foot + 0.15);
        if (p.style !== 'ruin') b.collider(p.lot.w - 0.1, p.lot.d - 0.1, { at: [p.lot.x, p.lot.y, p.lot.z], rotY: p.lot.rotY });
      }
      L.add(b);
    },
  };
});
/** For the checks: each house with its years. */
export const fabricPieces = pieces;
