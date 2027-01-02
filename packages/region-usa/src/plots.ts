import type { Plot } from '@ah/kit';

const E = Math.PI / 2; // front faces east (+x)
const W = -Math.PI / 2; // front faces west (-x)
const S = 0; // front faces south (+z)
const N = Math.PI; // front faces north (-z)

/**
 * The town plan. World axes: +x east, +z south. Center Square is at the origin; Main Street runs
 * north-south along x = 0 and Market Street east-west along z = 0; the river flows west to east
 * along z = 116. The streets, the canal, the railroad and the ground itself are in `site.ts`.
 *
 * Four things shape which plot holds what.
 *
 * The Lenape hamlet stands on the river terrace by the ford, at no particular angle to anything,
 * and every plot of it is cleared for good in 1742 (`until`): the town that follows is surveyed
 * over it on a grid and nothing is built on what was there.
 *
 * In the old town some plots stop at a durable building (`keep`), which is how a stone house of
 * 1768 or a temple-fronted bank comes to stand among newer neighbours.
 *
 * Most later stages of each lineage stand on new ground (`since`): the south side by the
 * railroad, the streetcar streets to the north, the subdivisions beyond them, the highway strip
 * to the east.
 *
 * And the plots with `until: RENEWAL` were cleared in the urban renewal of the 1960s for parking
 * lots (drawn by the site), on some of which something was built again fifty years later.
 */

/** The year the Lenape plots are cleared. */
const GONE = 1742;
/** The year the urban renewal authority's bulldozers arrived. */
const RENEWAL = 1965;

/** Stages that a downtown store plot never sees: they were built elsewhere. */
const ELSEWHERE_STORES = ['trading-post', 'market-house', 'market-hall', 'shopping-center', 'shopping-mall'];

export const plots: Plot[] = [
  // ================================================================ the Lenape hamlet (to 1742)
  { id: 'wigwam-1', lineage: 'home', x: -30, z: 55, rotY: 0.5, seed: 101, skip: ['log-house'], until: GONE },
  { id: 'wigwam-2', lineage: 'home', x: -58, z: 90, rotY: 2.7, seed: 102, skip: ['log-house'], until: GONE },
  { id: 'wigwam-3', lineage: 'home', x: 30, z: 52, rotY: -0.5, seed: 103, skip: ['log-house'], until: GONE },
  { id: 'wigwam-4', lineage: 'home', x: 66, z: 50, rotY: 0.4, seed: 104, skip: ['log-house'], until: GONE },
  { id: 'wigwam-5', lineage: 'home', x: -70, z: 46, rotY: 1.2, seed: 105, skip: ['log-house'], until: GONE },
  { id: 'wigwam-6', lineage: 'home', x: -24, z: 18, rotY: 1.3, seed: 106, skip: ['log-house'], until: GONE },
  { id: 'longhouse', lineage: 'mansion', x: 38, z: 14, rotY: 0.35, seed: 107, until: GONE },
  { id: 'longhouse-2', lineage: 'mansion', x: -64, z: 21, rotY: -0.3, seed: 108, until: GONE },
  { id: 'garden-1', lineage: 'farm', x: -118, z: 34, rotY: 0.2, seed: 109, until: GONE },
  { id: 'garden-2', lineage: 'farm', x: 112, z: 28, rotY: -0.15, seed: 110, until: GONE },
  // a trader's storehouse beside the hamlet, in its last decades: on the terrace between the river path and the bank,
  // its door to the path
  { id: 'trading-post', lineage: 'mainstreet', x: -28, z: 88, rotY: 3.05, seed: 111, since: 1705, until: GONE },

  // ================================================================ the river
  // the ford, the ferry, the covered bridge and the steel bridge of 1896, all where the path crosses
  { id: 'crossing', lineage: 'crossing', x: 0, z: 116, rotY: S, seed: 11, hero: true, skip: ['railroad-bridge', 'highway-bridge'], keep: 'steel-bridge' },
  { id: 'railroad-bridge', lineage: 'crossing', x: -250, z: 127, rotY: S, seed: 12, since: 1903, keep: 'railroad-bridge' },
  { id: 'highway-bridge', lineage: 'crossing', x: 680, z: 270, rotY: S, seed: 13, since: 1958 },

  // the fishing place, then the mill, the waterworks and the iron furnace, on the bank below Front Street
  { id: 'works', lineage: 'works', x: 40, z: 91, rotY: N, seed: 14, hero: true, skip: ['silk-mill', 'blast-furnaces', 'daylight-factory', 'steel-stacks', 'fulfilment-center'] },
  { id: 'silk-mill', lineage: 'works', x: 150, z: 91, rotY: N, seed: 15, since: 1886, keep: 'silk-mill' },
  { id: 'daylight-factory', lineage: 'works', x: 250, z: 93.5, rotY: N, seed: 16, since: 1917, keep: 'daylight-factory' },
  // the steel works south of the tracks: cold from 1995, a monument from 2011
  { id: 'blast-furnaces', lineage: 'works', x: 150, z: 232, rotY: N, seed: 17, since: 1907, skip: ['daylight-factory', 'fulfilment-center'] },
  { id: 'fulfilment-center', lineage: 'works', x: -164, z: -777, rotY: S, seed: 18, since: 2016 },

  // the canal lock, where the canal comes back to the river
  { id: 'canal-lock', lineage: 'depot', x: -110, z: 90, rotY: N, seed: 19, since: 1829, keep: 'canal-lock' },

  // ================================================================ Center Square
  // the stockade and the colonial courthouse stand in the middle of it until 1862
  { id: 'courthouse-square', lineage: 'courthouse', x: 0, z: 0, rotY: S, seed: 21, skip: ['greek-revival-courthouse', 'victorian-courthouse', 'city-hall', 'federal-building', 'civic-center'] },
  // (the market house stood in the square too, and went with the courthouse)
  { id: 'market-house', lineage: 'mainstreet', x: 0, z: -24, rotY: S, seed: 22, since: 1755, until: 1862, keep: 'market-house' },
  // the courthouse of 1839, enlarged in 1871, on Main Street just north of the square
  { id: 'courthouse', lineage: 'courthouse', x: -27.5, z: -63, rotY: E, seed: 23, since: 1839, hero: true, keep: 'victorian-courthouse' },
  { id: 'city-hall', lineage: 'courthouse', x: 140, z: -27.5, rotY: S, seed: 24, since: 1908, keep: 'city-hall' },
  { id: 'federal-building', lineage: 'courthouse', x: 27.5, z: -138, rotY: W, seed: 25, since: 1934, keep: 'federal-building' },
  { id: 'civic-center', lineage: 'courthouse', x: -150, z: 44.5, rotY: S, seed: 26, since: 1967 },

  // round the square: the tavern, the bank that becomes the tower, and the stores
  { id: 'tavern', lineage: 'tavern', x: -53.5, z: -21, rotY: E, seed: 27, hero: true, keep: 'colonial-tavern' },
  { id: 'office', lineage: 'office', x: 54.5, z: -21, rotY: W, seed: 28, hero: true, keep: 'art-deco-tower' },
  { id: 'mainstreet', lineage: 'mainstreet', x: 53.5, z: 21, rotY: W, seed: 29, hero: true, skip: [...ELSEWHERE_STORES, 'department-store'] },
  { id: 'store-2', lineage: 'mainstreet', x: -53.5, z: 21, rotY: E, seed: 30, lag: 0.3, skip: ELSEWHERE_STORES, keep: 'department-store' },
  { id: 'store-3', lineage: 'mainstreet', x: 86, z: 17.5, rotY: N, seed: 31, since: 1868, lag: 0.35, skip: [...ELSEWHERE_STORES, 'department-store'] },
  { id: 'market-hall', lineage: 'mainstreet', x: 125.5, z: -80, rotY: W, seed: 32, since: 1889, keep: 'market-hall' },

  // ================================================================ churches
  { id: 'church', lineage: 'church', x: 25.5, z: -70, rotY: W, seed: 33, hero: true, skip: ['meeting-house'], keep: 'steepled-church' },
  { id: 'meeting-house', lineage: 'church', x: -130, z: -25.5, rotY: S, seed: 34, since: 1768, keep: 'meeting-house' },
  { id: 'gothic-church', lineage: 'church', x: -195, z: 25.5, rotY: N, seed: 35, since: 1867, keep: 'gothic-revival-church' },
  { id: 'onion-domed-church', lineage: 'church', x: -82.5, z: 145.5, rotY: W, seed: 36, since: 1906, keep: 'onion-domed-church' },
  { id: 'synagogue', lineage: 'church', x: 150, z: -190.5, rotY: N, seed: 37, since: 1959, keep: 'modern-synagogue' },
  { id: 'megachurch', lineage: 'church', x: -457, z: -117, rotY: -0.353, seed: 38, since: 1996 },

  // ================================================================ banks and offices
  { id: 'bank-2', lineage: 'office', x: -85, z: 18.5, rotY: N, seed: 41, since: 1834, lag: 0.5, keep: 'victorian-bank' },
  { id: 'office-3', lineage: 'office', x: 170, z: 18.5, rotY: N, seed: 42, since: 1903, keep: 'tall-office-building' },
  // (brought down in 2019: the stage's own `end` clears the plot)
  { id: 'corporate-tower', lineage: 'office', x: -290, z: -60, rotY: S, seed: 43, since: 1972, skip: ['glass-office'] },
  { id: 'glass-office', lineage: 'office', x: -185, z: -18.5, rotY: S, seed: 44, since: 2015 },

  // ================================================================ mansions
  // the first family's lot on Market Street is rebuilt with every fashion until the 1890s
  { id: 'mansion', lineage: 'mansion', x: 84, z: -19.5, rotY: S, seed: 45, since: 1768, hero: true, keep: 'beaux-arts-mansion' },
  { id: 'mansion-2', lineage: 'mansion', x: -84, z: -19.5, rotY: S, seed: 46, since: 1768, lag: 0.4, keep: 'georgian-mansion' },
  { id: 'mansion-3', lineage: 'mansion', x: -19.5, z: -192, rotY: E, seed: 47, since: 1803, keep: 'federal-mansion' },
  { id: 'mansion-4', lineage: 'mansion', x: 19.5, z: -192, rotY: W, seed: 48, since: 1836, keep: 'greek-revival-mansion' },
  // the hill: College Avenue
  // (built with the avenue: the lots were not sold until it was laid out in 1865)
  { id: 'mansion-5', lineage: 'mansion', x: -40, z: -235.5, rotY: S, seed: 49, since: 1865, lag: 0.22, keep: 'italianate-villa' },
  { id: 'mansion-6', lineage: 'mansion', x: -70, z: -235.5, rotY: S, seed: 50, since: 1914, keep: 'colonial-revival-mansion' },
  // and three houses out among the trees
  { id: 'organic-house', lineage: 'mansion', x: -150, z: -396, rotY: S, seed: 51, since: 1937, keep: 'organic-house' },
  { id: 'postmodern-house', lineage: 'mansion', x: -196, z: -382, rotY: S, seed: 52, since: 1964, keep: 'postmodern-house' },
  { id: 'glass-pavilion-house', lineage: 'mansion', x: -100, z: -382, rotY: S, seed: 53, since: 2012 },

  // ================================================================ taverns, hotels and the strip
  { id: 'turnpike-inn', lineage: 'tavern', x: -126, z: 17.5, rotY: N, seed: 55, since: 1815, until: RENEWAL, keep: 'turnpike-inn' },
  { id: 'railroad-hotel', lineage: 'tavern', x: -17.5, z: 181.5, rotY: E, seed: 56, since: 1873, keep: 'railroad-hotel' },
  { id: 'corner-saloon', lineage: 'tavern', x: 17.5, z: 146.5, rotY: S, seed: 57, since: 1895, skip: ['diner', 'motel', 'hamburger-stand'] },
  { id: 'diner', lineage: 'tavern', x: 283, z: -25, rotY: S, seed: 58, since: 1941, keep: 'diner' },
  { id: 'motel', lineage: 'tavern', x: 262, z: 30, rotY: N, seed: 59, since: 1956, keep: 'motel' },
  // (pulled down in 1984, like nearly all of its kind: the stage's own `end` clears the plot)
  { id: 'hamburger-stand', lineage: 'tavern', x: 312, z: -27, rotY: S, seed: 60, since: 1962, skip: ['brewpub'] },

  // ================================================================ leisure and learning
  { id: 'schoolhouse', lineage: 'culture', x: -64, z: -131.5, rotY: S, seed: 61, since: 1810, hero: true, keep: 'eight-square-school' },
  { id: 'old-main', lineage: 'culture', x: 60, z: -239.5, rotY: S, seed: 62, since: 1868, keep: 'old-main' },
  { id: 'opera-house', lineage: 'culture', x: 186, z: -23.5, rotY: S, seed: 63, since: 1881, keep: 'opera-house' },
  { id: 'library', lineage: 'culture', x: -23.5, z: -138, rotY: E, seed: 64, since: 1904, keep: 'public-library' },
  { id: 'ballpark', lineage: 'culture', x: 160, z: -250, rotY: S, seed: 65, since: 1909, keep: 'ballpark' },
  { id: 'movie-palace', lineage: 'culture', x: 135, z: 23.5, rotY: N, seed: 66, since: 1927, keep: 'movie-palace' },
  { id: 'drive-in', lineage: 'culture', x: 362, z: 66, rotY: N, seed: 67, since: 1948, keep: 'drive-in' },
  { id: 'arena', lineage: 'culture', x: 170, z: -77, rotY: N, seed: 68, since: 2014 },

  // ================================================================ the railroad, the road and the air
  { id: 'depot', lineage: 'depot', x: 40, z: 190.5, rotY: N, seed: 69, since: 1855, hero: true, keep: 'victorian-station' },
  { id: 'gas-station', lineage: 'depot', x: 245, z: -25, rotY: S, seed: 70, since: 1937, keep: 'gas-station' },
  { id: 'airport-terminal', lineage: 'depot', x: -560, z: -230, rotY: S, seed: 71, since: 1950 },

  // ================================================================ shopping moves out
  { id: 'shopping-center', lineage: 'mainstreet', x: 306, z: 32, rotY: N, seed: 72, since: 1957, keep: 'shopping-center' },
  { id: 'shopping-mall', lineage: 'mainstreet', x: 330, z: -190, rotY: S, seed: 73, since: 1976, keep: 'shopping-mall' },

  // ================================================================ where the work was done from: rows
  // cabins, then alley houses, then the iron company's row, beside the works
  { id: 'row', lineage: 'row', x: 83, z: 86, rotY: N, seed: 75, hero: true, keep: 'company-houses' },
  { id: 'alley-houses', lineage: 'row', x: 94.5, z: 48, rotY: E, seed: 76, since: 1808, keep: 'alley-houses' },
  { id: 'row-houses', lineage: 'row', x: -45, z: 150.5, rotY: S, seed: 77, since: 1888, keep: 'row-houses' },
  { id: 'row-houses-2', lineage: 'row', x: 30, z: 248.5, rotY: S, seed: 78, since: 1888, lag: 0.4, keep: 'row-houses' },
  { id: 'war-housing', lineage: 'row', x: -40, z: 248.5, rotY: S, seed: 79, since: 1918, keep: 'war-housing' },
  { id: 'war-housing-2', lineage: 'row', x: -70, z: 248.5, rotY: S, seed: 80, since: 1918, keep: 'war-housing' },
  { id: 'public-housing', lineage: 'row', x: -150, z: 248.5, rotY: S, seed: 81, since: 1939, keep: 'public-housing' },
  { id: 'trailer-court', lineage: 'row', x: 285, z: 86, rotY: N, seed: 82, since: 1955, keep: 'trailer-court' },
  { id: 'garden-apartments', lineage: 'row', x: 260, z: -121.5, rotY: S, seed: 83, since: 1972, keep: 'garden-apartments' },
  { id: 'five-over-one', lineage: 'row', x: -76, z: 59, rotY: S, seed: 84, since: 2019 },

  // ================================================================ farms
  { id: 'farm', lineage: 'farm', x: -330, z: -230, rotY: S, seed: 85, since: 1745, hero: true, keep: 'bank-barn-farm' },
  // the farm north of the town, sold in 1951 for a subdivision
  { id: 'farm-2', lineage: 'farm', x: 150, z: -360, rotY: S, seed: 86, since: 1745, lag: 0.4, until: 1951, keep: 'bank-barn-farm' },
  // (on the south side of the road west, square to it where it bends)
  { id: 'dairy-farm', lineage: 'farm', x: -400, z: -18, rotY: N - 0.316, seed: 87, since: 1925 },

  // ================================================================ the family home
  // --- Main Street, by the square
  { id: 'home-1', lineage: 'home', x: 15.5, z: -47, rotY: W, seed: 201, since: 1741, hero: true, keep: 'italianate-house' },
  { id: 'home-2', lineage: 'home', x: 15.5, z: -93, rotY: W, seed: 202, since: 1741, lag: 0.3, until: 1879, keep: 'federal-row-house' },
  { id: 'home-3', lineage: 'home', x: -15.5, z: -94, rotY: E, seed: 203, since: 1741, lag: 0.5, keep: 'stone-house' },
  { id: 'home-4', lineage: 'home', x: 15.5, z: 48, rotY: W, seed: 204, since: 1741, lag: 0.15, until: 1869, keep: 'federal-row-house' },
  { id: 'home-5', lineage: 'home', x: -15.5, z: 48, rotY: E, seed: 205, since: 1741, lag: 0.4, until: 1873, keep: 'greek-revival-house' },
  // --- Market Street west
  { id: 'home-6', lineage: 'home', x: -158, z: -15.5, rotY: S, seed: 206, since: 1741, lag: 0.6, keep: 'stone-house' },
  { id: 'home-7', lineage: 'home', x: -176, z: -15.5, rotY: S, seed: 207, since: 1768, lag: 0.5, until: 1877, keep: 'italianate-house' },
  { id: 'home-8', lineage: 'home', x: -194, z: -15.5, rotY: S, seed: 208, since: 1805, lag: 0.5, until: 1881, keep: 'queen-anne-house' },
  { id: 'home-9', lineage: 'home', x: -150, z: 15.5, rotY: N, seed: 209, since: 1805, lag: 0.3, until: 1874, keep: 'federal-row-house' },
  { id: 'home-10', lineage: 'home', x: -168, z: 15.5, rotY: N, seed: 210, since: 1805, lag: 0.7, until: 1879, keep: 'italianate-house' },
  // --- Front Street
  { id: 'home-11', lineage: 'home', x: -48, z: 56.5, rotY: S, seed: 211, since: 1741, lag: 0.7, until: 1880, keep: 'italianate-house' },
  { id: 'home-12', lineage: 'home', x: -68, z: 56.5, rotY: S, seed: 212, since: 1768, lag: 0.6, until: RENEWAL, keep: 'greek-revival-house' },
  { id: 'home-13', lineage: 'home', x: -88, z: 56.5, rotY: S, seed: 213, since: 1805, lag: 0.6, until: RENEWAL, keep: 'federal-row-house' },
  { id: 'home-14', lineage: 'home', x: 60, z: 56.5, rotY: S, seed: 214, since: 1768, lag: 0.3, until: 1885, keep: 'federal-row-house' },
  // --- Main Street north of Walnut Street
  { id: 'home-15', lineage: 'home', x: 15.5, z: -169.5, rotY: W, seed: 215, since: 1805, lag: 0.8, keep: 'greek-revival-house' },
  { id: 'home-16', lineage: 'home', x: -15.5, z: -169.5, rotY: E, seed: 216, since: 1842, lag: 0.6, keep: 'italianate-house' },
  // --- behind City Hall: a block cleared in 1966, a parking lot until the arena
  { id: 'home-17', lineage: 'home', x: 150, z: -92.5, rotY: N, seed: 217, since: 1868, lag: 0.5, until: RENEWAL + 1, keep: 'italianate-house' },
  { id: 'home-18', lineage: 'home', x: 168, z: -92.5, rotY: N, seed: 218, since: 1890, lag: 0.2, until: RENEWAL + 1, keep: 'queen-anne-house' },
  { id: 'home-19', lineage: 'home', x: 186, z: -92.5, rotY: N, seed: 219, since: 1890, lag: 0.6, until: RENEWAL + 1, keep: 'queen-anne-house' },
  // --- College Avenue
  { id: 'home-20', lineage: 'home', x: 50, z: -200.5, rotY: N, seed: 220, since: 1868, lag: 0.3, keep: 'italianate-house' },
  { id: 'home-21', lineage: 'home', x: 68, z: -200.5, rotY: N, seed: 221, since: 1890, keep: 'queen-anne-house' },
  { id: 'home-22', lineage: 'home', x: 86, z: -200.5, rotY: N, seed: 222, since: 1890, lag: 0.5, keep: 'queen-anne-house' },
  { id: 'home-23', lineage: 'home', x: -50, z: -200.5, rotY: N, seed: 223, since: 1868, lag: 0.7, keep: 'italianate-house' },
  { id: 'home-24', lineage: 'home', x: -68, z: -200.5, rotY: N, seed: 224, since: 1890, lag: 0.3, keep: 'queen-anne-house' },
  { id: 'home-25', lineage: 'home', x: -86, z: -200.5, rotY: N, seed: 225, since: 2018 },
  // --- the streetcar streets: Main Street north of College Avenue
  { id: 'home-26', lineage: 'home', x: 15.5, z: -232, rotY: W, seed: 226, since: 1890, lag: 0.1, keep: 'queen-anne-house' },
  { id: 'home-27', lineage: 'home', x: -15.5, z: -232, rotY: E, seed: 227, since: 1890, lag: 0.7, keep: 'queen-anne-house' },
  { id: 'home-28', lineage: 'home', x: 15.5, z: -250, rotY: W, seed: 228, since: 1911, keep: 'foursquare' },
  { id: 'home-29', lineage: 'home', x: -15.5, z: -250, rotY: E, seed: 229, since: 1911, lag: 0.4, keep: 'foursquare' },
  { id: 'home-30', lineage: 'home', x: 15.5, z: -268, rotY: W, seed: 230, since: 1911, lag: 0.7, keep: 'foursquare' },
  { id: 'home-31', lineage: 'home', x: -15.5, z: -268, rotY: E, seed: 231, since: 1921, keep: 'bungalow' },
  { id: 'home-32', lineage: 'home', x: 15.5, z: -286, rotY: W, seed: 232, since: 1921, lag: 0.3, keep: 'bungalow' },
  { id: 'home-33', lineage: 'home', x: -15.5, z: -286, rotY: E, seed: 233, since: 1921, lag: 0.6, keep: 'bungalow' },
  { id: 'home-34', lineage: 'home', x: 15.5, z: -304, rotY: W, seed: 234, since: 1921, lag: 0.8, skip: ['foursquare'], keep: 'bungalow' },
  // --- Sycamore Lane: the Levitt houses of 1952 on the farm's fields
  { id: 'levitt-1', lineage: 'home', x: 40, z: -324.5, rotY: N, seed: 241, since: 1952, keep: 'levittowner' },
  { id: 'levitt-2', lineage: 'home', x: 62, z: -324.5, rotY: N, seed: 242, since: 1952, lag: 0.1, keep: 'levittowner' },
  { id: 'levitt-3', lineage: 'home', x: 84, z: -324.5, rotY: N, seed: 243, since: 1952, lag: 0.15, keep: 'levittowner' },
  { id: 'levitt-4', lineage: 'home', x: 106, z: -324.5, rotY: N, seed: 244, since: 1952, lag: 0.2, keep: 'levittowner' },
  { id: 'levitt-5', lineage: 'home', x: 40, z: -355.5, rotY: S, seed: 245, since: 1952, lag: 0.05, keep: 'levittowner' },
  { id: 'levitt-6', lineage: 'home', x: 62, z: -355.5, rotY: S, seed: 246, since: 1952, lag: 0.25, keep: 'levittowner' },
  { id: 'levitt-7', lineage: 'home', x: 84, z: -355.5, rotY: S, seed: 247, since: 1952, lag: 0.3, keep: 'levittowner' },
  { id: 'levitt-8', lineage: 'home', x: 128, z: -355.5, rotY: S, seed: 248, since: 1952, lag: 0.35, keep: 'levittowner' },
  { id: 'levitt-9', lineage: 'home', x: 150, z: -355.5, rotY: S, seed: 249, since: 1952, lag: 0.4, keep: 'levittowner' },
  { id: 'levitt-10', lineage: 'home', x: 172, z: -355.5, rotY: S, seed: 250, since: 1952, lag: 0.45, keep: 'levittowner' },
  { id: 'levitt-11', lineage: 'home', x: 150, z: -324.5, rotY: N, seed: 251, since: 1952, lag: 0.5, keep: 'levittowner' },
  // --- Cherry Lane: split-levels
  { id: 'split-1', lineage: 'home', x: 20, z: -386.5, rotY: N, seed: 252, since: 1966, keep: 'split-level' },
  { id: 'split-2', lineage: 'home', x: 44, z: -386.5, rotY: N, seed: 253, since: 1966, lag: 0.3, keep: 'split-level' },
  { id: 'split-3', lineage: 'home', x: 68, z: -386.5, rotY: N, seed: 254, since: 1966, lag: 0.5, keep: 'split-level' },
  { id: 'split-4', lineage: 'home', x: 20, z: -417.5, rotY: S, seed: 255, since: 1966, lag: 0.2, keep: 'split-level' },
  { id: 'split-5', lineage: 'home', x: 44, z: -417.5, rotY: S, seed: 256, since: 1966, lag: 0.6, keep: 'split-level' },
  // --- Orchard Lane: the big houses of the 1990s, and two of the 2010s
  { id: 'mcmansion-1', lineage: 'home', x: -40, z: -379.5, rotY: S, seed: 257, since: 1998, keep: 'mcmansion' },
  { id: 'mcmansion-2', lineage: 'home', x: -64, z: -379.5, rotY: S, seed: 258, since: 1998, lag: 0.3, keep: 'mcmansion' },
  { id: 'mcmansion-3', lineage: 'home', x: -40, z: -346.5, rotY: N, seed: 259, since: 1998, lag: 0.5, keep: 'mcmansion' },
  { id: 'mcmansion-4', lineage: 'home', x: -64, z: -346.5, rotY: N, seed: 260, since: 1998, lag: 0.7, keep: 'mcmansion' },
  { id: 'farmhouse-1', lineage: 'home', x: -88, z: -346.5, rotY: N, seed: 261, since: 2018 },
  { id: 'farmhouse-2', lineage: 'home', x: -112, z: -346.5, rotY: N, seed: 262, since: 2018 },
];

// ================================================================ the streets fill up
// The side streets of the grid, the south side and College Avenue: house after house, each
// stopping at the fashion of the decade its street was built up.

let seed = 300;
/** One house plot: [x, z, rotY, since, keep, lag?, until?]. */
type Lot = [x: number, z: number, rotY: number, since: number, keep: string, lag?: number, until?: number];
function lots(prefix: string, lineage: string, list: Lot[]): Plot[] {
  return list.map(([x, z, rotY, since, keep, lag, until], i) => ({
    id: `${prefix}-${i + 1}`,
    lineage,
    x,
    z,
    rotY,
    seed: seed++,
    since,
    keep,
    lag,
    until,
    // (nobody pulled down a ten-year-old foursquare for a bungalow)
    skip: keep === 'bungalow' ? ['foursquare'] : undefined,
  }));
}

plots.push(
  // --- Walnut Street, the first street behind Market Street
  ...lots('walnut', 'home', [
    [-94, -93, N, 1768, 'stone-house', 0.7],
    [-76, -93, N, 1805, 'federal-row-house', 0.4],
    [-58, -93, N, 1805, 'greek-revival-house', 0.7],
    [40, -93, N, 1805, 'federal-row-house', 0.2],
    [58, -93, N, 1805, 'italianate-house', 0.6],
    [76, -93, N, 1842, 'greek-revival-house', 0.3],
    [94, -93, N, 1842, 'italianate-house', 0.5],
    [-94, -123.5, S, 1842, 'greek-revival-house', 0.5],
    [58, -123.5, S, 1842, 'italianate-house', 0.4],
    [76, -123.5, S, 1868, 'italianate-house', 0.2],
    [94, -123.5, S, 1868, 'queen-anne-house', 0.5],
  ]),
  // --- Second Street and West Street
  ...lots('second', 'home', [
    [92.5, -72, E, 1805, 'federal-row-house', 0.6],
    [92.5, -54, E, 1842, 'italianate-house', 0.2],
    [92.5, -150, E, 1868, 'italianate-house', 0.6],
    [92.5, -168, E, 1890, 'queen-anne-house', 0.3],
    [123.5, -150, W, 1868, 'queen-anne-house', 0.7],
    [123.5, -168, W, 1890, 'queen-anne-house', 0.5],
  ]),
  ...lots('west', 'home', [
    [-92.5, -72, W, 1805, 'federal-row-house', 0.3],
    [-92.5, -54, W, 1805, 'greek-revival-house', 0.8],
    [-123.5, -74, E, 1842, 'italianate-house', 0.3],
    [-123.5, -56, E, 1842, 'greek-revival-house', 0.4],
    [-123.5, 48, E, 1842, 'italianate-house', 0.5, RENEWAL],
    [-92.5, -150, W, 1868, 'italianate-house', 0.4],
    [-92.5, -168, W, 1890, 'queen-anne-house', 0.2],
    [-123.5, -150, E, 1868, 'queen-anne-house', 0.8],
    [-123.5, -168, E, 1890, 'queen-anne-house', 0.6],
  ]),
  // --- Front Street
  ...lots('front', 'home', [
    [42, 56.5, S, 1768, 'stone-house', 0.5, 1888],
    [78, 56.5, S, 1805, 'federal-row-house', 0.5],
    [124, 56.5, S, 1842, 'greek-revival-house', 0.2],
    [142, 56.5, S, 1842, 'italianate-house', 0.6],
    [160, 56.5, S, 1868, 'italianate-house', 0.3],
    [178, 56.5, S, 1868, 'italianate-house', 0.7],
    [196, 56.5, S, 1890, 'queen-anne-house', 0.4],
  ]),
  ...lots('front-row', 'row', [[190, 86, N, 1888, 'row-houses', 0.2]]),
  // --- the outer blocks of the old grid, built up after the railroad came
  ...lots('walnut-east', 'home', [
    [124, -123.5, S, 1868, 'italianate-house', 0.5],
    [142, -123.5, S, 1868, 'queen-anne-house', 0.9],
    [160, -123.5, S, 1890, 'queen-anne-house', 0.2],
    [178, -123.5, S, 1890, 'queen-anne-house', 0.7],
    [196, -123.5, S, 1911, 'foursquare', 0.2],
    [200.5, -64, E, 1890, 'queen-anne-house', 0.5, RENEWAL + 1],
    [196, 15, N, 1868, 'italianate-house', 0.8],
  ]),
  ...lots('walnut-west', 'home', [
    [-124, -123.5, S, 1868, 'italianate-house', 0.3],
    [-142, -123.5, S, 1868, 'italianate-house', 0.8],
    [-160, -123.5, S, 1890, 'queen-anne-house', 0.3],
    [-178, -123.5, S, 1890, 'queen-anne-house', 0.6],
    [-196, -123.5, S, 1911, 'foursquare', 0.3],
    [-142, -92.5, N, 1868, 'italianate-house', 0.4],
    [-160, -92.5, N, 1868, 'queen-anne-house', 0.9],
    [-178, -92.5, N, 1890, 'queen-anne-house', 0.4],
    [-196, -92.5, N, 1890, 'queen-anne-house', 0.8],
    [-200.5, -64, W, 1890, 'queen-anne-house', 0.1],
    [-200.5, -46, W, 1911, 'foursquare', 0.5],
  ]),
  ...lots('third', 'home', [
    [231.5, -90, W, 1890, 'queen-anne-house', 0.6],
    [231.5, -72, W, 1911, 'foursquare', 0.1],
    [231.5, -54, W, 1911, 'foursquare', 0.6],
    [231.5, 30, W, 1911, 'foursquare', 0.4, 1955],
    [231.5, 50, W, 1921, 'bungalow', 0.3],
  ]),
  // --- College Avenue and the streets off it
  ...lots('college', 'home', [
    [122, -200.5, N, 1890, 'queen-anne-house', 0.4],
    [178, -200.5, N, 1911, 'foursquare', 0.3],
    [196, -200.5, N, 1921, 'bungalow', 0.2],
    [-124, -200.5, N, 1890, 'queen-anne-house', 0.5],
    [-142, -200.5, N, 1890, 'queen-anne-house', 0.9],
    [-160, -200.5, N, 1911, 'foursquare', 0.2],
    [-178, -200.5, N, 1911, 'foursquare', 0.6],
    [-196, -200.5, N, 1921, 'bungalow', 0.4],
    [-124, -231.5, S, 1911, 'foursquare', 0.4],
    [-142, -231.5, S, 1911, 'foursquare', 0.8],
    [-160, -231.5, S, 1921, 'bungalow', 0.1],
    [-178, -231.5, S, 1921, 'bungalow', 0.5],
    [100, -231.5, S, 1890, 'queen-anne-house', 0.8],
    [204, -231.5, S, 1921, 'bungalow', 0.7],
  ]),
  // --- the south side: Third Street and Fourth Street, between the river, the tracks and the works
  ...lots('south', 'row', [
    [50, 150.5, S, 1888, 'row-houses', 0.1],
    [80, 150.5, S, 1888, 'row-houses', 0.5],
    [124, 150.5, S, 1888, 'row-houses', 0.3],
    [154, 150.5, S, 1888, 'row-houses', 0.7],
    [-130, 150.5, S, 1888, 'row-houses', 0.2],
    [-160, 150.5, S, 1888, 'row-houses', 0.6],
    [-50, 177.5, N, 1888, 'row-houses', 0.4],
    [-80, 177.5, N, 1888, 'row-houses', 0.8],
    [-130, 177.5, N, 1888, 'row-houses', 0.3],
    [76, 177.5, N, 1888, 'row-houses', 0.6],
    [124, 177.5, N, 1888, 'row-houses', 0.9],
    [60, 248.5, S, 1888, 'row-houses', 0.7],
    [-180, 248.5, S, 1918, 'war-housing', 0.3],
    [30, 275.5, N, 1888, 'row-houses', 0.9],
    [60, 275.5, N, 1918, 'war-housing', 0.5],
    [-40, 275.5, N, 1888, 'row-houses', 0.8],
    [-70, 275.5, N, 1918, 'war-housing', 0.6],
    [-150, 275.5, N, 1939, 'public-housing', 0.3],
  ]),
  ...lots('south-home', 'home', [
    [184, 148.5, S, 1890, 'queen-anne-house', 0.5],
    [202, 148.5, S, 1911, 'foursquare', 0.5],
    [-190, 148.5, S, 1890, 'queen-anne-house', 0.7],
    [-208, 148.5, S, 1911, 'foursquare', 0.3],
    [-160, 179.5, N, 1911, 'foursquare', 0.7],
    [-180, 179.5, N, 1921, 'bungalow', 0.5],
    [156, 179.5, N, 1911, 'foursquare', 0.2],
    [176, 179.5, N, 1921, 'bungalow', 0.6],
  ]),
);
