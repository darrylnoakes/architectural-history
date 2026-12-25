import type { Lineage } from '@ah/kit';
import { keyholeTomb } from './01-keyhole-tomb';
import { districtOffice } from './02-district-office';

const lineage: Lineage = {
  id: 'office',
  name: 'Tomb, Office and Town Hall',
  kind: 'power',
  role: 'Who rules the place, and what they build to show it: a chief’s keyhole tomb, a district office on the Chinese model, the magistrate, the county, and three generations of town hall.',
  plotSize: [40, 44],
  stages: [
    { from: 360, def: keyholeTomb },
    { from: 710, def: districtOffice },
  ],
};

export default lineage;
