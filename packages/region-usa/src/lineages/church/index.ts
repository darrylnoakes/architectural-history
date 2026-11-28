import type { Lineage } from '@ah/kit';
import { renewedBy } from '../../ends';
import { logChurch } from './01-log-church';
import { meetingHouse } from './02-meeting-house';
import { steepledChurch } from './03-steepled-church';
import { gothicRevivalChurch } from './04-gothic-revival-church';
import { onionDomedChurch } from './05-onion-domed-church';
import { modernSynagogue } from './06-modern-synagogue';
import { megachurch } from './07-megachurch';

const lineage: Lineage = {
  id: 'church',
  name: 'The Churches',
  kind: 'worship',
  role: 'No one church but many: each congregation builds its own, in its own manner, on its own lot.',
  plotSize: [26, 40],
  stages: [
    { from: 1745, def: logChurch, end: renewedBy(1806) },
    { from: 1768, def: meetingHouse },
    { from: 1806, def: steepledChurch },
    { from: 1867, def: gothicRevivalChurch },
    { from: 1906, def: onionDomedChurch },
    { from: 1959, def: modernSynagogue },
    { from: 1996, def: megachurch },
  ],
};

export default lineage;
