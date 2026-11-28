import type { Lineage } from '@ah/kit';
import { dispossession, renewedBy } from '../../ends';
import { threeSistersGarden } from './01-three-sisters-garden';
import { settlersFarm } from './02-settlers-farm';
import { bankBarnFarm } from './03-bank-barn-farm';
import { dairyFarm } from './04-dairy-farm';

const lineage: Lineage = {
  id: 'farm',
  name: 'The Farm',
  kind: 'farm',
  role: 'The farm at the edge of the town, from Lenape gardens to the Pennsylvania barn.',
  plotSize: [34, 30],
  stages: [
    { from: 1000, end: dispossession, def: threeSistersGarden },
    { from: 1745, builtUntil: 1780, end: renewedBy(1810), def: settlersFarm },
    { from: 1795, builtUntil: 1890, def: bankBarnFarm },
    { from: 1925, def: dairyFarm },
  ],
};

export default lineage;
