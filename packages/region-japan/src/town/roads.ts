import type { Road } from '@ah/kit';
import { FOUNDED, GATE, HIGHWAY, HIGHWAY_SOUTH, X, Z } from './plan';

/*
 * The streets and roads, with their years. The highway is the oldest: it runs north and south at
 * x = 88 and crosses the river there. Until 1603 it runs straight on over the fields; from then it
 * enters the castle town by the masugata gate, whose trap turns it east, goes north up the main
 * street (x = 112) and comes back to its old line beyond the outer moat. A road stops of itself at
 * the lip of anything dug, so every crossing of a moat has a bridge in water.ts; at the river each
 * road is broken for a bridge plot (the shore road for the bridge in water.ts).
 *
 * Country lanes keep to the lines of the land grid (jori) of about 710, 109 m apart: x = -130, -21,
 * 88, 415 and z = 166, 275.
 *
 * The national road of 1959, the expressway and its toll road, and the ring road of 1979 are built by highway.ts; the
 * streets here run up to them.
 */
const r = (id: string, kind: Road['kind'], pts: [number, number][], since?: number, until?: number): Road => {
  const road: Road = { id, kind, pts };
  if (since !== undefined) road.since = since;
  if (until !== undefined) road.until = until;
  return road;
};

/** A lane of the fields: a cart track until it is widened for lorries. */
const WIDENED = 1932;
const country = (id: string, pts: [number, number][]): Road[] => [r(`${id}-track`, 'path', pts, 710, WIDENED), r(id, 'lane', pts, WIDENED)];

const FAR = 1400;
const BRIDGE = 20; // the bridge plots reach this far either side of the river's middle

export const roads: Road[] = [
  // ---- the highway
  r('highway-south', 'main', HIGHWAY_SOUTH),
  r('highway-old-north', 'main', [[HIGHWAY, -BRIDGE], [HIGHWAY, -375]], undefined, FOUNDED),
  r('highway-north', 'main', [[HIGHWAY, -375], [HIGHWAY, -560], [60, -700], [-60, -860], [-120, -FAR]]),
  r('highway-gate', 'main', [[HIGHWAY, -BRIDGE], [HIGHWAY, GATE.z + 18]], FOUNDED),
  r('gate-first-road', 'main', [[HIGHWAY, GATE.z + 18], [HIGHWAY, GATE.z - 4.7], [GATE.x + 18, GATE.z - 4.7]], FOUNDED, 1608),
  r('main-street', 'main', [[GATE.x + 18, GATE.z - 4.7], [X.main, GATE.z - 4.7], [X.main, -345], [HIGHWAY, -375]], FOUNDED),
  r('gate-bypass', 'main', [[X.main, GATE.z - 4.7], [X.main, Z.foot], [HIGHWAY, Z.foot]], 1885),
  // ---- the town of 1603
  r('harbour-street', 'main', [[-200, Z.s1], [X.main, Z.s1]], FOUNDED),
  r('harbour-street-east', 'lane', [[X.main, Z.s1e], [214, Z.s1e]], FOUNDED),
  r('castle-approach', 'lane', [[-165, Z.s1], [-165, -184]], FOUNDED),
  r('samurai-street', 'lane', [[-96, Z.s2], [X.main, Z.s2]], FOUNDED),
  r('samurai-moat-path', 'path', [[-98, Z.s2], [-98, Z.n]], FOUNDED),
  r('north-road', 'lane', [[-98, Z.n], [X.main, Z.n]], FOUNDED),
  r('moat-lane', 'lane', [[-20, Z.s1], [-20, Z.s2]], FOUNDED),
  r('second-street', 'lane', [[X.second, -81], [X.second, Z.s3]], FOUNDED),
  r('station-street-west', 'lane', [[X.main, Z.s2e], [213, Z.s2e]], FOUNDED),
  r('temple-street', 'lane', [[X.main, Z.s3], [213, Z.s3]], FOUNDED),
  r('foot-lane', 'lane', [[-195, Z.foot], [205, Z.foot]], FOUNDED),
  r('south-lane', 'lane', [[-60, Z.s1], [-60, -BRIDGE]], 1650),
  r('quay-lane', 'lane', [[-195, Z.foot], [-195, -20]], 1790),
  // ---- the old country
  r('shrine-road', 'lane', [[HIGHWAY, Z.shrine], [450, Z.shrine]], -100),
  r('landing-path', 'path', [[HIGHWAY, Z.foot], [-196, Z.foot]], 700, FOUNDED),
  r('castle-path', 'path', [[HIGHWAY, Z.s1], [-165, Z.s1], [-165, -184]], 1340, FOUNDED),
  r('temple-road', 'lane', [[HIGHWAY, 137], [200, 137]], 675, 1090),
  r('village-lane', 'lane', [[8, 138], [8, 36]], 1350),
  r('village-lane-out', 'lane', [[8, 138], [8, 166]], 1350),
  r('village-path', 'path', [[8, 166], [8, 58]], undefined, 1350),
  r('field-path', 'path', [[HIGHWAY, 166], [-172, 166]], undefined, 710),
  r('bronze-path', 'path', [[8, 146], [-62, 146], [-62, 84], [-80, 84]], 40, 230),
  r('tomb-path', 'path', [[HIGHWAY, 311], [200, 311]], 360),
  ...country('grid-z166', [[-172, 166], [287, 166]]),
  ...country('grid-z166-east', [[287, 166], [476, 166]]),
  r('hamlet-track', 'path', [[476, 166], [758, 166]], 1420, 1957),
  r('grid-z275', 'path', [[-172, 275], [150, 275]], 710, 1974),
  r('grid-x-130', 'path', [[-130, 40], [-130, 315]], 710),
  r('grid-x-21', 'path', [[-21, 166], [-21, 310]], 710, 1974),
  ...country('grid-x415', [[415, 30], [415, 308]]),
  // ---- the lake station's road, and the steamer pier
  r('lake-station-road', 'lane', [[HIGHWAY, -388], [-204, -388], [-204, -346]], 1882),
  // ---- the railway age
  r('station-street', 'main', [[213, Z.s2e], [X.station, Z.s2e]], 1889),
  r('moat-street', 'lane', [[X.moatStreet, -124], [X.moatStreet, -316]], 1890),
  r('station-road', 'main', [[X.station, Z.shrine], [X.station, -BRIDGE]], 1889),
  r('station-road-south', 'main', [[X.station, BRIDGE], [X.station, 166]], 1924),
  r('station-road-far', 'main', [[X.station, 166], [X.station, 372]], 1979),
  r('east-road', 'main', [[X.station, Z.east], [X.mill, Z.east]], 1895),
  r('east-road-2', 'main', [[X.mill, Z.east], [432, Z.east]], 1895),
  r('east-road-end', 'main', [[432, Z.east], [520, Z.east]], 1895, 1959),
  r('mill-road', 'lane', [[X.mill, -20], [X.mill, Z.shrine]], 1895),
  // ---- the shore south of the river
  r('shore-road', 'lane', [[-195, -20], [-195, -9]], 1934),
  r('shore-road-south', 'main', [[-195, 9], [-195, 30], [-186, 48], [-186, 166]], 1934),
  r('shore-road-far', 'main', [[-186, 166], [-178, 185], [-178, Z.ring]], 1988),
  r('south-lane-far', 'lane', [[-60, BRIDGE], [-60, 166]], 1650),
  // ---- high growth and after
  r('east-road-3', 'main', [[520, Z.east], [700, Z.east], [738, -108]], 1959),
  r('danchi-road', 'lane', [[X.mill, Z.danchi], [432, Z.danchi]], 1957),
  r('shinkansen-road', 'main', [[X.shink, Z.east], [X.shink, -245]], 1964),
  r('estate-lane-1', 'lane', [[X.mill, -285], [X.east, -285]], 1977),
  r('estate-lane-2', 'lane', [[X.mill, -325], [X.east, -325]], 1984),
  r('estate-lane-south', 'lane', [[HIGHWAY, 100], [190, 100]], 1979),
  // ---- lanes of the large fields of 1970 to 1979
  r('field-lane-1', 'lane', [[X.station, 372], [430, 384], [455, 386]], 1979),
  r('field-lane-2', 'lane', [[-178, 430], [84, 430]], 1974),
  r('museum-path', 'path', [[450, Z.shrine], [466, -406], [466, -424]], 1997),
  r('suburb-lane', 'lane', [[X.station, 53], [130, 53]], 1966),
  r('factory-road', 'lane', [[X.mill, 40], [X.mill, 166]], 1961),
];
