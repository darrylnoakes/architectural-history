import * as THREE from 'three';
import { P, facingAngle, mix, tint, type Builder, type Facing, type Vec3 } from '@ah/kit';

/*
 * Helpers for the road station, the railway and the buses. The square or the road is always at +Z; rails run along X
 * behind the building. On both railway stages the top of the rails is RAIL above the ground.
 */

export type V = readonly [number, number, number];
export type P2 = [number, number];
/** x, y (foot), z of the middle, then w, h, d. */
export type Bx = readonly [number, number, number, number, number, number];
/** u, y (foot), w, h on a wall; u runs to the right as you face it. */
export type Rect = readonly [number, number, number, number];
export const Q = { jitter: false as const };

export const RAIL = 0.45;
export const METRE = 1.0;
export const STANDARD = 1.435;
/** The dark of a doorway: not a glazing colour, which would light up at night. */
export const SHADE = 0x3d352c;

export const range = (n: number, a: number, b: number): number[] => Array.from({ length: n }, (_, i) => (n < 2 ? (a + b) / 2 : a + ((b - a) * i) / (n - 1)));

type Look = { glow?: boolean; mat?: 'matte' | 'glass' };

export function soup(b: Builder, pos: number[], color: number, o: Look = {}): void {
  if (!pos.length) return;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  b.add(g, color, { ...Q, ...o });
}

export function quad(out: number[], a: V, b: V, c: V, d: V): void {
  out.push(...a, ...b, ...c, ...a, ...c, ...d);
}

/** Boxes of one colour in one piece; undersides only if asked for. */
export function boxes(b: Builder, list: readonly Bx[], color: number, o: Look & { under?: boolean } = {}): void {
  const out: number[] = [];
  for (const [x, y, z, w, h, d] of list) {
    const x0 = x - w / 2, x1 = x + w / 2, y1 = y + h, z0 = z - d / 2, z1 = z + d / 2;
    quad(out, [x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0]);
    quad(out, [x0, y, z1], [x1, y, z1], [x1, y1, z1], [x0, y1, z1]);
    quad(out, [x1, y, z0], [x0, y, z0], [x0, y1, z0], [x1, y1, z0]);
    quad(out, [x1, y, z1], [x1, y, z0], [x1, y1, z0], [x1, y1, z1]);
    quad(out, [x0, y, z0], [x0, y, z1], [x0, y1, z1], [x0, y1, z0]);
    if (o.under) quad(out, [x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]);
  }
  soup(b, out, color, { glow: o.glow, mat: o.mat });
}

/** Thin three-sided bars from point to point, all in one piece. */
export function bars(b: Builder, list: readonly (readonly [V, V])[], r: number, color: number): void {
  const out: number[] = [], up = new THREE.Vector3(0, 1, 0), side = new THREE.Vector3(1, 0, 0);
  for (const [p, q] of list) {
    const a = new THREE.Vector3(...p), c = new THREE.Vector3(...q), d = c.clone().sub(a).normalize();
    const e = d.clone().cross(Math.abs(d.y) > 0.9 ? side : up).normalize(), f = d.clone().cross(e);
    const at = (o: THREE.Vector3, k: number): V => {
      const t = (k / 3) * Math.PI * 2, u = Math.cos(t) * r, v = Math.sin(t) * r;
      return [o.x + e.x * u + f.x * v, o.y + e.y * u + f.y * v, o.z + e.z * u + f.z * v];
    };
    for (let k = 0; k < 3; k++) quad(out, at(a, k), at(a, k + 1), at(c, k + 1), at(c, k));
  }
  soup(b, out, color);
}

/** Flat rectangles on a wall plane, in one piece. */
export function onWall(b: Builder, rects: readonly Rect[], color: number, at: Vec3, facing: Facing, push = 0.03, o: Look = {}): void {
  const a = facingAngle(facing), c = Math.cos(a), s = Math.sin(a), out: number[] = [];
  const p = (u: number, y: number): V => [at[0] + u * c + push * s, at[1] + y, at[2] - u * s + push * c];
  for (const [u, y, w, h] of rects) quad(out, p(u - w / 2, y), p(u + w / 2, y), p(u + w / 2, y + h), p(u - w / 2, y + h));
  soup(b, out, color, o);
}

// ------------------------------------------------------------------ walls with real openings

/** An opening: u from the wall's start to its middle, sill, width, height. `fill` closes it, `frame` puts a surround on the outer face. */
export interface Hole { u: number; y?: number; w: number; h: number; round?: boolean; fill?: number; frame?: number; bars?: number }

/**
 * A wall t thick standing on `y0` from p to q (x, z), with its openings cut through. Its outer face is the one on the right
 * hand as you walk from p to q. Doorways (no sill) are left open to walkers.
 */
export function wall(b: Builder, p: P2, q: P2, y0: number, h: number, t: number, color: number, holes: readonly Hole[] = [], solid = true): void {
  const dx = q[0] - p[0], dz = q[1] - p[1], L = Math.hypot(dx, dz), rotY = Math.atan2(-dz, dx), out: P2[] = [[0, 0]], cut: P2[][] = [];
  const crown = (o: Hole, back = false): P2[] => {
    const y = (o.y ?? 0) + o.h, r = o.w / 2;
    const pts: P2[] = o.round ? range(9, Math.PI, 0).map((a): P2 => [o.u + Math.cos(a) * r, y - r + Math.sin(a) * r]) : [[o.u - r, y], [o.u + r, y]];
    return back ? pts.reverse() : pts;
  };
  for (const o of [...holes].sort((a, c) => a.u - c.u)) {
    const r = o.w / 2;
    if (o.y) cut.push([[o.u - r, o.y], [o.u + r, o.y], ...crown(o, true)]);
    else out.push([o.u - r, 0], ...crown(o), [o.u + r, 0]);
  }
  out.push([L, 0], [L, h], [0, h]);
  b.group({ at: [p[0], y0, p[1]], rotY }, () => {
    b.extrude(out, t, color, { at: [0, 0, 0], holes: cut, ...Q });
    for (const o of holes) {
      const y = o.y ?? 0;
      if (o.fill !== undefined) {
        const pts: P2[] = [[o.u - o.w / 2, y], [o.u + o.w / 2, y], ...crown(o, true)];
        b.extrude(pts, 0.06, o.fill, { at: [0, 0, 0], ...Q });
        if (o.bars !== undefined) boxes(b, [[o.u, y, 0, 0.07, o.h, 0.12], [o.u, y + o.h * 0.6, 0, o.w, 0.07, 0.12]], o.bars);
      }
      if (o.frame !== undefined) {
        const f = 0.17;
        if (o.round) {
          const r = o.w / 2, yc = y + o.h - r, ring = (k: number) => range(9, Math.PI, 0).map((a): P2 => [o.u + Math.cos(a) * k, yc + Math.sin(a) * k]);
          b.extrude([[o.u - r - f, y], ...ring(r + f), [o.u + r + f, y], [o.u + r, y], ...ring(r).reverse(), [o.u - r, y]], 0.1, o.frame, { at: [0, 0, t / 2 + 0.03], ...Q });
        } else {
          boxes(b, [[o.u - o.w / 2 - f / 2, y, t / 2, f, o.h, 0.14], [o.u + o.w / 2 + f / 2, y, t / 2, f, o.h, 0.14], [o.u, y + o.h, t / 2, o.w + f * 2, 0.2, 0.14], [o.u, y + o.h + 0.2, t / 2 + 0.05, o.w + f * 2 + 0.2, 0.1, 0.24], ...(y ? [[o.u, y - 0.14, t / 2 + 0.04, o.w + f * 2 + 0.1, 0.14, 0.22] as Bx] : [])], o.frame);
        }
      }
    }
  });
  if (!solid) return;
  let from = 0;
  const put = (to: number) => {
    if (to - from > 0.1) { const m = (from + to) / 2 / L; b.collider(to - from, t, { at: [p[0] + dx * m, 0, p[1] + dz * m], rotY }); }
  };
  for (const o of holes.filter((k) => !k.y && k.fill === undefined).sort((a, c) => a.u - c.u)) { put(o.u - o.w / 2); from = o.u + o.w / 2; }
  put(L);
}

// ------------------------------------------------------------------ people and beasts

/** People: a tapered body and a head. */
export function people(b: Builder, list: readonly V[], colors: readonly number[]): void {
  return b.loose(() => {
    const heads: number[] = [], by = new Map<number, number[]>();
    list.forEach(([x, y, z], i) => {
      const c = colors[i % colors.length], out = by.get(c) ?? [];
      by.set(c, out);
      const ring = (r: number, yy: number, k: number, n: number): V => [x + Math.sin((k / n) * Math.PI * 2) * r, yy, z + Math.cos((k / n) * Math.PI * 2) * r];
      for (let k = 0; k < 5; k++) {
        quad(out, ring(0.22, y, k, 5), ring(0.22, y, k + 1, 5), ring(0.17, y + 1.42, k + 1, 5), ring(0.17, y + 1.42, k, 5));
        out.push(...ring(0.17, y + 1.42, k, 5), ...ring(0.17, y + 1.42, k + 1, 5), x, y + 1.47, z);
      }
      for (let k = 0; k < 4; k++) {
        heads.push(...ring(0.14, y + 1.56, k, 4), ...ring(0.14, y + 1.56, k + 1, 4), x, y + 1.74, z);
        heads.push(...ring(0.14, y + 1.56, k + 1, 4), ...ring(0.14, y + 1.56, k, 4), x, y + 1.38, z);
      }
    });
    for (const [c, out] of by) soup(b, out, c);
    soup(b, heads, 0xb98a66);
  });
}

/** Benches along X. */
export function benches(b: Builder, places: readonly V[], color: number, w = 1.7): void {
  boxes(b, places.flatMap(([x, y, z]): Bx[] => [[x, y + 0.4, z, w, 0.07, 0.45], [x - w * 0.35, y, z, 0.1, 0.4, 0.38], [x + w * 0.35, y, z, 0.1, 0.4, 0.38]]), color, { under: true });
}

/** Small horses or mules, each nose toward its own +Z: [x, z, rotY, coat]. */
export function horses(b: Builder, list: readonly (readonly [number, number, number, number])[], y = 0): void {
  return b.loose(() => {
    for (const [x, z, rotY, coat] of list) b.group({ at: [x, y, z], rotY }, () => {
      const dark = mix(coat, P.black, 0.55);
      boxes(b, [[0, 0.8, 0, 0.42, 0.52, 1.35], [0.13, 0, 0.52, 0.12, 0.82, 0.13], [-0.13, 0, 0.52, 0.12, 0.82, 0.13], [0.13, 0, -0.52, 0.12, 0.82, 0.13], [-0.13, 0, -0.52, 0.12, 0.82, 0.13]], coat, { under: true });
      b.beam([0, 1.12, 0.52], [0, 1.68, 0.92], 0.2, 0.34, coat, Q);
      b.beam([0, 1.7, 0.82], [0, 1.4, 1.3], 0.17, 0.21, coat, Q);
      b.beam([0, 1.42, 0.45], [0, 1.88, 0.76], 0.07, 0.14, dark, Q);
      b.beam([0, 1.24, -0.64], [0, 0.55, -0.84], 0.09, 0.09, dark, Q);
    });
  });
}

/** A light two-wheeled cart, pole toward +Z. */
export function cart(b: Builder, at: Vec3, rotY: number, color: number): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      boxes(b, [[0, 0.75, 0, 1.3, 0.1, 2.2], [0.62, 0.85, 0, 0.06, 0.5, 2.2], [-0.62, 0.85, 0, 0.06, 0.5, 2.2], [0, 0.85, -1.07, 1.24, 0.5, 0.06]], color, { under: true });
      b.beam([0, 0.75, 1], [0, 0.55, 3.4], 0.09, 0.09, color, Q);
      b.box(1.5, 0.08, 0.1, color, { at: [0, 0.55, 3.3], ...Q });
      for (const s of [1, -1]) b.group({ at: [s * 0.78, 0.6, 0], rot: [0, 0, Math.PI / 2] }, () => {
        b.lathe([[0.5, -0.04], [0.6, -0.04], [0.6, 0.04], [0.5, 0.04], [0.5, -0.04]], tint(color, -0.06), { segs: 12, ...Q });
        for (const a of [0, 1, 2]) b.box(1.05, 0.05, 0.07, tint(color, -0.06), { at: [0, -0.025, 0], rotY: (a * Math.PI) / 3, ...Q });
      });
    });
  });
}

// ------------------------------------------------------------------ the railway

/** One track along a line of points (x, z): stone bed, sleepers and rails. */
export function track(b: Builder, pts: readonly P2[], gauge: number, o: { rail?: number; sleeper?: number; bed?: number; half?: number; pitch?: number } = {}): void {
  const bed: number[] = [], tie: number[] = [], rail: number[] = [], half = o.half ?? 1.2, foot = half + 0.35, hw = gauge * 0.95, y = 0.2;
  // the sideways direction at each point, shared by the two lengths that meet there
  const nor = pts.map((_, i): P2 => {
    const a = pts[Math.max(0, i - 1)], c = pts[Math.min(pts.length - 1, i + 1)], L = Math.hypot(c[0] - a[0], c[1] - a[1]);
    return [-(c[1] - a[1]) / L, (c[0] - a[0]) / L];
  });
  const at = (i: number, s: number, yy: number): V => [pts[i][0] + nor[i][0] * s, yy, pts[i][1] + nor[i][1] * s];
  for (let i = 0; i + 1 < pts.length; i++) {
    const j = i + 1;
    quad(bed, at(i, -half, y), at(i, half, y), at(j, half, y), at(j, -half, y));
    quad(bed, at(i, foot, 0), at(j, foot, 0), at(j, half, y), at(i, half, y));
    quad(bed, at(j, -foot, 0), at(i, -foot, 0), at(i, -half, y), at(j, -half, y));
    for (const s of [-1, 1]) {
      const c = s * (gauge / 2 + 0.035), l = c - 0.035, r = c + 0.035;
      quad(rail, at(i, l, RAIL), at(i, r, RAIL), at(j, r, RAIL), at(j, l, RAIL));
      quad(rail, at(i, r, y), at(j, r, y), at(j, r, RAIL), at(i, r, RAIL));
      quad(rail, at(j, l, y), at(i, l, y), at(i, l, RAIL), at(j, l, RAIL));
    }
    const L = Math.hypot(pts[j][0] - pts[i][0], pts[j][1] - pts[i][1]), n = Math.max(1, Math.round(L / (o.pitch ?? 1.05))), ux = (pts[j][0] - pts[i][0]) / L, uz = (pts[j][1] - pts[i][1]) / L;
    for (let k = 0; k < n; k++) {
      const d = ((k + 0.5) * L) / n, x = pts[i][0] + ux * d, z = pts[i][1] + uz * d, p = (u: number, v: number): V => [x + ux * u - uz * v, 0.27, z + uz * u + ux * v];
      quad(tie, p(-0.13, -hw), p(-0.13, hw), p(0.13, hw), p(0.13, -hw));
    }
  }
  soup(b, bed, o.bed ?? mix(P.gravel, P.wadiGravel, 0.5));
  soup(b, tie, o.sleeper ?? mix(P.oakDark, P.oakSilver, 0.35));
  soup(b, rail, o.rail ?? mix(P.steel, P.rust, 0.3));
}

/** A walkable platform with a stone edge along the rails. */
export function platform(b: Builder, x0: number, x1: number, z0: number, z1: number, y: number, edge: '+z' | '-z', face: number, top: number, coping: number): void {
  const L = x1 - x0, xc = (x0 + x1) / 2, d = z1 - z0, zc = (z0 + z1) / 2;
  b.box(L, y - 0.03, d, face, { at: [xc, 0, zc], ...Q });
  b.box(L, 0.03, d, top, { at: [xc, y - 0.03, zc], ...Q });
  boxes(b, [[xc, y - 0.14, edge === '+z' ? z1 - 0.2 : z0 + 0.2, L + 0.04, 0.155, 0.46]], coping, { under: true });
  b.deck(L, d, y, { at: [xc, 0, zc] });
}

/** Wheels as short cylinders, in pairs at each x: rims and outer faces only. y 0 is the top of the rails. */
export function wheels(b: Builder, xs: readonly number[], r: number, half: number, color: number, segs = 9): void {
  const o: number[] = [];
  for (const x of xs) for (const s of [-1, 1]) {
    const p = (k: number, z: number): V => [x + Math.cos((k / segs) * Math.PI * 2) * r, r + Math.sin((k / segs) * Math.PI * 2) * r, s * z];
    for (let k = 0; k < segs; k++) {
      const a = s > 0 ? k : k + 1, c = s > 0 ? k + 1 : k;
      quad(o, p(a, half + 0.1), p(a, half - 0.04), p(c, half - 0.04), p(c, half + 0.1));
      if (k > 0 && k < segs - 1) o.push(...p(0, half + 0.1), ...p(a, half + 0.1), ...p(c, half + 0.1));
    }
  }
  soup(b, o, color);
}

/** A small tank engine with one leading and two driving pairs of wheels, 7.4 m long, its front at x, facing -X. */
export function tankEngine(b: Builder, x: number, z: number, paint: number): void {
  return b.loose(() => {
    const L = 7.4, y = 0.62, r = 0.56, by = y + 0.5, iron = 0x26272a, w = 2.15;
    b.group({ at: [x, RAIL, z] }, () => {
      b.box(L, 0.26, 1.9, iron, { at: [L / 2, y, 0], ...Q });
      b.box(0.18, 0.4, 2.1, P.doorRed, { at: [0.05, y - 0.08, 0], ...Q });
      b.log(r + 0.04, 0.95, iron, { at: [0.95, by, 0], segs: 10, ...Q });
      b.log(r, 3.3, paint, { at: [3.05, by + 0.04, 0], segs: 10, ...Q });
      b.cyl(0.17, 1.05, iron, { at: [0.92, by + r * 2 - 0.05, 0], rTop: 0.25, segs: 8, ...Q });
      b.cyl(0.26, 0.5, P.gold, { at: [2.5, by + r * 2 - 0.06, 0], rTop: 0.18, segs: 8, ...Q });
      b.cyl(0.2, 0.34, iron, { at: [3.7, by + r * 2 - 0.06, 0], segs: 6, ...Q });
      // the side tanks, the cylinders and the rods
      boxes(b, [[3.35, y + 0.26, 0.86, 3, 1, 0.4], [3.35, y + 0.26, -0.86, 3, 1, 0.4]], paint);
      boxes(b, [[1.05, 0.34, 0.9, 0.85, 0.46, 0.4], [1.05, 0.34, -0.9, 0.85, 0.46, 0.4]], iron, { under: true });
      boxes(b, [[3.15, 0.5, 0.72, 3.5, 0.09, 0.06], [3.15, 0.5, -0.72, 3.5, 0.09, 0.06]], P.steel, { under: true });
      // the cab, open at the sides above the waist, and the bunker behind
      const cx = 5.75, cy = y + 0.26;
      boxes(b, [[cx - 0.75, cy, 0, 0.1, 2, w], [cx, cy, w / 2 - 0.04, 1.6, 1, 0.07], [cx, cy, 0.04 - w / 2, 1.6, 1, 0.07], [cx + 0.75, cy, 0, 0.1, 1.15, w], [cx + 0.75, cy + 1.15, w / 2 - 0.05, 0.1, 0.85, 0.09], [cx + 0.75, cy + 1.15, 0.05 - w / 2, 0.1, 0.85, 0.09], [6.95, cy, 0, 0.8, 1.1, w - 0.3]], paint, { under: true });
      boxes(b, [[6.95, cy + 1.1, 0, 0.65, 0.12, w - 0.5]], 0x1b1b1d);
      b.vault(w + 0.3, 1.95, iron, { at: [cx + 0.05, cy + 2, 0], axis: 'x', squash: 0.2, segs: 6, ...Q });
      b.panel(0.28, 0.28, P.windowLit, { at: [0.46, by + r * 2 + 0.05, 0], facing: '-x', shape: 'circle', depth: 0.08 });
      wheels(b, [2.9, 4.9], 0.55, METRE / 2, P.doorRed, 10);
      wheels(b, [1.0], 0.34, METRE / 2, iron, 8);
    });
  });
}

/** A passenger carriage on four wheels, L long, centred at x, with a pale curved roof and end steps. */
export function carriage(b: Builder, x: number, z: number, L: number, body: number, band: number): void {
  return b.loose(() => {
    const w = 2.2, h = 2.1, y = 0.92;
    b.group({ at: [x, RAIL, z] }, () => {
      b.box(L, 0.24, 1.5, P.black, { at: [0, 0.68, 0], ...Q });
      b.box(L - 1.5, h * 0.45, w, body, { at: [0, y, 0], ...Q });
      b.box(L - 1.5, h * 0.55, w, band, { at: [0, y + h * 0.45, 0], ...Q });
      b.vault(w + 0.25, L, P.whitewashAged, { at: [0, y + h, 0], axis: 'x', squash: 0.24, segs: 6, ...Q });
      // the open end platforms, with their rails
      boxes(b, [-1, 1].flatMap((s): Bx[] => [[s * (L / 2 - 0.05), y, 0, 0.06, 0.9, w - 0.5], [s * (L / 2 - 0.05), y, w / 2 - 0.1, 0.07, h, 0.07], [s * (L / 2 - 0.05), y, 0.1 - w / 2, 0.07, h, 0.07]]), P.castIron, { under: true });
      const n = Math.round((L - 1.5) / 1.15), win = range(n, -(L - 1.5) / 2 + 0.6, (L - 1.5) / 2 - 0.6).map((u): Rect => [u, y + h * 0.48, 0.72, 0.8]);
      for (const f of ['+z', '-z'] as const) onWall(b, win, P.windowDark, [0, 0, f === '+z' ? w / 2 : -w / 2], f, 0.02);
      wheels(b, [-L * 0.27, L * 0.27], 0.42, METRE / 2, P.black, 8);
    });
  });
}

/** A covered goods wagon, centred at x. */
export function wagon(b: Builder, x: number, z: number, color: number): void {
  return b.loose(() => {
    b.group({ at: [x, RAIL, z] }, () => {
      b.box(5.4, 0.24, 1.5, P.black, { at: [0, 0.68, 0], ...Q });
      b.box(5.1, 1.95, 2.1, color, { at: [0, 0.92, 0], ...Q });
      b.vault(2.3, 5.3, tint(color, 0.1), { at: [0, 2.87, 0], axis: 'x', squash: 0.24, segs: 5, ...Q });
      for (const f of ['+z', '-z'] as const) onWall(b, [[0, 1, 1.5, 1.75]], tint(color, -0.07), [0, 0, f === '+z' ? 1.05 : -1.05], f, 0.03);
      wheels(b, [-1.55, 1.55], 0.42, METRE / 2, P.black, 8);
    });
  });
}

/** One cross-section of a car: place along X, half-width, height of the floor line, waist, shoulder and top. */
export type Sect = readonly [x: number, half: number, y0: number, waist: number, shoulder: number, top: number];

/**
 * A smooth-sided body drawn from section to section. `paint(i)` gives the colours of the length that starts at section i:
 * below the waist, above it, and over the shoulder and roof.
 */
export function carBody(b: Builder, secs: readonly Sect[], paint: (i: number) => readonly [number, number, number]): void {
  const by = new Map<number, number[]>(), get = (c: number) => { const o = by.get(c) ?? []; by.set(c, o); return o; };
  const line = ([x, w, y0, a, s, t]: Sect): V[] => [[x, y0, w], [x, a, w], [x, s, w * 0.97], [x, t, w * 0.62], [x, t, -w * 0.62], [x, s, -w * 0.97], [x, a, -w], [x, y0, -w]];
  for (let i = 0; i + 1 < secs.length; i++) {
    const p = line(secs[i]), q = line(secs[i + 1]), c = paint(i);
    for (let k = 0; k < 7; k++) quad(get(c[k === 0 || k === 6 ? 0 : k === 1 || k === 5 ? 1 : 2]), p[k], q[k], q[k + 1], p[k + 1]);
  }
  const cap = (s: Sect, c: number, back: boolean) => {
    const p = line(s), o = get(c);
    for (let k = 1; k < 7; k++) back ? o.push(...p[0], ...p[k], ...p[k + 1]) : o.push(...p[0], ...p[k + 1], ...p[k]);
  };
  cap(secs[0], paint(0)[0], true);
  cap(secs[secs.length - 1], paint(secs.length - 2)[0], false);
  for (const [c, o] of by) soup(b, o, c);
}

/** Parked cars, about thirty triangles each: [x, z, turn], turn 1 with the nose toward +Z and -1 away from it. */
export function parked(b: Builder, list: readonly (readonly [number, number, 1 | -1])[], y: number): void {
  return b.loose(() => {
    const paint = [P.white, P.cladGrey, P.steel, 0x8c2f2c, 0x3d5a78, P.white, 0x2a2d31, 0xb9b39f], by = new Map<number, number[]>(), glass: number[] = [], tyre: Bx[] = [];
    list.forEach(([x, z, f], i) => {
      const c = paint[(i * 5) % 8], o = by.get(c) ?? [];
      by.set(c, o);
      const p = (u: number, h: number, v: number): V => [x + u * f, y + h, z + v * f];
      const ring = (out: number[], a: V[], d: V[]) => { for (let k = 0; k < 4; k++) quad(out, a[k], a[(k + 1) % 4], d[(k + 1) % 4], d[k]); };
      const sq = (w: number, h: number, z0: number, z1: number): V[] => [p(-w, h, z1), p(w, h, z1), p(w, h, z0), p(-w, h, z0)];
      const mid = sq(0.9, 0.86, -2.12, 2.05), top = sq(0.66, 1.42, -1.2, 0.35);
      ring(o, sq(0.88, 0.28, -2.1, 2.1), mid);
      quad(o, mid[0], mid[1], mid[2], mid[3]);
      ring(glass, sq(0.84, 0.88, -1.75, 1), top);
      quad(o, top[0], top[1], top[2], top[3]);
      tyre.push([x, y, z, 1.72, 0.3, 3.2]);
    });
    for (const [c, o] of by) soup(b, o, c);
    soup(b, glass, 0x232a2f);
    boxes(b, tyre, P.black);
  });
}
