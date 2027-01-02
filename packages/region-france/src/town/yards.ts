import { P, mix, tint } from '@ah/kit';
import { Layers, rng, type Fr } from './small';
import { tree } from './trees';

/*
 * The strip of ground behind a house: what grew or stood on it in each age, between its walls. Local +z is the house's
 * end of it.
 */
export interface Yard {
  f: Fr;
  w: number;
  d: number;
  use: 'early' | 'kitchen' | 'court' | 'lawn';
  seed: number;
}

const BRICK = mix(P.briqueNord, 0xa08a74, 0.34);
const SOIL = [0x8a7152, 0x7d6648, 0x927a58];
const GREENS = [mix(P.leaf, P.crop, 0.4), P.leafDark, mix(P.leaf, P.leafDark, 0.5), mix(P.leaf, 0xb9c46a, 0.5)];

/** A shed with one slope of roof, high side to +z. */
function leanTo(L: Layers, f: Fr, x0: number, x1: number, z0: number, z1: number, wall: number, roof: number): void {
  const W = L.of(wall);
  W.quad(f(x0, -0.3, z1), f(x1, -0.3, z1), f(x1, 2.5, z1), f(x0, 2.5, z1));
  W.quad(f(x1, -0.3, z0), f(x0, -0.3, z0), f(x0, 1.7, z0), f(x1, 1.7, z0));
  W.quad(f(x1, -0.3, z1), f(x1, -0.3, z0), f(x1, 1.7, z0), f(x1, 2.5, z1));
  W.quad(f(x0, -0.3, z0), f(x0, -0.3, z1), f(x0, 2.5, z1), f(x0, 1.7, z0));
  L.of(P.oakDark).pane(f, x0 + 0.5, x0 + 1.3, 0, 1.9, z1 + 0.03);
  L.of(roof).quad(f(x0 - 0.15, 2.58, z1 + 0.2), f(x1 + 0.15, 2.58, z1 + 0.2), f(x1 + 0.15, 1.68, z0 - 0.2), f(x0 - 0.15, 1.68, z0 - 0.2));
}
export function yard(L: Layers, y: Yard): void {
  const r = rng(y.seed * 17 + 5);
  const { f, w, d } = y;
  const a = w / 2;
  const wall = y.use === 'early' ? P.oakSilver : y.use === 'court' ? BRICK : y.use === 'lawn' ? [mix(P.hedge, P.leafDark, 0.3), BRICK, P.oakSilver][Math.floor(r() * 3)] : mix(P.craie, P.gravel, 0.35);
  const h = y.use === 'early' ? 0.9 : 1.5;
  // one boundary wall to each strip, and one across its end
  L.box(wall, f, a - 0.16, a + 0.04, -0.5, h, -d, 0);
  L.box(tint(wall, -0.02), f, -a, a, -0.5, h, -d, -d + 0.18);
  const beds = (z0: number, z1: number) => {
    for (const s of [-1, 1]) for (let z = z0; z > z1 + 1.4; z -= 2.1) {
      const k = r();
      const [x0, x1] = s < 0 ? [-a + 0.35, -0.35] : [0.35, a - 0.4];
      if (k < 0.15) continue;
      L.box(SOIL[Math.floor(k * 30) % 3], f, x0, x1, -0.15, 0.1, z - 1.7, z);
      if (k > 0.3) L.box(GREENS[Math.floor(k * 50) % 4], f, x0 + 0.15, x1 - 0.15, 0.05, 0.22 + k * 0.35, z - 1.45, z - 0.25);
    }
  };
  if (y.use === 'early') {
    beds(-1.5, -Math.min(d, 9));
    if (d > 10) tree(L, f, 0.5, -d + 2.5, 3.6 + r(), 'fruit', r());
  } else if (y.use === 'kitchen') {
    const shed = d > 7 && r() < 0.5;
    beds(shed ? -4 : -2, d > 11 ? -d + 4.5 : -d + 0.6);
    if (shed) leanTo(L, f, -a, -a + 2.6, -3.4, 0, mix(P.oakSilver, P.limewash, 0.25), P.thatchOld);
    if (d > 11) for (const x of [-a * 0.45, a * 0.5]) tree(L, f, x, -d + 2.4, 3.4 + r() * 1.2, 'fruit', r());
  } else if (y.use === 'court') {
    // the back buildings of the railway age: workshops and privies round a paved court
    L.box(P.cobble, f, -a + 0.05, a - 0.2, -0.3, 0.05, -Math.min(d, 9), 0);
    const len = Math.min(d - 1, 4 + r() * 5);
    L.box(r() < 0.6 ? BRICK : P.enduitGris, f, -a, -a + w * 0.45, -0.4, 2.7, -d + 0.2, -d + 0.2 + len);
    L.box(r() < 0.5 ? P.ardoise : mix(P.tuilePlate, 0x7d6350, 0.38), f, -a - 0.05, -a + w * 0.45 + 0.15, 2.7, 2.9, -d + 0.1, -d + 0.35 + len);
    if (d > 10) tree(L, f, a * 0.45, -d + 3, 5 + r() * 2, r() < 0.5 ? 'fruit' : 'lime', r());
  } else {
    if (d > 6) L.box(mix(P.grass, P.leaf, 0.25), f, -a + 0.1, a - 0.25, -0.25, 0.06, -d + 0.3, -3);
    L.box(P.paving, f, -a + 0.1, a - 0.25, -0.25, 0.07, -3, 0);
    if (r() < 0.5) leanTo(L, f, -a + 0.3, -a + 2.6, -d + 0.5, -d + 2.6, [P.oakSilver, 0xa9a79c, 0x8a9a86][Math.floor(r() * 3)], 0x6f7678);
    if (r() < 0.3) L.box(0x4f6f8c, f, 0.1, 1.5, 0.06, 0.75, -2.2, -1);
    if (d > 7) tree(L, f, a * 0.35, -d + 2.6, 3.6 + r() * 2.5, r() < 0.5 ? 'fruit' : 'lime', r());
  }
}
