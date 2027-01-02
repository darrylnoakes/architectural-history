import type { Site } from '@ah/kit';
import { DETAIL, lines, snapper } from './grid';

/*
 * Where the ground is drawn fine, so that the canals, the moat and the ponds dug on plots keep their edges.
 *
 * The engine draws one sheet over the whole land, coarser and coarser away from its middle, and lets in a finer sheet
 * of its own for each patch (the river and the city canal outside the patches have a mesh of their own). Two rules
 * shape the patches:
 *  - A patch is widened to the main sheet's grid lines round it, and patches must not overlap, so every edge is put on
 *    one of those lines (`grid.ts` works them out as the engine does).
 *  - The rim of a patch keeps the natural height of the land round it and is never dug, so a patch edge that crosses
 *    dug water leaves a low bank across it. The moat, the ring canals, the canals of the city and the Grand Canal are
 *    one body of water, so they lie in ONE patch, and the Grand Canal leaves it in only three places, each under a
 *    sluice that hides the bank (SLUICES, built in bridges.ts and works.ts).
 */
export { DETAIL };

type Patch = NonNullable<Site['detailPatches']>[number];
const snapX = snapper(lines(0));
const snapZ = snapper(lines(1));
// (pulled in a hair, so that an edge snaps to its own line and not to the next)
const patch = (x0: number, z0: number, x1: number, z1: number, step: Patch['step'], weld = false): Patch => ({ x0: snapX(x0) + 0.05, z0: snapZ(z0) + 0.05, x1: snapX(x1) - 0.05, z1: snapZ(z1) - 0.05, step, weld });

// round the city: outside the Grand Canal (x -328), the east moat (x 244), the north moat (z -287.5) and the Grand Canal in the south (z 267.5)
const WEST = snapX(-335);
const EAST = snapX(252);
const NORTH = snapZ(-312);
const SOUTH = snapZ(280);

/** Where the Grand Canal crosses a patch edge: the line, and which way the water runs across it. */
export const SLUICES = {
  north: { z: NORTH }, // the Grand Canal coming down from the north, x -328..-298
  east: { x: EAST }, // the Grand Canal going east, z 237.5..267.5
  south: { z: SOUTH }, // the new channel of 1986 to the river, x -328..-298
};

/** The ends of the Grand Canal's two arms, far out in the haze. */
export const GRAND_END = { north: snapZ(-1400), east: snapX(1400) };

export const PATCHES: Patch[] = [
  // the city inside its moat, the west suburb, the Grand Canal along the west and south. Its water all has straight edges
  // square to the axes and stone quays along them, so cells of 2.5 m draw it well enough
  patch(WEST, NORTH, EAST, SOUTH, 2.5, true),
  // the Grand Canal coming down from the north, and going east: fine across the water only
  patch(WEST, -1420, -290, NORTH, [1.5, 14]),
  patch(EAST, 224, 1420, SOUTH, [14, 1.5]),
  // the new channel of 1986, as far as the middle of the river (whose bed is no dug water: this edge needs no gate)
  patch(WEST, SOUTH, -290, 394, 2),
  // the lake of the new district
  patch(455, 74, 640, 196, 2.5, true),
  // the farms beyond the Grand Canal, and those east of the moat (their ponds)
  patch(-268, SOUTH, 300, 343, 2, true),
  patch(EAST, -192, 297, -104, 2, true),
  patch(EAST, 30, 297, 182, 2, true),
  patch(280, -54, 388, -18, 2, true),
  // the mall's sunken forecourt
  patch(328, -140, 432, -76, 2.5, true),
];
