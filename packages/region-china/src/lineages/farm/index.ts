import type { Lineage } from '@ah/kit';
import { renewedBy } from '../../ends';
import { pileFarm } from './01-pile-farm';
import { hanFarmstead } from './02-han-farmstead';

const lineage: Lineage = {
  id: 'farm',
  name: 'Rice and Mulberry Farm',
  kind: 'farm',
  role: 'The paddy fields and mulberry dykes that fed and clothed the town: a farm on piles, a Han farmstead, a polder with a chain pump, a silkworm farm, resettlement after the war, the commune and the farmer’s new house.',
  plotSize: [34, 30],
  stages: [
    { from: -600, end: renewedBy(-100), def: pileFarm },
    { from: 100, end: renewedBy(850), def: hanFarmstead },
  ],
};

export default lineage;
