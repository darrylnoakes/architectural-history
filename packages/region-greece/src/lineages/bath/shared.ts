import * as THREE from 'three';
import { P, facingAngle, tint, type Builder, type Facing, type Vec3, type WallOpening } from '@ah/kit';

/*
 * Helpers of the bath lineage. Everything takes the building's own coordinates, so that the colliders
 * fall where the walls are, and nothing is placed at random.
 */

type Pt = [number, number];
/** [x, y, w, h] on a wall face: x the middle, y the foot. */
export type Rect = [number, number, number, number];
type PieceOpts = { mat?: 'matte' | 'glass'; glow?: boolean };
export const Q = { jitter: false as const };

/** The dark of an open doorway: not a window colour, which would light up at night. */
export const SHADE = 0x4d443a;

/** A box given by its limits. */
export function bx(b: Builder, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, color: number, o: PieceOpts = {}) {
  b.box(x1 - x0, y1 - y0, z1 - z0, color, { at: [(x0 + x1) / 2, y0, (z0 + z1) / 2], ...Q, ...o });
}

/** Tell walkers a rectangle is solid. */
export function solid(b: Builder, x0: number, x1: number, z0: number, z1: number) {
  b.collider(x1 - x0, z1 - z0, { at: [(x0 + x1) / 2, 0, (z0 + z1) / 2] });
}

function mesh(b: Builder, pos: number[], color: number, at: Vec3, rotY: number, o: PieceOpts) {
  if (!pos.length) return;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  b.add(g, color, { at, ...Q, ...o }, rotY);
}

/** Flat rectangles on one wall face as a single piece, two triangles each, `off` proud of it. */
export function flats(b: Builder, rects: Rect[], color: number, at: Vec3, facing: Facing, off = 0.03, o: PieceOpts = {}) {
  const p: number[] = [];
  for (const [x, y, w, h] of rects) {
    const x0 = x - w / 2, x1 = x + w / 2;
    p.push(x0, y, off, x1, y, off, x1, y + h, off, x0, y, off, x1, y + h, off, x0, y + h, off);
  }
  mesh(b, p, color, at, facingAngle(facing), o);
}

/** Discs (portholes) or round-headed shapes on one wall face as a single piece. */
export function rounds(b: Builder, rects: Rect[], kind: 'disc' | 'arch', color: number, at: Vec3, facing: Facing, off = 0.03, o: PieceOpts = {}) {
  const p: number[] = [];
  for (const [x, y, w, h] of rects) {
    const a = w / 2, n = kind === 'disc' ? 12 : 6, out: Pt[] = kind === 'arch' ? [[-a, 0], [a, 0]] : [];
    for (let i = 0; i < n + (kind === 'arch' ? 1 : 0); i++) {
      const t = kind === 'disc' ? (i / n) * Math.PI * 2 : (i / n) * Math.PI;
      out.push([Math.cos(t) * a, (kind === 'disc' ? a : h - a) + Math.sin(t) * a]);
    }
    for (let i = 1; i < out.length - 1; i++) for (const k of [0, i, i + 1]) p.push(x + out[k][0], y + out[k][1], off);
  }
  mesh(b, p, color, at, facingAngle(facing), o);
}

/** Level rectangles [x0, x1, z0, z1] at height y as one piece. */
export function floors(b: Builder, rects: [number, number, number, number][], y: number, color: number, o: PieceOpts = {}) {
  const p: number[] = [];
  for (const [x0, x1, z0, z1] of rects) p.push(x0, y, z1, x1, y, z1, x1, y, z0, x0, y, z1, x1, y, z0, x0, y, z0);
  mesh(b, p, color, [0, 0, 0], 0, o);
}

/** An opening in a wall: its middle along the wall's axis, its width, its head and its foot. */
export interface Hole { at: number; w: number; h: number; sill?: number }

/** A straight wall along X or Z from a0 to a1, its middle on `c`, with square openings right through. */
export function wall(b: Builder, axis: 'x' | 'z', c: number, a0: number, a1: number, h: number, t: number, color: number, holes: Hole[] = [], collide = true) {
  const put = (p: number, q: number, lo: number, hi: number) => {
    if (q - p < 0.01 || hi - lo < 0.01) return;
    if (axis === 'x') bx(b, p, q, lo, hi, c - t / 2, c + t / 2, color);
    else bx(b, c - t / 2, c + t / 2, lo, hi, p, q, color);
  };
  const block = (p: number, q: number) => {
    if (!collide || q - p < 0.05) return;
    if (axis === 'x') solid(b, p, q, c - t / 2, c + t / 2);
    else solid(b, c - t / 2, c + t / 2, p, q);
  };
  let from = a0, open = a0;
  for (const k of [...holes].sort((p, q) => p.at - q.at)) {
    const l = k.at - k.w / 2, r = k.at + k.w / 2;
    put(from, l, 0, h);
    put(l, r, k.h, h);
    if (k.sill) put(l, r, 0, k.sill);
    else { block(open, l); open = r; }
    from = r;
  }
  put(from, a1, 0, h);
  block(open, a1);
}

/** A skin of coursed blocks on a wall face; `openings` are left bare. */
export function stones(b: Builder, w: number, h: number, color: number, at: Vec3, facing: Facing, n: number, openings: WallOpening[] = [], seed = 3) {
  b.ashlar(w, h, 0, color, { at, facing, manner: 'block', course: 0.6, stone: 1.25, stones: n, seed, openings: openings.map((q) => ({ ...q, color: null, through: true })), ...Q });
}

const half = (a: number, r: number, n: number): Pt[] => Array.from({ length: n + 1 }, (_, i): Pt => [-Math.cos((i / n) * Math.PI) * a, Math.sin((i / n) * Math.PI) * r]);

/** A barrel vault along Z from z0 to z1, w over all, its crown r above y: a shell, or solid with `lid`. */
export function barrel(b: Builder, x: number, z0: number, z1: number, y: number, w: number, r: number, color: number, o: { t?: number; n?: number; lid?: boolean } = {}) {
  const t = o.t ?? 0.35, n = o.n ?? 10, out = half(w / 2, r, n);
  b.extrude(o.lid ? out : [...out, ...half(w / 2 - t, r - t, n).reverse()], z1 - z0, color, { at: [x, y, (z0 + z1) / 2], ...Q });
}

/** Part of a dome's shell (0 is +Z, a quarter turn is +X), its crown r * k above y. `eye` leaves a round opening. */
export function shell(b: Builder, at: Vec3, r: number, k: number, color: number, o: { start?: number; sweep?: number; segs?: number; eye?: number } = {}) {
  const e = o.eye ? Math.acos(o.eye / r) : Math.PI / 2;
  b.lathe(Array.from({ length: 6 }, (_, i): Pt => [Math.cos((i / 5) * e) * r, Math.sin((i / 5) * e) * r * k]), color, { at, segs: o.segs ?? 14, start: o.start ?? 0, sweep: o.sweep ?? Math.PI * 2, ...Q });
}

/** Round glasses in the shell of a dome as one piece: `rings` are [height in radians, how many]. Every third is of another colour if `second` is given. */
export function bullseyes(b: Builder, at: Vec3, r: number, k: number, rings: Pt[], colors: number[], o: { start?: number; sweep?: number; size?: number; glow?: boolean } = {}) {
  const bags = colors.map((): number[] => []), s0 = o.start ?? 0, sw = o.sweep ?? Math.PI * 2, s = o.size ?? 0.17;
  let c = 0;
  for (const [el, n] of rings) for (let i = 0; i < n; i++) {
    const a = s0 + ((i + 0.5) / n) * sw, p = bags[c++ % bags.length];
    const N = new THREE.Vector3(Math.sin(a) * Math.cos(el), Math.sin(el) / k, Math.cos(a) * Math.cos(el)).normalize();
    const C = new THREE.Vector3(Math.sin(a) * Math.cos(el) * r, Math.sin(el) * r * k, Math.cos(a) * Math.cos(el) * r).addScaledVector(N, 0.03);
    const U = new THREE.Vector3(Math.cos(a), 0, -Math.sin(a)), V = N.clone().cross(U);
    const v = (q: number) => C.clone().addScaledVector(U, Math.cos((q * Math.PI) / 3) * s).addScaledVector(V, Math.sin((q * Math.PI) / 3) * s);
    for (let j = 0; j < 6; j++) for (const w of [C, v(j), v(j + 1)]) p.push(w.x, w.y, w.z);
  }
  bags.forEach((p, i) => mesh(b, p, colors[i], at, 0, { glow: o.glow }));
}

/** A heap: fuel, ash, pressings. */
export function heap(b: Builder, at: Vec3, r: number, h: number, color: number) {
  b.lathe([[r, 0], [r * 0.82, h * 0.42], [r * 0.4, h * 0.85], [0, h]], color, { at, segs: 8, ...Q });
}

/** A small oil lamp on a bracket, with its pool of light on the floor below. */
export function oilLamp(b: Builder, at: Vec3, r = 2.4, floor = 0) {
  return b.loose(() => {
    b.cyl(0.1, 0.05, P.terracotta, { at, segs: 6, ...Q });
    b.cone(0.06, 0.15, P.windowLit, { at: [at[0], at[1] + 0.05, at[2]], segs: 5, ...Q });
    b.light([at[0], floor, at[2]], r, 0xffa850);
  });
}

/** A basin with a kerb, full of water. */
export function pool(b: Builder, x0: number, x1: number, z0: number, z1: number, y: number, h: number, kerb: number, t = 0.3) {
  bx(b, x0, x1, y, y + h, z1 - t, z1, kerb);
  bx(b, x0, x1, y, y + h, z0, z0 + t, kerb);
  bx(b, x0, x0 + t, y, y + h, z0 + t, z1 - t, kerb);
  bx(b, x1 - t, x1, y, y + h, z0 + t, z1 - t, kerb);
  floors(b, [[x0 + t, x1 - t, z0 + t, z1 - t]], y + h - 0.14, P.water, { mat: 'glass' });
}

/** A flat shape on the ground plan, given as (x, z) points, raised from y0 to y1. */
export function prism(b: Builder, pts: Pt[], y0: number, y1: number, color: number) {
  b.extrude(pts.map(([x, z]): Pt => [x, -z]), y1 - y0, color, { at: [0, (y0 + y1) / 2, 0], rot: [-Math.PI / 2, 0, 0], ...Q });
}

/** A barrel vault along X from x0 to x1, d over all, its crown r above y. */
export function barrelX(b: Builder, z: number, x0: number, x1: number, y: number, d: number, r: number, color: number, o: { t?: number; n?: number; lid?: boolean } = {}) {
  b.group({ at: [(x0 + x1) / 2, 0, z], rotY: Math.PI / 2 }, () => barrel(b, 0, -(x1 - x0) / 2, (x1 - x0) / 2, y, d, r, color, o));
}

/** Any triangles as one piece: a list of quads, each four corners in turn. */
export function quads(b: Builder, list: [Vec3, Vec3, Vec3, Vec3][], color: number, o: PieceOpts = {}) {
  const p: number[] = [];
  for (const [a, c, d, e] of list) for (const v of [a, c, d, a, d, e]) p.push(...v);
  mesh(b, p, color, [0, 0, 0], 0, o);
}

/** A ring of arch stones on a face: `r` the clear radius, the springing at `at`, two shades in turn. */
export function voussoirs(b: Builder, at: Vec3, facing: Facing, r: number, t: number, n: number, color: number, deep = 0.2, only: Pt = [0, n]) {
  b.group({ at, rotY: facingAngle(facing) }, () => {
    for (let i = only[0]; i < only[1]; i++) {
      const a0 = (i / n) * Math.PI, a1 = ((i + 1) / n) * Math.PI, p = (a: number, q: number): Pt => [-Math.cos(a) * q, Math.sin(a) * q];
      b.extrude([p(a0, r), p(a0, r + t), p(a1, r + t), p(a1, r)], deep, tint(color, i % 2 ? 0.02 : -0.02), Q);
    }
  });
}

/** Little brick or tile piers under a raised floor. */
export function pilae(b: Builder, x0: number, x1: number, z0: number, z1: number, h: number, color: number, step = 0.75) {
  const n = Math.max(1, Math.round((x1 - x0) / step)), m = Math.max(1, Math.round((z1 - z0) / step));
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) b.box(0.27, h, 0.27, tint(color, ((i + j) % 2) * 0.03), { at: [x0 + ((i + 0.5) * (x1 - x0)) / n, 0.02, z0 + ((j + 0.5) * (z1 - z0)) / m], ...Q });
}

/** A few puffs of smoke drifting off a flue. */
export function smoke(b: Builder, at: Vec3, r: number, color: number, n = 3, lean = 0.5) {
  return b.loose(() => {
    for (let i = 0; i < n; i++) b.sphere(r * (1 + i * 0.3), color, { at: [at[0] + i * lean * r * 2, at[1] + r * (0.6 + i * 1.5), at[2] - i * r * 0.3], segs: 6, ...Q });
  });
}

/** A furnace mouth in a wall face: brick arch, dark hole, fire, and its glow on the ground. */
export function stokeHole(b: Builder, at: Vec3, facing: Facing, w: number, h: number, brick: number) {
  rounds(b, [[0, 0, w + 0.5, h + 0.3]], 'arch', brick, at, facing, 0.03);
  rounds(b, [[0, 0, w, h]], 'arch', P.black, at, facing, 0.05);
  const a = facingAngle(facing), dx = Math.sin(a), dz = Math.cos(a);
  b.loose(() => { b.cone(w * 0.32, h * 0.5, 0xe58a3c, { at: [at[0] + dx * 0.12, at[1] + 0.04, at[2] + dz * 0.12], segs: 6, glow: true, ...Q }); });
  b.light([at[0] + dx * 1.2, 0.05, at[2] + dz * 1.2], 3, 0xff9440);
}
