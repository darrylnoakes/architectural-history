import { P, datePalm, donkey, mix, sycamoreFig, tint, waterJars, type BuildingDef, type Builder, type Vec3 } from '@ah/kit';
import { Tri, cellRow, hash, well } from './shared';

/** A house of the rule: a row of vaulted cells, every one the same, opening on a shared yard. */
function longHouse(b: Builder, x: number, z: number, faceRight: boolean, colour: number): void {
  const s = faceRight ? -1 : 1;
  cellRow(b, x, z, faceRight ? 1 : -1, 8, { w: 2.85, len: 6, walls: 2.1, h: 1.35, vault: tint(colour, -0.03) });
  // a bench of brick along the front
  b.box(0.45, 0.42, 22, tint(P.mudPlasterNile, -0.04), { at: [x - s * 3.45, 0, z], jitter: false });
}

/** A plain hall: leaning walls, small high windows, a flat roof of palm logs. */
function hall(b: Builder, w: number, h: number, d: number, at: Vec3, door: { w: number; h: number }, wall: number): void {
  b.batterWall(w, h, d, wall, { at, batter: 0.03, door: { ...door, color: P.palmLog, frame: tint(wall, 0.07), cavetto: false, reveal: 0.3 }, jitter: false });
  const y = h - 1.15, n = Math.round(d / 3.2), off = 0.03 * y;
  for (const s of [1, -1]) for (let i = 0; i < n; i++) b.panel(0.5, 0.65, tint(wall, -0.42), { at: [at[0] + s * (w / 2 - off), at[1] + y, at[2] - d / 2 + ((i + 0.5) * d) / n], facing: s > 0 ? '+x' : '-x', depth: 0.02 });
  b.mudRoof(w - 0.06 * h, d - 0.06 * h, wall, { at: [at[0], at[1] + h, at[2]], parapet: 0.45, only: ['+x', '-x'], spacing: 0.95 });
}

export const ruleMonastery: BuildingDef = {
  id: 'rule-monastery',
  name: 'A village of monks',
  style: 'Late Roman Egyptian vernacular',
  date: 'c. AD 330',
  summary:
    'About 323 Pachomius, a former conscript soldier, gathered Christian monks at Tabennesi on this bend of the Nile to live, work and pray together under a rule. Pbow, a few kilometres off, followed and became the head of a whole family of monasteries. ' +
    'To the eye theirs was a village of plain mud brick: one wall, one gate, and houses of identical cells, each house under its own master. ' +
    'What sets it apart is what is shared: one hall for prayer, one table, one bakery. Monks wove mats and baskets, farmed and sold their work. The plan shown here is put together from the written rule, not from an excavated monastery.',
  materials: ['sun-dried mud brick', 'mud plaster', 'palm logs, reed and mats', 'stone only at the well'],
  modelledOn:
    'No surviving building. The rule, translated into Latin by Jerome in 404, and the Lives of Pachomius name the wall, the gatehouse, a guest house, the houses, the assembly hall, the refectory, the kitchen, the bakery and the garden. ' +
    'At Faw Qibli (Pbow) excavators traced churches from the fourth century on; the houses found there are poorly recorded. The vaulted cells follow later Egyptian monasteries.',
  lookFor: [
    { label: 'One wall, one gate', note: 'A plain wall as high as two men. A gatekeeper decided who came in, and the rule tells monks not to go out without leave.', at: [0, 4.7, 31.2] },
    { label: 'Rows of cells', note: 'Four houses, each of eight small vaulted rooms that open on the common yard. The texts speak of houses of twenty to forty monks grouped by craft; the model is smaller.', at: [-14.4, 3.7, -10] },
    { label: 'Assembly hall', note: 'The place of common prayer, the synaxis. Early on it was a large plain room; only its place, its size and its door mark it out.', at: [-4.5, 5.9, -11.2] },
    { label: 'Bakery', note: 'Two domed ovens. Bread was baked in quantity a few times a year, dried, and soaked in water before eating.', at: [9.3, 1.9, -3.2] },
    { label: 'Mat and basket shed', note: 'Rushes and palm leaf were soaked and plaited here. The work fed the monks, was sold by boat as far as Alexandria, and left the mind free for reciting scripture.', at: [-6.4, 2.9, 1.6] },
  ],
  influences: ['monks-abroad'],
  build(b) {
    const wall = P.mudPlasterNile, brick = P.mudBrickEgypt;
    // ---- the wall
    const X = 21.2, Z = 30.9, h = 3.7, t = 1;
    b.sym((s) => {
      b.batterWall(t, h, Z * 2, wall, { at: [s * X, 0, 0], batter: { front: 0, back: 0, side: 0.05 }, jitter: false });
      b.batterWall(X - 1.6, h, t, wall, { at: [s * (X + 2.6) / 2, 0, Z], batter: { front: 0.05, back: 0.05, side: 0 }, jitter: false });
      b.collider(t, Z * 2, { at: [s * X, 0, 0] });
      b.collider(X - 1.6, t, { at: [s * (X + 2.6) / 2, 0, Z] });
    });
    b.batterWall(X * 2 + t, h, t, wall, { at: [0, 0, -Z], batter: { front: 0.05, back: 0.05, side: 0 }, jitter: false });
    b.collider(X * 2 + t, t, { at: [0, 0, -Z] });
    // the gatehouse, with the gatekeeper's room over the passage
    b.batterWall(6.4, 5.2, 3.6, tint(wall, 0.02), { at: [0, 0, Z - 1.3], batter: 0.03, door: { w: 1.8, h: 2.6, through: true, frame: P.palmLog, cavetto: false }, jitter: false });
    b.mudRoof(6.1, 3.3, wall, { at: [0, 5.2, Z - 1.3], parapet: 0.4, spacing: 0.9 });
    for (const x of [-1.6, 1.6]) b.panel(0.45, 0.6, tint(wall, -0.42), { at: [x, 3.7, Z + 0.39], depth: 0.02 });
    b.sym((s) => b.box(1.9, 0.45, 0.6, wall, { at: [s * 2.1, 0, Z + 0.72], jitter: false }));

    // ---- four houses, all alike
    for (const [x, z, r] of [[-17.3, -17.5, true], [-17.3, 8, true], [17.3, -17.5, false], [17.3, 8, false]] as const) {
      longHouse(b, x, z, r, brick);
      b.collider(6, 23, { at: [x, 0, z] });
    }

    // ---- the assembly hall and the refectory, side by side at the back
    hall(b, 9.6, 5.4, 17, [-4.6, 0, -20], { w: 1.5, h: 2.5 }, tint(wall, 0.05));
    b.collider(9.6, 17, { at: [-4.6, 0, -20] });
    hall(b, 7.4, 4, 13.5, [6.2, 0, -21.6], { w: 1.2, h: 2.1 }, wall);
    b.collider(7.4, 13.5, { at: [6.2, 0, -21.6] });

    // ---- kitchen and bakery: a low room, two ovens, fuel and jars
    b.batterWall(5.4, 2.9, 5, wall, { at: [5.4, 0, -8.4], batter: 0.03, door: { w: 0.95, h: 1.85, color: P.palmLog, frame: false, cavetto: false, reveal: 0.25 }, jitter: false });
    b.mudRoof(5.2, 4.8, wall, { at: [5.4, 2.9, -8.4], parapet: 0.3, spacing: 0.9 });
    b.collider(5.4, 5, { at: [5.4, 0, -8.4] });
    for (const x of [9.3, 11.9]) {
      b.lathe([[1.15, 0], [1.12, 0.7], [0.85, 1.3], [0.42, 1.68], [0.16, 1.75]], tint(brick, -0.05), { at: [x, 0, -4.4], segs: 10, jitter: false });
      b.panel(0.6, 0.55, x < 10 ? P.windowLit : tint(brick, -0.5), { at: [x, 0.2, -3.3], shape: 'round', depth: 0.06 });
      b.collider(2.2, 2.2, { at: [x, 0, -4.4] });
    }
    b.light([9.3, 0, -2.6], 3.2, 0xff9440);
    b.loose(() => b.blob(0.9, P.reedMat, { at: [12, 0.4, -8.2], stretch: [1.2, 0.8, 1.6], detail: 0, jitter: false }));
    b.loose(() => b.blob(0.7, P.palmLog, { at: [12.2, 0.3, -10.4], stretch: [1.2, 0.8, 1.2], detail: 0, jitter: false }));
    waterJars(b, [2, 0, -11.2], 0, { kind: 'zir', n: 3 });

    // ---- the workshop: an open shed of posts under reed, with mats, a loom frame and stacked baskets
    b.box(8.4, 2.5, 0.35, wall, { at: [-6.4, 0, -4.3], jitter: false });
    for (const x of [-10.3, -6.4, -2.5]) b.cyl(0.1, 2.5, P.palmLog, { at: [x, 0, 1], segs: 5, jitter: false });
    b.box(8.8, 0.18, 6, P.reedMat, { at: [-6.4, 2.5, -1.6], rot: [0.035, 0, 0], jitter: false });
    b.loose(() => {
      for (const [x, z, c] of [[-9, 2.6, P.reedMat], [-6.6, 3, tint(P.reedMat, 0.07)], [-4, 2.5, P.rushMat]] as const) b.box(1.5, 0.05, 2.3, c, { at: [x, 0, z], rotY: hash(x, z) * 0.4 - 0.2, jitter: false });
    });
    b.loose(() => {
      for (let i = 0; i < 5; i++) b.cyl(0.3, 0.42, tint(P.reedMat, (i % 3) * 0.04 - 0.05), { at: [-9.6 + (i % 3) * 0.75, i > 2 ? 0.42 : 0, -3.2], rTop: 0.38, segs: 7, jitter: false });
    });
    b.collider(8.4, 0.5, { at: [-6.4, 0, -4.3] });

    // ---- the vegetable garden: small beds between mud ridges, watered from the well
    const G = new Tri(), E = new Tri(), K = new Tri();
    for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) {
      const x = -9.4 + i * 2, z = 9 + j * 2;
      E.box(x - 0.98, x + 0.98, 0, 0.12, z - 0.98, z + 0.98);
      const B = (i * 2 + j) % 3 ? G : K;
      for (const u of [-0.42, 0.42]) B.box(x - 0.75, x + 0.75, 0.12, 0.34, z + u - 0.24, z + u + 0.24);
    }
    E.put(b, P.nileMud);
    b.lasting(() => G.put(b, P.berseemGreen));
    b.lasting(() => K.put(b, mix(P.leaf, P.papyrusGreen, 0.5)));
    well(b, [4.4, 0, 13]);
    b.collider(2.2, 2.2, { at: [4.4, 0, 13] });
    b.box(4.2, 0.14, 0.5, tint(wall, -0.06), { at: [1.4, 0, 13], jitter: false });

    // ---- the guest house just inside the gate, apart from the brothers' houses, and a tethered donkey
    b.batterWall(9.5, 3, 5, tint(wall, 0.04), { at: [-14.4, 0, 26.2], batter: 0.03, rotY: Math.PI, door: { w: 1, h: 1.95, x: -2, color: P.palmLog, frame: false, cavetto: false, reveal: 0.25 }, jitter: false });
    b.mudRoof(9.3, 4.8, wall, { at: [-14.4, 3, 26.2], parapet: 0.4, spacing: 0.9 });
    b.collider(9.5, 5, { at: [-14.4, 0, 26.2] });
    donkey(b, [9.6, 0, 26.6], -1.9, { panniers: true });
    b.box(1.8, 0.4, 0.7, wall, { at: [12, 0, 27.6], jitter: false });

    // ---- a trodden way from the gate to the hall, and shade
    b.box(2, 0.04, 40, tint(P.desertSand, 0.05), { at: [0.6, 0, 8], jitter: false });
    datePalm(b, 8, [8, 0, 5.4]);
    datePalm(b, 6.6, [10.4, 0, 7.6]);
    datePalm(b, 7.4, [9.6, 0, 19]);
    datePalm(b, 6, [-9.6, 0, 21.6]);
    sycamoreFig(b, 5.6, [6.8, 0, 22.6]);
    b.loose(() => b.box(0.22, 0.22, 0.22, P.windowLit, { at: [-3, 2.7, -11.35], jitter: false }));
    b.light([-3.4, 0, -10.6], 2.4, 0xffa850);
  },
};
