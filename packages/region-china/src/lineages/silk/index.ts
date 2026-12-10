import type { Lineage } from '@ah/kit';
import { renewedBy } from '../../ends';
import { loomShed } from './01-loom-shed';
import { drawloomHouse } from './02-drawloom-house';
import { weavingBureau } from './03-weaving-bureau';
import { dyeWorks } from './04-dye-works';

const lineage: Lineage = {
  id: 'silk',
  name: 'Silk Works',
  kind: 'work',
  role: 'Jiangnan’s great trade, from a household loom shed and the drawloom to the imperial weaving bureau, the dye works, the steam filature, the state factory, the township workshop and the industrial park.',
  plotSize: [36, 26],
  stages: [
    { from: 250, end: renewedBy(800), def: loomShed },
    { from: 1145, builtUntil: 1270, end: renewedBy(1450), def: drawloomHouse },
    { from: 1400, builtUntil: 1700, def: weavingBureau },
    { from: 1720, def: dyeWorks },
  ],
};

export default lineage;
