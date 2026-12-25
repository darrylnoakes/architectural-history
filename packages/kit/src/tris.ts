import * as THREE from 'three';

/**
 * Hand-built triangles for the roofs and details of `chinese.ts` and `japanese.ts`. Internal to the
 * kit: not exported from the package.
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
