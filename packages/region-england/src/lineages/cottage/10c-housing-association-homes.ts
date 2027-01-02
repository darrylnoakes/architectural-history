import { P, car, lamp, mix, tint, type BuildingDef } from '@ah/kit';
import { flatWindow } from '../../detail';
import { closeBoard, wheelieBin } from './postwar';

const HW = 4.9; // house width
const L = HW * 4;
const D = 6.0;
const ZF = 1.0; // front wall
const ZB = ZF - D;
const ZC = ZF - D / 2;
const PL = 0.15;
const G = 2.5;
const F = 2.45;
const H = PL + G + F;
const TAN = Math.tan((35 * Math.PI) / 180);
const RISE = (D / 2) * TAN;
const BAY = 0.45; // how far the gabled bays stand forward
const BW = 2.8; // and how wide they are

const hx = (i: number) => -L / 2 + HW * (i + 0.5);
/** Doors are paired at alternate party walls: +1 puts a house's door on its right. */
const DS = [1, -1, 1, -1] as const;
const dxOf = (i: number) => hx(i) + DS[i] * (HW / 2 - 0.8);
const wxOf = (i: number) => hx(i) - DS[i] * 0.75;

export const housingAssociationHomes: BuildingDef = {
  id: 'housing-association-homes',
  name: 'Housing association homes',
  style: 'Developer neo-vernacular (housing association)',
  date: 'c. 1990',
  summary:
    'The Housing Act of 1980 gave council tenants the Right to Buy their homes at a discount, and with their spending held down the councils all but stopped building. ' +
    'The Housing Act of 1988 made housing associations, non-profit landlords that had mostly been small and local, the main builders of new social housing, paid for partly by grant through the Housing Corporation and partly by loans from banks and building societies. ' +
    'To keep within tight cost limits they often bought the standard designs of the firms that built houses for sale: small brick starter homes with plastic windows and no chimneys, since every one had gas central heating. ' +
    'The homes are smaller than those of the 1970s, but from the parking court they look just like the private houses down the road, which was much of the point.',
  materials: ['facing brick', 'concrete interlocking tiles', 'uPVC windows and fascias', 'concrete block paving', 'close-boarded fencing'],
  lookFor: [
    { label: 'Front gables', note: 'Shallow gables over a bay that stands a little forward break up the terrace so it reads as a row of separate homes.', at: [wxOf(0), H + 0.7, ZF + BAY + 0.25] },
    { label: 'Porch canopy on brackets', note: 'A small tiled hood held on two timber brackets keeps the rain off the front door: a cottage touch, cheaply made.', at: [dxOf(1), PL + 2.6, ZF + 0.55] },
    { label: 'White plastic windows', note: 'uPVC casements, fascias and soffits needed no painting, and by the 1990s nearly every new house had them.', at: [wxOf(2), PL + G + 1.0, ZF + 0.1] },
    { label: 'Parking court', note: 'A space for each home in a block-paved court in front, where the cars can be watched from the front windows.', at: [0.5, 1.6, 4.8] },
    { label: 'Close-boarded fences', note: 'Tall fences of overlapping boards round small back gardens, each with a gate to the side path.', at: [hx(2) - HW / 2, 1.9, -6.0] },
  ],
  influences: [],
  build(b) {
    const brick = b.pick([P.brickRed, P.brickOrange, tint(P.brickRed, -0.04), mix(P.brickRed, P.brickBuff, 0.3)]);
    const band = b.pick([P.brickBuff, P.brickYellow, tint(P.brickBuff, -0.05)]);
    const tile = b.pick([P.tileBrown, tint(P.tileBrown, -0.08), tint(P.concreteDark, -0.15), tint(P.tileRed, -0.1)]);
    const upvc = P.white;
    const doors = [P.white, P.doorBlue, P.doorRed, P.doorGreen, P.doorBlack];
    // the gabled bays: on the two end houses, or on the middle pair
    const gabled = b.variant === 0 || b.chance(0.6) ? [0, 3] : [1, 2];

    // ---- the ground: a block-paved parking court and a paved strip along the fronts, gardens behind
    b.box(26, 0.03, 7 + ZF, P.grass, { at: [0, 0, (ZF - 7) / 2], jitter: false });
    b.box(26, 0.04, 7 - ZF, P.paving, { at: [0, 0, (7 + ZF) / 2], jitter: false });
    const court = mix(P.brickRed, P.paving, 0.45);
    b.box(17.5, 0.06, 4.7, court, { at: [0, 0, 4.65], jitter: false });
    for (let i = 0; i <= 7; i++) b.box(0.12, 0.07, 4.7, tint(court, -0.12), { at: [-8.75 + i * 2.5, 0, 4.65], jitter: false });
    // planting at the ends of the court
    b.sym((s) => {
      b.box(4.0, 0.15, 4.2, P.soil, { at: [s * 10.8, 0, 4.6] });
      for (let k = 0; k < 4; k++) b.blob(0.55, b.pick([P.leaf, P.leafDark, P.hedge]), { at: [s * (9.6 + (k % 2) * 1.9), 0.45, 3.4 + Math.floor(k / 2) * 2.1], detail: 0 });
    });
    b.tree(5.5, { at: [-11.2, 0.15, 5.6], kind: 'round', color: P.leaf });

    // ---- the terrace
    b.box(L, H, D, brick, { at: [0, 0, ZC], jitter: false });
    b.box(L + 0.04, 0.22, D + 0.04, band, { at: [0, PL + G - 0.1, ZC], jitter: false });
    b.box(L + 0.04, 0.3, D + 0.04, tint(brick, -0.08), { at: [0, 0, ZC], jitter: false });
    b.gable(L, D, RISE, tile, { at: [0, H, ZC], overhang: 0.3, thick: 0.12, wall: brick });
    const drop = 0.3 * TAN;
    for (const s of [1, -1]) b.box(L + 0.6, 0.2, 0.05, upvc, { at: [0, H - drop - 0.2, ZC + s * (D / 2 + 0.32)] });
    // the verges: white bargeboards on the end gables
    b.sym((s) => b.box(0.05, 0.2, D + 0.6, upvc, { at: [s * (L / 2 + 0.31), H - drop - 0.2, ZC] }));

    for (let i = 0; i < 4; i++) {
      const x = hx(i);
      const dx = dxOf(i);
      const wx = wxOf(i);
      const ds = DS[i];
      const door = b.pick(doors);
      const bay = gabled.includes(i);
      const zw = bay ? ZF + BAY : ZF;
      if (bay) {
        b.box(BW, H, BAY + 0.02, brick, { at: [wx, 0, ZF + BAY / 2 - 0.01], jitter: false });
        b.box(BW + 0.04, 0.22, BAY + 0.04, band, { at: [wx, PL + G - 0.1, ZF + BAY / 2], jitter: false });
        b.box(BW + 0.04, 0.3, BAY + 0.04, tint(brick, -0.08), { at: [wx, 0, ZF + BAY / 2], jitter: false });
        const gd = BAY + 1.7;
        b.gable(BW, gd, (BW / 2) * TAN, tile, { at: [wx, H, ZF + BAY - gd / 2], ridge: 'z', overhang: 0.22, thick: 0.12, wall: brick });
        b.box(BW + 0.44, 0.04, 0.05, upvc, { at: [wx, H - 0.22 * TAN - 0.18, ZF + BAY + 0.24] });
      }
      // front door with a tiled canopy on two timber brackets
      b.panel(0.95, 2.05, door, { at: [dx, PL, ZF], facing: '+z', depth: 0.07 });
      b.panel(0.5, 0.75, P.windowDark, { at: [dx, PL + 1.15, ZF + 0.08], facing: '+z', depth: 0.02 });
      b.gable(1.25, 0.8, 0.32, tile, { at: [dx, PL + 2.35, ZF + 0.4], overhang: 0.05, thick: 0.08, wall: upvc });
      b.sym((k) => b.beam([dx + k * 0.52, PL + 1.75, ZF], [dx + k * 0.52, PL + 2.33, ZF + 0.7], 0.09, 0.09, P.pine));
      b.box(0.42, 0.55, 0.15, upvc, { at: [dx + ds * 0.85, 0.5, ZF + 0.08] }); // meter box
      // windows: a wide casement below, two above, all white plastic
      flatWindow(b, 1.8, 1.25, { at: [wx, PL + 0.85, zw], facing: '+z', frame: upvc, bars: [3, 1], border: 0.08 });
      b.box(1.9, 0.08, 0.12, band, { at: [wx, PL + 0.8, zw + 0.05] });
      flatWindow(b, 1.5, 1.1, { at: [wx, PL + G + 0.7, zw], facing: '+z', frame: upvc, bars: [2, 1], border: 0.08 });
      flatWindow(b, 0.6, 0.95, { at: [dx, PL + G + 0.85, ZF], facing: '+z', frame: upvc, bars: [1, 1], border: 0.07 });
      // the path to the door, and a wheelie bin beside it
      b.box(1.1, 0.05, 0.9, P.paving, { at: [dx, 0, ZF + 0.45] });
      wheelieBin(b, [dx + ds * 1.5, 0, ZF + 0.7], b.chance(0.5) ? 0 : 0.3, b.pick([P.doorGreen, P.black, P.doorGreen]));
      // back: patio door and kitchen window below, two bedroom windows above, a boiler flue
      flatWindow(b, 1.6, 2.05, { at: [x - ds * 0.9, PL, ZB], facing: '-z', frame: upvc, bars: [2, 1], border: 0.08 });
      flatWindow(b, 1.0, 1.0, { at: [x + ds * 1.2, PL + 1.0, ZB], facing: '-z', frame: upvc, bars: [2, 1], border: 0.07 });
      flatWindow(b, 1.3, 1.05, { at: [x - ds * 0.9, PL + G + 0.75, ZB], facing: '-z', frame: upvc, bars: [2, 1], border: 0.07 });
      flatWindow(b, 0.6, 0.8, { at: [x + ds * 1.3, PL + G + 1.0, ZB], facing: '-z', frame: upvc, border: 0.06 });
      b.box(0.18, 0.18, 0.22, P.aluminium, { at: [x + ds * 0.3, PL + G - 0.5, ZB - 0.11] });
      // back garden: a patio of slabs, a rotary dryer, a lawn
      b.box(HW - 0.2, 0.05, 1.0, P.paving, { at: [x, 0, ZB - 0.5] });
      if (b.chance(0.7)) {
        const rx = x + b.range(-1.0, 1.0);
        b.cyl(0.03, 1.7, P.aluminium, { at: [rx, 0, -6.2], segs: 4 });
        b.sym((k) => b.beam([rx - k * 0.9, 1.75, -6.2], [rx + k * 0.9, 1.75, -6.2], 0.03, 0.03, P.aluminium));
        b.beam([rx, 1.75, -6.65], [rx, 1.75, -5.75], 0.03, 0.03, P.aluminium);
      }
    }
    // satellite dish on one house: the 1990s arrives
    if (b.chance(0.6)) {
      const sx = hx(b.pick([0, 1, 2, 3])) + 0.6;
      b.group({ at: [sx, PL + G + 1.9, ZF + 0.08] }, () => b.cyl(0.32, 0.08, P.cladWhite, { rot: [Math.PI / 2 - 0.3, 0, 0], segs: 10 }));
    }

    // ---- fences: between the gardens, across the back, and back from the ends of the terrace with side gates
    for (let i = 1; i < 4; i++) closeBoard(b, [-L / 2 + HW * i, ZB], [-L / 2 + HW * i, -6.95]);
    closeBoard(b, [-12.95, -6.95], [12.95, -6.95]);
    b.sym((s) => {
      closeBoard(b, [s * (L / 2), -6.95], [s * (L / 2), ZB]);
      closeBoard(b, [s * 12.95, -6.95], [s * 12.95, ZB + 1.5]);
      closeBoard(b, [s * (L / 2 + 0.05), ZB + 1.5], [s * 12.95, ZB + 1.5]);
      b.box(12.95 - L / 2, 0.05, ZF - ZB - 1.5, P.paving, { at: [s * (12.95 + L / 2) / 2, 0, (ZF + ZB + 1.5) / 2] });
      b.box(0.9, 1.7, 0.06, tint(P.larch, -0.06), { at: [s * (L / 2 + 1.2), 0.08, ZB + 1.56] });
    });

    // ---- cars nose in to the court, and a lamp at its end
    const colours = [P.cladRed, P.doorBlue, P.aluminium, P.cladGreen, P.doorBlack, P.white];
    const bays = [0, 1, 2, 3, 4, 5, 6];
    const nCars = b.variant === 0 ? 4 : 2 + Math.floor(b.rand() * 3);
    const taken = new Set<number>(b.variant === 0 ? [0, 2, 3, 5] : []);
    while (taken.size < nCars) taken.add(b.pick(bays));
    for (const k of taken) car(b, 'modern', b.pick(colours), [-7.5 + k * 2.5, 0, 4.75], Math.PI);
    lamp(b, 'modern', [11.8, 0, 6.6], -Math.PI / 2);

    b.collider(L, D + 0.5, { at: [0, 0, ZC + 0.25] });
  },
};
