import { P, type Site } from '@ah/kit';
import { cropProps } from './town/crops';
import { CENTRE, DETAIL, PATCHES, RADIUS } from './town/ground';
import { RIVER_HALF, X, Z, fertile, relief, riverZ } from './town/plan';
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
 * (110 m wide here, a tenth of the truth); the plain, 440 m of black land cut into basins; the town on its
 * mound 3 m above it; a sharp wavering edge about z 148 where the desert begins; a gravel terrace with the tombs, the
 * forts and the monastery; the limestone cliff, whose dry valley in the south-east lets the road to the Red Sea out.
 *
 * The frame and the relief are in town/plan.ts, the streets in roads.ts, the finely drawn ground in
 * ground.ts, the canal, the harbour and the dikes in water.ts, the town walls in walls.ts, the railway in
 * railway.ts, the crops in crops.ts, and trees, yards, boats, graves and traffic in scenery.ts;
 * taken.ts tells them what ground is free and when. The plan of the plots is plots.ts.
 */
const clear: { x: number; z: number; r: number }[] = [];
for (let x = -640; x <= 640; x += 13) clear.push({ x, z: Z.canal - 3, r: 14 });
for (const x of [X.dike - 4, -396, 334, 540]) for (let z = -160; z <= 130; z += 9) clear.push({ x, z, r: 7 });
clear.push({ x: 440, z: 250, r: 66 }, { x: -335, z: -262, r: 56 }, { x: 352, z: 230, r: 34 }, { x: X.harbour, z: -140, r: 40 });
clear.push({ x: X.bridge, z: -60, r: 16 }, { x: X.bridge, z: -90, r: 16 });
for (let z = -290; z < -160; z += 10) clear.push({ x: X.harbour, z, r: 12 });

export const site: Site = {
  centre: CENTRE,
  radius: RADIUS,
  river: { z: riverZ, half: RIVER_HALF },
  relief,
  fertile,
  barren: [P.desertSand, P.desertGravel, P.cliffLimestone],
  detail: DETAIL,
  detailPatches: PATCHES,
  roads,
  squares: [],
  trees: [
    { kind: 'palm', share: 6 },
    { kind: 'acacia', share: 2 },
    { kind: 'round', share: 1 },
  ],
  clearings: clear,
  // (each prop's random choices follow from its place in this list: add new ones at the end of their file's list)
  props: [...waterProps, ...wallProps, ...railProps, ...cropProps, ...sceneryProps],
  // (the huts in the middle, the harbour and the ground of the temple at the left, the river behind)
  view: { target: [20, 0, -66], distance: 250, azimuth: -0.3, polar: 1.08 },
};
