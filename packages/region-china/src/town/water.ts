import { P, mix, tint, type Builder, type Plot, type SiteProp } from '@ah/kit';
import { GRAND_END } from './ground';
import { flights } from './shore';
import { Layers } from './small';
import { BLOCK, CANAL, DEPTH, GRAND, MOAT, RING, RIVER_HALF, WATER } from './plan';

/*
 * The water the site digs. There is one river in the engine, and it is the main east-west canal
 * through the middle of the city (the bridge plots stand on it). Everything else is dug here as a
 * prop, as the canal in the USA region is: the moat, the Grand Canal, the canals just inside the walls
 * and the lesser canals between the rows of houses.
 *
 * Every channel is a rectangle dug to the river's depth (2.4 m) with all four edges open, so that the
 * channels meet one another, the river and the canal strips that some plots dig at their backs (shops,
 * inns, lanes, wharves, the dye works, the water passages of the gates) without a ridge between them.
 * The water surface in each is a thin sheet at y = -1.2, the river's level, kept 11.5 m clear of the
 * river's centre line so it does not lie over the river's own surface; the sheets are cut so that
 * none overlaps another. From 1050 (the Song) the banks inside the walls are faced with stone; the
 * moat from 1351, when the wall was rebuilt. The stone is left off wherever a plot's own canal strip
 * carries on from the bank (it is worked out from the plots, below).
 *
 * Every channel joins the rest of the water. The canals behind the rows north of the main canal (N1,
 * N3) and the one south of it (S3) are branches that come in from the canals inside the wall and stop
 * at a street: the yamen, the temples and the great houses stand across their lines further in. A
 * branch like this is a "bang", a dead-end creek, and Suzhou has many. Its head is a closed end with
 * a landing: a timber staging at first, stone steps down to the water from the Song.
 */

export type Rect = { x0: number; x1: number; z0: number; z1: number };
const R = (x0: number, x1: number, z0: number, z1: number): Rect => ({ x0, x1, z0, z1 });

/** Water sheets stop this far from the river's centre line (the engine's river surface reaches half + 3.5). */
const RIVER_CLEAR = RIVER_HALF + 3.5;

interface Channel {
  id: string;
  since?: number;
  until?: number;
  dig: Rect;
  /** Year its banks are faced with stone (none if omitted). */
  stone?: number;
  /** Rectangles of water surface. Left out: the dig less the river band. */
  water?: Rect[];
  /** The end at which a dead-end branch stops (the other end joins a canal). */
  head?: 'west' | 'east';
}

/** The dig less the band of the river's own water. */
function lessRiver(r: Rect): Rect[] {
  if (r.z1 <= -RIVER_CLEAR || r.z0 >= RIVER_CLEAR) return [r];
  const out: Rect[] = [];
  if (r.z0 < -RIVER_CLEAR) out.push({ ...r, z1: -RIVER_CLEAR });
  if (r.z1 > RIVER_CLEAR) out.push({ ...r, z0: RIVER_CLEAR });
  return out;
}

const [mw0, mw1] = MOAT.west;
const [me0, me1] = MOAT.east;
const [mn0, mn1] = MOAT.north;
const [gw0, gw1] = GRAND.west;
const [gs0, gs1] = GRAND.south;
const FAR_NORTH = GRAND_END.north - 30;
const FAR_EAST = GRAND_END.east + 30;

export const CHANNELS: Channel[] = [
  // ---- the moat, dug with the first wall in 514 BC; its south side is the Grand Canal from 610
  { id: 'moat-north', since: -514, stone: 1351, dig: R(mw0, me1, mn0, mn1) },
  { id: 'moat-west', since: -514, stone: 1351, dig: R(mw0, mw1, mn0, gs1), water: lessRiver(R(mw0, mw1, mn1, gs0)) },
  { id: 'moat-east', since: -514, stone: 1351, dig: R(me0, me1, mn0, gs1), water: lessRiver(R(me0, me1, mn1, gs0)) },
  { id: 'moat-south', since: -514, stone: 1351, dig: R(mw0, me1, gs0, gs1) },
  // ---- the Grand Canal (610): down the west side of the town and east along the south
  { id: 'grand-canal-west', since: 610, dig: R(gw0, gw1, FAR_NORTH, gs1) },
  { id: 'grand-canal-link', since: 610, dig: R(gw1, mw0, mn0, mn1) },
  { id: 'grand-canal-south-west', since: 610, dig: R(gw1, mw0, gs0, gs1) },
  { id: 'grand-canal-south-east', since: 610, dig: R(me1, FAR_EAST, gs0, gs1) },
  // ---- the new channel that takes the barges south of the town (works.ts has its gate)
  // (the rest of its water, along the slanting edge of the river's own, is drawn in works.ts)
  { id: 'grand-canal-1986', since: 1986, dig: R(gw0, gw1, gs1, 387), water: [R(gw0, gw1, gs1, 366)] },
  // ---- just inside the wall, east and west, from the river's banks to the canals along N and S
  { id: 'canal-ring-west', since: -514, stone: 1050, dig: R(RING.west[0], RING.west[1], RING.z0, RING.z1), water: lessRiver(R(RING.west[0], RING.west[1], CANAL.N5[1], CANAL.S5[0])) },
  { id: 'canal-ring-east', since: -514, stone: 1050, dig: R(RING.east[0], RING.east[1], RING.z0, RING.z1), water: lessRiver(R(RING.east[0], RING.east[1], CANAL.N5[1], CANAL.S5[0])) },
  { id: 'canal-n5', since: -514, stone: 1050, dig: R(RING.west[0], RING.east[1], CANAL.N5[0], CANAL.N5[1]) },
  { id: 'canal-s5', since: -514, stone: 1050, dig: R(RING.west[0], RING.east[1], CANAL.S5[0], CANAL.S5[1]) },
  { id: 'canal-s1', since: -514, stone: 1050, dig: R(RING.west[1], RING.east[0], CANAL.S1[0], CANAL.S1[1]) },
  // N1 comes in from both sides and stops at the streets either side of the yamen's block
  { id: 'canal-n1-west', since: -514, stone: 1050, head: 'east', dig: R(RING.west[1], BLOCK.W1[1], CANAL.N1[0], CANAL.N1[1]) },
  { id: 'canal-n1-east', since: -514, stone: 1050, head: 'west', dig: R(BLOCK.E1[0], RING.east[0], CANAL.N1[0], CANAL.N1[1]) },
  // ---- the branches of the Sui and Tang city, one block deep
  { id: 'canal-n3-west', since: 610, stone: 1050, head: 'east', dig: R(RING.west[1], BLOCK.W0[1], CANAL.N3[0], CANAL.N3[1]) },
  { id: 'canal-n3-east', since: 610, stone: 1050, head: 'west', dig: R(BLOCK.E0[0], RING.east[0], CANAL.N3[0], CANAL.N3[1]) },
  { id: 'canal-s3-west', since: 610, stone: 1050, head: 'east', dig: R(RING.west[1], BLOCK.W0[1], CANAL.S3[0], CANAL.S3[1]) },
];

/**
 * Water sheets that would overlap are trimmed here: the ring canals stop at the canals along the
 * north and south walls (done above), and the west and east moats stop at the north and south ones.
 */
function sheets(c: Channel): Rect[] {
  return c.water ?? lessRiver(c.dig);
}

// ------------------------------------------------------------------ banks

/** A straight run of bank: the edge line, which side the water is on, and the span along it. */
export interface Bank {
  axis: 'x' | 'z'; // the edge is a line of constant x or of constant z
  at: number;
  water: 1 | -1; // the water lies toward +axis (1) or -axis (-1) of the line
  a: number;
  b: number;
}

function subtract(spans: [number, number][], cut: [number, number]): [number, number][] {
  const out: [number, number][] = [];
  for (const [a, b] of spans) {
    if (cut[1] <= a || cut[0] >= b) {
      out.push([a, b]);
      continue;
    }
    if (cut[0] > a) out.push([a, cut[0]]);
    if (cut[1] < b) out.push([cut[1], b]);
  }
  return out.filter(([a, b]) => b - a > 0.5);
}

/** The world rectangle of a plot that is turned by a multiple of 90 degrees. */
export function plotRect(p: Plot, size: [number, number]): Rect {
  const turned = Math.abs(Math.sin(p.rotY)) > 0.5;
  const hw = (turned ? size[1] : size[0]) / 2;
  const hd = (turned ? size[0] : size[1]) / 2;
  return R(p.x - hw, p.x + hw, p.z - hd, p.z + hd);
}

/**
 * The stone faced banks of the given channels: every edge of every dig, less what runs along another
 * channel or the river, and less the back edges of plots that dig their own canal strip there.
 */
export function banks(channels: Channel[], strips: Rect[]): Bank[] {
  const out: Bank[] = [];
  const all = CHANNELS.map((c) => c.dig);
  const river = R(-5000, 5000, -RIVER_HALF - 2.5, RIVER_HALF + 2.5);
  for (const c of channels) {
    const d = c.dig;
    const edges: Bank[] = [
      { axis: 'z', at: d.z0, water: 1, a: d.x0, b: d.x1 },
      { axis: 'z', at: d.z1, water: -1, a: d.x0, b: d.x1 },
      { axis: 'x', at: d.x0, water: 1, a: d.z0, b: d.z1 },
      { axis: 'x', at: d.x1, water: -1, a: d.z0, b: d.z1 },
    ];
    for (const e of edges) {
      let spans: [number, number][] = [[e.a, e.b]];
      // a point just on the land side of the edge
      const probe = e.at - e.water * 0.3;
      for (const o of [...all.filter((r) => r !== d), river]) {
        if (e.axis === 'z' ? probe > o.z0 && probe < o.z1 : probe > o.x0 && probe < o.x1) spans = subtract(spans, e.axis === 'z' ? [o.x0, o.x1] : [o.z0, o.z1]);
      }
      for (const s of strips) {
        const near = e.axis === 'z' ? Math.min(Math.abs(s.z0 - e.at), Math.abs(s.z1 - e.at)) : Math.min(Math.abs(s.x0 - e.at), Math.abs(s.x1 - e.at));
        if (near < 0.8) spans = subtract(spans, e.axis === 'z' ? [s.x0, s.x1] : [s.z0, s.z1]);
      }
      for (const [a, b] of spans) out.push({ ...e, a, b });
    }
  }
  return out;
}

/**
 * A stone faced bank: the wall's face stands 0.3 m out into the water (the ground cannot be dug to a
 * vertical face, so the face covers the foot of the dug slope), and a paved coping covers the strip
 * of slope behind it.
 */
export function drawBank(b: Builder, k: Bank, stone: number): void {
  const L = k.b - k.a;
  const mid = (k.a + k.b) / 2;
  const face = k.at + k.water * 0.3;
  const place = (c0: number, c1: number, y0: number, y1: number, color: number) => {
    const c = (c0 + c1) / 2;
    const t = Math.abs(c1 - c0);
    if (k.axis === 'z') b.box(L, y1 - y0, t, color, { at: [mid, y0, c], jitter: false });
    else b.box(t, y1 - y0, L, color, { at: [c, y0, mid], jitter: false });
  };
  // the wall from below the water to the coping
  place(face, face - k.water * 0.6, -2.1, 0.0, stone);
  // the coping and the paving behind it
  place(face, k.at - k.water * 1.5, 0.0, 0.1, tint(stone, 0.06));
}

// ------------------------------------------------------------------ the landings at the heads of the branches

const STAGING = mix(P.oak, P.tungOilWood, 0.4);

/**
 * The landing at the head of a dead-end branch, where boats tie up at the street: a timber staging
 * on posts until the banks are faced, then stone steps down along the head wall to a slab just above
 * the water.
 */
function landings(c: Channel): SiteProp[] {
  const d = c.dig;
  const hx = c.head === 'east' ? d.x1 : d.x0;
  const w = c.head === 'east' ? -1 : 1; // the water lies this way from the head
  const zc = (d.z0 + d.z1) / 2;
  const out: SiteProp[] = [];
  const timber: SiteProp = {
    id: `water-landing-${c.id}-timber`,
    build(b) {
      const x = hx + w * 1.5;
      b.box(1.7, 0.1, 3.2, STAGING, { at: [x, WATER + 0.35, zc], jitter: false });
      for (const sx of [-0.7, 0.7]) for (const sz of [-1.4, 1.4]) b.cyl(0.09, DEPTH - 0.75, tint(STAGING, -0.12), { at: [x + sx, -DEPTH, zc + sz], segs: 5, jitter: false });
      // two plank steps up the bank
      b.box(0.9, 0.08, 1.0, STAGING, { at: [hx + w * 0.75, WATER + 0.62, zc], jitter: false });
      b.box(0.7, 0.08, 1.0, STAGING, { at: [hx + w * 0.25, WATER + 0.92, zc], jitter: false });
    },
  };
  if (c.since !== undefined) timber.since = c.since;
  if (c.stone !== undefined) timber.until = c.stone;
  out.push(timber);
  if (c.stone !== undefined) {
    const stone = c.stone < 1300 ? mix(P.wukangStone, P.qingLimestone, 0.5) : mix(P.jinshanGranite, P.qingLimestone, 0.35);
    out.push({
      id: `water-landing-${c.id}-stone`,
      since: c.stone,
      build(b) {
        // the flight runs along the head wall from the north bank down to a slab in the middle
        const x = hx + w * 1.6;
        const z0 = d.z0 + 0.3;
        for (let k = 0; k < 4; k++) {
          const top = -0.2 * (k + 1);
          b.box(1.4, top + 2.1, 0.6, tint(stone, k % 2 ? 0.03 : -0.02), { at: [x, -2.1, z0 + 0.3 + k * 0.6], jitter: false });
        }
        b.box(1.4, 1.1, 3.0, stone, { at: [x, -2.1, z0 + 2.4 + 1.5], jitter: false });
        // a mooring stone on the coping at each corner
        for (const z of [d.z0 - 0.6, d.z1 + 0.6]) b.box(0.3, 0.55, 0.3, tint(stone, -0.08), { at: [hx - w * 0.5, 0.1, z], jitter: false });
      },
    });
  }
  return out;
}

// ------------------------------------------------------------------ the props

const BED = mix(P.mud, P.paddyWater, 0.3);

export function waterProps(plots: Plot[], sizes: Record<string, [number, number]>, stripLineages: string[]): SiteProp[] {
  const strips = plots.filter((p) => stripLineages.includes(p.lineage)).map((p) => plotRect(p, sizes[p.lineage]));
  const props: SiteProp[] = [];
  for (const c of CHANNELS) {
    props.push({
      id: `water-${c.id}`,
      since: c.since,
      until: c.until,
      build(b) {
        const d = c.dig;
        // edges run north, east, south, west; a branch's head is a closed end, sloped like a bank
        const closed = c.head === 'east' ? 1 : c.head === 'west' ? 3 : -1;
        b.dig([[d.x0, d.z0], [d.x1, d.z0], [d.x1, d.z1], [d.x0, d.z1]], DEPTH, { color: BED, open: [0, 1, 2, 3].filter((e) => e !== closed) });
        // (one face each: a thin box throws its own shadow on itself when seen from far off)
        const L = new Layers();
        for (const w of sheets(c)) L.of(P.water).quad([w.x0, WATER, w.z1], [w.x1, WATER, w.z1], [w.x1, WATER, w.z0], [w.x0, WATER, w.z0]);
        L.add(b, { mat: 'glass' });
      },
    });
    if (c.head) props.push(...landings(c));
  }
  // the stone banks, by the year they were faced
  const byYear = new Map<number, Channel[]>();
  for (const c of CHANNELS) if (c.stone !== undefined) byYear.set(c.stone, [...(byYear.get(c.stone) ?? []), c]);
  for (const [year, list] of byYear) {
    const stone = year < 1300 ? mix(P.wukangStone, P.qingLimestone, 0.5) : mix(P.jinshanGranite, P.qingLimestone, 0.35);
    const runs = banks(list, strips);
    props.push({
      id: `water-banks-${year}`,
      since: year,
      build(b) {
        for (const k of runs) drawBank(b, k, stone);
      },
    });
    // the moat is a defence and has no landings
    if (year < 1300) props.push(...flights(`water-steps-${year}`, year, runs));
  }
  return props;
}

/**
 * Stone quays along the main canal (the river) inside the walls, from the Song: a wall whose face
 * stands at the waterline and a paved top over the sloping bank, broken at the bridge plots and where
 * the ring canals come in.
 */
export function riverQuays(xs: [number, number][], since: number, id: string): SiteProp {
  const stone = mix(P.jinshanGranite, P.qingLimestone, 0.3);
  return {
    id,
    since,
    build(b) {
      for (const [x0, x1] of xs) {
        const L = x1 - x0;
        const xc = (x0 + x1) / 2;
        for (const s of [-1, 1]) {
          b.box(L, 2.0, 0.8, stone, { at: [xc, -1.9, s * (RIVER_HALF + 0.4)], jitter: false });
          b.box(L, 0.1, 2.9, tint(stone, 0.06), { at: [xc, 0.0, s * (RIVER_HALF + 1.45)], jitter: false });
        }
      }
    },
  };
}
