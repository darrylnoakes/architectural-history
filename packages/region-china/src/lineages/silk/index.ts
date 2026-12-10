import type { Lineage } from '@ah/kit';
import { renewedBy } from '../../ends';
import { loomShed } from './01-loom-shed';
import { drawloomHouse } from './02-drawloom-house';
import { weavingBureau } from './03-weaving-bureau';
import { dyeWorks } from './04-dye-works';
import { filature } from './05-filature';
import { stateSilkFactory } from './06-state-silk-factory';
import { townshipWorkshop } from './07-township-workshop';
import { parkFactory } from './08-park-factory';
import { creativePark } from './09-creative-park';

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
    // stands alone: 50 x 36 by the railway north of the moat
    { from: 1904, builtUntil: 1937, def: filature },
    // stands alone: 50 x 40 to the north-west
    { from: 1958, builtUntil: 1978, def: stateSilkFactory },
    // stands alone: 36 x 26 among the fields
    { from: 1985, builtUntil: 1998, def: townshipWorkshop },
    // stands alone: 60 x 40 in the industrial park
    { from: 1998, def: parkFactory },
    // the state factory of 1958 reused (the same compound)
    { from: 2012, def: creativePark },
  ],
};

export default lineage;
