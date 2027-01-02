import * as THREE from 'three';
import { P, tint, type Builder, type Vec3 } from '@ah/kit';

/*
 * Shared helpers for "Stage, Playhouse and Cinema". No stage of this lineage is another one altered, so
 * nothing here has to line up between stages: these are drawing helpers. Signs carry crests, stripes and
 * plain colours only, never writing.
 */

/** A vertical prism on a plan outline of (x, z) points, standing on height `y`. `holes` are cut through it. */
export function prism(
  b: Builder,
  pts: [number, number][],
  y: number,
  h: number,
  color: number,
  o: { mat?: 'matte' | 'glass'; jitter?: boolean; glow?: boolean; holes?: [number, number][][] } = {},
): void {
  const s = new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, -z)));
  for (const hole of o.holes ?? []) s.holes.push(new THREE.Path(hole.map(([x, z]) => new THREE.Vector2(x, -z))));
  const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false });
  g.rotateX(-Math.PI / 2);
  b.add(g, color, { at: [0, y, 0], mat: o.mat, jitter: o.jitter, glow: o.glow });
}

/** Points on an arc in plan, from angle a0 to a1 (0 looks along +X, a quarter turn along +Z). */
export function arc(cx: number, cz: number, r: number, a0: number, a1: number, n: number): [number, number][] {
  const out: [number, number][] = [];
  for (let i = 0; i <= n; i++) {
    const a = a0 + ((a1 - a0) * i) / n;
    out.push([cx + Math.cos(a) * r, cz + Math.sin(a) * r]);
  }
  return out;
}

/** Someone sitting on the ground or on a mat. About 28 triangles. */
export function sitter(b: Builder, at: Vec3, color: number, s = 1): void {
  return b.loose(() => {
    b.cone(0.34 * s, 0.75 * s, color, { at, segs: 4, rotY: at[0] * 3.1 + at[2] });
    b.blob(0.13 * s, 0xd9b08c, { at: [at[0], at[1] + 0.8 * s, at[2]], detail: 0, jitter: false });
  });
}

/** Someone standing. About 40 triangles. */
export function stander(b: Builder, at: Vec3, color: number, s = 1): void {
  return b.loose(() => {
    b.cyl(0.25 * s, 1.38 * s, color, { at, rTop: 0.14 * s, segs: 5 });
    b.blob(0.14 * s, 0xd9b08c, { at: [at[0], at[1] + 1.5 * s, at[2]], detail: 0, jitter: false });
  });
}

/** The quiet indigos, browns and greys an audience wore. */
export const CLOTH = [P.norenIndigo, tint(P.norenIndigo, 0.12), P.norenBrown, tint(P.sugiBoard, -0.08), tint(P.bengara, 0.03), tint(P.jurakuWall, -0.1)] as const;

/** A paper lantern hanging with its foot at `at`. `band` paints a stripe round it; `pool` lights the ground. */
export function lantern(b: Builder, at: Vec3, r = 0.2, o: { band?: number; pool?: number; ground?: number; lit?: boolean } = {}): void {
  return b.loose(() => {
    const h = r * 2.6;
    b.cyl(r, h, o.lit === false ? P.shojiPaper : P.windowLit, { at, segs: 6, jitter: false, glow: o.lit === false ? false : undefined });
    if (o.band !== undefined) b.cyl(r * 1.04, h * 0.28, o.band, { at: [at[0], at[1] + h * 0.36, at[2]], segs: 6, jitter: false });
    b.cyl(r * 0.62, h * 1.14, P.black, { at: [at[0], at[1] - h * 0.07, at[2]], segs: 5, jitter: false });
    if (o.pool) b.light([at[0], o.ground ?? 0, at[2]], o.pool, 0xffb468);
  });
}

/** A tall cotton banner on a pole (nobori): a plain coloured strip with a band and a crest, no writing. */
export function nobori(b: Builder, at: Vec3, h: number, cloth: number, o: { w?: number; band?: number; rotY?: number; pole?: number } = {}): void {
  return b.loose(() => {
    const w = o.w ?? 0.7;
    b.group({ at, rotY: o.rotY ?? 0 }, () => {
      b.cyl(0.05, h, o.pole ?? P.bamboo, { segs: 4 });
      b.box(w + 0.1, 0.05, 0.05, o.pole ?? P.bamboo, { at: [w / 2, h - 0.15, 0], jitter: false });
      b.box(w, h * 0.72, 0.03, cloth, { at: [w / 2 + 0.04, h * 0.27 - 0.15, 0] });
      const band = o.band ?? P.shikkui;
      b.box(w, h * 0.07, 0.04, band, { at: [w / 2 + 0.04, h * 0.33, 0], jitter: false });
      b.cyl(w * 0.3, 0.05, band, { at: [w / 2 + 0.04, h * 0.84, -0.025], rot: [Math.PI / 2, 0, 0], segs: 8, jitter: false });
    });
  });
}

/** A flat disc on a surface facing +Z: a crest. */
export function crest(b: Builder, at: Vec3, r: number, color: number, inner?: number, glow?: boolean): void {
  b.panel(r * 2, r * 2, color, { at: [at[0], at[1] - r, at[2]], shape: 'circle', depth: 0.03, glow });
  if (inner !== undefined) b.panel(r * 1.1, r * 1.1, inner, { at: [at[0], at[1] - r * 0.55, at[2]], shape: 'circle', depth: 0.05, glow });
}

/** A bicycle standing along local X. */
export function bicycle(b: Builder, at: Vec3, rotY: number, color: number): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      for (const x of [-0.5, 0.5]) b.add(new THREE.TorusGeometry(0.31, 0.03, 3, 9), P.black, { at: [x, 0.33, 0], jitter: false });
      b.beam([-0.5, 0.33, 0], [-0.1, 0.75, 0], 0.05, 0.05, color);
      b.beam([-0.1, 0.75, 0], [0.4, 0.8, 0], 0.05, 0.05, color);
      b.beam([0.5, 0.33, 0], [0.36, 0.98, 0], 0.05, 0.05, color);
      b.box(0.24, 0.07, 0.12, P.black, { at: [-0.14, 0.85, 0], jitter: false });
      b.box(0.05, 0.04, 0.5, P.steel, { at: [0.36, 0.97, 0], jitter: false });
    });
  });
}

/** Someone's basket of burning pine on an iron tripod: the light of a night performance. */
export function fireBasket(b: Builder, at: Vec3): void {
  return b.loose(() => {
    b.group({ at }, () => {
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2;
        b.beam([Math.cos(a) * 0.45, 0, Math.sin(a) * 0.45], [Math.cos(a) * 0.1, 1.25, Math.sin(a) * 0.1], 0.05, 0.05, P.iron, { jitter: false });
      }
      b.cyl(0.18, 0.35, P.iron, { at: [0, 1.2, 0], rTop: 0.32, segs: 6, jitter: false });
      b.cone(0.24, 0.55, P.windowLit, { at: [0, 1.52, 0], segs: 5, jitter: false });
      b.light([0, 0, 0], 5, 0xff9c4a);
    });
  });
}
