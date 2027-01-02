import type { Builder } from './builder';
import { autoRickshaw } from './indian-props';
import { P, mix, tint } from './palette';
import { wheel, zebu } from './prop-parts';
import { mulberry32 } from './rng';
import { IDENT, TAU, Tris, frame, surf, tbox, tflat, tprism, turn, type V, type V2 } from './tris';

/**
 * Boats, beasts, trees, water machines and street things of a town on the Egyptian Nile. Functions
 * that take the builder, like the Indian and Japanese props; animals and vehicles face local +Z.
 * None is walkable or solid by itself. No faces and no writing on any of them.
 */

type At = [number, number, number];
const STILL = { jitter: false as const };
/** Dark things that must not light up at night. */
const DARK = { jitter: false as const, glow: false };

const add = (b: Builder, T: Tris, c: number, o: { jitter?: boolean; glow?: boolean } = STILL) => {
  if (!T.empty) b.add(T.geometry(), c, o);
};

/** A tapering limb from p to q, round whichever way it points. */
function limb(T: Tris, p: V, q: V, r0: number, r1: number, sides = 5) {
  const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(d[0], d[1], d[2]) || 1, [x, y, z] = d.map((v) => v / l);
  // two directions square to it: u level, w what is left
  const h = Math.hypot(x, z), u: V = h > 1e-4 ? [z / h, 0, -x / h] : [1, 0, 0];
  const w: V = [y * u[2] - z * u[1], z * u[0] - x * u[2], x * u[1] - y * u[0]];
  const c = (v: V, r: number, k: number): V => {
    const a = ((k + 0.5) / sides) * TAU, s = Math.sin(a) * r, e = Math.cos(a) * r;
    return [v[0] + u[0] * s + w[0] * e, v[1] + u[1] * s + w[1] * e, v[2] + u[2] * s + w[2] * e];
  };
  for (let j = 0; j < sides; j++) T.quad(c(p, r0, j), c(p, r0, j + 1), c(q, r1, j + 1), c(q, r1, j));
  if (r1 > 0.05) for (let j = 1; j + 1 < sides; j++) T.tri(c(q, r1, 0), c(q, r1, j), c(q, r1, j + 1));
}

// ------------------------------------------------------------------ masts and boats

/** A tall tapering cedar flagstaff with a metal point and one or two long pennants flying to local +X. About 40 triangles. */
export function flagMast(b: Builder, h: number, at: At, o?: { rotY?: number; r?: number; color?: number; pennants?: number[]; tip?: number; len?: number }) {
  return b.loose(() => {
    const r = o?.r ?? h * 0.013, ps = o?.pennants ?? [P.reliefRed, P.linenSail];
    b.group({ at, rotY: o?.rotY }, () => {
      const M = new Tris(), G = new Tris();
      turn(M, [[r, 0], [r * 0.55, h * 0.95]], 6);
      turn(G, [[r * 0.6, h * 0.95], [0, h]], 6);
      add(b, M, o?.color ?? P.cedarMast);
      add(b, G, o?.tip ?? P.giltElectrum);
      const L = o?.len ?? h * 0.17;
      ps.forEach((c, i) => {
        // a narrow streamer, sagging and rippling in four lengths
        const T = new Tris(), y = h * (0.935 - i * 0.05), n = 4;
        const p = (k: number, v: number): V => [r * 0.5 + (L * k) / n, y - v * L * 0.13 * (1 - k * 0.12) - L * 0.045 * k * k * 0.35, Math.sin(k * 1.5 + i) * L * 0.07];
        for (let k = 0; k < n; k++) T.quad(p(k, 0), p(k, 1), p(k + 1, 1), p(k + 1, 0));
        add(b, T, c);
      });
    });
  });
}

type Station = [number, number, number, number]; // z, half-width, height of the keel, height of the side

/** A hull through its stations, stern first. `floor` lays a deck that far below the sides. Returns the points of the sides. */
function hull(T: Tris, D: Tris, S: Station[], floor: number, fine = 0.62) {
  const ring = ([z, w, k, g]: Station): V[] => [[-w, g, z], [-w * 0.92, k + (g - k) * 0.4, z], [-w * fine * 0.7, k, z], [w * fine * 0.7, k, z], [w * 0.92, k + (g - k) * 0.4, z], [w, g, z]];
  for (let i = 0; i + 1 < S.length; i++) {
    const a = ring(S[i]), c = ring(S[i + 1]);
    for (let j = 0; j < 5; j++) T.quad(a[j], a[j + 1], c[j + 1], c[j]);
    const f = (s: Station, x: number): V => [x * s[1] * 0.985, s[3] - floor, s[0]];
    D.quad(f(S[i], -1), f(S[i], 1), f(S[i + 1], 1), f(S[i + 1], -1));
  }
  for (const s of [S[0], S[S.length - 1]]) {
    const r = ring(s);
    for (let j = 1; j + 1 < r.length; j++) T.tri(r[0], r[j], r[j + 1]);
  }
}

/** A steering oar over the quarter: its loom inboard, its blade in the water. */
function oar(T: Tris, x: number, y: number, z: number, len: number) {
  const p: V = [x, y + len * 0.42, z + len * 0.25], q: V = [x * 1.25, -len * 0.18, z - len * 0.4];
  limb(T, p, q, 0.05, 0.05, 4);
  const w = len * 0.06, m: V = [q[0] - (q[0] - p[0]) * 0.4, q[1] - (q[1] - p[1]) * 0.4, q[2] - (q[2] - p[2]) * 0.4];
  T.quad([m[0], m[1] - w, m[2] - w], [m[0], m[1] + w, m[2] + w], [q[0], q[1] + w, q[2] + w], [q[0], q[1] - w, q[2] - w]);
}

/** A slanting lateen yard on its mast: the sail set and swelling to leeward (+X), or furled along the yard. */
function lateen(M: Tris, C: Tris, z: number, foot: number, H: number, L: number, set: boolean) {
  limb(M, [0, foot, z], [0, foot + H, z + H * 0.05], H * 0.016 + 0.03, H * 0.011 + 0.02, 5);
  // the yard hangs from the masthead, low at the bow and towering aft
  const e = 1.02, top: V = [0.12, foot + H, z + H * 0.05];
  const lo: V = [0.12, top[1] - Math.sin(e) * L * 0.34, top[2] + Math.cos(e) * L * 0.34];
  const hi: V = [0.12, top[1] + Math.sin(e) * L * 0.66, top[2] - Math.cos(e) * L * 0.66];
  const at = (t: number): V => [lo[0], lo[1] + (hi[1] - lo[1]) * t, lo[2] + (hi[2] - lo[2]) * t];
  limb(M, lo, at(0.45), 0.045, L * 0.007 + 0.02, 5);
  limb(M, at(0.45), hi, L * 0.007 + 0.02, 0.025, 5);
  if (!set) {
    for (let i = 0; i < 5; i++) limb(C, at(0.1 + i * 0.16), at(0.1 + (i + 1) * 0.16 - 0.01), L * 0.009 + 0.035, L * 0.009 + 0.03, 5);
    return;
  }
  // three-cornered: along the yard, and down to the sheet at the stern
  const clew: V = [0.12, foot + H * 0.12, z - L * 0.42], n = 5;
  const p = (i: number, j: number): V => {
    // j runs from the yard to the clew
    const a = at(0.03 + (0.95 * i) / n), t = j / 3, belly = Math.sin(t * Math.PI) * Math.sin(((i + 0.6) / (n + 1.2)) * Math.PI) * L * 0.09;
    return [a[0] + (clew[0] - a[0]) * t + belly, a[1] + (clew[1] - a[1]) * t, a[2] + (clew[2] - a[2]) * t];
  };
  for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) C.quad(p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1));
}

export type NileBoatKind = 'papyrus' | 'wooden' | 'lateen' | 'dahabiya' | 'steamer' | 'cruise';

/**
 * A boat of the Nile, bow towards local +Z, afloat with the water at y 0 of `at`.
 * 'papyrus': a skiff of bound reeds, every century to the New Kingdom and after (default 5 m).
 * 'wooden': a Pharaonic river ship with a cabin, a steering oar and a wide square sail (13 m).
 * 'lateen': a felucca (9 m) or, with `masts` 2 and length 18, a cargo gyassa: from the early Middle Ages.
 * 'dahabiya': a houseboat for travellers, 1800s (26 m). 'steamer': a white paddle steamer with a
 * funnel, about 1870 to 1930 (42 m). 'cruise': a floating hotel, from the 1970s (70 m).
 * `sail` sets the sails (default true; false furls or strikes them).
 */
export function nileBoat(b: Builder, kind: NileBoatKind, at: At, rotY: number, o?: { len?: number; color?: number; trim?: number; sail?: boolean; sailColor?: number; masts?: 1 | 2; cabin?: boolean; load?: number }) {
  return b.loose(() => {
    const T = new Tris(), D = new Tris(), M = new Tris(), C = new Tris(), W = new Tris(), X = new Tris(), R = new Tris();
    const set = o?.sail ?? true, sail = o?.sailColor ?? P.linenSail;
    b.group({ at, rotY }, () => {
      if (kind === 'papyrus') {
        // bundles of reed: a shallow raft whose two ends sweep up and in
        const L = o?.len ?? 5, w = L * 0.1, n = 10;
        const at1 = (t: number): V2 => [t * L * 0.5 * (1 - 0.1 * t * t * t * t), L * 0.02 + L * 0.2 * Math.pow(Math.abs(t), 3.2)];
        const r = (t: number) => Math.max(0.1, 1 - Math.pow(Math.abs(t), 2.6));
        for (let i = 0; i < n; i++) {
          const t0 = (i / n) * 2 - 1, t1 = ((i + 1) / n) * 2 - 1;
          const p = (t: number, k: number): V => {
            const [z, y] = at1(t), a = (k / 8) * TAU;
            return [Math.cos(a) * w * r(t), y + Math.sin(a) * (0.13 + L * 0.012) * (0.5 + r(t) * 0.5), z];
          };
          for (let k = 0; k < 8; k++) T.quad(p(t0, k), p(t0, k + 1), p(t1, k + 1), p(t1, k));
          // the lashings
          const q0 = (k: number, d: number): V => { const v = p(t0 + d, k), [, y] = at1(t0 + d); return [v[0] * 1.06, y + (v[1] - y) * 1.1, v[2]]; };
          if (i > 0) for (let k = 0; k < 8; k++) R.quad(q0(k, -0.02), q0(k + 1, -0.02), q0(k + 1, 0.02), q0(k, 0.02));
        }
        limb(M, [w * 0.6, 0.12, -L * 0.18], [w * 0.75, 0.2, L * 0.36], 0.025, 0.02, 4); // the punting pole laid along it
        add(b, T, o?.color ?? mix(P.papyrusGreen, P.reedMat, 0.5));
        add(b, R, o?.trim ?? P.palmLog);
        add(b, M, P.palmLog);
        return;
      }
      if (kind === 'wooden') {
        const L = o?.len ?? 13, w = L * 0.13;
        hull(T, D, [[-L * 0.5, w * 0.1, L * 0.15, L * 0.2], [-L * 0.4, w * 0.5, L * 0.04, L * 0.115], [-L * 0.24, w * 0.9, -L * 0.012, L * 0.078], [0, w, -L * 0.03, L * 0.066], [L * 0.24, w * 0.86, -L * 0.01, L * 0.076], [L * 0.4, w * 0.44, L * 0.045, L * 0.108], [L * 0.5, w * 0.08, L * 0.125, L * 0.165]], 0.12);
        // the painted strake along the side
        const y0 = L * 0.066;
        if (o?.cabin !== false) {
          // an awning of matting on light posts, with a curved roof
          const cz = -L * 0.1, cl = L * 0.24, cw = w * 0.72, ch = L * 0.12;
          for (const sx of [1, -1]) for (const z of [-0.5, 0, 0.5]) limb(M, [sx * cw, y0 - 0.1, cz + z * cl], [sx * cw, y0 + ch, cz + z * cl], 0.04, 0.04, 4);
          tprism(X, (u, v, z) => [u, v, z], [[-cw * 1.08, y0 + ch], [cw * 1.08, y0 + ch], [cw * 0.6, y0 + ch * 1.2], [-cw * 0.6, y0 + ch * 1.2]], cz - cl * 0.54, cz + cl * 0.54);
          for (const s of [1, -1]) R.quad([s * cw, y0 - 0.1, cz - cl * 0.5], [s * cw, y0 - 0.1, cz + cl * 0.5], [s * cw, y0 + ch * 0.62, cz + cl * 0.5], [s * cw, y0 + ch * 0.62, cz - cl * 0.5]);
        }
        oar(M, w * 0.42, L * 0.14, -L * 0.4, L * 0.34);
        oar(M, -w * 0.42, L * 0.14, -L * 0.4, L * 0.34);
        const mz = L * 0.1, mh = L * 0.62;
        if (set) {
          // a square sail wider than it is tall, between two yards
          limb(M, [0, 0, mz], [0, y0 + mh, mz], L * 0.009, L * 0.006, 6);
          const sw = L * 0.36, y1 = y0 + mh * 0.3, y2 = y0 + mh * 0.95;
          limb(M, [-sw, y1, mz + 0.1], [sw, y1, mz + 0.1], 0.05, 0.05, 4);
          limb(M, [-sw, y2, mz + 0.1], [sw, y2, mz + 0.1], 0.05, 0.05, 4);
          const p = (i: number, j: number): V => { const u = i / 4, v = j / 3; return [-sw + 2 * sw * u, y1 + (y2 - y1) * v, mz + 0.12 + L * 0.07 * Math.sin(u * Math.PI) * Math.sin(v * Math.PI * 0.9 + 0.15)]; };
          for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) C.quad(p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1));
        } else limb(M, [0, y0 + 0.35, mz + mh * 0.2], [0, y0 + L * 0.14, -L * 0.42], L * 0.009, L * 0.006, 6);
        if (o?.load !== undefined) tbox(W, IDENT, -w * 0.55, w * 0.55, y0 - 0.1, y0 + 0.7, L * 0.16, L * 0.32, true, false);
        add(b, T, o?.color ?? P.cedarMast);
        add(b, D, tint(o?.color ?? P.cedarMast, 0.1));
        add(b, M, P.palmLog);
        add(b, X, P.reedMat);
        add(b, R, o?.trim ?? P.reliefRed);
        add(b, C, sail);
        add(b, W, o?.load ?? P.wheatStubble);
        return;
      }
      if (kind === 'lateen') {
        const L = o?.len ?? 9, w = L * 0.155, two = (o?.masts ?? 1) === 2;
        hull(T, D, [[-L * 0.5, w * 0.62, L * 0.0, L * 0.1], [-L * 0.3, w * 0.93, -L * 0.03, L * 0.075], [0, w, -L * 0.04, L * 0.068], [L * 0.28, w * 0.74, -L * 0.03, L * 0.09], [L * 0.44, w * 0.3, 0, L * 0.135], [L * 0.5, w * 0.04, L * 0.05, L * 0.165]], L * 0.028);
        // the rudder hung on the stern, and the stripe along the side
        tbox(M, IDENT, -0.04, 0.04, -L * 0.04, L * 0.12, -L * 0.57, -L * 0.5, true, false);
        limb(M, [0, L * 0.12, -L * 0.53], [0, L * 0.125, -L * 0.36], 0.035, 0.03, 4);
        const g = L * 0.05;
        lateen(M, C, two ? L * 0.3 : L * 0.14, g, L * (two ? 0.4 : 0.5), L * (two ? 0.86 : 1.02), set);
        if (two) lateen(M, C, -L * 0.24, g, L * 0.3, L * 0.6, set);
        if (o?.load !== undefined) for (const [z, k] of [[-0.12, 1], [0.05, 1.15]]) tprism(W, (u, v, x) => [x, v, u], [[(z - 0.08) * L, g], [(z + 0.09) * L, g], [(z + 0.06) * L, g + L * 0.07 * k], [(z - 0.05) * L, g + L * 0.07 * k]], -w * 0.7, w * 0.7);
        else for (const z of [-0.3, -0.06]) tbox(X, IDENT, -w * 0.86, w * 0.86, L * 0.048, L * 0.056, z * L - 0.14, z * L + 0.14, true, true);
        add(b, T, o?.color ?? P.stucco);
        add(b, D, P.oak);
        add(b, M, P.palmLog);
        add(b, X, o?.trim ?? P.doorTurquoise);
        add(b, W, o?.load ?? P.wheatStubble);
        add(b, C, sail);
        return;
      }
      const wood = o?.color ?? P.limewashNile;
      if (kind === 'dahabiya') {
        const L = o?.len ?? 26, w = L * 0.095;
        hull(T, D, [[-L * 0.5, w * 0.5, L * 0.01, L * 0.066], [-L * 0.36, w * 0.9, -L * 0.02, L * 0.05], [0, w, -L * 0.025, L * 0.045], [L * 0.32, w * 0.72, -L * 0.02, L * 0.052], [L * 0.46, w * 0.28, 0, L * 0.075], [L * 0.5, w * 0.04, L * 0.025, L * 0.09]], 0.25);
        // the long cabin aft, whose roof is the promenade deck
        const y0 = L * 0.03, y1 = L * 0.125, z0 = -L * 0.46, z1 = L * 0.04, cw = w * 0.84;
        tbox(X, IDENT, -cw, cw, y0, y1, z0, z1, true, false);
        tbox(R, IDENT, -cw - 0.12, cw + 0.12, y1, y1 + 0.12, z0 - 0.12, z1 + 0.12, true, true);
        const n = Math.round((z1 - z0) / 1.35);
        for (let i = 0; i < n; i++) for (const s of [1, -1]) {
          const z = z0 + ((i + 0.5) * (z1 - z0)) / n, x = s * (cw + 0.02);
          W.quad([x, y0 + 0.9, z - 0.3], [x, y0 + 0.9, z + 0.3], [x, y1 - 0.35, z + 0.3], [x, y1 - 0.35, z - 0.3]);
        }
        // the rail, and an awning over the after end
        for (const s of [1, -1]) {
          for (const y of [0.45, 0.85]) tbox(R, IDENT, s * cw - 0.025, s * cw + 0.025, y1 + y, y1 + y + 0.05, z0, z1, true, true);
          for (let i = 0; i <= 6; i++) tbox(R, IDENT, s * cw - 0.03, s * cw + 0.03, y1 + 0.1, y1 + (i < 4 ? 2.3 : 0.9), z0 + ((z1 - z0) * i) / 6 - 0.03, z0 + ((z1 - z0) * i) / 6 + 0.03, true, false);
        }
        tprism(C, (u, v, z) => [u, v, z], [[-cw - 0.2, y1 + 2.25], [0, y1 + 2.6], [cw + 0.2, y1 + 2.25], [0, y1 + 2.53]], z0 - 0.1, z0 + (z1 - z0) * 0.54);
        lateen(M, C, L * 0.3, L * 0.03, L * 0.34, L * 1.0, set);
        lateen(M, C, z0 + 0.5, y1, L * 0.2, L * 0.34, false);
        add(b, T, wood);
        add(b, D, P.oak);
        add(b, X, tint(wood, 0.02));
        add(b, R, o?.trim ?? P.shutterGreenNile);
        add(b, W, P.windowDark);
        add(b, M, P.cedarMast);
        add(b, C, sail);
        return;
      }
      const steam = kind === 'steamer';
      const L = o?.len ?? (steam ? 42 : 70), w = steam ? L * 0.1 : L * 0.1, dh = steam ? 2.6 : 2.75, decks = steam ? 2 : 4;
      const g = steam ? 1.1 : 1.6;
      hull(T, D, steam
        ? [[-L * 0.5, w * 0.6, -0.2, g + 0.2], [-L * 0.4, w * 0.95, -0.5, g], [L * 0.25, w, -0.5, g], [L * 0.42, w * 0.55, -0.4, g + 0.2], [L * 0.5, w * 0.06, 0.1, g + 0.6]]
        : [[-L * 0.5, w * 0.94, -0.3, g], [L * 0.38, w, -0.5, g], [L * 0.46, w * 0.72, -0.4, g + 0.2], [L * 0.5, w * 0.2, 0, g + 0.4]], 0.0, 0.95);
      const zs = steam ? [[-0.4, 0.3], [-0.36, 0.2]] : [[-0.49, 0.41], [-0.49, 0.38], [-0.49, 0.35], [-0.46, 0.3]];
      for (let k = 0; k < decks; k++) {
        const y0 = g + k * dh, y1 = y0 + dh, z0 = zs[k][0] * L, z1 = zs[k][1] * L, top = !steam && k === decks - 1;
        const cw = steam ? w * 0.72 : w * 0.93;
        if (top) {
          // the sun deck: an awning over the middle, the rest open to the sky
          const a = z0 + (z1 - z0) * 0.3, e = z0 + (z1 - z0) * 0.82;
          tbox(X, IDENT, -w * 0.9, w * 0.9, y0 + 2.3, y0 + 2.42, a, e, true, true);
          for (const s of [1, -1]) for (let i = 0; i <= 5; i++) tbox(X, IDENT, s * w * 0.86 - 0.05, s * w * 0.86 + 0.05, y0, y0 + 2.3, a + ((e - a) * i) / 5 - 0.05, a + ((e - a) * i) / 5 + 0.05, true, false);
          tbox(X, IDENT, -w * 0.5, w * 0.5, y0, y0 + 2.1, z1 - L * 0.06, z1 - 0.4, true, false);
          W.quad([-w * 0.42, y0 + 1.0, z1 - 0.38], [w * 0.42, y0 + 1.0, z1 - 0.38], [w * 0.42, y0 + 1.8, z1 - 0.38], [-w * 0.42, y0 + 1.8, z1 - 0.38]);
        } else {
          tbox(X, IDENT, -cw, cw, y0, y1, z0, z1, true, false);
          const n = Math.round((z1 - z0) / (steam ? 2.0 : 3.1)), hw = steam ? 0.36 : 1.2;
          for (let i = 0; i < n; i++) for (const s of [1, -1]) {
            const z = z0 + ((i + 0.5) * (z1 - z0)) / n, x = s * (cw + 0.03);
            W.quad([x, y0 + (steam ? 0.9 : 0.75), z - hw], [x, y0 + (steam ? 0.9 : 0.75), z + hw], [x, y0 + 2.05, z + hw], [x, y0 + 2.05, z - hw]);
          }
          W.quad([-cw * 0.8, y0 + 0.9, z1 + 0.03], [cw * 0.8, y0 + 0.9, z1 + 0.03], [cw * 0.8, y0 + 2.05, z1 + 0.03], [-cw * 0.8, y0 + 2.05, z1 + 0.03]);
        }
        // the edge of the deck over this one, with its rail
        if (!top) {
          const fz0 = steam ? z0 - 1.6 : z0, fz1 = z1 + (steam ? 2.2 : 1.2);
          tbox(X, IDENT, -w, w, y1 - 0.12, y1 + 0.04, fz0, fz1, true, true);
          for (const s of [1, -1]) {
            for (const y of [0.55, 1.0]) tbox(R, IDENT, s * w - 0.05, s * w, y1 + y, y1 + y + 0.05, fz0, fz1, true, true);
            if (steam) for (let i = 0, m = 12; i <= m; i++) { const z = fz0 + ((fz1 - fz0) * i) / m; tbox(X, IDENT, s * w * 0.97 - 0.06, s * w * 0.97 + 0.06, y0, y1, z - 0.05, z + 0.05, true, false); }
          }
          for (const y of [0.55, 1.0]) tbox(R, IDENT, -w, w, y1 + y, y1 + y + 0.05, fz1 - 0.05, fz1, true, true);
        }
      }
      if (steam) {
        const y = g + 2 * dh;
        // the awning deck, the wheelhouse, the funnel and the paddle boxes
        tbox(X, IDENT, -w * 0.4, w * 0.4, y, y + 2.1, L * 0.1, L * 0.16, true, false);
        W.quad([-w * 0.36, y + 0.9, L * 0.16 + 0.02], [w * 0.36, y + 0.9, L * 0.16 + 0.02], [w * 0.36, y + 1.8, L * 0.16 + 0.02], [-w * 0.36, y + 1.8, L * 0.16 + 0.02]);
        turn(M, [[0.62, y - 0.1], [0.56, y + 4.6], [0.66, y + 4.62], [0.66, y + 4.9], [0.5, y + 4.9]], 10, 0, -L * 0.02);
        turn(R, [[0.63, y + 3.2], [0.62, y + 3.9]], 10, 0, -L * 0.02);
        for (const s of [1, -1]) {
          // half-round boxes over the wheels, amidships
          const Rr = 2.5, zc = -L * 0.02, m = 8, x0 = s * w, x1 = s * (w + 1.5);
          const p = (i: number, x: number, r = Rr): V => [x, 0.55 + Math.sin((i / m) * Math.PI) * r, zc - Math.cos((i / m) * Math.PI) * r];
          for (let i = 0; i < m; i++) {
            T.quad(p(i, x0), p(i + 1, x0), p(i + 1, x1), p(i, x1));
            T.tri(p(i, x1), p(i + 1, x1), [x1, 0.55, zc]);
            if (i % 2) D.tri(p(i, x1 + s * 0.02, Rr * 0.8), p(i + 1, x1 + s * 0.02, Rr * 0.8), [x1 + s * 0.02, 0.7, zc]);
          }
          T.quad([x0, 0.55, zc - Rr], [x1, 0.55, zc - Rr], [x1, 0.1, zc - Rr * 0.9], [x0, 0.1, zc - Rr * 0.9]);
          T.quad([x0, 0.55, zc + Rr], [x1, 0.55, zc + Rr], [x1, 0.1, zc + Rr * 0.9], [x0, 0.1, zc + Rr * 0.9]);
        }
      } else tbox(M, IDENT, -w * 1.005, w * 1.005, 0.0, 0.45, -L * 0.495, L * 0.38, true, false); // the dark band at the waterline
      add(b, T, wood);
      add(b, D, steam ? P.oak : P.concrete);
      add(b, X, tint(wood, 0.03));
      add(b, R, o?.trim ?? (steam ? P.reliefRed : P.steel));
      add(b, M, steam ? P.black : P.hajjBlue);
      add(b, W, P.windowDark);
    });
  });
}

// ------------------------------------------------------------------ lifting water

/** The counterweighted pole that lifts a bucket: two mud or timber posts, the pole, a lump of mud behind and a bucket over +Z. About 90 triangles. */
export function shaduf(b: Builder, at: At, rotY = 0, o?: { h?: number; reach?: number; drop?: number; color?: number; postColor?: number }) {
  const h = o?.h ?? 2.2, L = o?.reach ?? 3.2, drop = o?.drop ?? 1.6;
  b.group({ at, rotY }, () => {
    const Q = new Tris(), W = new Tris(), M = new Tris(), L0 = new Tris();
    for (const s of [1, -1]) turn(Q, [[0.2, 0], [0.13, h], [0, h + 0.03]], 5, s * 0.55, 0);
    limb(W, [-0.72, h - 0.08, 0], [0.72, h - 0.08, 0], 0.05, 0.05, 5);
    // the pole tips towards the water
    const a: V = [0, h + L * 0.24, -L * 0.52], e: V = [0, h - L * 0.18, L * 0.66];
    limb(W, a, e, 0.065, 0.035, 5);
    surf(M, 3, 6, (i) => [[0.12, 0.3, 0.26, 0][i], [-0.42, -0.2, 0.14, 0.26][i]], a[0], a[2], a[1]);
    const y = Math.max(-1.2, e[1] - drop);
    limb(L0, e, [0, y + 0.28, e[2]], 0.014, 0.014, 3);
    turn(L0, [[0.1, y], [0.2, y + 0.28], [0.17, y + 0.28], [0, y + 0.1]], 7, 0, e[2]);
    add(b, Q, o?.postColor ?? P.nileMud);
    add(b, W, o?.color ?? P.palmLog);
    add(b, M, P.nileMud);
    add(b, L0, P.oakDark);
  });
}

/** A dromedary's, ass's or buffalo's body shares this: a barrel through rings [z, y, half-width, half-height]. */
function barrel(T: Tris, R: [number, number, number, number][], f: (x: number, y: number, z: number) => V, segs = 6) {
  const p = ([z, y, w, h]: [number, number, number, number], k: number) => f(Math.sin(((k + 0.5) / segs) * TAU) * w, y + Math.cos(((k + 0.5) / segs) * TAU) * h, z);
  for (let i = 0; i + 1 < R.length; i++) for (let k = 0; k < segs; k++) T.quad(p(R[i], k), p(R[i], k + 1), p(R[i + 1], k + 1), p(R[i + 1], k));
  for (const r of [R[0], R[R.length - 1]]) for (let k = 1; k + 1 < segs; k++) T.tri(p(r, 0), p(r, k), p(r, k + 1));
}

/**
 * A water wheel turned by an ox: from about the 3rd century BC to the pumps of the 1960s. The upright wheel
 * with its pots hangs in a brick-lined pit in front (+Z); the toothed wheel lies flat behind, and the ox walks a
 * circle of radius `r` (default 2.9) round it. `iron` gives the scoop wheel and iron gears of about 1900. About 750 triangles.
 */
export function saqiya(b: Builder, at: At, rotY = 0, o?: { r?: number; iron?: boolean; ox?: boolean; color?: number; brick?: number; track?: number }) {
  const r = o?.r ?? 2.9, iron = o?.iron ?? false, wc = o?.color ?? (iron ? tint(P.iron, 0.12) : P.palmLog), br = o?.brick ?? P.mudBrickEgypt;
  b.group({ at, rotY }, () => {
    const B0 = new Tris(), W = new Tris(), K = new Tris(), G = new Tris(), D = new Tris(), H = new Tris();
    turn(G, [[0, 0.06], [r * 1.24, 0.06], [r * 1.3, 0]], 18);
    turn(G, [[r * 0.8, 0.09], [r * 1.12, 0.09]], 18);
    // the pit: four low walls round a dark mouth, over the edge of the walking circle
    const pz = r * 1.75, hx = 1.32, hz = 0.5, t = 0.3, ph = 0.55;
    for (const [x0, x1, z0, z1] of [[-hx - t, hx + t, -hz - t, -hz], [-hx - t, hx + t, hz, hz + t], [-hx - t, -hx, -hz, hz], [hx, hx + t, -hz, hz]]) tbox(B0, IDENT, x0, x1, 0, ph, pz + z0, pz + z1, true, false);
    D.quad([-hx, 0.1, pz - hz], [hx, 0.1, pz - hz], [hx, 0.1, pz + hz], [-hx, 0.1, pz + hz]);
    // the big wheel turns across the pit, its axle running back under the ox's path
    const wr = 1.2, wy = iron ? 1.05 : 1.15;
    const w0 = new Tris();
    if (iron) {
      // a hollow drum of scoops
      wheel(w0, 0, 0, 0, wr, 0.42, 0, 16);
    } else {
      wheel(w0, -0.2, 0, 0, wr, 0.07, 6, 12);
      wheel(w0, 0.2, 0, 0, wr, 0.07, 6, 12);
      // the pots, tied to the rim mouth forward
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * TAU, f = (u: number, v: number, x: number): V => [x, Math.cos(a) * (wr + v) - Math.sin(a) * u, Math.sin(a) * (wr + v) + Math.cos(a) * u];
        for (let k = 0; k < 5; k++) {
          const c = (j: number, rr: number): V2 => [Math.sin((j / 5) * TAU) * rr, Math.cos((j / 5) * TAU) * rr];
          const [x0, y0] = c(k, 0.13), [x1, y1] = c(k + 1, 0.13);
          K.quad(f(-0.16, y0 * 0.6, x0 * 0.6), f(-0.16, y1 * 0.6, x1 * 0.6), f(0.1, y1, x1), f(0.1, y0, x0));
          K.tri(f(-0.16, y0 * 0.6, x0 * 0.6), f(-0.16, y1 * 0.6, x1 * 0.6), f(-0.24, 0, 0));
        }
      }
    }
    // turned so that the axle lies along Z; the wheel stands across it
    const spin = (T: Tris, S: Tris) => { for (let i = 0; i < S.p.length; i += 3) T.p.push(S.p[i + 2], S.p[i + 1] + wy, pz + S.p[i]); };
    spin(W, w0);
    const pots = new Tris();
    spin(pots, K);
    limb(W, [0, wy, pz + hz + t * 0.5], [0, wy, r * 0.35], 0.07, 0.07, 6);
    // the small upright cog on the inner end of the axle, and the large flat one on its post
    const cog = new Tris(), cr = r * 0.2;
    wheel(cog, 0, 0, 0, cr, 0.08, iron ? 6 : 0, 10);
    for (let i = 0; i < cog.p.length; i += 3) W.p.push(cog.p[i + 2], cog.p[i + 1] + wy, r * 0.36 + cog.p[i]);
    const gy = wy + cr + 0.02, gr = r * 0.36;
    turn(W, [[gr * 0.82, gy], [gr, gy], [gr, gy + 0.09], [gr * 0.82, gy + 0.09], [gr * 0.82, gy]], 14);
    for (const a of [0.3, 0.3 + Math.PI / 2]) limb(W, [Math.sin(a) * gr * 0.9, gy + 0.05, Math.cos(a) * gr * 0.9], [-Math.sin(a) * gr * 0.9, gy + 0.05, -Math.cos(a) * gr * 0.9], 0.045, 0.045, 4);
    for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU; limb(W, [Math.sin(a) * gr * 0.93, gy - 0.12, Math.cos(a) * gr * 0.93], [Math.sin(a) * gr * 0.93, gy, Math.cos(a) * gr * 0.93], 0.03, 0.03, 3); }
    for (const z of [-hz - t / 2, hz + t / 2]) tbox(B0, IDENT, -0.2, 0.2, ph, wy - 0.02, pz + z - 0.12, pz + z + 0.12, true, false); // the two blocks the axle turns on
    limb(W, [0, 0, 0], [0, gy + 0.75, 0], 0.11, 0.08, 6);
    // the beam over the top, on two pillars outside the ox's path
    const px = r * 1.22;
    for (const s of [1, -1]) turn(B0, [[0.32, 0], [0.24, gy + 0.7], [0, gy + 0.72]], 4, s * px, 0);
    limb(W, [-px, gy + 0.78, 0], [px, gy + 0.78, 0], iron ? 0.06 : 0.1, iron ? 0.06 : 0.1, 6);
    // the draught pole and the ox at the end of it
    const a0 = -2.3, f = frame([Math.sin(a0) * r, 0.08, Math.cos(a0) * r], a0 + Math.PI / 2);
    limb(W, [0, gy + 0.35, 0], f(0, 1.05, 0.45), 0.06, 0.045, 5);
    if (o?.ox !== false) {
      const O = new Tris();
      zebu(O, H, f, false);
      add(b, O, 0x9c6f4c);
      add(b, H, 0x8f8474);
      tbox(W, f, -0.55, 0.55, 1.42, 1.5, 0.42, 0.5, true, true);
    }
    add(b, G, o?.track ?? tint(P.floodSilt, 0.14));
    add(b, B0, br);
    add(b, D, P.black, DARK);
    add(b, W, wc);
    add(b, pots, P.terracotta);
  });
}

/** Porous water jars: 'zir' stands of `n` tall jars in a timber or masonry frame, or 'ballas' jars from the potteries near Qena stacked on their sides. About 60 triangles a jar standing, 20 stacked. */
export function waterJars(b: Builder, at: At, rotY = 0, o?: { kind?: 'zir' | 'ballas'; n?: number; color?: number; standColor?: number; roof?: boolean }) {
  return b.loose(() => {
    const kind = o?.kind ?? 'zir', n = o?.n ?? (kind === 'zir' ? 3 : 10);
    b.group({ at, rotY }, () => {
      const J = new Tris(), S = new Tris(), D = new Tris();
      if (kind === 'zir') {
        const s = 0.62;
        for (let i = 0; i < n; i++) turn(J, [[0.03, 0.18], [0.2, 0.46], [0.25, 0.78], [0.2, 0.98], [0.14, 1.04], [0.17, 1.12], [0.12, 1.12]], 8, (i - (n - 1) / 2) * s, 0);
        const X = (n * s) / 2 + 0.08;
        tbox(S, IDENT, -X, X, 0, 0.14, -0.36, 0.36, true, false);
        for (const z of [0.29, -0.33]) tbox(S, IDENT, -X, X, 0.62, 0.7, z, z + 0.05, true, true);
        for (const x of [-X, X - 0.07]) for (const z of [0.28, -0.34]) tbox(S, IDENT, x, x + 0.07, 0.1, o?.roof ? 1.9 : 0.72, z, z + 0.07, true, false);
        if (o?.roof) tprism(S, (u, v, x) => [x, v, u], [[0.55, 1.82], [0.55, 1.88], [-0.45, 2.02], [-0.45, 1.96]], -X - 0.15, X + 0.15);
      } else {
        // stacked like shot, their mouths to the front
        let left = n, base = Math.ceil((Math.sqrt(8 * n + 1) - 1) / 2), row = 0;
        while (left > 0 && base > 0) {
          for (let i = 0; i < Math.min(base, left); i++) {
            const x = (i - (base - 1) / 2) * 0.42, y = 0.21 + row * 0.36;
            const p = (z: number, r: number, k: number): V => [x + Math.sin(((k + 0.5) / 6) * TAU) * r, y + Math.cos(((k + 0.5) / 6) * TAU) * r, z];
            const pr: V2[] = [[-0.3, 0.05], [-0.08, 0.2], [0.17, 0.15], [0.3, 0.09]];
            for (let k = 0; k < 6; k++) {
              for (let j = 0; j + 1 < pr.length; j++) J.quad(p(pr[j][0], pr[j][1], k), p(pr[j][0], pr[j][1], k + 1), p(pr[j + 1][0], pr[j + 1][1], k + 1), p(pr[j + 1][0], pr[j + 1][1], k));
              if (k > 0 && k < 5) D.tri(p(0.295, 0.075, 0), p(0.295, 0.075, k), p(0.295, 0.075, k + 1));
            }
          }
          left -= base;
          base -= 1;
          row += 1;
        }
      }
      add(b, J, o?.color ?? (kind === 'zir' ? P.terracotta : P.mudBrickPale));
      add(b, S, o?.standColor ?? P.palmLog);
      add(b, D, P.black, DARK);
    });
  });
}

// ------------------------------------------------------------------ beasts

/** Four legs under a body: at (±x, y) and the two z, with a knee a little out of line. */
function legs(T: Tris, y: number, x: number, zs: [number, number], r: number, foot = 0) {
  for (const s of [1, -1]) zs.forEach((z, i) => {
    const step = (s > 0 ? 1 : -1) * (i ? 1 : -1) * r * 1.1;
    limb(T, [s * x, y, z], [s * x, y * 0.46, z + step * 0.5], r * 1.35, r * 0.85, 4);
    limb(T, [s * x, y * 0.46, z + step * 0.5], [s * x, foot, z + step], r * 0.8, r * 0.75, 4);
  });
}

/** An ass, 1.1 m at the shoulder. `panniers` hangs a load on each side: true (baskets) or its colour. About 130 triangles. */
export function donkey(b: Builder, at: At, rotY: number, o?: { panniers?: boolean | number; color?: number; saddle?: number }) {
  return b.loose(() => {
    const c = o?.color ?? 0x8c857c;
    b.group({ at, rotY }, () => {
      const T = new Tris(), H = new Tris(), L = new Tris(), S = new Tris();
      barrel(T, [[-0.62, 0.88, 0.1, 0.14], [-0.5, 0.86, 0.2, 0.23], [0, 0.82, 0.24, 0.24], [0.4, 0.88, 0.18, 0.22], [0.52, 0.98, 0.1, 0.15]], IDENT);
      legs(T, 0.78, 0.13, [-0.46, 0.38], 0.055);
      limb(T, [0, 0.96, 0.44], [0, 1.24, 0.7], 0.13, 0.09, 5);
      limb(T, [0, 1.3, 0.66], [0, 1.06, 0.98], 0.115, 0.065, 5);
      for (const s of [1, -1]) T.tri([s * 0.03, 1.3, 0.68], [s * 0.1, 1.3, 0.66], [s * 0.11, 1.58, 0.6]);
      limb(H, [0, 0.98, 0.42], [0, 1.36, 0.66], 0.05, 0.03, 3); // the dark mane
      limb(H, [0, 0.92, -0.62], [0, 0.42, -0.7], 0.03, 0.045, 3);
      if (o?.panniers) {
        for (const s of [1, -1]) tprism(L, (u, v, w) => [s * (0.22 + w), v, u], [[-0.3, 1.02], [0.3, 1.02], [0.24, 0.5], [-0.24, 0.5]], 0, 0.27);
      }
      if (o?.panniers || o?.saddle !== undefined) tprism(S, (u, v, z) => [u, v, z], [[-0.27, 0.9], [-0.14, 1.09], [0.14, 1.09], [0.27, 0.9]], -0.28, 0.26);
      add(b, T, c);
      add(b, H, tint(c, -0.2));
      add(b, L, typeof o?.panniers === 'number' ? o.panniers : P.reedMat);
      add(b, S, o?.saddle ?? P.reliefRed);
    });
  });
}

/** A dromedary, 1.95 m to the top of the hump; `kneeling` lies on its folded legs. `load`: true (sacks) or its colour. About 190 triangles. In Egypt a common beast of burden only from the later first millennium BC. */
export function camel(b: Builder, at: At, rotY: number, o?: { kneeling?: boolean; load?: boolean | number; color?: number; saddle?: number }) {
  return b.loose(() => {
    const c = o?.color ?? 0xb8935f, dn = o?.kneeling ? 0.98 : 0;
    b.group({ at, rotY }, () => {
      const T = new Tris(), H = new Tris(), L = new Tris(), S = new Tris();
      const f = (x: number, y: number, z: number): V => [x, y - dn, z];
      barrel(T, [[-0.85, 1.36, 0.1, 0.14], [-0.68, 1.36, 0.23, 0.24], [-0.1, 1.32, 0.31, 0.33], [0.42, 1.34, 0.26, 0.31], [0.66, 1.42, 0.13, 0.18]], f);
      barrel(T, [[-0.42, 1.52, 0.08, 0.06], [-0.2, 1.62, 0.17, 0.24], [0.02, 1.7, 0.17, 0.26], [0.26, 1.6, 0.12, 0.14]], f); // the hump
      if (o?.kneeling) {
        for (const s of [1, -1]) {
          limb(T, [s * 0.24, 0.3, 0.4], [s * 0.26, 0.09, 0.82], 0.11, 0.08, 4);
          limb(T, [s * 0.26, 0.08, 0.82], [s * 0.26, 0.07, 0.3], 0.075, 0.07, 4);
          limb(T, [s * 0.26, 0.34, -0.55], [s * 0.32, 0.1, -0.1], 0.13, 0.08, 4);
          limb(T, [s * 0.32, 0.08, -0.1], [s * 0.32, 0.07, -0.75], 0.075, 0.07, 4);
        }
      } else legs(T, 1.24, 0.17, [-0.62, 0.42], 0.07);
      // a neck that dips and rises, and the long head held level
      limb(T, f(0, 1.4, 0.6), f(0, 1.34, 0.98), 0.17, 0.12, 5);
      limb(T, f(0, 1.34, 0.98), f(0, 2.0, 1.34), 0.12, 0.085, 5);
      limb(T, f(0, 2.05, 1.24), f(0, 1.95, 1.7), 0.11, 0.06, 5);
      limb(H, f(0, 1.4, -0.84), f(0, 0.95, -0.92), 0.025, 0.04, 3);
      if (o?.load) {
        for (const s of [1, -1]) tprism(L, (u, v, w) => f(s * (0.3 + w), v, u), [[-0.56, 1.3], [-0.42, 1.72], [0.3, 1.72], [0.44, 1.3], [0.3, 1.0], [-0.42, 1.0]], 0, 0.36);
      }
      if (o?.load || o?.saddle !== undefined) {
        tprism(S, (u, v, z) => f(u, v, z), [[-0.36, 1.5], [-0.2, 1.8], [0.2, 1.8], [0.36, 1.5]], -0.5, 0.36);
        for (const z of [-0.36, 0.22]) limb(S, f(0, 1.78, z), f(0, 2.1, z), 0.035, 0.03, 4);
      }
      add(b, T, c);
      add(b, H, tint(c, -0.15));
      add(b, L, typeof o?.load === 'number' ? o.load : P.linenSail);
      add(b, S, o?.saddle ?? P.reliefRed);
    });
  });
}

/** A water buffalo, dark, low-headed, its horns swept back; `lying` wallows (set it in water). In Egypt from the early Middle Ages. About 130 triangles. */
export function buffalo(b: Builder, at: At, rotY: number, o?: { lying?: boolean; color?: number }) {
  return b.loose(() => {
    const c = o?.color ?? 0x4a4543, dn = o?.lying ? 0.62 : 0;
    b.group({ at, rotY }, () => {
      const T = new Tris(), H = new Tris(), f = (x: number, y: number, z: number): V => [x, y - dn, z];
      barrel(T, [[-0.98, 1.05, 0.14, 0.18], [-0.82, 1.02, 0.33, 0.33], [-0.1, 0.94, 0.4, 0.4], [0.5, 1.0, 0.33, 0.37], [0.76, 1.05, 0.18, 0.24]], f);
      if (!o?.lying) legs(T, 0.86, 0.23, [-0.7, 0.5], 0.09);
      limb(T, f(0, 1.08, 0.7), f(0, 1.1, 1.05), 0.2, 0.15, 5);
      limb(T, f(0, 1.18, 1.0), f(0, 0.92, 1.42), 0.16, 0.1, 5);
      for (const s of [1, -1]) {
        limb(H, f(s * 0.1, 1.27, 1.02), f(s * 0.36, 1.26, 0.86), 0.055, 0.045, 4);
        limb(H, f(s * 0.36, 1.26, 0.86), f(s * 0.3, 1.38, 0.62), 0.045, 0.012, 4);
      }
      limb(H, f(0, 1.05, -0.98), f(0, 0.55, -1.02), 0.03, 0.05, 3);
      add(b, T, c);
      add(b, H, tint(c, 0.12));
    });
  });
}

// ------------------------------------------------------------------ trees

/** The branching palm of Upper Egypt: the trunk forks, and forks again, each limb ending in a tuft of fans. h 6 to 12 m. About 300 triangles. */
export function doumPalm(b: Builder, h: number, at: At, o?: { seed?: number; rotY?: number }) {
  return b.lasting(() => {
    const rnd = mulberry32((o?.seed ?? 1) * 71 + 5);
    b.group({ at, rotY: o?.rotY ?? rnd() * 6 }, () => {
      const T = new Tris(), F = new Tris(), r = h * 0.024;
      const tuft = (p: V, k: number) => {
        const n = 11;
        for (let i = 0; i < n; i++) {
          // a stiff stalk and a pleated fan of five blades
          const a = i * 2.4 + k, up = 1.15 - 1.5 * (i / n), f = frame(p, a), L = h * 0.17;
          const z = Math.cos(up) * L * 0.55, y = Math.sin(up) * L * 0.55;
          F.tri(f(-0.02, 0, 0), f(0.02, 0, 0), f(0, y, z));
          const g = (j: number): V => { const e = (j / 4 - 0.5) * 2.1, c = Math.cos(e) * L * 0.6, s = Math.sin(e) * L * 0.5; return f(s, y + Math.sin(up - 0.35) * c - (j % 2 ? L * 0.07 : 0), z + Math.cos(up - 0.35) * c); };
          for (let j = 0; j < 4; j++) F.tri(f(0, y, z), g(j), g(j + 1));
        }
      };
      const fork = (p: V, dir: number, lean: number, len: number, rr: number, depth: number) => {
        const q0: V = [p[0] + Math.sin(dir) * Math.sin(lean) * len, p[1] + Math.cos(lean) * len, p[2] + Math.cos(dir) * Math.sin(lean) * len];
        limb(T, p, q0, rr, rr * 0.8, 5);
        if (depth === 0) {
          tuft(q0, rnd() * 6);
          return;
        }
        for (const s of [0, Math.PI]) fork(q0, dir + s + 0.9 + rnd() * 0.4, 0.42 + rnd() * 0.16, len * (0.72 + rnd() * 0.16), rr * 0.8, depth - 1);
      };
      fork([0, 0, 0], 0, 0.04, h * 0.38, r, 2);
      add(b, T, tint(P.bark, 0.05));
      add(b, F, mix(P.olive, P.leaf, 0.45));
    });
  });
}

/** The sycamore fig: a short thick trunk, wide low limbs and a dense dark crown broader than it is high. h 7 to 12 m. About 260 triangles. */
export function sycamoreFig(b: Builder, h: number, at: At, o?: { seed?: number; rotY?: number; color?: number }) {
  return b.lasting(() => {
    const rnd = mulberry32((o?.seed ?? 1) * 39 + 13), col = o?.color ?? mix(P.leafDark, P.leaf, 0.3);
    b.group({ at, rotY: o?.rotY ?? rnd() * 6 }, () => {
      const T = new Tris(), r = h * 0.05;
      limb(T, [0, 0, 0], [0, h * 0.12, 0], r * 1.7, r * 1.1, 7);
      limb(T, [0, h * 0.12, 0], [0, h * 0.28, 0], r * 1.1, r, 7);
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * TAU + rnd() * 0.4, L = h * 0.34;
        limb(T, [Math.sin(a) * r * 0.4, h * 0.22, Math.cos(a) * r * 0.4], [Math.sin(a) * L, h * (0.46 + rnd() * 0.06), Math.cos(a) * L], r * 0.6, r * 0.25, 4);
      }
      add(b, T, tint(P.bark, 0.12));
      b.blob(h * 0.31, col, { at: [0, h * 0.68, 0], stretch: [1.2, 0.78, 1.2] });
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * TAU + rnd() * 0.5, d = h * 0.33;
        b.blob(h * (0.2 + rnd() * 0.04), tint(col, (rnd() - 0.5) * 0.05), { at: [Math.sin(a) * d, h * (0.54 + rnd() * 0.08), Math.cos(a) * d], stretch: [1.15, 0.78, 1.15], rotY: rnd() * 6 });
      }
    });
  });
}

/** The Nile acacia: a leaning, crooked trunk and thin flat clouds of grey-green leaf, with the sky between them. h 5 to 10 m. About 250 triangles. */
export function acacia(b: Builder, h: number, at: At, o?: { seed?: number; rotY?: number; color?: number }) {
  return b.lasting(() => {
    const rnd = mulberry32((o?.seed ?? 1) * 91 + 17), col = o?.color ?? mix(P.leaf, P.olive, 0.45);
    b.group({ at, rotY: o?.rotY ?? rnd() * 6 }, () => {
      const T = new Tris(), r = h * 0.026, k: V = [h * 0.05, h * 0.3, 0];
      limb(T, [0, 0, 0], k, r * 1.4, r, 5);
      const n = 5;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU + rnd() * 0.5, L = h * (0.24 + rnd() * 0.12), y = h * (0.6 + rnd() * 0.26);
        const e: V = [k[0] + Math.sin(a) * L, y, Math.cos(a) * L];
        limb(T, k, [k[0] + Math.sin(a) * L * 0.35, h * 0.5, Math.cos(a) * L * 0.35], r * 0.7, r * 0.5, 4);
        limb(T, [k[0] + Math.sin(a) * L * 0.35, h * 0.5, Math.cos(a) * L * 0.35], e, r * 0.5, r * 0.2, 4);
        b.blob(h * (0.15 + rnd() * 0.05), tint(col, (rnd() - 0.5) * 0.05), { at: [e[0], y, e[2]], stretch: [1.35, 0.5, 1.35], rotY: rnd() * 6 });
      }
      add(b, T, tint(P.oakDark, 0.04));
    });
  });
}

/** Tamarisk: a feathery grey-green bush of many stems, h 2 to 5 m, for the desert edge and canal banks. About 90 triangles. */
export function tamarisk(b: Builder, h: number, at: At, o?: { seed?: number; rotY?: number; color?: number }) {
  return b.lasting(() => {
    const rnd = mulberry32((o?.seed ?? 1) * 47 + 29), col = o?.color ?? mix(P.olive, P.leafDark, 0.3);
    b.group({ at, rotY: o?.rotY ?? rnd() * 6 }, () => {
      const T = new Tris(), F = new Tris();
      for (let i = 0; i < 9; i++) {
        // each stem a drooping plume
        const a = i * 2.4, L = h * (0.75 + rnd() * 0.3), out = 0.18 + 0.5 * (i / 9), f = frame([0, 0, 0], a);
        const p1: V2 = [Math.sin(out) * L * 0.5, Math.cos(out) * L * 0.55], p2: V2 = [Math.sin(out) * L * 1.05, Math.cos(out) * L * 0.95];
        limb(T, [0, 0, 0], f(0, p1[1], p1[0]), h * 0.018, h * 0.009, 3);
        const w = h * 0.1;
        for (const s of [1, -1]) {
          F.quad(f(0, p1[1] * 0.55, p1[0] * 0.55), f(s * w, p1[1] * 0.95, p1[0] * 1.15), f(s * w * 0.8, p2[1] * 0.86, p2[0]), f(0, p2[1], p2[0] * 0.95));
          F.quad(f(0, p1[1] * 0.55, p1[0] * 0.55), f(s * w, p1[1] * 0.75, p1[0] * 0.8), f(s * w * 0.7, p2[1] * 0.72, p2[0] * 1.02), f(0, p2[1], p2[0] * 0.95));
        }
      }
      add(b, T, P.oakDark);
      add(b, F, col);
    });
  });
}

// ------------------------------------------------------------------ statues, without features

/** A recumbent lion with a headcloth on a plinth, `len` long, looking to local +Z: masses only, no face. About 110 triangles. `head: 'ram'` gives a blunt horned block. */
export function sphinx(b: Builder, len: number, at: At, rotY = 0, o?: { color?: number; plinth?: number | false; plinthColor?: number; band?: number; head?: 'cloth' | 'ram' }) {
  return b.lasting(() => {
    const L = len, c = o?.color ?? P.silsilaSandstone;
    b.group({ at, rotY }, () => {
      const T = new Tris(), K = new Tris(), H = new Tris(), S = new Tris();
      const ph = o?.plinth === false ? 0 : (o?.plinth ?? L * 0.18), w = L * 0.13;
      if (ph) tbox(K, IDENT, -L * 0.18, L * 0.18, 0, ph, -L * 0.5, L * 0.5, true, false);
      const f = frame([0, ph, 0], 0);
      // the body, higher at haunch and shoulder; the paws stretched out in front
      const R: [number, number, number][] = [[-0.47, 0.6, 0.14], [-0.4, 0.98, 0.24], [-0.26, 1, 0.265], [-0.05, 0.84, 0.235], [0.1, 0.94, 0.28], [0.19, 0.8, 0.27]];
      const p = ([z, k, h]: [number, number, number], j: number): V => {
        const g: V2 = ([[-1, 0], [-1, 0.6], [-0.55, 1], [0.55, 1], [1, 0.6], [1, 0]] as V2[])[j];
        return f(g[0] * w * k, g[1] * h * L, z * L);
      };
      for (let i = 0; i + 1 < R.length; i++) for (let j = 0; j < 5; j++) T.quad(p(R[i], j), p(R[i], j + 1), p(R[i + 1], j + 1), p(R[i + 1], j));
      for (const r of [R[0], R[R.length - 1]]) for (let j = 1; j < 5; j++) T.tri(p(r, 0), p(r, j), p(r, j + 1));
      for (const s of [1, -1]) {
        tbox(T, f, s > 0 ? w * 0.35 : -w * 1.02, s > 0 ? w * 1.02 : -w * 0.35, 0, L * 0.075, L * 0.1, L * 0.47, false, false);
        tprism(T, (u, v, x) => f(s * (w * 0.8 + x), v, u), [[-L * 0.45, 0], [-L * 0.16, 0], [-L * 0.2, L * 0.15], [-L * 0.34, L * 0.2], [-L * 0.44, L * 0.12]], 0, w * 0.3);
      }
      const hy = L * 0.27, hz = L * 0.16;
      if (o?.head === 'ram') {
        tprism(H, (u, v, x) => f(x, hy + v, hz + u), [[-L * 0.09, -L * 0.04], [L * 0.05, -L * 0.04], [L * 0.2, L * 0.05], [L * 0.19, L * 0.11], [L * 0.02, L * 0.2], [-L * 0.09, L * 0.17]], -L * 0.058, L * 0.058);
        for (const s of [1, -1]) for (let i = 0; i < 6; i++) {
          const q0 = (k: number): V => { const a = 0.4 + (k / 6) * 4.6; return f(s * L * 0.082, hy + L * 0.1 + Math.cos(a) * L * 0.058, hz - Math.sin(a) * L * 0.058 + L * 0.02); };
          limb(S, q0(i), q0(i + 1), L * 0.018, L * 0.016, 4);
        }
      } else {
        // the block of the head, inside the cloth that spreads to the shoulders in two lappets
        tprism(H, (u, v, z) => f(u, hy + v, hz + z), [[-L * 0.052, 0], [L * 0.052, 0], [L * 0.056, L * 0.13], [-L * 0.056, L * 0.13]], -L * 0.02, L * 0.085);
        tprism(S, (u, v, z) => f(u, hy + v, hz + z), [[-L * 0.105, -L * 0.03], [L * 0.105, -L * 0.03], [L * 0.1, L * 0.06], [L * 0.068, L * 0.145], [L * 0.04, L * 0.165], [-L * 0.04, L * 0.165], [-L * 0.068, L * 0.145], [-L * 0.1, L * 0.06]], -L * 0.075, L * 0.045);
        for (const s of [1, -1]) tprism(S, (u, v, z) => f(s * u, hy + v, hz + z), [[L * 0.045, -L * 0.11], [L * 0.085, -L * 0.11], [L * 0.1, L * 0.02], [L * 0.058, L * 0.02]], L * 0.03, L * 0.075);
      }
      add(b, K, o?.plinthColor ?? tint(c, -0.03));
      add(b, T, c);
      add(b, H, c);
      add(b, S, o?.band ?? tint(c, 0.03));
    });
  });
}

/** A royal colossus h high with its throne or base: 'seated' with hands on knees, or 'standing' against a back pillar, one foot forward. Masses only, no features. About 130 triangles. */
export function colossus(b: Builder, h: number, at: At, rotY = 0, o?: { pose?: 'seated' | 'standing'; color?: number; band?: number; crown?: boolean; baseColor?: number }) {
  return b.lasting(() => {
    const c = o?.color ?? P.silsilaSandstone, seated = (o?.pose ?? 'seated') === 'seated';
    b.group({ at, rotY }, () => {
      const T = new Tris(), K = new Tris(), S = new Tris();
      const crown = o?.crown ?? false, u = (h * (crown ? 0.86 : 1)) / 10; // ten parts of the figure's height
      const bx = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, t = 0, back = true) => {
        // a block narrowing by t at the head
        const X = (x: number) => x - Math.sign(x) * t;
        const a: V[] = [[x0, y0, z1], [x1, y0, z1], [x1, y0, z0], [x0, y0, z0]], d: V[] = [[X(x0), y1, z1 - t], [X(x1), y1, z1 - t], [X(x1), y1, z0 + t * 0.4], [X(x0), y1, z0 + t * 0.4]];
        const s = (v: V): V => [v[0] * u, v[1] * u, v[2] * u];
        for (let i = 0; i < 4; i++) if (back || i !== 2) T.quad(s(a[i]), s(a[(i + 1) % 4]), s(d[(i + 1) % 4]), s(d[i]));
        T.quad(s(d[0]), s(d[1]), s(d[2]), s(d[3]));
      };
      const wd = seated ? 1.55 : 1.3;
      tbox(K, IDENT, -wd * 1.15 * u, wd * 1.15 * u, 0, 0.7 * u, -1.9 * u, (seated ? 2.4 : 1.5) * u, true, false);
      let hip: number;
      if (seated) {
        bx(-wd, wd, 0.7, 3.6, -1.7, 0.75); // the throne, with its low back
        bx(-wd * 0.86, wd * 0.86, 3.6, 4.6, -1.7, -1.25);
        for (const s of [1, -1]) {
          bx(s > 0 ? 0.12 : -1.2, s > 0 ? 1.2 : -0.12, 0.7, 3.9, 0.95, 1.9, 0.06); // shins
          bx(s > 0 ? 0.12 : -1.2, s > 0 ? 1.2 : -0.12, 0.7, 1.05, 1.9, 2.3, 0.05); // feet
          bx(s > 0 ? 0.1 : -1.24, s > 0 ? 1.24 : -0.1, 3.55, 4.55, -1.2, 1.9, 0.06); // thighs
          bx(s > 0 ? 1.05 : -1.62, s > 0 ? 1.62 : -1.05, 4.5, 7.2, -0.9, -0.1, 0.06); // upper arms
          bx(s > 0 ? 0.55 : -1.3, s > 0 ? 1.3 : -0.55, 4.5, 4.95, -0.4, 1.7, 0.04); // forearms along the thighs
        }
        hip = 4.4;
      } else {
        bx(-0.9, 0.9, 0.7, 8.6, -1.6, -0.9); // the back pillar
        for (const s of [1, -1]) {
          const z = s > 0 ? 0.55 : -0.25; // the left foot forward (seen from the front, on the right)
          bx(s > 0 ? 0.06 : -0.9, s > 0 ? 0.9 : -0.06, 0.7, 4.0, z - 0.75, z + 0.3, 0.05);
          bx(s > 0 ? 0.06 : -0.86, s > 0 ? 0.86 : -0.06, 0.7, 1.05, z + 0.3, z + 0.85, 0.04);
          bx(s > 0 ? 1.12 : -1.6, s > 0 ? 1.6 : -1.12, 3.6, 7.3, -0.75, 0.0, 0.06); // arms straight down
        }
        bx(-1.05, 1.05, 3.4, 4.9, -0.9, 0.55, 0.12); // the kilt
        hip = 4.7;
      }
      const zc = seated ? -0.55 : -0.4;
      const s2 = (v: V): V => [v[0] * u, v[1] * u, (v[2] + zc) * u];
      // the trunk widens from the waist to the shoulders
      const Q = (y: number, w: number, z0: number, z1: number): V[] => [[-w, y, z1], [w, y, z1], [w, y, z0], [-w, y, z0]].map((v) => s2(v as V));
      const rows = [Q(hip, 0.88, -0.6, 0.5), Q(hip + 1.4, 0.95, -0.6, 0.55), Q(7.0, 1.4, -0.6, 0.62), Q(7.45, 1.3, -0.55, 0.4), Q(7.6, 0.5, -0.5, 0.25)];
      for (let i = 0; i + 1 < rows.length; i++) for (let j = 0; j < 4; j++) T.quad(rows[i][j], rows[i][(j + 1) % 4], rows[i + 1][(j + 1) % 4], rows[i + 1][j]);
      // the head as a plain block, and the headcloth spreading to the shoulders
      tprism(T, (x, y, z) => s2([x, y, z]), [[-0.46, 7.6], [0.46, 7.6], [0.52, 9.2], [-0.52, 9.2]], -0.35, 0.66);
      tprism(S, (x, y, z) => s2([x, y, z]), [[-1.05, 7.5], [1.05, 7.5], [1.0, 8.4], [0.66, 9.4], [0.4, 9.72], [-0.4, 9.72], [-0.66, 9.4], [-1.0, 8.4]], -0.68, 0.3);
      for (const s of [1, -1]) tprism(S, (x, y, z) => s2([s * x, y, z]), [[0.42, 6.5], [0.86, 6.5], [1.0, 7.9], [0.55, 7.9]], 0.42, 0.72);
      if (crown) turn(S, [[0.62 * u, 9.6 * u], [0.66 * u, 10.1 * u], [0.5 * u, 11.0 * u], [0.24 * u, 11.35 * u], [0.3 * u, 11.62 * u], [0, 11.7 * u]], 8, 0, (zc - 0.1) * u);
      else tbox(S, IDENT, -0.14 * u, 0.14 * u, 9.1 * u, 9.6 * u, (zc + 0.28) * u, (zc + 0.46) * u, false, true);
      add(b, K, o?.baseColor ?? tint(c, -0.03));
      add(b, T, c);
      add(b, S, o?.band ?? tint(c, 0.03));
    });
  });
}

// ------------------------------------------------------------------ the modern street and the dig

/** A dish on its bracket, `r` across half (default 0.42), tilted up toward local +Z: turn it to the south-east. `at` is the foot of its post. About 45 triangles. */
export function satelliteDish(b: Builder, at: At, rotY = 0, o?: { r?: number; h?: number; color?: number }) {
  const r = o?.r ?? 0.42, h = o?.h ?? 0.7, segs = 10, tilt = 0.75;
  b.group({ at, rotY }, () => {
    const D = new Tris(), S = new Tris();
    // the bowl's own frame looks up along +Z by `tilt`
    const f = (x: number, y: number, z: number): V => [x, h + Math.cos(tilt) * y + Math.sin(tilt) * z, 0.08 - Math.sin(tilt) * y + Math.cos(tilt) * z];
    const p = (k: number, i: number): V => { const a = (k / segs) * TAU, rr = (r * i) / 2; return f(Math.sin(a) * rr, Math.cos(a) * rr, (rr * rr) / (r * 3.2)); };
    for (let k = 0; k < segs; k++) {
      D.tri(p(k, 1), p(k + 1, 1), p(0, 0));
      D.quad(p(k, 1), p(k + 1, 1), p(k + 1, 2), p(k, 2));
    }
    limb(S, [0, 0, 0], [0, h, 0], 0.03, 0.03, 4);
    limb(S, f(0, -r, r * 0.3), f(0, 0, r * 1.05), 0.014, 0.014, 3);
    limb(S, f(0, 0, r * 0.95), f(0, 0, r * 1.15), 0.04, 0.04, 4);
    add(b, D, o?.color ?? P.concreteRaw);
    add(b, S, P.steel);
  });
}

/** A three-wheeled taxi, since about 2000: the Indian `autoRickshaw` in Egyptian black and yellow. */
export function tukTuk(b: Builder, at: At, rotY: number, o?: { color?: number; top?: number }) {
  return b.loose(() => {
    autoRickshaw(b, at, rotY, { color: o?.color ?? P.black, top: o?.top ?? P.doorYellow });
  });
}

/** A length of narrow-gauge track with an iron tip truck of spoil on it, running along local Z: excavations and sugar mills, about 1890 to 1960. About 150 triangles. `n` trucks (default 1), `track` metres of rail (default 6). */
export function tipTruck(b: Builder, at: At, rotY = 0, o?: { n?: number; track?: number; color?: number; load?: number | false }) {
  return b.loose(() => {
    const n = o?.n ?? 1, L = o?.track ?? Math.max(6, n * 2.3 + 2);
    b.group({ at, rotY }, () => {
      const R = new Tris(), S = new Tris(), T = new Tris(), W = new Tris(), M = new Tris();
      for (const s of [1, -1]) tbox(R, IDENT, s * 0.3 - 0.025, s * 0.3 + 0.025, 0.06, 0.13, -L / 2, L / 2, true, false);
      for (let i = 0, m = Math.round(L / 0.8); i < m; i++) { const z = -L / 2 + ((i + 0.5) * L) / m; tbox(S, IDENT, -0.55, 0.55, 0, 0.07, z - 0.09, z + 0.09, true, false); }
      for (let i = 0; i < n; i++) {
        const z = (i - (n - 1) / 2) * 2.3;
        for (const s of [1, -1]) for (const e of [0.42, -0.42]) wheel(W, s * 0.3, 0.29, z + e, 0.16, 0.05, 0, 7);
        tbox(W, IDENT, -0.24, 0.24, 0.34, 0.44, z - 0.85, z + 0.85, true, true);
        // the V-shaped tub, and the spoil heaped in it
        tprism(T, (x, y, w) => [x, y, z + w], [[-0.14, 0.52], [0.14, 0.52], [0.68, 1.16], [0.66, 1.2], [-0.66, 1.2], [-0.68, 1.16]], -0.62, 0.62);
        for (const e of [0.72, -0.72]) tbox(W, IDENT, -0.12, 0.12, 0.44, 0.74, z + e - 0.03, z + e + 0.03, true, false);
        if (o?.load !== false) surf(M, 1, 4, (j) => (j ? [0, 1.48] : [0.86, 1.19]), 0, z);
      }
      add(b, R, P.steel);
      add(b, S, P.oakDark);
      add(b, W, tint(P.iron, 0.06));
      add(b, T, o?.color ?? P.rust);
      add(b, M, typeof o?.load === 'number' ? o.load : P.desertGravel);
    });
  });
}
