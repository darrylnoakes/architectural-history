import type { Lineage } from '@ah/kit';
import { lenapeFord } from './01-lenape-ford';
import { ropeFerry } from './02-rope-ferry';
import { coveredBridge } from './03-covered-bridge';
import { steelBridge } from './04-steel-bridge';
import { railroadBridge } from './05-railroad-bridge';
import { highwayBridge } from './06-highway-bridge';

// The ford takes no end: the path goes on crossing here, after the Lenape are driven out, until the
// ferry replaces it. The railroad and highway bridges stand on other reaches of the river.
const lineage: Lineage = {
  id: 'crossing',
  name: 'The Crossing',
  kind: 'crossing',
  role: 'Where the old Lenape path meets the river: a ford, a rope ferry, a covered bridge, a steel bridge for the trolley, and on other reaches a railroad bridge and the highway.',
  plotSize: [16, 40],
  river: [-12, 12],
  stages: [
    { from: 1000, def: lenapeFord },
    { from: 1739, def: ropeFerry },
    // covered bridges were the usual crossing until iron and steel trusses took over in the 1870s and 1880s
    { from: 1806, builtUntil: 1880, def: coveredBridge },
    { from: 1896, builtUntil: 1915, def: steelBridge },
    // the branch lines were built out by about 1920; the trail conversion is a revision (2013)
    { from: 1903, builtUntil: 1920, def: railroadBridge },
    { from: 1958, builtUntil: 1975, def: highwayBridge },
  ],
};

export default lineage;
