import { P, ROADS, SIGNS, roadworks, type RoadStyle } from '@ah/kit';
import { RIVER, type P2 } from './plan';

/*
 * The by-pass of 1972, a primary route and not a motorway: a dual carriageway with one-metre hard strips in place of
 * hard shoulders, direction signs white on green (the signs of 1965). It takes the traffic of the old road off
 * the High Street: from a roundabout over the new road on the North Road, down the east side of the town on a
 * bank over the road east, between the piers of the viaduct, over the river, to a roundabout on London Road.
 */
const DUAL: RoadStyle = { ...ROADS.motorway, shoulder: 1, strip: 0.6, median: 4, grade: 0.045 };
export const BYPASS: P2[] = [[70, -900], [70, -392], [403, -52], [403, 232], [236, 424], [-50, 548]];
/** Where it meets the North Road, and where it ends on London Road. */
export const NORTH_JUNCTION: P2 = [75.5, -472];
export const SOUTH_JUNCTION: P2 = [-50, 548];
/** Where the town's own roads stop and the junctions' arms begin. */
export const NORTH_ARM: P2 = [44.2, -316];
export const LONDON_ARM: P2 = [-39.8, 440];
export const VILLAGE_ARM: P2 = [215, -560];
export const PARK_AND_RIDE_ARM: P2 = [-150, 566];
export const LONDON_FAR: P2 = [-74, 680];

export const bypass = roadworks({ side: 'left', age: '1970s', signs: SIGNS.green, grass: P.grass, seed: 72 }, (w) => {
  const east = w.keep([[300, -33.3], [405, -30], [500, -14]], 6, { y: 0.5, clear: 5.3 });
  const river = w.keep(RIVER.path.slice(24, 29).map(([x, z]) => [x, z] as P2), 11, { y: -1.2, clear: 3.6, radius: 120 });
  const south = w.roundabout(SOUTH_JUNCTION[0], SOUTH_JUNCTION[1], [BYPASS, [LONDON_ARM, SOUTH_JUNCTION], [LONDON_FAR, SOUTH_JUNCTION], [PARK_AND_RIDE_ARM, SOUTH_JUNCTION]], {
    radius: 27, lanes: 2, style: 'country', island: 'garden', crossings: false,
    roads: [{ id: 'bypass', style: DUAL, join: undefined, radius: [380, 420, 300, 420], over: [east, river] }],
  });
  const main = south.arms[0];
  w.ringOver(main, [[NORTH_ARM, [24, -425], NORTH_JUNCTION], [VILLAGE_ARM, [150, -520], NORTH_JUNCTION]], { at: NORTH_JUNCTION, radius: 50, style: 'country' });
  for (const [s, dir] of [[150, 1], [1010, 1], [620, -1], [1250, -1]] as const) w.verge(main, s, dir, { w: 5.2, h: 3, look: { color: SIGNS.green } });
});
