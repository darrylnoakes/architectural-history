import { P, mix, tint, type BuildingDef } from '@ah/kit';
import { Mesh, Q, boxes, discWheels, hull, oxPair, people, rope, type Bx } from './shared';

/** Height of the paving, and the two grooves, 1.6 m from middle to middle. */
const TOP = 0.24;
const G = 0.8;
const HALF = 0.11;

export const dragway: BuildingDef = {
  id: 'dragway',
  name: 'The road for ships',
  style: 'Archaic Greek engineering',
  date: 'about 600 BC',
  summary:
    'A paved road, now called the Diolkos, crossed the neck of land between the two gulfs, so that a load could be hauled over instead of sailing round the Peloponnese. ' +
    'It is laid in squared blocks of soft limestone, and two grooves 1.6 m apart kept the wheels in line. ' +
    'It is usually put at about 600 BC, in the time of the tyrants, from pottery and letters cut on the blocks. Hans Lohmann argues for a much later date, since some of the blocks are reused. ' +
    'Ancient writers mention warships hauled across only a few times. Building stone and heavy goods, much of it Corinth’s own, were its likelier use.',
  materials: ['poros limestone blocks', 'timber', 'rope'],
  modelledOn:
    'The Diolkos at the Isthmus, excavated by Nikolaos Verdelis from 1956 to 1962; about 1,100 m have been traced, 3.4 to 6 m wide. The model shows a level stretch 60 m long and 5 m wide. The cradle, the cart and the teams are inferred: none has been found',
  lookFor: [
    { label: 'Grooves', note: 'Two channels 1.6 m apart hold the wheels. In the eastern part they were cut on purpose; in the west some scholars see only wear.', at: [4.6, 0.4, 0.8] },
    { label: 'Wheeled cradle', note: 'A boat had to stand on something with wheels. No such carriage survives, so this one is a guess fitted to the width between the grooves.', at: [-3.4, 1.0, 1.0] },
    { label: 'Ox teams', note: 'Whether men or oxen did the pulling is argued. A full-sized warship with its carriage may have weighed near 40 tonnes; this boat is far smaller.', at: [13, 1.7, 0.7] },
    { label: 'Column drums on a cart', note: 'Stone for temples was moved about this district in quantity. David Pettegrew argues that the road served Corinth’s own needs more than a steady traffic of foreign ships.', at: [-22.6, 1.9, 0.3] },
  ],
  influences: [],
  build(b) {
    b.noCollide();
    // trodden earth along both sides
    const earth = tint(P.rendzinaSoil, -0.02);
    for (const s of [1, -1]) b.box(60, 0.08, 3.2, earth, { at: [0, 0, s * 4.1], ...Q });
    // the bed that shows in the grooves and joints
    b.box(60, 0.1, 5.3, tint(P.porosStone, -0.22), { at: [0, 0, 0], ...Q });
    const tones = [new Mesh(), new Mesh(), new Mesh()];
    const rows: [number, number][] = [[-2.5, -1.72], [-1.68, -G - HALF], [-G + HALF, G - HALF], [G + HALF, 1.68], [1.72, 2.5]];
    rows.forEach(([z0, z1], r) => {
      let x = -30;
      while (x < 29.95) {
        const len = b.range(0.95, 1.9), x1 = x + len > 29.3 ? 30 : x + len;
        // the outer edge is uneven, as the width of the road was
        const out = r === 0 ? -b.range(0, 0.34) : 0, over = r === 4 ? b.range(0, 0.34) : 0;
        tones[Math.floor(b.rand() * 3)].box(x + 0.025, x1 - 0.025, 0.08, TOP + b.range(-0.025, 0.02), z0 + out, z1 + over);
        x = x1;
      }
    });
    tones.forEach((m, i) => m.add(b, tint(P.porosStone, [-0.05, 0.01, 0.05][i])));
    b.deck(60, 5, TOP, { at: [0, 0, 0] });

    // ---- the boat on its cradle, hauled toward +X
    const wood = tint(P.oak, 0.02), R = 0.42, ax = 0.14 + R;
    const axles = [-4.6, -3.4, 2.6, 3.8];
    b.loose(() => {
      discWheels(b, axles.flatMap((x) => [-G, G].map((z): [number, number, number] => [x, ax, z])), R, 'z', tint(P.oak, -0.1), 0.16, 12);
      boxes(b, [
        ...axles.map((x): Bx => [x, ax - 0.07, 0, 0.14, 0.14, 1.95]),
        [-0.4, ax + 0.07, 0.42, 10.4, 0.24, 0.2], [-0.4, ax + 0.07, -0.42, 10.4, 0.24, 0.2],
        ...[-4.7, -1.8, 1.2, 4].map((x): Bx => [x, ax + 0.31, 0, 0.26, 0.2, 2.2]),
      ], wood, true);
    });
    const y0 = 1.72;
    b.loose(() => {
      for (const x of [-4.7, -1.8, 1.2, 4]) b.sym((s) => b.beam([x, ax + 0.45, s * 1.0], [x, y0 + 0.2, s * 1.42], 0.13, 0.13, wood, Q));
      b.group({ at: [-0.4, y0, 0], rotY: Math.PI / 2 }, () => {
        const plank = mix(P.pine, P.oak, 0.45);
        hull(b, [[-7.6, 0.08, 1.9, 0.6], [-6.6, 0.7, 1.25, -0.25], [-3.6, 1.3, 0.85, -0.6], [0, 1.45, 0.75, -0.65], [3.6, 1.25, 0.85, -0.62], [6.3, 0.6, 1.2, -0.45], [7.5, 0.07, 1.6, -0.1]], plank, P.frescoRed, tint(P.pine, 0.03), { sink: 0.45 });
        boxes(b, Array.from({ length: 8 }, (_, i): Bx => [0, 0.42, -4.2 + i * 1.2, 2.45, 0.07, 0.24]), P.oak, true);
        b.beam([0, 0.4, 7.1], [0, 0.2, 8.5], 0.16, 0.3, P.bronze, Q);
        b.beam([0, 1.7, -7.5], [0, 2.7, -7.9], 0.14, 0.24, plank, Q);
        b.beam([0, 2.7, -7.9], [0, 3.1, -7.2], 0.12, 0.2, plank, Q);
        // the mast down along the thwarts, oars beside it
        b.beam([0.2, 0.62, -4.6], [0.2, 0.7, 4.8], 0.15, 0.15, P.pine, Q);
        for (const k of [-0.5, -0.35, 0.5, 0.64]) b.beam([k, 0.56, -4], [k, 0.56, 1.6], 0.06, 0.06, tint(P.pine, 0.06), Q);
      });
    });
    // four pairs in line on one long rope
    const coats: [number, number][] = [[0xa9805a, 0x8c6242], [0xd6c4a2, 0xa9805a], [0x8c6242, 0xb99a74], [0xc7ab84, 0x93694a]];
    b.loose(() => {
      coats.forEach((c, i) => oxPair(b, [9.8 + i * 3.6, TOP, 0], Math.PI / 2, c));
      b.beam([4.8, 0.95, 0], [21.6, 1.42, 0], 0.07, 0.07, tint(P.linenSail, -0.18), Q);
      rope(b, [-7.6, 2.4, 0], [-11.4, 1.3, 1.1], 0.2);
      rope(b, [-7.6, 2.4, 0], [-11.4, 1.3, -1.1], 0.2);
    });

    // ---- behind, an ox cart with two drums of a column
    b.loose(() => {
      const cx = -22.6;
      discWheels(b, [[cx, TOP + 0.55, -G], [cx, TOP + 0.55, G]], 0.55, 'z', tint(P.oak, -0.1), 0.16, 12);
      boxes(b, [[cx, TOP + 0.48, 0, 0.16, 0.14, 1.9], [cx, TOP + 0.62, 0, 3.2, 0.16, 1.3]], wood, true);
      b.beam([cx + 1.4, TOP + 0.7, 0], [cx + 5, TOP + 1.38, 0], 0.13, 0.13, wood, Q);
      for (const x of [cx - 0.72, cx + 0.62]) b.cyl(0.62, 0.92, tint(P.porosStone, 0.05), { at: [x, TOP + 0.78, 0], segs: 12, ...Q });
      oxPair(b, [cx + 4.4, TOP, 0], Math.PI / 2, [0x93694a, 0xc7ab84]);
    });

    people(b, [
      [8.2, 0.08, 3.1, P.linenSail], [12.4, 0.08, -3.1, 0xb98d5e], [17.6, 0.08, 3.2, 0x9c5a44], [23.4, TOP, 0.3, P.linenSail],
      [-8.6, TOP, 0.7, 0xb98d5e], [-8.7, TOP, -0.7, P.linenSail], [-11.6, TOP, 1.1, 0x8a7a5c], [-11.6, TOP, -1.1, 0xb98d5e],
      [-2, 0.08, 3.3, 0x8a7a5c], [-18.4, 0.08, 3, P.linenSail],
    ]);
    // a few spare blocks by the way
    boxes(b, [[26.4, 0.08, 4.4, 1.5, 0.45, 0.9], [27.9, 0.08, 4.6, 1.1, 0.5, 0.8], [26.9, 0.53, 4.45, 1.2, 0.42, 0.8]], tint(P.porosStone, 0.03));
  },
};
