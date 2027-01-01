import { X, type P2 } from './plan';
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
  kind: 'mudbrick' | 'classical' | 'late' | 'rock' | 'greek' | 'cyclopean' | 'port';
  pts: P2[];
  since: number;
  until: number;
  /** What is left of it lies broken from `until` to this year. */
  ruin?: number;
  /** Plain openings where a road goes through: the place, the clear width, and the height if it is not that of a gate. */
  gates?: { x: number; z: number; w: number; h?: number }[];
  /** Square towers on the line: the place, the side, and the height of the platform. */
  towers?: { x: number; z: number; s: number; h: number }[];
  /** Heights other than its kind's: of the walk, and of the breast wall; `plain`: no merlons on it. */
  walk?: number;
  top?: number;
  plain?: boolean;
  /** How far it reaches out of the town and into it from its line. */
  out: number;
  inn: number;
}
const G = X.harbour;
/**
 * The walls of the rock. The castle's plot (x -95 to -55, z 407 to 453) draws its gates, the middle of each of the three
 * lines across the west side, and an inner yard. From the ends of its lines each wall is carried on to the cliffs, as
 * high and as thick as the castle's own, and from the ends of the third line a wall goes round the whole rim.
 * After the war of 1822 they lie broken with the castle until it is shown again as a monument in 1840, its three lines
 * nearly whole; the wall of the rim stays broken.
 * The path to the ward passes each line north of the castle by a low postern.
 */
function rock(): Wall[] {
  const NEVER = 2100;
  const post = (x: number) => [{ x, z: 402.5, w: 2.2, h: 2.7 }];
  const rim = (id: string, kind: Wall['kind'], since: number, until: number, ruin: number, h: number): Wall => ({
    id, kind, since, until, ruin, out: 1.1, inn: 1.1,
    pts: [[-70.3, 397.2], [-12, 395.9], [48, 397.5], [58.5, 412], [57, 462], [20, 468.5], [-28, 467.6], [-70.3, 466.8]],
    towers: [[-12, 395.3], [48.4, 397.1], [58.6, 412], [57.2, 462.2], [20, 468.9], [-28, 467.9]].map(([x, z]) => ({ x, z, s: 4.4, h })),
  });
  /** One line across the west: `x` its middle, `zn` and `zs` where the castle's own wall ends. */
  const line = (id: string, o: { kind: Wall['kind']; x: number; half: number; zn: number; zs: number; since: number; until: number; ruin?: number; walk: [number, number]; breast: number; plain?: boolean; end: [s: number, h: number] }): Wall[] => {
    const [s, h] = o.end;
    const base = { kind: o.kind, since: o.since, until: o.until, out: o.half, inn: o.half, ...(o.ruin ? { ruin: o.ruin } : {}), ...(o.plain ? { plain: true } : {}) };
    const [n, m] = [394.5 + s / 2, 469.6 - s / 2];
    return [
      { ...base, id: `${id}-north`, pts: [[o.x, o.zn], [o.x, n + s / 2 - 0.1]], walk: o.walk[0], top: o.walk[0] + o.breast, gates: post(o.x), towers: [{ x: o.x, z: n, s, h }] },
      { ...base, id: `${id}-south`, pts: [[o.x, m - s / 2 + 0.1], [o.x, o.zs]], walk: o.walk[1], top: o.walk[1] + o.breast, towers: [{ x: o.x, z: m, s, h }] },
    ];
  };
  const third = { x: -72.8, half: 1, zn: 409, zs: 451 };
  const greek = { ...third, kind: 'greek' as const, x: -72.3, half: 1.5, plain: true };
  const second = { kind: 'rock' as const, x: -81.2, half: 0.8, zn: 412, zs: 448, end: [3.8, 9.6] as [number, number] };
  const first = { kind: 'rock' as const, x: -87.7, half: 0.7, plain: true, walk: [5.6, 5.6] as [number, number], breast: 1.2, end: [3.6, 7] as [number, number] };
  return [
    rim('ward-1', 'greek', -480, -146, 550, 6.4),
    rim('ward-2', 'rock', 550, 1822, NEVER, 7),
    ...line('line3-greek', { ...greek, since: -480, until: -330, walk: [8.6, 8.6], breast: 1, end: [5.2, 10] }),
    ...line('line3-raised', { ...greek, since: -330, until: -146, ruin: 550, walk: [10.4, 10.4], breast: 1, end: [5.2, 11.8] }),
    ...line('line3-late', { ...third, kind: 'rock', since: 550, until: 960, walk: [9, 9], breast: 0.9, end: [5.2, 10.6] }),
    ...line('line3', { ...third, kind: 'rock', since: 960, until: 1700, walk: [11.2, 11.2], breast: 0.9, end: [5.2, 12.8] }),
    ...line('line3-guns', { ...third, kind: 'rock', since: 1700, until: 1822, ruin: 1840, walk: [11.2, 11.2], breast: 1.15, plain: true, end: [5.2, 12.8] }),
    ...line('line3-monument', { ...third, kind: 'rock', since: 1840, until: NEVER, walk: [11.2, 11.2], breast: 1.15, plain: true, end: [5.2, 12.8] }),
    ...line('line2', { ...second, since: 1147, until: 1700, walk: [8, 7.6], breast: 0.9 }),
    ...line('line2-guns', { ...second, since: 1700, until: 1822, ruin: 1840, walk: [8, 7.6], breast: 1.15, plain: true }),
    ...line('line2-monument', { ...second, since: 1840, until: NEVER, walk: [8, 7.6], breast: 1.15, plain: true }),
    ...line('line1', { ...first, since: 1420, until: 1700, zn: 411, zs: 449 }),
    ...line('line1-guns', { ...first, since: 1700, until: 1822, ruin: 1840, zn: 409, zs: 451 }),
    ...line('line1-monument', { ...first, since: 1840, until: NEVER, zn: 409, zs: 451 }),
  ];
}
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
  ...rock(),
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
export const WALLED: Walled[] = WALLS.flatMap((w) => [...(w.towers ?? []).map((t): Walled => ({ b: block(t.x, t.z, t.s + 2, t.s + 2, 0), from: w.since, to: w.ruin ?? w.until })), ...w.pts.slice(1).map((c, i): Walled => ({ b: along(w.pts[i], c, w.inn + 1, w.out + 1), from: w.since, to: w.ruin ?? w.until }))]);
/** Rounds along the walls, kept clear of the engine's woodland: its trees stand through all ages and are up to nine metres across. */
export const WALL_ROUNDS: { x: number; z: number; r: number }[] = WALLS.filter((w) => !w.id.startsWith('potters') && w.id !== 'ward-1').flatMap((w) =>
  w.pts.slice(1).flatMap((c, k) => {
    const a = w.pts[k];
    const n = Math.ceil(Math.hypot(c[0] - a[0], c[1] - a[1]) / 9);
    return Array.from({ length: n }, (_, i) => ({ x: a[0] + ((c[0] - a[0]) * (i + 0.5)) / n, z: a[1] + ((c[1] - a[1]) * (i + 0.5)) / n, r: 17 }));
  }));
