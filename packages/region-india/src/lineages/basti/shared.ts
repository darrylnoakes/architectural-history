import * as THREE from 'three';
import { P, mix, mulberry32, tint, type Builder, type Vec3 } from '@ah/kit';

/*
 * Helpers for Lane, Lines and Colony. These plots hold many small dwellings and stand in the town by
 * the dozen, so everything that repeats is drawn into a `Batch`: open-bottomed boxes, flat panes and
 * thin rods, merged into one mesh per colour. What a revision changes goes into a batch of its own,
 * built after everything that stays.
 *
 * What differs from plot to plot comes from `trait`, which depends on the plot's seed and a name and
 * not on the random stream, so a revision cannot disturb what was built before it.
 */

export const Q = { jitter: false as const };
/** The dark of an open doorway: not a window colour, which would light up. */
export const SHADE = 0x4e4238;
export const BRICK = P.rajBrick;

export function trait(b: Builder, name: string): number {
  let h = 2166136261 ^ Math.imul(b.seed + 23, 40503);
  for (let i = 0; i < name.length; i++) h = Math.imul(h ^ name.charCodeAt(i), 16777619);
  return mulberry32(h >>> 0)();
}

export function oneOf<T>(b: Builder, name: string, items: readonly T[]): T {
  return items[Math.min(items.length - 1, Math.floor(trait(b, name) * items.length))];
}

export type Side = '+z' | '-z' | '+x' | '-x';
export type V = [number, number, number];
interface Look { mat?: 'matte' | 'glass'; glow?: boolean }

type Fate = '' | 'loose' | 'lasting';

/** Collects triangles by colour; `flush` turns each colour into one piece of the model. */
export class Batch {
  private sets = new Map<string, { c: number; o: Look; fate: Fate; pos: number[] }>();
  private fate: Fate = '';
  private ox = 0;
  private oy = 0;
  private oz = 0;
  private sx = 1;
  constructor(private b: Builder) {}

  /** Draw `fn` moved by (x, y, z); `sx` -1 mirrors it left to right. */
  at(x: number, y: number, z: number, fn: () => void, sx: 1 | -1 = 1): void {
    const keep = [this.ox, this.oy, this.oz, this.sx];
    this.ox += this.sx * x;
    this.oy += y;
    this.oz += z;
    this.sx *= sx;
    fn();
    [this.ox, this.oy, this.oz, this.sx] = keep;
  }

  /** What `fn` draws into the batch is loose (see `Builder.loose`): it is kept apart, and is gone from a ruin. */
  loose<T>(fn: () => T): T {
    return this.fated('loose', fn);
  }

  /** What `fn` draws stands whole in a ruin (see `Builder.lasting`). */
  lasting<T>(fn: () => T): T {
    return this.fated('lasting', fn);
  }

  private fated<T>(fate: Fate, fn: () => T): T {
    const was = this.fate;
    if (was !== 'loose') this.fate = fate;
    try {
      return fn();
    } finally {
      this.fate = was;
    }
  }

  tri(p: V, q: V, r: V, c: number, o: Look = {}): void {
    const k = `${c}|${o.mat ?? ''}|${o.glow ?? ''}|${this.fate}`;
    let s = this.sets.get(k);
    if (!s) this.sets.set(k, (s = { c, o: { mat: o.mat, glow: o.glow }, fate: this.fate, pos: [] }));
    for (const v of this.sx > 0 ? [p, q, r] : [p, r, q]) s.pos.push(this.ox + this.sx * v[0], this.oy + v[1], this.oz + v[2]);
  }

  /** Four corners in order round the edge, anticlockwise as seen from the front. */
  quad(p: V, q: V, r: V, s: V, c: number, o?: Look): void {
    this.tri(p, q, r, c, o);
    this.tri(p, r, s, c, o);
  }

  /** A box by its limits: ten triangles, twelve with its underside. */
  box(x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, c: number, o: Look & { under?: boolean; top?: boolean } = {}): void {
    this.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], c, o);
    this.quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], c, o);
    this.quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], c, o);
    this.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], c, o);
    if (o.top !== false) this.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], c, o);
    if (o.under) this.quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], c, o);
  }

  /** A block with a flat roof behind a parapet: walls from y0 to yt, the roof floor at yr. 26 triangles, against 62 in separate boxes. */
  shell(x0: number, x1: number, z0: number, z1: number, y0: number, yr: number, yt: number, t: number, c: number, roof: number): void {
    const [a, d, e, g] = [x0 + t, x1 - t, z0 + t, z1 - t];
    this.box(x0, x1, y0, yt, z0, z1, c, { top: false });
    this.pane('-z', g, a, d, yr, yt, c, 0);
    this.pane('+z', e, a, d, yr, yt, c, 0);
    this.pane('+x', a, e, g, yr, yt, c, 0);
    this.pane('-x', d, e, g, yr, yt, c, 0);
    const k = tint(c, 0.04);
    this.floor(x0, x1, g, z1, yt, k);
    this.floor(x0, x1, z0, e, yt, k);
    this.floor(x0, a, e, g, yt, k);
    this.floor(d, x1, e, g, yt, k);
    this.floor(a, d, e, g, yr, roof);
  }

  /** A thin wall running along z that joins others at its ends: only its two faces and its top. */
  divide(x: number, t: number, y0: number, y1: number, z0: number, z1: number, c: number): void {
    this.pane('+x', x + t / 2, z0, z1, y0, y1, c, 0);
    this.pane('-x', x - t / 2, z0, z1, y0, y1, c, 0);
    this.floor(x - t / 2, x + t / 2, z0, z1, y1, tint(c, 0.04));
  }

  /** A straight stair seen from afar: a stepped wedge of `n` steps rising toward -z or +z. */
  steps(x0: number, x1: number, y0: number, y1: number, zFoot: number, zTop: number, n: number, c: number): void {
    const dz = (zTop - zFoot) / n, dy = (y1 - y0) / n;
    const s = zTop < zFoot;
    for (let i = 0; i < n; i++) {
      const [za, zb] = [zFoot + dz * i, zFoot + dz * (i + 1)], y = y0 + dy * (i + 1);
      this.pane(s ? '+z' : '-z', za, x0, x1, y - dy, y, tint(c, -0.03), 0);
      this.floor(x0, x1, Math.min(za, zb), Math.max(za, zb), y, c);
      this.pane('+x', x1, Math.min(za, zb), Math.max(za, zb), y0, y, c, 0);
      this.pane('-x', x0, Math.min(za, zb), Math.max(za, zb), y0, y, c, 0);
    }
  }

  /** A flat rectangle on the wall plane at `p`, from u0 to u1 along the plot's own x (or z), `n` proud of it. */
  pane(f: Side, p: number, u0: number, u1: number, y0: number, y1: number, c: number, n = 0.03, o?: Look): void {
    const k = f[0] === '+' ? p + n : p - n;
    if (f === '+z') this.quad([u0, y0, k], [u1, y0, k], [u1, y1, k], [u0, y1, k], c, o);
    if (f === '-z') this.quad([u1, y0, k], [u0, y0, k], [u0, y1, k], [u1, y1, k], c, o);
    if (f === '+x') this.quad([k, y0, u1], [k, y0, u0], [k, y1, u0], [k, y1, u1], c, o);
    if (f === '-x') this.quad([k, y0, u0], [k, y0, u1], [k, y1, u1], [k, y1, u0], c, o);
  }

  /** Level ground or roof floor at height y. */
  floor(x0: number, x1: number, z0: number, z1: number, y: number, c: number): void {
    this.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], c);
  }

  /** A thin bar between two points, three-sided and open at the ends: six triangles. */
  rod(p: V, q: V, t: number, c: number): void {
    const d = new THREE.Vector3(q[0] - p[0], q[1] - p[1], q[2] - p[2]).normalize();
    const u = new THREE.Vector3(0, 1, 0).cross(d);
    if (u.lengthSq() < 0.01) u.set(1, 0, 0);
    u.normalize();
    const w = d.clone().cross(u);
    const ring = (o: V): V[] =>
      [0, 1, 2].map((i): V => {
        const a = (i * Math.PI * 2) / 3 + Math.PI / 2;
        const [k, l] = [Math.cos(a) * t * 0.6, Math.sin(a) * t * 0.6];
        return [o[0] + u.x * k + w.x * l, o[1] + u.y * k + w.y * l, o[2] + u.z * k + w.z * l];
      });
    const [A, B] = [ring(p), ring(q)];
    for (let i = 0; i < 3; i++) {
      const j = (i + 1) % 3;
      this.quad(A[i], A[j], B[j], B[i], c);
    }
  }

  /** A wire that sags between two points. */
  wire(p: V, q: V, sag = 0.4, t = 0.03, c: number = P.black): void {
    const m: V = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 - sag, (p[2] + q[2]) / 2];
    this.rod(p, m, t, c);
    this.rod(m, q, t, c);
  }

  /** A turned shape on (x, y, z): [radius, height] from bottom to top. */
  turn(prof: [number, number][], segs: number, x: number, y: number, z: number, c: number, o?: Look): void {
    const p = (i: number, j: number): V => {
      const a = (i / segs) * Math.PI * 2;
      return [x + Math.sin(a) * prof[j][0], y + prof[j][1], z + Math.cos(a) * prof[j][0]];
    };
    for (let j = 0; j + 1 < prof.length; j++)
      for (let i = 0; i < segs; i++) {
        if (prof[j][0] > 0) this.tri(p(i, j), p(i + 1, j), p(i + 1, j + 1), c, o);
        if (prof[j + 1][0] > 0) this.tri(p(i, j), p(i + 1, j + 1), p(i, j + 1), c, o);
      }
  }

  /** An upright wheel, its axle along x. */
  wheel(x: number, y: number, z: number, r: number, w: number, c: number, segs = 7): void {
    const p = (i: number, k: number): V => [x + k * w * 0.5, y + Math.cos((i / segs) * Math.PI * 2) * r, z + Math.sin((i / segs) * Math.PI * 2) * r];
    for (let i = 0; i < segs; i++) {
      this.quad(p(i, -1), p(i + 1, -1), p(i + 1, 1), p(i, 1), c);
      if (i > 0 && i < segs - 1) {
        this.tri(p(0, 1), p(i, 1), p(i + 1, 1), c);
        this.tri(p(0, -1), p(i + 1, -1), p(i, -1), c);
      }
    }
  }

  /** A box whose top is `s` smaller on each side: a mud wall, a heap. */
  taper(x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, s: number, c: number): void {
    const [a, d, e, g] = [x0 + s, x1 - s, z0 + s, z1 - s];
    this.quad([x0, y0, z1], [x1, y0, z1], [d, y1, g], [a, y1, g], c);
    this.quad([x1, y0, z0], [x0, y0, z0], [a, y1, e], [d, y1, e], c);
    this.quad([x1, y0, z1], [x1, y0, z0], [d, y1, e], [d, y1, g], c);
    this.quad([x0, y0, z0], [x0, y0, z1], [a, y1, g], [a, y1, e], c);
    this.quad([a, y1, g], [d, y1, g], [d, y1, e], [a, y1, e], c);
  }

  /**
   * A pitched roof, its ridge along x, over the walls x0..x1, z0..z1 whose top is at y, rising h.
   * `hip` draws the ridge in from each end; without it the ends are gables filled in `wall`.
   * `ribs` is the spacing of raised lines down the slope (country tile, corrugated sheet).
   */
  roof(x0: number, x1: number, z0: number, z1: number, y: number, h: number, c: number, o: { ov?: number; verge?: number; t?: number; hip?: number; wall?: number; ribs?: number; rib?: number; cap?: number } = {}): void {
    const ov = o.ov ?? 0.4, t = o.t ?? 0.12, hip = o.hip ?? 0;
    const vg = hip ? ov : (o.verge ?? 0.25);
    const half = (z1 - z0) / 2, zc = (z0 + z1) / 2;
    const ye = y - (ov * h) / half;
    const [a, d] = [x0 - vg, x1 + vg], [e, g] = [z0 - ov, z1 + ov];
    const r0: V = [a + (hip ? hip + vg : 0), y + h, zc], r1: V = [d - (hip ? hip + vg : 0), y + h, zc];
    const up = (v: V): V => [v[0], v[1] + t, v[2]];
    const under = tint(c, -0.1);
    const F0: V = [a, ye, g], F1: V = [d, ye, g], B0: V = [a, ye, e], B1: V = [d, ye, e];
    this.quad(up(F0), up(F1), up(r1), up(r0), c);
    this.quad(up(B1), up(B0), up(r0), up(r1), c);
    this.quad(F1, F0, r0, r1, under);
    this.quad(B0, B1, r1, r0, under);
    this.quad(F0, F1, up(F1), up(F0), under);
    this.quad(B1, B0, up(B0), up(B1), under);
    if (hip) {
      this.tri(up(F1), up(B1), up(r1), tint(c, -0.02));
      this.tri(up(B0), up(F0), up(r0), tint(c, -0.02));
      this.quad(F1, B1, up(B1), up(F1), under);
      this.quad(B0, F0, up(F0), up(B0), under);
    } else {
      this.quad(F1, r1, up(r1), up(F1), under);
      this.quad(r1, B1, up(B1), up(r1), under);
      this.quad(B0, r0, up(r0), up(B0), under);
      this.quad(r0, F0, up(F0), up(r0), under);
      const w = o.wall ?? c;
      this.tri([x1, y, z1], [x1, y, z0], [x1, y + h, zc], w);
      this.tri([x0, y, z0], [x0, y, z1], [x0, y + h, zc], w);
    }
    if (o.ribs) {
      const n = Math.max(1, Math.round((d - a) / o.ribs)), k = 0.045, l = t + 0.035, rc = o.rib ?? tint(c, -0.06);
      for (let i = 0; i <= n; i++) {
        const x = Math.min(d - k, Math.max(a + k, a + ((d - a) * i) / n));
        this.quad([x - k, ye + l, g], [x + k, ye + l, g], [x + k, y + h + l, zc], [x - k, y + h + l, zc], rc);
        this.quad([x + k, ye + l, e], [x - k, ye + l, e], [x - k, y + h + l, zc], [x + k, y + h + l, zc], rc);
      }
    }
    if (o.cap !== undefined) this.box(r0[0], r1[0], y + h + t - 0.08, y + h + t + 0.1, zc - 0.14, zc + 0.14, o.cap);
  }

  /** A slab falling from (z0, y0) to (z1, y1): a lean-to, a veranda roof. Give its underside; ribs as in `roof`. */
  slope(x0: number, x1: number, z0: number, y0: number, z1: number, y1: number, c: number, o: { t?: number; ribs?: number; rib?: number } = {}): void {
    const t = o.t ?? 0.08, s = z1 > z0 ? 1 : -1;
    const [l, r] = s > 0 ? [x0, x1] : [x1, x0];
    const un = tint(c, -0.1);
    this.quad([l, y1 + t, z1], [r, y1 + t, z1], [r, y0 + t, z0], [l, y0 + t, z0], c);
    this.quad([r, y1, z1], [l, y1, z1], [l, y0, z0], [r, y0, z0], un);
    this.quad([l, y1, z1], [r, y1, z1], [r, y1 + t, z1], [l, y1 + t, z1], un);
    this.quad([r, y0, z0], [l, y0, z0], [l, y0 + t, z0], [r, y0 + t, z0], un);
    this.quad([r, y1, z1], [r, y0, z0], [r, y0 + t, z0], [r, y1 + t, z1], un);
    this.quad([l, y0, z0], [l, y1, z1], [l, y1 + t, z1], [l, y0 + t, z0], un);
    if (o.ribs) {
      const n = Math.max(1, Math.round((x1 - x0) / o.ribs)), k = 0.045 * s, m = t + 0.035;
      for (let i = 0; i <= n; i++) {
        const x = Math.min(x1 - 0.045, Math.max(x0 + 0.045, x0 + ((x1 - x0) * i) / n));
        this.quad([x - k, y1 + m, z1], [x + k, y1 + m, z1], [x + k, y0 + m, z0], [x - k, y0 + m, z0], o.rib ?? tint(c, -0.06));
      }
    }
  }

  flush(): void {
    for (const { c, o, fate, pos } of this.sets.values()) {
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

/** Draw one batch and add it to the model. */
export function batch(b: Builder, fn: (m: Batch) => void): void {
  const m = new Batch(b);
  fn(m);
  m.flush();
}

// ---------------------------------------------------------------- openings

/** A window on a wall: frame, dark pane, and upright bars. */
export function win(m: Batch, f: Side, p: number, u: number, y: number, w: number, h: number, frame: number, bars = 0): void {
  m.pane(f, p, u - w / 2 - 0.07, u + w / 2 + 0.07, y - 0.07, y + h + 0.07, frame, 0.02);
  m.pane(f, p, u - w / 2, u + w / 2, y, y + h, P.windowDark, 0.035);
  for (let i = 1; i < bars; i++) m.pane(f, p, u - w / 2 + (w * i) / bars - 0.015, u - w / 2 + (w * i) / bars + 0.015, y, y + h, frame, 0.05);
}

/** A plank or sheet door: the leaf, a darker rail and the joint of its two halves. */
export function door(m: Batch, f: Side, p: number, u: number, y: number, w: number, h: number, c: number, frame?: number): void {
  if (frame !== undefined) m.pane(f, p, u - w / 2 - 0.08, u + w / 2 + 0.08, y, y + h + 0.08, frame, 0.02);
  m.pane(f, p, u - w / 2, u + w / 2, y, y + h, c, 0.035);
  if (c === SHADE) return;
  m.pane(f, p, u - 0.02, u + 0.02, y, y + h, tint(c, -0.1), 0.05);
  m.pane(f, p, u - w / 2, u + w / 2, y + h * 0.5, y + h * 0.5 + 0.06, tint(c, -0.1), 0.045);
}

/** Lines of joint and a few odd bricks on a wall, so that it reads as brick from the lane. */
export function brickwork(m: Batch, f: Side, p: number, u0: number, u1: number, y0: number, y1: number, c: number, step = 0.5, key = 1): void {
  for (let y = y0 + step; y < y1 - 0.06; y += step) m.pane(f, p, u0, u1, y, y + 0.03, tint(c, -0.07), 0.012);
  const rnd = mulberry32(key * 977 + 3);
  const n = Math.floor(((u1 - u0) * (y1 - y0)) / 3);
  for (let i = 0; i < n; i++) {
    const u = u0 + 0.2 + rnd() * (u1 - u0 - 0.6), y = y0 + 0.06 + rnd() * (y1 - y0 - 0.25);
    m.pane(f, p, u, u + 0.26, y, y + 0.1, tint(c, rnd() < 0.5 ? 0.05 : -0.05), 0.02);
  }
}

// ---------------------------------------------------------------- things in the lane

/** A round pot: 30 triangles, dark inside. */
export function pot(m: Batch, x: number, y: number, z: number, r: number, c: number): void {
  return m.loose(() => {
    m.turn([[r * 0.5, 0], [r, r * 0.85], [r * 0.55, r * 1.65]], 6, x, y, z, c);
    m.turn([[r * 0.55, r * 1.65], [0, r * 1.5]], 6, x, y, z, SHADE);
  });
}

/** Cloths on a line between two points; both sides show. */
export function washing(m: Batch, p: V, q: V, n: number, key: number): void {
  return m.loose(() => {
    m.rod(p, q, 0.025, P.oakDark);
    const cols = [P.saffron, P.white, P.distemperBlue, P.sindoor, P.marigold, P.distemperPink, P.white, P.doorGreen];
    const l = Math.hypot(q[0] - p[0], q[2] - p[2]);
    for (let i = 0; i < n; i++) {
      const t = (i + 0.6) / (n + 0.2), w = Math.min(0.55, (l / n) * 0.4) / l, h = 0.7 + ((i + key) % 3) * 0.28;
      const A = (s: number, dy: number): V => [p[0] + (q[0] - p[0]) * s, p[1] + (q[1] - p[1]) * s - dy, p[2] + (q[2] - p[2]) * s];
      const c = cols[(key + i * 3) % 8];
      m.quad(A(t - w, h), A(t + w, h), A(t + w, 0), A(t - w, 0), c);
      m.quad(A(t + w, h), A(t - w, h), A(t - w, 0), A(t + w, 0), c);
    }
  });
}

/** The black plastic water tank. */
export function tank(m: Batch, x: number, y: number, z: number, r = 0.5, stand = 0.4, c: number = P.sintexBlack): void {
  if (stand > 0) m.box(x - r * 0.9, x + r * 0.9, y, y + stand, z - r * 0.9, z + r * 0.9, P.cementPatch);
  m.turn([[r, 0], [r, r * 1.5], [r * 0.45, r * 1.95], [0, r * 2.05]], 8, x, y + stand, z, c);
}

/** Reinforcing rods left standing out of a column for a floor not yet built. */
export function rebar(m: Batch, x: number, y: number, z: number, h = 0.9): void {
  m.box(x - 0.12, x + 0.12, y, y + 0.14, z - 0.12, z + 0.12, P.rccGrey);
  for (const [i, k] of [[-0.08, -0.08], [0.08, -0.06], [0, 0.09]]) m.rod([x + i, y, z + k], [x + i * 1.8, y + h * (1 - Math.abs(i)), z + k * 1.8], 0.035, P.giSheetRust);
}

/** A dish aerial on a stub of pipe, tilted to the sky. */
export function dish(m: Batch, x: number, y: number, z: number): void {
  m.rod([x, y, z], [x, y + 0.6, z], 0.05, P.steel);
  const c: V = [x, y + 0.75, z + 0.02];
  const rim = (i: number): V => {
    const a = (i / 7) * Math.PI * 2;
    return [x + Math.cos(a) * 0.36, y + 0.78 + Math.sin(a) * 0.28, z + 0.12 - Math.sin(a) * 0.2];
  };
  for (let i = 0; i < 7; i++) {
    m.tri(c, rim(i), rim(i + 1), P.cladGrey);
    m.tri(c, rim(i + 1), rim(i), P.cladGrey);
  }
}

/** A scooter or motor cycle, its nose toward local +z. */
export function scooter(b: Builder, at: Vec3, rotY: number, c: number): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => batch(b, (m) => {
      for (const z of [-0.55, 0.6]) m.wheel(0, 0.25, z, 0.25, 0.1, 0x1d1d1f, 6);
      m.box(-0.17, 0.17, 0.35, 0.77, -0.8, -0.05, c);
      m.box(-0.13, 0.13, 0.77, 0.89, -0.78, 0.02, P.black);
      m.box(-0.15, 0.15, 0.27, 0.35, -0.07, 0.43, c);
      m.box(-0.18, 0.18, 0.3, 1.0, 0.43, 0.53, c);
      m.box(-0.31, 0.31, 1.02, 1.07, 0.4, 0.45, P.black);
    }));
  });
}

/** A bicycle on its stand, along local z. */
export function bicycle(b: Builder, at: Vec3, rotY: number): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => batch(b, (m) => {
      for (const z of [-0.55, 0.55]) m.wheel(0, 0.33, z, 0.33, 0.04, 0x3a3a3a, 8);
      m.rod([0, 0.33, -0.55], [0, 0.85, 0.05], 0.05, P.black);
      m.rod([0, 0.85, -0.15], [0, 0.33, 0.05], 0.05, P.black);
      m.rod([0, 0.4, 0], [0, 0.85, 0.4], 0.05, P.black);
      m.rod([0, 0.33, 0.55], [0, 1.0, 0.4], 0.05, P.black);
      m.box(-0.26, 0.26, 0.98, 1.03, 0.36, 0.42, P.steel);
      m.box(-0.08, 0.08, 0.9, 0.97, -0.3, -0.05, P.oakDark);
    }));
  });
}

/** A donkey, nose toward local +z, with a pair of panniers if it is at work. */
export function donkey(b: Builder, at: Vec3, rotY: number, load: boolean, c: number = 0x8c857b): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => batch(b, (m) => {
      for (const x of [-0.14, 0.14]) for (const z of [-0.42, 0.4]) m.box(x - 0.05, x + 0.05, 0, 0.6, z - 0.06, z + 0.06, tint(c, -0.06), { top: false });
      m.box(-0.22, 0.22, 0.55, 1.0, -0.55, 0.5, c, { under: true });
      m.quad([-0.1, 0.8, 0.5], [0.1, 0.8, 0.5], [0.09, 1.2, 0.78], [-0.09, 1.2, 0.78], c);
      m.quad([0.1, 1.0, 0.3], [-0.1, 1.0, 0.3], [-0.09, 1.36, 0.62], [0.09, 1.36, 0.62], tint(c, -0.12));
      for (const x of [-1, 1]) {
        const s: V[] = [[x * 0.1, 0.8, 0.5], [x * 0.1, 1.0, 0.3], [x * 0.09, 1.36, 0.62], [x * 0.09, 1.2, 0.78]];
        if (x > 0) m.quad(s[0], s[1], s[2], s[3], c);
        else m.quad(s[3], s[2], s[1], s[0], c);
        m.tri([x * 0.04, 1.36, 0.62], [x * 0.12, 1.36, 0.62], [x * 0.12, 1.62, 0.56], c);
        m.tri([x * 0.12, 1.36, 0.62], [x * 0.04, 1.36, 0.62], [x * 0.12, 1.62, 0.56], c);
        if (load) m.taper(x > 0 ? 0.22 : -0.55, x > 0 ? 0.55 : -0.22, 0.55, 1.05, -0.35, 0.3, -0.04, P.rushMat);
      }
      m.box(-0.1, 0.1, 1.1, 1.36, 0.55, 1.0, c, { under: true });
      m.box(-0.08, 0.08, 1.1, 1.26, 1.0, 1.08, P.white, { under: true });
      m.rod([0, 0.95, -0.55], [0, 0.45, -0.66], 0.05, tint(c, -0.12));
    }));
  });
}

/** A ring of wall round a well, the dark water in it, and (if `frame`) two posts with a beam and a rope. */
export function well(m: Batch, x: number, z: number, r: number, wall: number, apron: number, frame: boolean): void {
  m.turn([[r + 0.95, 0], [r + 0.9, 0.2], [r, 0.2]], 10, x, 0, z, apron);
  m.turn([[r + 0.22, 0.2], [r + 0.2, 0.75], [r, 0.75], [r, 0.42]], 10, x, 0, z, wall);
  m.turn([[r, 0.45], [0, 0.45]], 10, x, 0, z, 0x26302f);
  if (!frame) return;
  for (const s of [-1, 1]) m.box(x + s * (r + 0.1) - 0.07, x + s * (r + 0.1) + 0.07, 0.2, 2.1, z - 0.07, z + 0.07, P.oakDark);
  m.box(x - r - 0.35, x + r + 0.35, 2.1, 2.24, z - 0.07, z + 0.07, P.oakDark, { under: true });
  m.loose(() => {
    m.rod([x, 2.1, z], [x, 0.9, z], 0.03, P.rushMat);
    m.turn([[0.1, 0], [0.18, 0.28], [0, 0.28]], 6, x, 0.72, z, P.bark);
  });
}

/** The potters' open kiln: a low round wall, the pots and dung cakes heaped in it under ash and straw. */
export function kiln(b: Builder, m: Batch, x: number, z: number, r: number): void {
  m.turn([[r + 0.45, 0], [r + 0.3, 0.75], [r, 0.8]], 12, x, 0, z, P.kiln);
  m.turn([[r, 0.7], [r * 0.82, 1.15], [r * 0.45, 1.6], [0, 1.75]], 12, x, 0, z, 0x8f887c);
  const rnd = mulberry32(Math.floor(trait(b, 'kiln') * 1e6) + 1);
  m.loose(() => {
    for (let i = 0; i < 18; i++) {
      const a = rnd() * 6.28, k = 0.25 + rnd() * 0.68, R = r * k;
      const y = k > 0.82 ? 0.9 : k > 0.45 ? 1.6 - (k - 0.45) * 1.2 : 1.68;
      const [px, pz, s] = [x + Math.sin(a) * R, z + Math.cos(a) * R, 0.24];
      m.taper(px - s, px + s, y - 0.2, y + 0.03, pz - s, pz + s, 0.12, i % 5 ? 0x6b6046 : P.terracotta);
    }
  });
  // the stoke holes, where the fire shows
  for (const a of [0.5, 2.2, 3.9, 5.4]) {
    const [px, pz] = [x + Math.sin(a) * (r + 0.4), z + Math.cos(a) * (r + 0.4)];
    m.taper(px - 0.22, px + 0.22, 0.02, 0.42, pz - 0.22, pz + 0.22, 0.05, SHADE);
  }
  const [ex, ez] = [x + Math.sin(0.5) * (r + 0.6), z + Math.cos(0.5) * (r + 0.6)];
  m.loose(() => m.box(ex - 0.12, ex + 0.12, 0.1, 0.24, ez - 0.1, ez + 0.1, P.windowLit));
}

/** Where the lane's old well, the leather workers' well, the kiln and the tree stand; the houses of 2018 keep them. */
export const OLD = { well: [0.6, 3.6], otherWell: [11.6, 3.2], kiln: [4.6, 8.4], neem: [-1.4, 9.6] } as const;

/** A pole for electric wires. */
export function pole(m: Batch, x: number, z: number, h = 7.5, c: number = P.rccGrey): void {
  m.box(x - 0.11, x + 0.11, 0, h, z - 0.09, z + 0.09, c);
  for (const y of [h - 0.35, h - 0.9]) m.box(x - 0.6, x + 0.6, y, y + 0.08, z - 0.04, z + 0.04, P.steel, { under: true });
}

/** The colours of distemper that owners pick for their fronts. */
export const PAINTS: number[] = [P.distemperGreen, P.distemperPink, P.distemperBlue, mix(P.cream, P.pwdYellow, 0.55), P.limewash, mix(P.distemperPink, P.saffron, 0.35), mix(P.distemperBlue, P.doorBlue, 0.25)];
export const paintOf = (b: Builder, key: string): number => oneOf(b, key, PAINTS);
