import type { SiteProp } from '@ah/kit';
import { HOUSES, YARDS, type Ink } from './house';
import { LOTS, covered, type Lot } from './lots';
import { Layers, frame, rng } from './small';

/*
 * The houses, yards and outbuildings of `lots.ts`, drawn by `house.ts`. What stands side by side and comes and goes in
 * the same years is one prop, so that there are few meshes and no year changes a whole street.
 */
interface Piece {
  lot: Lot;
  kind: string;
  from: number;
}
const groups = new Map<string, { from: number; to: number; list: Piece[] }>();
for (const lot of LOTS)
  lot.ages.forEach(([from, kind], i) => {
    const to = Math.min(lot.ages[i + 1]?.[0] ?? lot.to, lot.to);
    if (!kind || to <= from) return;
    const id = `${lot.group}-${from}-${to === Infinity ? 'now' : to}`;
    const g = groups.get(id) ?? { from, to, list: [] };
    g.list.push({ lot, kind, from });
    groups.set(id, g);
  });

/** What keeps people out: houses do, open yards do not. */
const OPEN = new Set(['garden', 'lot', 'lot-gravel', 'empty', 'carport', 'plot', 'trees', 'chapel', 'well']);
export const fabricProps: SiteProp[] = [...groups].map(([id, g]): SiteProp => {
  const p: SiteProp = {
    id: `fabric-town-${id}`, since: g.from, solid: true,
    build(b) {
      const ink: Ink = { L: new Layers(), lit: new Layers() };
      for (const { lot: h, kind, from } of g.list) {
        const r = rng(h.n * 3.7 + from * 0.01);
        const house = HOUSES[kind];
        // (a front lot is given by the middle of its front, what stands behind by its own middle)
        const own = frame(h.x, 0, h.z, h.rotY);
        const f = house && !h.front ? frame(...own(0, 0, h.d / 2), h.rotY) : own;
        if (house) {
          const beside = (s: number) => {
            const [x, , z] = f(s * (h.w / 2 + 0.7), 0, -h.d * 0.4);
            return !covered(x, z, from + 1);
          };
          house(ink, f, r, { w: h.w, d: h.d, v: h.v, left: beside(-1), right: beside(1) }, from);
          const [x, , z] = f(0, 0, -h.d / 2);
          b.collider(h.w - 0.2, h.d - 0.2, { at: [x, 0, z], rotY: h.rotY });
        } else {
          const g2 = h.front ? frame(...f(0, 0, -h.d / 2), h.rotY) : f;
          YARDS[kind](ink, g2, r, h.w - 0.1, h.d - 0.1, from);
          if (!OPEN.has(kind)) {
            const [x, , z] = g2(0, 0, 0);
            b.collider(h.w - 0.2, h.d - 0.2, { at: [x, 0, z], rotY: h.rotY });
          }
        }
      }
      ink.L.add(b);
      ink.lit.add(b);
    },
  };
  if (g.to !== Infinity) p.until = g.to;
  return p;
});
