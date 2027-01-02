import { P, mix, oliveTree, tint, updraughtKiln, type BuildingDef } from '@ah/kit';
import { bars, boxes, fuel, grid, groundRound, heap, kilnCut, painted, people, pots, sherds, walls, wheel, type P2, type V } from './shared';

/** Shapes from the foot, [radius, height]: a mixing bowl, a stirrup jar, a stemmed cup. */
const KRATER: P2[] = [[0.13, 0], [0.12, 0.07], [0.31, 0.4], [0.28, 0.5], [0.34, 0.56], [0, 0.5]];
const STIRRUP: P2[] = [[0.1, 0], [0.21, 0.22], [0.14, 0.36], [0.05, 0.46], [0, 0.46]];
const KYLIX: P2[] = [[0.11, 0], [0.03, 0.05], [0.14, 0.24], [0, 0.2]];

export const berbatiKiln: BuildingDef = {
  id: 'berbati-kiln',
  name: 'Potter’s shop of the palace age',
  style: 'Mycenaean',
  date: 'about 1400 BC',
  summary:
    'A potter’s house and yard in a side valley, some 4 km east of Mycenae. Clay is washed in pits, thrown on a wheel, painted with bands, spirals and sometimes chariots, and fired in a round kiln with the fire below and the pots above. ' +
    'Some of it was for export. Tests of the clay show that painted jars from this district went to Cyprus and the Levant. ' +
    'The kiln was soon given up, but potting seems to have gone on in the quarter until some time in the 13th century BC.',
  materials: ['rubble in clay', 'mud brick', 'timber, reed and earth roofs', 'fired clay'],
  modelledOn:
    'The Potter’s Quarter on the slope of the Mastos hill in the Berbati valley, dug by Axel Persson and Åke Åkerström from the 1930s and by Åkerström again in 1953 and 1959. Its kiln and two dumps of broken pots are dated about 1400 BC. The kiln’s dome, the rooms, the pits and the wheel are restored here in a general way.',
  influences: ['mycenaean-abroad'],
  lookFor: [
    { label: 'Updraught kiln', note: 'Fire in the room below, pots on a pierced floor above. A short wall in the middle carries the floor.', at: [6.2, 1.9, -2.0] },
    { label: 'Heap of wasters', note: 'Cracked and misfired pots, thrown out beside the kiln. Such heaps tell a digger what was made here.', at: [9.6, 1.1, -6.6] },
    { label: 'Painted jars', note: 'Dark, shiny paint on pale clay. Small jars with a false neck held oil; the big bowls were for mixing wine.', at: [-1.6, 1.2, -0.4] },
    { label: 'Settling pits', note: 'Clay is stirred in water. Grit sinks, and the fine clay is drawn off to dry. The pits are assumed.', at: [-7.2, 0.3, 4.6] },
  ],
  build(b) {
    const open = b.cutaway, earth = mix(P.rendzinaSoil, P.terraRossa, 0.18), stone = P.rubble, brick = P.mudbrick, pale = 0xdcc6a0, paint = 0x5a3024, raw = mix(P.mud, P.terracotta, 0.35);
    const pits: P2[] = [[-8.4, 4.6], [-5.6, 4.6]];
    const hole = ([x, z]: P2, w: number, d: number): P2[] => [[x - w / 2, z - d / 2], [x + w / 2, z - d / 2], [x + w / 2, z + d / 2], [x - w / 2, z + d / 2]];
    groundRound(b, [[-12, 9], [12, 9], [12, -9], [-12, -9]], [hole(pits[0], 2.1, 1.7), hole(pits[1], 1.9, 1.7)], earth, 0.05);
    b.cutPits([{ x: pits[0][0], z: pits[0][1], w: 1.9, d: 1.5, depth: 0.6, water: 0.18, color: P.mudPlaster }, { x: pits[1][0], z: pits[1][1], w: 1.7, d: 1.5, depth: 0.5, color: P.mudPlaster, floor: raw }], { paving: tint(earth, 0.03), margin: 1.8, lift: 0.08 });

    // ---- the house: three rooms in a row, rubble below and mud brick above, a flat roof of poles, reed and earth
    const H = 2.55, o = { upper: { from: 1.0, color: brick }, stones: ['+z', '-z', '+x', '-x'] as ('+z' | '-z' | '+x' | '-x')[], stone: 0.6, course: 0.33, seed: 4 };
    walls(b, [-11, 1, -9, -1], 0, H, 0.5, stone, [['+z', -8.2, 2.6, 2.05], ['+z', -3.4, 0.95, 1.95], ['-z', -8.4, 0.6, 0.5, 1.6], ['+x', -5, 0.6, 0.5, 1.6]], o);
    walls(b, [-5.7, -5.25, -8.5, -1.5], 0, H, 0.45, brick, [['+x', -4.6, 0.9, 1.9]], { skip: ['+z', '-z', '-x'] });
    walls(b, [-1.6, -1.15, -8.5, -1.5], 0, H, 0.45, brick, [['+x', -6.4, 0.9, 1.9]], { skip: ['+z', '-z', '-x'] });
    boxes(b, [[-8.2, 2.03, -1.25, 3.2, 0.16, 0.6], [-3.4, 1.93, -1.25, 1.5, 0.14, 0.6]], P.oak);
    if (!open) b.mudRoof(12.2, 8.2, P.mudPlaster, { at: [-5, H, -5], parapet: 0.12, logs: 0.3, spacing: 0.9, logColor: P.oak });
    else {
      bars(b, [-10, -7.6].map((x) => [[x, H - 0.05, -8.9], [x, H - 0.05, -1.1], 0.16] as [V, V, number]), P.oak);
      pots(b, grid(-4.7, -2.1, 5, -8.1, -7.4, 2, 0.05), [[0.12, 0], [0.32, 0.42], [0.2, 0.78], [0.24, 0.86], [0, 0.8]], tint(P.terracotta, 0.03), { n: 7 });
      boxes(b, [[-0.4, 0.05, -7.9, 1.6, 0.34, 1.0]], P.mudPlaster); b.cyl(0.5, 0.1, tint(P.mudPlaster, -0.08), { at: [-0.3, 0.05, -4.4], segs: 10 });
    }
    wheel(b, -9.2, 0.05, -4.2, 0x8a6a4a); b.loose(() => { heap(b, -7.0, -7.4, 0.8, 0.6, raw, { y: 0.05 }); });
    b.loose(() => { boxes(b, [[-10.2, 0.05, -6.6, 0.5, 0.7, 2.6]], P.oak); }); pots(b, grid(-10.2, -10.2, 1, -7.6, -5.6, 6, 0.75, 0.02), KYLIX, raw, { n: 6 });

    // ---- the bench before the house, with finished ware
    boxes(b, [[-0.9, 0.05, -0.6, 3.4, 0.45, 0.65]], P.mudPlaster);
    painted(b, [[-2.2, 0.5, -0.6], [-0.7, 0.5, -0.6], [0.4, 0.5, -0.6]], KRATER, pale, paint, [[0.28, 0.36], [0.44, 0.48], [0.86, 0.98]]);
    painted(b, [[-1.5, 0.5, -0.5], [-0.1, 0.5, -0.45]], STIRRUP, pale, paint, [[0.2, 0.28], [0.4, 0.5], [0.66, 0.74]]);

    // ---- the kiln, its fuel, the heap of wasters
    const clay = mix(P.mudbrick, P.terracotta, 0.35);
    if (open) kilnCut(b, 6.2, -2.6, 2.3, clay, { ware: raw, prof: STIRRUP, fire: true, rot: -0.5 });
    else updraughtKiln(b, [6.2, 0.04, -2.6], 0.2, { d: 2.3, lit: true, color: clay, seed: 3 });
    b.light([6.6, 0.1, -0.4], 3, 0xff9a4a);
    fuel(b, 3.2, -6.8, 2.2, 1.6, 0.85); heap(b, 9.6, -6.6, 1.9, 1.0, mix(P.terracotta, P.rendzinaSoil, 0.45), { sz: 0.9, y: 0.03 });
    sherds(b, 9.6, -6.6, 1.9, 1.0, 16, pale, { sz: 0.9, seed: 2 }); sherds(b, 9.6, -6.6, 1.9, 1.0, 12, paint, { sz: 0.9, seed: 5 });

    // ---- the yard: ware drying on boards, a clay heap, an olive, a low wall
    b.loose(() => { boxes(b, [[1.0, 0.05, 3.2, 4.2, 0.12, 0.5], [1.0, 0.05, 4.4, 4.2, 0.12, 0.5]], P.oakSilver); });
    pots(b, grid(-0.8, 2.8, 7, 3.2, 3.2, 1, 0.17, 0.03), KRATER, raw, { n: 6 }); pots(b, grid(-0.8, 2.8, 8, 4.4, 4.4, 1, 0.17, 0.03), STIRRUP, raw, { n: 6 });
    b.loose(() => { heap(b, -10.6, 1.2, 1.0, 0.8, raw, { y: 0.03 }); });
    walls(b, [-12, 12, -9, 9], 0, 0.85, 0.5, stone, [['+z', 4.5, 5.0, 0.85]], { skip: ['-z', '-x'], stones: ['+z', '+x'], stone: 0.7, course: 0.42, seed: 9 });
    oliveTree(b, 3.4, [-0.6, 0.04, 7.0], { seed: 5 });
    people(b, [[6.9, 0.05, 1.2, P.linenSail], [-3.6, 0.09, 6.4, 0x9c5a3e]]);
  },
};
