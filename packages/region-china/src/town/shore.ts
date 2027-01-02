import { P, mix, tint, type Builder, type SiteProp, type Vec3 } from '@ah/kit';
import { GRAND_END } from './ground';
import { DEPTH, GRAND, MOAT, WATER } from './plan';
import { Layers, between, pick, reeds as clump, rng, type Fr, type Rng } from './small';
import { drawBank, type Bank } from './water';

/*
 * The edges of the waters that are dug straight.
 *
 * In the town a canal is walled, and people come down to it: flights of stone steps let into the quay every thirty or
 * forty metres, each with a boat or two (the "river steps" of every water town). In the country its banks are earth, which
 * slumps and grows over: an uneven apron of mud and turf along the water, with reeds standing in the shallows.
 */

/** A frame on a bank: x along it, z out over the water. */
const onBank = (k: Bank, u: number): Fr => (k.axis === 'z' ? (x, y, z): Vec3 => [u + k.water * x, y, k.at + k.water * z] : (x, y, z): Vec3 => [k.at + k.water * z, y, u - k.water * x]);

// ------------------------------------------------------------------ steps

const HULL = [0x6b5038, 0x59452f, 0x7a6146, 0x4f4034];
/** A small boat of the canals lying along x: 20 triangles, a hood of matting 8 more. */
function skiff(L: Layers, f: Fr, x: number, z: number, r: Rng): void {
  const c = pick(r, HULL);
  const [l, w, y, t] = [between(r, 2.6, 3.6), 0.8, WATER - 0.05, WATER + 0.5];
  const T = L.of(c);
  for (const s of [-1, 1]) {
    const q = (a: Vec3, b: Vec3, d: Vec3, e: Vec3) => (s > 0 ? T.quad(a, b, d, e) : T.quad(b, a, e, d));
    q(f(x - l * 0.6, y, z + s * w), f(x + l * 0.6, y, z + s * w), f(x + l * 0.6, t, z + s * w), f(x - l * 0.6, t, z + s * w));
    for (const e of [-1, 1]) {
      const [a, b, d] = [f(x + e * l * 0.6, y, z + s * w), f(x + e * l, t + 0.15, z), f(x + e * l * 0.6, t, z + s * w)];
      if (s * e > 0) T.tri(a, b, d);
      else T.tri(b, a, d);
    }
  }
  const D = L.of(tint(c, -0.12));
  D.quad(f(x - l * 0.6, t - 0.12, z + w), f(x + l * 0.6, t - 0.12, z + w), f(x + l * 0.6, t - 0.12, z - w), f(x - l * 0.6, t - 0.12, z - w));
  for (const e of [-1, 1]) {
    const [a, b, d] = [f(x + e * l * 0.6, t - 0.12, z + w), f(x + e * l, t + 0.14, z), f(x + e * l * 0.6, t - 0.12, z - w)];
    if (e > 0) D.tri(a, b, d);
    else D.tri(b, a, d);
  }
  if (r() < 0.55) {
    const H = L.of(0x3a352f);
    const [a, b] = [x - l * 0.4, x + l * 0.2];
    const arc: [number, number][] = [[w, 0], [w * 0.7, 0.75], [-w * 0.7, 0.75], [-w, 0]];
    for (let i = 0; i < 3; i++) H.quad(f(a, t + arc[i][1], z + arc[i][0]), f(b, t + arc[i][1], z + arc[i][0]), f(b, t + arc[i + 1][1], z + arc[i + 1][0]), f(a, t + arc[i + 1][1], z + arc[i + 1][0]));
  }
}

/** Steps down the face of every stone bank that is long enough, on its water side, and boats at their foot. */
export function flights(id: string, since: number, runs: Bank[], every = 38): SiteProp[] {
  const r = rng(since + runs.length);
  const at: { k: Bank; u: number; turn: 1 | -1; boats: number; seed: number }[] = [];
  for (const k of runs) {
    const len = k.b - k.a;
    const n = Math.floor((len - 6) / every) + (len > 13 ? 1 : 0);
    for (let i = 0; i < n; i++) at.push({ k, u: k.a + (len * (i + 0.5)) / n + between(r, -3, 3), turn: r() < 0.5 ? 1 : -1, boats: r() < 0.55 ? 1 : 0, seed: Math.floor(r() * 1e5) });
  }
  return [
    {
      id,
      since,
      build(b) {
        const L = new Layers();
        const stone = mix(P.jinshanGranite, P.qingLimestone, 0.4);
        for (const { k, u, turn } of at) {
          const g = onBank(k, u);
          const f: Fr = turn > 0 ? g : (x, y, z) => g(-x, y, z);
          const T = (i: number) => L.of(tint(stone, i % 2 ? 0.05 : -0.03));
          // five steps along the wall, and a slab just over the water
          const W: [number, number] = [0.3, 1.5];
          const put = (x0: number, x1: number, y: number, i: number) => {
            const q = (a: Vec3, c: Vec3, d: Vec3, e: Vec3) => (turn > 0 ? T(i).quad(a, c, d, e) : T(i).quad(e, d, c, a));
            q(f(x0, y, W[1]), f(x1, y, W[1]), f(x1, y, W[0]), f(x0, y, W[0]));
            q(f(x0, -DEPTH, W[1]), f(x1, -DEPTH, W[1]), f(x1, y, W[1]), f(x0, y, W[1]));
            q(f(x1, -DEPTH, W[1]), f(x1, -DEPTH, W[0]), f(x1, y, W[0]), f(x1, y, W[1]));
            if (i === 0) q(f(x0, -DEPTH, W[0]), f(x0, -DEPTH, W[1]), f(x0, y, W[1]), f(x0, y, W[0]));
          };
          for (let i = 0; i < 5; i++) put(-2.2 + i * 0.5, -1.7 + i * 0.5, -0.08 - i * 0.19, i);
          put(0.3, 2.3, WATER + 0.16, 5);
        }
        L.add(b);
      },
    },
    {
      id: `boats-${id}`,
      since,
      build(b) {
        const L = new Layers();
        for (const { k, u, turn, boats, seed } of at) if (boats) skiff(L, onBank(k, u), turn * 1.6, 2.6, rng(seed));
        L.add(b);
      },
    },
  ];
}

// ------------------------------------------------------------------ the quay of the suburb

/** The west suburb's side of the Grand Canal is walled with stone from the Southern Song (no source: about when its street is built up). */
const QUAY = 1160;
const CUTS: [number, number][] = [[-16, 16]]; // (the mouth of the city canal)
const suburb: Bank[] = [[MOAT.north[0], CUTS[0][0]], [CUTS[0][1], GRAND.south[0]]].map(([a, b]) => ({ axis: 'x', at: GRAND.west[1], water: -1, a, b }));
const quay: SiteProp = {
  id: 'quays-grand-canal-suburb',
  since: QUAY,
  build(b: Builder) {
    for (const k of suburb) drawBank(b, k, mix(P.jinshanGranite, P.qingLimestone, 0.35));
  },
};

// ------------------------------------------------------------------ banks of earth

/** An uneven apron of earth over the straight edge, and reeds in the shallows; `wide` how far it reaches into the water. */
function earth(b: Builder, runs: Bank[], seed: number, reeds = 0.6, wide = 1): void {
  const L = new Layers();
  const r = rng(seed);
  const [turf, mud] = [L.of(0x7f8f52), L.of(0x857350)];
  for (const k of runs) {
    const n = Math.max(1, Math.round((k.b - k.a) / 5));
    const step = (k.b - k.a) / n;
    const w = Array.from({ length: n + 1 }, (_, i) => (i === 0 || i === n ? 0.7 : wide * (1.5 + 1.3 * Math.sin(i * 0.7 + seed) * Math.sin(i * 0.23) + between(r, -0.5, 0.9))));
    for (let i = 0; i < n; i++) {
      const f = onBank(k, k.a + i * step);
      // (x runs along the bank one way or the other, so the far end of a piece is found in the world)
      const e = onBank(k, k.a + (i + 1) * step);
      const flip = k.water < 0 !== (k.axis === 'x');
      const q = (T: typeof turf, a: Vec3, c: Vec3, d: Vec3, g: Vec3) => (flip ? T.quad(a, c, d, g) : T.quad(c, a, g, d));
      const [p, s] = [w[i], w[i + 1]];
      q(turf, e(0, -0.34, 0.3 + s * 0.3), f(0, -0.34, 0.3 + p * 0.3), f(0, 0.05, -1.1), e(0, 0.05, -1.1));
      q(mud, e(0, WATER - 0.12, 0.6 + s), f(0, WATER - 0.12, 0.6 + p), f(0, -0.34, 0.3 + p * 0.3), e(0, -0.34, 0.3 + s * 0.3));
      if (Math.sin((k.a + i * step) * 0.06 + seed) + between(r, -0.9, 0.9) < 1 - reeds * 2) continue;
      for (let m = 0; m < 2; m++) {
        const at = f(between(r, -2, 2), WATER - 0.1, 0.7 + p + between(r, -0.5, 0.7));
        clump(L, r, at[0], at[1], at[2], between(r, 1.4, 2.4), 3);
      }
    }
  }
  L.add(b);
}
const cut = (spans: [number, number][], ...gaps: [number, number][]): [number, number][] =>
  gaps.reduce((list, [p, q]) => list.flatMap(([a, c]): [number, number][] => (q <= a || p >= c ? [[a, c]] : ([[a, p], [q, c]] as [number, number][]).filter(([s, e]) => e - s > 3))), spans);

const bank = (axis: 'x' | 'z', at: number, water: 1 | -1, spans: [number, number][]): Bank[] => spans.map(([a, b]) => ({ axis, at, water, a, b }));
const NORTH_END = Math.max(-820, GRAND_END.north);
const [gw0, gw1] = GRAND.west;
const [gs0, gs1] = GRAND.south;
const DUG = 610;
const NEW_CUT = 1986;
const MOUTH: [number, number] = [gw0 - 1, gw1 + 1];

export const shoreProps: SiteProp[] = [
  quay,
  ...flights('quays-steps-suburb', QUAY, suburb, 33),
  {
    // the country side of the Grand Canal, west and north, and the whole of its way east
    id: 'water-edge-grand-canal',
    since: DUG,
    build(b) {
      earth(b, [
        ...bank('x', gw0, 1, cut([[NORTH_END, gs1]], [-15, 15])),
        ...bank('x', gw1, -1, [[NORTH_END, MOAT.north[0]]]),
        ...bank('z', gs1, -1, cut([[gw1 + 2, 1100]], [MOAT.west[0], MOAT.east[1] + 2])),
        ...bank('z', gs0, 1, [[MOAT.east[1], 1100]]),
      ], 3);
    },
  },
  {
    id: 'water-edge-corner',
    since: DUG,
    until: NEW_CUT,
    build: (b) => earth(b, bank('z', gs1, -1, [[gw0, gw1 + 2]]), 5, 0.8),
  },
  {
    id: 'water-edge-canal-1986',
    since: NEW_CUT,
    build: (b) => earth(b, [...bank('x', MOUTH[0] + 1, 1, [[gs1 + 6, 376]]), ...bank('x', MOUTH[1] - 1, -1, [[gs1 + 6, 376]])], 6, 0.5, 0.8),
  },
  {
    // the suburb's side before its quay
    id: 'water-edge-suburb',
    since: DUG,
    until: QUAY,
    build: (b) => earth(b, suburb, 7, 0.4),
  },
  {
    // the moat before its banks were faced (1351)
    id: 'water-edge-moat',
    since: -514,
    until: 1351,
    build: (b) =>
      earth(b, [
        ...bank('z', MOAT.north[0], 1, [[MOAT.west[0], MOAT.east[1]]]),
        ...bank('z', MOAT.north[1], -1, [[MOAT.west[1], MOAT.east[0]]]),
        ...bank('x', MOAT.west[0], 1, cut([[MOAT.north[1], gs0]], [-15, 15])),
        ...bank('x', MOAT.west[1], -1, cut([[MOAT.north[1], gs0]], [-15, 15])),
        ...bank('x', MOAT.east[1], -1, cut([[MOAT.north[0], gs0]], [-15, 15])),
        ...bank('x', MOAT.east[0], 1, cut([[MOAT.north[1], gs0]], [-15, 15])),
        ...bank('z', gs0, 1, [[MOAT.west[1], MOAT.east[0]]]),
        ...bank('z', gs1, -1, [[MOAT.west[0], MOAT.east[1]]]),
      ], 9, 0.45, 0.9),
  },
];
