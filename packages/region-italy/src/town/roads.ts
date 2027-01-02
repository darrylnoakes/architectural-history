import type { Road } from '@ah/kit';
import { bank, crossing, line, south, west, DUOMO_SQUARE, type P2 } from './plan';

/*
 * The streets, with their years.
 *
 * Two Roman streets cross in the middle: the cardo (north to south, over the bridge) and the decumanus. Of the
 * smaller streets of the colony, ruled square, little is left: when the town fills up again after 1000 its lanes wind
 * between the plots that people have taken, here on a Roman line and there across it. The suburbs each keep to the age
 * that laid them out: the villas' street at the foot of the hills, the grid by the station, the housing institute's
 * curving streets on the west, the INA-Casa loop by the river, and beyond the railway the boom's streets, laid over
 * lanes of the old fields and bowed as they were. The motorway and the ring road are in `works.ts`.
 */
const r = (id: string, kind: Road['kind'], pts: P2[], since?: number, until?: number): Road => {
  const road: Road = { id, kind, pts };
  if (since !== undefined) road.since = since;
  if (until !== undefined) road.until = until;
  return road;
};
const OLD = crossing(0);
const NEW = crossing(146);
const FOOT = crossing(-36);
export const PONTE3 = crossing(402);
/** Year the crossings at the two ends of the ring road are made into roundabouts, which Italy builds from the 1990s. */
export const ROUND = 1998;

/** The lanes that the medieval town grew between its houses, by name, and the year each is there. */
export const LANES: Record<string, { pts: P2[]; since: number; until?: number }> = {
  // round the north-west, from the west road behind the cathedral to the north gate
  'via-dei-calzolai': { pts: [[-110, -47], [-103, -66], [-91, -84], [-72, -96.5], [-46, -101], [-22, -98], [0, -101]], since: 1020 },
  'vicolo-della-galleria': { pts: [[-105.2, 0], [-105.4, -26], [-110, -47]], since: 1020 },
  'via-del-poggio': { pts: [[-110, -47], [-96, -43], [-84, -47], [-78, -55], [-79, -70], [-91, -84]], since: 1090 },
  // the north-east, round the back of the palace
  'via-dei-servi': { pts: [[36, -101], [47, -102], [66, -96], [79, -83], [83, -66], [80, -52], [84, -46]], since: 1040 },
  'vicolo-del-palazzo': { pts: [[0, -97], [27, -97], [36, -101]], since: 1040 },
  'via-della-torre': { pts: [[66, -96], [88, -100], [108, -96], [131, -100]], since: 1160 },
  'via-dei-servi-2': { pts: [[84, -46], [68, -45], [58, -46.5]], since: 1040 },
  'via-del-teatro': { pts: [[84, -46], [95, -45.2], [122, -45.2], [127, -38], [127.5, -14], [125, 0]], since: 1120, until: 1885 },
  // (the prefecture is built across its northern half)
  'via-del-teatro-2': { pts: [[127, -34], [127.5, -14], [125, 0]], since: 1885 },
  // the south-east, down to the mills
  'via-dei-tintori': { pts: [[112, 0], [117, 13], [114, 30], [107.5, 41], [107, 53]], since: 1060 },
  'via-dei-vasai': { pts: [[107.5, 41], [122, 46], [131, 38]], since: 1180 },
  'vicolo-del-forno': { pts: [[25.7, 4], [25.7, 24.8]], since: 1100 },
  'vicolo-del-forno-2': { pts: [[29.3, 55], [29.3, 33.6]], since: 1100 },
  'via-dei-tintori-2': { pts: [[73, 55], [73.4, 37], [77.5, 32.7], [79.6, 28], [79.6, 4]], since: 1130 },
  // the south-west, round the houses built into the amphitheatre
  'via-dell-anfiteatro': { pts: [[-66, 45], [-80, 49], [-98, 48.5], [-122, 48.4], [-134.6, 40], [-135.2, 18], [-133, 0]], since: 1050 },
  'via-dei-conciatori': { pts: [[-66, 62], [-84, 60], [-104, 58], [-127, 55], [-122, 48.4]], since: 1120 },
  'via-dei-pozzi': { pts: [[-29, 36], [-28, 24], [-29.5, 8], [-29, 0]], since: 1080 },
  // the suburb across the bridge, along the road south (cleared in the 1920s for the avenue, the car factory and the sports ground)
  'borgo-san-jacopo': { pts: [[0, 127], [-26, 129], [-58, 126], [-92, 119], [-126, 109]], since: 1210, until: 1925 },
};

/** Those of them that are only alleys between house walls, three metres wide. `fabric.ts` paves them. */
export const VICOLI: Record<string, true> = { 'via-del-poggio': true, 'via-della-torre': true, 'via-dei-vasai': true, 'vicolo-del-forno': true, 'via-dei-tintori-2': true, 'via-dei-conciatori': true, 'via-dei-pozzi': true, 'vicolo-della-galleria': true, 'vicolo-del-palazzo': true, 'vicolo-del-forno-2': true };

/** The smaller streets of the Roman colony, on its square plan. */
const COLONY: [string, P2[]][] = [
  ['kardo-west', [[-98, -106], [-98, 4]]], ['kardo-west-2', [[-88, 0], [-88, 60]]], ['kardo-east', [[84, -106], [84, 4]]], ['kardo-east-2', [[72, 0], [72, 55]]],
  ['decumanus-north', [[-132, -100], [132, -100]]], ['decumanus-south', [[-128, 52], [-66, 52]]],
];

const n2 = (id: string, pts: P2[], since: number, until?: number) => r(id, 'lane', pts, since, until);

export const roads: Road[] = [
  // ---- the consular road: in from the north, through the town, over the bridge and away south
  r('cardo-north', 'main', [[168, -560], [150, -500], [104, -452], [70, -418], [62, -370], [42, -318], [15, -268], [8.7, -228]]),
  // (through the kept north gate it is only a narrow street once the ring road takes the traffic)
  r('cardo-gate', 'main', [[8.7, -228], [0, -150], [0, -112]], undefined, 1880),
  n2('cardo-gate-street', [[8.7, -228], [0, -150], [0, -112]], 1880),
  r('cardo', 'main', [[0, -112], [0, 77]]),
  r('via-roma', 'main', [[0, 116], [0, 156]]),
  r('old-south-road', 'main', [[0, 156], [0, 190], [-14, 246], [-8, 300], [26, 352], [58, 398], [66, 450], [50, 520], [-6, 620], [-10, 760]], undefined, 1864),
  r('decumanus-west', 'main', [[0, 0], [-128, 0]]),
  r('decumanus-gate', 'main', [[-128, 0], [-172, 0]], undefined, 1880),
  n2('decumanus-gate-street', [[-128, 0], [-172, 0]], 1880),
  // west, on the left bank all the way up the valley
  r('decumanus-west-road', 'main', [[-172, 0], [-250, 16], [-340, 30], [-392, 41], [-424, 30], [-446, -2], [-472, -50], [-530, -92], [-604, -148], [-650, -206], [-730, -252], [-900, -300]]),
  r('decumanus-east', 'main', [[0, 0], [130, 0]]),
  r('decumanus-east-gate', 'main', [[130, 0], [160, 0]], undefined, 1880),
  n2('decumanus-east-gate-street', [[130, 0], [160, 0]], 1880),
  r('decumanus-east-road', 'main', [[160, 0], [230, 0], [290, 12], [350, -18], [430, -25], [520, -2], [596, -14]]),
  // (on to the old road east, which the ring road cuts at its far end)
  r('east-road-out', 'main', [[596, -14], [650, -22], [760, 10], [900, 0]], undefined, ROUND),
  r('east-road-out-2', 'main', [[706, -6], [760, 10], [900, 0]], ROUND),
  // ---- the lanes to the workshops by the river and round the squares
  n2('via-dei-mulini', [[-26, 55], [10, 55.6], [44, 57], [78, 55]], -750),
  n2('via-dei-mulini-2', [[78, 55], [90, 52.6], [107, 53]], -200),
  n2('via-del-mercato', [[-64, 0], [-64, 36]], -250),
  n2('via-sacra', [[-54, 0], [-54, -30]], -750, DUOMO_SQUARE.since),
  ...COLONY.map(([id, pts]) => n2(id, pts, -190, 560)),
  ...Object.entries(LANES).map(([id, l]) => r(id, VICOLI[id] ? 'path' : 'lane', l.pts, l.since, id === 'borgo-san-jacopo' ? 1884 : l.until)),
  // (an apartment house stands on its first few metres from 1885, and it turns into the avenue instead)
  n2('borgo-san-jacopo-2', [[-31, 136], [-36, 128.3], [-58, 126], [-92, 119], [-126, 109]], 1884, 1925),
  // ---- field ways
  r('mill-path', 'path', [[175, 2], [174.5, 30], [183, 52], [240, 58], [300, 68], [360, 76], [420, 60]], 900, 1880),
  r('hill-path', 'path', [[4.6, -193], [-6, -196], [-60, -216], [-120, -250], [-176, -296], [-214, -322]], 1230, 1905),
  r('convent-road', 'lane', [[-235, -205], [-262, -226], [-286, -262], [-282, -300], [-252, -318], [-224, -318]], 1905),
  r('hill-path-2', 'path', [[-235, -205], [-262, -226], [-286, -262], [-282, -300], [-252, -318], [-224, -318]], 1230, 1905),
  r('south-path', 'path', [[-8, 300], [-80, 322], [-190, 312], [-300, 268], [-420, 252], [-560, 300]], -100, 1864),
  r('south-path-2', 'path', [[26, 352], [110, 342], [210, 356], [330, 322], [372, 300]], -100, 1864),

  // ---- united Italy: an avenue to the station, a boulevard where the east wall stood, a second bridge
  r('viale', 'main', [[-62, 136], [146, 136]], 1864),
  r('viale-west', 'main', [[-200, 130], [-172, 135], [-150, 136], [-62, 136]], 1926),
  r('new-south-road', 'main', [[146, 136], [149, 200], [134, 262], [112, 322], [98, 360]], 1864),
  r('new-south-road-2', 'main', [[98, 360], [74, 440], [60, 520], [-6, 620], [-10, 760]], 1864, 1972),
  // (the boulevard runs on the line of the east wall, pulled down after 1870, and passes in front of the old gate:
  // there it swings out onto the filled ditch and narrows to what the gate's little square leaves between its kerbs)
  r('boulevard-north', 'main', [[146, -128], [146, -26]], 1880),
  n2('boulevard-gate', [[146, -26], [149.5, -17], [149.5, 17], [146, 26]], 1880),
  r('boulevard-east', 'main', [[146, 26], [145.4, 46], NEW.ends[0]], 1880),
  n2('via-dei-mulini-east', [[104, 53], [143.6, 53]], 1880),
  // ...and round the north-east corner, clear of the kept north gate's ditch and glacis, to the old road north of it
  r('boulevard-ring', 'main', [[146, -128], [142, -142], [126, -153], [96, -155], [62, -154], [48, -164], [44, -188], [39, -211], [26, -224], [8.7, -228]], 1880),
  r('boulevard-south', 'main', [NEW.ends[1], [148.2, 116], [146, 136]], 1880),
  // the lower stretch of the west wall comes down too: a walk under plane trees from the west gate to the river
  n2('viale-delle-mura', [[-172, 2], [-168, 20], [-157, 34], [-152, 50], [-146, 62], [-128, 68.5], [-104, 69.5]], 1884),
  n2('lungofiume', [[-104, 69.5], [-72, 75.2], [-40, 78], [-4, 78.2]], 1888),
  // (on the south bank only a walk along the top of the wall)
  r('lungofiume-south', 'path', [[5.6, 112.2], ...[30, 60, 90, 120, 138].map((x): P2 => [bank(x, 1, 3.6).x, bank(x, 1, 3.6).z]), [149, 104.5]], 1892),
  r('footbridge-path-north', 'path', [[-36, 74], FOOT.ends[0]], 2008),
  r('footbridge-path-south', 'path', [FOOT.ends[1], [-37, 136]], 2008),

  // ---- the quarter by the station, and on along the avenue
  r('viale-east', 'main', [[146, 136], [300, 136]], 1885),
  n2('via-cavour', [[222, 136], [222, 182]], 1885),
  n2('via-mazzini', [[298, 136], [298, 182]], 1890),
  n2('via-della-ferrovia', [[148.2, 182], [298, 182]], 1889),
  r('viale-east-2', 'main', [[300, 136], [352, 136]], 1926, 1972),
  r('viale-east-3', 'main', [[300, 136], [350, 136], [363, 142], [372, 153], PONTE3.ends[1]], 1972),
  // ---- the factories' street, on the far bank beside the railway
  r('via-dell-industria', 'main', [[430, -25], [446, 2], [462, 52], [474, 112], [480, 160]], 1926),
  n2('via-dell-industria-2', [[462, 52], [520, 46], [580, 52]], 1956),
  // (carried round to the east road when the sheds come)
  n2('via-dell-industria-3', [[580, 52], [589, 45], [591, 32], [584, -12]], 1968),
  r('via-del-ponte-nuovo', 'main', [PONTE3.ends[0], [428, 124], [450, 114], [474, 112]], 1972),
  // ---- the villas at the foot of the hills, and the lane from them down to the western road
  n2('viale-dei-villini', [[3.6, -205], [-235, -205]], 1905),
  n2('via-delle-mura', [[-235, -205], [-243, -150], [-233, -100], [-231, -60]], 1905),
  n2('via-delle-mura-2', [[-231, -60], [-229, -24], [-235, 12.9]], 1905),
  // ---- the housing institute's suburb west of the west gate, and the INA-Casa loop south of the road
  n2('via-della-borgata', line(west, [[-231, -60], [-405, -60]], 14), 1926),
  n2('via-della-borgata-1', line(west, [[-310, -60], [-310, 25.3]], 12), 1926),
  n2('via-della-borgata-2', line(west, [[-405, -60], [-405, 36.4]], 20), 1926),
  n2('via-ina-casa', [[-262, 17.9], [-261.3, 46], [-262, 57], [-266.5, 64.6], [-309, 72.5], [-340, 78.2], [-361.3, 83.5], [-388.4, 90.5], [-402, 92.5], [-410, 87], [-410, 66], [-405, 50], [-398, 40]], 1954),

  // ---- beyond the railway: a level crossing west of the station, a street along the tracks, Viale Europa and the
  // streets behind it
  n2('via-del-passaggio', line(south, [[-57.5, 136], [-57.5, 262]], 20), 1954),
  n2('via-dei-binari', [[-262, 210], [146.7, 210]], 1954),
  n2('via-ovest-sud', [[-262, 210], [-262, 222]], 1954),
  n2('via-ovest-sud-2', [[-262, 222], [-262, 262]], 1954, ROUND),
  r('viale-europa', 'main', line(south, [[-214, 262], [134, 262]], 12), 1956),
  r('viale-europa-west', 'main', line(south, [[-262, 262], [-214, 262]], 12), 1956, ROUND),
  n2('via-dei-pini', line(south, [[50, 210], [50, 262]], 14), 1960),
  n2('via-dei-pini-2', line(south, [[50, 262], [50, 322]], 20), 1965),
  n2('via-del-passaggio-2', line(south, [[-57.5, 262], [-57.5, 322]], 20), 1965),
  n2('via-dei-gelsi', line(south, [[-164, 262], [-164, 322]], 20), 1965),
  n2('via-dei-tigli', line(south, [[-164, 322], [112, 322]], 12), 1965),
  n2('via-dei-gelsi-2', line(south, [[-164, 322], [-164, 358]], 20), 1976),
  n2('via-del-passaggio-3', line(south, [[-57.5, 322], [-57.5, 358]], 20), 1976),
  n2('via-dei-campi', line(south, [[-164, 358], [98, 358]], 12), 1976),
  // the road to the motorway's toll plaza, and the start of the ring road, before the roundabout of 1998
  r('via-del-casello', 'main', [[-262, 262], [-292, 268], [-322, 277]], 1962, ROUND),
  r('tangenziale-west-end', 'main', [[-262, 262], [-263, 292], [-262, 322]], 1972, ROUND),
  // ---- the south-east edge: the lane to the engineering works, carried on through the artisans' zone; the streets
  // of the PEEP zone and the villette
  n2('via-delle-officine', [[145.3, 216], [172, 216], [172, 229.5], [228, 229.5]], 1906),
  n2('via-delle-officine-2', [[228, 229.5], [330, 229.5]], 1970),
  r('tangenziale-east-end', 'main', [[640, 60], [647, 10], [650, -21]], 1972, ROUND),
  r('via-dell-artigianato', 'main', [[330, 229.5], [331, 280], [334, 322]], 1970),
  n2('via-dei-ciliegi', line(south, [[133.6, 267], [288, 267]], 14), 1985),
  r('via-dei-tigli-est', 'main', line(south, [[112, 322], [334, 322]], 14), 1970),
];
