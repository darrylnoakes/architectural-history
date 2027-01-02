import type { Road, Site } from '@ah/kit';
import { bend, bent } from './bend';
import { CLIMB, HILL_LANE, KEEP_WAY, MOSQUE, RAMP, X, Z, riverZ, type P2 } from './plan';
import { LINK_X, LINK_Z } from './highway';
import { SOUTH_END, SOUTH_FAR } from './south';

/*
 * The streets and roads, with their years.
 *
 * Two roads are older than the town and never move: the trunk road (x -40) and the road from the coast to the hills
 * (z -160). The way up to the gate leaves the trunk road along z 84 and climbs the south side of the mound. The lanes on the
 * mound go with the town there, about 50 BC. The quarter at the crossroads grows from about 140 BC, the caliphs'
 * square of straight streets west of the trunk road is laid out in 715, the colony's in 1883, the estates' from
 * 1952. The motorway and the fast line run on banks where they cross the other roads (railway.ts and highway.ts draw them).
 */
const r = (id: string, kind: Road['kind'], pts: P2[], since?: number, until?: number): Road => {
  const road: Road = { id, kind, pts };
  if (since !== undefined) road.since = since;
  if (until !== undefined) road.until = until;
  return road;
};
/** The way up ends at the edge of the gate's plot, which paves the last metre itself. */
const UP: P2[] = [[214.75, 58.1], ...RAMP.slice(1).map(([x, z]): P2 => [x, z])];
const flat = (l: [number, number, number][]): P2[] => l.map(([x, z]) => [x, z]);
const FAR = 660;
/** When the streets are tarred (eras.ts). */
const TARRED = 1948;
/** The foot and the brow of the rise behind the colony: without a point on each the ground shows through the pavement there. */
const RISE = [177.9, 181.1];
/**
 * A way over uneven ground, in steps of a metre and a half: the engine lays a way on the ground at each of its points and
 * only every four metres between them, and a fold of the ground that lies between two such places would stand up through it.
 */
const close = (road: Road): Road => ({
  ...road,
  pts: road.pts.flatMap(([x, z], i, l): P2[] => {
    if (!i) return [[x, z]];
    const [ax, az] = l[i - 1];
    const n = Math.max(1, Math.ceil(Math.hypot(x - ax, z - az) / 1.5));
    return Array.from({ length: n }, (_, k) => [ax + ((x - ax) * (k + 1)) / n, az + ((z - az) * (k + 1)) / n]);
  }),
});

/** A path as feet make it: the places it goes by, with a sway put in between them. */
const trodden = (id: string, pts: P2[], sway: number, since?: number, until?: number): Road => {
  const out: P2[] = [pts[0]];
  for (let i = 0; i + 1 < pts.length; i++) {
    const [[ax, az], [bx, bz]] = [pts[i], pts[i + 1]];
    const L = Math.hypot(bx - ax, bz - az);
    const n = Math.max(1, Math.round(L / 11));
    for (let k = 1; k <= n; k++) {
      const t = k / n;
      const s = k === n ? 0 : sway * Math.sin((ax + bz) * 0.37 + i * 2.1 + t * L * 0.07) * Math.min(1, 4 * t * (1 - t) + 0.2);
      out.push([Math.round((ax + (bx - ax) * t - ((bz - az) / L) * s) * 10) / 10, Math.round((az + (bz - az) * t + ((bx - ax) / L) * s) * 10) / 10]);
    }
  }
  return r(id, 'path', out, since, until);
};
/** The farm track along the south bank of the wadi, under the motorway bridge. */
const bank: P2[] = [];
for (let x = 306; x <= 540; x += 13) bank.push([x, Math.round((riverZ(x) + 11.2) * 10) / 10]);

/** Where the saint's shrine stands north of the town, and the point before its gate. */
export const SHRINE = { x: -160, z: -232 };
const gate: P2 = [SHRINE.x + Math.sin(MOSQUE) * 15, SHRINE.z + Math.cos(MOSQUE) * 15];

/** The corners of the lanes to the pumping station and round the mall. */
const PUMP: P2 = [-258.8, -211.3];
const MALL: P2 = [300.5, -238];

/*
 * Where two streets meet at a corner each runs on past the other's middle line by half its breadth: the engine gives a
 * street square ends, and draws a bend in one street narrower than the street. `corners` puts the last piece of the pavement
 * round the outside.
 */
/** The ways by the points they turn at, on the plan (see bend.ts): what scenery keeps clear of. `roads` is the same in the world. */
export const ways: Road[] = [
  // ---- the two old roads
  r('trunk-road', 'main', [[X.trunk, SOUTH_END], [X.trunk, -FAR]]),
  r('trunk-road-junction', 'main', [[X.trunk, SOUTH_FAR], [X.trunk, SOUTH_END]], undefined, 1998),
  r('trunk-road-south', 'main', [[X.trunk, FAR], [X.trunk, SOUTH_FAR]]),
  r('jaffa-road', 'main', [[-FAR, Z.jaffa], [446, Z.jaffa]]),
  r('jerusalem-road', 'main', flat(CLIMB).slice(0, 8)),
  // ---- to the mound and on it
  r('south-street', 'lane', [[X.trunk, Z.south], [84, Z.south]]),
  // (from 2240 to 1750 BC nothing stands on the mound, not even the ruin of its gate, and nobody goes up: the cut of the old way lies under grass)
  r('gate-way-first', 'lane', [...UP].reverse(), undefined, -2240),
  r('gate-way', 'lane', [...UP].reverse(), -1750, -50),
  r('gate-way-path', 'path', [...UP].reverse(), -50),
  // (the paths of the first town go round its houses, which stand as they please)
  trodden('oval-paths-1', [[215, 57], [214, 30], [214, -6], [214, -41], [209, -46], [206, -56]], 0.4, undefined, -2300),
  trodden('oval-paths-2', [[214, -12], [275, -12], [284, -15], [288, -11], [312, -13]], 0.4, undefined, -2300),
  trodden('oval-paths-3', [[214, -41], [232, -41], [244, -53], [262, -58]], 0.4, undefined, -2300),
  trodden('oval-paths-4', [[214, -5], [171, -5], [156, -11], [145, -11], [134, -20]], 0.4, undefined, -2300),
  trodden('oval-paths-5', [[156, -12], [157, -43], [172, -57]], 0.4, undefined, -2300),
  r('oval-paths-6', 'path', [[282.5, -14], [282.5, -44]], -2950, -2300),
  trodden('spring-way', [[84, 84], [75, 38], [71, -20], [74, -90], [98, -117], [130, -128], [142, -148], [178, -154], [192, Z.jaffa]], 1.2),
  r('gate-street', 'lane', [[215, 28], [215, -66]], -1750, -50),
  r('ring-lane', 'path', [[124, -66], [308, -66]], -1750, -50),
  r('upper-lane', 'path', [[104, -30], [243, -30]], -1750, -50),
  r('gate-yard-lane', 'path', [[215, 27], [281.5, 27]], -1750, -880),
  r('temple-lane', 'path', [[281.5, -66], [281.5, 26]], -1750, -50),
  r('upper-lane-east', 'path', [[281.5, -30], [326, -30]], -1750, -50),
  r('lower-lane-east', 'path', [[262, 6], [322, 6]], -1750, -50),
  r('hall-lane', 'path', [[164, -30], [164, 27], [215, 27]], -1750, -1270),
  r('hall-lane-residence', 'path', [[164, -30], [164, 27.8], [215, 27.8]], -1270, -970), // (round the yard wall of the governor's house, while no gate stands)
  r('hall-lane-iron', 'path', [[164, -30], [164, 27], [215, 27]], -970, -50),
  // while no gate stands, not even its ruin, the way up runs on over its ground to the street
  ...([[-1750, -1650], [-1290, -960], [-473, -145], [210, 1970]] as const).map(([a, c], i) => r(`gate-gap-${i + 1}`, 'path', [[214.75, 58.1], [215, 28]], a, c)),
  r('park-path', 'path', [[215, 28], [215, -14], [281.5, -14], [281.5, -54]], 1970),
  r('park-path-west', 'path', [[215, 28], [212, 24.6], [180, 24.6], [142, 28], [142, 25]], 1970),
  trodden('goat-path', [[215, 28], [212, -10], [228, -40]], 3, -50, 1970),
  // ---- below the mound: the rock press and the tombs
  trodden('tomb-path', [[84, Z.south], [128, 99], [160, Z.tombs], [346, Z.tombs]], 0.4),
  // ---- the quarter at the crossroads
  r('cardo', 'lane', [[X.cardo, Z.jaffa], [X.cardo, Z.church]], -140),
  r('back-lane-east', 'lane', [[X.trunk, Z.back], [X.cardo, Z.back]], -140),
  r('church-lane', 'lane', [[X.trunk, Z.church], [73.2, Z.church]], -140),
  r('market-street-east', 'lane', [[X.trunk, Z.market], [73, Z.market]], -140),
  r('alley', 'path', [[X.alley, Z.market], [X.alley, Z.south]], -140),
  r('church-path', 'path', [[X.trunk, -30], [4, -30]], 490),
  // ---- the caliphs' town
  r('back-lane', 'lane', [[X.trunk, Z.back], [X.west, Z.back]], 715),
  r('north-lane', 'lane', [[X.east, Z.north], [X.west, Z.north]], 715),
  r('market-street', 'lane', [[X.trunk, Z.market], [X.west, Z.market]], 715),
  r('south-lane', 'lane', [[X.trunk, Z.south], [X.west - 1.2, Z.south]], 715),
  r('east-street', 'lane', [[X.east, Z.jaffa], [X.east, Z.south]], 715),
  r('west-street', 'lane', [[X.west, Z.jaffa], [X.west, Z.south + 1.2]], 715),
  // (the streets are wider from 1856 on, and a hand's breadth wider again once they are tarred)
  r('west-corner', 'lane', [[X.west, Z.south], [X.west, Z.south + 2.3]], 1856, TARRED),
  r('west-corner-tarred', 'lane', [[X.west, Z.south], [X.west, Z.south + 2.5]], TARRED),
  r('blind-alley', 'path', [[X.east, -20], [-167, -20]], 715),
  r('palace-alley', 'path', [[X.east, -12], [-52, -12]], 1270),
  // ---- the country round it: tracks that go from place to place as feet and flocks made them, older than any street
  trodden('ford-track', [[74, 10], [34, -36], [-2, -96], [-30, -150]], 2.6, undefined, -140),
  trodden('threshing-track', [[84, Z.south], [88, 128], [44, 147], [X.trunk, 145]], 2.2, undefined, 1883),
  trodden('west-track', [[X.trunk, 130], [-120, 136], [-196, 138], [-300, 108], [-420, 130], [-620, 96]], 3, undefined, 1883),
  trodden('flock-track', [[-330, Z.jaffa], [-352, -214], [-322, -262], [-328, -306]], 2.6, undefined, 1880),
  trodden('orchard-track', [[84, 92], [112, 124], [150, 152], [214, 176], [232, Z.farms]], 2.4, undefined, 1950),
  r('fields-road', 'path', [[X.trunk, Z.farms], [463.2, Z.farms]], -720, 1950),
  r('fields-lane', 'lane', [[X.trunk, Z.farms], [343, Z.farms]], 1950),
  r('fields-road-east', 'path', [[343, Z.farms], [463.2, Z.farms]], 1950),
  r('fields-road-link', 'path', [[462, 60], [462, Z.farms + 1.2]], -720),
  r('hill-lane', 'path', flat(HILL_LANE), -720),
  r('beyond-track', 'path', [[-FAR, -340], [392, -340]]),
  r('beyond-track-east', 'path', [[392, -340], [FAR, -340]], undefined, 1978),
  r('bank-track', 'path', bank, 1978),
  r('keep-way', 'path', [...flat(KEEP_WAY), [568.5, -62]], 1140),
  trodden('saint-path', [[-139.5, Z.jaffa], [-139.5, -206], [-141, -247], [gate[0] + 4, gate[1] - 3], gate], 0.3, 1274),
  // ---- the colony and the railway
  r('avenue-path', 'path', [[X.avenue, Z.jaffa], [X.avenue, 130]], 1300, 1883),
  r('avenue', 'main', [[X.avenue, Z.jaffa], ...RISE.map((z): P2 => [X.avenue, z]), [X.avenue, Z.colony2 + 2.3]], 1883),
  r('avenue-corner', 'main', [[X.avenue, Z.colony2], [X.avenue, Z.colony2 + 2.5]], TARRED, 1957),
  r('avenue-south', 'main', [[X.avenue, Z.colony2], [X.avenue, Z.estate2 + 3.5]], 1957),
  r('colony-street', 'main', [[X.station, Z.colony], [X.avenue, Z.colony]], 1883),
  r('colony-back', 'lane', [[X.station - 3.4, Z.colony2], [X.avenue + 3.4, Z.colony2]], 1888),
  r('station-street', 'main', [[X.station, Z.jaffa], ...RISE.map((z): P2 => [X.station, z]), [X.station, Z.colony2 + 2.3]], 1891),
  r('station-corner', 'main', [[X.station, Z.colony2], [X.station, Z.colony2 + 2.5]], TARRED),
  r('works-street', 'lane', [[X.station, Z.jaffa], [X.station, Z.works]], 1955),
  r('works-street-east', 'lane', [[X.station, Z.works], [-366, Z.works]], 1955),
  r('works-street-west', 'lane', [[X.station, Z.works], [-560, Z.works]], 1955),
  r('bungalow-road', 'lane', [[X.station, 37.8], [-421, 37.8]], 1941),
  r('fast-road', 'main', [[X.fastRoad, Z.jaffa], [X.fastRoad, 168]], 2018),
  r('pump-lane', 'lane', [[PUMP[0], Z.jaffa], [PUMP[0], PUMP[1] - 2.5]], 1964),
  r('pump-lane-east', 'lane', [[PUMP[0] - 2.5, PUMP[1]], [-224, PUMP[1]]], 1964),
  // ---- the camp, the estates, the motorway
  r('camp-track', 'path', [[X.trunk, Z.camp], [142, Z.camp]], 1950, 1960),
  r('estate-street-1', 'main', [[X.avenue, Z.estate], [92, Z.estate]], 1952),
  r('estate-street-2', 'main', [[X.avenue, Z.farms], [X.trunk, Z.farms]], 1957),
  r('estate-street-3', 'main', [[X.avenue - 3.5, Z.estate2], [94.5, Z.estate2]], 1962),
  r('estate-lane-west', 'lane', [[-142, Z.south], [-137, 102], [-137, 124], [-143, Z.estate]], 1952),
  r('estate-lane-east', 'lane', [[92, Z.south + 5.4], [92, Z.estate2 + 3.5]], 1957),
  // (its mouth on the path to the tombs, as wide as its carriageway: its pavement would show through the path)
  ...[90.7, 92, 93.3].map((x, i) => r(`estate-lane-mouth-${i + 1}`, 'path', [[x, Z.south + 2.6 + i * 0.5], [x, Z.south + 5.6]], 1957)),
  r('link-road', 'main', [[X.trunk, LINK_Z], [LINK_X, LINK_Z]], 1978, 1998),
  // (from 1998 the streets there are in southside.ts)
  r('avenue-end', 'main', [[X.avenue, Z.estate2], [X.avenue, SOUTH_END]], 1998),
  r('mall-lane', 'lane', [[MALL[0], Z.jaffa], [MALL[0], MALL[1] - 2.5]], 1995),
  r('mall-lane-east', 'lane', [[MALL[0] - 2.5, MALL[1]], [387, MALL[1]]], 1995),
];

/** The same as the engine lays them. */
const UNEVEN = new Set(['spring-way', 'hill-lane', 'keep-way', 'fields-road-link']);
/** (drawn in the world from the first) */
const TRUE = new Set(['bank-track']);
/** Two streets that meet at a corner of the old town, as one street with a round corner: they bend, and a square of pavement would not fit. */
const WEST: P2[] = [[X.west, Z.jaffa], ...[0, 0.25, 0.5, 0.75, 1].map((t): P2 => [X.west + 7 - 7 * Math.cos((t * Math.PI) / 2), Z.south - 7 + 7 * Math.sin((t * Math.PI) / 2)]), [X.trunk, Z.south]];
export const roads: Road[] = ways.flatMap((w) => {
  if (w.id === 'south-lane' || w.id.startsWith('west-corner')) return [];
  const road = { ...w, pts: TRUE.has(w.id) ? w.pts : bent(w.id === 'west-street' ? WEST : w.pts) };
  return [UNEVEN.has(w.id) ? close(road) : road];
});

/** The outer corner of the pavement where two streets meet: the corner, the way outward, and the reach of the two pavements (4.2 m from the middle of a lane, 5.2 of a main street). */
const corner = ([x, z]: P2, sx: number, sz: number, since: number, w = 4.2, d = 4.2): Site['squares'] => {
  const square = (from: number, tarred: boolean): Site['squares'][number] => {
    // (before the tar a lane reaches 0.3 m less far, a main street 0.2)
    const reach = (r: number) => (tarred ? r : r - (r < 5 ? 0.3 : 0.2));
    const [a, c] = [x + sx * reach(w), z + sz * reach(d)];
    // (the engine flags a square a metre past its edges)
    return { x0: Math.min(x, a) + 1, x1: Math.max(x, a) - 1, z0: Math.min(z, c) + 1, z1: Math.max(z, c) - 1, since: from };
  };
  return since < TARRED ? [square(since, false), square(TARRED, true)] : [square(since, true)];
};
export const corners: Site['squares'] = [
  ...corner([X.avenue, Z.colony2], 1, 1, 1888, 5.2),
  ...corner([X.station, Z.colony2], -1, 1, 1891, 5.2),
  ...corner([X.avenue, Z.estate2], -1, 1, 1962, 5.2, 5.2),
  ...corner([92, Z.estate2], 1, 1, 1962, 4.2, 5.2),
  ...corner(bend(...PUMP), -1, -1, 1964),
  ...corner(bend(...MALL), -1, -1, 1995),
];
