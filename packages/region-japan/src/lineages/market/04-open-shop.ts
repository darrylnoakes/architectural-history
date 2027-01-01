import { P, tint, type Builder, type BuildingDef } from '@ah/kit';
import { FRONT, MARKS, boardPent, boardRoof, cloth, coil, drawers, jar, lantern, matRolls, person, shopMark, well, type Mark } from './shared';

const KEN = 1.97;
const ZF = FRONT; // the post line of the front
const EAVE1 = 2.55; // the lintel over the shop front
const EAVE = 4.0; // the main eave: the upper storey is only a low loft
const FLOOR = 0.45;
const ROOM = 4.0; // depth of the open shop

type Trade = 'cloth' | 'rope' | 'medicine';

/** One shop: x0 its left wall, `n` ken wide, the last of them the earth-floored passage to the back. */
function front(b: Builder, x0: number, n: number, depth: number, o: { trade: Trade; cloth: number; mark: Mark; wall: number; wood: number; seed: number; dy: number }): void {
  const w = n * KEN;
  const xc = x0 + w / 2;
  const zb = ZF - depth;
  const zr = ZF - ROOM;
  const { wood, wall } = o;
  const eave = EAVE + o.dy;
  const sw = (n - 1) * KEN; // the width of the raised floor
  const sx = x0 + sw / 2;

  // ---- the body behind the shop room, the loft across the whole, the end walls, a boarded foot
  b.box(w - 0.1, eave, depth - ROOM, wall, { at: [xc, 0, (zb + zr) / 2] });
  b.box(w - 0.02, 0.95, depth - ROOM + 0.05, P.sugiBoard, { at: [xc, 0, (zb + zr) / 2 - 0.025] });
  b.box(w - 0.1, eave - EAVE1, ROOM, wall, { at: [xc, EAVE1, ZF - ROOM / 2] });
  for (const x of [x0 + 0.06, x0 + w - 0.06]) {
    b.box(0.1, EAVE1, ROOM, wall, { at: [x, 0, ZF - ROOM / 2] });
    b.box(0.14, 0.95, ROOM, P.sugiBoard, { at: [x, 0, ZF - ROOM / 2] });
  }
  // ---- the frame, posts on stones
  for (let i = 0; i <= n; i++) {
    const x = x0 + 0.08 + ((w - 0.16) * i) / n;
    if (i % 2 === (n % 2) || i === 0 || i === n || i === n - 1) {
      b.box(0.16, EAVE1, 0.16, wood, { at: [x, 0.1, ZF] });
      b.box(0.3, 0.12, 0.3, P.ishigaki, { at: [x, 0, ZF] });
    }
    b.box(0.13, eave - EAVE1, 0.12, wood, { at: [x, EAVE1, ZF] });
    b.box(0.13, eave, 0.1, wood, { at: [x, 0, zb - 0.02] });
  }
  b.box(w, 0.26, 0.2, wood, { at: [xc, EAVE1 - 0.2, ZF] });
  b.box(w, 0.16, 0.16, wood, { at: [xc, eave - 0.16, ZF] });
  b.box(w, 0.14, 0.12, wood, { at: [xc, 2.3, zb - 0.03] });
  // ---- roofs: the board roof over all, a pent of boards over the shop front
  boardRoof(b, w, depth, depth * 0.2, { at: [xc, eave, (zb + ZF) / 2], overhang: 0.5, wall, seed: o.seed, rows: 4, every: 2.4 });
  boardPent(b, w - 0.06, 1.15, 0.38, { at: [xc, EAVE1 + 0.42, ZF + 0.06], seed: o.seed });
  // ---- the loft: a slit with upright bars in each bay
  for (let i = 0; i < n; i++) if (i % 2 === 0) b.lattice(KEN - 0.45, 0.55, wood, { at: [x0 + (i + 0.5) * KEN, EAVE1 + 0.62, ZF - 0.02], facing: '+z', pattern: 'bars', backing: P.windowDark, cells: [6, 1] });
  // ---- the back of the house: a kitchen door, lattice windows
  b.panel(1.4, 1.85, P.black, { at: [x0 + w - KEN / 2, 0.03, zb], facing: '-z', depth: 0.03 });
  for (let i = 0; i < n - 1; i += 2) b.lattice(KEN - 0.4, 0.95, wood, { at: [x0 + (i + 0.5) * KEN + KEN / 2, 1.1, zb], facing: '-z', preset: 'shoji', cells: [4, 3] });

  // ---- the shop room: a floor of mats to the very front, the step board where the customer sits
  b.box(sw - 0.1, FLOOR - 0.05, ROOM - 0.1, P.sugiBoard, { at: [sx, 0, ZF - ROOM / 2] });
  b.box(sw - 0.1, 0.05, ROOM - 0.75, P.tatami, { at: [sx, FLOOR - 0.05, ZF - ROOM / 2 - 0.3] });
  for (let i = 1; i < n - 1; i++) b.box(0.05, 0.012, ROOM - 0.75, P.norenIndigo, { at: [x0 + i * KEN, FLOOR, ZF - ROOM / 2 - 0.3], jitter: false });
  b.box(sw - 0.16, 0.07, 0.62, P.hinoki, { at: [sx, FLOOR - 0.05, ZF - 0.36] });
  b.box(sw - 0.4, 0.2, 0.4, P.ishigaki, { at: [sx, 0, ZF + 0.42] });
  // sliding screens to the inner room, one leaf pushed back; the passage runs on into the dark
  for (let i = 0; i < n - 1; i++) b.lattice(KEN - 0.12, 1.75, wood, { at: [x0 + (i + 0.5) * KEN, FLOOR, zr + (i % 2) * 0.05], facing: '+z', preset: 'shoji', cells: [3, 4], lower: 0.2 });
  b.panel(KEN - 0.3, 2.1, P.black, { at: [x0 + w - KEN / 2, 0.03, zr], depth: 0.03 });
  // the shutters, stacked in a box at the end of the front
  b.box(0.75, EAVE1 - 0.35, 0.26, P.sugiBoard, { at: [x0 + 0.46, 0.12, ZF + 0.16] });

  // ---- the clerk's desk behind a folding lattice screen
  const dx = x0 + sw - 1.2;
  b.loose(() => {
    b.box(0.95, 0.32, 0.42, P.keyaki, { at: [dx, FLOOR, ZF - 2.3] });
    b.box(0.4, 0.05, 0.28, P.white, { at: [dx, FLOOR + 0.32, ZF - 2.3], jitter: false });
    b.lattice(1.15, 0.55, P.oakDark, { at: [dx, FLOOR, ZF - 1.95], facing: '+z', pattern: 'bars', backing: null, cells: [8, 1] });
  });
  person(b, [dx, FLOOR, ZF - 2.75], P.norenIndigo, { sit: true });
  // ---- the goods, on low stands and hung up
  const gz = ZF - 1.3;
  const x1 = x0 + 1.5;
  if (o.trade === 'cloth') {
    const cs = [P.norenIndigo, P.cream, P.bengara, P.leafDark, P.daub];
    for (let i = 0; i < Math.min(4, n - 2); i++) cloth(b, [x1 + i * 1.15, FLOOR, gz], [cs[i % 5], cs[(i + 2) % 5], cs[(i + 3) % 5]], 6 - (i % 3), 0.7);
    b.loose(() => { for (let i = 0; i < n - 2; i++) b.box(0.75, 1.25, 0.03, cs[(i * 2 + 1) % 5], { at: [x1 + i * 1.3, 1.1, zr + 0.5] }); });
    b.box(sw - 0.6, 0.05, 0.05, P.bamboo, { at: [sx, 2.35, zr + 0.5] });
  } else if (o.trade === 'rope') {
    for (let i = 0; i < 6; i++) coil(b, [x1 + (i % 3) * 0.7, FLOOR + Math.floor(i / 3) * 0.17, gz], 0.32);
    matRolls(b, [x1 + 2.4, FLOOR, gz - 0.6], 6, 1.25);
    // a mosquito net, green, hung up open
    b.loose(() => { b.box(1.8, 1.3, 1.2, P.cladGreen, { at: [x1 + 0.7, 1.05, zr + 0.9] }); });
    b.loose(() => { b.box(1.84, 0.12, 1.24, P.postRed, { at: [x1 + 0.7, 2.28, zr + 0.9] }); });
  } else {
    drawers(b, Math.min(3.2, sw - 2), 1.6, [x1 + 1.2, FLOOR, zr + 0.35]);
    for (let i = 0; i < 4; i++) jar(b, [x1 + i * 0.7, FLOOR, gz], 0.7, i % 2 ? P.shikkuiAged : tint(P.tileBrown, -0.08));
    b.loose(() => { b.box(0.9, 0.2, 0.5, P.keyaki, { at: [x1 + 2.6, FLOOR, gz] }); });
  }
  person(b, [x0 + sw * 0.5, FLOOR + 0.02, ZF - 1.0], P.norenBrown, { sit: true });

  // ---- cloth: a short valance along the open front, the long curtain at the passage, both with the mark
  b.loose(() => {
    b.box(sw - 0.2, 0.42, 0.03, o.cloth, { at: [sx, EAVE1 - 0.62, ZF + 0.12] });
    for (let i = 0; i < n - 1; i++) shopMark(b, o.mark, 0.3, P.shikkui, { at: [x0 + (i + 0.5) * KEN, EAVE1 - 0.4, ZF + 0.14] });
  });
  b.loose(() => b.noren(KEN - 0.25, 1.55, o.cloth, { at: [x0 + w - KEN / 2, 0.85, ZF + 0.1], facing: '+z', crest: 'none', panels: 3 }));
  b.loose(() => { shopMark(b, o.mark, 0.85, P.shikkui, { at: [x0 + w - KEN / 2, 1.75, ZF + 0.19] }); });
  // ---- the carved signboard, hung edge-on under the pent roof, and one lantern
  const kx = x0 + sw;
  b.loose(() => {
    b.box(0.09, 0.09, 1.1, wood, { at: [kx, EAVE1 + 0.0, ZF + 0.6] });
    b.box(0.1, 0.95, 0.62, P.keyaki, { at: [kx, EAVE1 - 1.0, ZF + 0.72] });
    for (const f of ['+x', '-x'] as const) shopMark(b, o.mark, 0.46, P.black, { at: [kx + (f === '+x' ? 0.05 : -0.05), EAVE1 - 0.52, ZF + 0.72], facing: f });
  });
  lantern(b, [x0 + 1.15, EAVE1 - 0.05, ZF + 0.55], { light: 3 });
}

export const openShop: BuildingDef = {
  id: 'open-shop',
  name: 'Open-fronted merchant’s shop',
  style: 'Early Edo',
  date: 'c. 1620',
  summary:
    'In the new castle town the merchants were given straight streets of deep, narrow plots, and drawn from the older markets with a promise of land free of ground rent. ' +
    'By day the whole front of the shop is open: shutters slide away, the floor of mats comes right to the street, and the customer sits on its edge while an assistant brings the goods out from the back. ' +
    'The upper storey is a low loft, since, it is said, it was not thought fit for a merchant to look down on a passing lord, and the roof is still of boards and stones. ' +
    'Ropes and mats from the lake shore, hemp cloth, mosquito nets and medicine were the lines that Omi merchants carried all over Japan.',
  materials: ['cypress and cedar', 'earth plaster', 'roof boards and stones', 'tatami', 'hemp cloth'],
  modelledOn: 'A type, with no surviving example in Omi: the open front, the board roof and the long curtains follow screens of Kyoto and its streets painted in the first half of the seventeenth century.',
  lookFor: [
    { label: 'Open front', note: 'The shutters are gone from between the posts, so the shop is one with the street until dusk.', at: [-8.4, 1.5, 11.9] },
    { label: 'Low desk and lattice screen', note: 'The clerk keeps the accounts kneeling at a desk behind a folding screen of lattice (choba-goshi).', at: [-1.75, 1.2, 9.8] },
    { label: 'Shop curtain (noren)', note: 'Hemp dyed with the house’s mark. A trusted assistant who set up on his own was granted a share of the noren.', at: [0.4, 1.3, 12.0] },
    { label: 'Carved signboard (kanban)', note: 'A thick board of zelkova hung out at right angles so that it is read from along the street; it carries the shop’s mark.', at: [-0.58, 2.1, 12.7] },
    { label: 'Board roof with stones', note: 'Tile was for castles, temples and storehouses. Shopkeepers used boards weighted with stones until the lighter pantile spread after about 1720.', at: [-6, 5.4, 8.6] },
    { label: 'Storehouse behind', note: 'Stock was kept across the yard in a store with thick earth walls, the only part of the plot likely to survive a fire.', at: [-7.4, 3.4, -5.0] },
  ],
  influences: ['castle-town'],
  build(b) {
    const wood = b.pick([P.hinokiAged, tint(P.hinokiAged, -0.05), P.sugiBoard]);
    const cloths = [P.norenIndigo, P.norenBrown, P.bengara, P.doorGreen, P.kawaraBrown];
    const ci = b.variant === 0 ? 0 : Math.floor(b.rand() * cloths.length);
    const mi = b.variant === 0 ? 0 : Math.floor(b.rand() * MARKS.length);
    const trades: Trade[] = ['cloth', 'rope', 'medicine'];
    const ti = b.variant === 0 ? 0 : Math.floor(b.rand() * 3);
    const wall = b.pick([P.tsuchikabe, tint(P.tsuchikabe, 0.05), P.jurakuWall]);
    b.box(25.6, 0.03, 25.2, tint(P.earth, 0.03), { at: [0, 0, 0.2], jitter: false });

    front(b, -12.4, 7, 11.2, { trade: trades[ti], cloth: cloths[ci], mark: MARKS[mi], wall, wood, seed: 3, dy: 0.12 });
    front(b, 2.55, 5, 9.4, { trade: trades[(ti + 1) % 3], cloth: cloths[(ci + 1) % 5], mark: MARKS[(mi + 2) % 6], wall: tint(wall, -0.03), wood: tint(wood, -0.04), seed: 5, dy: 0 });

    // ---- between them a lane little over a metre wide to the stores behind, shut by a board door
    b.box(1.0, 0.04, 14, P.gravel, { at: [1.97, 0.01, 4.6], jitter: false });
    b.box(1.2, 0.14, 0.2, wood, { at: [1.97, 2.1, ZF - 0.1] });
    b.box(1.1, 1.9, 0.08, P.sugiBoard, { at: [1.97, 0.08, ZF - 0.1] });

    // ---- the yard: the big store with thick earth walls, a shed for ropes and mats, a well, a privy
    const store = (x: number, z: number, w: number, d: number, h: number, seed: number) => {
      const c = tint(P.shikkuiAged, -0.03);
      b.box(w + 0.3, 0.35, d + 0.3, P.ishigaki, { at: [x, 0, z] });
      b.box(w, h, d, c, { at: [x, 0.3, z] });
      b.box(w + 0.08, 1.1, d + 0.08, P.sugiBoard, { at: [x, 0.3, z] });
      // a double door of plaster, thick as a safe’s, and one small window with a shutter
      b.panel(1.5, 2.0, P.timberBlack, { at: [x, 0.35, z + d / 2 + 0.04], depth: 0.05 });
      for (const s of [-1, 1]) b.box(0.75, 2.05, 0.16, c, { at: [x + s * 1.15, 0.35, z + d / 2 + 0.1] });
      b.panel(0.6, 0.6, P.timberBlack, { at: [x, h - 0.7, z + d / 2], depth: 0.04 });
      b.box(0.45, 0.62, 0.1, c, { at: [x + 0.55, h - 0.7, z + d / 2 + 0.06] });
      b.panel(0.6, 0.6, P.timberBlack, { at: [x, h - 0.7, z - d / 2], facing: '-z', depth: 0.04 });
      boardRoof(b, w, d, d * 0.24, { at: [x, 0.3 + h, z], overhang: 0.55, wall: c, seed, rows: 2, every: 1.6 });
    };
    store(-7.4, -7.6, 7.2, 4.8, 3.9, 11);
    store(7.0, -7.0, 5.4, 4.2, 3.3, 12);
    b.box(3.2, 0.06, 2.2, P.soil, { at: [0.6, 0, -9.6], jitter: false });
    well(b, [0.7, 0.03, -2.4], P.oakSilver, { roof: P.kokera });
    b.box(1.3, 1.9, 1.2, P.sugiBoard, { at: [11.8, 0, -3.0] });
    b.beam([11.8, 2.15, -3.8], [11.8, 1.9, -2.2], 1.6, 0.07, P.kokera);
    matRolls(b, [-2.6, 0.03, -5.0], 6, 1.2);
    for (let i = 0; i < 4; i++) coil(b, [3.0 + (i % 2) * 0.55, 0.03 + Math.floor(i / 2) * 0.16, -4.4], 0.28);
    jar(b, [1.9, 0.03, -3.4], 1.1, tint(P.tileBrown, -0.1));
    b.tree(4.6, { at: [0.8, 0, -9.8], color: P.leaf });
    for (let i = 0; i < 3; i++) b.box(2.6, 0.24, 0.35, i % 2 ? P.leafDark : P.leaf, { at: [11.2, 0, -9.4 + i * 0.8] });
    // fences of boards round the back
    b.box(25.6, 1.7, 0.08, P.sugiBoard, { at: [0, 0, -12.6] });
    for (const s of [-1, 1]) b.box(0.08, 1.7, s < 0 ? 13 : 14.6, P.sugiBoard, { at: [s * 12.8, 0, -12.6 + (s < 0 ? 6.5 : 7.3)] });

    person(b, [-6.9, 0, 12.5], P.greyTileLight, { rotY: 0 });
    person(b, [6.4, 0, 12.5], P.norenBrown, { hat: true, load: P.norenIndigo });
    b.collider(7 * KEN, 11.2, { at: [-12.4 + 3.5 * KEN, 0, ZF - 5.6] });
    b.collider(5 * KEN, 9.4, { at: [2.55 + 2.5 * KEN, 0, ZF - 4.7] });
    b.collider(7.2, 4.8, { at: [-7.4, 0, -7.6] });
    b.collider(5.4, 4.2, { at: [7.0, 0, -7.0] });
  },
};
