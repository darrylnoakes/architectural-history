import './fill';
import './places';
import { P, mix, tint, type SiteProp } from '@ah/kit';
import { ISLAND, ground, fertile, wet } from './plan';
import { freeIn, near, rng } from './taken';
import { Layers, frame } from './small';

/*
 * Standing crops on the fields. The engine paints the patchwork of every age on the ground; this lays
 * low slabs of crop over a part of it, so that the fields have edges close to. Before 1826 the plots are the squares
 * of a flooded basin, sown once: emmer and barley, flax, later wheat, clover and beans. After it they
 * grow long and narrow, and cane takes over. A slab is ten triangles.
 */
interface Age {
  since: number;
  until: number;
  /** Size of a plot, and the share of the free ground that is drawn. */
  w: number;
  d: number;
  share: number;
  /** How far from a house or a farm a field is drawn. */
  reach: number;
  kinds: [number, number][];
}
const flax: [number, number] = [mix(P.leaf, P.egyptianBlue, 0.1), 0.5];
const emmer: [number, number] = [mix(P.wheatGreen, P.wheatRipe, 0.35), 0.45];
const barley: [number, number] = [mix(P.wheatRipe, P.wheatStubble, 0.5), 0.4];
const mud: [number, number] = [mix(mix(P.floodSilt, P.nileMud, 0.5), P.wheatStubble, 0.22), 0.1];
const clover: [number, number] = [P.berseemGreen, 0.3];
const wheat: [number, number] = [P.wheatGreen, 0.4];
const beans: [number, number] = [tint(P.berseemGreen, -0.07), 0.6];
const cane: [number, number] = [P.caneGreen, 2.1];
const cane2: [number, number] = [tint(P.caneGreen, 0.05), 1.7];
const cut: [number, number] = [mix(P.wheatStubble, P.caneGreen, 0.25), 0.15];
const maize: [number, number] = [mix(P.caneGreen, P.wheatRipe, 0.4), 1.3];

const AGES: Age[] = [
  { since: -3500, until: -2900, w: 17, d: 12, share: 0.62, reach: 140, kinds: [emmer, barley, mud] },
  { since: -2900, until: -1550, w: 19, d: 14, share: 0.78, reach: 170, kinds: [emmer, barley, mud, flax, emmer] },
  { since: -1550, until: -30, w: 21, d: 15, share: 0.78, reach: 200, kinds: [emmer, barley, flax, mud, emmer] },
  { since: -30, until: 900, w: 21, d: 16, share: 0.78, reach: 220, kinds: [wheat, barley, mud, beans, wheat] },
  { since: 900, until: 1500, w: 21, d: 16, share: 0.78, reach: 220, kinds: [clover, wheat, beans, mud, cane2] },
  { since: 1500, until: 1826, w: 20, d: 16, share: 0.78, reach: 220, kinds: [clover, wheat, beans, mud] },
  { since: 1826, until: 1896, w: 22, d: 11, share: 0.78, reach: 220, kinds: [clover, wheat, cane2, beans, maize] },
  // (the steam pumps of 1869 and after water cane by the river and the sugar works; the rest is still a winter crop on flooded ground)
  { since: 1896, until: 1930, w: 24, d: 10, share: 0.78, reach: 250, kinds: [clover, wheat, beans, clover, wheat, maize, cane2] },
  { since: 1930, until: 1964, w: 34, d: 9, share: 0.78, reach: 280, kinds: [cane, cane2, clover, cut, cane, wheat] },
  { since: 1964, until: 1990, w: 36, d: 8.5, share: 0.78, reach: 300, kinds: [cane, cane2, clover, cut, cane, maize] },
  { since: 1990, until: 2021, w: 36, d: 8.5, share: 0.78, reach: 300, kinds: [cane, cane2, clover, cut, cane, maize] },
  { since: 2021, until: 2026, w: 36, d: 8.5, share: 0.78, reach: 300, kinds: [cane, cane2, clover, cut, cane, maize] },
];

const crops = (a: Age, n: number): SiteProp => {
  const p: SiteProp = {
    id: `field-crops-${a.since}`,
    build(b) {
      const L = new Layers();
      const r = rng(911 + n * 17);
      const open = freeIn(a.since, a.until, true);
      const f = frame(0, 0, 0);
      const lay = (z0: number, z1: number) => {
        // (in blocks of a few plots side by side, as the holdings lie)
        for (let z = z0; z + a.d * 2 < z1; z += a.d * 2 + 1.4)
          for (let x = -660 + r() * 20; x < 660; x += a.w + 1.2) {
            if (r() > a.share) continue;
            for (let k = 0; k < 2; k++) {
              const [x0, x1, za, zc] = [x, x + a.w, z + k * a.d, z + (k + 1) * a.d - 0.9];
              const pts: [number, number][] = [[x0, za], [x1, za], [x0, zc], [x1, zc], [(x0 + x1) / 2, (za + zc) / 2]];
              if (pts.some(([u, v]) => fertile(u, v) < 0.93 || Math.abs(ground(u, v)) > 0.08 || wet(u, v) < 9)) continue;
              const m = a.d / 2;
              let ok = true;
              for (let u = x0 + m; u <= x1 - m + 0.01 && ok; u += Math.max(1, (x1 - x0 - 2 * m) / 4)) ok = open(u, (za + zc) / 2, m + 0.8);
              if (!ok || !near((x0 + x1) / 2, (za + zc) / 2, a.reach, a.since, a.until)) continue;
              const [c, h] = a.kinds[Math.floor(r() * a.kinds.length)];
              L.box(c, f, x0, x1, -0.05, h, za, zc);
            }
          }
      };
      lay(-340, -196);
      lay(-172, 140);
      lay(-640, -412);
      // the island: short strips from bank to bank, sown as the water falls
      for (let x = ISLAND.x - ISLAND.l / 2; x < ISLAND.x + ISLAND.l / 2; x += 9.4) for (const [za, zc] of [[-7.5, 7.5], [9, 17], [-17, -9]]) {
        const [u, v, w, h2] = [x + 4, ISLAND.z + (za + zc) / 2, 4, (zc - za) / 2];
        if (r() > 0.85 || [[-w, -h2], [w, -h2], [-w, h2], [w, h2]].some(([p, q]) => wet(u + p, v + q) < 4) || !open(u, v, Math.min(w, h2))) continue;
        const [c, h] = a.kinds[Math.floor(r() * a.kinds.length)];
        const y = Math.max(...[[-w, -h2], [w, -h2], [-w, h2], [w, h2]].map(([p, q]) => ground(u + p, v + q)));
        L.box(c, f, u - w, u + w, y - 0.5, y + Math.min(h, 0.7), v - h2, v + h2);
      }
      L.add(b);
    },
  };
  if (a.since > -3500) p.since = a.since;
  if (a.until < 2026) p.until = a.until;
  return p;
};
export const cropProps: SiteProp[] = AGES.map(crops);
