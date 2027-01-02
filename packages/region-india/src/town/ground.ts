import type { Site } from '@ah/kit';

/*
 * Where the ground is drawn fine, so that the ditches, tanks, ravines and dunes keep their edges.
 *
 * The engine draws one sheet over the whole land, fine inside `DETAIL`, coarser away from it, and lets in a fine sheet
 * for each patch. The river makes its own triangles and the plain is level, so `DETAIL` is only a sliver in the first
 * town and the rows widen quickly from there. Two rules:
 *  - a patch is widened to the main sheet's grid lines round it, and patches must not overlap: `patch` works out those
 *    lines as gridLines in apps/town/src/world/terrain.ts does;
 *  - the rim of a patch is never dug, so nothing dug may cross a patch's edge.
 */
export const CENTRE: [number, number] = [-150, -185];
export const DETAIL = { x0: -344, z0: -236, x1: -342, z1: -234, grow: 1.09 };

function lines(centre: number, a: number, b: number): number[] {
  const out: number[] = [];
  const n = Math.max(1, Math.round((b - a) / 2));
  for (let i = 0; i <= n; i++) out.push(a + ((b - a) * i) / n);
  for (const dir of [-1, 1]) {
    let x = dir < 0 ? a : b;
    let step = 1.5;
    while (Math.abs(x - centre) < 1700) {
      step = Math.min(80, step * DETAIL.grow);
      x += dir * step;
      out.push(x);
    }
  }
  return out.sort((p, q) => p - q);
}
const xs = lines(CENTRE[0], DETAIL.x0, DETAIL.x1);
const zs = lines(CENTRE[1], DETAIL.z0, DETAIL.z1);
const below = (l: number[], v: number) => [...l].reverse().find((q) => q <= v)!;
const above = (l: number[], v: number) => l.find((q) => q >= v)!;
/** (each edge is pulled 8 cm in from its line, so that the engine finds that one and not the next) */
const patch = (x0: number, x1: number, z0: number, z1: number, step: number): NonNullable<Site['detailPatches']>[number] => ({ x0: below(xs, x0) + 0.08, x1: above(xs, x1) - 0.08, z0: below(zs, z0) + 0.08, z1: above(zs, z1) - 0.08, step });

export const PATCHES = [
  patch(-466, -168, -256, -36, 3.5), // the first town: mound, rampart ditch, citadel, tanks
  patch(-276, -190, -322, -258, 2), // the temple quarter's tank outside the rampart
  patch(-380, -330, -322, -262, 2), // the monastery beside the stupa
  patch(-586, -474, -325, -256, 2), // the mud fort's wet ditch
  patch(-443, -392, -436, -358, 2), // the cenotaph tank
  patch(-74, -47, -394, -327, 1.5), // the stepwell
  patch(-90, -61, -279, -244, 1.6), // the tank in the madrasa's court
  patch(-141, -103, -207, -190, 1.6), // the pool before the temple of 1946
  patch(181, 202, -68, -48, 1.5), // the settling tank of the waterworks
  patch(276, 311, -414, -378, 1.8), // the indigo vats
  patch(-153, -103, 200, 240, 2), // a village pond
  patch(-800, -560, -232, -40, 5), // the high bank in the west and its ravines
];
