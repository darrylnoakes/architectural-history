import * as THREE from 'three';
import { P, tint, type Builder, type Vec3 } from '@ah/kit';

/** Plot-local z of the near river bank (the water lies beyond it, toward -Z). */
export const BANK = -13;
/** Height of the river surface. */
export const WATER = -1.2;
/** Height of the river bed. */
export const BED = -2.2;

export type Pt = [number, number];

/** n evenly spaced values from a to c inclusive. */
export function lin(n: number, a: number, c: number): number[] {
  if (n <= 1) return [(a + c) / 2];
  return Array.from({ length: n }, (_, i) => a + ((c - a) * i) / (n - 1));
}

/** The rise of a pitched roof of the given span at `deg` degrees. */
export function rise(span: number, deg: number): number {
  return (span / 2) * Math.tan((deg * Math.PI) / 180);
}

/** A circle as an outline of n points (for extrude). */
export function circlePts(r: number, n = 20, cx = 0, cy = 0): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    out.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
  }
  return out;
}

/** A flat ring (annulus) in the XY plane, `depth` thick along Z, centred on `at`. */
export function ring(b: Builder, rOut: number, rIn: number, depth: number, color: number, at: Vec3, n = 20): void {
  b.extrude(circlePts(rOut, n), depth, color, { at, holes: [circlePts(rIn, n).reverse()] });
}

/** A bar from (x0, y0) to (x1, y1) in the local XY plane, `t` square, centred on z. */
export function bar(b: Builder, x0: number, y0: number, x1: number, y1: number, t: number, depth: number, color: number, z = 0): void {
  const len = Math.hypot(x1 - x0, y1 - y0);
  const a = Math.atan2(x1 - x0, y1 - y0);
  b.group({ at: [(x0 + x1) / 2, (y0 + y1) / 2, z], rot: [0, 0, -a] }, () => {
    b.box(t, len, depth, color, { at: [0, -len / 2, 0] });
  });
}

/** A round pipe (or any cylinder) of radius r from p0 to p1. */
export function pipe(b: Builder, p0: Vec3, p1: Vec3, r: number, color: number, segs = 8): void {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dz = p1[2] - p0[2];
  const len = Math.hypot(dx, dy, dz);
  if (len < 1e-6) return;
  const yaw = Math.atan2(dx, dz);
  const tilt = Math.acos(Math.max(-1, Math.min(1, dy / len)));
  b.group({ at: p0, rotY: yaw, rot: [tilt, 0, 0] }, () => b.cyl(r, len, color, { segs, jitter: false }));
}

export interface WheelOpts {
  /** Centre of the axle. */
  at: Vec3;
  r: number;
  /** Width of the wheel along its axle (along Z unless `axis` is 'x'). */
  width: number;
  axis?: 'x' | 'z';
  /** 'undershot': open floats driven by the current. 'breast': closed buckets between shrouds. */
  kind?: 'undershot' | 'breast';
  paddles?: number;
  spokes?: number;
  color?: number;
  spin?: number;
  /** Length of axle beyond the wheel (default 1.6), and which way it runs. */
  axle?: number;
  axleDir?: 1 | -1;
}

/** A timber waterwheel: rims, floats or buckets, arms, hub and axle. */
export function waterwheel(b: Builder, o: WheelOpts): void {
  const kind = o.kind ?? 'undershot';
  const timber = o.color ?? P.oak;
  const r = o.r;
  const w = o.width;
  const n = o.paddles ?? Math.max(8, Math.round(r * 5));
  const spokes = o.spokes ?? 6;
  const rot: Vec3 = o.axis === 'x' ? [0, Math.PI / 2, 0] : [0, 0, 0];
  b.group({ at: o.at, rot }, () => {
    b.group({ rot: [0, 0, o.spin ?? 0] }, () => {
      const closed = kind === 'breast';
      const rimD = closed ? Math.min(0.6, r * 0.2) : Math.min(0.28, r * 0.1);
      const rimT = 0.12;
      const seg = r > 2.5 ? 22 : 16;
      for (const s of [-1, 1]) ring(b, r, r - rimD, rimT, timber, [0, 0, (s * (w - rimT)) / 2], seg);
      if (closed) {
        b.extrude(circlePts(r - rimD + 0.04, seg), w - rimT * 2, P.oakDark, { holes: [circlePts(r - rimD - 0.06, seg).reverse()] });
        for (let i = 0; i < n; i++) {
          const a = (i / n) * Math.PI * 2;
          b.group({ rot: [0, 0, a] }, () => {
            b.group({ at: [0, r - rimD, 0], rot: [0, 0, 0.45] }, () => b.box(0.06, rimD * 1.05, w - rimT * 2, timber));
          });
        }
      } else {
        for (let i = 0; i < n; i++) {
          const a = (i / n) * Math.PI * 2;
          b.group({ rot: [0, 0, a] }, () => b.box(0.07, rimD + 0.35, w, timber, { at: [0, r - rimD - 0.05, 0] }));
        }
      }
      for (const s of [-1, 1]) {
        for (let i = 0; i < spokes / 2; i++) {
          const a = (i / (spokes / 2)) * Math.PI;
          const L = r - rimD + 0.05;
          bar(b, -Math.sin(a) * L, -Math.cos(a) * L, Math.sin(a) * L, Math.cos(a) * L, 0.15, 0.14, timber, (s * (w - 0.4)) / 2);
        }
      }
    });
    const ax = o.axle ?? 1.6;
    b.log(0.22, w + ax, P.oakDark, { at: [0, -0.22, (ax / 2 - 0.3) * (o.axleDir ?? 1)], axis: 'z', segs: 8 });
    b.log(r * 0.12 + 0.15, w * 0.85, timber, { at: [0, -(r * 0.12 + 0.15), 0], axis: 'z', segs: 8 });
  });
}

/** Water lying in a channel or a pit: a thin glossy slab with its base at `at`. */
export function water(b: Builder, w: number, d: number, at: Vec3, color: number = P.water): void {
  b.box(w, 0.05, d, color, { at, mat: 'glass', jitter: false });
}

/** A heap of loose material (ore, coal, limestone, bark) on `at`. */
export function heap(b: Builder, at: Vec3, r: number, h: number, color: number, segs = 7): void {
  return b.loose(() => {
    b.cone(r, h, color, { at, segs });
  });
}

/** A long heap (a stockpile) along X: a ridge of material w long, d wide and h high. */
export function longHeap(b: Builder, at: Vec3, w: number, d: number, h: number, color: number, jitter = true): void {
  return b.loose(() => {
    b.extrude([[-d / 2, 0], [d / 2, 0], [d * 0.12, h], [-d * 0.12, h]], w, color, { at, rotY: Math.PI / 2, jitter });
    b.cone(d / 2, h, color, { at: [at[0] - w / 2, at[1], at[2]], segs: 6, jitter });
    b.cone(d / 2, h, color, { at: [at[0] + w / 2, at[1], at[2]], segs: 6, jitter });
  });
}

/** A river or canal boat: hull of length L and beam w along X, floating at the water line. */
export function boat(b: Builder, at: Vec3, L: number, w: number, color: number = P.oak, rotY = 0, cargo?: number, square = false): void {
  return b.loose(() => {
    b.group({ at: [at[0], WATER - 0.35, at[2]], rotY }, () => {
      const h = Math.min(1.3, w * 0.42);
      const rake = square ? 0.35 : Math.min(1.2, L * 0.15);
      b.extrude(
        [
          [-L / 2, h],
          [-L / 2 + rake, 0],
          [L / 2 - rake, 0],
          [L / 2, h],
          [L / 2 - 0.2, h + 0.1],
          [-L / 2 + 0.2, h + 0.1],
        ],
        w,
        color,
      );
      b.box(L - rake * 2, 0.06, w - 0.2, P.oakDark, { at: [0, h - 0.25, 0] });
      if (cargo !== undefined) b.box(L * 0.62, 0.55, w * 0.7, cargo, { at: [0, h - 0.2, 0] });
    });
  });
}

/** A masonry quay or river wall along the bank from x0 to x1, its face at about z = BANK - 0.4. */
export function riverWall(b: Builder, x0: number, x1: number, color: number, o?: { coping?: number; top?: number }): void {
  const top = o?.top ?? 0.15;
  const w = x1 - x0;
  b.box(w, top - BED, 0.8, color, { at: [(x0 + x1) / 2, BED, BANK] });
  if (o?.coping !== undefined) b.box(w + 0.1, 0.18, 0.95, o.coping, { at: [(x0 + x1) / 2, top, BANK] });
}

/** A revetment of driven stakes and planks along the bank from x0 to x1. */
export function stakeBank(b: Builder, x0: number, x1: number, color: number = P.oakDark): void {
  const n = Math.max(2, Math.round((x1 - x0) / 0.9));
  for (const x of lin(n, x0, x1)) b.cyl(0.09, 1.9, color, { at: [x, BED, BANK - 0.05], segs: 5, jitter: false });
  b.box(x1 - x0, 1.6, 0.08, tint(color, 0.06), { at: [(x0 + x1) / 2, BED + 0.1, BANK + 0.06] });
}

/** A rough stone bank sloping into the river from x0 to x1 (riprap). */
export function stoneBank(b: Builder, x0: number, x1: number, color: number): void {
  b.extrude([[0.6, 0.02], [-1.4, BED + 0.2], [-1.6, BED], [0.6, BED]], x1 - x0, color, { at: [(x0 + x1) / 2, 0, BANK], rotY: -Math.PI / 2 });
}

/**
 * A mill race along the bank from x0 (its head, upstream, -X) to x1: a wall of log cribs filled with
 * stone built out in the river at z = `wallZ`, making a channel between it and the bank, with a
 * sluice gate at the head. Returns the middle of the channel.
 */
export function millRace(b: Builder, x0: number, x1: number, o?: { wallZ?: number; stone?: number; wood?: number }): number {
  const wz = o?.wallZ ?? BANK - 2.6;
  const wood = o?.wood ?? P.oakDark;
  const stone = o?.stone ?? P.fieldstone;
  const len = x1 - x0;
  const mid = (x0 + x1) / 2;
  const c = (wz + BANK) / 2;
  b.box(len, 0.15, BANK - wz, tint(wood, 0.05), { at: [mid, BED, c], jitter: false });
  water(b, len, BANK - wz - 0.3, [mid, WATER + 0.12, c]);
  // the crib wall: squared logs laid on each other, stone showing at the top
  b.box(len, WATER + 0.9 - BED, 0.9, tint(wood, 0.1), { at: [mid, BED, wz - 0.3], jitter: false });
  for (const y of [WATER + 0.1, WATER + 0.5, WATER + 0.9]) b.box(len + 0.2, 0.08, 0.06, tint(wood, -0.1), { at: [mid, y, wz + 0.17], jitter: false });
  b.box(len, 0.25, 0.8, stone, { at: [mid, WATER + 0.9, wz - 0.3], jitter: false });
  for (const x of lin(Math.round(len / 3) + 1, x0, x1)) b.box(0.25, WATER + 1.05 - BED, 0.25, wood, { at: [x, BED, wz + 0.15], jitter: false });
  // a plank lining along the bank side
  b.box(len, -BED + 0.05, 0.12, tint(wood, 0.08), { at: [mid, BED, BANK - 0.06], jitter: false });
  // the sluice at the head: two posts, a lintel and a gate with its lifting rod
  const sx = x0 + 0.5;
  b.sym((s) => b.box(0.3, 3.4, 0.3, P.oak, { at: [sx, BED, c + s * ((BANK - wz) / 2 - 0.1)], jitter: false }));
  b.box(0.3, 0.3, BANK - wz + 0.4, P.oak, { at: [sx, 1.0, c], jitter: false });
  b.box(0.12, 1.5, BANK - wz - 0.4, tint(P.oak, -0.06), { at: [sx, WATER - 0.3, c], jitter: false });
  b.box(0.1, 1.5, 0.1, P.oak, { at: [sx, -0.3, c], jitter: false });
  return c;
}

/** A stone window: a dark opening under a segmental brick arch, with a stone sill. */
export function archWindow(
  b: Builder,
  w: number,
  h: number,
  at: Vec3,
  facing: '+z' | '-z' | '+x' | '-x',
  o: { arch?: number; sill?: number; glass?: number; frame?: number; bars?: [number, number]; shape?: 'segmental' | 'round' | 'rect' } = {},
): void {
  const shape = o.shape ?? 'segmental';
  // under an arch the sash itself is drawn square (cheaper), the arch above it reads as the head
  if (o.arch !== undefined && shape !== 'rect') b.panel(w + 0.36, h + 0.34, o.arch, { at: [at[0], at[1] + 0.02, at[2]], facing, shape, depth: 0.03 });
  b.window(w, h, { at, facing, shape: o.arch !== undefined ? 'rect' : shape, frame: o.frame ?? P.white, glass: o.glass ?? P.windowDark, bars: o.bars, border: Math.min(0.1, w * 0.1) });
  if (o.sill !== undefined) {
    const ang = facing === '+z' ? 0 : facing === '-z' ? Math.PI : facing === '+x' ? Math.PI / 2 : -Math.PI / 2;
    b.group({ at, rotY: ang }, () => b.box(w + 0.2, 0.1, 0.18, o.sill!, { at: [0, -0.08, 0.06] }));
  }
}

/**
 * A steep Pennsylvania German roof: a gable (ridge along X, `w` long, spanning `d`) rising `H`, with
 * the lowest part of each slope kicked out at a shallower pitch over the eaves (`kick`, the
 * horizontal overhang of the kick), and optionally the top of each gable clipped back by a small hip
 * (`clip`, the vertical height of the clipped part: a jerkinhead). `at` is the wall-top centre.
 * The gable walls under it are drawn in `wall`. Thin, double-sided surfaces with a fascia board.
 */
export function germanRoof(
  b: Builder,
  w: number,
  d: number,
  H: number,
  color: number,
  o: { at: Vec3; kick?: number; kickDrop?: number; clip?: number; verge?: number; wall?: number; rotY?: number },
): void {
  const kick = o.kick ?? 0.7;
  const kd = o.kickDrop ?? kick * 0.35;
  const c = o.clip ?? 0;
  const X = w / 2 + (o.verge ?? 0.25);
  const half = d / 2;
  const zc = (half * c) / H; // where the clip line meets each slope
  const ex = c > 0 ? Math.min(1.2, c * 1.1) : 0; // how far the ridge stops short of each gable
  const xr = X - ex;
  const verts: number[] = [];
  const tri = (a: Vec3, bb: Vec3, cc: Vec3) => verts.push(...a, ...bb, ...cc);
  for (const s of [1, -1]) {
    const E0: Vec3 = [-X, -kd, s * (half + kick)];
    const E1: Vec3 = [X, -kd, s * (half + kick)];
    const K0: Vec3 = [-X, 0, s * half];
    const K1: Vec3 = [X, 0, s * half];
    const C0: Vec3 = [-X, H - c, s * zc];
    const C1: Vec3 = [X, H - c, s * zc];
    const R0: Vec3 = [-xr, H, 0];
    const R1: Vec3 = [xr, H, 0];
    tri(K0, K1, C1);
    tri(K0, C1, R1);
    tri(K0, R1, R0);
    tri(K0, R0, C0);
    tri(E0, E1, K1);
    tri(E0, K1, K0);
  }
  if (c > 0) {
    for (const sx of [1, -1]) tri([sx * X, H - c, zc], [sx * X, H - c, -zc], [sx * xr, H, 0]);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(verts), 3));
  g.computeVertexNormals();
  b.group({ at: o.at, rotY: o.rotY ?? 0 }, () => {
    b.add(g, color);
    // fascia boards along the eaves, a thin ridge board, and the gable walls
    for (const s of [1, -1]) b.box(X * 2, 0.16, 0.06, tint(color, -0.12), { at: [0, -kd - 0.12, s * (half + kick)] });
    b.box(xr * 2 + 0.1, 0.12, 0.22, tint(color, -0.08), { at: [0, H - 0.04, 0] });
    if (o.wall !== undefined) {
      const zw = (half * c) / H;
      const pts: Pt[] = c > 0 ? [[-half, 0], [half, 0], [zw, H - c], [-zw, H - c]] : [[-half, 0], [half, 0], [0, H]];
      for (const sx of [1, -1]) b.extrude(pts, 0.3, o.wall, { at: [sx * (w / 2 - 0.15), 0, 0], rotY: Math.PI / 2 });
    }
  });
}

/** A post-and-rail fence along X from x0 to x1 at z (or along Z when `alongZ`). */
export function railFence(b: Builder, a0: number, a1: number, c: number, color: number = P.oakSilver, alongZ = false): void {
  const len = Math.abs(a1 - a0);
  const mid = (a0 + a1) / 2;
  for (const y of [0.45, 0.95]) b.box(alongZ ? 0.08 : len, 0.1, alongZ ? len : 0.08, color, { at: alongZ ? [c, y, mid] : [mid, y, c], jitter: false });
  for (const p of lin(Math.max(2, Math.round(len / 2.4) + 1), Math.min(a0, a1), Math.max(a0, a1))) {
    b.box(0.14, 1.2, 0.14, tint(color, -0.08), { at: alongZ ? [c, 0, p] : [p, 0, c], jitter: false });
  }
}

/** Railroad track along X from x0 to x1 at z: ballast, sleepers (thinned) and two rails. */
export function track(b: Builder, x0: number, x1: number, z: number, gauge = 1.435, o?: { ties?: number; ballast?: number }): void {
  const len = x1 - x0;
  const mid = (x0 + x1) / 2;
  b.box(len, 0.12, gauge + 1.4, o?.ballast ?? P.gravel, { at: [mid, 0, z], jitter: false });
  const n = Math.round(len / (o?.ties ?? 1.6));
  for (const x of lin(n, x0 + 0.4, x1 - 0.4)) b.box(0.24, 0.08, gauge + 0.7, P.oakDark, { at: [x, 0.1, z], jitter: false });
  for (const s of [-1, 1]) b.box(len, 0.14, 0.08, P.steel, { at: [mid, 0.16, z + (s * gauge) / 2], jitter: false });
}

/** A ground slab: the yard of a plot. */
export function yard(b: Builder, w: number, d: number, at: Vec3, color: number): void {
  b.box(w, 0.04, d, color, { at, jitter: false });
}
