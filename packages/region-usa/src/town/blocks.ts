import { P, type SiteProp } from '@ah/kit';
import { roads } from './roads';
import { Layers, LOT, between, frame, house, parked, pick, rng, tree, carAge, type HouseSort, type Rng } from './small';
import { lotUntil, reserve } from './taken';
// (the shops of downtown take their lots first)
import './commercial';
import type { P2 } from './plan';

/*
 * The plain houses between the plots of the history, lot by lot along every street, each put up in its own year in the
 * fashion of that year, with what stood behind it: a stable or a privy, then a garage, a tree, a fence.
 *
 * The lots of a street are sold over `years`. A lot keeps its house until the town takes the ground for something else.
 */
interface Row {
  street: string;
  years: [number, number];
  /** Kinds to choose from; the fashions of the day if not given. */
  sorts?: HouseSort[];
  /** Which side, looking along the street (both if not given), and which part of its length. */
  side?: 1 | -1;
  part?: [number, number];
  /** Share of lots left open. */
  gaps?: number;
  /** Metres from the edge of the pavement to the front. */
  back?: number;
  until?: number;
}

const fashion = (year: number, r: Rng): HouseSort =>
  year < 1785 ? pick(r, ['cabin', 'cabin', 'stone']) : year < 1850 ? pick(r, ['frame', 'brick', 'stone', 'brick']) : year < 1884 ? pick(r, ['frame', 'brick', 'frame', 'double']) : year < 1906 ? pick(r, ['gabled', 'gabled', 'frame']) : year < 1921 ? pick(r, ['foursquare', 'gabled', 'foursquare'])
  : year < 1943 ? pick(r, ['bungalow', 'foursquare', 'cape']) : year < 1957 ? pick(r, ['cape', 'levitt', 'levitt']) : year < 1984 ? pick(r, ['ranch', 'levitt', 'ranch']) : year < 2011 ? 'colonial' : 'gray';

const ROWS: Row[] = [
  // ---- the streets of the plat
  { street: 'front-street-west', years: [1760, 1880], part: [0, 222] },
  { street: 'front-street-east', years: [1765, 1885] },
  { street: 'walnut-street', years: [1785, 1868] },
  { street: 'second-street', years: [1785, 1872] },
  { street: 'west-street', years: [1788, 1875] },
  { street: 'walnut-street-west', years: [1858, 1905] },
  { street: 'walnut-street-east', years: [1858, 1905] },
  { street: 'race-street', years: [1860, 1908] },
  { street: 'third-street-north', years: [1860, 1910] },
  { street: 'second-street-north', years: [1868, 1900] },
  { street: 'west-street-north', years: [1868, 1900] },
  { street: 'north-road', years: [1800, 1932], part: [20, 320] },
  { street: 'college-avenue', years: [1870, 1918] },
  // ---- the south side
  { street: 'south-main', years: [1856, 1905], part: [0, 190], sorts: ['frame', 'brick'], back: 1 },
  { street: 'third-street', years: [1858, 1906], sorts: ['double', 'frame', 'double'] },
  { street: 'fourth-street', years: [1889, 1916], sorts: ['double', 'double', 'gabled'] },
  { street: 'fifth-street', years: [1893, 1922], sorts: ['double', 'gabled', 'foursquare'] },
  { street: 'polk-street', years: [1889, 1912], sorts: ['double', 'frame'] },
  { street: 'webster-street', years: [1894, 1920], sorts: ['double', 'gabled', 'foursquare'] },
  { street: 'works-street', years: [1901, 1916], sorts: ['double'] },
  { street: 'mill-street', years: [1908, 1917], sorts: ['double'] },
  { street: 'furnace-street', years: [1909, 1921], sorts: ['double'] },
  { street: 'hill-street', years: [1910, 1920], sorts: ['double'] },
  { street: 'slag-street', years: [1910, 1921], sorts: ['double'] },
  { street: 'forge-street', years: [1912, 1922], sorts: ['double', 'foursquare'] },
  // ---- the streetcar suburb
  { street: 'race-street-north', years: [1899, 1926] },
  { street: 'west-street-hill', years: [1899, 1924] },
  { street: 'highland-avenue', years: [1904, 1924] },
  { street: 'summit-street', years: [1910, 1931] },
  { street: 'third-street-hill', years: [1910, 1930] },
  // ---- the subdivisions
  { street: 'sycamore-lane', years: [1952, 1956], back: 5 },
  { street: 'meadow-drive', years: [1953, 1961], back: 5.5 },
  { street: 'robin-lane', years: [1955, 1962], back: 5.5 },
  { street: 'wren-court', years: [1956, 1960], back: 5 },
  { street: 'lark-lane', years: [1958, 1964], back: 5 },
  { street: 'cherry-lane', years: [1964, 1972], sorts: ['ranch', 'levitt'], back: 5.5 },
  { street: 'walnut-street-far-east', years: [1970, 1978], sorts: ['flats'], back: 4 },
  { street: 'orchard-lane', years: [1949, 1963], sorts: ['cape', 'ranch', 'levitt'], gaps: 0.25, back: 6 },
  { street: 'orchard-lane', years: [1987, 2004], sorts: ['colonial'], back: 7 },
  // ---- farmhouses and shacks along the roads out
  { street: 'road-west', years: [1750, 1870], gaps: 0.82, back: 6, part: [20, 560] },
  { street: 'road-west', years: [1946, 1972], sorts: ['cape', 'ranch', 'ranch'], gaps: 0.35, back: 9, part: [110, 560] },
  { street: 'road-east', years: [1752, 1870], gaps: 0.84, back: 6, part: [30, 700], until: 1954 },
  { street: 'north-road-far', years: [1755, 1880], gaps: 0.84, back: 6, part: [0, 110] },
  { street: 'river-road', years: [1902, 1938], sorts: ['shack', 'shack', 'shed', 'store'], gaps: 0.5, back: 3, part: [20, 330] },
  { street: 'front-street-far', years: [1906, 1944], sorts: ['bungalow', 'foursquare'] },
];

const PAVE = { main: 5.3, lane: 4.3, path: 1.3, highway: 9 };
/** How far each sort reaches in front of the middle of its model. */
const FORE: Partial<Record<HouseSort, number>> = { shopfront: 10.2, gabled: 6.3, foursquare: 6.4, bungalow: 5.7, double: 4.9, frame: 5.3, brick: 5.3, ranch: 4.9, colonial: 5.3, gray: 5.3, cape: 3.7, levitt: 3.7, store: 3.6, flats: 5.6, stone: 3.8, cabin: 2.8, shack: 2.5, shed: 1.3 };

interface Lot {
  x: number;
  z: number;
  rot: number;
  sort: HouseSort;
  from: number;
  to: number;
  d: number;
  w: number;
  seed: number;
}
export const LOTS: Lot[] = [];

function lay(row: Row, n: number): void {
  const road = roads.find((q) => q.id === row.street);
  if (!road) throw new Error(`no street ${row.street}`);
  const r = rng(n * 17 + 3);
  const pts = road.pts;
  const back = row.back ?? 1.2;
  let s0 = 0;
  for (let i = 0; i + 1 < pts.length; i++) {
    const [[ax, az], [bx, bz]] = [pts[i], pts[i + 1]];
    const L = Math.hypot(bx - ax, bz - az);
    const [tx, tz] = [(bx - ax) / L, (bz - az) / L];
    for (const side of row.side ? [row.side] : ([1, -1] as const)) {
      // to the right of the way it runs, looking back at it
      const [nx, nz] = [-tz * side, tx * side];
      const rot = Math.atan2(-nx, -nz);
      let s = 4;
      let miss = 0;
      while (s < L - 4) {
        const from = Math.round(between(r, row.years[0], row.years[1]));
        const sort = row.sorts ? pick(r, row.sorts) : fashion(from, r);
        const [w, d] = LOT[sort];
        const c = s + w / 2;
        const q = s0 + c;
        if (row.part && (q < row.part[0] || q > row.part[1])) {
          s += 6;
          continue;
        }
        if (c + w / 2 > L - 2) break;
        const off = PAVE[road.kind] + back * (sort === 'shopfront' ? 0 : 1) + d / 2;
        const [x, z] = [ax + tx * c + nx * off, az + tz * c + nz * off];
        const open = lotUntil(x, z, w, d, rot, from);
        if (open === null || open < from + 15) {
          s += miss++ % 6 ? 1.5 : 1;
          continue;
        }
        miss = 0;
        if (r() < (row.gaps ?? 0.04)) {
          s += w * between(r, 0.8, 1.6);
          continue;
        }
        const to = Math.min(open, row.until ?? Infinity);
        LOTS.push({ x, z, rot, sort, from, to, w, d, seed: LOTS.length });
        reserve(x, z, w - 0.4, d, rot, from, to);
        s += w + (sort === 'shopfront' ? 0.05 : between(r, 0.3, 2.4));
      }
    }
    s0 += L;
  }
}
ROWS.forEach(lay);
// the stores of the strip, each in its own lot on the numbered highway: [x, side (1 north), year]
for (const [x, side, from] of [[374, 1, 1961], [403, 1, 1968], [427, 1, 1983], [405, -1, 1959], [428, -1, 1972]] as const) {
  const [z, rot] = side > 0 ? [-31, 0] : [31, Math.PI];
  const [w, d] = LOT.store;
  const open = lotUntil(x, z, w, d, rot, 1959);
  if (open === null) continue;
  LOTS.push({ x, z, rot, sort: 'store', from, to: open, w, d, seed: LOTS.length });
  reserve(x, z, w, d, rot, 1955, open);
}

/** What one lot holds: the house towards the street, and the yard behind it. */
function build(L: Layers, lie: (x: number, z: number) => number, q: Lot, solid: (x: number, z: number, w: number, d: number, rot: number) => void): void {
  const r = rng(q.seed * 3.7 + 11);
  const [s, c] = [Math.sin(q.rot), Math.cos(q.rot)];
  const at = (x: number, z: number): P2 => [q.x + c * x + s * z, q.z - s * x + c * z];
  const stand = (x: number, z: number, turn = 0) => {
    const [X, Z] = at(x, z);
    return frame(X, lie(X, Z), Z, q.rot + turn);
  };
  const front = q.d / 2;
  const hz = front - (FORE[q.sort] ?? 5) - 0.1;
  const f = stand(0, hz);
  const [hw, hd, hm] = house(L, f, q.sort, r);
  solid(...at(0, hz + hm), hw * 2, hd * 2, q.rot);
  if (q.sort === 'store') {
    // asphalt from the door to the road
    const T = L.of(P.tarmac);
    for (let x = -q.w / 2 + 0.3; x < q.w / 2 - 1; x += (q.w - 0.6) / 2) {
      const p = (u: number, v: number): [number, number, number] => {
        const [X, Z] = at(u, v);
        return [X, lie(X, Z) + 0.08, Z];
      };
      const e = x + (q.w - 0.6) / 2;
      T.quad(p(x, front), p(e, front), p(e, hz + 3), p(x, hz + 3));
    }
  }
  if (q.sort === 'shopfront' || q.sort === 'shed' || q.sort === 'store' || q.sort === 'flats') return;
  const rear = -front;
  const room = hz + hm - hd - rear;
  const m = q.seed % 2 ? 1 : -1;
  // a fence round the back yard (the covenants of the subdivisions forbade them)
  if (q.from < 1950 && r() < 0.8) {
    const T = L.of(pick(r, [0x9a8f7c, 0x8a7a66, P.white, 0xb5ab97]));
    const h = between(r, 0.9, 1.6);
    const w = q.w / 2 - 0.15;
    const line = (x0: number, z0: number, x1: number, z1: number) => {
      const [[ax, az], [bx, bz]] = [at(x0, z0), at(x1, z1)];
      const [ya, yb] = [lie(ax, az), lie(bx, bz)];
      T.quad([ax, ya, az], [bx, yb, bz], [bx, yb + h, bz], [ax, ya + h, az]);
      T.quad([bx, yb, bz], [ax, ya, az], [ax, ya + h, az], [bx, yb + h, bz]);
    };
    line(-w, rear + 0.1, w, rear + 0.1);
    line(m * w, rear + 0.1, m * w, hz + hm - hd + 1);
  }
  // the path to the door
  const G = L.of(q.from < 1900 ? P.gravel : P.paving);
  const walk = (x0: number, x1: number, z0: number, z1: number, T = G) => {
    const p = (x: number, z: number): [number, number, number] => {
      const [X, Z] = at(x, z);
      return [X, lie(X, Z) + 0.05, Z];
    };
    T.quad(p(x0, z1), p(x1, z1), p(x1, z0), p(x0, z0));
  };
  walk(-0.6, 0.6, hz + 3, front);
  if (room > 3.4) {
    const out: HouseSort = q.from < 1912 ? (q.w > 11.5 && r() < 0.5 ? 'stable' : 'shed') : q.from < 1948 && r() < 0.75 ? 'garage' : 'shed';
    const [ow, od] = LOT[out];
    if (room > od - 1) {
      const ox = m * (q.w / 2 - ow / 2 + 0.3);
      const oz = rear + od / 2 - 0.4;
      const [aw, ad, am] = house(L, stand(ox, oz, Math.PI), out, r);
      solid(...at(ox, oz - am), aw * 2, ad * 2, q.rot);
    }
    const [tx, tz] = [-m * (q.w / 2 - 2.2), rear + 2.4];
    const [X, Z] = at(tx, tz);
    tree(L, r, q.from > 1950 ? 'sapling' : r() < 0.35 ? 'apple' : 'shade', X, lie(X, Z), Z, q.from > 1950 ? between(r, 5, 8) : between(r, 5.5, 9.5));
  }
  // a drive and a car on it in the subdivisions
  if (q.from >= 1950) {
    const x = q.sort === 'ranch' ? 5.1 : q.sort === 'colonial' || q.sort === 'gray' ? 4.7 : q.sort === 'levitt' ? 7.4 : q.w / 2 - 1.6;
    const z0 = hz + (q.sort === 'ranch' ? 4.9 : q.sort === 'colonial' || q.sort === 'gray' ? 5.3 : q.sort === 'cape' ? -2 : 0);
    walk(x - (q.sort === 'colonial' ? 2.3 : 1.4), x + (q.sort === 'colonial' ? 2.3 : 1.4), z0, front, L.of(0xb3aea2));
  }
  // what the back yards of the subdivisions have come to hold
  if (q.from >= 1950 && room > 9) {
    const k = r();
    const g = stand(0, rear + 5.2);
    const bar = (a: [number, number, number], b: [number, number, number], t = 0.045, c = 0xb0b4b4) => L.wire(c, g(...a), g(...b), t);
    if (k < 0.22) {
      // a swing set
      for (const e of [-1.6, 1.6]) for (const z of [-0.8, 0.8]) L.stem(0xa8453a, g(e, 0, z), g(e, 2.1, 0), 0.05, 0.05, 3);
      bar([-1.6, 2.1, 0], [1.6, 2.1, 0], 0.05, 0xa8453a);
      for (const e of [-0.7, 0.7]) {
        for (const o of [-0.22, 0.22]) bar([e + o, 0.5, 0.1], [e + o, 2.1, 0], 0.015);
        L.box(0x3c6f9a, g, e - 0.25, e + 0.25, 0.45, 0.5, 0, 0.2);
      }
    } else if (k < 0.36 && q.w > 15) {
      // a pool, sunk in a surround of concrete or standing on the grass
      if (k < 0.3) {
        walk(-4.2, 4.2, rear + 2.4, rear + 7.6, L.of(0xcfcabd));
        L.of(0x5fb3c9).quad(g(-3.2, 0.09, 1.5), g(3.2, 0.09, 1.5), g(3.2, 0.09, -1.8), g(-3.2, 0.09, -1.8));
      } else {
        L.stem(0xdfe3e2, g(0, 0, 0), g(0, 1.15, 0), 2.2, 2.2, 9);
        const [cx, cy, cz] = g(0, 1.05, 0);
        for (let i = 0; i < 9; i++) L.of(0x5fb3c9).tri([cx, cy, cz], [cx + Math.sin(i * 0.698) * 2.2, cy, cz + Math.cos(i * 0.698) * 2.2], [cx + Math.sin((i + 1) * 0.698) * 2.2, cy, cz + Math.cos((i + 1) * 0.698) * 2.2]);
      }
    } else if (k < 0.72) {
      // a patio at the back door with a table under a parasol, or a grill
      const z = hz + hm - hd;
      walk(-2.4, 1.8, z - 3.4, z + 0.1, L.of(0xbab2a2));
      const t = stand(-0.4, z - 1.8);
      if (k < 0.55) {
        L.stem(pick(r, [0xc9483a, 0x3f7a66, 0xd9a43a]), t(0, 1.95, 0), t(0, 2.5, 0), 1.35, 0.05, 6);
        L.stem(P.white, t(0, 0, 0), t(0, 2.4, 0), 0.04, 0.04, 3);
        L.stem(P.white, t(0, 0.68, 0), t(0, 0.74, 0), 0.6, 0.6, 6);
      } else L.box(0x2e2f30, t, 1, 1.7, 0.55, 1.05, -0.25, 0.25);
    }
    if (r() < 0.4) {
      // chain link, once the covenants against fences had run out
      const w = q.w / 2 - 0.2;
      const z1 = hz + hm - hd + 1;
      const pts: P2[] = [[-w, z1], [-w, rear + 0.15], [w, rear + 0.15], [w, z1]];
      const up = (i: number, h: number): [number, number, number] => {
        const [X, Z] = at(...pts[i]);
        return [X, lie(X, Z) + h, Z];
      };
      for (let i = 0; i < 4; i++) {
        L.stem(0xa9aeae, up(i, 0), up(i, 1.15), 0.045, 0.045, 3);
        if (i < 3) for (const h of [0.12, 0.6, 1.1]) L.wire(0xa9aeae, up(i, h), up(i + 1, h), 0.02);
      }
    }
  }
  // bushes under the front windows
  if (r() < 0.6) for (const k of [-1, 1]) {
    const [X, Z] = at(k * (hw - 1.3), hz + (FORE[q.sort] ?? 5) + 0.2);
    if (q.d / 2 - hz - (FORE[q.sort] ?? 5) > 0.9) tree(L, r, 'bush', X, lie(X, Z), Z, 1.1);
  }
}

/** The lots as props: those of one corner of the town that go up within a few years of each other are one piece. */
const groups = new Map<string, Lot[]>();
for (const q of LOTS) {
  const step = q.from < 1850 ? 9 : 4;
  const from = Math.floor(q.from / step) * step + (Math.abs(Math.round(q.x / 170) * 3 + Math.round(q.z / 170) * 5) % step);
  const k = `${Math.round(q.x / 170)},${Math.round(q.z / 170)},${from},${q.to}`;
  let g = groups.get(k);
  if (!g) groups.set(k, (g = []));
  g.push(q);
}
export const houseProps: SiteProp[] = [...groups].map(([k, g]): SiteProp => {
  const [i, j, from] = k.split(',').map(Number);
  const to = g[0].to;
  return {
    id: `houses-${from}-${i}-${j}${to < Infinity ? `-to-${to}` : ''}`,
    since: Math.min(from, to - 2),
    ...(to < Infinity ? { until: to } : {}),
    solid: true,
    build(b, ground) {
      const L = new Layers();
      for (const q of g) build(L, ground, q, (x, z, w, d, rot) => b.collider(w, d, { at: [x, 0, z], rotY: rot }));
      L.add(b);
    },
  };
});

/** Cars on the drives of the subdivisions, which change with the decade. (A house stands at the latest four years after its date, see `groups`.) */
export const driveCars: SiteProp[] = ([[1957, 1961], [1961, 1965], [1965, 1970], [1970, 1988], [1988, 2005], [2005, 2026]] as const).map(([from, to]): SiteProp => ({
  id: `cars-drives-${from}`,
  since: from,
  ...(to < 2026 ? { until: to } : {}),
  build(b, ground) {
    const L = new Layers();
    const r = rng(from);
    for (const q of LOTS) {
      if (q.from < 1950 || q.from > from - 4 || q.to < to || !(q.sort === 'ranch' || q.sort === 'colonial' || q.sort === 'gray' || q.sort === 'levitt') || r() < 0.35) continue;
      const x = q.sort === 'ranch' ? 5.1 : q.sort === 'levitt' ? 7.4 : 4.7;
      const z = q.d / 2 - 3.2;
      const [X, Z] = [q.x + Math.cos(q.rot) * x + Math.sin(q.rot) * z, q.z - Math.sin(q.rot) * x + Math.cos(q.rot) * z];
      parked(L, frame(X, ground(X, Z) + 0.05, Z, q.rot + (r() < 0.5 ? 0 : Math.PI)), carAge(from + 2), r);
    }
    L.add(b);
  },
}));
