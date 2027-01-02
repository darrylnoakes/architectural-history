import * as THREE from 'three';
import { P, mulberry32, tint, type Builder } from '@ah/kit';

/*
 * Helpers for Workers’ and Refugees’ Housing. The plot is 24 x 18 (x from -12 to 12, z from -9 to 9), the
 * street along the front (+Z). Every stage is a group of dwellings that stands on many plots, so what
 * repeats is drawn into a `Batch`: open-bottomed boxes, flat panes and thin rods, merged into one piece per
 * colour. (The class follows the one in region-israel/quarter, with mirroring, tiles and stones added.)
 *
 * What a revision adds goes into a batch of its own, built after everything that stays, so that in the town
 * only the alteration moves. Chance comes from `trait`, which depends on the plot's seed and a name and not
 * on the random stream, so a revision cannot disturb what was built before it.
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

/** One of a list, by the plot's seed; the main plot always has the first. */
export function oneOf<T>(b: Builder, name: string, items: readonly T[]): T {
  return b.variant === 0 ? items[0] : items[Math.min(items.length - 1, Math.floor(trait(b, name) * items.length))];
}

/** True on a share `p` of the plots; the main plot has what `hero` says. */
export function maybe(b: Builder, name: string, p: number, hero = true): boolean {
  return b.variant === 0 ? hero : trait(b, name) < p;
}

/** Which way round the plan lies: 1, or -1 for a plot built as its mirror image. */
export function hand(b: Builder): 1 | -1 {
  return maybe(b, 'hand', 0.5) ? 1 : -1;
}

export type Side = '+z' | '-z' | '+x' | '-x';
export type V = [number, number, number];
interface Look { mat?: 'matte' | 'glass'; glow?: boolean }

export class Batch {
  private sets = new Map<string, { c: number; o: Look; pos: number[]; fate: '' | 'loose' | 'lasting' }>();
  private m = new THREE.Matrix4();
  private v = new THREE.Vector3();
  /** With `h` -1 everything is drawn as its mirror image in x. */
  constructor(private b: Builder, readonly h: 1 | -1 = 1) {}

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
  at(x: number, y: number, z: number, fn: () => void, rot = 0): void {
    const keep = this.m.clone();
    this.m.multiply(new THREE.Matrix4().makeRotationY(rot).setPosition(x, y, z));
    fn();
    this.m = keep;
  }

  tri(p: V, q: V, r: V, c: number, o: Look = {}): void {
    const k = `${c}|${o.mat ?? ''}|${o.glow ?? ''}|${this.fate}`;
    let s = this.sets.get(k);
    if (!s) this.sets.set(k, (s = { c, o, pos: [], fate: this.fate }));
    for (const e of this.h > 0 ? [p, q, r] : [p, r, q]) {
      this.v.set(e[0], e[1], e[2]).applyMatrix4(this.m);
      s.pos.push(this.v.x * this.h, this.v.y, this.v.z);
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

  /** Rows of cover tiles on a slope from the eave (z0, y0) up to (z1, y1): `n` raised strips of three triangles. */
  covers(x0: number, x1: number, z0: number, y0: number, z1: number, y1: number, n: number, c: number, w = 0.09): void {
    const s = z0 > z1 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const x = x0 + w + ((x1 - x0 - 2 * w) * i) / (n - 1), a = x - w * s, e = x + w * s;
      this.face([[a, y0 + 0.01, z0], [x, y0 + 0.1, z0], [x, y1 + 0.1, z1], [a, y1 + 0.01, z1]], c);
      this.face([[x, y0 + 0.1, z0], [e, y0 + 0.01, z0], [e, y1 + 0.01, z1], [x, y1 + 0.1, z1]], tint(c, 0.03));
    }
  }

  /** A gabled tile roof, ridge along x: `roof` with cover tiles on both slopes and a ridge. */
  tiles(x0: number, x1: number, z0: number, z1: number, y: number, h: number, c: number, o: { ov?: number; v0?: number; v1?: number; wall?: number; n?: number } = {}): void {
    const ov = o.ov ?? 0.35, a = x0 - (o.v0 ?? 0.15), d = x1 + (o.v1 ?? 0.15), zc = (z0 + z1) / 2, k = h / ((z1 - z0) / 2), ye = y - ov * k, t = 0.1, un = tint(c, -0.12);
    for (const s of [1, -1]) {
      const e = s > 0 ? z1 + ov : z0 - ov;
      const q = (u: number, up: boolean): V[] => { const r: V[] = [[a, ye + u, e], [d, ye + u, e], [d, y + h + u, zc], [a, y + h + u, zc]]; return up === s > 0 ? r : r.reverse(); };
      this.face(q(t, true), tint(c, -0.03));
      this.face(q(0, false), un);
      const f: V[] = [[a, ye, e], [d, ye, e], [d, ye + t, e], [a, ye + t, e]];
      this.face(s > 0 ? f : f.reverse(), un);
      this.covers(a, d, e, ye + t, zc, y + h + t, o.n ?? Math.max(4, Math.round((d - a) / 0.8)), tint(c, 0.02));
      for (const x of [a, d]) { const g: V[] = [[x, ye, e], [x, y + h, zc], [x, y + h + t, zc], [x, ye + t, e]]; this.face((x === d) === s > 0 ? g : g.reverse(), un); }
    }
    this.rod([a, y + h + t + 0.03, zc], [d, y + h + t + 0.03, zc], 0.22, tint(c, 0.05));
    if (o.wall !== undefined) for (const x of [x0, x1]) this.face(x === x1 ? [[x, y, z1], [x, y, z0], [x, y + h, zc]] : [[x, y, z0], [x, y, z1], [x, y + h, zc]], o.wall);
  }

  /** A one-slope tile roof from its eave (z0, y0) up to (z1, y1): slab, edges and cover tiles. */
  lean(x0: number, x1: number, z0: number, y0: number, z1: number, y1: number, c: number, n = 5): void {
    this.slope(x0, x1, z1, y1, z0, y0, tint(c, -0.03));
    this.covers(x0, x1, z0, y0 + 0.08, z1, y1 + 0.08, n, tint(c, 0.02));
  }

  /** A wall along z whose top slopes from height h0 at z0 to h1 at z1 (z1 > z0). */
  flank(x0: number, x1: number, y: number, z0: number, h0: number, z1: number, h1: number, c: number): void {
    this.face([[x1, y, z1], [x1, y, z0], [x1, h0, z0], [x1, h1, z1]], c);
    this.face([[x0, y, z0], [x0, y, z1], [x0, h1, z1], [x0, h0, z0]], c);
    this.face([[x0, h1, z1], [x1, h1, z1], [x1, h0, z0], [x0, h0, z0]], tint(c, 0.03));
    this.face([[x0, y, z1], [x1, y, z1], [x1, h1, z1], [x0, h1, z1]], c);
    this.face([[x1, y, z0], [x0, y, z0], [x0, h0, z0], [x1, h0, z0]], c);
  }

  /** Four walls `t` thick round x0..x1, z0..z1, hollow, so that a roof lifted off shows the room. `skip` leaves sides out. */
  walls(x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, t: number, c: number, skip = ''): void {
    if (!skip.includes('f')) this.box(x0, x1, y0, y1, z1 - t, z1, c);
    if (!skip.includes('b')) this.box(x0, x1, y0, y1, z0, z0 + t, c);
    if (!skip.includes('l')) this.box(x0, x0 + t, y0, y1, z0 + t, z1 - t, c);
    if (!skip.includes('r')) this.box(x1 - t, x1, y0, y1, z0 + t, z1 - t, c);
  }

  /** Field stones showing in a wall: about `share` of the face, two triangles a stone, by a fixed `key`. */
  stones(f: Side, p: number, u0: number, u1: number, y0: number, y1: number, c: number, key: number, o: { w?: number; h?: number; share?: number; n?: number } = {}): void {
    const { w = 0.7, h = 0.36, share = 0.4, n = 0.025 } = o, rnd = mulberry32(key * 7919 + 11), rows = Math.max(1, Math.round((y1 - y0) / h)), rh = (y1 - y0) / rows;
    for (let j = 0; j < rows; j++) for (let u = u0 + rnd() * w * 0.5; u < u1 - w * 0.4; ) {
      const e = Math.min(u1 - 0.02, u + w * (0.6 + rnd() * 0.8)), r = rnd(), k = Math.floor(rnd() * 3);
      if (r < share) this.pane(f, p, u + 0.025, e - 0.025, y0 + j * rh + 0.03, y0 + (j + 1) * rh - 0.03, tint(c, [0.035, -0.035, 0.005][k]), n);
      u = e;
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
export function batch(b: Builder, fn: (m: Batch) => void, h: 1 | -1 = 1): void {
  const m = new Batch(b, h);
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

/** A clay jar on the ground, for a store or a yard: 32 triangles. */
export function jar(m: Batch, x: number, y: number, z: number, h: number, c: number = P.terracotta): void {
  return m.loose(() => {
    const r = h * 0.36;
    m.turn([[r * 0.45, 0], [r, h * 0.55], [r * 0.55, h * 0.92], [r * 0.62, h]], 5, x, y, z, c);
    m.floor(x - r * 0.4, x + r * 0.4, z - r * 0.4, z + r * 0.4, y + h * 0.97, SHADE);
  });
}

/** A bed or a sleeping mat: boards, a blanket and a pillow at the end toward -z. */
export function bed(m: Batch, x: number, y: number, z: number, w: number, l: number, h: number, c: number): void {
  return m.loose(() => {
    m.box(x - w / 2, x + w / 2, y, y + h, z - l / 2, z + l / 2, P.cedarBeam, { top: false });
    m.box(x - w / 2 + 0.03, x + w / 2 - 0.03, y + h, y + h + 0.12, z - l / 2 + 0.05, z + l / 2 - 0.05, c);
    m.box(x - w * 0.36, x + w * 0.36, y + h + 0.12, y + h + 0.24, z - l / 2 + 0.1, z - l / 2 + 0.5, P.cream);
  });
}

/** A table: top and four legs as one skirt of shade below. */
export function table(m: Batch, x: number, y: number, z: number, w: number, d: number, c: number = P.cedarBeam, h = 0.74): void {
  return m.loose(() => {
    m.box(x - w / 2, x + w / 2, y + h - 0.07, y + h, z - d / 2, z + d / 2, c, { under: true });
    for (const s of [-1, 1]) for (const t of [-1, 1]) m.rod([x + s * (w / 2 - 0.07), y, z + t * (d / 2 - 0.07)], [x + s * (w / 2 - 0.07), y + h - 0.07, z + t * (d / 2 - 0.07)], 0.09, c);
  });
}

/** A hearth in the open: a ring of stones, ash, a pot on it and a low fire. */
export function hearth(b: Builder, m: Batch, x: number, y: number, z: number, lit = true): void {
  m.turn([[0.42, 0], [0.38, 0.2], [0.24, 0.2], [0.2, 0.06]], 7, x, y, z, P.rubble);
  m.floor(x - 0.2, x + 0.2, z - 0.2, z + 0.2, y + 0.08, 0x5a524a);
  m.loose(() => { m.turn([[0.12, 0.2], [0.2, 0.36], [0.13, 0.5]], 6, x, y, z, 0x5b4437); });
  if (lit) m.loose(() => { m.pane('+z', z, x - 0.16, x + 0.16, y + 0.09, y + 0.2, 0xe07a35, 0.05, { glow: true }); b.light([x * m.h, y, z], 3.2, 0xffa050); });
}

/** A small tree or a shrub, cheap enough to stand on every plot: 'round' (fig, mulberry, bitter orange), 'olive' or 'bush'. */
export function tree(m: Batch, kind: 'round' | 'olive' | 'bush', x: number, y: number, z: number, h: number, key: number, c?: number): void {
  return m.lasting(() => {
    const col = c ?? { round: P.citrusLeaf, olive: P.oliveLeaf, bush: P.bathaScrub }[kind];
    const ball = (dx: number, cy: number, dz: number, r: number, v: number, k: number) =>
      m.turn([[0, -r * v * 0.8], [r * 0.85, -r * v * 0.45], [r, r * v * 0.15], [r * 0.6, r * v * 0.7], [0, r * v * 0.9]], 6, x + dx, y + cy, z + dz, tint(col, k), key);
    const a = key * 2.1, u = Math.cos(a), w = Math.sin(a);
    if (kind === 'bush') { ball(0, h * 0.5, 0, h * 0.6, 0.85, 0); return; }
    m.turn([[h * 0.045, 0], [h * 0.028, h * 0.6]], 5, x, y, z, P.bark);
    ball(0, h * 0.68, 0, h * 0.33, 0.95, 0);
    ball(u * h * 0.18, h * 0.56, w * h * 0.18, h * 0.22, 0.95, -0.03);
  });
}

/** Tins or pots of basil in a row along x: a tin and a green ball, 20 triangles each. */
export function basil(m: Batch, x0: number, x1: number, y: number, z: number, n: number, key: number): void {
  return m.loose(() => {
    for (let i = 0; i < n; i++) {
      const x = n === 1 ? x0 : x0 + ((x1 - x0) * i) / (n - 1), c = [0xc9b34a, 0x5f86a3, 0xb5574a, P.white][(i + key) % 4];
      m.box(x - 0.12, x + 0.12, y, y + 0.26, z - 0.12, z + 0.12, c, { top: false });
      m.turn([[0.14, 0.24], [0.2, 0.4], [0, 0.58]], 4, x, y, z, 0x5f8a45, i);
    }
  });
}
