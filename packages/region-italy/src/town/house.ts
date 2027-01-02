import { P, mix, tint, type Vec3 } from '@ah/kit';
import { Layers, frame } from './small';

/*
 * One of the ordinary houses between party walls: what its front, its back, its free sides and its roof look like in
 * each age. Every age has five fronts or more, and a house keeps its place in the list, so that a shop stays a shop.
 * A front costs some hundred and fifty to three hundred triangles, all in one piece with the houses beside it.
 */
export type Style = 'roman' | 'hut' | 'stone' | 'plaster' | 'baroque' | 'shutters' | 'today' | 'rubble' | 'fifties';
export interface HouseLot {
  /** Its number: houses side by side have numbers that follow each other. */
  n: number;
  x: number;
  z: number;
  rotY: number;
  w: number;
  d: number;
  /** Its chance numbers. */
  k: number;
  q: number;
  /** Half the width of the street before it. */
  half: number;
}
/** What stands against a house: the height up to which its left and right are covered, and whether a house stands across the street. */
export interface Beside {
  left: number;
  right: number;
  across: boolean;
}

const STONE = [P.pietraForte, tint(P.pietraForte, 0.05), mix(P.pietraForte, P.cotto, 0.35), mix(P.cotto, P.pietraForte, 0.3), P.cotto, mix(P.rubble, P.pietraForte, 0.5), mix(P.tufa, P.cotto, 0.3)];
const PLASTER = [P.intonacoOchre, P.intonacoCream, mix(P.intonacoOchre, P.intonacoCream, 0.5), mix(P.intonacoSienna, P.intonacoCream, 0.45), P.intonacoRose, mix(P.intonacoCream, P.travertine, 0.5), mix(P.intonacoRed, P.intonacoOchre, 0.55), mix(P.pinkWash, P.plaster, 0.4)];
export const TILE = [P.coppi, tint(P.coppi, -0.05), mix(P.coppi, 0x8f7a62, 0.35), tint(P.coppi, 0.04), mix(P.coppi, P.cotto, 0.4)];
const SHUTTER = [P.shutterGreen, P.voletVert, 0x6b4a34, 0x3f5c4a, 0x7c7468];
const CLOTH = [0xf1ede2, 0xe7e2d4, 0xb9c8d6, 0xf1ede2, 0xc98f7a, 0xd8c78f, 0x8fa9b8];
export const pick = <T,>(l: T[], k: number): T => l[Math.floor(k * 9973) % l.length];
export const old = (c: number, by: number) => mix(c, 0x9a8a70, by);
const SHADE = P.windowDark;
const DARK = 0x2e2620;

interface Look {
  wall: number;
  trim: number;
  floors: number;
  high: number;
  roof: number;
  shutters: number | null;
}
function look(h: HouseLot, style: Style): Look {
  const more = h.q < 0.4 ? 1 : 0;
  const base = 2 + (h.k < 0.5 ? 1 : 0) + (h.d > 8 && h.q > 0.78 ? 1 : 0);
  const roof = pick(TILE, h.q + 0.13);
  const plaster = pick(PLASTER, h.k + 0.31);
  switch (style) {
    case 'roman':
      return { wall: h.k < 0.4 ? mix(P.cotto, P.plaster, 0.25) : mix(P.plaster, P.intonacoOchre, h.q * 0.5), trim: P.terracottaPainted, floors: h.k < 0.34 ? 3 : h.k < 0.75 ? 2 : 1, high: 3.1, roof, shutters: null };
    case 'stone':
      return { wall: pick(STONE, h.k), trim: tint(pick(STONE, h.k), -0.08), floors: base, high: 3.15, roof: old(roof, 0.25), shutters: null };
    case 'plaster':
      return { wall: h.k < 0.25 ? old(pick(STONE, h.k), 0.1) : old(plaster, 0.18), trim: h.k < 0.25 ? P.pietraForte : P.pietraSerena, floors: base, high: 3.25, roof: old(roof, 0.15), shutters: null };
    case 'baroque':
      return { wall: h.k < 0.15 ? old(pick(STONE, h.k), 0.1) : old(plaster, 0.14), trim: h.k < 0.5 ? P.pietraSerena : P.travertine, floors: base + (more && h.k > 0.3 ? 1 : 0), high: 3.25, roof: old(roof, 0.16), shutters: null };
    case 'shutters':
      return { wall: h.k < 0.12 ? pick(STONE, h.k) : old(plaster, 0.2), trim: P.travertine, floors: base + more, high: 3.25, roof: old(roof, 0.18), shutters: pick(SHUTTER, h.q) };
    case 'today':
      return { wall: h.k < 0.14 ? tint(pick(STONE, h.k), 0.03) : plaster, trim: P.travertine, floors: base + more, high: 3.25, roof, shutters: pick(SHUTTER, h.q) };
    default:
      return { wall: pick([P.pebbledash, 0xd8cdb2, 0xcfc4ae, mix(P.cotto, P.plaster, 0.4)], h.k), trim: P.concreteWhite, floors: base + more, high: 3.1, roof: tint(roof, 0.03), shutters: pick([0x6b5a48, 0x8a8478, 0x55654f], h.q) };
  }
}
/** The height of a house's eaves. */
export const eaves = (h: HouseLot, style: Style): number => {
  const K = look(h, style);
  return K.floors * K.high + 0.5 + h.q * 0.5;
};

/** What a front is made of: the ground floor, the windows, and what makes it different from the next one. */
type Ground = 'arch' | 'arches' | 'stall' | 'portal' | 'pane' | 'panes' | 'pent';
type Win = 'slot' | 'arched' | 'twin' | 'cross' | 'framed' | 'hooded' | 'plain';
type Extra = 'jetty' | 'gallery' | 'strips' | 'pole' | 'bands' | 'sgraffito' | 'altana' | 'mended' | 'quoins' | 'niche' | 'balcony' | 'mezzanine' | 'base' | 'raised' | 'terrace' | 'flowers' | 'sign' | 'dado' | 'slab' | 'lamp';
type Front = [Ground, Win, ...Extra[]];
const FRONTS: Partial<Record<Style, Front[]>> = {
  roman: [['stall', 'plain', 'balcony', 'dado'], ['portal', 'slot', 'dado'], ['pent', 'plain', 'dado'], ['panes', 'slot', 'bands'], ['stall', 'slot', 'gallery']],
  stone: [['stall', 'arched'], ['arches', 'twin', 'bands'], ['stall', 'slot', 'jetty'], ['arch', 'arched', 'strips'], ['arch', 'slot', 'gallery'], ['arches', 'arched', 'pole'], ['stall', 'twin', 'altana']],
  plaster: [['portal', 'framed', 'bands'], ['stall', 'cross', 'bands'], ['arch', 'framed', 'jetty'], ['portal', 'arched', 'sgraffito'], ['arches', 'framed', 'altana'], ['stall', 'plain', 'mended'], ['stall', 'framed', 'quoins']],
  baroque: [['portal', 'hooded', 'quoins'], ['stall', 'framed', 'mezzanine', 'bands'], ['portal', 'framed', 'balcony', 'bands'], ['arches', 'plain', 'niche'], ['stall', 'hooded', 'bands', 'altana'], ['arch', 'framed', 'jetty', 'niche'], ['portal', 'cross', 'mended']],
  shutters: [['pane', 'framed', 'balcony', 'bands'], ['panes', 'framed', 'base', 'bands'], ['stall', 'plain', 'raised', 'niche'], ['portal', 'hooded', 'balcony', 'quoins'], ['pane', 'plain', 'sign', 'terrace'], ['arches', 'framed', 'mezzanine', 'lamp'], ['pane', 'hooded', 'base', 'altana']],
  today: [['pane', 'framed', 'balcony', 'flowers', 'bands'], ['panes', 'framed', 'base', 'sign'], ['arches', 'plain', 'mended', 'flowers', 'terrace'], ['portal', 'hooded', 'balcony', 'quoins', 'lamp'], ['pane', 'plain', 'sign', 'terrace'], ['arches', 'framed', 'raised', 'niche'], ['pane', 'hooded', 'base', 'altana', 'flowers']],
  fifties: [['panes', 'plain', 'slab'], ['pane', 'plain', 'slab', 'sign'], ['portal', 'plain', 'bands'], ['panes', 'framed', 'base'], ['pane', 'framed', 'slab', 'terrace']],
};

/** A wall seen from outside: u to the right, v up, o out of it. */
type Wall = (u: number, v: number, o: number) => Vec3;

export function house(L: Layers, h: HouseLot, style: Style, year: number, y0: number, by: Beside): void {
  const f = frame(h.x, y0, h.z, h.rotY);
  const K = look(h, style);
  const list = FRONTS[style] ?? FRONTS.stone!;
  const [ground, win, ...extras] = list[(h.n * 2 + (h.k < 0.5 ? 0 : 1)) % list.length]; // (never the same as next door)
  const has = (e: Extra) => extras.includes(e);
  const [a, c] = [h.w / 2, h.d / 2];
  const e = eaves(h, style);
  const rise = h.d * 0.17;
  const first = 0.5 + K.high;
  // upper floors pushed out over the street on brackets (the communes forbid it from the thirteenth century on, and it is slow to go)
  const out = has('jetty') && h.half > 1.5 ? (h.half < 2.5 ? 0.45 : 0.75) : 0;
  const cu = c + out;
  const front: Wall = (u, v, o) => f(u, v, (v >= first - 0.01 ? cu : c) + o);
  const back: Wall = (u, v, o) => f(-u, v, -c - o);
  const right: Wall = (u, v, o) => f(a + o, v, -u);
  const left: Wall = (u, v, o) => f(-a - o, v, u);

  const sheet = (w: Wall, color: number, u0: number, u1: number, v0: number, v1: number, o: number) => L.of(color).quad(w(u0, v0, o), w(u1, v0, o), w(u1, v1, o), w(u0, v1, o));
  /** The same wall, all of it in the plane it has at one height. */
  const level = (w: Wall, v0: number): Wall => (u, v, o) => {
    const p = w(u, v0, o);
    return [p[0], p[1] + v - v0, p[2]];
  };
  const twoSided = (color: number, q: readonly [Vec3, Vec3, Vec3, Vec3], under = color) => {
    L.of(color).quad(q[0], q[1], q[2], q[3]);
    L.of(under).quad(q[3], q[2], q[1], q[0]);
  };
  /** Something standing out of a wall: four faces, and its underside. */
  const bar = (w: Wall, color: number, u0: number, u1: number, v0: number, v1: number, o1: number, under = true) => {
    const T = L.of(color);
    const g = level(w, v0);
    T.quad(g(u0, v0, o1), g(u1, v0, o1), g(u1, v1, o1), g(u0, v1, o1));
    T.quad(g(u0, v1, o1), g(u1, v1, o1), g(u1, v1, 0), g(u0, v1, 0));
    if (under) T.quad(g(u0, v0, 0), g(u1, v0, 0), g(u1, v0, o1), g(u0, v0, o1));
    T.quad(g(u1, v0, o1), g(u1, v0, 0), g(u1, v1, 0), g(u1, v1, o1));
    T.quad(g(u0, v0, 0), g(u0, v0, o1), g(u0, v1, o1), g(u0, v1, 0));
  };
  /** The head of an arch: round, or flatter. */
  const head = (w: Wall, color: number, u0: number, u1: number, v: number, o: number, n = 4, squash = 1) => {
    const [m, r] = [(u0 + u1) / 2, (u1 - u0) / 2];
    const T = L.of(color);
    for (let i = 0; i < n; i++) {
      const [s, t] = [(i * Math.PI) / n, ((i + 1) * Math.PI) / n];
      T.tri(w(m, v, o), w(m + Math.cos(s) * r, v + Math.sin(s) * r * squash, o), w(m + Math.cos(t) * r, v + Math.sin(t) * r * squash, o));
    }
  };
  /** An opening with a round head, in a surround. */
  const arch = (color: number, u0: number, u1: number, v: number) => {
    const w = level(front, 0);
    sheet(w, K.trim, u0 - 0.2, u1 + 0.2, 0, v, 0.03);
    head(w, K.trim, u0 - 0.2, u1 + 0.2, v, 0.03, 6);
    sheet(w, color, u0, u1, 0, v, 0.05);
    head(w, color, u0, u1, v, 0.05, 6);
  };
  /** Cloths on a line. */
  const cloths = (w: Wall, u0: number, u1: number, v: number, o: number, n: number, seed: number) => {
    twoSided(P.plaster, [w(u0, v, o), w(u1, v, o), w(u1, v + 0.025, o), w(u0, v + 0.025, o)]);
    for (let i = 0; i < n; i++) {
      const s = (seed * 53 + i * 0.37) % 1;
      const [x0, x1, drop] = [u0 + ((u1 - u0) * (i + 0.12)) / n, u0 + ((u1 - u0) * (i + 0.6 + s * 0.3)) / n, 0.55 + s * 0.6];
      twoSided(pick(CLOTH, s + seed), [w(x0, v - drop, o), w(x1, v - drop * 0.96, o), w(x1, v, o), w(x0, v, o)]);
    }
  };
  /** A handrail `o` out from a wall. */
  const handrail = (g: Wall, color: number, u0: number, u1: number, v: number, o: number, t = 0.07) => {
    twoSided(color, [g(u0, v, o), g(u1, v, o), g(u1, v + t, o), g(u0, v + t, o)]);
    L.of(color).quad(g(u0, v + t, o), g(u1, v + t, o), g(u1, v + t, o - t), g(u0, v + t, o - t));
  };
  /** An iron balcony, or one of timber before iron was cheap. */
  const balcony = (w: Wall, m: number, v: number, wide: number, deep: number, iron = true) => {
    const [u0, u1] = [m - wide / 2, m + wide / 2];
    bar(w, iron ? K.trim : P.oakDark, u0, u1, v - 0.14, v, deep);
    const R = iron ? P.castIron : P.oak;
    const g = level(w, v);
    const n = Math.round(wide / (iron ? 0.3 : 0.5));
    const t = iron ? 0.035 : 0.09;
    for (let i = 0; i <= n; i++) sheet(g, R, u0 + ((wide - t) * i) / n, u0 + ((wide - t) * i) / n + t, v, v + 0.9, deep - 0.05);
    handrail(g, R, u0, u1, v + 0.88, deep);
    for (const s of [u0, u1]) twoSided(R, [g(s, v + 0.5, 0), g(s, v + 0.5, deep), g(s, v + 0.56, deep), g(s, v + 0.56, 0)]);
  };

  // ---- the walls: the ground floor, and the floors above it where they are pushed out or added later
  const upper = has('raised') ? mix(K.wall, P.plaster, 0.35) : has('jetty') && style === 'stone' ? mix(P.plaster, P.daub, 0.35) : K.wall;
  const split = has('raised') ? e - K.high : first;
  if (out || has('raised')) {
    sheet(level(front, 0), K.wall, -a, a, -0.4, split, 0);
    sheet(level(front, split), upper, -a, a, split, e, 0);
  } else sheet(front, K.wall, -a, a, -0.4, e, 0);
  sheet(back, K.wall, -a, a, -0.4, e, 0);
  const sides = tint(K.wall, -0.02);
  for (const w of [right, left]) {
    sheet(w, sides, -c, c, -0.4, e, 0);
    L.of(sides).tri(w(-c, e, 0), w(c, e, 0), w(0, e + rise, 0));
  }
  if (out) {
    L.of(upper).quad(f(a, first, cu), f(a, first, c), f(a, e, c), f(a, e, cu));
    L.of(upper).quad(f(-a, first, c), f(-a, first, cu), f(-a, e, cu), f(-a, e, c));
    L.of(P.oakDark).quad(f(-a, first, c), f(a, first, c), f(a, first, cu), f(-a, first, cu));
    const wood = style === 'stone' ? P.oakDark : K.trim;
    const n = Math.round(h.w / 1.25);
    for (let i = 0; i <= n; i++) {
      const u = -a + 0.1 + ((h.w - 0.36) * i) / n;
      bar(front, wood, u, u + 0.16, first - 0.3, first - 0.02, out - 0.05);
      // (a strut below each beam)
      const T = L.of(wood);
      T.quad(front(u, first - 0.3 - out * 0.8, 0.02), front(u + 0.16, first - 0.3 - out * 0.8, 0.02), front(u + 0.16, first - 0.3, out * 0.75), front(u, first - 0.3, out * 0.75));
    }
  }

  // ---- the roof: two slopes along the street, the rows of tiles, the eaves
  const over = 0.55;
  const R = L.of(K.roof);
  const ribs = L.of(tint(K.roof, -0.07));
  const low = e - (over * rise) / c;
  for (const s of [1, -1]) {
    const [z, wall] = s > 0 ? [cu + over, cu] : [c + over, c];
    R.quad(f(-s * a, low + 0.12, s * z), f(s * a, low + 0.12, s * z), f(s * a, e + rise + 0.12, 0), f(-s * a, e + rise + 0.12, 0));
    R.quad(f(-s * a, low - 0.04, s * z), f(s * a, low - 0.04, s * z), f(s * a, low + 0.12, s * z), f(-s * a, low + 0.12, s * z));
    L.of(P.oakDark).quad(f(s * a, low - 0.04, s * z), f(-s * a, low - 0.04, s * z), f(-s * a, e, s * wall), f(s * a, e, s * wall));
    const n = Math.round(h.w / 1.4);
    for (let i = 0; i < n; i++) {
      const u = -a + (h.w * (i + 0.5)) / n;
      ribs.quad(f(u - 0.08 * s, low + 0.15, s * z), f(u + 0.08 * s, low + 0.15, s * z), f(u + 0.08 * s, e + rise + 0.15, 0), f(u - 0.08 * s, e + rise + 0.15, 0));
    }
  }
  L.box(tint(K.roof, 0.04), f, -a, a, e + rise + 0.1, e + rise + 0.21, -0.14, 0.14);

  // ---- the street door and the shop
  const flip = h.q < 0.5 ? 1 : -1;
  const bx = (x: number, w: number): [number, number] => (flip > 0 ? [x, x + w] : [-x - w, -x]);
  const early = style === 'roman' || style === 'stone' || style === 'plaster' || style === 'baroque';
  const leaf = early ? (h.q < 0.6 ? P.oakDark : 0x5a3f2a) : pick([P.doorGreen, 0x5a3a26, 0x46372c, 0x33465a], h.q);
  const [d0, d1] = bx(-a + 0.45, 1.05);
  const wide = Math.min(2.4, h.w - 2.5);
  const [s0, s1] = bx(-a + 2, wide);
  const door = (u0 = d0, u1 = d1) => {
    sheet(front, K.trim, u0 - 0.15, u1 + 0.15, 0, 2.5, 0.03);
    sheet(front, leaf, u0, u1, 0, 2.35, 0.05);
  };
  /** A shop open to the street over a counter of masonry. */
  const stall = (u0: number, u1: number) => {
    sheet(front, K.trim, u0 - 0.16, u1 + 0.16, 0, 2.72, 0.03);
    sheet(front, DARK, u0, u1, 0, 2.5, 0.05);
    const end = u0 + (u1 - u0) * 0.62;
    bar(front, style === 'roman' ? P.plaster : K.trim, u0, end, 0, 0.9, 0.34, false);
    for (let i = 0; u0 + 0.42 + i * 0.42 < end; i++) bar(front, pick([P.terracotta, 0xc8622f, 0x6f9a4c, 0xd8b84a, P.thatch], h.k + i * 0.13), u0 + 0.1 + i * 0.42, u0 + 0.42 + i * 0.42, 0.9, 1.12, 0.28, false);
  };
  /** A shop window: small panes in a wooden front before 1950 or so, one sheet of glass since. */
  const pane = (u0: number, u1: number) => {
    const before = year < 1950;
    const wood = before ? pick([0x3a2c22, 0x2f4a3a, 0x5b2e26, 0x33465a], h.k) : P.castIron;
    sheet(front, before ? wood : K.trim, u0 - 0.18, u1 + 0.18, 0, 2.95, 0.04);
    sheet(front, P.glassDark, u0, u1, 0.5, 2.35, 0.07);
    const n = before ? 4 : 2;
    for (let i = 1; i < n; i++) sheet(front, wood, u0 + ((u1 - u0) * i) / n - 0.03, u0 + ((u1 - u0) * i) / n + 0.03, 0.5, 2.35, 0.09);
    if (year >= 1850) sheet(front, pick([0xe9e1cc, 0x8c2f2a, 0x2d4f6b, 0x2f5a44, 0xd8b04a], h.q), u0 - 0.05, u1 + 0.05, 2.46, 2.86, 0.07);
    if (year >= 1890 && h.q > 0.3) twoSided(pick([0xb0503c, 0x3f6b52, 0xd8c9a0, 0x7a2f2c, 0x35506b], h.k), [front(u0 - 0.15, 2.5, 1), front(u1 + 0.15, 2.5, 1), front(u1 + 0.15, 2.95, 0.08), front(u0 - 0.15, 2.95, 0.08)]);
  };
  if (ground === 'portal') {
    // a door with a round head in dressed stones, and a barred window or two
    arch(leaf, d0, d1, 2);
    for (const t of [0.3, 1, 1.7]) for (const s of [d0 - 0.34, d1 + 0.2]) sheet(front, tint(K.trim, 0.04), s, s + 0.14, t, t + 0.36, 0.03);
    for (let i = 0; i < 2; i++) {
      const u = bx(-a + 2.25 + i * 1.5, 0.8);
      if (Math.max(Math.abs(u[0]), Math.abs(u[1])) > a - 0.25) continue;
      sheet(front, K.trim, u[0] - 0.12, u[1] + 0.12, 1.1, 2.45, 0.03);
      sheet(front, SHADE, u[0], u[1], 1.22, 2.35, 0.05);
      for (let t = u[0] + 0.14; t < u[1] - 0.05; t += 0.2) sheet(front, P.castIron, t, t + 0.03, 1.2, 2.35, 0.09);
    }
  } else if (ground === 'arches') {
    arch(leaf, d0, d1, 1.9);
    const r = Math.min(wide, 2.1);
    const [u0, u1] = bx(-a + 2.05, r);
    arch(year < 1850 ? DARK : P.glassDark, u0, u1, 2.7 - r / 2);
    if (year < 1850) bar(front, K.trim, u0, u0 + r * 0.55, 0, 0.85, 0.3, false);
    else {
      sheet(front, P.castIron, (u0 + u1) / 2 - 0.03, (u0 + u1) / 2 + 0.03, 0, 2.6, 0.07);
      sheet(front, P.castIron, u0, u1, 2.68 - r / 2, 2.74 - r / 2, 0.07);
    }
  } else if (ground === 'arch') {
    door();
    const r = Math.min(wide, 2);
    const [u0, u1] = bx(-a + 2.05, r);
    arch(year < 1850 ? 0x4a3524 : P.glassDark, u0, u1, 2.65 - r / 2);
    for (const t of [0.33, 0.66]) sheet(front, DARK, u0 + r * t - 0.02, u0 + r * t + 0.02, 0, 2.6 - r / 2, 0.07);
  } else if (ground === 'panes' && h.w > 4.8) {
    // a shop on either side of the stair
    door(-0.5, 0.5);
    for (const s of [-1, 1]) {
      const [u0, u1] = s > 0 ? [0.92, a - 0.35] : [-a + 0.35, -0.92];
      if (early) stall(u0, u1);
      else pane(u0, u1);
    }
  } else {
    door();
    if (ground === 'pane' || (ground === 'panes' && !early)) pane(s0, s1);
    else stall(s0, s1);
    if (ground === 'pent') {
      // a roof of tiles on posts over the pavement
      const [v1, v0, o] = [3.35, 2.75, 1.05];
      const up = level(front, 0);
      twoSided(K.roof, [up(-a + 0.05, v0, o), up(a - 0.05, v0, o), up(a - 0.05, v1, 0), up(-a + 0.05, v1, 0)], P.oakDark);
      for (const u of [-a + 0.15, a - 0.27]) L.box(P.oakDark, f, u, u + 0.12, 0, v0, c + o - 0.2, c + o - 0.08);
    }
  }
  if (has('dado')) for (const [u0, u1] of [[-a, Math.min(d0, s0) - 0.22], [Math.max(d1, s1) + 0.22, a]]) if (u1 - u0 > 0.12) sheet(front, 0x8e3b2c, u0, u1, 0, 1.15, 0.02);

  // ---- the windows
  const S = K.shutters;
  const n = h.w > 6.1 && win !== 'twin' ? 3 : 2;
  const opening = (w: Wall, kind: Win, m: number, v: number, ww: number, hh: number, seed: number, leaves: number | null) => {
    const [u0, u1] = [m - ww / 2, m + ww / 2];
    const trim = K.trim;
    if (kind === 'twin') {
      // two lights and a little column under one arch
      sheet(w, trim, u0 - 0.3, u1 + 0.3, v - 0.1, v + hh, 0.02);
      head(w, trim, u0 - 0.3, u1 + 0.3, v + hh, 0.02, 6);
      for (const [s, t] of [[u0 - 0.14, m - 0.06], [m + 0.06, u1 + 0.14]]) {
        sheet(w, SHADE, s, t, v, v + hh, 0.04);
        head(w, SHADE, s, t, v + hh, 0.04, 4);
      }
    } else if (kind === 'slot') {
      sheet(w, trim, u0 - 0.06, u1 + 0.06, v + hh, v + hh + 0.18, 0.03);
      sheet(w, SHADE, u0, u1, v, v + hh, 0.03);
      // a board shutter, pushed up and propped
      if (seed < 0.45) twoSided(P.oak, [w(u0 - 0.05, v + hh * 0.35, 0.5), w(u1 + 0.05, v + hh * 0.35, 0.5), w(u1 + 0.05, v + hh, 0.05), w(u0 - 0.05, v + hh, 0.05)], P.oakDark);
    } else if (kind === 'arched') {
      sheet(w, trim, u0 - 0.16, u1 + 0.16, v - 0.1, v + hh, 0.02);
      head(w, trim, u0 - 0.16, u1 + 0.16, v + hh, 0.02, 5);
      sheet(w, SHADE, u0, u1, v, v + hh, 0.04);
      head(w, SHADE, u0, u1, v + hh, 0.04, 4);
    } else {
      if (kind !== 'plain') sheet(w, trim, u0 - 0.14, u1 + 0.14, v - 0.1, v + hh + 0.14, 0.02);
      sheet(w, SHADE, u0, u1, v, v + hh, 0.04);
      if (kind === 'cross') {
        // the stone cross of a Guelph window
        sheet(w, trim, m - 0.06, m + 0.06, v, v + hh, 0.06);
        sheet(w, trim, u0, u1, v + hh * 0.6, v + hh * 0.6 + 0.11, 0.06);
      } else if (year >= 1600) {
        const paint = year >= 1957 || seed > 0.5 ? P.white : 0xcfc6b0;
        sheet(w, paint, m - 0.03, m + 0.03, v, v + hh, 0.055);
        if (hh > 1.2) sheet(w, paint, u0, u1, v + hh * 0.66, v + hh * 0.66 + 0.05, 0.055);
      }
      if (kind === 'framed' || kind === 'hooded') bar(w, trim, u0 - 0.2, u1 + 0.2, v - 0.16, v - 0.05, 0.15, false);
      if (kind === 'hooded') {
        bar(w, trim, u0 - 0.24, u1 + 0.24, v + hh + 0.16, v + hh + 0.27, 0.2);
        if (seed < 0.6) L.of(trim).tri(w(u0 - 0.2, v + hh + 0.27, 0.12), w(u1 + 0.2, v + hh + 0.27, 0.12), w(m, v + hh + 0.58, 0.12));
      }
      if (leaves === null) return;
      const mood = (seed * 3.7) % 1;
      const slats = tint(leaves, -0.09);
      // (roller blinds in the fifties; louvred shutters before and since, some of them closed)
      if (style === 'fifties') sheet(w, leaves, u0, u1, v + hh * (0.35 + mood * 0.5), v + hh, 0.08);
      else if (mood < 0.24) {
        sheet(w, leaves, u0, u1, v, v + hh, 0.08);
        sheet(w, slats, m - 0.02, m + 0.02, v, v + hh, 0.095);
      } else for (const [x0, x1] of [[u1, u1 + ww * 0.47], [u0 - ww * 0.47, u0]]) {
        sheet(w, leaves, x0, x1, v, v + hh, 0.07);
        sheet(w, slats, x0 + 0.07, x1 - 0.07, v + 0.1, v + hh * 0.48, 0.085);
        sheet(w, slats, x0 + 0.07, x1 - 0.07, v + hh * 0.54, v + hh - 0.1, 0.085);
      }
    }
  };
  const narrow = win === 'slot' || style === 'roman' || style === 'stone';
  const [ww, wh] = win === 'twin' ? [1.1, 1.05] : narrow ? [0.68, 1.1] : win === 'cross' ? [1.15, 1.7] : [0.88, 1.5];
  const main = has('balcony') && K.floors > 2;
  for (let i = 1; i < K.floors; i++) {
    const last = i === K.floors - 1 && !narrow && K.floors > 2;
    const v = 0.5 + i * K.high + 0.78;
    const hh = last && win !== 'arched' ? wh * 0.72 : wh;
    for (let j = 0; j < n; j++) {
      const m = -a + (h.w * (j + 0.5)) / n;
      const seed = (h.k * 31 + i * 0.37 + j * 0.71) % 1;
      // French windows on to the balcony
      const on = main && i === 1 && (j === 0 || n === 2);
      opening(front, last && (win === 'hooded' || win === 'cross') ? 'framed' : win, m, on ? first + 0.18 : v, ww, on ? hh + 0.6 : hh, seed, S);
      if (has('flowers') && !on && seed > 0.45) {
        bar(front, P.terracotta, m - 0.42, m + 0.42, v - 0.05, v + 0.12, 0.26, false);
        bar(front, P.leafDark, m - 0.42, m + 0.42, v + 0.12, v + 0.3, 0.3, false);
        bar(front, pick([0xc8402f, 0xd86a86, 0xe7e2d4, 0xb33a5c], h.q), m - 0.34, m + 0.3, v + 0.3, v + 0.38, 0.27, false);
      }
      if (has('pole') && seed > 0.35) {
        // poles on iron brackets before the windows, for cloth and bedding
        const y = v + hh * 0.35;
        sheet(front, P.oakDark, m - 0.8, m + 0.8, y, y + 0.06, 0.4);
        if (seed > 0.55) cloths(front, m - 0.55, m + 0.4, y, 0.42, 1, seed);
      }
    }
    if (has('bands') && (i === 1 || i === K.floors - 1)) bar(front, K.trim, -a, a, 0.5 + i * K.high - 0.02, 0.5 + i * K.high + 0.16, 0.1);
  }
  if (has('mezzanine')) for (const t of [-0.5, 0.5]) {
    sheet(level(front, 0), K.trim, a * t - 0.52, a * t + 0.52, first - 0.66, first - 0.06, 0.045);
    sheet(level(front, 0), SHADE, a * t - 0.42, a * t + 0.42, first - 0.58, first - 0.14, 0.06);
  }

  // ---- what makes this front its own
  if (has('strips')) {
    // piers and an arch of stone from the ground to the top floor, as on the tower houses of Pisa
    const color = tint(K.wall, 0.05);
    const v = e - 0.4 - a * 0.55;
    for (const s of [-1, 1]) bar(front, color, s > 0 ? a - 0.5 : -a, s > 0 ? a : -a + 0.5, 0, v, 0.16, false);
    for (let i = 0; i < 8; i++) {
      const g = (q: number, r: number): Vec3 => front(Math.cos((q * Math.PI) / 8) * r, v + Math.sin((q * Math.PI) / 8) * r * 0.55, 0.16);
      L.of(color).quad(g(i, a - 0.5), g(i, a), g(i + 1, a), g(i + 1, a - 0.5));
    }
  }
  if (has('gallery')) {
    // a gallery of timber under the eaves, with a tiled roof of its own
    const [v, o] = [e - K.high + 0.15, 0.8];
    bar(front, P.oakDark, -a + 0.1, a - 0.1, v - 0.14, v, o);
    handrail(front, P.oak, -a + 0.1, a - 0.1, v + 0.85, o, 0.1);
    const m = Math.round(h.w / 0.55);
    for (let i = 0; i <= m; i++) {
      const u = -a + 0.1 + ((h.w - 0.33) * i) / m;
      const post = i % 4 === 0;
      sheet(front, P.oakDark, u, u + (post ? 0.13 : 0.06), v, post ? e - 0.55 : v + 0.9, o - 0.02);
    }
    for (const u of [-a + 0.5, 0, a - 0.66]) bar(front, P.oakDark, u, u + 0.16, v - 0.42, v - 0.14, o * 0.6);
    twoSided(K.roof, [front(-a, e - 0.55, o + 0.25), front(a, e - 0.55, o + 0.25), front(a, e - 0.15, 0), front(-a, e - 0.15, 0)], P.oakDark);
  }
  if (has('sgraffito')) for (let i = 1; i < K.floors; i++) {
    // a frieze scratched in grey plaster between the floors
    const v = 0.5 + i * K.high - 0.05;
    sheet(front, 0x6c675f, -a, a, v, v + 0.52, 0.015);
    for (let u = -a + 0.25; u < a - 0.5; u += 0.62) L.of(P.intonacoCream).tri(front(u, v + 0.1, 0.03), front(u + 0.44, v + 0.1, 0.03), front(u + 0.22, v + 0.42, 0.03));
  }
  if (has('mended')) {
    // plaster fallen, or taken off, from an older wall: a blocked arch and some of its stones
    const stone = pick(STONE, h.q);
    const u = flip * a * 0.3;
    const v = level(front, first);
    head(v, stone, u - 1.25, u + 1.25, first - 0.2, 0.01, 6, 0.55);
    head(v, old(K.wall, 0.15), u - 0.95, u + 0.95, first - 0.2, 0.015, 6, 0.5);
    for (const [x, y, w] of [[-a + 0.05, 2.6, 0.9], [a - 1.25, e - 1.2, 1.2], [-a * 0.2, e - 0.75, 1.5]]) sheet(front, stone, x, x + w, y, y + 0.55, 0.012);
  }
  if (has('quoins')) for (let v = 0.2, i = 0; v < e - 0.5; v += 0.62, i++) for (const s of [-1, 1]) {
    const w = i % 2 ? 0.28 : 0.42;
    sheet(front, K.trim, s > 0 ? a - w : -a, s > 0 ? a : -a + w, v, v + 0.5, 0.025);
  }
  if (has('niche') && h.q > 0.45) {
    // a Madonna at the corner, with her lamp
    const u = flip * (a - 0.6);
    const v = first - 0.05;
    const w = level(front, first);
    sheet(w, P.travertine, u - 0.36, u + 0.36, v - 0.1, v + 0.72, 0.1);
    head(w, P.travertine, u - 0.36, u + 0.36, v + 0.72, 0.1, 4);
    sheet(w, 0x3f5f86, u - 0.24, u + 0.24, v, v + 0.7, 0.12);
    head(w, 0x3f5f86, u - 0.24, u + 0.24, v + 0.7, 0.12, 4);
    sheet(w, 0xd9b48f, u - 0.1, u + 0.1, v + 0.35, v + 0.62, 0.13);
    bar(w, P.castIron, u - 0.05, u + 0.05, v - 0.32, v - 0.14, 0.3);
  }
  if (main) balcony(front, n === 2 ? 0 : -a + h.w / 6 + 0.1, first + 0.16, n === 2 ? h.w * 0.78 : 1.75, h.half < 2.5 ? 0.5 : 0.8, style !== 'roman');
  if (has('base')) {
    // joints drawn in the plaster of the ground floor, as if it were of stone
    for (let v = 0.55; v < first - 0.3; v += 0.55) sheet(front, tint(K.wall, -0.1), -a, a, v, v + 0.05, 0.015);
    bar(front, K.trim, -a, a, first - 0.2, first - 0.02, 0.14);
  }
  if (has('raised')) sheet(front, tint(K.wall, -0.1), -a, a, split - 0.05, split + 0.06, 0.015);
  if (has('slab')) for (let i = 1; i < K.floors; i++) {
    const v = 0.5 + i * K.high;
    bar(front, P.concreteWhite, -a + 0.3, a - 0.3, v + 0.02, v + 0.16, 0.85);
    const color = mix(K.wall, P.concreteWhite, 0.5);
    handrail(front, color, -a + 0.3, a - 0.3, v + 0.02, 0.9, 0.6);
    for (const s of [-a + 0.3, a - 0.3]) twoSided(color, [front(s, v + 0.16, 0), front(s, v + 0.16, 0.9), front(s, v + 0.62, 0.9), front(s, v + 0.62, 0)]);
    handrail(front, P.castIron, -a + 0.3, a - 0.3, v + 0.98, 0.9, 0.05);
  }
  if (has('sign') && year >= 1850) {
    const u = flip * (a - 0.3);
    twoSided(pick([0x2d4f6b, 0x8c2f2a, 0x2f5a44, 0xe9e1cc], h.k), [front(u, 2.95, 0.1), front(u, 2.95, 0.8), front(u, 3.4, 0.8), front(u, 3.4, 0.1)]);
  }
  if (has('lamp') && year >= 1846) {
    const u = -flip * (a - 0.3);
    bar(front, P.castIron, u - 0.03, u + 0.03, first + 0.05, first + 0.11, 0.75);
    L.box(P.glass, f, u - 0.13, u + 0.13, first - 0.36, first + 0.05, c + 0.5, c + 0.75);
  }
  // pipes bring the rain down from the eighteenth century
  if (year >= 1740) bar(front, year > 1985 ? 0x9a6248 : 0x6f6a60, a - 0.16, a - 0.06, out ? first : 0.1, e - 0.1, 0.1, false);

  // ---- the back: kitchens, a door on the yard, a balcony of wood or iron, the washing
  const late = year >= 1862;
  const rear = Math.floor(h.q * 6151) % 3;
  if (rear === 1 && h.half < 4.5) {
    // the flue of the kitchen hearths, built out from the wall
    bar(back, tint(K.wall, -0.04), -0.45, 0.45, -0.3, e + 0.9, 0.5, false);
    bar(back, K.roof, -0.55, 0.55, e + 0.9, e + 1.05, 0.6);
  }
  for (let i = 1; i < K.floors; i++) for (const t of [-0.5, 0.5]) {
    const seed = (h.q * 29 + i * 0.43 + (t > 0 ? 0.61 : 0)) % 1;
    const v = 0.5 + i * K.high + 0.85;
    const onto = rear !== 1 && t > 0 && i === 1;
    opening(back, narrow ? 'slot' : 'plain', a * t, onto ? first + 0.14 : v, 0.78, onto ? 2.05 : narrow ? 0.95 : 1.25, narrow ? 0.6 + seed * 0.4 : seed, seed > 0.25 ? S : null);
    if (onto) balcony(back, rear ? 0 : a * t, first + 0.12, rear ? h.w - 0.3 : Math.min(a - 0.3, 2.3), 0.85, late);
    if (i === K.floors - 1 && i > 1 && rear !== 1 && h.k > 0.35 && style !== 'roman' && t < 0) cloths(back, -a + 0.4, a - 0.5, v - 0.15, 0.5, 4, seed);
  }
  sheet(back, leaf, flip * a * 0.45 - 0.5, flip * a * 0.45 + 0.5, 0, 2.1, 0.04);
  sheet(back, SHADE, -flip * a * 0.45 - 0.45, -flip * a * 0.45 + 0.45, 1.1, 2, 0.04);
  if (year >= 1740) bar(back, 0x6f6a60, -a + 0.06, -a + 0.16, 0.1, e - 0.1, 0.1, false);

  // ---- a side where nothing was ever built on, or that stands clear of a lower neighbour
  const band = (w: Wall, v: number) => sheet(w, K.trim, -h.d / 2 + 0.05, h.d / 2 - 0.05, v, v + 0.16, 0.045);
  for (const [w, cover] of [[right, by.right], [left, by.left]] as const) {
    if (cover > e - 1) continue;
    if (!cover && year >= 1740) bar(w, 0x6f6a60, h.d / 2 - 0.3, h.d / 2 - 0.2, 0.1, e - 0.1, 0.1, false);
    for (let i = 0; i < K.floors; i++) {
      const v = 0.5 + i * K.high + (i ? 0.85 : 0.9);
      if (cover && v < cover + 0.4) continue;
      for (const [j, u] of (cover || h.d < 7 ? [0] : h.d < 9.6 ? [-h.d * 0.24, h.d * 0.24] : [-h.d * 0.32, 0, h.d * 0.32]).entries())
        opening(w, narrow ? 'slot' : i && !cover ? 'framed' : 'plain', u, v, 0.72, i ? 1.15 : 0.8, (h.k * 17 + i * 0.53 + j * 0.29) % 1, i ? S : null);
      if (i === 1 && !cover) band(w, v - 0.95);
      if (i === 1 && !cover && late && h.q > 0.45) balcony(w, h.d > 7 ? -h.d * 0.24 : 0, v - 0.12, 1.5, 0.6);
    }
  }

  // ---- what stands on the roof
  const high = e + rise;
  const chimney = (x: number, z: number, up: number) => {
    const y = e + rise * (1 - Math.abs(z) / c);
    L.box(tint(K.wall, -0.06), f, x - 0.27, x + 0.27, y - 0.1, y + up, z - 0.27, z + 0.27);
    // (a little roof of tiles on four bricks)
    L.box(DARK, f, x - 0.2, x + 0.2, y + up, y + up + 0.16, z - 0.2, z + 0.2);
    L.heap(K.roof, f, x, z, [[0.46, y + up + 0.14], [0, y + up + 0.42]], 4);
  };
  // (fireplaces with flues in the wall are new in the houses of the thirteenth century)
  if (style !== 'roman' && (year >= 1200 || h.q > 0.6)) {
    chimney(a * 0.5, -c * 0.32, 1.1);
    if (h.q > 0.55 && year >= 1400) chimney(a * 0.6, c * 0.45, 0.9);
  }
  if (has('altana') && h.d > 7) {
    // an open loggia above the roofs
    const [x0, x1, z0, z1] = [-a * 0.75, a * 0.12, -1.9, 0.9];
    L.box(K.wall, f, x0, x1, e, high + 0.55, z0, z1);
    for (const x of [x0, x1 - 0.22]) for (const z of [z0, z1 - 0.22]) L.box(K.trim, f, x, x + 0.22, high + 0.55, high + 2.35, z, z + 0.22);
    const [m, k] = [(x0 + x1) / 2, (z0 + z1) / 2];
    const p: Vec3[] = [f(x0 - 0.35, high + 2.35, z1 + 0.35), f(x1 + 0.35, high + 2.35, z1 + 0.35), f(x1 + 0.35, high + 2.35, z0 - 0.35), f(x0 - 0.35, high + 2.35, z0 - 0.35)];
    L.of(P.oakDark).quad(p[3], p[2], p[1], p[0]);
    for (let i = 0; i < 4; i++) R.tri(p[i], p[(i + 1) % 4], f(m, high + 3.1, k));
  } else if (has('terrace') && h.d > 7 && year >= 1900) {
    // a terrace let into the back of the roof: railing, pots, a parasol
    const [x0, x1, z0, z1] = [-a * 0.78, a * 0.15, -c * 0.85, -0.3];
    const y = high - 0.5;
    L.box(K.wall, f, x0, x1, e - 0.2, y, z0, z1);
    L.box(P.cotto, f, x0 + 0.08, x1 - 0.08, y, y + 0.04, z0 + 0.08, z1 - 0.08);
    const rail = (p0: [number, number], p1: [number, number]) => {
      const m = Math.round(Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) / 0.45);
      const at = (t: number, v: number) => f(p0[0] + (p1[0] - p0[0]) * t, y + v, p0[1] + (p1[1] - p0[1]) * t);
      twoSided(P.castIron, [at(0, 0.93), at(1, 0.93), at(1, 1), at(0, 1)]);
      for (let i = 0; i <= m; i++) twoSided(P.castIron, [at((i / m) * 0.985, 0), at((i / m) * 0.985 + 0.015, 0), at((i / m) * 0.985 + 0.015, 0.95), at((i / m) * 0.985, 0.95)]);
    };
    rail([x0, z1], [x0, z0]);
    rail([x0, z0], [x1, z0]);
    rail([x1, z0], [x1, z1]);
    for (const x of [x0 + 0.4, x0 + 1.1, x1 - 0.45]) {
      L.box(P.terracotta, f, x - 0.18, x + 0.18, y, y + 0.35, z0 + 0.3, z0 + 0.66);
      L.heap(x < 0 ? P.leaf : P.leafDark, f, x, z0 + 0.48, [[0.2, y + 0.35], [0.38, y + 0.7], [0, y + 1.25]], 5);
    }
    if (year >= 1950) {
      const [m, k] = [(x0 + x1) / 2, (z0 + z1) / 2 + 0.3];
      L.box(P.steel, f, m - 0.03, m + 0.03, y, y + 2, k - 0.03, k + 0.03);
      L.heap(pick([0xefe8d8, 0x3f6b52, 0xc24a3c], h.q), f, m, k, [[1.15, y + 1.9], [0, y + 2.35]], 6);
      L.heap(0xbdb5a2, f, m, k, [[0, y + 2.33], [1.15, y + 1.89]], 6);
    }
  } else if (year >= 1957 && h.k > 0.4) {
    // television comes in 1954, the dishes in the nineties
    L.box(P.steel, f, -a * 0.4, -a * 0.4 + 0.05, e, high + 2.4, 0, 0.05);
    for (const v of [1.9, 2.3]) L.box(P.steel, f, -a * 0.4 - 0.5, -a * 0.4 + 0.55, high + v, high + v + 0.04, 0, 0.05);
    if (year >= 1986 && h.q > 0.4) L.heap(0xd9dad6, f, a * 0.1, -c * 0.1, [[0, high + 0.3], [0.38, high + 0.72]], 6, 0.5);
  }
  // washing across a narrow lane, from window to window
  if (by.across && h.half < 2.5 && year >= 1300 && h.q > 0.35 && K.floors > 2)
    cloths((u, v) => f(a * 0.4, v, cu + 0.1 + u), 0, h.half * 2 - 0.1, 0.5 + 2 * K.high + 0.4, 0, 4, h.q);
}
