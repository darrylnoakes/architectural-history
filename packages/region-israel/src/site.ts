import type { Site } from '@ah/kit';

/*
 * A placeholder until the town is laid out: flat ground with the wadi across the north of the map.
 * World axes: +x east, +z south. The wadi runs along x and flows west, towards the sea.
 */

/** Centre line of the wadi, and half the width of its bed, in metres. */
export const RIVER_Z = -300;
export const RIVER_HALF = 5;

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
