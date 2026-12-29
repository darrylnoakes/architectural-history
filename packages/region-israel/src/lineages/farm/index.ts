import type { Lineage } from '@ah/kit';
import { babylon586, renewedBy, revolt135, war1948 } from '../../ends';
import { terracedFarm } from './01-terraced-farm';
import { towerFarm } from './02-tower-farm';
import { monasteryFarm } from './03-monastery-farm';
import { villageFarm } from './04-village-farm';
import { templerFarm } from './05-templer-farm';
import { trainingFarm } from './06-training-farm';
import { stockade } from './07-stockade';
import { kibbutzFarm } from './08-kibbutz-farm';

const lineage: Lineage = {
  id: 'farm',
  kind: 'farm',
  name: 'Farmstead, Colony and Kibbutz',
  role: 'Those who worked the land round the town, and the new kinds of village they invented.',
  plotSize: [36, 36],
  stages: [
    { from: -720, builtUntil: -620, end: babylon586, def: terracedFarm },
    { from: 40, builtUntil: 60, end: revolt135, def: towerFarm },
    { from: 480, builtUntil: 580, def: monasteryFarm, end: { year: 800, fate: 'ruin', note: 'The monks had gone by about 700. Farming families lived on in the rooms for some generations, and then the place was left.' } },
    { from: 1700, builtUntil: 1935, end: war1948, def: villageFarm },
    { from: 1903, def: templerFarm },
    { from: 1909, def: trainingFarm },
    { from: 1937, builtUntil: 1939, end: renewedBy(1950), def: stockade },
    { from: 1950, def: kibbutzFarm },
  ],
};

export default lineage;
