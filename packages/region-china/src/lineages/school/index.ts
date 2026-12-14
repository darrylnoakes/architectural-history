import type { Lineage } from '@ah/kit';
import { renewedBy } from '../../ends';
import { countySchool } from './01-county-school';
import { templeAndSchool } from './02-temple-and-school';
import { greatCompletionHall } from './03-great-completion-hall';
import { academy } from './04-academy';
import { missionCollege } from './05-mission-college';
import { bigRoofBlock } from './06-big-roof-block';
import { museum } from './07-museum';

const lineage: Lineage = {
  id: 'school',
  name: 'Temple of Confucius and School',
  kind: 'culture',
  role: 'Learning as the road to office: the Confucian temple and the prefectural school in one compound, the academy, a mission college, the teaching block of the 1950s and a museum in white walls.',
  plotSize: [40, 56],
  stages: [
    { from: 700, end: renewedBy(1035), def: countySchool },
    { from: 1035, def: templeAndSchool },
    { from: 1474, def: greatCompletionHall },
    { from: 1713, def: academy },
    { from: 1903, builtUntil: 1930, def: missionCollege },
    { from: 1954, builtUntil: 1955, def: bigRoofBlock },
    { from: 2006, def: museum },
  ],
};

export default lineage;
