import * as THREE from 'three';
import { P, mulberry32, tint, type Builder } from '@ah/kit';

/*
 * Helpers for the farmstead. A farm is many small walls, rows, sheds and beasts, so most of it is drawn into
 * a `Mass`: open-bottomed boxes, panes, rods and roofs, merged into one piece per colour. `new Mass(-1)`
 * draws the same farm mirrored; kit pieces beside it take their x through the plot's `hand`.
 * What a revision adds goes into a Mass of its own, put down last.
 *
 * `oldTower` is the tower of `tower-farm` and, broken down, of `press-in-the-tower`: the same place and stones.
 */

export type V = [number, number, number];
export type Side = '+z' | '-z' | '+x' | '-x';
interface Look { mat?: 'matte' | 'glass'; glow?: boolean }

/** The dark of an open doorway: not a glazing colour, which would light up at night. */
export const SHADE = 0x3d342c;

/** A steady random choice by the plot's seed and a name, which does not disturb the random stream. */
export function trait(b: Builder, name: string): number {
  let h = 2166136261 ^ Math.imul(b.seed + 57, 40503);
  for (let i = 0; i < name.length; i++) h = Math.imul(h ^ name.charCodeAt(i), 16777619);
  return mulberry32((h ^ (h >>> 15)) >>> 0)();
}

export class Mass {
  private sets = new Map<string, { c: number; o: Look; pos: number[]; fate: '' | 'loose' | 'lasting' }>();
  private m = new THREE.Matrix4();
  private v = new THREE.Vector3();

  private fate: '' | 'loose' | 'lasting' = '';

  /** What `fn` draws is gone from the ruin (see `Builder.loose`): it is kept apart, in pieces of its own. */
  loose(fn: () => void): void { this.fated('loose', fn); }

  /** What `fn` draws stands whole in the ruin (see `Builder.lasting`). */
  lasting(fn: () => void): void { this.fated('lasting', fn); }

  private fated(fate: 'loose' | 'lasting', fn: () => void): void {
    const was = this.fate;
    if (was !== 'loose') this.fate = fate;
    fn();
    this.fate = was;
  }

  /** Draw `fn` in a frame moved to (x, y, z) and turned by `rot` about the vertical. */
  at(x: number, y: number, z: number, rot: number, fn: () => void): this {
    const keep = this.m.clone();
    this.m.multiply(new THREE.Matrix4().makeRotationY(rot).setPosition(x, y, z));
    fn();
    this.m = keep;
    return this;
  }

  /** `side` -1 draws everything mirrored in x. */
  constructor(readonly side: 1 | -1 = 1) {}

  tri(p: V, q0: V, r0: V, c: number, o: Look = {}): void {
    const [q, r] = this.side < 0 ? [r0, q0] : [q0, r0];
    const k = `${c}|${o.mat ?? ''}|${o.glow ?? ''}|${this.fate}`;
    let s = this.sets.get(k);
    if (!s) this.sets.set(k, (s = { c, o, pos: [], fate: this.fate }));
    for (const e of [p, q, r]) {
      this.v.set(e[0], e[1], e[2]).applyMatrix4(this.m);
      s.pos.push(this.v.x * this.side, this.v.y, this.v.z);
    }
  }

  face(pts: V[], c: number, o?: Look): void {
    for (let i = 1; i + 1 < pts.length; i++) this.tri(pts[0], pts[i], pts[i + 1], c, o);
  }

  floor(x0: number, x1: number, z0: number, z1: number, y: number, c: number, o?: Look): void {
    this.face([[x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]], c, o);
  }

  /** A box by its limits: ten triangles, twelve with its underside. */
  box(x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, c: number, o: Look & { under?: boolean; top?: number } = {}): void {
    const l: Look = { mat: o.mat, glow: o.glow };
    this.face([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], c, l);
    this.face([[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]], c, l);
    this.face([[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]], c, l);
    this.face([[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], c, l);
    this.floor(x0, x1, z0, z1, y1, o.top ?? c, l);
    if (o.under) this.face([[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], c, l);
  }

  /** A flat rectangle on the wall plane at `p`, centred on `u` along x (or z), its foot at y, `n` proud. */
  pane(f: Side, p: number, u: number, y: number, w: number, h: number, c: number, n = 0.03, o?: Look): void {
    const k = f[0] === '+' ? p + n : p - n, a = u - w / 2, e = u + w / 2, t = y + h;
    if (f === '+z') this.face([[a, y, k], [e, y, k], [e, t, k], [a, t, k]], c, o);
    if (f === '-z') this.face([[e, y, k], [a, y, k], [a, t, k], [e, t, k]], c, o);
    if (f === '+x') this.face([[k, y, e], [k, y, a], [k, t, a], [k, t, e]], c, o);
    if (f === '-x') this.face([[k, y, a], [k, y, e], [k, t, e], [k, t, a]], c, o);
  }

  /** A window: surround, pane and a pair of shutters folded back. 4 to 10 triangles. */
  win(f: Side, p: number, u: number, y: number, w: number, h: number, o: { frame?: number; pane?: number; shut?: number; bar?: boolean } = {}): void {
    if (o.frame !== undefined) this.pane(f, p, u, y - 0.1, w + 0.22, h + 0.22, o.frame, 0.025);
    this.pane(f, p, u, y, w, h, o.pane ?? P.windowDark, 0.045);
    if (o.bar) this.pane(f, p, u, y, 0.06, h, o.frame ?? P.white, 0.06);
    if (o.shut !== undefined) for (const s of [-1, 1]) this.pane(f, p, u + s * (w * 0.76 + 0.02), y - 0.04, w * 0.46, h + 0.08, o.shut, 0.075);
  }

  /** A thin bar between two points: six triangles. */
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
    const A = ring(p), B = ring(q);
    for (let i = 0; i < 3; i++) { const j = (i + 1) % 3; this.face([A[i], A[j], B[j], B[i]], c, o); }
  }

  /** A turned shape on (x, y, z): [radius, height] pairs from bottom to top. */
  turn(prof: [number, number][], segs: number, x: number, y: number, z: number, c: number, a0 = 0, o?: Look): void {
    const p = (i: number, j: number): V => {
      const a = (i / segs) * Math.PI * 2 + a0;
      return [x + Math.sin(a) * prof[j][0], y + prof[j][1], z + Math.cos(a) * prof[j][0]];
    };
    for (let j = 0; j + 1 < prof.length; j++) for (let i = 0; i < segs; i++) {
      if (prof[j][0] > 0) this.tri(p(i, j), p(i + 1, j), p(i + 1, j + 1), c, o);
      if (prof[j + 1][0] > 0) this.tri(p(i, j), p(i + 1, j + 1), p(i, j + 1), c, o);
    }
  }

  /** A disc wheel with its axle along X. */
  wheel(x: number, y: number, z: number, r: number, w: number, c: number, n = 9): void {
    const p = (k: number, e: number): V => [x + (e * w) / 2, y + Math.cos((k / n) * Math.PI * 2) * r, z + Math.sin((k / n) * Math.PI * 2) * r];
    for (let k = 0; k < n; k++) {
      this.face([p(k, -1), p(k + 1, -1), p(k + 1, 1), p(k, 1)], c);
      for (const e of [-1, 1]) this.tri(p(k, e), p(k + 1, e), [x + (e * w) / 2, y, z], c);
    }
  }

  /**
   * A pitched roof over the walls x0..x1, z0..z1 whose top is at y, rising h. The ridge runs along x or z.
   * `hip` draws the ridge in from each end; without it the ends are gables filled in `wall`. `open` leaves out the gables.
   */
  roof(x0: number, x1: number, z0: number, z1: number, y: number, h: number, c: number, o: { ridge?: 'x' | 'z'; ov?: number; verge?: number; hip?: number; wall?: number } = {}): void {
    const alongZ = o.ridge === 'z';
    const [a0, a1, s0, s1] = alongZ ? [z0, z1, x0, x1] : [x0, x1, z0, z1];
    // u along the ridge, s across it
    const q = (u: number, yy: number, s: number): V => (alongZ ? [s, yy, u] : [u, yy, s]);
    const ov = o.ov ?? 0.4, hip = o.hip ?? 0, vg = hip ? ov : (o.verge ?? 0.3), t = 0.12, mid = (s0 + s1) / 2, ye = y - (ov * h) / ((s1 - s0) / 2);
    const [e0, e1] = [a0 - vg, a1 + vg], under = tint(c, -0.12);
    for (const [k, col] of [[t, c], [0, under]] as const) {
      const F0 = q(e0, ye + k, s1 + ov), F1 = q(e1, ye + k, s1 + ov), B0 = q(e0, ye + k, s0 - ov), B1 = q(e1, ye + k, s0 - ov);
      const r0 = q(hip ? a0 + hip : e0, y + h + k, mid), r1 = q(hip ? a1 - hip : e1, y + h + k, mid);
      this.face([F0, F1, r1, r0], col);
      this.face([B1, B0, r0, r1], col);
      if (hip) { this.tri(B0, F0, r0, col); this.tri(F1, B1, r1, col); }
    }
    for (const s of [s0 - ov, s1 + ov]) this.face([q(e0, ye, s), q(e1, ye, s), q(e1, ye + t, s), q(e0, ye + t, s)], under);
    if (hip) { for (const u of [e0, e1]) this.face([q(u, ye, s0 - ov), q(u, ye, s1 + ov), q(u, ye + t, s1 + ov), q(u, ye + t, s0 - ov)], under); return; }
    for (const u of [e0, e1]) for (const s of [s0 - ov, s1 + ov]) this.face([q(u, ye, s), q(u, y + h, mid), q(u, y + h + t, mid), q(u, ye + t, s)], under);
    for (const u of [a0, a1]) this.tri(q(u, y, s0), q(u, y, s1), q(u, y + h, mid), o.wall ?? c);
  }

  /** A sheet roof of one slope over x0..x1, z0..z1: `yf` its height at the front (z1), `yb` at the back. */
  lean(x0: number, x1: number, z0: number, z1: number, yf: number, yb: number, c: number): void {
    const t = 0.09;
    const p = (k: number): V[] => [[x0, yf + k, z1], [x1, yf + k, z1], [x1, yb + k, z0], [x0, yb + k, z0]];
    this.face(p(t), c);
    this.face(p(0), tint(c, -0.12));
    const [a, d] = [p(0), p(t)];
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; this.face([a[i], a[j], d[j], d[i]], tint(c, -0.07)); }
  }

  put(b: Builder): void {
    // what stands is made in one call, so that the ruin judges a tree's trunk and crown as one thing
    const standing: (() => void)[] = [];
    for (const { c, o, pos, fate } of this.sets.values()) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.computeVertexNormals();
      const add = () => { b.add(g, c, { jitter: false, ...o }); };
      if (fate === 'lasting') standing.push(add);
      else if (fate) b[fate](add);
      else add();
    }
    if (standing.length) b.lasting(() => { for (const f of standing) f(); });
    this.sets.clear();
  }
}

// ---------------------------------------------------------------- dry stone

const tones = (c: number): number[] => [c, tint(c, -0.045), tint(c, 0.03), tint(c, -0.02)];

/** A field wall of unmortared stones along a line of (x, z) points: two uneven courses with a ragged top, ten triangles to a length of about 1.1 m. */
export function dryWall(M: Mass, pts: [number, number][], h: number, t: number, c: number, seed = 1, y = 0): void {
  const rnd = mulberry32(seed * 431 + 11), C = tones(c), any = () => C[Math.floor(rnd() * 4)];
  for (let k = 0; k + 1 < pts.length; k++) {
    const [a, e] = [pts[k], pts[k + 1]], L = Math.hypot(e[0] - a[0], e[1] - a[1]) + t * 0.5, n = Math.max(1, Math.round(L / 1.1)), rot = Math.atan2(-(e[1] - a[1]), e[0] - a[0]);
    const xs = Array.from({ length: n + 1 }, (_, i) => -t * 0.25 + (L * i) / n + (i && i < n ? (rnd() - 0.5) * 0.3 : 0)), top = xs.map(() => h * (0.9 + rnd() * 0.18)), mid = xs.map(() => h * (0.4 + rnd() * 0.18)), off = xs.map(() => (rnd() - 0.5) * 0.06);
    M.at(a[0], y, a[1], rot, () => {
      const p = (i: number, yy: number, s: number): V => [xs[i], yy, s * (t / 2 - yy * 0.05) + off[i]];
      for (let i = 0; i < n; i++) {
        for (const s of [-1, 1]) {
          M.face([p(i, 0, s), p(i + 1, 0, s), p(i + 1, mid[i + 1], s), p(i, mid[i], s)], any());
          M.face([p(i, mid[i], s), p(i + 1, mid[i + 1], s), p(i + 1, top[i + 1], s), p(i, top[i], s)], any());
        }
        M.face([p(i, top[i], 1), p(i + 1, top[i + 1], 1), p(i + 1, top[i + 1], -1), p(i, top[i], -1)], C[2]);
      }
      for (const i of [0, n]) M.face([p(i, 0, 1), p(i, 0, -1), p(i, top[i], -1), p(i, top[i], 1)], C[1]);
    });
  }
}

/** Low ridges of earth or crop along x or z in a rectangle: four triangles a row. */
export function furrows(M: Mass, x0: number, x1: number, z0: number, z1: number, step: number, h: number, c: number, axis: 'x' | 'z' = 'x', y = 0.04): void {
  const [a0, a1, s0, s1] = axis === 'x' ? [x0, x1, z0, z1] : [z0, z1, x0, x1], n = Math.max(1, Math.round((s1 - s0) / step)), w = ((s1 - s0) / n) * 0.36;
  const q = (u: number, yy: number, s: number): V => (axis === 'x' ? [u, yy, s] : [s, yy, u]);
  for (let i = 0; i < n; i++) {
    const s = s0 + ((i + 0.5) * (s1 - s0)) / n;
    for (const e of [-1, 1]) M.face([q(a0, y, s + e * w), q(a1, y, s + e * w), q(a1, y + h, s), q(a0, y + h, s)], c);
  }
}

// ---------------------------------------------------------------- beasts and carts

/** An ox or a cow, nose toward +Z: about 90 triangles. `patch` gives a black and white dairy cow. */
export function ox(M: Mass, x: number, z: number, rot: number, c: number, o: { y?: number; patch?: number; horns?: boolean; graze?: boolean } = {}): void {
  return M.loose(() => {
    M.at(x, o.y ?? 0, z, rot, () => {
      const ring = (zz: number, w: number, y0: number, y1: number): V[] => [[-w * 0.6, y0, zz], [w * 0.6, y0, zz], [w, (y0 + y1) / 2, zz], [w * 0.6, y1, zz], [-w * 0.6, y1, zz], [-w, (y0 + y1) / 2, zz]];
      const R = [ring(-0.85, 0.24, 0.75, 1.28), ring(-0.4, 0.34, 0.58, 1.34), ring(0.35, 0.33, 0.6, 1.33), ring(0.75, 0.2, 0.8, 1.34)];
      for (let i = 0; i < 3; i++) for (let j = 0; j < 6; j++) { const k = (j + 1) % 6; M.face([R[i][j], R[i][k], R[i + 1][k], R[i + 1][j]], i === 1 && o.patch !== undefined ? o.patch : c); }
      M.face(R[0], c);
      M.face(R[3], c);
      const hy = o.graze ? 0.35 : 1.15, hz = o.graze ? 1.05 : 1.1;
      M.rod([0, 1.15, 0.7], [0, hy + 0.15, hz], 0.32, c);
      M.box(-0.11, 0.11, hy - 0.08, hy + 0.24, hz - 0.08, hz + 0.4, o.patch ?? c, { under: true });
      if (o.horns !== false) for (const s of [-1, 1]) M.tri([s * 0.06, hy + 0.24, hz], [s * 0.12, hy + 0.2, hz + 0.05], [s * 0.3, hy + 0.48, hz + 0.08], 0xd9cdb0);
      for (const s of [-1, 1]) for (const zz of [-0.66, 0.5]) M.rod([s * 0.19, 0.8, zz], [s * 0.19, 0, zz], 0.15, c);
    });
  });
}

// ---------------------------------------------------------------- what the seed decides

/** One of a list, by the plot's seed; the main plot always has the first. */
export function oneOf<T>(b: Builder, name: string, items: readonly T[]): T {
  return b.variant === 0 ? items[0] : items[Math.min(items.length - 1, Math.floor(trait(b, name) * items.length))];
}
/** True on a share `p` of the plots; the main plot has what `hero` says. */
export function maybe(b: Builder, name: string, p: number, hero = true): boolean {
  return b.variant === 0 ? hero : trait(b, name) < p;
}
/** A length between lo and hi by the plot's seed; the main plot has `hero`. */
export function size(b: Builder, name: string, lo: number, hi: number, hero = (lo + hi) / 2): number {
  return b.variant === 0 ? hero : lo + (hi - lo) * trait(b, name);
}
/** Which way round the plan lies: multiply the x of every kit piece by it. */
export function hand(b: Builder): 1 | -1 {
  return maybe(b, 'hand', 0.5) ? 1 : -1;
}

// ---------------------------------------------------------------- walls

/** An opening: its middle along the wall, width, height, sill (0 is a door) and what closes it (nothing by default). */
export interface Gap { p: number; w: number; h: number; sill?: number; shut?: number }

/**
 * A wall on the plan rectangle x0..x1, z0..z1, running along its longer side, with openings cut through it.
 * `foot` is a course of stone under another material. Walkers are stopped except at doors. A wall lowered for
 * the open view (small `h`) loses the heads of its openings.
 */
export function wall(b: Builder, M: Mass, x0: number, x1: number, z0: number, z1: number, h: number, c: number, o: { gaps?: Gap[]; foot?: number; footColor?: number; y?: number; solid?: boolean } = {}): void {
  const alongX = x1 - x0 >= z1 - z0, y = o.y ?? 0, foot = Math.min(o.foot ?? 0, h);
  // only the faces that are seen are drawn: hidden ends between pieces would show as dark seams
  const [s0, s1] = alongX ? [z0, z1] : [x0, x1], base = o.footColor ?? P.fieldStone;
  const at = (u: number, yy: number, s: number): V => (alongX ? [u, y + yy, s] : [s, y + yy, u]);
  const turn = (pts: V[], col: number) => M.face(alongX ? pts : [...pts].reverse(), col);
  const cut = (a: number, e: number, y0: number, y1: number, ends: [boolean, boolean] = [false, false]) => {
    if (e - a < 0.02 || y1 - y0 < 0.02) return;
    const part = (lo: number, hi: number, col: number, k: number) => {
      const [m0, m1, a0, e0] = [s0 - k, s1 + k, ends[0] ? a - k : a, ends[1] ? e + k : e];
      turn([at(a0, lo, m1), at(e0, lo, m1), at(e0, hi, m1), at(a0, hi, m1)], col);
      turn([at(e0, lo, m0), at(a0, lo, m0), at(a0, hi, m0), at(e0, hi, m0)], col);
      turn([at(a0, hi, m1), at(e0, hi, m1), at(e0, hi, m0), at(a0, hi, m0)], col);
      if (lo > 0.05 && lo === y0) turn([at(a0, lo, m0), at(e0, lo, m0), at(e0, lo, m1), at(a0, lo, m1)], col);
      if (ends[1]) turn([at(e0, lo, m1), at(e0, lo, m0), at(e0, hi, m0), at(e0, hi, m1)], col);
      if (ends[0]) turn([at(a0, lo, m0), at(a0, lo, m1), at(a0, hi, m1), at(a0, hi, m0)], col);
    };
    if (foot > 0 && y0 < foot) { part(y0, Math.min(foot, y1), base, 0.035); if (y1 > foot) part(foot, y1, c, 0); }
    else part(y0, y1, c, 0);
  };
  // the sides of an opening
  const jamb = (u: number, lo: number, hi: number, right: boolean) => {
    if (hi - lo < 0.02) return;
    const q = [at(u, lo, s1), at(u, lo, s0), at(u, hi, s0), at(u, hi, s1)];
    turn(right ? q.reverse() : q, tint(c, -0.03));
  };
  const stop = (a: number, e: number) => {
    if (e - a < 0.1 || o.solid === false || y > 0.9) return;
    if (alongX) b.collider(e - a, z1 - z0, { at: [(M.side * (a + e)) / 2, 0, (z0 + z1) / 2] });
    else b.collider(x1 - x0, e - a, { at: [(M.side * (x0 + x1)) / 2, 0, (a + e) / 2] });
  };
  let from = alongX ? x0 : z0, free = from, first = true;
  const end = alongX ? x1 : z1;
  for (const g of [...(o.gaps ?? [])].sort((p, q) => p.p - q.p)) {
    const a = g.p - g.w / 2, e = g.p + g.w / 2, sill = g.sill ?? 0;
    cut(from, a, 0, h, [first, false]);
    first = false;
    cut(a, e, 0, Math.min(sill, h));
    cut(a, e, sill + g.h, h);
    jamb(a, Math.min(sill, h), Math.min(h, sill + g.h), false);
    jamb(e, Math.min(sill, h), Math.min(h, sill + g.h), true);
    if (g.shut !== undefined && sill < h) {
      const top = Math.min(h, sill + g.h), m = alongX ? (z0 + z1) / 2 : (x0 + x1) / 2;
      if (alongX) M.box(a, e, y + sill, y + top, m - 0.04, m + 0.04, g.shut); else M.box(m - 0.04, m + 0.04, y + sill, y + top, a, e, g.shut);
    }
    if (sill < 0.3 && g.shut === undefined) { stop(free, a); free = e; }
    from = e;
  }
  cut(from, end, 0, h, [first, true]);
  stop(free, end);
}

/** A tiled roof on a plan rectangle with its underside at `y`, drawn cheaply. */
export function tiles(b: Builder, M: Mass, x0: number, x1: number, z0: number, z1: number, y: number, h: number, c: number, o: { form?: 'gable' | 'hip' | 'shed'; ridge?: 'x' | 'z'; high?: Side; ov?: number; wall?: number; step?: number } = {}): void {
  const ov = o.ov ?? 0.3, t = 0.12, form = o.form ?? 'gable', step = o.step ?? 0.75, roll = tint(c, 0.05);
  const quad = (a: V, e: V, f: V, g: V, n: V) => { // eave left and right, ridge right and left, and the way up from the tiles
    const up = (p: V, k: number): V => [p[0] + n[0] * k, p[1] + n[1] * k, p[2] + n[2] * k];
    M.face([up(a, t), up(e, t), up(f, t), up(g, t)], tint(c, -0.03));
    M.face([g, f, e, a], tint(c, -0.16));
    M.face([a, e, up(e, t), up(a, t)], tint(c, -0.09));
    const L = Math.hypot(e[0] - a[0], e[1] - a[1], e[2] - a[2]), m = Math.max(2, Math.round(L / step));
    const d: V = [(e[0] - a[0]) / L, (e[1] - a[1]) / L, (e[2] - a[2]) / L], A = [a, e, f, g].map((p) => (p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1] + (p[2] - a[2]) * d[2]);
    const on = (u: number, k: number, w: number): V => { // u along the eave, k from eave (0) to ridge (1)
      const r: V = [g[0] - d[0] * A[3], g[1] - d[1] * A[3], g[2] - d[2] * A[3]];
      return up([a[0] + (r[0] - a[0]) * k + d[0] * u, a[1] + (r[1] - a[1]) * k + d[1] * u, a[2] + (r[2] - a[2]) * k + d[2] * u], w);
    };
    for (let i = 0; i < m; i++) {
      const u = (L * (i + 0.5)) / m, k = Math.min(1, u < A[3] ? u / A[3] : 1, u > A[2] ? (L - u) / (L - A[2]) : 1), w = 0.11;
      if (k < 0.1) continue;
      M.face([on(u - w, 0, t), on(u, 0, t + 0.09), on(u, k, t + 0.09), on(u - w, k, t)], roll);
      M.face([on(u, 0, t + 0.09), on(u + w, 0, t), on(u + w, k, t), on(u, k, t + 0.09)], roll);
    }
  };
  if (form === 'shed') {
    const hi = o.high ?? '-z', X = hi[1] === 'x', run = X ? x1 - x0 : z1 - z0, k = h / run, lo = y - ov * k, top = y + h + ov * k * 0.4, q = ov * 0.4, l = Math.hypot(1, k);
    const [a0, a1, b0, b1] = [x0 - ov, x1 + ov, z0 - ov, z1 + ov];
    if (hi === '-z') quad([a0, lo, b1], [a1, lo, b1], [a1, top, z0 - q], [a0, top, z0 - q], [0, 1 / l, k / l]);
    if (hi === '+z') quad([a1, lo, b0], [a0, lo, b0], [a0, top, z1 + q], [a1, top, z1 + q], [0, 1 / l, -k / l]);
    if (hi === '-x') quad([a1, lo, b1], [a1, lo, b0], [x0 - q, top, b0], [x0 - q, top, b1], [k / l, 1 / l, 0]);
    if (hi === '+x') quad([a0, lo, b0], [a0, lo, b1], [x1 + q, top, b1], [x1 + q, top, b0], [-k / l, 1 / l, 0]);
    // the wedge of wall under each sloping end
    if (o.wall !== undefined) for (const s of [0, 1]) {
      const p: V[] = X ? [[hi === '+x' ? x0 : x1, y, s ? z1 : z0], [hi === '+x' ? x1 : x0, y, s ? z1 : z0], [hi === '+x' ? x1 : x0, y + h, s ? z1 : z0]] : [[s ? x1 : x0, y, hi === '-z' ? z1 : z0], [s ? x1 : x0, y, hi === '-z' ? z0 : z1], [s ? x1 : x0, y + h, hi === '-z' ? z0 : z1]];
      M.tri(p[0], p[1], p[2], o.wall); M.tri(p[0], p[2], p[1], o.wall);
    }
    return;
  }
  const alongZ = (o.ridge ?? (x1 - x0 >= z1 - z0 ? 'x' : 'z')) === 'z', P2 = (u: number, yy: number, s: number): V => (alongZ ? [s, yy, u] : [u, yy, s]);
  const [a0, a1, s0, s1] = alongZ ? [z0, z1, x0, x1] : [x0, x1, z0, z1], half = (s1 - s0) / 2, mid = (s0 + s1) / 2, k = h / half, lo = y - ov * k, l = Math.hypot(1, k), top = y + h, hip = form === 'hip' ? half : -ov;
  const [e0, e1] = [a0 - ov, a1 + ov], r0 = a0 + hip, r1 = a1 - hip, n = (s: number): V => (alongZ ? [(s * k) / l, 1 / l, 0] : [0, 1 / l, (s * k) / l]);
  for (const s of [1, -1]) {
    const S = mid + s * (half + ov), flip = alongZ ? -s : s; // eave from left to right as seen from outside
    if (flip > 0) quad(P2(e0, lo, S), P2(e1, lo, S), P2(r1, top, mid), P2(r0, top, mid), n(s));
    else quad(P2(e1, lo, S), P2(e0, lo, S), P2(r0, top, mid), P2(r1, top, mid), n(s));
  }
  if (form === 'hip') for (const s of [1, -1]) {
    const E = s > 0 ? e1 : e0, R = s > 0 ? r1 : r0, m: V = alongZ ? [0, 1 / l, (s * k) / l] : [(s * k) / l, 1 / l, 0], flip = alongZ ? s : -s;
    if (flip > 0) quad(P2(E, lo, s0 - ov), P2(E, lo, s1 + ov), P2(R, top, mid), P2(R, top, mid), m);
    else quad(P2(E, lo, s1 + ov), P2(E, lo, s0 - ov), P2(R, top, mid), P2(R, top, mid), m);
  }
  else for (const u of [a0, a1]) { const g: V[] = [P2(u, y, s0), P2(u, y, s1), P2(u, top, mid)]; M.tri(g[0], g[1], g[2], o.wall ?? c); M.tri(g[0], g[2], g[1], o.wall ?? c); }
  // the ridge
  const w = 0.14, y1 = top + t + 0.16;
  for (const s of [1, -1]) { const q = [P2(r0, top + t * 0.9, mid + s * w), P2(r1, top + t * 0.9, mid + s * w), P2(r1, y1, mid), P2(r0, y1, mid)]; M.face((alongZ ? -s : s) > 0 ? q : q.reverse(), roll); }
}

/** A tiled roof falling inward to an open court, mitred: outer rectangle at `yo`, eaves at `yi`. */
export function courtRoof(M: Mass, out: [number, number, number, number], inn: [number, number, number, number], yo: number, yi: number, c: number, only: Side[] = ['-z', '+x', '+z', '-x'], step = 0.95): void {
  const C = (r: number[], y: number): Record<string, V> => ({ nw: [r[0], y, r[2]], ne: [r[1], y, r[2]], sw: [r[0], y, r[3]], se: [r[1], y, r[3]] });
  const A = C(out, yo), I = C(inn, yi), t = 0.12, up = (p: V, k = t): V => [p[0], p[1] + k, p[2]], roll = tint(c, 0.05);
  const S: Record<Side, [string, string]> = { '-z': ['nw', 'ne'], '+x': ['ne', 'se'], '+z': ['se', 'sw'], '-x': ['sw', 'nw'] };
  for (const s of only) {
    const [l, r] = S[s], a = I[l], e = I[r], f = A[r], g = A[l];
    M.face([up(a), up(e), up(f), up(g)], tint(c, -0.03));
    M.face([g, f, e, a], tint(c, -0.16));
    for (const [p, q] of [[a, e], [f, g], [e, f], [g, a]] as const) M.face([p, q, up(q), up(p)], tint(c, -0.09));
    const X = s[1] === 'z', u0 = X ? g[0] : g[2], u1 = X ? f[0] : f[2], v0 = X ? g[2] : g[0], v1 = X ? a[2] : a[0], ua = X ? a[0] : a[2], ue = X ? e[0] : e[2], m = Math.max(3, Math.round(Math.abs(u1 - u0) / step)), w = Math.sign(u1 - u0) * 0.11;
    for (let i = 0; i < m; i++) {
      const u = u0 + ((u1 - u0) * (i + 0.5)) / m, k = Math.min(1, ua === u0 ? 1 : (u - u0) / (ua - u0), ue === u1 ? 1 : (u1 - u) / (u1 - ue));
      if (k < 0.08) continue;
      const pt = (du: number, kk: number, n: number): V => { const y = yo + (yi - yo) * kk + t + n, v = v0 + (v1 - v0) * kk; return X ? [u + du, y, v] : [v, y, u + du]; };
      M.face([pt(-w, k, 0), pt(0, k, 0.1), pt(0, 0, 0.1), pt(-w, 0, 0)], roll);
      M.face([pt(0, k, 0.1), pt(w, k, 0), pt(w, 0, 0), pt(0, 0, 0.1)], roll);
    }
  }
}

// ---------------------------------------------------------------- small things

/** An oil lamp, lit at night. */
export function lamp(b: Builder, x: number, y: number, z: number, r = 2.4): void {
  return b.loose(() => {
    b.box(0.17, 0.07, 0.17, tint(P.mudbrick, -0.1), { at: [x, y, z], jitter: false });
    b.box(0.07, 0.1, 0.07, P.windowLit, { at: [x, y + 0.07, z], jitter: false });
    b.light([x, 0, z], r, 0xff9a50);
  });
}

/** A jar that stands on its foot. 7 sides. */
export function jar(M: Mass, x: number, y: number, z: number, h: number, c: number): void {
  return M.loose(() => {
    M.turn([[h * 0.13, 0], [h * 0.33, h * 0.48], [h * 0.27, h * 0.76], [h * 0.14, h * 0.88], [h * 0.19, h], [0, h * 0.96]], 7, x, y, z, c);
  });
}

/** A person, plain and still, facing +Z: about 60 triangles. */
export function figure(M: Mass, x: number, y: number, z: number, rot: number, cloth: number, o: { h?: number; head?: number; arm?: number } = {}): void {
  return M.loose(() => {
    const h = o.h ?? 1.65, skin = 0xb98863;
    M.at(x, y, z, rot, () => {
      M.turn([[0.21, 0], [0.17, h * 0.5], [0.22, h * 0.8], [0.07, h * 0.86]], 6, 0, 0, 0, cloth);
      M.turn([[0.06, 0], [0.11, 0.1], [0.08, 0.23], [0, 0.25]], 6, 0, h * 0.85, 0, o.head ?? skin);
      for (const s of [-1, 1]) M.rod([s * 0.2, h * 0.78, 0], [s * 0.2, h * (o.arm ?? 0.5), 0.3], 0.1, cloth);
    });
  });
}

/** A round tile, clay or wicker beehive lying on its side, mouth toward +Z. 30 triangles. */
export function hive(M: Mass, x: number, y: number, z: number, c: number): void {
  return M.loose(() => {
    const n = 8, r = 0.19, L = 0.58, p = (i: number, k: number, zz: number): V => [x + Math.sin((i / n) * Math.PI * 2) * r * k, y + r + Math.cos((i / n) * Math.PI * 2) * r * k, z + zz];
    for (let i = 0; i < n; i++) { M.face([p(i, 0.8, -L / 2), p(i, 1, L / 2), p(i + 1, 1, L / 2), p(i + 1, 0.8, -L / 2)], c); M.tri([x, y + r, z + L / 2 - 0.05], p(i + 1, 0.95, L / 2 - 0.02), p(i, 0.95, L / 2 - 0.02), tint(c, -0.1)); }
    M.pane('+z', z + L / 2, x, y + 0.05, 0.12, 0.06, SHADE, 0.01);
  });
}

/** A two-wheeled farm cart, its shafts forward (+Z). About 170 triangles. */
export function cart(M: Mass, x: number, z: number, rot: number, c: number, load?: number): void {
  return M.loose(() => {
    M.at(x, 0, z, rot, () => {
      M.box(-0.6, 0.6, 0.78, 0.86, -1.2, 1.1, c, { under: true });
      for (const s of [-1, 1]) {
        M.box(s * 0.6 - 0.03, s * 0.6 + 0.03, 0.86, 1.25, -1.2, 1.1, tint(c, 0.04));
        M.rod([s * 0.42, 0.8, 1], [s * 0.42, 0.55, 3], 0.09, tint(c, -0.05));
        const n = 12, r = 0.62, q = (i: number, k: number, d: number): V => [s * 0.78 + d, 0.62 + Math.cos((i / n) * Math.PI * 2) * r * k, Math.sin((i / n) * Math.PI * 2) * r * k];
        for (let i = 0; i < n; i++) { M.face([q(i, 1, -0.04), q(i, 1, 0.04), q(i + 1, 1, 0.04), q(i + 1, 1, -0.04)], P.iron); for (const d of [-0.04, 0.04]) { const f = [q(i, 1, d), q(i + 1, 1, d), q(i + 1, 0.84, d), q(i, 0.84, d)]; M.face(d > 0 ? f : f.reverse(), c); } }
        for (let i = 0; i < 6; i += 1) M.rod(q(i * 2, 0, 0), q(i * 2, 0.9, 0), 0.06, c);
      }
      if (load !== undefined) M.box(-0.56, 0.56, 0.86, 1.18, -1.15, 1.05, load);
    });
  });
}


/** A post with an electric lamp, lit at night. */
export function lampPost(b: Builder, M: Mass, x: number, z: number, h = 4, r = 6): void {
  M.rod([x, 0, z], [x, h, z], 0.14, 0x6a5a48);
  M.rod([x, h - 0.1, z], [x + 0.6, h, z], 0.06, P.iron);
  M.turn([[0.24, 0], [0.05, 0.16]], 6, x + 0.6, h - 0.14, z, P.iron);
  M.box(x + 0.52, x + 0.68, h - 0.24, h - 0.13, z - 0.08, z + 0.08, P.windowLit, { under: true });
  b.light([M.side * (x + 0.6), 0, z], r, 0xffdf9f);
}

/** A garden tree: a stem and one or two low-poly crowns. `dots` scatters fruit. */
export function tree(b: Builder, x: number, z: number, h: number, c: number, o: { y?: number; wide?: number; dots?: number; seed?: number } = {}): void {
  return b.lasting(() => {
    const w = o.wide ?? 1, y = o.y ?? 0, s = o.seed ?? 1, a = s * 2.1;
    b.cyl(h * 0.05, h * 0.5, P.bark, { at: [x, y, z], segs: 5, rTop: h * 0.035, jitter: false });
    b.blob(h * 0.36, c, { at: [x, y + h * 0.66, z], stretch: [w, 0.85, w], rotY: a, jitter: false });
    b.blob(h * 0.24, tint(c, 0.03), { at: [x + Math.sin(a) * h * 0.26 * w, y + h * 0.52, z + Math.cos(a) * h * 0.26 * w], rotY: a, detail: 0, jitter: false });
    if (o.dots === undefined) return;
    const M = new Mass(), rnd = mulberry32(s * 97);
    for (let i = 0; i < 12; i++) {
      const t = rnd() * Math.PI * 2, k = 0.55 + rnd() * 0.35, r = h * 0.36 * w * k * 1.12, yy = y + h * 0.66 + (rnd() - 0.6) * h * 0.4;
      M.turn([[0, -0.09], [0.1, 0], [0, 0.1]], 4, x + Math.sin(t) * r, yy, z + Math.cos(t) * r, o.dots);
    }
    M.put(b);
  });
}

// ---------------------------------------------------------------- the old tower

/** Where the tower stands on the plot (before mirroring): the south-west corner of the house, 6 m square. */
export const TOWER = { x: -8, z: 1, w: 6, t: 0.85, h: 9 };

/**
 * The tower of about 300 BC in closely fitted stone, its door toward the court (+X). `ruin` breaks it down to
 * `h`; `open` leaves out the front wall above the knee so that the floors are seen.
 */
export function oldTower(b: Builder, s: 1 | -1, o: { h?: number; ruin?: number; open?: boolean; stones?: number } = {}): void {
  const { x, z, w, t } = TOWER, h = o.h ?? TOWER.h, c = P.citadelStone, n = o.stones ?? 34, seed = 5;
  const look = { manner: 'polygonal' as const, stones: n, ruin: o.ruin, jitter: false as const, top: tint(c, -0.03) };
  const slit = (side: Side, y: number) => ({ side, x: 0, sill: y, w: 0.42, h: 0.75, color: SHADE });
  const high = !o.ruin;
  // back and front run through; the sides stand between them
  b.cyclopean(w, h, t, c, { ...look, at: [s * x, 0, z - w / 2 + t / 2], only: ['-z'], seed, openings: high ? [slit('-z', 4.4)] : [] });
  const fh = o.open ? 0.75 : h;
  b.cyclopean(w, fh, t, c, { ...look, ruin: o.open ? 0 : o.ruin, stones: o.open ? 14 : n, at: [s * x, 0, z + w / 2 - t / 2], only: ['+z'], seed: seed + 1, openings: high && !o.open ? [slit('+z', 4.4), { ...slit('+z', 7.0), w: 0.8, h: 0.9 }] : [] });
  const inner = w - t * 2;
  b.cyclopean(t, h, inner, c, { ...look, at: [s * (x - w / 2 + t / 2), 0, z], only: [s > 0 ? '-x' : '+x'], seed: seed + 2, openings: high ? [slit(s > 0 ? '-x' : '+x', 4.4)] : [] });
  b.cyclopean(t, h, inner, c, { ...look, at: [s * (x + w / 2 - t / 2), 0, z], only: [s > 0 ? '+x' : '-x'], seed: seed + 3, openings: [{ side: s > 0 ? '+x' : '-x', x: 0, sill: 0, w: 1.05, h: 1.95, through: true, lintel: true }] });
  for (const [px, pz, pw, pd] of [[x, z - w / 2 + t / 2, w, t], [x, z + w / 2 - t / 2, w, t], [x - w / 2 + t / 2, z, t, inner], [x + w / 2 - t / 2, z - 1.35, t, 1.65], [x + w / 2 - t / 2, z + 1.35, t, 1.65]]) b.collider(pw, pd, { at: [s * px, 0, pz] });
}
