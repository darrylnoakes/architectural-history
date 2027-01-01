import * as THREE from 'three';
import { P, mulberry32, tint, type Builder } from '@ah/kit';

/*
 * Helpers for Farmstead, Colony and Kibbutz. A holding is many small sheds, walls, rows and beasts, so
 * most of it is drawn into a `Mass`: open-bottomed boxes, flat panes, rods and roofs, merged into one
 * piece per colour. What a revision adds goes into a Mass of its own, put down last.
 */

export type V = [number, number, number];
export type Side = '+z' | '-z' | '+x' | '-x';
interface Look { mat?: 'matte' | 'glass'; glow?: boolean }

/** The dark of an open doorway: not a glazing colour, which would light up at night. */
export const SHADE = 0x3d342c;

/** A steady random choice by the plot's seed and a name, which does not disturb the random stream. */
export function trait(b: Builder, name: string): number {
  let h = 2166136261 ^ Math.imul(b.seed + 41, 40503);
  for (let i = 0; i < name.length; i++) h = Math.imul(h ^ name.charCodeAt(i), 16777619);
  return mulberry32((h ^ (h >>> 15)) >>> 0)();
}

export class Mass {
  private sets = new Map<string, { c: number; o: Look; pos: number[]; fate?: 'loose' | 'lasting' }>();
  private m = new THREE.Matrix4();
  private v = new THREE.Vector3();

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
  at(x: number, y: number, z: number, rot: number, fn: () => void): this {
    const keep = this.m.clone();
    this.m.multiply(new THREE.Matrix4().makeRotationY(rot).setPosition(x, y, z));
    fn();
    this.m = keep;
    return this;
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
    for (const { c, o, pos, fate } of this.sets.values()) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.computeVertexNormals();
      const add = () => b.add(g, c, { jitter: false, ...o });
      if (fate) b[fate](add);
      else add();
    }
    this.sets.clear();
  }
}

// ---------------------------------------------------------------- dry stone

const tones = (c: number): number[] => [c, tint(c, -0.045), tint(c, 0.03), tint(c, -0.02)];

/** A round wall of field stones: a ring of courses in uneven tones. `door` leaves a dark opening `w` wide, `h` high at angle `a`. */
export function roundWall(M: Mass, x: number, y: number, z: number, r0: number, r1: number, h: number, c: number, o: { segs?: number; course?: number; seed?: number; cap?: number; ragged?: number; door?: { a: number; h: number; k?: number } } = {}): void {
  const n = o.segs ?? 20, rows = Math.max(2, Math.round(h / (o.course ?? 0.42))), rnd = mulberry32((o.seed ?? 1) * 733 + 9), C = tones(c);
  const rad: number[][] = Array.from({ length: rows + 1 }, (_, j) => Array.from({ length: n }, () => r0 + ((r1 - r0) * j) / rows + (rnd() - 0.5) * 0.09));
  const top = Array.from({ length: n }, () => (rnd() - 0.5) * (o.ragged ?? 0.12));
  const p = (i: number, j: number): V => {
    const k = ((i % n) + n) % n, a = (k / n) * Math.PI * 2, yy = (h * j) / rows + (j === rows ? top[k] : 0);
    return [x + Math.sin(a) * rad[j][k], y + yy, z + Math.cos(a) * rad[j][k]];
  };
  const di = o.door ? Math.round((o.door.a / (Math.PI * 2)) * n) : -99, dk = o.door?.k ?? 1;
  for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) {
    const hole = o.door && ((i - di + n) % n) < dk && ((j + 0.6) * h) / rows < o.door.h;
    M.face([p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1)], hole ? SHADE : C[Math.floor(rnd() * 4)]);
  }
  if (o.cap !== undefined) for (let i = 0; i < n; i++) M.tri(p(i, rows), p(i + 1, rows), [x, y + h, z], o.cap);
}

/** A field wall of unmortared stones along a line of (x, z) points: two uneven courses with a ragged top, ten triangles to a length of about 1.1 m. */
export function dryWall(M: Mass, pts: [number, number][], h: number, t: number, c: number, seed = 1, y = 0): void {
  const rnd = mulberry32(seed * 389 + 3), C = tones(c), any = () => C[Math.floor(rnd() * 4)];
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

/** A lorry of the 1930s, bonnet toward +Z, 5.6 m long: about 130 triangles. `load` stacks planks on it. */
export function lorry(M: Mass, x: number, z: number, rot: number, c: number, load: 'planks' | 'tank' | 'none' = 'none'): void {
  return M.loose(() => {
    M.at(x, 0, z, rot, () => {
      const tyre = 0x242322, wood = P.stockadeTimber;
      M.box(-0.45, 0.45, 0.55, 0.75, -2.7, 2.7, 0x37342f, { under: true });
      M.box(-0.5, 0.5, 0.75, 1.35, 1.6, 2.75, c);
      M.box(-0.95, 0.95, 0.75, 2.1, 0.45, 1.6, c);
      M.pane('+z', 1.6, 0, 1.4, 1.5, 0.5, P.windowDark, 0.02, { glow: false });
      for (const f of ['+x', '-x'] as const) M.pane(f, f === '+x' ? 0.95 : -0.95, 1.05, 1.4, 0.7, 0.5, P.windowDark, 0.02, { glow: false });
      for (const s of [-1, 1]) { M.box(s * 0.85 - 0.18, s * 0.85 + 0.18, 0.75, 0.85, 1.5, 2.75, 0x2f2d2a); M.pane('+z', 2.75, s * 0.62, 0.95, 0.24, 0.24, 0xe8e2c0, 0.03); }
      M.box(-1.05, 1.05, 0.95, 1.08, -2.8, 0.35, wood, { under: true });
      if (load === 'planks') for (let i = 0; i < 3; i++) M.box(-0.8 + i * 0.08, 0.8 - i * 0.1, 1.08 + i * 0.22, 1.28 + i * 0.22, -2.95, 0.3, tint(wood, 0.03 - i * 0.04));
      else for (const s of [-1, 1]) M.box(s * 1.02 - 0.03, s * 1.02 + 0.03, 1.08, 1.55, -2.8, 0.35, tint(wood, -0.04));
      if (load === 'tank') M.at(0, 1.72, -1.2, Math.PI / 2, () => M.wheel(0, 0, 0, 0.62, 2.6, P.tinSheet, 10));
      for (const zz of [-1.9, 2.05]) for (const s of [-1, 1]) M.wheel(s * 0.82, 0.42, zz, 0.42, 0.24, tyre, 8);
    });
  });
}

/** A water barrel on two wheels with its shafts down in front (+Z). About 80 triangles. */
export function waterCart(M: Mass, x: number, z: number, rot: number): void {
  return M.loose(() => {
    M.at(x, 0, z, rot, () => {
      M.at(0, 1.15, 0, Math.PI / 2, () => M.wheel(0, 0, 0, 0.55, 1.7, P.tinSheet, 10));
      for (const s of [-1, 1]) { M.wheel(s * 0.75, 0.5, 0, 0.5, 0.1, P.stockadeTimber, 10); M.rod([s * 0.42, 0.62, -0.8], [s * 0.42, 0.25, 2.5], 0.09, P.stockadeTimber); }
    });
  });
}

/** An iron windpump: lattice legs, a wheel of vanes toward +Z and a tail. About 230 triangles. */
export function windpump(M: Mass, x: number, z: number, h: number, c: number = P.tinSheet): void {
  M.at(x, 0, z, 0, () => {
    const at = (i: number, y: number): V => { const r = 1.15 - (0.95 * y) / h, k = [[1, 1], [1, -1], [-1, -1], [-1, 1]][i % 4]; return [k[0] * r, y, k[1] * r]; };
    for (let i = 0; i < 4; i++) {
      M.rod(at(i, 0), at(i, h), 0.1, P.iron);
      for (let j = 0; j < 4; j++) { M.rod(at(i, (h * j) / 4), at(i + 1, (h * (j + 1)) / 4), 0.05, P.iron); if (j) M.rod(at(i, (h * j) / 4), at(i + 1, (h * j) / 4), 0.05, P.iron); }
    }
    const zc = 0.55, n = 12, R = 1.65;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2, e = 0.17;
      const p = (rr: number, d: number, zz: number): V => [Math.sin(a + d) * rr, h + Math.cos(a + d) * rr, zc + zz];
      M.face([p(0.45, -e, 0), p(0.45, e, 0.1), p(R, e, 0.16), p(R, -e, -0.06)], c);
    }
    M.rod([0, h, 0.6], [0, h, -1.9], 0.08, P.iron);
    M.face([[0, h - 0.45, -2.7], [0, h - 0.2, -1.6], [0, h + 0.2, -1.6], [0, h + 0.55, -2.7]], tint(P.brickRed, -0.04));
    M.rod([0, 0, 0], [0, h, 0.2], 0.05, P.iron);
  });
}

/** A post with an electric lamp, lit at night. */
export function lampPost(b: Builder, M: Mass, x: number, z: number, h = 4, r = 6): void {
  M.rod([x, 0, z], [x, h, z], 0.14, 0x6a5a48);
  M.rod([x, h - 0.1, z], [x + 0.6, h, z], 0.06, P.iron);
  M.turn([[0.24, 0], [0.05, 0.16]], 6, x + 0.6, h - 0.14, z, P.iron);
  M.box(x + 0.52, x + 0.68, h - 0.24, h - 0.13, z - 0.08, z + 0.08, P.windowLit, { under: true });
  b.light([x + 0.6, 0, z], r, 0xffdf9f);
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

// ---------------------------------------------------------------- the yard that the stockade and the kibbutz share

/** The colours of the founders' huts. */
export const HUT = { wall: 0xc9b48c, roof: 0x9a958a };

/** A timber hut on low posts, 9 by 4.6 m, its door toward +Z. */
export function hut(M: Mass, x: number, z: number, rot: number, o: { len?: number; wall?: number; roof?: number; door?: number } = {}): void {
  const L = (o.len ?? 9) / 2, D = 2.3, y0 = 0.35, h = 2.75, c = o.wall ?? HUT.wall;
  M.at(x, 0, z, rot, () => {
    for (const u of [-L + 0.3, 0, L - 0.3]) for (const w of [-D + 0.3, D - 0.3]) M.box(u - 0.15, u + 0.15, 0, y0, w - 0.15, w + 0.15, P.concrete);
    M.box(-L, L, y0, h, -D, D, c, { under: true });
    for (const s of [-1, 1] as const) for (const yy of [0.9, 1.45, 2.0, 2.5]) M.pane(s > 0 ? '+z' : '-z', s * D, 0, yy, L * 2, 0.035, tint(c, -0.13), 0.012);
    M.pane('+z', D, -L * 0.35, y0, 0.95, 2.0, o.door ?? P.doorGreenLevant, 0.05);
    M.box(-L * 0.35 - 0.6, -L * 0.35 + 0.6, 0, 0.18, D, D + 0.6, P.concrete);
    for (const u of [-L * 0.76, L * 0.18, L * 0.66]) M.win('+z', D, u, 1.3, 0.85, 0.85, { frame: P.white, bar: true });
    for (const u of [-L * 0.6, 0, L * 0.6]) M.win('-z', -D, u, 1.3, 0.85, 0.85, { frame: P.white, bar: true });
    M.roof(-L, L, -D, D, h, 1.1, o.roof ?? HUT.roof, { ov: 0.35, wall: c });
  });
}

/** Where the four huts of 1937 stand; the first two are still there in 1950. */
export const HUTS: [number, number, number][] = [[-11.6, -8.6, Math.PI / 2], [-11.6, 4.6, Math.PI / 2], [11.6, -8.6, -Math.PI / 2], [11.6, 4.6, -Math.PI / 2]];
/** The stockaded yard: its side, the width of its gate, and the platform of the tower at its middle. */
export const YARD = { side: 35, gate: 4, platform: 7.7 };

/** What the stockade of 1937 and the kibbutz of 1950 have in common: the tower, two huts and the track in from the gate. */
export function founders(b: Builder, light = true): void {
  const M = new Mass();
  M.floor(-1.9, 1.9, 2.4, 24.8, 0.05, P.wadiGravel);
  hut(M, ...HUTS[0]);
  hut(M, ...HUTS[1]);
  M.put(b);
  b.watchTower(YARD.platform, { light, jitter: false });
  for (const [x, z] of HUTS.slice(0, 2)) b.collider(4.6, 9, { at: [x, 0, z] });
  b.collider(3.2, 3.2);
}
