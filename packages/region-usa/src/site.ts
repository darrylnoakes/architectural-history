import type { Site } from '@ah/kit';
import { driveCars, houseProps } from './town/blocks';
import { canalProps } from './town/canal';
import { countryProps } from './town/country';
import { DETAIL, PATCHES } from './town/ground';
import { pasture } from './town/taken';
import { fertile, highwayProps, highways } from './town/highway';
import { CENTRE, RADIUS, land, river } from './town/plan';
import { placeProps } from './town/places';
import { railProps } from './town/railway';
import { SQUARE, roads } from './town/roads';
import { riverProps } from './town/riverside';
import { runProps } from './town/run';
import { streetProps } from './town/streets';

export const site: Site = {
  centre: CENTRE,
  radius: RADIUS,
  river,
  relief: highways.get(1994)!.level(land),
  fertile: (x, z) => fertile(x, z) * (1 - pasture(x, z)),
  roads,
  squares: [SQUARE],
  trees: [],
  detail: DETAIL,
  detailPatches: PATCHES,
  props: [...canalProps, ...runProps, ...railProps, ...highwayProps, ...houseProps, ...driveCars, ...streetProps, ...placeProps, ...riverProps, ...countryProps],
  view: { target: [30, 4, 10], distance: 430, azimuth: 0.55, polar: 0.98 },
};
