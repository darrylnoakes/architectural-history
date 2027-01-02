import type { SiteProp } from '@ah/kit';
import { roads } from './roads';
import { Layers, between, pick, rng, type Bag } from './small';
import { CHANNELS } from './water';

/*
 * The stone flags between a street's own surface and the walls of its houses. Suzhou's streets were paved from wall to
 * wall in Song times, so from then no grass grows along them inside the walls. They lie just under the edge of the
 * street's pavement (which is wider in later ages) and just over the ground. They were mended piece by piece with
 * whatever stone was at hand, so they lie in lengths of a few tones, with a dark joint between.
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
    const TONES = [0xa9a497, 0xa19c90, 0xb1aca0, 0xa8a08f].map((c) => L.of(c));
    const joint = L.of(0x827d72);
    const r0 = rng(1050);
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
          const flat = (T: Bag, a0: number, a1: number, c0: number, c1: number) => T.quad([a0, 0.02, c1], [a1, 0.02, c1], [a1, 0.02, c0], [a0, 0.02, c0]);
          const [k0, k1] = along ? [x0, x1] : [z0, z1];
          // (the joint is a gap of its own, so nothing lies on top of anything)
          for (let k = k0; k < k1; ) {
            const e = k1 - k < 5 ? k1 : k + between(r0, 2.4, 5.5);
            const T = pick(r0, TONES);
            const j = Math.min(e, k + 0.07);
            if (along) (flat(joint, k, j, z0, z1), flat(T, j, e, z0, z1));
            else (flat(joint, x0, x1, k, j), flat(T, x0, x1, j, e));
            k = e;
          }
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

/**
 * The middle of a Jiangnan street until the motor age: long slabs of granite laid across over the drain, a little proud of
 * the brick and cobble on each side. (From 1912 the main streets are made up for wheels.)
 */
export const streetSlabs: SiteProp = {
  id: 'paving-street-slabs',
  since: SONG,
  until: 1912,
  build(b) {
    const L = new Layers();
    const r0 = rng(1229);
    const TONES = [0xb5b0a4, 0xa9a498, 0xbcb7ab, 0xafa99a].map((c) => L.of(c));
    const joint = L.of(0x8a8579);
    for (const r of roads) {
      if (r.kind !== 'main' || (r.since ?? 0) > 1200 || r.until !== undefined) continue;
      const [[ax, az], [bx, bz]] = r.pts;
      if (!inside([(ax + bx) / 2, (az + bz) / 2]) && Math.abs(ax + 270) > 1) continue;
      const along = Math.abs(bx - ax) > Math.abs(bz - az);
      const [p, q] = along ? [Math.min(ax, bx), Math.max(ax, bx)] : [Math.min(az, bz), Math.max(az, bz)];
      const c = along ? az : ax;
      const flat = (T: Bag, a: number, e: number) => {
        const [x0, x1, z0, z1] = along ? [a, e, c - 0.95, c + 0.95] : [c - 0.95, c + 0.95, a, e];
        T.quad([x0, 0.09, z1], [x1, 0.09, z1], [x1, 0.09, z0], [x0, 0.09, z0]);
      };
      for (let a = p + 3.2; a < q - 3.2; ) {
        const e = Math.min(q - 3.2, a + between(r0, 1.6, 4.2));
        flat(joint, a, Math.min(e, a + 0.06));
        flat(pick(r0, TONES), Math.min(e, a + 0.06), e);
        a = e;
      }
    }
    L.add(b);
  },
};
