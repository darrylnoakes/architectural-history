import type { Lineage } from '@ah/kit';
import { renewedBy } from '../../ends';
import { logCabins } from './01-log-cabins';
import { alleyHouses } from './02-alley-houses';
import { companyHouses } from './03-company-houses';
import { rowHouses } from './04-row-houses';
import { warHousing } from './05-war-housing';
import { publicHousing } from './06-public-housing';
import { trailerCourt } from './07-trailer-court';
import { gardenApartments } from './08-garden-apartments';
import { fiveOverOne } from './09-five-over-one';

const lineage: Lineage = {
  id: 'row',
  name: 'The Row',
  kind: 'workers',
  role: 'Where those who did the heavy work lived: cabins, alley houses, company rows, public housing, trailers and apartments.',
  plotSize: [26, 16],
  stages: [
    { from: 1745, builtUntil: 1790, end: renewedBy(1810), def: logCabins },
    { from: 1808, builtUntil: 1840, def: alleyHouses },
    { from: 1842, builtUntil: 1870, def: companyHouses },
    { from: 1888, builtUntil: 1915, def: rowHouses },
    { from: 1918, builtUntil: 1920, def: warHousing },
    { from: 1939, builtUntil: 1950, def: publicHousing },
    { from: 1955, builtUntil: 1970, def: trailerCourt },
    { from: 1972, builtUntil: 1985, def: gardenApartments },
    { from: 2019, def: fiveOverOne },
  ],
};

export default lineage;
