import type { Plot } from '@ah/kit';
import { CASTRUM_YEARS, REMNANT, wallGround } from './circuit';
import { beside, lengthOf, nearest } from './lines';
import { CANAL, RAIL, STATION, TGV, field, type P2 } from './plan';
import { ROCADE, ROCADE_SINCE, roads, squares } from './roads';
import { block, boxOf, boxed, meet, stays, strips, type Block } from './sizes';

/*
 * What ground is taken, and when. The plots of the streets look for room here, then the houses between them, then the
 * gardens, trees and everything strewn about: so a street may be moved and what stands along it follows.
 */
export type What = 'plot' | 'road' | 'rail' | 'wall' | 'square' | 'house' | 'garden' | 'prop' | 'works';
export interface Taken extends Block {
  from: number;
  to: number;
  what: What;
}
const all: Taken[] = [];
const grid = new Map<number, Taken[]>();
const CELL = 30;
const key = (i: number, j: number) => (i + 200) * 1000 + j + 200;
export function take(b: Block, from: number, to: number, what: What): void {
  const t: Taken = { ...b, from, to, what };
  all.push(t);
  const [ex, ez] = [Math.abs(b.w * b.cos) + Math.abs(b.d * b.sin), Math.abs(b.w * b.sin) + Math.abs(b.d * b.cos)];
  for (let i = Math.floor((b.x - ex) / CELL); i <= Math.floor((b.x + ex) / CELL); i++)
    for (let j = Math.floor((b.z - ez) / CELL); j <= Math.floor((b.z + ez) / CELL); j++) {
      const k = key(i, j);
      if (!grid.has(k)) grid.set(k, []);
      grid.get(k)!.push(t);
    }
}
export const takeRoad = (pts: P2[], half: number, from: number, to: number, what: What, out = half): void => {
  for (const b of strips(pts, half, out)) take(b, from, to, what);
};

/** Half the width of each kind of road with its pavements. */
export const HALF = { main: 5.3, lane: 4.3, path: 1.6, highway: 13 };
for (const r of roads) takeRoad(r.pts, HALF[r.kind], r.since ?? -Infinity, r.until ?? Infinity, 'road');
for (const q of squares) take(block((q.x0 + q.x1) / 2, (q.z0 + q.z1) / 2, q.x1 - q.x0, q.z1 - q.z0, 0), 'since' in q ? (q.since as number) : -Infinity, Infinity, 'square');
// (the line with its fences; each station lays its own length of it)
takeRoad(RAIL.filter((p) => p[0] <= -300 || p[0] > 800).map((p): P2 => (p[0] > 800 ? [STATION.x - 21, p[1]] : p)), 4.6, 1849, Infinity, 'rail');
takeRoad([[STATION.x + 21, RAIL[RAIL.length - 1][1]], [TGV.x - 37, RAIL[RAIL.length - 1][1]]], 4.6, 1849, Infinity, 'rail');
takeRoad([[TGV.x - 37, RAIL[RAIL.length - 1][1]], [TGV.x + 37, RAIL[RAIL.length - 1][1]]], 4.6, 1849, TGV.since, 'rail');
takeRoad([[TGV.x + 37, RAIL[RAIL.length - 1][1]], [900, RAIL[RAIL.length - 1][1]]], 4.6, 1849, Infinity, 'rail');
// (the goods yard and its siding)
takeRoad([[-96, 200], [-20, 208]], 3, 1852, 1992, 'rail');
takeRoad([[-145, 200.5], [-96, 200.5]], 2.6, 1852, 1992, 'rail');
take(block(-118, 195, 34, 11, 0), 1852, 1992, 'rail');
takeRoad(CANAL.pts, CANAL.half + 6, CANAL.since, Infinity, 'works');
for (const w of wallGround) takeRoad([w.a, w.b], w.out, w.from, w.to, 'wall', w.back);
take(block((REMNANT.x0 + REMNANT.x1) / 2, REMNANT.z - 1.2, REMNANT.x1 - REMNANT.x0 + 1, 7.4, 0), CASTRUM_YEARS.until, Infinity, 'wall');
// (the by-pass with its banks)
takeRoad(ROCADE, 24, ROCADE_SINCE, Infinity, 'works');

/** How much room a block has from the water: negative in it. */
export function dry(b: Block): number {
  let least = Infinity;
  const n = Math.max(1, Math.round(b.w / 4));
  const m = Math.max(1, Math.round(b.d / 4));
  for (let i = -n; i <= n; i++)
    for (let j = -m; j <= m; j++) {
      const [u, v] = [(b.w * i) / n, (b.d * j) / m];
      least = Math.min(least, field.edge(b.x + u * b.cos + v * b.sin, b.z - u * b.sin + v * b.cos));
    }
  return least;
}
/** What a block would run into in these years. */
export function hits(b: Block, from: number, to: number, m = 0, but?: (t: Taken) => boolean): Taken | null {
  const [ex, ez] = [Math.abs(b.w * b.cos) + Math.abs(b.d * b.sin) + m, Math.abs(b.w * b.sin) + Math.abs(b.d * b.cos) + m];
  for (let i = Math.floor((b.x - ex) / CELL); i <= Math.floor((b.x + ex) / CELL); i++)
    for (let j = Math.floor((b.z - ez) / CELL); j <= Math.floor((b.z + ez) / CELL); j++)
      for (const t of grid.get(key(i, j)) ?? []) if (t.from < to && t.to > from && !but?.(t) && meet(b, t, m)) return t;
  return null;
}
export const free = (b: Block, from: number, to: number, m = 0, water = 1.5, but?: (t: Taken) => boolean): boolean => !hits(b, from, to, m, but) && dry(b) > water;

// ------------------------------------------------------------------ plots along the streets

type Spec = Omit<Plot, 'x' | 'z' | 'rotY'>;
const claim = (p: Plot): void => {
  for (const s of stays(p)) take(boxed(p.x, p.z, boxOf(p.lineage, s.stage), p.rotY), s.from, s.to, 'plot');
};
/** A plot put where it is by hand. */
export const fixed = (p: Plot): Plot => {
  claim(p);
  return p;
};
/** The plots that found no room, for the town's own tests to see. */
export const homeless: string[] = [];

/**
 * A plot on a street, facing it, as near as there is room to where it is wanted: `near` is a point by the street, `side` 1
 * the right of the way its line runs. `gap` is the ground between the edge of the carriageway's pavement and its front.
 */
export function on(pts: P2[], side: 1 | -1, near: P2 | number, p: Spec, o: { gap?: number; kind?: keyof typeof HALF; reach?: number; m?: number } = {}): Plot {
  const want = typeof near === 'number' ? near : nearest(pts, near[0], near[1]).s;
  const times = stays({ ...p, x: 0, z: 0, rotY: 0 });
  const boxes = times.map((s) => boxOf(p.lineage, s.stage));
  const front = Math.max(...boxes.map((b) => b[3]));
  const back = HALF[o.kind ?? 'main'] + (o.gap ?? 0.3) + front;
  const len = lengthOf(pts);
  const half = Math.min(9, (boxes[0][1] - boxes[0][0]) / 2.5);
  // (on the inside of a bend a broad front has to stand back a little)
  for (const more of [0, 1.2, 2.6, 4.5])
    for (let d = 0; d <= (o.reach ?? 40); d += 0.5)
      for (const k of d ? [1, -1] : [1]) {
        const s = want + d * k;
        if (s < 0 || s > len) continue;
        const at = beside(pts, s, side, back + more, half);
        if (times.every((t, i) => free(boxed(at.x, at.z, boxes[i], at.rotY), t.from, t.to, o.m ?? 0, 1.5))) return fixed({ ...p, ...at });
      }
  const at = beside(pts, want, side, back, half);
  const why = times.map((t, i) => [hits(boxed(at.x, at.z, boxes[i], at.rotY), t.from, t.to), dry(boxed(at.x, at.z, boxes[i], at.rotY))] as const).find(([h, w]) => h || w < 1.5);
  homeless.push(`${p.id}: ${why?.[0] ? `${why[0].what} at ${Math.round(why[0].x)}, ${Math.round(why[0].z)} from ${why[0].from}` : 'water'}`);
  return { ...p, ...at };
}
/** Several plots along a street, one after another from the first one's place. */
export const row = (pts: P2[], side: 1 | -1, kind: keyof typeof HALF, list: [P2 | number, Spec][], o: { gap?: number; reach?: number } = {}): Plot[] => list.map(([near, p]) => on(pts, side, near, p, { ...o, kind }));
/** A works on the water: its back in the stream, as the lineage wants (the bank 11 m behind its middle). */
export function wharf(x: number, z: number, side: 1 | -1, p: Spec): Plot {
  const at = field.beside(field.along(x, z), side, 11);
  const r = (v: number) => Math.round(v * 100) / 100;
  return fixed({ ...p, x: r(at.x), z: r(at.z), rotY: Math.round((at.yaw + Math.PI) * 1000) / 1000 });
}
/** Houses on the inside of a bend share this much of their party walls at the back. */
const HOUSE_LAP = -0.55;
/** The years in which a block is free, as [from, to] spans, `m` metres clear of everything and the water. */
export function spans(b: Block, m = 0, water = 1.5, but?: (t: Taken) => boolean): [number, number][] {
  if (dry(b) < water) return [];
  const busy: [number, number][] = [];
  const [ex, ez] = [Math.abs(b.w * b.cos) + Math.abs(b.d * b.sin) + m, Math.abs(b.w * b.sin) + Math.abs(b.d * b.cos) + m];
  for (let i = Math.floor((b.x - ex) / CELL); i <= Math.floor((b.x + ex) / CELL); i++)
    for (let j = Math.floor((b.z - ez) / CELL); j <= Math.floor((b.z + ez) / CELL); j++)
      for (const t of grid.get(key(i, j)) ?? []) if (!but?.(t) && meet(b, t, t.what === 'house' ? Math.min(m, HOUSE_LAP) : m)) busy.push([t.from, t.to]);
  busy.sort((p, q) => p[0] - q[0]);
  const out: [number, number][] = [];
  let at = -Infinity;
  for (const [a, c] of busy) {
    if (a > at) out.push([at, a]);
    at = Math.max(at, c);
  }
  if (at < Infinity) out.push([at, Infinity]);
  return out;
}
