import { P, mix, tint, type Builder, type SiteProp } from '@ah/kit';
import { DEPTH, FOUNDED, GATE, HIGHWAY, LAKE_X, MOAT, RIVER_HALF, WATER, X, Z, rect, type Rect } from './plan';

/*
 * The water the site digs, and the bridges over it. The river and the lake are the engine's; the
 * three moats of 1603 are dug here:
 *  - the inner moat, a U round the castle hill, open to the lake at both ends;
 *  - the middle moat, which carries the inner moat's south side on to the east and turns north round
 *    the samurai quarter into the outer moat;
 *  - the outer moat, a U round the town, open to the lake at both ends. The masugata gate digs its own
 *    stretch of the south side (x 70 to 106).
 * All are dug 2.4 m deep with their joins open. Each brings its own sheet of water, kept east of the
 * lake's sheet (x -230) and cut so that no two sheets overlap. The banks are stone, earth beyond.
 *
 * Later: the north half of the outer moat's east side is filled in 1889 for the road to the railway
 * station, the north side east of the middle moat in 1935, the south-east corner about 1950 (the
 * year is a guess: old moats were filled against malaria in the years after the war). What is
 * left (the inner and middle moats, the west half of the north side and the south side by the gate)
 * is what the town still has.
 *
 * Before the town, the ring-ditched village (to AD 250) and the self-governing village (1380 to 1612)
 * have ditches that carry on from their `gate` plot.
 */

const OUT = -250; // the moats are dug this far out into the lake
const [oS0, oS1] = MOAT.outerS;
const [oN0, oN1] = MOAT.outerN;
const [oE0, oE1] = MOAT.outerE;
const [iS0, iS1] = MOAT.innerS;
const [iN0, iN1] = MOAT.innerN;
const [iE0, iE1] = MOAT.innerE;
const [mE0, mE1] = MOAT.middleE;

export const FILLED = { eastNorth: 1889, north: 1935, southEast: 1950 };
/** Where the filled half of the east side ends. */
const FILL_Z = -119;
/** The west and east ends of the stretch the gate digs. */
const GATE_X = [GATE.x - 18, GATE.x + 18] as const;

interface Channel {
  id: string;
  since: number;
  until?: number;
  dig: Rect;
  /** Edges with no slope (0 north, 1 east, 2 south, 3 west). */
  open: number[];
  /** Its sheet of water, if not all of the dig east of the lake's. */
  water?: Rect;
}

export const CHANNELS: Channel[] = [
  { id: 'inner-north', since: FOUNDED, dig: rect(OUT, iE1, iN0, iN1), open: [3] },
  { id: 'inner-east', since: FOUNDED, dig: rect(iE0, iE1, iN0, iS1), open: [], water: rect(iE0, iE1, iN1, iS0) },
  { id: 'inner-south', since: FOUNDED, dig: rect(OUT, mE1, iS0, iS1), open: [3] },
  { id: 'middle-east', since: FOUNDED, dig: rect(mE0, mE1, oN0, iS1), open: [0], water: rect(mE0, mE1, oN1, iS0) },
  { id: 'outer-north-west', since: FOUNDED, dig: rect(OUT, mE1, oN0, oN1), open: [3] },
  { id: 'outer-north-east', since: FOUNDED, until: FILLED.north, dig: rect(mE1 - 4, oE1, oN0, oN1), open: [3], water: rect(mE1, oE1, oN0, oN1) },
  { id: 'outer-east-north', since: FOUNDED, until: FILLED.eastNorth, dig: rect(oE0, oE1, oN0, FILL_Z), open: [2], water: rect(oE0, oE1, oN1, FILL_Z) },
  { id: 'outer-east-south', since: FOUNDED, until: FILLED.southEast, dig: rect(oE0, oE1, FILL_Z - 3, oS1), open: [], water: rect(oE0, oE1, FILL_Z, oS0) },
  { id: 'outer-south-east', since: FOUNDED, until: FILLED.southEast, dig: rect(196, oE1, oS0, oS1), open: [3], water: rect(200, oE1, oS0, oS1) },
  { id: 'outer-south-middle', since: FOUNDED, dig: rect(GATE_X[1], 200, oS0, oS1), open: [3] },
  { id: 'outer-south-west', since: FOUNDED, dig: rect(OUT, GATE_X[0], oS0, oS1), open: [3, 1] },
  // the gate's own stretch, for the five years before the gate is built
  { id: 'outer-south-gate', since: FOUNDED, until: 1608, dig: rect(GATE_X[0], GATE_X[1], oS0, oS1), open: [1, 3] },
];

const BED = mix(P.mud, P.paddyWater, 0.35);
const sheet = (b: Builder, r: Rect) => b.box(r.x1 - r.x0, 0.04, r.z1 - r.z0, P.water, { at: [(r.x0 + r.x1) / 2, WATER - 0.04, (r.z0 + r.z1) / 2], mat: 'glass', jitter: false });

function channel(c: Channel): SiteProp {
  const p: SiteProp = {
    id: `moat-${c.id}`,
    since: c.since,
    build(b) {
      const d = c.dig;
      b.dig([[d.x0, d.z0], [d.x1, d.z0], [d.x1, d.z1], [d.x0, d.z1]], DEPTH, { slope: 1.8, color: BED, open: c.open });
      const w = c.water ?? d;
      sheet(b, { ...w, x0: Math.max(w.x0, LAKE_X) });
    },
  };
  if (c.until !== undefined) p.until = c.until;
  return p;
}

// ------------------------------------------------------------------ the stone banks

/** A run of bank: along x at a line of z (axis 'z') or along z at a line of x, with the water on side `water`. */
type Bank = ['x' | 'z', number, 1 | -1, number, number, number?];

/**
 * The faced banks. The face stands 0.4 m out into the water, over the foot of the dug slope, and a
 * strip of turf covers the rest of the slope behind it.
 */
const BANKS: { since: number; until?: number; style: 'inner' | 'outer'; runs: Bank[] }[] = [
  {
    since: 1606,
    style: 'inner',
    runs: [
      ['z', iS0, 1, LAKE_X - 12, -171], ['z', iS0, 1, -159, iE0], ['z', iS1, -1, LAKE_X - 12, -171], ['z', iS1, -1, -159, -25], ['z', iS1, -1, -15, mE1],
      ['z', iN0, 1, LAKE_X - 12, iE1], ['z', iN1, -1, LAKE_X - 12, iE0],
      ['x', iE0, 1, iN1, iS0], ['x', iE1, -1, iN0, iS0],
    ],
  },
  {
    since: 1612,
    style: 'outer',
    runs: [
      ['z', iS0, 1, iE1, -25], ['z', iS0, 1, -15, mE0],
      ['x', mE0, 1, Z.s2 + 5, iS0], ['x', mE0, 1, Z.n + 5, Z.s2 - 5], ['x', mE0, 1, oN1, Z.n - 5],
      ['x', mE1, -1, Z.s2 + 5, iS1], ['x', mE1, -1, Z.n + 5, Z.s2 - 5], ['x', mE1, -1, oN1, Z.n - 5],
      ['z', oN1, -1, LAKE_X - 10, mE0], ['z', oN0, 1, LAKE_X - 10, mE1],
      ['z', oS0, 1, LAKE_X - 4, -65], ['z', oS0, 1, -55, GATE_X[0]], ['z', oS1, -1, LAKE_X - 4, -65], ['z', oS1, -1, -55, GATE_X[0]],
      ['z', oS0, 1, X.main + 5, 199], ['z', oS1, -1, X.main + 5, 199],
    ],
  },
  { since: 1612, until: FILLED.north, style: 'outer', runs: [['z', oN1, -1, mE1, X.main - 5], ['z', oN1, -1, X.main + 5, oE0], ['z', oN0, 1, mE1, X.main - 5], ['z', oN0, 1, X.main + 5, oE1]] },
  { since: 1612, until: FILLED.eastNorth, style: 'outer', runs: [['x', oE0, 1, oN1, FILL_Z], ['x', oE1, -1, oN0, FILL_Z]] },
  { since: 1612, until: FILLED.southEast, style: 'outer', runs: [['x', oE0, 1, FILL_Z, oS0], ['x', oE1, -1, FILL_Z, oS1], ['z', oS0, 1, 199, oE0], ['z', oS1, -1, 199, oE1]] },
  // where the later bridges land, until they do
  { since: 1612, until: 1650, style: 'outer', runs: [['z', oS0, 1, -65, -55], ['z', oS1, -1, -65, -55]] },
  { since: 1612, until: 1885, style: 'outer', runs: [['z', oS0, 1, GATE_X[1], X.main + 5], ['z', oS1, -1, GATE_X[1], X.main + 5]] },
  // the closed ends left by the fillings
  { since: FILLED.north, style: 'outer', runs: [['x', mE1, -1, oN0, oN1]] },
  { since: FILLED.eastNorth, until: FILLED.southEast, style: 'outer', runs: [['z', FILL_Z, 1, oE0, oE1]] },
  { since: FILLED.southEast, style: 'outer', runs: [['x', 200, -1, oS0, oS1]] },
];

function drawBank(b: Builder, [axis, at, water, a, z]: Bank, style: 'inner' | 'outer'): void {
  const L = z - a;
  const n = Math.max(1, Math.round(L / 11));
  const face = at + water * 0.45;
  const stone = style === 'inner' ? P.ishigaki : mix(P.ishigaki, P.ishigakiMoss, 0.6);
  const top = style === 'inner' ? 0.35 : 0.08;
  const place = (u0: number, u1: number, c0: number, c1: number, y0: number, y1: number, color: number) => {
    const u = (u0 + u1) / 2;
    const c = (c0 + c1) / 2;
    const t = Math.abs(c1 - c0);
    if (axis === 'z') b.box(u1 - u0, y1 - y0, t, color, { at: [u, y0, c], jitter: false });
    else b.box(t, y1 - y0, u1 - u0, color, { at: [c, y0, u], jitter: false });
  };
  for (let i = 0; i < n; i++) {
    const u0 = a + (L * i) / n;
    const u1 = a + (L * (i + 1)) / n;
    place(u0, u1, face, face - water * 0.8, -2.2, top, tint(stone, b.range(-0.045, 0.045)));
    // a lower course standing a little further out, darker where it is wet
    place(u0, u1, face + water * 0.22, face, -2.2, -0.75, tint(mix(stone, P.ishigakiMoss, 0.4), b.range(-0.05, 0.02)));
  }
  place(a, z, face - water * 0.8, at - water * 2.0, -0.4, top - 0.02, mix(P.grass, P.moss, 0.35));
}

// ------------------------------------------------------------------ bridges over the moats

/** The streets are tarred from this year (the engine's own date), and the decks with them. */
const TARRED = 1945;
const MACADAM = 0x6f6b64;

interface Crossing {
  id: string;
  at: [number, number];
  /** 'z': the road runs north to south over a moat that lies along x. */
  along: 'x' | 'z';
  /** Half the width of the moat, and the width of the deck. */
  half: number;
  w: number;
  since: number;
  until?: number;
  /** The year its timber gives way to a stone or concrete deck, level with the road. */
  solid?: number;
  wide?: number;
}
const mid = ([a, c]: readonly [number, number]) => (a + c) / 2;
const CROSSINGS: Crossing[] = [
  { id: 'castle', at: [-165, mid(MOAT.innerS)], along: 'z', half: 6, w: 6.4, since: FOUNDED },
  { id: 'moat-lane', at: [-20, mid(MOAT.innerS)], along: 'z', half: 6, w: 5, since: FOUNDED, solid: 1925, wide: 8.4 },
  { id: 'samurai-street', at: [mid(MOAT.middleE), Z.s2], along: 'x', half: 6, w: 5.2, since: FOUNDED, solid: 1890, wide: 8.4 },
  { id: 'north-road', at: [mid(MOAT.middleE), Z.n], along: 'x', half: 6, w: 5, since: FOUNDED, solid: 1930, wide: 8.4 },
  { id: 'highway-north', at: [X.main, mid(MOAT.outerN)], along: 'z', half: 6, w: 7, since: FOUNDED, until: FILLED.north, solid: 1885, wide: 10 },
  { id: 'south-lane', at: [-60, mid(MOAT.outerS)], along: 'z', half: 5, w: 5, since: 1650, solid: 1900, wide: 8.4 },
  { id: 'station-street', at: [mid(MOAT.outerE), Z.s2e], along: 'x', half: 6, w: 5, since: 1700, until: FILLED.eastNorth },
  { id: 'gate-first', at: [HIGHWAY, mid(MOAT.outerS)], along: 'z', half: 5, w: 4.4, since: FOUNDED, until: 1608 },
  { id: 'gate-bypass', at: [X.main, mid(MOAT.outerS)], along: 'z', half: 5, w: 10, since: 1885, solid: 1885, wide: 10.2 },
];

function timberBridge(b: Builder, c: Crossing): void {
  const L = c.half * 2 + 3;
  const N = 6;
  const rise = 0.55;
  const y = (t: number) => 0.1 + rise * (1 - (2 * t - 1) ** 2);
  const wood = mix(P.sugiBoard, P.hinokiAged, 0.4);
  for (let i = 0; i < N; i++) {
    const t0 = i / N;
    const t1 = (i + 1) / N;
    b.beam([0, y(t0) - 0.1, -L / 2 + L * t0], [0, y(t1) - 0.1, -L / 2 + L * t1], c.w, 0.2, tint(wood, i % 2 ? 0.03 : -0.02), { jitter: false });
  }
  for (const s of [-1, 1]) {
    const x = s * (c.w / 2 - 0.12);
    for (let i = 0; i < N; i++) for (const h of [0.45, 0.85]) b.beam([x, y(i / N) + h, -L / 2 + (L * i) / N], [x, y((i + 1) / N) + h, -L / 2 + (L * (i + 1)) / N], 0.1, 0.1, wood, { jitter: false });
    for (let i = 0; i <= N; i += 2) b.box(0.18, 1.1, 0.18, tint(wood, -0.06), { at: [x, y(i / N), -L / 2 + (L * i) / N], jitter: false });
    for (const z of [-c.half * 0.4, c.half * 0.4]) b.cyl(0.18, DEPTH + 0.6, tint(wood, -0.14), { at: [s * (c.w / 2 - 0.6), -DEPTH, z], segs: 6, jitter: false });
  }
  for (const z of [-c.half * 0.4, c.half * 0.4]) b.box(c.w, 0.25, 0.25, tint(wood, -0.1), { at: [0, 0.2, z], jitter: false });
}

function solidBridge(b: Builder, c: Crossing, tarred = true): void {
  const w = c.wide ?? c.w;
  const L = c.half * 2 + 1.6;
  const stone = mix(P.concrete, P.ishigaki, 0.35);
  b.box(w, 0.5, L, stone, { at: [0, -0.45, 0], jitter: false });
  b.box(w - 3.4, 0.035, L, tarred ? P.tarmac : MACADAM, { at: [0, 0.05, 0], jitter: false });
  for (const s of [-1, 1]) {
    b.box(1.7, 0.09, L, P.paving, { at: [s * (w / 2 - 0.85), 0.03, 0], jitter: false });
    b.box(0.25, 0.8, L, tint(stone, 0.05), { at: [s * (w / 2 - 0.12), 0.05, 0], jitter: false });
    for (const z of [-L / 2 + 0.2, L / 2 - 0.2]) b.box(0.45, 1.25, 0.45, tint(stone, 0.02), { at: [s * (w / 2 - 0.12), 0.05, z], jitter: false });
  }
  b.box(w - 0.6, 2.2, 1.0, tint(stone, -0.08), { at: [0, -DEPTH, 0], jitter: false });
}

function bridges(): SiteProp[] {
  const out: SiteProp[] = [];
  for (const c of CROSSINGS) {
    const turn = c.along === 'x' ? Math.PI / 2 : 0;
    const make = (id: string, since: number, until: number | undefined, draw: (b: Builder, c: Crossing) => void) => {
      if (until !== undefined && until <= since) return;
      const p: SiteProp = { id, since, build: (b) => void b.group({ at: [c.at[0], 0, c.at[1]], rotY: turn }, () => draw(b, c)) };
      if (until !== undefined) p.until = until;
      out.push(p);
    };
    if (c.solid === undefined) make(`bridge-${c.id}`, c.since, c.until, timberBridge);
    else {
      make(`bridge-${c.id}-timber`, c.since, c.solid, timberBridge);
      const tar = Math.max(TARRED, c.solid);
      if (c.solid < TARRED) make(`bridge-${c.id}-stone`, c.solid, Math.min(TARRED, c.until ?? Infinity), (b, x) => solidBridge(b, x, false));
      if (tar < (c.until ?? Infinity)) make(`bridge-${c.id}`, tar, c.until, solidBridge);
    }
  }
  return out;
}

/** The bridge that carries the shore road over the river's mouth, from 1934. */
const shoreBridge: SiteProp = {
  id: 'bridge-shore-road',
  since: 1934,
  build(b) {
    const c: Crossing = { id: '', at: [-195, 1.5], along: 'z', half: RIVER_HALF + 4.4, w: 8, since: 1934, wide: 8.4 };
    b.group({ at: [-195, 0, 1.5] }, () => solidBridge(b, c));
  },
};

// ------------------------------------------------------------------ the ditches of the old villages

/** The ring of three ditches round the village of 200 BC to AD 250, carried on from the gate plot's own arcs. */
export const RING = { x: 8, z: 78, radii: [55.5, 48.7, 41.9] };
const ringDitch: SiteProp = {
  id: 'moat-ring-village',
  since: -200,
  until: 250,
  build(b) {
    for (const r of RING.radii) {
      // the plot has the part within 18 m either side of the south
      const a0 = Math.asin(18 / r);
      const n = 26;
      const at = (i: number, rr: number): [number, number] => {
        const a = a0 + ((2 * Math.PI - 2 * a0) * i) / n;
        return [RING.x + rr * Math.sin(a), RING.z + rr * Math.cos(a)];
      };
      for (let i = 0; i < n; i++) {
        b.dig([at(i, r - 2.1), at(i, r + 2.1), at(i + 1, r + 2.1), at(i + 1, r - 2.1)], 1.75, { slope: 1.5, color: BED, // (edge 1 is the outer bank and edge 3 the inner: only the joins between segments are open)
          open: [0, 2] });
        const [ax, az] = at(i, r);
        const [bx, bz] = at(i + 1, r);
        b.beam([ax, WATER - 0.04, az], [bx, WATER - 0.04, bz], 2.2, 0.03, P.water, { mat: 'glass', jitter: false });
      }
    }
  },
};

/** The moat of the self-governing village, carried on from the gate plot's own ditch and round three sides. */
export const VILLAGE = { x0: -52, x1: 51, zs: [126.4, 132.6] as const, z0: 27, z1: 33.2 };
const villageMoat: SiteProp = {
  id: 'moat-village',
  since: 1380,
  until: 1612,
  build(b) {
    const { x0, x1, zs, z0, z1 } = VILLAGE;
    const w = zs[1] - zs[0];
    const dig = (r: Rect, open: number[]) => b.dig([[r.x0, r.z0], [r.x1, r.z0], [r.x1, r.z1], [r.x0, r.z1]], 1.9, { slope: 2, color: BED, open });
    dig(rect(x0, -10, zs[0], zs[1]), [1]);
    dig(rect(26, x1, zs[0], zs[1]), [3]);
    dig(rect(x0, x0 + w, z0, zs[1]), []);
    dig(rect(x1 - w, x1, z0, zs[1]), []);
    dig(rect(x0, x1, z0, z1), []);
    const y = 1.9;
    const water = (r: Rect) => sheet(b, r);
    water(rect(x0 + 1.2, -10, zs[0] + y - 0.65, zs[1] - y + 0.65));
    water(rect(26, x1 - 1.2, zs[0] + y - 0.65, zs[1] - y + 0.65));
    water(rect(x0 + 1.2, x0 + w - 1.2, z1 - 1.2, zs[0] + 1.25));
    water(rect(x1 - w + 1.2, x1 - 1.2, z1 - 1.2, zs[0] + 1.25));
    water(rect(x0 + 1.2, x1 - 1.2, z0 + 1.2, z1 - 1.2));
    // a low bank with bamboo inside it
    for (let x = x0 + w + 3; x < x1 - w; x += 7) if (Math.abs(x - 8) > 20) b.tree(b.range(4, 6), { kind: 'poplar', at: [x, 0, zs[0] - 1.6], color: mix(P.bamboo, P.leaf, 0.5) });
  },
};

export const waterProps: SiteProp[] = [
  ...CHANNELS.map(channel),
  ...BANKS.map((g, i): SiteProp => {
    const p: SiteProp = { id: `moat-banks-${i + 1}`, since: g.since, build: (b) => g.runs.forEach((r) => drawBank(b, r, g.style)) };
    if (g.until !== undefined) p.until = g.until;
    return p;
  }),
  ringDitch,
  villageMoat,
  ...bridges(),
  shoreBridge,
];
