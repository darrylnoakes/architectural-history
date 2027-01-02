import { P, mix, tint, type SiteProp } from '@ah/kit';
import { GOODS, NOREN, WOOD, tub } from './house';
import { X, Z } from './plan';
import { along } from './scenery';
import { Layers, between, frame, pick, rng, tree, type Fr, type Rng } from './small';

/*
 * What stands before the shops: rain tubs with buckets stacked on them against fire, standing signs, hand carts, goods
 * and banners; then barrows, barrels and cycles; then crates, flower pots and cycles again. It stands on the strip
 * between the carriageway and the eaves, which `along` keeps clear at the mouths of other streets.
 */
type Thing = (L: Layers, lit: Layers, f: Fr, r: Rng) => void;

const wheel = (L: Layers, f: Fr, x: number, z: number, R: number, color: number) => {
  const T = L.of(color);
  const at = (a: number, k: number): [number, number, number] => f(x + Math.cos(a) * R * k, R + Math.sin(a) * R * k, z);
  for (let i = 0; i < 9; i++) {
    const [a, c] = [(i / 9) * 6.283, ((i + 1) / 9) * 6.283];
    T.quad(at(a, 0.84), at(c, 0.84), at(c, 1), at(a, 1));
    T.quad(at(c, 0.84), at(a, 0.84), at(a, 1), at(c, 1));
    if (i % 3 === 0) L.wire(color, at(a, 0.9), at(a + 3.14, 0.9), 0.03);
  }
};
/** A two-wheeled cart standing along the street with its shafts on the ground, some with a load. */
const cart: Thing = (L, _lit, f, r) => {
  for (const s of [-1, 1]) {
    wheel(L, f, 0, s * 0.62, 0.55, WOOD);
    L.wire(WOOD, f(-1.3, 0.68, s * 0.45), f(2.4, 0.1, s * 0.45), 0.05);
  }
  L.box(mix(WOOD, P.hinokiAged, 0.5), f, -1.3, 1, 0.62, 0.72, -0.5, 0.5);
  if (r() < 0.7) for (let i = 0; i < 3; i++) L.box(pick(r, [P.thatch, P.hinoki, P.cream]), f, -1.2 + i * 0.72, -0.56 + i * 0.72, 0.72, between(r, 1.1, 1.5), -0.45, 0.45);
};
const rainTubs: Thing = (L, _lit, f) => {
  tub(L, f, 0, 0, 0.85, 0.5);
  L.box(WOOD, f, -0.55, 0.55, 0.85, 0.9, -0.3, 0.3);
  for (const [x, y] of [[-0.34, 0.9], [0, 0.9], [0.34, 0.9], [-0.17, 1.2], [0.17, 1.2], [0, 1.5]]) L.box(P.hinoki, f, x - 0.15, x + 0.15, y, y + 0.28, -0.15, 0.15);
};
const sign: Thing = (L, lit, f, r) => {
  if (r() < 0.5) {
    lit.box(P.shojiPaper, f, -0.3, 0.3, 0.35, 1.35, -0.22, 0.22);
    for (const x of [-0.32, 0.32]) L.box(WOOD, f, x - 0.04, x + 0.04, 0, 1.45, -0.24, 0.24, false);
    L.face(pick(r, NOREN), f, 0, 0.23, -0.14, 0.14, 0.55, 1.2);
  } else {
    L.box(pick(r, [P.hinoki, P.cream, WOOD]), f, -0.3, 0.3, 0.5, 2, -0.05, 0.05);
    L.box(WOOD, f, -0.5, 0.5, 0, 0.12, -0.25, 0.25);
    L.box(WOOD, f, -0.05, 0.05, 0.1, 0.5, -0.05, 0.05, false);
    L.box(P.ibushiTileOld, f, -0.42, 0.42, 2, 2.1, -0.16, 0.16);
  }
};
/** Cloth on a tall bamboo pole. */
const banner: Thing = (L, _lit, f, r) => {
  const c = pick(r, NOREN);
  L.stem(P.bamboo, f(0, 0, 0), f(0, 4.4, 0), 0.05, 0.03, 4);
  const T = L.of(c);
  T.quad(f(0.05, 1.3, 0), f(0.62, 1.3, 0), f(0.62, 4.2, 0), f(0.05, 4.2, 0));
  T.quad(f(0.62, 1.3, 0), f(0.05, 1.3, 0), f(0.05, 4.2, 0), f(0.62, 4.2, 0));
};
const jars: Thing = (L, _lit, f, r) => {
  for (let i = 0; i < 5; i++) tub(L, f, -1 + i * 0.5, between(r, -0.15, 0.15), between(r, 0.35, 0.7), between(r, 0.17, 0.24), pick(r, [0x6b4a36, 0x7a6450, 0x54708a, P.hinokiAged]), P.oakDark);
};
const mats: Thing = (L, _lit, f, r) => {
  L.flat(mix(P.thatch, P.wattle, 0.3), f, -1.2, 1.2, -0.45, 0.45, 0.07);
  for (let i = 0; i < 6; i++) {
    const [x, z] = [-1 + (i % 3) * 0.75, i < 3 ? -0.38 : 0.04];
    L.box(P.wattle, f, x, x + 0.6, 0.07, 0.2, z, z + 0.36, false);
    L.flat(pick(r, GOODS), f, x + 0.03, x + 0.57, z + 0.03, z + 0.33, 0.19);
  }
};
const barrels: Thing = (L, _lit, f) => {
  for (const [x, y] of [[-0.5, 0], [0.4, 0], [-0.05, 0.75]]) tub(L, (u, v, w) => f(u, v + y, w), x, 0, 0.72, 0.38, mix(P.thatch, P.hinoki, 0.5), P.thatch);
};
/** A public well: a wooden kerb, two posts with a beam and a pulley, a bucket on its rope. */
const well: Thing = (L, _lit, f) => {
  for (const [x0, x1, z0, z1] of [[-0.55, 0.55, -0.55, -0.43], [-0.55, 0.55, 0.43, 0.55], [-0.55, -0.43, -0.43, 0.43], [0.43, 0.55, -0.43, 0.43]]) L.box(P.hinokiAged, f, x0, x1, 0, 0.72, z0, z1);
  L.flat(P.black, f, -0.43, 0.43, -0.43, 0.43, 0.4);
  for (const x of [-0.72, 0.72]) L.box(WOOD, f, x - 0.06, x + 0.06, 0, 2.3, -0.06, 0.06);
  L.box(WOOD, f, -0.95, 0.95, 2.2, 2.34, -0.07, 0.07);
  L.wire(P.cream, f(0.1, 2.2, 0), f(0.1, 1.15, 0), 0.02);
  tub(L, (u, v, w) => f(u, v + 0.8, w), 0.1, 0, 0.32, 0.17);
  tub(L, f, 1.1, 0.1, 0.4, 0.26);
};
/** Paper lanterns on a rail between two posts. */
const lanterns: Thing = (L, lit, f, r) => {
  const red = r() < 0.4;
  for (const x of [-0.95, 0.95]) L.box(WOOD, f, x - 0.05, x + 0.05, 0, 2.35, -0.05, 0.05);
  L.box(WOOD, f, -1.1, 1.1, 2.2, 2.3, -0.05, 0.05);
  for (const x of [-0.6, 0, 0.6]) {
    lit.stem(red ? 0xd8604a : P.shojiPaper, f(x, 1.55, 0), f(x, 2.12, 0), 0.19, 0.19, 7);
    for (const y of [1.5, 2.12]) L.box(P.black, f, x - 0.1, x + 0.1, y, y + 0.06, -0.1, 0.1);
  }
};
const cycle: Thing = (L, _lit, f, r) => {
  const c = pick(r, [P.black, P.black, P.totanBlue, P.vendingRed, P.steel]);
  for (const x of [-0.52, 0.52]) wheel(L, f, x, 0, 0.33, P.black);
  for (const [a, b] of [[[-0.52, 0.33], [-0.15, 0.8]], [[-0.15, 0.3], [-0.2, 0.9]], [[-0.15, 0.3], [0.4, 0.78]], [[-0.15, 0.75], [0.4, 0.78]], [[0.52, 0.33], [0.36, 1]]]) L.wire(c, f(a[0], a[1], 0), f(b[0], b[1], 0), 0.03);
  L.box(P.black, f, -0.34, -0.06, 0.88, 0.94, -0.07, 0.07);
  L.wire(P.steel, f(0.34, 1, -0.28), f(0.34, 1, 0.28), 0.03);
};
const pots: Thing = (L, _lit, f, r) => {
  const n = 3 + Math.floor(r() * 4);
  for (let i = 0; i < n; i++) {
    const x = -1.2 + i * 0.45;
    L.box(pick(r, [0x9a5a3c, P.mortarGrey, 0x54708a, P.white]), f, x, x + 0.3, 0, 0.28, -0.15, 0.15, false);
    tree(L, r, 'bush', ...f(x + 0.15, 0.2, 0), between(r, 0.4, 0.9), pick(r, [P.leaf, P.leafDark, 0xd8a59a, 0xc46a78, P.leaf]));
  }
};
const crates: Thing = (L, _lit, f, r) => {
  for (let i = 0; i < 4; i++) L.box(pick(r, [P.cladYellow, P.vendingRed, P.totanBlue, P.cladGreen]), f, -0.8 + (i % 3) * 0.5, -0.36 + (i % 3) * 0.5, i < 3 ? 0 : 0.34, i < 3 ? 0.32 : 0.66, -0.2, 0.2);
};
const boardSign: Thing = (L, _lit, f, r) => {
  const c = pick(r, [P.white, P.cladYellow, P.totanBlue, P.cream]);
  for (const s of [-1, 1]) L.of(c).quad(f(-0.3 * s, 0, 0.28 * s), f(0.3 * s, 0, 0.28 * s), f(0.3 * s, 1.05, 0.02 * s), f(-0.3 * s, 1.05, 0.02 * s));
};

const AGES: { id: string; since: number; until?: number; step: number; things: Thing[] }[] = [
  { id: 'edo', since: 1640, until: 1866, step: 5.2, things: [mats, rainTubs, sign, jars, cart, banner, lanterns, barrels, mats, well, cart, sign] },
  { id: 'meiji', since: 1866, until: 1938, step: 6.5, things: [sign, barrels, cart, banner, jars, lanterns, sign, cycle, cart, pots] },
  { id: 'showa', since: 1949, until: 1976, step: 7.5, things: [cycle, crates, pots, cycle, boardSign, banner, pots, crates] },
  { id: 'now', since: 1976, step: 11, things: [pots, cycle, boardSign, pots, banner] },
];
/** [axis, line, from, to, the distance of the things from the middle, how many years after the first]. */
const WHERE: ['x' | 'z', number, number, number, number, number][] = [
  ['x', Z.s1, -190, -66, 5.3, 0], ['x', Z.s1, -52, 60, 4.6, 3], ['z', X.main, -288, -190, 5.3, 6], ['z', X.main, -172, -90, 5.3, 8], ['z', X.second, -245, -88, 3.6, 11], ['z', X.main - 24, 24, 126, 4.6, 24],
];
/** The forecourt of the lords' inn, and the mouths of other streets. */
const KEEP: [number, number][] = [[-218, -201], [-188, -178], [-126, -104]];
/** The stretch under the arcade, where the shops put out their own goods. */
const ARCADE: [number, number][] = [[-56, 41]];
export const streetProps: SiteProp[] = AGES.flatMap((a, ai) =>
  WHERE.map(([axis, line, u0, u1, off, lag], wi): SiteProp => {
    const p: SiteProp = {
      id: `signs-street-${a.id}-${wi + 1}`, since: a.since + lag,
      build(b) {
        const [L, lit] = [new Layers(), new Layers()];
        const r = rng(ai * 50 + wi + 9);
        for (const side of [-1, 1]) for (const [x, z] of along(axis, line, u0 + (side > 0 ? 2 : 0), u1, a.step, side * off, axis === 'z' ? KEEP : a.since > 1900 ? ARCADE : [])) {
          const k = Math.floor(r() * a.things.length);
          const shift = between(r, -1, 1);
          const turn = axis === 'x' ? (side > 0 ? Math.PI : 0) : side > 0 ? -Math.PI / 2 : Math.PI / 2;
          if (r() < 0.82) a.things[k](L, lit, frame(x + (axis === 'x' ? shift : 0), 0.05, z + (axis === 'x' ? 0 : shift), turn), r);
        }
        L.add(b);
        lit.add(b);
      },
    };
    if (a.until !== undefined) p.until = a.until + lag;
    return p;
  }),
);
