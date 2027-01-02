import type { Lineage, Plot } from '@ah/kit';
import { lineages } from '../lineages';
import { plots } from '../plots';
import { BRANCH, CANAL, MAIN_LINE, water, type P2 } from './plan';
import { RUN_DOWN, RUN_UP } from './run';
import { roads, SQUARE } from './roads';
import { highways } from './highway';

/*
 * Which ground is taken, and in which years, so that the houses, trees, fences and crops of the site keep off the plots,
 * the streets, the railroad, the highways and the water.
 */
const SIZE: Record<string, [number, number]> = {
  megachurch: [49, 50], 'cast-iron-block': [32, 34], 'shopping-center': [46, 36], 'shopping-mall': [60, 50], 'main-street-today': [30, 34], 'victorian-bank': [33, 36], 'corporate-tower': [40, 42], 'fish-weir': [41, 59], 'grist-mill': [40, 33], waterworks: [40, 34],
  'iron-furnace': [41, 34], 'blast-furnaces': [60, 40], 'steel-stacks': [60, 40], 'fulfilment-center': [66, 57], 'highway-bridge': [31, 42], 'public-library': [39, 39], ballpark: [56, 56], 'movie-palace': [35, 38], 'drive-in': [60, 60], arena: [58, 67], motel: [41, 35], 'airport-terminal': [50, 40],
};
const HALF = { main: 5.4, lane: 4.4, path: 2.6, highway: 9 };

interface Taken {
  x: number;
  z: number;
  w: number;
  d: number;
  cos: number;
  sin: number;
  from: number;
  to: number;
  /** Kept clear of crops and woods, but not of a house or a garden tree (the yards between houses). */
  soft?: boolean;
  plot?: string;
}
const list: Taken[] = [];
const box = (x0: number, x1: number, z0: number, z1: number, from = -Infinity, to = Infinity) => list.push({ x: (x0 + x1) / 2, z: (z0 + z1) / 2, w: (x1 - x0) / 2, d: (z1 - z0) / 2, cos: 1, sin: 0, from, to });
/** A strip of ground along a line. */
export const strip = (pts: readonly P2[], half: number, from = -Infinity, to = Infinity, soft = false): void => {
  for (let i = 0; i + 1 < pts.length; i++) {
    const [[ax, az], [bx, bz]] = [pts[i], pts[i + 1]];
    const a = Math.atan2(-(bz - az), bx - ax);
    list.push({ x: (ax + bx) / 2, z: (az + bz) / 2, w: Math.hypot(bx - ax, bz - az) / 2 + half * 0.4, d: half, cos: Math.cos(a), sin: Math.sin(a), from, to, soft });
  }
};

/** The bigger places the site itself lays out: a rectangle each, [x, z, width, depth, turn], and its years. */
const place = (x: number, z: number, w: number, d: number, rot: number, from: number, to = Infinity) => {
  list.push({ x, z, w: w / 2, d: d / 2, cos: Math.cos(rot), sin: Math.sin(rot), from, to });
  return { x, z, w, d, rot, from, to };
};

/** Poor pasture that was never ploughed, which is why the links and the airfield were laid out on it. */
export const pasture = (x: number, z: number): number => {
  let d = Infinity;
  for (const [q, m] of [[PLACES.golf, 6], [PLACES.airfield, 10], [PLACES.apron, 12]] as const) {
    const [c, s] = [Math.cos(q.rot), Math.sin(q.rot)];
    const [u, v] = [(x - q.x) * c - (z - q.z) * s, (x - q.x) * s + (z - q.z) * c];
    d = Math.min(d, Math.hypot(Math.max(0, Math.abs(u) - q.w / 2 - m), Math.max(0, Math.abs(v) - q.d / 2 - m)));
  }
  return Math.max(0, 1 - d / 14);
};

export const PLACES = {
  // burial ground of the churches, moved out of the town to the hill in the fashion of the 1840s
  star: place(72, 452, 26, 26, 0, 1937),
  cemetery: place(-292, -128, 58, 62, 0, 1851),
  gasworks: place(285, 94, 40, 30, 0, 1855, 1954),
  ballfield: place(-155, 333, 84, 54, 0, 1912),
  golf: place(-430, -392, 190, 200, 0.12, 1922),
  airfield: place(-700, -298, 360, 34, 0.1, 1934),
  apron: place(-560, -264, 72, 30, 0.1, 1950),
  hangar: place(-500, -252, 44, 34, 0.1, 1934),
  waterTower: place(284, -432, 17, 17, 0, 1956),
  school: place(-96, -508, 62, 34, 0, 1951),
  football: place(-196, -486, 74, 118, 0, 1951),
  mallLot: place(335, -100, 116, 112, 0, 1976),
  anchorWest: place(279, -188, 38, 40, 0, 1976),
  anchorEast: place(381, -188, 38, 40, 0, 1981),
  bigBox: place(434, -190, 62, 48, 0, 1997),
  bigBoxLot: place(434, -118, 62, 92, 0, 1997),
  officesA: place(-104, -566, 46, 26, 0, 1987),
  officesB: place(-160, -566, 46, 26, 0, 1991),
  truckYard: place(-120, -752, 90, 14, 0, 2016),
  officeLot: place(-99, -533, 64, 14, 0, 1987),
  churchLot: place(-469.6, -82.8, 44, 20, -0.353, 1996),
  scrapyard: place(296, 199, 56, 17, 0.2, 1948, 2004),
  lotWalnut: place(170, -79, 60, 46, 0, 1966, 2014),
  lotFront: place(-80, 57.5, 40, 19, 0, 1966, 2019),
  lotMarket: place(-189, -16, 44, 20, 0, 1966, 2015),
};

/** When a plot is first built on: its `since`, or the first stage of its lineage that it does not skip. */
function first(p: Plot, l: Lineage): number {
  if (p.since !== undefined) return p.since;
  return l.stages.find((s) => !p.skip?.includes(s.def.id))?.from ?? Infinity;
}
for (const p of plots) {
  const l = lineages.find((k) => k.id === p.lineage);
  if (!l) continue;
  // (the largest thing that ever stands there: the lot is the lot)
  let [w, d] = [0, 0];
  for (const st of l.stages) {
    if (p.skip?.includes(st.def.id) || (p.since !== undefined && (st.builtUntil ?? 9999) < p.since)) continue;
    const s = SIZE[st.def.id] ?? l.plotSize;
    [w, d] = [Math.max(w, s[0]), Math.max(d, s[1])];
    if (st.def.id === p.keep) break;
  }
  list.push({ x: p.x, z: p.z, w: w / 2, d: d / 2, cos: Math.cos(p.rotY), sin: Math.sin(p.rotY), from: first(p, l), to: p.until ?? Infinity, plot: p.id });
}
for (const r of roads) strip(r.pts, HALF[r.kind], r.since, r.until);
box(SQUARE.x0 - 2, SQUARE.x1 + 2, SQUARE.z0 - 2, SQUARE.z1 + 2, SQUARE.since);
strip(MAIN_LINE, 6.5, 1855);
strip(BRANCH, 4.2, 1903);
strip(CANAL, 11.5, 1829);
strip(RUN_UP.filter((_, i) => i % 4 === 0), 4.5);
strip(RUN_DOWN.filter((_, i) => i % 4 === 0), 5);
// (the highways of 1994 are the widest; what stood in their way went in 1955 and 1957)
const circles = highways.get(1994)!.clearings(undefined, 4);
const grid = new Map<number, { x: number; z: number; r: number }[]>();
for (const c of circles)
  for (let i = Math.floor((c.x - c.r - 12) / 40); i <= Math.floor((c.x + c.r + 12) / 40); i++)
    for (let j = Math.floor((c.z - c.r - 12) / 40); j <= Math.floor((c.z + c.r + 12) / 40); j++) {
      const k = i * 1000 + j;
      let g = grid.get(k);
      if (!g) grid.set(k, (g = []));
      g.push(c);
    }
export const onHighway = (x: number, z: number, m = 0): boolean => (grid.get(Math.floor(x / 40) * 1000 + Math.floor(z / 40)) ?? []).some((c) => Math.hypot(c.x - x, c.z - z) < c.r + m);

/** How much of the ground near a highway lies outside its fence: the right of way is mown grass. */
export const beyondFence = (x: number, z: number): number => (!onHighway(x, z, 12) ? 1 : onHighway(x, z, 9) ? 0 : 0.5);

/**
 * How much of a spot is open land in a year, 0..1: not a lot, a yard, a street or its verge, a few metres round them
 * included. It is asked of every point of the land that is painted, so what is taken is drawn once on a grid for each year.
 */
const GRID = 7;
const WIDE = 300;
const grids = new Map<number, Uint8Array>();
export const openLand = (x: number, z: number, year: number): number => {
  let g = grids.get(year);
  if (!g) {
    grids.set(year, (g = new Uint8Array(WIDE * WIDE)));
    for (const t of list) {
      if (t.from > year || t.to <= year) continue;
      const reach = Math.hypot(t.w, t.d) + 8;
      for (let i = Math.max(0, Math.floor((t.x - reach) / GRID) + WIDE / 2); i <= Math.min(WIDE - 1, Math.ceil((t.x + reach) / GRID) + WIDE / 2); i++)
        for (let j = Math.max(0, Math.floor((t.z - reach) / GRID) + WIDE / 2); j <= Math.min(WIDE - 1, Math.ceil((t.z + reach) / GRID) + WIDE / 2); j++)
          if (hit(t, (i - WIDE / 2) * GRID, (j - WIDE / 2) * GRID, 6)) g[i * WIDE + j] = 1;
    }
  }
  const [u, v] = [x / GRID + WIDE / 2, z / GRID + WIDE / 2];
  const [i, j] = [Math.floor(u), Math.floor(v)];
  if (i < 0 || j < 0 || i > WIDE - 2 || j > WIDE - 2) return 1;
  const [a, c] = [u - i, v - j];
  const k = i * WIDE + j;
  return 1 - ((g[k] * (1 - a) + g[k + WIDE] * a) * (1 - c) + (g[k + 1] * (1 - a) + g[k + WIDE + 1] * a) * c);
};

/** Keeps a piece of ground for something the site puts there. */
export const reserve = (x: number, z: number, w: number, d: number, rotY: number, from = -Infinity, to = Infinity, soft = false): void => {
  list.push({ x, z, w: w / 2, d: d / 2, cos: Math.cos(rotY), sin: Math.sin(rotY), from, to, soft });
};
const hit = (t: Taken, x: number, z: number, m: number): boolean => {
  const dx = x - t.x;
  const dz = z - t.z;
  return Math.abs(dx * t.cos - dz * t.sin) < t.w + m && Math.abs(dx * t.sin + dz * t.cos) < t.d + m;
};
const meet = (a: Taken, c: Taken, m: number): boolean => {
  for (const p of [a, c])
    for (const [ux, uz] of [[p.cos, -p.sin], [p.sin, p.cos]]) {
      const reach = [a, c].reduce((t, q) => t + q.w * Math.abs(q.cos * ux - q.sin * uz) + q.d * Math.abs(q.sin * ux + q.cos * uz), 0);
      if (Math.abs((a.x - c.x) * ux + (a.z - c.z) * uz) >= reach + m) return false;
    }
  return true;
};
/** For a stretch of years, whether a point has `m` metres of free ground round it. */
export const freeIn = (from: number, to: number, woods = false): ((x: number, z: number, m: number) => boolean) => {
  const here = list.filter((t) => t.from < to && t.to > from && (woods || !t.soft));
  const road = to > 1955;
  return (x, z, m) => water.edge(x, z) > m + 1 && !(road && onHighway(x, z, m)) && !here.some((t) => hit(t, x, z, m));
};
/** What the buildings of some plots cover, [x0, x1, z0, z1], where a neighbour is to stand against the wall itself and not at the edge of the lot. */
export type Walls = Record<string, readonly [number, number, number, number]>;
/**
 * How long a lot may stand from a given year: until the year something else takes its ground, or null if that is taken
 * already.
 */
export function lotUntil(x: number, z: number, w: number, d: number, rotY: number, from: number, walls: Walls = {}): number | null {
  const me: Taken = { x, z, w: w / 2, d: d / 2, cos: Math.cos(rotY), sin: Math.sin(rotY), from, to: Infinity };
  let end = Infinity;
  const reach = (w + d) / 2;
  for (const q of list) {
    if (q.soft || q.to <= from || q.from >= end || Math.abs(q.x - x) > reach + q.w + q.d || Math.abs(q.z - z) > reach + q.w + q.d) continue;
    const k = q.plot ? walls[q.plot] : undefined;
    const t: Taken = k ? { x: (k[0] + k[1]) / 2, z: (k[2] + k[3]) / 2, w: (k[1] - k[0]) / 2, d: (k[3] - k[2]) / 2, cos: 1, sin: 0, from: q.from, to: q.to } : q;
    if (!meet(me, t, -0.3)) continue;
    if (t.from <= from) return null;
    end = t.from;
  }
  for (const [u, v] of [[0, 0], [-1, -1], [1, -1], [1, 1], [-1, 1], [0, 1], [0, -1]]) {
    const [lx, lz] = [(u * w) / 2, (v * d) / 2];
    const [px, pz] = [x + me.cos * lx + me.sin * lz, z - me.sin * lx + me.cos * lz];
    if (water.edge(px, pz) < 5) return null;
    if (onHighway(px, pz)) {
      if (from >= 1955) return null;
      end = Math.min(end, 1954);
    }
  }
  return end;
}
