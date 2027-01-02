import { mulberry32, type Lineage, type Plot } from '@ah/kit';
import bazaar from '../lineages/bazaar';
import basti from '../lineages/basti';
import bridge from '../lineages/bridge';
import bungalow from '../lineages/bungalow';
import court from '../lineages/court';
import farm from '../lineages/farm';
import fort from '../lineages/fort';
import gate from '../lineages/gate';
import haveli from '../lineages/haveli';
import home from '../lineages/home';
import mosque from '../lineages/mosque';
import sarai from '../lineages/sarai';
import school from '../lineages/school';
import station from '../lineages/station';
import stupa from '../lineages/stupa';
import tank from '../lineages/tank';
import temple from '../lineages/temple';
import works from '../lineages/works';
import { plots } from '../plots';
import { CANAL, FAR, STATION, X, field, type Rect } from './plan';
import { BYPASS, EXPRESS_EAST, EXPRESS_NORTH, EXPRESS_WEST, JUNCTION, OVER } from './highway';
import { roads } from './roads';

/*
 * What ground is taken, and when. The fields, the trees, the bare earth between the houses and the
 * things that stand on it all ask here before they are placed, so nothing in the landscape has to be
 * moved when a plot or a road is.
 */

/** Stages that are larger than their lineage's plot, or much smaller: the ground each really takes. */
const SIZE: Record<string, [number, number]> = {
  'terrazzo-house': [12.4, 20.4], 'refugee-colony': [46, 34], 'board-flats': [54, 40], 'unauthorised-colony': [30, 26], 'gated-towers': [64, 52],
  farmhouse: [70, 90], 'red-temple': [28, 46], 'mansion-temple': [34, 45], 'birla-temple': [44, 60], 'marble-temple': [90, 110],
  'vaishnava-hermitage': [30, 36], 'widows-ashram': [34, 40], 'world-ashram': [56, 64], 'lodi-tomb': [40, 46], 'friday-mosque': [54, 62], dargah: [34, 38], 'colony-mosque': [16, 24],
  'kushan-citadel': [76, 66], cantonment: [96, 78], barracks: [96, 78], 'police-station': [33, 30], collectorate: [60, 45], 'district-courts': [72, 50], 'development-office': [60, 40], 'corporation-office': [54, 40],
  'dynastic-shrine': [42, 48], cinema: [30, 40], mall: [74, 58], 'gin-mill': [63, 49], 'industrial-estate': [60, 46], refinery: [130, 102],
  'river-ghat': [60, 30], 'cenotaph-tank': [82, 100], waterworks: [31, 31], museum: [32, 28], college: [75, 44], 'inter-college': [67, 47], 'private-college': [80, 56],
  'imperial-sarai': [90, 90], dharamshala: [22.6, 32.8], 'dak-bungalow': [40, 44], 'tourist-bungalow': [44, 34], 'pilgrims-hotel': [36, 32],
  'junction-station': [80, 40], 'bus-stand': [50, 40], 'toll-plaza': [70, 44],
};

export interface Taken {
  x: number;
  z: number;
  /** Half sizes along its own two axes, and its turn. */
  w: number;
  d: number;
  cos: number;
  sin: number;
  from: number;
  to: number;
  road?: boolean;
  wall?: boolean;
  /** Ground kept for a prop (`reserve`), not for a plot. */
  yard?: boolean;
  /** The river at low water, with its edge. */
  water?: boolean;
}

/** The first year a plot is built on; this follows `plotSchedule` in the engine as far as its first stage. */
function firstBuilt(plot: Plot, lineage: Lineage): number {
  const lag = plot.lag ?? 0;
  for (let i = 0; i < lineage.stages.length; i++) {
    const st = lineage.stages[i];
    if (plot.skip?.includes(st.def.id)) continue;
    const window = (st.builtUntil ?? lineage.stages[i + 1]?.from ?? 2025) - st.from;
    const from = Math.round(st.from + (i === 0 && plot.since === undefined ? 0 : lag * Math.max(0, window)));
    if (plot.since !== undefined && from < plot.since) continue;
    if (st.end && st.end.fate !== 'renew' && st.end.year <= from) continue;
    return from;
  }
  return Infinity;
}

const list: Taken[] = [];
const box = (r: Rect, from = -Infinity, to = Infinity) => list.push({ x: (r.x0 + r.x1) / 2, z: (r.z0 + r.z1) / 2, w: (r.x1 - r.x0) / 2, d: (r.z1 - r.z0) / 2, cos: 1, sin: 0, from, to });
/** Half a road's width with its pavements, at its widest. */
export const HALF = { main: 5.3, lane: 4.4, path: 1.4, highway: 8 };

const lineages: Lineage[] = [bazaar, basti, bridge, bungalow, court, farm, fort, gate, haveli, home, mosque, sarai, school, station, stupa, tank, temple, works];
{
  for (const p of plots) {
    const l = lineages.find((k) => k.id === p.lineage);
    if (!l) continue;
    const from = firstBuilt(p, l);
    if (from === Infinity) continue;
    let [w, d] = [0, 0];
    for (const st of l.stages) {
      if (p.skip?.includes(st.def.id)) continue;
      const s = SIZE[st.def.id] ?? l.plotSize;
      w = Math.max(w, s[0]);
      d = Math.max(d, s[1]);
    }
    list.push({ x: p.x, z: p.z, w: w / 2, d: d / 2, cos: Math.cos(p.rotY), sin: Math.sin(p.rotY), from, to: p.until ?? Infinity });
  }
  for (const r of roads) {
    for (let i = 0; i + 1 < r.pts.length; i++) {
      const [ax, az] = r.pts[i];
      const [bx, bz] = r.pts[i + 1];
      const a = Math.atan2(-(bz - az), bx - ax);
      list.push({ x: (ax + bx) / 2, z: (az + bz) / 2, w: Math.hypot(bx - ax, bz - az) / 2 + HALF[r.kind] * 0.6, d: HALF[r.kind], cos: Math.cos(a), sin: Math.sin(a), from: r.since ?? -Infinity, to: r.until ?? Infinity, road: true });
    }
  }
  // the river, and what the props take
  {
    const c = field.courses[0];
    const along = (a: [number, number], b: [number, number], half: number, from?: number) => list.push({ x: (a[0] + b[0]) / 2, z: (a[1] + b[1]) / 2, w: Math.hypot(b[0] - a[0], b[1] - a[1]) / 2 + 2, d: half, cos: Math.cos(Math.atan2(a[1] - b[1], b[0] - a[0])), sin: Math.sin(Math.atan2(a[1] - b[1], b[0] - a[0])), from: from ?? -Infinity, to: Infinity, water: true });
    for (let i = 0; i + 10 < c.n; i += 10) if (Math.abs(c.x[i]) < FAR * 1.4) along([c.x[i], c.z[i]], [c.x[i + 10], c.z[i + 10]], c.half[i] + 4.5);
    for (const q of field.courses.slice(1)) for (let i = 0; i + 1 < q.n; i += 6) along([q.x[i], q.z[i]], [q.x[Math.min(q.n - 1, i + 6)], q.z[Math.min(q.n - 1, i + 6)]], q.half[i] + 3);
    for (let i = 0; i + 1 < CANAL.length; i++) along(CANAL[i], CANAL[i + 1], 15, 1874);
  }
  // the fast roads, as wide as they become
  {
    const along = (pts: readonly (readonly [number, number])[], half: number, from: number, to = Infinity) => {
      for (let i = 0; i + 1 < pts.length; i++) {
        const [[ax, az], [bx, bz]] = [pts[i], pts[i + 1]];
        const a = Math.atan2(az - bz, bx - ax);
        list.push({ x: (ax + bx) / 2, z: (az + bz) / 2, w: Math.hypot(bx - ax, bz - az) / 2 + half * 0.5, d: half, cos: Math.cos(a), sin: Math.sin(a), from, to, road: true });
      }
    };
    along(BYPASS, 8, 1958, 2000);
    along(BYPASS, 25, 1992);
    along(OVER, 7.5, 1996);
    for (const p of [EXPRESS_WEST, EXPRESS_EAST, EXPRESS_NORTH]) along(p, 27, 2009);
    along(JUNCTION, 15, 2009);
    list.push({ x: -606, z: 378, w: 163, d: 125, cos: 1, sin: 0, from: 2009, to: Infinity, road: true });
  }
  box({ x0: -FAR, x1: FAR, z0: STATION.z - 14.5, z1: STATION.z - 2.5 }, 1875);
  box({ x0: X.rail - 3.4, x1: X.rail + 3.4, z0: -470, z1: -28 }, 1884);
  box({ x0: 150, x1: X.rail + 3, z0: -482, z1: -440 }, 1884);
  box({ x0: X.rail - 3.4, x1: X.rail + 3.4, z0: 28, z1: FAR }, 1884);
  box({ x0: -150, x1: -106, z0: 203, z1: 238 }, 700); // the village pond
  box({ x0: -211, x1: -207, z0: -646, z1: -486 }, 1876); // the minor canal
  // the great banyans and the mile towers
  for (const [x, z, r, from, to] of [[-90, -350, 4.5, -200, 1995], [232, -262, 3, 1830, Infinity], [-245, 152, 4, 900, Infinity], [-86.5, -39, 4, 1640, Infinity], [-318, -64, 3, -450, 1100], [-640, -342, 3, 1575, Infinity], [226, -342.5, 3, 1575, Infinity]]) box({ x0: x - r, x1: x + r, z0: z - r, z1: z + r }, from, to);
  // the rampart
  for (const [cx, cz, w, d, a] of [[-455, -100, 14, 71, 0], [-430, -202.5, 42, 14.5, Math.atan2(65, 50)], [-325, -235, 82, 14.5, 0], [-220, -210, 36, 14.5, -Math.PI / 4], [-195, -108, 14, 79, 0]]) list.push({ x: cx, z: cz, w, d, cos: Math.cos(a), sin: Math.sin(a), from: -300, to: Infinity, wall: true });
}

/** Keeps a piece of ground for a prop, so that fields, trees, bare earth and strewn things stay off it. */
export const reserve = (x: number, z: number, w: number, d: number, rotY: number, from: number, to: number): void => {
  list.push({ x, z, w: w / 2, d: d / 2, cos: Math.cos(rotY), sin: Math.sin(rotY), from, to, yard: true });
};

/** Takes a piece of ground for a house that has no plot of its own (fill.ts). */
export const build = (x: number, z: number, w: number, d: number, rotY: number, from: number, to: number): void => {
  list.push({ x, z, w: w / 2, d: d / 2, cos: Math.cos(rotY), sin: Math.sin(rotY), from, to: to > 2025 ? Infinity : to });
};

const hit = (t: Taken, x: number, z: number, m: number, trim = 0): boolean => {
  if (t.road && t.d > 2) m -= trim;
  const dx = x - t.x;
  const dz = z - t.z;
  return Math.abs(dx * t.cos - dz * t.sin) < t.w + m && Math.abs(dx * t.sin + dz * t.cos) < t.d + m;
};
/** The stretches of time between `from` and `to` in which a circle of ground is free. */
export function openYears(x: number, z: number, m: number, from: number, to: number): [number, number][] {
  const busy = list.filter((t) => t.from < to && t.to > from && hit(t, x, z, m)).sort((a, b) => a.from - b.from);
  const out: [number, number][] = [];
  let at = from;
  for (const t of busy) {
    if (t.from > at) out.push([at, t.from]);
    at = Math.max(at, t.to);
    if (at >= to) return out;
  }
  out.push([at, to]);
  return out;
}
/** Is the ground free all through these years? `trim` narrows the streets, for the centuries before they had pavements. */
export const free = (x: number, z: number, m: number, from: number, to: number, trim = 0): boolean => !list.some((t) => t.from < to && t.to > from && hit(t, x, z, m, trim));
/** Free for what belongs to the river bed, which comes to the water's edge. */
export const freeOnSand = (x: number, z: number, m: number, from: number, to: number): boolean => !list.some((t) => !t.water && t.from < to && t.to > from && hit(t, x, z, m));
/** Free of plots, roads, water and walls, whatever a prop has reserved. */
export const freeOfBuilt = (x: number, z: number, m: number, from: number, to: number): boolean => !list.some((t) => !t.yard && t.from < to && t.to > from && hit(t, x, z, m));
/** The same for many points in one place and one span of years, `c` its middle and `r` its reach: it looks only at what is near. */
export const freeOfBuiltIn = (c: [number, number], r: number, from: number, to: number): ((x: number, z: number, m: number) => boolean) => {
  const here = list.filter((t) => !t.yard && t.from < to && t.to > from && hit(t, c[0], c[1], r));
  return (x, z, m) => !here.some((t) => hit(t, x, z, m));
};
/** Free of plots; roads do not count. */
export const freeOfPlots = (x: number, z: number, m: number, from: number, to: number): boolean => !list.some((t) => !t.road && t.from < to && t.to > from && hit(t, x, z, m));
/** Is any plot standing within `m` of a point in these years? */
export const near = (x: number, z: number, m: number, from: number, to: number): boolean => list.some((t) => !t.road && !t.wall && !t.yard && t.from < to && t.to > from && t.w < 60 && hit(t, x, z, m));
export const rng = (seed: number) => mulberry32(seed);
