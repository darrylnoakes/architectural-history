import { P, bays, mix, tint, type BuildingDef } from '@ah/kit';
import { Tri, archFlat, block, face, polyLathe } from './shared';

const PLAT = 1.6;
const W = [11.0, 10.1, 9.2, 8.3, 7.4, 6.5, 5.6];
const H = [5.0, 3.8, 3.6, 3.4, 3.2, 3.0, 2.8];
/** The corbelled eave: three courses stepping out, a slab, three courses stepping back. */
const C = 0.15;
const EAVE_H = 7 * C;

const LEVELS = (() => {
  const out: { y0: number; yW: number }[] = [];
  let y0 = PLAT;
  for (let i = 0; i < W.length; i++) {
    out.push({ y0, yW: y0 + H[i] });
    y0 += H[i] + EAVE_H;
  }
  return out;
})();
const TOP = LEVELS[W.length - 1].yW + EAVE_H;

export const tangBrickPagoda: BuildingDef = {
  id: 'tang-brick-pagoda',
  name: 'Square brick pagoda',
  style: 'Tang',
  date: 'c. 700',
  summary:
    'After centuries of timber towers burning down, builders turned to brick, and under the Tang the brick pagoda became the usual kind: seven square storeys, each a little lower and narrower than the one below, with a stair inside and a small arched opening on every side. ' +
    'They kept the look of the timber tower by drawing it in brick on the faces, with flat pilasters for columns, a lintel and the blocks of the bracket arms, while each eave is only courses of brick corbelled out one over another and stepped back again. ' +
    'The result is plain, massive and dateable at a glance: no curves and no timber at all, crowned by a simple finial.',
  materials: ['brick, laid in clay mortar', 'brick platform', 'iron and bronze finial'],
  modelledOn:
    'Generic, after the Big Wild Goose Pagoda (rebuilt in brick 701 to 704) and the Small Wild Goose Pagoda (about 707 to 709) at Xi\'an, far to the north-west. No Tang pagoda survives in Jiangnan, where later rebuildings have replaced them all.',
  lookFor: [
    { label: 'Corbelled brick eaves', note: 'Courses of brick stepping out one over another to make each eave, then stepping back in for the storey above.', at: face(4, W[2], 0)(0, LEVELS[2].yW + EAVE_H * 0.4, 0.7) },
    { label: 'Pilasters drawn in brick', note: 'Flat brick strips standing for the columns of a timber tower, with a lintel and bracket blocks over them.', at: face(4, W[0], 0)(bays([2.2, 2.2, 2.2, 2.2, 2.2])[2], LEVELS[0].y0 + 2.5, 0.12) },
    { label: 'Arched openings', note: 'A small round-headed opening in the middle of every face lights the stair inside.', at: face(4, W[3], 0)(0, LEVELS[3].y0 + 1.2, 0.1) },
    { label: 'Square plan', note: 'Like the timber pagodas before it, the Tang brick pagoda is usually square; octagonal pagodas become the rule later.', at: face(4, W[5], 1)(0, LEVELS[5].y0 + 1.5, 0.1) },
  ],
  influences: ['stupa'],
  build(b) {
    const brick = b.pick([mix(P.rammedEarth, P.greyBrick, 0.4), mix(P.rammedEarth, P.greyBrick, 0.5)]);
    const trim = tint(brick, 0.1);
    const shade = tint(brick, -0.05);
    const dark = P.lacquerBlack;

    // ---- a brick platform with a flight up the front
    b.terrace(16, 16, PLAT, shade, { stairs: [{ side: '+z', w: 3.4 }] });

    for (let i = 0; i < W.length; i++) {
      const w = W[i];
      const { y0, yW } = LEVELS[i];
      const wn = i < W.length - 1 ? W[i + 1] : w * 0.86;
      // the wall, and the corbelled eave over it (out three courses, a slab, back three courses)
      polyLathe(b, 4, [[w, y0], [w, yW]], brick);
      polyLathe(b, 4, [
        [w, yW], [w + 0.34, yW], [w + 0.34, yW + C], [w + 0.7, yW + C], [w + 0.7, yW + 2 * C], [w + 1.06, yW + 2 * C],
        [w + 1.06, yW + 3.2 * C], [w + 0.7, yW + 3.2 * C], [w + 0.7, yW + 4.4 * C], [(w + wn) / 2 + 0.25, yW + 4.4 * C],
        [(w + wn) / 2 + 0.25, yW + 5.7 * C], [wn, yW + 5.7 * C], [wn, yW + EAVE_H],
      ], trim);
      // pilasters, a lintel band and bracket blocks drawn on every face, an arched opening in the middle
      const n = i < 3 ? 5 : 3;
      const xs = bays(new Array(n).fill(w / n));
      const pil = new Tri();
      const door = new Tri();
      for (let k = 0; k < 4; k++) {
        const f = face(4, w, k);
        for (const x of xs) {
          const x0 = Math.max(-w / 2, x - 0.18);
          const x1 = Math.min(w / 2, x + 0.18);
          block(pil, f, x0, x1, y0, yW - 0.5, 0, 0.08, false);
          if (Math.abs(x) < w / 2 - 0.1) block(pil, f, x - 0.3, x + 0.3, yW - 0.5, yW - 0.25, 0, 0.16, true);
        }
        block(pil, f, -w / 2, w / 2, yW - 0.25, yW, 0, 0.1, true);
        const ow = Math.min(1.3, w * 0.13);
        archFlat(door, f, 0, y0 + (i === 0 ? 0 : 0.5), ow + 0.3, Math.min(2.8, H[i] * 0.6) + 0.15, 0.02, 4);
        archFlat(door, f, 0, y0 + (i === 0 ? 0 : 0.5), ow, Math.min(2.8, H[i] * 0.6), 0.04, 4);
      }
      pil.put(b, trim);
      door.put(b, dark);
    }

    // ---- the top: a low brick cap and a plain finial
    const wt = W[W.length - 1] * 0.86;
    polyLathe(b, 4, [[wt, TOP], [wt * 0.55, TOP + 0.9], [0.9, TOP + 1.3], [0.02, TOP + 1.35]], trim);
    b.lathe([[0.75, 0], [0.9, 0.35], [0.6, 0.75], [0.25, 0.9], [0.15, 1.2], [0.15, 1.2]], shade, { at: [0, TOP + 1.2, 0], segs: 8 });
    b.cyl(0.08, 3.2, P.iron, { at: [0, TOP + 2.2, 0], segs: 5 });
    for (let k = 0; k < 3; k++) b.cyl(0.4 - k * 0.07, 0.08, P.bronze, { at: [0, TOP + 2.8 + k * 0.6, 0], segs: 8 });
    b.sphere(0.25, P.bronze, { at: [0, TOP + 5.1, 0], segs: 6 });
    b.collider(16, 16);
  },
};
