import type { Road } from '@ah/kit';
import { FAR, X, Z } from './plan';

/*
 * The streets and roads, with their years.
 *
 * The oldest are the path along the river bank, the street from the landing through the gate into the town (x 50),
 * the temple's way (x -110) and the track along the desert edge. The old town's lanes run east and west
 * across the mound: its cross lanes are only footpaths and stay so. From 1826 the state
 * lays out the avenue (x 262) east of the mound, from 1897 Railway Street (z 100) and from 1898 the
 * corniche. Nothing dug is crossed without a culvert or a bridge (water.ts).
 */
const r = (id: string, kind: Road['kind'], pts: [number, number][], since?: number, until?: number): Road => {
  const road: Road = { id, kind, pts };
  if (since !== undefined) road.since = since;
  if (until !== undefined) road.until = until;
  return road;
};
const EAST = 620;
const WEST = -640;

export const roads: Road[] = [
  // ---- along the river
  r('bank-path', 'path', [[WEST, Z.bank], [540, Z.bank]], undefined, 1896),
  r('corniche', 'main', [[-290, -228], [-264, -254], [X.barrage, Z.corniche]], 1896),
  r('factory-road', 'lane', [[-436, -228], [-290, -228]], 1896),
  r('bank-path-west', 'path', [[WEST, Z.bank], [-474, Z.bank]], 1896),
  r('landing-road', 'lane', [[X.temple, -275], [X.temple, Z.corniche]], 1898),
  r('hotel-lane', 'lane', [[X.main, Z.back], [X.avenue, Z.back]], 1898),
  r('canal-road', 'path', [[WEST, Z.canalRoad], [EAST, Z.canalRoad]], undefined, 1896),
  r('canal-road-west', 'path', [[WEST, Z.canalRoad], [-464, Z.canalRoad]], 1896),
  r('canal-road-east', 'path', [[-446, Z.canalRoad], [EAST, Z.canalRoad]], 1896, 1964),
  r('canal-street', 'lane', [[-436, Z.canalRoad], [EAST, Z.canalRoad]], 1964),
  // ---- the old town
  r('river-street', 'lane', [[X.main, Z.bank], [X.main, -18]], undefined, 1898),
  r('river-street-late', 'lane', [[X.main, Z.corniche], [X.main, -18]], 1898),
  r('main-street', 'lane', [[X.main, -18], [X.main, Z.bazaar]], undefined, 130),
  r('main-street-3', 'lane', [[X.main, -2.4], [X.main, Z.bazaar]], 1760),
  r('main-street-mid', 'lane', [[X.main, -18], [X.main, -2.4]], 130),
  r('main-street-south', 'lane', [[X.main, Z.bazaar], [X.main, 88]], -2050),
  r('south-path', 'path', [[X.main, 88], [X.main, Z.track]], -2050, 1897),
  r('station-street', 'lane', [[X.main, 88], [X.main, Z.railStreet]], 1897),
  r('south-lane', 'lane', [[X.main, Z.railStreet], [X.main, Z.edge]], 1897),
  r('fort-path', 'path', [[X.main, Z.edge], [X.main, Z.track]], 1897),
  r('gate-path', 'path', [[X.main, -104], [X.temple, -104]], -3300, -1550),
  r('governors-lane', 'lane', [[X.main, Z.gov], [-62, Z.gov]], undefined, -1550),
  r('governors-street', 'lane', [[X.temple, Z.gov], [190, Z.gov]], -1550),
  r('governors-lane-east', 'path', [[X.main, Z.gov], [92, Z.gov]], undefined, -1550),
  r('mansion-lane', 'path', [[92, Z.gov], [190, Z.gov]], -1850, -1550),
  r('mid-lane', 'path', [[-62, Z.mid], [X.main, Z.mid]]),
  r('mid-lane-east', 'path', [[X.main, Z.mid], [185, Z.mid]]),
  r('row-lane', 'path', [[-18, Z.row], [X.main, Z.row]], undefined, 640),
  r('court-lane', 'path', [[-62, Z.row], [-24, Z.row]], 1840),
  r('row-lane-early', 'path', [[X.main, Z.row], [92, Z.row]], undefined, -1550),
  r('row-lane-east', 'path', [[X.main, Z.row], [X.alley, Z.row]], -1550, 1315),
  r('row-lane-east-mid', 'path', [[95.5, Z.row], [X.alley, Z.row]], 1315, 1690),
  r('row-lane-east-late', 'path', [[X.main, Z.row], [X.alley, Z.row]], 1690),
  r('row-lane-far', 'path', [[X.alley, Z.row], [142, Z.row]], -1010),
  r('ring-lane', 'path', [[-62, 39.6], [91, 39.6]], undefined, -1550),
  r('bazaar-street', 'lane', [[-62, Z.bazaar], [186, Z.bazaar]], -1550),
  r('alley-east', 'path', [[X.alley, Z.gov], [X.alley, Z.wallLane]], -1500),
  r('alley-works', 'path', [[X.alley2, Z.mid], [X.alley2, Z.bazaar]], -1500),
  r('alley-south', 'path', [[X.copt, Z.bazaar], [X.copt, Z.wallLane]], -1200),
  r('wall-lane', 'path', [[-60, Z.wallLane], [184, Z.wallLane]], -900, 1780),
  r('wall-lane-west', 'path', [[-60, Z.wallLane], [-9, Z.wallLane]], 1780),
  r('wall-lane-east', 'path', [[18.5, Z.wallLane], [184, Z.wallLane]], 1780),
  r('port-lane', 'path', [[-8, Z.spur], [X.main, Z.spur]], 90, 1300),
  r('port-lane-east', 'path', [[X.main, Z.spur], [186, Z.spur]], 90, 1262),
  r('port-lane-late', 'path', [[-8, Z.spur], [186, Z.spur]], 1690),
  r('mosque-path', 'path', [[-13, Z.gov], [-7, -49]], 680),
  r('madrasa-path', 'path', [[-14, Z.canalRoad], [-1, -138]], 1310, 1690),
  r('citadel-path', 'path', [[X.main, -152], [90, -152], [121, -139]], 1290, 1690),
  r('garden-lane', 'path', [[X.temple, -137.5], [-22, -137.5]], 1975),
  // ---- the temple
  r('temple-way', 'lane', [[X.temple, -275], [X.temple, -30]], undefined, 1898),
  r('temple-way-late', 'lane', [[X.temple, Z.corniche], [X.temple, -30]], 1898),
  r('temple-east', 'path', [[-70.5, Z.gov], [-70.5, Z.templeLane]], -370),
  r('temple-south', 'path', [[X.west, Z.templeLane], [-62, Z.templeLane]], -370),
  r('west-path', 'path', [[X.west, -100], [X.west, Z.track]], -1400, 1897),
  r('west-street', 'path', [[X.west, -100], [X.west, Z.railStreet]], 1897),
  r('monastery-road', 'path', [[X.west, Z.track], [X.west, 292]], 330, 1985),
  r('monastery-track', 'path', [[X.west, Z.railStreet], [X.west, Z.track]], 1897, 1985),
  r('coach-road', 'lane', [[X.west, Z.railStreet], [X.west, 292]], 1985),
  // ---- the fields
  r('west-road', 'path', [[X.west, Z.westRoad], [WEST, Z.westRoad]], -2400, 1964),
  r('west-street-fields', 'lane', [[X.west, Z.westRoad], [WEST, Z.westRoad]], 1964),
  r('dike-path', 'path', [[X.dike, Z.bank], [X.dike, Z.track]], -2400),
  r('field-path', 'path', [[X.dike, -207.5], [X.temple, -207.5]], -2900),
  r('far-field-path', 'path', [[-520, Z.bank], [-520, -206]], -2200),
  r('nilometer-path', 'path', [[-142.5, -271], [-142.5, Z.bank]], -250),
  r('pump-path', 'path', [[-205, -266], [-205, Z.bank]], 1869),
  r('rows-path', 'path', [[-284, -185.8], [X.dike, -185.8]], 1896),
  r('east-path', 'path', [[190, Z.gov], [X.foot, Z.eastRoad], [EAST, Z.eastRoad]], -1850, 1890),
  r('east-street', 'lane', [[190, Z.gov], [X.foot, Z.eastRoad], [EAST, Z.eastRoad]], 1890),
  r('field-edge', 'path', [[WEST, Z.edge], [EAST, Z.edge]], undefined, 1968),
  r('field-edge-west', 'path', [[WEST, Z.edge], [-436, Z.edge]], 1968),
  r('edge-road', 'lane', [[-436, Z.edge], [X.barrage, Z.edge]], 1968),
  r('field-edge-east', 'path', [[X.barrage, Z.edge], [EAST, Z.edge]], 1968),
  // ---- the desert
  r('terrace-track', 'path', [[-470, Z.track], [280, Z.track]]),
  r('tomb-path', 'path', [[-76, Z.track], [-76, 294], [-60, 306]], -1950),
  r('desert-road', 'path', [[280, Z.track], [430, 181], [516, 214], [556, 290], [577, 303], [640, 301], [FAR, 300]]),
  r('saint-lane', 'lane', [[80, Z.track], [92, 196]], 1760),
  r('gourna-path', 'path', [[-456, Z.track], [-439, 200]], 1946),
  // ---- the new town
  r('avenue', 'main', [[X.avenue, Z.bank], [X.avenue, Z.railStreet]], 1826),
  r('avenue-corniche', 'main', [[X.avenue, Z.corniche], [X.avenue, Z.bank]], 1898),
  r('avenue-south', 'path', [[X.avenue, Z.railStreet], [X.avenue, Z.track]], 1826),
  r('bazaar-new', 'main', [[186, Z.bazaar], [X.avenue, Z.bazaar]], 1826),
  r('bazaar-newer', 'main', [[X.avenue, Z.bazaar], [X.second, Z.bazaar]], 1890),
  r('mill-road', 'main', [[X.avenue, Z.railStreet], [328, Z.railStreet]], 1826, 1896),
  r('railway-street', 'main', [[-366, Z.railStreet], [X.barrage, Z.railStreet]], 1896),
  r('foot-lane', 'lane', [[X.foot, Z.canalRoad], [X.foot, Z.bazaar]], 1890),
  r('second-street', 'main', [[X.second, Z.canalRoad], [X.second, Z.railStreet]], 1890),
  r('new-street', 'lane', [[X.foot, Z.new], [X.barrage, Z.new]], 1905),
  r('barrage-road', 'main', [[X.barrage, -275], [X.barrage, Z.edge]], 1930),
  // ---- the far bank
  r('far-track', 'path', [[-436, -432], [EAST, -432]]),
  r('far-track-west', 'path', [[WEST, -432], [-474, -432]]),
  r('far-lane', 'path', [[-111.7, -425], [-111.7, -540]]),
  r('barrage-far', 'main', [[X.barrage, -425], [X.barrage, -500], [FAR, -508]], 1930),
  // ---- after 1968
  r('desert-highway', 'highway', [[X.barrage, Z.edge], [486, 164], [536, 178], [FAR, 182]], 1968),
  r('smelter-road', 'main', [[330, 204], [430, 204], [470, 192], [498, 167.5]], 1974),
];
