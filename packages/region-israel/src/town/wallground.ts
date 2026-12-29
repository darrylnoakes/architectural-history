import { GATE, WALL_LINE, type P2 } from './plan';
import { block, type Block } from './sizes';

/*
 * The ground of the town walls, whole and broken, and when: nothing is planted, tilled or set down on it. The years are
 * those of walls.ts, which draws them. (The gate's own length is the ground of its plot.)
 */
export interface Walled {
  b: Block;
  from: number;
  to: number;
}
/** From, to, and how far the wall reaches from its middle line into the town and out of it, with a step of open ground beside it. */
const AGES: [number, number, number, number][] = [
  [-2900, -1650, 2.8, 2.8], // the first wall, and what is left of it
  [-1650, -1550, 5.2, 13], // the rampart with its slope
  [-1550, -960, 2.8, 2.8], // the wall that stood on it, broken
  [-960, -145, 3.6, 3.4], // the casemate wall, with its eaves, and its stump
  [-145, 420, 3.3, 3.3], // the Hasmoneans' wall, and its stump
  [420, 1200, 2.4, 2.4], // the last of its stones
];
/** The second wall before the gate (920 to 733 BC). */
export const OUTER: P2[][] = [[[GATE.x + 20, 54.1], [GATE.x + 40, 51.5], [GATE.x + 60, 38.4]], [[GATE.x - 60, 38.4], [GATE.x - 40, 51.5], [GATE.x - 20, 54.1]]];

const along = ([ax, az]: P2, [cx, cz]: P2, inn: number, out: number): Block => {
  const [dx, dz, len] = [cx - ax, cz - az, Math.hypot(cx - ax, cz - az)];
  // (the ring runs clockwise as seen from above, so out of the town is on its left)
  const off = (out - inn) / 2;
  return block((ax + cx) / 2 + (dz / len) * off, (az + cz) / 2 - (dx / len) * off, len + 2, inn + out, Math.atan2(-dz, dx));
};
export const WALLED: Walled[] = [
  ...AGES.flatMap(([from, to, inn, out]) => WALL_LINE.filter((w) => !w.gate).map((w): Walled => ({ b: along(w.a, w.c, inn, out), from, to }))),
  ...OUTER.flatMap((l) => l.slice(1).map((c, i): Walled => ({ b: along(l[i], c, 2.2, 2.2), from: -920, to: -733 }))),
];
/** Rounds along the line of the wall, kept clear of the engine's woodland: its trees stand through all ages, and are up to nine metres across. */
export const WALL_ROUNDS: { x: number; z: number; r: number }[] = WALL_LINE.flatMap(({ a, c }) => {
  const n = Math.ceil(Math.hypot(c[0] - a[0], c[1] - a[1]) / 9);
  return Array.from({ length: n }, (_, i) => ({ x: a[0] + ((c[0] - a[0]) * (i + 0.5)) / n, z: a[1] + ((c[1] - a[1]) * (i + 0.5)) / n, r: 17 }));
});
