import { P, type Lineage } from '@ah/kit';
import { renewedBy } from '../../ends';
import { basinDike } from './01-basin-dike';
import { shadufGarden } from './02-shaduf-garden';
import { nilometer } from './03-nilometer';
import { saqiya } from './04-saqiya';
import { pumpHouse } from './05-pump-house';
import { waterTower } from './06-water-tower';

const lineage: Lineage = {
  id: 'water',
  kind: 'work',
  name: 'Dike, Well and Waterworks',
  role: 'How the town gets its water: first by waiting for the flood behind a dike, then by lifting the river a little higher with each new machine.',
  plotSize: [28, 28],
  ground: P.desertSand,
  stages: [
    { from: -2900, end: renewedBy(-1350), def: basinDike },
    { from: -1350, end: renewedBy(1000), def: shadufGarden },
    { from: -250, builtUntil: 100, def: nilometer },
    {
      from: 1000,
      builtUntil: 1905,
      end: {
        year: 1975,
        fate: 'ruin',
        note: 'By the 1970s diesel pumps did the work. The High Dam had ended the flood in 1964 and kept the canals full all year, so a pump on wheels could be set down at any field. The well was left to fill up, and the wheel rotted beside a new ditch lined with concrete.',
      },
      def: saqiya,
    },
    {
      from: 1869,
      builtUntil: 1905,
      end: {
        year: 1935,
        fate: 'ruin',
        note: 'After the barrage at Nag Hammadi was finished in 1930 its canals brought water to the cane by gravity in the low season, and electric pumps served the rest. The boilers went for scrap and the roof was taken off.',
      },
      def: pumpHouse,
    },
    { from: 1935, def: waterTower },
  ],
};

export default lineage;
