import { P, bays, mix, pine, spread, stoneLantern, tint, type BuildingDef } from '@ah/kit';
import { Bars, boardFence, kura } from './shared';

const W = 12.6; // the shop and living part: six bays along the street
const XC = -2.9;
const ZF = 13.4;
const D = 13.6;
const ZB = ZF - D;
const ZC = ZF - D / 2;
const X0 = XC - W / 2;
const X1 = XC + W / 2;
const H1 = 2.75; // ground storey
const EAVE = 4.35; // the low upper storey
const RISE = 3.5;
const xs = bays([2.1, 2.1, 2.1, 2.1, 2.1, 2.1]).map((v) => v + XC);
const ROOM = 3.0; // depth of the open shop
const FLOOR = 0.5;
// the reception wing
const RX1 = X1 + 4.3;
const RZ1 = 8.6;

export const merchantHouse: BuildingDef = {
  id: 'merchant-house',
  name: 'Omi merchant’s head house',
  style: 'Edo merchant’s house',
  date: '1706',
  summary:
    'The home base of a family that sold mosquito nets and mat facings in shops far away in Edo and Osaka, run from here by letter and ledger. ' +
    'The front is wide but low and dark, with nothing on it to boast of; behind it lie an earth-floored passage, a row of matted rooms, a reception wing with its own garden, and plastered storehouses (kura) for goods, books and cash. ' +
    'A merchant of this size was also a banker: he advanced money, moved it between towns by bill, and weighed silver, which passed by weight, on a balance. ' +
    'The model follows a house finished in 1706 that is among the older town houses of the province.',
  materials: ['hemlock and pine, stained dark', 'grey pantiles', 'shingles on the pent roof', 'earth and lime plaster', 'granite'],
  lookFor: [
    { label: 'Storehouse (kura)', note: 'Earth walls laid on thickly over a timber frame and finished in lime plaster, so that a fire in the street could pass while the goods and account books survived; three storeys, as here, are rare.', at: [-5.8, 6.4, -9.7] },
    { label: 'Counting place (choba)', note: 'A low desk behind a folding lattice, a balance for weighing silver and chests for the ledgers: the bank before there were banks.', at: [xs[3] - 0.3, 1.35, ZF - 1.2] },
    { label: 'Low upper storey', note: 'Barely head height at the front and used for storage and servants, as in most town houses of the time.', at: [xs[1], 3.65, ZF + 0.1] },
    { label: 'Pine over the fence (mikoshi no matsu)', note: 'Guests of the house came through this board fence and a small front garden, not through the shop; the pine that looks over it is the only show the street gets.', at: [7.6, 4.3, 12.2] },
    { label: 'Dark-tiled facing (namako)', note: 'Square tiles set on the diagonal with raised plaster joints keep the rain off the foot of a storehouse wall.', at: [1.9, 1.0, -9.8] },
  ],
  modelledOn:
    'The former house of Nishikawa Riemon, Omihachiman (house 1706, three-storey storehouse 1681 to 1683, repaired 1985 to 1988): its dark front, side fence, passage, reception wing and tall storehouse; the plan is shortened, and the two smaller storehouses and their tile facing are generic',
  influences: ['pantile'],
  build(b) {
    const wood = b.pick([mix(P.bengara, P.timberBlack, 0.45), mix(P.sugiBoard, P.timberBlack, 0.55)]);
    const board = mix(P.bengara, P.sugiBoard, 0.35);
    const earth = P.tsuchikabe;
    const tile = P.ibushiTile;
    const roof = { form: 'xuanshan' as const, mukuri: 0.07, overhang: 0.8, thick: 0.13, ridgeEnds: 'oni' as const, ridgeH: 0.34, ridgeW: 0.26, ridgeColor: P.ibushiTileOld, soffit: P.sugiBoard };

    // ---- ground: trodden earth, stone at the front, the yard
    b.box(19.6, 0.03, 29.4, mix(P.earth, P.gravel, 0.5), { at: [0, 0, 0], jitter: false });
    b.box(W + 0.4, 0.14, 1.0, P.ishigaki, { at: [XC, 0, ZF + 0.2] });

    // ---- the body, with the shop left open behind two bays of the front
    const oX0 = xs[2];
    const oX1 = xs[4];
    b.box(oX0 - X0, H1, D, earth, { at: [(X0 + oX0) / 2, 0, ZC] });
    b.box(X1 - oX1, H1, D, earth, { at: [(X1 + oX1) / 2, 0, ZC] });
    b.box(oX1 - oX0, H1, D - ROOM, earth, { at: [XC, 0, ZC - ROOM / 2] });
    b.box(W, EAVE - H1, D, earth, { at: [XC, H1, ZC] });
    b.curvedRoof(W, D, RISE, tile, { at: [XC, EAVE, ZC], ridge: 'x', verge: 0.35, wall: P.shikkuiAged, ...roof });
    // the pent roofs over the front and the back are still shingled
    b.eaveSkirt(W, D, 1.1, 0.42, P.kokera, { at: [XC, H1 - 0.22, ZC], only: ['+z', '-z'], sag: 0, thick: 0.07, soffit: P.sugiBoard, rafters: 0.7, segs: 1 });

    // ---- the frame of the front, and the boarded upper storey with its low lattices
    const F = new Bars(b, wood);
    for (const x of xs) F.box(0.17, EAVE - 0.05, 0.16, x, 0.05, ZF + 0.03);
    F.box(W, 0.24, 0.2, XC, H1 - 0.42, ZF + 0.05).box(W, 0.14, 0.18, XC, H1 + 0.3, ZF + 0.05).box(W, 0.2, 0.2, XC, EAVE - 0.24, ZF + 0.05);
    F.flush();
    b.box(W - 0.05, EAVE - H1 - 0.5, 0.06, board, { at: [XC, H1 + 0.4, ZF + 0.03] });
    for (const i of [1, 3, 4]) b.lattice(1.6, 0.72, wood, { at: [(xs[i] + xs[i + 1]) / 2, H1 + 0.55, ZF + 0.06], facing: '+z', pattern: 'bars', cells: [9, 1], backing: P.shojiPaper });

    // ---- the shut bays: boards below, paper above
    for (const i of [0, 1, 5]) {
      const x = (xs[i] + xs[i + 1]) / 2;
      b.box(1.92, 1.1, 0.08, board, { at: [x, 0.2, ZF + 0.03] });
      b.box(1.92, 0.08, 0.14, wood, { at: [x, 1.28, ZF + 0.05] });
      b.lattice(1.9, 0.95, wood, { at: [x, 1.36, ZF], facing: '+z', preset: 'shoji', cells: [6, 3] });
    }
    // ---- the way in: a sliding door in the passage bay, under a curtain
    const px = (xs[4] + xs[5]) / 2;
    b.box(1.9, 2.2, 0.06, P.black, { at: [px, 0.1, ZF], jitter: false });
    b.lattice(0.95, 2.1, wood, { at: [px + 0.46, 0.14, ZF + 0.03], facing: '+z', pattern: 'bars', cells: [6, 1], lower: 0.4, backing: P.shojiPaper });
    b.noren(1.8, 0.7, P.norenIndigo, { at: [px, 1.6, ZF + 0.12], facing: '+z' });

    // ---- inside the shop: a matted floor, screens at the back, and the counting place
    const zi = ZF - ROOM / 2;
    b.box(4.15, FLOOR, ROOM - 0.1, P.hinokiAged, { at: [XC, 0, zi] });
    b.box(4.0, 0.05, ROOM - 0.5, P.tatami, { at: [XC, FLOOR, zi - 0.15] });
    for (const u of spread(4, -1.5, 1.5)) b.lattice(0.98, 1.9, wood, { at: [XC + u, FLOOR + 0.05, ZF - ROOM], facing: '+z', preset: 'shoji', cells: [3, 6] });
    // the shutters by day are slid up behind the lintel; their lower edges show
    b.box(4.0, 0.34, 0.07, board, { at: [XC, H1 - 0.74, ZF + 0.02] });
    const f = FLOOR + 0.05;
    const cx = xs[3] - 0.35;
    b.box(1.1, 0.42, 0.5, P.keyaki, { at: [cx, f, ZF - 1.5] });
    b.box(0.4, 0.05, 0.3, P.shikkui, { at: [cx, f + 0.42, ZF - 1.5] });
    const fold = { pattern: 'bars' as const, backing: null };
    b.lattice(1.5, 0.6, wood, { at: [cx, f, ZF - 1.0], facing: '+z', cells: [10, 1], ...fold });
    b.lattice(0.9, 0.6, wood, { at: [cx - 0.75, f, ZF - 1.45], facing: '-x', cells: [6, 1], ...fold });
    b.figure({ at: [cx, f - 0.6, ZF - 2.0], color: P.norenIndigo });
    // the balance on its stand
    const sx = XC + 1.15;
    const B = new Bars(b, P.keyaki);
    B.box(0.9, 0.24, 0.4, sx, f, ZF - 1.1).box(0.05, 0.9, 0.05, sx - 0.38, f + 0.2, ZF - 1.1).box(0.05, 0.9, 0.05, sx + 0.38, f + 0.2, ZF - 1.1).box(0.9, 0.06, 0.07, sx, f + 1.08, ZF - 1.1);
    B.flush();
    b.box(0.66, 0.035, 0.035, P.gold, { at: [sx, f + 0.92, ZF - 1.1] });
    b.sym((s) => {
      b.box(0.015, 0.4, 0.015, P.gold, { at: [sx + s * 0.27, f + 0.52, ZF - 1.1] });
      b.cyl(0.05, 0.05, P.gold, { at: [sx + s * 0.27, f + 0.48, ZF - 1.1], rTop: 0.13, segs: 8 });
    });
    // chests for ledgers and money, bound in iron
    for (const [dx, h] of [[-1.7, 0.95], [1.72, 1.25]] as const) {
      b.box(0.55, h, 1.1, mix(P.keyaki, P.oakDark, 0.4), { at: [XC + dx, f, ZF - 2.2] });
      b.box(0.58, 0.06, 1.13, P.castIron, { at: [XC + dx, f + h * 0.5, ZF - 2.2] });
      b.box(0.58, 0.06, 1.13, P.castIron, { at: [XC + dx, f + h - 0.08, ZF - 2.2] });
    }

    // ---- the gable ends: weathered boards below, timbers in plaster above
    for (const s of [-1, 1]) {
      const x = s < 0 ? X0 : X1;
      b.box(0.1, EAVE - 0.4, D - 0.3, tint(P.sugiBoard, -0.03), { at: [x, 0.3, ZC] });
      const S = new Bars(b, wood);
      for (const z of spread(8, ZB + 0.1, ZF - 0.1)) S.box(0.14, EAVE, 0.13, x, 0, z);
      S.box(0.16, 0.18, D, x, EAVE - 0.1, ZC);
      for (const z of [-3.4, 0, 3.4]) S.box(0.14, z ? 1.55 : 3.2, 0.14, x, EAVE, ZC + z);
      S.box(0.14, 0.14, 7.2, x, EAVE + 1.5, ZC);
      S.flush();
    }
    // ---- the back: the kitchen passage opens on the yard, rooms with paper screens beside it
    b.box(1.9, 2.2, 0.1, P.black, { at: [px, 0.1, ZB], jitter: false });
    for (const i of [1, 2, 3]) {
      const x = (xs[i] + xs[i + 1]) / 2;
      b.sym((s) => b.lattice(0.98, 1.8, wood, { at: [x + s * 0.5, 0.5, ZB - 0.02], facing: '-z', preset: 'shoji', lower: 0.16, cells: [3, 6] }));
    }
    b.box(6.4, 0.1, 0.9, P.hinokiAged, { at: [xs[2] + 1.05, 0.42, ZB - 0.45] });
    b.box(1.6, 0.22, 0.45, P.ishigaki, { at: [xs[2] + 1.05, 0, ZB - 1.15] });
    for (const i of [1, 3]) b.lattice(1.5, 0.7, wood, { at: [(xs[i] + xs[i + 1]) / 2, H1 + 0.6, ZB], facing: '-z', pattern: 'bars', cells: [8, 1], backing: P.shojiPaper });

    // ---- the smoke louvre over the kitchen
    b.box(1.5, 0.6, 1.0, wood, { at: [px, EAVE + RISE - 0.35, ZC] });
    b.gable(1.7, 1.2, 0.4, tile, { at: [px, EAVE + RISE + 0.25, ZC], overhang: 0.15, thick: 0.08 });

    // ---- the reception wing (zashiki): its gable to the front garden, screens front and back
    const rw = RX1 - X1;
    const rd = RZ1 - ZB;
    const rc = (X1 + RX1) / 2;
    b.box(rw, 3.1, rd, P.jurakuWall, { at: [rc, 0.2, (RZ1 + ZB) / 2] });
    b.curvedRoof(rw, rd, 1.3, tile, { at: [rc, 3.3, (RZ1 + ZB) / 2], ridge: 'z', verge: 0.6, wall: P.shikkui, ...roof, overhang: 0.7, segs: 2 });
    for (const [z, fc] of [[RZ1, '+z'], [ZB, '-z']] as const) {
      const e = fc === '+z' ? 1 : -1;
      for (const u of spread(4, -1.42, 1.42)) b.lattice(0.94, 1.85, P.hinokiAged, { at: [rc + u, 0.55, z + e * 0.02], facing: fc, preset: 'shoji', lower: 0.18, cells: [3, 6] });
      b.box(rw, 0.12, 0.16, P.hinokiAged, { at: [rc, 2.42, z + e * 0.02] });
      b.box(rw, 0.1, 0.9, P.hinokiAged, { at: [rc, 0.42, z + e * 0.45] });
      b.box(1.2, 0.24, 0.5, P.ishigaki, { at: [rc, 0, z + e * 1.15] });
    }
    b.box(0.1, 1.2, rd, P.yakisugi, { at: [RX1, 0.25, (RZ1 + ZB) / 2] });

    // ---- the front garden behind its board fence, with a small gate and the pine
    b.box(9.6 - X1, 0.05, ZF - RZ1 - 0.4, P.rakedGravel, { at: [(X1 + 9.6) / 2, 0, (ZF + RZ1) / 2 - 0.2], jitter: false });
    boardFence(b, 2.7, 2.0, [8.1, 0, ZF - 0.1], 0, tint(P.sugiBoard, -0.08));
    boardFence(b, 1.0, 2.0, [X1 + 0.6, 0, ZF - 0.1], 0, tint(P.sugiBoard, -0.08));
    const gx = X1 + 2.1;
    b.sym((s) => b.box(0.2, 2.5, 0.2, wood, { at: [gx + s * 0.95, 0, ZF - 0.1] }));
    b.box(1.75, 2.05, 0.08, board, { at: [gx, 0.1, ZF - 0.14] });
    b.box(0.06, 2.05, 0.12, wood, { at: [gx, 0.1, ZF - 0.12] });
    b.curvedRoof(1.9, 0.9, 0.42, tile, { at: [gx, 2.5, ZF - 0.1], ridge: 'x', verge: 0.25, ...roof, overhang: 0.35, segs: 2, ridgeH: 0.2, ridgeW: 0.18 });
    for (const [x, z] of [[gx, 12.3], [gx + 0.25, 11.6], [gx, 10.9], [rc - 0.1, 10.3]]) b.cyl(0.32, 0.09, P.ishigaki, { at: [x, 0, z], segs: 7 });
    pine(b, 5.0, [7.0, 0, 11.6], { seed: 3, rotY: -0.7, lean: 0.24 });
    b.tree(0.9, { kind: 'bush', at: [8.9, 0, 10.4], color: P.leafDark });
    boardFence(b, ZF - 0.4 - 8.8, 1.9, [9.5, 0, (ZF + 8.8) / 2 - 0.2], Math.PI / 2, tint(P.sugiBoard, -0.08));

    // ---- the inner garden behind the reception wing
    b.box(6.0, 0.06, 6.6, P.moss, { at: [6.5, 0, -3.9], jitter: false });
    b.cyl(1.3, 0.08, P.paddyWater, { at: [7.2, 0.01, -4.6], segs: 9, mat: 'glass', jitter: false });
    for (const [x, z, r] of [[8.5, -3.8, 0.45], [6.0, -5.4, 0.4], [8.2, -5.8, 0.55], [5.9, -3.8, 0.3]]) b.blob(r, P.ishigakiMoss, { at: [x, r * 0.4, z], detail: 0, stretch: [1.2, 0.8, 1] });
    stoneLantern(b, 'yukimi', [5.2, 0, -4.7], { lit: true });
    pine(b, 3.0, [8.6, 0, -2.4], { seed: 7, rotY: 2.6 });
    b.tree(1.3, { kind: 'bush', at: [4.4, 0, -6.4], color: P.leafDark });
    for (const [x, z] of [[5.6, -2.2], [5.0, -3.0], [4.4, -3.7]]) b.cyl(0.28, 0.1, P.ishigaki, { at: [x, 0, z], segs: 6 });
    boardFence(b, 6.2, 1.7, [3.3, 0, -4.0], Math.PI / 2);

    // ---- the working yard: a roofed well, barrels, a stack of bales by the store
    b.cyl(0.65, 0.75, P.ishigaki, { at: [-0.4, 0, -3.8], segs: 8 });
    b.cyl(0.5, 0.02, P.black, { at: [-0.4, 0.76, -3.8], segs: 8 });
    b.sym((s) => b.box(0.14, 2.3, 0.14, wood, { at: [-0.4 + s * 0.95, 0, -3.8] }));
    b.gable(2.4, 1.6, 0.55, P.kokera, { at: [-0.4, 2.3, -3.8], overhang: 0.2, thick: 0.07 });
    for (const [x, z] of [[1.4, -1.6], [2.1, -1.9], [1.7, -2.5]]) b.cyl(0.36, 0.8, P.sugiBoard, { at: [x, 0, z], segs: 8, rTop: 0.4 });
    for (const [x, y] of [[-8.6, 0], [-7.9, 0], [-8.25, 0.45]]) b.box(0.66, 0.44, 0.95, P.rushMat, { at: [x, y + 0.03, -8.2] });

    // ---- the three storehouses at the bottom of the plot, as far as may be from the kitchen fire
    b.group({ at: [-5.8, 0, -12.0] }, () => kura(b, 6.1, 3.9, 8.0, { storeys: 3, boards: 1.6, rise: 1.4 }));
    b.group({ at: [1.0, 0, -12.0] }, () => kura(b, 5.2, 3.9, 5.4, { namako: 1.25, rise: 1.25 }));
    b.group({ at: [7.1, 0, -11.2], rotY: -Math.PI / 2 }, () => kura(b, 5.0, 3.6, 5.0, { boards: 1.3, rise: 1.15 }));

    // ---- the walls round the yard
    const plain = { color: earth, boards: P.sugiBoard, boardsTo: 0.5, t: 0.28 };
    b.plasterWall(14.2, 1.9, { at: [-9.5, 0, -7.3], facing: '+x', ...plain });
    b.plasterWall(23.0, 1.9, { at: [9.5, 0, -2.85], facing: '+x', ...plain });
    b.plasterWall(18.8, 1.9, { at: [0, 0, -14.35], ...plain });

    // ---- a pedlar setting out, his goods on a pole
    b.figure({ at: [-0.6, 0, 14.4], color: P.norenBrown });
    b.beam([-1.6, 1.42, 14.4], [0.4, 1.42, 14.4], 0.05, 0.05, P.bamboo);
    for (const x of [-1.5, 0.3]) {
      b.box(0.42, 0.5, 0.42, P.rushMat, { at: [x, 0.45, 14.4] });
      b.box(0.02, 0.5, 0.02, P.rushMat, { at: [x, 0.93, 14.4] });
    }

    b.collider(W, D, { at: [XC, 0, ZC] });
    b.collider(rw, rd, { at: [rc, 0, (RZ1 + ZB) / 2] });
    b.collider(6.1, 3.9, { at: [-5.8, 0, -12] });
    b.collider(5.2, 3.9, { at: [1, 0, -12] });
    b.collider(3.6, 5, { at: [7.1, 0, -11.2] });
    b.collider(0.4, 14.2, { at: [-9.5, 0, -7.3] });
    b.collider(0.4, 28, { at: [9.5, 0, -0.6] });
    b.collider(18.8, 0.4, { at: [0, 0, -14.35] });
    b.collider(6.2, 0.4, { at: [6.5, 0, ZF - 0.1] });
  },
};
