import { P, mix, tint, type Builder, type SiteProp } from '@ah/kit';
import { BRICK } from '../lineages/gate/shared';
import { GATE, MOUND, WALL_LINE, type P2 } from './plan';

/*
 * The town walls on the rim of the mound, in straight lengths along `WALL_LINE`. The gate's plot draws 40 m of each
 * wall itself; the measures here are its measures, so that the two meet. Between the walls the line lies broken down,
 * and after the last of them the stones go one by one into other houses.
 */
interface Length {
  /** Middle, length, and the turn that faces out of the town. */
  x: number;
  z: number;
  len: number;
  rotY: number;
  houses?: number;
  i: number;
}
const RING: Length[] = WALL_LINE.flatMap(({ a, c, gate, houses }, i): Length[] => {
  if (gate) return [];
  const [dx, dz] = [c[0] - a[0], c[1] - a[1]];
  const l: Length = { x: (a[0] + c[0]) / 2, z: (a[1] + c[1]) / 2, len: Math.hypot(dx, dz), rotY: Math.atan2(dz, -dx), i };
  if (houses !== undefined) l.houses = houses;
  return [l];
});
const y = MOUND.h;
const prop = (id: string, since: number, until: number, solid: boolean, build: (b: Builder) => void): SiteProp => ({ id, since, until, solid, build });
const WHITE = tint(P.limePlasterLevant, 0.03);

const first = (b: Builder) => {
  for (const l of RING) b.casemateWall(l.len + 1.2, 5, P.fieldStone, { at: [l.x, y, l.z], facing: l.rotY, form: 'solid', t: 4, bay: 7.5, brick: { from: 2.6, color: BRICK }, parapet: 'plain', stones: 90, stone: 0.9, course: 0.5, seed: l.i + 1, collide: true });
};
const rampart = (b: Builder) => {
  for (const l of RING) {
    b.rampart(l.len + 5, 5, { at: [l.x, y, l.z], facing: l.rotY, top: 7, angle: 35, inner: 80, footing: 1.6, footingT: 0.9, masonry: 'plain', plaster: WHITE, earth: P.rendzinaSoil, stone: P.mizziLimestone, deck: false });
    b.casemateWall(l.len + 1.2, 3.6, P.fieldStone, { at: [l.x, y + 5, l.z], facing: l.rotY, form: 'solid', t: 4, bay: 8, brick: { from: 1.1, color: BRICK }, parapet: 'merlons', stones: 50, seed: l.i + 2, collide: true });
  }
};
const casemate = (lengths: Length[]) => (b: Builder) => {
  for (const l of lengths) b.casemateWall(l.len + 1.6, 5.2, P.fieldStone, { at: [l.x, y, l.z], facing: l.rotY, form: 'casemate', t: 5, bay: 5, doors: true, brick: { from: 2, color: P.mudPlasterLevant }, parapet: 'plain', stones: 90, stone: 0.95, course: 0.5, seed: l.i + 3, collide: true });
};
/** The second, lower wall before the gate, from the ends of the gate's own length back to the town wall. */
const OUTER: P2[][] = [[[GATE.x + 20, 54.1], [GATE.x + 40, 51.5], [GATE.x + 56, 41]], [[GATE.x - 56, 41], [GATE.x - 40, 51.5], [GATE.x - 20, 54.1]]];
const outer = (b: Builder) => {
  for (const line of OUTER)
    for (let i = 0; i + 1 < line.length; i++) {
      const [[ax, az], [cx, cz]] = [line[i], line[i + 1]];
      b.casemateWall(Math.hypot(cx - ax, cz - az) + 0.6, 4.6, P.fieldStone, { at: [(ax + cx) / 2, y - 1, (az + cz) / 2], facing: Math.atan2(cz - az, cx - ax) * -1, form: 'offset', step: 0.45, t: 2.6, bay: 3.8, brick: { from: 2.7, color: BRICK }, parapet: 'plain', stones: 60, seed: i + 5, collide: true });
    }
};
/** What is left of a wall: a broken line of stone, `h` high at the most. */
const broken = (h: number, t: number, keep: (l: Length) => boolean, seed: number) => (b: Builder) => {
  for (const l of RING) if (keep(l)) b.casemateWall(l.len + 0.8, h, mix(P.fieldStone, P.rendzinaSoil, 0.15), { at: [l.x, y - 0.1, l.z], facing: l.rotY, form: 'solid', t, bay: 9, ruin: 0.85, parapet: 'none', stones: 45, stone: 0.9, course: 0.45, seed: l.i * 3 + seed });
};
const hasmonean = (b: Builder) => {
  for (const l of RING) {
    b.casemateWall(l.len + 1.6, 2.2, mix(P.fieldStone, P.rendzinaSoil, 0.12), { at: [l.x, y, l.z], facing: l.rotY, form: 'solid', t: 5, bay: 8, parapet: 'none', stones: 50, stone: 0.95, course: 0.5, seed: l.i + 4, collide: true });
    b.casemateWall(l.len + 1.2, 3.2, P.fieldStone, { at: [l.x + Math.sin(l.rotY) * 0.5, y + 2.2, l.z + Math.cos(l.rotY) * 0.5], facing: l.rotY, form: 'solid', t: 3.2, bay: 8, parapet: 'plain', stones: 60, stone: 0.6, course: 0.4, seed: l.i + 8 });
  }
};
const back = RING.filter((l) => l.houses !== undefined);
const rest = RING.filter((l) => l.houses === undefined);

export const wallProps: SiteProp[] = [
  prop('wall-first', -2900, -2500, true, first),
  prop('wall-first-broken', -2500, -1650, false, broken(2.6, 4, () => true, 1)),
  prop('rampart', -1650, -1550, true, rampart),
  prop('wall-rampart-broken', -1550, -960, false, broken(1.8, 4, (l) => l.i % 4 !== 1, 5)),
  prop('wall-casemate', -960, -733, true, casemate(rest)),
  // (the north side stands open to the wall houses, which are built into it one after another)
  ...back.map((l, i) => prop(`wall-casemate-north-${i + 1}`, -960, [-900, -873, -847][l.houses!], true, casemate([l]))),
  prop('wall-outer', -920, -733, true, outer),
  prop('wall-casemate-broken', -733, -145, false, broken(2.8, 5, (l) => l.houses === undefined, 2)),
  prop('wall-casemate-broken-north', -603, -145, false, broken(2.2, 5, (l) => l.houses !== undefined, 3)),
  prop('wall-hasmonean', -145, -50, true, hasmonean),
  prop('wall-hasmonean-broken', -50, 420, false, broken(2.4, 4.6, () => true, 4)),
  prop('wall-stones', 420, 1200, false, broken(1.2, 4, (l) => l.i % 3 !== 0, 6)),
];
