import * as THREE from 'three';
import { P, mix, mulberry32, tint, type Builder, type Vec3 } from '@ah/kit';

/*
 * Small cheap things for the yards, the fields and the roads, and cheap trees for groves. Everything of one colour in
 * a prop is gathered into one piece by `Layers`; no thing here is more than some sixty triangles.
 */

/** A local frame: x to the right, z outward, turned about the vertical. */
export type Fr = (x: number, y: number, z: number) => Vec3;
export const frame = (x0: number, y0: number, z0: number, rotY = 0, s = 1): Fr => {
  const [c, n] = [Math.cos(rotY) * s, Math.sin(rotY) * s];
  return (x, y, z) => [x0 + c * x + n * z, y0 + y * s, z0 - n * x + c * z];
};
export const flat = { jitter: false } as const;
export const rng = (seed: number) => mulberry32(seed);

/** Triangles put together by hand and added as one piece. */
export class Bag {
  private p: number[] = [];
  tri(a: Vec3, b: Vec3, c: Vec3): void {
    this.p.push(...a, ...b, ...c);
  }
  quad(a: Vec3, b: Vec3, c: Vec3, d: Vec3): void {
    this.p.push(...a, ...b, ...c, ...a, ...c, ...d);
  }
  /** A box in a frame, without its underside: 10 triangles. */
  box(f: Fr, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number): void {
    this.quad(f(x0, y0, z1), f(x1, y0, z1), f(x1, y1, z1), f(x0, y1, z1));
    this.quad(f(x1, y0, z0), f(x0, y0, z0), f(x0, y1, z0), f(x1, y1, z0));
    this.quad(f(x1, y0, z1), f(x1, y0, z0), f(x1, y1, z0), f(x1, y1, z1));
    this.quad(f(x0, y0, z0), f(x0, y0, z1), f(x0, y1, z1), f(x0, y1, z0));
    this.quad(f(x0, y1, z1), f(x1, y1, z1), f(x1, y1, z0), f(x0, y1, z0));
  }
  add(b: Builder, color: number, o?: { glow?: boolean }): void {
    if (!this.p.length) return;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.computeVertexNormals();
    b.add(g, color, { jitter: false, ...o });
  }
}

export class Layers {
  private bags = new Map<number, Bag>();
  of(color: number): Bag {
    let t = this.bags.get(color);
    if (!t) this.bags.set(color, (t = new Bag()));
    return t;
  }
  box(color: number, f: Fr, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number): void {
    this.of(color).box(f, x0, x1, y0, y1, z0, z1);
  }
  /** A round heap: rings of [radius, height], its top a point if the last radius is 0. */
  heap(color: number, f: Fr, x: number, z: number, rings: [number, number][], n = 7, squash = 1): void {
    const T = this.of(color);
    const p = (r: number, y: number, i: number): Vec3 => {
      const a = (i / n) * Math.PI * 2;
      return f(x + Math.cos(a) * r, y, z - Math.sin(a) * r * squash);
    };
    for (let k = 0; k + 1 < rings.length; k++)
      for (let i = 0; i < n; i++) {
        const [[r0, y0], [r1, y1]] = [rings[k], rings[k + 1]];
        if (r1 === 0) T.tri(p(r0, y0, i), p(r0, y0, i + 1), f(x, y1, z));
        else if (r0 === 0) T.tri(f(x, y0, z), p(r1, y1, i + 1), p(r1, y1, i));
        else T.quad(p(r0, y0, i), p(r0, y0, i + 1), p(r1, y1, i + 1), p(r1, y1, i));
      }
  }
  add(b: Builder): void {
    for (const [color, t] of this.bags) t.add(b, color);
  }
}

// ------------------------------------------------------------------ trees seen among many others

export type LowTree = 'olive' | 'fruit' | 'oak' | 'pine' | 'umbrella' | 'cypress' | 'bush' | 'plane' | 'poplar' | 'mulberry' | 'willow' | 'lime' | 'elm';
const TRUNK = mix(P.oakDark, P.earth, 0.35);
const LEAF: Record<LowTree, number[]> = {
  olive: [P.olive, tint(P.olive, 0.05), tint(P.olive, -0.05)],
  fruit: [mix(P.leaf, P.olive, 0.25), P.leaf, mix(P.leaf, 0xd9c8b8, 0.2)],
  oak: [mix(P.leafDark, P.olive, 0.2), mix(P.leafDark, P.leaf, 0.35), P.leafDark],
  pine: [mix(P.leafDark, 0x3d5a3a, 0.5), mix(P.leafDark, 0x4a6641, 0.5)],
  umbrella: [mix(P.leafDark, 0x45663a, 0.6), mix(P.leafDark, 0x3d5a3a, 0.5)],
  cypress: [P.cypress, tint(P.cypress, 0.03), tint(P.cypress, -0.03)],
  bush: [mix(P.olive, P.leafDark, 0.35), mix(P.leaf, P.leafDark, 0.5)],
  plane: [mix(P.leaf, P.leafDark, 0.45), mix(P.leaf, P.leafDark, 0.6)],
  poplar: [mix(P.leaf, P.olive, 0.3), mix(P.leaf, P.leafDark, 0.35)],
  mulberry: [mix(P.leaf, P.leafDark, 0.25), P.mulberry],
  willow: [mix(P.leaf, P.olive, 0.55), mix(P.leaf, P.olive, 0.4)],
  lime: [P.leaf, mix(P.leaf, P.leafDark, 0.4)],
  elm: [mix(P.leaf, P.leafDark, 0.5), mix(P.leaf, P.leafDark, 0.35)],
};
/** A tree of some thirty to fifty triangles, h metres high. */
export function lowTree(L: Layers, kind: LowTree, x: number, y: number, z: number, h: number, k: number): void {
  const f = frame(x, y - 0.1, z, k * 6.28);
  const c = LEAF[kind][Math.floor(k * 97) % LEAF[kind].length];
  const trunk = (r: number, top: number, color = TRUNK) => L.heap(color, f, 0, 0, [[r, 0], [r * 0.75, top]], 3);
  if (kind === 'cypress') return void L.heap(c, f, 0, 0, [[0.045 * h, 0.03 * h], [0.09 * h, 0.28 * h], [0.066 * h, 0.7 * h], [0, h]], 6);
  if (kind === 'bush') return void L.heap(c, f, 0, 0, [[0.55 * h, 0], [0.75 * h, 0.45 * h], [0, h]], 6, 0.8);
  if (kind === 'poplar') {
    trunk(0.018 * h, 0.2 * h);
    return void L.heap(c, f, 0, 0, [[0.03 * h, 0.13 * h], [0.105 * h, 0.36 * h], [0.085 * h, 0.72 * h], [0, h]], 6);
  }
  if (kind === 'umbrella') {
    trunk(0.028 * h, 0.72 * h, mix(TRUNK, P.cotto, 0.3));
    return void L.heap(c, f, 0, 0, [[0, 0.64 * h], [0.38 * h, 0.73 * h], [0.3 * h, 0.89 * h], [0, h]], 7);
  }
  if (kind === 'pine') {
    trunk(0.03 * h, 0.5 * h);
    return void L.heap(c, f, 0, 0, [[0, 0.34 * h], [0.25 * h, 0.44 * h], [0, h]], 7);
  }
  if (kind === 'mulberry') {
    trunk(0.05 * h, 0.5 * h);
    return void L.heap(c, f, 0, 0, [[0, 0.4 * h], [0.34 * h, 0.55 * h], [0.3 * h, 0.82 * h], [0, h]], 6);
  }
  if (kind === 'willow') {
    trunk(0.05 * h, 0.4 * h);
    return void L.heap(c, f, 0, 0, [[0.34 * h, 0.16 * h], [0.42 * h, 0.5 * h], [0.26 * h, 0.85 * h], [0, h]], 6);
  }
  if (kind === 'plane' || kind === 'lime') {
    trunk(0.03 * h, 0.4 * h, kind === 'plane' ? mix(0xb9b39a, TRUNK, 0.3) : TRUNK);
    return void L.heap(c, f, 0, 0, [[0, 0.26 * h], [0.33 * h, 0.46 * h], [0.27 * h, 0.8 * h], [0, h]], 6);
  }
  // olive, fruit tree, oak, elm: a trunk, and a crown wider than it is high
  trunk((kind === 'olive' ? 0.06 : 0.035) * h, 0.42 * h);
  L.heap(c, f, 0, 0, [[0, 0.3 * h], [0.42 * h, 0.5 * h], [0.36 * h, 0.8 * h], [0, h]], 6, 0.85);
  }

// ------------------------------------------------------------------ yards and fields

const WOOD = P.oakDark;
const STRAW = mix(P.thatch, P.crop, 0.4);

export const straw = (L: Layers, f: Fr, s = 1): void => L.heap(STRAW, f, 0, 0, [[1.5 * s, 0], [1.3 * s, 0.8 * s], [0, 1.9 * s]], 8);
export const wood = (L: Layers, f: Fr): void => {
  for (let i = 0; i < 3; i++) L.box(tint(WOOD, 0.05 * i), f, -0.9 + i * 0.12, 0.9 - i * 0.1, i * 0.28, (i + 1) * 0.28, -0.4 + i * 0.1, 0.4 - i * 0.08);
};
export const jars = (L: Layers, f: Fr, n: number): void => {
  for (let i = 0; i < n; i++) L.heap(i % 3 ? P.terracotta : tint(P.terracotta, 0.06), f, (i % 3) * 0.6 - 0.6, Math.floor(i / 3) * 0.55, [[0.12, 0], [0.26, 0.32], [0.12, 0.62]], 5);
};
export const stones = (L: Layers, f: Fr, s: number, color: number): void => {
  for (let i = 0; i < 6; i++) L.box(i % 2 ? color : tint(color, -0.04), f, Math.sin(i * 2.4) * s - 0.35, Math.sin(i * 2.4) * s + 0.35, -0.1, 0.25 + (i % 3) * 0.14, Math.cos(i * 1.7) * s - 0.3, Math.cos(i * 1.7) * s + 0.25);
};
export const rubble = (L: Layers, f: Fr, s: number, color: number): void => {
  L.heap(color, f, 0, 0, [[2.4 * s, 0], [1.6 * s, 0.5 * s], [0.6 * s, 0.8 * s], [0, 0.85 * s]], 8, 0.7);
};
/** An awning of matting or cloth on four poles. */
export function awning(L: Layers, f: Fr, w: number, d: number, color: number, h = 2.2): void {
  const [a, c] = [w / 2, d / 2];
  for (const x of [-a, a]) for (const z of [-c, c]) L.box(WOOD, f, x - 0.05, x + 0.05, 0, z > 0 ? h - 0.25 : h + 0.1, z - 0.05, z + 0.05);
  const T = L.of(color);
  const q: Vec3[] = [f(-a - 0.25, h - 0.3, c + 0.3), f(a + 0.25, h - 0.3, c + 0.3), f(a + 0.25, h + 0.15, -c - 0.2), f(-a - 0.25, h + 0.15, -c - 0.2)];
  T.quad(q[0], q[1], q[2], q[3]);
  T.quad(q[3], q[2], q[1], q[0]);
}
/** A pen of low walls of field stone, open at one corner. */
export function pen(L: Layers, f: Fr, w: number, d: number, color: number = P.rubble, h = 0.9): void {
  const [a, c] = [w / 2, d / 2];
  L.box(color, f, -a, a, 0, h, -c, -c + 0.45);
  L.box(tint(color, -0.03), f, -a, -a + 0.45, 0, h * 0.92, -c, c);
  L.box(tint(color, 0.02), f, a - 0.45, a, 0, h * 0.85, -c, c);
  L.box(color, f, -a, a - 1.7, 0, h * 0.8, c - 0.45, c);
}
/** A goat or sheep, nose toward local +Z: thirty triangles. */
export function goat(L: Layers, f: Fr, color: number): void {
  L.box(color, f, -0.14, 0.14, 0.34, 0.68, -0.42, 0.34);
  L.box(color, f, -0.08, 0.08, 0.6, 0.98, 0.3, 0.58);
  for (const s of [-0.3, 0.24]) L.box(tint(color, -0.08), f, -0.12, 0.12, 0, 0.36, s - 0.05, s + 0.05);
}
/** A lorry or pick-up with a load, nose toward local +Z. */
export function lorry(L: Layers, f: Fr, cab: number, load: number, long = 3.4): void {
  L.box(cab, f, -0.95, 0.95, 0.5, 2.1, long / 2, long / 2 + 1.6);
  L.box(P.windowDark, f, -0.85, 0.85, 1.35, 1.9, long / 2 + 1.6, long / 2 + 1.63);
  L.box(P.castIron, f, -0.9, 0.9, 0.45, 0.8, -long / 2 - 0.4, long / 2);
  L.box(load, f, -0.95, 0.95, 0.8, long > 5 ? 3.1 : 1.9, -long / 2 - 0.4, long / 2 - 0.1);
  for (const x of [-0.8, 0.8]) for (const z of [-long / 2 + 0.3, long / 2 + 0.7]) L.box(P.black, f, x - 0.15, x + 0.15, 0, 0.8, z - 0.4, z + 0.4);
}
/** One face of a wheel, looking to +x or -x. */
function wheel(L: Layers, color: number, f: Fr, x: number, y: number, z: number, r: number, s: number, n = 7): void {
  const T = L.of(color);
  const p = (i: number): Vec3 => f(x, y + Math.cos((i / n) * Math.PI * 2) * r, z + Math.sin((i / n) * Math.PI * 2) * r * s);
  for (let i = 1; i + 1 < n; i++) T.tri(p(0), p(i + 1), p(i));
}
/** A car of some forty triangles for the roads, nose toward local +Z. */
export function lowCar(L: Layers, f: Fr, color: number): void {
  L.box(color, f, -0.85, 0.85, 0.3, 0.85, -2.05, 2.05);
  L.box(P.windowDark, f, -0.74, 0.74, 0.85, 1.32, -1.6, 0.85);
  L.box(color, f, -0.7, 0.7, 1.32, 1.42, -1.35, 0.5);
  for (const z of [-1.3, 1.3]) for (const s of [1, -1]) wheel(L, P.black, f, s * 0.87, 0.31, z, 0.31, s);
}
/** A flat cart on two wheels, its shafts forward (+z). */
export function cart(L: Layers, f: Fr, load: number | null): void {
  L.box(WOOD, f, -0.65, 0.65, 0.65, 0.78, -1.2, 1.1);
  for (const s of [1, -1]) for (const t of [1, -1]) wheel(L, tint(WOOD, -0.08), f, s * 0.75, 0.6, -0.05, 0.58, t, 9);
  L.box(tint(WOOD, -0.12), f, -0.82, 0.82, 0.52, 0.66, -0.12, 0.02);
  for (const x of [-0.45, 0.45]) L.box(WOOD, f, x - 0.04, x + 0.04, 0.68, 0.76, 1.1, 2.6);
  if (load !== null) L.box(load, f, -0.6, 0.6, 0.78, 1.45, -1.1, 0.8);
}
/** A street lamp: a gas lantern on an iron post, or a tall steel one with an arm to local +z. */
export function gasLamp(L: Layers, f: Fr): void {
  L.box(P.castIron, f, -0.14, 0.14, 0, 0.5, -0.14, 0.14);
  L.box(P.castIron, f, -0.05, 0.05, 0.5, 3.2, -0.05, 0.05);
  L.heap(P.glass, f, 0, 0, [[0.12, 3.2], [0.24, 3.65]], 4);
  L.heap(P.castIron, f, 0, 0, [[0.28, 3.65], [0, 3.95]], 4);
}
export function steelLamp(L: Layers, f: Fr, h = 7.5): void {
  L.box(P.steel, f, -0.07, 0.07, 0, h, -0.07, 0.07);
  L.box(P.steel, f, -0.04, 0.04, h - 0.1, h, 0, 1.5);
  L.box(0xd9dcd6, f, -0.13, 0.13, h - 0.16, h + 0.02, 1.2, 1.9);
}
/** A hedge along local x. */
export const hedge = (L: Layers, f: Fr, x0: number, x1: number, z: number, h: number, color: number): void => L.box(color, f, x0, x1, -0.1, h, z - 0.35, z + 0.35);
