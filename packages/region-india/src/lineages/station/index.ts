import type { Lineage } from '@ah/kit';
import { renewedBy } from '../../ends';
import { postHouse } from './01-post-house';
import { tongaStand } from './02-tonga-stand';
import { branchStation } from './03-branch-station';
import { junctionStation } from './04-junction-station';
import { busStand } from './05-bus-stand';
import { tollPlaza } from './06-toll-plaza';

/* The brief for this lineage is in docs/LINEAGES-india.md, "station". One file per stage, listed here. */
const lineage: Lineage = {
  id: 'station',
  name: 'Road Post and Station',
  kind: 'transport',
  role: 'Where a journey is broken: the relay post of the imperial road, a stand for carts and pony carriages, two railway stations, the bus stand and the toll plaza of the expressway.',
  plotSize: [40, 30],
  stages: [
    { from: 1545, builtUntil: 1700, end: renewedBy(1860), def: postHouse },
    { from: 1845, end: renewedBy(1956), def: tongaStand },
    // stands alone: 46 x 26, one metre-gauge track along the back
    { from: 1875, def: branchStation },
    // stands alone: 80 x 40, two broad-gauge tracks through the plot
    { from: 1904, def: junctionStation },
    // stands alone: 50 x 40 on the highway
    { from: 1956, def: busStand },
    // stands alone: 70 x 44 across the expressway, traffic along z
    { from: 2012, def: tollPlaza },
  ],
};

export default lineage;
