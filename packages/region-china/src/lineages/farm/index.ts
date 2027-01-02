import type { Lineage } from '@ah/kit';
import { renewedBy, taipingWar } from '../../ends';
import { pileFarm } from './01-pile-farm';
import { hanFarmstead } from './02-han-farmstead';
import { polderFarm } from './03-polder-farm';
import { mulberryFarm } from './04-mulberry-farm';
import { resettledFarm } from './05-resettled-farm';
import { commune } from './06-commune';
import { newFarmhouse } from './07-new-farmhouse';
import { villaFarmhouse } from './08-villa-farmhouse';

const lineage: Lineage = {
  id: 'farm',
  name: 'Rice and Mulberry Farm',
  kind: 'farm',
  role: 'The paddy fields and mulberry dykes that fed and clothed the town: a farm on piles, a Han farmstead, a polder with a chain pump, a silkworm farm, resettlement after the war, the commune, the farmer’s new house and his villa.',
  plotSize: [34, 30],
  stages: [
    { from: -600, end: renewedBy(-100, 90), def: pileFarm },
    { from: 100, end: renewedBy(850, 80), def: hanFarmstead },
    { from: 880, end: renewedBy(1550, 50), def: polderFarm },
    { from: 1550, end: taipingWar, def: mulberryFarm },
    { from: 1866, def: resettledFarm },
    { from: 1958, def: commune },
    { from: 1984, def: newFarmhouse },
    { from: 1997, def: villaFarmhouse },
  ],
};

export default lineage;
