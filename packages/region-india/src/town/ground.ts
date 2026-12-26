/*
 * Where the ground is drawn fine, so that the ditches, tanks, stepwell and canal dug into it keep
 * their edges.
 *
 * The engine draws one sheet over the whole land, fine inside `detail`, coarser away from it, and lets
 * in a fine sheet for each patch. `detail` is a sliver across the river (the two banks are long and
 * straight and need fine rows only); every hollow away from the river has a patch. Two rules:
 *  - a patch is widened to the main sheet's grid lines round it, and patches must not overlap, so every
 *    edge below is one of those lines. They follow from `CENTRE` and `DETAIL`: change either and the
 *    edges must be worked out again (gridLines in apps/town/src/world/terrain.ts);
 *  - the rim of a patch is never dug, so nothing dug may cross a patch's edge.
 */
export const CENTRE: [number, number] = [-150, -185];
export const DETAIL = { x0: 59, z0: -29, x1: 61, z1: 29 };

type Patch = { x0: number; z0: number; x1: number; z1: number; step?: number };
// (pulled 5 cm inwards, so that each edge snaps to its own line)
const patch = (x0: number, x1: number, z0: number, z1: number, step: number): Patch => ({ x0: x0 + 0.08, z0: z0 + 0.08, x1: x1 - 0.08, z1: z1 - 0.08, step });

export const PATCHES: Patch[] = [
  patch(-469.9, -166.2, -325.1, -34.0, 2.2), // the first town: mound, rampart ditch, citadel, tanks, the monastery's and the temple's
  patch(-590.6, -469.9, -325.1, -254.2, 2), // the mud fort's wet ditch
  patch(-443.2, -348.6, -436.6, -358.7, 2), // the cenotaph tank
  patch(-75.0, -45.6, -395.7, -325.1, 1.5), // the stepwell
  patch(-91.9, -59.6, -280.5, -242.0, 1.6), // the tank in the madrasa's court
  patch(-142.3, -101.1, -208.7, -189.1, 1.6), // the pool before the temple of 1946
  patch(179.6, 203.3, -69.7, -46.4, 1.5), // the settling tank of the waterworks
  patch(274.0, 312.5, -415.7, -376.8, 1.8), // the indigo vats
  patch(-822.3, 857.4, -646.2, -615.3, 2.2), // the canal
  patch(-154.0, -101.1, 198.6, 242.0, 2), // a village pond
];
