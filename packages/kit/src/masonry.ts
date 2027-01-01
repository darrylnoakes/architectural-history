import * as THREE from 'three';
import { archOver, openingOutline, type IndianArch } from './arches';
import type { Masonry, MasonryOpts } from './levantine';
import { tint } from './palette';
import { mulberry32 } from './rng';
import { Bags, Tris, type Frame, type V, type V2 } from './tris';

/**
 * Wall faces with openings cut in them, broken tops and laid stones: shared by the Levantine and Greek parts of
 * the kit. Internal to the kit: not exported from the package.
 */

// ------------------------------------------------------------------ faces, openings and stones

/** A point on a wall face: x along it, y up, n out from it. */
export type Pt = Frame;

export const hash2 = (x: number, y: number, s: number): number => {
  const h = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453;
  return h - Math.floor(h);
};
/** Smooth noise 0..1 over the ground, for broken wall tops. */
export function noise2(x: number, z: number, s: number): number {
  const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v);
  const m = (p: number, r: number, t: number) => p + (r - p) * t;
  return m(m(hash2(i, j, s), hash2(i + 1, j, s), a), m(hash2(i, j + 1, s), hash2(i + 1, j + 1, s), a), b);
}
/**
 * The height at which a wall h high still stands at a point. A wall does not wear down like a stair: it
 * stands in stretches, each a few metres long and level along its top, and drops by several courses where
 * one stretch ends; here and there a stone or two is off the top.
 */
export function brokenAt(h: number, ruin: number, seed: number): (x: number, z: number) => number {
  const r = Math.max(0, Math.min(1, ruin)), COURSE = 0.22;
  return (x, z) => {
    const n = noise2(x * 0.42, z * 0.42, seed) * 0.7 + noise2(x * 1.3, z * 1.3, seed + 5) * 0.3;
    const low = Math.min(h, 0.45 + 1.9 * n), high = h * (1 - r * (0.25 + 0.55 * (1 - n)));
    // level stretches three courses apart
    let y = Math.round((high + (low - high) * r) / (3 * COURSE)) * 3 * COURSE;
    // and the odd stone missing from the top
    const chip = hash2(Math.round(x * 1.7), Math.round(z * 1.7), seed + 11);
    if (chip < 0.22) y -= COURSE;
    else if (chip > 0.93) y -= 2 * COURSE;
    return Math.max(0.3, Math.min(h, y));
  };
}

/** An opening on a face, ready to be cut out of it: its middle, foot, half-width, springing and curve. */
export interface Gap { x: number; y0: number; y1: number; a: number; ys: number; right: V2[]; line: V2[] }

export function gapOf(x: number, y0: number, w: number, h: number, shape: IndianArch | undefined): Gap {
  const A = archOver(w, h, { shape: shape ?? 'flat' });
  // the right half of the curve as [half-width, height], from the springing up
  const right = A.curve.filter(([u]) => u >= -1e-6).map(([u, v]) => [u, y0 + A.ys + v] as V2).sort((p, r) => p[1] - r[1] || r[0] - p[0]);
  return { x, y0, y1: y0 + h, a: w / 2, ys: y0 + A.ys, right, line: openingOutline(A, x, y0) };
}
/** Half its width at a height (0 outside it). */
export function gapHalf(g: Gap, y: number): number {
  if (y < g.y0 - 1e-6 || y > g.y1 + 1e-6) return 0;
  if (y <= g.ys + 1e-6) return g.a;
  for (let i = 1; i < g.right.length; i++) if (g.right[i][1] >= y - 1e-9) {
    const [xa, ya] = g.right[i - 1], [xb, yb] = g.right[i];
    return yb - ya < 1e-9 ? xb : xa + ((xb - xa) * (y - ya)) / (yb - ya);
  }
  return 0;
}

/** A flat face with openings cut in it. `pts` is its outline from the foot of the left edge anticlockwise; openings on the ground notch it. */
export function sheet(T: Tris, p: Pt, pts: V2[], gaps: Gap[], n = 0, foot = 0) {
  const out: V2[] = [pts[0]];
  const down = gaps.filter((g) => g.y0 <= foot + 1e-4).sort((a, b) => a.x - b.x);
  for (const g of down) out.push(...g.line.map(([u, v]) => [u, Math.max(foot, v)] as V2));
  out.push(...pts.slice(1));
  const clean = out.filter((v, i) => i === 0 || Math.hypot(v[0] - out[i - 1][0], v[1] - out[i - 1][1]) > 1e-5);
  const holes = gaps.filter((g) => g.y0 > foot + 1e-4).map((g) => g.line);
  const vec = (l: V2[]) => l.map(([u, v]) => new THREE.Vector2(u, v));
  const all = [clean, ...holes].flat();
  for (const [i, j, k] of THREE.ShapeUtils.triangulateShape(vec(clean), holes.map(vec))) T.tri(p(all[i][0], all[i][1], n), p(all[j][0], all[j][1], n), p(all[k][0], all[k][1], n));
}
/** The sides and head of an opening between two depths. */
export function lining(T: Tris, p: Pt, g: Gap, n0: number, n1: number, sill = true) {
  const L = g.line, m = L.length;
  for (let i = 0; i < m; i++) {
    const last = i === m - 1;
    if (last && !sill) break;
    const a = L[i], b = L[(i + 1) % m];
    T.quad(p(a[0], a[1], n0), p(b[0], b[1], n0), p(b[0], b[1], n1), p(a[0], a[1], n1));
  }
}
/** Raised jambs and head round an opening, bw wide and `up` proud. */
export function surroundT(T: Tris, p: Pt, g: Gap, bw: number, up: number) {
  const L = g.line, m = L.length;
  const out = L.map((v, i): V2 => {
    if (i === 0) return [v[0] - bw, v[1]];
    if (i === m - 1) return [v[0] + bw, v[1]];
    const a = L[i - 1], c = L[i + 1], n1 = unit(a, v), n2 = unit(v, c);
    // out along the bisector of the two edges
    const bx = n1[0] + n2[0], by = n1[1] + n2[1], l2 = bx * bx + by * by || 1;
    const k = Math.min(2.2, 2 / l2);
    return [v[0] + bx * k * bw, v[1] + by * k * bw];
  });
  for (let i = 0; i + 1 < m; i++) {
    T.quad(p(L[i][0], L[i][1], up), p(L[i + 1][0], L[i + 1][1], up), p(out[i + 1][0], out[i + 1][1], up), p(out[i][0], out[i][1], up));
    T.quad(p(out[i][0], out[i][1], up), p(out[i + 1][0], out[i + 1][1], up), p(out[i + 1][0], out[i + 1][1], 0), p(out[i][0], out[i][1], 0));
    T.quad(p(L[i][0], L[i][1], up), p(L[i + 1][0], L[i + 1][1], up), p(L[i + 1][0], L[i + 1][1], -0.02), p(L[i][0], L[i][1], -0.02));
  }
}
/** The curved head of an opening alone, for a ring of arch stones round it. */
export const headOf = (g: Gap): Gap => ({ ...g, line: g.line.slice(1, -1) });
/** The outward normal of an edge of an opening's outline (which runs up the left side and over). */
export function unit(a: V2, b: V2): V2 {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
}

export const COURSE: Record<Masonry, [number, number]> = { plain: [1, 1], rubble: [0.36, 0.46], 'header-stretcher': [0.5, 1], drafted: [0.62, 1.25], tooled: [0.32, 0.5], block: [0.45, 0.85] };

/** Everything needed to lay stones, worked out once for a whole wall so that the courses run on round its corners. */
export interface Lay { manner: Masonry; rough: boolean; course: number; stone: number; color: number; stripes?: number; seed: number }

export function layOf(color: number, o: MasonryOpts, area: number, dflt: Masonry): Lay {
  const manner = o.manner ?? dflt, [c0, s0] = COURSE[manner];
  let course = o.course ?? c0, stone = o.stone ?? (o.course ? (s0 / c0) * o.course : s0);
  const cap = o.stones ?? 260, n = area / (course * stone);
  if (n > cap) {
    // keep a course that was asked for, up to a point, and lengthen the stones first
    const k = n / cap, long = Math.min(o.course ? 2.2 : 1.25, k);
    stone *= long * Math.sqrt(k / long);
    course *= Math.sqrt(k / long);
  }
  return { manner, rough: o.boss === 'rough', course, stone, color, stripes: o.stripes, seed: o.seed ?? 1 };
}
/** The colour of the wall behind the stones: their joints. */
export const jointOf = (color: number, o: MasonryOpts, dflt: Masonry) => {
  const m = o.manner ?? dflt;
  return o.joint ?? (m === 'plain' ? color : tint(color, m === 'rubble' ? -0.13 : m === 'tooled' ? -0.12 : -0.1));
};

/**
 * Lay stones on a face from x0 to x1 and y0 to y1. They stand a centimetre or two proud of it and leave its colour
 * showing as the joints. `gaps` are left free; `top` gives the broken upper edge; `lean` draws the ends in as they rise.
 */
export function lay(B: Bags, p: Pt, x0: number, x1: number, y0: number, y1: number, L: Lay, gaps: Gap[] = [], top?: (x: number) => number, lean = 0) {
  if (L.manner === 'plain' || y1 - y0 < 0.12 || x1 - x0 < 0.1) return;
  const rnd = mulberry32(Math.round((L.seed * 97 + x0 * 13 + x1 * 7 + y0 * 31 + p(0, 0, 0)[0] * 17 + p(0, 0, 0)[2] * 23) * 100) >>> 0);
  const n = Math.max(1, Math.round((y1 - y0) / L.course)), ch = (y1 - y0) / n, m = L.manner;
  const spread = m === 'rubble' ? 0.034 : m === 'tooled' ? 0.026 : 0.018;
  const shade = (c: number, k: number) => tint(c, k * spread);
  const g = m === 'rubble' ? 0.018 : m === 'block' ? 0.02 : m === 'drafted' ? 0.018 : 0.016;
  for (let i = 0; i < n; i++) {
    const a = y0 + i * ch, b = a + ch, mid = (a + b) / 2, col = L.stripes !== undefined && i % 2 ? L.stripes : L.color;
    const X0 = x0 + lean * mid, X1 = x1 - lean * mid;
    // what the openings leave of this course
    let spans: V2[] = [[X0, X1]];
    for (const q of gaps) {
      const e = Math.max(gapHalf(q, a + 0.01), gapHalf(q, b - 0.01), q.y0 > a && q.y0 < b ? q.a : 0, q.y1 > a && q.y1 < b ? gapHalf(q, q.y1 - 0.02) : 0);
      if (e > 0.01) spans = spans.flatMap(([s, t]): V2[] => ((q.x + e <= s || q.x - e >= t ? [[s, t]] : [[s, q.x - e], [q.x + e, t]]) as V2[]).filter(([u, v]) => v - u > 0.05));
    }
    // the joints of the course, laid out from beyond its left end
    const cuts: { at: number; head: boolean }[] = [];
    let x = X0 - (m === 'header-stretcher' ? (i % 3) * ch * 1.1 : (i % 2 ? 0.5 : 0.02) * L.stone + rnd() * L.stone * 0.2), k = i;
    while (x < X1) {
      const head = m === 'header-stretcher' && k % 3 !== 0;
      cuts.push({ at: x, head });
      x += m === 'header-stretcher' ? (head ? 0.62 : 1.76) * L.stone : L.stone * (m === 'rubble' ? 0.6 + rnd() * 0.85 : m === 'block' ? 0.86 + rnd() * 0.28 : 0.7 + rnd() * 0.6);
      k++;
    }
    cuts.push({ at: x, head: false });
    for (const [s, t] of spans) for (let j = 0; j + 1 < cuts.length; j++) {
      let c = Math.max(s, cuts[j].at), d = Math.min(t, cuts[j + 1].at);
      // a sliver at an end is taken into its neighbour
      if (c === s && j + 1 < cuts.length && cuts[j + 1].at - s < L.stone * 0.18) continue;
      if (cuts[j].at > s && cuts[j].at - s < L.stone * 0.18) c = s;
      if (d < c + 0.06) continue;
      if (t - d > 0 && t - d < L.stone * 0.18) d = t;
      if (c > d - 0.06 || (c > s && t - c < L.stone * 0.18)) continue;
      let hi = b;
      if (top) {
        hi = Math.min(b, top(c + 0.02), top(d - 0.02), top((c + d) / 2));
        if (hi - a < ch * 0.45) continue;
      }
      const l = c > s + 1e-6 ? c + g : c, r = d < t - 1e-6 ? d - g : d, lo = a + (i ? g : 0), up = hi - (hi < b ? 0.01 : g);
      const w = r - l, h = up - lo;
      if (w < 0.05 || h < 0.04) continue;
      const sh = Math.floor(rnd() * 5) - 2;
      if (m === 'block' || m === 'header-stretcher') {
        B.of(shade(col, sh + (m === 'header-stretcher' ? (cuts[j].head ? 1.6 : -0.6) : 0))).quad(p(l, lo, 0.02), p(r, lo, 0.02), p(r, up, 0.02), p(l, up, 0.02));
      } else if (m === 'tooled') {
        // a cushion: four facets round a point off its middle
        const T = B.of(shade(col, sh)), c0 = p(l + w * (0.35 + rnd() * 0.3), lo + h * (0.4 + rnd() * 0.35), 0.035 + rnd() * 0.035);
        const q = [p(l, lo, 0.012), p(r, lo, 0.012), p(r, up, 0.012), p(l, up, 0.012)];
        for (let e = 0; e < 4; e++) T.tri(q[e], q[(e + 1) % 4], c0);
      } else if (m === 'drafted') {
        const e = Math.min(0.1, h * 0.17, w * 0.2);
        B.of(shade(col, -1)).quad(p(l, lo, 0.014), p(r, lo, 0.014), p(r, up, 0.014), p(l, up, 0.014));
        const T = B.of(shade(col, sh * 0.5 + 1.5));
        if (!L.rough) T.quad(p(l + e, lo + e, 0.036), p(r - e, lo + e, 0.036), p(r - e, up - e, 0.036), p(l + e, up - e, 0.036));
        else {
          const f = Math.min(0.13, h * 0.2, w * 0.2), z = 0.07 + rnd() * 0.06, J = () => (rnd() - 0.5) * f * 0.9;
          const q = [[l + e, lo + e], [r - e, lo + e], [r - e, up - e], [l + e, up - e]] as V2[];
          const v = [p(q[0][0] + f + J(), q[0][1] + f + J(), z + J() * 0.4), p(q[1][0] - f + J(), q[1][1] + f + J(), z + J() * 0.4), p(q[2][0] - f + J(), q[2][1] - f + J(), z + J() * 0.4), p(q[3][0] + f + J(), q[3][1] - f + J(), z + J() * 0.4)];
          for (let e2 = 0; e2 < 4; e2++) T.quad(p(q[e2][0], q[e2][1], 0.014), p(q[(e2 + 1) % 4][0], q[(e2 + 1) % 4][1], 0.014), v[(e2 + 1) % 4], v[e2]);
          T.quad(v[0], v[1], v[2], v[3]);
        }
      } else {
        // a field stone: six uneven corners, each a little differently proud, so that it catches its own light
        const T = B.of(shade(col, sh)), J = (k2: number) => rnd() * k2, z = () => 0.014 + rnd() * 0.035;
        const q: V[] = [
          p(l + (l > s ? J(w * 0.17) : 0), lo + J(h * 0.12), z()), p(r - (r < t ? J(w * 0.17) : 0), lo + J(h * 0.12), z()), p(r, lo + h * (0.35 + J(0.3)), z()),
          p(r - (r < t ? J(w * 0.2) : 0), up - J(h * 0.12), z()), p(l + (l > s ? J(w * 0.2) : 0), up - J(h * 0.12), z()), p(l, lo + h * (0.35 + J(0.3)), z()),
        ];
        for (let e = 1; e < 5; e++) T.tri(q[0], q[e], q[e + 1]);
        // now and then a chinking stone in the joint
        if (r < t && rnd() < 0.3) {
          const cx = r + g, cy = lo + (rnd() < 0.5 ? 0.02 : h * 0.86), e = 0.05 + rnd() * 0.05;
          B.of(shade(col, 1.6)).quad(p(cx - e, cy, 0.03), p(cx, cy - e * 0.6, 0.03), p(cx + e, cy, 0.03), p(cx, cy + e * 0.7, 0.03));
        }
      }
    }
  }
}
