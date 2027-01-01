import { P, bays, bracketBandHeight, mix, tint, type Builder, type BuildingDef } from '@ah/kit';
import { PLOT, banner, basket, jar } from './shared';

/*
 * A corner of the Tang official market: the market's own wall along the street with its gate, the
 * drum and the gong inside it, and an inner street with a row of shops on each side, each row given
 * to one trade (hang). Low tiled roofs with deep eaves, red-brown timber, white plaster.
 */

const WALL_Z = 9.4; // centre line of the market wall along the street
const ROW_L = 12.48; // length of each shop row along the inner street (4 bays)
const ROW_D = 6.2; // depth of each row
const ROW_X = 3.0; // the rows stand back this far from the middle of the inner street
const ROW_Z = -3.4; // centre of the rows along Z

type Trade = 'cloth' | 'pottery' | 'grain' | 'wine';

/** One shop row in a local frame: along local X, open toward local +Z (the inner street). */
function shopRow(b: Builder, timber: number, plaster: number, tile: number, trade: Trade): void {
  const L = ROW_L;
  const D = ROW_D;
  const base = 0.35;
  const colH = 3.2;
  const xs = bays([3.12, 3.12, 3.12, 3.12]);
  // a low platform faced with brick
  b.terrace(L + 0.8, D + 0.8, base, tint(P.greyBrick, 0.06), { top: tint(P.greyBrick, 0.12) });
  // columns along the front, the back wall plastered between its posts
  b.pillars(xs, [D / 2 - 0.2], 0.17, colH, timber, { at: [0, base, 0], segs: 6 });
  b.box(L, colH, 0.3, plaster, { at: [0, base, -D / 2 + 0.15] });
  for (const x of xs) b.box(0.24, colH, 0.36, timber, { at: [x, base, -D / 2 + 0.15] });
  // cross walls between the shops, and at the two ends
  for (const x of xs) b.box(0.22, colH, D - 0.5, plaster, { at: [x, base, -0.15] });
  // the beams over the front, the plate along the back
  b.box(L + 0.3, 0.32, 0.26, timber, { at: [0, base + colH - 0.32, D / 2 - 0.2] });
  b.box(L + 0.3, 0.32, 0.36, timber, { at: [0, base + colH - 0.32, -D / 2 + 0.15] });
  // windows of plain upright bars in the back wall
  for (let i = 0; i < 4; i++) {
    const x = (xs[i] + xs[i + 1]) / 2;
    b.lattice(1.3, 0.9, timber, { at: [x, base + 1.4, -D / 2], facing: '-z', pattern: 'bars', cells: [7, 1], backing: P.windowDark });
  }
  // the roof: low, gently sagging, the eaves deep, the corners only just lifting
  b.curvedRoof(L, D, 1.45, tile, {
    at: [0, base + colH, 0],
    form: 'xuanshan',
    overhang: 1.5,
    verge: 0.7,
    sag: 0.2,
    upturn: 0.3,
    sweep: 1,
    reach: 0.4,
    ridgeEnds: 'none',
    ridgeColor: P.greyTileLight,
    wall: plaster,
    segs: 3,
  });
  // each shop: a counter of boards across the front, half of them with shutters put up
  for (let i = 0; i < 4; i++) {
    const x = (xs[i] + xs[i + 1]) / 2;
    const w = xs[i + 1] - xs[i] - 0.4;
    b.box(w, 0.85, 0.5, tint(timber, 0.1), { at: [x - 0.3, base, D / 2 - 0.6] });
    const y = base + 0.85;
    b.loose(() => {
      if (trade === 'cloth') {
        for (let k = 0; k < 3; k++) b.box(0.7, 0.18, 0.4, b.pick([P.cream, P.doorRed, P.doorBlue, P.ochreWash, P.leaf]), { at: [x - 1.0 + k * 0.75, y, D / 2 - 0.6] });
        b.box(w - 0.4, 1.4, 0.4, tint(timber, -0.05), { at: [x, base, -D / 2 + 0.5] });
        for (let k = 0; k < 3; k++) b.box(w - 0.6, 0.2, 0.36, b.pick([P.cream, P.doorRed, P.doorBlue, P.ochreWash]), { at: [x, base + 1.45 + k * 0.32, -D / 2 + 0.5] });
      } else if (trade === 'pottery') {
        for (let k = 0; k < 3; k++) jar(b, [x - 0.9 + k * 0.8, y, D / 2 - 0.6], 0.5, b.pick([P.terracotta, P.greyBrick, P.cream, P.glazeGreen]));
        for (let k = 0; k < 3; k++) jar(b, [x - 0.8 + k * 0.9, base, 0.2], 1.0, b.pick([P.terracotta, P.mud]));
      } else if (trade === 'grain') {
        for (let k = 0; k < 3; k++) basket(b, [x - 0.9 + k * 0.8, y, D / 2 - 0.6], b.pick([P.crop, P.sand, P.leafAutumn]), 0.28);
        for (let k = 0; k < 2; k++) b.box(0.6, 0.7, 0.5, P.sand, { at: [x - 0.5 + k * 0.9, base, 0] });
      } else {
        for (let k = 0; k < 4; k++) jar(b, [x - 1.0 + k * 0.6, base, 0.4], 0.9, P.mud);
        b.box(0.6, 0.12, 0.3, P.cream, { at: [x, y, D / 2 - 0.6] });
      }
    });
  }
  if (trade === 'wine') banner(b, P.cream, P.lacquerBlack, [xs[3], base + colH - 0.7, D / 2 - 0.2], 1.6);
}

export const wardMarket: BuildingDef = {
  id: 'ward-market',
  name: 'Ward market',
  style: 'Tang',
  date: 'c. 700',
  summary:
    'Under the Tang a city was a grid of walled wards (fang), and trade was allowed only inside the official markets, themselves walled wards under a market office. ' +
    'Inside, the shops stood in rows along inner streets, each row (hang) given to one trade, cloth here, pottery or grain there. ' +
    'By the Tang regulations the market opened at noon to the beating of a drum and closed before sunset to the striking of a gong, and the gates were shut for the night. ' +
    'The buildings are low, with deep eaves, red-brown timber and white plaster. The type is known from the East and West Markets of Chang’an, excavated and described in texts; nothing of a Tang market survives in Jiangnan.',
  materials: ['timber, painted red-brown', 'lime plaster', 'grey tile', 'rammed earth', 'brick'],
  lookFor: [
    { label: 'Market gate', note: 'The gate of the market ward, under a roof on big bracket sets; it was shut at night like the gates of every ward.', at: [0, 5.6, 9.5] },
    { label: 'Drum and gong', note: 'The drum called the market open at noon and the gong closed it before sunset.', at: [-3.4, 1.8, WALL_Z - 4.0] },
    { label: 'Row of one trade (hang)', note: 'A row of small open shops all selling the same thing; the word hang for a row of shops later came to mean a trade or a firm.', at: [-ROW_X - 1.2, 1.8, 1.2] },
    { label: 'Deep eaves', note: 'A low tiled roof whose eaves reach well out over the counters, the corners only just beginning to lift.', at: [ROW_X + ROW_D + 1.0, 3.6, ROW_Z] },
    { label: 'Straight-barred windows', note: 'Windows of plain upright bars, the usual Tang window.', at: [-ROW_X - ROW_D - 0.1, 2.2, ROW_Z - 1.56] },
  ],
  modelledOn:
    'The East and West Markets of Tang Chang’an (Xi’an), known from excavation and from Tang texts; the buildings follow Tang wall paintings and surviving northern halls. Not a Jiangnan building',
  build(b) {
    const timber = b.pick([mix(P.lacquerRed, P.lacquerBrown, 0.35), mix(P.lacquerRed, P.lacquerBrown, 0.5)]);
    const plaster = P.whitewash;
    const tile = b.pick([P.greyTile, tint(P.greyTile, 0.03)]);
    const earth = tint(P.rammedEarth, 0.04);

    // ---- the ground: beaten earth, the inner street paved with brick down the middle
    b.box(PLOT.W - 0.2, 0.02, 20.4, P.earth, { at: [0, 0, -0.8], jitter: false });
    b.box(4.4, 0.03, 19.6, tint(P.greyBrick, 0.1), { at: [0, 0, -0.4], jitter: false });

    // ---- the market wall along the street, broken by the gate
    const gw = 4.0;
    const wl = (PLOT.W - gw) / 2;
    for (const s of [-1, 1]) {
      const x = s * (gw / 2 + wl / 2);
      b.box(wl, 3.5, 1.0, earth, { at: [x, 0, WALL_Z] });
      b.gable(wl, 1.15, 0.28, tile, { at: [x, 3.5, WALL_Z], overhang: 0.12 });
    }

    // ---- the gate: three bays on columns, big bracket sets, a low hip-and-gable roof with owl-tail ridge ends
    const xs = bays([1.6, gw, 1.6]);
    const GD = 2.6; // depth of the gate between its column lines
    const zs = [WALL_Z - GD, WALL_Z];
    const colH = 3.9;
    b.box(xs[3] - xs[0] + 1.0, 0.25, GD + 1.0, tint(P.greyBrick, 0.08), { at: [0, 0, WALL_Z - GD / 2] });
    b.pillars(xs, zs, 0.22, colH, timber, { at: [0, 0.25, 0], segs: 8 });
    for (const s of [-1, 1]) b.box(1.4, colH - 0.3, GD - 0.4, plaster, { at: [s * (gw / 2 + 0.8), 0.25, WALL_Z - GD / 2] });
    for (const z of zs) b.box(xs[3] - xs[0] + 0.3, 0.32, 0.28, timber, { at: [0, 0.25 + colH - 0.32, z] });
    for (const x of [xs[0], xs[3]]) b.box(0.28, 0.32, GD + 0.3, timber, { at: [x, 0.25 + colH - 0.32, WALL_Z - GD / 2] });
    // the doors, two leaves folded back inside
    for (const s of [-1, 1]) b.box(0.1, 3.1, gw / 2 - 0.1, tint(timber, -0.12), { at: [s * (gw / 2 - 0.2), 0.25, WALL_Z - 0.6 - gw / 4], rot: [0, 0, 0] });
    const bracket = { size: 0.42, tiers: 2, xs, zs: [zs[0], zs[1]], perBay: 1, corners: true };
    const bandY = 0.25 + colH;
    b.bracketBand(xs[3] - xs[0], GD, timber, { at: [0, bandY, WALL_Z - GD / 2], ...bracket });
    const roofY = bandY + bracketBandHeight(bracket);
    b.curvedRoof(xs[3] - xs[0], GD, 1.4, tile, {
      at: [0, roofY, WALL_Z - GD / 2],
      form: 'xieshan',
      overhang: 1.25,
      sag: 0.2,
      upturn: 0.35,
      sweep: 1,
      reach: 0.4,
      ridgeEnds: 'owl',
      ridgeH: 0.32,
      ridgeColor: P.greyTileLight,
      wall: plaster,
      segs: 3,
    });

    // ---- the drum on its stand and the gong on its frame, just inside the gate
    b.loose(() => {
      b.group({ at: [-3.4, 0, WALL_Z - GD - 1.6] }, () => {
        for (const s of [-1, 1]) b.box(0.14, 1.6, 0.14, timber, { at: [s * 0.62, 0, 0] });
        b.box(1.4, 0.12, 0.2, timber, { at: [0, 0.9, 0] });
        b.log(0.6, 0.85, P.lacquerRed, { at: [0, 0.95, 0], segs: 10, axis: 'z' });
        b.log(0.55, 0.9, tint(P.cream, -0.1), { at: [0, 1.0, 0], segs: 10, axis: 'z' });
      });
    });
    b.loose(() => {
      b.group({ at: [3.4, 0, WALL_Z - GD - 1.6] }, () => {
        for (const s of [-1, 1]) b.box(0.12, 2.2, 0.12, timber, { at: [s * 0.6, 0, 0] });
        b.box(1.4, 0.12, 0.14, timber, { at: [0, 2.1, 0] });
        b.cyl(0.45, 0.06, P.bronze, { at: [0, 1.55, 0], rot: [Math.PI / 2, 0, 0], segs: 10 });
      });
    });

    // ---- the two shop rows facing each other across the inner street, each of one trade
    const trades: Trade[] = ['cloth', 'pottery', 'grain', 'wine'];
    const left = b.pick(trades);
    const right = b.pick(trades.filter((t) => t !== left));
    b.group({ at: [-(ROW_X + ROW_D / 2), 0, ROW_Z], rotY: Math.PI / 2 }, () => shopRow(b, timber, plaster, tile, left));
    b.group({ at: [ROW_X + ROW_D / 2, 0, ROW_Z], rotY: -Math.PI / 2 }, () => shopRow(b, timber, plaster, tile, right));

    // ---- the yards behind the rows: storage jars, a well
    b.loose(() => {
      for (const s of [-1, 1]) {
        const x = s * 11.3;
        for (let i = 0; i < 3; i++) jar(b, [x, 0, -7 + i * 1.2], 1.1, P.mud);
      }
    });
    b.cyl(0.6, 0.7, P.greyBrick, { at: [0, 0, -7.6], segs: 8 });
    b.box(1.6, 0.12, 0.12, timber, { at: [0, 1.6, -7.6] });
    for (const s of [-1, 1]) b.box(0.12, 1.7, 0.12, timber, { at: [s * 0.8, 0, -7.6] });

    for (const s of [-1, 1]) {
      b.collider(wl, 1.0, { at: [s * (gw / 2 + wl / 2), 0, WALL_Z] });
      b.collider(ROW_D + 0.8, ROW_L + 0.8, { at: [s * (ROW_X + ROW_D / 2), 0, ROW_Z] });
    }
  },
};
