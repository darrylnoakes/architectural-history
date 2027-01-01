import { P, mix, tint, type BuildingDef } from '@ah/kit';
import { Bag, COURT_LINE, J, LEDGE, POROS, XE, ZF, boxes, chamber, digSpring, railing, romanFront, springRock, sunkBasin, triconch } from './shared';
import { lateColumns } from './late';

/** The spring after the excavation, on the same place and dug in the same way: 29.9 x 31.6 m. */
export const fountainDig: BuildingDef = {
  id: 'fountain-dig',
  name: 'The spring laid bare',
  style: 'Excavated ruin',
  date: 'found 1898, shown about 1934',
  summary:
    'By modern times the spring lay 7 m or more underground, though its water still ran through old channels to the fountains of the village above. In April 1898 excavators of the American School of Classical Studies went down a garden well, followed the tunnel at its foot and came to the arches. ' +
    'Rufus Richardson’s men had cleared the court by 1901, and took away the church, the graves and the round pool to do it. Bert Hodge Hill then spent decades clearing the tunnels, nearly a kilometre of them, and trying to make the water safe to drink. ' +
    'What is left shows every age at once: rock, Greek pillars, Roman arches, late apses.',
  materials: ['poros limestone', 'conglomerate rock', 'brick and mortar', 'marble', 'modern iron'],
  lookFor: [
    { label: 'Six arches', note: 'The Roman front of the late first century BC. Holes in it held the clamps of the marble; almost all the marble has gone. The red filling that narrows the arches is late; its colour here is assumed.', at: [4.87, 2.7, -3.7] },
    { label: 'Two columns', note: 'Of the late row set before the front, two unmatched shafts still stood when the court was dug.', at: [0, 3.4, -2.5] },
    { label: 'Greek pillars inside', note: 'Behind the arches the small Ionic columns of the second century BC are still in place, under the ledge that was the first roof.', at: [-3.65, 1.7, -7.0] },
    { label: 'Walls of the apses', note: 'Rough reused blocks and mortar, bare now, between 3 and 6 m high. The outline of the broken tops here is only roughly that of the real ones.', at: [-11.6, 3.2, 2.6] },
    { label: 'Pipe for the village', note: 'From 1898 the village’s share went through an iron pipe; later a dam far back in the tunnel sent it to the square. In 1932 Hill had tests that proved the water unsafe.', at: [-6.9, 0.4, 5] },
  ],
  modelledOn:
    'The fountain of Peirene at Ancient Corinth. After Bert Hodge Hill, Corinth I.6 (1964), and Betsey Robinson, Histories of Peirene (2011). The real court is a deep hollow with earth and streets all round it; the model stands on level ground. The gate, rail and planting are assumed.',
  build(b) {
    const open = b.cutaway, face = mix(POROS, P.rubble, 0.25), stone = mix(POROS, P.rubble, 0.5);
    digSpring(b);
    springRock(b, { open, walls: 'six', screen: 'ionic', worn: true, low: 1.5, top: 'grass' });
    romanFront(b, { open, face: tint(POROS, 0.01), trim: tint(POROS, 0.04), ruined: true, brick: P.brickRed });
    triconch(b, { open, h: 5, face, stone, floor: tint(P.marble, -0.12), ruined: true });
    sunkBasin(b, { line: COURT_LINE, paving: tint(P.marble, -0.11), wall: tint(P.porosStone, -0.05), flow: false });
    lateColumns(b, [2, 3], false);

    // ---- what the diggers left lying in order: blocks, drums, a broken shaft
    const marble = tint(P.marble, -0.08);
    b.lasting(() => {
      boxes(b, [[4.4, 5.6, 0.06, 0.6, 0.2, 0.8], [4.5, 5.3, 0.06, 0.55, 1.2, 1.7], [-6.2, -5.1, 0.06, 0.6, -1.6, -1.05]], marble);
      for (const [x, z, r, l] of [[5.4, 6.4, 0.28, 1.6], [5.6, 7.3, 0.25, 1.1]] as const) b.log(r, l, tint(P.marble, -0.05), { at: [x, 0.06, z], axis: 'x', segs: 9, ...J });
      for (const [x, z] of [[4.6, 3.2], [5.7, 3.4]] as const) b.cyl(0.36, 0.5, tint(P.porosStone, 0.02), { at: [x, 0.06, z], segs: 10, ...J });
    });
    // the marble channel of the sixth century, of old beams laid end to end, going off to the north on the east side
    boxes(b, [[-5.5, -5.36, 0.06, 0.38, -2.6, 9.2], [-5.0, -4.86, 0.06, 0.38, -2.6, 9.2], [-5.36, -5.0, 0.06, 0.16, -2.6, 9.2]], marble);

    // ---- the iron pipe, the gate in the west passage, rails round the top
    const iron = P.castIron, rust = P.rust;
    b.beam([-6.9, 0.35, -3.3], [-6.9, 0.35, 9.4], 0.14, 0.14, rust, J);
    b.beam([-6.9, 0.35, -3.3], [chamber(0), 0.95, ZF + 0.7], 0.14, 0.14, rust, J);
    boxes(b, [-2, 1.5, 5, 8.5].map((z) => [-7.05, -6.75, 0.06, 0.28, z - 0.12, z + 0.12]), P.concreteWhite);
    railing(b, [[XE - 2.3, 10.55], [XE - 1.2, 10.55]], 2.0, iron, { step: 1.1, bars: 0.13 });
    railing(b, [[-XE + 1.2, 10.55], [-XE + 2.3, 10.55]], 2.0, iron, { step: 1.1, bars: 0.13 });
    railing(b, [[13.6, -9.6], [12.6, -6], [10.8, -5.6], [8.3, -5.0], ...(open ? [[0.4, -5.0], [0.4, -13.8], [-7.8, -13.8], [-7.8, -5.0]] : [[-7.8, -5.0]]) as [number, number][], [-10.8, -5.6], [-12.6, -6.2], [-13.6, -9.6]], 1.05, iron, { y: LEDGE, step: 2.4 });

    // ---- a path and planting on the terrace
    const A = new Bag();
    A.sheet([[-13.6, -13.9], [13.6, -13.9], [13.6, -15.3], [-13.6, -15.3]], LEDGE + 0.03);
    A.put(b, mix(P.wadiGravel, P.earth, 0.2));
    for (const [x, z, h] of [[11.6, -8.6, 6.2], [-11.4, -8.4, 5.6], [9.4, -11.6, 5]] as const) b.tree(h, { kind: 'cypress', at: [x, LEDGE, z] });
    for (const [x, z] of [[12.6, -12.2], [-9.6, -11.6], [-12.6, -12.4]] as const) { b.tree(1.7, { kind: 'bush', at: [x, LEDGE, z], color: mix(P.leaf, P.oliveLeaf, 0.5) }); b.lasting(() => { b.blob(0.3, 0xd98aa0, { at: [x + 0.35, LEDGE + 1.2, z + 0.5], detail: 0, ...J }); }); }
    // ferns and weeds in the wet joints
    for (const [x, y, z] of [[8.9, 2.6, -4.2], [-8.7, 2.4, -4.1], [2.7, 4.6, -4.7], [6.6, 0.1, -2.8]] as const) b.tree(0.55, { kind: 'bush', at: [x, y, z], color: P.leaf });
  },
};
