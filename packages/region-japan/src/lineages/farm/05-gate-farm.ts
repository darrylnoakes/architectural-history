import { P, mix, pine, stoneLantern, tint, type Builder, type BuildingDef } from '@ah/kit';
import { barred, bamboo, farmer, fieldGrid, flats, kura, patch, persimmon, screen, vegetables, well } from './shared';

/*
 * The house of a village headman. A long tiled gatehouse closes the front; behind it a working yard in
 * front of the kitchen end and, walled off, a garden in front of the parlour. The big thatched roof
 * has a tiled pent roof all round. Behind: the white storehouse and the old parents' house.
 */

const HX = 1.6;
const HZ = -2.6;
const W = 17.0;
const D = 8.6;
const G = 1.5; // the depth of the aisle under the tiled pent roof
const WALL = 3.6; // where the thatch starts
const LOW = 2.55; // the outer wall under the pent roof
const FLOOR = 0.55;
const GZ = 13.6; // the gatehouse
const GD = 3.4;
const GH = 2.75;

/** A tiled pent-roofed or gabled outbuilding roof with quiet lines. */
function tileGable(b: Builder, w: number, d: number, h: number, at: [number, number, number], wall: number, rotY = 0): void {
  b.curvedRoof(w, d, h, P.ibushiTile, { at, rotY, form: 'xuanshan', overhang: 0.6, verge: 0.4, sag: 0.06, ridgeH: 0.3, ridgeEnds: 'oni', ridgeColor: P.ibushiTileOld, hips: true, wall, segs: 2, thick: 0.12 });
}

export const gateFarm: BuildingDef = {
  id: 'gate-farm',
  name: 'Headman’s farmhouse',
  style: 'Late Edo, rich farmer’s house',
  date: 'c. 1830',
  summary:
    'The house of the village headman, who assessed and delivered the lord’s rice tax, kept the registers and answered for his neighbours. His rank shows in things an ordinary farmer was not allowed: a gatehouse, a tiled roof and a formal entrance for the officials who came to call. ' +
    'The great thatch is still that of a farmhouse, but a tiled roof now runs all round under it and widens the rooms on every side. ' +
    'Thick white storehouses keep rice, records and wedding goods from fire, a walled garden lies in front of the parlour, and the retired parents have a small house of their own.',
  materials: ['reed thatch', 'smoked grey pantiles', 'white lime plaster and black boarding', 'cedar and zelkova', 'granite'],
  modelledOn:
    'No single house. The thatched core with tiled lower roofs on all four sides and the wide yard with its front gate and storehouse follow the Nakamura house at Yagihama, Nagahama, whose family served the lord as local agents (daikan); gatehouses with rooms on either side stand at many large farms of the province.',
  influences: ['pantile'],
  lookFor: [
    { label: 'Row-house gate (nagaya-mon)', note: 'A gate passage through a long building, with a servant’s room and stores for tools and grain on either side. For a farmer it needed permission.', at: [-3.4, 2.0, 15.6] },
    { label: 'Tiled roof under the thatch', note: 'Light pantiles cover the low rooms round the core. Tile is safer than thatch from sparks and lasts longer, and it advertised money.', at: [HX + 5.2, 2.9, HZ + 6.4] },
    { label: 'Formal entrance (shikidai)', note: 'A low board step under its own gable, for the lord’s officials; the family used the kitchen door to its left.', at: [HX + 0.1, 1.2, HZ + 6.9] },
    { label: 'Storehouse (kura)', note: 'Earth walls more than twenty centimetres thick, coated with lime plaster, with a door like a safe: fireproof, cool and dry.', at: [13.0, 3.4, -9.4] },
    { label: 'Walled garden', note: 'A trained pine, rocks, a lantern and raked ground, seen from the parlour veranda and closed off from the dust and hens of the farmyard.', at: [11.4, 3.4, 7.2] },
  ],
  build(b) {
    const timber = tint(P.sugiBoard, -0.1);
    const board = P.yakisugi;
    const plaster = P.shikkui;

    // ---- the fields, down the left side
    fieldGrid(b, [-16.6, -11.4], [-15.5, -7.8, 0.2, 7.8, 15.5], [['green'], ['green'], ['flooded'], ['green']], { w: 0.65 });

    // ---- the ground: yard, garden, back court
    patch(b, 13.0, 9.6, mix(P.earth, P.sand, 0.5), [-4.2, 7.2]);
    patch(b, 11.4, 10.2, mix(P.moss, P.earth, 0.25), [10.5, 9.3], 0.035);
    patch(b, 27.0, 6.2, mix(P.earth, P.sand, 0.3), [2.8, -12.0]);

    // ---- the house: the core that carries the thatch
    b.group({ at: [HX, 0, HZ] }, () => {
      const X = W / 2;
      const Z = D / 2;
      b.box(W, WALL, D, tint(P.tsuchikabe, 0.02));
      b.thatchRoof(W, D, 5.2, tint(P.kayaThatchOld, 0.03), { at: [0, WALL, 0], form: 'irimoya', overhang: 0.85, thick: 0.75, gableAt: 0.6, ridge: 'boards', ridgeColor: P.ibushiTileOld, wall: plaster });
      // the aisles all round, and their tiled roof
      const ow = W + G * 2;
      const od = D + G * 2;
      const X2 = ow / 2;
      const Z2 = od / 2;
      b.eaveSkirt(W, D, G + 0.95, 0.98, P.ibushiTile, { at: [0, LOW - 0.12, 0], sag: 0.06, thick: 0.12, segs: 2, soffit: P.sugiBoard, ridgeColor: P.ibushiTileOld });
      // back and sides: plaster over black boards
      b.box(ow, LOW - 0.1, 0.12, plaster, { at: [0, 0.1, -Z2] });
      b.box(ow + 0.04, 1.15, 0.18, board, { at: [0, 0.1, -Z2] });
      for (const s of [1, -1]) {
        const len = s < 0 ? od : od * 0.55;
        const zc = s < 0 ? 0 : -od * 0.225;
        b.box(0.12, LOW - 0.1, len, plaster, { at: [s * X2, 0.1, zc] });
        b.box(0.18, 1.15, len, board, { at: [s * X2, 0.1, zc] });
      }
      const bay = ow / 10;
      const px = (i: number) => -X2 + bay * i;
      for (let i = 0; i <= 10; i++) for (const s of [1, -1]) b.box(0.16, LOW, 0.16, timber, { at: [px(i), 0, s * Z2], jitter: false });
      for (const z of [-Z2 / 2, 0, Z2 / 2]) for (const s of [1, -1]) b.box(0.16, LOW, 0.16, timber, { at: [s * X2, 0, z], jitter: false });
      b.box(ow + 0.2, 0.18, 0.18, timber, { at: [0, LOW - 0.12, Z2], jitter: false });
      // the front, left to right: a stable window, the kitchen door, lattice, the entrance, the mat rooms
      b.box(bay * 4, LOW - 0.1, 0.12, plaster, { at: [px(2), 0.1, Z2 - 0.02] });
      b.box(bay * 4, 0.8, 0.17, board, { at: [px(2), 0.1, Z2 - 0.02] });
      barred(b, 1.5, 0.8, [px(0.5), 1.15, Z2 + 0.05], '+z', timber);
      b.panel(1.7, 2.0, P.windowDark, { at: [px(2), 0.04, Z2], facing: '+z', depth: 0.09, glow: false });
      b.box(1.0, 1.95, 0.07, tint(P.sugiBoard, 0.02), { at: [px(2) - 0.75, 0.06, Z2 + 0.17], jitter: false });
      b.lattice(1.6, 1.15, timber, { at: [px(3.25), 0.95, Z2 + 0.05], facing: '+z', preset: 'koshi', cells: [11, 1] });
      // the raised rooms from bay 4 on
      b.box(bay * 6, 0.12, G, tint(P.hinokiAged, -0.05), { at: [px(7), FLOOR - 0.12, Z + G / 2] });
      b.box(bay * 6, 0.3, 0.06, timber, { at: [px(7), LOW - 0.38, Z2], jitter: false });
      b.box(bay * 6, FLOOR - 0.14, 0.05, tint(P.sugiBoard, -0.16), { at: [px(7), 0.02, Z2 - 0.12], jitter: false });
      const h = LOW - 0.38 - FLOOR;
      const half = bay / 2 - 0.09;
      for (let i = 6; i < 10; i++) for (const s of [-1, 1]) screen(b, half, h, [px(i + 0.5) + (s * half) / 2, FLOOR, Z2 - 0.02], '+z');
      for (let i = 0; i < 2; i++) for (const s of [-1, 1]) screen(b, od * 0.2125 / 2, h, [X2, FLOOR, Z2 * 0.1 + od * 0.1125 + i * od * 0.225 + s * od * 0.053], '+x');
      b.box(0.06, 0.3, od * 0.45, timber, { at: [X2, LOW - 0.38, Z2 - od * 0.225], jitter: false });
      b.box(0.05, FLOOR - 0.14, od * 0.45, tint(P.sugiBoard, -0.16), { at: [X2 - 0.1, 0.02, Z2 - od * 0.225], jitter: false });
      b.veranda(bay * 4, od, 0.7, tint(P.hinokiAged, -0.05), { at: [px(8), 0, 0], h: FLOOR - 0.06, steps: [{ side: '+z', at: 0, w: 1.3, kind: 'stone' }] });
      // the formal entrance: a board step under a gable of its own
      const ex = px(5);
      b.panel(bay * 1.9, h + 0.05, P.windowDark, { at: [ex, FLOOR, Z2 - 0.08], facing: '+z', depth: 0.02, glow: false });
      for (const s of [-1, 1]) screen(b, bay * 0.5, h, [ex + s * bay * 0.7, FLOOR, Z2 - 0.02], '+z');
      b.box(2.7, 0.32, 1.0, tint(P.hinokiAged, -0.02), { at: [ex, 0, Z2 + 0.62] });
      b.box(3.1, 0.14, 0.8, P.ishigaki, { at: [ex, 0, Z2 + 1.6] });
      for (const s of [-1, 1]) b.box(0.18, 2.5, 0.18, tint(P.keyaki, -0.06), { at: [ex + s * 1.55, 0, Z2 + 1.35], jitter: false });
      b.box(3.5, 0.22, 0.18, tint(P.keyaki, -0.06), { at: [ex, 2.4, Z2 + 1.35], jitter: false });
      b.chidori(4.2, 3.0, 1.15, P.ibushiTile, { at: [ex, 2.62, Z2 + 0.55], barge: timber, wall: plaster, ridge: P.ibushiTileOld });
      // back openings
      barred(b, 1.7, 0.7, [px(1.5), 1.5, -Z2 - 0.06], '-z', timber);
      b.panel(1.2, 1.9, tint(P.sugiBoard, -0.02), { at: [px(3), 0.1, -Z2 - 0.06], facing: '-z', depth: 0.08 });
      for (const i of [5.5, 7.5]) screen(b, 1.7, 0.75, [px(i), 1.4, -Z2 - 0.09], '-z', { cols: 5, rows: 3, lower: 0 });
      barred(b, 1.4, 0.7, [-X2 - 0.09, 1.4, 1.4], '-x', timber);
      // smoke gablet lit a little by the kitchen stove at night
      b.light([px(2), 0, Z2 + 1.0], 2.4, 0xffa050);
    });
    b.collider(W + G * 2, D + G * 2, { at: [HX, 0, HZ] });

    // ---- the gatehouse along the front: rooms, the passage, rooms
    b.group({ at: [-1.2, 0, GZ] }, () => {
      const gw = 18.6;
      const open = 3.0;
      const gx = -2.2; // the passage, in line with the yard
      const parts: [number, number][] = [[-gw / 2, gx - open / 2], [gx + open / 2, gw / 2]];
      for (const [x0, x1] of parts) {
        const w = x1 - x0;
        const c = (x0 + x1) / 2;
        b.box(w, 0.25, GD + 0.1, P.ishigaki, { at: [c, 0, 0], jitter: false });
        b.box(w, GH - 0.25, GD, plaster, { at: [c, 0.25, 0] });
        b.box(w + 0.04, 1.2, GD + 0.08, board, { at: [c, 0.25, 0] });
        // battens on the boarding, both faces
        const n = Math.round(w / 0.5);
        for (const f of ['+z', '-z'] as const) flats(b, Array.from({ length: n + 1 }, (_, i) => [-w / 2 + (w * i) / n, 0, 0.05, 1.2] as [number, number, number, number]), tint(board, 0.08), [c, 0.25, (f === '+z' ? 1 : -1) * (GD / 2 + 0.04)], f, 0.02);
        b.box(0.24, GH, 0.24, tint(P.keyaki, -0.1), { at: [x0 === -gw / 2 ? x1 : x0, 0, 0.6], jitter: false });
        b.box(0.2, GH, GD + 0.06, timber, { at: [x0 === -gw / 2 ? x1 : x0, 0, 0], jitter: false });
      }
      for (const x of [-7.4, 2.4, 6.2]) barred(b, 1.3, 0.55, [x, 1.75, GD / 2 + 0.01], '+z', timber, 0.16);
      for (const x of [-6.6, 3.0, 6.6]) b.panel(1.1, 1.85, tint(P.sugiBoard, 0.0), { at: [x, 0.25, -GD / 2], facing: '-z', depth: 0.1 });
      // the big leaves, thrown open against the sides of the passage, and the beam over
      b.sym((s) => b.box(0.09, 2.35, 1.3, tint(P.keyaki, -0.04), { at: [gx + s * (open / 2 - 0.16), 0.08, -0.35], jitter: false }));
      b.box(open + 0.3, 0.34, 0.3, tint(P.keyaki, -0.1), { at: [gx, GH - 0.34, 0.6], jitter: false });
      b.box(open, 0.1, GD, P.sugiBoard, { at: [gx, GH - 0.1, 0], jitter: false });
      patch(b, open, GD + 1.2, P.paving, [gx, 0], 0.05);
      tileGable(b, gw, GD, 1.3, [0, GH, 0], plaster);
      for (const [x0, x1] of parts) b.collider(x1 - x0, GD, { at: [-1.2 + (x0 + x1) / 2, 0, GZ] });
    });

    // ---- the boundary wall: earth and plaster with a tiled cap
    b.plasterWall(8.3, 1.7, { at: [12.2, 0, 14.6], color: P.shikkuiAged, t: 0.35 });
    b.plasterWall(29.6, 1.7, { at: [16.4, 0, -0.2], facing: '+x', color: P.shikkuiAged, t: 0.35 });
    b.plasterWall(27.0, 1.7, { at: [2.9, 0, -15.3], facing: '-z', color: P.shikkuiAged, t: 0.35 });
    b.plasterWall(27.4, 1.7, { at: [-10.6, 0, -1.6], facing: '-x', color: P.shikkuiAged, t: 0.35 });
    // the garden wall, with a small gate from the entrance court
    b.plasterWall(7.4, 1.6, { at: [4.7, 0, 8.0], facing: '-x', color: P.jurakuWall, t: 0.25, cap: 'tile', gate: { w: 1.1, at: 1.6, h: 2.0 } });

    // ---- the garden before the parlour
    b.box(6.4, 0.05, 3.2, P.rakedGravel, { at: [9.4, 0.02, 6.4], jitter: false });
    for (let i = 0; i < 5; i++) b.box(6.4, 0.03, 0.06, tint(P.rakedGravel, -0.07), { at: [9.4, 0.06, 5.1 + i * 0.62], jitter: false });
    pine(b, 4.6, [12.2, 0, 9.4], { seed: 4, rotY: 2.7 });
    for (const [x, z, r] of [[13.6, 8.2, 0.7], [11.2, 10.2, 0.5], [14.4, 9.8, 0.45], [6.6, 10.4, 0.5]] as const) b.blob(r, P.ishigaki, { at: [x, r * 0.35, z], stretch: [1.2, 0.8, 1], detail: 0 });
    for (const [x, z, r] of [[7.8, 10.9, 0.7], [9.4, 11.2, 0.55], [14.9, 6.0, 0.7], [14.6, 11.4, 0.8]] as const) b.blob(r, tint(P.leafDark, 0.02), { at: [x, r * 0.5, z], stretch: [1.3, 0.8, 1.2] });
    stoneLantern(b, 'kasuga', [6.8, 0, 9.0], { h: 1.7, lit: true });
    for (const [x, z] of [[5.6, 9.7], [6.3, 8.0], [6.9, 6.9], [7.5, 5.6]]) b.cyl(0.32, 0.09, P.ishigaki, { at: [x, 0, z], segs: 6 });

    // ---- the storehouses at the back right, and the parents' house at the back left
    kura(b, 5.4, 4.2, 4.6, [13.0, 0, -12.0], 0, {});
    b.collider(5.6, 4.4, { at: [13.0, 0, -12.0] });
    b.group({ at: [-6.6, 0, -12.6] }, () => {
      b.raisedFloor(5.4, 3.6, 0.45, tint(P.hinokiAged, -0.05), { square: true, r: 0.07, stones: P.ishigaki, xs: [-2.7, 0, 2.7], zs: [-1.8, 1.8] });
      b.box(5.4, 2.0, 3.6, P.jurakuWall, { at: [0, 0.45, 0] });
      for (const x of [-2.7, 0, 2.7]) for (const s of [1, -1]) b.box(0.13, 2.0, 0.13, timber, { at: [x, 0.45, s * 1.8], jitter: false });
      for (const x of [-2.0, -0.7, 0.7, 2.0]) screen(b, 1.25, 1.7, [x, 0.46, 1.82], '+z');
      b.veranda(5.4, 3.6, 0.7, tint(P.hinokiAged, -0.05), { h: 0.4 });
      tileGable(b, 5.4, 3.6, 1.1, [0, 2.5, 0], P.jurakuWall);
    });
    b.collider(5.4, 3.6, { at: [-6.6, 0, -12.6] });

    // ---- the yard: well, vegetables at the back, a tree, people
    well(b, [-8.8, 0, 4.4], { roof: P.ibushiTile, stone: true });
    vegetables(b, 0.4, 8.6, -14.6, -10.6);
    persimmon(b, 5.2, [-8.6, 0, 9.4], { leaf: true, fruit: false, seed: 2 });
    bamboo(b, [15.2, 0, -7.0], 5.5, 3);
    farmer(b, [-4.4, 0, 8.0], 2.8);
    farmer(b, [-2.6, 0, 6.6], -0.7, { color: P.norenBrown, hat: false });
    b.loose(() => {
      for (const [x, z] of [[1.6, 10.6], [2.4, 10.4], [2.0, 9.6]]) b.log(0.3, 0.75, tint(P.paddyStubble, -0.02), { at: [x, 0, z], segs: 7 }); // straw rice bales
      b.log(0.3, 0.75, tint(P.paddyStubble, 0.02), { at: [2.0, 0.52, 10.4], segs: 7 });
    });
  },
};
