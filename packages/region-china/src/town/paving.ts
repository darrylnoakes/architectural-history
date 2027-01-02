import type { SiteProp } from '@ah/kit';
import { roads } from './roads';
import { Layers } from './small';
import { CHANNELS } from './water';

/*
 * The stone flags between a street's own surface and the walls of its houses. Suzhou's streets were paved from wall to
 * wall in Song times, so from then no grass grows along them inside the walls. They lie just under the edge of the
 * street's pavement (which is wider in later ages) and just over the ground.
 */
const SONG = 1050;
const STEP = 4;
const REACH = { main: [2.8, 6.7], lane: [1.6, 5] } as const;
const inside = ([x, z]: readonly number[]): boolean => Math.abs(x) < 183 && z > -232 && z < 212;
/** The river's banks and the canals are left open. */
const wet = (x0: number, x1: number, z0: number, z1: number): boolean =>
  (z1 > -12.5 && z0 < 12.5) || CHANNELS.some(({ dig: c }) => x1 > c.x0 - 1 && x0 < c.x1 + 1 && z1 > c.z0 - 1 && z0 < c.z1 + 1);

export const streetFlags: SiteProp = {
  id: 'paving-street-flags',
  since: SONG,
  build(b) {
    const L = new Layers();
    const T = L.of(0xa9a497);
    for (const r of roads) {
      if ((r.kind !== 'main' && r.kind !== 'lane') || (r.since ?? 0) > 1200 || r.until !== undefined) continue;
      const [[ax, az], [bx, bz]] = r.pts;
      if (!inside([(ax + bx) / 2, (az + bz) / 2])) continue;
      const along = Math.abs(bx - ax) > Math.abs(bz - az);
      const [p, q] = along ? [Math.min(ax, bx), Math.max(ax, bx)] : [Math.min(az, bz), Math.max(az, bz)];
      const c = along ? az : ax;
      const [lo, hi] = REACH[r.kind];
      for (const s of [-1, 1]) {
        const [u0, u1] = s > 0 ? [c + lo, c + hi] : [c - hi, c - lo];
        const box = (a: number, e: number): [number, number, number, number] => (along ? [a, e, u0, u1] : [u0, u1, a, e]);
        let from: number | undefined;
        const lay = (to: number) => {
          if (from === undefined) return;
          const [x0, x1, z0, z1] = box(from, to);
          T.quad([x0, 0.02, z1], [x1, 0.02, z1], [x1, 0.02, z0], [x0, 0.02, z0]);
          from = undefined;
        };
        for (let a = p; a < q; a += STEP) {
          if (wet(...box(a, Math.min(q, a + STEP)))) lay(a);
          else from ??= a;
        }
        lay(q);
      }
    }
    L.add(b);
  },
};
