import { P, tint, type SiteProp } from '@ah/kit';
import { yards } from './houses';
import { Layers, frame, rng, roof, roughHedge, type Fr } from './small';
import { freeUntil, reserve } from './taken';
import type { P2 } from './plan';

/*
 * What lies behind the houses between the plots: the long garths of the Middle Ages with their beds, hedges and
 * pigsties; brick-walled yards with a privy from the eighteenth century; lawns, sheds and board fences behind the houses of the
 * twentieth.
 */
type Style = 'garth' | 'yard' | 'lawn';
interface Yard {
  /** The middle of the back wall of the house, and the way from it down the garden. */
  x: number;
  z: number;
  rotY: number;
  w: number;
  d: number;
  from: number;
  to: number;
  style: Style;
  k: number;
}
const list: Yard[] = [];
for (const y of yards) {
  const [s, c] = [Math.sin(y.rotY), Math.cos(y.rotY)];
  const late = y.from >= 1900;
  const phases: [Style, number, number, number[]][] = late ? [['lawn', y.from + 1, y.to, [17, 12, 8]]] : [['garth', y.from + 2, Math.min(y.to, 1765), [36, 28, 20, 13, 8]], ['yard', Math.max(y.from + 2, 1765), y.to, [16, 11, 7]]];
  for (const [style, from, to, depths] of phases) {
    if (to - from < 25) continue;
    for (const d of depths) {
      const m = y.d + 0.9 + d / 2;
      const [x, z] = [y.x - s * m, y.z - c * m];
      const end = freeUntil(x, z, y.w, d, y.rotY, from);
      if (end === null || end - from < 25) continue;
      const until = Math.min(to, end);
      list.push({ x: y.x - s * (y.d + 0.9), z: y.z - c * (y.d + 0.9), rotY: y.rotY + Math.PI, w: y.w, d, from, to: until, style, k: y.k });
      // (and room for a hedge to spread)
      reserve(x, z, y.w, d + 2, y.rotY, from, until);
      break;
    }
  }
}

const GREEN = [0x6d8f46, 0x7f9a4a, 0x8aa356, 0x5f7f45];
const SOIL = 0x6b5138;
function bed(L: Layers, f: Fr, g: (x: number, z: number) => number, x0: number, x1: number, z0: number, z1: number, color: number): void {
  const at = (x: number, z: number) => { const p = f(x, 0, z); return [p[0], g(p[0], p[2]) + 0.1, p[2]] as [number, number, number]; };
  L.of(SOIL).quad(at(x0, z1), at(x1, z1), at(x1, z0), at(x0, z0));
  for (let x = x0 + 0.35; x < x1 - 0.2; x += 0.8) {
    const [p, q] = [at(x, z0 + 0.3), at(x, z1 - 0.3)];
    const [u, v] = [at(x + 0.22, z0 + 0.3), at(x + 0.22, z1 - 0.3)];
    const [m, n]: [number, number, number][] = [[(p[0] + u[0]) / 2, p[1] + 0.32, (p[2] + u[2]) / 2], [(q[0] + v[0]) / 2, q[1] + 0.32, (q[2] + v[2]) / 2]];
    L.of(color).quad(p, m, n, q);
    L.of(color).quad(m, u, v, n);
  }
}
/** A wall or a fence along a line, in lengths that step with the ground. */
function screen(L: Layers, g: (x: number, z: number) => number, a: P2, c: P2, h: number, color: number, w = 0.06): void {
  const len = Math.hypot(c[0] - a[0], c[1] - a[1]);
  const n = Math.max(1, Math.round(len / 6));
  for (let i = 0; i < n; i++) {
    const [x, z] = [a[0] + ((c[0] - a[0]) * (i + 0.5)) / n, a[1] + ((c[1] - a[1]) * (i + 0.5)) / n];
    L.box(color, frame(x, g(x, z), z, Math.atan2(-(c[1] - a[1]), c[0] - a[0])), -len / n / 2, len / n / 2, -0.4, h, -w, w);
  }
}

/** Does a neighbour's hedge already stand along the right side of a garth? */
const hedged = (y: Yard): boolean => {
  const side = (o: Yard, s: 1 | -1, z: number): P2 => { const v = frame(o.x, 0, o.z, o.rotY)((s * o.w) / 2, 0, z); return [v[0], v[2]]; };
  return list.some((o) => o !== y && o.style === 'garth' && o.from < y.to && o.to > y.from && [0.25, 0.75].some((t) => {
    const [[x, z], [a, b]] = [side(y, 1, y.d * t), side(o, -1, Math.min(o.d, y.d * t))];
    return Math.hypot(x - a, z - b) < 2.6;
  }));
};

function draw(L: Layers, g: (x: number, z: number) => number, y: Yard): void {
  const r = rng(Math.floor(y.k * 1e6));
  const pick = <T,>(l: readonly T[]): T => l[Math.floor(r() * l.length)];
  const f = frame(y.x, 0, y.z, y.rotY);
  const a = y.w / 2 - 0.15;
  const p = (x: number, z: number): P2 => { const v = f(x, 0, z); return [v[0], v[2]]; };
  const at = (x: number, z: number) => { const v = f(x, 0, z); return frame(v[0], g(v[0], v[2]), v[2], y.rotY); };
  if (y.style === 'garth') {
    roughHedge(L, g, [p(-a, 1), p(-a, y.d)], r, 1.2);
    roughHedge(L, g, [p(-a, y.d), p(a, y.d)], r, 1.3);
    if (!hedged(y)) roughHedge(L, g, [p(a, y.d), p(a, 1)], r, 1.2);
    for (let z = 2; z < Math.min(y.d - 3, 20); z += 5.6) if (r() < 0.72) bed(L, f, g, -a + 1, a - 1.6, z, z + 4.6, pick(GREEN));
    if (y.d > 12 && r() < 0.7) {
      // a byre, or a house for the pig
      const h = at(a - 2.2, y.d - 4);
      L.box(P.daub, h, -2, 2, -0.5, 1.7, -1.6, 1.6);
      roof(L, h, -2, 2, 1.7, -1.6, 1.6, 1.5, P.thatchOld, P.daub, { over: 0.35, thick: 0.25 });
    }
    return;
  }
  if (y.style === 'yard') {
    const brick = tint(P.brickRed, -0.06);
    screen(L, g, p(-a, 0), p(-a, y.d), 1.7, brick, 0.11);
    screen(L, g, p(-a, y.d), p(a, y.d), 1.7, brick, 0.11);
    screen(L, g, p(a, y.d), p(a, 0), 1.7, brick, 0.11);
    const h = at(a - 1.6, Math.min(y.d - 1.6, 9));
    L.box(brick, h, -1.3, 1.3, -0.5, 2.1, -1.3, 1.3);
    roof(L, h, -1.3, 1.3, 2.1, -1.3, 1.3, 0.9, P.slate, brick, { over: 0.15 });
    L.face(P.doorGreen, h, -0.4, 0.4, 0, 1.8, -1.33, true);
    if (y.d > 9) bed(L, f, g, -a + 0.8, a - 3.4, 4, y.d - 1.2, pick(GREEN));
    return;
  }
  const wood = pick([0x8d6d4a, 0x7a6650, 0x9a7d58]);
  for (const x of y.w > 11 ? [-a, 0, a] : [-a, a]) screen(L, g, p(x, 0.3), p(x, y.d), 1.6, wood, 0.05);
  screen(L, g, p(-a, y.d), p(a, y.d), 1.6, wood, 0.05);
  for (const x of y.w > 11 ? [-a / 2, a / 2] : [0]) {
    const h = at(x + (r() - 0.5) * 2, y.d - 1.8);
    L.box(pick([0x6d7f66, 0x8d6d4a, 0x7a6650]), h, -1.1, 1.1, -0.3, 1.8, -0.9, 0.9);
    roof(L, h, -1.1, 1.1, 1.8, -0.9, 0.9, 0.5, 0x5a5651, 0x7a6650, { over: 0.1, thick: 0.06 });
    if (y.d > 9 && r() < 0.7) bed(L, f, g, x - 1.6, x + 1.6, y.d - 6, y.d - 3.4, pick(GREEN));
  }
}

const groups = new Map<string, Yard[]>();
for (const y of list) {
  const q = (v: number) => (v === Infinity ? '' : v < 1900 ? Math.ceil(v / 20) : Math.ceil(v / 4));
  const key = `${y.style}:${q(y.from)}:${q(y.to)}`;
  const g = groups.get(key);
  if (!g) groups.set(key, [y]);
  else {
    g.push(y);
    g[0].from = Math.max(g[0].from, y.from);
    g[0].to = Math.min(g[0].to, y.to);
  }
}
export const gardenProps: SiteProp[] = [...groups.values()].filter((g) => g[0].to > g[0].from + 5).map((g, i) => ({
  id: `gardens-${g[0].style}-${i + 1}`,
  since: g[0].from,
  ...(g[0].to === Infinity ? {} : { until: g[0].to }),
  build(b, ground) {
    const L = new Layers();
    for (const y of g) draw(L, ground, y);
    L.add(b);
  },
}));
