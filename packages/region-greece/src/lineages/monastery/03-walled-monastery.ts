import type { BuildingDef } from '@ah/kit';
import { house } from './house';

export const walledMonastery: BuildingDef = {
  id: 'walled-monastery',
  name: 'Behind a high wall',
  style: 'Post-Byzantine fortified monastery',
  date: 'about AD 1620',
  summary:
    'The same church, now in a tight court behind walls seven metres high. The cells stand in two storeys and open on wooden galleries. From outside there are only small high openings and one barred door. ' +
    'Under Ottoman rule a monastery could hold fields, olives and flocks, and paid the treasury for them. The wall could keep out bandits and pirates, though not an army. Stores, a stable and an olive press fill the ground floor. Inside, the church is painted from top to bottom. In 1679 the monks of Agia Moni put their house under the patriarch of Jerusalem.',
  materials: ['rubble and lime mortar', 'timber galleries', 'clay tiles', 'iron-strapped door', 'painted plaster'],
  modelledOn:
    'No single house. The church is still that of Agia Moni near Nafplio. The high wall, the galleries, the loft over the gate and the press are typical of Greek monasteries rebuilt in the 16th and 17th centuries, and their arrangement here is assumed. The paintings are assumed too: Agia Moni has lost its own.',
  revisions: [
    { year: 1822, note: 'In July 1822 an Ottoman army under Mahmud Dramali Pasha marched through the town to Argos. It was beaten on its way back in the pass of Dervenakia, and its remains starved at Corinth that autumn. Here the east wing has lost its roof to fire. The fire at this house is assumed.' },
  ],
  lookFor: [
    { label: 'Blind wall', note: 'Seven metres of rubble with openings only near the top. Nothing at ground level can be forced but the door.', at: [12, 3.4, 18.6] },
    { label: 'Box over the gate', note: 'It stands out over the door on stone brackets. From the loft someone could see who knocked, and drop stones on an attacker.', at: [0, 5.4, 19.6] },
    { label: 'Galleries', note: 'Wooden walks on posts lead to the upper cells. A single stair serves them.', at: [-12.9, 4, 6] },
    { label: 'Olive press', note: 'A wheel crushes the olives in a stone basin. A wooden screw then presses the pulp in flat baskets.', at: [16.8, 1.6, 0.6] },
    { label: 'Painted church', note: 'Shown as plain fields of colour, without figures.', at: [-4, 2.4, -2] },
  ],
  build(b) {
    house(b, b.since(1822) ? 'burnt' : 'walled');
    b.light([0, 0, 19.7], 2.4, 0xffc890);
  },
};
