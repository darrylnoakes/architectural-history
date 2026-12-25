import { smoothstep } from '@ah/kit';

/*
 * The frame of the town plan, shared by the ground, the water, the streets, the scenery and the plots.
 * World axes: +x east, +z south, metres. The plain is level at y = 0 and all water stands at -1.2.
 *
 *      lake      castle hill       samurai quarter      merchants' quarter        railway  Shinkansen  expressway
 *  x  -230 |  -212 ....... -128 | -102 ........ 52 | 64 ....112....178.... 219 |  268 293 |   541   |   648
 *
 *  z -400   road along the foot of the hills to the shrine and the hill temple
 *  z -335/-323  ============= outer moat, north side ==============================
 *  z -313        N road                (the stroll garden)            highway goes out north at x 112
 *  z -306/-294  inner moat, north
 *  z -280..-184 the castle plot        residences and the school      S3, the temple street (z -250)
 *  z -176        S2, the samurai street, and (z -184) the street that becomes Station Street
 *  z -170/-158  ==== inner and middle moats, south side ===  (middle moat's east side: x 52..64)
 *  z -111        S1, the harbour street, from the castle harbour to the main crossing
 *  z -75/-65    ============= outer moat, south side == the masugata gate at x 88 ==
 *  z -41         the foot soldiers' lane
 *  z 0           the river, with the highway bridge at x 88
 *  z 20 ..       the old settlement on the highway, before 1603; the villages, the tomb, the fields
 *  z 320         the bypass of 1975
 */

export const S = 0;
export const N = Math.PI;
export const E = Math.PI / 2;
export const W = -Math.PI / 2;

export const WATER = -1.2;
export const DEPTH = 2.4;
export const RIVER_HALF = 8;

/** The year the castle and the new town are laid out. */
export const FOUNDED = 1603;

export interface Rect {
  x0: number;
  x1: number;
  z0: number;
  z1: number;
}
export const rect = (x0: number, x1: number, z0: number, z1: number): Rect => ({ x0, x1, z0, z1 });

/** The edge of the lake's own sheet of water: everything wet east of this line is dug, and brings its own. */
export const LAKE_X = -230;

/** The castle plot (84 x 96, front south) and the level top of the hill under it. */
export const CASTLE = { x: -170, z: -232, w: 84, d: 96, h: 4, run: 14 };

export const HIGHWAY = 88;
export const X = { main: 112, second: 178, moatStreet: 226.5, station: 268, mill: 312, east: 476, shink: 506 };
export const Z = { s1: -111, s1e: -121, s2: -176, s2e: -184, s3: -250, n: -313, foot: -41, shrine: -400, east: -100, danchi: -190, bypass: 320 };

/** The masugata gate: 36 m square, its own stretch of moat 6 to 16 m in front of its middle. */
export const GATE = { x: 88, z: -81 };

/** The moats, as [near, far] lines across each side. */
export const MOAT = {
  outerS: [-75, -65] as const, // z
  outerN: [-335, -323] as const, // z
  outerE: [219, 231] as const, // x
  innerS: [-170, -158] as const, // z: the south side of the inner moat, carried on east as the middle moat
  innerN: [-306, -294] as const, // z
  innerE: [-114, -102] as const, // x
  middleE: [52, 64] as const, // x
};

/** The two tracks of the main line, and the middle of each viaduct. */
export const RAIL = [293.5, 297.3] as const;
/** The towers of the high-tension line from the hills. */
export const PYLONS: [number, number][] = [[590, -560], [585, -470], [580, -380], [575, -290], [570, -205]];
export const SHINKANSEN = 541.1;
export const EXPRESSWAY = 648;

/** Stretches of shore where the lake comes up to a straight edge: the plots there dig their own quays and basins. */
const QUAYS: [number, number][] = [
  [-377, -343], // the lake station
  [-134, -88], // the castle harbour
  [-61, 21], // the old landing, later the tea-house; the river mouth and the flood gate
  [61, 129], // the lake hotel
  [198, 262], // the resort tower
];

/** 1 along a quay, 0 on the natural shore. */
export function quay(z: number): number {
  let q = 0;
  for (const [a, b] of QUAYS) q = Math.max(q, 1 - smoothstep(0, 26, Math.max(a - z, z - b)));
  return q;
}

/** x of the shore line at z (the ground begins to fall into the lake west of it). */
export function shore(z: number): number {
  const natural = -239 + 4 * Math.sin(z / 43) + 2.5 * Math.sin(z / 19 + 1) - 14 * smoothstep(330, 520, z) - 8 * smoothstep(-420, -560, z);
  const q = quay(z);
  return natural * (1 - q) + -226.6 * q;
}

const outside = (x: number, z: number, r: Rect) => Math.hypot(Math.max(r.x0 - x, 0, x - r.x1), Math.max(r.z0 - z, 0, z - r.z1));
const CASTLE_TOP = rect(CASTLE.x - CASTLE.w / 2, CASTLE.x + CASTLE.w / 2, CASTLE.z - CASTLE.d / 2, CASTLE.z + CASTLE.d / 2);
/** The keyhole tomb and the low rise it stands on. */
export const TOMB = { x: 200, z: 250 };
const TOMB_TOP = rect(TOMB.x - 33, TOMB.x + 33, TOMB.z - 54, TOMB.z + 54);

/** Wooded hills: the middle of each, its radius and its height. */
const HILLS: [number, number, number, number][] = [
  [470, -850, 370, 120], // north-east, above the shrine and the hill temple
  [230, -900, 380, 95],
  [1010, -330, 330, 90], // east
  [1120, 260, 400, 110],
  [-1560, -200, 420, 210], // the mountains across the lake
  [-1580, -620, 430, 170],
  [-1600, 380, 420, 150],
];

/** The natural ground. */
export function relief(x: number, z: number): number {
  let h = 0;
  for (const [cx, cz, r, top] of HILLS) {
    const d = Math.hypot(x - cx, z - cz);
    if (d < r) h += top * (1 - smoothstep(0, r, d));
  }
  const d = shore(z) - x;
  if (d > 0) {
    const q = quay(z);
    const steep = -2.4 * smoothstep(0, 3.6, d) - 1.6 * smoothstep(8, 70, d);
    const gentle = -4 * (1 - Math.exp(-d / 26));
    return h > 5 ? h : h + steep * q + gentle * (1 - q);
  }
  h += CASTLE.h * (1 - smoothstep(0, CASTLE.run, outside(x, z, CASTLE_TOP)));
  h += 1.2 * (1 - smoothstep(0, 9, outside(x, z, TOMB_TOP)));
  return h;
}

/** The river's middle line: straight past the town, bending down from the hills far to the east. */
export const riverZ = (x: number): number => -70 * smoothstep(690, 1300, x);
