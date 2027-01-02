import * as THREE from 'three';
import { P, facingAngle, mix, mulberry32, tint, type Builder, type Facing, type Vec3 } from '@ah/kit';

/*
 * Helpers for the Caravan Yard and Station lineage. The road or the town is always at +Z. Repeated
 * small parts (jars, sacks, posts, panes, wheels) are merged into single meshes.
 */

export type Bx = [x: number, y: number, z: number, w: number, h: number, d: number];
export type Rect = [u: number, y: number, w: number, h: number];
export type V = readonly [number, number, number];
export const Q = { jitter: false as const };

/** The dark of a doorway: not a glazing colour, which would light up at night. */
export const SHADE = 0x43382d;

// ------------------------------------------------------------------ triangles

export function soup(b: Builder, pos: number[], color: number, o?: { glow?: boolean; mat?: 'matte' | 'glass'; at?: Vec3; rotY?: number }): void {
  if (!pos.length) return;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  b.add(g, color, { jitter: false, ...o });
}

export function quad(out: number[], a: V, b: V, c: V, d: V): void {
  out.push(...a, ...b, ...c, ...a, ...c, ...d);
}

/** Many boxes of one colour in one piece; undersides only if asked for. */
export function boxes(b: Builder, list: readonly Bx[], color: number, o?: { under?: boolean; glow?: boolean }): void {
  const out: number[] = [];
  for (const [x, y, z, w, h, d] of list) {
    const x0 = x - w / 2, x1 = x + w / 2, y1 = y + h, z0 = z - d / 2, z1 = z + d / 2;
    quad(out, [x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0]);
    quad(out, [x0, y, z1], [x1, y, z1], [x1, y1, z1], [x0, y1, z1]);
    quad(out, [x1, y, z0], [x0, y, z0], [x0, y1, z0], [x1, y1, z0]);
    quad(out, [x1, y, z1], [x1, y, z0], [x1, y1, z0], [x1, y1, z1]);
    quad(out, [x0, y, z0], [x0, y, z1], [x0, y1, z1], [x0, y1, z0]);
    if (o?.under) quad(out, [x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]);
  }
  soup(b, out, color, { glow: o?.glow });
}

/** Thin three-sided bars from point to point, all in one piece: poles, ropes, wires, braces. */
export function bars(b: Builder, list: readonly (readonly [V, V])[], r: number, color: number): void {
  const out: number[] = [];
  const up = new THREE.Vector3(0, 1, 0), side = new THREE.Vector3(1, 0, 0);
  for (const [p, q] of list) {
    const a = new THREE.Vector3(...p), c = new THREE.Vector3(...q);
    const d = c.clone().sub(a).normalize();
    const e = d.clone().cross(Math.abs(d.y) > 0.9 ? side : up).normalize();
    const f = d.clone().cross(e);
    const at = (o: THREE.Vector3, k: number): V => {
      const t = (k / 3) * Math.PI * 2;
      return [o.x + (e.x * Math.cos(t) + f.x * Math.sin(t)) * r, o.y + (e.y * Math.cos(t) + f.y * Math.sin(t)) * r, o.z + (e.z * Math.cos(t) + f.z * Math.sin(t)) * r];
    };
    for (let k = 0; k < 3; k++) quad(out, at(a, k), at(a, k + 1), at(c, k + 1), at(c, k));
  }
  soup(b, out, color);
}

/** One turned shape [r, y][] set down at many places, in one piece. The fourth number of a place scales it. */
export function turned(b: Builder, profile: readonly (readonly [number, number])[], segs: number, places: readonly (readonly [number, number, number, number?])[], color: number, o?: { glow?: boolean }): void {
  const out: number[] = [];
  for (const [x, y, z, k = 1] of places) {
    const p = (i: number, s: number): V => {
      const a = (s / segs) * Math.PI * 2;
      return [x + Math.sin(a) * profile[i]![0] * k, y + profile[i]![1] * k, z + Math.cos(a) * profile[i]![0] * k];
    };
    for (let i = 0; i + 1 < profile.length; i++) for (let s = 0; s < segs; s++) {
      if (profile[i]![0] > 0.001) out.push(...p(i, s), ...p(i, s + 1), ...p(i + 1, s + 1));
      if (profile[i + 1]![0] > 0.001) out.push(...p(i, s), ...p(i + 1, s + 1), ...p(i + 1, s));
    }
  }
  soup(b, out, color, o);
}

/** An outline of (z, y) points carried across X, `hw(y)` wide either side: the body of a car, bus or bale. */
export function sideways(b: Builder, pts: readonly (readonly [number, number])[], hw: number | ((y: number) => number), color: number, o?: { at?: Vec3; rotY?: number }): void {
  const w = typeof hw === 'number' ? () => hw : hw, out: number[] = [];
  pts.forEach(([z, y], i) => {
    const [z2, y2] = pts[(i + 1) % pts.length]!;
    quad(out, [-w(y), y, z], [w(y), y, z], [w(y2), y2, z2], [-w(y2), y2, z2]);
  });
  const faces = THREE.ShapeUtils.triangulateShape(pts.map(([z, y]) => new THREE.Vector2(z, y)), []);
  for (const s of [1, -1]) for (const f of faces) for (const k of f) out.push(s * w(pts[k!]![1]), pts[k!]![1], pts[k!]![0]);
  soup(b, out, color, o);
}

// ------------------------------------------------------------------ on walls

const onWall = (at: Vec3, facing: Facing) => {
  const a = facingAngle(facing), c = Math.cos(a), s = Math.sin(a);
  return (u: number, y: number, k: number): V => [at[0] + u * c + k * s, at[1] + y, at[2] - u * s + k * c];
};

/** Flat rectangles [u, y, w, h] on a wall plane, in one mesh. u runs to the right as you face the wall. */
export function wallRects(b: Builder, rects: readonly Rect[], color: number, at: Vec3, facing: Facing, push = 0.04, o?: { glow?: boolean }): void {
  const p = onWall(at, facing), out: number[] = [];
  for (const [u, y, w, h] of rects) quad(out, p(u - w / 2, y, push), p(u + w / 2, y, push), p(u + w / 2, y + h, push), p(u - w / 2, y + h, push));
  soup(b, out, color, o);
}

/** Round, pointed or flat-segmental heads: panes or door leaves on a wall, merged (h is to the crown). */
export function wallArches(b: Builder, rects: readonly Rect[], color: number, at: Vec3, facing: Facing, push = 0.04, o?: { glow?: boolean; form?: 'round' | 'segmental' | 'pointed' }): void {
  const p = onWall(at, facing), out: number[] = [], form = o?.form ?? 'round';
  for (const [u, y, w, h] of rects) {
    const rise = form === 'segmental' ? w * 0.18 : form === 'pointed' ? w * 0.78 : w / 2, n = 8;
    const pts: V[] = [p(u - w / 2, y, push), p(u + w / 2, y, push)];
    for (let i = 0; i <= n; i++) {
      const t = (i / n) * Math.PI, c = Math.cos(t), s = form === 'pointed' ? Math.pow(Math.max(0, 1 - Math.abs(c)), 0.6) : Math.sin(t);
      pts.push(p(u + (c * w) / 2, y + h - rise + s * rise, push));
    }
    for (let i = 1; i + 1 < pts.length; i++) out.push(...pts[0]!, ...pts[i]!, ...pts[i + 1]!);
  }
  soup(b, out, color, { glow: o?.glow });
}

/** A flat disc on a wall (a clock dial, a round window), d across; `at` is its lowest point. */
export function disc(b: Builder, d: number, color: number, at: Vec3, facing: Facing, push = 0.05, o?: { glow?: boolean }): void {
  const p = onWall(at, facing), out: number[] = [], n = 14;
  const q = (i: number) => p((Math.cos((i / n) * Math.PI * 2) * d) / 2, d / 2 + (Math.sin((i / n) * Math.PI * 2) * d) / 2, push);
  for (let i = 0; i < n; i++) out.push(...p(0, d / 2, push), ...q(i), ...q(i + 1));
  soup(b, out, color, o);
}

/** Plain bars where words would be, on a sign of w x h whose bottom centre is at `at`. */
export function strokes(b: Builder, w: number, h: number, ink: number, at: Vec3, facing: Facing, rows = 2, push = 0.02): void {
  const r: Rect[] = [];
  for (let i = 0; i < rows; i++) r.push([0, h * (0.16 + (0.72 * i) / rows), w * (0.8 - 0.22 * (i % 2)), (h * 0.4) / rows]);
  wallRects(b, r, ink, at, facing, push);
}

/** Strokes of the few capitals needed for the word on the station, in a cell 0.6 wide and 1 high. */
const FONT: Record<string, [number, number, number, number][]> = {
  S: [[0.56, 0.92, 0.04, 0.92], [0.08, 0.92, 0.08, 0.5], [0.04, 0.5, 0.56, 0.5], [0.52, 0.5, 0.52, 0.08], [0.56, 0.08, 0.04, 0.08]],
  T: [[0, 0.92, 0.6, 0.92], [0.3, 0.92, 0.3, 0]],
  A: [[0.04, 0, 0.3, 1], [0.3, 1, 0.56, 0], [0.14, 0.34, 0.46, 0.34]],
  I: [[0.3, 0, 0.3, 1]],
  O: [[0.08, 0, 0.08, 1], [0.52, 0, 0.52, 1], [0.08, 0.92, 0.52, 0.92], [0.08, 0.08, 0.52, 0.08]],
  N: [[0.08, 0, 0.08, 1], [0.08, 0.95, 0.52, 0.05], [0.52, 0, 0.52, 1]],
};
export function letters(b: Builder, text: string, h: number, color: number, at: Vec3, facing: Facing, push = 0.07): void {
  const p = onWall(at, facing), out: number[] = [];
  const adv = 0.84 * h, x0 = (-text.length * adv) / 2 + 0.12 * h, t = 0.075 * h;
  [...text].forEach((ch, i) => {
    for (const [ax, ay, bx, by] of FONT[ch] ?? []) {
      const l = Math.hypot(bx - ax, by - ay), nx = (-(by - ay) / l) * t, ny = ((bx - ax) / l) * t;
      const q = (x: number, y: number, s: number) => p(x0 + i * adv + x * h + s * nx, y * h + s * ny, push);
      quad(out, q(ax, ay, -1), q(bx, by, -1), q(bx, by, 1), q(ax, ay, 1));
    }
  });
  soup(b, out, color);
}

// ------------------------------------------------------------------ the yards

/**
 * A free-standing mud-brick wall from p to q (x, z), h high and t thick at the foot: it leans in to a
 * rounded top that goes up and down a little. `foot` is a course of rough stones under it.
 */
export function mudWall(b: Builder, p: readonly [number, number], q: readonly [number, number], h: number, t: number, color: number, o?: { foot?: number; footH?: number; uneven?: number }): void {
  const L = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.round(L / 2.6)), un = o?.uneven ?? 0.13;
  const ux = (q[0] - p[0]) / L, uz = (q[1] - p[1]) / L;
  const rnd = mulberry32(Math.round((p[0] * 7 + p[1] * 13 + q[0] * 17 + q[1] * 29) * 10 + b.seed * 101) >>> 0);
  const at = (s: number, k: number, y: number): V => [p[0] + ux * s - uz * k, y, p[1] + uz * s + ux * k];
  const tops = Array.from({ length: n + 1 }, () => h + (rnd() - 0.5) * 2 * un);
  const out: number[] = [], T = t * 0.32, sec = (s: number, y: number): V[] => [at(s, -t / 2, 0), at(s, -T, y - 0.1), at(s, 0, y), at(s, T, y - 0.1), at(s, t / 2, 0)];
  for (let i = 0; i < n; i++) {
    const a = sec((L * i) / n, tops[i]!), c = sec((L * (i + 1)) / n, tops[i + 1]!);
    for (let k = 0; k < 4; k++) quad(out, a[k]!, c[k]!, c[k + 1]!, a[k + 1]!);
  }
  for (const [s, y] of [[0, tops[0]!], [L, tops[n]!]] as const) {
    const a = sec(s, y);
    for (let k = 1; k < 4; k++) out.push(...a[0]!, ...a[k]!, ...a[k + 1]!);
  }
  soup(b, out, color);
  if (o?.foot !== undefined) {
    const fh = o.footH ?? 0.7, m = Math.max(1, Math.round(L / 1.7)), f: number[] = [];
    for (let i = 0; i < m; i++) {
      const s0 = (L * i) / m, s1 = (L * (i + 1)) / m - 0.05, w = t / 2 + 0.05 + rnd() * 0.07, y = fh + (rnd() - 0.5) * 0.14;
      for (const k of [1, -1]) {
        quad(f, at(s0, k * w, 0), at(s1, k * w, 0), at(s1, k * (w - 0.03), y), at(s0, k * (w - 0.03), y));
        quad(f, at(s0, k * (w - 0.03), y), at(s1, k * (w - 0.03), y), at(s1, k * 0.1, y), at(s0, k * 0.1, y));
      }
    }
    soup(b, f, o.foot);
  }
}

/** Standing jars, 0.85 m high: wide-shouldered Pharaonic and medieval ones, or slim Roman wine jars with `slim`. */
export function jars(b: Builder, places: readonly (readonly [number, number, number, number?])[], color: number, slim = false): void {
  return b.loose(() => {
    turned(b, slim ? [[0.05, 0], [0.19, 0.5], [0.07, 0.8], [0.09, 1.0], [0, 0.97]] : [[0.08, 0], [0.25, 0.42], [0.12, 0.72], [0.17, 0.85], [0, 0.8]], 5, places, color);
  });
}

/** Rows of points: nx by nz, spaced sx and sz, centred on (x, z). */
export function grid(nx: number, nz: number, sx: number, sz: number, x: number, z: number, y = 0): [number, number, number][] {
  const r: [number, number, number][] = [];
  for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) r.push([x + (i - (nx - 1) / 2) * sx, y, z + (k - (nz - 1) / 2) * sz]);
  return r;
}

/** Tied bales or sacks lying along X, w x h x d each, set down (or stacked) at the places given. */
export function bales(b: Builder, places: readonly V[], color: number, w = 0.95, h = 0.5, d = 0.6): void {
  return b.loose(() => {
    const out: number[] = [], c = 0.13, hex: [number, number][] = [[-d / 2, h * 0.5], [-d / 2 + c, h], [d / 2 - c, h], [d / 2, h * 0.5], [d / 2 - c, 0], [-d / 2 + c, 0]];
    for (const [x, y, z] of places) {
      hex.forEach(([a, e], i) => {
        const [a2, e2] = hex[(i + 1) % 6]!;
        quad(out, [x - w / 2, y + e, z + a], [x + w / 2, y + e, z + a], [x + w / 2, y + e2, z + a2], [x - w / 2, y + e2, z + a2]);
      });
      for (const s of [-1, 1]) for (let i = 1; i < 5; i++) for (const k of [0, i, i + 1]) out.push(x + (s * w) / 2, y + hex[k]![1], z + hex[k]![0]);
    }
    soup(b, out, color);
  });
}

/** A pyramid of bales along X: `n` in the lowest row. */
export function baleStack(x: number, z: number, n: number, rows: number, y = 0, w = 1, h = 0.48): V[] {
  const r: V[] = [];
  for (let k = 0; k < rows; k++) for (let i = 0; i < n - k; i++) r.push([x + (i - (n - k - 1) / 2) * w, y + k * h, z]);
  return r;
}

/** A mat or cloth on four poles, w x d and h high at the back, sagging a little and lower in front. */
export function shade(b: Builder, w: number, d: number, h: number, cloth: number, o: { at: Vec3; rotY?: number; pole?: number; drop?: number; poles?: number }): void {
  return b.loose(() => {
    b.group({ at: o.at, rotY: o.rotY }, () => {
      const drop = o.drop ?? 0.25, n = o.poles ?? 2, out: number[] = [], under: number[] = [], sag = 0.12;
      const y = (u: number, v: number) => h - drop * v - Math.sin(u * Math.PI * (n - 1)) ** 2 * sag;
      const m = (n - 1) * 2;
      for (let i = 0; i < m; i++) {
        const u0 = i / m, u1 = (i + 1) / m, X = (u: number) => (u - 0.5) * (w + 0.4), z0 = -d / 2 - 0.2, z1 = d / 2 + 0.2;
        quad(out, [X(u0), y(u0, 0), z0], [X(u1), y(u1, 0), z0], [X(u1), y(u1, 1), z1], [X(u0), y(u0, 1), z1]);
        quad(under, [X(u0), y(u0, 0) - 0.07, z0], [X(u1), y(u1, 0) - 0.07, z0], [X(u1), y(u1, 1) - 0.07, z1], [X(u0), y(u0, 1) - 0.07, z1]);
        quad(out, [X(u0), y(u0, 1), z1], [X(u1), y(u1, 1), z1], [X(u1), y(u1, 1) - 0.07, z1], [X(u0), y(u0, 1) - 0.07, z1]);
        quad(out, [X(u0), y(u0, 0), z0], [X(u1), y(u1, 0), z0], [X(u1), y(u1, 0) - 0.07, z0], [X(u0), y(u0, 0) - 0.07, z0]);
      }
      soup(b, out, cloth);
      soup(b, under, tint(cloth, -0.08));
      const post: [V, V][] = [];
      for (let i = 0; i < n; i++) for (const v of [0, 1]) post.push([[(i / (n - 1) - 0.5) * w, 0, (v - 0.5) * d], [(i / (n - 1) - 0.5) * w, h - drop * v, (v - 0.5) * d]]);
      bars(b, post, 0.07, o.pole ?? P.palmLog);
    });
  });
}

/** A long trough or manger along X with something in it: water, chaff or green fodder. */
export function trough(b: Builder, len: number, at: Vec3, rotY: number, color: number, fill: number, o?: { h?: number; w?: number }): void {
  const h = o?.h ?? 0.6, w = o?.w ?? 0.8, t = 0.14;
  b.group({ at, rotY }, () => {
    boxes(b, [[0, 0, w / 2 - t / 2, len, h, t], [0, 0, -w / 2 + t / 2, len, h, t], [len / 2 - t / 2, 0, 0, t, h, w - 2 * t], [-len / 2 + t / 2, 0, 0, t, h, w - 2 * t]], color);
    b.box(len - 2 * t, h - 0.14, w - 2 * t, fill, { at: [0, 0, 0], ...Q });
  });
}

/** The mouth of a well: a low round kerb with dark water a little way down, a rope and a jar. */
export function wellHead(b: Builder, at: Vec3, r: number, h: number, color: number): void {
  b.group({ at }, () => {
    turned(b, [[r + 0.12, 0], [r + 0.02, h], [r - 0.3, h], [r - 0.36, 0.12]], 12, [[0, 0, 0]], color);
    turned(b, [[r - 0.34, 0.12], [0, 0.12]], 12, [[0, 0, 0]], mix(P.nileWater, P.black, 0.55));
    b.loose(() => {
      turned(b, [[0.32, 0], [0.36, 0.08], [0.3, 0.15], [0.12, 0.13]], 8, [[r + 0.75, 0, 0.5]], P.reedMat);
      jars(b, [[r + 0.5, 0, -0.5, 0.75]], P.terracotta);
    });
  });
}

// ------------------------------------------------------------------ the railway

/** Height of the top of the rails and of the platforms above the ground. */
export const RAIL_TOP = 0.43;
export const GAUGE = 1.435;

/** Ballast, sleepers and rails for one straight track along X, centred on z. */
export function track(b: Builder, z: number, x0: number, x1: number): void {
  const L = x1 - x0, xc = (x0 + x1) / 2, hw = 1.25;
  b.box(L, 0.18, 3.1, mix(P.desertGravel, P.concreteDark, 0.35), { at: [xc, 0, z], ...Q });
  const out: number[] = [];
  for (let x = x0 + 0.5; x < x1; x += 1) quad(out, [x - 0.13, 0.2, z - hw], [x - 0.13, 0.2, z + hw], [x + 0.13, 0.2, z + hw], [x + 0.13, 0.2, z - hw]);
  soup(b, out, mix(P.oakDark, P.concreteDark, 0.3));
  boxes(b, [-1, 1].map((s): Bx => [xc, 0.18, z + (s * GAUGE) / 2, L, RAIL_TOP - 0.18, 0.08]), mix(P.steel, P.rust, 0.3));
}

/** A walkable platform along X between z0 and z1, with a stone edge toward the rails. */
export function platform(b: Builder, x0: number, x1: number, z0: number, z1: number, y: number, edge: '+z' | '-z', face: number, top: number): void {
  const L = x1 - x0, xc = (x0 + x1) / 2, d = z1 - z0, zc = (z0 + z1) / 2, s = edge === '+z' ? 1 : -1;
  b.box(L, y - 0.03, d, face, { at: [xc, 0, zc], ...Q });
  b.box(L, 0.03, d, top, { at: [xc, y - 0.03, zc], ...Q });
  boxes(b, [[xc, y - 0.12, (s > 0 ? z1 : z0) - s * 0.2, L + 0.04, 0.15, 0.5]], P.thebanLimestone);
  b.deck(L, d, y, { at: [xc, 0, zc] });
}

function wheels(b: Builder, xs: readonly number[], r: number, segs = 8, color: number = P.black): void {
  const out: number[] = [];
  for (const x of xs) for (const s of [-1, 1]) {
    const zi = s * (GAUGE / 2 - 0.02), zo = s * (GAUGE / 2 + 0.11), y = RAIL_TOP + r;
    const p = (k: number, z: number): V => [x + Math.cos((k / segs) * Math.PI * 2) * r, y + Math.sin((k / segs) * Math.PI * 2) * r, z];
    for (let k = 0; k < segs; k++) {
      quad(out, p(k, zi), p(k + 1, zi), p(k + 1, zo), p(k, zo));
      if (k > 0 && k < segs - 1) out.push(...p(0, zo), ...p(k, zo), ...p(k + 1, zo));
    }
  }
  soup(b, out, color);
}

/** A small tank engine of the 1890s facing -X, its front buffer beam at x, 7.6 m long. */
export function steamEngine(b: Builder, x: number, z: number, paint: number): void {
  return b.loose(() => {
    const L = 7.6, y = 0.95, r = 0.62, by = y + 0.45;
    b.group({ at: [x, 0, z] }, () => {
      b.box(L, 0.28, 2.3, P.black, { at: [L / 2, y, 0], ...Q });
      b.box(0.2, 0.42, 2.4, P.doorRed, { at: [0.05, y - 0.06, 0], ...Q });
      b.log(r + 0.03, 1.0, P.black, { at: [1.0, by, 0], segs: 10 });
      b.log(r, L - 3.4, paint, { at: [1.5 + (L - 3.4) / 2, by + 0.03, 0], segs: 10 });
      b.cyl(0.18, 1.2, P.black, { at: [0.95, by + r * 2 - 0.05, 0], rTop: 0.26, segs: 8 });
      b.cyl(0.27, 0.55, P.gold, { at: [3.1, by + r * 2 - 0.08, 0], rTop: 0.2, segs: 8 });
      boxes(b, [[3.4, y + 0.28, 0.95, 3.0, 1.2, 0.44], [3.4, y + 0.28, -0.95, 3.0, 1.2, 0.44]], paint);
      const cx = L - 1.05, w = 2.35;
      boxes(b, [[cx - 0.8, y + 0.28, 0, 0.1, 2.15, w], [cx, y + 0.28, w / 2, 1.6, 1.1, 0.07], [cx, y + 0.28, -w / 2, 1.6, 1.1, 0.07], [cx + 0.75, y + 0.28, w / 2, 0.1, 2.15, 0.07], [cx + 0.75, y + 0.28, -w / 2, 0.1, 2.15, 0.07]], paint);
      b.vault(w + 0.3, 2.1, P.black, { at: [cx, y + 2.42, 0], axis: 'x', squash: 0.2, segs: 6 });
      b.panel(0.28, 0.28, P.windowLit, { at: [-0.05, y + 0.62, 0], facing: '-x', shape: 'circle', depth: 0.04 });
      wheels(b, [2.4, 4.3], 0.62, 10);
      wheels(b, [0.95, 6.5], 0.42);
    });
  });
}

/** A passenger carriage L long centred at x: shuttered windows, two colours, a pale roof. */
export function carriage(b: Builder, x: number, z: number, L: number, body: number, upper: number, o?: { roof?: number }): void {
  return b.loose(() => {
    const w = 2.8, h = 2.35;
    b.group({ at: [x, 0, z] }, () => {
      b.box(L, 0.25, w - 0.6, P.black, { at: [0, 0.9, 0], ...Q });
      b.box(L, h * 0.42, w, body, { at: [0, 1.15, 0], ...Q });
      b.box(L, h * 0.58, w, upper, { at: [0, 1.15 + h * 0.42, 0], ...Q });
      b.vault(w + 0.15, L + 0.1, o?.roof ?? P.whitewashAged, { at: [0, 1.15 + h, 0], axis: 'x', squash: 0.25, segs: 6, ...Q });
      const n = Math.round(L / 1.35), r: Rect[] = [], d: Rect[] = [];
      for (let i = 0; i < n; i++) {
        const u = (i + 0.5 - n / 2) * (L / n);
        if (i % 4 === 1) d.push([u, 1.2, 0.8, h - 0.2]);
        r.push([u, 1.15 + h * 0.48, (L / n) * 0.6, h * 0.34]);
      }
      for (const f of ['+z', '-z'] as const) {
        const at: Vec3 = [0, 0, f === '+z' ? w / 2 : -w / 2];
        wallRects(b, d, tint(body, -0.06), at, f, 0.015);
        wallRects(b, r, P.windowDark, at, f, 0.03);
      }
      wheels(b, L > 9 ? [-L / 2 + 1.3, -L / 2 + 2.9, L / 2 - 2.9, L / 2 - 1.3] : [-L * 0.32, L * 0.32], 0.44, 7);
    });
  });
}

/** A diesel-electric engine of the 1980s, 13 m long, its nose at x and facing -X: a cab at the front, a long hood behind. */
export function dieselEngine(b: Builder, x: number, z: number, body: number, band: number): void {
  return b.loose(() => {
    const L = 13;
    b.group({ at: [x, 0, z] }, () => {
      b.box(L, 0.5, 2.5, P.black, { at: [L / 2, 0.8, 0], ...Q });
      b.box(L, 0.12, 2.8, band, { at: [L / 2, 1.3, 0], ...Q });
      b.box(2.0, 1.1, 2.0, body, { at: [1.15, 1.42, 0], ...Q });
      b.box(2.1, 2.45, 2.8, body, { at: [3.0, 1.42, 0], ...Q });
      b.box(2.3, 0.1, 2.9, band, { at: [3.0, 3.87, 0], ...Q });
      b.box(8.6, 1.95, 1.9, body, { at: [8.3, 1.42, 0], ...Q });
      boxes(b, [[6.2, 3.37, 0, 1.2, 0.3, 1.4], [9.6, 3.37, 0, 1.4, 0.3, 1.4], [11.4, 3.37, 0, 1.0, 0.3, 1.4]], tint(P.black, 0.12));
      for (const f of ['+z', '-z'] as const) {
        const s = f === '+z' ? 1 : -1;
        wallRects(b, [[0, 1.95, 8.6, 0.3]], band, [8.3, 0, s * 0.95], f, 0.02);
        wallRects(b, [-0.45, 0.45].map((u): Rect => [u, 2.75, 0.7, 0.75]), P.windowDark, [3.0, 0, s * 1.4], f, 0.03, { glow: false });
        wallRects(b, [-3.1, -1.7, 1.2, 2.6].map((u): Rect => [u, 2.45, 1.0, 0.75]), tint(body, -0.1), [8.3, 0, s * 0.95], f, 0.03);
      }
      wallRects(b, [[-0.65, 2.75, 1.0, 0.8], [0.65, 2.75, 1.0, 0.8]], P.windowDark, [1.95, 0, 0], '-x', 0.03, { glow: false });
      b.sym((s) => b.panel(0.28, 0.28, P.windowLit, { at: [0.15, 2.0, s * 0.35], facing: '-x', shape: 'circle', depth: 0.04 }));
      wheels(b, [1.6, 3.1, 4.6, L - 4.6, L - 3.1, L - 1.6], 0.5);
    });
  });
}

/** A semaphore signal, its arm showing toward -X trains (dropped = line clear). */
export function semaphore(b: Builder, at: Vec3, h: number, clear: boolean): void {
  b.group({ at }, () => {
    b.cyl(0.11, h, P.white, { segs: 6, rTop: 0.07 });
    b.cone(0.12, 0.3, P.black, { at: [0, h, 0], segs: 6 });
    b.group({ at: [0.1, h - 0.6, 0], rot: [clear ? -0.75 : 0, 0, 0] }, () => {
      b.box(0.05, 0.28, 1.3, P.postRed, { at: [0, -0.14, 0.6], ...Q });
      b.box(0.06, 0.28, 0.16, P.white, { at: [0, -0.14, 0.95], ...Q });
    });
    b.box(0.18, 0.28, 0.18, clear ? P.glazeTileGreen : P.hoardingRed, { at: [0.12, h - 0.78, -0.22], glow: true });
    b.beam([0, h * 0.95, -0.1], [0, 0.2, -0.45], 0.03, 0.03, P.iron);
  });
}

/** A saw-toothed board hanging from an eave along X, from x0 to x1 at height y, seen from both sides. */
export function valance(b: Builder, x0: number, x1: number, y: number, z: number, color: number): void {
  const n = Math.round((x1 - x0) / 0.8), out: number[] = [];
  for (let i = 0; i < n; i++) {
    const a = x0 + ((x1 - x0) * i) / n, c = x0 + ((x1 - x0) * (i + 1)) / n;
    quad(out, [a, y, z], [c, y, z], [c, y - 0.2, z], [a, y - 0.2, z]);
    out.push(a, y - 0.2, z, c, y - 0.2, z, (a + c) / 2, y - 0.42, z);
  }
  soup(b, out, color);
}

// ------------------------------------------------------------------ the road

/** Wheels of a road vehicle that looks along +Z: at the given z, half the track apart. */
export function tyres(b: Builder, zs: readonly number[], r: number, hx: number, w = 0.22): void {
  return b.loose(() => {
    const out: number[] = [], hub: number[] = [], segs = 8;
    for (const z of zs) for (const s of [-1, 1]) {
      const p = (k: number, x: number, rr: number): V => [s * x, r + Math.cos(((k + 0.5) / segs) * Math.PI * 2) * rr, z + Math.sin(((k + 0.5) / segs) * Math.PI * 2) * rr];
      for (let k = 0; k < segs; k++) {
        quad(out, p(k, hx - w, r), p(k + 1, hx - w, r), p(k + 1, hx, r), p(k, hx, r));
        if (k > 0 && k < segs - 1) out.push(...p(0, hx, r), ...p(k, hx, r), ...p(k + 1, hx, r));
      }
      quad(hub, p(0, hx + 0.015, r * 0.5), p(2, hx + 0.015, r * 0.5), p(4, hx + 0.015, r * 0.5), p(6, hx + 0.015, r * 0.5));
    }
    soup(b, out, 0x1d1d1f);
    soup(b, hub, P.aluminium);
  });
}

const LUG = [P.oak, P.doorRed, P.reedMat, P.tarpBlue, P.linenSail, P.norenIndigo];

/** Luggage roped on a roof rack, from z0 to z1 at height y. */
function rack(b: Builder, hx: number, z0: number, z1: number, y: number, load: number): void {
  return b.loose(() => {
    const L = z1 - z0, zc = (z0 + z1) / 2;
    boxes(b, [[hx, y, zc, 0.04, 0.16, L], [-hx, y, zc, 0.04, 0.16, L], [0, y, z0, hx * 2, 0.16, 0.04], [0, y, z1, hx * 2, 0.16, 0.04], [0, y, zc, hx * 2, 0.03, L]], P.steel);
    for (let i = 0; i < load; i++) {
      const k = (i * 7 + load * 3) % LUG.length;
      boxes(b, [[(i % 2 ? 0.3 : -0.3) * hx * 1.5, y + 0.03, z0 + ((i + 0.5) * L) / load, hx * (0.75 + 0.2 * ((i * 3) % 2)), 0.3 + 0.12 * ((i + load) % 3), (L / load) * 0.92]], LUG[k]!);
    }
  });
}

/** A long French estate car used as a shared taxi, nose toward local +Z, 4.8 m: three rows of seats and a rack. */
export function estateCar(b: Builder, at: Vec3, rotY: number, color: number, o?: { load?: number }): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      sideways(b, [[-2.38, 0.34], [2.3, 0.34], [2.38, 0.55], [2.3, 0.8], [1.05, 0.95], [-2.38, 0.95]], 0.84, color);
      sideways(b, [[-2.34, 0.95], [1.02, 0.95], [0.42, 1.46], [-2.1, 1.5]], (y) => 0.84 - (y - 0.95) * 0.28, tint(color, 0.03));
      for (const f of ['+x', '-x'] as const) wallRects(b, [[-0.35, 1.02, 0.85, 0.36], [0.6, 1.02, 0.85, 0.36], [1.5, 1.02, 0.75, 0.36]].map(([u, y, w, h]): Rect => [f === '+x' ? u! : -u!, y!, w!, h!]), P.windowDark, [f === '+x' ? 0.83 : -0.83, 0, 0], f, 0.01, { glow: false });
      const g: number[] = [];
      quad(g, [-0.72, 1.0, 1.0], [0.72, 1.0, 1.0], [0.64, 1.42, 0.5], [-0.64, 1.42, 0.5]);
      quad(g, [-0.7, 1.04, -2.34], [0.7, 1.04, -2.34], [0.64, 1.42, -2.17], [-0.64, 1.42, -2.17]);
      soup(b, g, P.windowDark, { glow: false });
      boxes(b, [[0, 0.36, 2.38, 1.7, 0.12, 0.12], [0, 0.36, -2.4, 1.7, 0.12, 0.12], [0, 0.56, 2.36, 0.9, 0.2, 0.06]], P.aluminium);
      boxes(b, [[0.62, 0.6, 2.32, 0.26, 0.2, 0.08], [-0.62, 0.6, 2.32, 0.26, 0.2, 0.08]], 0xe8e2c0);
      tyres(b, [-1.45, 1.45], 0.33, 0.83);
      if (o?.load) rack(b, 0.58, -2.0, 0.3, 1.5, o.load);
    });
  });
}

/** A bus of the early 1960s with a rounded body, nose toward local +Z, 9 m long. */
export function roundBus(b: Builder, at: Vec3, rotY: number, lower: number, upper: number): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      const hw = (y: number) => (y > 2.6 ? 1.22 - (y - 2.6) * 0.95 : 1.22);
      sideways(b, [[-4.4, 0.5], [4.35, 0.5], [4.5, 0.8], [4.48, 1.45], [-4.5, 1.45], [-4.5, 0.8]], 1.24, lower);
      sideways(b, [[-4.5, 1.45], [4.46, 1.45], [4.25, 2.6], [3.7, 2.95], [-3.9, 2.95], [-4.35, 2.6]], hw, upper);
      const r: Rect[] = [];
      for (let i = 0; i < 6; i++) r.push([(i - 2.5) * 1.32, 1.62, 1.08, 0.8]);
      for (const f of ['+x', '-x'] as const) wallRects(b, r, P.windowDark, [f === '+x' ? 1.22 : -1.22, 0, -0.15], f, 0.02, { glow: false });
      const g: number[] = [];
      for (const s of [-1, 1]) quad(g, [s * 0.05, 1.55, 4.47], [s * 1.1, 1.55, 4.47], [s * 1.1, 2.45, 4.31], [s * 0.05, 2.45, 4.31]);
      quad(g, [-0.9, 1.7, -4.5], [0.9, 1.7, -4.5], [0.9, 2.4, -4.42], [-0.9, 2.4, -4.42]);
      soup(b, g, P.windowDark, { glow: false });
      boxes(b, [[0, 1.42, 0, 2.54, 0.09, 9.06], [0, 0.5, 4.5, 2.3, 0.16, 0.12], [0, 0.5, -4.5, 2.3, 0.16, 0.12]], P.aluminium);
      boxes(b, [[0.85, 0.85, 4.48, 0.3, 0.3, 0.06], [-0.85, 0.85, 4.48, 0.3, 0.3, 0.06]], 0xe8e2c0);
      tyres(b, [-2.7, 2.9], 0.48, 1.2, 0.3);
      rack(b, 0.8, -3.6, 1.2, 2.95, 5);
    });
  });
}

/** A white fourteen-seat microbus, nose toward local +Z, 4.8 m long, with a coloured stripe. */
export function microbus(b: Builder, at: Vec3, rotY: number, stripe: number, o?: { load?: number; color?: number }): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      const c = o?.color ?? P.white;
      sideways(b, [[-2.36, 0.32], [2.3, 0.32], [2.42, 0.6], [2.32, 1.02], [1.72, 1.86], [1.3, 1.98], [-2.2, 1.98], [-2.38, 1.75]], (y) => 0.85 - Math.max(0, y - 1.05) * 0.1, c);
      for (const f of ['+x', '-x'] as const) {
        const s = f === '+x' ? 1 : -1;
        wallRects(b, [[-1.42 * s, 1.12, 0.7, 0.5], [-0.4 * s, 1.12, 1.15, 0.5], [0.85 * s, 1.12, 1.15, 0.5], [1.85 * s, 1.12, 0.65, 0.5]], P.windowDark, [s * 0.845, 0, 0], f, 0.01, { glow: false });
        wallRects(b, [[0, 0.72, 4.5, 0.16]], stripe, [s * 0.85, 0, 0], f, 0.015);
      }
      const g: number[] = [];
      quad(g, [-0.74, 1.1, 2.285], [0.74, 1.1, 2.285], [0.68, 1.78, 1.8], [-0.68, 1.78, 1.8]);
      quad(g, [-0.65, 1.15, -2.4], [0.65, 1.15, -2.4], [0.65, 1.7, -2.4], [-0.65, 1.7, -2.4]);
      soup(b, g, P.windowDark, { glow: false });
      boxes(b, [[0, 0.32, 2.42, 1.66, 0.2, 0.1], [0, 0.32, -2.4, 1.66, 0.2, 0.1]], tint(P.black, 0.15));
      boxes(b, [[0.62, 0.68, 2.36, 0.32, 0.2, 0.1], [-0.62, 0.68, 2.36, 0.32, 0.2, 0.1]], 0xe8e2c0);
      tyres(b, [-1.4, 1.5], 0.33, 0.84);
      if (o?.load) rack(b, 0.6, -1.9, 0.9, 1.98, o.load);
    });
  });
}

// ------------------------------------------------------------------ the asphalt yard of 1965 and 1998

export const YARD: [number, number] = [44, 36];
/** The concrete canopy: its length along X, the middle of its plan, the height of the valley and of the edges. */
export const CANOPY = { len: 27, d: 7.4, at: [-3, 0, -1] as Vec3, y: 3.5, rise: 0.75 };

/**
 * What the taxi rank and the microbus yard share, built the same in both: the asphalt, the long canopy with
 * its roof tipped up to both sides on V-shaped posts, its kerbed waiting place and benches, and the ticket office.
 */
export function asphaltYard(b: Builder): void {
  const { len, d, at, y, rise } = CANOPY, conc = P.concreteWhite;
  b.box(YARD[0] - 0.4, 0.06, YARD[1] - 0.4, mix(P.tarmac, P.desertSand, 0.24), { ...Q });
  b.group({ at }, () => {
    b.box(len - 1, 0.24, 4.6, P.concrete, { at: [0, 0, 0], ...Q });
    // the slab in section: thin, higher at both long edges than over the posts
    const t = 0.2;
    b.group({ at: [0, 0, 0] }, () => sideways(b, [[-d / 2, y + rise], [0, y], [d / 2, y + rise], [d / 2, y + rise + t], [0, y + t + 0.1], [-d / 2, y + rise + t]], len / 2, conc));
    b.box(len + 0.1, 0.4, 0.42, conc, { at: [0, y - 0.3, 0], ...Q });
    for (let i = 0; i < 6; i++) {
      const x = (i - 2.5) * 4.7;
      for (const s of [-1, 1]) b.beam([x + s * 0.14, 0.2, 0], [x + s * 1.05, y - 0.22, 0], 0.26, 0.34, conc, Q);
      boxes(b, [[x + 2.35, 0.62, 0.9, 2.3, 0.1, 0.5], [x + 1.5, 0.24, 0.9, 0.12, 0.38, 0.4], [x + 3.2, 0.24, 0.9, 0.12, 0.38, 0.4]].slice(0, i < 5 ? 3 : 0) as Bx[], P.concreteDark);
    }
    boxes(b, [-9.4, -4.7, 0, 4.7, 9.4].map((x): Bx => [x, y - 0.42, 0.5, 1.3, 0.08, 0.1]), P.windowLit, { under: true });
  });
  b.deck(len - 1, 4.6, 0.24, { at: [at[0], 0, at[2]] });
  for (const x of [-9.4, 0, 9.4]) b.light([at[0] + x, 0.24, at[2] + 0.4], 5, 0xe6eeff);
  // the ticket office
  b.group({ at: [-16.4, 0, -13] }, () => {
    b.box(9, 0.3, 5.4, P.concrete, { at: [0, 0, 0], ...Q });
    b.box(8.4, 3, 4.8, P.stuccoIvory, { at: [0, 0.3, 0], ...Q });
    b.box(9.8, 0.2, 6.4, conc, { at: [0, 3.3, 0.3], ...Q });
    b.box(8.4, 0.35, 4.8, P.stuccoIvory, { at: [0, 3.5, 0], ...Q });
    boxes(b, [[0, 1.12, 2.55, 5.0, 0.08, 0.45]], P.terrazzo, { under: true });
    wallRects(b, [[-1.9, 1.2, 1.1, 0.95], [-0.2, 1.2, 1.1, 0.95], [1.5, 1.2, 1.1, 0.95]], P.windowDark, [0, 0, 2.4], '+z', 0.03);
    wallRects(b, [[3.3, 0.3, 0.95, 2.1]], P.shutterGreenNile, [0, 0, 2.4], '+z', 0.03);
    wallRects(b, [[-2.6, 1.5, 1.0, 0.9], [0, 1.5, 1.0, 0.9], [2.6, 1.5, 1.0, 0.9]], P.windowDark, [0, 0, -2.4], '-z', 0.03);
    wallRects(b, [[0, 1.5, 1.2, 0.9]], P.windowDark, [4.2, 0, 0], '+x', 0.03);
    wallRects(b, [[0, 1.5, 1.2, 0.9]], P.windowDark, [-4.2, 0, 0], '-x', 0.03);
  });
}

/** The solid parts of the shared yard, called outside any group. */
export function asphaltColliders(b: Builder): void {
  for (let i = 0; i < 6; i++) b.collider(0.8, 0.6, { at: [CANOPY.at[0] + (i - 2.5) * 4.7, 0, CANOPY.at[2]] });
  b.collider(8.6, 5, { at: [-16.4, 0, -13] });
}

/** Small round tea tables, each with three stools. */
export function tables(b: Builder, list: readonly (readonly [number, number])[], top: number): void {
  return b.loose(() => {
    turned(b, [[0.05, 0], [0.05, 0.68], [0.42, 0.68], [0, 0.74]], 7, list.map(([x, z]) => [x, 0.06, z]), top);
    boxes(b, list.flatMap(([x, z]): Bx[] => [[x + 0.75, 0.06, z, 0.38, 0.46, 0.38], [x - 0.75, 0.06, z + 0.1, 0.38, 0.46, 0.38], [x, 0.06, z + 0.8, 0.38, 0.46, 0.38]]), P.oak);
  });
}
