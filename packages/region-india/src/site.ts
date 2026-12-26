import type { Site } from '@ah/kit';
import { clearings, fieldProps } from './town/fields';
import { CENTRE, DETAIL, PATCHES } from './town/ground';
import { RIVER_HALF, relief, riverZ } from './town/plan';
import { railProps } from './town/railway';
import { rampartProps } from './town/rampart';
import { roads } from './town/roads';
import { sceneryProps } from './town/scenery';
import { waterProps } from './town/water';

/*
 * The ground the town stands on: the plain of Braj on the Yamuna, between Delhi and Agra. World axes:
 * +x east, +z south.
 *
 * The river runs west to east along z = 0, straight and 48 m wide. The north bank stands 1.2 m above
 * the water and the town is all on it; the south bank is half a metre lower, sand and melon beds as
 * far as z 90. The plain is level but for the first town's mound (2.4 m, broad and flat) inside its
 * rampart at the west.
 *
 * The frame and the relief are in town/plan.ts, the streets in roads.ts, the finely drawn ground in
 * ground.ts, the rampart in rampart.ts, the canal, sand and ghats in water.ts, the lines in
 * railway.ts, the fields in fields.ts, the open ground of the sultans' town in qasba.ts, the first
 * town's mound after 1500 in mound.ts, and trees, yards, boats and street things in scenery.ts;
 * taken.ts tells them what ground is free and when. The plan of the plots is plots.ts.
 */
export const site: Site = {
  centre: CENTRE,
  radius: 660,
  river: { z: riverZ, half: RIVER_HALF },
  relief,
  detail: DETAIL,
  detailPatches: PATCHES,
  roads,
  squares: [],
  // (every tree is planted in scenery.ts, by age: the engine's own woods stand in every year alike)
  trees: [],
  clearings,
  // (each prop's random choices follow from its place in this list: add new ones at the end of their file's list)
  props: [...waterProps, ...rampartProps, ...railProps, ...fieldProps(), ...sceneryProps],
  // (the landing with its first huts at the left, the second town's ground in the middle)
  view: { target: [-120, 0, -120], distance: 400, azimuth: -0.15, polar: 1.02 },
};
