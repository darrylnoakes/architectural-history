import type { Lineage } from '@ah/kit';
import { renewedBy } from '../../ends';
import { crossingMarket } from './01-crossing-market';
import { scrollMarket } from './02-scroll-market';
import { freeMarket } from './03-free-market';
import { openShop } from './04-open-shop';
import { plasteredShop } from './05-plastered-shop';
import { departmentStore } from './06-department-store';
import { arcade } from './07-arcade';
import { shoppingCentre } from './08-shopping-centre';

const lineage: Lineage = {
  id: 'market',
  name: 'Market and Shopping Street',
  kind: 'market',
  role: 'Where the town buys and sells: stalls at a crossing, a free market under a castle, open-fronted shops, a department store, a covered arcade and the shopping centre that emptied it.',
  plotSize: [26, 26],
  stages: [
    { from: 760, builtUntil: 950, end: renewedBy(1310), def: crossingMarket },
    { from: 1290, builtUntil: 1450, end: renewedBy(1560), def: scrollMarket },
    { from: 1549, builtUntil: 1590, end: renewedBy(1622), def: freeMarket },
    { from: 1620, builtUntil: 1730, end: renewedBy(1790), def: openShop },
    { from: 1760, builtUntil: 1890, def: plasteredShop },
    // stands alone, 22 x 26 m, on a corner: the side street runs along +X
    { from: 1933, builtUntil: 1938, end: { year: 1990, fate: 'cleared', note: 'Customers had gone to the supermarkets and then to the stores by the station and the ring road. The old store closed and was pulled down, and its site became a car park.' }, def: departmentStore },
    // its arcade roof reaches 2.0 m beyond the front of the plot (edge at z = 15.0, posts at z = 14.6)
    { from: 1961, builtUntil: 1973, def: arcade },
    // stands alone, 120 x 84 m, on the ring road
    { from: 1996, def: shoppingCentre },
  ],
};

export default lineage;
