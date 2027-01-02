import type { Road } from '@ah/kit';
import { FRONT_Z, NORTH_ROAD, RIVER_ROAD, ROAD_EAST, ROAD_WEST, THIRD_Z, type P2 } from './plan';

/*
 * The streets, with their years.
 *
 * Two paths are older than the town: along the river, and over the ford to the mountain. The plat of 1742 is William
 * Penn's: straight streets crossing at a square. It keeps
 * to that as far as College Avenue. Across the river the streets are laid along the railroad instead, and where the
 * tracks swing south-east below the steel works so do they. The streetcar suburb (1893) goes back to straight lines on the
 * hill; the subdivisions of 1952 have none at all.
 */
const r = (id: string, kind: Road['kind'], pts: P2[], since?: number, until?: number): Road => {
  const road: Road = { id, kind, pts };
  if (since !== undefined) road.since = since;
  if (until !== undefined) road.until = until;
  return road;
};

/** The first settler's log house goes up beside the old path in 1741; the square and Market Street are staked out the next year. */
export const SURVEY = 1742;
export const SQUARE = { x0: -36, x1: 36, z0: -36, z1: 36, since: SURVEY };

export const roads: Road[] = [
  // ---- the paths
  r('north-road', 'main', [NORTH_ROAD[2], NORTH_ROAD[1], NORTH_ROAD[0], [0, -36]]),
  r('north-road-far', 'main', NORTH_ROAD.slice(2), undefined, 1958),
  r('north-road-beyond', 'main', NORTH_ROAD.slice(6), 1958),
  r('path-across-the-square', 'main', [[0, -36], [0, 36]], undefined, SURVEY),
  r('main-street-south', 'main', [[0, 36], [0, 99]]),
  r('south-main', 'main', [[0, 133], [0, 300], [10, 352], [-18, 420], [14, 486], [-20, 560], [-60, 680], [-40, 860]]),
  r('front-street-west', 'main', [[0, FRONT_Z], [-216, FRONT_Z], [-262, 64], [-318, 34], [-352, -4], [-366, -28.4]]),
  r('front-street-east', 'main', [[0, FRONT_Z], [216, FRONT_Z]]),
  r('front-street-far', 'lane', [[216, FRONT_Z], [302, FRONT_Z]]),
  // ---- the plat, and the road through it that became the turnpike
  r('market-street-west', 'main', [[-36, 0], [-216, 0]], SURVEY),
  r('market-street-east', 'main', [[36, 0], [222, 0]], SURVEY),
  r('road-west', 'main', ROAD_WEST, SURVEY),
  r('road-east', 'main', ROAD_EAST, SURVEY, 1955),
  // ---- to the first farms
  r('farm-lane', 'path', [[-326.3, -17], [-326.3, -215]], 1745),
  r('farm-lane-north', 'path', [[-3, -340], [168, -340]], 1745, 1952),
  r('mill-lane', 'path', [[0, 140], [-60, 146], [-160, 152], [-280, 158], [-338, 166]], 1760, 1855),
  // ---- the grid fills in
  r('second-street', 'lane', [[108, -108], [108, FRONT_Z]], 1770),
  r('west-street', 'lane', [[-108, -108], [-108, FRONT_Z]], 1770),
  r('walnut-street', 'lane', [[-108, -108], [108, -108]], 1770),
  r('walnut-street-west', 'lane', [[-216, -108], [-108, -108]], 1855),
  r('walnut-street-east', 'lane', [[108, -108], [216, -108]], 1855),
  r('third-street-north', 'lane', [[216, -216], [216, FRONT_Z]], 1855),
  r('race-street', 'lane', [[-216, -216], [-216, FRONT_Z]], 1855),
  r('second-street-north', 'lane', [[108, -216], [108, -108]], 1865),
  r('west-street-north', 'lane', [[-108, -216], [-108, -108]], 1865),
  r('college-avenue', 'main', [[-216, -216], [216, -216]], 1865),
  // ---- the south side, along the railroad
  r('third-street', 'main', [[-234, THIRD_Z], [250, THIRD_Z]], 1855),
  r('polk-street', 'lane', [[-108, 134], [-108, 300]], 1888),
  r('fourth-street', 'lane', [[-200, 262], [200, 262]], 1888),
  r('fifth-street', 'lane', [[-200, 300], [112, 300]], 1892),
  r('webster-street', 'lane', [[-200, THIRD_Z], [-200, 300]], 1892),
  r('works-street', 'lane', [[96, THIRD_Z], [96, 300]], 1900),
  r('works-gate', 'lane', [[96, 232], [118.5, 232]], 1907),
  r('mill-street', 'lane', [[200, 262], [262, 262], [336, 292], [436, 346]], 1907),
  r('furnace-street', 'lane', [[250, 306], [312, 332], [404, 384]], 1907),
  r('hill-street', 'lane', [[262, 262], [250, 306]], 1907),
  r('slag-street', 'lane', [[345, 297], [320.5, 337]], 1907),
  r('forge-street', 'lane', [[436, 346], [412, 389]], 1907),
  // ---- the streetcar suburb on the hill
  r('alley-east', 'lane', [[29, -222], [29, -314]], 1911),
  r('alley-west', 'lane', [[-29, -254], [-29, -314]], 1911),
  r('race-street-north', 'lane', [[-216, -320], [-216, -216]], 1898),
  r('west-street-hill', 'lane', [[-108, -320], [-108, -216]], 1898),
  r('highland-avenue', 'lane', [[-216, -268], [-32, -268]], 1903),
  r('summit-street', 'lane', [[-216, -320], [-3, -320]], 1909),
  r('third-street-hill', 'lane', [[216, -312], [216, -216]], 1909),
  // ---- the motor age
  r('river-road', 'main', RIVER_ROAD, 1900),
  // a farm track to the house in the woods, paved when the lots along it are sold
  r('orchard-track', 'path', [[-15, -366], [-200, -362]], 1937, 1949),
  r('orchard-lane', 'lane', [[-15, -366], [-200, -362]], 1949),
  r('drive-in-lane', 'lane', [[362, 10.6], [362, 35]], 1948),
  r('sycamore-lane', 'lane', [[-3, -340], [200, -340]], 1952),
  r('meadow-drive', 'lane', [[192, -340], [200, -340], [262, -350], [314, -386], [330, -440], [306, -492], [246, -522], [170, -528], [96, -518], [30, -508], [-42, -506]], 1953),
  r('robin-lane', 'lane', [[110, -402], [172, -410], [222, -432], [246, -470], [246, -520]], 1955),
  r('wren-court', 'lane', [[96, -518], [92, -478], [60, -456]], 1956),
  r('lark-lane', 'lane', [[92, -478], [150, -466], [200, -474], [246, -497]], 1958),
  r('airport-road', 'lane', [[-540, -94], [-545, -150], [-556, -180], [-560, -209.5]], 1950),
  r('school-lane', 'lane', [[-54, -484], [-92, -478]], 1951),
  r('cherry-lane', 'lane', [[-25, -402], [110, -402]], 1964),
  r('walnut-street-far-east', 'lane', [[216, -108], [270, -108]], 1970),
  r('tower-drive', 'lane', [[-290, -7], [-290, -40]], 1972),
  r('mall-drive', 'lane', [[338, -9.6], [338, -44]], 1976),
  r('office-drive', 'lane', [[-66, -545], [-190, -545]], 1987),
  r('warehouse-road', 'lane', [[-92, -743], [-200, -743]], 2016),
];
