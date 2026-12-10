import type { Lineage } from '@ah/kit';
import { engineeringWorks } from './01-engineering-works';
import { industrialUnits } from './02-industrial-units';
import { distributionCentre } from './03-distribution-centre';

const lineage: Lineage = {
  id: 'factory',
  kind: 'work',
  name: 'The Factory',
  role: 'The town’s works away from the river: an engineering works by the railway, then the small units and the great sheds that followed the lorry out to the by-pass.',
  plotSize: [40, 28],
  stages: [
    { from: 1878, builtUntil: 1912, def: engineeringWorks },
    { from: 1982, builtUntil: 2000, def: industrialUnits },
    { from: 2004, def: distributionCentre },
  ],
};

export default lineage;
