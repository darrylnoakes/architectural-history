import * as THREE from 'three';
import { P, cow, mix, mulberry32, neem, tint, type Builder, type Vec3 } from '@ah/kit';

/*
 * Helpers of the fort lineage: a bag of triangles, walls drawn from a cross-section, cheap merlons
 * and arches, thatch, horses and small rooms. At the end is the station of the Company and the Raj,
 * whose ground, trees and church are shared by `cantonment` and `barracks`.
 */

export type Pt = [number, number];
export type Fr = (x: number, y: number, z: number) => Vec3;

/** A local frame at `o` turned `yaw` about the vertical: x to the right seen from outside, z outward. */
export function fr(o: Vec3, yaw = 0): Fr {
  const c = Math.cos(yaw), s = Math.sin(yaw);
  return (x, y, z) => [o[0] + c * x + s * z, o[1] + y, o[2] - s * x + c * z];
}

/** Triangles put together by hand and added as one piece. */
export class Bag {
  private p: number[] = [];
  tri(a: Vec3, b: Vec3, c: Vec3) {
    this.p.push(...a, ...b, ...c);
  }
  quad(a: Vec3, b: Vec3, c: Vec3, d: Vec3) {
    this.tri(a, b, c);
    this.tri(a, c, d);
  }
  /** A box in a frame, without its underside. */
  box(f: Fr, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) {
    this.quad(f(x0, y0, z1), f(x1, y0, z1), f(x1, y1, z1), f(x0, y1, z1));
    this.quad(f(x1, y0, z0), f(x0, y0, z0), f(x0, y1, z0), f(x1, y1, z0));
    this.quad(f(x1, y0, z1), f(x1, y0, z0), f(x1, y1, z0), f(x1, y1, z1));
    this.quad(f(x0, y0, z0), f(x0, y0, z1), f(x0, y1, z1), f(x0, y1, z0));
    this.quad(f(x0, y1, z1), f(x1, y1, z1), f(x1, y1, z0), f(x0, y1, z0));
  }
  /** A level rectangle. */
  flat(x0: number, x1: number, y: number, z0: number, z1: number) {
    this.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]);
  }
  add(b: Builder, color: number, o?: { at?: Vec3; rotY?: number; jitter?: boolean; glow?: boolean; mat?: 'matte' | 'glass' }) {
    if (!this.p.length) return;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.computeVertexNormals();
    b.add(g, color, { jitter: false, ...o });
  }
}

// ------------------------------------------------------------------ walls from a cross-section

export type SideName = '+z' | '+x' | '-z' | '-x';
export const RING: SideName[] = ['+z', '+x', '-z', '-x'];

/** The four sides of a rectangle with half-sides X, Z: the frame of each (z = 0 on the line) and its half-length. */
export function sideOf(X: number, Z: number, s: SideName, y = 0): { f: Fr; hl: number } {
  const i = RING.indexOf(s);
  const d = i % 2 ? X : Z;
  const yaw = (i * Math.PI) / 2;
  return { f: fr([Math.sin(yaw) * d, y, Math.cos(yaw) * d], yaw), hl: i % 2 ? Z : X };
}

/**
 * A wall round a rectangle, drawn from its cross-section `sec` ([outward, height] points, in order).
 * Corners are mitred. `gaps` leaves openings (from x0 to x1 along a side, x to the right seen from
 * outside), closed at their ends.
 */
export function ringWall(T: Bag, X: number, Z: number, sec: Pt[], o?: { sides?: SideName[]; gaps?: Partial<Record<SideName, Pt[]>> }) {
  for (const s of o?.sides ?? RING) {
    const { f, hl } = sideOf(X, Z, s);
    const gaps = (o?.gaps?.[s] ?? []).slice().sort((a, b) => a[0] - b[0]);
    const cuts: (number | null)[] = [null];
    for (const g of gaps) cuts.push(g[0], g[1]);
    cuts.push(null);
    for (let i = 0; i < cuts.length; i += 2) {
      const a = cuts[i], c = cuts[i + 1];
      const at = (end: number | null, sgn: number, p: Pt): Vec3 => f(end ?? sgn * (hl + p[0]), p[1], p[0]);
      for (let k = 0; k + 1 < sec.length; k++) T.quad(at(a, -1, sec[k]), at(c, 1, sec[k]), at(c, 1, sec[k + 1]), at(a, -1, sec[k + 1]));
      // the cut ends at a gap
      for (const [e, sgn] of [[a, -1], [c, 1]] as const) if (e !== null) for (let k = 1; k + 1 < sec.length; k++) T.tri(at(e, sgn, sec[0]), at(e, sgn, sec[k]), at(e, sgn, sec[k + 1]));
    }
  }
}

/** Merlons along a line from x0 to x1 in a frame, on height y: 'leaf' (pointed), 'round' or 'square'. 10 to 20 triangles each. */
export function merlons(T: Bag, f: Fr, x0: number, x1: number, y: number, o: { h: number; step: number; t?: number; z?: number; form?: 'leaf' | 'round' | 'square'; fill?: number }) {
  const n = Math.max(1, Math.round((x1 - x0) / o.step)), s = (x1 - x0) / n, t = (o.t ?? 0.5) / 2, z = o.z ?? 0;
  for (let i = 0; i < n; i++) merlon(T, (x, yy, zz) => f(x0 + (i + 0.5) * s + x, y + yy, z + zz), (s * (o.fill ?? 0.8)) / 2, o.h, t, o.form ?? 'leaf');
}

function merlon(T: Bag, f: Fr, a: number, h: number, t: number, form: 'leaf' | 'round' | 'square') {
  if (form === 'square') return T.box(f, -a, a, 0, h, -t, t);
  const pts: Pt[] = form === 'leaf' ? [[-a, 0], [a, 0], [a, h * 0.52], [0, h], [-a, h * 0.52]] : [[-a, 0], [a, 0], [a, h * 0.55], [a * 0.5, h * 0.95], [-a * 0.5, h * 0.95], [-a, h * 0.55]];
  for (const z of [t, -t]) for (let i = 1; i + 1 < pts.length; i++) T.tri(f(pts[0][0], pts[0][1], z), f(pts[i][0], pts[i][1], z), f(pts[i + 1][0], pts[i + 1][1], z));
  for (let i = 1; i < pts.length; i++) {
    const p = pts[i], q = pts[(i + 1) % pts.length];
    T.quad(f(p[0], p[1], t), f(p[0], p[1], -t), f(q[0], q[1], -t), f(q[0], q[1], t));
  }
}

/** Merlons round a bastion of radius r at (x, z), n of them, over `sweep` from `start` (0 is the front). */
export function merlonRing(T: Bag, x: number, z: number, y: number, r: number, n: number, o: { h: number; t?: number; form?: 'leaf' | 'round' | 'square'; start?: number; sweep?: number; fill?: number }) {
  const sweep = o.sweep ?? Math.PI * 2, s = (sweep * r) / n, t = (o.t ?? 0.5) / 2;
  for (let i = 0; i < n; i++) {
    const a = (o.start ?? 0) + ((i + 0.5) / n) * sweep;
    merlon(T, fr([x + Math.sin(a) * (r - t), y, z + Math.cos(a) * (r - t)], a), (s * (o.fill ?? 0.78)) / 2, o.h, t, o.form ?? 'leaf');
  }
}

/** Stones or bricks picked out on a wall: thin flat patches in two shades. `out(y)` is how far out the face stands at height y. */
export function patches(b: Builder, f: Fr, x0: number, x1: number, y0: number, y1: number, out: (y: number) => number, n: number, color: number, o?: { w?: number; h?: number; seed?: number; spread?: number }) {
  const rnd = mulberry32((o?.seed ?? 1) * 97 + n);
  const A = new Bag(), B = new Bag();
  const w = o?.w ?? 0.9, h = o?.h ?? 0.45;
  const rows = Math.max(1, Math.floor((y1 - y0) / h));
  for (let i = 0; i < n; i++) {
    const r = Math.floor(rnd() * rows), pw = w * (0.6 + rnd() * 0.8);
    const x = x0 + pw / 2 + rnd() * (x1 - x0 - pw), y = y0 + r * h, z = 0.03 + rnd() * 0.02;
    (rnd() < 0.5 ? A : B).quad(f(x - pw / 2, y + 0.03, out(y) + z), f(x + pw / 2, y + 0.03, out(y) + z), f(x + pw / 2, y + h - 0.03, out(y + h) + z), f(x - pw / 2, y + h - 0.03, out(y + h) + z));
  }
  const s = o?.spread ?? 0.045;
  A.add(b, tint(color, s));
  B.add(b, tint(color, -s));
}

// ------------------------------------------------------------------ arches

/**
 * A wall with n open arches from x0 to x1 in a frame (its face at z = 0, `t` thick behind), y0 to y1.
 * `both` draws the back face too. Cheap: about 22 triangles a bay, 34 with both faces.
 */
export function arches(T: Bag, f: Fr, x0: number, x1: number, y0: number, y1: number, n: number, o: { open: number; openH: number; shape?: 'round' | 'pointed' | 'segmental' | 'cusped'; t?: number; both?: boolean }) {
  const bay = (x1 - x0) / n, a = o.open / 2, t = o.t ?? 0.4, shape = o.shape ?? 'round';
  const curve: Pt[] = [];
  const rise = shape === 'round' ? a : shape === 'segmental' ? a * 0.36 : shape === 'cusped' ? a * 1.05 : a * 1.15;
  if (shape === 'cusped') {
    // five foils, each a single bent stroke
    for (let i = 0; i <= 10; i++) {
      const u = Math.PI - (i / 10) * Math.PI, k = i % 2 ? 1 : 0.86;
      curve.push([Math.cos(u) * a * (i === 0 || i === 10 ? 1 : k), Math.sin(u) * rise * (i === 5 ? 1.08 : k)]);
    }
  } else {
    const m = shape === 'round' ? 6 : 4;
    for (let i = 0; i <= m; i++) {
      const u = i / m;
      if (shape === 'round') curve.push([-Math.cos(u * Math.PI) * a, Math.sin(u * Math.PI) * rise]);
      else if (shape === 'segmental') curve.push([(u * 2 - 1) * a, rise * (1 - (u * 2 - 1) ** 2)]);
      else curve.push([(u * 2 - 1) * a, rise * (1 - Math.pow(Math.abs(u * 2 - 1), 1.7))]);
    }
  }
  const spring = y0 + o.openH - rise * (shape === 'cusped' ? 1.08 : 1);
  for (let i = 0; i < n; i++) {
    const c = x0 + (i + 0.5) * bay;
    const pts = curve.map(([x, y]) => [c + x, spring + y] as Pt);
    const line: Pt[] = [[c - a, y0], ...pts, [c + a, y0]];
    for (const z of o.both ? [0, -t] : [0]) {
      T.quad(f(c - bay / 2, y0, z), f(c - a, y0, z), f(c - a, y1, z), f(c - bay / 2, y1, z));
      T.quad(f(c + a, y0, z), f(c + bay / 2, y0, z), f(c + bay / 2, y1, z), f(c + a, y1, z));
      for (let k = 0; k + 1 < pts.length; k++) T.quad(f(pts[k][0], pts[k][1], z), f(pts[k + 1][0], pts[k + 1][1], z), f(pts[k + 1][0], y1, z), f(pts[k][0], y1, z));
    }
    for (let k = 0; k + 1 < line.length; k++) T.quad(f(line[k][0], line[k][1], 0), f(line[k][0], line[k][1], -t), f(line[k + 1][0], line[k + 1][1], -t), f(line[k + 1][0], line[k + 1][1], 0));
  }
}

/** A flat arched shape drawn on a wall (a blind arch, a doorway far off): 7 triangles against a `panel`'s 88. `f` puts z = 0 on the wall. */
export function blindArch(T: Bag, f: Fr, x: number, y: number, w: number, h: number, z = 0.04, zTop = z, round = false) {
  const a = w / 2, r = a * 1.15;
  const pts: Pt[] = round ? [[-a, 0], [a, 0], ...[0, 1, 2, 3, 4, 5, 6].map((i): Pt => [Math.cos((i * Math.PI) / 6) * a, h - a + Math.sin((i * Math.PI) / 6) * a])] : [[-a, 0], [a, 0], [a, h - r], [a * 0.72, h - r * 0.45], [0, h], [-a * 0.72, h - r * 0.45], [-a, h - r]];
  const at = (p: Pt): Vec3 => f(x + p[0], y + p[1], z + ((zTop - z) * p[1]) / h);
  for (let i = 1; i + 1 < pts.length; i++) T.tri(at(pts[0]), at(pts[i]), at(pts[i + 1]));
}

/** Square posts with two-stepped bracket arms four ways, at every crossing of xs and zs: 56 triangles each. */
export function bracketPosts(T: Bag, f: Fr, xs: number[], zs: number[], w: number, h: number, reach: number) {
  const a = w / 2;
  for (const x of xs) for (const z of zs) {
    T.box(f, x - a * 1.4, x + a * 1.4, 0, w, z - a * 1.4, z + a * 1.4);
    T.box(f, x - a, x + a, w, h, z - a, z + a);
    // each pair of arms is one flat-bottomed boat shape
    for (const cross of [false, true]) {
      const g: Fr = cross ? (u, v, k) => f(x + k, v, z + u) : (u, v, k) => f(x + u, v, z + k);
      const p: Pt[] = [[-a, h - 0.55], [a, h - 0.55], [reach, h - 0.2], [reach, h], [-reach, h], [-reach, h - 0.2]];
      for (const k of [-a * 0.8, a * 0.8]) for (let i = 1; i + 1 < p.length; i++) T.tri(g(p[0][0], p[0][1], k), g(p[i][0], p[i][1], k), g(p[i + 1][0], p[i + 1][1], k));
      for (const i of [1, 2, 4, 5]) {
        const q = p[(i + 1) % 6];
        T.quad(g(p[i][0], p[i][1], -a * 0.8), g(q[0], q[1], -a * 0.8), g(q[0], q[1], a * 0.8), g(p[i][0], p[i][1], a * 0.8));
      }
    }
  }
}

// ------------------------------------------------------------------ small buildings and life

/** A hipped roof of thatch over walls w × d, `at` the wall top: thick at the eave, about 16 triangles. */
export function thatch(b: Builder, w: number, d: number, rise: number, color: number, o: { at: Vec3; over?: number; thick?: number; ridge?: number; rotY?: number }) {
  const ov = o.over ?? 0.5, t = o.thick ?? 0.28;
  const W = w / 2 + ov, D = d / 2 + ov, drop = (ov * rise) / (Math.min(w, d) / 2);
  const long = w >= d, r = (o.ridge ?? Math.abs(w - d) * 1.05) / 2;
  const T = new Bag();
  const c: Vec3[] = [[-W, -drop, D], [W, -drop, D], [W, -drop, -D], [-W, -drop, -D]];
  const up = (v: Vec3): Vec3 => [v[0], v[1] + t, v[2]];
  const R1: Vec3 = long ? [-r, rise + t, 0] : [0, rise + t, r], R2: Vec3 = long ? [r, rise + t, 0] : [0, rise + t, -r];
  for (let i = 0; i < 4; i++) T.quad(c[i], c[(i + 1) % 4], up(c[(i + 1) % 4]), up(c[i]));
  const [p, q, s, u] = c.map(up);
  if (long) {
    T.quad(p, q, R2, R1);
    T.tri(q, s, R2);
    T.quad(s, u, R1, R2);
    T.tri(u, p, R1);
  } else {
    T.tri(p, q, R1);
    T.quad(q, s, R2, R1);
    T.tri(s, u, R2);
    T.quad(u, p, R1, R2);
  }
  T.quad(c[0], c[1], c[2], c[3]);
  T.add(b, color, { at: o.at, rotY: o.rotY, jitter: true });
}

/** A mud hut with a hipped thatch: walls w × d, door on local +Z. About 45 triangles. */
export function hut(b: Builder, w: number, d: number, at: Vec3, rotY = 0, o?: { h?: number; wall?: number; roof?: number }) {
  const h = o?.h ?? 2.1;
  b.group({ at, rotY }, () => {
    b.box(w, h, d, o?.wall ?? P.mudWall);
    b.panel(0.8, 1.7, P.oakDark, { at: [0, 0, d / 2], depth: 0.02 });
    thatch(b, w, d, Math.min(w, d) * 0.42, o?.roof ?? P.thatchOld, { at: [0, h, 0] });
  });
}

/** A flat-roofed block with a parapet; `doors` are x places on local +Z. */
export function flatBlock(b: Builder, w: number, h: number, d: number, wall: number, o: { at: Vec3; rotY?: number; doors?: number[]; doorH?: number; windows?: number[]; roof?: number; parapet?: number; door?: number }) {
  const p = o.parapet ?? 0.5;
  b.group({ at: o.at, rotY: o.rotY }, () => {
    b.box(w, h, d, wall);
    const T = new Bag();
    ringWall(T, w / 2 - 0.15, d / 2 - 0.15, [[-0.15, h], [-0.15, h + p], [0.15, h + p], [0.15, h]]);
    T.add(b, tint(wall, 0.02));
    b.box(w - 0.4, 0.05, d - 0.4, o.roof ?? tint(P.dungFloor, 0.03), { at: [0, h, 0] });
    for (const x of o.doors ?? []) b.panel(1.05, o.doorH ?? 2, o.door ?? P.oakDark, { at: [x, 0, d / 2], depth: 0.03 });
    for (const x of o.windows ?? []) b.panel(0.55, 0.7, P.windowDark, { at: [x, 1.2, d / 2], depth: 0.02 });
  });
}

/** A horse standing, nose to local +Z, about 1.5 m at the withers. About 80 triangles. */
export function horse(b: Builder, at: Vec3, rotY: number, color: number) {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      const B = new Bag(), f = fr([0, 0, 0]);
      B.box(f, -0.27, 0.27, 0.85, 1.45, -0.8, 0.75);
      for (const x of [-0.18, 0.18]) for (const z of [-0.68, 0.62]) B.box(f, x - 0.07, x + 0.07, 0, 0.9, z - 0.08, z + 0.08);
      B.quad([-0.27, 0.85, 0.75], [0.27, 0.85, 0.75], [0.27, 0.85, -0.8], [-0.27, 0.85, -0.8]);
      B.add(b, color);
      b.beam([0, 1.25, 0.6], [0, 1.95, 1.1], 0.24, 0.42, color, { jitter: false });
      b.beam([0, 2.0, 1.0], [0, 1.62, 1.55], 0.2, 0.24, tint(color, -0.03), { jitter: false });
      b.beam([0, 1.4, -0.8], [0, 0.7, -0.98], 0.1, 0.12, tint(color, -0.12), { jitter: false });
    });
  });
}

/** A few cows: [x, z, rotY] each; every other one lies down. */
export function cowsAt(b: Builder, list: [number, number, number][]) {
  list.forEach(([x, z, r], i) => cow(b, [x, 0, z], r, { lying: i % 2 === 1 }));
}

/** A round well: kerb r wide, dark water, and two posts with a beam to draw from. */
export function well(b: Builder, r: number, at: Vec3, color: number, o?: { posts?: boolean }) {
  b.group({ at }, () => {
    b.lathe([[r + 0.35, 0], [r + 0.35, 0.75], [r, 0.75], [r, 0.1]], color, { segs: 12 });
    b.cyl(r, 0.12, tint(P.water, -0.12), { segs: 12 });
    if (o?.posts !== false) {
      for (const x of [-r - 0.15, r + 0.15]) b.box(0.22, 2.4, 0.22, P.oakDark, { at: [x, 0, 0] });
      b.box(r * 2 + 0.9, 0.18, 0.18, P.oakDark, { at: [0, 2.3, 0] });
    }
  });
}

/** An oil torch or brazier on an iron stake, with its pool of light. */
export function torch(b: Builder, at: Vec3, h = 1.9, r = 4) {
  return b.loose(() => {
    b.group({ at }, () => {
      b.cyl(0.05, h, P.oakDark, { segs: 5 });
      b.cone(0.13, 0.34, P.windowLit, { at: [0, h, 0], segs: 5 });
      b.light([0, 0, 0], r, 0xff9c4a);
    });
  });
}

/** A field gun of the Company or the Mughals on its carriage, muzzle to local +Z. */
export function gun(b: Builder, at: Vec3, rotY: number) {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      b.beam([0, 0.95, -0.7], [0, 1.15, 1.1], 0.26, 0.26, P.bronze);
      b.beam([0, 0.85, 0.2], [0, 0.12, -1.7], 0.3, 0.2, P.oakDark);
      b.sym((s) => b.log(0.62, 0.1, P.oak, { at: [s * 0.55, 0, 0.1], segs: 10 }));
    });
  });
}

/** A solid flight `w` wide climbing h toward local -Z over `run`, its middle at the origin: 8 triangles a step. */
export function flight(b: Builder, w: number, h: number, run: number, n: number, color: number) {
  const T = new Bag(), a = w / 2, r = h / n, d = run / n;
  for (let i = 0; i < n; i++) {
    const z = run / 2 - i * d, y = i * r;
    T.quad([-a, y, z], [a, y, z], [a, y + r, z], [-a, y + r, z]);
    T.quad([-a, y + r, z], [a, y + r, z], [a, y + r, z - d], [-a, y + r, z - d]);
    for (const s of [-a, a]) T.quad([s, 0, z], [s, 0, z - d], [s, y + r, z - d], [s, y + r, z]);
  }
  T.quad([-a, 0, -run / 2], [a, 0, -run / 2], [a, h, -run / 2], [-a, h, -run / 2]);
  T.add(b, color);
}

/** A broad mound of earth or rubble, `h` high over an ellipse, flat underneath. */
export function mound(b: Builder, rx: number, rz: number, h: number, color: number, at: Vec3, seed = 1) {
  const rnd = mulberry32(seed * 31 + 7), T = new Bag(), n = 9;
  const ring = (k: number, y: number) => Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2, j = k * (0.85 + rnd() * 0.3);
    return [Math.sin(a) * rx * j, y * (k === 1 ? 1 : 0.8 + rnd() * 0.4), Math.cos(a) * rz * j] as Vec3;
  });
  const A = ring(1, 0), B = ring(0.55, h * 0.7), top: Vec3 = [0, h, 0];
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    T.quad(A[i], A[j], B[j], B[i]);
    T.tri(B[i], B[j], top);
  }
  T.add(b, color, { at });
}

// ------------------------------------------------------------------ the station: shared by `cantonment` and `barracks`

/** Where things stand on the station's ground (96 × 78 m, centred on the origin). */
export const STATION = {
  X: 48,
  Z: 39,
  /** The church: its middle, with its door at +Z. */
  church: [29, 20] as Pt,
  /** The parade ground: x0, x1, z0, z1. */
  parade: [-45, 14, 7, 32] as [number, number, number, number],
  flag: [-15.5, 11] as Pt,
};

/** The ground both stations share: parade ground, roads, the oldest trees, flagstaff and gun. */
export function stationGround(b: Builder) {
  const [x0, x1, z0, z1] = STATION.parade;
  b.box(x1 - x0, 0.05, z1 - z0, mix(P.earth, P.sand, 0.35), { at: [(x0 + x1) / 2, 0, (z0 + z1) / 2], jitter: false });
  const road = mix(P.gravel, P.earth, 0.45);
  b.box(94, 0.07, 3.6, road, { at: [0, 0, 35.2], jitter: false });
  b.box(3.4, 0.06, 62, road, { at: [17.5, 0, 2.6], jitter: false });
  // the flagstaff on a stepped base, with a gun beside it
  const [fx, fz] = STATION.flag;
  b.cyl(1.5, 0.35, P.chunam, { at: [fx, 0, fz], segs: 8 });
  b.cyl(0.9, 0.7, P.chunam, { at: [fx, 0, fz], segs: 8 });
  b.cyl(0.12, 11, P.whitewash, { at: [fx, 0.7, fz], rTop: 0.06, segs: 6 });
  gun(b, [fx + 4, 0.05, fz], 0);
  // the neems along the road, the parade ground and the church
  for (const [x, h, i] of [[-43, 10, 1], [-31, 11, 2], [-3, 10.5, 4], [9, 9.5, 5]] as const) neem(b, h, [x, 0, 32.9], { seed: i });
  neem(b, 11, [44.2, 0, 4], { seed: 6 });
  neem(b, 10, [19.8, 0, 8.6], { seed: 7 });
}

/** The garrison church of 1856: plastered brick, round-headed windows, an Italian bell-tower and its graves. */
export function garrisonChurch(b: Builder) {
  const [cx, cz] = STATION.church;
  const wall = mix(P.chunam, P.pwdYellow, 0.28), trim = P.chunam;
  const W = 10.4, D = 19, H = 7.4;
  b.group({ at: [cx, 0, cz] }, () => {
    b.box(W + 1, 0.6, D + 1, tint(P.lakhauri, 0.02));
    b.box(W, H, D, wall, { at: [0, 0.6, 0] });
    b.box(W + 0.5, 0.4, D + 0.5, trim, { at: [0, 0.6 + H - 0.4, 0] });
    b.gable(W + 0.2, D + 0.2, 2.5, P.khaprail, { at: [0, 0.6 + H, 0], ridge: 'z', overhang: 0.3, wall, thick: 0.18 });
    b.panel(1.5, 1.5, P.windowDark, { at: [0, 0.6 + H + 0.35, D / 2 + 0.1], shape: 'circle' });
    const FR = new Bag(), GL = new Bag();
    // side walls: pilasters, and a tall round-headed window in every bay
    b.sym((s) => {
      for (let i = 0; i < 5; i++) {
        const z = -7.4 + i * 3.7;
        const wf = fr([(s * W) / 2, 2.1, z], (s * Math.PI) / 2);
        blindArch(FR, wf, 0, -0.18, 1.7, 4.25, 0.03, 0.03, true);
        blindArch(GL, wf, 0, 0, 1.25, 3.85, 0.07, 0.07, true);
        FR.box(wf, -0.04, 0.04, 0, 3.8, 0, 0.1);
        if (i < 4) b.box(0.26, H - 0.4, 0.6, trim, { at: [s * (W / 2 + 0.08), 0.6, z + 1.85] });
      }
    });
    // the apse with the altar, at the east end
    b.lathe([[3.1, 0], [3.1, 6.1], [3.35, 6.1], [3.35, 6.5], [0, 8]], wall, { at: [0, 0.6, -D / 2], segs: 8, start: Math.PI / 2, sweep: Math.PI });
    b.panel(1.2, 3, P.windowDark, { at: [0, 2.4, -D / 2 - 2.88], facing: '-z', shape: 'round' });
    // the west front: a door in a porch of three round arches
    const T = new Bag();
    arches(T, fr([0, 0.6, D / 2 + 2.8]), -3.9, 3.9, 0, 4.3, 3, { open: 1.8, openH: 3.4, t: 0.45, both: true });
    for (const s of [1, -1]) arches(T, fr([s * 3.9, 0.6, D / 2 + 1.4], (s * Math.PI) / 2), -1.4, 1.4, 0, 4.3, 1, { open: 1.7, openH: 3.4, t: 0.45, both: true });
    T.add(b, wall);
    b.box(8.3, 0.35, 3.1, trim, { at: [0, 4.9, D / 2 + 1.45] });
    b.box(8.6, 0.6, 3.6, tint(P.lakhauri, 0.02), { at: [0, 0, D / 2 + 1.6] });
    b.stairs(4, 0.6, 1.2, 4, P.dholpurBeige, { at: [0, 0, D / 2 + 4] });
    b.panel(2, 3.1, P.doorGreen, { at: [0, 0.6, D / 2], shape: 'round' });
    // the campanile, beside the front
    const tx = -W / 2 - 2.3, tz = D / 2 - 2.6, tw = 4.0;
    b.box(tw + 0.7, 1.2, tw + 0.7, trim, { at: [tx, 0, tz] });
    b.box(tw, 14.6, tw, wall, { at: [tx, 1.2, tz] });
    for (const y of [6.2, 11, 15.4]) b.box(tw + 0.4, 0.35, tw + 0.4, trim, { at: [tx, y, tz] });
    for (const [face, dx, dz] of [['+z', 0, 1], ['-z', 0, -1], ['+x', 1, 0], ['-x', -1, 0]] as const)
      for (const y of face === '+x' ? [12.2] : [2.4, 7.6, 12.2]) {
        const wf = fr([tx + (dx * tw) / 2, y, tz + (dz * tw) / 2], Math.atan2(dx, dz));
        blindArch(FR, wf, 0, -0.12, 1.25, 2.5, 0.03, 0.03, true);
        blindArch(GL, wf, 0, 0, 0.9, 2.2, 0.07, 0.07, true);
      }
    FR.add(b, trim);
    GL.add(b, P.windowDark);
    const B = new Bag();
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      arches(B, fr([tx + Math.sin(a) * (tw / 2), 15.75, tz + Math.cos(a) * (tw / 2)], a), -tw / 2, tw / 2, 0, 3.7, 3, { open: 0.86, openH: 2.9, t: 0.4, both: true });
    }
    B.add(b, wall);
    b.box(tw + 0.9, 0.35, tw + 0.9, trim, { at: [tx, 19.45, tz] });
    b.pyramid(tw + 0.7, tw + 0.7, 1.7, P.khaprail, { at: [tx, 19.8, tz] });
    b.box(0.12, 1.5, 0.12, P.iron, { at: [tx, 21.3, tz] });
    b.box(0.8, 0.12, 0.12, P.iron, { at: [tx, 22.2, tz] });
  });
  // the graves: brick tombs in lime plaster, on the side away from the road
  const rnd = mulberry32(1856);
  for (let i = 0; i < 9; i++) {
    const x = 39.5 + (i % 3) * 2.8, z = 14 + Math.floor(i / 3) * 5;
    b.box(1, 0.45, 2.1, P.limewashOld, { at: [x, 0, z] });
    if (rnd() < 0.45) b.cyl(0.32, 1.7, P.chunam, { at: [x, 0.45, z], rTop: 0.12, segs: 4 });
    else b.box(0.75, 0.3, 1.75, P.chunam, { at: [x, 0.45, z] });
  }
  b.collider(W + 1, D + 3, { at: [cx, 0, cz - 1] });
  b.collider(4.7, 4.7, { at: [cx - W / 2 - 2.3, 0, cz + D / 2 - 2.6] });
}
