import type { Road } from '@ah/kit';
import { CORNICHE, FAR, X, Z, bankLine, bankZ, bend, cornicheZ, farLine, farZ } from './plan';

/*
 * The streets and roads, with their years.
 *
 * The oldest are the path along the river bank, the street from the landing through the gate into the town (x 50),
 * the temple's way (x -110) and the track along the desert edge: until 2900 BC trodden paths that wander, then
 * laid out straight. The old town's lanes run east and west
 * across the mound: its cross lanes are only footpaths and stay so. From 1826 the state
 * lays out the avenue (x 262) east of the mound, from 1897 Railway Street (z 100) and from 1896 the
 * river road (a corniche only since 1956). Nothing dug is crossed without a culvert or a bridge (water.ts).
 */
const r = (id: string, kind: Road['kind'], pts: [number, number][], since?: number, until?: number): Road => {
  const road: Road = { id, kind, pts };
  if (since !== undefined) road.since = since;
  if (until !== undefined) road.until = until;
  return road;
};
/** The year the lanes of the brick town are laid out; before it there are only trodden paths. */
export const LAID_OUT = -2900;
const EAST = 660;
const WEST = -640;
/**
 * The road on the canal's south bank. Until 1945 it is earth; then it becomes the agricultural road, the main road up the
 * valley, which beyond the town leaves the canal to both sides (highways.ts).
 */
const CANAL_ROAD: [number, number][] = [...bend([[-1180, -70], [-960, -96], [-800, -128], [-700, -152], [-640, Z.canalRoad]], 30), [-590, Z.canalRoad], [900, Z.canalRoad]];

/** A path as feet make it: the places it goes by, with a bend put in between them. */
const trodden = (id: string, pts: [number, number][], sway: number, since?: number, until: number = LAID_OUT): Road => {
  const out: [number, number][] = [pts[0]];
  for (let i = 0; i + 1 < pts.length; i++) {
    const [[ax, az], [bx, bz]] = [pts[i], pts[i + 1]];
    const L = Math.hypot(bx - ax, bz - az);
    const n = Math.max(1, Math.round(L / 13));
    for (let k = 1; k <= n; k++) {
      const t = k / n;
      const s = k === n ? 0 : sway * Math.sin((ax + bz) * 0.37 + i * 2.1 + t * L * 0.085) * Math.min(1, 4 * t * (1 - t) + 0.25);
      out.push([Math.round((ax + (bx - ax) * t - ((bz - az) / L) * s) * 10) / 10, Math.round((az + (bz - az) * t + ((bx - ax) / L) * s) * 10) / 10]);
    }
  }
  // (feet cut corners: each bend is rounded off over a few metres, which moves it by less than the path is wide)
  const round: [number, number][] = [out[0]];
  for (let i = 1; i + 1 < out.length; i++) {
    const [[ax, az], [vx, vz], [bx, bz]] = [out[i - 1], out[i], out[i + 1]];
    const [la, lb] = [Math.hypot(ax - vx, az - vz), Math.hypot(bx - vx, bz - vz)];
    const turn = Math.acos(Math.max(-1, Math.min(1, ((vx - ax) * (bx - vx) + (vz - az) * (bz - vz)) / (la * lb || 1))));
    if (turn < 0.12 || la < 2 || lb < 2) {
      round.push(out[i]);
      continue;
    }
    const [ka, kb] = [Math.min(4, la * 0.4) / la, Math.min(4, lb * 0.4) / lb];
    const [p0, p1]: [number, number][] = [[vx + (ax - vx) * ka, vz + (az - vz) * ka], [vx + (bx - vx) * kb, vz + (bz - vz) * kb]];
    for (const t of [0, 0.25, 0.5, 0.75, 1]) {
      const [u, w] = [(1 - t) * (1 - t), t * t];
      round.push([Math.round((u * p0[0] + 2 * t * (1 - t) * vx + w * p1[0]) * 10) / 10, Math.round((u * p0[1] + 2 * t * (1 - t) * vz + w * p1[1]) * 10) / 10]);
    }
  }
  round.push(out[out.length - 1]);
  return r(id, 'path', round, since, until);
};

export const roads: Road[] = [
  // ---- the first paths, before the lanes were laid out: along the river, through the hamlet, along the desert's edge
  trodden('first-bank', [-584, -500, -420, -300, -200, X.temple, -80, -70, -58, -48, 54, 130, 210, 300, 380, 460, 540, 620, 700, 780, 900].map((x): [number, number] => [x, bankZ(x)]), 2.5),
  trodden('first-river', [[54, bankZ(54)], [38, -205], [56, -160], [X.main, -101], [X.main, -89], [X.main, -77]], 4),
  trodden('first-main', [[X.main, -77], [44, -52], [55, -28], [46, -4], [52, 16], [X.main, 38], [X.main, 50], [58, 92], [40, 141]], 2.2),
  trodden('first-north', [[46, -60], [30, -64], [12, -66], [-6, -65], [-24, -66], [-60, -66], [-72, -66], [-92, -48], [X.temple, -34]], 1),
  trodden('first-south', [[46, -4], [28, -7], [10, 11], [-10, 5], [-32, 12], [-56, 20]], 1.2),
  trodden('first-east', [[55, -28], [74, -22], [90, -5], [101, -4], [124, -6], [150, -5], [168, -6]], 1),
  trodden('first-yards', [[X.main, 38], [20, 40], [-26, 40.5], [-54, 37]], 0.8),
  trodden('first-landing', [[X.temple, -275], [-116, -228], [-104, -180], [-114, -135], [X.temple, -34]], 3.5),
  trodden('first-edge', [[WEST, 141], [-260, 144], [40, 141], [330, 143], [EAST, 141]], 3),
  trodden('first-graves', [[40, 141], [10, 172], [-90, 176], [-300, 178], [-470, 175]], 3),
  trodden('first-desert', [[40, 141], [130, 172], [280, Z.track]], 3),
  trodden('first-far', [-760, -640, -560, -455, -380, -300, -200, -111.7, -60, 30, 180, 340, 440, 540, 700, 840, 980].map((x): [number, number] => [x, farZ(x)]), 3),
  trodden('first-far-lane', [[-111.7, -425], [-108, -480], [-113, -540]], 2.5),
  // ---- along the river
  r('bank-path', 'path', bankLine(-584, 900), LAID_OUT, 1896),
  r('bank-path-foot', 'path', [[-584, bankZ(-584)], [-590, -196], [-590, Z.canalRoad]], LAID_OUT),
  r('corniche', 'main', [[-288, -217], [-279, -234], ...CORNICHE], 1896),
  r('factory-road', 'lane', [[-392, -217], [-288, -217]], 1896),
  r('bank-path-west', 'path', bankLine(-584, -474), 1896),
  r('bank-path-east', 'path', bankLine(540, 900), 1896),
  r('landing-road', 'lane', [[X.temple, -275], [X.temple, cornicheZ(X.temple)]], 1898),
  r('hotel-lane', 'lane', [[X.main, Z.back], [X.avenue, Z.back]], 1898),
  r('canal-road', 'path', CANAL_ROAD, LAID_OUT, 1896),
  r('canal-road-late', 'path', CANAL_ROAD, 1896, 1945),
  // (the two ends of the town's stretch of the agricultural road: the rest of it is in highways.ts)
  r('canal-street', 'lane', [[-330, Z.canalRoad], [X.barrage, Z.canalRoad]], 1945),
  // ---- the old town
  r('river-street', 'lane', [[X.main, bankZ(X.main)], [X.main, -18]], LAID_OUT, 1896),
  r('river-street-late', 'lane', [[X.main, cornicheZ(X.main)], [X.main, -18]], 1896),
  r('main-street', 'lane', [[X.main, -18], [X.main, Z.bazaar]], LAID_OUT, 130),
  r('main-street-3', 'lane', [[X.main, -2.4], [X.main, Z.bazaar]], 1760),
  r('main-street-mid', 'lane', [[X.main, -18], [X.main, -2.4]], 130),
  r('main-street-south', 'lane', [[X.main, Z.bazaar], [X.main, 88]], -2050),
  r('south-path', 'path', [[X.main, 88], [X.main, Z.track]], -2050, 1897),
  r('station-street', 'lane', [[X.main, 88], [X.main, Z.railStreet]], 1897),
  r('south-lane', 'lane', [[X.main, Z.railStreet], [X.main, Z.edge]], 1897),
  r('fort-path', 'path', [[X.main, Z.edge], [X.main, Z.track]], 1897),
  r('gate-path', 'path', [[X.main, -104], [18, -100], [-14, -103], [-44, -98], [-76, -99], [X.temple, -104]], LAID_OUT, -1550),
  r('governors-lane', 'lane', [[X.main, Z.gov], [-62, Z.gov]], LAID_OUT, -1550),
  r('governors-street', 'lane', [[X.temple, Z.gov], [190, Z.gov]], -1550),
  r('governors-lane-east', 'path', [[X.main, Z.gov], [92, Z.gov]], LAID_OUT, -1550),
  r('mansion-lane', 'path', [[92, Z.gov], [190, Z.gov]], -1850, -1550),
  r('mid-lane', 'path', [[-62, Z.mid], [X.main, Z.mid]], LAID_OUT),
  r('mid-lane-east', 'path', [[X.main, Z.mid], [185, Z.mid]], LAID_OUT),
  r('row-lane', 'path', [[-18, Z.row], [X.main, Z.row]], LAID_OUT, 640),
  r('court-lane', 'path', [[-62, Z.row], [-24, Z.row]], 1840),
  r('row-lane-early', 'path', [[X.main, Z.row], [92, Z.row]], LAID_OUT, -1550),
  r('row-lane-east', 'path', [[X.main, Z.row], [X.alley, Z.row]], -1550, 1315),
  r('row-lane-east-mid', 'path', [[95.5, Z.row], [X.alley, Z.row]], 1315, 1690),
  r('row-lane-east-late', 'path', [[X.main, Z.row], [X.alley, Z.row]], 1690),
  r('row-lane-far', 'path', [[X.alley, Z.row], [142, Z.row]], -1010),
  r('ring-lane', 'path', [[-62, 39.6], [91, 39.6]], LAID_OUT, -1550),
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
  r('temple-way', 'lane', [[X.temple, -275], [X.temple, -30]], LAID_OUT, 1898),
  r('temple-way-late', 'lane', [[X.temple, cornicheZ(X.temple)], [X.temple, -30]], 1898),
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
  r('dike-path', 'path', [[X.dike, bankZ(X.dike)], [X.dike, Z.track]], -2400),
  r('field-path', 'path', [[X.dike, -207.5], [X.temple, -207.5]], -2900),
  r('far-field-path', 'path', [[-520, Z.canalRoad], [-520, -127]], -2200),
  r('nilometer-path', 'path', [[-142.5, -271], [-142.5, bankZ(-142.5)]], -250),
  r('pump-path', 'path', [[-205, -266], [-205, bankZ(-205)]], 1869),
  r('rows-path', 'path', [[-284, -191], [X.dike, -191]], 1896),
  r('east-path', 'path', [[190, Z.gov], [X.foot, Z.eastRoad], [EAST, Z.eastRoad]], -1850, 1890),
  r('east-street', 'lane', [[190, Z.gov], [X.foot, Z.eastRoad], [606, Z.eastRoad]], 1890),
  r('field-edge', 'path', [[WEST, Z.edge], [EAST, Z.edge]], LAID_OUT, 1968),
  r('field-edge-west', 'path', [[WEST, Z.edge], [-436, Z.edge]], 1968),
  r('edge-road', 'lane', [[-436, Z.edge], [X.barrage, Z.edge]], 1968),
  r('field-edge-east', 'path', [[X.barrage, Z.edge], [EAST, Z.edge]], 1968),
  // ---- the desert
  r('terrace-track', 'path', [[-470, Z.track], [280, Z.track]], LAID_OUT),
  r('tomb-path', 'path', [[-76, Z.track], [-76, 294], [-60, 306]], -1950),
  r('desert-road', 'path', [[280, Z.track], [430, 181], [516, 214], [556, 290], [577, 303], [640, 301], [FAR, 298]], undefined, 1968),
  r('desert-road-old', 'path', [[280, Z.track], [430, 181], [516, 214], [556, 290], [577, 303]], 1968, 2010),
  // ---- the new town in the desert
  r('shrine-lane', 'path', [[577, 303], [630, 303]], 2010),
  r('new-town-a', 'lane', [[548, 268], [628, 268]], 2010),
  r('new-town-b', 'lane', [[644, 262], [684, 262]], 2010),
  r('saint-lane', 'lane', [[80, Z.track], [92, 196]], 1760),
  r('gourna-path', 'path', [[-456, Z.track], [-439, 200]], 1946),
  // ---- the new town
  r('avenue', 'main', [[X.avenue, bankZ(X.avenue)], [X.avenue, Z.railStreet]], 1826),
  r('avenue-corniche', 'main', [[X.avenue, cornicheZ(X.avenue)], [X.avenue, bankZ(X.avenue)]], 1896),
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
  r('far-track', 'path', farLine(-436, 980), LAID_OUT),
  r('far-track-west', 'path', farLine(-900, -474), LAID_OUT),
  r('far-lane', 'path', [[-111.7, -425], [-111.7, -540]], LAID_OUT),
  r('barrage-far', 'main', bend([[X.barrage, -425], [468, -470], [500, -512], [580, -540], [720, -556], [900, -560], [1200, -540]], 24), 1930),
  // ---- after 1968 (the desert road itself is in highways.ts)
  r('smelter-road', 'main', [[330, 204], [430, 204], [470, 192], [498, 167.5]], 1974),
];
