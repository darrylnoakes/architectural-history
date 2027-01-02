import { P, mix, tint, type Vec3 } from '@ah/kit';
import type { Fr } from '../lineages/gate/shared';
import { Layers } from './small';

/*
 * Trees of some thirty to sixty triangles, for the hundreds that stand along the water, on the village mounds and in the
 * fields. They go into the same sheet as whatever stands beside them (`Layers`).
 *
 * Date palms, sycamore figs, acacias and tamarisks are there from the first. The state lines its roads with lebbek from the
 * 1820s; casuarina and eucalyptus come to the canal banks about 1900, and clipped ficus to the corniche in the 1950s
 * (the dates of the last three are a typical choice, not taken from a source on this town).
 */
export type Tree = 'palm' | 'acacia' | 'bush' | 'fig' | 'lebbek' | 'casuarina' | 'gum' | 'ficus' | 'banana' | 'citrus';
const BARK = mix(P.palmLog, P.desertGravel, 0.25);
const FROND = [mix(P.papyrusGreen, P.leafDark, 0.45), mix(P.papyrusGreen, P.leaf, 0.3), mix(P.papyrusGreen, P.desertGravel, 0.22)];
const DRY = mix(P.palmLog, P.wheatStubble, 0.35);
const GREEN: Record<Exclude<Tree, 'palm'>, number[]> = {
  acacia: [mix(P.leaf, P.desertGravel, 0.3), mix(P.leafDark, P.desertGravel, 0.25)],
  bush: [mix(P.papyrusGreen, P.desertGravel, 0.4), mix(P.papyrusGreen, P.desertGravel, 0.25)],
  fig: [mix(P.leaf, P.leafDark, 0.55), mix(P.leaf, P.leafDark, 0.75)],
  lebbek: [mix(P.leaf, P.leafDark, 0.35), mix(P.leaf, P.leafDark, 0.55)],
  casuarina: [mix(P.leafDark, P.desertGravel, 0.18), mix(P.leafDark, P.papyrusGreen, 0.3)],
  gum: [mix(P.leaf, P.desertGravel, 0.28), mix(P.leafDark, P.papyrusGreen, 0.4)],
  ficus: [tint(P.leafDark, 0.02), mix(P.leaf, P.leafDark, 0.8)],
  banana: [mix(P.leaf, P.berseemGreen, 0.5), P.berseemGreen],
  citrus: [mix(P.leaf, P.leafDark, 0.6), tint(P.leafDark, 0.03)],
};
/** [trunk height, rings of (radius, height)] as shares of the whole height. */
const SHAPE: Record<Exclude<Tree, 'palm' | 'banana'>, [number, [number, number][]]> = {
  // (an acacia is a flat plate on a forked stem)
  acacia: [0.66, [[0.2, 0.56], [0.52, 0.76], [0.36, 0.95], [0, 1]]],
  bush: [0, [[0.55, 0], [0.62, 0.5], [0, 1]]],
  fig: [0.34, [[0.3, 0.24], [0.66, 0.5], [0.42, 0.86], [0, 1]]],
  lebbek: [0.42, [[0.2, 0.36], [0.46, 0.62], [0.32, 0.9], [0, 1]]],
  casuarina: [0.2, [[0.1, 0.14], [0.17, 0.4], [0.1, 0.8], [0, 1]]],
  gum: [0.5, [[0.1, 0.42], [0.24, 0.66], [0.16, 0.9], [0, 1]]],
  ficus: [0.42, [[0.3, 0.38], [0.34, 0.66], [0.26, 0.95], [0, 1]]],
  citrus: [0.25, [[0.3, 0.2], [0.44, 0.56], [0.24, 0.92], [0, 1]]],
};
const TAU = Math.PI * 2;

/** A tree at a point of a frame, `h` metres high; `k` in 0..1 picks its green, its turn and its lean. */
export function tree(L: Layers, f: Fr, x: number, z: number, h: number, kind: Tree, k: number): void {
  const a0 = k * 40;
  const trunk = (top: number, r0: number, r1: number, dx = 0, dz = 0, color = BARK) => {
    const T = L.of(color);
    const p = (i: number, e: 0 | 1): Vec3 => {
      const [a, r] = [a0 + (i * TAU) / 3, e ? r1 : r0];
      return f(x + Math.sin(a) * r + e * dx, e ? top : -0.3, z + Math.cos(a) * r + e * dz);
    };
    for (let i = 0; i < 3; i++) T.quad(p(i, 0), p(i + 1, 0), p(i + 1, 1), p(i, 1));
  };
  if (kind === 'palm') {
    const [dx, dz] = [Math.sin(a0) * 0.07 * h, Math.cos(a0) * 0.07 * h];
    const top = h * 0.84;
    trunk(top, 0.27, 0.19, dx, dz);
    const [X, Z] = [x + dx, z + dz];
    // the skirt of last year's dead fronds
    L.heap(DRY, f, X, Z, [[0.62, top - 0.75], [0.3, top + 0.1]], 4);
    const T = L.of(FROND[Math.floor(k * 91) % 3]);
    const n = 10;
    const R = Math.min(4.3, 2 + h * 0.2);
    for (let i = 0; i < n; i++) {
      // three stand up, six arch over and hang; each is a blade bent at its widest place
      const up = i % 3 === 0;
      const a = a0 + (i / n) * TAU;
      const [s, c] = [Math.sin(a), Math.cos(a)];
      const [o, y1, y2, w] = up ? [0.5, 0.34 * R + 0.5, 0.42 * R + 0.3, 0.13 * R] : [0.58, 0.3 * R, -0.34 * R, 0.17 * R];
      const q = (t: number, e: number, y: number): Vec3 => f(X + s * R * t + c * e, top + y, Z + c * R * t - s * e);
      const [b, l, r, e] = [q(0.03, 0, 0), q(o, -w, y1), q(o, w, y1), q(up ? 0.86 : 1, 0, y2)];
      T.tri(b, r, l);
      T.tri(l, r, e);
      T.tri(b, l, r);
      T.tri(l, e, r);
    }
    return;
  }
  if (kind === 'banana') {
    const T = L.of(GREEN.banana[Math.floor(k * 91) % 2]);
    for (let i = 0; i < 5; i++) {
      const [s, c] = [Math.sin(a0 + i * 1.26), Math.cos(a0 + i * 1.26)];
      const q = (t: number, e: number, y: number): Vec3 => f(x + s * t + c * e, y * h, z + c * t - s * e);
      const [b, l, r, e] = [q(0.05, 0, 0.1), q(0.35 * h, -0.13 * h, 0.9), q(0.35 * h, 0.13 * h, 0.9), q(0.7 * h, 0, 0.72)];
      T.tri(b, r, l);
      T.tri(l, r, e);
      T.tri(b, l, r);
      T.tri(l, e, r);
    }
    return;
  }
  const [stem, rings] = SHAPE[kind];
  const c = GREEN[kind];
  const lean = (k - 0.5) * 0.12 * h;
  if (stem) trunk(h * stem, Math.min(kind === 'fig' ? 0.6 : 0.3, 0.05 * h), Math.min(0.2, 0.03 * h), lean * 0.5, 0, kind === 'gum' ? mix(BARK, P.limewashNile, 0.5) : kind === 'ficus' ? P.limewashNile : BARK);
  const wide = 0.9 + ((k * 7.3) % 1) * 0.25;
  L.heap(c[Math.floor(k * 97) % c.length], f, x + lean * 0.5, z, rings.map(([r, y]): [number, number] => [r * h * wide, y * h]), kind === 'casuarina' || kind === 'bush' ? 5 : 6);
}
