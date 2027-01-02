import type { Plot } from '@ah/kit';
import { aydhab1370, french1799, hammam1769, plague1348 } from './ends';
import { LAID_OUT } from './town/roads';
import { BRANCH, E, N, QIBLA, S, W, X, Z, beside, cornicheZ, farZ } from './town/plan';

/*
 * The plan of the town: every building plot, and the years in which it is one. The frame of the plan
 * (the river, the mound, the lanes) is in town/plan.ts, the streets are in town/roads.ts.
 *
 * Set pieces come first, lineage by lineage as they lie on the ground; then farms, then the houses in
 * rows along the lanes. `only` gives a plot nothing but the stages named. A house plot whose ground
 * was given up for some centuries, or taken for a larger building, is written as two plots on the
 * same spot, one for each stretch of years (`spans`).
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
/** A plot. Its seed comes from its id, so a plot added anywhere in the list changes no other. */
const plot = (lineage: string, id: string, x: number, z: number, rotY: number, o: Partial<Plot> = {}): Plot => ({ id, lineage, x, z, rotY, seed: HASH(id), ...o });
const by = (e: { year: number; note?: string }) => ({ year: e.year, note: e.note! });
/** A year between two, by the plot's own roll. */
const between = (id: string, what: string, a: number, c: number) => a + Math.floor(roll(id, what) * (c - a + 1));

/** Every stage of a lineage that has set pieces of its own. */
const STAGES: Record<string, string[]> = {
  home: ['naqada-hut', 'brick-house', 'column-house', 'tower-house', 'roman-house', 'port-house', 'saidi-house', 'frame-house'],
  quarter: ['state-terrace', 'walled-village', 'ezba', 'company-rows', 'new-gourna', 'walk-ups', 'field-blocks', 'desert-town'],
  villa: ['mansion', 'garden-villa', 'painted-house', 'merchant-house', 'sheikh-house', 'palace'],
  church: ['rule-monastery', 'great-basilica', 'domed-monastery', 'small-church', 'hidden-church', 'cathedral', 'revived-monastery'],
  mosque: ['palm-mosque', 'minaret-mosque', 'madrasa', 'mamluk-mosque', 'saint-shrine', 'state-mosque', 'corner-mosque'],
  tomb: ['pit-graves', 'niched-mastaba', 'false-door-mastaba', 'rock-tomb', 'pyramid-chapel', 'domed-chapels', 'domed-tombs', 'dig-house'],
  fort: ['royal-enclosure', 'desert-station', 'legion-fort', 'citadel', 'redoubt', 'barracks'],
  gate: ['palisade-gate', 'bastion-gate', 'roman-gate', 'bab', 'lane-gate', 'police-post'],
  water: ['basin-dike', 'shaduf-garden', 'nilometer', 'saqiya', 'pump-house', 'water-tower'],
  harbour: ['reed-boats', 'temple-quay', 'river-port', 'spice-landing', 'sail-landing', 'railway-bridge', 'barrage', 'cruise-dock'],
  market: ['river-market', 'colonnade', 'covered-suq', 'wikala', 'shop-street', 'tourist-bazaar'],
  works: ['vat-brewery', 'faience-works', 'weaving-house', 'sugar-press', 'jar-kilns', 'cotton-mill', 'sugar-factory', 'smelter'],
  farm: ['estate-farm', 'dovecote-farm', 'pigeon-farm', 'canal-farm', 'reform-farm', 'brick-farm'],
  hall: ['post-hall', 'step-pyramid', 'governors-palace', 'mayors-hall', 'council-house', 'diwan', 'mudiriya', 'governorate'],
  school: ['public-bath', 'hammam', 'sabil-kuttab', 'mission-school', 'state-school', 'museum'],
  inn: ['well-shrine', 'funduq', 'consul-house', 'grand-hotel', 'slab-hotel', 'dome-hotel'],
  station: ['donkey-yard', 'camel-yard', 'pilgrim-yard', 'railway-station', 'taxi-rank', 'microbus-yard'],
};
/** A plot on which only the named stages stand. */
const only = (lineage: string, id: string, x: number, z: number, rotY: number, stages: string[], o: Partial<Plot> = {}): Plot => {
  for (const s of stages) if (!STAGES[lineage].includes(s)) throw new Error(`${id}: no stage ${s}`);
  return plot(lineage, id, x, z, rotY, { skip: STAGES[lineage].filter((s) => !stages.includes(s)), ...o });
};

/** A plot beside the river road or the far track, which bend with the river: [x, z, turn]. */
const alongside = (line: (x: number) => number, x: number, off: number): [number, number, number] => {
  const p = beside(line, x, off);
  return [p.x, p.z, p.rotY];
};
const STREET = 4.75; // from the middle of a lane to the fronts along it, with its later pavement
const MAIN = 5.6;
const FOOT = 1.7;

// ================================================================== set pieces

// (`ruinFor`: in the town a ruin of mud brick is dug away after some centuries and the plot lies open;
//  the ruins on the desert edge, which nobody needs the ground of, are left to stand)
const pieces: Plot[] = [
  // ---- the temple, one plot for all time, its gate to the river
  plot('temple', 'temple', X.temple, 18, N, { hero: true }),
  // ---- the river: landing, railway bridge, barrage
  only('harbour', 'landing', X.temple, -350, N, ['reed-boats', 'temple-quay', 'river-port', 'spice-landing', 'sail-landing', 'cruise-dock'], { hero: true }),
  only('harbour', 'railway-bridge', X.bridge, -350, N, ['railway-bridge'], { since: 1897 }),
  only('harbour', 'barrage', 468, -350, N, ['barrage'], { since: 1930 }),
  // ---- the gate over the street to the river
  only('gate', 'river-gate', X.main, Z.gate, N, ['palisade-gate', 'bastion-gate', 'roman-gate', 'bab'], { until: 1650, hero: true, ruinFor: 500 }),
  only('gate', 'coptic-gate', X.copt, 52.95, N, ['lane-gate'], { since: 1650, keep: 'lane-gate' }),
  only('gate', 'east-gate', X.alley, 52.95, N, ['lane-gate'], { since: 1652, lag: 0.25, keep: 'lane-gate' }),
  only('gate', 'police-post', 343, Z.railStreet - MAIN - 14, S, ['police-post'], { since: 1896, keep: 'police-post' }),
  // ---- the seat of the governor
  only('hall', 'hall', -42, -39.2, N, ['post-hall', 'governors-palace', 'mayors-hall', 'council-house', 'diwan'], { until: 1835, hero: true, ruinFor: 300 }),
  only('hall', 'step-pyramid', -55, 197.5, N, ['step-pyramid'], { since: -2600, keep: 'step-pyramid' }),
  only('hall', 'mudiriya', X.avenue + MAIN + 17, -85, W, ['mudiriya'], { since: 1835, keep: 'mudiriya' }),
  only('hall', 'governorate', X.second + MAIN + 28.5, Z.railStreet - MAIN - 22, S, ['governorate'], { since: 1966, keep: 'governorate' }),
  // ---- markets
  only('market', 'river-market', 24, -289, S, ['river-market'], { until: 130 }),
  only('market', 'colonnade', X.main, 17.7, S, ['colonnade', 'covered-suq'], { since: 130, until: 1760, hero: true }),
  only('market', 'wikala', 90, 17.4, S, ['wikala'], { since: 1760, keep: 'wikala' }),
  only('market', 'shop-street', 236.3, Z.railStreet - MAIN - 13, S, ['shop-street'], { since: 1905, keep: 'shop-street' }),
  only('market', 'tourist-bazaar', -136, Z.canalRoad + STREET + 18.1, N, ['tourist-bazaar'], { since: 1992, keep: 'tourist-bazaar' }),
  // ---- the craftsmen's yard at the south-east of the mound, and the factories
  only('works', 'craft-yard', 166.2, 16.2, N, ['vat-brewery', 'faience-works', 'weaving-house', 'sugar-press', 'jar-kilns'], { hero: true, keep: 'jar-kilns' }),
  only('works', 'cotton-mill', 293, Z.railStreet - MAIN - 17, S, ['cotton-mill'], { since: 1826, until: 1960 }),
  only('works', 'sugar-factory', -335, -253, S, ['sugar-factory'], { since: 1896, keep: 'sugar-factory' }),
  only('works', 'smelter', 440, 250, N, ['smelter'], { since: 1975, keep: 'smelter' }),
  // ---- bath, schools, museum
  only('school', 'bath', 129, 19.45, S, ['public-bath', 'hammam'], { until: 1925, hero: true, ruinFor: 350 }),
  only('school', 'sabil', 119.6, Z.gov + STREET + 8, N, ['sabil-kuttab'], { since: 1690, keep: 'sabil-kuttab' }),
  only('school', 'mission-school', 232.5, Z.bazaar - MAIN - 17, S, ['mission-school'], { since: 1890, keep: 'mission-school' }),
  only('school', 'state-school', X.second - MAIN - 20, -85, E, ['state-school'], { since: 1927, keep: 'state-school' }),
  only('school', 'museum', ...alongside(cornicheZ, 15, MAIN + 18), ['museum'], { since: 1975, keep: 'museum' }),
  // ---- inns
  only('inn', 'well-shrine', 575, 330, N, ['well-shrine'], { keep: 'well-shrine' }),
  only('inn', 'funduq', 84, -122.3, QIBLA, ['funduq'], { since: 1270, until: 1460, hero: true }),
  only('inn', 'consul-house', 130, -297, N, ['consul-house'], { since: 1840, until: 1905 }),
  only('inn', 'grand-hotel', ...alongside(cornicheZ, 219, MAIN + 24), ['grand-hotel'], { since: 1898, keep: 'grand-hotel' }),
  only('inn', 'slab-hotel', ...alongside(cornicheZ, 82, MAIN + 20), ['slab-hotel'], { since: 1974, keep: 'slab-hotel' }),
  only('inn', 'dome-hotel', 345, -261.6, N, ['dome-hotel'], { since: 2006, keep: 'dome-hotel' }),
  // ---- caravan yard, railway station, taxis
  only('station', 'caravan-yard', 250, 195.5, N, ['donkey-yard', 'camel-yard', 'pilgrim-yard'], { hero: true, until: 1650, ruinFor: 300 }),
  only('station', 'railway-station', 225, 120.3, N, ['railway-station'], { since: 1897, keep: 'railway-station' }),
  only('station', 'taxi-rank', 292, Z.railStreet - MAIN - 18, S, ['taxi-rank', 'microbus-yard'], { since: 1965 }),
  // ---- forts
  only('fort', 'royal-enclosure', -262, 212, N, ['royal-enclosure'], { until: 1890 }),
  only('fort', 'desert-station', 430, 217, N, ['desert-station'], { since: 100, until: 1960 }),
  only('fort', 'legion-fort', 45, 218, N, ['legion-fort'], { since: 295, hero: true }),
  only('fort', 'citadel', 150, -117.5, QIBLA, ['citadel'], { since: 1290, until: 1690 }),
  only('fort', 'redoubt', 86, -296, S, ['redoubt'], { since: 1799, until: 1803 }),
  only('fort', 'barracks', X.avenue + MAIN + 28, -5, W, ['barracks'], { since: 1826, keep: 'barracks' }),
  // ---- the monastery (altar to the east), the hidden church, the cathedral
  only('church', 'monastery', -118, 262, W, ['rule-monastery', 'great-basilica', 'domed-monastery', 'small-church', 'revived-monastery'], { since: 330, hero: true, keep: 'revived-monastery' }),
  only('church', 'hidden-church', 4.8, 72.6, W, ['hidden-church'], { since: 1780, keep: 'hidden-church' }),
  only('church', 'cathedral', X.second + MAIN + 22, 10, W, ['cathedral'], { since: 1905, keep: 'cathedral' }),
  // ---- mosques: the Friday mosque, the law school, the saint's tomb and the mosque of the state, corner mosques
  only('mosque', 'friday-mosque', 13, -33.4, QIBLA, ['palm-mosque', 'minaret-mosque', 'mamluk-mosque'], { since: 680, keep: 'mamluk-mosque', hero: true }),
  only('mosque', 'madrasa', 20, -122.2, QIBLA, ['madrasa'], { since: 1310, until: 1690 }),
  only('mosque', 'saint', 122, 217, QIBLA, ['saint-shrine', 'state-mosque'], { since: 1760, keep: 'state-mosque' }),
  only('mosque', 'corner-mosque-1', 226, -141.5, QIBLA, ['corner-mosque'], { since: 1995, keep: 'corner-mosque' }),
  only('mosque', 'corner-mosque-2', 384, -141.5, QIBLA, ['corner-mosque'], { since: 1995, lag: 0.4, keep: 'corner-mosque' }),
  only('mosque', 'corner-mosque-3', -192, -6, QIBLA, ['corner-mosque'], { since: 1995, lag: 0.75, keep: 'corner-mosque' }),
  // ---- tombs
  only('tomb', 'old-cemetery', -132, 199, E, ['pit-graves', 'false-door-mastaba'], { hero: true }),
  only('tomb', 'pyramid-cemetery', -96, 199.5, N, ['pyramid-chapel'], { since: -1250 }),
  only('tomb', 'christian-cemetery', -16, 199, W, ['domed-chapels'], { since: 420 }),
  only('tomb', 'niched-tomb', -207, 212.5, E, ['niched-mastaba'], { since: -3050 }),
  only('tomb', 'rock-tomb', -60, 326, N, ['rock-tomb'], { since: -1950, keep: 'rock-tomb' }),
  only('tomb', 'domed-tombs', 187, 207, QIBLA, ['domed-tombs'], { since: 1090, keep: 'domed-tombs' }),
  only('tomb', 'dig-house', -325, 199, N, ['dig-house'], { since: 1894, keep: 'dig-house' }),
  // ---- villas
  only('villa', 'east-mansion-1', 128.5, -41.25, N, ['mansion', 'garden-villa'], { until: -1040 }),
  only('villa', 'east-mansion-2', 159, -41.25, N, ['mansion'], { until: -1340, lag: 0.12 }),
  only('villa', 'field-villa', -262, -8.2, N, ['garden-villa'], { since: -1340, until: -1040, hero: true }),
  only('villa', 'painted-house', 159, -41.25, N, ['painted-house'], { since: 320, until: 1090, ruinFor: 200 }),
  only('villa', 'merchant-house', 79.5, -41.25, N, ['merchant-house'], { since: 1320, until: 1690, ruinFor: 150 }),
  only('villa', 'sheikh-house', 159, -41.25, N, ['sheikh-house'], { since: 1740, keep: 'sheikh-house' }),
  only('villa', 'palace', ...alongside(cornicheZ, 148, MAIN + 26.5), ['palace'], { since: 1908, keep: 'palace' }),
  // ---- workers' villages and housing
  only('quarter', 'state-terrace', -171, 194, N, ['state-terrace', 'walled-village'], { until: 1840, hero: true }),
  only('quarter', 'ezba', -330, -8.2, N, ['ezba'], { since: 1845, until: 1985 }),
  only('quarter', 'company-rows', -260, -212, S, ['company-rows'], { since: 1896, keep: 'company-rows' }),
  only('quarter', 'new-gourna', -420, 214, QIBLA, ['new-gourna'], { since: 1946, keep: 'new-gourna' }),
  only('quarter', 'walk-ups-1', -268, Z.railStreet - MAIN - 20, S, ['walk-ups'], { since: 1960, keep: 'walk-ups' }),
  only('quarter', 'walk-ups-2', -313, Z.railStreet - MAIN - 20, S, ['walk-ups'], { since: 1960, lag: 0.5, keep: 'walk-ups' }),
  only('quarter', 'field-blocks-1', -330, Z.westRoad + STREET + 20, N, ['field-blocks'], { since: 1990, keep: 'field-blocks' }),
  only('quarter', 'field-blocks-2', -336, Z.westRoad - STREET - 20, S, ['field-blocks'], { since: 1990, lag: 0.45, keep: 'field-blocks' }),
  only('quarter', 'desert-town-1', 352, 230, N, ['desert-town'], { since: 2005, keep: 'desert-town' }),
  // ---- wells and waterworks
  only('water', 'west-field', -300, BRANCH.z - 10.7, N, ['basin-dike', 'shaduf-garden', 'saqiya'], { hero: true }),
  only('water', 'far-field', -520, BRANCH.z - 10.7, N, ['basin-dike', 'shaduf-garden', 'saqiya'], { since: -2200, lag: 0.3 }),
  only('water', 'nilometer', -142.5, -284, S, ['nilometer'], { since: -250, keep: 'nilometer' }),
  only('water', 'pump-house', -205, -283, S, ['pump-house'], { since: 1869 }),
  only('water', 'waterworks', -1, -292, S, ['water-tower'], { since: 1935, keep: 'water-tower' }),
];

// ================================================================== farms

const field = ['estate-farm', 'dovecote-farm', 'pigeon-farm', 'canal-farm', 'brick-farm'];
const farm = (id: string, x: number, z: number, rotY: number, o: Partial<Plot> & { stages?: string[] } = {}): Plot => {
  const { stages, ...rest } = o;
  return only('farm', `farm-${id}`, x, z, rotY, stages ?? field, { lag: Math.round(roll(id, 'lag') * 70) / 100, ...rest });
};
const wn = Z.westRoad - STREET - 17.2;
const ws = Z.westRoad + STREET + 17.2;
const cs = Z.canalRoad + STREET + 17.2;
const farms: Plot[] = [
  farm('west-1', -200, wn, S, { since: -2400, lag: 0, hero: true }),
  farm('west-2', -290, wn, S, { since: -2300 }),
  farm('west-3', -376, ws, N, { since: -1900 }),
  farm('west-4', -505, wn, S, { since: 100 }),
  farm('west-5', -545, ws, N, { since: 150 }),
  farm('canal-1', -265, cs, N, { since: -2400, lag: 0.05, keep: 'pigeon-farm' }),
  farm('canal-2', -352, cs + 3, N, { since: -1300, stages: ['estate-farm', 'dovecote-farm', 'pigeon-farm', 'reform-farm', 'brick-farm'] }),
  farm('canal-3', -489, cs + 8.5, N, { since: 1650 }),
  farm('canal-4', 300, cs, N, { since: -2300, until: 1900 }),
  farm('canal-5', 530, -112, N, { since: 200 }),
  farm('canal-6', 838, -62, N, { since: 1700, keep: 'pigeon-farm' }),
  farm('east-1', 300, Z.eastRoad + STREET + 17.2, N, { since: -1900, until: 1820 }),
  farm('east-2', 420, Z.eastRoad - STREET - 17.2, S, { since: -1200 }),
  farm('east-3', 531, Z.eastRoad + STREET + 17.2, N, { since: 150 }),
  farm('east-4', 590, Z.eastRoad - STREET - 17.2, S, { since: 1905 }),
  farm('edge-1', -500, Z.edge - STREET - 17.2, S, { since: 300, keep: 'pigeon-farm' }),
  farm('far-1', ...alongside(farZ, -40, -FOOT - 17.2), { since: -2300 }),
  farm('far-2', ...alongside(farZ, 90, -FOOT - 17.2), { since: 150, keep: 'pigeon-farm' }),
  farm('far-3', ...alongside(farZ, -250, -FOOT - 17.2), { since: 400 }),
  farm('far-4', ...alongside(farZ, 250, -FOOT - 17.2), { since: 1650 }),
  farm('far-5', ...alongside(farZ, -560, -FOOT - 17.2), { since: 1750 }),
];

// ================================================================== houses

type Span = [since: number | undefined, until: number | undefined];
interface HomeOpts {
  /** The stretches of years in which a house stands here (the whole of time if not given). */
  spans?: Span[];
  /** Keep the old mud house for good on this plot, or never. */
  old?: boolean;
  lag?: number;
  /**
   * One of the houses the brick town begins with: built within a few generations of 2900 BC. (A plot takes up the
   * brick house as late as its lag says, and the concrete house too, so such a plot is written as two: the first
   * with next to no lag, the second from the very year in which the concrete house comes.)
   */
  founder?: boolean;
  /** The years before which a frame house cannot come here, for ground that was built over late. */
  extra?: Partial<Plot>;
}
/** When each kind of house is built: from, and until. */
const BUILT: [number, number][] = [[-3500, -2900], [-2900, -1400], [-1400, -600], [-600, 100], [100, 900], [1250, 1400], [1700, 1955], [1965, 2025]];
/** Whether a house would stand on a plot for at least 30 years between two dates. */
const lives = (since: number | undefined, until: number | undefined, lag: number): boolean => {
  for (const [i, [a, c]] of BUILT.entries()) {
    const from = a + (i === 0 && since === undefined ? 0 : lag * (c - a));
    if (since === undefined || from >= since) return from + 30 < (until ?? 9999);
  }
  return false;
};
/**
 * A house emptied by the plague: heirs or newcomers put it in order again within two generations, or its mud
 * brick is dug away for the fields, or it stands as a ruin until the town grows again.
 */
const plague = (id: string): NonNullable<Plot['struck']> => {
  const r = roll(id, 'after');
  return { ...by(plague1348), ...(r < 0.4 ? { rebuilt: between(id, 'again', 1355, 1396) } : r < 0.75 ? { cleared: between(id, 'dug', 1400, 1480) } : {}) };
};
/** Those who left: most plots of the outer rows are given up in the 600s to 800s, some in the 1400s. */
function home(id: string, x: number, z: number, rotY: number, o: HomeOpts = {}): Plot[] {
  const lag = o.lag ?? Math.round(roll(id, 'lag') * 96) / 100;
  const old = o.old ?? roll(id, 'old') < 0.15;
  const [s0, u0] = o.spans?.[0] ?? [undefined, undefined];
  if (o.founder && s0 === LAID_OUT) {
    const early = Math.round(2 + roll(id, 'early') ** 2 * 58) / 1000;
    const later = home(id, x, z, rotY, { ...o, founder: false, old, lag, spans: [[undefined, u0], ...o.spans!.slice(1)] });
    const first = later[0];
    delete first.since;
    if (u0 !== undefined || old) return [{ ...first, since: LAID_OUT, lag: early }, ...later.slice(1)];
    const turn = Math.round(1965 + lag * 60);
    return [
      { ...first, since: LAID_OUT, lag: early, until: turn, skip: ['frame-house'] },
      { ...plot('home', `${id}-new`, x, z, rotY, { since: 1965, lag, skip: STAGES.home.filter((k) => k !== 'frame-house') }), seed: first.seed, ...o.extra },
    ];
  }
  return (o.spans ?? [[undefined, undefined] as Span]).filter(([a, c]) => lives(a, c, lag)).map(([since, until], i, all): Plot => {
    const p: Partial<Plot> = { lag };
    if (since !== undefined) p.since = since;
    if (until !== undefined) p.until = until;
    const last = i === all.length - 1 && until === undefined;
    if (last && old && (since === undefined || since < 1955)) p.keep = 'saidi-house';
    const covers = (y: number) => (since === undefined || since < y - 40) && (until === undefined || until > y + 5);
    // (a house stands on this plot in that year only if one has been begun; the tool plot-schedule shows it)
    if (covers(1348) && lag < 0.55 && roll(id, 'plague') < 0.3) p.struck = plague(id);
    else if (covers(1370) && roll(id, 'aydhab') < 0.17) p.struck = { ...by(aydhab1370), ...(roll(id, 'after') < 0.62 ? { cleared: between(id, 'dug', 1410, 1470) } : {}) };
    else if (since !== undefined && since >= 1450 && covers(1799) && lag < 0.3 && roll(id, 'french') < 0.16) p.struck = { ...by(french1799), rebuilt: between(id, 'again', 1807, 1829) };
    else if (since !== undefined && since >= 1450 && covers(1769) && lag < 0.22 && roll(id, 'hammam') < 0.2) p.struck = { ...by(hammam1769), rebuilt: between(id, 'again', 1777, 1798) };
    return plot('home', all.length > 1 ? `${id}-${'abcd'[i]}` : id, x, z, rotY, { ...p, seed: HASH(id) + i, ...o.extra });
  });
}
/** A row of houses along x at the places listed, or along z. */
const row = (id: string, at: number[], line: number, rotY: number, opts: (i: number, pid: string) => HomeOpts | null): Plot[] =>
  at.flatMap((v, i) => {
    const pid = `${id}-${i + 1}`;
    const o = opts(i, pid);
    if (!o) return [];
    const alongZ = Math.abs(Math.sin(rotY)) > 0.5;
    return home(pid, alongZ ? line : v, alongZ ? v : line, rotY, o);
  });
const seq = (from: number, step: number, n: number) => Array.from({ length: n }, (_, i) => Math.round((from + i * step) * 100) / 100);

/** When the houses of a row come and go, by how old the row is. */
const pick = <T,>(id: string, what: string, list: T[]): T => list[Math.floor(roll(id, what) * list.length) % list.length];
/** The heart of the town: lived in from the first brick houses to today, a few plots empty for a while. */
const core = (id: string): Span[] => {
  // (the hero's ground is lived on from the first)
  const since = id === HERO ? undefined : pick(id, 'since', [LAID_OUT, LAID_OUT, LAID_OUT, LAID_OUT, -2600]);
  const r = roll(id, 'gap');
  if (r < 0.1) return [[since, pick(id, 'end', [820, 900, 980])], [1240, undefined]];
  if (r < 0.18) return [[since, pick(id, 'end', [1402, 1420, 1440])], [1690, undefined]];
  return [[since, undefined]];
};
/** Rows of the New Kingdom and after: outside the old wall. */
const outer = (id: string, since: number[]): Span[] => {
  const s = pick(id, 'since', since);
  const r = roll(id, 'gap');
  if (r < 0.14) return [[s, pick(id, 'end', [660, 720, 790, 860])], [pick(id, 'back', [1240, 1690]), undefined]];
  if (r < 0.28) return [[s, pick(id, 'end', [1402, 1425, 1440])], [1690, undefined]];
  return [[s, undefined]];
};
/** Plots taken for a larger building between two years. */
const without = (spans: Span[], from: number, to: number): Span[] =>
  spans.flatMap(([a, c]): Span[] => {
    const out: Span[] = [];
    if ((a ?? -9999) < from) out.push([a, c === undefined || c > from ? from : c]);
    if ((c ?? 9999) > to) out.push([a === undefined || a < to ? to : a, c]);
    return out;
  }).filter(([a, c]) => (c ?? 2100) - (a ?? -3500) > 60);

const ZN = (lane: number, off: number) => lane + off + 8; // the row south of a lane, its fronts to the north
const ZS = (lane: number, off: number) => lane - off - 8; // the row north of a lane, its fronts to the south

const WEST = seq(28, -9, 10); // x 28 .. -53
const EAST_ALL = [59.5, 68.5, 77.5, 86.5, 95.5, 104.5]; // the old town's east side, up to the alley
const FAR = seq(117.5, 9, 8); // beyond the alley: x 117.5 .. 180.5

/** Whether a plot of the heart is one of those the brick town begins with. */
const founds = (id: string) => pick(id, 'since', [true, true, false, false, false]);
/** The house shown first: one that has been every kind of house in turn. */
const HERO = 'bazaar-w-7';

const homes: Plot[] = [
  // ---- north row, backs to the wall
  ...row('north-w', seq(28, -9, 6), ZS(Z.gov, STREET), S, (_i, id) => ({ spans: core(id), founder: founds(id) })),
  ...row('north-e', [68.5, 77.5, 86.5, 104.5, 118, 127, 136, 145, 154, 163, 172], ZS(Z.gov, STREET), S, (i, id) => {
    const s = i < 3 ? core(id) : outer(id, [-1500, -1100, 0]);
    return { spans: i >= 4 && i <= 9 ? without(s, 1285, 1690) : s, founder: i < 3 && founds(id) };
  }),
  // ---- the ground of the Friday mosque, until it was cleared about 680
  ...row('mosque-a', seq(40, -9, 6), ZN(Z.gov, STREET), N, (_i, id) => ({ spans: [[core(id)[0][0], pick(id, 'end', [600, 640])]], founder: founds(id) })),
  ...row('mosque-b', seq(40, -9, 6), ZN(Z.row, FOOT), N, (_i, id) => ({ spans: [[core(id)[0][0], pick(id, 'end', [600, 640])]], founder: founds(id) })),
  ...row('mosque-c', seq(40, -9, 6), ZS(Z.mid, FOOT), S, (_i, id) => ({ spans: [[core(id)[0][0], pick(id, 'end', [600, 640])]], founder: founds(id) })),
  // ---- the two rows south of the mosque and the governor's hall
  ...row('mid-w', WEST, ZN(Z.mid, FOOT), N, (_i, id) => ({ spans: core(id), founder: founds(id) })),
  ...row('bazaar-w', WEST, ZS(Z.bazaar, STREET), S, (_i, id) => ({ spans: core(id), founder: founds(id) })),
  // ---- east of the main street, north half
  ...row('gov-e', [59.5, 68.5, 77.5, 86.5, 100], ZN(Z.gov, STREET), N, (i, id) => ({ spans: i === 0 ? core(id) : i < 4 ? without(core(id), 1315, 1690) : outer(id, [-1500, -1200]), founder: i < 4 && founds(id) })),
  ...row('row-e', [59.5, 68.5, 77.5, 86.5, 100], ZN(Z.row, FOOT), N, (i, id) => ({ spans: i === 0 ? core(id) : i < 4 ? without(core(id), 1315, 1690) : outer(id, [-1500, -1200]), founder: i < 4 && founds(id) })),
  ...row('mid-en', EAST_ALL, ZS(Z.mid, FOOT), S, (i, id) => ({ spans: i < 4 ? core(id) : outer(id, [-1500, -1200]), founder: i < 4 && founds(id) })),
  ...row('gov-far', [131.2, 140.2], ZN(Z.gov, STREET), N, (_i, id) => ({ spans: without(outer(id, [-1000, -700]), -1000, -990) })),
  ...row('row-far', seq(117.5, 9, 3), ZN(Z.row, FOOT), N, (_i, id) => ({ spans: outer(id, [-1000, -700, 50]) })),
  ...row('mid-far', FAR, ZS(Z.mid, FOOT), S, (i, id) => ({ spans: outer(id, i < 4 ? [-1000, -700] : [50, 110]) })),
  // ---- east of the main street, south half: until the wikala takes it
  ...row('mid-es', [77.5, 86.5, 95.5, 104.5], ZN(Z.mid, FOOT), N, (i, id) => ({ spans: without(i < 2 ? core(id) : outer(id, [-1500, -1200]), 1750, 2100), founder: i < 2 && founds(id) })),
  ...row('bazaar-e', [77.5, 86.5, 95.5, 104.5], ZS(Z.bazaar, STREET), S, (i, id) => ({ spans: without(i < 2 ? core(id) : outer(id, [-1500, -1200]), 1750, 2100), founder: i < 2 && founds(id) })),
  // ---- the ground of the governor's hall after 1835, and of the bath after 1925
  ...row('court-n', [-57.4, -48.4, -39.4, -30.4], ZN(Z.gov, STREET), N, (_i, id) => ({ spans: [[pick(id, 'since', [1840, 1840, 1880]), undefined]], lag: 0.56 + roll(id, 'l2') * 0.4 })),
  ...row('court-m', [-57.4, -48.4, -39.4, -30.4], ZN(Z.row, FOOT), N, (_i, id) => ({ spans: [[pick(id, 'since', [1840, 1880]), undefined]], lag: 0.56 + roll(id, 'l2') * 0.4 })),
  ...row('court-s', [-57.4, -48.4, -39.4, -30.4], ZS(Z.mid, FOOT), S, (_i, id) => ({ spans: [[pick(id, 'since', [1840, 1880]), undefined]], lag: 0.56 + roll(id, 'l2') * 0.4 })),
  ...row('bath-n', [117.5, 126.5, 135.5], ZN(Z.mid, FOOT), N, (_i, id) => ({ spans: [[1930, undefined]], lag: 0.92 + roll(id, 'l2') * 0.07 })),
  ...row('bath-s', [117.5, 126.5, 135.5], ZS(Z.bazaar, STREET), S, (_i, id) => ({ spans: [[1930, undefined]], lag: 0.92 + roll(id, 'l2') * 0.07 })),
  // ---- south of the bazaar street
  ...row('south-w', [-20.3, -29.3, -38.3, -47.3, -56.3], ZN(Z.bazaar, STREET), N, (_i, id) => ({ spans: outer(id, [-1500, -1100, -600]) })),
  ...row('south-c', [0.3, 9.3, 18.3, 27.3, 36.3], ZN(Z.bazaar, STREET), N, (i, id) => ({ spans: outer(id, [-1500, -1100, -600]), ...(i === 1 ? { lag: 0.02 } : {}) })),
  ...row('south-e', [64, 73, 82, 91, 100.7], ZN(Z.bazaar, STREET), N, (_i, id) => ({ spans: outer(id, [-1500, -1100, -600]) })),
  ...row('south-far', seq(121.4, 9, 7), ZN(Z.bazaar, STREET), N, (_i, id) => ({ spans: outer(id, [-900, -600, 50]) })),
  // ---- the back row, along the lane inside the Romans' south wall
  ...row('wall-w', [-20.3, -29.3, -38.3, -47.3, -56.3], ZS(Z.wallLane, FOOT), S, (_i, id) => ({ spans: outer(id, [-600, 60, 110]) })),
  ...row('wall-c', [-3.6, 5.4, 14.4, 23.4, 32.4, 41.4], ZS(Z.wallLane, FOOT), S, (i, id) => ({ spans: i < 3 ? without(outer(id, [-600, 60]), 1775, 2100) : outer(id, [-600, 60]) })),
  ...row('wall-e', [59.5, 68.5, 77.5, 86.5, 95.5, 104.5], ZS(Z.wallLane, FOOT), S, (_i, id) => ({ spans: outer(id, [-600, 60, 110]) })),
  ...row('wall-far', FAR.slice(0, 7), ZS(Z.wallLane, FOOT), S, (_i, id) => ({ spans: outer(id, [60, 110, 130]) })),
  // ---- the port quarter on the spur
  ...row('port-ws', seq(40.3, -9, 5), ZN(Z.spur, FOOT), N, (_i, id) => ({ spans: without(outer(id, [90, 120, 150]), 1300, 1690) })),
  ...row('port-wn', seq(40.3, -9, 5), ZS(Z.spur, FOOT), S, (_i, id) => ({ spans: without(outer(id, [90, 120, 150]), 1300, 1690) })),
  ...row('port-es', seq(59.5, 9, 13), ZN(Z.spur, FOOT), N, (_i, id) => ({ spans: without(outer(id, [90, 120, 150]), 1262, 1690) })),
  ...row('port-en', seq(59.5, 9, 13), ZS(Z.spur, FOOT), S, (_i, id) => ({ spans: without(outer(id, [90, 120, 150]), 1262, 1690) })),
  // ---- the ground where the harbour basin and later gardens were: built over at last after 1975
  ...row('school-n', seq(-78, 9.4, 6), ZN(-137.5, FOOT), N, (_i, id) => frame(id, 1984)),
  // ---- both sides of the temple's way (where the Romans' wall crosses, not before it was gone), and behind the western row
  ...row('way-e', [-94.5, -85.5, -76.5, -55, -46], X.temple + STREET + 8, W, (i, id) => ({ spans: outer(id, i === 1 ? [1240, 1690] : [-1500, -1200, -600]) })),
  ...row('way-w', [-94.5, -85.5, -76.5, -67.5, -58.5, -49.5, -40.5], X.temple - STREET - 8, E, (i, id) => ({ spans: outer(id, i === 1 ? [1240, 1690] : [-1500, -1200, -600]) })),
  ...row('west-row', [-94.5, -85.5, -76.5, -67.5, -58.5, -49.5, -40.5], X.west + FOOT + 8, W, (i, id) => ({ spans: outer(id, i === 1 ? [1240, 1690] : [60, 110, 140]) })),
  ...row('temple-s', [-142, -133, -124, -115, -106, -97, -88, -79], ZN(Z.templeLane, FOOT), N, (_i, id) => ({ spans: outer(id, [1240, 1240, 1690]) })),
  // ---- the village on the far bank
  ...row('far-w', seq(-444, -10.5, 9), -111.7 - FOOT - 8, E, (_i, id) => ({ spans: [[pick(id, 'since', [-2900, -2300, -1500, -600, 100, 1690]), undefined]] })),
  ...row('far-e', seq(-444, -10.5, 9), -111.7 + FOOT + 8, W, (_i, id) => ({ spans: [[pick(id, 'since', [-2900, -2300, -1500, -600, 100, 1690]), undefined]] })),
  // ---- the new town of the railway age
  ...row('foot-s', seq(-108, 9.4, 11), X.foot + STREET + 8, W, (i, id) => (Math.abs(-108 + i * 9.4 - Z.eastRoad) < 9.4 ? null : { spans: [[pick(id, 'since', [1892, 1905, 1920]), undefined]], lag: 0.76 + roll(id, 'l2') * 0.2 })),
  ...row('avenue-w', seq(-107, 9.4, 11), X.avenue - MAIN - 8, E, (i, id) => (Math.abs(-107 + i * 9.4 - Z.eastRoad) < 9.6 ? null : { spans: [[1830, undefined]], lag: 0.52 + roll(id, 'l2') * 0.44 })),
  ...row('avenue-n', seq(-152, 9.4, 3), X.avenue - MAIN - 8, E, (_i, id) => ({ spans: [[1830, undefined]], lag: 0.6 + roll(id, 'l2') * 0.36 })),
  ...row('avenue-e', seq(-152, 9.4, 3), X.avenue + MAIN + 8, W, (_i, id) => ({ spans: [[1830, undefined]], lag: 0.6 + roll(id, 'l2') * 0.36 })),
  ...row('second-w', seq(-37, 9.2, 8), X.second - MAIN - 8, E, (_i, id) => ({ spans: [[pick(id, 'since', [1892, 1915, 1930]), undefined]], lag: 0.76 + roll(id, 'l2') * 0.2 })),
  ...row('second-e', [-107, -97.6, -88.2, -78.8, -69.4, -34, -24.6, 32, 41.2], X.second + MAIN + 8, W, (_i, id) => ({ spans: [[pick(id, 'since', [1905, 1930, 1970]), undefined]], lag: 0.76 + roll(id, 'l2') * 0.22 })),
  ...row('new-n', seq(297, 9.4, 5), ZS(Z.new, STREET), S, (_i, id) => ({ spans: [[pick(id, 'since', [1915, 1930, 1970]), undefined]], lag: 0.78 + roll(id, 'l2') * 0.2 })),
  ...row('new-s', seq(400, 9.4, 5), ZN(Z.new, STREET), N, (_i, id) => ({ spans: [[pick(id, 'since', [1966, 1975, 1985]), undefined]], old: false })),
  // ---- frame houses over the fields, along every road and canal
  ...row('canal-w', seq(-196, -9.6, 3).concat(seq(-292, -9.6, 4)), ZN(Z.canalRoad, STREET), N, (_i, id) => frame(id, 1978)),
  ...row('canal-c', seq(-24, -9.6, 7), ZN(Z.canalRoad, STREET), N, (_i, id) => frame(id, 1975)),
  ...row('canal-e', seq(290, 9.6, 5).concat(seq(402, 9.6, 4)), ZN(Z.canalRoad, STREET), N, (_i, id) => frame(id, 1980)),
  ...seq(284, 9.7, 10).flatMap((x, i) => home(`bank-e-${i + 1}`, ...alongside(cornicheZ, x, MAIN + 8), frame(`bank-e-${i + 1}`, 1988))),
  ...seq(-24, -9.7, 6).flatMap((x, i) => home(`bank-w-${i + 1}`, ...alongside(cornicheZ, x, MAIN + 8), frame(`bank-w-${i + 1}`, 1985))),
  ...row('road-ws', seq(-209.5, -9.6, 2).concat([-245, -254.6, -264.2, -273.8, -283.4]), ZN(Z.westRoad, STREET), N, (_i, id) => frame(id, 1976)),
  ...row('rail-w', seq(-172, -9.6, 5).concat(seq(-245, -9.6, 10)), ZN(Z.railStreet, MAIN), N, (_i, id) => frame(id, 1982)),
  ...row('barrage-w', seq(-105, 9.6, 5).concat(seq(-34, 9.6, 8)), X.barrage - MAIN - 8, E, (_i, id) => frame(id, 1986)),
  ...row('barrage-e', seq(-140, 9.6, 5).concat(seq(-34, 9.6, 4)), X.barrage + MAIN + 8, W, (_i, id) => frame(id, 1990)),
];
/** A red-brick house on what was a field: built some time after the flood ended, each at its own year. */
function frame(id: string, first: number): HomeOpts {
  const y = first + Math.floor(roll(id, 'year') * (2018 - first));
  return { spans: [[y, undefined]], old: false, lag: Math.min(0.96, Math.max(0, (y - 1965) / 60 + 0.005)) };
}

/*
 * The first hamlet: huts of reeds and mud, set down as each family pleased, in three loose clusters on the
 * rise (north, south-west and east of the place where the paths meet) and a few more by the brewers' vats.
 * [x, z, turn in degrees, the year it is first built (3500 BC if not given)]. A hut is gone by the time the brick
 * house is built that takes its ground, and all of them within two generations of 2900 BC.
 */
const HAMLET: [number, number, number, number?][] = [
  // north
  [23, -77, 198], [5, -80, 170, -3380], [-13, -77, 142, -3240], [33, -54, -62], [14, -53, 21], [-6, -49, -14, -3410], [24, -33, 74], [2, -28, 118, -3300],
  // south-west, about the hut that stays on its ground until today
  [-41, 26, 12], [-11, 25, -24], [5, 28, 40, -3350], [-51, 7, 96, -3180], [-16, -9, 197], [22, 9, 128], [-36, -7, 158, -3420], [28, 30, -70, -3120],
  // east
  [66, -42, 80], [82, -51, 151, -3330], [84, -34, 8], [68, -11, 25], [112, -21, -38, -3450], [66, 8, 104], [81, 16, 62], [67, 29, 171, -3260], [84, 34, -96, -3060],
  // by the vats
  [122, 8, 65], [119, 26, 118, -3390], [135, 23, 15, -3200], [134, -21, 172, -3290],
];
/** When the first house is built on a plot of the rows. */
const start = (p: Plot): number => {
  if (p.since === undefined) return -3500;
  for (const [a, c] of BUILT) if (a + (p.lag ?? 0) * (c - a) >= p.since) return a + (p.lag ?? 0) * (c - a);
  return Infinity;
};
/** Whether the ground of two plots of a house's size overlaps. */
const meet = (a: Plot, c: Plot): boolean => {
  const half = [4.6, 8.1];
  const axes = [a, c].flatMap((p): [number, number][] => [[Math.cos(p.rotY), -Math.sin(p.rotY)], [Math.sin(p.rotY), Math.cos(p.rotY)]]);
  return axes.every(([ux, uz]) => {
    const reach = [a, c].reduce((t, p) => t + half[0] * Math.abs(Math.cos(p.rotY) * ux - Math.sin(p.rotY) * uz) + half[1] * Math.abs(Math.sin(p.rotY) * ux + Math.cos(p.rotY) * uz), 0);
    return Math.abs((a.x - c.x) * ux + (a.z - c.z) * uz) < reach;
  });
};
const hamlet: Plot[] = HAMLET.map(([x, z, deg, since], i) => {
  const id = `hut-${i + 1}`;
  const hut = only('home', id, x, z, (deg * Math.PI) / 180, ['naqada-hut'], since === undefined ? {} : { since, lag: (since + 3500.4) / 600 });
  const built = homes.filter((h) => meet(hut, h)).map(start);
  // (nor does a hut stand in the way of a lane)
  const deep = 4.6 * Math.abs(Math.sin(hut.rotY)) + 8.1 * Math.abs(Math.cos(hut.rotY));
  if ([Z.gov, Z.row, Z.mid, 39.6].some((l) => Math.abs(z - l) < deep + 1.4)) built.push(LAID_OUT);
  return { ...hut, until: Math.floor(Math.min(between(id, 'left', -2935, -2845), ...built)) };
});

export const plots: Plot[] = [...pieces, ...farms, ...hamlet, ...homes.map((p) => (p.id === HERO ? { ...p, hero: true } : p))];
