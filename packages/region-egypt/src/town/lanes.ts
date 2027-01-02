import type { Road } from '@ah/kit';
import { roads } from './roads';

/** The streets that houses may stand on: all but the first trodden paths, the tracks in the desert and the paths on the banks. */
const NOT = /^first-|^bank-path|^far-|^canal-road|^field-path|^terrace|^tomb|^desert|^saint|^gourna|^monastery|^coach|^fort|^nilometer|^pump|^rows|^landing|^smelter|^hotel|^avenue-corniche/;
export const TOWN_STREETS: Road[] = roads.filter((r) => !NOT.test(r.id));

/** The villages in the plain, each on a low mound of its own: the middle, its lanes, and since when (typical choices). */
export const VILLAGE_LANES: { at: [number, number]; lanes: [number, number][][]; since: number }[] = ([[-600, -24, 400], [600, -8, -2300], [-548, -470, 1100]] as const).map(([x, z, since]) => ({
  at: [x, z],
  since,
  lanes: [[[x - 34, z + 2], [x - 10, z - 1], [x + 12, z + 1], [x + 35, z - 2]], [[x - 30, z - 20], [x + 30, z - 21]], [[x - 29, z + 21], [x + 30, z + 20]]],
}));
