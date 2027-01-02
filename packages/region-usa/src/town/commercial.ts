import { P, mix, tint, type SiteProp, type Vec3 } from '@ah/kit';
import { roads } from './roads';
import { Layers, between, carAge, frame, parked, pick, rng, type Fr, type Rng } from './small';
import { freeIn, lotUntil, reserve, type Walls } from './taken';

/*
 * The street wall of downtown. Round the square and along Main and Market Streets the shops stand side by side with party
 * walls and no yards between: at first two-storey shops with a gap here and there, and from the late 1860s to the 1890s
 * brick, iron and stone blocks of two to four storeys that close the row. In the 1950s some fronts go behind metal; after
 * the shopping strip opens whole groups of them come down for parking, which is the gap a visitor sees today; and since
 * 2005 a few lots are built on again.
 *
 * A building is made of two parts: the body, which stays, and the shopfront with its sign and awning, which is new every
 * thirty years or so.
 */

const [S, N, E, W] = [0, Math.PI, Math.PI / 2, -Math.PI / 2];
/** Middle of the street to the fronts. */
const LINE = 6.7;
const FRONT_LINE = 72.5 - LINE;

/** What the buildings on the plots cover, where a neighbour stands against their walls. */
const WALLS: Walls = {
  office: [42, 67.4, -33, -9], mainstreet: [41.6, 63.2, 9.5, 32.5], 'store-2': [-65.7, -41.6, 9.5, 35.8], 'store-3': [74.5, 97.5, 5.7, 27.2],
  'bank-2': [-97.3, -73, 6, 31.4], tavern: [-65.4, -41.8, -34, -9], mansion: [69.8, 98.2, -33, -7], 'mansion-2': [-98, -69.4, -33, -7],
  'office-3': [158, 182, 7, 30], 'opera-house': [176.2, 195.8, -39, -7], 'movie-palace': [117.5, 152.5, 4.6, 40.6], 'city-hall': [117.7, 162.3, -38.2, -11],
  library: [-36, -7, -158.5, -118.5], 'federal-building': [11, 43, -156.4, -119.6], 'turnpike-inn': [-138.3, -113, 6, 29.6],
  'home-1': [7.6, 26, -55.4, -38.6], 'home-3': [-25, -7.6, -103, -88.4], 'home-6': [-163.4, -149.6, -25, -7], 'corner-saloon': [6, 29.4, 135.5, 157.6],
  works: [24, 54.4, 80, 107], 'railroad-hotel': [-29.6, -6, 169.2, 193.4],
};

interface Row {
  id: string;
  /** The way the fronts look. */
  rot: number;
  /** Where the fronts stand, and from where to where they run along the street. */
  line: number;
  lo: number;
  hi: number;
  /** No deeper than this (22 if not given), yard and alley included in `lot`. */
  deep?: number;
  lot?: number;
  years?: [number, number];
}
const ROWS: Row[] = [
  // the corners of the square first, so that the blocks on them look at the square
  { id: 'square-se', rot: N, line: 40.7, lo: LINE, hi: 41.6, deep: 12, lot: 15, years: [1867, 1884] },
  { id: 'square-sw', rot: N, line: 40.7, lo: -41.6, hi: -LINE, deep: 12, lot: 15, years: [1866, 1886] },
  { id: 'square-ne', rot: S, line: -40.7, lo: 26, hi: 41.8, deep: 14, lot: 18, years: [1868, 1880] },
  { id: 'main-ne', rot: W, line: LINE, lo: -214, hi: -36, years: [1868, 1894] },
  { id: 'main-nw', rot: E, line: -LINE, lo: -214, hi: -36, years: [1868, 1894] },
  { id: 'main-se', rot: W, line: LINE, lo: 52, hi: 92, deep: 12, lot: 12, years: [1866, 1888] },
  { id: 'main-sw', rot: E, line: -LINE, lo: 52, hi: 92, deep: 12, lot: 12, years: [1866, 1888] },
  { id: 'market-ne', rot: S, line: -LINE, lo: 36, hi: 214, years: [1868, 1892] },
  { id: 'market-se', rot: N, line: LINE, lo: 36, hi: 214, years: [1868, 1892] },
  { id: 'market-nw', rot: S, line: -LINE, lo: -214, hi: -36, years: [1869, 1893] },
  { id: 'market-sw', rot: N, line: LINE, lo: -214, hi: -36, years: [1869, 1893] },
  { id: 'front-se', rot: S, line: FRONT_LINE, lo: LINE, hi: 70, deep: 10, lot: 10, years: [1868, 1886] },
  { id: 'front-sw', rot: S, line: FRONT_LINE, lo: -60, hi: -LINE, deep: 10, lot: 10, years: [1868, 1886] },
  { id: 'south-main-e', rot: W, line: LINE, lo: 128, hi: 193, deep: 18, years: [1872, 1898] },
  { id: 'south-main-w', rot: E, line: -LINE, lo: 128, hi: 193, deep: 18, years: [1872, 1898] },
];

/** What the authority cleared whole for its civic center, west of here on Market Street. */
const RENEWED = { x: -137, year: 1965 };
/** Lots cleared for parking, each a few shops wide: [row, from, to, year, year something new goes up]. */
const CLEARED: [string, number, number, number, number?][] = [
  ['square-sw', -36, -22, 1960, 2012], ['square-se', 19, 35, 1973], ['market-se', 63, 75, 1968], ['market-ne', 159, 177, 1962, 2016], ['main-se', 77, 93, 1971],
  ['front-sw', -61, -39, 1966], ['south-main-e', 175, 194, 1974], ['main-ne', -97, -82, 1964],
];

type Kind = 'italianate' | 'iron' | 'painted' | 'stone' | 'plain' | 'mansard' | 'buff';
interface Unit {
  row: Row;
  /** Middle of the front, and how the building lies. */
  x: number;
  z: number;
  s: number;
  rot: number;
  w: number;
  d: number;
  lot: number;
  from: number;
  /** When it goes, and when its ground is taken for something else. */
  to: number;
  end: number;
  seed: number;
  kind: Kind | 'early';
  floors: number;
  /** What stands against its left and its right wall: a neighbour, a street corner, or nothing. */
  sides: [Side, Side];
  slip?: number;
}
type Side = 'wall' | 'street' | 'open';
const units: Unit[] = [];
/** Groups of lots cleared for parking: the years, and the units that stood there. */
const cleared: { us: Unit[]; from: number; to: number }[] = [];

const along = (row: Row, s: number): [number, number] => (row.rot === S || row.rot === N ? [s, row.line] : [row.line, s]);
/** Which way a unit's own right hand lies along the street. */
const right = (row: Row) => (row.rot === S || row.rot === W ? 1 : -1);
const middle = (row: Row, s: number, d: number, in0 = 0): [number, number] => {
  const [x, z] = along(row, s);
  return [x - Math.sin(row.rot) * (in0 + d / 2), z - Math.cos(row.rot) * (in0 + d / 2)];
};
const free = (row: Row, s: number, w: number, d: number, from: number) => lotUntil(...middle(row, s, d), w, d, row.rot, from, WALLS);
/** Whether a street passes a point close by. */
const nearStreet = (x: number, z: number) =>
  roads.some((q) => q.until === undefined && q.pts.slice(1).some(([bx, bz], i) => {
    const [ax, az] = q.pts[i];
    const [dx, dz] = [bx - ax, bz - az];
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
    return Math.hypot(ax + dx * t - x, az + dz * t - z) < 6.5;
  })) || (Math.abs(x) < 38 && Math.abs(z) < 38);

const KINDS: Kind[] = ['italianate', 'painted', 'iron', 'italianate', 'plain', 'stone', 'italianate', 'mansard', 'painted', 'buff'];

for (const [n, row] of ROWS.entries()) {
  const r = rng(n * 31 + 5);
  const years = row.years ?? [1868, 1894];
  // the stretches of the street that are free, each with the year something else takes it
  const runs: [lo: number, hi: number, to: number][] = [];
  const step = 0.5;
  for (let s = row.lo + step / 2; s < row.hi; s += step) {
    const to = free(row, s, step + 0.6, 9, 1892);
    const last = runs[runs.length - 1];
    if (to === null || to < 1907) continue;
    if (last && Math.abs(last[1] - (s - step / 2)) < 0.01 && last[2] === to) last[1] = s + step / 2;
    else runs.push([s - step / 2, s + step / 2, to]);
  }
  for (const [lo, hi, to] of runs) {
    const len = hi - lo;
    if (len < 4.2) continue;
    const k = Math.max(1, Math.round(len / 7.1));
    const parts = Array.from({ length: k }, () => between(r, 0.78, 1.25));
    const sum = parts.reduce((a, c) => a + c, 0);
    let s = lo;
    for (const p of parts) {
      // (the party walls stand on half metres)
      const e = p === parts[k - 1] ? hi : Math.round((s + (p / sum) * len) * 2) / 2;
      const w = e - s;
      const c = s + w / 2;
      s = e;
      let from = Math.round(between(r, years[0], years[1]) / 3) * 3 + (n % 3);
      let end: number | null = null;
      for (; from < 1897 && end === null; from++) end = free(row, c, w - 0.1, 9, from);
      if (end === null) continue;
      from--;
      if (c < RENEWED.x && row.id.startsWith('market')) end = Math.min(end, RENEWED.year);
      const fits = (d: number) => {
        const e = free(row, c, w - 0.1, d, from);
        return e !== null && e >= (end as number);
      };
      const d = [22, 19, 16, 14, 12, 10].filter((q) => q <= (row.deep ?? 22)).find((q, i, a) => fits(q) && (i > 0 || a.length < 3 || r() < 0.6)) ?? 9;
      const lot = [row.lot ?? 33, d + 7, d + 4, d].find((q) => q >= d && fits(q)) ?? d;
      const kind = KINDS[(units.length * 7 + n) % KINDS.length];
      const [x, z] = along(row, c);
      const floors = kind === 'plain' ? 2 : kind === 'mansard' ? 3 : pick(r, kind === 'iron' ? [3, 4, 3] : [2, 3, 3, 3]);
      const u: Unit = { row, x, z, s: c, rot: row.rot, w, d, lot, from, to: Math.min(end, to), end, seed: units.length, kind, floors, sides: ['wall', 'wall'] };
      if (r() < 0.34) u.slip = pick(r, [0x86b3ae, 0xc9cdc8, 0xb8a98c, 0x9aa6ad, 0xd8d2bf]);
      units.push(u);
      reserve(...middle(row, c, lot), w - 0.1, lot, row.rot, from, u.end);
    }
  }
}
for (const [id, lo, hi, from, back] of CLEARED) {
  const us = units.filter((u) => u.row.id === id && u.s - u.w / 2 > lo && u.s + u.w / 2 < hi && u.to > from);
  if (!us.length) throw new Error(`nothing to clear at ${id} ${lo}`);
  for (const u of us) u.to = from;
  cleared.push({ us, from, to: back ?? Infinity });
}
// what was there before: shops of one or two storeys with a gap here and there, from the 1790s to the brick blocks
const early: Unit[] = [];
for (const [n, row] of ROWS.entries()) {
  if (row.id.startsWith('south-main')) continue;
  const r = rng(n * 37 + 9);
  for (let s = row.lo + 3; s < row.hi - 3; ) {
    const w = between(r, 6.2, 9.5);
    const from = Math.round(between(r, Math.abs(row.line) > 30 || Math.abs(s) < 110 ? 1792 : 1824, 1852));
    const to = s + w > row.hi ? null : free(row, s + w / 2, w, 11, from);
    if (to === null || to < from + 15 || to > 1900) {
      s += 1;
      continue;
    }
    const [x, z] = along(row, s + w / 2);
    early.push({ row, x, z, s: s + w / 2, rot: row.rot, w, d: 9, lot: 11, from, to, end: to, seed: 500 + early.length, kind: 'early', floors: 2, sides: ['open', 'open'] });
    reserve(...middle(row, s + w / 2, 11), w - 0.2, 11, row.rot, from, to);
    s += w + (r() < 0.45 ? 0.05 : between(r, 1, 4));
  }
}
for (const u of units) {
  for (const k of [0, 1]) {
    const dir = (k ? 1 : -1) * right(u.row);
    const mate = units.find((q) => q !== u && q.row === u.row && Math.abs(q.s + dir * -1 * (q.w / 2) - (u.s + (dir * u.w) / 2)) < 0.15);
    const [x, z] = middle(u.row, u.s + dir * (u.w / 2 + 3.5), 4);
    u.sides[k] = mate ? 'wall' : nearStreet(x, z) ? 'street' : 'open';
  }
}

// ------------------------------------------------------------------ the bodies

const GLASS = P.windowDark;
const LIT = P.windowLit;
const SLATE = 0x565a60;
const TAR = 0x57544f;
const RED = [0x9a5646, 0xb98562, 0x8a4a3c, 0xa96a4e, 0x76473c, 0xb0735a, 0x94705c];
const WASH = [0xe2d9c3, 0xc9b27c, 0x9fb0a8, 0xb9bfc4, 0xd7b9a0, 0xa9b795];
const STONE = [0xc9bfa6, 0xb3a894, 0x8f6e5c];
const WOOD = [0xe8e0cc, 0x6f5a44, 0x5d6f62, 0x8f3f34, 0xcfc4a4, 0x45525c];

const GROUND = 4.1;
const storey = (q: Unit) => 3.3 + ((q.seed * 37) % 7) * 0.09;
const height = (q: Unit) => (q.kind === 'early' ? 5.9 : GROUND + (q.floors - 1) * storey(q) + (q.kind === 'plain' ? 0.5 : 0.9));

/** A pane with a round head, and if `hood` is given a band of stone over it. */
function arched(L: Layers, f: Fr, x: number, half: number, y0: number, y1: number, rise: number, glass: number, hood?: number): void {
  const T = L.of(glass);
  T.quad(f(x - half, y0, 0.04), f(x + half, y0, 0.04), f(x + half, y1, 0.04), f(x - half, y1, 0.04));
  const p = (k: number, m: number, z: number): Vec3 => f(x - Math.cos((k / 4) * Math.PI) * half * m, y1 + Math.sin((k / 4) * Math.PI) * rise * m, z);
  for (let k = 1; k < 3; k++) T.tri(p(0, 1, 0.04), p(k + 1, 1, 0.04), p(k, 1, 0.04));
  T.tri(p(0, 1, 0.04), p(4, 1, 0.04), p(3, 1, 0.04));
  if (hood === undefined) return;
  const H = L.of(hood);
  for (let k = 0; k < 4; k++) H.quad(p(k + 1, 1.05, 0.1), p(k, 1.05, 0.1), p(k, 1.36, 0.1), p(k + 1, 1.36, 0.1));
}

function body(L: Layers, f: Fr, q: Unit): void {
  const r = rng(q.seed * 5.3 + 2);
  const [a, c] = [-q.w / 2, q.w / 2];
  const h = height(q);
  const sh = storey(q);
  const iron = q.kind === 'iron';
  const wall = q.kind === 'painted' ? pick(r, WASH) : q.kind === 'stone' ? pick(r, STONE) : q.kind === 'buff' ? 0xcdb68c : pick(r, RED);
  const side = iron || q.kind === 'stone' || q.kind === 'buff' ? pick(r, RED) : wall;
  const trim = iron ? pick(r, [0xe6ddc8, 0xb9bdb6, 0xc9b894]) : pick(r, [0xded3bb, 0xd0c6b0, 0xf0ebdd, 0x8d7460]);
  L.box(side, f, a, c, -1, h, -q.d, 0, false);
  L.of(TAR).quad(f(a, h, 0), f(c, h, 0), f(c, h - 0.02, -q.d), f(a, h - 0.02, -q.d));
  if (side !== wall || iron) L.face(iron ? trim : wall, f, 0, 0.02, a, c, 0, h);
  const ch = r() < 0.5 ? a + 0.05 : c - 0.75;
  L.box(tint(side, -0.05), f, ch, ch + 0.7, h - 0.1, h + between(r, 1.1, 1.8), -q.d * 0.62, -q.d * 0.62 + 1.1);

  // ---- the front above the shop
  const bays = Math.max(2, Math.min(5, Math.round(q.w / (iron ? 1.55 : 1.95))));
  const pitch = (q.w - (iron ? 0.5 : 0.9)) / bays;
  for (let i = 1; i < q.floors; i++) {
    const y = GROUND + (i - 1) * sh + 0.75;
    const top = Math.min(2.1 - (i - 1) * 0.15, sh - 1.1);
    if (iron) {
      // nearly all glass between iron columns, with an iron cornice at every floor
      L.box(tint(trim, -0.05), f, a, c, y - 0.75, y - 0.45, 0, 0.16);
      for (let k = 0; k <= bays; k++) L.face(tint(trim, 0.05), f, 0, 0.12, a + 0.14 + k * pitch, a + 0.36 + k * pitch, y - 0.45, y + sh - 0.75);
    }
    if (q.kind === 'stone' && i === 1 && q.floors > 2) {
      // one wide round arch over each half of the front
      for (const m of [-1, 1]) {
        arched(L, f, (m * q.w) / 4, q.w / 4 - 0.55, y, y + 1.1, q.w / 4 - 0.65 > 1.3 ? 1.1 : q.w / 4 - 0.65, GLASS, tint(wall, -0.12));
        L.face(tint(wall, 0.05), f, 0, 0.07, (m * q.w) / 4 - 0.09, (m * q.w) / 4 + 0.09, y, y + 2);
      }
      continue;
    }
    for (let k = 0; k < bays; k++) {
      const x = a + (iron ? 0.25 : 0.45) + (k + 0.5) * pitch;
      const half = iron ? pitch / 2 - 0.16 : Math.min(0.56, pitch * 0.33);
      const glass = r() < 0.22 ? LIT : GLASS;
      if (q.kind === 'italianate' || iron) arched(L, f, x, half, y, y + top - (iron ? 0.1 : 0.3), iron ? half * 0.5 : half * 0.75, glass, iron ? undefined : trim);
      else {
        L.face(glass, f, 0, 0.04, x - half, x + half, y, y + top);
        if (q.kind !== 'stone') L.face(trim, f, 0, 0.09, x - half - 0.15, x + half + 0.15, y + top, y + top + 0.3);
      }
      if (!iron) L.face(trim, f, 0, 0.09, x - half - 0.1, x + half + 0.1, y - 0.16, y);
    }
    if (q.kind === 'stone' || q.kind === 'buff') L.face(tint(wall, -0.1), f, 0, 0.05, a, c, y - 0.42, y - 0.22);
  }

  // ---- how the wall ends against the sky
  const wood = iron ? trim : pick(r, WOOD);
  const brackets = (y: number, n: number) => {
    for (let k = 0; k <= n; k++) {
      const x = a + 0.12 + (k * (q.w - 0.44)) / n;
      L.box(tint(wood, -0.1), f, x, x + 0.2, y - 0.85, y, 0, 0.36, false);
    }
  };
  if (q.kind === 'italianate' || iron) {
    L.box(wood, f, a, c, h - 0.1, h + 0.28, -0.1, 0.5);
    L.face(tint(wood, 0.06), f, 0, 0.06, a, c, h - 0.72, h - 0.1);
    brackets(h - 0.1, bays);
    if (q.seed % 3 === 0) {
      // the builder's name and the date, in a little gable
      L.box(wood, f, -1.3, 1.3, h + 0.28, h + 0.95, 0, 0.3);
      L.of(wood).tri(f(-1.5, h + 0.95, 0.3), f(1.5, h + 0.95, 0.3), f(0, h + 1.6, 0.3));
      L.of(wood).tri(f(1.5, h + 0.95, 0), f(-1.5, h + 0.95, 0), f(0, h + 1.6, 0));
    }
  } else if (q.kind === 'painted') {
    // courses of brick stepping out
    for (let k = 0; k < 3; k++) L.box(tint(wall, -0.03 * k), f, a, c, h - 0.55 + k * 0.22, h - 0.33 + k * 0.22, -0.1, 0.1 + k * 0.09, k === 2);
  } else if (q.kind === 'plain') {
    L.box(wall, f, -q.w * 0.3, q.w * 0.3, h, h + 0.7, -0.3, 0);
    L.box(trim, f, -q.w * 0.31, q.w * 0.31, h + 0.7, h + 0.82, -0.34, 0.06);
    L.face(trim, f, 0, 0.05, a, c, h - 0.28, h - 0.1);
    L.face(tint(wall, -0.1), f, 0, 0.04, a + 0.6, c - 0.6, h - 1, h - 0.5);
  } else if (q.kind === 'stone') {
    // a gable of rough stone with a small window in it
    L.box(tint(wall, -0.07), f, a, c, h - 0.3, h + 0.15, -0.1, 0.18);
    const G = L.of(wall);
    G.tri(f(-q.w * 0.3, h + 0.15, 0.06), f(q.w * 0.3, h + 0.15, 0.06), f(0, h + 2.3, 0.06));
    G.tri(f(q.w * 0.3, h + 0.15, -0.3), f(-q.w * 0.3, h + 0.15, -0.3), f(0, h + 2.3, -0.3));
    for (const m of [-1, 1]) {
      const [p, t] = [f(m * q.w * 0.3, h + 0.15, m * 0.18 - 0.12), f(0, h + 2.3, m * 0.18 - 0.12)];
      const [p2, t2] = [f(m * q.w * 0.3, h + 0.15, -m * 0.18 - 0.12), f(0, h + 2.3, -m * 0.18 - 0.12)];
      L.of(tint(wall, -0.07)).quad(p, p2, t2, t);
    }
    arched(L, f, 0, 0.35, h + 0.5, h + 1, 0.35, GLASS);
  } else if (q.kind === 'buff') {
    L.box(0xe9e2cf, f, a, c, h - 0.2, h + 0.15, -0.1, 0.55);
    L.box(0xded5bf, f, a, c, h - 0.62, h - 0.2, 0, 0.16);
    L.box(wall, f, a, c, h + 0.15, h + 0.75, -0.25, 0.05);
    for (let k = 0; k < bays * 2; k++) L.face(0xf3eddc, f, 0, 0.2, a + 0.15 + (k * (q.w - 0.3)) / (bays * 2), a + 0.15 + ((k + 0.5) * (q.w - 0.3)) / (bays * 2), h - 0.42, h - 0.22);
  } else {
    // a mansard roof of slate with dormers
    L.box(wood, f, a, c, h - 0.1, h + 0.22, -0.1, 0.45);
    brackets(h - 0.1, bays);
    const M = L.of(SLATE);
    const y = h + 2.5;
    M.quad(f(a, h + 0.2, 0.15), f(c, h + 0.2, 0.15), f(c, y, -1), f(a, y, -1));
    L.of(TAR).quad(f(a, y, -1), f(c, y, -1), f(c, y, -q.d), f(a, y, -q.d));
    L.of(side).quad(f(c, h, 0.15), f(c, h, -q.d), f(c, y, -q.d), f(c, y, -1));
    L.of(side).quad(f(a, h, -q.d), f(a, h, 0.15), f(a, y, -1), f(a, y, -q.d));
    L.of(side).quad(f(c, h, -q.d), f(a, h, -q.d), f(a, y, -q.d), f(c, y, -q.d));
    for (let k = 0; k < Math.min(3, bays); k++) {
      const x = a + ((k + 0.5) * q.w) / Math.min(3, bays);
      L.box(trim, f, x - 0.62, x + 0.62, h + 0.45, h + 1.9, -1, 0.05);
      L.face(GLASS, f, 0, 0.09, x - 0.4, x + 0.4, h + 0.6, h + 1.7);
    }
  }

  // ---- the ends of the row
  q.sides.forEach((s, k) => {
    const sd = k ? 1 : 3;
    if (s === 'street') {
      for (let i = 1; i < q.floors; i++) for (let j = 0; j < 4; j++) {
        const u = (k ? 1 : -1) * (1.8 + (j * (q.d - 3.6)) / 3);
        const y = GROUND + (i - 1) * sh + 0.75;
        L.face(r() < 0.2 ? LIT : GLASS, f, sd, c + 0.04, u - 0.5, u + 0.5, y, y + 1.9);
        L.face(trim, f, sd, c + 0.07, u - 0.62, u + 0.62, y + 1.9, y + 2.15);
      }
      // the shop window turns the corner, and a side door leads to the stairs
      const m = k ? 1 : -1;
      const pane = (from: number, to: number, y0: number, y1: number, color: number) => L.face(color, f, sd, c + 0.05, Math.min(m * from, m * to), Math.max(m * from, m * to), y0, y1);
      pane(0.5, 3.4, 0.7, 3, GLASS);
      pane(q.d * 0.6, q.d * 0.6 + 1.1, 0.05, 2.5, pick(r, WOOD));
      pane(q.d * 0.78, q.d * 0.78 + 1.2, 1.3, 2.9, GLASS);
    } else if (q.floors > 2 || s === 'open') {
      // a painted sign on the party wall, which comes to light when the neighbour is pulled down
      const m = (k ? 1 : -1) * q.d * 0.45;
      const old = pick(r, [0xb9a27e, 0x8f8a78, 0xa98f7c]);
      L.face(mix(side, old, 0.55), f, sd, c + 0.02, m - 3, m + 3, h - 4.2, h - 1);
      L.face(mix(side, 0xe9dfc8, 0.6), f, sd, c + 0.03, m - 2.5, m + 2.5, h - 2.3, h - 1.5);
      L.face(mix(side, 0xe9dfc8, 0.45), f, sd, c + 0.03, m - 1.9, m + 1.9, h - 3.5, h - 2.9);
    }
  });
}

/** The back: windows, the yard with a shed, the iron stairs, and the alley. */
function rear(L: Layers, f: Fr, lie: (x: number, z: number) => number, at: (x: number, z: number) => [number, number], q: Unit): void {
  const r = rng(q.seed * 7.1 + 4);
  const sh = storey(q);
  const c = q.w / 2;
  const n = Math.max(2, Math.round(q.w / 2.8));
  for (let i = 0; i < q.floors; i++) for (let k = 0; k < n; k++) {
    const u = -c + ((k + 0.5) * q.w) / n;
    const y = i ? GROUND + (i - 1) * sh + 0.8 : 1.1;
    L.face(r() < 0.25 ? LIT : GLASS, f, 2, q.d + 0.03, u - 0.45, u + 0.45, y, y + 1.55);
  }
  if (q.floors > 2 && q.lot > q.d + 2.4) {
    // a fire escape: a landing at each floor and a flight between
    const I = 0x3c3b39;
    const z = -q.d - 1.1;
    for (let i = 1; i < q.floors; i++) {
      const y = GROUND + (i - 1) * sh + 0.55;
      L.box(I, f, -c + 0.4, -c + 3.6, y, y + 0.07, z, -q.d);
      L.wire(I, f(-c + 0.4, y + 1, z), f(-c + 3.6, y + 1, z), 0.03);
      L.wire(I, f(-c + 0.4, y + 0.55, z), f(-c + 3.6, y + 0.55, z), 0.025);
      for (const x of [0.4, 3.6]) L.stem(I, f(-c + x, y, z), f(-c + x, y + 1, z), 0.035, 0.035, 3);
      const y0 = i > 1 ? y - sh : 2.4;
      for (const o of [-0.9, -0.35]) L.wire(I, f(-c + 3.3, y0 + 0.07, -q.d + o + 0.1), f(-c + 0.9, y, -q.d + o + 0.1), 0.05);
    }
  }
  const pave = (color: number, x0: number, x1: number, z0: number, z1: number, up: number) => {
    const p = (x: number, z: number): Vec3 => {
      const [X, Z] = at(x, z);
      return [X, lie(X, Z) + up, Z];
    };
    L.of(color).quad(p(x0, z1), p(x1, z1), p(x1, z0), p(x0, z0));
  };
  // the sidewalk runs up to the fronts
  const kerb = Math.abs(q.row.line) > 40 && Math.abs(q.row.line) < 41 ? 4.67 : 2.1;
  pave(0xbfbab0, -c, c, 0, kerb, 0.05);
  q.sides.forEach((s, k) => s === 'street' && pave(0xbfbab0, k ? c : -c - 2.1, k ? c + 2.1 : -c, -q.lot, kerb, 0.05));
  const room = q.lot - q.d;
  if (room < 2.5) return;
  const alley = room > 6 ? 3.6 : 0;
  pave(mix(P.gravel, P.cobble, 0.5), -c, c, -q.lot + alley, -q.d, 0.05);
  if (!alley) return;
  pave(0x7f7a72, -c, c, -q.lot, -q.lot + alley, 0.06);
  const deep = Math.min(4.2, room - alley - 1.6);
  if (r() < 0.75 && deep > 2) {
    // a wash house or a stable on the alley, later a store for boxes
    const w = between(r, 2.6, Math.min(4.6, q.w - 2));
    const m = r() < 0.5 ? c - 0.1 - w : c - q.w * 0.5 - w / 2;
    const z0 = -q.lot + alley + 0.15;
    const [X, Z] = at(m + w / 2, z0 + deep / 2);
    const g = (x: number, y: number, z: number): Vec3 => {
      const [a, , b] = f(x, 0, z);
      return [a, lie(X, Z) + y, b];
    };
    const wall = pick(r, [0x8c5848, 0x9a8c74, 0x7f7668, 0xa9a292]);
    const h = between(r, 2.5, 4.4);
    L.box(wall, g, m, m + w, -0.5, h, z0, z0 + deep, false);
    L.of(pick(r, [0x6c6761, 0x7c5b4c])).quad(g(m - 0.15, h, z0 - 0.15), g(m - 0.15, h + 0.8, z0 + deep + 0.1), g(m + w + 0.15, h + 0.8, z0 + deep + 0.1), g(m + w + 0.15, h, z0 - 0.15));
    L.of(wall).tri(g(m, h, z0), g(m, h, z0 + deep), g(m, h + 0.75, z0 + deep));
    L.of(wall).tri(g(m + w, h, z0 + deep), g(m + w, h, z0), g(m + w, h + 0.75, z0 + deep));
    L.face(0x57483b, g, 2, -z0 + 0.03, -m - w / 2 - 0.9, -m - w / 2 + 0.9, 0, 2.2);
  }
}

/** A shop of the years before the brick blocks: two storeys, the eaves to the street, small panes. */
function small(L: Layers, f: Fr, q: Unit): void {
  const r = rng(q.seed * 3.1);
  const c = q.w / 2;
  const wall = pick(r, [0x9a5646, 0xa3604c, 0xe9e2d0, 0xc9b88c, 0xa9b3ae, 0xb0735a, 0xd9cdb0]);
  const h = between(r, 5.2, 6.2);
  const white = 0xf0ebdd;
  L.box(wall, f, -c, c, -1, h, -q.d, 0, false);
  L.gable(pick(r, [0x6f6a62, 0x5d5a58, 0x7a6f60]), wall, f, -c, c, -q.d, 0, h, between(r, 2.2, 3), false, 0.12);
  L.box(0x8d4f42, f, c - 0.9, c - 0.1, h + 1, h + 3.9, -q.d / 2 - 0.5, -q.d / 2 + 0.5);
  L.box(white, f, -c, c, h - 0.3, h - 0.05, 0, 0.18);
  const n = q.w > 7.6 ? 4 : 3;
  for (let k = 0; k < n; k++) {
    const x = -c + ((k + 0.5) * q.w) / n;
    L.face(r() < 0.3 ? LIT : GLASS, f, 0, 0.04, x - 0.45, x + 0.45, 3.7, 5);
    L.face(white, f, 0, 0.05, x - 0.03, x + 0.03, 3.7, 5);
    L.face(white, f, 0, 0.05, x - 0.45, x + 0.45, 4.3, 4.37);
  }
  // one bow of panes to each side of the shop door
  for (const m of [-1, 1]) {
    const x = m * (c - 1.45);
    L.box(white, f, x - 1, x + 1, 0.75, 2.5, 0, 0.28);
    L.face(GLASS, f, 0, 0.3, x - 0.88, x + 0.88, 0.9, 2.38);
    for (const u of [-0.3, 0.3]) L.face(white, f, 0, 0.31, x + u - 0.03, x + u + 0.03, 0.9, 2.38);
    L.face(white, f, 0, 0.31, x - 0.88, x + 0.88, 1.6, 1.66);
  }
  L.face(pick(r, [P.doorGreen, P.doorBlack, P.doorRed]), f, 0, 0.05, -0.5, 0.5, 0.1, 2.3);
  L.box(pick(r, [0x3a4a40, 0x5b3a30, 0x30363c]), f, -c + 0.3, c - 0.3, 2.68, 3.12, 0, 0.1);
  for (let k = 0; k < 2; k++) L.face(r() < 0.5 ? LIT : GLASS, f, 2, q.d + 0.03, -c / 2 + k * c - 0.45, -c / 2 + k * c + 0.45, 3.7, 5);
}

// ------------------------------------------------------------------ the shopfronts

const SIGN = [0x2f4f45, 0x7c3a30, 0x27384c, 0x3a3a38, 0x8a6a2c, 0x5b2f3c];
const BRIGHT = [0xc9382e, 0x2f6fae, 0xe0b23c, 0x2f8a5c, 0xe9e6dc, 0xd96b2c];
/** A canvas awning let down over the sidewalk. */
function awning(L: Layers, f: Fr, x0: number, x1: number, colors: [number, number], stripes: number, drop = 0.9): void {
  for (let k = 0; k < stripes; k++) {
    const [u, v] = [x0 + ((x1 - x0) * k) / stripes, x0 + ((x1 - x0) * (k + 1)) / stripes];
    const T = L.of(colors[k % 2]);
    T.quad(f(u, 3.45 - drop, 1.15), f(v, 3.45 - drop, 1.15), f(v, 3.45, 0.14), f(u, 3.45, 0.14));
    T.quad(f(v, 3.43 - drop, 1.15), f(u, 3.43 - drop, 1.15), f(u, 3.43, 0.14), f(v, 3.43, 0.14));
    T.quad(f(u, 3.22 - drop, 1.15), f(v, 3.22 - drop, 1.15), f(v, 3.45 - drop, 1.15), f(u, 3.45 - drop, 1.15));
  }
}
/** The shopfront of an age: 0 cast iron and canvas, 1 the 1930s, 2 the 1950s to 1980s, 3 since. */
function shop(L: Layers, f: Fr, q: Unit, age: number): void {
  const r = rng(q.seed * 11.7 + age * 3 + 1);
  const [a, c] = [-q.w / 2, q.w / 2];
  const h = height(q);
  const door = q.w < 6 ? (q.seed % 2 ? c - 1.2 : a + 1.2) : 0;
  const frameColor = age === 2 ? 0xb9bec0 : age === 1 && q.seed % 3 === 0 ? 0x23302c : pick(r, WOOD);
  const top = age === 2 ? 2.9 : 3.25;
  const glass = q.seed % 11 === 3 && age === 3 ? 0xa9a08c : r() < 0.35 ? LIT : GLASS;
  // panels under the glass, the glass, and the door set back in the middle
  L.face(frameColor, f, 0, 0.05, a, c, 0, GROUND - 0.1);
  for (const [u, v] of door ? (door > 0 ? [[a + 0.35, door - 0.75]] : [[door + 0.75, c - 0.35]]) : [[a + 0.35, -0.8], [0.8, c - 0.35]]) {
    L.face(glass, f, 0, 0.09, u, v, age === 2 ? 0.35 : 0.65, top);
    if (age !== 2) L.face(tint(frameColor, 0.12), f, 0, 0.1, u, v, top - 0.62, top - 0.52);
    L.face(tint(frameColor, -0.1), f, 0, 0.08, u, v, 0.12, 0.5);
  }
  L.face(tint(frameColor, -0.14), f, 0, 0.07, door - 0.75, door + 0.75, 0, top);
  L.face(GLASS, f, 0, 0.1, door - 0.42, door + 0.42, 0.75, 2.2);
  L.face(GLASS, f, 0, 0.1, door - 0.6, door + 0.6, 2.45, top - 0.05);
  if (age !== 2) for (const x of [a + 0.16, c - 0.16]) L.box(frameColor, f, x - 0.14, x + 0.14, 0, 3.4, 0.05, 0.2, false);
  // the sign
  if (age < 2 || age === 3) {
    const s = pick(r, SIGN);
    L.box(s, f, a + 0.05, c - 0.05, 3.42, 4.02, 0.02, 0.26);
    L.face(age === 3 ? 0xe9e2cf : 0xdcc27a, f, 0, 0.29, -q.w * 0.3, q.w * 0.3, 3.58, 3.86);
    if (age !== 1 ? r() < (age ? 0.45 : 0.7) : r() < 0.5) {
      const cream = 0xe9e0c8;
      const main = pick(r, age === 3 ? [0x2f4f45, 0x7a2f2c, 0x27384c, 0x3a3a38, 0xb0703a] : [0x3d6650, 0x9a4a38, 0x4a6580, cream]);
      awning(L, f, a + 0.3, c - 0.3, [main, age === 3 ? main : cream], age === 3 ? 1 : Math.round(q.w / 1.1) | 1, age === 3 ? 0.75 : 1);
    }
  } else {
    // a lit plastic box, or letters on enamelled metal, over a flat canopy
    const s = pick(r, BRIGHT);
    L.box(s, f, a + 0.1, c - 0.1, 3.1, 4.25, 0.02, 0.3);
    L.face(s === 0xe9e6dc ? 0xb33a30 : 0xf3f1ea, f, 0, 0.33, -q.w * 0.28, q.w * 0.28, 3.4, 3.95);
    if (r() < 0.4) L.box(0xc3c7c8, f, a + 0.1, c - 0.1, 2.92, 3.06, 0.02, 1.1);
  }
  if (age === 1 && r() < 0.45) {
    // a neon sign standing out from the wall
    const s = pick(r, BRIGHT);
    L.box(s, f, c - 1.1, c - 0.9, 4.5, Math.min(h - 1.2, 7.6), 0.15, 1);
    L.box(0xf2e9d2, f, c - 1.14, c - 0.86, 4.9, Math.min(h - 1.6, 7.1), 0.4, 0.75, false);
  }
  if (age === 3 && r() < 0.4) L.box(pick(r, SIGN), f, c - 0.9, c - 0.84, 4.3, 5.1, 0.25, 1);
  if (age === 2 && q.slip !== undefined) {
    // ribbed metal over the whole front above the shop, cornice and all
    const y = h + (q.kind === 'mansard' ? 2.7 : q.kind === 'buff' || q.kind === 'plain' ? 0.95 : q.kind === 'stone' ? 2.4 : 0.45);
    L.box(q.slip, f, a, c, 4.3, y, -0.4, 0.62);
    const n = Math.round(q.w / 0.75);
    for (let k = 0; k < n; k++) L.face(tint(q.slip, -0.09), f, 0, 0.64, a + ((k + 0.35) * q.w) / n, a + ((k + 0.55) * q.w) / n, 4.4, y - 0.1);
    const s = pick(r, BRIGHT);
    L.face(s === 0xe9e6dc ? 0x2b3a4a : s, f, 0, 0.67, -q.w * 0.34, q.w * 0.34, (4.3 + y) / 2 - 0.3, (4.3 + y) / 2 + 0.7);
  }
  if (age >= 2) L.box(0xa3a7a6, f, -1, 0.8, h + (q.kind === 'mansard' ? 2.45 : 0), h + (q.kind === 'mansard' ? 3.5 : 1.1), -q.d * 0.4, -q.d * 0.4 + 1.7);
}

// ------------------------------------------------------------------ the lots that were cleared

/** A parking lot where three shops stood: bays down both sides, a low wall at the street. */
function ground(L: Layers, lie: (x: number, z: number) => number, us: Unit[], cars: number | null, back0 = 0): void {
  const row = us[0].row;
  const lo = Math.min(...us.map((u) => u.s - u.w / 2));
  const hi = Math.max(...us.map((u) => u.s + u.w / 2));
  const deep = Math.min(...us.map((u) => u.lot));
  const half = (hi - lo) / 2;
  const [x0, z0] = along(row, (lo + hi) / 2);
  const f = frame(x0, 0, z0, row.rot);
  const on = (x: number, z: number, up: number): Vec3 => {
    const [X, , Z] = f(x, 0, z);
    return [X, lie(X, Z) + up, Z];
  };
  const quad = (color: number, a: number, b: number, c: number, d: number, up: number) => L.of(color).quad(on(a, d, up), on(b, d, up), on(b, c, up), on(a, c, up));
  const two = half * 2 > 15;
  const r = rng(us[0].seed * 2.3 + (cars ?? 0));
  const bays = (fn: (x: number, z: number, side: number) => void) => {
    for (const m of two ? [-1, 1] : [1]) for (let z = -deep + 1.8; z < -2.5 - back0; z += 2.75) fn(m * (half - 2.7), z, m);
  };
  if (cars === null) {
    for (let k = 0; k < 4; k++) for (let j = 0; j < 4; j++) quad(0x55565a, -half + (k * half) / 2, -half + ((k + 1) * half) / 2, -deep + (j * (deep - back0)) / 4, -deep + ((j + 1) * (deep - back0)) / 4, 0.08);
    if (!back0) {
      quad(0xbfbab0, -half, half, 0, Math.abs(row.line) > 40 && Math.abs(row.line) < 41 ? 4.67 : 2.1, 0.05);
      for (const [u, v] of [[-half + 0.2, -3.2], [3.2, half - 0.2]]) {
        if (v - u < 0.8) continue;
        const [X, , Z] = f((u + v) / 2, 0, -0.5);
        const g = frame(X, lie(X, Z), Z, row.rot);
        L.box(0x8f5545, g, -(v - u) / 2, (v - u) / 2, -0.4, 0.75, -0.15, 0.15);
      }
    }
    bays((x, z) => quad(0xe6e4da, x - 2.4, x + 2.4, z - 1.43, z - 1.32, 0.11));
    const [X, , Z] = f(0, 0, -deep + 0.6);
    const g = frame(X, lie(X, Z), Z, row.rot);
    L.stem(0x8f9598, g(0, 0, 0), g(0, 7, 0), 0.1, 0.07, 4);
    L.box(0xd9d9cf, g, -0.25, 0.25, 7, 7.15, 0, 0.9);
    return;
  }
  bays((x, z, m) => {
    if (r() > 0.62) return;
    const [X, , Z] = f(x, 0, z);
    parked(L, frame(X, lie(X, Z) + 0.1, Z, row.rot + (m > 0 ? E : W) + (r() < 0.2 ? Math.PI : 0)), carAge(cars), r);
  });
}

/** What went up on a cleared lot after 2005: flats over a glazed ground floor, in brick and panels. */
function infill(L: Layers, f: Fr, w: number, d: number, seed: number): void {
  const r = rng(seed);
  const [a, c] = [-w / 2, w / 2];
  const wall = pick(r, [0x8a5a4a, 0x77706a, 0xa48d76]);
  const h = 14.6;
  L.box(wall, f, a, c, -1, h, -d, 0, false);
  L.of(0xb9bab6).quad(f(a, h, 0), f(c, h, 0), f(c, h, -d), f(a, h, -d));
  L.box(0x3f4448, f, a, c, h, h + 0.5, -0.3, 0.15);
  L.face(0x2c2f32, f, 0, 0.05, a, c, 0, 4.1);
  const n = Math.round(w / 3.2);
  for (let k = 0; k < n; k++) {
    const x = a + ((k + 0.5) * w) / n;
    L.face(r() < 0.5 ? LIT : P.glassDark, f, 0, 0.1, x - 1.35, x + 1.35, 0.25, 3.5);
    for (let i = 0; i < 3; i++) {
      const y = 4.9 + i * 3.2;
      if (k % 3 === 1) L.box(0xd6d3ca, f, x - 1.5, x + 1.5, y - 0.6, y + 2.5, 0, 0.35, i === 2);
      L.face(r() < 0.3 ? LIT : GLASS, f, 0, k % 3 === 1 ? 0.4 : 0.06, x - 1, x + 1, y, y + 2.1);
      L.face(r() < 0.3 ? LIT : GLASS, f, 2, d + 0.05, -x - 0.8, -x + 0.8, y, y + 2);
    }
  }
  L.box(0x3a3f42, f, a + 0.3, c - 0.3, 3.55, 3.75, 0, 1);
  L.box(0x9a9d9b, f, -2, 1.5, h, h + 1.6, -d * 0.6, -d * 0.6 + 2.4);
}

// ------------------------------------------------------------------ as props

type Draw = (L: Layers, lie: (x: number, z: number) => number) => void;
const bundles = new Map<string, { from: number; to: number; solid: Unit[]; fn: Draw[]; id: string }>();
function put(id: string, from: number, to: number, fn: Draw, solid?: Unit): void {
  const k = `${id}-${from}-${to}`;
  let g = bundles.get(k);
  if (!g) bundles.set(k, (g = { id: `${id}-${from}${to < Infinity ? `-to-${to}` : ''}`, from, to, solid: [], fn: [] }));
  g.fn.push(fn);
  if (solid) g.solid.push(solid);
}
const stand = (q: Unit, lie: (x: number, z: number) => number): Fr => {
  const [mx, mz] = middle(q.row, q.s, q.d);
  return frame(q.x, Math.max(lie(q.x, q.z), lie(mx, mz) - 0.3), q.z, q.rot);
};
/** When the shopfronts of a row are renewed, a few years earlier or later from row to row. */
const ages = (row: Row) => [1931, 1956, 1999].map((y) => y + ((ROWS.indexOf(row) * 3) % 7));

for (const q of units) {
  put(`shops-${q.row.id}`, q.from, q.to, (L, lie) => {
    const f = stand(q, lie);
    const g = frame(q.x, 0, q.z, q.rot);
    body(L, f, q);
    rear(L, f, lie, (x, z) => {
      const [X, , Z] = g(x, 0, z);
      return [X, Z];
    }, q);
  }, q);
  const turns = [q.from, ...ages(q.row).filter((y) => y > q.from + 4 && y < q.to - 4), q.to];
  turns.slice(0, -1).forEach((y, i) => put(`shopfronts-${q.row.id}`, y, turns[i + 1], (L, lie) => shop(L, stand(q, lie), q, ages(q.row).filter((t) => t <= y).length)));
}
for (const q of early)
  put(`old-shops-${q.row.id}`, q.from, q.to, (L, lie) => {
    small(L, stand(q, lie), q);
    // a walk of brick before the door
    const g = frame(q.x, 0, q.z, q.rot);
    const p = (x: number, z: number): Vec3 => {
      const [X, , Z] = g(x, 0, z);
      return [X, lie(X, Z) + 0.05, Z];
    };
    L.of(0xa9765f).quad(p(-q.w / 2, 1.7), p(q.w / 2, 1.7), p(q.w / 2, 0), p(-q.w / 2, 0));
  }, q);
cleared.forEach(({ us, from, to }, i) => {
  const id = `downtown-lot-${i}`;
  const row = us[0].row;
  put(id, from, to, (L, lie) => ground(L, lie, us, null));
  const end = to < Infinity ? to : 2026;
  const turns = [from, ...[1970, 1988, 1998, 2011].filter((y) => y > from + 4 && y < end - 4), to];
  turns.slice(0, -1).forEach((y, k) => put(`cars-${id}`, y, turns[k + 1], (L, lie) => ground(L, lie, us, y + 2)));
  if (to === Infinity) return;
  const lo = Math.min(...us.map((u) => u.s - u.w / 2));
  const hi = Math.max(...us.map((u) => u.s + u.w / 2));
  const d = Math.min(18, ...us.map((u) => u.lot));
  const [x, z] = along(row, (lo + hi) / 2);
  const q: Unit = { ...us[0], x, z, s: (lo + hi) / 2, w: hi - lo, d, seed: 900 + i };
  put(`infill-${i}`, to, Infinity, (L, lie) => {
    infill(L, stand(q, lie), q.w, d, q.seed);
    ground(L, lie, us, null, d);
  }, q);
});

/** The insides of the blocks, behind the shops: cinders and wagon ruts, and from the 1950s asphalt and the cars of those who work there. */
const INSIDE: [number, number, number, number][] = [
  [41, 103.5, 33, 56], [-103.5, -19, 27, 56], [42.5, 103.5, -58, -33], [-103.5, -42.5, -58, -34], [112.5, 211, 28, 46], [112.5, 211, -46, -26], [-211, -112.5, -46, -26], [-211, -112.5, 27, 46],
];
/** Whether a spot lies in the middle of a downtown block, where nobody keeps a garden. */
export const behindShops = (x: number, z: number) => INSIDE.some(([x0, x1, z0, z1]) => x > x0 - 5 && x < x1 + 5 && z > z0 - 5 && z < z1 + 5);
const TILE = 2.5;
for (const [from, to] of [[1884, 1908], [1908, 1927], [1927, 1956], [1956, 1969], [1969, 1988], [1988, 2001], [2001, 2014], [2014, Infinity]] as const)
  put('back-lots', from, to, (L, lie) => {
    const ok = freeIn(from, Math.min(to, 2026));
    const r = rng(from);
    const paved = from >= 1956;
    const T = L.of(paved ? 0x5d5e60 : mix(P.gravel, P.earth, 0.45));
    for (const [x0, x1, z0, z1] of INSIDE) for (let z = z0; z + TILE <= z1; z += TILE) {
      // (in strips along x, so that a long yard is a few quads)
      let a: number | null = null;
      for (let x = x0; x <= x1 + TILE; x += TILE) {
        const free = x + TILE <= x1 && ok(x + TILE / 2, z + TILE / 2, TILE * 0.55);
        if (free && a === null) a = x;
        if (a !== null && (!free || x - a >= 20)) {
          const p = (u: number, v: number): Vec3 => [u, lie(u, v) + 0.045, v];
          T.quad(p(a, z + TILE), p(x, z + TILE), p(x, z), p(a, z));
          a = free ? x : null;
        }
      }
    }
    if (paved) for (const [x0, x1, z0, z1] of INSIDE) for (const z of [z0 + 4, z0 + 14]) for (let x = x0 + 4; x < x1 - 3; x += 2.9) {
      if (z + 3 > z1 || r() > 0.3 || !ok(x, z, 2.8)) continue;
      parked(L, frame(x, lie(x, z) + 0.06, z, r() < 0.5 ? 0 : Math.PI), carAge(from + 2), r);
    }
  });

// the walks along the four sides of the square, up to the fronts
put('square-walks', 1874, Infinity, (L, lie) => {
  const T = L.of(0xbfbab0);
  const strip = (x0: number, x1: number, z0: number, z1: number) => T.quad([x0, lie(x0, z1) + 0.045, z1], [x1, lie(x1, z1) + 0.045, z1], [x1, lie(x1, z0) + 0.045, z0], [x0, lie(x0, z0) + 0.045, z0]);
  for (const m of [-1, 1]) {
    const side = (a: number, c: number, z0: number, z1: number) => strip(Math.min(m * a, m * c), Math.max(m * a, m * c), z0, z1);
    side(36.02, 41.3, -36.02, -5.2);
    side(36.02, 39.4, 5.2, 36.02);
  }
  strip(-41.3, -5.2, -38.6, -36.02);
  strip(5.2, 25.9, -38.4, -36.02);
});

export const downtownProps: SiteProp[] = [...bundles.values()].map((g): SiteProp => ({
  id: g.id,
  since: g.from,
  ...(g.to < Infinity ? { until: g.to } : {}),
  ...(g.solid.length ? { solid: true } : {}),
  build(b, lie) {
    const L = new Layers();
    for (const fn of g.fn) fn(L, lie);
    for (const q of g.solid) {
      const [x, z] = middle(q.row, q.s, q.d);
      b.collider(q.w, q.d, { at: [x, 0, z], rotY: q.rot });
    }
    L.add(b);
  },
}));
/** For a look at the plan: how many fronts stand, and where. */
export const fronts = { units, early, cleared };
