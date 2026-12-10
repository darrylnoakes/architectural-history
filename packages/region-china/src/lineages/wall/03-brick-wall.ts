import { P, bays, bracketBandHeight, mix, spread, tint, type BuildingDef } from '@ah/kit';
import { BRICK, WALL_COLOURS, curtain, outerParapet } from './curtain';
import { CANAL, HALF, ROAD_X, WZ, along, canal, gateLeaves, grille, prismX, road, sampan, taper, timberPassage } from './shared';

const H = BRICK.h;
/** The brick gate platform: plan at the foot, batter, passage width and height. */
const GP = { x0: -15.5, x1: -2.5, z0: -8.0, z1: 3.2, batter: 0.6, pw: 5.0, ph: 5.2 };
const T = { x0: GP.x0 + GP.batter, x1: GP.x1 - GP.batter, z0: GP.z0 + GP.batter, z1: GP.z1 - GP.batter };
/** The brick face of the wall at height y. */
const zo = (y: number) => BRICK.outer[0] + ((BRICK.outer[1] - BRICK.outer[0]) * y) / H;
const QX0 = CANAL.x - CANAL.half;
const QX1 = CANAL.x + CANAL.half;
const WG = 4.4; // the level of the timber beams that carry the wall over the water

export const brickWall: BuildingDef = {
  id: 'brick-wall',
  name: 'Brick-faced wall and gate tower',
  style: 'Wuyue and Song',
  date: '922, as rebuilt after 1130',
  summary:
    'In 922 the kingdom of Wuyue, which held the lower Yangtze while the north fought, faced the old earth wall with grey brick on the outside, probably leaving the town side a slope of earth. ' +
    'Crenellations ran along the top, and over the land gate rose a gate tower of three bays with bracket sets and corners swept up in the southern manner. ' +
    'The gate passages were still timber-lined: brick arches only became usual in the Yuan. The Song city kept this wall, and after the Jin sack of 1130 rebuilt its gates; the Pingjiang map engraved in 1229 shows them paired by land and by water, the plan followed here. ' +
    'After the Mongol conquest the walls of the south were pulled down or left to decay.',
  materials: ['grey brick over an earth core', 'stone quays', 'timber, painted red', 'grey tiles', 'paper windows'],
  influences: ['pingjiang-map'],
  modelledOn:
    'Generic, laid out after the paired land and water gates of the Pingjiang map (1229, Suzhou); the gate tower follows Song building practice as set out in the Yingzao Fashi (1103), not a surviving gate.',
  lookFor: [
    { label: 'Brick facing', note: 'A skin of grey brick over the old earth core makes the outer face steep and hard to climb; on the town side the earth was probably left as a grassy slope.', at: [-18.6, 3.5, zo(3.5) + 0.2] },
    { label: 'Crenellations', note: 'Merlons along the parapet, with gaps between to shoot through.', at: [17.5, H + 1.4, BRICK.outer[1] + 0.2] },
    { label: 'Gate tower', note: 'Three bays of red-painted timber with lattice doors and windows, bracket sets under the eaves and corners swept up, as Song gate towers were.', at: [ROAD_X + 5.6, H + 6.6, WZ + 3.6] },
    { label: 'Timber-lined passage', note: 'Close-set posts and angled struts still carry the masonry over the road, giving the passage its flat-topped trapezoid shape.', at: [ROAD_X, 4.2, GP.z1 - 0.2] },
    { label: 'Water gate', note: 'The wall is carried over the canal on great timber beams, and a timber grille is lowered in front to close the waterway.', at: [CANAL.x, 2.0, zo(2) + 0.8] },
  ],
  build(b) {
    const c = WALL_COLOURS.brick;
    const brick = c.brick;
    const timber = mix(P.lacquerRed, P.lacquerBrown, 0.3);
    const plaster = P.whitewash;

    canal(b, 'stone', P.wukangStone);
    road(b, ROAD_X, GP.pw - 0.2, mix(P.wukangStone, P.greyBrick, 0.6));

    // ---------------------------------------------------------------- the wall stubs
    curtain(b, 'brick', -HALF, T.x0 + 0.4);
    curtain(b, 'brick', T.x1 - 0.4, QX0);
    curtain(b, 'brick', QX1, HALF);

    // ---------------------------------------------------------------- the gate platform
    const px0 = ROAD_X - GP.pw / 2;
    const px1 = ROAD_X + GP.pw / 2;
    const f = GP.batter / H;
    const at = (y: number) => [GP.x0 + f * y, GP.x1 - f * y, GP.z0 + f * y, GP.z1 - f * y] as [number, number, number, number];
    taper(b, [GP.x0, px0, GP.z0, GP.z1], [at(GP.ph)[0], px0, at(GP.ph)[2], at(GP.ph)[3]], 0, GP.ph, brick);
    taper(b, [px1, GP.x1, GP.z0, GP.z1], [px1, at(GP.ph)[1], at(GP.ph)[2], at(GP.ph)[3]], 0, GP.ph, brick);
    taper(b, at(GP.ph), at(H), GP.ph, H, brick, { bottom: true });
    // a plinth of dressed stone round the foot
    b.sym((s) => {
      const xa = s < 0 ? GP.x0 - 0.1 : px1;
      const xb = s < 0 ? px0 : GP.x1 + 0.1;
      b.box(xb - xa, 0.6, GP.z1 - GP.z0 + 0.2, P.wukangStone, { at: [(xa + xb) / 2, 0, (GP.z0 + GP.z1) / 2] });
    });
    const zIn = GP.z0 + f * GP.ph;
    const zOut = GP.z1 - f * GP.ph;
    timberPassage(b, ROAD_X, GP.pw, GP.ph, zIn, zOut, timber, { step: 1.1 });
    gateLeaves(b, ROAD_X, GP.pw - 0.3, 4.3, WZ, tint(timber, 0.03), 1.3, true);
    b.box(GP.pw - 0.3, 0.06, 0.3, P.wukangStone, { at: [ROAD_X, 0, WZ] });
    // battlements round the platform, open on the town side for the stair and the walks
    along(b, [T.x0, T.z1], [T.x1, T.z1], H, (L) => outerParapet(b, 'brick', L));
    along(b, [T.x0, BRICK.outer[1] - 0.6], [T.x0, T.z1], H, (L) => outerParapet(b, 'brick', L));
    along(b, [T.x1, T.z1], [T.x1, BRICK.outer[1] - 0.6], H, (L) => outerParapet(b, 'brick', L));
    b.box(T.x1 - T.x0 - 0.6, 0.04, T.z1 - T.z0 - 0.6, c.path, { at: [(T.x0 + T.x1) / 2, H, (T.z0 + T.z1) / 2 - 0.25] });
    // a stair of brick up the back of the platform from the town
    b.stairs(2.2, H, 5.9, 20, tint(brick, 0.03), { at: [T.x1 - 1.6, 0, GP.z0 - 2.95], rotY: Math.PI });

    // ---------------------------------------------------------------- the gate tower
    const xs = bays([3.2, 4.0, 3.2]).map((x) => x + ROAD_X);
    const zs = bays([2.0, 3.2, 2.0]).map((z) => z + WZ);
    const W = xs[3] - xs[0];
    const D = zs[3] - zs[0];
    const colH = 4.0;
    const r = 0.22;
    const base = H + 0.35;
    b.box(W + 1.2, 0.35, D + 1.2, P.wukangStone, { at: [ROAD_X, H, WZ] });
    b.pillars(xs, zs, r, colH, timber, { at: [0 + 0, base, 0], only: 'perimeter', base: P.wukangStone });
    b.box(W + 0.3, 0.36, 0.28, tint(timber, -0.05), { at: [ROAD_X, base + colH - 0.36, zs[0]] });
    b.box(W + 0.3, 0.36, 0.28, tint(timber, -0.05), { at: [ROAD_X, base + colH - 0.36, zs[3]] });
    b.sym((s) => b.box(0.28, 0.36, D + 0.3, tint(timber, -0.05), { at: [ROAD_X + s * W / 2, base + colH - 0.36, WZ] }));
    const wallH = colH - 0.36;
    // back and ends plastered; doors in the ends onto the walk
    b.box(W, wallH, 0.24, plaster, { at: [ROAD_X, base, zs[0]] });
    b.sym((s) => {
      b.box(0.24, wallH, D, plaster, { at: [ROAD_X + s * W / 2, base, WZ] });
      b.panel(1.1, 2.2, tint(timber, -0.1), { at: [ROAD_X + s * (W / 2 + 0.12), base, WZ], facing: s > 0 ? '+x' : '-x' });
    });
    // the front: lattice doors in the middle bay, lattice windows over sill walls either side
    const fz = zs[3];
    for (const x of spread(4, xs[1], xs[2])) b.lattice((xs[2] - xs[1] - 0.2) / 4, 2.8, timber, { at: [x, base, fz], facing: '+z', pattern: 'grid', lower: 0.35 });
    b.lattice(xs[2] - xs[1] - 0.2, wallH - 2.8, timber, { at: [ROAD_X, base + 2.8, fz], facing: '+z', pattern: 'bars', cells: [10, 1] });
    b.sym((s) => {
      const xc = ROAD_X + s * ((xs[2] - xs[0]) / 2 + 0.0);
      const bw = xs[1] - xs[0] - 0.2;
      b.box(bw, 1.0, 0.24, plaster, { at: [xc, base, fz] });
      for (const x of spread(3, xc - bw / 2, xc + bw / 2)) b.lattice(bw / 3, 1.7, timber, { at: [x, base + 1.0, fz], facing: '+z', pattern: 'grid' });
      b.box(bw, wallH - 2.7, 0.24, plaster, { at: [xc, base + 2.7, fz] });
    });
    const bracket = { size: 0.38, tiers: 2, xs, zs: [zs[0], zs[3]], perBay: 1 };
    b.bracketBand(W, D, timber, { at: [ROAD_X, base + colH, WZ], ...bracket });
    const roofY = base + colH + bracketBandHeight(bracket);
    b.curvedRoof(W, D, D * 0.32, P.greyTile, {
      at: [ROAD_X, roofY, WZ],
      form: 'xieshan',
      overhang: 1.5,
      sag: 0.3,
      upturn: 0.95,
      sweep: 0.6,
      reach: 0.15,
      ridgeEnds: 'owl',
      ridgeColor: P.greyTileLight,
      wall: plaster,
    });

    // ---------------------------------------------------------------- the water gate
    // the wall carried over the canal on beams, on posts standing in the water against the quays
    const zb = BRICK.inner;
    prismX(b, QX0, QX1, [[zo(WG), WG], [zo(H), H], [zb, H], [zb, WG]], brick);
    b.box(QX1 - QX0, 0.04, BRICK.outer[1] - zb - 0.6, c.path, { at: [CANAL.x, H, (BRICK.outer[1] + zb - 0.6) / 2] });
    b.group({ at: [QX0, H, BRICK.outer[1]] }, () => outerParapet(b, 'brick', QX1 - QX0));
    timberPassage(b, CANAL.x, QX1 - QX0, WG - CANAL.bed, zb + 0.1, zo(WG) - 0.1, timber, { y0: CANAL.bed, step: 1.6 });
    // the grille, lowered in front to close the gate
    grille(b, QX0 + 0.3, QX1 - 0.3, CANAL.bed + 0.1, WG - 0.3, zo(WG) + 0.25, tint(timber, -0.2), 0.42, 4, 0.14);
    // its hoisting gear on the walk, under a small roof
    b.group({ at: [CANAL.x, H, (BRICK.outer[1] + zb) / 2] }, () => {
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.box(0.22, 2.4, 0.22, timber, { at: [sx * 2.6, 0, sz * 1.6] });
      b.log(0.22, 4.6, tint(timber, 0.05), { at: [0, 0.6, 1.0], segs: 8 });
      b.curvedRoof(5.2, 3.2, 1.3, P.greyTile, { at: [0, 2.4, 0], form: 'xuanshan', overhang: 0.6, verge: 0.4, sag: 0.3, upturn: 0.3, ridgeEnds: 'none', ridgeColor: P.greyTileLight, wall: plaster, segs: 3 });
    });

    // ---------------------------------------------------------------- about the gate
    sampan(b, CANAL.x - 1.6, -10.5, 7.5, P.tungOilWood, true);
    sampan(b, CANAL.x + 1.7, 9.6, 6.5, tint(P.tungOilWood, -0.05), true);
    b.tree(6.5, { kind: 'round', at: [16.8, 0, -11.6] });
    b.tree(6, { kind: 'round', at: [-17.4, 0, -11.8] });

    // ---------------------------------------------------------------- walking
    const thick = BRICK.outer[0] - BRICK.slopeFoot;
    const zc = (BRICK.outer[0] + BRICK.slopeFoot) / 2;
    b.collider(T.x0 + 0.4 + HALF, thick, { at: [(-HALF + T.x0 + 0.4) / 2, 0, zc] });
    b.collider(QX0 - T.x1, thick, { at: [(T.x1 + QX0) / 2, 0, zc] });
    b.collider(HALF - QX1, thick, { at: [(QX1 + HALF) / 2, 0, zc] });
    b.collider(px0 - GP.x0, GP.z1 - GP.z0, { at: [(GP.x0 + px0) / 2, 0, (GP.z0 + GP.z1) / 2] });
    b.collider(GP.x1 - px1, GP.z1 - GP.z0, { at: [(GP.x1 + px1) / 2, 0, (GP.z0 + GP.z1) / 2] });
  },
};
