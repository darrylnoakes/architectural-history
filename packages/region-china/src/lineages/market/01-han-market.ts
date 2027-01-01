import { P, tint, type Builder, type BuildingDef } from '@ah/kit';
import { basket, jar } from './shared';

/*
 * A walled Han market (shi): a high earth wall with gates front and back, a street through the
 * middle and a lane across it, a two-storey market tower at the crossing with a drum and a flag,
 * and rows of stalls (lie) under straight tiled roofs in each quarter.
 */

const WX = 12.3; // outer face of the wall, either side
const WZ = 10.0; // outer face of the wall, front and back
const WT = 0.9; // wall thickness
const WH = 3.4; // wall height

/** A straight Han roof over a stall row: a plain gable with no curve and no lift. */
function stallRow(b: Builder, x: number, z: number, len: number, wood: number, tile: number, backWall: boolean): void {
  const d = 2.6;
  const h = 2.3;
  // posts along the front and back of the row, a plate on top
  const n = Math.round(len / 2.6);
  for (let i = 0; i <= n; i++) {
    const px = x - len / 2 + (len * i) / n;
    for (const s of [-1, 1]) {
      if (backWall && s < 0) continue;
      b.box(0.16, h, 0.16, wood, { at: [px, 0, z + (s * d) / 2] });
    }
  }
  for (const s of [-1, 1]) b.box(len + 0.2, 0.18, 0.2, wood, { at: [x, h - 0.18, z + (s * d) / 2] });
  b.gable(len, d, 0.75, tile, { at: [x, h, z], overhang: 0.55, wall: tint(P.rammedEarth, 0.06) });
  // the counter of trestle boards along the open side(s), with wares on it
  b.loose(() => { for (const s of backWall ? [1] : [-1, 1]) b.box(len - 0.4, 0.75, 0.6, tint(wood, 0.08), { at: [x, 0, z + s * (d / 2 - 0.45)] }); });
}

export const hanMarket: BuildingDef = {
  id: 'han-market',
  name: 'Walled market',
  style: 'Eastern Han',
  date: 'c. 50',
  summary:
    'Under the Han a town did its buying and selling in an official market (shi): a square enclosed by a high earth wall, with gates that were opened and shut at fixed hours, and streets inside lined with rows of stalls (lie) grouped by trade. ' +
    'In the middle stood the market tower, from which the market officials kept order, checked prices and collected tax; a drum on its upper floor opened and closed the market and a flag flew over it. ' +
    'The roofs are of grey fired tile, straight from ridge to eave: the curved roof is still centuries away. ' +
    'The model follows stamped tomb bricks from Sichuan (from Xindu and Pengxian, among others) that show such markets; nothing of the kind has been found in Jiangnan, but a commandery seat here would have had one.',
  materials: ['rammed earth', 'grey fired roof tile', 'timber posts', 'trestle counters'],
  lookFor: [
    { label: 'Market tower', note: 'The two-storey tower at the crossing of the market streets, where the officials sat; tomb bricks show it with a drum in the upper storey.', at: [0, 7.2, 1.6] },
    { label: 'Drum', note: 'Beaten to open and to close the market at the fixed hours.', at: [0, 5.2, 0] },
    { label: 'Rows of stalls (lie)', note: 'Open sheds of posts and tiles with trestle counters, each row given over to one trade.', at: [-7.2, 2.6, 7.6] },
    { label: 'Earth wall and gate', note: 'A wall of rammed earth, capped with tiles against the rain, shut the market in; trade outside it was not allowed.', at: [2.4, 3.2, WZ + 0.2] },
    { label: 'Straight roofs', note: 'Han roofs run straight from ridge to eave, with no sag and no lifted corners.', at: [7.5, 3.0, -6.8] },
  ],
  modelledOn:
    'Eastern Han stamped tomb bricks showing markets, from Xindu and Pengxian, Sichuan (Sichuan Museum, Xindu Museum): the walls, gates, stall rows and central tower are taken from them; the plan and size here are generic',
  influences: ['rammed-earth'],
  build(b) {
    const earth = tint(P.rammedEarth, 0.05);
    const wood = b.pick([P.tungOilWood, tint(P.tungOilWood, -0.06), P.oak]);
    const tile = b.pick([P.greyTile, tint(P.greyTile, 0.04)]);
    const gateW = 3.2;

    // ---- the ground: beaten earth, a gravelled street through the middle and a lane across
    b.box(2 * WX - 0.4, 0.02, 2 * WZ - 0.4, P.earth, { at: [0, 0, 0], jitter: false });
    b.box(4.2, 0.03, 2 * WZ - 0.4, tint(P.earth, 0.08), { at: [0, 0, 0], jitter: false });
    b.box(2 * WX - 1.8, 0.025, 3.4, tint(P.earth, 0.08), { at: [0, 0, 0], jitter: false });

    // ---- the wall: four runs of rammed earth, broken by the gates front and back, a tiled cap on top
    const run = (len: number, x: number, z: number, alongX: boolean) => {
      if (alongX) {
        b.box(len, WH, WT, earth, { at: [x, 0, z] });
        b.gable(len, WT + 0.1, 0.24, tile, { at: [x, WH, z], overhang: 0.12 });
      } else {
        b.box(WT, WH, len, earth, { at: [x, 0, z] });
        b.gable(WT + 0.1, len, 0.24, tile, { at: [x, WH, z], ridge: 'z', overhang: 0.12 });
      }
    };
    const half = (2 * WX - gateW) / 2 - 0.4;
    for (const z of [WZ - WT / 2, -WZ + WT / 2]) {
      for (const s of [-1, 1]) run(half, s * (gateW / 2 + 0.4 + half / 2), z, true);
    }
    for (const s of [-1, 1]) run(2 * WZ - 2 * WT, s * (WX - WT / 2), 0, false);
    // the courses of the ramming show as faint bands
    for (const y of [0.9, 1.8, 2.7]) {
      for (const z of [WZ, -WZ]) b.box(2 * WX, 0.04, 0.02, tint(earth, -0.08), { at: [0, y, z], jitter: false });
      for (const s of [-1, 1]) b.box(0.02, 0.04, 2 * WZ, tint(earth, -0.08), { at: [s * WX, y, 0], jitter: false });
    }

    // ---- the gates: a roofed gateway on posts, doors folded back, round end-tiles along the eaves
    const gate = (z: number, front: boolean) => {
      const dz = front ? 1 : -1;
      for (const s of [-1, 1]) {
        b.box(0.8, WH + 0.4, WT + 0.6, tint(earth, 0.03), { at: [s * (gateW / 2 + 0.4), 0, z] });
        b.box(0.24, WH, 0.24, wood, { at: [s * (gateW / 2 - 0.12), 0, z + dz * 0.5] });
        b.box(0.24, WH, 0.24, wood, { at: [s * (gateW / 2 - 0.12), 0, z - dz * 0.5] });
        // the leaves standing open against the inside of the wall
        b.box(1.5, WH - 0.5, 0.1, tint(wood, -0.08), { at: [s * (gateW / 2 + 0.85), 0, z - dz * (WT / 2 + 0.35)] });
      }
      b.box(gateW + 0.3, 0.3, 1.3, wood, { at: [0, WH, z] });
      b.curvedRoof(gateW + 1.6, 1.6, 0.9, tile, {
        at: [0, WH + 0.3, z],
        form: 'xuanshan',
        overhang: 0.55,
        verge: 0.5,
        sag: 0,
        upturn: 0,
        ridgeEnds: 'none',
        ridgeColor: P.greyTileLight,
        wall: earth,
        segs: 2,
      });
      if (front) {
        // round tile-ends (wadang) along the front eave
        for (let i = 0; i < 9; i++) {
          b.cyl(0.09, 0.04, P.greyTileLight, { at: [-2.3 + i * 0.575, WH + 0.3 - 0.62 - 0.09, z + 1.36], rot: [Math.PI / 2, 0, 0], segs: 6, jitter: false });
        }
      }
    };
    gate(WZ - WT / 2, true);
    gate(-WZ + WT / 2, false);

    // ---- the stall rows: one against the wall in each quarter, one free-standing nearer the lane
    const sx = 2.4; // inner edge of the quarters (the street is 4.8 wide)
    const len = WX - WT - sx - 0.3;
    for (const s of [-1, 1]) {
      const x = s * (sx + len / 2 + 0.1);
      for (const fz of [1, -1]) {
        // against the wall, open toward the middle
        b.group({ at: [x, 0, fz * (WZ - WT - 1.4)], rotY: fz > 0 ? 0 : Math.PI }, () => stallRow(b, 0, 0, len, wood, tile, true));
        // free-standing, open both sides
        stallRow(b, x, fz * 4.2, len, wood, tile, false);
      }
    }

    // ---- wares on the counters: jars, baskets, cloth, and a cart in the street
    const wares = [P.crop, P.leaf, P.doorRed, P.leafAutumn, P.sand];
    b.loose(() => {
      for (const s of [-1, 1]) {
        for (const fz of [1, -1]) {
          const zRow = fz * 4.2;
          const kind = b.pick(['jars', 'baskets', 'cloth'] as const);
          for (let i = 0; i < 4; i++) {
            const x = s * (sx + 1.2 + i * 2.2);
            if (kind === 'jars') jar(b, [x, 0.75, zRow + 0.85], 0.7, b.pick([P.terracotta, P.greyBrick, P.mud]));
            else if (kind === 'baskets') basket(b, [x, 0.75, zRow + 0.85], b.pick(wares));
            else b.box(0.9, 0.18, 0.4, b.pick([P.doorBlue, P.cream, P.doorRed, P.ochreWash]), { at: [x, 0.75, zRow + 0.85] });
          }
          for (let i = 0; i < 3; i++) jar(b, [s * (sx + 1.8 + i * 2.6), 0, fz * (WZ - WT - 2.4)], 0.9, b.pick([P.terracotta, P.mud]));
        }
      }
    });

    // ---- the market tower: a timber storey on an earth base, a balcony, an open upper storey with the drum
    const T = 3.8;
    b.box(T + 0.6, 0.35, T + 0.6, tint(P.rammedEarth, 0.05), { at: [0, 0, 0] });
    b.box(T, 3.2, T, P.mudPlaster, { at: [0, 0.35, 0] });
    for (const sx2 of [-1, 1]) for (const sz of [-1, 1]) b.box(0.24, 3.2, 0.24, wood, { at: [(sx2 * T) / 2, 0.35, (sz * T) / 2] });
    for (const f of ['+z', '-z'] as const) b.panel(1.1, 2.1, tint(wood, -0.1), { at: [0, 0.35, f === '+z' ? T / 2 : -T / 2], facing: f });
    // the floor of the upper storey, carried out on bracket arms to make a balcony
    const fy = 3.55;
    b.bracketBand(T, T, wood, { at: [0, fy - 0.5, 0], tiers: 1, size: 0.26, spacing: 1.6, plate: false, height: 0.5 });
    b.box(T + 1.2, 0.2, T + 1.2, wood, { at: [0, fy, 0] });
    const ry = fy + 0.2;
    for (const s of [-1, 1]) {
      b.box(T + 1.2, 0.08, 0.08, wood, { at: [0, ry + 0.85, (s * (T + 1.1)) / 2] });
      b.box(0.08, 0.08, T + 1.2, wood, { at: [(s * (T + 1.1)) / 2, ry + 0.85, 0] });
      for (let i = 0; i <= 5; i++) {
        const p = -(T + 1.1) / 2 + ((T + 1.1) * i) / 5;
        b.box(0.07, 0.85, 0.07, wood, { at: [p, ry, (s * (T + 1.1)) / 2] });
        b.box(0.07, 0.85, 0.07, wood, { at: [(s * (T + 1.1)) / 2, ry, p] });
      }
    }
    // the open upper storey: four posts, the drum on its stand
    const U = 2.8;
    for (const sx2 of [-1, 1]) for (const sz of [-1, 1]) b.box(0.2, 2.5, 0.2, wood, { at: [(sx2 * U) / 2, ry, (sz * U) / 2] });
    b.box(U, 0.95, 0.06, P.mudPlaster, { at: [0, ry, -U / 2] });
    b.box(0.12, 0.9, 0.12, wood, { at: [-0.7, ry, 0] });
    b.box(0.12, 0.9, 0.12, wood, { at: [0.7, ry, 0] });
    b.loose(() => { b.log(0.55, 0.7, P.lacquerRed, { at: [0, ry + 0.75, 0], segs: 10 }); });
    b.loose(() => { b.log(0.5, 0.74, tint(P.cream, -0.08), { at: [0, ry + 0.8, 0], segs: 10 }); });
    b.box(U + 0.3, 0.25, U + 0.3, wood, { at: [0, ry + 2.5, 0] });
    // its roof: a straight hip, the tiles grey, no curve
    const ty = ry + 2.75;
    b.curvedRoof(U, U, 1.25, tile, { at: [0, ty, 0], form: 'hip', overhang: 0.9, sag: 0, upturn: 0, ridgeEnds: 'none', ridgeColor: P.greyTileLight, segs: 2 });
    // the flag on its pole
    b.cyl(0.05, 3.2, wood, { at: [0.9, ty, 0.9], segs: 5 });
    b.loose(() => { b.box(0.04, 0.8, 1.2, b.pick([P.doorRed, P.ochreWash, P.cream]), { at: [0.9, ty + 2.2, 1.52], rot: [0, 0.2, 0] }); });
    // a ladder stair up to the balcony at the back
    b.beam([-1.0, 0, -T / 2 - 1.6], [-1.0, fy + 0.1, -T / 2 - 0.1], 0.1, 0.1, wood);
    b.beam([-0.4, 0, -T / 2 - 1.6], [-0.4, fy + 0.1, -T / 2 - 0.1], 0.1, 0.1, wood);
    for (let i = 1; i < 8; i++) {
      const t = i / 8;
      b.box(0.65, 0.06, 0.18, wood, { at: [-0.7, t * fy, -T / 2 - 1.6 + t * 1.5] });
    }

    // a two-wheeled handcart left in the street
    b.loose(() => {
      b.group({ at: [1.2, 0, 7.4], rotY: 0.3 }, () => {
        b.box(1.0, 0.35, 1.4, wood, { at: [0, 0.55, 0] });
        for (const s of [-1, 1]) b.log(0.5, 0.07, tint(wood, -0.1), { at: [s * 0.6, 0, 0], axis: 'z', segs: 8 });
        for (const s of [-1, 1]) b.beam([s * 0.35, 0.7, 0.6], [s * 0.35, 0.4, 2.0], 0.06, 0.06, wood);
        basket(b, [0, 0.9, 0], P.crop, 0.35);
      });
    });

    for (const z of [WZ - WT / 2, -WZ + WT / 2]) {
      for (const s of [-1, 1]) b.collider(half + 0.8, WT, { at: [s * (gateW / 2 + half / 2), 0, z] });
    }
    for (const s of [-1, 1]) b.collider(WT, 2 * WZ, { at: [s * (WX - WT / 2), 0, 0] });
    b.collider(T + 0.6, T + 0.6);
  },
};
