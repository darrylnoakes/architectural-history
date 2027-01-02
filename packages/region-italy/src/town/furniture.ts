import { P, mix, type Builder, type SiteProp } from '@ah/kit';
import { MARKET_SQUARE, PIAZZA, STATION_SQUARE, field, type P2 } from './plan';
import { carColours } from './fill';
import { RAIL_Z } from './railway';
import { LANES, VICOLI, roads } from './roads';
import { block } from './sizes';
import { Layers, awning, cart, frame, gasLamp, lorry, lowCar, rng, steelLamp } from './small';
import { free, post } from './taken';
import { ground } from './works';

/*
 * What stands and moves in the streets: lamps, carts and market stalls, parked cars, and the trains. A lamp or a car
 * has the years in which its spot at the kerb is clear, so it goes when something is built there.
 */
const END = 2026;
interface Spot {
  x: number;
  z: number;
  /** Turned with the street; +x points to the middle of it for a lamp. */
  rotY: number;
  years: P2[];
  road: string;
  k: number;
}
/** Places along the streets, `off` metres from the middle on both sides in turn. */
function along(ids: string[], off: (kind: string) => number, gap: number, seed: number, from: number, to: number, m: number): Spot[] {
  const r = rng(seed);
  const out: Spot[] = [];
  for (const id of ids) {
    const road = roads.find((q) => q.id === id)!;
    const pts = road.pts as P2[];
    let n = 0;
    let s = gap * 0.45;
    let long = 0;
    for (let i = 0; i + 1 < pts.length; i++) {
      const [a, c] = [pts[i], pts[i + 1]];
      const l = Math.hypot(c[0] - a[0], c[1] - a[1]);
      const u: P2 = [(c[0] - a[0]) / l, (c[1] - a[1]) / l];
      for (; s < long + l; s += gap * (0.85 + r() * 0.3)) {
        const side = n++ % 2 ? 1 : -1;
        const d = s - long;
        const o = off(road.kind);
        const [x, z, k] = [a[0] + u[0] * d - u[1] * side * o, a[1] + u[1] * d + u[0] * side * o, r()];
        if (field.at(x, z).e < 2.5) continue;
        const years = post(x, z, id, Math.max(from, road.since ?? -900), Math.min(to, road.until ?? END), m);
        if (years.length) out.push({ x, z, rotY: Math.atan2(u[1] * side, -u[0] * side), years: years as P2[], road: id, k });
      }
      long += l;
    }
  }
  return out;
}
const OLD_TOWN = ['cardo', 'decumanus-west', 'decumanus-east', 'via-dei-mulini', 'via-dei-mulini-2', 'via-del-mercato', ...Object.keys(LANES).filter((id) => !VICOLI[id] && id !== 'borgo-san-jacopo')];
const NINETEENTH = ['via-roma', 'viale', 'new-south-road', 'boulevard-north', 'boulevard-east', 'boulevard-south', 'boulevard-ring', 'via-dei-mulini-east', 'viale-delle-mura', 'lungofiume', 'lungofiume-south', 'viale-east', 'via-cavour', 'via-mazzini', 'via-della-ferrovia', 'viale-dei-villini', 'via-delle-mura', 'via-delle-mura-2'];
const TWENTIETH = ['viale-west', 'via-della-borgata', 'via-della-borgata-1', 'via-della-borgata-2', 'via-ina-casa', 'via-del-passaggio', 'via-dei-binari', 'viale-europa', 'via-dei-pini', 'via-dei-pini-2', 'via-del-passaggio-2', 'via-dei-gelsi', 'via-dei-tigli', 'via-dei-gelsi-2', 'via-del-passaggio-3', 'via-dei-campi', 'via-delle-officine', 'via-delle-officine-2', 'via-dell-artigianato', 'via-dei-tigli-est', 'via-dei-ciliegi', 'via-dell-industria'];
const kerb = (kind: string) => (kind === 'main' ? 4.35 : 3.3);

/** Draw spots in the years that they share, each stretch between two changes a prop. */
function props(id: string, spots: Spot[], from: number, to: number, draw: (L: Layers, s: Spot, year: number) => void): SiteProp[] {
  const marks = [...new Set([from, to, ...spots.flatMap((s) => s.years.flat())])].filter((y) => y >= from && y <= to).sort((a, b) => a - b);
  const kept = [from];
  // (changes that lie within a few years of each other are made in one)
  for (const y of marks) if (y - kept[kept.length - 1] >= 7 || y === to) kept.push(y);
  const out: SiteProp[] = [];
  for (let i = 0; i + 1 < kept.length; i++) {
    const [a, c] = [kept[i], kept[i + 1]];
    const list = spots.filter((s) => s.years.some(([p, q]) => p <= a && q >= c));
    if (c <= a || !list.length) continue;
    out.push({ id: `${id}-${i + 1}`, since: a, until: c >= END ? undefined : c, build(b) {
      const L = new Layers();
      for (const s of list) draw(L, s, a);
      L.add(b);
    } });
  }
  return out;
}
const lampAt = (s: Spot) => frame(s.x, ground(s.x, s.z), s.z, s.rotY);

// gas comes to Italian towns in the 1840s (Milan 1845, Florence 1846)
const gas = [...along(OLD_TOWN, kerb, 24, 71, 1846, 1958, 0.3), ...along(NINETEENTH, kerb, 26, 72, 1866, 1958, 0.3)];
const steel = [...along(NINETEENTH, kerb, 32, 73, 1958, END, 0.3), ...along(TWENTIETH, kerb, 32, 74, 1954, END, 0.3)];
// (in the old town the lamps stay, or are put back, as lanterns)
const lantern = along(OLD_TOWN, kerb, 24, 71, 1958, END, 0.3);

const carOff = (kind: string) => (kind === 'main' ? 2.45 : 1.35);
const CAR_STREETS = [...NINETEENTH, ...TWENTIETH];
const parked = along(CAR_STREETS, carOff, 9.5, 81, 1932, END, 0.2);
const inTown = along(OLD_TOWN, carOff, 13, 82, 1932, 1992, 0.2);
const car = (share: number) => (L: Layers, s: Spot, year: number) => {
  if (s.k > share) return;
  const c = carColours(year);
  const f = frame(s.x, ground(s.x, s.z) + 0.07, s.z, s.rotY + Math.PI / 2);
  lowCar(L, f, c[Math.floor(s.k * 977) % c.length]);
};
const carts = along([...OLD_TOWN, 'via-roma', 'decumanus-west-road', 'decumanus-east-road', 'cardo-gate'], (k) => (k === 'main' ? 1.6 : 1), 46, 83, 1000, 1925, 0.2);

// ------------------------------------------------------------------ markets

/** Stalls on the two squares, clear of what else stands there. */
function market(L: Layers, year: number, until: number): void {
  const colors = year < 1500 ? [P.cream, 0xb98a5a, 0x9a5a44] : year < 1900 ? [P.cream, 0xb0503c, 0xd8c9a0] : [0xf0efe6, 0xc24a3c, 0x3f7a5a, 0xe3c04a];
  for (const [q, seed] of [[PIAZZA, 3], [MARKET_SQUARE, 4]] as const) {
    const r = rng(900 + seed);
    for (let x = q.x0 + 5; x < q.x1 - 3; x += 5.6) for (let z = q.z0 + 5; z < q.z1 - 3; z += 6) {
      const k = r();
      const c = colors[Math.floor(r() * colors.length)];
      if (k > 0.4 || !free(block(x, z, 4, 3.4, 0), year, until, 0.8, ['square'])) continue;
      const f = frame(x, 0.05, z, Math.floor(r() * 2) * Math.PI);
      awning(L, f, 3.2, 2.3, c);
      L.box(P.oak, f, -1.4, 1.4, 0.7, 0.8, -0.1, 0.9);
      for (let i = 0; i < 4; i++) L.box([0xc8622f, 0x6f9a4c, 0xd8b84a, 0x8e3f35][i], f, -1.3 + i * 0.68, -0.75 + i * 0.68, 0.8, 0.98, 0, 0.8);
    }
  }
}

// ------------------------------------------------------------------ trains

/** A train standing out on the line, clear of the crossings. */
function train(b: Builder, age: 'steam' | 'brown' | 'modern'): void {
  const L = new Layers();
  const z = RAIL_Z + 1.125;
  const y = 0.43;
  let x = -128;
  const wagon = (long: number, body: number, band: number, roof: number, h = 3.5) => {
    const f = frame(x - long / 2, y, z);
    L.box(0x2a2a2c, f, -long / 2 + 0.3, long / 2 - 0.3, 0.1, 0.95, -1, 1);
    L.box(body, f, -long / 2, long / 2, 0.95, h, -1.42, 1.42);
    L.box(roof, f, -long / 2, long / 2, h, h + 0.32, -1.25, 1.25);
    for (const s of [1, -1]) {
      const T = L.of(band);
      const Z = s * 1.44;
      const q = [f(-long / 2, 2.0, Z), f(long / 2, 2.0, Z), f(long / 2, 1.75, Z), f(-long / 2, 1.75, Z)] as const;
      if (s > 0) T.quad(q[3], q[2], q[1], q[0]);
      else T.quad(q[0], q[1], q[2], q[3]);
      const D = L.of(P.windowDark);
      for (let u = -long / 2 + 1; u < long / 2 - 1.2; u += 1.9) {
        const w = [f(u, 2.1, Z * 1.005), f(u + 1.25, 2.1, Z * 1.005), f(u + 1.25, 3, Z * 1.005), f(u, 3, Z * 1.005)] as const;
        if (s > 0) D.quad(w[0], w[1], w[2], w[3]);
        else D.quad(w[1], w[0], w[3], w[2]);
      }
    }
    x -= long + 0.8;
  };
  if (age === 'steam') {
    const f = frame(x - 5, y, z);
    L.box(0x1c1d1e, f, -4.6, 4.6, 0.5, 1.1, -1.1, 1.1);
    L.box(0x24282a, f, -1.4, 4.2, 1.1, 2.6, -0.75, 0.75);
    L.box(0x1c1d1e, f, -4.4, -1.4, 1.1, 3.4, -1.3, 1.3);
    L.heap(0x1c1d1e, f, 3.4, 0, [[0.3, 2.6], [0.24, 3.5], [0.45, 4]], 8);
    L.heap(0x9a5a30, f, 1, 0, [[0.45, 2.6], [0.3, 3.2]], 7);
    for (const u of [-3, -0.6, 1.2, 3]) for (const s of [1, -1]) L.box(0x7a2f2c, f, u - 0.55, u + 0.55, 0, 1.1, s * 1.1 - 0.05, s * 1.1 + 0.05);
    x -= 10.6;
    for (let i = 0; i < 4; i++) wagon(9.5, [0x3d5a46, 0x5a3a2c, 0x3d5a46, 0x6a4a34][i], 0xcdb98a, 0x55524c, 3.3);
  } else if (age === 'brown') {
    // the brown and Isabella livery of the State Railways, used from 1935
    wagon(15, 0x6b4a35, 0xb89a6c, 0x4a3a30);
    for (let i = 0; i < 3; i++) wagon(20, 0x6b4a35, 0xb89a6c, 0x5a4a40);
  } else for (let i = 0; i < 4; i++) wagon(22, 0xe8eae8, i % 2 ? 0x2f7a55 : 0x2f6f8e, 0x9aa0a2, 3.7);
  L.add(b);
}

const one = (id: string, since: number, until: number | undefined, draw: (L: Layers) => void): SiteProp => ({ id, since, until, build(b) {
  const L = new Layers();
  draw(L);
  L.add(b);
} });
export const furnitureProps: SiteProp[] = [
  ...props('gas-lamps', gas, 1846, 1958, (L, s) => gasLamp(L, lampAt(s))),
  ...props('lanterns', lantern, 1958, END, (L, s) => gasLamp(L, lampAt(s))),
  ...props('street-lights', steel, 1954, END, (L, s) => steelLamp(L, lampAt(s), s.road.startsWith('via') && !s.road.startsWith('viale') ? 6.2 : 7.8)),
  ...props('cars-thirties', [...parked, ...inTown], 1932, 1957, car(0.1)),
  // the years of the Fiat 600 and 500: suddenly every street is a car park
  ...props('cars-sixties', parked, 1957, 1978, car(0.5)),
  ...props('cars-sixties-centre', inTown, 1957, 1978, car(0.5)),
  ...props('cars-eighties', parked, 1978, 2000, car(0.66)),
  // the old centre is closed to traffic at the beginning of the 1990s
  ...props('cars-eighties-centre', inTown, 1978, 1992, car(0.6)),
  ...props('cars-modern', parked, 2000, END, car(0.7)),
  ...props('carts', carts, 1000, 1925, (L, s) => {
    if (s.k < 0.6) cart(L, frame(s.x, ground(s.x, s.z) + 0.06, s.z, s.rotY + Math.PI / 2), s.k < 0.35 ? [P.thatch, P.oak, P.terracotta][Math.floor(s.k * 97) % 3] : null);
  }),
  one('market-1', 1090, 1430, (L) => market(L, 1090, 1430)),
  one('market-2', 1430, 1770, (L) => market(L, 1430, 1770)),
  one('market-3', 1770, 1906, (L) => market(L, 1775, 1906)),
  one('market-4', 1906, undefined, (L) => market(L, 1906, END)),
  // carriages for hire before the station, then taxis and a bus
  one('station-cabs', 1864, 1928, (L) => {
    for (let i = 0; i < 3; i++) cart(L, frame(STATION_SQUARE.x1 - 6 - i * 5, 0.05, STATION_SQUARE.z0 + 6, 1.57), 0x2a2420);
  }),
  one('station-bus-1', 1928, 1975, (L) => lorry(L, frame(STATION_SQUARE.x1 - 9, 0.05, STATION_SQUARE.z0 + 6, 1.57), 0x3f6b52, 0x3f6b52, 6)),
  // orange from the 1970s, white after the decree of June 2001 let towns choose again, as the old buses wore out
  one('station-bus-2', 1975, 2008, (L) => lorry(L, frame(STATION_SQUARE.x1 - 9, 0.05, STATION_SQUARE.z0 + 6, 1.57), 0xd8782f, mix(0xd8782f, P.white, 0.15), 7)),
  one('station-bus-3', 2008, undefined, (L) => lorry(L, frame(STATION_SQUARE.x1 - 9, 0.05, STATION_SQUARE.z0 + 6, 1.57), 0xf0f0ea, mix(0xf0f0ea, 0x2f6f8e, 0.12), 7)),
  { id: 'train-steam', since: 1864, until: 1935, build: (b) => train(b, 'steam') },
  { id: 'train-electric', since: 1935, until: 1994, build: (b) => train(b, 'brown') },
  { id: 'train-modern', since: 1994, build: (b) => train(b, 'modern') },
];
