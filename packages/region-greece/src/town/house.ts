import { P, mix, tint, type Vec3 } from '@ah/kit';
import { Layers, frame, type Fr } from './small';

/*
 * One of the ordinary houses that fill the streets between the plots: what it looks like from outside in each age.
 * Each age has five fronts or more. A house costs some hundred to three hundred triangles, in one piece with the houses
 * beside it; those that can be opened and looked into are plots (plots.ts).
 *
 * In antiquity a house is a court with rooms round it and shows the street a blank wall with a door, or a row of shops in
 * Roman years. The medieval house is the same in rubble. Under the Ottomans the upper floor is of timber and plaster and
 * is pushed out over the street. After 1858: stucco with pilasters, a marble balcony and clay palmettes along the
 * eaves; after 1928 low houses of concrete; from the 1950s flats.
 */
export type Style = 'mud' | 'court' | 'roman' | 'ruin' | 'medieval' | 'ottoman' | 'village' | 'neo' | 'quake' | 'refugee' | 'flats' | 'low' | 'shed';
export interface HouseLot {
  n: number;
  x: number;
  z: number;
  rotY: number;
  w: number;
  d: number;
  /** Chance numbers, 0 to 1. */
  k: number;
  q: number;
  /** Half the width of the street before it. */
  half: number;
}
export interface Beside {
  /** Whether a house stands against the left and the right side, and how high. */
  left: number;
  right: number;
}
const pick = <T,>(l: T[], k: number): T => l[Math.floor(k * 9973) % l.length];
const DARK = 0x2e2a26;
const GLASS = P.glassDark;
/** Roof tiles: pale clay at ancient Corinth, red later. */
const PALE_TILE = [mix(P.terracotta, 0xd9bf94, 0.55), mix(P.terracotta, 0xd9bf94, 0.75), mix(P.terracotta, 0xc9a06f, 0.5), mix(P.terracotta, 0xd9bf94, 0.35)];
const TILE = [mix(P.coppi, 0xa98a66, 0.22), mix(tint(P.coppi, -0.05), 0x94714f, 0.3), mix(P.coppi, 0x94714f, 0.55), mix(P.tileRed, P.coppi, 0.5), mix(P.coppi, 0xc9a578, 0.4)];
const WASH = [P.limewashOld, mix(P.limewash, P.porosStone, 0.35), mix(P.plaster, P.mudbrick, 0.3), mix(P.plaster, P.terracotta, 0.16), mix(P.mudbrick, P.limewashOld, 0.35), P.whitewashAged];
const STUCCO = [0xe6cf9c, 0xd9a877, 0xe9dfc4, 0xc9866a, 0xdcc3ae, 0xb9c4bb, 0xefe6cf, 0xcfae7d];
const SHUTTER = [P.shutterGreen, 0x5f7a67, 0x6b4a34, P.shutterBlueLevant, 0x4a5b66];
const CONCRETE = [0xe6e0d0, 0xdcd6c6, 0xe9e4d8, 0xd6c8ac, 0xe2d9c4, 0xcfc9bb, 0xead9c0];
const AWNING = [0x6d8a5a, 0xb5793f, 0xd9cba3, 0x4f7a8a, 0xa8553f, 0xc9b98a, 0x7d8f6b];

type Wall = (u: number, v: number, o: number) => Vec3;
class House {
  constructor(readonly L: Layers, readonly f: Fr) {}
  sheet(w: Wall, color: number, u0: number, u1: number, v0: number, v1: number, o = 0): void {
    this.L.of(color).quad(w(u0, v0, o), w(u1, v0, o), w(u1, v1, o), w(u0, v1, o));
  }
  both(color: number, a: Vec3, b: Vec3, c: Vec3, d: Vec3, under = color): void {
    this.L.of(color).quad(a, b, c, d);
    if (under === color) return;
    const low = (p: Vec3): Vec3 => [p[0], p[1] - 0.04, p[2]];
    this.L.of(under).quad(low(d), low(c), low(b), low(a));
  }
  /** Something standing out of a wall, `o` deep. */
  bar(w: Wall, color: number, u0: number, u1: number, v0: number, v1: number, o: number, ends = true): void {
    const T = this.L.of(color);
    T.quad(w(u0, v0, o), w(u1, v0, o), w(u1, v1, o), w(u0, v1, o));
    T.quad(w(u0, v1, o), w(u1, v1, o), w(u1, v1, 0), w(u0, v1, 0));
    T.quad(w(u0, v0, 0), w(u1, v0, 0), w(u1, v0, o), w(u0, v0, o));
    if (!ends) return;
    T.quad(w(u1, v0, o), w(u1, v0, 0), w(u1, v1, 0), w(u1, v1, o));
    T.quad(w(u0, v0, 0), w(u0, v0, o), w(u0, v1, o), w(u0, v1, 0));
  }
  /** Four walls of a block of building, footed below the ground. */
  walls(color: number, x0: number, x1: number, z0: number, z1: number, y0: number, y1: number): void {
    const [T, f] = [this.L.of(color), this.f];
    T.quad(f(x0, y0, z1), f(x1, y0, z1), f(x1, y1, z1), f(x0, y1, z1));
    T.quad(f(x1, y0, z0), f(x0, y0, z0), f(x0, y1, z0), f(x1, y1, z0));
    T.quad(f(x1, y0, z1), f(x1, y0, z0), f(x1, y1, z0), f(x1, y1, z1));
    T.quad(f(x0, y0, z0), f(x0, y0, z1), f(x0, y1, z1), f(x0, y1, z0));
  }
  /** A gabled roof: its ridge along x (`along`) or along z. */
  gable(roof: number, wall: number, x0: number, x1: number, z0: number, z1: number, y: number, rise: number, along: boolean, over = 0.35): void {
    const g: Fr = along ? this.f : (u, v, w) => this.f(w, v, -u);
    const [a0, a1, c0, c1] = along ? [x0, x1, z0, z1] : [-z1, -z0, x0, x1];
    const m = (c0 + c1) / 2;
    const s = rise / ((c1 - c0) / 2);
    const T = this.L.of(roof);
    const e = y - over * s;
    T.quad(g(a0 - 0.12, e, c1 + over), g(a1 + 0.12, e, c1 + over), g(a1 + 0.12, y + rise, m), g(a0 - 0.12, y + rise, m));
    T.quad(g(a1 + 0.12, e, c0 - over), g(a0 - 0.12, e, c0 - over), g(a0 - 0.12, y + rise, m), g(a1 + 0.12, y + rise, m));
    // (the edge of the eaves, and its underside)
    const D = this.L.of(tint(roof, -0.12));
    D.quad(g(a0, e - 0.1, c1 + over), g(a1, e - 0.1, c1 + over), g(a1, e, c1 + over), g(a0, e, c1 + over));
    D.quad(g(a1, e - 0.1, c0 - over), g(a0, e - 0.1, c0 - over), g(a0, e, c0 - over), g(a1, e, c0 - over));
    D.quad(g(a1, e - 0.1, c1 + over), g(a0, e - 0.1, c1 + over), g(a0, y, c1), g(a1, y, c1));
    D.quad(g(a0, e - 0.1, c0 - over), g(a1, e - 0.1, c0 - over), g(a1, y, c0), g(a0, y, c0));
    const W = this.L.of(wall);
    W.tri(g(a1, y, c1), g(a1, y, c0), g(a1, y + rise, m));
    W.tri(g(a0, y, c0), g(a0, y, c1), g(a0, y + rise, m));
  }
  /** A hipped roof over a rectangle. */
  hip(roof: number, x0: number, x1: number, z0: number, z1: number, y: number, rise: number, over = 0.45): void {
    const f = this.f;
    const [X0, X1, Z0, Z1] = [x0 - over, x1 + over, z0 - over, z1 + over];
    const [w, d] = [X1 - X0, Z1 - Z0];
    const h = Math.min(w, d) / 2;
    const [p, q]: [Vec3, Vec3] = w > d ? [f(X0 + h, y + rise, (Z0 + Z1) / 2), f(X1 - h, y + rise, (Z0 + Z1) / 2)] : [f((X0 + X1) / 2, y + rise, Z0 + h), f((X0 + X1) / 2, y + rise, Z1 - h)];
    const [a, b, c, e] = [f(X0, y, Z1), f(X1, y, Z1), f(X1, y, Z0), f(X0, y, Z0)];
    const T = this.L.of(roof);
    if (w > d) {
      T.quad(a, b, q, p);
      T.quad(c, e, p, q);
      T.tri(b, c, q);
      T.tri(e, a, p);
    } else {
      T.quad(b, c, p, q);
      T.quad(e, a, q, p);
      T.tri(a, b, q);
      T.tri(c, e, p);
    }
    this.L.of(tint(roof, -0.14)).quad(e, c, b, a);
  }
  win(w: Wall, u: number, v: number, wide: number, high: number, o: { trim?: number; shut?: number; glass?: number; sill?: number } = {}): void {
    const a = wide / 2;
    if (o.trim !== undefined) this.sheet(w, o.trim, u - a - 0.14, u + a + 0.14, v - 0.1, v + high + 0.16, 0.03);
    this.sheet(w, o.glass ?? GLASS, u - a, u + a, v, v + high, 0.05);
    if (o.shut !== undefined) for (const s of [-1, 1]) this.sheet(w, o.shut, u + s * (a + a * 0.45) - a * 0.45, u + s * (a + a * 0.45) + a * 0.45, v, v + high, 0.07);
    if (o.sill !== undefined) this.bar(w, o.sill, u - a - 0.12, u + a + 0.12, v - 0.14, v - 0.04, 0.16, false);
  }
}
const faces = (f: Fr, x0: number, x1: number, z0: number, z1: number): { front: Wall; back: Wall; left: Wall; right: Wall } => ({
  front: (u, v, o) => f(u, v, z1 + o),
  back: (u, v, o) => f(-u, v, z0 - o),
  right: (u, v, o) => f(x1 + o, v, -u),
  left: (u, v, o) => f(x0 - o, v, u),
});

/** How high a house's walls stand, for its neighbours. */
export function height(h: HouseLot, style: Style): number {
  if (style === 'flats') return 0.4 + storeys(h) * 3;
  if (style === 'low') return h.q < 0.5 ? 6.2 : 9.2;
  if (style === 'ottoman' || style === 'village') return h.k < 0.25 ? 3 : 5.6;
  if (style === 'neo') return h.q < 0.45 ? 4.6 : 8.6;
  return 3;
}
const storeys = (h: HouseLot): number => 4 + (h.k < 0.45 ? 1 : h.k < 0.72 ? 2 : 0);

/** `foot`: how far below its floor the ground falls within the house. */
export function house(L: Layers, h: HouseLot, style: Style, year: number, y0: number, by: Beside, foot = 0.3): void {
  const f = frame(h.x, y0, h.z, h.rotY);
  const H = new House(L, f);
  const [a, c] = [h.w / 2, h.d / 2];
  const flip = h.q < 0.5 ? 1 : -1;
  const no = -foot - 0.15;
  const n = (h.n * 2 + (h.k < 0.5 ? 0 : 1)) % 6; // (never the same as next door)
  if (style === 'ruin') return ruin(L, h, f, year);
  if (style === 'shed') {
    H.walls(pick(WASH, h.k), -a, a, -c, c, no, 2.3);
    H.gable(pick(TILE, h.q), pick(WASH, h.k), -a, a, -c, c, 2.3, h.d * 0.18, true, 0.25);
    return H.sheet(faces(f, -a, a, -c, c).front, DARK, -0.5, 0.5, 0, 1.9, 0.03);
  }
  if (style === 'mud') {
    const wall = mix(P.mudbrick, P.plaster, h.k * 0.5);
    H.walls(wall, -a, a, -c, c, no, 2.5);
    if (h.k < 0.5) {
      L.box(mix(P.mudbrick, P.rendzinaSoil, 0.5), f, -a - 0.2, a + 0.2, 2.5, 2.78, -c - 0.2, c + 0.2);
      for (let i = 0; i < 5; i++) L.box(P.oakDark, f, -a + 0.5 + i * (h.w - 1) / 4 - 0.07, -a + 0.5 + i * (h.w - 1) / 4 + 0.07, 2.3, 2.45, c, c + 0.35);
    } else H.gable(mix(P.thatchOld, P.wheatStubble, h.q * 0.5), wall, -a, a, -c, c, 2.5, h.d * 0.36, true, 0.4);
    return H.sheet(faces(f, -a, a, -c, c).front, DARK, flip * 1 - 0.45, flip * 1 + 0.45, 0, 1.8, 0.03);
  }
  if (style === 'court' || style === 'roman' || style === 'medieval') return court(H, h, style, no, flip, n);
  if (style === 'ottoman' || style === 'village') return upper(H, h, style, no, flip, n, by);
  if (style === 'neo') return neo(H, h, no, flip, n, by, year);
  if (style === 'quake' || style === 'refugee') return low(H, h, style, no, flip, n, by, year);
  flats(H, h, style === 'low' ? (h.q < 0.5 ? 2 : 3) : storeys(h), no, flip, n, by, year);
}

/** Rooms on two or three sides of a court behind a wall. */
function court(H: House, h: HouseLot, style: 'court' | 'roman' | 'medieval', no: number, flip: number, n: number): void {
  const { L, f } = H;
  const [a, c] = [h.w / 2, h.d / 2];
  const old = style === 'medieval';
  const wall = old ? mix(P.rubble, P.limewashOld, 0.2 + h.k * 0.5) : pick(WASH, h.k);
  const base = old ? wall : style === 'roman' ? mix(P.terracotta, P.plaster, 0.35) : P.porosStone;
  const roof = pick(old ? TILE : style === 'roman' ? [...PALE_TILE, TILE[0]] : PALE_TILE, h.q);
  const deep = Math.min(4.6, h.d * 0.4);
  const tall = h.k < (style === 'roman' ? 0.5 : 0.34) ? 5.5 : 3.1;
  // (the floor of the court, of beaten earth or pebbles)
  L.of(mix(P.rendzinaSoil, n % 2 ? P.limestone : P.mudbrick, 0.45)).quad(f(-a, 0.06, c - 0.2), f(a, 0.06, c - 0.2), f(a, 0.06, -c + 0.2), f(-a, 0.06, -c + 0.2));
  // the rooms at the back, on two floors in the better houses
  H.walls(wall, -a, a, -c, -c + deep, no, tall);
  H.gable(roof, wall, -a, a, -c, -c + deep, tall, deep * 0.19, true);
  const inner: Wall = (u, v, o) => f(u, v, -c + deep + o);
  const back: Wall = (u, v, o) => f(-u, v, -c - o);
  for (const u of [-a * 0.55, a * 0.5]) H.sheet(inner, DARK, u - 0.45, u + 0.45, 0, 1.95, 0.03);
  if (tall > 4) for (const u of [-a * 0.6, 0, a * 0.6]) H.sheet(inner, DARK, u - 0.35, u + 0.35, 3.6, 4.5, 0.03);
  if (tall > 4) for (const u of [-a * 0.4, a * 0.45]) H.sheet(back, DARK, u - 0.3, u + 0.3, 3.8, 4.6, 0.03);
  // a wing along one side, down to the street
  const wide = Math.min(3.6, h.w * 0.36);
  const [x0, x1] = flip > 0 ? [-a, -a + wide] : [a - wide, a];
  const low = 2.9;
  const shops = style === 'roman' && h.half > 2.4 && n < 4;
  const front = shops ? c - 3.6 : c;
  H.walls(wall, x0, x1, -c + deep, front, no, low);
  H.gable(roof, wall, x0, x1, -c + deep - 0.2, front, low, wide * 0.2, false, 0.25);
  const street: Wall = (u, v, o) => f(u, v, c + o);
  if (shops) {
    // rooms open to the street, with a floor over them in half the houses
    const up = n % 2 ? 5.6 : 3.3;
    H.walls(wall, -a, a, c - 3.6, c, no, up);
    H.gable(roof, wall, -a, a, c - 3.6, c, up, 0.72, true, 0.5);
    const m = Math.max(2, Math.round(h.w / 3.6));
    for (let i = 0; i < m; i++) {
      const u = -a + (h.w * (i + 0.5)) / m;
      H.sheet(street, mix(P.porosStone, P.limewash, 0.3), u - 1.25, u + 1.25, 0, 2.6, 0.03);
      H.sheet(street, DARK, u - 1.05, u + 1.05, 0, 2.4, 0.05);
      if ((i + n) % 3 === 0) H.bar(street, P.plaster, u - 1.05, u + 0.2, 0, 0.9, 0.4);
      if (up > 4) H.sheet(street, DARK, u - 0.35, u + 0.35, 3.9, 4.8, 0.03);
    }
    if (n === 1) H.both(P.linenSail, street(-a * 0.8, 2.35, 1.5), street(a * 0.1, 2.35, 1.5), street(a * 0.1, 2.75, 0.02), street(-a * 0.8, 2.75, 0.02));
    return;
  }
  // the street wall with its door, its foot of stone, a coping of tiles
  const [w0, w1] = flip > 0 ? [x1, a] : [-a, x0];
  const g = n === 3 && !old ? 3 : 2.5;
  L.box(wall, f, w0, w1, no, g, c - 0.4, c);
  L.box(roof, f, w0 - 0.05, w1 + 0.05, g, g + 0.14, c - 0.55, c + 0.14);
  H.sheet(street, base, -a, a, no, old ? 0.4 : 0.75, 0.02);
  const d = (w0 + w1) / 2 + flip * 0.3;
  const leaf = pick([P.oakDark, 0x5b3b2a, 0x6c3a2c, 0x4d5a4a], h.q);
  H.sheet(street, old ? P.porosStone : tint(wall, 0.05), d - 0.85, d + 0.85, 0, 2.3, 0.03);
  H.sheet(street, leaf, d - 0.62, d + 0.62, 0, 2.1, 0.05);
  if (n % 2) H.sheet(street, DARK, (x0 + x1) / 2 - 0.3, (x0 + x1) / 2 + 0.3, 1.9, 2.4, 0.03);
  // the far side of the court: a wall, or a porch on posts
  const [s0, s1] = flip > 0 ? [a - 0.35, a] : [-a, -a + 0.35];
  if (n < 3) L.box(wall, f, s0, s1, no, 2.3, -c + deep, c - 0.4);
  else {
    const [p0, p1] = flip > 0 ? [a - 2.1, a] : [-a, -a + 2.1];
    const q = flip > 0 ? p0 : p1;
    L.box(wall, f, s0, s1, no, 2.9, -c + deep, c - 0.4);
    H.both(roof, f(q, 2.35, c - 0.5), f(flip > 0 ? p1 : p0, 2.95, c - 0.5), f(flip > 0 ? p1 : p0, 2.95, -c + deep), f(q, 2.35, -c + deep), tint(roof, -0.1));
    for (const z of [-c + deep + 0.7, (deep - 0.5) / 2, c - 1]) L.box(old ? P.oakDark : P.porosStone, f, q - 0.13, q + 0.13, 0, 2.4, z - 0.13, z + 0.13);
  }
  // in the court: a well or an altar, and jars
  const [mx, mz] = [(w0 + w1) / 2 - flip * 0.2, (deep - 0.4) / 2];
  if (n % 3 === 0) L.heap(P.porosStone, f, mx, mz, [[0.55, 0], [0.5, 0.6], [0.34, 0.6], [0.34, 0.3]], 7);
  else if (n % 3 === 1) L.box(P.porosStone, f, mx - 0.35, mx + 0.35, 0, 0.85, mz - 0.35, mz + 0.35);
  else for (let i = 0; i < 3; i++) L.heap(P.terracotta, f, mx + i * 0.6 - 0.6, mz, [[0.14, 0], [0.28, 0.35], [0.14, 0.7]], 5);
}

/** Two floors, the upper one pushed out over the street. */
function upper(H: House, h: HouseLot, style: 'ottoman' | 'village', no: number, flip: number, n: number, by: Beside): void {
  const { L, f } = H;
  const [a, c] = [h.w / 2, h.d / 2];
  const village = style === 'village';
  const stone = mix(P.rubble, P.limewash, village ? 0.35 : 0.1 + h.k * 0.4);
  const plaster = village ? pick([P.limewash, ...STUCCO], h.q) : pick([P.limewashOld, P.plaster, mix(P.plaster, P.terracotta, 0.22), mix(P.limewash, 0x9fb0b8, 0.35), mix(P.plaster, 0xc9a24a, 0.3)], h.q);
  const roof = pick(TILE, h.k + 0.3);
  // the house takes the front of its lot, a yard lies behind
  const z0 = Math.max(-c, c - 8.5);
  const single = h.k < 0.25;
  const g = single ? 3 : 2.75;
  const e = single ? 3 : 5.55;
  H.walls(stone, -a, a, z0, c, no, g);
  const W = faces(f, -a, a, z0, c);
  const wood = P.oakDark;
  const [d0, d1] = flip > 0 ? [-a + 0.6, -a + 1.75] : [a - 1.75, a - 0.6];
  H.sheet(W.front, mix(P.porosStone, P.limewash, 0.3), d0 - 0.2, d1 + 0.2, 0, 2.35, 0.03);
  H.sheet(W.front, pick([wood, 0x6b4632, 0x4a5f52], h.q), d0, d1, 0, 2.15, 0.05);
  const shop = h.half > 2.3 && n % 3 === 0;
  if (shop) {
    const [u0, u1] = flip > 0 ? [-a + 2.3, a - 0.5] : [-a + 0.5, a - 2.3];
    H.sheet(W.front, DARK, u0, u1, 0.7, 2.3, 0.04);
    H.bar(W.front, wood, u0, u1, 0.55, 0.7, 0.6);
    H.both(wood, W.front(u0, 2.15, 1.1), W.front(u1, 2.15, 1.1), W.front(u1, 2.5, 0.02), W.front(u0, 2.5, 0.02));
  } else for (const t of [0.3, 0.7]) {
    const u = flip > 0 ? d1 + 0.4 + (a - d1 - 0.4) * t : -a + (d0 - 0.4 + a) * t;
    H.win(W.front, u, 1.05, 0.6, single ? 1.1 : 0.8, { shut: village ? pick(SHUTTER, h.k) : undefined, trim: village ? P.limewash : undefined });
  }
  if (single) {
    H.hip(roof, -a, a, z0, c, e, 1.5, 0.35);
    H.sheet(W.back, DARK, -0.45, 0.45, 0, 1.9, 0.03);
    return yard(H, h, no, z0, stone, n);
  }
  // the upper floor: over the street by more where the street allows it
  const out = village ? 0 : n === 5 ? 0 : h.half < 2 ? 0.45 : 0.85;
  const part = !village && n % 2 === 1; // (only a bay of it)
  const [b0, b1] = part ? (flip > 0 ? [-a * 0.15, a] : [-a, a * 0.15]) : [-a, a];
  const zc = c + out;
  H.walls(plaster, -a, a, z0, part ? c : zc, g, e);
  if (part) H.walls(tint(plaster, 0.02), b0, b1, c - 0.1, zc, g, e);
  if (out) {
    L.of(wood).quad(f(b0, g, c), f(b1, g, c), f(b1, g, zc), f(b0, g, zc));
    H.bar((u, v, o) => f(u, v, zc + o), wood, b0, b1, g, g + 0.16, 0.05, false);
    for (let i = 0; i <= 3; i++) {
      const u = b0 + 0.12 + ((b1 - b0 - 0.4) * i) / 3;
      const T = L.of(wood);
      T.quad(f(u, g - out * 0.95, c + 0.02), f(u + 0.16, g - out * 0.95, c + 0.02), f(u + 0.16, g, zc - 0.1), f(u, g, zc - 0.1));
      T.quad(f(u + 0.16, g - out * 0.95, c + 0.02), f(u + 0.16, g - 0.12, c + 0.02), f(u + 0.16, g - 0.02, zc - 0.1), f(u + 0.16, g - 0.06, zc - 0.1));
    }
  }
  const up = faces(f, -a, a, z0, zc);
  const shut = village ? pick(SHUTTER, h.k) : undefined;
  const m = Math.max(3, Math.round((b1 - b0) / (village ? 2.3 : 1.35)));
  for (let i = 0; i < m; i++) H.win(up.front, b0 + ((b1 - b0) * (i + 0.5)) / m, 3.55, village ? 0.85 : 0.7, village ? 1.5 : 1.25, { trim: village ? P.limewash : wood, shut });
  if (part) H.win((u, v, o) => f(u, v, c + o), flip > 0 ? (-a + b0) / 2 : (b1 + a) / 2, 3.55, 0.7, 1.2, { trim: wood });
  if (village && n % 2) {
    // a balcony on marble brackets or of plain iron
    H.bar(W.front, P.limestone, -1.1, 1.1, g, g + 0.13, 0.9);
    rail(H, W.front, P.castIron, -1.1, 1.1, g + 0.13, 0.9);
  }
  for (const u of [-a * 0.5, a * 0.5]) H.win(up.back, u, 3.5, 0.8, 1.2, { trim: P.limewashOld, shut });
  H.sheet(up.back, DARK, -0.45, 0.45, 0, 1.9, 0.03);
  for (const [w, cover] of [[up.right, by.right], [up.left, by.left]] as const) if (cover < 4) for (const t of [-0.45, 0.35]) H.win(w, (zc + z0) / -2 * (w === up.right ? 1 : -1) + t * 5, 3.6, 0.7, 1.1, { trim: wood });
  H.hip(roof, -a, a, z0, zc, e, 1.75, village ? 0.35 : 0.7);
  L.box(mix(P.rubble, P.limewash, 0.5), f, a * 0.4, a * 0.4 + 0.6, e + 0.5, e + 2.2, z0 + 1.4, z0 + 2);
  yard(H, h, no, z0, stone, n);
}
/** The walls of a yard behind a house. */
function yard(H: House, h: HouseLot, no: number, z0: number, stone: number, n: number): void {
  const [a, c] = [h.w / 2, h.d / 2];
  if (z0 < -c + 1.5) return;
  H.L.box(stone, H.f, -a, a, no, 1.9, -c, -c + 0.4);
  if (n % 2) H.L.box(tint(stone, -0.02), H.f, a - 0.4, a, no, 1.9, -c + 0.4, z0);
  if (n < 2) {
    H.L.box(stone, H.f, -a + 0.1, -a + 2.6, no, 2, -c + 0.4, Math.min(z0 - 0.3, -c + 3));
    H.L.box(P.coppi, H.f, -a, -a + 2.75, 2, 2.15, -c + 0.3, Math.min(z0 - 0.2, -c + 3.1));
  }
}
/** An iron rail: posts far apart, two bars. */
function rail(H: House, w: Wall, color: number, u0: number, u1: number, v: number, o: number): void {
  for (const y of [0.08, 0.88]) H.both(color, w(u0, v + y, o - 0.03), w(u1, v + y, o - 0.03), w(u1, v + y + 0.07, o - 0.03), w(u0, v + y + 0.07, o - 0.03));
  const m = Math.round((u1 - u0) / 0.28);
  for (let i = 0; i <= m; i++) {
    const u = u0 + ((u1 - u0 - 0.03) * i) / m;
    H.sheet(w, color, u, u + 0.03, v, v + 0.9, o - 0.03);
  }
  for (const s of [u0, u1]) H.both(color, w(s, v + 0.88, 0), w(s, v + 0.88, o), w(s, v + 0.95, o), w(s, v + 0.95, 0));
}

/** Stucco, pilasters, a marble balcony, palmettes of clay along the eaves. */
function neo(H: House, h: HouseLot, no: number, flip: number, n: number, by: Beside, year: number): void {
  const { L, f } = H;
  const [a, c] = [h.w / 2, h.d / 2];
  const z0 = Math.max(-c, c - 10.5);
  const two = h.q >= 0.45;
  const e = two ? 8.3 : 4.5;
  const wall = pick(STUCCO, h.k);
  const trim = mix(P.limewash, P.marble, 0.5);
  const roof = pick(TILE, h.q + 0.4);
  const shut = pick(SHUTTER, h.k + 0.2);
  H.walls(wall, -a, a, z0, c, no, e);
  const W = faces(f, -a, a, z0, c);
  const shop = two && h.half > 3.5 && n !== 4;
  H.sheet(W.front, tint(mix(P.limestone, wall, 0.2), -0.03), -a, a, no, 0.7, 0.05);
  // pilasters and mouldings
  for (const u of n < 3 ? [-a, a - 0.5] : [-a, -0.25, a - 0.5]) H.bar(W.front, trim, u, u + 0.5, 0.7, e - 0.5, 0.09);
  H.bar(W.front, trim, -a, a, e - 0.5, e, 0.28, false);
  if (two) H.bar(W.front, trim, -a, a, 4, 4.25, 0.12, false);
  const m = h.w > 10.5 ? 4 : 3;
  const at = (i: number) => -a + (h.w * (i + 0.5)) / m;
  const door = flip > 0 ? 0 : m - 1;
  const mid = m === 3 ? 1 : flip > 0 ? 2 : 1;
  for (let i = 0; i < m; i++) {
    const u = at(i);
    if (i === door) {
      H.sheet(W.front, trim, u - 0.85, u + 0.85, 0, 3.2, 0.07);
      H.sheet(W.front, pick([0x5a3a26, P.shutterGreen, 0x3b4a5c], h.k), u - 0.6, u + 0.6, 0.15, 2.5, 0.09);
      H.sheet(W.front, GLASS, u - 0.6, u + 0.6, 2.6, 3, 0.09);
    } else if (shop) {
      H.sheet(W.front, trim, u - 1.15, u + 1.15, 0, 3.3, 0.07);
      H.sheet(W.front, year < 1900 ? DARK : GLASS, u - 0.95, u + 0.95, 0.3, 3, 0.09);
      if ((i + n) % 2) H.both(pick(AWNING, h.q + i * 0.1), W.front(u - 1.2, 2.45, 1.3), W.front(u + 1.2, 2.45, 1.3), W.front(u + 1.2, 3.2, 0.1), W.front(u - 1.2, 3.2, 0.1));
    } else H.win(W.front, u, 1.35, 0.95, 1.9, { trim, shut, sill: trim });
    if (!two) continue;
    const tall = i === mid || n === 2;
    H.win(W.front, u, tall ? 4.4 : 5, 0.95, tall ? 2.5 : 1.9, { trim, shut, ...(tall ? {} : { sill: trim }) });
    if (n % 2 === 0) H.bar(W.front, trim, u - 0.75, u + 0.75, 7.15, 7.32, 0.18, false);
  }
  if (two) {
    const u = at(mid);
    const w = n === 2 ? h.w / 2 - 0.7 : 1.35;
    const o = n === 2 ? 0 : u;
    H.bar(W.front, P.marble, o - w, o + w, 4.22, 4.36, 1);
    for (const s of [-w + 0.25, w - 0.45]) H.bar(W.front, P.marble, o + s, o + s + 0.2, 3.75, 4.22, 0.7);
    rail(H, W.front, P.castIron, o - w, o + w, 4.36, 1);
  }
  // the palmettes stand on the eaves
  const T = L.of(mix(P.terracotta, P.terracottaPainted, 0.35));
  const s = h.w / Math.round(h.w / 0.62);
  for (let u = -a + s / 2; u < a; u += s) T.tri(f(u - 0.15, e + 0.02, c + 0.3), f(u + 0.15, e + 0.02, c + 0.3), f(u, e + 0.42, c + 0.3));
  H.hip(roof, -a, a, z0, c, e, 1.5, 0.25);
  for (const u of [-a * 0.5, a * 0.5]) {
    H.win(W.back, u, 1.2, 0.9, 1.5, { trim, shut });
    if (two) H.win(W.back, u, 5, 0.9, 1.6, { trim, shut });
  }
  for (const [w, cover] of [[W.right, by.right], [W.left, by.left]] as const) for (const v of two ? [1.3, 5] : [1.3]) if (cover < v) for (const t of [-2.3, 2.3]) H.win(w, ((z0 + c) / 2) * (w === W.right ? -1 : 1) + t, v, 0.9, 1.7, { trim, shut });
  yard(H, h, no, z0, mix(P.rubble, P.limewash, 0.5), n);
}

/** Low houses of the years after the earthquake, and the refugees' small ones. */
function low(H: House, h: HouseLot, style: 'quake' | 'refugee', no: number, flip: number, n: number, by: Beside, year: number): void {
  const { L, f } = H;
  const [a, c] = [h.w / 2, h.d / 2];
  const small = style === 'refugee';
  const z0 = Math.max(-c, c - (small ? 7.5 : 9.5));
  const wall = small ? pick([P.limewash, P.whitewashAged, 0xe5d3a8, 0xbfcdd0, 0xe2c6b0], h.k) : pick(CONCRETE, h.k);
  const two = !small && h.q > 0.62;
  const e = two ? 6.9 : small ? 3.1 : 3.8;
  const trim = mix(P.concreteWhite, P.limewash, 0.5);
  const shut = pick(SHUTTER, h.q);
  H.walls(wall, -a, a, z0, c, no, e);
  const W = faces(f, -a, a, z0, c);
  H.sheet(W.front, mix(P.concrete, wall, 0.3), -a, a, no, 0.5, 0.04);
  const m = h.w > 10 ? 4 : 3;
  const door = flip > 0 ? 0 : m - 1;
  const shop = !small && h.half > 3.5 && n % 2 === 0;
  for (let i = 0; i < m; i++) {
    const u = -a + (h.w * (i + 0.5)) / m;
    if (i === door) {
      H.sheet(W.front, trim, u - 0.7, u + 0.7, 0, 2.5, 0.05);
      H.sheet(W.front, pick([0x5a4a3a, 0x4b6a5c, 0x6b7f8a], h.q), u - 0.5, u + 0.5, 0, 2.3, 0.07);
      H.bar(W.front, trim, u - 0.9, u + 0.9, 2.6, 2.72, 0.7);
    } else if (shop) {
      H.sheet(W.front, GLASS, u - 1, u + 1, 0.4, 2.6, 0.05);
      if ((i + n) % 3) H.both(pick(AWNING, h.q + i * 0.1), W.front(u - 1.15, 2.35, 1.3), W.front(u + 1.15, 2.35, 1.3), W.front(u + 1.15, 2.95, 0.05), W.front(u - 1.15, 2.95, 0.05));
    } else H.win(W.front, u, 1.1, small ? 0.8 : 1.3, 1.3, { shut, trim: small ? undefined : trim });
    if (two) H.win(W.front, u, 4.5, 1.3, 1.4, { shut, trim });
  }
  if (two && n % 2) {
    H.bar(W.front, trim, -a * 0.6, a * 0.6, 3.5, 3.65, 1);
    H.both(wall, W.front(-a * 0.6, 3.65, 0.97), W.front(a * 0.6, 3.65, 0.97), W.front(a * 0.6, 4.4, 0.97), W.front(-a * 0.6, 4.4, 0.97));
  }
  if (small || n % 3 === 1) H.hip(pick(TILE, h.k + 0.4), -a, a, z0, c, e, 1.5, 0.35);
  else {
    // a flat roof behind a parapet with bands
    for (const v of [e - 0.45, e + 0.1]) H.bar(W.front, trim, -a, a, v, v + 0.14, 0.16, false);
    L.of(mix(P.concrete, P.limestone, 0.4)).quad(f(-a, e - 0.1, c), f(a, e - 0.1, c), f(a, e - 0.1, z0), f(-a, e - 0.1, z0));
    for (const [x0, x1, y0, y1] of [[-a, a, c - 0.2, c], [-a, a, z0, z0 + 0.2], [-a, -a + 0.2, z0, c], [a - 0.2, a, z0, c]]) L.box(wall, f, x0, x1, e - 0.1, e + 0.5, y0, y1);
  }
  for (const u of [-a * 0.5, a * 0.5]) H.win(W.back, u, 1.1, 0.9, 1.3, { shut });
  for (const [w, cover] of [[W.right, by.right], [W.left, by.left]] as const) if (cover < 2) for (const t of [-2, 2]) H.win(w, ((z0 + c) / 2) * (w === W.right ? -1 : 1) + t, 1.1, 0.9, 1.3, { shut });
  yard(H, h, no, z0, mix(P.concrete, P.limewash, 0.4), year > 1940 ? n : 1);
}

/** Flats: slabs of balconies with their awnings, shops below, a floor set back at the top, water heaters on the roof. */
function flats(H: House, h: HouseLot, floors: number, no: number, flip: number, n: number, by: Beside, year: number): void {
  const { L, f } = H;
  const [a, c] = [h.w / 2, h.d / 2];
  const wall = pick(CONCRETE, h.k);
  const pale = mix(P.concreteWhite, P.white, 0.3);
  const face = floors > 3 ? c - 1.2 : c - 1;
  const top = 0.4 + floors * 3;
  const old = year < 1978;
  const canvas = pick(AWNING, h.q);
  const W = faces(f, -a, a, -c, face);
  H.walls(wall, -a, a, -c, face, no, top);
  const roofs = mix(P.concrete, P.limestone, 0.5);
  L.of(roofs).quad(f(-a, top, face), f(a, top, face), f(a, top, -c), f(-a, top, -c));
  // (paving from the house to the pavement)
  L.box(mix(P.paving, P.limestone, 0.3), f, -a, a, no, 0.07, face, c + 0.12);
  // the ground floor: shops, or cars between the piers
  const shop = h.half > 3.5 || n % 2 === 0;
  const glass = shop && floors > 3 ? GLASS : DARK;
  const m = Math.max(2, Math.round(h.w / 3.8));
  const door = flip > 0 ? 0 : m - 1;
  for (let i = 0; i < m; i++) {
    const [u0, u1] = [-a + (h.w * i) / m + 0.25, -a + (h.w * (i + 1)) / m - 0.25];
    if (i === door) {
      H.sheet(W.front, P.marble, u0, u1, 0, 2.9, 0.03);
      H.sheet(W.front, GLASS, (u0 + u1) / 2 - 0.8, (u0 + u1) / 2 + 0.8, 0, 2.4, 0.05);
      continue;
    }
    H.sheet(W.front, glass, u0, u1, shop ? 0.25 : 0, 2.6, 0.03);
    if (shop && floors > 3) H.sheet(W.front, pick([0x8a2f2a, 0x2f5a7a, 0xe3d9c2, 0x3d6b4a, 0xd1a23c, 0x3a3a3c], h.q + i * 0.17), u0, u1, 2.62, 3.05, 0.06);
  }
  // the floors: a slab from side to side, or two; railings of rods, glass or a parapet
  const inset = n === 1 ? 0 : 0.15;
  const solid = old ? n % 3 === 0 : n % 4 === 0;
  const railing = solid ? pale : n % 3 === 1 ? mix(P.glassBlue, P.concrete, 0.55) : mix(P.steel, P.castIron, 0.35);
  const runs: [number, number][] = n === 2 || n === 4 ? [[-a + 0.2, -0.3], [0.3, a - 0.2]] : n === 5 ? [[flip > 0 ? -a + 0.2 : -a * 0.3, flip > 0 ? a * 0.3 : a - 0.2]] : [[-a + inset, a - inset]];
  const doors = Math.max(3, Math.round(h.w / 2.9));
  for (let s = 1; s < floors; s++) {
    const v = 0.4 + s * 3;
    for (const [u0, u1] of runs) {
      H.bar(W.front, pale, u0, u1, v - 0.18, v, 1.2);
      const g = (u: number, y: number, o: number) => W.front(u, v + y, o);
      const r0 = solid ? 0 : 0.14;
      H.both(railing, g(u0, r0, 1.17), g(u1, r0, 1.17), g(u1, 0.95, 1.17), g(u0, 0.95, 1.17));
      for (const u of [u0, u1]) H.both(railing, g(u, r0, 0), g(u, r0, 1.17), g(u, 0.95, 1.17), g(u, 0.95, 0));
    }
    for (let i = 0; i < doors; i++) {
      const u = -a + (h.w * (i + 0.5)) / doors;
      const k = (h.k * 37 + s * 0.37 + i * 0.61) % 1;
      H.sheet(W.front, k < 0.3 ? mix(wall, P.white, 0.5) : GLASS, u - 0.85, u + 0.85, v, v + 2.2, 0.03);
      if (k > 0.56 && runs.some(([u0, u1]) => u > u0 && u < u1)) H.both(k > 0.9 ? pick(AWNING, k) : canvas, W.front(u - 1.3, v + 1.5 + k * 0.4, 1.35), W.front(u + 1.3, v + 1.5 + k * 0.4, 1.35), W.front(u + 1.3, v + 2.6, 0.05), W.front(u - 1.3, v + 2.6, 0.05));
    }
    // the back: kitchens on small balconies
    for (const u of [-a * 0.52, a * 0.52]) H.sheet(W.back, GLASS, u - 0.7, u + 0.7, v + 0.9, v + 2.1, 0.03);
    if (s % 2 === n % 2) {
      H.bar(W.back, pale, -1.4, 1.4, v - 0.16, v, 1);
      H.both(pale, W.back(-1.4, v, 0.97), W.back(1.4, v, 0.97), W.back(1.4, v + 0.9, 0.97), W.back(-1.4, v + 0.9, 0.97));
    }
    for (const [w, cover] of [[W.right, by.right], [W.left, by.left]] as const) if (cover < v && floors < 4) for (const t of [-2.6, 2.6]) H.sheet(w, GLASS, t - 0.6, t + 0.6, v + 0.9, v + 2.1, 0.03);
  }
  for (const [x0, x1, z0, z1] of [[-a, a, face - 0.15, face], [-a, a, -c, -c + 0.15], [-a, -a + 0.15, -c, face], [a - 0.15, a, -c, face]]) L.box(wall, f, x0, x1, top, top + 0.75, z0, z1);
  if (floors > 3 && n !== 3) {
    // the flat at the top, set back
    const e = top + 2.9;
    H.walls(tint(wall, 0.02), -a + 0.3, a - 0.3, -c + 1.6, face - 2.4, top, e);
    L.box(pale, f, -a + 0.1, a - 0.1, e, e + 0.16, -c + 1.4, face - 1.6);
    for (let i = 0; i < 3; i++) H.sheet((u, v, o) => f(u, v, face - 2.4 + o), GLASS, -a + (h.w * (i + 0.5)) / 3 - 1, -a + (h.w * (i + 0.5)) / 3 + 1, top + 0.1, top + 2.3, 0.03);
  }
  const r = top + (floors > 3 && n !== 3 ? 3.06 : 0.02);
  if (floors < 4 && n % 3 === 0) H.hip(pick(TILE, h.k), -a, a, -c, face, top + 0.72, 1.7, 0.3);
  else {
    L.box(tint(wall, -0.02), f, flip * a * 0.35 - 1.4, flip * a * 0.35 + 1.4, r, r + 2.3, -2.2, 0.8);
    if (!old) for (let i = 0; i < Math.min(4, floors - 1); i++) {
      // a water heater: the tank, and the panel that leans against it
      const [x, z] = [-flip * (0.6 + (i % 2) * 1.9) - (flip > 0 ? 0.2 : -0.2), -1.5 - Math.floor(i / 2) * 2];
      L.box(0xd9dcdc, f, x - 0.6, x + 0.6, r + 1, r + 1.5, z - 0.5, z - 0.05);
      H.both(0x27384e, f(x - 0.75, r + 0.15, z + 1.2), f(x + 0.75, r + 0.15, z + 1.2), f(x + 0.75, r + 1.05, z), f(x - 0.75, r + 1.05, z), P.steel);
    }
    else L.box(P.castIron, f, 0, 0.05, r, r + 2.6, -1, -0.95);
  }
}

/** What is left where a house has fallen: stumps of its walls and a heap. */
function ruin(L: Layers, h: HouseLot, f: Fr, year: number): void {
  const [a, c] = [h.w / 2, h.d / 2];
  const wall = year < 700 ? mix(P.porosStone, P.mudbrick, h.k * 0.7) : mix(P.rubble, P.limewashOld, h.k * 0.4);
  const t = 0.5;
  const s = year < 1000 ? 0.75 : 1.3;
  L.box(wall, f, -a, a * (h.k - 0.3), -0.2, s * (0.5 + h.k * 1.5), -c, -c + t);
  L.box(tint(wall, -0.04), f, -a, -a + t, -0.2, s * (0.7 + h.q * 1.5), -c, c * (h.q - 0.2));
  L.box(wall, f, a - t, a, -0.2, s * (0.4 + h.k * 0.8), -c * 0.5, c * 0.9);
  L.box(tint(wall, 0.03), f, -a * 0.9, a * 0.1, -0.2, s * (0.35 + h.q * 0.6), c - t, c);
  L.box(wall, f, -a * 0.2, a, -0.2, s * 0.6 * (0.4 + h.q), -c * 0.2, -c * 0.2 + t);
  if (h.q > 0.35) L.heap(mix(mix(P.rendzinaSoil, P.earth, 0.3), wall, 0.3), f, a * (h.k - 0.4), c * (0.5 - h.q * 0.6), [[1.6 + h.k * 1.6, 0], [1 + h.k, 0.3 + h.k * 0.2], [0, 0.4 + h.k * 0.4]], 6, 0.6 + h.q * 0.4);
}
