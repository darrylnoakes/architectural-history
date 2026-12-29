import { plots } from '../plots';
import { X, riverZ, rim } from './plan';
import { roads } from './roads';
import { block, sizeOf, stays, strips, type Block } from './sizes';
import { WALLED } from './wallground';

/*
 * What ground is taken, and when. The groves, the fields, the yards and everything strewn about ask here before they
 * are placed, so nothing in the landscape has to be moved when a plot or a road is.
 */
interface Taken extends Block {
  from: number;
  to: number;
  home?: boolean;
  /** Ground of a grove or a yard: other scenery keeps off it. */
  soft?: boolean;
}
const list: Taken[] = [];
for (const p of plots)
  for (const s of stays(p)) {
    const [w, d] = sizeOf(p.lineage, s.stage);
    list.push({ ...block(p.x, p.z, w, d, p.rotY), from: s.from, to: s.to, home: p.lineage === 'home' || p.lineage === 'farm' || s.stage === 'fellah-yard' });
  }
const HALF = { main: 5.6, lane: 4.4, path: 1.6, highway: 16 };
for (const r of roads) for (const b of strips(r.pts, HALF[r.kind])) list.push({ ...b, w: b.w + HALF[r.kind] * 0.6, from: r.since ?? -Infinity, to: r.until ?? Infinity });
for (const w of WALLED) list.push({ ...w.b, from: w.from, to: w.to });
/** Keeps a piece of ground. */
export const reserve = (x: number, z: number, w: number, d: number, rotY: number, from: number, to: number, soft = false): void => {
  list.push({ ...block(x, z, w, d, rotY), from, to, soft });
};
// the lines and the motorway with their banks
reserve(X.rail, 0, 15, 2000, 0, 1892, Infinity);
reserve(-458, -225, 48, 50, 0, 1955, Infinity);
reserve(-496, -225, 36, 50, 0, 1955, Infinity);
for (const z of [128, -6]) reserve(-477.4, z, 22, 64, 0, 1920, Infinity);
reserve(X.fast, 0, 28, 2000, 0, 2018, Infinity);
reserve(X.motorway, 0, 38, 2000, 0, 1978, Infinity);
for (let x = -650; x <= 441; x += 99.1) reserve(x, 384, 5, 5, 0, 1958, Infinity);

const hit = (t: Taken, x: number, z: number, m: number): boolean => {
  const [dx, dz] = [x - t.x, z - t.z];
  return Math.abs(dx * t.cos - dz * t.sin) < t.w + m && Math.abs(dx * t.sin + dz * t.cos) < t.d + m;
};
/** Which circles of ground are free all through these years. The bed of the wadi and the sides of the mound never are.
 * `hard` leaves the groves and the vineyards out of account, `groves` asks for them alone. */
export const freeIn = (from: number, to: number, o?: { slopes?: boolean; hard?: boolean; groves?: boolean }): ((x: number, z: number, m: number) => boolean) => {
  const here = list.filter((t) => t.from < to && t.to > from && !(o?.hard && t.soft) && !(o?.groves && !t.soft));
  return (x, z, m) => {
    if (Math.abs(z - riverZ(x)) < 9 + m) return false;
    if (!o?.slopes) {
      const [d, w] = rim(x, z);
      if (d > -m && d < w + m) return false;
    }
    return !here.some((t) => hit(t, x, z, m));
  };
};
/** Is a house or a farm standing within `m` of a point in these years? */
export const nearIn = (from: number, to: number): ((x: number, z: number, m: number) => boolean) => {
  const homes = list.filter((t) => t.home && t.from < to && t.to > from);
  return (x, z, m) => homes.some((t) => hit(t, x, z, m));
};

/** Trees and hedges set one by one, so that a later one keeps clear of an earlier one: the middle, how far the crown reaches, and the years. */
interface Planted {
  x: number;
  z: number;
  r: number;
  from: number;
  to: number;
}
export const PLANTED: Planted[] = [];
export const plant = (x: number, z: number, r: number, from: number, to: number): void => {
  PLANTED.push({ x, z, r, from, to });
};
/** Which crowns of radius `r` would stand clear of everything planted so far in these years. */
export const clearIn = (from: number, to: number): ((x: number, z: number, r: number) => boolean) => {
  const here = PLANTED.filter((t) => t.from < to && t.to > from);
  return (x, z, r) => !here.some((t) => Math.hypot(t.x - x, t.z - z) < t.r + r);
};
/** The ground of the plots in each of their years, for the engine's woodland to keep off (site.ts). */
export const PLOT_GROUND: Block[] = plots.flatMap((p) => [...new Set(stays(p).map((s) => sizeOf(p.lineage, s.stage).join()))].map((k) => {
  const [w, d] = k.split(',').map(Number);
  return block(p.x, p.z, w, d, p.rotY);
}));
