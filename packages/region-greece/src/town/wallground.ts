import { CASTLE, X, type P2 } from './plan';
import { block, type Block } from './sizes';

/*
 * The town walls, and the ground they stand on: nothing is planted, tilled or set down there. walls.ts draws what is
 * listed here; plots.ts, taken.ts and the woodland's clearings (site.ts) keep off it.
 *
 * A wall is a line of points; the outside lies on its left hand when it is walked from the first point to the last.
 * The gates' own lengths are the ground of their plots, and the lines stop at their ends.
 */
export interface Wall {
  id: string;
  kind: 'mudbrick' | 'classical' | 'late' | 'rock' | 'cyclopean' | 'port';
  pts: P2[];
  since: number;
  until: number;
  /** What is left of it lies broken from `until` to this year. */
  ruin?: number;
  /** Plain openings where a road goes through: the place, and the clear width. */
  gates?: { x: number; z: number; w: number }[];
  /** How far it reaches out of the town and into it from its line. */
  out: number;
  inn: number;
}
const G = X.harbour;
/** The lines of the town. The harbour gate's plot draws x -22 to 22 itself. */
export const WALLS: Wall[] = [
  // the potters' wall on the western brink; the gate's plot draws z 138 to 182, the potters' plot z 85 to 115
  { id: 'potters-north', kind: 'mudbrick', pts: [[-284, 85], [-284, 34]], since: -640, until: -400, out: 1.2, inn: 1.2 },
  { id: 'potters-middle', kind: 'mudbrick', pts: [[-284, 138], [-284, 115]], since: -640, until: -400, out: 1.2, inn: 1.2 },
  { id: 'potters-yard', kind: 'mudbrick', pts: [[-284, 115], [-284, 85]], since: -500, until: -400, out: 1.2, inn: 1.2 },
  { id: 'potters-south', kind: 'mudbrick', pts: [[-284, 246], [-284, 182]], since: -640, until: -400, out: 1.2, inn: 1.2 },
  // the wall of about 400 BC round the whole terrace, from the harbour gate and back to it
  { id: 'classical-east', kind: 'classical', pts: [[G + 22, -56], [160, -56], [214, -40], [241, -6], [241, 249]], since: -400, until: -146, ruin: 20, out: 1.5, inn: 1.5, gates: [{ x: 241, z: 123, w: 4 }] },
  { id: 'classical-south', kind: 'classical', pts: [[241, 249], [-284, 249]], since: -400, until: -146, ruin: 20, out: 1.5, inn: 1.5, gates: [{ x: X.south, z: 249, w: 5 }] },
  { id: 'classical-west', kind: 'classical', pts: [[-284, 249], [-284, 10], [-262, -56], [G - 22, -56]], since: -400, until: -146, ruin: 20, out: 1.5, inn: 1.5, gates: [{ x: -284, z: 160, w: 5 }] },
  // the shorter wall of about 410
  { id: 'late-east', kind: 'late', pts: [[G + 22, -56.5], [90, -56.5], [112.4, -30], [112.4, 249]], since: 410, until: 585, ruin: 760, out: 1.5, inn: 1.5, gates: [{ x: 112.4, z: 138.7, w: 4 }] },
  { id: 'late-south', kind: 'late', pts: [[112.4, 249], [-151, 249]], since: 410, until: 585, ruin: 760, out: 1.5, inn: 1.5, gates: [{ x: X.south, z: 249, w: 5 }] },
  { id: 'late-west', kind: 'late', pts: [[-151, 249], [-151, -10], [-120, -56.5], [G - 22, -56.5]], since: 410, until: 585, ruin: 760, out: 1.5, inn: 1.5, gates: [{ x: -151, z: 160, w: 5 }] },
  // the lower ward of the rock, from the castle's back corners along the edge of the cliffs
  ...([[-480, -146, 550], [550, 1822, 2100]] as const).map(([since, until, ruin], i): Wall => ({
    id: `ward-${i + 1}`, kind: 'rock', since, until, ruin, out: 1.1, inn: 1.1,
    pts: [[CASTLE.x + 21, 407.6], [CASTLE.x + 21, 396.5], [48, 397.5], [58.5, 412], [57, 462], [20, 468.5], [CASTLE.x + 21, 467], [CASTLE.x + 21, 452.4]], gates: [{ x: CASTLE.x + 21, z: 401, w: 3 }],
  })),
  // the wall round the palace on the knoll, from the back corners of the citadel
  { id: 'palace-wall', kind: 'cyclopean', pts: [[410.5, 101.5], [418, 95.5], [428, 88.5], [472, 88.5], [483, 98], [483, 136], [472, 147.5], [430, 147.5], [418, 143.5], [412, 139.5]], since: -1350, until: -1190, ruin: 2100, out: 2, inn: 2 },
];
export interface Walled {
  b: Block;
  from: number;
  to: number;
}
const along = ([ax, az]: P2, [cx, cz]: P2, inn: number, out: number): Block => {
  const [dx, dz, len] = [cx - ax, cz - az, Math.hypot(cx - ax, cz - az)];
  const off = (out - inn) / 2;
  return block((ax + cx) / 2 + (dz / len) * off, (az + cz) / 2 - (dx / len) * off, len + 2, inn + out, Math.atan2(-dz, dx));
};
/** The ground of each wall, standing or broken, with a step of open ground beside it. */
export const WALLED: Walled[] = WALLS.flatMap((w) => w.pts.slice(1).map((c, i): Walled => ({ b: along(w.pts[i], c, w.inn + 1, w.out + 1), from: w.since, to: w.ruin ?? w.until })));
/** Rounds along the walls, kept clear of the engine's woodland: its trees stand through all ages and are up to nine metres across. */
export const WALL_ROUNDS: { x: number; z: number; r: number }[] = WALLS.filter((w) => !w.id.startsWith('potters') && w.id !== 'ward-1').flatMap((w) =>
  w.pts.slice(1).flatMap((c, k) => {
    const a = w.pts[k];
    const n = Math.ceil(Math.hypot(c[0] - a[0], c[1] - a[1]) / 9);
    return Array.from({ length: n }, (_, i) => ({ x: a[0] + ((c[0] - a[0]) * (i + 0.5)) / n, z: a[1] + ((c[1] - a[1]) * (i + 0.5)) / n, r: 17 }));
  }));
