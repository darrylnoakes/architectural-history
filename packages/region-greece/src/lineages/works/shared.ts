import * as THREE from 'three';
import { P, mix, mulberry32, tint, type Builder } from '@ah/kit';

/*
 * Local helpers for the works lineage, the first half after the works of the Israel region. Every stage is a
 * different building, so nothing here has to stay in place from one stage to the next. Small parts of one
 * colour go into a `Bag` and become one piece of the model, which keeps rows of jugs, tiles and barrels light.
 * Whatever a revision adds or takes away is drawn with `jitter: false` after the parts that stay.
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

/** Flat panels on walls as one piece: [x, y, z] bottom centre on the wall, width, height; all face one way. */
export function panes(b: Builder, list: readonly [V, number, number][], facing: Side, color: number, o?: Put & { out?: number }): void {
  const B = new Bag(), e = o?.out ?? 0.06, s = facing[0] === '+' ? 1 : -1;
  for (const [[x, y, z], w, h] of list) {
    if (facing[1] === 'z') B.box(x, y, z + (s * e) / 2, w, h, e);
    else B.box(x + (s * e) / 2, y, z, e, h, w);
  }
  B.put(b, color, o);
}


/** A flat sheet hung or laid between four corners. */
export function sheets(b: Builder, list: readonly [V, V, V, V][], color: number, o: Put = STILL): void {
  const B = new Bag();
  for (const q of list) B.quad(...q);
  B.put(b, color, o);
}

// ---------------------------------------------------------------- walls with real openings

/** An opening in a wall of `walls`: its side, its middle along that side (x or z), width, height, height of the sill. */
export type Gap = [Side, number, number, number, number?];
export interface WallsOpts {
  /** Sides left out. */
  skip?: Side[];
  /** The wall above this height in another material, and its colour. */
  upper?: { from: number; color: number };
  /** Stones drawn on the outer faces of these sides, up to `upper.from` or the top. */
  stones?: Side[];
  stone?: number;
  course?: number;
  /** Share of brick or old marble among the stones, and its colour. */
  fleck?: [number, number];
  /** Colour of a frame of brick or stone round the openings (0.2 m wide). */
  frame?: number;
  seed?: number;
  collide?: boolean;
}

/** Four walls round x0..x1, z0..z1 (outer faces), h high and t thick, pierced by openings one can see through. 10 to 14 triangles a length of wall, 2 a stone. */
export function walls(b: Builder, r: [number, number, number, number], y: number, h: number, t: number, color: number, gaps: readonly Gap[] = [], o: WallsOpts = {}): void {
  const [x0, x1, z0, z1] = r, lo = new Bag(), hi = new Bag(), fr = new Bag(), cut = o.upper ? y + o.upper.from : Infinity;
  const block = (s: Side, a: number, c: number, y0: number, y1: number): void => {
    if (c - a < 0.02 || y1 - y0 < 0.02) return;
    const put = (B: Bag, u: number, v: number) => {
      const m = (a + c) / 2, w = c - a, [bx, bz, bw, bd] = s === '+z' ? [m, z1 - t / 2, w, t] : s === '-z' ? [m, z0 + t / 2, w, t] : s === '+x' ? [x1 - t / 2, m, t, w] : [x0 + t / 2, m, t, w];
      B.box(bx, u, bz, bw, v - u, bd);
      if (u > y + 0.05) B.quad([bx - bw / 2, u, bz - bd / 2], [bx + bw / 2, u, bz - bd / 2], [bx + bw / 2, u, bz + bd / 2], [bx - bw / 2, u, bz + bd / 2]);
    };
    if (y0 < cut) put(lo, y0, Math.min(y1, cut));
    if (y1 > cut) put(hi, Math.max(y0, cut), y1);
  };
  const face = (s: Side, u: number, yy: number, e: number): V => (s === '+z' ? [u, yy, z1 + e] : s === '-z' ? [-u, yy, z0 - e] : s === '+x' ? [x1 + e, yy, -u] : [x0 - e, yy, u]);
  const S: Bag[] = [new Bag(), new Bag(), new Bag()], F = new Bag(), rnd = mulberry32((o.seed ?? 1) * 733 + 5);
  for (const s of ['+z', '-z', '+x', '-x'] as Side[]) {
    if (o.skip?.includes(s)) continue;
    const alongX = s[1] === 'z', a = alongX ? x0 : z0 + t, c = alongX ? x1 : z1 - t, g = gaps.filter((e) => e[0] === s).sort((e, f) => e[1] - f[1]);
    let u = a;
    for (const [, m, w, gh, sill = 0] of g) {
      block(s, u, m - w / 2, y, y + h);
      block(s, m - w / 2, m + w / 2, y, y + sill);
      block(s, m - w / 2, m + w / 2, y + sill + gh, y + h);
      if (o.collide !== false && y < 0.5) wallCollider(b, s, u, m - w / 2, r, t);
      if (o.collide !== false && y < 0.5 && sill > 0.4) wallCollider(b, s, m - w / 2, m + w / 2, r, t);
      if (o.frame !== undefined) {
        const e = 0.2, q = (p0: number, p1: number, q0: number, q1: number) => { const f = s === '-z' || s === '+x' ? -1 : 1; fr.quad(face(s, f * p0, q0, 0.03), face(s, f * p1, q0, 0.03), face(s, f * p1, q1, 0.03), face(s, f * p0, q1, 0.03)); };
        q(m - w / 2 - e, m - w / 2, y + sill, y + sill + gh); q(m + w / 2, m + w / 2 + e, y + sill, y + sill + gh); q(m - w / 2 - e, m + w / 2 + e, y + sill + gh, y + sill + gh + e);
        if (sill > 0) q(m - w / 2 - e, m + w / 2 + e, y + sill - 0.12, y + sill);
      }
      u = m + w / 2;
    }
    block(s, u, c, y, y + h);
    if (o.collide !== false && y < 0.5) wallCollider(b, s, u, c, r, t);
    if (o.stones?.includes(s)) {
      const sw = o.stone ?? 0.8, top = Math.min(h, o.upper?.from ?? h), n = Math.max(1, Math.round(top / (o.course ?? 0.45))), ch = top / n, f = s === '-z' || s === '+x' ? -1 : 1, A = alongX ? x0 : z0, C = alongX ? x1 : z1;
      for (let j = 0; j < n; j++) for (let v = A; v < C - 0.05;) {
        let e = Math.min(C, v + sw * (0.65 + rnd() * 0.75));
        if (C - e < sw * 0.35) e = C;
        const y0 = y + j * ch, k = () => 0.02 + rnd() * 0.05, p0 = v + 0.03, p1 = e - 0.03, m = rnd(), i = Math.floor(rnd() * 3);
        if (!g.some(([, gm, gw, gh, sill = 0]) => p1 > gm - gw / 2 - (o.frame !== undefined ? 0.2 : 0) && p0 < gm + gw / 2 + (o.frame !== undefined ? 0.2 : 0) && y0 + ch > y + sill && y0 < y + sill + gh + (o.frame !== undefined ? 0.2 : 0)))
          (m < (o.fleck?.[0] ?? 0) ? F : S[i]).quad(face(s, f * (p0 + k()), y0 + k(), 0.02), face(s, f * (p1 - k()), y0 + k(), 0.02), face(s, f * (p1 - k()), y0 + ch - k(), 0.02), face(s, f * (p0 + k()), y0 + ch - k(), 0.02));
        v = e;
      }
    }
  }
  lo.put(b, color, STILL);
  hi.put(b, o.upper?.color ?? color, STILL);
  if (o.frame !== undefined) fr.put(b, o.frame, STILL);
  S.forEach((B, i) => B.put(b, tint(color, [0.035, -0.035, 0.012][i]), STILL));
  if (o.fleck) F.put(b, o.fleck[1], STILL);
}
function wallCollider(b: Builder, s: Side, a: number, c: number, [x0, x1, z0, z1]: [number, number, number, number], t: number): void {
  if (c - a < 0.1) return;
  const m = (a + c) / 2;
  if (s[1] === 'z') b.collider(c - a, t, { at: [m, 0, s === '+z' ? z1 - t / 2 : z0 + t / 2] });
  else b.collider(t, c - a, { at: [s === '+x' ? x1 - t / 2 : x0 + t / 2, 0, m] });
}

// ---------------------------------------------------------------- people, pots, sheds, kilns

/** People as plain pegs of cloth with a head: x, y, z, cloth, hair or headcloth, sitting. About 45 triangles each. */
export function people(b: Builder, list: readonly [number, number, number, number, number?, boolean?][]): void {
  return b.loose(() => {
    const by = new Map<number, Bag>(), bag = (c: number): Bag => { let B = by.get(c); if (!B) by.set(c, (B = new Bag())); return B; };
    for (const [x, y, z, cloth, hair = 0x2b2320, sit] of list) {
      const h = sit ? 0.78 : 1.36;
      bag(cloth).turn(x, z, [[sit ? 0.32 : 0.25, y], [sit ? 0.25 : 0.2, y + h * 0.7], [0.1, y + h]], 6);
      bag(0x9a6a4a).turn(x, z, [[0.09, y + h - 0.04], [0.12, y + h + 0.12], [0.1, y + h + 0.2]], 5);
      bag(hair).turn(x, z, [[0.135, y + h + 0.13], [0.1, y + h + 0.28], [0, y + h + 0.3]], 5);
    }
    for (const [c, B] of by) B.put(b, c, STILL);
  });
}

/** Pots with a painted band or two: the body, then bands standing a little proud of it. `bands` are heights as a share of the pot's. */
export function painted(b: Builder, list: readonly V[], prof: P2[], body: number, paint: number, bands: readonly [number, number][], n = 7): void {
  return b.loose(() => {
    pots(b, list, prof, body, { n, vary: 0, jitter: false });
    const B = new Bag(), H = Math.max(...prof.map((p) => p[1])), at = (y: number): number => { for (let i = 0; i + 1 < prof.length; i++) { const [r0, y0] = prof[i], [r1, y1] = prof[i + 1]; if (y >= y0 && y <= y1 && y1 > y0) return r0 + ((r1 - r0) * (y - y0)) / (y1 - y0); } return 0; };
    for (const [x, y, z] of list) for (const [a, c] of bands) B.turn(x, z, [[at(a * H) + 0.012, y + a * H], [at(c * H) + 0.012, y + c * H]], n);
    B.put(b, paint, STILL);
  });
}

/** Posts and beams of an open shed, x0..x1 by z0..z1: `front` and `back` are the heights at +Z and -Z. */
export function frame(b: Builder, r: [number, number, number, number], y: number, front: number, back: number, n: number, color: number, o?: { w?: number; rafters?: number; rows?: ('front' | 'back')[] }): void {
  const [x0, x1, z0, z1] = r, w = o?.w ?? 0.18, L: [V, V, number, number?][] = [], rows = o?.rows ?? ['front', 'back'];
  for (const [k, z, h] of [['front', z1, front], ['back', z0, back]] as const) {
    if (!rows.includes(k)) continue;
    for (let i = 0; i <= n; i++) L.push([[x0 + ((x1 - x0) * i) / n, y, z], [x0 + ((x1 - x0) * i) / n, y + h, z], w]);
    L.push([[x0 - w / 2, y + h - w / 2, z], [x1 + w / 2, y + h - w / 2, z], w]);
  }
  const m = o?.rafters ?? 0;
  for (let i = 0; i <= m && m; i++) L.push([[x0 + ((x1 - x0) * i) / m, y + back + 0.04, z0], [x0 + ((x1 - x0) * i) / m, y + front + 0.04, z1], 0.1]);
  bars(b, L, color, STILL);
}

/** A potter's wheel: a heavy disc close to the ground, with a pot on it, and the potter behind on a stool. */
export function wheel(b: Builder, x: number, y: number, z: number, cloth: number): void {
  new Bag().cyl(x, y, z, 0.1, 0.38, 6).cyl(x, y + 0.38, z, 0.42, 0.09, 12).put(b, P.oak, STILL);
  b.loose(() => { new Bag().turn(x, z, [[0.1, y + 0.47], [0.2, y + 0.65], [0.12, y + 0.8]], 8).put(b, mix(P.mud, P.terracotta, 0.4), STILL); });
  people(b, [[x, y, z - 0.72, cloth, 0x2b2320, true]]);
}

/**
 * A round kiln with a slice of its wall and dome left off at the front right, to look in: the fire room with its
 * short wall, the pierced floor on it and the pots standing for the firing. About 420 triangles.
 */
export function kilnCut(b: Builder, x: number, z: number, d: number, color: number, o: { rot?: number; ware: number; prof: P2[]; fire?: boolean }): void {
  const r = d / 2, t = 0.2, y1 = Math.min(1.1, 0.35 + d * 0.22), top = y1 + d * 0.2, n = 16, open = 5; // sides left out
  const O = new Bag(), I = new Bag(), F = new Bag(), D = new Bag(), E = new Bag();
  b.group({ at: [x, 0, z], rotY: o.rot ?? 0 }, () => {
    const p = (q: number, y: number, i: number): V => { const a = ((i + 0.5) / n) * Math.PI * 2; return [Math.sin(a) * q, y, Math.cos(a) * q]; };
    const dome: P2[] = [[r, top], [r * 0.93, top + d * 0.17], [r * 0.7, top + d * 0.33], [r * 0.3, top + d * 0.42]];
    for (let i = open; i < n; i++) {
      O.quad(p(r + 0.05, 0, i), p(r + 0.05, 0, i + 1), p(r, top, i + 1), p(r, top, i));
      I.quad(p(r - t, 0, i + 1), p(r - t, 0, i), p(r - t, top, i), p(r - t, top, i + 1));
      for (let k = 0; k < 3; k++) {
        const [a, ya] = dome[k], [c, yc] = dome[k + 1];
        O.quad(p(a, ya, i), p(a, ya, i + 1), p(c, yc, i + 1), p(c, yc, i));
        I.quad(p(a - t, ya - t * 0.4, i + 1), p(a - t, ya - t * 0.4, i), p(Math.max(0.05, c - t), yc - t, i), p(Math.max(0.05, c - t), yc - t, i + 1));
      }
      F.tri(p(r - t, y1, i), p(r - t, y1, i + 1), [0, y1, 0]).tri(p(r - t, y1 - 0.14, i), p(r - t, y1 - 0.14, i + 1), [0, y1 - 0.14, 0]);
    }
    for (const i of [open, n]) { // the thickness of the cut
      E.quad(p(r, 0, i), p(r - t, 0, i), p(r - t, top, i), p(r, top, i));
      for (let k = 0; k < 3; k++) E.quad(p(dome[k][0], dome[k][1], i), p(dome[k][0] - t, dome[k][1] - t * 0.4, i), p(Math.max(0.05, dome[k + 1][0] - t), dome[k + 1][1] - t, i), p(dome[k + 1][0], dome[k + 1][1], i));
      E.quad(p(r - t, y1 - 0.14, i), [0, y1 - 0.14, 0], [0, y1, 0], p(r - t, y1, i));
    }
    F.box(-0.05, 0, -r * 0.05, 0.24, y1 - 0.13, r * 1.1); // the short wall under the floor
    for (let i = open + 1; i < n; i += 2) { const q = p(r * 0.6, y1 + 0.012, i); D.quad([q[0] - 0.06, q[1], q[2] + 0.06], [q[0] + 0.06, q[1], q[2] + 0.06], [q[0] + 0.06, q[1], q[2] - 0.06], [q[0] - 0.06, q[1], q[2] - 0.06]); }
    O.put(b, color, STILL); I.put(b, tint(color, -0.09), STILL); F.put(b, tint(color, 0.06), STILL); E.put(b, tint(color, 0.03), STILL); D.put(b, DARK, STILL);
    const w: V[] = [];
    for (let i = open; i < n - 1; i += 2) { const q = p(r * 0.5, y1, i + 0.5); w.push(q); }
    w.push([-0.1, y1, -0.05]);
    pots(b, w, o.prof, o.ware, { n: 6, jitter: false });
    // the stoking tunnel at the back left, away from the cut
    if (o.fire) { const q = p(r * 0.55, 0.03, 12); b.loose(() => { new Bag().cyl(q[0], 0.02, q[2], r * 0.3, 0.14, 7, 0.05).put(b, EMBER, { jitter: false, glow: true }); }); }
  });
}

/** Stacks of split wood or brush: x, z, length along X, depth, height. */
export function fuel(b: Builder, x: number, z: number, w: number, d: number, h: number, color: number = P.oak): void {
  return b.loose(() => {
    const B = new Bag(), rows = Math.max(1, Math.round(h / 0.22)), n = Math.max(2, Math.round(d / 0.26));
    for (let j = 0; j < rows; j++) for (let i = 0; i < n - (j % 2); i++) B.roll(x + 0.08 * Math.sin(i * 3 + j), 0.12 + j * 0.21, z - d / 2 + 0.13 + (i + (j % 2) / 2) * (d / n), 0.12, w * (0.92 + 0.08 * Math.sin(i + j * 2)), 'x', 5);
    B.put(b, color, STILL);
  });
}

/** A lorry 6 m long facing +X in its own frame: the cab, the bed and what it carries. */
export function lorry(b: Builder, x: number, z: number, rotY: number, cab: number, o: { modern?: boolean; load?: number }): void {
  return b.loose(() => {
    b.group({ at: [x, 0, z], rotY }, () => {
      const W = new Bag(), m = !!o.modern;
      for (const u of m ? [2.3, -1.4, -2.4] : [1.9, -1.7]) for (const s of [-0.85, 0.85]) W.roll(u, 0.42, s, 0.42, 0.26, 'z', 8);
      boxes(b, m ? [[2.35, 0.55, 0, 1.5, 2.0, 2.1]] : [[1.0, 0.6, 0, 1.2, 1.55, 1.8], [2.2, 0.6, 0, 1.3, 0.75, 1.2]], cab, STILL);
      boxes(b, m ? [[3.11, 1.5, 0, 0.03, 0.75, 1.8], [2.4, 1.5, 0, 0.9, 0.6, 2.14]] : [[1.0, 1.35, 0, 0.8, 0.5, 1.84], [1.61, 1.35, 0, 0.03, 0.5, 1.5]], DARK, STILL);
      W.box(-0.6, 0.45, 0, m ? 5 : 4.6, 0.16, 1); W.put(b, 0x2f3032, STILL);
      if (m) boxes(b, [[-1.0, 0.7, 0, 4.9, 2.3, 2.3]], P.cladWhite, STILL);
      else { boxes(b, [[-1.3, 0.75, 0, 3.3, 0.12, 2], [-1.3, 0.87, 0.97, 3.3, 0.42, 0.06], [-1.3, 0.87, -0.97, 3.3, 0.42, 0.06], [-2.92, 0.87, 0, 0.06, 0.42, 2]], P.oak, STILL); if (o.load !== undefined) boxes(b, [[-2.2, 0.87, 0, 1.0, 0.9, 1.6], [-0.9, 0.87, 0, 1.2, 0.7, 1.6]], o.load, STILL); }
    });
    b.collider(6, 2.2, { at: [x, 0, z], rotY });
  });
}

/** Broken pieces lying on a `heap` of the same x, z, r and h, and a few beside it. */
export function sherds(b: Builder, x: number, z: number, r: number, h: number, n: number, color: number, o?: { sz?: number; seed?: number; size?: number }): void {
  const rnd = mulberry32((o?.seed ?? 1) * 71 + 3), B = new Bag(), k = o?.size ?? 0.26;
  for (let i = 0; i < n; i++) {
    const a = rnd() * Math.PI * 2, q = 0.15 + rnd() * 0.75, y = q > 0.62 ? ((1 - q) / 0.38) * 0.62 : 0.62 + ((0.62 - q) / 0.4) * 0.33;
    B.box(x + Math.sin(a) * q * r, y * h - 0.02, z + Math.cos(a) * q * r * (o?.sz ?? 1), k * (0.7 + rnd() * 0.6), 0.1, k * (0.5 + rnd() * 0.5));
  }
  B.put(b, color, STILL);
}

/** Panes or shutters standing in the openings of a wall of `walls`, half way through it. */
export function fill(b: Builder, [x0, x1, z0, z1]: [number, number, number, number], y: number, t: number, gaps: readonly Gap[], color: number, bars?: number): void {
  const B = new Bag(), F = new Bag();
  for (const [s, m, w, h, sill = 0] of gaps) {
    const z = s === '+z' ? z1 - t / 2 : z0 + t / 2, x = s === '+x' ? x1 - t / 2 : x0 + t / 2, a = s[1] === 'z', yy = y + sill;
    if (a) B.box(m, yy, z, w, h, 0.08); else B.box(x, yy, m, 0.08, h, w);
    if (bars === undefined) continue;
    if (a) F.box(m, yy, z, 0.08, h, 0.14).box(m, yy + h * 0.62, z, w, 0.08, 0.14); else F.box(x, yy, m, 0.14, h, 0.08).box(x, yy + h * 0.62, m, 0.14, 0.08, w);
  }
  B.put(b, color, STILL);
  if (bars !== undefined) F.put(b, bars, STILL);
}

/** Barrels standing on end: x, y, z of each. Staves and two hoops. */
export function barrels(b: Builder, list: readonly V[], o?: { r?: number; h?: number; color?: number }): void {
  return b.loose(() => {
    const r = o?.r ?? 0.27, h = o?.h ?? 0.72, S = new Bag(), H = new Bag();
    for (const [x, y, z] of list) {
      S.turn(x, z, [[r * 0.84, y], [r, y + h / 2], [r * 0.84, y + h], [0, y + h - 0.03]], 7);
      for (const k of [0.2, 0.72]) H.turn(x, z, [[r * 0.97 + 0.012, y + h * k], [r * 0.97 + 0.012, y + h * (k + 0.08)]], 7);
    }
    S.put(b, o?.color ?? P.oak, STILL); H.put(b, 0x4b4640, STILL);
  });
}

/** The bricks round a half-round arch on a face looking to +Z: middle x, height of the springing, z of the face, radius of the opening. */
export function archBricks(b: Builder, list: readonly [number, number, number, number][], color: number, w = 0.3): void {
  const B = new Bag(), n = 10;
  for (const [x, y, z, r] of list) {
    const p = (q: number, i: number): V => { const a = (i / n) * Math.PI; return [x + Math.cos(a) * q, y + Math.sin(a) * q, z + 0.03]; };
    for (let i = 0; i < n; i++) B.quad(p(r, i), p(r + w, i), p(r + w, i + 1), p(r, i + 1));
    for (const s of [-1, 1]) { const u = s * r, v = s * (r + w), a = x + Math.min(u, v), c = x + Math.max(u, v); B.quad([a, 0, z + 0.03], [c, 0, z + 0.03], [c, y, z + 0.03], [a, y, z + 0.03]); }
  }
  B.put(b, color, STILL);
}
