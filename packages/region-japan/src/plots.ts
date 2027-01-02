import type { Plot } from '@ah/kit';
import { airRaid1945, anegawaQuake, firebreak1945, omiWars } from './ends';
import { CASTLE, E, FOUNDED, GATE, N, S, TOMB, W, X } from './town/plan';

/*
 * The town plan: which lineage stands where. See town/plan.ts for the frame (shore, moats, streets)
 * and "The town plan" in docs/LINEAGES-japan.md for the story.
 *
 * There are two towns here, one after the other.
 *
 *  - The old settlement lies south of the river, on both sides of the highway (x 88): a village inside
 *    three ring ditches from 200 BC, the chief's hall and later the lord's house across the road from
 *    it, the district office and the first temple of the 7th and 8th centuries, a market at the ford,
 *    and from 1380 a self-governing village inside a moat on the old ring's ground. The landing on
 *    the lake is north of the river mouth, the tomb of about 360 in the fields to the south-east, the
 *    shrine at the foot of the hills to the north with a hill temple beside it.
 *  - From 1603 to about 1622 the new lord moves the town over the river. The castle has the hill by the lake, inside
 *    its own moat; the samurai quarter lies east of it inside the middle moat; the merchants and
 *    craftsmen hold a grid of streets along the highway between the middle and the outer moat, and
 *    along the harbour street south of the castle; temples stand along the north-east edge; the foot
 *    soldiers' rows are outside the outer moat, by the river. Of the old settlement the farms in the
 *    moated village stay, and houses come back along the highway in the later 17th century. What stands
 *    between the plots of this list is in town/lots.ts.
 *
 * After 1868: schools and later the lakeside road take the samurai quarter's ground; the railway of
 * 1889 passes 180 m east of the main street, with a station quarter on the filled moat; mills go up
 * beyond the tracks (1896, 1927), then the danchi, the schools of the 1960s and the estates; the
 * Shinkansen (1964) and the expressway run further east still; hotels stand on the shore south of the
 * river; the shopping centre and the second factory stand by the ring road of 1979. Small houses take the
 * gardens along the foot soldiers' lane from 1979 (the last plots in the list).
 *
 * Time: the wars of 1573 strike three houses and the market of the old settlement; the Anegawa
 * earthquake of 1909 strikes a farm on the north road; in July 1945 a row of houses by the station is
 * pulled down for a firebreak and the rayon works is hit from the air. About fifteen houses of the
 * merchants' quarter are pulled down between 1965 and 1997 and leave car parks or small detached
 * houses; most others keep a front of one of three ages.
 */

let seedNo = 211;
const seed = () => (seedNo = (seedNo * 41 + 17) % 9973);

const struck = {
  wars: { year: omiWars.year, note: omiWars.note! },
  quake: { year: anegawaQuake.year, note: anegawaQuake.note! },
  raid: { year: airRaid1945.year, note: airRaid1945.note! },
};

const plot = (lineage: string, id: string, x: number, z: number, rotY: number, o: Partial<Plot> = {}): Plot => ({ id, lineage, x, z, rotY, seed: seed(), ...o });

// ================================================================== houses

const LATTICE = 'lattice-machiya';
const TILED = 'tiled-machiya';
const TALL = 'tall-machiya';

/** A spread of lags, so neighbours do not rebuild in the same year. */
const LAGS = [0.15, 0.55, 0.3, 0.8, 0.05, 0.45, 0.7, 0.25, 0.9, 0.4, 0.6, 0.1, 0.35, 0.75, 0.5, 0.2, 0.65, 0.85];
let lagNo = 0;
const lag = () => LAGS[lagNo++ % LAGS.length];

/*
 * A town house of 1603 or later is given by a code: a letter for the house it keeps in the end
 * (l lattice front of the 17th or 18th century, t tiled house of 1760 on, T tall house of 1895 on),
 * then, if it is pulled down, the year ('t1972').
 *
 * The houses of the founding (`first`) are plank-roofed ones put up between 1606 and 1616, at the very
 * end of that type's run, so they lag by a little more than one; a plot like that would also come to
 * every later type at the end of its run. So the plot of the founding stands until its house is
 * replaced, and a second plot on the same ground carries on with a lag of its own.
 */
type Code = string;
const KEEP: Record<string, string> = { l: LATTICE, t: TILED, T: TALL };

function townHouse(id: string, x: number, z: number, rotY: number, code: Code, first: boolean): Plot[] {
  const keep = KEEP[code[0]];
  const until = code.length > 1 ? Number(code.slice(1)) : undefined;
  const cut = (o: Partial<Plot>): Partial<Plot> => (until === undefined ? o : { ...o, until });
  const l = lag();
  if (!first) {
    // the later streets fill up between 1640 and about 1720
    return [plot('home', id, x, z, rotY, cut({ since: 1640, lag: Math.round(l * 70) / 100, keep }))];
  }
  // (the lots are given out over ten years, once the castle has been begun)
  const early = 1.07 + Math.round(l * 120) / 1000;
  // (the boarded houses of the first years are rebuilt one by one over two generations, not all at once)
  const late = Math.round(l * 58) - 5;
  if (keep === LATTICE) return [plot('home', id, x, z, rotY, cut({ since: FOUNDED, lag: early, late, keep }))];
  const next = keep === TILED || l > 0.4 ? Math.round(1760 + l * 135) : Math.round(1895 + l * 45);
  return [
    plot('home', `${id}-1603`, x, z, rotY, { since: FOUNDED, lag: early, late, until: next, keep: LATTICE }),
    plot('home', id, x, z, rotY, cut({ since: next, lag: l, keep })),
  ];
}

/** A row of houses 8 m apart along x (`axis` 'x') or z, from `from` on. '' leaves a gap. */
function row(name: string, axis: 'x' | 'z', from: number, line: number, rotY: number, codes: Code[], first: boolean, pitch = 8): Plot[] {
  return codes.flatMap((code, i) => {
    if (!code) return [];
    const u = from + i * pitch;
    return axis === 'x' ? townHouse(`${name}-${i + 1}`, u, line, rotY, code, first) : townHouse(`${name}-${i + 1}`, line, u, rotY, code, first);
  });
}

/** Detached houses of the 1980s on: [x, z, rotY]. */
let estateNo = 0;
const estate = (list: [number, number, number][], since = 1978): Plot[] =>
  list.map(([x, z, rotY]) => {
    const l = lag();
    // (the type was built from 1978 to today: a lag of up to 0.55 spreads the estate over 25 years)
    return plot('home', `estate-${++estateNo}`, x, z, rotY, { since, lag: Math.max(Math.round(l * 55) / 100, Math.ceil(((since - 1978) / 47) * 100) / 100) });
  });

/** Houses of the old settlement: [x, z, rotY, since, extras]. */
const oldHouses: Plot[] = [
  // inside the ring ditches, to AD 250
  ...(
    [
      [-14, 58, E, -300], [30, 56, W, -300], [-19, 78, E, -280], [35, 74, W, -240], [-12, 96, E, -200],
      [28, 93, W, -220], [8, 47, S, -180], [-2, 76, S, -60], [17, 72, S, 40],
    ] as [number, number, number, number][]
  ).map(([x, z, r, since], i) => plot('home', `ring-house-${i + 1}`, x, z, r, { lag: Math.max(0, (since + 300) / 1050), ...(since > -300 ? { since } : {}), until: 250 })),
  // along the highway, until the town moves in 1603
  ...[54, 62, 70, 78, 86, 94].map((z, i) => plot('home', `old-west-${i + 1}`, 68.5, z, E, { since: 250, lag: 0.53 + i * 0.06, until: FOUNDED + 2 + i, ...(i === 1 || i === 2 ? { struck: struck.wars } : {}) })),
  ...[80, 88, 96, 104, 112].map((z, i) => plot('home', `old-east-${i + 1}`, 107.5, z, W, { since: 1180, lag: 0.05 + i * 0.09, until: FOUNDED + 3 + i, ...(i === 3 ? { struck: struck.wars } : {}) })),
];

const houses: Plot[] = [
  // the harbour street, north and south sides
  ...row('harbour-n', 'x', -135, -130.8, S, ['l', 't', 't', 'T', 'l', 't1978', 't1978', 'T', 'l', 't', 'T'], true).map((p, i) => (i === 0 ? { ...p, hero: true } : p)),
  ...row('harbour-ne', 'x', -45, -130.8, S, ['t1931', 't1931', 't1931'], true),
  ...row('harbour-s', 'x', -152, -91.2, N, ['T', 't', 'l', 't1984', 't1984', 'l', 'T', 't', 't', 'l', 'T'], true),
  ...row('harbour-se', 'x', 27, -91.2, N, ['t', 'l', 'T', 't', 'T'], true),
  // the main street, west side
  ...row('main-w0', 'z', -163, 92.2, E, ['t'], true),
  ...row('main-w1', 'z', -216, 92.2, E, ['T', 't'], true, -8).map((p) => (p.until === undefined ? { ...p, until: 1920 } : p)),
  ...row('main-w2', 'z', -232, 92.2, E, ['l', 'T'], true, -8),
  // (three houses go in 1960 for the joint concrete row of shops: FIREBREAK in town/lots.ts)
  ...row('main-w3', 'z', -272, 92.2, E, ['t1960', 'l'], true, -8).map((p) => (p.until === undefined ? { ...p, until: 1960 } : p)),
  ...row('main-w4', 'z', -288, 92.2, E, ['t1960', 'T1992', 'T'], false, -8).map((p) => ({ ...p, since: 1870, lag: 0.88 })),
  // the main street, east side
  ...row('main-e0', 'z', -112.5, 131.8, W, ['T', 'l', 't', 'l'], true),
  ...row('main-e1', 'z', -170, 131.8, W, ['T', 't', 'l', 't1969', 't1969', 'T'], true),
  ...row('main-e2', 'z', -238, 131.8, W, ['T', 'l', 't'], true),
  // the second street, west and east sides
  ...row('second-w0', 'z', -112.5, 159.8, E, ['t', 't1988', 't1988', 'l'], false),
  ...row('second-w1', 'z', -170, 159.8, E, ['l', 'T', 't1975', 't1975', 't', 'T'], false),
  ...row('second-w2', 'z', -238, 159.8, E, ['t', 'T', 'l'], false),
  ...row('second-e1', 'z', -172, 196.2, W, ['l'], false),
  // the highway south of the bridge, from the later 17th century
  ...row('south-w', 'z', 28, 68.5, E, ['T', 't', 'l1966', 't', 'T1997', 't', 'l'], false).map((p) => ({ ...p, since: 1650 })),
  ...row('south-e', 'z', 28, 107.5, W, ['l', 'T', 't', 't1966', 'T'], false).map((p) => ({ ...p, since: 1650 })),
  // station road, from the 1890s
  ...row('station-w', 'z', -290, 248.8, E, ['T', 'T', 'T1990', 'T1990', 'T'], false, -8).map((p) => ({ ...p, since: 1895 })),
  // small detached houses on ground where two old ones stood
  ...estate([[-91, -124.6, S], [-124, -97.4, N], [125.6, -142, W], [166.6, -100.8, E], [166.6, -150, E], [34, -301.2, N]], 1979).map((p, i) => ({ ...p, lag: [0.12, 0.2, 0.05, 0.3, 0.06, 0.1][i] })),
  // the estates by the slab school, and the lane south of the river
  ...[323, 336, 349, 362, 375, 388, 401, 414, 427, 440, 453].flatMap((x, i) =>
    estate([
      [x, -273.4, N],
      [x + 4, -296.6, S],
      ...(i % 5 === 3 ? [] : ([[x, -313.4, N]] as [number, number, number][])),
      ...(i % 4 === 2 ? [] : ([[x + 4, -336.6, S]] as [number, number, number][])),
    ]),
  ),
  ...[131, 144, 157, 170, 183].flatMap((x) => estate([[x, 88.4, S], [x, 111.6, N]])),
];

// ================================================================== the plots

export const plots: Plot[] = [
  // ------------------------------------------------ the castle, the harbour and the gate
  plot('castle', 'castle', CASTLE.x, CASTLE.z, S, { hero: true }),
  plot('gate', 'town-gate', GATE.x, GATE.z, S, { hero: true, since: FOUNDED, lag: 0, keep: 'masugata-gate' }),
  plot('gate', 'village-gate', 8, 120, S, { until: 1612, skip: ['masugata-gate'] }),
  plot('gate', 'ward-gate', X.main, -299, S, { since: 1700, lag: 0.02, until: 1868, skip: ['masugata-gate'] }),
  plot('gate', 'fire-tower', X.moatStreet, -140, S, { since: 1928, lag: 0, until: 1975, skip: ['fire-station'] }),
  plot('gate', 'fire-station', 249.5, -268, E, { since: 1965, lag: 0, keep: 'fire-station' }),
  plot('gate', 'flood-gate', -217, 0, E, { since: 2004, lag: 0 }),

  plot('station', 'landing', -215, -38, E, { since: 850, lag: 0, until: FOUNDED + 7, skip: ['castle-harbour'] }),
  plot('station', 'harbour', -215, -111, E, { since: FOUNDED + 7, lag: 0, until: 1905, skip: ['lake-station', 'through-station'] }),
  plot('station', 'lake-station', -220, -360, E, { since: 1882, lag: 0, keep: 'lake-station' }),
  plot('station', 'station', 289, -184, W, { hero: true, since: 1889, lag: 0, skip: ['shinkansen'] }),
  plot('station', 'shinkansen', 533.5, -180, W, { since: 1964, lag: 0, keep: 'shinkansen' }),

  // ------------------------------------------------ bridges
  plot('bridge', 'great-bridge', X.main - 24, 0, S, { hero: true, lag: 0 }),
  plot('bridge', 'south-bridge', -60, 0, S, { since: 1650, lag: 0.15, skip: ['plank-bridge'] }),
  plot('bridge', 'station-bridge', X.station, 0, S, { since: 1924, lag: 0 }),

  // ------------------------------------------------ the great houses
  plot('residence', 'lord', 120, 52, W, { hero: true, since: 100, lag: 0, until: FOUNDED }),
  plot('residence', 'samurai-1', -71, -206.5, S, { since: 1610, lag: 0.05, skip: ['stroll-garden', 'vories-house'] }),
  plot('residence', 'samurai-2', -27, -206.5, S, { since: 1610, lag: 0.2, skip: ['stroll-garden', 'vories-house'] }),
  plot('residence', 'samurai-3', 23.2, -206.5, S, { since: 1610, lag: 0.12, until: 1798, skip: ['stroll-garden', 'vories-house'] }),
  plot('residence', 'samurai-4', 24, -282.8, N, { since: 1610, lag: 0.35, skip: ['stroll-garden', 'vories-house'] }),
  plot('residence', 'stroll-garden', -48, -271.5, N, { since: 1679, lag: 0, keep: 'stroll-garden' }),
  plot('residence', 'architect', 10, -294.8, N, { since: 1931, lag: 0 }),

  // ------------------------------------------------ shrine, temples, stage
  plot('shrine', 'shrine', 230, -440, S, { hero: true }),
  plot('temple', 'old-temple', 172, 100, S, { since: 670, lag: 0, until: 1090 }),
  plot('temple', 'hill-temple', 355, -440, S, { since: 1096, lag: 0, keep: 'wayo-hall' }),
  plot('temple', 'zen-temple', 140, -428, S, { since: 1400, lag: 0, keep: 'zen-temple' }),
  plot('temple', 'parish-temple', 146, -287.8, S, { hero: true, since: 1650, lag: 0, skip: ['hill-hall', 'wayo-hall', 'zen-temple'] }),
  plot('temple', 'parish-temple-2', 194, -287.8, S, { since: 1650, lag: 0.08, keep: 'parish-temple' }),
  plot('theatre', 'shrine-stage', 190, -425, S, { since: 1350, lag: 0, keep: 'noh-stage' }),
  plot('theatre', 'float-store', 91.2, -197, E, { since: 1770, lag: 0, keep: 'float-store' }),
  plot('theatre', 'playhouse', 197.2, -98, W, { since: 1835, lag: 0, keep: 'playhouse' }),
  plot('theatre', 'cinema', 197.2, -203.6, W, { hero: true, since: 1936, lag: 0, keep: 'cinema' }),
  plot('theatre', 'pachinko', 125, 343, N, { since: 1979, lag: 0, skip: ['culture-hall'] }),
  plot('theatre', 'culture-hall', 425, -67.5, N, { since: 1988, lag: 0 }),

  // ------------------------------------------------ government and schools
  plot('office', 'tomb', TOMB.x, TOMB.z, S, { since: 360, lag: 0, keep: 'keyhole-tomb' }),
  plot('office', 'district-office', 116, 102, W, { since: 710, lag: 0, until: 960 }),
  plot('office', 'town-office', 84.2, -136.6, E, { hero: true, since: 1610, lag: 0, keep: 'town-hall' }),
  plot('office', 'city-hall', 244.5, -90, E, { since: 1967, lag: 0, keep: 'city-hall' }),
  plot('office', 'timber-city-hall', 347.7, -126.5, S, { since: 2023, lag: 0 }),
  plot('school', 'domain-school', 23.2, -204.5, S, { hero: true, since: 1799, lag: 0, keep: 'tower-school' }),
  plot('school', 'girls-school', -47, -206.5, S, { since: 1937, lag: 0, keep: 'vories-school' }),
  plot('school', 'long-school', 425, -70.2, N, { since: 1908, lag: 0, until: 1985, skip: ['vories-school', 'slab-school'] }),
  plot('school', 'slab-school', 428.5, -224, S, { since: 1966, lag: 0, keep: 'slab-school' }),
  plot('school', 'hill-museum', 464, -451, S, { since: 1997, lag: 0 }),

  // ------------------------------------------------ trade
  plot('market', 'old-market', 69.5, 37, E, { since: 760, lag: 0, until: FOUNDED + 4, struck: struck.wars }),
  plot('market', 'market-1', 10, -92.2, N, { hero: true, since: FOUNDED + 4, lag: 1.35, skip: ['department-store'], keep: 'arcade' }),
  plot('market', 'market-2', -2.5, -129.8, S, { since: FOUNDED, lag: 0.02, skip: ['department-store'], keep: 'arcade' }),
  plot('market', 'market-3', 23.5, -129.8, S, { since: FOUNDED, lag: 0.3, skip: ['department-store'], keep: 'arcade' }),
  plot('market', 'market-4', -16, -92.2, N, { since: FOUNDED, lag: 0.12, skip: ['department-store'], keep: 'arcade' }),
  plot('market', 'market-5', -42, -92.2, N, { since: FOUNDED, lag: 0.45, keep: 'plastered-shop' }),
  plot('market', 'department-store', -35.5, -129.8, S, { since: 1933, lag: 0, until: 1990, skip: ['arcade'] }),
  plot('market', 'shopping-centre', 0, 272, S, { since: 1996, lag: 0 }),
  plot('bank', 'merchant-house', -149, -131.8, S, { hero: true, since: 1706, lag: 0, keep: 'merchant-house' }),
  plot('bank', 'national-bank', 46.5, -131.8, S, { since: 1706, lag: 0.12, skip: ['black-bank', 'post-office'], keep: 'column-bank' }),
  plot('bank', 'post-office', 91.2, -220, E, { since: 1921, lag: 0, keep: 'post-office' }),
  plot('bank', 'black-bank', 241, -204.8, S, { since: 1900, lag: 0, skip: ['post-office', 'column-bank', 'glass-bank'] }),
  plot('bank', 'glass-bank', 250.5, -235, E, { since: 1968, lag: 0, keep: 'glass-bank' }),

  // ------------------------------------------------ inns
  plot('inn', 'post-station', 67, 122, E, { since: 720, lag: 0, until: 1000 }),
  plot('inn', 'honjin', 145.8, -204, W, { hero: true, since: 1635, lag: 0, keep: 'honjin' }),
  plot('inn', 'harbour-inn', -183.5, -131.8, S, { since: 1700, lag: 0.05, keep: 'hatago' }),
  plot('inn', 'main-street-inn', 91.2, -256, E, { since: 1700, lag: 0.3, keep: 'hatago' }),
  plot('inn', 'temple-street-inn', 197.2, -232.4, W, { since: 1700, lag: 0.6, keep: 'hatago' }),
  plot('inn', 'tea-house', -215, -45, E, { since: 1790, lag: 0, keep: 'tea-house' }),
  plot('inn', 'station-inn', 247.5, -166, E, { since: 1890, lag: 0, until: 1996, skip: ['lake-hotel', 'resort-tower'] }),
  plot('inn', 'lake-hotel', -211, 95, E, { since: 1934, lag: 0, keep: 'lake-hotel' }),
  plot('inn', 'resort-tower', -207, 230, E, { since: 1989, lag: 0 }),

  // ------------------------------------------------ workshops, mills, factories
  plot('works', 'bronze-yard', -80, 60, S, { since: 40, lag: 0, until: 230 }),
  plot('works', 'kiln', 430, -419, S, { since: 690, lag: 0, until: 860 }),
  plot('works', 'harbour-brewery', -176, -91.2, N, { since: FOUNDED, lag: 0.25, keep: 'brewery' }),
  plot('works', 'second-brewery', 196.2, -146, W, { since: 1740, lag: 0.15, keep: 'brewery' }),
  plot('works', 'brick-mill', 341, -55, W, { hero: true, since: 1896, lag: 0, keep: 'brick-mill' }),
  plot('works', 'rayon-works', 424.5, -136, S, { since: 1927, lag: 0, struck: struck.raid, keep: 'paddy-factory' }),
  plot('works', 'second-factory', 354, 283.8, S, { since: 1976, lag: 0.5, keep: 'paddy-factory' }),
  plot('works', 'clean-plant', 590, -65, N, { since: 1991, lag: 0 }),

  // ------------------------------------------------ rows and flats
  ...(
    [
      ['foot-n1', 5, -54, S, 0.1, 'foot-soldiers-row'], ['foot-n2', 31, -54, S, 0.3, 'rented-row'], ['foot-n3', 57, -54, S, 0.55, 'rented-row'],
      ['foot-n4', 131, -54, S, 0.2, 'rented-row'], ['foot-n5', 157, -54, S, 0.7, 'foot-soldiers-row'], ['foot-n6', 183, -54, S, 0.45, 'rented-row'],
      ['foot-s1', 31, -27.8, N, 0.4, 'foot-soldiers-row'], ['foot-s2', 57, -27.8, N, 0.05, 'rented-row'], ['foot-s3', 131, -27.8, N, 0.6, 'rented-row'], ['foot-s4', 157, -27.8, N, 0.25, 'foot-soldiers-row'],
    ] as [string, number, number, number, number, string][]
  ).map(([id, x, z, r, l, keep], i) => plot('nagaya', id, x, z, r, { since: FOUNDED, lag: l, keep, skip: ['back-tenement', 'mill-dormitory'], ...(i === 0 ? { hero: true } : {}), ...(id === 'foot-n6' || id === 'foot-s3' ? { until: id === 'foot-n6' ? 1972 : 1985 } : {}) })),
  plot('nagaya', 'back-tenement', 191.2, -98, W, { since: 1700, lag: 0.1, until: 1834 }),
  plot('nagaya', 'temple-tenement', 191.2, -202, W, { since: 1700, lag: 0.3, until: 1935, skip: ['mill-dormitory'] }),
  plot('nagaya', 'mill-dormitory', 341, -115.5, S, { since: 1895, lag: 0, skip: ['rented-row', 'danchi', 'stair-flats'], until: 1975 }),
  plot('nagaya', 'station-row', 253.5, -138, E, { since: 1925, lag: 0, until: firebreak1945.year }),
  plot('nagaya', 'danchi', 350, -217, S, { since: 1958, lag: 0, keep: 'danchi' }),
  plot('nagaya', 'stair-flats', 352, -177.6, N, { since: 1972, lag: 0, until: 2010 }),
  plot('nagaya', 'station-tower', 247.8, -138, E, { since: 2014, lag: 0 }),

  // ------------------------------------------------ farms
  plot('farm', 'farm-1', -95, 145.5, S, { hero: true, keep: 'thatch-farm' }),
  plot('farm', 'farm-2', -95, 186.6, N, { since: 740, lag: 0.05, skip: ['gate-farm'] }),
  plot('farm', 'farm-3', 435.5, 90, W, { since: 740, lag: 0.1, skip: ['gate-farm'] }),
  plot('farm', 'farm-4', 394.5, 130, E, { since: 1350, lag: 0.02, keep: 'gate-farm' }),
  plot('farm', 'farm-5', 66, -430, E, { since: 740, lag: 0.03, struck: struck.quake, skip: ['gate-farm'] }),
  plot('farm', 'farm-6', 66, -470, E, { since: 1350, lag: 0.12, skip: ['gate-farm', 'sheet-farm'] }),
  plot('farm', 'farm-7', -148.5, 215, E, { since: 1680, lag: 0.2, skip: ['gate-farm', 'sheet-farm'] }),
  plot('farm', 'farm-8', -112, 240, W, { since: 1680, lag: 0.35, skip: ['gate-farm'] }),
  plot('farm', 'village-farm-1', -12.6, 51, E, { since: 1350, lag: 0.04, skip: ['gate-farm'] }),
  plot('farm', 'village-farm-2', -12.6, 87.6, E, { since: 1350, lag: 0.1, keep: 'thatch-farm' }),
  plot('farm', 'village-farm-3', 28.6, 51, W, { since: 1350, lag: 0.02, skip: ['gate-farm', 'sheet-farm'] }),
  plot('farm', 'village-farm-4', 28.6, 87.6, W, { since: 1350, lag: 0.15, skip: ['gate-farm'] }),

  // ------------------------------------------------ houses
  ...oldHouses,
  ...houses,

  // ------------------------------------------------ the foot soldiers' lane fills up in the 20th century, and the street by the Shinkansen
  // (at the end, so that the plots above keep their seeds)
  plot('nagaya', 'lane-row', -171, -54, S, { since: 1927, lag: 0.15, keep: 'rented-row' }),
  plot('nagaya', 'lane-flats', -171, -29, N, { since: 1973, lag: 0.1, skip: ['station-tower'] }),
  ...estate([[-123, -52.6, S], [-110, -52.6, S], [-97, -52.6, S], [-84, -52.6, S], [-40, -52.6, S], [-27, -52.6, S], [-93, -29.4, N], [-80, -29.4, N], [-14, -29.4, N], [-1, -29.4, N], [177, -52.6, S], [125, -29.4, N], [497.5, -83, W], [497.5, -70, W]], 1979).map((p, i) => ({ ...p, lag: [0.04, 0.16, 0.08, 0.3, 0.12, 0.05, 0.22, 0.1, 0.06, 0.4, 0.05, 0.18, 0.09, 0.26][i] })),
];
