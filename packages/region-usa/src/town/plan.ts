import { riverField, smoothstep, type WindingRiver } from '@ah/kit';

/*
 * The lie of the land, and the lines everything else is set out from. +x east, +z south; Center Square is at the origin.
 *
 * A river comes down out of the hills to the west in long bends, runs past the foot of the town and swings south-east
 * under the long ridge of South Mountain. The old town stands on the level terrace on its north bank; the ground climbs
 * to College Hill (z -260), and the farmland beyond rolls away to a second, dead level ridge on the horizon. The canal,
 * the railroad and the first roads all follow the river, because there is no other level way through.
 */
export type P2 = [number, number];

export const CENTRE: P2 = [90, -90];
export const RADIUS = 760;

export const river: WindingRiver = {
  path: [
    [-1500, 30, 20], [-1300, 90, 20], [-1120, 96, 20], [-960, 50, 20], [-820, 2, 20], [-700, -16, 20], [-600, 10, 24], [-510, 58, 25], [-430, 98, 20], [-360, 120, 15], [-300, 127, 13], [-250, 127, 12],
    [-190, 123, 13], [-130, 118, 13.5], [-70, 116, 12.5], [-20, 116, 12], [20, 116, 12], [70, 116, 12], [130, 117, 13], [190, 117.5, 13.5], [250, 120, 13.5], [310, 136, 15], [370, 168, 20], [436, 208, 26], [508, 240, 24],
    [590, 262, 18], [660, 270, 15], [700, 270, 15], [752, 262, 18], [820, 232, 21], [890, 184, 22], [966, 146, 20], [1060, 136, 19], [1170, 160, 19], [1310, 220, 20], [1500, 250, 20],
  ],
  // wooded islands where the river spreads out: one above the dam, one below the town (the park of 1913)
  islands: [
    { at: [-556, 34], length: 74, width: 13 },
    { at: [438, 211], length: 88, width: 15 },
  ],
  // a brook off the mountain, through the meadows west of the south side
  streams: [
    { path: [[-420, 420, 1.2], [-392, 340, 1.5], [-398, 270, 1.8], [-372, 205, 2.1], [-352, 150, 2.4], [-340, 122, 2.6]] },
  ],
};
export const water = riverField(river);

/** The railroad's main line, on the level south bank from one end of the valley to the other. */
export const MAIN_LINE: P2[] = [[-1400, 176], [-1120, 172], [-960, 138], [-820, 92], [-690, 74], [-590, 96], [-500, 142], [-400, 188], [-300, 200.125], [-230, 200.125], [-120, 200.125], [0, 200.125], [150, 200.125], [235, 200.125], [330, 226], [430, 280], [550, 322], [690, 334], [800, 308], [920, 250], [1040, 226], [1180, 246], [1400, 320]];
export const RAIL_Z = 200.125;
/** The branch of 1903 to the cement country: over the river, past the west end of the streets and out north. */
export const BRANCH_X = -250;
export const BRANCH_GONE = 2013;
export const FRONT_Z = 72.5;
export const THIRD_Z = 164;

/** The Interstate: north of the town on the far side of College Hill, round to the east, over the river and out through the notch in the mountain. */
export const INTERSTATE: P2[] = [[-1300, -560], [-900, -600], [-560, -664], [-250, -676], [-60, -660], [200, -646], [470, -552], [632, -364], [680, -130], [680, 110], [680, 250]];
export const INTERSTATE_SOUTH: P2[] = [[680, 290], [680, 400], [700, 540], [766, 700], [820, 860], [910, 1060], [1040, 1300]];
export const HIGHWAY_BRIDGE: P2 = [680, 270];
/** How high the Interstate's deck stands over the water meadows at its bridge, so as to clear the river road and the railroad beyond. */
export const DECK = 9.05;

/** The road east: a turnpike, then the numbered highway, which bends off from the line of Market Street to keep to the higher ground. */
export const ROAD_EAST: P2[] = [[222, 0], [440, 0], [560, -34], [680, -92], [810, -152], [960, -192], [1160, -212], [1400, -230]];
/** The road west, above the river meadows. */
export const ROAD_WEST: P2[] = [[-216, 0], [-300, -8], [-410, -44], [-540, -92], [-700, -124], [-900, -110], [-1100, -70], [-1400, -60]];
export const NORTH_ROAD: P2[] = [[0, -330], [-26, -405], [-46, -480], [-60, -560], [-70, -660], [-84, -760], [-110, -900], [-120, -1100], [-90, -1400]];

const bump = (v: number, c: number, w: number) => Math.exp(-(((v - c) / w) ** 2));

/** The land as it was. */
function raw(x: number, z: number): number {
  // South Mountain: a long ridge close behind the south side, with a notch where the highway goes through
  const foot = 322 + 86 * smoothstep(250, 520, x) * (1 - 0.3 * smoothstep(860, 1100, x)) + 14 * Math.sin(x * 0.013);
  const notch = 1 - 0.62 * bump(x, 756 + (z - 660) * 0.33, 120);
  const south = (74 + 9 * Math.sin(x * 0.006 + 0.9) + 5 * Math.sin(x * 0.017)) * smoothstep(0, 330, z - foot) * notch;
  const skirt = 2.6 * smoothstep(252, 330, z) * (1 - smoothstep(260, 380, x));
  // College Hill, and the farmland behind it
  const hill = 4.1 * smoothstep(90, 345, -z) * (1 - 0.75 * smoothstep(240, 420, x));
  const n = 0.5 + 0.5 * Math.sin(x * 0.0072 + 1.3) * Math.cos(z * 0.0083 - 0.4);
  const r = Math.hypot(x - 40, (z + 20) * 1.02);
  const north = smoothstep(500, 940, r) * (5 + 17 * n) * smoothstep(20, 260, -z) * (1 - 0.92 * bump(x, 690, 200) * bump(z, -110, 210));
  const west = smoothstep(-330, -760, x) * (4 + 15 * (1 - n)) * smoothstep(-60, -330, z);
  // the level ridge on the northern horizon
  const ridge = (92 + 4 * Math.sin(x * 0.004)) * smoothstep(930, 1290, -z + 0.06 * x) * (1 - 0.75 * bump(x, -780, 150));
  const beyond = 60 * smoothstep(900, 1500, Math.abs(x)) * smoothstep(260, 620, Math.abs(z - 60));
  // (a level shelf west of the town, where there was room for a runway)
  const shelf = 1 - 0.86 * bump(x, -670, 420) * bump(z, -275, 230);
  return south + skirt + hill + Math.max(north, west) * shelf + ridge + beyond;
}

/** The level of the airport: runway, apron and hangar lie at one height. */
const AIRPORT = 5;
/** Ground levelled for something big: [x, z, width, depth, turn, height if it is not that of the land there]. */
const PADS: [number, number, number, number, number, number?][] = [
  [150, -190.5, 30, 42, 0], [60, -239.5, 42, 38, 0], [160, -250, 58, 58, 0], [-330, -230, 40, 36, 0], [366, -140, 206, 178, 0], [-560, -240, 76, 76, 0, AIRPORT], [-700, -298, 380, 44, 0.1, AIRPORT], [-463, -100, 56, 70, -0.353], [-164, -772, 110, 74, 0],
  [-172, -478, 78, 122, 0], [-155, 333, 90, 60, 0], [-500, -252, 50, 40, 0.1, AIRPORT], [-290, -62, 46, 48, 0],
];
const pads = PADS.map(([x, z, w, d, rot, y]) => ({ x, z, w: w / 2, d: d / 2, cos: Math.cos(rot), sin: Math.sin(rot), y: y ?? raw(x, z) }));
/** The land before roads were graded into it. */
export function land(x: number, z: number): number {
  let y = raw(x, z);
  for (const p of pads) {
    const fade = Math.min(26, 8 + p.w * 0.12);
    const [dx, dz] = [x - p.x, z - p.z];
    const out = Math.hypot(Math.max(0, Math.abs(dx * p.cos - dz * p.sin) - p.w), Math.max(0, Math.abs(dx * p.sin + dz * p.cos) - p.d));
    if (out < fade) y = p.y + (y - p.y) * smoothstep(1, fade, out);
  }
  return y;
}

/** The road down the south bank: a farm lane, the way to the works' gate, then the truck road of the scrapyards and warehouses. */
export const RIVER_ROAD: P2[] = [[250, THIRD_Z], [330, 186], [420, 246], [530, 293], [680, 307], [790, 282], [900, 234], [1020, 200]];

/** The branch: off the main line in a tight curve, straight over the river, the canal and the road west, and out through the hills. */
export const BRANCH: P2[] = [[-150, 200.125], [-178, 199], [-206, 193.5], [-228, 181], [-240, 168], [-248.6, 155], [BRANCH_X, 144], [BRANCH_X, 133], [BRANCH_X, 100], [BRANCH_X, 0], [BRANCH_X, -200], [BRANCH_X, -500], [BRANCH_X, -700], [-262, -820], [-300, -960], [-360, -1120], [-420, -1400]];

/** The canal of 1829: from the pool above its dam, along the foot of the terrace, to the lock. Its middle line; 12 m wide at the top. */
export const CANAL: P2[] = [[-462, 47], [-440, 55], [-404, 72], [-362, 87], [-312, 96], [-250, 97], [-190, 94.5], [-150, 93.5], [-130, 93.5]];
export const CANAL_WATER = -0.3;
export const DAM: P2 = [-446, 90];

// ------------------------------------------------------------------ lines

/** A smooth line through `pts` (it passes through each of them), as points about `step` metres apart. */
export function curve(pts: readonly P2[], step: number): P2[] {
  const out: P2[] = [];
  const f = (a: number, c: number, d: number, e: number, t: number) => 0.5 * (2 * c + (d - a) * t + (2 * a - 5 * c + 4 * d - e) * t * t + (3 * c - a - 3 * d + e) * t * t * t);
  for (let i = 0; i < pts.length - 1; i++) {
    const [p0, p1, p2, p3] = [pts[Math.max(0, i - 1)], pts[i], pts[i + 1], pts[Math.min(pts.length - 1, i + 2)]];
    const n = Math.max(1, Math.round(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / step));
    for (let k = 0; k < n; k++) out.push([f(p0[0], p1[0], p2[0], p3[0], k / n), f(p0[1], p1[1], p2[1], p3[1], k / n)]);
  }
  out.push(pts[pts.length - 1]);
  return out;
}
/** Which way a line is heading at station i, as a unit vector. */
export function heading(line: readonly P2[], i: number): P2 {
  const [a, c] = [line[Math.max(0, i - 1)], line[Math.min(line.length - 1, i + 1)]];
  const len = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1;
  return [(c[0] - a[0]) / len, (c[1] - a[1]) / len];
}
/** The point `off` metres to the right of station i of a line. */
export function beside(line: readonly P2[], i: number, off: number): P2 {
  const [dx, dz] = heading(line, i);
  return [line[i][0] - dz * off, line[i][1] + dx * off];
}
/** The same line, `off` metres to its right. */
export const shifted = (line: readonly P2[], off: number): P2[] => line.map((_, i) => beside(line, i, off));
/** Points every `gap` metres along a line, each with the way it faces (`yaw` turns +z along it). */
export function stations(line: readonly P2[], gap: number, from = gap / 2): { x: number; z: number; yaw: number; s: number }[] {
  const out: { x: number; z: number; yaw: number; s: number }[] = [];
  let s0 = 0;
  let next = from;
  for (let i = 0; i + 1 < line.length; i++) {
    const [[ax, az], [bx, bz]] = [line[i], line[i + 1]];
    const L = Math.hypot(bx - ax, bz - az);
    while (next < s0 + L) {
      const t = (next - s0) / L;
      out.push({ x: ax + (bx - ax) * t, z: az + (bz - az) * t, yaw: Math.atan2(bx - ax, bz - az), s: next });
      next += gap;
    }
    s0 += L;
  }
  return out;
}
