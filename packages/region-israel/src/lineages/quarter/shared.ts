import * as THREE from 'three';
import { P, mulberry32, tint, type Builder } from '@ah/kit';

/*
 * Helpers for Village Quarter and Housing Estate. Every stage is a group of dwellings, so what
 * repeats is drawn into a `Batch`: open-bottomed boxes, flat panes and thin rods, merged into one
 * piece per colour. What a revision adds goes into a batch of its own, built after everything that
 * stays, so that in the town only the alteration moves.
 *
 * Chance comes from `trait`, which depends on the plot's seed and a name and not on the random
 * stream, so a revision cannot disturb what was built before it.
 */

/** The dark of an open doorway or an unglazed window: not a glazing colour, which would light up. */
export const SHADE = 0x3f362d;

export function trait(b: Builder, name: string): number {
  let h = 2166136261 ^ Math.imul(b.seed + 23, 40503);
  for (let i = 0; i < name.length; i++) h = Math.imul(h ^ name.charCodeAt(i), 16777619);
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return mulberry32((h ^ (h >>> 16)) >>> 0)();
}

export type Side = '+z' | '-z' | '+x' | '-x';
export type V = [number, number, number];
interface Look { mat?: 'matte' | 'glass'; glow?: boolean }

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
  at(x: number, y: number, z: number, fn: () => void, rot = 0): void {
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
    const k = f[0] === '+' ? p + n : p - n;
    if (f === '+z') this.face([[u0, y0, k], [u1, y0, k], [u1, y1, k], [u0, y1, k]], c, o);
    if (f === '-z') this.face([[u1, y0, k], [u0, y0, k], [u0, y1, k], [u1, y1, k]], c, o);
    if (f === '+x') this.face([[k, y0, u1], [k, y0, u0], [k, y1, u0], [k, y1, u1]], c, o);
    if (f === '-x') this.face([[k, y0, u0], [k, y0, u1], [k, y1, u1], [k, y1, u0]], c, o);
  }

  /** A balcony on a wall facing +z at plane z: floor, front and two ends. Ten triangles. */
  tray(x0: number, x1: number, y: number, z: number, d: number, h: number, c: number, front = c): void {
    const e = z + d;
    this.floor(x0, x1, z, e, y, tint(c, -0.03));
    this.face([[x0, y - 0.18, z], [x1, y - 0.18, z], [x1, y - 0.18, e], [x0, y - 0.18, e]], tint(c, -0.06));
    this.pane('+z', e, x0, x1, y - 0.18, y + h, front, 0);
    this.pane('-x', x0, z, e, y - 0.18, y + h, c, 0);
    this.pane('+x', x1, z, e, y - 0.18, y + h, c, 0);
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

  /** A wire that sags between two points. */
  wire(p: V, q: V, sag = 0.4): void {
    const m: V = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 - sag, (p[2] + q[2]) / 2];
    this.rod(p, m, 0.035, P.black);
    this.rod(m, q, 0.035, P.black);
  }

  /** A turned shape on (x, y, z): [radius, height] from bottom to top. */
  turn(prof: [number, number][], segs: number, x: number, y: number, z: number, c: number, a0 = 0): void {
    const p = (i: number, j: number): V => {
      const a = (i / segs) * Math.PI * 2 + a0;
      return [x + Math.sin(a) * prof[j][0], y + prof[j][1], z + Math.cos(a) * prof[j][0]];
    };
    for (let j = 0; j + 1 < prof.length; j++) for (let i = 0; i < segs; i++) {
      if (prof[j][0] > 0) this.tri(p(i, j), p(i + 1, j), p(i + 1, j + 1), c);
      if (prof[j + 1][0] > 0) this.tri(p(i, j), p(i + 1, j + 1), p(i, j + 1), c);
    }
  }

  /**
   * A pitched roof, its ridge along x, over the walls x0..x1, z0..z1 whose top is at y, rising h. `hip`
   * draws the ridge in from each end; without it the ends are gables filled in `wall`.
   */
  roof(x0: number, x1: number, z0: number, z1: number, y: number, h: number, c: number, o: { ov?: number; verge?: number; hip?: number; wall?: number } = {}): void {
    const ov = o.ov ?? 0.4, t = 0.1, hip = o.hip ?? 0, vg = hip ? ov : (o.verge ?? 0.25);
    const zc = (z0 + z1) / 2, ye = y - (ov * h) / ((z1 - z0) / 2);
    const [a, d, e, g] = [x0 - vg, x1 + vg, z0 - ov, z1 + ov];
    const up = (v: V): V => [v[0], v[1] + t, v[2]], id = (v: V): V => v;
    const F0: V = [a, ye, g], F1: V = [d, ye, g], B0: V = [a, ye, e], B1: V = [d, ye, e];
    const r0: V = [hip ? x0 + hip : a, y + h, zc], r1: V = [hip ? x1 - hip : d, y + h, zc], under = tint(c, -0.1);
    for (const [f, col] of [[up, c], [id, under]] as const) {
      this.face([f(F0), f(F1), f(r1), f(r0)], col);
      this.face([f(B1), f(B0), f(r0), f(r1)], col);
      if (hip) { this.face([f(F1), f(B1), f(r1)], col); this.face([f(B0), f(F0), f(r0)], col); }
    }
    this.face([F0, F1, up(F1), up(F0)], under);
    this.face([B1, B0, up(B0), up(B1)], under);
    for (const [p, q, r, x] of [[F1, B1, r1, x1], [B0, F0, r0, x0]] as [V, V, V, number][]) {
      if (hip) { this.face([p, q, up(q), up(p)], under); continue; }
      this.face([p, r, up(r), up(p)], under);
      this.face([r, q, up(q), up(r)], under);
      this.face([[x, y, z1], [x, y, z0], [x, y + h, zc]], o.wall ?? c);
    }
  }

  /** A slab falling from (z0, y0) to (z1, y1): a lean-to, a veranda roof. Give its underside. */
  slope(x0: number, x1: number, z0: number, y0: number, z1: number, y1: number, c: number, t = 0.08): void {
    const un = tint(c, -0.1);
    this.face([[x0, y1 + t, z1], [x1, y1 + t, z1], [x1, y0 + t, z0], [x0, y0 + t, z0]], c);
    this.face([[x0, y1, z1], [x1, y1, z1], [x1, y0, z0], [x0, y0, z0]], un);
    this.face([[x0, y1, z1], [x1, y1, z1], [x1, y1 + t, z1], [x0, y1 + t, z1]], un);
    for (const x of [x0, x1]) this.face([[x, y1, z1], [x, y0, z0], [x, y0 + t, z0], [x, y1 + t, z1]], un);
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

/** Draw one batch and add it to the model. */
export function batch(b: Builder, fn: (m: Batch) => void): void {
  const m = new Batch(b);
  fn(m);
  m.flush();
}

/** A window: surround, pane that may light up at night, a middle bar. Six triangles, with shutters ten. */
export function win(m: Batch, f: Side, p: number, u: number, y: number, w: number, h: number, frame: number, shutters?: number): void {
  m.pane(f, p, u - w / 2 - 0.1, u + w / 2 + 0.1, y - 0.1, y + h + 0.1, frame, 0.03);
  m.pane(f, p, u - w / 2, u + w / 2, y, y + h, P.windowDark, 0.05);
  m.pane(f, p, u - 0.03, u + 0.03, y, y + h, frame, 0.065);
  if (shutters !== undefined) for (const s of [-1, 1]) m.pane(f, p, u + s * (w * 0.76 + 0.1) - w * 0.26, u + s * (w * 0.76 + 0.1) + w * 0.26, y - 0.04, y + h + 0.04, shutters, 0.07);
}

/** A plain door leaf in a frame. */
export function door(m: Batch, f: Side, p: number, u: number, y: number, w: number, h: number, c: number, frame: number): void {
  m.pane(f, p, u - w / 2 - 0.12, u + w / 2 + 0.12, y, y + h + 0.12, frame, 0.03);
  m.pane(f, p, u - w / 2, u + w / 2, y, y + h, c, 0.05);
}

/** A flat segmental head over an opening on a wall facing +z. */
export function segHead(m: Batch, p: number, u: number, w: number, y: number, rise: number, c: number, n: number): void {
  const pts: V[] = [];
  for (let i = 0; i <= 4; i++) { const k = -1 + i / 2; pts.push([u + (k * w) / 2, y + rise * (1 - k * k), p + n]); }
  m.face(pts, c);
}

/** A round pot, dark inside: 36 triangles. */
export function pot(m: Batch, x: number, y: number, z: number, r: number, c: number = P.terracotta): void {
  return m.loose(() => {
    m.turn([[r * 0.5, 0], [r, r], [r * 0.55, r * 2]], 6, x, y, z, c);
    m.floor(x - r * 0.3, x + r * 0.3, z - r * 0.3, z + r * 0.3, y + r * 1.95, SHADE);
  });
}

/** A ladder from its foot to its head, `w` wide across x. */
export function ladder(m: Batch, x: number, foot: [number, number], head: [number, number], n = 7, w = 0.45): void {
  return m.loose(() => {
    for (const s of [-1, 1]) m.rod([x + (s * w) / 2, foot[0], foot[1]], [x + (s * w) / 2, head[0], head[1]], 0.09, P.cedarBeam);
    for (let i = 1; i < n; i++) { const k = i / n, y = foot[0] + (head[0] - foot[0]) * k, z = foot[1] + (head[1] - foot[1]) * k; m.rod([x - w / 2, y, z], [x + w / 2, y, z], 0.07, P.cedarBeam); }
  });
}

const CLOTHS = [P.white, 0x6f8fb0, P.cream, 0xb5645a, P.white, 0x5a6d8c, 0xd9b765, 0x7f8f75];
/** Cloths on a line between two points: 6 triangles and 2 a cloth. */
export function washing(m: Batch, p: V, q: V, n: number, key: number, h = 0.7): void {
  return m.loose(() => {
    m.rod(p, q, 0.025, P.iron);
    for (let i = 0; i < n; i++) {
      const a = (i + 0.12) / n, e = (i + 0.85) / n, k = h * (0.7 + ((i + key) % 3) * 0.22);
      const at = (s: number, dy: number): V => [p[0] + (q[0] - p[0]) * s, p[1] + (q[1] - p[1]) * s - dy, p[2] + (q[2] - p[2]) * s];
      m.face([at(a, k), at(e, k), at(e, 0), at(a, 0)], CLOTHS[(key + i * 3) % 8]);
    }
  });
}

/** A solar water heater facing +z, cheap enough for a roof of thirty: panel, prop and white drum, 14 triangles. */
export function heater(m: Batch, x: number, y: number, z: number): void {
  m.face([[x - 0.5, y + 0.2, z + 0.7], [x + 0.5, y + 0.2, z + 0.7], [x + 0.5, y + 1.05, z - 0.3], [x - 0.5, y + 1.05, z - 0.3]], P.solarGlass);
  m.box(x - 0.62, x + 0.62, y + 1.0, y + 1.5, z - 0.75, z - 0.28, 0xe4e3dd, { under: true });
}

/** A dish aerial on a stub of pipe. */
export function dish(m: Batch, x: number, y: number, z: number, r = 0.45): void {
  m.rod([x, y, z], [x, y + 0.7, z], 0.07, P.steel);
  const rim: V[] = Array.from({ length: 6 }, (_, i): V => { const a = (i / 6) * Math.PI * 2; return [x + Math.cos(a) * r, y + 0.85 + Math.sin(a) * r * 0.82, z + 0.15 - Math.sin(a) * r * 0.55]; });
  m.face(rim, 0xd3d5d4);
}

/** A tree cheap enough to stand in rows: 'round', a tall thin 'gum', a 'pepper' that droops, or an open 'pine'. 45 to 95 triangles. */
export function tree(m: Batch, kind: 'round' | 'gum' | 'pepper' | 'pine', x: number, z: number, h: number, key: number, y = 0): void {
  return m.lasting(() => {
    const c = { round: P.citrusLeaf, gum: 0x7d9070, pepper: 0x84a05c, pine: 0x55693f }[kind];
    const ball = (dx: number, cy: number, dz: number, r: number, v: number, k: number) =>
      m.turn([[0, -r * v * 0.8], [r * 0.85, -r * v * 0.45], [r, r * v * 0.15], [r * 0.6, r * v * 0.7], [0, r * v * 0.9]], 7, x + dx, y + cy, z + dz, tint(c, k), key);
    m.turn([[h * 0.04, 0], [h * 0.022, h * 0.62]], 5, x, y, z, kind === 'gum' ? 0xb9ab98 : P.bark);
    const a = key * 2.1, u = Math.cos(a), w = Math.sin(a);
    if (kind === 'round') ball(0, h * 0.64, 0, h * 0.34, 1, 0);
    else if (kind === 'gum') { ball(0, h * 0.78, 0, h * 0.13, 1.7, 0); ball(u * h * 0.1, h * 0.6, w * h * 0.1, h * 0.09, 1.5, -0.03); }
    else if (kind === 'pepper') { ball(0, h * 0.62, 0, h * 0.4, 0.85, 0); ball(u * h * 0.24, h * 0.5, w * h * 0.24, h * 0.24, 1.1, -0.03); }
    else { ball(0, h * 0.82, 0, h * 0.27, 0.6, 0); ball(u * h * 0.14, h * 0.64, w * h * 0.14, h * 0.2, 0.6, -0.03); }
  });
}

/** An electric lamp on a post, its arm toward +z: a light that shines and its pool on the ground. */
export function lampPost(b: Builder, m: Batch, x: number, z: number, h: number, r: number, c = 0xffe0b0): void {
  m.rod([x, 0, z], [x, h, z], 0.16, P.steel);
  m.rod([x, h, z], [x, h + 0.1, z + 0.9], 0.1, P.steel);
  m.box(x - 0.13, x + 0.13, h - 0.02, h + 0.1, z + 0.7, z + 1.1, P.windowLit, { under: true });
  b.light([x, 0, z + 0.9], r, c);
}

/** A small lamp on a wall or a gatepost. */
export function lantern(b: Builder, m: Batch, x: number, y: number, z: number, r: number, c = 0xffb868): void {
  m.box(x - 0.09, x + 0.09, y, y + 0.24, z - 0.09, z + 0.09, P.windowLit, { under: true });
  m.box(x - 0.13, x + 0.13, y + 0.24, y + 0.3, z - 0.13, z + 0.13, P.iron, { under: true });
  b.light([x, 0, z], r, c);
}

/** A parked car for an estate, seen from above and afar: body, cabin, glass and wheels in 44 triangles. Its length runs along x. */
export function parked(m: Batch, x: number, y: number, z: number, c: number, modern = false): void {
  return m.loose(() => {
    const h = modern ? 0.95 : 0.85;
    m.box(x - 2.1, x + 2.1, y + 0.28, y + h, z - 0.82, z + 0.82, c, { under: true });
    const [a, d, t] = [x - 1.35, x + (modern ? 0.9 : 0.75), y + (modern ? 1.5 : 1.42)];
    m.box(a, d, y + h, t, z - 0.7, z + 0.7, c);
    for (const f of ['+z', '-z'] as const) {
      m.pane(f, z + (f === '+z' ? 0.7 : -0.7), a + 0.12, d - 0.12, y + h + 0.04, t - 0.1, 0x27323a, 0.01);
      for (const u of [-1.3, 1.3]) m.pane(f, z + (f === '+z' ? 0.82 : -0.82), x + u - 0.32, x + u + 0.32, y, y + 0.62, 0x232326, 0.01);
    }
    for (const f of ['+x', '-x'] as const) m.pane(f, f === '+x' ? d : a, z - 0.6, z + 0.6, y + h + 0.04, t - 0.1, 0x27323a, 0.01);
  });
}
