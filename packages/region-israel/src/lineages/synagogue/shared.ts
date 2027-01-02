import * as THREE from 'three';
import { P, tint, type Builder, type Vec3 } from '@ah/kit';

/** A flat patch of colour, a centimetre thick, for the parts of a mosaic the kit has no field for. `k` stacks it above the panel. */
export function patch(b: Builder, w: number, d: number, x: number, y: number, z: number, color: number, k = 1, rotY = 0) {
  b.box(w, 0.012, d, color, { at: [x, y + (k - 1) * 0.012, z], rotY, jitter: false });
}

/** A plain seven-branched lampstand lying flat in a floor, its foot towards +Z. Height h. */
export function lampstandFlat(b: Builder, h: number, x: number, y: number, z: number, color: number) {
  const t = h * 0.075, top = z - h / 2;
  b.group({ at: [x, y, top + h * 0.12], rot: [-Math.PI / 2, 0, 0] }, () => {
    for (const r of [0.15, 0.29, 0.43]) b.add(new THREE.RingGeometry(h * r - t / 2, h * r + t / 2, 10, 1, Math.PI, Math.PI), color, { jitter: false });
  });
  patch(b, t, h * 0.88, x, y, top + h * 0.56, color);
  patch(b, h * 0.4, t, x, y, z + h / 2 - t / 2, color);
  patch(b, h * 0.98, t, x, y, top + h * 0.08, color);
}

/** The same in relief on a wall facing +Z. `at` is the middle of its foot on the wall face. */
export function lampstandRelief(b: Builder, h: number, at: Vec3, color: number) {
  const t = h * 0.035, y = h * 0.9;
  b.group({ at }, () => {
    for (const r of [0.15, 0.3, 0.45]) b.add(new THREE.TorusGeometry(h * r, t, 4, 12, Math.PI), color, { at: [0, y, 0.03], rot: [0, 0, Math.PI], jitter: false });
    b.box(t * 2, y, 0.12, color, { at: [0, 0, 0.03], jitter: false });
    b.box(h * 0.42, t * 2, 0.14, color, { at: [0, 0, 0.03], jitter: false });
    for (let i = -3; i <= 3; i++) b.box(t * 2.6, h * 0.08, 0.14, color, { at: [i * h * 0.15, y, 0.03], jitter: false });
  });
}

/** A six-pointed star of two outlined triangles on a wall facing +Z, r to its points; `at` its middle. */
export function star(b: Builder, r: number, at: Vec3, color: number) {
  const tri = (k: number, s: number): [number, number][] => [0, 1, 2].map((i) => { const a = (i / 3) * Math.PI * 2 + (s > 0 ? 0 : Math.PI); return [Math.sin(a) * k, Math.cos(a) * k]; });
  b.extrude(tri(r, 1), 0.06, color, { at: [at[0], at[1], at[2] + 0.03], holes: [tri(r * 0.7, 1)], jitter: false });
  b.extrude(tri(r, -1), 0.06, color, { at: [at[0], at[1], at[2] + 0.045], holes: [tri(r * 0.7, -1)], jitter: false });
}

/** Two round-headed tablets, blank, on a wall facing +Z. */
export function tablets(b: Builder, h: number, at: Vec3, color: number) {
  for (const s of [-1, 1]) {
    b.panel(h * 0.56, h, color, { at: [at[0] + s * h * 0.29, at[1], at[2]], shape: 'round', depth: 0.09 });
    // the commandments are a few abstract strokes
    for (let i = 0; i < 5; i++) b.panel(h * 0.32, h * 0.045, tint(color, -0.22), { at: [at[0] + s * h * 0.29, at[1] + h * (0.12 + i * 0.12), at[2] + 0.07], depth: 0.03 });
  }
}

/** A glass oil lamp or a ring of them on a chain from height `top`; it lights the floor under it. */
export function hangingLamp(b: Builder, x: number, y: number, z: number, top: number, r = 0.28) {
  return b.loose(() => {
    b.cyl(r * 1.15, 0.05, P.bronze, { at: [x, y, z], segs: 8, jitter: false });
    b.cyl(r, 0.13, P.windowLit, { at: [x, y + 0.05, z], segs: 8, jitter: false });
    b.box(0.03, top - y - 0.1, 0.03, P.bronze, { at: [x, y + 0.1, z], jitter: false });
    b.light([x, 0.1, z], 3.4, 0xffb060);
  });
}

/** A row of long wooden benches with backs, facing -Z (the ark). */
export function pews(b: Builder, w: number, x: number, y: number, zs: number[], color: number) {
  return b.loose(() => {
    for (const z of zs) {
      b.box(w, 0.44, 0.38, color, { at: [x, y, z], jitter: false });
      b.box(w, 0.5, 0.06, tint(color, -0.04), { at: [x, y + 0.42, z + 0.2], jitter: false });
    }
  });
}

/** A wooden cupboard for the scrolls with a curtain over its doors, its back at z and its front towards +Z. */
export function ark(b: Builder, w: number, h: number, at: Vec3, wood: number, cloth: number) {
  return b.loose(() => {
    const [x, y, z] = at, d = 0.6;
    b.box(w, h, d, wood, { at: [x, y, z + d / 2], jitter: false });
    b.box(w * 1.14, h * 0.07, d + 0.16, tint(wood, 0.05), { at: [x, y + h, z + d / 2], jitter: false });
    b.panel(w * 0.68, h * 0.8, cloth, { at: [x, y + h * 0.06, z + d], depth: 0.05 });
  });
}
