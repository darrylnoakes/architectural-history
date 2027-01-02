import type { SiteProp } from '@ah/kit';
import { house, top, type Lot, type Style } from './house';
import { ground, sandy, shore } from './plan';
import './mound';
import './qasba';
import { BYPASS } from './highway';
import { roads } from './roads';
import { Layers } from './small';
import { HALF, build, openYears, rng } from './taken';

/*
 * The houses between the plots: closed rows along every street of the town, from the first town's brick streets to the
 * shops on the service road of the by-pass. Each row is set out once along its street, and a lot is built on when the
 * street has come that far and its ground is free; it is given up if a plot, a road or the railway takes it.
 *
 * A lot is rebuilt as the ages change, each at a time of its own and not all of them: about a third keep an old house
 * through the next age. Lots that change in the same two years are one prop.
 */
interface Row {
  ids: (string | RegExp)[];
  /** When the first house and the last one of the row are begun, and when they are given up. */
  from: [number, number];
  to?: [number, number];
  kind: 'first' | 'town' | 'village' | 'colony' | 'shops';
  /** Share of the frontage that is built on. */
  full: number;
  sides?: (1 | -1)[];
  x?: [number, number];
  z?: [number, number];
  /** Metres from the edge of the road. */
  back?: number;
}
const NOW = 2026;
const ROWS: Row[] = [
  // the first town
  { ids: ['old-street', 'mound-w1', 'mound-w2', 'mound-e1', 'mound-e2', 'mound-e3'], from: [-260, 90], to: [330, 620], kind: 'first', full: 0.8 },
  { ids: ['imperial-road'], x: [-300, -110], from: [-60, 120], to: [300, 480], kind: 'first', full: 0.6, back: 1 },
  // the second town
  { ids: ['bazaar-street', /^lane-/, 'red-temple-lane', 'mansion-lane', 'river-lane', 'cut-1', 'cut-2'], from: [1570, 1740], kind: 'town', full: 1 },
  { ids: ['fort-lane', 'old-mosque-lane', 'madrasa-lane', 'weavers-lane', 'fort-road'], from: [1230, 1420], kind: 'town', full: 0.9 },
  { ids: ['bank-road'], sides: [-1], from: [1710, 1850], kind: 'town', full: 0.9 },
  { ids: ['imperial-road', 'national-highway'], x: [-110, 205], from: [1600, 1790], kind: 'town', full: 0.95, back: 3 },
  // north of the old road: the railway's quarter and the colonies
  { ids: ['imperial-road', 'national-highway'], x: [-470, -110], from: [1870, 1985], kind: 'colony', full: 0.6, back: 3.2 },
  { ids: ['imperial-road', 'national-highway'], x: [225, 640], from: [1948, 2004], kind: 'colony', full: 0.5, back: 3.4 },
  { ids: ['sarai-lane', 'station-road', 'mill-road'], z: [-465, -330], from: [1878, 1960], kind: 'colony', full: 0.95 },
  { ids: ['colony-road', 'colony-lane', 'tank-lane'], z: [-466, -330], from: [1950, 1990], kind: 'colony', full: 0.85 },
  { ids: ['rail-colony-lane', 'rail-colony-lane-2'], from: [1987, 2010], kind: 'colony', full: 0.9 },
  { ids: ['tank-lane', 'sarai-lane', 'sarai-lane-south', 'north-colony-lane', 'new-colony-lane'], z: [-584, -486], from: [1974, 2014], kind: 'colony', full: 0.9 },
  { ids: ['east-colony-lane'], from: [1974, 2014], kind: 'colony', full: 0.5 },
  { ids: ['estate-lane', 'estate-road', 'estate-road-south'], from: [1972, 2008], kind: 'shops', full: 0.6, back: 1.5 },
  { ids: ['mound-road', 'old-street-mound', 'mound-e3'], from: [1966, 2012], kind: 'colony', full: 0.75, back: 1.6 },
  // the civil lines fill up last, and never wholly
  { ids: ['mall', 'civil-road', 'company-road', 'cantonment-road', 'bridge-road-old', 'bridge-road'], from: [1962, 2016], kind: 'colony', full: 0.42, back: 3 },
  // the shops and eating houses that face the by-pass, across its service road when that comes
  { ids: ['by-pass'], x: [-430, 620], from: [1994, 2016], kind: 'shops', full: 0.24, back: 17.6 },
  { ids: ['east-rail-lane'], from: [1997, 2016], kind: 'colony', full: 0.4 },
  // the villages
  { ids: ['south-lane', 'south-lane-west', 'south-lane-east'], x: [-420, -130], from: [-350, 1650], kind: 'village', full: 0.5, back: 1.6 },
  { ids: ['south-lane', 'south-lane-west', 'south-lane-east'], x: [48, 150], from: [300, 1750], kind: 'village', full: 0.6, back: 1.6 },
  { ids: ['south-lane', 'south-lane-east'], x: [412, 540], from: [600, 1800], kind: 'village', full: 0.6, back: 1.6 },
  { ids: ['north-lane'], x: [-500, 330], from: [200, 1800], kind: 'village', full: 0.4, back: 1.6 },
  { ids: ['west-lane', 'west-lane-late'], from: [1250, 1850], kind: 'village', full: 0.4, back: 1.6 },
  { ids: ['crossing-south', 'bank-road-south', 'bridge-road-south'], z: [172, 300], from: [1700, 2005], kind: 'village', full: 0.45, back: 2 },
  // the sultans' market street and its lanes, in mud, until the brick town takes their place
  { ids: ['bazaar-street'], z: [-200, -40], from: [1300, 1450], to: [1560, 1600], kind: 'village', full: 0.75, back: 1.2 },
  { ids: [/^qasba-lane/], from: [1290, 1500], to: [1560, 1600], kind: 'village', full: 0.45, back: 1.2 },
];

/**
 * How the lots change: eight courses of rebuilding, the year of each style or none where the older house is kept. A lot
 * follows one of them from the year it is first built on.
 */
const COURSES: Partial<Record<Style, number>>[] = [
  { small: 1612, raj: 1888, box: 1963, stack: 2011 },
  { small: 1684, raj: 1908, stack: 1994 },
  { small: 1578, box: 1951, stack: 2019 },
  { small: 1738, raj: 1864, box: 1974 },
  { small: 1655, raj: 1897, stack: 2006 },
  { small: 1702, box: 1957, stack: 2003 },
  { small: 1765, raj: 1922, box: 1988 },
  { small: 1638, raj: 1879, box: 1969, stack: 2014 },
];
const AGE: [Style, number][] = [['small', 1800], ['raj', 1930], ['box', 1991], ['stack', NOW]];
/** What stands on a lot, age by age: a style and the year it is built. */
function chain(kind: Row['kind'], since: number, course: number): [Style, number][] {
  if (kind === 'first') return [['brick', since]];
  const c = COURSES[course];
  const rural = kind === 'village';
  const out: [Style, number][] = [];
  const add = (s: Style, y: number) => void ((!out.length || y > out[out.length - 1][1] + 18) && out.push([s, y]));
  // what is built first is of its own age; a village stays with mud until the railway comes
  const first: Style = since < 1560 || (rural && since < 1860) ? 'mud' : AGE.find(([, end]) => since < end)![0];
  add(first, since);
  for (const [s] of AGE) {
    const y = c[s];
    if (y === undefined || y <= since || (rural && (s === 'small' || (s === 'stack' && course % 2)))) continue;
    add(s, rural && s === 'raj' ? y + 12 : y);
  }
  return out;
}

interface Built extends Lot {
  since: number;
  until: number;
  kind: Row['kind'];
  steps: [Style, number][];
  row: string;
}
const lots: Built[] = [];
/** (the years of the first houses are brought to a few, so that the houses come in some dozen pieces and not in hundreds) */
const YEARS = [-240, -180, -90, 0, 60, 90, 330, 420, 510, 600, 900, 1236, 1290, 1350, 1410, 1480, 1584, 1630, 1671, 1716, 1752, 1790, 1830, 1876, 1893, 1912, 1949, 1961, 1972, 1984, 1997, 2004, 2009, 2014, 2019];
const round = (y: number) => YEARS.reduce((a, c) => (Math.abs(c - y) < Math.abs(a - y) ? c : a));
{
  const r = rng(907);
  let n = 0;
  for (const row of ROWS) for (const road of [...roads, { id: 'by-pass', kind: 'highway' as const, pts: BYPASS, since: 1958 }]) {
    if (!row.ids.some((k) => (typeof k === 'string' ? k === road.id : k.test(road.id)))) continue;
    const reach = HALF[road.kind] + 0.25 + (row.back ?? 0);
    for (let i = 0; i + 1 < road.pts.length; i++) {
      const [[ax, az], [bx, bz]] = [road.pts[i], road.pts[i + 1]];
      const len = Math.hypot(bx - ax, bz - az);
      const [ux, uz] = [(bx - ax) / len, (bz - az) / len];
      for (const side of row.sides ?? ([-1, 1] as const)) {
        for (let at = 1; at < len - 5; ) {
          const [w, d, k, q, luck, when] = [5.8 + r() * (row.kind === 'colony' ? 3.6 : 2.4), (row.kind === 'village' ? 8 : 9) + r() * 3.5, r(), r(), r(), r()];
          const place = (wide: number, deep: number): Built | null => {
            const s = at + wide / 2;
            const off = reach + deep / 2;
            const [x, z] = [ax + ux * s - uz * off * side, az + uz * s + ux * off * side];
            if (row.x && (x < row.x[0] || x > row.x[1])) return null;
            if (row.z && (z < row.z[0] || z > row.z[1])) return null;
            if (shore(x, z) < 15 || sandy(x, z) > 0.1 || Math.abs(ground(x + ux * 4, z + uz * 4) - ground(x - ux * 4, z - uz * 4)) > 0.25 || Math.abs(ground(x - uz * 5, z + ux * 5) - ground(x + uz * 5, z - ux * 5)) > 0.25) return null;
            const begun = (road.since ?? -600) + 3;
            // (a new lane fills up over fifteen years, not in one)
            const begin = Math.max(round(row.from[0] + (row.from[1] - row.from[0]) * when), begun > 1990 ? round(begun + when * 15) : begun, begun);
            const end = Math.min(row.to ? round(row.to[0] + (row.to[1] - row.to[0]) * q) : NOW, /^(imperial-road|sarai-lane|estate-road|cut|west-lane|old-street|mound|south-lane|station-road)/.test(road.id) ? NOW : (road.until ?? NOW));
            // (no two of these points are further apart than a path is wide)
            let spans: [number, number][] = [[begin, end]];
            for (const e of [-0.5, -0.25, 0, 0.25, 0.5]) for (const g of [-0.5, -0.25, 0, 0.25, 0.5]) spans = spans.flatMap(([p, t]) => openYears(x + ux * wide * 0.94 * e - uz * deep * 0.94 * g * side, z + uz * wide * 0.94 * e + ux * deep * 0.94 * g * side, 0.05, p, t));
            const best = spans.sort((p, t) => t[1] - t[0] - (p[1] - p[0]))[0];
            if (!best || best[1] - best[0] < (best[1] >= NOW ? 5 : 25)) return null;
            return { n: n++, x, z, rotY: Math.atan2(uz * side, -ux * side), w: wide, d: deep, k, q, since: best[0], until: best[1], kind: row.kind, steps: [], row: road.id };
          };
          const lot = luck > row.full ? null : (place(w, d) ?? place(5.4, 7.4));
          if (!lot) {
            at += luck > row.full ? w : 1.6;
            continue;
          }
          // the front looks to the road
          lot.rotY = Math.atan2(uz * side, -ux * side);
          lot.steps = chain(row.kind, lot.since, Math.floor(r() * 8));
          lots.push(lot);
          build(lot.x, lot.z, lot.w, lot.d, lot.rotY, lot.since, lot.until);
          at += lot.w + (row.kind === 'village' ? 1.5 + r() * 5 : r() < 0.06 ? 1.6 : 0.02);
        }
      }
    }
  }
}

/** The houses of each style that come and go in the same years, one prop for each part of the town. */
const groups = new Map<string, { from: number; to: number; style: Style; list: Built[] }>();
for (const h of lots) h.steps.forEach(([style, from], i) => {
  const to = Math.min(h.until, h.steps[i + 1]?.[1] ?? NOW);
  if (to - from < 1) return;
  const part = h.z > 0 ? 's' : h.z < -480 ? 'n' : h.z < -326 ? 'm' : h.x < -125 ? 'w' : h.x > 212 ? 'e' : 'c';
  const key = `${part}-${style}-${from}-${to === NOW ? 'now' : to}`;
  const g = groups.get(key) ?? { from, to, style, list: [] };
  g.list.push(h);
  groups.set(key, g);
});
const styleAt = (h: Built, year: number): Style | null => (year < h.since || year >= h.until ? null : [...h.steps].reverse().find(([, y]) => y <= year)?.[0] ?? null);
export const fillProps: SiteProp[] = [...groups].map(([key, g]) => {
  const p: SiteProp = {
    id: `houses-${key}`,
    since: g.from,
    build(b) {
      const L = new Layers();
      for (const h of g.list) {
        const y = Math.min(...[-1, 1].flatMap((e) => [-1, 1].map((k) => ground(h.x + Math.cos(h.rotY) * e * h.w * 0.5 + Math.sin(h.rotY) * k * h.d * 0.5, h.z - Math.sin(h.rotY) * e * h.w * 0.5 + Math.cos(h.rotY) * k * h.d * 0.5))));
        // (a side is left bare only where the same neighbour stands beside it all the time)
        const cover = (e: number): number => {
          const [x, z] = [h.x + Math.cos(h.rotY) * e * (h.w * 0.5 + 2.4), h.z - Math.sin(h.rotY) * e * (h.w * 0.5 + 2.4)];
          const q = lots.find((o) => o !== h && Math.abs(o.rotY - h.rotY) < 0.05 && Math.hypot(o.x - x, o.z - z) < 2.6);
          if (!q || q.since > g.from || q.until < g.to) return 0;
          const gap = Math.hypot(q.x - h.x, q.z - h.z) - (q.w + h.w) / 2;
          if (gap > 0.4) return 0;
          return Math.min(...[g.from, ...q.steps.map(([, t]) => t)].filter((t) => t >= g.from && t < g.to).map((t) => top(q, styleAt(q, t) ?? 'mud'))) - (Math.abs(q.d - h.d) > 1.5 ? 99 : 0);
        };
        house(L, h, g.style, y, cover(-1), cover(1));
      }
      L.add(b);
    },
  };
  if (g.to !== NOW) p.until = g.to;
  return p;
});
export const filled = lots;
