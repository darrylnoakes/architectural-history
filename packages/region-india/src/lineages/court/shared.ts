import { P, mix, tint, type Builder, type Vec3 } from '@ah/kit';
import * as THREE from 'three';

/* Small helpers for the court lineage: flat panes, compound walls, the furniture of an office yard. */

export type Side = '+z' | '-z' | '+x' | '-x';

/** Trodden earth of a yard: paler than ploughed soil. */
export const EARTH = mix(P.earth, P.riverSand, 0.45);

/** One flat rectangle on a wall: the middle of its bottom edge on the wall face, and its size. */
export interface Pane { x: number; y: number; z: number; w: number; h: number; f: Side }

/** Many flat rectangles as one piece, two triangles each: windows, shutters, bands of paint. */
export function panes(b: Builder, list: Pane[], color: number, o: { out?: number; mat?: 'glass'; glow?: boolean } = {}) {
  if (!list.length) return;
  const out = o.out ?? 0.04;
  const p: number[] = [];
  for (const { x, y, z, w, h, f } of list) {
    const alongX = f === '+z' || f === '-z';
    const s = f === '+z' || f === '+x' ? 1 : -1;
    // corners left to right as seen from outside
    const c = (u: number, v: number): Vec3 => {
      if (alongX) return [x + u * s, y + v, z + out * s];
      return [x + out * s, y + v, z - u * s];
    };
    const [A, B, C, D] = [c(-w / 2, 0), c(w / 2, 0), c(w / 2, h), c(-w / 2, h)];
    p.push(...A, ...B, ...C, ...A, ...C, ...D);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.computeVertexNormals();
  b.add(g, color, { jitter: false, mat: o.mat, glow: o.glow });
}

/** A straight wall between two points on one axis, with a coping, and its collider. */
export function wall(b: Builder, x0: number, z0: number, x1: number, z1: number, h: number, t: number, color: number, cap?: number) {
  const w = Math.abs(x1 - x0) || t;
  const d = Math.abs(z1 - z0) || t;
  const at: Vec3 = [(x0 + x1) / 2, 0, (z0 + z1) / 2];
  b.box(w, h, d, color, { at });
  if (cap !== undefined) b.box(w + 0.12, 0.12, d + 0.12, cap, { at: [at[0], h, at[2]] });
  b.collider(w, d, { at });
}

/** A walled compound with one gap in the front wall. */
export function compound(
  b: Builder,
  o: { x: number; z0: number; z1: number; h: number; t: number; color: number; cap?: number; gate: number; gateX?: number },
) {
  const { x, z0, z1, h, t, color, cap, gate } = o;
  const gx = o.gateX ?? 0;
  wall(b, -x, z0, x, z0, h, t, color, cap);
  b.sym((s) => wall(b, s * x, z0 + t / 2, s * x, z1 - t / 2, h, t, color, cap));
  wall(b, -x - t / 2, z1, gx - gate / 2, z1, h, t, color, cap);
  wall(b, gx + gate / 2, z1, x + t / 2, z1, h, t, color, cap);
}

/** A torch or oil lamp on a post, for the years before kerosene. */
export function torch(b: Builder, at: Vec3, h = 1.9) {
  return b.loose(() => {
    b.cyl(0.05, h, P.bark, { at, segs: 5 });
    b.cyl(0.07, 0.16, P.terracotta, { at: [at[0], at[1] + h, at[2]], rTop: 0.13, segs: 6 });
    b.cone(0.07, 0.2, P.windowLit, { at: [at[0], at[1] + h + 0.14, at[2]], segs: 5, jitter: false });
    b.light(at, 3.6, 0xffa850);
  });
}

/** A saddle horse, plainly blocked out; its nose is toward local +Z. */
export function horse(b: Builder, at: Vec3, rotY: number, color: number) {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      b.box(0.46, 0.56, 1.45, color, { at: [0, 0.85, 0] });
      b.beam([0, 1.25, 0.6], [0, 1.85, 1.0], 0.24, 0.38, color);
      b.beam([0, 1.85, 0.9], [0, 1.62, 1.42], 0.2, 0.24, color);
      for (const x of [-0.15, 0.15]) for (const z of [-0.58, 0.58]) b.box(0.13, 0.88, 0.15, tint(color, -0.05), { at: [x, 0, z] });
      b.beam([0, 1.35, -0.72], [0, 0.7, -0.9], 0.1, 0.1, tint(color, -0.12));
    });
  });
}

/** A petition writer's pitch: a mat, a sloping desk on the ground and a tin or wooden box. */
export function writersMat(b: Builder, at: Vec3, rotY: number, mat: number) {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      b.box(2.0, 0.04, 1.5, mat, { at: [0, 0, 0] });
      b.box(0.7, 0.3, 0.45, P.bark, { at: [0, 0.04, 0.2] });
      b.box(0.5, 0.02, 0.34, P.white, { at: [0, 0.34, 0.2] });
      b.box(0.5, 0.32, 0.36, P.doorRed, { at: [-0.65, 0.04, -0.4] });
    });
  });
}

/** A typist's or lawyer's table with a bench. */
export function deskAndBench(b: Builder, at: Vec3, rotY: number) {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      b.box(1.3, 0.06, 0.65, P.bark, { at: [0, 0.72, 0] });
      b.sym((s) => b.box(0.06, 0.72, 0.6, P.bark, { at: [s * 0.58, 0, 0] }));
      b.box(0.36, 0.2, 0.34, P.castIron, { at: [0.2, 0.78, 0] });
      b.box(1.4, 0.06, 0.3, tint(P.bark, 0.06), { at: [0, 0.42, 0.75] });
      b.sym((s) => b.box(0.06, 0.42, 0.28, P.bark, { at: [s * 0.6, 0, 0.75] }));
    });
  });
}

/** An open shed: four posts and a sloping sheet roof, high at the back. */
export function tinShed(b: Builder, w: number, d: number, h: number, at: Vec3, color: number, rotY = 0) {
  b.group({ at, rotY }, () => {
    for (const x of [-w / 2 + 0.1, w / 2 - 0.1]) {
      b.box(0.1, h + 0.5, 0.1, P.bark, { at: [x, 0, -d / 2 + 0.1] });
      b.box(0.1, h, 0.1, P.bark, { at: [x, 0, d / 2 - 0.1] });
    }
    b.beam([0, h + 0.58, -d / 2 - 0.2], [0, h - 0.02, d / 2 + 0.3], w + 0.4, 0.06, color);
  });
}

/** A flagstaff with the national flag: three bands, no emblem drawn at this size but a blue dot. */
export function indianFlag(b: Builder, at: Vec3, h: number) {
  const q = { jitter: false as const };
  b.cyl(0.09, h, P.aluminium, { at, rTop: 0.05, segs: 6, ...q });
  const [x, y, z] = at;
  b.loose(() => {
    [P.islamicGreen, P.white, P.saffron].forEach((c, i) => b.box(1.8, 0.4, 0.04, c, { at: [x + 0.95, y + h - 1.35 + i * 0.4, z], ...q }));
    b.panel(0.3, 0.3, P.doorBlue, { shape: 'circle', at: [x + 0.95, y + h - 0.9, z + 0.02], depth: 0.02 });
  });
}

/** A utility jeep with a canvas hood, nose toward local +Z. */
export function jeep(b: Builder, color: number, at: Vec3, rotY: number) {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      b.box(1.45, 0.5, 3.3, color, { at: [0, 0.42, 0] });
      b.box(1.1, 0.34, 1.1, tint(color, 0.03), { at: [0, 0.92, 1.05] });
      b.box(1.42, 0.86, 1.9, P.limewashOld, { at: [0, 0.92, -0.6] });
      panes(b, [{ x: 0, y: 1.15, z: 0.35, w: 1.2, h: 0.45, f: '+z' }], P.windowDark, { glow: false });
      b.sym((s) => {
        b.box(0.28, 0.1, 0.9, color, { at: [s * 0.72, 0.78, 1.15] });
        panes(b, [{ x: s * 0.71, y: 1.1, z: -0.1, w: 0.7, h: 0.5, f: s > 0 ? '+x' : '-x' }], P.windowDark, { glow: false });
        b.sphere(0.11, 0xe8e2c0, { at: [s * 0.4, 0.95, 1.62], segs: 6 });
        for (const z of [-1.05, 1.1]) b.log(0.35, 0.2, 0x1d1d1f, { at: [s * 0.7, 0, z], segs: 8 });
      });
    });
  });
}

/** Trodden earth or gravel laid over the open part of a yard: a thin sheet just clear of the ground. */
export function yard(b: Builder, x0: number, x1: number, z0: number, z1: number, color: number) {
  b.box(x1 - x0, 0.03, z1 - z0, color, { at: [(x0 + x1) / 2, 0, (z0 + z1) / 2], jitter: false });
}
