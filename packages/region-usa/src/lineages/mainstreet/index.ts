import type { Lineage } from '@ah/kit';
import { tradingPost } from './01-trading-post';
import { marketHouse } from './02-market-house';
import { generalStore } from './03-general-store';
import { castIronBlock1868 } from './04-cast-iron-block';
import { marketHall } from './05-market-hall';
import { departmentStore } from './06-department-store';
import { shoppingCenter } from './07-shopping-center';
import { shoppingMall } from './08-shopping-mall';
import { mainStreetToday } from './09-main-street-today';

const lineage: Lineage = {
  id: 'mainstreet',
  name: 'Main Street',
  kind: 'market',
  role: 'Where the town buys and sells: a trading post, a market house in the street, the store and the department store, then the shopping center and the mall out by the highway, and back to a restored Main Street.',
  plotSize: [30, 24],
  stages: [
    {
      from: 1705,
      end: {
        year: 1740,
        fate: 'cleared',
        note:
          'After the Walking Purchase of 1737 the land of the Forks of the Delaware was surveyed and sold to settlers, the Lenape were pushed off it (in 1742 they were ordered to leave altogether), and the trade went west with them. ' +
          'Posts like this one were abandoned or pulled down, and the land was surveyed for the new town.',
      },
      def: tradingPost,
    },
    { from: 1755, def: marketHouse },
    { from: 1800, def: generalStore },
    { from: 1868, def: castIronBlock1868 },
    // indoor market houses went up in Pennsylvania towns from the 1880s until about the First World War
    { from: 1889, builtUntil: 1915, def: marketHall },
    { from: 1904, builtUntil: 1930, def: departmentStore },
    { from: 1957, def: shoppingCenter },
    // after the middle 2000s hardly any new enclosed malls were opened in the country
    { from: 1976, builtUntil: 2006, def: shoppingMall },
    // the same building as the block of 1868, restored (shares its geometry, see shared.ts)
    { from: 2014, def: mainStreetToday },
  ],
};

export default lineage;
