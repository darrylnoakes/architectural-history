import * as THREE from 'three';
import { P, mulberry32, tint, type Builder, type Vec3 } from '@ah/kit';

/*
 * Small cheap models for everything that fills the land between the plots of the history: cottages, shop rows, flats,
 * sheds, cars and trees. Whatever has one colour in a prop is gathered into one piece (`Layers`). A house is 30 to 200
 * triangles, a parked car 42, a tree 16 to 46.
 */

/** A local frame: x to the right, z to the front, turned about the vertical. */
export type Fr = (x: number, y: number, z: number) => Vec3;
export const frame = (x0: number, y0: number, z0: number, rotY = 0): Fr => {
  const [c, n] = [Math.cos(rotY), Math.sin(rotY)];
  return (x, y, z) => [x0 + c * x + n * z, y0 + y, z0 - n * x + c * z];
};
export type Rng = () => number;
export const rng = (seed: number): Rng => mulberry32(Math.round(seed * 1000) + 7);
export const pick = <T,>(r: Rng, a: readonly T[]): T => a[Math.floor(r() * a.length) % a.length];
export const between = (r: Rng, a: number, c: number) => a + (c - a) * r();

export class Bag {
  readonly p: number[] = [];
  tri(a: Vec3, b: Vec3, c: Vec3): void {
    this.p.push(...a, ...b, ...c);
  }
  quad(a: Vec3, b: Vec3, c: Vec3, d: Vec3): void {
    this.p.push(...a, ...b, ...c, ...a, ...c, ...d);
  }
}

export class Layers {
  private bags = new Map<number, Bag>();
  of(color: number): Bag {
    let t = this.bags.get(color);
    if (!t) this.bags.set(color, (t = new Bag()));
    return t;
  }
  /** A box standing on something: five faces, 10 triangles. */
  box(color: number, f: Fr, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, top = true): void {
    const T = this.of(color);
    T.quad(f(x0, y0, z1), f(x1, y0, z1), f(x1, y1, z1), f(x0, y1, z1));
    T.quad(f(x1, y0, z0), f(x0, y0, z0), f(x0, y1, z0), f(x1, y1, z0));
    T.quad(f(x1, y0, z1), f(x1, y0, z0), f(x1, y1, z0), f(x1, y1, z1));
    T.quad(f(x0, y0, z0), f(x0, y0, z1), f(x0, y1, z1), f(x0, y1, z0));
    if (top) T.quad(f(x0, y1, z1), f(x1, y1, z1), f(x1, y1, z0), f(x0, y1, z0));
  }
  /** A flat face looking to the front (`side` 0), the right (1), the back (2) or the left (3) of a frame. */
  face(color: number, f: Fr, side: number, at: number, u0: number, u1: number, y0: number, y1: number): void {
    const g: Fr = side === 0 ? (u, y) => f(u, y, at) : side === 1 ? (u, y) => f(at, y, -u) : side === 2 ? (u, y) => f(-u, y, -at) : (u, y) => f(-at, y, u);
    this.of(color).quad(g(u0, y0, 0), g(u1, y0, 0), g(u1, y1, 0), g(u0, y1, 0));
  }
  /** A pitched roof with its ridge along x (or z): two slopes, and the gables in the wall's colour. 12 triangles. */
  gable(roof: number, wall: number, f: Fr, x0: number, x1: number, z0: number, z1: number, y: number, rise: number, alongZ = false, over = 0.35): void {
    const g: Fr = alongZ ? (x, yy, z) => f(z, yy, x) : f;
    const [a0, a1, c0, c1] = alongZ ? [z0, z1, x0, x1] : [x0, x1, z0, z1];
    const m = (c0 + c1) / 2;
    const drop = (over * rise) / ((c1 - c0) / 2);
    const R = this.of(roof);
    const W = this.of(wall);
    const q = (a: Vec3, b: Vec3, c: Vec3, d: Vec3) => (alongZ ? R.quad(d, c, b, a) : R.quad(a, b, c, d));
    for (const t of [0, -0.1]) {
      // (the underside shows at the eaves)
      if (t === 0) {
        q(g(a0 - over, y - drop, c1 + over), g(a1 + over, y - drop, c1 + over), g(a1 + over, y + rise, m), g(a0 - over, y + rise, m));
        q(g(a1 + over, y - drop, c0 - over), g(a0 - over, y - drop, c0 - over), g(a0 - over, y + rise, m), g(a1 + over, y + rise, m));
      }
    }
    const tri = (a: Vec3, b: Vec3, c: Vec3) => (alongZ ? W.tri(c, b, a) : W.tri(a, b, c));
    tri(g(a1, y, c1), g(a1, y, c0), g(a1, y + rise - 0.06, m));
    tri(g(a0, y, c0), g(a0, y, c1), g(a0, y + rise - 0.06, m));
  }
  /** A hipped roof: 6 triangles. */
  hip(roof: number, f: Fr, x0: number, x1: number, z0: number, z1: number, y: number, rise: number, over = 0.45): void {
    const R = this.of(roof);
    const [w, d] = [x1 - x0, z1 - z0];
    const [X0, X1, Z0, Z1] = [x0 - over, x1 + over, z0 - over, z1 + over];
    const [mx, mz] = [(x0 + x1) / 2, (z0 + z1) / 2];
    const k = Math.max(0, (w - d) / 2);
    const j = Math.max(0, (d - w) / 2);
    const [A, B] = k > 0 ? [f(mx - k, y + rise, mz), f(mx + k, y + rise, mz)] : [f(mx, y + rise, mz + j), f(mx, y + rise, mz - j)];
    const [a, b, c, e] = [f(X0, y, Z1), f(X1, y, Z1), f(X1, y, Z0), f(X0, y, Z0)];
    if (k > 0) {
      R.quad(a, b, B, A);
      R.tri(b, c, B);
      R.quad(c, e, A, B);
      R.tri(e, a, A);
    } else {
      R.tri(a, b, A);
      R.quad(b, c, B, A);
      R.tri(c, e, B);
      R.quad(e, a, A, B);
    }
  }
  /** An upright tapering prism of n sides without ends. */
  stem(color: number, a: Vec3, b: Vec3, r0: number, r1: number, n = 4): void {
    const T = this.of(color);
    const c = (p: Vec3, r: number, k: number): Vec3 => [p[0] + Math.sin((k / n) * Math.PI * 2) * r, p[1], p[2] + Math.cos((k / n) * Math.PI * 2) * r];
    for (let k = 0; k < n; k++) T.quad(c(a, r0, k), c(a, r0, k + 1), c(b, r1, k + 1), c(b, r1, k));
  }
  /** A bar between two points, seen from both sides and above: for wires and rails. 4 triangles. */
  wire(color: number, a: Vec3, b: Vec3, t = 0.035): void {
    const T = this.of(color);
    T.quad([a[0], a[1] - t, a[2]], [b[0], b[1] - t, b[2]], [b[0], b[1] + t, b[2]], [a[0], a[1] + t, a[2]]);
    T.quad([b[0], b[1] - t, b[2]], [a[0], a[1] - t, a[2]], [a[0], a[1] + t, a[2]], [b[0], b[1] + t, b[2]]);
  }
  add(b: Builder, o: { jitter?: boolean; glow?: boolean; mat?: 'glass' } = {}): void {
    for (const [color, t] of this.bags) {
      if (!t.p.length) continue;
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(t.p, 3));
      g.computeVertexNormals();
      b.add(g, color, { jitter: false, ...o });
    }
  }
}

// ------------------------------------------------------------------ trees

const LEAF = [0x5f8a48, 0x6b9450, 0x54803f, 0x769c55];
const BARK = 0x5f4e3e;

/** A ball of leaves: 20 triangles, its corners pushed about. */
function ball(T: Bag, r: Rng, x: number, y: number, z: number, rx: number, ry: number): void {
  const n = 5;
  const turn = r() * 6.28;
  const ring = (h: number, w: number, o: number): Vec3[] =>
    Array.from({ length: n }, (_, k): Vec3 => {
      const a = turn + ((k + o) / n) * 6.283;
      const q = w * (0.84 + r() * 0.3);
      return [x + Math.sin(a) * rx * q, y + h * ry, z + Math.cos(a) * rx * q];
    });
  const lo = ring(-0.28, 1, 0);
  const hi = ring(0.46, 0.8, 0.5);
  const top: Vec3 = [x + (r() - 0.5) * rx * 0.3, y + ry, z + (r() - 0.5) * rx * 0.3];
  const foot: Vec3 = [x, y - ry * 0.8, z];
  for (let k = 0; k < n; k++) {
    const e = (k + 1) % n;
    T.tri(lo[k], lo[e], hi[k]);
    T.tri(lo[e], hi[e], hi[k]);
    T.tri(hi[k], hi[e], top);
    T.tri(lo[e], lo[k], foot);
  }
}

/** The tops of a wood seen from afar: 20 triangles. */
export const canopy = (L: Layers, r: Rng, x: number, y: number, z: number, w: number, h: number): void => ball(L.of(pick(r, [0x5f8a4c, 0x6a9455, 0x557f48])), r, x, y + h * 0.35, z, w, h);

/**
 * A tree: `camphor` a broad dark crown (46), `round` one ball on a bole (26), `willow` a drooping skirt (34), `pine` two
 * flat layers (18), `redwood` a slim cone (the metasequoia of the roads and canals since the 1970s, 24), `bush` (20),
 * `mulberry` a pollard (26), `plum` a small orchard tree (26), `bamboo` a clump of leaning stems with one plume (30).
 */
export type TreeSort = 'camphor' | 'round' | 'willow' | 'pine' | 'redwood' | 'bush' | 'mulberry' | 'plum' | 'bamboo';
const cone = (L: Layers, color: number, x: number, y0: number, y1: number, z: number, w: number, n: number, turn: number): void => {
  const T = L.of(color);
  const p = (k: number): Vec3 => [x + Math.sin(turn + (k / n) * 6.2832) * w, y0, z + Math.cos(turn + (k / n) * 6.2832) * w];
  for (let k = 0; k < n; k++) T.tri(p(k), p(k + 1), [x, y1, z]);
};
export function tree(L: Layers, r: Rng, sort: TreeSort, x: number, y: number, z: number, h: number, color?: number): void {
  const T = (c: number) => L.of(color ?? c);
  const turn = r() * 6.28;
  const lean = (r() - 0.5) * h * 0.05;
  switch (sort) {
    case 'bush':
      return ball(T(pick(r, LEAF)), r, x, y + h * 0.4, z, h * 0.62, h * 0.55);
    case 'pine':
      L.stem(0x6f5744, [x, y - 0.3, z], [x + lean, y + h * 0.8, z], h * 0.028, h * 0.014, 3);
      cone(L, pick(r, [0x3f6242, 0x486a46]), x + lean, y + h * 0.42, y + h * 0.78, z, h * 0.3, 6, turn);
      return cone(L, pick(r, [0x3f6242, 0x527552]), x + lean, y + h * 0.66, y + h, z, h * 0.22, 6, turn + 0.5);
    case 'redwood':
      L.stem(0x7a5a46, [x, y - 0.3, z], [x, y + h * 0.3, z], h * 0.022, h * 0.018, 3);
      // (feathery sprays: three steep cones, each a little out of line with the next)
      for (const [a, b, w] of [[0.1, 0.58, 0.15], [0.3, 0.8, 0.125], [0.54, 1, 0.085]]) cone(L, pick(r, [0x6a9450, 0x759d58, 0x628b4b]), x + lean * b, y + h * a, y + h * b, z, h * w, 6, turn + b * 3);
      return;
    case 'bamboo': {
      const c = pick(r, [0x7f9f4c, 0x8cab58, 0x6f9244]);
      for (let k = 0; k < 4; k++) {
        const a = turn + k * 1.57 + r();
        const [u, v] = [Math.sin(a), Math.cos(a)];
        const q = h * (0.75 + r() * 0.35);
        const [ax, az] = [x + u * h * 0.1, z + v * h * 0.1];
        const [bx, bz] = [x + u * h * 0.26, z + v * h * 0.26];
        L.wire(0x8f9f58, [ax, y - 0.1, az], [bx, y + q * 0.8, bz], 0.05);
        ball4(T(c), r, x + u * h * 0.2, y + q * 0.72, z + v * h * 0.2, h * 0.2, q * 0.36);
      }
      return;
    }
    case 'willow': {
      L.stem(BARK, [x, y - 0.3, z], [x + lean * 2, y + h * 0.6, z], h * 0.034, h * 0.024, 3);
      const c = pick(r, [0x86a854, 0x91b05c, 0x7a9d4c]);
      const n = 6;
      const ring = (yy: number, w: number): Vec3[] => Array.from({ length: n }, (_, k): Vec3 => [x + lean * 2 + Math.sin(turn + (k / n) * 6.2832) * w * (0.85 + r() * 0.3), yy, z + Math.cos(turn + (k / n) * 6.2832) * w * (0.85 + r() * 0.3)]);
      const [a, b, d] = [ring(y + h * 0.26, h * 0.36), ring(y + h * 0.72, h * 0.34), ring(y + h * 0.9, h * 0.16)];
      const Q = T(c);
      for (let k = 0; k < n; k++) {
        const e = (k + 1) % n;
        // (the skirt is notched, as strands hang)
        Q.tri([(a[k][0] + a[e][0]) / 2, a[k][1], (a[k][2] + a[e][2]) / 2], b[e], b[k]);
        Q.quad(b[k], b[e], d[e], d[k]);
        Q.tri(d[k], d[e], [x + lean * 2, y + h, z]);
      }
      return;
    }
    case 'camphor': {
      const c = pick(r, [0x4f7d3c, 0x5a8843, 0x477338]);
      L.stem(BARK, [x, y - 0.3, z], [x + lean, y + h * 0.5, z], h * 0.045, h * 0.03, 4);
      ball(T(c), r, x + lean, y + h * 0.66, z, h * 0.42, h * 0.32);
      const a = r() * 6.28;
      return ball(T(c), r, x + Math.sin(a) * h * 0.25, y + h * 0.52, z + Math.cos(a) * h * 0.25, h * 0.28, h * 0.2);
    }
    default: {
      const low = sort !== 'round';
      L.stem(BARK, [x, y - 0.3, z], [x + lean, y + h * (low ? 0.4 : 0.52), z], h * 0.032, h * 0.02, 3);
      return ball(T(sort === 'mulberry' ? pick(r, [0x7ba24a, 0x86ad52]) : pick(r, LEAF)), r, x + lean, y + h * 0.66, z, h * (low ? 0.42 : 0.31), h * (low ? 0.32 : 0.36));
    }
  }
}

/** Eight faces: a plume of leaves. */
function ball4(T: Bag, r: Rng, x: number, y: number, z: number, rx: number, ry: number): void {
  const a = r() * 6.28;
  const p = Array.from({ length: 4 }, (_, k): Vec3 => [x + Math.sin(a + k * 1.5708) * rx, y, z + Math.cos(a + k * 1.5708) * rx]);
  for (let k = 0; k < 4; k++) {
    T.tri(p[k], p[(k + 1) % 4], [x, y + ry, z]);
    T.tri(p[(k + 1) % 4], p[k], [x, y - ry, z]);
  }
}

// ------------------------------------------------------------------ houses, each facing +z of its frame

const GLASS = P.windowDark;
// (the kit lights its dark panes at night, here and there)
const TILE = [0x4b5054, 0x555a5d, 0x444a4f];
const WHITE = [0xeeede6, 0xe3e0d5, 0xd5d2c6, 0xe9e6dc];
const WOOD = [0x6b4c38, 0x5d4333, 0x7a5840];

export type HouseSort = 'hut' | 'cottage' | 'shop' | 'box' | 'villa' | 'brickrow' | 'slab' | 'tower' | 'office' | 'shed' | 'greenhouse' | 'square' | 'carpark' | 'beds';
/** The ground each takes, width and depth. */
export const LOT: Record<HouseSort, [number, number]> = {
  hut: [10, 9], cottage: [12, 9], shop: [5, 11], box: [12, 11], villa: [14, 13], brickrow: [34, 8], slab: [40, 18], tower: [30, 24], office: [34, 24], shed: [28, 18], greenhouse: [7, 32], square: [24, 18], carpark: [26, 17], beds: [20, 14],
};

/** A roof of grey tile between two gable walls that end flush with it, with a dark ridge. */
function tiled(L: Layers, f: Fr, x0: number, x1: number, z0: number, z1: number, y: number, rise: number, wall: number, tile: number): void {
  L.gable(tile, wall, f, x0, x1, z0, z1, y, rise, false, 0.4);
  const m = (z0 + z1) / 2;
  L.box(tint(tile, -0.05), f, x0 - 0.2, x1 + 0.2, y + rise - 0.06, y + rise + 0.18, m - 0.14, m + 0.14);
}

/** Paving laid in front of a building, with a low hedge at its outer edge. */
function paved(L: Layers, f: Fr, x0: number, x1: number, z0: number, z1: number): void {
  L.of(0xb3b0a6).quad(f(x0, 0.05, z1), f(x1, 0.05, z1), f(x1, 0.05, z0), f(x0, 0.05, z0));
  for (const [a, b] of [[x0, -3], [3, x1]]) L.box(0x58803f, f, a, b, 0, 0.8, z1 - 0.9, z1);
}

/** Draw a house; `y` is its storeys' doing. Returns how high it is. */
export function house(L: Layers, f: Fr, sort: HouseSort, r: Rng): void {
  const win = (side: number, at: number, u: number, y: number, w = 0.9, h = 1.1) => L.face(GLASS, f, side, at + 0.03, u - w / 2, u + w / 2, y, y + h);
  switch (sort) {
    case 'hut': {
      const wall = pick(r, [0x9a7d5c, 0xa58a66, 0x8d7352]);
      L.box(wall, f, -4, 4, -0.2, 2.2, -2.6, 2.4, false);
      L.gable(pick(r, [P.thatch, P.thatchOld, 0xb09858]), wall, f, -4, 4, -2.6, 2.4, 2.1, 2.3, false, 0.7);
      L.face(0x463629, f, 0, 2.44, -0.6, 0.5, 0, 1.9);
      win(0, 2.4, -2.4, 0.9, 0.8, 0.7);
      return;
    }
    case 'cottage': {
      const wall = pick(r, WHITE);
      const tall = r() < 0.35;
      const h = tall ? 5.2 : 3;
      const w = tall ? 4.4 : 5.2;
      L.box(0x8a8d8c, f, -w - 0.05, w + 0.05, -0.2, 0.45, -3.1, 3.05, false);
      L.box(wall, f, -w, w, 0.4, h, -3, 3, false);
      tiled(L, f, -w, w, -3, 3, h, 1.9, wall, pick(r, TILE));
      L.face(0x4a382c, f, 0, 3.04, -0.75, 0.75, 0, 2.2);
      for (const u of [-w * 0.6, w * 0.6]) win(0, 3, u, 1, 1.2, 1.1);
      if (tall) for (const u of [-w * 0.6, 0, w * 0.6]) win(0, 3, u, 3.5, 1.1, 1);
      win(2, 3, r() * 3 - 1.5, 1.3, 0.8, 0.7);
      return;
    }
    case 'shop': {
      // a shop house four metres wide: open boards below, a lattice above, its neighbour's wall on each side
      const wall = pick(r, WHITE);
      const wood = pick(r, WOOD);
      const h = r() < 0.75 ? 5.6 : 3.4;
      // (the stone flags before the shop, under the edge of the street's pavement)
      L.of(pick(r, [0xa8a498, 0xa19d92])).quad(f(-2.52, 0.025, 8.1), f(2.52, 0.025, 8.1), f(2.52, 0.025, 4.5), f(-2.52, 0.025, 4.5));
      L.box(wall, f, -2.5, 2.5, -0.2, h, -5.2, 4.6, false);
      L.face(wood, f, 0, 4.64, -2.4, 2.4, 0.1, h - 0.1);
      L.face(0x2b241f, f, 0, 4.68, -1.9, 1.9, 0.3, 2.3);
      const T = pick(r, TILE);
      if (h > 4) {
        L.of(T).quad(f(-2.5, 2.55, 5.6), f(2.5, 2.55, 5.6), f(2.5, 3.1, 4.6), f(-2.5, 3.1, 4.6));
        for (const u of [-1.2, 1.2]) L.face(P.paperWindow, f, 0, 4.68, u - 0.95, u + 0.95, 3.6, 4.9);
      }
      tiled(L, f, -2.5, 2.5, -5.2, 4.6, h, 2.3, wall, T);
      win(2, 5.2, 0, 1.4);
      return;
    }
    case 'box': {
      // the farmer's house of the 1980s: two storeys of plain brick, rendered or tiled in front, with a balcony
      const wall = pick(r, [0xd9d4c8, 0xe7e4dc, 0xc9c4b6, 0xcfd6d3]);
      L.box(wall, f, -5, 5, -0.2, 6.2, -4, 4, false);
      L.face(0xbfc0b8, f, 0, 4.03, -5, 5, 2.9, 3.2);
      L.box(0xdcdad2, f, -4.9, 1.8, 2.95, 3.9, 4, 5, true);
      for (const y of [0.9, 4]) for (const u of [-3.4, -0.4, 3.2]) win(0, 4, u, y, 1.5, 1.4);
      L.face(0x6a4a3a, f, 0, 4.05, 1.2, 2.3, 0, 2.2);
      for (const y of [1, 4]) win(2, 4, 0, y, 1.3, 1.2);
      if (r() < 0.6) tiled(L, f, -5, 5, -4, 4, 6.2, 1.9, wall, pick(r, [...TILE, 0x8a4a3a]));
      else L.of(0x9a9a92).quad(f(-5, 6, 4), f(5, 6, 4), f(5, 6, -4), f(-5, 6, -4));
      return;
    }
    case 'villa': {
      const wall = pick(r, [0xe9e4d6, 0xdccdb0, 0xe7d9c4, 0xf0eee8]);
      const roof = pick(r, [0x9a4a36, 0x46607c, 0x7f3a30, 0x51565c]);
      L.box(wall, f, -5.4, 5.4, -0.2, 9.2, -4.6, 4.2, false);
      L.hip(roof, f, -5.4, 5.4, -4.6, 4.2, 9.2, 2.3, 0.6);
      L.box(wall, f, -5.4, -1.2, -0.2, 6.2, 4.2, 5.8, false);
      L.hip(roof, f, -5.4, -1.2, 4.2, 5.8, 6.2, 0.9, 0.3);
      for (const y of [0.9, 4, 7]) for (const u of [0.6, 3.6]) win(0, 4.2, u, y, 1.7, 1.5);
      for (const y of [0.9, 4]) win(0, 5.8, -3.3, y, 2.2, 1.6);
      for (const s of [1, 3]) for (const y of [0.9, 4, 7]) win(s, 5.4, 0, y, 1.5, 1.4);
      return;
    }
    case 'brickrow': {
      const wall = pick(r, [0x9c6a58, 0x8f8f8a, 0xa67462]);
      L.box(wall, f, -16, 16, -0.2, 3, -3, 3, false);
      tiled(L, f, -16, 16, -3, 3, 3, 1.7, wall, pick(r, [0x8a4b3b, 0x5a5e60]));
      for (let i = 0; i < 8; i++) {
        const u = -14 + i * 4;
        L.face(pick(r, [0x4d6a5c, 0x6a4a3a, 0x44596c]), f, 0, 3.03, u - 0.45, u + 0.45, 0, 2.1);
        win(0, 3, u + 1.5, 1, 1, 1.1);
      }
      return;
    }
    case 'slab': {
      // a block of flats: six floors, two staircases, balconies glazed in by the people who live there
      const n = 6;
      const h = n * 2.9 + 0.6;
      const wall = pick(r, [0xd8d3c5, 0xcfc4b2, 0xe2d8c6, 0xc9cdc9]);
      L.box(wall, f, -18, 18, -0.2, h, -5.4, 5, false);
      for (const u of [-9, 9]) L.box(pick(r, [0xb7bdb9, 0xc8b49a]), f, u - 1.5, u + 1.5, 0, h + 1.8, -6, -5.4, true);
      for (const u of [-14.6, -4.4, 4.4, 14.6]) {
        L.box(tint(wall, -0.06), f, u - 2.6, u + 2.6, 0, h - 0.4, 5, 6.2, true);
        for (let i = 0; i < n; i++) L.face(P.glassDark, f, 0, 6.24, u - 2.4, u + 2.4, 1.1 + i * 2.9, 2.6 + i * 2.9);
      }
      for (let i = 0; i < n; i++) for (const u of [-14, -5, 5, 14]) L.face(GLASS, f, 2, 5.44, u - 1.5, u + 1.5, 1 + i * 2.9, 2.3 + i * 2.9);
      L.of(0xa3a39c).quad(f(-18, h - 0.1, 5), f(18, h - 0.1, 5), f(18, h - 0.1, -5.4), f(-18, h - 0.1, -5.4));
      for (const u of [-16, 3]) L.box(0xcfd3d6, f, u, u + 1.6, h, h + 1.2, -2, 0);
      paved(L, f, -18, 18, 5, 8.8);
      return;
    }
    case 'tower': {
      const n = 22 + Math.floor(r() * 9);
      const h = n * 3;
      const wall = pick(r, [0xd9d2c4, 0xcbb9a2, 0xe2ded4, 0xb9a48c]);
      L.box(wall, f, -12, 12, -0.2, h, -6.5, 6.5, true);
      L.box(tint(wall, 0.05), f, -4, 4, 0, h + 4, -8, 8, true);
      paved(L, f, -14, 14, 8, 11.8);
      // bays of windows from top to bottom, cut by the bands of the floors
      for (const s of [0, 2]) for (const u of [-9.6, -6.2, 6.2, 9.6]) for (let i = 0; i < n; i += 2) L.face(P.glassDark, f, s, 6.54, u - 1.2, u + 1.2, 1 + i * 3, 5.4 + i * 3);
      for (const s of [0, 2]) for (let i = 0; i < n; i += 2) L.face(P.glassDark, f, s, 8.04, -2.6, 2.6, 1 + i * 3, 5.4 + i * 3);
      return;
    }
    case 'office': {
      // offices of the new century: bands of glass and stone on a taller ground floor
      const n = 5 + Math.floor(r() * 8);
      const stone = pick(r, [0xd4d6d4, 0xb9b2a6, 0xe6e6e2, 0x9ea6aa]);
      const h = 5 + n * 3.8;
      const w = 13;
      L.box(stone, f, -w, w, -0.2, h, -8, 6, true);
      for (let i = 0; i < n; i++) for (const s of [0, 1, 2, 3]) {
        const at = s === 0 ? 6 : s === 2 ? 8 : w;
        L.face(pick(r, [P.glassDark, P.glassBlue]), f, s, at + 0.05, s % 2 ? (s === 1 ? -5.6 : -7.6) : -w + 0.5, s % 2 ? (s === 1 ? 7.6 : 5.6) : w - 0.5, 5.6 + i * 3.8, 8.2 + i * 3.8);
      }
      L.face(P.glassDark, f, 0, 6.05, -w + 1, w - 1, 0.3, 4.4);
      L.box(0xe9e9e6, f, -5, 5, 4.2, 4.6, 6, 9.4);
      L.box(0x8f9597, f, -6, 4, h, h + 2.6, -5, 1);
      paved(L, f, -16, 16, 6, 11.6);
      return;
    }
    case 'shed': {
      const wall = pick(r, [0xd6d3c8, 0xb9bdbb, 0xa67462, 0xc7ccd0]);
      L.box(wall, f, -13, 13, -0.2, 6, -8, 8, false);
      for (const z of [-8, 0]) tiled(L, f, -13, 13, z, z + 8, 6, 1.7, wall, pick(r, [0x5f7f9a, 0x8a8f92, 0x8a4b3b]));
      for (let u = -11; u < 11; u += 4.4) L.face(GLASS, f, 0, 8.03, u, u + 2.8, 2.6, 4.4);
      L.face(0x5b6a70, f, 0, 8.06, -2, 2, 0, 4);
      return;
    }
    case 'square': {
      // a little public garden between the blocks: paths, clipped hedges, a round bed, a few trees
      const path = 0xbdb9ac;
      const T = L.of(path);
      const flat = (x0: number, x1: number, z0: number, z1: number) => T.quad(f(x0, 0.05, z1), f(x1, 0.05, z1), f(x1, 0.05, z0), f(x0, 0.05, z0));
      flat(-11.5, 11.5, -1.1, 1.1);
      flat(-1.1, 1.1, 1.1, 8.5);
      flat(-1.1, 1.1, -8.5, -1.1);
      for (const u of [-1, 1]) for (const v of [-1, 1]) {
        const [a, b] = u < 0 ? [-11, -2] : [2, 11];
        L.box(0x58803f, f, a, b, 0, 0.7, v * 2.1 - 0.35, v * 2.1 + 0.35);
        const s = r();
        const at = f(u * (5 + r() * 4), 0, v * (5 + r() * 2.4));
        tree(L, r, s < 0.35 ? 'round' : s < 0.6 ? 'plum' : s < 0.8 ? 'camphor' : 'redwood', at[0], at[1], at[2], s < 0.6 && s > 0.35 ? 4.2 : 6 + r() * 3);
      }
      return;
    }
    case 'carpark': {
      L.of(0x4b4f54).quad(f(-12.5, 0.05, 8), f(12.5, 0.05, 8), f(12.5, 0.05, -8), f(-12.5, 0.05, -8));
      for (const v of [-1, 1]) for (let i = 0; i <= 8; i++) L.of(0xdcdcd6).quad(f(-11.5 + i * 2.8, 0.075, v > 0 ? 7.6 : -2.9), f(-11.4 + i * 2.8, 0.075, v > 0 ? 7.6 : -2.9), f(-11.4 + i * 2.8, 0.075, v > 0 ? 2.9 : -7.6), f(-11.5 + i * 2.8, 0.075, v > 0 ? 2.9 : -7.6));
      for (const v of [-1, 1]) for (let i = 0; i < 8; i++) if (r() < 0.42) {
        const o = f(-10.1 + i * 2.8, 0, v * 5.2);
        const e = f(-10.1 + i * 2.8, 0, v * 5.2 + 1);
        parked(L, frame(o[0], o[1] + 0.05, o[2], Math.atan2(e[0] - o[0], e[2] - o[2]) + (r() < 0.5 ? Math.PI : 0)), 'modern', r);
      }
      for (const u of [-1, 1]) L.box(0x58803f, f, u * 12.6 - 0.3, u * 12.6 + 0.3, 0, 0.8, -8, 8);
      return;
    }
    case 'beds': {
      // vegetable beds of the factory families, with a tool hut and a water jar
      for (let i = 0; i < 6; i++) {
        const z = -5.6 + i * 2.2;
        L.box(0x77684c, f, -9, 6, 0, 0.16, z - 0.75, z + 0.75);
        const c = pick(r, [0x5f8f45, 0x7aa552, 0x86a04a, 0x4f7d3f]);
        for (const q of [-0.4, 0.4]) L.box(c, f, -8.7, 5.7, 0.16, 0.45 + r() * 0.35, z + q - 0.17, z + q + 0.17);
      }
      L.box(0x8d7a5e, f, 7.2, 9.4, 0, 2, -5.6, -3.4, false);
      L.of(0x6a6e70).quad(f(7, 2.2, -3.1), f(9.6, 2.2, -3.1), f(9.6, 1.9, -5.9), f(7, 1.9, -5.9));
      return;
    }
    case 'greenhouse': {
      const T = L.of(0xdfe7e6);
      const arc: [number, number][] = [[-3, 0], [-2.5, 1.5], [0, 2.5], [2.5, 1.5], [3, 0]];
      for (let i = 0; i < 4; i++) T.quad(f(arc[i][0], arc[i][1], -15), f(arc[i][0], arc[i][1], 15), f(arc[i + 1][0], arc[i + 1][1], 15), f(arc[i + 1][0], arc[i + 1][1], -15));
      for (const s of [-1, 1]) for (let i = 1; i < 4; i++) {
        const [a, b] = s > 0 ? [arc[i + 1] ?? arc[i], arc[i]] : [arc[i], arc[i + 1]];
        T.tri(f(0, 0, 15 * s), f(a[0], a[1], 15 * s), f(b[0], b[1], 15 * s));
      }
      return;
    }
  }
}

// ------------------------------------------------------------------ on the road

const COLOURS = {
  thirties: [0x1c1c1e, 0x2a2420, 0x40302a, 0x26303a, 0x1f2a24],
  fifties: [0xd9d4c6, 0x8fb3bf, 0xe6dcc0, 0xa33a34, 0x5d7a52, 0x9aa3a8, 0x34495e, 0xd9b45a, 0x7fb5a0, 0xd98f86],
  seventies: [0xb98a3e, 0x6f7a4a, 0x8a5a3c, 0xd6cfb8, 0x7c2f2a, 0x40566a, 0xe2dfd4],
  nineties: [0xc9ced2, 0xf0efea, 0x30343a, 0x3f6f9c, 0x8a2f2c, 0x2f5a4a, 0xa89c86],
  modern: [0xc9ced2, 0xf0efea, 0x26292d, 0x3f5f84, 0x8e2f2c, 0x7b8086, 0xe8e8e6],
};
export type CarAge = keyof typeof COLOURS;
export const carAge = (year: number): CarAge => (year < 1946 ? 'thirties' : year < 1970 ? 'fifties' : year < 1988 ? 'seventies' : year < 2005 ? 'nineties' : 'modern');

/** A parked car, its nose to +z: 42 triangles. */
export function parked(L: Layers, f: Fr, age: CarAge, r: Rng): void {
  const c = pick(r, COLOURS[age]);
  const van = age === 'nineties' || age === 'modern' ? r() < 0.45 : r() < 0.12;
  const [len, w, hood, top] = age === 'thirties' ? [2.1, 0.78, 0.95, 1.72] : age === 'fifties' ? [2.6, 0.96, 0.86, 1.5] : age === 'seventies' ? [2.65, 0.97, 0.82, 1.4] : van ? [2.35, 0.94, 1, 1.78] : [2.2, 0.88, 0.84, 1.42];
  L.box(c, f, -w, w, 0.32, hood, -len, len);
  const [z0, z1] = age === 'thirties' ? [-1.7, 0.7] : van ? [-len + 0.1, 0.9] : age === 'fifties' ? [-1.5, 0.8] : [-1.6, 0.9];
  const T = L.of(c);
  const g = L.of(0x2b3338);
  const i = w - 0.14;
  const [a, b] = [0.35, 0.55];
  const q = (x: number, y: number, z: number) => f(x, y, z);
  g.quad(q(-i, hood, z1), q(i, hood, z1), q(i - 0.1, top, z1 - b), q(-i + 0.1, top, z1 - b));
  g.quad(q(i, hood, z0), q(-i, hood, z0), q(-i + 0.1, top, z0 + a), q(i - 0.1, top, z0 + a));
  g.quad(q(i, hood, z1), q(i, hood, z0), q(i - 0.1, top, z0 + a), q(i - 0.1, top, z1 - b));
  g.quad(q(-i, hood, z0), q(-i, hood, z1), q(-i + 0.1, top, z1 - b), q(-i + 0.1, top, z0 + a));
  T.quad(q(-i + 0.1, top, z1 - b), q(i - 0.1, top, z1 - b), q(i - 0.1, top, z0 + a), q(-i + 0.1, top, z0 + a));
  for (const s of [-1, 1]) for (const z of [-len * 0.6, len * 0.62]) L.face(0x1d1d1f, f, s > 0 ? 1 : 3, w + 0.02, (s > 0 ? -z : z) - 0.32, (s > 0 ? -z : z) + 0.32, 0, 0.64);
  if (age === 'fifties' || age === 'seventies') {
    L.face(P.aluminium, f, 0, len + 0.03, -w, w, 0.36, 0.52);
    L.face(P.aluminium, f, 2, len + 0.03, -w, w, 0.36, 0.52);
  }
}

