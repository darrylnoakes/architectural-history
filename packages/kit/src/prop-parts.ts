import { TAU, Tris, type V, type V2 } from './tris';

/** Limbs, wheels and a bullock, shared by the Indian and Egyptian props. Internal to the kit. */

/** A tapering limb from p to q. */
export function limb(T: Tris, p: V, q: V, r0: number, r1: number, sides = 5) {
  for (let j = 0; j < sides; j++) {
    const a = (j / sides) * TAU, b = ((j + 1) / sides) * TAU;
    const c = (v: V, r: number, k: number): V => [v[0] + Math.sin(k) * r, v[1], v[2] + Math.cos(k) * r];
    T.quad(c(p, r0, a), c(p, r0, b), c(q, r1, b), c(q, r1, a));
  }
}

/** A wheel with its axle along X at (x, y, z): a rim, a dark or open middle and spokes. */
export function wheel(T: Tris, x: number, y: number, z: number, r: number, w: number, spokes: number, segs = 12) {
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

/** The body of a humped bullock or cow into a bag, nose toward +Z, feet at y 0. */
export function zebu(T: Tris, H: Tris, f: (x: number, y: number, z: number) => V, lying: boolean) {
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
