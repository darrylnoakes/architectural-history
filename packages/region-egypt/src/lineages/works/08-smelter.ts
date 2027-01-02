import { P, flagMast, mix, tint, type BuildingDef } from '@ah/kit';
import { Bag, STILL, boxes, ground, lorry, panes, smoke, windows, type Bx, type P2, type V } from './shared';

/*
 * Stands alone in the desert, 100 x 70. Gate and office at the front (+z); two pot-line halls along x
 * behind them, gas cleaning between, and the switchyard at the back right with its line of pylons
 * leaving toward the back (-z), which should be south, toward the dam.
 */
const L0 = -48, L1 = 42; // the pot lines
const A: P2 = [-2, 14], B: P2 = [-27, -11]; // front and back of each hall in z

export const smelter: BuildingDef = {
  id: 'smelter',
  name: 'Aluminium smelter',
  style: 'State heavy industry',
  date: '1975',
  summary:
    'Aluminium is made by passing a huge electric current through a bath of molten salt, in hundreds of steel pots in a row. The raw material, alumina, comes from abroad by sea and then overland; what brought the works to this empty stretch of desert was power from the High Dam, 200 km and more to the south. ' +
    'A decree of the late 1960s founded it and the first metal came in 1975. Several thousand people work there, in a planned town with its own school, mosque, stadium and belt of trees. ' +
    'It is among the largest factories in Upper Egypt.',
  materials: ['steel frame', 'ribbed metal sheet', 'reinforced concrete', 'aluminium busbars'],
  modelledOn:
    'The aluminium works at Nag Hammadi, at about a sixth of its length: the real pot lines are hundreds of metres long and there are more of them. The parts and their order are typical of smelters of the time and not a plan of this one.',
  influences: ['soviet-dam'],
  revisions: [
    { year: 2010, note: 'All the pot lines have been rebuilt with ready-baked anodes, which need less power and give off less tar smoke. The halls have new cladding, there are more filters, and output has reached about 320,000 tonnes a year.' },
  ],
  lookFor: [
    { label: 'Pot-line halls', note: 'Long and low, one pot after another. A slot along the ridge lets the heat out, and no fan is needed.', at: [-20, 11.4, 6] },
    { label: 'Gas-cleaning tower', note: 'Fat ducts draw the fumes from the pots through beds of alumina, which catch the fluorine and then go into the pots themselves.', at: [-12, 18.5, -6.5] },
    { label: 'Alumina silos', note: 'White powder refined from bauxite. About two tonnes make one tonne of metal.', at: [-41, 21, 21.5] },
    { label: 'Switchyard', note: 'The works uses as much electricity as a large city, day and night. If the current stops for some hours the pots freeze solid.', at: [28, 9.5, -31] },
    { label: 'Pylons', note: 'The line comes from the substation of the High Dam.', at: [46.5, 20, -31] },
  ],
  build(b) {
    const neu = b.since(2010);
    const pad = mix(P.desertGravel, P.concreteRaw, 0.35), road = mix(P.tarmac, P.desertSand, 0.25), sheet = neu ? P.cladWhite : P.cladGrey, roof = neu ? tint(P.cladGrey, 0.05) : P.giSheet;
    ground(b, [[-50, -35], [50, -35], [50, 35], [-50, 35]], pad);
    ground(b, [[-50, 26.4], [50, 26.4], [50, 32], [-50, 32]], road, 0.07); ground(b, [[43.4, -30], [49, -30], [49, 26.4], [43.4, 26.4]], road, 0.07);

    // ---- the two pot lines: long boxes, a ridge vent, ribs, a lit slot under the eaves
    const cx = (L0 + L1) / 2, w = L1 - L0;
    for (const [z0, z1] of [A, B]) {
      const cz = (z0 + z1) / 2, d = z1 - z0, h = 8.2;
      boxes(b, [[cx, 0, cz, w, 1.6, d + 0.2]], P.concrete, STILL); boxes(b, [[cx, 1.6, cz, w, h - 1.6, d]], sheet, STILL);
      new Bag().gable(L0 - 0.4, L1 + 0.4, z0 - 0.6, z1 + 0.6, h - 0.15, h + 2.6, 'x').put(b, roof, STILL);
      const V0 = new Bag(), D = new Bag(), R = new Bag(), K = new Bag();
      D.box(cx, h + 2.0, cz, w - 6, 1.7, 2.6); V0.gable(L0 + 2.2, L1 - 2.2, cz - 2.0, cz + 2.0, h + 3.6, h + 4.4, 'x');
      for (let i = 0; i <= 15; i++) R.box(Math.min(L1 - 0.15, Math.max(L0 + 0.15, L0 + (w * i) / 15)), 1.6, cz, 0.3, h - 1.7, d + 0.36);
      for (let i = 0; i < 15; i++) K.box(L0 + (w * (i + 0.5)) / 15, 0.35, cz, 3.6, 0.95, d + 0.3);
      D.put(b, 0x3a3d3f, STILL); V0.put(b, roof, STILL); R.put(b, tint(sheet, -0.05), STILL); K.put(b, 0x34373a, STILL);
      panes(b, Array.from({ length: 15 }, (_, i) => [[L0 + (w * (i + 0.5)) / 15, 6.2, z1], 4.6, 0.9] as [V, number, number]), '+z', P.windowDark, STILL);
      panes(b, Array.from({ length: 15 }, (_, i) => [[L0 + (w * (i + 0.5)) / 15, 6.2, z0], 4.6, 0.9] as [V, number, number]), '-z', P.windowDark, STILL);
      panes(b, [[[L1, 0, cz], 5.4, 5.6]], '+x', 0x5d666b, STILL); panes(b, [[[L0, 0, cz], 5.4, 5.6]], '-x', 0x5d666b, STILL);
      b.collider(w, d, { at: [cx, 0, cz] }); b.light([L1 + 3, 0, cz], 6);
    }

    // ---- gas cleaning in the gap between the halls: ducts from both, filters, a tower with a stack
    const DU = new Bag();
    for (const z of [-4.0, -9.2]) DU.roll(-14, 6.9, z, 0.85, 54, 'x', 10);
    for (const x of [-38, -29, -20, 4, 12]) DU.bar([x, 7.2, -1.8], [x, 7.2, -4], 0.9).bar([x, 7.2, -11.2], [x, 7.2, -9.2], 0.9);
    DU.bar([-12, 7.4, -4], [-12, 13.5, -6.2], 1.5).bar([-12, 7.4, -9.2], [-12, 13.5, -7.0], 1.5);
    DU.put(b, neu ? P.aluminium : tint(P.steel, 0.08), STILL);
    const PT = new Bag(); for (const x of [-38, -29, -20, -4, 4, 12]) for (const z of [-4, -9.2]) PT.box(x, 0, z, 0.35, 6.2, 0.35); PT.put(b, P.steel, STILL);
    boxes(b, [[-12, 11.5, -6.6, 5.6, 6.6, 4.6]], sheet, STILL); boxes(b, [-14.4, -9.6].flatMap((x) => [-8.6, -4.6].map((z) => [x, 0, z, 0.4, 11.5, 0.4] as Bx)), P.steel, STILL);
    new Bag().turn(-12, -6.6, [[1.6, 18.1], [1.25, 34], [1.4, 34.2], [1.4, 34.8], [0, 34.4]], 12).put(b, P.concreteWhite, STILL); const RW = new Bag(); for (const y of [27, 31]) RW.turn(-12, -6.6, [[1.47, y], [1.4, y + 1.7]], 12); RW.put(b, P.cladRed, STILL);
    smoke(b, [-12, 34.8, -6.6], 0.9, 0xe6e4df, 3, 0.26, 0.1);
    b.collider(5.4, 5, { at: [-12, 0, -6.6] });

    // ---- alumina: two silos, a lift tower, a conveyor to the first hall
    const SI = new Bag(), SB = new Bag();
    for (const x of [-45, -37]) { SI.turn(x, 20.6, [[3.6, 0], [3.6, 17], [0.8, 19.2], [0, 19.2]], 16); for (const y of [5.6, 11.2, 16.8]) SB.turn(x, 20.6, [[3.66, y], [3.66, y + 0.25]], 16); }
    SI.put(b, P.concreteWhite, STILL); SB.box(-41, 19.2, 20.6, 10, 0.3, 1.3).box(-41, 0, 24.9, 1.6, 20.5, 1.6).bar([-37, 18.6, 20.6], [-30, 11.4, 6], 1.3, 1.3); SB.put(b, P.steel, STILL);
    b.collider(16, 7.4, { at: [-41, 0, 20.6] });

    // ---- the anode shed and its chimney; stacked blocks; ingots
    boxes(b, [[-18, 0, 20.4, 22, 6.4, 8]], sheet, STILL); new Bag().gable(-29.4, -6.6, 16, 24.8, 6.3, 8.0, 'x').put(b, roof, STILL);
    panes(b, [-24, -12].map((x) => [[x, 0, 24.4], 3.6, 4.4] as [V, number, number]), '+z', 0x5d666b, STILL); panes(b, [-18].map((x) => [[x, 3.8, 24.4], 5, 0.9] as [V, number, number]), '+z', P.windowDark, STILL); b.collider(22, 8, { at: [-18, 0, 20.4] });
    const AN: Bx[] = [], IG: Bx[] = [];
    for (let i = 0; i < 6; i++) for (let k = 0; k < 2; k++) { AN.push([-4 + i * 1.3, 0.05, 18 + k * 1.9, 1.0, 0.95, 1.6]); IG.push([6.4 + i * 1.3, 0.05, 18 + k * 2.1, 1.0, 0.8 + 0.4 * ((i + k) % 2), 1.8]); }
    b.loose(() => {
      boxes(b, AN, 0x2f3032, STILL); boxes(b, IG, 0xdfe3e6, STILL); b.collider(17.6, 4, { at: [4.5, 0, 19] });
    });

    // ---- the office, the gate, the flag; water tower
    boxes(b, [[29, 0, 21, 16, 7.0, 7.4]], P.concreteWhite, STILL); boxes(b, [[29, 3.3, 21, 16.3, 0.35, 7.7], [29, 7.0, 21, 16.6, 0.4, 8.0], [29, 0.1, 21, 16.2, 0.5, 7.6]], P.concrete, STILL);
    for (const [z, f] of [[24.7, '+z'], [17.3, '-z']] as [number, '+z' | '-z'][]) windows(b, [0.95, 4.35].flatMap((y) => [-6.6, -4.2, -1.9, 1.9, 4.2, 6.6].map((u) => [[29 + u, y, z], 1.7, 1.6] as [V, number, number])), f, P.steel, { edge: 0.08 });
    panes(b, [[[29, 0, 24.7], 1.9, 2.6]], '+z', P.glassDark, STILL); boxes(b, [[29, 2.8, 25.7, 4, 0.2, 2.4]], P.concrete, STILL); b.collider(16, 7.4, { at: [29, 0, 21] });
    flagMast(b, 11, [17.4, 0, 24.4], { pennants: [0xc23b34, P.white, 0x222222] });
    const FN = new Bag(); FN.box(-24, 0, 34.4, 50, 2.0, 0.2).box(31, 0, 34.4, 36, 2.0, 0.2); FN.put(b, P.concrete, STILL); boxes(b, [[1.4, 0, 34.2, 0.8, 3.4, 1.2], [12.6, 0, 34.2, 0.8, 3.4, 1.2], [7, 3.4, 34.2, 13, 0.6, 1.6], [15.2, 0, 33.6, 3, 2.8, 2.6]], P.concreteWhite, STILL);
    b.collider(50, 0.4, { at: [-24, 0, 34.4] }); b.collider(36, 0.4, { at: [31, 0, 34.4] }); panes(b, [[[15.2, 1.1, 34.9], 1.8, 1.0]], '+z', P.windowDark, STILL);
    lorry(b, [-6, 0.07, 29.2], -Math.PI / 2, 0x3f6fa8, 0xdfe3e6, 'box'); lorry(b, [22, 0.07, 30.4], Math.PI / 2, 0xb5443a, 0xdfe3e6, 'box');

    // ---- the switchyard at the back right: gantries, busbars, transformers, the rectifier house
    const GA = new Bag(), IN = new Bag(), WR = new Bag();
    for (const x of [14, 23, 32, 41]) { for (const z of [-33.6, -28.8]) GA.bar([x, 0, z - 0.35], [x, 9.2, z], 0.24).bar([x, 0, z + 0.35], [x, 9.2, z], 0.24); GA.bar([x, 9.1, -33.9], [x, 9.1, -28.5], 0.4); }
    for (let i = 0; i < 3; i++) { const z = -33 + i * 1.8; WR.bar([14, 8.0, z], [41, 8.0, z], 0.07); for (const x of [14, 23, 32, 41]) IN.box(x, 8.1, z, 0.22, 0.9, 0.22); }
    for (const x of [18.5, 27.5, 36.5]) { GA.box(x, 0, -31.2, 2.8, 2.6, 2.2).box(x - 1.7, 0.4, -31.2, 0.4, 1.8, 1.8).box(x + 1.7, 0.4, -31.2, 0.4, 1.8, 1.8); for (const u of [-0.8, 0, 0.8]) IN.box(x + u, 2.6, -31.2, 0.24, 1.3, 0.24); }
    GA.put(b, tint(P.steel, 0.05), STILL); IN.put(b, 0x7a3d2c, STILL); WR.put(b, 0x4a4d50, STILL); b.collider(28, 5.4, { at: [27.5, 0, -31.2] });
    boxes(b, [[2, 0, -31, 16, 6, 6]], P.concreteWhite, STILL); boxes(b, [[2, 6, -31, 16.5, 0.35, 6.5]], P.concrete, STILL); panes(b, [-4, 0, 4, 8].map((x) => [[x, 3.8, -34], 2.4, 0.8] as [V, number, number]), '-z', P.windowDark, STILL); b.collider(16, 6, { at: [2, 0, -31] });

    // ---- pylons: lattice towers, wires sagging from one to the next and to the gantry
    const PY = new Bag(), PW = new Bag(), tower = (x: number, z: number, H: number): void => {
      const q = 1.7, c: P2[] = [[-q, -q], [q, -q], [q, q], [-q, q]];
      c.forEach(([u, v], i) => {
        const [m, n] = c[(i + 1) % 4];
        PY.bar([x + u, 0, z + v], [x + u * 0.22, H, z + v * 0.22], 0.17);
        const lv = [0, 0.27, 0.5, 0.7]; const s = (k: number): number => 1 - 0.78 * k;
        for (let k = 0; k + 1 < lv.length; k++) PY.bar([x + u * s(lv[k]), H * lv[k], z + v * s(lv[k])], [x + m * s(lv[k + 1]), H * lv[k + 1], z + n * s(lv[k + 1])], 0.09);
      });
      for (const [y, l] of [[0.68, 4.4], [0.86, 3.4]]) PY.bar([x - l, H * y, z], [x, H * y + 0.7, z], 0.14).bar([x + l, H * y, z], [x, H * y + 0.7, z], 0.14).bar([x - l, H * y, z], [x + l, H * y, z], 0.14);
      b.collider(3.4, 3.4, { at: [x, 0, z] });
    };
    tower(44.6, -32.4, 25); tower(44.6, -14, 25);
    for (const u of [-4.4, 4.4]) { const y = 17, n = 5; for (let i = 0; i < n; i++) { const f = (k: number): V => [44.6 + u, y - 2.2 * (1 - (2 * k - 1) ** 2), -32.4 + 18.4 * k]; PW.bar(f(i / n), f((i + 1) / n), 0.07); } }
    for (const u of [-1.8, 0, 1.8]) PW.bar([41, 9.2, -31.2 + u], [40.4, 17, -32.4], 0.07);
    PY.put(b, tint(P.steel, 0.06), STILL); PW.put(b, 0x4a4d50, STILL);
    // rows of thirsty young trees along the road, watered by pipe
    const TK = new Bag(), LF = new Bag();
    for (let i = 0; i < 12; i++) { const x = -47 + i * 3.6; if (x > -3) continue; TK.box(x, 0, 33.2, 0.16, 1.4, 0.16); LF.turn(x, 33.2, [[0.3, 1.1], [0.95, 2.1], [0.6, 3.3], [0, 3.9]], 6); }
    b.lasting(() => {
      TK.put(b, P.oakSilver, STILL); LF.put(b, mix(P.leafDark, P.olive, 0.5), STILL);
    });
    // mast lamps along the road
    const LM = new Bag(), LH = new Bag();
    for (const x of [-34, -14, 20, 40]) { LM.bar([x, 0, 26.0], [x, 9, 26.0], 0.16).bar([x, 9, 26.0], [x, 9.2, 27.6], 0.1); LH.box(x, 9.05, 27.7, 0.35, 0.14, 0.8); b.light([x, 0, 28.4], 8, 0xf2f6ff); }
    LM.put(b, P.steel, STILL); LH.put(b, P.windowLit, STILL);
    // more filters beside the ducts since the rebuilding
    if (neu) {
      const Q = new Bag(); for (const x of [-34, -30.4, -26.8, 7.4, 11]) Q.box(x + 0.4, 2.4, -6.6, 3.0, 6.4, 3.0).turn(x + 0.4, -6.6, [[0.3, 1.2], [1.4, 2.4]], 6);
      Q.put(b, P.aluminium, STILL); boxes(b, [[-30, 0, -6.6, 9, 1.2, 2.2], [9.6, 0, -6.6, 6, 1.2, 2.2]], P.concrete, STILL);
      boxes(b, [[cx, 7.3, 14.05, w, 0.7, 0.1], [cx, 7.3, -10.95, w, 0.7, 0.1]], P.steelRoofBlue, STILL);
    }
  },
};
