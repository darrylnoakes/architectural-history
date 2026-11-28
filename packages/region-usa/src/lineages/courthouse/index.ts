import type { Lineage } from '@ah/kit';
import { frontierStockade } from './01-frontier-stockade';
import { greekRevivalCourthouse } from './03-greek-revival-courthouse';
import { victorianCourthouse } from './04-victorian-courthouse';

const lineage: Lineage = {
  id: 'courthouse',
  name: 'The Courthouse',
  kind: 'power',
  role: 'Where the county and the city are governed from: a stockade, a courthouse on the square, a federal building, a civic plaza.',
  plotSize: [44, 44],
  stages: [
    { from: 1756, builtUntil: 1758, def: frontierStockade },
    { from: 1839, def: greekRevivalCourthouse },
    { from: 1871, def: victorianCourthouse },
  ],
};

export default lineage;
