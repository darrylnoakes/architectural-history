import * as THREE from 'three';
import { P, mix, tint, type Builder } from '@ah/kit';

/*
 * Local helpers for the Workshop and Factory lineage. Each stage is a different building, so nothing
 * here has to stay in place from one stage to the next. Small parts of one colour go into a `Bag` and
 * become one piece of the model, which is what keeps rows of jars, looms and girders light. Anything
 * a revision adds or takes away is drawn with `jitter: false` and after the parts that stay.
 */

export type V = [number, number, number];
export type P2 = [number, number];
export type Side = '+z' | '-z' | '+x' | '-x';
/** x, y, z of the centre of the base, then w, h, d. */
export type Bx = [number, number, number, number, number, number];
export type Put = { mat?: 'matte' | 'glass'; jitter?: boolean; glow?: boolean };

/** Fire seen through a stoke hole, and the dark of an opening with no light behind it. */
export const EMBER = 0xe8762c;
export const DARK = 0x2b2420;
/** Still: pieces that a revision must not disturb. */
export const STILL: Put = { jitter: false };

/** A bag of triangles that becomes one piece of the model. */
export class Bag {
  p: number[] = [];
  tri(a: V, b: V, c: V): this { this.p.push(...a, ...b, ...c); return this; }
  quad(a: V, b: V, c: V, d: V): this { return this.tri(a, b, c).tri(a, c, d); }
  /** A box without its underside. */
  box(x: number, y: number, z: number, w: number, h: number, d: number): this {
    const x0 = x - w / 2, x1 = x + w / 2, y1 = y + h, z0 = z - d / 2, z1 = z + d / 2;
    this.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]);
    this.quad([x0, y, z1], [x1, y, z1], [x1, y1, z1], [x0, y1, z1]);
    this.quad([x1, y, z0], [x0, y, z0], [x0, y1, z0], [x1, y1, z0]);
    this.quad([x1, y, z1], [x1, y, z0], [x1, y1, z0], [x1, y1, z1]);
    return this.quad([x0, y, z0], [x0, y, z1], [x0, y1, z1], [x0, y1, z0]);
  }
  /** Anything turned: [radius, height] pairs from bottom to top, over the ground point x, z. */
  turn(x: number, z: number, prof: P2[], n = 8): this {
    const f = (r: number, y: number, i: number): V => [x + Math.sin((i / n) * Math.PI * 2) * r, y, z + Math.cos((i / n) * Math.PI * 2) * r];
    for (let k = 0; k + 1 < prof.length; k++) {
      const [r0, y0] = prof[k], [r1, y1] = prof[k + 1];
      for (let i = 0; i < n; i++) {
        if (r0 > 0.001) this.tri(f(r0, y0, i), f(r0, y0, i + 1), f(r1, y1, i + 1));
        if (r1 > 0.001) this.tri(f(r0, y0, i), f(r1, y1, i + 1), f(r1, y1, i));
      }
    }
    return this;
  }
  cyl(x: number, y: number, z: number, r: number, h: number, n = 8, rTop = r): this {
    return this.turn(x, z, [[r, y], [rTop, y + h], [0, y + h]], n);
  }
  /** A horizontal cylinder or wheel with its ends, centred on x, y, z. */
  roll(x: number, y: number, z: number, r: number, len: number, axis: 'x' | 'z', n = 8, ends = true): this {
    const p = (i: number, s: number): V => {
      const a = (i / n) * Math.PI * 2, u = Math.sin(a) * r, v = Math.cos(a) * r;
      return axis === 'x' ? [x + (s * len) / 2, y + v, z + u] : [x + u, y + v, z + (s * len) / 2];
    };
    for (let i = 0; i < n; i++) {
      this.quad(p(i, -1), p(i + 1, -1), p(i + 1, 1), p(i, 1));
      if (ends) for (const s of [1, -1]) this.tri(p(i, s), p(i + 1, s), axis === 'x' ? [x + (s * len) / 2, y, z] : [x, y, z + (s * len) / 2]);
    }
    return this;
  }
  /** A straight bar without ends, w across and h deep, between two points. */
  bar(a: V, c: V, w: number, h = w): this {
    const d = new THREE.Vector3(c[0] - a[0], c[1] - a[1], c[2] - a[2]).normalize();
    const up = Math.abs(d.y) > 0.95 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0);
    const s = new THREE.Vector3().crossVectors(up, d).normalize().multiplyScalar(w / 2);
    const t = new THREE.Vector3().crossVectors(d, s).normalize().multiplyScalar(h / 2);
    const k = (p: V, i: number, j: number): V => [p[0] + s.x * i + t.x * j, p[1] + s.y * i + t.y * j, p[2] + s.z * i + t.z * j];
    const R: P2[] = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    for (let i = 0; i < 4; i++) { const [u, v] = R[i], [m, n] = R[(i + 1) % 4]; this.quad(k(a, u, v), k(a, m, n), k(c, m, n), k(c, u, v)); }
    return this;
  }
  /** Walls from one outline to another above it, with a lid fanned from its first point. */
  loft(p0: P2[], y0: number, p1: P2[], y1: number, lid = true): this {
    const n = p0.length, a = (i: number): V => [p0[i % n][0], y0, p0[i % n][1]], c = (i: number): V => [p1[i % n][0], y1, p1[i % n][1]];
    for (let i = 0; i < n; i++) this.quad(a(i), a(i + 1), c(i + 1), c(i));
    if (lid) for (let i = 1; i + 1 < n; i++) this.tri(c(0), c(i), c(i + 1));
    return this;
  }
  /** Two roof slopes over x0..x1, z0..z1 from eaves y0 to a ridge at y1, with closed gables. */
  gable(x0: number, x1: number, z0: number, z1: number, y0: number, y1: number, ridge: 'x' | 'z'): this {
    if (ridge === 'x') {
      const m = (z0 + z1) / 2;
      this.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, m], [x0, y1, m]).quad([x1, y0, z0], [x0, y0, z0], [x0, y1, m], [x1, y1, m]);
      return this.tri([x0, y0, z0], [x0, y0, z1], [x0, y1, m]).tri([x1, y0, z1], [x1, y0, z0], [x1, y1, m]);
    }
    const m = (x0 + x1) / 2;
    this.quad([x1, y0, z1], [x1, y0, z0], [m, y1, z0], [m, y1, z1]).quad([x0, y0, z0], [x0, y0, z1], [m, y1, z1], [m, y1, z0]);
    return this.tri([x0, y0, z1], [x1, y0, z1], [m, y1, z1]).tri([x1, y0, z0], [x0, y0, z0], [m, y1, z0]);
  }
  put(b: Builder, color: number, o?: Put): void {
    if (!this.p.length) return;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.computeVertexNormals();
    b.add(g, color, o);
  }
}

/** Many boxes of one colour in one piece. */
export function boxes(b: Builder, list: readonly Bx[], color: number, o?: Put): void {
  const B = new Bag();
  for (const x of list) B.box(...x);
  B.put(b, color, o);
}

/** Many bars of one colour in one piece: from, to, thickness. */
export function bars(b: Builder, list: readonly [V, V, number, number?][], color: number, o?: Put): void {
  const B = new Bag();
  for (const x of list) B.bar(...x);
  B.put(b, color, o);
}

/** A thin sheet of trodden or paved ground of any outline ([x, z] points), its top at `y`. */
export function ground(b: Builder, pts: P2[], color: number, y = 0.05): void {
  b.extrude(pts.map(([x, z]) => [x, -z] as P2), 0.05, color, { at: [0, y - 0.025, 0], rot: [-Math.PI / 2, 0, 0], jitter: false });
}

/** An uneven round patch. */
export function ring(x: number, z: number, rx: number, rz = rx, n = 14, wob = 0.08): P2[] {
  return Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2, q = 1 + wob * Math.sin(i * 2.7 + x);
    return [x + Math.sin(a) * q * rx, z + Math.cos(a) * q * rz] as P2;
  });
}

/** A heap of loose stuff: ash, sherds, clay, quartz sand, crushed cane. `sx`, `sz` stretch it. About 45 triangles. */
export function heap(b: Builder, x: number, z: number, r: number, h: number, color: number, o?: { sx?: number; sz?: number; n?: number; y?: number; jitter?: boolean }): void {
  return b.loose(() => {
    const n = o?.n ?? 9, y = o?.y ?? 0, B = new Bag();
    const f = (q: number, yy: number, i: number, k: number): V => {
      const a = ((i % n) / n) * Math.PI * 2, w = q * (1 + 0.14 * Math.sin((i % n) * 2.3 + k * 1.7 + x));
      return [x + Math.sin(a) * w * (o?.sx ?? 1), yy, z + Math.cos(a) * w * (o?.sz ?? 1)];
    };
    const T: P2[] = [[r, y], [r * 0.62, y + h * 0.62], [r * 0.22, y + h * 0.95]];
    for (let i = 0; i < n; i++) {
      for (let k = 0; k < 2; k++) B.quad(f(T[k][0], T[k][1], i, k), f(T[k][0], T[k][1], i + 1, k), f(T[k + 1][0], T[k + 1][1], i + 1, k + 1), f(T[k + 1][0], T[k + 1][1], i, k + 1));
      B.tri(f(T[2][0], T[2][1], i, 2), f(T[2][0], T[2][1], i + 1, 2), [x, y + h, z]);
    }
    B.put(b, color, { jitter: o?.jitter });
  });
}

/** Smoke leaning with the wind, which here blows from the north: give the way it drifts as dx, dz. */
export function smoke(b: Builder, at: V, size: number, color = 0xb9b5ad, n = 4, dx = 0.24, dz = 0.1): void {
  return b.loose(() => {
    for (let i = 0; i < n; i++) {
      b.blob(size * (0.5 + i * 0.28), tint(color, i * 0.02), {
        at: [at[0] + size * i * i * dx, at[1] + size * (0.35 + i * 0.95), at[2] + size * i * i * dz + (i % 2 ? 0.15 : -0.1) * size],
        stretch: [1.25, 0.85, 1], detail: 0, rotY: i * 1.3, jitter: false,
      });
    }
  });
}

/** Pots of one shape in one piece; `prof` is [radius, height] from the foot. `lie` gives every pot its own size. */
export function pots(b: Builder, list: readonly V[], prof: P2[], color: number, o?: Put & { n?: number; vary?: number }): void {
  return b.loose(() => {
    const B = new Bag();
    list.forEach(([x, y, z], i) => {
      const s = 1 + (o?.vary ?? 0.08) * Math.sin(i * 3.7 + x);
      B.turn(x, z, prof.map(([r, h]) => [r * s, y + h * s] as P2), o?.n ?? 7);
    });
    B.put(b, color, o);
  });
}

/** Points of a grid, for rows of drying ware. */
export function grid(x0: number, x1: number, nx: number, z0: number, z1: number, nz: number, y = 0, shake = 0.06): V[] {
  const L: V[] = [];
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    L.push([x0 + (nx > 1 ? ((x1 - x0) * i) / (nx - 1) : 0) + shake * Math.sin(i * 5.1 + j * 2.3), y, z0 + (nz > 1 ? ((z1 - z0) * j) / (nz - 1) : 0) + shake * Math.sin(i * 1.9 + j * 4.7)]);
  }
  return L;
}

/** Unevenness fixed by place. */
const rough = (x: number, z: number): number => {
  const s = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453;
  return s - Math.floor(s) - 0.5;
};

/** A wall of mud brick from p to q, thicker at the foot, its top soft and uneven. About 6 triangles for every 2.4 m. */
export function mudWall(b: Builder, p: P2, q: P2, h: number, t: number, color: number, o?: { y?: number; wear?: number; lean?: number; step?: number; collide?: boolean; jitter?: boolean }): void {
  const L = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.round(L / (o?.step ?? 2.4)));
  const ux = (q[0] - p[0]) / L, uz = (q[1] - p[1]) / L, y = o?.y ?? 0, tt = Math.max(0.14, t - 2 * (o?.lean ?? 0.035) * h);
  const at = (s: number, off: number, yy: number): V => [p[0] + ux * s - uz * off, yy, p[1] + uz * s + ux * off];
  const top = (i: number): number => y + h + rough(p[0] + (ux * L * i) / n, p[1] + (uz * L * i) / n) * (o?.wear ?? 0.18);
  const B = new Bag();
  for (let i = 0; i < n; i++) {
    const s0 = (L * i) / n, s1 = (L * (i + 1)) / n, h0 = top(i), h1 = top(i + 1);
    B.quad(at(s0, t / 2, y), at(s1, t / 2, y), at(s1, tt / 2, h1), at(s0, tt / 2, h0));
    B.quad(at(s1, -t / 2, y), at(s0, -t / 2, y), at(s0, -tt / 2, h0), at(s1, -tt / 2, h1));
    B.quad(at(s0, tt / 2, h0), at(s1, tt / 2, h1), at(s1, -tt / 2, h1), at(s0, -tt / 2, h0));
  }
  B.quad(at(0, -t / 2, y), at(0, t / 2, y), at(0, tt / 2, top(0)), at(0, -tt / 2, top(0)));
  B.quad(at(L, t / 2, y), at(L, -t / 2, y), at(L, -tt / 2, top(n)), at(L, tt / 2, top(n)));
  B.put(b, color, { jitter: o?.jitter });
  if (o?.collide !== false && y === 0) b.collider(L, t, { at: [(p[0] + q[0]) / 2, 0, (p[1] + q[1]) / 2], rotY: -Math.atan2(uz, ux) });
}

/** A yard wall round x0..x1, z0..z1 with gaps: each gate is a side, its middle along that side, and its width. */
export function yard(b: Builder, r: [number, number, number, number], h: number, t: number, color: number, gates: [Side, number, number][], o?: { wear?: number; skip?: Side[] }): void {
  const [x0, x1, z0, z1] = r;
  const run = (s: Side, a: number, c: number, at: (u: number) => P2): void => {
    if (o?.skip?.includes(s)) return;
    const g = gates.filter((e) => e[0] === s).sort((e, f) => e[1] - f[1]);
    let u = a;
    for (const [, m, w] of [...g, [s, c + 0.001, 0] as [Side, number, number]]) {
      const e = Math.min(c, m - w / 2);
      if (e - u > 0.3) mudWall(b, at(u), at(e), h, t, color, { wear: o?.wear });
      u = m + w / 2;
    }
  };
  const e = t / 2;
  run('+z', x0, x1, (u) => [u, z1 - e]); run('-z', x0, x1, (u) => [u, z0 + e]);
  run('+x', z0 + t, z1 - t, (u) => [x1 - e, u]); run('-x', z0 + t, z1 - t, (u) => [x0 + e, u]);
}

/** A closed mud-brick block x0..x1, z0..z1 with a flat roof of logs and mud and its parapet. */
export function mudBlock(b: Builder, r: [number, number, number, number], h: number, color: number, o?: { y?: number; parapet?: number; logs?: Side[]; jitter?: boolean; collide?: boolean }): void {
  const [x0, x1, z0, z1] = r, w = x1 - x0, d = z1 - z0, e = 0.025 * h, at: V = [(x0 + x1) / 2, o?.y ?? 0, (z0 + z1) / 2];
  b.batterWall(w, h, d, color, { at, batter: 0.025, jitter: o?.jitter });
  b.mudRoof(w - 2 * e, d - 2 * e, color, { at: [at[0], at[1] + h, at[2]], parapet: o?.parapet ?? 0.4, only: o?.logs ?? ['+z'], spacing: 0.9, jitter: o?.jitter });
  if (o?.collide !== false && at[1] === 0) b.collider(w, d, { at });
}

/** Flat panels on walls as one piece: [x, y, z] bottom centre on the wall, width, height; all face one way. */
export function panes(b: Builder, list: readonly [V, number, number][], facing: Side, color: number, o?: Put & { out?: number }): void {
  const B = new Bag(), e = o?.out ?? 0.06, s = facing[0] === '+' ? 1 : -1;
  for (const [[x, y, z], w, h] of list) {
    if (facing[1] === 'z') B.box(x, y, z + (s * e) / 2, w, h, e);
    else B.box(x + (s * e) / 2, y, z, e, h, w);
  }
  B.put(b, color, o);
}

/** Windows in a wall: a frame, a pane and, with `bars`, a cross bar; two or three pieces however many there are. */
export function windows(b: Builder, list: readonly [V, number, number][], facing: Side, frame: number, o?: { bars?: boolean; glass?: number; edge?: number }): void {
  const e = o?.edge ?? 0.12;
  panes(b, list.map(([[x, y, z], w, h]) => [[x, y - e, z], w + 2 * e, h + 2 * e]), facing, frame, STILL);
  panes(b, list, facing, o?.glass ?? P.windowDark, { out: 0.085, jitter: false });
  if (o?.bars) panes(b, list.flatMap(([[x, y, z], w, h]) => [[[x, y + h * 0.62, z], w, 0.07], [[x, y, z], 0.07, h]] as [V, number, number][]), facing, frame, { out: 0.1, jitter: false });
}

/** A light roof of reeds or matting on forked poles: `hi` at the back edge, `lo` at the front (+z). */
export function matShelter(b: Builder, x0: number, x1: number, z0: number, z1: number, hi: number, lo: number, o?: { color?: number; bays?: number; jitter?: boolean }): void {
  return b.loose(() => {
    const n = o?.bays ?? 2, B = new Bag(), S = new Bag(), q: Put = { jitter: o?.jitter };
    for (let i = 0; i <= n; i++) {
      const x = x0 + ((x1 - x0) * i) / n;
      B.bar([x, 0, z0], [x, hi, z0], 0.14).bar([x, 0, z1], [x, lo, z1], 0.14).bar([x, hi, z0 - 0.3], [x, lo - ((hi - lo) * 0.4) / (z1 - z0), z1 + 0.4], 0.1);
    }
    for (const [z, y] of [[z0, hi], [z1, lo]]) B.bar([x0 - 0.3, y, z], [x1 + 0.3, y, z], 0.11);
    const k = (hi - lo) / (z1 - z0), a = z0 - 0.45, c = z1 + 0.55, ya = hi + 0.45 * k + 0.08, yc = lo - 0.55 * k + 0.08;
    S.quad([x0 - 0.5, ya + 0.12, a], [x0 - 0.5, yc + 0.12, c], [x1 + 0.5, yc + 0.12, c], [x1 + 0.5, ya + 0.12, a]);
    S.quad([x0 - 0.5, ya, a], [x1 + 0.5, ya, a], [x1 + 0.5, yc, c], [x0 - 0.5, yc, c]);
    S.quad([x0 - 0.5, yc, c], [x1 + 0.5, yc, c], [x1 + 0.5, yc + 0.12, c], [x0 - 0.5, yc + 0.12, c]).quad([x0 - 0.5, ya, a], [x0 - 0.5, ya + 0.12, a], [x1 + 0.5, ya + 0.12, a], [x1 + 0.5, ya, a]);
    B.put(b, P.palmLog, q); S.put(b, o?.color ?? P.reedMat, q);
    // the battens that hold the mats down
    bars(b, [0.2, 0.5, 0.8].map((u) => [[x0 - 0.5, ya + (yc - ya) * u + 0.15, a + (c - a) * u], [x1 + 0.5, ya + (yc - ya) * u + 0.15, a + (c - a) * u], 0.07] as [V, V, number]), tint(P.palmLog, -0.05), q);
  });
}

/** The mouth of a well: a low ring of masonry with a dark disc of shade inside it. Nothing is dug. */
export function wellHead(b: Builder, x: number, z: number, r: number, h: number, color: number): void {
  new Bag().turn(x, z, [[r + 0.32, 0], [r + 0.28, h], [r, h], [r, 0.12]], 12).put(b, color);
  new Bag().turn(x, z, [[r, 0.14], [0, 0.14]], 12).put(b, 0x2a2f2c, STILL);
}

/** Bundles of cut cane lying along x: `rows` layers of long bars, narrowing upwards. */
export function caneStack(B: Bag, x: number, z: number, len: number, w: number, h: number): void {
  const n = 5;
  for (let i = 0; i < n; i++) {
    const a = (i / (n - 1) - 0.5) * w * 0.8, y = h * (1 - Math.abs(i / (n - 1) - 0.5) * 1.1);
    B.box(x + 0.12 * Math.sin(i * 4 + x), 0, z + a, len * (0.92 + 0.08 * Math.sin(i * 9 + z)), y, (w / n) * 1.02);
  }
}

/** The wall colour of a mud building, a little different on every plot. */
export const mudTone = (b: Builder): number => mix(P.mudPlasterNile, P.mudBrickEgypt, b.range(0.15, 0.4));

/** Flat round-headed or round windows on a wall as one piece: [x, y, z] bottom centre, width, height. About 7 triangles each. */
export function arched(b: Builder, list: readonly [V, number, number][], facing: Side, color: number, o?: Put & { out?: number; round?: boolean }): void {
  const B = new Bag(), s = facing[0] === '+' ? 1 : -1, e = o?.out ?? 0.05, n = o?.round ? 10 : 4;
  for (const [[x, y, z], w, h] of list) {
    const r = w / 2, P0: P2[] = o?.round
      ? Array.from({ length: n }, (_, i) => [Math.cos((i / n) * 6.2832) * r, r + Math.sin((i / n) * 6.2832) * r] as P2)
      : [[-r, 0], [r, 0], ...Array.from({ length: n + 1 }, (_, i) => [Math.cos((i / n) * Math.PI) * r, h - r * 0.7 + Math.sin((i / n) * Math.PI) * r * 0.7] as P2)];
    // seen from outside, "right" is +x for a front, -z for a right-hand side
    const f = ([u, v]: P2): V => (facing[1] === 'z' ? [x + u * s, y + v, z + s * e] : [x + s * e, y + v, z - u * s]);
    for (let i = 1; i + 1 < P0.length; i++) B.tri(f(P0[0]), f(P0[i]), f(P0[i + 1]));
  }
  B.put(b, color, o);
}

/** Round-headed windows with a pale surround and, on the pane, a cross of glazing bars. */
export function millWindows(b: Builder, list: readonly [V, number, number][], facing: Side, frame: number, o?: Put): void {
  arched(b, list.map(([[x, y, z], w, h]) => [[x, y - 0.15, z], w + 0.36, h + 0.32]), facing, frame, { jitter: false, ...o, out: 0.04 });
  arched(b, list, facing, P.windowDark, { jitter: false, ...o, out: 0.08 });
}

/** A lorry from the 1970s on, facing +z, with a load on its bed. About 110 triangles. */
export function lorry(b: Builder, at: V, rotY: number, cab: number, load: number, kind: 'cane' | 'box' = 'cane'): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      const W = new Bag();
      for (const x of [-1.0, 1.0]) for (const z of [2.6, -1.2, -2.4]) W.roll(x, 0.48, z, 0.48, 0.3, 'x', 8);
      W.box(0, 0.6, 0, 1.0, 0.25, 7.0); W.put(b, 0x1f1f21, STILL);
      boxes(b, [[0, 0.75, 2.85, 2.3, 1.75, 1.6], [0, 0.95, -1.0, 2.4, 0.15, 5.4]], cab, STILL);
      panes(b, [[[0, 1.6, 3.65], 1.9, 0.75]], '+z', P.glassDark, { glow: false, ...STILL });
      if (kind === 'box') boxes(b, [[0, 1.1, -1.0, 2.3, 1.5, 5.2]], load, STILL);
      else { const C = new Bag(); caneStack(C, 0, 0, 5.0, 2.4, 2.1); b.group({ at: [0, 1.1, -1.0], rotY: Math.PI / 2 }, () => C.put(b, load, STILL)); }
    });
  });
}
