import { P, datePalm, donkey, mix, tint, type Builder, type BuildingDef } from '@ah/kit';
import { Bag, DARK, EMBER, STILL, bars, boxes, ground, heap, mudBlock, mudTone, mudWall, panes, pots, ring, wellHead, yard, type Bx, type P2, type V } from './shared';

/*
 * A house on a walled yard, 32 x 30: the dwelling of two storeys at the back left, the long weaving
 * room beside it (its roof comes off in the cutaway), the dyers' bench down the right-hand side.
 */
const RED = 0xa8433a, INDIGO = 0x34507a, WELD = 0xd9a93f, PURPLE = 0x6b3a55, GREEN = 0x5b7f4e, CREAM = 0xe9dfc6;
const DYES = [RED, WELD, INDIGO, PURPLE, GREEN, 0xc9785c];

/** A pit loom: the warp stretched low over a pit in the floor, the weaver's bench, the hanging heddles. */
function loom(b: Builder, x: number, z: number, cloth: number, F: Bag, W: Bag, D: Bag): void {
  D.box(x, 0.05, z + 0.95, 1.1, 0.03, 0.7);
  F.box(x, 0, z + 1.5, 1.5, 0.4, 0.35);
  for (const s of [-1, 1]) F.bar([x + s * 0.75, 0, z + 0.6], [x + s * 0.75, 0.6, z + 0.6], 0.12).bar([x + s * 0.75, 0, z - 1.7], [x + s * 0.75, 0.6, z - 1.7], 0.12).bar([x + s * 0.75, 0, z - 0.3], [x + s * 0.75, 1.9, z - 0.3], 0.1);
  F.bar([x - 0.85, 0.55, z + 0.6], [x + 0.85, 0.55, z + 0.6], 0.13).bar([x - 0.85, 0.55, z - 1.7], [x + 0.85, 0.55, z - 1.7], 0.13).bar([x - 0.85, 1.86, z - 0.3], [x + 0.85, 1.86, z - 0.3], 0.1);
  W.quad([x - 0.6, 0.62, z - 0.2], [x + 0.6, 0.62, z - 0.2], [x + 0.6, 0.62, z - 1.7], [x - 0.6, 0.62, z - 1.7]);
  W.box(x, 0.75, z - 0.28, 1.2, 0.65, 0.04).box(x, 0.75, z - 0.44, 1.2, 0.65, 0.04);
  boxes(b, [[x, 0.6, z + 0.2, 1.2, 0.03, 0.8]], cloth, STILL);
  boxes(b, [[x, 0.63, z + 0.36, 1.2, 0.02, 0.14], [x, 0.63, z + 0.02, 1.2, 0.02, 0.1]], cloth === CREAM ? PURPLE : CREAM, STILL);
}

export const weavingHouse: BuildingDef = {
  id: 'weaving-house',
  name: 'Weavers’ and dyers’ house',
  style: 'Late antique and early Islamic mud-brick workshop',
  date: 'c. AD 500',
  summary:
    'A family of weavers with hired hands. Four looms stand in one long room, warp low and level, and the weavers sit with their feet in pits in the floor. Wool is dyed in the yard and beaten in as bands and roundels on plain linen, for tunics, curtains and church hangings. ' +
    'Upper Egypt sold cloth abroad under the Romans and under the caliphs alike, and papyri record weavers’ contracts, taxes and guilds. ' +
    'These “Coptic” textiles were made and worn by people of every faith. The Arab governors of the 640s took over a trade that went on with little change.',
  materials: ['mud brick and mud plaster', 'palm logs', 'lime-plastered brick vats', 'linen and wool', 'madder, indigo (woad) and weld'],
  modelledOn:
    'No weaver’s house is known on this bend. The evidence is the cloth itself, thousands of pieces from cemeteries at Akhmim, 100 km and more down river, dug mostly with little record from the 1880s; loom pits and tools in monks’ dwellings on the west bank at Thebes; and papyri. The house is a generic one of the time and the row of vats is a reconstruction.',
  lookFor: [
    { label: 'Pit looms', note: 'The weaver sits on the edge of the floor with feet in the pit, probably to work the threads; just how these looms were built is debated. Damp air near the ground is said to keep linen from snapping.', at: [-4.4, 1.9, -11.0] },
    { label: 'Dye vats', note: 'Six plastered tubs over a flue. Madder gives red, weld yellow and an indigo plant blue; red over blue makes a cheap purple.', at: [12.6, 1.25, 0.2] },
    { label: 'Skeins on the line', note: 'Wool is dyed as yarn, before weaving, so the colours sit in the pattern and not on it.', at: [0.4, 2.0, 2.2] },
    { label: 'Fulling trough', note: 'Finished cloth is trodden in water with natron or clay to clean and thicken it.', at: [5.6, 0.75, -3.4] },
    { label: 'Painted niche', note: 'A recess with a shell-shaped head and coloured bands. Household shrines like it are known from late Roman houses in Egypt.', at: [-9.2, 2.15, -3.9] },
  ],
  build(b) {
    const wall = mudTone(b), pale = mix(wall, P.limewashNile, 0.55), earth = mix(P.nileMud, P.desertSand, 0.7);
    ground(b, [[-16.2, -15.4], [16.2, -15.4], [16.2, 15.4], [-16.2, 15.4]], earth);
    yard(b, [-16.2, 16.2, -15.4, 14.4], 1.65, 0.5, wall, [['+z', 3.2, 2.4]]);
    boxes(b, [[1.75, 0, 14.15, 0.65, 2.4, 0.75], [4.65, 0, 14.15, 0.65, 2.4, 0.75], [3.2, 2.3, 14.15, 3.4, 0.2, 0.55]], pale);

    // ---- the dwelling: two storeys, whitened below
    const X0 = -15.4, X1 = -7.2, Z0 = -14.6, Z1 = -4.2;
    mudBlock(b, [X0, X1, Z0, Z1], 5.8, wall, { parapet: 0.6, logs: ['+z', '-x'] });
    b.batterWall(X1 - X0 + 0.06, 2.4, Z1 - Z0 + 0.06, pale, { at: [(X0 + X1) / 2, 0, (Z0 + Z1) / 2], batter: 0.025 });
    b.panel(1.05, 2.0, P.cedarMast, { at: [-13.0, 0, Z1 + 0.0], facing: '+z' }); b.panel(1.4, 0.16, P.palmLog, { at: [-13.0, 2.0, Z1 - 0.02], facing: '+z' });
    b.box(2.2, 0.42, 0.6, pale, { at: [-14.3 + 3.6, 0, Z1 + 0.3] });
    panes(b, [[[-13.6, 4.0, Z1 - 0.1], 0.6, 0.8], [[-11.2, 4.0, Z1 - 0.1], 0.6, 0.8], [[-8.8, 4.0, Z1 - 0.1], 0.6, 0.8]], '+z', P.windowDark, STILL);
    panes(b, [[[-13.6, 4.0, Z0 + 0.1], 0.5, 0.5], [[-9.4, 4.0, Z0 + 0.1], 0.5, 0.5]], '-z', DARK, STILL);
    panes(b, [[[X0 + 0.1, 4.0, -12], 0.5, 0.5], [[X0 + 0.1, 4.0, -7], 0.5, 0.5]], '-x', DARK, STILL);
    // the niche: bands of colour, a fluted head, a lamp on its sill; no image
    b.panel(1.0, 1.5, RED, { at: [-9.2, 0.95, Z1 - 0.02], facing: '+z', shape: 'round', ...STILL }); b.panel(0.8, 1.36, WELD, { at: [-9.2, 1.0, Z1], facing: '+z', shape: 'round', ...STILL });
    b.panel(0.62, 1.2, INDIGO, { at: [-9.2, 1.05, Z1 + 0.02], facing: '+z', shape: 'round', ...STILL });
    bars(b, [-2, -1, 0, 1, 2].map((i) => [[-9.2, 1.95, Z1 + 0.11], [-9.2 + 0.27 * Math.sin(i * 0.62), 1.95 + 0.27 * Math.cos(i * 0.62), Z1 + 0.11], 0.05, 0.03] as [V, V, number, number]), CREAM, STILL);
    b.box(0.12, 0.1, 0.1, P.windowLit, { at: [-9.2, 1.14, Z1 + 0.14], ...STILL });
    b.light([-9.2, 0, Z1 + 1.0], 2.6, 0xffb060);
    // the life of the roof: the head of the stair, cloth drying, an oven
    const roof = 6.03;
    b.box(1.7, 1.7, 2.4, wall, { at: [-8.4, 6.0, -13.2] }); b.panel(0.8, 1.45, DARK, { at: [-8.4, 6.1, -12.0], facing: '+z', ...STILL });
    b.dome(0.55, tint(wall, -0.05), { at: [-14.2, roof, -13.4], squash: 1.1, segs: 9 });
    boxes(b, [[-11.3, roof + 0.02, -12.4, 3.4, 0.03, 1.7]], CREAM); boxes(b, [[-11.3, roof + 0.05, -12.0, 3.4, 0.02, 0.2], [-11.3, roof + 0.05, -12.8, 3.4, 0.02, 0.2]], PURPLE, STILL);
    boxes(b, [[-12.6, roof + 0.02, -7.2, 2.2, 0.03, 3.0]], tint(RED, 0.04));

    // ---- the weaving room: walls, floor and looms, and a roof that lifts off
    const RX1 = 9.6, RZ1 = -7.4, h = 3.0, t = 0.5;
    const line = (p: P2, q: P2, hh = h, y = 0): void => mudWall(b, p, q, hh, t, wall, { y, wear: 0, lean: 0.01, step: 9, collide: y === 0 });
    line([X1 - 0.1, Z0 + t / 2], [RX1, Z0 + t / 2]); line([RX1 - t / 2, Z0 + t], [RX1 - t / 2, RZ1 - t]);
    // front wall with a door and four windows for the looms
    const wx = [-4.4, -1.0, 2.4, 5.6], F: P2 = [RZ1 - t / 2, 0];
    line([X1 - 0.1, F[0]], [7.3, F[0]], 1.35); line([8.5, F[0]], [RX1, F[0]], h);
    line([X1 - 0.1, F[0]], [8.5, F[0]], h - 2.1, 2.1);
    const pier = [X1 - 0.1, ...wx.flatMap((x) => [x - 0.55, x + 0.55]), 7.3];
    for (let i = 0; i < pier.length; i += 2) line([pier[i], F[0]], [pier[i + 1], F[0]], 0.8, 1.32);
    boxes(b, wx.flatMap((x) => [-0.28, 0, 0.28].map((u) => [x + u, 1.35, F[0], 0.07, 0.75, 0.07] as Bx)), P.palmLog, STILL);
    boxes(b, [[1.2, 0.01, (Z0 + RZ1) / 2, RX1 - X1 - 0.4, 0.05, RZ1 - Z0 - 0.6]], tint(earth, 0.03));
    const LF = new Bag(), LW = new Bag(), LD = new Bag();
    wx.forEach((x, i) => loom(b, x, -10.6, [CREAM, RED, CREAM, INDIGO][i], LF, LW, LD));
    b.loose(() => {
      LF.put(b, P.oak); LW.put(b, tint(CREAM, -0.02), STILL); LD.put(b, DARK, STILL);
    });
    // shelves of yarn along the back wall
    b.loose(() => {
      boxes(b, [[1.2, 0.9, Z0 + 0.75, 13, 0.06, 0.45], [1.2, 1.5, Z0 + 0.75, 13, 0.06, 0.45]], P.palmLog);
      DYES.forEach((c, i) => boxes(b, [0, 1, 2].map((k) => [-4.6 + i * 2.05 + k * 0.5, k % 2 ? 1.56 : 0.96, Z0 + 0.75, 0.4, 0.3, 0.35] as Bx), c, STILL));
    });
    b.light([1.2, 0, -9.6], 4, 0xffb060);
    if (!b.cutaway) b.mudRoof(RX1 - X1 + 0.1, RZ1 - Z0, wall, { at: [(RX1 + X1) / 2, h, (RZ1 + Z0) / 2], parapet: 0.4, spacing: 0.9, only: ['+z'] });

    // ---- the dyers' bench: six vats in one block, fires from the yard side
    const BX = 12.6, zs = [-5.0, -3.0, -1.0, 1.0, 3.0, 5.0];
    b.batterWall(2.3, 0.95, 12.6, pale, { at: [BX, 0, 0], batter: 0.06 });
    const R = new Bag();
    for (const z of zs) R.turn(BX, z, [[0.85, 0.94], [0.82, 1.16], [0.68, 1.16], [0.66, 0.98]], 12);
    R.put(b, tint(pale, 0.03));
    zs.forEach((z, i) => { new Bag().turn(BX, z, [[0.68, 1.06], [0, 1.07]], 12).put(b, tint(DYES[i], -0.03), STILL); });
    zs.forEach((z, i) => {
      b.panel(0.5, 0.45, DARK, { at: [BX - 1.14, 0, z], facing: '-x', shape: 'round', depth: 0.04, ...STILL });
      if (i % 2 === 0) b.panel(0.36, 0.2, EMBER, { at: [BX - 1.15, 0.02, z], facing: '-x', depth: 0.06, glow: true, ...STILL });
    });
    b.light([BX - 1.9, 0, 1], 5, 0xff9a4a); b.collider(2.4, 12.6, { at: [BX, 0, 0] });
    const PD = new Bag();
    for (const z of [-3, 1, 5]) PD.bar([BX - 0.3, 1.0, z], [BX - 1.0, 2.1, z + 0.5], 0.08);
    b.loose(() => PD.put(b, P.oakDark));
    // splashes on the ground in front
    DYES.slice(0, 4).forEach((c, i) => ground(b, ring(10.7, -4.2 + i * 2.6, 0.45, 0.6, 8), mix(earth, c, 0.45), 0.08));

    // ---- two basins for fulling
    const TR = new Bag();
    for (const x of [4.5, 6.7]) TR.box(x - 0.95, 0, -3.6, 0.22, 0.7, 1.9).box(x + 0.95, 0, -3.6, 0.22, 0.7, 1.9).box(x, 0, -4.5, 1.9, 0.7, 0.22).box(x, 0, -2.7, 1.9, 0.7, 0.22);
    TR.put(b, pale); boxes(b, [4.5, 6.7].map((x) => [x, 0.05, -3.6, 1.75, 0.42, 1.65] as Bx), mix(P.nileWater, CREAM, 0.4), STILL);
    heap(b, 4.5, -3.6, 0.6, 0.3, CREAM, { y: 0.42, n: 7 });
    b.collider(4.4, 2.1, { at: [5.6, 0, -3.6] });

    // ---- lines of skeins, and a line of finished hangings
    const post = new Bag(), rope = new Bag();
    for (const z of [2.2, 5.0]) for (const x of [-5.4, 0.4, 6.2]) post.bar([x, 0, z], [x, 2.15, z], 0.12);
    for (const z of [2.2, 5.0]) for (const x of [-5.4, 0.4]) rope.bar([x, 2.05, z], [x + 2.9, 1.9, z], 0.04).bar([x + 2.9, 1.9, z], [x + 5.8, 2.05, z], 0.04);
    b.loose(() => {
      post.put(b, P.palmLog); rope.put(b, P.reedMat);
    });
    b.loose(() => {
      for (let c = 0; c < 6; c++) {
        const S = new Bag();
        for (let i = 0; i < 21; i++) if ((i * 7 + Math.floor(i / 4)) % 6 === c) S.box(-4.9 + i * 0.52, 1.0 + 0.07 * Math.sin(i * 2), 2.2, 0.27, 0.95, 0.13);
        S.put(b, DYES[c], STILL);
      }
    });
    const cloth: [number, number, number, number][] = [[-3.6, 1.7, CREAM, PURPLE], [-1.3, 1.5, CREAM, RED], [2.0, 1.9, RED, WELD], [4.5, 1.6, CREAM, INDIGO]];
    b.loose(() => {
      for (const [x, w, c, d] of cloth) {
        b.box(w, 1.45, 0.05, c, { at: [x, 0.52, 5.0], ...STILL });
        boxes(b, [[x, 0.62, 5.0, w + 0.01, 0.12, 0.08], [x - w * 0.38, 0.8, 5.0, 0.13, 1.16, 0.08], [x + w * 0.38, 0.8, 5.0, 0.13, 1.16, 0.08]], d, STILL);
        for (const f of ['+z', '-z'] as const) b.panel(w * 0.32, 0, d, { at: [x, 1.05, 5.0 + (f === '+z' ? 0.02 : -0.02)], facing: f, shape: 'circle', depth: 0.03, ...STILL });
      }
    });

    // ---- well, jars, fleeces, flax, a donkey with bales
    wellHead(b, -1.6, -3.4, 0.75, 0.55, mix(P.silsilaSandstone, wall, 0.4));
    bars(b, [[[-2.7, 0, -3.4], [-2.7, 2.0, -3.4], 0.14], [[-0.5, 0, -3.4], [-0.5, 2.0, -3.4], 0.14], [[-2.9, 2.0, -3.4], [-0.3, 2.0, -3.4], 0.12]], P.palmLog);
    pots(b, [[-15.0, 0.05, -2.6], [-14.3, 0.05, -2.7], [-15.1, 0.05, -1.7]], [[0.1, 0], [0.32, 0.4], [0.28, 0.7], [0.16, 0.8], [0.2, 0.9], [0, 0.85]], P.terracotta);
    heap(b, -13.8, 3.2, 1.3, 0.75, CREAM); heap(b, -13.4, 5.8, 0.9, 0.5, 0x7a6350);
    const fx = new Bag();
    for (let i = 0; i < 7; i++) fx.turn(-14.6 + (i % 4) * 0.75, 9.4 + Math.floor(i / 4) * 0.8, [[0.34, 0.03], [0.14, 0.6], [0.3, 1.25], [0, 1.2]], 6);
    b.loose(() => fx.put(b, P.wheatStubble));
    donkey(b, [-3.4, 0.04, 10.4], 1.3, { panniers: CREAM, saddle: RED });
    datePalm(b, 7.6, [13.8, 0, 11.8], { seed: 4 });
  },
};
