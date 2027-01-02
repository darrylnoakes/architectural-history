import { P, mix, tint, type Vec3 } from '@ah/kit';
import { Layers, frame } from './small';

/*
 * The ordinary houses between the plots, as cheap as they can be and still have a front, a back and a roof: a hundred
 * to three hundred triangles each, all of a quarter in one piece.
 *
 * Six ages, each with six fronts or more. A house keeps its number, so a shop stays a shop when it is rebuilt.
 *  - brick   the first town: fired brick and mud plaster below, timber and tile above
 *  - mud     villages and the sultans' qasba: mud walls, thatch or a flat earth roof, a yard
 *  - small   1560 to 1857: plastered small brick, the raised platform (otla) before the door, cusped arches, jharokhas
 *  - raj     1858 to 1946: bigger bricks, iron railings, louvred shutters, fanlights, tin awnings
 *  - box     1947 to 1990: brick and cement, thin slabs, grilles, roller shutters, a yard with a gate
 *  - stack   since 1991: three to five floors on a concrete frame, much of it without plaster
 */
export type Style = 'brick' | 'mud' | 'small' | 'raj' | 'box' | 'stack';
export interface Lot {
  /** Its number: neighbours have numbers that follow each other. */
  n: number;
  x: number;
  z: number;
  rotY: number;
  w: number;
  d: number;
  /** Two chance numbers, 0..1. */
  k: number;
  q: number;
}

const pick = <T,>(l: readonly T[], k: number): T => l[Math.floor(k * 9973) % l.length];
const DARK = 0x2b2622;
const SHADE = P.windowDark;
const MUD = [P.mudWall, mix(P.mudWall, P.gobarPlaster, 0.5), mix(P.mudWall, P.earth, 0.35), mix(P.mudWall, P.limewashOld, 0.35)];
const LIME = [P.limewashOld, mix(P.chunam, P.lakhauri, 0.16), mix(P.limewashOld, P.ochreWash, 0.3), mix(P.lakhauri, P.limewashOld, 0.35), P.lakhauri, mix(P.chunam, P.ochreWash, 0.18)];
const WASH = [mix(P.ochreWash, P.chunam, 0.35), P.distemperBlue, P.limewashOld, P.rajBrick, mix(P.distemperGreen, P.chunam, 0.2), P.distemperPink, mix(P.rajBrick, P.limewashOld, 0.25)];
const PAINT = [P.distemperPink, P.distemperGreen, P.distemperBlue, P.limewash, mix(P.ochreWash, P.limewash, 0.4), P.cementRender, mix(P.rajBrick, P.cementRender, 0.15)];
const LATE = [P.rajBrick, P.limewash, mix(P.ochreWash, P.limewash, 0.55), P.rajBrick, P.cementRender, P.distemperPink, tint(P.distemperBlue, 0.05), P.tileWhite, mix(P.sandstone, P.limewash, 0.4)];
const WOOD = [P.oakDark, P.doorGreen, mix(P.oak, P.oakDark, 0.5), P.doorBlue];
const CLOTH = [P.white, P.saffron, P.sindoor, P.distemperBlue, P.hoardingYellow, P.white];
const SIGN = [P.hoardingYellow, P.hoardingRed, P.white, P.cladBlue, P.cladGreen];
const STONE = mix(P.sikriRed, P.buffSandstone, 0.45);

/** A wall seen from outside: u to the right, v up, o out of it. */
type Wall = (u: number, v: number, o: number) => Vec3;
type Front = readonly string[];
/** The ground floor, the upper windows, and what makes each front different from the next. */
const FRONTS: Record<Style, readonly Front[]> = {
  brick: [['stall', 'slot', 'gallery', 'tile'], ['door', 'slot', 'otla', 'flat'], ['porch', 'slot', 'tile'], ['yard', 'slot', 'flat'], ['stall', 'slot', 'awning', 'flat'], ['door', 'slot', 'gallery', 'flat']],
  mud: [['door', 'slot', 'thatch'], ['door', 'slot', 'otla', 'flat', 'dado'], ['porch', 'slot', 'thatch'], ['yard', 'slot', 'thatch'], ['stall', 'slot', 'awning', 'flat'], ['yard', 'slot', 'flat'], ['porch', 'slot', 'flat']],
  small: [['arches', 'arch', 'chajja', 'pavilion'], ['carved', 'arch', 'otla', 'jharokha', 'chajja'], ['arches', 'gallery', 'otla', 'chajja'], ['carved', 'slot', 'niches', 'chajja'], ['stall', 'arch', 'jharokha', 'awning', 'otla'], ['porch', 'arch', 'chajja', 'room'], ['arches', 'twin', 'otla', 'cloth']],
  raj: [['shop', 'louvre', 'iron', 'otla'], ['fan', 'louvre', 'pilasters', 'otla', 'cornice'], ['arcade', 'gallery', 'cornice'], ['fan', 'segment', 'bands', 'room'], ['shop', 'louvre', 'jharokha', 'tin', 'otla'], ['shop', 'segment', 'iron', 'tin', 'cornice'], ['porch', 'louvre', 'otla', 'cloth']],
  box: [['roller', 'grille', 'slab', 'sign'], ['gate', 'grille', 'slab', 'tank'], ['roller', 'strip', 'fins', 'tank'], ['gate', 'grille', 'veranda', 'room'], ['fan', 'grille', 'slab', 'jali', 'cloth'], ['roller', 'grille', 'sign', 'room', 'tank'], ['gate', 'strip', 'fins', 'cloth']],
  stack: [['stilts', 'strip', 'rails', 'tank'], ['roller', 'strip', 'sign', 'boards', 'tank'], ['roller', 'frame', 'bars', 'sign'], ['gate', 'grille', 'rails', 'room', 'tank'], ['roller', 'glass', 'sign', 'tank'], ['gate', 'frame', 'bars', 'cloth'], ['fan', 'grille', 'slab', 'bars', 'tank', 'cloth']],
};

/** Floors above the street, as built in each age. */
export const floors = (h: Lot, s: Style): number => (s === 'brick' ? (h.k < 0.5 ? 2 : 1) : s === 'mud' ? 1 : s === 'small' ? (h.k < 0.72 ? 2 : h.q < 0.5 ? 3 : 1) : s === 'raj' ? (h.k < 0.62 ? 2 : 3) : s === 'box' ? (h.k < 0.3 ? 1 : h.k < 0.8 ? 2 : 3) : 3 + (h.k < 0.45 ? 0 : h.k < 0.85 ? 1 : 2));
const HIGH: Record<Style, number> = { brick: 2.9, mud: 2.7, small: 3.1, raj: 3.4, box: 3.05, stack: 3 };
/** The height of the top of its walls. */
export const top = (h: Lot, s: Style): number => floors(h, s) * HIGH[s] + (s === 'mud' || s === 'brick' ? 0.25 : 0.9) + h.q * 0.3;

/** `left` and `right`: how high the houses beside it cover its sides. */
export function house(L: Layers, h: Lot, style: Style, y0: number, left: number, right: number): void {
  const list = FRONTS[style];
  const has = (() => {
    const set = new Set(list[(h.n * 2 + (h.k < 0.5 ? 0 : 1)) % list.length]); // (never the same as next door)
    return (e: string) => set.has(e);
  })();
  const f = frame(h.x, y0, h.z, h.rotY);
  // a yard or a parking strip takes the front of some plots
  const yard = has('yard') ? 3.6 : has('gate') ? 2.6 : has('porch') || has('arcade') ? 1.7 : has('otla') ? 0.9 : 0.15;
  const [a, zb, zf] = [h.w / 2 - (style === 'mud' ? 0.35 : 0.02), -h.d / 2, h.d / 2 - yard];
  const H = top(h, style);
  const F = HIGH[style];
  const N = floors(h, style);
  const G = style === 'small' || style === 'raj' ? 0.45 : 0.15;
  const wall = style === 'brick' ? mix(P.rajBrick, P.mudWall, 0.35 + h.q * 0.4) : pick(style === 'mud' ? MUD : style === 'small' ? LIME : style === 'raj' ? WASH : style === 'box' ? PAINT : LATE, h.k);
  const raw = wall === P.rajBrick && style === 'stack';
  const trim = style === 'small' ? STONE : style === 'raj' ? (wall === P.rajBrick ? P.limewashOld : tint(wall, 0.06)) : style === 'box' ? P.concreteWhite : style === 'stack' ? (raw ? P.rccGrey : P.concreteWhite) : P.oakDark;
  const wood = pick(WOOD, h.q);
  const cloth = pick(CLOTH, h.q);

  const front: Wall = (u, v, o) => f(u, v, zf + o);
  const back: Wall = (u, v, o) => f(-u, v, zb - o);
  const east: Wall = (u, v, o) => f(a + o, v, (zf + zb) / 2 - u);
  const west: Wall = (u, v, o) => f(-a - o, v, (zf + zb) / 2 + u);
  const half = (zf - zb) / 2;
  const sheet = (w: Wall, c: number, u0: number, u1: number, v0: number, v1: number, o = 0) => L.of(c).quad(w(u0, v0, o), w(u1, v0, o), w(u1, v1, o), w(u0, v1, o));
  /** A box against a wall, with its underside, for anything seen from the street below. */
  const ledge = (w: Wall, c: number, u0: number, u1: number, v0: number, v1: number, out: number) => {
    const T = L.of(c);
    T.quad(w(u0, v0, out), w(u1, v0, out), w(u1, v1, out), w(u0, v1, out));
    T.quad(w(u0, v1, out), w(u1, v1, out), w(u1, v1, 0), w(u0, v1, 0));
    T.quad(w(u0, v0, 0), w(u1, v0, 0), w(u1, v0, out), w(u0, v0, out));
    T.quad(w(u0, v0, 0), w(u0, v0, out), w(u0, v1, out), w(u0, v1, 0));
    T.quad(w(u1, v0, out), w(u1, v0, 0), w(u1, v1, 0), w(u1, v1, out));
  };
  /** An opening with a pointed or a flat segmental head. */
  const arch = (w: Wall, c: number, u: number, v: number, wide: number, high: number, rise: number, o: number) => {
    const [r, s] = [wide / 2, v + high - rise];
    sheet(w, c, u - r, u + r, v, s, o);
    const T = L.of(c);
    T.quad(w(u - r, s, o), w(u + r, s, o), w(u + r * 0.62, s + rise * 0.68, o), w(u - r * 0.62, s + rise * 0.68, o));
    T.tri(w(u - r * 0.62, s + rise * 0.68, o), w(u + r * 0.62, s + rise * 0.68, o), w(u, s + rise, o));
  };
  // (thin things are drawn without the faces that nobody can make out: a post has three sides, a bar two)
  const post = (c: number, x: number, z: number, y1: number, y2: number, r = 0.1) => {
    const T = L.of(c);
    T.quad(f(x - r, y1, z + r), f(x + r, y1, z + r), f(x + r, y2, z + r), f(x - r, y2, z + r));
    T.quad(f(x + r, y1, z + r), f(x, y1, z - r), f(x, y2, z - r), f(x + r, y2, z + r));
    T.quad(f(x, y1, z - r), f(x - r, y1, z + r), f(x - r, y2, z + r), f(x, y2, z - r));
  };
  const bar = (c: number, x0: number, x1: number, y: number, z: number, t = 0.05) => {
    const T = L.of(c);
    T.quad(f(x0, y, z), f(x1, y, z), f(x1, y + t, z), f(x0, y + t, z));
    T.quad(f(x0, y + t, z), f(x1, y + t, z), f(x1, y + t, z - t), f(x0, y + t, z - t));
  };
  /** A band or a pilaster that stands a little out of the front. */
  const rib = (c: number, u0: number, u1: number, v0: number, v1: number, o: number) => {
    const T = L.of(c);
    T.quad(front(u0, v0, o), front(u1, v0, o), front(u1, v1, o), front(u0, v1, o));
    if (v1 - v0 > u1 - u0) {
      T.quad(front(u0, v0, 0), front(u0, v0, o), front(u0, v1, o), front(u0, v1, 0));
      T.quad(front(u1, v0, o), front(u1, v0, 0), front(u1, v1, 0), front(u1, v1, o));
    } else {
      T.quad(front(u0, v1, o), front(u1, v1, o), front(u1, v1, 0), front(u0, v1, 0));
      T.quad(front(u0, v0, 0), front(u1, v0, 0), front(u1, v0, o), front(u0, v0, o));
    }
  };

  // ---- the block: its four walls, those beside a neighbour only where they stand over him
  sheet(front, wall, -a, a, 0, H);
  sheet(back, mix(wall, raw ? P.rajBrick : P.cementPatch, style === 'mud' || style === 'brick' ? 0 : 0.22), -a, a, 0, H);
  if (right < H - 0.2) sheet(east, mix(wall, P.rajBrick, style === 'box' || style === 'stack' ? 0.45 : 0.1), -half, half, Math.max(0, right - 0.3), H);
  if (left < H - 0.2) sheet(west, mix(wall, P.rajBrick, style === 'box' || style === 'stack' ? 0.45 : 0.1), -half, half, Math.max(0, left - 0.3), H);

  // ---- the roof
  const roofed = has('thatch') || has('tile');
  const flat = has('thatch') || has('tile') ? 0 : style === 'brick' || style === 'mud' ? H - 0.25 : H - 0.85;
  if (roofed) {
    const c = has('thatch') ? pick([P.thatch, P.thatchOld, mix(P.thatch, P.thatchOld, 0.5)], h.q) : mix(P.terracotta, P.earth, 0.2);
    const [rise, e] = [(zf - zb) * (has('thatch') ? 0.36 : 0.26), 0.55];
    const [A, zm] = [a + 0.35, (zf + zb) / 2];
    const [y, d] = [H - 0.12, half + e];
    const R = L.of(c);
    const low = y - (rise * e) / half;
    R.quad(f(-A, low, zm + d), f(A, low, zm + d), f(A, y + rise, zm), f(-A, y + rise, zm));
    R.quad(f(A, low, zm - d), f(-A, low, zm - d), f(-A, y + rise, zm), f(A, y + rise, zm));
    const U = L.of(tint(c, -0.12));
    U.quad(f(-A, low - 0.16, zm + d), f(-A, low, zm + d), f(-A, y + rise, zm), f(-A, y + rise - 0.2, zm));
    U.quad(f(A, low, zm + d), f(A, low - 0.16, zm + d), f(A, y + rise - 0.2, zm), f(A, y + rise, zm));
    U.quad(f(-A, low, zm - d), f(-A, low - 0.16, zm - d), f(-A, y + rise - 0.2, zm), f(-A, y + rise, zm));
    U.quad(f(A, low - 0.16, zm - d), f(A, low, zm - d), f(A, y + rise, zm), f(A, y + rise - 0.2, zm));
    U.quad(f(-A, low - 0.16, zm + d), f(A, low - 0.16, zm + d), f(A, low, zm + d), f(-A, low, zm + d));
    U.quad(f(A, low - 0.16, zm + d), f(-A, low - 0.16, zm + d), f(-A, y - 0.1, zm + half), f(A, y - 0.1, zm + half));
    const W = L.of(wall);
    W.tri(f(a, H - 0.1, zf), f(a, H - 0.1, zb), f(a, y + rise - 0.1, zm));
    W.tri(f(-a, H - 0.1, zb), f(-a, H - 0.1, zf), f(-a, y + rise - 0.1, zm));
  } else {
    // a terrace behind a parapet: people sleep, dry clothes and fly kites up here
    L.of(mix(wall, P.cementPatch, 0.55)).quad(f(-a, flat, zf), f(a, flat, zf), f(a, flat, zb), f(-a, flat, zb));
    const I = L.of(tint(wall, -0.06));
    I.quad(f(a, flat, zf - 0.16), f(-a, flat, zf - 0.16), f(-a, H, zf - 0.16), f(a, H, zf - 0.16));
    I.quad(f(-a, flat, zb + 0.16), f(a, flat, zb + 0.16), f(a, H, zb + 0.16), f(-a, H, zb + 0.16));
    I.quad(f(-a + 0.16, flat, zf), f(-a + 0.16, flat, zb), f(-a + 0.16, H, zb), f(-a + 0.16, H, zf));
    I.quad(f(a - 0.16, flat, zb), f(a - 0.16, flat, zf), f(a - 0.16, H, zf), f(a - 0.16, H, zb));
    const C = L.of(trim === P.oakDark ? tint(wall, 0.05) : trim);
    C.quad(f(-a, H, zf), f(a, H, zf), f(a, H, zf - 0.16), f(-a, H, zf - 0.16));
    C.quad(f(-a, H, zb + 0.16), f(a, H, zb + 0.16), f(a, H, zb), f(-a, H, zb));
    if (h.k < 0.5 || left < H - 0.2) C.quad(f(-a, H, zf), f(-a + 0.16, H, zf), f(-a + 0.16, H, zb), f(-a, H, zb));
    if (right < H - 0.2) C.quad(f(a - 0.16, H, zf), f(a, H, zf), f(a, H, zb), f(a - 0.16, H, zb));
    const s = h.q < 0.5 ? 1 : -1;
    if (has('room') || (N > 1 && h.q > 0.55)) {
      // the room at the head of the stair
      const [x0, x1] = s > 0 ? [a - 3.1, a - 0.2] : [-a + 0.2, -a + 3.1];
      L.box(tint(wall, 0.03), f, x0, x1, flat, flat + 2.5, zb + 0.2, zb + 3.3);
      L.box(trim, f, x0 - 0.3, x1 + 0.3, flat + 2.5, flat + 2.64, zb - 0.1, zb + 3.7);
      L.of(wood).quad(f((x0 + x1) / 2 - 0.45, flat, zb + 3.32), f((x0 + x1) / 2 + 0.45, flat, zb + 3.32), f((x0 + x1) / 2 + 0.45, flat + 1.95, zb + 3.32), f((x0 + x1) / 2 - 0.45, flat + 1.95, zb + 3.32));
    }
    if (has('pavilion')) {
      for (const x of [-1.1, 1.1]) for (const z of [zf - 0.5, zf - 2.5]) post(STONE, x, z, flat, flat + 2.1, 0.09);
      L.box(STONE, f, -1.5, 1.5, flat + 2.1, flat + 2.24, zf - 2.9, zf - 0.1);
      const [y, zm] = [flat + 2.24, zf - 1.5];
      const ring = (r: number, v: number): Vec3[] => [0, 1, 2, 3, 4, 5].map((i) => f(Math.cos((i * Math.PI) / 3) * r, v, zm - Math.sin((i * Math.PI) / 3) * r));
      const rings = [ring(1.15, y), ring(1.1, y + 0.5), ring(0.55, y + 1)];
      for (let j = 0; j < 2; j++) for (let i = 0; i < 6; i++) L.of(P.chunam).quad(rings[j][i], rings[j][(i + 1) % 6], rings[j + 1][(i + 1) % 6], rings[j + 1][i]);
      for (let i = 0; i < 6; i++) L.of(P.chunam).tri(rings[2][i], rings[2][(i + 1) % 6], f(0, y + 1.25, zm));
    }
    if (has('tank')) for (const i of h.k < 0.5 ? [0] : [0, 1]) {
      const [x, z, r] = [-s * (a - 1) + i * s * 1.35, zb + 1.1, 0.52];
      const c = L.of(style === 'box' ? P.rccGrey : h.q < 0.7 ? P.black : P.hoardingYellow);
      const p = (k: number, v: number): Vec3 => f(x + Math.cos(k * 1.2566) * r, v, z - Math.sin(k * 1.2566) * r);
      for (let k = 0; k < 5; k++) {
        c.quad(p(k, flat + 0.3), p(k + 1, flat + 0.3), p(k + 1, flat + 1.4), p(k, flat + 1.4));
        c.tri(p(k, flat + 1.4), p(k + 1, flat + 1.4), f(x, flat + 1.6, z));
      }
    }
    if (has('bars')) for (const x of [-a + 0.35, a - 0.35]) {
      // the posts stand ready for the next floor
      post(P.rccGrey, x, zf - 0.25, H - 0.1, H + 0.5, 0.15);
      post(P.rust, x, zf - 0.25, H + 0.5, H + 1.3, 0.05);
    }
    if (has('cloth')) {
      const z = (zf + zb) / 2;
      for (const x of [-a + 0.5, a - 0.5]) post(P.bamboo, x, z, flat, flat + 1.9, 0.04);
      for (let i = 0; i < 4; i++) {
        const [u0, u1] = [-a + 0.7 + (i * (2 * a - 1.4)) / 4, -a + 0.55 + ((i + 1) * (2 * a - 1.4)) / 4];
        const c = L.of(pick(CLOTH, h.q + i * 0.13));
        c.quad(f(u0, flat + 0.75, z), f(u1, flat + 0.75, z), f(u1, flat + 1.8, z), f(u0, flat + 1.8, z));
        c.quad(f(u1, flat + 0.75, z), f(u0, flat + 0.75, z), f(u0, flat + 1.8, z), f(u1, flat + 1.8, z));
      }
    }
  }

  // ---- the ground floor
  const side = h.k < 0.5 ? 1 : -1;
  const door = (u: number, color = wood, wide = 1, high = 2.05) => {
    sheet(front, trim, u - wide / 2 - 0.16, u + wide / 2 + 0.16, G, G + high + 0.18, 0.03);
    sheet(front, color, u - wide / 2, u + wide / 2, G, G + high, 0.05);
    sheet(front, DARK, u - 0.02, u + 0.02, G, G + high, 0.06);
  };
  const shops = h.w > 7 ? 2 : 1;
  const bays = (fn: (u: number, w: number, i: number) => void, n = shops, m = 0.35) => {
    const w = (2 * a - m) / n;
    for (let i = 0; i < n; i++) fn(-a + m / 2 + w * (i + 0.5), w - m, i);
  };
  const goods = (u: number, w: number, y: number, z: number, i: number) => {
    for (let k = 0; k < 2 + (i + h.n) % 2; k++) L.box(pick([P.terracotta, P.saffron, P.wheatRipe, P.sindoor, P.pine, P.leaf], h.q + k * 0.21 + i * 0.4), f, u - w / 2 + 0.2 + (k * w) / 3, u - w / 2 + (k + 0.82) * (w / 3), y, y + 0.28 + ((k + i) % 2) * 0.16, z - 0.5, z);
  };
  if (has('otla')) {
    // the raised platform along the street, with its step: a place to sit, to sell and to keep the rains out
    const c = style === 'mud' ? P.gobarPlaster : mix(STONE, P.lakhauri, 0.4);
    L.box(c, f, -a, a, 0, G, zf - 0.02, zf + 0.85);
    L.box(c, f, side * 0.25 * h.w - 0.6, side * 0.25 * h.w + 0.6, 0, G * 0.5, zf + 0.85, zf + 1.2);
  }
  if (has('stall') || has('shop') || has('arches') || has('roller')) {
    bays((u, w, i) => {
      const late = has('roller');
      const high = late ? 2.5 : has('arches') ? 2.45 : 2.15;
      const y = late ? 0.2 : G;
      const shut = late ? (h.n + i) % 3 === 0 : (h.n + i) % 4 === 3;
      const back2 = shut ? (late ? P.giSheet : wood) : DARK;
      if (has('arches')) {
        arch(front, STONE, u, y, w, high + 0.16, 0.9, 0.03);
        arch(front, back2, u, y, w - 0.34, high, 0.8, 0.05);
      } else {
        if (!late) sheet(front, trim, u - w / 2 - 0.1, u + w / 2 + 0.1, y, y + high + 0.14, 0.03);
        sheet(front, back2, u - w / 2, u + w / 2, y, y + high, 0.05);
      }
      if (shut && late) for (let k = 1; k < 4; k++) sheet(front, tint(P.giSheet, -0.12), u - w / 2, u + w / 2, y + k * 0.62, y + k * 0.62 + 0.06, 0.06);
      if (!shut) {
        if (late) sheet(front, mix(P.windowLit, P.white, 0.5), u - w / 2 + 0.3, u + w / 2 - 0.3, y + high - 0.34, y + high - 0.24, 0.06);
        goods(u, w, has('otla') ? G : 0, zf + (has('otla') ? 0.65 : 0.55), i);
      }
      if (has('shop') && !shut) for (const e of [-1, 1]) sheet(front, wood, e < 0 ? u - w / 2 - 0.5 : u + w / 2 + 0.06, e < 0 ? u - w / 2 - 0.06 : u + w / 2 + 0.5, y, y + high, 0.07);
    });
  }
  if (has('door')) door(side * a * 0.35);
  if (has('porch') || has('arcade')) {
    const c = has('arcade') || style === 'small' ? trim : P.oak;
    const n = has('arcade') ? 4 : 3;
    const z = zf + 1.55;
    door(0);
    L.box(tint(wall, -0.05), f, -a, a, 0, G, zf - 0.02, zf + 1.7);
    const hi = has('arcade') ? F : 2.45;
    for (let i = 0; i <= n; i++) post(c, -a + 0.16 + (i * (2 * a - 0.32)) / n, z, G, hi, has('arcade') ? 0.16 : 0.08);
    if (has('arcade')) {
      // arches between the posts: the spandrels only
      for (let i = 0; i < n; i++) {
        const [u0, u1] = [-a + 0.16 + (i * (2 * a - 0.32)) / n, -a + 0.16 + ((i + 1) * (2 * a - 0.32)) / n];
        const um = (u0 + u1) / 2;
        for (const q of [[u0, um], [um, u1]] as const) {
          const near = q[0] === u0;
          const T = L.of(wall);
          const p: Vec3[] = [f(near ? u0 : um, hi, z + 0.1), f(near ? u0 : u1, hi - 1, z + 0.1), f(near ? u0 + (um - u0) * 0.35 : u1 - (u1 - um) * 0.35, hi - 0.45, z + 0.1), f(um, hi - 0.25, z + 0.1), f(near ? um : u1, hi, z + 0.1)];
          if (near) {
            T.tri(p[1], p[2], p[0]);
            T.tri(p[2], p[3], p[0]);
            T.tri(p[3], p[4], p[0]);
          } else {
            T.tri(p[1], p[4], p[2]);
            T.tri(p[2], p[4], p[3]);
            T.tri(p[3], p[4], p[0]);
          }
        }
      }
      L.box(trim, f, -a, a, hi, hi + 0.22, zf - 0.02, zf + 1.85);
      L.of(tint(wall, -0.2)).quad(f(-a, hi, zf), f(a, hi, zf), f(a, hi, zf + 1.85), f(-a, hi, zf + 1.85));
    } else {
      const c2 = style === 'small' ? STONE : style === 'raj' ? P.giSheet : P.thatchOld;
      const T = L.of(c2);
      const q: Vec3[] = [f(-a - 0.1, hi - 0.1, z + 0.45), f(a + 0.1, hi - 0.1, z + 0.45), f(a + 0.1, hi + 0.45, zf), f(-a - 0.1, hi + 0.45, zf)];
      T.quad(q[0], q[1], q[2], q[3]);
      T.quad(q[3], q[2], q[1], q[0]);
    }
  }
  if (has('carved') || has('fan')) {
    // one good door: a stone frame with a cusped head, or a fanlight of coloured glass
    const u = has('fan') ? side * a * 0.45 : 0;
    sheet(front, trim, u - 1.05, u + 1.05, G, G + 2.95, 0.03);
    arch(front, tint(trim, -0.1), u, G, 1.5, 2.65, 0.7, 0.045);
    sheet(front, wood, u - 0.55, u + 0.55, G, G + 2, 0.06);
    sheet(front, DARK, u - 0.02, u + 0.02, G, G + 2, 0.07);
    if (has('fan')) sheet(front, pick([P.saffron, P.distemperBlue, P.leaf], h.k), u - 0.42, u + 0.42, G + 2.04, G + 2.3, 0.06);
    for (const e of [-1, 1]) {
      if (has('niches')) arch(front, tint(wall, -0.22), u + e * 1.6, G + 1.2, 0.5, 0.75, 0.3, 0.03);
      else if (Math.abs(u + e * 2.1) < a - 0.5) window(u + e * 2.1, G + 0.9, 0.85, 1.25, 0);
    }
  }
  if (has('yard') || has('gate')) {
    // a wall along the street with its gate
    const z = h.d / 2 - 0.15;
    const c = has('gate') ? (raw ? P.rajBrick : tint(wall, -0.04)) : wall;
    const [hi, g] = [has('gate') ? 1.5 : 1.9, side * a * 0.45];
    const C = L.of(c);
    for (const [x0, x1] of [[-a, g - 1.1], [g + 1.1, a]]) if (x1 - x0 > 0.2) {
      C.quad(f(x0, 0, z), f(x1, 0, z), f(x1, hi, z), f(x0, hi, z));
      C.quad(f(x1, 0, z - 0.2), f(x0, 0, z - 0.2), f(x0, hi, z - 0.2), f(x1, hi, z - 0.2));
      C.quad(f(x0, hi, z), f(x1, hi, z), f(x1, hi, z - 0.2), f(x0, hi, z - 0.2));
    }
    for (const [x0, x1] of [[-a, -a + 0.15], [a - 0.15, a]]) {
      C.quad(f(x1, 0, z), f(x1, 0, zf), f(x1, hi, zf), f(x1, hi, z));
      C.quad(f(x0, 0, zf), f(x0, 0, z), f(x0, hi, z), f(x0, hi, zf));
      C.quad(f(x0, hi, z), f(x1, hi, z), f(x1, hi, zf), f(x0, hi, zf));
    }
    for (const e of [-1, 1]) L.box(has('gate') ? trim : c, f, g + e * 1.1 - 0.17, g + e * 1.1 + 0.17, 0, hi + 0.35, z - 0.27, z + 0.07);
    const T = L.of(has('gate') ? pick([P.doorBlue, P.black, P.doorGreen, P.steel], h.q) : P.oakDark);
    T.quad(f(g - 0.93, 0.1, z - 0.1), f(g + 0.93, 0.1, z - 0.1), f(g + 0.93, hi - 0.1, z - 0.1), f(g - 0.93, hi - 0.1, z - 0.1));
    T.quad(f(g + 0.93, 0.1, z - 0.1), f(g - 0.93, 0.1, z - 0.1), f(g - 0.93, hi - 0.1, z - 0.1), f(g + 0.93, hi - 0.1, z - 0.1));
    door(-side * a * 0.2);
    window(side * a * 0.5, G + 0.9, 1.1, 1.15, 0);
  }
  if (has('stilts')) {
    // cars below, the flats above
    sheet(front, DARK, -a + 0.3, a - 0.3, 0.05, 2.45, 0.02);
    for (const x of [-a + 0.2, 0, a - 0.2]) L.box(trim, f, x - 0.18, x + 0.18, 0, 2.5, zf, zf + 0.14);
    L.box(P.cladGrey, f, -a * 0.75, -a * 0.2, 0.25, 0.95, zf + 0.03, zf + 0.1);
  }

  // ---- the floors above
  function window(u: number, v: number, w: number, hi: number, k: number, o = 0) {
    const W: Wall = (x, y, z) => front(x, y, z + o);
    if (has('louvre')) {
      sheet(W, trim, u - w / 2 - 0.12, u + w / 2 + 0.12, v - 0.1, v + hi + 0.14, 0.03);
      const open = (h.n + k) % 3 === 0;
      if (open) {
        sheet(W, SHADE, u - w / 2, u + w / 2, v, v + hi, 0.045);
        for (const e of [-1, 1]) sheet(W, wood, e < 0 ? u - w - 0.06 : u + w / 2 + 0.06, e < 0 ? u - w / 2 - 0.06 : u + w + 0.06, v, v + hi, 0.06);
      } else {
        sheet(W, wood, u - w / 2, u + w / 2, v, v + hi, 0.045);
        sheet(W, tint(wood, -0.1), u - 0.03, u + 0.03, v, v + hi, 0.055);
        for (const t of [0.3, 0.6]) sheet(W, tint(wood, -0.1), u - w / 2, u + w / 2, v + hi * t, v + hi * t + 0.05, 0.055);
      }
    } else if (has('slot') && style !== 'small') {
      sheet(W, trim, u - 0.34, u + 0.34, v - 0.06, v + 0.86, 0.02);
      sheet(W, DARK, u - 0.25, u + 0.25, v, v + 0.8, 0.035);
    } else if (has('segment')) {
      arch(W, trim, u, v - 0.06, w + 0.3, hi + 0.25, 0.3, 0.03);
      arch(W, SHADE, u, v, w, hi, 0.22, 0.045);
      sheet(W, P.white, u - 0.025, u + 0.025, v, v + hi - 0.1, 0.055);
    } else if (style === 'small') {
      arch(W, tint(wall, 0.07), u, v - 0.05, w + 0.26, hi + 0.2, 0.5, 0.03);
      arch(W, k % 3 === 1 ? wood : SHADE, u, v, w, hi, 0.42, 0.045);
    } else {
      // panes behind a grille, under a thin sunshade
      sheet(W, trim, u - w / 2 - 0.07, u + w / 2 + 0.07, v - 0.07, v + hi + 0.07, 0.03);
      sheet(W, (h.n + k) % 4 === 0 ? mix(SHADE, P.glass, 0.5) : SHADE, u - w / 2, u + w / 2, v, v + hi, 0.045);
      if (N < 4) sheet(W, trim, u - 0.02, u + 0.02, v, v + hi, 0.055);
      const T = L.of(trim);
      const [x0, x1, y1, z1] = [u - w / 2 - 0.25, u + w / 2 + 0.25, v + hi + 0.14, 0.45];
      T.quad(W(x0, y1, z1), W(x1, y1, z1), W(x1, y1 + 0.1, 0), W(x0, y1 + 0.1, 0));
      T.quad(W(x1, y1, z1), W(x0, y1, z1), W(x0, y1 + 0.1, 0), W(x1, y1 + 0.1, 0));
    }
  }
  const cols = h.w > 8 ? 3 : 2;
  const each = (fn: (u: number, i: number) => void, n = cols) => {
    for (let i = 0; i < n; i++) fn(-a + ((i + 0.5) * 2 * a) / n, i);
  };
  for (let k = 1; k < N; k++) {
    const y = k * F + (style === 'small' || style === 'raj' ? 0.35 : 0.1);
    const skip = has('jharokha') && k === 1;
    if (has('gallery')) {
      if (style === 'brick') {
        // a timber gallery on brackets
        L.box(P.oak, f, -a, a, y - 0.16, y, zf, zf + 0.9);
        L.of(P.oakDark).quad(f(-a, y - 0.16, zf), f(a, y - 0.16, zf), f(a, y - 0.16, zf + 0.9), f(-a, y - 0.16, zf + 0.9));
        L.box(P.oak, f, -a, a, y + 0.75, y + 0.85, zf + 0.82, zf + 0.9);
        for (let i = 0; i < 4; i++) post(P.oak, -a + 0.1 + (i * (2 * a - 0.2)) / 3, zf + 0.84, y, y + 2, 0.06);
        each((u) => sheet(front, DARK, u - 0.4, u + 0.4, y, y + 1.8, 0.03));
      } else {
        // a row of arches in front of a shaded gallery
        ledge(front, trim, -a, a, y - 0.15, y + 0.02, 0.5);
        each((u, i) => {
          arch(front, trim, u, y + 0.05, (2 * a) / (cols + 1) - 0.15, 2.3, 0.65, 0.03);
          arch(front, i % 2 ? SHADE : mix(SHADE, wood, 0.3), u, y + 0.05, (2 * a) / (cols + 1) - 0.45, 2.1, 0.55, 0.05);
        }, cols + 1);
        const c = style === 'raj' ? P.castIron : STONE;
        bar(c, -a, a, y + 0.75, zf + 0.48, 0.07);
        for (let i = 0; i <= 8; i++) sheet(front, c, -a + (i * (2 * a - 0.08)) / 8, -a + (i * (2 * a - 0.08)) / 8 + 0.07, y, y + 0.75, 0.47);
      }
      continue;
    }
    if (has('frame') || has('strip') || has('glass')) {
      if (has('frame')) {
        // bare brick between posts and beams of concrete
        sheet(front, P.rccGrey, -a, a, y - 0.3, y, 0.025);
        for (const x of [-a, -0.16, a - 0.32]) sheet(front, P.rccGrey, x, x + 0.32, y, y + F - 0.3, 0.025);
        each((u, i) => ((h.n + i + k) % 3 ? window(u, y + 0.85, 1.2, 1.2, i + k) : sheet(front, DARK, u - 0.7, u + 0.7, y + 0.1, y + 2.1, 0.03)), 2);
      } else {
        const g = has('glass');
        sheet(front, g ? pick([P.cladBlue, P.glass, P.cladGrey], h.q) : SHADE, -a + 0.3, a - 0.3, y + (g ? 0.15 : 0.85), y + 2.35, 0.03);
        for (let i = 0; i <= 3; i++) sheet(front, trim, -a + 0.3 + (i * (2 * a - 0.7)) / 3, -a + 0.38 + (i * (2 * a - 0.7)) / 3, y + (g ? 0.15 : 0.85), y + 2.35, 0.045);
        if (g) sheet(front, trim, -a + 0.3, a - 0.3, y + 1.1, y + 1.18, 0.045);
      }
    } else if (!skip) each((u, i) => (has('twin') ? [-0.5, 0.5].forEach((e) => window(u + e, y + 0.6, 0.7, 1.55, i + k)) : window(u, y + 0.62, 0.95, 1.5, i + k)));
    if (has('slab') || has('rails') || has('veranda') || has('iron')) {
      const o = has('veranda') || has('rails') ? 1.15 : 0.95;
      const iron = has('iron');
      const [u0, u1] = has('slab') ? (side > 0 ? [-a, a * 0.25] : [-a * 0.25, a]) : [-a + 0.1, a - 0.1];
      ledge(front, iron ? STONE : trim, u0, u1, y - 0.14, y, o);
      if (has('rails') || iron) {
        const c = iron ? P.castIron : P.stainless;
        for (const v of iron ? [0.9] : [0.45, 0.92]) bar(c, u0, u1, y + v, zf + o - 0.03);
        const n = iron ? 9 : 3;
        for (let i = 0; i <= n; i++) L.of(c).quad(f(u0 + (i * (u1 - u0 - 0.05)) / n, y, zf + o - 0.04), f(u0 + (i * (u1 - u0 - 0.05)) / n + 0.05, y, zf + o - 0.04), f(u0 + (i * (u1 - u0 - 0.05)) / n + 0.05, y + 0.9, zf + o - 0.04), f(u0 + (i * (u1 - u0 - 0.05)) / n, y + 0.9, zf + o - 0.04));
      } else {
        const c = L.of((h.n + k) % 2 ? pick(PAINT, h.q + 0.2) : wall);
        c.quad(f(u0, y, zf + o), f(u1, y, zf + o), f(u1, y + 0.85, zf + o), f(u0, y + 0.85, zf + o));
        c.quad(f(u1, y, zf + o - 0.1), f(u0, y, zf + o - 0.1), f(u0, y + 0.85, zf + o - 0.1), f(u1, y + 0.85, zf + o - 0.1));
        c.quad(f(u0, y + 0.85, zf + o), f(u1, y + 0.85, zf + o), f(u1, y + 0.85, zf + o - 0.1), f(u0, y + 0.85, zf + o - 0.1));
        for (const [x, s] of [[u0, -1], [u1, 1]] as const) c.quad(f(x, y, zf + (s > 0 ? o : 0)), f(x, y, zf + (s > 0 ? 0 : o)), f(x, y + 0.85, zf + (s > 0 ? 0 : o)), f(x, y + 0.85, zf + (s > 0 ? o : 0)));
      }
      if (has('veranda')) for (const x of [u0 + 0.15, u1 - 0.15]) post(trim, x, zf + o - 0.15, k === 1 ? 0 : y - F, y - 0.14, 0.11);
    }
    if (skip) {
      // the jharokha: a stone window box on brackets, with a bent roof of its own
      const [w, o, v] = [Math.min(1.25, a - 0.6), 0.8, y + 0.35];
      ledge(front, STONE, -w, w, v - 0.18, v, o);
      for (const e of [-w + 0.15, 0, w - 0.15]) {
        L.box(tint(STONE, -0.05), f, e - 0.09, e + 0.09, v - 0.5, v - 0.18, zf, zf + 0.55);
        L.box(tint(STONE, -0.05), f, e - 0.08, e + 0.08, v - 0.8, v - 0.5, zf, zf + 0.28);
      }
      const B: Wall = (u, t, z) => f(u, t, zf + o - 0.04 + z);
      sheet(B, STONE, -w, w, v, v + 2, 0);
      for (const i of [-1, 0, 1]) arch(B, DARK, (i * w * 2) / 3, v + 0.62, (w * 2) / 3 - 0.2, 1.3, 0.4, 0.02);
      for (let i = 0; i < 4; i++) sheet(B, tint(STONE, -0.16), -w + 0.12 + (i * (2 * w - 0.1)) / 4, -w + 0.12 + (i * (2 * w - 0.1)) / 4 + (2 * w) / 5.5, v + 0.1, v + 0.5, 0.02);
      for (const s of [-1, 1]) {
        const T = L.of(STONE);
        const q: Vec3[] = [f(s * w, v, zf + (s > 0 ? o - 0.04 : 0)), f(s * w, v, zf + (s > 0 ? 0 : o - 0.04)), f(s * w, v + 2, zf + (s > 0 ? 0 : o - 0.04)), f(s * w, v + 2, zf + (s > 0 ? o - 0.04 : 0))];
        T.quad(q[0], q[1], q[2], q[3]);
      }
      const C = L.of(tint(STONE, 0.05));
      const e: Vec3[] = [f(-w - 0.4, v + 1.85, zf + o + 0.4), f(w + 0.4, v + 1.85, zf + o + 0.4), f(w, v + 2.15, zf + o - 0.1), f(-w, v + 2.15, zf + o - 0.1), f(w * 0.5, v + 2.65, zf), f(-w * 0.5, v + 2.65, zf), f(w + 0.4, v + 1.85, zf), f(-w - 0.4, v + 1.85, zf)];
      C.quad(e[0], e[1], e[2], e[3]);
      C.quad(e[1], e[0], e[3], e[2]);
      C.quad(e[3], e[2], e[4], e[5]);
      C.tri(e[2], e[6], e[4]);
      C.tri(e[1], e[6], e[2]);
      C.tri(e[7], e[3], e[5]);
      C.tri(e[7], e[0], e[3]);
      for (const s of [-1, 1]) if (a > w + 1.2) window(s * ((a + w + 0.3) / 2), y + 0.62, 0.8, 1.5, k + s + 1);
    }
  }

  // ---- what runs along or hangs on the front
  if (has('chajja')) {
    const T = L.of(STONE);
    const y = H - 0.95;
    const q: Vec3[] = [f(-a, y - 0.28, zf + 0.75), f(a, y - 0.28, zf + 0.75), f(a, y, zf), f(-a, y, zf)];
    T.quad(q[0], q[1], q[2], q[3]);
    T.quad(q[3], q[2], q[1], q[0]);
    const n = Math.round(h.w / 2);
    for (let i = 0; i <= n; i++) rib(tint(STONE, -0.05), -a + 0.08 + (i * (2 * a - 0.28)) / n, -a + 0.2 + (i * (2 * a - 0.28)) / n, y - 0.5, y - 0.12, 0.42);
  }
  if (has('bands') || has('cornice') || has('pilasters')) {
    for (let k = 1; k < N; k++) rib(trim, -a, a, k * F + 0.16, k * F + 0.3, 0.08);
    if (has('cornice')) rib(trim, -a, a, H - 0.22, H + 0.02, 0.26);
    if (has('pilasters')) for (const x of [-a, -0.18, a - 0.36]) if (Math.abs(x) > 1) rib(trim, x, x + 0.36, G, H - 0.2, 0.09);
  }
  if (has('fins')) for (let i = 0; i < 4; i++) rib(i % 2 ? trim : pick(PAINT, h.q), side * (a - 0.3 - i * 0.35) - 0.05, side * (a - 0.3 - i * 0.35) + 0.05, F - 0.2, H + 0.3, 0.5);
  if (has('dado')) sheet(front, P.ochreWash, -a, a, 0.1, 0.75, 0.015);
  if (has('jali')) for (let i = 0; i < 3; i++) for (let k = 0; k < 4; k++) sheet(front, DARK, side * a * 0.8 - 0.36 + i * 0.26, side * a * 0.8 - 0.18 + i * 0.26, G + 1.2 + k * 0.28, G + 1.4 + k * 0.28, 0.02);
  if (has('awning') || has('tin')) {
    const c = has('tin') ? P.giSheet : style === 'small' ? cloth : P.thatchOld;
    const [y, o] = [G + 2.75, has('otla') ? 1.5 : 1.25];
    const T = L.of(c);
    const q: Vec3[] = [f(-a + 0.1, y - 0.55, zf + o), f(a - 0.1, y - 0.55, zf + o), f(a - 0.1, y, zf), f(-a + 0.1, y, zf)];
    T.quad(q[0], q[1], q[2], q[3]);
    L.of(tint(c, -0.12)).quad(q[3], q[2], q[1], q[0]);
    for (const x of [-a + 0.15, a - 0.15]) post(P.bamboo, x, zf + o - 0.1, 0, y - 0.5, 0.04);
  }
  if (has('sign')) {
    bays((u, w, i) => {
      const c = pick(SIGN, h.k + i * 0.37 + 0.1);
      rib(c, u - w / 2, u + w / 2, 2.78, 3.5, 0.16);
      sheet(front, c === P.white || c === P.hoardingYellow ? P.hoardingRed : P.white, u - w * 0.36, u + w * 0.3, 3.02, 3.26, 0.18);
    });
  }
  if (has('boards') && N > 1) for (const [v, c] of [[F + 0.4, pick(SIGN, h.q)], [F * 2 + 0.3, pick(SIGN, h.q + 0.3)]] as const) if (v + 1.6 < H) rib(c, side * (a - 0.1) - 0.08, side * (a - 0.1) + 0.08, v, v + 1.6, 0.9);

  // ---- the back and the free sides: small windows, a door to the lane behind, the drain
  const s = h.q < 0.5 ? 1 : -1;
  sheet(back, mix(wood, P.cementPatch, 0.3), -s * a * 0.5 - 0.45, -s * a * 0.5 + 0.45, 0.1, 2, 0.03);
  for (let k = 0; k < N; k++) for (const u of N > 2 || k > 0 ? [-a * 0.45, a * 0.45] : [s * a * 0.45]) {
    const v = k * F + (style === 'mud' ? 1.3 : 1.25);
    if (N < 3) sheet(back, trim === P.oakDark ? tint(wall, -0.1) : trim, u - 0.5, u + 0.5, v - 0.08, v + 0.98, 0.02);
    sheet(back, SHADE, u - 0.4, u + 0.4, v, v + 0.9, 0.035);
  }
  if (style !== 'mud' && style !== 'brick') sheet(back, style === 'small' ? P.terracotta : P.cladGrey, -s * (a - 0.5) - 0.06, -s * (a - 0.5) + 0.06, 0, H - 0.9, 0.06);
  for (const [w, by] of [[east, right], [west, left]] as const) for (let k = 0; k < N; k++) {
    const v = k * F + 1.3;
    if (by > v - 0.6) continue;
    for (const u of half > 3.5 && (N < 3 || k % 2) ? [-half * 0.45, half * 0.4] : [half * 0.1]) sheet(w, SHADE, u - 0.36, u + 0.36, v, v + 0.85, 0.03);
  }
}
