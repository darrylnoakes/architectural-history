import { lineages } from '../lineages';
import { plots } from '../plots';
import { LARGE, firstBuilt, plotRect } from './fields';
import { CASTLE, FOUNDED, X, Z, rect, type Rect } from './plan';
import { RIBBON, GROUND } from './places';
import { roads } from './roads';
import { PARKING } from './scenery';
import { between, rng, type Rng } from './small';
import { fromRiver } from './taken';
import { CHANNELS } from './water';
import { KEPT } from './yards';

/*
 * The town between the plots of the history: where its houses stand, and when.
 *
 * Along each street the ground that no plot, road, moat or yard holds is cut into lots, and each lot is free for some
 * span of years. What is left behind the fronts is filled with what stood there: rows of rented rooms, storehouses,
 * sheds, small gardens, and in our time car parks. So a plot may be moved and the rest makes room.
 *
 * The foot soldiers' companies south of the outer moat follow the quarter of the Zenri companies at Hikone, which was
 * set up in the 1600s, 1610s and 1630s between the moat and the Seri in lots of 4.5 to 5 ken by 10 (about 9 by 18 m).
 */
interface Claim extends Rect {
  from: number;
  to: number;
  /** A building: what stands beside it needs no window on that side. */
  solid: boolean;
}
const END = Infinity;
const CELL = 24;
const cells = new Map<number, Claim[]>();
const each = (r: Rect, m: number, act: (k: number) => void) => {
  for (let i = Math.floor((r.x0 - m) / CELL); i <= Math.floor((r.x1 + m) / CELL); i++) for (let j = Math.floor((r.z0 - m) / CELL); j <= Math.floor((r.z1 + m) / CELL); j++) act((i + 500) * 4096 + j + 500);
};
const claim = (r: Rect, from: number, to: number, solid = false): void => {
  const c: Claim = { x0: r.x0, x1: r.x1, z0: r.z0, z1: r.z1, from, to, solid };
  each(r, 0, (k) => void (cells.get(k)?.push(c) ?? cells.set(k, [c])));
};
/** The years out of a span in which a rectangle is free, `m` metres round it included. */
function spans(r: Rect, from: number, to: number, m: number): [number, number][] {
  let out: [number, number][] = [[from, to]];
  const seen = new Set<Claim>();
  each(r, m, (k) => {
    for (const c of cells.get(k) ?? []) {
      if (seen.has(c) || c.from >= to || c.to <= from || r.x1 + m <= c.x0 || r.x0 - m >= c.x1 || r.z1 + m <= c.z0 || r.z0 - m >= c.z1) continue;
      seen.add(c);
      out = out.flatMap(([a, b]): [number, number][] => (c.from >= b || c.to <= a ? [[a, b]] : ([[a, c.from], [c.to, b]] as [number, number][]).filter(([u, v]) => v > u)));
    }
  });
  return out;
}

for (const p of plots) {
  const lineage = lineages.find((l) => l.id === p.lineage)!;
  const from = firstBuilt(p, lineage, 2025);
  if (from === END || (p.until ?? END) <= FOUNDED) continue;
  const size: [number, number] = LARGE[p.id] ?? (p.id.startsWith('estate') ? [15, 17] : p.lineage === 'farm' ? [38, 38] : lineage.plotSize);
  const q = plotRect(p, size);
  // (the sill and the verge of a house reach a hand over its plot)
  claim(rect(q.x0 - 0.3, q.x1 + 0.3, q.z0 - 0.3, q.z1 + 0.3), from, p.until ?? END, true);
}
/** How near the walls come to the middle of each street. */
const CLEAR: Record<string, number> = { 'foot-lane': 3.1, 'south-lane': 3.3, 'highway-south': 6.2, 'highway-gate': 6.2, 'castle-approach': 4, 'moat-lane': 4, 'quay-lane': 3.4 };
for (const r of roads) {
  if ((r.until ?? END) <= 1612) continue;
  const h = CLEAR[r.id] ?? { main: 6.4, lane: 4.6, path: (r.width ?? 2.4) / 2 + 0.2, highway: 8 }[r.kind];
  for (let i = 0; i + 1 < r.pts.length; i++) {
    const [[ax, az], [bx, bz]] = [r.pts[i], r.pts[i + 1]];
    claim(rect(Math.min(ax, bx) - h, Math.max(ax, bx) + h, Math.min(az, bz) - h, Math.max(az, bz) + h), r.since ?? -END, r.until ?? END);
  }
}
for (const c of CHANNELS) claim(rect(c.dig.x0 - 1.6, c.dig.x1 + 1.6, c.dig.z0 - 1.6, c.dig.z1 + 1.6), c.since, c.until ?? END);
for (const l of PARKING) claim(rect(l.x - l.w / 2, l.x + l.w / 2, l.z - l.d / 2, l.z + l.d / 2), l.since, l.until ?? END);
for (const k of KEPT) claim(k.r, k.from, k.to);
for (const g of GROUND) claim(g.r, g.from, g.to);
for (const s of RIBBON) claim(Math.abs(Math.sin(s.rotY)) > 0.5 ? rect(s.x - s.d, s.x + s.d, s.z - s.w / 2, s.z + s.w / 2) : rect(s.x - s.w / 2, s.x + s.w / 2, s.z - s.d, s.z + s.d), s.ages[0][0], END);
claim(rect(CASTLE.x - CASTLE.w / 2 - 15, CASTLE.x + CASTLE.w / 2 + 15, CASTLE.z - CASTLE.d / 2 - 15, CASTLE.z + CASTLE.d / 2 + 15), -END, END);
claim(rect(-400, -226, -500, 500), -END, END);
/** Dry, and clear of the bank that holds the river in. */
const dry = (r: Rect) => [r.x0, (r.x0 + r.x1) / 2, r.x1].every((x) => [r.z0, r.z1].every((z) => fromRiver(x, z) > 7.2));

// ------------------------------------------------------------------ the lots along the streets

export type Ward = 'trade' | 'foot' | 'station';
/** A house and the years it stands. */
export interface Lot {
  n: number;
  /** The houses that change together. */
  group: string;
  x: number;
  z: number;
  rotY: number;
  w: number;
  d: number;
  v: number;
  /** What stands there, from each year on ('' for nothing), until `to`. */
  ages: [number, string][];
  to: number;
  front: boolean;
}
export const LOTS: Lot[] = [];

interface Line {
  id: string;
  axis: 'x' | 'z';
  line: number;
  /** From the middle of the street to the fronts. */
  off: number;
  u0: number;
  u1: number;
  deep: number;
  since: number;
  ward: Ward;
  /** Only on this side: 1 south or east, -1 north or west. */
  side?: 1 | -1;
}
const LINES: Line[] = [
  { id: 'main', axis: 'z', line: X.main, off: 7, u0: -316, u1: -86, deep: 13, since: 1609, ward: 'trade' },
  { id: 'harbour', axis: 'x', line: Z.s1, off: 7, u0: -200, u1: 84, deep: 13, since: 1611, ward: 'trade' },
  { id: 'second', axis: 'z', line: X.second, off: 5.3, u0: -246, u1: -80, deep: 12, since: 1626, ward: 'trade' },
  { id: 'east-street', axis: 'x', line: Z.s2e, off: 5.3, u0: 120, u1: 212, deep: 11, since: 1630, ward: 'trade' },
  { id: 'cross-street', axis: 'x', line: Z.s1e, off: 5.3, u0: 120, u1: 212, deep: 11, since: 1632, ward: 'trade' },
  { id: 'temple-street', axis: 'x', line: Z.s3, off: 5.6, u0: 120, u1: 212, deep: 11, since: 1651, ward: 'trade' },
  { id: 'approach', axis: 'z', line: -165, off: 4.6, u0: -157, u1: -119, deep: 10, since: 1617, ward: 'trade' },
  { id: 'moat-lane', axis: 'z', line: -20, off: 4.4, u0: -156, u1: -119, deep: 10, since: 1619, ward: 'trade' },
  { id: 'foot-west', axis: 'x', line: Z.foot, off: 3.2, u0: -222, u1: 81, deep: 9.6, since: 1611, ward: 'foot' },
  { id: 'foot-east', axis: 'x', line: Z.foot, off: 3.2, u0: 95, u1: 217, deep: 9.6, since: 1618, ward: 'foot' },
  // (the second row of each block looks out over the moat or the river)
  { id: 'foot-moat', axis: 'x', line: -63.7, off: 1.7, u0: -222, u1: 81, deep: 8.4, since: 1621, ward: 'foot', side: 1 },
  { id: 'foot-moat-east', axis: 'x', line: -63.7, off: 1.7, u0: 95, u1: 217, deep: 8.4, since: 1627, ward: 'foot', side: 1 },
  { id: 'foot-river', axis: 'x', line: -18.6, off: 1.15, u0: -200, u1: 81, deep: 8.4, since: 1631, ward: 'foot', side: -1 },
  { id: 'foot-river-east', axis: 'x', line: -18.6, off: 1.15, u0: 95, u1: 217, deep: 8.4, since: 1638, ward: 'foot', side: -1 },
  { id: 'south-lane', axis: 'z', line: -60, off: 3.5, u0: -62, u1: -17, deep: 9.5, since: 1651, ward: 'foot' },
  { id: 'highway', axis: 'z', line: X.main - 24, off: 6.9, u0: 19, u1: 158, deep: 12, since: 1656, ward: 'trade' },
  { id: 'station-road', axis: 'z', line: X.station, off: 6.3, u0: -336, u1: -24, deep: 11, since: 1893, ward: 'station' },
  { id: 'station-street', axis: 'x', line: Z.s2e, off: 6.3, u0: 214, u1: 261, deep: 11, since: 1891, ward: 'station' },
  { id: 'moat-street', axis: 'z', line: X.moatStreet, off: 5, u0: -312, u1: -122, deep: 10, since: 1896, ward: 'station' },
];

/** How many groups change in each year. The years in which the fields are joined and the big works open start full. */
const load = new Map<number, number>([1882, 1889, 1895, 1903, 1927, 1934, 1957, 1962, 1965, 1966, 1968, 1970, 1972, 1974, 1977, 1979, 1982, 1986, 1988, 1996].map((y) => [y, 9]));
const settled = new Map<string, number>();
/** A year moved to one that the whole group shares, so that a street changes house by house and the town not all at once. */
const shared = (y: number, q: number): number => {
  const step = y < 1700 ? 7 : y < 1880 ? 11 : 6;
  const phase = (q * 5) % step;
  const near = Math.round((y - phase) / step) * step + phase;
  const key = `${q}:${near}`;
  let out = settled.get(key);
  if (out === undefined) {
    out = near;
    for (const d of [1, -1, 2, -2]) if ((load.get(near + d) ?? 0) < (load.get(out) ?? 0)) out = near + d;
    settled.set(key, out);
    load.set(out, (load.get(out) ?? 0) + 1);
  }
  return out;
};
/** The life of a front lot that is free from `a` to `z`. */
function life(ward: Ward, r: Rng, w: number, d: number, a: number, z: number, q: number): [number, string][] {
  const k = r();
  const old = r() < (ward === 'foot' ? 0.16 : 0.2);
  const out: [number, string][] = [];
  const at = (y: number, kind: string) => {
    const s = out.length && y > a ? Math.max(shared(y, q), a) : Math.max(a, y <= a ? a : shared(y, q));
    while (out.length && out[out.length - 1][0] >= s) out.pop();
    if (s < z - 3) out.push([s, kind]);
  };
  const foot = ward === 'foot';
  at(a, a < 1700 ? (foot ? 'soldier-thatch' : 'boarded') : a < 1880 ? (foot ? 'soldier-tile' : 'plastered') : a < 1926 ? 'meiji' : a < 1950 ? 'signboard' : a < 1982 ? 'mortar' : 'siding');
  if (a < 1700) at((foot ? 1716 : 1700) + k * 96, foot ? 'soldier-tile' : 'plastered');
  if (!old) {
    if (a < 1880 && r() < (foot ? 0.55 : 0.5)) at(1882 + r() * 42, foot && r() < 0.5 ? 'soldier-late' : 'meiji');
    if (a < 1925 && r() < (foot ? 0.15 : 0.35)) at(1925 + r() * 14, 'signboard');
    if (a < 1950 && r() < 0.62) at(1951 + r() * 26, 'mortar');
    const t = r();
    const since = Math.max(1979, a + 20) + r() * 38;
    if (since < 2022) {
      if (t < 0.4) at(since, 'siding');
      else if (t < 0.52) at(since, w * d > 60 ? 'lot' : 'carport');
      else if (t < 0.6) at(since, 'empty');
      else if (t < 0.7 && w > 7) at(Math.min(since, 1994), 'flats');
    }
    // (ground let for cars for some years, and then built on again)
    const last = out[out.length - 1];
    if (last && (last[1] === 'lot' || last[1] === 'empty') && last[0] < 2008 && r() < 0.5) at(last[0] + 9 + r() * 10, 'siding');
  }
  return out;
}

let n = 0;
/** The joint row of 1961 on the west side of the main street: its middle, its length, its depth. */
const FIREBREAK = { z: -280, w: 23.4, d: 12, since: 1961 };
claim(rect(X.main - 7 - FIREBREAK.d, X.main - 7, FIREBREAK.z - FIREBREAK.w / 2, FIREBREAK.z + FIREBREAK.w / 2), FIREBREAK.since - 1, END, true);
LOTS.push({ n: n++, group: 'firebreak', x: X.main - 7, z: FIREBREAK.z, rotY: Math.PI / 2, w: FIREBREAK.w, d: FIREBREAK.d, v: 0, ages: [[FIREBREAK.since, 'firebreak']], to: END, front: true });
/** A list of what stands from which year, cut to begin in a given one. */
const era = (a: number, list: [number, string][]): [number, string][] => {
  const out: [number, string][] = [];
  for (const [y, k] of list) {
    if (out.length && y <= out[out.length - 1][0]) continue;
    if (y <= a) out[0] = [a, k];
    else out.push([y, k]);
  }
  return out[0]?.[0] === a ? out : out.filter(([y]) => y >= a);
};
/** Things that have one place only: a bathhouse, wells, the shrines of the wards, the watchmen's boxes. */
const SINGLE: [string, number, number, number, number, number, [number, string][]][] = [
  ['bath', 196, -232, 9, 9, 0, [[1712, 'bath'], [1926, 'bath-chimney'], [1988, 'lot']]],
  ['bath', -101, -150, 9, 8, 0, [[1738, 'bath'], [1931, 'bath-chimney'], [2003, 'lot']]],
  ['bath', 214.5, -40, 9, 9, -1, [[1768, 'bath'], [1923, 'bath-chimney'], [1956, '']]],
  ['chapel', 70, -150, 6, 7, 1, [[1624, 'chapel']]],
  ['chapel', -192, -66 + 9, 6, 7, 0, [[1631, 'chapel']]],
  ['chapel', 208, -130, 6, 7, -1, [[1648, 'chapel']]],
  ['chapel', -49, -25, 6, 7, 2, [[1640, 'chapel']]],
  ['chapel', 247, -67, 6, 7, 1, [[1903, 'chapel']]],
  ['guard', -131.3, -46.4, 2.6, 2.6, 0, [[1638, 'guard'], [1872, '']]],
  ['guard', -69.2, -35.6, 2.6, 2.6, 2, [[1641, 'guard'], [1872, '']]],
  ['guard', 116.8, -46.4, 2.6, 2.6, 0, [[1644, 'guard'], [1872, '']]],
];
const TURN = [0, Math.PI / 2, Math.PI, -Math.PI / 2];
// (they come first, and the lots leave them room)
for (const [id, x, z, w, d, turn, ages] of SINGLE) {
  const turned = Math.abs(turn) === 1;
  const box = rect(x - (turned ? d : w) / 2, x + (turned ? d : w) / 2, z - (turned ? w : d) / 2, z + (turned ? w : d) / 2);
  const s = spans(box, ages[0][0], END, 0)[0];
  if (!s) continue;
  claim(box, s[0], s[1]);
  LOTS.push({ n: n++, group: `${id}-${n}`, x, z, rotY: TURN[(turn + 4) % 4], w, d, v: 0, ages: era(s[0], ages), to: s[1], front: false });
}
/** The frontage is walked again at each of these years, for ground that has become free since. */
const WALKS = [0, 1690, 1800, 1872, 1905, 1935, 1958, 1982, 2000];
for (const [wi, walk] of WALKS.entries()) for (const [li, l] of LINES.entries()) {
  const start = Math.max(l.since, walk);
  if (walk && walk < l.since) continue;
  for (const side of [-1, 1] as const) {
    if (l.side && l.side !== side) continue;
    const r = rng(li * 7 + side + 40 + wi * 131);
    const foot = l.ward === 'foot';
    let u = l.u0;
    while (u < l.u1 - 4.5) {
      // (the soldiers' lots are all alike, the merchants' narrow or wide)
      let w = foot && walk < 1900 ? between(r, 7.9, 9.2) : between(r, 5, 8.4);
      let put: { r: Rect; s: [number, number][]; d: number } | null = null;
      const years = (s: [number, number][]) => s.reduce((t, [a, z]) => t + Math.min(z, 2030) - a, 0);
      for (const ww of [w, w * 0.8, 5]) {
        if (ww < 4.8 || u + ww > l.u1) continue;
        for (const deep of [l.deep * between(r, 0.86, 1), l.deep * 0.72, 6.4]) {
          const [c0, c1] = [l.line + side * l.off, l.line + side * (l.off + deep)];
          const box = l.axis === 'x' ? rect(u, u + ww, Math.min(c0, c1), Math.max(c0, c1)) : rect(Math.min(c0, c1), Math.max(c0, c1), u, u + ww);
          const s = dry(box) ? spans(box, start, END, -0.05).filter(([a, z]) => z - a >= 11) : [];
          if (s.length && (!put || years(s) > 1.3 * years(put.s))) put = { r: box, s, d: deep };
        }
        if (put) {
          w = ww;
          break;
        }
      }
      if (!put) {
        u += 0.8;
        continue;
      }
      const q = Math.floor(u / 34) + li * 17 + side * 5 + 300;
      const rotY = l.axis === 'x' ? (side > 0 ? Math.PI : 0) : side > 0 ? -Math.PI / 2 : Math.PI / 2;
      const c = l.line + side * l.off;
      const [x, z] = l.axis === 'x' ? [u + w / 2, c] : [c, u + w / 2];
      for (const [a0, z0] of put.s) {
        // (a quarter fills up over some twenty years)
        const a = a0 === start ? a0 + 4 * Math.floor(between(r, 0, l.since > 1880 && !walk ? 8 : 5)) + (q % 4) : a0;
        const ages = z0 - a < 8 ? [] : life(l.ward, r, w, put.d, a, z0, q);
        if (!ages.length) continue;
        claim(put.r, a, z0, true);
        LOTS.push({ n, group: `${l.id}-${side > 0 ? 'b' : 'a'}${Math.floor((u - l.u0) / 34)}`, x, z, rotY, w: w - 0.06, d: put.d, v: (n * 5 + Math.floor(r() * 2)) % 12, ages, to: z0, front: true });
      }
      n++;
      u += w;
    }
  }
}

// ------------------------------------------------------------------ and behind them

/** What is put behind the fronts, the largest first: its size along x and z, how many are tried, and its life. */
interface Fill {
  kind: string;
  w: [number, number];
  d: [number, number];
  tries: number;
  life: (r: Rng, a: number, z: number) => [number, string][];
}
/** What becomes of a yard once the town has motor cars. */
const modern = (r: Rng, big: boolean): [number, string][] => {
  const y = 1964 + Math.floor(r() * 40);
  const t = r();
  return big ? [[y, t < 0.42 ? (y < 1981 ? 'mortar' : 'siding') : t < 0.58 ? 'lot' : t < 0.74 ? 'lot-gravel' : t < 0.94 ? 'flats' : 'empty']] : [[y, t < 0.34 ? 'carport' : t < 0.7 ? 'plot' : t < 0.85 ? 'shed-tin' : 'lot-gravel']];
};
const ROW: Fill['life'] = (r, a) => era(a, [[1640 + r() * 60, 'tenement-board'], [1770 + r() * 80, 'tenement-tile'], [1900 + r() * 35, r() < 0.5 ? 'tenement-tin' : 'tenement-tile'], ...modern(r, true)]);
const STORE: Fill['life'] = (r, a) => era(a, [[1640 + r() * 130, 'kura'], ...(r() < 0.3 ? [] : modern(r, false))]);
const SHED: Fill['life'] = (r, a) => era(a, [[1615 + r() * 60, 'shed'], [1912 + r() * 40, 'shed-tin'], ...modern(r, false)]);
const BEDS: Fill['life'] = (r, a) => era(a, [[1612 + r() * 30, 'garden'], ...(r() < 0.5 ? [[1890 + r() * 50, 'shed-tin'] as [number, string]] : []), ...modern(r, false)]);
const TREES: Fill['life'] = (r, a) => era(a, [[1615 + r() * 90, 'trees'], ...(r() < 0.5 ? [[1950 + r() * 50, 'plot'] as [number, string]] : [])]);
const SHOP: Fill['life'] = (r, a) => era(a, [[1645 + r() * 70, 'workshop'], [1905 + r() * 30, 'workshop-tin'], ...modern(r, true)]);
/** Houses on what had been yards, reached by a strip of ground from the street. */
const BACK: Fill['life'] = (r, a) => {
  const y = 1953 + r() * 48;
  return era(a, [[y, y < 1981 ? 'mortar' : 'siding']]);
};
const fills = (rows: number, kura: number, shops: number): Fill[] => [
  // (first, for the years that they stand: before that the ground is free for what follows)
  { kind: 'house', w: [6, 8], d: [6, 7.6], tries: rows / 2, life: BACK },
  { kind: 'house', w: [5, 6.4], d: [5.2, 6.4], tries: rows / 3, life: BACK },
  { kind: 'row', w: [10.5, 15], d: [4.8, 5.2], tries: rows, life: ROW },
  { kind: 'row', w: [4.8, 5.2], d: [10.5, 15], tries: rows, life: ROW },
  { kind: 'shop', w: [6.5, 8.5], d: [5.2, 6.4], tries: shops, life: SHOP },
  { kind: 'kura', w: [4, 5.2], d: [5, 6.4], tries: kura, life: STORE },
  { kind: 'garden', w: [4.5, 7.5], d: [4, 6], tries: 260, life: BEDS },
  { kind: 'kura', w: [3.8, 4.6], d: [3.8, 4.6], tries: kura, life: STORE },
  { kind: 'shed', w: [2.6, 4], d: [2.2, 3.2], tries: 420, life: SHED },
  { kind: 'garden', w: [2.8, 4.2], d: [2.6, 4], tries: 300, life: BEDS },
  { kind: 'tree', w: [2, 2.6], d: [2, 2.6], tries: 260, life: TREES },
];
const TOWN_FILL = fills(420, 260, 130);
const FOOT_FILL = fills(300, 30, 60);
/** The ground to be filled: the quarters inside the walls, the companies' blocks, and the yards along the highway. */
const QUARTERS: { id: string; r: Rect; since: number; fill: Fill[] }[] = [
  { id: 'harbour-west', r: rect(-206, -62, -156, -76.6), since: FOUNDED + 10, fill: TOWN_FILL },
  { id: 'harbour-east', r: rect(-58, 106, -156, -76.6), since: FOUNDED + 10, fill: TOWN_FILL },
  { id: 'main-west', r: rect(65.6, 107, -321, -130), since: FOUNDED + 10, fill: TOWN_FILL },
  { id: 'main-east', r: rect(116, 217.4, -250, -78), since: FOUNDED + 20, fill: TOWN_FILL },
  { id: 'companies-west', r: rect(-225, 82, -61.6, -18.5), since: 1615, fill: FOOT_FILL },
  { id: 'companies-east', r: rect(94, 217.4, -61.6, -18.5), since: 1620, fill: FOOT_FILL },
  { id: 'over-the-river', r: rect(52, 119, 18, 134), since: 1660, fill: fills(60, 90, 50) },
  { id: 'station-west', r: rect(231, 263, -330, -64), since: 1893, fill: fills(120, 40, 60) },
  { id: 'station-east', r: rect(273, 287, -330, -24), since: 1893, fill: fills(60, 20, 40) },
];
const fillLots = (): void => {
  for (const [qi, q] of QUARTERS.entries()) {
    const r = rng(qi * 13 + 600);
    for (const f of q.fill) for (let t = 0; t < f.tries; t++) {
      const [w, d] = [between(r, ...f.w), between(r, ...f.d)];
      if (q.r.x1 - q.r.x0 < w + 1) continue;
      const [x, z] = [between(r, q.r.x0 + w / 2, q.r.x1 - w / 2), between(r, q.r.z0 + d / 2, q.r.z1 - d / 2)];
      const box = rect(x - w / 2, x + w / 2, z - d / 2, z + d / 2);
      if (!dry(box)) continue;
      const m = f.kind === 'row' ? 0.9 : 0.35;
      for (const [a0, c] of spans(box, q.since, END, m).filter(([a, c]) => c - a > 22).slice(0, 3)) {
        // (a block is laid out at one time)
        const a = a0 === q.since ? a0 + ((Math.floor((x - q.r.x0) / 40) * 7 + Math.floor((z - q.r.z0) / 40) * 5) % (q.since > 1800 ? 31 : 13)) : a0;
        if (c - a < 12) continue;
        const ages = f.life(r, a, c).map(([y, k]): [number, string] => [Math.max(a, y <= a ? a : shared(y, qi * 31 + Math.floor((x + 300) / 40) * 3 + Math.floor((z + 400) / 40))), k]).filter(([y], i, l) => y < c - 4 && (i + 1 === l.length || l[i + 1][0] > y));
        if (!ages.length) continue;
        claim(box, f.kind === 'house' ? ages[0][0] : a, c);
        const long = w > d;
        // (a row of rooms looks away from the fence behind it; the rest stand square to it)
        LOTS.push({ n: n++, group: `yard-${q.id}-${Math.floor((x - q.r.x0) / 40)}-${Math.floor((z - q.r.z0) / 40)}`, x, z, rotY: f.kind === 'row' && !long ? TURN[r() < 0.5 ? 1 : 3] : r() < 0.5 ? 0 : Math.PI, w: f.kind === 'row' && !long ? d : w, d: f.kind === 'row' && !long ? w : d, v: n % 12, ages, to: c, front: false });
      }
    }
  }
};
fillLots();
/** Whether anything stands against a side of a house in a year. */
export const covered = (x: number, z: number, year: number): boolean => (cells.get((Math.floor(x / CELL) + 500) * 4096 + Math.floor(z / CELL) + 500) ?? []).some((c) => c.solid && x > c.x0 && x < c.x1 && z > c.z0 && z < c.z1 && c.from <= year && c.to > year);
