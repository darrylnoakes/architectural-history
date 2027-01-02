import type { Road } from '@ah/kit';
import { LAKE_ROAD } from './highway';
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
/** The Han manor in the north-east (the Ming garden's first house) and the lane laid to its gate. */
const MANOR = 100;
/** The loom shed beside it, the first of the silk works. */
const LOOMS = 250;
/** The streets of the eastern quarters and the back lanes were laid with the Tang wards. */
const WARDS = 610;
/**
 * The years the eastern street and the suburb's street were carried over the main canal (the first
 * bridges of `bridge-east` and `bridge-suburb` in plots.ts). Until then only the north half of each
 * exists, ending at the bank: a street does not come down to the water on both sides before there is
 * a bridge to join it.
 */
const EAST_BRIDGE = 1130;
const SUBURB_BRIDGE = 835;
/** The paths to the ferry east of the moat come down to its stagings at the water's edge. */
const FERRY_END = 12;
/** The first three bridges over the main canal (the pile bridges of the bridge lineage, plots.ts). */
const FIRST_BRIDGES = -500;
/** The road along the north moat was laid for the railway works, two years before the first train. */
const RAILWAY_WORKS = 1904;
/** The motor road east of the moat: north of the main canal with the railway, south of it with the bridge of 1966. */
const EAST_ROAD = 1906;
const EAST_BRIDGE_ROAD = 1966;
/** The lake and the new district, which take the country east of the moat. */
const DISTRICT = 2007;
const DEMOLISHED = 1958;
/** From these years the roads outside are laid by highway.ts: the national highway, and the lake road with the expressway. */
const NATIONAL = 1986;
const EXPRESSWAY = 1996;
/** The level crossing is closed; the avenue takes the traffic over the railway. */
const FLYOVER = 1997;
const RING_ROAD = 2004;

export const roads: Road[] = [
  // ---------------------------------------------------------------- inside the walls
  // the banks of the main canal; the north one was the village's path along the creek, and a
  // footpath ran along the south bank in front of the two farms there
  r('bank-north', 'main', [[IN_W, STREET.bankN], [10, STREET.bankN]]),
  r('village-path-south', 'path', [[-150, 17], [0, 17]], undefined, WALLED),
  r('bank-north-east', 'main', [[10, STREET.bankN], [IN_E, STREET.bankN]], WALLED),
  r('bank-south', 'main', [[IN_W, STREET.bankS], [IN_E, STREET.bankS]], WALLED),
  // north-south streets, each broken at its bridge. A street runs from the bank street; the few
  // metres from there to the bridge's end are laid with the bridge (the `-bridgehead` pieces), so
  // that no street comes down to the water before there is a bridge to carry it over.
  r('street-w-north', 'main', [[x1, STREET.bankN], [x1, N_END]], WALLED),
  r('street-w-north-bridgehead', 'main', [[x1, -BRIDGE_END], [x1, STREET.bankN]], FIRST_BRIDGES),
  r('street-w-south', 'main', [[x1, STREET.bankS], [x1, S_END]], WALLED),
  r('street-w-south-bridgehead', 'main', [[x1, BRIDGE_END], [x1, STREET.bankS]], FIRST_BRIDGES),
  r('street-north-gate', 'main', [[x2, STREET.bankN], [x2, GATE.north.z + 14]], WALLED),
  r('street-north-gate-bridgehead', 'main', [[x2, -BRIDGE_END], [x2, STREET.bankN]], FIRST_BRIDGES),
  r('street-crossing-south', 'main', [[x2, STREET.bankS], [x2, S_END]], WALLED),
  r('street-crossing-south-bridgehead', 'main', [[x2, BRIDGE_END], [x2, STREET.bankS]], FIRST_BRIDGES),
  // (east of the yamen the first city has only the stretch from the bank to the west gate road,
  // past the landing at the head of the canal N1; the wards carry it on north)
  r('street-cut-north', 'main', [[x3, STREET.bankN], [x3, STREET.N2]], WALLED),
  r('street-cut-north-bridgehead', 'main', [[x3, -BRIDGE_END], [x3, STREET.bankN]], FIRST_BRIDGES),
  r('street-cut-north-wards', 'main', [[x3, STREET.N2], [x3, N_END]], WARDS),
  r('street-cut-gate', 'main', [[x3, N_END], [x3, GATE.cut.z + 14]], 1931),
  // south of the market street the two southern streets narrow to lanes between the academy and the
  // merchant's mansion, which between them fill their block
  r('street-south-gate', 'main', [[x3, STREET.bankS], [x3, STREET.S2]], WALLED),
  r('street-south-gate-bridgehead', 'main', [[x3, BRIDGE_END], [x3, STREET.bankS]], FIRST_BRIDGES),
  r('street-south-gate-lane', 'lane', [[x3, STREET.S2], [x3, GATE.south.z - 14]], WALLED),
  // the eastern street begins as the lane from the bank to the gate of the Han manor; its bridge
  // over the main canal, and the street south of it, come with the Song
  r('street-e-north', 'main', [[x4, STREET.bankN], [x4, STREET.N2]], MANOR),
  r('street-e-north-bridgehead', 'main', [[x4, -BRIDGE_END], [x4, STREET.bankN]], EAST_BRIDGE),
  r('street-e-north-wards', 'main', [[x4, STREET.N2], [x4, N_END]], WARDS),
  r('street-e-south', 'main', [[x4, BRIDGE_END], [x4, STREET.S2]], EAST_BRIDGE),
  r('street-e-south-lane', 'lane', [[x4, STREET.S2], [x4, S_END]], WARDS),
  // east-west streets: N2 the west gate road, which stops at the back of the Ming garden (at the
  // street of the south gate until the manor is built); S2 the market street
  r('street-n2', 'main', [[GATE.west.x + 14, STREET.N2], [x3, STREET.N2]], WALLED),
  r('street-n2-manor', 'main', [[x3, STREET.N2], [75, STREET.N2]], MANOR),
  r('street-n2-east', 'main', [[x4, STREET.N2], [IN_E, STREET.N2]], LOOMS),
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
  // the west gate's road ran on into the country until the Grand Canal was dug across it; from then
  // it stops at the wharves on the canal's bank, until the bridge of 1100 and the road to the lake
  r('gate-road-west', 'main', [[MOAT.west[0], STREET.N2], [GRAND.west[1], STREET.N2]], WALLED),
  r('gate-road-west-country', 'main', [[GRAND.west[1], STREET.N2], [-766, -99.4]], WALLED, WARDS),
  r('road-lake', 'main', [[GRAND.west[0], STREET.N2], ...LAKE_ROAD.slice(1)], 1100, EXPRESSWAY),
  // (the suburb's street stops short of the main canal's bank until its bridge is built)
  r('suburb-north', 'main', [[OUT.suburbX, -30], [OUT.suburbX, MOAT.north[1]]], 610),
  r('suburb-north-bridgehead', 'main', [[OUT.suburbX, -BRIDGE_END], [OUT.suburbX, -30]], SUBURB_BRIDGE),
  r('suburb-south', 'main', [[OUT.suburbX, BRIDGE_END], [OUT.suburbX, GRAND.south[0]]], SUBURB_BRIDGE),
  r('suburb-station', 'main', [[OUT.suburbX, MOAT.north[0]], [OUT.suburbX, OUT.stationRoad]], 1906),

  // ---------------------------------------------------------------- north of the moat
  r('gate-road-north', 'main', [[x2, MOAT.north[0]], [x2, OUT.stationRoad]], WALLED),
  r('road-north-old', 'main', [[x2, OUT.stationRoad], [x2, -660]], WALLED, 1906),
  r('cut-gate-road', 'main', [[x3, MOAT.north[0]], [x3, OUT.stationRoad]], 1931),
  r('station-road', 'main', [[GRAND.west[1], OUT.stationRoad], [OUT.eastRoad, OUT.stationRoad]], RAILWAY_WORKS),
  // the motor road of 1935, west over the Grand Canal and east, until it is made the national highway
  r('motor-road-west', 'main', [[GRAND.west[0], OUT.stationRoad], [-430, OUT.stationRoad], [-600, -330], [-900, -345], [-1400, -339]], 1935, NATIONAL),
  r('motor-road-east', 'main', [[OUT.eastRoad, OUT.stationRoad], [420, -334], [700, -330], [1400, -323]], 1935, NATIONAL),
  r('north-road', 'main', [[OUT.northRoad, OUT.stationRoad], [OUT.northRoad, -470]], 1953, FLYOVER),
  // (north of the line it goes on as the street of the workers' villages)
  r('north-road-villages', 'main', [[OUT.northRoad, -377], [OUT.northRoad, -470]], FLYOVER),
  r('village-road', 'main', [[200, -470], [200, -640]], FLYOVER, RING_ROAD),
  // (the ramps of the ring road cut it in two; the villages keep the north road)
  r('village-road-north', 'main', [[200, -580], [200, -640]], RING_ROAD),
  // (to the edge of the high-speed station's apron, which reaches 25.6 m south of the plot's centre)
  r('north-road-hsr', 'main', [[OUT.northRoad, -470], [OUT.northRoad, -564.4]], 2011),
  r('lane-l1', 'lane', [[-250, -400], [250, -400]], 1953),
  r('lane-l2', 'lane', [[-250, -470], [250, -470]], 1953),
  r('hsr-west', 'main', [[-45, -570], [-200, -570], [-200, -470]], 2011),
  r('hsr-east', 'main', [[45, -570], [150, -570], [200, -580]], 2011),

  // ---------------------------------------------------------------- east of the moat
  // the east gate's road ran on into the country until the lake was dug across it
  r('gate-road-east', 'main', [[MOAT.east[1], STREET.S2], [460, STREET.S2]], WALLED),
  r('gate-road-east-country', 'main', [[460, STREET.S2], [1300, STREET.S2 + 20]], WALLED, DISTRICT),
  r('rebuilt-gate-road', 'main', [[MOAT.east[1], STREET.N2], [OUT.eastRoad, STREET.N2]], 2012),
  // the farms east of the moat face a path along its bank. At first it runs from the east gate's
  // road south past the one farm there. With the Han farms it runs north to the main canal, where a
  // ferry crosses (scenery.ts), and on past the farms beyond; with the Grand Canal it runs south to
  // the sluice (bridges.ts) and over it to the farm road. The motor road takes its line.
  r('moat-path-east', 'path', [[OUT.eastRoad, STREET.S2], [OUT.eastRoad, 180]], WALLED, EAST_BRIDGE_ROAD),
  r('moat-path-east-ferry', 'path', [[OUT.eastRoad, FERRY_END], [OUT.eastRoad, STREET.S2]], MANOR, EAST_BRIDGE_ROAD),
  r('moat-path-east-canal', 'path', [[OUT.eastRoad, 180], [OUT.eastRoad, GRAND.south[0]]], WARDS, EAST_BRIDGE_ROAD),
  r('moat-path-east-farms', 'path', [[OUT.eastRoad, GRAND.south[1]], [OUT.eastRoad, OUT.farmRoad]], WARDS, EAST_BRIDGE_ROAD),
  r('moat-path-east-north', 'path', [[OUT.eastRoad, -185], [OUT.eastRoad, -FERRY_END]], MANOR, EAST_ROAD),
  r('east-road-north', 'main', [[OUT.eastRoad, OUT.stationRoad], [OUT.eastRoad, -BRIDGE_END]], EAST_ROAD),
  r('east-road-south', 'main', [[OUT.eastRoad, BRIDGE_END], [OUT.eastRoad, GRAND.south[0]]], EAST_BRIDGE_ROAD),
  r('east-road-farms', 'main', [[OUT.eastRoad, GRAND.south[1]], [OUT.eastRoad, OUT.farmRoad]], EAST_BRIDGE_ROAD),
  r('mission-lane', 'lane', [[OUT.eastRoad, -75], [335, -75]], 1903),
  r('civic-avenue', 'main', [[335, -75], [690, -75], [690, -245]], 2008),
  r('park-road', 'main', [[OUT.eastRoad, -245], [690, -245], [690, -327]], 1994),
  r('coach-lane', 'lane', [[OUT.eastRoad, -211], [272, -211]], 1994),
  r('service-lane', 'lane', [[OUT.eastRoad, -150], [520, -150]], 2008),
  r('civic-east', 'main', [[520, -75], [520, -245]], 2008),
  r('mall-east', 'lane', [[422, -75], [422, -150]], 2010),
  r('arts-road', 'lane', [[OUT.eastRoad, 27], [660, 27]], DISTRICT),
  r('temple-road', 'lane', [[OUT.eastRoad, 184], [465, 184]], DISTRICT),
  r('villa-lane', 'lane', [[465, 184], [465, 224], [600, 224]], 2010),

  // ---------------------------------------------------------------- south of the Grand Canal
  // (the south gate stands on the bank of the Grand Canal: its bridge begins at the gate's own front)
  r('road-south', 'main', [[x3, GRAND.south[1]], [x3, 372]], WALLED),
  // (over the river by the bridge of 700; before that there is a ferry)
  r('road-south-country', 'main', [[x3, 372], [x3, 480], [70, 640], [40, 1000], [60, 1400]], 700),
  // (beyond the bridge over the channel of 1986 it goes on as a track to the fields by the river)
  r('farm-road-fields', 'path', [[-345, OUT.farmRoad], [-392, OUT.farmRoad + 2], [-440, OUT.farmRoad + 22], [-470, OUT.farmRoad + 52]], WALLED),
  r('farm-road', 'lane', [[-345, OUT.farmRoad], [660, OUT.farmRoad], [1000, 320], [1400, 318]], WALLED),
];
