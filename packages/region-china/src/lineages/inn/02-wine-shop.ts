import { P, bays, mix, spread, tint, type BuildingDef } from '@ah/kit';
import { CANAL, bench, boat, canalStrip, jar, lantern, table, willow, wineFlag } from './shared';

/*
 * A Tang wine shop by the water: a low three-bay building on the street (+Z) with its front open and
 * an earthen counter of wine jars in one bay, a yard of jars and a brew-house behind, and an open
 * shed on the canal bank at the back where drinkers sit over the water. Red-brown posts, white
 * plaster, straight-barred windows, a low tiled roof with deep eaves and a first slight lift at the
 * corners; no brackets. The wine flag on its pole is the sign.
 */

const ZF = 7.4; // the street front (column line)
const ZB = 1.4; // the back wall
const BASE = 0.3;
const COL = 3.1;
const TANG = { sag: 0.18, upturn: 0.28, sweep: 1, reach: 0.4, ridgeEnds: 'none' as const, ridgeColor: P.greyTileLight };

export const wineShop: BuildingDef = {
  id: 'wine-shop',
  name: 'Tang wine shop',
  style: 'Tang',
  date: 'c. 780',
  summary:
    'A wine shop (jiusi) on a street that runs down to the water, selling rice wine brewed on the premises and drawn from big pottery jars. Its sign is a long cloth flag on a pole, high enough to be seen over the roofs: Du Mu (803 to 852) put the scene into one line of his poem on spring in Jiangnan, “wine flags in the wind by the water villages and the hill walls”. ' +
    'The building is a commoner’s: three bays, no bracket sets, red-brown posts and white plaster, windows of plain upright bars, and a low tiled roof with deep eaves just beginning to lift at the corners. The front stands open, with the counter (lu) of earth and the wine jars set into it facing the street. ' +
    'Nothing of the kind survives; the model is generic, after Tang poems and stories and the buildings in Tang paintings and the Dunhuang murals.',
  materials: ['timber posts, painted red-brown', 'lime plaster on earth and wattle', 'grey clay tiles', 'pottery wine jars', 'cotton and hemp cloth'],
  lookFor: [
    { label: 'Wine flag (jiuqi)', note: 'A long blue-and-white cloth on a tall pole: the sign of a wine shop for two thousand years, seen from far off across the water and the fields.', at: [-6.1, 7.2, 10.0] },
    { label: 'Wine counter (lu)', note: 'A raised counter of earth with the wine jars sunk into it, open to the street; serving at the lu was the wine-seller’s trade.', at: [4.0, 1.4, ZF - 0.2] },
    { label: 'Deep, low eaves', note: 'The Tang roof is low in pitch and reaches far out beyond the posts, with only a slight lift at the corners.', at: [-6.4, 3.4, ZF + 1.4] },
    { label: 'Barred window', note: 'Plain upright bars of wood, the usual Tang window, backed by paper or a shutter at night.', at: [-4.0, 2.2, ZF + 0.1] },
    { label: 'Drinking shed on the bank', note: 'An open shed at the water’s edge, where customers sat over the canal.', at: [6.0, 2.8, -4.6] },
  ],
  modelledOn: 'Generic. Du Mu’s poem “Spring in Jiangnan” for the wine flags by the water; the building after the houses and shops of Tang painting and the Dunhuang murals. Nothing in Jiangnan survives',
  build(b) {
    canalStrip(b, tint(P.earth, -0.04), { earth: true, walk: tint(P.earth, 0.06) });

    const red = b.pick([mix(P.lacquerRed, P.tungOilWood, 0.45), mix(P.lacquerRed, P.tungOilWood, 0.3)]);
    const plaster = b.pick([P.whitewash, P.whitewashAged]);
    const tile = P.greyTile;
    const xs = bays([3.6, 4.4, 3.6]);
    const W = xs[3] - xs[0];
    const D = ZF - ZB;
    const zc = (ZF + ZB) / 2;

    // ---- the low earth platform, faced with brick at the front, and the beaten-earth yard behind
    b.box(W + 1.0, BASE, D + 1.0, tint(P.rammedEarth, 0.06), { at: [0, 0, zc + 0.1] });
    b.box(W + 1.0, BASE, 0.12, P.greyBrick, { at: [0, 0, ZF + 0.56] });
    b.box(2 * 11.8, 0.03, ZB - CANAL.edge, tint(P.earth, 0.1), { at: [0, 0, (ZB + CANAL.edge) / 2], jitter: false });

    // ---- posts, head beams, walls
    for (const x of xs) {
      b.box(0.26, COL, 0.26, red, { at: [x, BASE, ZF] });
      b.box(0.26, COL, 0.26, red, { at: [x, BASE, ZB] });
    }
    b.box(W + 0.4, 0.32, 0.3, red, { at: [0, BASE + COL - 0.32, ZF] });
    b.box(W + 0.4, 0.32, 0.3, red, { at: [0, BASE + COL - 0.32, ZB] });
    b.sym((s) => b.box(0.3, 0.32, D, red, { at: [s * xs[3], BASE + COL - 0.32, zc] }));
    const wallH = COL - 0.32;
    b.box(W, wallH, 0.2, plaster, { at: [0, BASE, ZB] });
    b.sym((s) => b.box(0.2, wallH, D, plaster, { at: [s * xs[3], BASE, zc] }));
    // the west bay is walled to the street, with a window of bars; the other two stand open
    b.box(xs[1] - xs[0] - 0.26, wallH, 0.18, plaster, { at: [(xs[0] + xs[1]) / 2, BASE, ZF] });
    b.lattice(1.9, 1.0, red, { at: [(xs[0] + xs[1]) / 2, BASE + 1.1, ZF + 0.09], facing: '+z', pattern: 'bars', cells: [9, 1], backing: P.windowDark });
    // a door through the back wall to the yard, and a barred window either side
    b.panel(1.4, 2.1, tint(red, -0.15), { at: [0, BASE, ZB - 0.1], facing: '-z' });
    b.sym((s) => b.lattice(1.4, 0.8, red, { at: [s * 4.0, BASE + 1.3, ZB - 0.1], facing: '-z', pattern: 'bars', cells: [7, 1], backing: P.windowDark }));

    // ---- the roof: low, deep eaves, a slight lift (Tang)
    b.curvedRoof(W, D, 1.45, tile, { at: [0, BASE + COL, zc], form: 'xuanshan', ridge: 'x', overhang: 1.6, verge: 0.6, wall: plaster, ...TANG });

    // ---- the counter in the east bay: earth plastered white, wine jars sunk to their shoulders
    const cx = (xs[2] + xs[3]) / 2;
    b.box(xs[3] - xs[2] - 0.5, 0.85, 0.9, plaster, { at: [cx, BASE, ZF - 0.7] });
    b.box(xs[3] - xs[2] - 0.4, 0.08, 1.0, tint(P.greyBrick, 0.08), { at: [cx, BASE + 0.85, ZF - 0.7] });
    for (const x of spread(3, xs[2] + 0.3, xs[3] - 0.3)) jar(b, [x, BASE + 0.45, ZF - 0.7], 0.8, P.terracotta, tint(P.lacquerBrown, 0.1));
    // more jars along the back wall, sealed, and a rack of cups
    for (const x of spread(6, xs[0] + 0.3, xs[3] - 0.3)) jar(b, [x, BASE, ZB + 0.45], 1.05, b.pick([P.terracotta, tint(P.terracotta, -0.12), P.greyBrickDark]), P.mudPlaster);
    // tables and benches inside
    for (const x of [-4.0, -0.2]) {
      table(b, [x, BASE, zc + 0.3], 1.1, 0.75, tint(red, 0.15), 0.8);
      bench(b, [x, BASE, zc + 1.05], 1.4, tint(red, 0.1));
      bench(b, [x, BASE, zc - 0.45], 1.4, tint(red, 0.1));
    }
    // out on the street under the eave: a bench and a table
    table(b, [-1.6, 0, ZF + 1.3], 1.0, 0.75, tint(red, 0.15), 0.7);
    bench(b, [-1.6, 0, ZF + 1.95], 1.6, tint(red, 0.1));
    bench(b, [-3.6, 0, ZF + 1.3], 1.4, tint(red, 0.1), Math.PI / 2);
    lantern(b, [1.4, BASE + COL - 0.35, ZF + 0.6], P.paperWindow, { r: 0.16 });

    // ---- the wine flag on its pole at the street corner
    wineFlag(b, [-7.0, 0, 10.0], 9.0, P.whitewash, P.doorBlue, { len: 3.6, w: 0.8, ink: P.doorBlue });

    // ---- the yard: the brew-house in the west corner, rows of jars, a bamboo fence to each side
    const kx = -8.0;
    const kz = -2.6;
    const KW = 5.6;
    const KD = 4.2;
    b.box(KW, 2.6, KD, plaster, { at: [kx, 0, kz] });
    b.box(2.0, 2.1, 0.1, P.windowDark, { at: [kx + 1.0, 0, kz + KD / 2], glow: false });
    for (const x of [kx - KW / 2, kx + KW / 2]) b.box(0.22, 2.6, 0.22, red, { at: [x, 0, kz + KD / 2] });
    b.curvedRoof(KW, KD, 1.05, tile, { at: [kx, 2.6, kz], form: 'xuanshan', ridge: 'x', overhang: 0.8, verge: 0.4, wall: plaster, ...TANG, upturn: 0.2, segs: 3 });
    b.box(0.5, 1.6, 0.5, P.greyBrick, { at: [kx - 1.7, 2.6, kz - 0.5] }); // the stove's flue through the roof
    b.box(0.6, 0.3, 0.6, P.greyBrickDark, { at: [kx - 1.7, 4.2, kz - 0.5] });
    for (let i = 0; i < 5; i++) jar(b, [-9.0 + i * 0.95, 0, -5.3], 1.2, b.pick([P.terracotta, tint(P.terracotta, -0.1)]), P.mudPlaster);
    for (let i = 0; i < 3; i++) jar(b, [-1.6 + i * 0.9, 0, -0.2], 0.95, P.greyBrickDark, P.mudPlaster);
    for (const s of [-1, 1]) {
      for (const z of spread(6, CANAL.edge + 0.2, ZB)) b.box(0.08, 1.6, 0.08, P.bamboo, { at: [s * 11.75, 0, z], jitter: false });
      for (const y of [0.5, 1.3]) b.box(0.05, 0.05, ZB - CANAL.edge, P.bamboo, { at: [s * 11.75, y, (ZB + CANAL.edge) / 2], jitter: false });
    }

    // ---- the drinking shed on the bank: four posts, a board floor, a small tiled roof
    const px = 6.0;
    const pz = -4.6;
    b.box(4.6, 0.3, 3.4, tint(P.tungOilWood, 0.05), { at: [px, 0, pz] });
    for (const [x, z] of [[-2.1, -1.5], [2.1, -1.5], [-2.1, 1.5], [2.1, 1.5]] as const) b.box(0.2, 2.5, 0.2, red, { at: [px + x, 0.3, pz + z] });
    b.box(4.4, 0.08, 0.08, red, { at: [px, 0.75, pz - 1.5] });
    b.curvedRoof(4.2, 3.0, 1.1, tile, { at: [px, 2.8, pz], form: 'xuanshan', ridge: 'x', overhang: 0.7, verge: 0.35, wall: tint(red, 0.05), ...TANG, segs: 3 });
    table(b, [px, 0.3, pz], 1.0, 0.7, tint(red, 0.15), 0.7);
    bench(b, [px, 0.3, pz - 0.85], 1.6, tint(red, 0.1));
    bench(b, [px - 1.3, 0.3, pz + 0.2], 1.2, tint(red, 0.1), Math.PI / 2);

    // ---- willows on the bank, and a boat at the landing with jars for delivery
    willow(b, [-3.4, 0, -7.3], 6.5);
    willow(b, [9.6, 0, -7.2], 6.0, 0.4);
    boat(b, [CANAL.stepX - 4.6, CANAL.water, CANAL.face - 1.3], 0, false);
    jar(b, [CANAL.stepX - 5.6, CANAL.water + 0.2, CANAL.face - 1.3], 0.7, P.terracotta, P.mudPlaster);
    jar(b, [CANAL.stepX - 4.9, CANAL.water + 0.2, CANAL.face - 1.3], 0.7, P.terracotta, P.mudPlaster);

    b.collider(W, D, { at: [0, 0, zc] });
    b.collider(KW, KD, { at: [kx, 0, kz] });
  },
};
