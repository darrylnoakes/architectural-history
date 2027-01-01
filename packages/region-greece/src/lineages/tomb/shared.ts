import * as THREE from 'three';
import { P, mix, tint, type Builder } from '@ah/kit';

/*
 * Local helpers for the Tomb and Cemetery lineage (the ones for rock-cut tombs follow the Israel region's).
 *
 * A rock-cut tomb is a low rise of rock (`mound`) over rooms dug out below it. The ground can only slope, so
 * everything is dug 2 m wider than it is (`dug`), and either the rise or a skin of bare rock (`apron`) covers
 * those 2 m. In the cutaway the rise is sliced off level at `yc` and the rooms are open from above.
 */

export type V = [number, number, number];
export type V2 = [number, number];
/** x, y, z of the centre of the base, then w, h, d. */
export type Bx = [number, number, number, number, number, number];
/** x0, x1, z0, z1. */
export type Rect = [number, number, number, number];

const TAU = Math.PI * 2;

/** The soft rock of the hillsides, cut and weathered, and the face where it is sliced away. */
export const ROCK = mix(P.porosStone, P.fieldStone, 0.45), CUT = tint(P.porosStone, 0.05), SLICE = mix(ROCK, CUT, 0.5);
/** Trodden earth. */
export const EARTH = mix(P.rendzinaSoil, P.terraRossa, 0.22);

/** A fixed ragged number between 0 and 1. */
export const hash = (i: number, j = 0): number => {
  const v = Math.sin(i * 127.1 + j * 311.7 + 4.7) * 43758.5453;
  return v - Math.floor(v);
};

/** A bag of triangles that becomes one piece of the model. */
export class Bag {
  p: number[] = [];
  tri(a: V, b: V, c: V): void { this.p.push(...a, ...b, ...c); }
  quad(a: V, b: V, c: V, d: V): void { this.tri(a, b, c); this.tri(a, c, d); }
  /** A box without its underside, turned by `r` about its own middle. */
  box([x, y, z, w, h, d]: Bx, r = 0): void {
    const c = Math.cos(r), s = Math.sin(r), y1 = y + h;
    const f = (u: number, k: number, v: number): V => [x + c * u + s * v, k, z - s * u + c * v];
    const X = w / 2, Z = d / 2;
    this.quad(f(-X, y1, Z), f(X, y1, Z), f(X, y1, -Z), f(-X, y1, -Z));
    this.quad(f(-X, y, Z), f(X, y, Z), f(X, y1, Z), f(-X, y1, Z));
    this.quad(f(X, y, -Z), f(-X, y, -Z), f(-X, y1, -Z), f(X, y1, -Z));
    this.quad(f(X, y, Z), f(X, y, -Z), f(X, y1, -Z), f(X, y1, Z));
    this.quad(f(-X, y, -Z), f(-X, y, Z), f(-X, y1, Z), f(-X, y1, -Z));
  }
  /** A profile of [radius, height] turned about an upright axis at `at`. */
  turn(pr: V2[], segs: number, at: V): void {
    const q = (r: number, y: number, k: number): V => [at[0] + Math.sin((k / segs) * TAU) * r, at[1] + y, at[2] + Math.cos((k / segs) * TAU) * r];
    for (let i = 0; i + 1 < pr.length; i++) for (let k = 0; k < segs; k++) {
      const [r0, h0] = pr[i], [r1, h1] = pr[i + 1];
      if (r1 < 1e-3) this.tri(q(r0, h0, k), q(r0, h0, k + 1), q(0, h1, 0));
      else if (r0 < 1e-3) this.tri(q(0, h0, 0), q(r1, h1, k + 1), q(r1, h1, k));
      else this.quad(q(r0, h0, k), q(r0, h0, k + 1), q(r1, h1, k + 1), q(r1, h1, k));
    }
  }
  /** An upright ring facing +Z: a wreath. */
  ring(x: number, y: number, z: number, r: number, t: number): THREE.BufferGeometry {
    const n = 12, f = (k: number, q: number, w: number): V => { const a = (k / n) * TAU; return [x + Math.sin(a) * q, y + r + Math.cos(a) * q, z + w]; };
    for (let k = 0; k < n; k++) for (const [q0, w0, q1, w1] of [[r + t * 0.5, 0, r, t * 0.7], [r, t * 0.7, r - t * 0.7, 0]]) this.quad(f(k, q0, w0), f(k + 1, q0, w0), f(k + 1, q1, w1), f(k, q1, w1));
    return this.geometry();
  }
  /** A flat shape at height y with holes in it. */
  sheet(line: V2[], y: number, holes: V2[][] = []): void {
    const v = (l: V2[]) => l.map(([a, c]) => new THREE.Vector2(a, c)), all = [line, ...holes].flat();
    for (const [i, j, k] of THREE.ShapeUtils.triangulateShape(v(line), holes.map(v))) this.tri([all[i][0], y, all[i][1]], [all[j][0], y, all[j][1]], [all[k][0], y, all[k][1]]);
  }
  /** Upright walls round an outline from y0 to y1, leaving out the edges in `skip`. */
  walls(line: V2[], y0: number, y1: number, skip: number[] = []): void {
    line.forEach(([x, z], i) => {
      if (skip.includes(i)) return;
      const [X, Z] = line[(i + 1) % line.length];
      this.quad([x, y0, z], [X, y0, Z], [X, y1, Z], [x, y1, z]);
    });
  }
  geometry(): THREE.BufferGeometry {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.computeVertexNormals();
    return g;
  }
  put(b: Builder, color: number, o?: { mat?: 'matte' | 'glass'; jitter?: boolean; glow?: boolean }): void {
    if (!this.p.length) return;
    b.add(this.geometry(), color, o);
  }
}

/** Many boxes of one colour in one piece. */
export function boxes(b: Builder, list: readonly Bx[], color: number, o?: { jitter?: boolean; glow?: boolean }): void {
  const B = new Bag();
  for (const x of list) B.box(x);
  B.put(b, color, o);
}

export const rectLine = ([x0, x1, z0, z1]: Rect): V2[] => [[x0, z1], [x1, z1], [x1, z0], [x0, z0]];
export const ovalLine = (x: number, z: number, rx: number, rz: number, n: number, rough = 0): V2[] =>
  Array.from({ length: n }, (_, i) => { const a = (i / n) * TAU, k = 1 + rough * (hash(i, x) - 0.5); return [x + Math.sin(a) * rx * k, z + Math.cos(a) * rz * k]; });

// ------------------------------------------------------------------ rock

export interface MoundOpts {
  /** Half its width at the front, the line of its front, and how far back it reaches. */
  hw: number;
  zf: number;
  zb: number;
  /** The level at which it is sliced in the cutaway, and its height when whole. */
  yc: number;
  H: number;
  /** x of points the front line must have (the jambs of a mouth, the corners of a court). */
  must?: V2;
  /** Leave the front open between those two up to `yc`. */
  mouth?: boolean;
  color?: number;
  turf?: number;
  seed?: number;
}

/**
 * A low rise of rock with an upright scarp in front. Returns its outline at the level `yc`, front from
 * left to right and then round the back; `cut` leaves off all that is above.
 */
export function mound(b: Builder, o: MoundOpts, cut: boolean): V2[] {
  const { hw, zf, zb, yc, H } = o, sd = o.seed ?? 1, rock = o.color ?? ROCK, turf = o.turf ?? mix(P.bathaScrub, P.rendzinaSoil, 0.45);
  const m = o.must ?? [-1, 1], fr = [-hw, (-hw * 2 + m[0]) / 3, (-hw + m[0] * 2) / 3, m[0], m[1], (m[1] * 2 + hw) / 3, (m[1] + hw * 2) / 3, hw];
  const flat = (x: number) => x >= m[0] - 0.01 && x <= m[1] + 0.01;
  const back = 11, D = zf - zb, cz = zf - D * 0.45;
  const P0: V2[] = [], P1: V2[] = [], P2: V2[] = [], P3: V2[] = [], h2: number[] = [], h3: number[] = [];
  const add = (x: number, z: number, front: boolean, i: number) => {
    const f = front && flat(x), n = hash(i, sd);
    const pull = (k: number, kz: number): V2 => [x * (1 - k), z + (cz - z) * kz];
    P0.push([x, z + (front && !f ? n * 0.5 : 0)]);
    const s = (yc + 0.12) / (H + 0.12);
    P1.push(front ? [x * (1 - 0.04 * s), z - (f ? 0 : n * 0.25)] : pull(0.2 * s, 0.22 * s));
    P2.push(front ? [x * 0.95, z - 0.12 - n * 0.35] : pull(0.24 + 0.05 * n, 0.27));
    P3.push(pull(0.42, 0.5));
    h2.push((H - yc) * (front ? 0.74 + 0.2 * n : 0.62 + 0.2 * n) + yc);
    h3.push(H * (0.95 + 0.12 * hash(i, sd + 3)));
  };
  fr.forEach((x, i) => { const k = Math.max(0, (Math.abs(x) - Math.max(m[1], -m[0])) / (hw - Math.max(m[1], -m[0]))); add(x, zf - 1.5 * k * k, true, i); });
  for (let i = 1; i < back; i++) {
    const a = (i / back) * Math.PI, e = (v: number) => Math.sign(v) * Math.pow(Math.abs(v), 0.62), k = 0.95 + 0.07 * hash(i, sd + 9);
    add(hw * e(Math.cos(a)) * k, zf - D * e(Math.sin(a)) * k, false, i + 20);
  }
  const n = P0.length, R = new Bag(), R2 = new Bag(), T = new Bag();
  const at = (p: V2, y: number): V => [p[0], y, p[1]];
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n, open = o.mouth && i === 3, side = i % 3 === 1 ? R2 : R;
    if (!open) side.quad(at(P0[i], -0.12), at(P0[j], -0.12), at(P1[j], yc), at(P1[i], yc));
    if (cut) continue;
    side.quad(at(P1[i], yc), at(P1[j], yc), at(P2[j], h2[j]), at(P2[i], h2[i]));
    T.quad(at(P2[i], h2[i]), at(P2[j], h2[j]), at(P3[j], h3[j]), at(P3[i], h3[i]));
    T.tri(at(P3[i], h3[i]), at(P3[j], h3[j]), [0, H * 1.06, cz]);
  }
  b.solid(() => {
    R.put(b, rock, { jitter: false });
    R2.put(b, tint(rock, -0.03), { jitter: false });
    T.put(b, turf, { jitter: false });
  });
  return P1;
}

/** A skin of bare rock over level ground, with holes in it: it hides the sloping edge of what is dug below. */
export function apron(b: Builder, [x0, x1, z0, z1]: Rect, holes: V2[][], o: { lift?: number; color?: number; seed?: number } = {}): void {
  const y = o.lift ?? 0.1, line: V2[] = [], c = rectLine([x0, x1, z0, z1]), T = new Bag(), S = new Bag(), sd = o.seed ?? 1;
  c.forEach((a, i) => {
    const d = c[(i + 1) % 4], l = Math.hypot(d[0] - a[0], d[1] - a[1]), n = Math.max(2, Math.round(l / 2.2)), nx = -(d[1] - a[1]) / l, nz = (d[0] - a[0]) / l;
    for (let k = 0; k < n; k++) { const t = k / n, e = -hash(i * 20 + k, sd) * 0.7; line.push([a[0] + (d[0] - a[0]) * t + nx * e, a[1] + (d[1] - a[1]) * t + nz * e]); }
  });
  T.sheet(line, y, holes);
  const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
  line.forEach((a, i) => {
    const d = line[(i + 1) % line.length], e = (v: V2): V => { const l = Math.hypot(v[0] - mx, v[1] - mz) || 1; return [v[0] + ((v[0] - mx) / l) * 0.35, -0.08, v[1] + ((v[1] - mz) / l) * 0.35]; };
    S.quad([a[0], y, a[1]], [d[0], y, d[1]], e(d), e(a));
  });
  const col = o.color ?? ROCK;
  T.put(b, tint(col, -0.02), { jitter: false });
  S.put(b, tint(col, -0.05), { jitter: false });
}

/** Lower the ground under rooms and courts: `r` is what is hollow, and 2 m more is dug all round. */
export function dug(b: Builder, [x0, x1, z0, z1]: Rect, depth: number, c = 1.3, color: number = tint(CUT, -0.12)): void {
  const [a, e, f, g] = [x0 - 1.9, x1 + 1.9, z0 - 1.9, z1 + 1.9];
  b.dig([[a, g - c], [a + c, g], [e - c, g], [e, g - c], [e, f + c], [e - c, f], [a + c, f], [a, f + c]], depth + 0.3, { slope: 1.5, color });
}

/** The front wall of a room in the rock: an upright face between x0 and x1 at z, with one doorway `[x0, x1, y0, y1]` and its lining back to z - t. */
export function doorWall(T: Bag, L: Bag, x0: number, x1: number, y0: number, y1: number, z: number, t: number, [a, c, p, q]: [number, number, number, number], both = true): void {
  for (const k of both ? [z, z - t] : [z]) {
    const f = (u0: number, u1: number, v0: number, v1: number) => { if (u1 - u0 > 0.01 && v1 - v0 > 0.01) T.quad([u0, v0, k], [u1, v0, k], [u1, v1, k], [u0, v1, k]); };
    f(x0, a, y0, y1); f(c, x1, y0, y1); f(a, c, y0, p); f(a, c, q, y1);
  }
  L.quad([a, p, z], [a, p, z - t], [a, q, z - t], [a, q, z]);
  L.quad([c, p, z - t], [c, p, z], [c, q, z], [c, q, z - t]);
  L.quad([a, q, z], [a, q, z - t], [c, q, z - t], [c, q, z]);
  L.quad([a, p, z - t], [a, p, z], [c, p, z], [c, p, z - t]);
}

/**
 * An open court or pit with upright walls (its back wall left to the caller) and rock steps down from +z.
 * `sw` and `sx`: width and middle of the steps. Walkable.
 */
export function court(b: Builder, [x0, x1, z0, z1]: Rect, depth: number, color: number, o: { sx?: number; sw?: number; tread?: number; top?: number; n?: number } = {}): void {
  const W = new Bag(), F = new Bag(), S = new Bag(), line = rectLine([x0, x1, z0, z1]), top = o.top ?? 0.1;
  W.walls(line, -depth, top, [2]);
  F.sheet(line, -depth);
  const n = o.n ?? Math.max(3, Math.round(depth / 0.28)), r = (depth + top) / n, td = o.tread ?? 0.34, sw = o.sw ?? x1 - x0, sx = o.sx ?? (x0 + x1) / 2;
  b.deck(x1 - x0, z1 - z0, -depth, { at: [(x0 + x1) / 2, 0, (z0 + z1) / 2] });
  for (let k = 1; k < n; k++) {
    const y = top - k * r;
    S.box([sx, -depth, z1 - (k - 0.5) * td, sw, y + depth, td]);
    b.deck(sw, td + 0.02, y, { at: [sx, 0, z1 - (k - 0.5) * td] });
  }
  W.put(b, tint(color, -0.05), { jitter: false });
  F.put(b, tint(color, -0.09), { jitter: false });
  S.put(b, tint(color, 0.01), { jitter: false });
}

/** Scattered loose stones: x, z and a size each. */
export function stones(b: Builder, list: readonly [number, number, number, number?][], color: number): void {
  const T = new Bag();
  list.forEach(([x, z, s, y], i) => {
    const h = s * (0.55 + 0.3 * hash(i, 2)), n = 5, p = (k: number, r: number, v: number): V => { const a = ((k % n) / n) * TAU + hash(i, 5) * 3, q = r * s * (0.42 + 0.22 * hash(i * 7 + (k % n), 8)); return [x + Math.sin(a) * q, (y ?? 0) + v, z + Math.cos(a) * q]; };
    for (let k = 0; k < n; k++) {
      T.quad(p(k, 1.15, -0.05), p(k + 1, 1.15, -0.05), p(k + 1, 0.9, h), p(k, 0.9, h));
      T.tri(p(k, 0.9, h), p(k + 1, 0.9, h), [x, (y ?? 0) + h * 1.12, z]);
    }
  });
  T.put(b, color);
}

/** Tufts of the low thorny scrub of the hillsides. */
export function scrub(b: Builder, list: readonly [number, number, number, number?][]): void {
  return b.lasting(() => {
    const T = new Bag();
    list.forEach(([x, z, r, y], i) => T.turn([[r * 0.8, -0.05], [r, r * 0.4], [r * 0.6, r * 0.8], [0, r * 0.95]], 6, [x, y ?? 0, z + hash(i) * 0.1]));
    T.put(b, P.bathaScrub);
  });
}

// ------------------------------------------------------------------ grave goods

/** Pots of one colour, in one piece: kind, scale and place. */
export function pots(b: Builder, list: readonly ['jar' | 'jug' | 'bowl' | 'flask' | 'chalice', number, V][], color: number): void {
  return b.loose(() => {
    const T = new Bag();
    const pr: Record<string, V2[]> = {
      jar: [[0.1, 0], [0.3, 0.36], [0.27, 0.6], [0.12, 0.72], [0.15, 0.82]],
      jug: [[0.08, 0], [0.15, 0.14], [0.05, 0.27], [0.08, 0.36]],
      bowl: [[0.08, 0], [0.22, 0.11], [0.19, 0.11], [0, 0.03]],
      flask: [[0.05, 0], [0.09, 0.05], [0.03, 0.16], [0.045, 0.22]],
      chalice: [[0.12, 0], [0.04, 0.08], [0.17, 0.22], [0.14, 0.22], [0, 0.14]],
    };
    for (const [k, s, at] of list) T.turn(pr[k].map(([r, h]) => [r * s, h * s]), k === 'jar' ? 8 : 7, at);
    T.put(b, color);
  });
}

/** A jar turned from a profile, with painted bands: `[y0, y1]` as shares of its height. */
export function paintedJar(b: Builder, [x, y, z]: V, h: number, bands: readonly V2[], o: { foot?: boolean; clay?: number; paint?: number; segs?: number; standing?: boolean } = {}): void {
  // a great jar set up over a grave is its marker and stays; one laid in a grave or a room does not
  const fate = (fn: () => void): void => (o.standing ? b.lasting(fn) : b.loose(fn));
  return fate(() => {
    const pr: V2[] = o.foot
      ? [[0.16, 0], [0.09, 0.13], [0.2, 0.3], [0.31, 0.52], [0.31, 0.68], [0.2, 0.78], [0.2, 0.95], [0.25, 1], [0.2, 1], [0.17, 0.9]]
      : [[0.1, 0], [0.24, 0.24], [0.3, 0.46], [0.25, 0.66], [0.12, 0.76], [0.11, 0.94], [0.16, 1], [0.12, 1], [0.09, 0.9]];
    const T = new Bag(), B = new Bag(), n = o.segs ?? 12, at: V = [x, y, z], outer = pr.slice(0, -2);
    T.turn(pr.map(([r, v]) => [r * h, v * h]), n, at);
    T.turn([[pr[pr.length - 1][0] * h, 0.9 * h], [0, 0.9 * h]], n, at);
    const rad = (v: number) => { for (let i = 1; i < outer.length; i++) if (outer[i][1] >= v) { const [r0, a] = outer[i - 1], [r1, c] = outer[i]; return r0 + ((r1 - r0) * (v - a)) / (c - a); } return outer[outer.length - 1][0]; };
    for (const [v0, v1] of bands) {
      const ks = [v0, ...outer.map((p) => p[1]).filter((v) => v > v0 && v < v1), v1];
      B.turn(ks.map((v): V2 => [rad(v) * h + 0.012, v * h]), n, at);
    }
    T.put(b, o.clay ?? tint(P.corinthTile, -0.04));
    B.put(b, o.paint ?? tint(P.black, 0.05));
  });
}

/** A cypress as the kit grows it, but always the same way round, so that nothing moves with a revision. */
export function cypresses(b: Builder, list: readonly [number, number, number][]): void {
  for (const [x, z, h] of list) b.tree(h, { at: [x, 0, z], kind: 'cypress', jitter: false });
}

/** A box of four upright slabs open at the top: middle, length along X, width, height, turned by `r`. */
export function slabBox(T: Bag, [x, y, z]: V, l: number, w: number, h: number, t = 0.12, r = 0): void {
  const c = Math.cos(r), s = Math.sin(r), p = (u: number, v: number): [number, number] => [x + c * u + s * v, z - s * u + c * v];
  for (const k of [1, -1]) {
    const a = p(0, (k * (w - t)) / 2), e = p((k * (l - t)) / 2, 0);
    T.box([a[0], y, a[1], l, h, t], r);
    T.box([e[0], y, e[1], t, h, w - t * 2], r);
  }
}

/** A low heap of earth over a grave: middle, length along X and width, height, turned by `r`. */
export function heap(T: Bag, x: number, z: number, l: number, w: number, h: number, r = 0): void {
  const c = Math.cos(r), s = Math.sin(r), n = 10;
  const q = (k: number, f: number, y: number): V => { const a = (k / n) * Math.PI * 2, u = (Math.sin(a) * l * f) / 2, v = (Math.cos(a) * w * f) / 2; return [x + c * u + s * v, y, z - s * u + c * v]; };
  for (let k = 0; k < n; k++) {
    T.quad(q(k, 1, -0.04), q(k + 1, 1, -0.04), q(k + 1, 0.7, h * 0.75), q(k, 0.7, h * 0.75));
    T.tri(q(k, 0.7, h * 0.75), q(k + 1, 0.7, h * 0.75), [x, h, z]);
  }
}

/** A small lamp with its flame, and the little it lights. */
export function lamp(b: Builder, [x, y, z]: V, r = 1.6): void {
  return b.loose(() => {
    const T = new Bag();
    T.turn([[0.05, 0], [0.1, 0.05], [0, 0.03]], 7, [x, y, z]);
    T.put(b, P.terracotta);
    b.sphere(0.045, P.windowLit, { at: [x, y + 0.09, z + 0.07], segs: 5, jitter: false });
    b.light([x, y, z], r, 0xffa850);
  });
}
