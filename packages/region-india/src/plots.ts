import type { Plot } from '@ah/kit';
import { durrani1757, rising1857 } from './ends';
import { BENDS, E, LANES, N, S, STATION, TOLL, W, X, Z } from './town/plan';

const HASH = (s: string) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return (h >>> 0) % 9973;
};
/** A plot. Its seed comes from its id, so a plot added anywhere in the list changes no other. */
const plot = (lineage: string, id: string, x: number, z: number, rotY: number, o: Partial<Plot> = {}): Plot => ({ id, lineage, x, z, rotY, seed: HASH(id), ...o });
const by = (e: { year: number; note?: string }) => ({ year: e.year, note: e.note! });

/** Every stage of a lineage but the ones named: for the plots where only those ever stand. */
const STAGES: Record<string, string[]> = {
  home: ['round-hut', 'ring-well-house', 'court-house-kushan', 'mud-house', 'lakhauri-house', 'carved-house', 'terrazzo-house', 'builder-floor'],
  basti: ['potters-lane', 'mill-lines', 'refugee-colony', 'board-flats', 'unauthorised-colony', 'gated-towers', 'pucca-row'],
  haveli: ['grandees-house', 'chiefs-house', 'dalan-house', 'mughal-haveli', 'jat-haveli', 'seth-haveli'],
  bungalow: ['thatched-bungalow', 'flat-roofed-bungalow', 'pwd-bungalow', 'deco-house', 'kothi', 'farmhouse'],
  temple: ['tree-shrine', 'apsidal-temple', 'cell-temple', 'nagara-temple', 'rajput-temple', 'red-temple', 'mansion-temple', 'birla-temple', 'marble-temple'],
  stupa: ['brick-mound', 'railed-stupa', 'kushan-monastery', 'gupta-monastery', 'grass-mound', 'vaishnava-hermitage', 'widows-ashram', 'world-ashram'],
  mosque: ['pillared-mosque', 'tughluq-mosque', 'lodi-tomb', 'akbari-mosque', 'friday-mosque', 'dargah', 'colony-mosque'],
  fort: ['kushan-citadel', 'chiefs-fort', 'qila', 'river-fort', 'mud-fort', 'cantonment', 'barracks'],
  gate: ['mud-rampart', 'sultanate-gate', 'mughal-gate', 'civic-gate', 'kotwali', 'police-station'],
  court: ['assembly-hall', 'dynastic-shrine', 'diwan', 'faujdars-hall', 'collectorate', 'district-courts', 'development-office', 'corporation-office'],
  bazaar: ['haat', 'kushan-shops', 'ganj', 'chowk', 'carved-bazaar', 'cinema', 'mall'],
  works: ['smiths-yard', 'sculptors-yard', 'lime-and-stone-yard', 'indigo-vats', 'gin-mill', 'industrial-estate', 'refinery'],
  bridge: ['ford-and-ferry', 'brick-landing', 'bridge-of-boats', 'iron-bridge', 'road-bridge', 'expressway-bridge'],
  tank: ['ring-wells', 'kushan-tank', 'temple-kund', 'stepwell', 'river-ghat', 'cenotaph-tank', 'waterworks'],
  school: ['madrasa', 'museum', 'college', 'national-school', 'inter-college', 'private-college'],
  sarai: ['road-rest-house', 'pilgrims-hall', 'imperial-sarai', 'dharamshala', 'dak-bungalow', 'tourist-bungalow', 'pilgrims-hotel'],
  station: ['post-house', 'tonga-stand', 'branch-station', 'junction-station', 'bus-stand', 'toll-plaza'],
  farm: ['herders-huts', 'farmstead', 'well-farm', 'canal-farm', 'tube-well-farm', 'edge-farm'],
};
/** A plot on which only the named stages stand. */
const only = (lineage: string, id: string, x: number, z: number, rotY: number, stages: string[], o: Partial<Plot> = {}): Plot => {
  const skip = STAGES[lineage].filter((s) => !stages.includes(s));
  for (const s of stages) if (!STAGES[lineage].includes(s)) throw new Error(`${id}: no stage ${s}`);
  return plot(lineage, id, x, z, rotY, { ...(skip.length ? { skip } : {}), ...o });
};

const STREET = 4.75; // from the middle of a lane to the fronts along it, with the pavement of 1858 allowed for
const MAIN = 5.55;
const HIGHWAY = 8;
const FOOTPATH = 1.7;

// ================================================================== set pieces

const pieces: Plot[] = [
  // ---- the river crossings, west to east
  only('bridge', 'old-landing', X.landing, 0, S, ['ford-and-ferry', 'brick-landing'], { until: 1600 }),
  only('bridge', 'boat-bridge', X.bazaar, 0, S, ['bridge-of-boats'], { since: 1570, until: 1900 }),
  only('bridge', 'iron-bridge', X.rail, 0, S, ['iron-bridge'], { since: 1884, hero: true, keep: 'iron-bridge' }),
  only('bridge', 'road-bridge', X.bridge, 0, S, ['road-bridge'], { since: 1962 }),
  only('bridge', 'expressway-bridge', X.express, 0, S, ['expressway-bridge'], { since: 2012 }),
  // ---- the first town: rampart, citadel, hall, shops, tank
  only('gate', 'rampart-gate', X.landing, -235, N, ['mud-rampart']),
  only('fort', 'citadel', -362, -166, S, ['kushan-citadel', 'chiefs-fort'], { until: 1330 }),
  only('court', 'assembly-hall', -249.5, -139.5, S, ['assembly-hall'], { until: 120 }),
  only('haveli', 'grandees-house', -333, -106.5, E, ['grandees-house', 'chiefs-house', 'dalan-house'], { until: 1600 }),
  only('tank', 'old-tank', -248, -189, S, ['ring-wells', 'kushan-tank'], { until: 1100 }),
  only('bazaar', 'market-tree', -286.5, -141, W, ['haat'], { until: 110 }),
  only('bazaar', 'old-shops-1', -286.5, -188, W, ['kushan-shops'], { until: 760 }),
  only('bazaar', 'old-shops-2', -286.5, -141, W, ['kushan-shops'], { lag: 0.35, until: 700 }),
  only('works', 'smiths-yard', -326.5, -106.5, E, ['smiths-yard'], { until: 60 }),
  // ---- outside the rampart
  plot('stupa', 'stupa', -360, -288, E, { keep: 'grass-mound', hero: true }),
  only('sarai', 'rest-house', -424, -301.5, N, ['road-rest-house', 'pilgrims-hall'], { until: 1120 }),
  only('works', 'sculptors-yard', -330, -355.5, S, ['sculptors-yard']),
  only('temple', 'temple-old', -267, -303, E, ['tree-shrine', 'apsidal-temple', 'cell-temple', 'nagara-temple', 'rajput-temple'], { until: 1720 }),
  only('temple', 'temple-second', -267, -271.5, E, ['cell-temple', 'nagara-temple'], { since: 450, lag: 0.2, until: 1290 }),
  only('tank', 'kund', -212, -287, W, ['temple-kund'], { keep: 'temple-kund' }),
  only('court', 'dynastic-shrine', -400, 148, E, ['dynastic-shrine'], { until: 1000 }),
  // ---- the garrison town
  only('mosque', 'pillared-mosque', -76, -192, E, ['pillared-mosque'], { keep: 'pillared-mosque' }),
  only('fort', 'river-fort', -130, -55.5, S, ['qila', 'river-fort'], { since: 1240, keep: 'river-fort', hero: true }),
  only('bazaar', 'ganj', 41.3, -238, W, ['ganj', 'chowk', 'carved-bazaar'], { since: 1310, keep: 'carved-bazaar' }),
  only('school', 'madrasa', -76, -264.8, S, ['madrasa'], { until: 1880 }),
  only('mosque', 'lodi-tomb', -120, -363, S, ['lodi-tomb'], { since: 1505, keep: 'lodi-tomb' }),
  only('tank', 'stepwell', -60, -360.5, S, ['stepwell'], { since: 1505, keep: 'stepwell' }),
  only('court', 'governors-court', -140, -302, N, ['diwan', 'faujdars-hall'], { until: 1868 }),
  only('works', 'lime-yard', -240, -355.5, S, ['lime-and-stone-yard'], { until: 1890 }),
  only('gate', 'bazaar-gate', X.bazaar, -304, N, ['sultanate-gate', 'mughal-gate', 'civic-gate'], { hero: true, keep: 'civic-gate' }),
  // ---- the second town
  only('mosque', 'akbari-mosque', 25, -363, E, ['tughluq-mosque', 'akbari-mosque'], { since: 1340, keep: 'akbari-mosque' }),
  only('mosque', 'friday-mosque', -14.5, -205, E, ['friday-mosque'], { since: 1661, hero: true }),
  only('mosque', 'dargah', -145, -125, S, ['dargah'], { since: 1760, keep: 'dargah' }),
  only('temple', 'red-temple', -61.5, -71.5, E, ['red-temple'], { since: 1590, hero: true }),
  only('temple', 'mansion-temple', -5.8, -130, E, ['mansion-temple'], { since: 1814 }),
  only('stupa', 'hermitage-1', -240, -90.8, S, ['vaishnava-hermitage', 'widows-ashram'], { since: 1560 }),
  only('stupa', 'hermitage-2', -279, -90.8, S, ['vaishnava-hermitage'], { since: 1561, lag: 0.3, until: 1978 }),
  only('tank', 'river-ghat', -20, -28.5, S, ['river-ghat'], { since: 1610, hero: true }),
  only('sarai', 'imperial-sarai', 105, -383.2, S, ['imperial-sarai'], { since: 1575, hero: true }),
  only('station', 'post-house', 179, -353.2, S, ['post-house', 'tonga-stand'], { since: 1545, until: 1956 }),
  only('works', 'indigo-vats', 300, -400, S, ['indigo-vats'], { until: 1925 }),
  only('bazaar', 'chowk-west', 2.5, -270, E, ['chowk', 'carved-bazaar'], { since: 1600, lag: 0.2, hero: true }),
  // (burnt in 1757 and built again as it had been, fifteen years on)
  only('bazaar', 'chowk-east-old', 41.3, -190, W, ['chowk'], { since: 1600, lag: 0.1, struck: by(durrani1757), until: 1772 }),
  only('bazaar', 'chowk-east', 41.3, -190, W, ['chowk', 'carved-bazaar'], { since: 1772, lag: 0.955 }),
  only('bazaar', 'bazaar-3', 41.3, -142, W, ['carved-bazaar'], { since: 1815, lag: 0.6 }),
  only('bazaar', 'bazaar-4', 41.3, -94, W, ['carved-bazaar'], { since: 1815, lag: 0.15 }),
  only('haveli', 'haveli-highway', -32, -298, N, ['mughal-haveli', 'jat-haveli', 'seth-haveli'].slice(0, 2), { since: 1600, lag: 0.3, until: 1935 }),
  only('haveli', 'haveli-lane', 114, -291.8, S, ['mughal-haveli', 'jat-haveli'], { since: 1600, lag: 0.7, hero: true, until: 1972 }),
  only('haveli', 'seth-haveli', 76, -294.8, S, ['seth-haveli'], { since: 1845, keep: 'seth-haveli' }),
  only('basti', 'potters-lane', 183, -190, N, ['potters-lane', 'pucca-row'], { hero: true }),
  only('basti', 'leather-lane', 183, -94.5, N, ['potters-lane'], { lag: 0.3 }),
  // ---- the Jat rajas
  only('fort', 'mud-fort', -527, -290, N, ['mud-fort'], { since: 1760 }),
  only('tank', 'cenotaph-tank', -417, -395, E, ['cenotaph-tank'], { since: 1768, keep: 'cenotaph-tank' }),
  // ---- the civil station
  only('fort', 'cantonment', 558.5, -130, W, ['cantonment', 'barracks'], { since: 1808, keep: 'barracks' }),
  only('court', 'collectorate', 292, -228.5, S, ['collectorate'], { since: 1832, until: 1868, struck: by(rising1857) }),
  only('court', 'district-courts', 290.8, -296.5, N, ['district-courts'], { since: 1861, hero: true }),
  only('court', 'development-office', 324, -226, S, ['development-office'], { since: 1964 }),
  only('court', 'corporation-office', -250, -359, S, ['corporation-office'], { since: 2018 }),
  only('school', 'museum', 275, -219.8, S, ['museum'], { since: 1874, hero: true, keep: 'museum' }),
  only('school', 'college', 425, -300.5, N, ['college'], { since: 1896 }),
  only('sarai', 'dak-bungalow', 347, -300, N, ['dak-bungalow'], { since: 1872 }),
  only('sarai', 'dharamshala-1', 0.2, -64, E, ['dharamshala'], { since: 1850 }),
  only('sarai', 'dharamshala-2', 0.2, -89, E, ['dharamshala'], { since: 1850, lag: 0.3 }),
  only('sarai', 'dharamshala-3', 163, -420.8, N, ['dharamshala'], { since: 1860, lag: 1, until: 1962 }),
  // ---- the railway age
  only('station', 'station', STATION.x, STATION.z, S, ['branch-station', 'junction-station'], { since: 1875, hero: true }),
  only('works', 'gin-mill', -60, -449.5, S, ['gin-mill'], { since: 1886, hero: true }),
  ...[-140, -110, -80, -50].map((x, i) => only('basti', `mill-lines-${i + 1}`, x, -403, N, ['mill-lines'], { since: 1885, lag: i * 0.12, ...(i % 2 ? { until: 1994 } : {}) })),
  only('gate', 'kotwali', 151, -308.4, N, ['kotwali'], { since: 1905 }),
  only('school', 'national-school', 145.5, -45.2, N, ['national-school'], { since: 1909 }),
  only('tank', 'waterworks', 183.6, -51.5, N, ['waterworks'], { since: 1916 }),
  only('bazaar', 'cinema', -20, -358.5, S, ['cinema'], { since: 1938 }),
  only('temple', 'birla-temple', -140, -200, E, ['birla-temple'], { since: 1946 }),
  // ---- after 1947
  ...[-284, -237, -190].map((x, i) => only('basti', `refugee-colony-${i + 1}`, x, -398, N, ['refugee-colony'], { since: 1949, lag: i * 0.05 })),
  ...[-246, -190, -128].map((x, i) => only('basti', `board-flats-${i + 1}`, x, -445, S, ['board-flats'], { since: 1970, lag: [0.5, 0.2, 0, 0.35][i] })),
  only('station', 'bus-stand', -191, -358.5, S, ['bus-stand'], { since: 1956 }),
  only('gate', 'police-station', -295, -353.5, S, ['police-station'], { since: 1964 }),
  only('sarai', 'tourist-bungalow', -335.5, -355.5, S, ['tourist-bungalow'], { since: 1974 }),
  only('school', 'inter-college', 268, -362, S, ['inter-college'], { since: 1962 }),
  only('works', 'estate-1', 420, -533.8, S, ['industrial-estate'], { since: 1968, lag: 0 }),
  only('works', 'refinery', 592, -561.5, S, ['refinery'], { since: 1982 }),
  only('stupa', 'world-ashram', -140, -290, N, ['world-ashram'], { since: 1975 }),
  // ---- after 1991
  ...([[33, -558.2, S], [2, -558.2, S], [-29, -558.2, S], [-60, -558.2, S], [2, -521.8, N], [-29, -521.8, N]] as const).map(([x, z, r], i) =>
    only('basti', `new-colony-${i + 1}`, x, z, r, ['unauthorised-colony'], { since: 1995, lag: ((i * 7) % 9) / 10 }),
  ),
  only('mosque', 'colony-mosque', -62, -522.5, E, ['colony-mosque'], { since: 1994, lag: 0.25 }),
  only('basti', 'towers-1', 508, -365, S, ['gated-towers'], { since: 2014 }),
  only('basti', 'towers-2', 576, -365, S, ['gated-towers'], { since: 2014, lag: 0.4 }),
  only('bazaar', 'mall', 339, -368, S, ['mall'], { since: 2015 }),
  only('school', 'private-college', 430, -367, S, ['private-college'], { since: 2008 }),
  only('temple', 'marble-temple', 317, 203, E, ['marble-temple'], { since: 2012 }),
  only('sarai', 'pilgrims-hotel', 403.5, 130, W, ['pilgrims-hotel'], { since: 2014 }),
  only('station', 'toll-plaza', TOLL, Z.express, E, ['toll-plaza'], { since: 2012 }),
];

// ================================================================== the civil lines

const NORTH = Z.mall + MAIN + 0.3 + 36; // compounds south of the Mall, facing north
const RIVER = Z.civil + STREET + 0.3 + 36; // compounds between the company road and the river, facing north
const SOUTH = Z.mall - MAIN - 0.3 - 36; // compounds north of the Mall
const civil: Plot[] = [
  only('bungalow', 'bungalow-1', 286.5, NORTH, N, ['thatched-bungalow', 'pwd-bungalow'], { lag: 0.1, keep: 'pwd-bungalow', hero: true }),
  only('bungalow', 'bungalow-2', 345.5, NORTH, N, ['thatched-bungalow', 'pwd-bungalow'], { lag: 0.3, keep: 'pwd-bungalow', struck: by(rising1857) }),
  only('bungalow', 'bungalow-3', 418.5, NORTH, N, ['flat-roofed-bungalow'], { since: 1840, lag: 0.2 }),
  only('bungalow', 'bungalow-4', 477, NORTH, N, ['thatched-bungalow', 'pwd-bungalow', 'deco-house'], { lag: 0.2, struck: by(rising1857) }),
  only('bungalow', 'bungalow-5', 286.5, RIVER, N, ['thatched-bungalow', 'pwd-bungalow', 'kothi'], { lag: 0.5 }),
  only('bungalow', 'bungalow-6', 345.5, RIVER, N, ['flat-roofed-bungalow', 'deco-house'], { since: 1841, lag: 0.6 }),
  only('bungalow', 'bungalow-7', 418.5, RIVER, N, ['thatched-bungalow', 'pwd-bungalow', 'deco-house'], { lag: 0.75 }),
  only('bungalow', 'bungalow-8', 477, RIVER, N, ['pwd-bungalow'], { since: 1880, lag: 0.85 }),
  only('bungalow', 'bungalow-9', 418.5, SOUTH + 0.8, S, ['thatched-bungalow', 'pwd-bungalow', 'kothi'], { lag: 0.9 }),
  only('bungalow', 'farmhouse', -560, -384, S, ['farmhouse'], { since: 2014 }),
];

// ================================================================== houses

/** A spread of lags, so that neighbours do not rebuild in the same year. */
const LAGS = [0.15, 0.55, 0.3, 0.8, 0.05, 0.45, 0.7, 0.25, 0.9, 0.4, 0.6, 0.1, 0.35, 0.75, 0.5, 0.2, 0.65, 0.85];

/** Plots in a line along a lane: `side` 1 is south or west of it. They face the lane. */
function row(id: string, a: [number, number], b: [number, number], side: 1 | -1, o: { w?: number; d?: number; set?: number; n?: number; gap?: number }, make: (id: string, x: number, z: number, rotY: number, i: number) => Plot[]): Plot[] {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [ux, uz] = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
  const [nx, nz] = [-uz * side, ux * side];
  const n = o.n ?? Math.floor(L / (o.w ?? 9.02));
  const w = Math.min(L / n, (o.w ?? 9.02) + 0.4);
  const off = (o.set ?? STREET) + (o.d ?? 18) / 2;
  const out: Plot[] = [];
  const pad = (L - n * w) / 2;
  for (let i = 0; i < n; i++) {
    const u = pad + w * (i + 0.5);
    out.push(...make(`${id}-${i + 1}`, a[0] + ux * u + nx * off, a[1] + uz * u + nz * off, Math.atan2(-nx, -nz), i));
  }
  return out;
}
const at = (x: number) => {
  for (let i = 0; i + 1 < BENDS.length; i++) {
    const [a, p] = BENDS[i];
    const [b, q] = BENDS[i + 1];
    if (x >= a && x <= b) return p + ((q - p) * (x - a)) / (b - a);
  }
  return 0;
};

// ---- the first town: huts at the landing first, brick streets later, thinning out from the fourth century
const first = (since: number, ends: (number | undefined)[]) => (id: string, x: number, z: number, rotY: number, i: number): Plot[] => {
  const k = HASH(id);
  const until = ends[i % ends.length];
  const o: Partial<Plot> = { lag: LAGS[k % LAGS.length], skip: ['terrazzo-house'] };
  if (since > -600) o.since = since + ((k * 13) % 90);
  if (until !== undefined) o.until = until + ((k * 7) % 40);
  else o.skip = ['terrazzo-house', ...(k % 2 ? ['builder-floor'] : [])];
  return [plot('home', id, x, z, rotY, o)];
};
const firstTown: Plot[] = [
  ...row('old-w2s', [-411, -80], [-363, -80], 1, { set: FOOTPATH }, first(-560, [430, 1180, 620, 900, 1300])),
  ...row('old-e3s', [-267, -71], [-222, -71], 1, { set: FOOTPATH, d: 18 }, first(-600, [1500, 1720, 980, 1420, 1640])),
  ...row('old-w2n', [-411, -80], [-359, -80], -1, { set: FOOTPATH }, first(-600, [560, 1100, 1390, 700, 960])),
  ...row('old-w1s', [-402, -133], [-359, -133], 1, { set: FOOTPATH }, first(-240, [380, 520, 340, 650])),
  ...row('old-w', [-305, -196], [-305, -139], 1, { set: 2.8 }, first(-200, [420, 700, 360, 560, 460, 380])),
  ...row('old-e3n', [-300, -71], [-222, -71], -1, { set: FOOTPATH }, first(-600, [1080, 860, 1400, 1240, 780, 1460, 1000, 640])),
  ...row('old-e2s', [-300, -117], [-222, -117], 1, { set: FOOTPATH }, first(-200, [350, 520, 330, 680, 390, 450, 600, 345])),
  ...row('old-e2n', [-267, -117], [-222, -117], -1, { set: FOOTPATH }, (id, x, z, r, i) => [only('home', id, x, z, r, ['court-house-kushan'], { since: 121, lag: 0.12 + i * 0.13, until: [400, 360, 560, 380, 480][i] })]),
  ...row('old-road', [-184, -330], [-110, -330], 1, { set: 7 }, first(-60, [360, 640, 410, 1180, 520, 350, 900, 460])),
];

// ---- the second town
/** Which of the three brick houses a site takes, by its place: the old fronts that stay, the plain houses and the tall ones. */
type Kind = 'carved' | 'lakhauri' | 'tall' | 'tallOld';
const KINDS: Kind[] = ['tall', 'carved', 'tallOld', 'lakhauri', 'tall', 'tallOld', 'tall', 'carved', 'tall', 'tallOld', 'lakhauri', 'tall'];
/**
 * The qasba of the sultans east of the bazaar street: the sites with a mud house before their row begins, and
 * from when. Nearest the mosque and the market first; the sites left out stay gardens and yards till later.
 */
const QASBA: Record<string, number> = {
  'l3na-1': 1262, 'l3sa-1': 1275, 'l3nb-1': 1290, 'l3sb-1': 1318, 'l3na-2': 1330, 'l3sb-2': 1385, 'l3nb-2': 1415, 'l3sb-3': 1450, 'l3nb-4': 1478, 'l3sc-1': 1490,
  'l2sa-1': 1325, 'l2na-1': 1345, 'l2sb-2': 1360, 'l2nb-1': 1370, 'l2sa-2': 1398, 'l2nb-2': 1440, 'l2sb-3': 1462, 'l2nb-4': 1532,
  'l4na-1': 1352, 'l4sa-1': 1366, 'l4nb-2': 1390, 'l4sb-1': 1410, 'l4na-2': 1432, 'l4sb-3': 1475,
  'l1sa-1': 1402, 'l1sb-2': 1437, 'l1sa-2': 1456,
  'l5na-1': 1428, 'l5sa-1': 1446, 'l5nb-1': 1470, 'l5sa-2': 1498,
};
/** A house of mud on the site from `since` (or its year in `QASBA`) until the brick one that follows it. */
const second = (since: number, o: { struck?: boolean; until?: number } = {}) => (id: string, x: number, z: number, rotY: number, i: number): Plot[] => {
  const k = HASH(id);
  const struck = !!o.struck && i % 4 === 1;
  // (a house struck in 1757 stood before then, and is rebuilt early in the next century)
  const lag = struck ? 0.1 + (k % 20) / 100 : LAGS[(k + i) % LAGS.length];
  const kind = id === 'l2sb-4' ? 'carved' : struck ? (k % 2 ? 'carved' : 'tall') : KINDS[(i + (HASH(id.slice(0, -2)) % 12)) % KINDS.length];
  const start = 1640 + Math.round(lag * 150);
  const brick = Math.max(since, start);
  const out: Plot[] = [];
  const early = QASBA[id];
  const mud = early ?? since + ((k * 11) % 60);
  // (a house of the qasba stands until the year its brick successor is built, 1640 + 180 lag; the others come down a little before)
  if (mud < brick - 15) out.push(only('home', `${id}m`, x, z, rotY, ['mud-house'], { since: mud, lag: (mud - 649.5) / 950, until: early ? 1640 + Math.round(lag * 180) : brick }));
  const h: Partial<Plot> = { since: 1640, lag };
  const stages = kind === 'carved' ? ['lakhauri-house', 'carved-house'] : kind === 'lakhauri' ? ['lakhauri-house'] : kind === 'tall' ? ['lakhauri-house', 'carved-house', 'builder-floor'] : ['lakhauri-house', 'builder-floor'];
  if (since > 1640) h.since = start;
  if (o.until) h.until = o.until;
  if (struck && start < 1750) {
    // burnt in 1757 and built up again in brick within a generation, under the Jats and then Sindhia: the
    // house that burnt is a plot of its own, and the new one takes to the carved front late
    const again = 1764 + (k % 28);
    out.push(only('home', `${id}o`, x, z, rotY, ['lakhauri-house'], { ...h, struck: by(durrani1757), until: again }));
    h.since = again;
    h.lag = (again - 1640) / 180;
  }
  if (id === 'l2sb-4') { h.hero = true; h.keep = 'carved-house'; }
  out.push(only('home', id, x, z, rotY, stages, h));
  return out;
};
/** The same row as `second` until the houses come down, and wider concrete houses with a car's width beside them after. */
const rebuilt = (since: number, year: number) => ({ old: second(since, { until: year, struck: true }), year });
const modern = (year: number) => (id: string, x: number, z: number, rotY: number, i: number): Plot[] => [
  only('home', id, x, z, rotY, i % 3 === 2 ? ['terrazzo-house', 'builder-floor'] : ['terrazzo-house'], { since: year, lag: Math.min(0.9, (year + ((i * 5) % 11) - 1962) / 48) }),
];

const secondTown: Plot[] = [];
const SINCE = [1700, 1640, 1560, 1560, 1600];
LANES.forEach((lz, li) => {
  for (const side of [-1, 1] as const) {
    const id = `l${li + 1}${side < 0 ? 'n' : 's'}`;
    const p = (x: number): [number, number] => [x, lz + at(x)];
    const make = second(SINCE[li], { struck: true });
    // the west stretch, behind the bazaar
    if (!(li === 0 && side < 0)) secondTown.push(...row(`${id}a`, p(56.4), p(75.2), side, {}, make));
    // the middle, up to the footpath (the lane bends at x 76, so the south side starts further on)
    const [m0, m1] = side > 0 ? [78.7, 114.8] : [76.1, 112.3];
    if (!(li === 0 && side < 0)) {
      if (side > 0 ? li === 0 || li === 3 : li === 2) {
        const m = rebuilt(SINCE[li], 1963 + li * 4);
        secondTown.push(...row(`${id}b`, p(m0), p(m1), side, {}, m.old), ...row(`${id}bx`, p(m0), p(m1), side, { w: 12.4, d: 20 }, modern(m.year)));
      } else secondTown.push(...row(`${id}b`, p(m0), p(m1), side, {}, make));
      if (!(li === 4 && side > 0)) secondTown.push(...row(`${id}c`, p(118.5), p(131.5), side, { n: 1 }, make));
    }
    // the east stretch, to the potters and the bank road
    if (li === 4 && side > 0) continue;
    const potters = (li === 2 && side < 0) || (li === 1 && side > 0) || (li === 4 && side < 0) || (li === 3 && side > 0);
    const east = potters ? 167 : 198;
    if ((li * 2 + (side > 0 ? 1 : 0)) % 4 === 1) {
      const m = rebuilt(SINCE[li] + 40, 1966 + li * 3);
      secondTown.push(...row(`${id}d`, p(133), p(east), side, {}, m.old), ...row(`${id}dx`, p(133), p(east), side, { w: 12.6, d: 20 }, modern(m.year)));
    } else secondTown.push(...row(`${id}d`, p(133), p(east), side, {}, second(SINCE[li] + 40)));
  }
});
secondTown.push(
  // west of the bazaar: the garrison town's lanes and what follows them
  ...row('weavers-n', [-99, -131], [-38, -131], -1, {}, second(1212, { struck: true })),
  ...row('weavers-s', [-99, -131], [-38, -131], 1, { d: 18 }, second(1235)),
  ...row('fort-lane-n', [-105, -147], [-105, -175.5], -1, {}, second(1255)),
  ...row('fort-lane-s', [-105, -226], [-105, -254.5], -1, {}, second(1300)),
  ...row('madrasa-n', [-49, -240], [-13, -240], -1, { n: 3 }, second(1250)),
  ...row('road-n', [-99, -330], [-54, -330], 1, { set: HIGHWAY }, second(1620)),
  ...row('road-e', [170, -330], [198, -330], 1, { set: HIGHWAY }, second(1720)),
  ...row('station-row', [-28, -420], [48, -420], -1, { w: 12.6, d: 20 }, modern(1964)),
  // what stood on the bazaar street before its later buildings
  ...row('mansion-ground', [22, -144], [22, -116], 1, { set: MAIN }, second(1325, { until: 1806 })),
  ...row('ghat-ground', [22, -99], [22, -54], 1, { set: MAIN }, second(1340, { until: 1846, struck: true })),
  ...row('hermit-ground', [X.temple, -52], [X.temple, -99], 1, {}, second(1620, { until: 1846 })),
  ...row('mosque-ground', [22, -232], [22, -178], 1, { set: MAIN }, (id, x, z, r, i) => [only('home', id, x, z, r, ['mud-house'], { since: 1312 + i * 24, lag: (1312.5 + i * 24 - 650) / 950, until: 1655 })]),
  ...row('bazaar-3-ground', [22, -156], [22, -129], -1, { set: MAIN }, second(1345, { until: 1812, struck: true })),
  ...row('bazaar-4-ground', [22, -109], [22, -82], -1, { set: MAIN }, second(1400, { until: 1812 })),
);
const colony: Plot[] = [
  // (between the third and the fourth a lane goes in to the colony behind)
  ...row('tank-lane-e', [X.tankLane, -582], [X.tankLane, -492], -1, { w: 12.3, d: 20 }, (id, x, z, a, i) => modern(1968)(id, x, z + (i < 3 ? -1.5 : 8.5), a, i)),
  ...row('tank-lane-w', [X.tankLane, -582], [X.tankLane, -540], 1, { w: 12.3, d: 20 }, modern(1979)),
];

// (their years are those in which the ground cover in town/mound.ts changes)
/** Houses on the first town's mound, which the town climbs from the 1960s: along the old path by the hermitages and a new one across the top. */
const onMound = (years: (number | null)[]) => (id: string, x: number, z: number, rotY: number, i: number): Plot[] => {
  const year = years[i];
  return year === null ? [] : [only('home', id, x, z, rotY, i === 3 ? ['terrazzo-house', 'builder-floor'] : ['terrazzo-house'], { since: year, lag: (year - 1962) / 48 })];
};
const moundHouses: Plot[] = [
  ...row('mound-n', [-300, -165], [-226, -165], -1, { w: 12.4, d: 20, set: FOOTPATH, n: 5 }, onMound([1964, 1986, null, 1971, 1995])),
  ...row('mound-s', [-300, -71], [-250, -71], 1, { w: 12.4, d: 20, set: FOOTPATH, n: 4 }, onMound([1971, null, 1978, null])),
  only('basti', 'mound-colony', -319.9, -189, E, ['unauthorised-colony'], { since: 1995 }),
];

// ================================================================== the villages

const farm = (id: string, x: number, z: number, rotY: number, o: Partial<Plot> = {}): Plot => plot('farm', id, x, z, rotY, { lag: (HASH(id) % 90) / 100, ...o });
const NN = Z.canalLane - 18.9; // north side of the canal lane, backs to the canal
const NS = Z.canalLane + 18.9;
const SN = Z.south - 18.9;
const SS = Z.south + 18.9;
const late = (since: number) => ({ since });
const farms: Plot[] = [
  farm('farm-n1', -470, NN, S, { lag: 0.1 }), farm('farm-n2', -432, NN, S, late(110)), farm('farm-n3', -450, NS, N, late(700)), farm('farm-n4', -300, NN, S, { lag: 0.3 }), farm('farm-n5', -262, NN, S, late(300)), farm('farm-n6', -282, NS, N, { ...late(1310), until: 1984 }),
  farm('farm-n7', -76, NN, S, late(130)), farm('farm-n8', -38, NN, S, { ...late(900), until: 1990 }), farm('farm-n9', -58, NS, N, { ...late(1350), until: 1993 }), farm('farm-n10', 110, NN, S, late(200)), farm('farm-n11', 148, NN, S, { ...late(1320), until: 2011 }), farm('farm-n12', 130, NS, N, { ...late(1500), until: 1996 }), farm('farm-n13', 280, NN, S, late(1400)),
  farm('farm-w1', -501, -196, W, { lag: 0.2 }), farm('farm-w2', -501, -158, W, late(140)), farm('farm-w3', -539, -178, E, late(1300)), farm('farm-w4', -539, -120, E, { ...late(1600), until: 2004 }),
  farm('farm-s1', -200, SN, S, { lag: 0.05 }), farm('farm-s2', -162, SN, S, late(160)), farm('farm-s3', -182, SS, N, late(400)), farm('farm-s4', -390, SS, N, late(1330)), farm('farm-s5', -350, SS, N, late(1450)),
  farm('farm-s6', 70, SS, N, late(100)), farm('farm-s7', 108, SS, N, { ...late(1200), until: 2009 }), farm('farm-s8', 90, SN, S, { lag: 0.4, hero: true }), farm('farm-s9', 440, SS, N, { ...late(220), until: 2010 }), farm('farm-s10', 478, SS, N, late(1340)), farm('farm-s11', 460, SN, S, late(1610)),
];
/** Two holdings on the first town's mound, after its last houses: one until the archaeologists come, one until the houses of the 1960s. */
const moundFarms: Plot[] = [
  only('farm', 'farm-mound-w', X.landing - FOOTPATH - 17.1, -178, E, ['well-farm'], { since: 1612, lag: (1612 - 1300) / 580, until: 1873 }),
  only('farm', 'farm-mound-e', X.landing + FOOTPATH + 17.1, -146, W, ['well-farm'], { since: 1667, lag: (1667 - 1300) / 580, until: 1951 }),
];

/*
 * The town plan: which lineage stands where. See town/plan.ts for the frame and "The town plan" in
 * docs/LINEAGES-india.md for the story. Three towns stand side by side along the north bank.
 *
 *  - The first (600 BC to about 1200) is on the mound at x -455..-195: huts by the landing, then the
 *    crescent of the rampart with brick streets inside, the stupa and the temple quarter outside its
 *    north side. Its houses end one by one from the fourth century; a few last into the seventeenth. Then
 *    it is two farms and grazing, and after 1960 a few houses beside the fenced monument (town/mound.ts).
 *  - The second begins as a garrison round the qila and the pillared mosque (1210 to 1340), spreads as a
 *    qasba of mud houses over the near ends of the lanes east of the bazaar street (`QASBA`), and fills
 *    all five lanes from the 1560s. Each site there has a mud
 *    house and later a brick one; some fall in 1757, some come down in the 1960s for wider houses,
 *    and others become builder floors after 2010. About a third keep an old front.
 *  - The third is the civil station of 1803 beyond the railway's branch.
 *
 * A set piece that stands alone has a plot of its own, on which `only` allows no other stage. Plots
 * that share ground (a mud house and the brick house after it, the houses under the great mosque)
 * never stand in the same year. A mosque and a temple never have the same plot.
 */
export const plots: Plot[] = [...pieces, ...civil, ...firstTown, ...secondTown, ...colony, ...farms, ...moundFarms, ...moundHouses];
