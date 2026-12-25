import type { Lineage } from '@ah/kit';
import { renewedBy } from '../../ends';
import { lakeLanding } from './01-lake-landing';
import { castleHarbour } from './02-castle-harbour';
import { lakeStation } from './03-lake-station';
import { throughStation } from './04-through-station';

const lineage: Lineage = {
  id: 'station',
  name: 'Harbour and Station',
  kind: 'transport',
  role: 'How the town reaches the world: boats drawn up on the shore, the castle’s harbour, the station where trains met the lake steamers, the main line and the Shinkansen.',
  plotSize: [44, 30],
  stages: [
    { from: 900, end: renewedBy(1625), def: lakeLanding },
    { from: 1610, end: { year: 1905, fate: 'cleared', note: 'x' }, def: castleHarbour },
    { from: 1882, def: lakeStation },
    { from: 1889, end: renewedBy(1950), def: throughStation },
  ],
};

export default lineage;
