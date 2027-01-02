import { P, mix, riverField, smoothstep, type WindingRiver } from '@ah/kit';

/*
 * The frame of the town plan, shared by the ground, the water, the roads, the scenery and the plots.
 * World axes: +x east, +z SOUTH, metres. The plain is level at y = 0 and all water stands at -1.2.
 *
 *  z -760        the desert hills of the far bank
 *  z -640..-545  the far bank's own desert edge; its village on the path up from the ferry (x -112)
 *  z -520..-285  the Nile, flowing from east to west (toward -x) in bends, with an island of fields at x 90..320
 *  z -309..-240  the bank: from west to east the railway bridge (x -455), the sugar factory (-335), the pump
 *                house (-205), the nilometer (-140), the town landing (-110), the waterworks (0), the
 *                river market, the consul's house (130), a hotel of domes (345), the barrage (468)
 *  z -277..-233  the river road of 1896, a promenade since 1956 (a bank path before it); hotels, palace, museum on its south side
 *  z -180        the feeder of the flood basins, along the whole plain, a trunk canal since 1930; the canal road at -165
 *  z -156..-122  the old harbour basin (x -96..-44) and its canal to the river (x -64): silted about AD 880
 *  z -150..-105  the mound's northern spur (x -10..190): the medieval port quarter
 *  z -105..85    the mound (x -168..192, lobed), level on top at y 3
 *  z 100 / 126.7 Railway Street and the railway of 1897, on the level below the mound
 *  z 143         the road along the edge of the fields; the desert begins about z 148
 *  z 170..330    the gravel terrace (y 3), its track at z 176: cemeteries, pyramid, forts, monastery, caravan yard
 *  z 330         the foot of the limestone cliff; a dry valley cuts it at x -345, and the desert road
 *                leaves by a wide one in the south-east
 *
 *   sugar factory   | temple      old town            | new town of 1826 on       | barrage
 *  x -377 .. -293   | -146 .. -74  -62 .. 50 .. 185   | 262 (avenue) 365 (street) | 466
 */

export const S = 0;
export const N = Math.PI;
export const E = Math.PI / 2;
export const W = -Math.PI / 2;
/** Every mosque and Muslim tomb: the prayer wall toward Mecca, 125 degrees east of north, so the front to 305. */
export const QIBLA = -2.18;

export const WATER = -1.2;
export const RIVER_Z = -350;
export const RIVER_HALF = 55;
/*
 * The Nile, from east to west. It winds as it does in the bend of Qena, but at a fifth of its true width (500 to 750 m
 * there, 110 to 210 here), so that both banks are in one view. It is 110 m wide, straight and at z -350 where
 * the landing (x -110), the railway bridge (-455) and the barrage (468) stand; between them it swings out in bays and
 * round a farmed island. Its bed does not change with the years: what does (bars, reeds, weed, flood water) is in
 * water.ts.
 */
const held = (x: number): [number, number, number][] => [26, 0, -26].map((d) => [x + d, RIVER_Z, RIVER_HALF]);
/** The island of fields in the river (gezira): its middle, length and width. */
export const ISLAND = { x: 205, z: -440, l: 230, w: 52 };
/** The bars of sand: x, z, length, width. */
export const BARS: [number, number, number, number][] = [[-288, -412, 120, 18], [-14, -420, 60, 12], [-700, -312, 104, 17], [58, -447, 62, 12]];
export const RIVER: WindingRiver = {
  broad: true,
  path: [
    [1560, -40, 62], [1250, -150, 60], [1060, -190, 60], [900, -310, 62], [780, -400, 60], [700, -425, 55], [600, -408, 60], ...held(468), [380, -363, 76], [290, -394, 106], [200, -412, 107], [90, -410, 90], [30, -394, 77], [-40, -365, 60],
    ...held(-110), [-180, -361, 64], [-250, -370, 80], [-335, -366, 82], [-400, -355, 65], ...held(-455), [-560, -335, 60], [-680, -270, 75], [-800, -240, 80], [-940, -300, 70], [-1060, -460, 65], [-1120, -700, 60], [-1150, -1000, 60],
  ],
  islands: [{ at: [ISLAND.x, ISLAND.z], length: ISLAND.l, width: ISLAND.w, kind: 'eyot' }, ...BARS.map(([x, z, l, w]) => ({ at: [x, z] as [number, number], length: l, width: w, kind: 'bar' as const }))],
  banks: { slip: 1.1, mud: 1.6, bar: mix(P.floodSilt, P.desertSand, 0.62), earth: mix(P.floodSilt, P.nileMud, 0.4), bed: P.floodSilt, mudTone: mix(P.floodSilt, P.nileMud, 0.3), deep: P.nileWater, shallow: mix(P.nileWater, P.nileFlood, 0.3) },
};
export const field = riverField(RIVER);
/** The water's edge on both sides and the middle of the stream, abreast of every metre of x. */
const SHORE = (() => {
  const [x0, n] = [-1000, 2500];
  const [south, north, mid] = [new Float32Array(n), new Float32Array(n), new Float32Array(n)];
  const c = field.courses[0];
  for (let i = 0; i < n; i++) {
    const x = x0 + i;
    let k = 0;
    for (let j = 0; j < c.n; j++) if (Math.abs(c.x[j] - x) < Math.abs(c.x[k] - x)) k = j;
    let [a, b] = [c.z[k] + c.half[k] * 0.7, c.z[k] - c.half[k] * 0.7];
    while (field.edge(x, a) < 0) a += 0.5;
    while (field.edge(x, b) < 0) b -= 0.5;
    [south[i], north[i], mid[i]] = [a, b, c.z[k]];
  }
  return { x0, n, south, north, mid };
})();
const abreast = (l: Float32Array, x: number): number => {
  const u = Math.min(SHORE.n - 1.001, Math.max(0, x - SHORE.x0));
  const i = Math.floor(u);
  return l[i] + (l[i + 1] - l[i]) * (u - i);
};
/** The z of the water's edge at the town's side, and at the far side; and of the middle of the stream. */
export const shoreS = (x: number): number => abreast(SHORE.south, x);
export const shoreN = (x: number): number => abreast(SHORE.north, x);
export const riverZ = (x: number): number => abreast(SHORE.mid, x);
/** How far a point is from the water: negative in it. */
export const wet = (x: number, z: number): number => (z > -40 ? 60 : field.edge(x, z));

/** How far out along x the long things (roads, canal, railway) are drawn. */
export const FAR = 900;

export interface Rect {
  x0: number;
  x1: number;
  z0: number;
  z1: number;
}

export const X = { temple: -110, main: 50, avenue: 262, second: 365, barrage: 466.15, bridge: -455, harbour: -64, dike: -232, west: -157, alley: 111, alley2: 146.5, copt: -10, foot: 208 };
export const Z = { back: -200, canal: -180, canalRoad: -165, spur: -119, gate: -89, gov: -66, row: -43.3, mid: -3.6, bazaar: 42.2, templeLane: 69, wallLane: 80.7, southWall: 83, railStreet: 100, rail: 126.7, rail2: 130.9, edge: 143, track: 176, westRoad: -30, eastRoad: -50, new: -120 };
/*
 * The canal. Until 1930 it is the feeder of the flood basins: a winding ditch that carries water from the river above the
 * town from August to November and is low and muddy in the rest of the year. The barrage of 1930 makes it a trunk canal, straight, twice
 * as wide and full in every month. Both lie in one strip of ground (z -188 to -172).
 */
export const CANAL_HALF = 2.5;
export const TRUNK_HALF = 6.2;
/** The line of the old feeder (it has the trunk canal's own line where the temple's way and the main street cross). */
export const feederZ = (x: number): number => -180 + 3.3 * Math.sin(x / 50 + 2.2);
/** Where the canal leaves the river above the town and where its tail runs back into it. */
export const CANAL_ENDS = [-664, 992];
/** The branch that waters the western fields: south along the dike at x -243, then west along z -100. */
export const BRANCH = { x: -243, z: -100, z0: -158, west: -660, half: 2.2 };
export const BASIN: Rect = { x0: -96, x1: -44, z0: -156, z1: -122 };

/** The lines of the town walls: one north side, and two or three places for each of the others. */
export const WALL = { north: Z.gate, west: -67, westRoman: -160, east: 95.5, eastRoman: 187.5, south: 44.5, southRoman: Z.southWall };

// ------------------------------------------------------------------ the lines that follow the river

type P2 = [number, number];
/** A smooth line through points, a point about every `step` metres. */
export function bend(pts: P2[], step = 12): P2[] {
  const out: P2[] = [pts[0]];
  for (let i = 0; i + 1 < pts.length; i++) {
    const [p, q, t, u] = [pts[Math.max(0, i - 1)], pts[i], pts[i + 1], pts[Math.min(pts.length - 1, i + 2)]];
    const n = Math.max(1, Math.round(Math.hypot(t[0] - q[0], t[1] - q[1]) / step));
    for (let k = 1; k <= n; k++) {
      const v = k / n;
      out.push([0, 1].map((c) => Math.round(50 * (2 * q[c] + (t[c] - p[c]) * v + (2 * p[c] - 5 * q[c] + 4 * t[c] - u[c]) * v * v + (3 * q[c] - p[c] - 3 * t[c] + u[c]) * v * v * v)) / 100) as P2);
    }
  }
  return out;
}
/** z at x on a line that runs on along x. */
export const alongX = (l: P2[], x: number): number => {
  let i = 0;
  while (i < l.length - 2 && l[i + 1][0] < x) i++;
  const [[ax, az], [bx, bz]] = [l[i], l[i + 1]];
  return az + (bz - az) * Math.min(1, Math.max(0, (x - ax) / (bx - ax)));
};
/**
 * The river road of 1896, which keeps its distance from the bank and so bends with it. It is a plain road with trees until it is
 * made a promenade in 1956, as the capital's was in 1955 and 1956 (the year here is a typical choice).
 */
export const CORNICHE: P2[] = bend([[-264, -247], [-200, -256], [-150, -255], [-110, -254], [-70, -256], [-30, -260.5], [30, -272], [86, -277], [150, -272], [210, -262], [262, -250], [300, -239.5], [345, -233.5], [390, -237], [430, -247], [466.15, -254]], 9);
export const cornicheZ = (x: number): number => alongX(CORNICHE, x);
/** The path along the bank before it, four metres farther from the water, and its way on past both ends of the town. */
const BANK: P2[] = [...bend([[-584, -206], [-540, -232], [-490, -248], [-420, -250], [-340, -248], [-280, -248]], 14), ...CORNICHE.filter(([x]) => x > -262 && x < 462).map(([x, z]): P2 => [x, Math.round((z + 4) * 100) / 100]), ...bend([[480, -250], [540, -262], [600, -296], [660, -322], [720, -322], [780, -288], [850, -232], [900, -200]], 14)];
export const bankLine = (x0: number, x1: number): P2[] => [[x0, bankZ(x0)], ...BANK.filter(([x]) => x > x0 + 3 && x < x1 - 3), [x1, bankZ(x1)]];
export const bankZ = (x: number): number => alongX(BANK, x);
/** The track of the far bank. */
const FAR_LINE: P2[] = bend([[-900, -392], [-760, -350], [-640, -396], [-560, -415], [-474, -424], [-436, -432], [-380, -455], [-300, -467], [-220, -462], [-160, -446], [-111.7, -431], [-60, -440], [-10, -470], [30, -500], [100, -524], [180, -537], [260, -530], [340, -507], [400, -478], [440, -450], [480, -436], [540, -462], [620, -492], [700, -499], [780, -484], [840, -450], [900, -406], [980, -344]], 16);
export const farLine = (x0: number, x1: number): P2[] => [[x0, farZ(x0)], ...FAR_LINE.filter(([x]) => x > x0 + 3 && x < x1 - 3), [x1, farZ(x1)]];
export const farZ = (x: number): number => alongX(FAR_LINE, x);
/** A place beside one of these lines: abreast of x, `off` metres to the south (+) or north of it, and the turn of a front that faces the line. */
export const beside = (line: (x: number) => number, x: number, off: number): { x: number; z: number; rotY: number } => {
  const t = Math.atan2(line(x + 6) - line(x - 6), 12);
  const r2 = (v: number) => Math.round(v * 100) / 100;
  return { x: r2(x - Math.sin(t) * off), z: r2(line(x) + Math.cos(t) * off), rotY: Math.round(((off > 0 ? Math.PI : 0) - t) * 1000) / 1000 };
};

// ------------------------------------------------------------------ the lie of the land

/** The mound's level top, and the terrace's. */
export const MOUND = 3;
export const TERRACE = 3;
export const TOP: Rect = { x0: -168, x1: 192, z0: -105, z1: 85 };
export const SPUR: Rect = { x0: -10, x1: 190, z0: -150, z1: -80 };

/*
 * The outline of the mound's top: [x, z, how wide the slope is below it]. It is the outline of a natural rise of
 * sand that the river has gnawed at, with lobes in the north-west, the south-west, the south-east and
 * under the later citadel, and bays by the harbour basin and in the north of the spur. It passes outside
 * everything that stands on the level top (the Romans' wall at x -160 and 187.5, z 83; the citadel and the law school on
 * the spur) and its foot stays inside what stands on the plain (the canal road, the lane at x 208, Railway Street at z 100).
 */
const RIM: [number, number, number][] = [
  [-164, -32, 14], [-166, -58, 15], [-173, -80, 21], [-177, -96, 24], [-165, -110, 15], [-143, -108, 12], [-123, -106, 14], [-106, -107, 11], [-86, -103, 9], [-69, -96, 12], [-42, -94.5, 19], [-21, -99, 15], [-9, -111, 12],
  [-9, -128, 13], [-4, -144, 12], [14, -150, 10], [37, -148, 11], [55, -141, 17], [84, -147, 13], [108, -142, 17], [128, -149, 11], [150, -155, 8], [172, -151, 11], [189, -140, 12], [197, -121, 9],
  [195, -100, 10], [191.5, -78, 13], [192, -50, 11], [191.5, -18, 13], [192, 20, 11], [193.5, 42, 14], [200, 60, 15], [203, 75, 11], [194, 87, 10],
  [152, 86, 10], [110, 87.5, 9], [70, 85.6, 11], [30, 87.2, 9.5], [-20, 85.6, 11.5], [-70, 88, 9], [-120, 87, 10.5], [-160, 88, 11], [-176, 80, 15], [-184, 62, 17], [-178, 42, 20], [-167, 20, 15], [-164, -6, 13],
];
/** The rim as a smooth closed line, and round it a grid of distances (negative inside) and widths, worked out once. */
const G = { x0: -270, z0: -230, step: 2, nx: 281, nz: 201 };
const RIM_FIELD = (() => {
  const line: [number, number, number][] = [];
  const n = RIM.length;
  for (let i = 0; i < n; i++) {
    const [p, q, r, s] = [RIM[(i + n - 1) % n], RIM[i], RIM[(i + 1) % n], RIM[(i + 2) % n]];
    for (let k = 0; k < 6; k++) {
      const t = k / 6;
      line.push([0, 1, 2].map((c) => 0.5 * (2 * q[c] + (r[c] - p[c]) * t + (2 * p[c] - 5 * q[c] + 4 * r[c] - s[c]) * t * t + (3 * q[c] - p[c] - 3 * r[c] + s[c]) * t * t * t)) as [number, number, number]);
    }
  }
  const dist = new Float32Array(G.nx * G.nz);
  const wide = new Float32Array(G.nx * G.nz);
  for (let j = 0; j < G.nz; j++)
    for (let i = 0; i < G.nx; i++) {
      const [x, z] = [G.x0 + i * G.step, G.z0 + j * G.step];
      let [best, w, inside] = [Infinity, 12, false];
      for (let k = 0; k < line.length; k++) {
        const [ax, az, aw] = line[k];
        const [bx, bz, bw] = line[(k + 1) % line.length];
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
/** Metres outside the rim of the mound's top (negative inside), and how wide the slope is there. */
function rim(x: number, z: number): [number, number] {
  const [u, v] = [(x - G.x0) / G.step, (z - G.z0) / G.step];
  const [i, j] = [Math.floor(u), Math.floor(v)];
  if (i < 0 || j < 0 || i >= G.nx - 1 || j >= G.nz - 1) return [999, 12];
  const [s, t, k] = [u - i, v - j, j * G.nx + i];
  const at = (a: Float32Array) => (a[k] * (1 - s) + a[k + 1] * s) * (1 - t) + (a[k + G.nx] * (1 - s) + a[k + G.nx + 1] * s) * t;
  return [at(RIM_FIELD.dist), at(RIM_FIELD.wide)];
}
/** 1 on top of the mound, 0 on the plain. */
export function mound(x: number, z: number): number {
  const [d, w] = rim(x, z);
  return 1 - smoothstep(0, w, d);
}
/** The lobes outside all that is ever built are not level: their backs are rounded, and swell a little. */
function lobes(x: number, z: number): number {
  const out = Math.min(Math.max(-163 - x, x - 191, -104 - z, z - 86), Math.max(-6 - x, x - 188, -150 - z, z + 80));
  if (out <= 0) return 0;
  return smoothstep(0, 12, out) * (0.3 * Math.sin(x / 9 + 1) * Math.sin(z / 11) - 0.35);
}

/** Where the black land ends and the red begins, south of the town and on the far bank. */
export const desertEdge = (x: number): number =>
  148 + 4.5 * Math.sin(x / 67 + 0.6) + 3 * Math.sin(x / 27) + 16 * Math.sin((x + 470) / 74) * smoothstep(-470, -560, x) + 15 * Math.sin((x - 500) / 66) * smoothstep(500, 570, x);
// (it keeps back from the water where the river bulges, and goes off north with it in the west)
export const farEdge = (x: number): number =>
  -548 - 92 * smoothstep(-330, -20, x) * (1 - 0.35 * smoothstep(330, 620, x)) - 700 * smoothstep(-700, -1150, x) + 13 * Math.sin(x / 83) + 7 * Math.sin(x / 34 + 2);

export function fertile(x: number, z: number): number {
  const south = 1 - smoothstep(-5, 5, z - desertEdge(x));
  const north = smoothstep(-5, 5, z - farEdge(x));
  // the mound is sand, and later crumbled brick: nothing grows on it, and here and there it spills out over the black land
  const [d] = rim(x, z);
  const spill = d > 60 ? 0 : 1 - smoothstep(-3, 4, d - 13 - 8 * Math.sin(x / 23 + 0.8) * Math.sin(z / 19 + 2) - 4 * Math.sin(x / 9.5 + z / 13));
  return Math.min(south, north) * (1 - spill);
}

/** The two buildings that are cut in the cliff: [x, the line of the rock's face, half the width kept free]. */
export const ROCK_TOMB = { x: -60, z: 326 };
export const WELL_SHRINE = { x: 575, z: 330 };

/**
 * The tombs of lesser men either side of the great one: x, half the width of the forecourt, how high its floor lies
 * over the foot of the cliff, the pillars of its porch (0: a plain doorway) and the year it was cut. Each forecourt is
 * a pocket in the relief; town/tombs.ts draws the walls of the cut and closes the rock over it.
 */
export const TOMBS: { x: number; half: number; floor: number; pillars: number; year: number }[] = [
  { x: -112, half: 2.6, floor: 1.4, pillars: 0, year: -2150 },
  { x: -133, half: 4.6, floor: 2.4, pillars: 2, year: -2150 },
  { x: -14, half: 2.8, floor: 1.8, pillars: 0, year: -2150 },
  { x: -91, half: 5.8, floor: 2.2, pillars: 4, year: -1900 },
  { x: -32, half: 4.4, floor: 2.6, pillars: 2, year: -1900 },
  { x: 5, half: 2.6, floor: 1.2, pillars: 0, year: -1900 },
  { x: 27, half: 5.8, floor: 2.4, pillars: 4, year: -1900 },
  { x: -156, half: 2.8, floor: 1.6, pillars: 0, year: -1900 },
];
/** How far in from the foot of the cliff a tomb's front stands, and how deep its porch is. */
export const TOMB_FACE = 5.3;
export const TOMB_PORCH = 2.5;
/** The size of the cells in which the cliff is drawn (ground.ts): a pocket is one cell wider than what stands in it. */
export const CLIFF_STEP = 4;

/** The old quarry in the foot of the cliff: its middle, and half its length. */
export const QUARRY = { x: 188, half: 19 };
/** Where the face is cut straight, and so runs straight and smooth in the relief too. */
const STRAIGHT = [...TOMBS, QUARRY];

/** The foot of the cliff on the south side. */
export function cliffFoot(x: number): number {
  let z = wildFoot(x);
  for (const t of STRAIGHT) {
    const w = 1 - smoothstep(t.half + 1, t.half + 7, Math.abs(x - t.x));
    if (w > 0) z = z * (1 - w) + wildFoot(t.x) * w;
  }
  return z;
}
function wildFoot(x: number): number {
  let z = 334 + 9 * Math.sin(x / 61 + 1) + 5 * Math.sin(x / 23);
  // a dry valley in the west, and the wide mouth of the one in the south-east, by which the desert road leaves
  z += 95 * Math.exp(-(((x + 345) / 26) ** 2));
  z += 34 * smoothstep(290, 345, x) * (1 - smoothstep(500, 548, x));
  // straight where a building's own rock is let into the face
  const t = 1 - smoothstep(20, 48, Math.abs(x - ROCK_TOMB.x));
  z = z * (1 - t) + (ROCK_TOMB.z + 5) * t;
  const w = 1 - smoothstep(22, 50, Math.abs(x - WELL_SHRINE.x));
  return z * (1 - w) + (WELL_SHRINE.z + 6) * w;
}
/** Height above the foot, `d` metres in from it: a slope of fallen rock, the face, a ledge, the upper face, the plateau. */
const FACE: [number, number][] = [[0, 0], [5, 6], [9, 21], [17, 25], [23, 43], [40, 47], [120, 54], [900, 60]];
function face(d: number): number {
  for (let i = 1; i < FACE.length; i++) {
    const [a, p] = FACE[i - 1];
    const [b, q] = FACE[i];
    if (d <= b) return p + ((q - p) * (d - a)) / (b - a);
  }
  return FACE[FACE.length - 1][1];
}
export function cliff(x: number, z: number, pockets = true): number {
  // (the ground stays level under the two rock models, whose own backs hide the hollow)
  if (z > 0 && Math.abs(x - ROCK_TOMB.x) < 11.5 && z < ROCK_TOMB.z + 15.5) return 0;
  if (z > 0 && Math.abs(x - WELL_SHRINE.x) < 13.5 && z < WELL_SHRINE.z + 14.5) return 0;
  if (pockets && z > 300 && x > -170 && x < 40)
    for (const t of TOMBS) {
      const e = z - cliffFoot(t.x);
      if (Math.abs(x - t.x) < t.half + CLIFF_STEP && e > -1 && e < TOMB_FACE + TOMB_PORCH + CLIFF_STEP) return Math.min(cliff(x, z, false), t.floor);
    }
  const near = 1 - smoothstep(16, 40, Math.min(Math.abs(x - ROCK_TOMB.x), Math.abs(x - WELL_SHRINE.x)));
  // (the face is smooth about a tomb, so that the rock drawn over its pocket meets the rest)
  const cut = z > 300 && x > -180 && x < 225 ? STRAIGHT.reduce((m, t) => Math.max(m, 1 - smoothstep(t.half + 8.5, t.half + 14, Math.abs(x - t.x))), 0) : 0;
  const calm = Math.max(near, cut * (1 - smoothstep(15, 23, z - cliffFoot(x))));
  const d = z - cliffFoot(x) + (1 - calm) * (2.6 * Math.sin(x / 7.3) + 1.8 * Math.sin(x / 3.1 + z / 9));
  let h = d > 0 ? face(d) * (0.86 + 0.14 * Math.sin(x / 47)) : 0;
  // the hill on the north side of the desert road's valley
  const e = Math.min(x - 990 - 10 * Math.sin(z / 19), 1130 + 9 * Math.sin(z / 15) - x, z - 192, 270 + 6 * Math.sin(x / 21) - z);
  if (e > 0) h = Math.max(h, 0.72 * face(e * 1.15));
  // the hills behind the far bank, with a gap where the track to the western desert, and since 2021 the axis, goes out
  const gap = smoothstep(26, 90, Math.abs(x - 712 - 0.1 * Math.max(0, -620 - z)));
  const n = farEdge(x) - 120 + 22 * Math.sin(x / 95 + 1) - z;
  if (n > 0) h = Math.max(h, 0.5 * face(n * 0.5) * gap * smoothstep(60, 190, field.edge(x, z)));
  return h;
}

export function relief(x: number, z: number): number {
  const m = mound(x, z);
  let h = m > 0 ? m * (MOUND + lobes(x, z)) : 0;
  if (z > 140) h = Math.max(h, TERRACE * smoothstep(150, 170, z + 2 * Math.sin(x / 41)));
  const f = farEdge(x);
  if (z < f) h = 2.4 * smoothstep(8, 34, f - z);
  return h + (z > 185 || z < -640 ? cliff(x, z) : 0);
}
/** The ground as it lies, with the river's bed and banks cut into it (as the engine does it). */
export function ground(x: number, z: number): number {
  const h = relief(x, z);
  return z > -40 ? h : field.carve(x, z, h);
}
