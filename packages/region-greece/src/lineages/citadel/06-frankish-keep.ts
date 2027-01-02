import { P, donkey, tint, type BuildingDef } from '@ah/kit';
import { church } from './05-theme-castle';
import { Q, SHADE, WARD, castle, house, pot, rock, rockH, scrub, straightWay } from './shared';

export const frankishKeep: BuildingDef = {
  id: 'frankish-keep',
  name: 'The keep of the Franks',
  style: 'Frankish, thirteenth century',
  date: 'about AD 1250',
  summary:
    'After the Fourth Crusade took Constantinople in 1204, Leo Sgouros, the Greek lord of Nafplio, held this rock against the French knights who were taking the Morea, as the Peloponnese was now called. He died in 1208, and his men gave it up in 1210. The besiegers had built small forts round it, and one of them, Penteskouphi, still stands on the next hill. ' +
    'The rock then belonged to the princes of Achaia. The Aragonese Chronicle of the Morea says that William II of Villehardouin, prince from the 1240s, repaired the castle and built there. ' +
    'What a French lord added was a keep: a tower with its own yard and water on the south-west peak, where he could hold out after everything else was lost, against his own garrison if need be.',
  materials: ['small squared blocks of poros', 'rubble with broken brick', 'pink lime mortar', 'curved clay tiles'],
  lookFor: [
    { label: 'Keep', note: 'A square tower on the highest ground of this side. The door is half way up, reached by a stair on the outside.', at: [14.4, 18, -8.4] },
    { label: 'Cistern in the foot', note: 'The bottom storey is a tank, filled by a pipe from the roof. Looked at closely, one wall is left off to show it.', at: [21.4, 8.8, -13.4] },
    { label: 'Two vaults', note: 'The living floor is two rooms side by side, each under a barrel of stone that carries the platform above.', at: [21.4, 16.4, -13.4] },
    { label: 'Stepped foot', note: 'The base widens in steps, which spreads the weight on the rock.', at: [11.2, 7.8, -8.4] },
    { label: 'The older castle', note: 'The Byzantine gate, walls and church go on in use below, little changed.', at: [0, 9.4, 0] },
  ],
  modelledOn:
    'The tower on the south-west peak of Acrocorinth. Rhys Carpenter and Antoine Bon measured it for Corinth III.2 (1936), as about 12 metres high in two storeys under a platform, and took it for the work of William II. The Greek Ministry of Culture now says that in its present form it is Ottoman. Its long lower yard is left out here.',
  influences: ['frankish-gothic'],
  revisions: [
    {
      year: 1420,
      note:
        'A third line of wall is built below the other two, with a low vaulted gate and a small round tower. The Ministry of Culture puts it in the first half of the fifteenth century, under the Knights Hospitaller, who held Corinth for a few years about 1400, or under the Greek despots of Mystras after them; the excavators of the 1930s thought of the early fourteenth. The year shown is a convention.',
    },
  ],
  build(b) {
    rock(b, { ward: tint(P.rendzinaSoil, 0.02) });
    straightWay(b, tint(P.cobble, 0.05));
    church(b);
    const w = tint(P.rubble, 0.04);
    house(b, 5.6, 4.2, 2.8, [-16.6, WARD, -15], { wall: w, seed: 11, windows: [1.8], door: -0.8 });
    house(b, 4.8, 4, 4.4, [-16.8, WARD, -8.6], { wall: w, seed: 12, windows: [-1.3, 1.3], rotY: Math.PI / 2 });
    house(b, 5, 4, 2.8, [3.2, WARD, -15.4], { wall: w, seed: 13, windows: [1.6], door: -0.6 });
    b.cyl(0.6, 0.75, P.marble, { at: [1.8, WARD, -10.6], segs: 10, ...Q });
    b.cyl(0.42, 0.04, SHADE, { at: [1.8, WARD + 0.75, -10.6], segs: 10, ...Q });
    for (const [x, z] of [[-12.8, -12.8], [-12.2, -13.2], [5.4, -13.1]] as const) pot(b, [x, WARD + 0.05, z], 0.35);
    donkey(b, [-11.4, WARD, -9.4], 0.6, { panniers: true });
    b.collider(5.6, 4.2, { at: [-16.6, 0, -15] });
    b.collider(4, 4.8, { at: [-16.8, 0, -8.6] });
    b.collider(5, 4, { at: [3.2, 0, -15.4] });
    scrub(b, rockH(), [[-12, 10.4], [-7, 15], [8, 13 - 2.4], [11, 10], [-15, 11], [6, 4.4], [14, 15.6]]);
    castle(b, { second: 'old', first: b.since(1420), keep: true });
  },
};
