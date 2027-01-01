import { P, mix, tint, type BuildingDef } from '@ah/kit';
import { CANAL, boxes, canal, patch, sampan, wallRects, washing, type BoxSpec, type Rect } from './shared';

/*
 * A Ming weavers' row built as one: one-bay houses side by side, each a two-storey front range with
 * shutter boards below and a lattice gallery above, a narrow skywell, a tall loom room, and a rear
 * range whose upper floor projects over the canal on timber struts, with steps down to the water.
 * Three ridges one behind another, the loom room's the highest; fire gables close the front range.
 */

const W = 24; // the row between the fire gables
const ZF = 7.3; // the lane front
const Z1 = 3.6; // back of the front range
const Z2 = 2.2; // front of the loom room (the skywell between)
const Z3 = -2.6; // back of the loom room, front of the rear range
const ZR = -5.6; // the rear wall at ground level, on the canal wall
const FACE = -5.9; // the face of the canal wall
const EDGE = -3.9; // the outline of the cut, under the rear range
const OVER = -6.45; // the rear upper floor's back wall, out over the water

const G = 2.9; // ground storey of the front range
const EF = 5.2; // front range eave
const EL = 5.9; // loom room eave
const ER = 5.0; // rear range eave
const UR = 2.75; // rear upper floor

export const weaversRow: BuildingDef = {
  id: 'weavers-row',
  name: 'Weavers’ row on the canal',
  style: 'Ming, Jiangnan',
  date: 'c. 1550',
  summary:
    'By the sixteenth century Suzhou was the silk-weaving capital of China, and late Ming writers say that the households of the eastern half of the city lived by the loom. The loom owners put up the capital and hired weavers worked for a day wage; men without a regular master waited at dawn at certain bridges to be taken on. ' +
    'Their houses were rows of one-bay units built as one: a shop or workroom behind shutter boards on the lane with a lattice-fronted room above, a narrow skywell for light, a tall loom room high enough for a drawloom, and a rear range over the canal, its upper floor jutting over the water on struts. ' +
    'In 1601, when the eunuch tax commissioner Sun Long laid a new tax on every loom and every bolt of cloth, the weavers rose under Ge Cheng, attacked his tax collectors and drove him from the city; Ge Cheng gave himself up and was held in prison for years before he was freed.',
  materials: ['China fir, oiled and lacquered', 'grey brick, whitewashed', 'small grey tiles', 'grey limestone canal wall', 'paper and oyster-shell panes'],
  lookFor: [
    { label: 'Shutter boards', note: 'Boards slotted between a sill and a head beam close the ground floor at night and are lifted out by day to open the room to the lane.', at: [-9.6, 1.4, ZF + 0.15] },
    { label: 'Lattice gallery', note: 'The upper front is a band of lattice windows, pasted with paper or set with oyster shell, over a little pent roof that keeps rain off the boards.', at: [-2.4, G + 1.4, ZF + 0.2] },
    { label: 'Loom room', note: 'The tallest of the three roofs covers a single high room: a drawloom stood about four metres tall, with a boy perched on top pulling the pattern cords.', at: [0, EL + 1.9, (Z2 + Z3) / 2] },
    { label: 'Upper floor over the water', note: 'At the back the upper floor is carried out over the canal on timber struts, gaining a little room where land was dear.', at: [4.8, UR - 0.3, OVER + 0.1] },
    { label: 'Steps down to the canal', note: 'Stone steps down the canal wall, for loading silk and yarn onto boats, drawing water and washing.', at: [6.0, -0.6, FACE - 0.6] },
  ],
  modelledOn:
    'No Ming weavers’ row survives. A typical row, after the canal-side houses of Pingjiang Road and Shantang Street, Suzhou, which are mostly of the Qing and later',
  build(b) {
    const n = b.variant === 0 ? 5 : b.pick([4, 5, 5, 6]);
    const u = W / n;
    const xs = Array.from({ length: n + 1 }, (_, i) => -W / 2 + i * u);
    const mids = xs.slice(0, n).map((x) => x + u / 2);
    const wood = b.pick([P.lacquerBrown, mix(P.lacquerBrown, P.tungOilWood, 0.3)]);
    const board = mix(wood, P.tungOilWood, 0.25);
    const plaster = b.pick([P.whitewash, P.whitewashAged, mix(P.whitewash, P.whitewashAged, 0.5)]);
    const tile = P.greyTile;
    const roofO = { sag: 0.35, upturn: 0.12, sweep: 0.4, ridgeEnds: 'none' as const, ridgeColor: P.greyTileLight, wall: plaster, segs: 3 };

    // ---- the canal behind, its grey limestone wall, a boat at the steps
    canal(b, { edge: EDGE, face: FACE, stone: P.qingLimestone });
    const stepX = b.variant === 0 ? 6.0 : mids[b.pick([0, n - 1])];
    b.stairs(1.0, 1.45, 3.0, 8, tint(P.qingLimestone, 0.04), { at: [stepX, CANAL.water - 0.3, FACE - 0.5], rotY: -Math.PI / 2 });
    b.box(1.3, CANAL.water - 0.3 + CANAL.depth, 1.0, P.qingLimestone, { at: [stepX - 2.15, -CANAL.depth, FACE - 0.5], jitter: false });
    sampan(b, [stepX - 5.2, CANAL.water - 0.28, -7.9], 0, {});

    // ---- the lane: granite slabs
    patch(b, 25.8, 8.95 - ZF, mix(P.jinshanGranite, P.gravel, 0.3), [0, (ZF + 8.95) / 2], 0.05);

    // ---- the three ranges: walls, floors and roofs
    const FD = ZF - Z1;
    const LD = Z2 - Z3;
    const fc = (ZF + Z1) / 2;
    const lc = (Z2 + Z3) / 2;
    // front range
    b.box(W, EF, FD, plaster, { at: [0, 0, fc] });
    b.curvedRoof(W, FD, 1.35, tile, { at: [0, EF, fc], form: 'yingshan', overhang: 0.75, ...roofO });
    for (const s of [-1, 1]) {
      b.stepGable(FD, EF, EF + 1.35, plaster, { at: [s * (W / 2 - 0.15), 0, fc], facing: s > 0 ? '+x' : '-x', steps: 3, sag: 0.35 });
    }
    // loom room: one tall storey
    b.box(W, EL, LD, plaster, { at: [0, 0, lc] });
    b.curvedRoof(W, LD, 1.8, tile, { at: [0, EL, lc], form: 'yingshan', overhang: 0.55, ...roofO });
    // rear range: the ground floor on the canal wall, the upper floor out over the water
    const RD = Z3 - ZR;
    b.box(W, UR, RD, plaster, { at: [0, 0, (Z3 + ZR) / 2] });
    b.box(W, 0.22, Z3 - OVER, wood, { at: [0, UR - 0.22, (Z3 + OVER) / 2] });
    b.box(W, ER - UR, Z3 - OVER, plaster, { at: [0, UR, (Z3 + OVER) / 2] });
    b.curvedRoof(W, Z3 - OVER, 1.15, tile, { at: [0, ER, (Z3 + OVER) / 2], form: 'yingshan', overhang: 0.5, ...roofO });

    // ---- the front: posts at the party walls, shutter boards, a pent roof, the lattice gallery
    const posts: BoxSpec[] = [];
    for (const x of xs) posts.push([x, 0.25, ZF + 0.06, 0.24, EF - 0.25, 0.14]);
    posts.push([0, G - 0.25, ZF + 0.07, W, 0.25, 0.16]); // head beam over the boards
    posts.push([0, G + 0.45, ZF + 0.06, W, 0.12, 0.12]); // sill rail of the gallery
    posts.push([0, EF - 0.22, ZF + 0.06, W, 0.22, 0.14]); // wall plate
    boxes(b, posts, wood);
    boxes(b, [[0, 0, ZF + 0.08, W + 0.3, 0.25, 0.2]], P.qingLimestone); // stone sill
    const boards: Rect[] = [];
    const seams: Rect[] = [];
    const opens: Rect[] = [];
    mids.forEach((c, i) => {
      const w = u - 0.3;
      const h = G - 0.5;
      // one bay in three stands open by day, its boards stacked inside
      const open = b.variant === 0 ? i === 1 || i === 3 : b.chance(0.4);
      if (open) {
        opens.push([c, 0.25, w, h]);
        return;
      }
      boards.push([c, 0.25, w, h]);
      const k = Math.round(w / 0.32);
      for (let j = 1; j < k; j++) seams.push([c - w / 2 + (w * j) / k, 0.27, 0.025, h - 0.04]);
    });
    wallRects(b, boards, board, [0, 0, ZF], '+z', 0.05);
    wallRects(b, seams, tint(board, -0.14), [0, 0, ZF], '+z', 0.065);
    wallRects(b, opens, P.lacquerBlack, [0, 0, ZF], '+z', 0.03, { glow: false });
    // a loom bench and stacked boards just inside an open bay
    b.loose(() => { for (const r of opens) boxes(b, [[r[0] + r[2] / 2 - 0.4, 0, ZF - 0.05, 0.5, 1.8, 0.12]], tint(board, 0.05)); });
    b.eaveSkirt(W, FD, 0.85, 0.42, tile, { at: [0, G + 0.02, fc], only: ['+z'], sag: 0.3, upturn: 0.05, segs: 2, ridgeColor: P.greyTileLight });
    // the gallery: boarded below the sill rail, a lattice in every bay above
    wallRects(b, mids.map((c): Rect => [c, G + 0.05, u - 0.3, 0.45]), board, [0, 0, ZF], '+z', 0.04);
    for (const c of mids) {
      b.lattice(u - 0.45, EF - G - 0.95, wood, { at: [c, G + 0.6, ZF], facing: '+z', pattern: 'grid', cells: [Math.round((u - 0.45) / 0.42), 3], backing: b.chance(0.5) ? P.paperWindow : P.shellWindow });
    }

    // ---- the skywell: paved, split by low party walls, the loom room's tall paper front facing it
    patch(b, W, Z1 - Z2, tint(P.qingLimestone, 0.05), [0, (Z1 + Z2) / 2], 0.06);
    boxes(b, xs.slice(1, -1).map((x): BoxSpec => [x, 0, (Z1 + Z2) / 2, 0.24, 3.6, Z1 - Z2]), plaster);
    wallRects(b, mids.map((c): Rect => [c, 0.9, u - 0.7, EL - 1.6]), P.paperWindow, [0, 0, Z2], '+z', 0.04);
    const lf: BoxSpec[] = [];
    for (const c of mids) {
      lf.push([c, 0.85, Z2 + 0.06, u - 0.6, 0.1, 0.1]);
      lf.push([c, EL - 0.75, Z2 + 0.06, u - 0.6, 0.12, 0.1]);
      for (const k of [-1, 0, 1]) lf.push([c + (k * (u - 0.7)) / 3, 0.9, Z2 + 0.06, 0.07, EL - 1.6, 0.08]);
    }
    for (const x of xs) lf.push([x, 0, Z2 + 0.06, 0.24, EL - 0.1, 0.14]);
    boxes(b, lf, wood);

    // ---- the canal front: a door to the steps, small windows below, the jutting upper floor
    b.box(1.0, 2.05, 0.08, P.lacquerBlack, { at: [stepX - 1.2, 0.05, ZR - 0.02] });
    b.box(1.2, 0.12, 0.3, tint(P.qingLimestone, 0.06), { at: [stepX - 1.2, 2.1, ZR - 0.12] });
    for (const c of mids) {
      if (Math.abs(c - stepX) < 0.1) continue;
      b.lattice(0.9, 0.7, wood, { at: [c, 1.2, ZR], facing: '-z', pattern: 'bars', cells: [5, 1], backing: P.windowDark });
    }
    // the upper floor's timber front, its lattice, the struts under it
    wallRects(b, [[0, UR, W, ER - UR]], board, [0, 0, OVER], '-z', 0.03);
    const up: BoxSpec[] = [];
    for (const x of xs) {
      up.push([x, UR - 0.22, OVER - 0.06, 0.22, ER - UR + 0.22, 0.12]);
    }
    up.push([0, UR - 0.3, OVER - 0.08, W, 0.3, 0.16]);
    boxes(b, up, wood);
    for (const c of mids) {
      b.lattice(Math.min(2.6, u - 1.0), 1.05, wood, { at: [c, UR + 0.8, OVER - 0.03], facing: '-z', pattern: 'grid', cells: [6, 3], backing: P.paperWindow });
    }
    for (const x of xs) {
      // a strut from the wall to the end of each floor beam, and the beam end itself
      const xx = Math.max(-W / 2 + 0.2, Math.min(W / 2 - 0.2, x));
      b.beam([xx, 1.35, ZR - 0.02], [xx, UR - 0.2, OVER + 0.12], 0.14, 0.14, wood);
      b.box(0.18, 0.22, ZR - OVER + 0.1, wood, { at: [xx, UR - 0.44, (ZR + OVER) / 2 - 0.02] });
    }
    // washing on a pole run out from an upper window over the water
    washing(b, [mids[n - 2] - 0.6, UR + 0.9, OVER - 0.05], [mids[n - 2] - 0.6, UR + 0.6, OVER - 1.9], 3);

    b.collider(W + 0.8, ZF - OVER + 0.3, { at: [0, 0, (ZF + OVER) / 2] });
  },
};
