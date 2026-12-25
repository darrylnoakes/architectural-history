import type { Lineage } from '@ah/kit';
import { renewedBy } from '../../ends';
import { footSoldiersRow } from './01-foot-soldiers-row';
import { backTenement } from './02-back-tenement';

const lineage: Lineage = {
  id: 'nagaya',
  name: 'Row House and Danchi',
  kind: 'workers',
  role: 'Homes built in rows for people who did not choose them: the lord’s foot soldiers, tenants in a back alley, mill girls in a dormitory, families in the first concrete flats, and buyers in a tower by the station.',
  plotSize: [26, 18],
  stages: [
    { from: 1610, builtUntil: 1690, def: footSoldiersRow },
    { from: 1700, builtUntil: 1860, end: renewedBy(1935), def: backTenement },
  ],
};

export default lineage;
