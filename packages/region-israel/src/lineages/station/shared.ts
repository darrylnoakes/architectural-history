import * as THREE from 'three';
import { P, facingAngle, mix, tint, type Builder, type Facing, type Vec3 } from '@ah/kit';

/*
 * Helpers for the Road Station, Railway and Bus Station lineage. The road or the town is always at +Z;
 * the rails, where there are any, run along X. Repeated small parts (posts, sleepers, panes, bars) are
 * merged into single meshes. On every railway stage the top of the rails is RAIL above the ground.
 */

export type Bx = [x: number, y: number, z: number, w: number, h: number, d: number];
export type Rect = [u: number, y: number, w: number, h: number];
export type V = readonly [number, number, number];
export const Q = { jitter: false as const };

/** Height of the top of the rails above the ground, and the two gauges (between the rails). */
export const RAIL = 0.45;
export const METRE = 1.0;
export const STANDARD = 1.435;

/** The dark of a doorway: not a glazing colour, which would light up at night. */
export const SHADE = 0x43382d;

export const range = (n: number, a: number, b: number): number[] => Array.from({ length: n }, (_, i) => (n < 2 ? (a + b) / 2 : a + ((b - a) * i) / (n - 1)));

export function soup(b: Builder, pos: number[], color: number, o?: { glow?: boolean; mat?: 'matte' | 'glass' }): void {
  if (!pos.length) return;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  b.add(g, color, { jitter: false, ...o });
}

export function quad(out: number[], a: V, b: V, c: V, d: V): void {
  out.push(...a, ...b, ...c, ...a, ...c, ...d);
}

/** Many boxes of one colour in one piece; undersides only if asked for. */
export function boxes(b: Builder, list: readonly Bx[], color: number, o?: { under?: boolean; glow?: boolean; mat?: 'matte' | 'glass' }): void {
  const out: number[] = [];
  for (const [x, y, z, w, h, d] of list) {
    const x0 = x - w / 2, x1 = x + w / 2, y1 = y + h, z0 = z - d / 2, z1 = z + d / 2;
    quad(out, [x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0]);
    quad(out, [x0, y, z1], [x1, y, z1], [x1, y1, z1], [x0, y1, z1]);
    quad(out, [x1, y, z0], [x0, y, z0], [x0, y1, z0], [x1, y1, z0]);
    quad(out, [x1, y, z1], [x1, y, z0], [x1, y1, z0], [x1, y1, z1]);
    quad(out, [x0, y, z0], [x0, y, z1], [x0, y1, z1], [x0, y1, z0]);
    if (o?.under) quad(out, [x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]);
  }
  soup(b, out, color, o && { glow: o.glow, mat: o.mat });
}

/** Thin three-sided bars from point to point, all in one piece: lattice, trusses, wires, handrails. */
export function bars(b: Builder, list: readonly (readonly [V, V])[], r: number, color: number): void {
  const out: number[] = [];
  const up = new THREE.Vector3(0, 1, 0), side = new THREE.Vector3(1, 0, 0);
  for (const [p, q] of list) {
    const a = new THREE.Vector3(...p), c = new THREE.Vector3(...q);
    const d = c.clone().sub(a).normalize();
    const e = d.clone().cross(Math.abs(d.y) > 0.9 ? side : up).normalize();
    const f = d.clone().cross(e);
    const at = (o: THREE.Vector3, k: number): V => {
      const t = (k / 3) * Math.PI * 2;
      return [o.x + (e.x * Math.cos(t) + f.x * Math.sin(t)) * r, o.y + (e.y * Math.cos(t) + f.y * Math.sin(t)) * r, o.z + (e.z * Math.cos(t) + f.z * Math.sin(t)) * r];
    };
    for (let k = 0; k < 3; k++) quad(out, at(a, k), at(a, k + 1), at(c, k + 1), at(c, k));
  }
  soup(b, out, color);
}

const onWall = (at: Vec3, facing: Facing) => {
  const a = facingAngle(facing), c = Math.cos(a), s = Math.sin(a);
  return (u: number, y: number, k: number): V => [at[0] + u * c + k * s, at[1] + y, at[2] - u * s + k * c];
};

/** Flat rectangles [u, y, w, h] on a wall plane, in one mesh. u runs to the right as you face the wall. */
export function wallRects(b: Builder, rects: readonly Rect[], color: number, at: Vec3, facing: Facing, push = 0.04, o?: { glow?: boolean; mat?: 'matte' | 'glass' }): void {
  const p = onWall(at, facing), out: number[] = [];
  for (const [u, y, w, h] of rects) quad(out, p(u - w / 2, y, push), p(u + w / 2, y, push), p(u + w / 2, y + h, push), p(u - w / 2, y + h, push));
  soup(b, out, color, o);
}

/** Panes or leaves with a segmental (`flat`) or round head, merged. h is to the crown. */
export function wallHeads(b: Builder, rects: readonly Rect[], color: number, at: Vec3, facing: Facing, push = 0.04, o?: { glow?: boolean; round?: boolean }): void {
  const p = onWall(at, facing), out: number[] = [];
  for (const [u, y, w, h] of rects) {
    const rise = o?.round ? w / 2 : w * 0.18, n = o?.round ? 8 : 5;
    const pts: V[] = [p(u - w / 2, y, push), p(u + w / 2, y, push)];
    for (let i = 0; i <= n; i++) {
      const t = (i / n) * Math.PI;
      pts.push(p(u + (Math.cos(t) * w) / 2, y + h - rise + Math.sin(t) * rise, push));
    }
    for (let i = 1; i + 1 < pts.length; i++) out.push(...pts[0]!, ...pts[i]!, ...pts[i + 1]!);
  }
  soup(b, out, color, o && { glow: o.glow });
}

/** A flat disc on a wall (a clock dial), d across; `at` is its lowest point. */
export function disc(b: Builder, d: number, color: number, at: Vec3, facing: Facing, push = 0.05, o?: { glow?: boolean }): void {
  const p = onWall(at, facing), out: number[] = [], n = 14;
  const q = (i: number) => p((Math.cos((i / n) * Math.PI * 2) * d) / 2, d / 2 + (Math.sin((i / n) * Math.PI * 2) * d) / 2, push);
  for (let i = 0; i < n; i++) out.push(...p(0, d / 2, push), ...q(i), ...q(i + 1));
  soup(b, out, color, o);
}

/** People standing about: a tapered body and a head, 26 triangles each, one mesh to a colour. */
export function people(b: Builder, list: readonly V[], colors: readonly number[]): void {
  return b.loose(() => {
    const heads: number[] = [];
    const by = new Map<number, number[]>();
    list.forEach(([x, y, z], i) => {
      const c = colors[i % colors.length]!, out = by.get(c) ?? [];
      by.set(c, out);
      const ring = (r: number, yy: number, k: number, n: number): V => [x + Math.sin((k / n) * Math.PI * 2) * r, yy, z + Math.cos((k / n) * Math.PI * 2) * r];
      for (let k = 0; k < 5; k++) {
        quad(out, ring(0.21, y, k, 5), ring(0.21, y, k + 1, 5), ring(0.15, y + 1.42, k + 1, 5), ring(0.15, y + 1.42, k, 5));
        out.push(...ring(0.15, y + 1.42, k, 5), ...ring(0.15, y + 1.42, k + 1, 5), x, y + 1.46, z);
      }
      for (let k = 0; k < 4; k++) {
        heads.push(...ring(0.14, y + 1.56, k, 4), ...ring(0.14, y + 1.56, k + 1, 4), x, y + 1.74, z);
        heads.push(...ring(0.14, y + 1.56, k + 1, 4), ...ring(0.14, y + 1.56, k, 4), x, y + 1.38, z);
      }
    });
    for (const [c, out] of by) soup(b, out, c);
    soup(b, heads, 0xc49a78);
  });
}

/** A bench along X: a seat on two blocks, with a back if asked for. */
export function benches(b: Builder, places: readonly V[], color: number, w = 1.7): void {
  return b.loose(() => {
    boxes(b, places.flatMap(([x, y, z]): Bx[] => [[x, y + 0.4, z, w, 0.07, 0.45], [x - w * 0.35, y, z, 0.1, 0.4, 0.38], [x + w * 0.35, y, z, 0.1, 0.4, 0.38]]), color, { under: true });
  });
}

// ------------------------------------------------------------------ animals and carts

/** Small horses, each nose toward its own +Z: [x, z, rotY, coat]. About 60 triangles each. */
export function horses(b: Builder, list: readonly (readonly [number, number, number, number])[], y = 0): void {
  return b.loose(() => {
    for (const [x, z, rotY, coat] of list) b.group({ at: [x, y, z], rotY }, () => {
      const dark = mix(coat, P.black, 0.55);
      boxes(b, [
        [0, 0.8, 0, 0.42, 0.52, 1.35],
        [0.13, 0, 0.52, 0.12, 0.82, 0.13], [-0.13, 0, 0.52, 0.12, 0.82, 0.13], [0.13, 0, -0.52, 0.12, 0.82, 0.13], [-0.13, 0, -0.52, 0.12, 0.82, 0.13],
      ], coat, { under: true });
      b.beam([0, 1.12, 0.52], [0, 1.68, 0.92], 0.2, 0.34, coat, Q);
      b.beam([0, 1.7, 0.82], [0, 1.4, 1.3], 0.17, 0.21, coat, Q);
      b.beam([0, 1.42, 0.45], [0, 1.88, 0.76], 0.07, 0.14, dark, Q);
      b.beam([0, 1.24, -0.64], [0, 0.55, -0.84], 0.09, 0.09, dark, Q);
    });
  });
}

/** A solid or spoked cart wheel with its axle along X. */
export function cartWheel(b: Builder, at: Vec3, r: number, color: number, o?: { lying?: boolean }): void {
  return b.loose(() => {
    b.group({ at, rot: o?.lying ? [0, 0, 0] : [0, 0, Math.PI / 2] }, () => {
      b.lathe([[r * 0.84, -0.04], [r, -0.04], [r, 0.04], [r * 0.84, 0.04], [r * 0.84, -0.04]], color, { segs: 12, ...Q });
      b.cyl(0.09, 0.2, color, { at: [0, -0.1, 0], segs: 6, ...Q });
      for (const a of [0, 1, 2]) b.box(r * 1.75, 0.05, 0.07, color, { at: [0, -0.025, 0], rotY: (a * Math.PI) / 3, ...Q });
    });
  });
}

/** A light two-wheeled cart, pole toward +Z. */
export function cart(b: Builder, at: Vec3, rotY: number, color: number): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      boxes(b, [
        [0, 0.75, 0, 1.3, 0.1, 2.2], [0.62, 0.85, 0, 0.06, 0.5, 2.2], [-0.62, 0.85, 0, 0.06, 0.5, 2.2], [0, 0.85, -1.07, 1.24, 0.5, 0.06],
      ], color, { under: true });
      b.beam([0, 0.75, 1.0], [0, 0.55, 3.4], 0.09, 0.09, color, Q);
      b.box(1.5, 0.08, 0.1, color, { at: [0, 0.55, 3.3], ...Q });
      b.sym((s) => cartWheel(b, [s * 0.78, 0.6, 0], 0.6, tint(color, -0.06)));
    });
  });
}

// ------------------------------------------------------------------ the railway

/** The bed of broken stone under one straight track along X; `half` is half its width at the top. */
export function ballast(b: Builder, z: number, x0: number, x1: number, half = 1.5, color: number = mix(P.gravel, P.wadiGravel, 0.5)): void {
  const y = 0.2, f = half + 0.4, o: number[] = [];
  quad(o, [x0, y, z - half], [x0, y, z + half], [x1, y, z + half], [x1, y, z - half]);
  for (const s of [-1, 1]) quad(o, [x0, 0, z + s * f], [x1, 0, z + s * f], [x1, y, z + s * half], [x0, y, z + s * half]);
  for (const x of [x0, x1]) quad(o, [x, 0, z - f], [x, 0, z + f], [x, y, z + half], [x, y, z - half]);
  soup(b, o, color);
}

/** Sleepers and rails of one straight track along X, centred on z. */
export function rails(b: Builder, z: number, x0: number, x1: number, gauge: number, o?: { sleeper?: number; steel?: number; pitch?: number; skip?: (x: number) => boolean }): void {
  const xc = (x0 + x1) / 2, L = x1 - x0, hw = gauge * (gauge > 1.3 ? 0.85 : 0.95), out: number[] = [];
  const n = Math.max(1, Math.round(L / (o?.pitch ?? 0.95)));
  for (let i = 0; i < n; i++) {
    const x = x0 + ((i + 0.5) * L) / n, y = 0.26;
    if (o?.skip?.(x)) continue;
    quad(out, [x - 0.13, y, z - hw], [x - 0.13, y, z + hw], [x + 0.13, y, z + hw], [x + 0.13, y, z - hw]);
  }
  soup(b, out, o?.sleeper ?? mix(P.oakDark, P.oakSilver, 0.3));
  boxes(b, [-1, 1].map((s): Bx => [xc, 0.2, z + s * (gauge / 2 + 0.035), L, RAIL - 0.2, 0.07]), o?.steel ?? mix(P.steel, P.rust, 0.35));
}

/** A walkable platform along X between z0 and z1, with a coping on its rail edge or edges. */
export function platform(b: Builder, x0: number, x1: number, z0: number, z1: number, y: number, edges: readonly ('+z' | '-z')[], face: number, top: number, coping: number): void {
  const L = x1 - x0, xc = (x0 + x1) / 2, d = z1 - z0, zc = (z0 + z1) / 2;
  b.box(L, y - 0.03, d, face, { at: [xc, 0, zc], ...Q });
  b.box(L, 0.03, d, top, { at: [xc, y - 0.03, zc], ...Q });
  boxes(b, edges.map((e): Bx => [xc, y - 0.14, e === '+z' ? z1 - 0.2 : z0 + 0.2, L + 0.04, 0.16, 0.5]), coping, { under: true });
  b.deck(L, d, y, { at: [xc, 0, zc] });
}

/** A ramp along X from the ground at x0 to height y at x1, between z0 and z1. */
export function ramp(b: Builder, x0: number, x1: number, z0: number, z1: number, y: number, color: number): void {
  const o: number[] = [];
  quad(o, [x0, 0.02, z1], [x1, y, z1], [x1, y, z0], [x0, 0.02, z0]);
  o.push(x0, 0, z1, x1, 0, z1, x1, y, z1, x1, 0, z0, x0, 0, z0, x1, y, z0);
  soup(b, o, color);
}

/** Small wheels as flat discs, one mesh: enough under a carriage or a wagon. */
function discs(b: Builder, xs: readonly number[], r: number, half: number): void {
  const o: number[] = [], n = 9;
  for (const x of xs) for (const s of [-1, 1]) {
    const p = (i: number): V => [x + Math.sin((i / n) * Math.PI * 2) * r, r + Math.cos((i / n) * Math.PI * 2) * r, s * (half + 0.05)];
    for (let i = 1; i < n - 1; i++) o.push(...p(0), ...p(i), ...p(i + 1));
  }
  soup(b, o, P.black);
}

/** Wheels in pairs on their axles; y 0 is the top of the rails. */
function wheels(b: Builder, xs: readonly number[], r: number, half: number, segs: number, color: number): void {
  for (const x of xs) for (const s of [-1, 1]) b.log(r, 0.12, color, { at: [x, 0, s * half], axis: 'z', segs, ...Q });
}

/**
 * A steam engine of the American kind with one small and three large pairs of wheels, and its tender: 12.6 m
 * long at k = 1, the front at x, facing -X. `k` makes it smaller for the narrow gauge.
 */
export function steamEngine(b: Builder, x: number, z: number, gauge: number, paint: number, k = 1): void {
  return b.loose(() => {
    const half = gauge / 2 / k, iron = 0x232426, brass = P.gold;
    b.group({ at: [x, RAIL, z], scale: k }, () => {
      boxes(b, [[4.1, 0.85, 0, 7.6, 0.3, 1.5], [0.15, 0.75, 0, 0.25, 0.5, 2.3], [10.5, 0.85, 0, 4.2, 0.3, 2.0], [4.2, 1.35, 1.0, 5.2, 0.07, 0.5], [4.2, 1.35, -1.0, 5.2, 0.07, 0.5]], iron, { under: true });
      b.log(0.76, 1.3, iron, { at: [1.15, 1.35, 0], segs: 10, ...Q });
      b.log(0.7, 4.4, paint, { at: [4.0, 1.41, 0], segs: 10, ...Q });
      b.cyl(0.2, 1.15, iron, { at: [1.1, 2.75, 0], rTop: 0.3, segs: 8, ...Q });
      b.cyl(0.32, 0.6, brass, { at: [3.3, 2.7, 0], rTop: 0.24, segs: 8, ...Q });
      b.cyl(0.26, 0.45, paint, { at: [4.9, 2.72, 0], segs: 8, ...Q });
      // the cab, with its window each side, and the cylinders low at the front
      boxes(b, [[6.3, 1.15, 0, 0.1, 2.0, 2.3], [7.05, 1.15, 1.12, 1.5, 0.95, 0.07], [7.05, 1.15, -1.12, 1.5, 0.95, 0.07], [6.9, 2.1, 1.12, 0.12, 1.05, 0.07], [7.7, 1.15, 1.12, 0.12, 2.0, 0.07], [6.9, 2.1, -1.12, 0.12, 1.05, 0.07], [7.7, 1.15, -1.12, 0.12, 2.0, 0.07]], paint, { under: true });
      b.vault(2.6, 2.0, iron, { at: [7.1, 3.15, 0], axis: 'x', squash: 0.22, segs: 6, ...Q });
      boxes(b, [[1.3, 0.62, 1.0, 1.1, 0.6, 0.5], [1.3, 0.62, -1.0, 1.1, 0.6, 0.5]], iron, { under: true });
      boxes(b, [[4.1, 0.66, half + 0.16, 3.7, 0.1, 0.06], [4.1, 0.66, -half - 0.16, 3.7, 0.1, 0.06]], P.steel, { under: true });
      b.panel(0.34, 0.34, P.windowLit, { at: [0.48, 2.2, 0], facing: '-x', shape: 'circle', depth: 0.1 });
      // the tender with its coal
      b.box(4.0, 1.35, 2.2, paint, { at: [10.5, 1.15, 0], ...Q });
      b.hip(2.8, 1.8, 0.5, 0x1b1b1d, { at: [10.2, 2.5, 0], ...Q });
      wheels(b, [1.0], 0.4, half, 8, iron);
      wheels(b, [2.7, 4.2, 5.7], 0.68, half, 9, iron);
      discs(b, [9.2, 11.8], 0.45, half);
    });
  });
}

/** A passenger carriage L long, centred at x, with a pale curved roof. */
export function carriage(b: Builder, x: number, z: number, L: number, gauge: number, body: number, o?: { k?: number; band?: number; roof?: number }): void {
  return b.loose(() => {
    const k = o?.k ?? 1, w = 2.8, h = 2.35, l = L / k;
    b.group({ at: [x, RAIL, z], scale: k }, () => {
      b.box(l, 0.3, 2.0, P.black, { at: [0, 0.75, 0], ...Q });
      b.box(l - 0.5, h, w, body, { at: [0, 1.0, 0], ...Q });
      b.vault(w + 0.2, l - 0.2, o?.roof ?? P.whitewashAged, { at: [0, 1.0 + h, 0], axis: 'x', squash: 0.26, segs: 6, ...Q });
      const n = Math.round(l / 1.25), win: Rect[] = [];
      for (let i = 0; i < n; i++) win.push([((i + 0.5) / n - 0.5) * (l - 0.7), 2.05, ((l - 0.7) / n) * 0.62, 0.85]);
      for (const f of ['+z', '-z'] as const) {
        const at: Vec3 = [0, 0, f === '+z' ? w / 2 : -w / 2];
        wallRects(b, win, P.windowDark, at, f, 0.03);
        wallRects(b, [[-l / 2 + 0.75, 1.1, 0.75, 2.05], [l / 2 - 0.75, 1.1, 0.75, 2.05]], tint(body, -0.08), at, f, 0.045);
        if (o?.band !== undefined) wallRects(b, [[0, 1.75, l - 0.5, 0.16]], o.band, at, f, 0.02);
      }
      discs(b, l > 10.5 ? [-l / 2 + 1.5, -l / 2 + 3.2, l / 2 - 3.2, l / 2 - 1.5] : [-l * 0.3, l * 0.3], 0.45, gauge / 2 / k);
    });
  });
}

/** A covered goods wagon (or an open one with `load`), centred at x. */
export function wagon(b: Builder, x: number, z: number, gauge: number, color: number, o?: { k?: number; load?: number }): void {
  return b.loose(() => {
    const k = o?.k ?? 1;
    b.group({ at: [x, RAIL, z], scale: k }, () => {
      b.box(6.2, 0.3, 1.9, P.black, { at: [0, 0.75, 0], ...Q });
      b.box(5.9, o?.load === undefined ? 2.1 : 1.1, 2.5, color, { at: [0, 1.0, 0], ...Q });
      if (o?.load === undefined) {
        b.vault(2.7, 6.0, tint(color, 0.1), { at: [0, 3.1, 0], axis: 'x', squash: 0.24, segs: 5, ...Q });
        for (const f of ['+z', '-z'] as const) wallRects(b, [[0, 1.1, 1.6, 1.9]], tint(color, -0.07), [0, 0, f === '+z' ? 1.25 : -1.25], f, 0.03);
      } else b.hip(5.6, 2.3, 0.6, o.load, { at: [0, 2.1, 0], ...Q });
      discs(b, [-1.9, 1.9], 0.45, gauge / 2 / k);
    });
  });
}

/** A diesel engine of the 1950s: one cab toward the back and a long narrow hood, 13 m, front at x, facing -X. */
export function dieselEngine(b: Builder, x: number, z: number, body: number, band: number): void {
  return b.loose(() => {
    b.group({ at: [x, RAIL, z] }, () => {
      b.box(13, 0.4, 2.7, P.black, { at: [6.5, 0.85, 0], ...Q });
      b.box(8.0, 1.9, 1.7, body, { at: [4.3, 1.25, 0], ...Q });
      b.box(2.2, 2.6, 2.8, body, { at: [9.4, 1.25, 0], ...Q });
      b.box(2.3, 1.7, 1.7, body, { at: [11.6, 1.25, 0], ...Q });
      b.vault(3.0, 2.5, tint(body, -0.05), { at: [9.4, 3.85, 0], axis: 'x', squash: 0.18, segs: 5, ...Q });
      boxes(b, [[4.3, 1.9, 0, 8.06, 0.35, 1.76], [9.4, 1.9, 0, 2.26, 0.35, 2.86], [11.6, 1.9, 0, 2.36, 0.35, 1.76]], band);
      for (const f of ['+z', '-z'] as const) {
        wallRects(b, [[0, 2.55, 1.5, 0.85]], P.windowDark, [9.4, 0, f === '+z' ? 1.4 : -1.4], f, 0.03, { glow: false });
        wallRects(b, range(6, -3.1, 3.1).map((u): Rect => [u, 2.35, 0.8, 0.65]), tint(body, -0.1), [4.3, 0, f === '+z' ? 0.85 : -0.85], f, 0.03);
        bars(b, [[[0.3, 2.2, f === '+z' ? 1.3 : -1.3], [8.2, 2.2, f === '+z' ? 1.3 : -1.3]], ...range(5, 0.3, 8.2).map((u): [V, V] => [[u, 1.25, f === '+z' ? 1.3 : -1.3], [u, 2.2, f === '+z' ? 1.3 : -1.3]])], 0.025, P.cream);
      }
      wallRects(b, [[-0.95, 3.25, 0.5, 0.45], [0.95, 3.25, 0.5, 0.45]], P.windowDark, [8.3, 0, 0], '-x', 0.03, { glow: false });
      b.box(0.08, 0.28, 0.5, P.windowLit, { at: [0.26, 2.7, 0], ...Q });
      discs(b, [1.6, 3.6, 9.4, 11.4], 0.52, STANDARD / 2 + 0.05);
    });
  });
}

/** A signal: a mast with an arm that drops when the line is clear, seen by trains coming from -X. */
export function semaphore(b: Builder, at: Vec3, h: number, clear: boolean): void {
  b.group({ at }, () => {
    b.cyl(0.11, h, P.white, { segs: 6, rTop: 0.07, ...Q });
    b.cone(0.13, 0.35, P.black, { at: [0, h, 0], segs: 6, ...Q });
    b.group({ at: [-0.1, h - 0.6, 0], rot: [clear ? 0.7 : 0, 0, 0] }, () => {
      b.box(0.05, 0.3, 1.35, P.hoardingRed, { at: [0, -0.15, 0.6], ...Q });
      b.box(0.06, 0.3, 0.17, P.white, { at: [0, -0.15, 0.95], ...Q });
    });
    b.box(0.2, 0.3, 0.2, clear ? P.glazeTileGreen : P.hoardingRed, { at: [-0.12, h - 0.8, -0.24], glow: true, ...Q });
    bars(b, range(8, 0.4, h - 1).map((y): [V, V] => [[0.1, y, 0.2], [0.1, y, -0.2]]), 0.02, P.iron);
  });
}

/** An iron pillar with an arm that swings over a tender to fill it. The arm points toward -Z (or +Z). */
export function waterCrane(b: Builder, x: number, z: number, y: number, s: 1 | -1): void {
  b.cyl(0.24, 0.4, P.castIron, { at: [x, y, z], segs: 8, ...Q });
  b.cyl(0.14, 3.5 - y, P.castIron, { at: [x, y, z], segs: 8, ...Q });
  boxes(b, [[x, 3.4, z + s * 0.75, 0.2, 0.2, 1.8]], P.castIron, { under: true });
  boxes(b, [[x, 2.55, z + s * 1.6, 0.2, 0.95, 0.2]], P.oakDark, { under: true });
}

/** A buffer stop across the end of a track: two leaning rails, a beam and a red face looking to the side `s`. */
export function bufferStop(b: Builder, x: number, z: number, s: 1 | -1): void {
  for (const k of [-1, 1]) {
    b.beam([x, 0.2, z + k * 0.75], [x, 1.45, z + k * 0.75], 0.14, 0.14, P.rust, Q);
    b.beam([x - s * 1.5, 0.25, z + k * 0.75], [x, 1.3, z + k * 0.75], 0.1, 0.1, P.rust, Q);
  }
  b.box(0.28, 0.42, 2.4, P.oakDark, { at: [x + s * 0.1, 1.0, z], ...Q });
  boxes(b, [[x + s * 0.26, 1.05, z, 0.04, 0.3, 1.1]], P.hoardingRed, { under: true });
}
