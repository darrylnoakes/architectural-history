import type { Site } from '@ah/kit';
import { CENTRE } from './plan';

/*
 * Where the ground is meshed finely: the middle of the town, and a patch for everything else that is dug. Patches must
 * not overlap, and nothing dug may cross the rim of one. An edge between two patches is pulled in a hair, so that each
 * is widened to its own grid line and not to the next.
 */
export const DETAIL = { x0: -46, z0: -40, x1: 60, z1: 30 };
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
export const patch = (x0: number, x1: number, z0: number, z1: number, step: number): NonNullable<Site['detailPatches']>[number] => ({ x0: snap(xs, x0) + 0.06, x1: snap(xs, x1) - 0.06, z0: snap(zs, z0) + 0.06, z1: snap(zs, z1) - 0.06, step });

export const PATCHES: NonNullable<Site['detailPatches']> = [
  // the canal, from its mouth above the dam to its tail below the lock (one sheet: a cut cannot cross the rim of one)
  patch(-482, -52, 38, 112, 1.6),
  // the run in the woods, from its spring to its sink
  patch(-340, -86, -602, -378, 2),
  // the airport, so that its apron lies on the ground
  patch(-604, -512, -296, -150, 4.5),
];
