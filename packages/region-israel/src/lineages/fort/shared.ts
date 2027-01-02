import * as THREE from 'three';
import { P, tint, type Builder, type Vec3 } from '@ah/kit';

/*
 * Helpers of the fort lineage: a bag of triangles, walls drawn from a cross-section round a rectangle,
 * merlons, rows of arches, low plastered domes, and the garrison's things. (The first of them follow the
 * Egyptian fort's helpers.)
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
  /** Take in another bag, moved by `c`. */
  join(o: Bag, c: Vec3) {
    for (let i = 0; i < o.p.length; i += 3) this.p.push(o.p[i] + c[0], o.p[i + 1] + c[1], o.p[i + 2] + c[2]);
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

/** A flat-topped block with a parapet standing round its roof. `sec` leans the wall in by `lean` a metre. 34 triangles. */
export function tower(T: Bag, c: Vec3, X: number, Z: number, h: number, parapet: number, o?: { lean?: number; t?: number }) {
  const e = (o?.lean ?? 0) * (h + parapet), t = o?.t ?? 0.45;
  const U = new Bag();
  ringWall(U, X, Z, [[0, 0], [-e, h + parapet], [-e - t, h + parapet], [-e - t, h]]);
  U.flat(-X + e + t, X - e - t, h, -Z + e + t, Z - e - t);
  T.join(U, c);
}

/** The low plastered swelling of a cross vault under a flat roof. About 40 triangles. */
export function swell(b: Builder, r: number, at: Vec3, color: number, rise = 0.42) {
  b.lathe([[r, 0], [r * 0.62, r * rise * 0.76], [0, r * rise]], color, { at, segs: 8, jitter: false });
}

/** A torch or cresset on a wall or stake: the flame at `at`, its light on the ground below. */
export function flame(b: Builder, at: Vec3, r = 4) {
  return b.loose(() => {
    b.beam([at[0], at[1] - 0.45, at[2]], [at[0], at[1] + 0.05, at[2]], 0.09, 0.09, P.cedarBeam, { jitter: false });
    b.cone(0.13, 0.36, P.windowLit, { at, segs: 5 });
    b.light([at[0], 0, at[2]], r, 0xff9c4a);
  });
}

/** Fallen masonry: a low heap of blocks. About 40 triangles and 10 a block. */
export function rubble(b: Builder, x: number, z: number, r: number, n: number, color: number, h = 0.7) {
  const H = new Bag(), T = new Bag(), m = 9, ring: Vec3[] = [], in1: Vec3[] = [];
  for (let i = 0; i < m; i++) {
    const a = (i / m) * Math.PI * 2, e = r * b.range(0.85, 1.25), k = r * b.range(0.35, 0.6);
    ring.push([x + Math.sin(a) * e, -0.02, z + Math.cos(a) * e]);
    in1.push([x + Math.sin(a) * k, h * b.range(0.55, 0.85), z + Math.cos(a) * k]);
  }
  for (let i = 0; i < m; i++) { const k = (i + 1) % m; H.quad(ring[i], ring[k], in1[k], in1[i]); H.tri(in1[i], in1[k], [x, h * 0.9, z]); }
  H.add(b, tint(color, -0.07));
  for (let i = 0; i < n; i++) {
    const a = b.rand() * 6.28, d = r * Math.sqrt(b.rand()) * 0.95, s = b.range(0.2, 0.48), y = Math.max(-0.05, h * 0.85 * (1 - d / r));
    T.box(fr([x + Math.sin(a) * d, y, z + Math.cos(a) * d], b.rand() * 3), -s, s, 0, s * 0.9, -s * 0.65, s * 0.65);
  }
  T.add(b, tint(color, 0.02));
}

/**
 * What is left of a wall: a row of blocks of uneven height over the rectangle x0 to x1, z0 to z1, broken along its
 * longer side, from `lo` to `hi` above y0. `skin` lays field stones on the named long faces up to `lo`.
 */
export function stump(b: Builder, x0: number, x1: number, z0: number, z1: number, lo: number, hi: number, color: number, o?: { y?: number; skin?: SideName[]; step?: number; profile?: number[]; stones?: number }) {
  const T = new Bag(), y = o?.y ?? 0, alongX = x1 - x0 >= z1 - z0, L = alongX ? x1 - x0 : z1 - z0, n = Math.max(2, Math.round(L / (o?.step ?? 1.15))), prof = o?.profile, f = fr([0, y, 0]);
  let h = b.rand();
  for (let i = 0; i < n; i++) {
    h = Math.min(1, Math.max(0, h + b.range(-0.45, 0.45)));
    const g = prof && ((i + 0.5) / n) * (prof.length - 1), k = g !== undefined ? Math.min(prof!.length - 2, Math.floor(g)) : 0;
    const e = g !== undefined ? prof![k] + (prof![k + 1] - prof![k]) * (g - k) + b.range(-0.2, 0.2) : h;
    const t = lo + (hi - lo) * Math.min(1, Math.max(0, e)), a = (L * i) / n, c = (L * (i + 1)) / n;
    if (alongX) T.box(f, x0 + a, x0 + c, 0, t, z0, z1);
    else T.box(f, x0, x1, 0, t, z0 + a, z0 + c);
  }
  T.add(b, color);
  for (const s of o?.skin ?? []) {
    const at: Vec3 = s === '+z' ? [(x0 + x1) / 2, y, z1 + 0.01] : s === '-z' ? [(x0 + x1) / 2, y, z0 - 0.01] : s === '+x' ? [x1 + 0.01, y, (z0 + z1) / 2] : [x0 - 0.01, y, (z0 + z1) / 2];
    b.ashlar(s === '+z' || s === '-z' ? x1 - x0 : z1 - z0, lo, 0, color, { at, facing: s, manner: 'rubble', stones: o?.stones ?? 45, jitter: false, seed: Math.round(L * 7 + x0) });
  }
}

/** Rough ground or rock: a low bank with an uneven edge, flat on top at h over the radius r. */
export function bank(b: Builder, at: Vec3, r: number, run: number, h: number, color: number) {
  const T = new Bag(), m = 18, p = (k: number, e: number, y: number): Vec3 => {
    const a = ((k % m) / m) * Math.PI * 2, w = Math.sin(k * 5.1) * 0.5 + Math.sin(k * 2.3 + 1) * 0.5;
    return [at[0] + Math.sin(a) * (r + e * (run + w * run * 0.35)), at[1] + y, at[2] + Math.cos(a) * (r + e * (run + w * run * 0.35))];
  };
  for (let i = 0; i < m; i++) {
    const j = (i + 1) % m;
    T.quad(p(i, 1, -0.06), p(j, 1, -0.06), p(j, 0.45, h * 0.6), p(i, 0.45, h * 0.6));
    T.quad(p(i, 0.45, h * 0.6), p(j, 0.45, h * 0.6), p(j, 0, h), p(i, 0, h));
    T.tri(p(i, 0, h), p(j, 0, h), [at[0], at[1] + h, at[2]]);
  }
  T.add(b, color);
}

/** Colliders round a rectangular wall of thickness t (outer half-sides X, Z), with a gap in the front from g0 to g1. */
export function ringCollide(b: Builder, X: number, Z: number, t: number, g0: number, g1: number) {
  b.sym((s) => b.collider(t, Z * 2, { at: [s * (X - t / 2), 0, 0] }));
  b.collider(X * 2, t, { at: [0, 0, -Z + t / 2] });
  b.collider(g0 + X, t, { at: [(g0 - X) / 2, 0, Z - t / 2] });
  b.collider(X - g1, t, { at: [(g1 + X) / 2, 0, Z - t / 2] });
}

/** The frame of a wall's inner face: x to the right seen from the yard, z into the yard. X, Z are the inner half-sides. */
export function innerOf(X: number, Z: number, s: SideName): Fr {
  const { yaw } = sideOf(X, Z, s), d = s === '+z' || s === '-z' ? Z : X;
  return fr([Math.sin(yaw) * d, 0, Math.cos(yaw) * d], yaw + Math.PI);
}

/** A flat-roofed range, its doors and small windows on local +Z, with a low parapet. */
export function range(b: Builder, w: number, h: number, d: number, wall: number, o: { at: Vec3; rotY?: number; doors?: number[]; windows?: Pt[]; doorColor?: number; roof?: number; foot?: number; parapet?: number }) {
  const W = new Bag(), D = new Bag(), G = new Bag(), F = new Bag(), p = o.parapet ?? 0.4, f = fr([0, 0, d / 2]);
  tower(W, [0, 0, 0], w / 2, d / 2, h, p, { t: 0.3 });
  if (o.foot !== undefined) ringWall(F, w / 2, d / 2, [[0.05, 0], [0.05, 0.65], [0, 0.68]]);
  for (const x of o.doors ?? []) D.pane(f, x, 0, 0.95, 1.8, 0.07);
  for (const [x, y] of o.windows ?? []) G.pane(f, x, y, 0.45, 0.45, 0.04);
  const q = { at: o.at, rotY: o.rotY }, R = new Bag();
  R.flat(-w / 2 + 0.3, w / 2 - 0.3, h + 0.02, -d / 2 + 0.3, d / 2 - 0.3);
  W.add(b, wall, q);
  R.add(b, o.roof ?? tint(wall, -0.04), q);
  F.add(b, o.foot ?? wall, q);
  D.add(b, o.doorColor ?? tint(P.cedarBeam, -0.12), q);
  G.add(b, tint(wall, -0.4), q);
}
