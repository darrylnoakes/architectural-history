import type { Lineage, Plot } from '@ah/kit';
import { MILL_END_CAR_PARK, RIVER_HALF, STREETS, VIADUCT, beside, riverZ } from './site';
import home from './lineages/home';
import cottage from './lineages/cottage';
import merchant from './lineages/merchant';
import inn from './lineages/inn';
import market from './lineages/market';
import work from './lineages/work';
import factory from './lineages/factory';
import { chapel, farm } from './extras';

const E = Math.PI / 2; // front faces east (+x)
const W = -Math.PI / 2; // front faces west (-x)
const S = 0; // front faces south (+z)
const N = Math.PI; // front faces north (-z)

/** Stages of the Row that went up on new ground and not where older housing stood, unless a plot says so. */
const POSTWAR = ['prefab-bungalows', 'postwar-council-houses'];
const LATER = ['low-rise-estate', 'housing-association-homes'];

/**
 * The town plan. World axes: +x east, +z south. The market square is at the origin, the High Street
 * runs north-south along x = 0, Cross Street east-west along z = 0, and the river flows west to east
 * along z = 78. The roads and the ground itself are in `site.ts`.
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
 *  - the railway age, 1850 to 1914: Mill End, back-to-backs along Mill Lane facing the works and
 *    terraces along Cross Street East, with a steam mill on the bank; the railway quarter on the
 *    south bank (Station Road, Albert Street and London Road up to the viaduct), with a
 *    corner pub; Victorian and Arts and Crafts villas along the North Road;
 *  - between the wars: the council's cottages on Haig Avenue, the slums of Mill Lane rebuilt as
 *    council cottages, semis in ribbons along every road out, a roadhouse pub on the road east, an
 *    Art Deco factory on the river, and a white Modernist villa on the hill beyond the town;
 *  - after the war: the 1960s estates of Beech Drive, Larch Close and Rowan Way; the council's
 *    estate road with a tower block, a parade of shops and a pub, and a second tower where the
 *    worst of Mill End stood; the riverside industrial estate; and the by-pass (in `site.ts`);
 *  - since 2000: low-energy houses in three new closes and on gap sites, flats on a coal yard and
 *    where a tower and a car park were, a maker space in one of the 1960s sheds, and an architect's
 *    house on the hill.
 * The last list fills in what the town built between and after these, also on new ground: Lower
 * Farm out on the south bank (1790); prefabs on Victory Road (1946, an estate of 1975 in their
 * place), council houses on Ashfield Road (1949 to 1960) and bungalows on Coronation Avenue (1955
 * to 1961); estate houses in Kestrel, Heron and Wren Closes (1979 to 1993); industrial units on
 * Northfield Road inside the by-pass, and a superstore and a retail park on Northgate outside it;
 * housing association homes on the rest of Victory Road (1991 to 2003); town houses in Foundry
 * Close on the works' ground (1999 to 2006); and a distribution centre by the by-pass (2005).
 * Most of these stop at the building they were built as (`keep`): a terrace of 1870 is still a
 * terrace of 1870. The slums and the prefabs do not: they are rebuilt or cleared by 1975.
 */
export const plots: Plot[] = [
  // --- one of each civic plot
  // (the superstore and the retail park were built at the edge of town, never on the square)
  { id: 'market', lineage: 'market', x: 0, z: 0, rotY: S, seed: 11, hero: true, skip: ['superstore', 'retail-park'] },
  { id: 'church', lineage: 'worship', x: 56, z: -53, rotY: W, seed: 12, hero: true },
  { id: 'power', lineage: 'power', x: -62, z: -60, rotY: S, seed: 13, hero: true },
  { id: 'works', lineage: 'work', x: 58, z: 58, rotY: N, seed: 14, hero: true },
  { id: 'bridge', lineage: 'crossing', x: 0, z: 78, rotY: S, seed: 15, hero: true },
  { id: 'culture', lineage: 'culture', x: -66, z: 27, rotY: N, seed: 16, hero: true },
  { id: 'inn', lineage: 'inn', x: -18, z: -36, rotY: S, seed: 17, hero: true },
  { id: 'chapel', lineage: 'chapel', x: 29, z: 58, rotY: N, seed: 18, hero: true },
  // (the longhouse's holding was given up after the Black Death; the later farm stands out in the fields)
  { id: 'farm', lineage: 'farm', x: -128, z: 44, rotY: N, seed: 19, hero: true, until: 1400 },
  // the station, high on the viaduct: the plot lays three bays of it between the piers at x = 14
  // and x = 56, its track (local z = -9.4) on the viaduct's centre line, its yard facing the town
  { id: 'station', lineage: 'station', x: (VIADUCT.station[0] + VIADUCT.station[1]) / 2, z: VIADUCT.z - 9.4, rotY: N, seed: 24, hero: true },
  // the engineering works by the viaduct, at the end of East Street; it was pulled down in 1997 and
  // the town houses of Foundry Close were built on its ground
  { id: 'factory', lineage: 'factory', x: 157.5, z: 178, rotY: W, seed: 25, hero: true, keep: 'engineering-works', until: 1997 },

  // --- the big house, and later villas
  { id: 'merchant-1', lineage: 'merchant', x: -42, z: -18.5, rotY: S, seed: 21, hero: true },
  { id: 'merchant-2', lineage: 'merchant', x: 42, z: 18.5, rotY: N, seed: 22, since: 1150, lag: 0.35, keep: 'queen-anne-house' },
  { id: 'merchant-3', lineage: 'merchant', x: 48, z: 118, rotY: N, seed: 23, since: 1865, lag: 0.2, keep: 'victorian-villa' },

  // --- the family home, repeated along the streets
  // (the hero plot keeps its interwar semi: a sound one was rarely pulled down for a newer house)
  { id: 'home-1', lineage: 'home', x: -14.5, z: 36, rotY: E, seed: 31, hero: true, keep: 'interwar-semi' },
  { id: 'home-2', lineage: 'home', x: -14.5, z: 53, rotY: E, seed: 32, lag: 0.3, keep: 'georgian-townhouse' },
  { id: 'home-3', lineage: 'home', x: 14.5, z: 33, rotY: W, seed: 33, lag: 0.2, keep: 'victorian-terrace' },
  { id: 'home-4', lineage: 'home', x: 14.5, z: 58, rotY: W, seed: 34, since: 80, lag: 0.45, keep: 'tudor-jettied-house' },
  { id: 'home-5', lineage: 'home', x: 16, z: -33, rotY: S, seed: 35, lag: 0.15, keep: 'georgian-townhouse' },
  { id: 'home-6', lineage: 'home', x: 38, z: -14.5, rotY: S, seed: 36, lag: 0.35, keep: 'wealden-hall-house' },
  { id: 'home-7', lineage: 'home', x: -36, z: 14.5, rotY: N, seed: 37, since: 80, lag: 0.25, keep: 'victorian-terrace' },
  { id: 'home-8', lineage: 'home', x: 64, z: 14.5, rotY: N, seed: 38, since: 1080, lag: 0.5, keep: 'interwar-semi' },
  // (home-9 and the Row beyond it stand side by side from the inn to the corner of Row Lane)
  { id: 'home-9', lineage: 'home', x: -14.5, z: -54.5, rotY: E, seed: 39, since: 80, lag: 0.1, keep: 'tudor-jettied-house' },
  // (home-10 stands on the north corner of Church Lane, and home-11 next to it)
  { id: 'home-10', lineage: 'home', x: 14.5, z: -64.5, rotY: W, seed: 40, since: 1250, lag: 0.4, keep: 'georgian-townhouse' },
  { id: 'home-11', lineage: 'home', x: 14.5, z: -79, rotY: W, seed: 41, since: 1560, lag: 0.2, keep: 'victorian-terrace' },
  // south of the river: a suburb that grows from the eighteenth century
  { id: 'home-12', lineage: 'home', x: -14.5, z: 110, rotY: E, seed: 42, since: 1720, lag: 0.3, keep: 'victorian-terrace' },
  { id: 'home-13', lineage: 'home', x: 14.5, z: 110, rotY: W, seed: 43, since: 1860, lag: 0.1, keep: 'interwar-semi' },
  { id: 'home-14', lineage: 'home', x: -14.5, z: 127, rotY: E, seed: 44, since: 1860, lag: 0.3, keep: 'interwar-semi' },
  { id: 'home-15', lineage: 'home', x: 14.5, z: 127, rotY: W, seed: 45, since: 1962, lag: 0.4, keep: 'sixties-house' },
  { id: 'home-16', lineage: 'home', x: -14.5, z: 144, rotY: E, seed: 46, since: 2012, lag: 0.3 },
  { id: 'home-17', lineage: 'home', x: 14.5, z: 144, rotY: W, seed: 47, since: 1962, lag: 0.1, keep: 'sixties-house' },
  // a low-energy house on a paddock that was never built on, across Castle Lane from the Big House
  { id: 'home-18', lineage: 'home', x: -76, z: -15.5, rotY: S, seed: 48, since: 2012, lag: 0.15 },

  // --- the row: labourers' housing on the edges of town
  { id: 'row-1', lineage: 'cottage', x: 74, z: -12.5, rotY: S, seed: 51, hero: true, skip: ['council-cottages', ...POSTWAR, ...LATER] },
  // (it faces the High Street; Row Lane, named after it, runs past its north end)
  { id: 'row-2', lineage: 'cottage', x: -12.5, z: -74.8, rotY: E, seed: 52, since: 450, lag: 0.25, keep: 'tudor-almshouses' },
  { id: 'row-3', lineage: 'cottage', x: -44, z: 112, rotY: N, seed: 53, since: 1850, lag: 0.05, keep: 'council-cottages' },
  { id: 'row-4', lineage: 'cottage', x: 88, z: 12.5, rotY: N, seed: 54, since: 1350, lag: 0.2, keep: 'weavers-cottages' },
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

/** Where a works plot stands with its back to the north bank: local z = -11 on the water's edge. */
function riverside(x: number): At {
  const m = riverZ(x + 0.5) - riverZ(x - 0.5);
  const n = Math.hypot(1, m);
  const d = RIVER_HALF + 11;
  return {
    x: Math.round((x + (d * m) / n) * 10) / 10,
    z: Math.round((riverZ(x) - d / n) * 10) / 10,
    rotY: Math.round((Math.PI - Math.atan(m)) * 1000) / 1000,
  };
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

const MILL_LANE: [number, number][] = [[0, 43], [96, 43]];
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
  lot('mill-lane-1', cottage, beside(MILL_LANE, 65, 11), BACK, 1876, { keep: COUNCIL }),
  lot('mill-lane-2', cottage, beside(MILL_LANE, 91, 11), BACK, 1868, { keep: COUNCIL }),
  lot('mill-end-1', cottage, beside(STREETS.millEnd, 21.5, 11), BACK, 1858, { skip: [COUNCIL, ...POSTWAR], keep: TOWER }),
  lot('mill-end-2', cottage, beside(STREETS.millEnd, 48, 11), BACK, 1862, { keep: COUNCIL }),
  // (it keeps nothing: back-to-backs cannot be kept, and these were cleared, never rebuilt)
  lot('mill-end-3', cottage, beside(STREETS.millEnd, MILL_END_CAR_PARK, 12), BACK, 1872, {
    keep: undefined,
    skip: [COUNCIL, ...POSTWAR, TOWER, ...LATER, 'apartment-block'],
    until: 1964,
  }),
  lot('mill-end-flats', cottage, beside(STREETS.millEnd, MILL_END_CAR_PARK, 12), 'apartment-block', 2018),
  lot('mill-end-4', cottage, beside(STREETS.millEnd, 99, 12), BACK, 1884, { keep: COUNCIL }),
  // the terraces of Cross Street East, south side backing on to Mill End, north side facing them
  ...row('cross-east-s', home, STREETS.crossEast, -14.5, [
    [84, TERRACE, 1862], [99, TERRACE, 1866], [114, TERRACE, 1871], [130, TERRACE, 1878],
    [146, TERRACE, 1884], [162, TERRACE, 1892], [178, TERRACE, 1899], [194, SEMI, 1936],
  ]),
  ...row('cross-east-n', home, STREETS.crossEast, 14.5, [
    [75, TERRACE, 1875], [90, TERRACE, 1880], [105, TERRACE, 1888], [120, TERRACE, 1896],
    [140, TERRACE, 1903], [157, SEMI, 1935], [195, SEMI, 1938],
  ]),
  // the steam mill on the bank below Mill End
  lot('works-2', work, riverside(125), 'victorian-mill', 1870),

  // the railway quarter, between the river and the viaduct
  ...row('station-road', home, STREETS.station, -13, [
    [15, ECO, 2014], [30, TERRACE, 1881], [45, TERRACE, 1870], [60, TERRACE, 1864], [75, TERRACE, 1862],
    [206, TERRACE, 1866], [221, TERRACE, 1873], [236, TERRACE, 1890],
  ]),
  // flats on the old coal yard at the end of Station Road
  lot('station-road-flats', cottage, beside(STREETS.station, 263, -11), 'apartment-block', 2016),
  ...row('albert-n', home, STREETS.albert, 13, [
    [18, SEMI, 1935], [33, TERRACE, 1893], [48, TERRACE, 1882], [63, TERRACE, 1876], [93, TERRACE, 1869], [108, TERRACE, 1867],
    [172, TERRACE, 1866], [187, TERRACE, 1868], [202, TERRACE, 1871], [217, TERRACE, 1875], [232, TERRACE, 1880], [247, TERRACE, 1887], [262, TERRACE, 1898],
  ]),
  ...row('albert-s', home, STREETS.albert, -13, [
    [18, ECO, 2015], [33, TERRACE, 1901], [48, TERRACE, 1889], [63, TERRACE, 1883], [78, TERRACE, 1877], [93, TERRACE, 1872], [108, TERRACE, 1869],
  ]),
  // (Station Approach comes down from Albert Street to the station yard here, where a terrace was
  // once drawn: its seed is passed over, so that every plot after it keeps its own)
  ...passOver(),
  ...row('albert-s', home, STREETS.albert, -13, [
    [191, TERRACE, 1870], [206, TERRACE, 1874], [221, TERRACE, 1878], [236, TERRACE, 1885], [251, TERRACE, 1895], [266, SIXTIES, 1966],
  ], 9),
  // the corner pub where Albert Street meets London Road
  // (half a metre back from where it was first drawn: London Road begins to bend east here)
  lot('albert-arms', inn, { x: 17.5, z: 172, rotY: W }, 'victorian-pub', 1890),
  ...row('london-road-w', home, STREETS.london, -14.5, [[78, TERRACE, 1871], [93.2, TERRACE, 1878]]),
  // (the station yard has the ground opposite, where a terrace was once drawn: its seed is passed over)
  ...passOver(),

  // villas on the North Road, the better road out; then the Arts and Crafts houses beyond them
  ...row('north-villa-e', merchant, STREETS.north, -18.5, [
    [83, 'victorian-villa', 1868], [117, 'victorian-villa', 1880], [141, 'arts-and-crafts-house', 1906], [175, 'arts-and-crafts-house', 1912],
  ]),
  ...row('north-villa-w', merchant, STREETS.north, 18.5, [
    [97, 'victorian-villa', 1872], [121, 'victorian-villa', 1889], [153.8, 'arts-and-crafts-house', 1909], [176, 'arts-and-crafts-house', 1913],
  ]),

  // ---------------------------------------------------------------- between the wars
  // Haig Avenue: the council's "homes fit for heroes", blocks of four with long gardens
  ...row('haig-s', cottage, STREETS.haig, -11, [[47, COUNCIL, 1921], [75, COUNCIL, 1922], [103, COUNCIL, 1924], [131, COUNCIL, 1926], [159, COUNCIL, 1929]]),
  ...row('haig-n', cottage, STREETS.haig, 11, [[47, COUNCIL, 1923], [75, COUNCIL, 1925], [103, COUNCIL, 1927], [131, COUNCIL, 1931], [159, COUNCIL, 1938]]),
  // ribbons of semis along the roads out, until the Act of 1935 began to stop them
  ...row('north-semi-e', home, STREETS.north, -14.5, [[194, SEMI, 1934], [209, SEMI, 1936]]),
  ...row('north-semi-w', home, STREETS.north, 14.5, [[194, SEMI, 1935], [212, SEMI, 1937]]),
  ...row('cross-west-n', home, STREETS.crossWest, -14.5, [
    [71, TERRACE, 1879], [86, TERRACE, 1884], [101, TERRACE, 1889], [116, TERRACE, 1897],
    [137, SEMI, 1934], [153, SEMI, 1934], [169, SEMI, 1935], [185, SIXTIES, 1967], [201, SEMI, 1936], [230, SEMI, 1937], [246, SEMI, 1938],
  ]),
  ...row('cross-west-s', home, STREETS.crossWest, 14.5, [
    [71, TERRACE, 1885], [140, SIXTIES, 1964], [156, SEMI, 1935], [172, SEMI, 1935], [188, SEMI, 1936], [204, SEMI, 1937], [225, SEMI, 1938], [241, SEMI, 1939],
  ]),
  // (the first of them stands 0.6 m further from the viaduct than it was first drawn, so that it clears the piers)
  ...row('london-road-s', home, STREETS.london, 14.5, [[128.6, SEMI, 1934], [143, SEMI, 1935], [159, SEMI, 1936], [180, SEMI, 1938]]),
  ...row('london-road-sw', home, STREETS.london, -14.5, [[128, SEMI, 1935], [144, SEMI, 1936], [160, SEMI, 1937], [176, SEMI, 1939]]),
  ...row('cross-east-semi-n', home, STREETS.crossEast, 14.5, [[232, SEMI, 1936], [248, SEMI, 1938]]),
  ...row('cross-east-semi-s', home, STREETS.crossEast, -14.5, [[232, SEMI, 1937], [249, SEMI, 1939]]),
  // a roadhouse for the motorist on the road east, where the by-pass later met it
  lot('roadhouse', inn, beside(STREETS.crossEast, 268, 17.5), 'roadhouse-pub', 1934),
  // the Art Deco factory: light industry on electricity, beside the steam mill
  lot('works-3', work, riverside(172), 'art-deco-factory', 1933),
  // and a white Modernist villa on the hill beyond the town
  lot('hill-villa', merchant, beside(STREETS.north, 275, 22), 'modernist-villa', 1936),

  // ---------------------------------------------------------------- after the war
  // private estates of the 1960s
  ...row('beech-s', home, STREETS.beech, -13, [
    [50.25, SIXTIES, 1962], [66.25, SIXTIES, 1963], [82.25, SIXTIES, 1963], [98.25, SIXTIES, 1964], [114.25, SIXTIES, 1965], [130.25, SIXTIES, 1966], [146.25, SIXTIES, 1968],
  ]),
  ...row('beech-n', home, STREETS.beech, 13, [
    [50.25, SIXTIES, 1962], [66.25, SIXTIES, 1964], [82.25, SIXTIES, 1964], [98.25, SIXTIES, 1965], [114.25, SIXTIES, 1967], [130.25, SIXTIES, 1969],
  ]),
  ...row('larch-e', home, STREETS.larch, -13, [[10, SIXTIES, 1968], [25, SIXTIES, 1969]]),
  ...row('larch-w', home, STREETS.larch, 13, [[16, SIXTIES, 1970], [31, SIXTIES, 1972]]),
  ...row('rowan-s', home, STREETS.rowan, 13, [[40.5, SIXTIES, 1963], [56.5, SIXTIES, 1964], [72.5, SIXTIES, 1966], [88.5, SIXTIES, 1968], [104.5, SIXTIES, 1971]]),
  ...row('rowan-n', home, STREETS.rowan, -13, [[40.5, SIXTIES, 1965], [56.5, SIXTIES, 1966], [72.5, SIXTIES, 1969], [88.5, SIXTIES, 1973]]),
  // the council's estate road: a tower, a parade of shops and a pub; a second tower came down for flats
  lot('estate-tower', cottage, beside(STREETS.estate, 46.4, -11.5), TOWER, 1966),
  lot('estate-tower-2', cottage, beside(STREETS.estate, 91.4, -11.5), TOWER, 1969, { keep: undefined, skip: LATER }),
  lot('estate-parade', market, beside(STREETS.estate, 36.4, 13.5), 'shopping-precinct', 1966),
  lot('estate-pub', inn, beside(STREETS.estate, 73.4, 15.5), 'estate-pub', 1968),
  // the riverside industrial estate; one shed is a maker space by 2017
  lot('works-4', work, riverside(215), 'sixties-factory', 1965),
  lot('works-5', work, riverside(257), 'sixties-factory', 1968, { keep: undefined }),
  lot('works-6', work, riverside(299), 'sixties-factory', 1974),

  // ---------------------------------------------------------------- since 2000
  ...row('orchard-e', home, STREETS.orchard, 13, [[32, ECO, 2012], [48, ECO, 2014]]),
  ...row('orchard-w', home, STREETS.orchard, -13, [[32, ECO, 2013], [48, ECO, 2016]]),
  ...row('willow-e', home, STREETS.willow, -13, [[20, ECO, 2013], [35, ECO, 2015]]),
  ...row('willow-w', home, STREETS.willow, 13, [[20, ECO, 2014], [35, ECO, 2017]]),
  // a last close inside the by-pass, at the top of the estate road
  ...row('meadow-e', home, STREETS.meadow, -13, [[16, ECO, 2016], [31, ECO, 2017], [46, ECO, 2019]]),
  ...row('meadow-w', home, STREETS.meadow, 13, [[16, ECO, 2017], [31, ECO, 2018], [46, ECO, 2021]]),
  // (on the hill road beyond the Modernist villa, across the road from the back of the superstore)
  lot('hill-house', merchant, beside(STREETS.north, 312, 22), 'glass-house', 2004),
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
  lot('lower-farm', farm, beside(STREETS.farmLane, 84, -22.6), 'enclosure-farm', 1790, { keep: undefined }),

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
  ...row('coronation-s', home, STREETS.coronation, 12.5, [[35, BUNGALOW, 1955], [50, BUNGALOW, 1956], [65, BUNGALOW, 1958], [80, BUNGALOW, 1960]]),
  ...row('coronation-n', home, STREETS.coronation, -12.5, [[35, BUNGALOW, 1955], [50, BUNGALOW, 1957], [65, BUNGALOW, 1959], [80, BUNGALOW, 1961]]),

  // ---------------------------------------------------------------- the 1980s and 1990s
  // Kestrel Close off Cross Street West, and its two arms: developers' houses on open-plan lawns
  ...row('heron-n', home, STREETS.heron, -12.5, [[19, EIGHTIES, 1979], [34, EIGHTIES, 1980], [49, EIGHTIES, 1982]]),
  ...row('heron-s', home, STREETS.heron, 12.5, [[19, EIGHTIES, 1979], [34, EIGHTIES, 1981], [49, EIGHTIES, 1983]]),
  ...row('wren-n', home, STREETS.wren, 12.5, [[18, EIGHTIES, 1985], [33, EIGHTIES, 1987], [48, EIGHTIES, 1990]]),
  ...row('wren-s', home, STREETS.wren, -12.5, [[18, EIGHTIES, 1984], [33, EIGHTIES, 1986], [48, EIGHTIES, 1993]]),
  // nursery units for small firms on a service road along the inside of the by-pass
  ...row('northfield', factory, STREETS.northfield, -17.5, [[45, UNITS, 1990], [90, UNITS, 1984], [190, UNITS, 1982], [235, UNITS, 1987]]),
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
  // the distribution centre inside the by-pass by its junction with Cross Street East
  lot('distribution-centre', factory, beside(STREETS.depot, 58.2, -25.5), 'distribution-centre', 2005),
);

// The plots below were added last of all, each with a seed of its own, so that every plot above keeps its seed.
plots.push(
  // the terrace that closes the north side of Albert Street, where a gap was left in the row
  { ...lot('albert-n-14', home, beside(STREETS.albert, 78, 13), TERRACE, 1873), seed: 401 },
);
