import { P, datePalm, donkey, mix, tint, waterJars, type BuildingDef, type Vec3 } from '@ah/kit';
import { DARK, EARTH, blockStatue, boxes, jars, mat, mudWall, panes, posts, torch, yard, type Bx, type Pane } from './shared';

/* From the street back: a low wall and gate, a colonnaded court, the porch, the hall between two archive rooms, the apse. */
const X = 18.6; // half the width of the court
const ZS = 20.6; // the street wall
const HF = -1.0; // front wall of the hall
const HB = -16.0; // its back wall, from which the apse projects
const HW = 7.6; // half the width of the hall
const PL = 0.9; // the platform
const HH = 7.0; // height of the hall
const RH = 4.6; // height of the archive rooms
const PZ = 3.2; // line of the porch columns

export const councilHouse: BuildingDef = {
  id: 'council-house',
  name: 'Council house',
  style: 'Roman provincial, in the Greek manner',
  date: 'c. AD 150',
  summary:
    'Under Rome the capital of each nome is a “mother city”, a metropolis, run by its Greek-speaking propertied class. Their magistrates meet here; in 200 to 202 the emperor Septimius Severus gives such towns a formal council, a boule, whose members must make good any shortfall in the taxes from their own pockets. ' +
    'The building speaks Greek too: a temple front with a pediment, a hall with stepped benches, statues of benefactors in a colonnaded court. Look closely and the columns and mouldings are plaster over soft limestone and brick, and behind the gable the roofs are as flat as any in Egypt. ' +
    'Council houses are named in papyri, and minutes of the meetings survive, but almost none has been dug in Egypt, so this one is a reconstruction from the general type.',
  materials: ['plastered mud brick and fired brick', 'plastered limestone for columns and front', 'flat roofs of palm logs and mud', 'papyrus, by the thousand'],
  lookFor: [
    { label: 'Corinthian columns', note: 'Four columns with leafy capitals, simplified here to a bell. They carry a Greek front, not an Egyptian one: no lean, no roll, no hollow cornice.', at: [-3.9, 5.9, PZ + 0.5] },
    { label: 'Pediment', note: 'The low triangular gable belongs to Greek and Roman public buildings, and was new on an ordinary street in Upper Egypt.', at: [0, 8.6, PZ + 0.9] },
    { label: 'Stepped benches', note: 'Councillors sit on three sides of the hall and the president (prytanis) in the apse at the end. Fixed benches like these are known from council houses all round the Greek world.', at: [-5.2, 2.4, -7.6] },
    { label: 'Archive rooms', note: 'Tax lists, leases and minutes on papyrus rolls lie on shelves to either side. Copies on rubbish heaps, above all at Oxyrhynchus, are our main source for this whole world.', at: [11.4, 3.6, -7.6] },
    { label: 'Statue bases', note: 'Towns honoured emperors, governors and generous citizens with statues. Bases with their inscriptions often outlast the figures.', at: [6.4, 2.6, 9.0] },
  ],
  modelledOn:
    'No single building. The council houses of Oxyrhynchus and Hermopolis are known from papyri; the plan follows the small roofed council halls of the Greek-speaking provinces, and the Corinthian order is of the kind used in Roman times at Hermopolis and Antinoopolis; the plaster over it is an assumption',
  influences: ['greek-town'],
  revisions: [
    { year: 650, note: 'By 650 the councils have long lost their power and the statues are gone. After the Arab conquest of 639 to 642 a pagarch, often a landowner of the old Christian families, collects the taxes here for the governor at Fustat, and sheds for grain and animals fill the court.' },
  ],
  build(b) {
    const late = b.since(650), cut = b.cutaway;
    const lime = b.pick([P.limewashNile, tint(P.limewashNile, -0.02), mix(P.limewashNile, P.thebanLimestone, 0.3)]);
    const stone = tint(P.thebanLimestone, 0.03), mud = P.mudPlasterNile, red = P.reliefRed;
    yard(b, -X, X, HB - 4.4, ZS, EARTH);

    // ---- the platform and steps
    b.box(HW * 2 + 1.2, PL, PZ + 1.0 - HB, stone, { at: [0, 0, (PZ + 1.0 + HB) / 2], jitter: false });
    b.stairs(10.6, PL, 1.8, 5, stone, { at: [0, 0, PZ + 1.9] });
    b.deck(HW * 2 + 1.2, PZ + 1.0 - HB, PL, { at: [0, 0, (PZ + 1.0 + HB) / 2] });

    // ---- the hall: walls with a doorway, windows high up, an apse at the back. No roof when studied
    const t = 0.7, y0 = PL, wx = HW - t / 2;
    b.sym((s) => {
      b.box(t, HH, HF - HB, lime, { at: [s * wx, y0, (HF + HB) / 2], jitter: false });
      b.collider(t, HF - HB, { at: [s * wx, 0, (HF + HB) / 2] });
      b.box(HW - 1.1, HH, t, lime, { at: [s * (HW + 1.1) / 2, y0, HF - t / 2], jitter: false });
      b.collider(HW - 1.1, t, { at: [s * (HW + 1.1) / 2, 0, HF - t / 2] });
      b.box(HW - 3.0, HH, t, lime, { at: [s * (HW + 3.0) / 2, y0, HB + t / 2], jitter: false });
    });
    b.box(2.2, HH - 3.7, t, lime, { at: [0, y0 + 3.7, HF - t / 2], jitter: false });
    b.box(6.0, HH - 5.4, t, lime, { at: [0, y0 + 5.4, HB + t / 2], jitter: false });
    // the apse: a half drum, with half a dome
    const RA = 3.3;
    b.lathe([[RA, 0], [RA, y0 + 5.0]], lime, { at: [0, 0, HB + 0.1], segs: 10, start: Math.PI / 2, sweep: Math.PI, jitter: false });
    b.lathe([[RA - 0.5, y0], [RA - 0.5, y0 + 5.0]], tint(red, 0.12), { at: [0, 0, HB + 0.1], segs: 10, start: Math.PI / 2, sweep: Math.PI, jitter: false });
    b.lathe([[RA + 0.2, 0], [RA + 0.1, 0.35], [2.4, 1.6], [1.3, 2.2], [0, 2.4]], mud, { at: [0, y0 + 5.0, HB + 0.1], segs: 10, start: Math.PI / 2, sweep: Math.PI, jitter: false });
    b.collider(RA * 2, RA, { at: [0, 0, HB - RA / 2] });

    // the benches in three steps along the sides and the back, and the presidents' seat
    const bench: Bx[] = [];
    for (let i = 0; i < 3; i++) {
      const h = 0.42 * (3 - i), d = 0.75;
      for (const s of [-1, 1]) {
        bench.push([s * (HW - t - d * (i + 0.5)), y0, -8.6, d, h, 11.2]);
        bench.push([s * 4.6, y0, HB + t + d * (i + 0.5), (HW - t - d * i - 3.0) * 0.9, h, d]);
      }
    }
    boxes(b, bench, stone);
    boxes(b, [[0, y0, HB + 0.2, 5.2, 0.45, 2.6], [0, y0 + 0.45, HB - 1.7, 3.6, 0.5, 0.8]], stone);
    b.box(HW * 2 - t * 2, 0.05, HF - HB - t * 2, tint(stone, -0.06), { at: [0, y0, (HF + HB) / 2], jitter: false });
    b.loose(() => boxes(b, [[0, y0, -10.2, 1.8, 0.75, 0.8]], P.cedarMast));
    b.loose(() => boxes(b, [[-0.4, y0 + 0.75, -10.2, 0.5, 0.12, 0.3], [0.4, y0 + 0.75, -10.1, 0.4, 0.1, 0.3]], P.linenSail));
    const roofY = y0 + HH;
    if (!cut) {
      b.mudRoof(HW * 2 - 0.1, HF - HB - 0.1, mud, { at: [0, roofY + 0.3, (HF + HB) / 2], only: [], parapet: 0.5, jitter: false });
      jars(b, [[-4.6, roofY + 0.52, -13.8], [-3.8, roofY + 0.52, -14.2]], { r: 0.25, h: 0.7 });
      mat(b, [3, roofY + 0.52, -6], 2.4, 3.4, P.reedMat);
    }
    // cornice round the hall, windows, doors
    b.sym((s) => b.box(0.35, 0.3, HF - HB + 0.4, stone, { at: [s * (HW + 0.05), roofY, (HF + HB) / 2], jitter: false }));
    b.box(HW * 2 + 0.6, 0.3, 0.9, stone, { at: [0, roofY, HB + 0.25], jitter: false });
    b.box(HW * 2 + 0.6, 0.3, 0.9, stone, { at: [0, roofY, HF - 0.25], jitter: false });
    const win: Pane[] = [];
    for (const z of [-13.6, -10.4, -7.2, -4.0]) for (const s of [-1, 1] as const) win.push({ x: s * HW, y: y0 + 4.9, z, w: 1.1, h: 1.3, f: s > 0 ? '+x' : '-x' });
    for (const x of [-5.2, 5.2]) win.push({ x, y: y0 + 4.9, z: HB, w: 1.1, h: 1.3, f: '-z' });
    panes(b, win.map((p) => ({ ...p, y: p.y - 0.15, w: p.w + 0.36, h: p.h + 0.3 })), stone, { out: 0.03 });
    panes(b, win, DARK, { out: 0.06 });
    // the front wall behind the columns: a tall door and a coloured dado
    b.sym((s) => {
      panes(b, [{ x: s * 4.3, y: y0, z: HF, w: 6.0, h: 1.5, f: '+z' }], red, { out: 0.03 });
      b.box(0.35, 3.9, 0.2, stone, { at: [s * 1.25, y0, HF + 0.05], jitter: false });
      b.box(1.05, 3.6, 0.12, P.cedarMast, { at: [s * 1.45, y0, HF - 1.1], rotY: Math.PI / 2 + s * 0.25, jitter: false });
    });
    b.box(3.4, 0.45, 0.45, stone, { at: [0, y0 + 3.9, HF + 0.12], jitter: false });

    // ---- the porch: four Corinthian columns, a plain beam, the pediment
    const CH = 5.9, col = tint(stone, 0.03);
    for (const x of [-5.7, -1.95, 1.95, 5.7]) {
      b.column(0.4, CH, col, { at: [x, y0, PZ], order: 'corinthian', segs: 12 });
      // leaves of the capital, as two rings of points
      b.cone(0.62, 0.34, mix(col, P.reliefYellow, 0.18), { at: [x, y0 + CH * 0.885, PZ], segs: 8, jitter: false, rot: [Math.PI, 0, 0] });
      b.collider(0.9, 0.9, { at: [x, 0, PZ] });
    }
    const PW = 13.0, zc = (PZ + HF) / 2, pd = PZ - HF + 0.9;
    b.box(PW, 0.9, pd, lime, { at: [0, y0 + CH, zc + 0.2], jitter: false });
    b.box(PW + 0.12, 0.18, pd + 0.12, red, { at: [0, y0 + CH + 0.42, zc + 0.2], jitter: false });
    b.box(PW + 0.9, 0.26, pd + 0.7, stone, { at: [0, y0 + CH + 0.9, zc + 0.3], jitter: false });
    b.gable(PW + 0.3, pd + 0.1, 1.75, tint(mud, 0.04), { at: [0, y0 + CH + 1.16, zc + 0.3], ridge: 'z', overhang: 0.3, thick: 0.18, wall: lime, jitter: false });
    b.panel(1.0, 1.0, P.reliefYellow, { at: [0, y0 + CH + 1.4, zc + pd / 2 + 0.36], shape: 'circle', depth: 0.05 });

    // ---- the archive rooms: lower, flat-roofed, with shelves of rolls inside
    b.sym((s) => {
      const a0 = HW, a1 = 15.6, z0 = -14.4, z1 = -2.4, xc = s * (a0 + a1) / 2;
      if (cut && s > 0) {
        boxes(b, [[s * (a1 - 0.3), 0, (z0 + z1) / 2, 0.6, RH + 0.4, z1 - z0], [xc, 0, z0 + 0.3, a1 - a0, RH + 0.4, 0.6], [xc, 0, z1 - 0.3, a1 - a0, RH + 0.4, 0.6]], lime);
        b.box(a1 - a0 - 0.6, 0.06, z1 - z0 - 1, tint(mud, 0.03), { at: [xc, 0, (z0 + z1) / 2], jitter: false });
        const sh: Bx[] = [], rolls: Bx[] = [];
        for (const y of [0.4, 1.2, 2.0, 2.8]) {
          sh.push([s * (a1 - 0.9), y, (z0 + z1) / 2, 0.6, 0.06, 10], [s * (a0 + 0.35), y, (z0 + z1) / 2, 0.6, 0.06, 10], [xc, y, z0 + 0.9, 5.4, 0.06, 0.6]);
          for (let i = 0; i < 9; i++) if ((i * 7 + y * 10) % 4 > 0.5) rolls.push([s * (a1 - 0.9), y + 0.06, z0 + 1.9 + i * 1.05, 0.5, 0.36, 0.8], [s * (a0 + 0.35), y + 0.06, z0 + 1.9 + i * 1.05, 0.5, 0.3, 0.75]);
          for (let i = 0; i < 4; i++) rolls.push([xc - 2 + i * 1.3, y + 0.06, z0 + 0.9, 0.95, 0.34, 0.5]);
        }
        b.loose(() => boxes(b, sh, P.cedarMast));
        b.loose(() => boxes(b, rolls, tint(P.linenSail, -0.03)));
        b.loose(() => boxes(b, [[xc, 0, -7, 1.0, 0.7, 2.2]], P.cedarMast));
      } else {
        b.box(a1 - a0, RH, z1 - z0, lime, { at: [xc, 0, (z0 + z1) / 2], jitter: false });
        b.mudRoof(a1 - a0 - 0.1, z1 - z0 - 0.1, mud, { at: [xc, RH, (z0 + z1) / 2], only: [], parapet: 0.35, jitter: false });
        jars(b, [[xc + 1, RH + 0.22, -12.8], [xc + 1.8, RH + 0.22, -12.6]], { r: 0.22, h: 0.65 });
      }
      b.collider(a1 - a0, z1 - z0, { at: [xc, 0, (z0 + z1) / 2] });
      panes(b, [{ x: xc, y: 0, z: z1, w: 1.5, h: 2.6, f: '+z' }], stone, { out: 0.03 });
      panes(b, [{ x: xc, y: 0, z: z1, w: 1.05, h: 2.35, f: '+z' }], P.cedarMast, { out: 0.07 });
      const f = s > 0 ? '+x' as const : '-x' as const;
      panes(b, [-12, -8.4, -4.8].map((z) => ({ x: s * a1, y: 3.1, z, w: 0.8, h: 0.6, f })), DARK);
      panes(b, [{ x: xc, y: 3.1, z: z0, w: 0.8, h: 0.6, f: '-z' }], DARK);
      panes(b, [{ x: xc, y: 0, z: z1, w: a1 - a0, h: 0.9, f: '+z' }], red, { out: 0.02 });
    });

    // ---- the court: walks behind columns on two sides, a street wall with a gate
    b.sym((s) => {
      const zs = [1.2, 4.4, 7.6, 10.8, 14.0, 17.2];
      for (const z of zs) { b.column(0.25, 3.3, col, { at: [s * 14.6, 0.2, z], segs: 8 }); }
      b.collider(0.6, 17, { at: [s * 14.6, 0, 9.2] });
      b.box(4.4, 0.2, 21.6, stone, { at: [s * 16.4, 0, 9.4], jitter: false });
      b.box(0.5, 0.45, 20.4, lime, { at: [s * 14.6, 3.5, 9.6], jitter: false });
      b.mudRoof(4.3, 20.4, mud, { at: [s * 16.5, 3.95, 9.6], only: [s > 0 ? '-x' : '+x'], spacing: 1.7, parapet: 0.25, jitter: false });
      mudWall(b, s * X, HF + 0.2, s * X, ZS, 4.6, 0.7, lime, 0.04);
      b.batterWall(0.7, 4.0, 3.4, lime, { at: [s * 17, 0, HF - 1.4], batter: 0, jitter: false });
      mudWall(b, s * 2.3, ZS, s * X, ZS, 2.5, 0.7, lime, 0.05);
      b.box(1.1, 3.6, 1.2, lime, { at: [s * 2.3, 0, ZS], jitter: false });
      b.box(1.4, 0.24, 1.5, stone, { at: [s * 2.3, 3.6, ZS], jitter: false });
    });
    yard(b, -13.8, 13.8, 5.2, ZS - 0.6, tint(stone, -0.05), 0.07);

    // back yard: a wall, a palm, the water stand
    mudWall(b, -15.4, HB - 4.4, 15.4, HB - 4.4, 2.3, 0.6, mud);
    b.sym((s) => mudWall(b, s * 15.4, HB - 4.4, s * 15.4, -14.4, 2.3, 0.6, mud));
    datePalm(b, 8, [-9.6, 0, -18.4], { seed: 8 });
    waterJars(b, [9.2, 0, -17.4], 0, { kind: 'zir', n: 2, roof: false });
    torch(b, [-3.4, 0, 18.4]);
    torch(b, [3.4, 0, 18.4]);
    torch(b, [-2.6, PL, HF + 0.8], 1.6);

    // ================ what stands in the court: statues, or the sheds of the tax office
    if (!late) {
      for (const [x, z, h, c] of [[-6.4, 9, 2.1, P.marble], [6.4, 9, 2.1, P.bronze], [-6.4, 14.4, 1.9, P.thebanLimestone], [6.4, 14.4, 1.9, P.marble]] as const) {
        blockStatue(b, [x, 0.07, z], h, c, stone);
        b.collider(1.1, 1.1, { at: [x, 0, z] });
      }
      boxes(b, [[-10.6, 0.07, 11.6, 0.9, 0.45, 3.6], [10.6, 0.07, 11.6, 0.9, 0.45, 3.6]], stone);
    } else {
      for (const [x, z] of [[-6.4, 9], [6.4, 14.4]]) boxes(b, [[x, 0.07, z, 1.0, 0.8, 1.0]], tint(stone, -0.05));
      // a mud-brick granary and an open cattle shed against the walks
      b.batterWall(6.2, 2.7, 9.0, mud, { at: [-10.3, 0.05, 13.6], batter: 0.03, jitter: false });
      b.mudRoof(6.0, 8.8, mud, { at: [-10.3, 2.75, 13.6], only: ['+z'], parapet: 0.3, spacing: 1.2, jitter: false });
      b.collider(6.2, 9, { at: [-10.3, 0, 13.6] });
      panes(b, [{ x: -7.2, y: 0.05, z: 11.6, w: 1.0, h: 1.8, f: '+x' }, { x: -7.2, y: 0.05, z: 15.6, w: 1.0, h: 1.8, f: '+x' }], P.cedarMast, { out: 0.05 });
      posts(b, [7.4, 12.6].flatMap((x) => [6.6, 9.4, 12.2].map((z) => ({ at: [x, 0, z] as Vec3, r: 0.1, h: 2.3 }))), P.palmLog, 5);
      b.box(6.0, 0.16, 6.6, P.reedMat, { at: [10, 2.3, 9.4], jitter: false });
      donkey(b, [9.0, 0.07, 8.4], 0.4);
      donkey(b, [10.8, 0.07, 10.4], -0.3, { panniers: true });
      jars(b, [[-3.4, 0.07, 9.6], [-2.6, 0.07, 9.8], [-3.2, 0.07, 10.6], [-2.2, 0.07, 10.6], [3.4, 0.07, 16], [4.2, 0.07, 16.4]], { r: 0.3, h: 0.95 });
      for (let i = 0; i < 6; i++) b.blob(0.36, tint(P.linenSail, -0.1), { at: [1.8 + (i % 3) * 0.75, 0.35, 10 + Math.floor(i / 3) * 0.75], detail: 0, jitter: false });
      mat(b, [2.6, 0.07, 12.8], 2.4, 1.6, P.reedMat);
    }
  },
};
