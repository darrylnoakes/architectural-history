import { plots } from '../plots';
import { bypass } from './bypass';
import { relief } from './ground';
import { SIZES } from './sizes';
import { BALES, GOODS, GROUNDS, LOCK_CUT, RICKS, RIVER, STOOKS, VIADUCT, riverDist } from './plan';
import { SQUARES, roads } from './roads';

/*
 * What ground is taken, and when. The infill houses, the gardens, the hedges and everything strewn about ask here
 * before they are placed, so nothing in the townscape has to be moved when a plot or a street is.
 */
interface Taken {
  x: number;
  z: number;
  w: number;
  d: number;
  cos: number;
  sin: number;
  from: number;
  to: number;
  road?: boolean;
}
/** Half a street's width with its pavements, at its widest. */
export const HALF = { main: 5.4, lane: 4.3, path: 1.5, highway: 9.2 };

const list: Taken[] = [];
for (const p of plots) {
  const [w, d] = SIZES[p.id] ?? SIZES[p.lineage];
  list.push({ x: p.x, z: p.z, w: w / 2, d: d / 2, cos: Math.cos(p.rotY), sin: Math.sin(p.rotY), from: p.since ?? -Infinity, to: p.until ?? Infinity });
}
for (const r of roads)
  for (let i = 0; i + 1 < r.pts.length; i++) {
    const [ax, az] = r.pts[i];
    const [bx, bz] = r.pts[i + 1];
    const a = Math.atan2(-(bz - az), bx - ax);
    list.push({ x: (ax + bx) / 2, z: (az + bz) / 2, w: Math.hypot(bx - ax, bz - az) / 2 + HALF[r.kind] * 0.7, d: HALF[r.kind], cos: Math.cos(a), sin: Math.sin(a), from: r.since ?? -Infinity, to: r.until ?? Infinity, road: true });
  }
for (const q of SQUARES) list.push({ x: (q.x0 + q.x1) / 2, z: (q.z0 + q.z1) / 2, w: (q.x1 - q.x0) / 2 + 0.2, d: (q.z1 - q.z0) / 2 + 0.2, cos: 1, sin: 0, from: q.since ?? -Infinity, to: Infinity });

/** Keeps a piece of ground for a prop. */
export const reserve = (x: number, z: number, w: number, d: number, rotY: number, from = -Infinity, to = Infinity): void => {
  list.push({ x, z, w: w / 2, d: d / 2, cos: Math.cos(rotY), sin: Math.sin(rotY), from, to });
};
export const reserveLine = (pts: readonly (readonly [number, number])[], half: number, from = -Infinity, to = Infinity): void => {
  for (let i = 0; i + 1 < pts.length; i++) {
    const [[ax, az], [bx, bz]] = [pts[i], pts[i + 1]];
    reserve((ax + bx) / 2, (az + bz) / 2, Math.hypot(bx - ax, bz - az) + half, half * 2, Math.atan2(-(bz - az), bx - ax), from, to);
  }
};

for (const [x, z, w, d, rotY, from, to] of Object.values(GROUNDS)) reserve(x, z, w, d, rotY, from, to);
reserve((VIADUCT.west + VIADUCT.east) / 2, VIADUCT.z, VIADUCT.east - VIADUCT.west + 20, 9, 0, 1848);
for (const [x, z, w] of RICKS) reserve(x, z, w * 0.6, w * 0.6, 0, 1100, 1940);
for (const [x, z] of STOOKS) reserve(x, z, 54, 40, -0.4, 1300, 1950);
for (const [x, z] of BALES) reserve(x, z, 54, 42, -0.4, 1984);
for (const c of bypass.clearings(relief)) reserve(c.x, c.z, c.r * 1.8, c.r * 1.8, 0, 1971);
reserveLine(LOCK_CUT, 6.5, 1768);
reserve((GOODS.x0 + GOODS.x1) / 2, 232, 190, 66, 0, 1850);

const hit = (t: Taken, x: number, z: number, m: number): boolean => {
  const dx = x - t.x;
  const dz = z - t.z;
  return Math.abs(dx * t.cos - dz * t.sin) < t.w + m && Math.abs(dx * t.sin + dz * t.cos) < t.d + m;
};
const wet = (x: number, z: number, m: number): boolean => {
  if (riverDist(x, z) < 11 + m) return true;
  for (const s of RIVER.streams ?? [])
    for (let i = 0; i + 1 < s.path.length; i++) {
      const [[ax, az, h], [bx, bz]] = [s.path[i], s.path[i + 1]];
      const t = Math.min(1, Math.max(0, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / ((bx - ax) ** 2 + (bz - az) ** 2)));
      if (Math.hypot(x - ax - (bx - ax) * t, z - az - (bz - az) * t) < h + 2.5 + m) return true;
    }
  return false;
};
/** Is a round of ground free and dry all through these years? */
export const free = (x: number, z: number, m: number, from: number, to: number): boolean => !wet(x, z, m) && !list.some((t) => t.from < to && t.to > from && hit(t, x, z, m));
/** The same for many points in one stretch of years. */
export const freeIn = (from: number, to: number): ((x: number, z: number, m: number) => boolean) => {
  const here = list.filter((t) => t.from < to && t.to > from);
  return (x, z, m) => !here.some((t) => hit(t, x, z, m)) && !wet(x, z, m);
};
/** The years in which a rectangle of ground is free, as far as they run on from `since`: until when, or null if it is taken then. */
export function freeUntil(x: number, z: number, w: number, d: number, rotY: number, since: number): number | null {
  const [c, s] = [Math.cos(rotY), Math.sin(rotY)];
  let end = Infinity;
  const r = Math.hypot(w, d) / 2;
  const near = list.filter((t) => Math.hypot(t.x - x, t.z - z) < r + Math.hypot(t.w, t.d) + 1 && t.to > since);
  for (let i = 0; i <= 4; i++)
    for (let j = 0; j <= 4; j++) {
      const [u, v] = [(i / 4 - 0.5) * w, (j / 4 - 0.5) * d];
      const [px, pz] = [x + c * u + s * v, z - s * u + c * v];
      if (wet(px, pz, 0)) return null;
      for (const t of near)
        if (hit(t, px, pz, 0.15)) {
          if (t.from <= since) return null;
          end = Math.min(end, t.from);
        }
    }
  // (and the middles and corners of what is smaller than this, which may lie between those points)
  for (const t of near) {
    for (const [a, e] of [[0, 0], [-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const [px, pz] = [t.x + t.cos * a * t.w + t.sin * e * t.d - x, t.z - t.sin * a * t.w + t.cos * e * t.d - z];
      if (Math.abs(px * c - pz * s) < w / 2 && Math.abs(px * s + pz * c) < d / 2) {
        if (t.from <= since) return null;
        end = Math.min(end, t.from);
      }
    }
  }
  return end;
}
/** The stretches of years, from `from` on (and with `bank` however near the water), in which a round of ground is free, each at least `least` years long. */
export function openSpans(x: number, z: number, m: number, from: number, least = 12, bank = false): [number, number][] {
  if (!bank && wet(x, z, m)) return [];
  const on = list.filter((t) => t.to > from && hit(t, x, z, m)).sort((a, b) => a.from - b.from);
  const out: [number, number][] = [];
  let at = from;
  for (const t of on) {
    if (t.from - at >= least) out.push([at, t.from]);
    at = Math.max(at, t.to);
  }
  if (at < 2026 - least) out.push([at, Infinity]);
  return out;
}
/** Metres to the nearest street that stands in a year. */
export function streetNear(x: number, z: number, year: number): number {
  let best = Infinity;
  for (const r of roads) {
    if ((r.since ?? -Infinity) > year || (r.until ?? Infinity) <= year) continue;
    for (let i = 0; i + 1 < r.pts.length; i++) {
      const [[ax, az], [bx, bz]] = [r.pts[i], r.pts[i + 1]];
      const t = Math.min(1, Math.max(0, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / ((bx - ax) ** 2 + (bz - az) ** 2)));
      best = Math.min(best, Math.hypot(x - ax - (bx - ax) * t, z - az - (bz - az) * t));
    }
  }
  return best;
}
/** Does a place lie on a plot, or within `m` metres of one, in any year? */
export const onPlot = (x: number, z: number, m: number): boolean => list.some((t) => !t.road && hit(t, x, z, m));
/** Is a place within `m` metres of the carriageway of any street that ever runs there? */
export function onCarriageway(x: number, z: number, m: number): boolean {
  const half = { main: 3.5, lane: 2.5, path: 1, highway: 7.2 };
  return roads.some((r) => r.pts.some((p, i) => {
    if (!i) return false;
    const [[ax, az], [bx, bz]] = [r.pts[i - 1], p];
    const t = Math.min(1, Math.max(0, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / ((bx - ax) ** 2 + (bz - az) ** 2)));
    return Math.hypot(x - ax - (bx - ax) * t, z - az - (bz - az) * t) < half[r.kind] + m;
  }));
}
