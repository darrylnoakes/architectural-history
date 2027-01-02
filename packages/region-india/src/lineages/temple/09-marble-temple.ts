import { P, car, lamp, mix, templeFlag, tint, type BuildingDef } from '@ah/kit';
import { Bag, archSlab, clustered, crown, fourfold, grow, plainPlan, prism, slimPlan, spireStages, strokes, yardWall } from './shared';

type V2 = [number, number];

const MZ = -22; // middle of the temple
const TER = 2.0; // the terrace
const FL = 3.0; // the hall floor
const H1 = 6.4, H2 = 5.4; // the two storeys
const EAVE = FL + H1 + H2;

export const marbleTemple: BuildingDef = {
  id: 'marble-temple',
  name: 'White marble temple',
  style: 'Contemporary Nagara revival',
  date: '2012',
  summary:
    'A temple for the age of the motorway and the coach party: Italian marble, a hall on two floors, spires and domes tipped with gold, and gardens with a musical fountain and scenes from the life of Krishna. ' +
    'The guru Kripalu Maharaj laid the foundation stone in January 2001, and it opened on 17 February 2012. About a thousand craftsmen are said to have worked on it, and the cost is given as 1.5 billion rupees. ' +
    'After dark the white walls are washed with changing colours, and crowds come for that as much as for prayer.',
  materials: ['white Italian marble', 'gilded finials', 'machine-cut and hand-finished carving', 'granite paving', 'coloured flood lamps'],
  lookFor: [
    { label: 'Clustered spires', note: 'Small spires lean on tall ones, as at Khajuraho a thousand years before. The tallest rises about 38 m.', at: [4.5, 30, MZ - 5] },
    { label: 'Carved marble', note: 'The stone came from Italy. It is said that machines did the first cutting and craftsmen finished the carving by hand.', at: [12, FL + 3, MZ + 14.2] },
    { label: 'Hall on two floors', note: 'One floor is given to Radha and Krishna and the other to Sita and Rama. Carved columns stand all round; published counts of them do not agree.', at: [-17.6, FL + H1 + 2.6, MZ + 4] },
    { label: 'Musical fountain', note: 'Jets and coloured lamps keep time with recorded hymns every evening.', at: [-27, 3.4, 24] },
    { label: 'Scenes in the garden', note: 'Life-size tableaux of the stories of Krishna stand on the lawns. They are drawn here only as plain blocks under canopies.', at: [32, 3.4, 4] },
    { label: 'Coach park', note: 'Families arrive by car and tour bus from Delhi, leave their shoes at a counter, and are home the same night.', at: [21, 3.4, 45] },
  ],
  modelledOn:
    'Prem Mandir (Temple of Divine Love), Vrindavan, opened 2012. The building is close to its published size, about 37 by 35 m and 38 m high. The arrangement of the spires is simplified and the grounds, 22 hectares in reality, are cut to a small part.',
  build(b) {
    const white = P.makrana;
    const shade = tint(P.makranaAged, 0.02);
    const pale = mix(P.makrana, P.makranaAged, 0.5);
    const gold = P.kalashGold;
    const dark = P.windowDark;

    // ---- the grounds
    yardWall(b, 89, 109, 1.6, 0.4, pale, shade, 14, [0, 0, 0]);
    b.box(15, 0.08, 37, P.granite, { at: [0, 0, 17.4] });
    b.box(86, 0.07, 16, P.asphalt, { at: [0, 0, 45.6] });
    b.sym((s) => {
      b.box(30, 0.09, 26, P.grass, { at: [s * 27.5, 0, 22.5] });
      // the gate: two marble piers with small spires, and a canopy
      b.box(2.6, 7, 2.6, white, { at: [s * 8.3, 0, 54] });
      b.box(3.1, 0.4, 3.1, shade, { at: [s * 8.3, 7, 54] });
      spireStages(b, { w: 2.4, h: 3.2, stages: 4, top: 0.42, smooth: true, plan: slimPlan(2.4) }, 0, 4, white, [s * 8.3, 7.4, 54]);
      crown(b, 0.5, white, [s * 8.3, 10.55, 54], gold, 8);
      b.lasting(() => {
        for (let i = 0; i < 4; i++) b.cone(0.85, 5.2, P.leafDark, { at: [s * 10.4, 0.2, 12 + i * 7], segs: 6 });
      });
    });
    b.box(14.4, 1.2, 1.6, white, { at: [0, 6.0, 54] });
    strokes(b, 9, 0.7, gold, [0, 6.25, 54.8], '+z', 16);

    // ---- terrace, in two levels, with long steps
    const terrace = (w: number, d: number, y0: number, y1: number, z: number) => {
      b.solid(() => {
        b.box(w, y1 - y0 - 0.25, d, shade, { at: [0, y0, z] });
        b.box(w + 0.4, 0.25, d + 0.4, white, { at: [0, y1 - 0.25, z] });
      });
      b.deck(w, d, y1, { at: [0, 0, z] });
    };
    terrace(58, 40, 0, TER, MZ);
    terrace(42, 37, TER, FL, MZ);
    b.solid(() => b.stairs(22, TER, 4, 11, white, { at: [0, 0, MZ + 22] }));
    b.stairs(14, FL - TER, 1.4, 5, white, { at: [0, TER, MZ + 19.2] });
    // balustrade of the terrace
    const rail = new Bag();
    const run = (x0: number, z0: number, x1: number, z1: number) => {
      const n = Math.max(2, Math.round(Math.hypot(x1 - x0, z1 - z0) / 6.5));
      rail.box(Math.min(x0, x1) - 0.12, Math.max(x0, x1) + 0.12, TER + 0.75, TER + 0.95, Math.min(z0, z1) - 0.12, Math.max(z0, z1) + 0.12);
      for (let i = 0; i <= n; i++) {
        const x = x0 + ((x1 - x0) * i) / n, z = z0 + ((z1 - z0) * i) / n;
        rail.box(x - 0.16, x + 0.16, TER, TER + 1.15, z - 0.16, z + 0.16);
      }
    };
    run(-28.6, MZ - 19.6, 28.6, MZ - 19.6);
    for (const s of [-1, 1]) {
      run(s * 28.6, MZ - 19.6, s * 28.6, MZ + 19.6);
      run(s * 11.4, MZ + 19.6, s * 28.6, MZ + 19.6);
    }
    rail.put(b, white);

    // ---- the body: a cross-shaped block of two storeys, porches in front and at the sides
    const plan: V2[] = fourfold([[17, 7], [14, 7], [14, 12.5], [7, 12.5], [7, 15.5]]).map(([x, z]): V2 => [x, z + MZ]);
    const A = new Bag(), B = new Bag();
    prism(A, grow(plan, 0.5), FL, FL + 0.6);
    prism(B, grow(plan, 0.3), FL + 0.6, FL + 0.95);
    prism(A, plan, FL + 0.95, EAVE, false, false);
    prism(B, grow(plan, 1.1), FL + H1 - 0.3, FL + H1, true);
    prism(A, grow(plan, 0.25), EAVE - 0.7, EAVE - 0.25, true);
    prism(B, grow(plan, 1.3), EAVE - 0.25, EAVE + 0.1, true);
    prism(A, grow(plan, 0.1), EAVE + 0.1, EAVE + 1.1);
    A.put(b, white);
    B.put(b, shade);
    for (const y of [FL + 0.95, FL + H1]) {
      const h = y > 5 ? H2 - 0.9 : H1 - 1.4, o = y > 5 ? 3.5 : 4.0;
      // faces of the arms
      for (const [f, dx, dz, w] of [['+x', 17, 0, 13.6], ['-x', -17, 0, 13.6], ['-z', 0, -15.5, 13.6]] as ['+x' | '-x' | '-z', number, number, number][]) archSlab(b, w, h, 1.9, o, white, dark, [dx, y, MZ + dz], f, { t: 0.35, n: 4 });
      // faces of the corner blocks
      b.sym((s) => {
        for (const t of [1, -1]) {
          archSlab(b, 3.6, h, 1.8, o, white, dark, [s * 14, y, MZ + t * 9.8], s > 0 ? '+x' : '-x', { t: 0.25 });
          archSlab(b, 4.4, h, 2.2, o, white, dark, [s * 10.5, y, MZ + t * 12.5], t > 0 ? '+z' : '-z', { t: 0.25 });
        }
      });
    }
    // the entrance porch, two storeys on columns
    const cols = new Bag(), caps = new Bag();
    const zf = MZ + 18.3;
    const column = (x: number, z: number, y0: number, y1: number) => {
      caps.box(x - 0.42, x + 0.42, y0, y0 + 0.5, z - 0.42, z + 0.42);
      cols.box(x - 0.24, x + 0.24, y0 + 0.5, y1 - 0.45, z - 0.24, z + 0.24);
      caps.box(x - 0.55, x + 0.55, y1 - 0.45, y1, z - 0.36, z + 0.36);
    };
    for (const x of [-6.4, -3.9, 3.9, 6.4]) {
      column(x, zf, FL, FL + H1 - 0.9);
      column(x, zf, FL + H1, EAVE - 1.0);
    }
    // columns of the side galleries
    for (const s of [-1, 1]) for (const z of [-6, 0, 6]) for (const y of [0, 1]) column(s * 18.4, MZ + z, y ? FL + H1 : FL, y ? EAVE - 0.6 : FL + H1 - 0.5);
    cols.put(b, white);
    caps.put(b, shade);
    b.box(14.4, 0.9, 3.6, white, { at: [0, FL + H1 - 0.9, MZ + 16.9] });
    b.box(15, 0.25, 4.4, shade, { at: [0, FL + H1 - 0.05, MZ + 16.9] });
    b.box(14.4, 1.0, 3.6, white, { at: [0, EAVE - 1.0, MZ + 16.9] });
    b.box(15.4, 0.3, 4.8, shade, { at: [0, EAVE, MZ + 16.9] });
    b.sym((s) => {
      b.box(2.4, 0.5, 14, white, { at: [s * 18, FL + H1 - 0.5, MZ] });
      b.box(2.8, 0.5, 14.6, shade, { at: [s * 18, EAVE - 0.6, MZ] });
    });
    archSlab(b, 13.6, H1 - 1.9, 3.0, 4.2, white, dark, [0, FL, MZ + 15.5], '+z', { t: 0.3, n: 3, shape: 'cusped' });
    archSlab(b, 13.6, H2 - 1.4, 3.0, 3.5, white, dark, [0, FL + H1 + 0.2, MZ + 15.5], '+z', { t: 0.3, n: 3, shape: 'cusped' });
    b.box(0.9, 1.4, 0.5, gold, { at: [0, EAVE + 0.3, MZ + 18.6] });

    // ---- the roofs: domes over the hall, spires over the shrine
    const ry = EAVE + 1.0;
    b.box(22, 1.6, 18, white, { at: [0, ry, MZ + 0.5] });
    b.box(22.8, 0.35, 18.8, shade, { at: [0, ry + 1.6, MZ + 0.5] });
    b.lathe([[4.3, 0], [4.3, 0.7], [4.7, 0.9], [4.75, 1.8], [4.1, 3.3], [2.7, 4.6], [1.0, 5.4], [0, 5.5]], white, { at: [0, ry + 1.9, MZ + 6], segs: 18 });
    crown(b, 0.95, white, [0, ry + 7.15, MZ + 6], gold, 8);
    clustered(b, 12.5, 16.4, white, [0, ry + 1.9, MZ - 4.8], { stages: 6, smooth: true, crown: white, finial: gold });
    templeFlag(b, 4, [0.8, ry + 19.0, MZ - 4.8], { r: 0.08 });
    b.sym((s) => {
      // the arms carry middling spires, the corners small ones
      b.box(5.8, 1.6, 6.6, white, { at: [s * 13.4, ry, MZ] });
      spireStages(b, { w: 5.4, h: 7.6, stages: 4, top: 0.42, smooth: true, plan: plainPlan(5.4) }, 0, 4, white, [s * 13.4, ry + 1.6, MZ]);
      crown(b, 1.0, white, [s * 13.4, ry + 9.15, MZ], gold, 8);
      for (const t of [1, -1]) {
        b.box(3.8, 1.2, 3.8, white, { at: [s * 11.2, ry, MZ + t * 9.6] });
        spireStages(b, { w: 3.5, h: 5.0, stages: 4, top: 0.42, smooth: true, plan: slimPlan(3.5) }, 0, 4, white, [s * 11.2, ry + 1.2, MZ + t * 9.6]);
        crown(b, 0.66, white, [s * 11.2, ry + 6.15, MZ + t * 9.6], gold, 6);
      }
      // little domes on the front porch
      b.cyl(1.35, 1.0, white, { at: [s * 5, EAVE + 0.3, MZ + 17], segs: 8 });
      b.lathe([[1.3, 0], [1.4, 0.5], [1.05, 1.2], [0.4, 1.7], [0, 1.8]], white, { at: [s * 5, EAVE + 1.3, MZ + 17], segs: 10 });
      crown(b, 0.34, white, [s * 5, EAVE + 2.95, MZ + 17], gold, 6);
    });
    b.box(6, 1.4, 3.4, white, { at: [0, EAVE + 0.3, MZ + 16] });
    spireStages(b, { w: 4.2, h: 5.4, stages: 4, top: 0.42, smooth: true, plan: plainPlan(4.2) }, 0, 4, white, [0, EAVE + 1.7, MZ + 14.6]);
    crown(b, 0.78, white, [0, EAVE + 7.05, MZ + 14.6], gold, 8);

    b.collider(34, 14, { at: [0, 0, MZ] });
    b.collider(28, 25, { at: [0, 0, MZ] });
    b.collider(13.6, 31, { at: [0, 0, MZ] });

    // ---- the musical fountain
    b.box(17, 0.5, 13, pale, { at: [-27, 0, 24] });
    b.box(16, 0.04, 12, tint(P.water, 0.04), { at: [-27, 0.5, 24], jitter: false });
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      b.loose(() => b.cone(0.16, 2.2 + (i % 3) * 0.7, tint(P.water, 0.24), { at: [-27 + Math.sin(a) * 5.4, 0.5, 24 + Math.cos(a) * 4], segs: 4 }));
    }
    b.loose(() => b.cone(0.4, 5.4, tint(P.water, 0.26), { at: [-27, 0.5, 24], segs: 6 }));

    // ---- the garden scenes: plain blocks beneath canopies
    for (const [x, z, w] of [[38.6, 4, 5], [38.6, -12, 6], [-38.6, -14, 6], [28, 26, 6]] as [number, number, number][]) {
      b.box(w, 0.6, w, P.rubble, { at: [x, 0, z] });
      b.lasting(() => {
        for (const [u, v, h] of [[-1.1, 0.3, 1.6], [0, -0.3, 1.9], [1.1, 0.4, 1.5]]) b.box(0.6, h, 0.5, pale, { at: [x + u, 0.6, z + v] });
      });
      const c = new Bag();
      for (const u of [-1, 1]) for (const v of [-1, 1]) c.box(x + u * w * 0.42 - 0.13, x + u * w * 0.42 + 0.13, 0.6, 3.6, z + v * w * 0.42 - 0.13, z + v * w * 0.42 + 0.13);
      c.put(b, white);
      b.pyramid(w, w, 1.2, mix(P.glazeTileGreen, P.leafDark, 0.4), { at: [x, 3.6, z], overhang: 0.4 });
    }
    // ---- shoe counters and a snack stall by the walk
    b.sym((s) => {
      b.box(7, 3, 3, pale, { at: [s * 14, 0, 34.6] });
      b.box(8, 0.25, 4.6, shade, { at: [s * 14, 3, 34.9] });
      b.box(6.2, 1.2, 0.1, dark, { at: [s * 14, 1.2, 36.15] });
      b.box(6.4, 0.7, 0.12, s > 0 ? P.saffron : P.neonBlue, { at: [s * 14, 3.25, 37.1] });
      strokes(b, 5.4, 0.5, white, [s * 14, 3.34, 37.17], '+z', 14);
      b.collider(7, 3, { at: [s * 14, 0, 34.6] });
    });

    // ---- the park: cars and coaches
    const paint = [P.shinkansenWhite, P.acpSilver, P.vendingRed, P.sikriRedDark, P.castIron];
    for (const i of [1, 3]) car(b, 'modern', paint[i], [-38 + i * 5.4, 0.07, 49.4], 0);
    for (let i = 0; i < 2; i++) {
      const x = 18 + i * 8;
      b.loose(() => {
        b.box(2.6, 2.9, 11, i ? P.shinkansenWhite : P.saffron, { at: [x, 0.5, 45] });
        b.box(2.66, 1.0, 10.4, P.windowDark, { at: [x, 1.9, 45], jitter: false });
        b.box(2.3, 1.4, 11.06, P.windowDark, { at: [x, 1.5, 45], jitter: false });
        b.box(2.2, 0.55, 9, P.castIron, { at: [x, 0.07, 45] });
      });
      b.collider(2.8, 11, { at: [x, 0, 45] });
    }
    const lines = new Bag();
    for (let i = 0; i < 7; i++) lines.box(-40.7 + i * 5.4 - 0.07, -40.7 + i * 5.4 + 0.07, 0.07, 0.085, 46.8, 52);
    lines.put(b, white, { jitter: false });
    for (const x of [-34, 34]) lamp(b, 'modern', [x, 0, 38.6], 0);

    // ---- night: coloured washes round the terrace, lit porches, bright jets
    const tints = [0xff5fb0, 0x6fa8ff, 0xb080ff, 0x6fe0c0];
    [[-22, MZ + 14], [22, MZ + 14], [-22, MZ - 2], [22, MZ - 2], [-22, MZ - 16], [22, MZ - 16], [0, MZ - 18.6]].forEach(([x, z], i) => b.light([x, TER + 0.02, z], 7, tints[i % 4]));
    b.light([-27, 0.56, 24], 9, 0x6fa8ff);
    b.light([-22, 0.1, 31], 5, 0xff5fb0);
    b.light([0, FL + 0.02, MZ + 17.6], 8, 0xfff0d8);
    for (const z of [6, 20, 33]) b.light([0, 0.1, z], 6.5, 0xffe6bc);
    const glow = new Bag();
    for (let i = 0; i < 7; i++) glow.box(-6 + i * 2 - 0.16, -6 + i * 2 + 0.16, FL + H1 - 1.0, FL + H1 - 0.92, MZ + 18.72, MZ + 18.78);
    for (const s of [-1, 1]) for (const z of [-4, 0, 4]) glow.box(s * 17.6 - 0.3, s * 17.6 + 0.3, FL + H1 - 0.62, FL + H1 - 0.52, MZ + z - 0.6, MZ + z + 0.6);
    glow.put(b, P.windowLit, { jitter: false });
    // coloured strips tucked under the cornice and along the foot of the wall
    const strip = [new Bag(), new Bag()];
    for (const s of [-1, 1]) {
      strip[0].box(s * 14.9 - 0.05, s * 14.9 + 0.05, EAVE - 0.36, EAVE - 0.27, MZ + 7.4, MZ + 12.6);
      strip[0].box(s * 14.9 - 0.05, s * 14.9 + 0.05, EAVE - 0.36, EAVE - 0.27, MZ - 12.6, MZ - 7.4);
      strip[0].box(Math.min(s * 8, s * 14), Math.max(s * 8, s * 14), EAVE - 0.36, EAVE - 0.27, MZ + 13.35, MZ + 13.45);
      strip[1].box(Math.min(s * 8, s * 14), Math.max(s * 8, s * 14), FL + H1 - 0.4, FL + H1 - 0.31, MZ + 13.25, MZ + 13.35);
      strip[1].box(s * 28.9 - 0.04, s * 28.9 + 0.04, 0.9, 1.0, MZ - 19, MZ + 19);
      strip[1].box(Math.min(s * 12, s * 28.8), Math.max(s * 12, s * 28.8), 0.9, 1.0, MZ + 20.0, MZ + 20.08);
    }
    strip[0].put(b, P.neonBlue, { jitter: false });
    strip[1].put(b, P.neonRed, { jitter: false });
  },
};
