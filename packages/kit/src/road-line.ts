import type { V } from './tris';

/**
 * Centre lines for roads and railways: a few points made into straights and arcs with even steps, and the heights
 * along them. Everything in `roadworks.ts` is laid out along these.
 *
 * World axes: +x east, +z south, y up. Along a line the offset to the RIGHT of the way it runs is positive.
 */

/** A point of a centre line as an author gives it: [x, z], or [x, z, y] to fix the height of the road there. */
export type RoadPoint = [x: number, z: number] | [x: number, z: number, y: number];
export type Ground = (x: number, z: number) => number;
export type Range = [from: number, to: number];

/** One point of a laid-out line. */
export interface Station {
  x: number;
  z: number;
  y: number;
  /** The way the line runs here, of length 1. */
  tx: number;
  tz: number;
  /** Metres from the start of the line. */
  s: number;
  /** Cross-fall: how much higher the surface is for each metre to the right. */
  roll: number;
}

export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (t: number) => {
  const k = clamp(t, 0, 1);
  return k * k * (3 - 2 * k);
};

/** Where a point lies beside a line. */
export interface Beside {
  s: number;
  /** Metres to the right of the line (negative: left). */
  off: number;
  /** How far past one of the ends of the line the point is (0 beside it). */
  past: number;
}

const CHUNK = 8;

export class Line {
  /** Boxes round every few segments, so that `beside` looks only at those near by. */
  private boxes: [number, number, number, number, number, number][] | null = null;

  constructor(
    public p: Station[],
    /** A ring: its last point lies on its first. */
    readonly closed = false,
  ) {}

  get length(): number {
    return this.p[this.p.length - 1].s;
  }

  private find(s: number): number {
    const p = this.p;
    let lo = 0;
    let hi = p.length - 2;
    while (lo < hi) {
      const m = (lo + hi + 1) >> 1;
      if (p[m].s <= s) lo = m;
      else hi = m - 1;
    }
    return lo;
  }

  /** The line at a distance from its start. Past an open end it runs straight on. */
  at(s: number): Station {
    const L = this.length;
    if (this.closed) s = ((s % L) + L) % L;
    const i = this.find(s);
    const a = this.p[i];
    const b = this.p[i + 1];
    const t = (s - a.s) / (b.s - a.s || 1);
    const k = clamp(t, 0, 1);
    return {
      x: lerp(a.x, b.x, t), z: lerp(a.z, b.z, t), y: lerp(a.y, b.y, t),
      tx: lerp(a.tx, b.tx, k), tz: lerp(a.tz, b.tz, k), s, roll: lerp(a.roll, b.roll, k),
    };
  }

  /** The point `off` metres to the right of the line at `s`, `up` above the surface there. */
  pt(s: number, off = 0, up = 0): V {
    const c = this.at(s);
    return [c.x - c.tz * off, c.y + c.roll * off + up, c.z + c.tx * off];
  }

  /** The height of the surface at a place beside the line, carried on sideways without end. */
  heightAt(x: number, z: number): number {
    const r = this.beside(x, z);
    const c = this.at(r.s);
    return c.y + c.roll * r.off;
  }

  beside(x: number, z: number): Beside {
    const p = this.p;
    if (!this.boxes) {
      this.boxes = [];
      for (let i = 0; i < p.length - 1; i += CHUNK) {
        const j = Math.min(p.length - 1, i + CHUNK);
        const part = p.slice(i, j + 1);
        this.boxes.push([Math.min(...part.map((q) => q.x)), Math.min(...part.map((q) => q.z)), Math.max(...part.map((q) => q.x)), Math.max(...part.map((q) => q.z)), i, j]);
      }
    }
    let best = Infinity;
    let bi = 0;
    let bt = 0;
    for (const [x0, z0, x1, z1, i0, i1] of this.boxes) {
      const ex = Math.max(x0 - x, 0, x - x1);
      const ez = Math.max(z0 - z, 0, z - z1);
      if (ex * ex + ez * ez >= best) continue;
      for (let i = i0; i < i1; i++) {
        const a = p[i];
        const b = p[i + 1];
        const dx = b.x - a.x;
        const dz = b.z - a.z;
        const t = clamp(((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz || 1), 0, 1);
        const ux = x - a.x - dx * t;
        const uz = z - a.z - dz * t;
        const d = ux * ux + uz * uz;
        if (d < best) {
          best = d;
          bi = i;
          bt = t;
        }
      }
    }
    const a = p[bi];
    const b = p[bi + 1];
    const L = Math.hypot(b.x - a.x, b.z - a.z) || 1;
    const [ux, uz] = [(b.x - a.x) / L, (b.z - a.z) / L];
    const side = (x - a.x) * -uz + (z - a.z) * ux;
    let past = 0;
    if (!this.closed) {
      const along = (x - a.x) * ux + (z - a.z) * uz;
      if (bi === 0 && along < 0) past = -along;
      if (bi === p.length - 2 && along > L) past = along - L;
    }
    const inner = past > 0 ? side : Math.sign(side || 1) * Math.sqrt(best);
    return { s: a.s + bt * (b.s - a.s), off: inner, past };
  }

  /** Put points at these distances, so that a width or a surface can change there. */
  insert(at: Iterable<number>): void {
    for (const s of at) {
      if (s <= 0 || s >= this.length) continue;
      const i = this.find(s);
      if (Math.abs(this.p[i].s - s) < 0.02 || Math.abs(this.p[i + 1].s - s) < 0.02) continue;
      this.p.splice(i + 1, 0, this.at(s));
    }
    this.boxes = null;
  }

  /** The stations from s0 to s1, with the two ends. */
  slice(s0: number, s1: number): Station[] {
    const out = [this.at(s0)];
    for (const q of this.p) if (q.s > s0 + 0.02 && q.s < s1 - 0.02) out.push(q);
    const e = this.at(s1 >= this.length ? this.length - 1e-6 : s1);
    e.s = s1;
    out.push(e);
    return out;
  }

  /** The line from s0 to s1 as a line of its own. */
  part(s0: number, s1: number): Line {
    return new Line(this.slice(Math.max(0, s0), Math.min(this.length, s1)).map((q) => ({ ...q, s: q.s - Math.max(0, s0) })));
  }

  /** A line beside this one, `off` metres to its right, at the same heights. */
  beside2(off: number, s0 = 0, s1 = this.length): Line {
    return lineOf(this.slice(s0, s1).map((c) => [c.x - c.tz * off, c.z + c.tx * off, c.y + c.roll * off]));
  }

  /** Radius of the curve at `s` (Infinity on a straight), positive where the line turns right. */
  radius(s: number): number {
    const d = 6;
    const a = this.at(clamp(s - d, 0, this.length));
    const b = this.at(clamp(s + d, 0, this.length));
    const turn = Math.atan2(a.tx * b.tz - a.tz * b.tx, a.tx * b.tx + a.tz * b.tz);
    return Math.abs(turn) < 1e-4 ? Infinity : (b.s - a.s) / turn;
  }

  grade(s: number, d = 4): number {
    const a = clamp(s - d, 0, this.length);
    const b = clamp(s + d, 0, this.length);
    return (this.at(b).y - this.at(a).y) / (b - a || 1);
  }

  /** Where this line crosses another, as a distance along each. */
  cross(o: Line): { s: number; t: number } | null {
    for (let i = 0; i + 1 < this.p.length; i++) {
      const a = this.p[i];
      const b = this.p[i + 1];
      for (let j = 0; j + 1 < o.p.length; j++) {
        const c = o.p[j];
        const d = o.p[j + 1];
        const den = (b.x - a.x) * (d.z - c.z) - (b.z - a.z) * (d.x - c.x);
        if (Math.abs(den) < 1e-9) continue;
        const u = ((c.x - a.x) * (d.z - c.z) - (c.z - a.z) * (d.x - c.x)) / den;
        const v = ((c.x - a.x) * (b.z - a.z) - (c.z - a.z) * (b.x - a.x)) / den;
        if (u >= 0 && u <= 1 && v >= 0 && v <= 1) return { s: lerp(a.s, b.s, u), t: lerp(c.s, d.s, v) };
      }
    }
    return null;
  }
}

/** A line straight from point to point, with the way it runs worked out at each. */
export function lineOf(pts: RoadPoint[], closed = false): Line {
  const q = pts.filter((p, i) => i === 0 || Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) > 0.05);
  const n = q.length;
  let s = 0;
  const out = q.map((p, i): Station => {
    if (i) s += Math.hypot(p[0] - q[i - 1][0], p[1] - q[i - 1][1]);
    // the mean of the directions of the two segments that meet here
    const dir = (a: RoadPoint, b: RoadPoint): [number, number] => {
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    };
    const before = i ? dir(q[i - 1], p) : closed ? dir(q[n - 2], p) : null;
    const after = i < n - 1 ? dir(p, q[i + 1]) : closed ? dir(p, q[1]) : null;
    const u = before ?? after!;
    const v = after ?? before!;
    const l = Math.hypot(u[0] + v[0], u[1] + v[1]) || 1;
    return { x: p[0], z: p[1], y: p[2] ?? 0, tx: (u[0] + v[0]) / l, tz: (u[1] + v[1]) / l, s, roll: 0 };
  });
  return new Line(out, closed);
}

/** How long a step may be on a curve of radius r for it to look round: it strays 3.5 cm from the arc. */
const arcStep = (r: number) => clamp(Math.sqrt(8 * 0.035 * r), 1.2, 16);
const STRAIGHT = 24;

export interface AlignOpts {
  /** Radius of the curve at each corner, or one for all. Cut down where there is no room for it. Default 300 m. */
  radius?: number | number[];
}

/**
 * A smooth centre line through a few points: straights joined by arcs. Steps are short on curves and never longer than
 * 24 m, so that a road can follow the ground. Heights of points given as [x, z, y] are not used here (see `profile`).
 */
export function align(pts: RoadPoint[], o: AlignOpts = {}): Line {
  const out: RoadPoint[] = [[pts[0][0], pts[0][1]]];
  const go = (x: number, z: number) => {
    const [a, b] = out[out.length - 1];
    const d = Math.hypot(x - a, z - b);
    const n = Math.max(1, Math.ceil(d / STRAIGHT));
    for (let i = 1; i <= n; i++) out.push([lerp(a, x, i / n), lerp(b, z, i / n)]);
  };
  for (let i = 1; i + 1 < pts.length; i++) {
    const [p, c, q] = [pts[i - 1], pts[i], pts[i + 1]];
    const [l0, l1] = [Math.hypot(c[0] - p[0], c[1] - p[1]), Math.hypot(q[0] - c[0], q[1] - c[1])];
    const [u, v] = [[(c[0] - p[0]) / l0, (c[1] - p[1]) / l0], [(q[0] - c[0]) / l1, (q[1] - c[1]) / l1]];
    const turn = Math.atan2(u[0] * v[1] - u[1] * v[0], u[0] * v[0] + u[1] * v[1]);
    if (Math.abs(turn) < 0.002) {
      go(c[0], c[1]);
      continue;
    }
    const want = Array.isArray(o.radius) ? (o.radius[i - 1] ?? 300) : (o.radius ?? 300);
    const k = Math.tan(Math.abs(turn) / 2);
    // (each corner may use up to half of the shorter straight beside it, or all of it at the line's ends)
    const room = Math.min(i === 1 ? l0 * 0.98 : l0 * 0.495, i + 2 === pts.length ? l1 * 0.98 : l1 * 0.495);
    const r = Math.min(want, room / k);
    const t = r * k;
    const a: [number, number] = [c[0] - u[0] * t, c[1] - u[1] * t];
    go(a[0], a[1]);
    const side = Math.sign(turn);
    const [ox, oz] = [a[0] - u[1] * r * side, a[1] + u[0] * r * side];
    const n = Math.max(2, Math.ceil((Math.abs(turn) * r) / arcStep(r)));
    for (let j = 1; j <= n; j++) {
      const w = (turn * j) / n;
      const [dx, dz] = [a[0] - ox, a[1] - oz];
      out.push([ox + dx * Math.cos(w) - dz * Math.sin(w), oz + dx * Math.sin(w) + dz * Math.cos(w)]);
    }
  }
  go(pts[pts.length - 1][0], pts[pts.length - 1][1]);
  return lineOf(out);
}

/** A circle as a line: it runs so that its middle is on the left, which is how traffic that keeps right goes round. */
export function ringLine(x: number, z: number, r: number, y = 0): Line {
  const n = Math.max(24, Math.ceil((2 * Math.PI * r) / arcStep(r) / 4) * 4);
  return lineOf(Array.from({ length: n + 1 }, (_, i): RoadPoint => {
    const a = -(i / n) * 2 * Math.PI;
    return [x + Math.cos(a) * r, z + Math.sin(a) * r, y];
  }), true);
}

// ------------------------------------------------------------------ paths made of turns

/** A piece of a path: a turn in degrees (right is positive) of radius r, eased in and out, or a straight. */
export type Move = { turn: number; r: number; ease?: number } | { run: number };

/** The points a path of turns goes through from a place and a heading, with the heading it ends on. */
export function travel(x: number, z: number, heading: number, moves: Move[]): { pts: [number, number][]; x: number; z: number; heading: number } {
  const pts: [number, number][] = [[x, z]];
  let h = heading;
  const step = (d: number, dh: number) => {
    h += dh / 2;
    x += Math.cos(h) * d;
    z += Math.sin(h) * d;
    h += dh / 2;
    pts.push([x, z]);
  };
  for (const m of moves) {
    if ('run' in m) {
      const n = Math.max(1, Math.ceil(m.run / STRAIGHT));
      if (m.run > 0.05) for (let i = 0; i < n; i++) step(m.run / n, 0);
      continue;
    }
    // the curve tightens over `ease` metres from a straight to its radius, and opens again at its end
    const all = (Math.abs(m.turn) * Math.PI) / 180;
    const e = Math.min(m.ease ?? 0, all * m.r * 0.9);
    const L = all * m.r + e;
    const ds = arcStep(m.r);
    const n = Math.max(2, Math.ceil(L / ds));
    const bend = (s: number) => Math.min(1, e > 0 ? Math.min(s / e, (L - s) / e) : 1) / m.r;
    // (its turn is made exact whatever the steps come to)
    let sum = 0;
    const w = Array.from({ length: n }, (_, i) => {
      const k = bend(((i + 0.5) * L) / n);
      sum += k;
      return k;
    });
    for (const k of w) step(L / n, (Math.sign(m.turn) * all * k) / sum);
  }
  return { pts, x, z, heading: h };
}

// ------------------------------------------------------------------ heights

export interface Hold {
  s: number;
  /** Half the length over which the height is held. */
  half: number;
  y: number;
}

/**
 * Heights along a line for a road that follows the ground. `low` is the least height at each distance (the ground and
 * what is laid on it); `up` are places where the road must be at least so high (bridges), `down` where it must be no
 * higher (it goes under). It climbs to them at `grade` and eases over `ease` metres at the foot and the top. Returns
 * the height at any distance; it is never under `low` except on the way to a `down`.
 */
export function profile(length: number, low: (s: number) => number, o: { up?: Hold[]; down?: Hold[]; grade: number; ease: number; ends?: [number | undefined, number | undefined] }): (s: number) => number {
  const ds = Math.min(4, Math.max(1, length / 40));
  const n = Math.max(2, Math.ceil(length / ds));
  const d = length / n;
  const S = Array.from({ length: n + 1 }, (_, i) => i * d);
  const w = Math.max(1, Math.round(o.ease / 2 / d));
  const near = (a: number[], i: number, pick: (...v: number[]) => number, k: number) => {
    let v = a[i];
    for (let j = Math.max(0, i - k); j <= Math.min(n, i + k); j++) v = pick(v, a[j]);
    return v;
  };
  const box = (a: number[], k: number) => a.map((_, i) => {
    // (near an end the window narrows, so that the end keeps its height)
    const r = Math.min(k, i, n - i);
    let t = 0;
    for (let j = i - r; j <= i + r; j++) t += a[j];
    return t / (2 * r + 1);
  });
  const half = Math.max(1, Math.floor(w / 2));
  const ease = (a: number[], pick: (...v: number[]) => number) => box(box(a.map((_, i) => near(a, i, pick, half * 2)), half), half);
  const tent = (h: Hold, s: number) => h.y - o.grade * Math.max(0, Math.abs(s - h.s) - h.half);
  let y = ease(S.map((s) => Math.max(low(s), ...(o.up ?? []).map((h) => tent(h, s)))), Math.max);
  if (o.down?.length) y = ease(y.map((v, i) => Math.min(v, ...o.down!.map((h) => h.y + o.grade * Math.max(0, Math.abs(S[i] - h.s) - h.half)))), Math.min);
  // an end that must meet something takes its height from it, over as long as that needs
  for (const e of [0, 1] as const) {
    const want = o.ends?.[e];
    if (want === undefined) continue;
    const off = want - y[e ? n : 0];
    const run = Math.min(length * 0.9, 18 + Math.abs(off) / (o.grade * 0.6));
    y = y.map((v, i) => v + off * (1 - smooth((e ? length - S[i] : S[i]) / run)));
  }
  return (s) => {
    const t = clamp(s / d, 0, n);
    const i = Math.min(n - 1, Math.floor(t));
    return lerp(y[i], y[i + 1], t - i);
  };
}

/** A climb from one height and grade to another: a straight climb, eased at both ends. */
export const climb = (s0: number, y0: number, g0: number, s1: number, y1: number, g1: number) => {
  const L = Math.max(1, s1 - s0);
  const e = Math.min(45, L * 0.35);
  const g = (y1 - y0 - ((g0 + g1) * e) / 2) / (L - e);
  return (s: number) => {
    const t = clamp(s - s0, 0, L);
    if (t <= e) return y0 + g0 * t + ((g - g0) * t * t) / (2 * e);
    if (t <= L - e) return y0 + ((g0 + g) * e) / 2 + g * (t - e);
    const u = L - t;
    return y1 - g1 * u - ((g - g1) * u * u) / (2 * e);
  };
};
