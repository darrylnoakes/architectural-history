import * as THREE from 'three';
import { P, mix, mulberry32, tint, type Builder, type Vec3 } from '@ah/kit';

/*
 * Helpers of the citadel lineage. Two places, each built once and altered from stage to stage:
 *  - the KNOLL (`first-citadel`, `great-citadel`): `knoll`, `ring`, the sides and the back of one wall;
 *  - the ROCK (all later stages): `rock` is its ground, the third line stands at z = LINE, the ancient tower at
 *    x 2.2 to 7.7 beside the gate, and the ward behind lies at y = WARD. `castle` draws the medieval walls.
 */

export const Q = { jitter: false as const };
export const SHADE = 0x3a332c;
export type Pt = [number, number];
export type HeightAt = (x: number, z: number) => number;

/** Triangles gathered into one piece. */
export class Mesh {
  pos: number[] = [];
  tri(p: Vec3, q: Vec3, r: Vec3): this {
    this.pos.push(...p, ...q, ...r);
    return this;
  }
  quad(p: Vec3, q: Vec3, r: Vec3, s: Vec3): this {
    return this.tri(p, q, r).tri(p, r, s);
  }
  /** A box without its underside: 10 triangles. */
  box(x0: number, x1: number, y0: number, y1: number, z0: number, z1: number): this {
    this.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]);
    this.quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]);
    this.quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]);
    this.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]);
    return this.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]);
  }
  add(b: Builder, color: number, o: { at?: Vec3; rotY?: number } = {}): void {
    if (!this.pos.length) return;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.computeVertexNormals();
    b.add(g, color, { ...Q, ...o });
  }
}

/** A box given by its limits. */
export function bx(b: Builder, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, color: number): void {
  b.box(x1 - x0, y1 - y0, z1 - z0, color, { at: [(x0 + x1) / 2, y0, (z0 + z1) / 2], ...Q });
}

/** Work in the frame of a wall whose outer face runs from p to q: x along it, +Z outwards (p to q goes from left to right as seen from outside). */
export function along(b: Builder, p: Pt, q: Pt, y: number, fn: (len: number) => void): void {
  const dx = q[0] - p[0], dz = q[1] - p[1];
  b.group({ at: [(p[0] + q[0]) / 2, y, (p[1] + q[1]) / 2], rotY: Math.atan2(-dz, dx) }, () => fn(Math.hypot(dx, dz)));
}

/** A solid block for walkers along the same line, t thick inwards. */
export function solid(b: Builder, p: Pt, q: Pt, t: number): void {
  const dx = q[0] - p[0], dz = q[1] - p[1], len = Math.hypot(dx, dz), nx = -dz / len, nz = dx / len;
  b.collider(len, t, { at: [(p[0] + q[0]) / 2 - (nx * t) / 2, 0, (p[1] + q[1]) / 2 - (nz * t) / 2], rotY: Math.atan2(-dz, dx) });
}

// ---------------------------------------------------------------- ground

/** Rough ground over a rectangle from a height function: flat parts in `soft`, steep ones in `hard` and its darker shade. */
export function ground(b: Builder, x0: number, x1: number, z0: number, z1: number, h: HeightAt, soft: number, hard: number, cell = 2): void {
  const nx = Math.round((x1 - x0) / cell), nz = Math.round((z1 - z0) / cell);
  const A = new Mesh(), B = new Mesh(), C = new Mesh();
  const p = (i: number, j: number): Vec3 => { const x = x0 + ((x1 - x0) * i) / nx, z = z0 + ((z1 - z0) * j) / nz; return [x, h(x, z), z]; };
  const put = (a: Vec3, c: Vec3, d: Vec3) => {
    const lo = Math.min(a[1], c[1], d[1]), hi = Math.max(a[1], c[1], d[1]);
    if (hi <= 0.001) return;
    const s = (hi - lo) / cell;
    (s < 0.42 ? A : (a[0] * 3 + a[2] * 5 + c[0]) % 3 > 0.8 ? B : C).tri(a, c, d);
  };
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const a = p(i, j), c = p(i + 1, j), d = p(i + 1, j + 1), e = p(i, j + 1);
    if ((i + j) % 2) { put(a, e, d); put(a, d, c); } else { put(a, e, c); put(e, d, c); }
  }
  b.solid(() => {
    A.add(b, soft);
    B.add(b, hard);
    C.add(b, tint(hard, -0.05));
  });
}

/** A paved way through a list of points [x, y, z], w wide, a little above the ground, and walkable. */
export function way(b: Builder, pts: Vec3[], w: number, color: number, o: { sides?: number; deck?: boolean } = {}): void {
  const M = new Mesh(), S = new Mesh();
  const n = pts.length;
  const off = (i: number): Pt => {
    const a = pts[Math.max(0, i - 1)], c = pts[Math.min(n - 1, i + 1)], l = Math.hypot(c[0] - a[0], c[2] - a[2]) || 1;
    return [(-(c[2] - a[2]) / l) * (w / 2), ((c[0] - a[0]) / l) * (w / 2)];
  };
  const L = pts.map((p, i): Vec3 => { const [u, v] = off(i); return [p[0] - u, p[1], p[2] - v]; });
  const R = pts.map((p, i): Vec3 => { const [u, v] = off(i); return [p[0] + u, p[1], p[2] + v]; });
  const low = (p: Vec3): Vec3 => [p[0], o.sides ?? 0, p[2]];
  for (let i = 0; i + 1 < n; i++) {
    M.quad(R[i], R[i + 1], L[i + 1], L[i]);
    if (o.sides !== undefined) { S.quad(low(R[i]), low(R[i + 1]), R[i + 1], R[i]); S.quad(low(L[i + 1]), low(L[i]), L[i], L[i + 1]); }
    if (o.deck === false) continue;
    const a = pts[i], c = pts[i + 1], d = Math.hypot(c[0] - a[0], c[2] - a[2]), k = Math.max(1, Math.ceil(Math.abs(c[1] - a[1]) / 0.28));
    for (let j = 0; j < k; j++) {
      const t = (j + 0.5) / k;
      b.deck(w, d / k + 0.06, a[1] + (c[1] - a[1]) * t, { at: [a[0] + (c[0] - a[0]) * t, 0, a[2] + (c[2] - a[2]) * t], rotY: Math.atan2(c[0] - a[0], c[2] - a[2]) });
    }
  }
  if (o.sides !== undefined) { const e = L[n - 1], f = R[n - 1]; S.quad(low(f), low(e), e, f); }
  b.solid(() => {
    M.add(b, color);
    S.add(b, tint(color, -0.08));
  });
}

// ---------------------------------------------------------------- masonry drawn cheaply: two triangles a stone

export interface SkinOpts {
  course?: number;
  stone?: number;
  /** Share of the stones that are drawn (default 0.55). */
  fill?: number;
  seed?: number;
  /** Heights of flat bands of brick, `bandH` high. */
  bands?: number[];
  bandH?: number;
  brick?: number;
  /** Large reused blocks up to this height, in this colour. */
  spolia?: number;
  spoliaColor?: number;
  /** Rectangles left free: [x0, x1, y0, y1]. */
  gaps?: [number, number, number, number][];
  /** Height of the wall at x, if its top is broken. */
  top?: (x: number) => number;
}

/** Stones on a wall face, in the frame of `along` or of a group: from x0 to x1, y0 to y1, on the plane z. */
export function skin(b: Builder, x0: number, x1: number, y0: number, y1: number, z: number, color: number, o: SkinOpts = {}): void {
  const { course = 0.62, stone = 1.1, fill = 0.55, seed = 1, bands = [], bandH = 0.2, spolia = 0 } = o;
  const rnd = mulberry32(seed * 131 + 7), A = new Mesh(), B = new Mesh(), R = new Mesh(), S = new Mesh();
  const free = (a: number, c: number, y: number, t: number) => !(o.gaps ?? []).some((g) => c > g[0] && a < g[1] && t > g[2] && y < g[3]);
  const put = (M: Mesh, a: number, c: number, y: number, t: number, e: number) => {
    if (!free(a, c, y, t) || (o.top && Math.min(o.top(a), o.top(c)) < t)) return;
    M.quad([a, y, z + e], [c, y, z + e], [c, t, z + e], [a, t, z + e]);
  };
  let y = y0;
  while (y < y1 - 0.12) {
    const big = y < y0 + spolia, ch = Math.min(big ? 0.72 : course * (0.85 + rnd() * 0.3), y1 - y);
    let x = x0 + rnd() * 0.3;
    while (x < x1 - 0.2) {
      const w = Math.min((big ? 1.35 : stone) * (0.6 + rnd() * 0.9), x1 - x), r = rnd();
      if (r < (big ? 0.85 : fill) && !bands.some((h) => y0 + h < y + ch && y0 + h + bandH > y)) {
        const g = big ? 0.03 : 0.05;
        put(big ? S : r < fill / 2 ? A : B, x + g, x + w - g, y + g, y + ch - g, 0.025);
      }
      x += w;
    }
    y += ch;
  }
  for (const h of bands) for (let x = x0; x < x1 - 0.05; x += 1.6) put(R, x, Math.min(x1, x + 1.6), y0 + h, y0 + h + bandH, 0.03);
  A.add(b, tint(color, 0.045));
  B.add(b, tint(color, -0.045));
  R.add(b, o.brick ?? P.brickOrange);
  S.add(b, o.spoliaColor ?? P.porosStone);
}

/** Merlons along x at height y, their outer faces on the plane z. */
export function merlons(b: Builder, x0: number, x1: number, y: number, z: number, color: number, o: { w?: number; gap?: number; h?: number; t?: number } = {}): void {
  const { w = 1, gap = 0.75, h = 0.85, t = 0.5 } = o, n = Math.max(1, Math.round((x1 - x0 + gap) / (w + gap))), s = (x1 - x0 + gap) / n, M = new Mesh();
  for (let i = 0; i < n; i++) M.box(x0 + i * s, x0 + i * s + s - gap, y, y + h, z - t, z);
  M.add(b, color);
}

export interface CurtainOpts extends SkinOpts {
  /** Height of the breast wall over the walk (default 0.9), and merlons on it. */
  breast?: number;
  crenel?: boolean;
  inner?: boolean;
  slits?: number[];
  cannon?: number[];
}

/** A curtain wall, its outer face from p to q, t thick inwards, standing from y0 to its walk at y1. */
export function curtain(b: Builder, p: Pt, q: Pt, t: number, y0: number, y1: number, color: number, o: CurtainOpts = {}): void {
  const breast = o.breast ?? 0.9;
  along(b, p, q, 0, (len) => {
    const X = len / 2, gaps = [...(o.gaps ?? [])];
    bx(b, -X, X, y0, y1, -t, 0, color);
    const M = new Mesh(), D = new Mesh();
    let x = -X;
    for (const c of [...(o.cannon ?? [])].sort((a, d) => a - d)) { M.box(x, c - 0.6, y1, y1 + breast, -0.55, 0); x = c + 0.6; }
    M.box(x, X, y1, y1 + breast, -0.55, 0);
    M.add(b, color);
    for (const s of o.slits ?? []) { D.quad([s - 0.09, y1 - 2.7, 0.04], [s + 0.09, y1 - 2.7, 0.04], [s + 0.09, y1 - 1.5, 0.04], [s - 0.09, y1 - 1.5, 0.04]); gaps.push([s - 0.3, s + 0.3, y1 - 2.8, y1 - 1.4]); }
    D.add(b, SHADE);
    skin(b, -X, X, y0, y1 + (o.cannon ? 0 : breast), 0, color, { ...o, gaps });
    if (o.crenel !== false) merlons(b, -X + 0.1, X - 0.1, y1 + breast, 0, color);
    if (o.inner) b.group({ at: [0, 0, -t], rotY: Math.PI }, () => skin(b, -X, X, Math.max(y0, y1 - 4.5), y1, 0, color, { ...o, bands: [], spolia: 0, gaps: undefined, top: undefined, fill: 0.24 }));
  });
}

export interface TowerOpts extends SkinOpts {
  sides?: ('+z' | '-z' | '+x' | '-x')[];
  crenel?: boolean;
  breast?: number;
  slits?: number;
  /** Colour of the roof you can stand on. */
  deck?: number;
}

/** A square tower over the rectangle x0..x1, z0..z1 from y0 to its platform at y1. */
export function tower(b: Builder, x0: number, x1: number, z0: number, z1: number, y0: number, y1: number, color: number, o: TowerOpts = {}): void {
  const breast = o.breast ?? 0.9, t = 0.5, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  bx(b, x0, x1, y0, y1, z0, z1, color);
  const M = new Mesh();
  M.box(x0, x1, y1, y1 + breast, z1 - t, z1).box(x0, x1, y1, y1 + breast, z0, z0 + t).box(x0, x0 + t, y1, y1 + breast, z0 + t, z1 - t).box(x1 - t, x1, y1, y1 + breast, z0 + t, z1 - t);
  M.add(b, color);
  bx(b, x0 + t, x1 - t, y1, y1 + 0.04, z0 + t, z1 - t, o.deck ?? tint(color, -0.07));
  (['+z', '+x', '-z', '-x'] as const).forEach((s, i) => {
    const across = i % 2 === 0, half = (across ? x1 - x0 : z1 - z0) / 2, d = (across ? z1 - z0 : x1 - x0) / 2;
    b.group({ at: [cx, 0, cz], rotY: (i * Math.PI) / 2 }, () => {
      const gaps = [...(o.gaps ?? [])];
      if (o.slits && (o.sides ?? [s]).includes(s)) {
        const y = o.slits;
        gaps.push([-0.3, 0.3, y - 0.15, y + 1.45]);
        new Mesh().quad([-0.1, y, d + 0.04], [0.1, y, d + 0.04], [0.1, y + 1.3, d + 0.04], [-0.1, y + 1.3, d + 0.04]).add(b, SHADE);
      }
      if ((o.sides ?? [s]).includes(s)) skin(b, -half, half, y0, y1 + breast, d, color, { ...o, seed: (o.seed ?? 1) + i, gaps, fill: i === 0 ? o.fill : 0.3 });
      if (o.crenel !== false) merlons(b, -half, half, y1 + breast, d, color, { w: 0.95, gap: 0.7 });
    });
  });
}

// ---------------------------------------------------------------- small things

/** A plain doorway or window: a dark sheet with a frame, on the plane z of the present frame. */
export function hole(b: Builder, x: number, y: number, w: number, h: number, z: number, color = SHADE, frame?: number): void {
  if (frame !== undefined) { bx(b, x - w / 2 - 0.16, x + w / 2 + 0.16, y + h, y + h + 0.2, z - 0.05, z + 0.08, frame); }
  new Mesh().quad([x - w / 2, y, z + 0.035], [x + w / 2, y, z + 0.035], [x + w / 2, y + h, z + 0.035], [x - w / 2, y + h, z + 0.035]).add(b, color);
}

export interface HouseOpts {
  wall?: number;
  roof?: number;
  rotY?: number;
  /** 'gable' (default), 'hip', 'flat', or 'none': a roofless shell, broken at the top by `broken` (0 to 1). */
  form?: 'gable' | 'hip' | 'flat' | 'none';
  broken?: number;
  rise?: number;
  door?: number;
  windows?: number[];
  seed?: number;
}

/** A small house w x d, h to the eaves, its door on local +Z. */
export function house(b: Builder, w: number, d: number, h: number, at: Vec3, o: HouseOpts = {}): void {
  const wall = o.wall ?? P.rubble, form = o.form ?? 'gable', t = 0.5;
  b.group({ at, rotY: o.rotY ?? 0 }, () => {
    const X = w / 2, Z = d / 2;
    if (form === 'none') {
      const rnd = mulberry32((o.seed ?? 1) * 97 + 5), k = o.broken ?? 0.5, W = new Mesh();
      const side = (n: number, put: (a: number, c: number, y: number) => void) => { for (let i = 0; i < n; i++) put(i / n, (i + 1) / n, Math.max(0.35, h * (1 - k * (0.3 + rnd() * 0.9)))); };
      const kx = Math.max(2, Math.round(w / 1.6)), kz = Math.max(2, Math.round(d / 1.6));
      side(kx, (a, c, y) => W.box(-X + w * a, -X + w * c, 0, y, -Z, -Z + t));
      side(kz, (a, c, y) => W.box(-X, -X + t, 0, y, -Z + t + (d - t) * a, -Z + t + (d - t) * c));
      side(kz, (a, c, y) => W.box(X - t, X, 0, y, -Z + t + (d - t) * a, -Z + t + (d - t) * c));
      const dx = o.door ?? 0;
      W.box(-X + t, dx - 0.5, 0, Math.max(0.5, h * (1 - k * rnd())), Z - t, Z).box(dx + 0.5, X - t, 0, Math.max(0.4, h * (1 - k * rnd())), Z - t, Z);
      W.add(b, wall);
      bx(b, -X + t, X - t, 0, 0.06, -Z + t, Z - t, mix(P.summerGrass, wall, 0.4));
      return;
    }
    bx(b, -X, X, 0, h, -Z, Z, wall);
    skin(b, -X, X, 0, h, Z, wall, { fill: 0.4, seed: o.seed, gaps: [[(o.door ?? 0) - 0.7, (o.door ?? 0) + 0.7, 0, 2.2]] });
    hole(b, o.door ?? 0, 0, 0.95, 1.85, Z, tint(P.oakDark, -0.02), P.oakSilver);
    for (const x of o.windows ?? []) hole(b, x, h - 1.25, 0.5, 0.6, Z, SHADE, P.oakSilver);
    const roof = o.roof ?? P.coppi, r = o.rise ?? Math.min(w, d) * 0.24;
    if (form === 'flat') bx(b, -X - 0.15, X + 0.15, h, h + 0.22, -Z - 0.15, Z + 0.15, roof);
    else b.tileRoof(w, d, r, roof, { at: [0, h, 0], form, system: 'laconian', detail: 'low', overhang: 0.3, ridge: form === 'gable' ? (w >= d ? 'x' : 'z') : undefined, wall, ...Q });
  });
}

/** A round pot: 24 triangles. */
export function pot(b: Builder, at: Vec3, r = 0.35, color: number = P.terracotta): void {
  return b.loose(() => {
    b.lathe([[r * 0.4, 0], [r, r * 1.3], [r * 0.55, r * 2.3]], color, { at, segs: 6, ...Q });
  });
}

/** Fallen blocks about a point. */
export function fallen(b: Builder, x: number, y: number, z: number, r: number, n: number, color: number, seed = 1, s = 0.4): void {
  const rnd = mulberry32(seed * 53 + 11);
  for (let i = 0; i < n; i++) {
    const a = rnd() * 6.28, d = r * Math.sqrt(rnd()), k = s * (0.6 + rnd() * 0.9);
    b.box(k * 1.5, k, k * 1.1, tint(color, (rnd() - 0.5) * 0.08), { at: [x + Math.cos(a) * d, y - 0.06, z + Math.sin(a) * d], rotY: rnd() * 3, ...Q });
  }
}

// ================================================================ the knoll

/** The hard grey limestone, and the conglomerate of gates. */
export const BOULDER = P.citadelStone;
export const CONGLOMERATE = tint(0xa8987f, 0);
/** Level of the ground inside the ring, and of the top of the wall. */
export const TERRACE = 3;
export const TOP = 6.4;

/** Corners of the ring's outer face that both citadels share, from the front right round the back to the front left. */
export const RING: Pt[] = [[19.5, 1.6], [19.5, -12.6], [14, -19.2], [-13, -19.2], [-20, -10.5], [-20, 8.6]];

export const knollH = (front: (x: number) => number): HeightAt => (x, z) => {
  const zf = front(x), inside = Math.min(18.2 - Math.abs(x), z + 18, zf - z, (18.4 - Math.abs(x)) + (z + 18.4) - 7.2);
  return Math.max(0, Math.min(TERRACE, inside * 1.5));
};

/** The rocky foot of the ring: a sloping strip along the outer faces, given in the same order as `RING`. */
export function foot(b: Builder, pts: Pt[]): void {
  const n = pts.length, M = new Mesh(), up = 0.75, out = 1.3;
  const dir = (i: number): Pt => { const a = pts[i], c = pts[i + 1], l = Math.hypot(c[0] - a[0], c[1] - a[1]); return [-(c[1] - a[1]) / l, (c[0] - a[0]) / l]; };
  const edge = pts.map((p, i): Vec3 => {
    const u = dir(Math.max(0, i - 1)), v = dir(Math.min(n - 2, i)), k = 1 + u[0] * v[0] + u[1] * v[1];
    return [Math.max(-22.6, Math.min(22.6, p[0] + ((u[0] + v[0]) / k) * out)), 0, Math.max(-19.9, p[1] + ((u[1] + v[1]) / k) * out)];
  });
  for (let i = 0; i + 1 < n; i++) {
    const m = Math.max(1, Math.round(Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]) / 2.4));
    const top = (j: number): Vec3 => [pts[i][0] + ((pts[i + 1][0] - pts[i][0]) * j) / m, up * (j % m ? 0.65 + ((j * 7 + i * 3) % 5) * 0.16 : 1), pts[i][1] + ((pts[i + 1][1] - pts[i][1]) * j) / m];
    const low = (j: number): Vec3 => [edge[i][0] + ((edge[i + 1][0] - edge[i][0]) * j) / m, 0.02, edge[i][2] + ((edge[i + 1][2] - edge[i][2]) * j) / m];
    for (let j = 0; j < m; j++) M.quad(low(j), low(j + 1), top(j + 1), top(j));
  }
  M.add(b, mix(P.bathaScrub, P.rendzinaSoil, 0.5));
}

/** One length of boulder wall with a low breast wall of mud brick on top. */
export function boulders(b: Builder, p: Pt, q: Pt, t: number, h: number, o: { seed: number; stones?: number; y?: number; end?: number }): void {
  along(b, p, q, o.y ?? 0, (len) => {
    const w = len + (o.end ?? 0.4);
    b.cyclopean(w, h, t, BOULDER, { at: [(w - len - 0.4) / 2, 0, -t / 2], only: ['+z'], stones: o.stones ?? Math.round(len * h * 0.23), stone: 2.1, course: 1.45, seed: o.seed, top: tint(BOULDER, -0.03), ...Q });
    b.group({ at: [0, 0, -t], rotY: Math.PI }, () => skin(b, -len / 2 + 1, len / 2 - 1, TERRACE, h, 0, BOULDER, { course: 1.1, stone: 1.7, fill: 0.5, seed: o.seed }));
    b.box(len + 0.2, 0.95, 0.75, tint(P.mudbrick, 0.04), { at: [0, h - 0.03, -0.75], ...Q });
  });
  solid(b, p, q, t);
}

/** A flat-roofed block of plastered mud brick on a stone foot. */
export function mudBlock(b: Builder, x0: number, x1: number, z0: number, z1: number, y: number, h: number, wall: number, o: { roof?: boolean; doors?: number[]; band?: number } = {}): void {
  const t = 0.55;
  bx(b, x0 - 0.05, x1 + 0.05, y, y + 0.5, z0 - 0.05, z1 + 0.05, P.fieldStone);
  if (o.roof === false) {
    const M = new Mesh().box(x0, x1, y + 0.5, y + h, z0, z0 + t).box(x0, x0 + t, y + 0.5, y + h, z0 + t, z1 - t).box(x1 - t, x1, y + 0.5, y + h, z0 + t, z1 - t).box(x0, x1, y + 0.5, y + 1.5, z1 - t, z1);
    M.add(b, wall);
  } else {
    bx(b, x0, x1, y + 0.5, y + h, z0, z1, wall);
    bx(b, x0 - 0.3, x1 + 0.3, y + h, y + h + 0.3, z0 - 0.3, z1 + 0.3, tint(P.mudPlaster, -0.05));
    if (o.band !== undefined) bx(b, x0 - 0.04, x1 + 0.04, y + h - 0.75, y + h - 0.45, z0 - 0.04, z1 + 0.04, o.band);
  }
  for (const x of o.doors ?? []) hole(b, x, y + (o.roof === false ? 0 : 0.1), 1, 2, z1, SHADE, P.cedarBeam);
}

/**
 * The hall with a round hearth: porch, anteroom and hall in one line, its porch on +Z. x is its middle, z0 the back
 * wall, z1 the front of the porch. Opened, the roof is left off.
 */
export function megaron(b: Builder, x: number, z0: number, z1: number, y: number, w: number, h: number, wall: number, o: { band?: number; hearth: number }): void {
  const open = b.cutaway, t = 0.65, X = w / 2, zp = z1 - 2.6, za = zp - 2.6, M = new Mesh();
  bx(b, x - X - 0.25, x + X + 0.25, y - 0.5, y + 0.12, z0 - 0.2, z1 + 0.5, P.fieldStone);
  bx(b, x - X + t, x + X - t, y + 0.1, y + 0.16, z0 + t, z1 + 0.2, P.stucco);
  for (const s of [-1, 1]) M.box(x + (s < 0 ? -X : X - t), x + (s < 0 ? -X + t : X), y, y + h, z0, z1);
  M.box(x - X, x + X, y, y + h, z0, z0 + t);
  for (const z of [zp, za]) M.box(x - X, x - 0.8, y, y + h, z - 0.5, z).box(x + 0.8, x + X, y, y + h, z - 0.5, z).box(x - 0.8, x + 0.8, y + 2.4, y + h, z - 0.5, z);
  M.add(b, wall);
  if (o.band !== undefined) {
    const B = new Mesh();
    for (const s of [-1, 1]) B.box(x + s * X - 0.03, x + s * X + 0.03, y + h - 0.8, y + h - 0.45, z0, z1);
    B.add(b, o.band);
  }
  b.megaronHearth(0.8, { at: [x, y, zp], hearth: false, columns: [[-X * 0.36, 2.2], [X * 0.36, 2.2]], h: h - 0.35, shaft: P.frescoRed });
  bx(b, x - X, x + X, y + h - 0.35, y + h, z1 - 0.65, z1, P.cedarBeam);
  const hz = (z0 + t + za - 0.5) / 2;
  if (open) b.megaronHearth(o.hearth, { at: [x, y + 0.12, hz], h: h - 0.2, spacing: o.hearth * 2 + 0.9, shaft: P.frescoRed });
  else {
    bx(b, x - X - 0.35, x + X + 0.35, y + h, y + h + 0.35, z0 - 0.3, z1 + 0.35, tint(P.mudPlaster, -0.04));
    const c = o.hearth + 0.7;
    for (const [i, k] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) bx(b, x + i * c - 0.12, x + i * c + 0.12, y + h + 0.3, y + h + 1.1, hz + k * c - 0.12, hz + k * c + 0.12, P.cedarBeam);
    bx(b, x - c - 0.4, x + c + 0.4, y + h + 1.1, y + h + 1.35, hz - c - 0.4, hz + c + 0.4, tint(P.mudPlaster, -0.02));
  }
  // the throne stood against the right-hand wall in the palaces: here a plain seat
  if (open) bx(b, x + X - t - 0.75, x + X - t - 0.05, y + 0.12, y + 0.75, hz - 0.45, hz + 0.45, P.stucco);
}

// ================================================================ the rock

/** Front of the third line, level of the ward behind it, level of the south-west peak (local +X, back). */
export const LINE = -1.2;
export const WARD = 4.4;
export const PEAK = 7.4;
/** Fronts of the first and second lines. */
export const L1 = 13.4;
export const L2 = 7;

/** Height of the way up, by z. */
export const climb = (z: number): number => {
  const k: Pt[] = [[20, 0], [13, 2.2], [6.5, 3.2], [1, 4.2], [-1.5, WARD]];
  if (z >= 20) return 0;
  for (let i = 0; i + 1 < k.length; i++) if (z >= k[i + 1][0]) return k[i + 1][1] + ((k[i][1] - k[i + 1][1]) * (z - k[i + 1][0])) / (k[i][0] - k[i + 1][0]);
  return WARD;
};

/** The ground of the rock. `ditch`: the dry ditch before the first gate and the made bank beyond it. */
export const rockH = (ditch = false): HeightAt => (x, z) => {
  const rough = (Math.sin(x * 1.9 + z * 0.7) + Math.sin(x * 0.8 - z * 1.7 + 1)) * 0.5, ax = Math.abs(x);
  let h = climb(z);
  // crags to each side of the way up, into which the walls run
  const crag = (cx: number, cz: number, r: number, top: number) => top * Math.max(0, 1 - Math.pow(Math.hypot((x - cx) / r, (z - cz) / (r * 1.25)), 2));
  h = Math.max(h, crag(-20, 4, 7.5, 7.2) + rough * 0.8, crag(19.5, 6, 8, 8) + rough * 0.8);
  if (ax < 4 && z > -1) h = climb(z);
  if (z < LINE - 0.5) h = x > 10.5 && z < -6 ? PEAK : x > 9 && z < -5 ? (WARD + PEAK) / 2 : WARD;
  if (ditch && z > 14 && z < 18) h = 0;
  if (ditch && z >= 18) h = 0;
  else if (ax > 3 && z > 0) h += rough * 0.35 - 0.1;
  const edge = Math.min(1, (23 - ax) / 2, (z + 20) / 2);
  return Math.max(0, h * (edge < 0.99 ? edge * 0.9 : 1));
};

const ROCK = tint(P.citadelStone, 0.01);
const SCRUB = mix(P.summerGrass, P.bathaScrub, 0.45);

/** The rock with its way up, and the trodden ground of the ward. */
export function rock(b: Builder, o: { ditch?: boolean; soft?: number; ward?: number } = {}): void {
  const h = rockH(o.ditch), soft = o.soft ?? SCRUB;
  ground(b, -23, 23, 2, 20, h, soft, ROCK);
  ground(b, -23, 23, -20, 2, h, soft, ROCK);
  if (o.ward !== undefined) bx(b, -20.4, 9, WARD - 0.1, WARD + 0.06, -17.8, LINE - 2, o.ward);
  b.deck(29, 14.6, WARD + 0.06, { at: [-6, 0, -10.6] });
}

/** The way up when it runs straight: from the foot of the plot to the third gate. */
export function straightWay(b: Builder, color: number, from = 20): void {
  const pts: Vec3[] = [];
  for (const z of [20, 13, 6.5, 1, -1.5, -5]) if (z <= from) pts.push([0, climb(z) + 0.07, z]);
  way(b, pts, 3, color);
}

/** The scrub that grows on the rock. */
export function scrub(b: Builder, h: HeightAt, spots: Pt[], seed = 3): void {
  return b.lasting(() => {
    const rnd = mulberry32(seed);
    for (const [x, z] of spots) {
      const r = 0.45 + rnd() * 0.4, g = new THREE.IcosahedronGeometry(r, 0);
      g.scale(1, 0.7, 1);
      g.rotateY(rnd() * 6);
      b.add(g, tint(P.bathaScrub, (rnd() - 0.5) * 0.06), { at: [x, h(x, z) + r * 0.35, z], ...Q });
    }
  });
}

/** The ancient tower of the fourth century BC to the right of the gate: x 2.2 to 7.7. `to` is how high it still stands. */
export const OLD: [number, number, number, number] = [2.2, 7.7, -5.2, 1.6];
export function ancientTower(b: Builder, to: number, o: { whole?: boolean; ruin?: number } = {}): void {
  const [x0, x1, z0, z1] = OLD, y = 3.2, w = x1 - x0, d = z1 - z0;
  b.cyclopean(w, to - y, d, tint(P.citadelStone, 0.04), {
    at: [(x0 + x1) / 2, y, (z0 + z1) / 2], manner: 'polygonal', stone: 1.45, course: 0.95, stones: 92, only: ['+z', '-x', '+x'], seed: 12, ruin: o.ruin, ...Q,
    top: tint(P.citadelStone, -0.04),
  });
  if (to > 11) for (const [x, k] of [[-1.7, 0], [1.7, 0], [0, 1]] as const) hole(b, (x0 + x1) / 2 + x, k ? 9.1 : 9, k ? 0.75 : 0.16, k ? 1.1 : 1.3, z1 + 0.09, SHADE);
}

/** Wall round the sides and back of the ward: outer faces on x = -21 and z = -18.8, as far as the peak. */
export function backWalls(b: Builder, y1: number, color: number, o: CurtainOpts = {}): void {
  curtain(b, [9.5, -18.8], [-21, -18.8], 1.3, 1.6, y1, color, { ...o, seed: 31 });
  curtain(b, [-21, -18.8], [-21, LINE], 1.3, 1.6, y1, color, { ...o, seed: 32 });
  solid(b, [9.5, -18.8], [-21, -18.8], 1.3);
  solid(b, [-21, -18.8], [-21, LINE], 1.3);
}

export interface CastleOpts {
  /** The second line with its gate (1147), and its fine front (about 1700). */
  second?: false | 'old' | 'venetian';
  /** The first line and gate (1420). */
  first?: boolean;
  /** Openings and platforms for guns: 'few' (Ottoman), 'many' (Venetian). */
  guns?: 'few' | 'many';
  /** The ditch before the first gate, its bridge and the bank beyond. */
  ditch?: boolean;
  keep?: boolean;
  /** Doors gone from the gates. */
  empty?: boolean;
}

const MED = tint(P.rubble, 0.0);

/** A gate passage through a wall: opening w x h with its head at the front plane z, d deep, the wall x0..x1, y0..y1. */
function gateway(b: Builder, x0: number, x1: number, y0: number, y1: number, z: number, d: number, color: number, o: { w: number; h: number; arch: boolean; surround: number; leaf?: number; seed: number; surroundW?: number }): void {
  const cx = (x0 + x1) / 2;
  b.archway(x1 - x0, y1 - y0, color, { at: [cx, y0, z - d / 2], open: o.w, openH: o.h, shape: o.arch ? 'round' : 'flat', t: d, ...Q });
  b.group({ at: [cx, 0, 0] }, () => {
    const a = o.w / 2, s = o.surroundW ?? 0.42, r = o.arch ? a : 0, M = new Mesh();
    M.box(-a - s, -a, y0, y0 + o.h - r, z - 0.2, z + 0.09).box(a, a + s, y0, y0 + o.h - r, z - 0.2, z + 0.09);
    if (o.arch) for (let i = 0; i < 8; i++) {
      const p = (k: number, rr: number, e: number): Vec3 => [-Math.cos((k / 8) * Math.PI) * rr, y0 + o.h - a + Math.sin((k / 8) * Math.PI) * rr, z + e];
      M.quad(p(i, a, 0.09), p(i + 1, a, 0.09), p(i + 1, a + s, 0.09), p(i, a + s, 0.09)).quad(p(i, a + s, 0.09), p(i + 1, a + s, 0.09), p(i + 1, a + s, -0.05), p(i, a + s, -0.05)).quad(p(i + 1, a, 0.09), p(i, a, 0.09), p(i, a, -0.4), p(i + 1, a, -0.4));
    }
    M.add(b, o.surround);
    skin(b, x0 - cx, x1 - cx, y0, y1, z, color, { seed: o.seed, gaps: [[-a - s, a + s, y0, y0 + o.h + (o.arch ? s : 0.5)]] });
    if (o.leaf !== undefined) b.sym((k) => b.box(a * 0.98, o.h - r * 0.7, 0.1, o.leaf!, { at: [k * (a - 0.06), y0, z - d + 0.5], rotY: Math.PI / 2 + k * 0.12, ...Q }));
  });
}

/** Everything of the medieval castle that lasts from one age to the next: the three lines, the walls of the ward and the keep. */
export function castle(b: Builder, o: CastleOpts = {}): void {
  const c = MED, dark = tint(P.oakDark, -0.02), many = o.guns === 'many', band = { bands: [2.4, 5], bandH: 0.18 };
  const breast = many ? { crenel: false, breast: 1.15 } : {};
  // ---- the third line: a gate between two square towers, the right-hand one on ancient masonry
  tower(b, -8.7, -2.2, -5.2, 2, 3, 15.4, c, { slits: 9.5, seed: 4, ...band, sides: ['+z', '-x', '+x', '-z'], fill: 0.42 });
  ancientTower(b, 10.6);
  {
    const [x0, x1, z0, z1] = OLD;
    tower(b, x0 + 0.02, x1 - 0.02, z0 + 0.02, z1 - 0.02, 10.6, 13.4, c, { seed: 9, bands: [1.2], bandH: 0.18, crenel: !many, breast: many ? 1.15 : 0.9 });
  }
  gateway(b, -2.2, 2.2, 4.2, 11.8, LINE + 0.6, 4, c, { w: 2, h: 2.9, arch: false, surround: P.porosStone, leaf: o.empty ? undefined : dark, seed: 5, surroundW: 0.5 });
  // the lintel is a row of old marble columns laid flat; over it a blind arch
  b.log(0.2, 3.2, P.marble, { at: [0, 7.1, LINE + 0.62], axis: 'x', segs: 8, ...Q });
  {
    const M = new Mesh(), z = LINE + 0.66;
    for (let i = 0; i < 10; i++) {
      const p = (k: number, r: number): Vec3 => { const a = -0.25 + (k / 10) * (Math.PI + 0.5); return [-Math.cos(a) * r, 8.6 + Math.sin(a) * r * 1.15, z]; };
      M.quad(p(i, 1.35), p(i + 1, 1.35), p(i + 1, 1.65), p(i, 1.65));
    }
    M.add(b, P.brickOrange);
  }
  bx(b, -2.2, 2.2, 11.8, 12.7, LINE + 0.1, LINE + 0.6, c);
  merlons(b, -2.1, 2.1, 12.7, LINE + 0.6, c);
  const line3 = { ...band, ...breast, inner: true, spolia: 1.4, slits: [-3, 3], cannon: many ? [-3.4, 0.4, 3.6] : undefined };
  curtain(b, [-21, LINE], [-8.7, LINE], 2, 3.2, 11.2, c, { ...line3, seed: 6 });
  curtain(b, [7.7, LINE], [21, LINE], 2, 3.2, 11.2, c, { ...line3, seed: 7 });
  backWalls(b, 7.4, c, { fill: 0.4, spolia: 0.7, course: 0.72, stone: 1.3 });
  solid(b, [-21, LINE], [-2.2, LINE], 2);
  solid(b, [2.2, LINE], [21, LINE], 2);
  b.collider(6.5, 7.2, { at: [-5.45, 0, -1.6] });
  b.collider(5.5, 6.8, { at: [4.95, 0, -1.8] });

  // ---- the second line
  if (o.second) {
    const fine = o.second === 'venetian';
    curtain(b, [-18, L2], [-5.4, L2], 1.6, 2.6, 8, c, { seed: 14, cannon: fine ? [-3.5, 0, 3.5] : undefined, crenel: !fine, breast: fine ? 1.15 : 0.9, fill: 0.5 });
    curtain(b, [2.4, L2], [18, L2], 1.6, 2.6, 7.6, c, { seed: 15, cannon: fine ? [-4, 0.5] : undefined, crenel: !fine, breast: fine ? 1.15 : 0.9, fill: 0.5 });
    // the square tower on the left of the way up
    tower(b, -7.6, -2.4, L2 - 3.2, L2 + 1.9, 2.4, fine ? 10.4 : 11, fine ? tint(P.porosStone, -0.03) : c, { slits: 6, seed: 16, fill: 0.5, course: fine ? 0.5 : 0.62, crenel: !fine, breast: fine ? 1.1 : 0.9 });
    if (fine) b.box(5.4, 0.22, 5.3, tint(P.porosStone, 0.05), { at: [-5, 7.4, L2 - 0.65], ...Q });
    gateway(b, -2.4, 2.4, 3.2, 9, L2 + 0.3, 3, fine ? P.porosStone : c, { w: 2.3, h: 3.3, arch: true, surround: fine ? tint(P.porosStone, 0.06) : P.porosStone, leaf: o.empty ? undefined : dark, seed: 17 });
    if (fine) {
      // string course, empty niche and two stone cannon mouths over the arch
      bx(b, -2.4, 2.4, 8.35, 8.55, L2 + 0.25, L2 + 0.5, tint(P.porosStone, 0.06));
      hole(b, 0, 7.15, 1, 0.95, L2 + 0.34, tint(P.porosStone, -0.16), tint(P.porosStone, 0.06));
      b.sym((s) => b.log(0.16, 0.5, tint(P.porosStone, -0.04), { at: [s * 1.6, 7, L2 + 0.4], axis: 'z', segs: 8, ...Q }));
    }
    bx(b, -2.4, 2.4, 9, 9.9, L2 - 0.25, L2 + 0.28, c);
    if (!fine) merlons(b, -2.3, 2.3, 9.9, L2 + 0.28, c);
    solid(b, [-18, L2], [-1.2, L2], 1.6);
    solid(b, [1.2, L2], [18, L2], 1.6);
  }

  // ---- the first line: lower, with a plain vaulted gate and a small round tower
  if (o.first) {
    const y0 = o.ditch ? 0 : 1.2, slits = [-3, 0, 3];
    curtain(b, [-19, L1], [-2.8, L1], 1.4, y0, 5.6, c, { seed: 24, crenel: false, breast: 1.2, fill: 0.5, slits });
    curtain(b, [2.8, L1], [19, L1], 1.4, y0, 5.6, c, { seed: 25, crenel: false, breast: 1.2, fill: 0.5, slits });
    gateway(b, -2.8, 2.8, 2.2, 7, L1 + 0.4, 2.4, c, { w: 2.5, h: 3.1, arch: true, surround: P.porosStone, leaf: o.empty ? undefined : dark, seed: 26 });
    bx(b, -2.8, 2.8, y0, 2.2, L1 - 1.9, L1 + 0.38, c);
    bx(b, -2.8, 2.8, 7, 7.8, L1 - 0.1, L1 + 0.38, c);
    b.cyl(2.3, 6.4 - y0, c, { at: [-11.5, y0, L1 - 0.4], rTop: 2.1, segs: 12, ...Q });
    b.cyl(2.25, 1, tint(c, 0.03), { at: [-11.5, 6.4, L1 - 0.4], segs: 12, ...Q });
    solid(b, [-19, L1], [-1.3, L1], 1.4);
    solid(b, [1.3, L1], [19, L1], 1.4);
    if (o.guns) for (const x of [-7, 7, 11.5]) { b.cyl(0.36, 0.12, P.porosStone, { at: [x, 3.1, L1 + 0.02], rot: [Math.PI / 2, 0, 0], segs: 10, ...Q }); b.cyl(0.2, 0.15, SHADE, { at: [x, 3.1, L1 + 0.03], rot: [Math.PI / 2, 0, 0], segs: 8, ...Q }); }
    if (many) {
      // square bastions over the two ends of the ditch
      for (const s of [-1, 1]) {
        tower(b, s < 0 ? -21 : 16, s < 0 ? -16 : 21, L1 - 3.6, L1 + 0.7, 0, 6.8, P.porosStone, { seed: 40 + s, course: 0.5, stone: 0.95, fill: 0.45, crenel: true, sides: ['+z', '+x', '-x'] });
        b.box(5.2, 0.24, 4.5, tint(P.porosStone, 0.05), { at: [s * 18.5, 5.4, L1 - 1.45], ...Q });
        hole(b, s * 18.5, 5.75, 0.9, 0.9, L1 + 0.7, SHADE);
        b.collider(5, 4.3, { at: [s * 18.5, 0, L1 - 1.45] });
      }
    }
  }
  if (o.ditch) {
    bx(b, -21.5, 21.5, 0, 0.05, L1 + 0.6, 18.1, tint(P.rubble, -0.05));
    // the far lip of the ditch is a built-up bank, along which the road climbs to the bridge
    const lip = tint(P.rubble, -0.03), up: Vec3[] = [[-17, 0.05, 19], [-4, 2.1, 19], [2.2, 2.25, 19]];
    way(b, up, 2, P.cobble, { sides: -0.1 });
    way(b, [[2.2, 2.24, 19], [12, 1.1, 19], [20.5, 0.05, 19]], 1.9, SCRUB, { sides: -0.1, deck: false });
    b.solid(() => b.group({ at: [0, 0, 18.02], rotY: Math.PI }, () => skin(b, -4, 4, 0.1, 2, 0, lip, { seed: 44, fill: 0.7 })));
    bx(b, -1.6, 1.6, 2.06, 2.26, L1 + 0.3, 18.6, P.oakSilver);
    for (const z of [14.8, 16, 17.2]) bx(b, -1.62, 1.62, 1.86, 2.06, z - 0.12, z + 0.12, P.oakDark);
    b.sym((s) => { b.beam([s * 1.5, 3.1, 14], [s * 1.5, 3.1, 18], 0.09, 0.09, P.oakSilver, Q); for (const z of [14, 18]) bx(b, s * 1.5 - 0.3, s * 1.5 + 0.3, 0, 3.5, z - 0.3, z + 0.3, P.porosStone); });
    b.deck(3.2, 5.6, 2.26, { at: [0, 0, 16.2] });
  }
  if (o.keep) keep(b);
}

/** The keep on the south-west peak: 10.4 m square at the foot, a cistern below, two vaulted rooms above, a platform on top. */
export const KEEP = { x: 16.3, z: -13.4, half: 4.9, y: PEAK, top: PEAK + 12 };
export function keep(b: Builder): void {
  const { x, z, half: H, y, top } = KEEP, c = tint(P.porosStone, -0.045), open = b.cutaway, t = 1.6, f1 = y + 5.2;
  const S = new Mesh();
  for (let i = 0; i < 3; i++) S.box(x - H - 0.45 + i * 0.15, x + H + 0.45 - i * 0.15, y - 0.4 + i * 0.4, y + i * 0.4, z - H - 0.45 + i * 0.15, z + H + 0.45 - i * 0.15);
  S.add(b, tint(c, -0.04));
  const W = new Mesh();
  W.box(x - H, x - H + t, y, top, z - H, z + H).box(x - H + t, x + H, y, top, z - H, z - H + t);
  // the front wall, with the door at mid height
  const dx = x - 1.6;
  W.box(x - H, x + H, y, f1, z + H - t, z + H).box(x - H, dx - 0.55, f1 - 0.1, f1 + 2.3, z + H - t, z + H).box(dx + 0.55, x + H, f1 - 0.1, f1 + 2.3, z + H - t, z + H).box(x - H, x + H, f1 + 2.2, top, z + H - t, z + H);
  if (!open) W.box(x + H - t, x + H, y, top, z - H + t, z + H - t);
  else W.box(x + H - t, x + H, y, y + 0.5, z - H + t, z + H - t);
  W.add(b, c);
  const xi = x + H - (open ? 0 : t);
  if (open) {
    bx(b, x - H + t, xi, y, y + 1.6, z - H + t, z + H - t, P.water);
    bx(b, x - H + t, xi, f1 - 0.35, f1, z - H + t, z + H - t, tint(c, 0.03));
    // two barrel vaults side by side over the main floor, seen from their ends
    const a = (H - t) / 2, V = new Mesh(), F = new Mesh(), ys = f1 + 3.4;
    for (const k of [-1, 1]) for (let i = 0; i < 8; i++) {
      const p = (j: number, xx: number): Vec3 => { const u = Math.PI - (j / 8) * Math.PI; return [xx, ys + Math.sin(u) * a * 1.05, z + k * a + Math.cos(u) * (a - 0.15)]; };
      const q = (v: Vec3): Vec3 => [v[0], top - 0.02, v[2]];
      const m = p(i, xi), n = p(i + 1, xi);
      F.quad(n, m, q(m), q(n));
      V.quad(p(i, x - H + t), p(i + 1, x - H + t), n, m);
    }
    V.add(b, tint(P.limewash, -0.06));
    F.add(b, tint(c, 0.02));
    bx(b, x - 2, x + 1.2, f1, f1 + 0.75, z - 0.3 - a, z + 0.3 - a, P.oakSilver);
    b.box(1.1, 1.3, 1.1, tint(c, 0.04), { at: [x - H + t + 0.5, f1, z + a], ...Q });
  }
  bx(b, x - H + 0.5, x + H - 0.5, top - 0.02, top + 0.06, z - H + 0.5, z + H - 0.5, tint(c, -0.06));
  const B = new Mesh();
  B.box(x - H, x + H, top, top + 0.9, z + H - 0.55, z + H).box(x - H, x + H, top, top + 0.9, z - H, z - H + 0.55).box(x - H, x - H + 0.55, top, top + 0.9, z - H + 0.55, z + H - 0.55).box(x + H - 0.55, x + H, top, top + 0.9, z - H + 0.55, z + H - 0.55);
  B.add(b, c);
  (['+z', '+x', '-z', '-x'] as const).forEach((s, i) => b.group({ at: [x, 0, z], rotY: (i * Math.PI) / 2 }, () => {
    merlons(b, -H, H, top + 0.9, H, c, { w: 1.3, gap: 0.75 });
    if (s === '+x' && open) return;
    skin(b, -H, H, y + 0.1, top + 0.9, H, c, { course: 0.55, stone: 0.85, fill: 0.28, seed: 50 + i, gaps: i === 0 ? [[-2.5, -0.7, f1 - 0.2, f1 + 2.8]] : [[-0.3, 0.3, f1 + 1.2, f1 + 2.8]] });
    if (i) hole(b, 0, f1 + 1.4, 0.18, 1.2, H, SHADE);
  }));
  hole(b, dx, f1, 1.1, 2.2, z + H - 0.5, SHADE);
  // steps to the door along the front, from the rampart of the yard
  const T = new Mesh();
  for (let i = 0; i < 12; i++) T.box(dx - 0.9, dx + 0.72 + i * 0.42, y - 0.2, f1 - i * 0.43, z + H, z + H + 1.2);
  T.add(b, tint(c, -0.03));
  // the wall of its own small yard, on the edge of the peak, with a postern
  const q = { fill: 0.4, seed: 60 };
  curtain(b, [9.6, -4.9], [21.4, -4.9], 0.9, WARD, 9.4, c, { ...q, gaps: [[-4.6, -3, 0, 7]] });
  curtain(b, [9.6, -18.8], [9.6, -4.9], 0.9, WARD, 9.4, c, { ...q, seed: 61 });
  along(b, [9.6, -18.8], [9.6, -4.9], 0, () => { hole(b, 3.6, WARD, 1, 2.6, 0, tint(P.oakDark, -0.02), P.porosStone); });
  bx(b, 10, 21, PEAK - 0.05, PEAK + 0.05, -8, -5.6, tint(P.rendzinaSoil, -0.02));
  b.collider(H * 2, H * 2, { at: [x, 0, z] });
  solid(b, [9.6, -4.9], [21.4, -4.9], 0.9);
  solid(b, [9.6, -18.8], [9.6, -4.9], 0.9);
}

/** The ottoman mosque of the ward: a square under one dome, porch on local +Z, minaret on its right-hand corner. */
export const MOSQUE: { at: Vec3; rotY: number } = { at: [3.3, WARD, -13.2], rotY: -0.77 };
export function mosque(b: Builder, o: { ruin?: boolean; restored?: boolean } = {}): void {
  const wall = o.ruin ? tint(P.rubble, 0.03) : P.limewash, a = 2.9, h = 4.2;
  b.group({ at: MOSQUE.at, rotY: MOSQUE.rotY }, () => {
    if (b.cutaway) {
      const M = new Mesh().box(-a, a, 0, h, -a, -a + 0.6).box(-a, -a + 0.6, 0, h, -a + 0.6, a).box(a - 0.6, a, 0, h, -a + 0.6, a).box(-a + 0.6, -0.6, 0, h, a - 0.6, a).box(0.6, a - 0.6, 0, h, a - 0.6, a).box(-0.6, 0.6, 2.2, h, a - 0.6, a);
      M.add(b, wall);
    } else bx(b, -a, a, 0, h, -a, a, wall);
    skin(b, -a, a, 0, h, a, wall, { fill: 0.4, seed: 71, gaps: [[-0.9, 0.9, 0, 2.6]] });
    for (const r of [1, 2, 3]) b.group({ rotY: (r * Math.PI) / 2 }, () => { skin(b, -a, a, 0, h, a, wall, { fill: 0.35, seed: 71 + r, gaps: [[-1.8, 1.8, 1, 2.6]] }); for (const x of [-1.2, 1.2]) hole(b, x, 1.2, 0.6, 1.1, a, SHADE, P.porosStone); });
    hole(b, 0, 0, 1.2, 2.2, a, tint(P.oakDark, -0.03), P.porosStone);
    b.indoDome(2.55, o.ruin ? tint(P.rubble, -0.02) : P.coppi, { at: [0, h, 0], profile: 'hemisphere', rise: 0.8, drum: { h: 0.8, sides: 8, color: wall }, finial: 'none', segs: 14 });
    if (!o.ruin) b.beam([0, h + 2.7, 0], [0, h + 3.6, 0], 0.07, 0.07, P.lead, Q);
    if (!o.ruin) {
      // the covered porch
      b.shed(a * 2, 1.9, 0.9, P.coppi, { at: [0, 2.7, a + 0.95], high: '-z', ...Q });
      for (const x of [-2.6, -0.9, 0.9, 2.6]) b.cyl(0.13, 2.7, P.marble, { at: [x, 0, a + 1.7], segs: 6, ...Q });
    }
    const m: Vec3 = [a + 0.55, 0, a - 0.6], pr = P.porosStone;
    if (o.ruin) { bx(b, m[0] - 0.7, m[0] + 0.7, 0, 3.4, m[2] - 0.7, m[2] + 0.7, pr); b.cyl(0.55, 1.9, pr, { at: [m[0], 3.4, m[2]], segs: 9, ...Q }); }
    else b.minaret(0.75, 13, pr, { at: m, form: 'ottoman', finial: 'crescent', capColor: P.lead, ...Q });
  });
  b.collider(6.6, 6.2, { at: [MOSQUE.at[0], 0, MOSQUE.at[2]], rotY: MOSQUE.rotY });
}
