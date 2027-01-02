import type { Road } from '@ah/kit';
import { bend, part, lengthOf } from './lines';
import { CASTRUM_BOX, PONT, PONT_SUSPENDU, addPads, benchStreet, field, natural, over, type P2 } from './plan';
import { CASTRUM_YEARS, GATES, at, ring } from './circuit';

/*
 * The streets, with the years they were made. Inside the late Roman wall the two Roman streets are still straight; outside
 * it every street goes where feet, walls and water let it. The quarters outside the walls came one after another: the
 * faubourg at the bridge, the boulevards on the line of the ramparts (1890), the streets of the railway age beyond the
 * tracks (1860 to 1885), the avenue de l'Esplanade (1895), the garden suburb (1922), the estates of the 1960s and the
 * curling streets of the lotissements (1968 to 1984). The by-pass is in `motorways.ts`.
 */

const CITE = CASTRUM_YEARS;
const C = CASTRUM_BOX;
const IN = { n: at(GATES.nord, -12), e: at(GATES.est, -12), w: at(GATES.ouest, -12) };
const OUT = { n: at(GATES.nord, 24), e: at(GATES.est, 24), w: at(GATES.ouest, 24) };

// ------------------------------------------------------------------ the old roads in and out

export const GRANDE_RUE_NORD: P2[] = bend([[0, C.north - 8], [-1, -113], [-3.5, -122], IN.n], 6);
/** The decks of the bridges end 17 m from the middle of the river. */
const DECK = 17.05;
export const GRANDE_RUE_SUD: P2[] = bend([[0, C.south + 8], [-1, 54], [1, 68], [4, 82], over(PONT, -DECK - 4), over(PONT, -DECK)], 6);
export const RUE_DE_L_OUEST: P2[] = bend([[C.west - 8, 0], [-84, 1], [-110, 4], [-134, 10], IN.w], 8);
export const ROUTE_DE_REIMS: P2[] = bend([[C.east + 8, 0], [125, 0.8], [150, 4], [172, 10], IN.e], 8);

/** The road north to Flanders, climbing out of the valley. */
export const ROUTE_DE_FLANDRE: P2[] = bend([OUT.n, [-29, -192], [-43, -236], [-50, -282], [-43, -332], [-27, -385], [-22, -440], [-34, -512], [-60, -600], [-80, -700], [-95, -860]], 14);
/** The road from the west, between the castle and the river. */
export const ROUTE_OUEST: P2[] = bend([OUT.w, [-216, 37], [-252, 42], [-292, 35], [-332, 17], [-372, 5], [-430, 1], [-500, -16], [-600, -40], [-720, -70], [-860, -90]], 14);
export const ROUTE_DE_REIMS_EST: P2[] = bend([OUT.e, [254, 33], [298, 30], [340, 14], [384, -5], [430, -11], [520, 0], [620, 24], [740, 40], [860, 50]], 14);
/** The road to Paris: first straight on from the bridge; from 1849 round by a crossing west of the station. */
export const OLD_PARIS: P2[] = bend([over(PONT, DECK), over(PONT, DECK + 4), [18, 152], [19, 184], [25, 226], [32, 262], [33, 291], [22, 336], [-6, 384], [-44, 426], [-80, 470], [-104, 520]], 10);
export const NEW_PARIS: P2[] = bend([[-152, 190], [-153.5, 216], [-150, 250], [-138, 300], [-120, 352], [-107, 400], [-101, 450], [-104, 520], [-128, 620], [-150, 740], [-165, 860]], 12);

// ------------------------------------------------------------------ inside the walls

export const RUE_DES_MOULINS: P2[] = bend([[1.8, 71], [28, 70], [60, 67], [92, 68.5]]);
export const RUE_BASSE: P2[] = bend([[0, 38], [40, 36.5], [84, 36.5], [132.5, 40]]);
export const RUE_DU_PONT_NEUF: P2[] = bend([[134.5, 1.4], [134, 26], [132, 48], [128, 70], over(PONT_SUSPENDU, -DECK - 4), over(PONT_SUSPENDU, -DECK)]);
export const RUE_DES_FOSSES: P2[] = bend([[-86, 1], [-87, -28], [-82, -62], [-72, -96]]);
export const RUE_DES_CORDELIERS: P2[] = bend([[-125, 7.5], [-127, -20], [-119, -50], [-100, -77], [-72, -97], [-40, -115], [-6.4, -128]]);
export const RUE_SAINT_NICOLAS: P2[] = bend([[-4.4, -125], [28, -130], [72, -126]]);
export const RUE_DES_CAPUCINS: P2[] = bend([[-101, 3], [-103, 36], [-106, 62], [-104, 87]]);
export const RUE_DES_TANNEURS: P2[] = bend([[-74, 82], [-88, 86], [-104, 87], [-124, 87.5]]);
export const RUE_ROYALE: P2[] = bend([[134.5, 1.4], [133, -28], [133, -58], [126, -62], [93, -62]]);

// ------------------------------------------------------------------ outside them

export const BOULEVARD: P2[] = ring(7.5);
export const AVENUE_ESPLANADE: P2[] = bend([[-97, -124], [-101, -150], [-112, -200], [-118, -250], [-112, -300], [-96, -338]]);
export const RUE_DES_JARDINS: P2[] = bend([[-117.6, -245], [-84, -249], [-48.4, -262]]);
export const RUE_DES_LILAS: P2[] = bend([[-49.5, -277], [-10, -268], [40, -262], [90, -262], [138, -250], [166, -224]]);
export const RUE_DES_ACACIAS: P2[] = bend([[-44.6, -324], [0, -319], [50, -323], [102, -317], [150, -299], [177, -266], [166, -224]]);
export const IMPASSE_ERABLES: P2[] = bend([[50, -323], [55, -350], [47, -377]]);
export const IMPASSE_CHARMES: P2[] = bend([[108, -315.5], [119, -342], [113, -369]]);
export const RUE_DES_COQUELICOTS: P2[] = bend([[-114, -290], [-150, -284], [-184, -262], [-195, -226], [-180, -194], [-148, -180], [-107.5, -180]]);
export const RUE_DE_PARIS: P2[] = bend([over(PONT, DECK), over(PONT, DECK + 4), [18, 153], [17, 171]]);
export const BOULEVARD_DE_LA_GARE: P2[] = bend([[-152, 190], [-120, 185.5], [-82, 177], [-40, 163], [18, 153], [60, 150.5], [128, 150], [152, 150]]);
export const RUE_DES_FILATURES: P2[] = bend([[152, 150], [190, 154], [224, 164], [255, 171], [290, 171], [330, 163]]);
export const RUE_DU_FAUBOURG: P2[] = bend([[-92, 179.6], [-95, 205], [-96, 232], [-90.5, 262], [-93, 300], [-103, 340], [-113, 376]]);
export const RUE_DE_LA_VOIE: P2[] = bend([[-152.4, 230], [-96, 232], [-40, 229], [25.3, 227], [90, 229], [166, 231]]);
export const RUE_DES_TISSERANDS: P2[] = bend([[-142.7, 283], [-91, 284], [-40, 292], [33, 291], [90, 284], [168, 282]]);
export const AVENUE_DE_L_EUROPE: P2[] = bend([[152, 150], [163, 182], [166, 209.6], [166, 240], [168, 290], [174, 332]]);
export const ALLEE_DES_PEUPLIERS: P2[] = bend([[166.3, 250], [214, 246], [272, 249], [322, 262], [345, 292], [332, 326], [286, 341], [230, 340], [174, 332]]);
/** From the end of the avenue round to the garden suburb. */
export const RUE_DU_STADE: P2[] = bend([[174, 332], [170, 352], [152, 372], [122, 396]]);
export const ALLEE_DES_TILLEULS: P2[] = bend([[168, 291], [228, 296], [290, 292], [345, 292]]);
/** The garden suburb of the 1920s: a lane all round an oval green. */
export const CITE_JARDIN = { x: 78, z: 396, rx: 44, rz: 31, since: 1922 };
const oval: P2[] = Array.from({ length: 29 }, (_, i) => {
  const a = Math.PI + (i / 28) * Math.PI * 2;
  return [CITE_JARDIN.x + Math.cos(a) * CITE_JARDIN.rx, CITE_JARDIN.z + Math.sin(a) * CITE_JARDIN.rz];
});
export const CITE_JARDIN_RING = oval;
/** The zone d'activités of 1976 west of the road to Paris, and the spur of 2005 to the logistics platform. */
export const ARTISANAT = { since: 1976, pts: bend([[-142.7, 283], [-180, 288], [-230, 283], [-276, 268]]) };
export const ENTREPOTS = { since: 2005, pts: bend([[340, 14], [343, -40], [338, -94]]) };
/** The street along the gates of the zone industrielle, each works with its quay on the water behind. */
const industrie = field.line(field.along(286, 124), field.along(462, 56), -1, 28, { step: 10 }).map((p): P2 => [Math.round(p[0] * 10) / 10, Math.round(p[1] * 10) / 10]);
export const RUE_DE_L_INDUSTRIE: P2[] = bend([[276, 25.5], [280, 60], ...industrie.filter((p) => p[0] > 290), [482, 12], [486, -4]], 10);

/** The grid of the Roman town, two blocks deep on each side of the crossing. */
export const ROMAN: { id: string; pts: P2[]; since: number }[] = [
  { id: 'rue-romaine-sud', pts: [[2, 37], [104, 37]], since: 24 },
  { id: 'rue-romaine-est', pts: [[106, 3], [106, 66]], since: 30 },
  { id: 'rue-romaine-nord', pts: [[2, -112], [119.6, -112]], since: 52 },
  { id: 'rue-romaine-nord-est', pts: [[119.6, -112], [119.6, -3]], since: 52 },
  { id: 'rue-romaine-ouest', pts: [[-84, 1], [-84, -96]], since: 38 },
  { id: 'rue-romaine-nord-ouest', pts: [[-84, -100], [-2, -112]], since: 60 },
  { id: 'rue-romaine-du-theatre', pts: [[-98, 4], [-98, 74]], since: 44 },
];

/** Before the late Roman wall, and after it, each of the four streets is one; while it stands each narrows to a lane through its gate. */
const through = (id: string, inner: P2[], cite: string, passage: string, outer: string): Road[] => {
  const all = lengthOf(inner);
  const lane = 16.5;
  return [
    { id, kind: 'main', pts: inner, until: CITE.since },
    { id: cite, kind: 'main', pts: part(inner, 0, all - lane), ...CITE },
    { id: passage, kind: 'lane', pts: part(inner, all - lane, all), ...CITE },
    { id: outer, kind: 'main', pts: inner, since: CITE.until },
  ];
};
/** A street ends in its gate: a country road through the rampart's gate or the Roman arch, a lane from the wall of 1200 on. */
const gateRoads = (id: string, from: P2, to: P2): Road[] => [
  { id: `${id}-porte`, kind: 'main', pts: [from, to], until: 1200 },
  { id: `rue-de-la-porte-${id}`, kind: 'lane', pts: [from, to], since: 1200 },
];
/** The by-pass of 1978 takes over a stretch of each road it crosses (`motorways.ts`). */
export const ROCADE_SINCE = 1978;
export const TAKEN_OVER = { flandre: [-340, -516], ouest: [-392, -500], reims: [436, 540], paris: [455, 590] } as const;
const split = (id: string, pts: P2[], axis: 0 | 1, [a, b]: readonly [number, number]): Road[] => {
  const near = (v: number) => pts.reduce((best, p, i) => (Math.abs(p[axis] - v) < Math.abs(pts[best][axis] - v) ? i : best), 0);
  const [i, j] = [near(a), near(b)];
  return [
    { id, kind: 'main', pts: pts.slice(0, i + 1) },
    { id: `${id}-rocade`, kind: 'main', pts: pts.slice(i, j + 1), until: ROCADE_SINCE },
    { id: `${id}-loin`, kind: 'main', pts: pts.slice(j) },
  ];
};
/**
 * The by-pass of 1978, two lanes each way in an arc round the west and north: from the road to Paris over the railway, the
 * canal and the river to the road from the west, and by the foot of the plateau to the road to Reims.
 */
export const ROCADE: P2[] = [[-104, 520], [-190, 503], [-300, 440], [-382, 345], [-430, 250], [-446, 170], [-448, 80], [-440, 0], [-428, -90], [-414, -200], [-384, -322], [-306, -428], [-24, -432], [322, -428], [398, -322], [420, -190], [440, -80], [478, -5]];
/** Where the streets now end on each of the old roads, for the by-pass to take up. */
export const endsOf = (id: string): [P2, P2] => {
  const r = roads.find((q) => q.id === `${id}-rocade`)!;
  return [r.pts[0], r.pts[r.pts.length - 1]] as [P2, P2];
};

/** The by-pass's end crossings become roundabouts; the east one takes in the end of the rue de l'Industrie. */
export const RING_SINCE = 1986;
export const INDUSTRIE_ARM = lengthOf(RUE_DE_L_INDUSTRIE) - 62;

const drawn: Road[] = [
  ...through('cardo', [[0, 0], [0, C.north - 8]], 'grande-rue-cite-nord', 'passage-nord-du-castrum', 'grande-rue'),
  ...through('cardo-sud', [[0, 0], [0, C.south + 8]], 'grande-rue-cite', 'passage-sud-du-castrum', 'grande-rue-milieu'),
  ...through('decumanus-ouest', [[0, 0], [C.west - 8, 0]], 'rue-de-l-ouest-cite', 'passage-ouest-du-castrum', 'rue-de-l-ouest'),
  ...through('decumanus-est', [[0, 0], [C.east + 8, 0]], 'route-de-reims-cite', 'passage-est-du-castrum', 'route-de-reims'),
  { id: 'grande-rue-nord', kind: 'main', pts: GRANDE_RUE_NORD },
  { id: 'grande-rue-sud', kind: 'main', pts: GRANDE_RUE_SUD },
  { id: 'rue-de-l-ouest-basse', kind: 'main', pts: RUE_DE_L_OUEST },
  { id: 'route-de-reims-basse', kind: 'main', pts: ROUTE_DE_REIMS },
  ...gateRoads('nord', IN.n, OUT.n),
  ...gateRoads('ouest', IN.w, OUT.w),
  ...gateRoads('est', IN.e, OUT.e),
  ...split('route-de-flandre', ROUTE_DE_FLANDRE, 1, TAKEN_OVER.flandre),
  ...split('route-ouest', ROUTE_OUEST, 0, TAKEN_OVER.ouest),
  ...split('route-de-reims-est', ROUTE_DE_REIMS_EST, 0, TAKEN_OVER.reims),
  { id: 'old-paris-road', kind: 'main', pts: OLD_PARIS, until: 1849 },
  { id: 'route-de-paris-loin', kind: 'main', pts: NEW_PARIS.filter((p) => p[1] >= 519), until: 1849 },
  ...split('new-paris-road', NEW_PARIS, 1, TAKEN_OVER.paris).map((r) => ({ ...r, since: 1849 })),

  // the first tracks: to the forge on the river bank, and to the sanctuary, whose approach becomes the parvis
  { id: 'chemin-de-la-forge', kind: 'path', pts: RUE_DES_MOULINS, until: 20 },
  { id: 'chemin-du-sanctuaire', kind: 'path', pts: [[0, -40], [27, -40]], until: 380 },
  { id: 'rue-des-moulins', kind: 'lane', pts: RUE_DES_MOULINS, since: 20 },
  // the lane to the market place, along the foot of the late Roman wall until that wall comes down
  { id: 'chemin-du-marche', kind: 'lane', pts: [[-68, 0], [-68, 44]], since: 20, until: 1200 },
  { id: 'rue-du-marche', kind: 'lane', pts: bend([[-62, 0], [-63, 22], [-66, 44]]), since: 1200 },
  // over the footbridge to the mill on the island
  { id: 'chemin-du-moulin', kind: 'path', pts: [[-110, 87.5], [-110, 94]], since: 1096 },
  { id: 'chemin-de-l-ile', kind: 'path', pts: [[-110, 108.6], [-109.5, 117]], since: 1096 },
  { id: 'rue-des-tanneurs', kind: 'lane', pts: RUE_DES_TANNEURS, since: 1080 },
  { id: 'chemin-du-chateau', kind: 'lane', pts: bend([[-246, 41.8], [-229, 22], [-226, -6], [-240, -26], [-271, -38]]), since: 960 },
  { id: 'rue-de-l-abbaye', kind: 'lane', pts: [[254, 33], [254, -14]], since: 560 },
  // the side streets of the open Roman town, lost when it shrank into its wall
  ...ROMAN.map((r): Road => ({ id: r.id, kind: 'lane', pts: r.pts, since: r.since, until: 279 })),
  // the quarters between the old wall and the new one of 1200; a street runs on the line of the old
  { id: 'rue-basse', kind: 'lane', pts: RUE_BASSE, since: 1200 },
  { id: 'rue-des-fosses', kind: 'lane', pts: RUE_DES_FOSSES, since: 1200 },
  { id: 'rue-des-cordeliers', kind: 'lane', pts: RUE_DES_CORDELIERS, since: 1260 },
  { id: 'rue-saint-nicolas', kind: 'lane', pts: RUE_SAINT_NICOLAS, since: 1215 },
  { id: 'rue-des-capucins', kind: 'lane', pts: RUE_DES_CAPUCINS, since: 1210 },
  { id: 'allee-du-chateau', kind: 'lane', pts: [[-31, -204], [-4, -204]], since: 1520 },
  { id: 'rue-royale', kind: 'lane', pts: RUE_ROYALE, since: 1760 },

  // across the river: the faubourg's one lane, then the avenue to the station on the same line
  { id: 'chemin-du-faubourg', kind: 'lane', pts: BOULEVARD_DE_LA_GARE.filter((p) => p[0] > -66 && p[0] < 66), until: 1849 },
  { id: 'chemin-du-faubourg-est', kind: 'lane', pts: BOULEVARD_DE_LA_GARE.filter((p) => p[0] > 57), since: 1830, until: 1849 },
  { id: 'rue-de-paris', kind: 'main', pts: RUE_DE_PARIS, since: 1849 },
  { id: 'rue-des-moulins-est', kind: 'lane', pts: [RUE_DES_MOULINS[RUE_DES_MOULINS.length - 1], [128, 70]], since: 1830 },
  { id: 'rue-du-pont-neuf', kind: 'main', pts: RUE_DU_PONT_NEUF, since: 1830 },
  { id: 'rue-du-pont-neuf-sud', kind: 'main', pts: [over(PONT_SUSPENDU, DECK), over(PONT_SUSPENDU, DECK + 4), [128, 150]], since: 1830 },
  { id: 'rue-des-filatures', kind: 'lane', pts: RUE_DES_FILATURES, since: 1838, until: 1962 },
  { id: 'chemin-des-pres', kind: 'path', pts: AVENUE_DE_L_EUROPE, since: 1838, until: 1962 },

  // the railway age
  { id: 'boulevard-de-la-gare', kind: 'main', pts: BOULEVARD_DE_LA_GARE, since: 1849 },
  { id: 'rue-du-faubourg', kind: 'main', pts: RUE_DU_FAUBOURG, since: 1860 },
  { id: 'rue-de-la-voie', kind: 'lane', pts: RUE_DE_LA_VOIE, since: 1865 },
  { id: 'rue-des-tisserands', kind: 'lane', pts: RUE_DES_TISSERANDS, since: 1875 },
  // (what was left of the old road to Paris beyond the line)
  { id: 'rue-des-ecoles', kind: 'lane', pts: OLD_PARIS.filter((p) => p[1] > 226 && p[1] < 470), since: 1849 },
  { id: 'rue-des-ecoles-sud', kind: 'lane', pts: OLD_PARIS.filter((p) => p[1] > 458 && p[1] < 505), since: 1849, until: 1978 },
  { id: 'rue-du-raccord', kind: 'lane', pts: [OLD_PARIS.filter((p) => p[1] < 470).pop()!, [-101.3, 447]], since: 1978 },
  // the ramparts come down and the boulevards take their place
  { id: 'boulevard-ouest', kind: 'main', pts: BOULEVARD, since: 1889 },
  { id: 'rue-neuve', kind: 'lane', pts: [[-124, 87.5], [-149, 82]], since: 1890 },
  { id: 'avenue-de-l-esplanade', kind: 'main', pts: AVENUE_ESPLANADE, since: 1895 },
  { id: 'rue-des-jardins', kind: 'lane', pts: RUE_DES_JARDINS, since: 1900 },

  // between the wars
  { id: 'cite-jardin-entree', kind: 'lane', pts: bend([[-3, 380], [14, 391], [CITE_JARDIN.x - CITE_JARDIN.rx, 396]]), since: 1922 },
  { id: 'cite-jardin-ring', kind: 'lane', pts: oval, since: 1922 },
  { id: 'rue-des-lilas', kind: 'lane', pts: RUE_DES_LILAS, since: 1930 },

  // the Trente Glorieuses
  { id: 'rue-de-l-industrie', kind: 'lane', pts: RUE_DE_L_INDUSTRIE, since: 1956, until: RING_SINCE },
  { id: 'rue-de-l-industrie-bis', kind: 'lane', pts: part(RUE_DE_L_INDUSTRIE, 0, INDUSTRIE_ARM), since: RING_SINCE },
  { id: 'avenue-de-la-zup', kind: 'main', pts: RUE_DES_FILATURES, since: 1962 },
  { id: 'avenue-de-l-europe', kind: 'main', pts: AVENUE_DE_L_EUROPE, since: 1962 },
  { id: 'allee-des-peupliers', kind: 'lane', pts: ALLEE_DES_PEUPLIERS, since: 1962 },
  { id: 'allee-des-tilleuls', kind: 'lane', pts: ALLEE_DES_TILLEULS, since: 1963 },
  { id: 'rue-du-stade', kind: 'lane', pts: RUE_DU_STADE, since: 1963 },
  { id: 'rue-des-acacias', kind: 'lane', pts: RUE_DES_ACACIAS, since: 1968 },
  { id: 'rue-des-coquelicots', kind: 'lane', pts: RUE_DES_COQUELICOTS, since: 1970 },

  // the last fifty years
  { id: 'avenue-de-l-esplanade-nord', kind: 'main', pts: bend([[-96, -338], [-72, -350], [-38.5, -348]]), since: 1976 },
  { id: 'impasse-des-erables', kind: 'lane', pts: IMPASSE_ERABLES, since: 1980 },
  { id: 'impasse-des-charmes', kind: 'lane', pts: IMPASSE_CHARMES, since: 1984 },
  { id: 'rue-de-l-artisanat', kind: 'lane', pts: ARTISANAT.pts, since: ARTISANAT.since },
  { id: 'rue-des-entrepots', kind: 'main', pts: ENTREPOTS.pts, since: ENTREPOTS.since },
  { id: 'avenue-de-la-gare-tgv', kind: 'main', pts: [[330, 163], [330, 186.5]], since: 2007 },
];

/** Which way a road sets out from its end at `p`, or nothing if it does not end there. */
const setsOut = (r: Road, p: readonly number[]): P2 | undefined => {
  for (const [a, b] of [[r.pts[0], r.pts[1]], [r.pts[r.pts.length - 1], r.pts[r.pts.length - 2]]]) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (Math.hypot(a[0] - p[0], a[1] - p[1]) < 0.5) return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  }
  return undefined;
};
/** A street that carries on under another name after a slight bend runs a step into it, or a wedge of grass shows on the outside of the bend. */
const joined = (r: Road): Road => {
  // (the by-pass lays its own ends)
  const own = (o: Road) => o.kind === 'path' || /-rocade$|-loin$/.test(o.id);
  if (own(r)) return r;
  const step = (p: readonly number[], before: readonly number[]): P2[] => {
    const l = Math.hypot(p[0] - before[0], p[1] - before[1]);
    for (const o of drawn) {
      if (o === r || own(o) || (o.until ?? Infinity) <= (r.since ?? -Infinity) || (r.until ?? Infinity) <= (o.since ?? -Infinity)) continue;
      const u = setsOut(o, p);
      const on = u ? (u[0] * (p[0] - before[0]) + u[1] * (p[1] - before[1])) / l : 0;
      if (u && on > 0.7 && on < 0.9999) return [[p[0] + u[0], p[1] + u[1]]];
    }
    return [];
  };
  const pts = r.pts as P2[];
  const n = pts.length;
  return { ...r, pts: [...step(pts[0], pts[1]), ...pts, ...step(pts[n - 1], pts[n - 2])] };
};
export const roads: Road[] = drawn.map(joined);

/**
 * A point every metre where a street comes near another or climbs: laid in longer steps it would cut through the other's
 * slope, or be twisted by the level yards beside it until its pavement showed through the carriageway.
 * (Its two ends stay one length, longer than half the street is wide: the site audit rounds every bend.) */
function finely(r: (typeof roads)[number]): P2[] {
  const others = roads.filter((q) => q !== r && q.kind !== 'path');
  const steep = (x: number, z: number) => Math.hypot(natural(x + 4, z) - natural(x - 4, z), natural(x, z + 4) - natural(x, z - 4)) > 0.25;
  const near = (x: number, z: number) =>
    others.some((q) => q.pts.slice(1).some((b, i) => {
      const a = q.pts[i];
      const [ux, uz] = [b[0] - a[0], b[1] - a[1]];
      const t = Math.max(0, Math.min(1, ((x - a[0]) * ux + (z - a[1]) * uz) / (ux * ux + uz * uz || 1)));
      return Math.hypot(x - a[0] - t * ux, z - a[1] - t * uz) < 10;
    }));
  const [p0, p1] = [r.pts[0], r.pts[r.pts.length - 1]];
  const ends = (x: number, z: number) => Math.min(Math.hypot(x - p0[0], z - p0[1]), Math.hypot(x - p1[0], z - p1[1])) < (r.kind === 'lane' ? 3.4 : 4.4);
  const out: P2[] = [];
  r.pts.slice(1).forEach((b, i) => {
    const a = r.pts[i];
    out.push([a[0], a[1]]);
    const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]));
    for (let k = 1; k < n; k++) {
      const q: P2 = [a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n];
      if ((near(...q) || steep(...q)) && !ends(...q)) out.push(q);
    }
  });
  return [...out, [p1[0], p1[1]]];
}
/**
 * A lane that ends on a main street stops 2 m short of its middle, inside the narrowest carriageway it ever has. (One that
 * goes on from a main street's end is left as it is.)
 */
function trimmed(r: (typeof roads)[number], pts: P2[]): P2[] {
  if (r.kind !== 'lane') return pts;
  const cut = (a: P2, b: P2): P2 => {
    const on = roads.some((q) => q.kind === 'main' && [q.pts[0], q.pts[q.pts.length - 1]].every((e) => Math.hypot(a[0] - e[0], a[1] - e[1]) > 4) && q.pts.some((p, i) => {
      if (!i) return false;
      const o = q.pts[i - 1];
      const [ux, uz] = [p[0] - o[0], p[1] - o[1]];
      const t = Math.max(0, Math.min(1, ((a[0] - o[0]) * ux + (a[1] - o[1]) * uz) / (ux * ux + uz * uz || 1)));
      return Math.hypot(a[0] - o[0] - t * ux, a[1] - o[1] - t * uz) < 0.3;
    }));
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return on && l > 3 ? [a[0] + ((b[0] - a[0]) * 2) / l, a[1] + ((b[1] - a[1]) * 2) / l] : a;
  };
  const n = pts.length - 1;
  return pts.map((p, i) => (i === 0 ? cut(p, pts[1]) : i === n ? cut(p, pts[n - 1]) : p));
}
const laid = roads.map((r) => (r.kind === 'path' ? r.pts : trimmed(r, finely(r))));
roads.forEach((r, i) => (r.pts = laid[i]));

/** The shopping streets closed to cars: from the crossing up past the Grand'Place, and the lane to the market. */
export const PEDESTRIAN = { since: 1976, streets: [[[0, -6], [0, -104]], roads.find((r) => r.id === 'rue-du-marche')!.pts as P2[]] as P2[][] };

// (not the Roman side streets, whose ground was built over)
// (the main streets first: the lanes come to their level)
for (const kind of ['main', 'lane'])
  for (const r of roads) if (r.kind === kind && (r.until ?? 2026) > 300) benchStreet(r.pts as P2[], kind === 'main' ? 5.3 : 4.3);

// ------------------------------------------------------------------ squares

export const GRAND_PLACE = { x0: -58, x1: -3.4, z0: -50, z1: -3.4 };
export const PARVIS = { x0: 6, x1: 27, z0: -57, z1: -23, since: 380 };
export const MARKET_PLACE = { x0: -74, x1: -28, z0: 44, z1: 85 };
export const STATION_SQUARE = { x0: -12, x1: 44, z0: 171, z1: 188, since: 1849 };
/** The close along the cathedral's north flank, up to the gate of the bishop's palace (about 1180). */
export const CLOSE = { x0: 23.5, x1: 93, z0: -62.3, z1: -57, since: 1180 };
/** The turning places at the ends of the culs-de-sac (raquettes), and of the avenue, where the buses turn. */
export const squares = [
  GRAND_PLACE, PARVIS, MARKET_PLACE, STATION_SQUARE, CLOSE,
  { x0: 40, x1: 54, z0: -386, z1: -374, since: 1980 },
  { x0: 106, x1: 120, z0: -378, z1: -366, since: 1984 },
  { x0: -283, x1: -269, z0: 260, z1: 274, since: ARTISANAT.since },
  { x0: 321, x1: 339, z0: 154, z1: 173, since: 1838 },
];
addPads(squares.slice(-4).map((q) => ({ x: (q.x0 + q.x1) / 2, z: (q.z0 + q.z1) / 2, w: q.x1 - q.x0 + 2, d: q.z1 - q.z0 + 2, rotY: 0 })));
