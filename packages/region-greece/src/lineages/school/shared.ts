import * as THREE from 'three';
import { P, tint, type Builder } from '@ah/kit';

/*
 * Helpers of the school lineage. A `Batch` collects open-bottomed boxes, flat panes, walls with real
 * openings and thin rods and adds them as one piece per colour. What a revision adds goes into a batch of
 * its own, so that in the town only the alteration moves. Nothing here draws on the builder's random
 * stream, so a revision cannot disturb what stands. (The idea follows the school of the Israel region.)
 */

/** The dark of an open doorway or an unglazed window: not a glazing colour, so it stays dark at night. */
export const SHADE = 0x3f362d;

export type Side = '+z' | '-z' | '+x' | '-x';
export type V = [number, number, number];
/** An opening in a wall: from u0 to u1 along it, from y0 to y1. */
export type Hole = [number, number, number, number];
interface Look { mat?: 'matte' | 'glass'; glow?: boolean }

export class Batch {
  private sets = new Map<string, { c: number; o: Look; pos: number[]; fate: '' | 'loose' | 'lasting' }>();
  private m = new THREE.Matrix4();
  private v = new THREE.Vector3();
  constructor(private b: Builder) {}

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
  at(x: number, y: number, z: number, rot: number, fn: () => void): void {
    const keep = this.m.clone();
    this.m.multiply(new THREE.Matrix4().makeRotationY(rot).setPosition(x, y, z));
    fn();
    this.m = keep;
  }

  tri(p: V, q: V, r: V, c: number, o: Look = {}): void {
    const k = `${c}|${o.mat ?? ''}|${o.glow ?? ''}|${this.fate}`;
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

  /**
   * A wall with real openings, along x (its thickness from p0 to p1 in z) or along z (thickness in x).
   * Holes may share a jamb but not overlap. `cut` lowers the whole wall to that height, for the opened view;
   * `ends: false` leaves off the end faces where the next stretch of wall carries on.
   */
  wall(axis: 'x' | 'z', p0: number, p1: number, u0: number, u1: number, y0: number, y1: number, holes: Hole[], c: number, cut = Infinity, ends = true): void {
    const top = Math.min(y1, cut), X = axis === 'x', [f0, f1]: [Side, Side] = X ? ['-z', '+z'] : ['-x', '+x'];
    // faces only where there is air: no hidden joints inside the wall, which would show as hair lines
    const cell = (a: number, e: number, k: number, l: number) => {
      l = Math.min(l, top);
      if (e - a < 0.005 || l - k < 0.005) return;
      this.pane(f0, p0, a, e, k, l, c, 0); this.pane(f1, p1, a, e, k, l, c, 0);
    };
    const level = (a: number, e: number, y: number, up: boolean) => {
      const q: V[] = X ? [[a, y, p1], [e, y, p1], [e, y, p0], [a, y, p0]] : [[p0, y, e], [p1, y, e], [p1, y, a], [p0, y, a]];
      this.face(up ? q : q.reverse(), c);
    };
    const jamb = (u: number, k: number, l: number, plus: boolean) => {
      l = Math.min(l, top);
      if (l - k > 0.005) this.pane(X ? (plus ? '+x' : '-x') : plus ? '+z' : '-z', u, p0, p1, k, l, c, 0);
    };
    let u = u0;
    for (const [a, e, k, l] of [...holes].sort((g, h) => g[0] - h[0])) {
      cell(u, a, y0, y1); cell(a, e, y0, k); cell(a, e, l, y1);
      jamb(a, k, l, true); jamb(e, k, l, false);
      if (k > y0 && k < top) level(a, e, k, true);
      if (l < top) level(a, e, l, false);
      if (l >= top && k < top) { level(u, a, top, true); } else if (k >= top || l < top) { level(u, e, top, true); }
      u = e;
    }
    cell(u, u1, y0, y1); level(u, u1, top, true);
    if (ends) { jamb(u0, y0, y1, false); jamb(u1, y0, y1, true); }
  }

  /** A sheet of glass standing in an opening, with `nu` upright and `ny` level bars, seen from both sides, or `only` from + (0) or - (1). */
  glaze(axis: 'x' | 'z', p: number, h: Hole, bar: number, nu: number, ny: number, o: { c?: number; only?: 0 | 1 } = {}): void {
    const [a, e, k, l] = h, f: [Side, Side] = axis === 'x' ? ['+z', '-z'] : ['+x', '-x'], t = 0.035;
    for (const [i, s] of f.entries()) {
      if (o.only !== undefined && o.only !== i) continue;
      this.pane(s, p, a, e, k, l, o.c ?? P.windowDark, 0.01);
      for (let i = 0; i <= nu + 1; i++) { const u = a + ((e - a) * i) / (nu + 1); this.pane(s, p, Math.max(a, u - t), Math.min(e, u + t), k, l, bar, 0.03); }
      for (let i = 0; i <= ny + 1; i++) { const y = k + ((l - k) * i) / (ny + 1); this.pane(s, p, a, e, Math.max(k, y - t), Math.min(l, y + t), bar, 0.035); }
    }
  }

  flush(): void {
    // what stands is made in one call, so that the ruin judges a tree's trunk and crown as one thing
    const standing: (() => void)[] = [];
    for (const { c, o, pos, fate } of this.sets.values()) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.computeVertexNormals();
      const add = () => { this.b.add(g, c, { ...o, jitter: false }); };
      if (fate === 'lasting') standing.push(add);
      else if (fate) this.b[fate](add);
      else add();
    }
    if (standing.length) this.b.lasting(() => { for (const f of standing) f(); });
    this.sets.clear();
  }
}

/** Draw one batch and add it to the model. */
export function batch(b: Builder, fn: (m: Batch) => void): void {
  const m = new Batch(b);
  fn(m);
  m.flush();
}

/** A door in a frame: one leaf, or two with `wide`. */
export function door(m: Batch, f: Side, p: number, u: number, y: number, w: number, h: number, c: number, frame: number): void {
  m.pane(f, p, u - w / 2 - 0.12, u + w / 2 + 0.12, y, y + h + 0.12, frame, 0.03);
  m.pane(f, p, u - w / 2, u + w / 2, y, y + h, c, 0.05);
  if (w > 1.2) m.pane(f, p, u - 0.025, u + 0.025, y, y + h, tint(c, -0.15), 0.06);
}

/** A tree: 'pine' (Aleppo pine: open, flat-topped), 'olive', 'mulberry' or 'cypress'. 60 to 130 triangles. */
export function tree(m: Batch, kind: 'pine' | 'olive' | 'mulberry' | 'cypress', x: number, z: number, h: number, key: number): void {
  return m.lasting(() => {
    const c = { pine: 0x5f7646, olive: P.oliveLeaf, mulberry: P.mulberry, cypress: P.cypress }[kind];
    if (kind === 'cypress') { m.turn([[0.09, 0], [0.09, 0.5]], 5, x, 0, z, P.bark); m.turn([[0, 0.4], [h * 0.1, h * 0.14], [h * 0.095, h * 0.5], [h * 0.05, h * 0.82], [0, h]], 7, x, 0, z, c, key); return; }
    const ball = (dx: number, cy: number, dz: number, r: number, v: number, k: number) =>
      m.turn([[0, -r * v * 0.8], [r * 0.85, -r * v * 0.45], [r, r * v * 0.15], [r * 0.6, r * v * 0.7], [0, r * v * 0.9]], 7, x + dx, cy, z + dz, tint(c, k), key);
    const a = key * 2.1, u = Math.cos(a), w = Math.sin(a);
    m.turn([[h * 0.045, 0], [h * 0.026, h * 0.62]], 5, x, 0, z, P.bark);
    if (kind === 'pine') { ball(0, h * 0.83, 0, h * 0.27, 0.6, 0); ball(u * h * 0.14, h * 0.65, w * h * 0.14, h * 0.2, 0.6, -0.03); ball(-u * h * 0.13, h * 0.7, -w * h * 0.13, h * 0.17, 0.6, 0.03); }
    else if (kind === 'mulberry') { ball(0, h * 0.68, 0, h * 0.36, 0.8, 0); ball(u * h * 0.22, h * 0.56, w * h * 0.22, h * 0.22, 0.9, -0.03); }
    else { ball(0, h * 0.66, 0, h * 0.32, 0.8, 0); ball(u * h * 0.2, h * 0.55, w * h * 0.2, h * 0.2, 0.8, 0.03); }
  });
}

/** A two-seat school desk and its bench in one piece, the pupils looking to -Z; `plain` is a cheaper one. */
export function desk(m: Batch, x: number, z: number, y: number, w: number, c: number, plain = false): void {
  return m.loose(() => {
    if (plain) { // one middle support, no undersides
      m.box(x - w / 2, x + w / 2, y + 0.62, y + 0.7, z - 0.4, z - 0.02, c); m.box(x - w / 2, x + w / 2, y + 0.36, y + 0.42, z + 0.12, z + 0.4, c);
      m.box(x - w * 0.36, x + w * 0.36, y, y + 0.62, z - 0.24, z - 0.2, tint(c, -0.08), { top: false });
      return;
    }
    m.box(x - w / 2, x + w / 2, y + 0.62, y + 0.7, z - 0.4, z - 0.02, c, { under: true });
    m.box(x - w / 2, x + w / 2, y + 0.36, y + 0.42, z + 0.12, z + 0.4, c, { under: true });
    for (const s of [-1, 1]) m.box(x + s * (w / 2 - 0.05) - 0.03, x + s * (w / 2 - 0.05) + 0.03, y, y + 0.62, z - 0.34, z + 0.34, tint(c, -0.08), { top: false });
  });
}

/** A teacher's table facing +Z, on a low platform if `step` is given. */
export function teacher(m: Batch, x: number, z: number, y: number, c: number, step = 0): void {
  return m.loose(() => {
    if (step) m.box(x - 1.3, x + 1.3, y, y + step, z - 0.7, z + 0.7, tint(c, -0.05));
    m.box(x - 0.65, x + 0.65, y + step + 0.7, y + step + 0.77, z - 0.1, z + 0.5, c, { under: true });
    m.box(x - 0.6, x + 0.6, y + step, y + step + 0.7, z + 0.4, z + 0.45, tint(c, -0.06));
    m.box(x - 0.22, x + 0.22, y + step, y + step + 0.45, z - 0.55, z - 0.2, c);
  });
}

/** A flagpole with a plain cloth. */
export function flag(m: Batch, x: number, z: number, h: number, c: number, y = 0): void {
  return m.loose(() => {
    m.box(x - 0.25, x + 0.25, y, y + 0.25, z - 0.25, z + 0.25, P.concrete);
    m.rod([x, y, z], [x, y + h, z], 0.1, P.white);
    const q = (u: number, k: number): V => [x + 0.05 + u, y + h - 0.15 - k, z + Math.sin(u * 3.2) * 0.12];
    for (let i = 0; i < 3; i++) { m.face([q(i * 0.6, 1.1), q(i * 0.6 + 0.6, 1.1), q(i * 0.6 + 0.6, 0), q(i * 0.6, 0)], c); m.face([q(i * 0.6, 0), q(i * 0.6 + 0.6, 0), q(i * 0.6 + 0.6, 1.1), q(i * 0.6, 1.1)], c); }
  });
}

/** A bench along x: a plank on two legs, with a table before it if `desk`. */
export function bench(m: Batch, x: number, z: number, len: number, c: number, y = 0): void {
  return m.loose(() => {
    m.box(x - len / 2, x + len / 2, y + 0.4, y + 0.47, z - 0.17, z + 0.17, c, { under: true });
    for (const s of [-1, 1]) m.box(x + s * (len / 2 - 0.2) - 0.05, x + s * (len / 2 - 0.2) + 0.05, y, y + 0.4, z - 0.14, z + 0.14, c, { top: false });
  });
}

/** A lamp that shines and its pool on the ground. */
export function lantern(b: Builder, m: Batch, x: number, y: number, z: number, r: number, c = 0xffb868, ground = 0): void {
  m.box(x - 0.1, x + 0.1, y, y + 0.24, z - 0.1, z + 0.1, P.windowLit, { under: true });
  m.box(x - 0.14, x + 0.14, y + 0.24, y + 0.3, z - 0.14, z + 0.14, P.iron, { under: true });
  b.light([x, ground, z], r, c);
}

/** Iron rails along x or z between two points on the ground, every bar drawn as a flat strip. */
export function rails(m: Batch, p: V, q: V, h: number, step: number, c: number): void {
  const L = Math.hypot(q[0] - p[0], q[2] - p[2]), n = Math.max(1, Math.round(L / step)), dx = (q[0] - p[0]) / L, dz = (q[2] - p[2]) / L;
  const at = (s: number, y: number): V => [p[0] + dx * s, p[1] + y, p[2] + dz * s];
  const two = (o: V[]) => { m.face(o, c); m.face([...o].reverse(), c); };
  for (const y of [0.12, h - 0.06]) two([at(0, y), at(L, y), at(L, y + 0.06), at(0, y + 0.06)]);
  for (let i = 0; i <= n; i++) { const s = (L * i) / n; two([at(s - 0.025, 0), at(s + 0.025, 0), at(s + 0.025, h), at(s - 0.025, h)]); }
}
