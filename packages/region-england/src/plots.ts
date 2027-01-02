import { riverField, type Lineage, type Plot } from '@ah/kit';
import { CAR_PARK_AT, E, N, RIVER, RIVER_HALF, S, STREETS, VIADUCT, W, beside } from './town/plan';
import { FRONTS, onLine } from './town/centre';
import home from './lineages/home';
import cottage from './lineages/cottage';
import merchant from './lineages/merchant';
import inn from './lineages/inn';
import market from './lineages/market';
import work from './lineages/work';
import factory from './lineages/factory';
import { chapel, farm } from './extras';

/** Stages of the Row that went up on new ground and not where older housing stood, unless a plot says so. */
const POSTWAR = ['prefab-bungalows', 'postwar-council-houses'];
const LATER = ['low-rise-estate', 'housing-association-homes'];

/**
 * Which lineage stands where. The streets, the river and the lie of the land are in `town/plan.ts`, and a plot is placed
 * so many metres along a street and so far to one side of it (`beside`). World axes: +x east, +z south.
 *
 * `lag` makes a plot adopt each new building type late (but always within the years that type was
 * really being built); `keep` freezes it at one durable building, which is how a Tudor house or a
 * Georgian terrace comes to survive among newer neighbours in the modern town. The rules that keep
 * every year of every plot plausible are in `plotSchedule` (packages/engine/src/time.ts).
 *
 * The first list is the old town, which stays as it was, and the plots that stand alone: one of each
 * civic lineage, the station on the viaduct (1848) and the engineering works by it (1878 to 1997).
 * After it the town grows on new ground, each plot appearing (`since`) in the year its first
 * building went up:
 *  - the railway age, 1850 to 1914: Mill End, back-to-backs on the curve of Mill Lane past the works,
 *    terraces along East Street and a steam mill on the bank; the railway quarter on the
 *    south bank (Station Road, Albert Street and London Road up to the viaduct), with a
 *    corner pub; Victorian and Arts and Crafts villas along the North Road;
 *  - between the wars: the council's crescent of Haig Avenue, the slums of Mill Lane rebuilt as
 *    council cottages, semis in ribbons along every road out, a roadhouse pub on the road east, an
 *    Art Deco factory on the river, and a white Modernist villa on the hill to the west;
 *  - after the war: the 1960s estates of Beech Drive, Larch Close and Rowan Way; the council's
 *    estate road with a tower block, a parade of shops and a pub, and a second tower where the
 *    worst of Mill End stood; the industrial estate down the river; prefabs on Victory Road (1946, an estate of
 *    1975 in their place), council houses on Ashfield Road and bungalows on Coronation Avenue;
 *  - after the by-pass of 1972: Kestrel, Heron and Wren Closes (1979 to 1993), units on Depot Road, a
 *    superstore (1985) and a retail park (1995) on Northgate by the junction, town houses in Foundry
 *    Close on the works' ground, and a distribution centre (2005);
 *  - since 2000: low-energy houses in three new closes and on gap sites, flats on a coal yard and
 *    where a tower and a car park were, a maker space in one of the 1960s sheds, and an architect's
 *    house on the hill.
 * Most of these stop at the building they were built as (`keep`): a terrace of 1870 is still a
 * terrace of 1870. The slums and the prefabs do not: they are rebuilt or cleared by 1975.
 *
 * The plain houses between the plots are props: see `town/houses.ts`.
 */
/** A plot on a building line of the middle of the town (`town/centre.ts`): `s` metres along it, its middle `back` metres in. */
const front = (id: string, s: number, back: number) => onLine(FRONTS.find((f) => f.id === id)!.line, s, back);

export const plots: Plot[] = [
  // --- one of each civic plot
  // (the superstore and the retail park were built at the edge of town, never on the square)
  { id: 'market', lineage: 'market', x: -3, z: -25, rotY: S, seed: 11, hero: true, skip: ['superstore', 'retail-park'] },
  { id: 'church', lineage: 'worship', x: 76, z: -47, rotY: W, seed: 12, hero: true },
  { id: 'power', lineage: 'power', x: -48, z: -9, rotY: E, seed: 13, hero: true },
  { id: 'works', lineage: 'work', x: 58, z: 58, rotY: N, seed: 14, hero: true },
  { id: 'bridge', lineage: 'crossing', x: 0, z: 78, rotY: S, seed: 15, hero: true },
  { id: 'culture', lineage: 'culture', x: -53, z: 56, rotY: N, seed: 16, hero: true },
  { id: 'inn', lineage: 'inn', x: -8, z: -50, rotY: S, seed: 17, hero: true },
  { id: 'chapel', lineage: 'chapel', x: 29, z: 58, rotY: N, seed: 18, hero: true },
  // (the longhouse's holding was given up after the Black Death; the later farm stands out in the fields)
  { id: 'farm', lineage: 'farm', x: -112, z: -26, rotY: N, seed: 19, hero: true, until: 1400 },
  // the station, high on the viaduct: the plot lays three bays of it between the piers at x = 14
  // and x = 56, its track (local z = -9.4) on the viaduct's centre line, its yard facing the town
  { id: 'station', lineage: 'station', x: (VIADUCT.station[0] + VIADUCT.station[1]) / 2, z: VIADUCT.z - 9.4, rotY: N, seed: 24, hero: true },
  // the engineering works by the viaduct, at the end of East Street; it was pulled down in 1997 and
  // the town houses of Foundry Close were built on its ground
  { id: 'factory', lineage: 'factory', x: 157.5, z: 178, rotY: W, seed: 25, hero: true, keep: 'engineering-works', until: 1997 },

  // --- the big house, and later villas
  { id: 'merchant-1', lineage: 'merchant', ...front('market-east', 10.4, 12), seed: 21, hero: true },
  { id: 'merchant-2', lineage: 'merchant', ...beside(STREETS.east, 23.6, -18), seed: 22, since: 1150, lag: 0.35, keep: 'queen-anne-house' },
  { id: 'merchant-3', lineage: 'merchant', x: 48, z: 117, rotY: N, seed: 23, since: 1865, lag: 0.2, keep: 'victorian-villa' },

  // --- the family home, repeated along the streets
  // (the hero plot keeps its interwar semi: a sound one was rarely pulled down for a newer house)
  { id: 'home-1', lineage: 'home', x: -40, z: 23.1, rotY: S, seed: 31, hero: true, keep: 'interwar-semi' },
  { id: 'home-2', lineage: 'home', x: -13.4, z: 51.5, rotY: E, seed: 32, lag: 0.3, keep: 'georgian-townhouse' },
  { id: 'home-3', lineage: 'home', ...front('market-south', 19, 5.5), seed: 33, lag: 0.2, keep: 'tudor-jettied-house' },
  { id: 'home-4', lineage: 'home', x: 10.3, z: 57.4, rotY: W, seed: 34, since: 80, lag: 0.45, keep: 'tudor-jettied-house' },
  { id: 'home-5', lineage: 'home', ...front('market-east', 31.6, 5.5), seed: 35, lag: 0.15, keep: 'georgian-townhouse' },
  { id: 'home-6', lineage: 'home', ...beside(STREETS.east, 49.8, 11.4), seed: 36, lag: 0.35, keep: 'wealden-hall-house' },
  { id: 'home-7', lineage: 'home', x: -57, z: 23.1, rotY: S, seed: 37, since: 80, lag: 0.25, keep: 'victorian-terrace' },
  { id: 'home-8', lineage: 'home', ...beside(STREETS.east, 54.5, -11.4), seed: 38, since: 1080, lag: 0.5, keep: 'georgian-townhouse' },
  // (home-9 and the Row beyond it stand side by side from the inn to the corner of Row Lane)
  { id: 'home-9', lineage: 'home', ...beside(STREETS.north, 34, 11.4), seed: 39, since: 80, lag: 0.1, keep: 'tudor-jettied-house' },
  // (home-10 stands on the north corner of Church Lane, and home-11 next to it)
  { id: 'home-10', lineage: 'home', ...beside(STREETS.north, 27, -11.4), seed: 40, since: 1250, lag: 0.4, keep: 'georgian-townhouse' },
  { id: 'home-11', lineage: 'home', ...beside(STREETS.north, 42, -11.4), seed: 41, since: 1560, lag: 0.2, keep: 'georgian-townhouse' },
  // south of the river: a suburb that grows from the eighteenth century
  { id: 'home-12', lineage: 'home', ...beside(STREETS.london, 19.5, -14.6), seed: 42, since: 1720, lag: 0.3, keep: 'victorian-terrace' },
  { id: 'home-13', lineage: 'home', ...beside(STREETS.london, 19.5, 14.6), seed: 43, since: 1860, lag: 0.1, keep: 'interwar-semi' },
  { id: 'home-14', lineage: 'home', ...beside(STREETS.london, 36.5, -14.6), seed: 44, since: 1860, lag: 0.3, keep: 'interwar-semi' },
  { id: 'home-15', lineage: 'home', ...beside(STREETS.london, 36.5, 14.6), seed: 45, since: 1962, lag: 0.4, keep: 'sixties-house' },
  { id: 'home-16', lineage: 'home', ...beside(STREETS.london, 53, -14.6), seed: 46, since: 2012, lag: 0.3 },
  { id: 'home-17', lineage: 'home', ...beside(STREETS.london, 53, 14.6), seed: 47, since: 1962, lag: 0.1, keep: 'sixties-house' },
  // a low-energy house on a paddock that was never built on, across Castle Lane from the Big House
  { id: 'home-18', lineage: 'home', ...beside(STREETS.west, 62, 14.6), seed: 48, since: 2012, lag: 0.15 },

  // --- the row: labourers' housing on the edges of town
  { id: 'row-1', lineage: 'cottage', ...beside(STREETS.east, 76, 12.4), seed: 51, hero: true, skip: ['council-cottages', ...POSTWAR, ...LATER] },
  // (it faces the High Street; Row Lane, named after it, runs past its north end)
  { id: 'row-2', lineage: 'cottage', ...beside(STREETS.north, 54.5, 12.6), seed: 52, since: 450, lag: 0.25, keep: 'tudor-almshouses' },
  { id: 'row-3', lineage: 'cottage', x: -44, z: 109.8, rotY: N, seed: 53, since: 1850, lag: 0.05, keep: 'council-cottages' },
  { id: 'row-4', lineage: 'cottage', ...beside(STREETS.east, 78, -12.4), seed: 54, since: 1350, lag: 0.2, keep: 'weavers-cottages' },
];

// ================================================================ the town grows
// Every plot from here on stands on new ground and appears in the year its first building went up.

type At = { x: number; z: number; rotY: number };
type More = Partial<Pick<Plot, 'keep' | 'skip' | 'until'>>;

let seed = 101;

/**
 * A plot first built on in `year` with the lineage's `stage`, which it keeps unless told otherwise.
 * Its `lag` puts it as far through the years that type was being built as `year` is, so that any
 * later stage it is allowed comes as late in its own years.
 */
function lot(id: string, lin: Lineage, at: At, stage: string, year: number, more: More = {}): Plot {
  const i = lin.stages.findIndex((s) => s.def.id === stage);
  if (i < 0) throw new Error(`${id}: no stage "${stage}" in ${lin.id}`);
  const st = lin.stages[i];
  const window = (st.builtUntil ?? lin.stages[i + 1]?.from ?? 2025) - st.from;
  if (year < st.from || year > st.from + window) throw new Error(`${id}: ${stage} was not being built in ${year}`);
  const lag = window > 0 ? Math.ceil(((year - st.from) / window) * 10000) / 10000 : 0;
  return { id, lineage: lin.id, ...at, seed: seed++, since: year, lag, keep: stage, ...more };
}

const river = riverField(RIVER);
/** Where a works plot stands with its back to the north or east bank, near a point: local z = -11 on the water's edge. */
function riverside(x: number, z: number): At {
  const p = river.beside(river.along(x, z), -1, 11);
  const r = (v: number, k: number) => Math.round(v * k) / k;
  return { x: r(p.x, 10), z: r(p.z, 10), rotY: r(p.yaw + Math.PI, 1000) };
}

/** Use up one seed without placing a plot. */
function passOver(): Plot[] {
  seed++;
  return [];
}

/** Plots along one side of a street: [s, stage, year, more?] each. */
type Row = [s: number, stage: string, year: number, more?: More][];
function row(prefix: string, lin: Lineage, street: [number, number][], off: number, list: Row, first = 1): Plot[] {
  return list.map(([s, stage, year, more], i) => lot(`${prefix}-${i + first}`, lin, beside(street, s, off), stage, year, more));
}

const TERRACE = 'victorian-terrace';
const SEMI = 'interwar-semi';
const SIXTIES = 'sixties-house';
const ECO = 'eco-house';
const BACK = 'back-to-backs';
const COUNCIL = 'council-cottages';
const TOWER = 'tower-block';

plots.push(
  // ---------------------------------------------------------------- the railway age, 1850 to 1914
  // Mill End: back-to-backs along Mill Lane facing the works. The council rebuilt most of them as
  // cottages in the slum clearances of the 1920s and 1930s; one became a tower block in 1967, and
  // one was cleared in 1964 for a car park, where flats went up in 2018.
  lot('mill-lane-1', cottage, beside(STREETS.mill, 66, 10.2), BACK, 1876, { keep: COUNCIL }),
  lot('mill-lane-2', cottage, beside(STREETS.mill, 92.5, 11), BACK, 1868, { keep: COUNCIL }),
  lot('mill-end-1', cottage, beside(STREETS.millEnd, 22, 11), BACK, 1858, { skip: [COUNCIL, ...POSTWAR], keep: TOWER }),
  lot('mill-end-2', cottage, beside(STREETS.millEnd, 48.5, 11), BACK, 1862, { keep: COUNCIL }),
  // (it keeps nothing: back-to-backs cannot be kept, and these were cleared, never rebuilt)
  lot('mill-end-3', cottage, beside(STREETS.millEnd, CAR_PARK_AT, 12), BACK, 1872, {
    keep: undefined,
    skip: [COUNCIL, ...POSTWAR, TOWER, ...LATER, 'apartment-block'],
    until: 1964,
  }),
  lot('mill-end-flats', cottage, beside(STREETS.millEnd, CAR_PARK_AT, 12), 'apartment-block', 2018),
  lot('mill-end-4', cottage, beside(STREETS.millEnd, 103, 12), BACK, 1884, { keep: COUNCIL }),
  // the terraces of East Street, south side backing on to Mill End, north side facing them
  ...row('cross-east-s', home, STREETS.east, -14.5, [
    [99, TERRACE, 1862], [114, TERRACE, 1866], [129, TERRACE, 1871], [145, TERRACE, 1878],
    [161, TERRACE, 1884], [177, TERRACE, 1892], [193, TERRACE, 1899], [209, SEMI, 1936],
  ]),
  ...row('cross-east-n', home, STREETS.east, 14.5, [
    [97, TERRACE, 1875], [112, TERRACE, 1880], [127, TERRACE, 1888], [142, TERRACE, 1896],
    [158, TERRACE, 1903], [175, SEMI, 1935], [204, SEMI, 1938],
  ]),
  // the steam mill on the bank below Mill End
  lot('works-2', work, riverside(99, 78), 'victorian-mill', 1870),

  // the railway quarter, between the river and the viaduct
  ...row('station-road', home, STREETS.station, -13, [
    [15, ECO, 2014], [29.6, TERRACE, 1881], [45.4, TERRACE, 1870], [60.4, TERRACE, 1864], [75.4, TERRACE, 1862],
    [206, TERRACE, 1866], [221, TERRACE, 1873], [236, TERRACE, 1890],
  ]),
  // flats on the old coal yard at the end of Station Road
  lot('station-road-flats', cottage, beside(STREETS.station, 261.3, -11), 'apartment-block', 2016),
  ...row('albert-n', home, STREETS.albert, 13, [
    [14, SEMI, 1935], [29, TERRACE, 1893], [44, TERRACE, 1882], [59, TERRACE, 1876], [89, TERRACE, 1869], [104, TERRACE, 1867],
    [172, TERRACE, 1866], [187, TERRACE, 1868], [202.4, TERRACE, 1871], [219, TERRACE, 1875], [234, TERRACE, 1880], [249, TERRACE, 1887], [264, TERRACE, 1898],
  ]),
  ...row('albert-s', home, STREETS.albert, -13, [
    [13, ECO, 2015], [28, TERRACE, 1901], [43, TERRACE, 1889], [58, TERRACE, 1883], [73, TERRACE, 1877], [88, TERRACE, 1872], [103, TERRACE, 1869],
  ]),
  // (Station Approach comes down from Albert Street to the station yard here, where a terrace was
  // once drawn: its seed is passed over, so that every plot after it keeps its own)
  ...passOver(),
  ...row('albert-s', home, STREETS.albert, -13, [
    [191, TERRACE, 1870], [206, TERRACE, 1874], [221, TERRACE, 1878], [236, TERRACE, 1885], [251, TERRACE, 1895], [266, SIXTIES, 1966],
  ], 9),
  // the corner pub where Albert Street meets London Road
  // (half a metre back from where it was first drawn: London Road begins to bend east here)
  lot('albert-arms', inn, { x: 11.6, z: 172.2, rotY: W }, 'victorian-pub', 1890),
  ...row('london-road-w', home, STREETS.london, -14.5, [[80, TERRACE, 1871], [95, TERRACE, 1878]]),
  // (the station yard has the ground opposite, where a terrace was once drawn: its seed is passed over)
  ...passOver(),

  // villas on the North Road, the better road out; then the Arts and Crafts houses beyond them
  ...row('north-villa-e', merchant, STREETS.north, -18.5, [
    [96, 'victorian-villa', 1868], [116.5, 'victorian-villa', 1880], [137, 'arts-and-crafts-house', 1906], [178, 'arts-and-crafts-house', 1912],
  ]),
  ...row('north-villa-w', merchant, STREETS.north, 18.5, [
    [86, 'victorian-villa', 1872], [107, 'victorian-villa', 1889], [149, 'arts-and-crafts-house', 1909], [170, 'arts-and-crafts-house', 1913],
  ]),

  // ---------------------------------------------------------------- between the wars
  // Haig Avenue: the council's "homes fit for heroes", blocks of four with long gardens
  ...row('haig-s', cottage, STREETS.haig, -11, [[36, COUNCIL, 1921], [64, COUNCIL, 1922], [94, COUNCIL, 1924], [124, COUNCIL, 1926], [166, COUNCIL, 1929]]),
  ...row('haig-n', cottage, STREETS.haig, 11, [[45, COUNCIL, 1923], [72, COUNCIL, 1925], [100, COUNCIL, 1927], [130, COUNCIL, 1931], [168, COUNCIL, 1938]]),
  // ribbons of semis along the roads out, until the Act of 1935 began to stop them
  ...row('north-semi-e', home, STREETS.north, -14.5, [[197, SEMI, 1934], [225, SEMI, 1936]]),
  ...row('north-semi-w', home, STREETS.north, 14.5, [[188, SEMI, 1935], [203.5, SEMI, 1937]]),
  ...row('cross-west-n', home, STREETS.west, -14.5, [
    [71, TERRACE, 1879], [86, TERRACE, 1884], [101, TERRACE, 1889], [116, TERRACE, 1897],
    [137, SEMI, 1934], [153, SEMI, 1934], [169, SEMI, 1935], [185, SIXTIES, 1967], [201, SEMI, 1936], [235.3, SEMI, 1937], [251, SEMI, 1938],
  ]),
  ...row('cross-west-s', home, STREETS.west, 14.5, [
    [77.5, TERRACE, 1885], [140, SIXTIES, 1964], [156, SEMI, 1935], [172, SEMI, 1935], [188, SEMI, 1936], [204, SEMI, 1937], [225, SEMI, 1938], [241, SEMI, 1939],
  ]),
  // (the first of them stands 0.6 m further from the viaduct than it was first drawn, so that it clears the piers)
  ...row('london-road-s', home, STREETS.london, 14.5, [[128.6, SEMI, 1934], [143, SEMI, 1935], [159, SEMI, 1936], [180, SEMI, 1938]]),
  ...row('london-road-sw', home, STREETS.london, -14.5, [[128, SEMI, 1935], [144.6, SEMI, 1936], [160.6, SEMI, 1937], [177.2, SEMI, 1939]]),
  ...row('cross-east-semi-n', home, STREETS.east, 14.5, [[252, SEMI, 1936], [268, SEMI, 1938]]),
  ...row('cross-east-semi-s', home, STREETS.east, -14.5, [[224.5, SEMI, 1937], [243, SEMI, 1939]]),
  // a roadhouse for the motorist on the road east, where the by-pass later met it
  lot('roadhouse', inn, beside(STREETS.east, 293, 17.5), 'roadhouse-pub', 1934),
  // the Art Deco factory: light industry on electricity, beside the steam mill
  lot('works-3', work, riverside(165, 100), 'art-deco-factory', 1933),
  // and a white Modernist villa on the hill beyond the town
  lot('hill-villa', merchant, beside(STREETS.hill, 62, 20), 'modernist-villa', 1936),

  // ---------------------------------------------------------------- after the war
  // private estates of the 1960s
  ...row('beech-s', home, STREETS.beech, -13, [
    [33, SIXTIES, 1962], [48, SIXTIES, 1963], [63, SIXTIES, 1963], [78, SIXTIES, 1964], [93, SIXTIES, 1965], [110, SIXTIES, 1966], [126, SIXTIES, 1968],
  ]),
  ...row('beech-n', home, STREETS.beech, 13, [
    [35, SIXTIES, 1962], [51, SIXTIES, 1964], [67, SIXTIES, 1964], [83, SIXTIES, 1965], [99, SIXTIES, 1967], [116, SIXTIES, 1969],
  ]),
  ...row('larch-e', home, STREETS.larch, -12.3, [[44, SIXTIES, 1968], [60, SIXTIES, 1969]]),
  ...row('larch-w', home, STREETS.larch, 13, [[46, SIXTIES, 1970], [61, SIXTIES, 1972]]),
  ...row('rowan-s', home, STREETS.rowan, 13, [[40.5, SIXTIES, 1963], [56.5, SIXTIES, 1964], [72.5, SIXTIES, 1966], [88.5, SIXTIES, 1968], [104.5, SIXTIES, 1971]]),
  ...row('rowan-n', home, STREETS.rowan, -13, [[40.5, SIXTIES, 1965], [56.5, SIXTIES, 1966], [72.5, SIXTIES, 1969], [88.5, SIXTIES, 1973]]),
  // the council's estate road: a tower, a parade of shops and a pub; a second tower came down for flats
  lot('estate-tower', cottage, beside(STREETS.estate, 46.4, -11.5), TOWER, 1966),
  lot('estate-tower-2', cottage, beside(STREETS.estate, 91.4, -11.5), TOWER, 1969, { keep: undefined, skip: LATER }),
  lot('estate-parade', market, beside(STREETS.estate, 41, 13.5), 'shopping-precinct', 1966),
  lot('estate-pub', inn, beside(STREETS.estate, 66, 15.5), 'estate-pub', 1968),
  // the riverside industrial estate; one shed is a maker space by 2017
  lot('works-4', work, riverside(194, 143), 'sixties-factory', 1965),
  lot('works-5', work, riverside(199, 180.5), 'sixties-factory', 1968, { keep: undefined }),
  lot('works-6', work, riverside(197, 232), 'sixties-factory', 1974),

  // ---------------------------------------------------------------- since 2000
  ...row('orchard-e', home, STREETS.orchard, 13, [[33, ECO, 2012], [49, ECO, 2014]]),
  ...row('orchard-w', home, STREETS.orchard, -13, [[32, ECO, 2013], [48, ECO, 2016]]),
  ...row('willow-e', home, STREETS.willow, -13, [[18, ECO, 2013], [33, ECO, 2015]]),
  ...row('willow-w', home, STREETS.willow, 13, [[20, ECO, 2014], [35, ECO, 2017]]),
  // a last close inside the by-pass, at the top of the estate road
  ...row('meadow-e', home, STREETS.meadow, -13, [[16, ECO, 2016], [31, ECO, 2017], [46, ECO, 2019]]),
  ...row('meadow-w', home, STREETS.meadow, 13, [[19, ECO, 2017], [34, ECO, 2018], [49, ECO, 2021]]),
  // (on the hill road beyond the Modernist villa, across the road from the back of the superstore)
  lot('hill-house', merchant, beside(STREETS.hill, 112, 20), 'glass-house', 2004),
);

const BUNGALOW = 'fifties-bungalow';
const EIGHTIES = 'eighties-estate-house';
const TOWNHOUSE = 'noughties-townhouse';
const PREFAB = 'prefab-bungalows';
const POSTWAR_COUNCIL = 'postwar-council-houses';
const HA = 'housing-association-homes';
const UNITS = 'industrial-units';

// The plots below were added after all of those above, so that every plot above keeps its seed.
plots.push(
  // ---------------------------------------------------------------- the farm
  // the farmstead built out in its new fields after enclosure, down the track along the south bank,
  // improved in the 1860s and mechanised after the war; the town never reached it
  lot('lower-farm', farm, beside(STREETS.farmLane, 117, 25), 'enclosure-farm', 1790, { keep: undefined }),

  // ---------------------------------------------------------------- after the war
  // Victory Road: the council's prefabs of 1946, each plot two or three of them. Meant to last ten
  // years, they lasted nearly thirty, and the site was rebuilt in 1975 as a low-rise council scheme.
  ...row('victory-n', cottage, STREETS.victory, -10.5, [
    [17, PREFAB, 1946, { keep: 'low-rise-estate', skip: [POSTWAR_COUNCIL, TOWER] }],
    [45, PREFAB, 1947, { keep: 'low-rise-estate', skip: [POSTWAR_COUNCIL, TOWER] }],
  ]),
  ...row('victory-s', cottage, STREETS.victory, 10.5, [
    [17, PREFAB, 1946, { keep: 'low-rise-estate', skip: [POSTWAR_COUNCIL, TOWER] }],
    [45, PREFAB, 1948, { keep: 'low-rise-estate', skip: [POSTWAR_COUNCIL, TOWER] }],
  ]),
  // Ashfield Road: the council estate proper, terraces of four in long gardens, 1949 to 1960
  ...row('ashfield-s', cottage, STREETS.ashfield, 10.5, [
    [17, POSTWAR_COUNCIL, 1949], [45, POSTWAR_COUNCIL, 1950], [73, POSTWAR_COUNCIL, 1952], [101, POSTWAR_COUNCIL, 1955], [129, POSTWAR_COUNCIL, 1958],
  ]),
  ...row('ashfield-n', cottage, STREETS.ashfield, -10.5, [[56, POSTWAR_COUNCIL, 1951], [84, POSTWAR_COUNCIL, 1953], [112, POSTWAR_COUNCIL, 1960]]),
  // Coronation Avenue: private bungalows for sale once building licences ended, Row Lane carried on
  // west behind the town hall
  ...row('coronation-s', home, STREETS.coronation, 12.5, [[25, BUNGALOW, 1955], [40, BUNGALOW, 1956], [55, BUNGALOW, 1958], [70, BUNGALOW, 1960]]),
  ...row('coronation-n', home, STREETS.coronation, -12.5, [[25, BUNGALOW, 1955], [40, BUNGALOW, 1957], [55, BUNGALOW, 1959], [70, BUNGALOW, 1961]]),

  // ---------------------------------------------------------------- the 1980s and 1990s
  // Kestrel Close off West Street, and its two arms: developers' houses on open-plan lawns
  ...row('heron-n', home, STREETS.heron, -12.5, [[19, EIGHTIES, 1979], [34, EIGHTIES, 1980], [49, EIGHTIES, 1982]]),
  ...row('heron-s', home, STREETS.heron, 12.5, [[19, EIGHTIES, 1979], [34, EIGHTIES, 1981], [49, EIGHTIES, 1983]]),
  ...row('wren-n', home, STREETS.wren, 12.5, [[18, EIGHTIES, 1985], [33, EIGHTIES, 1987], [48, EIGHTIES, 1990]]),
  ...row('wren-s', home, STREETS.wren, -12.5, [[18, EIGHTIES, 1984], [33, EIGHTIES, 1986], [48, EIGHTIES, 1993]]),
  // nursery units for small firms on a service road along the inside of the by-pass
  ...row('northfield', factory, STREETS.depot, -18.7, [[28, UNITS, 1990]]),
  ...row('northfield', factory, STREETS.riverside, 18.7, [[86, UNITS, 1984], [166, UNITS, 1982]], 2),
  ...row('northfield', factory, STREETS.depot, -18.7, [[83, UNITS, 1987]], 4),
  // the superstore out past the by-pass on the North Road, and the retail park beside it
  lot('superstore', market, beside(STREETS.northgate, 68.6, 30.5), 'superstore', 1985),
  lot('retail-park', market, beside(STREETS.northgate, 138.6, 27.5), 'retail-park', 1995),
  // housing association homes where Victory Road was carried on to meet Ashfield Road
  ...row('victory-w-n', cottage, STREETS.victory, -10.5, [[73, HA, 1991], [101, HA, 1994], [129, HA, 1999]]),
  ...row('victory-w-s', cottage, STREETS.victory, 10.5, [[73, HA, 1996], [101, HA, 2003]]),

  // ---------------------------------------------------------------- since 2000
  // town houses on the ground of the engineering works
  ...row('foundry-n', home, STREETS.foundry, 12.5, [[12, TOWNHOUSE, 1999], [26, TOWNHOUSE, 2000], [40, TOWNHOUSE, 2003]]),
  ...row('foundry-s', home, STREETS.foundry, -12.5, [[12, TOWNHOUSE, 2001], [26, TOWNHOUSE, 2002], [40, TOWNHOUSE, 2006]]),
  // the distribution centre inside the by-pass by the road east
  lot('distribution-centre', factory, beside(STREETS.depot, 62, 25.5), 'distribution-centre', 2005),
);

// The plots below were added last of all, each with a seed of its own, so that every plot above keeps its seed.
plots.push(
  // the terrace that closes the north side of Albert Street, where a gap was left in the row
  { ...lot('albert-n-14', home, beside(STREETS.albert, 74, 13), TERRACE, 1873), seed: 401 },
);
