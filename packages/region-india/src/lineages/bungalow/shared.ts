import * as THREE from 'three';
import { P, mix, neem, tint, type Builder, type Vec3 } from '@ah/kit';

/*
 * The compound is the constant of this lineage: 56 x 72 m, the same boundary, the same openings, the
 * same trees and the same servants' lines from stage to stage, so that in the town the house changes
 * inside a garden that stays. `layout` must be the first thing every stage calls: it draws the
 * same random numbers each time, so all the stages of one plot agree.
 */

export type Side = '+z' | '-z' | '+x' | '-x';
export const WX = 27.4; // the side boundaries
export const ZF = 35.2; // the road boundary
export const ZB = -35.2; // the back boundary
export const DRIVE_Z = 11.5; // where the drive passes the front door

export interface Layout {
  /** +1 or -1: which side the lines stand on, and most other things that can be mirrored. */
  m: 1 | -1;
  /** True: a half-moon drive with a gate at each end; false: one gate and a drive round a circle. */
  moon: boolean;
  gates: number[];
  /** Which of the trees are mangoes rather than neems. */
  mango: boolean[];
}

export function layout(b: Builder): Layout {
  const m = b.chance(0.5) ? 1 : -1;
  const moon = b.chance(0.4);
  const mango = [0, 1, 2, 3, 4].map(() => b.chance(0.45));
  return { m, moon, gates: moon ? [-15, 15] : [0], mango };
}

const Q = { jitter: false as const };

/**
 * b.collider() and b.deck() take the building's frame, not the group's. This gives the place, in the
 * building's frame, of the point (x, z) of a group standing at `at` and turned by `rotY`.
 */
export function inGroup(at: Vec3, rotY = 0, x = 0, z = 0): { at: Vec3; rotY: number } {
  const c = Math.cos(rotY), s = Math.sin(rotY);
  return { at: [at[0] + x * c + z * s, 0, at[2] - x * s + z * c], rotY };
}

/** Loose quads and lidless boxes gathered into one piece. */
export class Bag {
  p: number[] = [];
  quad(a: Vec3, b: Vec3, c: Vec3, d: Vec3) { this.p.push(...a, ...b, ...c, ...a, ...c, ...d); return this; }
  tri(a: Vec3, b: Vec3, c: Vec3) { this.p.push(...a, ...b, ...c); return this; }
  /** A box between two corners: four sides and, unless told otherwise, a top. */
  box(x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, top = true, under = false) {
    this.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]);
    this.quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]);
    this.quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]);
    this.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]);
    if (top) this.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]);
    if (under) this.quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]);
    return this;
  }
  add(b: Builder, color: number, o: { at?: Vec3; rotY?: number; mat?: 'glass'; glow?: boolean } = {}) {
    if (!this.p.length) return;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.computeVertexNormals();
    b.add(g, color, { jitter: false, ...o });
  }
}

/** One flat rectangle on a wall: the middle of its bottom edge on the wall face, and its size. */
export interface Pane { x: number; y: number; z: number; w: number; h: number; f: Side }

/** Many flat rectangles as one piece, two triangles each. */
export function panes(b: Builder, list: Pane[], color: number, out = 0.04, o: { mat?: 'glass'; glow?: boolean } = {}) {
  const T = new Bag();
  for (const { x, y, z, w, h, f } of list) {
    const c = (u: number, v: number): Vec3 =>
      f === '+z' ? [x + u, y + v, z + out] : f === '-z' ? [x - u, y + v, z - out] : f === '+x' ? [x + out, y + v, z - u] : [x - out, y + v, z + u];
    T.quad(c(-w / 2, 0), c(w / 2, 0), c(w / 2, h), c(-w / 2, h));
  }
  T.add(b, color, o);
}

/** Shuttered openings: frame, dark middle and a pair of leaves folded back; all of them in three pieces. */
export function openings(
  b: Builder, list: Pane[],
  o: { frame: number; leaf?: number; glass?: number; glow?: boolean; border?: number; mullion?: boolean },
) {
  const e = o.border ?? 0.12;
  panes(b, list.map((p) => ({ ...p, y: p.y - (p.y > 1.2 ? e * 0.6 : 0), w: p.w + e * 2, h: p.h + e * (p.y > 1.2 ? 1.6 : 1) })), o.frame, 0.035);
  panes(b, list, o.glass ?? P.windowDark, 0.06, { glow: o.glow });
  if (o.mullion) {
    const bars: Pane[] = [];
    for (const p of list) {
      bars.push({ ...p, w: 0.07 }, { ...p, y: p.y + p.h * 0.62, h: 0.07 });
    }
    panes(b, bars, o.frame, 0.08);
  }
  if (o.leaf !== undefined) {
    const leaves: Pane[] = [];
    for (const p of list) for (const s of [-1, 1]) {
      const d = s * p.w * 0.76;
      const along = p.f === '+z' || p.f === '-z';
      leaves.push({ ...p, x: along ? p.x + d : p.x, z: along ? p.z : p.z + d, w: p.w * 0.48 });
    }
    panes(b, leaves, o.leaf, 0.1);
  }
}

/** A solid with any outline in plan (x, z), standing on y and h high. */
export function prism(b: Builder, pts: [number, number][], y: number, h: number, color: number, o: { mat?: 'glass'; glow?: boolean } = {}) {
  const s = new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, -z)));
  const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false });
  g.rotateX(-Math.PI / 2);
  b.add(g, color, { at: [0, y, 0], jitter: false, ...o });
}

/** An upright ribbon along a line in plan: a band of windows round a curve, a stripe of paint. */
export function ribbonUp(b: Builder, pts: [number, number][], y: number, h: number, color: number, o: { mat?: 'glass'; glow?: boolean } = {}) {
  const T = new Bag();
  for (let i = 0; i + 1 < pts.length; i++) {
    const [a, c] = [pts[i]!, pts[i + 1]!];
    T.quad([a[0], y, a[1]], [c[0], y, c[1]], [c[0], y + h, c[1]], [a[0], y + h, a[1]]);
  }
  T.add(b, color, o);
}

/** A flat strip w wide along a smooth line on the ground: a drive or a path. */
export function ribbon(b: Builder, pts: [number, number][], w: number, y: number, color: number, steps = 5) {
  const curve = new THREE.CatmullRomCurve3(pts.map(([x, z]) => new THREE.Vector3(x, 0, z)));
  const n = pts.length === 2 ? 1 : (pts.length - 1) * steps;
  const T = new Bag();
  let prev: [Vec3, Vec3] | null = null;
  for (let i = 0; i <= n; i++) {
    const c = curve.getPoint(i / n), t = curve.getTangent(i / n);
    const k: [Vec3, Vec3] = [[c.x + (t.z * w) / 2, y, c.z - (t.x * w) / 2], [c.x - (t.z * w) / 2, y, c.z + (t.x * w) / 2]];
    if (prev) T.quad(prev[0], prev[1], k[1], k[0]);
    prev = k;
  }
  T.add(b, color);
}

/**
 * A hipped roof (or a skirt) through a list of rectangles [half width, half depth, y], outermost first
 * if it starts with the underside. `r` rounds the corners, as thatch does.
 */
export function loft(b: Builder, rings: [number, number, number][], color: number, at: Vec3, r = 0) {
  const ring = ([w, d, y]: [number, number, number]): Vec3[] => {
    if (!r) return [[w, y, d], [-w, y, d], [-w, y, -d], [w, y, -d]];
    const q = Math.min(r, w * 0.6, d * 0.6);
    const out: Vec3[] = [];
    for (const [sx, sz, flip] of [[1, 1, 0], [-1, 1, 1], [-1, -1, 0], [1, -1, 1]] as const) {
      const c: Vec3[] = [
        [sx * w, y, sz * (d - q)],
        [sx * (w - q * 0.29), y, sz * (d - q * 0.29)],
        [sx * (w - q), y, sz * d],
      ];
      out.push(...(flip ? c.reverse() : c));
    }
    return out;
  };
  const R = rings.map(ring);
  const T = new Bag();
  for (let i = 0; i + 1 < R.length; i++) for (let j = 0; j < R[i]!.length; j++) {
    const k = (j + 1) % R[i]!.length;
    T.quad(R[i]![j]!, R[i]![k]!, R[i + 1]![k]!, R[i + 1]![j]!);
  }
  const top = R[R.length - 1]!;
  for (let j = 1; j + 1 < top.length; j++) T.tri(top[0]!, top[j]!, top[j + 1]!);
  T.add(b, color, { at });
}

/** A plastered Tuscan column turned in one piece: about 75 triangles. */
export function tuscan(b: Builder, r: number, h: number, color: number, at: Vec3, segs = 8) {
  b.lathe([[r * 1.3, 0], [r * 1.3, 0.2], [r, 0.24], [r * 0.84, h - 0.36], [r * 1.25, h - 0.18]], color, { at, segs, ...Q });
  b.box(r * 2.7, 0.18, r * 2.7, color, { at: [at[0], at[1] + h - 0.18, at[2]], ...Q });
}

/** A wall with n round-headed (or segmental) arches down to its foot, along X, centred on `at`: about 34 triangles a bay. */
export function arches(b: Builder, len: number, h: number, n: number, color: number, o: { at: Vec3; rotY?: number; open: number; openH: number; t?: number; flat?: boolean }) {
  const pts: [number, number][] = [[-len / 2, 0]];
  const a = o.open / 2, rise = o.flat ? a * 0.4 : a, s = o.openH - rise;
  for (let i = 0; i < n; i++) {
    const c = -len / 2 + (len * (i + 0.5)) / n;
    pts.push([c - a, 0]);
    for (let k = 0; k <= 6; k++) pts.push([c - a * Math.cos((k / 6) * Math.PI), s + rise * Math.sin((k / 6) * Math.PI)]);
    pts.push([c + a, 0]);
  }
  pts.push([len / 2, 0], [len / 2, h], [-len / 2, h]);
  b.extrude(pts, o.t ?? 0.42, color, { at: o.at, rotY: o.rotY, ...Q });
}

/** A balustrade between corner blocks round part of a roof: plain square balusters under a rail. */
export function balustrade(b: Builder, x0: number, z0: number, x1: number, z1: number, y: number, color: number, h = 0.85) {
  const L = Math.hypot(x1 - x0, z1 - z0), ang = Math.atan2(-(z1 - z0), x1 - x0);
  const T = new Bag();
  const n = Math.max(1, Math.round(L / 0.85));
  for (let i = 0; i < n; i++) {
    const c = -L / 2 + (L * (i + 0.5)) / n;
    T.box(c - 0.1, c + 0.1, 0.12, h - 0.14, -0.09, 0.09, false);
  }
  T.box(-L / 2, L / 2, 0, 0.14, -0.15, 0.15);
  T.box(-L / 2, L / 2, h - 0.14, h, -0.16, 0.16, true, true);
  T.add(b, color, { at: [(x0 + x1) / 2, y, (z0 + z1) / 2], rotY: ang });
}

// ------------------------------------------------------------------ the compound

/** Runs of boundary along the front, leaving the gates open. */
function frontRuns(gates: number[], half: number): [number, number][] {
  const out: [number, number][] = [];
  let x = -WX;
  for (const g of gates) { out.push([x, g - half]); x = g + half; }
  out.push([x, WX]);
  return out;
}

/** The low plastered wall of the civil lines, with a pair of piers at each gate. */
export function lowWall(b: Builder, L: Layout, color: number, cap: number, front = true) {
  const h = 1.15, t = 0.38;
  const seg = (x0: number, z0: number, x1: number, z1: number) => {
    const w = Math.abs(x1 - x0) + t, d = Math.abs(z1 - z0) + t;
    const at: Vec3 = [(x0 + x1) / 2, 0, (z0 + z1) / 2];
    b.box(w, h, d, color, { at, ...Q });
    b.box(w + 0.1, 0.1, d + 0.1, cap, { at: [at[0], h, at[2]], ...Q });
    b.collider(w, d, { at });
  };
  seg(-WX, ZB, WX, ZB);
  seg(-WX, ZB + t, -WX, ZF - t);
  seg(WX, ZB + t, WX, ZF - t);
  if (front) for (const [x0, x1] of frontRuns(L.gates, 2.4)) seg(x0, ZF, x1, ZF);
}

export function piers(b: Builder, L: Layout, color: number, cap: number, form: 'ball' | 'deco' = 'ball') {
  for (const g of L.gates) b.sym((s) => {
    const x = g + s * 2.25;
    b.box(0.8, 2.3, 0.8, color, { at: [x, 0, ZF], ...Q });
    if (form === 'ball') {
      b.box(1.04, 0.16, 1.04, cap, { at: [x, 2.3, ZF], ...Q });
      b.sphere(0.3, cap, { at: [x, 2.72, ZF], segs: 7, ...Q });
    } else {
      b.box(0.56, 0.4, 0.56, color, { at: [x, 2.3, ZF], ...Q });
      b.box(0.3, 0.3, 0.3, cap, { at: [x, 2.7, ZF], ...Q });
      for (const y of [1.5, 1.75, 2.0]) b.box(0.86, 0.09, 0.86, cap, { at: [x, y, ZF], ...Q });
    }
    b.collider(0.8, 0.8, { at: [x, 0, ZF] });
  });
}

/** A bank of earth with a hedge of cactus-like spurge on it, 1.6 m high, ragged on top. */
export function hedge(b: Builder, L: Layout) {
  const T = new Bag(), E = new Bag();
  const wob = (i: number) => { const s = Math.sin(i * 91.7 + b.seed) * 43758.5; return s - Math.floor(s); };
  let k = 0;
  const run = (x0: number, z0: number, x1: number, z1: number) => {
    const len = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(len / 1.9));
    const ux = (x1 - x0) / len, uz = (z1 - z0) / len;
    const pt = (s: number, o: number, y: number): Vec3 => [x0 + ux * s - uz * o, y, z0 + uz * s + ux * o];
    E.quad(pt(0, -0.75, 0), pt(len, -0.75, 0), pt(len, -0.3, 0.45), pt(0, -0.3, 0.45));
    E.quad(pt(0, 0.75, 0), pt(len, 0.75, 0), pt(len, 0.3, 0.45), pt(0, 0.3, 0.45));
    let a: [Vec3, Vec3, Vec3] | null = null;
    for (let i = 0; i <= n; i++) {
      const s = (len * i) / n, h = 1.25 + wob(k++) * 0.75, w = 0.32 + wob(k++) * 0.25;
      const c: [Vec3, Vec3, Vec3] = [pt(s, -w, 0.35), pt(s, (wob(k) - 0.5) * 0.3, h), pt(s, w, 0.35)];
      if (a) { T.quad(a[0], c[0], c[1], a[1]); T.quad(a[2], c[2], c[1], a[1]); }
      else T.tri(...c);
      a = c;
    }
    T.tri(...a!);
    b.collider(Math.abs(x1 - x0) + 0.8, Math.abs(z1 - z0) + 0.8, { at: [(x0 + x1) / 2, 0, (z0 + z1) / 2] });
  };
  run(-WX + 0.4, ZB + 0.3, WX - 0.4, ZB + 0.3);
  b.sym((s) => run(s * (WX - 0.2), ZB + 0.8, s * (WX - 0.2), ZF - 0.8));
  for (const [x0, x1] of frontRuns(L.gates, 2.7)) run(x0 + 0.4, ZF - 0.3, x1 - 0.4, ZF - 0.3);
  b.lasting(() => T.add(b, mix(P.olive, P.hedge, 0.55)));
  E.add(b, P.earth);
}

/** The ground of the compound: rough grass, a watered lawn, the bare yard behind, and the drive. */
export function grounds(b: Builder, L: Layout, o: { lawn: number; drive: number; yardTo?: number; bed?: number }) {
  b.box(WX * 2, 0.04, ZF - ZB, P.grassDry, { ...Q });
  b.box(WX * 2 - 1, 0.04, (o.yardTo ?? -15) - ZB, mix(P.earth, P.sand, 0.25), { at: [0, 0.03, (ZB + (o.yardTo ?? -15)) / 2], ...Q });
  const y = 0.11;
  if (L.moon) {
    prism(b, [[-19, 13], [19, 13], [19, 33.6], [-19, 33.6]], 0.03, 0.05, o.lawn);
    ribbon(b, [[-15, 35.4], [-14.4, 27], [-9, 15.5], [0, DRIVE_Z], [9, 15.5], [14.4, 27], [15, 35.4]], 3.3, y, o.drive, 4);
  } else {
    b.cyl(21.5 - DRIVE_Z + 1.7 + 0.8, 0.05, o.lawn, { at: [0, 0.03, 21.5 - 0.6], segs: 28, ...Q });
    b.lathe([[8.3, 0], [11.6, 0]], o.drive, { at: [0, y, 21.5 - 0.05], segs: 28, ...Q });
    ribbon(b, [[0, 35.4], [0, 30.6]], 3.5, y + 0.005, o.drive);
    if (o.bed !== undefined) b.cyl(1.7, 0.28, o.bed, { at: [0, 0.06, 21.5], rTop: 1.4, segs: 9, ...Q });
  }
  // the way round to the yard behind
  ribbon(b, [[L.m * 6, 12.2], [L.m * 13, 10.5], [L.m * 17.2, 4], [L.m * 17.6, -8], [L.m * 17.2, -20]], 2.7, y - 0.02, o.drive, 3);
}

/** A mango: a short trunk under a dense, dark, round crown. About 170 triangles. */
export function mangoTree(b: Builder, h: number, at: Vec3, seed: number) {
  return b.lasting(() => {
    b.group({ at, rotY: seed }, () => {
      b.cyl(h * 0.045, h * 0.4, P.bark, { segs: 5, rTop: h * 0.035, ...Q });
      b.blob(h * 0.34, P.leafDark, { at: [0, h * 0.62, 0], stretch: [1.2, 0.95, 1.2], ...Q });
      b.blob(h * 0.24, tint(P.leafDark, 0.03), { at: [h * 0.24, h * 0.5, h * 0.1], detail: 0, ...Q });
      b.blob(h * 0.24, tint(P.leafDark, -0.02), { at: [-h * 0.2, h * 0.48, -h * 0.16], detail: 0, ...Q });
    });
  });
}

/** The five old trees of the compound, the same in every stage. `keep` picks some of them. */
export function trees(b: Builder, L: Layout, young = false, keep: number[] = [0, 1, 2, 3, 4]) {
  const list: [number, number, number][] = [
    [-L.m * 23, 29.5, 9.5], [L.m * 23.4, 27.5, 8.5], [L.m * 23.4, 2.5, 9.5], [-L.m * 22.4, -8.5, 9], [-L.m * 23, -22, 8.5],
  ];
  list.forEach(([x, z, h], i) => {
    if (!keep.includes(i)) return;
    const k = young ? h * 0.72 : h;
    if (L.mango[i]) mangoTree(b, k * 0.92, [x, 0, z], i + 1);
    else neem(b, k, [x, 0, z], { seed: i + 2 });
    b.collider(0.8, 0.8, { at: [x, 0, z] });
  });
}

// ------------------------------------------------------------------ behind the house

export type LineRoof = 'thatch' | 'flat' | 'tile' | 'sheet';

/** One block of servants' rooms, n of them, facing local +Z, with a lean-to in front. `at` is the middle of its front wall. */
export function lines(b: Builder, n: number, at: Vec3, o: { roof: LineRoof; wall: number; roofColor: number; door: number; rotY?: number }) {
  const w = n * 2.9, d = 3.4;
  b.group({ at, rotY: o.rotY }, () => {
    const h = o.roof === 'thatch' ? 1.9 : 2.7;
    b.box(w, h, d, o.wall, { at: [0, 0, -d / 2], ...Q });
    const doors: Pane[] = [];
    for (let i = 0; i < n; i++) doors.push({ x: -w / 2 + 2.9 * (i + 0.5), y: 0, z: 0, w: 0.85, h: Math.min(1.85, h - 0.15), f: '+z' });
    panes(b, doors, o.door, 0.05);
    if (o.roof === 'thatch') b.gable(w, d + 0.4, 1.5, o.roofColor, { at: [0, h, -d / 2], overhang: 0.45, thick: 0.28, wall: o.wall, ...Q });
    else if (o.roof === 'flat') {
      b.box(w + 0.3, 0.16, d + 0.3, P.limewashOld, { at: [0, h, -d / 2], ...Q });
      b.box(w + 0.1, 0.35, 0.22, o.wall, { at: [0, h + 0.16, 0], ...Q });
    } else b.beam([0, h + 0.75, -d - 0.25], [0, h + 0.02, 0.25], w + 0.4, 0.1, o.roofColor, Q);
    if (o.roof !== 'thatch') {
      const T = new Bag();
      for (let i = 0; i <= n; i++) { const x = -w / 2 + 2.9 * i; T.box(x - 0.09, x + 0.09, 0, 2.0, 1.7, 1.88, false); }
      T.add(b, P.bark);
      b.beam([0, 2.52, -0.05], [0, 2.05, 2.1], w + 0.3, 0.09, o.roof === 'flat' ? P.khaprail : o.roofColor, Q);
    }
    b.collider(w, d, inGroup(at, o.rotY, 0, -d / 2));
  });
}

/** The cook-house: a room by itself with a chimney or a smoke hole, a hearth glowing at the door. */
export function cookhouse(b: Builder, at: Vec3, o: { roof: LineRoof; wall: number; roofColor: number; door: number; rotY?: number }) {
  b.group({ at, rotY: o.rotY }, () => {
    const w = 6.4, d = 4.6, h = o.roof === 'thatch' ? 2.4 : 3.1;
    b.box(w, h, d, o.wall, { ...Q });
    if (o.roof === 'flat') {
      b.box(w + 0.4, 0.18, d + 0.4, P.limewashOld, { at: [0, h, 0], ...Q });
    } else b.gable(w, d, o.roof === 'thatch' ? 2.2 : 1.6, o.roofColor, { at: [0, h, 0], overhang: 0.4, thick: o.roof === 'thatch' ? 0.3 : 0.12, wall: o.wall, ...Q });
    panes(b, [{ x: -1.6, y: 0, z: d / 2, w: 1.1, h: 2.0, f: '+z' }, { x: 1.4, y: 1.0, z: d / 2, w: 0.9, h: 0.9, f: '+z' }], o.door, 0.05);
    if (o.roof !== 'thatch') b.chimney(0.7, h + 2.2, 0.7, o.wall, { at: [w / 2 - 0.9, 0, -d / 2 - 0.2] });
    b.box(1.5, 0.75, 0.6, P.gobarPlaster, { at: [1.3, 0, d / 2 + 0.6], ...Q });
    b.loose(() => {
      b.box(0.5, 0.1, 0.3, P.saffron, { at: [1.3, 0.72, d / 2 + 0.65], glow: true, ...Q });
      b.light([1.3, 0, d / 2 + 1], 3, 0xffa050);
    });
    b.collider(w, d, inGroup(at, o.rotY));
  });
}

/** An open-fronted stable of n stalls facing local +Z. */
export function stable(b: Builder, n: number, at: Vec3, o: { roof: LineRoof; wall: number; roofColor: number; rotY?: number; horses?: number }) {
  const w = n * 2.5, d = 4;
  b.group({ at, rotY: o.rotY }, () => {
    const T = new Bag();
    T.box(-w / 2, w / 2, 0, 2.8, -d / 2, -d / 2 + 0.3);
    for (let i = 0; i <= n; i++) { const x = -w / 2 + 2.5 * i; T.box(x - 0.15, x + 0.15, 0, 2.8, -d / 2, i % n ? d * 0.1 : d / 2); }
    for (let i = 1; i < n; i++) { const x = -w / 2 + 2.5 * i; T.box(x - 0.13, x + 0.13, 0, 2.8, d / 2 - 0.26, d / 2, false); }
    T.add(b, o.wall);
    if (o.roof === 'flat') b.box(w + 0.5, 0.18, d + 0.5, P.limewashOld, { at: [0, 2.8, 0], ...Q });
    else b.gable(w, d, o.roof === 'thatch' ? 1.9 : 1.3, o.roofColor, { at: [0, 2.8, 0], overhang: 0.4, thick: o.roof === 'thatch' ? 0.28 : 0.12, wall: o.wall, ...Q });
    for (let i = 0; i < (o.horses ?? 0); i++) horse(b, [-w / 2 + 2.5 * (i + 0.5), 0, 0.5], 0, [0x7a4b32, 0xa89a86, 0x4d352a][i % 3]!);
    b.collider(w, 0.4, inGroup(at, o.rotY, 0, -d / 2));
    b.sym((s) => b.collider(0.4, d, inGroup(at, o.rotY, s * w / 2, 0)));
  });
}

/** A saddle horse, plainly blocked out; its nose is toward local +Z. */
export function horse(b: Builder, at: Vec3, rotY: number, color: number) {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      b.box(0.46, 0.56, 1.45, color, { at: [0, 0.85, 0], ...Q });
      b.beam([0, 1.25, 0.6], [0, 1.85, 1.0], 0.24, 0.38, color, Q);
      b.beam([0, 1.85, 0.9], [0, 1.62, 1.42], 0.2, 0.24, color, Q);
      for (const x of [-0.15, 0.15]) for (const z of [-0.58, 0.58]) b.box(0.13, 0.88, 0.15, tint(color, -0.05), { at: [x, 0, z], ...Q });
      b.beam([0, 1.35, -0.72], [0, 0.7, -0.9], 0.1, 0.1, tint(color, -0.12), Q);
    });
  });
}

/** The compound well: a ring of masonry, two posts and a pulley, and a trough. */
export function well(b: Builder, at: Vec3, stone: number, frame: number) {
  b.group({ at }, () => {
    b.lathe([[1.45, 0], [1.45, 0.75], [1.1, 0.75], [1.1, 0.1]], stone, { segs: 12, ...Q });
    b.cyl(1.1, 0.14, tint(P.water, -0.28), { segs: 12, ...Q });
    b.sym((s) => b.box(0.17, 2.3, 0.17, frame, { at: [s * 1.28, 0, 0], ...Q }));
    b.box(2.9, 0.17, 0.17, frame, { at: [0, 2.3, 0], ...Q });
    b.log(0.17, 0.14, frame, { at: [0, 1.95, 0], segs: 7, ...Q });
    b.box(1.9, 0.45, 0.8, stone, { at: [2.7, 0, 0], ...Q });
    b.box(1.6, 0.02, 0.5, P.water, { at: [2.7, 0.45, 0], ...Q });
    b.collider(2.9, 2.9, inGroup(at));
  });
}

/** A row of flower pots: canna, crotons and the rest. */
export function pots(b: Builder, list: [number, number, number][], flower: number, pot: number = P.terracotta) {
  return b.loose(() => {
    for (const [x, y, z] of list) {
      b.cyl(0.17, 0.3, pot, { at: [x, y, z], rTop: 0.24, segs: 6, ...Q });
      b.cone(0.3, 0.75, P.leaf, { at: [x, y + 0.28, z], segs: 5, ...Q });
      b.box(0.17, 0.17, 0.17, flower, { at: [x, y + 0.92, z], ...Q });
    }
  });
}

/** A long cane chair for the veranda. */
export function longChair(b: Builder, at: Vec3, rotY: number) {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      b.box(0.65, 0.08, 1.3, P.reed, { at: [0, 0.36, 0.15], ...Q });
      b.beam([0, 0.4, -0.45], [0, 1.05, -0.85], 0.65, 0.07, P.reed, Q);
      b.sym((s) => b.box(0.08, 0.6, 1.0, P.bark, { at: [s * 0.36, 0, -0.1], ...Q }));
    });
  });
}

/** An air conditioner's outside unit, standing on a bracket on a wall face. */
export function acUnit(b: Builder, x: number, y: number, z: number, f: Side) {
  const s = f === '+z' || f === '+x' ? 1 : -1, along = f === '+z' || f === '-z';
  b.box(along ? 0.85 : 0.32, 0.6, along ? 0.32 : 0.85, P.whiteRender, { at: along ? [x, y, z + s * 0.17] : [x + s * 0.17, y, z], ...Q });
  panes(b, [{ x: along ? x : x + s * 0.33, y: y + 0.08, z: along ? z + s * 0.33 : z, w: 0.44, h: 0.44, f }], P.cladGrey, 0.01);
}

/** The tall narrow mast trees (called ashoka in the nurseries) that line every gate after about 1980. */
export function mastTree(b: Builder, h: number, at: Vec3) {
  return b.lasting(() => {
    b.cyl(0.09, h * 0.25, P.bark, { at, segs: 4, ...Q });
    b.cyl(h * 0.1, h * 0.45, P.leafDark, { at: [at[0], at[1] + h * 0.18, at[2]], rTop: h * 0.085, segs: 6, ...Q });
    b.cone(h * 0.085, h * 0.4, P.leafDark, { at: [at[0], at[1] + h * 0.63, at[2]], segs: 6, ...Q });
  });
}
