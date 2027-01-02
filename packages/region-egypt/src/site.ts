import { P, type Site } from '@ah/kit';
import { cropProps } from './town/crops';
import { CENTRE, DETAIL, GROW, PATCHES, RADIUS } from './town/ground';
import { fillProps } from './town/fill';
import { highwayProps } from './town/highways';
import { placeProps } from './town/places';
import { RIVER, fertile, relief } from './town/plan';
import { railProps } from './town/railway';
import { roads } from './town/roads';
import { sceneryProps } from './town/scenery';
import { wallProps } from './town/walls';
import { waterProps } from './town/water';

/*
 * The ground the town stands on: a provincial town of Upper Egypt on the bend of the Nile at Qena, where the
 * river runs from east to west. World axes: +x east, +z south.
 *
 * From north to south: the far bank with its strip of fields and a village, desert hills behind; the river
 * (110 to 210 m wide here, a fifth of the truth), which winds and has an island of fields; the plain, 440 m of black land cut into basins; the town on its
 * mound 3 m above it; a sharp wavering edge about z 148 where the desert begins; a gravel terrace with the tombs, the
 * forts and the monastery; the limestone cliff, whose dry valley in the south-east lets the road to the Red Sea out.
 *
 * The frame and the relief are in town/plan.ts, the streets in roads.ts, the main roads in highways.ts, the finely drawn ground in
 * ground.ts, the canal, the harbour and the dikes in water.ts, the town walls in walls.ts, the railway in
 * railway.ts, the crops in crops.ts, the trees in groves.ts, and yards, boats, graves and traffic in scenery.ts;
 * taken.ts tells them what ground is free and when. The plan of the plots is plots.ts.
 */
export const site: Site = {
  centre: CENTRE,
  radius: RADIUS,
  river: RIVER,
  relief,
  fertile,
  barren: [P.desertSand, P.desertGravel, P.cliffLimestone],
  detail: { ...DETAIL, grow: GROW },
  detailPatches: PATCHES,
  roads,
  squares: [],
  // (every tree is a prop: groves.ts)
  trees: [],
  // (each prop's random choices follow from its place in this list: add new ones at the end of their file's list)
  props: [...waterProps, ...wallProps, ...railProps, ...cropProps, ...sceneryProps, ...highwayProps, ...fillProps, ...placeProps],
  // (the huts in the middle, the harbour and the ground of the temple at the left, the river behind)
  view: { target: [20, 0, -84], distance: 290, azimuth: -0.3, polar: 1.08 },
};
