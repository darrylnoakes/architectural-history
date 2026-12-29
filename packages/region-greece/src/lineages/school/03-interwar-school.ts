import { P, mix, tint, type BuildingDef } from '@ah/kit';
import { batch, bench, desk, door, flag, lantern, teacher, tree, type Hole, type V } from './shared';

/* Three classrooms on each floor look south; behind them the open gallery, beside them the round stair and the porch. */
const X0 = -14, X1 = 4, X2 = 8, X3 = 14; // classrooms, stair hall, porch
const ZB = -9.6, ZF = -2.6, ZG = -11.8, G = 0.35, F1 = 4, H = 7.65, T = 0.3; // back and front of the rooms, gallery edge, floors, roof
const SX = 6, R = 2, TOP = 9.1; // the stair drum: its middle (on ZF), radius, height
const ROOM = (X1 - X0) / 3, SILL = 0.95, WH = 2.15;

export const interwarSchool: BuildingDef = {
  id: 'interwar-school',
  name: 'School of light and air',
  style: 'Greek modern movement',
  date: '1932',
  summary:
    'After the earthquake of April 1928 the town needed new schools, and the whole country was building them. Under the government of Eleftherios Venizelos 3,167 school buildings went up between August 1928 and 1932, helped by a Swedish loan of 1930. ' +
    'Most were small village schools to older plans. About 330 were larger ones in towns, and many of these were in the new manner: white walls, flat roofs, wide windows and open galleries. Young architects in the ministry’s own office drew them, Nikolaos Mitsakis and Patroklos Karantinos among them, while George Papandreou was minister of education. ' +
    'When modern architects from all over Europe held their congress in Athens in 1933, they were taken to see the schools. This one is an example of the kind; no school of the programme at Corinth has been checked for it.',
  materials: ['reinforced concrete frame and slabs', 'brick or stone infill, plastered white', 'steel windows', 'terrazzo stairs'],
  modelledOn:
    'Generic. The row of rooms with a gallery follows Mitsakis’ plan for a school of six classes at Nea Kallipoli, Piraeus. The bands of windows and thin ledges follow his school in Kolettis Street, Athens, and the long flat box follows Karantinos’ school at Chania. The rounded stair is a common form of the time.',
  influences: ['bauhaus-concrete'],
  lookFor: [
    { label: 'Bands of windows', note: 'A concrete frame carries the building, so the wall between the posts can be nearly all glass. The rooms face south to catch the winter sun; thin ledges keep off the high sun of summer.', at: [-8, G + 2, ZF + 0.1] },
    { label: 'Rounded stair', note: 'The one curve in a building of boxes. Tall strips of glass light it from top to bottom.', at: [SX, 6.2, ZF + R + 0.05] },
    { label: 'Flat roof', note: 'A slab of concrete, with a low wall round it. No tiles, no gable, no pilasters: nothing here refers to a temple.', at: [X2 - 0.2, 8, -9] },
    { label: 'Porch and roof terrace', note: 'An open porch on round posts for play in rain and in heat. The terrace over it could serve for lessons in the open air, an idea of the reformers of the time.', at: [11, 3.9, ZF + 0.1] },
    { label: 'Open gallery', note: 'At the back, along the north side. Every classroom opens on it, so air can pass right through the rooms.', at: [-5, F1 + 1, ZG] },
  ],
  revisions: [
    { year: 1941, note: 'German parachute troops took the canal bridge on 26 April 1941, and Italian and German garrisons held the town until October 1944. In occupied Greece the armies took over many schools as barracks, stores and hospitals. That this one was among them is assumed: hence the wire, the sandbags and the darkened windows.' },
    { year: 1946, note: 'Lessons are held here again. The wire and sandbags are gone, the windows are clear, and there is a basketball ring in the yard. The date and the ring are assumed.' },
  ],
  build(b) {
    const cut = b.cutaway, army = b.since(1941) && !b.since(1946), after = b.since(1946);
    const white = P.concreteWhite, slab = tint(P.concrete, 0.05), bar = P.steel, wood = P.pine;
    const xs = [0, 1, 2].map((i) => X0 + (i + 0.5) * ROOM);
    const us = xs.flatMap((x) => [x - 1.75, x, x + 1.75]);
    const band = (y: number): Hole[] => us.map((u): Hole => [u - 0.8, u + 0.8, y + SILL, y + SILL + WH]);
    batch(b, (m) => {
      m.floor(-14.8, 14.8, -12.8, 12.8, 0.03, mix(P.sand, P.gravel, 0.5));
      m.floor(-14, 14, ZF, -0.4, 0.05, P.paving);
      m.floor(10.2, 12.2, -0.4, 12.8, 0.05, P.paving);
      m.box(X0 - 0.05, X2 + 0.05, 0, G, ZG, ZF + 0.05, slab);
      m.box(X2, X3, 0, G - 0.15, ZB, ZF + 0.3, slab);
      // ---- two floors of classrooms
      for (const [f, y0, y1] of [[0, G, F1], [1, F1, H]] as const) {
        const open = cut && f === 1, cl = open ? y0 + SILL : Infinity;
        m.wall('x', ZF - T, ZF, X0, X1, y0, y1, band(y0), white, cl, false);
        if (!open) for (const h of band(y0)) m.glaze('x', ZF - 0.12, h, bar, 1, 2);
        if (!open) for (const x of xs) m.box(x - 2.75, x + 2.75, y0 + SILL + WH + 0.05, y0 + SILL + WH + 0.17, ZF, ZF + 0.6, white, { under: true });
        for (const x of xs) m.box(x - 2.65, x + 2.65, y0 + SILL - 0.08, y0 + SILL, ZF - 0.02, ZF + 0.08, slab, { under: true });
        // towards the gallery: a door and high windows to each room
        const back = xs.flatMap((x): Hole[] => [[x - 2.5, x - 1.5, y0, y0 + 2.2], [x - 1, x + 0.7, y0 + 1.8, y0 + 2.7], [x + 0.8, x + 2.5, y0 + 1.8, y0 + 2.7]]);
        m.wall('x', ZB, ZB + T, X0, X1, y0, y1, back, white);
        for (const h of back) if (h[2] > y0 + 1) m.glaze('x', ZB + 0.12, h, bar, 1, 0); else for (const s of ['+z', '-z'] as const) m.pane(s, ZB + 0.12, h[0], h[1], h[2], h[3], P.shutterGreenNile, 0.01);
        m.wall('z', X0, X0 + T, ZB, ZF, y0, y1, [], white);
        for (const x of [X0 + ROOM, X0 + ROOM * 2]) m.wall('z', x - 0.1, x + 0.1, ZB + T, ZF - T, y0, y1 - 0.05, [], white);
        // the stair hall
        m.wall('z', X1 - 0.12, X1 + 0.12, ZB, ZF, y0, y1, [], white);
        m.wall('z', X2 - T, X2, ZB, ZF, y0, y1, [[-6.4, -4.8, y0, y0 + 2.4]], white);
        door(m, '+x', X2 - 0.12, -5.6, y0, 1.6, 2.35, P.oak, bar);
        m.wall('x', ZF - T, ZF, X1, X1 + 0.05, y0, y1, [], white, cl, false);
        // the gallery: posts, parapet, slab
        for (let i = 0; i <= 6; i++) { const x = X0 + 0.15 + (i * (X2 - X0 - 0.3)) / 6; m.box(x - 0.13, x + 0.13, y0, y1 - 0.25, ZG, ZG + 0.26, white, { top: open }); }
        if (f) { m.box(X0, X2, y0 - 0.25, y0, ZG, ZB, white, { under: true }); m.box(X0, X2, y0, y0 + 0.95, ZG + 0.05, ZG + 0.17, white); }
        for (const x of [X0, X2 - 0.12]) if (f) m.box(x, x + 0.12, y0, y0 + 0.95, ZG + 0.17, ZB, white);
      }
      m.floor(X0 + T, X1, ZB + T, ZF - T, F1 + 0.02, tint(P.terrazzo, 0.02)); m.floor(X1, X2 - T, ZB, -4.8, F1 + 0.02, P.terrazzo);
      if (cut) for (const x of xs) { // light from the left: the pupils look west
        m.at(x + 0.3, F1 + 0.02, -6.1, Math.PI / 2, () => { for (let r = 0; r < 4; r++) for (const u of [-1.9, 0, 1.9]) desk(m, u, r * 0.98 - 0.9, 0, 1.2, wood); });
        m.at(x - 2.2, F1 + 0.02, -6.1, Math.PI / 2, () => teacher(m, 0, 0, 0, P.oak, 0.12));
        m.pane('+x', x - ROOM / 2 + (x < -10 ? T : 0.1), -7.6, -4.6, F1 + 1, F1 + 2.2, P.timberBlack, 0.03);
      }
      // ---- the stair drum, with three strips of glass
      const half = -Math.PI / 2;
      m.turn([[R, 0], [R, TOP]], 14, SX, 0, ZF, white, half, Math.PI);
      m.turn([[R - 0.2, TOP], [R - 0.2, G]], 14, SX, 0, ZF, white, half, Math.PI);
      m.turn([[R, TOP], [R - 0.2, TOP]], 14, SX, 0, ZF, white, half, Math.PI);
      for (const a of [-0.75, 0, 0.75]) {
        m.turn([[R + 0.02, 1.4], [R + 0.02, 8.2]], 2, SX, 0, ZF, P.windowDark, a - 0.2, 0.4);
        for (let i = 0; i <= 6; i++) { const y = 1.4 + (i * 6.8) / 6; m.turn([[R + 0.05, y - 0.04], [R + 0.05, y + 0.04]], 2, SX, 0, ZF, bar, a - 0.22, 0.44); }
      }
      for (const s of [-1, 1]) m.box(SX + s * R - (s > 0 ? 0.2 : 0), SX + s * R + (s > 0 ? 0 : 0.2), H, TOP, -5.4, ZF, white);
      m.box(X1, X2, H, TOP, -5.6, -5.4, white);
      for (let i = 0; i < 22; i++) { // winding steps round a middle post
        const y = G + ((i + 1) * (F1 - G)) / 22;
        m.at(SX, 0, ZF - 0.05, Math.PI + 0.3 + (i * (Math.PI * 2 - 0.6)) / 22, () => m.box(-0.24, 0.24, y - 0.17, y, 0.15, R - 0.25, P.terrazzo, { under: true }));
      }
      m.turn([[0.14, G], [0.14, 5], [0, 5]], 7, SX, 0, ZF - 0.05, white);
      // ---- the porch on round posts, its terrace and rail
      for (const x of [9, 11.3, 13.6]) for (const z of [ZF - 0.35, ZB + 0.35]) m.turn([[0.17, G - 0.15], [0.17, F1 - 0.3]], 8, x, 0, z, white);
      m.box(X2, X3, F1 - 0.3, F1, ZB, ZF, white, { under: true });
      for (const y of [0.35, 0.7, 1.02]) { m.rod([X2, F1 + y, ZF - 0.1], [X3 - 0.1, F1 + y, ZF - 0.1], 0.06, bar); m.rod([X3 - 0.1, F1 + y, ZF - 0.1], [X3 - 0.1, F1 + y, ZB + 0.1], 0.06, bar); m.rod([X3 - 0.1, F1 + y, ZB + 0.1], [X2, F1 + y, ZB + 0.1], 0.06, bar); }
      for (const x of [9.5, 11, 12.5, X3 - 0.1]) for (const z of [ZF - 0.1, ZB + 0.1]) m.rod([x, F1, z], [x, F1 + 1.02, z], 0.07, bar);
      bench(m, 11, -9, 4.4, wood, G - 0.15);
      // ---- roofs
      if (!cut) {
        m.box(X0, X2, H - 0.05, H + 0.15, ZG - 0.1, ZF + 0.1, white, { under: true });
        m.rim(X0, X2, ZB, ZF, H + 0.15, H + 0.55, 0.18, white, ['+z']); m.box(X0, X1, H + 0.15, H + 0.55, ZF - 0.18, ZF, white);
        m.turn([[R + 0.12, TOP], [R + 0.12, TOP + 0.16], [0, TOP + 0.16]], 14, SX, 0, ZF, white, half, Math.PI);
        m.box(X1 - 0.12, X2 + 0.12, TOP, TOP + 0.16, -5.7, ZF, white, { under: true });
      }
      // ---- the playground: wall and gate, taps, privies, pines, flag
      for (const [a, e] of [[-14.8, 10], [12.4, 14.8]]) m.box(a, e, 0, 1.25, 12.5, 12.8, white);
      for (const x of [9.85, 12.55]) m.box(x - 0.2, x + 0.2, 0, 2.1, 12.4, 12.85, white);
      for (const s of [-1, 1]) m.box(s * 14.65 - 0.15, s * 14.65 + 0.15, 0, 1.25, -12.8, 12.5, white);
      m.box(-14.5, 14.5, 0, 1.25, -12.8, -12.6, white);
      m.box(-14.4, -11.6, 0, 2.3, 9.7, 12.3, white, { under: true }); m.box(-14.5, -11.3, 2.3, 2.45, 9.4, 12.4, white, { under: true });
      for (const z of [10.4, 11.6]) m.pane('+x', -11.6, z - 0.4, z + 0.4, 0.05, 1.95, P.shutterGreenNile, 0.03);
      m.box(-7.6, -4.4, 0, 1.2, 12, 12.2, slab); m.box(-7.5, -4.5, 0, 0.55, 11.5, 12, slab); m.floor(-7.4, -4.6, 11.58, 11.95, 0.56, P.water);
      for (let i = 0; i < 5; i++) m.box(-7.15 + i * 0.58, -7.08 + i * 0.58, 0.88, 0.96, 11.75, 12, P.bronze, { under: true });
      tree(m, 'pine', -11.8, 4.6, 8.4, 1); tree(m, 'pine', -6.6, 7.4, 7.4, 2); tree(m, 'pine', 12.9, 8.4, 6.6, 5); tree(m, 'pine', -1.6, 10, 6.8, 4);
      for (const x of [-10, -5]) bench(m, x, 0.4, 2.6, wood);
      flag(m, 9.1, 11.7, 8, P.white);
      lantern(b, m, 9, 3.4, ZF - 0.35, 4);
    });
    // ---- the years under occupation, and after
    batch(b, (m) => {
      if (army) {
        const bag = P.khakiCanvas, bags = (x0: number, x1: number, z: number, y: number, rows: number) => {
          for (let r = 0; r < rows; r++) { const n = Math.round((x1 - x0) / 0.6) - (r % 2); for (let i = 0; i < n; i++) { const x = x0 + (r % 2) * 0.3 + i * 0.6; m.box(x + 0.02, x + 0.58, y + r * 0.2, y + r * 0.2 + 0.19, z - 0.2, z + 0.2, tint(bag, ((i + r) % 3) * 0.04 - 0.04)); } }
        };
        bags(8.4, 13.8, ZF - 0.45, F1, 4); bags(6.2, 9.2, 10.6, 0, 5); bags(12.9, 14.4, 10.6, 0, 5);
        // sentry box at the gate
        m.box(12.9, 13.9, 0, 2.2, 11.3, 12.3, 0x6d7355); m.pane('-x', 12.9, 11.45, 12.15, 0.1, 1.95, 0x3f362d, 0.03); m.box(12.75, 14.05, 2.2, 2.32, 11.15, 12.4, 0x5c6148, { under: true });
        // barbed wire on the yard wall
        for (let x = -14.4; x < 9.4; x += 2.36) m.rod([x, 1.2, 12.65], [x, 2.2, 12.65], 0.08, P.iron);
        for (const y of [1.5, 1.8, 2.1]) m.rod([-14.4, y, 12.65], [9.2, y, 12.65], 0.035, P.iron);
        const n = 60, at = (k: number): V => [-14.4 + (k * 23.6) / n, 1.75 + Math.sin(k * 2.1) * 0.3, 12.65 + Math.cos(k * 2.1) * 0.3];
        for (let k = 0; k < n; k++) m.rod(at(k), at(k + 1), 0.03, P.iron);
        // ground-floor windows painted over against air raids, a tent in the yard
        for (const h of band(G)) m.pane('+z', ZF - 0.12, h[0], h[1], h[2], h[3], 0x4a5668, 0.045);
        const tent = P.khakiCanvas, [a, e, z0, z1] = [0.6, 5.4, 3.4, 7];
        m.face([[a, 0.05, z1], [e, 0.05, z1], [e, 2.2, 5.2], [a, 2.2, 5.2]], tent); m.face([[e, 0.05, z0], [a, 0.05, z0], [a, 2.2, 5.2], [e, 2.2, 5.2]], tent);
        m.poly('+x', e, [[z1, 0.05], [z0, 0.05], [5.2, 2.2]], tint(tent, -0.06), 0); m.poly('-x', a, [[z0, 0.05], [z1, 0.05], [5.2, 2.2]], tint(tent, -0.06), 0);
        m.poly('+x', e, [[5.7, 0.05], [4.7, 0.05], [5.2, 1.7]], 0x3f362d, 0.02);
      }
      if (after) {
        m.rod([3.4, 0, 10.6], [3.4, 3, 10.6], 0.16, bar); m.rod([3.4, 2.9, 10.6], [3.4, 3.1, 10], 0.12, bar);
        m.box(2.5, 4.3, 2.7, 3.8, 9.9, 10, P.white, { under: true });
        for (let i = 0; i < 8; i++) { const p = (k: number): V => [3.4 + Math.sin(k * 0.785) * 0.24, 2.95, 9.6 + Math.cos(k * 0.785) * 0.24]; m.rod(p(i), p(i + 1), 0.04, P.cladRed); }
        for (const [x0, x1, z0, z1] of [[1.6, 1.7, 5.4, 10], [5.1, 5.2, 5.4, 10], [1.6, 5.2, 5.4, 5.5]]) m.floor(x0, x1, z0, z1, 0.055, P.white);
      }
    });
    b.collider(X1 - X0, ZF - ZB, { at: [(X0 + X1) / 2, 0, (ZB + ZF) / 2] });
    b.collider(X2 - X1, R + 0.4, { at: [SX, 0, ZF + R / 2 - 0.2] });
    b.collider(29.6, 0.3, { at: [0, 0, -12.7] });
    b.collider(24.8, 0.3, { at: [-2.4, 0, 12.65] });
    b.collider(2.4, 0.3, { at: [13.6, 0, 12.65] });
    b.sym((s) => b.collider(0.3, 25.4, { at: [s * 14.65, 0, 0] }));
    b.collider(2.8, 2.6, { at: [-13, 0, 11] });
    for (const x of [9, 11.3, 13.6]) for (const z of [ZF - 0.35, ZB + 0.35]) b.collider(0.4, 0.4, { at: [x, 0, z] });
  },
};
