import { P, car, lamp, mix, smoothstep, tint, type Builder, type Road, type Site, type SiteProp } from '@ah/kit';
import { CASTRUM_BOX, CASTRUM_YEARS, wallClearings, wallDetail, wallProps } from './town-walls';

/**
 * The ground the French city stands on. +x east, +z south. The Grande Rue, the old road from
 * Paris to Flanders, runs north-south along x = 0 and crosses the river by the bridge; the road
 * from the west to Reims crosses it at the origin along z = 0. The river flows west to east along
 * z = 96, twenty-four metres wide. The Grand'Place with the town hall lies north-west of the
 * crossing and the cathedral with its parvis north-east; the market place is to the south-west.
 * A wall runs round the town on three sides between three gates (`town-walls.ts`). Outside it are
 * the abbey to the east, the castle on its hill to the west, and across the river the faubourg,
 * the station and the quarters of the last two centuries.
 *
 * The streets of the growing town are laid out with the years they were made: the rue des
 * Filatures along the mills on the south bank (1849); beyond the railway, which they cross at
 * grade, the rue du Faubourg and the workers' streets along the line (1860 to 1885); the avenue de
 * l'Esplanade and the rue des Jardins north of the boulevard that replaced the northern rampart
 * (1895, 1900); the garden suburb's lane round its green (1922); the street of the zone
 * industrielle along the north bank below the abbey (1956); the avenue and allées of the ZUP
 * beyond the tracks (1962); the lotissements' streets and cul-de-sacs (1968 to 1984); the rocade
 * (1978), a four-lane by-pass in an arc round the north from the road from the west to the road to
 * Reims, which never has to cross the river or the railway; the rue de l'Artisanat of the zone
 * d'activités off the road to Paris beyond the faubourg (1976); and the rue des Entrepôts, a spur
 * off the road to Reims inside the rocade for the logistics platform (2005). The low swells of the
 * plain begin beyond the rocade, where the zone commerciale stands on the road to Flanders. The
 * plots that line these streets are in `plots.ts`.
 */

export const RIVER_Z = 96;
/** The two tracks run just behind the station building; these match the track the station plot lays. */
const TRACKS = [192.5, 194.75];
/** The high-speed station's plot along the line: from its year on it lays its own track and wires. */
const TGV = { x: 300, since: 2007 };
const RAIL_Z = 193.6;
const CENTRE: [number, number] = [0, 20];
/** The castle hill: a flat top big enough for the castle plot, then a slope down to the plain. */
export const CASTLE_HILL = { x: -245, z: -62, top: 38, foot: 94, h: 11 };

export const GRAND_PLACE = { x0: -58, x1: -6, z0: -50, z1: -6 };
export const PARVIS = { x0: 6, x1: 27, z0: -57, z1: -23, since: 380 };
export const MARKET_PLACE = { x0: -68, x1: -28, z0: 36, z1: 74 };
export const STATION_SQUARE = { x0: -26, x1: 26, z0: 156, z1: 172, since: 1849 };
/**
 * The close along the north flank of the cathedral, from the corner of the parvis to the gate of
 * the bishop's palace, which stands on its far side (laid out with the palace, about 1180).
 */
export const CLOSE = { x0: 23.5, x1: 93, z0: -62.3, z1: -57, since: 1180 };
/** The forecourt of the library of 1927, which stands back from the boulevard in a gap in the row. */
export const LIBRARY_COURT = { x0: -98, x1: -62, z0: -148, z1: -133, since: 1927 };

/** The river's swing to the south below the town, past the zone industrielle. */
const bend = (x: number) => RIVER_Z + 70 * smoothstep(0, 520, x - 250) + 0.04 * (x - 250);
/**
 * Below the zone industrielle the river eases round to run east again beside the railway, its near
 * bank some nine metres from the track bed (the line was laid along the valley and never crosses
 * the water).
 */
const RIVER_EASES = { from: 470, by: 38 };
/** Centre line of the river: straight through the town, winding away across the plain beyond it. */
export function riverZ(x: number): number {
  if (x > RIVER_EASES.from) {
    const slope = bend(RIVER_EASES.from + 0.5) - bend(RIVER_EASES.from - 0.5);
    return bend(RIVER_EASES.from) + RIVER_EASES.by * (1 - Math.exp((-(x - RIVER_EASES.from) * slope) / RIVER_EASES.by));
  }
  if (x > 250) return bend(x);
  if (x < -180) return RIVER_Z - 60 * smoothstep(0, 480, -180 - x) - 0.02 * (-180 - x);
  return RIVER_Z;
}

function relief(x: number, z: number): number {
  const r = Math.hypot(x - CENTRE[0], z - CENTRE[1]);
  // open chalk country: long low swells, nothing steep (and the swells begin beyond the rocade, so
  // the faubourgs, the estates and the lotissements of the last two centuries stand on level ground)
  const hills = smoothstep(470, 760, r);
  const n = 0.5 + 0.5 * Math.sin(x * 0.007 + 1.1) * Math.cos(z * 0.008 + 0.3);
  const n2 = 0.5 + 0.5 * Math.sin(x * 0.019 + z * 0.013 + 1.9);
  const valley = smoothstep(20, 200, Math.abs(z - riverZ(x)));
  // the railway keeps to level ground
  const cutting = smoothstep(10, 70, Math.abs(z - RAIL_Z));
  let h = hills * (5 + 24 * n + 7 * n2) * valley * cutting;
  const k = Math.hypot(x - CASTLE_HILL.x, z - CASTLE_HILL.z);
  h += CASTLE_HILL.h * (1 - smoothstep(CASTLE_HILL.top, CASTLE_HILL.foot, k));
  return h;
}

/** The road north to Flanders, outside the north gate (the plots along it are placed by it). */
export const ROUTE_DE_FLANDRE: [number, number][] = [[-50, -480], [-30, -340], [-8, -240], [0, -150]];

/**
 * The rocade of 1978: a four-lane by-pass in an arc round the north of the town, from the road
 * from the west to the road to Reims, so that it never has to cross the river or the railway.
 */
export const ROCADE = { cx: 0, cz: 15, r: 390 };
const rocadePts: [number, number][] = [];
for (let a = 180; a <= 360; a += 10) {
  const t = (a * Math.PI) / 180;
  rocadePts.push([Math.round(ROCADE.cx + ROCADE.r * Math.cos(t)), Math.round(ROCADE.cz + ROCADE.r * Math.sin(t))]);
}
// (its ends meet the two old roads where they are)
rocadePts[0] = [-390, 17.7];
rocadePts[rocadePts.length - 1] = [390, 13.6];
export const ROCADE_PTS = rocadePts;

/** The garden suburb of the 1920s: a lane all round a green, entered from the road to Paris. */
export const CITE_JARDIN = { x0: -45, x1: 35, z0: 360, z1: 430 };
const CJ = CITE_JARDIN;
const citeJardinRing: [number, number][] = [[CJ.x0, CJ.z0], [CJ.x1, CJ.z0], [CJ.x1, CJ.z1], [CJ.x0, CJ.z1], [CJ.x0, CJ.z0]];

/**
 * The zone industrielle of the late 1950s, on the north bank below the town where the river turns
 * south: a street along the gates of the works, each with its quay on the water behind.
 */
export const ZI = { x0: 276, x1: 440, back: 28.5 };
const ziPts: [number, number][] = [];
for (let x = ZI.x0; x < ZI.x1 + 12; x += 12) {
  const xx = Math.min(x, ZI.x1);
  ziPts.push([xx, Math.round((riverZ(xx) - 12 - ZI.back) * 10) / 10]);
}

/** The road to Paris as it was laid out again with the railway, west of the faubourg (1849). */
export const NEW_PARIS_ROAD: [number, number][] = [[-150, 136], [-153, 200], [-130, 300], [-96, 380], [-90, 480]];

/**
 * The zone d'activités of 1976 beyond the faubourg, west of the road to Paris and south of the
 * grain silo: the rue des Tisserands carried on across the main road as a lane, with the small
 * works on both sides of it.
 */
export const ARTISANAT = { z: 270, x0: -136.9, x1: -262, since: 1976 };
/** The rue des Entrepôts (2005): a spur north off the road to Reims, along the inside of the rocade. */
export const ENTREPOTS = { x: 315, z0: -12, z1: -92, since: 2005 };
/**
 * The zone commerciale of the 1990s on the road to Flanders just outside the rocade, opposite the
 * second hypermarket: the poplars along the road in front of it are felled when it is built.
 */
export const ZONE_COMMERCIALE = { s: 62, since: 1995 };

/**
 * The three streets from the crossing each pass through a gate of the late Roman wall, whose one
 * passage is 3.8 m wide. While that wall stands each is a lane through its gate, from a few paces
 * inside the wall to just beyond the gate's towers, and a main street on either side (`CITE` is
 * those years); before the wall and after it the three streets are whole.
 */
const CITE = CASTRUM_YEARS;
const GATE_LANE = { inside: 5, outside: 8 };
/** Where the lane through each gate begins and ends along its street: [inside the wall, outside it]. */
const THROUGH = {
  north: [CASTRUM_BOX.north + GATE_LANE.inside, CASTRUM_BOX.north - GATE_LANE.outside],
  south: [CASTRUM_BOX.south - GATE_LANE.inside, CASTRUM_BOX.south + GATE_LANE.outside],
  east: [CASTRUM_BOX.east - GATE_LANE.inside, CASTRUM_BOX.east + GATE_LANE.outside],
  // (the west gate stands on a plot of its own, `porte-du-castrum`: the lane runs the depth of it)
  west: [CASTRUM_BOX.west + 8, CASTRUM_BOX.west - 8],
};

const roads: Road[] = [
  // the road from Paris to Flanders: in over the bridge, through the town, out by the north gate
  { id: 'route-de-flandre', kind: 'main', pts: ROUTE_DE_FLANDRE },
  // (through each of the three gates the road is as wide as the country road while the gate is the
  // Gaulish rampart's or the Roman arch; from the wall of 1200 on it narrows, a few paces short of
  // the gate, to the gate's one passage and the bridge over its ditch, and it stays a narrow street
  // through the kept gates)
  { id: 'grande-rue-porte', kind: 'main', pts: [[0, -150], [0, -116.5]], until: 1200 },
  { id: 'rue-de-la-porte-nord', kind: 'lane', pts: [[0, -150], [0, -116.5]], since: 1200 },
  { id: 'cardo', kind: 'main', pts: [[0, -116.5], [0, 79]], until: CITE.since },
  { id: 'grande-rue-nord', kind: 'main', pts: [[0, -116.5], [0, THROUGH.north[1]]], ...CITE },
  { id: 'passage-nord-du-castrum', kind: 'lane', pts: [[0, THROUGH.north[1]], [0, THROUGH.north[0]]], ...CITE },
  { id: 'grande-rue-cite', kind: 'main', pts: [[0, THROUGH.north[0]], [0, THROUGH.south[0]]], ...CITE },
  { id: 'passage-sud-du-castrum', kind: 'lane', pts: [[0, THROUGH.south[0]], [0, THROUGH.south[1]]], ...CITE },
  { id: 'grande-rue-sud', kind: 'main', pts: [[0, THROUGH.south[1]], [0, 79]], ...CITE },
  { id: 'grande-rue', kind: 'main', pts: [[0, -116.5], [0, 79]], since: CITE.until },
  { id: 'rue-de-paris', kind: 'main', pts: [[0, 113], [0, 156]] },
  { id: 'old-paris-road', kind: 'main', pts: [[0, 156], [0, 190], [14, 260], [50, 360], [90, 480]], until: 1849 },
  // the road from the west, bending round the foot of the castle hill, and on to Reims
  { id: 'decumanus-ouest', kind: 'main', pts: [[0, 0], [-138.5, 0]], until: CITE.since },
  { id: 'rue-de-l-ouest-cite', kind: 'main', pts: [[0, 0], [THROUGH.west[0], 0]], ...CITE },
  { id: 'passage-ouest-du-castrum', kind: 'lane', pts: [[THROUGH.west[0], 0], [THROUGH.west[1], 0]], ...CITE },
  { id: 'rue-de-l-ouest-hors-les-murs', kind: 'main', pts: [[THROUGH.west[1], 0], [-138.5, 0]], ...CITE },
  { id: 'rue-de-l-ouest', kind: 'main', pts: [[0, 0], [-138.5, 0]], since: CITE.until },
  { id: 'route-ouest-porte', kind: 'main', pts: [[-138.5, 0], [-172, 0]], until: 1200 },
  { id: 'rue-de-la-porte-ouest', kind: 'lane', pts: [[-138.5, 0], [-172, 0]], since: 1200 },
  { id: 'route-ouest', kind: 'main', pts: [[-172, 0], [-250, 40], [-350, 30], [-480, -10]] },
  { id: 'decumanus-est', kind: 'main', pts: [[0, 0], [134.5, 0]], until: CITE.since },
  { id: 'route-de-reims-cite', kind: 'main', pts: [[0, 0], [THROUGH.east[0], 0]], ...CITE },
  { id: 'passage-est-du-castrum', kind: 'lane', pts: [[THROUGH.east[0], 0], [THROUGH.east[1], 0]], ...CITE },
  { id: 'route-de-reims-hors-les-murs', kind: 'main', pts: [[THROUGH.east[1], 0], [134.5, 0]], ...CITE },
  { id: 'route-de-reims', kind: 'main', pts: [[0, 0], [134.5, 0]], since: CITE.until },
  // (the east gate is kept with its bridges, so there the narrow street runs on over them to this day)
  { id: 'route-de-reims-porte', kind: 'main', pts: [[134.5, 0], [184, 0]], until: 1200 },
  { id: 'rue-de-la-porte-est', kind: 'lane', pts: [[134.5, 0], [184, 0]], since: 1200 },
  { id: 'route-de-reims-est', kind: 'main', pts: [[184, 0], [250, 0], [310, -14], [370, 10], [480, 30]] },
  // the first tracks off the two roads: to the forge on the river bank, and to the sanctuary, whose
  // approach becomes the cathedral's parvis
  { id: 'chemin-de-la-forge', kind: 'path', pts: [[0, 55], [78, 55]], until: 20 },
  { id: 'chemin-du-sanctuaire', kind: 'path', pts: [[0, -40], [27, -40]], until: PARVIS.since },
  // (the lane along the river bank stops past the last works on it until the suspension bridge of
  // 1830 is built at the far end)
  { id: 'rue-des-moulins', kind: 'lane', pts: [[0, 55], [90, 55]], since: 20 },
  { id: 'rue-des-moulins-est', kind: 'lane', pts: [[90, 55], [128, 55]], since: 1830 },
  // the lane to the market place: along the foot of the late Roman wall, clear of its towers, until
  // that wall comes down in 1200, and then straightened onto the line the wall had stood on
  { id: 'chemin-du-marche', kind: 'lane', pts: [[-66.5, 2], [-66.5, 36]], since: 20, until: 1200 },
  { id: 'rue-du-marche', kind: 'lane', pts: [[-64, 0], [-64, 36]], since: 1200 },
  { id: 'chemin-du-chateau', kind: 'lane', pts: [[-222, 26], [-245, -2], [-245, -34]], since: 960 },
  { id: 'rue-de-l-abbaye', kind: 'lane', pts: [[187, 0], [187, -34]], since: 560 },
  { id: 'allee-du-chateau', kind: 'lane', pts: [[-5, -200], [-12, -200]], since: 1520 },
  // the railway age: an avenue to the station along the south bank, and a second bridge
  // (the track along the south bank goes no further than the faubourg's last houses until the
  // suspension bridge of 1830 and the first mill beyond it give it somewhere to go)
  { id: 'chemin-du-faubourg', kind: 'lane', pts: [[-60, 136], [40, 136]], until: 1849 },
  { id: 'chemin-du-faubourg-est', kind: 'lane', pts: [[40, 136], [146, 136]], since: 1830, until: 1849 },
  { id: 'boulevard-de-la-gare', kind: 'main', pts: [[-150, 136], [146, 136]], since: 1849 },
  { id: 'new-paris-road', kind: 'main', pts: NEW_PARIS_ROAD, since: 1849 },
  { id: 'rue-du-pont-neuf', kind: 'main', pts: [[128, 55], [128, 79]], since: 1830 },
  { id: 'rue-du-pont-neuf-sud', kind: 'main', pts: [[128, 113], [128, 136]], since: 1830 },
  // after 1885: boulevards on the line of the western and north-western ramparts. At each kept
  // gate the boulevard passes in front of the arch (7 m outside the old wall line, over the filled
  // ditch), and the old road runs through the arch to cross it
  { id: 'boulevard-ouest', kind: 'main', pts: [[-150, 55], [-150, 30], [-157, 20], [-157, -20], [-150, -30], [-150, -128]], since: 1890 },
  { id: 'boulevard-nord', kind: 'main', pts: [[-150, -128], [-30, -128], [-20, -135], [0, -135]], since: 1890 },
  { id: 'rue-neuve', kind: 'lane', pts: [[-150, 55], [-66, 55]], since: 1890 },
  { id: 'footbridge-path-north', kind: 'path', pts: [[-62, 74], [-62, 79]], since: 2006 },
  { id: 'footbridge-path-south', kind: 'path', pts: [[-62, 113], [-62, 136]], since: 2006 },
  // the intendant's quarter of the 1760s, behind the cathedral
  // (it leaves the road to Reims between the last house and the foot of the rampart, and ends at
  // the east end of the cathedral close)
  { id: 'rue-royale', kind: 'lane', pts: [[133, 0], [133, -62], [CLOSE.x1, -62]], since: 1760 },
  // the edges of the twentieth-century town
  { id: 'route-nationale', kind: 'main', pts: [[-250, 136], [-150, 136]], since: 1955 },
  { id: 'avenue-de-la-zup', kind: 'main', pts: [[146, 136], [290, 136]], since: 1962 },
  // the approach to the high-speed station, beyond the grand ensemble
  { id: 'avenue-de-la-gare-tgv', kind: 'main', pts: [[290, 136], [300, 136], [300, 170.5]], since: 2007 },
  { id: 'rue-des-lilas', kind: 'lane', pts: [[-2, -210], [156, -210]], since: 1930 },
  { id: 'rue-du-centre-d-art', kind: 'lane', pts: [[128, 55], [150, 55]], since: 2010 },

  // ---- the railway age (1849 to 1914)
  // the spinning mills on the south bank below the town, with a street along their gates, laid out
  // with the first of them (the avenue of the grand ensemble takes it over in 1962)
  { id: 'rue-des-filatures', kind: 'lane', pts: [[146, 136], [290, 136]], since: 1840, until: 1962 },
  // a field lane off it, given a crossing when the line was built across it in 1849: the streets
  // along the line end on it, and the avenue of the grand ensemble is laid out along it in 1962
  { id: 'chemin-des-pres', kind: 'path', pts: [[164, 136], [164, 270]], since: 1840, until: 1962 },
  // the workers' faubourg beyond the line: its high street crosses the tracks and runs on to the
  // villages, and two streets of courées and small houses run along the line behind the station
  { id: 'rue-du-faubourg', kind: 'main', pts: [[-95, 136], [-95, 350], [-102.4, 365]], since: 1860 },
  { id: 'rue-de-la-voie', kind: 'lane', pts: [[-147.5, 212], [164, 212]], since: 1865 },
  { id: 'rue-des-tisserands', kind: 'lane', pts: [[-137, 270], [164, 270]], since: 1875 },
  { id: 'rue-des-ecoles', kind: 'lane', pts: [[30, 212], [30, 330]], since: 1885 },
  { id: 'rue-des-ecoles-sud', kind: 'lane', pts: [[30, 330], [30, 360]], since: 1922 },
  // after the ramparts: an avenue of bourgeois houses out from the north boulevard, and a street
  // across to the road to Flanders behind the château's park
  { id: 'avenue-de-l-esplanade', kind: 'main', pts: [[-128, -128], [-128, -300]], since: 1895 },
  { id: 'rue-des-jardins', kind: 'lane', pts: [[-128, -245], [-9.1, -245]], since: 1900 },

  // ---- between the wars: the garden suburb on its ring round a green
  { id: 'cite-jardin-entree', kind: 'lane', pts: [[-95.1, 395], [CJ.x0, 395]], since: 1922 },
  { id: 'cite-jardin-ring', kind: 'lane', pts: citeJardinRing, since: 1922 },

  // ---- the Trente Glorieuses
  // the zone industrielle on the north bank below the abbey
  { id: 'rue-du-port', kind: 'lane', pts: [[276, -6], ziPts[0]], since: 1956 },
  { id: 'rue-de-l-industrie', kind: 'lane', pts: ziPts, since: 1956 },
  { id: 'rue-de-l-industrie-est', kind: 'lane', pts: [ziPts[ziPts.length - 1], [440, 22.7]], since: 1956 },
  // the ZUP beyond the tracks: its avenue over the field lane's level crossing, and two allées
  // between the slabs
  { id: 'avenue-de-l-europe', kind: 'main', pts: [[164, 136], [164, 300]], since: 1962 },
  { id: 'allee-des-peupliers', kind: 'lane', pts: [[164, 240], [345, 240], [345, 300]], since: 1962 },
  { id: 'allee-des-tilleuls', kind: 'lane', pts: [[164, 300], [345, 300]], since: 1962 },
  // the lotissements of pavillons, north of the town and out past the castle hill
  { id: 'rue-des-acacias', kind: 'lane', pts: [[-15.7, -275], [160, -275]], since: 1968 },
  { id: 'rue-des-coquelicots', kind: 'lane', pts: [[-350, 30], [-350, -62]], since: 1970 },
  // the rocade, and the avenue of the Esplanade carried out to meet it
  { id: 'rocade', kind: 'highway', pts: ROCADE_PTS, since: 1978 },
  { id: 'avenue-de-l-esplanade-nord', kind: 'main', pts: [[-128, -300], [-128, -353]], since: 1978 },

  // ---- the last fifty years: cul-de-sacs off the lotissement
  { id: 'impasse-des-erables', kind: 'lane', pts: [[60, -275], [60, -332]], since: 1980 },
  { id: 'impasse-des-charmes', kind: 'lane', pts: [[120, -275], [120, -332]], since: 1984 },
  // the zone d'activités off the road to Paris (1976), and the spur to the logistics platform (2005)
  { id: 'rue-de-l-artisanat', kind: 'lane', pts: [[ARTISANAT.x0, ARTISANAT.z], [ARTISANAT.x1, ARTISANAT.z]], since: ARTISANAT.since },
  { id: 'rue-des-entrepots', kind: 'main', pts: [[ENTREPOTS.x, ENTREPOTS.z0], [ENTREPOTS.x, ENTREPOTS.z1]], since: ENTREPOTS.since },
];

// ---------------------------------------------------------------- street furniture

const lampSpots: [number, number, number][] = [];
for (const z of [-118, -96, -70, -42, -16, 14, 40, 68, 122, 146]) lampSpots.push([4.7, z, -Math.PI / 2]);
for (const z of [-106, -84, -56, -28, 26, 50, 72, 132, 150]) lampSpots.push([-4.7, z, Math.PI / 2]);
for (const x of [-138, -112, -86, -60, -34, 24, 52, 80, 106, 132]) lampSpots.push([x, 4.7, Math.PI]);
for (const x of [-124, -98, -72, -46, -20, 38, 66, 94, 118]) lampSpots.push([x, -4.7, 0]);
for (const x of [-120, -80, -40, 40, 80, 116]) lampSpots.push([x, 140.7, Math.PI]);
for (const q of [GRAND_PLACE, MARKET_PLACE]) {
  const cx = (q.x0 + q.x1) / 2;
  const cz = (q.z0 + q.z1) / 2;
  for (const [x, z] of [[q.x0 + 2, q.z0 + 2], [q.x1 - 2, q.z0 + 2], [q.x0 + 2, q.z1 - 2], [q.x1 - 2, q.z1 - 2]]) {
    lampSpots.push([x, z, Math.atan2(cx - x, cz - z)]);
  }
}

/**
 * Lamps on the streets laid out beyond the old town between 1860 and 1900: gas until the 1950s
 * like the rest (they are lit from 1895, when the avenue de l'Esplanade is), electric after.
 */
const faubourgLampSpots: [number, number, number][] = [];
for (const z of [222, 252, 282, 312, 340]) faubourgLampSpots.push([-90.3, z, -Math.PI / 2]);
for (const z of [237, 267, 297, 327]) faubourgLampSpots.push([-99.7, z, Math.PI / 2]);
for (const z of [-150, -180, -210, -240, -270, -296]) faubourgLampSpots.push([-123.3, z, -Math.PI / 2]);
for (const z of [-165, -195, -225, -255, -283]) faubourgLampSpots.push([-132.7, z, Math.PI / 2]);
// (the last one where the boulevard is still straight: east of x -30 it slants across this line)
for (const x of [-136, -100, -64, -34]) faubourgLampSpots.push([x, -132.7, 0]);
for (const x of [-60, -6, 52, 110, 150]) faubourgLampSpots.push([x, 216.4, Math.PI]);
for (const x of [174, 210, 246, 282]) faubourgLampSpots.push([x, 131.6, 0]);
/** Lamps of the post-war streets: the avenue and allées of the ZUP and the lotissement des Acacias. */
const lateLampSpots: { since: number; spots: [number, number, number][] } [] = [
  { since: 1962, spots: [[168.7, 222, -Math.PI / 2], [168.7, 262, -Math.PI / 2], [168.7, 293, -Math.PI / 2], [159.3, 242, Math.PI / 2], [159.3, 282, Math.PI / 2], [200, 244.4, Math.PI], [270, 244.4, Math.PI], [235, 295.6, 0], [305, 295.6, 0]] },
  { since: 1968, spots: [[20, -279.4, 0], [70, -270.6, Math.PI], [110, -279.4, 0], [145, -270.6, Math.PI]] },
  // the rue de l'Artisanat, on the side of the street the works leave open (each works has its own lamp)
  { since: ARTISANAT.since, spots: [[-150, 265.6, 0], [-180, 265.6, 0], [-245, 265.6, 0], [-240, 274.4, Math.PI]] },
  { since: ENTREPOTS.since, spots: [[310.3, -32, Math.PI / 2], [310.3, -62, Math.PI / 2], [310.3, -86, Math.PI / 2]] },
];

const carSpots: [number, number, number][] = [
  [2.5, -64, 0], [-2.5, -90, Math.PI], [2.5, 46, 0], [-2.5, 20, Math.PI], [2.5, 128, 0], [-2.5, 146, Math.PI],
  [44, 2.5, Math.PI / 2], [-78, -2.5, -Math.PI / 2], [92, -2.5, -Math.PI / 2], [-104, 2.5, Math.PI / 2],
  [GRAND_PLACE.x0 + 4, -14, 0], [GRAND_PLACE.x0 + 4, -19, 0], [GRAND_PLACE.x0 + 4, -24, 0], [GRAND_PLACE.x1 - 16, -9, Math.PI / 2],
  [MARKET_PLACE.x0 + 4, 42, 0], [MARKET_PLACE.x0 + 4, 47, 0], [MARKET_PLACE.x1 - 4, 66, Math.PI],
  [30, 57.4, Math.PI / 2], [78, 52.6, -Math.PI / 2], [-70, 133.6, -Math.PI / 2], [60, 138.4, Math.PI / 2], [100, 133.6, -Math.PI / 2],
  [-18, 160, 0], [18, 164, Math.PI], [125.6, 66, Math.PI], [130.4, 124, 0],
  // the streets of the faubourg and the avenue de l'Esplanade
  [-92.5, 246, 0], [-97.5, 262, Math.PI], [-92.5, 300, 0], [-97.5, 318, Math.PI], [-92.5, 333, 0],
  [-125.5, -168, 0], [-130.5, -186, Math.PI], [-125.5, -232, 0], [-130.5, -262, Math.PI], [-125.5, -280, 0],
  [-40, 213.6, Math.PI / 2], [96, 213.6, Math.PI / 2], [-30, 271.6, Math.PI / 2], [60, 268.4, -Math.PI / 2],
  [-120, -129.5, Math.PI / 2], [-60, -126.5, -Math.PI / 2], [-80, -246.6, Math.PI / 2],
];
/** Cars in the streets of the ZUP, the lotissements and the zone industrielle, which have none before. */
const lateCarSpots: [number, number, number][] = [
  [166.5, 230, 0], [161.5, 258, Math.PI], [166.5, 292, 0], [161.5, 274, Math.PI],
  [214, 241.6, Math.PI / 2], [244, 238.4, -Math.PI / 2], [282, 241.6, Math.PI / 2], [228, 301.6, Math.PI / 2], [290, 298.4, -Math.PI / 2],
  [20, -273.4, -Math.PI / 2], [36, -276.6, Math.PI / 2], [86, -273.4, -Math.PI / 2], [140, -276.6, Math.PI / 2],
  [58.4, -300, Math.PI], [121.6, -318, 0], [-348.4, -8, Math.PI], [-351.6, -26, 0],
];
/** Vans and cars on the rue de l'Artisanat, which is laid out only in 1976. */
const artisanatCarSpots: [number, number, number][] = [[-168, 268.4, Math.PI / 2], [-236, 271.6, -Math.PI / 2], [-252, 268.4, Math.PI / 2]];

/** A post mill: a timber body that turns on a trestle to face the wind, with four cloth sails. */
function postMill(b: Parameters<SiteProp['build']>[0], x: number, y: number, z: number, rotY: number) {
  b.group({ at: [x, y, z], rotY }, () => {
    // the trestle: crossed sills, a central post and four raking struts
    b.box(6.4, 0.4, 0.5, P.oakDark, { at: [0, 0, 0] });
    b.box(0.5, 0.4, 6.4, P.oakDark, { at: [0, 0, 0] });
    b.box(0.7, 3.4, 0.7, P.oak, { at: [0, 0.3, 0] });
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) b.beam([dx * 2.9, 0.4, dz * 2.9], [dx * 0.3, 3, dz * 0.3], 0.3, 0.3, P.oak);
    // the body, boarded, with a steep roof and a ladder and tail pole behind
    b.box(4, 5.4, 4.6, P.oakSilver, { at: [0, 3.2, 0] });
    b.gable(4, 4.6, 2, P.shingle, { at: [0, 8.6, 0], ridge: 'z', overhang: 0.25, wall: P.oakSilver });
    b.beam([0, 3.4, -2.3], [0, 0.3, -7.5], 0.3, 0.3, P.oak);
    b.beam([0.9, 3.4, -2.3], [0.9, 0.2, -5], 0.5, 0.12, P.oak);
    // the sails on the windshaft at the front
    b.box(0.4, 0.4, 1.2, P.oakDark, { at: [0, 7, 2.6] });
    for (let i = 0; i < 4; i++) {
      b.group({ at: [0, 7.2, 3.1], rot: [0, 0, (i * Math.PI) / 2 + 0.5] }, () => {
        b.box(0.18, 6.6, 0.14, P.oakDark, { at: [0, 0.3, 0] });
        b.box(1.5, 5.4, 0.05, tint(P.limewash, -0.05), { at: [0.8, 1.3, 0] });
      });
    }
  });
}

/**
 * The poplars along the king's highways, planted from 1750. Where a street laid out later runs
 * across a line of them, the trees in its way are felled in the year it is made; so are those on
 * the east side of the road to Flanders outside the rocade, in front of the zone commerciale.
 */
function roadTrees(): SiteProp[] {
  const lines: [number, number][][] = [
    [[0, -160], [-8, -240], [-30, -340], [-42, -420]],
    [[262, 0], [310, -14], [370, 10], [430, 22]],
  ];
  const cleared = [{ x0: -38, x1: -20, z0: -460, z1: -382, year: ZONE_COMMERCIALE.since }];
  const HALF = { main: 3.5, lane: 2.5, highway: 7.2, path: 2.5 };
  const felled = (x: number, z: number): number | undefined => {
    let year: number | undefined;
    for (const c of cleared) if (x > c.x0 && x < c.x1 && z > c.z0 && z < c.z1) year = c.year;
    for (const r of roads) {
      if (!r.since || r.since <= 1750) continue;
      for (let i = 0; i < r.pts.length - 1; i++) {
        const [ax, az] = r.pts[i];
        const [bx, bz] = r.pts[i + 1];
        const dx = bx - ax;
        const dz = bz - az;
        const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
        if (Math.hypot(x - ax - t * dx, z - az - t * dz) < HALF[r.kind] + 4) year = Math.min(year ?? Infinity, r.since);
      }
    }
    return year;
  };
  const groups = new Map<number, [number, number][]>();
  for (const pts of lines) {
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, az] = pts[i];
      const [bx, bz] = pts[i + 1];
      const len = Math.hypot(bx - ax, bz - az);
      const nx = -(bz - az) / len;
      const nz = (bx - ax) / len;
      for (let d = 0; d < len; d += 11) {
        for (const s of [-1, 1]) {
          const x = ax + ((bx - ax) * d) / len + nx * s * 6.5;
          const z = az + ((bz - az) * d) / len + nz * s * 6.5;
          const year = felled(x, z) ?? 0;
          if (!groups.has(year)) groups.set(year, []);
          groups.get(year)!.push([x, z]);
        }
      }
    }
  }
  return [...groups].map(([year, spots]) => ({
    id: year ? `road-trees-to-${year}` : 'road-trees',
    since: 1750,
    until: year || undefined,
    build(b: Builder, ground: (x: number, z: number) => number) {
      for (const [x, z] of spots) b.tree(b.range(12, 16), { at: [x, ground(x, z) - 0.1, z], kind: 'poplar' });
    },
  }));
}

/**
 * The three places where a road crosses the railway on the level, each `w` metres wide at x: the
 * road to Paris as it was laid out again beside the station, the high street of the faubourg, and
 * the field lane east of the mills that the avenue of the grand ensemble follows from 1962.
 */
const CROSSINGS: { id: string; x: number; w: number; since: number; until?: number; form: 'gates' | 'barriers' }[] = [
  { id: 'paris', x: -152.7, w: 7.6, since: 1849, until: 1968, form: 'gates' },
  { id: 'paris', x: -152.7, w: 7.6, since: 1968, form: 'barriers' },
  { id: 'faubourg', x: -95, w: 7.6, since: 1860, until: 1968, form: 'gates' },
  { id: 'faubourg', x: -95, w: 7.6, since: 1968, form: 'barriers' },
  { id: 'pres', x: 164, w: 5.2, since: 1849, until: 1962, form: 'gates' },
  { id: 'europe', x: 164, w: 7.6, since: 1962, form: 'barriers' },
];

/**
 * A level crossing on a road running north and south across the two tracks. Until the 1960s it is
 * kept by hand: a floor of oak planks between and beside the rails, white gates that the keeper
 * swings across the road (drawn open, along the verges) and the keeper's cabin. After that it works
 * itself: a floor of tarmac, and on each side a half barrier across the right-hand lane (drawn
 * raised), with a flashing red light and a St Andrew's cross on a post.
 */
function levelCrossing(b: Builder, x: number, w: number, form: 'gates' | 'barriers') {
  const old = form === 'gates';
  const floor = old ? P.oakSilver : P.tarmac;
  const half = 3.75; // from the middle of the line to the edge of the ballast, and a little over
  b.group({ at: [x, 0, RAIL_Z] }, () => {
    // the floor, level with the rail heads, which show through it; and a ramp up to it on each side
    b.box(w, 0.4, 2 * half, floor, { at: [0, 0, 0], jitter: false });
    for (const z of TRACKS) for (const s of [-1, 1]) b.box(w + 0.02, 0.03, 0.08, P.steel, { at: [0, 0.4, z - RAIL_Z + s * 0.7175], jitter: false });
    if (old) for (let px = -w / 2 + 0.3; px < w / 2; px += 0.3) b.box(0.02, 0.01, 2 * half, tint(floor, -0.2), { at: [px, 0.4, 0], jitter: false });
    for (const s of [-1, 1]) b.beam([0, 0.37, s * half], [0, -0.03, s * (half + 3.2)], w, 0.06, old ? mix(P.gravel, P.earth, 0.4) : P.tarmac, { jitter: false });
    if (old) {
      for (const s of [-1, 1]) {
        for (const e of [-1, 1]) {
          // a gate leaf hung on its post at the verge, swung back along the road
          const gx = e * (w / 2 + 0.25);
          const gz = s * (half + 0.5);
          const len = w / 2 - 0.2;
          b.box(0.2, 1.5, 0.2, P.white, { at: [gx, 0, gz] });
          for (const y of [0.45, 0.85, 1.25]) b.box(0.07, 0.09, len, P.white, { at: [gx, y, gz + s * (len / 2 + 0.1)], jitter: false });
          for (const d of [0.25, 0.5, 0.75, 1]) b.box(0.07, 0.9, 0.07, P.white, { at: [gx, 0.42, gz + s * (len * d + 0.1)], jitter: false });
          b.box(0.09, 0.5, 0.5, P.postRed, { at: [gx, 0.62, gz + s * (len * 0.5 + 0.1)], jitter: false });
        }
      }
      // the keeper's cabin, of brick with a tiled roof, on the town side
      b.group({ at: [w / 2 + 2.6, 0, -half - 2.6] }, () => {
        b.box(2.6, 2.3, 2.4, P.briqueNord);
        b.gable(2.6, 2.4, 0.9, P.tuilePlate, { at: [0, 2.3, 0], ridge: 'x', overhang: 0.2, wall: P.briqueNord });
        b.box(0.8, 1.8, 0.06, P.voletVert, { at: [0, 0, 1.2] });
        b.box(0.7, 0.7, 0.06, P.windowDark, { at: [-1.31, 1.1, 0], rotY: Math.PI / 2 });
      });
    } else {
      for (const s of [-1, 1]) {
        // (traffic keeps to the right: going north it meets its barrier on the east side of the road)
        const gx = s * (w / 2 + 0.6);
        const gz = s * (half + 1.2);
        b.box(0.5, 1.1, 0.5, P.cladGrey, { at: [gx, 0, gz] });
        b.beam([gx, 1.0, gz], [gx - s * 0.7, 1.0 + w / 2 - 0.6, gz], 0.1, 0.1, P.white, { jitter: false });
        for (const d of [0.3, 0.6, 0.9]) b.beam([gx - s * 0.7 * (d - 0.07), 1.0 + (w / 2 - 0.6) * (d - 0.07), gz], [gx - s * 0.7 * (d + 0.07), 1.0 + (w / 2 - 0.6) * (d + 0.07), gz], 0.11, 0.11, P.postRed, { jitter: false });
        b.cyl(0.06, 3.2, P.steel, { at: [gx + s * 0.9, 0, gz], segs: 6 });
        b.box(0.5, 0.5, 0.08, P.black, { at: [gx + s * 0.9, 2.1, gz + s * 0.06] });
        b.box(0.2, 0.2, 0.05, P.neonRed, { at: [gx + s * 0.9, 2.25, gz + s * 0.12] });
        for (const a of [-1, 1]) b.box(0.95, 0.12, 0.04, P.white, { at: [gx + s * 0.9, 2.9, gz + s * 0.06], rot: [0, 0, a * 0.6] });
      }
    }
  });
}

const props: SiteProp[] = [
  {
    // post mills on the swell of the plain, from the thirteenth century until steam and rollers
    id: 'windmills',
    since: 1230,
    until: 1895,
    build(b, ground) {
      for (const [x, z, r] of [[250, -150, 0.6], [310, -200, 0.9], [-120, -290, 0.4]] as [number, number, number][]) postMill(b, x, ground(x, z), z, r);
    },
  },
  // the king's highways were planted with trees from the eighteenth century (those in the way of a
  // later street are felled when it is laid out: see `roadTrees`)
  ...roadTrees(),
  {
    // allotments (jardins ouvriers) behind the rue des Tisserands: a garden and a shed for each family
    id: 'jardins-ouvriers',
    since: 1905,
    build(b) {
      for (let i = 0; i < 7; i++) {
        for (let j = 0; j < 2; j++) {
          const x = 85 + i * 6.6;
          const z = 251.5 + j * 8;
          b.box(5.6, 0.12, 7, b.pick([P.soil, P.soil, P.crop, P.leaf]), { at: [x, 0.02, z], jitter: false });
          for (let k = 0; k < 4; k++) b.box(4.4, 0.35, 0.4, P.leafDark, { at: [x, 0.1, z - 2.4 + k * 1.6] });
          if ((i + j) % 2 === 0) {
            b.box(1.6, 1.9, 1.3, b.pick([P.weatherboard, P.oakSilver, P.tinRoof]), { at: [x + 1.8, 0, z + (j ? 2.6 : -2.6)] });
          }
        }
      }
    },
  },
  {
    // the green in the middle of the garden suburb, planted with limes round its edge
    id: 'cite-jardin-green',
    since: 1925,
    build(b, ground) {
      for (let i = 0; i < 5; i++) {
        for (const z of [CJ.z0 + 8, CJ.z1 - 8]) {
          const x = CJ.x0 + 10 + i * 15;
          b.tree(b.range(7, 9), { at: [x, ground(x, z), z], kind: 'round' });
        }
      }
      for (const z of [CJ.z0 + 25, CJ.z1 - 25]) {
        for (const x of [CJ.x0 + 8, CJ.x1 - 8]) b.tree(b.range(7, 9), { at: [x, ground(x, z), z], kind: 'round' });
      }
    },
  },
  {
    // the zone commerciale stands out among the fields beyond the rocade: a levelled apron of mown
    // grass round its car park, on every side but the road's (the plot is at -14, -422.5, front
    // west; its buildings and car park cover 62 m by 46 m, and the apron is a frame six metres wide
    // round that, not a sheet under it)
    id: 'zone-commerciale-verge',
    since: ZONE_COMMERCIALE.since,
    build(b, ground) {
      const grass = mix(P.grass, P.paving, 0.25);
      const [HW, HD, M] = [31, 23, 6];
      b.group({ at: [-14, ground(-14, -422.5) - 0.37, -422.5], rotY: -1.429 }, () => {
        b.box(2 * (HW + M), 0.4, M, grass, { at: [0, 0, -HD - M / 2], jitter: false });
        for (const s of [-1, 1]) b.box(M, 0.4, 2 * HD, grass, { at: [s * (HW + M / 2), 0, 0], jitter: false });
      });
    },
  },
  {
    // the farmers' co-operative's grain silo by the line beyond the faubourg, landmark of the plain
    id: 'grain-silo',
    since: 1955,
    solid: true,
    build(b) {
      const x0 = -205;
      const z0 = 214;
      for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) b.cyl(3.4, 30, P.concrete, { at: [x0 + i * 6.8, 0, z0 + j * 6.8], segs: 12 });
      b.box(27.2, 3, 13.6, P.concreteWhite, { at: [x0 + 10.2, 30, z0 + 3.4] });
      b.box(6, 42, 7, P.concrete, { at: [x0 - 7.4, 0, z0 + 3.4] });
      b.box(6.6, 1, 7.6, P.concreteDark, { at: [x0 - 7.4, 42, z0 + 3.4] });
      // the siding along the main line, which it leaves by a turnout to the west
      const zs = z0 - 9;
      b.box(60, 0.2, 2.3, 0x8a8377, { at: [x0 + 6, 0, zs], jitter: false });
      for (const s of [-1, 1]) b.box(60, 0.15, 0.08, P.steel, { at: [x0 + 6, 0.2, zs + s * 0.7175], jitter: false });
      const lead: [number, number][] = [[x0 - 24, zs], [x0 - 40, zs - 1.4], [x0 - 62, zs - 6.6], [x0 - 82, TRACKS[1]]];
      for (let i = 0; i < lead.length - 1; i++) {
        const [ax, az] = lead[i];
        const [bx, bz] = lead[i + 1];
        const len = Math.hypot(bx - ax, bz - az);
        const [nx, nz] = [-(bz - az) / len, (bx - ax) / len];
        b.beam([ax, 0.1, az], [bx, 0.1, bz], 2.3, 0.2, 0x8a8377, { jitter: false });
        for (const s of [-1, 1]) b.beam([ax + nx * s * 0.7175, 0.275, az + nz * s * 0.7175], [bx + nx * s * 0.7175, 0.275, bz + nz * s * 0.7175], 0.08, 0.15, P.steel, { jitter: false });
      }
      b.collider(41, 14.6, { at: [x0 + 6.8, 0, z0 + 3.4] });
    },
  },
  {
    // the railway from Paris reaches the town in 1849: a double track on the south bank
    id: 'railway',
    since: 1849,
    build(b) {
      // each station plot lays its own track: the line runs up to it from either side and matches it
      const lay = (x0: number, x1: number) => {
        const mid = (x0 + x1) / 2;
        const len = Math.abs(x1 - x0);
        b.box(len, 0.12, 6.4, 0x8d8778, { at: [mid, -0.02, RAIL_Z], jitter: false });
        for (const z of TRACKS) {
          b.box(len, 0.18, 2.3, 0x8a8377, { at: [mid, 0, z], jitter: false });
          for (const s of [-1, 1]) b.box(len, 0.15, 0.08, P.steel, { at: [mid, 0.28, z + s * 0.7175], jitter: false });
        }
      };
      const sleepers = (x0: number, x1: number) => {
        for (const z of TRACKS) for (let x = x0; x <= x1; x += 2.4) b.box(0.24, 0.1, 2.2, 0x5a4c40, { at: [x, 0.18, z], jitter: false });
      };
      lay(-760, -20);
      sleepers(-330, -21.2);
      lay(20, TGV.x - 20);
      sleepers(21.2, TGV.x - 21.2);
      lay(TGV.x + 20, 760);
      sleepers(TGV.x + 21.2, 330);
    },
  },
  {
    // the stretch where the high-speed station of 2007 will lay its own track
    id: 'railway-east',
    since: 1849,
    until: TGV.since,
    build(b) {
      const mid = TGV.x;
      b.box(40, 0.12, 6.4, 0x8d8778, { at: [mid, -0.02, RAIL_Z], jitter: false });
      for (const z of TRACKS) {
        b.box(40, 0.18, 2.3, 0x8a8377, { at: [mid, 0, z], jitter: false });
        for (const s of [-1, 1]) b.box(40, 0.15, 0.08, P.steel, { at: [mid, 0.28, z + s * 0.7175], jitter: false });
        for (let x = TGV.x - 18.8; x <= TGV.x + 20; x += 2.4) b.box(0.24, 0.1, 2.2, 0x5a4c40, { at: [x, 0.18, z], jitter: false });
      }
    },
  },
  {
    // electrified in 1959: masts and wires over the tracks (the stations carry their own)
    id: 'catenary',
    since: 1959,
    build(b) {
      for (let at = -330; at <= 330; at += 44) {
        if (Math.abs(at) < 30 || Math.abs(at - TGV.x) < 24) continue;
        // (a mast that would stand in the roadway of a level crossing is set beside it)
        const x = CROSSINGS.some((c) => Math.abs(at - c.x) < c.w / 2 + 1.5) ? at - 7 : at;
        b.cyl(0.13, 7.2, P.steel, { at: [x, 0, RAIL_Z - 3.6], segs: 6 });
        b.box(0.12, 0.12, 6.4, P.steel, { at: [x, 6.6, RAIL_Z - 0.6] });
      }
      for (const z of TRACKS) {
        b.box(310, 0.04, 0.04, P.iron, { at: [-175, 6.1, z], jitter: false });
        b.box(TGV.x - 40, 0.04, 0.04, P.iron, { at: [(TGV.x - 20 + 20) / 2, 6.1, z], jitter: false });
        b.box(330 - TGV.x - 20, 0.04, 0.04, P.iron, { at: [(TGV.x + 20 + 330) / 2, 6.1, z], jitter: false });
      }
    },
  },
  {
    // the mast and wires on the stretch the high-speed station takes over in 2007
    id: 'catenary-east',
    since: 1959,
    until: TGV.since,
    build(b) {
      const x = -330 + 14 * 44;
      b.cyl(0.13, 7.2, P.steel, { at: [x, 0, RAIL_Z - 3.6], segs: 6 });
      b.box(0.12, 0.12, 6.4, P.steel, { at: [x, 6.6, RAIL_Z - 0.6] });
      for (const z of TRACKS) b.box(40, 0.04, 0.04, P.iron, { at: [TGV.x, 6.1, z], jitter: false });
    },
  },
  {
    id: 'gas-lamps',
    since: 1845,
    until: 1958,
    build(b) {
      for (const [x, z, r] of lampSpots) {
        if (z > 105) continue; // the quarter beyond the river comes with the station
        lamp(b, 'gas', [x, 0, z], r);
      }
    },
  },
  {
    id: 'gas-lamps-south',
    since: 1872,
    until: 1958,
    build(b) {
      for (const [x, z, r] of lampSpots) if (z > 105) lamp(b, 'gas', [x, 0, z], r);
    },
  },
  {
    id: 'street-lights',
    since: 1958,
    build(b) {
      for (const [x, z, r] of lampSpots.filter((_, i) => i % 2 === 0)) lamp(b, 'modern', [x, 0, z], r);
    },
  },
  {
    id: 'gas-lamps-faubourgs',
    since: 1895,
    until: 1958,
    build(b) {
      for (const [x, z, r] of faubourgLampSpots) lamp(b, 'gas', [x, 0, z], r);
    },
  },
  {
    id: 'street-lights-faubourgs',
    since: 1958,
    build(b) {
      for (const [x, z, r] of faubourgLampSpots.filter((_, i) => i % 2 === 0)) lamp(b, 'modern', [x, 0, z], r);
    },
  },
  ...lateLampSpots.map(
    ({ since, spots }): SiteProp => ({
      id: `street-lights-${since}`,
      since,
      build(b) {
        for (const [x, z, r] of spots) lamp(b, 'modern', [x, 0, z], r);
      },
    }),
  ),
  {
    // the war cemetery beyond the town: rows of white crosses, one for each of the dead of 1914 to 1918
    id: 'war-cemetery',
    since: 1920,
    build(b, ground) {
      const cx = 96;
      const cz = -236;
      const y = ground(cx, cz);
      b.box(46, 0.12, 34, tint(P.grass, 0.04), { at: [cx, y - 0.02, cz], jitter: false });
      for (const [w, d, ox, oz] of [[46, 0.5, 0, -17], [46, 0.5, 0, 17], [0.5, 34, -23, 0], [0.5, 34, 23, 0]]) b.box(w, 0.9, d, P.craie, { at: [cx + ox, y, cz + oz], jitter: false });
      for (let i = -9; i <= 9; i++) {
        for (let j = -5; j <= 5; j++) {
          if (i === 0) continue; // the central path
          const x = cx + i * 2.2;
          const z = cz + j * 2.7;
          b.box(0.12, 0.85, 0.08, P.white, { at: [x, y, z], jitter: false });
          b.box(0.5, 0.12, 0.08, P.white, { at: [x, y + 0.5, z], jitter: false });
        }
      }
      b.box(0.5, 5, 0.5, P.craie, { at: [cx, y, cz - 13] });
      b.box(2.4, 0.5, 0.5, P.craie, { at: [cx, y + 3.4, cz - 13] });
      b.cyl(0.05, 9, P.steel, { at: [cx, y, cz + 12], segs: 5 });
    },
  },
  {
    // the monument aux morts: a bronze infantryman on a stone pier, in the square before the station
    id: 'war-memorial',
    since: 1922,
    build(b) {
      b.group({ at: [STATION_SQUARE.x0 + 9, 0, STATION_SQUARE.z0 + 8] }, () => {
        b.box(4.2, 0.3, 4.2, P.pierreBlonde);
        b.box(3.2, 0.3, 3.2, P.pierreBlonde, { at: [0, 0.3, 0] });
        b.box(1.5, 3.4, 1.5, P.pierreBlonde, { at: [0, 0.6, 0] });
        b.box(1.8, 0.25, 1.8, P.pierreBlonde, { at: [0, 4, 0] });
        b.figure({ at: [0, 4.25, 0], color: P.bronze });
      });
    },
  },
  {
    // a cast-iron drinking fountain with a dome on four figures, given to the town in the 1870s
    id: 'wallace-fountain',
    since: 1878,
    build(b) {
      b.group({ at: [MARKET_PLACE.x1 - 5, 0, MARKET_PLACE.z0 + 5] }, () => {
        b.cyl(0.5, 0.9, 0x2f5d50, { segs: 8 });
        for (let i = 0; i < 4; i++) {
          const a = (i * Math.PI) / 2 + Math.PI / 4;
          b.cyl(0.07, 0.9, 0x2f5d50, { at: [Math.cos(a) * 0.3, 0.9, Math.sin(a) * 0.3], segs: 5 });
        }
        b.dome(0.5, 0x2a4f45, { at: [0, 1.8, 0], squash: 0.9, segs: 8 });
      });
    },
  },
  {
    // a water tower for the new estates: a concrete bowl on a stalk
    id: 'water-tower',
    since: 1964,
    build(b, ground) {
      const x = 250;
      const z = 176;
      b.group({ at: [x, ground(x, z), z] }, () => {
        b.cyl(2.2, 24, P.concrete, { segs: 12, rTop: 1.8 });
        b.cyl(2, 5, P.concrete, { at: [0, 24, 0], rTop: 7.5, segs: 16 });
        b.cyl(7.5, 3.2, P.concreteWhite, { at: [0, 29, 0], segs: 16 });
        b.cone(7.6, 1.2, P.concrete, { at: [0, 32.2, 0], segs: 16 });
      });
    },
  },
  {
    id: 'cars-thirties',
    since: 1926,
    until: 1955,
    build(a) {
      carSpots.filter((_, i) => i % 5 === 0).forEach(([x, z, r]) => car(a, 'thirties', a.pick([0x1c1c1e, 0x2a2420, 0x40302a, 0x26303a]), [x, 0.05, z], r));
    },
  },
  {
    id: 'cars-sixties',
    since: 1955,
    until: 1988,
    build(c) {
      carSpots
        .filter((_, i) => i % 3 !== 2)
        .forEach(([x, z, r]) => car(c, 'sixties', c.pick([0xd9d4c6, 0x8fa9b8, P.cream, 0xa33a34, 0x5d7a52, 0x9aa3a8, 0x34495e]), [x, 0.05, z], r));
    },
  },
  {
    id: 'cars-sixties-estates',
    since: 1968,
    until: 1988,
    build(c) {
      lateCarSpots
        .filter((_, i) => i % 3 !== 1)
        .forEach(([x, z, r]) => car(c, 'sixties', c.pick([0xd9d4c6, 0x8fa9b8, P.cream, 0xa33a34, 0x5d7a52, 0x9aa3a8, 0x34495e]), [x, 0.05, z], r));
    },
  },
  {
    id: 'cars-modern-estates',
    since: 1988,
    build(m) {
      lateCarSpots.forEach(([x, z, r]) => car(m, 'modern', m.pick([0xc9ced2, 0xf0efea, 0x30343a, 0x3f6f9c, 0xa33a34, 0x7b8086]), [x, 0.05, z], r));
    },
  },
  {
    id: 'cars-artisanat-sixties',
    since: ARTISANAT.since,
    until: 1988,
    build(c) {
      artisanatCarSpots.forEach(([x, z, r]) => car(c, 'sixties', c.pick([0xd9d4c6, P.cream, 0xa33a34, 0x9aa3a8]), [x, 0.05, z], r));
    },
  },
  {
    id: 'cars-artisanat-modern',
    since: 1988,
    build(m) {
      artisanatCarSpots.forEach(([x, z, r]) => car(m, 'modern', m.pick([0xc9ced2, 0xf0efea, 0x30343a, 0x7b8086]), [x, 0.05, z], r));
    },
  },
  {
    // the Grand'Place is closed to cars at the end of the century
    id: 'cars-modern',
    since: 1988,
    build(m) {
      carSpots
        .filter(([x, z]) => !(x > GRAND_PLACE.x0 && x < GRAND_PLACE.x1 && z > GRAND_PLACE.z0 && z < GRAND_PLACE.z1))
        .forEach(([x, z, r]) => car(m, 'modern', m.pick([0xc9ced2, 0xf0efea, 0x30343a, 0x3f6f9c, 0xa33a34, 0x7b8086]), [x, 0.05, z], r));
    },
  },
  // (the level crossings come last: a prop's place in this list seeds its builder)
  ...CROSSINGS.map(
    (c): SiteProp => ({
      id: `level-crossing-${c.id}-${c.form}`,
      since: c.since,
      until: c.until,
      build(b) {
        levelCrossing(b, c.x, c.w, c.form);
      },
    }),
  ),
];

/** No woods on the railway, as far out as the woods go, nor on the silo's siding. */
const lineClearings: { x: number; z: number; r: number }[] = [];
for (let x = -666; x <= 666; x += 9) lineClearings.push({ x, z: RAIL_Z, r: 7.5 });
for (let x = -292; x <= -168; x += 9) lineClearings.push({ x, z: 201, r: 7.5 });

export const site: Site = {
  centre: CENTRE,
  radius: 540,
  river: { z: riverZ, half: 12 },
  relief,
  roads,
  squares: [GRAND_PLACE, PARVIS, MARKET_PLACE, STATION_SQUARE, CLOSE, LIBRARY_COURT],
  trees: [
    { kind: 'round', share: 0.62 },
    { kind: 'poplar', share: 0.3 },
    { kind: 'conifer', share: 0.08 },
  ],
  clearings: [
    { x: CASTLE_HILL.x, z: CASTLE_HILL.z, r: 46 },
    { x: 0, z: RAIL_Z, r: 60 },
    { x: 96, z: -236, r: 34 },
    ...wallClearings,
    ...lineClearings,
  ],
  props: [...wallProps, ...props],
  detail: wallDetail,
  // the castle on its hill and the château in the plain, for their ditches and moats
  detailPatches: [
    { x0: -277, z0: -96, x1: -213, z1: -28 },
    { x0: -70, z0: -232, x1: -2, z1: -168 },
  ],
  turbines: { since: 2008, at: [[360, -330], [420, -270], [330, -400], [450, -340]] },
  view: { target: [4, 4, 4], distance: 255, azimuth: 0.6, polar: 0.98 },
};
