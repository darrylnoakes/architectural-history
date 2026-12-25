import { P, spread, tint, type BuildingDef } from '@ah/kit';
import { PLUM, block, blossomTree, ground, hedge, person, railFence, screens } from './shared';

/*
 * A writing school in the house of a priest or a masterless samurai: a thatched house of two parts, the
 * schoolroom (6.3 × 7 m) on the left behind a veranda and the family's rooms and kitchen on the right,
 * in a hedged yard about 23 × 21 m. The roof comes off in the cut-away.
 */
const X0 = -7.2; // left wall
const X1 = -0.9; // the wall between the schoolroom and the house
const X2 = 4.6; // right wall
const Z0 = -6.2; // back wall
const Z1 = 0.8; // front wall
const FL = 0.5; // the raised floor
const WH = 2.75; // wall top

export const templeSchool: BuildingDef = {
  id: 'temple-school',
  name: 'Writing school (terakoya)',
  style: 'Late Edo, thatched house',
  date: 'c. 1760',
  summary:
    'A school in the front room of a private house. The master is a priest, a doctor or a samurai without a lord; townsmen and farmers pay him in small gifts and money to teach their children to read, write and reckon, because trade and village business now run on paper. ' +
    'The name terakoya (寺子屋) means a place for temple children, from the older habit of learning in temples. Nobody ordered such schools and nobody inspected them; they multiplied from the late eighteenth century, and girls came too, in smaller numbers. ' +
    'As a building it is an ordinary house of timber, earth walls and reed thatch, with a floor wide enough for thirty low desks.',
  materials: ['reed thatch', 'timber posts on stones', 'earth plaster on bamboo', 'paper screens', 'straw mats'],
  modelledOn:
    'The type. No writing school of this date is known to us standing in the town: rooms full of children at low desks are drawn in printed books and paintings of the late Edo period, and the house follows ordinary small houses of the Omi plain.',
  lookFor: [
    { label: 'Low desks (tenjin-zukue)', note: 'About thirty small desks, each with its ink box. The children sat on their heels, each working from a copy book chosen for the trade of the family.', at: [-3.6, 1.0, -2.0] },
    { label: 'Practice papers drying', note: 'Paper was dear, so a sheet was written over until it was black, hung out to dry and used again.', at: [-9.3, 1.75, 6.0] },
    { label: 'Sandals on the step', note: 'Everyone left straw sandals or clogs on the stone before stepping up to the matted floor.', at: [-4.05, 0.4, 3.0] },
    { label: 'Thatched roof', note: 'Reed from the lake shore, steep and thick. Tile was spreading on town houses in these years but was unusual on a small house at the edge.', at: [-1.3, 5.6, 0.2] },
    { label: 'Plum tree', note: 'The flower of Sugawara no Michizane, worshipped as Tenjin, the god of learning, whose picture many schoolrooms hung up.', at: [5.2, 3.0, 7.2] },
  ],
  build(b) {
    const timber = P.sugiBoard;
    const wall = b.pick([P.tsuchikabe, tint(P.tsuchikabe, 0.04)]);
    const W = X2 - X0, D = Z1 - Z0;
    const cx = (X0 + X2) / 2, cz = (Z0 + Z1) / 2;

    // ---- the yard, its hedge and brushwood fence, the plain gate
    ground(b, -11, 10.4, -9.4, 11, tint(P.earth, 0.1), 0.04);
    hedge(b, [-11, -9.4], [10.4, -9.4], 1.4);
    hedge(b, [-11, -8.8], [-11, 10.4], 1.3);
    hedge(b, [10.4, -8.8], [10.4, 10.4], 1.3);
    const GX = -3.6;
    railFence(b, [-10.6, 11], [GX - 1.3, 11], 1.25, P.bamboo, { step: 0.62, rails: [0.4, 0.9], t: 0.07 });
    railFence(b, [GX + 1.3, 11], [10, 11], 1.25, P.bamboo, { step: 0.62, rails: [0.4, 0.9], t: 0.07 });
    b.sym((s) => b.box(0.16, 2.2, 0.16, timber, { at: [GX + s * 1.15, 0, 11] }));
    b.gable(2.7, 0.9, 0.38, P.kokera, { at: [GX, 2.2, 11], overhang: 0.1, thick: 0.07 });
    for (let i = 0; i < 6; i++) b.cyl(0.36, 0.09, P.ishigaki, { at: [GX + (i % 2 ? 0.18 : -0.18), 0, 9.9 - i * 1.15], segs: 6 });

    // ---- floor, posts on stones, earth walls (thin, so the room is real)
    block(b, X0, X1, Z0, Z1, 0, FL, timber);
    block(b, X0 + 0.1, X1, Z0 + 0.1, Z1 - 0.1, FL, FL + 0.05, P.tatami, { jitter: false });
    block(b, X1, X2, Z0, Z1, 0, 0.08, P.earth);
    const t = 0.12;
    block(b, X0, X2, Z0, Z0 + t, 0.2, WH, wall);
    block(b, X0, X0 + t, Z0, Z1, 0.2, WH, wall);
    block(b, X2 - t, X2, Z0, Z1, 0.2, WH, wall);
    block(b, X1 - t / 2, X1 + t / 2, Z0, Z1, 0.2, WH, wall);
    block(b, 1.2, X2, Z1 - t, Z1, 0.2, WH, wall);
    block(b, X0, 1.2, Z1 - t, Z1, 2.32, WH, wall);
    const px = [X0, -5.1, -3.0, X1, 1.2, X2];
    for (const x of px) for (const z of [Z0, Z1]) {
      b.box(0.34, 0.14, 0.34, P.ishigaki, { at: [x, 0, z] });
      b.box(0.17, WH, 0.17, timber, { at: [x, 0.05, z], ...{ jitter: false } });
    }
    for (const x of [X0, X2]) for (const z of [-3.9, -1.5]) b.box(0.17, WH, 0.17, timber, { at: [x, 0.05, z], jitter: false });
    for (const z of [Z0, Z1]) b.box(W + 0.3, 0.2, 0.2, timber, { at: [cx, WH - 0.1, z] });
    b.sym((s) => b.box(0.2, 0.2, D, timber, { at: [cx + (s * W) / 2, WH - 0.1, cz] }));

    // ---- the schoolroom front: a lintel, screens at the sides, the middle bay slid open; the veranda
    block(b, X0, 1.2, Z1 - 0.1, Z1 + 0.1, 2.28, 2.42, timber);
    screens(b, 1.9, 1.75, timber, [(X0 - 5.1) / 2, FL + 0.03, Z1 - 0.02], '+z', { board: timber });
    screens(b, 1.9, 1.75, timber, [(-3.0 + X1) / 2, FL + 0.03, Z1 - 0.02], '+z', { board: timber });
    b.veranda(X1 - X0, D, 1.15, timber, { at: [(X0 + X1) / 2, 0, cz], only: ['+z'], h: FL - 0.03, stones: P.ishigaki });
    b.box(1.7, 0.24, 0.75, P.ishigaki, { at: [-4.05, 0, Z1 + 1.6] });
    // sandals, in pairs, on the step and the ground beside it
    for (let i = 0; i < 9; i++) {
      const x = -4.85 + (i % 6) * 0.29 + (i > 5 ? 0.3 : 0), z = Z1 + (i > 5 ? 2.15 : 1.62), y = i > 5 ? 0.04 : 0.24;
      b.sym((s) => b.box(0.075, 0.03, 0.2, i % 3 ? P.thatch : P.oakDark, { at: [x + s * 0.05, y, z], jitter: false }));
    }
    // side and back windows of paper and bars
    for (const z of [-4.9, -0.4]) screens(b, 1.3, 0.95, timber, [X0, 1.15, z - 0.3], '-x', { cols: 3, rows: 3 });
    screens(b, 1.6, 0.95, timber, [-4.05, 1.15, Z0], '-z', { cols: 3, rows: 3 });
    b.lattice(1.5, 0.9, timber, { at: [2.9, 1.2, Z0], facing: '-z', pattern: 'bars', backing: P.windowDark });
    b.lattice(1.5, 0.9, timber, { at: [X2, 1.2, -3], facing: '+x', pattern: 'bars', backing: P.windowDark });

    // ---- the house side: the door to the earth-floored kitchen, a barred window, a back door
    b.box(1.9, 2.05, 0.05, P.black, { at: [0.15, 0.08, Z1 - 0.12], jitter: false });
    b.box(1.0, 2.0, 0.06, P.sugiBoard, { at: [-0.25, 0.1, Z1 - 0.04] });
    b.lattice(1.9, 1.0, timber, { at: [2.9, 1.05, Z1], facing: '+z', pattern: 'bars', backing: P.shojiPaper });
    b.panel(0.95, 1.85, P.oakDark, { at: [0.4, 0.1, Z0], facing: '-z' });
    // inside it: a boarded living floor and the clay stove
    block(b, 1.5, X2 - t, Z0 + t, -1.6, 0.08, FL, timber);
    b.cyl(0.55, 0.65, P.mudPlaster, { at: [0.2, 0.08, -4.9], segs: 8 });

    // ---- thirty desks in six rows of five, each with an ink box; the master's place at the end
    const xs = spread(5, X0 + 0.95, X1 - 0.1);
    const zs = spread(6, Z0 + 0.25, Z1 - 0.15);
    const y = FL + 0.05;
    zs.forEach((z, j) => xs.forEach((x, i) => {
      if (j === 5 && i === 2) return; // the way in
      b.box(0.72, 0.27, 0.3, tint(P.cedar, ((i * 7 + j * 3) % 5) * 0.012), { at: [x, y, z], jitter: false });
      b.box(0.12, 0.06, 0.2, P.black, { at: [x + 0.27, y + 0.27, z], jitter: false });
      if ((i + j) % 2 === 0) b.box(0.36, 0.012, 0.25, P.white, { at: [x - 0.08, y + 0.27, z], jitter: false });
    }));
    b.box(0.42, 0.3, 1.1, P.lacquerBlack, { at: [X0 + 0.62, y, -3.0], jitter: false });
    b.box(0.04, 1.1, 0.5, P.paperWindow, { at: [X0 + 0.15, 1.3, -3.0], jitter: false, glow: false }); // the picture of Tenjin
    b.box(0.045, 0.5, 0.26, P.norenIndigo, { at: [X0 + 0.155, 1.5, -3.0], jitter: false });
    if (b.cutaway) {
      person(b, X0 + 0.36, -3.0, 1.0, P.norenBrown, y);
      const robes = [P.norenIndigo, P.bengara, P.bamboo, P.sugiBoard];
      for (const [i, j] of [[0, 1], [1, 3], [3, 2], [4, 4], [2, 1], [1, 0], [3, 5], [0, 4], [4, 0]]) person(b, xs[i], zs[j] - 0.36, 0.72, robes[(i + j) % 4], y);
    }

    // ---- the roof, off in the cut-away
    if (!b.cutaway) b.thatchRoof(W, D, 4.3, P.kayaThatchOld, { at: [cx, WH + 0.08, cz], form: 'yosemune', thick: 0.6, overhang: 1.0, ridge: 'bamboo' });

    // ---- the yard: papers on a line, the plum, a well, a privy, a bed of radishes, two pupils
    b.sym((s) => b.box(0.09, 2.1, 0.09, P.bamboo, { at: [-9.3, 0, 6 + s * 2.6] }));
    b.beam([-9.3, 2.02, 3.4], [-9.3, 2.02, 8.6], 0.03, 0.03, P.bamboo, { jitter: false });
    for (let i = 0; i < 8; i++) {
      const z = 3.75 + i * 0.62;
      b.box(0.02, 0.62, 0.44, P.white, { at: [-9.3, 1.38, z], jitter: false });
      if (i % 3 !== 1) for (const dz of [-0.1, 0.09]) b.box(0.03, 0.44, 0.06, P.black, { at: [-9.3, 1.47, z + dz], jitter: false });
    }
    blossomTree(b, 4.0, [5.2, 0, 7.2], PLUM);
    b.box(1.1, 0.7, 1.1, timber, { at: [7.6, 0, 1.6] });
    b.box(0.86, 0.02, 0.86, P.black, { at: [7.6, 0.7, 1.6], jitter: false });
    b.sym((s) => b.box(0.1, 1.9, 0.1, timber, { at: [7.6 + s * 0.65, 0, 1.6] }));
    b.gable(1.9, 1.5, 0.4, P.kokera, { at: [7.6, 1.9, 1.6], overhang: 0.1, thick: 0.07 });
    b.box(1.3, 2.0, 1.4, P.sugiBoard, { at: [8.3, 0, -7.2] });
    b.shed(1.8, 1.9, 0.45, P.kokera, { at: [8.3, 2.0, -7.2] });
    b.panel(0.6, 1.5, P.oakDark, { at: [8.3, 0.1, -6.5], facing: '+z' });
    for (let i = 0; i < 3; i++) {
      b.box(3.0, 0.16, 0.5, P.soil, { at: [7.6, 0, -4.6 + i * 0.9] });
      b.box(2.7, 0.2, 0.26, P.leaf, { at: [7.6, 0.14, -4.6 + i * 0.9] });
    }
    person(b, GX + 0.5, 6.2, 1.15, P.norenIndigo);
    person(b, GX - 0.35, 7.0, 1.05, P.bengara);

    b.light([-4.05, 0, 2.6], 3.2, 0xffb060);
    b.collider(W, D, { at: [cx, 0, cz] });
    b.collider(1.3, 1.3, { at: [7.6, 0, 1.6] });
  },
};
