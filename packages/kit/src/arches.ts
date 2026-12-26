import { tint } from './palette';
import type { Builder, Opts } from './builder';
import { TAU, Tris, colorOf, put, q, tbox, tflat, type Frame, type V, type V2 } from './tris';

/**
 * Arch curves and the dressing round them, shared by the arches and portals of `indian.ts` and the
 * openings of `egyptian.ts` and `minarets.ts`. Internal to the kit, except for the two types.
 */

export type IndianArch = 'corbel' | 'pointed' | 'four-centred' | 'ogee' | 'cusped' | 'round' | 'segmental' | 'flat' | 'keel' | 'stilted' | 'trefoil';

/** Options shared by `archway`, `arcade` and `pishtaq`. */
export interface ArchStyle {
  /**
   * 'four-centred' (Mughal, the default), 'pointed' (two-centred, Sultanate), 'ogee' (with a small
   * upturned tip: Sultanate and Lodi), 'cusped' (Shah Jahan and after), 'corbel' (stepped courses),
   * 'round' and 'segmental' (colonial) or 'flat' (a lintel). For Egypt: 'keel' (Fatimid: straight sides
   * rising to a point), 'stilted' (a half-circle on short upright sides) and 'trefoil' (three lobes: Mamluk portals).
   */
  shape?: IndianArch;
  /** Height of the curved part (default a fraction of the opening's width that suits the shape). */
  rise?: number;
  /** 'cusped': number of foils, an odd number (default 5, 7 or 9 by width). 'corbel': steps each side (default 4). */
  cusps?: number;
}

/** An arch's curve, as points from the left springer (−a, 0) over the tip (0, rise) to the right one (a, 0). */
export function archCurve(shape: IndianArch, a: number, rise: number, n: number, cusps?: number): V2[] {
  const both = (right: V2[]): V2[] => {
    // `right` runs from (a, 0) up to (0, rise)
    const left = right.map(([x, y]) => [-x, y] as V2);
    return [...left, ...right.slice(0, -1).reverse()];
  };
  if (shape === 'flat' || rise <= 0) return [[-a, 0], [a, 0]];
  if (shape === 'round') return both(Array.from({ length: n + 1 }, (_, i) => [a * Math.cos((i / n) * (Math.PI / 2)), rise * Math.sin((i / n) * (Math.PI / 2))] as V2));
  if (shape === 'segmental') {
    const R = (a * a + rise * rise) / (2 * rise), phi = Math.asin(Math.min(1, a / R));
    return both(Array.from({ length: n + 1 }, (_, i) => [R * Math.sin(phi * (1 - i / n)), R * Math.cos(phi * (1 - i / n)) - (R - rise)] as V2));
  }
  if (shape === 'pointed') {
    const R = (a * a + rise * rise) / (2 * a), phi = Math.atan2(rise, R - a);
    return both(Array.from({ length: n + 1 }, (_, i) => [(a - R) + R * Math.cos((i / n) * phi), R * Math.sin((i / n) * phi)] as V2));
  }
  if (shape === 'corbel') {
    // stepped courses following a pointed arch, closed by a short lintel
    const k = cusps ?? 4;
    const env = (y: number) => a * Math.pow(Math.max(0, 1 - y / (rise * 1.12)), 0.62);
    const right: V2[] = [[a, 0]];
    for (let i = 1; i <= k; i++) {
      const y = (rise * i) / k, x0 = right[right.length - 1][0];
      right.push([x0, y]);
      if (i < k) right.push([env(y), y]);
    }
    const left = right.map(([x, y]) => [-x, y] as V2);
    return [...left, ...right.reverse()];
  }
  if (shape === 'ogee') {
    // a pointed arch whose last fifth turns up into a tip
    const r1 = a * 0.62, th = 0.98;
    const px = a - r1 + r1 * Math.cos(th), py = Math.min(rise * 0.72, r1 * Math.sin(th) * (rise / a) * 0.84);
    const m = Math.max(3, Math.ceil(n * 0.55));
    const right: V2[] = [];
    for (let i = 0; i <= m; i++) right.push([a - r1 + r1 * Math.cos((i / m) * th), (Math.sin((i / m) * th) / Math.sin(th)) * py]);
    const k = Math.max(3, n - m + 1);
    // carry the curve on at the slope the haunch left it, then bend it up
    const slope = (Math.cos(th) / Math.sin(th)) * (py / (r1 * Math.sin(th)));
    const c1: V2 = [px * 0.42, py + px * 0.58 * slope];
    const c2: V2 = [px * 0.1, Math.min(rise * 0.93, c1[1] + (rise - c1[1]) * 0.38)];
    for (let i = 1; i <= k; i++) {
      const t = i / k, s = 1 - t;
      right.push([s * s * s * px + 3 * s * s * t * c1[0] + 3 * s * t * t * c2[0], s * s * s * py + 3 * s * s * t * c1[1] + 3 * s * t * t * c2[1] + t * t * t * rise]);
    }
    return both(right);
  }
  if (shape === 'cusped') return cusped(a, rise, cusps ?? (a < 0.6 ? 5 : a < 1.5 ? 7 : 9), Math.max(3, Math.round(n / 3)));
  if (shape === 'stilted') {
    const s = Math.max(0, rise - a), R = rise - s;
    return both([...(s > 0 ? [[a, 0] as V2] : []), ...Array.from({ length: n + 1 }, (_, i) => [a * Math.cos((i / n) * (Math.PI / 2)), s + R * Math.sin((i / n) * (Math.PI / 2))] as V2)]);
  }
  if (shape === 'trefoil') {
    // a quarter lobe each side, and a half-circle standing on their tips
    const m = Math.max(3, Math.round(n / 2)), k = rise / 2;
    const arc = (cx: number, y: number) => Array.from({ length: m + 1 }, (_, i) => [cx + (a / 2) * Math.cos((i / m) * (Math.PI / 2)), y + k * Math.sin((i / m) * (Math.PI / 2))] as V2);
    return both([...arc(a / 2, 0), ...arc(0, k).slice(1)]);
  }
  // four-centred: a tight arc at the haunch, then an almost straight run to the tip
  const keel = shape === 'keel';
  const r1 = a * (keel ? 0.56 : 0.42);
  const riseAt = (th: number) => r1 * Math.sin(th) + (a - r1 + r1 * Math.cos(th)) / Math.tan(th);
  let lo = 0.35, hi = 1.5;
  for (let i = 0; i < 30; i++) {
    const m = (lo + hi) / 2;
    if (riseAt(m) > rise) lo = m;
    else hi = m;
  }
  const th = (lo + hi) / 2;
  const m = Math.max(3, Math.round(n * 0.6)), k = Math.max(2, n - m);
  const right: V2[] = [];
  for (let i = 0; i <= m; i++) right.push([a - r1 + r1 * Math.cos((i / m) * th), r1 * Math.sin((i / m) * th)]);
  const [px, py] = right[m];
  for (let i = 1; i <= k; i++) {
    const t = i / k, bulge = keel ? 0 : Math.sin(t * Math.PI) * a * 0.022;
    right.push([px * (1 - t) + bulge * Math.cos(th), py + (rise - py) * t + bulge * Math.sin(th)]);
  }
  return both(right);
}

/** Points spaced evenly by length along a polyline: n + 1 of them, each with the outward normal there. */
export function evenly(line: V2[], ts: number[]): { p: V2; n: V2 }[] {
  const L = [0];
  for (let i = 1; i < line.length; i++) L.push(L[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
  const total = L[L.length - 1];
  return ts.map((t) => {
    const s = t * total;
    let i = 1;
    while (i < line.length - 1 && L[i] < s) i++;
    const f = (s - L[i - 1]) / Math.max(1e-9, L[i] - L[i - 1]);
    const [ax, ay] = line[i - 1], [bx, by] = line[i];
    const l = Math.hypot(bx - ax, by - ay) || 1;
    // the arch runs left to right over the top, so its outside is on the left of the way it goes
    return { p: [ax + (bx - ax) * f, ay + (by - ay) * f] as V2, n: [-(by - ay) / l, (bx - ax) / l] as V2 };
  });
}

/** A multifoil arch: `foils` lobes whose tops touch a four-centred arch, with cusps pointing inward between them. */
export function cusped(a: number, rise: number, foils: number, k: number): V2[] {
  const N = Math.max(3, foils % 2 ? foils : foils + 1);
  const env = archCurve('four-centred', a, rise, 24);
  const len = env.reduce((s, v, i) => (i ? s + Math.hypot(v[0] - env[i - 1][0], v[1] - env[i - 1][1]) : 0), 0);
  // the lobe at the crown is a little wider than the rest
  const wts = Array.from({ length: N }, (_, i) => (i === (N - 1) / 2 ? 1.25 : i === 0 || i === N - 1 ? 0.9 : 1));
  const sum = wts.reduce((s, v) => s + v, 0);
  const cuts = [0];
  for (const v of wts) cuts.push(cuts[cuts.length - 1] + v / sum);
  const depth = (len / N) * 0.3;
  const cusp = evenly(env, cuts).map(({ p, n }, i) => (i === 0 || i === N ? p : ([p[0] - n[0] * depth, p[1] - n[1] * depth] as V2)));
  const out: V2[] = [cusp[0]];
  for (let i = 0; i < N; i++) {
    const [ax, ay] = cusp[i], [bx, by] = cusp[i + 1];
    const c = Math.hypot(bx - ax, by - ay), nx = -(by - ay) / c, ny = (bx - ax) / c;
    if (i === (N - 1) / 2) {
      // the crown: two half-lobes meeting in a point
      const tip: V2 = [0, rise];
      for (const [p0, p1] of [[cusp[i], tip], [tip, cusp[i + 1]]] as [V2, V2][]) {
        const l = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]), mx = -(p1[1] - p0[1]) / l, my = (p1[0] - p0[0]) / l;
        for (let j = 1; j <= k; j++) {
          const t = j / k, s = Math.sin(t * Math.PI) * l * 0.2;
          out.push([p0[0] + (p1[0] - p0[0]) * t + mx * s, p0[1] + (p1[1] - p0[1]) * t + my * s]);
        }
      }
      continue;
    }
    const sag = i === 0 || i === N - 1 ? depth * 0.55 : depth * 1.02;
    for (let j = 1; j <= k; j++) {
      const t = j / k, s = Math.pow(Math.sin(t * Math.PI), 0.8) * sag;
      out.push(j === k ? [bx, by] : [ax + (bx - ax) * t + nx * s, ay + (by - ay) * t + ny * s]);
    }
  }
  return out;
}

/** The usual height of the curve of each arch, for an opening of width 1. */
export const RISE: Record<IndianArch, number> = { corbel: 0.52, pointed: 0.62, 'four-centred': 0.45, ogee: 0.6, cusped: 0.5, round: 0.5, segmental: 0.15, flat: 0, keel: 0.6, stilted: 0.66, trefoil: 0.56 };

/** The arch over an opening `w` wide and `h` high to its tip: the height of the springing and the curve. */
export function archOver(w: number, h: number, s: ArchStyle | undefined, dflt: IndianArch = 'four-centred'): { a: number; ys: number; curve: V2[]; rise: number; shape: IndianArch } {
  const shape = s?.shape ?? dflt;
  const rise = Math.min(h * 0.92, s?.rise ?? RISE[shape] * w);
  const n = w < 0.7 ? 5 : w < 1.6 ? 7 : w < 3 ? 9 : 12;
  return { a: w / 2, ys: h - rise, curve: archCurve(shape, w / 2, rise, n, s?.cusps), rise, shape };
}

/** Outline of a plain opening (door leaf, blind arch, dark sheet) from its foot up. */
export function openingOutline(A: ReturnType<typeof archOver>, x: number, y0: number): V2[] {
  const pts: V2[] = [];
  if (A.ys > 1e-3) pts.push([x - A.a, y0], ...A.curve.map(([u, v]) => [x + u, y0 + A.ys + v] as V2), [x + A.a, y0]);
  else pts.push(...A.curve.map(([u, v]) => [x + u, y0 + v] as V2));
  return pts;
}

/** Outline of a wall from y0 to y1, notched from below by arches springing at `ys`, one at each x. */
export function notched(x0: number, x1: number, y0: number, y1: number, A: { ys: number; curve: V2[]; a: number }, xs: number[]): V2[] {
  const pts: V2[] = [[x0, y0]];
  const add = (p: V2) => {
    const l = pts[pts.length - 1];
    if (Math.hypot(l[0] - p[0], l[1] - p[1]) > 1e-4) pts.push(p);
  };
  for (const x of xs) {
    add([x - A.a, y0]);
    for (const [u, v] of A.curve) add([x + u, Math.max(y0, A.ys + v)]);
    add([x + A.a, y0]);
  }
  add([x1, y0]);
  add([x1, y1]);
  add([x0, y1]);
  return pts;
}

export const FLAT = (f: Frame) => (u: number, v: number, w: number) => f(u, v, w);

/** Frame, spandrels, band and bosses of one arch on a wall face at z, facing +Z of the frame `f`. */
export function dressArch(b: Builder, A: ReturnType<typeof archOver>, f: Frame, x: number, y0: number, top: number, side: number, color: number, o: { frame?: boolean | number; spandrel?: number; surround?: number; surround2?: number; boss?: number } & Opts) {
  // `side`: room beside the opening, `top`: height of the frame's top edge
  const fr = colorOf(o.frame, color);
  const fw = Math.min(side * 0.5, Math.max(0.07, A.a * 0.13));
  const X = A.a + side;
  const inX = fr !== undefined ? X - fw : X, inTop = fr !== undefined ? top - fw : top;
  if (o.spandrel !== undefined) {
    const S = new Tris();
    tflat(S, FLAT(f), notched(x - inX, x + inX, y0 + A.ys, inTop, { ...A, ys: y0 + A.ys }, [x]), 0.022);
    put(b, S, o.spandrel, o);
  }
  if (fr !== undefined) {
    const F = new Tris();
    for (const s of [1, -1]) tbox(F, f, x + (s > 0 ? X - fw : -X), x + (s > 0 ? X : -X + fw), y0, top, 0, 0.055, false, false);
    tbox(F, f, x - X + fw, x + X - fw, top - fw, top, 0, 0.055, false, true);
    put(b, F, fr === color ? tint(color, 0.02) : fr, o);
  }
  if (o.surround !== undefined && A.shape !== 'flat') {
    // from the arch's edge out to a smooth curve a little larger
    const bw = Math.max(0.05, A.a * 0.14);
    const smooth = A.shape === 'cusped' || A.shape === 'corbel' ? 'four-centred' : A.shape;
    const outer = archCurve(smooth, A.a + bw, A.rise + bw * 1.25, 24);
    const n = A.curve.length;
    const ts = Array.from({ length: n }, (_, i) => i / (n - 1));
    const O = evenly(outer, ts).map((e) => e.p);
    const I = A.shape === 'cusped' || A.shape === 'corbel' ? A.curve : evenly(A.curve, ts).map((e) => e.p);
    const B1 = new Tris(), B2 = new Tris();
    const p = (v: V2, z: number): V => f(x + v[0], y0 + A.ys + v[1], z);
    for (let i = 0; i + 1 < n; i++) {
      const B = o.surround2 !== undefined && i % 2 ? B2 : B1;
      B.quad(p(I[i], 0.045), p(I[i + 1], 0.045), p(O[i + 1], 0.045), p(O[i], 0.045));
      B.quad(p(O[i], 0.045), p(O[i + 1], 0.045), p(O[i + 1], 0), p(O[i], 0));
    }
    put(b, B1, o.surround, o);
    if (o.surround2 !== undefined) put(b, B2, o.surround2, o);
  }
  if (o.boss !== undefined) {
    const B = new Tris();
    const r = Math.min(A.a * 0.13, 0.32);
    const bx = A.a * 0.74, by = y0 + A.ys + A.rise * 0.86;
    for (const s of [1, -1]) {
      const c = (k: number, rr: number, z: number): V => f(x + s * bx + Math.sin(((k + 0.5) / 8) * TAU) * rr, by + Math.cos(((k + 0.5) / 8) * TAU) * rr, z);
      for (let k = 0; k < 8; k++) {
        B.quad(c(k, r, 0.02), c(k + 1, r, 0.02), c(k + 1, r * 0.75, 0.075), c(k, r * 0.75, 0.075));
        B.tri(c(k, r * 0.75, 0.075), c(k + 1, r * 0.75, 0.075), f(x + s * bx, by, 0.09));
      }
    }
    put(b, B, o.boss, o);
  }
}
