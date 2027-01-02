import { P, tint, type BuildingDef } from '@ah/kit';
import { FRONT, Geo, boardRoof, doorway, backFence, jar, look, mats, pent, plate, posts, privy, shrub, sideWall, slipGate, slopeY, stove, vegBed, well, type Shell } from './shared';

const DEPTH = 9.6;
const ZB = FRONT - DEPTH;

export const boardMachiya: BuildingDef = {
  id: 'board-machiya',
  name: 'Late medieval town house',
  style: 'Muromachi, Kinai town',
  date: 'c. 1530',
  summary:
    'A shopkeeper’s house on the market street, two or three ken (4 to 6 m) wide and one storey high, now with a proper shop front: a shelf, a long curtain, and a room behind it where the family works and trades. ' +
    'At each end the gable wall rises a little above the boards of the roof under a small thatched cap of its own (udatsu), which marks off one householder’s house from the next. ' +
    'Houses like it fill the earliest painted screens of Kyoto (rakuchu rakugai-zu, from the 1520s and 1530s), and a street of the same century has been rebuilt over its excavated footings at Ichijodani in Fukui. We assume that market places in Omi, on the road between the two, looked much the same on a smaller scale.',
  materials: ['split boards', 'bamboo and stones', 'earth plaster', 'cedar posts on stones'],
  lookFor: [
    { label: 'Gable parapet (udatsu)', note: 'The end wall carried up through the roof and capped with thatch. It protects the edge of the boards from wind and perhaps from sparks, and it soon becomes a sign of standing.', at: [-2.8, 4.75, FRONT - 4.0] },
    { label: 'Board roof with stones', note: 'Still the ordinary roof of a town. Tiles are for temples, and thatch burns too easily in a street.', at: [-0.8, 4.0, FRONT - 2.2] },
    { label: 'Shop shelf (misedana)', note: 'Goods are set out on a fixed shelf open to the street. The word for a shop, mise, is said to come from this shelf for showing.', at: [-1.35, 0.85, FRONT + 0.4] },
    { label: 'Shop curtain (noren)', note: 'By now the curtain carries the mark of the house and tells customers the shop is open.', at: [1.75, 1.7, FRONT + 0.15] },
    { label: 'Back plot', note: 'Behind the house a vegetable garden, a well and a lavatory whose contents were sold to farmers as manure, inside a bamboo fence.', at: [-1.7, 0.5, -5.2] },
  ],
  build(b) {
    const L = look(b);
    const { s } = L;
    const W = L.slip ? 4.7 : L.W > 7 ? 6.6 : 5.8;
    const xc = L.slip ? -s * 1.4 : L.xc;
    const cut = b.cutaway;
    const wood = b.pick([P.sugiBoard, tint(P.sugiBoard, -0.06), P.hinokiAged]);
    const earth = b.pick([P.tsuchikabe, tint(P.tsuchikabe, 0.06), P.jurakuWall]);
    const curtain = b.pick([P.norenIndigo, P.norenBrown, tint(P.bengara, -0.04)]);
    const LW = 1.65;
    const X = (u: number) => xc + s * (u - W / 2);
    const o: Shell = { zf: FRONT, zb: ZB, eave: 2.65, h: 1.85, ovF: 0.85, ovB: 0.6, thick: 0.09 };
    const zc = (FRONT + ZB) / 2;
    sideWall(b, o, X(0.07), -s as 1 | -1, earth, P.sugiBoard);
    sideWall(b, o, X(W - 0.07), s, earth, P.sugiBoard, cut);
    // ---- udatsu: the gable carried up past the roof, with its thatched cap
    for (const u of cut ? [0.07] : [0.07, W - 0.07]) {
      const x = X(u);
      const top = (z: number) => slopeY(o, z) + 0.42;
      const z0 = ZB - 0.35, z1 = FRONT + 0.45;
      new Geo().prismX([[z0, slopeY(o, z0) - 0.1], [z0, top(z0)], [zc, top(zc)], [z1, top(z1)], [z1, slopeY(o, z1) - 0.1], [zc, slopeY(o, zc) - 0.1]], x - 0.1, x + 0.1).put(b, earth);
      const T = new Geo();
      for (const [za, zz] of [[z0 - 0.1, zc], [z1 + 0.1, zc]]) {
        const [a, c] = [top(za), top(zz)];
        for (const e of [-1, 1]) {
          T.quad([x, a + 0.24, za], [x, c + 0.24, zz], [x + e * 0.27, c - 0.02, zz], [x + e * 0.27, a - 0.02, za]);
          T.quad([x + e * 0.27, a - 0.02, za], [x + e * 0.27, c - 0.02, zz], [x, c - 0.03, zz], [x, a - 0.03, za]);
        }
        T.tri([x, a + 0.24, za], [x + 0.27, a - 0.02, za], [x - 0.27, a - 0.02, za]);
      }
      T.put(b, L.style === 1 ? P.kokera : P.kayaThatchOld);
    }
    // ---- back wall, with a door from the passage and a barred window
    plate(b, X(0), X(W - LW), 0, o.eave, ZB + 0.12, earth);
    plate(b, X(W - LW), X(W), 1.9, o.eave, ZB + 0.12, earth);
    b.box(LW - 0.2, 1.9, 0.04, P.black, { at: [X(W - LW / 2), 0, ZB + 0.15], jitter: false });
    posts(b, [X(0.08), X(W - LW), X(W - 0.08)], 0, o.eave, ZB + 0.02, wood, 0.14, 0.06);
    b.lattice(1.3, 0.8, wood, { at: [X(1.7), 0.95, ZB], facing: '-z', pattern: 'bars', cells: [7, 1], backing: P.black });
    // ---- the front: half-lattice and shelf, then the doorway; a pent roof of boards over the shop
    posts(b, [X(0.09), X(W - LW), X(W - 0.09)], 0, o.eave, FRONT, wood, 0.16);
    plate(b, X(0), X(W), 2.12, o.eave, FRONT - 0.01, earth, 0.1);
    new Geo().box(Math.min(X(0), X(W)), Math.max(X(0), X(W)), 1.96, 2.12, FRONT - 0.14, FRONT + 0.06, true).put(b, wood);
    const room = W - LW;
    plate(b, X(0.1), X(room), 0, 0.6, FRONT - 0.02, P.sugiBoard, 0.08);
    const lw = Math.max(1.1, room * 0.36);
    b.lattice(lw, 1.34, wood, { at: [X(0.18 + lw / 2), 0.62, FRONT - 0.04], facing: '+z', pattern: 'bars', cells: [Math.round(lw / 0.14), 1], backing: P.black });
    const ow = room - lw - 0.35;
    const ox = X(room - 0.1 - ow / 2);
    if (!cut) b.box(ow, 1.36, 0.04, P.black, { at: [ox, 0.6, FRONT - 1.0], jitter: false });
    b.box(ow, 0.06, 1.55, P.hinokiAged, { at: [ox, 0.6, FRONT - 0.22], jitter: false });
    const LG = new Geo();
    for (const e of [-1, 1]) LG.box(ox + e * (ow / 2 - 0.12) - 0.035, ox + e * (ow / 2 - 0.12) + 0.035, 0, 0.6, FRONT + 0.42, FRONT + 0.49);
    LG.put(b, wood);
    // the wares: jars and bowls, bolts of cloth, or baskets
    for (let i = 0; i < 5; i++) {
      const x = ox - ow / 2 + ((i + 0.5) * ow) / 5;
      const z = FRONT + (i % 2 ? 0.05 : 0.3);
      if (L.style === 0) jar(b, [x, 0.66, z], 0.12 + (i % 3) * 0.02, [tint(P.bengara, 0.06), P.haniwa, P.ibushiTile][i % 3]);
      else if (L.style === 1) b.loose(() => b.box(0.3, 0.12 + (i % 3) * 0.06, 0.4, [P.norenIndigo, P.shikkuiAged, P.bengara, P.kayaThatch, P.norenBrown][i], { at: [x, 0.66, z], jitter: false }));
      else b.loose(() => b.cyl(0.13, 0.2, P.kayaThatch, { at: [x, 0.66, z], rTop: 0.18, segs: 7, jitter: false }));
    }
    const dx = X(W - LW / 2);
    doorway(b, dx, FRONT, LW - 0.3, 1.96, P.sugiBoard, { side: s });
    b.loose(() => b.noren(LW - 0.32, 0.8, curtain, { at: [dx, 1.16, FRONT + 0.04], facing: '+z', crest: L.style === 0 ? 'ring' : L.style === 1 ? 'diamond' : 'bars' }));
    if (L.style !== 1) b.loose(() => b.noren(ow, 0.42, curtain, { at: [ox, 1.54, FRONT + 0.04], facing: '+z', crest: 'none' }));
    // ---- the roof
    const x0 = X(0.18), x1 = X(W - LW - 1.3), x2 = X(W - 0.18);
    boardRoof(b, o, Math.min(x0, x1), Math.max(x0, x1), b.seed);
    if (!cut) boardRoof(b, o, Math.min(x1, x2), Math.max(x1, x2), b.seed);
    else {
      const R = new Geo();
      for (const z of [ZB + 0.06, zc - 2.4, zc, zc + 2.4, FRONT - 0.06]) R.box(Math.min(x1, X(W)), Math.max(x1, X(W)), slopeY(o, z) - 0.14, slopeY(o, z), z - 0.07, z + 0.07, true);
      for (const u of [room, W - 0.1]) for (const z of [zc - 2.4, zc, zc + 2.4]) R.box(X(u) - 0.07, X(u) + 0.07, 0, slopeY(o, z) - 0.1, z - 0.07, z + 0.07);
      R.put(b, wood);
      // the shop, the living room with a sunken hearth, the store; the passage with its stoves
      mats(b, X(0.15), X(room), ZB + 0.2, FRONT - 1.0, 0.45, 'boards');
      b.box(LW, 0.02, DEPTH - 0.3, tint(P.earth, -0.04), { at: [dx, 0, zc], jitter: false });
      for (const z of [zc + 2.0, zc - 2.0]) plate(b, X(0.15), X(room - 1.1), 0.45, 2.1, z, earth, 0.08);
      b.box(1.9, 0.05, 0.95, P.tatami, { at: [X(1.4), 0.45, zc + 0.9], jitter: false });
      b.box(1.0, 0.03, 1.0, P.black, { at: [X(room - 1.1), 0.45, zc - 0.4], jitter: false });
      b.box(0.3, 0.05, 0.3, P.windowLit, { at: [X(room - 1.1), 0.47, zc - 0.4], jitter: false });
      stove(b, [X(W - 0.55), 0, zc - 1.2], s > 0 ? '-x' : '+x', 3);
      jar(b, [X(W - 0.45), 0, ZB + 1.1], 0.32, tint(P.bengara, 0.02));
      jar(b, [X(W - 0.45), 0, ZB + 1.9], 0.28, P.haniwa);
      b.light([X(room - 1.1), 0.45, zc - 0.4], 1.9, 0xff9a50);
    }
    slipGate(b, { ...L, slip: L.slip ? 2.7 : 0 }, ZB);
    // ---- the back plot
    pent(b, Math.min(X(W - LW - 0.6), X(W)), Math.max(X(W - LW - 0.6), X(W)), ZB, 2.3, ZB - 1.2, 1.95, 'board', P.kokera, { stones: 1.1 });
    well(b, [s * 1.9, 0, 0.1]);
    privy(b, [-s * 2.7, 0, 0.6], '+z', 1.5, 1.3, P.kokera);
    vegBed(b, 3.4, 6.0, [-s * 1.9, 0, -5.2], L.rnd);
    vegBed(b, 2.4, 4.4, [s * 2.2, 0, -6.2], L.rnd);
    shrub(b, [s * 2.7, 0, -2.4], 3.0, P.leafAutumn);
    backFence(b, ZB - 0.2, 1.5, 'bamboo', L.rnd);
    b.collider(W, DEPTH, { at: [xc, 0, zc] });
    b.collider(7.8, 0.3, { at: [0, 0, -13.6] });
  },
};
