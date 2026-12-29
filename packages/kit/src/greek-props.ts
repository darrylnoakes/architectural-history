import type { Builder } from './builder';
import { hash2 } from './masonry';
import { P, tint } from './palette';
import { mulberry32 } from './rng';
import { IDENT, TAU, Tris, frame, strut, tbox, tflat, tprism, turn, type Frame, type V, type V2 } from './tris';

/**
 * Ships, jars, kilns and furniture of a town on the Gulf of Corinth. Functions that take the builder, like the
 * Levantine props. A ship's bow points to local +Z. None is walkable or solid by itself.
 */

type At = [number, number, number];
const STILL = { jitter: false as const };
/** Dark things that must not light up at night. */
const DARK = { jitter: false as const, glow: false };
const add = (b: Builder, T: Tris, c: number, o: { jitter?: boolean; glow?: boolean } = STILL) => { if (!T.empty) b.add(T.geometry(), c, o); };

/** A rib of a hull: place along the ship, half-width at the gunwale, height of the gunwale and of the keel. */
type Rib = [z: number, half: number, top: number, keel: number];
/** Skin a hull: lower planks into T, the top strake into S, a deck `sink` below the gunwale into D. `flat` is how full it is below. */
function hull(T: Tris, S: Tris, D: Tris, ribs: Rib[], sink: number, flat = 0.62, band = 0.8) {
  const pt = ([z, w, t, k]: Rib, j: number, s: number): V => { const [x, y] = ([[0, 0], [flat, 0.22], [0.95, 0.58], [1, band], [1, 1]] as V2[])[j]; return [s * w * x, k + (t - k) * y, z]; };
  for (let i = 0; i + 1 < ribs.length; i++) {
    const a = ribs[i], b = ribs[i + 1];
    for (const s of [1, -1]) for (let j = 0; j < 4; j++) (j === 3 ? S : T).quad(pt(a, j, s), pt(b, j, s), pt(b, j + 1, s), pt(a, j + 1, s));
    const d = (r: Rib, s: number): V => [s * r[1] * 0.97, r[2] - Math.min(sink, (r[2] - r[3]) * 0.4), r[0]];
    D.quad(d(a, 1), d(b, 1), d(b, -1), d(a, -1));
  }
}
/** A round spar from p to q, tapering, five-sided. */
function spar(T: Tris, p: V, q: V, r0: number, r1: number) {
  const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(d[0], d[1], d[2]) || 1, [x, y, z] = d.map((v) => v / l), h = Math.hypot(x, z), u: V = h > 1e-4 ? [z / h, 0, -x / h] : [1, 0, 0], w: V = [y * u[2] - z * u[1], z * u[0] - x * u[2], x * u[1] - y * u[0]];
  const c = (v: V, r: number, k: number): V => { const a = (k / 5) * TAU, s = Math.sin(a) * r, e = Math.cos(a) * r; return [v[0] + u[0] * s + w[0] * e, v[1] + u[1] * s + w[1] * e, v[2] + u[2] * s + w[2] * e]; };
  for (let j = 0; j < 5; j++) T.quad(c(p, r0, j), c(p, r0, j + 1), c(q, r1, j + 1), c(q, r1, j));
}
/** A ribbon `w` wide along a line in the plane x = 0: a stem, a sternpost, a ship's tail. */
function post(T: Tris, line: V2[], w: number, t0: number, t1: number) {
  const n = line.length, at = (i: number, e: number, s: number): V => { const a = line[Math.max(0, i - 1)], b = line[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, t = t0 + ((t1 - t0) * i) / (n - 1); return [s * w * 0.5, line[i][1] + ((b[0] - a[0]) / l) * e * t, line[i][0] - ((b[1] - a[1]) / l) * e * t]; };
  for (let i = 0; i + 1 < n; i++) {
    for (const s of [1, -1]) T.quad(at(i, -1, s), at(i + 1, -1, s), at(i + 1, 1, s), at(i, 1, s));
    for (const e of [1, -1]) T.quad(at(i, e, 1), at(i + 1, e, 1), at(i + 1, e, -1), at(i, e, -1));
  }
  T.quad(at(n - 1, -1, 1), at(n - 1, 1, 1), at(n - 1, 1, -1), at(n - 1, -1, -1));
}

/**
 * A trireme 37 m over the ram and 5.5 m over the outriggers, after the reconstruction Olympias (1987). Afloat the water is at y 0 of `at`,
 * and the keel 1.2 m below; `slip` stands the keel on y 0 with the oars ashore, for a ship shed. The mast is down
 * unless `mast`. `oars` is how many are drawn in each of the three levels (default 18; there were 27 to 31). About 1,160 triangles, 950 on a slip.
 */
export function trireme(b: Builder, at: At, rotY = 0, o?: { slip?: boolean; oars?: number; mast?: boolean; len?: number; color?: number; trim?: number }) {
  const slip = o?.slip ?? false, c = o?.color ?? tint(P.oak, -0.08), trim = o?.trim ?? P.frescoRed, k = (o?.len ?? 37) / 37;
  b.group({ at: slip ? [at[0], at[1] + 1.2 * k, at[2]] : at, rotY, scale: k }, () => {
    const T = new Tris(), S = new Tris(), D = new Tris(), R = new Tris(), M = new Tris(), E = new Tris(), O = new Tris(), G = new Tris();
    // the hull is as narrow as it was: 3.7 m at the most
    hull(T, S, D, [[-17, 0.12, 2.6, 1.2], [-15.6, 0.8, 1.9, 0.1], [-13, 1.45, 1.5, -0.8], [-8, 1.8, 1.35, -1.15], [0, 1.85, 1.3, -1.2], [8, 1.75, 1.35, -1.2], [12.5, 1.25, 1.5, -1.1], [15, 0.55, 1.75, -0.85], [16.2, 0.1, 2, -0.6]], 0.25, 0.6, 0.82);
    // the outrigger box down each side, and the light deck over the rowers on its posts
    for (const s of [1, -1]) {
      const X = (a: number, e: number) => [Math.min(s * a, s * e), Math.max(s * a, s * e)] as const, [a, e] = X(1.8, 2.72);
      tbox(S, IDENT, a, e, 1.12, 1.24, -12.4, 12, true, true);
      tbox(S, IDENT, ...X(2.64, 2.72), 1.56, 1.7, -12.4, 12, true, true);
      for (let i = 0; i <= 8; i++) { const z = -12.3 + i * 3.02; tbox(T, IDENT, ...X(2.65, 2.71), 1.24, 1.56, z, z + 0.1, true, false); tbox(T, IDENT, ...X(1.5, 1.6), 1.1, 2.4, z, z + 0.1, true, false); }
      tbox(D, IDENT, ...X(0.45, 1.75), 2.4, 2.47, -12.6, 12.2, true, true);
      // oar holes of the two lower levels, one dark line each
      for (const [x, y] of [[1.83, 0.78], [1.7, 0.28]]) for (let i = 0; i < 9; i++) { const z = -10.6 + i * 2.4; G.quad([s * (x + 0.05), y, z], [s * (x + 0.05), y, z + 0.8], [s * (x + 0.07), y + 0.16, z + 0.8], [s * (x + 0.07), y + 0.16, z]); }
      // a plain disc for the ship's eye
      const f = frame([s * 0.92, 0.95, 14.1], s > 0 ? 1.0 : -1.0), disc = (r: number, z: number, Q: Tris) => tflat(Q, f, Array.from({ length: 8 }, (_, i) => [Math.sin((i / 8) * TAU) * r, Math.cos((i / 8) * TAU) * r] as V2), z);
      disc(0.27, 0.16, E); disc(0.12, 0.18, G);
      // steering oar at the quarter
      strut(O, [s * 1.35, 2.3, -14.4], [s * 1.75, slip ? 0.3 : -0.9, -15.4], 0.11);
      tprism(O, (u, v, w) => [s * 1.72 + w, v + (slip ? 1.05 : 0), -15.3 + u], [[-0.28, -1.3], [0.24, -1.3], [0.2, 0], [-0.2, 0]], -0.03, 0.03);
    }
    for (let i = 0; i < 7; i++) tbox(D, IDENT, -0.45, 0.45, 2.4, 2.45, -12 + i * 3.8, -11.7 + i * 3.8, true, true);
    // the stern sweeps up and forward over the helmsman; the stem is upright with a short horn
    post(T, [[-15.8, 0.6], [-16.9, 1.9], [-17.4, 3.1], [-17.1, 4.2], [-16.2, 4.8], [-15.3, 4.7]], 0.22, 0.34, 0.1);
    post(T, [[-16.7, 1.9], [-17.1, 3], [-16.6, 3.9], [-15.8, 4.2]], 0.5, 0.12, 0.06);
    post(T, [[16.2, -0.4], [16.3, 1.2], [16, 2.3], [16.2, 3.1]], 0.24, 0.3, 0.12);
    // the ram: a bronze casing at the waterline, with three level fins
    tprism(R, (u, v, w) => [w, v, u], [[14.8, -0.75], [17.3, -0.42], [18.6, -0.36], [18.6, 0.2], [17.3, 0.24], [15.6, 0.45]], -0.16, 0.16);
    for (const y of [-0.34, -0.08, 0.16]) tprism(R, (u, v, w) => [u, y + w, v], [[-0.3, 17], [0.3, 17], [0.34, 18.7], [-0.34, 18.7]], -0.035, 0.035);
    if (!slip) {
      const n = o?.oars ?? 18;
      for (const s of [1, -1]) for (const [x, y, far, len] of [[2.7, 1.4, 5.3, 23], [1.9, 0.86, 4.75, 21.4], [1.78, 0.36, 4.2, 21.4]]) for (let i = 0; i < n; i++) { const z = -len / 2 + (len * (i + 0.5)) / n - 0.2; O.quad([s * x, y, z - 0.03], [s * x, y, z + 0.03], [s * far, -0.12, z - 0.62], [s * far, -0.16, z - 0.84]); }
    }
    if (o?.mast) { spar(M, [0, -0.6, 1.5], [0, 10.5, 1.5], 0.14, 0.08); spar(M, [-4.6, 9.3, 1.65], [4.6, 9.3, 1.65], 0.09, 0.09); const Q = new Tris(); for (const y of [9.05]) tbox(Q, IDENT, -4.3, 4.3, y, y + 0.32, 1.5, 1.85, true, true); add(b, Q, P.linenSail); }
    add(b, T, c); add(b, S, trim); add(b, D, tint(c, 0.12)); add(b, R, P.bronze); add(b, M, P.pine); add(b, E, P.white); add(b, O, P.pine); add(b, G, tint(c, -0.2), DARK);
  });
}

/**
 * A broad wooden boat with a pointed bow and stern (a trechantiri), 12 to 18 m, painted. Afloat the water is at y 0; `beached` stands the keel on y 0.
 * `masts` 1 (default) or 2, sails furled unless `sail`; `engine` gives it a wheelhouse, a short mast and no sails (from the 1920s). 200 to 240 triangles, 200 more with jars aboard (`cargo`: their colour).
 */
export function caique(b: Builder, at: At, rotY = 0, o?: { len?: number; masts?: 1 | 2; engine?: boolean; sail?: boolean; beached?: boolean; color?: number; trim?: number; sailColor?: number; cargo?: number }) {
  const L = o?.len ?? 13, B2 = L * 0.155, dr = L * 0.075, c = o?.color ?? P.white, trim = o?.trim ?? P.doorBlue, h = L * 0.075;
  b.group({ at: o?.beached ? [at[0], at[1] + dr, at[2]] : at, rotY }, () => {
    const T = new Tris(), S = new Tris(), D = new Tris(), M = new Tris(), C = new Tris(), W = new Tris(), G = new Tris(), R = new Tris(), H = L / 2;
    hull(T, S, D, [[-H, 0.06, h * 2, -dr * 0.4], [-H * 0.86, B2 * 0.55, h * 1.65, -dr * 0.9], [-H * 0.5, B2 * 0.94, h * 1.2, -dr], [0, B2, h, -dr], [H * 0.45, B2 * 0.93, h * 1.2, -dr], [H * 0.82, B2 * 0.52, h * 1.75, -dr * 0.85], [H, 0.06, h * 2.3, -dr * 0.2]], h * 0.45, 0.66, 0.8);
    post(M, [[H * 0.93, -dr * 0.8], [H * 1.02, h * 0.8], [H * 1.04, h * 2.9]], 0.14, 0.16, 0.1);
    post(M, [[-H * 0.95, -dr * 0.8], [-H * 1.01, h], [-H * 1.02, h * 2.35]], 0.14, 0.14, 0.1);
    // rudder and tiller, hatch
    tprism(M, (u, v, w) => [w, v, u], [[-H * 1.02, h * 1.9], [-H * 1.02, -dr * 0.8], [-H * 1.02 - L * 0.05, -dr * 0.8], [-H * 1.02 - L * 0.035, h * 1.9]], -0.04, 0.04);
    strut(M, [0, h * 1.95, -H * 1.02], [0, h * 2.1, -H * 0.76], 0.07);
    tbox(M, IDENT, -B2 * 0.45, B2 * 0.45, h * 0.5, h * 0.95, o?.engine ? L * 0.02 : -L * 0.1, L * 0.16, true, false);
    if (o?.cargo !== undefined) for (let i = 0; i < 5; i++) turn(R, [[0.02, 0], [0.24, 0], [0.3, 0.36], [0.24, 0.72], [0, 0.72]], 6, (i % 2 ? 0.34 : -0.34), L * (-0.06 + i * 0.05), h * 0.95);
    if (o?.engine) {
      const x = B2 * 0.55, z0 = -L * 0.3, z1 = -L * 0.12, y0 = h * 0.6, y1 = y0 + 2.1;
      tbox(W, IDENT, -x, x, y0, y1, z0, z1, true, false);
      tbox(S, IDENT, -x - 0.12, x + 0.12, y1, y1 + 0.09, z0 - 0.12, z1 + 0.2, true, true);
      const p = (f: Frame, a: number) => G.quad(f(-a, y0 + 1.15, 0.015), f(a, y0 + 1.15, 0.015), f(a, y1 - 0.2, 0.015), f(-a, y1 - 0.2, 0.015));
      p(frame([0, 0, z1], 0), x * 0.8); for (const s of [1, -1]) p(frame([s * x, 0, (z0 + z1) / 2], (s * Math.PI) / 2), (z1 - z0) * 0.32);
      spar(M, [0, 0, L * 0.22], [0, L * 0.32, L * 0.22], 0.07, 0.04); strut(M, [0, h * 1.6, L * 0.2], [0, L * 0.24, -L * 0.08], 0.07);
    } else {
      for (const [z, k] of (o?.masts === 2 ? [[L * 0.2, 1], [-L * 0.24, 0.8]] : [[L * 0.08, 1]])) {
        const top = L * 0.78 * k, bl = L * (o?.masts === 2 ? 0.34 : 0.42) * k;
        spar(M, [0, 0, z], [0, top, z], 0.1, 0.05);
        // boom and gaff behind the mast, the sail between them or rolled along the boom
        strut(M, [0, h * 2.4, z - 0.1], [0, h * 2.7, z - bl], 0.09);
        if (o?.sail) { strut(M, [0, top * 0.72, z - 0.1], [0, top * 0.92, z - bl * 0.72], 0.07); const y0 = h * 2.5, q: V[] = [[0, y0, z - 0.12], [0.18, y0 + 0.1, z - bl * 0.96], [0.12, top * 0.9, z - bl * 0.7], [0, top * 0.71, z - 0.12]], m: V = [L * 0.03, top * 0.5, z - bl * 0.5]; for (let i = 0; i < 4; i++) C.tri(q[i], q[(i + 1) % 4], m); }
        else spar(C, [0, h * 2.75, z - 0.2], [0, h * 3, z - bl * 0.95], 0.17, 0.12);
      }
      if (o?.sail) C.tri([0, L * 0.74 * 0.9, L * (o.masts === 2 ? 0.2 : 0.08)], [0, h * 2.6, H * 1.02], [0.3, h * 2.6, L * (o.masts === 2 ? 0.24 : 0.13)]);
    }
    add(b, T, c); add(b, S, trim); add(b, D, tint(P.pine, -0.04)); add(b, M, P.oak); add(b, C, o?.sailColor ?? P.linenSail); add(b, W, tint(c, -0.02)); add(b, G, P.windowDark, DARK); if (o?.cargo !== undefined) add(b, R, o.cargo);
  });
}

/** A Greek or Roman merchant ship, about 18 m, deep and round, with one square sail, two steering oars and a high curled stern. Afloat with the water at y 0. About 350 triangles. */
export function roundship(b: Builder, at: At, rotY = 0, o?: { len?: number; sail?: boolean; color?: number; trim?: number; sailColor?: number }) {
  const L = o?.len ?? 18, H = L / 2, w = L * 0.15, dr = L * 0.09, h = L * 0.085, c = o?.color ?? P.oak, trim = o?.trim ?? tint(P.frescoOchre, -0.05);
  b.group({ at, rotY }, () => {
    const T = new Tris(), S = new Tris(), D = new Tris(), M = new Tris(), C = new Tris(), K = new Tris(), R = new Tris();
    hull(T, S, D, [[-H * 0.98, 0.1, h * 2.5, h * 0.7], [-H * 0.84, w * 0.62, h * 1.95, -dr * 0.45], [-H * 0.5, w * 0.97, h * 1.3, -dr], [0, w, h, -dr], [H * 0.5, w * 0.92, h * 1.2, -dr], [H * 0.8, w * 0.58, h * 1.65, -dr * 0.6], [H * 0.98, 0.1, h * 2.2, h * 0.35]], h * 0.42, 0.74, 0.8);
    // the sternpost curls inboard, as on the reliefs, the stem stands up plainly
    post(T, [[-H * 0.93, h * 1.1], [-H * 1.03, h * 2.4], [-H * 1.06, h * 3.5], [-H * 1.0, h * 4.3], [-H * 0.9, h * 4.35], [-H * 0.85, h * 3.9]], 0.26, 0.26, 0.09);
    post(T, [[H * 0.93, h * 0.8], [H * 1.02, h * 2], [H * 1.05, h * 2.9]], 0.24, 0.24, 0.14);
    // a small cabin aft and the hatch
    tbox(K, IDENT, -w * 0.5, w * 0.5, h * 0.7, h * 0.7 + 1.5, -H * 0.72, -H * 0.42, true, false);
    tprism(S, (u, v, z) => [u, v, z], [[-w * 0.6, h * 0.7 + 1.5], [w * 0.6, h * 0.7 + 1.5], [0, h * 0.7 + 1.95]], -H * 0.75, -H * 0.39);
    tbox(D, IDENT, -w * 0.4, w * 0.4, h * 0.6, h * 1.0, H * 0.18, H * 0.5, true, false);
    const mh = L * 0.72, z = L * 0.03, yw = L * 0.3, y1 = mh * 0.9;
    spar(M, [0, 0, z], [0, mh, z], 0.18, 0.09); spar(M, [-yw, y1, z + 0.15], [yw, y1, z + 0.15], 0.1, 0.1);
    for (const s of [1, -1]) { strut(M, [0, mh * 0.96, z], [s * w * 0.97, h * 1.05, z - L * 0.08], 0.045); strut(M, [s * w * 0.72, h * 2.2, -H * 0.72], [s * w * 0.95, -dr * 0.7, -H * 0.86], 0.15); tprism(M, (u, v, e) => [s * w * 0.95 + e, v, -H * 0.86 + u], [[-0.4, -dr * 0.95], [0.32, -dr * 0.95], [0.26, h * 0.25], [-0.26, h * 0.25]], -0.04, 0.04); }
    strut(M, [0, mh * 0.97, z], [0, h * 2.7, H * 1.02], 0.045); strut(M, [0, mh * 0.97, z], [0, h * 2.3, -H * 0.8], 0.045);
    if (o?.sail !== false) {
      const n = 5, m = 4, foot = h * 2.1, p = (i: number, j: number): V => { const u = i / n, v = j / m, bel = Math.sin(u * Math.PI) * Math.sin(Math.min(1, v * 1.1) * Math.PI * 0.75) * L * 0.085; return [(-1 + 2 * u) * yw * (0.95 - 0.04 * v), y1 - (y1 - foot) * v, z + 0.28 + bel]; };
      for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) C.quad(p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1));
    } else tbox(C, IDENT, -yw * 0.92, yw * 0.92, y1 - 0.42, y1 - 0.06, z - 0.05, z + 0.4, true, true);
    add(b, T, c); add(b, S, trim); add(b, D, tint(c, 0.08)); add(b, M, P.pine); add(b, C, o?.sailColor ?? P.linenSail); add(b, K, tint(c, 0.04)); add(b, R, P.black);
  });
}

/** A storage jar, h high (default 1.4, from 1.2 to 1.6), with raised bands. `sunk` buries it to the shoulder; `lying` lays it on its side, mouth to +Z, as a grave. About 210 triangles, 70 sunk. */
export function pithos(b: Builder, at: At, rotY = 0, o?: { h?: number; sunk?: boolean; lying?: boolean; lid?: boolean; color?: number }) {
  const h = o?.h ?? 1.4, c = o?.color ?? tint(P.terracotta, 0.04), r = h * 0.36;
  const pr: V2[] = [[0.42, 0], [0.8, 0.26], [1, 0.52], [0.93, 0.74], [0.6, 0.91], [0.62, 1], [0.48, 1]].map(([a, y]) => [a * r, y * h] as V2);
  b.group(o?.lying ? { at: [at[0], at[1] + r * 0.98, at[2]], rotY, rot: [Math.PI / 2, 0, 0] } : { at: [at[0], at[1] - (o?.sunk ? h * 0.8 : 0), at[2]], rotY }, () => {
    b.group({ at: o?.lying ? [0, -h / 2, 0] : [0, 0, 0] }, () => {
      const T = new Tris(), R = new Tris(), D = new Tris(), L = new Tris();
      turn(T, o?.sunk ? pr.slice(3) : pr, 10);
      if (!o?.sunk) for (const y of [0.36, 0.64]) { const q = (v: number) => { for (let i = 1; i < pr.length; i++) if (pr[i][1] >= v * h) return pr[i - 1][0] + ((pr[i][0] - pr[i - 1][0]) * (v * h - pr[i - 1][1])) / (pr[i][1] - pr[i - 1][1]); return r; }; turn(R, [[q(y - 0.02) + 0.005, (y - 0.02) * h], [q(y) + 0.03, y * h], [q(y + 0.02) + 0.005, (y + 0.02) * h]], 10); }
      if (o?.lid || o?.lying) turn(L, [[r * 0.7, h], [r * 0.7, h + 0.06], [0, h + 0.07]], 10); else turn(D, [[r * 0.5, h * 0.95], [0, h * 0.95]], 10);
      add(b, T, c); add(b, R, tint(c, -0.06)); add(b, D, 0x2c2a28, DARK); add(b, L, P.fieldStone);
    });
  });
}

/**
 * A potter's kiln that burns upwards: a fire chamber with its stoking tunnel to +Z, a pierced floor over it, and the oven above. `d` is its width (default 2, 1.5 to 5 m).
 * `state`: 'whole' under its dome, 'open' (ready to load: the wall and the pierced floor show) or 'ruin'. A 'rect' kiln (tile works) has a low vault. 100 to 250 triangles.
 */
export function updraughtKiln(b: Builder, at: At, rotY = 0, o?: { d?: number; form?: 'round' | 'rect'; state?: 'whole' | 'open' | 'ruin'; lit?: boolean; color?: number; seed?: number }) {
  const d = o?.d ?? 2, r = d / 2, st = o?.state ?? 'whole', rect = o?.form === 'rect', c = o?.color ?? tint(P.terracotta, -0.06), t = Math.max(0.2, d * 0.1), y1 = Math.min(1.1, 0.35 + d * 0.22), wall = st === 'whole' ? y1 + d * 0.2 : st === 'open' ? y1 + d * 0.24 : y1 + 0.1, seed = o?.seed ?? 1, n = rect ? 4 : 14, k = rect ? Math.SQRT2 : 1;
  b.group({ at, rotY }, () => {
    const T = new Tris(), I = new Tris(), D = new Tris(), F = new Tris(), M = new Tris(), tl = r + d * 0.45, tw = Math.max(0.28, d * 0.17), th = Math.max(0.55, y1 * 0.85);
    // the body: clay and broken tile, its broken top uneven
    const p = (rr: number, y: number, i: number): V => { const a = ((i + 0.5) / n) * TAU; return [Math.sin(a) * rr * k, y, Math.cos(a) * rr * k]; }, top = (i: number) => (st === 'ruin' ? wall - 0.5 * y1 + (hash2(i % n, seed, 2) * 0.5 + hash2((i + 1) % n, seed, 2) * 0.5) * (d * 0.22 + 0.35) : wall);
    for (let i = 0; i < n; i++) {
      const a = top(i), e = top(i + 1);
      T.quad(p(r + 0.05, 0, i), p(r + 0.05, 0, i + 1), p(r, e, i + 1), p(r, a, i));
      if (st !== 'whole') { T.quad(p(r, a, i), p(r, e, i + 1), p(r - t, e, i + 1), p(r - t, a, i)); I.quad(p(r - t, a, i), p(r - t, e, i + 1), p(r - t, 0.1, i + 1), p(r - t, 0.1, i)); }
    }
    if (st === 'whole') {
      if (rect) { const m = 7, v = (j: number): V2 => [Math.cos((j / m) * Math.PI) * r, wall + Math.sin((j / m) * Math.PI) * d * 0.3]; for (let j = 0; j < m; j++) { const [x0, a] = v(j), [x1, e] = v(j + 1); T.quad([x0, a, r], [x1, e, r], [x1, e, -r], [x0, a, -r]); } for (const z of [r, -r]) tflat(T, (x, y, zz) => [x, y, zz], Array.from({ length: m + 1 }, (_, j) => v(j)), z); for (const z of [-r * 0.55, 0, r * 0.55]) turn(D, [[d * 0.05, 0], [0, 0.01]], 6, 0, z, wall + d * 0.3 + 0.012); }
      else { turn(T, [[r, wall], [r * 0.93, wall + d * 0.17], [r * 0.7, wall + d * 0.33], [r * 0.3, wall + d * 0.42], [r * 0.24, wall + d * 0.5], [r * 0.15, wall + d * 0.5]], n); turn(D, [[r * 0.16, wall + d * 0.47], [0, wall + d * 0.47]], 6); }
      // the loading door, walled up for the firing
      const f = frame([0, 0, -r * 1.0], Math.PI), dw = d * 0.2, dh = d * 0.32; tprism(I, f, [[-dw, y1], [dw, y1], [dw, y1 + dh * 0.7], [dw * 0.5, y1 + dh], [-dw * 0.5, y1 + dh], [-dw, y1 + dh * 0.7]], -0.1, 0.07);
    } else {
      // the pierced floor, a part of it fallen in a ruin; below it the pillar
      const m = rect ? 4 : 14, ri = r - t;
      for (let i = 0; i < m; i++) { if (st === 'ruin' && i < m * 0.45) continue; M.tri(p(ri, y1, i * (n / m)), p(ri, y1, (i + 1) * (n / m)), [0, y1, 0]); }
      turn(I, [[r * 0.24, 0], [r * 0.24, y1 - 0.02]], 6);
      turn(D, [[ri * k, 0.11], [0, 0.11]], n);
      const rings: [number, number][] = [[0.36, 5], [0.72, 9]];
      for (const [q, cnt] of rings) for (let i = 0; i < cnt; i++) { const a = ((i + 0.3) / cnt) * TAU; if (st === 'ruin' && a < 0.5 * TAU) continue; const x = Math.sin(a) * ri * q, z = Math.cos(a) * ri * q, e = Math.max(0.045, d * 0.022); D.quad([x - e, y1 + 0.012, z - e], [x + e, y1 + 0.012, z - e], [x + e, y1 + 0.012, z + e], [x - e, y1 + 0.012, z + e]); }
    }
    // the stoking tunnel
    const line: V2[] = [[-tw, 0], [-tw, th * 0.62], [-tw * 0.6, th * 0.92], [0, th], [tw * 0.6, th * 0.92], [tw, th * 0.62], [tw, 0]], z0 = r * (rect ? 1 : 0.9), z1 = st === 'ruin' ? r + d * 0.3 : tl, ring = line.map(([x, y]): V2 => [x + Math.sign(x) * t * 0.8, y > 0 ? y + t * 0.8 : 0]);
    for (let i = 0; i + 1 < line.length; i++) { const [a, e] = line[i], [g, h] = line[i + 1], [A, E] = ring[i], [G, H] = ring[i + 1]; T.quad([A, E, z0], [G, H, z0], [G, H, z1], [A, E, z1]); T.quad([a, e, z1], [g, h, z1], [G, H, z1], [A, E, z1]); I.quad([a, e, z0], [g, h, z0], [g, h, z1], [a, e, z1]); }
    tflat(o?.lit ? F : D, (x, y, z) => [x, y, z], line, z0 + 0.03);
    D.quad([-tw, 0.03, z1], [tw, 0.03, z1], [tw, 0.03, z0], [-tw, 0.03, z0]);
    // ash raked out in front
    const A = new Tris(), rnd = mulberry32(seed * 91 + 3); tflat(A, (x, z, y) => [x, y, z + z1 + 0.35], Array.from({ length: 9 }, (_, i) => [Math.sin((i / 9) * TAU) * d * (0.24 + rnd() * 0.1), Math.cos((i / 9) * TAU) * d * (0.2 + rnd() * 0.08)] as V2), 0.03);
    add(b, T, c); add(b, I, tint(c, -0.09)); add(b, M, tint(c, 0.07)); add(b, D, 0x2a211d, DARK); add(b, A, 0x6f6a64); if (o?.lit) add(b, F, 0xe8803a, { jitter: false, glow: true });
  });
}

/** A coffee-house table, round or square, and two to four chairs with rush seats, drawn up unevenly. 180 triangles with two chairs, 280 with four. */
export function kafeneioSet(b: Builder, at: At, rotY = 0, o?: { chairs?: 1 | 2 | 3 | 4; square?: boolean; top?: number; wood?: number; frame?: number; seed?: number }) {
  const n = o?.chairs ?? 3, wood = o?.wood ?? P.oak, rnd = mulberry32((o?.seed ?? 1) * 57 + 9);
  b.group({ at, rotY }, () => {
    const T = new Tris(), F = new Tris(), W = new Tris(), R = new Tris();
    if (o?.square) { tbox(T, IDENT, -0.33, 0.33, 0.71, 0.75, -0.33, 0.33, true, true); for (const x of [-0.29, 0.25]) for (const z of [-0.29, 0.25]) tbox(F, IDENT, x, x + 0.04, 0, 0.71, z, z + 0.04, true, false); }
    else { turn(T, [[0.33, 0.71], [0.33, 0.75], [0, 0.75]], 12); turn(F, [[0.03, 0.03], [0.03, 0.71]], 5); for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU + 0.4; strut(F, [0, 0.16, 0], [Math.sin(a) * 0.27, 0.015, Math.cos(a) * 0.27], 0.035); } }
    for (let i = 0; i < n; i++) {
      // each chair faces the table; a man turns his to watch the street
      const a = (i / n) * TAU + 0.35 + (rnd() - 0.5) * 0.5, q = 0.68 + rnd() * 0.12, f = frame([Math.sin(a) * q, 0, Math.cos(a) * q], a + Math.PI + (rnd() - 0.5) * 0.7), e = 0.19, l = 0.017;
      for (const s of [1, -1]) { tbox(W, f, s * e - l, s * e + l, 0, 0.45, e - l, e + l, true, false); tbox(W, f, s * e - l, s * e + l, 0, 0.88, -e - l, -e + l, true, false); }
      tbox(R, f, -e, e, 0.42, 0.46, -e, e, true, true);
      for (const y of [0.6, 0.76]) W.quad(f(-e, y, -e + 0.02), f(e, y, -e + 0.02), f(e, y + 0.07, -e + 0.02), f(-e, y + 0.07, -e + 0.02));
    }
    add(b, T, o?.top ?? P.marble); add(b, F, o?.frame ?? P.castIron); add(b, W, wood); add(b, R, P.reed);
  });
}

/** A currant drying ground w × d: strips of beaten earth running along Z with the fruit laid out on them, and a rolled cover at the end of each. `fresh` 0 to 1 is the share still red. 120 triangles for 10 × 9 m, 440 at the most. */
export function currantFloor(b: Builder, w: number, d: number, at: At, rotY = 0, o?: { strip?: number; covers?: boolean; color?: number; earth?: number; fresh?: number; seed?: number }) {
  const n = Math.max(1, Math.min(14, Math.round(w / (o?.strip ?? 2.6)))), s = w / n, earth = o?.earth ?? tint(P.rendzinaSoil, 0.04), c = o?.color ?? P.currantDry, seed = o?.seed ?? 1;
  b.group({ at, rotY }, () => {
    const E = new Tris(), F = new Tris(), R = new Tris(), C = new Tris(), W = new Tris();
    tbox(E, IDENT, -w / 2, w / 2, 0, 0.07, -d / 2, d / 2, true, false);
    for (let i = 0; i < n; i++) {
      const x = -w / 2 + (i + 0.5) * s, a = s * 0.36, m = Math.max(1, Math.min(4, Math.round(d / 5)));
      for (let k = 0; k < m; k++) {
        const z0 = -d / 2 + 0.5 + ((d - 1.4) * k) / m, z1 = z0 + (d - 1.4) / m - 0.28, h = hash2(i, k, seed), T = h < (o?.fresh ?? 0.15) ? R : F;
        if (hash2(i, k, seed + 9) < 0.06) continue;
        T.quad([x - a, 0.09, z1], [x + a, 0.09, z1], [x + a, 0.09, z0], [x - a, 0.09, z0]);
        T.quad([x - a, 0.09, z1], [x + a, 0.09, z1], [x + a + 0.04, 0.07, z1 + 0.05], [x - a - 0.04, 0.07, z1 + 0.05]);
      }
      if (o?.covers !== false) { const z = d / 2 - 0.45; for (let j = 0; j < 6; j++) { const p = (q: number, xx: number): V => [xx, 0.2 + Math.cos((q / 6) * TAU) * 0.13, z + Math.sin((q / 6) * TAU) * 0.13]; C.quad(p(j, x - a), p(j + 1, x - a), p(j + 1, x + a), p(j, x + a)); if (j > 0 && j < 5) for (const e of [-a, a]) W.tri(p(0, x + e), p(j, x + e), p(j + 1, x + e)); } }
    }
    add(b, E, earth); add(b, F, c); add(b, R, 0x5c2c33); add(b, C, P.linenSail); add(b, W, tint(P.linenSail, -0.12));
  });
}
