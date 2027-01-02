import { P, charpoy, mix, neem, tint, type BuildingDef } from '@ah/kit';
import { BRICK, SHADE, batch, bicycle, brickwork, door, oneOf, pole, pot, trait, washing, win } from './shared';

/*
 * One long range, two rows of rooms back to back: fourteen single rooms of 3 x 3.6 m, seven to a side,
 * and at the left-hand end the jemadar's double room. A veranda on brick piers runs along both sides.
 */
const N = 7;
const W = 3.0;
const X0 = -8.6; // the first party wall; the jemadar's room is to the left of it
const XJ = -13.0;
const X1 = X0 + N * W;
const D = 3.6;
const V = 1.95; // depth of the veranda
const ZC = 0.6; // the wall between the two rows
const FL = 0.35;
const EAVE = 3.0;

export const millLines: BuildingDef = {
  id: 'mill-lines',
  name: 'The mill lines',
  style: 'Railway and public works standard plan',
  date: 'c. 1885',
  summary:
    '“Lines” is an army word: a row of quarters built to one plan. The owners of a cotton mill put up this range so that its hands live within sound of the whistle. ' +
    'Fourteen rooms stand back to back, seven facing each way, and each is home to a family or to several men who take turns with the beds. A room is 3 metres by 3.6, with one door, one window and no opening at the back, so no wind can blow through it. ' +
    'Cooking is done on the veranda, water comes from one tap and the latrines stand in the yard. The jemadar, who hires the hands and answers for them, has the double room at the end. Against the potters’ lane the walls are dry and the roof does not leak, but everyone here is a tenant who loses the room with the job.',
  materials: ['machine-moulded red brick', 'corrugated iron sheet', 'lime mortar and limewash', 'brick on edge paving'],
  lookFor: [
    { label: 'One room each', note: 'A door and a window are the whole front of a home. The next family is behind the back wall.', at: [-1.1, 1.6, 4.3] },
    { label: 'Veranda', note: 'Shared shade on brick piers. Each family cooks at a clay hearth in front of its own door.', at: [3.4, 2.4, 6.2] },
    { label: 'Corrugated iron', note: 'Sheets shipped from Britain: quick to lay and light to carry, and very hot in May and June.', at: [2, 4.2, 2.2] },
    { label: 'Jemadar’s room', note: 'Whitewashed, twice the size and with windows on three sides.', at: [-13.1, 2.2, 0.6] },
    { label: 'Latrine block', note: 'A few seats for the whole range. They were emptied by hand, by people of a caste made to do that work.', at: [9.2, 2.4, -9.0] },
  ],
  modelledOn: 'Generic, after railway and public works standard plans for workmen’s and followers’ quarters.',
  revisions: [
    { year: 1948, note: 'Electric light has come to the lines, one bulb to a room. The tenants, some of them families who have now lived here for two generations, have bricked in parts of the veranda to gain a second room.' },
  ],
  build(b) {
    const ends = tint(BRICK, -0.03);
    const lime = oneOf(b, 'lime', [P.limewash, P.limewashOld, mix(P.limewash, P.pwdYellow, 0.4)]);
    const paint = oneOf(b, 'paint', [P.doorGreen, P.doorRed, P.doorBlue, P.oak]);
    const sheet = oneOf(b, 'sheet', [P.giSheet, mix(P.giSheet, P.giSheetRust, 0.35), P.giSheet]);
    const zf = ZC + D, zb = ZC - D;
    const sides = [[1, '+z', zf], [-1, '-z', zb]] as const;
    batch(b, (m) => {
      m.floor(-13.8, 13.8, -11.8, 11.8, 0.012, P.dungFloor);
      // plinth, the range, the limewashed jemadar's end
      m.box(XJ - 0.15, X1 + 0.15, 0, FL, zb - V - 0.1, zf + V + 0.1, tint(BRICK, 0.02));
      m.box(X0, X1, FL, EAVE, zb, zf, BRICK);
      m.box(XJ, X0, FL, EAVE, zb, zf, lime);
      m.roof(XJ, X1, zb, zf, EAVE, 1.35, sheet, { ov: 0.12, verge: 0.4, t: 0.06, wall: ends, ribs: 0.6, cap: tint(sheet, -0.08) });
      // odd sheets that have rusted or been replaced
      for (let i = 0; i < 9; i++) {
        const x = XJ + 0.4 + Math.floor(trait(b, `rx${i}`) * 34) * 0.62, s = i % 2 ? 1 : -1, k = trait(b, `rz${i}`) * 0.45;
        const y = (z: number) => EAVE + 1.35 * (1 - z / D) + 0.075;
        const [p, q] = [D * k, D * (k + 0.45)];
        const c = i % 3 ? P.giSheetRust : tint(P.giSheet, 0.08);
        if (s > 0) m.quad([x, y(q), ZC + q], [x + 0.56, y(q), ZC + q], [x + 0.56, y(p), ZC + p], [x, y(p), ZC + p], c);
        else m.quad([x + 0.56, y(q), ZC - q], [x, y(q), ZC - q], [x, y(p), ZC - p], [x + 0.56, y(p), ZC - p], c);
      }
      for (const [s, f, zw] of sides) {
        const zo = zw + s * V;
        // the veranda: a lower roof on brick piers and an iron beam
        m.slope(XJ - 0.4, X1 + 0.4, zw, 2.88, zo + s * 0.45, 2.22, tint(sheet, -0.02), { t: 0.05, ribs: 0.6 });
        m.box(XJ, X1, 2.12, 2.28, zo - 0.08, zo + 0.08, P.oakDark, { under: true });
        const piers = [XJ + 0.2, ...Array.from({ length: N + 1 }, (_, i) => X0 + i * W)].map((x) => Math.min(x, X1 - 0.2));
        for (const x of piers) {
          m.box(x - 0.19, x + 0.19, FL, 2.24, zo - 0.19, zo + 0.19, BRICK, { top: false });
          m.box(x - 0.24, x + 0.24, 2.0, 2.24, zo - 0.24, zo + 0.24, tint(BRICK, 0.05));
        }
        brickwork(m, f, zw, X0, X1, FL, 2.8, BRICK, 0.42, s + 4);
        for (let i = 0; i < N; i++) {
          const x = X0 + i * W + W / 2;
          door(m, f, zw, x - 0.65, FL, 0.85, 1.9, trait(b, `op${s}${i}`) < 0.3 ? SHADE : paint, tint(lime, -0.03));
          win(m, f, zw, x + 0.75, 1.25, 0.6, 0.8, paint, 4);
          m.pane(f, zw, x - 0.83, x - 0.47, 2.32, 2.55, lime, 0.03); // the plate for the number
          // each family's hearth of clay, and the wall smoked above it
          const u = x + 0.75;
          m.box(u - 0.3, u + 0.3, FL, FL + 0.26, Math.min(zo - s * 0.35, zo - s * 0.85), Math.max(zo - s * 0.35, zo - s * 0.85), P.mudWall);
          if (i % 3 === 0) m.loose(() => m.box(u - 0.09, u + 0.09, FL + 0.26, FL + 0.3, zo - s * 0.6 - 0.09, zo - s * 0.6 + 0.09, P.windowLit));
          if (trait(b, `pt${s}${i}`) < 0.6) pot(m, x - 0.05, FL, zw + s * 0.35, 0.19, i % 2 ? P.terracotta : 0xb98a4a);
        }
        // the jemadar's door and windows
        door(m, f, zw, -11.6, FL, 0.95, 2.0, paint, tint(BRICK, 0.03));
        win(m, f, zw, -9.9, 1.2, 0.8, 1.0, paint, 5);
        // steps, and the drain along the foot of the plinth
        for (const x of [-10.8, X0 + W * 2, X0 + W * 5]) m.box(x - 0.6, x + 0.6, 0, 0.18, Math.min(zo + s * 0.1, zo + s * 0.5), Math.max(zo + s * 0.1, zo + s * 0.5), P.kotaStone);
        m.floor(XJ, X1 + 1.2, Math.min(zo + s * 0.6, zo + s * 0.95), Math.max(zo + s * 0.6, zo + s * 0.95), 0.03, 0x3f3f36);
      }
      // the ends: blank brick at the right, windows in the jemadar's wall
      brickwork(m, '+x', X1, zb, zf, FL, 3.0, BRICK, 0.42, 9);
      for (const z of [ZC - 1.8, ZC + 1.8]) win(m, '-x', XJ, z, 1.2, 0.8, 1.0, paint, 5);

      m.pane('+x', X1, ZC - 0.35, ZC + 0.35, 3.3, 3.75, SHADE, 0.02); // the vent in the gable
      m.pane('-x', XJ, ZC - 0.35, ZC + 0.35, 3.3, 3.75, SHADE, 0.02);

      // the latrines, across the yard behind
      m.box(6.6, 11.8, 0, 2.15, -11.0, -9.1, ends);
      m.slope(6.4, 12.0, -11.2, 2.45, -8.8, 2.1, tint(sheet, -0.05), { t: 0.05, ribs: 0.7 });
      for (let i = 0; i < 5; i++) m.pane('+z', -9.1, 7.0 + i * 0.95, 7.6 + i * 0.95, 0.1, 1.85, SHADE, 0.02);
      m.box(5.4, 5.6, 0, 1.7, -11.0, -8.0, ends);
      for (const x of [7.5, 9.2, 10.9]) m.pane('-z', -11.0, x - 0.2, x + 0.2, 0.05, 0.4, SHADE, 0.02);
      // the tap: a stand pipe in a paved square
      m.box(10.5, 12.7, 0, 0.1, 7.9, 10.1, P.kotaStone);
      for (const [x0, x1, z0, z1] of [[10.5, 12.7, 7.9, 8.02], [10.5, 12.7, 9.98, 10.1], [10.5, 10.62, 8.02, 9.98]]) m.box(x0, x1, 0.1, 0.25, z0, z1, BRICK);
      m.box(11.5, 11.8, 0.1, 1.1, 8.1, 8.4, BRICK);
      m.rod([11.65, 0.85, 8.4], [11.65, 0.8, 8.7], 0.08, P.iron);
      for (const [x, z, r] of [[11.65, 8.85, 0.22], [11.0, 9.1, 0.2], [12.2, 9.4, 0.24]]) pot(m, x, 0.1, z, r, x > 12 ? P.terracotta : 0xb98a4a);
      // washing in both yards
      const k = Math.floor(trait(b, 'wash') * 8);
      washing(m, [-6.5, 2.0, -8.7], [-0.5, 2.0, -8.7], 6, k);
      for (const x of [-6.5, -0.5]) m.rod([x, 0, -8.7], [x, 2.05, -8.7], 0.08, P.oakDark);
      if (trait(b, 'w2') < 0.6) {
        washing(m, [3.6, 2.0, 9.6], [7.6, 2.0, 9.6], 4, k + 3);
        for (const x of [3.6, 7.6]) m.rod([x, 0, 9.6], [x, 2.05, 9.6], 0.08, P.oakDark);
      }
      // the lines' own wall along the road, with the way in
      for (const [a, c] of [[-13.8, -8.4], [-5.4, 1.5]]) {
        m.box(a, c, 0, 1.25, 11.5, 11.75, ends);
        m.box(a, c, 1.25, 1.33, 11.44, 11.81, P.limewashOld);
      }
      for (const x of [-8.4, -5.4]) m.box(x - 0.25, x + 0.25, 0, 1.9, 11.37, 11.87, lime);
    });
    neem(b, 7.5, [-11.4, 0, 9.0], { seed: b.seed });
    // beds are carried out of doors for the night
    const beds = 1 + Math.floor(trait(b, 'beds') * 3);
    for (let i = 0; i < beds; i++) charpoy(b, [-3.5 + i * 2.4, 0, 9.2 + (i % 2) * 0.7], 0.2 * (i - 1));
    charpoy(b, [4.4, 0, -8.6], 1.4, { up: false });
    for (const s of [1, -1]) for (const i of [0, 3, 6]) b.light([X0 + i * W + W / 2 + 0.75, FL, ZC + s * (D + V - 0.4)], 1.6, 0xff8a3c);

    // ---- 1948: verandas bricked in by the tenants, and electric light
    if (b.since(1948)) {
      batch(b, (m) => {
        for (const [s, f, zw] of sides) {
          const zo = zw + s * V;
          for (let i = 0; i < N; i++) {
            if (trait(b, `in${s}${i}`) > 0.45) continue;
            const x0 = X0 + i * W + 0.19, x1 = x0 + W - 0.38;
            const c = trait(b, `ic${s}${i}`) < 0.5 ? tint(P.brickOrange, -0.03) : oneOf(b, `ip${s}${i}`, [P.limewash, P.distemperBlue, P.mudWall, P.distemperGreen]);
            const z0 = Math.min(zo + s * 0.1, zo - s * 0.02), z1 = Math.max(zo + s * 0.1, zo - s * 0.02);
            m.box(x0, x1, FL, 2.24, z0, z1, c);
            const face = s > 0 ? z1 : z0;
            door(m, f, face, x0 + 0.6, FL, 0.8, 1.75, oneOf(b, `id${s}${i}`, [P.giSheet, P.doorGreen, P.oak]));
            win(m, f, face, x1 - 0.6, 1.2, 0.55, 0.6, P.oak, 3);
          }
        }
        pole(m, 13.2, 6.9, 6.5, P.oakDark);
        pole(m, -13.4, 11.0, 6.5, P.oakDark);
        for (const o of [-0.4, 0.4]) m.wire([13.2 + o, 6.2, 6.9], [-13.4 + o, 6.2, 11.0], 0.7);
        m.wire([13.2, 5.7, 6.9], [X1 + 0.3, 3.3, zf], 0.2);
        for (const s of [1, -1]) for (const i of [1, 4]) m.box(X0 + i * W - 0.09, X0 + i * W + 0.09, 1.98, 2.16, ZC + s * (D + 0.7) - 0.09, ZC + s * (D + 0.7) + 0.09, P.windowLit, { under: true });
        m.box(12.3, 12.5, 5.2, 5.38, 6.8, 7.0, P.windowLit, { under: true });
        m.rod([13.2, 5.5, 6.9], [12.4, 5.38, 6.9], 0.06, P.iron);
      });
      for (const s of [1, -1]) for (const i of [1, 4]) b.light([X0 + i * W, FL, ZC + s * (D + 0.9)], 2.6, 0xffd890);
      b.light([12.4, 0, 6.9], 3.6, 0xffd890);
      bicycle(b, [1.6, 0, 8.0], 1.3);
      if (trait(b, 'bk') < 0.5) bicycle(b, [-7.0, 0, 8.2], 1.8);
    }
    b.collider(X1 - XJ, 2 * D, { at: [(XJ + X1) / 2, 0, ZC] });
    b.collider(5.4, 2, { at: [9.2, 0, -10.05] });
    b.collider(5.4, 0.4, { at: [-11.1, 0, 11.6] });
    b.collider(6.9, 0.4, { at: [-1.95, 0, 11.6] });
    b.sym((s) => b.deck(X1 - XJ, V, FL, { at: [(XJ + X1) / 2, 0, ZC + s * (D + V / 2)] }));
  },
};
