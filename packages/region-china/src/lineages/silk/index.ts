import type { Lineage } from '@ah/kit';
import { renewedBy } from '../../ends';
import { loomShed } from './01-loom-shed';

const lineage: Lineage = {
  id: 'silk',
  name: 'Silk Works',
  kind: 'work',
  role: 'Jiangnan’s great trade, from a household loom shed and the drawloom to the imperial weaving bureau, the dye works, the steam filature, the state factory, the township workshop and the industrial park.',
  plotSize: [36, 26],
  stages: [{ from: 250, end: renewedBy(800), def: loomShed }],
};

export default lineage;
