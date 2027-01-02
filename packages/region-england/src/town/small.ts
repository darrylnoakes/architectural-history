import * as THREE from 'three';
import { P, mulberry32, tint, type Builder, type Vec3 } from '@ah/kit';

/*
 * Small cheap things for the streets and the fields. Everything of one colour in a prop is gathered into one piece
 * by `Layers`.
 */

/** A local frame: x to the right, z outward, turned about the vertical. */
export type Fr = (x: number, y: number, z: number) => Vec3;
export const frame = (x0: number, y0: number, z0: number, rotY = 0): Fr => {
  const [c, n] = [Math.cos(rotY), Math.sin(rotY)];
  return (x, y, z) => [x0 + c * x + n * z, y0 + y, z0 - n * x + c * z];
};
export const rng = (seed: number) => mulberry32(seed);

/** The lit glass of a gas lamp and of an electric one: what is painted so shines at night. */
export const GAS = 0xf2dfa0;
export const ELECTRIC_LIGHT = 0xfff6e2;

/** The ground a hand's breadth higher where it bends, so that paving laid over it in straight pieces is not pierced by it. */
export const crown = (lie: (x: number, z: number) => number, r = 0.9) => (x: number, z: number): number => Math.max(lie(x, z), lie(x + r, z), lie(x - r, z), lie(x, z + r), lie(x, z - r));

/** Triangles put together by hand and added as one piece. */
export class Bag {
  private p: number[] = [];
  tri(a: Vec3, b: Vec3, c: Vec3): void {
    this.p.push(...a, ...b, ...c);
  }
  quad(a: Vec3, b: Vec3, c: Vec3, d: Vec3): void {
    this.p.push(...a, ...b, ...c, ...a, ...c, ...d);
  }
  /** A box in a frame, without its underside: 10 triangles; 8 without its top. */
  box(f: Fr, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, top = true): void {
    this.quad(f(x0, y0, z1), f(x1, y0, z1), f(x1, y1, z1), f(x0, y1, z1));
    this.quad(f(x1, y0, z0), f(x0, y0, z0), f(x0, y1, z0), f(x1, y1, z0));
    this.quad(f(x1, y0, z1), f(x1, y0, z0), f(x1, y1, z0), f(x1, y1, z1));
    this.quad(f(x0, y0, z0), f(x0, y0, z1), f(x0, y1, z1), f(x0, y1, z0));
    if (top) this.quad(f(x0, y1, z1), f(x1, y1, z1), f(x1, y1, z0), f(x0, y1, z0));
  }
  /** `ground`: laid on the ground, and not to be darkened as the foot of a building is. */
  add(b: Builder, color: number, ground = false): void {
    if (!this.p.length) return;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.computeVertexNormals();
    b.add(g, color, { jitter: false, ...(ground ? { shade: false } : {}), ...(color === GAS || color === ELECTRIC_LIGHT ? { glow: true } : {}) });
  }
}

export class Layers {
  private bags = new Map<number, Bag>();
  of(color: number): Bag {
    let t = this.bags.get(color);
    if (!t) this.bags.set(color, (t = new Bag()));
    return t;
  }
  box(color: number, f: Fr, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, top = true): void {
    this.of(color).box(f, x0, x1, y0, y1, z0, z1, top);
  }
  /** A flat face on a front (local +z) or a back. */
  face(color: number, f: Fr, x0: number, x1: number, y0: number, y1: number, z: number, back = false): void {
    if (back) this.of(color).quad(f(x1, y0, z), f(x0, y0, z), f(x0, y1, z), f(x1, y1, z));
    else this.of(color).quad(f(x0, y0, z), f(x1, y0, z), f(x1, y1, z), f(x0, y1, z));
  }
  add(b: Builder, ground = false): void {
    for (const [color, t] of this.bags) t.add(b, color, ground);
  }
}

/** A pitched roof with its gable walls: the ridge runs along x, or along z (`deep`). */
export function roof(L: Layers, f: Fr, x0: number, x1: number, y: number, z0: number, z1: number, h: number, cover: number, wall: number, o: { over?: number; deep?: boolean; thick?: number } = {}): void {
  const g: Fr = o.deep ? (x, u, z) => f(z, u, -x) : f;
  const [a0, a1, c0, c1] = o.deep ? [-z1, -z0, x0, x1] : [x0, x1, z0, z1];
  const v = o.over ?? 0.3;
  const m = (c0 + c1) / 2;
  const k = h / ((c1 - c0) / 2);
  const t = o.thick ?? 0.12;
  const [C, V] = [L.of(cover), L.of(wall)];
  C.quad(g(a0 - v, y - v * k + t, c1 + v), g(a1 + v, y - v * k + t, c1 + v), g(a1 + v, y + h + t, m), g(a0 - v, y + h + t, m));
  C.quad(g(a1 + v, y - v * k + t, c0 - v), g(a0 - v, y - v * k + t, c0 - v), g(a0 - v, y + h + t, m), g(a1 + v, y + h + t, m));
  for (const s of [0, 1]) {
    const [a, w] = s ? [a1 + v, 1] : [a0 - v, -1];
    const q = (u: number, z: number) => g(a, u, z);
    // the edge of the covering
    for (const e of [1, -1]) {
      const p: Vec3[] = [q(y - v * k - 0.06, m + e * ((c1 - c0) / 2 + v)), q(y - v * k + t, m + e * ((c1 - c0) / 2 + v)), q(y + h + t, m), q(y + h - 0.06, m)];
      if (e * w > 0) C.quad(p[3], p[0], p[1], p[2]);
      else C.quad(p[0], p[3], p[2], p[1]);
    }
    const x = s ? a1 : a0;
    if (s) V.tri(g(x, y, c1), g(x, y, c0), g(x, y + h, m));
    else V.tri(g(x, y, c0), g(x, y, c1), g(x, y + h, m));
  }
  // the underside of the eaves, seen from the street
  C.quad(g(a0 - v, y - v * k - 0.06, c1), g(a1 + v, y - v * k - 0.06, c1), g(a1 + v, y - v * k + t, c1 + v), g(a0 - v, y - v * k + t, c1 + v));
  C.quad(g(a1 + v, y - v * k - 0.06, c0), g(a0 - v, y - v * k - 0.06, c0), g(a0 - v, y - v * k + t, c0 - v), g(a1 + v, y - v * k + t, c0 - v));
}

/** A hipped roof, its ridge along x. */
export function hipped(L: Layers, f: Fr, x0: number, x1: number, y: number, z0: number, z1: number, h: number, cover: number, over = 0.35): void {
  const C = L.of(cover);
  const [a, b, c, d] = [x0 - over, x1 + over, z0 - over, z1 + over];
  const r = Math.min((d - c) / 2, (b - a) / 2 - 0.05);
  const m = (c + d) / 2;
  const [p, q] = [f(a + r, y + h, m), f(b - r, y + h, m)];
  C.quad(f(a, y, d), f(b, y, d), q, p);
  C.quad(f(b, y, c), f(a, y, c), p, q);
  C.tri(f(b, y, d), f(b, y, c), q);
  C.tri(f(a, y, c), f(a, y, d), p);
  for (const [u, w, e] of [[a, b, d], [b, a, c]] as const) C.quad(f(u, y - 0.16, e), f(w, y - 0.16, e), f(w, y, e), f(u, y, e));
}

/** A car of some forty triangles, nose toward local +Z. */
export function lowCar(L: Layers, f: Fr, color: number, age: 'thirties' | 'sixties' | 'modern'): void {
  const old = age === 'thirties';
  const w = old ? 0.74 : age === 'sixties' ? 0.78 : 0.88;
  const l = old ? 1.85 : 2.05;
  L.box(color, f, -w, w, 0.3, old ? 1.0 : 0.85, -l, l);
  L.box(P.windowDark, f, -w * 0.86, w * 0.86, old ? 1.0 : 0.85, old ? 1.55 : 1.32, -l * 0.8, old ? 0.35 : 0.85, false);
  L.box(color, f, -w * 0.84, w * 0.84, old ? 1.55 : 1.32, old ? 1.65 : 1.42, -l * 0.72, old ? 0.25 : 0.5);
  for (const z of [-l * 0.64, l * 0.64]) L.box(P.black, f, -w - 0.03, w + 0.03, 0, 0.58, z - 0.3, z + 0.3);
}

const WOOD = P.oak;
/** A cart on two wheels (or four), its shafts forward (+z); `load` is the colour of what lies in it. */
export function cart(L: Layers, f: Fr, load: number | null, wagon = false): void {
  const back = wagon ? -2.2 : -1.2;
  L.box(WOOD, f, -0.7, 0.7, 0.72, 0.86, back, 1.2);
  for (const x of [-0.7, 0.64]) L.box(WOOD, f, x, x + 0.06, 0.86, 1.25, back, 1.2);
  for (const z of wagon ? [-1.6, 0.8] : [-0.1]) for (const x of [-0.82, 0.82]) L.box(tint(WOOD, -0.08), f, x - 0.05, x + 0.05, 0.02, 1.2, z - 0.58, z + 0.58);
  for (const x of [-0.45, 0.45]) L.box(WOOD, f, x - 0.04, x + 0.04, 0.72, 0.8, 1.2, 3);
  if (load !== null) L.box(load, f, -0.62, 0.62, 0.86, 1.6, back + 0.15, 1);
}
/** A horse, nose toward local +Z. */
export function horse(L: Layers, f: Fr, color: number): void {
  L.box(color, f, -0.26, 0.26, 0.85, 1.5, -0.95, 0.75);
  L.box(color, f, -0.14, 0.14, 1.35, 2.15, 0.6, 0.95);
  L.box(color, f, -0.13, 0.13, 1.85, 2.15, 0.9, 1.35);
  for (const x of [-0.18, 0.18]) for (const z of [-0.78, 0.58]) L.box(tint(color, -0.05), f, x - 0.07, x + 0.07, 0, 0.87, z - 0.08, z + 0.08, false);
}
/** A stall with a striped or plain cloth, open to +z. */
export function stall(L: Layers, f: Fr, cloth: number, goods: number, w = 2.6): void {
  const a = w / 2;
  for (const x of [-a, a]) for (const z of [-0.9, 0.9]) L.box(WOOD, f, x - 0.05, x + 0.05, 0, z > 0 ? 2.1 : 2.5, z - 0.05, z + 0.05, false);
  const T = L.of(cloth);
  const q = [f(-a - 0.2, 2.1, 1.3), f(a + 0.2, 2.1, 1.3), f(a + 0.2, 2.55, -1.1), f(-a - 0.2, 2.55, -1.1)] as const;
  T.quad(q[0], q[1], q[2], q[3]);
  T.quad(q[3], q[2], q[1], q[0]);
  L.face(cloth, f, -a - 0.2, a + 0.2, 1.85, 2.1, 1.3);
  L.box(WOOD, f, -a + 0.1, a - 0.1, 0.75, 0.85, -0.5, 0.7);
  L.box(goods, f, -a + 0.25, a - 0.25, 0.85, 1.08, -0.35, 0.55);
}

/** A field hedge, rough along the top, in pieces of some 4 m: about 2 triangles a metre. */
export function roughHedge(L: Layers, lie: (x: number, z: number) => number, pts: readonly (readonly [number, number])[], r: () => number, h = 1.7, colors: readonly number[] = [0x5f8447, 0x6b8f4e, 0x567a42]): void {
  const way: [number, number][] = [];
  for (let i = 0; i + 1 < pts.length; i++) {
    const [[ax, az], [bx, bz]] = [pts[i], pts[i + 1]];
    const n = Math.max(1, Math.round(Math.hypot(bx - ax, bz - az) / 4.2));
    for (let k = i ? 1 : 0; k <= n; k++) way.push([ax + ((bx - ax) * k) / n, az + ((bz - az) * k) / n]);
  }
  const row = way.map(([x, z], i) => {
    const [[ax, az], [bx, bz]] = [way[Math.max(0, i - 1)], way[Math.min(way.length - 1, i + 1)]];
    const l = Math.hypot(bx - ax, bz - az) || 1;
    const [nx, nz] = [(-(bz - az) / l) * (0.75 + r() * 0.35), ((bx - ax) / l) * (0.75 + r() * 0.35)];
    const [y, t] = [lie(x, z), h * (0.75 + r() * 0.5)];
    return { a: [x + nx, y - 0.3, z + nz] as Vec3, t: [x + nx * (r() - 0.5) * 0.6, y + t, z + nz * (r() - 0.5) * 0.6] as Vec3, b: [x - nx, y - 0.3, z - nz] as Vec3 };
  });
  for (let i = 0; i + 1 < row.length; i++) {
    const T = L.of(colors[Math.floor(r() * colors.length)]);
    const [p, q] = [row[i], row[i + 1]];
    T.quad(p.a, q.a, q.t, p.t);
    T.quad(q.b, p.b, p.t, q.t);
  }
  const [s, e] = [row[0], row[row.length - 1]];
  L.of(colors[0]).tri(s.b, s.a, s.t);
  L.of(colors[0]).tri(e.a, e.b, e.t);
}
