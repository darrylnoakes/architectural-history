import type { Lineage } from '@ah/kit';
import { renewedBy } from '../../ends';
import { footSoldiersRow } from './01-foot-soldiers-row';
import { backTenement } from './02-back-tenement';
import { millDormitory } from './03-mill-dormitory';
import { rentedRow } from './04-rented-row';
import { danchi } from './05-danchi';
import { stairFlats } from './06-stair-flats';
import { stationTower } from './07-station-tower';

const lineage: Lineage = {
  id: 'nagaya',
  name: 'Row House and Danchi',
  kind: 'workers',
  role: 'Homes built in rows for people who did not choose them: the lord’s foot soldiers, tenants in a back alley, mill girls in a dormitory, families in the first concrete flats, and buyers in a tower by the station.',
  plotSize: [26, 18],
  stages: [
    { from: 1610, builtUntil: 1690, def: footSoldiersRow },
    { from: 1700, builtUntil: 1860, end: renewedBy(1935), def: backTenement },
    // stands alone, 44 x 20: beside the mill, its one gate on the road at +Z
    {
      from: 1895,
      builtUntil: 1920,
      end: {
        year: 1975,
        fate: 'cleared',
        note: 'In the high-growth years country girls stayed on at school and the textile mills lost their markets and moved abroad. The dormitories emptied through the 1960s and were pulled down; this one goes in 1975.',
      },
      def: millDormitory,
    },
    { from: 1925, builtUntil: 1941, def: rentedRow },
    // stands alone, 60 x 44: on former paddy, the road along +Z
    { from: 1958, builtUntil: 1968, def: danchi },
    // stands alone, 20 x 14: on a corner of a paddy, the road at +Z
    {
      from: 1972,
      builtUntil: 1982,
      end: {
        year: 2010,
        fate: 'cleared',
        note: 'By 2010 the flats were nearly forty years old, below the earthquake code of 1981 and mostly empty. The owner’s children had them pulled down; the ground was let for parking by the month.',
      },
      def: stairFlats,
    },
    // stands alone, 32 x 30: beside the station, shops on the road at +Z, the car tower at +X
    { from: 2014, def: stationTower },
  ],
};

export default lineage;
