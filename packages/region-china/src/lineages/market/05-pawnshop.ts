import { P, bays, mix, tint, type BuildingDef } from '@ah/kit';
import { CANAL, PLOT, boat, canalStrip, hangingSign, lantern, plaque, strokes } from './shared';

/*
 * A Qing pawnshop beside a silk shop, with a fire lane between them. The pawnshop is a tall blank box
 * of whitewashed brick with small barred windows high up, a high counter behind a screen inside,
 * and a storehouse tower behind like a keep; the silk shop has a lattice front and a hanging sign.
 */

const ZF = 8.6; // the street front
const ZR = -4.6; // the backs, on the canal path
const SIDE = PLOT.W - 0.3; // the frontage of the pair
const WP = 12.4; // the pawnshop's frontage
const LANE = 0.9; // the fire lane (bilong) between them

export const pawnshop: BuildingDef = {
  id: 'pawnshop',
  name: 'Pawnshop and silk shop',
  style: 'Qing, Jiangnan',
  date: 'c. 1760',
  summary:
    'In the Qing the pawnshop (dangpu) was the bank of ordinary people: clothes, furs, jewellery and tools were pledged for a loan and redeemed, or sold if they were not. ' +
    'It looks like a strongroom because it was one: a tall blank box of whitewashed brick with a few small barred windows near the top, a single doorway, a screen inside it to hide the customer from the street, and a counter so high that the clerk looked down on the customer. ' +
    'Pledges were kept in a storehouse tower behind, built against fire and thieves. Beside it a silk shop shows the other face of Qing trade, all lattice and display, with a sign hung out over the street; a narrow fire lane runs between them down to the canal.',
  materials: ['grey brick, whitewashed', 'granite', 'China fir', 'small grey tiles', 'iron bars'],
  lookFor: [
    { label: 'Blank walls', note: 'Eight metres of whitewashed brick with only small barred windows high up: a strongroom for the pledges.', at: [-6.6, 6.6, ZF + 0.1] },
    { label: 'Painted character', note: 'Pawnshops often painted one huge character on the wall so the trade could be seen from far off; here a few abstract strokes stand for it.', at: [-9.6, 4.0, ZF + 0.1] },
    { label: 'High counter and screen', note: 'Inside, a wooden screen hides the customer from the street, and the counter is higher than his head.', at: [-6.6, 2.0, 4.6] },
    { label: 'Storehouse tower', note: 'The pledges were kept in a tower of brick behind the shop, like a keep, its windows closed with iron shutters.', at: [-6.6, 11.0, -2.2] },
    { label: 'Hanging sign and lattice front', note: 'The silk shop next door opens its whole front in lattice leaves and hangs its sign out over the street.', at: [9.1, 4.6, ZF + 0.6] },
  ],
  modelledOn: 'A generic Jiangnan pawnshop and shop of the Qing; no particular building',
  build(b) {
    const side = b.variant === 0 ? -1 : b.pick([-1, 1]);
    const stepX = b.variant === 0 ? 4 : b.range(-8, 8);
    canalStrip(b, P.jinshanGranite, stepX);

    const plaster = b.pick([P.whitewash, P.whitewashAged]);
    const wood = b.pick([P.lacquerBrown, mix(P.lacquerBrown, P.lacquerBlack, 0.3)]);
    const tile = P.greyTile;
    const stone = P.jinshanGranite;

    // ================================================================ the pawnshop
    const px = side * (SIDE / 2 - WP / 2);
    const HZ0 = 0.2; // back wall of the pawn hall
    const HH = 8.0; // its walls
    const hd = ZF - HZ0;
    const hc = (ZF + HZ0) / 2;
    b.group({ at: [px, 0, 0] }, () => {
      // the four walls of the hall, a granite plinth, tiled copings
      b.box(WP, HH, 0.4, plaster, { at: [0, 0, ZF - 0.2] });
      b.box(WP, HH, 0.4, plaster, { at: [0, 0, HZ0 + 0.2] });
      for (const s of [-1, 1]) b.box(0.4, HH, hd - 0.8, plaster, { at: [s * (WP / 2 - 0.2), 0, hc] });
      b.box(WP + 0.04, 0.6, 0.44, stone, { at: [0, 0, ZF - 0.2] });
      b.coping(WP + 0.1, 0.4, tile, { at: [0, HH, ZF - 0.2], ridge: P.greyTileLight });
      b.coping(WP + 0.1, 0.4, tile, { at: [0, HH, HZ0 + 0.2], ridge: P.greyTileLight });
      for (const s of [-1, 1]) b.coping(hd - 0.8, 0.4, tile, { at: [s * (WP / 2 - 0.2), HH, hc], rotY: Math.PI / 2, curl: false });
      // the doorway in a granite frame, the door standing open, a plaque over it and a lantern
      b.panel(2.1, 3.2, stone, { at: [0, 0, ZF], depth: 0.12 });
      b.panel(1.6, 2.8, P.windowDark, { at: [0, 0, ZF], depth: 0.14 });
      b.box(0.08, 2.7, 0.8, P.lacquerBlack, { at: [-0.75, 0, ZF - 0.6], rot: [0, 0.5, 0] });
      plaque(b, 2.6, 0.7, P.lacquerBlack, P.gold, { at: [0, 3.6, ZF], n: 2 });
      lantern(b, [1.6, 3.4, ZF + 0.35]);
      // the painted character: a few great strokes in black on the white wall
      for (let k = 0; k < 3; k++) strokes(b, 2.6, 2.8, P.lacquerBlack, { at: [-3.0, 2.6, ZF + 0.02 + k * 0.005], n: 1, weight: 0.15 });
      // small barred windows high up, front and sides
      for (const x of [-4.2, 0, 4.2]) b.lattice(0.6, 0.75, P.castIron, { at: [x, 6.4, ZF], facing: '+z', pattern: 'bars', cells: [4, 1], backing: P.windowDark, border: 0.08 });
      for (const s of [-1, 1]) b.lattice(0.6, 0.75, P.castIron, { at: [s * WP / 2, 6.4, 3.4], facing: s > 0 ? '+x' : '-x', pattern: 'bars', cells: [4, 1], backing: P.windowDark, border: 0.08 });
      // inside: the floor, the screen behind the door, the high counter with a grille, shelves of pledges
      b.box(WP - 0.8, 0.12, hd - 0.8, tint(P.greyBrick, 0.1), { at: [0, 0, hc] });
      b.box(2.6, 2.6, 0.14, wood, { at: [0, 0.12, ZF - 1.6] });
      b.box(WP - 0.8, 1.9, 0.6, wood, { at: [0, 0.12, 4.6] });
      b.box(WP - 0.8, 0.08, 0.8, tint(wood, 0.1), { at: [0, 2.02, 4.6] });
      for (let k = 0; k <= 14; k++) b.box(0.04, 0.9, 0.04, P.castIron, { at: [-WP / 2 + 0.6 + ((WP - 1.2) * k) / 14, 2.1, 4.4] });
      b.box(WP - 0.8, 0.06, 0.06, P.castIron, { at: [0, 3.0, 4.4] });
      b.box(WP - 0.8, 0.6, 0.4, tint(wood, 0.08), { at: [0, 0.12, 3.6] });
      b.loose(() => { for (let k = 0; k < 4; k++) b.box(WP - 1.4, 0.08, 0.6, wood, { at: [0, 0.6 + k * 0.7, HZ0 + 0.8] }); });
      b.loose(() => { for (let k = 0; k < 3; k++) for (let j = 0; j < 6; j++) b.box(0.7, 0.35, 0.45, b.pick([P.doorBlue, P.cream, P.lacquerBlack, P.sand, P.bronze]), { at: [-4.5 + j * 1.8, 0.7 + k * 0.7, HZ0 + 0.8] }); });
      // the hall's own roof, hidden behind the high walls (left off in the cut-away to show the counter)
      if (!b.cutaway) {
        b.curvedRoof(WP - 0.8, hd - 0.8, 1.7, tile, { at: [0, 5.8, hc], form: 'yingshan', ridge: 'x', overhang: 0.2, sag: 0.35, ridgeEnds: 'none', ridgeColor: P.greyTileLight, wall: plaster, segs: 3 });
      }

      // ---- the storehouse tower behind, three storeys, iron-shuttered windows
      const TW = 7.6;
      const TD = HZ0 - ZR;
      const tc = (HZ0 + ZR) / 2;
      const TH = 11.6;
      b.box(TW, TH, TD, plaster, { at: [0, 0, tc] });
      b.box(TW + 0.04, 0.6, TD + 0.04, stone, { at: [0, 0, tc] });
      for (const y of [4.0, 7.8]) b.box(TW + 0.06, 0.14, TD + 0.06, tint(P.greyBrick, 0.05), { at: [0, y, tc] });
      for (const y of [1.6, 5.2, 9.0]) {
        for (const x of [-1.8, 1.8]) {
          b.panel(0.7, 0.9, P.castIron, { at: [x, y, ZR], facing: '-z', depth: 0.08 });
          if (y > 4) b.panel(0.7, 0.9, P.castIron, { at: [x, y, HZ0], facing: '+z', depth: 0.08 });
        }
        for (const s of [-1, 1]) b.panel(0.7, 0.9, P.castIron, { at: [s * TW / 2, y, tc], facing: s > 0 ? '+x' : '-x', depth: 0.08 });
      }
      b.panel(1.1, 2.2, P.castIron, { at: [0, 0, ZR], facing: '-z', depth: 0.1 });
      b.curvedRoof(TW, TD, 1.9, tile, { at: [0, TH, tc], form: 'yingshan', ridge: 'x', overhang: 0.5, sag: 0.4, upturn: 0.15, ridgeEnds: 'none', ridgeColor: P.greyTileLight, wall: plaster, segs: 3 });
      for (const s of [-1, 1]) b.stepGable(TD, TH, TH + 1.9, plaster, { at: [s * (TW / 2 + 0.03), 0, tc], facing: s > 0 ? '+x' : '-x', steps: 3, sag: 0.4, extend: 0.35 });
      // the yard walls either side of the tower
      for (const s of [-1, 1]) {
        const yw = (WP - TW) / 2;
        b.box(yw, 4.2, 0.3, plaster, { at: [s * (TW / 2 + yw / 2), 0, ZR + 0.15] });
        b.box(0.3, 4.2, TD, plaster, { at: [s * (WP / 2 - 0.15), 0, tc] });
        b.coping(yw, 0.3, tile, { at: [s * (TW / 2 + yw / 2), 4.2, ZR + 0.15], curl: false });
      }
    });

    // ================================================================ the silk shop
    const WS = SIDE - WP - LANE;
    const sx = -side * (SIDE / 2 - WS / 2);
    const xs = bays([WS * 0.3, WS * 0.4, WS * 0.3].map((v) => v - 0.1));
    const SZ1 = 2.8; // back of its front range
    const eave = 6.4;
    const gF = 3.4;
    const fd = ZF - SZ1;
    const fc = (ZF + SZ1) / 2;
    b.group({ at: [sx, 0, 0] }, () => {
      for (const s of [-1, 1]) b.box(0.36, eave, fd, plaster, { at: [s * (WS / 2 - 0.18), 0, fc] });
      b.box(WS - 0.7, eave, 0.24, plaster, { at: [0, 0, SZ1 + 0.12] });
      b.box(WS - 0.7, 0.15, fd, tint(stone, 0.04), { at: [0, 0, fc] });
      b.box(WS - 0.7, 0.2, fd - 0.3, tint(wood, -0.1), { at: [0, gF, fc] });
      // the front frame: columns on the bay lines, beams at the floor and the eave
      for (const x of xs) b.box(0.24, eave, 0.24, wood, { at: [x, 0, ZF - 0.15] });
      b.box(WS - 0.4, 0.3, 0.26, wood, { at: [0, gF - 0.05, ZF - 0.15] });
      b.box(WS - 0.4, 0.3, 0.26, wood, { at: [0, eave - 0.3, ZF - 0.15] });
      // below: lattice leaves in the side bays, the middle bay open to the counter and the bolts of silk
      for (let i = 0; i < 3; i++) {
        const x0 = xs[i];
        const x1 = xs[i + 1];
        const bw = x1 - x0 - 0.24;
        if (i === 1) {
          b.box(bw - 0.6, 0.95, 0.55, tint(wood, 0.1), { at: [(x0 + x1) / 2, 0.15, ZF - 1.2] });
          b.loose(() => { b.box(bw, gF - 0.4, 0.4, tint(wood, -0.15), { at: [(x0 + x1) / 2, 0.15, SZ1 + 0.5] }); });
          b.loose(() => { for (let k = 0; k < 4; k++) for (let j = 0; j < 4; j++) b.box(bw / 4 - 0.1, 0.32, 0.36, b.pick([P.doorRed, P.glazeGreen, P.cream, P.doorBlue, P.ochreWash, P.templeRed]), { at: [(x0 + x1) / 2 - bw / 2 + (bw / 4) * (j + 0.5), 0.5 + k * 0.62, SZ1 + 0.52] }); });
          b.loose(() => { for (let k = 0; k < 3; k++) b.box(0.9, 0.12, 0.4, b.pick([P.doorRed, P.cream, P.glazeGreen]), { at: [(x0 + x1) / 2 - 1 + k, 1.1, ZF - 1.2] }); });
        } else {
          const n = 4;
          for (let k = 0; k < n; k++) b.lattice(bw / n - 0.04, gF - 0.35, wood, { at: [x0 + 0.12 + (bw / n) * (k + 0.5), 0.15, ZF - 0.2], facing: '+z', pattern: 'grid', lower: 0.35, cells: [3, 6] });
        }
        // above: a row of lattice windows over a boarded sill
        b.box(bw, 0.9, 0.1, tint(wood, 0.05), { at: [(x0 + x1) / 2, gF + 0.25, ZF - 0.2] });
        b.lattice(bw - 0.2, eave - gF - 1.55, wood, { at: [(x0 + x1) / 2, gF + 1.15, ZF - 0.22], facing: '+z', pattern: i === 1 ? 'diamond' : 'grid', cells: [Math.round(bw / 0.3), 5], backing: P.shellWindow });
      }
      b.eaveSkirt(WS - 0.7, fd, 0.85, 0.35, tile, { at: [0, gF + 0.3, fc], only: ['+z'], sag: 0.3, upturn: 0, ridgeColor: P.greyTileLight, segs: 2 });
      b.curvedRoof(WS - 0.3, fd, 2.2, tile, { at: [0, eave, fc], form: 'yingshan', ridge: 'x', overhang: 0.7, sag: 0.4, upturn: 0.2, ridgeEnds: 'none', ridgeColor: P.greyTileLight, wall: plaster, segs: 3 });
      for (const s of [-1, 1]) b.stepGable(fd, eave, eave + 2.2, plaster, { at: [s * (WS / 2 - 0.15 + 0.03), 0, fc], facing: s > 0 ? '+x' : '-x', steps: 3, sag: 0.4 });
      // the sign hung out over the street
      hangingSign(b, 0.7, 2.2, P.lacquerBlack, P.gold, [xs[2], eave - 0.4, ZF]);
      // the skywell and the single-storey rear range
      b.box(WS - 0.7, 0.08, SZ1 - 1.2, tint(stone, 0.06), { at: [0, 0, (SZ1 + 1.2) / 2] });
      for (const s of [-1, 1]) b.box(0.36, 3.6, SZ1 - 1.2, plaster, { at: [s * (WS / 2 - 0.18), 0, (SZ1 + 1.2) / 2] });
      const rd = 1.2 - ZR;
      b.box(WS - 0.4, 3.3, rd, plaster, { at: [0, 0, (1.2 + ZR) / 2] });
      for (const x of [-WS / 4, WS / 4]) b.lattice(1.6, 2.2, wood, { at: [x, 0.3, 1.2], facing: '+z', pattern: 'grid', lower: 0.35, cells: [4, 6] });
      b.panel(1.1, 2.1, wood, { at: [-side * 2.0, 0, ZR], facing: '-z' });
      b.panel(0.9, 0.7, P.windowDark, { at: [side * 2.4, 1.5, ZR], facing: '-z' });
      b.curvedRoof(WS - 0.4, rd, 1.6, tile, { at: [0, 3.3, (1.2 + ZR) / 2], form: 'yingshan', ridge: 'x', overhang: 0.5, sag: 0.35, ridgeEnds: 'none', ridgeColor: P.greyTileLight, wall: plaster, segs: 3 });
    });

    // ================================================================ the fire lane, a boat at the steps
    const lx = side * (SIDE / 2 - WP - LANE / 2);
    b.box(LANE + 0.1, 0.06, ZF - ZR, tint(stone, 0.05), { at: [lx, 0, (ZF + ZR) / 2] });
    b.box(LANE, 2.6, 0.2, tint(P.lacquerBlack, 0.05), { at: [lx, 0, ZF - 0.4] });
    boat(b, [stepX + (stepX > 0 ? -4.3 : 4.3), CANAL.water, CANAL.face - 1.6], 0, b.chance(0.7));

    b.collider(WP, ZF - ZR, { at: [px, 0, (ZF + ZR) / 2] });
    b.collider(WS, ZF - ZR, { at: [sx, 0, (ZF + ZR) / 2] });
  },
};
