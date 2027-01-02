import * as THREE from 'three';
import { P, mulberry32, tint, type Builder, type Vec3 } from '@ah/kit';

/*
 * Helpers of the gate lineage. In every stage the outside is +Z and the road runs along Z at x = 0.
 * The walls run along X and are cut clean at x = -HALF and x = HALF, where the planner's own wall carries on.
 */

export const Q = { jitter: false as const };
export const HALF = 22;
export const SHADE = 0x3a332c;
export type Pt = [number, number];

/** Triangles gathered into one piece. */
export class Mesh {
  pos: number[] = [];
  tri(p: Vec3, q: Vec3, r: Vec3): this {
    this.pos.push(...p, ...q, ...r);
    return this;
  }
  quad(p: Vec3, q: Vec3, r: Vec3, s: Vec3): this {
    return this.tri(p, q, r).tri(p, r, s);
  }
  /** A box without its underside: 10 triangles. */
  box(x0: number, x1: number, y0: number, y1: number, z0: number, z1: number): this {
    this.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]);
    this.quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]);
    this.quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]);
    this.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]);
    return this.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]);
  }
  /** Upright sides and a flat top over a convex plan, its corners given anticlockwise as seen from above (x, z). */
  prism(pts: Pt[], y0: number, y1: number): this {
    const n = pts.length;
    for (let i = 0; i < n; i++) {
      const [a, c] = pts[i], [d, e] = pts[(i + 1) % n];
      this.quad([a, y0, c], [d, y0, e], [d, y1, e], [a, y1, c]);
      if (i > 0 && i < n - 1) this.tri([pts[0][0], y1, pts[0][1]], [a, y1, c], [d, y1, e]);
    }
    return this;
  }
  add(b: Builder, color: number): void {
    if (!this.pos.length) return;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.computeVertexNormals();
    b.add(g, color, Q);
  }
}

/** A box given by its limits. */
export function bx(b: Builder, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, color: number): void {
  b.box(x1 - x0, y1 - y0, z1 - z0, color, { at: [(x0 + x1) / 2, y0, (z0 + z1) / 2], ...Q });
}

/** A solid block for walkers, given by its limits. */
export function solid(b: Builder, x0: number, x1: number, z0: number, z1: number): void {
  b.collider(x1 - x0, z1 - z0, { at: [(x0 + x1) / 2, 0, (z0 + z1) / 2] });
}

/** Work in the frame of a face that runs from p to q, from left to right as seen from outside: x along it from its middle, +Z outwards. */
export function along(b: Builder, p: Pt, q: Pt, fn: (len: number) => void): void {
  const dx = q[0] - p[0], dz = q[1] - p[1];
  b.group({ at: [(p[0] + q[0]) / 2, 0, (p[1] + q[1]) / 2], rotY: Math.atan2(-dz, dx) }, () => fn(Math.hypot(dx, dz)));
}

export interface BlockOpts {
  /** Height of a course and length of a block. */
  course?: number;
  stone?: number;
  /** How far heights and lengths vary, 0 to 1 (default 0: even courses). */
  uneven?: number;
  /** Share of the blocks drawn (default 1), and the colours they take in turn by chance (default two shades of the wall). */
  fill?: number;
  colors?: number[];
  seed?: number;
  /** Rectangles left free: [x0, x1, y0, y1]. */
  gaps?: [number, number, number, number][];
}

/** The blocks of a wall face, two triangles each, standing a little proud of the plane z. The wall behind shows as the joints. */
export function blocks(b: Builder, x0: number, x1: number, y0: number, y1: number, z: number, color: number, o: BlockOpts = {}): void {
  const { course = 0.5, stone = 1.25, uneven = 0, fill = 1, seed = 1 } = o, e = 0.02, g = 0.02;
  const rnd = mulberry32(seed * 131 + 7), colors = o.colors ?? [tint(color, 0.03), tint(color, -0.01), tint(color, 0.012)], M = colors.map(() => new Mesh());
  const n = Math.max(1, Math.round((y1 - y0) / course)), hs = Array.from({ length: n }, () => 1 + (rnd() - 0.5) * uneven), sum = hs.reduce((a, c) => a + c, 0);
  let y = y0;
  for (let i = 0; i < n; i++) {
    const h = ((y1 - y0) * hs[i]) / sum;
    let x = x0 - (uneven ? rnd() * stone * 0.6 : i % 2 ? stone / 2 : 0);
    while (x < x1 - 0.05) {
      const w = stone * (1 + (rnd() - 0.5) * 1.5 * uneven), k = Math.floor(rnd() * colors.length), skip = rnd() > fill;
      let a = Math.max(x, x0), c = Math.min(x + w, x1);
      x += w;
      if (x1 - c < 0.18) { c = x1; x = x1; }
      if (skip) continue;
      for (const r of o.gaps ?? []) if (y + h > r[2] + 0.02 && y < r[3] - 0.02) { if (a < r[0] && c > r[0]) c = r[0]; else if (a < r[1] && c > r[1]) a = r[1]; else if (a >= r[0] - 0.001 && c <= r[1] + 0.001) c = a; }
      if (c - a < 0.1) continue;
      M[k].quad([a + g, y + g, z + e], [c - g, y + g, z + e], [c - g, y + h - g, z + e], [a + g, y + h - g, z + e]);
    }
    y += h;
  }
  M.forEach((m, i) => m.add(b, colors[i]));
}

/** Merlons along x at height y, their outer faces on the plane z. */
export function merlons(b: Builder, x0: number, x1: number, y: number, z: number, color: number, o: { w?: number; gap?: number; h?: number; t?: number } = {}): void {
  const { w = 1.1, gap = 0.7, h = 0.8, t = 0.5 } = o, n = Math.max(1, Math.round((x1 - x0 + gap) / (w + gap))), s = (x1 - x0 + gap) / n, M = new Mesh();
  for (let i = 0; i < n; i++) M.box(x0 + i * s, x0 + i * s + s - gap, y, y + h, z - t, z);
  M.add(b, color);
}

/** The wedge-shaped stones or bricks of a round arch of span w, springing at y, on the plane z of the present frame. */
export function ring(b: Builder, w: number, y: number, z: number, deep: number, color: number, n = 11, proud = 0.05): void {
  const A = new Mesh(), B = new Mesh(), r = w / 2, R = r + deep;
  const p = (k: number, q: number): Vec3 => { const a = Math.PI - (k / n) * Math.PI; return [Math.cos(a) * q, y + Math.sin(a) * q, z + proud]; };
  for (let i = 0; i < n; i++) (i % 2 ? A : B).quad(p(i + 0.06, r), p(i + 0.94, r), p(i + 0.94, R), p(i + 0.06, R));
  const E = new Mesh();
  const flat = (v: Vec3): Vec3 => [v[0], v[1], z - 0.02];
  for (let i = 0; i < n; i++) { E.quad(p(i, R), p(i + 1, R), flat(p(i + 1, R)), flat(p(i, R))); E.quad(p(i, r), p(i + 1, r), p(i + 1, R), p(i, R)); }
  E.pos = E.pos.map((v, i) => (i % 3 === 2 && v > z ? v - 0.012 : v));
  E.add(b, tint(color, -0.09));
  A.add(b, tint(color, 0.025));
  B.add(b, tint(color, -0.02));
}

/** The road through the plot, from z0 to z1. `ruts` is the depth of shade of two worn cart tracks. */
export function road(b: Builder, z0: number, z1: number, w: number, color: number, ruts = 0, y = 0): void {
  bx(b, -w / 2, w / 2, y, y + 0.05, z0, z1, color);
  if (ruts) for (const x of [-0.73, 0.73]) bx(b, x - 0.09, x + 0.09, y + 0.05, y + 0.06, z0, z1, tint(color, -ruts));
}

/** One leaf of a gate, hung at x (its hinge) and swung open by `turn` radians; `dir` is the side it closes to. */
export function leaf(b: Builder, x: number, y: number, z: number, w: number, h: number, dir: 1 | -1, turn: number, color: number, studs: number = P.iron): void {
  b.group({ at: [x, y, z], rotY: dir * turn }, () => {
    b.box(w, h, 0.12, color, { at: [(dir * w) / 2, 0, 0], ...Q });
    for (const k of [0.15, 0.5, 0.85]) b.box(w - 0.1, 0.14, 0.18, studs, { at: [(dir * w) / 2, h * k, 0], ...Q });
  });
}

/** A torch in a bracket at a gate, with its pool of light on the ground. */
export function torch(b: Builder, at: Vec3, ground: Vec3, r = 4.5): void {
  return b.loose(() => {
    b.cyl(0.05, 0.6, P.oakDark, { at: [at[0], at[1] - 0.6, at[2]], rTop: 0.1, segs: 5, ...Q });
    b.cone(0.13, 0.36, P.windowLit, { at, segs: 5, ...Q });
    b.light(ground, r, 0xff9a50);
  });
}

/** A round pot. */
export function pot(b: Builder, at: Vec3, r = 0.3, color: number = P.terracotta): void {
  return b.loose(() => {
    b.lathe([[r * 0.4, 0], [r, r * 1.3], [r * 0.5, r * 2.3], [r * 0.65, r * 2.6]], color, { at, segs: 7, ...Q });
  });
}

/** A flight of steps against the back of a wall, climbing along X from x0 (ground) to x1 (height h), between z0 and z1. */
export function wallStair(b: Builder, x0: number, x1: number, h: number, z0: number, z1: number, color: number): void {
  const n = Math.round(h / 0.27), M = new Mesh(), s = (x1 - x0) / n;
  for (let i = 0; i < n; i++) {
    const a = x0 + s * i, c = a + s, y = (h * (i + 1)) / n;
    M.box(Math.min(a, c), Math.max(a, c), 0, y, z0, z1);
    b.deck(Math.abs(s) + 0.04, z1 - z0, y, { at: [(a + c) / 2, 0, (z0 + z1) / 2] });
  }
  M.add(b, color);
}

export interface Arch { x: number; w: number; h: number; flat?: boolean }

/** A wall x0..x1, y0..y1, z0..z1 with ways cut through from its foot: round-headed (h to the crown) or flat. */
export function pierced(b: Builder, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, ways: Arch[], color: number): void {
  const pts: Pt[] = [[x0, 0]];
  for (const w of [...ways].sort((p, q) => p.x - q.x)) {
    const r = w.w / 2;
    pts.push([w.x - r, 0]);
    if (w.flat) pts.push([w.x - r, w.h], [w.x + r, w.h]);
    else for (let i = 0; i <= 12; i++) { const a = Math.PI - (i / 12) * Math.PI; pts.push([w.x + Math.cos(a) * r, w.h - r + Math.sin(a) * r]); }
    pts.push([w.x + r, 0]);
  }
  pts.push([x1, 0], [x1, y1 - y0], [x0, y1 - y0]);
  b.extrude(pts, z1 - z0, color, { at: [0, y0, (z0 + z1) / 2], ...Q });
}

/** The free rectangles an arched way needs in a face of blocks, in two steps under the curve. */
export function clear(w: Arch, y = 0, ring = 0): [number, number, number, number][] {
  const r = w.w / 2 + ring, s = y + w.h - w.w / 2;
  if (w.flat) return [[w.x - r, w.x + r, y, y + w.h + ring]];
  return [[w.x - r, w.x + r, y, s + r * 0.6], [w.x - r * 0.8, w.x + r * 0.8, s, s + r]];
}
