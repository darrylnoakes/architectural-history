import type { Builder, Lineage, Plot, SiteProp } from '@ah/kit';
import { buffalo, paddies, type FieldState } from '../lineages/farm/shared';
import { vegetables } from '../lineages/home/shared';
import { BLOCK, CANAL, STREET } from './plan';
import { plotRect, type Rect } from './water';

/*
 * The open ground inside the walls, and what is grown on it until it is built on.
 *
 * The wall of 514 BC takes in far more land than the town needs, and the town fills it slowly: the
 * last rows are not built until the Ming. Until a piece of ground is built on it is farmed. This file
 * cuts the ground between the streets and the canals into small fields, works out from the plots
 * when each field is first built on, and draws it until then:
 *   - a paddy, from the year the ground is reclaimed until the Tang (700);
 *   - a kitchen garden, beds of vegetables and a fruit tree, from the Tang until the wall comes down;
 *   - a few trees, from 1958, on the little that was never built on.
 * A field goes when the first plot that touches it is built, and comes back if that plot is cleared
 * and nothing follows for a generation (the two farms of the first village, gone in 514 BC).
 *
 * The fields lie only inside the blocks, in the bands where the rows of houses go (town/plan.ts), and
 * stop 2 m short of every street and canal line, so no field lies across a street, a canal or a plot.
 */

/** The ground a plot takes, and the years it takes it. */
export interface Built extends Rect {
  from: number;
  to: number;
}

/**
 * The year a plot is first built on: the first stage of its lineage that it takes up. This follows
 * `plotSchedule` in the engine (a region's data cannot import the engine), as far as the first stage.
 */
function firstBuilt(plot: Plot, lineage: Lineage, regionEnd: number): number {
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

/**
 * The ground every plot takes. `sizes` gives the footprint of a plot whose building is larger than
 * its lineage's plot (the museum).
 */
export function builtGround(plots: Plot[], lineages: Lineage[], regionEnd: number, sizes: Record<string, [number, number]> = {}): Built[] {
  const out: Built[] = [];
  for (const p of plots) {
    const lineage = lineages.find((l) => l.id === p.lineage);
    if (!lineage) continue;
    const from = firstBuilt(p, lineage, regionEnd);
    if (from === Infinity) continue;
    out.push({ ...plotRect(p, sizes[p.id] ?? lineage.plotSize), from, to: p.until ?? Infinity });
  }
  return out;
}

// ------------------------------------------------------------------ the fields

const MAIN = 3.5; // half the width of a main street
const LANE = 2.5;

/** The bands between the east-west streets and canals: [z0, z1, the year the ground is reclaimed]. */
const BANDS: [number, number, number][] = [
  [CANAL.N5[1], STREET.N4 - LANE, -300], // row E
  [STREET.N4 + LANE, CANAL.N3[0], -400], // row D
  [CANAL.N3[1], STREET.N2 - MAIN, -514], // row C
  [STREET.N2 + MAIN, CANAL.N1[0], -600], // row B
  [CANAL.N1[1], STREET.bankN - MAIN, -600], // row A
  [STREET.bankS + MAIN, CANAL.S1[0], -600], // row A'
  [CANAL.S1[1], STREET.S2 - MAIN, -600], // row B'
  [STREET.S2 + MAIN, CANAL.S3[0], -514], // row C'
  [CANAL.S3[1], STREET.S4 - LANE, -400], // row D'
  [STREET.S4 + LANE, CANAL.S5[0], -300], // row E'
];
/** The village of 600 BC farms only the ground near it; the rest of these bands is reclaimed with the wall. */
const VILLAGE: readonly (readonly [number, number])[] = [BLOCK.W1, BLOCK.C];
const BLOCKS = [BLOCK.W0, BLOCK.W1, BLOCK.C, BLOCK.E1, BLOCK.E0];

const EDGE = 2; // fields stop this far short of the street and canal lines
const NEAR = 1.5; // a plot this near a field takes it
const SHORT = 30; // years: a gap between buildings shorter than this is not farmed

const TANG = 700;
const DEMOLISHED = 1958;

interface Field extends Rect {
  /** Its place in the grid, for the pattern of crops. */
  n: number;
  since: number;
}

function fields(): Field[] {
  const out: Field[] = [];
  let n = 0;
  for (const [bx0, bx1] of BLOCKS) {
    const x0 = bx0 + EDGE;
    const x1 = bx1 - EDGE;
    const cols = Math.max(1, Math.round((x1 - x0) / 14));
    for (const [bz0, bz1, reclaimed] of BANDS) {
      const z0 = bz0 + EDGE;
      const z1 = bz1 - EDGE;
      const village = VILLAGE.some(([a]) => a === bx0);
      for (let r = 0; r < 2; r++) {
        for (let c = 0; c < cols; c++) {
          out.push({
            n: n++,
            since: reclaimed === -600 && !village ? -514 : reclaimed,
            x0: x0 + ((x1 - x0) * c) / cols,
            x1: x0 + ((x1 - x0) * (c + 1)) / cols,
            z0: z0 + ((z1 - z0) * r) / 2,
            z1: z0 + ((z1 - z0) * (r + 1)) / 2,
          });
        }
      }
    }
  }
  return out;
}

/** The years a field lies open: from `start`, less the years a plot stands on it. */
function openYears(f: Rect, built: Built[], start: number): [number, number][] {
  const taken = built
    .filter((p) => p.x0 < f.x1 + NEAR && p.x1 > f.x0 - NEAR && p.z0 < f.z1 + NEAR && p.z1 > f.z0 - NEAR)
    .map((p): [number, number] => [p.from, p.to])
    .sort((a, b) => a[0] - b[0]);
  const out: [number, number][] = [];
  let at = start;
  for (const [from, to] of taken) {
    if (from - at >= SHORT) out.push([at, from]);
    at = Math.max(at, to);
  }
  if (at < Infinity) out.push([at, Infinity]);
  return out;
}

const BANK_W = 0.5;
const CROPS: FieldState[] = ['flooded', 'green', 'flooded', 'stubble', 'ripe', 'flooded', 'ploughed', 'green', 'flooded', 'ripe', 'stubble'];

function paddy(b: Builder, f: Field): void {
  const state = CROPS[(f.n * 7) % CROPS.length];
  // each field has its own bank just inside its edge, so neighbours' banks lie side by side
  const h = BANK_W / 2 + 0.15;
  paddies(b, [f.x0 + h, f.x1 - h], [f.z0 + h, f.z1 - h], [[state]], { bw: BANK_W });
  // here and there a buffalo at the plough
  if (state === 'ploughed' && f.n % 4 === 2) buffalo(b, [(f.x0 + f.x1) / 2, 0.05, (f.z0 + f.z1) / 2], 0.6 + f.n);
}

function garden(b: Builder, f: Field): void {
  const w = f.x1 - f.x0;
  const d = f.z1 - f.z0;
  const beds = Math.max(1, Math.round(w / 7));
  const bw = w / beds - 1.2;
  for (let i = 0; i < beds; i++) vegetables(b, f.x0 + (w * (i + 0.5)) / beds, (f.z0 + f.z1) / 2, bw, d - 1.6, Math.max(2, Math.round(bw / 0.9)));
  if (f.n % 3 === 0) b.tree(b.range(4, 6), { kind: 'round', at: [f.x0 + 0.5, 0, f.z0 + 0.5] });
}

function grove(b: Builder, f: Field): void {
  const cx = (f.x0 + f.x1) / 2;
  const cz = (f.z0 + f.z1) / 2;
  b.tree(b.range(6, 9), { kind: 'round', at: [cx + b.range(-2, 2), 0, cz + b.range(-2, 2)] });
  if (f.n % 2) b.tree(b.range(4, 6), { kind: 'bush', at: [cx + b.range(3, 5), 0, cz - b.range(3, 5)] });
}

/**
 * Keep the woods out of the fields: the engine scatters its trees clear of streets and plots but
 * knows nothing of props, and a wild tree does not grow in a paddy. One circle over each field.
 */
export function fieldClearings(): { x: number; z: number; r: number }[] {
  return fields().map((f) => ({ x: (f.x0 + f.x1) / 2, z: (f.z0 + f.z1) / 2, r: Math.hypot(f.x1 - f.x0, f.z1 - f.z0) / 2 + 1.5 }));
}

/**
 * The fields, gardens and trees of the open ground inside the walls, as site props: one prop for
 * all the fields of a kind that come and go in the same years.
 */
export function fieldProps(built: Built[]): SiteProp[] {
  const groups = new Map<string, { kind: string; since: number; until: number; draw: ((b: Builder) => void)[] }>();
  const add = (kind: string, since: number, until: number, draw: (b: Builder) => void) => {
    if (until - since < SHORT) return;
    const key = `${kind}-${since}-${until}`;
    const g = groups.get(key) ?? { kind, since, until, draw: [] };
    g.draw.push(draw);
    groups.set(key, g);
  };
  for (const f of fields()) {
    for (const [a, z] of openYears(f, built, f.since)) {
      add('paddies', a, Math.min(z, TANG), (b) => paddy(b, f));
      add('gardens', Math.max(a, TANG), Math.min(z, DEMOLISHED), (b) => garden(b, f));
      if (z === Infinity) add('groves', Math.max(a, DEMOLISHED), Infinity, (b) => grove(b, f));
    }
  }
  return [...groups.values()].map((g) => {
    const p: SiteProp = {
      id: `${g.kind}-${g.since}${g.until === Infinity ? '' : `-${g.until}`}`,
      since: g.since,
      build(b) {
        for (const draw of g.draw) draw(b);
      },
    };
    if (g.until !== Infinity) p.until = g.until;
    return p;
  });
}
