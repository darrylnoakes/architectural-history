import { P, mix, riverField, tint, type Builder, type Lineage, type Plot, type Road, type SiteProp } from '@ah/kit';
import { soup } from '../lineages/farm/shared';
import { CHANNELS } from './water';
import { highways, relief } from './highway';
import { GROUND } from './places';
import { FOUNDED, LAKE_X, PYLONS, RIVER, TERRACES, rect, shore, type Rect } from './plan';

/*
 * The paddies of the plain, and what closes them.
 *
 * Three patterns lie on the same ground, one after the other:
 *  - from the beginning to the land grid of 710, small uneven paddies on the wet ground near the
 *    village and the river mouth;
 *  - from 710, the grid (jori): squares of 109 m on lines that the country lanes and the highway keep
 *    to, each of ten equal fields: long strips, or two rows of five. The grid lasts until the consolidation, and is what
 *    the castle town of 1603 is laid over;
 *  - from the consolidation, large rectangles for machines, about 35 by 106 m. In Shiga the works go on from 1965; here
 *    they are spread over six years from 1968 to 1979.
 * A cell is farmed until the first plot, road, moat or railway takes it, and again if all of them go;
 * a cell that is only partly taken is cut into quarters, down to about 10 m.
 * The years are rounded to a short list, so that the fields come and go in a few dozen groups, each
 * one prop with one mesh to a colour.
 */

// ------------------------------------------------------------------ the ground that is taken

export interface Built extends Rect {
  from: number;
  to: number;
}

/** The first year a plot is built on; this follows `plotSchedule` in the engine as far as its first stage. */
export function firstBuilt(plot: Plot, lineage: Lineage, regionEnd: number): number {
  const lag = plot.lag ?? 0;
  for (let i = 0; i < lineage.stages.length; i++) {
    const st = lineage.stages[i];
    if (plot.skip?.includes(st.def.id)) continue;
    const window = (st.builtUntil ?? lineage.stages[i + 1]?.from ?? regionEnd) - st.from;
    const from = Math.round(st.from + (i === 0 && plot.since === undefined ? 0 : lag * Math.max(0, window)));
    if (plot.since !== undefined && from < plot.since) continue;
    if (st.end && st.end.fate !== 'renew' && st.end.year <= from) continue;
    return from;
  }
  return Infinity;
}

/** Plots whose building is larger than its lineage's plot: the ground it takes, before turning. */
export const LARGE: Record<string, [number, number]> = {
  tomb: [66, 108], shinkansen: [120, 46], 'stroll-garden': [84, 72], honjin: [28, 56], 'city-hall': [48, 36], 'timber-city-hall': [60, 42],
  'shopping-centre': [120, 84], 'brick-mill': [72, 46], 'rayon-works': [92, 62], 'second-factory': [100, 62], 'clean-plant': [84, 60],
  'mill-dormitory': [44, 20], danchi: [60, 44], 'station-tower': [32, 30], 'domain-school': [56, 46], 'girls-school': [92, 50],
  'long-school': [72, 49], 'slab-school': [82, 56], 'hill-museum': [65, 54], 'culture-hall': [66, 54], 'lake-hotel': [66, 38], 'resort-tower': [62, 46],
  pachinko: [30, 32], 'glass-bank': [26, 26], 'fire-station': [32, 26], 'flood-gate': [40, 26],
};

export function plotRect(p: Plot, size: [number, number]): Rect {
  const turned = Math.abs(Math.sin(p.rotY)) > 0.5;
  const w = (turned ? size[1] : size[0]) / 2;
  const d = (turned ? size[0] : size[1]) / 2;
  return rect(p.x - w, p.x + w, p.z - d, p.z + d);
}

export function builtGround(plots: Plot[], lineages: Lineage[], regionEnd: number, roads: Road[]): Built[] {
  const out: Built[] = [];
  for (const p of plots) {
    const lineage = lineages.find((l) => l.id === p.lineage);
    if (!lineage) continue;
    const from = firstBuilt(p, lineage, regionEnd);
    if (from === Infinity) continue;
    const size: [number, number] = LARGE[p.id] ?? (p.id.startsWith('estate') ? [15, 17] : p.lineage === 'farm' ? [38, 38] : lineage.plotSize);
    out.push({ ...plotRect(p, size), from, to: p.until ?? Infinity });
  }
  const half = { main: 5.6, lane: 4.4, path: 1.6, highway: 8 };
  for (const r of roads) {
    const h = r.id.endsWith('-track') ? half.lane : half[r.kind];
    for (let i = 0; i + 1 < r.pts.length; i++) {
      const [ax, az] = r.pts[i];
      const [bx, bz] = r.pts[i + 1];
      // a slanting stretch is taken in short pieces
      const n = Math.abs(ax - bx) < 1 || Math.abs(az - bz) < 1 ? 1 : Math.ceil(Math.hypot(ax - bx, az - bz) / 8);
      for (let k = 0; k < n; k++) {
        const [px, pz, qx, qz] = [ax + ((bx - ax) * k) / n, az + ((bz - az) * k) / n, ax + ((bx - ax) * (k + 1)) / n, az + ((bz - az) * (k + 1)) / n];
        out.push({ x0: Math.min(px, qx) - h, x1: Math.max(px, qx) + h, z0: Math.min(pz, qz) - h, z1: Math.max(pz, qz) + h, from: r.since ?? -Infinity, to: r.until ?? Infinity });
      }
    }
  }
  for (const c of CHANNELS) out.push({ x0: c.dig.x0 - 3, x1: c.dig.x1 + 3, z0: c.dig.z0 - 3, z1: c.dig.z1 + 3, from: c.since, to: c.until ?? Infinity });
  const take = (from: number, to: number, ...r: [number, number, number, number]) => out.push({ ...rect(...r), from, to });
  take(-200, 250, -52, 68, 18, 140); // the ringed village
  take(1380, 1612, -56, 55, 23, 138); // the moated village
  // the castle town, whose ground is taken in the order in which it is laid out
  take(FOUNDED, Infinity, -260, -96, -310, -76);
  take(FOUNDED + 2, Infinity, -260, 66, -340, -156);
  take(FOUNDED + 3, Infinity, -96, 130, -340, -76);
  take(FOUNDED + 5, Infinity, 130, 234, -260, -76);
  take(FOUNDED + 8, Infinity, 130, 234, -340, -256);
  take(FOUNDED + 7, Infinity, -260, 84, -80, -14);
  take(FOUNDED + 9, Infinity, 84, 234, -80, -14);
  take(1650, Infinity, 50, 125, 14, 136); // the houses south of the bridge
  take(1650, Infinity, 68, 108, 136, 160);
  take(1882, 1903, -232, -196, -760, -340); // the lake line
  take(1889, Infinity, 234, 316, -345, -14); // the station quarter
  take(1889, Infinity, 287, 304, -760, 760); // the railway
  take(1660, Infinity, 234, 266, -38, -14); // the dyers' ground by the river
  take(1915, Infinity, 366, 474, -50, -14); // the school's sports ground
  take(1895, Infinity, 316, 380, -128, -14); // the first mill
  // (the ground of a highway is bought two years before it opens)
  for (const [age, from] of [[1959, 1957], [1964, 1962], [1979, 1977]] as const) for (const c of highways.get(age)!.clearings(relief, 1)) take(from, Infinity, c.x - c.r, c.x + c.r, c.z - c.r, c.z + c.r);
  take(1962, Infinity, 690, 880, 225, 540); // between the ramps of the interchange
  take(1962, Infinity, 482, 546, 100, 418); // and beside the toll road
  take(1979, Infinity, 316, 480, -345, -14); // the estates
  take(1979, Infinity, 478, 534, -250, -14); // the ground by the Shinkansen station
  take(1979, Infinity, 125, 200, 75, 125);
  take(1988, Infinity, -260, -170, 14, 325); // the shore of the hotels
  take(-Infinity, Infinity, 162, 402, -512, -404); // the shrine's grove
  for (const [x, z] of PYLONS) take(1927, Infinity, x - 5, x + 5, z - 5, z + 5);
  take(400, Infinity, 136, 162, 224, 298); // the mounds beside the tomb
  take(1600, Infinity, 73, 103, 209, 219); // the milestone
  take(1996, Infinity, 100, 160, 326, 365);
  for (const g of GROUND) out.push({ ...g.r, from: g.from, to: g.to });
  return out;
}

// ------------------------------------------------------------------ the cells

interface Cell extends Rect {
  n: number;
  /** Its square, for crops that neighbours grow together. */
  block: number;
  since: number;
  until: number;
}

const START = -300;
const GRID = 710;
const CONSOLIDATED = [1968, 1970, 1972, 1974, 1977, 1979];
/** The grid was surveyed at one time but the land in it was cleared over centuries, outward from the villages. */
const VILLAGES: [number, number][] = [[20, 70], [415, 100], [70, -440]];
const cleared = (x: number, z: number): number => {
  const d = Math.min(...VILLAGES.map(([a, c]) => Math.hypot(x - a, z - c)));
  return d < 170 ? GRID : d < 250 ? 760 : d < 330 ? 900 : d < 420 ? 1100 : 1250;
};
const LINES_X = [-239, -130, -21, 88, 197, 306, 415, 524, 633, 742, 851, 960, 1069];
const LINES_Z = [-488, -379, -270, -161, -52, 57, 166, 275, 384, 493, 602, 711];

const level = (r: Rect) => [r.x0, r.x1].every((x) => [r.z0, r.z1].every((z) => Math.abs(relief(x, z)) < 0.12));
const river = riverField(RIVER);
/** Clear of the water and the bank beside it. */
const clearOfRiver = (r: Rect): boolean => {
  for (let x = r.x0; x < r.x1 + 6; x += 6) for (let z = r.z0; z < r.z1 + 6; z += 6) if (river.at(Math.min(x, r.x1), Math.min(z, r.z1)).e < 9) return false;
  return true;
};
const dry = (r: Rect) => r.x0 > shore((r.z0 + r.z1) / 2) + 16 && clearOfRiver(r);

function cells(): Cell[] {
  const out: Cell[] = [];
  let n = 0;
  let block = 0;
  const add = (r: Rect, since: number, until: number) => {
    n++;
    out.push({ ...r, n, block, since, until });
  };
  // the first fields: rows of uneven cells on the wet ground
  const early: [number, number, number, number, number][] = [
    [-150, -56, 24, 190, START], [-56, 86, 142, 200, START], [72, 190, 18, 135, 100], [-110, 84, -70, -16, 100], [92, 210, -90, -16, 250], [90, 250, 140, 190, 250], [-56, 50, 22, 140, 260],
  ];
  for (const [x0, x1, z0, z1, since] of early) {
    block++;
    let r = 0;
    for (let z = z0; z + 8 < z1; r++) {
      const d = 9 + ((r * 5) % 4);
      for (let x = x0 + ((r * 7) % 9), c = 0; x + 8 < x1; c++) {
        const w = 11 + ((r * 3 + c * 5) % 7);
        if ((r * 11 + c * 7) % 13 !== 0) add(rect(x, x + w, z, Math.min(z + d, z1)), since, GRID);
        x += w;
      }
      z += d;
    }
  }
  // the grid, and the rectangles that replaced it
  for (let i = 0; i + 1 < LINES_X.length; i++) {
    for (let j = 0; j + 1 < LINES_Z.length; j++) {
      block++;
      const [x0, x1, z0, z1] = [LINES_X[i] + 1.6, LINES_X[i + 1] - 1.6, LINES_Z[j] + 1.6, LINES_Z[j + 1] - 1.6];
      const cut = (nx: number, nz: number, since: number, until: number) => {
        for (let a = 0; a < nx; a++) for (let c = 0; c < nz; c++) add(rect(x0 + ((x1 - x0) * a) / nx, x0 + ((x1 - x0) * (a + 1)) / nx, z0 + ((z1 - z0) * c) / nz, z0 + ((z1 - z0) * (c + 1)) / nz), since, until);
      };
      // ten fields to a square: long strips one way or the other, or two rows of five
      const year = CONSOLIDATED[(i + j * 2) % 6];
      const from = cleared((x0 + x1) / 2, (z0 + z1) / 2);
      const way = (i * 3 + j * 5) % 4;
      if (way === 0) cut(10, 1, from, year);
      else if (way === 1) cut(1, 10, from, year);
      else if (way === 2) cut(5, 2, from, year);
      else cut(2, 5, from, year);
      if ((i + j) % 2) cut(3, 1, year, Infinity);
      else cut(1, 3, year, Infinity);
    }
  }
  return out;
}
const CELLS = cells();

/** The years the fields may change: a field closes in the last of these before it is taken and comes back in the first after. */
const YEARS = [START, -200, 40, 100, 250, 260, 360, 450, 675, GRID, 760, 900, 1100, 1250, 1350, 1380, 1500, 1420, 1600, 1603, 1650, 1690, 1882, 1889, 1895, 1903, 1927, 1934, 1957, 1962, 1966, 1968, 1970, 1972, 1974, 1977, 1979, 1982, 1986, 1988, 1996, 2012];
const before = (y: number) => [...YEARS].reverse().find((v) => v <= y) ?? START;
const after = (y: number) => YEARS.find((v) => v >= y) ?? Infinity;

function openYears(c: Cell, built: Built[]): [number, number][] {
  const taken = built
    .filter((p) => p.x0 < c.x1 && p.x1 > c.x0 && p.z0 < c.z1 && p.z1 > c.z0 && p.from < c.until && p.to > c.since)
    .map((p): [number, number] => [before(p.from), p.to === Infinity ? Infinity : after(p.to)])
    .sort((a, b) => a[0] - b[0]);
  const out: [number, number][] = [];
  let at = c.since;
  for (const [from, to] of taken) {
    if (from > at) out.push([at, Math.min(from, c.until)]);
    at = Math.max(at, to);
  }
  if (at < c.until) out.push([at, c.until]);
  return out;
}

// ------------------------------------------------------------------ drawing

const BUND = mix(P.earth, P.grass, 0.55);
const RIPE = mix(P.paddyStubble, P.crop, 0.6);
/** Crops, by colour, with the height they stand to (0 for a sheet of water or bare ground). */
const CROPS: Record<string, { color: number; h: number; glass?: boolean }> = {
  green: { color: P.paddyGreen, h: 0.42 },
  green2: { color: tint(P.paddyGreen, 0.035), h: 0.36 },
  ripe: { color: RIPE, h: 0.45 },
  ripe2: { color: tint(RIPE, -0.03), h: 0.45 },
  flooded: { color: P.paddyWater, h: 0, glass: true },
  stubble: { color: mix(P.earth, P.paddyStubble, 0.6), h: 0 },
  beans: { color: tint(P.leaf, -0.02), h: 0.4 },
};
const MIX: string[][] = [
  ['green', 'green2', 'green', 'flooded'],
  ['green2', 'green', 'ripe', 'green2'],
  ['ripe', 'ripe2', 'green', 'ripe'],
  ['green', 'green2', 'green2', 'beans'],
  ['flooded', 'flooded', 'green2', 'green'],
  ['green', 'stubble', 'ripe2', 'green2'],
  ['green2', 'green', 'green', 'green'],
];

function drawCells(b: Builder, list: (Cell & { y?: number })[]): void {
  const soups = new Map<string, number[]>();
  const push = (key: string, ...v: number[]) => {
    const s = soups.get(key) ?? [];
    for (const x of v) s.push(x);
    soups.set(key, s);
  };
  const quad = (key: string, a: number[], c: number[], d: number[], e: number[]) => push(key, ...a, ...c, ...d, ...a, ...d, ...e);
  const slab = (key: string, x0: number, x1: number, z0: number, z1: number, y0: number, y1: number) => {
    quad(key, [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]);
    quad(key, [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]);
    quad(key, [x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]);
    quad(key, [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]);
    quad(key, [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]);
  };
  for (const c of list) {
    const m = MIX[(c.block * 5) % MIX.length];
    const key = m[(c.n * 7 + ((c.n >> 2) & 3)) % m.length];
    const crop = CROPS[key];
    // a sheet of earth shows as the bank between one cell and the next
    const g = c.y ?? 0;
    const at = g + 0.09;
    const e = 0.34; // (so that neighbours do not touch)
    quad('bund', [c.x0 + e, at, c.z1 - e], [c.x1 - e, at, c.z1 - e], [c.x1 - e, at, c.z0 + e], [c.x0 + e, at, c.z0 + e]);
    const i = 0.8;
    const wet = g + 0.16;
    if (crop.h > 0) slab(key, c.x0 + i, c.x1 - i, c.z0 + i, c.z1 - i, g + 0.07, g + 0.1 + crop.h);
    else quad(key, [c.x0 + i, wet, c.z1 - i], [c.x1 - i, wet, c.z1 - i], [c.x1 - i, wet, c.z0 + i], [c.x0 + i, wet, c.z0 + i]);
  }
  for (const [key, pos] of soups) {
    const crop = CROPS[key];
    soup(b, pos, key === 'bund' ? BUND : crop.color, crop?.glass ? { mat: 'glass' } : {});
  }
}

/** Glass and plastic houses on a few of the large fields, and solar panels on others once the farmer has given up. */
function growingHouses(b: Builder, c: Cell): void {
  const film = mix(P.white, P.glass, 0.3);
  const n = Math.floor((c.x1 - c.x0 - 3) / 7.5);
  for (let i = 0; i < n; i++) b.vault(5.6, Math.min(40, c.z1 - c.z0 - 6), film, { at: [c.x0 + 5 + i * 7.5, 0.1, (c.z0 + c.z1) / 2], axis: 'z', squash: 0.75, segs: 6, jitter: false });
}
function solarField(b: Builder, c: Cell): void {
  for (let z = c.z0 + 4; z < c.z1 - 3; z += 5) {
    const x0 = c.x0 + 2.5;
    const x1 = c.x1 - 2.5;
    soup(b, [x0, 0.7, z + 1.6, x1, 0.7, z + 1.6, x1, 1.9, z - 1.4, x0, 0.7, z + 1.6, x1, 1.9, z - 1.4, x0, 1.9, z - 1.4], P.solar);
    for (let x = x0 + 1; x < x1; x += 6) b.box(0.12, 1.4, 0.12, P.steel, { at: [x, 0, z - 0.4], jitter: false });
  }
}

/** Where the fields lie, and when; filled by `fieldProps`. */
export const laid: Built[] = [];

export function fieldProps(built: Built[]): SiteProp[] {
  const groups = new Map<string, { since: number; until: number; list: Cell[] }>();
  const solar: Cell[] = [];
  const houses: Cell[] = [];
  const add = (since: number, until: number, c: Cell) => {
    laid.push({ x0: c.x0, x1: c.x1, z0: c.z0, z1: c.z1, from: since, to: until });
    const key = `${since}/${until}`;
    const g = groups.get(key) ?? { since, until, list: [] };
    g.list.push(c);
    groups.set(key, g);
  };
  // a cell that is taken for part of its time, or lies partly on a slope or in the water, is cut in
  // four and each quarter looked at again, so that the fields close up to whatever stands among them
  const lay = (c: Cell) => {
    const [w, d] = [c.x1 - c.x0, c.z1 - c.z0];
    const good = level(c) && dry(c);
    const open = good ? openYears(c, built) : [];
    const whole = open.length === 1 && open[0][0] === c.since && open[0][1] === c.until;
    if (!whole && Math.max(w, d) > 15) {
      const [nx, nz] = [w > 0.7 * d ? 2 : 1, d > 0.7 * w ? 2 : 1];
      for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) lay({ ...c, x0: c.x0 + (w * i) / nx, x1: c.x0 + (w * (i + 1)) / nx, z0: c.z0 + (d * j) / nz, z1: c.z0 + (d * (j + 1)) / nz });
      return;
    }
    for (const [a, z] of open) {
      if (z - a < 15 || Math.min(w, d) < 5) continue;
      if (whole && a >= 1968 && c.n % 23 === 5) {
        add(a, 1982, c);
        houses.push(c);
      } else if (whole && a >= 1968 && solar.length < 3 && c.x0 > 540 && c.n % 7 === 3) {
        add(a, 2012, c);
        solar.push(c);
      } else add(a, z, c);
    }
  };
  CELLS.forEach(lay);
  const out = [...groups.values()].map((g): SiteProp => {
    const p: SiteProp = { id: `paddies-${g.since}${g.until === Infinity ? '' : `-${g.until}`}`, since: g.since, build: (b) => drawCells(b, g.list) };
    if (g.until !== Infinity) p.until = g.until;
    return p;
  });
  for (const c of houses) laid.push({ ...c, from: 1982, to: Infinity });
  out.push({ id: 'greenhouses', since: 1982, build: (b) => houses.forEach((c) => growingHouses(b, c)) });
  // the steps cut into the foot of the eastern hills, each with a paddy wherever it is level and wide enough
  TERRACES.forEach(([x0, x1, z0, z1], i) =>
    out.push({
      id: `paddies-terraces-${i + 1}`, since: 1250 + i * 130,
      build: (b) => {
        const list: (Cell & { y: number })[] = [];
        for (let x = x0; x + 9 < x1; x += 9.4)
          for (let z = z0; z + 9 < z1; z += 9.4) {
            const hs = [[0, 0], [9, 0], [0, 9], [9, 9], [4.5, 4.5]].map(([a, c]) => relief(x + a, z + c));
            const [lo, hi] = [Math.min(...hs), Math.max(...hs)];
            if (lo > 0.15 && hi - lo < 0.32) list.push({ ...rect(x, x + 9, z, z + 9), y: hi, n: Math.round(hi / 1.3) + i, block: i, since: 0, until: 0 });
          }
        drawCells(b, list);
      },
    }),
  );
  out.push({ id: 'solar-fields', since: 2012, build: (b) => solar.forEach((c) => solarField(b, c)) });
  return out;
}
