import { P, mix, tint, type Builder, type SiteProp, type Vec3 } from '@ah/kit';
import { crossing, line, type P2 } from './plan';
import { LANES, VICOLI, roads } from './roads';
import { block, type Block } from './sizes';
import { TILE, eaves, house, old, pick, type Beside, type HouseLot, type Style } from './house';
import { Layers, frame, rng, type Fr } from './small';
import { HALF, free, reserve, spans } from './taken';

/*
 * The houses between the houses.
 *
 * An old Italian town is not a set of buildings but one: wall against wall along every street, five or six metres to a
 * front, as deep as the block allows. The plots (plots.ts) are the buildings that can be opened and read about; here
 * the street fronts between them are filled. Along each side of each street narrow lots are set out one after another
 * wherever the ground is free, and each lot is built on, altered and raised through the ages and given up when a plot,
 * a street or a square takes its ground. A lot has its own years, so the town thickens and thins a house at a time.
 *
 * Shops and flats of the Roman colony until the fifth century; huts and mended ruins on some of the ground until about
 * 1000; stone and brick houses and family towers from the eleventh century; plastered fronts from the sixteenth; an
 * added storey and shutters in the nineteenth; the coloured, mended fronts of today (house.ts). Round the old bridge everything
 * goes in August 1944, when the Germans mine the streets at both ends of it, and is built up again in the 1950s.
 */
const END = 2026;
interface Lot extends HouseLot {
  years: [number, number][];
  roman: boolean;
  /** A family tower stands on it. */
  tower: number;
  quarter: number;
}
const lots: Lot[] = [];
const r = rng(7103);
const OLD = crossing(0);
/** Distance from the old bridge's ends, where the mines of 1944 were laid. */
const mined = (x: number, z: number) => Math.min(...OLD.ends.map(([u, v]) => Math.hypot(x - u, z - v))) < 44;

/** Set lots out along both sides of a street. */
function row(pts: P2[], half: number, since: number, until: number, roman: boolean, o?: { sides?: (1 | -1)[]; from?: number; to?: number; spare?: number }): void {
  const seg: { a: P2; u: P2; len: number; s: number }[] = [];
  let long = 0;
  for (let i = 0; i + 1 < pts.length; i++) {
    const len = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
    seg.push({ a: pts[i], u: [(pts[i + 1][0] - pts[i][0]) / len, (pts[i + 1][1] - pts[i][1]) / len], len, s: long });
    long += len;
  }
  const at = (s: number): P2 => {
    const g = seg.find((q) => s <= q.s + q.len) ?? seg[seg.length - 1];
    return [g.a[0] + g.u[0] * (s - g.s), g.a[1] + g.u[1] * (s - g.s)];
  };
  for (const side of o?.sides ?? ([1, -1] as const)) {
    for (let s = (o?.from ?? 0) + 0.5; s < Math.min(long, o?.to ?? long) - 4.5; ) {
      const [wr, dr, k, q, gap, lord] = [r(), r(), r(), r(), r(), r()];
      const wide = (roman ? 6.5 : 4.9) + wr * 2.3;
      const [p0, p1] = [at(s), at(s + wide)];
      const l = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]);
      const u: P2 = [(p1[0] - p0[0]) / l, (p1[1] - p0[1]) / l];
      // out of the street on this side (+1: to the right of its line)
      const n: P2 = [-u[1] * side, u[0] * side];
      const rotY = Math.atan2(-n[0], -n[1]);
      let done = 0;
      // (a narrow front where a wide one does not fit)
      if (gap > (o?.spare ?? 0)) for (const [w, d] of [[wide, 9 + dr * 2.6], [wide, 7.6], [4.4, 8.4], [wide, 6], [4.2, 6]]) {
        const off = half + 0.15 + d / 2;
        const t = w / 2 / wide;
        const [x, z] = [p0[0] + (p1[0] - p0[0]) * t + n[0] * off, p0[1] + (p1[1] - p0[1]) * t + n[1] * off];
        const b = block(x, z, w - 0.1, d, rotY);
        const from = roman ? Math.round(-180 + k * 260) : Math.round(since + q * (since > 1180 ? 60 : 130));
        const to = roman ? Math.round(440 + q * 110) : until;
        // clear of every building, eaves and balconies too; over the edge of a pavement, or against each other, houses may be a hand's breadth out of true
        const years = spans(b, from, to, 0.5, ['road', 'house', 'square'])
          .flatMap(([a, c]) => spans(b, a, c, -0.15, ['plot', 'wall', 'thing']))
          .filter(([a, c]) => c - a > 25);
        if (!years.length) continue;
        lots.push({ n: lots.length, x, z, rotY, w, d, k, q, half, years, roman, tower: !roman && since < 1130 && d > 7 && lord < 0.085 ? 19 + dr * 15 : 0, quarter: (x < -66 ? 0 : x < 0 ? 1 : x < 70 ? 2 : 3) + (z < 0 ? 0 : 4) + (z > 100 ? 4 : 0) });
        for (const [a, c] of years) reserve(b, a, c, 'house');
        done = w;
        break;
      }
      s += done || 1.6;
    }
  }
}
const street = (id: string) => roads.find((v) => v.id === id)!.pts as P2[];
// the Roman colony first, on its own ground
for (const id of ['cardo', 'decumanus-west', 'decumanus-east']) row(street(id), HALF.main, -190, 560, true, { spare: 0.05 });
for (const id of ['kardo-west', 'kardo-west-2', 'kardo-east', 'kardo-east-2', 'decumanus-north', 'decumanus-south']) row(street(id), HALF.lane, -190, 560, true, { spare: 0.14 });
// then the medieval town: the two old streets, and the lanes in the order in which they fill
row(street('cardo'), HALF.main, 960, END, false);
row(street('decumanus-west'), HALF.main, 970, END, false);
row(street('decumanus-east'), HALF.main, 980, END, false);
row(street('via-dei-mulini'), HALF.lane, 1010, END, false);
row(street('via-dei-mulini-2'), HALF.lane, 1040, END, false);
row(street('via-del-mercato'), HALF.lane, 1040, END, false);
for (const [id, l] of Object.entries(LANES)) row(l.pts, VICOLI[id] ? 1.65 : HALF.lane, l.since, l.until ?? END, false, { spare: l.since > 1100 ? 0.05 : 0.02 });
// the suburb at the south end of the bridge, and the few houses outside the other gates
row(street('old-south-road'), HALF.main, 1215, 1864, false, { to: 62, spare: 0.06 });
row(street('via-roma'), HALF.main, 1215, END, false, { spare: 0.06 });
row(street('decumanus-west-road'), HALF.main, 1240, END, false, { from: 30, to: 92, spare: 0.34 });
row(street('decumanus-east-road'), HALF.main, 1250, END, false, { from: 34, to: 76, spare: 0.3 });

// ------------------------------------------------------------------ towers, ruins and huts

const SHADE = P.windowDark;
/** A family tower: whole from the twelfth century, and cut down to the roofs (by order of the commune, or for fear of it falling) after 1290 but for a few. */
function tower(L: Layers, h: Lot, year: number, y0: number): void {
  const f = frame(h.x, y0, h.z, h.rotY);
  const a = Math.min(h.w, 6) / 2;
  const keep = h.q > 0.62;
  const high = year < 1300 || keep ? h.tower : Math.min(h.tower, 15.5 + h.q * 3);
  const c = pick([P.pietraForte, mix(P.pietraForte, P.rubble, 0.5), mix(P.cotto, P.pietraForte, 0.4)], h.k);
  const z0 = h.d / 2 - a * 2;
  const z1 = h.d / 2 + 0.02;
  L.box(c, f, -a, a, -0.4, high, z0, z1);
  L.box(tint(c, -0.08), f, -a - 0.12, a + 0.12, high, high + 0.4, z0 - 0.12, z1 + 0.12);
  if (year < 1420 && high === h.tower) for (const [u, v] of [[-1, 0], [1, 0], [0, 0], [-1, 1], [1, 1], [0, 1], [-1, 2], [1, 2], [0, 2]]) {
    if (u === 0 && v === 1) continue;
    const [mx, mz] = [u * (a - 0.35), z0 + 0.35 + v * (a - 0.35)];
    L.box(c, f, mx - 0.4, mx + 0.4, high + 0.4, high + 1.5, mz - 0.4, mz + 0.4);
  } else {
    const R = L.of(pick(TILE, h.k));
    const m = (z0 + z1) / 2;
    const p: Vec3[] = [f(-a - 0.3, high + 0.4, z1 + 0.3), f(a + 0.3, high + 0.4, z1 + 0.3), f(a + 0.3, high + 0.4, z0 - 0.3), f(-a - 0.3, high + 0.4, z0 - 0.3)];
    for (let i = 0; i < 4; i++) R.tri(p[i], p[(i + 1) % 4], f(0, high + 1.7, m));
  }
  const D = L.of(SHADE);
  for (let v = 5.2; v < high - 2; v += 4.1) for (const s of [1, -1]) {
    const z = s > 0 ? z1 + 0.03 : z0 - 0.03;
    D.quad(f(-0.3 * s, v, z), f(0.3 * s, v, z), f(0.3 * s, v + 1.1, z), f(-0.3 * s, v + 1.1, z));
  }
  for (const s of [1, -1]) D.quad(f(s * (a + 0.03), high - 3, (z0 + z1) / 2 + 0.3 * s), f(s * (a + 0.03), high - 3, (z0 + z1) / 2 - 0.3 * s), f(s * (a + 0.03), high - 1.8, (z0 + z1) / 2 - 0.3 * s), f(s * (a + 0.03), high - 1.8, (z0 + z1) / 2 + 0.3 * s));
  face0(L.of(P.oakDark), f, -0.55, 0.55, 0, 2.2, z1 + 0.04);
}
const face0 = (T: ReturnType<Layers['of']>, f: Fr, x0: number, x1: number, v0: number, v1: number, z: number) => T.quad(f(x0, v0, z), f(x1, v0, z), f(x1, v1, z), f(x0, v1, z));

/** What is left where a house has fallen: stumps of wall and a heap, and now and then a hut built against them. */
function ruin(L: Layers, h: Lot, y0: number, hut: boolean, wall: number): void {
  const f = frame(h.x, y0, h.z, h.rotY);
  const [a, c] = [h.w / 2, h.d / 2];
  if (hut) {
    const [w, d] = [a * 0.8, c * 0.62];
    L.box(P.daub, f, -w, w, -0.2, 2, -d, d);
    const T = L.of(h.k < 0.5 ? P.thatchOld : P.shingle);
    for (const s of [1, -1]) {
      T.quad(f(-s * (w + 0.4), 1.8, s * (d + 0.5)), f(s * (w + 0.4), 1.8, s * (d + 0.5)), f(s * (w + 0.4), 4.1, 0), f(-s * (w + 0.4), 4.1, 0));
      L.of(P.daub).tri(f(s * w, 2, s * d), f(s * w, 2, -s * d), f(s * w, 3.9, 0));
    }
    face0(L.of(P.oakDark), f, -0.45, 0.45, 0, 1.7, d + 0.03);
    return;
  }
  L.box(wall, f, -a, a, -0.2, 0.7 + h.k * 1.6, -c, -c + 0.45);
  L.box(tint(wall, -0.04), f, -a, -a + 0.45, -0.2, 1 + h.q * 2.6, -c, c * 0.5);
  L.box(wall, f, a - 0.45, a, -0.2, 0.5 + h.k, -c * 0.4, c);
  L.heap(old(wall, 0.4), f, a * 0.1, c * 0.1, [[Math.min(a, 2.4), 0], [1.5, 0.5], [0.5, 0.85], [0, 0.9]], 7, 0.8);
}

// ------------------------------------------------------------------ the props

/** The ages of the fronts. Each quarter turns to the next a few years after its neighbour. */
const AGES: [number, Style][] = [[960, 'stone'], [1235, 'stone'], [1300, 'stone'], [1425, 'stone'], [1530, 'plaster'], [1655, 'baroque'], [1775, 'shutters'], [1862, 'shutters'], [1905, 'shutters'], [1957, 'shutters'], [1986, 'today']];
interface Piece {
  lot: Lot;
  style: Style;
  hut?: boolean;
}
const groups = new Map<string, { from: number; to: number; list: Piece[] }>();
const add = (q: number, from: number, to: number, p: Piece) => {
  if (to <= from) return;
  const k = `${q}:${from}:${to}`;
  const g = groups.get(k);
  if (g) g.list.push(p);
  else groups.set(k, { from, to, list: [p] });
};
/** Years are gathered into steps, so that houses of a quarter that go up within a decade or so go up together. */
const step = (y: number, by: number) => (y >= END ? END : Math.round(y / by) * by);
for (const h of lots) {
  const turn = h.quarter * 5;
  for (const [a, c] of h.years) {
    if (h.roman) {
      const [from, to] = [step(a, 70) + (h.quarter % 4) * 12, step(c, 60) + (h.quarter % 4) * 9];
      add(h.quarter, Math.max(from, a), Math.min(to, c), { lot: h, style: 'roman' });
      continue;
    }
    let from = Math.max(a, step(a, 30) + (h.quarter % 6) * 4);
    const ages: [number, Style][] = AGES.map(([y, s]) => [y + turn * (y > 1900 ? 0.4 : 1), s]);
    const cut = (until: number, style?: Style) => {
      for (let i = 0; i < ages.length; i++) {
        const [s, e] = [Math.max(from, i ? ages[i][0] : -Infinity), Math.min(until, ages[i + 1]?.[0] ?? Infinity)];
        if (e > s) add(h.quarter, Math.round(s), Math.round(e), { lot: h, style: style ?? ages[i][1] });
      }
      from = until;
    };
    if (mined(h.x, h.z) && from < 1944 && c > 1952) {
      cut(1944);
      add(h.quarter, 1944, 1949 + (h.k > 0.5 ? 3 : 0), { lot: h, style: 'rubble' });
      from = 1949 + (h.k > 0.5 ? 3 : 0);
      cut(c, 'fifties');
    } else cut(c);
  }
}
// the thin town of the early Middle Ages: on some of the ground of the Roman houses a hut, on some a ruin
for (const h of lots) if (h.roman && h.q > 0.3) {
  const from = Math.max(...h.years.map((y) => y[1]));
  const b: Block = block(h.x, h.z, h.w - 0.4, h.d - 0.4, h.rotY);
  for (const [a, c] of spans(b, from, Math.round(1010 + h.k * 60), 0)) {
    const to = Math.min(c, Math.min(...lots.filter((o) => !o.roman && Math.hypot(o.x - h.x, o.z - h.z) < 11).map((o) => o.years[0][0]), 1100));
    if (to - a <= 30) continue;
    reserve(b, a, to, 'house');
    add(h.quarter, Math.max(a, step(a, 50)), Math.min(to, step(to, 60)), { lot: h, style: h.q > 0.62 ? 'hut' : 'rubble', hut: h.q > 0.62 });
  }
}

/**
 * Paving of the alleys, and of the old streets from house wall to house wall: until the pavements of the eighteenth
 * century they have no kerb, and the engine draws only their middle. (It runs on a little under the house walls, for
 * the fronts that stand back.)
 */
/** The asphalt of the old streets is taken up again when they are closed to cars, and stone laid. */
const FOOT = 1992;
const OLD_STREETS: [string, number][] = [
  ...['cardo', 'decumanus-west', 'decumanus-east', 'via-roma'].map((id): [string, number] => [id, 5.3]),
  ...['borgo-san-jacopo-2', 'via-dei-mulini', 'via-dei-mulini-2', 'via-del-mercato', 'kardo-west', 'kardo-west-2', 'kardo-east', 'kardo-east-2', 'decumanus-north', 'decumanus-south'].map((id): [string, number] => [id, 4.25]),
];
/** The streets of the old town, whose paving runs to the walls: no garden comes nearer than that. */
export const PAVED = new Set([...OLD_STREETS.map(([id]) => id), ...Object.keys(LANES)]);
const STONE = new Set([...PAVED].filter((id) => id !== 'via-roma' && !VICOLI[id]));
/** What the streets closed to cars are laid with. (A second sheet of stone over the asphalt would show through it from afar.) */
export const surface = (id: string, year: number): 'setts' | undefined => (year >= FOOT && STONE.has(id) ? 'setts' : undefined);
/** How far from its middle a street's pavement reaches, in the ages that have pavements (`STREET_STYLES` of the engine). */
function kerbed(id: string, main: boolean, year: number): number {
  if (year < 1750) return 0;
  const [m, l] = year < 1900 || surface(id, year) ? [4.8, 3.7] : year < 1945 ? [5, 3.9] : [5.2, 4.2];
  return main ? m : l;
}
function alleys(b: Builder, ground: (x: number, z: number) => number, year: number, to: number): void {
  const L = new Layers();
  const ribbon = (color: number, l: P2[], half: number, up: number, off = 0) => {
    const T = L.of(color);
    const pts = line((x, z) => ({ x, z }), l, 6);
    const edge = pts.map(([x, z], i): [Vec3, Vec3] => {
      const [p, q] = [pts[Math.max(0, i - 1)], pts[Math.min(pts.length - 1, i + 1)]];
      const d = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const [ux, uz] = [-(q[1] - p[1]) / d, (q[0] - p[0]) / d];
      const at = (o: number): Vec3 => [x + ux * o, ground(x, z) + up, z + uz * o];
      return [at(off + half), at(off - half)];
    });
    for (let i = 0; i + 1 < edge.length; i++) T.quad(edge[i][0], edge[i + 1][0], edge[i + 1][1], edge[i][1]);
  };
  /** From house wall to house wall, or from the pavement to the walls where there is one. */
  const paving = (l: P2[], half: number, kerb: number) => {
    if (!kerb) ribbon(flags, l, half, 0.045);
    else if (half > kerb) for (const s of [1, -1]) ribbon(flags, l, (half - kerb) / 2 + 0.02, 0.045, (s * (half + kerb)) / 2);
  };
  /** In the streets of stone, a gutter down the middle and, in the main ones, two lines of paler stone. */
  const gutters = (l: P2[], half: number) => {
    if (half > 3) for (const o of [half - 0.5, 0.5 - half]) ribbon(mix(P.travertine, P.pietraSerena, 0.3), l, 0.14, 0.112, o);
    ribbon(mix(P.pietraSerena, 0x5c5a55, 0.35), l, 0.12, 0.112);
  };
  /** The corners left between the paving and a house that stands askew to its street are paved as well, where nothing else is. */
  const aprons = (l: P2[], h0: number, h1: number) => {
    for (let i = 0; i + 1 < l.length; i++) {
      const [p, q] = [l[i], l[i + 1]];
      const d = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const [ux, uz] = [(q[0] - p[0]) / d, (q[1] - p[1]) / d];
      const n = Math.max(1, Math.round(d / 2));
      for (let j = 0; j < n; j++) for (const s of [1, -1]) for (const o of [h0 + (h1 - h0) * 0.25, h0 + (h1 - h0) * 0.75]) {
        const t = ((j + 0.5) * d) / n;
        const [x, z] = [p[0] + ux * t - uz * o * s, p[1] + uz * t + ux * o * s];
        const [a, c] = [d / n / 2 + 0.05, (h1 - h0) / 4 + 0.05];
        if (!free(block(x, z, a * 2, c * 2, Math.atan2(-uz, ux)), year, to, 0.05, ['road', 'square'])) continue;
        const at = (e: number, v: number): Vec3 => [x + ux * a * e - uz * c * v, ground(x, z) + 0.045, z + uz * a * e + ux * c * v];
        L.of(flags).quad(at(-1, 1), at(1, 1), at(1, -1), at(-1, -1));
      }
    }
  };
  const flags = year < 560 ? mix(P.travertine, P.cobble, 0.55) : year < 1000 ? mix(P.earth, P.gravel, 0.3) : year < 1300 ? mix(P.earth, P.cobble, 0.55) : year < 1750 ? mix(P.cobble, P.pietraForte, 0.25) : mix(P.pietraSerena, P.cobble, 0.5);
  for (const [id, l] of Object.entries(LANES)) {
    // (the suburb's street as `roads.ts` has it: the houses on the avenue cut off its first stretch in 1884)
    if (l.since > year || (id === 'borgo-san-jacopo' ? 1884 : l.until ?? END) <= year) continue;
    if (VICOLI[id]) {
      ribbon(flags, l.pts, 1.6, 0.085);
      aprons(l.pts, 1.6, 3.4);
    } else {
      paving(l.pts, 4.25, kerbed(id, false, year));
      aprons(l.pts, 4.25, 6.4);
      if (surface(id, year)) gutters(l.pts, 2.1);
    }
  }
  for (const [id, half] of OLD_STREETS) {
    const q = roads.find((v) => v.id === id)!;
    if ((id !== 'via-roma' || year >= 1180) && (q.since ?? -900) <= year && (q.until ?? END) > year) {
      if (surface(id, year)) gutters(q.pts as P2[], half > 5 ? 3.2 : 2.1);
      paving(q.pts as P2[], half, kerbed(id, half > 5, year));
      aprons(q.pts as P2[], half, half + 2.2);
    }
  }
  // (up to the bridge, whose first arch stands a little back from the street's end)
  if (year < 550 || year >= 1090) for (const [z0, z1] of [[76.5, 80.6], [112.4, 117]]) ribbon(z0 > 100 && year < 1180 ? mix(P.earth, P.gravel, 0.3) : flags, [[0, z0], [0, z1]], 4, 0.055);
  L.add(b);
}

const pieces = [...groups.values()].flatMap((g) => g.list.map((p) => ({ ...p, from: g.from, to: g.to })));
/** What stands against a house on either side and across its street. */
function beside(h: Lot, from: number, to: number): Beside {
  const mid = (from + Math.min(to, 2030)) / 2;
  const at = (u: number, v: number, year: number): number => {
    const [x, z] = [h.x + Math.cos(h.rotY) * u + Math.sin(h.rotY) * v, h.z - Math.sin(h.rotY) * u + Math.cos(h.rotY) * v];
    for (const p of pieces) {
      if (p.from > year || p.to <= year || p.lot === h) continue;
      const [dx, dz] = [x - p.lot.x, z - p.lot.z];
      const [c, s] = [Math.cos(p.lot.rotY), Math.sin(p.lot.rotY)];
      if (Math.abs(dx * c - dz * s) < p.lot.w / 2 && Math.abs(dx * s + dz * c) < p.lot.d / 2) return p.style === 'hut' || p.style === 'rubble' ? 2 : eaves(p.lot, p.style) + p.lot.d * 0.15;
    }
    // (a building of the plan: what is higher than its lower floors may have light)
    return free(block(x, z, 0.8, h.d * 0.6, h.rotY), from, to, 0, ['road', 'square', 'garden', 'house']) ? 0 : h.roman ? 3.4 : 7.2;
  };
  // (where a neighbour comes only later its wall has windows until then)
  const side = (s: number) => Math.min(...[from + 1, mid].map((year) => Math.max(at(s * (h.w / 2 + 0.6), h.d * 0.2, year), at(s * (h.w / 2 + 0.6), -h.d * 0.25, year))));
  return { left: side(-1), right: side(1), across: at(h.w * 0.2, h.d / 2 + h.half * 2 + 0.8, from + 1) > 7 };
}

export const fabricProps: SiteProp[] = [
  ...[-190, 560, 1020, 1090, 1180, 1300, 1750, 1885, 1900, 1925, 1945, FOOT].map((since, i, all): SiteProp => ({ id: `paving-${since}`, since, until: all[i + 1], build: (b, g) => alleys(b, g, since, all[i + 1] ?? END) })),
  ...[...groups.entries()].sort((a, b) => a[1].from - b[1].from).map(([id, g]): SiteProp => ({
    id: `houses-${id.replace(/:/g, '-')}`,
    since: g.from,
    until: g.to >= END ? undefined : g.to,
    solid: true,
    build(b, ground) {
      const L = new Layers();
      for (const { lot: h, style, hut } of g.list) {
        const y = ground(h.x, h.z);
        if (style === 'rubble' || style === 'hut') ruin(L, h, y, !!hut, g.from > 1900 ? mix(P.plaster, P.cotto, 0.4) : mix(P.cotto, P.rubble, 0.5));
        else {
          house(L, h, style, g.from, y, beside(h, g.from, g.to));
          if (h.tower && g.from >= 1060 && style !== 'fifties') tower(L, h, g.from, y);
        }
        b.collider(h.w - 0.1, h.d - 0.1, { at: [h.x, y, h.z], rotY: h.rotY });
      }
      L.add(b);
    },
  })),
];
export const fabricLots = lots;
