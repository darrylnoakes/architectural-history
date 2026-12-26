import type { Lineage } from '@ah/kit';
import { renewedBy } from '../../ends';
import { fordAndFerry } from './01-ford-and-ferry';
import { brickLanding } from './02-brick-landing';
import { bridgeOfBoats } from './03-bridge-of-boats';
import { ironBridge } from './04-iron-bridge';
import { roadBridge } from './05-road-bridge';
import { expresswayBridge } from './06-expressway-bridge';

/* The brief for this lineage is in docs/LINEAGES-india.md, "bridge". One file per stage, listed here. */
const lineage: Lineage = {
  id: 'bridge',
  name: 'Ferry and Bridge',
  kind: 'crossing',
  role: 'How the road crosses the river: a ford and a ferry, a bridge of boats taken up before every flood, the iron girders of the railway, and concrete.',
  plotSize: [18, 60],
  river: [-24, 24],
  stages: [
    { from: -600, end: renewedBy(200), def: fordAndFerry },
    { from: 140, builtUntil: 1500, end: renewedBy(1590), def: brickLanding },
    { from: 1570, builtUntil: 1880, end: renewedBy(1900), def: bridgeOfBoats },
    { from: 1884, def: ironBridge },
    { from: 1962, def: roadBridge },
    { from: 2012, def: expresswayBridge },
  ],
};

export default lineage;
