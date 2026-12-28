import { P, donkey, mix, sycamoreFig, tint, type SiteProp } from '@ah/kit';
import { ground } from './plan';
import { LAID_OUT } from './roads';
import { Layers, awning, bricks, frame, goat, jars, reedPen, rubbish, straw } from './small';
import { freeIn, near, rng } from './taken';
import type { Fr } from '../lineages/gate/shared';

/*
 * The open ground of the first hamlet (3500 to 2900 BC), between the scattered huts: hearths in a ring of stones,
 * racks of fish and hides, bins of mud for grain, middens, pens of reeds, mats with pots on them, straw, goats
 * and a donkey or two. Everything keeps off the huts and the paths (taken.ts) and off its neighbours.
 */
const ASH = mix(P.nileMud, P.desertGravel, 0.45);
const STONE = tint(P.desertGravel, -0.1);
const BIN = mix(P.mudPlasterNile, P.nileMud, 0.3);
const HIDE = [mix(P.nileMud, P.linenSail, 0.55), mix(P.nileMud, P.oakDark, 0.4), P.linenSail];

const hearth = (L: Layers, f: Fr): void => {
  L.heap(ASH, f, 0, 0, [[1.1, 0], [0.7, 0.06], [0, 0.1]], 8);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    L.box(STONE, f, Math.cos(a) * 0.62 - 0.13, Math.cos(a) * 0.62 + 0.13, 0, 0.2, Math.sin(a) * 0.62 - 0.12, Math.sin(a) * 0.62 + 0.12);
  }
  L.heap(P.nileMud, f, 0, 0, [[0.24, 0.22], [0.3, 0.42], [0.2, 0.62]], 6);
};
/** Two forked posts and a pole, with split fish or hides hung over it. */
const rack = (L: Layers, f: Fr, hides: boolean): void => {
  for (const x of [-1.5, 0, 1.5]) L.box(P.bark, f, x - 0.05, x + 0.05, 0, 1.6, -0.05, 0.05);
  L.box(P.bark, f, -1.8, 1.8, 1.52, 1.6, -0.04, 0.04);
  if (hides) for (const x of [-0.8, 0.75]) L.box(HIDE[x > 0 ? 0 : 1], f, x - 0.5, x + 0.5, 0.55, 1.62, -0.07, 0.07);
  else for (let i = 0; i < 7; i++) L.box(tint(P.linenSail, -0.1), f, -1.45 + i * 0.47, -1.25 + i * 0.47, 1.05, 1.56, -0.08, -0.05);
};
/** Bins of mud on stones, for grain, one with its lid of matting. */
const bins = (L: Layers, f: Fr): void => {
  for (const [x, z, r] of [[-0.8, 0, 0.62], [0.7, 0.3, 0.52]]) {
    L.heap(BIN, f, x, z, [[r * 0.8, 0], [r, 0.5], [r * 0.85, 1.2]], 8);
    L.heap(P.reedMat, f, x, z, [[r * 0.98, 1.18], [0, 1.5]], 8);
  }
};
const mat = (L: Layers, f: Fr): void => {
  L.box(P.reedMat, f, -1, 1, 0, 0.05, -0.7, 0.7);
  jars(L, f, 3);
};

export const hamletYards: SiteProp = {
  id: 'yards--3500',
  until: LAID_OUT,
  build(b) {
    const [L, r] = [new Layers(), rng(3500)];
    const open = freeIn(-3500, LAID_OUT);
    const taken: [number, number, number][] = [];
    let beasts = 0;
    for (let i = 0; i < 620; i++) {
      const [x, z, k, rot] = [-66 + r() * 214, -86 + r() * 128, r(), r() * 6.28];
      const [t, v] = [r(), r()];
      // (nearer to the huts there is more of it)
      if (!near(x, z, 3 + t * t * 11, -3400, LAID_OUT)) continue;
      const m = k < 0.18 ? 1.3 : k < 0.32 ? 1.9 : k < 0.42 ? 1.6 : k < 0.5 ? 2.7 : k < 0.62 ? 3.3 : 1.5;
      if (!open(x, z, m) || taken.some(([a, c, s]) => Math.hypot(a - x, c - z) < s + m + 0.4) || taken.length > 92) continue;
      taken.push([x, z, m]);
      const y = ground(x, z);
      const f = frame(x, y + 0.02, z, rot);
      if (k < 0.18) hearth(L, f);
      else if (k < 0.32) rack(L, f, v < 0.4);
      else if (k < 0.42) bins(L, f);
      else if (k < 0.5) rubbish(L, f, 0.6 + v * 0.4, ASH);
      else if (k < 0.62) {
        reedPen(L, f, 4.8, 3.8);
        for (let n = 0; n < 3; n++) goat(L, frame(x + (r() - 0.5) * 2.4, y, z + (r() - 0.5) * 2, r() * 6), HIDE[n]);
      } else if (k < 0.72) mat(L, f);
      else if (k < 0.78) straw(L, f, 0.6);
      else if (k < 0.82) awning(L, f, 2.6, 2.2, P.reedMat, 1.9);
      else if (k < 0.86) bricks(L, f, P.reedMat); // bundles of reeds, cut for walls
      else if (k < 0.93) for (let n = 0; n < 3; n++) goat(L, frame(x + (r() - 0.5) * 3, y, z + (r() - 0.5) * 3, r() * 6), HIDE[Math.floor(r() * 3)]);
      else if (k < 0.97) beasts++ < 4 && donkey(b, [x, y, z], rot, {});
      else if (k < 0.985) sycamoreFig(b, 7 + v * 2, [x, y - 0.1, z], { seed: i });
      else b.tree(9 + v * 3, { kind: 'palm', at: [x, y - 0.1, z] });
    }
    L.add(b);
  },
};
