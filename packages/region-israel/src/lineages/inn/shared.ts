import * as THREE from 'three';
import { P, tint, type Builder, type Vec3 } from '@ah/kit';

/* Small parts shared by the five inns. Nothing here is a whole building: no two stages are one house. */

export type Pt = [number, number];
export const Q = { jitter: false as const };
/** A dark opening that does not light up at night. */
export const DARK = 0x3a332b;

/** A flat plate cut to an outline of (x, z) points, from y up to y + t. */
export function plate(b: Builder, pts: Pt[], y: number, t: number, color: number): void {
  const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, -z))), { depth: t, bevelEnabled: false });
  g.rotateX(-Math.PI / 2);
  b.add(g, color, { at: [0, y, 0], ...Q });
}

/** A roof or floor that runs round a square court, its corners mitred: from the outer edge (half-width ho, height yo) to the inner one. */
export function ringRoof(b: Builder, ho: number, yo: number, hi: number, yi: number, z: number, color: number): void {
  const p: number[] = [];
  const at = (q: number, s: number, h: number, y: number): Vec3 => {
    const a = (q * Math.PI) / 2, x = s * h;
    return [Math.cos(a) * x + Math.sin(a) * h, y, z - Math.sin(a) * x + Math.cos(a) * h];
  };
  for (let q = 0; q < 4; q++) {
    const A = at(q, -1, hi, yi), B = at(q, 1, hi, yi), C = at(q, 1, ho, yo), D = at(q, -1, ho, yo);
    p.push(...A, ...C, ...B, ...A, ...D, ...C);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3));
  b.add(g, color, Q);
}

/** The low plastered dome of a vaulted room, swelling out of a flat terrace. */
export function lowDome(b: Builder, r: number, at: Vec3, color: number): void {
  b.lathe([[r, 0], [r * 0.86, r * 0.2], [r * 0.52, r * 0.38], [0, r * 0.46]], color, { at, segs: 9, ...Q });
}

/** Four low walls round the edge of a w x d roof. */
export function parapet(b: Builder, w: number, d: number, h: number, color: number, at: Vec3, t = 0.3): void {
  const [x, y, z] = at;
  for (const s of [1, -1]) {
    b.box(w, h, t, color, { at: [x, y, z + s * (d / 2 - t / 2)], ...Q });
    b.box(t, h, d - 2 * t, color, { at: [x + s * (w / 2 - t / 2), y, z], ...Q });
  }
}

/** A hanging oil or kerosene lamp with its pool of light on the ground below. */
export function hung(b: Builder, at: Vec3, up: number, r = 3): void {
  return b.loose(() => {
    b.cyl(0.11, 0.26, P.windowLit, { at, rTop: 0.17, segs: 6 });
    b.box(0.03, up, 0.03, P.iron, { at: [at[0], at[1] + 0.26, at[2]], ...Q });
    b.light([at[0], 0, at[2]], r, 0xffb060);
  });
}

/** A saddle or carriage horse, facing +z. */
export function horse(b: Builder, at: Vec3, rotY: number, color: number, saddle?: number): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      const mane = tint(color, -0.14);
      b.beam([0, 1.15, -0.72], [0, 1.15, 0.55], 0.46, 0.54, color, Q);
      b.beam([0, 1.22, 0.42], [0, 1.78, 0.88], 0.2, 0.34, color, Q);
      b.beam([0, 1.82, 0.78], [0, 1.52, 1.26], 0.17, 0.22, color, Q);
      b.beam([0, 1.42, 0.3], [0, 1.95, 0.74], 0.07, 0.12, mane, Q);
      b.beam([0, 1.3, -0.74], [0, 0.62, -0.92], 0.1, 0.1, mane, Q);
      for (const z of [-0.6, 0.42]) for (const s of [1, -1]) b.box(0.12, 0.95, 0.14, tint(color, -0.04), { at: [s * 0.16, 0, z], ...Q });
      if (saddle !== undefined) b.box(0.52, 0.12, 0.62, saddle, { at: [0, 1.38, -0.12], ...Q });
    });
  });
}

/** A small lorry of the 1920s with an open plank body, facing +z. */
export function lorry(b: Builder, at: Vec3, rotY: number, color: number, load?: number): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      b.box(0.8, 0.14, 4.7, 0x35332f, { at: [0, 0.62, 0], ...Q });
      b.box(1, 0.68, 1.1, color, { at: [0, 0.74, 1.78], ...Q });
      b.box(0.8, 0.5, 0.05, 0x2f3032, { at: [0, 0.8, 2.34], ...Q });
      b.box(1.6, 0.75, 1.2, color, { at: [0, 0.74, 0.64], ...Q });
      b.box(1.5, 0.62, 1.05, 0x34414b, { at: [0, 1.49, 0.62], glow: false, ...Q });
      b.box(1.66, 0.08, 1.3, tint(color, -0.05), { at: [0, 2.1, 0.62], ...Q });
      b.box(1.85, 0.1, 2.5, 0x7a634a, { at: [0, 0.86, -1.25], ...Q });
      for (const s of [1, -1]) {
        b.box(0.06, 0.45, 2.5, 0x86705a, { at: [s * 0.9, 0.96, -1.25], ...Q });
        b.box(0.36, 0.06, 1, tint(color, -0.08), { at: [s * 0.72, 0.96, 1.7], ...Q });
        for (const z of [1.7, -1.5]) b.cyl(0.43, 0.2, 0x2c2b29, { at: [s * 0.66 + 0.1, 0.43, z], rot: [0, 0, Math.PI / 2], segs: 10, ...Q });
      }
      if (load !== undefined) for (let i = 0; i < 6; i++) b.box(0.74, 0.5, 0.7, tint(load, (i % 3) * 0.02 - 0.02), { at: [i % 2 ? 0.42 : -0.42, 0.96, -2 + Math.floor(i / 2) * 0.76], ...Q });
    });
  });
}

/** A small round table with chairs about it. */
export function table(b: Builder, at: Vec3, color: number, chair: number, n = 3, turn = 0): void {
  return b.loose(() => {
    b.group({ at, rotY: turn }, () => {
      b.cyl(0.05, 0.7, P.iron, { segs: 5, ...Q }).cyl(0.42, 0.05, color, { at: [0, 0.7, 0], segs: 9, ...Q });
      for (let i = 0; i < n; i++) b.group({ rotY: (i * Math.PI * 2) / n }, () => {
        b.box(0.44, 0.42, 0.44, chair, { at: [0, 0, 0.82], ...Q }).box(0.44, 0.45, 0.07, tint(chair, -0.03), { at: [0, 0.42, 1.02], ...Q });
      });
    });
  });
}

/** Bales and sacks in a heap. */
export function bales(b: Builder, at: Vec3, n: number, colors: number[], rotY = 0): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      for (let i = 0; i < n; i++) {
        const low = Math.ceil(n * 0.65), up = i >= low, k = up ? i - low : i;
        b.box(0.95, 0.52, 0.65, colors[i % colors.length], { at: [(k % 3) * 1.02 - 1 + (up ? 0.45 : 0), up ? 0.52 : 0, Math.floor(k / 3) * 0.74], ...Q });
      }
    });
  });
}

/** The right half of a pointed arch as points from the springing (a, 0) to the tip (0, rise). */
function half(a: number, rise: number, k: number): Pt[] {
  const R = (a * a + rise * rise) / (2 * a), phi = Math.atan2(rise, R - a);
  return Array.from({ length: k + 1 }, (_, i) => [a - R + R * Math.cos((i / k) * phi), R * Math.sin((i / k) * phi)] as Pt);
}

export interface HallOpts {
  /** Springing of the vaults, and the width of a gate cut through the outer wall in the middle bay. */
  spring?: number;
  gate?: number;
  /** Bays (from the left as seen from the court) whose vault is left off to show the inside. */
  open?: number[];
  /** No end walls, where another hall crosses. */
  ends?: boolean;
  /** Height of the outer parapet; the one to the court is two thirds of it. */
  parapet?: number;
  roofColor: number;
}

/**
 * A row of n cross-vaulted bays, its open arches to +z (the court) and its outer wall at -z: the same thing as
 * `b.crossVault` with one side open, at half the triangles, for a khan that needs two dozen bays. `bay` and `d`
 * are measured from pier to pier and wall to wall as there; h is the crown, the roof 0.45 m over it.
 */
export function hall(b: Builder, n: number, bay: number, d: number, h: number, t: number, color: number, o: HallOpts): void {
  const L = n * bay, X = L / 2 + (o.ends === false ? 0 : t / 2), H = h + 0.45, sp = o.spring ?? h - 2.5, rise = h - sp, K = o.spring ? 4 : 3, ph = o.parapet ?? 0.7;
  const ax = (bay - t) / 2, az = (d - t) / 2, inside = P.vaultPlaster, cx = (i: number) => (i - (n - 1) / 2) * bay;
  const slab = (pts: Pt[], z: number, c: number, turn = 0, x = 0) => {
    const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([u, v]) => new THREE.Vector2(u, v))), { depth: t, bevelEnabled: false });
    g.translate(0, 0, -t / 2);
    b.add(g, c, { at: [x, 0, z], rotY: turn, ...Q });
  };
  const way = (c: number, a: number, s: number, r: number): Pt[] => {
    const R = half(a, r, K);
    return [[c - a, 0], ...R.map(([u, v]) => [c - u, s + v] as Pt), ...R.slice(0, -1).reverse().map(([u, v]) => [c + u, s + v] as Pt), [c + a, 0]];
  };
  // the arches to the court, the outer wall, the ends, the arches between the bays
  slab([[-X, 0], ...Array.from({ length: n }, (_, i) => way(cx(i), ax, sp, rise - 0.12)).flat(), [X, 0], [X, H], [-X, H]], d / 2, color);
  slab([[-X, 0], ...(o.gate ? way(0, o.gate / 2, 2.6, 1.7) : []), [X, 0], [X, H], [-X, H]], -d / 2, color);
  for (const s of [1, -1]) if (o.ends !== false) b.box(t, H, d - t, color, { at: [s * (X - t / 2), 0, 0], ...Q });
  for (let i = 1; i < n; i++) {
    const cut = o.open?.includes(i) || o.open?.includes(i - 1), y = cut ? H : h + 0.1;
    slab([[-az, 0], ...way(0, az - 0.35, sp, rise - 0.12), [az, 0], [az, y], [-az, y]], 0, tint(inside, -0.05), Math.PI / 2, cx(i) - bay / 2);
  }
  // the vaults: in each quarter a slice of one barrel, cut off along the groins
  const C = half(ax, rise, K).map(([u, v]) => [u / ax, v / rise] as Pt), U = half(ax, rise, K).map(([u]) => u / ax), S: number[][] = [[], []];
  for (let i = 0; i < n; i++) {
    if (o.open?.includes(i)) continue;
    for (const k of [0, 1]) for (const m of [1, -1]) for (const s of [1, -1]) for (let q = 0; q < K; q++) {
      const at = (j: number, e: number): Vec3 => (k ? [cx(i) + m * e * ax, sp + rise * C[j][1], s * U[j] * az] : [cx(i) + s * U[j] * ax, sp + rise * C[j][1], m * e * az]);
      const a = at(q, U[q]), c = at(q, 1), e = at(q + 1, 1), f = at(q + 1, U[q + 1]);
      S[k].push(...a, ...c, ...e, ...a, ...e, ...f);
    }
  }
  S.forEach((p, k) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3));
    b.add(g, tint(inside, k ? -0.035 : 0), Q);
  });
  // the roof, in runs between any bays left open, and low parapets
  let from = 0;
  for (let i = 0; i <= n; i++) if (i === n || o.open?.includes(i)) {
    if (i > from) b.box((i - from) * bay, 0.06, d - t, o.roofColor, { at: [(cx(from) + cx(i - 1)) / 2, H - 0.06, 0], ...Q });
    from = i + 1;
  }
  b.box(X * 2, ph, 0.4, color, { at: [0, H, -d / 2 - t / 2 + 0.2], ...Q }).box(X * 2, ph * 0.65, 0.4, color, { at: [0, H, d / 2 + t / 2 - 0.2], ...Q });
  if (o.ends !== false) for (const s of [1, -1]) b.box(0.4, ph, d + t - 0.8, color, { at: [s * (X - 0.2), H, 0], ...Q });
  b.box(X * 2 - 0.1, 0.05, d, tint(P.mizziLimestone, 0.02), { ...Q });
}
