import { P, datePalm, sphinx, sycamoreFig, type BuildingDef } from '@ah/kit';
import { enclosure, firstBirthHouse, newKingdomTemple, priestsHouses, sacredLake, stoneGate, templeStores } from './shared';

export const walledTemple: BuildingDef = {
  id: 'walled-temple',
  name: 'Temple in its wavy wall',
  style: 'Late Period (thirtieth dynasty)',
  date: 'c. 370 BC',
  summary:
    'A thousand years on, the old temple is still in use, and the last native kings enclose it like a fortress. ' +
    'Nectanebo I and his grandson Nectanebo II, who held off the Persians from 380 to about 343 BC, gave new brick walls to temples up and down the valley. ' +
    'This one is 7 m thick. It is laid in separate lengths, and the courses sag in one and rise in the next, so the whole wall seems to move like water. ' +
    'Beside the pylon stands something new, a small stone house where the birth of the god’s child is celebrated each year.',
  materials: ['mud brick', 'sandstone', 'limestone for the gate', 'pink granite', 'cedar'],
  modelledOn:
    'The wall and the birth house follow Dendera, where Nectanebo I (380 to 362 BC) built the oldest birth house still standing. The wall there encloses a square of some 280 m a side; the one here, 72 by 90 m, is far smaller. How old the wall at Dendera is remains debated: much of what stands is probably a Roman rebuilding. The temple is the New Kingdom one unchanged.',
  lookFor: [
    { label: 'Wavy courses', note: 'The rows of bricks curve down in one length of wall and up in the next. It may picture the waters round the first land, or help thick brickwork dry and settle; the reason is still argued over.', at: [-18, 8.6, 41.6] },
    { label: 'Stone gate', note: 'The only stone in the wall, with a tall hollow cornice. The brick sections stop on either side of it.', at: [0, 10.4, 42.4] },
    { label: 'Birth house (mammisi)', note: 'It stands across the main axis. Champollion made up the name from Coptic words for “place of birth” in the 1820s.', at: [15.4, 5.0, 17.8] },
    { label: 'Old pylon', note: 'Already a thousand years old. New kings added round it and did not pull it down.', at: [-7, 12.6, 12.4] },
  ],
  build(b) {
    newKingdomTemple(b);
    sacredLake(b, 'new');
    templeStores(b);
    priestsHouses(b);
    enclosure(b, 'new');
    stoneGate(b, 'new', false);
    firstBirthHouse(b, 'new');
    b.box(3.4, 0.08, 20, P.silsilaSandstone, { at: [0, 0, 24] });
    b.sym((s) => { for (const z of [20.5, 27]) { sphinx(b, 3.2, [s * 3.9, 0, z], (-s * Math.PI) / 2); b.collider(3.2, 1.4, { at: [s * 3.9, 0, z] }); } });
    sycamoreFig(b, 7.8, [-13.5, 0, 22], { seed: 4 });
    datePalm(b, 9.5, [21, 0, -8], { seed: 3 });
    datePalm(b, 9, [20, 0, 29], { seed: 11 });
    b.sym((s) => {
      for (const z of [13.9, 43]) {
        b.loose(() => {
          b.cyl(0.09, 2.1, P.palmLog, { at: [s * 2.35, 0, z], segs: 5 });
          b.cone(0.2, 0.55, P.reliefYellow, { at: [s * 2.35, 2.05, z], segs: 5, glow: true, jitter: false });
          b.light([s * 2.35, 0.1, z], 4.5, 0xffb066);
        });
      }
    });
  },
};
