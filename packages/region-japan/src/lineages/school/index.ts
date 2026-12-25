import type { Lineage } from '@ah/kit';
import { renewedBy } from '../../ends';
import { templeSchool } from './01-temple-school';
import { domainSchool } from './02-domain-school';
import { towerSchool } from './03-tower-school';
import { longSchool } from './04-long-school';
import { voriesSchool } from './05-vories-school';
import { slabSchool } from './06-slab-school';
import { hillMuseum } from './07-hill-museum';

const lineage: Lineage = {
  id: 'school',
  name: 'School and Library',
  kind: 'culture',
  role: 'Who was taught, and where: a room in a priest’s house, the domain’s school for samurai, a tower built by townsmen for their children, long timber and concrete schools, and a museum in the hills.',
  plotSize: [40, 44],
  stages: [
    // schools of this kind went on opening until the Education Law of 1872
    { from: 1760, end: renewedBy(1880), def: templeSchool },
    { from: 1799, builtUntil: 1860, end: { year: 1873, fate: 'cleared', note: 'The domain was abolished in 1871 and its school closed with it. Samurai lost their stipends and their separate schooling, and buildings of this kind were sold, moved or pulled down. The hall at Hikone survived and was moved into the town in 1923.' }, def: domainSchool },
    { from: 1874, builtUntil: 1885, def: towerSchool },
    { from: 1908, builtUntil: 1936, end: { year: 1985, fate: 'cleared', note: 'The last ranges of the timber school were pulled down and its pupils moved to a concrete one. Few timber schools of this kind were left in use by then.' }, def: longSchool },
    { from: 1937, builtUntil: 1938, def: voriesSchool },
    { from: 1966, builtUntil: 1981, def: slabSchool },
    { from: 1997, def: hillMuseum },
  ],
};

export default lineage;
