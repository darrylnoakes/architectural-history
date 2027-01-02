import type { Site } from '@ah/kit';
import { canalProps } from './town/canal';
import { wallProps } from './town/circuit';
import { commonProps } from './town/commons';
import { countryProps } from './town/country';
import { fabricProps } from './town/fabric';
import { furnitureProps, surface } from './town/furniture';
import { insideProps } from './town/green';
import { DETAIL, PATCHES } from './town/ground';
import { landmarkProps } from './town/landmarks';
import { land, motorwayProps } from './town/motorways';
import { lifeProps } from './town/life';
import { meadowProps } from './town/meadows';
import { placeProps } from './town/places';
import { CENTRE, RADIUS, RIVER, fertile } from './town/plan';
import { railProps } from './town/railway';
import { roads, squares } from './town/roads';

/**
 * The French city's ground, put together from `town/`: the land and the river (`plan.ts`), the streets (`roads.ts`), the
 * walls (`circuit.ts`), the railway and the canal, the by-pass and the motorway (`motorways.ts`), the houses that fill the
 * streets (`fabric.ts`), and the gardens, trees, fields and traffic. The plots themselves are in `plots.ts`.
 */
export const site: Site = {
  centre: CENTRE,
  radius: RADIUS,
  river: RIVER,
  relief: land,
  fertile,
  roads,
  // the broken line of a French road: 3 m and 10 m in the country, 1.5 m and 5 m in town
  streets: { dash: (x, z) => (Math.hypot(x - 20, z - 70) < 345 ? [1.5, 5] : [3, 10]), clip: true, surface },
  squares,
  // (every wood and row of trees here is planted by hand)
  trees: [],
  props: [...wallProps, ...canalProps, ...railProps, ...motorwayProps, ...fabricProps, ...placeProps, ...commonProps, ...meadowProps, ...insideProps, ...countryProps, ...lifeProps, ...furnitureProps, ...landmarkProps],
  detail: DETAIL,
  detailPatches: PATCHES,
  turbines: { since: 2008, at: [[470, -560], [560, -500], [650, -450], [520, -660]] },
  view: { target: [20, 4, 30], distance: 300, azimuth: 0.6, polar: 0.98 },
};
