import type { BuildingDef } from '@ah/kit';
import { house, visitors } from './house';

export const closedMonastery: BuildingDef = {
  id: 'closed-monastery',
  name: 'Closed by decree',
  style: 'Post-Byzantine monastery, partly ruined',
  date: 'closed 1833, shown about 1835',
  summary:
    'The same house without its monks. In the autumn of 1833 the regents who ruled for the young King Otto closed every men’s monastery with fewer than six monks: 412 of about 560 by the usual count, though others differ. Early in 1834 all but three convents followed. The land went to the state. ' +
    'Two wings have lost their roofs, and cattle graze in the court. The church serves the nearest village and has been given a bell, which it could not easily have had before. A room by the gate is a school.',
  materials: ['rubble', 'squared stone framed in brick', 'clay tiles', 'cut stone for the bell arch'],
  modelledOn:
    'No single house: the ruined wings, the school and the bell arch are assumed, as what became of many. Agia Moni near Nafplio, whose church this is, went another way. Local histories say that it was abandoned under the later Ottomans, passed to a private owner after independence, and was founded again in 1875.',
  revisions: [
    { year: 1965, note: 'Nuns have moved in. The fallen wings are rebuilt and whitened under red machine-made tiles, and roses grow in the court. Several old houses in Greece became convents in the 20th century. Agia Moni is a convent today. The year and the roses are assumed.' },
    { year: 1985, note: 'Solar water heaters stand on the north wing, and visitors leave their cars at the gate. The year is assumed.' },
  ],
  lookFor: [
    { label: 'Roofless cells', note: 'Once the tiles go, rain opens the rubble walls and they fall from the top.', at: [6, 3, -16.2] },
    { label: 'Kept church', note: 'A church in use was mended, while the buildings round it were left.', at: [0, 7.4, 2] },
    { label: 'Bell arch', note: 'A wall with one opening for a bell, set over the west door. Small Greek churches often have one in place of a tower.', at: [0, 6.6, 5.5] },
    { label: 'School room', note: 'Benches in the old wing by the gate. A law of 1834 made primary schools the duty of the communes. This one, in a borrowed room, is assumed.', at: [-9, 1.4, 16] },
  ],
  build(b) {
    house(b, b.since(1965) ? 'convent' : 'closed');
    b.light([0, 0, 19.7], 2.4, 0xffc890);
    if (b.since(1985)) visitors(b);
  },
};
