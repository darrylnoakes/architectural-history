import { P, busStop, footbridge, lamp, marketStalls, riverBoat, weir, type Builder, type Road, type SiteProp, type Vec3 } from '@ah/kit';
import './country';
import { along, beside, lengthOf, nearest } from './lines';
import { RIVER, field, type P2 } from './plan';
import { BOULEVARD_DE_LA_GARE, GRAND_PLACE, MARKET_PLACE, NEW_PARIS, ROUTE_DE_FLANDRE, ROUTE_DE_REIMS_EST, ROUTE_OUEST, RUE_DES_FILATURES, STATION_SQUARE, AVENUE_DE_L_EUROPE, roads } from './roads';
import { block } from './sizes';
import { Layers, PAINT, cart, coach, folk, frame, lowCar, rng, van, type Lie } from './small';
import { RUNS } from './fabric';
import { HALF, free, hits, take } from './taken';

/*
 * What moves and what stands about: carts, carriages and cars, people, market days, street lamps, and the works and boats
 * on the water. The lamps are oil lanterns from about 1780, gas from 1845 and electric from the 1950s.
 */
const END = Infinity;
const standing = (r: Road, y: number) => (r.since ?? -Infinity) <= y && (r.until ?? Infinity) > y;
/** Places along the streets of a year, clear of the crossings. */
function places(from: number, to: number, gap: number, seed: number, edge: (r: Road) => number, o: { kinds?: Road['kind'][]; clear?: number; within?: number } = {}): { x: number; z: number; rotY: number; r: number }[] {
  const out: { x: number; z: number; rotY: number; r: number }[] = [];
  const now = roads.filter((r) => standing(r, from) && standing(r, Math.min(to - 1, 2024)) && r.kind !== 'path');
  const r = rng(seed);
  for (const road of now) {
    if (o.kinds && !o.kinds.includes(road.kind)) continue;
    const pts = road.pts as P2[];
    const len = lengthOf(pts);
    for (let s = gap * (0.3 + r() * 0.3), i = 0; s < len - 4; s += gap * (0.75 + r() * 0.5), i++) {
      const side = i % 2 ? 1 : -1;
      const p = beside(pts, s, side, edge(road));
      const keep = r();
      if (Math.hypot(p.x - 10, p.z - 20) > (o.within ?? 420)) continue;
      if (now.some((q) => q !== road && nearest(q.pts as P2[], p.x, p.z).d < (o.clear ?? 8) && nearest(q.pts as P2[], p.x, p.z).d > 0)) continue;
      if (hits(block(p.x, p.z, 3, 3, 0), from, to, 0, (t) => t.what !== 'plot' && t.what !== 'wall')) continue;
      const a = along(pts, s);
      // (everyone keeps to the right: on that side of the line they run the way it runs)
      out.push({ x: p.x, z: p.z, rotY: Math.atan2(a.dx * side, a.dz * side), r: keep });
    }
  }
  return out;
}
const driving = (r: Road): number => (r.kind === 'main' ? 1.9 : 1.3);
const parked = (r: Road): number => (r.kind === 'main' ? 2.5 : 1.6);

// ------------------------------------------------------------------ traffic

const LOADS = [0xb3a75f, 0x8a6f4d, 0xcbb898, 0x7d6a4a, 0xb9a58a, null];
const traffic = (id: string, from: number, to: number, gap: number, draw: (L: Layers, f: ReturnType<typeof frame>, k: number, q: () => number) => void, edge = driving, kinds?: Road['kind'][]): SiteProp => {
  const spots = places(from, to, gap, from + 17, edge, { kinds });
  return {
    id,
    since: from,
    ...(to < END ? { until: to } : {}),
    solid: true,
    build(b: Builder, g: Lie) {
      const L = new Layers();
      const q = rng(from);
      for (const s of spots) {
        draw(L, frame(s.x, g(s.x, s.z), s.z, s.rotY), s.r, q);
        b.collider(1.7, 3.8, { at: [s.x, 0, s.z], rotY: s.rotY });
      }
      L.add(b);
    },
  };
};
const paint = (age: keyof typeof PAINT, k: number) => PAINT[age][Math.floor(k * 977) % PAINT[age].length];
const carts = (L: Layers, f: ReturnType<typeof frame>, k: number) => cart(L, f, LOADS[Math.floor(k * 601) % LOADS.length], k < 0.4 ? 0x8a7a66 : 0x6b4a33);
const movement: SiteProp[] = [
  traffic('carts-roman', -30, 272, 130, carts),
  traffic('carts-early-medieval', 540, 1100, 200, carts),
  traffic('carts-medieval', 1130, 1520, 120, carts),
  traffic('carts-early-modern', 1524, 1755, 110, carts),
  traffic('carts-and-coaches', 1758, 1846, 105, (L, f, k) => (k < 0.35 ? coach(L, f, [0x4a2f2a, 0x2f4a3c, 0x6d5a2a][Math.floor(k * 300) % 3], k < 0.12 ? 3.4 : 2.2) : carts(L, f, k))),
  traffic('carts-and-cabs', 1850, 1908, 82, (L, f, k) => (k < 0.45 ? coach(L, f, [0x26221f, 0x2b2f3a, 0x3a2622][Math.floor(k * 300) % 3], 2.1) : carts(L, f, k))),
  traffic('cars-and-carts', 1910, 1942, 78, (L, f, k) => (k < 0.5 ? lowCar(L, f, paint('twenties', k), 'twenties') : k < 0.62 ? van(L, f, 0x3a3532, 0x6d5a42) : carts(L, f, k))),
  traffic('cars-1950s', 1948, 1971, 50, (L, f, k) => (k < 0.84 ? lowCar(L, f, paint('fifties', k), 'fifties') : van(L, f, 0x8a9296, 0x9aa0a0)), parked),
  traffic('cars-1980s', 1973, 1996, 34, (L, f, k) => (k < 0.9 ? lowCar(L, f, paint('eighties', k), 'eighties') : van(L, f, 0xe6e2d6, 0xe6e2d6)), parked),
  traffic('cars-today', 1998, END, 32, (L, f, k) => (k < 0.88 ? lowCar(L, f, paint('now', k), 'now') : van(L, f, 0xf0efea, 0xf0efea)), parked),
];

// ------------------------------------------------------------------ people and markets

const crowd = (id: string, from: number, to: number, year: number, gap: number): SiteProp => {
  const spots = places(from, to, gap, from + 5, (r) => (r.kind === 'main' ? 4.3 : 3.3), { clear: 5, within: 260 });
  return {
    id,
    since: from,
    ...(to < END ? { until: to } : {}),
    build(b, g) {
      const L = new Layers();
      const q = rng(year);
      const one = (x: number, z: number) => folk(L, frame(x, g(x, z), z, q() * 6.3), q, year);
      for (const s of spots) for (let i = 0; i < (s.r < 0.25 ? 3 : 1); i++) one(s.x + (q() - 0.5) * (i ? 1.4 : 0.3), s.z + (q() - 0.5) * (i ? 1.4 : 0.3));
      for (const [p, n] of [[GRAND_PLACE, 26], [MARKET_PLACE, 10], [STATION_SQUARE, year > 1849 ? 12 : 0]] as const)
        for (let i = 0; i < n; i++) {
          const [x, z] = [p.x0 + 2 + q() * (p.x1 - p.x0 - 4), p.z0 + 2 + q() * (p.z1 - p.z0 - 4)];
          if (!hits(block(x, z, 1, 1, 0), from, Math.min(to, 2024), 0, (t) => t.what === 'square' || t.what === 'road')) one(x, z);
        }
      L.add(b);
    },
  };
};
const people: SiteProp[] = [
  crowd('people-roman', -30, 270, 100, 46),
  crowd('people-early-medieval', 300, 1060, 700, 34),
  crowd('people-medieval', 1090, 1500, 1300, 34),
  crowd('people-early-modern', 1504, 1790, 1700, 34),
  crowd('people-nineteenth', 1794, 1918, 1880, 32),
  crowd('people-today', 1921, END, 1960, 34),
];
const G = GRAND_PLACE;
const M = MARKET_PLACE;
const market = (id: string, since: number, until: number, style: 'cloth' | 'striped' | 'gazebo', list: [number, number, number, number][]): SiteProp => ({
  id,
  since,
  ...(until < END ? { until } : {}),
  solid: true,
  build(b, g) {
    for (const [i, [x, z, w, d]] of list.entries()) {
      marketStalls(b, g, [x, z], 0, w, d, { style, seed: since + i, fill: 0.86 });
      b.collider(w - 1, d - 1, { at: [x, 0, z] });
    }
  },
});
const markets: SiteProp[] = [
  market('market-stalls-medieval', 1085, 1620, 'cloth', [[G.x0 + 14, G.z1 - 12, 18, 10], [G.x0 + 36, G.z1 - 12, 14, 10]]),
  market('market-stalls-early-modern', 1624, 1868, 'cloth', [[G.x0 + 16, G.z1 - 13, 21, 15]]),
  market('market-stalls-striped', 1872, 1988, 'striped', [[G.x0 + 15, G.z1 - 13, 21, 15], [G.x1 - 10, G.z1 - 13, 7, 10]]),
  market('market-stalls-today', 1992, END, 'gazebo', [[G.x0 + 15, G.z1 - 13, 21, 15], [G.x1 - 10, G.z1 - 13, 7, 10]]),
];

// ------------------------------------------------------------------ lamps, milestones, stops

const spotsOf = (from: number, to: number, gap: number, seed: number, within = 330) =>
  places(from, to, gap, seed, (r) => (r.kind === 'main' ? 4.7 : 3.5), { clear: 6.4, within }).filter((s) => free(block(s.x, s.z, 0.7, 0.7, 0), from, Math.min(to, 2024), 0, 0.8, (t) => t.what === 'road' || t.what === 'square'));
const lights = (id: string, from: number, to: number, kind: 'gas' | 'modern', gap: number, within: number): SiteProp => {
  const spots = spotsOf(from, to, gap, 99, within);
  return {
    id,
    since: from,
    ...(to < END ? { until: to } : {}),
    solid: true,
    build(b, g) {
      for (const s of spots) lamp(b, kind, [s.x, g(s.x, s.z), s.z] as Vec3, s.rotY - Math.PI / 2);
    },
  };
};
const furniture: SiteProp[] = [
  lights('gas-lamps-first', 1845, 1891, 'gas', 34, 215),
  lights('gas-lamps', 1891, 1957, 'gas', 38, 330),
  lights('electric-lamps', 1957, 1996, 'modern', 38, 400),
  lights('electric-lamps-today', 1996, END, 'modern', 38, 420),
  {
    // the milestones of the royal roads, one each thousand toises from Paris (about 1775), and the kilometre stones after them
    id: 'milestones',
    since: 1775,
    build(b, g) {
      const L = new Layers();
      for (const pts of [ROUTE_DE_FLANDRE, ROUTE_OUEST, ROUTE_DE_REIMS_EST]) for (const s of [70, 170, 290]) {
        const p = beside(pts, s, 1, 5.6);
        const f = frame(p.x, g(p.x, p.z), p.z, p.rotY);
        L.box(P.craie, f, -0.25, 0.25, -0.3, 0.75, -0.18, 0.18);
        L.heap(P.craie, f, 0, 0, [[0.25, 0.75], [0.16, 0.95], [0, 1]], 6);
      }
      L.add(b);
    },
  },
  ...([['gare', BOULEVARD_DE_LA_GARE, 185, 1], ['filatures', RUE_DES_FILATURES, 60, -1], ['europe', AVENUE_DE_L_EUROPE, 130, 1], ['paris', NEW_PARIS, 110, 1]] as const).map(([id, pts, s, side]): SiteProp => {
    const p = beside(pts, s, side, 5.1);
    return { id: `bus-stop-sign-${id}`, since: 1966, solid: true, build: (b, g) => busStop(b, g, [p.x, p.z], p.rotY, { style: 'glass' }) };
  }),
];

// ------------------------------------------------------------------ on the water

/** A place on the river, and the way its water runs. */
const afloat = (x: number, z: number, side: 1 | -1, off: number) => field.beside(field.along(x, z), side, off);
const MILL = { x: -100, z: 112.9, from: 1096, until: 1866 };
take(block(MILL.x, MILL.z, 12, 9, 0), MILL.from, MILL.until, 'plot');
const TAN: [number, number][] = [[-128, 93], [-116, 91.6], [-92, 91.2], [-80, 91.4]];
const sheds = TAN.filter(([x, z]) => free(block(x, z, 8, 5, 0), 1140, 1900, -0.2, 0.6)).map(([x, z]) => ({ x, z }));
for (const s of sheds) take(block(s.x, s.z, 8, 5, 0), 1140, 1900, 'plot');
const BROOK_X = -371.5;
const water: SiteProp[] = [
  {
    // the road from the west goes over the brook on a low stone arch
    id: 'brook-bridge',
    since: 110,
    solid: true,
    build(b, g) {
      const s = nearest(ROUTE_OUEST, BROOK_X, 4).s;
      const L = new Layers();
      const p = along(ROUTE_OUEST, s);
      const y = Math.max(g(p.x + 7, p.z), g(p.x - 7, p.z));
      const f = frame(p.x, y, p.z, Math.atan2(p.dx, p.dz));
      L.box(P.craie, f, -4.6, 4.6, -0.5, 0.02, -5.5, 5.5);
      for (const k of [-1, 1]) {
        L.box(P.craie, f, k * 4.4 - 0.25, k * 4.4 + 0.25, -0.5, 0.95, -5.8, 5.8);
        L.box(P.pierreBlonde, f, k * 4.4 - 0.33, k * 4.4 + 0.33, 0.95, 1.1, -5.9, 5.9);
        for (const z of [-4.2, 4.2]) L.box(P.craie, f, k * 4.4 - 0.25, k * 4.4 + 0.25, -2.8, -0.4, z - 1.5, z + 1.5);
      }
      L.add(b);
      for (const k of [-1, 1]) {
        const [x, , z] = f(k * 4.4, 0, 0);
        b.collider(0.6, 11.6, { at: [x, 0, z], rotY: Math.atan2(p.dx, p.dz) });
      }
    },
  },
  { id: 'sluice-weir-timber', since: 1096, until: 1540, build: (b) => weir(b, RIVER, [-150, 155], { style: 'timber', seed: 1 }) },
  { id: 'sluice-weir-stone', since: 1540, build: (b) => weir(b, RIVER, [-150, 155], { style: 'rubble', gates: 2, seed: 2 }) },
  {
    // a corn mill on the arm, its wheel in the race: the town has had one here since the end of the eleventh century
    id: 'corn-mill',
    since: MILL.from,
    until: MILL.until,
    solid: true,
    build(b, g) {
      const y = g(MILL.x, MILL.z);
      const L = new Layers();
      const f = frame(MILL.x, y, MILL.z, 0);
      L.box(P.craie, f, -6, 6, -2.4, 3, -4.5, 4.5);
      L.box(P.limewash, f, -6, 6, 3, 6, -4.5, 4.5);
      for (let i = 0; i <= 6; i++) for (const z of [-4.53, 4.53]) L.box(P.oakDark, f, -6 + i * 1.97, -5.8 + i * 1.97, 3, 6, z - 0.03, z + 0.03);
      for (const z of [-4.53, 4.53]) for (const h of [3, 4.5, 5.8]) L.box(P.oakDark, f, -6, 6, h, h + 0.2, z - 0.03, z + 0.03);
      const T = L.of(P.tuilePlate);
      T.quad(f(-6.3, 5.8, 5), f(6.3, 5.8, 5), f(6.3, 10.6, 0), f(-6.3, 10.6, 0));
      T.quad(f(6.3, 5.8, -5), f(-6.3, 5.8, -5), f(-6.3, 10.6, 0), f(6.3, 10.6, 0));
      for (const s of [-1, 1]) L.of(P.limewash).tri(f(s * 6, 6, s * 4.5), f(s * 6, 6, -s * 4.5), f(s * 6, 10.4, 0));
      L.of(P.oakDark).pane(f, -0.9, 0.9, 0, 2.4, 4.52);
      for (const x of [-4, 3.2]) L.of(P.windowDark).pane(f, x, x + 0.9, 1, 2.1, 4.52);
      // the wheel on the side of the stream, undershot
      const c: Vec3 = [-1, -0.2, -5.6];
      const W = L.of(P.oakSilver);
      for (let i = 0; i < 12; i++) {
        const [a0, a1] = [(i / 12) * Math.PI * 2, ((i + 1) / 12) * Math.PI * 2];
        const p = (a: number, rad: number, z: number) => f(c[0] + Math.cos(a) * rad, c[1] + Math.sin(a) * rad, c[2] + z);
        for (const z of [-0.6, 0.6]) { W.quad(p(a0, 2, z), p(a1, 2, z), p(a1, 2.3, z), p(a0, 2.3, z)); W.quad(p(a1, 2, z), p(a0, 2, z), p(a0, 2.3, z), p(a1, 2.3, z)); }
        W.quad(p(a0, 1.7, -0.6), p(a0, 2.4, -0.6), p(a0, 2.4, 0.6), p(a0, 1.7, 0.6));
        W.quad(p(a0, 1.7, 0.6), p(a0, 2.4, 0.6), p(a0, 2.4, -0.6), p(a0, 1.7, -0.6));
      }
      for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; L.beam(P.oakDark, f(...c), f(c[0] + Math.cos(a) * 2.1, c[1] + Math.sin(a) * 2.1, c[2]), 0.16, 0.16); }
      L.box(P.oakDark, f, c[0] - 0.2, c[0] + 0.2, c[1] - 0.2, c[1] + 0.2, -6.4, -4.4);
      L.add(b);
      b.collider(12, 9, { at: [MILL.x, 0, MILL.z] });
    },
  },
  {
    // the tanners' drying lofts along the arm: open slatted floors over the pits
    id: 'tanners-lofts',
    since: 1140,
    until: 1900,
    solid: true,
    build(b, g) {
      const L = new Layers();
      for (const s of sheds) {
        const f = frame(s.x, g(s.x, s.z), s.z, 0);
        L.box(P.craie, f, -4, 4, -1.5, 2.2, -2.5, 2.5);
        for (const x of [-3.9, -1.3, 1.3, 3.9]) for (const z of [-2.4, 2.4]) L.box(P.oakDark, f, x - 0.1, x + 0.1, 2.2, 5.6, z - 0.1, z + 0.1);
        for (let h = 2.5; h < 5.4; h += 0.5) for (const z of [-2.45, 2.45]) L.box(P.oakSilver, f, -4, 4, h, h + 0.22, z - 0.04, z + 0.04);
        for (let x = -3.4; x < 3.6; x += 0.9) L.box([0xa9805a, 0xb9966d, 0x8f6a48][Math.round(x * 3 + 20) % 3], f, x, x + 0.06, 3.1, 5.1, -1.8, 1.8);
        const T = L.of(P.tuilePlate);
        T.quad(f(-4.4, 5.4, 3), f(4.4, 5.4, 3), f(4.4, 8, 0), f(-4.4, 8, 0));
        T.quad(f(4.4, 5.4, -3), f(-4.4, 5.4, -3), f(-4.4, 8, 0), f(4.4, 8, 0));
        for (const k of [-1, 1]) L.of(P.oakSilver).tri(f(k * 4, 5.5, k * 2.5), f(k * 4, 5.5, -k * 2.5), f(k * 4, 7.9, 0));
        b.collider(8, 5, { at: [s.x, 0, s.z] });
      }
      L.add(b);
    },
  },
  { id: 'mill-footbridge-timber', since: 1096, until: 1872, build: (b, g) => footbridge(b, g, 'timber', [-110, 94], [-110, 108.5], { w: 2 }) },
  { id: 'mill-footbridge-iron', since: 1872, build: (b, g) => footbridge(b, g, 'iron', [-110, 94], [-110, 108.5], { w: 2 }) },
  {
    id: 'boats-rowing',
    until: 1965,
    build(b) {
      for (const [x, z, side, off, kind] of [[-30, 130, 1, -2, 'punt'], [170, 110, -1, -2.2, 'rowing'], [-230, 120, 1, -2, 'punt'], [300, 124, 1, -2.2, 'rowing']] as const) {
        const p = afloat(x, z, side, off);
        riverBoat(b, kind, [p.x, p.z], p.flow, { seed: Math.round(x) });
      }
    },
  },
  {
    // river barges with a square sail, and after the canal the dumb barges of the quay
    id: 'barges-river',
    since: 1120,
    until: 1862,
    build(b) {
      for (const [x, z, side, off] of [[78, 98, -1, -3], [100, 112, 1, -3]] as const) {
        const p = afloat(x, z, side, off);
        riverBoat(b, 'barge', [p.x, p.z], p.flow, { sail: false, cargo: 0x8a6f4d, seed: 5 });
      }
    },
  },
  { id: 'barges-port', since: 1864, until: 1971, build(b) {
    for (const [x, z, off] of [[62, 116, -3.4], [96, 118, -3.4], [170, 120, -3.4]] as const) {
      const p = afloat(x, z, 1, off);
      riverBoat(b, 'lighter', [p.x, p.z], p.flow, { cargo: 0x2f2c2a, seed: Math.round(x) });
    }
  } },
  { id: 'boats-pleasure', since: 1976, build(b) {
    for (const [x, z, off] of [[50, 116, -3], [74, 117, -3], [98, 118, -3]] as const) {
      const p = afloat(x, z, 1, off);
      riverBoat(b, 'cruiser', [p.x, p.z], p.flow, { seed: Math.round(x) });
    }
  } },
];
// ---- paving from wall to wall: the streets inside the ramparts had no footway until the nineteenth century
const CROSS: P2[][] = [[[0, 0], [0, -66]], [[0, 0], [0, 66]], [[0, 0], [66, 0]], [[0, 0], [-66, 0]]];
const paving: SiteProp[] = ([[1200, 1262], [1262, 1500], [1500, 1762], [1762, 1789]] as const).map(([since, until]) => ({
  id: `street-paving-${since}`,
  since,
  until,
  build(b, g) {
    const L = new Layers();
    const lines: [P2[], number][] = [...CROSS.map((pts): [P2[], number] => [pts, HALF.main]), ...RUNS.filter((r) => r.zone === 'town' && !r.cite && r.kind !== 'path' && r.from <= since + 12 && (r.until ?? until) >= until).map((r): [P2[], number] => [r.pts, HALF[r.kind ?? 'main']])];
    for (const [pts, half] of lines) {
      const len = lengthOf(pts);
      const n = Math.ceil(len / 2);
      const at = (i: number, v: number): Vec3 => {
        const p = beside(pts, (len * i) / n, 1, v);
        // (beside the carriageway the ground is drawn coarsely: the highest point around keeps the setts above it)
        const e = Math.abs(v) > half * 0.6 ? 1.3 : 0;
        return [p.x, Math.max(g(p.x, p.z), g(p.x + e, p.z), g(p.x - e, p.z), g(p.x, p.z + e), g(p.x, p.z - e)) + 0.06, p.z];
      };
      const T = L.of(0x858073);
      for (let i = 0; i < n; i++) for (let k = -3; k < 3; k++) {
        const [u, v] = [(k * (half - 0.1)) / 3, ((k + 1) * (half - 0.1)) / 3];
        const q = [at(i, u), at(i + 1, u), at(i + 1, v), at(i, v)] as const;
        const up = (q[1][2] - q[0][2]) * (q[3][0] - q[0][0]) - (q[1][0] - q[0][0]) * (q[3][2] - q[0][2]) > 0;
        if (up) T.quad(...q);
        else T.quad(q[3], q[2], q[1], q[0]);
      }
    }
    L.add(b);
  },
}));

export const lifeProps: SiteProp[] = [...paving, ...movement, ...people, ...markets, ...furniture, ...water];
