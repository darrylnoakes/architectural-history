import * as THREE from 'three';
import { P, tint, type Builder } from '@ah/kit';

/*
 * Local helpers for the Tomb and Cemetery lineage.
 *
 * The ground can only slope, so every shaft is dug 2 m wider than its lining all round, and a skin of
 * gravel or paving (`pit`, or `floor` with holes) covers those 2 m.
 */

export type V = [number, number, number];
/** x, y, z of the centre of the base, then w, h, d. */
export type Bx = [number, number, number, number, number, number];
/** x0, x1, z0, z1. */
export type Rect = [number, number, number, number];
export type Frame = (x: number, y: number, z: number) => V;
export interface Hole { x0: number; x1: number; y0: number; y1: number }

const TAU = Math.PI * 2;
export const IDENT: Frame = (x, y, z) => [x, y, z];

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
  /** A box without its underside. */
  box([x, y, z, w, h, d]: Bx, f: Frame = IDENT): void {
    const x0 = x - w / 2, x1 = x + w / 2, y1 = y + h, z0 = z - d / 2, z1 = z + d / 2;
    this.quad(f(x0, y1, z1), f(x1, y1, z1), f(x1, y1, z0), f(x0, y1, z0));
    this.quad(f(x0, y, z1), f(x1, y, z1), f(x1, y1, z1), f(x0, y1, z1));
    this.quad(f(x1, y, z0), f(x0, y, z0), f(x0, y1, z0), f(x1, y1, z0));
    this.quad(f(x1, y, z1), f(x1, y, z0), f(x1, y1, z0), f(x1, y1, z1));
    this.quad(f(x0, y, z0), f(x0, y, z1), f(x0, y1, z1), f(x0, y1, z0));
  }
  /** A flat rectangle facing local +z. */
  flat(x0: number, x1: number, y0: number, y1: number, z: number, f: Frame = IDENT): void {
    this.quad(f(x0, y0, z), f(x1, y0, z), f(x1, y1, z), f(x0, y1, z));
  }
  put(b: Builder, color: number, o?: { mat?: 'matte' | 'glass'; jitter?: boolean; glow?: boolean }): void {
    if (!this.p.length) return;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.computeVertexNormals();
    b.add(g, color, o);
  }
}

/** Bags by colour. */
export class Paint {
  m = new Map<number, Bag>();
  of(c: number): Bag {
    let t = this.m.get(c);
    if (!t) this.m.set(c, (t = new Bag()));
    return t;
  }
  put(b: Builder, o?: { jitter?: boolean }): void { for (const [c, t] of this.m) t.put(b, c, o); }
}

/** Many boxes of one colour in one piece. */
export function boxes(b: Builder, list: readonly Bx[], color: number, o?: { jitter?: boolean; glow?: boolean }): void {
  const B = new Bag();
  for (const x of list) B.box(x);
  B.put(b, color, o);
}

/** Turned by `a` about the vertical: local +z points outward on that side. */
export function turned(a: number, cx = 0, cz = 0): Frame {
  const c = Math.cos(a), s = Math.sin(a);
  return (x, y, z) => [cx + c * x + s * z, y, cz - s * x + c * z];
}

/** A block whose faces lean in, each by its own metres per metre: [left, right, front, back]. */
export function block(T: Bag, [x0, x1, z0, z1]: Rect, y0: number, h: number, [l, r, f, k]: [number, number, number, number]): void {
  const y1 = y0 + h, X0 = x0 + l * h, X1 = x1 - r * h, Z0 = z0 + k * h, Z1 = z1 - f * h;
  T.quad([x0, y0, z1], [x1, y0, z1], [X1, y1, Z1], [X0, y1, Z1]);
  T.quad([x1, y0, z1], [x1, y0, z0], [X1, y1, Z0], [X1, y1, Z1]);
  T.quad([x1, y0, z0], [x0, y0, z0], [X0, y1, Z0], [X1, y1, Z0]);
  T.quad([x0, y0, z0], [x0, y0, z1], [X0, y1, Z1], [X0, y1, Z0]);
  T.quad([X0, y1, Z1], [X1, y1, Z1], [X1, y1, Z0], [X0, y1, Z0]);
}

/** The same in worn mud brick: the top edge rounded off on the sides that lean. */
export function softBlock(T: Bag, [x0, x1, z0, z1]: Rect, y0: number, h: number, L: [number, number, number, number], bevel = 0.3): void {
  const a = h - bevel, e = (v: number) => (v > 0 ? 1.3 : 0);
  block(T, [x0, x1, z0, z1], y0, a, L);
  block(T, [x0 + L[0] * a, x1 - L[1] * a, z0 + L[3] * a, z1 - L[2] * a], y0 + a, bevel, [e(L[0]), e(L[1]), e(L[2]), e(L[3])]);
}

/** A wall face from x0 to x1, h high, leaning back by `bt`, with recesses `deep` metres deep; `back` colours their far side. */
export function faceHoles(T: Bag, R: Bag, back: Bag | null, f: Frame, x0: number, x1: number, h: number, bt: number, holes: readonly Hole[], deep: number): void {
  const p = (x: number, y: number): V => f(x, y, -bt * y), q = (x: number, y: number): V => f(x, y, -deep);
  const strip = (a: number, c: number, y0: number, y1: number) => { if (c - a > 1e-3 && y1 - y0 > 1e-3) T.quad(p(a, y0), p(c, y0), p(c, y1), p(a, y1)); };
  let x = x0;
  for (const o of holes) {
    strip(x, o.x0, 0, h); strip(o.x0, o.x1, 0, o.y0); strip(o.x0, o.x1, o.y1, h);
    R.quad(p(o.x0, o.y0), q(o.x0, o.y0), q(o.x0, o.y1), p(o.x0, o.y1));
    R.quad(q(o.x1, o.y0), p(o.x1, o.y0), p(o.x1, o.y1), q(o.x1, o.y1));
    R.quad(p(o.x0, o.y1), q(o.x0, o.y1), q(o.x1, o.y1), p(o.x1, o.y1));
    if (o.y0 > 0) R.quad(q(o.x0, o.y0), p(o.x0, o.y0), p(o.x1, o.y0), q(o.x1, o.y0));
    back?.quad(q(o.x0, o.y0), q(o.x1, o.y0), q(o.x1, o.y1), q(o.x0, o.y1));
    x = o.x1;
  }
  strip(x, x1, 0, h);
}

/** The outline of a pit about its middle, anticlockwise from above: an oval or a rectangle. */
function outline(w: number, d: number, round: boolean): [number, number][] {
  if (round) return Array.from({ length: 12 }, (_, i) => [(Math.sin((i / 12) * TAU) * w) / 2, (Math.cos((i / 12) * TAU) * d) / 2]);
  const a = w / 2, c = d / 2;
  return [[0, c], [a, c], [a, c / 2], [a, -c / 2], [a, -c], [0, -c], [-a, -c], [-a, -c / 2], [-a, c / 2], [-a, c]];
}

/** The inward faces of a hole. */
export function pitWalls(T: Bag, [cx, cz]: [number, number], pts: readonly [number, number][], y0: number, y1: number): void {
  pts.forEach(([x, z], i) => {
    const [X, Z] = pts[(i + 1) % pts.length];
    T.quad([cx + X, y0, cz + Z], [cx + x, y0, cz + z], [cx + x, y1, cz + z], [cx + X, y1, cz + Z]);
  });
}

/**
 * An open grave or shaft: the ground dug out, the lining, the floor at -depth and a low spread of gravel
 * round the mouth, which hides the slope of the cut and dies away 2.7 m from the edge.
 */
export function pit(b: Builder, at: [number, number], w: number, d: number, depth: number, o: { round?: boolean; wall: number; floor?: number; apron?: number; lift?: number; rotY?: number }): void {
  const pts = outline(w, d, !!o.round), lift = o.lift ?? 0.12, [cx, cz] = at;
  const grow = (m: number): [number, number][] => pts.map(([x, z]) => [x * (1 + (2 * m) / w), z * (1 + (2 * m) / d)]);
  b.group({ at: [cx, 0, cz], rotY: o.rotY }, () => {
    const dug = grow(1.95);
    b.dig(dug, depth + 0.35, { slope: 1.5, color: o.floor ?? P.desertGravel });
    const A = new Bag(), W = new Bag(), F = new Bag();
    const a = grow(2.05), e = grow(2.6).map(([x, z], i) => [x * (1 + 0.06 * hash(i, cx)), z * (1 + 0.06 * hash(i, cz))] as [number, number]);
    const n = pts.length;
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, v = (p: [number, number], y: number): V => [p[0], y, p[1]];
      A.quad(v(a[i], lift), v(a[j], lift), v(pts[j], lift), v(pts[i], lift));
      A.quad(v(e[i], -0.03), v(e[j], -0.03), v(a[j], lift), v(a[i], lift));
      F.tri([0, -depth, 0], v(pts[i], -depth), v(pts[j], -depth));
    }
    pitWalls(W, [0, 0], pts, -depth, lift);
    A.put(b, o.apron ?? P.desertGravel);
    W.put(b, o.wall);
    F.put(b, o.floor ?? tint(o.wall, -0.06));
  });
}

/** A level floor `t` thick, its top at `y`, with rectangular holes in it. */
export function floor(b: Builder, pts: readonly [number, number][], y: number, t: number, color: number, rects: readonly Rect[] = []): void {
  const holes: [number, number][][] = rects.map(([a, c, d, e]) => [[a, -d], [c, -d], [c, -e], [a, -e]]);
  b.extrude(pts.map(([x, z]) => [x, -z]), t, color, { at: [0, y - t / 2, 0], rot: [-Math.PI / 2, 0, 0], holes });
}

/** A low heap of gravel or spoil, oval, w x d and h high. 50 triangles. */
export function heap(T: Bag, w: number, d: number, h: number, [x, y, z]: V, rotY = 0, seed = 0): void {
  const n = 10, f = turned(rotY, x, z), R: [number, number][] = [[1, -0.03], [0.74, 0.5 * h], [0.38, 0.9 * h]];
  const at = (k: number, i: number): V => {
    const m = i % n, a = (m / n) * TAU, g = 1 + (hash(m + seed * 13, k) - 0.5) * 0.2;
    return f((Math.sin(a) * w * R[k][0] * g) / 2, y + R[k][1] * (k ? 0.9 + 0.2 * hash(m, seed + k) : 1), (Math.cos(a) * d * R[k][0] * g) / 2);
  };
  for (let i = 0; i < n; i++) {
    for (let k = 0; k < 2; k++) T.quad(at(k, i), at(k, i + 1), at(k + 1, i + 1), at(k + 1, i));
    T.tri(at(2, i), at(2, i + 1), f(0, y + h, 0));
  }
}

function spin(T: Bag, prof: readonly [number, number][], [x, y, z]: V, n: number): void {
  const p = (k: number, i: number): V => [x + Math.sin((i / n) * TAU) * prof[k][0], y + prof[k][1], z + Math.cos((i / n) * TAU) * prof[k][0]];
  for (let k = 0; k + 1 < prof.length; k++) for (let i = 0; i < n; i++) {
    if (prof[k][0] > 0.001) T.quad(p(k, i), p(k, i + 1), p(k + 1, i + 1), p(k + 1, i));
    else T.tri(p(k, i), p(k + 1, i + 1), p(k + 1, i));
  }
}

/** A Naqada pot: polished red with a black top. */
export function blackTop(B: Paint, r: number, at: V, h = 2.6, n = 7): void {
  spin(B.of(0xa04a34), [[r * 0.4, 0], [r * 0.85, r * h * 0.35], [r, r * h * 0.62]], at, n);
  spin(B.of(0x2f2926), [[r, r * h * 0.62], [r * 0.92, r * h * 0.86], [r * 0.98, r * h], [r * 0.7, r * h * 0.93], [0.001, r * h * 0.8]], at, n);
}

/** A plain jar with a narrow mouth. 60 triangles. */
export function jar(T: Bag, r: number, h: number, at: V, n = 7): void {
  spin(T, [[r * 0.3, 0], [r * 0.95, h * 0.45], [r, h * 0.62], [r * 0.45, h * 0.88], [r * 0.55, h]], at, n);
}

/** The curve of a half-round arch, u across and y up, from the left springing over to the right. */
const arc = (u: number, spring: number, r: number, n = 8): [number, number][] =>
  Array.from({ length: n + 1 }, (_, i) => [u - Math.cos((i / n) * Math.PI) * r, spring + Math.sin((i / n) * Math.PI) * r]);

/** A raised band round an arch on a wall face: from `y` up, clear width w, total height h, `t` wide and `out` proud. */
export function archBand(T: Bag, f: Frame, u: number, y: number, w: number, h: number, t: number, out: number, jambs = true): void {
  const s = y + h - w / 2, I = arc(u, s, w / 2), O = arc(u, s, w / 2 + t);
  if (jambs) { I.unshift([u - w / 2, y]); I.push([u + w / 2, y]); O.unshift([u - w / 2 - t, y]); O.push([u + w / 2 + t, y]); }
  for (let i = 0; i + 1 < I.length; i++) {
    const [a, c, d, e] = [I[i], I[i + 1], O[i + 1], O[i]];
    T.quad(f(a[0], a[1], out), f(c[0], c[1], out), f(d[0], d[1], out), f(e[0], e[1], out));
    T.quad(f(e[0], e[1], out), f(d[0], d[1], out), f(d[0], d[1], 0), f(e[0], e[1], 0));
    T.quad(f(a[0], a[1], 0), f(c[0], c[1], 0), f(c[0], c[1], out), f(a[0], a[1], out));
  }
}

/** A flat round-headed panel on a wall face. */
export function archFlat(T: Bag, f: Frame, u: number, y: number, w: number, h: number, z: number): void {
  const s = y + h - w / 2, I = arc(u, s, w / 2);
  T.flat(u - w / 2, u + w / 2, y, s, z, f);
  for (let i = 0; i + 1 < I.length; i++) T.tri(f(u, s, z), f(I[i + 1][0], I[i + 1][1], z), f(I[i][0], I[i][1], z));
}

/** A grave with a rounded top, its length along local z; with `stone`, an upright headstone at -z. */
export function roundGrave(T: Bag, [x, z]: [number, number], w: number, len: number, h: number, rotY = 0): void {
  const f = turned(rotY, x, z), n = 6;
  const pts: [number, number][] = [[-w / 2, 0], ...Array.from({ length: n + 1 }, (_, i) => [(-Math.cos((i / n) * Math.PI) * w) / 2, h * 0.45 + Math.sin((i / n) * Math.PI) * h * 0.55] as [number, number]), [w / 2, 0]];
  for (let i = 0; i + 1 < pts.length; i++) {
    const [a, y0] = pts[i], [c, y1] = pts[i + 1];
    T.quad(f(a, y0, len / 2), f(c, y1, len / 2), f(c, y1, -len / 2), f(a, y0, -len / 2));
    if (i) { T.tri(f(-w / 2, 0, len / 2), f(c, y1, len / 2), f(a, y0, len / 2)); T.tri(f(-w / 2, 0, -len / 2), f(a, y0, -len / 2), f(c, y1, -len / 2)); }
  }
}

/** An oil lamp: a saucer with a small flame, and its pool of light. */
export function oilLamp(b: Builder, at: V, r = 2.6): void {
  return b.loose(() => {
    b.cyl(0.05, 0.05, P.terracotta, { at, rTop: 0.1, segs: 6, jitter: false });
    b.sphere(0.05, P.windowLit, { at: [at[0], at[1] + 0.09, at[2]], segs: 5, jitter: false });
    b.light(at, r, 0xffa850);
  });
}
