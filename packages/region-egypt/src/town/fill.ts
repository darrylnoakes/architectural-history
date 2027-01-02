import type { SiteProp } from '@ah/kit';
import { front, type Style } from './fronts';
import { TOWN_STREETS, VILLAGE_LANES } from './lanes';
import { X, Z, ground, mound } from './plan';
import { Layers, awning, dungCakes, frame, goat, oven, pen, straw } from './small';
import { HALF, mark, reserve, rng } from './taken';
import { tree } from './trees';

/*
 * The houses between the plots. A plot tells the history of one piece of ground; what makes a street of the plots is that
 * there is no gap between them. So along every lane, on both sides, each free length is filled with plain houses wall to wall, and the
 * ground behind them with courts.
 *
 * The same is done along the roads over the fields since the 1970s: the ribbon of red brick that closes round green fields
 * no one can reach any more. It is worked out here, once, before the crops and the trees are set, and they keep off it.
 *
 * Each age's houses are built in three lots some years apart, so that the town is never all new.
 */
const END = 2026;
const R = { x0: -540, z0: -300, x1: 700, z1: 130 };
const [NX, NZ] = [(R.x1 - R.x0) * 2, (R.z1 - R.z0) * 2];

interface Age {
  from: number;
  style: Style;
  /** The share of towers, or the height. */
  k: number;
  /** How far the town reaches: half its width, and half its depth, about the middle of the mound. */
  reach: [number, number];
}
const AGES: Age[] = [
  { from: -2650, style: 'mud', k: 0, reach: [95, 62] },
  { from: -2000, style: 'mud', k: 0.02, reach: [110, 70] },
  { from: -1450, style: 'mud', k: 0.08, reach: [150, 84] },
  { from: -950, style: 'mud', k: 0.3, reach: [155, 84] },
  { from: -330, style: 'tower', k: 0.5, reach: [175, 100] },
  { from: 60, style: 'tower', k: 0.6, reach: [200, 140] },
  { from: 450, style: 'tower', k: 0.5, reach: [200, 140] },
  { from: 700, style: 'tower', k: 0.4, reach: [160, 92] },
  { from: 1000, style: 'brick', k: 2, reach: [190, 140] },
  { from: 1290, style: 'brick', k: 2, reach: [180, 92] },
  { from: 1520, style: 'brick', k: 1, reach: [165, 92] },
  { from: 1740, style: 'brick', k: 1, reach: [190, 140] },
  { from: 1850, style: 'brick', k: 1, reach: [200, 140] },
  { from: 1905, style: 'stucco', k: 1, reach: [200, 140] },
  { from: 1957, style: 'walkup', k: 1, reach: [200, 140] },
  { from: 1982, style: 'today', k: 1, reach: [200, 140] },
  { from: 2004, style: 'today', k: 1.15, reach: [200, 140] },
];

interface House {
  x: number;
  z: number;
  y: number;
  rot: number;
  w: number;
  d: number;
  seed: number;
  style: Style;
  k: number;
}
interface Lot {
  from: number;
  to: number;
  houses: House[];
  courts: House[];
}
const lots: Lot[] = [];

class Plan {
  readonly grid: Uint8Array;
  /** With `about` it is an empty sheet round a village. */
  constructor(from: number, to: number, readonly about?: [number, number]) {
    this.grid = new Uint8Array(about ? 200 * 200 : NX * NZ);
    if (!about) mark(this.grid, R.x0, R.z0, NX, NZ, from, to);
  }
  /** Is a rectangle free: its front's middle, the way it faces, its width and depth? With `take` it is marked as taken. */
  free(x: number, z: number, rot: number, w: number, d: number, take = false): boolean {
    const [s, c] = [Math.sin(rot), Math.cos(rot)];
    const [x0, z0, nx, nz] = this.about ? [this.about[0] - 50, this.about[1] - 50, 200, 200] : [R.x0, R.z0, NX, NZ];
    for (let u = -w / 2 + 0.25; u < w / 2; u += 0.45)
      for (let v = 0.25; v < d; v += 0.45) {
        const i = Math.floor((x + c * u - s * v - x0) * 2);
        const j = Math.floor((z - s * u - c * v - z0) * 2);
        if (i < 0 || j < 0 || i >= nx || j >= nz) return false;
        if (take) this.grid[j * nx + i] = 1;
        else if (this.grid[j * nx + i]) return false;
      }
    return true;
  }
}
/** The ground a house can stand on: nearly level. Gives its lowest height, or nothing. */
const footing = (x: number, z: number, rot: number, w: number, d: number): number | undefined => {
  const [s, c] = [Math.sin(rot), Math.cos(rot)];
  const h = [[-0.5, 0], [0.5, 0], [-0.5, 1], [0.5, 1], [0, 0.5]].map(([u, v]) => ground(x + c * u * w - s * v * d, z - s * u * w - c * v * d));
  const [lo, hi] = [Math.min(...h), Math.max(...h)];
  return hi - lo < 1.1 && lo > -0.3 ? hi - 0.25 : undefined;
};
type Line = { id: string; pts: [number, number][]; half: number };
const lanesOf = (from: number, to: number, keep: (id: string) => boolean): Line[] =>
  TOWN_STREETS.filter((r) => keep(r.id) && (r.since ?? -9999) <= from + 60 && (r.until ?? 9999) >= to - 60).map((r) => ({ id: r.id, pts: r.pts, half: HALF[r.kind] }));

/** Sets houses along both sides of a line. `want` is how likely one is at a place. */
function along(plan: Plan, l: Line, r: () => number, want: (x: number, z: number) => number, put: (h: Omit<House, 'style' | 'k'>) => void, deep = 12): void {
  for (let i = 0; i + 1 < l.pts.length; i++) {
    const [[ax, az], [bx, bz]] = [l.pts[i], l.pts[i + 1]];
    const L = Math.hypot(bx - ax, bz - az);
    if (L < 9) continue;
    const [ux, uz] = [(bx - ax) / L, (bz - az) / L];
    for (const side of [-1, 1]) {
      // the house is to the right of the line (side 1) or the left, and looks back at it
      const [nx, nz] = [-uz * side, ux * side];
      const rot = Math.atan2(-nx, -nz);
      for (let t = 3; t < L - 3; ) {
        const full = 6 + r() * 4;
        let set = false;
        for (const w of [full, 5.2]) {
          const at = t + w / 2;
          const [x, z] = [ax + ux * at + nx * (l.half + 0.15), az + uz * at + nz * (l.half + 0.15)];
          const d = [deep, deep - 2.5, 7.4, 5.6].find((k) => plan.free(x, z, rot, w, k));
          if (d === undefined) continue;
          if (r() > want(x, z)) break;
          const y = footing(x, z, rot, w, d);
          if (y === undefined) continue;
          plan.free(x, z, rot, w, d, true);
          put({ x, z, y, rot, w, d, seed: Math.floor(r() * 1e6) });
          t += w + 0.05;
          set = true;
          break;
        }
        if (!set) t += 1;
      }
    }
  }
}

const OPEN: { x: number; z: number; w: number; d: number; from: number }[] = [
  // the one market place, by the mosque at the crossing of the two main streets, and the forecourt of the station
  { x: 32, z: -55, w: 20, d: 14, from: 690 },
  { x: X.avenue - 37, z: 104, w: 44, d: 10, from: 1897 },
  // the round place of 1960 where the avenue meets Railway Street
  { x: X.avenue, z: Z.railStreet, w: 26, d: 26, from: 1897 },
];
AGES.forEach((age, i) => {
  const next = AGES[i + 1];
  const shift = (a: Age, n: number | undefined) => (n === undefined ? 5 : Math.min(36, (n - a.from) / 5));
  for (let g = 0; g < 3; g++) {
    const from = Math.round(age.from + (g - 1) * shift(age, next?.from));
    const to = next ? Math.round(next.from + (g - 1) * shift(next, AGES[i + 2]?.from)) : END;
    const r = rng(7001 + i * 31 + g);
    const plan = new Plan(from, to);
    for (const o of OPEN) if (o.from < to) plan.free(o.x, o.z + o.d / 2, 0, o.w, o.d, true);
    // (the three lots are three bands of blocks, each of which skips the others' ground)
    const mine = (x: number, z: number) => (Math.floor((x + 400) / 46) + 2 * Math.floor((z + 400) / 41)) % 3 === g;
    const town = (x: number, z: number): number => {
      const q = Math.hypot((x - 10) / age.reach[0], (z + 18) / age.reach[1]);
      const old = q < 1 && (mound(x, z) > 0.55 || age.from > 1840) ? 0.97 : 0;
      const late = age.from > 1840 && x > 190 && x < 462 && z > -158 && z < 96 ? (age.from < 1900 ? 0.25 : age.from < 1950 ? 0.5 : age.from < 1980 ? 0.7 : 0.92) : 0;
      return Math.max(old, late);
    };
    const lot: Lot = { from, to, houses: [], courts: [] };
    for (const l of lanesOf(from, to, () => true)) along(plan, l, r, (x, z) => (mine(x, z) ? town(x, z) : 0), (h) => {
      const style = age.style === 'stucco' && h.x < 200 && r() < 0.6 ? 'brick' : age.style;
      lot.houses.push({ ...h, style, k: age.k });
    });
    // what is left inside the blocks: courts and pens
    for (let z = -150; z < 92; z += 2.5) for (let x = -165; x < (age.from > 1900 ? 455 : 190); x += 2.5) {
      if (!mine(x, z) || town(x, z) < 0.6 || r() > 0.8) continue;
      const [w, d] = [6.5 + r() * 3, 6 + r() * 3];
      if (!plan.free(x, z + d / 2 + 0.3, 0, w + 0.6, d + 0.6)) continue;
      const y = footing(x, z + d / 2, 0, w, d);
      if (y === undefined) continue;
      plan.free(x, z + d / 2, 0, w, d, true);
      lot.courts.push({ x, z, y: y + 0.25, rot: 0, w, d, seed: Math.floor(r() * 1e6), style: age.style, k: 1 });
    }
    // (so that the lots and the ages after this one, the yards and the trees keep off them)
    for (const h of [...lot.houses, ...lot.courts]) { const c = lot.courts.includes(h) ? 0 : h.d / 2; reserve(h.x - Math.sin(h.rot) * c, h.z - Math.cos(h.rot) * c, h.w - 0.1, h.d - 0.1, h.rot, from, to); }
    lots.push(lot);
  }
});

// ------------------------------------------------------------------ the ribbon over the fields, and the villages

/** When each length of road fills up; the law forbade it from 1966 on, and the largest wave came after January 2011 (the years of the others are typical choices). */
const WAVES: [number, number, number][] = [[1976, 0.3, 0.85], [1991, 0.5, 1], [2005, 0.66, 1.1], [2012, 0.97, 1.2]];
const RIBBON = ['canal-street', 'west-street-fields', 'east-street', 'railway-street', 'barrage-road', 'new-street', 'edge-road', 'factory-road', 'dike-path', 'corniche'];
const wave: House[][] = WAVES.map(() => []);
{
  const taken: House[] = [];
  WAVES.forEach(([from, share, k], i) => {
    const r = rng(8101 + i * 17);
    const plan = new Plan(from, END);
    for (const h of taken) plan.free(h.x, h.z, h.rot, h.w, h.d, true);
    const want = (x: number, z: number): number => {
      if (z < -230 || (x > 190 && x < 462 && z > -158)) return 0;
      // thickest near the town, and broken by fields that were never sold
      const far = x < -160 ? (-160 - x) / 330 : x > 462 ? (x - 462) / 190 : 0;
      const field = Math.sin(x / 31 + z / 17) + 0.5 * Math.sin(x / 13);
      return field > 1.05 ? 0 : Math.max(0, share - far * (i === 3 ? 0.35 : 0.9));
    };
    for (const l of lanesOf(from, END, (id) => RIBBON.includes(id))) along(plan, l, r, want, (h) => { const q = { ...h, style: 'today' as const, k }; taken.push(q); wave[i].push(q); });
  });
  WAVES.forEach(([from], i) => wave[i].forEach((h) => reserve(h.x - Math.sin(h.rot) * h.d / 2, h.z - Math.cos(h.rot) * h.d / 2, h.w + 1, h.d + 1, h.rot, from, END)));
}
/** The villages on their mounds in the plain: two lanes of houses wall to wall. */
const villages: Lot[] = VILLAGE_LANES.flatMap(({ at, lanes, since }) => {
  const ages: [number, number, Style, number][] = ([[since, 60, 'mud', 0.05], [60, 1000, 'tower', 0.2], [1000, 1700, 'brick', 1], [1700, 1900, 'brick', 1], [1900, 1984, 'brick', 1], [1984, END, 'today', 0.9]] as [number, number, Style, number][]).filter((a) => a[1] > since);
  reserve(at[0], at[1], 76, 52, 0, since, END);
  return ages.map(([from, to, style, k], i) => {
    const r = rng(Math.round(9000 + at[0] + i));
    const plan = new Plan(0, 0, at);
    const lot: Lot = { from: Math.max(from, since) + (at[0] > 0 ? 12 : 0), to: to === END ? END : to + (at[0] > 0 ? 12 : 0), houses: [], courts: [] };
    for (const l of lanes) along(plan, { id: '', pts: l, half: 1.5 }, r, (x, z) => (Math.hypot((x - at[0]) / 36, (z - at[1]) / 25) < 1 ? 0.93 : 0), (h) => lot.houses.push({ ...h, style, k }), 9.5);
    return lot;
  });
});

const draw = (L: Layers, h: House): void => front(L, frame(h.x, h.y, h.z, h.rot), h.w, h.d, h.style, rng(h.seed), h.k);
/** A court behind the houses: a wall, a shed or an oven, straw, goats, a palm. */
const court = (L: Layers, h: House): void => {
  const r = rng(h.seed);
  const f = frame(h.x, h.y, h.z);
  pen(L, f, h.w, h.d, undefined, 1.5);
  const k = Math.floor(r() * 6);
  if (k === 0) oven(L, frame(h.x - 1, h.y, h.z - 1));
  else if (k === 1) straw(L, frame(h.x + 0.5, h.y, h.z - 0.5), 0.8);
  else if (k === 2) tree(L, f, 0.5, -0.5, 8 + r() * 3, 'palm', r());
  else if (k === 3) dungCakes(L, frame(h.x + 1, h.y, h.z));
  else if (k === 4) for (const q of [-1.3, 0.8]) goat(L, frame(h.x + q, h.y, h.z + q * 0.6, r() * 6), 0x6b5a48);
  else awning(L, frame(h.x, h.y, h.z - h.d / 2 + 1.8), h.w - 1.6, 2.6, 0xb89c68, 2.1);
};
const prop = (id: string, since: number, until: number, build: (L: Layers) => void): SiteProp => {
  const p: SiteProp = { id, since, build(b) { const L = new Layers(); build(L); L.add(b); } };
  if (until < END) p.until = until;
  return p;
};
export const fillProps: SiteProp[] = [
  ...lots.map((l, i) => prop(`street-houses-${l.from}-${i % 3}`, l.from, l.to, (L) => { for (const h of l.houses) draw(L, h); for (const c of l.courts) court(L, c); })),
  ...WAVES.map(([from], i) => prop(`ribbon-${from}`, from, END, (L) => wave[i].forEach((h) => draw(L, h)))),
  ...villages.map((l) => prop(`village-${Math.round(l.houses[0]?.x ?? 0)}-${l.from}`, l.from, l.to, (L) => l.houses.forEach((h) => draw(L, h)))),
];
