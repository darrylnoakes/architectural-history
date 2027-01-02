import type { Lineage, Plot } from '@ah/kit';
import home from './lineages/home';
import tenement from './lineages/tenement';
import palazzo from './lineages/palazzo';
import work from './lineages/work';
import osteria from './lineages/osteria';
import market from './lineages/market';
import officina from './lineages/officina';
import { bank, crossing, south, west } from './town/plan';

const E = Math.PI / 2; // front faces east (+x)
const W = -Math.PI / 2; // front faces west (-x)
const S = 0; // front faces south (+z)
const N = Math.PI; // front faces north (-z)
/** Front faces the consular road north of the gate from its east side: west, and a little north. */
const ALONG_ROAD = W - Math.atan2(8.7, 78);

/**
 * The city plan. World axes: +x east, +z south. The cardo runs north-south along x = 0 and the
 * decumanus east-west along z = 0; the river passes the town in a long bend, z 96 at the old bridge and 81 at the ends
 * of the walls. The land and the river are in `town/plan.ts`, the streets in `town/roads.ts`. What stands on the water
 * asks the plan for its place (`bank`, `crossing`), and the suburbs whose streets bow are laid out straight here and
 * bent with them (`south`, `west`).
 *
 * An Italian city keeps what it builds. So where England's plots mostly rebuild in turn, most plots
 * here stop at some point (`keep`) and stand from then on as survivors, and the later stages of each
 * lineage appear on new plots (`since`): the villas outside the gate, the quarter of united Italy
 * beyond the river, the housing estates at the edge. `lag` makes a plot adopt each type late, but
 * always within the years it was really being built. The rules that keep every year of every plot
 * plausible are in `plotSchedule` (packages/engine/src/time.ts).
 *
 * The first list is the city as it stood until about 1880, with the first buildings of each later
 * story. After it (`lots`) the city grows outward on new ground, the old centre unchanged, much as a
 * provincial capital of central Italy did: the quarter by the station from the 1880s, the villini
 * outside the north gate from 1905, the housing institute's suburb west of the west gate from 1926,
 * the factories down the river, and from the mid 1950s the INA-Casa neighbourhoods and the palazzine
 * of the boom, which by 1980 cover more ground than everything before them, out to the tangenziale.
 * East of the road south an engineering works stands by the tracks from 1906; from 1970 an artisans'
 * zone of small firms' sheds grows along the lane to it and down to the ring road, and from the mid
 * 1980s the fields beside it fill with cooperative flats, terraced villette, a shopping centre and,
 * in 2008, a logistics warehouse. The last decades add low-energy and social housing blocks and two villas.
 */
/** Where a plot with its back to the river stands, and a bridge across it. */
const onBank = (x: number, side: 1 | -1, off = 11) => bank(x, side, off);
const across = (x: number) => {
  const { ends: _, ...at } = crossing(x);
  return at;
};

export const plots: Plot[] = [
  // --- the seat of power: on the north side of Piazza Grande, with the fountain in front of it
  // (the old palace goes from the lord's works of 1480 straight to its restoration; the offices of
  // united Italy, the party and the region are separate buildings on their own ground, built without
  // the palace because they are not on the main plot)
  { id: 'power', lineage: 'power', x: 32, z: -73, rotY: S, seed: 11, hero: true, skip: ['prefecture', 'casa-del-fascio', 'regional-offices'] },
  { id: 'prefettura', lineage: 'power', x: 119, z: -60, rotY: E, seed: 12, since: 1885, keep: 'prefecture' },
  { id: 'casa-del-fascio', lineage: 'power', x: 110, z: 155.5, rotY: N, seed: 34, since: 1934, keep: 'casa-del-fascio' },
  { id: 'regione', lineage: 'power', x: 86, z: 163.5, rotY: N, seed: 35, since: 1975, keep: 'regional-offices' },
  { id: 'fountain', lineage: 'fountain', x: 32, z: -28, rotY: S, seed: 13, hero: true, keep: 'civic-fountain' },
  { id: 'fountain-2', lineage: 'fountain', x: -38, z: -17, rotY: S, seed: 36, since: 1643 },

  // --- the temple, then the cathedral, on its own square west of the cardo
  { id: 'duomo', lineage: 'duomo', x: -54, z: -60, rotY: S, seed: 14, hero: true },

  // --- markets: the loggia in the old market square, the arcade by the cathedral, the market hall beyond the river
  { id: 'market', lineage: 'market', x: -46, z: 55, rotY: S, seed: 15, hero: true, keep: 'renaissance-loggia' },
  { id: 'galleria', lineage: 'market', x: -90.5, z: -16.5, rotY: S, seed: 16, since: 1877, keep: 'galleria' },
  { id: 'market-hall', lineage: 'market', x: -76, z: 152.5, rotY: N, seed: 17, since: 1936, skip: ['centro-commerciale'] },

  // --- work: the mills on the north bank, the factories on the south
  { id: 'works', lineage: 'work', ...onBank(60, -1), seed: 18, hero: true, keep: 'hydro-plant' },
  { id: 'factory', lineage: 'work', x: -90, z: 119, rotY: S, seed: 19, since: 1926 },

  // --- three bridges: the old one, rebuilt as it was; the boulevard bridge downstream; the footbridge upstream
  { id: 'bridge', lineage: 'bridge', ...across(0), seed: 20, hero: true, skip: ['iron-bridge'], keep: 'rebuilt-bridge' },
  { id: 'new-bridge', lineage: 'bridge', ...across(146), seed: 21, since: 1880, skip: ['rebuilt-bridge'], keep: 'concrete-bridge' },
  { id: 'footbridge', lineage: 'bridge', ...across(-36), seed: 22, since: 2008 },

  // --- spectacle: the amphitheatre that becomes houses, the theatre, and the halls of the twentieth century
  // (the amphitheatre is built in AD 70 on open ground inside the wall; the Etruscan tomb that begins the lineage stands
  // outside the town, as tombs did: plot `necropoli`, at the end of this list)
  { id: 'arena', lineage: 'spectacle', x: -112, z: 24, rotY: N, seed: 23, hero: true, since: 70, keep: 'arena-houses' },
  { id: 'theatre', lineage: 'spectacle', x: 101, z: -23.5, rotY: S, seed: 24, since: 1585, keep: 'opera-house' },
  { id: 'cinema', lineage: 'spectacle', x: 166, z: -50, rotY: W, seed: 25, since: 1911, keep: 'liberty-cinema' },
  { id: 'stadium', lineage: 'spectacle', x: -128, z: 159.5, rotY: N, seed: 37, since: 1932, keep: 'stadium' },
  { id: 'sports-hall', lineage: 'spectacle', x: 169, z: 38, rotY: W, seed: 38, since: 1957, keep: 'sports-hall' },
  { id: 'auditorium', lineage: 'spectacle', x: -172, z: 159.5, rotY: N, seed: 39, since: 2002 },

  // --- food, drink and a bed
  { id: 'osteria', lineage: 'osteria', x: 16.5, z: 37, rotY: W, seed: 26, hero: true, skip: ['posting-inn', 'grand-cafe', 'grand-hotel', 'bar-and-pensione'] },
  { id: 'caffe', lineage: 'osteria', x: 69.5, z: -28, rotY: W, seed: 27, since: 1740, keep: 'grand-cafe' },
  { id: 'grand-hotel', lineage: 'osteria', x: 37, z: 164, rotY: W, seed: 28, since: 1898, keep: 'grand-hotel' },
  // (its tables out on the pavement of the viale, so that the yard behind stops at the top of the river bank)
  { id: 'bar', lineage: 'osteria', x: -60, z: 120.4, rotY: S, seed: 29, since: 1958, keep: 'bar-and-pensione' },

  // --- gates: north on the cardo, east and west on the decumanus (the river and the bridge guard the
  // south). All three change with the wall between them, which is drawn by the site (`site.ts`): the
  // west gate keeps its medieval tower when the bastions go up, and when the walls come down after 1870
  // the north-western stretch survives with the north gate, while the east gate is left alone on the
  // new boulevard.
  { id: 'gate-north', lineage: 'walls', x: 0, z: -128, rotY: N, seed: 30, hero: true, keep: 'bastion-gate' },
  { id: 'gate-east', lineage: 'walls', x: 146, z: 0, rotY: E, seed: 31 },
  { id: 'gate-west', lineage: 'walls', x: -150, z: 0, rotY: W, seed: 32, keep: 'communal-gate' },

  // --- the railway
  { id: 'station', lineage: 'station', x: 0, z: 184, rotY: N, seed: 33, hero: true },

  // --- the palazzo: three in the centre that stop at different centuries, and the villas outside
  { id: 'palazzo', lineage: 'palazzo', x: 40, z: 19, rotY: N, seed: 41, hero: true, keep: 'baroque-palazzo' },
  { id: 'palazzo-2', lineage: 'palazzo', x: -44, z: 19, rotY: N, seed: 42, since: 1130, lag: 0.3, keep: 'gothic-palazzo' },
  { id: 'palazzo-3', lineage: 'palazzo', x: 66, z: 18.5, rotY: N, seed: 43, since: 1320, lag: 0.45, keep: 'renaissance-palazzo' },
  { id: 'villa', lineage: 'palazzo', x: -18.5, z: -165, rotY: E, seed: 44, since: 1790, keep: 'neoclassical-villa' },
  { id: 'villino', lineage: 'palazzo', x: -40, z: 154.5, rotY: N, seed: 45, since: 1905, keep: 'liberty-villa' },
  // (the two on the east side stand square to the consular road, which leaves the gate a little east of
  // north: the first clear of the foot of the kept gate's glacis, the second with two cypresses of the
  // old avenue left standing in its front garden)
  { id: 'villa-moderna', lineage: 'palazzo', x: 19, z: -164.1, rotY: ALONG_ROAD, seed: 46, since: 1936, keep: 'rationalist-villa' },
  { id: 'villa-oggi', lineage: 'palazzo', x: 22.6, z: -196.3, rotY: ALONG_ROAD, seed: 47, since: 2008 },

  // --- the family home: rows along the cardo and the decumanus, each stopping where its luck ran out
  { id: 'home-1', lineage: 'home', x: -14.5, z: 27, rotY: E, seed: 51, hero: true, keep: 'renaissance-house' },
  { id: 'home-2', lineage: 'home', x: -14.5, z: 13, rotY: E, seed: 52, lag: 0.3, skip: ['garden-apartment', 'house-in-ruins'], keep: 'casa-a-schiera' },
  { id: 'home-3', lineage: 'home', x: -14.5, z: 41, rotY: E, seed: 53, lag: 0.2, keep: 'baroque-townhouse' },
  { id: 'home-4', lineage: 'home', x: -14.5, z: 67, rotY: E, seed: 54, since: -200, lag: 0.4, keep: 'renaissance-house' },
  { id: 'home-5', lineage: 'home', x: 14.5, z: 13, rotY: W, seed: 55, lag: 0.15, skip: ['garden-apartment', 'house-in-ruins'], keep: 'baroque-townhouse' },
  { id: 'home-6', lineage: 'home', x: 14.5, z: 67, rotY: W, seed: 56, since: -200, lag: 0.5, keep: 'casa-a-schiera' },
  { id: 'home-7', lineage: 'home', x: -14.5, z: -16, rotY: E, seed: 57, lag: 0.25, keep: 'umbertine-apartments' },
  { id: 'home-8', lineage: 'home', x: -14.5, z: -30, rotY: E, seed: 58, lag: 0.1, skip: ['garden-apartment', 'house-in-ruins'], keep: 'renaissance-house' },
  { id: 'home-9', lineage: 'home', x: -14.5, z: -44, rotY: E, seed: 59, since: -550, lag: 0.35, keep: 'baroque-townhouse' },
  { id: 'home-10', lineage: 'home', x: -14.5, z: -58, rotY: E, seed: 60, since: -200, lag: 0.45, skip: ['garden-apartment', 'house-in-ruins'], keep: 'casa-a-schiera' },
  { id: 'home-11', lineage: 'home', x: -14.5, z: -72, rotY: E, seed: 61, since: 100, lag: 0.2, keep: 'renaissance-house' },
  { id: 'home-12', lineage: 'home', x: 14.5, z: -106, rotY: W, seed: 62, since: 1200, lag: 0.5, keep: 'baroque-townhouse' },
  { id: 'home-13', lineage: 'home', x: 88, z: 14.5, rotY: N, seed: 63, since: 100, lag: 0.3, keep: 'umbertine-apartments' },
  { id: 'home-14', lineage: 'home', x: 102, z: 14.5, rotY: N, seed: 64, since: 1200, lag: 0.6, keep: 'baroque-townhouse' },
  { id: 'home-15', lineage: 'home', x: -78, z: 14.5, rotY: N, seed: 65, since: -200, lag: 0.3, skip: ['garden-apartment', 'house-in-ruins'], keep: 'renaissance-house' },
  { id: 'home-16', lineage: 'home', x: -114, z: -14.5, rotY: S, seed: 66, since: 1200, lag: 0.4, keep: 'casa-a-schiera' },
  { id: 'home-17', lineage: 'home', x: -128, z: -14.5, rotY: S, seed: 67, since: 1480, lag: 0.5, keep: 'baroque-townhouse' },
  { id: 'home-18', lineage: 'home', x: 95, z: 66.6, rotY: N, seed: 68, since: 1200, lag: 0.7, keep: 'umbertine-apartments' },
  // beyond the river: the quarter of united Italy, then the boom
  { id: 'home-19', lineage: 'home', x: -14.5, z: 124, rotY: E, seed: 69, since: 1885, lag: 0.1, keep: 'umbertine-apartments' },
  { id: 'home-20', lineage: 'home', x: 14.5, z: 124, rotY: W, seed: 70, since: 1885, lag: 0.4, keep: 'umbertine-apartments' },
  { id: 'home-21', lineage: 'home', x: -14.5, z: 148.5, rotY: E, seed: 71, since: 1962, lag: 0.2, keep: 'palazzina' },
  { id: 'home-22', lineage: 'home', x: 14.5, z: 148.5, rotY: W, seed: 72, since: 1962, lag: 0.5, keep: 'palazzina' },
  { id: 'home-23', lineage: 'home', x: 55.5, z: 150.5, rotY: N, seed: 73, since: 2016 },

  // --- the tenement: by the mills, then the estates of each generation of public housing
  { id: 'tenement', lineage: 'tenement', x: 44, z: 43.5, rotY: S, seed: 81, hero: true, keep: 'raised-row' },
  { id: 'tenement-2', lineage: 'tenement', x: 90, z: 41.6, rotY: S, seed: 82, since: -300, lag: 0.3, keep: 'workers-row' },
  { id: 'ringhiera', lineage: 'tenement', x: 40, z: 122.5, rotY: S, seed: 83, since: 1880, keep: 'casa-di-ringhiera' },
  { id: 'case-popolari', lineage: 'tenement', x: 70, z: 122.5, rotY: S, seed: 84, since: 1926, keep: 'case-popolari' },
  { id: 'ina-casa', lineage: 'tenement', x: 100, z: 122.5, rotY: S, seed: 85, since: 1954, keep: 'ina-casa' },
  { id: 'megastructure', lineage: 'tenement', x: 205, z: -13.5, rotY: S, seed: 86, since: 1978, keep: 'megastructure' },
  { id: 'social-housing', lineage: 'tenement', x: 205, z: 13.5, rotY: N, seed: 87, since: 2018 },
];

// ================================================================ the city grows
// From the 1880s the old city stops growing inside its walls and the new one is built round it, on
// new ground: the quarter of united Italy by the station, the villini outside the north gate, the
// public housing of the 1920s and 1950s and the private blocks of the boom west of the west gate and
// beyond the railway, the factories down the river. Each lot below is first built on in its year, as
// the stage named, and stops there (`keep`) unless it says otherwise.

const LINEAGES: Record<string, Lineage> = { home, tenement, palazzo, work, osteria, market, officina };

/**
 * The plot opens in `year` and takes up `stage` that same year: it lags behind that stage's fashion
 * by just the right amount (see `plotSchedule` in packages/engine/src/time.ts).
 */
function builtIn(lineage: string, stage: string, year: number): { since: number; lag: number } {
  const stages = LINEAGES[lineage].stages;
  const i = stages.findIndex((s) => s.def.id === stage);
  if (i < 0) throw new Error(`no stage ${stage} in ${lineage}`);
  const st = stages[i];
  const window = (st.builtUntil ?? stages[i + 1]?.from ?? 2025) - st.from;
  if (year < st.from || year > st.from + window) throw new Error(`${stage} was not being built in ${year}`);
  return { since: year, lag: window > 0 ? (year - st.from) / window : 0 };
}

const FILANDA = onBank(261, 1);
let seed = 400;
/** One lot: where it is, which way it faces, what is first built on it and when; `more` overrides the rest. */
type Lot = [x: number, z: number, rotY: number, stage: string, year: number, more?: Partial<Plot>];
function lots(prefix: string, lineage: string, list: Lot[], lay?: (x: number, z: number, rotY: number) => { x: number; z: number; rotY: number }): Plot[] {
  return list.map(([x, z, rotY, stage, year, more], i) => ({
    id: `${prefix}-${i + 1}`,
    lineage,
    ...(lay ? lay(x, z, rotY) : { x, z, rotY }),
    seed: seed++,
    ...builtIn(lineage, stage, year),
    keep: stage,
    ...more,
  }));
}

const UMB = 'umbertine-apartments';
const PAL = 'palazzina';
const LOW = 'low-energy-flats';

plots.push(
  // ---------------------------------------------------------------- 1880 to 1914: the quarter by the station
  // East of the boulevard bridge, between the river and the railway: a grid of apartment houses on the
  // new viale and the cross streets, gallery tenements for the railwaymen and mill hands along the
  // tracks, and a silk-reeling mill on the river bank. A few lots wait for the boom, and one block is
  // pulled down for a palazzina in the 1970s.
  ...lots('umbertino', 'home', [
    // the north side of the viale, backing onto the river
    [160, 121.5, S, UMB, 1887],
    [174, 121.5, S, UMB, 1893],
    [188, 121.5, S, UMB, 1899],
    [202, 121.5, S, PAL, 1964],
    [232, 121.5, S, UMB, 1890],
    [288, 121.5, S, UMB, 1905],
    // the south side of the viale
    [160, 150.5, N, UMB, 1886],
    [174, 150.5, N, UMB, 1888],
    [188, 150.5, N, UMB, 1891],
    [202, 150.5, N, UMB, 1896],
    [232, 150.5, N, UMB, 1894],
    [246, 150.5, N, UMB, 1898],
    [260, 150.5, N, UMB, 1902, { keep: PAL }],
    [274, 150.5, N, UMB, 1907],
    [288, 150.5, N, UMB, 1911],
    // Via della Ferrovia, along the tracks
    [259, 169.5, S, UMB, 1904],
    [273, 169.5, S, UMB, 1909],
    [287, 169.5, S, PAL, 1967],
  ]),
  ...lots('ferrovia', 'tenement', [
    [166, 170.5, S, 'casa-di-ringhiera', 1889],
    [194, 170.5, S, 'casa-di-ringhiera', 1895],
    [238, 170.5, S, 'casa-di-ringhiera', 1901],
  ]),
  // (its back on the bank, square to the river where it starts to bend)
  ...lots('filanda', 'work', [[FILANDA.x, FILANDA.z, FILANDA.rotY, 'filanda', 1886]]),

  // ---------------------------------------------------------------- 1905 to 1942: the villini
  // Outside the north gate, on a street of villas west of the consular road: Stile Liberty before the
  // Great War, white Rationalism in the late 1930s. In the boom some gardens are built over with
  // palazzine and one villa is pulled down for one; the last lots, at the foot of the hills, get
  // houses of today.
  ...lots('villino', 'palazzo', [
    [-20, -222, S, 'liberty-villa', 1906],
    [-48, -188, N, 'liberty-villa', 1909],
    [-50, -222, S, 'liberty-villa', 1912, { until: 1964 }],
    [-78, -188, N, 'liberty-villa', 1915],
    [-80, -222, S, 'liberty-villa', 1919],
    [-108, -188, N, 'rationalist-villa', 1937],
    [-110, -222, S, 'rationalist-villa', 1939],
    [-138, -188, N, 'rationalist-villa', 1941],
    [-200, -222, S, 'contemporary-villa', 2011],
    [-198, -188, N, 'contemporary-villa', 2019],
  ]),
  ...lots('villini-palazzina', 'home', [
    [-50, -222, S, PAL, 1965],
    [-140, -222, S, PAL, 1963],
    [-168, -188, N, PAL, 1967],
    [-170, -222, S, PAL, 1970],
  ]),

  // ---------------------------------------------------------------- 1926 to 1940: public housing outside the west gate
  // The housing institute's garden suburb north of the road: courtyard blocks in the modest
  // barocchetto of the 1920s and 1930s, finished off after the war in the INA-Casa manner.
  ...lots('borgata', 'tenement', [
    [-252, -47, N, 'case-popolari', 1927],
    [-252, -73, S, 'case-popolari', 1929],
    [-280, -47, N, 'case-popolari', 1931],
    [-280, -73, S, 'case-popolari', 1933],
    [-328, -47, N, 'case-popolari', 1935],
    [-328, -73, S, 'case-popolari', 1937],
    [-356, -47, N, 'case-popolari', 1939],
    [-356, -73, S, 'ina-casa', 1955],
    [-384, -47, N, 'ina-casa', 1958],
    [-384, -73, S, 'ina-casa', 1961],
  ], west),

  // ---------------------------------------------------------------- 1926 to 1975: the factories down the river
  // On the flat ground across the river, downstream and downwind, where there is room for a siding: a car factory of the
  // 1920s, and two light-industry works of the economic miracle, one of them reused in the 2010s.
  ...lots('industria', 'work', [
    [489, 88, -1.369, 'car-factory', 1929],
    [497.5, 137, -1.45, 'glass-factory', 1960, { keep: undefined }],
    [441.5, 76, 1.772, 'glass-factory', 1966],
  ]),

  // ---------------------------------------------------------------- 1954 to 1980: the boom
  // An INA-Casa neighbourhood on a loop of road between the western road and the river.
  ...lots('ina', 'tenement', [
    [-281.9, 54.9, 0.178, 'ina-casa', 1954],
    [-311.5, 60.2, 0.178, 'ina-casa', 1955],
    [-277.5, 79.5, -2.964, 'ina-casa', 1956],
    [-307, 84.8, -2.964, 'ina-casa', 1957],
    [-364.4, 71.4, 0.252, 'ina-casa', 1958],
    [-391.5, 78.3, 0.252, 'ina-casa', 1959],
    [-358.2, 95.6, -2.89, 'ina-casa', 1960],
    [-385.3, 102.6, -2.89, 'ina-casa', 1962],
  ]),
  // Palazzine along the western road, both sides...
  ...lots('via-ovest', 'home', [
    [-260.2, 2.4, 0.154, PAL, 1962],
    [-278, 5.2, 0.154, PAL, 1966],
    [-295.8, 7.9, 0.154, PAL, 1969],
    [-333.3, 13.8, 0.154, PAL, 1972],
    [-357.9, 18.5, 0.278, PAL, 1975],
    [-377.1, 24, 0.278, PAL, 1978],
    [-273.4, 34.8, -2.987, PAL, 1963],
    [-349.1, 49.2, -2.863, PAL, 1976],
  ]),
  // ...and the eastern road beyond the sports hall, with two low-energy blocks of today
  ...lots('via-est', 'home', [
    [238.7, 17.6, 2.944, PAL, 1962],
    [255.9, 21, 2.944, PAL, 1965],
    [273, 24.4, 2.944, PAL, 1968],
    [244.8, -12.8, -0.197, PAL, 1963],
    [262, -9.4, -0.197, PAL, 1967],
    [279.1, -6, -0.197, PAL, 1973],
    [376.3, -5.4, -3.05, PAL, 1970],
    [392.2, -6.8, -3.05, PAL, 1974],
    [408.1, -8.3, -3.05, PAL, 1977],
    [373.5, -35.2, 0.092, LOW, 2017],
    [389.4, -36.7, 0.092, LOW, 2021],
  ]),
  // The viale carried on east to the factories, built up in the 1960s, with a bar on the corner.
  ...lots('viale-est', 'home', [
    [308, 121.5, S, PAL, 1963],
    [326, 121.5, S, PAL, 1966],
    [344, 121.5, S, PAL, 1974],
    [428, -40.5, 0.05, PAL, 1969],
    [308, 150.5, N, PAL, 1962],
    [322.5, 150.5, N, PAL, 1965],
  ]),
  ...lots('bar', 'osteria', [
    [342, 152.5, N, 'bar-and-pensione', 1961],
    [9, 224.5, N, 'bar-and-pensione', 1960],
  ]),
  // Beyond the railway, reached by a level crossing west of the station: INA-Casa blocks along the
  // tracks, then street after street of palazzine on Viale Europa and the streets behind it.
  ...lots('binari', 'tenement', [
    [-236, 221.5, N, 'ina-casa', 1955],
    [-208, 221.5, N, 'ina-casa', 1956],
    [-180, 221.5, N, 'ina-casa', 1957],
    [-152, 221.5, N, 'ina-casa', 1958],
    [-124, 221.5, N, 'ina-casa', 1960],
    [-96, 221.5, N, 'ina-casa', 1962],
  ], south),
  ...lots('oltre', 'home', [
    // Via dei Binari
    [-47, 222.5, N, PAL, 1963],
    [-29, 222.5, N, PAL, 1965],
    [-11, 222.5, N, PAL, 1968],
    [31, 222.5, N, PAL, 1964],
    // Viale Europa, north side
    [-146, 334.5, N, PAL, 1972],
    [-228, 245.8, S, PAL, 1963],
    [-210, 246.2, S, PAL, 1965],
    [-192, 247.5, S, PAL, 1966],
    [-174, 247.5, S, PAL, 1968],
    [-150, 247.5, S, PAL, 1970],
    [-132, 247.5, S, PAL, 1972],
    [-114, 247.5, S, PAL, 1973],
    [-96, 247.5, S, PAL, 1975],
    [-78, 247.5, S, PAL, 1977],
    [-40, 247.5, S, PAL, 1963],
    [-22, 247.5, S, PAL, 1964],
    [-4, 247.5, S, PAL, 1965],
    [14, 247.5, S, PAL, 1967],
    [62, 247.5, S, PAL, 1964],
    [80, 247.5, S, PAL, 1967],
    [98, 247.5, S, PAL, 1972],
    [116, 247.5, S, PAL, 1974],
    // Viale Europa, south side
    [-128, 334.5, N, PAL, 1974],
    [-228, 280, N, PAL, 1971],
    [-210, 278, N, PAL, 1975],
    [-192, 276.5, N, PAL, 1977],
    [-146, 276.5, N, PAL, 1969],
    [-128, 276.5, N, PAL, 1971],
    [-110, 276.5, N, PAL, 1973],
    [-92, 276.5, N, PAL, 1974],
    [-74, 276.5, N, PAL, 1976],
    [-40, 276.5, N, PAL, 1962],
    [-22, 276.5, N, PAL, 1963],
    [-4, 276.5, N, PAL, 1964],
    [14, 276.5, N, PAL, 1966],
    [62, 276.5, N, PAL, 1966],
    [80, 276.5, N, PAL, 1970],
    [98, 276.5, N, PAL, 1973],
    // the street behind
    [-146, 309.5, S, PAL, 1977],
    [-128, 309.5, S, PAL, 1979],
    [-40, 309.5, S, PAL, 1976],
    [-22, 309.5, S, PAL, 1978],
    [62, 309.5, S, PAL, 1975],
    [80, 309.5, S, PAL, 1979],
  ], south),

  // ---------------------------------------------------------------- 1978 to today: the edge
  // A housing megastructure at the edge of the fields, by the new tangenziale; then, after a long
  // pause, low-energy flats and social housing on the last open lots.
  ...lots('margine', 'tenement', [
    [-146, 369.5, N, 'megastructure', 1978],
    [-116, 369.5, N, 'social-housing-today', 2018],
    [-86, 369.5, N, 'social-housing-today', 2020],
    [-30, 369.5, N, 'social-housing-today', 2023],
  ], south),
  ...lots('margine-flats', 'home', [
    [-40, 334.5, N, LOW, 2016],
    [-22, 334.5, N, LOW, 2018],
    [-4, 334.5, N, LOW, 2020],
    [62, 334.5, N, LOW, 2017],
    [80, 334.5, N, LOW, 2022],
    [40, 370.5, N, LOW, 2019],
    [58, 370.5, N, LOW, 2024],
  ], south),

  // ---------------------------------------------------------------- 1906 to 2010: the works by the tracks and the south-east edge
  // East of the road south, between the railway and the tangenziale. An engineering works goes up in
  // 1906 just over the level crossing, its siding along the main line, and is still standing. From
  // 1970 the town lays out an artisans' zone along the lane to it and down a new road to the ring
  // road (via dell'Artigianato), where small firms put up their precast sheds; in the late 1980s the
  // fields between it and the road south become a PEEP zone of cooperative flats on via dei Tigli,
  // carried on east of the road south, and a close of terraced villette (via dei Ciliegi); a shopping
  // centre opens in 1993 on the corner where via dei Tigli meets the road south, backing onto the
  // ring road, and a logistics warehouse in 2008 where via dell'Artigianato reaches it.
  ...lots('officine', 'officina', [
    // (back to the main line: the siding runs along it from the station side)
    [200, 211, S, 'officine-meccaniche', 1906, { hero: true }],
  ]),
  ...lots('artigiani', 'officina', [
    // via delle Officine, backing onto the tracks
    [243, 211, S, 'capannone', 1971],
    [286, 211, S, 'capannone', 1974],
    // via dell'Artigianato, both sides
    [310.5, 254.5, E, 'capannone', 1977],
    [310.5, 296, E, 'capannone', 1983],
    [351, 234, W, 'capannone', 1988],
    // the estate east of the car factory, on the street laid out for it
    [498, 20, S, 'capannone', 1969],
    [541, 20.5, S, 'capannone', 1973],
    [552, 77, N, 'capannone', 1979],
  ]),
  // (its lorry gate at the south end of its front, nearest the ring road)
  ...lots('logistica', 'officina', [[362, 290, W, 'logistics-hub', 2008]]),
  ...lots('centro', 'market', [[147, 359, N, 'centro-commerciale', 1993]], south),
  ...lots('peep', 'tenement', [
    // via dei Tigli, north side, then the south side east of the shopping centre
    [147, 308.5, S, 'cooperative-flats', 1987],
    [177, 308.5, S, 'cooperative-flats', 1989],
    [207, 307.7, S, 'cooperative-flats', 1991],
    [237, 308.5, S, 'cooperative-flats', 1994],
    [200, 335.5, N, 'cooperative-flats', 1997],
    [230, 335.5, N, 'cooperative-flats', 2001],
    [260, 335.5, N, 'cooperative-flats', 2006],
  ], south),
  // (the street right at the front edge of each lot: the garage ramps are dug into the front yards)
  ...lots('villette', 'home', [
    // via dei Ciliegi, north side
    [160, 253.8, S, 'villette-a-schiera', 1985],
    [185, 253.8, S, 'villette-a-schiera', 1987],
    [210, 253.8, S, 'villette-a-schiera', 1989],
    [235, 253.8, S, 'villette-a-schiera', 1992],
    [260, 253.8, S, 'villette-a-schiera', 1995],
    // south side
    [160, 280.2, N, 'villette-a-schiera', 1990],
    [185, 280.2, N, 'villette-a-schiera', 1993],
    [210, 280.2, N, 'villette-a-schiera', 1997],
    [235, 280.2, N, 'villette-a-schiera', 2001],
    [260, 280.2, N, 'villette-a-schiera', 2005],
  ], south),
  // A third bridge, from the end of the avenue to the factories, so that the lorries need not go through the town.
  { id: 'ponte-nuovo', lineage: 'bridge', ...across(402), seed: 403, since: 1972, keep: 'concrete-bridge' },
  // The tomb that begins the spectacle lineage. Etruscans buried their dead outside the city, along the roads that
  // left it, and so does this town: a tumulus beside the road north, 130 m beyond the wall. It is never built over.
  // (Last in the list, with its own seed, so that no other plot's numbers change.)
  { id: 'necropoli', lineage: 'spectacle', x: 46, z: -258, rotY: W, seed: 402, keep: 'tumulus' },
);
