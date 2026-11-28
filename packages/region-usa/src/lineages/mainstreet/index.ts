import type { Lineage } from '@ah/kit';
import { tradingPost } from './01-trading-post';
import { marketHouse } from './02-market-house';
import { generalStore } from './03-general-store';
import { castIronBlock1868 } from './04-cast-iron-block';
import { marketHall } from './05-market-hall';
import { departmentStore } from './06-department-store';
import { mainStreetToday } from './09-main-street-today';

const lineage: Lineage = {
  id: 'mainstreet',
  name: 'Main Street',
  kind: 'market',
  role: 'Where the town buys and sells: a trading post, a market house, the store, the department store, and then the shopping center out by the highway.',
  plotSize: [30, 24],
  stages: [
    {
      from: 1705,
      end: {
        year: 1740,
        fate: 'cleared',
        note:
          'After the Walking Purchase of 1737 the Lenape of the Forks of the Delaware were ordered out, and the trade went west with them. ' +
          'Posts like this one were abandoned or pulled down, and the land was surveyed for the new town.',
      },
      def: tradingPost,
    },
    { from: 1755, def: marketHouse },
    { from: 1800, def: generalStore },
    { from: 1868, def: castIronBlock1868 },
    { from: 1889, def: marketHall },
    { from: 1904, def: departmentStore },
    { from: 2014, def: mainStreetToday },
  ],
};

export default lineage;
