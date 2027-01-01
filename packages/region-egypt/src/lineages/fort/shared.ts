import * as THREE from 'three';
import { P, mulberry32, tint, type Builder, type Vec3 } from '@ah/kit';

/*
 * Helpers of the fort lineage: a bag of triangles, walls drawn from a cross-section (round a
 * rectangle or along any line), projecting towers, cheap merlons, rows of flat-roofed rooms, and the
 * soldiers' things: horses, guns, tents, torches.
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
  /** A box in a frame, without its underside: 10 triangles. */
  box(f: Fr, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) {
    this.quad(f(x0, y0, z1), f(x1, y0, z1), f(x1, y1, z1), f(x0, y1, z1));
    this.quad(f(x1, y0, z0), f(x0, y0, z0), f(x0, y1, z0), f(x1, y1, z0));
    this.quad(f(x1, y0, z1), f(x1, y0, z0), f(x1, y1, z0), f(x1, y1, z1));
    this.quad(f(x0, y0, z0), f(x0, y0, z1), f(x0, y1, z1), f(x0, y1, z0));
    this.quad(f(x0, y1, z1), f(x1, y1, z1), f(x1, y1, z0), f(x0, y1, z0));
  }
  /** A flat rectangle standing on a wall face, `z` in front of it. */
  pane(f: Fr, x: number, y: number, w: number, h: number, z = 0.03) {
    this.quad(f(x - w / 2, y, z), f(x + w / 2, y, z), f(x + w / 2, y + h, z), f(x - w / 2, y + h, z));
  }
  /** A level rectangle. */
  flat(x0: number, x1: number, y: number, z0: number, z1: number) {
    this.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]);
  }
  add(b: Builder, color: number, o?: { at?: Vec3; rotY?: number; jitter?: boolean; glow?: boolean }) {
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
export function sideOf(X: number, Z: number, s: SideName, y = 0): { f: Fr; hl: number; yaw: number } {
  const i = RING.indexOf(s);
  const d = i % 2 ? X : Z;
  const yaw = (i * Math.PI) / 2;
  return { f: fr([Math.sin(yaw) * d, y, Math.cos(yaw) * d], yaw), hl: i % 2 ? Z : X, yaw };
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
      for (const [e, sgn] of [[a, -1], [c, 1]] as const) if (e !== null) for (let k = 1; k + 1 < sec.length; k++) T.tri(at(e, sgn, sec[0]), at(e, sgn, sec[k]), at(e, sgn, sec[k + 1]));
    }
  }
}

/** The points of a line moved `d` outward (to the left of its direction seen from above), each corner mitred. */
export function offsetLine(pts: Pt[], d: number): Pt[] {
  const n = pts.length;
  const nor = (a: Pt, b: Pt): Pt => {
    const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz);
    return [-dz / l, dx / l];
  };
  return pts.map((p, i) => {
    const a = i > 0 ? nor(pts[i - 1], p) : null, c = i + 1 < n ? nor(p, pts[i + 1]) : null;
    if (!a || !c) {
      const m = (a ?? c)!;
      return [p[0] + m[0] * d, p[1] + m[1] * d];
    }
    const mx = a[0] + c[0], mz = a[1] + c[1], l = Math.hypot(mx, mz), k = Math.min(1.6, 2 / l);
    return [p[0] + (mx / l) * d * k, p[1] + (mz / l) * d * k];
  });
}

/** A bank or wall along an open line of points, from a cross-section as in `ringWall`; its two ends are closed. */
export function lineWall(T: Bag, pts: Pt[], sec: Pt[]) {
  const rows = sec.map(([d, y]) => offsetLine(pts, d).map(([x, z]): Vec3 => [x, y, z]));
  for (let k = 0; k + 1 < rows.length; k++) for (let i = 0; i + 1 < pts.length; i++) T.quad(rows[k][i], rows[k][i + 1], rows[k + 1][i + 1], rows[k + 1][i]);
  for (const i of [0, pts.length - 1]) for (let k = 1; k + 1 < rows.length; k++) T.tri(rows[0][i], rows[k][i], rows[k + 1][i]);
}

/** Merlons along a line from x0 to x1 in a frame, on height y: 'square' 10 triangles each, 'stepped' 20. */
export function merlons(T: Bag, f: Fr, x0: number, x1: number, y: number, o: { h: number; step: number; t?: number; z?: number; form?: 'square' | 'stepped'; fill?: number }) {
  const n = Math.max(1, Math.round((x1 - x0) / o.step)), s = (x1 - x0) / n, t = (o.t ?? 0.5) / 2, z = o.z ?? 0, a = (s * (o.fill ?? 0.6)) / 2;
  for (let i = 0; i < n; i++) {
    const x = x0 + (i + 0.5) * s;
    if (o.form === 'stepped') {
      T.box(f, x - a, x + a, y, y + o.h * 0.55, z - t, z + t);
      T.box(f, x - a * 0.48, x + a * 0.48, y + o.h * 0.55, y + o.h, z - t, z + t);
    } else T.box(f, x - a, x + a, y, y + o.h, z - t, z + t);
  }
}

/** Merlons round the four edges of a rectangle of half-sides X, Z. */
export function merlonBox(T: Bag, c: Vec3, X: number, Z: number, o: { h: number; n: number; t?: number; form?: 'square' | 'stepped' }) {
  const t = o.t ?? 0.45;
  for (const s of RING) {
    const { hl, yaw } = sideOf(X, Z, s), d = (s === '+z' || s === '-z' ? Z : X) - t / 2;
    merlons(T, fr([c[0] + Math.sin(yaw) * d, c[1], c[2] + Math.cos(yaw) * d], yaw), -hl, hl, 0, { h: o.h, step: (hl * 2) / o.n, t, form: o.form });
  }
}

/**
 * A round-fronted tower standing out from a wall: `f` has z = 0 on the wall face, the tower is centred on
 * x, of radius r, its sides running `back` metres into the wall and `out` metres straight before the
 * half circle. About 40 triangles. `y0` and `y1` allow a foot of another colour.
 */
export function uTower(T: Bag, f: Fr, x: number, r: number, y0: number, y1: number, o?: { out?: number; back?: number; lean?: number; lid?: boolean; segs?: number; grow?: number }) {
  const n = o?.segs ?? 8, out = o?.out ?? 0, lean = o?.lean ?? 0.02, g = o?.grow ?? 0;
  const plan = (y: number): Vec3[] => {
    const k = r + g - lean * y;
    const p: Vec3[] = [f(x - k, y, -(o?.back ?? 1))];
    for (let i = 0; i <= n; i++) {
      const a = -Math.PI / 2 + (i / n) * Math.PI;
      p.push(f(x + Math.sin(a) * k, y, out + Math.cos(a) * k));
    }
    p.push(f(x + k, y, -(o?.back ?? 1)));
    return p;
  };
  const A = plan(y0), B = plan(y1);
  for (let i = 0; i + 1 < A.length; i++) T.quad(A[i], A[i + 1], B[i + 1], B[i]);
  T.quad(A[A.length - 1], A[0], B[0], B[B.length - 1]);
  if (o?.lid !== false) for (let i = 1; i + 1 < B.length; i++) T.tri(B[0], B[i], B[i + 1]);
}

/** Merlons round the half circle of such a tower. */
export function uMerlons(T: Bag, f: Fr, x: number, r: number, y: number, n: number, o: { h: number; t?: number; out?: number }) {
  const t = o.t ?? 0.45, w = ((Math.PI * r) / n) * 0.3;
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + ((i + 0.5) / n) * Math.PI, c = Math.cos(a), s = Math.sin(a), out = o.out ?? 0;
    T.box((u, v, k) => f(x + s * (r - t / 2 + k) + c * u, y + v, out + c * (r - t / 2 + k) - s * u), -w, w, 0, o.h, -t / 2, t / 2);
  }
}

// ------------------------------------------------------------------ arches

/** A wall with n open arches from x0 to x1 in a frame (its face at z = 0, `t` thick behind), y0 to y1. About 22 triangles a bay. */
export function arches(T: Bag, f: Fr, x0: number, x1: number, y0: number, y1: number, n: number, o: { open: number; openH: number; shape?: 'round' | 'pointed' | 'segmental'; t?: number; both?: boolean }) {
  const bay = (x1 - x0) / n, a = o.open / 2, t = o.t ?? 0.4, shape = o.shape ?? 'round';
  const rise = shape === 'round' ? a : shape === 'segmental' ? a * 0.36 : a * 1.15, m = shape === 'round' ? 6 : 4;
  const curve: Pt[] = [];
  for (let i = 0; i <= m; i++) {
    const u = (i / m) * 2 - 1;
    if (shape === 'round') curve.push([-Math.cos((i / m) * Math.PI) * a, Math.sin((i / m) * Math.PI) * rise]);
    else if (shape === 'segmental') curve.push([u * a, rise * (1 - u * u)]);
    else curve.push([u * a, rise * (1 - Math.pow(Math.abs(u), 1.7))]);
  }
  const spring = y0 + o.openH - rise;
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

// ------------------------------------------------------------------ rooms

export interface BlockOpts {
  at: Vec3;
  rotY?: number;
  /** x places of doors and [x, sill] of small windows on local +Z. */
  doors?: number[];
  doorW?: number;
  doorH?: number;
  doorColor?: number;
  windows?: Pt[];
  parapet?: number;
  roof?: number;
  /** Cross walls showing as low ridges on the roof, at these x places. */
  ribs?: number[];
  lean?: number;
}

/** A flat-roofed block of mud or plaster with a parapet, its walls leaning a little. 26 triangles and 2 for each opening. */
export function block(b: Builder, w: number, h: number, d: number, wall: number, o: BlockOpts) {
  const p = o.parapet ?? 0.45, H = h + p, e = (o.lean ?? 0.02) * H, t = 0.3;
  const T = new Bag(), D = new Bag(), W = new Bag(), R = new Bag(), K = new Bag();
  const X = w / 2, Z = d / 2;
  ringWall(T, X, Z, [[0, 0], [-e, H], [-e - t, H], [-e - t, h]]);
  R.flat(-X + e + t, X - e - t, h, -Z + e + t, Z - e - t);
  for (const x of o.ribs ?? []) K.box(fr([0, h, 0]), x - 0.13, x + 0.13, 0, 0.14, -Z + e + t, Z - e - t);
  const lean = o.lean ?? 0.02, f = fr([0, 0, Z]);
  const slab = (B: Bag, x: number, y: number, ww: number, hh: number) => B.quad(f(x - ww / 2, y, 0.035 - lean * y), f(x + ww / 2, y, 0.035 - lean * y), f(x + ww / 2, y + hh, 0.035 - lean * (y + hh)), f(x - ww / 2, y + hh, 0.035 - lean * (y + hh)));
  for (const x of o.doors ?? []) slab(D, x, 0, o.doorW ?? 0.95, o.doorH ?? 1.85);
  for (const [x, y] of o.windows ?? []) slab(W, x, y, 0.45, 0.4);
  const q = { at: o.at, rotY: o.rotY };
  T.add(b, wall, { ...q, jitter: true });
  R.add(b, o.roof ?? tint(wall, -0.05), q);
  K.add(b, tint(o.roof ?? tint(wall, -0.05), 0.035), q);
  D.add(b, o.doorColor ?? tint(P.palmLog, -0.22), q);
  W.add(b, tint(P.nileMud, -0.2), q);
}

/** Things that lie about on a lived-on roof or in a yard: a mat, jars, a stack of fuel. About 90 triangles. */
export function clutter(b: Builder, at: Vec3, rotY = 0) {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      b.box(1.7, 0.04, 1, P.reedMat, { at: [0, 0, 0] });
      for (const x of [1.3, 1.75]) b.lathe([[0.1, 0], [0.24, 0.35], [0.12, 0.6], [0.15, 0.66]], P.terracotta, { at: [x, 0, 0.1], segs: 6 });
      b.box(0.9, 0.5, 0.5, tint(P.palmLog, 0.04), { at: [-1.5, 0, 0] });
    });
  });
}

/** A domed mud bread oven with a glowing mouth. About 40 triangles. */
export function oven(b: Builder, at: Vec3, rotY = 0, r = 0.75) {
  b.group({ at, rotY }, () => {
    b.lathe([[r, 0], [r * 0.95, r * 0.6], [r * 0.55, r * 1.15], [0, r * 1.3]], P.mudBrickEgypt, { segs: 8 });
    b.panel(r * 0.6, r * 0.55, tint(P.brickOrange, -0.1), { at: [0, 0.08, r * 0.93], depth: 0.03, glow: true });
    b.light([0, 0, r + 0.5], 2.6, 0xff8c40);
  });
}

// ------------------------------------------------------------------ the garrison's things

/** A horse standing, nose to local +Z, about 1.45 m at the withers. About 80 triangles. */
export function horse(b: Builder, at: Vec3, rotY: number, color: number) {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      const B = new Bag(), f = fr([0, 0, 0]);
      B.box(f, -0.25, 0.25, 0.85, 1.4, -0.75, 0.7);
      for (const x of [-0.16, 0.16]) for (const z of [-0.64, 0.58]) B.box(f, x - 0.065, x + 0.065, 0, 0.88, z - 0.075, z + 0.075);
      B.quad([-0.25, 0.85, 0.7], [0.25, 0.85, 0.7], [0.25, 0.85, -0.75], [-0.25, 0.85, -0.75]);
      B.add(b, color);
      b.beam([0, 1.2, 0.55], [0, 1.88, 1.02], 0.22, 0.4, color, { jitter: false });
      b.beam([0, 1.93, 0.92], [0, 1.56, 1.45], 0.18, 0.22, tint(color, -0.03), { jitter: false });
      b.beam([0, 1.35, -0.75], [0, 0.68, -0.92], 0.1, 0.12, tint(color, -0.12), { jitter: false });
    });
  });
}

/** An oil torch on a stake, with its pool of light. */
export function torch(b: Builder, at: Vec3, h = 1.9, r = 4) {
  b.group({ at }, () => {
    b.cyl(0.05, h, P.palmLog, { segs: 5 });
    b.loose(() => b.cone(0.13, 0.34, P.windowLit, { at: [0, h, 0], segs: 5 }));
    b.light([0, 0, 0], r, 0xff9c4a);
  });
}

/** A gun of about 1800 on a two-wheeled wooden carriage, muzzle to local +Z. About 120 triangles. */
export function gun(b: Builder, at: Vec3, rotY: number) {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      b.beam([0, 0.98, -0.7], [0, 1.12, 1.15], 0.26, 0.26, P.bronze);
      b.beam([0, 0.85, 0.2], [0, 0.12, -1.6], 0.3, 0.2, P.palmLog);
      b.sym((s) => b.log(0.62, 0.1, tint(P.palmLog, -0.06), { at: [s * 0.55, 0, 0.1], segs: 10 }));
    });
  });
}

/** A ridge tent, its open end at local +Z. About 20 triangles. */
export function ridgeTent(b: Builder, w: number, d: number, h: number, at: Vec3, rotY = 0, color: number = P.linenSail) {
  return b.loose(() => {
    const T = new Bag(), D = new Bag(), a = w / 2, z = d / 2;
    T.quad([-a, 0, z], [-a, 0, -z], [0, h, -z], [0, h, z]);
    T.quad([a, 0, z], [a, 0, -z], [0, h, -z], [0, h, z]);
    T.tri([-a, 0, -z], [a, 0, -z], [0, h, -z]);
    T.tri([-a, 0, z], [-a * 0.42, 0, z], [0, h, z]);
    T.tri([a, 0, z], [a * 0.42, 0, z], [0, h, z]);
    D.tri([-a * 0.42, 0, z - 0.03], [a * 0.42, 0, z - 0.03], [0, h, z - 0.03]);
    T.add(b, color, { at, rotY, jitter: true });
    D.add(b, tint(P.nileMud, -0.12), { at, rotY });
  });
}

/** A round bell tent with one pole, its flap towards local +Z. About 24 triangles. */
export function bellTent(b: Builder, r: number, h: number, at: Vec3, rotY = 0, color: number = P.linenSail) {
  return b.loose(() => {
    b.lathe([[r, 0], [r * 0.97, 0.45], [0.05, h]], color, { at, rotY, segs: 10 });
    const T = new Bag();
    T.tri([-0.4, 0, r + 0.02], [0.4, 0, r + 0.02], [0, 1.5, r * 0.62]);
    T.add(b, tint(P.nileMud, -0.12), { at, rotY });
  });
}

/** A shallow scatter of flat patches on a wall: stones or bricks where the plaster has gone. `out(y)` is where the face stands at height y. */
export function patches(b: Builder, f: Fr, x0: number, x1: number, y0: number, y1: number, out: (y: number) => number, n: number, color: number, o?: { w?: number; h?: number; seed?: number; spread?: number }) {
  const rnd = mulberry32((o?.seed ?? 1) * 97 + n);
  const A = new Bag(), B = new Bag();
  const w = o?.w ?? 0.9, h = o?.h ?? 0.4, rows = Math.max(1, Math.floor((y1 - y0) / h));
  for (let i = 0; i < n; i++) {
    const r = Math.floor(rnd() * rows), pw = w * (0.6 + rnd() * 0.8);
    const x = x0 + pw / 2 + rnd() * (x1 - x0 - pw), y = y0 + r * h, z = 0.03 + rnd() * 0.02;
    (rnd() < 0.5 ? A : B).quad(f(x - pw / 2, y + 0.03, out(y) + z), f(x + pw / 2, y + 0.03, out(y) + z), f(x + pw / 2, y + h - 0.03, out(y + h) + z), f(x - pw / 2, y + h - 0.03, out(y + h) + z));
  }
  const s = o?.spread ?? 0.045;
  A.add(b, tint(color, s));
  B.add(b, tint(color, -s));
}

/** A round well with a kerb and dark water low inside, a beam on two posts over it. About 110 triangles. */
export function well(b: Builder, r: number, at: Vec3, color: number, o?: { posts?: boolean; h?: number }) {
  const h = o?.h ?? 0.8;
  b.group({ at }, () => {
    b.lathe([[r + 0.4, 0], [r + 0.35, h], [r, h], [r, 0.1]], color, { segs: 12 });
    b.cyl(r, 0.1, tint(P.nileMud, -0.22), { segs: 12 });
    if (o?.posts !== false) {
      for (const x of [-r - 0.15, r + 0.15]) b.box(0.2, 2.3, 0.2, P.palmLog, { at: [x, 0, 0] });
      b.box(r * 2 + 0.9, 0.16, 0.16, P.palmLog, { at: [0, 2.2, 0] });
    }
  });
}

/** A solid stair along local +X: from the ground at x = 0 up to h at x = run, `w` deep (z from 0 to -w). 6 triangles a step. */
export function wallStair(T: Bag, f: Fr, run: number, h: number, w: number, n = 8) {
  for (let i = 0; i < n; i++) {
    const x0 = (run * i) / n, x1 = (run * (i + 1)) / n, y0 = (h * i) / n, y1 = (h * (i + 1)) / n;
    T.quad(f(x0, y0, 0), f(x0, y0, -w), f(x0, y1, -w), f(x0, y1, 0));
    T.quad(f(x0, y1, 0), f(x1, y1, 0), f(x1, y1, -w), f(x0, y1, -w));
    T.quad(f(x0, 0, 0), f(x1, 0, 0), f(x1, y1, 0), f(x0, y1, 0));
  }
  T.quad(f(run, 0, 0), f(run, 0, -w), f(run, h, -w), f(run, h, 0));
}
