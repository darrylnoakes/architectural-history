import type { Site } from '@ah/kit';
import { bankProps } from './town/banks';
import { fabricProps } from './town/fabric';
import { fillerProps } from './town/filler';
import { CENTRE, DETAIL, PATCHES } from './town/ground';
import { highwayProps, relief } from './town/highway';
import { RADIUS, RIVER } from './town/plan';
import { railProps } from './town/railway';
import { roads } from './town/roads';
import { streetProps } from './town/street';
import { sceneryProps } from './town/scenery';
import { paddies } from './town/taken';
import { waterProps } from './town/water';
import { woodFloor, woodProps } from './town/woods';
import { yardProps } from './town/yards';

/*
 * The ground the town stands on: the plain of eastern Omi, on the shore of Lake Biwa. World axes:
 * +x east, +z south.
 *
 * The lake lies along the west side: its sheet of water is a rectangle that ends at x = -230, and the
 * shore wanders just west of that line, except at the quays, where the ground drops at x -227. Every
 * plot on the water has its back edge on x = -230. The one river comes down from the eastern hills in
 * bends; through the town it runs straight along z = 0, the channel that was cut for it in 1603. The castle stands on a level hill top of 4 m
 * by the shore, north of the river; the plain is level at y = 0; wooded hills rise to the north-east
 * and the east, and mountains stand across the lake.
 *
 * The frame and the relief are in town/plan.ts, the streets in roads.ts, the moats and their bridges
 * in water.ts, the finely drawn ground in ground.ts, the paddies in fields.ts, the lines and viaducts
 * in railway.ts, the national road, the expressway and the ring road in highway.ts, the gardens, car parks and yards between the plots in yards.ts, the woods in
 * woods.ts, the houses between the plots in fabric.ts (their lots and years in lots.ts, their drawing in house.ts), the
 * hamlets in filler.ts (their places in places.ts), what stands before the shops in street.ts,
 * the river's banks and the strips before the houses in banks.ts, and the rest of each age's scenery
 * in scenery.ts. What ground is taken, and when, is in taken.ts. The plan of the plots is plots.ts.
 */

export const site: Site = {
  centre: CENTRE,
  radius: RADIUS,
  river: RIVER,
  lake: { x0: -1310, z0: -1500, x1: -230, z1: 1500 },
  relief,
  detail: DETAIL,
  detailPatches: PATCHES,
  roads,
  squares: [],
  // (the town plants every tree itself: town/woods.ts)
  trees: [],
  woodFloor,
  // (each prop's random choices follow from its place in this list: add new ones at the end of their file's list)
  props: [...waterProps, ...railProps, ...sceneryProps, ...paddies, ...yardProps, ...highwayProps, ...woodProps, ...fillerProps, ...bankProps, ...fabricProps, ...streetProps],
  // (the castle at the back, the moats and the merchants' streets in the middle, the river and the foot soldiers' rows in
  // front; before 1603 the villages south of the river lie along the lower edge)
  view: { target: [5, 0, -112], distance: 322, azimuth: 0.4, polar: 0.95 },
};
