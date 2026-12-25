import type { Lineage } from '@ah/kit';
import { renewedBy } from '../../ends';
import { templeSchool } from './01-temple-school';
import { domainSchool } from './02-domain-school';

const lineage: Lineage = {
  id: 'school',
  name: 'School and Library',
  kind: 'culture',
  role: 'Who was taught, and where: a room in a priest’s house, the domain’s school for samurai, a tower built by townsmen for their children, long timber and concrete schools, and a museum in the hills.',
  plotSize: [40, 44],
  stages: [
    { from: 1760, end: renewedBy(1880), def: templeSchool },
    { from: 1799, builtUntil: 1860, end: { year: 1873, fate: 'cleared', note: 'x' }, def: domainSchool },
  ],
};

export default lineage;
