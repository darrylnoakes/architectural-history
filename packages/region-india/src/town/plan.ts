import { P, mix, riverField, smoothstep, type WindingRiver } from '@ah/kit';

/*
 * The frame of the town plan, shared by the ground, the water, the roads, the scenery and the plots.
 * World axes: +x east, +z south, metres. The plain is level at y = 0 and all water stands at -1.2.
 *
 *        first town          fort     second town      branch  civil lines, cantonment     expressway
 *  x -455 .............. -195 | -130 | -105 .... 22 ........ 204 | 215 | 250 .......... 588 | 660
 *
 *  z -722         the northern village lane with its farms; the Agra Canal of 1874 before it, on its own bank
 *  z -604         the by-pass of 1958, later the national highway
 *  z -480         the railway of 1875; the junction at x 112, the gin mill at x -60
 *  z -443 / -420  the station road; the mill and colony road
 *  z -330         the imperial road (the old northern road)
 *  z -318..-256   outside the first town's rampart: the stupa, the temple quarter and its kund
 *  z -235         the rampart, a crescent open to the river, with its gate at x -305
 *  z -305         the gate at the head of the bazaar street (x 22)
 *  z -262 -214 -166 -118 -70   the lanes of the second town, 48 m apart, bending together
 *  z -200         the Mall of the civil lines
 *  z -48          the lane behind the ghats
 *  z 0            the river before the town, 48 m wide: old landing at x -305, bridge of boats at x 22, iron
 *                 bridge at x 215, road bridge at x 382, expressway bridge at x 660. It comes down from the
 *                 north-west round one bend and leaves to the north-east round another
 *  z 26 .. 130    the bed of sand, under water only in the rains, with side channels and pools
 *  z 170          the villages of the south bank
 *  z 330          the expressway of 2012
 */

export const S = 0;
export const N = Math.PI;
export const E = Math.PI / 2;
export const W = -Math.PI / 2;

export const WATER = -1.2;
/**
 * The Yamuna at low water, as it is for eight months of the year. It is straight and 48 m wide past
 * everything that was placed to the metre: the fort, the ghats and the five crossings.
 */
export const river: WindingRiver = {
  grain: 1.35,
  path: [
    [-900, -150, 30], [-780, -104, 32], [-640, -24, 36], [-510, 38, 30], [-410, 24, 26], [-340, 0, 24], [-280, 0, 24], [-216, 4, 27], [-160, 0, 24],
    [-20, 0, 24], [60, 0, 24], [215, 0, 24], [382, 0, 24], [450, 28, 29], [525, 44, 36], [596, 22, 28], [640, 0, 24], [680, 0, 24], [760, -46, 31], [900, -130, 34],
  ],
  streams: [
    { path: [[-288, 14, 5], [-264, 44, 8], [-240, 60, 5], [-206, 86, 10], [-168, 82, 5.5], [-126, 95, 8.5], [-90, 76, 4.5], [-54, 60, 7.5], [-16, 16, 5]], depth: 1 },
    { path: [[400, 18, 5], [420, 56, 8], [450, 84, 5], [494, 108, 9], [536, 104, 5], [584, 92, 8], [612, 56, 5], [636, 14, 5]], depth: 1 },
    { path: [[66, 84, 5], [92, 78, 8], [116, 82, 4]], still: true, depth: 0.8 },
    { path: [[268, 100, 4], [292, 94, 8], [322, 97, 6], [338, 104, 3]], still: true, depth: 0.8 },
    { path: [[484, 236, 4], [520, 262, 9], [566, 262, 10], [596, 238, 7], [606, 214, 4]], still: true, depth: 1.2 },
    { path: [[-204, 82, 3], [-184, 62, 4], [-152, 52, 2.6], [-116, 56, 4], [-88, 74, 3]], depth: 0.7 },
    { path: [[448, 82, 3], [470, 66, 3.6], [520, 74, 2.6], [560, 72, 4], [588, 88, 3]], depth: 0.7 },
  ],
  islands: [
    { at: [-590, 12], length: 96, width: 17, kind: 'bar' },
    { at: [524, 52], length: 84, width: 18, kind: 'bar' },
    { at: [-216, 12], length: 50, width: 8, kind: 'bar' },
    { at: [-700, -52], length: 54, width: 12, kind: 'bar' },
    { at: [-448, 38], length: 42, width: 9, kind: 'bar' },
    { at: [150, 15], length: 44, width: 7, kind: 'bar' },
    { at: [300, 14], length: 52, width: 7, kind: 'bar' },
    { at: [-96, 15], length: 34, width: 6, kind: 'bar' },
  ],
  banks: { slip: 1.2, mud: 0.8, bar: P.riverSand, earth: mix(P.earth, P.riverSand, 0.25), bed: mix(P.riverSand, P.mud, 0.35), mudTone: mix(P.riverSand, P.mud, 0.45), deep: mix(P.water, P.algaeGreen, 0.18), shallow: mix(mix(P.water, P.algaeGreen, 0.2), P.white, 0.12) },
};
export const field = riverField(river);

export const FAR = 780;
export type P2 = [number, number];

export interface Rect {
  x0: number;
  x1: number;
  z0: number;
  z1: number;
}
export const rect = (x0: number, x1: number, z0: number, z1: number): Rect => ({ x0, x1, z0, z1 });

export const X = { landing: -305, fortLane: -105, temple: -33, bazaar: 22, sarai: 54, bank: 204, rail: 215, civil: 250, bridge: 382, canton: 514, express: 660, colony: -160, tankLane: -362 };
export const Z = { highway: -330, mall: -200, civil: -112, river: -47.9, station: -443, mill: -420, estate: -505, bypass: -604, canalLane: -722, south: 170, express: 330 };

/** The five lanes of the second town, north to south, and how each bends: the same for all, so that they keep their distance. */
export const LANES = [-262, -214, -166, -118, -70];
export const BENDS: [number, number][] = [[22, 0], [76, -4], [132, 2], [204, -2]];

/** The toll station of the expressway. */
export const TOLL = -190;

/** The middle of the Agra Canal. */
export const CANAL: [number, number][] = [[-860, -631], [-420, -646], [-60, -655], [300, -659], [480, -692], [640, -724], [900, -775]];
/** The z of a line of points (x rising) abreast of x. */
export const abreast = (pts: readonly (readonly [number, number])[], x: number): number => {
  let i = 0;
  while (i + 2 < pts.length && x > pts[i + 1][0]) i++;
  const [[ax, az], [bx, bz]] = [pts[i], pts[i + 1]];
  return az + ((bz - az) * (x - ax)) / (bx - ax);
};

/** The two tracks through the junction (from 1904), and the single track of 1875 that the second of them keeps to. */
export const STATION = { x: 112, z: -470 };
export const TRACK = { first: STATION.z - 10.4, near: STATION.z - 6, far: STATION.z - 10.7 };

/** The line of the rampart (the middle of the gate plot's frame): from the river round to the river. */
export const RAMPART: [number, number][] = [[-455, -31], [-455, -170], [-405, -235], [-245, -235], [-195, -185], [-195, -31]];
export const GATE = { x: X.landing, z: -235 };

/** How far a point lies inside the rampart (negative outside). */
export function insideRampart(x: number, z: number): number {
  let d = Infinity;
  for (let i = 0; i + 1 < RAMPART.length; i++) {
    const [ax, az] = RAMPART[i];
    const [bx, bz] = RAMPART[i + 1];
    const L = Math.hypot(bx - ax, bz - az);
    // (the line runs clockwise seen from above with z southward, so the town is on its right hand)
    d = Math.min(d, (-(bz - az) * (x - ax) + (bx - ax) * (z - az)) / L);
  }
  return d;
}

/** The height of the first town's mound: broad and level inside the rampart. */
export const MOUND = 2.4;

/** Where the sand of the river bed ends on the south, wavering, and drawn back before the yards that stand near it. */
export function sandEdge(x: number): number {
  const w = 9 * Math.sin(x / 61) + 6 * Math.sin(x / 23 + 1) + 2 * Math.sin(x / 7);
  const yards = Math.max(...[[-180, 62], [-400, 46], [90, 50], [460, 52]].map(([c, r]) => 1 - smoothstep(r * 0.6, r + 24, Math.abs(x - c))));
  return 146 + w - 27 * yards - 110 * smoothstep(560, 800, -x) - 70 * smoothstep(660, 860, x);
}
/** How much of the ground at a point is the bare sand of the river bed, 0..1. */
export function sandy(x: number, z: number): number {
  if (z < -160 || z > 190) return 0;
  const q = field.at(x, z);
  if (q.course === 0 && q.side < 0 && q.e > 0) return 0;
  const e = sandEdge(x);
  return 1 - smoothstep(e - 9, e + 7, z + 3 * Math.sin(x / 9 + z / 6));
}

/** The high bank in the west, where nobody has built: three or four metres of old silt, cut into by the rains. */
function bluff(x: number, z: number): number {
  if (x > -552 || z < -262 || z > 60) return 0;
  const k = smoothstep(-552, -592, x) * smoothstep(-262, -214, z);
  let h = 4.3 + 0.6 * Math.sin(x / 31) * Math.sin(z / 27);
  // the ravines: narrow at the head, wide and level-floored at the river
  for (const [gx, head, lean] of [[-604, -150, 0.25], [-652, -196, 0.42], [-706, -172, 0.2], [-752, -214, 0.5], [-812, -230, 0.3]]) {
    if (z < head - 14) continue;
    const t = smoothstep(head - 14, head + 70, z);
    const mid = gx + (z + 90) * lean + 7 * Math.sin(z / 13 + gx);
    h *= 1 - 0.96 * t * (1 - smoothstep(2 + t * 5, 8 + t * 9, Math.abs(x - mid)));
  }
  return h * k;
}

/** Ground that nobody ploughs: the sand of the river bed, and the cut-up edge of the high bank in the west. 0..1. */
export function wild(x: number, z: number): number {
  const s = sandy(x, z);
  if (x > -545 || z > 40) return s;
  return Math.max(s, smoothstep(-548, -580, x) * smoothstep(-232, -196, z) * 0.9);
}

/** The lie of the land, without the river's own banks. */
export function relief(x: number, z: number): number {
  const q = field.at(x, z);
  if (q.course === 0 && q.side < 0) {
    if (x < -552) return bluff(x, z);
    if (z < -240 || x < -460 || x > -190) return 0;
    return MOUND * smoothstep(14, 30, insideRampart(x, z));
  }
  if (z < -160 || z > 190) return 0;
  const s = sandy(x, z);
  if (s === 0) return 0;
  // the bed lies lower than the fields, with low dunes along its far side
  const dune = Math.max(0, Math.sin(x / 19 + 1.3 * Math.sin(z / 17)) * Math.cos(z / 13 - x / 47)) * smoothstep(70, 105, z);
  return s * (0.75 * dune - 0.45);
}
field.on(relief);
/** The ground as it lies, river bed and banks and all, as the engine makes it. */
export const ground = (x: number, z: number): number => field.carve(x, z, relief(x, z));
/** Metres from the nearest water, negative in it. */
export const shore = (x: number, z: number): number => field.edge(x, z);
