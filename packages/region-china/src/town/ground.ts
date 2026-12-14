/*
 * Where the ground is drawn fine (1.5 m) so that the canals, the moat and the ponds dug on plots keep
 * their edges, and where it may stay coarse.
 *
 * The engine draws one sheet over the whole land, fine inside `detail` and coarser and coarser away
 * from it, and lets in a fine sheet of its own for each detail patch. The main sheet's fine part runs
 * the whole width and depth of the land (its fine columns cross every row out to the horizon), which
 * made it the heaviest thing in the town, so here it is kept to the band of the main canal (long and
 * straight, it needs fine rows only) and everything dug is covered by patches.
 *
 * Two rules shape the patches:
 *  - A patch is widened to the main sheet's grid lines round it, and patches must not overlap, so
 *    every edge below sits on one of those lines. The lines follow from the site's `centre` [60, -60]
 *    and the detail band x -1..1, z -12..12: change either and the edges must be worked out again.
 *  - The rim of a patch keeps the natural height of the land round it and is never dug, so a patch
 *    edge that crosses dug water leaves a low bank across it. The moat, the ring canals, the canals of
 *    the city and the Grand Canal are one body of water, so they lie in ONE patch (the city, the west
 *    suburb and the Grand Canal beside them), and the Grand Canal leaves it in only two places, each
 *    under a stone sluice that hides the bank (SLUICES, built in bridges.ts).
 */

export const DETAIL = { x0: -1, z0: -12, x1: 1, z1: 12 };

type Rect = { x0: number; z0: number; x1: number; z1: number; step?: number };
// each edge is given to a tenth of a metre and pulled 5 cm inwards, so that it snaps to its own line
const rect = (x0: number, z0: number, x1: number, z1: number): Rect => ({ x0: x0 + 0.05, z0: z0 + 0.05, x1: x1 - 0.05, z1: z1 - 0.05 });

// grid lines of the main sheet round the city
const WEST = -330.7; // outside the Grand Canal (x -328)
const EAST = 252.5; // outside the east moat (x 244)
const NORTH = -308.1; // north of the moat (z -287.5) and the straw huts of the 1930s
const SOUTH = 277.7; // south of the Grand Canal (z 267.5)

/** Where the Grand Canal crosses a patch edge: the line, and which way the water runs across it. */
export const SLUICES = {
  north: { z: NORTH }, // the Grand Canal coming down from the north, x -328..-298
  east: { x: EAST }, // the Grand Canal going east, z 237.5..267.5
};

// The city patch is 583 m square: at the usual 1.5 m it alone was 300,000 triangles. Its water all has
// straight edges square to the axes and stone quays along them, so cells of 2.5 m draw it as well.
const CITY_STEP = 2.5;

export const PATCHES: Rect[] = [
  // the city inside its moat, the west suburb, the Grand Canal along the west and south
  { ...rect(WEST, NORTH, EAST, SOUTH), step: CITY_STEP },
  // the Grand Canal coming down from the north
  rect(WEST, -769.0, -297.1, NORTH),
  // the Grand Canal going east
  rect(EAST, 225.0, 720.5, SOUTH),
  // the lake of the new district
  rect(453.6, 77.3, 650.6, 191.7),
  // the farms beyond the Grand Canal, and those east of the moat (their ponds)
  rect(-266.7, SOUTH, 297.1, 341.7),
  rect(EAST, -191.7, 297.1, -146.0),
  rect(EAST, -146.0, 297.1, -104.0),
  rect(EAST, 31.8, 297.1, 68.3),
  rect(EAST, 98.1, 297.1, 138.1),
  rect(EAST, 138.1, 297.1, 181.6),
  rect(281.5, -52.7, 387.7, -18.8),
  // the mall's sunken forecourt
  rect(330.7, -138.1, 430.5, -77.3),
];
