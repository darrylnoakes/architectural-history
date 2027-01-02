import * as THREE from 'three';
import { P, mix, rampartRun, tint, type Builder, type SiteProp, type Vec3 } from '@ah/kit';
import { BRICK, quad, soup } from '../lineages/gate/shared';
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
  /** Whether the gate's own length of wall comes next to it (at local +x, and at -x). */
  gate: [boolean, boolean];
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
  const l: Length = { x: (a[0] + c[0]) / 2, z: (a[1] + c[1]) / 2, len: Math.hypot(dx, dz), rotY: Math.atan2(dz, -dx), i, ends: [0, 0], gate: [false, false] };
  const [last, next] = [WALL_LINE[(i + WALL_LINE.length - 1) % WALL_LINE.length], WALL_LINE[(i + 1) % WALL_LINE.length]];
  const square = (w: (typeof WALL_LINE)[number]) => w.gate === true || (built && w.houses !== undefined);
  const me = { a, c };
  l.ends = [share(square(WALL_LINE[i]), square(last), bend(last, me)), share(square(WALL_LINE[i]), square(next), bend(me, next))];
  l.gate = [last.gate === true, next.gate === true];
  if (houses !== undefined) l.houses = houses;
  return [l];
});
const RING = ringOf(false);
const CASEMATES = ringOf(true);
const y = MOUND.h;
/** How far each length of the rampart runs on into the next: two edges that only touch let single dark pixels through. */
const LAP = 0.006;
/** Over the gate's length, which keeps the face at its end, it lies this much above it: more would show as a grey line. */
const OVER = 0.003;
/** Takes the upright faces (and the stones on them) at the two ends off a part of a length whose middle is at 0, `X` metres from end to middle: nothing is seen of them, unless through the joint. */
const openEnds = (g: THREE.BufferGeometry, X: number, top: number): THREE.BufferGeometry => {
  const from = g.index ? g.toNonIndexed() : g;
  const p = from.getAttribute('position');
  const keep: number[] = [];
  for (let i = 0; i + 2 < p.count; i += 3) {
    const t = [i, i + 1, i + 2];
    const end = [-1, 1].some((e) => t.every((k) => p.getX(k) * e > X - 1e-3)) && t.every((k) => p.getY(k) < top);
    if (!end) for (const k of t) keep.push(p.getX(k), p.getY(k), p.getZ(k));
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(keep, 3));
  return out;
};
/** Builds a length in its own frame (the outside of the town to +z) and draws its last metres out to the edges of its bends. With `lap` (the height of its top) it is joined to its neighbours without a seam. */
const lay = (b: Builder, l: Pick<Length, 'x' | 'z' | 'len' | 'rotY' | 'ends'> & Partial<Pick<Length, 'gate'>>, y0: number, build: () => void, z0 = 0, lap?: number): void => {
  const add = b.add;
  b.add = function (part, ...rest) {
    const X = l.len / 2;
    const g = lap === undefined ? part : openEnds(part, X, lap + 0.03);
    const p = g.getAttribute('position');
    for (let i = 0; i < p.count; i++) {
      const [x, z] = [p.getX(i), p.getZ(i) + z0];
      const k = Math.min(1, Math.max(0, (Math.abs(x) - X + 5) / 5));
      const e = x > 0 ? 0 : 1;
      const end = lap !== undefined && k > 0.999;
      if (k > 0) p.setX(i, x + Math.sign(x) * (k * z * l.ends[e] + (end ? LAP : 0)));
      if (end && l.gate?.[e]) {
        if (p.getY(i) > 0.5) p.setY(i, p.getY(i) + OVER);
        if (z > 0) p.setZ(i, p.getZ(i) + OVER);
      }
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
/**
 * A narrow tongue along the two ends of a length, which dips from its faces into the next length. Without it one could
 * look under the edge that lies over the neighbour, and see the grass behind. `line` is the section, from the foot
 * outside over the top: each face from one point (z, y) to the next, in its colour.
 */
const tongues = (b: Builder, len: number, line: [z: number, y: number][], colors: number[]): void => {
  // (a hair short of the end, so that they are not taken for an end face)
  const X = len / 2 - 0.002, on = 0.06, dip = 0.03;
  colors.forEach((color, i) => {
    const [[z0, y0], [z1, y1]] = [line[i], line[i + 1]];
    const d = Math.hypot(z1 - z0, y1 - y0);
    const [nz, ny] = [(-(y1 - y0) / d) * dip, ((z1 - z0) / d) * dip];
    const t: number[] = [];
    for (const e of [1, -1]) {
      const [a, c, g, h]: Vec3[] = [[e * X, y0, z0], [e * (X + on), y0 + ny, z0 + nz], [e * (X + on), y1 + ny, z1 + nz], [e * X, y1, z1]];
      if (e > 0) quad(t, a, c, g, h);
      else quad(t, c, a, h, g);
    }
    soup(b, t, color);
  });
};
const rampart = (b: Builder) => {
  const o = { top: 7, angle: 35, inner: 80, footing: 1.6, footingT: 0.9 }, run = rampartRun(5, o), earth = P.rendzinaSoil, stone = P.mizziLimestone;
  const bank: [number, number][] = [[run.out, 0], [run.out, 1.6], [run.out - 0.9, 1.6], [3.5, 5.02], [3.1, 5.02], [-3.5, 5], [-run.back, 0]];
  const wall: [number, number][] = [[2, 0], [2, 1.1], [2, 3.6], [-2, 3.6], [-2, 1.1], [-2, 0]];
  for (const l of RING) {
    lay(b, l, y, () => {
      b.rampart(l.len, 5, { ...o, masonry: 'plain', plaster: WHITE, earth, stone, strata: false, deck: false });
      // (the plaster is laid in fields whose corners do not meet: a sheet a centimetre below it shows white between them, not grass)
      const X = l.len / 2 - 0.002, under: number[] = [];
      quad(under, [-X, 1.59, run.out - 0.9], [X, 1.59, run.out - 0.9], [X, 4.99, 3.5], [-X, 4.99, 3.5]);
      soup(b, under, WHITE);
      tongues(b, l.len, bank, [stone, tint(stone, 0.03), WHITE, WHITE, tint(earth, 0.02), earth]);
    }, 0, 5);
    lay(b, l, y + 5, () => {
      b.casemateWall(l.len, 3.6, P.fieldStone, { form: 'solid', t: 4, bay: l.len, brick: { from: 1.1, color: BRICK }, parapet: 'merlons', stones: 50, seed: l.i + 2, collide: true });
      tongues(b, l.len, wall, [P.fieldStone, BRICK, BRICK, BRICK, P.fieldStone]);
    }, 0, 4.2);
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
