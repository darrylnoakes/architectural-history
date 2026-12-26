import { P, type Lineage } from '@ah/kit';
import { millsClosed1845, renewedBy } from '../../ends';
import { vatBrewery } from './01-vat-brewery';
import { faienceWorks } from './02-faience-works';
import { weavingHouse } from './03-weaving-house';
import { sugarPress } from './04-sugar-press';
import { jarKilns } from './05-jar-kilns';
import { cottonMill } from './06-cotton-mill';
import { sugarFactory } from './07-sugar-factory';
import { smelter } from './08-smelter';

const lineage: Lineage = {
  id: 'works',
  kind: 'work',
  name: 'Workshop and Factory',
  role: 'Things made for more than one household: beer and pots, blue glaze, cloth, sugar and water jars, then cotton by order of the state, sugar by steam, and metal from the power of the dam.',
  plotSize: [36, 36],
  ground: P.desertSand,
  stages: [
    { from: -3500, end: renewedBy(-1370), def: vatBrewery },
    { from: -1370, end: renewedBy(500), def: faienceWorks },
    { from: 500, end: renewedBy(1250), def: weavingHouse },
    {
      from: 1250,
      end: {
        year: 1420,
        fate: 'ruin',
        note:
          'The sugar trade of Upper Egypt shrank from the later fourteenth century. Plague took the hands, water wheels and canals fell into ruin, the sultans forced their own sugar on the merchants, and Cyprus and later Madeira sold it cheaper. The historian al-Maqrizi, writing about 1420, describes the loss of much of the trade; the year here is a convention.',
      },
      def: sugarPress,
    },
    { from: 1650, def: jarKilns },
    { from: 1828, end: millsClosed1845, def: cottonMill },
    { from: 1896, def: sugarFactory },
    { from: 1975, def: smelter },
  ],
};

export default lineage;
