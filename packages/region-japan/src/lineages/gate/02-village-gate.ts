import { P, mix, tint, type Builder, type BuildingDef, type Vec3 } from '@ah/kit';
import { HALF, NJ, TRACK, WATER, bell, boardRoof, ground, jizo, stakes, strip, sweep } from './shared';

const GZ = 0.6; // the middle of the gate
const ROAD = 1.7; // half the lane

/** The gate: two main posts, two behind them, big crossing timbers and a thick gabled thatch. */
function fourPostGate(b: Builder) {
  const wood = tint(P.hinokiAged, -0.05);
  const dark = P.sugiBoard;
  const plate = 3.15;
  b.group({ at: [0, 0, GZ] }, () => {
    b.sym((s) => {
      b.box(0.62, 0.18, 0.62, P.ishigaki, { at: [s * 2.0, 0, 0.75] });
      b.box(0.5, 0.18, 0.5, P.ishigaki, { at: [s * 2.0, 0, -1.05] });
      b.box(0.4, plate - 0.1, 0.32, wood, { at: [s * 2.0, 0.12, 0.75] }); // the main posts
      b.box(0.26, plate - 0.1, 0.26, wood, { at: [s * 2.0, 0.12, -1.05] }); // the pair behind
      for (const y of [0.75, 2.3]) b.box(0.12, 0.22, 1.9, wood, { at: [s * 2.0, y, -0.15] });
      b.box(0.22, 0.3, 3.7, wood, { at: [s * 2.0, plate - 0.32, -0.15] }); // carries the eave purlins
      // the leaves, folded back along the lane
      b.box(0.08, 2.15, 1.5, dark, { at: [s * 1.76, 0.22, -0.2] });
      for (const y of [0.45, 1.2, 1.95]) b.box(0.05, 0.12, 1.5, wood, { at: [s * 1.69, y, -0.2] });
    });
    b.box(5.3, 0.36, 0.34, wood, { at: [0, 2.5, 0.75] }); // the great lintel
    b.box(4.7, 0.22, 0.2, wood, { at: [0, 2.6, -1.05] });
    for (const z of [1.5, -1.8]) b.box(5.0, 0.2, 0.2, wood, { at: [0, plate - 0.06, z] });
    b.box(0.2, 1.15, 0.2, wood, { at: [0, plate - 0.1, -0.15] });
    b.sym((s) => b.box(0.2, 1.3, 0.2, wood, { at: [s * 2.0, plate, -0.15] }));
    b.thatchRoof(4.7, 3.0, 2.0, P.kayaThatchOld, { at: [0, plate + 0.05, -0.15], form: 'kirizuma', thick: 0.5, overhang: 0.75, verge: 0.65, ridge: 'bamboo', wall: dark });
  });
}

/** A hedge of living bamboo on the bank: clumps of stems and leaf, with a rail lashed along it. */
function bambooHedge(b: Builder, x0: number, x1: number, z: number, y: number) {
  const n = Math.round(Math.abs(x1 - x0) / 0.5);
  const list: { p0: Vec3; p1: Vec3; r: number; blunt?: boolean }[] = [];
  for (let i = 0; i <= n; i++) {
    const x = x0 + ((x1 - x0) * i) / n;
    list.push({ p0: [x, y, z + b.range(-0.25, 0.25)], p1: [x + b.range(-0.3, 0.3), y + b.range(3.0, 4.2), z + b.range(-0.4, 0.4)], r: 0.045 });
  }
  stakes(b, list, P.bamboo);
  const m = Math.round(Math.abs(x1 - x0) / 0.85);
  for (let i = 0; i < m; i++) {
    const x = x0 + ((x1 - x0) * (i + 0.5)) / m + b.range(-0.2, 0.2);
    const tall = b.range(1.5, 2.3);
    b.blob(0.72, mix(P.leaf, i % 3 ? P.leafDark : P.bamboo, b.range(0.1, 0.5)), { at: [x, y + 0.55 + tall * 0.6, z + b.range(-0.25, 0.25)], stretch: [0.95, tall, 0.9], detail: 0 });
  }
  b.box(Math.abs(x1 - x0), 0.09, 0.09, P.wattle, { at: [(x0 + x1) / 2, y + 0.95, z + 0.62] });
}

export const villageGate: BuildingDef = {
  id: 'village-gate',
  name: 'Gate of a self-governing village',
  style: 'Muromachi vernacular',
  date: 'c. 1380 to 1570',
  summary:
    'In the fourteenth century villages round the lake began to run their own affairs, with an assembly, written rules, a common purse and their own courts (such a village is called a so). ' +
    'In times of civil war they also had to defend themselves, so a ditch, a bank with a hedge of bamboo and a gate at the lane’s end shut in the houses and the shared shrine. ' +
    'The gate has only four posts and a roof of reed thatch; it marks where the village’s own law began as much as it bars the way. ' +
    'Many such places lost their defences when the lords of the late sixteenth century disarmed the countryside.',
  materials: ['chestnut and cypress posts', 'lake reed thatch', 'earth bank', 'living bamboo', 'field stones'],
  modelledOn:
    'Sugaura, Nagahama, whose thatched gates at the east and west ends of the village still stand: they are thought to have been set up first in the late fifteenth or sixteenth century, and a board in the east gate dates its present timbers to 1828. The ditch and bank are generic, after the moated villages and temple towns of the plain, such as Kanamori in Moriyama, which twice fought the troops of Oda Nobunaga in the early 1570s.',
  lookFor: [
    { label: 'Four-legged gate (shisoku-mon)', note: 'Two stout main posts in front, two lighter ones behind and a heavy thatched roof: the name Sugaura gives to its village gates.', at: [2.3, 2.9, GZ + 1.1] },
    { label: 'Bank and bamboo hedge', note: 'Earth from the ditch thrown up inside it and planted with bamboo, whose roots hold the bank and whose stems are hard to get through.', at: [-9, 2.8, 4.4] },
    { label: 'Stakes in the ditch', note: 'Sharpened poles set in rows to stop men and horses from riding at the bank.', at: [9.5, 0.9, 13.4] },
    { label: 'Village bell', note: 'Rung to call the assembly, or everyone with whatever weapon they had.', at: [6.4, 2.3, -4.2] },
    { label: 'Stone Jizo', note: 'The bodhisattva who looks after travellers and children, set where the lane leaves the village.', at: [-4.2, 1.0, 14.9] },
  ],
  build(b) {
    const X = HALF;
    // ---- the ditch across the front, its earth thrown up in a bank behind it
    b.trench(-X, X, 6.4, 12.6, 1.9, { slope: 2, color: mix(P.mud, P.earth, 0.3) });
    strip(b, [[-X, 9.5], [X, 9.5]], 1.85, WATER, P.water, { mat: 'glass' });
    const bank = mix(P.earth, P.turf, 0.45);
    b.sym((s) => sweep(b, [[s * 2.9, 4.2], [s * X, 4.2]], [[-1.95, 0], [-0.7, 1.35], [0.7, 1.35], [1.95, 0]], bank));
    b.lasting(() => { b.sym((s) => bambooHedge(b, s * 3.4, s * (X - 0.5), 4.2, 1.2)); });
    // the ends of the bank faced with stones beside the lane
    b.sym((s) => {
      for (let i = 0; i < 9; i++) b.blob(b.range(0.28, 0.42), P.ishigaki, { at: [s * (2.85 + (i % 3) * 0.08), 0.18 + Math.floor(i / 3) * 0.42, 4.2 + ((i % 3) - 1) * (1.05 - Math.floor(i / 3) * 0.3)], stretch: [0.7, 0.8, 1.2], detail: 0 });
    });

    // ---- the lane, and a bridge of planks that can be drawn in
    ground(b, -ROAD, ROAD, 12.6, X, TRACK, 0.04);
    ground(b, -ROAD, ROAD, -X, 6.4, TRACK, 0.04);
    b.sym((s) => {
      b.log(0.2, 7.6, P.hinokiAged, { at: [s * 1.25, -0.32, 9.5], axis: 'z', segs: 6 });
      for (const z of [8.3, 10.7]) b.box(0.24, 1.7, 0.24, P.hinokiAged, { at: [s * 1.35, -1.95, z] });
    });
    for (const z of [8.3, 10.7]) b.box(3.5, 0.22, 0.24, P.hinokiAged, { at: [0, -0.5, z] });
    for (let i = 0; i < 14; i++) b.box(3.6, 0.09, 0.5, tint(P.sugiBoard, i % 2 ? 0.03 : -0.02), { at: [i % 3 ? 0.04 : -0.06, 0.07, 9.5 + (i - 6.5) * 0.54] });
    b.deck(3.6, 7.6, 0.16, { at: [0, 0, 9.5] });

    // ---- stakes: a row on the outer lip and another at the foot of the bank
    const list: { p0: Vec3; p1: Vec3; r: number }[] = [];
    b.sym((s) => {
      for (let i = 0; i < 18; i++) {
        const x = s * (2.9 + i * 0.84);
        list.push({ p0: [x, -0.5, 12.3], p1: [x + b.range(-0.2, 0.2), 1.0 + b.range(-0.15, 0.2), 13.5], r: 0.075 });
        if (i % 2) list.push({ p0: [x + 0.3, -1.5, 7.9], p1: [x + 0.3 + b.range(-0.2, 0.2), -0.1, 8.9], r: 0.07 });
      }
    });
    stakes(b, list, P.hinokiAged);

    fourPostGate(b);
    // fence of poles closing the space between gate and bank
    const wing: { p0: Vec3; p1: Vec3; r: number }[] = [];
    b.sym((s) => {
      for (let i = 0; i < 7; i++) wing.push({ p0: [s * (2.4 + i * 0.24), 0, 1.4 + i * 0.2], p1: [s * (2.4 + i * 0.24), 2.1, 1.4 + i * 0.2], r: 0.08 });
    });
    stakes(b, wing, P.sugiBoard);

    // ---- outside: the wayside Jizo under a little roof, and a cairn at the boundary
    b.group({ at: [-4.2, 0, 15.2], rotY: 0.35 }, () => {
      b.box(1.7, 0.22, 1.1, P.ishigaki);
      b.sym((s) => b.box(0.1, 1.45, 0.1, P.hinokiAged, { at: [s * 0.68, 0.22, 0.25] }));
      b.box(1.5, 1.45, 0.07, P.sugiBoard, { at: [0, 0.22, -0.38] });
      boardRoof(b, 1.5, 1.0, 0.45, [0, 1.65, 0], { overhang: 0.22, stones: false });
      jizo(b, [-0.3, 0.22, 0], 0.95);
      jizo(b, [0.38, 0.22, 0.02], 0.7);
    });
    for (let i = 0; i < 6; i++) b.blob(0.24, P.ishigaki, { at: [3.6 + (i % 3) * 0.35, 0.12 + Math.floor(i / 3) * 0.25, 15.4 + (i % 2) * 0.2], detail: 0 });

    // ---- inside: the bell, the watch hut, the assembly house, a garden plot
    b.group({ at: [6.4, 0, -4.2] }, () => {
      b.sym((s) => b.beam([s * 0.95, 0, 0], [s * 0.75, 2.75, 0], 0.18, 0.18, P.hinokiAged));
      b.box(2.1, 0.18, 0.2, P.hinokiAged, { at: [0, 2.7, 0] });
      boardRoof(b, 2.2, 1.3, 0.5, [0, 2.88, 0], { overhang: 0.25, stones: false });
      bell(b, [0, 2.7, 0], 0.27);
      b.log(0.06, 0.8, P.sugiBoard, { at: [0.55, 2.25, 0.15], segs: 5 });
    });
    b.group({ at: [-6.6, 0, -4.4] }, () => {
      b.box(4.0, 2.1, 3.0, P.tsuchikabe);
      b.box(2.0, 1.75, 0.08, P.black, { at: [0.6, 0.1, 1.5], ...NJ });
      b.box(0.7, 1.0, 0.1, P.sugiBoard, { at: [-1.3, 0.8, 1.5] });
      for (const x of [-1.95, -0.5, 1.7, 1.95]) b.box(0.14, 2.1, 0.14, P.hinokiAged, { at: [x, 0, 1.5] });
      b.box(4.2, 0.14, 0.16, P.hinokiAged, { at: [0, 1.95, 1.5] });
      boardRoof(b, 4.0, 3.0, 0.85, [0, 2.1, 0]);
      // spears and a plank shield by the door
      b.loose(() => { stakes(b, [0, 1, 2].map((i) => ({ p0: [2.15 + i * 0.12, 0, 1.75 - i * 0.2] as Vec3, p1: [2.05, 2.7, 1.5 - i * 0.2] as Vec3, r: 0.03 })), P.hinokiAged); });
      b.loose(() => { b.box(0.6, 1.3, 0.06, P.sugiBoard, { at: [-0.55, 0, 1.85], rot: [-0.2, 0, 0] }); });
    });
    b.group({ at: [9.8, 0, -11.6] }, () => {
      b.box(7.4, 2.3, 4.8, P.tsuchikabe);
      b.box(7.5, 0.8, 4.9, P.sugiBoard);
      for (const x of [-3.7, -1.85, 0, 1.85, 3.7]) b.sym((s) => b.box(0.18, 2.35, 0.18, P.hinokiAged, { at: [x, 0, s * 2.4] }));
      b.lattice(1.6, 1.3, P.hinokiAged, { at: [0.92, 0.85, 2.42], facing: '+z', pattern: 'bars', cells: [6, 1], backing: P.sugiBoard });
      b.panel(1.5, 1.9, P.black, { at: [-0.92, 0.05, 2.42], facing: '+z' });
      b.panel(1.2, 1.9, P.black, { at: [-3.7, 0.05, 0.4], facing: '-x' });
      b.veranda(7.4, 4.8, 0.9, P.sugiBoard, { only: ['+z'], h: 0.45 });
      b.thatchRoof(7.4, 4.8, 3.1, P.kayaThatchOld, { at: [0, 2.3, 0], form: 'yosemune', thick: 0.6, overhang: 0.95 });
    });
    ground(b, -14.5, -5.0, -15.5, -9.5, P.soil, 0.06);
    b.lasting(() => { for (let i = 0; i < 5; i++) for (let j = 0; j < 7; j++) b.blob(0.26, j % 3 ? P.leaf : P.paddyGreen, { at: [-14 + j * 1.4, 0.2, -15 + i * 1.25], stretch: [1.4, 0.8, 1], detail: 0 }); });
    b.tree(8.5, { at: [15.0, 0, -3.0], kind: 'round', color: P.leafDark });
    b.tree(5, { at: [-15.4, 0, -4.6], kind: 'round', color: P.leafAutumn });
    b.light([-6.0, 0, -2.2], 2.2, 0xff9a50);

    // ---- walking
    b.sym((s) => {
      b.collider(X - 2.7, 1.8, { at: [(s * (X + 2.7)) / 2, 0, 4.2] });
      b.collider(0.5, 2.4, { at: [s * 2.05, 0, GZ - 0.1] });
    });
    b.collider(4.2, 3.2, { at: [-6.6, 0, -4.4] });
    b.collider(7.6, 5, { at: [9.8, 0, -11.6] });
    b.collider(2, 0.4, { at: [6.4, 0, -4.2] });
    b.collider(1.7, 1.1, { at: [-4.2, 0, 15.2] });
  },
};
