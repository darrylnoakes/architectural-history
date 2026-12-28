import type { Lineage } from '@ah/kit';
import { fountainSchool } from './01-fountain-school';
import { missionSchool } from './02-mission-school';
import { colonySchool } from './03-colony-school';
import { governmentSchool } from './04-government-school';
import { estateSchool } from './05-estate-school';
import { library } from './06-library';

const lineage: Lineage = {
  id: 'school',
  kind: 'culture',
  name: 'School and Study House',
  role: 'Where children were taught, by whom and in which language.',
  plotSize: [30, 36],
  // the fountain school's plot keeps it for good; every later school stands alone on its own ground, and none has an end
  stages: [
    { from: 1730, builtUntil: 1850, def: fountainSchool },
    // stands alone, 36 x 32: at the edge of the old town
    { from: 1882, builtUntil: 1914, def: missionSchool },
    // stands alone, 32 x 30: on the colony's street
    { from: 1889, builtUntil: 1914, def: colonySchool },
    // stands alone, 44 x 34: on the Jerusalem road
    { from: 1932, builtUntil: 1948, def: governmentSchool },
    // stands alone, 56 x 46: in the estate, its high windows (-Z) to the north
    { from: 1956, builtUntil: 1975, def: estateSchool },
    // stands alone, 46 x 40: between the old town, the colony and the estates
    { from: 2008, def: library },
  ],
};

export default lineage;
