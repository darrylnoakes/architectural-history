import type { Builder } from './builder';
import { P, mix, tint } from './palette';
import { mulberry32 } from './rng';
import { IDENT, Tris, frame, tbox, tprism, type V, type V2 } from './tris';

/**
 * Trees, animals, carts and street things of a North Indian town. Functions that take the builder,
 * like `tree` and the Japanese props. None is walkable or solid by itself.
 */

type At = [number, number, number];
const TAU = Math.PI * 2;
const STILL = { jitter: false as const };
const TYRE = 0x1d1d1f;

/** A tapering limb from p to q. */
function limb(T: Tris, p: V, q: V, r0: number, r1: number, sides = 5) {
  for (let j = 0; j < sides; j++) {
    const a = (j / sides) * TAU, b = ((j + 1) / sides) * TAU;
    const c = (v: V, r: number, k: number): V => [v[0] + Math.sin(k) * r, v[1], v[2] + Math.cos(k) * r];
    T.quad(c(p, r0, a), c(p, r0, b), c(q, r1, b), c(q, r1, a));
  }
}

/** A wheel with its axle along X at (x, y, z): a rim, a dark or open middle and spokes. */
function wheel(T: Tris, x: number, y: number, z: number, r: number, w: number, spokes: number, segs = 12) {
  const p = (k: number, rr: number, xx: number): V => [xx, y + Math.cos((k / segs) * TAU) * rr, z + Math.sin((k / segs) * TAU) * rr];
  const i = r * 0.86;
  for (let k = 0; k < segs; k++) {
    T.quad(p(k, r, x - w / 2), p(k + 1, r, x - w / 2), p(k + 1, r, x + w / 2), p(k, r, x + w / 2));
    for (const s of [-1, 1]) T.quad(p(k, r, x + (s * w) / 2), p(k + 1, r, x + (s * w) / 2), p(k + 1, i, x + (s * w) / 2), p(k, i, x + (s * w) / 2));
  }
  // a wheel without spokes gets a plain disc
  if (!spokes) for (let k = 0; k < segs; k++) for (const s of [-1, 1]) T.tri(p(k, i, x + s * w * 0.3), p(k + 1, i, x + s * w * 0.3), [x + s * w * 0.45, y, z]);
  for (let k = 0; k < spokes; k++) {
    const a = ((k + 0.5) / spokes) * TAU, e = r * 0.035, c = Math.cos(a), s = Math.sin(a);
    T.quad([x, y - s * e, z + c * e], [x, y + s * e, z - c * e], [x, y + c * i + s * e, z + s * i - c * e], [x, y + c * i - s * e, z + s * i + c * e]);
  }
}

/**
 * A banyan of height h (8 to 16 m): a trunk of several stems, limbs that reach out level, roots hanging
 * from them (some grown down into props) and a broad low crown about 1.3 h across. `platform` puts it
 * on a masonry platform (chabutra) round the trunk: 'round' or 'square', `platformW` across (default
 * 0.42 h) and 0.6 m high, in `platformColor`. The crown is what costs: about 900 triangles in all.
 */
export function banyan(b: Builder, h: number, at: At, o?: { seed?: number; rotY?: number; platform?: 'round' | 'square'; platformW?: number; platformH?: number; platformColor?: number; color?: number }) {
  const rnd = mulberry32((o?.seed ?? 1) * 131 + 7);
  const col = o?.color ?? mix(P.leafDark, P.leaf, 0.25);
  const ph = o?.platform ? (o.platformH ?? 0.6) : 0;
  b.group({ at, rotY: o?.rotY }, () => {
    if (o?.platform) {
      const pw = o.platformW ?? h * 0.42, pc = o.platformColor ?? P.lakhauri;
      const cap = tint(pc, 0.06);
      if (o.platform === 'square') {
        b.box(pw, ph - 0.1, pw, pc);
        b.box(pw + 0.12, 0.1, pw + 0.12, cap, { at: [0, ph - 0.1, 0] });
      } else {
        b.cyl(pw / 2, ph - 0.1, pc, { segs: 14 });
        b.cyl(pw / 2 + 0.06, 0.1, cap, { at: [0, ph - 0.1, 0], segs: 14 });
      }
    }
    const T = new Tris(), R = new Tris();
    const r = h * 0.045;
    // the trunk: stems fused together, splaying at the foot
    const stems = 6;
    for (let i = 0; i < stems; i++) {
      const a = (i / stems) * TAU + rnd() * 0.5, k = r * (i === 0 ? 0.2 : 1.05);
      const top: V = [Math.sin(a) * k * 0.9, ph + h * 0.34, Math.cos(a) * k * 0.9];
      limb(T, [Math.sin(a) * k * 1.7, ph - 0.02, Math.cos(a) * k * 1.7], [Math.sin(a) * k, ph + h * 0.13, Math.cos(a) * k], r * 1.0, r * 0.72);
      limb(T, [Math.sin(a) * k, ph + h * 0.13, Math.cos(a) * k], top, r * 0.72, r * 0.6);
    }
    const limbs = 6;
    const spread = h * 0.42;
    for (let i = 0; i < limbs; i++) {
      const a = (i / limbs) * TAU + rnd() * 0.6, L = spread * (0.8 + rnd() * 0.35);
      const p0: V = [Math.sin(a) * r, ph + h * 0.3, Math.cos(a) * r];
      const p1: V = [Math.sin(a) * L * 0.55, ph + h * 0.46, Math.cos(a) * L * 0.55];
      const p2: V = [Math.sin(a) * L, ph + h * 0.52, Math.cos(a) * L];
      limb(T, p0, p1, r * 0.62, r * 0.42, 4);
      limb(T, p1, p2, r * 0.42, r * 0.2, 4);
      // hanging roots, and every other limb propped by one grown thick
      const n = 3;
      for (let j = 0; j < n; j++) {
        const t = 0.35 + rnd() * 0.6, x = Math.sin(a) * L * t, z = Math.cos(a) * L * t, y = ph + h * (0.42 + 0.1 * t);
        const down = i % 2 === 0 && j === 0 ? 0 : ph + h * (0.12 + rnd() * 0.14);
        limb(R, [x, down, z], [x + (rnd() - 0.5) * 0.2, y, z], j === 0 && i % 2 === 0 ? r * 0.26 : 0.03, j === 0 && i % 2 === 0 ? r * 0.2 : 0.045, 3);
      }
    }
    b.add(T.geometry(), P.bark, STILL);
    b.add(R.geometry(), tint(P.bark, 0.08), STILL);
    // the crown: overlapping flattened masses round a middle one
    b.blob(h * 0.33, col, { at: [0, ph + h * 0.72, 0], stretch: [1.25, 0.68, 1.25] });
    const n = 6;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + rnd() * 0.5, d = h * (0.36 + rnd() * 0.08);
      b.blob(h * (0.22 + rnd() * 0.05), tint(col, (rnd() - 0.5) * 0.05), { at: [Math.sin(a) * d, ph + h * (0.55 + rnd() * 0.08), Math.cos(a) * d], stretch: [1.2, 0.68, 1.2], rotY: rnd() * 6 });
    }
  });
}

/** A neem of height h (8 to 14 m): a short straight trunk that forks, and a tall, full, rounded crown. About 180 triangles. */
export function neem(b: Builder, h: number, at: At, o?: { seed?: number; rotY?: number; color?: number }) {
  const rnd = mulberry32((o?.seed ?? 1) * 57 + 3);
  const col = o?.color ?? mix(P.leaf, P.leafDark, 0.35);
  b.group({ at, rotY: o?.rotY ?? rnd() * 6 }, () => {
    const T = new Tris(), r = h * 0.032;
    limb(T, [0, 0, 0], [0, h * 0.3, 0], r * 1.25, r * 0.85, 6);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * TAU + rnd();
      limb(T, [0, h * 0.28, 0], [Math.sin(a) * h * 0.15, h * 0.52, Math.cos(a) * h * 0.15], r * 0.7, r * 0.35, 4);
    }
    b.add(T.geometry(), P.bark, STILL);
    b.blob(h * 0.27, col, { at: [0, h * 0.7, 0], stretch: [1, 1.08, 1] });
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * TAU + rnd();
      b.blob(h * 0.2, tint(col, (rnd() - 0.5) * 0.06), { at: [Math.sin(a) * h * 0.18, h * (0.52 + rnd() * 0.08), Math.cos(a) * h * 0.18], detail: 0, rotY: rnd() * 6 });
    }
  });
}

/** A date palm of height h (6 to 12 m): a rough, slightly leaning trunk and a round head of arching fronds. About 200 triangles. */
export function datePalm(b: Builder, h: number, at: At, o?: { seed?: number; rotY?: number; fronds?: number }) {
  const rnd = mulberry32((o?.seed ?? 1) * 83 + 11);
  b.group({ at, rotY: o?.rotY ?? rnd() * 6 }, () => {
    const T = new Tris(), F = new Tris(), lean = h * 0.05;
    const H = h * 0.76, r = Math.max(0.14, h * 0.022);
    limb(T, [0, 0, 0], [lean * 0.4, H * 0.5, 0], r * 1.35, r, 6);
    limb(T, [lean * 0.4, H * 0.5, 0], [lean, H, 0], r, r * 1.15, 6);
    const n = o?.fronds ?? 15, L = h * 0.27;
    for (let i = 0; i < n; i++) {
      const a = i * 2.4, up = 1.15 - 1.55 * (i / n) + (rnd() - 0.5) * 0.15, l = L * (0.9 + rnd() * 0.2);
      const f = frame([lean, H, 0], a);
      // a folded blade in three lengths, bending over under its own weight
      const pts: [number, number, number][] = [];
      let z = 0, y = 0, e = up;
      for (let k = 0; k <= 3; k++) {
        pts.push([z, y, L * [0.05, 0.13, 0.11, 0.01][k]]);
        z += (Math.cos(e) * l) / 3;
        y += (Math.sin(e) * l) / 3;
        e -= 0.5;
      }
      for (let k = 0; k < 3; k++) {
        const [z0, y0, w0] = pts[k], [z1, y1, w1] = pts[k + 1];
        for (const s of [1, -1]) F.quad(f(0, y0, z0), f(s * w0, y0 - w0 * 0.5, z0), f(s * w1, y1 - w1 * 0.5, z1), f(0, y1, z1));
      }
    }
    b.add(T.geometry(), tint(P.bark, 0.04), STILL);
    b.add(F.geometry(), mix(P.olive, P.leafDark, 0.6), STILL);
  });
}

/** The body of a humped bullock or cow into a bag, nose toward +Z, feet at y 0. */
function zebu(T: Tris, H: Tris, f: (x: number, y: number, z: number) => V, lying: boolean) {
  const y = lying ? -0.52 : 0;
  // the trunk: a six-sided barrel along Z, with its hump over the shoulder
  const ring = (z: number, w: number, y0: number, y1: number): V[] => [[-w * 0.6, y0], [w * 0.6, y0], [w, (y0 + y1) / 2], [w * 0.55, y1], [-w * 0.55, y1], [-w, (y0 + y1) / 2]].map(([u, v]) => f(u, v + y, z));
  const R = [ring(-0.78, 0.17, 0.78, 1.18), ring(-0.35, 0.3, 0.6, 1.26), ring(0.3, 0.28, 0.6, 1.24), ring(0.62, 0.2, 0.68, 1.3), ring(0.92, 0.11, 1.12, 1.44)];
  for (let i = 0; i + 1 < R.length; i++) for (let j = 0; j < 6; j++) T.quad(R[i][j], R[i][(j + 1) % 6], R[i + 1][(j + 1) % 6], R[i + 1][j]);
  for (let j = 1; j < 5; j++) T.tri(R[0][0], R[0][j], R[0][j + 1]);
  const hump: V[] = [f(-0.13, 1.22 + y, 0.16), f(0.13, 1.22 + y, 0.16), f(0.12, 1.27 + y, 0.6), f(-0.12, 1.27 + y, 0.6)], top = f(0, 1.52 + y, 0.4);
  for (let j = 0; j < 4; j++) T.tri(hump[j], hump[(j + 1) % 4], top);
  // the head, hanging a little, and the horns
  const g = (x: number, yy: number, z: number) => f(x, yy + y, z);
  const a: V[] = [g(-0.1, 1.24, 0.9), g(0.1, 1.24, 0.9), g(0.11, 1.5, 0.94), g(-0.11, 1.5, 0.94)], c: V[] = [g(-0.06, 1.0, 1.22), g(0.06, 1.0, 1.22), g(0.06, 1.14, 1.28), g(-0.06, 1.14, 1.28)];
  for (let j = 0; j < 4; j++) T.quad(a[j], a[(j + 1) % 4], c[(j + 1) % 4], c[j]);
  T.quad(c[0], c[1], c[2], c[3]);
  for (const s of [1, -1]) {
    H.tri(g(s * 0.05, 1.49, 0.93), g(s * 0.11, 1.47, 0.95), g(s * 0.2, 1.76, 0.9));
    H.tri(g(s * 0.08, 1.49, 0.98), g(s * 0.11, 1.47, 0.92), g(s * 0.2, 1.76, 0.9));
    T.tri(g(s * 0.1, 1.46, 0.95), g(s * 0.1, 1.38, 0.95), g(s * 0.27, 1.36, 0.92));
    if (lying) continue;
    for (const z of [-0.62, 0.45]) {
      const w = 0.055, x = s * 0.17;
      const q = (u: number, v: number, yy: number) => f(x + u, yy, z + v);
      const k: V2[] = [[-w, w], [w, w], [w, -w], [-w, -w]];
      for (let j = 0; j < 4; j++) T.quad(q(k[j][0], k[j][1], 0), q(k[(j + 1) % 4][0], k[(j + 1) % 4][1], 0), q(k[(j + 1) % 4][0] * 1.5, k[(j + 1) % 4][1] * 1.6, 0.76), q(k[j][0] * 1.5, k[j][1] * 1.6, 0.76));
    }
  }
  T.tri(f(-0.02, 1.14 + y, -0.79), f(0.02, 1.14 + y, -0.79), f(0, 0.45 + (lying ? -0.4 : 0), -0.84));
}

/** A hump-backed cow, 1.4 m at the shoulder, nose toward local +Z, standing or lying. About 105 triangles. */
export function cow(b: Builder, at: At, rotY: number, o?: { lying?: boolean; color?: number }) {
  const T = new Tris(), H = new Tris();
  zebu(T, H, IDENT, o?.lying ?? false);
  b.group({ at, rotY }, () => {
    b.add(T.geometry(), o?.color ?? b.pick([0xd9d2c4, 0xc8b8a0, 0xb48a66, 0xe6e1d6]), STILL);
    b.add(H.geometry(), 0x4c443c, STILL);
  });
}

/** A two-wheeled country cart with a pair of bullocks (or resting on its pole: `team: false`), about 5 m long, facing local +Z. `load` heaps something on it. About 650 triangles. */
export function bullockCart(b: Builder, at: At, rotY: number, o?: { team?: boolean; load?: number }) {
  b.group({ at, rotY }, () => {
    const W = new Tris(), T = new Tris();
    const wood = P.sugiBoard;
    for (const s of [1, -1]) wheel(W, s * 0.8, 0.7, -0.6, 0.7, 0.09, 8, 14);
    tbox(T, IDENT, -0.62, 0.62, 0.78, 0.88, -1.7, 0.6, true, true);
    for (const s of [1, -1]) {
      tbox(T, IDENT, s * 0.6 - 0.04, s * 0.6 + 0.04, 1.2, 1.28, -1.7, 0.5, true, true);
      for (const z of [-1.6, -0.9, -0.2, 0.42]) tbox(T, IDENT, s * 0.6 - 0.03, s * 0.6 + 0.03, 0.86, 1.22, z - 0.03, z + 0.03, true, false);
      // the two shafts drawn together under the yoke
      tprism(T, (u, v, w) => [s * (0.45 - 0.4 * ((u - 0.4) / 2.6)) + w, v, u], [[0.4, 0.76], [3.0, 1.18], [3.0, 1.27], [0.4, 0.88]], -0.04, 0.04);
    }
    tbox(T, IDENT, -0.8, 0.8, 0.66, 0.74, -0.65, -0.55, true, true);
    tbox(T, IDENT, -0.95, 0.95, 1.32, 1.42, 2.86, 2.98, true, true);
    b.add(W.geometry(), tint(wood, -0.08), STILL);
    b.add(T.geometry(), wood, STILL);
    if (o?.load !== undefined) b.blob(0.75, o.load, { at: [0, 1.25, -0.6], stretch: [0.86, 0.7, 1.45], detail: 1 });
    if (o?.team !== false) for (const s of [1, -1]) {
      const A = new Tris(), H = new Tris();
      zebu(A, H, frame([s * 0.55, 0, 2.5], 0), false);
      b.add(A.geometry(), s > 0 ? 0xddd6c8 : 0xcfc4b0, STILL);
      b.add(H.geometry(), 0x4c443c, STILL);
    }
  });
}

/** A tonga: a light two-wheeled carriage with a hood, drawn by one horse (or standing on its shafts: `horse: false`), about 4.5 m long, facing local +Z. About 470 triangles. */
export function tonga(b: Builder, at: At, rotY: number, o?: { horse?: boolean; color?: number; hood?: number }) {
  const col = o?.color ?? P.doorGreen;
  b.group({ at, rotY }, () => {
    const W = new Tris(), T = new Tris(), C = new Tris(), H = new Tris();
    for (const s of [1, -1]) wheel(W, s * 0.78, 0.68, -0.7, 0.68, 0.06, 10, 14);
    tbox(T, IDENT, -0.62, 0.62, 0.78, 0.86, -1.35, 0.15, true, true);
    // two seats back to back, and the dashboard
    tbox(T, IDENT, -0.6, 0.6, 0.86, 1.18, -0.8, -0.5, true, false);
    tbox(C, IDENT, -0.6, 0.6, 1.18, 1.28, -1.15, -0.15, true, true);
    tbox(C, IDENT, -0.6, 0.6, 1.28, 1.7, -0.69, -0.6, true, false);
    tbox(T, IDENT, -0.6, 0.6, 0.86, 1.25, 0.1, 0.15, true, false);
    for (const s of [1, -1]) {
      tprism(T, (u, v, w) => [s * 0.42 + w, v, u], [[0.1, 0.8], [2.5, 1.02], [2.5, 1.08], [0.1, 0.88]], -0.03, 0.03);
      for (const z of [-1.2, 0.0]) tbox(H, IDENT, s * 0.6 - 0.02, s * 0.6 + 0.02, 0.86, 2.15, z - 0.02, z + 0.02, true, false);
    }
    // the hood, a shallow curve of cloth
    const n = 6;
    for (let i = 0; i < n; i++) {
      const p = (k: number, z: number): V => [-0.68 + (1.36 * k) / n, 2.12 + 0.2 * Math.sin((k / n) * Math.PI), z];
      H.quad(p(i, -1.32), p(i + 1, -1.32), p(i + 1, 0.12), p(i, 0.12));
    }
    b.add(W.geometry(), P.doorYellow, STILL);
    b.add(T.geometry(), col, STILL);
    b.add(C.geometry(), P.sindoor, STILL);
    b.add(H.geometry(), o?.hood ?? P.black, STILL);
    if (o?.horse !== false) {
      const A = new Tris(), M = new Tris(), f = frame([0, 0, 1.95], 0);
      const ring = (z: number, w: number, y0: number, y1: number): V[] => [[-w * 0.6, y0], [w * 0.6, y0], [w, (y0 + y1) / 2], [w * 0.55, y1], [-w * 0.55, y1], [-w, (y0 + y1) / 2]].map(([u, v]) => f(u, v, z));
      const R = [ring(-0.75, 0.15, 0.92, 1.32), ring(-0.4, 0.27, 0.82, 1.42), ring(0.25, 0.25, 0.8, 1.38), ring(0.58, 0.18, 0.95, 1.5), ring(0.86, 0.1, 1.5, 1.86), ring(1.02, 0.09, 1.62, 1.9)];
      for (let i = 0; i + 1 < R.length; i++) for (let j = 0; j < 6; j++) A.quad(R[i][j], R[i][(j + 1) % 6], R[i + 1][(j + 1) % 6], R[i + 1][j]);
      for (let j = 1; j < 5; j++) A.tri(R[0][0], R[0][j], R[0][j + 1]);
      tprism(A, (u, v, w) => f(w, v, u), [[0.95, 1.62], [1.36, 1.36], [1.4, 1.48], [1.02, 1.9]], -0.075, 0.075);
      for (const s of [1, -1]) {
        A.tri(f(s * 0.03, 1.88, 0.96), f(s * 0.09, 1.88, 0.96), f(s * 0.07, 2.02, 0.98));
        for (const z of [-0.6, 0.42]) tbox(A, f, s * 0.15 - 0.055, s * 0.15 + 0.055, 0, 0.95, z - 0.06, z + 0.06, true, false);
      }
      tprism(M, (u, v, w) => f(w, v, u), [[0.5, 1.46], [0.86, 1.86], [0.98, 1.98], [0.8, 1.98], [0.42, 1.5]], -0.03, 0.03);
      M.tri(f(-0.05, 1.3, -0.76), f(0.05, 1.3, -0.76), f(0, 0.55, -0.92));
      b.add(A.geometry(), 0x8a5a3c, STILL);
      b.add(M.geometry(), 0x3a2a22, STILL);
    }
  });
}

/** A cycle rickshaw, 2.5 m long, facing local +Z, with a folding hood over the seat. From about 1940. About 330 triangles. */
export function cycleRickshaw(b: Builder, at: At, rotY: number, o?: { color?: number; hood?: number; hoodUp?: boolean }) {
  const col = o?.color ?? P.sindoor;
  b.group({ at, rotY }, () => {
    const W = new Tris(), F = new Tris(), S = new Tris(), H = new Tris();
    for (const s of [1, -1]) wheel(W, s * 0.45, 0.35, -0.75, 0.35, 0.045, 6, 10);
    wheel(W, 0, 0.35, 1.05, 0.35, 0.045, 6, 10);
    const bar = (p: V, q: V, r: number) => limb(F, p, q, r, r, 3);
    // the bicycle: frame, fork, saddle and handlebar; the long tube back to the axle
    bar([0, 0.35, 1.05], [0, 0.98, 0.86], 0.022);
    bar([0, 0.82, 0.9], [0, 0.32, 0.36], 0.022);
    bar([0, 0.32, 0.36], [0, 0.88, 0.2], 0.022);
    bar([0, 0.8, 0.22], [0, 0.86, 0.88], 0.022);
    bar([0, 0.32, 0.36], [0, 0.36, -0.75], 0.03);
    tbox(F, IDENT, -0.45, 0.45, 0.33, 0.37, -0.77, -0.73, true, true);
    tbox(F, IDENT, -0.27, 0.27, 0.98, 1.01, 0.82, 0.86, true, true);
    tbox(F, IDENT, -0.07, 0.07, 0.88, 0.94, 0.06, 0.32, true, true);
    // the seat for two on its box
    tprism(S, (u, v, w) => [w, v, u], [[-0.2, 0.42], [-0.16, 0.78], [-0.7, 0.78], [-0.86, 1.32], [-0.96, 1.32], [-0.98, 0.6], [-0.7, 0.45]], -0.4, 0.4);
    tbox(S, IDENT, -0.36, 0.36, 0.4, 0.44, -0.2, 0.05, true, true);
    // the hood: hoops of cloth from the back of the seat over the head
    const up = o?.hoodUp ?? true;
    const line: V2[] = up ? [[-0.98, 1.15], [-1.04, 1.62], [-0.82, 1.92], [-0.4, 1.98], [-0.06, 1.84]] : [[-0.98, 1.1], [-1.16, 1.2], [-1.2, 1.36], [-1.06, 1.42], [-0.94, 1.36]];
    for (let i = 0; i + 1 < line.length; i++) {
      const [z0, y0] = line[i], [z1, y1] = line[i + 1];
      H.quad([-0.42, y0, z0], [0.42, y0, z0], [0.42, y1, z1], [-0.42, y1, z1]);
      if (up) for (const s of [1, -1]) H.tri([s * 0.42, y0, z0], [s * 0.42, y1, z1], [s * 0.42, 1.12, -0.72]);
    }
    b.add(W.geometry(), TYRE, STILL);
    b.add(F.geometry(), P.black, STILL);
    b.add(S.geometry(), col, STILL);
    b.add(H.geometry(), o?.hood ?? P.tarpBlue, STILL);
  });
}

/** A three-wheeled autorickshaw, 2.7 m long, facing local +Z: black below and yellow above (default), or `color` below and `top` above (green for gas after about 2000). About 390 triangles. */
export function autoRickshaw(b: Builder, at: At, rotY: number, o?: { color?: number; top?: number }) {
  b.group({ at, rotY }, () => {
    const L = new Tris(), U = new Tris(), G = new Tris(), W = new Tris();
    const hw = 0.64;
    const side = (T: Tris, pts: V2[], w: number) => tprism(T, (u, v, ww) => [ww, v, u], pts, -w, w);
    // the tub, the snub nose narrowing to the front wheel, and the canopy
    side(L, [[-1.28, 0.32], [0.62, 0.32], [0.62, 0.52], [0.3, 0.52], [-0.4, 0.52], [-0.4, 0.86], [-1.3, 0.92]], hw);
    const nose = (z: number, w: number, y0: number, y1: number): V[] => [[-w, y0, z], [w, y0, z], [w, y1, z], [-w, y1, z]];
    const A = nose(0.62, hw, 0.32, 1.02), B = nose(1.12, 0.36, 0.4, 0.98), C = nose(1.3, 0.2, 0.5, 0.84);
    for (const [p, r] of [[A, B], [B, C]]) for (let j = 0; j < 4; j++) L.quad(p[j], p[(j + 1) % 4], r[(j + 1) % 4], r[j]);
    L.quad(C[0], C[1], C[2], C[3]);
    side(U, [[-1.3, 0.92], [-1.36, 1.5], [-1.2, 1.68], [0.32, 1.72], [0.66, 1.6], [0.62, 1.53], [0.3, 1.6], [-0.55, 1.58], [-0.62, 0.92]], hw);
    for (const s of [1, -1]) {
      tprism(U, (u, v, w) => [s * (hw - 0.03) + w, v, u], [[0.62, 1.0], [0.68, 1.0], [0.62, 1.6], [0.55, 1.6]], -0.03, 0.03);
      wheel(W, s * 0.52, 0.22, -0.82, 0.22, 0.12, 0, 9);
      b.sphere(0.07, 0xe8e2c0, { at: [s * 0.24, 0.8, 1.14], segs: 5, ...STILL });
    }
    wheel(W, 0, 0.22, 1.1, 0.22, 0.11, 0, 9);
    G.quad([-0.58, 1.03, 0.66], [0.58, 1.03, 0.66], [0.56, 1.54, 0.62], [-0.56, 1.54, 0.62]);
    tbox(W, IDENT, -0.56, 0.56, 0.52, 0.78, -0.38, 0.0, true, false);
    b.add(L.geometry(), o?.color ?? P.black, STILL);
    b.add(U.geometry(), o?.top ?? P.doorYellow, STILL);
    b.add(G.geometry(), P.windowDark, { jitter: false, glow: false });
    b.add(W.geometry(), TYRE, STILL);
  });
}

/** The black plastic water tank of every roof since about 1985, on a low brick or steel stand. `r` its radius (default 0.55), `stand` the stand's height (default 0.5). About 220 triangles. */
export function roofTank(b: Builder, at: At, o?: { r?: number; h?: number; stand?: number; color?: number; standColor?: number }) {
  const r = o?.r ?? 0.55, h = o?.h ?? r * 2.1, st = o?.stand ?? 0.5;
  b.group({ at }, () => {
    if (st > 0) {
      for (const s of [1, -1]) b.box(r * 0.5, st - 0.06, r * 1.8, o?.standColor ?? P.rajBrick, { at: [s * r * 0.65, 0, 0] });
      b.box(r * 2.1, 0.06, r * 2.1, P.rccGrey, { at: [0, st - 0.06, 0] });
    }
    // ribbed sides, a domed shoulder and the lid
    b.lathe([[r, 0], [r, h * 0.26], [r * 0.955, h * 0.29], [r, h * 0.32], [r, h * 0.54], [r * 0.955, h * 0.57], [r, h * 0.6], [r, h * 0.76], [r * 0.5, h * 0.93], [r * 0.42, h * 0.93], [r * 0.42, h], [0, h]].map(([a, y]) => [a, y] as V2).filter((_, i) => i !== 2 && i !== 3), o?.color ?? P.sintexBlack, { at: [0, st, 0], segs: 10, ...STILL });
  });
}

/** An iron hand pump on its concrete apron, 1.5 m high, spout toward local +Z. The deep-bore type is from about 1978. About 100 triangles. */
export function handPump(b: Builder, at: At, rotY = 0, o?: { color?: number; apron?: boolean }) {
  const c = o?.color ?? P.steel;
  b.group({ at, rotY }, () => {
    if (o?.apron !== false) b.cyl(1.0, 0.1, P.cementPatch, { at: [0, 0, 0.25], segs: 12 });
    b.cyl(0.08, 0.95, c, { at: [0, 0.08, 0], segs: 6, ...STILL });
    b.box(0.22, 0.34, 0.3, c, { at: [0, 1.0, 0], ...STILL });
    b.beam([0, 0.98, 0.1], [0, 0.86, 0.42], 0.08, 0.08, c, STILL);
    b.beam([0, 1.3, 0.1], [0, 1.05, -1.0], 0.045, 0.06, tint(c, -0.08), STILL);
  });
}

/** A string bed (charpoy), 1.85 × 0.95 m, its length along local X; `up` stands it on end against a wall behind it. About 90 triangles. */
export function charpoy(b: Builder, at: At, rotY = 0, o?: { up?: boolean; color?: number }) {
  b.group({ at, rotY }, () => {
    b.group(o?.up ? { at: [0, 0.95, 0], rot: [0, 0, Math.PI / 2] } : { at: [0, 0, 0] }, () => {
      const W = new Tris(), S = new Tris();
      const f = o?.up ? frame([0, 0, 0], 0) : IDENT;
      const y = 0.42;
      for (const x of [-0.92, 0.92]) for (const z of [-0.46, 0.46]) tbox(W, f, x - 0.035, x + 0.035, 0, 0.5, z - 0.035, z + 0.035, true, false);
      for (const z of [-0.46, 0.46]) tbox(W, f, -0.9, 0.9, y - 0.035, y + 0.035, z - 0.03, z + 0.03, true, true);
      for (const x of [-0.92, 0.92]) tbox(W, f, x - 0.03, x + 0.03, y - 0.035, y + 0.035, -0.44, 0.44, true, true);
      S.quad(f(-0.9, y + 0.01, 0.44), f(0.9, y + 0.01, 0.44), f(0.9, y + 0.01, -0.44), f(-0.9, y + 0.01, -0.44));
      b.add(W.geometry(), P.oakDark, STILL);
      b.add(S.geometry(), o?.color ?? P.rushMat, STILL);
    });
  });
}

/** A tall pole with a triangular pennant blowing toward local +X: h to the top of the pole. On a spire set `at` beside the amalaka. About 30 triangles. */
export function templeFlag(b: Builder, h: number, at: At, o?: { rotY?: number; color?: number; len?: number; pole?: number; r?: number }) {
  const l = o?.len ?? Math.max(0.9, h * 0.2), r = o?.r ?? Math.max(0.025, h * 0.008);
  b.group({ at, rotY: o?.rotY }, () => {
    b.cyl(r, h, o?.pole ?? P.tungOilWood, { segs: 5, rTop: r * 0.6, ...STILL });
    const F = new Tris(), H = l * 0.62;
    // three strips with a ripple in them, narrowing to a point
    const p = (i: number, top: boolean): V => {
      const u = i / 3;
      return [r + u * l, h - 0.06 - (top ? u * H * 0.42 : H - u * H * 0.58 * 1), Math.sin(u * 5) * l * 0.07];
    };
    for (let i = 0; i < 3; i++) F.quad(p(i, true), p(i + 1, true), p(i + 1, false), p(i, false));
    b.add(F.geometry(), o?.color ?? P.saffron, STILL);
  });
}

/**
 * A polished pillar of the Mauryan kind, h high in all (real ones 12 to 15 m): a smooth, slightly
 * tapering shaft with no base, a bell of drooping petals, a round abacus and, if `beast`, a seated animal as a
 * plain mass. About 350 triangles.
 */
export function ashokanPillar(b: Builder, h: number, at: At, o?: { color?: number; beast?: boolean; rotY?: number }) {
  const c = o?.color ?? P.buffSandstone;
  const r = h * 0.036, top = h * (o?.beast === false ? 0.93 : 0.86);
  b.group({ at, rotY: o?.rotY }, () => {
    b.cyl(r, top, c, { rTop: r * 0.7, segs: 16 });
    const k = r * 0.7, B = h * 0.052;
    // the bell: full at the shoulder, drawn in above and below, its petals as flutes
    const T = new Tris(), n = 24;
    const pr: V2[] = [[k * 1.05, 0], [k * 1.75, B * 0.16], [k * 1.62, B * 0.42], [k * 1.1, B * 0.86], [k * 1.18, B]];
    for (let i = 0; i + 1 < pr.length; i++) for (let j = 0; j < n; j++) {
      const v = (m: number, a: number): V => {
        const rr = pr[a][0] * (a > 0 && a < 3 && m % 2 ? 0.93 : 1);
        return [Math.sin((m / n) * TAU) * rr, top + pr[a][1], Math.cos((m / n) * TAU) * rr];
      };
      T.quad(v(j, i), v(j + 1, i), v(j + 1, i + 1), v(j, i + 1));
    }
    b.add(T.geometry(), tint(c, 0.02));
    b.cyl(k * 1.55, h * 0.018, c, { at: [0, top + B, 0], segs: 16 });
    if (o?.beast !== false) {
      const y = top + B + h * 0.018, u = h * 0.07;
      const A = new Tris();
      // an animal sitting up, seen only as a mass: haunches, chest, mane and head
      tprism(A, (p, q, w) => [w, y + q, p], [[-u * 0.55, 0], [u * 0.5, 0], [u * 0.44, u * 0.62], [u * 0.62, u * 0.78], [u * 0.52, u * 1.12], [u * 0.12, u * 1.2], [-u * 0.16, u * 0.86], [-u * 0.6, u * 0.4]], -u * 0.26, u * 0.26);
      b.add(A.geometry(), tint(c, 0.02));
    }
  });
}

/** A kos minar: the plastered brick milestone tower of the Mughal roads, about 9 m high: an octagonal lower part, a moulding, and a tapering round shaft with a rounded top. About 350 triangles. */
export function kosMinar(b: Builder, at: At, o?: { h?: number; color?: number; brick?: number }) {
  const h = o?.h ?? 9, c = o?.color ?? P.limewashOld, br = o?.brick ?? P.lakhauri;
  const r = h * 0.15;
  b.group({ at }, () => {
    b.cyl(r * 1.24, h * 0.05, br, { segs: 8, rotY: Math.PI / 8 });
    b.cyl(r * 1.1, h * 0.36, c, { at: [0, h * 0.05, 0], segs: 8, rTop: r * 1.0, rotY: Math.PI / 8 });
    b.lathe([[r * 0.98, 0], [r * 1.1, h * 0.012], [r * 1.1, h * 0.035], [r * 0.9, h * 0.05]], c, { at: [0, h * 0.4, 0], segs: 16 });
    b.lathe([[r * 0.88, 0], [r * 0.58, h * 0.44], [r * 0.64, h * 0.455], [r * 0.64, h * 0.475], [r * 0.54, h * 0.49], [r * 0.38, h * 0.53], [0, h * 0.55]], c, { at: [0, h * 0.45, 0], segs: 16 });
  });
}
