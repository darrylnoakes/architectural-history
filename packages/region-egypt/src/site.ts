import { P, type Site } from '@ah/kit';

/*
 * A bare stage for the town, until the planner lays it out (see "The town plan" in
 * docs/LINEAGES-egypt.md). World axes: +x east, +z south. The Nile crosses the north of the map,
 * flowing from east to west; the town's mound is to be about the origin, on the south bank; the
 * cultivation ends and the desert begins some 500 m south of the river.
 */
const RIVER_Z = -350;
/** The river is drawn 110 m wide, a tenth of its true width. */
const RIVER_HALF = 55;
const DESERT_Z = 150;

export const site: Site = {
  centre: [0, 0],
  radius: 620,
  river: { z: () => RIVER_Z, half: RIVER_HALF },
  relief: () => 0,
  fertile: (_x, z) => Math.min(1, Math.max(0, (DESERT_Z + 20 - z) / 40)),
  barren: [P.desertSand, P.desertGravel, P.cliffLimestone],
  roads: [],
  squares: [],
  trees: [
    { kind: 'palm', share: 6 },
    { kind: 'acacia', share: 2 },
    { kind: 'round', share: 1 },
  ],
  props: [],
};
