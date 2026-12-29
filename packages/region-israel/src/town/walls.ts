import { P, mix, tint, type Builder, type SiteProp } from '@ah/kit';
import { BRICK } from '../lineages/gate/shared';
import { MOUND, WALL_LINE, type P2 } from './plan';
import { OUTER } from './wallground';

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
  /** How far its ends are drawn out for each metre from its middle line outward (at local +x, and at -x), so that two lengths meet in one edge at a bend. */
  ends: [number, number];
}
/** The turn from one line to the next. */
const bend = (p: { a: P2; c: P2 }, q: { a: P2; c: P2 }): number => {
  const [u, v] = [p, q].map(({ a, c }) => Math.atan2(c[1] - a[1], c[0] - a[0]));
  return Math.atan2(Math.sin(v - u), Math.cos(v - u));
};
/** Two lengths share a bend; what stands on a plot (the gate, the wall houses) ends square, and its neighbour takes the whole of it. */
const share = (own: boolean, other: boolean, turn: number): number => (own === other ? Math.tan(turn / 2) : other ? Math.tan(turn) : 0);
/** The ring in its lengths. `built`: the north side is that of the wall houses, whose plots end square. */
const ringOf = (built: boolean): Length[] => WALL_LINE.flatMap(({ a, c, gate, houses }, i): Length[] => {
  if (gate) return [];
  const [dx, dz] = [c[0] - a[0], c[1] - a[1]];
  const l: Length = { x: (a[0] + c[0]) / 2, z: (a[1] + c[1]) / 2, len: Math.hypot(dx, dz), rotY: Math.atan2(dz, -dx), i, ends: [0, 0] };
  const [last, next] = [WALL_LINE[(i + WALL_LINE.length - 1) % WALL_LINE.length], WALL_LINE[(i + 1) % WALL_LINE.length]];
  const square = (w: (typeof WALL_LINE)[number]) => w.gate === true || (built && w.houses !== undefined);
  const me = { a, c };
  l.ends = [share(square(WALL_LINE[i]), square(last), bend(last, me)), share(square(WALL_LINE[i]), square(next), bend(me, next))];
  if (houses !== undefined) l.houses = houses;
  return [l];
});
const RING = ringOf(false);
const CASEMATES = ringOf(true);
const y = MOUND.h;
/** Builds a length in its own frame (the outside of the town to +z) and draws its last metres out to the edges of its bends. */
const lay = (b: Builder, l: Pick<Length, 'x' | 'z' | 'len' | 'rotY' | 'ends'>, y0: number, build: () => void, z0 = 0): void => {
  const add = b.add;
  b.add = function (g, ...rest) {
    const p = g.getAttribute('position');
    const X = l.len / 2;
    for (let i = 0; i < p.count; i++) {
      const [x, z] = [p.getX(i), p.getZ(i) + z0];
      const k = Math.min(1, Math.max(0, (Math.abs(x) - X + 5) / 5));
      if (k > 0) p.setX(i, x + Math.sign(x) * k * z * l.ends[x > 0 ? 0 : 1]);
    }
    return add.call(this, g, ...rest);
  };
  b.group({ at: [l.x, y0, l.z], rotY: l.rotY }, build);
  b.add = add;
};
const prop = (id: string, since: number, until: number, solid: boolean, build: (b: Builder) => void): SiteProp => ({ id, since, until, solid, build });
const WHITE = tint(P.limePlasterLevant, 0.03);

const first = (b: Builder) => {
  for (const l of RING) lay(b, l, y, () => b.casemateWall(l.len, 5, P.fieldStone, { form: 'solid', t: 4, bay: 7.5, brick: { from: 2.6, color: BRICK }, parapet: 'plain', stones: 90, stone: 0.9, course: 0.5, seed: l.i + 1, collide: true }));
};
const rampart = (b: Builder) => {
  for (const l of RING) {
    lay(b, l, y, () => b.rampart(l.len, 5, { top: 7, angle: 35, inner: 80, footing: 1.6, footingT: 0.9, masonry: 'plain', plaster: WHITE, earth: P.rendzinaSoil, stone: P.mizziLimestone, deck: false }));
    lay(b, l, y + 5, () => b.casemateWall(l.len, 3.6, P.fieldStone, { form: 'solid', t: 4, bay: 8, brick: { from: 1.1, color: BRICK }, parapet: 'merlons', stones: 50, seed: l.i + 2, collide: true }));
  }
};
const casemate = (lengths: Length[]) => (b: Builder) => {
  for (const l of lengths) lay(b, l, y, () => b.casemateWall(l.len, 5.2, P.fieldStone, { form: 'casemate', t: 5, bay: 5, doors: true, brick: { from: 2, color: P.mudPlasterLevant }, parapet: 'plain', stones: 90, stone: 0.95, course: 0.5, seed: l.i + 3, collide: true }));
};
/** The second, lower wall before the gate, from the ends of the gate's own length back into the town wall. Its lines run from west to east, the outside on their right. */
const outer = (b: Builder) => {
  for (const line of OUTER)
    line.slice(1).forEach((c, i) => {
      const a = line[i];
      const [dx, dz] = [c[0] - a[0], c[1] - a[1]];
      const at = (k: number) => (line[k - 1] && line[k + 1] ? Math.tan(-bend({ a: line[k - 1], c: line[k] }, { a: line[k], c: line[k + 1] }) / 2) : 0);
      const l = { x: (a[0] + c[0]) / 2, z: (a[1] + c[1]) / 2, len: Math.hypot(dx, dz), rotY: Math.atan2(-dz, dx), ends: [at(i + 1), at(i)] as [number, number] };
      lay(b, l, y - 1, () => b.casemateWall(l.len, 4.6, P.fieldStone, { form: 'offset', step: 0.45, t: 2.6, bay: 3.8, brick: { from: 2.7, color: P.mudPlasterLevant }, parapet: 'plain', stones: 60, seed: i + 5, collide: true }));
    });
};
/** What is left of a wall: a broken line of stone, `h` high at the most. */
const broken = (h: number, t: number, keep: (l: Length) => boolean, seed: number) => (b: Builder) => {
  for (const l of RING) if (keep(l)) lay(b, l, y - 0.1, () => b.casemateWall(l.len, h, mix(P.fieldStone, P.rendzinaSoil, 0.15), { form: 'solid', t, bay: 9, ruin: 0.85, parapet: 'none', stones: 45, stone: 0.9, course: 0.45, seed: l.i * 3 + seed }));
};
const hasmonean = (b: Builder) => {
  for (const l of RING) {
    lay(b, l, y, () => b.casemateWall(l.len, 2.2, mix(P.fieldStone, P.rendzinaSoil, 0.12), { form: 'solid', t: 5, bay: 8, parapet: 'none', stones: 50, stone: 0.95, course: 0.5, seed: l.i + 4, collide: true }));
    lay(b, l, y + 2.2, () => b.casemateWall(l.len, 3.2, P.fieldStone, { at: [0, 0, 0.5], form: 'solid', t: 3.2, bay: 8, parapet: 'plain', stones: 60, stone: 0.6, course: 0.4, seed: l.i + 8 }), 0.5);
  }
};
const back = CASEMATES.filter((l) => l.houses !== undefined);
const rest = CASEMATES.filter((l) => l.houses === undefined);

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
