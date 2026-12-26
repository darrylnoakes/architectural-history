import { smoothstep } from '@ah/kit';

/*
 * The frame of the town plan, shared by the ground, the water, the roads, the scenery and the plots.
 * World axes: +x east, +z south, metres. The plain is level at y = 0 and all water stands at -1.2.
 *
 *        first town          fort     second town      branch  civil lines, cantonment     expressway
 *  x -455 .............. -195 | -130 | -105 .... 22 ........ 204 | 215 | 250 .......... 588 | 660
 *
 *  z -631         the Agra Canal of 1874; farms with their backs to it along the lane at z -589
 *  z -480         the railway of 1875; the junction at x 112, the gin mill at x -60
 *  z -443 / -420  the station road; the mill and colony road
 *  z -330         the imperial road (the old northern road, later the national highway)
 *  z -318..-256   outside the first town's rampart: the stupa, the temple quarter and its kund
 *  z -235         the rampart, a crescent open to the river, with its gate at x -305
 *  z -305         the gate at the head of the bazaar street (x 22)
 *  z -262 -214 -166 -118 -70   the lanes of the second town, 48 m apart, bending together
 *  z -200         the Mall of the civil lines
 *  z -48          the lane behind the ghats
 *  z 0            the river, 48 m wide: old landing at x -305, bridge of boats at x 22, iron bridge at
 *                 x 215, road bridge at x 382, expressway bridge at x 660
 *  z 27 .. 110    the flood bank: half a metre lower than the north bank, sand and melon beds
 *  z 170          the villages of the south bank
 *  z 330          the expressway of 2012
 */

export const S = 0;
export const N = Math.PI;
export const E = Math.PI / 2;
export const W = -Math.PI / 2;

export const WATER = -1.2;
export const RIVER_HALF = 24;
/** The centre line is straight from end to end: every ghat, fort and bridge relies on it. */
export const riverZ = (): number => 0;

export const FAR = 780;

export interface Rect {
  x0: number;
  x1: number;
  z0: number;
  z1: number;
}
export const rect = (x0: number, x1: number, z0: number, z1: number): Rect => ({ x0, x1, z0, z1 });

export const X = { landing: -305, fortLane: -105, temple: -33, bazaar: 22, sarai: 54, bank: 204, rail: 215, civil: 250, bridge: 382, canton: 514, express: 660, colony: -160, tankLane: -362 };
export const Z = { highway: -330, mall: -200, civil: -112, river: -47.9, station: -443, mill: -420, estate: -505, canalLane: -589.2, canal: -630.8, south: 170, express: 330 };

/** The five lanes of the second town, north to south, and how each bends: the same for all, so that they keep their distance. */
export const LANES = [-262, -214, -166, -118, -70];
export const BENDS: [number, number][] = [[22, 0], [76, -4], [132, 2], [204, -2]];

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

export function relief(x: number, z: number): number {
  if (z > 0) return -0.5 * smoothstep(40, 58, z) * (1 - smoothstep(100, 150, z));
  if (z < -240 || x < -460 || x > -190) return 0;
  return MOUND * smoothstep(14, 30, insideRampart(x, z));
}
/** The ground as it lies, with the river's bank taken off (as the engine does it). */
export function ground(x: number, z: number): number {
  const d = Math.abs(z);
  return relief(x, z) * smoothstep(RIVER_HALF + 2, RIVER_HALF + 30, d) - 2.4 * (1 - smoothstep(RIVER_HALF - 1.8, RIVER_HALF + 2.5, d));
}
