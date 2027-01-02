import type { Site } from '@ah/kit';
import { wallClearings, wallEndProps, wallProps } from './town-walls';
import { fabricProps, surface } from './town/fabric';
import { fillProps } from './town/fill';
import { landmarks, levelCrossings } from './town/landmarks';
import { CENTRE, DUOMO_SQUARE, MARKET_SQUARE, PIAZZA, RADIUS, STATION_SQUARE, river } from './town/plan';
import { countryProps } from './town/country';
import { endProps } from './town/ends';
import { furnitureProps } from './town/furniture';
import { goodsProps } from './town/goods';
import { railProps } from './town/railway';
import { roads } from './town/roads';
import { sceneryProps } from './town/scenery';
import { waterProps } from './town/water';
import { ground, roadClearings, roadProps } from './town/works';
import { DETAIL, PATCHES } from './town/ground';

/**
 * The ground the Italian city stands on, put together. The land and the river are in `town/plan.ts`, the streets in
 * `town/roads.ts`, the motorway and the ring road in `town/works.ts`, the railway in `town/railway.ts`, the walls in
 * `town-walls.ts`, the houses between the plots in `town/fabric.ts`, the gardens, fields and woods in
 * `town/scenery.ts`, and lamps, carts and cars in `town/furniture.ts`. The plots themselves are in `plots.ts`.
 */
export const site: Site = {
  centre: CENTRE,
  radius: RADIUS,
  river,
  relief: ground,
  roads,
  streets: { surface },
  squares: [PIAZZA, DUOMO_SQUARE, MARKET_SQUARE, STATION_SQUARE],
  // (the woods, the olives and the cypresses are planted by the region: scenery.ts)
  trees: [],
  clearings: [...wallClearings, ...roadClearings],
  // (new scenery goes at the end: a prop's place in the list seeds its colours)
  props: [...wallProps, ...landmarks, ...railProps, ...goodsProps, ...levelCrossings, ...roadProps, ...wallEndProps, ...fabricProps, ...endProps, ...fillProps, ...sceneryProps, ...countryProps, ...waterProps, ...furnitureProps],
  detail: DETAIL,
  detailPatches: PATCHES,
  view: { target: [0, 4, 10], distance: 262, azimuth: 0.55, polar: 0.98 },
};
