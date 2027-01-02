import { mix, P, riverField, smoothstep, type WindingRiver } from '@ah/kit';

/*
 * The frame of the plan: where things lie, and the lie of the land. World axes: +x east, +z south, metres.
 *
 *   the wadi         winds from east to west about z -300; level and straight where a bridge crosses it
 *   the trunk road   x -40, from Egypt (south) to Damascus (north)
 *   the Jaffa road   z -160, from the coast (west) to Jerusalem (east); the crossroads is where they meet
 *   the mound        a long oval about (215, -20): level top about 258 by 146 m, 16 m up, 310 by 195 m at its foot
 *   the Roman town   between the trunk road and the mound, x -34 to 66, its colonnaded street x 22
 *   the caliphs' town  west of the trunk road: streets x -110 and x -190, z -109, -58, 12 and 84
 *   the hills        from about x 478 to the east edge, in terraces, cut by the valley the Jerusalem road climbs
 *   the colony       a low rise of red sand, 3.5 m high, x -445 to -222, z 183 to 330, its street z 215
 *   the railway      x -480, and the fast line x -590; the motorway x 415
 *   the estates      south of the old town, streets z 152, 236.4 and 320
 */
export type P2 = [number, number];
export interface Rect {
  x0: number;
  x1: number;
  z0: number;
  z1: number;
}

export const X = { trunk: -40, east: -110, west: -190, avenue: -255, station: -438, rail: -480, fast: -590, fastRoad: -545, motorway: 415, cardo: 22, alley: 32 };
export const Z = { wadi: -300, jaffa: -160, back: -109, north: -58, church: -70, market: 12, south: 84, tombs: 101.5, estate: 152, farms: 236.4, estate2: 320, colony: 215, colony2: 262, works: -192, camp: -351 };

const DEG = Math.PI / 180;
/** Plot turns: which way a front faces. */
export const S = 0;
export const N = Math.PI;
export const E = Math.PI / 2;
export const W = -Math.PI / 2;
/** Fronts of houses of prayer: a synagogue's doors (its ark wall at Jerusalem, bearing 121), a mosque's court (its prayer wall at Mecca, 156). */
export const SYNAGOGUE = -121 * DEG;
export const MOSQUE = -156 * DEG;

// ------------------------------------------------------------------ the wadi

/** Half its breadth where a bridge stands. */
export const RIVER_HALF = 6;
/** Where something crosses it square: the bridges' plots. It runs straight for 30 m on either side of each. */
export const CROSSINGS = [X.fast, X.rail, X.trunk, X.motorway];
/** It comes down from the hills in the east and winds over the plain: [x, z, half its breadth]. */
const COURSE: [number, number, number][] = [
  [1100, -330, 6], [900, -288, 6], [760, -322, 7], [650, -300, 6], [560, -318, 7], [500, -298, 6], [446, -300, 6], [415, -300, 6], [384, -300, 6], [350, -288, 7], [300, -268, 9], [245, -272, 9], [200, -306, 7],
  [165, -345, 8], [115, -357, 11], [70, -343, 8], [30, -312, 7], [-6, -300, 6], [-40, -300, 6], [-76, -300, 6], [-115, -288, 7], [-160, -278, 9], [-205, -288, 7], [-240, -322, 7], [-285, -352, 10], [-335, -355, 10], [-385, -332, 7], [-422, -305, 6.3],
  [-449, -300, 6], [-480, -300, 6], [-511, -300, 6], [-535, -307, 6.6], [-559, -300, 6], [-590, -300, 6], [-622, -300, 6], [-665, -318, 7], [-710, -350, 8], [-790, -345, 7], [-880, -295, 7], [-1000, -310, 6],
];
export const river: WindingRiver = {
  path: COURSE,
  islands: [{ at: [116, -358], length: 34, width: 7, kind: 'bar' }, { at: [-312, -355], length: 38, width: 7, kind: 'bar' }, { at: [272, -269], length: 26, width: 6, kind: 'bar' }, { at: [-162, -278], length: 24, width: 6, kind: 'bar' }],
  banks: { slip: 1.1, mud: 0.6, bar: P.wadiGravel, earth: mix(P.rendzinaSoil, P.wadiGravel, 0.35), bed: P.wadiGravel, mudTone: mix(P.wadiGravel, P.mud, 0.3) },
};
export const field = riverField(river);
/** z of its middle at a given x: it never doubles back. */
const MIDDLE = (() => {
  const c = field.courses[0];
  const at = Array.from({ length: c.n }, (_, i) => [c.x[i], c.z[i]]).sort((a, b) => a[0] - b[0]);
  const out = new Float32Array(1601);
  let k = 0;
  for (let i = 0; i <= 1600; i++) {
    const x = (i - 800) * 2;
    while (k < at.length - 2 && at[k + 1][0] < x) k++;
    const [[a, p], [b, q]] = [at[k], at[k + 1]];
    out[i] = p + (q - p) * Math.min(1, Math.max(0, (x - a) / (b - a || 1)));
  }
  return out;
})();
export function riverZ(x: number): number {
  const u = Math.min(1599, Math.max(0, x / 2 + 800));
  const i = Math.floor(u);
  return MIDDLE[i] + (MIDDLE[i + 1] - MIDDLE[i]) * (u - i);
}
/** Metres from its water, less than 0 in it. */
export const shore = (x: number, z: number): number => (Math.abs(z - Z.wadi) > 150 ? 99 : field.edge(x, z));

// ------------------------------------------------------------------ the mound

export const MOUND = { x: 215, z: -20, h: 16 };
/** Half the length and breadth of the line of the town wall. */
const HALF = { a: 118, b: 62 };
/** Where the gate stands over the way up: its plot, and half the length of wall it draws itself. */
export const GATE = { x: 215, z: 43, half: 20 };

/** A point of the oval `out` metres outside the line of the wall; `t` 0 is east, a quarter turn is south. */
const oval = (t: number, out = 0): P2 => {
  const [c, s] = [Math.cos(t), Math.sin(t)];
  const p = 2 / 2.6;
  return [MOUND.x + Math.sign(c) * Math.abs(c) ** p * (HALF.a + out), MOUND.z + Math.sign(s) * Math.abs(s) ** p * (HALF.b + out)];
};
/** The three stretches of the north wall in which the houses of the ninth century BC are built (their fronts to the south). */
export const WALL_HOUSES: { x: number; z: number; rotY: number }[] = [];
/**
 * The line of the town wall, a closed ring of straight lengths, clockwise as seen from above (east, south, west, north).
 * `gate` marks the length that the gate's plot draws, `houses` those that the wall houses stand in.
 */
export const WALL_LINE: { a: P2; c: P2; gate?: boolean; houses?: number }[] = (() => {
  const L = 29.8;
  const zn = MOUND.z - HALF.b;
  const turn = 0.045;
  // (the three lengths of the north side are measured out from the middle, so that each is exactly a plot long)
  const north: P2[] = [
    [MOUND.x - L / 2 - L * Math.cos(turn), zn + L * Math.sin(turn)], [MOUND.x - L / 2, zn],
    [MOUND.x + L / 2, zn], [MOUND.x + L / 2 + L * Math.cos(turn), zn + L * Math.sin(turn)],
  ];
  const pts: P2[] = [];
  const add = (t0: number, t1: number, n: number) => {
    for (let i = 0; i <= n; i++) pts.push(oval(t0 + ((t1 - t0) * i) / n));
  };
  /** The turn at which the oval passes x. */
  const at = (x: number, south: boolean) => {
    const c = (x - MOUND.x) / HALF.a;
    const a = Math.acos(Math.sign(c) * Math.abs(c) ** 1.3);
    return south ? a : -a;
  };
  const south = GATE.z - 1;
  add(at(north[3][0] + 14, false), at(GATE.x + GATE.half + 12, true), 9);
  pts.push([GATE.x + GATE.half, south], [GATE.x - GATE.half, south]);
  add(at(GATE.x - GATE.half - 12, true), 2 * Math.PI + at(north[0][0] - 14, false), 9);
  pts.push(...north);
  const n = pts.length - 4;
  return pts.map((a, i) => {
    const c = pts[(i + 1) % pts.length];
    if (a[1] === south && c[1] === south) return { a, c, gate: true };
    if (i >= n && i < n + 3) return { a, c, houses: i - n };
    return { a, c };
  });
})();
for (const w of WALL_LINE)
  if (w.houses !== undefined) {
    const rotY = Math.atan2(-(w.c[1] - w.a[1]), w.c[0] - w.a[0]);
    // (the back row of rooms is the wall: its outer face lies 2.5 m outside the wall's middle)
    WALL_HOUSES.push({ x: (w.a[0] + w.c[0]) / 2 + Math.sin(rotY) * 4.3, z: (w.a[1] + w.c[1]) / 2 + Math.cos(rotY) * 4.3, rotY });
  }

/** The rim of the level top: 11 m outside the wall, a little uneven, and further out before the gate, where the outer wall stands. */
const RIM: [number, number, number][] = Array.from({ length: 72 }, (_, i) => {
  const t = (i / 72) * Math.PI * 2;
  const [x0, z0] = oval(t, 11);
  const south = z0 > 0 ? 1 - smoothstep(48, 74, Math.abs(x0 - GATE.x)) : 0;
  const out = 1.6 * Math.sin(t * 5 + 1) + 1.1 * Math.sin(t * 11) + 1.2 + south * 6;
  const [x, z] = oval(t, 11 + out);
  return [x, z, 25 + 3 * Math.sin(t * 3 + 0.5) + 2 * Math.sin(t * 7)];
});
/** Distance outside the rim, and the width of the slope read along it, worked out once on a grid. */
const G = { x0: 0, z0: -190, step: 2.5, nx: 175, nz: 140 };
const FIELD = (() => {
  const dist = new Float32Array(G.nx * G.nz);
  const wide = new Float32Array(G.nx * G.nz);
  for (let j = 0; j < G.nz; j++)
    for (let i = 0; i < G.nx; i++) {
      const [x, z] = [G.x0 + i * G.step, G.z0 + j * G.step];
      let [best, w, inside] = [Infinity, 25, false];
      for (let k = 0; k < RIM.length; k++) {
        const [ax, az, aw] = RIM[k];
        const [bx, bz, bw] = RIM[(k + 1) % RIM.length];
        const t = Math.min(1, Math.max(0, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / ((bx - ax) ** 2 + (bz - az) ** 2)));
        const d = (x - ax - (bx - ax) * t) ** 2 + (z - az - (bz - az) * t) ** 2;
        if (d < best) [best, w] = [d, aw + (bw - aw) * t];
        if (az > z !== bz > z && x < ax + ((bx - ax) * (z - az)) / (bz - az)) inside = !inside;
      }
      dist[j * G.nx + i] = (inside ? -1 : 1) * Math.sqrt(best);
      wide[j * G.nx + i] = w;
    }
  return { dist, wide };
})();
/** Metres outside the rim of the mound's top (negative on it), and how wide the slope is there. */
export function rim(x: number, z: number): P2 {
  const [u, v] = [(x - G.x0) / G.step, (z - G.z0) / G.step];
  const [i, j] = [Math.floor(u), Math.floor(v)];
  if (i < 0 || j < 0 || i >= G.nx - 1 || j >= G.nz - 1) return [999, 25];
  const [s, t, k] = [u - i, v - j, j * G.nx + i];
  const at = (a: Float32Array) => (a[k] * (1 - s) + a[k + 1] * s) * (1 - t) + (a[k + G.nx] * (1 - s) + a[k + G.nx + 1] * s) * t;
  return [at(FIELD.dist), at(FIELD.wide)];
}
/** 1 on the mound's top, 0 on the plain: an even slope of 30 to 35 degrees, rounded at its head and foot. */
export function mound(x: number, z: number): number {
  const [d, w] = rim(x, z);
  const t = Math.min(1, Math.max(0, d / w));
  return 1 - (0.45 * t + 0.55 * t * t * (3 - 2 * t));
}

// ------------------------------------------------------------------ roads and shelves cut into the slopes

/** A way with a height of its own: the ground beside it is cut or filled to it at the slope `k`. */
interface Way {
  pts: [number, number, number][];
  half: number;
  k: number;
  /** Metres over which the edges of the cut are rounded: a sharp edge that runs askew to the ground's grid comes out as a row of teeth. */
  round?: number;
}
/** The way up to the gate, across the south slope. */
export const RAMP: [number, number, number][] = [[215, 57, 16], [213, 66, 15.6], [203, 73, 14.2], [180, 78, 11.4], [150, 80, 7.6], [122, 83, 4], [98, 85, 1], [84, 84, 0]];
/** The Jerusalem road up its valley. */
export const CLIMB: [number, number, number][] = [[446, -160, 0], [456, -160, 0], [500, -163, 2.2], [545, -149, 6.4], [590, -129, 11], [640, -119, 16.5], [700, -122, 23], [800, -126, 31], [1000, -130, 42]];
/** The hill lane, and its climb to the villa. */
export const HILL_LANE: [number, number, number][] = [[484, -161, 1.4], [470, -120, 0.6], [462, -40, 0], [462, 60, 0], [474, 106, 1], [505, 122, 4.6], [556, 122, 11.6], [584, 110, 15.6], [591, 92, 15.6], [591, 60, 15.6]];
/** The track from the Jerusalem road up to the keep on its spur. */
export const KEEP_WAY: [number, number, number][] = [[590, -129, 11], [587.5, -121, 11.1], [583, -117, 11.4], [562, -116, 13.7], [540, -98, 18], [538, -76, 21], [548, -62, 23], [566, -62, 23]];
/*
 * The level ground of a way reaches a whole cell of the ground's grid (4 m on the hills) beyond the pavement or the path: where
 * it is narrower, a triangle of the bank runs in over the edge of the way and shows as a wedge of grass.
 */
const WAYS: Way[] = [
  { pts: RAMP, half: 3.6, k: 0.6, round: 4 },
  // (narrower along the plain, where the farm with a tower lies beside it)
  { pts: HILL_LANE.slice(0, 5), half: 3.6, k: 0.8 },
  { pts: HILL_LANE.slice(4), half: 5.2, k: 0.8 },
  // (no way, but the shoulder of the spur between the two arms of the keep's track: without it a pit is left there)
  { pts: [[550, -73, 21.8], [549, -84, 20], [550, -98, 17.4]], half: 3, k: 0.4, round: 3 },
  { pts: KEEP_WAY, half: 5, k: 0.72, round: 5 },
  { pts: KEEP_WAY.slice(0, 4), half: 6.6, k: 0.72, round: 5 },
  // (last, so that the level ends of the two ways above do not stand up through the road)
  // (beyond the finely drawn ground its lines are ten and forty metres apart, so the valley floor is wide there)
  { pts: CLIMB.slice(6), half: 24, k: 0.35 },
  { pts: CLIMB, half: 10.2, k: 0.5 },
];
/** Level shelves on the slopes: middle, half sizes, height, and the slope beside them. */
export const KEEP = { x: 588, z: -62, h: 23 };
export const VILLA = { x: 564, z: 76, h: 15.6 };
export const CEMETERY = { x: 463, z: -190 };
const SHELVES: { x: number; z: number; w: number; d: number; h: number; k: number; round?: number }[] = [
  { x: KEEP.x, z: KEEP.z, w: 26, d: 25, h: KEEP.h, k: 0.62, round: 7 },
  { x: VILLA.x, z: VILLA.z, w: 23, d: 25, h: VILLA.h, k: 0.6 },
  { x: CEMETERY.x, z: CEMETERY.z, w: 27, d: 22, h: 0, k: 0.6 },
];

// ------------------------------------------------------------------ the hills

/** The height of one step of the terraces. */
export const STEP = 2.6;
/** The lie of the hills before they are terraced: how many steps up. */
export function hillSteps(x: number, z: number): number {
  const s = x - (478 + 14 * Math.sin(z / 83 + 1) + 7 * Math.sin(z / 37));
  if (s <= 0) return 0;
  const up = s < 230 ? s * 0.2 : 46 + (s - 230) * 0.05;
  return (up * (0.92 + 0.14 * Math.sin(z / 118 + 0.4)) * smoothstep(12, 130, Math.abs(z - riverZ(x)))) / STEP;
}
function hills(x: number, z: number): number {
  const u = hillSteps(x, z);
  const n = Math.floor(u);
  // (north of the finely drawn ground the slope is an even one: between its wide lines steps would be lost, and the track there hang in the air)
  const even = 1 - smoothstep(-292, -264, z);
  return STEP * (n + smoothstep(0.66, 1, u - n) * (1 - even) + (u - n) * even);
}

/** The colony's rise: 1 on its level top. */
export const RISE = { x0: -445, x1: -222, z0: 183, z1: 330, h: 3.5 };
export function rise(x: number, z: number): number {
  const dx = Math.max(RISE.x0 - x, x - RISE.x1, 0) / 26;
  const dz = Math.max((RISE.z0 - z) / 14, (z - RISE.z1) / 34, 0);
  return 1 - smoothstep(0, 1, Math.hypot(dx, dz));
}

/** The height `h` brought to within `lim` of `y`, with the edge where the two meet rounded over `s` metres. */
function eased(h: number, y: number, lim: number, s: number): number {
  const d = Math.abs(h - y);
  return y + Math.sign(h - y) * Math.max(0, Math.min(d, lim) - Math.max(0, s - Math.abs(d - lim)) ** 2 / (4 * s) * Math.min(1, lim / s));
}

export function relief(x: number, z: number): number {
  let h = MOUND.h * mound(x, z) + RISE.h * rise(x, z);
  if (x > 440) h += hills(x, z);
  if (x < 60) return h;
  for (const s of SHELVES) {
    const d = Math.hypot(Math.max(0, Math.abs(x - s.x) - s.w), Math.max(0, Math.abs(z - s.z) - s.d)) * s.k;
    // (the sides of the keep's spur swell and sink a little, or each would be one flat face)
    h = s.round ? eased(h, s.h, d * (1 + 0.16 * Math.sin(x / 9 + 1.2 * Math.sin(z / 13)) * Math.sin(z / 10 + 0.6)), s.round) : Math.min(Math.max(h, s.h - d), s.h + d);
  }
  for (const w of WAYS) {
    let [best, y] = [Infinity, 0];
    for (let i = 0; i + 1 < w.pts.length; i++) {
      const [ax, az, ay] = w.pts[i];
      const [bx, bz, by] = w.pts[i + 1];
      const t = Math.min(1, Math.max(0, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / ((bx - ax) ** 2 + (bz - az) ** 2)));
      const d = Math.hypot(x - ax - (bx - ax) * t, z - az - (bz - az) * t);
      if (d < best) [best, y] = [d, ay + (by - ay) * t];
    }
    const lim = Math.max(0, best - w.half) * w.k;
    if (w.round) h = eased(h, y, lim, w.round);
    else h = Math.min(Math.max(h, y - lim), y + lim);
  }
  // (the lane passes close by the villa: its level ground stops at the shelf)
  const v = Math.hypot(Math.max(0, Math.abs(x - VILLA.x) - 23), Math.max(0, Math.abs(z - VILLA.z) - 25)) * 0.6;
  h = Math.min(Math.max(h, VILLA.h - v), VILLA.h + v);
  // (the bank of the road runs out before the court of the soldiers' cemetery)
  h = Math.min(h, Math.hypot(Math.max(0, Math.abs(x - CEMETERY.x) - 24.6), Math.max(0, Math.abs(z - CEMETERY.z) - 20.2)) * 0.6);
  return h;
}
field.on(relief);
/** The ground as it lies, with the wadi cut into it (as the engine does it). */
export const ground = (x: number, z: number): number => (Math.abs(z - Z.wadi) > 130 ? relief(x, z) : field.carve(x, z, relief(x, z)));

/** How good the soil is: none on the mound's sides and in the wadi, thin and patchy on the hills, deep on the plain. */
export function fertile(x: number, z: number): number {
  const w = shore(x, z) - 2 - 2.5 * Math.sin(x / 23) - 1.5 * Math.sin(x / 9);
  let f = smoothstep(-1, 6, w);
  const [d, wide] = rim(x, z);
  if (d < 60) {
    const wave = 2.2 * Math.sin(x / 13 + z / 17) + 1.6 * Math.sin(x / 7.7 - z / 9);
    f = Math.min(f, Math.max(smoothstep(-2, 5, d - wide + 3 + wave), 1 - smoothstep(-6, 0, d + wave * 0.6)));
  }
  if (x > 430) {
    const u = hillSteps(x, z);
    const patch = Math.sin(x / 29 + 1.3 * Math.sin(z / 41)) * Math.sin(z / 33 + 0.7);
    f = Math.min(f, 1 - smoothstep(0.1, 2.2, u) * (0.62 + 0.36 * patch));
  }
  return f;
}
