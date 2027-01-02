import type { Lineage } from '@ah/kit';
import { renewedBy } from '../../ends';
import { rentalRow } from './01-rental-row';
import { weaversRow } from './02-weavers-row';
import { shikumenLane } from './03-shikumen-lane';
import { strawHuts } from './04-straw-huts';
import { workersVillage } from './05-workers-village';
import { workUnitBlock } from './06-work-unit-block';
import { resettlementEstate } from './07-resettlement-estate';

const lineage: Lineage = {
  id: 'lane',
  name: 'Lane and Block',
  kind: 'workers',
  role: 'Rooms built in rows to rent or to allot: Song street rooms, a Ming weavers’ row over the canal, a Shanghai-style lane, mill workers’ shanties, and the blocks of the work unit and the resettled village.',
  plotSize: [26, 18],
  stages: [
    { from: 1135, builtUntil: 1270, end: renewedBy(1500, 110), def: rentalRow },
    { from: 1550, builtUntil: 1860, def: weaversRow },
    { from: 1922, builtUntil: 1937, def: shikumenLane },
    {
      from: 1934,
      builtUntil: 1949,
      end: {
        year: 1958,
        fate: 'cleared',
        note: 'From the late 1950s the huts by the mills were pulled down and their people moved, in stages, into the new workers’ villages and into rooms in the old lanes; here they go in 1958, though in many towns some lasted into the 1960s.',
      },
      def: strawHuts,
    },
    // stands alone: 44 x 24 m on new ground north or west of the old town
    { from: 1953, builtUntil: 1960, def: workersVillage },
    // stands alone: 44 x 14 m inside a factory compound north or west of the old town
    { from: 1975, builtUntil: 1988, def: workUnitBlock },
    // stands alone: 44 x 30 m at the edge of the new district, road along +Z, gate at the +X end
    { from: 2006, def: resettlementEstate },
  ],
};

export default lineage;
