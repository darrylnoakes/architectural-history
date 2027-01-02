import type { Plot } from '@ah/kit';
import { flats1965, herulians267, mummius146, quake1858, quake1928, sgouros1210 } from './ends';
import { AVENUES, BRIDGES, CASTLE, CITADEL, E, HILL, N, QIBLA, S, SPRING, THEATRE, W, X, Z } from './town/plan';
import { E1, E2, FORUM_N, LANES_E, LANES_W, roads } from './town/roads';
import { LINEAGES, block, meet, sizeOf, stays, strips, type Block } from './town/sizes';
import { WALLED } from './town/wallground';

/*
 * The plan of the town: every building plot, and the years in which it is one. The frame of the plan is in
 * town/plan.ts, the streets are in town/roads.ts, the ground each building takes in town/sizes.ts.
 *
 * The town moves. To about 1100 BC it lies about the knoll in the east; then hamlets on the terrace grow into the city
 * of 700 to 146 BC and, after a hundred empty years, into the Roman colony; from 600 to 960 there is little but the
 * rock; the medieval town stands on the old forum, the Ottoman one loosely over the whole terrace; from 1858 there is
 * a new town of straight streets by the sea, and the old village keeps the east of the terrace.
 *
 * Set pieces come first, one plot each: `only` gives a plot nothing but the stages named. Then the houses in rows along
 * the lanes. A house site is a place and a stretch of years: `houses` cuts out of it the years in which a set piece, a
 * road or a town wall has the ground, and writes a plot for each stretch that is left.
 */
const HASH = (s: string) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  h ^= h >>> 13;
  h = Math.imul(h, 0x5bd1e995);
  return ((h ^ (h >>> 15)) >>> 0) % 9973;
};
/** A steady fraction 0..1 for an id and a purpose. */
const roll = (id: string, what: string) => HASH(`${what}:${id}`) / 9973;
/** A year between two, by the plot's own roll. */
const between = (id: string, what: string, a: number, c: number) => a + Math.floor(roll(id, what) * (c - a + 1));
const round = (v: number) => Math.round(v * 100) / 100;
/** A plot on which only the named stages stand. Its seed comes from its id, so a plot added anywhere changes no other. */
const only = (lineage: string, id: string, x: number, z: number, rotY: number, stages: string[], o: Partial<Plot> = {}): Plot => {
  const all = LINEAGES[lineage].stages.map((s) => s.def.id);
  for (const s of stages) if (!all.includes(s)) throw new Error(`${id}: no stage ${s}`);
  return { id, lineage, x: round(x), z: round(z), rotY, seed: HASH(id), skip: all.filter((s) => !stages.includes(s)), ...o };
};
const by = (e: { year: number; note?: string }) => ({ year: e.year, note: e.note! });

/** From the middle of a lane, and of a main street, to the fronts along it. */
const LANE = 3.1;
const STREET = 4.6;
const MAIN = 5.5;

// ================================================================== set pieces

const OLD_BRIDGE = { year: -1190, note: 'After the palaces fell nobody is known to have looked after the roads. That this bridge failed is supposed; its neighbours at Arkadiko still stand.' };
type P3 = [number, number, number];
const pieces: Plot[] = [
  // ---- about the knoll
  only('hall', 'great-house', 292, 125, E, ['house-of-tiles'], { ruinFor: 330, hero: true }),
  only('hall', 'palace', 440, 118, S, ['megaron-palace', 'narrow-megaron'], { until: -1040 }),
  only('citadel', 'knoll-citadel', CITADEL.x, CITADEL.z, W, ['first-citadel', 'great-citadel']),
  only('water', 'citadel-cistern', CITADEL.x + 0.6, CITADEL.z - 31.8, W, ['citadel-cistern']),
  only('temple', 'citadel-shrine', 469, 110, E, ['citadel-shrine']),
  only('mansion', 'merchant-house', 329.5, 142, W, ['oil-merchant-house'], { hero: true, ruinFor: 500 }),
  only('works', 'berbati-kiln', 363, 234, W, ['berbati-kiln'], { ruinFor: 400 }),
  only('tomb', 'grave-mound', 340, 18, N, ['grave-mound'], { until: -1190, hero: true }),
  only('tomb', 'chamber-tomb-1', 372, 18, N, ['chamber-tomb']),
  only('tomb', 'chamber-tomb-2', 398, 18, N, ['chamber-tomb'], { since: -1450, lag: 0.3 }),
  only('tomb', 'chamber-tomb-3', 424, 18, N, ['chamber-tomb'], { since: -1450, lag: 0.7 }),
  only('tomb', 'great-tholos', 458, 5, N, ['great-tholos'], { keep: 'great-tholos' }),
  // ---- the bridges
  only('bridge', 'main-bridge', X.south, Z.torrent, S, ['corbelled-bridge', 'roman-arch-bridge', 'pack-bridge', 'iron-bridge', 'concrete-bridge'], { keep: 'concrete-bridge', hero: true, struck: { ...OLD_BRIDGE, cleared: -1100 }, ruinFor: 500 }),
  only('bridge', 'country-bridge', 330, Z.torrent, S, ['corbelled-bridge'], { keep: 'corbelled-bridge' }),
  only('bridge', 'west-bridge', BRIDGES.west.x, BRIDGES.west.z, E, ['roman-arch-bridge', 'pack-bridge', 'iron-bridge', 'concrete-bridge'], { since: 120, lag: 0.25, keep: 'concrete-bridge', ruinFor: 300 }),
  only('bridge', 'viaduct', BRIDGES.motorway.x, BRIDGES.motorway.z, E, ['motorway-viaduct'], { since: 2014, lag: 0.667, keep: 'motorway-viaduct' }),
  only('bridge', 'coast-bridge', BRIDGES.coast.x, BRIDGES.coast.z, E, ['pack-bridge', 'iron-bridge', 'concrete-bridge'], { since: 1640, lag: 0.7, keep: 'concrete-bridge' }),
  // ---- the temple hill, the spring, the theatre
  only('temple', 'temple-hill', HILL.x, HILL.z, E, ['apsidal-temple', 'tiled-house-of-hera', 'doric-temple', 'temple-restored', 'temple-quarry', 'seven-columns'], { keep: 'seven-columns', hero: true }),
  only('water', 'great-spring', SPRING.x, SPRING.z, N, ['spring-caves', 'peirene-court', 'peirene-triconch', 'fountain-dig'], { since: -560, keep: 'fountain-dig', hero: true }),
  only('theatre', 'theatre', THEATRE.x, THEATRE.z, N, ['rock-theatre', 'great-theatre'], { hero: true, until: -138 }),
  only('theatre', 'roman-theatre', THEATRE.x, THEATRE.z, N, ['roman-theatre'], { since: 20, ruinFor: 164 }),
  only('theatre', 'odeion', THEATRE.x, 110, N, ['odeion'], { since: 95, ruinFor: 250 }),
  // ---- the agora and the forum
  only('market', 'agora-stalls', 38, 124, S, ['stalls-by-the-spring', 'forum-shops', 'workshop-lane'], { hero: true, ruinFor: 160 }),
  only('market', 'south-stoa', -5, 205.4, N, ['south-stoa'], { since: -300, ruinFor: 330 }),
  only('hall', 'council-hall', -108, 160, E, ['hypostyle-hall'], { since: -460, until: -40 }),
  only('temple', 'podium-temple', -111.2, 160, E, ['podium-temple'], { since: 20, ruinFor: 260 }),
  only('hall', 'forum-basilica', 92, 160, W, ['julian-basilica'], { since: 10, until: 410 }),
  only('gate', 'forum-arch', X.harbour, 122, N, ['forum-arch'], { since: 15, ruinFor: 204 }),
  only('mansion', 'domus-1', 62, 208, N, ['roman-domus'], { since: 70, ruinFor: 150 }),
  only('mansion', 'domus-2', 90, 208, N, ['roman-domus'], { lag: 0.1, since: 70, ruinFor: 120 }),
  only('bath', 'great-bath', 25.6, 57, W, ['great-bath'], { since: 200, ruinFor: 420 }),
  only('bath', 'late-bath', -62, 178, S, ['late-bath'], { since: 540, ruinFor: 200 }),
  only('inn', 'tavern', -125, 45, S, ['roman-tavern'], { since: 60, ruinFor: 120 }),
  only('works', 'lamp-works', 137, LANES_E[2] - LANE - 13, S, ['lamp-and-dye-works'], { since: 150, ruinFor: 150 }),
  only('mansion', 'peristyle-1', -162, 198.9 - LANE - 13, S, ['peristyle-house'], { since: -330, ruinFor: 100 }),
  only('mansion', 'peristyle-2', -186.4, 198.9 - LANE - 13, S, ['peristyle-house'], { since: -330, ruinFor: 100, lag: 0.1 }),
  // ---- the gates
  only('gate', 'harbour-gate', X.harbour, -55, N, ['gate-court', 'late-wall-gate', 'land-gate'], { since: -400, hero: true, ruinFor: 160 }),
  only('gate', 'west-gate', -284, 160, W, ['mud-brick-wall'], { until: -400 }),
  // ---- the potters, the tile works, the road of tombs
  only('works', 'potters', -273.2, 100, E, ['potters-quarter'], { since: -650, until: -500, hero: true }),
  only('works', 'tile-works', 180, -218, W, ['tile-works'], { since: -500, ruinFor: 120 }),
  only('tomb', 'cist-graves-1', 146, -18, N, ['cist-graves'], { since: -780, until: -380 }),
  only('tomb', 'cist-graves-2', 171, -18, N, ['cist-graves'], { since: -780, lag: 0.2, until: -380 }),
  only('tomb', 'coffins-1', -16.4, -95, E, ['sarcophagus-field'], { since: -560, ruinFor: 260 }),
  only('tomb', 'coffins-2', -16.4, -120, E, ['sarcophagus-field'], { since: -560, lag: 0.3, ruinFor: 260 }),
  ...[-92, -117, -142].map((z, i) => only('tomb', `painted-tomb-${i + 1}`, 16.4, z, W, ['painted-tomb'], { since: 60, lag: [0, 0.4, 0.8][i], ruinFor: [500, 150, 90][i] })),
  only('station', 'posting-station', 17.6, -178, W, ['posting-station'], { since: 125, ruinFor: 200 }),
  only('church', 'cemetery-church', -26, -154, W, ['cemetery-basilica', 'chapel-in-the-ruin'], { since: 500, until: 1000 }),
  only('water', 'aqueduct', 292, 222, S, ['aqueduct'], { since: 125, ruinFor: 700 }),
  // ---- the old harbours, the dragway, the great church on the shore
  only('harbour', 'ship-sheds', 30, -332.2, N, ['ship-sheds'], { since: -480, ruinFor: 140 }),
  only('harbour', 'old-harbour', -68, -332, N, ['roman-harbour', 'landing-stage', 'venetian-quay'], { since: 45, keep: 'venetian-quay', hero: true, ruinFor: 180 }),
  only('harbour', 'dragway', 484, -310, E, ['dragway'], { until: -100 }),
  only('church', 'martyr-basilica', -228, -307, W, ['martyr-basilica'], { since: 470, ruinFor: 330 }),
  // ---- the games and the sanctuary beyond the torrent
  only('bath', 'stadium', 232, 432, N, ['stadium'], { since: -320, until: -100 }),
  only('bath', 'palaestra', 286, 345, W, ['palaestra'], { since: -330, hero: true, ruinFor: 200 }),
  only('inn', 'guest-house', 284, 394, W, ['sanctuary-guest-house'], { since: -300, ruinFor: 300 }),
  // ---- the rock
  only('citadel', 'rock-citadel', CASTLE.x, CASTLE.z, W, ['acropolis-wall', 'rock-refuge', 'theme-castle', 'frankish-keep', 'three-gates', 'castle-monument'], { since: -480, keep: 'castle-monument', hero: true }),
  ...[-36, -11.5, 13, 37.5].map((x, i) => only('quarter', `rock-lane-${i + 1}`, x, 436, N, ['rock-lane'], { since: 1400, lag: [0, 0.12, 0.3, 0.55][i], ruinFor: 400, })),
  only('water', 'castle-fountain', -195, 345, N, ['hadji-fountain'], { since: 1515, keep: 'hadji-fountain' }),
  // ---- the medieval town on the old forum, and round about
  only('church', 'forum-church', -34, 160, W, ['cross-in-square'], { since: 1000, keep: 'cross-in-square', hero: true }),
  only('mansion', 'archon-house', 20, 172, S, ['archon-house'], { since: 1090, ruinFor: 170 }),
  only('bath', 'forum-bath', -5, 172, S, ['byzantine-bath'], { since: 1095, ruinFor: 180 }),
  only('works', 'glass-and-silk', 78, FORUM_N + 16, N, ['glass-and-silk-yard'], { since: 1080, ruinFor: 160 }),
  ...([[-64, 160, W], [-82.4, 160, E], [-64, 184.6, W], [-82.4, 184.6, E], [66, 188, S]] as [number, number, number][]).map(([x, z, t], i) => only('quarter', `lane-rooms-${i + 1}`, x, z, t, ['lane-rooms'], { since: 1050, lag: [0.02, 0.2, 0.35, 0.1, 0.5][i], ruinFor: [120, 60, 88, 70, 40][i] })),
  only('church', 'edge-church', 112, -21, W, ['cloisonne-church'], { since: 1130, keep: 'cloisonne-church' }),
  only('church', 'village-church', -352, 180, W, ['moerbeke-church'], { since: 1279, keep: 'moerbeke-church' }),
  only('monastery', 'monastery', 176, 500, W, ['founder-monastery', 'walled-monastery', 'closed-monastery'], { since: 1149, keep: 'closed-monastery', hero: true }),
  only('monastery', 'cloister', -318, -286, W, ['latin-cloister'], { since: 1230, ruinFor: 420 }),
  // ---- the Ottoman town
  only('mosque', 'town-mosque', 199, 142, QIBLA, ['garrison-mosque', 'domed-mosque', 'mosque-school'], { since: 1460, struck: { ...by(quake1858), cleared: 1896 }, hero: true }),
  only('mosque', 'edge-mosque', -190, 226, QIBLA, ['courtyard-mosque'], { since: 1760, keep: 'courtyard-mosque' }),
  only('bath', 'hammam', 146, 161.5 + 3 + 8, N, ['hammam'], { since: 1500, ruinFor: 42 }),
  only('market', 'bazaar', 144, 123 - 3 - 11, S, ['bazaar'], { since: 1620, ruinFor: 30 }),
  only('inn', 'khan', 206, 161.5 + 3 + 14, N, ['courtyard-khan'], { since: 1600, ruinFor: 38 }),
  only('hall', 'konak', 145, 200 + 3 + 20, N, ['konak-house'], { since: 1720, ruinFor: 36 }),
  only('mansion', 'terrace-house', 82, 41, S, ['bey-serai', 'neoclassical-mansion'], { since: 1740, struck: { ...by(quake1858), cleared: 1896 } }),
  only('church', 'lane-church', 134, 64, W, ['low-church'], { since: 1600 }),
  only('tomb', 'turbaned-stones', 272, -34, QIBLA, ['turbaned-stones'], { since: 1500, ruinFor: 80 }),
  only('hall', 'barracks', 172, -28.5, N, ['kapodistrias-barracks'], { since: 1829, keep: 'kapodistrias-barracks' }),
  only('school', 'mutual-school', 204, 200 + 3 + 13, N, ['mutual-school'], { since: 1830, struck: { ...by(quake1858), cleared: 1866 }, until: 1900 }),
  only('tomb', 'cemetery', -210, -208, W, ['marble-cemetery'], { since: 1840, keep: 'marble-cemetery' }),
  // ---- farms
  only('farm', 'tower-farm-1', -392, 60, S, ['tower-farm', 'press-in-the-tower'], { hero: true, ruinFor: 650, until: 1300 }),
  only('farm', 'tower-farm-2', 566, 190, S, ['tower-farm'], { lag: 0.4, ruinFor: 500 }),
  only('farm', 'tower-farm-3', 420, -168, S, ['tower-farm'], { lag: 0.7, ruinFor: 300 }),
  only('farm', 'tower-farm-4', -500, 400, S, ['tower-farm'], { lag: 0.9, ruinFor: 900 }),
  only('farm', 'villa-farm', -366, -64, S, ['villa-farm'], { since: 160, ruinFor: 400 }),
  ...([[-540, -174, 0.05], [600, 50, 0.3], [420, 400, 0.5], [-560, 262, 0.8]] as P3[]).map(([x, z, lag], i) =>
    only('farm', `long-house-farm-${i + 1}`, x, z, S, i === 0 ? ['long-house-farm', 'chiftlik'] : ['long-house-farm'], { since: 1150, lag: i === 0 ? 0 : lag, ruinFor: i === 0 ? 45 : 60 + i * 40 })),
  only('farm', 'chiftlik-2', 300, -126.8, S, ['chiftlik'], { since: 1720, lag: 0.25, ruinFor: 40 }),
  ...([[-300, -213, N], [-262, -213, N], [-110, -213, N], [528, -37, N], [580, -37, N], [-158, -213, N]] as P3[]).map(([x, z, t], i) => only('farm', `currant-farm-${i + 1}`, x, z, t, ['currant-farm'], { since: 1850, lag: [0, 0.2, 0.35, 0.5, 0.65, 0.8][i], ...(x === -300 ? { until: 2012 } : x > -200 && x < 0 ? { until: 1956 } : { keep: 'currant-farm' }) })),
  ...[-566, -531, -496, -461, -426].map((x, i) => only('farm', `orange-farm-${i + 1}`, x, -206, S, ['orange-farm'], { since: 1955, lag: [0.1, 0, 0.2, 0.4, 0.6][i], keep: 'orange-farm' })),
  // ---- the new town by the sea
  only('harbour', 'new-quay', X.station, -332, N, ['currant-quay', 'ferry-quay'], { since: 1862, keep: 'ferry-quay', ruinFor: 3 }),
  only('station', 'railway-station', X.station, -180, N, ['railway-station'], { since: 1885, keep: 'railway-station', hero: true }),
  only('church', 'cathedral', 201, -240.5, W, ['cathedral', 'concrete-cathedral'], { since: 1870, keep: 'concrete-cathedral' }),
  only('hall', 'town-hall', 147.5, -287.8, S, ['town-hall'], { since: 1885, keep: 'town-hall' }),
  only('hall', 'prefecture', 324.5, -288, S, ['prefecture'], { since: 1972, keep: 'prefecture' }),
  only('market', 'market-hall', 265.5, -240.5, S, ['market-hall'], { since: 1889, keep: 'market-hall' }),
  only('market', 'supermarket', -30, -194, N, ['supermarket'], { since: 1992, keep: 'supermarket' }),
  only('inn', 'square-hotel', 137, -199, N, ['kafeneio-hotel'], { since: 1887, ruinFor: 5 }),
  only('mansion', 'town-mansion-1', 76.5, -291, N, ['neoclassical-mansion'], { since: 1860, lag: 0.46, struck: { ...by(flats1965), cleared: 1966 } }),
  only('mansion', 'town-mansion-2', 100.6, -284, S, ['neoclassical-mansion'], { since: 1860, lag: 0.6, struck: { ...by(quake1928), cleared: 1932 } }),
  only('mansion', 'currant-villa', 18.6, -245.2, N, ['currant-villa'], { since: 1890, keep: 'currant-villa' }),
  only('school', 'town-school-1', 314.2, -245.5, N, ['syngros-school', 'interwar-school'], { since: 1905, struck: { ...by(quake1928), cleared: 1931 }, until: 1931 }),
  only('school', 'town-school-2', 314.2, -236, S, ['interwar-school'], { since: 1932, keep: 'interwar-school' }),
  only('school', 'frame-school', -30, -290, S, ['frame-school'], { since: 1976, keep: 'frame-school', hero: true }),
  only('works', 'currant-store', 222, -198, N, ['currant-store'], { since: 1870, ruinFor: 6 }),
  only('works', 'cannery', 395, -198, N, ['cannery'], { since: 1930, until: 1998 }),
  only('works', 'edge-works', -92, -222, N, ['edge-of-town-works'], { since: 1985, keep: 'edge-of-town-works' }),
  only('theatre', 'cinema', 32, -192, N, ['summer-cinema', 'culture-hall'], { since: 1936, keep: 'culture-hall' }),
  only('station', 'bus-station', 265.5, Z.coast - MAIN - 14, S, ['bus-station'], { since: 1958, keep: 'bus-station' }),
  only('bath', 'sports-hall', 383.5, -288, S, ['sports-hall'], { since: 1984, keep: 'sports-hall' }),
  only('station', 'suburban-station', 354, -124, N, ['suburban-station'], { since: 2005, keep: 'suburban-station' }),
  only('harbour', 'canal', 552, -324, S, ['canal'], { since: 1893, keep: 'canal' }),
  only('inn', 'shore-hotel', -505, -307, N, ['xenia-hotel'], { since: 1961, keep: 'xenia-hotel', hero: true }),
  ...[-300, -264, -228, -192, -156].map((x, i) => only('inn', `rooms-to-let-${i + 1}`, x, -316, N, ['rooms-to-let'], { since: 1979, lag: [0.7, 0, 0.5, 0.1, 0.4][i], keep: 'rooms-to-let' })),
];
// ================================================================== houses

/** The ground the set pieces, the roads and the town walls have, and when. */
interface Held {
  b: Block;
  from: number;
  to: number;
}
const held: Held[] = [
  { b: block(148.5, -240.5, 45, 34, 0), from: 1858, to: Infinity },
  ...pieces.flatMap((p) =>
    stays(p).map((s): Held => {
      const [w, d] = sizeOf(p.lineage, s.stage);
      return { b: block(p.x, p.z, w, d, p.rotY), from: s.from, to: s.to };
    })),
  ...WALLED,
];
// (the temple's ground is its own from first to last; the forum stays open; the middle of the old town is dug from 1896)
held.push({ b: block(HILL.x, HILL.z, 92, 62, 0), from: -810, to: Infinity }, { b: block(-4, 164, 152, 56, 0), from: -480, to: 640 });
held.push({ b: block(-30, 130, 290, 226, 0), from: 1896, to: Infinity });
for (const r of roads) {
  const half = r.kind === 'path' ? 1.4 : r.kind === 'main' ? ((r.since ?? -3000) < 1800 ? 3.4 : 5.2) : (r.since ?? -3000) < 1400 ? 2.6 : 4.3;
  for (const b of strips(r.pts, half)) held.push({ b, from: r.since ?? -Infinity, to: r.until ?? Infinity });
}
/** The years within a stretch in which a rectangle of ground is free. */
function open(b: Block, from: number, to: number): [number, number][] {
  let out: [number, number][] = [[from, to]];
  for (const h of held)
    if (h.from < to && h.to > from && meet(b, h.b, -0.35))
      out = out.flatMap(([a, c]): [number, number][] => {
        const l: [number, number][] = [];
        if (a < h.from) l.push([a, Math.min(c, h.from)]);
        if (c > h.to) l.push([Math.max(a, h.to), c]);
        return h.from >= c || h.to <= a ? [[a, c]] : l;
      });
  return out;
}
const homes: Plot[] = [];
/** Is a rectangle of ground free through all of these years? */
const whole = (x: number, z: number, rotY: number, from: number, to: number): boolean => {
  const [w, d] = LINEAGES.home.plotSize;
  return open(block(x, z, w - 0.3, d - 0.3, rotY), from, to).some(([a, c]) => a <= from && c >= to);
};
/** A plot of houses on a site, in the longest stretch of the years wanted in which its ground is free. */
function house(id: string, lineage: string, x: number, z: number, rotY: number, stages: string[], years: [number, number], least: number, o: Partial<Plot>): boolean {
  const [w, d] = sizeOf(lineage, stages[0]);
  const free = open(block(x, z, w - 0.3, d - 0.3, rotY), ...years).sort((a, c) => c[1] - c[0] - (a[1] - a[0]))[0];
  if (!free || free[1] - free[0] < least) return false;
  const p = only(lineage, id, x, z, rotY, stages, { since: Math.max(o.since ?? -9999, free[0]), ...Object.fromEntries(Object.entries(o).filter(([k]) => k !== 'since')) });
  if (free[1] < 2100) p.until = Math.min(p.until ?? Infinity, free[1]);
  if (p.struck && p.until !== undefined && p.struck.year >= p.until) delete p.struck;
  if (!stays(p).length) return false;
  homes.push(p);
  return true;
}
const seq = (from: number, step: number, n: number) => Array.from({ length: n }, (_, i) => round(from + i * step));

// ---- the terrace
interface Site2 {
  id: string;
  x: number;
  z: number;
  rotY: number;
}
const sites: Site2[] = [];
const put = (id: string, x: number, z: number, rotY: number) => void sites.push({ id, x, z, rotY });
/** The house sites on both sides of a lane that runs east and west. */
const rows = (id: string, xs: number[], lane: number, sides: ('n' | 's')[] = ['n', 's']) => {
  for (const s of sides) xs.forEach((x, i) => put(`${id}${s}-${i + 1}`, x, s === 'n' ? lane - LANE - 8 : lane + LANE + 8, s === 'n' ? S : N));
};
const EAST_X = [...seq(E1 + LANE + 6, 12.2, 4), ...seq(E2 + LANE + 6, 12.2, 4)];
LANES_E.forEach((z, i) => rows(`e${i + 1}`, EAST_X, z, i === 5 ? ['n'] : ['n', 's']));
rows('w0', seq(-157, -12.2, 8), 120);
rows('w1', seq(-157, -12.2, 8), 160.4, ['n', 's']);
rows('w2', seq(-157, -12.2, 8), LANES_W[0]);
rows('w3', seq(-157, -12.2, 8), LANES_W[1], ['n']);
for (const [i, z] of [40, 52.2, 64.4, 76.6, 88.8, 101, 113.2, 125.4, 176, 188.2, 200.4, 212.6, 224.8].entries()) put(`ww-${i + 1}`, X.west - LANE - 8, z, E);
rows('n', seq(-108, 12.2, 6), 57, ['n']);
rows('spring', seq(54, 12.2, 5), 84.5);
rows('fe', [79.5, 91.7, 103.9], FORUM_N, ['s']);
rows('stoa', [...seq(-134, 12.2, 7), -40, -27.8, 52, 64.2, 76.4, 88.6, 100.8], 238.5, ['n']);

/** The hamlets of 950 BC: where they lie, and how far they reach. */
const later1 = ['w3n-1', 'stoan-11'];
const HAMLETS: [number, number, number][] = [[190, 104, 30], [-200, 190, 30], [70, 84, 22]];
const RUIN_HOUSES = ['springn-1', 'springn-2', 'springn-3'];
const gone = (id: string, a: number, c: number) => between(id, 'dug', a, c);
/**
 * About a quarter of the sites have a house that can be opened and looked into; the others are filled by the plainer
 * houses of town/fabric.ts, which close the streets.
 */
const NAMED = new Set(['w3n-1', 'stoan-11', 'e4n-2', 'e3s-6', 'e2s-3', 'e5n-7', 'e4n-7', 'springn-1', 'springn-2', 'springn-3']);
const detailed = (id: string): boolean => NAMED.has(id) || roll(id, 'detailed') < 0.26;
for (const { id, x, z, rotY } of sites) {
  if (!detailed(id)) continue;
  const near = Math.min(...HAMLETS.map(([a, c, m]) => Math.hypot(x - a, z - c) / m));
  const south = rotY === S;
  // the ancient city: hamlets first, then the tyrants' city, the classical one, and the colony on its ruins
  const k = roll(id, 'city');
  const middle = Math.hypot(x - 10, (z - 120) * 1.2) < 160;
  const since = near < 1 && k < 0.6 ? -951 : k < (middle ? 0.62 : 0.45) ? -651 : k < 0.9 ? -481 : 19;
  const roman = roll(id, 'roman') < (middle ? 0.92 : 0.72);
  const stages = ['oval-house', 'small-court-house', ...(south ? ['court-and-porch-house'] : []), ...(roman ? ['colony-house'] : [])];
  const start = !south && since === -481 ? -651 : since;
  if (roll(id, 'empty') > 0.07 && (roman || start < 0))
    house(`${id}-a`, 'home', x, z, rotY, stages, [start, 700], 90, {
      since: start,
      lag: near < 1 && k < 0.6 ? roll(id, 'lag') * 0.6 : roll(id, 'lag') * 0.34,
      ruinFor: gone(id, 24, 110),
      ...(south ? {} : { struck: { ...by(mummius146), cleared: gone(id, -128, -60) } }),
      ...(south && roman && roll(id, 'herulians') < 0.16 ? { struck: { ...by(herulians267), rebuilt: between(id, 'again', 285, 330) } } : {}),
    });
  if (RUIN_HOUSES.includes(id)) house(`${id}-r`, 'home', x, z, rotY, ['ruin-house'], [640, 1000], 100, { since: 640, lag: [0.2, 0.4, 0][RUIN_HOUSES.indexOf(id)], ruinFor: gone(id, 60, 160) });
  // the medieval town, thick by the old forum and thinner away from it
  const far = Math.hypot(x - 40, z - 130);
  const m = roll(id, 'medieval');
  const first = homes.find((p) => p.id === `${id}-a`);
  // (on the ancient house's own plot where nothing else ever has that ground)
  if (m < 0.78 - far / 330 && first?.since !== undefined && !later1.includes(id) && whole(x, z, rotY, first.since, 1480)) {
    first.skip = first.skip?.filter((k) => k !== 'well-court-house');
    first.until = 1312 + gone(id, 30, 150);
    first.id = `${id}-m`;
  } else if (m < 0.78 - far / 330) house(`${id}-m`, 'home', x, z, rotY, ['well-court-house'], [1050, 1480], 100, { since: 1050, lag: m * 0.7, ruinFor: gone(id, 30, 150), ...(roll(id, 'sgouros') < 0.12 ? { struck: { ...by(sgouros1210), rebuilt: between(id, 'back', 1218, 1240) } } : {}) });
}
// ---- upper-room houses: two about 1340 at the edge of the old town under the rock, the others when the lower town grows again
const LATE: [string, number][] = [['w3n-1', 1340], ['stoan-11', 1352], ['e4n-2', 1515], ['e3s-6', 1540], ['e2s-3', 1565], ['e5n-7', 1590], ['e4n-7', 1600]];
const later = new Set<string>();
for (const [id, year] of LATE) {
  const s = sites.find((k) => k.id === id);
  if (!s) continue;
  later.add(id);
  const was = homes.findIndex((p) => p.id === `${id}-m`);
  if (was >= 0) homes[was].until = Math.min(homes[was].until ?? Infinity, year);
  house(`${id}-u`, 'home', s.x, s.z, s.rotY, ['upper-room-house', 'ottoman-yard-house'], [year, 1857], 120, { since: year, lag: (year - 1340) / 260.5, ruinFor: gone(id, 6, 30) });
}
// ---- the Ottoman town: groups of houses in their gardens, and the village that follows
const GROUPS: [number, number, number][] = [[170, 90, 62], [170, 176, 62], [-196, 196, 46], [80, 84, 34]];
for (const { id, x, z, rotY } of sites) {
  if (!detailed(id)) continue;
  const near = Math.min(...GROUPS.map(([a, c, m]) => Math.hypot(x - a, z - c) / m));
  // (where a medieval house stood on the same ground, one plot carries both; the same for the village house that follows)
  const yard = near < 1 && roll(id, 'yard') < 0.52 && !later.has(id);
  const before = homes.find((p) => p.id === `${id}-m`);
  const both = yard && before && whole(x, z, rotY, 1050, 1857);
  if (both) {
    before.skip = before.skip?.filter((k) => k !== 'ottoman-yard-house');
    before.until = Math.min(1857, 1822 + gone(id, 4, 32));
    before.lag = Math.min(before.lag ?? 0, 0.62);
    before.id = `${id}-o`;
  } else if (yard) house(`${id}-o`, 'home', x, z, rotY, ['ottoman-yard-house'], [1680, 1857], 60, { since: 1680, lag: roll(id, 'olag') ** 1.3, ruinFor: gone(id, 4, 32) });
  // the old village after 1858: some houses are rebuilt within a few years, others fill the gaps to 1912
  if (x < E1 || z < 66 || z > 214) continue;
  const v = roll(id, 'village');
  if (v > 0.66) continue;
  const lag = v < 0.3 ? 0.13 + v * 0.5 : 0.3 + v * 0.95;
  const fell = roll(id, '1928') < 0.3;
  const old = homes.find((p) => p.id === `${id}-o`);
  if (old && old.since === 1680 && !fell && whole(x, z, rotY, 1680, 2100)) {
    old.skip = old.skip?.filter((k) => k !== 'neoclassical-house');
    old.keep = 'neoclassical-house';
    old.lag = 0.15 + v * 0.8;
    delete old.until;
    continue;
  }
  house(`${id}-v`, 'home', x, z, rotY, fell ? ['neoclassical-house', 'earthquake-house'] : ['neoclassical-house'], [1858, 2100], 100, { since: 1858, lag, keep: fell ? 'earthquake-house' : 'neoclassical-house', ...(fell ? { struck: { ...by(quake1928), cleared: between(id, 'gone', 1929, 1931) } } : {}) });
}

// ---- about the knoll: the village of the great house, the long houses, the houses below the citadel
const spot = (id: string, l: [number, number, number, number?][], stages: string[], o: (id: string, i: number) => Partial<Plot>) =>
  l.forEach(([x, z, deg], i) => {
    const pid = `${id}-${i + 1}`;
    homes.push(only('home', pid, x, z, (deg * Math.PI) / 180, stages, o(pid, i)));
  });
spot('village', [[284, 100, 180], [298, 100, 180], [270, 101, 180], [284, 76, 0], [298, 76, 0], [270, 75, 0], [289, 149, 0], [303, 149, 0], [275, 148, 0], [284, 172, 180], [298.5, 172, 180], [270, 172.5, 180], [300, 59, 90], [285, 56, 180], [300, 44, 90], [285, 39, 0], [326, 88, -90], [326, 70, -90]],
  ['village-house'], (id, i) => ({ lag: i ? Math.round(roll(id, 'lag') * 70) / 100 : 0, ruinFor: between(id, 'dug', 14, 90), ...(i === 0 ? { hero: true } : {}) }));
spot('long-house', [[290, 74, 14], [270, 74, -16], [280, 173, 164], [298, 40, 100], [270, 104, 190], [328, 108, -80], [270, 150, 12], [326, 66, 270], [298, 173, 190]],
  ['long-house'], (id, i) => ({ since: -2000, lag: 0.03 + i * 0.09, until: between(id, 'gone', -1460, -1395) }));
spot('mycenaean', [[299, 101, 90], [299, 75, 90], [282, 100.6, 180], [282, 75.4, 0], [268.5, 100.6, 180], [268.5, 75.4, 0], [298, 122, 90], [298, 135, 90], [297, 148, 0], [283, 148, 0], [296, 172.4, 180], [282, 172.4, 180], [268.5, 172.4, 180], [327, 98, -90], [327, 76, -90], [327, 54, -90], [299, 48, 90], [269, 148, 0], [299, 60.6, 90], [327, 112, -90]],
  ['mycenaean-house'], (id) => ({ since: -1400, lag: roll(id, 'lag'), ruinFor: between(id, 'dug', 60, 260), ...(roll(id, 'fire') < 0.45 ? { struck: { year: -1190, note: 'The houses below the citadel burn when the palaces fall. Who set the fires is not known.', cleared: between(id, 'clear', -1170, -1100) } } : {}) }));
// ---- a village on the western plain, about its church
spot('west-village', [[-327, 145.6, 0], [-340, 145.2, 0], [-353, 144.8, 0], [-327, 173.6, 180], [-366, 144.4, 0]], ['well-court-house'], (id) => ({ since: 1050, lag: 0.3 + roll(id, 'lag') * 0.5, ruinFor: between(id, 'dug', 30, 90) }));

// ---- the new town by the sea
/** Half a side of a block, 24 m wide: two houses first or a plot of low rows, and flats in the end. */
const AV = [X.harbour, ...AVENUES];
interface Half {
  id: string;
  x: number;
  z: number;
  rotY: number;
}
const halves: Half[] = [];
AV.slice(0, -1).forEach((a, i) => {
  const mid = (a + AV[i + 1]) / 2;
  for (const [n, side] of [[1, -1], [2, 1]] as const) {
    const x = mid + side * 12.05;
    halves.push({ id: `sea-${i + 1}-${n}`, x, z: Z.quay + MAIN + 9, rotY: N }, { id: `coast-n-${i + 1}-${n}`, x, z: Z.coast - MAIN - 9, rotY: S }, { id: `coast-s-${i + 1}-${n}`, x, z: Z.coast + MAIN + 9, rotY: N }, { id: `inland-n-${i + 1}-${n}`, x, z: Z.inland - STREET - 9, rotY: S }, { id: `inland-s-${i + 1}-${n}`, x, z: Z.inland + STREET + 9, rotY: N });
  }
});
for (const [n, x] of [[1, -41.4], [2, -17.4]] as const) halves.push({ id: `west-s-${n}`, x, z: Z.coast + MAIN + 9, rotY: N }, { id: `west-n-${n}`, x, z: Z.inland - STREET - 9, rotY: S });
halves.forEach(({ id, x, z, rotY }) => {
  if (roll(id, 'detailed') > 0.26) return;
  const k = roll(id, 'kind');
  const edge = x > 354 || x < 0;
  const inlandSide = id.startsWith('inland');
  const flats = roll(id, 'flats?') < (edge ? 0.62 : 0.86);
  if (edge || (inlandSide && k < 0.5)) {
    // rows of the first years, or the refugees' houses of 1925, and flats or not
    const stages = [...(edge ? [] : ['suburb-houses']), ...(edge || k < 0.2 ? ['refugee-houses'] : []), ...(flats ? ['polykatoikia'] : [])];
    if (!stages.length) return;
    const first = edge ? 1925 : 1859;
    house(`${id}-q`, 'quarter', x, z, rotY, stages, [first, 2100], 30, { since: first, lag: 0.02 + roll(id, 'flats') * 0.9, ...(flats ? { keep: 'polykatoikia' } : stages.includes('refugee-houses') ? { keep: 'refugee-houses' } : {}) });
    return;
  }
  const pull = between(id, 'pull', 1964, 1996);
  const depth = z + (rotY === S ? 1 : -1);
  for (const s of [-1, 1]) {
    const hid = `${id}${s < 0 ? 'a' : 'b'}`;
    const fell = roll(hid, '1928') < 0.55;
    const late = roll(hid, 'late') < 0.18;
    const stages = late ? ['earthquake-house'] : fell ? ['neoclassical-house', 'earthquake-house'] : ['neoclassical-house'];
    house(hid, 'home', x + s * 6.05, depth, rotY, stages, [late ? 1929 : 1859, flats ? pull : 2100], 24, {
      since: late ? 1930 : 1859, lag: late ? roll(hid, 'lag') : 0.14 + roll(hid, 'lag') * 0.7,
      ...(flats ? {} : { keep: fell || late ? 'earthquake-house' : 'neoclassical-house' }),
      ...(fell && !late ? { struck: { ...by(quake1928), cleared: between(hid, 'gone', 1929, 1930) } } : {}),
    });
  }
  if (flats) house(`${id}-q`, 'quarter', x, z, rotY, ['polykatoikia'], [pull + 1, 2100], 20, { since: pull + 1, lag: Math.min(0.99, (pull + 1.4 - 1965) / 43), keep: 'polykatoikia' });
});

export const plots: Plot[] = [...pieces, ...homes];
