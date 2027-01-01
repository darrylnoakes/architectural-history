import * as THREE from 'three';
import { P, mulberry32, tint, type Builder } from '@ah/kit';

/*
 * Helpers of the school lineage. A `Batch` collects open-bottomed boxes, flat panes, arches, laid
 * stones and thin rods and adds them as one piece per colour. What a revision adds or alters goes
 * into a batch of its own, so that in the town only the alteration moves. Chance comes from a hash
 * and never from the builder's random stream, so a revision cannot disturb what stands.
 * (The idea and the first few methods follow the estate's helpers in `quarter`.)
 */

/** The dark of an open doorway or an unglazed window: not a glazing colour, so it stays dark at night. */
export const SHADE = 0x3f362d;

export type Side = '+z' | '-z' | '+x' | '-x';
export type V = [number, number, number];
/** An opening on a wall: from u0 to u1 along it, from y0 to y1. */
export type Hole = [number, number, number, number];
interface Look { mat?: 'matte' | 'glass'; glow?: boolean }

const hash = (a: number, c: number) => mulberry32((Math.imul(a + 17, 73856093) ^ Math.imul(c + 5, 19349663)) >>> 0)();

export class Batch {
  private sets = new Map<string, { c: number; o: Look; pos: number[]; fate?: 'loose' | 'lasting' }>();
  private m = new THREE.Matrix4();
  private v = new THREE.Vector3();
  constructor(private b: Builder) {}

  private fate?: 'loose' | 'lasting';

  /** What `fn` draws is gone from a ruin (see `Builder.loose`). Loose wins over lasting. */
  loose<T>(fn: () => T): T {
    return this.fated('loose', fn);
  }

  /** What `fn` draws stands whole in a ruin (see `Builder.lasting`). */
  lasting<T>(fn: () => T): T {
    return this.fated('lasting', fn);
  }

  private fated<T>(fate: 'loose' | 'lasting', fn: () => T): T {
    const was = this.fate;
    if (was !== 'loose') this.fate = fate;
    try {
      return fn();
    } finally {
      this.fate = was;
    }
  }

  /** Draw `fn` in a frame moved to (x, y, z) and turned by `rot` about the vertical. */
  at(x: number, y: number, z: number, rot: number, fn: () => void): void {
    const keep = this.m.clone();
    this.m.multiply(new THREE.Matrix4().makeRotationY(rot).setPosition(x, y, z));
    fn();
    this.m = keep;
  }

  tri(p: V, q: V, r: V, c: number, o: Look = {}): void {
    const k = `${c}|${o.mat ?? ''}|${o.glow ?? ''}|${this.fate ?? ''}`;
    let s = this.sets.get(k);
    if (!s) this.sets.set(k, (s = { c, o, pos: [], fate: this.fate }));
    for (const e of [p, q, r]) {
      this.v.set(e[0], e[1], e[2]).applyMatrix4(this.m);
      s.pos.push(this.v.x, this.v.y, this.v.z);
    }
  }

  /** Corners in order round a flat convex outline. */
  face(pts: V[], c: number, o?: Look): void {
    for (let i = 1; i + 1 < pts.length; i++) this.tri(pts[0], pts[i], pts[i + 1], c, o);
  }

  /** A box by its limits: ten triangles, twelve with its underside. */
  box(x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, c: number, o: Look & { under?: boolean; top?: boolean } = {}): void {
    const { under, top, ...l } = o;
    this.face([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], c, l);
    this.face([[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]], c, l);
    this.face([[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]], c, l);
    this.face([[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], c, l);
    if (top !== false) this.floor(x0, x1, z0, z1, y1, c, l);
    if (under) this.face([[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], c, l);
  }

  /** Level ground or a roof at height y. */
  floor(x0: number, x1: number, z0: number, z1: number, y: number, c: number, o?: Look): void {
    this.face([[x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]], c, o);
  }

  /** A flat rectangle on the wall plane at `p`, from u0 to u1 along x (or z), `n` proud of it. */
  pane(f: Side, p: number, u0: number, u1: number, y0: number, y1: number, c: number, n = 0.03, o?: Look): void {
    this.poly(f, p, [[u0, y0], [u1, y0], [u1, y1], [u0, y1]], c, n, o);
  }

  /** Any convex outline [u, y] on a wall plane. */
  poly(f: Side, p: number, pts: [number, number][], c: number, n = 0.03, o?: Look): void {
    const k = f[0] === '+' ? p + n : p - n, X = f[1] === 'x';
    const at = ([u, y]: [number, number]): V => (X ? [k, y, u] : [u, y, k]);
    const ccw = f === '+z' || f === '-x' ? pts : [...pts].reverse();
    this.face(ccw.map(at), c, o);
  }

  /** Parapet round a flat roof: four thin walls standing on y. */
  rim(x0: number, x1: number, z0: number, z1: number, y0: number, y1: number, t: number, c: number, skip: Side[] = []): void {
    if (!skip.includes('+z')) this.box(x0, x1, y0, y1, z1 - t, z1, c);
    if (!skip.includes('-z')) this.box(x0, x1, y0, y1, z0, z0 + t, c);
    if (!skip.includes('+x')) this.box(x1 - t, x1, y0, y1, z0 + t, z1 - t, c);
    if (!skip.includes('-x')) this.box(x0, x0 + t, y0, y1, z0 + t, z1 - t, c);
  }

  /** A thin bar between two points, three-sided and open at the ends: six triangles. */
  rod(p: V, q: V, t: number, c: number, o?: Look): void {
    const d = new THREE.Vector3(q[0] - p[0], q[1] - p[1], q[2] - p[2]).normalize();
    const u = new THREE.Vector3(0, 1, 0).cross(d);
    if (u.lengthSq() < 0.01) u.set(1, 0, 0);
    u.normalize();
    const w = d.clone().cross(u);
    const ring = (e: V): V[] => [0, 1, 2].map((i): V => {
      const a = (i * Math.PI * 2) / 3 + Math.PI / 2, k = Math.cos(a) * t * 0.6, l = Math.sin(a) * t * 0.6;
      return [e[0] + u.x * k + w.x * l, e[1] + u.y * k + w.y * l, e[2] + u.z * k + w.z * l];
    });
    const [A, B] = [ring(p), ring(q)];
    for (let i = 0; i < 3; i++) { const j = (i + 1) % 3; this.face([A[i], A[j], B[j], B[i]], c, o); }
  }

  /** A turned shape on (x, y, z): [radius, height] from bottom to top; `sweep` makes part of the turn. */
  turn(prof: [number, number][], segs: number, x: number, y: number, z: number, c: number, a0 = 0, sweep = Math.PI * 2, o?: Look): void {
    const p = (i: number, j: number): V => {
      const a = (i / segs) * sweep + a0;
      return [x + Math.sin(a) * prof[j][0], y + prof[j][1], z + Math.cos(a) * prof[j][0]];
    };
    for (let j = 0; j + 1 < prof.length; j++) for (let i = 0; i < segs; i++) {
      if (prof[j][0] > 0) this.tri(p(i, j), p(i + 1, j), p(i + 1, j + 1), c, o);
      if (prof[j + 1][0] > 0) this.tri(p(i, j), p(i + 1, j + 1), p(i, j + 1), c, o);
    }
  }

  /** A hipped roof with its ridge along x over walls whose top is at y; `hip` draws the ridge in at each end. */
  roof(x0: number, x1: number, z0: number, z1: number, y: number, h: number, c: number, o: { ov?: number; hip?: number } = {}): void {
    const ov = o.ov ?? 0.4, t = 0.12, hip = o.hip ?? (z1 - z0) / 2, zc = (z0 + z1) / 2, ye = y - (ov * h) / ((z1 - z0) / 2), un = tint(c, -0.12);
    const [a, d, e, g] = [x0 - ov, x1 + ov, z0 - ov, z1 + ov];
    const up = (v: V): V => [v[0], v[1] + t, v[2]];
    const F0: V = [a, ye, g], F1: V = [d, ye, g], B0: V = [a, ye, e], B1: V = [d, ye, e], r0: V = [x0 + hip, y + h, zc], r1: V = [x1 - hip, y + h, zc];
    this.face([up(F0), up(F1), up(r1), up(r0)], c);
    this.face([up(B1), up(B0), up(r0), up(r1)], c);
    this.face([up(F1), up(B1), up(r1)], c);
    this.face([up(B0), up(F0), up(r0)], c);
    this.face([F0, B0, B1, F1], un);
    for (const [p, q] of [[F0, F1], [F1, B1], [B1, B0], [B0, F0]]) this.face([p, q, up(q), up(p)], un);
    // ridge and hip tiles
    for (const [p, q] of [[r0, r1], [F0, r0], [B0, r0], [F1, r1], [B1, r1]]) this.rod([p[0], p[1] + t, p[2]], [q[0], q[1] + t, q[2]], 0.2, tint(c, -0.05));
  }

  /**
   * A wall pierced by n arches from x0 to x1, its face at z and `t` thick behind, from y0 to y1.
   * `sill` raises them into windows. About 24 triangles a bay, or 40 with both faces.
   */
  arches(x0: number, x1: number, y0: number, y1: number, z: number, n: number, c: number, o: { open: number; openH: number; shape?: 'round' | 'pointed' | 'segmental'; t?: number; both?: boolean; band?: number }): void {
    const bay = (x1 - x0) / n, a = o.open / 2, t = o.t ?? 0.4, shape = o.shape ?? 'pointed', m = 6, s = y0 + o.openH - archRise(shape, a);
    for (let i = 0; i < n; i++) {
      const u = x0 + (i + 0.5) * bay, pts = archCurve(shape, a).map(([x, y]): [number, number] => [u + x, s + y]);
      for (const k of o.both === false ? [z] : [z, z - t]) {
        this.face([[u - bay / 2, y0, k], [u - a, y0, k], [u - a, y1, k], [u - bay / 2, y1, k]], c);
        this.face([[u + a, y0, k], [u + bay / 2, y0, k], [u + bay / 2, y1, k], [u + a, y1, k]], c);
        for (let j = 0; j < m; j++) this.face([[pts[j][0], pts[j][1], k], [pts[j + 1][0], pts[j + 1][1], k], [pts[j + 1][0], y1, k], [pts[j][0], y1, k]], c);
      }
      const line: [number, number][] = [[u - a, y0], ...pts, [u + a, y0]];
      for (let j = 0; j + 1 < line.length; j++) this.face([[line[j][0], line[j][1], z], [line[j][0], line[j][1], z - t], [line[j + 1][0], line[j + 1][1], z - t], [line[j + 1][0], line[j + 1][1], z]], tint(c, -0.03));
      if (o.band !== undefined) { // a raised band of dressed stones round the head
        const out = archCurve(shape, a + 0.22).map(([x, y]): [number, number] => [u + x, s + y]);
        for (let j = 0; j < m; j++) this.face([[pts[j][0], pts[j][1], z + 0.04], [out[j][0], out[j][1], z + 0.04], [out[j + 1][0], out[j + 1][1], z + 0.04], [pts[j + 1][0], pts[j + 1][1], z + 0.04]], o.band);
      }
    }
    this.face([[x0, y1, z], [x1, y1, z], [x1, y1, z - t], [x0, y1, z - t]], c);
  }

  /**
   * Stones laid over a wall face in courses, leaving the holes free. Only some are drawn, each in one of
   * three tones; with `boss` they bulge (rough-faced work), at 10 triangles a stone against 2.
   */
  stones(f: Side, p: number, u0: number, u1: number, y0: number, y1: number, c: number, o: { course?: number; len?: number; boss?: number; fill?: number; holes?: Hole[]; seed?: number } = {}): void {
    const rows = Math.max(1, Math.round((y1 - y0) / (o.course ?? 0.4))), ch = (y1 - y0) / rows, L = o.len ?? 0.75, g = 0.025, seed = o.seed ?? 1;
    const s = f[0] === '+' ? 1 : -1, X = f[1] === 'x', at = (u: number, y: number, n: number): V => (X ? [p + s * n, y, u] : [u, y, p + s * n]);
    for (let r = 0; r < rows; r++) {
      const n = Math.max(1, Math.round((u1 - u0) / L)), w = (u1 - u0) / n, sh = r % 2 ? w / 2 : 0;
      for (let i = 0; i < n + (r % 2); i++) {
        const k = hash(seed * 131 + r, i * 7 + 3);
        if (k > (o.fill ?? 0.5)) continue;
        const a = Math.max(u0, u0 + i * w - sh) + g, e = Math.min(u1, u0 + (i + 1) * w - sh) - g, y = y0 + r * ch + g, z = y + ch - g * 2;
        if (o.holes?.some((h) => a < h[1] + 0.02 && e > h[0] - 0.02 && y < h[3] + 0.02 && z > h[2] - 0.02)) continue;
        const col = tint(c, [-0.035, 0.02, -0.015, 0.035][Math.floor(k * 997) % 4]);
        if (!o.boss) { this.face([at(a, y, 0.015), at(e, y, 0.015), at(e, z, 0.015), at(a, z, 0.015)], col); continue; }
        const b = o.boss, i0 = 0.07, O: V[] = [at(a, y, 0), at(e, y, 0), at(e, z, 0), at(a, z, 0)], I: V[] = [at(a + i0, y + i0, b), at(e - i0, y + i0, b), at(e - i0, z - i0, b), at(a + i0, z - i0, b)];
        this.face(I, col);
        for (let j = 0; j < 4; j++) this.face([O[j], O[(j + 1) % 4], I[(j + 1) % 4], I[j]], col);
      }
    }
  }

  flush(): void {
    for (const { c, o, pos, fate } of this.sets.values()) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.computeVertexNormals();
      const add = () => this.b.add(g, c, { ...o, jitter: false });
      if (fate) this.b[fate](add);
      else add();
    }
    this.sets.clear();
  }
}

type Arch = 'round' | 'pointed' | 'segmental';
const archRise = (s: Arch, a: number) => (s === 'round' ? a : s === 'segmental' ? a * 0.36 : a * 1.2);
/** Seven points over an arch of half-width a, from its springing on the left to the right. */
function archCurve(s: Arch, a: number): [number, number][] {
  const r = archRise(s, a);
  return Array.from({ length: 7 }, (_, i): [number, number] => {
    const u = i / 3 - 1;
    if (s === 'round') return [-Math.cos((i / 6) * Math.PI) * a, Math.sin((i / 6) * Math.PI) * r];
    return [u * a, s === 'segmental' ? r * (1 - u * u) : r * (1 - Math.pow(Math.abs(u), 1.75))];
  });
}

/** Draw one batch and add it to the model. */
export function batch(b: Builder, fn: (m: Batch) => void): void {
  const m = new Batch(b);
  fn(m);
  m.flush();
}

export interface WinOpts { shape?: 'rect' | Arch; pane?: number; bars?: number; shutters?: number; border?: number }
/** A window: a surround, a pane that may light up at night, `bars` bars across and one upright, and shutters laid back. */
export function win(m: Batch, f: Side, p: number, u: number, y: number, w: number, h: number, frame: number, o: WinOpts = {}): void {
  const e = o.border ?? 0.12, shape = o.shape ?? 'rect', c = o.pane ?? P.windowDark;
  const outline = (g: number): [number, number][] => {
    const a = w / 2 + g;
    if (shape === 'rect') return [[u - a, y - g], [u + a, y - g], [u + a, y + h + g], [u - a, y + h + g]];
    const s = y + h - archRise(shape, w / 2);
    return [[u - a, y - g], [u + a, y - g], ...archCurve(shape, a).reverse().map(([x, k]): [number, number] => [u + x, s + k])];
  };
  m.poly(f, p, outline(e), frame, 0.03);
  m.poly(f, p, outline(0), c, 0.05);
  const n = o.bars ?? 1;
  if (n) m.pane(f, p, u - 0.03, u + 0.03, y, y + h - 0.02, frame, 0.065);
  const top = shape === 'rect' ? h : h - archRise(shape, w / 2);
  for (let i = 1; i < n + 1; i++) m.pane(f, p, u - w / 2, u + w / 2, y + (top * i) / (shape === 'rect' ? n + 1 : n) - 0.03, y + (top * i) / (shape === 'rect' ? n + 1 : n) + 0.03, frame, 0.066);
  if (o.shutters !== undefined) for (const s of [-1, 1]) m.pane(f, p, u + s * (w * 0.76 + e) - w * 0.25, u + s * (w * 0.76 + e) + w * 0.25, y, y + top, o.shutters, 0.07);
}

/** A door in a frame: one leaf, or two with `wide`. */
export function door(m: Batch, f: Side, p: number, u: number, y: number, w: number, h: number, c: number, frame: number): void {
  m.pane(f, p, u - w / 2 - 0.12, u + w / 2 + 0.12, y, y + h + 0.12, frame, 0.03);
  m.pane(f, p, u - w / 2, u + w / 2, y, y + h, c, 0.05);
  if (w > 1.2) m.pane(f, p, u - 0.025, u + 0.025, y, y + h, tint(c, -0.15), 0.06);
}

/** A flagpole with a plain cloth. */
export function flag(m: Batch, x: number, z: number, h: number, c: number, y = 0): void {
  m.box(x - 0.3, x + 0.3, y, y + 0.25, z - 0.3, z + 0.3, P.concrete);
  m.rod([x, y, z], [x, y + h, z], 0.11, P.white);
  const q = (u: number, k: number): V => [x + 0.05 + u, y + h - 0.15 - k, z + Math.sin(u * 3.2) * 0.12];
  m.loose(() => {
    for (let i = 0; i < 3; i++) m.face([q(i * 0.6, 1.1), q(i * 0.6 + 0.6, 1.1), q(i * 0.6 + 0.6, 0), q(i * 0.6, 0)], c);
  });
}

/** A cheap tree: 'round', a drooping 'pepper', an open 'pine', a wide 'mulberry'. 70 to 110 triangles. */
export function tree(m: Batch, kind: 'round' | 'pepper' | 'pine' | 'mulberry' | 'citrus', x: number, z: number, h: number, key: number, y = 0): void {
  return m.lasting(() => {
    const c = { round: P.leaf, pepper: 0x84a05c, pine: 0x55693f, mulberry: P.mulberry, citrus: P.citrusLeaf }[kind];
    const ball = (dx: number, cy: number, dz: number, r: number, v: number, k: number) =>
      m.turn([[0, -r * v * 0.8], [r * 0.85, -r * v * 0.45], [r, r * v * 0.15], [r * 0.6, r * v * 0.7], [0, r * v * 0.9]], 7, x + dx, y + cy, z + dz, tint(c, k), key);
    m.turn([[h * 0.045, 0], [h * 0.026, h * 0.62]], 5, x, y, z, P.bark);
    const a = key * 2.1, u = Math.cos(a), w = Math.sin(a);
    if (kind === 'pepper') { ball(0, h * 0.62, 0, h * 0.4, 0.85, 0); ball(u * h * 0.24, h * 0.5, w * h * 0.24, h * 0.24, 1.1, -0.03); }
    else if (kind === 'pine') { ball(0, h * 0.82, 0, h * 0.27, 0.6, 0); ball(u * h * 0.14, h * 0.64, w * h * 0.14, h * 0.2, 0.6, -0.03); }
    else if (kind === 'mulberry') { ball(0, h * 0.68, 0, h * 0.36, 0.8, 0); ball(u * h * 0.26, h * 0.55, w * h * 0.26, h * 0.22, 0.9, -0.03); ball(-u * h * 0.24, h * 0.58, -w * h * 0.24, h * 0.21, 0.9, 0.03); }
    else ball(0, h * 0.64, 0, h * 0.34, 1, 0);
  });
}

/** A bench along x: a plank on two legs, with a table before it if `desk`. */
export function bench(m: Batch, x: number, z: number, len: number, c: number, y = 0): void {
  return m.loose(() => {
    m.box(x - len / 2, x + len / 2, y + 0.4, y + 0.47, z - 0.17, z + 0.17, c, { under: true });
    for (const s of [-1, 1]) m.box(x + s * (len / 2 - 0.2) - 0.05, x + s * (len / 2 - 0.2) + 0.05, y, y + 0.4, z - 0.14, z + 0.14, c, { top: false });
  });
}

/** A line of taps over a trough, the wall behind it, facing +z from z. */
export function taps(m: Batch, x0: number, x1: number, z: number, c: number, wall = true, h = 1.25): void {
  if (wall) m.box(x0 - 0.15, x1 + 0.15, 0, h, z - 0.18, z, c);
  m.box(x0, x1, 0, 0.5, z, z + 0.45, tint(c, 0.03));
  m.floor(x0 + 0.08, x1 - 0.08, z + 0.05, z + 0.36, 0.51, P.water);
  const n = Math.max(2, Math.round((x1 - x0) / 0.7));
  m.rod([x0, 0.95, z + 0.05], [x1, 0.95, z + 0.05], 0.05, P.steel);
  for (let i = 0; i < n; i++) { const x = x0 + ((i + 0.5) * (x1 - x0)) / n; m.box(x - 0.035, x + 0.035, 0.84, 0.95, z + 0.04, z + 0.2, P.bronze, { under: true }); }
}

/** A lamp that shines and its pool on the ground. */
export function lantern(b: Builder, m: Batch, x: number, y: number, z: number, r: number, c = 0xffb868, ground = 0): void {
  m.box(x - 0.1, x + 0.1, y, y + 0.24, z - 0.1, z + 0.1, P.windowLit, { under: true });
  m.box(x - 0.14, x + 0.14, y + 0.24, y + 0.3, z - 0.14, z + 0.14, P.iron, { under: true });
  b.light([x, ground, z], r, c);
}

/** White lines of a court or pitch: a rectangle and its middle line across z (or x). */
export function court(m: Batch, x0: number, x1: number, z0: number, z1: number, y: number, c: number, across: 'x' | 'z', t = 0.1): void {
  for (const z of [z0, z1 - t]) m.floor(x0, x1, z, z + t, y, c);
  for (const x of [x0, x1 - t]) m.floor(x, x + t, z0, z1, y, c);
  const [u, w] = [(x0 + x1) / 2, (z0 + z1) / 2];
  if (across === 'x') m.floor(u - t / 2, u + t / 2, z0, z1, y, c); else m.floor(x0, x1, w - t / 2, w + t / 2, y, c);
  const n = 12, r = Math.min(x1 - x0, z1 - z0) * 0.13;
  for (let i = 0; i < n; i++) {
    const p = (k: number, e: number): V => [u + Math.sin((k * Math.PI * 2) / n) * e, y, w + Math.cos((k * Math.PI * 2) / n) * e];
    m.face([p(i, r), p(i + 1, r), p(i + 1, r - t), p(i, r - t)], c);
  }
}

/** Iron rails along x or z between two points on the ground, every bar drawn as a flat strip. */
export function rails(m: Batch, p: V, q: V, h: number, step: number, c: number): void {
  const L = Math.hypot(q[0] - p[0], q[2] - p[2]), n = Math.max(1, Math.round(L / step)), dx = (q[0] - p[0]) / L, dz = (q[2] - p[2]) / L;
  const at = (s: number, y: number): V => [p[0] + dx * s, p[1] + y, p[2] + dz * s];
  for (const y of [0.12, h - 0.06]) m.face([at(0, y), at(L, y), at(L, y + 0.06), at(0, y + 0.06)], c);
  for (let i = 0; i <= n; i++) { const s = (L * i) / n; m.face([at(s - 0.025, 0), at(s + 0.025, 0), at(s + 0.025, h), at(s - 0.025, h)], c); }
}
