import { ROADS, SIGNS, mix, P, roadworks, smoothstep, type RoadPlan, type RoadStyle, type Way } from '@ah/kit';
import { BRANCH_X, DECK, HIGHWAY_BRIDGE, INTERSTATE, INTERSTATE_SOUTH, MAIN_LINE, NORTH_ROAD, RIVER_ROAD, ROAD_EAST, land } from './plan';

/*
 * The highways of the motor age.
 *
 * 1926  the turnpike east is given a number (the United States routes were adopted in November 1926) and a concrete
 *       surface: the road of `roads.ts`.
 * 1955  it is made a divided four-lane highway, with turning lanes at the stores.
 * 1958  the Interstate (Act of June 1956): no crossing on the level anywhere on it. A full cloverleaf where it meets
 *       the numbered highway, a diamond at North Road, and bridges over the branch railroad, the river, the river road
 *       and the main line. Four lanes of concrete slabs, a grass median, and the short ramps of the first standards.
 * 1982  sound walls along the subdivision (federal noise rules of 1973 made states build them; most went up after 1978).
 * 1994  six lanes, the third built in the old median, with a concrete barrier between; the ramps are given longer lanes.
 */
type Age = 1955 | 1958 | 1982 | 1994;

const SLABS = ROADS.expressway.surface;
const PALE = mix(0x4f6f5a, P.steel, 0.35);
/** The numbered highway through the strip: two lanes each way and a narrow raised median. */
const STRIP: RoadStyle = { ...ROADS.avenue, lane: 3.4, walk: undefined, shoulder: 1.2, verge: 1.2, median: 3.6, lift: 0.1, surface: SLABS, girder: PALE };
const STRIP_NEW: RoadStyle = { ...STRIP, surface: ROADS.freeway.surface, inner: ROADS.freeway.inner, edgeLines: true };
const SIX: RoadStyle = { ...ROADS.freeway, strip: 1.2, median: 1, girder: PALE };

function plan(age: Age): RoadPlan {
  return roadworks({ side: 'right', american: true, age: age < 1970 ? '1950s' : age < 1990 ? '1970s' : 'modern', signs: SIGNS.green, grass: P.grass, seed: 19 }, (w) => {
    const us = w.road(ROAD_EAST, { id: 'us', style: age < 1994 ? STRIP : STRIP_NEW, radius: 420, join: 'start' });
    if (age === 1955) return;
    const style = age < 1994 ? ROADS.expressway : SIX;
    const branch = w.keep([[BRANCH_X, -560], [BRANCH_X, -800]], 4, { y: land(BRANCH_X, -672) + 0.6, clear: 6.9 });
    const north = w.road(NORTH_ROAD.slice(2, 7), { id: 'north', style: age < 1994 ? { ...ROADS.country, surface: SLABS } : { ...ROADS.country, shoulder: 1.8 }, radius: 400, join: 'start', grade: 0.055 });
    const [bx, bz] = HIGHWAY_BRIDGE;
    const main = w.road(INTERSTATE, { id: 'i', style, radius: [900, 900, 900, 900, 900, 620, 520, 520, 900], over: [us, branch, north], hold: [[bx, 120, DECK], [bx, bz - 21, DECK]], grade: 0.04 });
    w.clover(us, main, { radius: 46, lanes: 1, ...(age < 1994 ? { run: 0.55 } : { run: 0.62 }) });
    w.diamond(main, north, { control: age < 1970 ? 'stop' : 'signals', ...(age < 1994 ? { run: 0.6 } : {}) });
    const line = w.keep(MAIN_LINE.filter(([x]) => x > 480 && x < 880), 5, { y: 0.7, clear: 6.9 });
    const river = w.keep(RIVER_ROAD.filter(([x]) => x > 480 && x < 880), 4, { y: 0.1, clear: 4.9 });
    w.road(INTERSTATE_SOUTH, { id: 'i-south', style, radius: 800, over: [line, river], hold: [[bx, bz + 21, DECK]], grade: 0.05 });
    furnish(w, age, main, us);
  });
}

function furnish(w: Parameters<Parameters<typeof roadworks>[1]>[0], age: Age, main: Way, us: Way): void {
  w.gantry(main, [560, -460], 1, { exit: true });
  w.gantry(main, [680, 120], -1, { exit: true });
  w.gantry(main, [280, -622], -1, { exit: true });
  w.gantry(main, [-420, -672], 1, { exit: true });
  w.verge(us, [330, 0], 1, { w: 3.4, h: 1.9 });
  w.verge(us, [1010, -200], -1, { w: 3.4, h: 1.9 });
  w.markers(main, { every: 60 });
  const lit = age < 1982 ? '1960' : 'modern';
  const at = (x: number, z: number) => main.line.beside(x, z).s;
  w.lamps(main, { age: lit, where: 'both', every: 62, from: at(640, -340), to: at(680, 130) });
  w.lamps(us, { age: lit, where: 'both', every: 46, from: 30, to: 690 });
  if (age >= 1982) w.soundWall(main, 1, at(60, -652), at(450, -560), { h: 4.2 });
}

const AGES: [Age, number, number | undefined][] = [[1955, 1955, 1958], [1958, 1958, 1982], [1982, 1982, 1994], [1994, 1994, undefined]];
export const highways = new Map(AGES.map(([a]) => [a, plan(a)]));
/** How much of the land is ploughed: nothing on the mountain and the steep ground, nothing between the ramps of the cloverleaf. */
export const fertile = (() => {
  const ways = highways.get(1994)!.on(land).ways;
  const rim = [1, 3, 5, 7].flatMap((k) => {
    const q = ways.find((w) => w.id === `outer-${k}`)!.line;
    return Array.from({ length: 13 }, (_, i) => q.at((q.length * i) / 12));
  });
  const [cx, cz] = [rim.reduce((s, p) => s + p.x, 0) / rim.length, rim.reduce((s, p) => s + p.z, 0) / rim.length];
  rim.sort((p, q) => Math.atan2(p.x - cx, p.z - cz) - Math.atan2(q.x - cx, q.z - cz));
  return (x: number, z: number): number => {
    const wild = z > 250 ? smoothstep(7, 15, land(x, z)) : z < -800 ? smoothstep(26, 48, land(x, z)) : 0;
    if (Math.hypot(x - cx, z - cz) > 380) return 1 - wild;
    let inside = false;
    rim.forEach((p, i) => {
      const q = rim[(i + 1) % rim.length];
      if (p.z > z !== q.z > z && x < ((q.x - p.x) * (z - p.z)) / (q.z - p.z) + p.x) inside = !inside;
    });
    return inside ? 0 : 1 - wild;
  };
})();

export const highwayProps = [
  ...AGES.map(([a, from, to]) => highways.get(a)!.prop(`highways-${from}`, from, to)),
  highways.get(1955)!.trafficProp('highway-cars-1955', 1955, 1958, { age: '1950s', gap: 80 }),
  highways.get(1958)!.trafficProp('highway-cars-1958', 1958, 1970, { age: '1950s', gap: 95 }),
  highways.get(1958)!.trafficProp('highway-cars-1970', 1970, 1982, { age: '1970s', gap: 80 }),
  highways.get(1982)!.trafficProp('highway-cars-1982', 1982, 1994, { age: '1990s', gap: 76 }),
  highways.get(1994)!.trafficProp('highway-cars-1994', 1994, 2008, { age: '1990s', gap: 76 }),
  highways.get(1994)!.trafficProp('highway-cars-2008', 2008, undefined, { age: 'modern', gap: 72 }),
];
