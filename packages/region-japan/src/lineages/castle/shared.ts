import * as THREE from 'three';
import { P, facingAngle, mix, mulberry32, tint, type Builder, type Facing, type Vec3 } from '@ah/kit';

/*
 * Helpers of the castle lineage: a bag of triangles, earthworks, stakes and plank walls for the
 * timber forts, and the gables, cusped windows and shuttered windows of the towers. The castle of
 * 1606 to today is in site.ts and its keep in keep.ts.
 */

export type Pt = [number, number];
type V = Vec3;

/** Triangles put together by hand and added as one piece. */
export class Bag {
  private p: number[] = [];
  tri(a: V, b: V, c: V) {
    this.p.push(...a, ...b, ...c);
  }
  quad(a: V, b: V, c: V, d: V) {
    this.tri(a, b, c);
    this.tri(a, c, d);
  }
  /** An axis-aligned box from (x0, y0, z0) to (x1, y1, z1), without its underside. */
  box(x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, under = false) {
    const c = (x: number, y: number, z: number): V => [x, y, z];
    this.quad(c(x0, y0, z1), c(x1, y0, z1), c(x1, y1, z1), c(x0, y1, z1));
    this.quad(c(x1, y0, z0), c(x0, y0, z0), c(x0, y1, z0), c(x1, y1, z0));
    this.quad(c(x1, y0, z1), c(x1, y0, z0), c(x1, y1, z0), c(x1, y1, z1));
    this.quad(c(x0, y0, z0), c(x0, y0, z1), c(x0, y1, z1), c(x0, y1, z0));
    this.quad(c(x0, y1, z1), c(x1, y1, z1), c(x1, y1, z0), c(x0, y1, z0));
    if (under) this.quad(c(x0, y0, z0), c(x1, y0, z0), c(x1, y0, z1), c(x0, y0, z1));
  }
  /** A flat outline (u, v), placed by `f`. */
  flat(pts: Pt[], f: (u: number, v: number) => V) {
    for (const [i, j, k] of THREE.ShapeUtils.triangulateShape(pts.map(([u, v]) => new THREE.Vector2(u, v)), [])) this.tri(f(...pts[i]), f(...pts[j]), f(...pts[k]));
  }
  add(b: Builder, color: number, o?: { at?: Vec3; rotY?: number; jitter?: boolean; glow?: boolean; mat?: 'matte' | 'glass' }) {
    if (!this.p.length) return;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.computeVertexNormals();
    b.add(g, color, o);
  }
}

/** Places on a wall: (x along the wall to the right seen from outside, height, distance out from it). */
export function wallFrame(at: Vec3, facing: Facing): (x: number, y: number, z: number) => V {
  const t = facingAngle(facing);
  const c = Math.cos(t), s = Math.sin(t);
  return (x, y, z) => [at[0] + c * x + s * z, at[1] + y, at[2] - s * x + c * z];
}

// ------------------------------------------------------------------ earthworks

/** An outline pushed outward by `r` (points in order round it, either way). */
export function grow(pts: Pt[], r: number): Pt[] {
  const n = pts.length;
  let area = 0;
  for (let i = 0; i < n; i++) area += pts[i][0] * pts[(i + 1) % n][1] - pts[(i + 1) % n][0] * pts[i][1];
  const s = area > 0 ? 1 : -1;
  return pts.map((p, i) => {
    const a = pts[(i + n - 1) % n], c = pts[(i + 1) % n];
    const l1 = Math.hypot(p[0] - a[0], p[1] - a[1]), l2 = Math.hypot(c[0] - p[0], c[1] - p[1]);
    const n1: Pt = [(s * (p[1] - a[1])) / l1, (-s * (p[0] - a[0])) / l1];
    const n2: Pt = [(s * (c[1] - p[1])) / l2, (-s * (c[0] - p[0])) / l2];
    const k = 1 + n1[0] * n2[0] + n1[1] * n2[1];
    return [p[0] + (r * (n1[0] + n2[0])) / Math.max(0.6, k), p[1] + (r * (n1[1] + n2[1])) / Math.max(0.6, k)];
  });
}

/** A terrace cut in earth: a flat top `pts` at height y1, its scarp falling to y0 over `run`. The scarp is raw earth above and turf below. */
export function scarp(b: Builder, pts: Pt[], y0: number, y1: number, run: number, top: number, side: number, bare: number) {
  // a terrace cut in the hill: solid ground
  b.solid(() => {
    // points along the edge every few metres, a little uneven
    const rnd = mulberry32(Math.round(pts[0][0] * 31 + y1 * 77));
    const line: Pt[] = [];
    pts.forEach((p, i) => {
      const q = pts[(i + 1) % pts.length];
      const n = Math.max(1, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 5));
      for (let j = 0; j < n; j++) line.push([p[0] + ((q[0] - p[0]) * j) / n, p[1] + ((q[1] - p[1]) * j) / n]);
    });
    // raw earth above, turf creeping up from the foot, the edge between them uneven
    const k = line.map(() => 0.38 + rnd() * 0.34);
    const foot = grow(line, run);
    const mid = line.map(([x, z], i) => [x + (foot[i][0] - x) * k[i] * 0.86, z + (foot[i][1] - z) * k[i] * 0.86] as Pt);
    const G = new Bag(), E = new Bag(), T = new Bag();
    const ym = (i: number) => y1 + (y0 - y1) * k[i];
    for (let i = 0; i < line.length; i++) {
      const j = (i + 1) % line.length;
      E.quad([line[i][0], y1, line[i][1]], [line[j][0], y1, line[j][1]], [mid[j][0], ym(j), mid[j][1]], [mid[i][0], ym(i), mid[i][1]]);
      G.quad([mid[i][0], ym(i), mid[i][1]], [mid[j][0], ym(j), mid[j][1]], [foot[j][0], y0 - 0.05, foot[j][1]], [foot[i][0], y0 - 0.05, foot[i][1]]);
    }
    T.flat(line, (x, z) => [x, y1, z]);
    T.add(b, top);
    G.add(b, side);
    E.add(b, bare);
  });
}

/** A bank of earth along a line: `w` wide at the foot, `h` high, standing at y. */
export function bank(b: Builder, pts: Pt[], y: number, w: number, h: number, color: number) {
  b.solid(() => {
    const T = new Bag();
    for (let i = 0; i + 1 < pts.length; i++) {
      const [p, q] = [pts[i], pts[i + 1]];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const nx = -(q[1] - p[1]) / l, nz = (q[0] - p[0]) / l;
      const at = (e: Pt, k: number, yy: number): V => [e[0] + nx * k, yy, e[1] + nz * k];
      const a = w / 2, c = w * 0.2;
      T.quad(at(p, a, y), at(q, a, y), at(q, c, y + h), at(p, c, y + h));
      T.quad(at(p, c, y + h), at(q, c, y + h), at(q, -c, y + h), at(p, -c, y + h));
      T.quad(at(p, -c, y + h), at(q, -c, y + h), at(q, -a, y), at(p, -a, y));
      for (const e of [p, q]) T.quad(at(e, a, y), at(e, c, y + h), at(e, -c, y + h), at(e, -a, y));
    }
    T.add(b, color);
  });
}

/** Walkers stop at a line. */
export function lineCollider(b: Builder, pts: Pt[], t = 0.6) {
  for (let i = 0; i + 1 < pts.length; i++) {
    const [p, q] = [pts[i], pts[i + 1]];
    b.collider(Math.hypot(q[0] - p[0], q[1] - p[1]), t, { at: [(p[0] + q[0]) / 2, 0, (p[1] + q[1]) / 2], rotY: -Math.atan2(q[1] - p[1], q[0] - p[0]) });
  }
}

// ------------------------------------------------------------------ stakes, planks and stairs

/** A palisade of split stakes with pointed tops, and a rail behind it. */
export function palisade(b: Builder, pts: Pt[], y: number, h: number, color: number, step = 0.42) {
  const T = new Bag(), R = new Bag();
  const rnd = mulberry32(Math.round(pts[0][0] * 13 + pts[0][1] * 7) + 5);
  for (let i = 0; i + 1 < pts.length; i++) {
    const [p, q] = [pts[i], pts[i + 1]];
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const ux = (q[0] - p[0]) / l, uz = (q[1] - p[1]) / l;
    const at = (s: number, k: number, yy: number): V => [p[0] + ux * s - uz * k, y + yy, p[1] + uz * s + ux * k];
    const n = Math.max(1, Math.round(l / step));
    for (let j = 0; j < n; j++) {
      const s = ((j + 0.5) * l) / n, w = (l / n) * 0.44, hh = h * (0.9 + rnd() * 0.16), k = (rnd() - 0.5) * 0.08;
      // a stake is a folded strip: two faces outside, one behind, and a point
      const a = at(s - w, k, 0), c = at(s + w, k, 0), m = at(s, k + 0.13, 0), m2 = at(s, k - 0.13, 0);
      const up = (v: V): V => [v[0], y + hh - 0.28, v[2]];
      const tip: V = [at(s, k, 0)[0], y + hh, at(s, k, 0)[2]];
      for (const mm of [m, m2]) {
        T.quad(a, mm, up(mm), up(a));
        T.quad(mm, c, up(c), up(mm));
        T.tri(up(a), up(mm), tip);
        T.tri(up(mm), up(c), tip);
      }
    }
    for (const yy of [h * 0.35, h * 0.72]) for (const k of [-0.16, 0.16]) R.quad(at(0, k, yy), at(l, k, yy), at(l, k, yy + 0.12), at(0, k, yy + 0.12));
  }
  T.add(b, color);
  R.add(b, tint(color, -0.08));
}

/** A plank wall on posts with loopholes and a board coping. `daub` coats it with clay. */
export function plankWall(b: Builder, pts: Pt[], y: number, h: number, color: number, o?: { holes?: boolean; daub?: number; cap?: number }) {
  const W = new Bag(), F = new Bag(), H = new Bag(), C = new Bag();
  for (let i = 0; i + 1 < pts.length; i++) {
    const [p, q] = [pts[i], pts[i + 1]];
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const ux = (q[0] - p[0]) / l, uz = (q[1] - p[1]) / l;
    const at = (s: number, k: number, yy: number): V => [p[0] + ux * s - uz * k, y + yy, p[1] + uz * s + ux * k];
    const t = o?.daub !== undefined ? 0.16 : 0.05;
    for (const k of [t, -t]) W.quad(at(0, k, 0), at(l, k, 0), at(l, k, h), at(0, k, h));
    const n = Math.max(1, Math.round(l / 1.9));
    for (let j = 0; j <= n; j++) {
      const s = (j * l) / n;
      // posts stand behind the planks, and show in front as a batten unless the wall is daubed
      for (const k of o?.daub !== undefined ? [-1] : [1, -1]) {
        const a = k > 0 ? 0.1 : -0.24;
        F.quad(at(s - 0.09, a, 0), at(s + 0.09, a, 0), at(s + 0.09, a, h), at(s - 0.09, a, h));
        F.quad(at(s - 0.09, 0, 0), at(s - 0.09, a, 0), at(s - 0.09, a, h), at(s - 0.09, 0, h));
        F.quad(at(s + 0.09, a, 0), at(s + 0.09, 0, 0), at(s + 0.09, 0, h), at(s + 0.09, a, h));
      }
      if (o?.holes && j < n) for (const k of [t + 0.02, -t - 0.02]) {
        const m = s + l / n / 2;
        const slot = j % 2 === 0;
        const [hw, y0, y1] = slot ? [0.08, h * 0.45, h * 0.78] : [0.16, h * 0.42, h * 0.55];
        H.quad(at(m - hw, k, y0), at(m + hw, k, y0), at(m + hw, k, y1), at(m - hw, k, y1));
      }
    }
    // the coping: two boards leaning together
    for (const s of [1, -1]) C.quad(at(-0.1, 0, h + 0.24), at(l + 0.1, 0, h + 0.24), at(l + 0.1, s * 0.42, h - 0.02), at(-0.1, s * 0.42, h - 0.02));
  }
  W.add(b, o?.daub ?? color);
  F.add(b, tint(color, -0.07));
  H.add(b, P.black, { jitter: false });
  C.add(b, o?.cap ?? tint(P.sugiBoard, -0.05));
}

/**
 * A straight flight climbing from (x0, y0) to (x1, y1) along local -Z in a frame at `at`: `n` steps, `w` wide, over `run`, with walkable treads.
 * Called inside a moved `b.group`, give `origin`, where that group stands in the building's frame: the treads' decks do not follow a group.
 */
export function flight(b: Builder, w: number, y0: number, y1: number, run: number, n: number, color: number, at: Vec3, rotY = 0, origin: Vec3 = [0, 0, 0]) {
  const T = new Bag();
  const h = (y1 - y0) / n, d = run / n;
  const X = w / 2;
  for (let i = 0; i < n; i++) {
    const za = -i * d, zb = -(i + 1) * d, y = y0 + (i + 1) * h;
    T.quad([-X, y - h, za], [X, y - h, za], [X, y, za], [-X, y, za]);
    T.quad([-X, y, za], [X, y, za], [X, y, zb], [-X, y, zb]);
  }
  for (const s of [X, -X]) T.tri([s, y0, 0], [s, y0, -run], [s, y1, -run]);
  T.add(b, color, { at, rotY });
  const c = Math.cos(rotY), s = Math.sin(rotY);
  for (let i = 0; i < n; i++) {
    const z = -(i + 0.5) * d;
    b.deck(w, d + 0.02, origin[1] + at[1] + y0 + (i + 1) * h, { at: [origin[0] + at[0] + s * z, 0, origin[2] + at[2] + c * z], rotY });
  }
}

// ------------------------------------------------------------------ windows of the towers

/** One half of the outline of a cusped window, from the sill up to the peak, for a half-width and height of 1. */
const CUSP: Pt[] = [[1, 0], [0.86, 0.58], [0.7, 0.68], [0.62, 0.82], [0.36, 0.88], [0, 1.05]];
/** What shows inside a tower's window by day: unlit, for nobody lived in a keep. */
export const VOID = mix(P.black, P.sugiBoard, 0.22);

/** Cusped windows (katomado) at places `xs` along a wall: a black lacquered surround, upright bars and a dark inside. */
export function katomado(b: Builder, xs: number[], w: number, h: number, at: Vec3, facing: Facing, lit = false) {
  const f = wallFrame(at, facing);
  const S = new Bag(), I = new Bag(), R = new Bag();
  const line = (hw: number, hh: number, y: number): Pt[] => [...CUSP.map(([u, v]) => [u * hw, y + v * hh] as Pt), ...CUSP.slice(0, -1).reverse().map(([u, v]) => [-u * hw, y + v * hh] as Pt)];
  for (const x of xs) {
    S.flat(line(w / 2 + 0.17, h + 0.24, -0.12), (u, v) => f(x + u, v, 0.05));
    I.flat(line(w / 2, h, 0), (u, v) => f(x + u, v, 0.08));
    for (const u of [-0.5, 0, 0.5]) {
      const uu = u * w * 0.62, t = 0.035, top = h * (u === 0 ? 0.98 : 0.84);
      R.quad(f(x + uu - t, 0, 0.1), f(x + uu + t, 0, 0.1), f(x + uu + t, top, 0.1), f(x + uu - t, top, 0.1));
    }
  }
  S.add(b, P.kuroShikkui, { jitter: false });
  I.add(b, lit ? mix(P.shojiPaper, P.gold, 0.35) : VOID, { jitter: false, glow: lit });
  R.add(b, P.kuroShikkui, { jitter: false });
}

/** Barred windows with a board shutter propped open from the top (tsukiage-do). */
export function shuttered(b: Builder, xs: number[], w: number, h: number, at: Vec3, facing: Facing) {
  const f = wallFrame(at, facing);
  const I = new Bag(), S = new Bag();
  for (const x of xs) {
    const a = x - w / 2, c = x + w / 2;
    I.quad(f(a, 0, 0.09), f(c, 0, 0.09), f(c, h, 0.09), f(a, h, 0.09));
    for (const u of [0.33, 0.67]) S.quad(f(a + u * w - 0.05, 0, 0.11), f(a + u * w + 0.05, 0, 0.11), f(a + u * w + 0.05, h, 0.11), f(a + u * w - 0.05, h, 0.11));
    S.quad(f(a - 0.08, h + 0.06, 0.06), f(c + 0.08, h + 0.06, 0.06), f(c + 0.08, h - 0.22, 0.72), f(a - 0.08, h - 0.22, 0.72));
  }
  I.add(b, VOID, { jitter: false });
  S.add(b, P.yakisugi, { jitter: false });
}

/** Black boarding round the foot of a w × d storey: boards with upright battens, `h` high, standing `t` proud. */
export function boarding(b: Builder, w: number, d: number, h: number, at: Vec3, o?: { color?: number; step?: number; sides?: Facing[] }) {
  const color = o?.color ?? P.yakisugi;
  const B = new Bag(), S = new Bag();
  for (const side of o?.sides ?? (['+z', '-z', '+x', '-x'] as Facing[])) {
    const alongX = side === '+z' || side === '-z';
    const hw = (alongX ? w : d) / 2, dist = (alongX ? d : w) / 2;
    const f = wallFrame(at, side);
    const e = 0.06;
    B.quad(f(-hw - e, 0, dist + e), f(hw + e, 0, dist + e), f(hw + e, h, dist + e), f(-hw - e, h, dist + e));
    B.quad(f(-hw - e, h, dist + e), f(hw + e, h, dist + e), f(hw + e, h, dist - 0.02), f(-hw - e, h, dist - 0.02));
    const n = Math.max(1, Math.round((hw * 2) / (o?.step ?? 1)));
    for (let i = 0; i <= n; i++) {
      const x = -hw + (i * 2 * hw) / n;
      S.quad(f(x - 0.05, 0, dist + e + 0.03), f(x + 0.05, 0, dist + e + 0.03), f(x + 0.05, h, dist + e + 0.03), f(x - 0.05, h, dist + e + 0.03));
    }
    for (const v of [h * 0.5, h - 0.07]) S.quad(f(-hw, v - 0.04, dist + e + 0.035), f(hw, v - 0.04, dist + e + 0.035), f(hw, v + 0.04, dist + e + 0.035), f(-hw, v + 0.04, dist + e + 0.035));
  }
  B.add(b, color, { jitter: false });
  S.add(b, tint(color, 0.09), { jitter: false });
}

// ------------------------------------------------------------------ gables on the roofs of the towers

export interface GableOpts {
  roof?: number;
  ridge?: number;
  barge?: number;
  wall?: number;
  /** Gilt fittings on the bargeboard. */
  gilt?: number;
  /** The infill is floodlit. */
  lit?: boolean;
}

/**
 * A gable standing on a roof slope, seen from outside at its foot: `at` is the middle of the front at
 * eave level, the tiles run back `d` into the roof. 'peak' is the triangular one, 'wave' the undulating
 * karahafu. Cheaper than the kit's `chidori` and `karahafu`, which a keep with sixteen gables cannot afford.
 */
export function gablet(b: Builder, form: 'peak' | 'wave', w: number, h: number, d: number, at: Vec3, facing: Facing, o?: GableOpts) {
  const f = wallFrame(at, facing);
  const roof = o?.roof ?? P.ibushiTile, barge = o?.barge ?? P.shikkui;
  const line: Pt[] = [];
  if (form === 'peak') {
    for (let i = -2; i <= 2; i++) {
      const u = 1 - Math.abs(i) / 2;
      line.push([(i / 2) * (w / 2), h * (0.74 * u + 0.26 * u * u)]);
    }
  } else {
    // flat ends, a hollow flank and a round crown
    for (const [x, y] of [[-1, 0.1], [-0.8, 0.03], [-0.6, 0.16], [-0.42, 0.52], [-0.22, 0.88], [0, 1], [0.22, 0.88], [0.42, 0.52], [0.6, 0.16], [0.8, 0.03], [1, 0.1]] as Pt[]) line.push([(x * w) / 2, y * h]);
  }
  const t = 0.24;
  const R = new Bag(), B = new Bag(), W = new Bag(), K = new Bag();
  const n = line.length;
  const bh = form === 'peak' ? 0.38 : 0.3;
  for (let i = 0; i + 1 < n; i++) {
    const [x0, y0] = line[i], [x1, y1] = line[i + 1];
    R.quad(f(x0, y0 + t, 0), f(x1, y1 + t, 0), f(x1, y1 + t, -d), f(x0, y0 + t, -d));
    R.quad(f(x0, y0, 0), f(x1, y1, 0), f(x1, y1 + t, 0), f(x0, y0 + t, 0));
    // the tiles along the front edge, a raised roll
    K.quad(f(x0, y0 + t, 0.02), f(x1, y1 + t, 0.02), f(x1, y1 + t + 0.14, -0.26), f(x0, y0 + t + 0.14, -0.26));
    // the bargeboard and the plastered underside behind it
    B.quad(f(x0, y0 - bh, -0.1), f(x1, y1 - bh, -0.1), f(x1, y1, -0.1), f(x0, y0, -0.1));
    B.quad(f(x0, y0 - bh, -0.1), f(x1, y1 - bh, -0.1), f(x1, y1 - 0.04, -0.62), f(x0, y0 - 0.04, -0.62));
  }
  // the infill, down to the foot
  W.flat([...line.slice(1, -1).map(([x, y]) => [x, y] as Pt), [line[n - 1][0] * 0.95, 0], [line[0][0] * 0.95, 0]], (u, v) => f(u, v, -0.6));
  // the ridge running back, its end tile, and the pendant under the peak
  const top = h + t;
  K.quad(f(-0.17, top - 0.05, 0.02), f(0, top + 0.34, 0.02), f(0, top + 0.34, -d), f(-0.17, top - 0.05, -d));
  K.quad(f(0, top + 0.34, 0.02), f(0.17, top - 0.05, 0.02), f(0.17, top - 0.05, -d), f(0, top + 0.34, -d));
  K.flat([[-0.32, top - 0.14], [0.32, top - 0.14], [0.24, top + 0.34], [0, top + 0.62], [-0.24, top + 0.34]], (u, v) => f(u, v, 0.06));
  if (form === 'peak') {
    const k = Math.min(0.42, h * 0.16), y = h - bh - 0.02;
    B.flat([[0, y + 0.1], [k, y - k * 0.3], [k * 0.7, y - k * 1.1], [0, y - k * 1.5], [-k * 0.7, y - k * 1.1], [-k, y - k * 0.3]], (u, v) => f(u, v, -0.05));
    K.flat([[-0.09, y - k * 0.75], [0, y - k * 0.5], [0.09, y - k * 0.75], [0, y - k]], (u, v) => f(u, v, -0.03));
  }
  R.add(b, roof);
  K.add(b, o?.ridge ?? P.ibushiTileOld);
  B.add(b, barge);
  W.add(b, o?.wall ?? P.shikkui, { glow: o?.lit });
  if (o?.gilt !== undefined) {
    const G = new Bag();
    // a pendant in the middle, butterflies on the flanks and shoes at the ends
    G.flat([[-0.62, h - 0.12], [0.62, h - 0.12], [0.46, h - 0.36], [0.16, h - 0.42], [0, h - 0.62], [-0.16, h - 0.42], [-0.46, h - 0.36]], (u, v) => f(u, v, -0.06));
    for (const s of [1, -1]) {
      const [xa, ya] = [s * w * 0.21, h * 0.52], [xc, yc] = [s * w * 0.31, h * 0.13], xe = s * w * 0.46;
      for (const [x, y, k] of [[xa, ya, 0.17], [xc, yc, 0.15]] as const) G.flat([[x - k, y - 0.16], [x, y - 0.16 - k * 0.8], [x + k, y - 0.16], [x, y - 0.16 + k * 0.8]], (u, v) => f(u, v, -0.06));
      G.flat([[xe - 0.2, h * 0.04 - 0.28], [xe + 0.2, h * 0.04 - 0.28], [xe + 0.2, h * 0.04 - 0.03], [xe - 0.2, h * 0.04 - 0.03]], (u, v) => f(u, v, -0.06));
    }
    G.add(b, o.gilt, { jitter: false });
  }
}

/** A railing with posts running on past the corners, round a w × d deck: the koran of a tower. Three rails. */
export function koran(b: Builder, w: number, d: number, h: number, at: Vec3, color: number) {
  const T = new Bag();
  const X = w / 2, Z = d / 2, e = 0.28;
  for (const [y, t, ext] of [[h - 0.09, 0.09, e], [h * 0.5, 0.06, 0], [0.08, 0.07, 0.12]] as const) {
    for (const s of [1, -1]) {
      T.box(-X - ext, X + ext, y, y + t, s * Z - 0.045, s * Z + 0.045);
      T.box(s * X - 0.045, s * X + 0.045, y, y + t, -Z - ext, Z + ext);
    }
  }
  const nx = Math.round(w / 3.4), nz = Math.round(d / 3.4);
  for (let i = 0; i <= nx; i++) for (const s of [1, -1]) T.box(-X + (i * w) / nx - 0.05, -X + (i * w) / nx + 0.05, 0, h - 0.04, s * Z - 0.05, s * Z + 0.05);
  for (let i = 1; i < nz; i++) for (const s of [1, -1]) T.box(s * X - 0.05, s * X + 0.05, 0, h - 0.04, -Z + (i * d) / nz - 0.05, -Z + (i * d) / nz + 0.05);
  T.add(b, color, { at });
}

/** A cherry tree: a short forked trunk and a wide, low crown; `bloom` 0 for summer green. */
export function cherry(b: Builder, h: number, at: Vec3, bloom: boolean, seed = 1) {
  return b.lasting(() => {
    const rnd = mulberry32(seed * 91 + 3);
    const leaf = bloom ? mix(P.white, P.vendingRed, 0.2) : tint(P.leaf, -0.02);
    b.group({ at, rotY: rnd() * 6 }, () => {
      b.cyl(h * 0.045, h * 0.45, P.bark, { rTop: h * 0.03, segs: 5, jitter: false });
      for (const [x, y, z, r] of [[0.2, 0.6, 0.06, 0.3], [-0.2, 0.57, 0.16, 0.28], [-0.02, 0.72, -0.12, 0.31]] as const) {
        b.blob(h * r, tint(leaf, (rnd() - 0.5) * 0.04), { at: [h * x, h * y, h * z], stretch: [1.15, 0.75, 1.1], detail: 0, rotY: x * 9, jitter: false });
      }
    });
  });
}

/** A noticeboard or signpost without writing. */
export function signpost(b: Builder, at: Vec3, rotY: number) {
  b.group({ at, rotY }, () => {
    b.box(0.12, 1.5, 0.12, P.sugiBoard, { jitter: false });
    b.box(1.1, 0.75, 0.08, P.hinokiAged, { at: [0, 0.85, 0.08], jitter: false });
    b.box(0.85, 0.5, 0.02, P.shikkui, { at: [0, 0.97, 0.13], jitter: false });
  });
}

/**
 * A plain tiled gable roof (kirizuma) for the lesser buildings, about 80 triangles: two gently sunk
 * slopes, white undersides, bargeboards, a ridge with an end tile. `w` × `d` are the wall lines and
 * the ridge runs along `ridge`; `at` is the wall top.
 */
export function kirizuma(b: Builder, w: number, d: number, h: number, color: number, o: { at: Vec3; ridge?: 'x' | 'z'; overhang?: number; verge?: number; ridgeColor?: number; barge?: number; soffit?: number; wall?: number | null; thick?: number }) {
  const alongZ = o.ridge === 'z';
  const L = (alongZ ? d : w) / 2 + (o.verge ?? 0.5), c = (alongZ ? w : d) / 2, ov = o.overhang ?? 0.8, t = o.thick ?? 0.2;
  const slope = h / c;
  const line: Pt[] = [[-(c + ov), -ov * slope * 0.72], [-c, 0], [-c * 0.5, h * 0.45], [0, h]];
  const all: Pt[] = [...line, ...line.slice(0, -1).reverse().map(([x, y]) => [-x, y] as Pt)];
  const p = (u: number, v: number, s: number): V => (alongZ ? [u, v, s] : [s, v, -u]);
  const R = new Bag(), S = new Bag(), B = new Bag(), K = new Bag(), W = new Bag();
  for (let i = 0; i + 1 < all.length; i++) {
    const [x0, y0] = all[i], [x1, y1] = all[i + 1];
    R.quad(p(x0, y0 + t, -L), p(x1, y1 + t, -L), p(x1, y1 + t, L), p(x0, y0 + t, L));
    S.quad(p(x0, y0, -L), p(x1, y1, -L), p(x1, y1, L), p(x0, y0, L));
    for (const s of [L, -L]) {
      R.quad(p(x0, y0, s), p(x1, y1, s), p(x1, y1 + t, s), p(x0, y0 + t, s));
      const q = s - Math.sign(s) * 0.08;
      B.quad(p(x0, y0 - 0.24, q), p(x1, y1 - 0.24, q), p(x1, y1, q), p(x0, y0, q));
    }
  }
  for (const i of [0, all.length - 1]) R.quad(p(all[i][0], all[i][1], -L), p(all[i][0], all[i][1], L), p(all[i][0], all[i][1] + t, L), p(all[i][0], all[i][1] + t, -L));
  const y0 = h + t - 0.1, y1 = h + t + 0.3;
  for (const s of [1, -1]) K.quad(p(s * 0.16, y0, -L), p(s * 0.13, y1, -L), p(s * 0.13, y1, L), p(s * 0.16, y0, L));
  K.quad(p(-0.13, y1, -L), p(0.13, y1, -L), p(0.13, y1, L), p(-0.13, y1, L));
  for (const s of [L + 0.03, -L - 0.03]) K.flat([[-0.32, y0 - 0.12], [0.32, y0 - 0.12], [0.22, y1], [0, y1 + 0.24], [-0.22, y1]], (u, v) => p(u, v, s));
  if (o.wall !== null) for (const s of [1, -1]) W.flat(all.slice(1, -1), (u, v) => p(u, v, s * (L - (o.verge ?? 0.5) - 0.02)));
  R.add(b, color, { at: o.at });
  S.add(b, o.soffit ?? P.shikkui, { at: o.at });
  B.add(b, o.barge ?? P.shikkui, { at: o.at });
  K.add(b, o.ridgeColor ?? P.ibushiTileOld, { at: o.at });
  W.add(b, o.wall ?? P.shikkui, { at: o.at });
}

/** Sliding paper screens along a wall between posts, from `x0` to `x1`: cheap, two panes to a bay. */
export function screens(b: Builder, x0: number, x1: number, h: number, at: Vec3, facing: Facing, timber: number, bay = 1.95) {
  const f = wallFrame(at, facing);
  const A = new Bag(), T = new Bag();
  const n = Math.max(1, Math.round((x1 - x0) / bay)), w = (x1 - x0) / n;
  for (let i = 0; i < n; i++) {
    const a = x0 + i * w;
    A.quad(f(a + 0.1, 0.32, 0.05), f(a + w - 0.1, 0.32, 0.05), f(a + w - 0.1, h - 0.1, 0.05), f(a + 0.1, h - 0.1, 0.05));
    for (const u of [0.5]) {
      const t = 0.05;
      T.quad(f(a + w * u - t, 0, 0.07), f(a + w * u + t, 0, 0.07), f(a + w * u + t, h, 0.07), f(a + w * u - t, h, 0.07));
    }
    for (const y of [0.32 + (h - 0.4) / 2]) T.quad(f(a, y - 0.02, 0.07), f(a + w, y - 0.02, 0.07), f(a + w, y + 0.02, 0.07), f(a, y + 0.02, 0.07));
    T.quad(f(a, 0, 0.06), f(a + w, 0, 0.06), f(a + w, 0.32, 0.06), f(a, 0.32, 0.06));
  }
  for (let i = 0; i <= n; i++) T.quad(f(x0 + i * w - 0.08, 0, 0.1), f(x0 + i * w + 0.08, 0, 0.1), f(x0 + i * w + 0.08, h + 0.7, 0.1), f(x0 + i * w - 0.08, h + 0.7, 0.1));
  T.quad(f(x0, h - 0.02, 0.1), f(x1, h - 0.02, 0.1), f(x1, h + 0.14, 0.1), f(x0, h + 0.14, 0.1));
  A.add(b, P.shojiPaper, { jitter: false });
  T.add(b, timber, { jitter: false });
}

/** A railed timber bridge deck along Z from z0 to z1 at height y, on raking trestles whose feet stand at `foot`. */
export function timberBridge(b: Builder, x: number, z0: number, z1: number, y: number, w: number, foot: number, color: number, o?: { rail?: boolean; trestles?: number[] }) {
  const L = z1 - z0, zc = (z0 + z1) / 2, X = w / 2;
  b.box(w, 0.16, L, color, { at: [x, y - 0.16, zc] });
  const T = new Bag();
  for (const s of [1, -1]) T.box(s * (X - 0.35) - 0.17, s * (X - 0.35) + 0.17, y - 0.56, y - 0.16, z0, z1, true);
  for (const z of o?.trestles ?? [z0 + L * 0.33, z0 + L * 0.67]) {
    T.box(-X - 0.2, X + 0.2, y - 0.9, y - 0.56, z - 0.17, z + 0.17, true);
    const g = foot;
    for (const s of [1, -1]) {
      const a = s * (X - 0.1), c = s * (X + 0.55);
      const v = (xx: number, yy: number, dz: number): V => [xx, yy, z + dz];
      for (const e of [0.16, -0.16]) T.quad(v(a - 0.16, y - 0.9, e), v(a + 0.16, y - 0.9, e), v(c + 0.16, g, e), v(c - 0.16, g, e));
      for (const e of [0.16, -0.16]) T.quad(v(a + e, y - 0.9, 0.16), v(a + e, y - 0.9, -0.16), v(c + e, g, -0.16), v(c + e, g, 0.16));
    }
    const ym = (y + g) / 2 - 0.3;
    T.box(-X - 0.3, X + 0.3, ym, ym + 0.24, z - 0.1, z + 0.1, true);
  }
  T.add(b, tint(color, -0.06), { at: [x, 0, 0] });
  if (o?.rail !== false) {
    const R = new Bag();
    const n = Math.max(2, Math.round(L / 2.6));
    for (const s of [1, -1]) {
      for (let i = 0; i <= n; i++) R.box(s * (X - 0.12) - 0.06, s * (X - 0.12) + 0.06, y, y + 0.92, z0 + (i * L) / n - 0.06, z0 + (i * L) / n + 0.06);
      for (const yy of [0.84, 0.42]) R.box(s * (X - 0.12) - 0.05, s * (X - 0.12) + 0.05, y + yy, y + yy + 0.09, z0 - 0.15, z1 + 0.15, true);
    }
    R.add(b, tint(color, 0.04), { at: [x, 0, 0] });
  }
  b.deck(w, L, y, { at: [x, 0, zc] });
}

// ------------------------------------------------------------------ tiled roofs, light enough for a whole castle

export interface TileLook {
  color: number;
  ridgeColor: number;
  /** Underside of the eaves: white plaster on a castle, boards on a palace. */
  soffit?: number;
  /** Rows of round cover tiles, this far apart. */
  ribs?: number;
}

/** Lift of an eave towards its corners: 0 in the middle, 1 at the corner. */
const lift = (s: number) => Math.pow(Math.abs(s), 3);
const COLS_FINE = [-1, -0.72, 0, 0.72, 1], COLS_PLAIN = [-1, -0.72, 0.72, 1];
/** Columns along an eave: a middle one only where the lift is large enough to see. */
const columns = (up: number) => (up > 0.12 ? COLS_FINE : COLS_PLAIN);

/** The faces of a rectangle: the way each looks, and whether its length runs along X. */
const FACES = [[0, 1], [1, 0], [0, -1], [-1, 0]] as const;

function ribOn(K: Bag, p: V, q: V, tx: number, tz: number) {
  const w = 0.085, h = 0.1;
  const o = (v: V, s: number, y: number): V => [v[0] + tx * s * w, v[1] + y, v[2] + tz * s * w];
  for (const s of [1, -1]) K.quad(o(p, s, 0), o(q, s, 0), o(q, 0, h), o(p, 0, h));
}

function hipRidge(K: Bag, p: V, q: V, w = 0.17, h = 0.22) {
  const dx = q[0] - p[0], dz = q[2] - p[2], l = Math.hypot(dx, dz) || 1;
  const nx = (-dz / l) * w, nz = (dx / l) * w;
  for (const s of [1, -1]) K.quad([p[0] + nx * s, p[1] - 0.05, p[2] + nz * s], [q[0] + nx * s, q[1] - 0.05, q[2] + nz * s], [q[0], q[1] + h, q[2]], [p[0], p[1] + h, p[2]]);
  // an end tile stands up at the foot
  K.tri([p[0] + nx * 1.5, p[1] - 0.08, p[2] + nz * 1.5], [p[0] - nx * 1.5, p[1] - 0.08, p[2] - nz * 1.5], [p[0], p[1] + h + 0.2, p[2]]);
}

/** A pent roof round a w × d core: the eave `depth` out at the height of `at`, meeting the core `h` above. */
export function pent(b: Builder, w: number, d: number, depth: number, h: number, at: Vec3, k: TileLook, up = 0.14) {
  const R = new Bag(), S = new Bag(), K = new Bag(), t = 0.2, COLS = columns(up);
  for (const [nx, nz] of FACES) {
    const hw = (nz ? w : d) / 2, dist = (nz ? d : w) / 2;
    const tx = nz, tz = -nx;
    const p = (along: number, out: number, y: number): V => [nx * (dist + out) + tx * along, y, nz * (dist + out) + tz * along];
    for (let i = 0; i + 1 < COLS.length; i++) {
      const [a, c] = [COLS[i], COLS[i + 1]];
      const e = (s: number, y: number) => p(s * (hw + depth), depth, y + up * lift(s));
      R.quad(e(a, t), e(c, t), p(c * hw, 0, h + t), p(a * hw, 0, h + t));
      R.quad(e(a, 0), e(c, 0), e(c, t), e(a, t));
    }
    if (k.soffit !== undefined) S.quad(p(-hw - depth, depth, up), p(hw + depth, depth, up), p(hw, 0, h * 0.7), p(-hw, 0, h * 0.7));
    if (k.soffit !== undefined) S.tri(p(-hw - depth, depth, up), p(hw + depth, depth, up), p(0, depth, -0.02));
    hipRidge(K, p(hw + depth, depth, t + up), p(hw, 0, h + t));
    if (k.ribs) {
      const L = 2 * (hw + depth), n = Math.round(L / k.ribs);
      for (let i = 0; i < n; i++) {
        const x = ((i + 0.5) / n - 0.5) * L;
        const v = Math.min(1, (hw + depth - Math.abs(x)) / depth);
        if (v < 0.12) continue;
        ribOn(K, p(x, depth, t + up * lift(x / (hw + depth))), p(x, depth * (1 - v), t + h * v), tx, tz);
      }
    }
  }
  R.add(b, k.color, { at });
  S.add(b, k.soffit ?? k.color, { at });
  K.add(b, k.ridgeColor, { at });
}

/** A fish standing on its head with its tail in the air, for the ends of a keep's ridge (x outward, y up, in metres). */
const SHACHI: Pt[] = [[-0.5, 0], [0.24, 0], [0.32, 0.6], [0.2, 1.15], [0.5, 1.7], [0.05, 1.5], [-0.16, 1.85], [-0.08, 1.1], [-0.02, 0.7], [-0.42, 0.5]];

/**
 * A hip-and-gable roof (irimoya) in tile over wall lines w × d, rising h from `at`: slopes in two
 * pitches, eaves that lie flatter and lift a little at the corners, bargeboards, ridges down the
 * verges and hips. 130 to 250 triangles where the kit's fuller `curvedRoof` takes 430 and more.
 */
export function irimoya(b: Builder, w: number, d: number, h: number, at: Vec3, k: TileLook, o?: { ridge?: 'x' | 'z'; overhang?: number; drop?: number; gableAt?: number; verge?: number; up?: number; wall?: number; barge?: number; ridgeH?: number; shachi?: number }) {
  const alongZ = o?.ridge === 'z';
  const a = (alongZ ? d : w) / 2, c = (alongZ ? w : d) / 2;
  const ov = o?.overhang ?? 1, drop = o?.drop ?? ov * 0.32, ug = o?.gableAt ?? 0.26, up = o?.up ?? 0.1, t = 0.2, COLS = columns(up);
  const xg = a - ug * c, xv = xg + (o?.verge ?? 0.5), uh = Math.max(0.02, (a - xv) / c);
  const Y = (u: number) => (u < 0 ? (drop * u * c) / ov : h * (0.78 * u + 0.22 * u * u));
  const R = new Bag(), S = new Bag(), K = new Bag(), B = new Bag(), W = new Bag();
  const f = (x: number, y: number, z: number): V => (alongZ ? [z, y, -x] : [x, y, z]);
  const e = -ov / c;
  for (const s of [1, -1]) {
    // the long slope: from the eave to where the verge starts, then up to the ridge
    for (let i = 0; i + 1 < COLS.length; i++) {
      const [p, q] = [COLS[i], COLS[i + 1]];
      const E = (v: number, y: number) => f(v * (a + ov), Y(e) + y + up * lift(v), s * (c + ov));
      const M = (v: number) => f(v * a, t, s * c);
      const T = (v: number) => f(v * xv, Y(uh) + t, s * c * (1 - uh));
      R.quad(E(p, t), E(q, t), M(q), M(p));
      R.quad(E(p, 0), E(q, 0), E(q, t), E(p, t));
      if (i === 0 || i === COLS.length - 2) R.quad(M(p), M(q), T(q), T(p));
    }
    R.quad(f(COLS[1] * a, t, s * c), f(-COLS[1] * a, t, s * c), f(-COLS[1] * xv, Y(uh) + t, s * c * (1 - uh)), f(COLS[1] * xv, Y(uh) + t, s * c * (1 - uh)));
    const us = [uh, 0.56, 1];
    for (let i = 0; i < 2; i++) {
      const [u, v] = [us[i], us[i + 1]];
      const p = (x: number, uu: number, y: number) => f(x, Y(uu) + y, s * c * (1 - uu));
      R.quad(p(-xv, u, t), p(xv, u, t), p(xv, v, t), p(-xv, v, t));
      for (const m of [1, -1]) {
        R.quad(p(m * xv, u, 0), p(m * xv, v, 0), p(m * xv, v, t), p(m * xv, u, t));
        const xb = m * (xv - 0.08);
        B.quad(p(xb, u, -0.3), p(xb, v, -0.3), p(xb, v, 0), p(xb, u, 0));
        B.quad(p(xb, u, 0), p(xb, v, 0), p(m * xg, v, 0), p(m * xg, u, 0));
      }
    }
    for (const m of [1, -1]) {
      const vx = m * (xv - 0.16);
      hipRidge(K, f(vx, Y(uh) + t, s * c * (1 - uh)), f(vx, h + t, 0), 0.15, 0.2);
      hipRidge(K, f(m * (a + ov), Y(e) + t + up, s * (c + ov)), f(m * (a - uh * c), Y(uh) + t, s * c * (1 - uh)));
    }
    // the hipped end
    const m = s;
    for (let i = 0; i + 1 < COLS.length; i++) {
      const [p, q] = [COLS[i], COLS[i + 1]];
      const E = (v: number, y: number) => f(m * (a + ov), Y(e) + y + up * lift(v), v * (c + ov));
      const M = (v: number) => f(m * a, t, v * c);
      R.quad(E(p, t), E(q, t), M(q), M(p));
      R.quad(E(p, 0), E(q, 0), E(q, t), E(p, t));
    }
    R.quad(f(m * a, t, -c), f(m * a, t, c), f(m * xg, Y(ug) + t, c * (1 - ug)), f(m * xg, Y(ug) + t, -c * (1 - ug)));
    W.flat([[-c * (1 - ug), Y(ug)], [c * (1 - ug), Y(ug)], [c * 0.44, Y(0.56)], [0, h], [-c * 0.44, Y(0.56)]], (u, v) => f(m * xg, v, u));
    // the pendant
    B.flat([[0, h - 0.2], [0.3, h - 0.42], [0.2, h - 0.72], [0, h - 0.86], [-0.2, h - 0.72], [-0.3, h - 0.42]], (u, v) => f(m * (xv - 0.05), v, u));
    if (k.soffit !== undefined) {
      const lo = Y(e) + 0.01;
      S.quad(f(-a - ov, lo, s * (c + ov)), f(a + ov, lo, s * (c + ov)), f(a, -0.02, s * c), f(-a, -0.02, s * c));
      S.quad(f(m * (a + ov), lo, -c - ov), f(m * (a + ov), lo, c + ov), f(m * a, -0.02, c), f(m * a, -0.02, -c));
    }
  }
  if (k.ribs) {
    const row = (half: number) => {
      const n = Math.round((2 * half) / k.ribs!);
      return Array.from({ length: n }, (_, i) => ((i + 0.5) / n - 0.5) * 2 * half);
    };
    const tx = alongZ ? 0 : 1, tz = alongZ ? 1 : 0;
    for (const s of [1, -1]) {
      for (const x of row(a + ov)) {
        const on = (u: number) => f(x, Y(u) + t + (u < 0 ? up * lift(x / (a + ov)) : 0), s * c * (1 - u));
        const top = Math.abs(x) < xv - 0.3 ? 1 : Math.min(uh, (a - Math.abs(x)) / c);
        if (top <= 0.02) {
          if (top > e * 0.8) ribOn(K, on(e), on(Math.min(0, top)), tx, tz);
          continue;
        }
        ribOn(K, on(e), on(0), tx, tz);
        if (top > 0.6) {
          ribOn(K, on(0), on(0.56), tx, tz);
          ribOn(K, on(0.56), on(1), tx, tz);
        } else ribOn(K, on(0), on(top), tx, tz);
      }
      for (const z of row(c + ov)) {
        const on = (u: number) => f(s * (a - u * c), Y(u) + t + (u < 0 ? up * lift(z / (c + ov)) : 0), z);
        const top = Math.min(ug, (c - Math.abs(z)) / c);
        if (top <= e * 0.8) continue;
        ribOn(K, on(e), on(Math.min(0, top)), tz, tx);
        if (top > 0.02) ribOn(K, on(0), on(top), tz, tx);
      }
    }
  }
  // the main ridge, of stacked tiles under a round cap, with an end tile
  const rh = o?.ridgeH ?? 0.36, y0 = h + t - 0.12, y1 = h + t + rh;
  for (const s of [1, -1]) {
    K.quad(f(-xv, y0, s * 0.2), f(xv, y0, s * 0.2), f(xv, y1, s * 0.15), f(-xv, y1, s * 0.15));
    K.quad(f(-xv, y1, s * 0.15), f(xv, y1, s * 0.15), f(xv, y1 + 0.1, 0), f(-xv, y1 + 0.1, 0));
    K.flat([[-0.34, y0 - 0.12], [0.34, y0 - 0.12], [0.26, y1], [0, y1 + 0.3], [-0.26, y1]], (u, v) => f(s * (xv + 0.04), v, u));
  }
  if (o?.shachi !== undefined) {
    const F = new Bag();
    for (const s of [1, -1]) {
      const p = (u: number, v: number, z: number) => f(s * (xv - 0.25 + u), y1 + v, z * (1 - v * 0.35));
      for (const z of [0.15, -0.15]) F.flat(SHACHI, (u, v) => p(u, v, z));
      SHACHI.forEach((q, i) => {
        const r = SHACHI[(i + 1) % SHACHI.length];
        F.quad(p(q[0], q[1], 0.15), p(r[0], r[1], 0.15), p(r[0], r[1], -0.15), p(q[0], q[1], -0.15));
      });
    }
    F.add(b, o.shachi, { at });
  }
  R.add(b, k.color, { at });
  S.add(b, k.soffit ?? k.color, { at });
  K.add(b, k.ridgeColor, { at });
  B.add(b, o?.barge ?? P.shikkui, { at });
  W.add(b, o?.wall ?? P.shikkui, { at });
}

/** A small roofed gate in a wall: two posts, a lintel, leaves standing open and a tiled roof. */
export function gatelet(b: Builder, w: number, h: number, at: Vec3, timber: number, tile: number, ridge: number) {
  b.group({ at }, () => {
    const T = new Bag();
    for (const s of [1, -1]) {
      T.box(s * (w / 2) - 0.16, s * (w / 2) + 0.16, 0, h, -0.16, 0.16);
      T.box(s * (w / 2 - 0.2) - 0.05, s * (w / 2 - 0.2) + 0.05, 0.05, h - 0.2, -1.5, -0.1);
    }
    T.box(-w / 2 - 0.4, w / 2 + 0.4, h, h + 0.28, -0.2, 0.2, true);
    T.add(b, timber, { jitter: false });
    kirizuma(b, w + 0.2, 1.4, 0.7, tile, { at: [0, h + 0.26, 0], overhang: 0.5, verge: 0.5, ridgeColor: ridge, soffit: timber, barge: timber, wall: timber, thick: 0.13 });
  });
}

/** A stone lantern in few pieces. */
export function lantern(b: Builder, at: Vec3) {
  return b.lasting(() => {
    const T = new Bag(), L = new Bag();
    T.box(-0.32, 0.32, 0, 0.18, -0.32, 0.32);
    T.box(-0.11, 0.11, 0.18, 1.0, -0.11, 0.11);
    T.box(-0.27, 0.27, 1.0, 1.16, -0.27, 0.27, true);
    L.box(-0.17, 0.17, 1.16, 1.5, -0.17, 0.17);
    for (const [a, c] of [[[-0.42, -0.42], [0.42, -0.42]], [[0.42, -0.42], [0.42, 0.42]], [[0.42, 0.42], [-0.42, 0.42]], [[-0.42, 0.42], [-0.42, -0.42]]]) T.tri([a[0], 1.48, a[1]], [c[0], 1.48, c[1]], [0, 1.9, 0]);
    T.add(b, P.ishigaki, { at, jitter: false });
    L.add(b, P.windowLit, { at, jitter: false });
    b.light(at, 2.4);
  });
}

/** Gilded end tiles: a row of small discs along the eaves of a roof over a w × d core, `out` from it at the height `y` of the eave's middle. */
export function giltTiles(b: Builder, w: number, d: number, out: number, y: number, up: number, at: Vec3, step = 0.75) {
  const G = new Bag();
  for (const [nx, nz] of FACES) {
    const hw = (nz ? w : d) / 2 + out, dist = (nz ? d : w) / 2 + out + 0.03;
    const n = Math.round((2 * hw) / step);
    for (let i = 0; i <= n; i++) {
      const s = (i / n) * 2 - 1, x = s * (hw - 0.12), yy = y + up * lift(s), r = 0.13;
      const p = (u: number, v: number): V => [nx * dist + nz * (x + u), yy + v, nz * dist - nx * (x + u)];
      G.quad(p(-r, 0), p(0, -r), p(r, 0), p(0, r));
    }
  }
  G.add(b, P.gold, { at, jitter: false });
}
