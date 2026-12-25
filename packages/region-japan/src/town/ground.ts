/*
 * Where the ground is drawn fine, so that the moats, the shore, the ditches of the old villages and
 * the ponds dug on plots keep their edges.
 *
 * The engine draws one sheet over the whole land, fine inside `detail`, coarser away from it, and lets
 * in a fine sheet for each patch. The band of `detail` is kept to a sliver on the river (long and
 * straight, it needs fine rows only) and everything dug is covered by a patch. Two rules:
 *  - a patch is widened to the main sheet's grid lines round it, and patches must not overlap, so every
 *    edge below is one of those lines. The lines follow from the site's `centre` [60, -80] and the band
 *    x 87..89, z -12..12: change either and the edges must be worked out again;
 *  - the rim of a patch is never dug, so no dug thing may cross a patch's edge: the moats run out into
 *    the lake well inside the town's patch.
 */
export const CENTRE: [number, number] = [60, -80];
export const DETAIL = { x0: 87, z0: -12, x1: 89, z1: 12 };

type Patch = { x0: number; z0: number; x1: number; z1: number; step?: number };
// (pulled 5 cm inwards, so that each edge snaps to its own line)
const patch = (x0: number, z0: number, x1: number, z1: number, step: number): Patch => ({ x0: x0 + 0.05, z0: z0 + 0.05, x1: x1 - 0.05, z1: z1 - 0.05, step });

export const PATCHES: Patch[] = [
  patch(-279.7, -341.7, 239.9, -60.1, 2.2), // the castle, its town and all three moats, with the shore beside them
  patch(-279.7, -398.7, -193.5, -341.7, 2), // the shore at the lake station
  patch(-279.7, -60.1, -193.5, 277.7, 2), // the river mouth and the shore south of it
  patch(-55.3, 18.8, 145.3, 138.1, 1.7), // the old settlement: ring ditches, village moat, moated houses
  patch(164.2, 191.7, 239.9, 308.1, 2), // the keyhole tomb and its ditch
  patch(475.7, -488.8, 541.6, -419.6, 1.5), // the hollow in front of the hill museum
];
