import { P, mix, tint, type BuildingDef } from '@ah/kit';
import { batch, bench, door, lantern, tree, type Hole, type V } from './shared';

/* One hall across the plot, its long side to the street; the yard in front. */
const X = 10, ZB = -9.4, ZF = -0.4, T = 0.6, G = 0.45, H = 5.45; // half length, back, front, wall, floor, eaves
const S = G + 2, WH = 1.75, WW = 1.05; // sill two metres above the floor, height and width of a window
const FRONT = [-8.2, -5.5, -2.8, 2.8, 5.5, 8.2], BACK = [-8.2, -5.5, -2.8, 0, 2.8, 5.5, 8.2], ENDS = [-7.1, -2.7];
const ROW0 = -5.7, ROW = 0.76, BX0 = -7.3, BX1 = -2.5; // first row, row to row, ends of the benches

export const mutualSchool: BuildingDef = {
  id: 'mutual-school',
  name: 'School where pupils teach pupils',
  style: 'Early Greek state, monitorial school',
  date: 'c. 1830',
  summary:
    'One teacher could run a hall of a hundred children or more, because the older ones taught the rest. The method came from England by way of France, and in July 1830 the government of Ioannis Kapodistrias made it the rule for Greece. An official table of early 1831 counts 31 such schools in the Peloponnese, with 2,664 pupils. ' +
    'Greeks had schools before this, but the pupils sat in houses, church porches and monasteries, and no schoolroom older than this one is known here. ' +
    'At Corinth lessons were first held in an old mosque that had been a barracks. A new school was begun late in 1830, was half up in April 1831, and then stopped for want of money. Argos got a hall built for the purpose. This one follows Argos outside and the official manual inside. The small gable over the door, the yard with its well and the privy are assumed.',
  materials: ['rubble stone and limewash', 'dressed stone at the corners', 'curved clay tiles on a timber roof', 'pine benches and boards'],
  modelledOn:
    'Generic. The long low front, tiled roof and corner stones follow old photographs of the mutual school at Argos (1831, De Vaud and Zavos), which is larger, 27.5 by 15 m. The inside follows Ioannis Kokkonis’ manual of 1830, made after the French one of Sarazin.',
  influences: ['lancaster-school', 'french-engineers'],
  lookFor: [
    { label: 'One long room', note: 'All classes share it. The manual allows a width of nine or ten metres at most and reckons 0.38 m of bench for each child, so a hall this size would seat about 200.', at: [3, 1.3, -5] },
    { label: 'Reading half-circles', note: 'Wooden half-rings, 1.6 m across, hinged at the foot of the walls. A group stood round one to read aloud to an older pupil, then folded it up again.', at: [2.8, 0.6, -8.2] },
    { label: 'The teacher’s platform', note: 'About 0.65 m high, at one short end, with every bench turned towards it.', at: [-8.2, 1.9, -4.9] },
    { label: 'Signs on posts', note: 'The manual calls them telegraphs. They stood at the ends of the benches, and the older pupils in charge turned them as the lesson went on. Here there is one for each of the eight classes, two benches to a class, which is assumed.', at: [ROW0 + ROW * 6 + 0.1, 2.1, BX1 + 0.12] },
    { label: 'High windows', note: 'The sills are two metres above the floor, so that nothing outside could draw a pupil’s eye.', at: [X + 0.1, S + 0.9, -2.7] },
    { label: 'Gable over the door', note: 'A small temple gable for a building of the new state. It is assumed: the school at Argos has a plain door.', at: [0, 4.35, ZF + 0.3] },
  ],
  revisions: [
    { year: 1881, note: 'A decree of September 1880 brought in teaching by classes. Each class was to have a teacher to itself, and needed a room. Partition walls divided the hall in three, and two windows became doors. The school at Argos was divided in 1894 to 1895; the date and the details here are assumed.' },
  ],
  build(b) {
    const cut = b.cutaway, divided = b.since(1881), lime = P.limewash, stone = P.porosStone, wood = P.pine, low = G + 0.75;
    const holeAt = (u: number): Hole => [u - WW / 2, u + WW / 2, S, S + WH];
    const DOORS = [-5.5, 5.5]; // the windows that become doors in 1881
    batch(b, (m) => {
      m.floor(-14.8, 14.8, -12.8, 12.8, 0.03, mix(P.sand, P.terraRossa, 0.18));
      m.floor(-1.1, 1.1, ZF, 12.8, 0.05, P.gravel);
      // ---- walls on a stone footing, the floor lifted off the damp
      m.box(-X - 0.1, X + 0.1, 0, G - 0.05, ZB - 0.1, ZF + 0.1, P.rubble);
      m.floor(-X + T, X - T, ZB + T, ZF - T, G, tint(P.pine, -0.04));
      m.wall('x', ZB, ZB + T, -X, X, G - 0.05, H, BACK.map(holeAt), lime);
      for (const [a, e] of [[-X, -X + T], [X - T, X]]) m.wall('z', a, e, ZB + T, ZF - T, G - 0.05, H, [...ENDS.map(holeAt), ...(a > 0 ? [[-5.35, -4.35, G, G + 2.2] as Hole] : [])], lime);
      // the front, lowered in the opened view on both sides of the door
      const dr: Hole = [-0.8, 0.8, G, G + 2.7], cl = cut ? low : Infinity;
      m.wall('x', ZF - T, ZF, -1.75, 1.75, G - 0.05, H, [dr], lime, Infinity, cut);
      m.wall('x', ZF - T, ZF, -X, -7, G - 0.05, H, [holeAt(-8.2)], lime, cl, false);
      m.wall('x', ZF - T, ZF, -4, -1.75, G - 0.05, H, [holeAt(-2.8)], lime, cl, false);
      m.wall('x', ZF - T, ZF, 1.75, 4, G - 0.05, H, [holeAt(2.8)], lime, cl, false);
      m.wall('x', ZF - T, ZF, 7, X, G - 0.05, H, [holeAt(8.2)], lime, cl, false);
      const frame = (f: '+z' | '-z' | '+x' | '-x', p: number, u: number) => { // a stone sill and a thin painted edge
        for (const [a, e, k, l] of [[u - WW / 2 - 0.1, u - WW / 2, S, S + WH + 0.1], [u + WW / 2, u + WW / 2 + 0.1, S, S + WH + 0.1], [u - WW / 2, u + WW / 2, S + WH, S + WH + 0.1], [u - WW / 2 - 0.18, u + WW / 2 + 0.18, S - 0.14, S]]) m.pane(f, p, a, e, k, l, stone, 0.03);
      };
      for (const u of BACK) { frame('-z', ZB, u); m.glaze('x', ZB + 0.25, holeAt(u), P.oakSilver, 1, 2); }
      for (const u of ENDS) for (const s of [-1, 1] as const) { frame(s < 0 ? '-x' : '+x', s * X, u); m.glaze('z', s * (X - 0.25), holeAt(u), P.oakSilver, 1, 2); }
      if (!cut) for (const u of FRONT) if (!DOORS.includes(u)) { frame('+z', ZF, u); m.glaze('x', ZF - 0.25, holeAt(u), P.oakSilver, 1, 2); }
      // corner stones, long and short in turn
      for (const s of [-1, 1]) for (const [z, f] of [[ZF, '+z'], [ZB, '-z']] as const) for (let i = 0; i < 11; i++) {
        const y = G + i * 0.45, L = i % 2 ? 0.75 : 0.45, M = i % 2 ? 0.45 : 0.75, e = f === '+z' ? -1 : 1;
        if (cut && f === '+z' && y + 0.4 > low) break;
        m.pane(f, z, s > 0 ? X - L : -X, s > 0 ? X : -X + L, y + 0.02, y + 0.42, stone, 0.025);
        m.pane(s > 0 ? '+x' : '-x', s * X, e < 0 ? z - M : z, e < 0 ? z : z + M, y + 0.02, y + 0.42, stone, 0.025);
      }
      // ---- the door: two flat pilasters, a beam, three steps
      for (const s of [-1, 1]) { m.box(s * 1.2 - 0.22, s * 1.2 + 0.22, 0, 3.55, ZF - 0.05, ZF + 0.16, stone); m.box(s * 1.2 - 0.28, s * 1.2 + 0.28, 3.55, 3.7, ZF - 0.05, ZF + 0.22, stone, { under: true }); }
      m.box(-1.5, 1.5, 3.7, 4.02, ZF - 0.05, ZF + 0.18, stone, { under: true });
      m.pane('+z', ZF - 0.35, -0.8, 0, G, G + 2.7, P.shutterGreen, 0); m.pane('+z', ZF - 0.35, 0, 0.8, G, G + 2.7, tint(P.shutterGreen, -0.05), 0);
      m.pane('-z', ZF - 0.36, -0.8, 0.8, G, G + 2.7, P.shutterGreen, 0);
      for (const k of [0, 1, 2]) m.box(-1.5 - k * 0.15, 1.5 + k * 0.15, 0, G - k * 0.15, ZF, ZF + 0.45 + k * 0.35, stone);
      door(m, '+x', X, -4.85, G, 1, 2.15, P.shutterGreen, stone);
      m.box(X, X + 0.6, 0, G - 0.15, -5.6, -4.1, stone);

      // ---- inside: platform and desk, half-circles and boards on the side walls
      m.box(-9.4, -7.3, G, G + 0.65, -6.9, -2.9, wood);
      m.box(-8.9, -8.1, G, G + 0.32, -2.9, -2.5, wood);
      m.loose(() => {
        m.box(-8.35, -7.75, G + 1.35, G + 1.43, -5.7, -4.1, P.oak, { under: true });
        m.box(-7.85, -7.8, G + 0.65, G + 1.35, -5.6, -4.2, P.oak);
        m.box(-9, -8.6, G + 0.65, G + 1.1, -5.15, -4.65, P.oak);
      });
      m.box(-9.4, -9.34, G + 1.5, G + 2.6, -5.9, -3.9, P.timberBlack);
      if (!divided) {
        // sixteen rows of benches with their writing boards, two rows to a class
        m.loose(() => {
          for (let i = 0; i < 16; i++) {
            const x = ROW0 + i * ROW;
            m.box(x - 0.13, x + 0.13, G + 0.6 + i * 0.008, G + 0.66 + i * 0.008, BX0, BX1, wood, { under: true });
            m.box(x + 0.26, x + 0.44, G + 0.36, G + 0.41, BX0, BX1, tint(wood, -0.05), { under: true });
            for (const z of [BX0 + 0.25, (BX0 + BX1) / 2, BX1 - 0.25]) m.box(x - 0.03, x + 0.38, G, G + 0.36, z - 0.03, z + 0.03, P.oak, { top: false });
            if (i % 2 === 0) { m.rod([x, G, BX1 + 0.12], [x, G + 1.7, BX1 + 0.12], 0.06, P.oak); m.box(x - 0.03, x + 0.03, G + 1.5, G + 1.85, BX1 - 0.02, BX1 + 0.26, i % 4 ? P.white : P.intonacoOchre, { under: true }); }
          }
        });
        const ring = (x: number, z: number, dir: 1 | -1, up: boolean) => { // a flat half-ring of wood, down on the floor or folded to the wall
          const n = 8, p = (k: number, r: number): V => { const a = (k / n) * Math.PI, u = -Math.cos(a) * r, w = Math.sin(a) * r; return up ? [x + u, G + 0.12 + w, z + dir * 0.09] : [x + u, G + 0.1, z + dir * w]; };
          for (let k = 0; k < n; k++) {
            const q: V[] = [p(k, 0.82), p(k + 1, 0.82), p(k + 1, 0.72), p(k, 0.72)];
            m.face(q, P.oak); m.face([...q].reverse(), P.oak);
          }
        };
        for (const [i, x] of [-5.5, -2.8, 0, 2.8, 5.5, 8.2].entries()) {
          ring(x, ZB + T, 1, i === 1 || i === 4);
          m.pane('+z', ZB + T, x - 0.45, x + 0.45, G + 1.15, G + 1.8, i % 2 ? P.paperWindow : P.white, 0.04);
          if (x !== 0) ring(x, ZF - T, -1, i === 4);
        }
      }
      // ---- the yard: low wall and gate, a well, the pupils' privy, trees
      for (const s of [-1, 1]) {
        m.box(s < 0 ? -14.8 : 1.5, s < 0 ? -1.5 : 14.8, 0, 1.1, 12.4, 12.8, P.rubble);
        m.box(s * 14.6 - 0.2, s * 14.6 + 0.2, 0, 1.1, -12.8, 12.4, P.rubble);
        m.box(s * 1.75 - 0.3, s * 1.75 + 0.3, 0, 1.9, 12.3, 12.85, lime);
      }
      m.box(-14.4, 14.4, 0, 1.1, -12.8, -12.5, P.rubble);
      m.turn([[0.85, 0], [0.85, 0.75], [0.62, 0.75], [0.62, 0.2], [0, 0.2]], 10, 8.6, 0, 6.6, stone);
      for (const s of [-1, 1]) m.rod([8.6 + s * 0.75, 0.7, 6.6], [8.6 + s * 0.75, 2.1, 6.6], 0.12, P.oak);
      m.rod([7.7, 2.05, 6.6], [9.5, 2.05, 6.6], 0.14, P.oak); m.loose(() => { m.rod([8.6, 2.05, 6.6], [8.6, 0.9, 6.6], 0.04, P.rushMat); });
      m.box(-14.3, -12.2, 0, 2.1, -12.4, -10.6, lime); m.face([[-14.4, 2.5, -12.5], [-14.4, 2.05, -10.4], [-12.1, 2.05, -10.4], [-12.1, 2.5, -12.5]], P.coppi);
      for (const z of [-11.95, -11.05]) m.pane('+x', -12.2, z - 0.33, z + 0.33, 0, 1.75, P.oakSilver, 0.03);
      m.poly('+x', -12.2, [[-12.4, 2.1], [-10.6, 2.1], [-12.4, 2.46]], lime, 0);
      bench(m, -5.2, 0.4, 3, P.oak); bench(m, 5.2, 0.4, 3, P.oak);
      tree(m, 'mulberry', -8.6, 6.4, 6.4, 1); tree(m, 'olive', -12.4, 1.8, 4.6, 2); tree(m, 'cypress', 12.9, -11.2, 8, 3); tree(m, 'olive', 12.4, 10, 4.2, 4);
      lantern(b, m, 0, 3.05, ZF + 0.3, 3.5);
    });
    b.pediment(3.3, 0.72, P.porosStone, { at: [0, 4.02, ZF + 0.02], d: 0.1, out: 0.24, band: 0.16, field: P.limewash });
    if (!cut) b.tileRoof(X * 2, ZF - ZB, 2.3, P.coppi, { at: [0, H, (ZF + ZB) / 2], form: 'hip', system: 'laconian', overhang: 0.4, rows: 74 });
    // ---- what 1881 alters: two front windows, the furniture, two partitions
    batch(b, (m) => {
      const cl = cut ? low : Infinity;
      for (const u of DOORS) {
        const h: Hole = divided ? [u - 0.55, u + 0.55, G, G + 2.6] : holeAt(u), a = u - 1.5, e = u + 1.5;
        m.wall('x', ZF - T, ZF, a, e, G - 0.05, H, [h], lime, cl, false);
        if (divided) {
          m.box(u - 0.9, u + 0.9, 0, G - 0.12, ZF + 0.62, ZF + 1.1, stone); m.box(u - 0.9, u + 0.9, 0, G, ZF, ZF + 0.62, stone);
          for (const f of ['+z', '-z'] as const) m.pane(f, ZF - 0.3, u - 0.55, u + 0.55, G, cut ? low : G + 2, P.shutterGreen, 0.01);
          if (!cut) m.glaze('x', ZF - 0.3, [u - 0.55, u + 0.55, G + 2, G + 2.6], P.oakSilver, 1, 0);
        } else if (!cut) {
          m.glaze('x', ZF - 0.25, h, P.oakSilver, 1, 2);
          for (const [c, d, k, l] of [[u - WW / 2 - 0.1, u - WW / 2, S, S + WH + 0.1], [u + WW / 2, u + WW / 2 + 0.1, S, S + WH + 0.1], [u - WW / 2, u + WW / 2, S + WH, S + WH + 0.1], [u - WW / 2 - 0.18, u + WW / 2 + 0.18, S - 0.14, S]]) m.pane('+z', ZF, c, d, k, l, stone, 0.03);
        }
      }
      if (!divided) return;
      for (const x of [-3.4, 3.4]) m.wall('z', x - 0.1, x + 0.1, ZB + T, ZF - T, G, H - 0.2, [], lime);
      for (const [x0, n] of [[-6.4, 3], [-1, 5], [5.8, 4]] as const) {
        m.loose(() => {
          for (let i = 0; i < n; i++) for (const z of [-6.9, -5.1, -3.3]) {
            const x = x0 + i * 0.88;
            m.box(x - 0.2, x + 0.18, G + 0.62, G + 0.7, z - 0.72, z + 0.72, wood, { under: true });
            m.box(x + 0.32, x + 0.58, G + 0.36, G + 0.42, z - 0.72, z + 0.72, wood, { under: true });
            for (const s of [-1, 1]) m.box(x - 0.14, x + 0.52, G, G + 0.6, z + s * 0.66 - 0.03, z + s * 0.66 + 0.03, P.oak, { top: false });
          }
        });
      }
      for (const x of [-3.3, 3.5]) { m.pane('+x', x, -6, -4, G + 1, G + 2.1, P.timberBlack, 0.03); m.loose(() => { m.box(x + 0.6, x + 1.1, G, G + 0.76, -7.9, -6.8, P.oak); }); }
    });
    // ---- walking
    b.collider(X * 2, T, { at: [0, 0, ZB + T / 2] });
    b.sym((s) => {
      b.collider(X - 0.8, T, { at: [s * (X + 0.8) / 2, 0, ZF - T / 2] });
      b.collider(T, ZF - ZB, { at: [s * (X - T / 2), 0, (ZF + ZB) / 2] });
      b.collider(0.4, 25.2, { at: [s * 14.6, 0, -0.2] });
      b.collider(13.3, 0.4, { at: [s * 8.15, 0, 12.6] });
    });
    b.deck(X * 2 - T * 2, ZF - ZB, G, { at: [0, 0, (ZF + ZB) / 2] });
  },
};
