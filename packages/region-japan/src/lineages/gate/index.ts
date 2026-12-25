import type { Lineage } from '@ah/kit';
import { ringedDitch } from './01-ringed-ditch';
import { villageGate } from './02-village-gate';
import { masugataGate } from './03-masugata-gate';
import { wardGate } from './04-ward-gate';
import { fireTower } from './05-fire-tower';
import { fireStation } from './06-fire-station';
import { floodGate } from './07-flood-gate';
import { renewedBy } from '../../ends';

const lineage: Lineage = {
  id: 'gate',
  name: 'Moat, Gate and Watch',
  kind: 'defence',
  role: 'What kept the place safe, in a country that seldom walled its towns: ringed ditches, a village moat, the castle town’s trap of stone and timber, and the watch against fire and flood.',
  plotSize: [36, 36],
  stages: [
    { from: -200, builtUntil: 100, end: { year: 250, fate: 'cleared', note: 'In the third century AD the villages with rings of ditches were given up. The ditches silted and were filled with rubbish, and people moved to open settlements, while the chiefs built moated houses of their own apart from them.' }, def: ringedDitch },
    { from: 1380, builtUntil: 1570, end: renewedBy(1612), def: villageGate },
    { from: 1608, builtUntil: 1640, def: masugataGate },
    { from: 1720, builtUntil: 1860, end: renewedBy(1930), def: wardGate },
    { from: 1928, builtUntil: 1955, end: renewedBy(1975), def: fireTower },
    { from: 1965, builtUntil: 1990, def: fireStation },
    { from: 2004, def: floodGate },
  ],
};

export default lineage;
