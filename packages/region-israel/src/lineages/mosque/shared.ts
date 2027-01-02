import * as THREE from 'three';
import { P, facingAngle, mix, tint, type Builder, type Facing, type Vec3 } from '@ah/kit';

/*
 * Helpers of the mosque lineage, and the great mosque itself: one building in five states (stages 01, 02,
 * 03, 05 and 06). Its plan stands in `G`; `greatMosque` draws it, with a switch for each part, so that what
 * survives from one state to the next is drawn by the same call with the same numbers.
 *
 * The prayer wall is at -Z and looks SOUTH in the town (the plot stands at rotY 180), so +X is WEST.
 */

export type Pt = [number, number];
export const STILL = { jitter: false as const };

// ------------------------------------------------------------------ geometry

/** Quads and polygons gathered into one piece of one colour. */
export class Sheet {
  pos: number[] = [];
  poly(...p: Vec3[]): this {
    for (let i = 1; i + 1 < p.length; i++) this.pos.push(...p[0], ...p[i], ...p[i + 1]);
    return this;
  }
  /** A block without its underside. */
  block(x0: number, x1: number, y0: number, y1: number, z0: number, z1: number): this {
    for (const x of [x0, x1]) this.poly([x, y0, z0], [x, y1, z0], [x, y1, z1], [x, y0, z1]);
    for (const z of [z0, z1]) this.poly([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]);
    return this.poly([x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]);
  }
  put(b: Builder, color: number, o: { at?: Vec3; rotY?: number; glow?: boolean; jitter?: boolean } = {}): void {
    if (!this.pos.length) return;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.computeVertexNormals();
    b.add(g, color, o);
  }
}

export type Shape = 'round' | 'pointed';
const HALF: Record<Shape, Pt[]> = {
  round: [[1, 0], [0.92, 0.38], [0.71, 0.71], [0.38, 0.92], [0, 1]],
  pointed: [[1, 0], [0.93, 0.33], [0.73, 0.64], [0.41, 0.87], [0, 1]],
};
/** An arch's curve from the left springer over the crown to the right one, for half-span a and rise r. */
function curve(shape: Shape, a: number, r: number, keep = [0, 1, 2, 3, 4]): Pt[] {
  const h = HALF[shape].filter((_, i) => keep.includes(i)).map(([x, y]): Pt => [x * a, y * r]);
  return [...h.map(([x, y]): Pt => [-x, y]), ...h.slice(0, -1).reverse()];
}

export interface RowOpts {
  at: Vec3;
  rotY?: number;
  spring: number;
  rise: number;
  top: number;
  t?: number;
  /** Width of the wall left over each support. */
  pier?: number;
  shape?: Shape;
  /** Fewer facets, for rows under a roof. */
  low?: boolean;
  /** Only the arches: no top and no ends, where a roof lies on them and piers stand against them. */
  bare?: boolean;
}
/** The wall over a row of supports: n arches along `len`. The supports are separate. 30 to 40 triangles an arch. */
export function archRow(b: Builder, len: number, n: number, color: number, o: RowOpts): void {
  const S = new Sheet(), t = (o.t ?? 0.6) / 2, p = len / n, pier = o.pier ?? 0.7, a = (p - pier) / 2, y0 = o.spring, y1 = o.top;
  const c = curve(o.shape ?? 'round', a, o.rise, o.low ? [0, 2, 4] : [0, 2, 3, 4]);
  for (let i = 0; i < n; i++) {
    const m = -len / 2 + (i + 0.5) * p;
    for (let k = 0; k + 1 < c.length; k++) {
      for (const z of [t, -t]) S.poly([m + c[k][0], y0 + c[k][1], z], [m + c[k + 1][0], y0 + c[k + 1][1], z], [m + c[k + 1][0], y1, z], [m + c[k][0], y1, z]);
      S.poly([m + c[k][0], y0 + c[k][1], t], [m + c[k + 1][0], y0 + c[k + 1][1], t], [m + c[k + 1][0], y0 + c[k + 1][1], -t], [m + c[k][0], y0 + c[k][1], -t]);
    }
  }
  if (o.bare) return void S.put(b, color, { at: o.at, rotY: o.rotY });
  for (let i = 0; i <= n; i++) {
    const x = -len / 2 + i * p, l = i ? x - pier / 2 : x, r = i < n ? x + pier / 2 : x;
    S.poly([l, y0, t], [r, y0, t], [r, y0, -t], [l, y0, -t]);
    for (const z of [t, -t]) S.poly([l, y0, z], [r, y0, z], [r, y1, z], [l, y1, z]);
  }
  if (!o.low) S.poly([-len / 2, y1, t], [len / 2, y1, t], [len / 2, y1, -t], [-len / 2, y1, -t]);
  for (const x of [-len / 2, len / 2]) S.poly([x, y0, t], [x, y1, t], [x, y1, -t], [x, y0, -t]);
  S.put(b, color, { at: o.at, rotY: o.rotY });
}

const SHAFTS = [P.marble, P.greyGranite, P.melekeLimestone, P.marble, tint(P.marble, -0.08)];
/** A column taken from an older building: base, shaft, a block of a capital. About 50 triangles. `h` short of the full height breaks it off. */
export function oldColumn(b: Builder, x: number, z: number, h: number, i: number, broken = false): void {
  const r = 0.27, c = SHAFTS[((i % 5) + 5) % 5];
  b.box(0.8, 0.28, 0.8, P.melekeLimestone, { at: [x, 0.06, z] });
  b.lathe(broken ? [[r, 0.3], [r, h], [0, h]] : [[r * 1.05, 0.3], [r * 0.9, h - 0.5]], c, { at: [x, 0, z], segs: 6 });
  if (!broken) b.lathe([[0.36, h - 0.55], [0.56, h - 0.12], [0.56, h]], i % 2 ? P.marble : P.melekeLimestone, { at: [x, 0, z], segs: 4, rotY: Math.PI / 4 });
}

/** The quarter-webs of one cross-vaulted bay, seen from below: about 40 triangles. x and z are its clear edges. */
export function groin(S: Sheet, x0: number, x1: number, z0: number, z1: number, spring: number, rise: number): void {
  const C = [HALF.pointed[0], HALF.pointed[1], HALF.pointed[2], HALF.pointed[4]], cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, a = (x1 - x0) / 2, d = (z1 - z0) / 2;
  for (const along of [true, false]) for (const m of [1, -1]) for (const s of [1, -1]) for (let q = 0; q < 3; q++) {
    const at = (i: number, e: number): Vec3 => { const u = C[i][0], w = e < 0 ? u : 1, y = spring + rise * C[i][1]; return along ? [cx + s * u * a, y, cz + m * w * d] : [cx + m * w * a, y, cz + s * u * d]; };
    if (q) S.poly(at(q, -1), at(q, 1), at(q + 1, 1), at(q + 1, -1));
    else S.poly(at(0, 1), at(1, 1), at(1, -1));
  }
}
/** The low plastered swelling of one bay on the roof: 40 triangles. */
export function swelling(S: Sheet, x0: number, x1: number, z0: number, z1: number, y: number, h: number): void {
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, a = (x1 - x0) / 2 - 0.12, d = (z1 - z0) / 2 - 0.12, n = 8;
  const at = (k: number, u: number, v: number, sq: number): Vec3 => { const g = ((k + 0.5) / n) * Math.PI * 2, s = Math.sin(g), c = Math.cos(g), e = 1 + sq * (1 / Math.max(Math.abs(s), Math.abs(c)) - 1); return [cx + s * a * u * e, y + v * h, cz + c * d * u * e]; };
  for (let k = 0; k < n; k++) S.poly(at(k, 1, 0, 1), at(k + 1, 1, 0, 1), at(k + 1, 0.72, 0.62, 0.5), at(k, 0.72, 0.62, 0.5)).poly(at(k, 0.72, 0.62, 0.5), at(k + 1, 0.72, 0.62, 0.5), [cx, y + h, cz]);
}

/** A broken wall between two corners, along its longer side: its top runs up and down between `lo` and `hi`. 12 triangles a step. */
export function stump(b: Builder, x0: number, x1: number, z0: number, z1: number, lo: number, hi: number, color: number, seed: number, step = 1.5, solid = true): void {
  const alongX = x1 - x0 > z1 - z0, L = alongX ? x1 - x0 : z1 - z0, n = Math.max(1, Math.round(L / step)), S = new Sheet(), T = new Sheet();
  const h = (i: number) => { const v = Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453, w = Math.sin((i >> 2) * 5.1 + seed * 3.7) * 0.5 + 0.5; return lo + (hi - lo) * (0.4 * (v - Math.floor(v)) + 0.6 * w); };
  const p = (u: number, y: number, e: number): Vec3 => (alongX ? [x0 + u * L, y, e ? z1 : z0] : [e ? x1 : x0, y, z0 + u * L]);
  for (let i = 0; i < n; i++) {
    const a = i / n, c = (i + 1) / n, ya = h(i), yc = h(i) * 0.94 + 0.06 * h(i + 1), prev = i ? h(i - 1) * 0.94 + 0.06 * ya : 0;
    for (const e of [0, 1]) S.poly(p(a, 0, e), p(c, 0, e), p(c, yc, e), p(a, ya, e));
    T.poly(p(a, ya, 0), p(c, yc, 0), p(c, yc, 1), p(a, ya, 1));
    S.poly(p(a, prev, 0), p(a, ya, 0), p(a, ya, 1), p(a, prev, 1));
    if (i === n - 1) S.poly(p(1, 0, 0), p(1, yc, 0), p(1, yc, 1), p(1, 0, 1));
  }
  S.put(b, color);
  T.put(b, tint(color, 0.03));
  if (solid) b.collider(x1 - x0, z1 - z0, { at: [(x0 + x1) / 2, 0, (z0 + z1) / 2] });
}

// ------------------------------------------------------------------ flat ornament

export const rect = (x: number, y: number, w: number, h: number): Pt[] => [[x - w / 2, y], [x + w / 2, y], [x + w / 2, y + h], [x - w / 2, y + h]];
/** An arch-headed panel standing on (x, y), h to its crown. */
export function arched(x: number, y: number, w: number, h: number, shape: Shape = 'pointed', rise = w * 0.62, low = w < 1.3): Pt[] {
  return [[x - w / 2, y], ...curve(shape, w / 2, rise, low ? [0, 2, 4] : undefined).map(([u, v]): Pt => [x + u, y + h - rise + v]), [x + w / 2, y]];
}
/** Convex outlines drawn as single faces `z` in front of a wall, all in one piece. */
export function flat(b: Builder, outlines: Pt[][], color: number, o: { at?: Vec3; facing?: Facing; z?: number; glow?: boolean } = {}): void {
  const S = new Sheet(), z = o.z ?? 0.03;
  for (const pts of outlines) S.poly(...pts.map(([x, y]): Vec3 => [x, y, z]));
  S.put(b, color, { at: o.at, rotY: facingAngle(o.facing), glow: o.glow, ...STILL });
}
/** Abstract strokes along a band: an inscription without letters. */
export function strokes(x: number, y: number, len: number, h: number): Pt[][] {
  const n = Math.max(2, Math.round(len / (h * 0.8))), out: Pt[][] = [];
  for (let i = 0; i < n; i++) {
    const cx = x - len / 2 + (len * (i + 0.5)) / n;
    out.push(rect(cx, y + h * 0.16, h * 0.14, h * [0.68, 0.42, 0.56][i % 3]));
    if (i % 2) out.push(rect(cx + h * 0.32, y + h * 0.2, h * 0.36, h * 0.13));
  }
  return out;
}
/** An inscribed slab let into a wall: a pale panel, a raised rim, rows of strokes. */
export function inscription(b: Builder, w: number, rows: number, at: Vec3, facing: Facing = '+z'): void {
  const h = 0.32;
  flat(b, [rect(0, -0.1, w + 0.2, rows * h + 0.2)], P.marble, { at, facing, z: 0.04 });
  flat(b, Array.from({ length: rows }, (_, i) => strokes(0, i * h, w, h)).flat(), tint(P.fieldStone, -0.3), { at, facing, z: 0.06 });
}

// ------------------------------------------------------------------ small things

/** A block between two corners, solid to walkers if `solid`. */
export function slab(b: Builder, x0: number, x1: number, z0: number, z1: number, y0: number, y1: number, color: number, o: { solid?: boolean; jitter?: boolean } = {}): void {
  b.box(x1 - x0, y1 - y0, z1 - z0, color, { at: [(x0 + x1) / 2, y0, (z0 + z1) / 2], jitter: o.jitter });
  if (o.solid) b.collider(x1 - x0, z1 - z0, { at: [(x0 + x1) / 2, 0, (z0 + z1) / 2] });
}
/** A hanging glass lamp and its light on the floor. */
export function hangingLamp(b: Builder, at: Vec3, r = 3.6, color = 0xffb066): void {
  return b.loose(() => {
    b.box(0.18, 0.26, 0.18, P.windowLit, { at, ...STILL });
    b.beam([at[0], at[1] + 0.26, at[2]], [at[0], at[1] + 1.2, at[2]], 0.03, 0.03, P.iron);
    b.light([at[0], 0.1, at[2]], r, color);
  });
}
/** A wooden pulpit against the prayer wall, its stair rising towards -Z. */
export function pulpit(b: Builder, at: Vec3, color: number = P.cedarBeam): void {
  return b.loose(() => {
    b.group({ at }, () => {
      b.stairs(0.85, 1.7, 2.2, 6, color, { at: [0, 0, 1.5] });
      b.box(0.85, 1.7, 0.7, color, { at: [0, 0, 0.05] });
      for (const x of [-0.38, 0.38]) for (const z of [-0.26, 0.34]) b.box(0.08, 1.5, 0.08, color, { at: [x, 1.7, z] });
      b.pyramid(0.95, 0.85, 0.7, color, { at: [0, 3.2, 0.05] });
    });
  });
}
/** The kerb round an opening in a cistern's vault: a square ring of stone with darkness inside. 26 triangles. */
export function hatch(b: Builder, x: number, z: number, color: number, h = 0.45, w = 1.1): void {
  const q = Math.SQRT2 / 2;
  b.lathe([[(w / 2 + 0.24) * 2 * q, 0], [(w / 2 + 0.24) * 2 * q, h], [w * q, h], [w * q, 0.12]], color, { at: [x, 0.05, z], segs: 4, rotY: Math.PI / 4 });
  b.box(w, 0.04, w, 0x24262a, { at: [x, 0.13, z], ...STILL, glow: false });
}
/** Loose stones in a heap, or sorted in a low stack. */
export function heap(b: Builder, x: number, z: number, r: number, color: number, seed: number): void {
  const S = new Sheet(), T = new Sheet(), h = (i: number) => { const v = Math.sin(i * 91.7 + seed * 37.3) * 9631.7; return v - Math.floor(v); }, n = 7;
  const ring = (k: number, u: number, y: number): Vec3 => { const a = (k / n) * Math.PI * 2, q = r * u * (0.8 + 0.35 * h(k % n)); return [Math.sin(a) * q, y * (0.7 + 0.6 * h((k % n) + 20)), Math.cos(a) * q]; };
  for (let k = 0; k < n; k++) S.poly(ring(k, 1, 0), ring(k + 1, 1, 0), ring(k + 1, 0.55, r * 0.32), ring(k, 0.55, r * 0.32)).poly(ring(k, 0.55, r * 0.32), ring(k + 1, 0.55, r * 0.32), [0, r * 0.45, 0]);
  for (let i = 0; i < 5; i++) { const a = h(i + 40) * 6.3, q = r * (0.5 + 0.7 * h(i + 50)), s = 0.16 + 0.16 * h(i + 60), X = Math.sin(a) * q, Z = Math.cos(a) * q; T.block(X - s, X + s, 0, 0.3 + r * 0.25 * h(i + 70), Z - s * 0.8, Z + s * 0.8); }
  S.put(b, color, { at: [x, 0.02, z] });
  T.put(b, tint(color, 0.05), { at: [x, 0.02, z] });
}
/** A squared stack of stones picked out of the ruins for use again. */
export function stack(b: Builder, x: number, z: number, color: number, along: 'x' | 'z' = 'x'): void {
  const S = new Sheet();
  for (let y = 0; y < 3; y++) for (let i = 0; i < 4 - y; i++) { const u = (i - (3 - y) / 2) * 0.85, e = ((i * 7 + y * 3) % 4) * 0.05; if (along === 'x') S.block(u - 0.4, u + 0.4, y * 0.42, y * 0.42 + 0.4, -0.4 - e, 0.45 - e); else S.block(-0.4 - e, 0.45 - e, y * 0.42, y * 0.42 + 0.4, u - 0.4, u + 0.4); }
  S.put(b, color, { at: [x, 0.06, z] });
}
/** A Muslim grave: a low plastered bed with two upright stones, lying across the direction of prayer. 38 triangles. */
export function grave(b: Builder, x: number, z: number, color: number, s = 1): void {
  return b.lasting(() => {
    const S = new Sheet();
    S.block(-0.95 * s, 0.95 * s, 0, 0.34 * s, -0.42 * s, 0.42 * s);
    for (const e of [-1, 1]) S.block(e * 0.84 * s - 0.08, e * 0.84 * s + 0.08, 0.3 * s, (e > 0 ? 0.95 : 0.75) * s, -0.2 * s, 0.2 * s);
    S.put(b, color, { at: [x, 0, z] });
  });
}

// ------------------------------------------------------------------ the square tower

export interface TowerOpts {
  /** Half the width of the shaft at the foot, the height of a storey and how many there are. */
  r: number;
  sh: number;
  n: number;
  color: number;
  /** Storeys whose corners are clasped by buttresses. */
  buttress?: number;
  /** Pointed niches in a face (default 3). */
  niches?: 1 | 3;
  taper?: number;
  /** The dome of the lantern has fallen. */
  broken?: boolean;
  door?: Facing;
  /** Leave out gallery and lantern (a stage to build on). */
  bare?: boolean;
}
/** Height of the floor of the gallery, and of the top of the lantern's dome. */
export const towerHeights = (o: TowerOpts): { floor: number; top: number } => { const f = o.n * o.sh; return { floor: f, top: f + 0.1 + o.r * 1.18 }; };
/**
 * The square stone minaret of Syria and Palestine: the kit's `b.minaret` 'square' drawn again with niches that
 * are really sunk into the wall, and with its lantern in separate pieces so that it can lose its dome. Every face
 * of every storey has its pointed niches; the middle one holds a pair of windows on a small column.
 */
export function squareTower(b: Builder, at: Vec3, o: TowerOpts): void {
  const { r, sh, n } = o, body = n * sh, tp = o.taper ?? 0.05, nb = o.buttress ?? 0, m = o.niches ?? 3, sq = Math.SQRT2, deep = r * 0.1;
  const R = (y: number) => r * (1 - (tp * y) / body), c = o.color, doorK = Math.round(facingAngle(o.door ?? '+z') / (Math.PI / 2) + 4) % 4;
  const W = new Sheet(), F = new Sheet(), D = new Sheet(), C = new Sheet();
  b.group({ at }, () => {
    for (let k = 0; k < 4; k++) {
      const a = (k * Math.PI) / 2, s = Math.round(Math.sin(a)), q = Math.round(Math.cos(a));
      const f = (u: number, y: number, z: number): Vec3 => { const e = R(y) + z; return [s * e + q * u, y, q * e - s * u]; };
      for (let i = 0; i < n; i++) {
        const y0 = i * sh, y1 = y0 + sh, span = r * (i < nb ? 1.5 : 1.74), w = span / m, nw = w * 0.68, foot = y0 + sh * (i ? 0.15 : 0.24), nh = sh * (i ? 0.68 : 0.6);
        const doorway = i === 0 && k === doorK;
        const holes = doorway ? [arched(0, 0.02, r * 0.62, Math.min(sh * 0.62, 3))] : Array.from({ length: m }, (_, j) => arched((j - (m - 1) / 2) * w, foot, nw, nh, 'pointed', nw * 0.66, m === 3));
        // the face, pierced by its niches
        const e0 = R(y0), e1 = R(y1), sheet = [[-e0, y0], [e0, y0], [e1, y1], [-e1, y1]].map(([x, y]) => new THREE.Vector2(x, y)), inner = holes.map((h) => h.slice().reverse().map(([x, y]) => new THREE.Vector2(x, y)));
        const all = [sheet, ...inner].flat();
        for (const t of THREE.ShapeUtils.triangulateShape(sheet, inner)) W.poly(...t.map((v): Vec3 => f(all[v].x, all[v].y, 0)));
        for (const [j, h] of holes.entries()) {
          for (let v = 0; v < h.length; v++) { const p0 = h[v], p1 = h[(v + 1) % h.length]; W.poly(f(...p0, 0), f(...p1, 0), f(...p1, -deep), f(...p0, -deep)); }
          (doorway ? D : F).poly(...h.map(([x, y]) => f(x, y, -deep)));
          if (doorway) continue;
          // windows: a pair on a colonnette in the middle niche, one slit in each of the others from the third storey up
          const mid = m === 1 || j === 1, x = (j - (m - 1) / 2) * w, wy = foot + nh * 0.2;
          if (mid && (i > 0 || m === 1)) {
            const ww = nw * 0.36, wh = nh * 0.5;
            for (const e of [-1, 1]) D.poly(...arched(x + e * nw * 0.22, wy, ww, wh).map(([u, y]) => f(u, y, -deep + 0.03)));
            const cw = nw * 0.045;
            C.poly(f(x - cw, wy, -deep + 0.1), f(x + cw, wy, -deep + 0.1), f(x + cw, wy + wh * 0.72, -deep + 0.1), f(x - cw, wy + wh * 0.72, -deep + 0.1));
          } else if (i > 1) D.poly(...arched(x, wy, nw * 0.34, nh * 0.42).map(([u, y]) => f(u, y, -deep + 0.03)));
        }
      }
      // brackets under the gallery
      if (!o.bare) for (let j = 0; j < 7; j++) {
        const u = ((j - 3) / 3) * r * 0.86, v = r * 0.045, y = body - r * 0.3, z = r * 0.26;
        for (const e of [-1, 1]) C.poly(f(u + e * v, y, 0), f(u + e * v, body - 0.1, 0), f(u + e * v, body - 0.1, z), f(u + e * v, body - r * 0.12, z));
        C.poly(f(u - v, y, 0), f(u + v, y, 0), f(u + v, body - r * 0.12, z), f(u - v, body - r * 0.12, z)).poly(f(u - v, body - r * 0.12, z), f(u + v, body - r * 0.12, z), f(u + v, body - 0.1, z), f(u - v, body - 0.1, z));
      }
    }
    W.put(b, c);
    F.put(b, tint(c, -0.1));
    D.put(b, tint(c, -0.5), { ...STILL, glow: false });
    C.put(b, tint(c, 0.05));
    // string courses between the storeys
    for (let i = 1; i < n; i++) { const e = R(i * sh), y = i * sh, g = r * 0.05; b.lathe([[(e - 0.02) * sq, y - g * 2], [(e + g) * sq, y - g * 0.8], [(e + g) * sq, y + g * 0.6], [(e - 0.02) * sq, y + g]], tint(c, 0.05), { segs: 4, rotY: Math.PI / 4 }); }
    // buttresses clasping the corners, stepping back at every storey and ending in a slope
    if (nb) for (const x of [-1, 1]) for (const z of [-1, 1]) {
      const pr: Pt[] = [], half = r * 0.17;
      for (let i = 0; i < nb; i++) { const e = r * (0.24 - i * 0.03); pr.push([e * sq, i * sh], [e * sq, (i + 1) * sh - (i === nb - 1 ? r * 0.35 : 0.12)]); }
      pr.push([r * 0.02, nb * sh]);
      b.lathe(pr, tint(c, 0.02), { at: [x * (r - half * 0.62), 0, z * (r - half * 0.62)], segs: 4, rotY: Math.PI / 4 });
    }
    if (o.bare) return;
    // the gallery and its parapet
    const e = R(body) + r * 0.3, ph = Math.min(1.05, r * 0.42);
    b.lathe([[(e - 0.5) * sq, body - 0.12], [e * sq, body - 0.12], [e * sq, body + ph], [(e - 0.2) * sq, body + ph], [(e - 0.2) * sq, body + 0.08], [0, body + 0.08]], tint(c, 0.04), { segs: 4, rotY: Math.PI / 4 });
    // the round lantern
    const rl = r * 0.46, lh = r * 0.72, L = new Sheet();
    b.lathe([[rl, body + 0.08], [rl, body + lh - 0.2], [rl * 1.1, body + lh - 0.12], [rl * 1.1, body + lh], [0, body + lh]], tint(c, 0.02), { segs: 12 });
    for (let k = 0; k < 6; k++) { const g = (k * Math.PI) / 3 + Math.PI / 12, x = Math.sin(g), z = Math.cos(g), d = rl * Math.cos(Math.PI / 12) + 0.03; L.poly(...arched(0, body + 0.25, rl * 0.42, lh * 0.66).map(([u, y]): Vec3 => [x * d + z * u, y, z * d - x * u])); }
    L.put(b, tint(c, -0.5), { ...STILL, glow: false });
    if (!o.broken) b.lathe([[rl * 1.02, 0], [rl * 0.94, rl * 0.42], [rl * 0.66, rl * 0.76], [0, rl]], tint(c, 0.04), { at: [0, body + lh, 0], segs: 12 });
  });
  b.collider(2 * r + (nb ? r * 0.14 : 0), 2 * r + (nb ? r * 0.14 : 0), { at: [at[0], 0, at[2]] });
}

// ------------------------------------------------------------------ the great mosque

const T = 0.9, X = 28.2, Q = -30.2, N = 29.6, PITCH = 4.2, HF = -18;
/**
 * The plan of the great mosque. X: outer half width; Q and N: outer faces of the prayer wall and the north wall; T
 * their thickness; HF: the line of the hall's front arcade, MID of its middle row; SIDE: the line of the side
 * arcades; ROOF: underside of the roofs; WALL: top of the walls; B: the thirteen bays of the hall, 4.2 m each.
 */
export const G = { X, Q, N, T, HF, MID: (Q + T + HF) / 2, SIDE: X - T - PITCH, PITCH, ROOF: 5.7, WALL: 6.35, TOWER: [0, 0, 26.9] as Vec3 };
/** The middle of support k (0 to 13) of the hall, from the east end (-X) to the west end. */
export const col = (k: number): number => -X + T + k * PITCH;
const SIDE_N = 11, SIDE_LEN = N - T - HF;
export const STONE = P.melekeLimestone;
export const WHITE = P.limePlasterLevant;
const PIERS = [3, 6, 7, 10];

/** The three cisterns: the eastern one has the stair and can be looked into. x0..x1 and z0..z1 is the paving over its cut. */
export const CIS = { x: -12.6, z: 0.6, w: 4.6, d: 15, depth: 2.6, sw: 1.7, sd: 5.4, x0: -16.7, x1: -8.5, z0: -8.7, z1: 15.3 };
const HATCHES: Pt[] = [[12.6, -4.4], [12.6, 0.6], [12.6, 5.6], [-5.2, -12.4], [0, -12.4], [5.2, -12.4]];
const HATCHES_E: Pt[] = [[-12.6, -4.4], [-12.6, 0.6], [-12.6, 5.6]];

/** The cisterns, which never move: kerbs in the paving, and the stair down to the eastern one, open to view when the model is looked into. */
function cisterns(b: Builder, o: { plaster: number; kerb: number; paving: number; wet: boolean; rail?: boolean; choked?: boolean }): void {
  const { x, z, w, d, depth, sw, sd } = CIS, zs = z + d / 2, shut = !b.cutaway;
  b.cutPits(
    [
      { x, z: zs + sd / 2, w: sw, d: sd, depth, steps: { side: '+z', tread: 0.34 }, color: o.plaster, skip: ['-z'] },
      { x, z, w, d, depth, color: o.plaster, closed: shut, skip: ['+z'], water: o.wet ? 1.95 : undefined },
    ],
    { margin: 1.8, rough: false, paving: o.paving, color: o.plaster },
  );
  const wall = new Sheet();
  if (shut) {
    // the foot of the stair: a dark arch leading in under the paving
    wall.poly([x - sw / 2, -depth, zs], [x + sw / 2, -depth, zs], [x + sw / 2, 0.08, zs], [x - sw / 2, 0.08, zs]);
    flat(b, [arched(x, -depth, 1.3, 2.1)], 0x24262a, { at: [0, 0, zs], glow: false });
    for (const [a, c] of HATCHES_E) hatch(b, a, c, o.kerb);
  } else {
    for (const e of [-1, 1]) wall.poly([x + (e * sw) / 2, -depth, zs], [x + (e * w) / 2, -depth, zs], [x + (e * w) / 2, 0.08, zs], [x + (e * sw) / 2, 0.08, zs]);
    // cross-arches that carried the vault, which is taken off here; they rest on pillars against the side walls
    for (const u of [-4.7, 0.1, 4.9]) {
      archRow(b, w, 1, tint(o.plaster, 0.02), { at: [x, 0, z + u], spring: -1.35, rise: 1.15, top: 0.07, t: 0.7, pier: 0.9, shape: 'pointed' });
      for (const e of [-1, 1]) b.box(0.45, depth - 1.35, 0.7, tint(o.plaster, 0.03), { at: [x + e * (w / 2 - 0.225), -depth, z + u] });
    }
  }
  wall.put(b, tint(o.plaster, -0.02));
  for (const [a, c] of HATCHES) hatch(b, a, c, o.kerb);
  // a low kerb round the head of the stair, open at the end where one goes down
  for (const e of [-1, 1]) b.box(0.25, o.choked ? 0.3 : 0.55, sd + 0.3, o.kerb, { at: [x + e * (sw / 2 + 0.14), 0.05, zs + sd / 2 - 0.1] });
  b.box(sw + 0.55, o.choked ? 0.3 : 0.55, 0.25, o.kerb, { at: [x, 0.05, zs - 0.14] });
}

/** The court's floor, in blocks round the paving over the cut. `from` and `to` limit it in x, for a half-paved court. */
function paving(b: Builder, color: number, from: number, to: number): void {
  const z0 = HF + 0.3, z1 = N - T, y = 0.075, put = (a: number, c: number, e: number, f: number) => { const p = Math.max(a, from), q = Math.min(c, to); if (q - p > 0.1) slab(b, p, q, e, f, 0, y, color, STILL); };
  put(-G.SIDE, CIS.x0, z0, z1);
  put(CIS.x0, CIS.x1, z0, CIS.z0);
  put(CIS.x0, CIS.x1, CIS.z1, z1);
  put(CIS.x1, G.SIDE, z0, z1);
  // joints, as thin strips
  const S = new Sheet(), line = (a: number, c: number, e: number, f: number) => { const p = Math.max(a, from), q = Math.min(c, to); if (q > p) S.poly([p, y + 0.012, e], [q, y + 0.012, e], [q, y + 0.012, f], [p, y + 0.012, f]); };
  for (let z = z0 + 3; z < z1 - 1; z += 3.2) { const cut = z > CIS.z0 && z < CIS.z1; line(-G.SIDE, cut ? CIS.x0 : to, z, z + 0.07); if (cut) line(CIS.x1, G.SIDE, z, z + 0.07); }
  for (let x = -G.SIDE + 3.1; x < G.SIDE - 1; x += 3.1) { const cut = x > CIS.x0 && x < CIS.x1; if (cut) { line(x, x + 0.07, z0, CIS.z0); line(x, x + 0.07, CIS.z1, z1); } else line(x, x + 0.07, z0, z1); }
  S.put(b, tint(color, -0.07), STILL);
}

/** The enclosing walls. `west` is the state of the west wall, `middle` whether the north wall runs through where the tower will stand. */
function walls(b: Builder, o: { west: 'old' | 'broken' | 'new'; middle: boolean }): void {
  const c = STONE, dark = tint(STONE, -0.42), m = { manner: 'block' as const, course: 0.7, stone: 1.7, jitter: false }, H = G.WALL;
  const door = (x: number, side: '+z' | '+x' | '-x') => ({ side, x, w: 2.6, h: 3.7, shape: 'round' as const, through: true, surround: tint(STONE, 0.05) });
  // the prayer wall, with a row of small high windows
  b.ashlar(2 * X, H, T, c, { at: [0, 0, Q + T / 2], ...m, stones: 80, only: ['-z'], openings: [0, 2, 4, 8, 10, 12].map((k) => ({ side: '-z' as const, x: (k - 6) * PITCH, sill: 3.5, w: 0.8, h: 1.4, shape: 'round' as const, color: dark, reveal: 0.3 })) });
  b.collider(2 * X, T, { at: [0, 0, Q + T / 2] });
  // the two long sides, each with a door into the portico
  const len = N - Q - 2 * T, zc = (N + Q) / 2, dz = 6;
  const side = (s: 1 | -1, color: number) => {
    const f = s > 0 ? ('+x' as const) : ('-x' as const);
    b.ashlar(T, H, len, color, { at: [s * (X - T / 2), 0, zc], ...m, stones: 72, only: [f], openings: [door(s > 0 ? zc - dz : dz - zc, f)] });
    b.collider(T, dz - 1.3 - Q, { at: [s * (X - T / 2), 0, (dz - 1.3 + Q) / 2] });
    b.collider(T, N - dz - 1.3, { at: [s * (X - T / 2), 0, (N + dz + 1.3) / 2] });
  };
  side(-1, c);
  if (o.west === 'broken') {
    stump(b, X - T, X, Q + T, HF - 0.6, 3.6, 5.9, c, 3.1);
    stump(b, X - T, X, HF - 0.6, 4.4, 1.2, 3.4, c, 5.3);
    stump(b, X - T, X, 7.6, N - T, 0.9, 3.9, c, 8.2);
  } else side(1, o.west === 'new' ? tint(P.mizziLimestone, 0.03) : c);
  // the north wall on either side of the place of the tower, each half with a door
  const half = X - 3.1;
  b.sym((s) => {
    b.ashlar(half, H, T, c, { at: [s * (3.1 + half / 2), 0, N - T / 2], ...m, stones: 36, only: ['+z'], openings: [door(s * 11 - s * (3.1 + half / 2), '+z')] });
    b.collider(9.7 - 3.1, T, { at: [s * (9.7 + 3.1) / 2, 0, N - T / 2] });
    b.collider(X - 12.3, T, { at: [s * (X + 12.3) / 2, 0, N - T / 2] });
  });
  if (o.middle) { b.ashlar(6.2, H, T, c, { at: [0, 0, N - T / 2], ...m, stones: 9, only: ['+z'] }); b.collider(6.2, T, { at: [0, 0, N - T / 2] }); }
  // thresholds of the doors
  b.sym((s) => b.box(2.6, 0.1, T + 0.3, tint(c, 0.03), { at: [s * 11, 0, N - T / 2 + 0.1], ...STILL }));
  for (const s of o.west === 'broken' ? [-1] : [-1, 1]) b.box(T + 0.3, 0.1, 2.6, tint(c, 0.03), { at: [s * (X - T / 2 + 0.1), 0, dz], ...STILL });
  // shallow buttresses
  const B = (x: number, z: number, w: number, d: number) => b.box(w, H - 1.1, d, tint(c, 0.02), { at: [x, 0, z], ...STILL });
  for (const x of [-27.4, -18.3, -9.2, 0, 9.2, 18.3, 27.4]) B(x, Q - 0.18, 1.5, 0.38);
  for (const x of [-27.4, -20, 20, 27.4]) B(x, N + 0.18, 1.5, 0.38);
  for (const z of [-29.4, -21, -12.5, -3.5, 14, 21.5, 28.8]) { B(-X - 0.18, z, 0.38, 1.5); if (o.west !== 'broken') B(X + 0.18, z, 0.38, 1.5); }
  if (o.west === 'broken') B(X + 0.18, -29.4, 0.38, 1.5);
}

/** The roof of one side portico, its arcade of eleven arches and the columns under it. s = 1 is the west side. */
function portico(b: Builder, s: 1 | -1, shape: Shape): void {
  const zc = (HF + N - T) / 2, x = s * G.SIDE, p = SIDE_LEN / SIDE_N;
  archRow(b, SIDE_LEN, SIDE_N, WHITE, { at: [x, 0, zc], rotY: Math.PI / 2, spring: 3.4, rise: 1.72, top: G.ROOF, shape });
  for (let i = 1; i < SIDE_N; i++) { oldColumn(b, x, HF + i * p, 3.4, i + (s > 0 ? 2 : 0)); b.collider(0.6, 0.6, { at: [x, 0, HF + i * p] }); }
  slab(b, Math.min(x - s * 0.35, s * (X - T)), Math.max(x - s * 0.35, s * (X - T)), HF + 0.3, N - T, G.ROOF, G.ROOF + 0.3, tint(P.mudPlasterLevant, 0.05));
  b.box(0.3, 0.4, SIDE_LEN - 0.4, WHITE, { at: [x - s * 0.16, G.ROOF + 0.29, zc + 0.2] });
  slab(b, Math.min(x, s * (X - T)), Math.max(x, s * (X - T)), HF + 0.3, N - T, 0, 0.09, tint(P.mizziLimestone, 0.05));
}
/** The same portico fallen: bases and stumps of columns on their line. */
function fallenPortico(b: Builder, s: 1 | -1, keep = [1, 2, 4, 5, 7, 8, 10]): void {
  const x = s * G.SIDE, p = SIDE_LEN / SIDE_N;
  for (const i of keep) { oldColumn(b, x, HF + i * p, [1.3, 0.7, 2.2, 1.0][i % 4], i + (s > 0 ? 2 : 0), true); b.collider(0.6, 0.6, { at: [x, 0, HF + i * p] }); }
}

/** The caliphs' hall: thirteen round arches on columns and piers, a second row behind, a flat roof on beams. `patched` is its state after 1033. */
function columnHall(b: Builder, patched: boolean): void {
  const len = 13 * PITCH, z1 = Q + T, row = { spring: 3.4, rise: 1.75, top: G.ROOF };
  archRow(b, len, 13, WHITE, { at: [0, 0, HF], ...row, t: 0.7 });
  archRow(b, len, 13, WHITE, { at: [0, 0, G.MID], ...row, low: true });
  for (let k = 1; k < 13; k++) for (const z of [HF, G.MID]) {
    if (z === HF && PIERS.includes(k)) b.box(0.8, 3.4, 0.9, STONE, { at: [col(k), 0, z] });
    else oldColumn(b, col(k), z, 3.4, k * (z === HF ? 1 : 2) + 1);
    b.collider(0.7, 0.7, { at: [col(k), 0, z] });
  }
  b.sym((s) => { b.box(0.4, 3.4, 0.9, STONE, { at: [s * (X - T - 0.2), 0, HF] }); });
  slab(b, -X + T, X - T, z1, HF + 0.35, 0, 0.1, tint(P.mizziLimestone, 0.06));
  // the roof in four lengths, so that its west end can be missing, and the beams that show at its edge
  const roof = tint(P.mudPlasterLevant, 0.05), y = G.ROOF;
  const lengths: Pt[] = [[-X + T, col(5)], [col(5), col(8)], [col(8), col(10)], [col(10), X - T]];
  for (const [i, [x0, x1]] of lengths.entries()) {
    if (patched && i === 3) continue;
    slab(b, x0, x1, z1, HF + 0.45, y, y + 0.3, roof, STILL);
    b.box(x1 - x0, 0.4, 0.3, WHITE, { at: [(x0 + x1) / 2, y + 0.29, HF + 0.25], ...STILL });
    const S = new Sheet();
    for (let x = x0 + 0.5; x < x1; x += 1.05) S.block(x - 0.09, x + 0.09, y - 0.22, y, HF + 0.3, HF + 0.75);
    S.put(b, P.cedarBeam);
  }
}

/** The dome over the bay before the prayer niche, on a square base and an eight-sided drum. */
function nicheDome(b: Builder, state: 'first' | 'low' | 'stone'): void {
  const z = (G.MID + Q + T) / 2, y = G.ROOF + 0.28, c = state === 'stone' ? tint(P.mizziLimestone, 0.03) : WHITE, h = state === 'low' ? 0.35 : 0.9;
  b.box(4.5, h, 4.5, c, { at: [0, y, z] });
  if (state !== 'low') {
    b.lathe([[2.15, 0], [2.15, 1.15], [1.9, 1.15]], c, { at: [0, y + h, z], segs: 8, rotY: Math.PI / 8 });
    for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4, q = 2.15 * Math.cos(Math.PI / 8); flat(b, [arched(0, 0.2, 0.5, 0.8, state === 'stone' ? 'pointed' : 'round')], tint(STONE, -0.42), { at: [Math.sin(a) * q, y + h, z + Math.cos(a) * q], facing: a, glow: false }); }
  }
  const d = y + h + (state === 'low' ? 0 : 1.15), k = state === 'low' ? 1.15 : state === 'stone' ? 2.05 : 1.8;
  b.lathe([[1.95, 0], [1.88, k * 0.32], [1.55, k * 0.65], [0.9, k * 0.91], [0, k]], state === 'stone' ? P.vaultPlaster : c, { at: [0, d, z], segs: 14 });
}

/** The prayer niche in the south wall, with its frame, and the pulpit to its right. */
function niche(b: Builder, shape: Shape, c: number): void {
  const z = Q + T;
  flat(b, [arched(0, 0.1, 3.4, 4.5, shape, 1.7)], c, { at: [0, 0, z], z: 0.05 });
  flat(b, [arched(0, 0.1, 2.0, 3.5, shape, 1.05)], tint(c, -0.16), { at: [0, 0, z], z: 0.09 });
  flat(b, [-0.7, -0.35, 0, 0.35, 0.7].map((x) => rect(x, 0.15, 0.17, 1.9)), P.marble, { at: [0, 0, z], z: 0.12 });
  pulpit(b, [2.9, 0.1, z + 0.45]);
}

/** Pointed cross vaults on square piers, in two rows of thirteen bays, or as many as still stand. */
export function vaultHall(b: Builder, o: { bays?: Pt[]; centre: 'swelling' | 'dome' | 'none' }): void {
  const sp = 2.75, ri = 2.2, t = 0.85, z1 = Q + T, c = tint(P.mizziLimestone, 0.03), inside = P.vaultPlaster, y = G.ROOF;
  const runs = o.bays ?? [[0, 13]], rows: Pt[] = [[z1, G.MID], [G.MID, HF]];
  for (const [k0, k1] of runs) {
    const n = k1 - k0, len = n * PITCH, cx = (col(k0) + col(k1)) / 2, V = new Sheet(), W = new Sheet();
    const arch = { spring: sp, rise: ri, top: y, shape: 'pointed' as const, t, pier: t };
    archRow(b, len, n, c, { at: [cx, 0, HF], ...arch });
    archRow(b, len, n, tint(inside, -0.03), { at: [cx, 0, G.MID], ...arch, low: true });
    for (let k = k0; k <= k1; k++) {
      const wall = k === 0 || k === 13, x = col(k), w = wall ? t / 2 : t, dx = k === 0 ? t / 4 : k === 13 ? -t / 4 : 0;
      for (const [i, z] of [HF, G.MID].entries()) {
        b.box(w, sp, t, i ? tint(inside, -0.02) : c, { at: [x + dx, 0, z] });
        if (!i) b.box(w + (wall ? 0 : 0.14), 0.16, t + 0.14, tint(c, 0.04), { at: [x + dx, sp - 0.15, z] });
        b.collider(w, t, { at: [x + dx, 0, z] });
      }
      // arches across each aisle
      if (!wall) for (const [a, d] of rows) archRow(b, d - a - t * (a === z1 ? 0.5 : 1), 1, tint(inside, -0.05), { at: [x, 0, (a + d) / 2 - (a === z1 ? t / 4 : 0)], rotY: Math.PI / 2, spring: sp, rise: ri, top: y, shape: 'pointed', t, pier: 0.02, low: true, bare: true });
    }
    const S = new Sheet();
    for (let k = k0; k < k1; k++) for (const [a, d] of rows) {
      const mid = k === 6 && a === z1;
      groin(V, col(k) + t / 2, col(k + 1) - t / 2, a + (a === z1 ? 0 : t / 2), d - t / 2, sp, ri);
      if (!mid) swelling(S, col(k), col(k + 1), a, d, y + 0.3, 0.75);
      else if (o.centre === 'swelling') swelling(W, col(k), col(k + 1), a, d, y + 0.3, 0.75);
    }
    V.put(b, inside);
    slab(b, col(k0) - (k0 ? t / 2 : 0), col(k1) + (k1 < 13 ? t / 2 : 0), z1, HF + t / 2, y, y + 0.32, tint(P.vaultPlaster, -0.03), STILL);
    S.put(b, P.vaultPlaster);
    W.put(b, P.vaultPlaster);
    b.box(len + (k0 ? t / 2 : 0) + (k1 < 13 ? t / 2 : 0), 0.45, 0.3, c, { at: [cx + ((k1 < 13 ? t / 4 : 0) - (k0 ? t / 4 : 0)), y + 0.3, HF + t / 2 - 0.15], ...STILL });
  }
}

/** The place for washing in the middle of the court: a basin, with a timber roof (the first), bare, or with a stone pavilion (1190). */
function washing(b: Builder, roof: 'timber' | 'none' | 'stone'): void {
  const z = 6, w = 2.7, q = Math.SQRT2;
  b.lathe([[w * q, 0], [w * q, 0.62], [(w - 0.35) * q, 0.62], [(w - 0.35) * q, 0.3]], P.marble, { at: [0, 0.06, z], segs: 4, rotY: Math.PI / 4 });
  b.box(2 * w - 0.7, 0.03, 2 * w - 0.7, P.water, { at: [0, 0.45, z], mat: 'glass' });
  b.collider(2 * w, 2 * w, { at: [0, 0, z] });
  const e = 3.15;
  if (roof === 'timber') {
    for (const [i, [x, d]] of ([[-e, -e], [e, -e], [e, e], [-e, e]] as Pt[]).entries()) oldColumn(b, x, z + d, 3.1, i);
    b.box(2 * e + 0.6, 0.35, 2 * e + 0.6, P.cedarBeam, { at: [0, 3.1, z] });
    b.pyramid(2 * e + 0.6, 2 * e + 0.6, 1.7, P.romanTile, { at: [0, 3.45, z], overhang: 0.35 });
  } else if (roof === 'stone') {
    const c = tint(P.mizziLimestone, 0.04);
    for (const x of [-e, e]) for (const d of [-e, e]) b.box(0.8, 2.4, 0.8, c, { at: [x, 0, z + d] });
    for (const s of [-1, 1]) {
      archRow(b, 2 * e + 0.8, 1, c, { at: [0, 0, z + s * e], spring: 2.4, rise: 2.0, top: 5.0, shape: 'pointed', t: 0.8, pier: 1.6 });
      archRow(b, 2 * e - 0.8, 1, c, { at: [s * e, 0, z], rotY: Math.PI / 2, spring: 2.4, rise: 2.0, top: 5.0, shape: 'pointed', t: 0.8, pier: 0.02 });
    }
    b.box(2 * e + 0.8, 0.25, 2 * e + 0.8, c, { at: [0, 5.0, z] });
    b.lathe([[2.9, 0], [2.75, 0.75], [2.15, 1.55], [1.2, 2.1], [0, 2.3]], P.vaultPlaster, { at: [0, 5.25, z], segs: 12 });
  }
}

export interface GreatOpts {
  /** 'first': as built about 720. 'patched': after 1033. 'vaulted': from 1190. */
  hall: 'first' | 'patched' | 'vaulted';
  west: 'old' | 'broken' | 'new';
  dome: 'first' | 'low' | 'stone' | 'none';
  washing: 'timber' | 'none' | 'stone';
  /** Is the north wall whole in the middle (no tower there yet)? */
  middle: boolean;
  /** How far the paving still shows: the whole court, or only its eastern part. */
  paved: 'all' | 'half';
  cistern: number;
}
/** The great mosque with its walls standing: stages 01, 02, 03 and 05. */
export function greatMosque(b: Builder, o: GreatOpts): void {
  const pave = tint(P.mizziLimestone, 0.06);
  walls(b, o);
  cisterns(b, { plaster: o.cistern, kerb: STONE, paving: pave, wet: true });
  paving(b, pave, -G.SIDE, o.paved === 'all' ? G.SIDE : 6.2);
  portico(b, -1, 'round');
  if (o.west === 'broken') { fallenPortico(b, 1); slab(b, G.SIDE, X - T, HF + 0.3, N - T, 0, 0.06, mix(P.rendzinaSoil, P.summerGrass, 0.25), STILL); }
  else portico(b, 1, o.west === 'new' ? 'pointed' : 'round');
  washing(b, o.washing);
  if (o.hall === 'vaulted') vaultHall(b, { centre: o.dome === 'stone' ? 'dome' : 'swelling' });
  else columnHall(b, o.hall === 'patched');
  if (o.hall === 'vaulted') slab(b, -X + T, X - T, Q + T, HF + 0.35, 0, 0.1, tint(P.mizziLimestone, 0.06));
  if (o.dome !== 'none') nicheDome(b, o.dome);
  niche(b, o.hall === 'vaulted' ? 'pointed' : 'round', o.hall === 'vaulted' ? P.mizziLimestone : WHITE);
}
/** Reed mats in rows before the prayer wall, between the supports k0 and k1. */
export function mats(b: Builder, k0: number, k1: number): void {
  return b.loose(() => {
    const S = new Sheet();
    for (let k = k0; k < k1; k++) for (const z of [-28, -26.4, -22, -20.4]) S.poly([col(k) + 0.6, 0.125, z], [col(k + 1) - 0.6, 0.125, z], [col(k + 1) - 0.6, 0.125, z + 1.1], [col(k) + 0.6, 0.125, z + 1.1]);
    S.put(b, mix(P.reedMat, P.mosaicOchre, 0.25), STILL);
  });
}

/** The great tower of 1318, the same in 05 and 06. */
export const WHITE_TOWER: TowerOpts = { r: 3.4, sh: 4.65, n: 5, color: tint(P.mizziLimestone, 0.045), buttress: 3 };
export function whiteTower(b: Builder, broken = false): void {
  squareTower(b, G.TOWER, { ...WHITE_TOWER, broken });
  inscription(b, 2.4, 3, [0, 3.35, G.TOWER[2] + WHITE_TOWER.r]);
}

/** The first minaret on the north wall, if there was one: a square stub (`h` 8.5), or what a later stage finds of it. */
export function firstStub(b: Builder, broken: boolean): void {
  const z = N - T - 2.2;
  if (broken) return stump(b, -2.2, 2.2, z - 2.2, z + 2.2, 6.6, 7.8, STONE, 21, 1.1);
  slab(b, -2.2, 2.2, z - 2.2, z + 2.2, 0, 8.6, STONE, { solid: true });
  b.box(4.7, 0.3, 4.7, tint(STONE, 0.05), { at: [0, 8.6, z] });
  b.box(4.4, 0.7, 4.4, STONE, { at: [0, 8.9, z] });
  flat(b, [arched(0, 0.1, 1.1, 2.2, 'round')], tint(STONE, -0.45), { at: [0, 0, z - 2.2], facing: '-z', glow: false });
}
/** Baybars's door of 1268: a pointed frame, taller than the wall, set before the western door of the north side. */
export function newDoor(b: Builder): void {
  const c = tint(P.mizziLimestone, 0.05);
  b.sym((s) => b.box(1.3, 3.5, 0.75, c, { at: [11 + s * 2.05, 0, N + 0.37], ...STILL }));
  archRow(b, 5.4, 1, c, { at: [11, 0, N + 0.37], spring: 3.5, rise: 1.9, top: 7.4, t: 0.75, pier: 2.6, shape: 'pointed' });
  b.box(5.7, 0.25, 0.95, tint(c, 0.04), { at: [11, 7.4, N + 0.37], ...STILL });
  b.box(5.4, 1.4, 0.6, c, { at: [11, 6.25, N - 0.4], ...STILL });
  inscription(b, 3.4, 1, [11, 6.3, N + 0.75]);
}

/** The mosque in ruin (06): the same lines of walls, piers and cisterns, four bays of the vaulted hall still up. `dug` clears it. */
export function ruinedMosque(b: Builder, dug: boolean, green: boolean): void {
  const c = STONE, w = tint(P.mizziLimestone, 0.03), kerb = green ? STONE : tint(P.fieldStone, 0.04);
  cisterns(b, { plaster: tint(P.cisternPlaster, 0.04), kerb, paving: green ? tint(P.mizziLimestone, 0.05) : mix(P.rendzinaSoil, P.summerGrass, 0.35), wet: false, choked: !green });
  // the prayer wall stands behind the four bays, then falls away
  slab(b, col(4), col(8), Q, Q + T, 0, G.WALL, c, { solid: true });
  b.ashlar(4 * PITCH, G.WALL, 0, c, { at: [(col(4) + col(8)) / 2, 0, Q - 0.01], facing: '-z', manner: 'block', course: 0.62, stone: 1.5, stones: 90 });
  stump(b, -X, col(4), Q, Q + T, 1, 3.2, c, 1.3);
  stump(b, col(8), X, Q, Q + T, 0.9, 2.9, c, 2.7);
  stump(b, -X, -X + T, Q + T, 4.4, 1, 3, c, 4.4);
  stump(b, -X, -X + T, 7.6, N, 0.9, 2.6, c, 6.1);
  stump(b, X - T, X, Q + T, 4.4, 1.1, 3.1, w, 7.9);
  stump(b, X - T, X, 7.6, N, 0.9, 2.8, w, 9.2);
  for (const s of [-1, 1] as const) { const a = s > 0 ? 3.1 : -9.7, e = s > 0 ? 12.3 : -X + T; stump(b, a, a + 6.6, N - T, N, 1.6, 3.6, c, 11 + s); stump(b, e, e + (X - T - 12.3), N - T, N, 1, 2.8, c, 14 + s); }
  vaultHall(b, { bays: [[4, 8]], centre: 'none' });
  niche2(b);
  // stumps of the other piers of the hall, and of the two porticoes
  for (let k = 1; k < 13; k++) if (k < 4 || k > 8) for (const [i, z] of [HF, G.MID].entries()) {
    if (!dug && (k * 3 + i) % 4 === 0) continue;
    b.box(0.85, [0.5, 1.5, 0.8, 1.1][(k + i) % 4], 0.85, dug ? tint(w, 0.04) : w, { at: [col(k), 0, z] });
    b.collider(0.85, 0.85, { at: [col(k), 0, z] });
  }
  fallenPortico(b, -1, [2, 3, 6, 9]);
  fallenPortico(b, 1, [2, 5, 8]);
}
function niche2(b: Builder): void {
  const z = Q + T;
  flat(b, [arched(0, 0, 3.4, 4.4, 'pointed', 1.7)], P.mizziLimestone, { at: [0, 0, z], z: 0.05 });
  flat(b, [arched(0, 0, 2.0, 3.4, 'pointed', 1.05)], tint(P.mizziLimestone, -0.18), { at: [0, 0, z], z: 0.09 });
}
