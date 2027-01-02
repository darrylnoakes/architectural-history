import { ROADS, SIGNS, P, roadworks, type RoadPlan, type RoadStyle, type SiteProp, type Way } from '@ah/kit';
import { GRAND, OUT, STREET } from './plan';
import { hills, river } from './river';

/*
 * The roads of the motor age outside the walls, each age a plan of its own. Traffic keeps right (the whole country since
 * 1946).
 *
 * 1986  the national highway (the routes were numbered in 1981), on the line of the motor road of 1935 west and east of
 *       the town: two lanes, the first yellow line down the middle. In the town it is the station road.
 * 1996  the expressway west of the town (Shanghai to Nanjing, opened in 1996): four lanes of 3.75 m, closed, tolled, no
 *       crossing on the level. Its one junction is a trumpet, so that everybody passes the one toll plaza, and the toll
 *       road comes down to the old road to the lake. In 1997 an avenue on a flyover over the railway takes the traffic
 *       of the level crossing.
 * 2004  the elevated ring road, six lanes on hammerhead piers between the railway and the workers' villages, with a
 *       diamond at the avenue. In the west it comes down and is the national highway, two lanes each way from then.
 * 2006  the expressway made eight lanes wide on the same line (its banks were laid wide enough ten years before).
 *
 * Markings by GB 5768: white between lanes, 6 m and a gap of 9 m on the expressway, 2 m and 4 m in town, yellow
 * between opposing traffic; guide signs green on the expressway and the ring, blue elsewhere.
 */
export type Age = 1986 | 1996 | 1997 | 2004 | 2006;
type P2 = [number, number];

const YELLOW = 0xd9a92e;
/** The sheet panels of noise walls. */
const PANEL = 0x9db4b8;
const SODIUM = 0xffa94a;
const LED = 0xe9efff;
const COUNTRY: RoadStyle = { ...ROADS.country, lane: 3.5, shoulder: 1, edgeLines: false, middle: YELLOW, dash: [4, 6], rail: 'concrete' };
const COUNTRY_LINED: RoadStyle = { ...COUNTRY, edgeLines: true };
const FOUR: RoadStyle = { ...ROADS.motorway, lane: 3.75, dash: [6, 9], median: 3, shoulder: 3, strip: 0.75, deck: 'box' };
const EIGHT: RoadStyle = { ...FOUR, lanes: 4, shoulder: 3 };
const DUAL: RoadStyle = { ...ROADS.avenue, lane: 3.5, dash: [2, 4], median: 3, walk: undefined, shoulder: 1.5, verge: 1.5, edgeLines: true };
const AVENUE: RoadStyle = { ...ROADS.street4, lane: 3.5, middle: YELLOW, dash: [2, 4], walk: 2.4, sides: 'wall', lift: 0.1 };
const RING: RoadStyle = { ...ROADS.elevated, lanes: 3, lane: 3.5, dash: [6, 9], parapet: 'concrete' };

export const MOTORWAY: P2[] = [[-620, -1500], [-568, -900], [-550, -620], [-560, -360], [-550, -105], [-543, 120], [-540, 300], [-522, 470], [-460, 720], [-430, 1500]];
/** From the lake road over the city canal, through the toll plaza and round to the trumpet. */
export const TOLL_ROAD: P2[] = [[-376, STREET.N2], [-376, 190], [-540, 202], [-690, 196]];
export const PLAZA: P2 = [-376, 62];
export const LAKE_ROAD: P2[] = [[GRAND.west[0] - 3, STREET.N2], [-560, STREET.N2], [-900, STREET.N2 + 12], [-1400, -60]];
export const HIGHWAY_WEST: P2[] = [[GRAND.west[0] - 3, OUT.stationRoad], [-430, OUT.stationRoad], [-600, -330], [-900, -345], [-1500, -338]];
export const HIGHWAY_EAST: P2[] = [[OUT.eastRoad, OUT.stationRoad], [420, -334], [700, -330], [1500, -322]];
export const AVENUE_LINE: P2[] = [[320, -245], [320, -700], [300, -900], [300, -1500]];
export const RING_LINE: P2[] = [[-1500, -438], [-900, -424], [-640, -412], [-500, -424], [-360, -532], [700, -532], [1500, -500]];
const RAILS: P2[] = [[-1500, -360.6], [1500, -360.6]];

function plan(age: Age): RoadPlan {
  return roadworks({ side: 'right', age: age < 1996 ? '1970s' : age < 2004 ? '1990s' : 'modern', signs: SIGNS.blue, grass: P.grass, seed: 31 }, (w) => {
    const rails = w.keep(RAILS, 4.2, { y: 0.45, clear: 6.6 });
    const country = age < 1997 ? COUNTRY : COUNTRY_LINED;
    const east = w.road(HIGHWAY_EAST, { id: 'east', style: country, radius: 500, join: 'start' });
    const west = w.road(HIGHWAY_WEST, { id: 'west', style: country, radius: 500, join: 'start' });
    if (age < 2004) {
      if (age === 1986) return;
      expressway(w, age, [rails, west]);
      if (age >= 1997) avenue(w, [rails, east]);
      return;
    }
    const ring = w.road(RING_LINE, { id: 'ring', style: RING, hold: [[-500, -424, 0.4], [-300, -532, 9], [0, -532, 9], [320, -532, 9], [1400, -504, 9]], radius: [700, 700, 260, 260, 700], viaduct: 4 });
    expressway(w, age, [rails, west, ring]);
    const av = avenue(w, [rails, east]);
    w.diamond(ring, av, { control: 'signals', at: 42 });
    // (the flats of the workers' villages stand 20 m from the lanes)
    w.soundWall(ring, ring.line.beside(0, -520).off > 0 ? 1 : -1, ring.line.beside(-250, -532).s, ring.line.beside(262, -532).s, { h: 2.6, color: PANEL });
    w.gantry(ring, [40, -532], 1, { exit: true, color: SIGNS.green });
    w.gantry(ring, [610, -532], -1, { exit: true, color: SIGNS.green });
  });
}

type Works = Parameters<Parameters<typeof roadworks>[1]>[0];

function expressway(w: Works, age: Age, over: unknown[]): void {
  const canal = w.keep([[-760, 0], [-300, 0]], 8, { y: -1.2, clear: 2.8 });
  const stream = w.keep(river.path.filter(([x]) => x < -300).map(([x, z]): P2 => [x, z]), 15, { y: -1.2, clear: 3.6 });
  const lake = w.road(LAKE_ROAD, { id: 'lake', style: COUNTRY_LINED, radius: 600, join: 'start', over: [stream] });
  const main = w.road(MOTORWAY, { id: 'm', style: age < 2006 ? FOUR : EIGHT, radius: 1400, over: [canal, stream, lake, ...(over as Way[])], grade: 0.03 });
  const stem = w.trumpet(main, TOLL_ROAD, { loop: 42, radius: [74, 400], over: [canal], from: lake });
  if (stem) {
    w.crossroads(lake, stem, { control: 'signals' });
    w.tollPlaza(stem, PLAZA, { booths: 6, modern: age >= 2004 });
  }
  // noise walls where a village lies within a hundred metres
  for (const [x, z0, z1] of [[-460, -98, 2], [-640, 62, 158]] as const) {
    const [a, c] = [main.line.beside(-548, z0).s, main.line.beside(-545, z1).s];
    w.soundWall(main, main.line.beside(x, (z0 + z1) / 2).off > 0 ? 1 : -1, Math.min(a, c), Math.max(a, c), { h: 3, color: PANEL });
  }
  // the guide signs before the junction, and marker posts where the road is near enough to be seen
  for (const [z, dir] of [[-190, 1], [520, -1]] as const) {
    const g = main.line.beside(-545, z);
    w.gantry(main, g.s, dir, { exit: true, color: SIGNS.green });
  }
}

function avenue(w: Works, over: unknown[]): Way {
  const av = w.road(AVENUE_LINE, { id: 'avenue', style: AVENUE, radius: 300, over: over as Way[], hold: [[320, -532, 0.1]], join: 'start', grade: 0.065 });
  const link = w.road([[200, -640], [320, -640]], { id: 'link', style: { ...ROADS.street, middle: YELLOW, dash: [2, 4] }, to: av, join: 'start' });
  w.crossroads(av, link, { control: 'signals' });
  return av;
}

/**
 * The lamps, apart from the roads, for they were changed while the roads stayed: orange sodium at first, white LED from
 * 2018 (the cities of the region changed theirs between about 2012 and 2019). In the open the expressway is dark: only its junction, the
 * toll plaza, the ring and the avenue are lit.
 */
function lamps(w: Works, light: number): void {
  const way = (id: string) => w.ways.find((q) => q.id === id);
  const look = { light, pole: 0x8d9497 };
  const [ring, av, main] = [way('ring'), way('avenue'), way('m')];
  if (ring) w.lamps(ring, { ...look, every: 60, from: ring.line.beside(-420, -532).s, to: ring.line.beside(700, -532).s });
  if (av) w.lamps(av, { ...look, where: 'both', every: 30, from: 24, to: av.line.beside(320, -720).s });
  for (const q of w.ways) {
    if (q.id.startsWith('trumpet')) w.lamps(q, { ...look, every: 56, h: 10, from: 8 });
    else if (q.id.startsWith('ring-slip')) w.lamps(q, { ...look, every: 48, h: 9 });
  }
  if (!main) return;
  const c = main.line.beside(-543, 200).s;
  w.lamps(main, { ...look, every: 60, h: 11, from: c - 270, to: c + 270 });
  const stem = w.ways.find((q) => q.id !== 'm' && q.style.way === 'dual' && Math.abs(q.line.beside(...PLAZA).off) < 1);
  if (!stem) return;
  const at = stem.line.beside(...PLAZA).s;
  w.lamps(stem, { ...look, where: 'both', every: 30, h: 12, reach: 3, from: Math.max(20, at - 95), to: at + 95 });
}

const AGES: [Age, number, number | undefined][] = [[1986, 1986, 1996], [1996, 1996, 1997], [1997, 1997, 2004], [2004, 2004, 2006], [2006, 2006, undefined]];
export const highways = new Map(AGES.map(([a]) => [a, plan(a)]));
/** The land, with the bumps taken out of it under the roads. */
export const relief = highways.get(2006)!.level(hills);

export const highwayProps: SiteProp[] = [
  ...AGES.map(([a, from, to]) => highways.get(a)!.prop(`highways-${from}`, from, to)),
  ...AGES.filter(([a]) => a > 1986).map(([a, from, to]) => highways.get(a)!.extraProp(`lamps-highway-${from}`, from, to ?? 2018, (w) => lamps(w, SODIUM))),
  highways.get(2006)!.extraProp('lamps-highway-led', 2018, undefined, (w) => lamps(w, LED)),
  highways.get(1986)!.trafficProp('highway-cars-1986', 1986, 1996, { age: '1970s', gap: 260 }),
  highways.get(1996)!.trafficProp('highway-cars-1996', 1996, 1997, { age: '1990s', gap: 200 }),
  highways.get(1997)!.trafficProp('highway-cars-1997', 1997, 2004, { age: '1990s', gap: 200 }),
  highways.get(2004)!.trafficProp('highway-cars-2004', 2004, 2006, { age: '1990s', gap: 200 }),
  highways.get(2006)!.trafficProp('highway-cars-2006', 2006, 2014, { age: '1990s', gap: 220 }),
  highways.get(2006)!.trafficProp('highway-cars-2014', 2014, undefined, { age: 'modern', gap: 260 }),
];
