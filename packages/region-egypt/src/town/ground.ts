import type { Site } from '@ah/kit';
import { CLIFF_STEP } from './plan';

/*
 * Where the ground is drawn fine, so that the canal, the harbour, the mound, the edge of the desert and
 * the graves dug in it keep their shape.
 *
 * The engine draws one sheet over the whole land, fine inside `DETAIL`, coarser away from it, and lets
 * in a fine sheet for each patch. `DETAIL` is a block round the old harbour: its rows of vertices run on
 * to both horizons, so they draw the river's bank and the trunk canal from end to end. Everything else
 * has a patch. Two rules:
 *  - a patch is widened to the main sheet's grid lines round it, and patches must not overlap. `snap`
 *    works out those lines (as gridLines in apps/town/src/world/terrain.ts does) and takes the nearest;
 *  - the rim of a patch is never dug, so nothing dug may cross a patch's edge: the canal is in no patch.
 */
export const CENTRE: [number, number] = [40, -50];
export const RADIUS = 660;
export const DETAIL = { x0: -99, z0: -300, x1: -41, z1: -117 };

function lines(centre: number, a: number, b: number): number[] {
  const out: number[] = [];
  const n = Math.max(1, Math.round((b - a) / 1.5));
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
const near = (l: number[], v: number) => l.reduce((a, c) => (Math.abs(c - v) < Math.abs(a - v) ? c : a), l[0]);
/** (pulled 6 cm inwards, so that each edge is widened to its own line and not to the next) */
const patch = (x0: number, x1: number, z0: number, z1: number, step: number): NonNullable<Site['detailPatches']>[number] => ({ x0: near(xs, x0) + 0.06, x1: near(xs, x1) - 0.06, z0: near(zs, z0) + 0.06, z1: near(zs, z1) - 0.06, step });

export const PATCHES = [
  patch(-206, 218, -117, 112, 2.6), // the mound, with the temple's lake
  patch(-30, 212, -172, -117, 2.6), // its northern spur
  patch(-560, 660, 135, 178, 3), // the edge of the desert
  patch(-400, 5, 178, 236, 1.7), // the cemeteries
  patch(-540, 760, 290, 425, CLIFF_STEP), // the cliff, in one piece: a seam on a steep face shows as a crack
  patch(-700, 700, -590, -512, 4.5), // the far bank's desert edge
  patch(-194, -158, -208, -185, 1.5), // the wells of the two field plots by the canal
  patch(-540, -500, -208, -185, 1.5),
  patch(-154, -126, -288, -268, 1.5), // the nilometer's stair
  patch(-18, 18, -291, -270, 1.8), // the filter beds of the waterworks
];
