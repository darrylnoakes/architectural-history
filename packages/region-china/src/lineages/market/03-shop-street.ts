import { P, mix, tint, type Builder, type BuildingDef } from '@ah/kit';
import { CANAL, PLOT, banner, basket, boat, canalStrip, jar, lantern, strokes } from './shared';

/*
 * A Song street of open shops, rebuilt after the Jin sack of 1130: a row of two-storey shop-houses
 * opening straight onto the street, awnings on poles, cloth banners, a signboard on a post, tables
 * out front; behind each a skywell and a single-storey hall, and at the back the canal.
 */

const ZF = 8.2; // the street front
const ZB = 2.0; // back of the front range
const ZR = -4.6; // back wall of the rear hall

/** Widths of the shop-houses across the plot, varied with the seed but always filling it. */
function unitWidths(b: Builder): number[] {
  if (b.variant === 0) return [6.0, 7.0, 6.2, 6.6];
  const n = b.pick([3, 4, 4]);
  const raw = Array.from({ length: n }, () => b.range(0.85, 1.15));
  const sum = raw.reduce((a, c) => a + c, 0);
  return raw.map((r) => (r / sum) * (PLOT.W - 0.2));
}

export const shopStreet: BuildingDef = {
  id: 'shop-street',
  name: 'Street of open shops',
  style: 'Southern Song',
  date: 'c. 1135',
  summary:
    'In the Song the walled market wards broke open: shops spread along every street, opened straight onto it and traded from morning into the night. ' +
    'After the Jin army burnt the city in 1130 the streets were rebuilt as rows of narrow two-storey shop-houses, the shop below with its front open to the street, the family upstairs and in a hall behind a small skywell, and the back of the plot on a canal for goods coming by boat. ' +
    'Awnings of matting on poles, cloth banners and signboards crowd the street. The Pingjiang map of 1229 shows the rebuilt city’s grid of streets and canals; the shopfronts follow the Qingming scroll, which shows Kaifeng, the Northern Song capital, in the early twelfth century.',
  materials: ['China fir', 'lime plaster', 'grey tile', 'reed matting', 'Wukang stone'],
  lookFor: [
    { label: 'Open shopfront', note: 'The whole ground floor of the front opens onto the street; at night it is closed with boards.', at: [0, 1.6, ZF + 0.1] },
    { label: 'Awning on poles', note: 'Mats on bamboo poles shade the counter and the tables set out in the street.', at: [-9.9, 2.6, ZF + 1.4] },
    { label: 'Signboard on a post', note: 'A tall board standing at the street edge, as in the Qingming scroll, with the shop’s name in strokes of ink.', at: [-0.7, 2.4, ZF + 2.6] },
    { label: 'Cloth banner', note: 'Long banners hung from poles called out the shop and its trade to people coming along the street.', at: [0.6, 3.6, ZF + 1.1] },
    { label: 'Canal steps', note: 'Steps down to the water at the back: goods came and went by boat.', at: [-4, -0.5, CANAL.face - 0.6] },
  ],
  modelledOn:
    'The Pingjiang map of Suzhou (engraved 1229) for the streets with canals behind; the shopfronts, awnings and signboards from the Qingming scroll (Kaifeng, early twelfth century, not Jiangnan). A typical row, not a particular street',
  influences: ['pingjiang-map'],
  build(b) {
    const stepX = b.variant === 0 ? -4 : b.range(-8, 8);
    canalStrip(b, P.wukangStone, stepX);

    const tile = P.greyTile;
    const plaster = b.pick([P.whitewash, P.whitewashAged]);
    const widths = unitWidths(b);
    let x0 = -PLOT.W / 2 + 0.1;
    widths.forEach((w, i) => {
      const x1 = x0 + w;
      const xc = (x0 + x1) / 2;
      const wood = b.pick([P.tungOilWood, tint(P.tungOilWood, -0.05), mix(P.tungOilWood, P.lacquerBrown, 0.4)]);
      const eave = b.range(5.4, 6.0);
      const gF = 3.0; // the shop floor's ceiling
      const D = ZF - ZB;
      const zc = (ZF + ZB) / 2;

      // ---- party walls and the front range
      for (const x of [x0 + 0.12, x1 - 0.12]) b.box(0.24, eave, D, plaster, { at: [x, 0, zc] });
      b.box(w - 0.48, 0.15, D, tint(P.qingLimestone, 0.05), { at: [xc, 0, zc] });
      b.box(w - 0.48, eave, 0.2, plaster, { at: [xc, 0, ZB + 0.1] });
      b.box(w - 0.48, 0.18, D - 0.2, tint(wood, -0.15), { at: [xc, gF, zc + 0.1] });
      // the open front: posts, a head beam, and the upper storey of boards and lattice
      const nb = Math.max(2, Math.round(w / 2.6));
      for (let k = 0; k <= nb; k++) b.box(0.2, gF, 0.2, wood, { at: [x0 + 0.24 + ((w - 0.48) * k) / nb, 0.15, ZF - 0.1] });
      b.box(w - 0.24, 0.3, 0.26, wood, { at: [xc, gF - 0.15, ZF - 0.1] });
      b.box(w - 0.48, eave - gF - 0.15, 0.14, tint(wood, 0.06), { at: [xc, gF + 0.15, ZF - 0.12] });
      for (let k = 0; k < nb; k++) {
        const lx = x0 + 0.24 + ((w - 0.48) * (k + 0.5)) / nb;
        b.lattice(Math.min(1.6, (w - 0.48) / nb - 0.5), 1.3, wood, { at: [lx, gF + 0.85, ZF - 0.05], facing: '+z', pattern: 'grid', cells: [5, 4] });
      }
      b.curvedRoof(w - 0.3, D, 2.0, tile, {
        at: [xc, eave, zc],
        form: 'xuanshan',
        ridge: 'x',
        overhang: 0.8,
        verge: 0.12,
        sag: 0.3,
        upturn: 0.25,
        sweep: 0.5,
        ridgeEnds: 'none',
        ridgeColor: P.greyTileLight,
        wall: plaster,
        segs: 3,
      });

      // ---- the shop: a counter across the front, shelves of goods behind it
      const trade = b.pick(['cloth', 'pots', 'grain', 'tea'] as const);
      b.box(w - 1.6, 0.9, 0.5, tint(wood, 0.08), { at: [xc - 0.4, 0.15, ZF - 0.9] });
      b.loose(() => { b.box(w - 0.8, 1.9, 0.4, tint(wood, -0.08), { at: [xc, 0.15, ZB + 0.45] }); });
      b.loose(() => {
        for (let k = 0; k < 3; k++) {
          b.box(w - 1.0, 0.16, 0.32, trade === 'cloth' ? b.pick([P.doorBlue, P.cream, P.doorRed, P.ochreWash]) : trade === 'grain' ? P.sand : tint(wood, 0.12), { at: [xc, 0.5 + k * 0.5, ZB + 0.5] });
        }
      });
      // ---- out in the street: an awning, a table of goods, a banner or a signboard
      b.loose(() => {
        if (i === 0 || b.chance(0.7)) {
          const ad = 2.0;
          const mat = b.pick([P.reed, tint(P.reed, -0.06), P.bamboo]);
          const aw = w - 1.0;
          b.box(aw, 0.05, ad + 0.1, mat, { at: [xc, gF - 0.55 - 0.2, ZF + ad / 2], rot: [0.2, 0, 0] });
          for (const s of [-1, 1]) b.cyl(0.04, gF - 0.95, P.bamboo, { at: [xc + (s * aw) / 2 - s * 0.1, 0, ZF + ad - 0.05], segs: 5 });
        }
      });
      b.loose(() => { b.box(1.4, 0.75, 0.7, tint(wood, 0.1), { at: [xc + b.range(-0.6, 0.6), 0, ZF + 1.2] }); });
      b.loose(() => {
        for (let k = 0; k < 3; k++) {
          const gx = xc - 0.45 + k * 0.45;
          if (trade === 'pots') jar(b, [gx, 0.75, ZF + 1.2], 0.4, b.pick([P.terracotta, P.cream, P.glazeGreen]));
          else basket(b, [gx, 0.75, ZF + 1.2], trade === 'tea' ? P.leafDark : trade === 'grain' ? P.sand : P.leaf, 0.18);
        }
      });
      if (i % 2 === 0) banner(b, b.pick([P.cream, P.doorBlue, tint(P.doorRed, 0.1)]), P.lacquerBlack, [x0 + 0.5, gF + 1.6, ZF], 2.0);
      else {
        b.loose(() => {
          // the standing signboard on its post at the street edge
          const sx = x1 - 0.8;
          b.box(0.14, 1.0, 0.14, P.lacquerBlack, { at: [sx, 0, ZF + 2.4] });
          b.box(0.7, 2.0, 0.12, P.lacquerBlack, { at: [sx, 1.0, ZF + 2.4] });
          b.box(0.56, 1.84, 0.04, b.pick([P.cream, P.whitewash]), { at: [sx, 1.08, ZF + 2.48], jitter: false });
          strokes(b, 0.45, 1.6, P.lacquerBlack, { at: [sx, 1.18, ZF + 2.5], n: 3, vertical: true });
        });
      }
      if (trade === 'tea' || i === 1) for (const s of [-1, 1]) lantern(b, [xc + s * (w / 2 - 0.9), gF - 0.1, ZF + 0.25], P.windowLit, s > 0);

      // ---- the skywell and the rear hall, single storey, with the back door to the canal path
      const rd = -ZR;
      for (const x of [x0 + 0.12, x1 - 0.12]) b.box(0.24, 3.4, ZB - ZR, plaster, { at: [x, 0, (ZB + ZR) / 2] });
      b.box(w - 0.48, 0.12, ZB - 0.2, tint(P.qingLimestone, 0.08), { at: [xc, 0, ZB / 2 - 0.1] });
      jar(b, [xc + b.range(-1, 1), 0.12, 1.0], 1.0, P.greyBrickDark);
      b.box(w - 0.48, 3.0, rd, plaster, { at: [xc, 0, ZR / 2] });
      for (const z of [0, ZR]) b.box(w - 0.4, 0.22, 0.24, wood, { at: [xc, 2.8, z] });
      b.lattice(Math.min(2.4, w - 1.6), 1.9, wood, { at: [xc, 0.4, 0], facing: '+z', pattern: 'grid', lower: 0.35, cells: [6, 6] });
      b.panel(1.0, 2.0, tint(wood, -0.1), { at: [xc + (i % 2 ? 1 : -1) * 0.8, 0, ZR], facing: '-z' });
      b.panel(0.8, 0.6, P.windowDark, { at: [xc - (i % 2 ? 1 : -1) * 1.2, 1.5, ZR], facing: '-z' });
      b.curvedRoof(w - 0.3, rd, 1.5, tile, {
        at: [xc, 3.0, ZR / 2],
        form: 'xuanshan',
        ridge: 'x',
        overhang: 0.6,
        verge: 0.12,
        sag: 0.3,
        upturn: 0.2,
        ridgeEnds: 'none',
        ridgeColor: P.greyTileLight,
        wall: plaster,
        segs: 3,
      });
      x0 = x1;
    });

    // ---- the canal behind: a covered boat tied up by the steps
    boat(b, [stepX + (stepX > 0 ? -4.5 : 4.5), CANAL.water, CANAL.face - 1.6], 0, true);
    b.collider(PLOT.W, ZF - ZR, { at: [0, 0, (ZF + ZR) / 2] });
  },
};
