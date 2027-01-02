import * as THREE from 'three';
import { facingAngle, type Builder, type Facing, type Opts } from './builder';

/**
 * Hand-built triangles for the roofs and details of the regional parts of the kit, and the helpers that
 * place them. Internal to the kit: not exported from the package.
 */

export type V = [number, number, number];
export type V2 = [number, number];

// ------------------------------------------------------------------ hand-built triangles

/** A bag of triangles, turned into one geometry (one piece) at the end. */
export class Tris {
  readonly p: number[] = [];
  tri(a: V, b: V, c: V): void {
    this.p.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
  }
  quad(a: V, b: V, c: V, d: V): void {
    this.tri(a, b, c);
    this.tri(a, c, d);
  }
  /** Keep only the triangles that face +z. */
  frontOnly(): void {
    const old = this.p.splice(0);
    for (let i = 0; i < old.length; i += 9) {
      const ax = old[i + 3] - old[i], ay = old[i + 4] - old[i + 1], bx = old[i + 6] - old[i], by = old[i + 7] - old[i + 1];
      if (ax * by - ay * bx > 1e-9) for (let k = 0; k < 9; k++) this.p.push(old[i + k]);
    }
  }
  get empty(): boolean {
    return this.p.length === 0;
  }
  geometry(): THREE.BufferGeometry {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.computeVertexNormals();
    return g;
  }
}

/** A local frame: maps (x, y, z) in a frame at `o`, turned `yaw` about Y, to its parent. */
export type Frame = (x: number, y: number, z: number) => V;
export function frame(o: V, yaw: number): Frame {
  const c = Math.cos(yaw);
  const s = Math.sin(yaw);
  return (x, y, z) => [o[0] + c * x + s * z, o[1] + y, o[2] - s * x + c * z];
}
export const IDENT: Frame = (x, y, z) => [x, y, z];

/** An axis-aligned box in a frame. `back` (the -z face) and `bottom` can be left off when hidden. */
export function tbox(T: Tris, f: Frame, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, back = true, bottom = true) {
  const a = f(x0, y0, z1), b = f(x1, y0, z1), c = f(x1, y1, z1), d = f(x0, y1, z1);
  const e = f(x0, y0, z0), g = f(x1, y0, z0), h = f(x1, y1, z0), k = f(x0, y1, z0);
  T.quad(a, b, c, d);
  T.quad(d, c, h, k);
  T.quad(b, g, h, c);
  T.quad(e, a, d, k);
  if (back) T.quad(g, e, k, h);
  if (bottom) T.quad(e, g, b, a);
}

/** A flat outline `pts` (u, v) with no thickness, at w; `pt` places (u, v, w). Seen from both sides. */
export function tflat(T: Tris, pt: (u: number, v: number, w: number) => V, pts: V2[], w: number) {
  const faces = THREE.ShapeUtils.triangulateShape(pts.map(([u, v]) => new THREE.Vector2(u, v)), []);
  for (const [i, j, k] of faces) T.tri(pt(pts[i][0], pts[i][1], w), pt(pts[j][0], pts[j][1], w), pt(pts[k][0], pts[k][1], w));
}

/** A flat outline `pts` (u, v) given thickness from w0 to w1; `pt` places (u, v, w). */
export function tprism(T: Tris, pt: (u: number, v: number, w: number) => V, pts: V2[], w0: number, w1: number) {
  const faces = THREE.ShapeUtils.triangulateShape(pts.map(([u, v]) => new THREE.Vector2(u, v)), []);
  for (const [i, j, k] of faces) {
    T.tri(pt(pts[i][0], pts[i][1], w0), pt(pts[j][0], pts[j][1], w0), pt(pts[k][0], pts[k][1], w0));
    T.tri(pt(pts[i][0], pts[i][1], w1), pt(pts[j][0], pts[j][1], w1), pt(pts[k][0], pts[k][1], w1));
  }
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % pts.length];
    T.quad(pt(a[0], a[1], w0), pt(b[0], b[1], w0), pt(b[0], b[1], w1), pt(a[0], a[1], w1));
  }
}

/**
 * A ridge of tiles along a line of points: a low triangular section `w` wide and `hgt` tall,
 * its foot `drop` below the points so it beds into the slopes on either side.
 */
export function tstrip(T: Tris, pts: V[], w: number, hgt: number, drop: number) {
  const n = pts.length;
  if (n < 2) return;
  const L: V[] = [];
  const R: V[] = [];
  const top: V[] = [];
  let px = 1;
  let pz = 0;
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)];
    const b = pts[Math.min(n - 1, i + 1)];
    const dx = b[0] - a[0];
    const dz = b[2] - a[2];
    const l = Math.hypot(dx, dz);
    if (l > 1e-3) {
      px = -dz / l;
      pz = dx / l;
    }
    const p = pts[i];
    L.push([p[0] + (px * w) / 2, p[1] - drop, p[2] + (pz * w) / 2]);
    R.push([p[0] - (px * w) / 2, p[1] - drop, p[2] - (pz * w) / 2]);
    top.push([p[0], p[1] + hgt, p[2]]);
  }
  for (let i = 0; i + 1 < n; i++) {
    T.quad(L[i], L[i + 1], top[i + 1], top[i]);
    T.quad(top[i], top[i + 1], R[i + 1], R[i]);
  }
  T.tri(L[0], top[0], R[0]);
  T.tri(L[n - 1], top[n - 1], R[n - 1]);
}

/** A flat bar from (x1, y1) to (x2, y2) on a wall plane, `bw` wide, standing from z0 to z1: face and two long sides. */
export function tbar(T: Tris, f: Frame, x1: number, y1: number, x2: number, y2: number, bw: number, z0: number, z1: number) {
  const l = Math.hypot(x2 - x1, y2 - y1);
  if (l < 1e-4) return;
  const px = (-(y2 - y1) / l) * (bw / 2);
  const py = ((x2 - x1) / l) * (bw / 2);
  const A: V2 = [x1 + px, y1 + py], B: V2 = [x2 + px, y2 + py], C: V2 = [x2 - px, y2 - py], D: V2 = [x1 - px, y1 - py];
  T.quad(f(A[0], A[1], z1), f(B[0], B[1], z1), f(C[0], C[1], z1), f(D[0], D[1], z1));
  T.quad(f(A[0], A[1], z0), f(B[0], B[1], z0), f(B[0], B[1], z1), f(A[0], A[1], z1));
  T.quad(f(D[0], D[1], z1), f(C[0], C[1], z1), f(C[0], C[1], z0), f(D[0], D[1], z0));
}

// ------------------------------------------------------------------ pieces of roof

/** Height of a slope (0 at the wall line, 1 at the ridge) at u, sinking by `sag`; flatter beyond the wall (u < 0). */
export function prof(u: number, sag: number): number {
  return u >= 0 ? (1 - sag) * u + sag * u * u : (1 - sag) * 0.8 * u;
}

/**
 * The thick, rounded edge of a bark or shingle covering, hanging `t` below a line of points.
 * `out` is the way the edge faces; `outEnd` turns it outward at the ends so two edges meet.
 */
export function softEdge(T: Tris, line: V[], out: V2, t: number, ends: [V2 | null, V2 | null] = [null, null]) {
  const S: V2[] = [[0, 0], [0.12, 0.16], [0.13, 0.4], [0.03, 0.88], [-0.06, 1]];
  const n = line.length;
  const at = (i: number, k: number): V => {
    const e = i === 0 ? ends[0] : i === n - 1 ? ends[1] : null;
    const dx = out[0] + (e ? e[0] : 0), dz = out[1] + (e ? e[1] : 0);
    return [line[i][0] + dx * S[k][0] * t, line[i][1] - S[k][1] * t, line[i][2] + dz * S[k][0] * t];
  };
  for (let i = 0; i + 1 < n; i++) for (let k = 0; k + 1 < S.length; k++) T.quad(at(i, k), at(i + 1, k), at(i + 1, k + 1), at(i, k + 1));
}

/** A bargeboard under a verge: `line` (eave to ridge) on the outer face, `inset` in from the verge, hanging from `drop` below it. */
export function bargeBoard(T: Tris, line: V[], side: number, inset: number, drop: number, hgt: number) {
  const th = 0.08;
  const p = (v: V, i: number, dx: number, dy: number): V => [v[0] - side * (inset + dx), v[1] - drop - dy, v[2]];
  const n = line.length;
  // the board widens a little on its way down, as a hafu does, and is cut back at the foot
  const H = (i: number) => hgt * (i === 0 ? 0.45 : 1.15 - 0.3 * (i / (n - 1)));
  for (let i = 0; i + 1 < n; i++) {
    const a = line[i], b = line[i + 1];
    T.quad(p(a, i, 0, 0), p(b, i, 0, 0), p(b, i, 0, H(i + 1)), p(a, i, 0, H(i)));
    T.quad(p(a, i, 0, H(i)), p(b, i, 0, H(i + 1)), p(b, i, th, H(i + 1)), p(a, i, th, H(i)));
    T.quad(p(a, i, th, 0), p(b, i, th, 0), p(b, i, th, H(i + 1)), p(a, i, th, H(i)));
  }
  T.quad(p(line[0], 0, 0, 0), p(line[0], 0, th, 0), p(line[0], 0, th, H(0)), p(line[0], 0, 0, H(0)));
}

/** The carved pendant (gegyo) that hangs under the peak of a gable, in units of its half-width. */
export const GEGYO: V2[] = [[-0.55, 0], [0.55, 0], [0.62, -0.35], [1, -0.6], [0.8, -1.05], [0.42, -1.05], [0.3, -1.45], [0, -1.8], [-0.3, -1.45], [-0.42, -1.05], [-0.8, -1.05], [-1, -0.6], [-0.62, -0.35]];
/** The end tile of a ridge (onigawara), seen from the end, in ridge heights. */
export const ONI: V2[] = [[-0.72, -0.15], [0.72, -0.15], [0.62, 0.45], [0.72, 0.8], [0.4, 0.95], [0.3, 1.3], [0, 1.45], [-0.3, 1.3], [-0.4, 0.95], [-0.72, 0.8], [-0.62, 0.45]];

/** An onigawara standing at p, facing the way (dx, dz). */
export function oniPlaque(T: Tris, p: V, dx: number, dz: number, k: number) {
  const l = Math.hypot(dx, dz) || 1;
  const f = frame(p, Math.atan2(dx / l, dz / l));
  tprism(T, (u, v, ww) => f(u, v, ww), ONI.map(([u, v]) => [u * k * 0.8, v * k] as V2), -0.06, 0.07);
}

/** The current matrix of a builder (for decks, which are stored in the building's own frame). */
export function topMatrix(b: Builder): THREE.Matrix4 {
  return (b as unknown as { top(): THREE.Matrix4 }).top();
}

/** The options every piece passes on to `Builder.add`. */
export const q = (o?: Opts) => ({ mat: o?.mat, jitter: o?.jitter, glow: o?.glow, shade: o?.shade });

// ------------------------------------------------------------------ placing pieces (shared by the Indian and Egyptian parts of the kit)

export type Side = '+z' | '-z' | '+x' | '-x';
/** Anticlockwise from the front, seen from above: each side's right-hand neighbour is the next. */
export const SIDES: Side[] = ['+z', '+x', '-z', '-x'];
export const TAU = Math.PI * 2;

/** Run `fn` at the option's place, turned to its `facing`. */
export function place(b: Builder, o: (Opts & { facing?: Facing }) | undefined, fn: () => void) {
  b.group({ at: o?.at, rotY: facingAngle(o?.facing) + (o?.rotY ?? 0), rot: o?.rot }, fn);
}

/** Add a bag of triangles if there is anything in it. */
export function put(b: Builder, T: Tris, color: number, o?: Opts) {
  if (!T.empty) b.add(T.geometry(), color, q(o));
}

/** A colour option that may be `true` for "the default". */
export function colorOf(v: boolean | number | undefined, dflt: number): number | undefined {
  return v === true ? dflt : v === false || v === undefined ? undefined : v;
}

/**
 * Turn a profile of [radius, height] round a vertical axis at (cx, cz). A flat side faces +Z. Rows at
 * the axis make points, not slivers. `mod` changes the radius with the facet corner's number (ribs).
 */
export function turn(T: Tris, pr: V2[], segs: number, cx = 0, cz = 0, y0 = 0, mod?: (k: number) => number, a0 = 0, sweep = TAU) {
  const full = Math.abs(sweep - TAU) < 1e-6;
  const p = (r: number, y: number, k: number): V => {
    const a = full ? ((k + 0.5) / segs) * TAU : a0 + (k / segs) * sweep;
    const rr = r * (mod ? mod(k % segs) : 1);
    return [cx + Math.sin(a) * rr, y0 + y, cz + Math.cos(a) * rr];
  };
  for (let i = 0; i + 1 < pr.length; i++) {
    const [r0, h0] = pr[i], [r1, h1] = pr[i + 1];
    if (r0 < 1e-4 && r1 < 1e-4) continue;
    for (let k = 0; k < segs; k++) {
      if (r1 < 1e-4) T.tri(p(r0, h0, k), p(r0, h0, k + 1), [cx, y0 + h1, cz]);
      else if (r0 < 1e-4) T.tri([cx, y0 + h0, cz], p(r1, h1, k + 1), p(r1, h1, k));
      else T.quad(p(r0, h0, k), p(r0, h0, k + 1), p(r1, h1, k + 1), p(r1, h1, k));
    }
  }
}

/** The sides of a box len × d, or the one side of a straight run, as frames looking outward with half-lengths and mitres. */
export function runs(len: number, d: number | undefined, only: Side[] | undefined): { f: Frame; hl: number; mL: boolean; mR: boolean }[] {
  if (d === undefined) return [{ f: IDENT, hl: len / 2, mL: false, mR: false }];
  const has = (s: Side) => !only || only.includes(s);
  return SIDES.flatMap((s, i) => {
    if (!has(s)) return [];
    const along = i % 2 === 0;
    const a = (i * Math.PI) / 2, dist = (along ? d : len) / 2;
    return [{ f: frame([Math.sin(a) * dist, 0, Math.cos(a) * dist], a), hl: (along ? len : d) / 2, mL: has(SIDES[(i + 3) % 4]), mR: has(SIDES[(i + 1) % 4]) }];
  });
}

/** A walkable surface given in the current frame of the builder (decks are kept in the building's own). */
export function deckHere(b: Builder, x: number, z: number, w: number, d: number, y: number) {
  const m = topMatrix(b);
  const p = new THREE.Vector3(x, y, z).applyMatrix4(m);
  const e = new THREE.Euler().setFromRotationMatrix(new THREE.Matrix4().extractRotation(m), 'YXZ');
  b.deck(w, d, p.y, { at: [p.x, 0, p.z], rotY: e.y });
}

/** A solid block for walkers, given in the current frame of the builder (`Builder.collider` keeps them in the building's own). */
export function colliderHere(b: Builder, x: number, z: number, w: number, d: number) {
  const m = topMatrix(b);
  const p = new THREE.Vector3(x, 0, z).applyMatrix4(m);
  const s = new THREE.Vector3().setFromMatrixScale(m);
  const e = new THREE.Euler().setFromRotationMatrix(new THREE.Matrix4().extractRotation(m), 'YXZ');
  // recorded from the building's own frame, so that the collider audit does not take it for a slip
  const stack = (b as unknown as { stack: THREE.Matrix4[] }).stack;
  stack.push(new THREE.Matrix4());
  try {
    b.collider(w * s.x, d * s.z, { at: [p.x, 0, p.z], rotY: e.y });
  } finally {
    stack.pop();
  }
}

/** The colours of a piece, each with its own bag of triangles, added in the order they were first used. */
export class Bags {
  private readonly m = new Map<number, Tris>();
  of(color: number): Tris {
    let T = this.m.get(color);
    if (!T) this.m.set(color, (T = new Tris()));
    return T;
  }
  /** Add everything in another set, as further pieces of the same colours. */
  take(o: Bags) {
    for (const [c, T] of o.m) for (const v of T.p) this.of(c).p.push(v);
  }
  /** Put every colour's triangles into the model; the options can depend on the colour. */
  flush(b: Builder, o?: Opts | ((color: number) => Opts)) {
    for (const [c, T] of this.m) put(b, T, c, typeof o === 'function' ? o(c) : o);
  }
}

/** A surface of `rows` × `segs` facets round the axis (cx, cz): `fn` gives the radius and height at a row and a corner. A flat side faces +Z. */
export function surf(T: Tris, rows: number, segs: number, fn: (i: number, k: number) => V2, cx = 0, cz = 0, y0 = 0, turnBy = 0.5) {
  const p = (i: number, k: number): V => {
    const [r, y] = fn(i, k % segs), a = ((k + turnBy) / segs) * TAU;
    return [cx + Math.sin(a) * r, y0 + y, cz + Math.cos(a) * r];
  };
  for (let i = 0; i < rows; i++) for (let k = 0; k < segs; k++) {
    const a = p(i, k), b = p(i, k + 1), c = p(i + 1, k + 1), d = p(i + 1, k);
    if (Math.hypot(c[0] - d[0], c[2] - d[2]) < 1e-4) T.tri(a, b, c);
    else if (Math.hypot(a[0] - b[0], a[2] - b[2]) < 1e-4) T.tri(a, c, d);
    else T.quad(a, b, c, d);
  }
}

/**
 * Every other course of striped masonry on a face of half-width `hw`, from y0 to y1, `up` proud of it. The courses
 * stop at the edge of an opening `A` (centred, its foot at y 0) if one is given.
 */
export function courses(T: Tris, f: Frame, hw: number, y0: number, y1: number, course: number, up: number, A?: { a: number; ys: number; curve: V2[] }, odd = 1) {
  const n = Math.max(2, Math.round((y1 - y0) / course)), c = (y1 - y0) / n;
  // half-width of the opening at a height, or 0 above it
  const right = A ? A.curve.filter(([x]) => x >= -1e-6).sort((p, r) => p[1] - r[1] || r[0] - p[0]) : [];
  const edge = (y: number): number => {
    if (!A) return 0;
    if (y <= A.ys + 1e-6) return A.a;
    const v = y - A.ys;
    for (let i = 1; i < right.length; i++) if (right[i][1] >= v - 1e-9) {
      const [xa, ya] = right[i - 1], [xb, yb] = right[i];
      return yb - ya < 1e-9 ? xb : xa + ((xb - xa) * (v - ya)) / (yb - ya);
    }
    return 0;
  };
  for (let i = odd; i < n; i += 2) {
    const a = y0 + i * c, b = a + c;
    const ys = [a, ...right.map(([, v]) => A!.ys + v).filter((v) => v > a + 1e-4 && v < b - 1e-4), b];
    if (!A || edge(a) <= 1e-6) {
      T.quad(f(-hw, a, up), f(hw, a, up), f(hw, b, up), f(-hw, b, up));
      continue;
    }
    for (let j = 0; j + 1 < ys.length; j++) for (const s of [1, -1]) {
      const e0 = edge(ys[j]), e1 = edge(ys[j + 1]);
      T.quad(f(s * e0, ys[j], up), f(s * hw, ys[j], up), f(s * hw, ys[j + 1], up), f(s * e1, ys[j + 1], up));
    }
  }
}

/** The part of a segment inside a rectangle, or null. */
export function clipSeg(ax: number, ay: number, bx: number, by: number, x0: number, x1: number, y0: number, y1: number): [number, number, number, number] | null {
  let t0 = 0, t1 = 1;
  const dx = bx - ax, dy = by - ay;
  for (const [p, r] of [[-dx, ax - x0], [dx, x1 - ax], [-dy, ay - y0], [dy, y1 - ay]] as const) {
    if (Math.abs(p) < 1e-9) {
      if (r < 0) return null;
    } else {
      const t = r / p;
      if (p < 0) t0 = Math.max(t0, t);
      else t1 = Math.min(t1, t);
    }
  }
  return t1 - t0 > 1e-4 ? [ax + dx * t0, ay + dy * t0, ax + dx * t1, ay + dy * t1] : null;
}

/** The stone between the holes of a screen, filling a rectangle of the frame `f` at height z off its plane. */
export function jaliBars(T: Tris, f: Frame, x0: number, x1: number, y0: number, y1: number, pattern: 'hex' | 'star' | 'diagonal', cell: number, bw: number, z: number, deep: boolean) {
  const w = x1 - x0, h = y1 - y0, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  const seg = (ax: number, ay: number, bx: number, by: number) => {
    const c = clipSeg(ax, ay, bx, by, x0, x1, y0, y1);
    if (!c) return;
    if (deep) tbar(T, f, c[0], c[1], c[2], c[3], bw, z - 0.05, z);
    else {
      const l = Math.hypot(c[2] - c[0], c[3] - c[1]);
      if (l < 1e-4) return;
      const px = (-(c[3] - c[1]) / l) * (bw / 2), py = ((c[2] - c[0]) / l) * (bw / 2);
      T.quad(f(c[0] + px, c[1] + py, z), f(c[2] + px, c[3] + py, z), f(c[2] - px, c[3] - py, z), f(c[0] - px, c[1] - py, z));
    }
  };
  if (pattern === 'diagonal') {
    const n = Math.ceil((w + h) / cell / 2) + 1;
    for (let i = -n; i <= n; i++) for (const s of [1, -1]) seg(cx + i * cell - h, cy - s * h, cx + i * cell + h, cy + s * h);
  } else if (pattern === 'hex') {
    // pointed-top honeycomb, `cell` across the flats: each hexagon draws three of its sides
    const R = cell / Math.sqrt(3), dy = R * 1.5;
    const nx = Math.ceil(w / cell / 2) + 1, ny = Math.ceil(h / dy / 2) + 1;
    for (let j = -ny; j <= ny; j++) for (let i = -nx; i <= nx; i++) {
      const x = cx + (i + (j & 1 ? 0.5 : 0)) * cell, y = cy + j * dy;
      seg(x, y + R, x + cell / 2, y + R / 2);
      seg(x + cell / 2, y + R / 2, x + cell / 2, y - R / 2);
      seg(x + cell / 2, y - R / 2, x, y - R);
    }
  } else {
    // eight-pointed stars touching at their points; the crosses are what is left between them
    const nx = Math.max(1, Math.round(w / cell)), ny = Math.max(1, Math.round(h / cell));
    const sx = w / nx, sy = h / ny;
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const x = x0 + (i + 0.5) * sx, y = y0 + (j + 0.5) * sy;
      const p = (k: number): V2 => {
        const a = (k / 16) * TAU, r = k % 2 ? 0.5 * 0.765 * 1.0 : 0.5;
        // the points of two crossed squares: the inner corners lie at 0.765 of the points
        return [x + Math.sin(a) * r * sx, y + Math.cos(a) * r * sy];
      };
      for (let k = 0; k < 16; k++) {
        const a = p(k), b = p(k + 1);
        seg(a[0], a[1], b[0], b[1]);
      }
    }
    for (let i = 0; i <= nx; i++) for (let j = 0; j <= ny; j++) {
      // a small bar ties the stars across each cross
      const x = x0 + i * sx, y = y0 + j * sy, e = 0.146 * sx, g = 0.146 * sy;
      seg(x - e, y - g, x + e, y + g);
      seg(x - e, y + g, x + e, y - g);
    }
  }
}

/** A strut from p to q, square in section. */
export function strut(T: Tris, p: V, q: V, w: number) {
  const a = new THREE.Vector3(...q).sub(new THREE.Vector3(...p)).normalize(), u = new THREE.Vector3(0, 1, 0).cross(a);
  if (u.lengthSq() < 1e-6) u.set(1, 0, 0);
  u.normalize().multiplyScalar(w / 2);
  const v = a.clone().cross(u).normalize().multiplyScalar(w / 2), c = (o: V, s: number, t: number): V => [o[0] + u.x * s + v.x * t, o[1] + u.y * s + v.y * t, o[2] + u.z * s + v.z * t], k: V2[] = [[1, 1], [1, -1], [-1, -1], [-1, 1]];
  for (let i = 0; i < 4; i++) { const m = k[i], n = k[(i + 1) % 4]; T.quad(c(p, ...m), c(p, ...n), c(q, ...n), c(q, ...m)); }
}
