import type { Lineage } from '@ah/kit';
import { renewedBy } from '../../ends';
import { crossingMarket } from './01-crossing-market';
import { scrollMarket } from './02-scroll-market';
import { freeMarket } from './03-free-market';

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
  ],
};

export default lineage;
