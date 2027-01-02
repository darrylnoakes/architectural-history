import { P, mix, tint, type SiteProp, type Vec3 } from '@ah/kit';
import { ground } from './bend';
import { ALLEY, END, homes, lots, vaults, type Life, type Lot, type Vault } from './fabric';
import { Layers, awning, frame, jars, lowTree, oven, rng, wood, type Fr } from './small';

/*
 * The houses of fabric.ts, drawn in the manner of their age: 80 to 250 triangles each, those of one span of years in one piece.
 *
 *   to 2500 BC     a broad room, its door in the long side, and a yard with a low wall
 *   1740-586 BC    mud brick on a foot of field stone, flat roofs of mud with a roller, a yard with the oven
 *   130 BC-AD 720  field stone and limewash, a strong door frame, small high windows, an upper room; a few tiled roofs after 200
 *   720-1100       plastered stone, pointed doors, pierced parapets
 *   1100-1880      vaulted rooms whose roofs swell into low domes, blank walls to the lane, an arched gate, a few high lattices
 *   1880-1950      the same with a storey added: paired arched windows, shutters, iron balconies, some tiled roofs
 *   from 1950      what was left of them, patched: tanks and solar panels on the roofs, tin lean-tos; and blocks of the 1960s in the gaps
 */
type Style = 'broad' | 'brick' | 'roman' | 'arab' | 'vault' | 'late' | 'patched' | 'infill';
const styleOf = (y: number, k: number): Style =>
  y < -2000 ? 'broad' : y < -500 ? 'brick' : y < 700 ? 'roman' : y < 1130 ? 'arab' : y < 1880 ? 'vault' : y < 1950 ? (k < 0.6 ? 'late' : 'vault') : y >= 1962 && k > 0.66 ? 'infill' : 'patched';

const DARK = P.windowDark;
const WOOD = P.oakDark;
const ROOF = mix(P.mudPlasterLevant, P.rendzinaSoil, 0.35);
const WALL: Record<Style, number[]> = {
  broad: [mix(P.mudBrickCanaan, P.mudPlasterLevant, 0.5), P.mudPlasterLevant, mix(P.fieldStone, P.mudPlasterLevant, 0.4)],
  brick: [mix(P.mudBrickCanaan, P.mudPlasterLevant, 0.35), mix(P.mudBrickCanaan, P.mudPlasterLevant, 0.7), P.mudPlasterLevant, mix(P.mudPlasterLevant, P.limePlasterLevant, 0.5)],
  roman: [P.mizziLimestone, mix(P.fieldStone, P.mizziLimestone, 0.5), mix(P.limePlasterLevant, P.mizziLimestone, 0.4), mix(P.mizziLimestone, P.rendzinaSoil, 0.25)],
  arab: [mix(P.limePlasterLevant, P.rendzinaSoil, 0.12), P.limePlasterLevant, mix(P.mizziLimestone, P.limePlasterLevant, 0.5), mix(P.mizziLimestone, P.rendzinaSoil, 0.2)],
  vault: [P.mizziLimestone, mix(P.fieldStone, P.mizziLimestone, 0.35), mix(P.limePlasterLevant, P.mizziLimestone, 0.6), mix(P.mizziLimestone, P.rendzinaSoil, 0.3)],
  late: [P.mizziLimestone, mix(P.mizziLimestone, P.sand, 0.35), mix(P.limePlasterLevant, 0xd9b98c, 0.35), mix(P.mizziLimestone, P.rendzinaSoil, 0.18)],
  patched: [mix(P.mizziLimestone, P.concrete, 0.25), mix(P.fieldStone, P.concrete, 0.4), P.mizziLimestone],
  infill: [mix(P.concrete, P.limePlasterLevant, 0.5), mix(P.concrete, P.sand, 0.3), P.limePlasterLevant],
};
const PAINT = [0x4f7f86, 0x5b8a72, 0x3f6f95, mix(WOOD, 0x7a5a3a, 0.5), WOOD];

type Side = { f: Fr; w: number };
const turned = (f: Fr, q: number, x0: number, z0: number): Fr =>
  q === 0 ? (x, y, z) => f(x0 + x, y, z0 + z) : q === 1 ? (x, y, z) => f(x0 + z, y, z0 - x) : q === 2 ? (x, y, z) => f(x0 - x, y, z0 - z) : (x, y, z) => f(x0 - z, y, z0 + x);

/** A flat shape on a wall, given by its corners against the clock as seen from outside. */
function shape(L: Layers, f: Fr, color: number, pts: readonly (readonly [number, number])[], z: number): void {
  const T = L.of(color);
  for (let i = 1; i + 1 < pts.length; i++) T.tri(f(pts[0][0], pts[0][1], z), f(pts[i][0], pts[i][1], z), f(pts[i + 1][0], pts[i + 1][1], z));
}
const rect = (x: number, w: number, y0: number, y1: number): [number, number][] => [[x - w / 2, y0], [x + w / 2, y0], [x + w / 2, y1], [x - w / 2, y1]];
/** An opening with a round (or pointed) head. */
const arched = (x: number, w: number, y0: number, spring: number, point = 1): [number, number][] => [
  [x - w / 2, y0], [x + w / 2, y0], [x + w / 2, spring], [x + w * 0.3, spring + w * 0.37 * point], [x, spring + w * 0.5 * point], [x - w * 0.3, spring + w * 0.37 * point], [x - w / 2, spring],
];

/** A block of rooms with a flat roof behind a parapet: 26 triangles. */
function block(L: Layers, f: Fr, x0: number, x1: number, y0: number, h: number, z0: number, z1: number, wall: number, roof: number, lip = 0.45): void {
  const T = L.of(wall);
  const t = 0.28;
  const out: [number, number][] = [[x0, z1], [x1, z1], [x1, z0], [x0, z0]];
  const inn: [number, number][] = [[x0 + t, z1 - t], [x1 - t, z1 - t], [x1 - t, z0 + t], [x0 + t, z0 + t]];
  for (let i = 0; i < 4; i++) {
    const [a, b, c, d] = [out[i], out[(i + 1) % 4], inn[i], inn[(i + 1) % 4]];
    T.quad(f(a[0], y0, a[1]), f(b[0], y0, b[1]), f(b[0], h, b[1]), f(a[0], h, a[1]));
    T.quad(f(a[0], h, a[1]), f(b[0], h, b[1]), f(d[0], h, d[1]), f(c[0], h, c[1]));
    T.quad(f(d[0], h - lip, d[1]), f(c[0], h - lip, c[1]), f(c[0], h, c[1]), f(d[0], h, d[1]));
  }
  L.of(roof).quad(f(inn[0][0], h - lip, inn[0][1]), f(inn[1][0], h - lip, inn[1][1]), f(inn[2][0], h - lip, inn[2][1]), f(inn[3][0], h - lip, inn[3][1]));
}
/** The low dome a cross vault makes of a roof. */
function dome(L: Layers, f: Fr, x: number, z: number, r: number, y: number, color: number): void {
  L.heap(color, f, x, z, [[r, y], [r * 0.86, y + r * 0.24], [r * 0.5, y + r * 0.44], [0, y + r * 0.5]], 8);
}
/** A tiled roof of four slopes over a block. */
function hipped(L: Layers, f: Fr, x0: number, x1: number, h: number, z0: number, z1: number, color: number): void {
  const e = 0.35;
  const [a, b, c, d] = [x0 - e, x1 + e, z0 - e, z1 + e];
  const m = Math.min(b - a, d - c) / 2;
  const top = h + m * 0.5;
  const T = L.of(color);
  const [p, q]: [Vec3, Vec3] = b - a > d - c ? [f(a + m, top, (c + d) / 2), f(b - m, top, (c + d) / 2)] : [f((a + b) / 2, top, c + m), f((a + b) / 2, top, d - m)];
  const [A, B, C, D] = [f(a, h, d), f(b, h, d), f(b, h, c), f(a, h, c)];
  if (b - a > d - c) {
    T.quad(A, B, q, p); T.tri(B, C, q); T.quad(C, D, p, q); T.tri(D, A, p);
  } else {
    T.tri(A, B, q); T.quad(B, C, p, q); T.tri(C, D, p); T.quad(D, A, q, p);
  }
  L.of(WOOD).quad(D, C, B, A);
}
/** A stair along a wall, rising toward +x. */
function stair(L: Layers, f: Fr, x0: number, x1: number, z0: number, z1: number, h: number, color: number): void {
  const n = 7;
  const T = L.of(color);
  for (let i = 0; i < n; i++) {
    const [a, b, y0, y1] = [x0 + ((x1 - x0) * i) / n, x0 + ((x1 - x0) * (i + 1)) / n, (h * i) / n, (h * (i + 1)) / n];
    T.quad(f(a, y0, z0), f(a, y0, z1), f(a, y1, z1), f(a, y1, z0));
    T.quad(f(a, y1, z1), f(b, y1, z1), f(b, y1, z0), f(a, y1, z0));
    T.quad(f(a, -0.2, z1), f(b, -0.2, z1), f(b, y1, z1), f(a, y1, z1));
  }
  T.quad(f(x1, -0.2, z1), f(x1, -0.2, z0), f(x1, h, z0), f(x1, h, z1));
}

const E = 0.05;
function door(L: Layers, f: Fr, x: number, z: number, style: Style, wall: number, k: number): void {
  const frameOf = tint(wall, style === 'brick' || style === 'broad' ? -0.1 : 0.05);
  if (style === 'broad' || style === 'brick') {
    L.box(WOOD, f, x - 0.75, x + 0.75, 1.9, 2.05, z, z + 0.09);
    shape(L, f, k < 0.5 ? DARK : WOOD, rect(x, 1, 0, 1.9), z + E);
  } else if (style === 'roman') {
    L.box(frameOf, f, x - 0.78, x + 0.78, 2, 2.3, z, z + 0.12);
    for (const s of [-0.66, 0.66]) L.box(frameOf, f, x + s - 0.12, x + s + 0.12, 0, 2, z, z + 0.1);
    shape(L, f, WOOD, rect(x, 1.08, 0, 2), z + E);
  } else if (style === 'infill') {
    shape(L, f, PAINT[Math.floor(k * 4)], rect(x, 1, 0, 2.05), z + E);
    L.box(P.concrete, f, x - 0.9, x + 0.9, 2.2, 2.32, z, z + 0.8);
  } else {
    // an arched gate in a frame of better stone, its leaves set back in the shade
    shape(L, f, frameOf, arched(x, 1.9, 0, 1.85), z + E);
    shape(L, f, style === 'late' || style === 'patched' ? PAINT[Math.floor(k * 5)] : WOOD, arched(x, 1.25, 0, 1.75), z + E * 2);
  }
}
function window(L: Layers, f: Fr, x: number, y: number, z: number, style: Style, wall: number, k: number): void {
  if (style === 'broad' || style === 'brick') return shape(L, f, DARK, rect(x, 0.45, y, y + 0.5), z + E);
  if (style === 'roman') {
    shape(L, f, tint(wall, 0.05), rect(x, 0.85, y - 0.12, y + 0.82), z + E);
    return shape(L, f, DARK, rect(x, 0.5, y, y + 0.66), z + E * 2);
  }
  if (style === 'infill') {
    shape(L, f, DARK, rect(x, 1.3, y - 0.3, y + 0.9), z + E);
    return shape(L, f, tint(P.concrete, 0.05), rect(x, 1.3, y + 0.35 + k * 0.3, y + 0.9), z + E * 2);
  }
  if ((style === 'vault' || style === 'arab') && k < 0.3) {
    // a box of lattice on two brackets, from which the lane is seen and nobody in the room
    L.box(mix(WOOD, 0x8a6a46, 0.35), f, x - 0.65, x + 0.65, y - 0.25, y + 1.15, z, z + 0.5);
    for (const s of [-0.5, 0.5]) L.box(WOOD, f, x + s - 0.06, x + s + 0.06, y - 0.6, y - 0.25, z, z + 0.35);
    return;
  }
  const pair = style === 'late' && k > 0.35;
  for (const s of pair ? [-0.48, 0.48] : [0]) {
    shape(L, f, tint(wall, 0.06), arched(x + s, 0.95, y - 0.12, y + 0.72), z + E);
    shape(L, f, DARK, arched(x + s, 0.62, y, y + 0.7), z + E * 2);
  }
  if (style === 'late' && k > 0.7) for (const s of pair ? [-1.18, 1.18] : [-0.68, 0.68]) shape(L, f, PAINT[Math.floor(k * 50) % 4], rect(x + s, 0.42, y - 0.05, y + 1), z + E);
}
/** Single stones that show in a wall, lighter and darker than the rest, in courses; `keep` are the places of its openings. */
function courses(L: Layers, f: Fr, x0: number, x1: number, y1: number, z: number, wall: number, r: () => number, keep: number[]): void {
  const n = Math.floor((x1 - x0) * 1.3);
  for (let i = 0; i < n; i++) {
    const [w, y, x] = [0.45 + r() * 0.5, 0.8 + Math.floor(r() * ((y1 - 1.3) / 0.36)) * 0.36, x0 + 0.5 + r() * (x1 - x0 - 1)];
    if (keep.some((k) => Math.abs(k - x) < 1.5)) continue;
    shape(L, f, tint(wall, i % 2 ? -0.045 : 0.035), rect(x, w, y, y + 0.32), z + 0.045);
  }
}
/** What stands on a roof. */
function roofThings(L: Layers, f: Fr, x: number, y: number, z: number, style: Style, year: number, k: number): void {
  if (style === 'brick' || style === 'roman' || style === 'broad') {
    if (k < 0.5) L.box(P.mizziLimestone, f, x - 0.5, x + 0.5, y, y + 0.34, z - 0.17, z + 0.17); // the roller that packs the mud
    else if (k < 0.75) L.box(P.reedMat, f, x - 1, x + 1, y, y + 0.06, z - 0.7, z + 0.7);
  } else if (year >= 1950) {
    // the tank and its panel, by law on new houses from 1980 and on most old ones by then
    if (k < 0.75) L.heap(year >= 1976 ? P.white : P.steel, f, x, z, [[0.38, y], [0.38, y + 1.1], [0, y + 1.15]], 7);
    if (k < 0.6 && year >= 1965) {
      const T = L.of(0x2c3e50);
      T.quad(f(x + 0.6, y + 0.15, z + 0.6), f(x + 2, y + 0.15, z + 0.6), f(x + 2, y + 1, z - 0.5), f(x + 0.6, y + 1, z - 0.5));
      T.quad(f(x + 2, y + 0.15, z + 0.55), f(x + 0.6, y + 0.15, z + 0.55), f(x + 0.6, y + 1, z - 0.55), f(x + 2, y + 1, z - 0.55));
    }
  }
}

/** One house. */
function house(L: Layers, lot: Lot, v: Life): void {
  const r = rng(v.seed + 5);
  const year = v.manner;
  const style = styleOf(year, r());
  const [w, d] = lot.front % 2 ? [lot.d, lot.w] : [lot.w, lot.d];
  const base = lot.y || ground(lot.x, lot.z);
  const f = turned(frame(lot.x, base, lot.z), lot.front, 0, 0);
  const [a, c] = [w / 2, d / 2];
  const walls = WALL[style];
  const wall = tint(walls[Math.floor(r() * walls.length)], (r() - 0.5) * 0.05);
  const low = style === 'broad' || style === 'brick';
  const foot = low ? mix(P.fieldStone, P.rendzinaSoil, 0.2) : tint(wall, -0.07);
  const roof = style === 'late' || style === 'patched' || style === 'infill' ? mix(P.concrete, ROOF, 0.45) : style === 'vault' || style === 'arab' ? mix(P.limePlasterLevant, ROOF, 0.35) : ROOF;
  const H = { broad: 2.5, brick: 2.7, roman: 3.2, arab: 3.5, vault: 3.9, late: 4, patched: 3.8, infill: 3.1 }[style] * (0.94 + r() * 0.14);
  /** A piece of the house: its walls, its foot, its roof. */
  const part = (x0: number, x1: number, z0: number, z1: number, h: number, y0 = -0.3, domes = true) => {
    const vaulted = (style === 'vault' || ((style === 'patched' || style === 'late') && y0 < 0)) && domes;
    block(L, f, x0, x1, y0, h, z0, z1, wall, roof, vaulted ? 0.2 : 0.45);
    if (vaulted) {
      const [lx, lz] = [x1 - x0, z1 - z0];
      const n = Math.max(1, Math.round(Math.max(lx, lz) / 4.6));
      const rad = Math.min(2.4, Math.min(lx, lz) / 2 - 0.45, Math.max(lx, lz) / n / 2 - 0.2);
      if (rad > 0.9) for (let i = 0; i < n; i++) dome(L, f, lx > lz ? x0 + ((i + 0.5) * lx) / n : (x0 + x1) / 2, lx > lz ? (z0 + z1) / 2 : z0 + ((i + 0.5) * lz) / n, rad, h - 0.25, roof);
    }
    if (y0 < 0) for (const [s, g] of ([[x0 === -a, 3], [x1 === a, 1], [z1 === c, 0], [z0 === -c, 2]] as [boolean, number][])) {
      // (a foot of stone or darker plaster, where something may be seen of it)
      if (!s || lot.shut[(g + lot.front) % 4]) continue;
      const [l0, l1] = g === 0 ? [x0, x1] : g === 2 ? [-x1, -x0] : g === 1 ? [-z1, -z0] : [z0, z1];
      const at = turned(f, g, 0, 0);
      shape(L, at, foot, [[l0, -0.3], [l1, -0.3], [l1, 0.7], [l0, 0.7]], (g % 2 ? a : c) + 0.06);
    }
  };
  const S: Side[] = [0, 1, 2, 3].map((q) => ({ f: turned(f, q, 0, 0), w: q % 2 ? c : a }));
  const off = (q: number) => (q % 2 ? a : c);
  const seen = (q: number) => !lot.shut[(q + lot.front) % 4];
  const stony = (style === 'roman' || style === 'vault' || style === 'late' || style === 'patched' || style === 'arab') && r() < 0.62;
  const two = r() < { broad: 0, brick: 0.2, roman: 0.34, arab: 0.34, vault: 0.3, late: 0.55, patched: 0.25, infill: 0.7 }[style];

  // ---------- blocks of the 1960s and later, three floors on the ground of a house pulled down
  if (style === 'infill') {
    const n = 2 + Math.floor(r() * 2);
    const top = 0.3 + n * 3;
    block(L, f, -a, a, -0.3, top, -c, c, wall, roof);
    door(L, f, a * 0.5, c, style, wall, r());
    for (let k = 0; k < n; k++) for (const q of [0, 1, 2, 3]) if (seen(q) || k === n - 1) {
      const m = Math.max(1, Math.floor((S[q].w * 2 - 1) / 3));
      for (let i = 0; i < m; i++) {
        const x = -S[q].w + ((i + 0.5) * S[q].w * 2) / m;
        if (k === 0 && q === 0 && Math.abs(x - a * 0.5) < 1.3) continue;
        window(L, S[q].f, x, 1.1 + k * 3, off(q), style, wall, r());
      }
      if (q === 0 && k > 0) L.box(tint(wall, 0.03), f, -a + 0.3, -a + Math.min(3.4, w * 0.5), k * 3 + 0.1, k * 3 + 1, c, c + 0.9);
    }
    roofThings(L, f, -a * 0.4, top - 0.45, 0, style, year, r());
    roofThings(L, f, a * 0.3, top - 0.45, -c * 0.4, style, year, r() * 0.6);
    return;
  }

  const big = w > 7.4 && d > 7.4;
  const kind = r();
  const thick = 0.42;
  const yardWall = (x0: number, x1: number, h: number, gate: number | null) => {
    L.box(wall, f, x0, x1, -0.3, h, c - thick, c);
    if (seen(0)) shape(L, f, foot, rect((x0 + x1) / 2, x1 - x0, -0.3, 0.7), c + 0.06);
    if (stony) courses(L, f, x0, x1, h - 0.1, c, wall, r, gate === null ? [] : [gate]);
    if (gate !== null) {
      if (!low) L.box(tint(wall, 0.02), f, gate - 1.25, gate + 1.25, h - 0.05, 3.25, c - thick - 0.05, c + 0.05);
      door(L, f, gate, c + 0.06, style, wall, r());
    }
  };
  const yardThings = (x0: number, x1: number, z0: number, z1: number) => {
    const [x, z, k] = [(x0 + x1) / 2, (z0 + z1) / 2, r()];
    L.of(style === 'roman' || style === 'vault' || style === 'late' ? mix(P.mizziLimestone, P.rendzinaSoil, 0.5) : mix(P.rendzinaSoil, P.mudPlasterLevant, 0.5)).quad(f(x0, 0.06, z1), f(x1, 0.06, z1), f(x1, 0.06, z0), f(x0, 0.06, z0));
    const at = (u: number, t: number): Fr => (p, q, s) => f(u + p, 0.06 + q, t + s);
    if (x1 - x0 < 2 || z1 - z0 < 2) return;
    if (k < 0.36) oven(L, at(x0 + 1, z0 + 1));
    else if (k < 0.5) wood(L, at(x, z0 + 0.7));
    if (r() < 0.45) jars(L, at(x1 - 1.1, z0 + 0.5), 3);
    if (k > 0.5 && !low) {
      // the mouth of the cistern under the yard
      L.heap(P.mizziLimestone, f, x0 + 1.1, z1 - 1.2, [[0.5, 0.06], [0.45, 0.65], [0.28, 0.65]], 7);
      L.heap(DARK, f, x0 + 1.1, z1 - 1.2, [[0.3, 0.58], [0, 0.58]], 7);
    }
    const p = f(x, 0, z);
    const t = r();
    if (Math.min(x1 - x0, z1 - z0) > 3.2) {
      if (t < 0.4) lowTree(L, t < 0.14 ? 'fig' : t < 0.26 && year > 900 ? 'citrus' : 'almond', p[0], p[1], p[2], 3 + t * 2, r());
      else if (t < 0.62) awning(L, at(x, z), Math.min(3, x1 - x0 - 1), Math.min(2.4, z1 - z0 - 1), t < 0.5 ? P.reedMat : mix(P.leaf, P.oliveLeaf, 0.4));
    }
  };

  // ---------- where the rooms stand about the yard
  if (style === 'broad') {
    const m = big ? 0.5 : 0.62;
    part(-a, a, -c, -c + d * m, H);
    door(L, f, -a * 0.1, -c + d * m, style, wall, r());
    for (const s of [-1, 1]) L.box(wall, f, s < 0 ? -a : a - 0.35, s < 0 ? -a + 0.35 : a, -0.3, 1.3, -c + d * m, c);
    L.box(wall, f, -a, -0.7, -0.3, 1.25, c - 0.35, c);
    L.box(wall, f, 0.7, a, -0.3, 1.25, c - 0.35, c);
    yardThings(-a + 0.35, a - 0.35, -c + d * m, c - 0.35);
    return;
  }
  if (!big) {
    // one or two rooms on the alley, the whole of a small lot
    part(-a, a, -c, c, H, -0.3, !two);
    const x = (r() - 0.5) * (w - 2.6);
    if (stony) for (const q of [0, 1, 2, 3]) if (seen(q)) courses(L, S[q].f, -S[q].w, S[q].w, H - 0.5, off(q), wall, r, q ? [0] : [x, x > 0 ? x - 2.3 : x + 2.3]);
    door(L, f, x, c, style, wall, r());
    if (!low && w > 5.5) window(L, f, x > 0 ? x - 2.3 : x + 2.3, 2.1, c, style, wall, r());
    if (two) {
      const [x0, x1] = r() < 0.5 ? [-a, a * 0.35] : [-a * 0.35, a];
      part(x0, x1, -c, c, H + 2.9, H - 0.5);
      window(L, f, (x0 + x1) / 2, H + 0.9, c, style, wall, r());
      if (style === 'late' && lot.street) balcony(L, f, (x0 + x1) / 2, H + 0.05, c, Math.min(3, x1 - x0 - 0.6));
      for (const q of [1, 3]) if (seen(q)) window(L, S[q].f, 0, H + 0.9, off(q) - (q === 1 ? a - x1 : x0 + a), style, wall, 0.9);
    } else {
      if (style !== 'vault') roofThings(L, f, a * 0.2, H - 0.45, -c * 0.3, style, year, r());
      for (const q of [1, 2, 3]) if (seen(q) && !low) window(L, S[q].f, 0, 2.2, off(q), style, wall, 0.9);
    }
    if (style === 'patched' && year > 1950) roofThings(L, f, -a * 0.4, H + (two ? 2.45 : 0), 0, style, year, r());
    return;
  }
  const back = d * (0.42 + r() * 0.08);
  if (stony) {
    if (seen(2)) courses(L, S[2].f, -a, a, H - 0.5, c, wall, r, [-a * 0.5, a * 0.5]);
    for (const q of [1, 3]) if (seen(q)) courses(L, S[q].f, q === 1 ? c - back : -c, q === 1 ? c : -c + back, H - 0.5, a, wall, r, [q === 1 ? c - back / 2 : -c + back / 2]);
  }
  const shop = lot.street && !low && kind > 0.7;
  const hips = (style === 'roman' && year >= 200 && kind < 0.26) || (style === 'late' && kind < 0.4);
  const tiles = mix(P.terracotta, style === 'late' ? 0xb9573a : P.rendzinaSoil, 0.3);
  // the rooms at the back of the yard
  part(-a, a, -c, -c + back, H, -0.3, !(two && kind < 0.5) && !hips);
  if (hips) hipped(L, f, -a, a, H, -c, -c + back, tiles);
  door(L, f, a * 0.1, -c + back, style, wall, r());
  for (const x of [-a * 0.6, a * 0.7]) window(L, f, x, low ? 1.6 : 1.5, -c + back, style, wall, 0.5);
  for (const q of [1, 2, 3]) if (seen(q) && !low) for (const t of q === 2 ? [-a * 0.5, a * 0.5] : [q === 1 ? c - back / 2 : -c + back / 2]) window(L, S[q].f, t, 2.2, off(q), style, wall, 0.9);
  // a wing down one side or both
  const sides = kind < 0.25 ? [-1, 1] : r() < 0.5 ? [-1] : [1];
  const wing = w * (sides.length > 1 ? 0.28 : 0.38);
  let [x0, x1] = [-a + 0.3, a - 0.3];
  for (const s of sides) {
    const [p, q] = s < 0 ? [-a, -a + wing] : [a - wing, a];
    part(p, q, -c + back, c, H * 0.96, -0.3, !(two && kind >= 0.5));
    if (s < 0) x0 = q;
    else x1 = p;
    if (shop && s === sides[0]) {
      // a shop: the wing's arch opens on the street, its goods on a bench before it
      shape(L, f, tint(wall, 0.05), arched((p + q) / 2, Math.min(3, wing - 0.5), 0, 1.6), c + E);
      shape(L, f, DARK, arched((p + q) / 2, Math.min(2.5, wing - 1), 0, 1.55), c + E * 2);
      L.box(WOOD, f, (p + q) / 2 - 1.1, (p + q) / 2 + 1.1, 0.4, 0.5, c + 0.15, c + 0.85);
      for (let i = 0; i < 3; i++) L.box([P.wheatRipe, P.terracotta, mix(P.leaf, P.citrusLeaf, 0.4)][i], f, (p + q) / 2 - 1 + i * 0.7, (p + q) / 2 - 0.45 + i * 0.7, 0.5, 0.68, c + 0.25, c + 0.75);
      if (r() < 0.7) awning(L, (x, y, z) => f((p + q) / 2 + x, y, c + 0.95 + z), Math.min(3, wing - 0.3), 1.5, r() < 0.5 ? P.reedMat : [P.linenSail, 0xa9583f, 0x6d8792][Math.floor(r() * 3)], 2.5);
    } else if (!low) window(L, f, (p + q) / 2, style === 'late' ? 1.5 : 2.3, c, style, wall, r());
    if (two && kind >= 0.5) {
      // an upper room over the wing, its door on the roof
      part(p, q, -c + back * 0.9, c - (lot.street ? 0 : 1.2), H + 2.9, H * 0.96 - 0.5);
      if (hips) hipped(L, f, p, q, H + 2.9, -c + back * 0.9, c - (lot.street ? 0 : 1.2), tiles);
      window(L, f, (p + q) / 2, H + 0.8, c - (lot.street ? 0 : 1.2), style, wall, r());
      if (style === 'late' && lot.street) balcony(L, f, (p + q) / 2, H, c, wing - 0.7);
    }
  }
  if (two && kind < 0.5) {
    const [p, q] = r() < 0.5 ? [-a, a * 0.1] : [-a * 0.1, a];
    part(p, q, -c, -c + back, H + 2.9, H - 0.5, !hips);
    for (const x of [p + (q - p) * 0.28, p + (q - p) * 0.72]) window(L, f, x, H + 0.8, -c + back, style, wall, 0.9);
    if (seen(2)) window(L, S[2].f, -(p + q) / 2, H + 0.8, c, style, wall, 0.9);
  } else if (low || style === 'roman' || style === 'patched') roofThings(L, f, -a * 0.3, H - 0.45, -c + back / 2, style, year, r());
  if (x1 - x0 > 4.4 && r() < 0.6) stair(L, f, x0 + 0.1, x0 + Math.min(3.8, x1 - x0 - 1.3), -c + back, -c + back + 0.95, H - 0.3, tint(wall, -0.03));
  yardWall(x0 - 0.3, x1 + 0.3, low ? 1.9 : 2.7, (x0 + x1) / 2 + (r() - 0.5) * Math.max(0, x1 - x0 - 3));
  yardThings(x0, x1, -c + back + 1, c - thick);
}
/** A balcony of iron on two brackets. */
function balcony(L: Layers, f: Fr, x: number, y: number, z: number, w: number): void {
  L.box(P.mizziLimestone, f, x - w / 2, x + w / 2, y, y + 0.12, z, z + 0.95);
  for (const s of [-1, 1]) L.box(P.castIron, f, x + s * (w / 2 - 0.3) - 0.04, x + s * (w / 2 - 0.3) + 0.04, y - 0.4, y, z, z + 0.6);
  const n = Math.max(4, Math.round(w / 0.4));
  for (let i = 0; i <= n; i++) {
    const u = x - w / 2 + 0.05 + ((w - 0.1) * i) / n;
    shape(L, f, P.castIron, rect(u, 0.05, y + 0.12, y + 1), z + 0.9);
  }
  L.box(P.castIron, f, x - w / 2, x + w / 2, y + 1, y + 1.07, z + 0.86, z + 0.93);
}

/** A room over an alley on a pointed vault, with a small window above the arch. */
function bridgeRoom(L: Layers, v: Vault): void {
  const r = rng(v.seed + 90);
  const f = turned(frame(v.x, ground(v.x, v.z), v.z), v.alongZ ? 0 : 1, 0, 0);
  const wall = WALL.vault[Math.floor(r() * 4)];
  const [a, c, high] = [ALLEY / 2 + 0.25, 1.5 + r() * 1.1, r() < 0.6 ? 5.6 : 3.5];
  const arch: [number, number][] = [[-a, 2], [-a * 0.66, 2.55], [0, 2.95], [a * 0.66, 2.55], [a, 2]];
  const T = L.of(wall);
  for (const g of [turned(f, 0, 0, 0), turned(f, 2, 0, 0)])
    for (let i = 0; i < 4; i++) T.quad(g(arch[i][0], arch[i][1], c), g(arch[i + 1][0], arch[i + 1][1], c), g(arch[i + 1][0], high, c), g(arch[i][0], high, c));
  const S = L.of(tint(wall, -0.12));
  for (let i = 0; i < 4; i++) S.quad(f(arch[i + 1][0], arch[i + 1][1], c), f(arch[i][0], arch[i][1], c), f(arch[i][0], arch[i][1], -c), f(arch[i + 1][0], arch[i + 1][1], -c));
  T.quad(f(-a, high, c), f(a, high, c), f(a, high, -c), f(-a, high, -c));
  T.quad(f(a, 2, c), f(a, 2, -c), f(a, high, -c), f(a, high, c));
  T.quad(f(-a, 2, -c), f(-a, 2, c), f(-a, high, c), f(-a, high, -c));
  if (high > 5) {
    dome(L, f, 0, 0, Math.min(a, c) * 0.9, high - 0.05, mix(P.limePlasterLevant, ROOF, 0.35));
    for (const q of [0, 2]) window(L, turned(f, q, 0, 0), 0, 3.9, c, 'vault', wall, 0.6);
  }
}

const groups = new Map<string, { from: number; to: number; at: [Lot, Life][]; over: Vault[] }>();
const group = (from: number, to: number) => {
  const k = `${from}|${to}`;
  let g = groups.get(k);
  if (!g) groups.set(k, (g = { from, to, at: [], over: [] }));
  return g;
};
for (const l of lots) for (const v of l.lives) group(v.from, v.to).at.push([l, v]);
for (const v of vaults) group(v.from, v.to).over.push(v);

/*
 * What stands along the lanes before the houses, where nobody drove till the last century: a bench of stone by the door,
 * a lean-to against the wall, a stall under matting, jars, firewood. At the corners of the houses, so that no door is shut in.
 */
const LANE_AGES: [number, number][] = [[-130, 66], [66, 300], [300, 716], [716, 1068], [1068, 1270], [1270, 1500], [1500, 1750], [1750, 1883], [1883, 1930], [1930, 1951]];
const laneThings = LANE_AGES.map(([from, to], n): SiteProp => ({
  id: `yards-lanes-${n + 1}`,
  since: from,
  until: to,
  build: (b) => {
    const L = new Layers();
    const r = rng(5200 + n);
    const fronts = [
      ...lots.filter((l) => l.street && l.y === 0).map((l) => ({ x: l.x, z: l.z, w: l.front % 2 ? l.d : l.w, d: l.front % 2 ? l.w : l.d, q: l.front, at: l.lives as { from: number; to: number }[] })),
      ...homes.map((p) => ({ x: p.x, z: p.z, w: p.w, d: p.d, q: p.q, at: [p] })),
    ];
    for (const h of fronts) {
      if (!h.at.some((v) => v.from <= from + (to - from) * 0.3 && v.to >= to - (to - from) * 0.3)) continue;
      for (const s of [-1, 1]) {
        const [k, u, t] = [r(), r(), r()];
        if (h.w < 5 || k > 0.62) continue;
        const f = turned(frame(h.x, 0, h.z), h.q, 0, 0);
        const x = s * (h.w / 2 - 1.5);
        const z = h.d / 2 + 0.14;
        const lift = ground(...([f(x, 0, z)[0], f(x, 0, z)[2]] as [number, number]));
        if (lift > 0.3) continue;
        const g: Fr = (p, q, v) => f(x + p, q, z + v);
        const wall = WALL[from < 700 ? 'roman' : 'vault'][Math.floor(u * 4)];
        if (k < 0.2) L.box(tint(wall, -0.03), g, -1, 1, -0.1, 0.45, 0, 0.55);
        else if (k < 0.3) {
          // a lean-to of one small room, a shop or a stable
          const T = L.of(wall);
          const [a, hh, c] = [1.2, 2.1, 1.5];
          T.quad(g(-a, -0.2, c), g(a, -0.2, c), g(a, hh, c), g(-a, hh, c));
          T.quad(g(a, -0.2, c), g(a, -0.2, 0), g(a, hh + 0.5, 0), g(a, hh, c));
          T.quad(g(-a, -0.2, 0), g(-a, -0.2, c), g(-a, hh, c), g(-a, hh + 0.5, 0));
          L.of(ROOF).quad(g(-a - 0.1, hh + 0.05, c + 0.2), g(a + 0.1, hh + 0.05, c + 0.2), g(a + 0.1, hh + 0.56, 0), g(-a - 0.1, hh + 0.56, 0));
          shape(L, g, DARK, rect(0, 1, 0, 1.7), c + E);
        } else if (k < 0.44) {
          awning(L, (p, q, v) => g(p, q, v + 0.9), 2.3, 1.4, t < 0.55 ? P.reedMat : [P.linenSail, 0xa9583f, 0x6d8792][Math.floor(t * 30) % 3], 2.35);
          L.box(WOOD, g, -0.95, 0.95, 0.5, 0.58, 0.25, 1.15);
          for (let i = 0; i < 4; i++) L.box([P.wheatRipe, P.terracotta, mix(P.leaf, P.citrusLeaf, 0.4), 0x8a4a3a][(i + Math.floor(u * 4)) % 4], g, -0.88 + i * 0.46, -0.5 + i * 0.46, 0.58, 0.74, 0.35, 1.05);
        } else if (k < 0.53) jars(L, (p, q, v) => g(p, q, v + 0.4), 3 + Math.floor(u * 4));
        else wood(L, (p, q, v) => g(p, q, v + 0.5));
      }
    }
    L.add(b);
  },
}));
const houses: SiteProp[] = [...groups.values()].map((g, i) => ({
  id: `houses-old-${i + 1}`,
  since: g.from,
  ...(g.to < END ? { until: g.to } : {}),
  solid: true,
  build: (b) => {
    const L = new Layers();
    for (const [l, v] of g.at) {
      house(L, l, v);
      b.collider(l.w, l.d, { at: [l.x, 0, l.z] });
    }
    for (const v of g.over) bridgeRoom(L, v);
    L.add(b);
  },
}));
export const oldTown: SiteProp[] = [...houses, ...laneThings];
