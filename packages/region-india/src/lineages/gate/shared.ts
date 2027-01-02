import * as THREE from 'three';
import { P, mix, tint, type Builder, type Vec3 } from '@ah/kit';

/*
 * Helpers of the gate lineage. In every stage the road comes in at the middle of the front (x = 0) and
 * runs along Z to the back; the outside of the town is +Z. Nothing solid stands within 1.6 m of x = 0.
 */

export type Pt = [number, number];
export type Fr = (x: number, y: number, z: number) => Vec3;
export const NJ = { jitter: false } as const;
export const DUST = mix(P.earth, P.gobarPlaster, 0.55);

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
  add(b: Builder, color: number, o?: { at?: Vec3; rotY?: number; jitter?: boolean; glow?: boolean }) {
    if (!this.p.length) return;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.computeVertexNormals();
    b.add(g, color, { jitter: false, ...o });
  }
}

/** A prism along X from x0 to x1 with the cross-section `sec` ([z, y] points from the outer toe over to the inner), its ends closed. */
export function prismX(T: Bag, x0: number, x1: number, sec: Pt[]) {
  for (let i = 0; i + 1 < sec.length; i++) {
    const [z0, y0] = sec[i], [z1, y1] = sec[i + 1];
    T.quad([x0, y0, z0], [x1, y0, z0], [x1, y1, z1], [x0, y1, z1]);
  }
  for (const x of [x0, x1]) for (let i = 1; i + 1 < sec.length; i++) T.tri([x, sec[0][1], sec[0][0]], [x, sec[i][1], sec[i][0]], [x, sec[i + 1][1], sec[i + 1][0]]);
}

/** Upright pointed poles, square in section: 12 triangles each. */
export function pole(T: Bag, x: number, z: number, y0: number, y1: number, r: number, lean: Pt = [0, 0]) {
  const c: Pt[] = [[-r, r], [r, r], [r, -r], [-r, -r]];
  const neck = y1 - r * 3;
  for (let i = 0; i < 4; i++) {
    const p = c[i], q = c[(i + 1) % 4];
    const A: Vec3 = [x + p[0], y0, z + p[1]], B: Vec3 = [x + q[0], y0, z + q[1]];
    const C: Vec3 = [x + q[0] + lean[0], neck, z + q[1] + lean[1]], D: Vec3 = [x + p[0] + lean[0], neck, z + p[1] + lean[1]];
    T.quad(A, B, C, D);
    T.tri(D, C, [x + lean[0] * 1.1, y1, z + lean[1] * 1.1]);
  }
}

/** One merlon in a frame: 'leaf' (Mughal, pointed) or 'round' (Sultanate, a rounded shield). */
function merlon(T: Bag, f: Fr, a: number, h: number, t: number, form: 'leaf' | 'round') {
  const pts: Pt[] = form === 'leaf' ? [[-a, 0], [a, 0], [a, h * 0.5], [0, h], [-a, h * 0.5]] : [[-a, 0], [a, 0], [a, h * 0.6], [a * 0.55, h], [-a * 0.55, h], [-a, h * 0.6]];
  for (const z of [t, -t]) for (let i = 1; i + 1 < pts.length; i++) T.tri(f(pts[0][0], pts[0][1], z), f(pts[i][0], pts[i][1], z), f(pts[i + 1][0], pts[i + 1][1], z));
  for (let i = 1; i < pts.length; i++) {
    const p = pts[i], q = pts[(i + 1) % pts.length];
    T.quad(f(p[0], p[1], t), f(p[0], p[1], -t), f(q[0], q[1], -t), f(q[0], q[1], t));
  }
}

/** Merlons along a line from x0 to x1 in a frame, standing on height y. */
export function merlons(T: Bag, f: Fr, x0: number, x1: number, y: number, h: number, step: number, form: 'leaf' | 'round' = 'leaf', t = 0.22) {
  const n = Math.max(1, Math.round((x1 - x0) / step)), s = (x1 - x0) / n;
  for (let i = 0; i < n; i++) merlon(T, (x, yy, z) => f(x0 + (i + 0.5) * s + x, y + yy, z), s * 0.4, h, t, form);
}

/** Merlons round a tower of radius r at (x, z). */
export function merlonRing(T: Bag, x: number, z: number, y: number, r: number, n: number, h: number, form: 'leaf' | 'round' = 'round', t = 0.22) {
  const s = (Math.PI * 2 * r) / n;
  for (let i = 0; i < n; i++) {
    const a = ((i + 0.5) / n) * Math.PI * 2;
    merlon(T, fr([x + Math.sin(a) * (r - t), y, z + Math.cos(a) * (r - t)], a), s * 0.38, h, t, form);
  }
}

/** Stones picked out on a wall: thin patches in two shades. `out(y)` is how far out the face stands at height y; `skip` leaves places clear. */
export function patches(b: Builder, f: Fr, x0: number, x1: number, y0: number, y1: number, n: number, color: number, o?: { w?: number; h?: number; out?: (y: number) => number; spread?: number; skip?: (x: number, y: number) => boolean }) {
  const A = new Bag(), B = new Bag();
  const w = o?.w ?? 0.8, h = o?.h ?? 0.4, out = o?.out ?? (() => 0);
  const rows = Math.max(1, Math.floor((y1 - y0) / h));
  for (let i = 0; i < n; i++) {
    const y = y0 + Math.floor(b.rand() * rows) * h, pw = w * (0.6 + b.rand() * 0.8), x = x0 + pw / 2 + b.rand() * (x1 - x0 - pw), z = 0.025 + b.rand() * 0.02;
    if (o?.skip?.(x, y)) continue;
    (i % 2 ? A : B).quad(f(x - pw / 2, y + 0.03, out(y) + z), f(x + pw / 2, y + 0.03, out(y) + z), f(x + pw / 2, y + h - 0.03, out(y + h) + z), f(x - pw / 2, y + h - 0.03, out(y + h) + z));
  }
  const s = o?.spread ?? 0.045;
  A.add(b, tint(color, s));
  B.add(b, tint(color, -s));
}

/** Stones picked out round a battered round tower. */
export function roundPatches(b: Builder, x: number, z: number, r0: number, r1: number, h: number, n: number, color: number) {
  const A = new Bag(), B = new Bag();
  const rows = Math.floor(h / 0.42);
  for (let i = 0; i < n; i++) {
    const y = Math.floor(b.rand() * rows) * 0.42, a = b.rand() * Math.PI * 2, w = 0.25 + b.rand() * 0.25;
    const R = (yy: number) => r0 + ((r1 - r0) * yy) / h + 0.035;
    const p = (s: number, yy: number): Vec3 => fr([x, 0, z], a)(s * w, yy, R(yy));
    (i % 2 ? A : B).quad(p(-1, y + 0.03), p(1, y + 0.03), p(1, y + 0.39), p(-1, y + 0.39));
  }
  A.add(b, tint(color, 0.045));
  B.add(b, tint(color, -0.045));
}

/** A strip of road, a hair above the ground. */
export function road(b: Builder, half: number, z0: number, z1: number, color: number, h = 0.03) {
  b.box(half * 2, h, z1 - z0, color, { at: [0, 0, (z0 + z1) / 2], ...NJ });
}

/** A door leaf standing open against the side of a passage: planks, ledges and rows of iron studs, facing `inX` (±1). */
export function openLeaf(b: Builder, x: number, z0: number, z1: number, h: number, inX: number, wood: number, o?: { y?: number; studs?: number; spikes?: boolean }) {
  const y = o?.y ?? 0.08, w = z1 - z0, zc = (z0 + z1) / 2;
  b.box(0.14, h, w, wood, { at: [x, y, zc], ...NJ });
  for (const k of [0.12, 0.42, 0.72]) b.box(0.1, 0.2, w * 0.98, tint(wood, 0.05), { at: [x + inX * 0.09, y + h * k, zc], ...NJ });
  if (o?.studs !== undefined) {
    const T = new Bag();
    for (let i = 0; i < 7; i++) for (let j = 0; j < 4; j++) {
      const yy = y + h * (0.08 + i * 0.137), zz = z0 + w * (0.14 + j * 0.24), r = 0.06, tip: Vec3 = [x + inX * (o.spikes && i > 2 ? 0.34 : 0.22), yy, zz];
      const X = x + inX * 0.14;
      const q: Vec3[] = [[X, yy - r, zz - r], [X, yy - r, zz + r], [X, yy + r, zz + r], [X, yy + r, zz - r]];
      for (let k = 0; k < 4; k++) T.tri(q[k], q[(k + 1) % 4], tip);
    }
    T.add(b, o.studs);
  }
}

/** A torch in an iron ring on a wall, or on a post: the flame shines at night. */
export function torch(b: Builder, at: Vec3, dir: Pt, ground: Vec3) {
  return b.loose(() => {
    const [x, y, z] = at;
    b.beam([x, y, z], [x + dir[0] * 0.35, y + 0.55, z + dir[1] * 0.35], 0.08, 0.08, P.oakDark, NJ);
    b.cone(0.13, 0.34, P.windowLit, { at: [x + dir[0] * 0.38, y + 0.55, z + dir[1] * 0.38], segs: 5, ...NJ });
    b.light(ground, 3.4, 0xff9a50);
  });
}

/** A steelyard on a tripod with a sack in its sling: the weighing of dutiable goods. */
export function scales(b: Builder, at: Vec3, rotY = 0) {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2 + 0.5;
        b.beam([Math.sin(a) * 0.75, 0, Math.cos(a) * 0.75], [0, 2.1, 0], 0.07, 0.07, P.oakDark, NJ);
      }
      b.beam([-0.95, 1.9, 0], [0.95, 1.9, 0], 0.07, 0.09, P.oakDark, NJ);
      b.sym((s) => {
        for (const k of [-1, 1]) b.beam([s * 0.9, 1.9, 0], [s * 0.9 + k * 0.24, 0.92, 0], 0.025, 0.025, P.rushMat, NJ);
        b.cyl(0.32, 0.06, P.bronze, { at: [s * 0.9, 0.87, 0], segs: 8, ...NJ });
      });
      b.blob(0.27, P.gobarPlaster, { at: [0.9, 1.14, 0], detail: 0, ...NJ });
      b.box(0.3, 0.22, 0.3, P.iron, { at: [-0.9, 0.93, 0], ...NJ });
    });
  });
}

/** Sacks in a heap. */
export function sacks(b: Builder, at: Vec3, n: number, color: number = P.gobarPlaster) {
  return b.loose(() => {
    for (let i = 0; i < n; i++) b.blob(0.36, tint(color, (i % 3) * 0.03 - 0.03), { at: [at[0] + (i % 3) * 0.55 - (i > 2 ? -0.25 : 0), at[1] + 0.22 + (i > 2 ? 0.36 : 0), at[2] + ((i * 7) % 3) * 0.12], stretch: [0.95, 0.62, 0.8], detail: 0, ...NJ });
  });
}

/** A steel bicycle, nose along local +Z: two hoops and a frame. About 90 triangles. */
export function bicycle(b: Builder, at: Vec3, rotY: number, color: number) {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      const T = new Bag();
      for (const z of [-0.5, 0.55]) for (let i = 0; i < 8; i++) {
        const p = (k: number, r: number): Vec3 => [0, 0.34 + Math.sin((k / 8) * Math.PI * 2) * r, z + Math.cos((k / 8) * Math.PI * 2) * r];
        T.quad(p(i, 0.34), p(i + 1, 0.34), p(i + 1, 0.29), p(i, 0.29));
      }
      T.add(b, P.black);
      for (const [p, q] of [[[0, 0.34, -0.5], [0, 0.36, 0]], [[0, 0.36, 0], [0, 0.85, -0.18]], [[0, 0.8, -0.16], [0, 0.82, 0.36]], [[0, 0.36, 0], [0, 0.8, 0.36]], [[0, 0.95, 0.32], [0, 0.34, 0.55]], [[-0.26, 0.97, 0.26], [0.26, 0.97, 0.26]]] as [Vec3, Vec3][]) b.beam(p, q, 0.035, 0.035, color, NJ);
      b.box(0.14, 0.06, 0.24, P.black, { at: [0, 0.88, -0.2], ...NJ });
    });
  });
}

/** A flagstaff with a plain furled-out flag of three bands (or one colour with a corner), blowing toward +X. */
export function flagstaff(b: Builder, h: number, at: Vec3, bands: number[]) {
  const [x, y, z] = at;
  b.cyl(0.5, 0.3, P.limewash, { at, segs: 8, ...NJ });
  b.cyl(0.07, h, P.white, { at: [x, y + 0.3, z], rTop: 0.04, segs: 6, ...NJ });
  const fh = 1.05, n = bands.length;
  b.loose(() => bands.forEach((c, i) => b.box(1.6, fh / n, 0.035, c, { at: [x + 0.86, y + h + 0.2 - (fh * (i + 1)) / n, z], ...NJ })));
}

/** Four-petalled flowers in low relief, on a grid over a rectangle of a wall; `skip` leaves out what an opening cuts away. 8 triangles each. */
export function flowers(T: Bag, f: Fr, x0: number, x1: number, y0: number, y1: number, step: number, o?: { r?: number; z?: number; skip?: (x: number, y: number) => boolean }) {
  const nx = Math.max(1, Math.round((x1 - x0) / step)), ny = Math.max(1, Math.round((y1 - y0) / step));
  const sx = (x1 - x0) / nx, sy = (y1 - y0) / ny, r = o?.r ?? step * 0.43, z = o?.z ?? 0.02;
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
    const x = x0 + (i + 0.5) * sx, y = y0 + (j + 0.5) * sy;
    if (o?.skip?.(x, y)) continue;
    const turn = (i + j) % 2 ? Math.PI / 4 : 0;
    for (let k = 0; k < 4; k++) {
      const a = turn + (k * Math.PI) / 2;
      const p = (d: number, da: number, h: number): Vec3 => f(x + Math.cos(a + da) * d, y + Math.sin(a + da) * d, z + h);
      T.quad(p(0.02, 0, 0.03), p(r * 0.68, -0.62, 0), p(r, 0, 0.03), p(r * 0.68, 0.62, 0));
    }
  }
}

/** A small balcony window on a wall: a slab on two brackets, a parapet, posts, a dark room behind and a sloping stone roof. In a frame, z outward. About 170 triangles. */
export function balcony(b: Builder, at: Vec3, yaw: number, w: number, h: number, stone: number, light: number) {
  b.group({ at, rotY: yaw }, () => {
    const d = 0.75;
    b.sym((s) => {
      b.box(0.16, 0.26, d * 0.9, stone, { at: [s * w * 0.34, -0.26, d * 0.45], ...NJ });
      b.box(0.16, 0.26, d * 0.5, stone, { at: [s * w * 0.34, -0.52, d * 0.25], ...NJ });
      for (const z of [d - 0.08, 0.08]) b.box(0.11, h * 0.72, 0.11, light, { at: [s * (w / 2 - 0.06), 0.12, z], ...NJ });
      b.box(0.07, 0.5, d, stone, { at: [s * (w / 2 - 0.05), 0.1, d / 2], ...NJ });
    });
    b.box(w + 0.1, 0.12, d + 0.05, light, { at: [0, 0, d / 2], ...NJ });
    b.box(w - 0.04, 0.5, 0.07, stone, { at: [0, 0.1, d - 0.05], ...NJ });
    b.panel(w - 0.35, h * 0.68, tint(stone, -0.22), { at: [0, 0.12, 0], facing: '+z', depth: 0.03 });
    b.box(w, 0.12, d, light, { at: [0, h * 0.72 + 0.1, d / 2], ...NJ });
    b.shed(w + 0.6, d + 0.45, 0.28, light, { at: [0, h * 0.72 + 0.2, (d + 0.45) / 2], high: '-z', ...NJ });
    b.shed(w * 0.7, d * 0.75, 0.4, stone, { at: [0, h * 0.72 + 0.42, d * 0.36], high: '-z', ...NJ });
  });
}

/** A flat pointed panel in the plane of a wall, 7 triangles: for rows of sunk niches seen in the shade. */
export function pointed(T: Bag, f: Fr, x: number, y: number, w: number, h: number, z: number) {
  const s = h - w * 0.62;
  const out: Pt[] = [[-w / 2, 0], [w / 2, 0], [w / 2, s], [w * 0.4, s + w * 0.3], [0, h], [-w * 0.4, s + w * 0.3], [-w / 2, s]];
  for (let i = 1; i < out.length - 1; i++) T.tri(f(x + out[0][0], y + out[0][1], z), f(x + out[i][0], y + out[i][1], z), f(x + out[i + 1][0], y + out[i + 1][1], z));
}
