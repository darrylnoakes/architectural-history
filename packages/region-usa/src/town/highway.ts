import { ROADS, SIGNS, mix, P, roadworks, smoothstep, type RoadPlan, type RoadStyle, type SiteProp, type Vec3, type Way } from '@ah/kit';
import { BRANCH_X, DECK, HIGHWAY_BRIDGE, INTERSTATE, INTERSTATE_SOUTH, MAIN_LINE, NORTH_ROAD, RIVER_ROAD, ROAD_EAST, land } from './plan';
import { Layers } from './small';

/*
 * The highways of the motor age.
 *
 * 1926  the turnpike east is given a number (the United States routes were adopted in November 1926) and a concrete
 *       surface: the road of `roads.ts`.
 * 1955  it is made a divided four-lane highway, with turning lanes at the stores.
 * 1958  the Interstate (Act of June 1956): no crossing on the level anywhere on it. A full cloverleaf where it meets
 *       the numbered highway, a diamond at North Road, and bridges over the branch railroad, the river, the river road
 *       and the main line. Four lanes of concrete slabs, 11 m from the lanes of one side to those of the other (the
 *       36 feet the standards of July 1956 ask for in open country), and the short ramps of the first years. The only
 *       paint is white, between the lanes and down the middle of two-way roads.
 * 1973  new paint, by the national manual of 1971: yellow between opposing traffic and along the left edge, white along
 *       the right edge.
 * 1982  sound walls along the subdivision (the first federal noise standard for highways is of 1972; most walls went up
 *       after 1978), green signs on the numbered highway too, and the shorter dashes of the later manuals.
 * 1994  six lanes, the third built in the old median, with a concrete barrier between; the ramps are given longer lanes.
 *
 * The lamps are pieces of their own: bluish mercury vapour on aluminum columns, then orange sodium from the energy
 * crisis of the 1970s, then white LEDs from about 2012.
 */
type Age = 1955 | 1958 | 1973 | 1982 | 1994;

const SLABS = ROADS.expressway.surface;
const PALE = mix(0x4f6f5a, P.steel, 0.35);
/** The numbered highway through the strip: two lanes each way and a narrow raised median. */
const YELLOW = ROADS.freeway.inner;
/** A 15-foot dash and a gap of 25 feet, as painted in the 1950s. */
const DASH: [number, number] = [4.6, 7.6];
const STRIP: RoadStyle = { ...ROADS.avenue, dash: DASH, lane: 3.4, walk: undefined, shoulder: 1.2, verge: 1.2, median: 3.6, lift: 0.1, surface: SLABS, girder: PALE };
const LINED = { inner: YELLOW, edgeLines: true };
const STRIP_NEW: RoadStyle = { ...STRIP, ...LINED, dash: [3, 9], surface: ROADS.freeway.surface };
/** The Interstate as built. Its median of 10 m and the paved strips on both sides of it make the 11 m between the lanes. */
const FOUR: RoadStyle = { ...ROADS.expressway, median: 10, shoulder: 2.4, dash: DASH };
const SIX: RoadStyle = { ...ROADS.freeway, strip: 1.2, median: 1, girder: PALE };

function plan(age: Age): RoadPlan {
  return roadworks({ side: 'right', american: true, age: age < 1973 ? '1950s' : age < 1990 ? '1970s' : 'modern', signs: SIGNS.green, grass: P.grass, seed: 19 }, (w) => {
    const us = w.road(ROAD_EAST, { id: 'us', style: age < 1973 ? STRIP : age < 1994 ? { ...STRIP, ...LINED, dash: age < 1982 ? DASH : [3, 9] } : STRIP_NEW, radius: 420, join: 'start' });
    if (age === 1955) return;
    const style = age < 1973 ? FOUR : age < 1994 ? { ...FOUR, ...LINED, dash: (age < 1982 ? DASH : [3, 9]) as [number, number] } : SIX;
    const branch = w.keep([[BRANCH_X, -560], [BRANCH_X, -800]], 4, { y: land(BRANCH_X, -672) + 0.6, clear: 6.9 });
    const north = w.road(NORTH_ROAD.slice(2, 7), { id: 'north', style: age < 1973 ? { ...ROADS.country, surface: SLABS, edgeLines: false, dash: DASH } : { ...ROADS.country, middle: YELLOW, dash: [3, 9], ...(age < 1994 ? { surface: SLABS } : { shoulder: 1.8 }) }, radius: 400, join: 'start', grade: 0.055 });
    const [bx, bz] = HIGHWAY_BRIDGE;
    const main = w.road(INTERSTATE, { id: 'i', style, radius: [900, 900, 900, 900, 900, 620, 520, 520, 900], over: [us, branch, north], hold: [[bx, 120, DECK], [bx, bz - 21, DECK]], grade: 0.04 });
    w.clover(us, main, { radius: 46, lanes: 1, edgeLines: age >= 1973, ...(age < 1994 ? { run: 0.55 } : { run: 0.62 }) });
    w.diamond(main, north, { control: age < 1973 ? 'stop' : 'signals', ...(age < 1994 ? { run: 0.6 } : {}) });
    const line = w.keep(MAIN_LINE.filter(([x]) => x > 480 && x < 880), 5, { y: 0.7, clear: 6.9 });
    const river = w.keep(RIVER_ROAD.filter(([x]) => x > 480 && x < 880), 4, { y: 0.1, clear: 4.9 });
    w.road(INTERSTATE_SOUTH, { id: 'i-south', style, radius: 800, over: [line, river], hold: [[bx, bz + 21, DECK]], grade: 0.05 });
    furnish(w, age, main, us);
  });
}

const LAMPS = { mercury: 0xcfe6ea, sodium: 0xffa845, led: 0xf3f6ff };
/** Lamps along the strip and through the cloverleaf. */
const lampProp = (age: Age, from: number, to: number | undefined, kind: keyof typeof LAMPS) =>
  highways.get(age)!.extraProp(`highway-columns-${from}`, from, to, (w) => {
    const o = { age: 'modern', where: 'both', light: LAMPS[kind], pole: kind === 'mercury' ? P.aluminium : P.steel } as const;
    const main = w.ways.find((q) => q.id === 'i');
    if (main) w.lamps(main, { ...o, every: 62, from: main.line.beside(640, -340).s, to: main.line.beside(680, 130).s });
    w.lamps(w.ways.find((q) => q.id === 'us')!, { ...o, every: 46, from: 30, to: 690 });
  });

function furnish(w: Parameters<Parameters<typeof roadworks>[1]>[0], age: Age, main: Way, us: Way): void {
  // (exits are numbered, on a tab over the sign, only from about 1971)
  const exit = { exit: true, tab: age >= 1973 };
  for (const [at, dir] of [[[560, -460], 1], [[680, 120], -1], [[280, -622], -1], [[-420, -672], 1]] as [[number, number], 1 | -1][]) w.gantry(main, at, dir, exit);
  const look = { color: age < 1982 ? SIGNS.white : SIGNS.green };
  w.verge(us, [330, 0], 1, { w: 3.4, h: 1.9, look });
  w.verge(us, [1010, -200], -1, { w: 3.4, h: 1.9, look });
  w.markers(main, { every: 60 });
  const at = (x: number, z: number) => main.line.beside(x, z).s;
  if (age >= 1982) w.soundWall(main, 1, at(185, -646), at(450, -560), { h: 4.2 });
}

const AGES: [Age, number, number | undefined][] = [[1955, 1955, 1958], [1958, 1958, 1973], [1973, 1973, 1982], [1982, 1982, 1994], [1994, 1994, undefined]];
export const highways = new Map(AGES.map(([a]) => [a, plan(a)]));
/** The outline round some points. */
function hull(pts: { x: number; z: number }[]): { x: number; z: number }[] {
  const p = [...pts].sort((a, b) => a.x - b.x || a.z - b.z);
  const half = (list: typeof p) => {
    const out: typeof p = [];
    for (const q of list) {
      while (out.length > 1) {
        const [a, b] = out.slice(-2);
        if ((b.x - a.x) * (q.z - a.z) - (b.z - a.z) * (q.x - a.x) > 0) break;
        out.pop();
      }
      out.push(q);
    }
    return out.slice(0, -1);
  };
  return [...half(p), ...half(p.reverse())];
}
/** How much of the land is ploughed: nothing on the mountain and the steep ground, nothing between the ramps of the cloverleaf. */
export const fertile = (() => {
  const ways = highways.get(1994)!.on(land).ways;
  const rim = [1, 3, 5, 7].flatMap((k) => {
    const q = ways.find((w) => w.id === `outer-${k}`)!.line;
    return Array.from({ length: 13 }, (_, i) => q.at((q.length * i) / 12));
  });
  const [cx, cz] = [rim.reduce((s, p) => s + p.x, 0) / rim.length, rim.reduce((s, p) => s + p.z, 0) / rim.length];
  rim.sort((p, q) => Math.atan2(p.x - cx, p.z - cz) - Math.atan2(q.x - cx, q.z - cz));
  // the land between the ramps of the diamond, which lies wholly north of z = -500
  const wedge = hull(ways.filter((w) => /slip/.test(w.id)).flatMap((w) => Array.from({ length: 9 }, (_, i) => w.line.at((w.length * i) / 8))));
  return (x: number, z: number, year = 1900): number => {
    const wild = z > 250 ? smoothstep(7, 15, land(x, z)) : z < -800 ? smoothstep(26, 48, land(x, z)) : 0;
    if (year < 1950) return 1 - wild;
    if (z < -500 && wedge.every((p, i) => {
      const q = wedge[(i + 1) % wedge.length];
      return (q.x - p.x) * (z - p.z) - (q.z - p.z) * (x - p.x) >= 0;
    })) return 0;
    if (Math.hypot(x - cx, z - cz) > 380) return 1 - wild;
    let inside = false;
    rim.forEach((p, i) => {
      const q = rim[(i + 1) % rim.length];
      if (p.z > z !== q.z > z && x < ((q.x - p.x) * (z - p.z)) / (q.z - p.z) + p.x) inside = !inside;
    });
    return inside ? 0 : 1 - wild;
  };
})();

/** From the middle of the strip to the outer edge of its lanes. */
const EDGE = STRIP.median / 2 + STRIP.strip + STRIP.lanes * STRIP.lane + STRIP.shoulder;
export const highwayProps = [
  ...AGES.map(([a, from, to]) => highways.get(a)!.prop(`highways-${from}`, from, to)),
  // the mouths of the side lanes of the strip: asphalt over the verge, from the lane to the edge of the highway
  ...([[338, -1, 1976], [362, 1, 1955]] as const).map(
    ([x, side, since]): SiteProp => ({
      id: `highways-mouth-${x}`,
      since,
      build(b) {
        const L = new Layers();
        const p = (u: number, z: number, y: number): Vec3 => [x + u * side, y, z * side];
        const T = L.of(0x3c3f45);
        T.quad(p(-2.4, 11, 0.1), p(2.4, 11, 0.1), p(3.9, EDGE, 0.125), p(-3.9, EDGE, 0.125));
        L.add(b);
      },
    }),
  ),
  lampProp(1955, 1955, 1958, 'mercury'),
  lampProp(1958, 1958, 1976, 'mercury'),
  lampProp(1982, 1976, 1994, 'sodium'),
  lampProp(1994, 1994, 2012, 'sodium'),
  lampProp(1994, 2012, undefined, 'led'),
  highways.get(1955)!.trafficProp('highway-cars-1955', 1955, 1958, { age: '1950s', gap: 80 }),
  highways.get(1958)!.trafficProp('highway-cars-1958', 1958, 1970, { age: '1950s', gap: 95 }),
  highways.get(1958)!.trafficProp('highway-cars-1970', 1970, 1988, { age: '1970s', gap: 80 }),
  highways.get(1982)!.trafficProp('highway-cars-1988', 1988, 1994, { age: '1990s', gap: 76 }),
  highways.get(1994)!.trafficProp('highway-cars-1994', 1994, 2008, { age: '1990s', gap: 76 }),
  highways.get(1994)!.trafficProp('highway-cars-2008', 2008, undefined, { age: 'modern', gap: 72 }),
];
