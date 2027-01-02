import { P, mix, tint, type Builder, type SiteProp, type Vec3 } from '@ah/kit';
import { crossing, line, type P2 } from './plan';
import { LANES, VICOLI, roads } from './roads';
import { block, type Block } from './sizes';
import { Layers, frame, rng, type Fr } from './small';
import { HALF, reserve, spans } from './taken';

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
 * added storey and shutters in the nineteenth; the coloured, mended fronts of today. Round the old bridge everything
 * goes in August 1944, when the Germans mine the streets at both ends of it, and is built up again in the 1950s.
 */
const END = 2026;
type Style = 'roman' | 'hut' | 'stone' | 'plaster' | 'shutters' | 'today' | 'rubble' | 'fifties';
interface Lot {
  x: number;
  z: number;
  rotY: number;
  w: number;
  d: number;
  /** Its chance numbers. */
  k: number;
  q: number;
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
      const [wr, dr, k, q, gap, t] = [r(), r(), r(), r(), r(), r()];
      const w = (roman ? 6.5 : 4.9) + wr * 2.3;
      const [p0, p1] = [at(s), at(s + w)];
      const l = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]);
      const u: P2 = [(p1[0] - p0[0]) / l, (p1[1] - p0[1]) / l];
      // out of the street on this side (+1: to the right of its line)
      const n: P2 = [-u[1] * side, u[0] * side];
      const rotY = Math.atan2(-n[0], -n[1]);
      let done = false;
      if (gap > (o?.spare ?? 0)) for (const d of [9 + dr * 2.6, 7.6, 6]) {
        const off = half + 0.15 + d / 2;
        const [x, z] = [(p0[0] + p1[0]) / 2 + n[0] * off, (p0[1] + p1[1]) / 2 + n[1] * off];
        const b = block(x, z, w - 0.1, d, rotY);
        const from = roman ? Math.round(-180 + k * 260) : Math.round(since + q * (since > 1180 ? 60 : 130));
        const to = roman ? Math.round(440 + q * 110) : until;
        const years = spans(b, from, to, -0.35).filter(([a, c]) => c - a > 25);
        if (!years.length) continue;
        lots.push({ x, z, rotY, w, d, k, q, years, roman, tower: !roman && since < 1130 && d > 7 && t < 0.085 ? 19 + dr * 15 : 0, quarter: (x < -66 ? 0 : x < 0 ? 1 : x < 70 ? 2 : 3) + (z < 0 ? 0 : 4) + (z > 100 ? 4 : 0) });
        for (const [a, c] of years) reserve(b, a, c, 'house');
        done = true;
        break;
      }
      s += done ? w : 1.6;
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

// ------------------------------------------------------------------ what a house looks like in each age

const STONE = [P.pietraForte, tint(P.pietraForte, 0.05), mix(P.pietraForte, P.cotto, 0.35), mix(P.cotto, P.pietraForte, 0.3), P.cotto, mix(P.rubble, P.pietraForte, 0.5), mix(P.tufa, P.cotto, 0.3)];
const PLASTER = [P.intonacoOchre, P.intonacoCream, mix(P.intonacoOchre, P.intonacoCream, 0.5), mix(P.intonacoSienna, P.intonacoCream, 0.45), P.intonacoRose, mix(P.intonacoCream, P.travertine, 0.5), mix(P.intonacoRed, P.intonacoOchre, 0.55), mix(P.pinkWash, P.plaster, 0.4)];
const TILE = [P.coppi, tint(P.coppi, -0.05), mix(P.coppi, 0x8f7a62, 0.35), tint(P.coppi, 0.04), mix(P.coppi, P.cotto, 0.4)];
const SHUTTER = [P.shutterGreen, P.voletVert, 0x6b4a34, 0x3f5c4a, 0x7c7468];
const pick = <T,>(l: T[], k: number): T => l[Math.floor(k * 9973) % l.length];
const old = (c: number, by: number) => mix(c, 0x9a8a70, by);

interface Look {
  wall: number;
  trim: number;
  floors: number;
  high: number;
  roof: number;
  shutters: number | null;
  arched: boolean;
}
function look(h: Lot, style: Style): Look {
  const more = h.q < 0.4 ? 1 : 0;
  const base = 2 + (h.k < 0.5 ? 1 : 0) + (h.d > 8 && h.q > 0.78 ? 1 : 0);
  const roof = pick(TILE, h.q + 0.13);
  const plaster = pick(PLASTER, h.k + 0.31);
  switch (style) {
    case 'roman':
      return { wall: h.k < 0.4 ? mix(P.cotto, P.plaster, 0.25) : mix(P.plaster, P.intonacoOchre, h.q * 0.5), trim: P.terracottaPainted, floors: h.k < 0.34 ? 3 : h.k < 0.75 ? 2 : 1, high: 3.1, roof, shutters: null, arched: false };
    case 'stone':
      return { wall: pick(STONE, h.k), trim: tint(pick(STONE, h.k), -0.08), floors: base, high: 3.15, roof: old(roof, 0.25), shutters: null, arched: true };
    case 'plaster':
      return { wall: h.k < 0.3 ? old(pick(STONE, h.k), 0.1) : old(plaster, 0.18), trim: h.k < 0.3 ? P.pietraForte : P.pietraSerena, floors: base, high: 3.25, roof: old(roof, 0.15), shutters: null, arched: h.k < 0.3 };
    case 'shutters':
      return { wall: h.k < 0.12 ? pick(STONE, h.k) : old(plaster, 0.22), trim: P.travertine, floors: base + more, high: 3.25, roof: old(roof, 0.18), shutters: pick(SHUTTER, h.q), arched: false };
    case 'today':
      return { wall: h.k < 0.14 ? tint(pick(STONE, h.k), 0.03) : plaster, trim: P.travertine, floors: base + more, high: 3.25, roof, shutters: pick(SHUTTER, h.q), arched: false };
    default:
      return { wall: pick([P.pebbledash, 0xd8cdb2, 0xcfc4ae, mix(P.cotto, P.plaster, 0.4)], h.k), trim: P.concreteWhite, floors: base + more, high: 3.1, roof: tint(roof, 0.03), shutters: pick([0x6b5a48, 0x8a8478, 0x55654f], h.q), arched: false };
  }
}

const SHADE = P.windowDark;
/** A house between party walls: front to local +z. About a hundred triangles. */
function house(L: Layers, h: Lot, style: Style, year: number, y0: number): number {
  const f = frame(h.x, y0, h.z, h.rotY);
  const K = look(h, style);
  const [a, c] = [h.w / 2, h.d / 2];
  const top = K.floors * K.high + 0.5 + h.q * 0.5;
  const wall = L.of(K.wall);
  const face = (T: ReturnType<Layers['of']>, x0: number, x1: number, v0: number, v1: number, z: number, back = false) => {
    if (back) T.quad(f(x1, v0, z), f(x0, v0, z), f(x0, v1, z), f(x1, v1, z));
    else T.quad(f(x0, v0, z), f(x1, v0, z), f(x1, v1, z), f(x0, v1, z));
  };
  // walls, with gables, and a roof of two slopes along the street
  const rise = h.d * 0.17;
  const e = top;
  face(wall, -a, a, -0.4, e, c);
  face(wall, -a, a, -0.4, e, -c, true);
  for (const s of [1, -1]) {
    const q: Vec3[] = [f(s * a, -0.4, s * c), f(s * a, -0.4, -s * c), f(s * a, e, -s * c), f(s * a, e, s * c)];
    wall.quad(q[0], q[1], q[2], q[3]);
    wall.tri(f(s * a, e, s * c), f(s * a, e, -s * c), f(s * a, e + rise, 0));
  }
  const over = 0.5;
  const R = L.of(K.roof);
  const drop = (over * rise) / c;
  for (const s of [1, -1]) {
    R.quad(f(-s * a, e - drop + 0.12, s * (c + over)), f(s * a, e - drop + 0.12, s * (c + over)), f(s * a, e + rise + 0.12, 0), f(-s * a, e + rise + 0.12, 0));
    R.quad(f(-s * a, e - drop - 0.04, s * (c + over)), f(s * a, e - drop - 0.04, s * (c + over)), f(s * a, e - drop + 0.12, s * (c + over)), f(-s * a, e - drop + 0.12, s * (c + over)));
  }
  // the underside of the eaves
  L.of(P.oakDark).quad(f(-a, e - drop - 0.04, c + over), f(-a, e, c), f(a, e, c), f(a, e - drop - 0.04, c + over));
  const n = h.w > 6.2 && h.k > 0.3 ? 3 : 2;
  const D = L.of(SHADE);
  const T = L.of(K.trim);
  // the street door and the shop
  const door = L.of(style === 'roman' || style === 'stone' ? P.oakDark : pick([P.doorGreen, 0x5a3a26, 0x46372c], h.q));
  const shop = h.k < 0.62;
  const flip = h.q < 0.5 ? 1 : -1;
  const bx = (x: number, w: number): [number, number] => (flip > 0 ? [x, x + w] : [-x - w, -x]);
  {
    const [d0, d1] = bx(-a + 0.5, 1.15);
    face(T, d0 - 0.14, d1 + 0.14, 0, 2.55, c + 0.03);
    face(door, d0, d1, 0, 2.38, c + 0.05);
  }
  if (shop) {
    const [s0, s1] = bx(-a + 2.2, Math.min(2.5, h.w - 2.8));
    face(T, s0 - 0.16, s1 + 0.16, 0, 2.75, c + 0.03);
    if (style === 'roman' || style === 'stone' || style === 'plaster') {
      // a shop open to the street, with its counter of masonry
      face(L.of(0x2e2620), s0, s1, 0, 2.55, c + 0.05);
      L.box(style === 'roman' ? P.plaster : K.trim, f, s0, s0 + (s1 - s0) * 0.6, 0, 0.9, c + 0.02, c + 0.32);
      if (K.arched) {
        const m = (s0 + s1) / 2;
        L.of(0x2e2620).tri(f(s0, 2.55, c + 0.05), f(s1, 2.55, c + 0.05), f(m, 3.05, c + 0.05));
      }
    } else face(D, s0, s1, 0.35, 2.5, c + 0.05);
    if (year >= 1900 && h.q > 0.35) {
      const A = L.of(pick([0xb0503c, 0x3f6b52, 0xd8c9a0, 0x7a2f2c, 0x35506b], h.k));
      A.quad(f(s0 - 0.2, 2.65, c + 0.06), f(s0 - 0.2, 2.25, c + 1), f(s1 + 0.2, 2.25, c + 1), f(s1 + 0.2, 2.65, c + 0.06));
      A.quad(f(s0 - 0.2, 2.25, c + 1), f(s0 - 0.2, 2.65, c + 0.06), f(s1 + 0.2, 2.65, c + 0.06), f(s1 + 0.2, 2.25, c + 1));
    }
  } else {
    const [s0, s1] = bx(-a + 2.8, 0.8);
    face(T, s0 - 0.1, s1 + 0.1, 1.2, 2.2, c + 0.03);
    face(D, s0, s1, 1.3, 2.1, c + 0.05);
  }
  // the windows
  const S = K.shutters === null ? null : L.of(K.shutters);
  const small = style === 'stone' || style === 'roman';
  const [ww, wh] = small ? [0.72, 1.15] : [0.92, 1.55];
  for (let i = 1; i < K.floors; i++) {
    const last = i === K.floors - 1 && !small;
    const v = 0.5 + i * K.high + 0.75;
    const hh = last ? wh * 0.72 : wh;
    for (let j = 0; j < n; j++) {
      const m = -a + (h.w * (j + 0.5)) / n;
      face(T, m - ww / 2 - 0.11, m + ww / 2 + 0.11, v - 0.12, v + hh + 0.1, c + 0.02);
      face(D, m - ww / 2, m + ww / 2, v, v + hh, c + 0.04);
      if (K.arched) D.tri(f(m - ww / 2, v + hh, c + 0.04), f(m + ww / 2, v + hh, c + 0.04), f(m, v + hh + 0.34, c + 0.04));
      if (S) {
        if ((h.k * 31 + i * 0.37 + j * 0.71) % 1 < 0.3) face(S, m - ww / 2, m + ww / 2, v, v + hh, c + 0.07);
        else for (const s of [-1, 1]) face(S, Math.min(m + (s * ww) / 2, m + s * ww * 0.95), Math.max(m + (s * ww) / 2, m + s * ww * 0.95), v, v + hh, c + 0.08);
      }
    }
    for (let j = 0; j < 2; j++) {
      const m = -a + (h.w * (j + 0.5)) / 2;
      face(D, m - 0.4, m + 0.4, v, v + hh * 0.85, -c - 0.03, true);
    }
  }
  // a string course or a balcony on the better fronts
  if (!small && h.k > 0.74) L.box(K.trim, f, -a, a, 0.5 + K.high - 0.1, 0.5 + K.high + 0.08, c, c + 0.12);
  if ((style === 'shutters' || style === 'today' || style === 'fifties') && h.k > 0.45 && h.k < 0.6 && K.floors > 2) {
    const m = -a + (h.w * 0.5) / n;
    const v = 0.5 + K.high + 0.68;
    L.box(K.trim, f, m - 1, m + 1, v - 0.14, v, c, c + 0.8);
    L.box(P.castIron, f, m - 1, m + 1, v + 0.86, v + 0.93, c + 0.74, c + 0.8);
    for (let i = 0; i <= 5; i++) face(L.of(P.castIron), m - 1 + i * 0.4 - 0.025, m - 1 + i * 0.4 + 0.025, v, v + 0.9, c + 0.78);
  }
  if (style !== 'roman' && h.q > 0.3) L.box(tint(K.wall, -0.06), f, a * 0.3, a * 0.3 + 0.55, e + 0.2, e + rise + 1, -c * 0.35, -c * 0.35 + 0.55);
  if (year >= 1957 && h.k > 0.4) {
    // television comes in 1954
    L.box(P.steel, f, -a * 0.4, -a * 0.4 + 0.05, e, e + rise + 2.6, 0, 0.05);
    for (const v of [2.1, 2.5]) L.box(P.steel, f, -a * 0.4 - 0.5, -a * 0.4 + 0.55, e + rise + v, e + rise + v + 0.04, 0, 0.05);
  }
  return top;
}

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
const AGES: [number, Style][] = [[960, 'stone'], [1235, 'stone'], [1300, 'stone'], [1425, 'stone'], [1530, 'plaster'], [1655, 'plaster'], [1775, 'shutters'], [1862, 'shutters'], [1905, 'shutters'], [1957, 'shutters'], [1986, 'today']];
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
 * century they have no kerb, and the engine draws only their middle.
 */
const OLD_STREETS: [string, number][] = [
  ...['cardo', 'decumanus-west', 'decumanus-east', 'via-roma'].map((id): [string, number] => [id, 5.3]),
  ...['via-dei-mulini', 'via-dei-mulini-2', 'via-del-mercato', 'kardo-west', 'kardo-west-2', 'kardo-east', 'kardo-east-2', 'decumanus-north', 'decumanus-south'].map((id): [string, number] => [id, 4]),
];
function alleys(b: Builder, ground: (x: number, z: number) => number, year: number): void {
  const L = new Layers();
  const ribbon = (color: number, l: P2[], half: number, up: number) => {
    const T = L.of(color);
    const pts = line((x, z) => ({ x, z }), l, 6);
    const edge = pts.map(([x, z], i): [Vec3, Vec3] => {
      const [p, q] = [pts[Math.max(0, i - 1)], pts[Math.min(pts.length - 1, i + 1)]];
      const d = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const [nx, nz] = [(-(q[1] - p[1]) / d) * half, ((q[0] - p[0]) / d) * half];
      return [[x + nx, ground(x, z) + up, z + nz], [x - nx, ground(x, z) + up, z - nz]];
    });
    for (let i = 0; i + 1 < edge.length; i++) T.quad(edge[i][0], edge[i + 1][0], edge[i + 1][1], edge[i][1]);
  };
  const flags = year < 560 ? mix(P.travertine, P.cobble, 0.55) : year < 1000 ? mix(P.earth, P.gravel, 0.3) : year < 1300 ? mix(P.earth, P.cobble, 0.55) : year < 1750 ? mix(P.cobble, P.pietraForte, 0.25) : mix(P.pietraSerena, P.cobble, 0.5);
  for (const [id, l] of Object.entries(LANES)) {
    if (l.since > year || (l.until ?? END) <= year) continue;
    if (VICOLI[id]) ribbon(flags, l.pts, 1.6, 0.085);
    else if (year < 1750) ribbon(flags, l.pts, 3.95, 0.045);
  }
  if (year < 1750) for (const [id, half] of OLD_STREETS) {
    const q = roads.find((v) => v.id === id)!;
    if ((id !== 'via-roma' || year >= 1180) && (q.since ?? -900) <= year && (q.until ?? END) > year) ribbon(flags, q.pts as P2[], half, 0.045);
  }
  L.add(b);
}

export const fabricProps: SiteProp[] = [
  ...[-190, 560, 1020, 1090, 1180, 1300, 1750].map((since, i, all): SiteProp => ({ id: `paving-${since}`, since, until: all[i + 1], build: (b, g) => alleys(b, g, since) })),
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
          house(L, h, style, g.from, y);
          if (h.tower && g.from >= 1060 && style !== 'fifties') tower(L, h, g.from, y);
        }
        b.collider(h.w - 0.1, h.d - 0.1, { at: [h.x, y, h.z], rotY: h.rotY });
      }
      L.add(b);
    },
  })),
];
export const fabricLots = lots;
