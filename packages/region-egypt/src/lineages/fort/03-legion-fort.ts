import { P, donkey, mix, tint, waterJars, type Builder, type BuildingDef } from '@ah/kit';
import { Bag, RING, block, clutter, fr, horse, merlonBox, merlons, oven, ringWall, sideOf, torch, uMerlons, uTower, wallStair, well, type Pt } from './shared';

/** Half-side of the square (outer face), thickness of the wall, height of the walk and of the parapet, of the towers. */
const S = 33.4, T = 3, WALK = 6.4, TOP = 7.4, TWR = 9.2, FOOT = 1.1;
/** Edge of the columned streets, the line of their columns, and the front of the rows behind them. */
const COL = 3.5, ROW = 5.7;

/** A cheap plastered column: six-sided, with block base and capital. 32 triangles. */
function shafts(K: Bag, list: Pt[], h: number, r = 0.27) {
  for (const [x, z] of list) {
    const f = fr([x, 0, z]);
    K.box(f, -r * 1.3, r * 1.3, 0, 0.3, -r * 1.3, r * 1.3);
    K.box(f, -r * 1.45, r * 1.45, h - 0.36, h, -r * 1.45, r * 1.45);
    for (let i = 0; i < 6; i++) {
      const p = (k: number, y: number, rr: number) => f(Math.sin((k * Math.PI) / 3) * rr, y, Math.cos((k * Math.PI) / 3) * rr);
      K.quad(p(i, 0.3, r), p(i + 1, 0.3, r), p(i + 1, h - 0.36, r * 0.82), p(i, h - 0.36, r * 0.82));
    }
  }
}

const steps = (a: number, c: number, s: number) => Array.from({ length: Math.round((c - a) / s) + 1 }, (_, i) => a + ((c - a) * i) / Math.round((c - a) / s));

function defences(b: Builder) {
  const mud = P.mudBrickEgypt, fired = P.romanBrickEgypt, stone = P.silsilaSandstone;
  const W = new Bag(), F = new Bag(), M = new Bag();
  const g: Pt[] = [[-2.1, 2.1]], gaps = { '+z': g, '+x': g, '-x': g };
  ringWall(F, S, S, [[0.18, 0], [0.16, FOOT], [0, FOOT]], { gaps });
  ringWall(W, S, S, [[0, 0], [-0.16, TOP], [-0.7, TOP], [-0.72, WALK], [-T, WALK], [-T - 0.12, 0]], { gaps });
  for (const s of RING) {
    const { f } = sideOf(S, S, s), front = s === '+z', gate = s !== '-z';
    const r = front ? 2.5 : 2.2, c = front ? 4.7 : 4.4;
    if (gate) for (const x of [-c, c]) {
      uTower(W, f, x, r, 0, TWR, { back: T });
      uTower(F, f, x, r, 0, FOOT, { back: 0, lid: false, grow: 0.14 });
      uMerlons(M, f, x, r - 0.18, TWR, 5, { h: 0.85 });
    }
    for (const x of s === '-z' ? [-17, 0, 17] : [-18, 18]) {
      uTower(W, f, x, 2.3, 0, TWR - 0.6, { back: T });
      uTower(F, f, x, 2.3, 0, FOOT, { back: 0, lid: false, grow: 0.14 });
      uMerlons(M, f, x, 2.12, TWR - 0.6, 5, { h: 0.85 });
    }
    const runs: Pt[] = gate ? [[-27.6, -20.6], [-15.4, -c - r - 0.2], [c + r + 0.2, 15.4], [20.6, 27.6]] : [[-27.6, -19.6], [-14.4, -2.6], [2.6, 14.4], [19.6, 27.6]];
    for (const [x0, x1] of runs) merlons(M, f, x0, x1, TOP, { h: 0.8, step: 3.2, t: 0.5, z: -0.43, fill: 0.55 });
  }
  b.sym((s) => {
    wallStair(W, fr([s * 9, 0, -S + T + 1.2], s > 0 ? 0 : Math.PI), 7, WALK, s > 0 ? 1.2 : -1.2, 10);
    wallStair(W, fr([s * 12, 0, S - T], s > 0 ? 0 : Math.PI), 7, WALK, s > 0 ? 1.2 : -1.2, 10);
  });
  W.add(b, mud);
  F.add(b, fired);
  M.add(b, tint(mud, 0.03));
  // square towers at the four corners, as at Luxor and Nag el-Hagar
  for (const x of [-1, 1]) for (const z of [-1, 1]) {
    const c = S - 0.7;
    b.batterWall(6, TWR + 0.5, 6, mud, { at: [x * c, 0, z * c], batter: 0.02 });
    b.box(6.2, FOOT, 6.2, fired, { at: [x * c, 0, z * c] });
    const Q = new Bag();
    merlonBox(Q, [x * c, TWR + 0.5, z * c], 2.8, 2.8, { h: 0.85, n: 3 });
    Q.add(b, tint(mud, 0.03));
  }
  // the three gates: stone arches, with a room of brick over them
  for (const s of ['+z', '+x', '-x'] as const) {
    const { f, yaw } = sideOf(S, S, s), front = s === '+z';
    b.archway(4.4, front ? 8 : 7.2, stone, { at: f(0, 0, -T / 2 + 0.12), rotY: yaw, t: T + 0.2, open: 3, openH: front ? 4.6 : 4.2, shape: 'round', surround: tint(stone, 0.05) });
    const Q = new Bag();
    merlons(Q, f, -2.1, 2.1, front ? 8 : 7.2, { h: 0.75, step: 1.4, t: 0.45, z: -0.2 });
    Q.add(b, stone);
    for (const x of [-1.42, 1.42]) b.box(0.14, 3.2, 1.45, tint(P.cedarMast, -0.05), { at: f(x, 0, -T - 0.7), rotY: yaw });
  }
}

/** The headquarters: a court of columns, a long hall across it, and the chapel of the standards at the back. */
function headquarters(b: Builder) {
  const wall = P.limewashNile, brick = P.romanBrickEgypt, open = b.cutaway;
  const HX = 11.5, z0 = -ROW, z1 = -14.4, z2 = -21.4, z3 = -28.6;
  // the court, walled at the sides, its front a row of columns on the street
  const W = new Bag(), K = new Bag(), R = new Bag();
  const f = fr([0, 0, 0]);
  b.sym((s) => W.box(f, s * HX - 0.25, s * HX + 0.25, 0, 3.9, z1, z0));
  shafts(K, [...[-10, -6.8, -3.6, 3.6, 6.8, 10].map((x): Pt => [x, z0 - 0.2]), ...[-8.7, 8.7].flatMap((x) => [-9, -11.8].map((z): Pt => [x, z]))], 3.4);
  b.sym((s) => R.box(f, Math.min(s * 8.3, s * 11.7), Math.max(s * 8.3, s * 11.7), 3.4, 3.7, z1, z0 + 0.3));
  R.box(f, -8.3, 8.3, 3.4, 3.7, z0 - 0.6, z0 + 0.3);
  // the hall across the back: walls 0.5 m thick, high windows, three doorways to the court
  const H = 7.6, Hall = new Bag();
  ringWall(Hall, HX, (z1 - z2) / 2, [[0, 0], [-0.08, H], [-0.5, H], [-0.5, 0]], { gaps: { '+z': [[-1.6, 1.6]], '-z': [[-1.8, 1.8]] } });
  Hall.add(b, wall, { at: [0, 0, (z1 + z2) / 2] });
  W.box(f, -1.6, 1.6, 4.2, H, z1 - 0.5, z1 - 0.02);
  if (!open) W.box(f, -1.8, 1.8, 4.8, H, z2 + 0.02, z2 + 0.5);
  const P1 = new Bag();
  for (const x of [-8.6, -5.6, 5.6, 8.6]) for (const [zz, a] of [[z1, 0], [z2, Math.PI]] as const) P1.pane(fr([x, 0, zz], a), 0, 5.4, 1, 1.2, 0);
  P1.add(b, tint(P.nileMud, -0.18));
  b.sym((s) => {
    const D = new Bag();
    D.pane(fr([0, 0, z1]), s * 6.6, 0, 1.4, 2.8, 0.03);
    D.add(b, tint(P.cedarMast, -0.05));
  });
  if (!open) {
    b.box(HX * 2 + 0.4, 0.3, z1 - z2 + 0.4, brick, { at: [0, H, (z1 + z2) / 2] });
    b.box(HX * 2 - 0.6, 0.3, z1 - z2 - 0.6, tint(P.mudPlasterNile, -0.03), { at: [0, H + 0.3, (z1 + z2) / 2] });
  }
  b.box(HX * 2 - 1, 0.07, z1 - z2 - 1, P.paving, { at: [0, 0, (z1 + z2) / 2] });
  shafts(K, [-8, -4.2, 4.2, 8].map((x): Pt => [x, (z1 + z2) / 2 - 1.4]), 6.6, 0.34);
  // the chapel: a square room, and at its back an apse with painted figures under a half dome
  const cz = (z2 + z3) / 2, cd = z2 - z3, ch = 6.6, Ch = new Bag();
  ringWall(Ch, 4.4, cd / 2, [[0, 0], [-0.08, ch], [-0.5, ch], [-0.5, 0]], { gaps: { '+z': [[-1.8, 1.8]] } });
  Ch.add(b, wall, { at: [0, 0, cz] });
  if (!open) b.box(9, 0.35, cd + 0.2, brick, { at: [0, ch, cz] });
  const az = z3 + 3.5, ar = 2.7;
  b.lathe([[ar, 0.7], [ar, 3.9], [ar * 0.88, 5], [ar * 0.55, 5.8], [0, 6.1]], P.reliefYellow, { at: [0, 0, az], start: Math.PI / 2, sweep: Math.PI, segs: 10 });
  b.sym((s) => b.box(1.2, 6.1, 0.3, wall, { at: [s * (ar + 0.6), 0, az] }));
  b.cyl(ar + 0.1, 0.7, P.paving, { at: [0, 0, az], segs: 14 });
  // four standing men in long cloaks, only as flat shapes of colour
  const robe = [mix(P.reliefRed, P.egyptianBlue, 0.42), P.limewashNile];
  const G = [new Bag(), new Bag()], N = new Bag(), L = new Bag();
  [-0.72, -0.25, 0.25, 0.72].forEach((a, i) => {
    const q = fr([Math.sin(Math.PI + a) * (ar - 0.16), 0.95, az + Math.cos(Math.PI + a) * (ar - 0.16)], a);
    G[i % 2].quad(q(-0.36, 0, 0), q(0.36, 0, 0), q(0.24, 1.75, 0), q(-0.24, 1.75, 0));
    N.pane(q, 0, 1.75, 0.27, 0.34, 0);
    L.pane(q, 0, 1.62, 0.66, 0.66, -0.02);
  });
  G[0].add(b, robe[0]);
  G[1].add(b, robe[1]);
  N.add(b, P.palmLog);
  L.add(b, P.giltElectrum);
  // offices either side of the chapel
  b.sym((s) => block(b, 7, 3.4, cd - 0.4, wall, { at: [s * 8, 0, cz + 0.2], parapet: 0.3, rotY: s * (Math.PI / 2), doors: [], windows: [] }));
  W.add(b, wall);
  K.add(b, P.stuccoIvory);
  R.add(b, tint(P.mudPlasterNile, -0.03));
  torch(b, [-2.4, 0, z1 + 1], 2, 4.5);
  torch(b, [2.4, 0, z1 + 1], 2, 4.5);
  for (const x of [-1.4, 1.4]) b.light([x, 0, az + 2.2], 2.6, 0xffb060);
  b.sym((s) => {
    b.collider(0.6, z0 - z1, { at: [s * HX, 0, (z0 + z1) / 2] });
    b.collider(HX - 1.6, 0.6, { at: [s * (HX + 1.6) / 2, 0, z1 - 0.25] });
    b.collider(0.6, z1 - z2, { at: [s * (HX - 0.25), 0, (z1 + z2) / 2] });
    b.collider(HX - 1.8, 0.6, { at: [s * (HX + 1.8) / 2, 0, z2 + 0.25] });
    b.collider(7.6, cd, { at: [s * 7.7, 0, cz] });
  });
  b.collider(8, 3.4, { at: [0, 0, z3 + 1.7] });
}

function build(b: Builder) {
  const mud = P.mudPlasterNile;
  defences(b);
  headquarters(b);

  // ---- the two streets, and where they cross four tall columns on pedestals
  const pave = tint(P.paving, -0.02);
  b.box(COL * 2, 0.05, S - COL, pave, { at: [0, 0, (S + COL) / 2], jitter: false });
  b.box(S * 2, 0.05, COL * 2, pave, { at: [0, 0, 0], jitter: false });
  for (const x of [-1, 1]) for (const z of [-1, 1]) {
    b.box(1.3, 1.5, 1.3, P.silsilaSandstone, { at: [x * 2.1, 0, z * 2.1] });
    b.column(0.4, 6.6, P.stuccoIvory, { at: [x * 2.1, 1.5, z * 2.1], order: 'corinthian', segs: 8 });
    // a plain standing figure on each: one for each of the four emperors
    b.cyl(0.3, 1.5, P.bronze, { at: [x * 2.1, 8.1, z * 2.1], rTop: 0.2, segs: 6 });
    b.sphere(0.17, P.bronze, { at: [x * 2.1, 9.75, z * 2.1], segs: 6 });
    b.collider(1.3, 1.3, { at: [x * 2.1, 0, z * 2.1] });
  }

  // ---- porches along both streets, their roofs leaning on the rows behind
  const K = new Bag(), R = new Bag(), h = 3.2, long = steps(ROW + 0.4, 28.2, 3.7), short = steps(ROW + 0.4, 22.6, 4.1);
  const list: Pt[] = [];
  for (const s of [-1, 1]) {
    for (const x of long) list.push([s * x, COL]);
    for (const x of steps(13.4, 28.2, 3.7)) list.push([s * x, -COL]);
    for (const z of short) list.push([s * COL, z]);
    list.push([s * COL, COL]);
    const e = COL - 0.35;
    R.box(fr([0, 0, 0]), Math.min(s * e, s * ROW), Math.max(s * e, s * ROW), h, h + 0.25, e, 22.9);
    R.box(fr([0, 0, 0]), Math.min(s * ROW, s * 28.4), Math.max(s * ROW, s * 28.4), h, h + 0.25, e, ROW);
    R.box(fr([0, 0, 0]), Math.min(s * 13, s * 28.4), Math.max(s * 13, s * 28.4), h, h + 0.25, -ROW, -e);
  }
  shafts(K, list, h);
  K.add(b, P.stuccoIvory);
  R.add(b, tint(mud, -0.04));

  // ---- the barracks: rows of rooms, two of them back to back, doors to the lanes between
  const n = 7, w = 3.24, xs = Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * w), ribs = xs.slice(1).map((x) => x - w / 2);
  const D = tint(P.palmLog, -0.2);
  b.sym((s) => {
    const x = s * (ROW + (n * w) / 2);
    block(b, n * w, 3.1, 5, mud, { at: [x, 0, ROW + 2.5], doors: xs, ribs, parapet: 0.3, lean: 0.01, doorColor: D });
    block(b, n * w, 3.1, 4.6, mud, { at: [x, 0, 16.2], rotY: Math.PI, doors: xs, ribs, parapet: 0.3, lean: 0.01, doorColor: D });
    block(b, n * w, 3.1, 4.6, mud, { at: [x, 0, 20.8], doors: xs, ribs, parapet: 0.3, lean: 0.01, doorColor: D });
    b.collider(n * w, 5, { at: [x, 0, ROW + 2.5] });
    b.collider(n * w, 9.2, { at: [x, 0, 18.5] });
    clutter(b, [s * 12, 3.12, 20.8], s);
    clutter(b, [s * 21, 3.12, 8], -s);
  });

  // ---- the storehouses on one side of the headquarters, vaulted in brick
  b.brickVault(4.9, 15, 2.2, P.mudBrickPale, { at: [-21, 0, -13.4], n: 3, walls: 2.3, front: { kind: 'door', w: 1.3, h: 2.4 }, back: 'window' });
  b.collider(14.7, 15, { at: [-21, 0, -13.4] });
  b.loose(() => {
    for (const [x, z] of [[-14.6, -23.4], [-13.9, -24.2]] as const) b.box(1, 0.6, 0.7, P.linenSail, { at: [x, 0, z] });
  });
  // ---- on the other the commander's house, round its own small court
  block(b, 14.6, 3.4, 4.4, P.limewashNile, { at: [21, 0, -8], doors: [0], windows: [[-5, 2], [-2.6, 2], [2.6, 2], [5, 2]] });
  block(b, 4.2, 6, 8, P.limewashNile, { at: [26.2, 0, -14.2], rotY: 0, windows: [[-0.9, 4.2], [0.9, 4.2]] });
  block(b, 4.2, 3.4, 8, P.limewashNile, { at: [15.8, 0, -14.2] });
  block(b, 14.6, 3.4, 3.4, P.limewashNile, { at: [21, 0, -19.9], doors: [0] });
  b.collider(14.6, 14, { at: [21, 0, -13.5] });

  // ---- the well, the ovens, the drill ground inside the gate
  well(b, 1.3, [22, 0, -25.4], P.romanBrickEgypt);
  b.collider(3.2, 3.2, { at: [22, 0, -25.4] });
  for (const x of [-26.5, -24.6]) oven(b, [x, 0, -26.6], 0, 0.8);
  waterJars(b, [18.4, 0, -26.8], 0.3, { kind: 'ballas', n: 8 });
  horse(b, [13, 0, 26.2], 1.2, 0x6b4630);
  horse(b, [16, 0, 26.6], 1.4, 0x8a8078);
  donkey(b, [-15, 0, 26.4], -1.1, { panniers: true });
  for (const x of [-1, 1]) torch(b, [x * 3, 0, 28.8], 2, 5);
  torch(b, [-9, 0, 12.4], 1.8, 4);
  torch(b, [9, 0, 12.4], 1.8, 4);

  // ---- the wall as a walker meets it
  for (const s of ['+z', '+x', '-x'] as const) {
    const { f } = sideOf(S, S, s), side = s !== '+z', L = S - 1.6;
    for (const e of [-1, 1]) {
      const [x, , z] = f(e * (1.6 + L / 2), 0, -T / 2);
      b.collider(side ? T : L, side ? L : T, { at: [x, 0, z] });
    }
  }
  b.collider(S * 2, T, { at: [0, 0, -S + T / 2] });
}

export const legionFort: BuildingDef = {
  id: 'legion-fort',
  name: 'Late Roman fort',
  style: 'Roman military, age of Diocletian',
  date: 'c. AD 300',
  summary:
    'After revolts in the 290s, in which the nearby town of Koptos was attacked and is said to have been destroyed, the emperor Diocletian came to Egypt himself, and garrisons were set along the Upper Nile. ' +
    'Their forts follow a pattern known from Syria to the Danube: a rectangle with jutting towers, two columned streets that cross in the middle, and a headquarters facing the crossing. The material is Egyptian, sun-dried brick on a foot of fired brick. ' +
    'Unlike the older small forts on the desert road, this one has towers that stand well out, so that archers can shoot along the wall.',
  materials: ['sun-dried mud brick', 'fired red brick', 'reused sandstone for gates', 'lime plaster and paint', 'palm logs'],
  lookFor: [
    { label: 'U-shaped towers', note: 'They stand out from the wall with a rounded front and flank the gates. The four at the corners are square.', at: [18, 6.4, 35.8] },
    { label: 'Four columns at the crossing', note: 'A tetrastylon marks where the streets meet. At Luxor such groups carried statues of the four emperors who ruled together.', at: [2.1, 7, 2.6] },
    { label: 'Columned streets', note: 'Shaded walks line both main streets, as in the cities of the Roman east.', at: [3.5, 3.4, 16] },
    { label: 'Chapel of the standards', note: 'In the apse at the back of the headquarters stand painted figures, shown here only as shapes. At Luxor they are thought to be the four emperors, painted over the reliefs of a temple room.', at: [0, 3.2, -26.6] },
    { label: 'Barrack rows', note: 'Long blocks of small rooms, one door each, for a few men and their gear.', at: [15, 3.6, 13.8] },
    { label: 'Fired-brick foot', note: 'Mud brick dissolves when it stands in the damp. The lowest metre is of fired brick, common in Egypt only since the Romans.', at: [-24, 0.8, 33.7] },
  ],
  modelledOn: 'Generic, after the fort built round Luxor temple about 300 and the fort at Nag el-Hagar near Kom Ombo (about 150 m square), with towers like those of Dionysias in the Fayum. Shown at rather less than half their length; the barracks and stores are typical, not copied.',
  influences: ['diocletian-fort'],
  build,
};
