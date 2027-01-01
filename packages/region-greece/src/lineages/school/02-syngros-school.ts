import { P, mix, tint, type BuildingDef } from '@ah/kit';
import { batch, desk, door, lantern, rails, teacher, tree, type Hole, type Side, type V } from './shared';

/* Two gabled wings with an open portico between them, two classrooms behind the portico and one in each wing. */
const W0 = 6, W1 = 13, ZB = -10, ZW = 1, ZP = -0.7, ZM = -3.1; // wing sides, back, wing front, portico front, classroom front
const G = 1.05, H = 6.55, T = 0.55, YP = ZW - 3.4; // floor, eaves, wall, the wall behind each wing's front room
const S = G + 1.15, WH = 3.3, WW = 1.1; // a window: 1.10 x 3.30 m, as the plans have it
const PIERS = [1.15, 2.95, 4.75];

export const syngrosSchool: BuildingDef = {
  id: 'syngros-school',
  name: '“Syngros” school',
  style: 'Late neoclassical, state standard plan',
  date: 'c. 1905',
  summary:
    'Schools of this pattern stand in towns and villages all over southern Greece. The engineer Dimitrios Kallias, who had trained at Ghent, drew standard plans for one, two, four and six classes, after French rules of 1880. This is the plan for four, approved in July 1898. ' +
    'People often call them Syngros schools, after the banker Andreas Syngros, who left money for schools when he died in 1899. The historian Eleni Kalafati found that his gift had still not been spent in 1926. The 407 schools the state built between 1898 and 1911 were paid for from education fees. ' +
    'They gave a dry raised floor, high rooms and light from one side. In 1910 they still held only about one school in nine; some six in ten were in rented buildings. A new law led to other plans in 1911. The teachers’ rooms at the front of the wings and the fittings of the yard are assumed here.',
  materials: ['stone walls, plastered', 'poros and marble dressings', 'flat Marseilles tiles', 'timber windows and floors'],
  modelledOn:
    'Kallias’ plan for four classes, and the schools built from it at Vytina (1900), Markopoulo (1904), Karystos (1905) and Leonidio (1908). The size is close to the plan but not measured from it. No school of this plan is confirmed at Corinth; smaller ones were built in the Argolid, as at Didyma (1900).',
  influences: ['munich-athens'],
  lookFor: [
    { label: 'Tall windows in groups', note: 'Each is 1.10 m wide and 3.30 m high. The rules wanted light from the pupils’ left, so that a writing hand threw no shadow on the page.', at: [W1 + 0.1, S + 1.7, -6.6] },
    { label: 'Raised floor', note: 'A base of rough stone keeps the rooms off the damp ground, with small openings for air.', at: [9.5, 0.5, ZW + 0.15] },
    { label: 'Portico', note: 'Square piers carry a plain beam. The porch is the corridor: the classrooms open straight on to it.', at: [2.95, 4.2, ZP + 0.1] },
    { label: 'Gabled wings', note: 'A shallow gable at each end, like a small temple front. By now this was the usual dress of a public building.', at: [-9.5, 7.3, ZW + 0.3] },
    { label: 'Desks for two', note: 'All face one teacher and one blackboard. Compare the long benches of the older hall, where pupils taught in groups.', at: [-2.6, G + 0.8, -6.6] },
    { label: 'Iron stove', note: 'One in a corner of each room, its pipe led out through the wall. The regulations asked for heating and for vents that changed the air.', at: [5.0, G + 1.3, -9.0] },
  ],
  build(b) {
    const cut = b.cutaway, wall = P.intonacoCream, trim = P.stucco, stone = P.porosStone, base = P.rubble, roof = P.marseillesTile, low = G + 1, wood = P.pine;
    const cl = cut ? low : Infinity;
    batch(b, (m) => {
      m.floor(-14.8, 14.8, -12.8, 12.8, 0.03, mix(P.sand, P.gravel, 0.35));
      m.floor(-1.6, 1.6, 2, 12.8, 0.05, P.paving);
      const win = (us: number[]): Hole[] => us.map((u): Hole => [u - WW / 2, u + WW / 2, S, S + WH]);
      const dress = (f: Side, p: number, us: number[]) => { // one frame round a group: sill, narrow posts, lintel
        const a = Math.min(...us) - WW / 2, e = Math.max(...us) + WW / 2;
        m.pane(f, p, a - 0.28, e + 0.28, S - 0.2, S, stone, 0.05);
        m.pane(f, p, a - 0.22, a, S, S + WH, trim, 0.04); m.pane(f, p, e, e + 0.22, S, S + WH, trim, 0.04);
        m.pane(f, p, a - 0.28, e + 0.28, S + WH, S + WH + 0.3, trim, 0.05);
      };
      const glass = (axis: 'x' | 'z', p: number, us: number[]) => { for (const h of win(us)) m.glaze(axis, p, h, P.shutterGreen, 1, 4); };
      const SIDE = [-8.1, -6.6, -5.1], LONE = [-0.8], BACK = [2.1, 3.5, 4.9].map((u) => u - 0.4);
      for (const s of [-1, 1] as const) {
        const X = (a: number, e: number): [number, number] => (s > 0 ? [a, e] : [-e, -a]), out: Side = s > 0 ? '+x' : '-x', U = (us: number[]) => us.map((u) => s * u);
        const [o0, o1] = X(W1 - T, W1), [i0, i1] = X(W0, W0 + T), [w0, w1] = X(W0, W1), [n0, n1] = X(W0 + T, W1 - T);
        // ---- the wing
        const [g0, g1] = X(W0 - 0.12, W1 + 0.12);
        m.box(g0, g1, 0, G, ZB - 0.12, ZW + 0.12, base);
        for (const x of [8, 11]) m.pane('+z', ZW + 0.12, s * x - 0.25, s * x + 0.25, 0.4, 0.62, P.black, 0.02);
        m.floor(n0, n1, ZB + T, ZW - T, G + 0.02, wood);
        m.wall('z', o0, o1, ZB, ZW, G, H, win([...SIDE, ...LONE]), wall);
        dress(out, s * W1, SIDE); dress(out, s * W1, LONE); glass('z', s * (W1 - 0.25), [...SIDE, ...LONE]);
        m.wall('x', ZB, ZB + T, n0, n1, G, H, [], wall);
        const pair = U([8.8, 10.2]);
        m.wall('x', ZW - T, ZW, n0, n1, G, H, win(pair), wall, cl);
        if (!cut) { dress('+z', ZW, pair); glass('x', ZW - 0.25, pair); }
        m.wall('z', i0, i1, ZB, ZM, G, H, [], wall);
        m.wall('z', i0, i1, ZM, ZW, G, H, [[ZM + 0.6, ZM + 1.65, G, G + 2.6]], wall, cl);
        door(m, s > 0 ? '-x' : '+x', s * W0, ZM + 1.12, G, 1.05, 2.45, P.shutterGreen, trim);
        // corner pilasters
        if (!cut) for (const [a, e] of [X(W0, W0 + 0.6), X(W1 - 0.6, W1)]) m.box(a, e, G, H - 0.75, ZW, ZW + 0.08, stone);
        const [c0, c1] = X(W1, W1 + 0.08);
        for (const [z0, z1] of [[ZB, ZB + 0.6], [ZW - 0.6, ZW]]) if (!cut || z0 < 0) m.box(c0, c1, G, H - 0.75, z0, z1, stone);
        // the classroom: lit from the pupils' left; the front room is the teachers' office
        m.wall('x', YP - 0.2, YP, n0, n1, G, H - 0.3, [s > 0 ? [7.1, 8.1, G, G + 2.4] : [-8.1, -7.1, G, G + 2.4]], wall);
        m.at(s * 9.5, G + 0.02, s > 0 ? -6.2 : -6, s > 0 ? Math.PI : 0, () => {
          for (let r = 0; r < 4; r++) for (const x of [-1.75, 0, 1.75]) desk(m, x, r * 0.95 - 0.6, 0, 1.15, wood);
          teacher(m, 0, s > 0 ? -2.55 : -2.3, 0, P.oak, 0.16);
        });
        m.pane(s > 0 ? '-z' : '+z', s > 0 ? YP - 0.2 : ZB + T, s * 9.5 - 1.1 + (s > 0 ? 0.9 : 0), s * 9.5 + 1.1 + (s > 0 ? 0.9 : 0), G + 1.1, G + 2.3, P.timberBlack, 0.04);
        m.loose(() => { m.box(s * 10.4 - 0.7, s * 10.4 + 0.7, G, G + 0.76, -0.9, -0.1, P.oak); m.box(s * 7.3 - 0.5, s * 7.3 + 0.5, G, G + 1.9, YP + 0.05, YP + 0.45, P.oakDark); });
        // ---- the classroom behind the portico
        const [r0, r1] = X(0, W0), [k0, k1] = X(0.1, W0);
        m.wall('x', ZB, ZB + T, r0, r1, G, H, win(U(BACK)), wall);
        dress('-z', ZB, U(BACK)); glass('x', ZB + 0.3, U(BACK));
        const dr = s * 1.15; // its door and two small high windows
        m.wall('x', ZM - 0.4, ZM, r0, r1, G, H, [[dr - 0.55, dr + 0.55, G, G + 2.6], [s * 3.1 - 0.5, s * 3.1 + 0.5, G + 2.7, G + 3.6], [s * 4.8 - 0.5, s * 4.8 + 0.5, G + 2.7, G + 3.6]], wall, cl);
        door(m, '+z', ZM, dr, G, 1.1, 2.5, P.shutterGreen, trim);
        if (!cut) for (const u of [3.1, 4.8]) m.glaze('x', ZM - 0.2, [s * u - 0.5, s * u + 0.5, G + 2.7, G + 3.6], P.shutterGreen, 1, 1);
        // light from the back windows falls on the left of pupils who look to +x
        m.at(s * 3 - (s > 0 ? 0.35 : 0.1), G + 0.02, -6.5, -Math.PI / 2, () => {
          for (let r = 0; r < 4; r++) for (const x of [-1.75, 0, 1.75]) desk(m, x, r * 0.95 - 0.9, 0, 1.15, wood);
        });
        const bx = s > 0 ? W0 : -0.1;
        m.pane('-x', bx, -7.7, -5.4, G + 1.1, G + 2.3, P.timberBlack, 0.04);
        m.at(bx - 0.75, G + 0.02, -6.5, -Math.PI / 2, () => teacher(m, 0, 0, 0, P.oak, 0.16));
        m.floor(k0, k1, ZB + T, ZM - 0.4, G + 0.02, wood);
        // stoves with their pipes out through the back wall
        const sx = s > 0 ? 5.55 : -0.55;
        m.turn([[0.22, 0], [0.24, 0.9], [0.1, 1.05]], 7, sx - 0.35, G, -9.05, P.castIron);
        m.rod([sx - 0.35, G + 1, -9.05], [sx - 0.35, G + 4.6, -9.05], 0.13, P.castIron); m.rod([sx - 0.35, G + 4.6, -9.05], [sx - 0.35, G + 4.6, ZB - 0.35], 0.13, P.castIron); m.rod([sx - 0.35, G + 4.55, ZB - 0.35], [sx - 0.35, H + 1.1, ZB - 0.35], 0.13, P.castIron);
        // ---- the portico: square piers and their caps
        for (const x of PIERS) { m.box(s * x - 0.26, s * x + 0.26, G, G + 4.2, ZP - 0.52, ZP, stone); m.box(s * x - 0.33, s * x + 0.33, G + 4.2, G + 4.42, ZP - 0.59, ZP + 0.07, stone, { under: true }); m.box(s * x - 0.31, s * x + 0.31, G, G + 0.2, ZP - 0.57, ZP + 0.05, stone); }
        // the level cornice of the wing: its sides and back, and the front under the gable
        const [q0, q1] = X(W1, W1 + 0.2), [v0, v1] = X(W0 - 0.12, W1 + 0.2);
        m.box(q0, q1, H - 0.5, H, ZB - 0.2, ZW + 0.2, trim, { under: true }); m.box(v0, v1, H - 0.5, H, ZB - 0.2, ZB, trim, { under: true });
        if (!cut) { m.box(w0, w1, H - 0.75, H - 0.5, ZW, ZW + 0.1, trim, { under: true }); m.box(v0, v1, H - 0.5, H, ZW, ZW + 0.2, trim, { under: true }); const [y0, y1] = X(W0 - 0.12, W0); m.box(y0, y1, H - 0.5, H, ZP, ZW, trim, { under: true }); }
        if (!cut) m.poly('-z', ZB, [[w0, H], [w1, H], [(w0 + w1) / 2, H + 1.35]], wall, 0);
      }
      m.wall('z', -0.1, 0.1, ZB + T, ZM - 0.4, G, H - 0.3, [], wall);
      // the porch floor, its ceiling, beam and cornice
      m.box(-W0, W0, 0, G, ZB - 0.12, ZP + 0.12, base, { top: false }); m.floor(-W0, W0, ZM, ZP + 0.12, G, P.marble);
      if (!cut) m.face([[-W0, H - 0.6, ZM], [W0, H - 0.6, ZM], [W0, H - 0.6, ZP], [-W0, H - 0.6, ZP]], trim);
      m.box(-W0, W0, G + 4.42, H - 0.5, ZP - 0.52, ZP, trim, { under: true }); m.box(-W0, W0, H - 0.5, H - 0.12, ZP - 0.55, ZP + 0.2, trim, { under: true });
      m.box(-W0, W0, H - 0.5, H, ZB - 0.2, ZB, trim, { under: true });
      // marble steps
      for (let i = 0; i < 6; i++) m.box(-1.9, 1.9, 0, G - i * 0.175, i ? ZP + 0.12 + 0.32 * i : ZP + 0.12, ZP + 0.12 + 0.32 * (i + 1), i % 2 ? P.marble : tint(P.marble, -0.02));
      for (const s of [-1, 1]) m.box(s * 2.1 - 0.2, s * 2.1 + 0.2, 0, G, ZP + 0.12, ZP + 2.1, stone);

      // ---- the yard: wall with iron rails, gate, pump, privies, trees
      for (const s of [-1, 1]) {
        m.box(s < 0 ? -14.8 : 1.8, s < 0 ? -1.8 : 14.8, 0, 0.75, 12.45, 12.8, base);
        rails(m, [s * 2.3, 0.75, 12.62], [s * 14.6, 0.75, 12.62], 1.15, 0.42, P.iron);
        m.box(s * 2.05 - 0.3, s * 2.05 + 0.3, 0, 2.4, 12.3, 12.85, stone); m.box(s * 2.05 - 0.38, s * 2.05 + 0.38, 2.4, 2.55, 12.22, 12.85, stone, { under: true });
        m.box(s * 14.6 - 0.2, s * 14.6 + 0.2, 0, 1.7, -12.8, 12.45, base);
        rails(m, [s * 1.7, 0.05, 12.5], [s * 1.55, 0.05, 11], 1.9, 0.25, P.iron);
      }
      m.box(-14.4, 14.4, 0, 1.7, -12.8, -12.5, base);
      m.box(-6.2, -1.6, 0, 2.2, -12.5, -11.1, wall); m.face([[-6.3, 2.2, -11], [-1.5, 2.2, -11], [-1.5, 2.75, -12.55], [-6.3, 2.75, -12.55]], roof);
      for (const s of [-1.6, -6.2]) m.poly(s > -2 ? '+x' : '-x', s, [[-12.5, 2.2], [-11.1, 2.2], [-12.5, 2.7]], wall, 0);
      for (const x of [-5.5, -4.4, -3.3, -2.2]) m.pane('+z', -11.1, x - 0.36, x + 0.36, 0.05, 1.85, P.shutterGreen, 0.03);
      m.box(6.9, 7.3, 0, 1.2, 7.4, 7.8, P.castIron); m.rod([7.1, 1.1, 7.6], [7.7, 1.5, 7.6], 0.07, P.castIron); m.rod([7.1, 0.85, 7.7], [7.1, 0.75, 8.1], 0.09, P.castIron); m.box(6.75, 7.45, 0, 0.3, 7.85, 8.6, stone); m.floor(6.83, 7.37, 7.93, 8.52, 0.31, P.water);
      tree(m, 'mulberry', -8.4, 7.2, 5.6, 1); tree(m, 'mulberry', 11.4, 9.4, 4.4, 2); tree(m, 'cypress', -13.3, 10.8, 7, 3); tree(m, 'cypress', 13.75, -11.6, 7.4, 4); tree(m, 'mulberry', -12.2, 4.4, 4.6, 5);
      lantern(b, m, 0, G + 3.9, ZP - 0.26, 4);
    });
    // ---- roofs: the slopes of the middle one run on under the wings and meet theirs in a valley
    if (!cut) {
      batch(b, (m) => {
        const zc = (ZP + ZB) / 2, y = H + 0.12, e = W0 + ((W1 - W0) / 2) * (1.3 / 1.4), a = W0 - 0.4;
        for (const s of [-1, 1]) for (const z of [ZP, ZB]) {
          const q: V[] = [[s * a, y, z], [s * W0, y, z], [s * e, y + 1.3, zc], [s * a, y + 1.3, zc]];
          m.face((s > 0) === (z === ZP) ? q : q.reverse(), roof);
        }
      });
      b.tileRoof(W0 * 2 - 0.7, ZP - ZB, 1.3, roof, { at: [0, H, (ZP + ZB) / 2], overhang: 0.4, rows: 46, wall: false });
      b.sym((s) => {
        b.tileRoof(W1 - W0, ZW - ZB - 0.75, 1.4, roof, { at: [s * 9.5, H, (ZW + ZB) / 2 - 0.375], ridge: 'z', overhang: 0.35, rows: 40, wall: false });
        b.pediment(W1 - W0 + 0.9, 1.72, P.stucco, { at: [s * 9.5, H, ZW], out: 0.32, band: 0.24, d: 0.55, field: P.intonacoCream, ornaments: 'palmette', ornament: P.terracotta });
      });
    }
    b.sym((s) => {
      b.collider(T, ZW - ZB, { at: [s * (W1 - T / 2), 0, (ZW + ZB) / 2] });
      b.collider(W1 - W0, 0.4, { at: [s * 9.5, 0, ZW - 0.1] });
      b.collider(0.4, ZW - ZP, { at: [s * W0, 0, (ZW + ZP) / 2] });
      b.collider(0.4, 25.2, { at: [s * 14.6, 0, -0.2] });
      b.collider(13, 0.4, { at: [s * 8.3, 0, 12.6] });
      for (const x of PIERS) b.collider(0.5, 0.5, { at: [s * x, 0, ZP - 0.26] });
      b.collider(5.2, 0.4, { at: [s * 4.4, 0, ZM - 0.2] });
    });
    b.collider(W1 * 2, T, { at: [0, 0, ZB + T / 2] });
    b.deck(W1 * 2, ZP - ZB + 0.1, G, { at: [0, 0, (ZP + ZB) / 2] });
  },
};
