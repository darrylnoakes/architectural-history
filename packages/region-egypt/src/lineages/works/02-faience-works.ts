import { P, datePalm, donkey, mix, shaduf, tint, type BuildingDef } from '@ah/kit';
import { Bag, DARK, EMBER, STILL, bars, boxes, grid, ground, heap, matShelter, mudBlock, mudTone, panes, pots, ring, smoke, wellHead, yard, type Bx, type P2, type V } from './shared';

/*
 * A walled yard, 33 x 32, its gate in the front wall left of the middle. Rooms along the back left, the
 * log shed down the left-hand side, two glass furnaces at the back right with a small pot kiln in front
 * of them. The Roman potters of the revision keep walls, rooms, shed, well and the pot kiln.
 */
const K1: P2 = [5.2, -9.2], K2: P2 = [10.8, -9.2], K3: P2 = [13.0, -3.2];

export const faienceWorks: BuildingDef = {
  id: 'faience-works',
  name: 'Glaze and glass workshop',
  style: 'New Kingdom temple or palace industry',
  date: 'c. 1370 BC',
  summary:
    'Beads, amulets, cups and wall tiles in bright blue, made of crushed quartz with a glaze coloured by copper. The Egyptians called the stuff “dazzling”; it is known today as faience. ' +
    'Glass was newer and far more costly, and few places could make it from raw sand. Such a workshop belonged to a temple or the palace, which owned the fuel, the skill and the customers. ' +
    'The evidence that Egyptians made glass from raw materials comes from Amarna, 250 km down river, and from the Delta a century later; what stood in this town is not known, though the temple across the river at Nubt owned one of the largest faience objects ever found.',
  materials: ['mud brick', 'palm logs', 'crushed quartz, lime and plant ash', 'copper and cobalt for colour'],
  modelledOn:
    'After workshop O45.1 at Amarna (about 1350 BC), dug by Paul Nicholson from 1993, where two kilns about 2 m across and a smaller pottery kiln stood close together. The staff on trestles recalls the great blue sceptre of Amenhotep II from Nubt, found in pieces by Flinders Petrie in 1894 and 1895 and now in the Victoria and Albert Museum. Yard, shed and rooms are generic.',
  revisions: [
    { year: 150, note: 'The blue glaze went out of the yard with the temple’s wealth. For a thousand years and more it has been a plain potter’s yard, though the plot is shown as a glaze works until now. Under Rome the common trade of the valley is wine jars: slim, brown and pitched inside. They are fired in a tall kiln, with the fire below a pierced floor and the pots above it.' },
  ],
  lookFor: [
    { label: 'Glass furnaces', note: 'Thick little domes of brick. Tests with a copy of one, burning wood, reached over 1,100 degrees and turned local sand into glass. That the old furnaces did the same is likely, not proved.', at: [K1[0], 2.4, K1[1] + 0.7] },
    { label: 'Tiles laid out in rows', note: 'The paste is pale when it is shaped and turns blue only in the fire. The white ones are still unfired.', at: [2.4, 0.45, 0.4] },
    { label: 'Glass ingots', note: 'Round cakes of dark blue glass, sent out to be melted again. A ship wrecked off Turkey about 1300 BC carried some 175 of them.', at: [9.0, 1.15, 4.9] },
    { label: 'Moulds on the bench', note: 'Beads and amulets were pressed in small open moulds of baked clay. Thousands have been found at Amarna.', at: [-11.2, 1.1, -3.6] },
    { label: 'Shaduf and well', note: 'A pole with a lump of mud for a counterweight lifts the bucket. It is new in this period. The well is a guess.', at: [-3.4, 2.6, 7.2] },
  ],
  build(b) {
    const roman = b.since(150);
    const wall = mudTone(b), earth = mix(P.nileMud, P.desertSand, 0.7), ash = 0x8f8a80, blue = P.faienceBlue;
    ground(b, [[-16.4, -15.8], [16.4, -15.8], [16.4, 15.8], [-16.4, 15.8]], earth);
    ground(b, ring(8, -7.4, 7.0, 3.4), mix(earth, ash, 0.65), 0.08);
    yard(b, [-16.4, 16.4, -15.8, 14.4], 1.65, 0.55, wall, [['+z', -4.4, 2.6]]);
    boxes(b, [[-5.95, 0, 14.12, 0.7, 2.5, 0.8], [-2.85, 0, 14.12, 0.7, 2.5, 0.8], [-4.4, 2.35, 14.12, 3.4, 0.22, 0.6]], tint(wall, 0.03));

    // ---- rooms at the back: a store and the overseer's room, with a stair to the roof
    mudBlock(b, [-15.6, -1.6, -15.2, -10.4], 2.9, wall, { parapet: 0.45 });
    panes(b, [[[-12.6, 0, -10.42], 0.95, 1.9], [[-7.4, 0, -10.42], 0.95, 1.9], [[-3.4, 0, -10.42], 0.95, 1.9]] as [V, number, number][], '+z', P.cedarMast, STILL);
    panes(b, [[[-10.2, 2.1, -10.45], 0.5, 0.4], [[-5.4, 2.1, -10.45], 0.5, 0.4]] as [V, number, number][], '+z', DARK, STILL);
    b.stairs(0.95, 3.1, 4.6, 12, tint(wall, 0.02), { at: [0.9, 0, -12.9], rotY: Math.PI / 2 });
    heap(b, -13.4, -13.2, 0.9, 0.45, P.reedMat, { y: 3.12 });
    boxes(b, [[-5.6, 3.12, -13.4, 2.6, 0.5, 0.9]], P.wattle);

    // ---- the log shed down the left-hand side, with benches
    b.group({ at: [-12.7, 0, -1.6], rotY: Math.PI / 2 }, () => {
      matShelter(b, -6, 6, -2.4, 2.2, 2.7, 2.25, { bays: 4 });
      boxes(b, [[-2.0, 0, 1.0, 5.6, 0.72, 0.9], [3.8, 0, 1.0, 3.4, 0.72, 0.9]], tint(wall, -0.03));
    });
    heap(b, -14.4, -5.6, 0.9, 0.8, P.floodSilt);

    // ---- the small pot kiln, cold: a drum with a pierced floor
    new Bag().turn(K3[0], K3[1], [[1.05, 0], [0.98, 1.5], [0.72, 1.55], [0.7, 0.95], [0, 0.95]], 12).put(b, tint(P.mudBrickEgypt, -0.02));
    b.panel(0.55, 0.55, DARK, { at: [K3[0], 0, K3[1] + 1.03], facing: '+z', shape: 'round', jitter: false });

    // ---- the well with its pole, a trough
    wellHead(b, -3.4, 9.2, 0.8, 0.5, mix(P.thebanLimestone, wall, 0.4));
    shaduf(b, [-3.4, 0, 6.9], 0, { h: 1.9, postColor: tint(wall, -0.04) });
    boxes(b, [[-0.9, 0, 9.3, 2.2, 0.5, 0.9]], wall); boxes(b, [[-0.9, 0.42, 9.3, 1.9, 0.1, 0.6]], P.nileWater, STILL);

    // ---- fuel along the right-hand wall, a palm in the corner, the donkey that brings the sand
    const F = new Bag();
    for (let i = 0; i < 18; i++) F.bar([14.1 + 0.3 * (i % 6), 0.1 + 0.16 * Math.floor(i / 6), 1.4 + 0.2 * Math.sin(i * 2)], [14.2 + 0.28 * (i % 6), 0.1 + 0.16 * Math.floor(i / 6), 4.6 + 0.3 * Math.sin(i)], 0.14);
    b.loose(() => F.put(b, P.oakSilver));
    datePalm(b, 8.4, [13.9, 0, 11.8], { seed: 5 });
    donkey(b, [-8.4, 0.04, 10.0], 2.4, { panniers: true, saddle: P.reedMat });
    pots(b, [[-15.0, 0.05, 7.6], [-15.1, 0.05, 8.5], [-14.3, 0.05, 8.1], [-14.9, 0.05, 9.4]], [[0.1, 0], [0.32, 0.4], [0.28, 0.7], [0.16, 0.8], [0.2, 0.9], [0, 0.85]], P.terracotta);
    b.collider(12, 4.8, { at: [-12.7 + 0.0, 0, -13] }); b.collider(1.9, 1.9, { at: [K3[0], 0, K3[1]] });

    if (!roman) {
      // ================= the glaze and glass workshop
      const brick = tint(P.mudBrickEgypt, -0.03), scorch = mix(P.mudBrickEgypt, 0x5a4a40, 0.6);
      for (const [i, [x, z]] of [K1, K2].entries()) {
        new Bag().turn(x, z, [[1.25, 0], [1.2, 0.85], [1.02, 1.42], [0.68, 1.84], [0.36, 2.0], [0.36, 2.25], [0.22, 2.25], [0, 2.1]], 14).put(b, brick, STILL);
        new Bag().turn(x, z, [[1.26, 0.95], [1.04, 1.45], [0.98, 1.53]], 14).put(b, scorch, STILL);
        b.box(1.05, 0.9, 0.7, brick, { at: [x, 0, z + 1.3], ...STILL });
        b.panel(0.6, 0.65, DARK, { at: [x, 0, z + 1.65], facing: '+z', shape: 'round', ...STILL });
        b.panel(0.46, 0.4, EMBER, { at: [x, 0.02, z + 1.67], facing: '+z', shape: 'round', glow: true, ...STILL });
        b.panel(0.3, 0.3, i ? DARK : EMBER, { at: [x, 1.12, z + 1.08], facing: '+z', depth: 0.1, glow: !i, ...STILL });
        b.light([x, 0, z + 2.6], 4.5, 0xff9a4a); b.collider(2.5, 3, { at: [x, 0, z] });
      }
      smoke(b, [K1[0], 2.2, K1[1]], 0.45, 0xb7b1a6, 4, 0.2, 0.18);
      // three mats of tiles, cups and long tiles, in blue with a few pale and a few green
      const mats: Bx[] = [[-0.2, 0.05, 0.4, 5.0, 0.03, 4.4], [5.6, 0.05, 0.4, 5.0, 0.03, 4.4], [2.7, 0.05, 5.0, 4.6, 0.03, 2.8]];
      b.loose(() => boxes(b, mats, P.reedMat, STILL));
      const T: Bx[][] = [[], [], []];
      for (const [k, x0] of [-0.2, 5.6].entries()) for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) {
        const list = T[(i * 5 + j * 3 + k) % 11 === 0 ? 2 : k && j > 2 ? 1 : 0];
        list.push([x0 - 1.95 + i * 0.78, 0.08, 0.4 - 1.65 + j * 0.82, 0.6, 0.08, k ? 0.62 : 0.6]);
      }
      b.loose(() => {
        boxes(b, T[0], blue, STILL); boxes(b, T[1], mix(blue, P.egyptianBlue, 0.55), STILL); boxes(b, T[2], P.gypsumWhite, STILL);
      });
      pots(b, grid(0.9, 4.5, 6, 4.2, 5.8, 3, 0.08, 0.04), [[0.12, 0], [0.09, 0.1], [0.2, 0.36], [0, 0.2]], blue, { n: 7, ...STILL });
      // moulds and beads on the benches of the shed; the shed faces +x
      const MO: Bx[] = [], BD: Bx[] = [];
      for (let i = 0; i < 9; i++) { MO.push([-11.7 - 0.36 * (i % 2), 0.72, 2.6 - i * 0.6, 0.26, 0.08, 0.3]); BD.push([-11.7 - 0.36 * (i % 2), 0.8, 2.6 - i * 0.6, 0.12, 0.04, 0.14]); }
      b.loose(() => {
        boxes(b, MO, P.terracotta, STILL); boxes(b, BD, blue, STILL);
      });
      pots(b, [[-11.6, 0.72, -6.0], [-11.9, 0.72, -5.2], [-11.5, 0.72, -4.5]], [[0.08, 0], [0.18, 0.18], [0.1, 0.32], [0.14, 0.4], [0, 0.36]], blue, STILL);
      // a bench of ingots and of the clay cylinders they are cast in
      boxes(b, [[9.6, 0, 4.9, 3.6, 0.72, 1.1]], tint(wall, -0.03), STILL);
      const IN = new Bag();
      for (let i = 0; i < 8; i++) IN.cyl(8.2 + (i % 4) * 0.5, 0.72 + 0.0, 4.65 + Math.floor(i / 4) * 0.48, 0.2, 0.17, 8, 0.17);
      b.loose(() => {
        IN.cyl(8.5, 0.89, 4.9, 0.2, 0.17, 8, 0.17); IN.cyl(9.0, 0.89, 4.85, 0.2, 0.17, 8, 0.17); IN.put(b, tint(P.egyptianBlue, -0.08), STILL);
      });
      pots(b, [[10.4, 0.72, 4.7], [10.9, 0.72, 5.1], [11.1, 0.72, 4.6]], [[0.17, 0], [0.18, 0.34], [0.14, 0.34], [0.13, 0.12], [0, 0.12]], P.terracotta, STILL);
      // sand and quartz, plant ash, copper scrap gone green
      heap(b, 5.4, 9.8, 1.5, 0.95, P.gypsumWhite, STILL); heap(b, 8.6, 10.2, 0.95, 0.5, ash, STILL); heap(b, 10.4, 9.3, 0.5, 0.25, P.reliefGreen, STILL); heap(b, 2.8, 11.6, 0.9, 0.45, P.desertSand, STILL);
      // the great staff in its lengths, on trestles
      b.loose(() => {
        bars(b, [[[-8.4, 0.72, -5.6], [-3.2, 0.72, -5.6], 0.17]], blue, STILL); boxes(b, [-7.0, -5.3].map((x) => [x, 0.62, -5.6, 0.1, 0.22, 0.2] as Bx), mix(blue, P.egyptianBlue, 0.6), STILL);
        boxes(b, [-8.0, -6.2, -4.6, -3.5].map((x) => [x, 0, -5.6, 0.14, 0.64, 0.6] as Bx), P.palmLog, STILL);
      });
    } else {
      // ================= the potters of Roman times
      const [x, z] = K1, kiln = mix(P.mudBrickEgypt, P.romanBrickEgypt, 0.45), jarC = 0x86603f;
      new Bag().turn(x, z, [[2.15, 0], [2.05, 1.7], [2.18, 1.75], [2.1, 2.0], [1.85, 4.2], [1.6, 4.2], [1.65, 3.5], [0, 3.5]], 16).put(b, kiln, STILL);
      new Bag().turn(x, z, [[1.88, 3.5], [1.63, 4.22]].map(([r, y]) => [r + 0.03, y] as P2), 16).put(b, mix(kiln, 0x4a3a32, 0.6), STILL);
      heap(b, x, z, 1.6, 0.75, tint(P.terracotta, -0.08), { y: 3.45, n: 10, ...STILL });
      b.box(1.5, 1.5, 1.2, kiln, { at: [x, 0, z + 2.3], ...STILL });
      b.panel(0.85, 1.05, DARK, { at: [x, 0, z + 2.9], facing: '+z', shape: 'round', ...STILL }); b.panel(0.62, 0.55, EMBER, { at: [x, 0.02, z + 2.92], facing: '+z', shape: 'round', glow: true, ...STILL });
      b.panel(0.9, 1.4, mix(kiln, 0x4a3a32, 0.35), { at: [x + 1.9, 1.9, z], facing: '+x', depth: 0.16, ...STILL });
      b.stairs(0.9, 1.9, 2.6, 7, wall, { at: [x + 2.75, 0, z + 1.1], jitter: false });
      smoke(b, [x, 4.2, z], 0.7, 0x9e998f, 5, 0.2, 0.18); b.light([x, 0, z + 3.6], 5.5, 0xff9a4a); b.collider(4.2, 5.2, { at: [x, 0, z + 0.4] });
      // wasters where the second furnace stood
      heap(b, 11.8, -11.4, 2.4, 1.2, tint(jarC, 0.04), { sz: 1.2, ...STILL }); heap(b, 14.4, -13.2, 1.3, 0.8, ash, STILL);
      // wine jars drying in rows, leaning, and stacked ready to go
      const amph: P2[] = [[0.03, 0], [0.16, 0.55], [0.05, 0.9], [0.08, 1.04], [0, 1.02]];
      pots(b, grid(-1.8, 7.4, 13, -1.6, 2.6, 5, 0.03, 0.05), amph, jarC, { n: 5, ...STILL });
      b.loose(() => boxes(b, [-1.95, -0.9, 0.15, 1.2, 2.25].map((zz) => [2.8, 0.05, zz + 0.2, 9.8, 0.2, 0.1] as Bx), P.palmLog, STILL));
      const lay = new Bag();
      for (let r = 0; r < 3; r++) for (let i = 0; i < 9 - r; i++) { const u = 5.4 + i * 0.36 + r * 0.18, y = 0.2 + r * 0.3; lay.bar([u, y, 10.6], [u, y, 9.75], 0.29).bar([u, y, 9.75], [u, y, 9.45], 0.12).bar([u, y, 11.0], [u, y, 10.6], 0.14); }
      b.loose(() => lay.put(b, tint(jarC, 0.03), STILL));
      // wheels under the shed: a low stone turned by a helper's hand
      const WH = new Bag();
      for (const zz of [-5.2, -1.4, 2.6]) WH.cyl(-10.0, 0, zz, 0.12, 0.4, 6).cyl(-10.0, 0.4, zz, 0.42, 0.1, 10);
      WH.put(b, P.oakSilver, STILL);
      pots(b, [-5.2, -1.4, 2.6].map((zz) => [-10.0, 0.5, zz] as V), [[0.1, 0], [0.16, 0.25], [0.12, 0.42], [0, 0.4]], P.nileMud, STILL);
      pots(b, [[-11.7, 0.72, 2.6], [-11.7, 0.72, 1.9], [-11.8, 0.72, 0.6], [-11.7, 0.72, -0.4], [-11.6, 0.72, -5.2], [-11.8, 0.72, -5.9]], [[0.08, 0], [0.16, 0.22], [0.11, 0.4], [0, 0.4]], tint(jarC, 0.06), STILL);
      heap(b, 11.0, 5.2, 1.2, 0.7, P.floodSilt, STILL);
    }
  },
};
