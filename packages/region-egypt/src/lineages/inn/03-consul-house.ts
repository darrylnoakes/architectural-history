import { P, datePalm, donkey, mix, nileBoat, spread, tint, waterJars, type BuildingDef } from '@ah/kit';
import { Bag, Front, arches, fr, parapet, plank, posts, riverFront, type Fr } from './shared';

/*
 * Stands alone, 24 x 28. The front (+Z) is the river: the bank's face is at z = 6 and the model digs its
 * own strip of water from there to z = 14. The house stands on the left, its yard on the right.
 */
const X0 = -9.4, X1 = 2.8, Z0 = -11.4, Z1 = -3.2; // the house
const LX0 = -6.1, LX1 = -0.5, LD = 2.7; // the loggia upstairs
const GF = 3.5, TOP = 6.9, TER = 0.8;
const BANK = 6;

export const consulHouse: BuildingDef = {
  id: 'consul-house',
  name: 'House of the consular agent',
  style: 'Upper Egyptian town house, Muhammad Ali’s time',
  date: 'c. 1840',
  summary:
    'Before there were hotels, a European on the Nile slept on his hired boat, and when he needed a letter sent, a guide, or a dinner, he called on the consular agent. ' +
    'Agents were local merchants, Muslim or Copt, who took on the business of a foreign power, mostly without pay, for the standing and the protection it gave. ' +
    'The house is an ordinary good one of the river bank: mud brick and whitewash, a big bare room lined with divans, an open loggia to the north wind. The flagstaff is what sets it apart. ' +
    'Some agents also dug for antiquities and dealt in them; the pieces in the yard wait for a boat to Alexandria.',
  materials: ['sun-dried mud brick', 'mud plaster and whitewash', 'palm logs and matting', 'sawn timber for the shutters', 'reused sandstone blocks'],
  lookFor: [
    { label: 'Flagstaff', note: 'Boats looked for the flag as they came round the bend, and saluted it with their guns. This one is a plain pennant; some agents flew two or three nations’ flags.', at: [4.5, 9.4, 1.9] },
    { label: 'North loggia', note: 'An open arcaded room over the door with cushioned benches round the walls. Guests are given coffee and pipes here in the wind off the river.', at: [-3.3, 6.0, -3.0] },
    { label: 'Two old stones at the door', note: 'Blocks from the temple, set up as doorposts and seats. Good stone lay about in every town, and nobody thought it odd to use it.', at: [-2.0, 1.9, -2.8] },
    { label: 'Vine arbour', note: 'A frame of poles shades the terrace. Behind the house are a cooking yard and the oven.', at: [-7.4, 3.5, -0.4] },
    { label: 'Houseboat (dahabiya)', note: 'A long sailing houseboat with cabins aft, hired by the month at Cairo with captain and crew. It is the travellers’ real hotel, and it is moored to the bank by a plank.', at: [4.5, 2.6, 10.4] },
    { label: 'Antiquities in the yard', note: 'A coffin lid, a column drum and carved blocks. From 1835 the law forbade taking antiquities out of the country, with little effect.', at: [9.7, 1.3, -8.4] },
  ],
  modelledOn:
    'Generic. The best known agent’s house was at Luxor, where Mustafa Agha Ayat, agent for the United States and later for Britain, Belgium and Russia, built his in the early 1850s among the columns of the temple; Amelia Edwards saw it, and dined at his other house outside the town, in 1874. It was pulled down in the late 1880s when the temple was cleared. This one stands on the open bank and is of the plain local kind.',
  influences: ['description-egypte'],
  revisions: [
    { year: 1870, note: 'By 1870 steamers bring parties of tourists. The agent, now the second of his family, has put in glass, green louvred shutters and a kerosene lamp at the door, and hires out donkeys with English names.' },
  ],
  build(b) {
    const later = b.since(1870);
    const mud = b.pick([P.mudPlasterNile, tint(P.mudPlasterNile, -0.02), mix(P.mudPlasterNile, P.mudBrickPale, 0.4)]);
    const white = P.limewashNile, wood = tint(P.palmLog, -0.12), shadow = tint(P.nileMud, -0.18);
    const o = fr([0, 0, 0]);
    const W = X1 - X0, D = Z1 - Z0, cx = (X0 + X1) / 2, cz = (Z0 + Z1) / 2;
    const q = { jitter: false };

    // ---- the river, the bank and the road along it
    riverFront(b, 24, BANK, 14, { bank: P.nileMud, top: tint(P.nileMud, 0.12) });
    b.box(24, 0.05, 17.9, tint(P.desertSand, -0.06), { at: [0, 0, -4.95], ...q });
    b.box(24, 0.03, 2.3, tint(P.desertSand, 0.02), { at: [0, 0.03, 4.75], ...q });

    // ---- ground floor, and the upper floor round its loggia
    b.box(W + 0.24, GF, D + 0.24, mud, { at: [cx, 0, cz], ...q });
    b.box(W + 0.5, 0.5, D + 0.5, tint(mud, -0.05), { at: [cx, 0, cz], ...q });
    b.box(LX0 - X0, TOP - GF, D, white, { at: [(X0 + LX0) / 2, GF, cz], ...q });
    b.box(X1 - LX1, TOP - GF, D, white, { at: [(X1 + LX1) / 2, GF, cz], ...q });
    b.box(LX1 - LX0, TOP - GF, D - LD, white, { at: [(LX0 + LX1) / 2, GF, cz - LD / 2], ...q });
    b.box(LX1 - LX0, 0.3, LD, white, { at: [(LX0 + LX1) / 2, TOP - 0.3, Z1 - LD / 2], ...q });
    arches(b, LX1 - LX0, TOP - GF - 0.3, 3, white, { at: [(LX0 + LX1) / 2, GF, Z1 - 0.16], open: 1.5, openH: 2.65, t: 0.32, shape: 'round' });
    const lx = (LX0 + LX1) / 2;
    b.box(LX1 - LX0 - 0.1, 0.42, 0.7, P.reliefRed, { at: [lx, GF, Z1 - LD + 0.36], ...q });
    b.box(LX1 - LX0 - 0.1, 0.45, 0.16, tint(P.reliefRed, 0.1), { at: [lx, GF + 0.42, Z1 - LD + 0.1], ...q });
    b.sym((s) => b.box(0.7, 0.42, 1.6, P.reliefRed, { at: [lx + s * 2.42, GF, Z1 - 1.3], ...q }));
    const rail = new Bag(), LF = fr([lx, GF, Z1]);
    for (const x of [-1.87, 0, 1.87]) rail.box(LF, x - 0.78, x + 0.78, 0.5, 0.58, -0.2, -0.12, true).box(LF, x - 0.78, x + 0.78, 0.14, 0.2, -0.2, -0.12, true);
    for (const x of [-1.87, 0, 1.87]) for (const k of spread(5, -0.65, 0.65)) rail.pane(LF, x + k, 0, 0.06, 0.55, -0.13);
    rail.add(b, wood);
    // the log ends of both floors
    const logs = new Bag(), FF = fr([cx, 0, Z1 + 0.12]), BF = fr([cx, 0, Z0 - 0.12], Math.PI);
    for (const f of [FF, BF]) posts(logs, f, -W / 2 + 0.2, W / 2 - 0.2, GF - 0.32, 0.17, 0.17, 0.3, 0.75, 0.04);
    logs.add(b, P.palmLog);

    // ---- the door, between two blocks from the temple
    const dx = -3.3;
    b.panel(1.9, 2.75, white, { at: [dx, TER, Z1 + 0.12], depth: 0.05, shape: 'round' });
    b.panel(1.35, 2.35, wood, { at: [dx, TER, Z1 + 0.14], depth: 0.07, shape: 'round' });
    b.batterWall(0.62, 1.05, 0.62, P.silsilaSandstone, { at: [dx - 1.35, TER, Z1 + 0.5], batter: 0.03, panels: [{ at: [0, 0.2], w: 0.36, h: 0.62, color: tint(P.silsilaSandstone, -0.12) }] });
    b.batterWall(0.66, 0.8, 0.6, P.silsilaSandstoneDark, { at: [dx + 1.35, TER, Z1 + 0.5], batter: 0.05, torus: true, cavetto: 0.22 });

    // ---- windows: small and barred below; above, plain board shutters first, louvres and glass later
    const win = new Front(), grille = new Bag(), hole = new Bag();
    const SIDE_R = fr([X1, 0, cz], Math.PI / 2), SIDE_L = fr([X0, 0, cz], -Math.PI / 2), FU = fr([cx, 0, Z1]), BU = fr([cx, 0, Z0], Math.PI);
    const upper: [Fr, number][] = [[FU, X0 + 1.65 - cx], [FU, X1 - 1.65 - cx], [SIDE_R, -2.2], [SIDE_R, 2.2], [SIDE_L, -2.2], [SIDE_L, 2.2], [BU, -3.9], [BU, 0], [BU, 3.9]];
    upper.forEach(([f, x], i) => win.window(f, x, GF + 0.85, 0.95, 1.6, { leaves: !later && i % 3 === 2 ? 'closed' : 'open', plain: !later }));
    win.add(b, later ? white : wood, later ? P.shutterGreenNile : wood, later ? P.windowDark : shadow);
    const low = (f: Fr, x: number) => {
      hole.pane(f, x, 1.75, 0.75, 0.85, 0.15);
      for (const k of [-0.25, 0, 0.25]) grille.pane(f, x + k, 1.75, 0.06, 0.85, 0.17);
      grille.pane(f, x, 2.14, 0.75, 0.06, 0.17);
      grille.box(f, x - 0.5, x + 0.5, 1.62, 1.73, 0.1, 0.2, true);
    };
    low(FU, X0 + 1.65 - cx);
    low(FU, X1 - 1.65 - cx);
    for (const x of [-2.6, 2.2]) low(SIDE_L, x);
    for (const x of [-3.9, 3.9]) low(BU, x);
    hole.add(b, shadow);
    grille.add(b, wood);

    // ---- the terrace on the river side, whitewashed, with steps down to the road
    const tw = W + 1.4, tz1 = 2.6;
    b.box(tw, TER, tz1 - Z1, white, { at: [cx, 0, (tz1 + Z1) / 2], ...q });
    b.box(tw - 0.4, 0.05, tz1 - Z1 - 0.3, tint(white, -0.05), { at: [cx, TER, (tz1 + Z1) / 2 - 0.1], ...q });
    const low1 = new Bag();
    low1.box(o, cx - tw / 2, dx - 0.95, TER, TER + 0.5, tz1 - 0.28, tz1);
    low1.box(o, dx + 0.95, cx + tw / 2, TER, TER + 0.5, tz1 - 0.28, tz1);
    low1.box(o, cx - tw / 2, cx - tw / 2 + 0.28, TER, TER + 0.5, Z1 + 0.2, tz1);
    low1.box(o, cx + tw / 2 - 0.28, cx + tw / 2, TER, TER + 0.5, Z1 + 0.2, tz1);
    low1.add(b, white);
    b.stairs(1.9, TER, 1.05, 4, tint(P.thebanLimestone, -0.03), { at: [dx, 0, tz1 + 0.52] });
    // benches against the house
    b.box(3.6, 0.42, 0.7, mud, { at: [X0 + 2.0, TER, Z1 + 0.48], ...q });
    b.loose(() => b.box(3.4, 0.08, 0.6, P.egyptianBlue, { at: [X0 + 2.0, TER + 0.42, Z1 + 0.5], ...q }));

    // ---- the vine arbour over the left of the terrace
    const T = new Bag(), ax0 = X0 - 0.2, ax1 = -5.2;
    for (const x of [ax0, (ax0 + ax1) / 2, ax1]) T.box(o, x - 0.06, x + 0.06, TER, 3.35, 1.7, 1.82).box(o, x - 0.05, x + 0.05, 3.3, 3.42, Z1, 2.1, true);
    for (const z of [-2.4, -1.1, 0.4, 1.75]) T.box(o, ax0 - 0.3, ax1 + 0.3, 3.42, 3.52, z - 0.05, z + 0.05, true);
    T.add(b, P.palmLog);
    b.lasting(() => {
      for (const [x, z, r] of [[-8.6, -1.6, 1.15], [-6.4, -0.9, 1.25], [-8.0, 0.8, 1.2], [-5.9, 1.1, 0.9]] as const) b.blob(r, P.leaf, { at: [x, 3.62, z], stretch: [1.2, 0.26, 1], detail: 1 });
    });
    b.lasting(() => b.beam([ax1, 0.8, 1.76], [ax1 - 0.15, 3.4, 1.6], 0.12, 0.12, P.bark));
    b.loose(() => b.cyl(0.5, 0.5, P.palmLog, { at: [-7.4, TER, 0], segs: 8, rTop: 0.55 }));

    // ---- the flagstaff on its corner of the terrace
    const fx = 3.15, fz = 1.9;
    b.cyl(0.32, 0.4, white, { at: [fx, TER, fz], segs: 8 });
    b.loose(() => b.cyl(0.08, 9.3, P.cedarMast, { at: [fx, TER, fz], segs: 6, rTop: 0.05 }));
    b.loose(() => b.beam([fx - 0.75, 7.3, fz], [fx + 0.75, 7.3, fz], 0.06, 0.06, P.cedarMast));
    const fl = [new Bag(), new Bag()];
    for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) {
      const p = (u: number, v: number): [number, number, number] => [fx + 0.08 + u * 0.8, 8.55 + v * 0.42 - u * 0.07, fz + Math.sin(u * 1.9) * 0.14];
      fl[j % 2]!.quad(p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1));
    }
    b.loose(() => fl[0]!.add(b, P.reliefYellow));
    b.loose(() => fl[1]!.add(b, P.whitewash));

    // ---- the roof: mud, a parapet with a line of pots for pigeons, the stair head, a wind catcher
    b.box(W - 0.4, 0.08, D - 0.4, mud, { at: [cx, TOP, cz], ...q });
    parapet(b, W, D, 0.75, white, [cx, TOP, cz], 0.3, false);
    b.box(2.4, 2.1, 2.6, mud, { at: [X1 - 1.7, TOP, Z0 + 1.8] });
    b.panel(0.85, 1.7, wood, { at: [X1 - 1.7, TOP + 0.05, Z0 + 3.1] });
    b.malqaf(1.5, 1.7, white, { at: [X0 + 1.7, TOP, Z0 + 2.6], facing: '+z' });
    b.loose(() => {
      for (const x of spread(6, X0 + 4.3, X0 + 7.6)) b.cyl(0.16, 0.4, P.terracotta, { at: [x, TOP + 0.75, Z0 + 0.15], segs: 6, rTop: 0.1 });
    });
    b.loose(() => b.box(1.0, 0.07, 1.9, P.reedMat, { at: [X0 + 1.6, TOP + 0.08, -5.2], ...q }));
    b.loose(() => b.box(1.0, 0.07, 1.9, P.linenSail, { at: [X0 + 3.1, TOP + 0.08, -5.4], ...q }));
    b.loose(() => b.box(1.8, 0.7, 0.7, tint(P.palmLog, 0.05), { at: [-1.4, TOP, Z0 + 0.9] }));

    // ---- the yard: wall and gate on the road, stable, oven, jars, antiquities
    const wall = new Bag(), YX = 11.7, YZ = -13.4, FZ = 2.4, h = 2.2, t = 0.36;
    wall.box(o, YX - t, YX, 0, h, YZ, FZ).box(o, X0 - 0.2, YX, 0, h, YZ, YZ + t).box(o, X0 - 0.2, X0 - 0.2 + t, 0, h, YZ, Z0);
    wall.box(o, cx + tw / 2, 6.0, 0, h, FZ - t, FZ).box(o, 7.8, YX, 0, h, FZ - t, FZ).box(o, 6.0, 7.8, 2.35, 2.75, FZ - t - 0.05, FZ + 0.05, true);
    wall.box(o, 5.75, 6.05, 0, 2.75, FZ - t - 0.05, FZ + 0.05).box(o, 7.75, 8.05, 0, 2.75, FZ - t - 0.05, FZ + 0.05);
    wall.add(b, tint(mud, -0.03));
    b.box(0.1, 2.1, 1.6, wood, { at: [6.15, 0, FZ - 1.1], ...q });
    // the stable: a mat roof along the far wall
    const st = new Bag();
    for (const z of [-4.6, -2.0, 0.6]) st.box(o, 8.7, 8.86, 0, 1.95, z - 0.08, z + 0.08);
    st.add(b, P.palmLog);
    b.loose(() => b.beam([8.6, 2.0, -2], [11.6, 2.35, -2], 6.4, 0.12, P.reedMat));
    b.box(0.6, 0.5, 5, mud, { at: [11.0, 0, -2] });
    donkey(b, [9.9, 0, -3.4], Math.PI / 2, { saddle: P.reliefRed });
    donkey(b, [9.9, 0, -0.8], Math.PI / 2 - 0.15, { saddle: P.egyptianBlue });
    donkey(b, [8.9, 0, 4.4], -1.9, { saddle: later ? P.egyptianBlue : P.reliefRed });
    // the oven and its fuel, by the kitchen door
    b.lathe([[0.85, 0], [0.82, 0.5], [0.5, 0.95], [0, 1.1]], P.mudBrickEgypt, { at: [-7.4, 0, -12.3], segs: 8 });
    b.panel(0.5, 0.45, tint(P.brickOrange, -0.1), { at: [-6.6, 0.05, -12.3], facing: '+x', glow: true });
    b.light([-5.8, 0, -12.3], 2.6, 0xff8c40);
    b.panel(0.95, 1.95, wood, { at: [-1.6, 0, Z0 - 0.12], facing: '-z' });
    waterJars(b, [4.6, 0, -5.2], Math.PI / 2, { kind: 'zir', n: 2, roof: false });
    // the back room's door, and what stands before it
    b.panel(1.2, 2.1, wood, { at: [X1 + 0.12, 0, -9.3], facing: '+x' });
    b.lasting(() => b.box(0.95, 2.1, 0.4, P.thebanLimestone, { at: [8.3, 0.02, -12.6], rot: [-0.16, 0, 0] }));
    b.lasting(() => b.cyl(0.42, 0.5, P.thebanLimestone, { at: [8.3, 1.95, -12.95], segs: 8 }));
    b.lasting(() => b.cyl(0.62, 0.75, P.silsilaSandstone, { at: [10.4, 0, -11.6], segs: 12 }));
    b.lasting(() => b.egyptColumn(0.36, 1.15, P.silsilaSandstone, { at: [9.7, 0, -8.4], form: 'papyrus-bud', base: false, low: true }));
    b.lasting(() => b.box(1.3, 0.55, 0.8, P.silsilaSandstoneDark, { at: [6.7, 0, -11.2], rotY: 0.3 }));
    b.lasting(() => b.panel(0.9, 0.32, P.reliefYellow, { at: [6.82, 0.12, -10.81], facing: 0.3, depth: 0.02 }));
    b.lasting(() => b.box(1.0, 0.45, 1.5, P.greyGranite, { at: [7.0, 0, -8.0], rotY: -0.2 }));

    // ---- light: an oil lamp in the loggia and at the door, a kerosene lantern later
    if (later) {
      b.box(0.05, 0.05, 0.5, P.iron, { at: [dx, TER + 3.0, Z1 + 0.35], ...q });
      b.cyl(0.13, 0.36, P.windowLit, { at: [dx, TER + 2.6, Z1 + 0.55], rTop: 0.18, segs: 6 });
    } else b.box(0.12, 0.16, 0.12, P.windowLit, { at: [dx + 0.95, TER + 1.7, Z1 + 0.2], ...q });
    b.light([dx, TER, Z1 + 1.2], 3.6, 0xffa050);
    b.loose(() => b.box(0.14, 0.2, 0.14, P.windowLit, { at: [lx, GF + 0.42, Z1 - LD + 0.4], ...q }));

    // ---- the houseboat, its bow upstream (-X), a plank to the bank
    nileBoat(b, 'dahabiya', [0.4, -1.2, 10.3], -Math.PI / 2, { len: 22.4, sail: false });
    plank(b, -2.9, BANK - 0.4, 0, 8.7, 0.0);
    b.sym((s) => b.cyl(0.09, 0.7, P.palmLog, { at: [s * 8.5, 0, BANK - 0.5], segs: 5 }));
    b.loose(() => b.beam([-8.5, 0.45, BANK - 0.5], [-9.6, 0.35, 9.4], 0.05, 0.05, P.reedMat));
    b.loose(() => b.beam([8.5, 0.45, BANK - 0.5], [9.8, 0.1, 8.9], 0.05, 0.05, P.reedMat));

    datePalm(b, 9.5, [6.2, 0, -6.8], { seed: b.seed + 1 });
    datePalm(b, 8, [-11, 0, -6.5], { seed: b.seed + 2 });
    datePalm(b, 10.5, [-11.1, 0, -9.6], { seed: b.seed + 5 });

    // ---- where one can walk
    b.collider(W + 0.3, D + 0.3, { at: [cx, 0, cz] });
    b.deck(tw, tz1 - Z1, TER, { at: [cx, 0, (tz1 + Z1) / 2] });
    b.deck(1.9, 1.05, TER / 2, { at: [dx, 0, tz1 + 0.52] });
    b.collider(0.4, FZ - YZ, { at: [YX - 0.2, 0, (YZ + FZ) / 2] });
    b.collider(YX - X0, 0.4, { at: [(YX + X0) / 2, 0, YZ + 0.2] });
    b.collider(1.9, 0.4, { at: [5, 0, FZ - 0.2] });
    b.collider(3.9, 0.4, { at: [9.8, 0, FZ - 0.2] });
  },
};
