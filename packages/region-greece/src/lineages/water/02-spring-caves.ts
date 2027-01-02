import { P, donkey, mix, tint, type BuildingDef } from '@ah/kit';
import { Bag, J, LEDGE, POROS, ZF, boxes, digSpring, jar, pool, rect, springRock } from './shared';

/*
 * The spring under its ledge, 29.9 x 30 m with the ground before it. The first porch has five pillars and four openings, as Hill
 * inferred; the six chambers come in the first revision. Dug: x -9 to 9, z -15 to -5.5, 2.05 m deep, covered by the ledge; and
 * x -4.8 to 4.8, z -4.8 to 9.6, 1.4 m deep, wholly covered by the paving until the Roman court opens it.
 */
export const springCaves: BuildingDef = {
  id: 'spring-caves',
  name: 'The spring under the ledge',
  style: 'Archaic to Hellenistic waterworks',
  date: 'from about 560 BC',
  summary:
    'Hard rock lies on clay along the edge of Corinth’s terrace, and water comes out between the two. Here people cut the clay away under the rock, made deep basins, and drove tunnels back into the hill to gather more; in the end the tunnels were nearly a kilometre long. This is Peirene, the most famous spring of the city. ' +
    'The ledge is the roof. People stood in its shade and dipped their jars over a low wall. ' +
    'Works under the tyrants, Cypselus and Periander, are often assumed and are not proved: later building wiped out most early traces. Betsey Robinson (2011) thinks that this fountain began to take shape in the sixth or fifth century BC. The year given here is a guess within that time.',
  materials: ['conglomerate rock, left in place', 'clay marl', 'poros limestone', 'waterproof lime plaster'],
  lookFor: [
    { label: 'The ledge as a roof', note: 'About 2 m of natural conglomerate, a rock of cemented pebbles. It was made level underneath and otherwise left as it was.', at: [4.2, 3.6, ZF + 0.1] },
    { label: 'Openings', note: 'At first probably four, between five pillars. That is inferred from the four tanks behind and from wear on the oldest floor, which runs under the later walls.', at: [3.65, 1.7, -4.8] },
    { label: 'Worn wall', note: 'Jars were hauled over the top of this low wall for so long that it wore into hollows and had to be mended more than once.', at: [-1.9, 0.75, -7.1] },
    { label: 'Long tanks', note: 'Four tanks run back into the clay behind the basins, 2 m wide and up to 2.5 m high. The real ones are 20 to 26 m long and together hold about 400 cubic metres; here they are cut off after 4 m. They were made after the basins, at a date not known.', at: [-5.5, 0.9, -11] },
    { label: 'Overflow', note: 'A small stone channel on the east side took the spare water to other basins and to a second fountain lower down.', at: [-8.1, 0.9, 3] },
  ],
  modelledOn:
    'The spring of Peirene at Corinth, before the Romans. After Bert Hodge Hill, Corinth I.6 (1964), and Betsey Robinson, Histories of Peirene (2011). The chambers, basins and tanks keep their places; the tanks are far shorter and the basins shallower than the real ones. The yard is simplified.',
  revisions: [
    { year: -330, note: 'In the second half of the fourth century BC walls of fine poros blocks divide the space under the ledge into six open chambers. They fit neither the three basins nor the four tanks behind, which is how Hill knew that they came later. The simple pillars at the back are inferred from marks in the plaster.' },
    { year: -180, note: 'In the first half of the second century BC each chamber gets a small Ionic column between two flat pillars, carrying a stone beam. For a time slabs closed the gaps between them. When the slabs were gone people drew water over the wall again.' },
  ],
  build(b) {
    const six = b.since(-330), ionic = b.since(-180);
    digSpring(b);
    springRock(b, { open: b.cutaway, walls: six ? 'six' : 'four', screen: ionic ? 'ionic' : six ? 'plain' : undefined, worn: true, low: 1.5 });

    // ---- the paved yard, the drain down its middle, bare earth beyond
    const A = new Bag(), E = new Bag(), G = new Bag();
    A.sheet([[-7.5, 3.4], [-4.4, 3.9], [-1, 3.3], [2.6, 4.1], [5.4, 3.5], [7.5, 3.8], [7.5, ZF + 0.35], [-7.5, ZF + 0.35]], 0.07);
    A.put(b, tint(P.porosStone, -0.04));
    E.sheet([[-9.3, 11.6], [-4, 12.6], [3, 12.2], [9.4, 12.8], [10.6, 6], [9.8, -1], [10.4, -4.2], [-10.2, -4.2], [-9.6, 3]], 0.03);
    E.put(b, mix(P.rendzinaSoil, P.porosStone, 0.35));
    for (let i = 0; i < 6; i++) G.box([-7.5, 7.5, 0.05, 0.075, ZF + 1.55 + i * 1.15, ZF + 1.58 + i * 1.15]);
    for (let i = 0; i < 13; i++) for (let j = 0; j < 6; j++) { const x = -6.9 + i * 1.15 + (j % 2) * 0.5; if (x < 7.3) G.box([x, x + 0.03, 0.05, 0.075, ZF + 0.4 + j * 1.15, ZF + 1.55 + j * 1.15]); }
    G.put(b, tint(P.porosStone, -0.16));

    // ---- the terrace wall on the east with its channel, and stone basins fed from it
    b.ashlar(0.7, 0.85, 13.6, POROS, { at: [-8.1, 0, 2.6], manner: 'block', stones: 60, only: ['+x', '+z'], ...J });
    boxes(b, [[-8.45, -8.25, 0.85, 1.02, -4.2, 9.4], [-7.95, -7.75, 0.85, 1.02, -4.2, 9.4]], tint(POROS, 0.03));
    pool(b, [rect(-8.25, -7.95, -4.2, 9.4)], 0.95);
    for (const z of [0.2, 5.4]) {
      boxes(b, [[-7.75, -7.6, 0, 0.88, z - 0.55, z + 0.55], [-7.15, -7.0, 0, 0.88, z - 0.55, z + 0.55], [-7.6, -7.15, 0, 0.88, z - 0.55, z - 0.4], [-7.6, -7.15, 0, 0.88, z + 0.4, z + 0.55]], tint(POROS, -0.03));
      pool(b, [rect(-7.6, -7.15, z - 0.4, z + 0.4)], 0.78);
    }

    // ---- jars, an animal waiting, bushes and a fig on the ledge
    const clay = tint(P.terracotta, 0.04), pale = P.corinthTile;
    for (const [x, z, h, c] of [[-2.6, -3.4, 0.5, pale], [-2.1, -3.1, 0.46, clay], [2.2, -3.3, 0.5, pale], [5.4, -5.4, 0.48, clay], [-5.9, -5.6, 0.5, clay], [5.9, 0.6, 0.55, pale], [6.3, 1.1, 0.5, clay], [-6.6, 1.5, 0.5, pale]] as const) jar(b, h, [x, 0.08, z], c);
    donkey(b, [7.4, 0.04, 6.4], 2.5, { panniers: pale });
    for (const [x, z, h] of [[9.5, -7.2, 1.0], [12, -10, 1.3], [3.4, -14.6, 0.9], [-10.4, -7.6, 1.1], [-12.6, -12.4, 1.2], [6.1, -5.6, 0.6]] as const) b.tree(h, { kind: 'bush', at: [x, LEDGE, z], color: P.bathaScrub });
    b.tree(3.6, { kind: 'olive', at: [10.6, LEDGE - 0.05, -13], color: P.oliveLeaf });
    b.tree(4.4, { at: [10.6, 0, 1.6], color: mix(P.leaf, P.oliveLeaf, 0.3) });
    b.deck(14.6, 14, 0.06, { at: [0, 0, 2.6] });
    b.collider(0.8, 13.6, { at: [-8.1, 0, 2.6] });
  },
};
