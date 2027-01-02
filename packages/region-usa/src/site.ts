import type { Site } from '@ah/kit';
import { driveCars, houseProps } from './town/blocks';
import { canalProps } from './town/canal';
import { downtownProps } from './town/commercial';
import { countryProps, woodFloor } from './town/country';
import { DETAIL, PATCHES } from './town/ground';
import { beyondFence, openLand, pasture } from './town/taken';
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
  // (the right of way of the highways is fenced, and mown)
  fertile: (x, z, year = 1900) => {
    const open = openLand(x, z, Math.round(year)) * (year > 1950 ? beyondFence(x, z) : 1);
    return open && open * fertile(x, z, year) * (1 - pasture(x, z));
  },
  woodFloor: { color: 0x6b6a45, at: woodFloor },
  roads,
  squares: [SQUARE],
  trees: [],
  detail: DETAIL,
  detailPatches: PATCHES,
  props: [...canalProps, ...runProps, ...railProps, ...highwayProps, ...downtownProps, ...houseProps, ...driveCars, ...streetProps, ...placeProps, ...riverProps, ...countryProps],
  view: { target: [30, 4, 10], distance: 430, azimuth: 0.55, polar: 0.98 },
};
