import type { Lineage } from '@ah/kit';
import { renewedBy } from '../../ends';
import { lakeLanding } from './01-lake-landing';
import { castleHarbour } from './02-castle-harbour';
import { lakeStation } from './03-lake-station';
import { throughStation } from './04-through-station';
import { concreteStation } from './05-concrete-station';
import { shinkansenStation } from './06-shinkansen';
import { bridgeStation } from './07-bridge-station';

const lineage: Lineage = {
  id: 'station',
  name: 'Harbour and Station',
  kind: 'transport',
  role: 'How the town reaches the world: boats drawn up on the shore, the castle’s harbour, the station where trains met the lake steamers, the main line and the Shinkansen.',
  plotSize: [44, 30],
  stages: [
    { from: 900, end: renewedBy(1625), def: lakeLanding },
    { from: 1610, end: { year: 1905, fate: 'cleared', note: 'Once goods and passengers went by rail the harbour had little to do; the sheds came down and the basin was given up' }, def: castleHarbour },
    { from: 1882, def: lakeStation },
    { from: 1889, end: renewedBy(1950), def: throughStation },
    { from: 1931, end: renewedBy(2010), def: concreteStation },
    { from: 1964, def: shinkansenStation },
    { from: 2007, def: bridgeStation },
  ],
};

export default lineage;
