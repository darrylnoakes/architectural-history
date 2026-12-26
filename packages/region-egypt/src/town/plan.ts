import { smoothstep } from '@ah/kit';

/*
 * The frame of the town plan, shared by the ground, the water, the roads, the scenery and the plots.
 * World axes: +x east, +z SOUTH, metres. The plain is level at y = 0 and all water stands at -1.2.
 *
 *  z -665        the desert hills of the far bank
 *  z -545        the far bank's own desert edge; its village on the path up from the ferry (x -112)
 *  z -405..-295  the Nile, flowing from east to west (toward -x)
 *  z -293..-259  the bank: from west to east the railway bridge (x -455), the sugar factory (-335), the pump
 *                house (-205), the nilometer (-140), the town landing (-110), the waterworks (0), the
 *                river market, the consul's house (130), a hotel of domes (345), the barrage (468)
 *  z -254        the corniche of 1898 (a bank path before it, at -250); hotels, palace, museum on its south side
 *  z -180        the trunk canal of the basins, along the whole plain, and the canal road at -165
 *  z -156..-122  the old harbour basin (x -96..-44) and its canal to the river (x -64): silted about AD 880
 *  z -150..-105  the mound's northern spur (x -10..190): the medieval port quarter
 *  z -105..85    the mound (x -168..192), level on top at y 3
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
/** Straight past the town (the landing, the bridge and the barrage rely on it), bending north at both ends of the map. */
export const riverZ = (x: number): number => RIVER_Z - 0.00035 * Math.max(0, Math.abs(x) - 490) ** 2;

/** How far out along x the long things (roads, canal, railway) are drawn. */
export const FAR = 900;

export interface Rect {
  x0: number;
  x1: number;
  z0: number;
  z1: number;
}

export const X = { temple: -110, main: 50, avenue: 262, second: 365, barrage: 466.15, bridge: -455, harbour: -64, dike: -232, west: -157, alley: 111, alley2: 146.5, copt: -10, foot: 208 };
export const Z = { bank: -250, corniche: -254, back: -190, canal: -180, canalRoad: -165, spur: -119, gate: -89, gov: -66, row: -43.3, mid: -3.6, bazaar: 42.2, templeLane: 69, wallLane: 80.7, southWall: 83, railStreet: 100, rail: 126.7, rail2: 130.9, edge: 143, track: 176, westRoad: -30, eastRoad: -50, new: -120 };
export const CANAL_HALF = 3.1;
export const BASIN: Rect = { x0: -96, x1: -44, z0: -156, z1: -122 };

/** The lines of the town walls: one north side, and two or three places for each of the others. */
export const WALL = { north: Z.gate, west: -67, westRoman: -160, east: 95.5, eastRoman: 187.5, south: 44.5, southRoman: Z.southWall };

// ------------------------------------------------------------------ the lie of the land

/** The mound's level top, and the terrace's. */
export const MOUND = 3;
export const TERRACE = 3;
export const TOP: Rect = { x0: -168, x1: 192, z0: -105, z1: 85 };
export const SPUR: Rect = { x0: -10, x1: 190, z0: -150, z1: -80 };

/** Distance outside a rectangle with rounded corners (negative inside). */
function outside(r: Rect, round: number, x: number, z: number): number {
  const dx = Math.max(r.x0 + round - x, x - r.x1 + round);
  const dz = Math.max(r.z0 + round - z, z - r.z1 + round);
  return Math.hypot(Math.max(dx, 0), Math.max(dz, 0)) + Math.min(Math.max(dx, dz), 0) - round;
}
/** 1 on top of the mound, 0 on the plain, with a slope of ten metres that is a little ragged at its foot. */
export function mound(x: number, z: number): number {
  const d = outside(TOP, 18, x, z);
  const s = outside(SPUR, 12, x, z);
  const wide = 9.5 + 0.8 * Math.sin(x / 11) + (z < 70 ? 4 * (0.5 + 0.5 * Math.sin(x / 19 + z / 14)) : 0) * smoothstep(70, 40, z);
  return Math.max(1 - smoothstep(0, wide, d), 1 - smoothstep(0, 11, s));
}

/** Where the black land ends and the red begins, south of the town and on the far bank. */
export const desertEdge = (x: number): number =>
  148 + 4.5 * Math.sin(x / 67 + 0.6) + 3 * Math.sin(x / 27) + 16 * Math.sin((x + 470) / 74) * smoothstep(-470, -560, x) + 15 * Math.sin((x - 500) / 66) * smoothstep(500, 570, x);
export const farEdge = (x: number): number => -545 + 13 * Math.sin(x / 83) + 7 * Math.sin(x / 34 + 2);

export function fertile(x: number, z: number): number {
  const south = 1 - smoothstep(-5, 5, z - desertEdge(x));
  const north = smoothstep(-5, 5, z - farEdge(x));
  // (the mound is a heap of crumbled brick: nothing grows wild on it)
  return Math.min(south, north) * (1 - smoothstep(0.15, 0.6, mound(x, z)));
}

/** The two buildings that are cut in the cliff: [x, the line of the rock's face, half the width kept free]. */
export const ROCK_TOMB = { x: -60, z: 326 };
export const WELL_SHRINE = { x: 575, z: 330 };

/** The foot of the cliff on the south side. */
export function cliffFoot(x: number): number {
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
function cliff(x: number, z: number): number {
  // (the ground stays level under the two rock models, whose own backs hide the hollow)
  if (z > 0 && Math.abs(x - ROCK_TOMB.x) < 11.5 && z < ROCK_TOMB.z + 15.5) return 0;
  if (z > 0 && Math.abs(x - WELL_SHRINE.x) < 13.5 && z < WELL_SHRINE.z + 14.5) return 0;
  const near = 1 - smoothstep(16, 40, Math.min(Math.abs(x - ROCK_TOMB.x), Math.abs(x - WELL_SHRINE.x)));
  const d = z - cliffFoot(x) + (1 - near) * (2.6 * Math.sin(x / 7.3) + 1.8 * Math.sin(x / 3.1 + z / 9));
  let h = d > 0 ? face(d) * (0.86 + 0.14 * Math.sin(x / 47)) : 0;
  // the hill on the north side of the desert road's valley
  const e = Math.min(x - 588 - 10 * Math.sin(z / 19), z - 192, 270 + 6 * Math.sin(x / 21) - z);
  if (e > 0) h = Math.max(h, 0.72 * face(e * 1.15));
  // the hills behind the far bank
  const n = farEdge(x) - 120 + 22 * Math.sin(x / 95 + 1) - z;
  if (n > 0) h = Math.max(h, 0.5 * face(n * 0.5));
  return h;
}

export function relief(x: number, z: number): number {
  let h = MOUND * mound(x, z);
  if (z > 140) h = Math.max(h, TERRACE * smoothstep(150, 170, z + 2 * Math.sin(x / 41)));
  const f = farEdge(x);
  if (z < f) h = 2.4 * smoothstep(8, 34, f - z);
  return h + (z > 185 || z < -640 ? cliff(x, z) : 0);
}
/** The ground as it lies, with the river's bank taken off (as the engine does it). */
export function ground(x: number, z: number): number {
  const d = Math.abs(z - riverZ(x));
  return relief(x, z) * smoothstep(RIVER_HALF + 2, RIVER_HALF + 30, d) - 2.4 * (1 - smoothstep(RIVER_HALF - 1.8, RIVER_HALF + 2.5, d));
}
