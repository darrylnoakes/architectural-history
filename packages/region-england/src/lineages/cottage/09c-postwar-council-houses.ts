import { P, tint, type BuildingDef } from '@ah/kit';
import { flatWindow, stack } from '../../detail';
import { gardenShed, postWire, washingLine } from './postwar';

const HW = 5.6; // house width
const PW = 1.1; // the passage through the middle of the terrace
const L = HW * 4 + PW;
const D = 7.2;
const ZF = 4.0; // front wall
const ZB = ZF - D; // back wall
const ZC = ZF - D / 2;
const PL = 0.15;
const G = 2.6;
const F = 2.5;
const H = PL + G + F;
const RISE = (D / 2) * Math.tan((30 * Math.PI) / 180);

/** Centre of house i (0..3): two each side of the passage. */
const hx = (i: number) => -L / 2 + HW * (i + 0.5) + (i >= 2 ? PW : 0);

export const postwarCouncilHouses: BuildingDef = {
  id: 'postwar-council-houses',
  name: 'Post-war council houses',
  style: 'Post-war council housing (new town manner)',
  date: 'c. 1949',
  summary:
    'After 1945 the Labour government made the councils the main builders of new homes, and Aneurin Bevan, the minister in charge of housing, insisted they be good ones; his Housing Act of 1949 dropped the old rule that council houses were for the "working classes" alone. ' +
    'They were built to the Dudley Report of 1944, bigger than the cottages of the 1920s, about 900 square feet for a family house, with a bathroom upstairs and a kitchen to eat in. ' +
    'Timber was scarce and rationed, so the windows are steel and the door hoods concrete, in the plain brick and low roofs of the new towns such as Stevenage and Harlow. ' +
    'From 1951 rooms were cut down for the smaller "People\'s House", and under Harold Macmillan the target of 300,000 new homes a year was reached in 1953.',
  materials: ['stock brick', 'concrete interlocking tiles', 'steel windows', 'precast concrete'],
  lookFor: [
    { label: 'Low gabled roof', note: 'A shallow roof of concrete tiles with plain gable ends: none of the steep hips and gables of the cottages of the 1920s.', at: [-7.5, H + RISE * 0.6, ZC + 1.6] },
    { label: 'Steel windows', note: 'Wide metal windows with slim bars, made in standard sizes when timber was rationed.', at: [hx(1) + 0.7, PL + 1.5, ZF + 0.1] },
    { label: 'Concrete door canopy', note: 'A flat slab of precast concrete over each front door, the plainest kind of porch.', at: [hx(3) + 1.6, PL + 2.45, ZF + 0.6] },
    { label: 'Passage to the gardens', note: 'A tunnel through the middle of the terrace lets the inner houses take bicycles, bins and the coal round to the back.', at: [0, 1.3, ZF + 0.1] },
    { label: 'Shed and washing line', note: 'Each back garden had a shed and a line, and most had a vegetable patch.', at: [hx(2) + 1.6, 2.3, -6.0] },
  ],
  influences: [],
  build(b) {
    const brick = b.pick([P.brickOrange, P.brickRed, tint(P.brickBuff, -0.04), tint(P.brickOrange, -0.05)]);
    const tile = b.pick([P.tileBrown, tint(P.tileBrown, -0.06), tint(P.concreteDark, -0.12), tint(P.tileRed, -0.08)]);
    const steel = b.pick([P.white, P.cream, P.white]);
    const doors = [P.doorGreen, P.doorBlue, P.doorRed, P.doorYellow, P.cream];
    const plinth = tint(brick, -0.1);

    // walls: two ground-floor blocks either side of the passage, one first floor bridging it
    b.sym((s) => {
      const cx = s * (PW / 2 + HW);
      b.box(HW * 2, PL + G, D, brick, { at: [cx, 0, ZC], jitter: false });
      b.box(HW * 2 + 0.06, 0.45, D + 0.06, plinth, { at: [cx, 0, ZC], jitter: false });
    });
    b.box(L, F, D, brick, { at: [0, PL + G, ZC], jitter: false });
    b.box(PW + 0.02, 0.05, D + 0.02, P.paving, { at: [0, 0, ZC] });
    b.box(L + 0.04, 0.12, D + 0.04, tint(brick, -0.05), { at: [0, PL + G - 0.06, ZC] }); // floor band
    b.gable(L, D, RISE, tile, { at: [0, H, ZC], overhang: 0.3, thick: 0.13, wall: brick });
    // stacks on the ridge at the party walls, each serving two houses
    for (const x of [-L / 2 + HW, L / 2 - HW]) stack(b, 0.9, RISE + 0.75, 0.7, brick, { at: [x, H + 0.4, ZC], pots: 2 });

    for (let i = 0; i < 4; i++) {
      const x = hx(i);
      // doors beside the passage for the inner houses, at the far ends for the end houses
      const ds = i === 0 ? -1 : i === 3 ? 1 : i === 1 ? 1 : -1;
      const dx = x + ds * (HW / 2 - 0.95);
      const wx = x - ds * 0.85;
      const door = b.pick(doors);
      b.panel(1.0, 2.1, door, { at: [dx, PL, ZF], facing: '+z', depth: 0.06 });
      // a narrow hall window beside the door, towards the middle of the house
      const side = -ds;
      flatWindow(b, 0.5, 0.9, { at: [dx + side * 0.78, PL + 1.0, ZF], facing: '+z', frame: steel, border: 0.05 });
      b.box(1.9, 0.1, 1.0, P.concreteWhite, { at: [dx + side * 0.25, PL + 2.25, ZF + 0.5] });
      b.box(1.2, PL, 0.5, P.concrete, { at: [dx, 0, ZF + 0.25] });
      // wide living-room window below, two bedroom windows above
      flatWindow(b, 2.5, 1.35, { at: [wx, PL + 0.85, ZF], facing: '+z', frame: steel, bars: [4, 2], border: 0.06 });
      b.box(2.6, 0.08, 0.16, P.concrete, { at: [wx, PL + 0.8, ZF + 0.06] });
      flatWindow(b, 1.9, 1.15, { at: [wx, PL + G + 0.75, ZF], facing: '+z', frame: steel, bars: [3, 2], border: 0.06 });
      flatWindow(b, 0.9, 1.05, { at: [dx, PL + G + 0.85, ZF], facing: '+z', frame: steel, bars: [1, 2], border: 0.06 });
      // back: kitchen window and back door, bathroom and bedroom above
      b.panel(0.85, 2.0, door, { at: [dx, PL, ZB], facing: '-z', depth: 0.06 });
      b.box(1.0, PL, 0.5, P.concrete, { at: [dx, 0, ZB - 0.25] });
      flatWindow(b, 1.5, 1.1, { at: [wx + ds * 0.3, PL + 1.0, ZB], facing: '-z', frame: steel, bars: [3, 1], border: 0.06 });
      flatWindow(b, 1.8, 1.15, { at: [wx, PL + G + 0.75, ZB], facing: '-z', frame: steel, bars: [3, 2], border: 0.06 });
      flatWindow(b, 0.7, 0.8, { at: [dx, PL + G + 1.05, ZB], facing: '-z', frame: steel, bars: [1, 1], border: 0.05 });

      // front garden: lawn, a path, a dwarf wall with concrete coping
      const g0 = x - HW / 2;
      const g1 = x + HW / 2;
      b.box(1.0, 0.04, 7 - ZF - 0.5, P.paving, { at: [dx, 0, (7 + ZF + 0.5) / 2] });
      const wl = dx - 0.55 - g0;
      const wr = g1 - dx - 0.55;
      if (wl > 0.1) b.box(wl, 0.6, 0.25, brick, { at: [g0 + wl / 2, 0, 6.75] });
      if (wr > 0.1) b.box(wr, 0.6, 0.25, brick, { at: [g1 - wr / 2, 0, 6.75] });
      for (const [a, w] of [[g0 + wl / 2, wl], [g1 - wr / 2, wr]]) if (w > 0.1) b.box(w + 0.04, 0.06, 0.32, P.concrete, { at: [a, 0.6, 6.75] });
      if (i === 0 || i === 2) b.box(0.4, 0.7, 7 - ZF - 0.45, P.hedge, { at: [x + HW / 2, 0, (7 + ZF) / 2 - 0.1] });

      // back garden: shed at the end, washing line down the middle, a vegetable patch
      const ss = b.chance(0.5) ? 1 : -1;
      gardenShed(b, [x + ss * 1.6, 0, -6.1], 0, { w: 1.7, d: 1.2, wall: b.pick([P.oakSilver, P.oak, P.doorGreen]), roof: P.asphalt });
      b.collider(1.9, 1.4, { at: [x + ss * 1.6, 0, -6.1] });
      washingLine(b, [x - ss * 1.3, ZB - 0.7], [x - ss * 1.3, -6.2], b.chance(0.5) ? [P.white, P.cream, P.cladBlue] : []);
      if (b.chance(0.7)) {
        for (let r = 0; r < 3; r++) b.box(1.6, 0.22, 0.25, r % 2 ? P.leaf : P.leafDark, { at: [x + ss * 0.2, 0.02, -4.2 - r * 0.5] });
      }
    }
    // fences between the back gardens, either side of the path from the passage, and across the end
    for (const x of [-L / 2, -PW / 2, PW / 2, L / 2, -L / 2 + HW, L / 2 - HW]) postWire(b, [x, ZB], [x, -6.95], { h: 1.1, strands: 3 });
    postWire(b, [-L / 2, -6.95], [L / 2, -6.95], { h: 1.1, strands: 3 });
    b.box(PW, 0.04, ZB + 6.95, P.paving, { at: [0, 0, (ZB - 6.95) / 2] });
    b.box(PW, 0.04, 7 - ZF, P.paving, { at: [0, 0, (7 + ZF) / 2] });
    b.box(L, 0.02, 7 - ZF, P.grass, { at: [0, 0, (7 + ZF) / 2], jitter: false });
    b.box(L, 0.02, ZB + 7, P.grass, { at: [0, 0, (ZB - 7) / 2], jitter: false });
    // the terrace is one block, with the passage open through it
    b.collider(HW * 2, D, { at: [-(PW / 2 + HW), 0, ZC] });
    b.collider(HW * 2, D, { at: [PW / 2 + HW, 0, ZC] });
  },
};
