import { P, bays, mix, tint, type BuildingDef } from '@ah/kit';
import { HX, HZ, boxes, patch, quad, soup, wallRects, washing, type BoxSpec, type Rect } from './shared';

/*
 * A Song row of rented rooms along a lane: four one-bay rooms of one storey under one tiled roof
 * with overhanging gables, timber posts and plastered walls, a board door and a lattice window to
 * each room, a stone-lined drain along the front and a shared well in the lane.
 */

const RX = -1.6; // the row's centre along the lane
const ZF = 3.2; // front wall
const ZB = -2.2; // back wall
const SILL = 0.28; // brick plinth the posts stand on
const EAVE = 3.0; // plinth to wall plate

export const rentalRow: BuildingDef = {
  id: 'rental-row',
  name: 'Row of rented rooms',
  style: 'Southern Song, Jiangnan',
  date: 'c. 1135',
  summary:
    'Song cities were full of tenants: shop hands, porters, boatmen and newcomers who rented a room by the month. The government let houses and shops through an office of rented houses (loudian wu, in the Northern Song dianzhai wu) in the capital and in many prefectures, and Buddhist temples and rich families let rooms too; Song emperors more than once remitted the rent of the poor after floods or snow. ' +
    'After the Jin army burnt the city in 1130 such rows went up quickly along the lanes: four rooms of one bay each, built as one under a single roof, each with a board door and a lattice window onto the lane, sharing a well and a drain. ' +
    'No Song house of this kind survives: the model follows Song writings, the lanes of the Pingjiang map (1229) and the small houses painted in the Qingming scroll, which shows Kaifeng, not Jiangnan.',
  materials: ['China fir posts and boards', 'lime and mud plaster on lath', 'grey brick plinth', 'small grey tiles', 'paper windows', 'granite well-curb'],
  lookFor: [
    { label: 'Four rooms under one roof', note: 'One roof runs over all four rooms, each one bay (jian) wide between two posts: cheap to build and easy to let room by room.', at: [RX - 3.9, 4.6, ZF + 0.6] },
    { label: 'Board door', note: 'Two leaves of plain upright boards; a commoner’s door had no paint or carving.', at: [RX - 5.85 - 0.75, 1.3, ZF + 0.25] },
    { label: 'Lattice window', note: 'A square-grid lattice pasted with paper on the inside: light came through the paper, and there was no glass.', at: [RX - 5.85 + 0.85, 1.7, ZF + 0.25] },
    { label: 'Overhanging gable (xuanshan)', note: 'The roof runs out past the end walls to keep rain off them; the corners lift only a little, and there are no bracket sets, which were forbidden on common houses.', at: [RX + 7.8 + 0.5, 4.0, 0.5] },
    { label: 'Shared well and drain', note: 'One well served the whole row; waste water ran off along a stone-lined drain to the canal.', at: [8.6, 0.8, 6.2] },
  ],
  build(b) {
    const xs = bays([3.9, 3.9, 3.9, 3.9]).map((x) => x + RX);
    const W = xs[4] - xs[0];
    const D = ZF - ZB;
    const zc = (ZF + ZB) / 2;
    const wood = b.pick([P.tungOilWood, tint(P.tungOilWood, -0.05), mix(P.tungOilWood, P.lacquerBrown, 0.35)]);
    const plaster = b.pick([P.mudPlaster, mix(P.mudPlaster, P.whitewash, 0.5), P.whitewashAged]);
    const door = tint(wood, -0.08);
    const stone = P.jinshanGranite;

    // ---- the ground: an earth lane paved down the middle with brick, the yards behind
    patch(b, 25.8, 5.6, mix(P.earth, P.gravel, 0.35), [0, 6.1], 0.02);
    patch(b, 25.8, 1.4, tint(P.greyBrick, 0.08), [0, 6.6], 0.04);
    patch(b, 25.8, 6.4, mix(P.soil, P.grass, 0.35), [0, -5.6], 0.02);

    // ---- the plinth, the walls and the frame posts that stand proud of them
    b.box(W + 0.3, SILL, D + 0.3, P.greyBrick, { at: [RX, 0, zc] });
    b.box(W, EAVE, D, plaster, { at: [RX, SILL, zc] });
    const posts: BoxSpec[] = [];
    for (const x of xs) {
      posts.push([x, SILL, ZF + 0.02, 0.22, EAVE, 0.12]);
      posts.push([x, SILL, ZB - 0.02, 0.22, EAVE, 0.12]);
    }
    for (const s of [-1, 1]) {
      const x = RX + (s * W) / 2;
      posts.push([x + s * 0.02, SILL, zc, 0.12, EAVE, 0.2]);
      // the wall plate and a mid rail on the gable ends
      posts.push([x + s * 0.02, SILL + EAVE - 0.2, zc, 0.12, 0.2, D]);
      posts.push([x + s * 0.02, SILL + 1.0, zc, 0.1, 0.12, D]);
    }
    // the wall plates along front and back
    posts.push([RX, SILL + EAVE - 0.22, ZF + 0.03, W + 0.2, 0.22, 0.14]);
    posts.push([RX, SILL + EAVE - 0.22, ZB - 0.03, W + 0.2, 0.22, 0.14]);
    boxes(b, posts, wood);

    // ---- each room: a board door and a lattice window on the lane, a small window at the back
    const leaves: Rect[] = [];
    const seams: Rect[] = [];
    for (let i = 0; i < 4; i++) {
      const c = (xs[i] + xs[i + 1]) / 2;
      const du = c - 0.75;
      leaves.push([du, SILL, 1.15, 2.05]);
      for (const k of [-0.29, 0, 0.29]) seams.push([du + k, SILL + 0.05, 0.03, 1.95]);
      b.lattice(1.25, 0.95, wood, { at: [c + 0.85, SILL + 1.05, ZF], facing: '+z', pattern: 'grid', cells: [5, 4], backing: P.paperWindow });
    }
    wallRects(b, leaves, door, [0, 0, ZF], '+z', 0.05);
    wallRects(b, seams, tint(door, -0.12), [0, 0, ZF], '+z', 0.07);
    // a threshold stone at each door
    boxes(b, xs.slice(0, 4).map((x, i): BoxSpec => [(x + xs[i + 1]) / 2 - 0.75, 0, ZF + 0.3, 1.3, 0.18, 0.5]), stone);
    // the back: small barred openings high up, for air
    for (let i = 0; i < 4; i++) {
      const c = (xs[i] + xs[i + 1]) / 2;
      b.lattice(0.9, 0.55, wood, { at: [c + 0.6, SILL + 1.7, ZB], facing: '-z', pattern: 'bars', cells: [5, 1], backing: P.windowDark });
    }

    // ---- the roof: one overhanging gable over the whole row, the corners barely lifted
    b.curvedRoof(W, D, 1.75, P.greyTile, {
      at: [RX, SILL + EAVE, zc],
      form: 'xuanshan',
      overhang: 0.85,
      verge: 0.55,
      sag: 0.28,
      upturn: 0.22,
      sweep: 0.5,
      ridgeEnds: 'none',
      ridgeColor: P.greyTileLight,
      wall: plaster,
      segs: 3,
    });

    // ---- the drain: a stone-lined channel along the front, covered by slabs at the doors
    const dz = ZF + 0.95;
    const dx0 = RX - W / 2 - 0.4;
    const dx1 = HX - 0.2;
    boxes(b, [[(dx0 + dx1) / 2, 0, dz - 0.27, dx1 - dx0, 0.1, 0.14], [(dx0 + dx1) / 2, 0, dz + 0.27, dx1 - dx0, 0.1, 0.14]], tint(stone, -0.08));
    patch(b, dx1 - dx0, 0.4, tint(P.mud, -0.1), [(dx0 + dx1) / 2, dz], 0.05);
    boxes(b, xs.slice(0, 4).map((x, i): BoxSpec => [(x + xs[i + 1]) / 2 - 0.75, 0.06, dz, 1.2, 0.07, 0.7]), stone);

    // ---- the shared well: a granite curb on a paved apron, a bucket, a washing trough
    const wx = 8.6;
    const wz = 6.2;
    b.box(2.4, 0.08, 2.4, tint(stone, 0.05), { at: [wx, 0, wz] });
    b.cyl(0.46, 0.55, stone, { at: [wx, 0.08, wz], segs: 8 });
    b.cyl(0.3, 0.02, P.windowDark, { at: [wx, 0.63, wz], segs: 8, glow: false });
    b.loose(() => { b.cyl(0.17, 0.3, P.oak, { at: [wx + 0.75, 0.08, wz + 0.5], rTop: 0.2, segs: 6 }); });
    b.box(1.2, 0.4, 0.5, tint(stone, -0.05), { at: [wx - 0.2, 0.08, wz - 0.85] });
    b.tree(5.2, { kind: 'round', at: [-10.9, 0, 6.6], color: P.leaf });

    // ---- the yards behind: a low earth wall with a tile coping, a lean-to stove shed, vegetables
    const yb = -HZ + 0.4;
    b.box(23.6, 1.7, 0.4, plaster, { at: [0, 0, yb] });
    b.coping(23.6, 0.4, P.greyTile, { at: [0, 1.7, yb], ridge: P.greyTileLight });
    // split-bamboo fences between the tenants' yards
    const fence: BoxSpec[] = [];
    for (const x of xs.slice(1, 4)) {
      fence.push([x, 0, (ZB + yb) / 2, 0.06, 1.2, ZB - yb - 0.6]);
      fence.push([x, 0.95, (ZB + yb) / 2, 0.08, 0.06, ZB - yb - 0.6]);
    }
    boxes(b, fence, P.bamboo);
    const sx = (xs[3] + xs[4]) / 2;
    b.box(2.2, 1.9, 1.6, P.mudPlaster, { at: [sx, 0, -3.4] });
    b.shed(2.6, 2.0, 0.5, P.thatchOld, { at: [sx, 1.9, -3.4], high: '+z' });
    b.box(0.3, 0.9, 0.3, P.greyBrickDark, { at: [sx + 0.6, 2.2, -3.2] });
    const rows: number[] = [];
    for (let i = 0; i < 4; i++) {
      const z = -5.4 - i * 0.7;
      quad(rows, [xs[0] + 0.4, 0.07, z - 0.18], [xs[1] - 0.4, 0.07, z - 0.18], [xs[1] - 0.4, 0.07, z + 0.18], [xs[0] + 0.4, 0.07, z + 0.18]);
    }
    b.lasting(() => { soup(b, rows, P.leafDark); });
    b.lasting(() => { b.blob(1.2, P.bamboo, { at: [-11.6, 2.6, -6.5], stretch: [0.9, 2.4, 0.9] }); });
    b.lasting(() => { b.blob(1.0, tint(P.bamboo, -0.05), { at: [-12.1, 2.0, -5.0], stretch: [0.9, 2.2, 0.9] }); });

    // washing hung on a bamboo pole between two forked props in the lane
    b.loose(() => { for (const x of [RX - 4, RX + 1]) b.beam([x, 0, ZF + 2.4], [x, 2.1, ZF + 2.4], 0.06, 0.06, P.bamboo); });
    washing(b, [RX - 4, 2.05, ZF + 2.4], [RX + 1, 2.05, ZF + 2.4], 4, [P.doorBlue, P.limewash, mix(P.doorBlue, P.white, 0.5), P.leafAutumn]);

    b.collider(W + 1.8, D + 1.6, { at: [RX, 0, zc] });
    b.collider(23.6, 0.4, { at: [0, 0, yb] });
  },
};
