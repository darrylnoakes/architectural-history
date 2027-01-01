import * as THREE from 'three';
import { P, mix, mulberry32, tint, type Builder } from '@ah/kit';

/*
 * Helpers for Workers' Village and Housing. Each plot holds many small dwellings and several plots
 * stand in the town, so everything that repeats is drawn into a `Batch`: open-bottomed boxes, flat
 * panes and thin rods, merged into one mesh per colour. What a revision changes goes into a batch of
 * its own, built after everything that stays.
 *
 * `m.at` moves and turns the frame, so a house is drawn once, its front at z = 0 facing +z and its
 * rooms behind it at negative z, and set down wherever its row needs it.
 *
 * What differs from plot to plot comes from `trait`, which depends on the plot's seed and a name and
 * not on the random stream, so a revision cannot disturb what was built before it.
 */

/** The dark of an open doorway or an unglazed window: not a glazing colour, which would light up. */
export const SHADE = 0x40352b;
export const MUD = P.mudPlasterNile;

export function trait(b: Builder, name: string): number {
  let h = 2166136261 ^ Math.imul(b.seed + 23, 40503);
  for (let i = 0; i < name.length; i++) h = Math.imul(h ^ name.charCodeAt(i), 16777619);
  // stir well, so that neighbouring names (a row of houses) do not get neighbouring values
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return mulberry32((h ^ (h >>> 16)) >>> 0)();
}

/** One of a list, by the plot's seed; the main plot always has the first. */
export function oneOf<T>(b: Builder, name: string, items: readonly T[]): T {
  return b.variant === 0 ? items[0] : items[Math.min(items.length - 1, Math.floor(trait(b, name) * items.length))];
}

/** True on a share `p` of the plots; the main plot has what `hero` says. */
export function maybe(b: Builder, name: string, p: number, hero = true): boolean {
  return b.variant === 0 ? hero : trait(b, name) < p;
}

export type Side = '+z' | '-z' | '+x' | '-x';
export type V = [number, number, number];
type Fate = '' | 'loose' | 'lasting';
interface Look { mat?: 'matte' | 'glass'; glow?: boolean }

export interface ShellOpts {
  y0?: number;
  /** How far the roof lies below the wall top (default 0.35). */
  sunk?: number;
  t?: number;
  roof?: number;
  lean?: number;
  /** How uneven the top is (default 0.06 either way). */
  uneven?: number;
  /** Outer faces to leave out because a neighbour stands against them; these do not lean either. */
  skip?: string;
  key?: number;
  /** Leave the roof off: the walls go down inside to the floor. */
  open?: boolean;
}

/** Collects triangles by colour; `flush` turns each colour into one piece of the model. */
export class Batch {
  private sets = new Map<string, { c: number; o: Look; pos: number[]; fate: Fate }>();
  /** What becomes of the triangles being collected when the building is a ruin. */
  private fate: Fate = '';
  private m = new THREE.Matrix4();
  private v = new THREE.Vector3();
  constructor(private b: Builder) {}

  /** Draw `fn` in a frame moved to (x, y, z) and turned by `rot` about the vertical. */
  at(x: number, y: number, z: number, fn: () => void, rot = 0): void {
    const keep = this.m.clone();
    this.m.multiply(new THREE.Matrix4().makeRotationY(rot).setPosition(x, y, z));
    fn();
    this.m = keep;
  }

  /** As `Builder.loose`: a batch is turned into pieces at `flush`, so the fate is kept with each set. */
  loose(fn: () => void): void {
    this.fated('loose', fn);
  }

  /** As `Builder.lasting`. */
  lasting(fn: () => void): void {
    this.fated('lasting', fn);
  }

  private fated(fate: Fate, fn: () => void): void {
    const was = this.fate;
    if (was !== 'loose') this.fate = fate;
    fn();
    this.fate = was;
  }

  /** A point of the present frame in the building's own frame. */
  world(x: number, y: number, z: number): V {
    this.v.set(x, y, z).applyMatrix4(this.m);
    return [this.v.x, this.v.y, this.v.z];
  }

  tri(p: V, q: V, r: V, c: number, o: Look = {}): void {
    const k = `${c}|${o.mat ?? ''}|${o.glow ?? ''}|${this.fate}`;
    let s = this.sets.get(k);
    if (!s) this.sets.set(k, (s = { c, o: { mat: o.mat, glow: o.glow }, pos: [], fate: this.fate }));
    for (const v of [p, q, r]) s.pos.push(...this.world(v[0], v[1], v[2]));
  }

  /** Four corners in order round the edge, anticlockwise as seen from the front. */
  quad(p: V, q: V, r: V, s: V, c: number, o?: Look): void {
    this.tri(p, q, r, c, o);
    this.tri(p, r, s, c, o);
  }

  /** A flat many-sided face whose outline is convex, turned to face `out` whatever the order of its corners. */
  face(pts: V[], out: V, c: number, o?: Look): void {
    const [p, q, r] = pts;
    const a = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], d = [r[0] - p[0], r[1] - p[1], r[2] - p[2]];
    const n = (a[1] * d[2] - a[2] * d[1]) * out[0] + (a[2] * d[0] - a[0] * d[2]) * out[1] + (a[0] * d[1] - a[1] * d[0]) * out[2];
    for (let i = 1; i + 1 < pts.length; i++) n >= 0 ? this.tri(p, pts[i], pts[i + 1], c, o) : this.tri(p, pts[i + 1], pts[i], c, o);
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

  /** A box whose top is `s` smaller on each side: a bench of mud, a heap, a bank. */
  taper(x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, s: number, c: number): void {
    const [a, d, e, g] = [x0 + s, x1 - s, z0 + s, z1 - s];
    this.quad([x0, y0, z1], [x1, y0, z1], [d, y1, g], [a, y1, g], c);
    this.quad([x1, y0, z0], [x0, y0, z0], [a, y1, e], [d, y1, e], c);
    this.quad([x1, y0, z1], [x1, y0, z0], [d, y1, e], [d, y1, g], c);
    this.quad([x0, y0, z0], [x0, y0, z1], [a, y1, g], [a, y1, e], c);
    this.quad([a, y1, g], [d, y1, g], [d, y1, e], [a, y1, e], c);
  }

  /** A crisp block with a flat roof behind a parapet: walls from y0 to yt, the roof floor at yr. 26 triangles. */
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

  /**
   * A block of mud brick with its flat roof: walls that lean a little, a top that is nowhere quite
   * level, the roof sunk inside a low parapet. h is the height of the wall top. About 60 to 90 triangles.
   */
  mud(x0: number, x1: number, z0: number, z1: number, h: number, c: number, o: ShellOpts = {}): void {
    const { y0 = 0, sunk = 0.35, t = 0.28, lean = 0.02, uneven = 0.06, skip = '' } = o;
    const rnd = mulberry32(Math.floor((o.key ?? 1) * 7919 + (x0 + 40) * 131 + (z0 + 40) * 17) + 1);
    const yr = o.open ? y0 + 0.06 : y0 + h - sunk;
    const line: { x: number; z: number; sx: number; sz: number; y: number; side: string }[] = [];
    const run = (xa: number, za: number, xb: number, zb: number, side: string, ax: V, bx: V) => {
      const n = Math.max(1, Math.round(Math.hypot(xb - xa, zb - za) / 2.6));
      for (let i = 0; i < n; i++) {
        const s = i / n;
        line.push({ x: xa + (xb - xa) * s, z: za + (zb - za) * s, sx: i ? bx[0] : ax[0], sz: i ? bx[2] : ax[2], y: y0 + h + (rnd() * 2 - 1) * uneven, side });
      }
    };
    run(x0, z1, x1, z1, 'f', [-1, 0, 1], [0, 0, 1]);
    run(x1, z1, x1, z0, 'r', [1, 0, 1], [1, 0, 0]);
    run(x1, z0, x0, z0, 'b', [1, 0, -1], [0, 0, -1]);
    run(x0, z0, x0, z1, 'l', [-1, 0, -1], [-1, 0, 0]);
    const lx = (s: number) => (s < 0 ? (skip.includes('l') ? 0 : 1) : skip.includes('r') ? 0 : 1);
    const lz = (s: number) => (s < 0 ? (skip.includes('b') ? 0 : 1) : skip.includes('f') ? 0 : 1);
    const p = (i: number, y: number, inn: number): V => {
      const q = line[i % line.length], k = lean * (y - y0);
      return [q.x - q.sx * (k * lx(q.sx) + inn), y, q.z - q.sz * (k * lz(q.sz) + inn)];
    };
    const mid: V = [(x0 + x1) / 2, yr, (z0 + z1) / 2];
    for (let i = 0; i < line.length; i++) {
      const j = i + 1, a = line[i].y, d = line[j % line.length].y;
      if (!skip.includes(line[i].side)) this.quad(p(i, y0, 0), p(j, y0, 0), p(j, d, 0), p(i, a, 0), c);
      this.quad(p(i, a, 0), p(j, d, 0), p(j, d - 0.03, t), p(i, a - 0.03, t), tint(c, 0.035));
      this.quad(p(i, a - 0.03, t), p(j, d - 0.03, t), p(j, yr, t), p(i, yr, t), tint(c, -0.04));
      this.tri(p(i, yr, t), p(j, yr, t), mid, o.roof ?? tint(c, -0.03));
    }
  }

  /** A free-standing wall of mud brick along x or z, thicker at the foot, its top uneven. */
  mudWall(xa: number, za: number, xb: number, zb: number, h: number, t: number, c: number, key = 1, y0 = 0): void {
    const len = Math.hypot(xb - xa, zb - za), n = Math.max(1, Math.round(len / 2.4));
    const rnd = mulberry32(Math.floor(key * 7919 + (xa + 40) * 31 + (za + 40) * 7) + 5);
    const nx = (zb - za) / len, nz = -(xb - xa) / len;
    const ring = (i: number): V[] => {
      const s = i / n, y = y0 + h + (rnd() - 0.5) * 0.2, x = xa + (xb - xa) * s, z = za + (zb - za) * s;
      const q = (o: number, v: number): V => [x + nx * o, v, z + nz * o];
      return [q(t / 2, y0), q(t * 0.38, y - 0.1), q(0, y), q(-t * 0.38, y - 0.1), q(-t / 2, y0)];
    };
    let a = ring(0);
    const end = (r: V[], s: number) => this.face(r, [(s * (xb - xa)) / len, 0, (s * (zb - za)) / len], c);
    end(a, -1);
    for (let i = 1; i <= n; i++) {
      const d = ring(i);
      for (let k = 0; k < 4; k++) this.quad(a[k], d[k], d[k + 1], a[k + 1], k === 0 || k === 3 ? c : tint(c, 0.035));
      a = d;
    }
    end(a, 1);
  }

  /** A thin wall standing on a roof between two houses: its two faces and its top. `axis` is the way it runs. */
  divide(axis: 'x' | 'z', p: number, t: number, y0: number, y1: number, u0: number, u1: number, c: number): void {
    this.pane(axis === 'z' ? '+x' : '+z', p + t / 2, u0, u1, y0, y1, c, 0);
    this.pane(axis === 'z' ? '-x' : '-z', p - t / 2, u0, u1, y0, y1, c, 0);
    if (axis === 'z') this.floor(p - t / 2, p + t / 2, u0, u1, y1, tint(c, 0.04));
    else this.floor(u0, u1, p - t / 2, p + t / 2, y1, tint(c, 0.04));
  }

  /**
   * A barrel vault of mud brick lying on (x0..x1, z0..z1) from height y, rising h, its length along
   * `axis`; the ends are closed. `rings` lines show the leaning courses. 7 facets.
   */
  vault(x0: number, x1: number, z0: number, z1: number, y: number, h: number, axis: 'x' | 'z', c: number, rings = 0, ends = true, segs = 7): void {
    const [w0, w1, l0, l1] = axis === 'z' ? [x0, x1, z0, z1] : [z0, z1, x0, x1];
    const r = (w1 - w0) / 2, m = (w0 + w1) / 2;
    const pt = (i: number, l: number, up = 0): V => {
      const u = -1 + (2 * i) / segs, k = 1 - Math.abs(u) ** 2.4;
      const s = m + u * (r + up), t = y + h * k + up;
      return axis === 'z' ? [s, t, l] : [l, t, s];
    };
    for (let i = 0; i < segs; i++) {
      const u = -1 + (2 * i + 1) / segs;
      const out: V = axis === 'z' ? [u, 0.6, 0] : [0, 0.6, u];
      this.face([pt(i, l0), pt(i + 1, l0), pt(i + 1, l1), pt(i, l1)], out, c);
      for (let k = 1; k <= rings; k++) {
        const l = l0 + ((l1 - l0) * k) / (rings + 1);
        this.face([pt(i, l, 0.015), pt(i + 1, l, 0.015), pt(i + 1, l + 0.07, 0.015), pt(i, l + 0.07, 0.015)], out, tint(c, -0.08));
      }
    }
    if (ends) for (const [l, s] of [[l0, -1], [l1, 1]]) this.face(Array.from({ length: segs + 1 }, (_, i) => pt(i, l)), axis === 'z' ? [0, 0, s] : [s, 0, 0], tint(c, 0.02));
  }

  /** A dome of mud brick over a square w wide: a low eight-sided drum, then the shell. About 100 triangles. */
  dome(x: number, z: number, y: number, w: number, h: number, c: number, o: { drum?: number; segs?: number; tall?: boolean; knob?: number } = {}): void {
    const r = w / 2, dr = o.drum ?? w * 0.12, prof: [number, number][] = dr > 0 ? [[r * 1.02, 0], [r * 1.0, dr], [r * 0.93, dr]] : [[r * 0.93, 0]];
    for (let i = 1; i <= 5; i++) {
      const a = (i / 5) * (Math.PI / 2);
      prof.push([r * 0.93 * Math.cos(a) ** (o.tall ? 0.85 : 1), dr + (h - dr) * Math.sin(a) ** (o.tall ? 1.1 : 1)]);
    }
    prof[prof.length - 1][0] = 0;
    this.turn(prof, o.segs ?? 8, x, y, z, c, undefined, Math.PI / (o.segs ?? 8));
    if (o.knob) this.turn([[0.07, 0], [0.12, 0.14], [0.05, 0.24], [0, 0.5]], 5, x, y + h - 0.02, z, o.knob);
  }

  /** A straight stair rising toward -z in its frame: n steps, solid beneath, all sides closed but the back. */
  steps(x0: number, x1: number, y0: number, y1: number, zFoot: number, zTop: number, n: number, c: number): void {
    const dz = (zTop - zFoot) / n, dy = (y1 - y0) / n, s = zTop < zFoot;
    const side = (x: number, out: V) => {
      for (let i = 0; i < n; i++) this.face([[x, y0, zFoot + dz * i], [x, y0, zFoot + dz * (i + 1)], [x, y0 + dy * (i + 1), zFoot + dz * (i + 1)], [x, y0 + dy * (i + 1), zFoot + dz * i]], out, tint(c, -0.02));
    };
    for (let i = 0; i < n; i++) {
      const [za, zb] = [zFoot + dz * i, zFoot + dz * (i + 1)], y = y0 + dy * (i + 1);
      this.pane(s ? '+z' : '-z', za, x0, x1, y - dy, y, tint(c, -0.04), 0);
      this.floor(x0, x1, Math.min(za, zb), Math.max(za, zb), y, tint(c, 0.02));
    }
    side(x0, [-1, 0, 0]);
    side(x1, [1, 0, 0]);
  }

  /** A flat rectangle on the wall plane at `p`, from u0 to u1 along x (or z), `n` proud of it. */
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

  /**
   * A wall t thick along x with arched openings right through it: `arches` gives the middle of each,
   * w its width, spring the height where the curve starts and rise the height of the curve.
   */
  arcade(x0: number, x1: number, z: number, t: number, y0: number, y1: number, arches: { u: number; w: number; spring: number; rise: number; sill?: number }[], c: number, segs = 6): void {
    const [zf, zb] = [z + t / 2, z - t / 2];
    const both = (u0: number, u1: number, a: number, d: number) => {
      if (u1 - u0 < 0.01 || d - a < 0.01) return;
      this.pane('+z', zf, u0, u1, a, d, c, 0);
      this.pane('-z', zb, u0, u1, a, d, c, 0);
    };
    let u = x0;
    for (const a of arches) {
      const [l, r] = [a.u - a.w / 2, a.u + a.w / 2], sill = a.sill ?? y0;
      both(u, l, y0, y1);
      both(l, r, y0, sill);
      const q = (i: number): [number, number] => { const g = Math.PI * (1 - i / segs); return [a.u + (Math.cos(g) * a.w) / 2, y0 + a.spring + Math.sin(g) * a.rise]; };
      for (let i = 0; i < segs; i++) {
        const [p, s] = [q(i), q(i + 1)];
        this.face([[p[0], p[1], zf], [s[0], s[1], zf], [s[0], y1, zf], [p[0], y1, zf]], [0, 0, 1], c);
        this.face([[p[0], p[1], zb], [s[0], s[1], zb], [s[0], y1, zb], [p[0], y1, zb]], [0, 0, -1], c);
        this.face([[p[0], p[1], zf], [s[0], s[1], zf], [s[0], s[1], zb], [p[0], p[1], zb]], [a.u - (p[0] + s[0]) / 2, -0.4, 0], tint(c, -0.05));
      }
      this.face([[l, sill, zf], [l, y0 + a.spring, zf], [l, y0 + a.spring, zb], [l, sill, zb]], [1, 0, 0], tint(c, -0.04));
      this.face([[r, sill, zf], [r, y0 + a.spring, zf], [r, y0 + a.spring, zb], [r, sill, zb]], [-1, 0, 0], tint(c, -0.04));
      if (sill > y0) this.floor(l, r, zb, zf, sill, tint(c, 0.03));
      u = r;
    }
    both(u, x1, y0, y1);
    this.floor(x0, x1, zb, zf, y1, tint(c, 0.035));
    this.pane('-x', x0, zb, zf, y0, y1, c, 0);
    this.pane('+x', x1, zb, zf, y0, y1, c, 0);
  }

  /** A dark arched opening (or a door leaf) drawn flat on a wall facing +z at plane p. */
  arch(p: number, u: number, w: number, y0: number, spring: number, rise: number, c: number, n = 0.03, segs = 6): void {
    const pts: V[] = [[u - w / 2, y0, p + n], [u + w / 2, y0, p + n]];
    for (let i = 0; i <= segs; i++) { const g = (Math.PI * i) / segs; pts.push([u + (Math.cos(g) * w) / 2, y0 + spring + Math.sin(g) * rise, p + n]); }
    this.face(pts, [0, 0, 1], c);
  }

  /** A thin bar between two points, three-sided and open at the ends: six triangles. */
  rod(p: V, q: V, t: number, c: number, o?: Look): void {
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
      this.quad(A[i], A[j], B[j], B[i], c, o);
    }
  }

  /** A wire that sags between two points. */
  wire(p: V, q: V, sag = 0.4, t = 0.035, c: number = P.black): void {
    const m: V = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 - sag, (p[2] + q[2]) / 2];
    this.rod(p, m, t, c);
    this.rod(m, q, t, c);
  }

  /** A turned shape on (x, y, z): [radius, height] from bottom to top. */
  turn(prof: [number, number][], segs: number, x: number, y: number, z: number, c: number, o?: Look, a0 = 0): void {
    const p = (i: number, j: number): V => {
      const a = (i / segs) * Math.PI * 2 + a0;
      return [x + Math.sin(a) * prof[j][0], y + prof[j][1], z + Math.cos(a) * prof[j][0]];
    };
    for (let j = 0; j + 1 < prof.length; j++)
      for (let i = 0; i < segs; i++) {
        if (prof[j][0] > 0) this.tri(p(i, j), p(i + 1, j), p(i + 1, j + 1), c, o);
        if (prof[j + 1][0] > 0) this.tri(p(i, j), p(i + 1, j + 1), p(i, j + 1), c, o);
      }
  }

  /**
   * A pitched roof, its ridge along x, over the walls x0..x1, z0..z1 whose top is at y, rising h. `hip`
   * draws the ridge in from each end; without it the ends are gables filled in `wall`. `ribs` is the
   * spacing of raised lines down the slope (corrugated sheet).
   */
  roof(x0: number, x1: number, z0: number, z1: number, y: number, h: number, c: number, o: { ov?: number; verge?: number; hip?: number; wall?: number; ribs?: number } = {}): void {
    const ov = o.ov ?? 0.4, t = 0.08, hip = o.hip ?? 0, vg = hip ? ov : (o.verge ?? 0.25);
    const half = (z1 - z0) / 2, zc = (z0 + z1) / 2, ye = y - (ov * h) / half;
    const [a, d, e, g] = [x0 - vg, x1 + vg, z0 - ov, z1 + ov];
    const r0: V = [hip ? x0 + hip : a, y + h, zc], r1: V = [hip ? x1 - hip : d, y + h, zc];
    const up = (v: V): V => [v[0], v[1] + t, v[2]];
    const under = tint(c, -0.1);
    const F0: V = [a, ye, g], F1: V = [d, ye, g], B0: V = [a, ye, e], B1: V = [d, ye, e];
    for (const k of [0, 1]) {
      const [f, s] = k ? [(v: V) => v, -1] : [up, 1], col = k ? under : c;
      this.face([f(F0), f(F1), f(r1), f(r0)], [0, s, 0], col);
      this.face([f(B0), f(B1), f(r1), f(r0)], [0, s, 0], col);
      if (hip) { this.face([f(F1), f(B1), f(r1)], [0, s, 0], col); this.face([f(F0), f(B0), f(r0)], [0, s, 0], col); }
    }
    this.face([F0, F1, up(F1), up(F0)], [0, 0, 1], under);
    this.face([B0, B1, up(B1), up(B0)], [0, 0, -1], under);
    for (const [p, q, r, s] of [[F1, B1, r1, 1], [F0, B0, r0, -1]] as [V, V, V, number][]) {
      if (hip) { this.face([p, q, up(q), up(p)], [s, 0, 0], under); continue; }
      this.face([p, r, up(r), up(p)], [s, 0, 0], under);
      this.face([q, r, up(r), up(q)], [s, 0, 0], under);
      const x = s > 0 ? x1 : x0;
      this.face([[x, y, z1], [x, y, z0], [x, y + h, zc]], [s, 0, 0], o.wall ?? c);
    }
    if (o.ribs) {
      const n = Math.round((d - a) / o.ribs), k = 0.05, l = t + 0.035, rc = tint(c, -0.06);
      for (let i = 0; i <= n; i++) {
        const x = Math.min(d - k, Math.max(a + k, a + ((d - a) * i) / n));
        this.face([[x - k, ye + l, g], [x + k, ye + l, g], [x + k, y + h + l, zc], [x - k, y + h + l, zc]], [0, 1, 0], rc);
        this.face([[x - k, ye + l, e], [x + k, ye + l, e], [x + k, y + h + l, zc], [x - k, y + h + l, zc]], [0, 1, 0], rc);
      }
    }
  }

  /** A slab falling from (z0, y0) to (z1, y1): a lean-to, a veranda roof. Give its underside. */
  slope(x0: number, x1: number, z0: number, y0: number, z1: number, y1: number, c: number, t = 0.08): void {
    const un = tint(c, -0.1), s = Math.sign(z1 - z0);
    this.face([[x0, y1 + t, z1], [x1, y1 + t, z1], [x1, y0 + t, z0], [x0, y0 + t, z0]], [0, 1, 0], c);
    this.face([[x0, y1, z1], [x1, y1, z1], [x1, y0, z0], [x0, y0, z0]], [0, -1, 0], un);
    this.face([[x0, y1, z1], [x1, y1, z1], [x1, y1 + t, z1], [x0, y1 + t, z1]], [0, 0, s], un);
    for (const [x, k] of [[x0, -1], [x1, 1]]) this.face([[x, y1, z1], [x, y0, z0], [x, y0 + t, z0], [x, y1 + t, z1]], [k, 0, 0], un);
  }

  flush(): void {
    for (const { c, o, pos, fate } of this.sets.values()) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.computeVertexNormals();
      // only our own glazing lights up: a tinted plaster can happen to equal one of the kit's paper windows
      const glow = o.glow ?? (c === P.windowDark || c === P.windowLit ? undefined : false);
      const add = () => this.b.add(g, c, { ...o, glow, jitter: false });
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

/** A glazed window on a wall: frame, pane that may light up at night, upright bars. */
export function win(m: Batch, f: Side, p: number, u: number, y: number, w: number, h: number, frame: number, bars = 0): void {
  m.pane(f, p, u - w / 2 - 0.08, u + w / 2 + 0.08, y - 0.08, y + h + 0.08, frame, 0.02);
  m.pane(f, p, u - w / 2, u + w / 2, y, y + h, P.windowDark, 0.035);
  for (let i = 1; i < bars; i++) m.pane(f, p, u - w / 2 + (w * i) / bars - 0.02, u - w / 2 + (w * i) / bars + 0.02, y, y + h, frame, 0.05);
}

/** A small unglazed opening high in a mud wall, under a wooden head. */
export function slit(m: Batch, f: Side, p: number, u: number, y: number, w = 0.42, h = 0.34, frame: number = P.palmLog): void {
  m.pane(f, p, u - w / 2 - 0.09, u + w / 2 + 0.09, y + h, y + h + 0.1, frame, 0.035);
  m.pane(f, p, u - w / 2, u + w / 2, y, y + h, SHADE, 0.03);
  m.pane(f, p, u - 0.025, u + 0.025, y, y + h, frame, 0.04);
}

/** A plank door (or, with SHADE, an open doorway) in a frame that stands a little proud. */
export function door(m: Batch, f: Side, p: number, u: number, y: number, w: number, h: number, c: number, frame: number): void {
  m.pane(f, p, u - w / 2 - 0.13, u + w / 2 + 0.13, y, y + h + 0.13, frame, 0.03);
  m.pane(f, p, u - w / 2, u + w / 2, y, y + h, c, 0.045);
  if (c === SHADE) return;
  m.pane(f, p, u - 0.02, u + 0.02, y, y + h, tint(c, -0.1), 0.058);
  m.pane(f, p, u - w / 2, u + w / 2, y + h * 0.55, y + h * 0.55 + 0.07, tint(c, -0.1), 0.055);
}

/** The ends of palm logs under a roof, in a row along a wall facing +z or -z. */
export function logEnds(m: Batch, f: '+z' | '-z', p: number, u0: number, u1: number, y: number, step = 0.9): void {
  const n = Math.max(2, Math.round((u1 - u0) / step) + 1), r = 0.07, s = f === '+z' ? 1 : -1, k = 0.18;
  for (let i = 0; i < n; i++) {
    const u = u0 + ((u1 - u0) * i) / (n - 1);
    m.pane(f, p + s * k, u - r, u + r, y - r, y + r, tint(P.palmLog, 0.08), 0);
    m.floor(u - r, u + r, Math.min(p, p + s * k), Math.max(p, p + s * k), y + r, P.palmLog);
    m.pane('+x', u + r, Math.min(p, p + s * k), Math.max(p, p + s * k), y - r, y + r, P.palmLog, 0);
    m.pane('-x', u - r, Math.min(p, p + s * k), Math.max(p, p + s * k), y - r, y + r, P.palmLog, 0);
  }
}

/** Uneven patches of older or newer plaster on a wall. Each is [u, y, w, h]. */
export function patches(m: Batch, f: Side, p: number, spots: [number, number, number, number][], c: number): void {
  const s = f[0] === '+' ? 1 : -1, z = f[1] === 'z';
  spots.forEach(([u, y, w, h], k) => {
    const pts = Array.from({ length: 7 }, (_, i): V => {
      const a = (i / 7) * Math.PI * 2 + k, r = 0.8 + 0.2 * Math.sin(i * 2.7 + k * 1.9), v = u + Math.cos(a) * (w / 2) * r;
      return z ? [v, y + h / 2 + Math.sin(a) * (h / 2) * r, p + s * 0.015] : [p + s * 0.015, y + h / 2 + Math.sin(a) * (h / 2) * r, v];
    });
    m.face(pts, z ? [0, 0, s] : [s, 0, 0], c);
  });
}

// ---------------------------------------------------------------- things about the yard and the roof

/** A round pot, dark inside: 36 triangles. */
export function pot(m: Batch, x: number, y: number, z: number, r: number, c: number = P.terracotta): void {
  return m.loose(() => {
    m.turn([[r * 0.5, 0], [r, r], [r * 0.55, r * 2]], 6, x, y, z, c);
    m.turn([[r * 0.55, r * 2], [0, r * 1.8]], 6, x, y, z, SHADE);
  });
}

/** A domed bread oven of clay, its mouth toward local +z, alight if `fire`. */
export function oven(b: Builder, m: Batch, x: number, y: number, z: number, r: number, fire: boolean, rot = 0): void {
  m.at(x, y, z, () => {
    m.turn([[r, 0], [r * 0.95, r * 0.6], [r * 0.6, r * 1.15], [0, r * 1.35]], 7, 0, 0, 0, tint(P.mudBrickEgypt, -0.05));
    m.pane('+z', r * 0.98, -r * 0.34, r * 0.34, 0.06, r * 0.62, SHADE, 0);
    if (!fire) return;
    m.loose(() => m.pane('+z', r * 0.98, -r * 0.2, r * 0.2, 0.08, r * 0.3, P.windowLit, 0.02));
    b.light(m.world(0, 0, r + 0.4), 2, 0xff8a3c);
  }, rot);
}

/** Bundles of stalks for fuel lying on a roof or by a wall, along local x: 8 triangles a bundle. */
export function stalks(m: Batch, x: number, y: number, z: number, len: number, rows: number, c: number, rot = 0): void {
  return m.loose(() => {
    m.at(x, y, z, () => {
      for (let i = 0; i < rows; i++) {
        const zc = (i - (rows - 1) / 2) * 0.3, h = 0.24 + (i % 2) * 0.13, l = len / 2 + ((i * 7) % 5) * 0.09, k = 0.05 * ((i % 3) - 1);
        const [A, B, C, D]: V[] = [[-l, 0, zc - 0.17], [l, 0, zc - 0.17 + k], [l, h, zc + k], [-l, h, zc]];
        const [E, F]: V[] = [[-l, 0, zc + 0.17], [l, 0, zc + 0.17 + k]];
        const q = tint(c, k * 0.7);
        m.face([A, B, C, D], [0, 0.5, -1], q);
        m.face([E, F, C, D], [0, 0.5, 1], q);
        m.face([A, E, D], [-1, 0, 0], tint(q, -0.06));
        m.face([B, F, C], [1, 0, 0], tint(q, -0.06));
      }
    }, rot);
  });
}

/** Dung cakes drying: a field of small flat discs on a roof or a wall top. 5 triangles each. */
export function dung(m: Batch, x0: number, z0: number, nx: number, nz: number, y: number): void {
  return m.loose(() => {
    for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++)
      m.turn([[0.15, 0.05], [0, 0.07]], 5, x0 + i * 0.42 + (k % 2) * 0.1, y, z0 + k * 0.42, 0x5f4d3a);
  });
}

/** A low heap: grain, straw, rubbish, sand. */
export function heap(m: Batch, x: number, y: number, z: number, r: number, h: number, c: number): void {
  return m.loose(() => {
    m.turn([[r, 0], [r * 0.6, h * 0.6], [0, h]], 7, x, y, z, c);
  });
}

/** A crop spread to dry on a mat. */
export function drying(m: Batch, x: number, z: number, y: number, w: number, d: number, crop: number): void {
  return m.loose(() => {
    m.floor(x - w / 2, x + w / 2, z - d / 2, z + d / 2, y + 0.03, P.reedMat);
    m.floor(x - w * 0.4, x + w * 0.4, z - d * 0.36, z + d * 0.36, y + 0.06, crop);
  });
}

/** A mat of reeds on four poles. */
export function shade(m: Batch, x0: number, x1: number, z0: number, z1: number, y: number, h: number, c: number = P.reedMat): void {
  return m.loose(() => {
    for (const x of [x0 + 0.12, x1 - 0.12]) for (const z of [z0 + 0.12, z1 - 0.12]) m.rod([x, y, z], [x, y + h, z], 0.09, P.palmLog);
    m.box(x0, x1, y + h, y + h + 0.07, z0, z1, c, { under: true });
  });
}

/** Cloths on a line between two points; both sides show. */
export function washing(m: Batch, p: V, q: V, n: number, key: number): void {
  return m.loose(() => {
    m.rod(p, q, 0.025, P.iron);
    const cols = [P.white, P.hajjBlue, P.white, 0x5a5f8c, P.reliefRed, P.linenSail, 0x3d3a44, P.doorYellow];
    const l = Math.hypot(q[0] - p[0], q[2] - p[2]);
    for (let i = 0; i < n; i++) {
      const t = (i + 0.6) / (n + 0.2), w = Math.min(0.42, (l / n) * 0.4) / l, h = 0.6 + ((i + key) % 3) * 0.25;
      const A = (s: number, dy: number): V => [p[0] + (q[0] - p[0]) * s, p[1] + (q[1] - p[1]) * s - dy, p[2] + (q[2] - p[2]) * s];
      const c = cols[(key + i * 3) % 8];
      m.quad(A(t - w, h), A(t + w, h), A(t + w, 0), A(t - w, 0), c);
      m.quad(A(t + w, h), A(t - w, h), A(t - w, 0), A(t + w, 0), c);
    }
  });
}

/** A plastic or steel water tank on its stand. */
export function tank(m: Batch, x: number, y: number, z: number, r = 0.5, c: number = P.sintexBlack): void {
  m.box(x - r * 0.9, x + r * 0.9, y, y + 0.4, z - r * 0.9, z + r * 0.9, P.redBrickInfill);
  m.turn([[r, 0], [r, r * 1.6], [r * 0.4, r * 2.0], [0, r * 2.05]], 7, x, y + 0.4, z, c);
}

/** Reinforcing rods left standing out of a column for a floor not yet built: 22 triangles. */
export function rebar(m: Batch, x: number, y: number, z: number, h = 1): void {
  m.box(x - 0.17, x + 0.17, y, y + 0.3, z - 0.17, z + 0.17, P.concreteRaw);
  for (const s of [-1, 1]) m.rod([x + s * 0.1, y + 0.3, z + s * 0.1], [x + s * 0.17, y + 0.3 + h * (1 - (s + 1) * 0.1), z + s * 0.12], 0.045, P.rust);
}

/** A dish aerial on a stub of pipe, tilted to the sky: 18 triangles. It looks toward local +z. */
export function dish(m: Batch, x: number, y: number, z: number, rot = 0, r = 0.42): void {
  m.at(x, y, z, () => {
    m.rod([0, 0, 0], [0, 0.6, 0], 0.06, P.steel);
    const rim = (i: number): V => { const a = (i / 6) * Math.PI * 2; return [Math.cos(a) * r, 0.75 + Math.sin(a) * r * 0.82, 0.12 - Math.sin(a) * r * 0.55]; };
    for (let i = 0; i < 6; i++) {
      m.face([[0, 0.7, 0.0], rim(i), rim(i + 1)], [0, 0.5, 1], P.aluminium);
      m.face([[0, 0.7, 0.0], rim(i), rim(i + 1)], [0, -0.5, -1], P.cladGrey);
    }
  }, rot);
}

/** A tree cheap enough to stand in rows: a trunk and two rough balls of leaves, about 95 triangles. */
export function leafy(m: Batch, x: number, y: number, z: number, h: number, c: number, key: number, spread = 1): void {
  return m.lasting(() => {
    m.turn([[h * 0.045, 0], [h * 0.03, h * 0.5]], 5, x, y, z, P.bark);
    const ball = (cx: number, cy: number, cz: number, r: number, k: number) =>
      m.turn([[0, -r * 0.62], [r * 0.8, -r * 0.4], [r, r * 0.1], [r * 0.66, r * 0.62], [0, r * 0.82]].map(([a, v]) => [a * spread, v]), 7, cx, cy, cz, tint(c, k), undefined, key);
    ball(x, y + h * 0.68, z, h * 0.3, 0);
    ball(x + Math.cos(key * 2) * h * 0.2 * spread, y + h * 0.56, z + Math.sin(key * 2) * h * 0.2 * spread, h * 0.2, -0.03);
  });
}

/** An electric lamp on a bracket: a bulb that shines and its pool of light. */
export function bulb(b: Builder, m: Batch, x: number, y: number, z: number, r = 3.2, c = 0xffe0b0): void {
  m.box(x - 0.08, x + 0.08, y, y + 0.16, z - 0.08, z + 0.08, P.windowLit, { under: true });
  m.box(x - 0.16, x + 0.16, y + 0.16, y + 0.2, z - 0.16, z + 0.16, P.iron, { under: true });
  b.light([x, 0, z], r, c);
}

/** A concrete or timber pole for electric wires. */
export function pole(m: Batch, x: number, z: number, h = 7.5, c: number = P.concreteRaw): void {
  m.box(x - 0.11, x + 0.11, 0, h, z - 0.09, z + 0.09, c);
  for (const y of [h - 0.35, h - 0.9]) m.box(x - 0.6, x + 0.6, y, y + 0.08, z - 0.04, z + 0.04, P.steel, { under: true });
}

/** Paints that owners and governorates choose for plaster. */
export const PAINTS: number[] = [mix(P.distemperPink, P.stuccoIvory, 0.2), mix(P.khedivalOchre, P.stuccoIvory, 0.35), mix(P.hajjBlue, P.stuccoIvory, 0.45), mix(P.reliefGreen, P.stuccoIvory, 0.6), P.stuccoIvory];
