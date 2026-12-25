import type { Lineage } from '@ah/kit';
import { renewedBy } from '../../ends';
import { madrasa } from './01-madrasa';
import { museum } from './02-museum';
import { college } from './03-college';
import { nationalSchool } from './04-national-school';
import { interCollege } from './05-inter-college';
import { privateCollege } from './06-private-college';

const lineage: Lineage = {
  id: 'school',
  name: 'School, College and Museum',
  kind: 'culture',
  role: 'Where learning is housed, from the first building made for it: a madrasa by the mosque, a museum in carved stone, a college with domes, a national school, and concrete classrooms by the thousand.',
  plotSize: [44, 40],
  stages: [
    { from: 1390, builtUntil: 1700, end: renewedBy(1880), def: madrasa },
    { from: 1874, builtUntil: 1885, def: museum },
    { from: 1896, builtUntil: 1925, def: college },
    { from: 1909, builtUntil: 1938, def: nationalSchool },
    { from: 1962, builtUntil: 1995, def: interCollege },
    { from: 2008, def: privateCollege },
  ],
};

export default lineage;
