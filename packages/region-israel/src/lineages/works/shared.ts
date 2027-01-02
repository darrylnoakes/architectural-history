import * as THREE from 'three';
import { P, mix, tint, type Builder } from '@ah/kit';

/*
 * Local helpers for the works lineage. Every stage is a different building, so nothing here has to
 * stay in place from one stage to the next. Small parts of one colour go into a `Bag` and become one
 * piece of the model, which keeps rows of jars, vats and soap light. Whatever a revision adds or takes
 * away is drawn with `jitter: false` after the parts that stay.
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

/** The same with holes left in it, where a pit goes down. */
export function groundRound(b: Builder, pts: P2[], holes: P2[][], color: number, y = 0.05): void {
  const f = (l: P2[]): P2[] => l.map(([x, z]) => [x, -z]);
  b.extrude(f(pts), 0.05, color, { at: [0, y - 0.025, 0], rot: [-Math.PI / 2, 0, 0], jitter: false, holes: holes.map(f) });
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

/** Smoke leaning with the wind: give the way it drifts as dx, dz. */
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


/** A room, vat or stair sunk in the ground: its outline, how deep, and what it is lined with. */
export interface Hole {
  pts: P2[];
  /** Outline of the floor, if the walls lean (same number of points). */
  foot?: P2[];
  depth: number;
  wall: number;
  floor?: number;
  /** Depth of the surface of what stands in it, and its colour. */
  liquid?: number;
  liquidColor?: number;
  /** Shut in the town: the crust runs over it. */
  closed?: boolean;
  /** Walls left out (edge i runs from point i to i + 1). */
  skip?: number[];
}

/**
 * Hollows of any outline under one flat crust of rock or paving (`edge`). `b.cutPits` does this for boxes and
 * rounds; here the outline is free: an octagonal vat, a cross-shaped dovecote. The ground is dug away under the
 * whole crust, so keep other things that stand on the ground off it. Call it outside groups.
 */
export function sunk(b: Builder, edge: P2[], holes: Hole[], crust: number, o?: { lift?: number; decks?: boolean }): void {
  const lift = o?.lift ?? 0.09, open = holes.filter((h) => !h.closed), vec = (l: P2[]) => l.map(([x, z]) => new THREE.Vector2(x, z));
  const T = new Bag(), all = [edge, ...open.map((h) => h.pts)].flat();
  for (const [i, j, k] of THREE.ShapeUtils.triangulateShape(vec(edge), open.map((h) => vec(h.pts)))) T.tri([all[i][0], lift, all[i][1]], [all[j][0], lift, all[j][1]], [all[k][0], lift, all[k][1]]);
  edge.forEach((p, i) => { const q = edge[(i + 1) % edge.length]; T.quad([p[0], -0.15, p[1]], [q[0], -0.15, q[1]], [q[0], lift, q[1]], [p[0], lift, p[1]]); });
  T.put(b, crust, STILL);
  let deep = 0;
  for (const h of holes) {
    deep = Math.max(deep, h.depth);
    if (h.closed) continue;
    const f = h.foot ?? h.pts, n = f.length, A = new Bag(), C = new Bag(), y = -h.depth;
    for (let i = 0; i < n; i++) {
      if (h.skip?.includes(i)) continue;
      const j = (i + 1) % n;
      (i % 2 ? A : C).quad([f[i][0], y, f[i][1]], [f[j][0], y, f[j][1]], [h.pts[j][0], lift, h.pts[j][1]], [h.pts[i][0], lift, h.pts[i][1]]);
    }
    A.put(b, h.wall, STILL); C.put(b, tint(h.wall, -0.03), STILL);
    const flat = (pts: P2[], yy: number, c: number, m?: 'glass') => {
      const F = new Bag();
      for (const [i, j, k] of THREE.ShapeUtils.triangulateShape(vec(pts), [])) F.tri([pts[i][0], yy, pts[i][1]], [pts[j][0], yy, pts[j][1]], [pts[k][0], yy, pts[k][1]]);
      F.put(b, c, { jitter: false, mat: m });
    };
    flat(f, y, h.floor ?? tint(h.wall, -0.05));
    if (h.liquid !== undefined) flat(h.pts, -h.liquid, h.liquidColor ?? P.water, 'glass');
  }
  const xs = edge.map((p) => p[0]), zs = edge.map((p) => p[1]), x0 = Math.min(...xs) + 0.15, x1 = Math.max(...xs) - 0.15, z0 = Math.min(...zs) + 0.15, z1 = Math.max(...zs) - 0.15;
  b.dig([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], deep + 0.4, { slope: 1.6, color: tint(crust, -0.12) });
}

/** A regular outline of n sides about a point, flat side to the front. */
export const poly = (x: number, z: number, r: number, n: number): P2[] => Array.from({ length: n }, (_, i) => { const a = ((i + 0.5) / n) * Math.PI * 2; return [x + Math.sin(a) * r, z + Math.cos(a) * r] as P2; });

/** Jars in profile, from the foot: a store jar of the Iron Age, the long Gaza jar, a plain oil jar, a jug. */
export const JAR: P2[] = [[0.06, 0], [0.26, 0.26], [0.25, 0.52], [0.11, 0.7], [0.12, 0.78], [0, 0.74]];
export const GAZA: P2[] = [[0.05, 0], [0.13, 0.25], [0.13, 0.72], [0.09, 0.82], [0, 0.82]];
export const BIGJAR: P2[] = [[0.2, 0], [0.42, 0.45], [0.38, 0.85], [0.2, 1.05], [0.23, 1.14], [0, 1.08]];

/** Baskets or trays of something: a rim of wicker and what is heaped in it. */
export function baskets(b: Builder, list: readonly V[], fill: number, r = 0.32): void {
  return b.loose(() => {
    const B = new Bag(), F = new Bag();
    for (const [x, y, z] of list) { B.turn(x, z, [[r * 0.75, y], [r, y + r]], 8); F.turn(x, z, [[r * 0.95, y + r * 0.9], [r * 0.5, y + r * 1.3], [0, y + r * 1.4]], 7); }
    B.put(b, P.reedMat); F.put(b, fill);
  });
}
