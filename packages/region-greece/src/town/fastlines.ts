import type { P2 } from './plan';

/*
 * The lines of the fast roads, which highway.ts builds: the new national road of 1969, one carriageway 14 m wide, and the
 * motorway of 2014 on the same line; and the link road of that year, from a roundabout on the coast road, under the
 * railway and the motorway, to a roundabout on the old road to the west. taken.ts asks here what ground they take.
 */
/** Where the link road passes under the railway. */
export const LINK_X = -332;
export const MAIN: P2[] = [[1250, -60], [640, -99], [354, -91], [130, -94], [-14, -94], [-156, -48], [-440, -48], [-700, -48], [-960, 20], [-1300, 60]];
export const ROUND = { coast: [LINK_X, -242] as P2, west: [-377, 156.6] as P2, r: 13 };
export const LINK: P2[] = [ROUND.coast, [LINK_X, 50], [-358, 106], ROUND.west];
/** The stretches of ground: the line, metres to each side, and the years. */
export const FAST: { pts: P2[]; half: number; from: number; to: number }[] = [
  { pts: MAIN, half: 12, from: 1969, to: 2014 },
  { pts: MAIN, half: 19, from: 2014, to: Infinity },
  { pts: [[-90, -72], [-156, -48], [-440, -48], [-490, -48]], half: 34, from: 2014, to: Infinity },
  { pts: [[540, -96], [700, -96]], half: 27, from: 2014, to: Infinity },
  { pts: LINK, half: 12, from: 2014, to: Infinity },
  { pts: [[-364, -242], [-280, -242]], half: 20, from: 2014, to: Infinity },
  { pts: [[-421, 156], [-332, 159]], half: 20, from: 2014, to: Infinity },
];
