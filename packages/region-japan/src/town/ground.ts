import type { Site } from '@ah/kit';
import { TERRACES } from './plan';

/*
 * Where the ground is drawn fine, so that the moats, the shore, the ditches of the old villages and the ponds dug on
 * plots keep their edges. The river makes its own ground (see RIVER in plan.ts).
 *
 * The engine draws one sheet over the whole land, fine inside `detail` and coarser away from it, and lets in a finer
 * sheet for each patch. Two rules:
 *  - a patch lies on the grid lines of the main sheet, and patches must not overlap: `patch` finds the lines;
 *  - the rim of a patch is never dug, so no dug thing may cross a patch's edge.
 * The patch of the castle town is fine only along the moats and the quays; between them the ground is level and
 * the cells are wide.
 */
export const CENTRE: [number, number] = [60, -80];
const GROW = 1.085;
export const DETAIL: NonNullable<Site['detail']> = { x0: 56, z0: -36, x1: 64, z1: -28, grow: GROW };

/** The lines of the main sheet, as gridLines in apps/town/src/world/terrain.ts draws them. */
function lines(centre: number, a: number, b: number): number[] {
  const out: number[] = [];
  const n = Math.max(1, Math.round((b - a) / 1.5));
  for (let i = 0; i <= n; i++) out.push(a + ((b - a) * i) / n);
  for (const dir of [-1, 1]) {
    let x = dir < 0 ? a : b;
    let step = 1.5;
    while (Math.abs(x - centre) < 1700) {
      step = Math.min(80, step * GROW);
      x += dir * step;
      out.push(x);
    }
  }
  return out.sort((p, q) => p - q);
}
const xs = lines(CENTRE[0], DETAIL.x0, DETAIL.x1);
const zs = lines(CENTRE[1], DETAIL.z0, DETAIL.z1);
const snap = (l: number[], v: number) => l.reduce((a, c) => (Math.abs(c - v) < Math.abs(a - v) ? c : a), l[0]);
type Patch = NonNullable<Site['detailPatches']>[number];
const patch = (x0: number, x1: number, z0: number, z1: number, step: number, fine?: Patch['fine']): Patch => ({
  x0: snap(xs, x0) + 0.06, x1: snap(xs, x1) - 0.06, z0: snap(zs, z0) + 0.06, z1: snap(zs, z1) - 0.06, step, ...(fine ? { fine } : {}),
});

const SHORE: [number, number] = [-292, -198];
export const PATCHES: Patch[] = [
  // the castle and its town: the three moats and the quays, the stroll garden's pond, the pit under the playhouse's stage
  patch(-312, 250, -350, -56, 2.7, { x: [SHORE, [-134, -98], [-84, -32], [50, 66], [68, 108], [198, 233]], z: [[-337, -321], [-308, -250], [-226, -156], [-136, -86], [-79, -63]], coarse: 10 }),
  patch(-312, -190, -410, -350, 3), // the shore at the lake station
  patch(-312, -190, -56, -22, 2.6), // the old landing
  patch(-312, -190, 24, 285, 2.6, { x: [SHORE], z: [], coarse: 9 }), // the shore south of the river
  patch(-312, -190, -600, -410, 5), // and the open shore on either side of the town
  patch(-312, -190, 285, 520, 5),
  patch(-60, 72, 20, 142, 2.2), // the ring ditches and the village moat
  patch(91, 152, 26, 92, 2.2), // the moated houses
  patch(160, 242, 188, 312, 2.6), // the keyhole tomb and its ditch
  patch(430, 502, -492, -416, 2.4), // the hollow in front of the hill museum
  ...TERRACES.map(([x0, x1, z0, z1]) => patch(x0 - 20, x1 + 20, z0 - 20, z1 + 20, 5)),
];
