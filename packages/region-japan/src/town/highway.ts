import { P, ROADS, SIGNS, mix, roadworks, type RoadPlan, type RoadStyle, type SiteProp, type Way } from '@ah/kit';
import { Layers } from './small';
import { EXPRESSWAY_LINE, HIGHWAY, MAIN_LINE, RING_ROAD, RIVER, ROUTE_8, SHINKANSEN_LINE, TOLL_GATE, TOLL_ROAD, X, Z, hills } from './plan';

/*
 * The roads of the motor age, and the Shinkansen, which cross each other at four heights.
 *
 * 1959  the new national road (Route 8) past the east of the town, two lanes, with its own bridge over the river.
 * 1964  12 April: the expressway, two lanes each way on a bank, with an interchange of the kind called a trumpet: one
 *       road from the national road through a single toll gate, under the Shinkansen and over the expressway.
 *       1 October: the Shinkansen.
 * 1979  the ring road south of the town. It is lifted over the railway between retaining walls.
 * 2004  electronic toll lanes.
 *
 * Signs on ordinary roads are white with black letters until the rules of November 1971, then blue; on the expressway
 * they have been green from the start. Lane lines of the expressway are 8 m long with gaps of 12.
 * The lamps are pieces of their own: bluish mercury vapour, orange sodium from about 1978, white diodes from about 2012.
 * The expressway itself is not lit, only the interchange and the toll gate.
 */
type Age = 1959 | 1964 | 1979 | 2004;

const NATIONAL: RoadStyle = { ...ROADS.country, lane: 3.5, shoulder: 0.75, dash: [5, 5], edgeLines: false };
const LINED: RoadStyle = { ...NATIONAL, edgeLines: true };
const TOWN: RoadStyle = { ...ROADS.street, dash: [5, 5], lane: 3, walk: 1.5 };
const FOUR: RoadStyle = { ...ROADS.expresswayJP, dash: [8, 12] };
const LINK: RoadStyle = { ...ROADS.expresswayJP, lanes: 1, lane: 3.6, shoulder: 1.8, strip: 0.6, median: 1.6, grade: 0.06 };
const OVERPASS: RoadStyle = { ...ROADS.country, lane: 3.25, shoulder: 0.5, dash: [5, 5], walk: 2, sides: 'wall', grade: 0.055, rail: 'none' };

function plan(age: Age): RoadPlan {
  return roadworks({ side: 'left', age: age < 1979 ? '1950s' : age < 2004 ? '1970s' : 'modern', signs: SIGNS.green, grass: P.grass, seed: 47 }, (w) => {
    const river = w.keep(RIVER.path.filter(([x]) => x > 380 && x < 800).map(([x, z]): [number, number] => [x, z]), 15, { y: -1.2, clear: 2.3 });
    const east = w.keep([[500, Z.east], [800, Z.east]], 4.5, { y: 0.1, clear: 4.7 });
    const fast = age < 1964 ? null : shinkansen(w);
    const r8 = w.road(ROUTE_8, { id: 'r8', style: age < 1964 ? NATIONAL : LINED, radius: [500, 420, 320, 260, 420, 900, 900], over: [river] });
    const cross = w.road([[430, Z.east], [522, Z.east]], { id: 'east-road', style: TOWN, level: [r8], join: 'both' });
    w.crossroads(r8, cross, { control: age < 1964 ? 'stop' : 'signals', crossings: age >= 1964 });
    const flats = w.road([[430, Z.danchi], [X.east, Z.danchi]], { id: 'danchi-road', style: { ...TOWN, lane: 2.8, walk: undefined, centre: 'none' }, to: r8, join: 'start' });
    w.crossroads(r8, flats, { control: age < 1964 ? 'stop' : 'signals', crossings: age >= 1964 });
    if (age < 1964) return;
    const main = w.road(EXPRESSWAY_LINE, {
      id: 'e', style: FOUR, radius: [1500, 1500, 1500, 1200, 1100, 1000, 900, 900], over: [river, east], grade: 0.03,
      hold: [[690, -560, 3.2], [664, -300, 5.9], [660, -180, 6.3], [661, -40, 6.4], [668, 100, 5.6], [698, 230, 3.4], [736, 350, 1.6], [770, 450, 1.3], [826, 610, 1.3]],
    });
    const stem = w.trumpet(main, TOLL_ROAD, { style: LINK, loop: 42, radius: [30, 62], from: r8, run: 0.7, hold: [[546, 400, 0.3], [580, 400, 0.35]] });
    if (stem) {
      w.crossroads(r8, stem, { control: 'signals', crossings: false });
      w.tollPlaza(stem, TOLL_GATE, { booths: 3, modern: age >= 2004 });
    }
    void fast;
    for (const [at, dir] of [[[672, 130], 1], [[840, 650], -1]] as [[number, number], 1 | -1][]) w.gantry(main, at, dir, { exit: true });
    w.markers(main, { every: 80 });
    if (age < 1979) return;
    const line = w.keep(MAIN_LINE, 6, { y: 0.45, clear: 6 });
    const station = w.keep([[X.station, 200], [X.station, 420]], 4.5, { y: 0.1, clear: 4.7 });
    const ring = w.road(RING_ROAD, { id: 'ring', style: OVERPASS, radius: [400, 400, 400, 400], over: [station, line], to: r8, join: 'start' });
    w.crossroads(r8, ring, { control: 'signals', crossings: true });
    const old = w.road([[HIGHWAY, 262], [HIGHWAY, 348]], { id: 'highway', style: TOWN, level: [ring], join: 'both' });
    w.crossroads(ring, old, { control: 'signals', crossings: true });
  });
}
type Works = Parameters<Parameters<typeof roadworks>[1]>[0];

/** On a viaduct past the station, on a bank further out. The station plot draws the 120 m it stands on. */
function shinkansen(w: Works): Way[] {
  const o = { tracks: 2, gauge: 1.435, wires: true, radius: 2500, ballast: mix(P.concrete, P.gravel, 0.5), viaduct: 4.5 } as const;
  const north = SHINKANSEN_LINE.slice(0, 2);
  const south = SHINKANSEN_LINE.slice(2);
  const x = SHINKANSEN_LINE[1][0];
  return [
    w.track([...north, [x, -240]], { ...o, hold: [[520, -598, 6.9], [x, -470, 6.9], [x, -350, 6.9], [x, -242, 6.9]] }),
    w.track([[x, -120], ...south], { ...o, hold: [[x, -118, 6.9], [x, 60, 6.9], [545, 160, 6.9], [552, 290, 6.9], [566, 420, 7.6], [596, 600, 4.6], [700, 1000, 4]] }),
  ];
}

const AGES: [Age, number, number | undefined][] = [[1959, 1959, 1964], [1964, 1964, 1979], [1979, 1979, 2004], [2004, 2004, undefined]];
export const highways = new Map(AGES.map(([a]) => [a, plan(a)]));
/** The land, with the bumps taken out of it under the roads. */
export const relief = highways.get(2004)!.level(hills);

const LAMPS = { mercury: 0xcfe6ea, sodium: 0xffa845, led: 0xf3f6ff };
/** Lamps at the crossings of the national road, along the toll road and round the interchange, and on the ring road. */
const lampProp = (age: Age, from: number, to: number | undefined, kind: keyof typeof LAMPS) =>
  highways.get(age)!.extraProp(`lamps-highway-${from}`, from, to, (w) => {
    const o = { age: 'modern', light: LAMPS[kind], pole: kind === 'mercury' ? P.aluminium : P.steel } as const;
    const way = (id: string) => w.ways.find((q) => q.id === id);
    const r8 = way('r8')!;
    for (const z of [Z.danchi, Z.east, 128, 332]) {
      const s = r8.line.beside(X.east, z).s;
      w.lamps(r8, { ...o, where: 'both', every: 34, from: s - 52, to: s + 52 });
    }
    const main = way('e');
    if (main) w.lamps(main, { ...o, where: 'right', every: 46, from: main.line.beside(712, 270).s, to: main.line.beside(820, 590).s });
    const stem = w.ways.find((q) => q !== main && q.line.beside(...TOLL_GATE).past === 0 && Math.abs(q.line.beside(...TOLL_GATE).off) < 6);
    if (stem) w.lamps(stem, { ...o, where: 'both', every: 40, from: 30 });
    const ring = way('ring');
    if (ring) w.lamps(ring, { ...o, where: 'right', every: 46, from: 20 });
  });

/** Direction signs on the ordinary roads: white to 1971, blue since. */
const signProp = (age: Age, from: number, to: number | undefined, color: number) =>
  highways.get(age)!.extraProp(`signs-highway-${from}`, from, to, (w) => {
    const r8 = w.ways.find((q) => q.id === 'r8')!;
    for (const [z, dir] of [[20, 1], [226, -1], [-196, 1], [-8, -1]] as [number, 1 | -1][]) w.verge(r8, [X.east, z], dir, { w: 3, h: 2.1, look: { color } });
  });

export const highwayProps: SiteProp[] = [
  ...AGES.map(([a, from, to]) => highways.get(a)!.prop(`highways-${from}`, from, to)),
  lampProp(1964, 1964, 1978, 'mercury'),
  lampProp(1979, 1979, 2012, 'sodium'),
  lampProp(2004, 2012, undefined, 'led'),
  signProp(1959, 1959, 1971, SIGNS.white),
  signProp(1979, 1971, undefined, SIGNS.blue),
  highways.get(1959)!.trafficProp('highway-cars-1959', 1959, 1964, { age: '1950s', gap: 190 }),
  highways.get(1964)!.trafficProp('highway-cars-1964', 1964, 1978, { age: '1950s', gap: 170, heavy: 0.26 }),
  highways.get(1979)!.trafficProp('highway-cars-1979', 1979, 1992, { age: '1970s', gap: 110, heavy: 0.2 }),
  highways.get(1979)!.trafficProp('highway-cars-1992', 1992, 2009, { age: '1990s', gap: 105 }),
  highways.get(2004)!.trafficProp('highway-cars-2009', 2009, undefined, { age: 'modern', gap: 105 }),
  // the mouth of the field lane that comes to the national road from the railway: asphalt over the verge
  {
    id: 'highways-mouth-south', since: 1979,
    build(b) {
      const L = new Layers();
      L.of(P.tarmac).quad([454, 0.1, 389.4], [464, 0.12, 391.4], [463.6, 0.12, 381], [454.6, 0.1, 382.6]);
      L.add(b);
    },
  },
];
