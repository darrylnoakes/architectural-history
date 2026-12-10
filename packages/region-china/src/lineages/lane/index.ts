import type { Lineage } from '@ah/kit';
import { renewedBy } from '../../ends';
import { rentalRow } from './01-rental-row';
import { weaversRow } from './02-weavers-row';
import { shikumenLane } from './03-shikumen-lane';

const lineage: Lineage = {
  id: 'lane',
  name: 'Lane and Block',
  kind: 'workers',
  role: 'Rooms built in rows to rent or to allot: Song street rooms, a Ming weavers’ row over the canal, a Shanghai-style lane, mill workers’ shanties, and the blocks of the work unit and the resettled village.',
  plotSize: [26, 18],
  stages: [
    { from: 1135, builtUntil: 1270, end: renewedBy(1500), def: rentalRow },
    { from: 1550, builtUntil: 1860, def: weaversRow },
    { from: 1922, builtUntil: 1937, def: shikumenLane },
  ],
};

export default lineage;
