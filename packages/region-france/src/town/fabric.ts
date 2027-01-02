import { P, tint, type Builder, type SiteProp } from '@ah/kit';
import '../plots';
import './commons';
import { beside, lengthOf, part } from './lines';
import { PLAN, flank, house, type Look, type Manner } from './houses';
import { land } from './motorways';
import { CASTRUM_BOX, PONT, STATION, type P2 } from './plan';
import {
  AVENUE_DE_L_EUROPE, AVENUE_ESPLANADE, BOULEVARD, BOULEVARD_DE_LA_GARE, GRANDE_RUE_NORD, GRANDE_RUE_SUD, GRAND_PLACE, IMPASSE_CHARMES, IMPASSE_ERABLES, MARKET_PLACE, NEW_PARIS, OLD_PARIS, ROMAN,
  ROUTE_DE_FLANDRE, ROUTE_DE_REIMS, ROUTE_DE_REIMS_EST, ROUTE_OUEST, RUE_BASSE, RUE_DE_LA_VOIE, RUE_DE_L_OUEST, RUE_DES_ACACIAS, RUE_DES_CAPUCINS, RUE_DES_COQUELICOTS, RUE_DES_CORDELIERS,
  RUE_DES_FILATURES, RUE_DES_FOSSES, RUE_DES_JARDINS, RUE_DES_LILAS, RUE_DES_MOULINS, RUE_DES_TANNEURS, RUE_DES_TISSERANDS, RUE_DU_FAUBOURG, RUE_DU_PONT_NEUF, RUE_ROYALE, RUE_SAINT_NICOLAS,
} from './roads';
import { block } from './sizes';
import { Layers, frame, rng, type Fr } from './small';
import { HALF, dry, hits, spans, take } from './taken';
import { yard, type Yard } from './yards';

/*
 * The houses that fill the streets between the town's known buildings, wall to wall as in any old French town, each with
 * its strip of ground behind. A street is cut into plots of the breadth usual there; a plot is used whenever nothing else
 * stands on it (`taken.ts`), and the houses on it follow one another through the ages (`AGES`), some outliving the next
 * two or three fashions. They are rebuilt a few at a time, never a whole street in one year.
 *
 * The open Roman town shrinks into its wall after 275 and grows out of it again from about 1060. From 1914 to 1918 the
 * centre is shelled, a few houses each year, and it is built up again between 1920 and 1929; the streets by the bridge
 * are burnt in 1940, a few houses by the station are bombed with the yards in 1944, and both are rebuilt in the 1950s.
 */
type Zone = 'town' | 'faubourg' | 'mill' | 'bourgeois' | 'road' | 'villas' | 'lotissement';
export interface Run {
  id: string;
  pts: P2[];
  kind?: keyof typeof HALF;
  /** Which sides of it: 1 is the right of the way its line runs. */
  sides?: (1 | -1)[];
  zone: Zone;
  /** The first houses, and over how many years the street fills. */
  from: number;
  fills: number;
  /** Share of the plots ever built on. */
  full?: number;
  trade?: number;
  until?: number;
  /** Lies inside the late Roman wall: lived in without a break. */
  cite?: boolean;
  gap?: number;
}
const C = CASTRUM_BOX;
const q = GRAND_PLACE;
const m = MARKET_PLACE;
/** The most important streets first: they have the first choice of the corners. */
export const RUNS: Run[] = [
  { id: 'cite-nord', pts: [[0, -6], [0, C.north + 6]], zone: 'town', from: -290, fills: 90, trade: 0.9, cite: true },
  { id: 'cite-sud', pts: [[0, 6], [0, C.south - 4]], zone: 'town', from: -290, fills: 90, trade: 0.95, cite: true },
  { id: 'cite-est', pts: [[6, 0], [C.east - 4, 0]], zone: 'town', from: -290, fills: 110, trade: 0.9, cite: true },
  { id: 'cite-ouest', pts: [[-6, 0], [C.west + 4, 0]], zone: 'town', from: -290, fills: 110, trade: 0.9, cite: true },
  { id: 'place', pts: [[q.x0, q.z1], [q.x0, q.z0], [q.x1, q.z0]], kind: 'path', sides: [-1], zone: 'town', from: -40, fills: 60, trade: 1, cite: true, gap: -1.4 },
  { id: 'grande-rue-nord', pts: GRANDE_RUE_NORD, zone: 'town', from: -40, fills: 90, trade: 0.8 },
  { id: 'grande-rue-sud', pts: GRANDE_RUE_SUD, zone: 'town', from: -60, fills: 70, trade: 0.95 },
  { id: 'rue-de-l-ouest', pts: RUE_DE_L_OUEST, zone: 'town', from: -40, fills: 110, trade: 0.8 },
  { id: 'rue-de-reims', pts: ROUTE_DE_REIMS, zone: 'town', from: -40, fills: 110, trade: 0.8 },
  { id: 'marche', pts: [[m.x0, m.z1], [m.x0, m.z0], [m.x1, m.z0], [m.x1, m.z1], [m.x0, m.z1]], kind: 'path', sides: [-1], zone: 'town', from: 1120, fills: 90, trade: 1, gap: -1.4 },
  { id: 'rue-des-moulins', pts: RUE_DES_MOULINS, kind: 'lane', zone: 'town', from: 25, fills: 70, trade: 0.4 },
  { id: 'rue-basse', pts: RUE_BASSE, kind: 'lane', zone: 'town', from: 1206, fills: 50, trade: 0.5 },
  { id: 'rue-du-pont-neuf', pts: RUE_DU_PONT_NEUF, zone: 'town', from: 1832, fills: 30, trade: 0.7 },
  { id: 'rue-des-fosses', pts: RUE_DES_FOSSES, kind: 'lane', zone: 'town', from: 1210, fills: 60, trade: 0.35 },
  { id: 'rue-des-cordeliers', pts: RUE_DES_CORDELIERS, kind: 'lane', zone: 'town', from: 1262, fills: 110, trade: 0.3, full: 0.92 },
  { id: 'rue-des-capucins', pts: RUE_DES_CAPUCINS, kind: 'lane', zone: 'town', from: 1216, fills: 90, trade: 0.3, full: 0.95 },
  { id: 'rue-des-tanneurs', pts: RUE_DES_TANNEURS, kind: 'lane', zone: 'town', from: 1090, fills: 90, trade: 0.2 },
  { id: 'rue-saint-nicolas', pts: RUE_SAINT_NICOLAS, kind: 'lane', zone: 'town', from: 1225, fills: 120, trade: 0.2, full: 0.9 },
  { id: 'rue-royale', pts: RUE_ROYALE, kind: 'lane', zone: 'town', from: 1762, fills: 24, trade: 0.1 },
  ...ROMAN.map((v): Run => ({ id: v.id, pts: v.pts, kind: 'lane', zone: 'town', from: v.since + 4, fills: 60, trade: 0.35, full: 0.86, until: 262 })),
  // across the bridge, along the roads, and round the station
  { id: 'rive-gauche', pts: BOULEVARD_DE_LA_GARE.filter((p) => p[0] > -70 && p[0] < 76), zone: 'faubourg', from: 1130, fills: 180, trade: 0.5, full: 0.95 },
  { id: 'boulevard-de-la-gare', pts: BOULEVARD_DE_LA_GARE, zone: 'bourgeois', from: 1851, fills: 40, trade: 0.5 },
  { id: 'rue-de-paris-vieille', pts: OLD_PARIS.filter((p) => p[1] > 186 && p[1] < 330), zone: 'road', from: 1560, fills: 180, full: 0.4, until: 1848 },
  { id: 'faubourg-de-reims', pts: part(ROUTE_DE_REIMS_EST, 24, 230), zone: 'faubourg', from: 1420, fills: 420, full: 0.72, trade: 0.25 },
  { id: 'faubourg-de-l-ouest', pts: part(ROUTE_OUEST, 24, 150), zone: 'faubourg', from: 1500, fills: 380, full: 0.6, trade: 0.2 },
  { id: 'faubourg-de-flandre', pts: part(ROUTE_DE_FLANDRE, 22, 190), zone: 'faubourg', from: 1620, fills: 290, full: 0.72, trade: 0.25 },
  // the railway age
  { id: 'rue-du-faubourg', pts: RUE_DU_FAUBOURG, zone: 'mill', from: 1862, fills: 34, trade: 0.6 },
  { id: 'rue-des-filatures', pts: RUE_DES_FILATURES, kind: 'lane', zone: 'mill', from: 1842, fills: 40, trade: 0.15, until: 1960 },
  { id: 'rue-de-la-voie', pts: RUE_DE_LA_VOIE, kind: 'lane', zone: 'mill', from: 1867, fills: 32, trade: 0.15, full: 0.96 },
  { id: 'rue-des-tisserands', pts: RUE_DES_TISSERANDS, kind: 'lane', zone: 'mill', from: 1877, fills: 32, trade: 0.15, full: 0.94 },
  { id: 'rue-des-ecoles', pts: OLD_PARIS.filter((p) => p[1] > 226 && p[1] < 400), kind: 'lane', zone: 'mill', from: 1886, fills: 40, trade: 0.1, full: 0.85 },
  { id: 'route-de-paris', pts: part(NEW_PARIS, 30, 260), zone: 'mill', from: 1872, fills: 50, trade: 0.3, full: 0.7 },
  { id: 'boulevards', pts: BOULEVARD, zone: 'bourgeois', from: 1892, fills: 20, trade: 0.25, gap: 5.6 },
  { id: 'avenue-de-l-esplanade', pts: AVENUE_ESPLANADE, zone: 'bourgeois', from: 1897, fills: 26, trade: 0.1, full: 0.9 },
  // houses in gardens
  { id: 'rue-des-jardins', pts: RUE_DES_JARDINS, kind: 'lane', zone: 'villas', from: 1902, fills: 26 },
  { id: 'rue-des-lilas', pts: RUE_DES_LILAS, kind: 'lane', zone: 'villas', from: 1931, fills: 9 },
  { id: 'rue-des-acacias', pts: RUE_DES_ACACIAS, kind: 'lane', zone: 'lotissement', from: 1969, fills: 10 },
  { id: 'impasse-des-erables', pts: IMPASSE_ERABLES, kind: 'lane', zone: 'lotissement', from: 1981, fills: 4 },
  { id: 'impasse-des-charmes', pts: IMPASSE_CHARMES, kind: 'lane', zone: 'lotissement', from: 1985, fills: 4 },
  { id: 'rue-des-coquelicots', pts: RUE_DES_COQUELICOTS, kind: 'lane', zone: 'lotissement', from: 1971, fills: 12 },
  { id: 'avenue-de-l-europe', pts: part(AVENUE_DE_L_EUROPE, 74, 180), zone: 'lotissement', from: 1994, fills: 12, full: 0.6 },
];
/** [about when, manner, how likely a plot is rebuilt then, over how many years the street's turns are spread] */
type Turn = [number, Manner, number, number];
const TOWN: Turn[] = [
  [-280, 'hut', 1, 60], [-20, 'roman', 1, 50], [120, 'roman', 0.8, 70], [330, 'roman', 0.8, 60], [560, 'frank', 1, 90], [820, 'frank', 0.9, 90], [1075, 'romanesque', 1, 80],
  [1255, 'gothic', 0.85, 90], [1440, 'gothic', 0.6, 70], [1550, 'renaissance', 0.45, 70], [1672, 'classical', 0.42, 70], [1758, 'louis', 0.4, 44], [1832, 'empire', 0.34, 50], [1888, 'belle', 0.3, 34], [1994, 'infill', 0.05, 30],
];
const OUTER: Turn[] = [[1100, 'farm', 1, 100], [1330, 'farm', 0.8, 90], [1560, 'farm', 0.8, 100], [1690, 'farm', 0.6, 80], [1790, 'louis', 0.35, 50], [1858, 'worker', 0.4, 40], [1896, 'belle', 0.3, 26], [1996, 'infill', 0.07, 26]];
const AGES: Record<Zone, Turn[]> = {
  town: TOWN,
  faubourg: OUTER,
  road: OUTER,
  mill: [[1838, 'worker', 1, 10], [1894, 'belle', 0.16, 24], [1961, 'rebuilt', 0.06, 10], [1998, 'infill', 0.06, 26]],
  bourgeois: [[1849, 'empire', 1, 10], [1884, 'belle', 0.55, 20], [1966, 'infill', 0.08, 20]],
  villas: [[1900, 'villa', 1, 10], [1996, 'maison', 0.06, 20]],
  lotissement: [[1966, 'pavillon', 1, 6], [1990, 'maison', 0.05, 20]],
};
const BREADTH: Record<Zone, [number, number]> = { town: [5.6, 8.6], faubourg: [6.5, 11], road: [11, 15], mill: [5, 5.9], bourgeois: [7.6, 11.5], villas: [8, 10], lotissement: [9.5, 12] };
const LOOSE: Partial<Record<Zone, { side: number; front: number }>> = { villas: { side: 3.4, front: 4 }, lotissement: { side: 4.2, front: 5 }, road: { side: 7, front: 1 } };
const END = Infinity;

/** Houses are put up and pulled down in few different years: every sixth before 1850, every other after. */
const when = (y: number): number => (!Number.isFinite(y) || (y >= 1912 && y <= 1941) ? y : y < 1850 ? Math.round(y / 6) * 6 : Math.round(y / 2) * 2);

interface Home {
  f: Fr;
  x: number;
  z: number;
  w: number;
  d: number;
  rotY: number;
  kind: Manner;
  seed: number;
  trade: number;
  tall: number;
  since: number;
  until: number;
}
interface Cell {
  since: number;
  until: number;
  homes: Home[];
  yards: Yard[];
}
const cells = new Map<string, Cell>();
const cell = (group: string, since: number, until: number): Cell => {
  const k = `${group}:${since}:${until}`;
  if (!cells.has(k)) cells.set(k, { since, until, homes: [], yards: [] });
  return cells.get(k)!;
};
/** Everything that stands here, for whatever is laid out after it. */
export const homes: Home[] = [];

/** When a plot's ground is part of the town at all. */
const lived = (run: Run, start: number, r: number): [number, number][] => {
  const end = run.until ?? END;
  if (run.zone !== 'town' || run.from > 300) return [[start, end]];
  if (run.cite) return [[start, end]];
  return [[start, Math.round(278 + r * 26)], [Math.round(1062 + r * 130), end]];
};

/** (the gardens are laid out when every house has its place) */
const behind: (() => void)[] = [];
for (const [index, run] of RUNS.entries()) {
  const kind = run.kind ?? 'main';
  const loose = LOOSE[run.zone];
  for (const side of run.sides ?? ([1, -1] as const)) {
    const r = rng(900 + index * 2 + side);
    const len = lengthOf(run.pts);
    let s = loose ? 3 : 0.4;
    while (s < len - 4) {
      const [lo, hi] = BREADTH[run.zone];
      let w = Math.round((lo + r() * (hi - lo)) * 10) / 10;
      const [k0, k1, k2, k3] = [r(), r(), r(), r()];
      const group = `${run.id}-${side > 0 ? 'd' : 'g'}${Math.floor(s / 125)}`;
      const g = rng(hash(group));
      const turn = g();
      if (k0 > (run.full ?? 1)) {
        s += w;
        continue;
      }
      // the plot, as deep as there is room for
      const gap = (run.gap ?? 0.25) + (loose?.front ?? 0);
      let found: { at: ReturnType<typeof beside>; w: number; d: number; open: [number, number][] } | null = null;
      // (in the town a narrow or a shallow house goes where a whole one does not)
      const tries: [number, number][] = loose ? [[w, 9]] : [[w, 10.5], [w, 8.5], [w, 6.8], ...(run.zone === 'town' ? ([[5.4, 6.8], [w, 5.4], [4.5, 6.2], [4.5, 5]] as [number, number][]) : [])];
      for (const [i, [wide1, d]] of tries.entries()) {
        if (i === 3 && found) break;
        w = wide1;
        const at = beside(run.pts, s + w / 2, side, HALF[kind] + gap, w / 2.4);
        const [mx, mz] = [at.x - Math.sin(at.rotY) * (d / 2), at.z - Math.cos(at.rotY) * (d / 2)];
        const b = block(mx, mz, w - 0.06, d, at.rotY);
        const open = spans(b, loose ? 1.2 : 0.02, 1.2).filter(([a, c]) => c - a > 14 && c > run.from);
        if (!open.length) continue;
        const ys = [[-1, 0], [1, 0], [-1, -d], [1, -d]].map(([u, v]) => land(at.x + (u * w * Math.cos(at.rotY)) / 2 + v * Math.sin(at.rotY), at.z - (u * w * Math.sin(at.rotY)) / 2 + v * Math.cos(at.rotY)));
        // (inside the walls the houses on the edge of the terrace have a cellar that comes out behind)
        if (Math.max(...ys) - Math.min(...ys) > (run.zone === 'town' ? 3.4 : 1.9) || Math.abs(ys[0] - ys[1]) > 1.6) continue;
        const wide = (l: [number, number][]) => l.reduce((t, [a, c]) => t + Math.min(c, 2026) - Math.max(a, run.from), 0);
        if (!found || wide(open) > wide(found.open) * 1.6) found = { at, d, open, w };
        if (wide(open) > (2026 - run.from) * 0.7) break;
      }
      if (!found) {
        s += 1;
        continue;
      }
      const { at, d, open } = found;
      w = found.w;
      const start = Math.round(run.from + Math.floor(k1 * 3) * (run.fills / 3) + turn * (run.fills / 8));
      const y0 = land(at.x, at.z);
      const mid = Math.hypot(at.x - 10, at.z + 5);
      const tall = Math.max(0, 1 - mid / 190);
      // what stands on it, one after another
      const turns: { at: number; kind: Manner }[] = [];
      let [last, since] = ['' as Manner | '', -Infinity];
      AGES[run.zone].forEach(([year, manner, chance, spread], i) => {
        const h = rng(hash(group) + i * 7);
        const half = Math.floor(rng(Math.floor(k2 * 1e6) + i)() * 2);
        const turned = Math.round(year + h() * spread * 0.6 + half * spread * 0.4);
        const luck = rng(Math.floor(k3 * 1e6) + i * 13)();
        const wornOut = last && since < turned - (last === 'hut' || last === 'frank' ? 260 : last === 'roman' ? 250 : last === 'romanesque' ? 330 : 620);
        if (turned > start + 12 && last && luck > chance && !wornOut) return;
        if (turned < start) {
          last = manner;
          since = turned;
          turns.length = 0;
        }
        turns.push({ at: Math.max(turned, start), kind: manner });
        last = manner;
        since = turned;
      });
      // shelled between 1914 and 1918, and built up again; burnt in June 1940 near the crossings
      const south = at.z > 130;
      const hit = run.from < 1900 && !loose ? (south ? (at.z < 245 ? 0.42 : 0.14) : Math.abs(at.x) < 200 ? 0.62 : 0.3) : 0;
      const [toBridge, toStation] = [Math.hypot(at.x - PONT.x, at.z - PONT.z), Math.hypot(at.x - STATION.x, at.z - STATION.z + 20)];
      const burnt = Math.min(toBridge, toStation) < 62;
      const extra: { at: number; kind: Manner }[] = [];
      if (rng(Math.floor(k2 * 1e6) + 99)() < hit && start < 1905) extra.push({ at: 1914 + Math.floor(turn * 4.99), kind: 'ruin' }, { at: 1920 + Math.floor(g() * 5) * 2 - (k1 < 0.5 ? 0 : 1), kind: 'deco' });
      if (burnt && rng(Math.floor(k2 * 1e6) + 77)() < 0.55 && start < 1935) extra.push({ at: toStation < toBridge ? 1944 : 1940, kind: 'ruin' }, { at: 1950 + Math.floor(turn * 3) * 2 + (k1 < 0.5 ? 0 : 1), kind: 'rebuilt' });
      for (const e of extra) {
        for (let i = turns.length - 1; i >= 0; i--) if (turns[i].at >= 1908 && turns[i].at < e.at + 30 && turns[i].kind !== 'ruin' && turns[i].kind !== 'deco') turns.splice(i, 1);
        turns.push(e);
      }
      turns.sort((a, b) => a.at - b.at);
      const lives = lived(run, start, turn);
      const b = block(at.x - Math.sin(at.rotY) * (d / 2), at.z - Math.cos(at.rotY) * (d / 2), w - 0.06, d, at.rotY);
      let used = false;
      turns.forEach((t, i) => {
        for (const [a0, c0] of lives) for (const [a1, c1] of open) {
          const from = Math.max(when(Math.max(t.at, a0)), a1);
          const to = Math.min(when(Math.min(turns[i + 1]?.at ?? END, c0)), c1);
          if (to - from < (t.kind === 'ruin' ? 2 : 9)) continue;
          // (nobody builds afresh what the next war year would have hit: a ruin stands only where a house stood)
          if (t.kind === 'ruin' && from > t.at) continue;
          const depth = Math.min(d, PLAN[t.kind][0]);
          const home: Home = { f: frame(at.x, y0, at.z, at.rotY), x: at.x, z: at.z, w: w - 0.04, d: depth, rotY: at.rotY, kind: t.kind, seed: hash(group) + Math.floor(s * 10) + i, trade: run.trade ?? 0, tall, since: from, until: to };
          cell(group, from, to).homes.push(home);
          homes.push(home);
          take(b, from, to, 'house');
          used = true;
        }
      });
      if (used) behind.push(() => garden(group, at, w, d, y0, open, lives, turn, k1));
      s += w + (loose ? loose.side : 0);
    }
  }
}
for (const g of behind) g();
function hash(s: string): number {
  let h = 7;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 1000003;
  return h;
}

/** The strip of ground behind a house, as long as it finds room, and what it is used for in each age. */
function garden(group: string, at: { x: number; z: number; rotY: number }, w: number, d: number, y0: number, open: [number, number][], lives: [number, number][], turn: number, k: number): void {
  const USES: [number, number, Yard['use']][] = [[-250, 1100, 'early'], [1100, 1640, 'kitchen'], [1640, 1862, 'kitchen'], [1862, 1955, 'court'], [1955, 2026, 'lawn']];
  const [s, c] = [Math.sin(at.rotY), Math.cos(at.rotY)];
  for (const [a, e, use] of USES) {
    const from = when(a + turn * 40);
    const to = e === 2026 ? END : when(e + turn * 40);
    const home = homes.filter((h) => h.x === at.x && h.z === at.z && h.since < to && h.until > from);
    if (!home.length) continue;
    const [t0, t1] = [Math.max(from, Math.min(...home.map((h) => h.since))), Math.min(to, Math.max(...home.map((h) => h.until)))];
    if (t1 - t0 < 12 || !open.some(([p, q2]) => p <= t0 && q2 >= t1) || !lives.some(([p, q2]) => p <= t0 && q2 >= t1)) continue;
    for (const long of [17, 12, 8, 5]) {
      const back = d + 0.3 + long / 2;
      const b = block(at.x - s * back, at.z - c * back, w - 0.1, long, at.rotY);
      const far = land(at.x - s * (d + long), at.z - c * (d + long));
      if (Math.abs(far - y0) > 1.4 + long * 0.12 || !spans(b, 0.05, 1.5).some(([p, q2]) => p <= t0 && q2 >= t1)) continue;
      take(b, t0, t1, 'garden');
      const origin = { x: at.x - s * (d + 0.3), z: at.z - c * (d + 0.3) };
      const near = land(origin.x - s, origin.z - c);
      // (the strip lies on the slope of the ground it is on)
      const base = frame(origin.x, near, origin.z, at.rotY);
      const f: Fr = (x, y, z) => base(x, y + ((far - near) * -z) / long, z);
      cell(`${group}-cours`, t0, t1).yards.push({ f, w: w - 0.1, d: long, use, seed: Math.floor(k * 9973) + Math.round(at.x * 3) });
      break;
    }
  }
}

// ------------------------------------------------------------------ drawing it

/** The sides of a house that stand free, at a corner or a gap. */
const CLOSED: Manner[] = ['hut', 'ruin'];
function freeSides(L: Layers, h: Home, look: Look): void {
  if (CLOSED.includes(h.kind)) return;
  for (const s of [-1, 1] as const) {
    const [u, v] = [s * (h.w / 2 + 1.1), -h.d / 2];
    const [c, n] = [Math.cos(h.rotY), Math.sin(h.rotY)];
    if (hits(block(h.x + u * c + v * n, h.z - u * n + v * c, 1.6, h.d * 0.7, h.rotY), h.since, Math.min(h.until, h.since + 30), 0, (t) => t.what === 'garden' || t.what === 'road' || t.what === 'square')) continue;
    flank(L, h.f, s, h.w, h.d, look, h.seed);
  }
}

// ------------------------------------------------------------------ where there is no house

/*
 * A street of the old town has no open side: where no house stands its line is kept by the wall of a yard or a garden,
 * of wattle at first, then of rubble with a cap of tiles, then of brick, with a cart gate here and there.
 */
const AT = [1096, 1206, 1302, 1422, 1542, 1662, 1764, 1850, 1922, 1948, 2026];
const fronts: SiteProp[] = AT.slice(0, -1).map((since, i): SiteProp => {
  const until = AT[i + 1];
  const list: { a: P2; c: P2; gate: boolean }[] = [];
  for (const run of RUNS) {
    if (run.zone !== 'town' || run.from > since + 12 || (run.until ?? END) < until || run.kind === 'path') continue;
    const len = lengthOf(run.pts);
    for (const side of run.sides ?? ([1, -1] as const)) {
      const d = HALF[run.kind ?? 'main'] + 0.25;
      let from = -1;
      for (let s = 1; s <= len; s++) {
        const p = beside(run.pts, Math.min(s, len - 0.01), side, d + 0.3);
        const b = block(p.x, p.z, 1, 0.4, p.rotY);
        const deep = block(p.x - Math.sin(p.rotY) * 5, p.z - Math.cos(p.rotY) * 5, 1, 9, p.rotY);
        // (the big buildings look after their own forecourts)
        const bare = s < len && dry(b) > 1.5 && !hits(b, since, until, 0.12, (t) => t.what === 'garden' || t.what === 'prop') && !hits(deep, since, until, 0, (t) => t.what !== 'plot' && t.what !== 'square' && t.what !== 'road');
        if (bare && from < 0) from = s - 0.5;
        if (!bare && from >= 0) {
          const end = s - 0.5;
          const n = Math.ceil((end - from) / 4);
          for (let k = 0; k < n && end - from > 1.2; k++) {
            const [u, v] = [from + ((end - from) * k) / n, from + ((end - from) * (k + 1)) / n];
            const [a, c] = [beside(run.pts, u, side, d), beside(run.pts, v, side, d)];
            if (Math.abs(land(a.x, a.z) - land(c.x, c.z)) < 2) list.push({ a: [a.x, a.z], c: [c.x, c.z], gate: n > 1 && k % 3 === 1 });
          }
          from = -1;
        }
      }
    }
  }
  return {
    id: `yard-walls-${since}`,
    since,
    ...(until < 2026 ? { until } : {}),
    solid: true,
    build(b, g) {
      const L = new Layers();
      const [wall, cap, h, t] = since < 1206 ? [0x8f7a52, 0x8f7a52, 1.5, 0.07] : since < 1850 ? [0xbdb49d, 0x9a5a42, 2.3, 0.2] : [0xa4604a, 0xc4bba8, 2.2, 0.14];
      for (const { a, c, gate } of list) {
        const l = Math.hypot(c[0] - a[0], c[1] - a[1]);
        const turn = Math.atan2(-(c[1] - a[1]), c[0] - a[0]);
        const [ya, yc] = [g(a[0], a[1]), g(c[0], c[1])];
        const base = frame(a[0], ya, a[1], turn);
        const f: Fr = (x, y, z) => base(x, y + ((yc - ya) * x) / l, z);
        const piece = (x0: number, x1: number) => {
          L.box(wall, f, x0, x1, -0.6, h, -t, t);
          if (since >= 1206) L.box(cap, f, x0, x1, h, h + 0.12, -t - 0.09, t + 0.09);
        };
        if (gate && l > 3.2) {
          const [u, v] = [l / 2 - 1.2, l / 2 + 1.2];
          piece(0, u);
          piece(v, l);
          L.box(since < 1850 ? P.oakDark : P.voletVert, f, u, v, 0.05, h - 0.1, -0.05, 0.05);
          for (const x of [u, v]) L.box(tint(wall, 0.05), f, x - 0.18, x + 0.18, -0.4, h + 0.3, -t - 0.06, t + 0.06);
        } else piece(0, l);
        b.collider(l, 0.5, { at: [(a[0] + c[0]) / 2, 0, (a[1] + c[1]) / 2], rotY: turn });
      }
      L.add(b);
    },
  };
});

const KIND_YEAR: Partial<Record<Manner, number>> = { farm: 0 };
const housesProps: SiteProp[] = [...cells].map(([key, c]): SiteProp => {
  const id = `houses-${key.split(':').slice(0, 2).join('-')}${c.until === END ? '' : `-to-${c.until}`}`;
  return {
    id,
    ...(c.since > -Infinity ? { since: c.since } : {}),
    ...(c.until < END ? { until: c.until } : {}),
    solid: true,
    build(b: Builder) {
      const L = new Layers();
      for (const h of c.homes) {
        const look = house(L, h.f, h.kind, { w: h.w, d: h.d, tight: h.kind === 'worker' && !!hits(block(h.x - Math.sin(h.rotY) * (h.d + 1.5), h.z - Math.cos(h.rotY) * (h.d + 1.5), h.w * 0.9, 2.6, h.rotY), h.since, h.until, 0, (t) => t.what === 'garden' || t.what === 'prop'), trade: h.trade, tall: h.tall, year: Math.max(c.since, KIND_YEAR[h.kind] ?? c.since) }, rng(h.seed));
        freeSides(L, h, look);
        b.collider(h.w, h.d, { at: [h.x - (Math.sin(h.rotY) * h.d) / 2, 0, h.z - (Math.cos(h.rotY) * h.d) / 2], rotY: h.rotY });
      }
      for (const y of c.yards) yard(L, y);
      L.add(b);
    },
  };
});
export const fabricProps: SiteProp[] = [...housesProps, ...fronts];
