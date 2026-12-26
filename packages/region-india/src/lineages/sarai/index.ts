import type { Lineage } from '@ah/kit';
import { renewedBy } from '../../ends';
import { roadRestHouse } from './01-road-rest-house';
import { pilgrimsHall } from './02-pilgrims-hall';
import { imperialSarai } from './03-imperial-sarai';
import { dharamshala } from './04-dharamshala';
import { dakBungalow } from './05-dak-bungalow';
import { touristBungalow } from './06-tourist-bungalow';
import { pilgrimsHotel } from './07-pilgrims-hotel';

const lineage: Lineage = {
  id: 'sarai',
  name: 'Sarai, Dharamshala and Hotel',
  kind: 'hospitality',
  role: 'A roof for people on the road: a rest house on the royal highway, the hall for pilgrims, the walled inn of the Mughals, a merchant’s gift of rooms, the officers’ bungalow, the state’s hotel and the pilgrims’.',
  plotSize: [38, 40],
  stages: [
    { from: -245, end: renewedBy(420), def: roadRestHouse },
    {
      from: 390,
      builtUntil: 650,
      end: {
        year: 850,
        fate: 'ruin',
        note:
          'By about 635 the Chinese pilgrim Xuanzang found some two thousand monks at Mathura, fewer than Faxian had counted, and in the centuries after him the monasteries emptied. Without monks and donors there was nobody to keep up their guest halls. The date here is a guess.',
      },
      def: pilgrimsHall,
    },
    // stands alone: 90 x 90 on the imperial road, main gate (+Z) south, mosque on the west
    { from: 1575, def: imperialSarai },
    { from: 1850, def: dharamshala },
    // stands alone: 40 x 44
    { from: 1872, def: dakBungalow },
    // stands alone: 44 x 34
    { from: 1974, def: touristBungalow },
    // stands alone: 36 x 32
    { from: 2014, def: pilgrimsHotel },
  ],
};

export default lineage;
