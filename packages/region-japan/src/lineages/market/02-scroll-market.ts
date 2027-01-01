import { P, tint, type Builder, type BuildingDef, type Vec3 } from '@ah/kit';
import { bales, basket, cloth, dog, fish, horse, jar, matRolls, person, well } from './shared';

const W = 5.0; // one shed along its row
const D = 2.7;
const FL = 0.42;

/** A market shed: posts in the ground, a board floor off the ground, a gabled thatch, no walls but a screen at the back. Open side local +Z. */
function shed(b: Builder, at: Vec3, rotY: number, fill: (() => void) | null, screen: boolean, thatch: number, floor = true): void {
  b.group({ at, rotY }, () => {
    for (const x of [-W / 2, 0, W / 2]) for (const z of [-D / 2, D / 2]) b.cyl(0.085, 2.1, P.oakSilver, { at: [x, 0, z], segs: 5 });
    for (const z of [-D / 2, D / 2]) b.box(W + 0.3, 0.13, 0.12, P.oakSilver, { at: [0, 1.98, z] });
    if (floor) {
      b.box(W + 0.1, 0.07, D - 0.35, P.sugiBoard, { at: [0, FL - 0.07, -0.05] });
      for (let i = 1; i < 9; i++) b.box(0.02, 0.012, D - 0.35, tint(P.sugiBoard, -0.12), { at: [-W / 2 + (W * i) / 9, FL, -0.05], jitter: false });
      b.box(W, 0.1, 0.08, P.oakSilver, { at: [0, FL - 0.17, D / 2 - 0.25] });
    }
    if (screen) b.box(W, 1.15, 0.05, P.wattle, { at: [0, FL, -D / 2 + 0.02] });
    b.thatchRoof(W, D, 1.25, thatch, { at: [0, 2.08, 0], form: 'kirizuma', thick: 0.27, overhang: 0.5, verge: 0.3, ridge: 'boards', ridgeColor: tint(P.sugiBoard, -0.03), wall: P.wattle });
    fill?.();
  });
}

export const scrollMarket: BuildingDef = {
  id: 'scroll-market',
  name: 'Market of the three days',
  style: 'Kamakura and Muromachi',
  date: 'c. 1290',
  summary:
    'By the thirteenth century a market met here on three fixed days a month, and later on six. Now something stood on the ground between times: rows of open sheds, thatched, with posts set in the earth and floors of board, which the traders filled on the day and left empty after it. ' +
    'Our picture of them is the market of Fukuoka in Bizen province, visited by the preacher Ippen in 1278 and painted in the scroll of his life in 1299: rice, cloth, fish and big brown jars on the busy days. The same scroll shows another market ground empty, with only beggars, dogs and birds in the sheds. ' +
    'Copper coins from China were by now the usual money.',
  materials: ['timber posts', 'boards', 'thatch', 'woven screens'],
  modelledOn: 'The Fukuoka market in the scroll Ippen hijiri-e (1299). That market was in what is now Okayama Prefecture; the arrangement here, one row trading and one row empty, is ours.',
  lookFor: [
    { label: 'Open thatched sheds', note: 'Roofs on posts with no front or side walls, standing in rows that face each other across a lane.', at: [-4.4, 3.3, 3.2] },
    { label: 'Raised board floor', note: 'Goods and seller sit on boards a step above the mud, the beginning of the shop floor on which customers would later sit.', at: [-3.8, 0.45, 6.4] },
    { label: 'Big storage jars', note: 'Hard brown jars from the medieval kilns, such as Bizen in the scroll or Shigaraki in Omi, stand in a row for sale.', at: [-3.6, 0.9, -2.8] },
    { label: 'Empty row', note: 'Between market days nobody lived here; beggars slept in the sheds and dogs went through what was left.', at: [4.4, 0.5, -2.6] },
    { label: 'Packhorse', note: 'Traders brought goods by back and by packhorse from the landing on the lake and over the passes.', at: [8.9, 1.4, 9.6] },
  ],
  build(b) {
    const robes = [P.daub, P.norenIndigo, P.bengara, P.greyTileLight, P.oakSilver];
    const th = (i: number) => tint(P.kayaThatchOld, [0.05, 0, 0.08, -0.03][i]);
    // ---- the lane between the rows and the bare ground round them
    b.extrude([[-12.5, -11.5], [0, -12.6], [12.4, -11.8], [12.7, 0], [12.2, 12.6], [-12.4, 12.7], [-12.8, 2]], 0.04, tint(P.earth, -0.01), { at: [0, 0.02, 0], rot: [Math.PI / 2, 0, 0], jitter: false });
    b.box(5.4, 0.03, 25, tint(P.earth, 0.07), { at: [0, 0.03, 0], jitter: false });

    const brown = tint(P.tileBrown, -0.12);
    // ---- the trading row on the left, its open side to the lane (+X)
    const L = -5.3;
    shed(b, [L, 0, 9.0], Math.PI / 2, () => {
      bales(b, [-1.7, FL, -0.4], 3, 2, Math.PI / 2);
      basket(b, [-0.5, FL, 0.5], P.cream, 0.34);
      basket(b, [0.3, FL, 0.5], P.cream, 0.34);
      b.loose(() => { b.box(0.32, 0.22, 0.32, P.hinoki, { at: [-0.1, FL, -0.1] }); });
      person(b, [0.3, FL, -0.5], robes[0], { sit: true });
      matRolls(b, [2.0, FL, -0.3], 5);
    }, true, th(0));
    shed(b, [L, 0, 3.0], Math.PI / 2, () => {
      cloth(b, [-1.9, FL, 0.3], [P.norenIndigo, P.daub, P.bengara], 6, 0.6);
      cloth(b, [-1.2, FL, 0.4], [P.cream, P.kawaraBrown], 4, 0.6);
      b.loose(() => { for (const [x, c] of [[-1.6, P.norenIndigo], [-0.6, P.bengara], [0.4, P.daub]] as const) b.box(0.75, 1.0, 0.03, c, { at: [x, 0.98, -0.9] }); });
      person(b, [-0.3, FL, -0.2], robes[2], { sit: true });
      fish(b, [1.4, FL, 0.5], 1.5);
      b.loose(() => { for (let i = 0; i < 6; i++) b.box(0.07, 0.45, 0.05, i % 2 ? P.zinc : P.oakSilver, { at: [0.9 + i * 0.28, 1.5, 1.1] }); });
      person(b, [1.6, FL, -0.4], robes[4], { sit: true });
    }, false, th(1));
    shed(b, [L, 0, -3.0], Math.PI / 2, () => {
      for (let i = 0; i < 7; i++) jar(b, [-2.15 + i * 0.7, 0.02, 1.35 + (i % 2) * 0.12], 1.25 - (i % 3) * 0.14, tint(brown, (i % 3) * 0.03));
      for (let i = 0; i < 5; i++) jar(b, [-2.0 + i * 0.9, FL, 0.2], 0.75, tint(brown, 0.05));
      person(b, [1.9, FL, -0.4], robes[1], { sit: true });
    }, true, th(2));
    shed(b, [L, 0, -9.0], Math.PI / 2, () => {
      basket(b, [-1.7, FL, 0.4], P.leaf, 0.36);
      basket(b, [-0.9, FL, 0.4], P.leafAutumn, 0.3);
      basket(b, [0, FL, 0.45], P.white, 0.3);
      b.loose(() => { b.box(1.3, 0.16, 0.5, P.hinoki, { at: [1.4, FL, 0.4] }); });
      person(b, [0.4, FL, -0.4], robes[3], { sit: true });
    }, false, th(3));

    // ---- the empty row on the right
    const R = 5.3;
    shed(b, [R, 0, 8.4], -Math.PI / 2, () => {
      b.loose(() => { b.box(1.6, 0.05, 0.9, P.rushMat, { at: [-1.2, FL, 0] }); });
    }, false, th(1));
    shed(b, [R, 0, 2.4], -Math.PI / 2, null, true, th(0));
    shed(b, [R, 0, -3.6], -Math.PI / 2, () => {
      person(b, [1.0, FL, -0.3], P.oakSilver, { sit: true });
      person(b, [1.8, FL, 0.1], P.mud, { sit: true });
      b.loose(() => { b.cyl(0.12, 0.08, P.oakDark, { at: [1.3, FL, 0.5], rTop: 0.17, segs: 6 }); });
    }, false, th(3));
    // a low shed without a floor, its thatch slipping
    b.group({ at: [R + 0.2, -0.12, -9.4], rot: [0, 0, 0.03] }, () => shed(b, [0, 0, 0], -Math.PI / 2, null, false, tint(P.kayaThatchOld, -0.05), false));
    dog(b, [2.3, 0.04, -5.2], 2.5, P.oakSilver);
    dog(b, [1.2, 0.04, -6.0], 0.6, P.bark);

    // ---- behind the rows: a well, a tree, a cart track; a packhorse at the end of the empty row
    well(b, [10.6, 0.04, -2.0], P.oakSilver);
    b.tree(7.5, { at: [10.4, 0, -9.6], color: P.leafDark });
    b.tree(2, { at: [-11.2, 0, -10.6], kind: 'bush' });
    horse(b, [8.9, 0.04, 9.6], -1.9, P.bark, P.thatch);
    b.cyl(0.07, 1.2, P.bark, { at: [8.5, 0, 11.0], segs: 5 });
    bales(b, [10.9, 0.04, 7.4], 2, 1);
    // buyers and carriers in the lane
    person(b, [-1.9, 0.05, 9.6], robes[1], { hat: true, load: P.reed, rotY: -1.4 });
    person(b, [-1.7, 0.05, 3.4], robes[3], { rotY: -1.6 });
    person(b, [-2.1, 0.05, 1.7], robes[2], { hat: true, rotY: -1.5 });
    person(b, [-1.4, 0.05, -1.4], robes[0], { rotY: -1.2 });
    person(b, [0.7, 0.05, 6.2], P.black, { hat: true, rotY: 0.4 });

    for (const s of [-1, 1]) b.collider(2.6, 23.5, { at: [s * 5.3, 0, 0] });
    b.collider(1.5, 1.5, { at: [10.6, 0, -2.0] });
  },
};
