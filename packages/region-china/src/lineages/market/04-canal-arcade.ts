import { P, mix, tint, type Builder, type BuildingDef } from '@ah/kit';
import { CANAL, PLOT, basket, boat, canalStrip, hangingSign, jar, lantern, plaque, shutterBoards } from './shared';

/*
 * Ming shop-houses along a canal: a row built as one, under continuous roofs closed by stepped fire
 * gables at the ends of the plot. Shutter boards across the whole front on the street, living rooms
 * above, a skywell, a rear range, and along the water a covered walk (langpeng) under a lean-to roof
 * on posts, with benches and steps down to the boats.
 */

const ZF = 8.6; // the street front
const Z1 = 2.6; // back of the front range
const Z2 = 0.6; // front of the rear range (the skywell is between)
const ZR = -4.6; // the back wall, on the covered walk
const W = PLOT.W - 0.3; // the row between the fire gables

function unitWidths(b: Builder): number[] {
  if (b.variant === 0) return [6.2, 6.6, 6.3, 6.6];
  const n = b.pick([3, 4, 4, 5]);
  const raw = Array.from({ length: n }, () => b.range(0.85, 1.15));
  const sum = raw.reduce((a, c) => a + c, 0);
  return raw.map((r) => (r / sum) * W);
}

export const canalArcade: BuildingDef = {
  id: 'canal-arcade',
  name: 'Shop-houses with a covered canal walk',
  style: 'Ming, Jiangnan water town',
  date: 'c. 1520',
  summary:
    'By the Ming the canal towns of Jiangnan lived by the silk, cotton and rice trade, and their shops lined both the streets and the water. ' +
    'This row was built as one: a shop on the ground floor of each house, opened every morning by lifting out the shutter boards across the whole front, the family’s rooms above, a skywell, and a rear range facing the canal. ' +
    'Along the water runs a covered walk (langpeng) under a lean-to roof on posts, so that customers and porters could go from boat to shop dry in the rain. ' +
    'Stepped fire gables close the row at each end: the white walls, dark tiles and dark timber are the look the Jiangnan town kept until the twentieth century.',
  materials: ['China fir', 'grey brick, whitewashed', 'small grey tiles', 'grey limestone', 'oyster-shell panes'],
  lookFor: [
    { label: 'Shutter boards', note: 'Numbered boards slotted between a sill and a head beam close the whole shopfront at night and are lifted out in the morning.', at: [-9.8, 1.6, ZF + 0.15] },
    { label: 'Covered walk (langpeng)', note: 'A lean-to roof on posts along the canal, with benches between the posts: a public walk sheltered from rain and sun.', at: [6.0, 2.9, ZR - 2.0] },
    { label: 'Steps to the boats', note: 'Stone steps down the canal wall to the water, for loading boats and for washing.', at: [5.0, -0.5, CANAL.face - 0.6] },
    { label: 'Horse-head fire gable', note: 'The stepped end walls rise above the roofs to stop a fire spreading along the street.', at: [PLOT.W / 2 - 0.1, 7.6, 5.6] },
    { label: 'Shop sign', note: 'Signboards hung edge-on to the street so they could be seen from along it; the strokes stand for the shop’s name.', at: [-6.5, 4.4, ZF + 0.6] },
  ],
  modelledOn:
    'The covered canal walks of the water towns of Xitang (Jiashan) and Nanxun (Huzhou); the walks that stand there now are mostly of the Qing and later, rebuilt many times. A typical row, not a particular one',
  build(b) {
    const stepX = b.variant === 0 ? 5 : b.range(-8, 8);
    canalStrip(b, P.qingLimestone, stepX);

    const wood = b.pick([P.lacquerBrown, mix(P.lacquerBrown, P.tungOilWood, 0.3)]);
    const plaster = b.pick([P.whitewash, P.whitewashAged]);
    const tile = P.greyTile;
    const eave = b.variant === 0 ? 6.0 : b.range(5.7, 6.2);
    const rearEave = eave - 0.3;
    const gF = 3.2;
    const FD = ZF - Z1;
    const RD = Z2 - ZR;
    const fc = (ZF + Z1) / 2;
    const rc = (Z2 + ZR) / 2;

    // ---- the two ranges: end walls, floors, roofs closed by fire gables
    for (const s of [-1, 1]) {
      b.box(0.3, eave, FD, plaster, { at: [s * (W / 2 - 0.15), 0, fc] });
      b.box(0.3, rearEave, RD, plaster, { at: [s * (W / 2 - 0.15), 0, rc] });
      b.box(0.3, 3.6, Z1 - Z2, plaster, { at: [s * (W / 2 - 0.15), 0, (Z1 + Z2) / 2] });
    }
    b.box(W - 0.6, 0.15, FD, tint(P.qingLimestone, 0.06), { at: [0, 0, fc] });
    b.box(W - 0.6, 0.2, FD - 0.2, tint(wood, -0.12), { at: [0, gF, fc] });
    b.box(W - 0.6, eave, 0.24, plaster, { at: [0, 0, Z1 + 0.12] });
    b.box(W - 0.6, 0.2, RD - 0.2, tint(wood, -0.12), { at: [0, gF - 0.2, rc] });
    b.box(W - 0.6, rearEave, 0.24, plaster, { at: [0, 0, Z2 - 0.12] });
    const roof = { form: 'yingshan' as const, ridge: 'x' as const, overhang: 0.7, sag: 0.38, upturn: 0.12, ridgeEnds: 'none' as const, ridgeColor: P.greyTileLight, wall: plaster, segs: 3 };
    b.curvedRoof(W, FD, 2.1, tile, { at: [0, eave, fc], ...roof });
    b.curvedRoof(W, RD, 1.9, tile, { at: [0, rearEave, rc], ...roof });
    for (const s of [-1, 1]) {
      const f = s > 0 ? '+x' : '-x';
      b.stepGable(FD, eave, eave + 2.1, plaster, { at: [s * (W / 2 - 0.15 + 0.03), 0, fc], facing: f, steps: 3, sag: 0.38 });
      b.stepGable(RD, rearEave, rearEave + 1.9, plaster, { at: [s * (W / 2 - 0.15 + 0.03), 0, rc], facing: f, steps: 3, sag: 0.38 });
    }

    // ---- the street front, unit by unit: posts, shutter boards (some taken down), a pent eave, lattice above
    const widths = unitWidths(b);
    let x0 = -W / 2 + 0.3;
    const scale = (W - 0.6) / widths.reduce((a, c) => a + c, 0);
    widths.forEach((w0, i) => {
      const w = w0 * scale;
      const x1 = x0 + w;
      const xc = (x0 + x1) / 2;
      b.box(0.24, eave - 0.1, 0.24, wood, { at: [x0 + 0.12, 0, ZF - 0.12] });
      if (i === widths.length - 1) b.box(0.24, eave - 0.1, 0.24, wood, { at: [x1 - 0.12, 0, ZF - 0.12] });
      b.box(w, 0.28, 0.24, wood, { at: [xc, gF - 0.1, ZF - 0.12] });
      // the party walls between the houses, through the front range and the skywell
      if (i > 0) {
        b.box(0.2, eave - 0.2, FD - 0.3, plaster, { at: [x0, 0, fc - 0.1] });
        b.box(0.2, 3.4, Z1 - Z2, plaster, { at: [x0, 0, (Z1 + Z2) / 2] });
        b.box(0.2, rearEave - 0.2, RD - 0.3, plaster, { at: [x0, 0, rc] });
      }
      const open = b.variant === 0 ? i !== 0 && i !== 3 : b.chance(0.55);
      if (!open) shutterBoards(b, w - 0.3, gF - 0.25, tint(wood, 0.12), [xc, 0.15, ZF - 0.2]);
      else {
        // open for business: a counter, goods behind, the boards stacked against the post
        b.box(w - 0.3, gF - 0.25, 0.1, tint(wood, -0.2), { at: [xc, 0.15, ZF - 3.0] });
        b.box(w - 1.6, 0.9, 0.55, tint(wood, 0.1), { at: [xc + 0.3, 0.15, ZF - 0.9] });
        b.loose(() => { for (let k = 0; k < 3; k++) b.box(w - 1.0, 0.14, 0.35, b.pick([P.doorBlue, P.cream, P.sand, P.ochreWash, P.leafDark]), { at: [xc, 0.6 + k * 0.55, ZF - 2.8] }); });
        b.loose(() => { b.box(0.5, gF - 0.5, 0.12, tint(wood, 0.12), { at: [x0 + 0.5, 0.15, ZF - 0.5], rot: [0.06, 0, 0] }); });
        basket(b, [xc - 0.6, 1.05, ZF - 0.9], b.pick([P.crop, P.leaf, P.sand]), 0.22);
        jar(b, [x1 - 0.6, 0, ZF + 0.5], 0.8, P.greyBrickDark);
      }
      // upstairs: a boarded front with two shell-paned lattice windows
      b.box(w - 0.24, eave - gF - 0.25, 0.12, tint(wood, 0.04), { at: [xc, gF + 0.18, ZF - 0.14] });
      for (const s of [-1, 1]) b.lattice(Math.min(1.5, w / 2 - 0.9), 1.25, wood, { at: [xc + s * w * 0.24, gF + 0.95, ZF - 0.08], facing: '+z', pattern: 'grid', cells: [5, 4], backing: P.shellWindow });
      // signs
      if (i % 2 === 1) hangingSign(b, 0.55, 1.6, b.pick([P.cream, P.lacquerBlack]), i === 1 ? P.lacquerBlack : P.gold, [x0 + 0.12, gF + 2.2, ZF + 0.0]);
      if (i === 2) plaque(b, 1.3, 0.5, P.lacquerBlack, P.gold, { at: [xc, gF + 1.25, ZF - 0.08], n: 3 });
      // the rear range opens onto the covered walk: board doors, windows above
      b.box(w - 0.4, 2.4, 0.08, tint(wood, 0.1), { at: [xc, 0.1, ZR - 0.02] });
      b.panel(1.2, 2.2, tint(wood, -0.15), { at: [xc + (i % 2 ? 0.7 : -0.7), 0.1, ZR - 0.06], facing: '-z' });
      b.lattice(Math.min(1.8, w - 2.4), 1.1, wood, { at: [xc, gF + 0.7, ZR], facing: '-z', pattern: 'grid', cells: [6, 4], backing: P.paperWindow });
      x0 = x1;
    });
    // the pent eave over the shopfronts, between the storeys
    b.eaveSkirt(W - 0.6, FD, 0.9, 0.35, tile, { at: [0, gF + 0.3, fc], only: ['+z'], sag: 0.3, upturn: 0, ridgeColor: P.greyTileLight, segs: 2 });
    // the back wall of the rear range, above the doors
    b.box(W - 0.6, rearEave - 2.5, 0.2, plaster, { at: [0, 2.5, ZR + 0.1] });
    b.box(W - 0.6, 0.12, 0.26, wood, { at: [0, 2.5, ZR + 0.05] });

    // ---- the skywells: paving, a water jar, a pot of plants
    b.box(W - 0.6, 0.08, Z1 - Z2, tint(P.qingLimestone, 0.1), { at: [0, 0, (Z1 + Z2) / 2] });
    jar(b, [-3, 0.08, 1.6], 1.1, P.greyBrickDark);

    // ---- the covered walk along the canal: a lean-to roof on posts, benches between them
    const walkD = 2.55;
    const pz = ZR - walkD + 0.2;
    const postH = 2.65;
    b.eaveSkirt(W, 2 * -ZR, walkD, 0.65, tile, { at: [0, postH + 0.05, 0], only: ['-z'], sag: 0.25, upturn: 0, ridgeColor: P.greyTileLight, segs: 2 });
    const nPosts = 8;
    for (let k = 0; k <= nPosts; k++) {
      const x = -W / 2 + 0.2 + ((W - 0.4) * k) / nPosts;
      b.box(0.18, postH, 0.18, wood, { at: [x, 0.05, pz] });
    }
    b.box(W, 0.22, 0.2, wood, { at: [0, postH - 0.15, pz] });
    for (let k = 0; k < nPosts; k++) {
      const xa = -W / 2 + 0.2 + ((W - 0.4) * k) / nPosts;
      const xb = -W / 2 + 0.2 + ((W - 0.4) * (k + 1)) / nPosts;
      if (stepX > xa - 1.8 && stepX < xb + 1.8) continue; // open to the steps
      b.box(xb - xa - 0.2, 0.08, 0.4, tint(wood, 0.08), { at: [(xa + xb) / 2, 0.45, pz + 0.05] });
      b.box(xb - xa - 0.2, 0.4, 0.06, tint(wood, 0.08), { at: [(xa + xb) / 2, 0.5, pz - 0.12], rot: [-0.3, 0, 0] });
      b.box(0.08, 0.45, 0.35, tint(wood, -0.05), { at: [(xa + xb) / 2, 0.05, pz + 0.05] });
    }
    lantern(b, [-W / 4, postH - 0.15, pz + 0.2]);
    lantern(b, [W / 4 + 1.2, postH - 0.15, pz + 0.2], P.windowLit, false);

    // ---- boats at the steps
    boat(b, [stepX + (stepX > 0 ? -4.3 : 4.3), CANAL.water, CANAL.face - 1.6], 0, true);
    if (b.chance(0.6)) boat(b, [stepX > 0 ? -8 : 8, CANAL.water, CANAL.face - 2.4], Math.PI, false, tint(P.tungOilWood, 0.05));

    b.collider(W, ZF - ZR, { at: [0, 0, (ZF + ZR) / 2] });
  },
};
