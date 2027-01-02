import { mulberry32, type Lineage, type Plot, type Way } from '@ah/kit';
import church from '../lineages/church';
import farm from '../lineages/farm';
import fort from '../lineages/fort';
import gate from '../lineages/gate';
import hall from '../lineages/hall';
import harbour from '../lineages/harbour';
import home from '../lineages/home';
import inn from '../lineages/inn';
import market from '../lineages/market';
import mosque from '../lineages/mosque';
import quarter from '../lineages/quarter';
import school from '../lineages/school';
import station from '../lineages/station';
import temple from '../lineages/temple';
import tomb from '../lineages/tomb';
import villa from '../lineages/villa';
import water from '../lineages/water';
import works from '../lineages/works';
import { plots } from '../plots';
import { EAST_YEARS, waysOf, westWays } from './highways';
import { BASIN, BRANCH, FAR, WALL, X, Z, relief, wet, type Rect } from './plan';
import { roads } from './roads';

/*
 * What ground is taken, and when. The crops, the trees, the yards and everything strewn about ask here
 * before they are placed, so nothing in the landscape has to be moved when a plot or a road is.
 */

/** Stages that are larger than their lineage's plot, or much smaller: the ground each really takes. */
const SIZE: Record<string, [number, number]> = {
  ezba: [34, 34], 'company-rows': [40, 36], 'new-gourna': [44, 40], 'walk-ups': [44, 40], 'field-blocks': [40, 40], 'desert-town': [46, 40],
  palace: [48, 53], 'hidden-church': [20, 26], cathedral: [26, 44], 'saint-shrine': [42, 44], 'state-mosque': [46, 50], 'corner-mosque': [13, 17], madrasa: [26, 34], 'palm-mosque': [24, 30],
  'niched-mastaba': [62, 36], 'rock-tomb': [26, 36], 'dig-house': [36, 34], 'legion-fort': [74, 74], redoubt: [44, 40], citadel: [48, 51], 'desert-station': [52, 57],
  'lane-gate': [11.5, 12], 'police-post': [26, 28], nilometer: [20, 26], 'pump-house': [28, 33], 'water-tower': [30, 36], 'shop-street': [40, 26], 'tourist-bazaar': [40, 36],
  'cotton-mill': [50, 34], 'sugar-factory': [86, 66], smelter: [102, 72], 'step-pyramid': [28, 32], mudiriya: [46, 34], governorate: [56, 44],
  'sabil-kuttab': [14, 16], 'mission-school': [40, 34], 'state-school': [46, 40], museum: [48, 36], 'consul-house': [26, 30], 'grand-hotel': [53, 48], 'slab-hotel': [44, 40], 'dome-hotel': [44, 44],
  'railway-station': [54, 30], 'taxi-rank': [45, 36], 'microbus-yard': [45, 36],
};

interface Taken {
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
  /** Ground a prop stands on that only the crops keep off (`soft`). */
  soft?: boolean;
  home?: boolean;
  /** A building plot, at the largest of all its stages. */
  plot?: boolean;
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

/** What stands on a plot and when: [stage, from, to]. It follows `plotSchedule` in the engine, but counts a ruin as standing. */
function standing(plot: Plot, lineage: Lineage): [Lineage['stages'][number], number, number][] {
  const out: [Lineage['stages'][number], number, number][] = [];
  lineage.stages.forEach((st, i) => {
    if (plot.skip?.includes(st.def.id) || (plot.keep && out[out.length - 1]?.[0].def.id === plot.keep)) return;
    const window = (st.builtUntil ?? lineage.stages[i + 1]?.from ?? 2025) - st.from;
    let from = Math.round(st.from + (i === 0 && plot.since === undefined ? 0 : (plot.lag ?? 0) * Math.max(0, window)));
    if (plot.since !== undefined && from < plot.since) return;
    const prev = out[out.length - 1];
    const end = prev?.[0].end;
    if (end?.fate === 'renew') from = Math.max(st.from, Math.min(from, end.year + (plot.late ?? 0) + Math.round((end.spread ?? 0) * ((plot.seed * 0.618034) % 1))));
    if (prev && from <= prev[1]) return;
    if (st.end && st.end.fate !== 'renew' && st.end.year <= from) return;
    if (prev) prev[2] = Math.min(prev[2], from);
    out.push([st, from, st.end && st.end.fate === 'cleared' ? st.end.year : (plot.until ?? Infinity)]);
  });
  return out;
}

const list: Taken[] = [];
const box = (r: Rect, from = -Infinity, to = Infinity) => list.push({ x: (r.x0 + r.x1) / 2, z: (r.z0 + r.z1) / 2, w: (r.x1 - r.x0) / 2, d: (r.z1 - r.z0) / 2, cos: 1, sin: 0, from, to });
/** Half a road's width with its pavements, at its widest. */
export const HALF = { main: 5.4, lane: 4.3, path: 1.4, highway: 7.6 };

const lineages: Lineage[] = [church, farm, fort, gate, hall, harbour, home, inn, market, mosque, quarter, school, station, temple, tomb, villa, water, works];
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
    list.push({ x: p.x, z: p.z, w: w / 2, d: d / 2, cos: Math.cos(p.rotY), sin: Math.sin(p.rotY), from, to: p.until ?? Infinity, home: l.id === 'home' || l.id === 'farm', plot: true });
  }
  for (const r of roads) {
    for (let i = 0; i + 1 < r.pts.length; i++) {
      const [ax, az] = r.pts[i];
      const [bx, bz] = r.pts[i + 1];
      const a = Math.atan2(-(bz - az), bx - ax);
      list.push({ x: (ax + bx) / 2, z: (az + bz) / 2, w: Math.hypot(bx - ax, bz - az) / 2 + HALF[r.kind] * 0.6, d: HALF[r.kind], cos: Math.cos(a), sin: Math.sin(a), from: r.since ?? -Infinity, to: r.until ?? Infinity, road: true });
    }
  }
  // what the water, the walls and the railway take (the river itself is asked for in `free`)
  box({ x0: -FAR, x1: FAR, z0: Z.canal - 14.6, z1: Z.canal + 8.6 });
  box({ x0: BRANCH.x - 4, x1: BRANCH.x + 4, z0: BRANCH.z0 - 2, z1: BRANCH.z + 4 }, -2300);
  box({ x0: BRANCH.west, x1: BRANCH.x, z0: BRANCH.z - 4, z1: BRANCH.z + 4 }, -2300);
  box({ x0: 514, x1: 534, z0: -300, z1: -186 }, 1930);
  box({ x0: X.harbour - 7.5, x1: X.harbour + 7.5, z0: -300, z1: BASIN.z0 }, -Infinity, 880);
  box({ x0: BASIN.x0 - 2, x1: BASIN.x1 + 2, z0: BASIN.z0 - 3, z1: BASIN.z1 + 1 }, -Infinity, 1975);
  for (const x of [X.dike - 4.4, -396]) box({ x0: x - 3, x1: x + 3, z0: -172, z1: 96 });
  for (const x of [334, 551]) box({ x0: x - 3, x1: x + 3, z0: -160, z1: 138 }, -2400, 1890);
  const wall = (x0: number, x1: number, z0: number, z1: number, t: number, from: number, to: number) => box({ x0: Math.min(x0, x1) - t, x1: Math.max(x0, x1) + t, z0: z0 - t, z1: z1 + t }, from, to);
  for (const [w, e, s, a, c, t] of [[WALL.west, WALL.east, WALL.south, -3300, -1550, 4.4], [WALL.westRoman, WALL.eastRoman, WALL.southRoman, 300, 1100, 3.4]] as const) {
    wall(w, w, WALL.north, s, t, a, c);
    wall(e, e, WALL.north, s, t, a, c);
    wall(w, e, s, s, t, a, c);
  }
  wall(WALL.westRoman, WALL.eastRoman, WALL.north, WALL.north, 4, -3300, 1650);
  box({ x0: -306, x1: FAR, z0: Z.rail - 2.2, z1: Z.rail + 2.2 }, 1897);
  for (const [x, z, w, d, a] of [[-364, 111, 66, 5, 0.42], [-431, 45, 74, 6, 1.07], [X.bridge, -148, 10, 134, 0], [X.bridge, -470, 12, 60, 0], [-500, -610, 10, 110, 0.44], [-610, -780, 9, 110, 0.56]]) list.push({ x, z, w, d, cos: Math.cos(a), sin: Math.sin(a), from: 1897, to: Infinity });
  // (the far farm's corner)
  box({ x0: -41, x1: -32, z0: -482, z1: -472 }, 1500, 1826);
  // (the back swamp)
  box({ x0: -655, x1: -529, z0: 94, z1: 132 }, -3500, 1890);
  box({ x0: 125, x1: 325, z0: Z.rail, z1: Z.rail2 + 2 }, 1985);
  box({ x0: -402, x1: -398, z0: -253, z1: -42 }, 1896);
  box({ x0: -402, x1: -374, z0: -254, z1: -248 }, 1896);
  // the main roads with their banks
  const ways = (l: Way[], from: number, to: number) => {
    for (const w of l) for (let t = 0; t < w.length; t += 16) {
      const c = w.line.at(Math.min(w.length, t + 8));
      const high = Math.max(0, c.y - relief(c.x, c.z));
      const a = Math.atan2(-c.tz, c.tx);
      list.push({ x: c.x, z: c.z, w: 9, d: w.outer(1, t) + 1 + Math.min(high, 4.5) * w.style.slope, cos: Math.cos(a), sin: Math.sin(a), from, to, road: true });
    }
  };
  ways(westWays(), 1945, Infinity);
  EAST_YEARS.forEach((y, i) => ways(waysOf(y), y, EAST_YEARS[i + 1] ?? Infinity));
}

/** Keeps a piece of ground for a prop, so that crops, trees and strewn things stay off it. */
export const reserve = (x: number, z: number, w: number, d: number, rotY: number, from: number, to: number): void => {
  list.push({ x, z, w: w / 2, d: d / 2, cos: Math.cos(rotY), sin: Math.sin(rotY), from, to });
};
/** Keeps only the crops off a round of ground. */
export const soft = (x: number, z: number, r: number, from: number, to: number): void => {
  list.push({ x, z, w: r, d: r, cos: 1, sin: 0, from, to, soft: true });
};

const hit = (t: Taken, x: number, z: number, m: number): boolean => {
  const dx = x - t.x;
  const dz = z - t.z;
  return Math.abs(dx * t.cos - dz * t.sin) < t.w + m && Math.abs(dx * t.sin + dz * t.cos) < t.d + m;
};
/** Is a circle of ground free all through these years? */
export const free = (x: number, z: number, m: number, from: number, to: number): boolean => wet(x, z) > m + 4 && !list.some((t) => !t.soft && t.from < to && t.to > from && hit(t, x, z, m));
/** The same for many points in one stretch of years: it looks once at what stands then. */
export const freeIn = (from: number, to: number, forCrops = false): ((x: number, z: number, m: number) => boolean) => {
  const here = list.filter((t) => t.from < to && t.to > from && (forCrops || !t.soft));
  return (x, z, m) => wet(x, z) > m + 4 && !here.some((t) => hit(t, x, z, m));
};
/** Is a house or a farm standing within `m` of a point in these years? */
export const near = (x: number, z: number, m: number, from: number, to: number): boolean => list.some((t) => t.home && t.from < to && t.to > from && hit(t, x, z, m));
export const rng = (seed: number) => mulberry32(seed);
/**
 * Marks all ground that is taken at some time in these years in a grid of cells half a metre wide, each plot at the size
 * of what stands on it then: for the houses between the plots (fill.ts), which are set wall to wall.
 */
export function mark(grid: Uint8Array, x0: number, z0: number, nx: number, nz: number, from: number, to: number): void {
  const fill = (t: { x: number; z: number; w: number; d: number; cos: number; sin: number }) => {
    const [ex, ez] = [Math.abs(t.w * t.cos) + Math.abs(t.d * t.sin), Math.abs(t.w * t.sin) + Math.abs(t.d * t.cos)];
    for (let j = Math.max(0, Math.floor((t.z - ez - z0) * 2)); j <= Math.min(nz - 1, (t.z + ez - z0) * 2); j++)
      for (let i = Math.max(0, Math.floor((t.x - ex - x0) * 2)); i <= Math.min(nx - 1, (t.x + ex - x0) * 2); i++) {
        const [dx, dz] = [x0 + (i + 0.5) / 2 - t.x, z0 + (j + 0.5) / 2 - t.z];
        if (Math.abs(dx * t.cos - dz * t.sin) < t.w && Math.abs(dx * t.sin + dz * t.cos) < t.d) grid[j * nx + i] = 1;
      }
  };
  for (const t of list) if (!t.plot && !t.soft && t.from < to && t.to > from) fill(t);
  for (const p of plots) {
    const l = lineages.find((k) => k.id === p.lineage);
    if (l) for (const [st, a, c] of standing(p, l)) if (a < to && c > from) {
      const [w, d] = SIZE[st.def.id] ?? l.plotSize;
      fill({ x: p.x, z: p.z, w: w / 2, d: d / 2, cos: Math.cos(p.rotY), sin: Math.sin(p.rotY) });
    }
  }
}
