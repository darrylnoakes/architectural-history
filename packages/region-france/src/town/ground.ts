import type { Site } from '@ah/kit';
import { CENTRE } from './plan';

/*
 * Where the ground is drawn fine. The engine draws one sheet over the whole land, fine only inside `DETAIL`, and lets in a
 * finer sheet for each patch; the river has a mesh of its own. `DETAIL` is a sliver on the river bank, so that most of the
 * triangles go where the land has a shape. Two rules:
 *  - a patch is widened to the main sheet's grid lines round it, and patches must not overlap: `snap` works out those
 *    lines as gridLines in apps/town/src/world/terrain.ts does, and takes the nearest;
 *  - the rim of a patch is never dug, so nothing dug may cross a patch's edge. (The town's ditches end a pace short of the
 *    river for that reason, as such ditches did behind a dam of masonry, the batardeau.)
 */
export const DETAIL = { x0: 96, z0: 86, x1: 104, z1: 94 };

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
const snap = (l: number[], v: number) => l.reduce((a, c) => (Math.abs(c - v) < Math.abs(a - v) ? c : a), l[0]);
/** (pulled 6 cm inwards, so that each edge is widened to its own line and not to the next) */
const patch = (x0: number, x1: number, z0: number, z1: number, step: number): NonNullable<Site['detailPatches']>[number] => ({ x0: snap(xs, x0) + 0.06, x1: snap(xs, x1) - 0.06, z0: snap(zs, z0) + 0.06, z1: snap(zs, z1) - 0.06, step });

/** Along the by-pass: squares of ground beside one another, fine enough to lie against its banks. */
const BYPASS: [number, number, number, number, number][] = [
  [-480, -390, -250, 262, 3.6], [-480, -290, 262, 400, 3.6], [-400, -60, 440, 560, 3.8], [-440, -214, -460, -250, 3.6], [-214, 380, -490, -410, 3.4], [300, 444, -410, -250, 3.8], [380, 500, -250, 60, 3.8],
];
export const PATCHES = [
  ...BYPASS.map((p) => patch(...p)),
  patch(-214, 246, -262, 97, 2.3), // the town, its ditches and bastions; the château's moat
  patch(-346, -214, -138, 14, 1.9), // the castle on its hill
  patch(-214, 260, -410, -262, 2.6), // the lotissements on the side of the valley
  patch(-264, -190, 132, 180, 1.5), // the lock and its cut to the river
  patch(-300, 380, 218, 440, 4.6), // the faubourg, the garden suburb and the estates beyond the line
  patch(246, 380, -112, 60, 3.2), // the abbey and the road to Reims
];
