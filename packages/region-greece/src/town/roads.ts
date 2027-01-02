import type { Road } from '@ah/kit';
import { AVENUES, CASTLE_WAY, KNOLL_WAY, X, Z, type P2, type P3 } from './plan';

/*
 * The streets and roads, with their years.
 *
 * The oldest are paths about the knoll. The harbour road (x 0) and the road east to the Isthmus (z -62) come with the
 * archaic city, the straight streets of the terrace from 700 BC on; they thin to trodden paths after 1312, on nearly
 * the same lines, and a few of them are village streets again from 1858. The streets by the sea are laid out in 1858.
 * The motorway and the railways are drawn by railway.ts.
 */
const r = (id: string, kind: Road['kind'], pts: P2[], since?: number, until?: number): Road => {
  const road: Road = { id, kind, pts };
  if (since !== undefined) road.since = since;
  if (until !== undefined) road.until = until;
  return road;
};
const flat = (l: P3[]): P2[] => l.map(([x, z]) => [x, z]);
const FAR = 700;
/** A path as feet make it: the places it goes by, with a sway put in between them. */
const trodden = (id: string, pts: P2[], sway: number, since?: number, until?: number): Road => {
  const out: P2[] = [pts[0]];
  for (let i = 0; i + 1 < pts.length; i++) {
    const [[ax, az], [bx, bz]] = [pts[i], pts[i + 1]];
    const L = Math.hypot(bx - ax, bz - az);
    const n = Math.max(1, Math.round(L / 11));
    for (let k = 1; k <= n; k++) {
      const t = k / n;
      const s = k === n ? 0 : sway * Math.sin((ax + bz) * 0.37 + i * 2.1 + t * L * 0.07) * Math.min(1, 4 * t * (1 - t) + 0.2);
      out.push([Math.round((ax + (bx - ax) * t - ((bz - az) / L) * s) * 10) / 10, Math.round((az + (bz - az) * t + ((bx - ax) / L) * s) * 10) / 10]);
    }
  }
  return r(id, 'path', out, since, until);
};
/** The lanes of the terrace that run east and west: the eastern quarter's, and the western one's. */
export const LANES_E = [46, 84.5, 123, 161.5, 200, 238.5];
export const LANES_W = [198.9, 238.5];
/** Its streets that run north and south. */
export const [E1, E2, E3] = [116, 172, 228];
/** The shops' side of the forum, and where the road comes into it. */
export const FORUM_N = 138.7;
const COAST: P2[] = [[-FAR, -372], [-112, -372], [-59, -386], [-30, Z.coast], [413, Z.coast], [432, -386], [444, -350], [462, -324], [500, -318], [FAR + 40, -318]];
const CITY = 1312; // the lanes of the ancient and the medieval town
const VILLAGE = 1858;
const TOWN = 1858;
/** The lanes of the old village from 1858: which of the eastern lanes carry on. */
const KEPT = [84.5, 123, 161.5, 200];

export const roads: Road[] = [
  // ---- the country
  r('coast-path', 'path', COAST, undefined, 1829),
  r('coast-road', 'main', COAST, 1829),
  r('harbour-road', 'main', [[X.harbour, Z.quay], [X.harbour, 117.3]], -760, 1898),
  r('harbour-road-short', 'main', [[X.harbour, Z.quay], [X.harbour, -76]], 1898),
  r('arch-way', 'lane', [[X.harbour, 117.3], [X.harbour, FORUM_N]], -650, 15),
  trodden('arch-way-first', [[X.harbour, 117.3], [60, 121], [E1, 123]], 1, -760, -650),
  r('arch-way-south', 'lane', [[X.harbour, 126.7], [X.harbour, FORUM_N]], 15, 600),
  r('arch-way-path-first', 'path', [[X.harbour, 117.3], [X.harbour, FORUM_N], [5.4, 146], [5.4, 189]], 600, 726),
  r('arch-way-path', 'path', [[X.harbour, 117.3], [X.harbour, FORUM_N], [5.4, 146], [5.4, 189], [8, 238.5]], 726, 1896),
  r('arch-way-path-last', 'path', [[X.harbour, 117.3], [X.harbour, FORUM_N], [5.4, 146], [5.4, 189], [8, 246]], 1896, 1898),
  trodden('way-old-stoa', [[X.south, 238.5], [8, 238.5], [E1, 238.5]], 0.5, 600, 1896),
  r('harbour-strand', 'main', [[X.harbour, Z.quay], [X.harbour, -463]], -760, TOWN),
  r('isthmus-path', 'path', [[250, Z.isthmus], [FAR + 40, Z.isthmus]], undefined, -760),
  r('isthmus-road', 'main', [[X.harbour, -76], [44, Z.isthmus], [FAR + 40, Z.isthmus]], -760),
  r('west-road', 'main', [[X.south, 160], [-284, 160], [-289, 160], [-294, 160], [-299, 160], [-306, 160], [-314, 159.8], [-322, 159.6], [-332, 159.3], [-FAR, 150]], -760),
  r('south-road-north', 'main', [[X.south, 160], [X.south, 120]], -650, -480),
  r('south-road-first', 'main', [[X.south, 160], [X.south, 57]], -480, 1896),
  r('theatre-path', 'path', [[X.south, 160], [X.south, 57], [-148, 47], [-155, 42]], 1928),
  r('south-road', 'main', [[X.south, 160], [X.south, 314], [-148, 324], [-156, 332], [-168, 337.6], [-180, 339.8], [-210, 339.8], [-232, 356], [-244, 398], [-250, 520], [-262, FAR]], -760),
  r('south-path', 'path', [[X.south, 252], [X.south, 314], [-148, 324], [-156, 332], [-168, 337.6], [-180, 339.8], [-210, 339.8], [-232, 356], [-244, 398], [-250, 520], [-262, FAR]], undefined, -760),
  trodden('west-field-track', [[0, -137], [-210, -137], [-406, -128], [-640, -132], [-FAR, -133]], 2, -700, 2008),
  trodden('west-field-track-short', [[0, -137], [-210, -137], [-372, -129], [-396, -90], [-400, 20], [-400, 158.4]], 2, 2008),
  trodden('east-field-track', [[0, -200], [60, -201], [262, -194], [340, -108], [420, -104], [640, -110], [FAR + 40, -112]], 2, -700, 1969),
  r('neck-path', 'path', [[413, Z.coast], [424, -406], [436, -418], [442, -422.6], [449, -428], [455, -432.6], [462, -438], [466, -438.6], [470, -439.2], [476, -440]]),
  r('neck-path-early', 'path', [[476, -440], [492, -440], [520, -430]], undefined, -590),
  r('neck-path-east', 'path', [[476, -440], [492, -440], [520, -430]], -100),
  // ---- about the knoll
  trodden('knoll-way', [[314, Z.isthmus], [314, 20], [314, 160], [326, 186]], 0.5),
  r('knoll-climb', 'path', flat(KNOLL_WAY).slice(0, 3), -1380),
  r('knoll-ramp', 'path', [[366, 134], [373, 138.4], [384.6, 140.4]], -1380, -1250),
  r('knoll-gate', 'path', [[366, 134], [373, 122], [377, 120.8]], -1250),
  trodden('knoll-lane-1', [[314, 88], [263, 88], [260, 64], [262, 49]], 0.4, undefined, -864),
  trodden('knoll-lane-2', [[314, 160], [260, 160], [259, 181], [262, 187]], 0.4, undefined, -864),
  trodden('city-to-knoll', [[E3, 123], [246, 123], [264, 88], [314, 88]], 0.4, -760),
  trodden('country-road', [[326, 186], [330, 250], [330, 326], [345, 420], [352, 520], [366, FAR]], 0.3),
  trodden('early-south-way', [[326, 186], [300, 252], [262, 266], [150, 257], [X.south, 252]], 1, undefined, -760),
  trodden('early-shore-way', [[250, Z.isthmus], [180, -190], [92, -330], [70, Z.coast]], 2, undefined, -760),
  trodden('games-path', [[337, 372], [262, 371], [258, 334]], 0.5, -320, -100),
  // ---- the streets of the terrace
  ...LANES_E.flatMap((z, i) => [
    r(`lane-e${i + 1}`, 'lane', [[E1, z], [E3, z]], -650, CITY),
    ...(z === 238.5 ? [] : [trodden(`way-e${i + 1}`, [[i ? E1 : 107, z], [E2, z], [E3, z]], 0.9, i === 1 || i === 2 || i === 3 ? CITY : 1680, KEPT.includes(z) ? VILLAGE : undefined)]),
    ...(i === 0 || i === 4 || i === 5 ? [trodden(`way-e${i + 1}-old`, [[i ? E1 : 107, z], [E2, z], [E3, z]], 0.9, CITY, 1475)] : []),
    ...(i < 4 ? [trodden(`hamlet-e${i + 1}`, [[E1, z], [E2, z], [E3, z]], 0.9, -950, -650)] : []),
    ...(KEPT.includes(z) ? [r(`village-e${i + 1}`, 'path', [[E1, z], [E3, z]], VILLAGE)] : []),
  ]),
  ...LANES_W.flatMap((z, i) => [
    r(`lane-w${i + 1}`, 'lane', [[X.west, z], [X.south, z]], -650, 410),
    // (while the late wall bars it, it ends at the houses before the wall; when they are gone, a path turns to the west gate)
    r(`lane-w${i + 1}-outside`, 'lane', [[X.west, z], [-157, z]], 410, i ? 643 : 618),
    trodden(`way-w${i + 1}-outside`, [[X.west, z], [-160.5, z], [-158.5, z - 4], [-158.5, i ? LANES_W[0] : 160]], 0.4, i ? 643 : 618, 760),
    r(`lane-w${i + 1}-late`, 'lane', [[X.west, z], [X.south, z]], 760, CITY),
    ...(i ? [] : [trodden(`way-w${i + 1}`, [[X.west, z], [X.south, z]], 0.9, CITY, 1862)]),
    ...(i ? [trodden('way-w2', [[X.west, z], [X.south, z]], 0.9, CITY, 1450), trodden('way-w2-again', [[-181, z], [X.south, z]], 0.9, 1680, 1862)] : []),
  ]),
  r('lane-w0', 'lane', [[X.west, 120], [X.south, 120]], -650, 95),
  trodden('way-w3-first', [[-193.6, 238.5], [-179, 238.5]], 0.3, 1680, 1701),
  trodden('way-w3-yard', [[-179, 238.5], [-182, 243], [-190, 249], [-204, 249], [-218, 240]], 0.6, 1701, 1846),
  trodden('way-w0', [[X.west, 120], [X.south, 120]], 0.6, 1050, 1430),
  r('lane-stoa', 'lane', [[X.south, 238.5], [E1, 238.5]], -650, 410),
  r('lane-stoa-late', 'lane', [[X.south, 238.5], [108, 238.5]], 410, 600),
  r('lane-forum-west', 'lane', [[X.south, FORUM_N], [-80, FORUM_N]], -650, 1312),
  r('lane-forum-east', 'lane', [[-80, FORUM_N], [E1, FORUM_N]], -650, 1312),
  trodden('way-forum', [[X.south, FORUM_N], [-80, FORUM_N], [0, FORUM_N], [E1, FORUM_N]], 0.6, 1312, 1896),
  r('village-south', 'lane', [[X.south, 246], [84, 246], [E1, 234], [E1, 200]], 1896),
  r('lane-spring', 'lane', [[50, 84.5], [E1, 84.5]], -650, 410),
  r('lane-spring-late', 'lane', [[50, 84.5], [108, 84.5]], 410, 640),
  trodden('way-spring-first', [[50, 84.5], [84, 84.5]], 0.3, 640, 760),
  r('lane-spring-again', 'lane', [[50, 84.5], [E1, 84.5]], 760, 1312),
  trodden('way-spring', [[50, 84.5], [E1, 84.5]], 0.5, 1312, 1896),
  trodden('spring-way', [[0, -30], [36, -21], [50, -8.6]], 0.5, -700, 1898),
  trodden('spring-way-new', [[88, -40], [66, -26], [50, -8.6]], 0.5, 1898),
  r('lane-north', 'lane', [[X.south, 57], [X.harbour, 57]], -480, 600),
  trodden('way-north', [[X.south, 57], [-34, 57], [-12, 74], [-4, 84]], 0.8, 600, 1896),
  r('street-e1', 'lane', [[E1, 46], [E1, 238.5]], -650, CITY),
  r('street-e2', 'lane', [[E2, 46], [E2, 238.5]], -650, CITY),
  r('street-e3', 'lane', [[E3, 46], [E3, 238.5]], -650, CITY),
  trodden('hamlet-e', [[E2, 46], [E2, 161.5]], 0.6, -950, -650),
  trodden('hamlet-e-south', [[E2, 161.5], [E2, 256.9]], 0.6, -950, -760),
  trodden('hamlet-w-west', [[X.west, 160], [X.west, 198.9]], 0.6, -950, -650),
  trodden('spring-steps', [[50, 84.5], [47, 70], [47, 52], [53, 31], [59, 26.4], [70, 25.4], [84, 15], [86, 0], [72, -14], [50, -8.6]], 0.3, -950, 1896),
  trodden('hamlet-spring', [[50, 84.5], [E1, 84.5]], 0.6, -950, -650),
  trodden('hamlet-w1', [[X.south, 198.9], [X.west, 198.9]], 0.6, -950, -650),
  trodden('hamlet-w', [[X.south, 252], [X.south, 160], [X.west, 160]], 0.6, -950, -760),
  trodden('way-e-1', [[E1, 84.5], [E1, 123], [E1, 161.5]], 0.6, CITY, 1680),
  trodden('way-e-1-long', [[E1, 46], [E1, 123], [E1, 200]], 0.6, 1680, VILLAGE),
  trodden('way-e-1-south', [[E1, 161.5], [E1, 238.5]], 0.6, CITY, 1680),
  trodden('way-e-1-south-again', [[E1, 200], [E1, 238.5]], 0.6, 1680, 1896),
  trodden('way-e-2', [[E2, 84.5], [E2, 123], [E2, 161.5]], 0.6, CITY, 1680),
  trodden('way-e-2-long', [[E2, 46], [E2, 123], [E2, 200]], 0.6, 1680, VILLAGE),
  trodden('way-e-3-first', [[E3, 46], [E3, 123], [E3, 200]], 0.6, CITY, 1475),
  trodden('way-e-3-middle', [[E3, 84.5], [E3, 161.5]], 0.6, 1475, 1680),
  trodden('way-e-3', [[E3, 46], [E3, 123], [E3, 200]], 0.6, 1680),
  trodden('way-e-3-south', [[E3, 200], [E3, 238.5]], 0.6, CITY, 1475),
  trodden('hamlet-e-west', [[E1, 46], [E1, 161.5]], 1.2, -950, -650),
  trodden('hamlet-e-east', [[E3, 46], [E3, 161.5]], 1.2, -950, -650),
  r('village-street-1', 'path', [[E1, 84.5], [E1, 200]], VILLAGE),
  r('village-street-2', 'path', [[E2, 84.5], [E2, 200]], VILLAGE),
  // (the western street goes north as far as the last house that stands on it; while the city lies empty, to the corner
  // of the next lane)
  r('street-west-oldest', 'lane', [[X.west, 88], [X.west, 238.5]], -650, -644),
  r('street-west-first', 'lane', [[X.west, 76], [X.west, 238.5]], -644, -623),
  r('street-west', 'lane', [[X.west, 30], [X.west, 238.5]], -623, -74),
  r('street-west-empty', 'lane', [[X.west, 120], [X.west, 238.5]], -74, 20),
  r('street-west-last', 'lane', [[X.west, 60], [X.west, 238.5]], 20, 632),
  r('street-west-end', 'lane', [[X.west, 88], [X.west, 238.5]], 632, 643),
  trodden('way-west', [[X.west, 160], [X.west, 198.9]], 0.6, 643, 1862),
  trodden('way-west-south', [[X.west, 198.9], [X.west, 238.5]], 0.6, 643, 1450),
  trodden('way-west-north', [[X.west, 120], [X.west, 160]], 0.6, 1050, 1430),
  r('mosque-path', 'path', [[X.south, 198.9], [-186, 199.4], [-200, 214]], 1862),
  trodden('village-road', [[E1, 84.5], [104, 30], [96, -6], [88, -40], [84, Z.isthmus]], 0.5, 1312, 1898),
  r('village-road-made', 'lane', [[84, Z.isthmus], [88, -40], [94, -8], [102, 30], [E1, 84.5]], 1898),
  // ---- from the terrace down to the washing places by the torrent
  trodden('wash-path-east', [[E2, 238.5], [176, 257], [188, 268], [192, 280]], 0.6, -146, 1475),
  trodden('wash-path-east-again', [[E2, 200], [E2, 238], [176, 257], [188, 268], [192, 280]], 0.6, 1680),
  trodden('wash-path-west', [[-60, 238.5], [-64, 257], [-78, 268], [-84, 280]], 0.6, 760, 1896),
  trodden('wash-path-west-again', [[-60, 246], [-64, 257], [-78, 268], [-84, 280]], 0.6, 1896),
  // ---- tracks to the farms
  r('farm-track-tower-1', 'path', [[-520, 153.8], [-520, 79]], -320, 504),
  r('farm-track-press', 'path', [[-520, 153.8], [-520, 79]], 580, 1270),
  r('farm-track-tower-2', 'path', [[566, 209], [566, 262], [470, 268], [330, 250]], -320, 354),
  r('farm-track-tower-3', 'path', [[420, -149], [420, -104]], -320, 154),
  r('farm-track-tower-4', 'path', [[-500, 419], [-500, 440], [-246, 440]], -320, 754),
  r('farm-track-villa', 'path', [[-366, -37], [-366, 20], [-346, 60], [-340, 158]], 160, 796),
  r('farm-track-long-2', 'path', [[600, 69], [600, 96], [540, 90], [490, 40], [490, Z.isthmus]], 1180, 1400),
  r('farm-track-long-3', 'path', [[420, 419], [420, 432], [348, 440]], 1200, 1440),
  r('farm-track-long-4', 'path', [[-560, 281], [-588, 280], [-602, 262], [-600, 152]], 1230, 1480),
  r('farm-track-long-1', 'path', [[-540, -155], [-540, -130]], 1150, 1345),
  r('farm-track-chiftlik', 'path', [[-540, -155], [-540, -130]], 1720, 1867),
  // (the track grows with the farms along it)
  ...([[64, 1850, 1858], [100, 1858, 1864], [136, 1864, 1876], [212, 1876, 1882], [248, 1882, undefined]] as [number, number, number?][]).map(([x, a, c], i) => r(`currant-track-${i + 1}`, 'path', [[X.harbour, -140], [x, -140]], a, c)),
  r('orange-track-first', 'path', [[-531, -316], [-398, -316], [-398, -372]], 1955, 1958),
  r('orange-track', 'path', [[-566, -316], [-398, -316], [-398, -372]], 1958),
  r('moat-track', 'path', [[336, 4], [430, -12], [434, -36], [314, -40]], -1450, -1190),
  // ---- the rock
  r('castle-way', 'path', [[-244, 396], ...flat(CASTLE_WAY)], -480),
  r('castle-front', 'path', [[-110, 405], [-107, 422], [-97, 430]], -480, 1700),
  r('castle-front-north', 'path', [[-110, 405], [-103, 405.5], [-97.5, 409], [-95.6, 412]], 1700),
  r('ward-way', 'path', [[-110, 405], [-103, 403], [-94, 402.5], [-62, 402.5], [-50, 406], [-41, 414], [-28, 424.6], [47, 424.6], [52, 419], [55.2, 413]], -480),
  // ---- the old harbours
  r('sheds-way', 'path', [[X.harbour, -432], [22, -432], [30, -437.6]], -480, -6),
  r('quay-paved', 'lane', [[X.harbour, Z.quay], [-46, Z.quay], [-54, -444]], 45, 600),
  r('quay-way', 'path', [[X.harbour, Z.quay], [-46, Z.quay], [-54, -444]], 600, 731),
  r('quay-way-again', 'path', [[X.harbour, Z.quay], [-46, Z.quay], [-54, -444]], 1080, 1492),
  r('quay-way-venetian', 'path', [[X.harbour, Z.quay], [-46, Z.quay], [-54, -444]], 1713, TOWN),
  r('quay-lane-west', 'lane', [[X.harbour, Z.quay], [-46, Z.quay], [-54, -444]], TOWN),
  // ---- the new town
  r('sea-street', 'main', [[X.harbour, Z.quay], [413, Z.quay]], TOWN),
  r('inland-street', 'lane', [[X.harbour, Z.inland], [413, Z.inland]], TOWN),
  ...AVENUES.map((x) => (x === X.station ? r('station-avenue', 'main', [[x, Z.quay], [x, Z.inland]], TOWN) : r(`avenue-${x}`, 'lane', [[x, Z.quay], [x, Z.inland]], TOWN))),
  r('station-front', 'main', [[X.station, Z.inland], [X.station, -325.5]], 1885),
  r('inland-street-west', 'lane', [[-59, Z.inland], [X.harbour, Z.inland]], 1922),
  r('avenue-west', 'lane', [[-59, -386], [-59, Z.inland]], 1922),
  r('beach-road', 'lane', [[-59, -386], [-66, -420], [-120, -427], [-330, -427], [-420, -418], [-470, -404]], 1961),
  r('hotel-drive', 'lane', [[-470, -404], [-500, -404], [-505, -419]], 1961),
  r('new-station-road', 'lane', [[354, Z.inland], [354, -272.6]], 2005),
  r('new-station-street', 'lane', [[327, -272.6], [381, -272.6]], 2005),
  r('monastery-path', 'path', [[-250, 520], [-180, 574], [40, 562], [110, 520], [152, 500]], 1149, 1985),
  r('monastery-road', 'lane', [[-250, 520], [-180, 574], [40, 562], [110, 520], [152, 500]], 1985),
];
