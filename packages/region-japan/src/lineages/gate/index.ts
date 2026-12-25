import type { Lineage } from '@ah/kit';
import { ringedDitch } from './01-ringed-ditch';

const lineage: Lineage = {
  id: 'gate',
  name: 'Moat, Gate and Watch',
  kind: 'defence',
  role: 'What kept the place safe, in a country that did not wall its towns: ringed ditches, a village moat, the castle town’s trap of stone and timber, and the watch against fire and flood.',
  plotSize: [36, 36],
  stages: [
    { from: -200, builtUntil: 100, end: { year: 250, fate: 'cleared', note: 'In the third century AD the villages with rings of ditches were given up. The ditches silted and were filled with rubbish, and people moved to open settlements, while the chiefs built moated houses of their own apart from them.' }, def: ringedDitch },
  ],
};

export default lineage;
