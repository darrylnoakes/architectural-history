import type { Lineage } from '@ah/kit';
import { jinSack, renewedBy } from '../../ends';
import { hanMarket } from './01-han-market';
import { wardMarket } from './02-ward-market';
import { shopStreet } from './03-shop-street';
import { canalArcade } from './04-canal-arcade';
import { pawnshop } from './05-pawnshop';
import { republicanBlock } from './06-republican-block';
import { stateStore } from './07-state-store';
import { mall } from './08-mall';

const lineage: Lineage = {
  id: 'market',
  name: 'Market Street',
  kind: 'market',
  role: 'Where the town buys and sells: a walled Han market, a Tang ward market shut by the gong before sunset, Song streets of open shops, the canal arcade, the pawnshop, the state store and the mall.',
  plotSize: [26, 22],
  stages: [
    { from: 50, builtUntil: 220, end: renewedBy(600), def: hanMarket },
    { from: 700, builtUntil: 850, end: jinSack, def: wardMarket },
    { from: 1135, builtUntil: 1270, end: renewedBy(1500, 60), def: shopStreet },
    { from: 1520, def: canalArcade },
    { from: 1760, builtUntil: 1910, def: pawnshop },
    { from: 1925, builtUntil: 1937, def: republicanBlock },
    { from: 1956, builtUntil: 1978, def: stateStore },
    // stands alone: a 70 x 60 m plot in the new district
    { from: 2010, def: mall },
  ],
};

export default lineage;
