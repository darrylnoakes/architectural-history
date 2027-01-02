import { P, mix, tint, type SiteProp } from '@ah/kit';
import { Z, ground, type P2 } from './plan';
import { Layers, frame, goat, lowTree, pen, rng, straw } from './small';
import { freeIn, reserve } from './taken';

/*
 * The open country beyond the gardens: terraces held by dry-stone walls on the knoll and on the feet of the hills, walls
 * round the old fields, folds of stone with a hut, small chapels, and shrines on posts along the roads of our time.
 */
const END = 2026;
const STONE = mix(P.limestone, P.fieldStone, 0.45);

/** Walls along the slope where the ground reaches each of some heights, with olives and almonds on the strips between. */
interface Slope {
  id: string;
  x0: number;
  x1: number;
  z0: number;
  z1: number;
  /** Heights of the walls over the plain. */
  at: number[];
  since: number;
  until: number;
  part: number;
}
const SLOPES: Slope[] = [
  { id: 'hill-west', x0: -560, x1: -230, z0: 520, z1: 640, at: [3, 6, 9, 12, 15.5], since: -480, until: END, part: 0.62 },
  { id: 'hill-middle', x0: -120, x1: 150, z0: 540, z1: 690, at: [3, 6, 9, 12], since: 1000, until: END, part: 0.5 },
  { id: 'hill-east', x0: 190, x1: 470, z0: 540, z1: 640, at: [3, 6, 9, 12, 15.5], since: -350, until: END, part: 0.62 },
  { id: 'knoll-north', x0: 372, x1: 500, z0: 38, z1: 76, at: [3, 6.5, 10, 13.5], since: 1650, until: END, part: 0.5 },
];
const SPANS: P2[] = [[-480, 600], [600, 1000], [1000, 1650], [1650, 1950], [1950, END]];
const terraces = SLOPES.flatMap((s, n) => SPANS.filter(([a, c]) => s.since <= a && s.until >= c).map(([a, c]): SiteProp => {
  const open = freeIn(a, c, { slopes: true });
  const r = rng(880 + n);
  // (walls fall down in the thin centuries and since the fields were left)
  const part = s.part * (a === 600 ? 0.5 : a === 1950 ? 0.7 : 1);
  const walls: [P2, P2, number][] = [];
  const trees: [number, number, number, number][] = [];
  for (const [k, h] of s.at.entries()) {
    let last: P2 | null = null;
    for (let x = s.x0; x <= s.x1; x += 7) {
      let z = s.z0;
      while (z < s.z1 && ground(x, z) < h) z += 0.4;
      const here: P2 | null = z < s.z1 && z > s.z0 ? [x, z] : null;
      const [u, q, v] = [r(), r(), r()];
      if (here && last && Math.abs(here[1] - last[1]) < 4.5 && 0.5 + 0.5 * Math.sin(x / 31 + k * 2.1 + n) < part && open((x + last[0]) / 2, (z + last[1]) / 2, 3.6)) walls.push([last, here, u]);
      if (here && q < 0.42 && open(x + 2, z - 4, 2.4)) trees.push([x + 2, z - 4, v, u]);
      last = here;
    }
  }
  for (const [x, z] of trees) reserve(x, z, 3, 3, 0, a, c, true);
  return {
    id: `terraces-${s.id}-${a}`, since: a, ...(c === END ? {} : { until: c }),
    build(b) {
      const L = new Layers();
      for (const [[x0, z0], [x1, z1], u] of walls) L.box(tint(STONE, (u - 0.5) * 0.09), frame(x0, Math.min(ground(x0, z0), ground(x1, z1)), z0, Math.atan2(-(z1 - z0), x1 - x0)), 0, Math.hypot(x1 - x0, z1 - z0) - 0.02, -1, 0.7 + u * 0.35, -0.35, 0.35);
      for (const [x, z, v, u] of trees) lowTree(L, v < 0.75 ? 'olive' : v < 0.9 ? 'almond' : 'fig', x, ground(x, z), z, 3.6 + u * 1.6, u);
      L.add(b);
    },
  };
}));

/** Dry walls along the edges of old fields: [x0, z0, x1, z1]. */
const LINES: [number, number, number, number][] = [
  [-430, 78, -430, 146], [-646, 174, -474, 174], [-474, 174, -474, 254], [376, 394, 476, 394], [476, 394, 476, 456], [514, 234, 646, 234], [-426, 190, -296, 190], [-650, 14, -552, 14], [-552, 14, -552, 126],
  [244, 316, 244, 426], [-426, 346, -256, 346], [-256, 346, -256, 446], [-608, 374, -434, 374], [474, 334, 626, 334], [174, 434, 174, 536], [344, -14, 456, -14], [-566, 36, -464, 36], [-464, 36, -464, -44], [376, 196, 464, 196], [464, 196, 464, 260], [464, 54, 618, 54],
  [480, 156, 480, 204], [-346, 46, -256, 46], [-648, 258, -466, 258], [620, 30, 620, 150], [552, 156, 656, 156],
];
const walls = ([[-480, 600], [600, 1050], [1050, 1650], [1650, END]] as P2[]).map(([a, c], n): SiteProp => {
  const open = freeIn(a, c);
  return {
    id: `fields-walls-${a}`, since: a, ...(c === END ? {} : { until: c }),
    build(b) {
      const [L, r] = [new Layers(), rng(891)];
      LINES.forEach(([x0, z0, x1, z1], i) => {
        if (i % 4 > [2, 1, 2, 3][n]) return;
        const len = Math.hypot(x1 - x0, z1 - z0);
        const m = Math.round(len / 5);
        for (let k = 0; k < m; k++) {
          const [q, t] = [r(), (k + 0.5) / m];
          const [x, z] = [x0 + (x1 - x0) * t, z0 + (z1 - z0) * t];
          if (q < 0.14 || !open(x, z, 2.7)) continue;
          L.box(tint(STONE, (q - 0.5) * 0.1), frame(x, ground(x, z), z, Math.atan2(-(z1 - z0), x1 - x0)), -2.5, 2.46, -0.5, 0.55 + q * 0.5, -0.32, 0.32);
        }
      });
      L.add(b);
    },
  };
});

/** A fold: a pen of stone, a hut beside it, goats. */
const FOLDS: P2[] = [[-180, 566], [230, 566], [-430, 560], [500, 470], [-520, 300], [580, 200], [60, 560]];
const folds = ([[-700, 20], [20, 600], [600, 1050], [1050, 1650], [1650, 1958], [1958, END]] as P2[]).map(([a, c], n): SiteProp => {
  const open = freeIn(a, c, { slopes: true });
  const at = FOLDS.filter(([x, z], i) => (i + n) % 3 !== 0 && (a < 1950 || i < 4) && open(x, z, 9));
  for (const [x, z] of at) reserve(x, z, 17, 14, 0, a, c, true);
  return {
    id: `fields-folds-${a}`, since: a, ...(c === END ? {} : { until: c }),
    build(b) {
      const [L, r] = [new Layers(), rng(905 + n)];
      for (const [x, z] of at) {
        const rot = (r() - 0.5) * 0.8;
        const y = ground(x, z);
        pen(L, frame(x - 2.6, y, z, rot), 10, 8, STONE, 1.1);
        const f = frame(x + 5.6, Math.max(y, ground(x + 5.6, z)) - 0.1, z - 1, rot);
        L.box(STONE, f, -2, 2, -1.2, 1.9, -1.6, 1.6);
        if (a < 1950) L.heap(P.thatchOld, f, 0, 0, [[2.7, 1.8], [1.5, 2.8], [0, 3.5]], 8, 0.85);
        else L.box(0x9aa0a0, f, -2.2, 2.2, 1.9, 2, -1.9, 1.9);
        L.box(P.windowDark, f, -0.45, 0.45, 0, 1.6, 1.6, 1.63);
        for (let i = 0; i < 9; i++) {
          const [u, v] = [x - 2.6 + (r() - 0.5) * 7, z + (r() - 0.5) * 5];
          goat(L, frame(u, ground(u, v), v, r() * 6.3), [P.linenSail, P.linenSail, 0x4a3f38, mix(P.rendzinaSoil, P.linenSail, 0.5)][Math.floor(r() * 4)]);
        }
        straw(L, frame(x + 6, ground(x + 6, z + 4), z + 4), 0.8);
      }
      L.add(b);
    },
  };
});

/** Chapels of one room with an apse, washed white, under a tiled roof; the cypress is planted later. */
const CHAPELS: [x: number, z: number, rot: number, since: number][] = [[-484, 540, 1.6, 1140], [330, 552, 1.5, 1640], [596, 190, 1.55, 1730], [-300, 232, 1.6, 1180], [430, 108, 1.7, 1690]];
const chapels = CHAPELS.map(([x, z, rot, since], i): SiteProp | null => {
  if (!freeIn(since, END, { slopes: true })(x, z, 6)) return null;
  reserve(x, z, 12, 12, 0, since, END, true);
  return {
    id: `fields-chapel-${i + 1}`, since, solid: true,
    build(b) {
      const L = new Layers();
      const y = Math.max(ground(x - 2, z - 2), ground(x + 2, z + 2), ground(x, z)) + 0.05;
      const f = frame(x, y, z, rot);
      const [wall, roof] = [i % 2 ? P.whitewashAged : P.limewash, mix(P.coppi, P.tileBrown, 0.3)];
      L.box(wall, f, -2, 2, -1.6, 2.9, -3, 3);
      for (const s of [-1, 1]) {
        L.of(roof).quad(f(s * 2.35, 2.75, s * 3.25), f(s * 2.35, 2.75, -s * 3.25), f(0, 4.1, -s * 3.25), f(0, 4.1, s * 3.25));
        L.of(tint(roof, -0.15)).quad(f(s * 2.35, 2.7, -s * 3.25), f(s * 2.35, 2.7, s * 3.25), f(0, 4.05, s * 3.25), f(0, 4.05, -s * 3.25));
        L.of(wall).tri(f(-s * 2, 2.9, s * 3), f(s * 2, 2.9, s * 3), f(0, 4.03, s * 3));
      }
      // the apse to the east, the door to the west with a bell over it
      L.heap(wall, f, 0, -3, [[1.3, -1.5], [1.3, 2.1]], 9);
      L.heap(roof, f, 0, -3, [[1.5, 2.1], [0, 2.9]], 9);
      L.box([P.shutterBlueLevant, P.oakDark][i % 2], f, -0.5, 0.5, 0, 1.9, 3, 3.04);
      L.box(wall, f, -0.7, -0.45, 3.6, 5.1, 2.7, 3);
      L.box(wall, f, 0.45, 0.7, 3.6, 5.1, 2.7, 3);
      L.box(wall, f, -0.8, 0.8, 5.1, 5.35, 2.65, 3.05);
      L.heap(P.bronze, f, 0, 2.85, [[0.22, 4.5], [0.1, 4.9], [0, 4.95]], 6);
      for (const s of [-1, 1]) L.box(P.windowDark, f, s * 2 - 0.02, s * 2 + 0.02, 1.3, 1.9, -0.2, 0.2);
      L.box(STONE, f, -3.6, 3.6, -1.2, 0.02, 3, 6);
      b.collider(4, 6, { at: [x, y, z], rotY: rot });
      const g = f(3.8, 0, 4.4);
      lowTree(L, 'cypress', g[0], ground(g[0], g[2]), g[2], 8, 0.3);
      L.add(b);
    },
  };
}).filter((p): p is SiteProp => !!p);

/** Little shrines on posts that families put up by the road, with a lamp inside. */
const shrines: SiteProp = {
  id: 'poles-shrines', since: 1905,
  build(b) {
    const L = new Layers();
    const open = freeIn(1905, END);
    for (const [x, z, rot] of [[56, Z.isthmus + 7.4, 0], [470, Z.isthmus + 7.4, 0], [-430, -235, 0], [318, 60, 1.6], [-520, 163, 3.1], [338, 300, 1.6]]) {
      if (!open(x, z, 0.8)) continue;
      const f = frame(x, ground(x, z), z, rot);
      L.box(P.concreteWhite, f, -0.1, 0.1, 0, 1.1, -0.1, 0.1);
      L.box(P.whitewash, f, -0.28, 0.28, 1.1, 1.6, -0.25, 0.25);
      L.box(P.windowDark, f, -0.2, 0.2, 1.17, 1.52, 0.25, 0.26);
      L.heap(P.shutterBlueLevant, f, 0, 0, [[0.36, 1.6], [0.22, 1.82], [0, 1.9]], 8);
      L.box(P.whitewash, f, -0.02, 0.02, 1.88, 2.1, -0.02, 0.02);
    }
    L.add(b);
  },
};
export const countryProps: SiteProp[] = [...terraces, ...walls, ...folds, ...chapels, shrines];
