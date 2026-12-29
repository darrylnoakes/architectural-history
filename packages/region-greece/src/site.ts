import type { Site } from '@ah/kit';

/** The torrent: a gravel bed between the terrace and the rock, dry in summer, flowing west. */
const RIVER_Z = 290;
const RIVER_HALF = 6;

/**
 * A placeholder until the town is planned. +x is east, +z is south: the gulf lies in the north, the
 * citadel rock in the south. See "The town plan" in docs/LINEAGES-greece.md for the sketch.
 */
export const site: Site = {
  centre: [0, 0],
  radius: 620,
  river: { z: () => RIVER_Z, half: RIVER_HALF },
  relief: () => 0,
  roads: [],
  squares: [],
  trees: [],
  props: [],
};
