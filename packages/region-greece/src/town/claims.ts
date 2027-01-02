import { plots } from '../plots';
import { X, Z, type P2 } from './plan';
import { FAST, LINK_X } from './fastlines';
import { roads } from './roads';
import { block, meet, sizeOf, stays, strips, type Block } from './sizes';
import { WALLED } from './wallground';

/*
 * The ground that is taken, as rectangles with their years, for whatever needs a whole rectangle to itself: the houses
 * of the streets (fabric.ts) and the things on the market place (agora.ts). taken.ts does the same for small things.
 */
interface Claim {
  b: Block;
  from: number;
  to: number;
  m: number;
}
const claims: Claim[] = [];
export const claim = (b: Block, from = -Infinity, to = Infinity, m = 0.25): void => void claims.push({ b, from, to, m });
for (const p of plots) for (const s of stays(p)) claim(block(p.x, p.z, ...sizeOf(p.lineage, s.stage), p.rotY), s.from, s.to, p.lineage === 'home' || p.lineage === 'quarter' ? 0.15 : 0.8);
const WIDE = { main: 3.6, lane: 2.7, path: 1.5, highway: 16 };
/** In the town of our day and of 1858 the pavements take more. */
const NEW = { main: 5.2, lane: 4.35, path: 1.5, highway: 16 };
for (const r of roads) for (const b of strips(r.pts as P2[], ((r.since ?? -3000) >= 1800 ? NEW : WIDE)[r.kind])) claim(b, r.since, r.until, 0);
for (const w of WALLED) claim(w.b, w.from, w.to, 0.3);
for (const f of FAST) for (const b of strips(f.pts, f.half)) claim(b, f.from, f.to);
claim(block(0, Z.rail, 1500, 11, 0), 1884);
claim(block(0, Z.suburban, 1500, 17, 0), 2004);
for (const x of [0, LINK_X]) claim(block(x, Z.suburban, 300, 27, 0), 2004);
claim(block(147.5, -240.5, 45, 36, 0), 1858);
/** The years within a stretch in which a rectangle of ground is free. */
export function spans(b: Block, from: number, to: number): [number, number][] {
  let out: [number, number][] = [[from, to]];
  for (const h of claims) {
    if (h.from >= to || h.to <= from || !meet(b, h.b, h.m)) continue;
    out = out.flatMap(([a, c]): [number, number][] => (h.from >= c || h.to <= a ? [[a, c]] : [...(a < h.from ? [[a, h.from] as [number, number]] : []), ...(c > h.to ? [[h.to, c] as [number, number]] : [])]));
    if (!out.length) break;
  }
  return out;
}
