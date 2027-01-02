import type { Plot } from '@ah/kit';
import { bombing1937, jinSack, taipingWar } from './ends';
import { BLOCK, E, GATE, N, ROW, S, W } from './town/plan';

/*
 * The town plan: which lineage stands where. See town/plan.ts for the frame (wall lines, canals,
 * streets and rows) and "The town plan" in docs/LINEAGES-china.md for the story.
 *
 * A walled city in Jiangnan, longer north to south, with a moat all round. The Grand Canal comes
 * down the west side and turns east along the south, where it is the moat. Inside, a grid of streets
 * with canals behind the rows of houses wherever a great compound does not stand across their line;
 * the main east-west canal is the site's river, and the bridge plots stand on it where the four
 * north-south streets cross.
 *
 * Inside the walls:
 *  - north of the main canal, the yamen faces the canal at the centre; the temple and its pagoda stand
 *    in the north-west, the theatre and (from 1860) the Taiping palace behind the yamen, the silk
 *    works and the Ming garden in the north-east, with the museum (from 2006) north of the garden;
 *  - south of it, the commercial band: shops, inns and lanes back to back on the canal S1, with the
 *    market at the central crossing (the hero bridge at x = -55 and the street to the north gate);
 *    behind them more house rows, the second temple and pagoda, the merchant's mansion, the
 *    Confucian temple and school in the south-east and the new stage of 1915;
 *  - gates on all four sides; the west gate, with its water gate, is the hero and is kept in 1958
 *    when the rest of the wall comes down. A gate is cut through the north wall in 1931, and one is
 *    built again on the east side in 2012.
 *
 * Outside: the west suburb between the moat and the Grand Canal (canal arcades backing on the moat,
 * wharves and the customs barrier on the Grand Canal); farms to the south beyond the Grand Canal and
 * to the east; from 1906 the railway north of the moat with its station, the filatures and the straw
 * huts of the 1930s; from 1953 workers' villages, the state silk factory and its blocks, the workers'
 * club and the big-roof school to the north; from the 1990s the new district to the east (industrial
 * park, civic centre, mall, towers, arts centre, new temple, lakeside villas, resettlement estates)
 * and the high-speed station far to the north.
 *
 * Time: the pile-house village of 600 BC stands on the creek where row A will be. The wall comes in
 * 514 BC. The Han town is a handful of houses; the Tang city of wards fills the rows. In 1130 the Jin
 * sack strikes about half the plots then standing inside the walls (they rebuild as canal houses);
 * in 1860 the Taiping war strikes about a third of the rest (they rebuild plainer in the 1870s);
 * houses not struck keep their Ming skywell houses or Qing courtyard houses. The 1937 bombing strikes
 * the station, a filature, the yamen's office of 1930 and shops by the market. Nothing inside the
 * moat put up after 1990 is taller than about 24 m.
 */

let seedNo = 101;
const seed = () => (seedNo = (seedNo * 37 + 11) % 9973);

/** A spread of lags, so neighbours do not rebuild in the same year. */
const LAGS = [0.15, 0.55, 0.3, 0.8, 0.05, 0.45, 0.7, 0.25, 0.9, 0.4, 0.6, 0.1, 0.35, 0.75, 0.5, 0.2, 0.65, 0.85];
let lagNo = 0;
const lag = () => LAGS[lagNo++ % LAGS.length];

const struck = {
  jin: { year: jinSack.year, note: jinSack.note! },
  taiping: { year: taipingWar.year, note: taipingWar.note! },
  bomb: { year: bombing1937.year, note: bombing1937.note! },
  pagoda: {
    year: 1924,
    note:
      'On 25 September 1924 the pagoda, its core hollowed by people taking bricks as charms against illness, fell in a heap, as Leifeng Pagoda in Hangzhou did that same day. ' +
      'The mound of brick lay where it fell for most of the century.',
  },
};

const plot = (lineage: string, id: string, x: number, z: number, rotY: number, o: Partial<Plot> = {}): Plot => ({
  id,
  lineage,
  x,
  z,
  rotY,
  seed: seed(),
  ...o,
});

// ================================================================== houses

/*
 * A house is given as [x, code]. The code's first letter is when the plot was first built on:
 *   v  village (600 BC, a pile house on the creek), h  Han (from 150 BC), t  Tang (from 700),
 *   s  Southern Song (1135), m  Ming (1450);
 * then what became of it:
 *   J  struck by the Jin sack of 1130 (rebuilt as a canal house), T  struck in 1860 (rebuilt plainer
 *      and kept), k  keeps its Ming skywell house, c  keeps its Qing courtyard house.
 */
type House = [number, string];

const SINCE: Record<string, number | undefined> = { v: undefined, h: -150, t: 700, s: 1135, m: 1450 };

/*
 * The houses measure 14.2 to 14.6 m across their eaves, a little more than the 14 m plot, so a run of
 * neighbours listed at 14 m is opened out to 15 m about its middle and slid back inside its block
 * (the westmost block may lean 1.4 m out over the ring canal, as canal houses do). Their porches
 * reach 0.3 m past the plot's front, so each row stands 0.4 m back from its line.
 */
const PITCH = 15;
const REACH = 7.3;
const SET_BACK = 0.4;
const BLOCKS: (readonly [number, number])[] = [[BLOCK.W0[0] - 1.4, BLOCK.W0[1]], BLOCK.W1, BLOCK.C, BLOCK.E1, BLOCK.E0];

function spread(list: House[]): House[] {
  const out: House[] = [];
  for (let i = 0; i < list.length; ) {
    let j = i + 1;
    while (j < list.length && list[j][0] - list[j - 1][0] < 14.1) j++;
    const run = list.slice(i, j);
    const n = run.length;
    const mid = (run[0][0] + run[n - 1][0]) / 2;
    let first = mid - ((n - 1) * PITCH) / 2;
    const block = BLOCKS.find(([l, r]) => mid > l && mid < r);
    if (block && n > 1) {
      first = Math.max(first, block[0] + REACH + 0.1);
      first = Math.min(first, block[1] - REACH - 0.1 - (n - 1) * PITCH);
    }
    run.forEach(([, code], k) => out.push([n > 1 ? Math.round((first + k * PITCH) * 10) / 10 : run[k][0], code]));
    i = j;
  }
  return out;
}

function houses(row: string, z: number, rotY: number, list: House[], hero?: number): Plot[] {
  const placed = spread(list);
  return placed.map(([x, code], i) => {
    const original = list[i][0];
    // the Tang wards filled quickly: their houses keep their lag short
    const l = lag();
    const o: Partial<Plot> = { lag: code[0] === 't' ? Math.round(l * 0.12 * 100) / 100 : l };
    const since = SINCE[code[0]];
    if (since !== undefined) o.since = since;
    if (code.includes('J')) o.struck = struck.jin;
    if (code.includes('T')) {
      o.struck = struck.taiping;
      o.keep = 'rebuilt-house';
    } else if (code.includes('k')) o.keep = 'skywell-house';
    else o.keep = 'courtyard-house';
    if (original === hero) o.hero = true;
    return plot('home', `home-${row}-${String(i + 1).padStart(2, '0')}`, x, z + (rotY === S ? -SET_BACK : SET_BACK), rotY, o);
  });
}

const homePlots: Plot[] = [
  // north of the main canal
  ...houses('a', ROW.A, S, [[-170, 'hJc'], [-156, 'hT'], [-128, 'vJc'], [-114, 'vk'], [-100, 'vJk'], [-86, 'vT'], [-72, 'vc'], [-40, 'vJc'], [30, 'tT'], [55.5, 'tJc'], [69.5, 'tk'], [150.5, 'sT'], [164.5, 'sc']], -86),
  ...houses('b', ROW.B, N, [[-170, 'tJc'], [-156, 'tk'], [-128, 'tJk'], [-114, 'hc'], [-100, 'hJc'], [-86, 'hT'], [-72, 'tk'], [-40, 'tJk'], [30, 'tk'], [55.5, 'tT'], [69.5, 'tJc'], [150.5, 'sk'], [164.5, 'sT']]),
  ...houses('c', ROW.C, S, [[-170, 'tk'], [-156, 'tJk']]),
  ...houses('d', ROW.D, N, [[-170, 'mk'], [-156, 'mT'], [150.5, 'mk'], [164.5, 'mT']]),
  ...houses('e', ROW.E, S, [
    [-170, 'mk'], [-156, 'mk'],
    [-128, 'tJc'], [-114, 'tT'], [-100, 'tk'], [-86, 'tJk'], [-72, 'tT'],
    [-40, 'sc'], [-26, 'sT'], [-12, 'sk'], [2, 'sc'], [16, 'sT'], [30, 'sc'],
    [62, 'mk'], [76, 'mT'], [90, 'mk'], [104, 'mk'], [118, 'mT'],
    [150.5, 'mk'], [164.5, 'mk'],
  ]),
  // south of it, behind the commercial band
  ...houses('cs', ROW.Cb, N, [[-170, 'tJc'], [-156, 'tT'], [-80, 'hJk'], [-66, 'hT'], [-40, 'tk'], [-26, 'tJk'], [-12, 'tT'], [2, 'tk'], [16, 'tJc'], [30, 'tk']]),
  ...houses('ds', ROW.Db, S, [[-170, 'mk'], [-156, 'mT'], [-66, 'tJc'], [-40, 'sk'], [-26, 'sc'], [-12, 'sT'], [2, 'sc'], [16, 'sk'], [30, 'sT']]),
  ...houses('es', ROW.Eb, N, [
    [-170, 'mT'], [-156, 'mk'],
    [-128, 'sc'], [-114, 'sk'], [-100, 'sT'], [-86, 'sc'], [-72, 'sk'],
    [-40, 'mk'], [-26, 'mT'], [-12, 'mk'], [2, 'mk'], [16, 'mT'], [30, 'mk'],
    [62, 'mk'], [76, 'mk'], [90, 'mT'], [104, 'mk'], [118, 'mk'],
    [150.5, 'mT'], [164.5, 'mk'],
  ]),
  // walk-ups of the 1990s, north of the railway (road along their backs, -Z)
  ...[-160, 120, 160, 200].map((x, i) => plot('home', `home-walkup-${i + 1}`, x, -457.5, S, { since: 1996, keep: 'walk-up', lag: 0.1 * i })),
  // towers of the new district, on its service lane and its front road (road along +Z): a tower is
  // 30 m square on its 14 m plot, and stands behind the pavement
  ...[330, 365, 400].map((x, i) => plot('home', `home-tower-${i + 1}`, x, -169.5, S, { since: 2012, lag: 0.2 * i })),
  ...[555, 590].map((x, i) => plot('home', `home-tower-${i + 4}`, x, -95.5, S, { since: 2012, lag: 0.3 + 0.3 * i })),
];

/*
 * Three Ming houses on the north bank east of the south-gate road, backing on the canal N1. They are
 * written out with their own seeds and lags, and listed last, so that adding them moves no other
 * plot's seed or lag.
 */
const bankHomes: Plot[] = [
  { id: 'home-a-14', lineage: 'home', x: 85.9, z: ROW.A - SET_BACK, rotY: S, seed: 4127, since: 1450, lag: 0.35, keep: 'skywell-house' },
  { id: 'home-a-15', lineage: 'home', x: 100.9, z: ROW.A - SET_BACK, rotY: S, seed: 7309, since: 1450, lag: 0.6, struck: struck.taiping, keep: 'rebuilt-house' },
  { id: 'home-a-16', lineage: 'home', x: 115.9, z: ROW.A - SET_BACK, rotY: S, seed: 2853, since: 1450, lag: 0.2, keep: 'courtyard-house' },
];

// ================================================================== the commercial band south of the main canal

// rows A' (facing north onto the south bank street) and B' (facing south onto S2), back to back on S1
const A2 = ROW.Ab;
const B2 = ROW.Bb;
const LANE_A = A2 + 2; // a lane plot (18 deep) sits with its back on the canal
const LANE_B = B2 - 2;

const marketPlots: Plot[] = [
  // the market at the central crossing: every stage but the mall, its 1925 block bombed in 1937
  plot('market', 'market-crossing', -38.2, A2, N, { hero: true, struck: struck.bomb, keep: 'state-store' }),
  plot('market', 'market-2', -74, A2, N, { since: 700, lag: 0.3, keep: 'canal-arcade', until: 2013 }),
  plot('market', 'market-3', -102, A2, N, { since: 1135, lag: 0.5, keep: 'pawnshop' }),
  plot('market', 'market-4', 15, A2, N, { lag: 0.4, keep: 'republican-block' }),
  plot('market', 'market-5', 90, A2, N, { since: 1135, lag: 0.2, skip: ['republican-block'], keep: 'state-store' }),
  plot('market', 'market-6', -128, B2, S, { since: 1520, lag: 0.9, struck: struck.taiping, keep: 'pawnshop' }),
  plot('market', 'market-7', -38.2, B2, S, { since: 700, lag: 0.6, skip: ['republican-block'], keep: 'state-store' }),
  plot('market', 'market-8', -11.5, B2, S, { since: 1135, lag: 0.1, struck: struck.bomb, keep: 'state-store' }),
  plot('market', 'market-9', 90, B2, S, { since: 1520, lag: 0.35, keep: 'pawnshop' }),
  // outside the west gate, on the suburb street with their backs on the moat
  plot('market', 'market-suburb-1', -255, -78, W, { since: 1135, lag: 0.5, keep: 'canal-arcade' }),
  plot('market', 'market-suburb-2', -255, -131, W, { since: 1135, lag: 0.8, struck: struck.taiping, keep: 'pawnshop' }),
  // the mall of the new district, its forecourt (30 m in front of the plot's centre) up to the avenue's pavement
  plot('market', 'market-mall', 380, -110.2, S, { since: 2010 }),
];

const innPlots: Plot[] = [
  // the teahouse by the central crossing, an inn since the Han
  plot('inn', 'inn-crossing', -12, A2, N, { hero: true, since: -100, keep: 'teahouse' }),
  plot('inn', 'inn-2', -129, A2, N, { since: 780, lag: 0.6, keep: 'teahouse' }),
  plot('inn', 'inn-3', 117, A2, N, { since: 1140, lag: 0.3, keep: 'hotel' }),
  plot('inn', 'inn-4', -102, B2, S, { since: 780, lag: 0.45, skip: ['hotel'], keep: 'guesthouse' }),
  plot('inn', 'inn-5', 14, B2, S, { since: 1140, lag: 0.05, struck: struck.bomb, keep: 'guesthouse' }),
  plot('inn', 'inn-6', 117, B2, S, { since: 1700, lag: 0.7, keep: 'guesthouse' }),
  // a boutique hotel in the old shops of market-2, 2014
  plot('inn', 'inn-boutique', -74, A2, N, { since: 2014 }),
  // the hotel tower of the 1990s, north of the moat on the station road
  plot('inn', 'inn-tower', 190, -308.9, N, { since: 1996, keep: 'hotel-tower' }),
];

const lanePlots: Plot[] = [
  // rental rows of the Song rebuilt as weavers' rows, some given a Shikumen lane in the 1920s
  plot('lane', 'lane-1', -163, LANE_A, N, { hero: true, since: 1135, lag: 0.2, keep: 'weavers-row' }),
  plot('lane', 'lane-2', 62, LANE_A, N, { since: 1135, lag: 0.5, keep: 'shikumen-lane' }),
  plot('lane', 'lane-3', 158, LANE_A, N, { since: 1550, lag: 0.4, keep: 'weavers-row' }),
  plot('lane', 'lane-4', -163, LANE_B, S, { since: 1135, lag: 0.7, keep: 'weavers-row' }),
  plot('lane', 'lane-5', -74, LANE_B, S, { since: 1135, lag: 0.3, keep: 'shikumen-lane' }),
  plot('lane', 'lane-6', 158, LANE_B, S, { since: 1550, lag: 0.8, keep: 'weavers-row' }),
  plot('lane', 'lane-shikumen', 62, LANE_B, S, { since: 1922, keep: 'shikumen-lane' }),
  // the straw huts of the 1930s, backing on the north moat by the filatures
  ...[-30, -239, -86].map((x, i) => plot('lane', `lane-huts-${i + 1}`, x, -296.5, N, { since: 1934, lag: 0.2 * i, skip: ['workers-village', 'work-unit-block', 'resettlement-estate'], until: 1958 })),
  // workers' villages of 1953 north of the railway (path along +Z)
  plot('lane', 'lane-village-1', -115, -420.2, S, { since: 1953, keep: 'workers-village' }),
  plot('lane', 'lane-village-2', -65, -420.2, S, { since: 1953, lag: 0.5, skip: ['work-unit-block'], keep: 'resettlement-estate' }),
  plot('lane', 'lane-village-3', 65, -420.2, S, { since: 1953, lag: 0.3, keep: 'workers-village' }),
  plot('lane', 'lane-village-4', 115, -420.2, S, { since: 1953, lag: 0.8, keep: 'work-unit-block' }),
  // the blocks of the state silk factory's compound
  plot('lane', 'lane-unit-1', -165, -412.2, S, { since: 1975, keep: 'work-unit-block' }),
  plot('lane', 'lane-unit-2', -165, -436.2, S, { since: 1975, lag: 0.6, keep: 'work-unit-block' }),
  // resettlement estates for the villages cleared by the new district (road along +Z)
  plot('lane', 'lane-estate-1', 320, 63.1, S, { since: 2006 }),
  plot('lane', 'lane-estate-2', 372, 63.1, S, { since: 2006, lag: 0.3 }),
];

// ================================================================== the great compounds

const mansionPlots: Plot[] = [
  // the Ming garden in the north-east, its front on the street to the east; kept, a park from 1952
  plot('mansion', 'mansion-garden', 103.5, -100.5, E, { hero: true, since: 100, keep: 'ming-garden' }),
  // a scholar's retreat behind the yamen, taken by the Taiping prince in 1860 (see yamen-taiping)
  plot('mansion', 'mansion-retreat', 19, -136.5, S, { since: 1045, keep: 'scholar-retreat', until: 1860 }),
  // a merchant's house in the south-east, given a Western wing in 1899
  plot('mansion', 'mansion-merchant', 110.5, 116.5, N, { since: 1530, lag: 0.3, keep: 'western-wing' }),
  // villas of the 1930s on the station road, north of the moat
  plot('mansion', 'mansion-villa-1', 85, -306.7, N, { since: 1930, keep: 'garden-villa' }),
  plot('mansion', 'mansion-villa-2', 125, -306.7, N, { since: 1930, lag: 0.05, keep: 'garden-villa' }),
  // new villas on the lake of the new district
  plot('mansion', 'mansion-lake-1', 505, 200.3, S, { since: 2010 }),
  plot('mansion', 'mansion-lake-2', 545, 200.3, S, { since: 2010, lag: 0.2 }),
];

const templePlots: Plot[] = [
  plot('temple', 'temple-north', -121, -140.5, S, { hero: true, keep: 'rebuilt-temple' }),
  plot('temple', 'temple-south', -121, 132.5, S, { since: 1013, keep: 'song-hall' }),
  plot('temple', 'temple-new', 430, 132.8, S, { since: 2007 }),
];

const pagodaPlots: Plot[] = [
  plot('pagoda', 'pagoda-north', -84, -121.5, S, { hero: true, keep: 'qing-galleries' }),
  plot('pagoda', 'pagoda-south', -86, 150, S, { since: 961, lag: 0.3, skip: ['qing-galleries'], struck: struck.pagoda }),
];

const yamenPlots: Plot[] = [
  // the yamen at the centre, facing the main canal, its gate a pavement's width back from the bank
  // street as that is widened in 1912; its 1930 office bombed in 1937
  plot('yamen', 'yamen-centre', -5, -59.7, S, { hero: true, skip: ['taiping-palace'], struck: struck.bomb, keep: 'peoples-committee' }),
  plot('yamen', 'yamen-taiping', 19, -141.5, S, { since: 1860, keep: 'taiping-palace' }),
  plot('yamen', 'yamen-civic', 470, -113, S, { since: 2008 }),
];

const schoolPlots: Plot[] = [
  // the Confucian temple and school in the south-east, kept as the academy
  plot('school', 'school-academy', 68.0, 136.5, S, { hero: true, keep: 'academy' }),
  plot('school', 'school-mission', 310, -96.5, S, { since: 1903, keep: 'mission-college' }),
  plot('school', 'school-big-roof', 40, -489.3, S, { since: 1954, keep: 'big-roof-block' }),
  // the museum north of the Ming garden, its garden court against the old garden's back wall
  plot('school', 'school-museum', 105, -156.5, N, { since: 2006 }),
];

const stagePlots: Plot[] = [
  // the theatre behind the yamen, kept as the guild theatre of 1765
  plot('stage', 'stage-guild', -33.5, -129.5, S, { hero: true, keep: 'guild-theatre' }),
  // a Kunqu pavilion in the gardens north of the Ming garden, cleared for the museum
  plot('stage', 'stage-kunqu', 105.5, -163.5, N, { since: 1580, keep: 'kunqu-pavilion', until: 2005 }),
  // the new stage of 1915, a cinema from 1932
  plot('stage', 'stage-cinema', 158, 115, N, { since: 1915, keep: 'art-deco-cinema' }),
  plot('stage', 'stage-club', -45, -492.6, S, { since: 1953, keep: 'workers-club' }),
  plot('stage', 'stage-arts', 510, 57.6, S, { since: 2007 }),
];

const silkPlots: Plot[] = [
  // the dye works on the canal N3 in the north-east, silk since the Six Dynasties
  plot('silk', 'silk-dye', 157, -127.5, S, { hero: true, keep: 'dye-works' }),
  // the imperial weaving bureau of the Ming, facing west onto the street to the cut gate
  plot('silk', 'silk-bureau', 64.5, -127.5, W, { since: 1145, lag: 0.4, keep: 'weaving-bureau' }),
  // filatures by the railway, backing on the moat
  plot('silk', 'silk-filature-1', -125, -305.5, N, { since: 1904, keep: 'filature' }),
  plot('silk', 'silk-filature-2', -200, -305.5, N, { since: 1904, lag: 0.3, struck: struck.bomb, until: 1958 }),
  // the state factory of 1958, a creative park from 2012
  plot('silk', 'silk-state', -215, -424.3, S, { since: 1958, skip: ['township-workshop', 'park-factory'] }),
  // a township workshop among the farms, and the industrial park
  plot('silk', 'silk-township', -20, 316.7, N, { since: 1985, keep: 'township-workshop' }),
  ...[370, 450, 530].map((x, i) => plot('silk', `silk-park-${i + 1}`, x, -275.3, S, { since: 1998, lag: 0.2 * i, keep: 'park-factory' })),
];

// ================================================================== crossings, gates and stations

const bridgePlots: Plot[] = [
  // on the main canal where the north-south streets cross it
  plot('bridge', 'bridge-crossing', -55, 0, S, { hero: true, skip: ['double-curved-arch'] }),
  // (the two streets of the first city each have a pile bridge from the start, like the crossing's)
  plot('bridge', 'bridge-west', -145, 0, S, { lag: 0.3, keep: 'song-arch-bridge' }),
  plot('bridge', 'bridge-south-gate', 45, 0, S, { lag: 0.6, keep: 'three-arch-bridge' }),
  plot('bridge', 'bridge-east', 135, 0, S, { since: 1050, lag: 0.4, keep: 'granite-arch-bridge' }),
  // the west suburb's street, and the road east of the moat
  plot('bridge', 'bridge-suburb', -270, 0, S, { since: 620, lag: 0.5, keep: 'concrete-bridge' }),
  plot('bridge', 'bridge-east-road', 255, 0, S, { since: 1966, keep: 'double-curved-arch' }),
];

const wallPlots: Plot[] = [
  plot('wall', 'wall-west-gate', GATE.west.x, GATE.west.z, W, { hero: true, keep: 'qing-gate' }),
  plot('wall', 'wall-north-gate', GATE.north.x, GATE.north.z, N, { keep: 'qing-gate', until: 1958 }),
  plot('wall', 'wall-east-gate', GATE.east.x, GATE.east.z, E, { keep: 'qing-gate', until: 1958 }),
  plot('wall', 'wall-south-gate', GATE.south.x, GATE.south.z, S, { keep: 'qing-gate', until: 1958 }),
  plot('wall', 'wall-cut-gate', GATE.cut.x, GATE.cut.z, N, { since: 1931, keep: 'cut-gate', until: 1958 }),
  plot('wall', 'wall-rebuilt-gate', GATE.rebuilt.x, GATE.rebuilt.z, E, { since: 2012 }),
];

const stationPlots: Plot[] = [
  // the wharf on the Grand Canal outside the west gate, a launch wharf from 1896
  plot('station', 'station-wharf', -286, -60, E, { hero: true, skip: ['customs-barrier'], keep: 'launch-wharf' }),
  plot('station', 'station-customs', -286, -165, E, { since: 1429, keep: 'customs-barrier' }),
  // the railway station of 1906, bombed in 1937, patched up, and replaced in 1982
  plot('station', 'station-railway', -55, -350.5, S, { since: 1906, keep: 'rebuilt-station' }),
  plot('station', 'station-coach', 300, -218.1, N, { since: 1994, keep: 'coach-station' }),
  plot('station', 'station-high-speed', 0, -590, S, { since: 2011 }),
];

// ================================================================== farms

const ORDINARY = ['commune', 'villa-farmhouse'];
const FARM_LAGS = [0.05, 0.2, 0.1, 0.3, 0.15, 0.25];
let farmNo = 0;
const farmLag = () => FARM_LAGS[farmNo++ % FARM_LAGS.length];
const farmPlots: Plot[] = [
  // the pile-house farms of the village on the creek, gone when the wall is built
  plot('farm', 'farm-village-1', -128, 37, N, { until: -514 }),
  plot('farm', 'farm-village-2', -20, 37, N, { lag: 0.1, until: -514 }),
  // riverbank farms east of the town, in the path of the new district
  plot('farm', 'farm-river-1', 300, -35, S, { lag: 0.14, skip: ORDINARY, keep: 'new-farmhouse', until: 2008 }),
  plot('farm', 'farm-river-2', 360, -35, S, { lag: 0.24, skip: ['commune'], keep: 'villa-farmhouse', until: 2008 }),
  // east of the east moat, facing the road
  plot('farm', 'farm-east-1', 274, -165, W, { since: 100, lag: 0.07, skip: ORDINARY, keep: 'resettled-farm', until: 2008 }),
  plot('farm', 'farm-east-2', 274, -125, W, { since: 880, lag: 0.17, skip: ['commune'], keep: 'villa-farmhouse', until: 2008 }),
  plot('farm', 'farm-east-3', 274, 50, W, { since: 100, lag: 0.28, skip: ORDINARY, keep: 'new-farmhouse', until: 2008 }),
  plot('farm', 'farm-east-4', 274, 120, W, { since: 880, lag: 0.12, skip: ORDINARY, keep: 'resettled-farm', until: 2006 }),
  plot('farm', 'farm-east-5', 274, 160, W, { lag: 0.21, skip: ORDINARY, keep: 'new-farmhouse', until: 2007 }),
  // south of the Grand Canal: a row backing on it, and a row across the farm road
  plot('farm', 'farm-south-hero', -90, 282.5, S, { hero: true, skip: ORDINARY, keep: 'new-farmhouse' }),
  ...([-230, -160, -20, 110, 180, 277] as number[]).map((x, i) =>
    plot('farm', `farm-south-${i + 1}`, x, 282.5, S, i === 4 ? { since: 100, lag: farmLag(), skip: ['commune'], keep: 'villa-farmhouse' } : { since: i % 2 ? 880 : 100, lag: farmLag(), skip: ORDINARY, keep: i % 3 ? 'resettled-farm' : 'new-farmhouse' }),
  ),
  ...([-195, -125, -55, 75, 145] as number[]).map((x, i) =>
    plot('farm', `farm-south-${i + 7}`, x, 317.5, N, { since: 880, lag: farmLag(), skip: ORDINARY, keep: i % 2 ? 'resettled-farm' : 'new-farmhouse' }),
  ),
  plot('farm', 'farm-commune', 215, 322, N, { since: 880, lag: 0.14, keep: 'commune' }),
];

export const plots: Plot[] = [
  ...homePlots,
  ...lanePlots,
  ...mansionPlots,
  ...templePlots,
  ...pagodaPlots,
  ...yamenPlots,
  ...marketPlots,
  ...silkPlots,
  ...bridgePlots,
  ...schoolPlots,
  ...innPlots,
  ...stagePlots,
  ...wallPlots,
  ...stationPlots,
  ...farmPlots,
  ...bankHomes,
];

/** The commercial blocks, for the site's scenery (kept here so the two agree). */
export const COMMERCIAL = { W0: BLOCK.W0, rows: [A2, B2] };
