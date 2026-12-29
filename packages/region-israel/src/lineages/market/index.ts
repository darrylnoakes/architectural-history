import type { Lineage } from '@ah/kit';
import { assyria733, quake1068 } from '../../ends';
import { pillaredStorehouse } from './01-pillared-storehouse';
import { columnStreet } from './02-column-street';
import { shopRows } from './03-shop-rows';
import { vaultedSuq } from './04-vaulted-suq';
import { marketHall } from './05-market-hall';
import { shoppingCentre } from './06-shopping-centre';
import { mall } from './07-mall';

const lineage: Lineage = {
  id: 'market',
  kind: 'market',
  name: 'Storehouse, Suq and Mall',
  role: 'Where grain was stored and goods were sold, from the king’s storehouse to the mall in its car park.',
  plotSize: [34, 40],
  stages: [
    { from: -880, end: assyria733, def: pillaredStorehouse },
    {
      from: 220,
      builtUntil: 330,
      end: {
        year: 749,
        fate: 'ruin',
        note:
          'Lydda shrank after the caliph’s son Sulayman founded Ramla, 3 km away, about 715, and by one account moved its people there. The earthquake of 749 threw down colonnaded streets in the Jordan valley. How much fell on this plain is uncertain, and the year stands for a slow decline: columns and slabs were carried off for new building.',
      },
      def: columnStreet,
    },
    { from: 740, builtUntil: 985, end: quake1068, def: shopRows },
    { from: 1330, builtUntil: 1850, def: vaultedSuq },
    { from: 1935, builtUntil: 1948, def: marketHall },
    { from: 1960, builtUntil: 1975, def: shoppingCentre },
    { from: 1995, def: mall },
  ],
};

export default lineage;
