import type { Road } from '@ah/kit';
import { CANAL, GATE, GRAND, MOAT, OUT, RING, STREET, WALL } from './plan';

/*
 * The streets and roads, with the years they were laid. A road follows the ground, and the ground
 * includes the main canal (the river), so every street is broken at the main canal, where a bridge
 * plot carries it over (USA's main street does the same). Where a street crosses a dug canal or the
 * moat its ribbon stops of itself at the lip, and a bridge prop (bridges.ts) carries it over.
 */

const [x1, x2, x3, x4] = STREET.x; // -145, -55 (north gate road), 45 (south gate road), 135
const IN_W = RING.west[1]; // -177, the inner bank of the west ring canal
const IN_E = RING.east[0]; // 177
const BRIDGE_END = 20; // the bridge plots reach this far either side of the main canal's centre
const N_END = CANAL.N5[1] + 3; // the north-south streets stop short of the canal along the north wall
const S_END = CANAL.S5[0] - 3;

const r = (id: string, kind: Road['kind'], pts: [number, number][], since?: number, until?: number): Road => {
  const road: Road = { id, kind, pts };
  if (since !== undefined) road.since = since;
  if (until !== undefined) road.until = until;
  return road;
};

const WALLED = -514;
/** The streets of the eastern quarters and the back lanes were laid with the Tang wards. */
const WARDS = 610;
const DEMOLISHED = 1958;

export const roads: Road[] = [
  // ---------------------------------------------------------------- inside the walls
  // the banks of the main canal; the north one was the village's path along the creek
  r('bank-north', 'main', [[IN_W, STREET.bankN], [10, STREET.bankN]]),
  r('bank-north-east', 'main', [[10, STREET.bankN], [IN_E, STREET.bankN]], WALLED),
  r('bank-south', 'main', [[IN_W, STREET.bankS], [IN_E, STREET.bankS]], WALLED),
  // north-south streets, each broken at its bridge
  r('street-w-north', 'main', [[x1, -BRIDGE_END], [x1, N_END]], WALLED),
  r('street-w-south', 'main', [[x1, BRIDGE_END], [x1, S_END]], WALLED),
  r('street-north-gate', 'main', [[x2, -BRIDGE_END], [x2, GATE.north.z + 14]], WALLED),
  r('street-crossing-south', 'main', [[x2, BRIDGE_END], [x2, S_END]], WALLED),
  r('street-cut-north', 'main', [[x3, -BRIDGE_END], [x3, N_END]], WARDS),
  r('street-cut-gate', 'main', [[x3, N_END], [x3, GATE.cut.z + 14]], 1931),
  // south of the market street the two southern streets narrow to lanes between the academy and the
  // merchant's mansion, which between them fill their block
  r('street-south-gate', 'main', [[x3, BRIDGE_END], [x3, STREET.S2]], WALLED),
  r('street-south-gate-lane', 'lane', [[x3, STREET.S2], [x3, GATE.south.z - 14]], WALLED),
  r('street-e-north', 'main', [[x4, -BRIDGE_END], [x4, N_END]], WARDS),
  r('street-e-south', 'main', [[x4, BRIDGE_END], [x4, STREET.S2]], WARDS),
  r('street-e-south-lane', 'lane', [[x4, STREET.S2], [x4, S_END]], WARDS),
  // east-west streets: N2 the west gate road, which stops at the Ming garden; S2 the market street
  r('street-n2', 'main', [[GATE.west.x + 14, STREET.N2], [75, STREET.N2]], WALLED),
  r('street-n2-east', 'main', [[x4, STREET.N2], [IN_E, STREET.N2]], WARDS),
  r('street-n2-rebuilt-gate', 'main', [[IN_E, STREET.N2], [GATE.rebuilt.x - 14, STREET.N2]], 2012),
  r('street-n4', 'lane', [[IN_W, STREET.N4], [IN_E, STREET.N4]], WARDS),
  r('street-s2', 'main', [[IN_W, STREET.S2], [GATE.east.x - 14, STREET.S2]], WALLED),
  r('street-s4', 'lane', [[IN_W, STREET.S4], [IN_E, STREET.S4]], WARDS),
  // through the sites of the gates pulled down in 1958
  r('gate-site-north', 'main', [[x2, GATE.north.z + 14], [x2, GATE.north.z - 14]], DEMOLISHED),
  r('gate-site-south', 'main', [[x3, GATE.south.z - 14], [x3, GATE.south.z + 14]], DEMOLISHED),
  r('gate-site-east', 'main', [[GATE.east.x - 14, STREET.S2], [GATE.east.x + 14, STREET.S2]], DEMOLISHED),
  r('gate-site-cut', 'main', [[x3, GATE.cut.z + 14], [x3, GATE.cut.z - 14]], DEMOLISHED),
  // boulevards on the line of the wall, 1958
  r('boulevard-north', 'main', [[WALL.west, WALL.north], [WALL.east, WALL.north]], DEMOLISHED),
  r('boulevard-south', 'main', [[WALL.west, WALL.south], [WALL.east, WALL.south]], DEMOLISHED),
  r('boulevard-east-north', 'main', [[WALL.east, WALL.north], [WALL.east, -212]], DEMOLISHED),
  r('boulevard-east-middle', 'main', [[WALL.east, -212], [WALL.east, -BRIDGE_END]], DEMOLISHED, 2012),
  r('boulevard-east-south', 'main', [[WALL.east, BRIDGE_END], [WALL.east, WALL.south]], DEMOLISHED),
  r('boulevard-west-north', 'main', [[WALL.west, WALL.north], [WALL.west, GATE.west.z - 80]], DEMOLISHED),
  r('boulevard-west-south', 'main', [[WALL.west, BRIDGE_END], [WALL.west, WALL.south]], DEMOLISHED),

  // ---------------------------------------------------------------- the west suburb and beyond
  r('gate-road-west', 'main', [[MOAT.west[0], STREET.N2], [GRAND.west[1], STREET.N2]], WALLED),
  r('road-lake', 'main', [[GRAND.west[0], STREET.N2], [-640, STREET.N2]], 1100),
  r('suburb-north', 'main', [[OUT.suburbX, -BRIDGE_END], [OUT.suburbX, MOAT.north[1]]], 610),
  r('suburb-south', 'main', [[OUT.suburbX, BRIDGE_END], [OUT.suburbX, GRAND.south[0]]], 610),
  r('suburb-station', 'main', [[OUT.suburbX, MOAT.north[0]], [OUT.suburbX, OUT.stationRoad]], 1906),

  // ---------------------------------------------------------------- north of the moat
  r('gate-road-north', 'main', [[x2, MOAT.north[0]], [x2, OUT.stationRoad]], WALLED),
  r('road-north-old', 'main', [[x2, OUT.stationRoad], [x2, -660]], WALLED, 1906),
  r('cut-gate-road', 'main', [[x3, MOAT.north[0]], [x3, OUT.stationRoad]], 1931),
  r('station-road', 'main', [[GRAND.west[1], OUT.stationRoad], [OUT.eastRoad, OUT.stationRoad]], 1906),
  r('north-road', 'main', [[OUT.northRoad, OUT.stationRoad], [OUT.northRoad, -470]], 1953),
  r('north-road-hsr', 'main', [[OUT.northRoad, -470], [OUT.northRoad, -555]], 2011),
  r('lane-l1', 'lane', [[-250, -400], [250, -400]], 1953),
  r('lane-l2', 'lane', [[-250, -470], [250, -470]], 1953),
  r('hsr-west', 'main', [[-45, -570], [-200, -570], [-200, -470]], 2011),
  r('hsr-east', 'main', [[45, -570], [200, -570], [200, -470]], 2011),

  // ---------------------------------------------------------------- east of the moat
  r('gate-road-east', 'main', [[MOAT.east[1], STREET.S2], [460, STREET.S2]], WALLED),
  r('rebuilt-gate-road', 'main', [[MOAT.east[1], STREET.N2], [OUT.eastRoad, STREET.N2]], 2012),
  r('east-road-north', 'main', [[OUT.eastRoad, OUT.stationRoad], [OUT.eastRoad, -BRIDGE_END]], 1906),
  r('east-road-south', 'main', [[OUT.eastRoad, BRIDGE_END], [OUT.eastRoad, GRAND.south[0]]], 1966),
  r('east-road-farms', 'main', [[OUT.eastRoad, GRAND.south[1]], [OUT.eastRoad, OUT.farmRoad]], 1966),
  r('mission-lane', 'lane', [[OUT.eastRoad, -75], [335, -75]], 1903),
  r('civic-avenue', 'main', [[335, -75], [640, -75]], 2008),
  r('park-road', 'main', [[OUT.eastRoad, -245], [660, -245]], 1994),
  r('coach-lane', 'lane', [[OUT.eastRoad, -211], [272, -211]], 1994),
  r('service-lane', 'lane', [[300, -150], [520, -150]], 2008),
  r('civic-east', 'main', [[520, -75], [520, -245]], 2008),
  r('mall-east', 'lane', [[422, -75], [422, -150]], 2010),
  r('arts-road', 'lane', [[OUT.eastRoad, 27], [600, 27]], 2007),
  r('temple-road', 'lane', [[OUT.eastRoad, 184], [465, 184]], 2007),
  r('villa-lane', 'lane', [[465, 184], [465, 224], [600, 224]], 2010),

  // ---------------------------------------------------------------- south of the Grand Canal
  r('gate-road-south', 'main', [[x3, GATE.south.z + 14], [x3, GRAND.south[0]]], WALLED),
  r('road-south', 'main', [[x3, GRAND.south[1]], [x3, 480]], WALLED),
  r('farm-road', 'lane', [[-340, OUT.farmRoad], [660, OUT.farmRoad]], WALLED),
];
