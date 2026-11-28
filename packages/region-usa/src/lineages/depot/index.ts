import type { Lineage } from '@ah/kit';
import { canalLock } from './01-canal-lock';
import { railroadDepot } from './02-railroad-depot';
import { victorianStation } from './03-victorian-station';
import { gasStation } from './04-gas-station';

const lineage: Lineage = {
  id: 'depot',
  name: 'The Depot',
  kind: 'transport',
  role: 'How goods and people arrive: by canal boat, by train, by car and by air.',
  plotSize: [40, 24],
  stages: [
    { from: 1829, builtUntil: 1840, def: canalLock },
    { from: 1855, builtUntil: 1875, def: railroadDepot },
    { from: 1889, builtUntil: 1910, def: victorianStation },
    // on a plot of its own by the highway; the station of 1889 stays in use on the main plot
    { from: 1937, builtUntil: 1960, def: gasStation },
  ],
};

export default lineage;
