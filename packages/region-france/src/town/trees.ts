import { P, mix, tint } from '@ah/kit';
import { Layers, type Fr } from './small';

/*
 * Trees of some thirty triangles, for the hundreds that stand in gardens, along roads and in the woods on the hills. They
 * go into the same sheet as whatever they stand beside (`Layers`).
 */
export type Tree = 'fruit' | 'lime' | 'elm' | 'plane' | 'oak' | 'poplar' | 'willow' | 'pollard' | 'yew' | 'bush' | 'wood';
const GREEN = {
  fruit: [mix(P.leaf, 0xb9c46a, 0.35), mix(P.leaf, P.leafDark, 0.25)],
  lime: [mix(P.leaf, P.leafDark, 0.3), mix(P.leaf, P.leafDark, 0.5)],
  elm: [mix(P.leaf, P.leafDark, 0.5), mix(P.leaf, P.leafDark, 0.7)],
  plane: [mix(P.leaf, 0xb9c46a, 0.25), mix(P.leaf, P.leafDark, 0.2)],
  oak: [mix(P.leaf, P.leafDark, 0.6), mix(P.leaf, P.leafDark, 0.85), tint(P.leafDark, 0.03)],
  wood: [mix(P.leaf, P.leafDark, 0.6), mix(P.leaf, P.leafDark, 0.85), mix(P.leaf, P.leafDark, 0.45)],
  poplar: [mix(P.leaf, P.leafDark, 0.35), mix(P.leaf, 0xa9b86a, 0.3)],
  willow: [mix(P.leaf, 0xa9b58a, 0.55), mix(P.leaf, 0xa9b58a, 0.35)],
  pollard: [mix(P.leaf, 0xa9b58a, 0.5), mix(P.leaf, 0xa9b58a, 0.3)],
  yew: [tint(P.leafDark, -0.05)],
  bush: [mix(P.leaf, P.leafDark, 0.4), mix(P.leaf, 0xb9c46a, 0.3)],
};
const BARK = mix(P.oakDark, P.gravel, 0.25);
/** [trunk height, rings of (radius, height)] as shares of the whole height. */
const SHAPE: Record<Tree, [number, [number, number][]]> = {
  fruit: [0.35, [[0.2, 0.3], [0.46, 0.58], [0.3, 0.88], [0, 1]]],
  lime: [0.32, [[0.16, 0.26], [0.34, 0.5], [0.25, 0.82], [0, 1]]],
  // (a fan on a tall trunk, broadest near the top)
  elm: [0.34, [[0.1, 0.28], [0.27, 0.55], [0.34, 0.8], [0, 1]]],
  plane: [0.36, [[0.2, 0.32], [0.44, 0.58], [0.32, 0.86], [0, 1]]],
  oak: [0.22, [[0.24, 0.18], [0.42, 0.5], [0.28, 0.84], [0, 1]]],
  // (in a wood nobody sees the trunk: fifteen triangles)
  wood: [0, [[0.38, 0.05], [0.42, 0.55], [0, 1]]],
  poplar: [0.14, [[0.05, 0.1], [0.12, 0.4], [0.08, 0.8], [0, 1]]],
  willow: [0.3, [[0.3, 0.22], [0.42, 0.6], [0.26, 0.88], [0, 1]]],
  pollard: [0.5, [[0.1, 0.44], [0.34, 0.72], [0.2, 0.94], [0, 1]]],
  yew: [0.08, [[0.3, 0.05], [0.3, 0.45], [0, 1]]],
  bush: [0, [[0.5, 0], [0.55, 0.55], [0, 1]]],
};
/** A tree at a point of a frame, `h` metres high; `k` in 0..1 picks its green and its turn. */
export function tree(L: Layers, f: Fr, x: number, z: number, h: number, kind: Tree, k: number): void {
  const [trunk, rings] = SHAPE[kind];
  const c = GREEN[kind];
  if (trunk) {
    const t = Math.min(0.26, 0.035 * h);
    const T = L.of(BARK);
    const p = (i: number, y: number, r: number) => f(x + Math.sin((i * Math.PI * 2) / 3) * r, y, z + Math.cos((i * Math.PI * 2) / 3) * r);
    for (let i = 0; i < 3; i++) T.quad(p(i, -0.3, t), p(i + 1, -0.3, t), p(i + 1, h * trunk, t * 0.7), p(i, h * trunk, t * 0.7));
  }
  const wide = 0.9 + ((k * 7.3) % 1) * 0.25;
  L.heap(c[Math.floor(k * 97) % c.length], f, x + (k - 0.5) * 0.2, z, rings.map(([r, y]): [number, number] => [r * h * wide, y * h]), kind === 'poplar' || kind === 'wood' ? 5 : 6);
}
