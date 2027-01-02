import type { Site } from '@ah/kit';
import { WALL } from '../town-walls';
import { CENTRE } from './plan';

/*
 * Where the ground is drawn fine. The engine draws one sheet over the whole land, fine inside `DETAIL`, coarser away
 * from it, and lets in a finer sheet for each patch. Only what has a shape needs one: the strips along the three walls,
 * whose ditches are dug, and the banks of the river. Two rules:
 *  - a patch is widened to the main sheet's grid lines round it, and patches must not overlap: `snap` works out those
 *    lines as gridLines in apps/town/src/world/terrain.ts does, and takes the nearest;
 *  - the rim of a patch is never dug, so nothing dug may cross a patch's edge.
 */
export const DETAIL = { x0: -24, z0: 72, x1: 24, z1: 120 };

function lines(centre: number, a: number, b: number): number[] {
  const out: number[] = [];
  const n = Math.max(1, Math.round((b - a) / 2));
  for (let i = 0; i <= n; i++) out.push(a + ((b - a) * i) / n);
  for (const dir of [-1, 1]) {
    let x = dir < 0 ? a : b;
    let step = 1.5;
    while (Math.abs(x - centre) < 1700) {
      step = Math.min(80, step * 1.05);
      x += dir * step;
      out.push(x);
    }
  }
  return out.sort((p, q) => p - q);
}
const xs = lines(CENTRE[0], DETAIL.x0, DETAIL.x1);
const zs = lines(CENTRE[1], DETAIL.z0, DETAIL.z1);
const snap = (l: number[], v: number) => l.reduce((a, c) => (Math.abs(c - v) < Math.abs(a - v) ? c : a), l[0]);
/** (pulled 6 cm inwards, so that each edge is widened to its own line and not to the next) */
const patch = (x0: number, x1: number, z0: number, z1: number, step: number): NonNullable<Site['detailPatches']>[number] => ({ x0: snap(xs, x0) + 0.06, x1: snap(xs, x1) - 0.06, z0: snap(zs, z0) + 0.06, z1: snap(zs, z1) - 0.06, step });

const W = 42;
export const PATCHES = [
  // the walls and their ditches
  patch(WALL.west - W, WALL.east + W, WALL.north - W, WALL.north + 14, 2),
  patch(WALL.west - W, WALL.west + 14, WALL.north + 14, WALL.river + 42, 2),
  patch(WALL.east - 14, WALL.east + W, WALL.north + 14, WALL.river + 42, 2),
];
