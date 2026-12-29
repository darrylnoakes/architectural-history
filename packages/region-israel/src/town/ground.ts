import type { Site } from '@ah/kit';

/*
 * Where the ground is drawn fine. The engine draws one sheet over the whole land, fine inside `DETAIL`,
 * coarser away from it, and lets in a finer sheet for each patch. `DETAIL` is a short length of the wadi: its rows
 * of vertices run on to both horizons and so draw the banks from end to end. Everything else that has a shape (the mound,
 * the hills, the colony's rise) or that is dug (tombs, cisterns, presses, baths) has a patch. Two rules:
 *  - a patch is widened to the main sheet's grid lines round it, and patches must not overlap: `snap` works out
 *    those lines as gridLines in apps/town/src/world/terrain.ts does, and takes the nearest;
 *  - the rim of a patch is never dug, so nothing dug may cross a patch's edge.
 */
export const CENTRE: [number, number] = [10, -20];
export const RADIUS = 650;
export const DETAIL = { x0: -60, z0: -318, x1: -21, z1: -282 };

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

export const PATCHES = [
  patch(46, 385, -125, 102, 2.6), // the mound and its ramp; the synagogue's bath
  patch(150, 385, 102, 138, 1.8), // the rock press and the rock-cut tombs at its south foot
  patch(446, 760, -262, 330, 4), // the hills and the valley
  patch(-480, -190, 160, 372, 3.6), // the colony's rise
  patch(-190, 40, -132, 45, 2.1), // the old town: the mosque's cisterns, the crypt, the baths
  patch(-240, -190, -110, -58, 1.8), // the reservoir
  patch(-5, 40, 80, 126, 2), // the press under the house
];
