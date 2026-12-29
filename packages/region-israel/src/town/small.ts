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

// ------------------------------------------------------------------ trees for groves

export type LowTree = 'olive' | 'citrus' | 'almond' | 'fig' | 'oak' | 'pine' | 'gum' | 'cypress' | 'palm' | 'bush' | 'street';
const TRUNK = mix(P.oakDark, P.rendzinaSoil, 0.35);
const LEAF: Record<LowTree, number[]> = {
  olive: [P.oliveLeaf, tint(P.oliveLeaf, 0.05), tint(P.oliveLeaf, -0.05)],
  citrus: [mix(P.leafDark, 0x3f6b2c, 0.5), mix(P.leafDark, 0x4a7632, 0.6)],
  almond: [mix(P.leaf, P.oliveLeaf, 0.4), mix(P.leaf, 0xe9dcd8, 0.25)],
  fig: [mix(P.leaf, P.leafDark, 0.3)],
  oak: [mix(P.leafDark, P.oliveLeaf, 0.35), mix(P.leafDark, P.oliveLeaf, 0.55)],
  pine: [mix(P.leafDark, 0x3d5a3a, 0.5), mix(P.leafDark, 0x4a6641, 0.5)],
  gum: [mix(P.oliveLeaf, P.leafDark, 0.4)],
  cypress: [mix(P.leafDark, 0x24391f, 0.5)],
  palm: [mix(P.leaf, P.oliveLeaf, 0.3)],
  bush: [mix(P.oliveLeaf, P.leafDark, 0.35), P.bathaScrub],
  street: [P.leafDark, mix(P.leaf, P.leafDark, 0.5)],
};
/** A tree of some thirty to fifty triangles, h metres high, for groves and avenues seen among many others. */
export function lowTree(L: Layers, kind: LowTree, x: number, y: number, z: number, h: number, k: number): void {
  const f = frame(x, y - 0.1, z, k * 6.28);
  const c = LEAF[kind][Math.floor(k * 97) % LEAF[kind].length];
  const trunk = (r: number, top: number) => L.heap(TRUNK, f, 0, 0, [[r, 0], [r * 0.75, top]], 4);
  if (kind === 'cypress') return void L.heap(c, f, 0, 0, [[0.05 * h, 0.03 * h], [0.095 * h, 0.3 * h], [0.07 * h, 0.7 * h], [0, h]], 6);
  if (kind === 'bush') return void L.heap(c, f, 0, 0, [[0.55 * h, 0], [0.75 * h, 0.45 * h], [0, h]], 6, 0.8);
  if (kind === 'palm') {
    trunk(0.03 * h, 0.82 * h);
    const T = L.of(c);
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      const [s, t] = [Math.sin(a), Math.cos(a)];
      const p = (r: number, v: number, w: number) => f(s * r + t * w, v, t * r - s * w);
      const [r1, r2] = [0.17 * h, 0.33 * h];
      for (const q of [1, -1]) {
        T.quad(p(0, 0.82 * h, -0.2 * q), p(0, 0.82 * h, 0.2 * q), p(r1, 0.92 * h, 0.4 * q), p(r1, 0.92 * h, -0.4 * q));
        T.tri(p(r1, 0.92 * h, -0.4 * q), p(r1, 0.92 * h, 0.4 * q), p(r2, 0.74 * h, 0));
      }
    }
    return;
  }
  if (kind === 'citrus') {
    trunk(0.03 * h, 0.3 * h);
    return void L.heap(c, f, 0, 0, [[0.3 * h, 0.16 * h], [0.46 * h, 0.5 * h], [0.32 * h, 0.86 * h], [0, h]], 6);
  }
  if (kind === 'pine') {
    trunk(0.03 * h, 0.55 * h);
    L.heap(c, f, 0, 0, [[0, 0.42 * h], [0.27 * h, 0.52 * h], [0.24 * h, 0.72 * h], [0, h]], 7);
    return;
  }
  if (kind === 'gum') {
    L.heap(mix(P.limewashNile, P.rendzinaSoil, 0.35), f, 0, 0, [[0.025 * h, 0], [0.018 * h, 0.6 * h]], 4);
    L.heap(c, f, 0, 0, [[0, 0.34 * h], [0.17 * h, 0.46 * h], [0.2 * h, 0.7 * h], [0.11 * h, 0.92 * h], [0, h]], 6);
    L.heap(tint(c, 0.05), f, 0.12 * h, 0.05 * h, [[0, 0.3 * h], [0.12 * h, 0.4 * h], [0, 0.6 * h]], 5);
    return;
  }
  // olive, almond, fig, oak, street tree: a trunk, and a crown wider than it is high, with a second lump at its side
  trunk((kind === 'olive' ? 0.06 : 0.035) * h, 0.42 * h);
  L.heap(c, f, 0, 0, [[0, 0.3 * h], [0.4 * h, 0.44 * h], [0.42 * h, 0.66 * h], [0.2 * h, 0.92 * h], [0, h]], 6, 0.9);
  L.heap(tint(c, 0.04), f, 0.26 * h, 0.12 * h, [[0, 0.36 * h], [0.26 * h, 0.52 * h], [0, 0.82 * h]], 5);
}
/** How far the crown of a low tree reaches from its trunk, for its height. */
export const crown = (kind: LowTree, h: number): number => h * (({ pine: 0.27, gum: 0.24, cypress: 0.1, palm: 0.33, bush: 0.75 } as Partial<Record<LowTree, number>>)[kind] ?? 0.46);
/** A clump of prickly pear, about 45 triangles. */
export function lowPear(L: Layers, x: number, y: number, z: number, k: number): void {
  for (let i = 0; i < 4; i++) {
    const f = frame(x + Math.sin(i * 2.4 + k * 9) * 0.7, y - 0.05, z + Math.cos(i * 1.9 + k * 7) * 0.7, k * 9 + i * 1.3);
    const h = 0.9 + ((k * 31 + i * 0.37) % 1) * 0.8;
    L.box(i % 2 ? mix(P.leaf, P.oliveLeaf, 0.45) : mix(P.leaf, P.oliveLeaf, 0.7), f, -0.42, 0.42, 0, h, -0.09, 0.09);
  }
}

// ------------------------------------------------------------------ yards and fields

const WOOD = P.oakDark;
const STRAW = mix(P.wheatStubble, P.wheatRipe, 0.4);
const EARTH = mix(P.rendzinaSoil, P.mudPlasterLevant, 0.4);

export const oven = (L: Layers, f: Fr): void => {
  L.heap(EARTH, f, 0, 0, [[0.62, 0], [0.55, 0.5], [0.3, 0.75], [0.18, 0.72]], 7);
  L.box(P.black, f, -0.16, 0.16, 0.05, 0.32, 0.5, 0.62);
};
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
export function pen(L: Layers, f: Fr, w: number, d: number, color: number = P.fieldStone, h = 0.9): void {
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
/** A car of some forty triangles for the roads, nose toward local +Z. */
export function lowCar(L: Layers, f: Fr, color: number): void {
  L.box(color, f, -0.85, 0.85, 0.3, 0.85, -2.05, 2.05);
  L.box(P.windowDark, f, -0.74, 0.74, 0.85, 1.32, -1.6, 0.85);
  L.box(color, f, -0.7, 0.7, 1.32, 1.42, -1.35, 0.5);
  for (const z of [-1.3, 1.3]) L.box(P.black, f, -0.88, 0.88, 0, 0.55, z - 0.3, z + 0.3);
}
/** A flat cart on two wheels, its shafts forward (+z). */
export function cart(L: Layers, f: Fr, load: number | null): void {
  L.box(WOOD, f, -0.65, 0.65, 0.65, 0.78, -1.2, 1.1);
  for (const x of [-0.75, 0.75]) L.box(tint(WOOD, -0.08), f, x - 0.05, x + 0.05, 0.05, 1.15, -0.6, 0.5);
  for (const x of [-0.45, 0.45]) L.box(WOOD, f, x - 0.04, x + 0.04, 0.68, 0.76, 1.1, 2.6);
  if (load !== null) L.box(load, f, -0.6, 0.6, 0.78, 1.45, -1.1, 0.8);
}
/** A plain house of one or two rooms and a flat roof, for the outskirts: 60 triangles. */
export function plainHouse(L: Layers, f: Fr, w: number, d: number, h: number, wall: number, roof: number, up: boolean): void {
  const [a, c] = [w / 2, d / 2];
  L.box(wall, f, -a, a, -0.3, h, -c, c);
  L.box(roof, f, -a + 0.3, a - 0.3, h, h + 0.04, -c + 0.3, c - 0.3);
  for (const [x0, x1, z0, z1] of [[-a, a, c - 0.3, c], [-a, a, -c, -c + 0.3], [-a, -a + 0.3, -c, c], [a - 0.3, a, -c, c]]) L.box(wall, f, x0, x1, h, h + 0.4, z0, z1);
  L.box(WOOD, f, -0.5, 0.5, 0, 1.95, c, c + 0.05);
  L.box(P.windowDark, f, a * 0.45, a * 0.45 + 0.6, 1.5, 2.1, c, c + 0.03);
  if (up) L.box(tint(wall, 0.02), f, -a, -a * 0.1, h, h + 2.5, -c, c * 0.3);
}
