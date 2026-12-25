import type { Lineage } from '@ah/kit';
import { renewedBy } from '../../ends';
import { keyholeTomb } from './01-keyhole-tomb';
import { districtOffice } from './02-district-office';
import { townOffice } from './03-town-office';
import { countyOffice } from './04-county-office';
import { townHall } from './05-town-hall';
import { cityHall } from './06-city-hall';
import { timberCityHall } from './07-timber-city-hall';

/*
 * The tomb stands alone (64 x 104) among the fields and one plot keeps it for good. The district office
 * is at the old crossing. The town office, the county office (which keeps the storehouse and the pine)
 * and the town hall follow one another on the hero plot (40 x 44). The city halls stand alone
 * (48 x 36 and 60 x 42) on new ground.
 */

const lineage: Lineage = {
  id: 'office',
  name: 'Tomb, Office and Town Hall',
  kind: 'power',
  role: 'Who rules the place, and what they build to show it: a chief’s keyhole tomb, a district office on the Chinese model, the lord’s magistrate, the Meiji county, and three generations of town and city hall.',
  plotSize: [40, 44],
  stages: [
    // the largest tombs of Omi are of the fourth and fifth centuries; small round ones follow
    { from: 360, builtUntil: 530, def: keyholeTomb },
    {
      from: 710,
      builtUntil: 850,
      end: {
        year: 960,
        fate: 'cleared',
        note:
          'In the tenth century the court let each provincial governor raise the taxes as he saw fit, through his own men, and the district office had nothing left to do. The halls were not renewed when their posts rotted, and the ground went back to fields. Its roof tiles are still turned up there by the plough, and such sites are known today from their post holes and, where the ground stayed wet, from wooden slips with writing on them.',
      },
      def: districtOffice,
    },
    { from: 1610, end: renewedBy(1880), def: townOffice },
    // Shiga's county offices were set up in May 1879 under the law of July 1878
    {
      from: 1879,
      builtUntil: 1890,
      end: {
        year: 1931,
        fate: 'cleared',
        note: 'County offices were abolished in 1926. The old wooden building was used for a few years by the town and pulled down in 1931, to make room for a public hall in concrete.',
      },
      def: countyOffice,
    },
    { from: 1934, builtUntil: 1938, def: townHall },
    { from: 1967, builtUntil: 1980, def: cityHall },
    { from: 2023, def: timberCityHall },
  ],
};

export default lineage;
