import * as THREE from 'three';
import { P, facingAngle, mix, tint, type Builder, type Facing, type Vec3 } from '@ah/kit';

/*
 * Helpers of the mosque lineage: cheap rows of arches on columns, flat wall ornament drawn as single
 * faces, stepped cresting, a pulpit; and two buildings that are altered from stage to stage:
 *  - the Friday mosque (`F`, `fridayCore`, `fridayMinaret`, `backTomb`), used by 02 and 04, whose
 *    prayer wall also stands on the line of the first mosque's (01);
 *  - the saint's tomb chamber (`T`, `tombChamber`), used by 05 and 06.
 * In every mosque here the prayer wall (qibla) is at -Z and the main door at +Z.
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
  put(b: Builder, color: number, o: { at?: Vec3; rotY?: number; glow?: boolean; jitter?: boolean } = {}): void {
    if (!this.pos.length) return;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.computeVertexNormals();
    b.add(g, color, o);
  }
}

export type Shape = 'keel' | 'pointed' | 'round';
const HALF: Record<Shape, Pt[]> = {
  keel: [[1, 0], [0.95, 0.3], [0.78, 0.58], [0.42, 0.82], [0, 1]],
  pointed: [[1, 0], [0.94, 0.36], [0.74, 0.68], [0.4, 0.9], [0, 1]],
  round: [[1, 0], [0.92, 0.38], [0.71, 0.71], [0.38, 0.92], [0, 1]],
};
/** An arch's curve from the left springer over the tip to the right one, for half-span a and rise r. */
function curve(shape: Shape, a: number, r: number, keep = [0, 1, 2, 3, 4]): Pt[] {
  const h = HALF[shape].filter((_, i) => keep.includes(i)).map(([x, y]): Pt => [x * a, y * r]);
  return [...h.map(([x, y]): Pt => [-x, y]), ...h.slice(0, -1).reverse()];
}

export interface RowOpts {
  /** Middle of the row at floor level, and its direction: 0 runs along X. */
  at: Vec3;
  rotY?: number;
  /** Height at which the arches spring, their rise, and the top of the wall over them. */
  spring: number;
  rise: number;
  top: number;
  t?: number;
  /** Width of the wall left over each column. */
  pier?: number;
  shape?: Shape;
  /** Two colours of striped voussoirs on both faces. */
  vous?: [number, number];
  /** Four facets to an arch in place of six (eight with `vous`): for rows under a roof. */
  low?: boolean;
}

/** The wall over a row of columns: n arches along `len`, 28 to 54 triangles each. The columns are separate. */
export function archRow(b: Builder, len: number, n: number, color: number, o: RowOpts): void {
  const S = new Sheet(), V = [new Sheet(), new Sheet()], t = (o.t ?? 0.5) / 2, p = len / n, pier = o.pier ?? 0.55;
  const a = (p - pier) / 2, y0 = o.spring, y1 = o.top, c = curve(o.shape ?? 'keel', a, o.rise, o.vous ? undefined : o.low ? [0, 2, 4] : [0, 2, 3, 4]);
  for (let i = 0; i < n; i++) {
    const m = -len / 2 + (i + 0.5) * p;
    for (const z of [t, -t]) {
      for (let k = 0; k + 1 < c.length; k++) S.poly([m + c[k][0], y0 + c[k][1], z], [m + c[k + 1][0], y0 + c[k + 1][1], z], [m + c[k + 1][0], y1, z], [m + c[k][0], y1, z]);
      if (o.vous) {
        const w = Math.min(0.42, pier * 0.7), e = z > 0 ? z + 0.02 : z - 0.02;
        const out = ([x, y]: Pt): Vec3 => [m + x * (1 + w / a), y0 + y * (1 + w / o.rise), e];
        for (let k = 0; k + 1 < c.length; k++) V[k % 2].poly([m + c[k][0], y0 + c[k][1], e], [m + c[k + 1][0], y0 + c[k + 1][1], e], out(c[k + 1]), out(c[k]));
      }
    }
    for (let k = 0; k + 1 < c.length; k++) S.poly([m + c[k][0], y0 + c[k][1], t], [m + c[k + 1][0], y0 + c[k + 1][1], t], [m + c[k + 1][0], y0 + c[k + 1][1], -t], [m + c[k][0], y0 + c[k][1], -t]);
  }
  for (let i = 0; i <= n; i++) {
    const x = -len / 2 + i * p, l = i ? x - pier / 2 : x, r = i < n ? x + pier / 2 : x;
    S.poly([l, y0, t], [r, y0, t], [r, y0, -t], [l, y0, -t]);
    for (const z of [t, -t]) S.poly([l, y0, z], [r, y0, z], [r, y1, z], [l, y1, z]);
  }
  S.poly([-len / 2, y1, t], [len / 2, y1, t], [len / 2, y1, -t], [-len / 2, y1, -t]);
  for (const x of [-len / 2, len / 2]) S.poly([x, y0, t], [x, y1, t], [x, y1, -t], [x, y0, -t]);
  S.put(b, color, { at: o.at, rotY: o.rotY });
  if (o.vous) V.forEach((v, i) => v.put(b, o.vous![i], { at: o.at, rotY: o.rotY, ...STILL }));
}

/** An old column set up again: a shaft, a capital that need not match it, a base. 45 to 75 triangles. */
export function oldColumn(b: Builder, x: number, z: number, h: number, shaft: number, cap: number, r = 0.2, segs = 7): void {
  if (segs > 6) b.box(r * 3, h * 0.08, r * 3, cap, { at: [x, 0, z] });
  b.lathe([[r * 1.06, 0], [r * 0.9, h * 0.86]], shaft, { at: [x, 0, z], segs });
  b.lathe([[r * 1.3, h * 0.86], [r * 2.3, h * 0.97], [r * 2.3, h]], cap, { at: [x, 0, z], segs: 4, rotY: Math.PI / 4 });
}

// ------------------------------------------------------------------ flat ornament

export const rect = (x: number, y: number, w: number, h: number): Pt[] => [[x - w / 2, y], [x + w / 2, y], [x + w / 2, y + h], [x - w / 2, y + h]];
/** An arch-headed panel standing on (x, y), h to its tip. */
export function arched(x: number, y: number, w: number, h: number, shape: Shape = 'pointed', rise = w * 0.7): Pt[] {
  return [[x - w / 2, y], ...curve(shape, w / 2, rise, w < 1.35 ? [0, 2, 4] : undefined).map(([u, v]): Pt => [x + u, y + h - rise + v]), [x + w / 2, y]];
}
export const star = (x: number, y: number, r: number): Pt[][] => [0, Math.PI / 4].map((t) => [0, 1, 2, 3].map((k): Pt => [x + Math.cos(t + (k * Math.PI) / 2) * r, y + Math.sin(t + (k * Math.PI) / 2) * r]));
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

/** Stepped merlons along X from the middle `at`, 18 triangles each. */
export function crest(b: Builder, len: number, h: number, color: number, o: { at: Vec3; rotY?: number; pitch?: number; t?: number }): void {
  const n = Math.max(1, Math.round(len / (o.pitch ?? h * 1.5))), p = len / n, t = (o.t ?? 0.25) / 2, S = new Sheet();
  for (let i = 0; i < n; i++) {
    const m = -len / 2 + (i + 0.5) * p, a = p * 0.42, c = p * 0.2, k = h * 0.52;
    for (const z of [t, -t]) S.poly([m - a, 0, z], [m + a, 0, z], [m + a, k, z], [m - a, k, z]).poly([m - c, k, z], [m + c, k, z], [m + c, h, z], [m - c, h, z]);
    S.poly([m - a, k, t], [m + a, k, t], [m + a, k, -t], [m - a, k, -t]).poly([m - c, h, t], [m + c, h, t], [m + c, h, -t], [m - c, h, -t]);
    for (const s of [-1, 1]) S.poly([m + s * a, 0, t], [m + s * a, k, t], [m + s * a, k, -t], [m + s * a, 0, -t]).poly([m + s * c, k, t], [m + s * c, h, t], [m + s * c, h, -t], [m + s * c, k, -t]);
  }
  S.put(b, color, { at: o.at, rotY: o.rotY });
}
/** Merlons round the box x0..x1, z0..z1 at height y, on the sides asked for. */
export function crestRound(b: Builder, x0: number, x1: number, z0: number, z1: number, y: number, h: number, color: number, sides = 'nsew', pitch?: number): void {
  const e = 0.14, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  if (sides.includes('s')) crest(b, x1 - x0, h, color, { at: [cx, y, z1 - e], pitch });
  if (sides.includes('n')) crest(b, x1 - x0, h, color, { at: [cx, y, z0 + e], pitch });
  if (sides.includes('e')) crest(b, z1 - z0, h, color, { at: [x1 - e, y, cz], rotY: Math.PI / 2, pitch });
  if (sides.includes('w')) crest(b, z1 - z0, h, color, { at: [x0 + e, y, cz], rotY: Math.PI / 2, pitch });
}

// ------------------------------------------------------------------ walls and roofs

/** A block between two corners, solid to walkers unless `free`. */
export function slab(b: Builder, x0: number, x1: number, z0: number, z1: number, y0: number, y1: number, color: number, o: { solid?: boolean; jitter?: boolean } = {}): void {
  b.box(x1 - x0, y1 - y0, z1 - z0, color, { at: [(x0 + x1) / 2, y0, (z0 + z1) / 2], jitter: o.jitter });
  if (o.solid) b.collider(x1 - x0, z1 - z0, { at: [(x0 + x1) / 2, 0, (z0 + z1) / 2] });
}
/** A low rim round a flat roof, on the sides asked for (n is -Z, s is +Z). */
export function rim(b: Builder, x0: number, x1: number, z0: number, z1: number, y: number, h: number, color: number, sides = 'nsew', t = 0.25): void {
  if (sides.includes('n')) slab(b, x0, x1, z0, z0 + t, y, y + h, color);
  if (sides.includes('s')) slab(b, x0, x1, z1 - t, z1, y, y + h, color);
  if (sides.includes('w')) slab(b, x0, x0 + t, z0 + t, z1 - t, y, y + h, color);
  if (sides.includes('e')) slab(b, x1 - t, x1, z0 + t, z1 - t, y, y + h, color);
}

/** A wooden pulpit against the prayer wall, its stair rising towards -Z. `plain` is a few steps and a seat. */
export function pulpit(b: Builder, at: Vec3, color: number, plain = false): void {
  return b.loose(() => {
    b.group({ at }, () => {
      b.stairs(0.8, plain ? 1.1 : 1.9, plain ? 1.2 : 2.3, plain ? 3 : 6, color, { at: [0, 0, plain ? 0.9 : 1.6] });
      b.box(0.8, plain ? 1.1 : 1.9, 0.6, color, { at: [0, 0, 0] });
      if (plain) return void b.box(0.8, 0.7, 0.1, color, { at: [0, 1.1, -0.25] });
      for (const x of [-0.36, 0.36]) for (const z of [-0.26, 0.26]) b.box(0.08, 1.5, 0.08, color, { at: [x, 1.9, z] });
      b.box(0.95, 0.15, 0.8, color, { at: [0, 3.4, 0] });
      b.pyramid(0.8, 0.7, 0.6, color, { at: [0, 3.55, 0] });
    });
  });
}

/** A hanging glass lamp and its light on the floor. */
export function hangingLamp(b: Builder, at: Vec3, r = 3.4, color = 0xffb066): void {
  return b.loose(() => {
    b.box(0.16, 0.24, 0.16, P.windowLit, { at, ...STILL });
    b.light([at[0], 0.1, at[2]], r, color);
  });
}

/** A pointed dome with round-backed ribs, r at the foot and h high: 20 triangles a rib. */
export function ribbedDome(b: Builder, r: number, h: number, at: Vec3, color: number, ribs: number): void {
  const S = new Sheet(), sec: Pt[] = [[1, 0], [0.98, 0.26], [0.83, 0.54], [0.5, 0.82], [0, 1]], n = ribs * 2;
  const p = (i: number, k: number): Vec3 => { const a = (k / n) * Math.PI * 2, q = sec[i][0] * r * (k % 2 ? 0.88 : 1); return [Math.sin(a) * q, sec[i][1] * h, Math.cos(a) * q]; };
  for (let k = 0; k < n; k++) for (let i = 0; i + 1 < sec.length; i++) i === 3 ? S.poly(p(i, k), p(i, k + 1), p(i + 1, k)) : S.poly(p(i, k), p(i, k + 1), p(i + 1, k + 1), p(i + 1, k));
  S.put(b, color, { at });
}

/** A tall stone dome carved in zigzag bands, on a round drum of height d: about 400 triangles. */
export function carvedDome(b: Builder, r: number, h: number, d: number, at: Vec3, color: number, second: number): void {
  const sec: Pt[] = [[1, 0], [1.01, 0.16], [0.97, 0.34], [0.86, 0.52], [0.66, 0.71], [0.36, 0.88], [0, 1]], n = 16, Z = new Sheet();
  b.group({ at }, () => {
    b.lathe([[r * 1.05, 0], [r * 1.05, d - 0.3], [r * 1.1, d - 0.25], [r * 1.1, d], [r, d]], color, { segs: n });
    b.lathe(sec.map(([x, y]): Pt => [x * r, d + y * h]), color, { segs: n });
    const at2 = (k: number, t: number): Vec3 => {
      let i = 0; while (i < sec.length - 2 && sec[i + 1][1] < t) i++;
      const u = (t - sec[i][1]) / (sec[i + 1][1] - sec[i][1]), q = (sec[i][0] + (sec[i + 1][0] - sec[i][0]) * u) * r + 0.05, a = (k / n) * Math.PI * 2;
      return [Math.sin(a) * q, d + t * h + 0.03, Math.cos(a) * q];
    };
    for (const t of [0.05, 0.2, 0.35, 0.5, 0.65]) for (let k = 0; k < n; k++) { const u = k % 2 ? 0.075 : 0, v = k % 2 ? 0 : 0.075; Z.poly(at2(k, t + u), at2(k + 1, t + v), at2(k + 1, t + v + 0.065), at2(k, t + u + 0.065)); }
    Z.put(b, second);
  });
}

/** A crescent on a short staff, s high in all, flat to the front. About 70 triangles. */
export function crescent(b: Builder, at: Vec3, s: number, color: number = P.bronze): void {
  const o: Pt[] = [], R = s * 0.24, n = 7;
  for (let i = 0; i <= n; i++) { const a = -Math.PI * 1.35 + (i / n) * Math.PI * 1.7; o.push([Math.cos(a) * R, Math.sin(a) * R]); }
  for (let i = n - 1; i > 0; i--) { const a = -Math.PI * 1.35 + (i / n) * Math.PI * 1.7; o.push([Math.cos(a) * R * 0.74, R * 0.2 + Math.sin(a) * R * 0.74]); }
  b.lathe([[s * 0.1, 0], [s * 0.12, s * 0.1], [s * 0.035, s * 0.22], [s * 0.035, s * 0.54]], color, { at, segs: 6 });
  b.extrude(o, s * 0.06, color, { at: [at[0], at[1] + s * 0.76, at[2]] });
}

/**
 * A minaret of three stages (square, eight-sided, round) with a stone gallery over each and a bulb on
 * thin columns: the form of `b.minaret` 'mamluk' drawn for about 800 triangles, a third of its cost.
 * r is half the width of the base, h the height to the tip of the bulb.
 */
export function threeStage(b: Builder, r: number, h: number, at: Vec3, color: number, o: { baseH?: number; stripes?: number; zig: number }): void {
  const bH = h * (o.baseH ?? 0.36), y2 = bH + (h * 0.8 - bH) * 0.58, y3 = h * 0.8, ph = Math.min(0.95, r * 0.5), dr = r * 0.5;
  const q2 = Math.SQRT2, oc = 1 / Math.cos(Math.PI / 8), ro = r * 0.8, rr = r * 0.6, rk = r * 0.52, dark = tint(color, -0.36), trim = tint(color, 0.03), shade = tint(color, -0.08);
  b.group({ at }, () => {
    if (o.stripes !== undefined) b.ablaq(2 * r, bH - dr, color, o.stripes, { d: 2 * r, course: 0.45 });
    else b.box(2 * r, bH - dr, 2 * r, color);
    // galleries: corbels stepping out, a floor, a parapet
    const gallery = (a: number, R: number, y: number, k: number, segs: number, rotY: number, d: number) => {
      b.lathe([[a * k, y - d], [(a + (R - a) * 0.4) * k, y - d * 0.7], [(a + (R - a) * 0.4) * k, y - d * 0.55], [(a + (R - a) * 0.75) * k, y - d * 0.4], [(a + (R - a) * 0.75) * k, y - d * 0.25], [R * k, y - 0.08]], shade, { segs, rotY });
      b.lathe([[R * k, y - 0.08], [R * k, y + ph], [(R - 0.12) * k, y + ph], [(R - 0.12) * k, y + 0.05], [a * 0.8 * k, y + 0.05]], trim, { segs, rotY });
    };
    gallery(r * 0.98, r * 1.2, bH, q2, 4, Math.PI / 4, dr);
    b.lathe([[ro * 1.07 * oc, bH], [ro * 1.07 * oc, bH + r * 0.25], [ro * oc, bH + r * 0.32], [ro * oc, y2]], color, { segs: 8, rotY: Math.PI / 8 });
    gallery(ro, r * 1.02, y2, 1.02, 12, 0, dr * 0.9);
    b.lathe([[rr * 1.1, y2], [rr * 1.1, y2 + r * 0.2], [rr, y2 + r * 0.25], [rr * 0.95, y3]], color, { segs: 12 });
    gallery(rr, r * 0.86, y3, 1, 12, 0, dr * 0.7);
    // blind windows on the square, niches on the eight sides
    for (const f of [0, 1, 2, 3]) {
      const a = (f * Math.PI) / 2, p: Vec3 = [Math.sin(a) * r, 0, Math.cos(a) * r];
      flat(b, [arched(0, bH * 0.36, r * 0.95, bH * 0.42, 'keel')], trim, { at: p, facing: a, z: 0.06 });
      flat(b, [arched(0, bH * 0.39, r * 0.6, bH * 0.34, 'keel')], dark, { at: p, facing: a, z: 0.08 });
    }
    const H2 = y2 - bH - dr, f8 = 2 * ro * Math.tan(Math.PI / 8);
    for (let k = 0; k < 8; k++) {
      const a = (k * Math.PI) / 4, p: Vec3 = [Math.sin(a) * ro, bH, Math.cos(a) * ro];
      flat(b, [arched(0, H2 * 0.2, f8 * 0.74, H2 * 0.66, 'keel')], trim, { at: p, facing: a, z: 0.03 });
      flat(b, [arched(0, H2 * 0.24, f8 * 0.5, H2 * 0.55, 'keel')], k % 2 ? shade : dark, { at: p, facing: a, z: 0.05 });
    }
    // zigzags round the third stage
    const Z = new Sheet(), n = 12, H3 = y3 - y2, w = H3 * 0.075;
    for (let j = 0; j < 3; j++) for (let k = 0; k < n; k++) {
      const pt = (i: number, u: number): Vec3 => { const a = (i / n) * Math.PI * 2; return [Math.sin(a) * rr * 1.02, y2 + H3 * (0.24 + j * 0.17) + (i % 2 ? w : 0) + u, Math.cos(a) * rr * 1.02]; };
      Z.poly(pt(k, 0), pt(k + 1, 0), pt(k + 1, w), pt(k, w));
    }
    Z.put(b, o.zig);
    // the crown
    const C = new Sheet(), cy = h * 0.2, hc = cy * 0.42, t = r * 0.06;
    for (let k = 0; k < 8; k++) {
      const a = ((k + 0.5) * Math.PI) / 4, x = Math.sin(a) * rk * 0.84, z = Math.cos(a) * rk * 0.84;
      const c: Pt[] = [[x - t, z - t], [x + t, z - t], [x + t, z + t], [x - t, z + t]];
      for (let i = 0; i < 4; i++) { const p = c[i], q = c[(i + 1) % 4]; C.poly([p[0], y3, p[1]], [q[0], y3, q[1]], [q[0], y3 + hc, q[1]], [p[0], y3 + hc, p[1]]); }
    }
    C.put(b, color);
    b.lathe([[0, 0], [rk, 0], [rk * 1.25, cy * 0.1], [rk * 1.25, cy * 0.14], [rk * 0.45, cy * 0.17]], trim, { at: [0, y3 + hc, 0], segs: 12 });
    const yb = y3 + hc + cy * 0.16, hb = h - yb, R = Math.min(rk, hb * 0.52);
    b.lathe([[R * 0.5, 0], [R * 0.78, hb * 0.2], [R * 0.93, hb * 0.38], [R * 0.86, hb * 0.55], [R * 0.4, hb * 0.82], [0, hb]], color, { at: [0, yb, 0], segs: 10 });
    crescent(b, [0, h - 0.12, 0], r * 0.95);
  });
}

// ------------------------------------------------------------------ the Friday mosque (02 and 04)

/**
 * The plan that both states share: the prayer wall at z = Q (the first mosque's stood there too), the
 * hall from Q to HF, the court from HF to CF, a gallery to the front wall FZ; X is half the width of
 * the old building and G the line of the side arcades. ROOF is the height of the roof.
 */
export const F = { X: 12, Q: -16, HF: -2, CF: 10, FZ: 14, G: 8.6, ROOF: 5.8, MIN: [9.6, 11.6] as Pt };
const SPRING = 3.35;
export const ROWS = [-12.5, -9, -5.5];
const SHAFTS = [P.marble, P.aswanGranite, P.greyGranite, P.thebanLimestone, P.marble];
export const columnColors = (i: number): Pt => [SHAFTS[i % 5], i % 3 ? P.thebanLimestone : P.marble];
export const PLASTER = P.limewashNile;
export const OUTER = tint(P.mudPlasterNile, 0.02);

export const BRICK = mix(P.romanBrickEgypt, P.mudPlasterNile, 0.4);

/**
 * The brick minaret of about 1085, one and the same in both states: the form of `b.minaret` 'fatimid'
 * (square base, tapering round shaft, timber gallery, domed lantern) drawn for about 700 triangles.
 */
export function fridayMinaret(b: Builder): void {
  const [x, z] = F.MIN, r = 2.4, bH = 7.4, y1 = 16.6, h = 20.5, r0 = 1.72, r1 = 1.12, q2 = Math.SQRT2, oc = 1 / Math.cos(Math.PI / 8);
  const shaft = tint(P.limewashNile, -0.03), dark = tint(P.mudPlasterNile, -0.42);
  const rAt = (y: number) => r0 + ((r1 - r0) * (y - bH)) / (y1 - bH);
  b.group({ at: [x, 0, z] }, () => {
    b.lathe([[r * q2, 0], [2.24 * q2, bH - 0.45], [2.38 * q2, bH - 0.4], [2.38 * q2, bH - 0.2], [2.1 * q2, bH - 0.2], [2.1 * q2, bH], [0, bH]], BRICK, { segs: 4, rotY: Math.PI / 4 });
    // timbers laid flat in the brickwork
    for (const y of [1.9, 3.7, 5.5]) { const w = 2 * (r - (0.16 * y) / (bH - 0.45)) + 0.07; b.box(w, 0.16, w, P.palmLog, { at: [0, y, 0] }); }
    b.lathe([[r0 * 1.08, bH], [r0 * 1.08, bH + 0.35], [r0, bH + 0.45], [r1, y1]], shaft, { segs: 16 });
    for (const y of [9.4, 12, 14.6]) { const a = rAt(y); b.lathe([[a, y], [a + 0.09, y + 0.06], [a + 0.08, y + 0.3], [a - 0.03, y + 0.36]], P.mudPlasterNile, { segs: 16 }); }
    // windows that light the stair
    for (let i = 0; i < 4; i++) { const y = 8.4 + i * 1.95, a = i * 1.9 + 0.2; flat(b, [arched(0, 0, 0.4, 1.05, 'round')], dark, { at: [Math.sin(a) * rAt(y), y, Math.cos(a) * rAt(y)], facing: a, z: 0.02 }); }
    flat(b, [arched(0, 0, 0.9, 1.9, 'round')], P.cedarMast, { at: [0, 0, -r], facing: '-z' });
    // the timber gallery
    const R = 1.95, W = new Sheet();
    b.lathe([[0.7, y1 - 0.06], [R, y1 - 0.06], [R, y1 + 0.06], [0.7, y1 + 0.06]], P.palmLog, { segs: 12 });
    for (let i = 0; i < 12; i++) {
      const at = (k: number, q: number, y: number): Vec3 => { const a = (k / 12) * Math.PI * 2; return [Math.sin(a) * q, y, Math.cos(a) * q]; };
      for (const y of [0.45, 0.9]) W.poly(at(i, R - 0.05, y1 + y), at(i + 1, R - 0.05, y1 + y), at(i + 1, R - 0.05, y1 + y + 0.09), at(i, R - 0.05, y1 + y + 0.09));
      W.poly(at(i - 0.04, R - 0.05, y1), at(i + 0.04, R - 0.05, y1), at(i + 0.04, R - 0.05, y1 + 0.95), at(i - 0.04, R - 0.05, y1 + 0.95));
      W.poly(at(i - 0.04, R - 0.12, y1), at(i + 0.04, R - 0.12, y1), at(i + 0.04, R - 0.12, y1 + 0.95), at(i - 0.04, R - 0.12, y1 + 0.95));
      if (i % 2) W.poly(at(i, 1.05, y1 - 0.75), at(i, R - 0.1, y1 - 0.06), at(i, 1.05, y1 - 0.06));
    }
    W.put(b, P.palmLog);
    // the lantern: eight open keel arches, a stepped drum, the ribbed dome
    const rl = 0.98, hl = 1.75, f = 2 * rl * Math.tan(Math.PI / 8), L = new Sheet(), c = curve('keel', f * 0.29, 0.62, [0, 2, 4]), sp = 0.8;
    for (let k = 0; k < 8; k++) {
      const a = (k * Math.PI) / 4;
      for (const d of [rl, rl - 0.17]) {
        const g = f * (d / rl), p = (u: number, y: number): Vec3 => [Math.sin(a) * d + Math.cos(a) * u, y1 + y, Math.cos(a) * d - Math.sin(a) * u];
        for (let i = 0; i + 1 < c.length; i++) L.poly(p(c[i][0], sp + c[i][1]), p(c[i + 1][0], sp + c[i + 1][1]), p(c[i + 1][0], hl), p(c[i][0], hl));
        for (const q of [-1, 1]) L.poly(p((q * g) / 2, 0), p(q * f * 0.29, 0), p(q * f * 0.29, hl), p((q * g) / 2, hl));
      }
      for (const q of [-1, 1]) { const p = (d: number, y: number): Vec3 => [Math.sin(a) * d + Math.cos(a) * q * f * 0.29, y1 + y, Math.cos(a) * d - Math.sin(a) * q * f * 0.29]; L.poly(p(rl, 0), p(rl - 0.17, 0), p(rl - 0.17, sp), p(rl, sp)); }
    }
    L.put(b, shaft);
    b.lathe([[0, y1 + hl], [1.1 * oc, y1 + hl], [1.1 * oc, y1 + hl + 0.16], [0.95 * oc, y1 + hl + 0.2], [0.92 * oc, y1 + hl + 0.5], [0, y1 + hl + 0.5]], shaft, { segs: 8, rotY: Math.PI / 8 });
    ribbedDome(b, 0.94, h - y1 - hl - 0.5, [0, y1 + hl + 0.5, 0], shaft, 8);
  });
  b.collider(2 * r, 2 * r, { at: [x, 0, z] });
}

/** The brick dome on the roof over the bay before the prayer niche. */
export function nicheDome(b: Builder): void {
  const y = F.ROOF + 0.3, z = F.Q + 1.95;
  b.box(3.5, 0.9, 3.5, PLASTER, { at: [0, y, z] });
  b.lathe([[1.8, 0], [1.68, 0.85], [1.45, 0.85]], PLASTER, { at: [0, y + 0.9, z], segs: 8, rotY: Math.PI / 8 });
  for (let k = 0; k < 4; k++) { const a = (k * Math.PI) / 2; flat(b, [arched(0, 0.12, 0.5, 0.65, 'keel')], tint(P.mudPlasterNile, -0.38), { at: [Math.sin(a) * 1.65, y + 0.9, z + Math.cos(a) * 1.65], facing: a, z: 0.02 }); }
  b.lathe([[1.5, 0], [1.46, 0.45], [1.22, 1.0], [0.75, 1.45], [0, 1.75]], PLASTER, { at: [0, y + 1.75, z], segs: 12 });
}

/** The tomb of 1172 behind the prayer wall: a brick cube, eight sides, a ribbed dome. */
export const TOMB = { x: 6.6, z: -19.45, w: 6.6, h: 5.6 };
export function backTomb(b: Builder): void {
  const c = tint(P.mudPlasterNile, 0.05), { x, z, w, h } = TOMB, dark = tint(P.mudPlasterNile, -0.4);
  b.batterWall(w, h, w, c, { at: [x, 0, z], batter: 0.01 });
  b.lathe([[3.45, 0], [3.3, 1.7], [2.9, 1.7]], c, { at: [x, h, z], segs: 8, rotY: Math.PI / 8 });
  for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4, q = 3.36 * Math.cos(Math.PI / 8); flat(b, star(0, 0.85, 0.36), dark, { at: [x + Math.sin(a) * q, h, z + Math.cos(a) * q], facing: a, z: 0.04 }); }
  ribbedDome(b, 2.95, 3.6, [x, h + 1.7, z], P.stuccoIvory, 14);
  crescent(b, [x, h + 5.2, z], 1.2);
  flat(b, [arched(0, 0, 1.2, 2.4, 'keel')], P.cedarMast, { at: [x + w / 2, 0, z], facing: '+x' });
  flat(b, star(0, 4.05, 0.42), tint(P.mudPlasterNile, -0.4), { at: [TOMB.x, 0, TOMB.z - TOMB.w / 2 + 0.03], facing: '-z', z: 0.02 });
  flat(b, star(0, 4.05, 0.42), tint(P.mudPlasterNile, -0.4), { at: [TOMB.x - TOMB.w / 2 + 0.03, 0, TOMB.z], facing: '-x', z: 0.02 });
  b.collider(TOMB.w, TOMB.w, { at: [TOMB.x, 0, TOMB.z] });
}

/**
 * What the enlargement of 1335 left in place: floors, the arcades of hall and court on their old
 * columns, the galleries and their roofs, the front wall and the minaret. `concrete` replaces the
 * columns of the two side galleries by square posts (1955).
 */
export function fridayCore(b: Builder, o: { concrete?: boolean } = {}): void {
  const { X, Q, HF, CF, FZ, G, ROOF } = F, roofC = P.mudPlasterNile;
  slab(b, -X, X, Q, FZ, 0, 0.06, tint(P.thebanLimestone, -0.05));
  b.loose(() => slab(b, -X + 0.6, X - 0.6, Q + 0.6, HF - 0.3, 0.06, 0.1, P.reedMat));
  const p = (2 * X) / 7;
  const row = { spring: SPRING, rise: 1.45, top: ROOF };
  // the hall: a front of seven keel arches and three rows behind it
  archRow(b, 2 * X - 0.12, 7, PLASTER, { at: [0, 0, HF], ...row });
  for (let i = 1; i < 7; i++) oldColumn(b, -X + i * p, HF, SPRING, ...columnColors(i), 0.24);
  ROWS.forEach((z, j) => {
    archRow(b, 2 * X - 0.12, 7, PLASTER, { at: [0, 0, z], ...row, low: true });
    for (let i = 1; i < 7; i++) oldColumn(b, -X + i * p, z, SPRING, ...columnColors(i * 2 + j + 1), 0.21, 6);
  });
  b.sym((s) => b.box(0.54, SPRING, 0.56, PLASTER, { at: [s * (X - 0.33), 0, HF] }));
  // the court: arcades at the sides and over against the hall
  b.sym((s) => archRow(b, CF - HF, 4, PLASTER, { at: [s * G, 0, (CF + HF) / 2], rotY: Math.PI / 2, ...row }));
  archRow(b, 2 * G, 5, PLASTER, { at: [0, 0, CF], ...row });
  for (let i = 1; i < 5; i++) oldColumn(b, -G + (2 * G * i) / 5, CF, SPRING, ...columnColors(i + 2), 0.24);
  oldColumn(b, -G, CF, SPRING, ...columnColors(1), 0.24);
  // roofs of the three galleries, their rim lower on the side of the court
  slab(b, G - 0.25, X, HF, F.MIN[1] - 2.3, ROOF, ROOF + 0.3, roofC);
  slab(b, -X, -G + 0.25, HF, FZ, ROOF, ROOF + 0.3, roofC);
  slab(b, -G + 0.25, F.MIN[0] - 2.3, CF - 0.25, FZ, ROOF, ROOF + 0.3, roofC);
  for (const s of [1, -1]) slab(b, s > 0 ? G - 0.25 : -G, s > 0 ? G : -G + 0.25, HF + 0.25, CF - 0.25, ROOF + 0.3, ROOF + 0.65, PLASTER);
  slab(b, -G, F.MIN[0] - 2.3, CF - 0.25, CF, ROOF + 0.3, ROOF + 0.65, PLASTER);
  // side walls of the court and the front wall, with a gap for the door
  slab(b, -X, -X + 0.6, HF, FZ, 0, ROOF, OUTER, { solid: true });
  slab(b, X - 0.6, X, HF, F.MIN[1] - 2.3, 0, ROOF, OUTER, { solid: true });
  slab(b, -X + 0.6, -1.1, FZ - 0.6, FZ, 0, ROOF, OUTER, { solid: true });
  slab(b, 1.1, F.MIN[0] - 2.3, FZ - 0.6, FZ, 0, ROOF, OUTER, { solid: true });
  slab(b, -1.1, 1.1, FZ - 0.6, FZ, 3.1, ROOF, OUTER);
  fridayMinaret(b);
  // drawn last, because the revision of 1955 changes them
  b.sym((s) => {
    for (let i = 1; i < 4; i++) {
      const z = HF + 3 * i;
      if (o.concrete) b.box(0.42, SPRING, 0.42, P.concrete, { at: [s * G, 0, z], ...STILL });
      else oldColumn(b, s * G, z, SPRING, ...columnColors(i + (s > 0 ? 3 : 1)), 0.24);
    }
    oldColumn(b, s * G, HF, SPRING, P.marble, P.thebanLimestone, 0.24);
  });
}

// ------------------------------------------------------------------ the saint's tomb chamber (05 and 06)

/** The chamber: its centre, outer width and wall height. */
export const T = { x: 15, z: -12, w: 7.4, h: 5.4 };
/** Four thick mud-brick walls with a door in the front one, and the draped grave marker inside. */
export function tombChamber(b: Builder): void {
  const { x, z, w, h } = T, t = 0.9, c = P.limewashNile, e = w / 2;
  slab(b, x - e, x - e + t, z - e, z + e, 0, h, c);
  slab(b, x + e - t, x + e, z - e, z + e, 0, h, c);
  slab(b, x - e + t, x + e - t, z - e, z - e + t, 0, h, c);
  slab(b, x - e + t, x - 0.65, z + e - t, z + e, 0, h, c);
  slab(b, x + 0.65, x + e - t, z + e - t, z + e, 0, h, c);
  slab(b, x - 0.65, x + 0.65, z + e - t, z + e, 2.2, h, c);
  slab(b, x - e + t, x + e - t, z - e + t, z + e - t, 0, 0.08, P.thebanLimestone);
  // the marker over the grave lies at right angles to the direction of prayer
  b.loose(() => {
    b.box(2.5, 1.0, 1.25, P.islamicGreen, { at: [x, 0.08, z] });
    b.box(2.2, 0.35, 0.6, tint(P.islamicGreen, 0.06), { at: [x, 1.08, z] });
    b.box(2.56, 0.16, 1.3, P.reliefYellow, { at: [x, 0.62, z] });
  });
  flat(b, [arched(x, 0.1, 1.1, 2.2, 'round')], tint(P.limewashNile, -0.14), { at: [0, 0, z - e + t] });
}
