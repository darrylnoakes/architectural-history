import { P, mix, type Builder, type Site, type SiteProp } from '@ah/kit';
import { highways } from './highway';
import { hillTone, wooded } from './plan';
import { dryLand, freeYears, height } from './taken';
import { Layers, TONES, between, canopy, pick, rng, tree, type Rng, type TreeSort } from './small';

/*
 * The woods, all planted by the town itself.
 *
 * The hills: broad woods with cedars until the middle ages. Then the villages cut them for firewood, leaves and
 * grass, and what is left is thin red pine and coppice with bare patches (the hills south of the lake were known for
 * it; planting against the slides began in 1878). From the 1950s they are planted with cedar in blocks. Since about
 * 1990 little is cut, and the broad trees close up between the blocks. Each hill is done in parts, years apart.
 *
 * The plain: open wood until the land is taken for fields, streets and houses, and a few trees in what is left over.
 */
const A = 1180;
const SORTS: TreeSort[] = ['oak', 'pine', 'big', 'leaf'];

interface Spot {
  x: number;
  z: number;
  k: number;
}
/** Points about `step` apart over a rectangle. */
function spread(x0: number, x1: number, z0: number, z1: number, step: number, seed: number): Spot[] {
  const r = rng(seed);
  const out: Spot[] = [];
  let k = 0;
  for (let x = x0, i = 0; x < x1; x += step * 0.87, i++) for (let z = z0 + (i % 2) * step * 0.5; z < z1; z += step) out.push({ x: x + between(r, -0.28, 0.28) * step, z: z + between(r, -0.28, 0.28) * step, k: k++ });
  return out;
}

/** Three firs close together, seen from far off: 15 triangles. */
function firs(L: Layers, r: Rng, x: number, y: number, z: number, h: number): void {
  const T = L.of(pick(r, TONES.cedar));
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * 6.28 + r();
    const [cx, cz, w, t] = [x + Math.sin(a) * 4.6, z + Math.cos(a) * 4.6, between(r, 3.6, 4.6), h * between(r, 0.85, 1.1)];
    for (let k = 0; k < 5; k++) {
      const [p, q] = [(k / 5) * 6.283, ((k + 1) / 5) * 6.283];
      T.tri([cx + Math.sin(p) * w, y + h * 0.1, cz + Math.cos(p) * w], [cx + Math.sin(q) * w, y + h * 0.1, cz + Math.cos(q) * w], [cx, y + t, cz]);
    }
  }
}

const hillSpots = spread(-260, 1560, -1290, 740, 19.5, 5).filter(({ x, z }) => wooded(x, z) && dryLand(x, z, 8) && freeYears(x, z, 4).some(([, to]) => to === Infinity));
const PARTS = 14;
const part = ({ x, z }: Spot) => (Math.floor((x + 400) / 210) * 3 + Math.floor((z + 1400) / 230) * 5) % PARTS;
/** The blocks of planted cedar, about 90 m across. */
const planted = ({ x, z }: Spot) => hillTone(Math.floor((x + z * 0.3) / 92), Math.floor((z - x * 0.3) / 84)) < 0.46;

type Age = 'wild' | 'coppice' | 'planted' | 'closed';
function hillWood(b: Builder, list: Spot[], age: Age): void {
  const L = new Layers();
  for (const s of list) {
    const r = rng(s.k * 3 + 1);
    const { x, z } = s;
    const y = height(x, z);
    const near = Math.hypot(x - 90, z + 100) < 400;
    if (age === 'coppice') {
      // thin, low, with open ground
      if (hillTone(Math.floor(x / 60), Math.floor(z / 60)) < 0.2 || r() < 0.08) continue;
      if (r() < 0.55) tree(L, r, 'pine', x, y, z, between(r, 8, 12));
      else canopy(L, r, x, y, z, between(r, 6, 8.5), between(r, 4.5, 6), TONES.leaf);
    } else if ((age === 'planted' || age === 'closed') && planted(s)) firs(L, r, x, y, z, age === 'planted' ? between(r, 8, 12) : between(r, 14, 19));
    else if (age === 'planted' && r() < 0.4) tree(L, r, 'pine', x, y, z, between(r, 9, 13));
    else if (age === 'wild' && r() < 0.22) firs(L, r, x, y, z, between(r, 15, 21));
    else {
      canopy(L, r, x, y, z, between(r, 9.5, 12), between(r, 7, 9.5), r() < 0.5 ? TONES.broad : TONES.leaf);
      if (near && r() < 0.3) tree(L, r, 'oak', x + 7, height(x + 7, z + 5), z + 5, between(r, 8, 12));
    }
  }
  L.add(b);
}
const woodsOnHills: SiteProp[] = Array.from({ length: PARTS }, (_, k) => k).flatMap((k): SiteProp[] => {
  const list = hillSpots.filter((s) => part(s) === k);
  if (!list.length) return [];
  const [a, c, d] = [A + ((k * 5) % PARTS) * 21, 1951 + ((k * 3) % PARTS) * 2, 1988 + ((k * 9) % PARTS) * 2];
  return [
    { id: `woods-hills-${k}-wild`, until: a, build: (b) => hillWood(b, list, 'wild') },
    { id: `woods-hills-${k}-coppice`, since: a, until: c, build: (b) => hillWood(b, list, 'coppice') },
    { id: `woods-hills-${k}-planted`, since: c, until: d, build: (b) => hillWood(b, list, 'planted') },
    { id: `woods-hills-${k}-closed`, since: d, build: (b) => hillWood(b, list, 'closed') },
  ];
});

// ------------------------------------------------------------------ the plain

const FIRST = -300;
/** The years in which a part of the plain's woods is cleared. */
const CLEARED = [-200, 40, 100, 250, 260, 360, 450, 675, 710, 760, 900, 1100, 1250, 1380, 1500, 1603, 1650, 1700, 1750, 1800, 1850, 1889, 1927, 1957, 1966, 1979, 1996];
const plain = new Map<number, { s: Spot; sort: TreeSort }[]>();
for (const s of spread(-225, 1000, -760, 760, 16, 11)) {
  const { x, z } = s;
  if (wooded(x, z) || !dryLand(x, z, 5) || height(x, z) < -0.3) continue;
  const open = freeYears(x, z, 3.5)[0];
  if (!open || open[0] !== -Infinity) continue;
  const r = rng(s.k + 0.5);
  // thick in some places and open in others
  if (r() > 0.45 + 0.75 * (0.5 + 0.5 * Math.sin(x / 47 + 1.3 * Math.sin(z / 61)) * Math.cos(z / 53 + x / 190))) continue;
  // the clearing round the village is wide from the start
  if (Math.hypot(x - 8, z - 80) < 75) continue;
  let to = open[1];
  // in land that is never built on most of the wood goes all the same, for fuel and grazing
  if (to > 1000 && r() < 0.86) to = Math.min(to, 900 + r() * 900);
  const until = to === Infinity ? Infinity : ([...CLEARED].reverse().find((y) => y <= to) ?? FIRST);
  if (until <= FIRST) continue;
  const g = plain.get(until) ?? [];
  g.push({ s, sort: SORTS[Math.floor(r() * SORTS.length)] });
  plain.set(until, g);
}
const woodsOnPlain: SiteProp[] = [...plain].map(([until, list]): SiteProp => {
  const p: SiteProp = {
    id: `woods-plain-${until === Infinity ? 'last' : until}`,
    build(b) {
      const L = new Layers();
      for (const { s, sort } of list) {
        const r = rng(s.k + 2);
        tree(L, r, sort, s.x, height(s.x, s.z), s.z, between(r, 8, 15));
        const [bx, bz] = [s.x + between(r, 5, 8), s.z + between(r, -6, 6)];
        if (r() < 0.3 && until < 1300 && dryLand(bx, bz, 5) && (freeYears(bx, bz, 2.6)[0]?.[1] ?? 0) >= until) tree(L, r, 'bush', bx, height(bx, bz), bz, between(r, 2, 3.4));
      }
      L.add(b);
    },
  };
  if (until !== Infinity) p.until = until;
  return p;
});

/** Trees planted in the loops of the interchange once the banks had settled, and some more a few years on. */
const INSIDE = highways.get(2004)!.clearings(height, 2);
const interchange = [0, 1].map((k): SiteProp => ({
  id: `woods-interchange-${k + 1}`, since: 1969 + k * 7,
  build(b) {
    const L = new Layers();
    for (const s of spread(676, 890, 236, 520, 19, 31 + k)) {
      const r = rng(s.k + k * 300);
      if (hillTone(Math.floor(s.x / 44) + k, Math.floor(s.z / 44)) < 0.5 || wooded(s.x, s.z) || INSIDE.some((c) => Math.hypot(c.x - s.x, c.z - s.z) < c.r)) continue;
      tree(L, r, k ? 'pine' : pick(r, ['leaf', 'oak', 'cherry'] as const), s.x, height(s.x, s.z), s.z, between(r, 5, 8));
    }
    L.add(b);
  },
}));

export const woodProps: SiteProp[] = [...woodsOnHills, ...woodsOnPlain, ...interchange];

const FLOOR = mix(mix(P.leafDark, P.moss, 0.45), P.earth, 0.2);
/** Under the trees the ground is darker, least so in the centuries when the hills were cut bare. */
export const woodFloor: NonNullable<Site['woodFloor']> = {
  color: FLOOR,
  at: (x, z, year) => (wooded(x, z) ? (year > A + 120 && year < 1950 ? 0.5 : 0.95) : 0),
};
