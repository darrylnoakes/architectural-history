import { plots } from '../plots';
import { WALL } from '../town-walls';
import { CONVENT, DUOMO_SQUARE, MARKET_SQUARE, PIAZZA, PORTAL, ROCCA, SPUR, STATION_SQUARE, field, south, type P2 } from './plan';
import { goodsGround } from './goods';
import { RAIL, railUp } from './railway';
import { VICOLI, roads } from './roads';
import { block, meet, sizeOf, stays, strips, type Block } from './sizes';
import { MOTORWAY_YEAR, RING_YEAR, autostrada, ground, roundabouts, tangenziale } from './works';
import { ROUND } from './roads';

/*
 * What ground is taken, and when: the plots, the streets, the squares, the walls, the railway and the fast roads. The
 * houses between the plots, the gardens, the fields and everything strewn about ask here before they are placed, so a
 * plot or a road may be moved and the rest makes room.
 */
export type Kind = 'plot' | 'road' | 'square' | 'wall' | 'rail' | 'fast' | 'house' | 'garden' | 'thing';
export interface Taken extends Block {
  from: number;
  to: number;
  kind: Kind;
  /** The street it is part of. */
  id?: string;
}
const CELL = 24;
const cells = new Map<number, Taken[]>();
const key = (i: number, j: number) => (i + 512) * 4096 + (j + 512);
function put(t: Taken): void {
  const r = Math.hypot(t.w, t.d);
  for (let i = Math.floor((t.x - r) / CELL); i <= Math.floor((t.x + r) / CELL); i++)
    for (let j = Math.floor((t.z - r) / CELL); j <= Math.floor((t.z + r) / CELL); j++) {
      const k = key(i, j);
      const c = cells.get(k);
      if (c) c.push(t);
      else cells.set(k, [t]);
    }
}
const near = (b: Block, m: number): Set<Taken> => {
  const out = new Set<Taken>();
  const r = Math.hypot(b.w, b.d) + m;
  for (let i = Math.floor((b.x - r) / CELL); i <= Math.floor((b.x + r) / CELL); i++)
    for (let j = Math.floor((b.z - r) / CELL); j <= Math.floor((b.z + r) / CELL); j++) for (const t of cells.get(key(i, j)) ?? []) out.add(t);
  return out;
};
/** Keeps a piece of ground. */
export const reserve = (b: Block, from: number, to: number, kind: Kind): void => put({ ...b, from, to, kind });

for (const p of plots)
  for (const s of stays(p)) {
    const { w, front, back } = sizeOf(p.lineage, s.stage);
    const o = (front - back) / 2;
    put({ ...block(p.x + Math.sin(p.rotY) * o, p.z + Math.cos(p.rotY) * o, w, front + back, p.rotY), from: s.from, to: s.to, kind: 'plot' });
  }
/** Half the width of a street with its pavements, in the age when it is widest. */
export const HALF: Record<string, number> = { main: 5.1, lane: 3.8, path: 1.5, highway: 9 };
for (const r of roads) for (const b of strips(r.pts, r.id in VICOLI ? 1.4 : HALF[r.kind])) put({ ...b, w: b.w + 0.8, from: r.since ?? -Infinity, to: r.until ?? Infinity, kind: 'road', id: r.id });
for (const q of [PIAZZA, DUOMO_SQUARE, MARKET_SQUARE, STATION_SQUARE] as { x0: number; x1: number; z0: number; z1: number; since?: number }[]) put({ ...block((q.x0 + q.x1) / 2, (q.z0 + q.z1) / 2, q.x1 - q.x0, q.z1 - q.z0, 0), from: q.since ?? -300, to: Infinity, kind: 'square' });

// the walls: the curtain with the earth behind it, and the ditch in front (wide from 1540, when the bastions go up)
const BAST = 1540;
const DOWN = 1880;
const inner = 8.6;
function wall(x0: number, z0: number, x1: number, z1: number, out: P2, stays2: boolean): void {
  const mid = (o0: number, o1: number, from: number, to: number) => {
    const o = (o0 + o1) / 2;
    const long = Math.max(Math.abs(x1 - x0), Math.abs(z1 - z0)) + 4;
    const across = Math.abs(o1 - o0);
    const b = out[0] ? block((x0 + x1) / 2 + out[0] * o, (z0 + z1) / 2, across, long, 0) : block((x0 + x1) / 2, (z0 + z1) / 2 + out[1] * o, long, across, 0);
    put({ ...b, from, to, kind: 'wall' });
  };
  // (the first is a broad bank of earth behind a ditch)
  mid(-8.5, 9, -760, -350);
  mid(-4, 7, -350, BAST);
  mid(-inner, 33, BAST, stays2 ? Infinity : DOWN);
}
wall(WALL.west, WALL.north, WALL.west, -15, [-1, 0], true);
wall(WALL.west, 15, WALL.west, WALL.river, [-1, 0], false);
wall(WALL.west, WALL.north, -15, WALL.north, [0, -1], true);
wall(15, WALL.north, WALL.east, WALL.north, [0, -1], false);
wall(WALL.east, WALL.north, WALL.east, -15, [1, 0], false);
wall(WALL.east, 15, WALL.east, WALL.river, [1, 0], false);

// (and the points of the two northern bastions)
for (const x of [-163, 163]) put({ ...block(x, -142, 34, 34, 0), from: BAST, to: Infinity, kind: 'wall' });

for (const b of strips(RAIL.filter(([x]) => Math.abs(x) < 900), 5)) put({ ...b, d: b.d + railUp(b.x) * 1.6, from: 1864, to: Infinity, kind: 'rail' });
for (const [plan, from] of [[autostrada, MOTORWAY_YEAR], [tangenziale, RING_YEAR], [roundabouts, ROUND]] as const)
  for (const c of plan.clearings(ground, 1.5)) put({ ...block(c.x, c.z, c.r * 2.1, c.r * 2.1, 0), from, to: Infinity, kind: 'fast' });

for (const g of goodsGround) put(g);
/** The landmarks of `landmarks.ts`. */
const LANDMARKS: [x: number, z: number, w: number, d: number, from: number, to: number][] = [
  [163, 203.5, 20, 15, 1864, Infinity], [158, 235, 15, 14, 1960, Infinity], [ROCCA.x, ROCCA.z, 32, 32, 1080, Infinity], [CONVENT.x, CONVENT.z, 38, 34, 1238, Infinity], [SPUR.x + 1, SPUR.z + 3, 52, 48, 1565, Infinity],
  [STATION_SQUARE.x0 + 9, STATION_SQUARE.z0 + 8, 6, 6, 1924, Infinity], [PIAZZA.x0 + 5, PIAZZA.z1 - 5, 4, 4, 1905, Infinity], [PORTAL.x, PORTAL.z - 2, 46, 30, 1962, Infinity],
];
for (const [x, z, w, d, from, to] of LANDMARKS) put({ ...block(x, z, w, d, 0), from, to, kind: 'thing' });
// (the wall of the temple's precinct)
put({ ...block(-50, -90.5, 30, 3, 0), from: 20, to: 400, kind: 'plot' });
const LOTS: [number, number, number, number, number][] = [
  [-132, 247.5, 1966, 1972, 0.6],
  [98, 247.5, 1967, 1972, 2.2],
  [344, 121.5, 1969, 1974, 1.2],
  [-210, 276.5, 1970, 1975, 5.1],
  [-349.1, 49.2, 1971, 1976, 4.0],
  // (and the cooperatives' flats on via dei Tigli, twenty years on)
  [237, 308.5, 1991, 1994, 0.9],
  [230, 335.5, 1998, 2001, 2.6],
];
/** The tower cranes of `landmarks.ts`, each on its lot (the streets beyond the railway bow southward): [x, z, from, to, turn]. */
export const CRANES = LOTS.map(([x, z, from, to, turn]) => (z > 200 ? ([south(x, z).x, south(x, z).z, from, to, turn] as const) : ([x, z, from, to, turn] as const)));
for (const [x, z, from, to] of CRANES) put({ ...block(x, z, 3, 3, 0), from, to, kind: 'thing' });
export const WATER_TOWER: P2 = [-101, 321];
put({ ...block(WATER_TOWER[0], WATER_TOWER[1], 12, 12, 0), from: 1962, to: Infinity, kind: 'thing' });

const wet = (b: Block, m: number): boolean => {
  for (const u of [-1, -0.33, 0.33, 1]) for (const v of [-1, 0, 1]) {
    const [lx, lz] = [u * (b.w + m), v * (b.d + m)];
    if (field.at(b.x + lx * b.cos + lz * b.sin, b.z - lx * b.sin + lz * b.cos).e < 1) return true;
  }
  return false;
};
/** Is this ground free through all these years? */
export function free(b: Block, from: number, to: number, m = 0, but?: Kind[]): boolean {
  for (const t of near(b, m)) if (t.from < to && t.to > from && !but?.includes(t.kind) && meet(b, t, m)) return false;
  return !wet(b, m);
}
/** The years out of a span in which a piece of ground is free. */
export function spans(b: Block, from: number, to: number, m = 0, but?: Kind[]): [number, number][] {
  if (wet(b, m)) return [];
  let out: [number, number][] = [[from, to]];
  for (const t of near(b, m)) {
    if (t.from >= to || t.to <= from || but?.includes(t.kind) || !meet(b, t, m)) continue;
    out = out.flatMap(([a, c]): [number, number][] => (t.from >= c || t.to <= a ? [[a, c]] : ([[a, t.from], [t.to, c]] as [number, number][]).filter(([u, v]) => v > u)));
  }
  return out;
}
/** What is nearest to a place in these years, so that gardens and yards lie square to it. */
export function nearest(x: number, z: number, m: number, from: number, to: number): Taken | null {
  let best: Taken | null = null;
  let d = m;
  // (what lies in two cells is looked at twice, which is quicker than keeping a list)
  for (let i = Math.floor((x - m) / CELL); i <= Math.floor((x + m) / CELL); i++) for (let j = Math.floor((z - m) / CELL); j <= Math.floor((z + m) / CELL); j++) for (const t of cells.get(key(i, j)) ?? []) {
    if (t.from >= to || t.to <= from || t.kind === 'garden' || t.kind === 'thing') continue;
    const [dx, dz] = [x - t.x, z - t.z];
    const e = Math.max(Math.abs(dx * t.cos - dz * t.sin) - t.w, Math.abs(dx * t.sin + dz * t.cos) - t.d);
    if (e < d) [d, best] = [e, t];
  }
  return best;
}
/** Everything that holds ground at some time in these years. */
export const during = (from: number, to: number): Set<Taken> => {
  const out = new Set<Taken>();
  for (const c of cells.values()) for (const t of c) if (t.from < to && t.to > from) out.add(t);
  return out;
};
/** The years in which a post or a tree can stand at a place: nothing else there, and no other street than its own. */
export const post = (x: number, z: number, own: string, from: number, to: number, m = 0.35): [number, number][] => {
  const b = block(x, z, 0.1, 0.1, 0);
  let out: [number, number][] = [[from, to]];
  for (const t of near(b, m)) {
    if (t.id === own || t.from >= to || t.to <= from || t.kind === 'square' || !meet(b, t, t.kind === 'road' ? 0.2 : m)) continue;
    out = out.flatMap(([a, c]): [number, number][] => (t.from >= c || t.to <= a ? [[a, c]] : ([[a, t.from], [t.to, c]] as [number, number][]).filter(([u, v]) => v > u)));
  }
  return out;
};
/** Is anything of these kinds within `m` metres of a place in a year? */
export function beside(x: number, z: number, m: number, year: number, kinds: Kind[]): boolean {
  const b = block(x, z, 0.1, 0.1, 0);
  for (const t of near(b, m)) if (t.from <= year && t.to > year && kinds.includes(t.kind) && meet(b, t, m)) return true;
  return false;
}
