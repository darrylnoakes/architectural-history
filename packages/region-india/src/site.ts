import { P, mix, type Site } from '@ah/kit';
import { clearings, fieldProps } from './town/fields';
import { CENTRE, DETAIL, PATCHES } from './town/ground';
import { fillProps } from './town/fill';
import { highwayProps } from './town/highway';
import { relief, river, wild } from './town/plan';
import { railProps } from './town/railway';
import { outskirtProps } from './town/outskirts';
import { rampartProps } from './town/rampart';
import { roads } from './town/roads';
import { sceneryProps } from './town/scenery';
import { waterProps } from './town/water';

/*
 * The ground the town stands on: the plain of Braj on the Yamuna, between Delhi and Agra. World axes:
 * +x east, +z south.
 *
 * The river runs west to east, winding, and passes the landings of the middle town at z = 0. The
 * north bank stands 1.2 m above the water and the town is all on it; to the south lies its dry bed of
 * sand, with side channels, pools and melon beds, as far as the low bank at z 90 to 140. The plain is level but for the first town's mound (2.4 m, broad and flat) inside its
 * rampart at the west.
 *
 * The river, its channels and the relief are in town/plan.ts, the streets in roads.ts, the big roads of
 * the last sixty years in highway.ts, the finely drawn ground in ground.ts, the rampart in rampart.ts,
 * the canal and ghats in water.ts, what goes on in the river's bed in sands.ts, the lines in railway.ts,
 * the fields in fields.ts, the open ground of the sultans' town in qasba.ts, the first town's mound
 * after 1500 in mound.ts. The plain houses between the plots are in fill.ts, drawn by house.ts; groves,
 * brick kilns and walled empty plots in outskirts.ts; lamps in lamps.ts, traffic in traffic.ts, and
 * trees, yards, boats and street things in scenery.ts. taken.ts tells them all what ground is free and
 * when. The plan of the plots is plots.ts.
 */
export const site: Site = {
  centre: CENTRE,
  radius: 660,
  river,
  relief,
  // (the bed of the river is sand, grey where it is damp)
  barren: [P.riverSand, mix(P.riverSand, P.mud, 0.3), mix(P.riverSand, P.earth, 0.5)],
  fertile: (x, z) => 1 - wild(x, z),
  detail: DETAIL,
  detailPatches: PATCHES,
  roads,
  roadStep: 12,
  squares: [],
  // (every tree is planted in scenery.ts, by age: the engine's own woods stand in every year alike)
  trees: [],
  clearings,
  // (each prop's random choices follow from its place in this list: add new ones at the end of their file's list)
  props: [...waterProps, ...rampartProps, ...railProps, ...highwayProps, ...fieldProps(), ...sceneryProps, ...fillProps, ...outskirtProps],
  // (the sand and the river in front, the middle town behind its landings, the first town's mound at the left)
  view: { target: [-60, 0, -190], distance: 560, azimuth: -0.15, polar: 0.85 },
};
