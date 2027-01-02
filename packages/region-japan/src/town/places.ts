import { rect, type Rect } from './plan';

/*
 * The ground of what stands between the plots of the history and is drawn by filler.ts: the ribbon of houses south of
 * the bridge, two hamlets, the brickworks by the river and the houses that took its place, and the businesses on the
 * national road. Kept apart from the drawing so that the fields, the woods and the streets can look it up.
 */

/** A house of the filler: its front in the middle, the way it looks, its size, and what stands there from which year. */
export interface Stand {
  x: number;
  z: number;
  rotY: number;
  w: number;
  d: number;
  /** From each year on, this kind of house; '' for nothing. */
  ages: [number, string][];
}
const [S, N, E, W] = [0, Math.PI, Math.PI / 2, -Math.PI / 2];

/** The ribbon along the highway beyond the last plots, and three houses by the north end of the main street that go for shops in 1870. */
export const RIBBON: Stand[] = [
  ...[109, 117, 125].map((z, i): Stand => ({ x: 82.4, z, rotY: E, w: 7.6, d: 11, ages: [[1690 + i * 24, 'thatch'], [1834 + i * 17, 'mushiko'], [1957 + i * 4, 'mortar'], [1994 + i * 9, i === 1 ? '' : 'newhouse']] })),
  ...[74, 82, 90, 111, 119].map((z, i): Stand => ({ x: 93.6, z, rotY: W, w: 7.6, d: 11, ages: [[1702 + i * 19, i % 2 ? 'thatch' : 'board'], [1812 + i * 15, i % 3 ? 'mushiko' : 'tall'], [1961 + i * 3, i % 2 ? 'signboard' : 'mortar'], [1997 + i * 7, i === 2 ? '' : 'newhouse']] })),
  ...[-287.5, -295.5, -303.5].map((z, i): Stand => ({ x: 104.4, z, rotY: E, w: 7.6, d: 12, ages: [[1660 + i * 14, 'board'], [1768 + i * 12, 'mushiko'], [1870, '']] })),
];

/** Two hamlets in the fields: eight and seven farmhouses, each in its yard. */
const hamlet = (x: number, z: number, from: number, list: [number, number, number][]): Stand[] =>
  list.map(([dx, dz, r], i) => ({
    x: x + dx, z: z + dz, rotY: r, w: 11.6 + (i % 3) * 0.9, d: 7.6,
    ages: [[from + i * 23, 'farm'], [1951 + ((i * 7) % 24), i % 3 ? 'farmtin' : 'farmtile'], [1979 + ((i * 11) % 31), i % 2 ? 'farmtile' : 'farmblue']],
  }));
export const HAMLETS: Stand[] = [
  ...hamlet(776, -112, 1240, [[-24, -26, S], [1, -28, S], [26, -25, S], [-26, 0, S], [-1, -3, S], [25, 1, S], [-14, 26, S], [12, 28, S]]),
  ...hamlet(786, 142, 1420, [[-16, -24, S], [9, -26, S], [35, -21, S], [-18, 2, S], [7, 0, S], [-4, 26, S], [21, 26, S]]),
];
/** The hamlets' ground, grown from a few houses. */
export const HAMLET_GROUND: [Rect, number][] = [[rect(736, 814, -156, -72), 1240], [rect(754, 837, 102, 182), 1420]];

/** A ring kiln for bricks with its tall chimney, and its drying sheds: such works stood by the lake at Hachiman from the 1880s. */
export const BRICKWORKS = { ground: rect(136, 250, 30, 78), from: 1888, to: 1966 };
/** Small houses for sale in rows, on the ground of the brickworks. */
export const SUBURB = { ground: rect(126, 259, 28, 79), from: 1966, lane: 53 };
export const SUBURB_HOUSES: Stand[] = [0, 1].flatMap((side) =>
  [136, 147, 158, 169, 180, 191, 202, 213, 224, 235, 246].map((x, i): Stand => ({
    x, z: side ? 60.4 : 45.6, rotY: side ? N : S, w: 7.4, d: 7, ages: [[1966 + ((i * 3 + side * 5) % 7), 'danchihouse'], [1996 + ((i * 7 + side * 11) % 27), (i + side) % 5 === 2 ? '' : 'estate']],
  })),
);

/** Businesses on the national road: the middle of the ground, its size along the road and away from it, the side of the road, the years. */
export interface Business {
  x: number;
  z: number;
  along: number;
  deep: number;
  side: 1 | -1;
  ages: [number, string][];
}
export const BUSINESSES: Business[] = [
  { x: 504.5, z: -4, along: 30, deep: 30, side: 1, ages: [[1962, 'petrol'], [1999, 'petrol2']] },
  { x: 449, z: 138, along: 34, deep: 34, side: -1, ages: [[1967, 'diner'], [1988, 'diner2']] },
  { x: 449, z: 190, along: 34, deep: 34, side: -1, ages: [[1976, 'shed'], [2009, 'store']] },
  { x: 449, z: 230, along: 36, deep: 34, side: -1, ages: [[1982, 'diner2']] },
  { x: 449, z: 272, along: 38, deep: 34, side: -1, ages: [[1986, 'petrol2'], [2016, 'cars']] },
  { x: 449, z: 308, along: 26, deep: 34, side: -1, ages: [[1991, 'store']] },
];

/** All of it as rectangles with the years it is taken. */
export const GROUND: { r: Rect; from: number; to: number }[] = [
  { r: rect(69, 84, 103, 131), from: 1690, to: Infinity },
  { r: rect(92, 107, 69, 124), from: 1700, to: Infinity },
  ...HAMLET_GROUND.map(([r, from]) => ({ r, from, to: Infinity })),
  { r: BRICKWORKS.ground, from: BRICKWORKS.from, to: BRICKWORKS.to },
  { r: SUBURB.ground, from: SUBURB.from, to: Infinity },
  ...BUSINESSES.map((q) => ({ r: rect(q.x - q.deep / 2 - 1, q.x + q.deep / 2 + 1, q.z - q.along / 2 - 1, q.z + q.along / 2 + 1), from: q.ages[0][0], to: Infinity })),
];
