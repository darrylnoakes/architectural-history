import { smoothstep, type WindingRiver } from '@ah/kit';

/*
 * The frame of the town plan, shared by the ground, the water, the streets, the scenery and the plots.
 * World axes: +x east, +z south, metres. The plain is level at y = 0 and all water stands at -1.2.
 *
 *      lake      castle hill       samurai quarter      merchants' quarter        railway  Route 8 (476)  Shinkansen  expressway
 *  x  -230 |  -212 ....... -128 | -102 ........ 52 | 64 ....112....178.... 219 |  268 293 |   541   |   664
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
 *  z 320         the ring road of 1979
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
export const Z = { s1: -111, s1e: -121, s2: -176, s2e: -184, s3: -250, n: -313, foot: -41, shrine: -400, east: -100, danchi: -190, ring: 320 };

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
export const PYLONS: [number, number][] = [[558, -560], [585, -470], [580, -380], [575, -290], [570, -205]];
export const SHINKANSEN = 541.1;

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
  // small bays and points; no bay comes further in than the lake's own sheet of water reaches
  const wavy = -250 + 13 * Math.sin(z / 52 + 0.6) + 7 * Math.sin(z / 23 + 2.1) + 3 * Math.sin(z / 10.5) - 14 * smoothstep(330, 520, z) - 8 * smoothstep(-420, -560, z);
  const natural = -233 - 4 * Math.log(1 + Math.exp((-233 - wavy) / 4));
  const q = quay(z);
  return natural * (1 - q) + -226.6 * q;
}
/** The spit of sand that the river and the waves have built out from the south side of its mouth: [x, z, half its width]. */
export const SPIT: [number, number, number][] = [[-232, 47, 9], [-246, 42, 7.5], [-262, 38.5, 6.5], [-277, 37, 5.5], [-291, 37.5, 4], [-299, 39, 2]];
/** How high the spit stands at a place; far below the lake where there is none. */
function spit(x: number, z: number): number {
  if (x > -224 || x < -312 || z < 26 || z > 60) return -9;
  let h = -9;
  for (let i = 0; i + 1 < SPIT.length; i++) {
    const [[ax, az, aw], [bx, bz, bw]] = [SPIT[i], SPIT[i + 1]];
    const t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / ((bx - ax) ** 2 + (bz - az) ** 2)));
    const d = Math.hypot(x - ax - t * (bx - ax), z - az - t * (bz - az)) / (aw + (bw - aw) * t);
    h = Math.max(h, -0.55 - 0.75 * d * d);
  }
  return h;
}

const outside = (x: number, z: number, r: Rect) => Math.hypot(Math.max(r.x0 - x, 0, x - r.x1), Math.max(r.z0 - z, 0, z - r.z1));
const CASTLE_TOP = rect(CASTLE.x - CASTLE.w / 2, CASTLE.x + CASTLE.w / 2, CASTLE.z - CASTLE.d / 2, CASTLE.z + CASTLE.d / 2);
/** The keyhole tomb and the low rise it stands on. */
export const TOMB = { x: 200, z: 250 };
const TOMB_TOP = rect(TOMB.x - 33, TOMB.x + 33, TOMB.z - 54, TOMB.z + 54);

/** Wooded hills: the middle of each, its radius and its height. */
export const HILLS: [number, number, number, number][] = [
  [390, -880, 340, 115], // north-east, above the shrine and the hill temple
  [150, -930, 360, 95],
  [1120, -430, 320, 90], // east, on both sides of the valley the river comes out of
  [1215, 390, 330, 105],
  [612, -424, 60, 17], // the hillock between the fast railway and the expressway
  [172, 568, 100, 34], // and the lone hill south of the tomb
  [-1560, -200, 420, 210], // the mountains across the lake
  [-1580, -620, 430, 170],
  [-1600, 380, 420, 150],
];

/** Terraced fields at the foot of the eastern hills: [x0, x1, z0, z1]. */
export const TERRACES: [number, number, number, number][] = [[912, 1016, 230, 400], [826, 930, -330, -190]];
const STEP = 1.3;
/** Ground cut into level steps with steep risers between. */
function terraced(x: number, z: number, h: number): number {
  let k = 0;
  for (const [x0, x1, z0, z1] of TERRACES) k = Math.max(k, 1 - smoothstep(0, 16, Math.max(x0 - x, x - x1, z0 - z, z - z1)));
  if (k === 0 || h > 14) return h;
  const n = Math.floor(h / STEP);
  return h + (n * STEP + STEP * smoothstep(0.72, 1, h / STEP - n) - h) * k;
}

/** The natural ground. */
export function hills(x: number, z: number): number {
  let h = 0;
  for (const [cx, cz, r, top] of HILLS) {
    const d = Math.hypot(x - cx, z - cz);
    if (d < r) h += top * (1 - smoothstep(0, r, d));
  }
  if (h > 0.2 && x > 780) h = terraced(x, z, h);
  const d = shore(z) - x;
  if (d > 0) {
    const q = quay(z);
    const steep = -2.4 * smoothstep(0, 3.6, d) - 1.6 * smoothstep(8, 70, d);
    const gentle = -4 * (1 - Math.exp(-d / 26));
    return h > 5 ? h : Math.max(h + steep * q + gentle * (1 - q), spit(x, z));
  }
  h += CASTLE.h * (1 - smoothstep(0, CASTLE.run, outside(x, z, CASTLE_TOP)));
  h += 1.2 * (1 - smoothstep(0, 9, outside(x, z, TOMB_TOP)));
  return h;
}

/**
 * The river. Out of the valley between the eastern hills it comes down a wide bed of gravel, and from the railway on,
 * where it was given a new bed in 1603, it runs past the town almost straight. At the three bridge plots
 * (x 268, 88, -60) it lies on z = 0 and is 16 m wide, as the bridges are drawn.
 */
export const RIVER: WindingRiver = {
  path: [
    [1600, -300, 9], [1380, -150, 10], [1210, -60, 11], [1090, 60, 11.5], [960, 110, 13], [850, 70, 13], [765, -10, 12.5], [690, -22, 11.5], [610, 20, 12], [541, 50, 11], [480, 46, 10.5], [430, 18, 10],
    [375, 8, 9], [320, 4, 8.5], [268, 0, 8], [215, 5, 8.6], [178, 7, 8.4], [135, 4, 8], [88, 0, 8], [40, 5, 8.4], [0, 7, 8.4], [-30, 4, 8], [-60, 0, 8], [-110, 5, 8.8], [-160, 4, 9], [-217, 0, 10], [-236, 0, 13],
  ],
  islands: [
    { at: [1084, 62], length: 46, width: 7, kind: 'bar' },
    { at: [958, 104], length: 54, width: 8, kind: 'bar' },
    { at: [902, 96], length: 34, width: 7, kind: 'eyot' },
    { at: [842, 68], length: 44, width: 8, kind: 'bar' },
    { at: [762, -4], length: 40, width: 7, kind: 'bar' },
    { at: [606, 18], length: 40, width: 7, kind: 'bar' },
    { at: [486, 51], length: 26, width: 5, kind: 'bar' },
    { at: [206, 9.5], length: 24, width: 3.4, kind: 'bar' },
    { at: [14, 2.5], length: 22, width: 3.2, kind: 'bar' },
    { at: [-118, 9], length: 26, width: 3.6, kind: 'bar' },
  ],
  weirs: [{ at: [456, 32], drop: 0.45 }],
  // (a shallow river from the hills, low for most of the year, over a pale bed of gravel)
  banks: { slip: 1.3, mud: 0.5, bar: 0xcbbf9f, earth: 0x9b8b62, bed: 0xa89c7c, mudTone: 0xa99a78, deep: 0x7c958c, shallow: 0xb5bb9f },
};
/** z of the river's middle at x, near enough to keep fields and trees off it. */
export function riverZ(x: number): number {
  const p = RIVER.path;
  if (x >= p[0][0]) return p[0][1];
  for (let i = 0; i + 1 < p.length; i++) if (x >= p[i + 1][0]) return p[i + 1][1] + ((p[i][1] - p[i + 1][1]) * (x - p[i + 1][0])) / (p[i][0] - p[i + 1][0]);
  return 0;
}
/** Where the river ran before 1603: through the middle of what became the town, to the shore north of the castle hill. */
export const OLD_BED: [number, number][] = [[300, -20], [255, -75], [205, -125], [150, -150], [60, -215], [-20, -250], [-98, -300], [-180, -330], [-236, -345]];

/** The main line of 1889: the middle between its two tracks. */
export const MAIN_LINE: [number, number][] = [[250, -800], [295.4, -480], [295.4, 330], [284, 560], [205, 900], [60, 1400]];
export const SHINKANSEN_LINE: [number, number][] = [[500, -720], [541.1, -470], [541.1, 60], [552, 290], [596, 600], [700, 1000], [900, 1450]];
/** The national road of 1959, and the expressway of 1964. */
export const ROUTE_8: [number, number][] = [[700, -1000], [648, -760], [600, -575], [514, -430], [476, -330], [476, 332], [440, 560], [330, 900], [200, 1400]];
export const EXPRESSWAY_LINE: [number, number][] = [[830, -1350], [745, -900], [690, -560], [664, -300], [660, -60], [676, 160], [752, 400], [836, 640], [940, 900], [1180, 1250]];
/** From the national road through the toll gate to the expressway and on beyond it. */
export const TOLL_ROAD: [number, number][] = [[476, 128], [515, 128], [515, 400], [960, 400]];
export const TOLL_GATE: [number, number] = [515, 262];
/** The ring road of 1979, with its bridge over the railway. */
export const RING_ROAD: [number, number][] = [[-178, 320], [140, 320], [220, 330], [295, 336], [400, 336], [476, 332]];

/** z of the ring road at x. */
export function ringZ(x: number): number {
  for (let i = 0; i + 1 < RING_ROAD.length; i++) {
    const [[ax, az], [bx, bz]] = [RING_ROAD[i], RING_ROAD[i + 1]];
    if (x <= bx) return az + ((bz - az) * (x - ax)) / (bx - ax);
  }
  return 332;
}
/** x of the highway at z: straight to the ring road, and bending to the south-west beyond it. */
export const HIGHWAY_SOUTH: [number, number][] = [[HIGHWAY, 20], [HIGHWAY, 350], [62, 560], [-10, 900], [-150, 1400]];
export function highwayX(z: number): number {
  for (let i = 1; i < HIGHWAY_SOUTH.length; i++) {
    const [[ax, az], [bx, bz]] = [HIGHWAY_SOUTH[i - 1], HIGHWAY_SOUTH[i]];
    if (z <= bz) return z < az ? HIGHWAY : ax + ((bx - ax) * (z - az)) / (bz - az);
  }
  return -150;
}
export const RADIUS = 760;

/** An even random number for a cell of a grid, 0..1. */
export const hillTone = (i: number, j: number): number => {
  const v = Math.sin(i * 127.1 + j * 311.7) * 43758.5453;
  return v - Math.floor(v);
};
/** The wooded slopes: the hills, but not the terraces cut into them, the castle hill, the tomb or the mountains across the lake. */
export function wooded(x: number, z: number): boolean {
  if (x < -270) return false;
  for (const [x0, x1, z0, z1] of TERRACES) if (x > x0 - 8 && x < x1 + 8 && z > z0 - 8 && z < z1 + 8) return false;
  let h = 0;
  for (const [cx, cz, r, top] of HILLS) {
    const d = Math.hypot(x - cx, z - cz);
    if (d < r) h += top * (1 - smoothstep(0, r, d));
  }
  return h > 3.2;
}
