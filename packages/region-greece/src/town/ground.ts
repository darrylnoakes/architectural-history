import type { Site } from '@ah/kit';

/*
 * Where the ground is drawn fine. The engine draws one sheet over the whole land, fine inside `DETAIL`, coarser away
 * from it, and lets in a finer sheet for each patch. `DETAIL` is a short length of the shore: its rows of vertices run
 * on to both horizons and so draw the water's edge from end to end. Everything else that has a shape or is dug has a
 * patch. Two rules:
 *  - a patch is widened to the main sheet's grid lines round it, and patches must not overlap: `snap` works out
 *    those lines as gridLines in apps/town/src/world/terrain.ts does, and takes the nearest;
 *  - the rim of a patch is never dug, so nothing dug may cross a patch's edge.
 * Where two patches meet on sloping ground they have the same ends and the same step, or a slit shows between them.
 */
export const CENTRE: [number, number] = [50, -20];
export const RADIUS = 660;
export const DETAIL = { x0: -96, z0: -481, x1: -40, z1: -446 };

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
  // the shore: basins, ship sheds, quays, the neck with its canal, the bluff
  patch(-312, -100, -481, -374, 2.6), patch(4, 56, -481, -430, 2), patch(146, 208, -481, -446, 1.6), patch(448, 610, -481, -338, 2.4), patch(-572, -440, -481, -372, 3.4),
  // the lip of the terrace: theatre, gate and ramp, spring
  patch(-330, -240, -38, 92, 2.2), patch(-330, -240, 92, 200, 2.2), patch(-240, -138, -38, 92, 2.2), patch(-138, -34, -20, 132, 3.2), patch(-34, 30, -78, 44, 1.7), patch(30, 72, -30, 40, 1.4), patch(72, 132, -30, 34, 3.2), patch(132, 186, -30, 34, 1.6), patch(186, 268, -30, 34, 3.2),
  // the harbour road's tombs, the torrent, the knoll with its cistern, the tombs before it, the rock
  patch(-34, 34, -142, -78, 1.8), patch(-640, 640, 273, 307, 2.6), patch(322, 542, 36, 204, 2.7), patch(326, 486, -24, 36, 1.7), patch(-240, 114, 334, 562, 3), patch(344, 384, 214, 254, 1.6),
];
