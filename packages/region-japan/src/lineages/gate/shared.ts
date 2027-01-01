import * as THREE from 'three';
import { P, mix, tint, type Builder, type Opts, type Vec3 } from '@ah/kit';

/*
 * Local helpers for the gate lineage. The first four stages and the fire tower share one idea of the
 * plot (36 × 36): the street comes in at the middle of the front (x = 0, z = 18) and runs along Z.
 *  - It passes straight through to z = -18 in every stage but one; in the masugata gate it turns
 *    left on the map to leave by the side +X, at z = -4.7.
 *  - Water stands at y = -1.2, as everywhere in the town. Outside is +Z, inside is -Z.
 * The fire station and the flood gate stand alone and have plans of their own.
 */

export type XZ = [number, number];
export type XY = [number, number];

export const HALF = 18;
export const WATER = -1.2;
export const NJ = { jitter: false } as const;

// ------------------------------------------------------------------ raw triangles

/** Add a triangle soup: a flat [x, y, z, ...] list, three vertices to a triangle. */
export function soup(b: Builder, pos: number[], color: number, o?: Opts): void {
  if (!pos.length) return;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  b.add(g, color, { jitter: false, ...o });
}

export function quad(out: number[], a: number[], b: number[], c: number[], d: number[]): void {
  out.push(...a, ...b, ...c, ...a, ...c, ...d);
}

/**
 * Carry a cross-section along a line on the ground: `section` is a list of [offset to the right of the
 * way, y] points, open at the bottom; the ends are capped unless `caps` is false.
 */
export function sweep(b: Builder, path: XZ[], section: XY[], color: number, o?: Opts & { caps?: boolean }): void {
  const n = path.length;
  const at = (i: number): number[][] => {
    const p = path[Math.max(0, i - 1)];
    const q = path[Math.min(n - 1, i + 1)];
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
    const nx = -(q[1] - p[1]) / l;
    const nz = (q[0] - p[0]) / l;
    return section.map(([s, y]) => [path[i][0] + nx * s, y, path[i][1] + nz * s]);
  };
  const out: number[] = [];
  let a = at(0);
  const cap = (r: number[][]) => {
    for (let k = 1; k + 1 < r.length; k++) out.push(...r[0], ...r[k], ...r[k + 1]);
  };
  if (o?.caps !== false) cap(a);
  for (let i = 1; i < n; i++) {
    const c = at(i);
    for (let k = 0; k + 1 < section.length; k++) quad(out, a[k], a[k + 1], c[k + 1], c[k]);
    a = c;
  }
  if (o?.caps !== false) cap(a);
  soup(b, out, color, o);
}

/** Pointed stakes or poles, all in one piece: from p0 to the tip p1, half-width r. About 12 triangles each. */
export function stakes(b: Builder, list: { p0: Vec3; p1: Vec3; r: number; blunt?: boolean }[], color: number): void {
  const out: number[] = [];
  for (const { p0, p1, r, blunt } of list) {
    const d = new THREE.Vector3(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]);
    const len = d.length();
    d.normalize();
    const u = new THREE.Vector3().crossVectors(d, Math.abs(d.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0)).normalize();
    const v = new THREE.Vector3().crossVectors(d, u);
    const neck = blunt ? 1 : Math.max(0.5, 1 - (r * 4.5) / len);
    const ring = (t: number) =>
      [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([s, w]) => [
        p0[0] + d.x * len * t + (u.x * s + v.x * w) * r * 0.75,
        p0[1] + d.y * len * t + (u.y * s + v.y * w) * r * 0.75,
        p0[2] + d.z * len * t + (u.z * s + v.z * w) * r * 0.75,
      ]);
    const A = ring(0);
    const B = ring(neck);
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      quad(out, A[i], A[j], B[j], B[i]);
      if (!blunt) out.push(...B[i], ...B[j], ...p1);
    }
    if (blunt) quad(out, B[0], B[1], B[2], B[3]);
  }
  soup(b, out, color);
}

/** A flat strip of water (or any flat sheet) along a line on the ground, `half` wide each side. */
export function strip(b: Builder, path: XZ[], half: number, y: number, color: number, o?: Opts): void {
  sweep(b, path, [[-half, y], [half, y]], color, { caps: false, ...o });
}

// ------------------------------------------------------------------ ground and small things

/** A patch of trodden or metalled ground just above the grass. */
export function ground(b: Builder, x0: number, x1: number, z0: number, z1: number, color: number, h = 0.03): void {
  b.box(x1 - x0, h, z1 - z0, color, { at: [(x0 + x1) / 2, 0, (z0 + z1) / 2], ...NJ });
}

export const TRACK = mix(P.earth, P.mud, 0.45);

/** A pyramid of stacked leather or wooden fire buckets on a trough of water, facing +Z in its own frame. */
export function buckets(b: Builder, at: Vec3, rotY: number, color: number, trough: number): void {
  b.group({ at, rotY }, () => {
    b.box(1.7, 0.62, 0.72, trough);
    b.box(1.5, 0.02, 0.52, P.water, { at: [0, 0.62, 0], mat: 'glass', ...NJ });
    for (const y of [0.1, 0.44]) b.box(1.76, 0.06, 0.78, P.sugiBoard, { at: [0, y, 0], ...NJ });
    b.box(1.8, 0.07, 0.5, trough, { at: [0, 0.68, 0] });
    b.loose(() => {
      for (let r = 0; r < 3; r++) {
        const n = 4 - r;
        for (let i = 0; i < n; i++) b.cyl(0.17, 0.3, color, { at: [(i - (n - 1) / 2) * 0.4, 0.75 + r * 0.31, 0], rTop: 0.2, segs: 7 });
      }
    });
  });
}

/** A round-headed stone figure of Jizo about 0.9 m high with a red bib, facing +Z in its own frame. */
export function jizo(b: Builder, at: Vec3, h: number, rotY = 0): void {
  return b.lasting(() => {
    b.group({ at, rotY, scale: h / 0.95 }, () => {
      b.box(0.46, 0.2, 0.4, P.ishigaki);
      b.lathe([[0.17, 0], [0.2, 0.2], [0.17, 0.42], [0.08, 0.5], [0.07, 0.53]], P.ishigaki, { at: [0, 0.2, 0], segs: 8 });
      b.sphere(0.12, tint(P.ishigaki, 0.05), { at: [0, 0.82, 0], segs: 8 });
      b.box(0.26, 0.2, 0.06, P.doorRed, { at: [0, 0.44, 0.18], rot: [-0.12, 0, 0], ...NJ });
    });
  });
}

/** A ladder from p0 to p1 (centre lines), w wide, with rungs. */
export function ladder(b: Builder, p0: Vec3, p1: Vec3, w: number, color: number, rung = 0.42, side: XZ = [1, 0]): void {
  const s = (p: Vec3, k: number): Vec3 => [p[0] + side[0] * k * w * 0.5, p[1], p[2] + side[1] * k * w * 0.5];
  const list = [-1, 1].map((k) => ({ p0: s(p0, k), p1: s(p1, k), r: 0.05, blunt: true }));
  const n = Math.floor(Math.hypot(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]) / rung);
  for (let i = 1; i < n; i++) {
    const t = i / n;
    const m: Vec3 = [p0[0] + (p1[0] - p0[0]) * t, p0[1] + (p1[1] - p0[1]) * t, p0[2] + (p1[2] - p0[2]) * t];
    list.push({ p0: s(m, -1), p1: s(m, 1), r: 0.03, blunt: true });
  }
  stakes(b, list, color);
}

/** A bronze fire bell, `r` across the mouth radius, hung so that its crown is at `at`. */
export function bell(b: Builder, at: Vec3, r: number): void {
  b.lathe([[r, 0], [r * 0.94, r * 0.5], [r * 0.82, r * 1.5], [r * 0.5, r * 2.0], [0, r * 2.1]], P.bronze, { at: [at[0], at[1] - r * 2.1, at[2]], segs: 9, ...NJ });
}

/** A low board roof weighted with stones: ridge along X, slopes front and back. */
export function boardRoof(b: Builder, w: number, d: number, h: number, at: Vec3, o?: { wall?: number; overhang?: number; stones?: boolean }): void {
  const ov = o?.overhang ?? 0.45;
  b.gable(w, d, h, P.kokera, { at, overhang: ov, thick: 0.08, wall: o?.wall ?? P.sugiBoard });
  if (o?.stones === false) return;
  const L = w + ov * 2;
  const y = (z: number) => at[1] + h * (1 - Math.abs(z) / (d / 2)) + 0.12;
  for (const k of [0.45, 0.95]) {
    b.sym((s) => {
      const z = (s * k * d) / 2;
      b.box(L, 0.05, 0.08, P.sugiBoard, { at: [at[0], y(z), at[2] + z] });
      const n = Math.max(2, Math.round(L / 1.1));
      for (let i = 0; i < n; i++) b.blob(0.13, P.ishigaki, { at: [at[0] + (i - (n - 1) / 2) * (L / n), y(z) + 0.1, at[2] + z], stretch: [1.3, 0.7, 1], detail: 0 });
    });
  }
}
