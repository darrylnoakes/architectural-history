import type { Lineage } from '@ah/kit';
import { lenapeFord } from './01-lenape-ford';
import { ropeFerry } from './02-rope-ferry';
import { coveredBridge } from './03-covered-bridge';
import { steelBridge } from './04-steel-bridge';
import { railroadBridge } from './05-railroad-bridge';
import { highwayBridge } from './06-highway-bridge';

const lineage: Lineage = {
  id: 'crossing',
  name: 'The Crossing',
  kind: 'crossing',
  role: 'How the river is crossed where the old path meets it: a ford, a ferry, a covered bridge, steel and concrete.',
  plotSize: [16, 40],
  river: [-12, 12],
  stages: [
    { from: 1000, def: lenapeFord },
    { from: 1739, def: ropeFerry },
    { from: 1806, def: coveredBridge },
    { from: 1896, def: steelBridge },
    { from: 1903, def: railroadBridge },
    { from: 1958, def: highwayBridge },
  ],
};

export default lineage;
