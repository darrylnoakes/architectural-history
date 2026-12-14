import type { Lineage } from '@ah/kit';
import { renewedBy } from '../../ends';
import { canalWharf } from './01-canal-wharf';
import { customsBarrier } from './02-customs-barrier';
import { launchWharf } from './03-launch-wharf';
import { railwayStation } from './04-railway-station';
import { rebuiltStation } from './05-rebuilt-station';
import { coachStation } from './06-coach-station';
import { highSpeedStation } from './07-high-speed-station';

const lineage: Lineage = {
  id: 'station',
  name: 'Wharf and Station',
  kind: 'transport',
  role: 'How the town reaches the world: the Grand Canal wharf and granary, the Ming customs barrier, the steam-launch wharf of the treaty port, the railway of 1906, the coach station and the high-speed line.',
  plotSize: [40, 24],
  stages: [
    { from: 610, end: renewedBy(1100), def: canalWharf },
    { from: 1429, def: customsBarrier },
    { from: 1896, def: launchWharf },
    // stands alone, 46 x 26, north of the moat (tracks along the back, see 04-railway-station.ts)
    { from: 1906, builtUntil: 1912, def: railwayStation },
    // stands alone on the same ground as the station of 1906
    { from: 1976, builtUntil: 1985, def: rebuiltStation },
    // stands alone, 46 x 30, on the ring road
    { from: 1994, def: coachStation },
    // stands alone, 90 x 50, on new ground at the edge of town (viaduct along the back, ramps at both ends of the front)
    { from: 2011, def: highSpeedStation },
  ],
};

export default lineage;
