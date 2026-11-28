import type { Lineage } from '@ah/kit';
import { renewedBy } from '../../ends';
import { logChurch } from './01-log-church';
import { meetingHouse } from './02-meeting-house';
import { steepledChurch } from './03-steepled-church';
import { gothicRevivalChurch } from './04-gothic-revival-church';
import { onionDomedChurch } from './05-onion-domed-church';
import { modernSynagogue } from './06-modern-synagogue';
import { megachurch } from './07-megachurch';

/*
 * Not one church growing but seven congregations, each building in its own manner on its own lot.
 * The log union church is replaced on the main plot by the steepled church; every other stage
 * stands alone, on a plot of its own, and survives.
 */
const lineage: Lineage = {
  id: 'church',
  name: 'The Churches',
  kind: 'worship',
  role: 'No one church but many: Lutherans and Reformed, Quakers, Episcopalians, Greek Catholics, Jews and a congregation of the highway, each building in its own manner on its own lot.',
  plotSize: [26, 40],
  stages: [
    { from: 1745, def: logChurch, end: renewedBy(1806) },
    // Friends built meeting houses on the doubled plan for nearly a century after Buckingham (1768)
    { from: 1768, builtUntil: 1860, def: meetingHouse },
    { from: 1806, builtUntil: 1850, def: steepledChurch },
    { from: 1867, builtUntil: 1900, def: gothicRevivalChurch },
    { from: 1906, builtUntil: 1930, def: onionDomedChurch },
    { from: 1959, builtUntil: 1975, def: modernSynagogue },
    { from: 1996, def: megachurch },
  ],
};

export default lineage;
