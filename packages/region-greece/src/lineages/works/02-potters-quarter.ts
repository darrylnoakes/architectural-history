import { P, mix, tint, updraughtKiln, type BuildingDef } from '@ah/kit';
import { Bag, STILL, boxes, fuel, grid, groundRound, heap, kilnCut, painted, people, pots, sherds, walls, wheel, type Bx, type P2, type Side } from './shared';

/** Shapes from the foot: a round oil flask, a wine jug, a two-handled cup. */
const FLASK: P2[] = [[0.05, 0], [0.13, 0.12], [0.04, 0.23], [0.09, 0.26], [0, 0.26]];
const JUG: P2[] = [[0.12, 0], [0.2, 0.2], [0.07, 0.38], [0.11, 0.5], [0, 0.46]];
const CUP: P2[] = [[0.07, 0], [0.16, 0.16], [0, 0.13]];

export const pottersQuarter: BuildingDef = {
  id: 'potters-quarter',
  name: 'The potters’ quarter',
  style: 'Archaic Corinthian',
  date: 'about 650 BC',
  summary:
    'Two workshops at the edge of the city, close to clay and water, with yards where most of the work is done in the open. Their small oil flasks and wine jugs, painted with rows of animals, went to every shore of the Mediterranean. ' +
    'The quarter at Corinth was at its busiest in the late 7th and early 6th century BC. Later in the 6th, Athenian pots took over most of the trade abroad, but potting went on here into the 4th. ' +
    'The walls are low ones of small stones laid in earth, with mud brick above.',
  materials: ['small rough stones in earth', 'mud brick', 'timber and earth roofs', 'pale Corinthian clay'],
  modelledOn:
    'The Potters’ Quarter of Corinth, dug by Agnes Newhall Stillwell from 1929 to 1931 and published in Corinth XV. She found yards, pits with clay, water channels, long narrow ranges, a broad early wall and dumps with thousands of broken pots. No kiln was found, so the kilns here follow the painted plaques of Penteskouphia, on which potters are shown at work, studied by Eleni Hasaki (2021). This plan is drawn together from parts that lay further apart.',
  influences: ['corinthian-pottery'],
  revisions: [
    { year: -550, note: 'About 550 to 500 BC a small shrine was made in a corner of the works: two upright slabs side by side in a low walled space, where potters left cups, jugs and little clay figures.' },
  ],
  lookFor: [
    { label: 'Water channel', note: 'A narrow gutter cut in the rock and covered with flat stones. A real one here is 25 cm wide and 17 cm deep.', at: [1.6, 0.4, 0.8] },
    { label: 'Pots drying', note: 'Clay must dry slowly for days before it is fired. The painter works in between.', at: [-8.6, 0.8, 1.0] },
    { label: 'Kilns', note: 'Dome, stoking tunnel and spy hole are seen on the painted plaques. Since none was found here, the excavator thought that they were light and short-lived.', at: [-2.4, 2.3, 6.6] },
    { label: 'Clay pit', note: 'A clay of pale yellow to greenish white, dug in and below the hill. The real pits and ravine were larger than this.', at: [-10.4, 0.3, 8.2] },
    { label: 'Broad early wall', note: 'About 2.4 m thick, two faces of rubble with earth between, and probably mud brick above. It may be a defence. It was built about 650 BC or a little later.', at: [8, 3.6, -9.5] },
    { label: 'Potters’ shrine', note: 'From about 550 BC. Two plain standing slabs, with offerings packed about their feet.', at: [-2.2, 1.2, -5.8] },
  ],
  build(b) {
    const open = b.cutaway, shrine = b.since(-550), rock = tint(P.porosStone, -0.02), earth = mix(P.rendzinaSoil, P.porosStone, 0.45), stone = tint(P.rubble, 0.02), brick = P.mudbrick, clay = 0xd9cfa6, raw = 0xc9bc92, ware = 0xe3d2a4, dark = 0x4a2c24, red = 0x8c3b2c;
    const px = -10.4, pz = 8.2;
    groundRound(b, [[-15, 12], [15, 12], [15, -12], [-15, -12]], [[[px - 1.7, pz - 1.3], [px + 1.7, pz - 1.3], [px + 1.7, pz + 1.3], [px - 1.7, pz + 1.3]]], earth, 0.05);
    b.cutPits([{ x: px, z: pz, w: 3.2, d: 2.4, depth: 1.1, steps: { side: '+x', w: 1.0, riser: 0.28 }, color: clay, floor: tint(clay, -0.05) }], { paving: tint(rock, 0.03), margin: 1.9, lift: 0.08, seed: 4 });

    // ---- the broad wall behind: stone foot, mud brick, a clay coping
    walls(b, [-15, 15, -12, -9.6], 0, 4.4, 1.2, stone, [], { upper: { from: 1.1, color: brick }, stones: ['+z', '-z', '+x', '-x'], stone: 0.95, course: 0.37, seed: 2, collide: false });
    boxes(b, [[0, 4.4, -10.8, 30, 0.16, 2.4]], P.mudPlaster, STILL); b.collider(30, 2.4, { at: [0, 0, -10.8] });
    { const J = new Bag(); for (let j = 0; j < 4; j++) J.box(0, 1.75 + j * 0.65, -9.59, 29.98, 0.05, 0.03).box(0, 1.75 + j * 0.65, -12.0, 29.98, 0.05, 0.03); J.put(b, tint(brick, -0.05), STILL); }

    // ---- two long ranges, open to their yards; the right-hand one ends in booths where pots are sold
    const H = 2.45, st: Side[] = ['+z', '-z', '+x', '-x'], o = { upper: { from: 0.95, color: brick }, stones: st, stone: 0.55, course: 0.32 };
    walls(b, [-14, -4, -7.6, -3.4], 0, H, 0.45, stone, [['+z', -11.4, 3.2, 2.0], ['+z', -6.8, 3.2, 2.0], ['-z', -12, 0.6, 0.5, 1.5]], { ...o, seed: 5 });
    walls(b, [-9.3, -8.85, -7.15, -3.85], 0, H, 0.45, brick, [], { skip: ['+z', '-z', '-x'] });
    walls(b, [4, 14, -7.6, -3.4], 0, H, 0.45, stone, [['+z', 5.7, 1.9, 1.15, 0.85], ['+z', 8.9, 1.9, 1.15, 0.85], ['+z', 12.0, 2.2, 2.0], ['-z', 9, 0.9, 1.9]], { ...o, seed: 7 });
    walls(b, [7.1, 7.55, -7.15, -3.85], 0, H, 0.45, brick, [], { skip: ['+z', '-z', '-x'] }); walls(b, [10.3, 10.75, -7.15, -3.85], 0, H, 0.45, brick, [['+x', -5.9, 0.9, 1.9]], { skip: ['+z', '-z', '-x'] });
    boxes(b, [[-11.4, 1.98, -3.62, 3.7, 0.15, 0.55], [-6.8, 1.98, -3.62, 3.7, 0.15, 0.55], [12, 1.98, -3.62, 2.7, 0.15, 0.55], [5.7, 1.98, -3.62, 2.3, 0.15, 0.55], [8.9, 1.98, -3.62, 2.3, 0.15, 0.55]], P.oak, STILL);
    boxes(b, [[5.7, 0.85, -3.35, 2.1, 0.08, 0.7], [8.9, 0.85, -3.35, 2.1, 0.08, 0.7]], P.pine, STILL);
    for (const x of [-9, 9]) {
      if (!open) b.mudRoof(10.2, 4.4, P.mudPlaster, { at: [x, H, -5.5], parapet: 0.1, logs: 0.3, spacing: 1.0, logColor: P.oak, only: ['+z'], jitter: false });
      else boxes(b, [-3.4, 3.4].map((u) => [x + u, H - 0.02, -5.5, 0.16, 0.16, 4.2] as Bx), P.oak, STILL);
    }
    painted(b, [[5.1, 0.93, -3.3], [5.6, 0.93, -3.3], [6.1, 0.93, -3.3], [8.4, 0.93, -3.3], [9.3, 0.93, -3.3]], JUG, ware, dark, [[0.14, 0.2], [0.3, 0.42], [0.86, 0.98]], 6);
    painted(b, grid(8.7, 9.6, 3, -3.15, -3.15, 1, 0.93, 0), FLASK, ware, red, [[0.3, 0.55]], 5);

    // inside: wheels, the painter's bench, shelves of raw ware
    wheel(b, -11.6, 0.05, -4.9, 0x9c5a3e); wheel(b, -6.6, 0.05, -4.9, P.linenSail);
    b.loose(() => { boxes(b, [[-11.6, 1.2, -6.95, 4.0, 0.06, 0.4], [-6.5, 1.2, -6.95, 4.0, 0.06, 0.4], [12.4, 0.05, -6.6, 2.0, 0.6, 0.6], [5.7, 1.2, -6.95, 2.4, 0.06, 0.4]], P.pine, STILL); });
    if (open) { pots(b, [...grid(-13.2, -10, 9, -6.95, -6.95, 1, 1.26, 0.02), ...grid(-8.2, -4.8, 9, -6.95, -6.95, 1, 1.26, 0.02)], CUP, raw, { n: 5 }); painted(b, grid(4.8, 6.6, 5, -6.95, -6.95, 1, 1.26, 0), FLASK, ware, dark, [[0.3, 0.55]], 5); }
    people(b, [[12.4, 0.05, -5.8, 0x6d7f8a, 0x2b2320, true], [5.7, 0.05, -4.6, 0x9c5a3e]]); painted(b, [[12.0, 0.65, -6.6], [12.6, 0.65, -6.6]], JUG, ware, dark, [[0.3, 0.42]], 6);

    // ---- the channel: down between the ranges, then along the right-hand yard, half of it still under its slabs
    const W = new Bag(), S = new Bag(), D = new Bag();
    S.box(1.24, 0.03, -3.0, 0.42, 0.1, 13.2).box(1.96, 0.03, -3.4, 0.42, 0.1, 12.4).box(8.55, 0.03, 2.98, 12.8, 0.1, 0.42).box(7.9, 0.03, 3.7, 14.1, 0.1, 0.42); S.put(b, rock, STILL);
    W.quad([1.44, 0.09, 3.5], [1.76, 0.09, 3.5], [1.76, 0.09, -9.6], [1.44, 0.09, -9.6]).quad([1.44, 0.09, 3.5], [15, 0.09, 3.5], [15, 0.09, 3.18], [1.44, 0.09, 3.18]); W.put(b, mix(P.water, P.cisternPlaster, 0.25), { mat: 'glass', jitter: false });
    for (let i = 0; i < 9; i++) D.box(1.6, 0.12, -9.1 + i * 0.72, 0.62, 0.07, 0.64); for (let i = 0; i < 9; i++) D.box(9.0 + i * 0.68, 0.12, 3.34, 0.6, 0.07, 0.62); D.put(b, tint(P.limestone, -0.04), STILL);

    // ---- the yards: boards of drying ware, a treading floor of clay, heaps
    const B: Bx[] = []; for (const z of [-1.6, -0.4, 0.8, 2.0]) B.push([-8.6, 0.42, z, 8.4, 0.07, 0.42]); for (const z of [-1.4, -0.2]) B.push([11.6, 0.42, z, 4.6, 0.07, 0.42]);
    const T: Bx[] = B.flatMap(([x, , z, w]) => [-1, 0, 1].map((k) => [x + k * (w / 2 - 0.3), 0.04, z, 0.12, 0.38, 0.36] as Bx)); b.loose(() => { boxes(b, B, P.oakSilver, STILL); boxes(b, T, P.oak, STILL); });
    pots(b, [...grid(-12.5, -4.7, 15, -1.6, -1.6, 1, 0.49, 0.03), ...grid(9.6, 13.6, 8, -1.4, -1.4, 1, 0.49, 0.03)], JUG, raw, { n: 5 });
    pots(b, [...grid(-12.5, -4.7, 18, -0.4, -0.4, 1, 0.49, 0.03), ...grid(9.6, 13.6, 9, -0.2, -0.2, 1, 0.49, 0.03)], CUP, tint(raw, 0.04), { n: 5 });
    painted(b, grid(-12.5, -4.7, 13, 0.8, 0.8, 1, 0.49, 0.03), JUG, raw, dark, [[0.3, 0.42]], 5);
    pots(b, grid(-12.5, -4.7, 18, 2.0, 2.0, 1, 0.49, 0.03), FLASK, raw, { n: 5 });
    b.cyl(1.3, 0.1, mix(P.mud, clay, 0.35), { at: [-5.2, 0.04, 9.4], segs: 14, ...STILL }); b.loose(() => { heap(b, -6.4, 6.2, 0.9, 0.7, clay, { y: 0.03, jitter: false }); });

    // ---- the kilns: two at work, one opened
    const kc = mix(P.mudbrick, P.terracotta, 0.3);
    updraughtKiln(b, [-2.4, 0.04, 6.4], 0.25, { d: 2.0, lit: true, color: kc, seed: 2 }); updraughtKiln(b, [11.0, 0.04, 7.0], -0.2, { d: 1.8, color: tint(kc, 0.04), seed: 6 });
    if (open) kilnCut(b, 5.6, 0.0, 1.9, kc, { ware: raw, prof: JUG, rot: -0.5 }); else updraughtKiln(b, [5.6, 0.04, 0], 0.15, { d: 1.9, color: tint(kc, -0.02), seed: 8 });
    b.light([-2.0, 0.1, 8.4], 3, 0xff9a4a);
    fuel(b, 2.6, 8.0, 2.4, 1.5, 0.85); fuel(b, 6.6, 6.2, 2.0, 1.2, 0.65, mix(P.oak, P.bathaScrub, 0.4));
    heap(b, 12.8, 10.6, 1.6, 0.75, tint(ware, -0.06), { sz: 0.7, y: 0.03, jitter: false }); sherds(b, 12.8, 10.6, 1.6, 0.75, 16, dark, { sz: 0.7, seed: 3 });
    people(b, [[-0.9, 0.05, 9.4, 0x7a4a34], [-4.9, 0.14, 9.5, 0x9a8a6a], [-9.6, 0.05, 3.2, P.linenSail], [12.4, 0.05, 0.9, 0x9c5a3e], [7.4, 0.05, 10.2, 0x6d7f8a]]);

    // ---- the shrine, from about 550 BC
    if (shrine) {
      boxes(b, [[-3.4, 0.05, -6.0, 0.3, 0.6, 2.4], [-1.0, 0.05, -6.0, 0.3, 0.6, 2.4], [-2.2, 0.05, -7.05, 2.1, 0.6, 0.3]], stone, STILL);
      boxes(b, [[-2.6, 0.05, -6.5, 0.6, 1.05, 0.16], [-1.8, 0.05, -6.5, 0.6, 1.05, 0.16], [-2.6, 1.1, -6.5, 0.68, 0.08, 0.22], [-1.8, 1.1, -6.5, 0.68, 0.08, 0.22]], P.stucco, STILL);
      painted(b, grid(-2.9, -1.5, 6, -6.0, -5.6, 2, 0.05, 0.03), CUP, ware, dark, [[0.5, 0.9]], 5);
    }
  },
};
