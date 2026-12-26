import { P, type Lineage } from '@ah/kit';
import { renewedBy } from '../../ends';
import { reedBoats } from './01-reed-boats';
import { templeQuay } from './02-temple-quay';
import { riverPort } from './03-river-port';
import { spiceLanding } from './04-spice-landing';
import { sailLanding } from './05-sail-landing';
import { railwayBridge } from './06-railway-bridge';
import { barrage } from './07-barrage';
import { cruiseDock } from './08-cruise-dock';

const lineage: Lineage = {
  id: 'harbour',
  kind: 'crossing',
  name: 'Landing, Ferry and Bridge',
  role: 'The Nile is the main road of Egypt: here its boats land, its ferry crosses, and in the end a railway bridge and a barrage span it.',
  plotSize: [30, 150],
  ground: P.desertSand,
  // the town's bank is at -Z; the river flows toward +X
  river: [-55, 55],
  stages: [
    { from: -3500, end: renewedBy(-1400), def: reedBoats },
    { from: -1400, end: renewedBy(-50), def: templeQuay },
    { from: -50, end: renewedBy(1200), def: riverPort },
    { from: 1200, end: renewedBy(1790), def: spiceLanding },
    { from: 1790, end: renewedBy(1985), def: sailLanding },
    // these two stand on plots of their own, east and west of the town, and are kept for good
    { from: 1897, def: railwayBridge },
    { from: 1930, def: barrage },
    { from: 1985, def: cruiseDock },
  ],
};

export default lineage;
