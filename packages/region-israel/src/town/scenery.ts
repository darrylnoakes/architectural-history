import { P, bus, camel, coach, donkey, jeep, mix, oliveTree, oakTree, eucalyptus, tent, threshingFloor, tint, tractor, type SiteProp } from '@ah/kit';
import { terraces as farmTerraces } from '../lineages/farm/01-terraced-farm';
import { drawn as plots } from '../plots';
import { blockProps } from './blocks';
import { bend, ground } from './bend';
import { KEEP, MOSQUE, MOUND, STEP, X, Z, hillSteps, mound, rim, type P2 } from './plan';
import './railway'; // (first, for its poles and pylons, which the trees keep clear of)
import { SHRINE } from './roads';
import { Layers, awning, cart, crown, flat, frame, goat, jars, lorry, lowCar, lowPear, lowTree, oven, pen, rng, rubble, stones, straw, wood, type LowTree } from './small';
import { block, meet, type Block } from './sizes';
import { clearIn, freeIn, nearIn, plant, reserve } from './taken';

/*
 * What stands about in each age: orchards and vineyards, the terraces of the hills, the open ground between the houses,
 * threshing floors, flocks and tents, graves, trees along the streets, traffic.
 *
 * Everything asks taken.ts for free ground over the whole of its years, so it moves aside for whatever is built. Trees
 * set one by one also keep clear of one another: old trees first, then those along the streets, the hedges, the groves,
 * and last the trees in the gardens and those that grow wild. The engine's own woodland is not used: it is ten times as heavy.
 * What grows when: olives, vines, figs, almonds and oaks in every age; citrus groves from about 1700; prickly pear from
 * about 1700; eucalyptus after 1880; pines after 1920. Props draw their chances from their place in the list in
 * site.ts: add new ones at the end.
 */
const END = 2026;
const prop = (id: string, since: number, until: number, build: SiteProp['build']): SiteProp => {
  const p: SiteProp = { id, build };
  if (since > -3300) p.since = since;
  if (until < END) p.until = until;
  return p;
};
/** The stretches of years in which the country is planted afresh. */
const AGES: P2[] = [[-3300, -2500], [-2500, -1750], [-1750, -1150], [-1150, -586], [-586, -140], [-140, -50], [-50, 135], [135, 480], [480, 720], [720, 1068], [1068, 1270], [1270, 1500], [1500, 1700], [1700, 1883], [1883, 1920], [1920, 1948], [1948, 1957], [1957, 1978], [1978, 1995], [1995, 2018], [2018, END]];

/** Threshing floors on the level at the edge of the settlement, with their straw. */
const FLOORS: P2[] = [[128, 128], [146, 134], [100, 118], [88, 134], [-206, 104], [-222, 118], [-208, 132], [28, 226], [92, 236], [-66, 226], [-338, -178], [360, 112], [374, 126], [262, 40], [240, 45]];
const FLOOR_AGES: P2[] = [[-3300, -1750], [-1750, -586], [-586, 135], [135, 720], [720, 1270], [1270, 1700], [1700, 1883], [1883, 1948]];
// (no tree is planted on a floor)
for (const [a, c] of FLOOR_AGES) {
  const open = freeIn(a, c, { hard: true });
  for (const [x, z] of FLOORS) if (open(x, z, 7)) reserve(x + 1, z, 15, 14, 0, a, c, true);
}

// ------------------------------------------------------------------ single old trees

/** A few whole trees where people come close: beside the spring, the well, the church, the shrine. */
const LONE: [number, number, 'olive' | 'oak' | 'gum', number, number, number][] = [
  [238, -120, 'oak', 9, -3300, END], [-138, -222, 'oak', 8.5, 1274, END], [-6, -62, 'olive', 5.5, 1290, END], [78, 30, 'olive', 5.4, 300, END], [96, 68, 'olive', 5.6, 300, END], [136, 110, 'oak', 8, -900, END],
  [-268, -232, 'gum', 17, 1896, END], [-450, 180, 'gum', 18, 1890, END], [-448, 270, 'gum', 16, 1890, END], [-262, 176, 'gum', 17, 1890, END], [-456, -126, 'gum', 16, 1894, END], [-424, -118, 'gum', 18, 1894, END],
];
/** Where the masts of the telephone companies stand, and how high. */
const MASTS = [[-216, -262, 30], [100, 330, 32], [604, 150, 28]] as const;
for (const [x, z] of MASTS) plant(x + 1, z, 3, 1998, END);
for (const [x, z, kind, h, from, to] of LONE) plant(x, z, h * (kind === 'gum' ? 0.3 : 0.45), from, to);
const lone = [-3300, 300, 1274, 1896].map((a, i, l) => {
  const c = l[i + 1] ?? END;
  return prop(`groves-old-${a}`, a, c, (b) => {
    const open = freeIn(a, c, { hard: true });
    LONE.forEach(([x, z, kind, h, from, to], k) => {
      if (from > a + 8 || to < c || !open(x, z, 2.4)) return;
      const at: [number, number, number] = [x, ground(x, z) - 0.1, z];
      if (kind === 'olive') oliveTree(b, h, at, { ancient: a >= 1274, seed: k + 3 });
      else if (kind === 'oak') oakTree(b, h, at, { seed: k + 3 });
      else eucalyptus(b, h, at, { seed: k + 3 });
    });
  });
});

// ------------------------------------------------------------------ trees along the streets

/** Trees along the streets: [from, to, years, kind, metres apart, metres from the middle]. */
const AVENUES: [number, number, number, number, number, LowTree, number, number][] = [
  [X.station + 8, Z.colony, X.avenue - 8, Z.colony, 1886, 'street', 13, 7.6], [X.avenue, -140, X.avenue, 140, 1890, 'cypress', 11, 7.8], [X.station, -148, X.station, 204, 1896, 'gum', 24, 8.2],
  [-240, Z.jaffa, -52, Z.jaffa, 1896, 'street', 17, 7.4], [X.avenue + 8, Z.estate, 86, Z.estate, 1952, 'street', 15, 7.8], [X.avenue + 8, Z.farms, -48, Z.farms, 1957, 'street', 15, 7.8], [X.avenue + 8, Z.estate2, 86, Z.estate2, 1965, 'street', 15, 7.8],
  [X.trunk, 92, X.trunk, 340, 1952, 'street', 18, 7.8], [X.station + 8, Z.colony2, X.avenue - 8, Z.colony2, 1900, 'street', 15, 6.6], [100, Z.farms, 340, Z.farms, 1938, 'pine', 19, 6.6],
];
const streetTrees = ([[1886, 1896], [1896, 1935], [1935, 1952], [1952, 1957], [1957, 1965], [1965, 1978], [1978, END]] as P2[]).map(([a, c]) => {
  const L: [LowTree, number, number, number, number][] = [];
  const r = rng(77);
  const [open, clear] = [freeIn(a, c, { hard: true }), clearIn(a, c)];
  for (const [x0, z0, x1, z1, since, kind, step, off] of AVENUES) {
    const D = Math.hypot(x1 - x0, z1 - z0);
    const [ux, uz] = [(x1 - x0) / D, (z1 - z0) / D];
    for (let t = step / 2; t < D; t += step)
      for (const s of [-1, 1]) {
        const [x, z, h, k] = [x0 + ux * t - uz * off * s, z0 + uz * t + ux * off * s, r(), r()];
        const young = Math.min(1, 0.36 + (a - since + 6) / 45);
        const tall = { street: 6.5, cypress: 9, gum: 15, pine: 9 }[kind as 'gum'] * (0.85 + h * 0.3) * young;
        if (since > a + 1 || !open(x, z, kind === 'cypress' ? 0.7 : 1.7) || !clear(x, z, crown(kind, tall))) continue;
        L.push([kind, x, z, tall, k]);
      }
  }
  // (their ground is kept at the size they grow to, so that nothing beside them comes and goes)
  for (const [kind, x, z, tall] of L) plant(x, z, Math.max(crown(kind, tall), kind === 'cypress' ? 1 : 3), a, c);
  return prop(`trees-street-${a}`, a, c, (b) => {
    const T = new Layers();
    for (const [kind, x, z, tall, k] of L) lowTree(T, kind, x, ground(x, z), z, tall, k);
    T.add(b);
  });
});
// ------------------------------------------------------------------ hedges

/** Hedges of prickly pear and rows of cypresses round the groves. */
const HEDGES: [number, number, number, number, number, number, 'pear' | 'cypress'][] = [
  [-254, -290, -254, -212, 1720, 1960, 'pear'], [-196, -288, -196, -240, 1720, 1960, 'pear'], [-108, -288, -108, -222, 1720, 1960, 'pear'], [-52, -286, -52, -224, 1720, 1960, 'pear'],
  [-196, 96, -60, 96, 1710, 1951, 'pear'], [-232, 124, -232, 222, 1710, 1951, 'pear'], [-34, 112, 50, 112, 1710, 1951, 'pear'], [54, 118, 54, 216, 1710, 1951, 'pear'], [4, 192, 4, 226, 1710, 1951, 'pear'], [64, 192, 64, 226, 1710, 1951, 'pear'], [-326, -188, -326, -166, 1710, 1938, 'pear'],
  [-438, -108, -276, -108, 1895, 1955, 'cypress'], [-438, -16, -276, -16, 1895, 1955, 'cypress'], [-500, -126, -640, -126, 1898, 1985, 'cypress'], [-502, 26, -640, 26, 1898, 1985, 'cypress'], [-502, 86, -640, 86, 1925, 1990, 'cypress'], [-254, -404, -66, -404, 1895, 1972, 'cypress'], [-476, -434, -286, -434, 1902, 1990, 'cypress'],
  [166, -236, 372, -236, 1928, 1990, 'cypress'],
];
const hedgeAges = [[1710, 1885], [1885, 1951], [1951, 1990]] as P2[];
const hedges = hedgeAges.map(([a, c]) => {
  const H: ['pear' | 'cypress', number, number, number][] = [];
  const r = rng(900);
  const [open, clear] = [freeIn(a, c, { hard: true }), clearIn(a, c)];
  for (const [x0, z0, x1, z1, from, to, kind] of HEDGES) {
    if (Math.min(c, to) - Math.max(a, from) < (c - a) * 0.45) continue;
    const D = Math.hypot(x1 - x0, z1 - z0);
    const step = kind === 'pear' ? 1.9 : 3.2;
    for (let t = 0; t < D; t += step) {
      const [x, z, k] = [x0 + ((x1 - x0) * t) / D + (r() - 0.5) * 0.7, z0 + ((z1 - z0) * t) / D + (r() - 0.5) * 0.7, r()];
      if (k < 0.08 || !open(x, z, 1) || !clear(x, z, 1)) continue;
      H.push([kind, x, z, k]);
    }
  }
  for (const [, x, z] of H) plant(x, z, 1.1, a, c);
  return prop(`fields-hedges-${a}`, a, c, (b) => {
    const L = new Layers();
    for (const [kind, x, z, k] of H)
      if (kind === 'pear') lowPear(L, x, ground(x, z), z, k);
      else lowTree(L, 'cypress', x, ground(x, z), z, 7.5 + k * 3, k);
    L.add(b);
  });
});

// ------------------------------------------------------------------ orchards

interface Orchard {
  x0: number;
  x1: number;
  z0: number;
  z1: number;
  kind: LowTree;
  since: number;
  until: number;
  /** Metres between the trees, and how many of the places are planted. */
  step: number;
  share?: number;
  h?: number;
}
const orchard = (kind: LowTree, x0: number, x1: number, z0: number, z1: number, since: number, until: number, step: number, share = 0.92, h = 0): Orchard => ({ kind, x0, x1, z0, z1, since, until, step, share, ...(h ? { h } : {}) });
const ORCHARDS: Orchard[] = [
  // olives of the plain and the foot of the mound
  orchard('olive', 236, 372, 262, 352, -1750, -500, 11), orchard('olive', 236, 372, 262, 352, -200, 1960, 11), orchard('olive', 236, 372, 262, 340, 1960, END, 11, 0.5),
  orchard('olive', 90, 146, 150, 216, -1000, -560, 10.5), orchard('olive', 90, 170, 150, 216, 40, 1903, 10.5),
  orchard('olive', 340, 444, 60, 205, -1000, -560, 11, 0.8), orchard('olive', 340, 444, 60, 205, 40, 1130, 11, 0.8), orchard('olive', 340, 404, 60, 205, 1270, 1978, 11, 0.8),
  orchard('olive', -190, -60, 108, 196, 720, 1300, 11, 0.8), orchard('olive', -230, -60, 128, 220, 1300, 1952, 11, 0.85),
  orchard('olive', -30, 80, 122, 214, 720, 1700, 11, 0.8), orchard('olive', 56, 88, 122, 214, 1700, 1955, 11, 0.8),
  orchard('almond', -30, 70, 262, 340, -750, 1960, 9.5, 0.75), orchard('fig', 80, 200, 262, 300, -200, 1950, 12, 0.6),
  orchard('almond', 60, 190, -232, -196, 40, 1990, 9.5, 0.7), orchard('olive', 200, 270, -262, -196, -1000, 1970, 11, 0.75),
  // the gardens of the spring
  orchard('fig', 236, 276, -146, -128, -1700, END, 9, 0.8), orchard('palm', 178, 196, -146, -120, -1700, END, 7, 0.5, 9),
  // orange groves of the coast plain
  orchard('citrus', -430, -276, -290, -238, 1882, 1953, 6.4), orchard('citrus', -434, -272, -112, -20, 1890, 1958, 6.4), orchard('citrus', -250, -200, -284, -214, 1720, 1964, 6.4), orchard('citrus', -104, -56, -284, -226, 1720, 1966, 6.4),
  orchard('citrus', -640, -500, -120, 20, 1895, 1985, 7), orchard('citrus', -640, -505, 90, 240, 1908, 1990, 7), orchard('citrus', -250, -70, -400, -326, 1890, 1972, 7), orchard('citrus', -470, -290, -430, -326, 1900, 1990, 7.4),
  orchard('citrus', 170, 296, -290, -240, 1925, 1994, 7), orchard('citrus', 306, 372, -290, -240, 1925, 1990, 7),
  orchard('citrus', 120, 330, -470, -360, 1898, 1988, 7.6), orchard('citrus', -250, -70, -520, -412, 1904, 1976, 7.6), orchard('citrus', -450, -270, 380, 470, 1912, 1980, 7.6), orchard('citrus', -220, -70, 380, 480, 1921, 1972, 7.6),
  orchard('citrus', -640, -505, 262, 400, 1926, 1994, 7.6), orchard('citrus', -640, -510, -290, -190, 1905, 1990, 7.6), orchard('citrus', -30, 90, 380, 500, 1928, 1988, 7.6),
  // the old olive woods of the plain, thin and uneven
  orchard('olive', -460, -290, 190, 330, -900, 1100, 13, 0.6), orchard('olive', -620, -500, 130, 330, 300, 1890, 13, 0.62), orchard('olive', 120, 330, 400, 540, -700, 1925, 13, 0.66), orchard('olive', -200, -60, 380, 520, 40, 1900, 13, 0.6),
  orchard('olive', 90, 300, -480, -370, 100, 1880, 13, 0.55), orchard('olive', -440, -280, -470, -380, -300, 1880, 13, 0.55), orchard('almond', -620, -500, -120, 10, 40, 1880, 12, 0.5),
  // in the new century: avocado and olive
  orchard('fig', -470, -290, -430, -326, 1990, END, 9, 0.9, 4.6), orchard('olive', -640, -608, 60, 260, 1992, END, 7), orchard('olive', 170, 292, -286, -242, 1996, END, 7.5),
  // (on the ground of the winery's vines, which die about 1905; citrus stands about the colony's houses too)
  orchard('almond', -440, -270, 292, 340, 1905, 1980, 8.5, 0.8),
];
const orchards = AGES.map(([a, c], n): SiteProp => {
  const [open, clear] = [freeIn(a, c), clearIn(a, c)];
  const here = ORCHARDS.filter((o) => o.since <= a + 5 && o.until >= c - 5 || (o.since < c && o.until > a && Math.min(c, o.until) - Math.max(a, o.since) > (c - a) * 0.5));
  for (const o of here) reserve((o.x0 + o.x1) / 2, (o.z0 + o.z1) / 2, o.x1 - o.x0, o.z1 - o.z0, 0, a, c, true);
  return prop(`fields-orchard-${n + 1}`, a, c, (b) => {
    const L = new Layers();
    for (const o of here) {
      const r = rng(Math.round(o.x0 * 7 + o.z0 * 13 + 9000));
      for (let x = o.x0; x <= o.x1; x += o.step)
        for (let z = o.z0; z <= o.z1; z += o.step) {
          const [px, pz, h, k, s] = [x + (r() - 0.5) * o.step * 0.22, z + (r() - 0.5) * o.step * 0.22, r(), r(), r()];
          const tall = (o.h ?? { olive: 4.4, citrus: 3.3, almond: 4, fig: 4.2, palm: 9, oak: 6, pine: 10, gum: 14, cypress: 9, bush: 2, street: 6 }[o.kind]) * (0.8 + h * 0.45);
          if (s > (o.share ?? 1) || !open(px, pz, o.kind === 'citrus' ? 2 : 2.6) || !clear(px, pz, crown(o.kind, tall))) continue;
          lowTree(L, o.kind, px, ground(px, pz), pz, tall, k);
        }
    }
    L.add(b);
  });
});
// ------------------------------------------------------------------ vines

const VINE = mix(P.leaf, P.oliveLeaf, 0.35);
/** Whether a point lies on the riser between two terraces of the hills, where the dry stone wall stands. */
const onRiser = (x: number, z: number): boolean => {
  const u = x > 440 ? hillSteps(x, z) : 0;
  return u > 0.6 && u % 1 > 0.62 && u % 1 < 0.97;
};
/** Vineyards: rectangles of low rows along x or z. */
interface Vines {
  x0: number;
  x1: number;
  z0: number;
  z1: number;
  since: number;
  until: number;
  gap: number;
}
const vines = (x0: number, x1: number, z0: number, z1: number, since: number, until: number, gap = 3): Vines => ({ x0, x1, z0, z1, since, until, gap });
const VINES: Vines[] = [
  vines(150, 205, -78, 26, -40, 1960), vines(220, 294, -20, 26, -40, 1960), vines(296, 324, -56, 20, -40, 1900), vines(112, 146, -56, 14, 300, 1900),
  vines(152, 200, 140, 200, -1000, -500), vines(176, 200, 140, 200, 300, 700), vines(200, 262, 144, 196, 300, 700),
  vines(388, 440, -128, -40, -700, -560), vines(388, 402, -128, -40, 40, 1130), vines(340, 387, -128, -50, 40, 1130),
  vines(-430, -270, 296, 344, 1886, 1905), vines(-236, -204, 240, 330, 1886, 1957), vines(-430, -380, 80, 176, 1890, 1935), vines(-370, -270, 60, 176, 1890, 1936),
  vines(470, 560, 160, 300, -720, 1200, 4), vines(470, 560, 160, 300, 1500, END, 4),
];
const vineyards = AGES.map(([a, c], n): SiteProp => {
  const open = freeIn(a, c, { slopes: true });
  const here = VINES.filter((v) => Math.min(c, v.until) - Math.max(a, v.since) > (c - a) * 0.5);
  for (const v of here) reserve((v.x0 + v.x1) / 2, (v.z0 + v.z1) / 2, v.x1 - v.x0, v.z1 - v.z0, 0, a, c, true);
  return prop(`fields-vines-${n + 1}`, a, c, (b) => {
    const L = new Layers();
    for (const v of here) {
      const r = rng(Math.round(v.x0 * 3 + v.z0 * 5 + 7000));
      for (let x = v.x0; x < v.x1; x += v.gap)
        for (let z = v.z0; z < v.z1; z += 4) {
          const [k, h] = [r(), 0.75 + r() * 0.4];
          if (k < 0.06 || !open(x, z + 2, 2.4) || (v.x0 < 330 && mound(x, z) > 0 && mound(x, z + 4) < 0.985) || [0, 2, 3.7].some((e) => onRiser(x, z + e))) continue;
          const [ya, yb] = [ground(x, z), ground(x, z + 3.7)];
          if (Math.abs(ya - yb) > 1.4) continue;
          const T = L.of(k < 0.5 ? VINE : tint(VINE, 0.04));
          const p = (s: number, y: number, e: number): [number, number, number] => [x + s, (e ? yb : ya) + y, z + e * 3.7];
          T.quad(p(0.45, 0.1, 0), p(0.45, 0.1, 1), p(0.12, h, 1), p(0.12, h, 0));
          T.quad(p(-0.45, 0.1, 1), p(-0.45, 0.1, 0), p(-0.12, h, 0), p(-0.12, h, 1));
          T.quad(p(0.12, h, 0), p(0.12, h, 1), p(-0.12, h, 1), p(-0.12, h, 0));
        }
    }
    L.add(b);
  });
});

// ------------------------------------------------------------------ the hills

/** Dry stone walls along the risers of the terraces: well kept while the hills are farmed, broken in the poor centuries. */
const terraces = ([[-1050, -560, 0.94], [-560, -140, 0.7], [-140, 700, 0.97], [700, 1500, 0.82], [1500, 1948, 0.93], [1948, END, 0.72]] as [number, number, number][]).map(([a, c, whole]) =>
  prop(`fields-terraces-${a}`, a, c, (b) => {
    const [L, r] = [new Layers(), rng(31)];
    const open = freeIn(a, c, { hard: true });
    const dz = 9;
    const COL = mix(P.fieldStone, P.rendzinaSoil, 0.25);
    /** Where a terrace's riser stands at z. */
    const riser = (n: number, z: number): number | null => {
      let [lo, hi] = [440, 760];
      if (hillSteps(hi, z) < n) return null;
      for (let i = 0; i < 14; i++) {
        const m = (lo + hi) / 2;
        if (hillSteps(m, z) < n) lo = m;
        else hi = m;
      }
      return hi;
    };
    for (let n = 0; n < 17; n++)
      for (let z = -236; z < 520; z += dz) {
        if (r() > whole) continue;
        const [p, q] = [riser(n + 0.8, z), riser(n + 0.8, z + dz)];
        if (p === null || q === null || Math.abs(p - q) > 9 || !open((p + q) / 2, z + dz / 2, 4)) continue;
        // (only where the ground is really stepped: not on the shelves and beside the roads)
        const e = ground(p - 4, z);
        if (Math.abs(e - STEP * n) > 0.6 || Math.abs(ground(q - 4, z + dz) - STEP * n) > 0.6) continue;
        const T = L.of(r() < 0.5 ? COL : tint(COL, 0.03));
        const top = STEP * n + 1.75;
        // (nor on the steep bank north of the keep)
        if (Math.abs(p - KEEP.x) < 27 && z < KEEP.z - 20 && z > KEEP.z - 50) continue;
        // (nor where the slope is an even one and would bury the wall but for a sliver)
        if (Math.max(ground(p - 0.6, z), ground(q - 0.6, z + dz)) > top - 0.45) continue;
        T.quad([p - 0.5, STEP * n - 0.3, z], [q - 0.5, STEP * n - 0.3, z + dz], [q - 0.2, top, z + dz], [p - 0.2, top, z]);
        T.quad([p - 0.2, top, z], [q - 0.2, top, z + dz], [q + 0.8, top - 0.1, z + dz], [p + 0.8, top - 0.1, z]);
      }
    L.add(b);
  }));
const HILL_TREES: [number, number, number, number][] = [[-3300, -1050, 0.5, 1], [-1050, -140, 0.26, 0.3], [-140, 700, 0.3, 0.12], [700, 1500, 0.24, 0.3], [1500, 1925, 0.17, 0.25], [1925, 1948, 0.24, 0.2], [1948, END, 0.4, 0.2]];
/** Where the trees of the hills stand in any age, and how far their crowns reach. */
const HILL_WOOD: [number, number, number][] = [];
const hillTrees = HILL_TREES.map(([a, c, share, wild]) => {
  const open = freeIn(a, c);
  const wood: [LowTree, number, number, number, number][] = [];
  {
    const r = rng(52);
    for (let x = 470; x < 760; x += 12)
      for (let z = -260; z < 520; z += 12) {
        const [ax, pz, k, q, h] = [x + (r() - 0.5) * 9, z + (r() - 0.5) * 9, r(), r(), r()];
        // (down from the riser, if it falls on one, to the level of the terrace below it)
        let px = ax;
        while (onRiser(px + 0.8, pz)) px -= 0.8;
        // the forest planted in the 1920s and 1950s, on the hills south of the valley's mouth and north of it
        const forest = a >= 1925 && (Math.hypot((px - 660) / 80, (pz - 20) / 90) < 1 || (a >= 1948 && Math.hypot((px - 640) / 100, (pz + 220) / 50) < 1) || (a >= 1948 && Math.hypot((px - 640) / 70, (pz - 400) / 90) < 1));
        if (k > (forest ? 0.92 : share) || !open(px, pz, 2.6)) continue;
        const kind: LowTree = forest ? (q < 0.86 ? 'pine' : 'cypress') : q < wild ? (h < 0.6 ? 'oak' : 'bush') : h < 0.2 ? 'fig' : 'olive';
        const tall = { pine: 8 + h * 5, cypress: 9 + h * 3, oak: 5.5 + h * 3, bush: 1.8 + h, fig: 4, olive: 4.2 + h * 1.4 }[kind as 'pine'] ?? 4;
        wood.push([kind, px, pz, tall, q]);
        HILL_WOOD.push([px, pz, crown(kind, tall)]);
      }
  }
  return prop(`slopes-wood-${a}`, a, c, (b) => {
    const L = new Layers();
    for (const [kind, x, z, tall, q] of wood) lowTree(L, kind, x, ground(x, z), z, tall, q);
    L.add(b);
  });
});
/** Scrub on the sides of the mound. */
const scrub = prop('slopes-mound-scrub', -3300, END, (b) => {
  const [L, r] = [new Layers(), rng(88)];
  const open = freeIn(-3300, END, { slopes: true, hard: true });
  for (let i = 0; i < 420; i++) {
    const [x, z, k, h] = [50 + r() * 340, -140 + r() * 235, r(), r()];
    const [d, w] = rim(x, z);
    if (d < 1 || d > w + 3 || !open(x, z, 1.4)) continue;
    if (k < 0.7) lowTree(L, 'bush', x, ground(x, z), z, 0.7 + h * 0.9, h);
    else stones(L, frame(x, ground(x, z), z, k * 9), 0.9, P.mizziLimestone);
  }
  L.add(b);
});
/**
 * Ledges of bare limestone and scrub on the steep sides of the hill below the keep, thickest where it is steepest: nobody
 * tills such ground, and the rock comes out on it along the lie of the hill.
 */
const ledges = prop('slopes-keep-ledges', -3300, END, (b) => {
  const [L, r] = [new Layers(), rng(419)];
  const open = freeIn(-3300, END, { hard: true });
  const ROCK = mix(P.mizziLimestone, P.rendzinaSoil, 0.35);
  const got: [number, number, number][] = [];
  for (let i = 0; i < 3000 && got.length < 130; i++) {
    const [x, z, k, h, s] = [500 + r() * 126, -134 + r() * 128, r(), r(), r()];
    const [gx, gz] = [(ground(x + 3, z) - ground(x - 3, z)) / 6, (ground(x, z + 3) - ground(x, z - 3)) / 6];
    const steep = Math.hypot(gx, gz);
    if (steep < 0.22 + s * 0.24 || onRiser(x - 1.5, z) || onRiser(x + 1.5, z)) continue;
    const rock = k < 0.4;
    const reach = rock ? 1.6 + h * 1.5 : 0.9 + h * 0.5;
    if (!open(x, z, reach) || got.some(([u, v, m]) => Math.hypot(u - x, v - z) < m + reach) || HILL_WOOD.some(([u, v, m]) => Math.hypot(u - x, v - z) < m * 0.6 + reach)) continue;
    got.push([x, z, reach]);
    if (!rock) {
      lowTree(L, 'bush', x, ground(x, z) - 0.05, z, 0.8 + h * 0.9, s);
      continue;
    }
    // along the slope (a) and down it (d): a lip of rock that stands out of the ground below it and runs into it above
    const [ax, az, dx, dz] = [-gz / steep, gx / steep, -gx / steep, -gz / steep];
    const T = L.of(k < 0.2 ? ROCK : tint(ROCK, -0.04));
    const at = (u: number, v: number, y: number): [number, number, number] => {
      const [X, Z] = [x + ax * u + dx * v, z + az * u + dz * v];
      return [X, ground(X, Z) + y, Z];
    };
    const n = 3;
    const row = Array.from({ length: n + 1 }, (_, j) => {
      const u = -reach + (2 * reach * j) / n;
      const [out, high] = [0.45 + r() * 0.5, j === 0 || j === n ? 0.12 : 0.35 + r() * 0.5];
      const lip = at(u, out, 0);
      const back = at(u, -0.9 - r() * 0.5, 0.06);
      return [[lip[0], lip[1] - 0.5, lip[2]], [lip[0] - dx * 0.12, Math.min(back[1] + 0.1, lip[1] + high), lip[2] - dz * 0.12], back] as [number, number, number][];
    });
    for (let j = 0; j < n; j++)
      for (const e of [0, 1]) T.quad(row[j][e], row[j + 1][e], row[j + 1][e + 1], row[j][e + 1]);
  }
  L.add(b);
});

// ------------------------------------------------------------------ yards

const HIDE = [mix(P.rendzinaSoil, P.linenSail, 0.55), mix(P.terracotta, P.oakDark, 0.6), P.linenSail, 0x4a3f38];
/** The settled ground of each age, in which the open places between the houses are looked for. */
const MOUND_AREA = [100, 330, -80, 38] as const;
const ROMAN_AREA = [-36, 78, -152, 106] as const;
const SQUARE_AREA = [-216, 60, -152, 118] as const;
const YARDS: [number, number, readonly [number, number, number, number], number][] = [
  [-3300, -2900, MOUND_AREA, 1], [-2900, -2500, MOUND_AREA, 1], [-1750, -1550, MOUND_AREA, 0.8], [-1550, -1150, MOUND_AREA, 0.8], [-1150, -1050, MOUND_AREA, 0.8], [-1050, -733, MOUND_AREA, 0.8], [-733, -586, MOUND_AREA, 0.8], [-450, -225, MOUND_AREA, 0.6], [-225, -142, MOUND_AREA, 0.6], [-140, -50, MOUND_AREA, 0.6],
  [-140, 70, ROMAN_AREA, 0.8], [70, 140, ROMAN_AREA, 0.8], [140, 300, ROMAN_AREA, 0.8], [300, 720, ROMAN_AREA, 0.8], [720, 1068, SQUARE_AREA, 0.8], [1068, 1187, SQUARE_AREA, 0.7], [1187, 1270, SQUARE_AREA, 0.7], [1270, 1516, SQUARE_AREA, 0.8], [1516, 1750, SQUARE_AREA, 0.8], [1750, 1900, SQUARE_AREA, 0.8], [1900, 1935, SQUARE_AREA, 0.7], [1935, 1952, SQUARE_AREA, 0.6],
];
const yards = YARDS.map(([a, c, [x0, x1, z0, z1], full], n) =>
  prop(`yards-${n + 1}`, a, c, (b) => {
    const [L, r] = [new Layers(), rng(1200 + n * 17)];
    const open = freeIn(a, c, { hard: true });
    const [near, clear] = [nearIn(a, c), clearIn(a, c)];
    const got: [number, number, number][] = [];
    const place = (x: number, z: number, m: number) => {
      if (!open(x, z, m) || !clear(x, z, m) || got.some(([u, v, s]) => Math.hypot(u - x, v - z) < s + m)) return false;
      got.push([x, z, m]);
      return true;
    };
    let beasts = 0;
    for (let gx = x0; gx < x1; gx += 6)
      for (let gz = z0; gz < z1; gz += 6) {
        const [x, z, k, rot, s] = [gx + (r() - 0.5) * 4.5, gz + (r() - 0.5) * 4.5, r() / full, r() * 6.28, r()];
        if (k > 1 || !near(x, z, 9)) continue;
        const y = ground(x, z);
        const f = frame(x, y + 0.01, z, rot);
        if (k < 0.1) place(x, z, 1) && oven(L, f);
        else if (k < 0.17) place(x, z, 1.8) && straw(L, f, 0.7 + s * 0.4);
        else if (k < 0.27) place(x, z, 1.2) && wood(L, f);
        else if (k < 0.37) place(x, z, 1.3) && jars(L, f, 4 + Math.floor(s * 5));
        else if (k < 0.46) {
          if (!place(x, z, 3.2)) continue;
          pen(L, f, 5, 4);
          for (let i = 0; i < 3; i++) goat(L, frame(x + (r() - 0.5) * 2, y, z + (r() - 0.5) * 2, r() * 6), HIDE[Math.floor(r() * 4)]);
        } else if (k < 0.52) place(x, z, 2.1) && awning(L, f, 3, 2.4, s < 0.6 ? P.reedMat : P.linenSail);
        else if (k < 0.58) {
          if (!place(x, z, 1.4) || beasts++ > 9) continue;
          if (a >= 400 && s < 0.3) camel(b, [x, y, z], rot, { kneeling: s < 0.15, load: s > 0.1 });
          else donkey(b, [x, y, z], rot, { panniers: s < 0.6 });
        } else if (k < 0.72) place(x, z, 2.7) && lowTree(L, s < 0.45 ? 'fig' : s < 0.8 ? 'olive' : s < 0.9 && a > 300 ? 'palm' : 'almond', x, y, z, s >= 0.8 && s < 0.9 && a > 300 ? 8.5 : 4 + s * 1.5, s);
        else if (k < 0.8) place(x, z, 1.6) && stones(L, f, 0.9, P.fieldStone);
        else if (k < 0.86) {
          for (let i = 0; i < 4; i++) {
            const [u, v] = [x + (r() - 0.5) * 3, z + (r() - 0.5) * 3];
            if (open(u, v, 0.6)) goat(L, frame(u, ground(u, v), v, r() * 6), HIDE[Math.floor(r() * 4)]);
          }
        } else if (k < 0.93) place(x, z, 1.9) && rubble(L, f, 0.7, mix(P.rendzinaSoil, P.fieldStone, 0.4));
        else if (a >= 1700) place(x, z, 1.2) && lowPear(L, x, y, z, s);
      }
    L.add(b);
  }));

// ------------------------------------------------------------------ the fields

const floors = FLOOR_AGES.map(([a, c]) =>
  prop(`fields-threshing-${a}`, a, c, (b) => {
    const open = freeIn(a, c, { hard: true });
    const L = new Layers();
    FLOORS.forEach(([x, z], i) => {
      if (!open(x, z, 7) || (a < 135 && rim(x, z)[0] < 10)) return;
      const y = ground(x, z);
      threshingFloor(b, 6, [x, y, z], { heap: i % 2 === 0, seed: i + 1 });
      straw(L, frame(x + 8, ground(x + 8, z + 3), z + 3), 0.9);
      if (i % 3 === 0) donkey(b, [x + 2, y + 0.1, z + 2.4], 2.2);
    });
    L.add(b);
  }));
/** Flocks on the stubble and the slopes. */
const flocks = ([[-3300, -2500], [-2500, -1750], [-1750, -586], [-586, 135], [135, 1270], [1270, 1883], [1883, 1952]] as P2[]).map(([a, c], n) =>
  prop(`flocks-${a}`, a, c, (b) => {
    const [L, r] = [new Layers(), rng(300 + n)];
    const open = freeIn(a, c, { hard: true });
    for (const [x0, z0] of [[80, -250], [330, -180], [410, 130], [160, 250], [-160, -262], [-300, 60], [590, 210], [-130, 330]] as P2[])
      for (let i = 0; i < (n === 1 ? 20 : 12); i++) {
        const [x, z] = [x0 + (r() + r() - 1) * 16, z0 + (r() + r() - 1) * 11];
        if (open(x, z, 0.8) && !VINES.some((v) => v.since < c && v.until > a && x > v.x0 - 1 && x < v.x1 + 1 && z > v.z0 - 1 && z < v.z1 + 1)) goat(L, frame(x, ground(x, z), z, r() * 6.28), HIDE[Math.floor(r() * 4)]);
      }
    L.add(b);
  }));
/** Tents of goat hair: the herders of the centuries when the mound was empty, and the tribes who camp on the plain later on. */
const camp = (id: string, a: number, c: number, at: P2[]): SiteProp =>
  prop(`tents-${id}`, a, c, (b) => {
    const open = freeIn(a, c, { hard: true });
    const L = new Layers();
    at.forEach(([x, z], i) => {
      if (!open(x, z, 5)) return;
      tent(b, [x, ground(x, z), z], 0.2 + i * 0.25, { kind: 'goat-hair', w: 8.5, d: 4.4, h: 2.2 });
      jars(L, frame(x + 2, ground(x, z + 5), z + 4.8), 3);
      oven(L, frame(x - 3, ground(x - 3, z + 5), z + 5.2));
      if (i % 2 && a > -1000) camel(b, [x + 7, ground(x + 7, z + 3), z + 3], i, { kneeling: true });
      else if (i % 2) donkey(b, [x + 7, ground(x + 7, z + 3), z + 3], i);
    });
    L.add(b);
  });

// ------------------------------------------------------------------ graves

/** Low graves of stone in rows about a shrine or along a road: no writing and no signs on them. */
const graves = (id: string, a: number, c: number, area: [number, number, number, number], count: number, turn: number, kind: 'heap' | 'slab'): SiteProp =>
  prop(id, a, c, (b) => {
    const [L, r] = [new Layers(), rng(count * 7 + 5)];
    const open = freeIn(a, c, { hard: true });
    const [x0, x1, z0, z1] = area;
    const cols = Math.ceil(Math.sqrt((count * (x1 - x0)) / (z1 - z0)));
    const rows = Math.ceil(count / cols);
    for (let i = 0; i < cols; i++)
      for (let j = 0; j < rows; j++) {
        const [x, z, k] = [x0 + ((i + 0.5 + (r() - 0.5) * 0.5) * (x1 - x0)) / cols, z0 + ((j + 0.5 + (r() - 0.5) * 0.5) * (z1 - z0)) / rows, r()];
        if (k < 0.18 || !open(x, z, 1.4)) continue;
        const f = frame(x, ground(x, z) - 0.05, z, turn + (r() - 0.5) * 0.1);
        if (kind === 'heap') L.heap(mix(P.fieldStone, P.rendzinaSoil, k * 0.6), f, 0, 0, [[1.1, 0], [0.7, 0.35], [0, 0.45]], 6, 0.5);
        else {
          L.box(tint(P.mizziLimestone, (k - 0.5) * 0.08), f, -0.95, 0.95, 0, 0.35, -0.38, 0.38);
          L.box(P.mizziLimestone, f, -0.7, 0.7, 0.35, 0.55, -0.22, 0.22);
        }
      }
    L.add(b);
  });

// ------------------------------------------------------------------ streets

/** Gardens of the colony, the estates and the kibbutz: lawns are the ground's own; these are the trees in them. */
const gardens = ([[1892, 1935], [1935, 1960], [1960, 1985], [1985, END]] as P2[]).map(([a, c]) => {
  const trees: [LowTree, number, number, number, number][] = [];
  const r = rng(66);
  // (not in the groves and the vineyards either, nor in one another's crowns)
  const [open, groves, clear] = [freeIn(a, c, { hard: true }), freeIn(a, c, { groves: true }), clearIn(a, c)];
  const zones: [number, number, number, number, number, number][] = [[-440, -262, 186, 340, 1892, 11], [-250, 90, 106, 350, 1960, 12], [-250, -40, -150, 90, 1960, 12], [-34, 80, -150, 100, 1960, 12], [250, 350, 160, 250, 1945, 11], [-380, -262, -10, 180, 1951, 13], [90, 160, 200, 300, 1960, 14]];
  for (const [x0, x1, z0, z1, since, step] of zones) for (let x = x0; x < x1; x += step) for (let z = z0; z < z1; z += step) {
    const [px, pz, k, h] = [x + (r() - 0.5) * 7, z + (r() - 0.5) * 7, r(), r()];
    if (since > a + 15 || k > 0.7) continue;
    const kind: LowTree = k < 0.18 ? 'street' : k < 0.28 ? 'cypress' : k < 0.4 ? (a >= 1935 ? 'pine' : 'citrus') : k < 0.48 ? 'palm' : k < 0.6 ? 'citrus' : 'bush';
    const tall = { street: 6, cypress: 9, pine: 9, palm: 10, citrus: 3.4, bush: 1.6 }[kind as 'palm'] * (0.8 + h * 0.4);
    if (!open(px, pz, 1.8) || !groves(px, pz, crown(kind, tall) + 2) || !clear(px, pz, crown(kind, tall)) || trees.some(([q, u, v, w]) => Math.hypot(u - px, v - pz) < crown(q, w) + crown(kind, tall))) continue;
    trees.push([kind, px, pz, tall, h]);
  }
  for (const [kind, x, z, tall] of trees) plant(x, z, crown(kind, tall), a, c);
  return prop(`gardens-${a}`, a, c, (b) => {
    const L = new Layers();
    for (const [kind, x, z, tall, h] of trees) lowTree(L, kind, x, ground(x, z), z, tall, h);
    L.add(b);
  });
});

/**
 * What grows wild or stands alone in the fields: oaks, carobs and terebinths (drawn as oaks), old olives and scrub, in loose
 * clumps with open ground between them. Less of it in every age; since the 1930s also cypresses and gums along the fields' edges.
 */
const WILD: [number, number, number][] = [[-3300, -2000, 1], [-2000, -1150, 0.8], [-1150, -140, 0.62], [-140, 636, 0.5], [636, 1270, 0.55], [1270, 1700, 0.6], [1700, 1890, 0.45], [1890, 1950, 0.42], [1950, 1978, 0.45], [1978, 2018, 0.55], [2018, END, 0.6]];
const wild = WILD.map(([a, c, share]) => {
  const r = rng(611);
  const [open, clear] = [freeIn(a, c), clearIn(a, c)];
  const got: [LowTree, number, number, number, number][] = [];
  const clump = (x: number, z: number) => Math.sin(x * 0.021 + 1.3) * Math.sin(z * 0.026 + 0.4) + 0.55 * Math.sin(x * 0.057 - z * 0.049);
  for (let gx = -720; gx < 740; gx += 17)
    for (let gz = -740; gz < 700; gz += 17) {
      const [x, z, k, q, h, more] = [gx + r() * 15, gz + r() * 15, r(), r(), r(), r()];
      if (Math.hypot(x, z) > 740 || (x > 470 && z > -262 && z < 520)) continue;
      const n = clump(x, z);
      if (k > share * (0.13 + Math.max(0, n) * 0.34)) continue;
      const late = a >= 1930 && q > 0.72;
      const kind: LowTree = late ? (h < 0.4 ? 'cypress' : h < 0.75 ? 'gum' : 'pine') : q < 0.34 ? 'oak' : q < 0.56 ? 'olive' : 'bush';
      const tall = { oak: 5 + h * 3.6, olive: 4 + h * 1.6, bush: 1.2 + h * 1.3, cypress: 8 + h * 6, gum: 9 + h * 7, pine: 7 + h * 3 }[kind as 'oak'];
      const m = Math.max(1.2, crown(kind, tall));
      for (let i = 0; i < (kind === 'bush' ? 1 + Math.floor(more * 4) : 1); i++) {
        const [px, pz] = i ? [x + Math.sin(i * 2.3 + q * 9) * 3.4, z + Math.cos(i * 1.9 + h * 9) * 3] : [x, z];
        if (open(px, pz, m + 0.6) && clear(px, pz, m) && !got.some(([, u, v, w]) => Math.hypot(u - px, v - pz) < m + w * 0.3)) got.push([kind, px, pz, tall * (1 - i * 0.12), (h + i * 0.31) % 1]);
      }
    }
  return prop(`wild-growth-${a}`, a, c, (b) => {
    const L = new Layers();
    for (const [kind, x, z, tall, k] of got) lowTree(L, kind, x, ground(x, z), z, tall, k);
    L.add(b);
  });
});

type Lane = [ax: number, az: number, bx: number, bz: number, off: number, since: number, until?: number];
const LANES: Lane[] = [
  [-430, Z.jaffa, 380, Z.jaffa, 1.7, -3300], [X.trunk, 384, X.trunk, -270, 1.7, -3300], [X.trunk, 620, X.trunk, 392, 1.7, -3300, 1998], [X.trunk, -332, X.trunk, -620, 1.7, -3300], [-640, Z.jaffa, -500, Z.jaffa, 1.7, -3300],
  [-430, Z.colony, X.avenue - 6, Z.colony, 1.7, 1883], [X.avenue, -150, X.avenue, 312, 1.7, 1883], [X.station, -150, X.station, 256, 1.7, 1891],
  [X.avenue + 6, Z.estate, 88, Z.estate, 1.7, 1957], [X.avenue + 6, Z.estate2, 88, Z.estate2, 1.7, 1965], [X.avenue + 6, Z.farms, -46, Z.farms, 1.7, 1957],
];
type Ride = 'car' | 'bus' | 'lorry' | 'cart' | 'camel' | 'donkey' | 'coach' | 'tractor' | 'jeep';
const PAINT = { old: [P.castIron, 0x5a2c26, 0x2f3f33, 0x6a624e], mid: [P.white, 0x9fb4bd, 0x7c8d6b, 0xc9bfa4, 0x9a3f31], now: [P.white, 0xb9bdbd, 0x4b4f54, 0x34506e, 0x8f2f2a, P.white, 0xd8d8d4] };
/** Length and breadth of what moves on the roads, a draught animal before it included. */
const RIDE: Record<Ride, P2> = { car: [4.2, 1.8], bus: [11.5, 2.7], lorry: [8.6, 2], cart: [5.4, 1.6], camel: [3.4, 1.6], donkey: [2, 1.2], coach: [8, 2], tractor: [4, 2.2], jeep: [4, 1.8] };
interface Moving {
  kind: Ride;
  x: number;
  z: number;
  rot: number;
  q: number;
  b: Block;
}
type Traffic = [id: string, a: number, c: number, step: number, kind: (k: number) => Ride];
/** What is on the roads in an age: nothing stands in anything else where two roads cross. */
const moving = ([, a, c, step, kind]: Traffic): Moving[] => {
  const r = rng(step * 13 + Math.abs(a));
  const out: Moving[] = [];
  for (const [ax, az, bx, bz, off, since, until = Infinity] of LANES) {
    if (since > a + 6 || until < c - 20) continue;
    const D = Math.hypot(bx - ax, bz - az);
    const [ux, uz] = [(bx - ax) / D, (bz - az) / D];
    for (let t = 10 + r() * step; t < D - 4; t += step * (0.55 + r() * 0.9)) {
      const s = r() < 0.5 ? 1 : -1; // they drive on the right
      const [x, z] = [ax + ux * t - uz * off * s, az + uz * t + ux * off * s];
      if (Math.abs(x - X.rail) < 14) continue;
      const rot = Math.atan2(ux * s, uz * s);
      const [k, q] = [kind(r()), r()];
      const b = block(x, z, RIDE[k][1], RIDE[k][0], rot);
      if (!out.some((m) => meet(m.b, b, 0.5))) out.push({ kind: k, x, z, rot, q, b });
    }
  }
  return out;
};
const traffic = (t: Traffic): SiteProp => {
  const [id, a, c] = t;
  return prop(`carts-${id}`, a, c, (b) => {
    const L = new Layers();
    const paint = a < 1950 ? PAINT.old : a < 1985 ? PAINT.mid : PAINT.now;
    for (const { kind: k, x, z, rot, q } of moving(t)) {
      const y = ground(x, z) + 0.08;
      const f = frame(x, y, z, rot);
      const color = paint[Math.floor(q * paint.length)];
      if (k === 'car') lowCar(L, f, color);
      else if (k === 'bus') bus(b, [x, y, z], rot, { modern: a >= 1985 });
      else if (k === 'lorry') lorry(L, f, color, [P.terracotta, P.concrete, mix(P.leaf, P.oliveLeaf, 0.4), P.white][Math.floor(q * 4)], a >= 1985 ? 6 : 3.6);
      else if (k === 'camel') camel(b, [x, y, z], rot, { load: true });
      else if (k === 'donkey') donkey(b, [x, y, z], rot, { panniers: true });
      else if (k === 'coach') coach(b, [x, y, z], rot, { horses: true });
      else if (k === 'tractor') tractor(b, [x, y, z], rot);
      else if (k === 'jeep') jeep(b, [x, y, z], rot);
      else {
        cart(L, f, q < 0.6 ? [P.wheatRipe, P.linenSail, P.reedMat][Math.floor(q * 5)] : null);
        donkey(b, [x + Math.sin(rot) * 2.1, y, z + Math.cos(rot) * 2.1], rot);
      }
    }
    L.add(b);
  });
};
const TRAFFIC: Traffic[] = [
  ['first', -3300, -1000, 150, (k) => (k < 1 ? 'donkey' : 'cart')],
  ['iron', -1000, 400, 120, (k) => (k < 0.7 ? 'donkey' : 'cart')],
  ['camels', 400, 1870, 95, (k) => (k < 0.55 ? 'camel' : 'donkey')],
  ['coaches', 1870, 1920, 80, (k) => (k < 0.3 ? 'coach' : k < 0.55 ? 'camel' : k < 0.8 ? 'cart' : 'donkey')],
  ['thirties', 1920, 1950, 62, (k) => (k < 0.4 ? 'car' : k < 0.5 ? 'bus' : k < 0.65 ? 'lorry' : k < 0.8 ? 'cart' : 'camel')],
  ['fifties', 1950, 1965, 60, (k) => (k < 0.4 ? 'car' : k < 0.55 ? 'bus' : k < 0.75 ? 'lorry' : k < 0.85 ? 'jeep' : 'tractor')],
  ['seventies', 1965, 1985, 44, (k) => (k < 0.7 ? 'car' : k < 0.8 ? 'bus' : k < 0.95 ? 'lorry' : 'tractor')],
  ['today', 1985, END, 30, (k) => (k < 0.82 ? 'car' : k < 0.9 ? 'bus' : 'lorry')],
];
/** Cars standing at the kerbs of the estates and the colony, but not where one drives past in the same years: the roads are too narrow for both. */
const parked = (a: number, c: number, share: number): SiteProp =>
  prop(`cars-parked-${a}`, a, c, (b) => {
    const [L, r] = [new Layers(), rng(share * 100)];
    const paint = a < 1985 ? PAINT.mid : PAINT.now;
    const passing = TRAFFIC.filter((t) => t[1] < c && t[2] > a).flatMap(moving);
    for (const [z, x0, x1] of [[Z.estate, -244, 84], [Z.estate2, -244, 84], [Z.farms, -244, -52], [Z.colony, -426, -266], [Z.jaffa, -238, -56]] as const)
      for (let x = x0; x < x1; x += 5.8) {
        const [k, s, q] = [r(), r() < 0.5 ? -1 : 1, r()];
        if (k > share || [X.trunk, -143, X.east, X.west].some((v) => Math.abs(v - x) < 9)) continue;
        if (passing.some((m) => meet(m.b, block(x, z + s * 2.75, 4.2, 1.8, 0), 0.3))) continue;
        lowCar(L, frame(x, 0.06 + ground(x, z), z + s * 2.75, s > 0 ? Math.PI / 2 : -Math.PI / 2), paint[Math.floor(q * paint.length)]);
      }
    L.add(b);
  });
/** The slope of the farm of about 700 BC, which stays when the farm is a ruin. */
const farm = plots.find((p) => p.id === 'terraced-farm')!;
const leftTerraces = prop('terraces-left', -586, -286, (b) => b.group({ at: [farm.x, 0, farm.z], rot: [0, farm.rotY, 0] }, () => farmTerraces(b, P.fieldStone, true)));
/** Long low houses of plastic film over vegetables, on the plain north of the wadi. */
const tunnels = prop('fields-tunnels', 1982, END, (b) => {
  const L = new Layers();
  const open = freeIn(1982, END, { hard: true });
  const film = mix(P.white, 0xc8d6d2, 0.5);
  for (const [x0, z0, n] of [[-250, -372, 9], [-20, -470, 11], [180, -430, 10], [560, -470, 0]])
    for (let i = 0; i < n; i++) {
      const x = x0 + i * 9.4;
      if (!open(x, z0, 4) || !open(x, z0 - 30, 4) || !open(x, z0 + 30, 4)) continue;
      const T = L.of(i % 3 ? film : tint(film, -0.03));
      const p = (k: number, z: number): [number, number, number] => [x + Math.cos((k / 6) * Math.PI) * 4, 0.1 + Math.sin((k / 6) * Math.PI) * 3, z];
      for (let k = 0; k < 6; k++) {
        T.quad(p(k + 1, z0 - 30), p(k, z0 - 30), p(k, z0 + 30), p(k + 1, z0 + 30));
        T.tri(p(k, z0 + 30), p(k + 1, z0 + 30), [x, 0.1, z0 + 30]);
        T.tri(p(k + 1, z0 - 30), p(k, z0 - 30), [x, 0.1, z0 - 30]);
      }
    }
  L.add(b);
});
/** The park on the mound: a low fence round the top, benches, and pines for shade. */
const park = prop('park-benches', 1972, END, (b) => {
  const L = new Layers();
  const open = freeIn(1972, END, { hard: true });
  for (const [x, z, rot] of [[222, 6, 1.6], [206, -34, -1.6], [246, -18, 0], [196, 22, 3.1], [160, 34, 3.1], [286, -46, 1.6]] as const) if (open(x, z, 1)) L.box(P.oakDark, frame(x, MOUND.h, z, rot), -0.9, 0.9, 0.35, 0.45, -0.25, 0.25);
  const r = rng(12);
  for (const [x0, z0] of [[180, -10], [240, 30], [300, -20], [150, -60], [230, -66]] as P2[])
    for (let i = 0; i < 6; i++) {
      const [x, z, k] = [x0 + (r() - 0.5) * 22, z0 + (r() - 0.5) * 16, r()];
      if (open(x, z, 2.2) && rim(x, z)[0] < -4) lowTree(L, k < 0.5 ? 'olive' : 'almond', x, ground(x, z), z, 4.5 + k, k);
    }
  L.add(b);
});
/** Masts of the telephone companies. */
const masts = prop('poles-mobile', 1998, END, (b) => {
  for (const [x, z, h] of MASTS) {
    const y = ground(x, z);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      b.beam([x + Math.cos(a) * 1.4, y, z + Math.sin(a) * 1.4], [x + Math.cos(a) * 0.35, y + h, z + Math.sin(a) * 0.35], 0.14, 0.14, P.steel, flat);
      b.box(0.3, 1.9, 0.18, P.white, { at: [x + Math.cos(a) * 0.9, y + h - 2.4, z + Math.sin(a) * 0.9], ...flat });
    }
    for (let k = 1; k < 8; k++) b.box(2.6 - k * 0.26, 0.1, 0.1, P.steel, { at: [x, y + (h * k) / 8, z], ...flat });
    b.box(2.4, 2.2, 2, P.concrete, { at: [x + 3.2, y, z], ...flat });
  }
});

export const sceneryProps: SiteProp[] = [
  ...orchards,
  ...hedges,
  ...vineyards,
  ...terraces,
  ...hillTrees,
  scrub,
  ...lone,
  ...yards,
  ...floors,
  ...flocks,
  camp('herders', -2480, -2000, [[176, -188], [196, -196], [158, -200], [216, -184], [300, 170], [318, 178], [284, 180]]),
  camp('late', 1100, 1870, [[-330, 250], [-312, 262], [-350, 266], [360, -250], [378, -262]]),
  graves('graves-old', 135, 640, [140, 200, -186, -172], 40, 0, 'heap'),
  graves('graves-caliphs', 740, 1274, [-190, -144, -226, -190], 80, MOSQUE, 'slab'),
  graves('graves-shrine', 1274, 1931, [SHRINE.x - 34, SHRINE.x + 48, SHRINE.z - 34, SHRINE.z + 40], 150, MOSQUE, 'slab'),
  graves('graves-shrine-late', 1931, END, [SHRINE.x - 34, SHRINE.x + 48, SHRINE.z - 34, SHRINE.z + 26], 130, MOSQUE, 'slab'),
  ...streetTrees,
  ...gardens,
  ...TRAFFIC.map(traffic),
  parked(1962, 1985, 0.25),
  parked(1985, END, 0.6),
  tunnels,
  park,
  masts,
  ...blockProps,
  leftTerraces,
  ledges,
  ...wild,
];
