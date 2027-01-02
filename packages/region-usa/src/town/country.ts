import { FieldPattern, P, smoothstep, type SiteProp, type Vec3 } from '@ah/kit';
import { eras } from '../eras';
import { behindShops } from './commercial';
import { fertile } from './highway';
import { BRANCH, CENTRE, INTERSTATE, INTERSTATE_SOUTH, MAIN_LINE, NORTH_ROAD, ROAD_EAST, ROAD_WEST, land, stations, type P2 } from './plan';
import { Layers, between, canopy, frame, house, pick, rng, tree, type Rng } from './small';
import { beyondFence, freeIn, lotUntil, onHighway, reserve } from './taken';

/*
 * The land round the town. In 1741 it is forest but for the clearings of the Lenape; the farms eat it field by field, with
 * stumps in the new ground and zigzag fences of split rails round it. The mountain is felled last, for the charcoal and
 * the timbers of the furnaces (1830s to 1880s), stands bare, and has grown over again by the 1930s. (About a quarter of the
 * trees of these woods were chestnuts, all dead of a blight by about 1940; the oaks and maples closed the gaps.) From then on trees come
 * back: along fences, on hill farms given up, and on the verges of the highways.
 */
type Lie = (x: number, z: number) => number;
const CELL = 92;
const steep = (x: number, z: number) => z > 300 && land(x, z) > 9;

interface Tract {
  x: number;
  z: number;
  phases: { from: number; to: number; kind: 'wood' | 'stumps' | 'cut' | 'young' }[];
}
const tracts: Tract[] = [];
{
  const r = rng(1741);
  for (let i = -9; i <= 9; i++) for (let j = -9; j <= 9; j++) {
    const [x, z] = [CENTRE[0] + i * CELL + between(r, -8, 8), CENTRE[1] + j * CELL + between(r, -8, 8)];
    const k = r();
    const m = r();
    if (Math.hypot(x - CENTRE[0], z - CENTRE[1]) > 800) continue;
    if (steep(x, z) || steep(x, z + 40)) {
      const cut = Math.round(1832 + k * 52);
      const back = Math.round(1908 + m * 26);
      tracts.push({ x, z, phases: [{ from: -Infinity, to: cut, kind: 'wood' }, { from: cut, to: back, kind: 'cut' }, { from: back, to: Infinity, kind: 'wood' }] });
      continue;
    }
    // how far from the square and from the first two farms, whichever is nearer
    const d = Math.min(Math.hypot(x, z - 20), Math.hypot(x + 330, z + 200) + 40, Math.hypot(x - 150, z + 330) + 40);
    if (Math.hypot(x, z - 40) < 105) continue;
    const far = Math.hypot(x - CENTRE[0], z - CENTRE[1]);
    const clear = Math.round(1742 + Math.max(0, d - 90) * 0.17 + k * 26);
    // about one tract in nine is kept as the farms' woodlot
    const keep = m < 0.11 && far > 330;
    const phases: Tract['phases'] = [{ from: -Infinity, to: keep ? Infinity : clear, kind: 'wood' }];
    if (!keep) phases.push({ from: clear, to: clear + 14, kind: 'stumps' });
    // poor fields on the edge of the map go back to trees
    if (!keep && m > 0.82 && far > 420) phases.push({ from: Math.round(1928 + k * 40), to: Infinity, kind: 'young' });
    tracts.push({ x, z, phases });
  }
}

/** How much of a wood's floor shows at a point in a year: leaf litter under the standing trees, less under young ones. */
const byCell = new Map<number, Tract[]>();
for (const t of tracts) {
  const k = Math.round((t.x - CENTRE[0]) / CELL) * 1000 + Math.round((t.z - CENTRE[1]) / CELL);
  byCell.set(k, [...(byCell.get(k) ?? []), t]);
}
export const woodFloor = (x: number, z: number, year: number): number => {
  const [i, j] = [Math.round((x - CENTRE[0]) / CELL), Math.round((z - CENTRE[1]) / CELL)];
  let most = 0;
  for (let u = i - 1; u <= i + 1; u++) for (let v = j - 1; v <= j + 1; v++) for (const t of byCell.get(u * 1000 + v) ?? []) {
    const p = t.phases.find((q) => q.from <= year && q.to > year);
    if (!p || p.kind === 'stumps' || p.kind === 'cut') continue;
    const d = Math.max(Math.abs(x - t.x), Math.abs(z - t.z));
    most = Math.max(most, (p.kind === 'wood' ? 1 : 0.6) * (1 - smoothstep(42, 54, d)));
  }
  return year > 1950 ? most * beyondFence(x, z) : most;
};

/** Far from every line that runs out of the valley. */
const WAYS = [BRANCH, INTERSTATE, INTERSTATE_SOUTH, MAIN_LINE, NORTH_ROAD, ROAD_EAST, ROAD_WEST, [[-20, 560], [-60, 680], [-40, 860]] as P2[]].flatMap((w) => stations(w, 22));
const clearOfWays = (x: number, z: number) => WAYS.every((p) => Math.hypot(p.x - x, p.z - z) > 46);

/** What stands in the middle of the blocks, by age: [x, z, what]. */
const YARDS = ([[1790, 1862], [1862, 1918], [1918, undefined]] as [number, number | undefined][]).map(([from, to]) => {
  const r = rng(from);
  const ok = freeIn(from, to ?? 2030);
  const reach = from < 1862 ? 110 : 212;
  const spots: [number, number, number][] = [];
  for (let u = -reach; u < reach; u += 11) for (let v = from < 1862 ? -106 : -322; v < (from < 1862 ? 70 : 300); v += 11) {
    const [x, z, k] = [u + between(r, 0, 4), v + between(r, 0, 4), r()];
    if (k < 0.82 && (from > 1900 || v > -216) && ok(x, z, 5.2) && !behindShops(x, z) && !(x > -95 && x < -60 && z > 84 && z < 100)) spots.push([x, z, k]);
  }
  return { from, to, spots };
});
const inYard = (x: number, z: number, from: number, to?: number) =>
  YARDS.some((y) => y.from < (to ?? 2030) && (y.to ?? 2030) > from && y.spots.some((s) => Math.hypot(s[0] - x, s[1] - z) < 7.2));

const YEAR0 = 900;
function grow(L: Layers, lie: Lie, r: Rng, t: Tract, p: Tract['phases'][number]): void {
  const [from, to] = [Math.max(YEAR0, p.from), Math.min(2030, p.to)];
  const ok = freeIn(from, to, true);
  const far = smoothstep(260, 700, Math.hypot(t.x - CENTRE[0], t.z - CENTRE[1]));
  const gap = p.kind === 'wood' ? 10.5 + far * 5 : p.kind === 'young' ? 15 : p.kind === 'cut' ? 19 : 11;
  const n = Math.round(CELL / gap);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const x = t.x + ((i + r() * 0.9) / n - 0.5) * (CELL + 4);
    const z = t.z + ((j + r() * 0.9) / n - 0.5) * (CELL + 4);
    const [s, h] = [r(), r()];
    if (!ok(x, z, 2.6)) continue;
    const y = lie(x, z);
    if (p.kind === 'stumps') {
      // (trees too big to fell were ringed and left to die on their feet)
      if (s < 0.14) {
        L.stem(0x8d8274, [x, y - 0.2, z], [x, y + 7 + h * 5, z], 0.32, 0.12, 4);
        L.stem(0x8d8274, [x, y + 5, z], [x + 1.6 * Math.cos(h * 9), y + 8, z + 1.6 * Math.sin(h * 9)], 0.13, 0.05, 3);
      } else if (s < 0.8) L.box(pick(r, [0x8a755c, 0x9a8468]), frame(x, y, z, h * 3), -0.36, 0.36, -0.1, 0.55 + h * 0.3, -0.36, 0.36);
      continue;
    }
    if (p.kind === 'cut') {
      if (s < 0.5) L.box(0x8a755c, frame(x, y, z, h * 3), -0.35, 0.35, -0.2, 0.6, -0.35, 0.35);
      else tree(L, r, 'bush', x, y, z, 1.4 + h * 1.6);
      continue;
    }
    const big = p.kind === 'wood' ? (p.from === -Infinity && to < 1900 ? 14 : 10) : 6;
    tree(L, r, s < (steep(x, z) ? 0.22 : 0.12) ? 'spruce' : 'wood', x, y, z, big + h * 7);
  }
}
/** Tracts of the same years within a quarter of the land are one prop. */
const groups = new Map<string, { t: Tract; p: Tract['phases'][number] }[]>();
for (const t of tracts)
  for (const p of t.phases) {
    const step = p.kind === 'stumps' ? 7 : 5;
    const q = (y: number) => (Number.isFinite(y) ? Math.round(y / step) * step + (Math.abs(Math.round(t.x / 400) * 2 + Math.round(t.z / 400)) % step) : y);
    const [from, to] = [q(p.from), q(p.to)];
    if (to <= from) continue;
    const key = `${p.kind}|${from}|${to}|${Math.round(t.x / 400)}|${Math.round(t.z / 400)}`;
    let g = groups.get(key);
    if (!g) groups.set(key, (g = []));
    g.push({ t, p: { ...p, from, to } });
  }
const woods: SiteProp[] = [...groups].map(([key, g]): SiteProp => {
  const { from, to, kind } = g[0].p;
  return {
    id: `${kind === 'stumps' ? 'stumps' : 'woods'}-${key.replace(/^\w+\|/, '').replace(/\|/g, '-').replace('-Infinity', 'old').replace('Infinity', 'on')}`,
    ...(from > YEAR0 ? { since: from } : {}),
    ...(to < 2030 ? { until: to } : {}),
    build(b, ground) {
      const L = new Layers();
      for (const { t, p } of g) grow(L, ground, rng(Math.round(t.x * 7 + t.z * 13) + (kind === 'wood' ? 0 : 5)), t, p);
      L.add(b);
    },
  };
});

// ------------------------------------------------------------------ fences and hedgerows

const era = (year: number) => eras.find((e) => e.from <= year && e.to > year) ?? eras[eras.length - 1];
/** The edges of the fields of one year, in pieces that run over open ground. */
function edges(year: number, to: number, r: number): P2[][] {
  const ok = freeIn(year, to, true);
  const f = FieldPattern.of(era(year), { fieldStyle: undefined } as never);
  const out: P2[][] = [];
  for (const line of f.edges(-20, -120, r, 9)) {
    let run: P2[] = [];
    for (const p of [...line, null] as (P2 | null)[]) {
      // (inside the streets the fields are gone, and their hedges with them)
      const streets = year > 1890 && p && Math.abs(p[0]) < 224 && p[1] > -330 && p[1] < 306;
      if (p && !streets && p[1] < 320 && Math.hypot(p[0], p[1]) > 130 && ok(p[0], p[1], 1.5)) run.push(p);
      else {
        if (run.length > 2) out.push(run);
        run = [];
      }
    }
  }
  return out;
}
/** Split rails laid zigzag, without a post or a nail. 12 triangles to three metres. */
function worm(L: Layers, lie: Lie, line: P2[], r: Rng): void {
  const T = L.of(pick(r, [0x8f8370, 0x9a8f7c, 0x857a69]));
  const q = stations(line, 3.1, 0.2);
  const at = (i: number): Vec3 => {
    const f = frame(q[i].x, 0, q[i].z, q[i].yaw);
    const [x, , z] = f(i % 2 ? 0.75 : -0.75, 0, 0);
    return [x, lie(x, z), z];
  };
  for (let i = 0; i + 1 < q.length; i++) {
    const [a, c] = [at(i), at(i + 1)];
    for (const [y0, y1] of [[0.08, 0.3], [0.5, 0.7], [0.95, 1.15]]) T.quad([a[0], a[1] + y0, a[2]], [c[0], c[1] + y0, c[2]], [c[0], c[1] + y1, c[2]], [a[0], a[1] + y1, a[2]]);
  }
  for (let i = 0; i + 1 < q.length; i++) {
    const [a, c] = [at(i), at(i + 1)];
    for (const [y0, y1] of [[0.08, 0.3], [0.5, 0.7], [0.95, 1.15]]) T.quad([c[0], c[1] + y0, c[2]], [a[0], a[1] + y0, a[2]], [a[0], a[1] + y1, a[2]], [c[0], c[1] + y1, c[2]]);
  }
}

const layered = (id: string, since: number, until: number | undefined, fn: (L: Layers, lie: Lie, r: Rng) => void): SiteProp => ({
  id,
  since,
  ...(until === undefined ? {} : { until }),
  build(b, ground) {
    const L = new Layers();
    fn(L, ground, rng(since + id.length * 5));
    L.add(b);
  },
});

/** Orchards behind the farms: [x, z, width, depth, from, to]. */
const ORCHARDS: [number, number, number, number, number, number][] = [[-292, -282, 54, 44, 1772, 1938], [232, -386, 60, 44, 1768, 1951], [-386, -268, 46, 50, 1795, 1921], [310, -262, 70, 50, 1805, 1956], [-392, 268, 44, 50, 1840, 2030]];
for (const [x, z, w, d, from, to] of ORCHARDS) reserve(x, z, w, d, 0, from, to, true);

/** Farms of the later settlers, out along the roads: [x, z, turn, from, to]. */
const FARMS: [number, number, number, number, number][] = [[486, -84, 0, 1762, 1956], [356, -120, 0.1, 1771, 1974], [-620, -60, 2.9, 1768, 2030], [-470, -170, 0, 1790, 1932], [60, -560, 1.5, 1782, 1952], [-190, -690, 1.4, 1801, 1956], [770, -240, 0.5, 1795, 1956], [-500, 190, 2, 1805, 2030], [340, 120, 0, 1758, 1946], [-420, -560, 1.2, 1812, 2030]];
const farmsteads = FARMS.map(([x, z, rot, from, to]): SiteProp | null => {
  const open = lotUntil(x, z, 46, 34, rot, from);
  if (open === null) return null;
  const end = Math.min(open, to);
  reserve(x, z, 46, 34, rot, from, end);
  return {
    id: `farmstead-${from}`,
    since: from,
    ...(end < 2030 ? { until: end } : {}),
    solid: true,
    build(b, ground) {
      const L = new Layers();
      const r = rng(from);
      const F = frame(x, 0, z, rot);
      const put = (u: number, v: number, turn: number, sort: 'stone' | 'barn' | 'shed' | 'stable') => {
        const [X, , Z] = F(u, 0, v);
        const [w, d, m] = house(L, frame(X, ground(X, Z), Z, rot + turn), sort, r);
        const [cx, , cz] = frame(X, 0, Z, rot + turn)(0, 0, m);
        b.collider(w * 2, d * 2, { at: [cx, 0, cz], rotY: rot + turn });
      };
      put(-14, 6, 0, 'stone');
      put(11, -3, 0, 'barn');
      put(-15, -8, 0.4, 'shed');
      for (const [u, v] of [[-21, 11], [-6, 12], [-21, -4]]) {
        const [X, , Z] = F(u, 0, v);
        tree(L, r, 'shade', X, ground(X, Z), Z, between(r, 9, 13));
      }
      L.add(b);
    },
  };
}).filter((p): p is SiteProp => !!p);

/** Lines of the power company, from the water power of the Susquehanna to the steel works' substation: [x, z] of the towers. */
const PYLONS: P2[] = [[930, -820], [926, -640], [922, -470], [918, -310], [924, -116], [930, 20], [934, 122], [944, 262], [962, 480], [980, 640]];

/** The wire fence along the right of way of the Interstate: the mown verge ends at it, and the fields begin behind it. */
const wireFence: SiteProp = {
  id: 'hedgerow-wire-1958',
  since: 1958,
  build(b, ground) {
    const L = new Layers();
    const ok = freeIn(1958, 2030, true);
    for (const line of [INTERSTATE, INTERSTATE_SOUTH]) for (const side of [-1, 1]) {
      let last: Vec3 | null = null;
      for (const p of stations(line, 15, 4)) {
        // (out past the last junctions and ramps it bends with them: there it keeps to the edge of what is open)
        let at: P2 | null = null;
        for (let off = 27; off < 60 && !at; off += 3) {
          const [x, , z] = frame(p.x, 0, p.z, p.yaw)(side * off, 0, 0);
          if (!onHighway(x, z, 6.5) && ok(x, z, 0.6) && (fertile(x, z, 2000) > 0 || fertile(x, z) === 0)) at = [x, z];
        }
        if (!at || Math.hypot(at[0] - CENTRE[0], at[1] - CENTRE[1]) > 850) {
          last = null;
          continue;
        }
        const q: Vec3 = [at[0], ground(...at), at[1]];
        L.stem(0x8f9598, [q[0], q[1] - 0.2, q[2]], [q[0], q[1] + 1.35, q[2]], 0.05, 0.05, 3);
        if (last && Math.hypot(q[0] - last[0], q[2] - last[2]) < 24) for (const h of [0.5, 1.25]) L.wire(0x8f9598, [last[0], last[1] + h, last[2]], [q[0], q[1] + h, q[2]], 0.025);
        last = q;
      }
    }
    L.add(b);
  },
};

export const countryProps: SiteProp[] = [
  wireFence,
  ...woods,
  ...farmsteads,
  ...([[1752, 1785, 300], [1785, 1825, 420], [1825, 1862, 470], [1862, 1898, 470]] as const).map(([from, to, reach]) =>
    layered(`fences-${from}`, from, to, (L, lie, r) => {
      let left = 5200;
      for (const line of edges(from + 2, to, reach)) {
        if (left < 0 || r() < 0.3) continue;
        left -= line.length * 9;
        worm(L, lie, line, r);
      }
    }),
  ),
  // with wire, the fence lines grow up in brush and wild cherry
  ...([[1898, 1946], [1946, 1984], [1984, undefined]] as [number, number | undefined][]).map(([from, to]) =>
    layered(`hedgerows-${from}`, from, to, (L, lie, r) => {
      for (const line of edges(from + 2, to ?? 2030, 640)) {
        if (r() < 0.42) continue;
        for (const p of stations(line, 9, r() * 6)) {
          const k = r();
          const [x, z] = [p.x + between(r, -1, 1), p.z + between(r, -1, 1)];
          if (k < 0.45) tree(L, r, 'bush', x, lie(x, z), z, between(r, 1.6, 3));
          else if (k < 0.75) tree(L, r, 'wood', x, lie(x, z), z, between(r, 7, 13));
        }
      }
    }),
  ),
  ...ORCHARDS.map(([x, z, w, d, from, to]) =>
    layered(`orchard-${from}`, from, to < 2030 ? to : undefined, (L, lie, r) => {
      const ok = freeIn(from, to);
      for (let u = -w / 2 + 3; u < w / 2; u += 7.5) for (let v = -d / 2 + 3; v < d / 2; v += 7.5) if (r() > 0.06 && ok(x + u, z + v, 2)) tree(L, r, 'apple', x + u, lie(x + u, z + v), z + v, between(r, 4.2, 5.6));
    }),
  ),
  // shocks of corn standing in the fields after harvest
  layered('corn-shocks', 1750, 1945, (L, lie, r) => {
    const ok = freeIn(1750, 1945, true);
    for (const [x, z, n, m] of [[-416, -146, 9, 4], [292, -330, 8, 4], [-372, 218, 7, 3], [-60, -430, 8, 4]]) for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
      const [u, v] = [x + i * 9 + (j % 2) * 4, z + j * 9];
      if (ok(u, v, 1.5)) L.stem(pick(r, [0xc9a866, 0xbd9c5c]), [u, lie(u, v), v], [u, lie(u, v) + 2.2, v], 0.95, 0.12, 6);
    }
  }),
  // trees in the yards and on the odd corners of the town itself
  ...([[1800, 1876, 130, 190], [1876, undefined, 210, 420], [1936, undefined, 330, 330]] as [number, number | undefined, number, number][]).map(([from, to, reach, n]) =>
    layered(`yard-greenery-${from}`, from, to, (L, lie, r) => {
      const ok = freeIn(from, to ?? 2030);
      for (let i = 0; i < n; i++) {
        const [x, z] = [between(r, -reach, reach), between(r, -Math.min(330, reach * 1.4), Math.min(300, reach))];
        if (!ok(x, z, 2.4) || inYard(x, z, from, to) || (from >= 1876 && behindShops(x, z))) continue;
        tree(L, r, r() < 0.12 ? 'spruce' : r() < 0.3 ? 'apple' : 'shade', x, lie(x, z), z, between(r, 6, 11));
      }
    }),
  ),
  // what fills the middle of a block: vegetable beds, a shed, clothes on a line, and garages once there are cars
  ...YARDS.map(({ from, to, spots }) =>
    layered(`yards-${from}`, from, to, (L, lie, r) => {
      for (const [x, z, k] of spots) {
        const f = frame(x, lie(x, z), z, r() < 0.5 ? 0 : Math.PI / 2);
        if (k < 0.34) {
          const B = L.of(0x7a6248);
          const G = L.of(pick(r, [0x6f9a4a, 0x86a84e, 0x5f8a50]));
          for (let i = -3; i < 3; i++) {
            const q = (T: typeof B, a: number, c: number, y: number) => T.quad(f(a, y, 3.4), f(c, y, 3.4), f(c, y, -3.4), f(a, y, -3.4));
            q(B, i * 1.2, i * 1.2 + 1, 0.1);
            if (r() < 0.8) q(G, i * 1.2 + 0.25, i * 1.2 + 0.75, 0.32);
          }
        } else if (k < 0.5) house(L, f, from < 1918 ? 'shed' : 'garage', r);
        else if (k < 0.62) {
          // wash day
          for (const s of [-3, 3]) L.stem(0x8a7a66, f(s, 0, 0), f(s, 2, 0), 0.06, 0.05, 3);
          for (let i = -2; i < 3; i++) for (const s of [0, 2]) L.face(pick(r, [P.white, P.white, 0xb7c6cf, 0xc98a7a]), f, s, 0.01, i - 0.35, i + 0.35, 0.9, 1.9);
        } else tree(L, r, r() < 0.5 ? 'apple' : 'shade', x, lie(x, z), z, between(r, 5, 9));
      }
    }),
  ),
  ...([[undefined, 1846], [1921, undefined]] as [number | undefined, number | undefined][]).map(([from, to]): SiteProp => ({
    // the woods on the far ridges, which nobody walks in
    id: `woods-far-${from ?? 'old'}`,
    ...(from === undefined ? {} : { since: from }),
    ...(to === undefined ? {} : { until: to }),
    build(b, ground) {
      const L = new Layers();
      const r = rng(77);
      for (let i = 0; i < 1050; i++) {
        const a = r() * 6.2832;
        const d = 800 + 640 * Math.sqrt(r());
        const [x, z] = [CENTRE[0] + Math.cos(a) * d, CENTRE[1] + Math.sin(a) * d];
        const y = ground(x, z);
        if (y < 17 || !clearOfWays(x, z)) continue;
        canopy(L, r, x, y, z, between(r, 18, 30), between(r, 10, 15));
      }
      L.add(b);
    },
  })),
  // the slopes of the highways, planted in the years of the Highway Beautification Act (1965)
  layered('highway-woods', 1967, undefined, (L, lie, r) => {
    const ok = freeIn(1967, 2030, true);
    for (let i = 0; i < 900; i++) {
      const [x, z] = [between(r, 470, 900), between(r, -420, 190)];
      if (ok(x, z, 4) && !ok(x, z, 26)) tree(L, r, r() < 0.3 ? 'spruce' : 'wood', x, lie(x, z), z, between(r, 7, 13));
    }
  }),
  layered('pylons', 1931, undefined, (L, lie) => {
    const S = 0x8c979b;
    let last: Vec3[] | null = null;
    for (const [x, z] of PYLONS) {
      const f = frame(x, lie(x, z), z);
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
        L.stem(S, f(sx * 3, 0, sz * 3), f(sx * 0.7, 21, sz * 0.7), 0.16, 0.1, 3);
        L.wire(S, f(sx * 3, 0, sz * 3), f(-sx * 1.9, 10, sz * 1.9), 0.06);
        L.stem(S, f(sx * 0.7, 21, sz * 0.7), f(0, 31, 0), 0.1, 0.08, 3);
      }
      for (const y of [21, 25.5]) {
        L.wire(S, f(-6.5, y, 0), f(6.5, y, 0), 0.16);
        L.wire(S, f(-6.5, y, 0), f(0, y + 1.8, 0), 0.06);
        L.wire(S, f(6.5, y, 0), f(0, y + 1.8, 0), 0.06);
      }
      const ends = [f(-6.3, 19.8, 0), f(6.3, 19.8, 0), f(-6.3, 24.3, 0), f(6.3, 24.3, 0), f(0, 31, 0)];
      if (last) ends.forEach((e, i) => sag(L, last![i], e));
      last = ends;
    }
  }),
];
function sag(L: Layers, a: Vec3, c: Vec3): void {
  const n = 5;
  const p = (i: number): Vec3 => [a[0] + ((c[0] - a[0]) * i) / n, a[1] + ((c[1] - a[1]) * i) / n - 5 * (1 - (2 * (i / n) - 1) ** 2), a[2] + ((c[2] - a[2]) * i) / n];
  for (let i = 0; i < n; i++) L.wire(0x3a3a3c, p(i), p(i + 1), 0.035);
}
