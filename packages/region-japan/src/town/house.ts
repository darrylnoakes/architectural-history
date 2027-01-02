import { P, mix, tint, type Vec3 } from '@ah/kit';
import { Layers, between, pick, tree, type Fr, type Rng } from './small';

/*
 * The ordinary houses, yards and outbuildings that fill the town between the plots of the history (fabric.ts sets
 * them out). Each age has six fronts or more, so that no two neighbours are alike. Every house is drawn with its
 * front on z = 0 and the house behind it, 90 to 250 triangles; a side that no neighbour covers shows its posts and
 * has a window.
 */

/** The pair of sheets a house is drawn on: what is plain, and the panes (the kit lights some of them at night). */
export interface Ink {
  L: Layers;
  lit: Layers;
}
export interface House {
  w: number;
  d: number;
  /** Which front: 0 to 11. */
  v: number;
  /** Nothing stands against its left and its right side. */
  left: boolean;
  right: boolean;
}
const GLASS = P.windowDark;
export const WOOD = mix(P.oakDark, P.sugiBoard, 0.35);
const DARK = tint(P.oakDark, -0.07);
const PLANK = mix(P.sugiBoard, P.ishigaki, 0.45);
const CLAY = [P.tsuchikabe, P.jurakuWall, mix(P.tsuchikabe, P.shikkuiAged, 0.4)];
export const NOREN = [P.norenIndigo, P.norenBrown, 0xb5623a, 0x5c6b42, 0xe3dccb, 0x7d3330, 0x54708a, 0x2f3f61];
const TILES = [P.ibushiTileOld, mix(P.ibushiTileOld, P.ibushiTile, 0.5), tint(P.ibushiTileOld, 0.04), mix(P.ibushiTileOld, P.ishigakiMoss, 0.25)];
const TIN = [P.totanRust, P.totanRust, P.totanBlue, P.totanRed, mix(P.steel, P.totanRust, 0.35), P.steel];
const CLOTHS = [P.white, P.cream, P.totanBlue, 0xd8a59a, P.white, 0x9fb08a];

export const panes = ({ L, lit }: Ink, f: Fr, side: number, z: number, x0: number, x1: number, y0: number, y1: number, frame: number, n = 2) => {
  L.face(frame, f, side, z + 0.03, x0 - 0.08, x1 + 0.08, y0 - 0.08, y1 + 0.08);
  for (let i = 0; i < n; i++) lit.face(GLASS, f, side, z + 0.05, x0 + ((x1 - x0) * i) / n + 0.04, x0 + ((x1 - x0) * (i + 1)) / n - 0.04, y0, y1);
};
/** A barred front: a dark opening with upright slats before it. */
function bars(L: Layers, f: Fr, side: number, z: number, x0: number, x1: number, y0: number, y1: number, color: number, step = 0.3): void {
  L.face(DARK, f, side, z, x0, x1, y0, y1);
  for (let x = x0 + step / 2; x < x1; x += step) L.face(color, f, side, z + 0.05, x - 0.05, x + 0.05, y0, y1);
  L.face(color, f, side, z + 0.07, x0, x1, y1 - 0.08, y1 + 0.06);
}
/** A frame for a part whose ridge runs from front to back: x along the depth, z across. */
const across = (f: Fr, d: number): Fr => (x, y, z) => f(z, y, -x - d / 2);

type RoofKind = 'tile' | 'board' | 'thatch' | 'tin' | 'slate';
interface Shell {
  h: number;
  rise: number;
  roof: RoofKind;
  color: number;
  wall: number;
  /** The wall of the street side and, on open sides, from the ground up to `skirt`. */
  front?: number;
  skirt?: [number, number];
  /** The ridge runs from the street to the back. */
  gableOn?: boolean;
  over?: number;
  posts?: number;
  z0?: number;
}
/** The body of a house: walls, roof, and what its open sides show. */
function shell(ink: Ink, f: Fr, r: Rng, q: House, s: Shell): void {
  const { L } = ink;
  const [hw, d, z1] = [q.w / 2, q.d, s.z0 ?? 0];
  L.box(s.wall, f, -hw, hw, 0, s.h, -d, z1, false);
  if (s.front !== undefined) L.face(s.front, f, 0, z1 + 0.01, -hw, hw, 0, s.h);
  const lines = s.roof === 'tile' ? 1.05 : s.roof === 'tin' ? 1.5 : undefined;
  const o = { over: s.over ?? 0.75, ...(lines ? { lines } : {}), ...(s.roof === 'thatch' ? { cap: tint(P.kayaThatchOld, 0.05) } : {}) };
  if (s.gableOn) L.gable(s.color, s.wall, across(f, d - z1), -(d + z1) / 2, (d + z1) / 2, -hw, hw, s.h, s.rise, { ...o, over: 0.35, side: 0.55 });
  else L.gable(s.color, s.wall, f, -hw, hw, -d, z1, s.h, s.rise, { ...o, side: q.left || q.right ? 0.22 : 0.04 });
  if (s.roof === 'board' && !s.gableOn) {
    // laths across the boards, and the stones that hold them down
    const m = (d + z1) / 2;
    for (const t of [0.3, 0.72]) for (const g of [0, 1]) {
      const z = g ? -d + m * t : z1 - m * t;
      L.flat(tint(s.color, -0.08), f, -hw - 0.1, hw + 0.1, z - 0.08, z + 0.08, s.h + s.rise * t + 0.07);
      for (let x = -hw + 0.7 + t; x < hw; x += 1.9) L.box(P.ishigaki, f, x - 0.14, x + 0.14, s.h + s.rise * t, s.h + s.rise * t + 0.24, z - 0.13, z + 0.13);
    }
  }
  const post = s.posts ?? WOOD;
  for (const side of [1, 3]) {
    // (houses of our time stand free of each other)
    if (!(post === 0 || (side === 1 ? q.right : q.left))) continue;
    const [a, c] = side === 1 ? [-z1, d] : [-d, z1];
    if (s.skirt) L.face(s.skirt[0], f, side, hw + 0.02, a, c, 0, s.skirt[1]);
    else if (post !== 0) L.face(mix(P.sugiBoard, WOOD, 0.35), f, side, hw + 0.02, a, c, 0, 0.95);
    if (post !== 0) {
      // the posts and the beam of the gable wall
      const n = Math.max(2, Math.round((c - a) / 2));
      for (let i = 0; i <= n; i++) L.face(post, f, side, hw + 0.03, Math.max(a, a + ((c - a) * i) / n - 0.08), Math.min(c, a + ((c - a) * i) / n + 0.08), 0, s.h);
      for (const y of [s.h - 0.1, s.h * 0.55]) L.face(post, f, side, hw + 0.035, a, c, y - 0.08, y + 0.08);
    }
    // one window near the street, and more towards the back
    if (q.d > 7) {
      const e = side === 1 ? a + between(r, 1, 1.5) : c - between(r, 2.5, 3);
      if (post !== 0) bars(L, f, side, hw + 0.04, e, e + 1.5, 1.15, 2.1, post, 0.2);
      else panes(ink, f, side, hw, e, e + 1.5, 1, 2.1, P.aluminium, 2);
    }
    const u = side === 1 ? a + (c - a) * between(r, 0.35, 0.5) : a + (c - a) * between(r, 0.15, 0.3);
    if (s.h > 3.6) panes(ink, f, side, hw + 0.03, u, u + 1.5, s.h - 1.75, s.h - 0.75, post || P.aluminium, 2);
    if (post !== 0) bars(L, f, side, hw + 0.04, u + 1.6, u + 2.9, 0.9, 1.95, post, 0.22);
    else panes(ink, f, side, hw, u + 1.4, u + 2.8, 0.9, 2, P.aluminium, 2);
  }
}

// ------------------------------------------------------------------ parts of a front

const door = (L: Layers, f: Fr, z: number, x0: number, x1: number, color = DARK, h = 2.1) => L.face(color, f, 0, z + 0.03, x0, x1, 0, h);
/** Cloth hung in a doorway, in strips. */
function noren(L: Layers, f: Fr, r: Rng, z: number, x0: number, x1: number, y1: number, drop: number, color = pick(r, NOREN)): void {
  const n = Math.max(2, Math.round((x1 - x0) / 0.55));
  for (let i = 0; i < n; i++) L.face(i % 2 ? tint(color, 0.025) : color, f, 0, z, x0 + ((x1 - x0) * i) / n + 0.02, x0 + ((x1 - x0) * (i + 1)) / n - 0.02, y1 - drop, y1);
  if (x1 - x0 > 1.4) L.face(color === 0xe3dccb ? P.norenIndigo : P.cream, f, 0, z + 0.012, (x0 + x1) / 2 - 0.16, (x0 + x1) / 2 + 0.16, y1 - drop * 0.75, y1 - drop * 0.3);
}
export const GOODS = [0xc8622f, 0x6f8f45, 0xd1b258, 0xe3dccb, 0x8a5b3c, 0x54708a, 0xa9443a];
/** A bench let down before the house, with baskets and trays of what is for sale. */
function bench(L: Layers, f: Fr, r: Rng, z: number, x0: number, x1: number): void {
  L.box(WOOD, f, x0, x1, 0.34, 0.45, z, z + 0.72);
  for (const x of [x0 + 0.1, x1 - 0.2]) L.box(WOOD, f, x, x + 0.1, 0, 0.34, z + 0.55, z + 0.65, false);
  for (let x = x0 + 0.15; x + 0.5 < x1; x += 0.62) if (r() < 0.8) {
    L.box(P.thatch, f, x, x + 0.48, 0.45, 0.58, z + 0.12, z + 0.6, false);
    L.flat(pick(r, GOODS), f, x + 0.03, x + 0.45, z + 0.15, z + 0.57, 0.57);
  }
}
/** A wooden tub or a barrel: five sides and a lid of water. */
export function tub(L: Layers, f: Fr, x: number, z: number, h: number, w: number, color = mix(P.sugiBoard, P.hinoki, 0.35), top: number = P.paddyWater): void {
  L.stem(color, f(x, 0, z), f(x, h, z), w * 0.9, w, 6);
  const T = L.of(top);
  const c = (k: number): Vec3 => {
    const o = f(x, h - 0.05, z);
    return [o[0] + Math.sin((k / 6) * 6.283) * w, o[1], o[2] + Math.cos((k / 6) * 6.283) * w];
  };
  for (let k = 1; k < 5; k++) T.tri(c(0), c(k), c(k + 1));
}
/** A paper lantern on a bracket. */
const lantern = ({ L, lit }: Ink, f: Fr, x: number, y: number, z: number, color = P.shojiPaper) => {
  L.face(WOOD, f, 1, x + 0.02, -z, -z + 0.6, y + 0.52, y + 0.58);
  lit.stem(color, f(x, y, z), f(x, y + 0.5, z), 0.17, 0.17, 5);
};
/** A board hung out from the wall, at right angles to the street. */
const board = (L: Layers, f: Fr, x: number, y: number, h: number, color: number) => {
  L.box(color, f, x - 0.06, x + 0.06, y, y + h, 0.25, 0.85);
  L.box(WOOD, f, x - 0.1, x + 0.1, y + h, y + h + 0.1, 0, 0.95);
};
/** A pent roof over the ground floor. */
const pent = (L: Layers, f: Fr, q: House, y: number, color: number, out = 1.0) => L.pent(color, f, -q.w / 2, q.w / 2, 0, y + 0.42, y, out);

// ------------------------------------------------------------------ the merchants' houses

/** What is on the ground floor of a shop or a craftsman's house until the glass comes: eight of them. `h` is the height of its opening. */
function shopfront(ink: Ink, f: Fr, r: Rng, q: House, h: number, wood: number): void {
  const { L } = ink;
  const [a, c] = [-q.w / 2, q.w / 2];
  const flip = q.v % 2 ? 1 : -1;
  // (the door on one side, the shop on the other)
  const at = (u0: number, u1: number): [number, number] => (flip > 0 ? [u0, u1] : [-u1, -u0]);
  const D = at(c - 1.9, c - 0.35);
  const R = at(a + 0.3, c - 2.1);
  const way = (cloth = true) => {
    door(L, f, 0, ...D, DARK, h);
    if (cloth) noren(L, f, r, 0.3, ...D, h, 0.75);
  };
  switch (q.v % 8) {
    case 0: // a close lattice, a bench folded against it
      way();
      bars(L, f, 0, 0.03, ...R, 0.3, h, wood, 0.27);
      break;
    case 1: // open to the street over a raised floor, goods on the bench before it
      door(L, f, 0, ...R, DARK, h);
      L.box(WOOD, f, R[0], R[1], 0, 0.45, 0, 0.3);
      L.face(P.tatami, f, 0, 0.05, R[0] + 0.1, R[1] - 0.1, 0.46, 0.8);
      bench(L, f, r, 0.45, R[0] + 0.1, R[1] - 0.1);
      way();
      break;
    case 2: // upper and lower shutters: the upper ones swung up and propped
      way(false);
      L.face(DARK, f, 0, 0.03, ...R, 0.9, h);
      L.face(WOOD, f, 0, 0.06, ...R, 0.1, 0.9);
      for (let x = R[0]; x < R[1] - 0.6; x += (R[1] - R[0]) / 2) {
        const [u0, u1] = [x + 0.06, x + (R[1] - R[0]) / 2 - 0.06];
        L.of(WOOD).quad(f(u0, h - 0.35, 0.95), f(u1, h - 0.35, 0.95), f(u1, h + 0.05, 0.06), f(u0, h + 0.05, 0.06));
        L.of(DARK).quad(f(u1, h - 0.36, 0.95), f(u0, h - 0.36, 0.95), f(u0, h + 0.04, 0.06), f(u1, h + 0.04, 0.06));
      }
      tub(L, f, D[0] + 0.3, 0.5, 0.55, 0.33);
      break;
    case 3: // cloth across the whole width
      door(L, f, 0, a + 0.3, c - 0.3, DARK, h);
      noren(L, f, r, 0.35, a + 0.3, c - 0.3, h, 0.9);
      bench(L, f, r, 0.3, ...R);
      board(L, f, (flip * q.w) / 2 - flip * 0.35, h - 0.1, 1.3, pick(r, [P.hinoki, WOOD, P.cream]));
      break;
    case 4: // a craftsman's: clay wall, a barred window, boards below, stuff stacked outside
      way(false);
      L.face(tint(P.sugiBoard, -0.04), f, 0, 0.03, ...R, 0, 0.95);
      bars(L, f, 0, 0.04, R[0] + 0.5, R[1] - 0.5, 1.05, h - 0.1, wood, 0.2);
      for (let i = 0; i < 4; i++) L.box(pick(r, [P.pine, P.hinoki, P.bamboo]), f, R[0] + 0.2, R[1] - 0.6 - i * 0.2, i * 0.14, i * 0.14 + 0.13, 0.15, 0.65 - i * 0.06);
      break;
    case 5: // a brewer's or dealer's: barrels, a ball of cedar twigs, a low fence before the lattice
      way();
      bars(L, f, 0, 0.03, ...R, 0.3, h, wood, 0.36);
      for (let i = 0; i < 3; i++) tub(L, f, R[0] + 0.55 + i * 0.85, 0.55, 0.8, 0.38, mix(P.hinoki, P.thatch, 0.4), P.thatch);
      tree(L, r, 'bush', ...f(D[0] - 0.2, h - 0.35, 0.75), 0.75, mix(P.leafDark, P.oak, 0.45));
      break;
    case 6: // shut by boards slid one behind the other, one of them away
      way();
      for (let i = 0, n = Math.max(2, Math.round((R[1] - R[0]) / 0.9)); i < n; i++) L.face(i % 3 === 1 ? DARK : tint(WOOD, (i % 2) * 0.03), f, 0, 0.03 + (i % 2) * 0.03, R[0] + ((R[1] - R[0]) * i) / n, R[0] + ((R[1] - R[0]) * (i + 1)) / n - 0.04, 0.1, h);
      lantern(ink, f, D[flip > 0 ? 0 : 1], h - 0.55, 0.7);
      break;
    default: // paper windows behind a few thick bars, jars and baskets
      way();
      ink.lit.face(P.shojiPaper, f, 0, 0.03, ...R, 0.55, h - 0.15);
      for (let x = R[0]; x <= R[1]; x += 0.7) L.face(wood, f, 0, 0.06, x - 0.05, x + 0.05, 0.4, h);
      L.face(WOOD, f, 0, 0.05, ...R, 0, 0.5);
      for (let i = 0; i < 3; i++) tub(L, f, R[0] + 0.4 + i * 0.6, 0.45, 0.42 + (i % 2) * 0.2, 0.24, pick(r, [0x6b4a36, 0x7a6450, P.ishigaki]), P.oakDark);
  }
}

type Draw = (ink: Ink, f: Fr, r: Rng, q: House, year: number) => void;

/** The plank-roofed houses of the first century: low, boards and clay, stones on the roof. */
const boarded: Draw = (ink, f, r, q) => {
  const h = between(r, 2.75, 3.3);
  const turned = q.v === 7 && q.left && q.right;
  shell(ink, f, r, q, { h, rise: q.d * 0.17, roof: 'board', color: tint(mix(PLANK, pick(r, [P.sugiBoard, P.ishigaki, P.thatchOld]), 0.35), between(r, -0.03, 0.03)), wall: pick(r, CLAY), ...(turned ? { gableOn: true } : {}) });
  shopfront(ink, f, r, q, 2.15, WOOD);
  ink.L.face(WOOD, f, 0, 0.05, -q.w / 2, q.w / 2, 2.2, 2.4);
};
/** Tiles on the roof, a low upper floor behind plaster with barred slots, lattices painted with iron oxide; some with one floor only. */
const plastered: Draw = (ink, f, r, q) => {
  const { L } = ink;
  const low = q.v % 5 === 3;
  const color = pick(r, TILES);
  const wall = pick(r, CLAY);
  const wood = pick(r, [P.bengara, P.bengara, WOOD, mix(P.bengara, WOOD, 0.5)]);
  const face = pick(r, [P.shikkuiAged, P.shikkui, mix(P.shikkuiAged, P.jurakuWall, 0.5), P.kuroShikkui, P.jurakuWall]);
  const h = low ? 3.1 : between(r, 4, 4.7);
  shell(ink, f, r, q, { h, rise: q.d * 0.23, roof: 'tile', color, wall, posts: wood, ...(low ? {} : { front: face }) });
  if (!low) {
    pent(L, f, q, 2.5, tint(color, 0.02));
    const [y0, y1] = [3.15, h - 0.3];
    if (q.v % 3 === 0) for (const x of [-q.w / 4, q.w / 4]) for (let k = -2; k <= 2; k++) L.face(DARK, f, 0, 0.04, x + k * 0.3 - 0.07, x + k * 0.3 + 0.07, y0, y1);
    else if (q.v % 3 === 1) bars(L, f, 0, 0.03, -q.w / 2 + 0.5, q.w / 2 - 0.5, y0, y1, wood, 0.34);
    else for (const s of [-1, 1]) bars(L, f, 0, 0.03, s * q.w * 0.26 - 0.7, s * q.w * 0.26 + 0.7, y0, y1, wood, 0.22);
    // short fire walls standing out at the ends of the upper floor
    if (q.v % 4 === 1) for (const s of [-1, 1]) L.box(face, f, s * (q.w / 2 - 0.1) - 0.1, s * (q.w / 2 - 0.1) + 0.1, 2.9, h, 0, 0.6);
  }
  shopfront(ink, f, r, q, 2.3, wood);
};
/** The full upper floor of 1890 to 1925: glass sashes, handrails; then the first fronts in the western manner. */
const meiji: Draw = (ink, f, r, q) => {
  const { L } = ink;
  const color = pick(r, TILES);
  const h = between(r, 5.3, 5.9);
  const wood = pick(r, [WOOD, WOOD, P.bengara, P.oak]);
  const clad = pick(r, [P.yakisugi, WOOD, P.shikkuiAged, P.jurakuWall, mix(P.totanRust, P.steel, 0.5)]);
  shell(ink, f, r, q, { h, rise: q.d * 0.23, roof: 'tile', color, wall: pick(r, [P.jurakuWall, P.shikkuiAged, P.tsuchikabe]), front: clad, posts: wood, skirt: [P.yakisugi, 2.4] });
  pent(L, f, q, 2.75, tint(color, 0.02));
  const [a, c] = [-q.w / 2 + 0.4, q.w / 2 - 0.4];
  if (q.v % 3 === 0) {
    panes(ink, f, 0, 0.02, a, c, 3.7, 5, wood, 5);
    L.face(wood, f, 0, 0.35, a, c, 3.75, 3.83);
    for (let x = a; x <= c; x += 0.5) L.face(wood, f, 0, 0.33, x - 0.03, x + 0.03, 3.3, 3.8);
  } else if (q.v % 3 === 1) bars(L, f, 0, 0.03, a, c, 3.5, 5, wood, 0.3);
  else for (const s of [-1, 1]) panes(ink, f, 0, 0.02, s * q.w * 0.25 - 0.75, s * q.w * 0.25 + 0.75, 3.7, 5, wood, 2);
  if (q.v % 4 === 2) {
    // glass doors, with goods behind them, and a board over the pent roof
    panes(ink, f, 0, 0, a, c, 0.35, 2.45, wood, 5);
    L.box(pick(r, [P.hinoki, P.cream, P.yakisugi]), f, a + 0.6, c - 0.6, 3.2, 3.85, 0.25, 0.35);
    bench(L, f, r, 0.3, a + 0.2, 0);
  } else shopfront(ink, f, r, q, 2.45, wood);
};
/** 1925 to 1942: a flat front carried up before the old roof, in copper, mortar, tiles or boards. */
const signboard: Draw = (ink, f, r, q) => {
  const { L } = ink;
  const front = [P.copperGreen, P.mortarGrey, P.cream, mix(P.brickRed, P.brickOrange, 0.4), P.giyofuBlue, mix(P.copperGreen, P.steel, 0.5)][q.v % 6];
  const h = 5.6;
  const [hw, top] = [q.w / 2, between(r, 7, 8)];
  shell(ink, f, r, q, { h, rise: q.d * 0.2, roof: 'tile', color: pick(r, TILES), wall: P.mortarGrey, posts: 0, z0: -0.5, over: 0.1, skirt: [mix(P.totanRust, P.steel, 0.4), 2.6] });
  L.box(front, f, -hw, hw, 2.9, top, -0.5, 0);
  L.box(tint(front, -0.08), f, -hw - 0.08, hw + 0.08, top - 0.25, top + 0.08, -0.55, 0.16);
  if (q.v % 3 === 0) L.box(tint(front, 0.03), f, -hw * 0.4, hw * 0.4, top, top + 0.7, -0.45, 0.05);
  const n = q.w > 6.4 ? 3 : 2;
  for (let i = 0; i < n; i++) {
    const x = -hw + (q.w * (i + 0.5)) / n;
    panes(ink, f, 0, 0, x - 0.55, x + 0.55, 4, 5.7, q.v % 2 ? P.white : WOOD, 2);
  }
  L.box(pick(r, [P.sugiBoard, P.norenIndigo, P.cream, 0x7d3330]), f, -hw + 0.4, hw - 0.4, 2.95, 3.6, 0, 0.14);
  panes(ink, f, 0, -0.45, -hw + 0.3, hw - 0.3, 0.35, 2.5, WOOD, 4);
  if (q.v % 2) L.pent(pick(r, [P.totanRed, P.totanBlue, P.cream, 0x5c6b42]), f, -hw + 0.1, hw - 0.1, 0, 2.9, 2.45, 1.2);
  else bench(L, f, r, 0.2, -hw + 0.5, hw * 0.2);
};
/** 1950 to 1985: mortar and tin, roller shutters, aluminium sashes, a flat-roofed shop of concrete. */
const mortar: Draw = (ink, f, r, q) => {
  const { L } = ink;
  const wall = pick(r, [P.mortarGrey, P.sidingBeige, P.danchiCream, tint(P.mortarGrey, -0.06), P.cream]);
  const [hw, sash] = [q.w / 2, P.aluminium];
  const flat = q.v % 6 === 5;
  const h = flat ? between(r, 7, 9.5) : between(r, 5.3, 6);
  if (flat) {
    L.box(wall, f, -hw, hw, 0, h, -q.d, 0);
    L.box(tint(wall, -0.08), f, -hw + 1, hw - 1, h, h + 1.6, -q.d + 1, -q.d + 3.4);
    L.box(P.sidingGrey, f, -hw + 1.4, -hw + 2.8, h, h + 1.5, -3, -1.6);
    for (const s of [1, 3]) if (s === 1 ? q.right : q.left) for (let y = 3.8; y < h - 1; y += 2.9) panes(ink, f, s, hw, s === 1 ? 2 : -3.4, s === 1 ? 3.4 : -2, y, y + 1.1, sash);
  } else shell(ink, f, r, q, { h, rise: q.d * 0.19, roof: q.v % 3 ? 'tile' : 'tin', color: q.v % 3 ? pick(r, [...TILES, P.kawaraBlue, P.kawaraBrown]) : pick(r, TIN), wall, posts: 0, over: 0.5, ...(q.v % 2 ? { skirt: [mix(pick(r, TIN), P.mortarGrey, 0.55), h] as [number, number] } : {}) });
  for (let y = 3.7; y < h - 1.1; y += 2.9) for (const x of [-hw / 2, hw / 2]) panes(ink, f, 0, 0, x - hw * 0.36, x + hw * 0.36, y, y + 1.2, sash);
  const [a, c] = [-hw + 0.3, hw - 0.3];
  switch (q.v % 4) {
    case 0: // a shop with its shutter down
      L.face(r() < 0.5 ? P.aluminium : P.sidingGrey, f, 0, 0.03, a, c - 1.6, 0, 2.5);
      panes(ink, f, 0, 0, c - 1.4, c - 0.1, 0.1, 2.3, sash, 1);
      L.box(pick(r, [P.totanBlue, P.vendingRed, P.cladYellow, P.cladGreen]), f, a, c, 2.7, 3.3, 0, 0.3);
      break;
    case 1: // a house: a sliding door, a window behind a rail, a drainpipe, washing
      L.face(pick(r, [P.oak, sash]), f, 0, 0.03, c - 1.7, c - 0.2, 0, 2.1);
      panes(ink, f, 0, 0, a + 0.3, c - 2.2, 0.8, 2.1, sash);
      L.box(sash, f, a, c - 1.9, 3.3, 4.2, 0.5, 0.55);
      for (let i = 0; i < 4; i++) L.face(pick(r, CLOTHS), f, 0, 0.45, a + 0.2 + i * 0.7, a + 0.75 + i * 0.7, 3.9 - between(r, 0, 0.3), 4.8);
      break;
    case 2: // glass doors and a striped awning
      panes(ink, f, 0, 0, a, c, 0.2, 2.4, sash, 4);
      L.pent(pick(r, [P.totanRed, P.totanBlue, P.cladGreen, P.doorYellow]), f, a, c, 0, 2.95, 2.45, 1.1);
      L.box(P.white, f, a + 0.5, c - 0.5, 3, 3.5, 0, 0.16);
      break;
    default: // a workshop with a wide door, tin from the ground up
      L.face(P.totanRust, f, 0, 0.02, -hw, hw, 0, 3);
      L.face(DARK, f, 0, 0.04, a + 0.2, c - 1.8, 0, 2.8);
      L.face(sash, f, 0, 0.05, c - 1.5, c - 0.5, 0, 2);
      for (let i = 0; i < 3; i++) L.box(pick(r, [P.pine, P.steel, P.hinoki]), f, a + 0.5 + i * 0.8, a + 1.1 + i * 0.8, 0, 0.5 + (i % 2) * 0.5, -0.1, 0.5);
  }
};
/** 1980 on: houses of boards made in factories, on the street or behind a place for the car; three floors on the narrow lots. */
const siding: Draw = (ink, f, r, q, year) => {
  const { L } = ink;
  const wall = pick(r, [P.sidingBeige, P.sidingGrey, P.white, P.cream, mix(P.sidingBeige, P.kawaraBrown, 0.25), P.cladGrey]);
  const second = pick(r, [tint(wall, -0.12), P.yakisugi, mix(P.brickOrange, P.sidingBeige, 0.55), mix(P.kawaraBrown, P.sidingGrey, 0.5), tint(wall, 0.02)]);
  const hw = q.w / 2;
  const three = q.w < 6.2 && q.v % 3 === 0;
  const back = three ? 0 : q.v % 3 === 1 ? 4.4 : 1.2;
  const g: Fr = (x, y, z) => f(x, y, z - back);
  const p: House = { ...q, d: Math.min(q.d - back, 8.4) };
  const h = three ? 8.2 : 5.6;
  const color = pick(r, year < 2000 ? [P.ibushiTileOld, P.kawaraBlue, P.kawaraBrown, P.ibushiTile, P.ibushiTileOld] : [P.yakisugi, P.cladGrey, P.ibushiTileOld, P.kawaraBrown]);
  shell(ink, g, r, p, { h, rise: p.d * 0.17, roof: year < 1998 ? 'tile' : 'slate', color, wall, posts: 0, over: 0.45, gableOn: q.v % 4 === 2, skirt: [second, 2.7] });
  L.face(second, g, 0, 0.02, -hw, hw, 0, three ? 2.8 : 2.7);
  for (let y = 3.5; y < h - 1.2; y += 2.7) {
    panes(ink, g, 0, 0.02, -hw + 0.6, -0.1, y, y + 1.4, P.white);
    panes(ink, g, 0, 0.02, 0.7, hw - 0.6, y + 0.3, y + 1.3, P.white);
  }
  if (q.v % 2) {
    // a balcony with washing
    L.box(second, g, -hw + 0.3, 0.2, 2.8, 3.8, 0.02, 1.1, false);
    for (let i = 0; i < 3; i++) L.face(pick(r, CLOTHS), g, 0, 0.9, -hw + 0.5 + i * 0.8, -hw + 1.1 + i * 0.8, 3.7, 4.7);
  }
  if (three) {
    L.face(GLASS, g, 0, 0.04, -hw + 0.3, hw - 1.6, 0, 2.3);
    car(L, (x, y, z) => g(-hw * 0.3 + z, y, -1.4 + x), pick(r, PAINT));
  } else {
    panes(ink, g, 0, 0.02, -hw + 0.6, -0.1, 0.2, 2.2, P.white);
    if (back > 3) {
      L.flat(P.concrete, f, -hw + 0.1, hw - 0.1, -back, 0.3, 0.05);
      if (r() < 0.75) car(L, (x, y, z) => f(hw * 0.35 + z, y, -2.1 + x), pick(r, PAINT));
      else tree(L, r, 'bush', ...f(-hw + 0.9, 0, -1), 1.6, P.leafDark);
    } else L.box(P.sidingGrey, f, -hw + 0.1, hw - 2.2, 0, 1, -0.3, -0.15);
  }
  L.face(pick(r, [P.yakisugi, P.oak, P.steel]), g, 0, 0.05, hw - 1.6, hw - 0.6, 0, 2.1);
  // panels for hot water or current on the slope to the street
  if (year > 1985 && q.v % 4 !== 2 && r() < 0.3) {
    const k = (p.d * 0.17) / (p.d / 2);
    const y = (z: number) => h + (-z) * k + 0.12;
    L.of(P.solarGlass).quad(g(-1.6, y(-0.6), -0.6), g(1.6, y(-0.6), -0.6), g(1.6, y(-2.6), -2.6), g(-1.6, y(-2.6), -2.6));
  }
};

/**
 * The joint row of shops of 1961: five owners under one flat roof of concrete, three floors high, built so that a fire
 * would stop at it. Such rows were paid for in part by the state under the fireproof building laws of 1952 and 1961.
 */
const firebreak: Draw = (ink, f, r, q) => {
  const { L } = ink;
  const [hw, h, n] = [q.w / 2, 9.9, Math.round(q.w / 4.7)];
  L.box(P.danchiCream, f, -hw, hw, 0, h, -q.d, 0, false);
  L.flat(P.concrete, f, -hw, hw, -q.d, 0, h);
  for (const [z0, z1] of [[-0.2, 0.05], [-q.d, -q.d + 0.2]]) L.box(P.mortarGrey, f, -hw, hw, h, h + 0.7, z0, z1);
  L.box(P.concreteWhite, f, -hw, hw, 3.15, 3.35, 0, 1.7);
  const fronts = [P.totanBlue, P.cream, 0x7d3330, P.cladGreen, P.mortarGrey, P.cladYellow];
  for (let i = 0; i < n; i++) {
    const [a, c] = [-hw + (q.w * i) / n, -hw + (q.w * (i + 1)) / n];
    L.box(P.mortarGrey, f, c - 0.12, c + 0.12, 0, h + 0.7, -0.1, 0.25);
    for (const y of [4.2, 7.3]) panes(ink, f, 0, 0, a + 0.6, c - 0.6, y, y + 1.6, P.aluminium, 5);
    for (const y of [1, 4.1, 7.2]) panes(ink, f, 2, q.d, -c + 1, -a - 1.6, y, y + 1.3, P.aluminium, 2);
    if (i % 3 === 1) L.face(P.aluminium, f, 0, 0.04, a + 0.3, c - 0.3, 0, 2.7);
    else panes(ink, f, 0, 0, a + 0.3, c - 0.3, 0.15, 2.7, P.aluminium, 4);
    L.box(fronts[(i * 5) % 6], f, a + 0.4, c - 0.4, 3.4, 3.95, 0.02, 0.35);
    if (i % 2) L.box(fronts[(i + 2) % 6], f, c - 0.7, c - 0.5, 4.3, 7.6, 0.25, 1.1);
    L.box(tint(P.danchiCream, -0.06), f, a + 1, a + 3.4, h, h + 2.2, -q.d + 1, -q.d + 4);
    if (r() < 0.6) L.stem(P.sidingGrey, f(c - 2, h, -3), f(c - 2, h + 1.7, -3), 0.8, 0.8, 6);
  }
  for (const s of [1, 3]) if (s === 1 ? q.right : q.left) for (const y of [4.2, 7.3]) panes(ink, f, s, hw, s === 1 ? 3 : -4.4, s === 1 ? 4.4 : -3, y, y + 1.2, P.aluminium, 2);
};

// ------------------------------------------------------------------ the foot soldiers' houses

/*
 * The model is the quarter of the Zenri companies by the Seri at Hikone: lots of about 9 by 18 m (4.5 to 5 ken by 10),
 * each with a fence or a wall to the lane, a small gate and a little house behind it, one lot like the next.
 */
const fences: ((L: Layers, f: Fr, r: Rng, x0: number, x1: number) => void)[] = [
  // upright boards on a sill, with a rail
  (L, f, _r, x0, x1) => {
    L.box(tint(P.sugiBoard, -0.05), f, x0, x1, 0, 1.75, -0.1, 0);
    L.box(WOOD, f, x0, x1, 1.72, 1.85, -0.2, 0.1);
    for (let x = x0 + 0.5; x < x1; x += 1.2) L.face(WOOD, f, 0, 0.02, x - 0.04, x + 0.04, 0, 1.75);
  },
  // clay under tiles
  (L, f, _r, x0, x1) => {
    L.box(P.tsuchikabe, f, x0, x1, 0, 1.6, -0.3, 0, false);
    L.face(P.ishigaki, f, 0, 0.02, x0, x1, 0, 0.3);
    L.gable(P.ibushiTileOld, P.tsuchikabe, f, x0, x1, -0.3, 0, 1.62, 0.22, { over: 0.18, side: 0 });
  },
  // a clipped hedge
  (L, f, _r, x0, x1) => L.box(mix(P.leafDark, P.leaf, 0.35), f, x0, x1, 0, 1.45, -0.7, -0.05),
  // split bamboo
  (L, f, _r, x0, x1) => {
    L.face(mix(P.bamboo, P.thatch, 0.5), f, 0, -0.02, x0, x1, 0, 1.5);
    L.face(mix(P.bamboo, P.thatch, 0.4), f, 2, 0.06, -x1, -x0, 0, 1.5);
    for (const y of [0.4, 1, 1.45]) L.face(P.bamboo, f, 0, 0, x0, x1, y - 0.04, y + 0.04);
  },
  // white plaster over a foot of boards
  (L, f, _r, x0, x1) => {
    L.box(P.shikkuiAged, f, x0, x1, 0, 1.7, -0.25, 0, false);
    L.face(P.yakisugi, f, 0, 0.02, x0, x1, 0, 0.8);
    L.gable(P.ibushiTileOld, P.shikkuiAged, f, x0, x1, -0.25, 0, 1.7, 0.22, { over: 0.2, side: 0 });
  },
];
/** A gate of two posts under a little roof. */
function gate(L: Layers, f: Fr, x: number, roof: number): void {
  for (const s of [-1, 1]) L.box(WOOD, f, x + s * 0.8 - 0.08, x + s * 0.8 + 0.08, 0, 2.2, -0.2, 0, false);
  L.face(DARK, f, 0, -0.1, x - 0.72, x + 0.72, 0, 1.95);
  L.face(WOOD, f, 0, -0.08, x - 0.7, x - 0.04, 0.05, 1.9);
  L.gable(roof, WOOD, f, x - 1, x + 1, -0.35, 0.15, 2.2, 0.32, { over: 0.3, side: 0.12 });
}
/** A foot soldier's house behind its fence; a third of them stand on the lane itself with a barred window. */
const soldier = (age: 'thatch' | 'tile' | 'late'): Draw => (ink, f, r, q) => {
  const { L } = ink;
  const onLane = q.v % 6 === 4 || q.v % 6 === 5;
  const roofC = age === 'thatch' ? pick(r, [P.kayaThatchOld, mix(P.kayaThatchOld, P.thatchOld, 0.4), tint(PLANK, 0), tint(P.kayaThatchOld, -0.04)]) : pick(r, TILES);
  const back = onLane ? 0 : between(r, 1.6, 2.6);
  const g: Fr = (x, y, z) => f(x, y, z - back);
  // (the house is narrower than its lot: a strip of yard on one side leads to the back)
  const gap = onLane ? 0.9 : 1.3;
  const p: House = { ...q, w: q.w - gap, d: Math.min(q.d - back, between(r, 6.4, 8)), left: true, right: true };
  const s = q.v % 2 ? 1 : -1;
  const m: Fr = (x, y, z) => g(x + (s * gap) / 2, y, z);
  const h = age === 'thatch' ? 2.7 : age === 'late' ? between(r, 3.4, 4.4) : between(r, 2.9, 3.6);
  const board0 = roofC === PLANK || (age === 'thatch' && roofC === tint(PLANK, 0));
  shell(ink, m, r, p, { h, rise: age === 'thatch' && !board0 ? p.d * 0.42 : p.d * 0.24, roof: age === 'thatch' ? (board0 ? 'board' : 'thatch') : 'tile', color: roofC, wall: pick(r, [P.tsuchikabe, P.jurakuWall, P.shikkuiAged]), skirt: [tint(P.sugiBoard, -0.06), 1.1], gableOn: q.v % 6 === 4 });
  const hw = p.w / 2;
  door(L, m, 0, hw - 1.9, hw - 0.5, DARK, 2);
  if (onLane) {
    // a bay with bars, set out on brackets, from which the lane could be watched
    L.box(WOOD, m, -hw + 0.8, hw - 2.6, 0.9, 2.05, 0, 0.35);
    bars(L, m, 0, 0.36, -hw + 0.9, hw - 2.7, 1.05, 1.9, tint(WOOD, 0.05), 0.18);
    L.face(tint(P.sugiBoard, -0.06), m, 0, 0.02, -hw, hw - 2.1, 0, 0.85);
    L.pent(age === 'thatch' ? PLANK : roofC, m, -hw, hw, 0, 2.55, 2.2, 0.75);
    fences[q.v % 5](L, f, r, s > 0 ? -q.w / 2 : q.w / 2 - gap, s > 0 ? -q.w / 2 + gap : q.w / 2);
  } else {
    ink.lit.face(P.shojiPaper, m, 0, 0.03, -hw + 0.5, hw - 2.4, 0.5, 1.9);
    for (let i = 0; i < 4; i++) L.face(WOOD, m, 0, 0.05, -hw + 0.45 + (i * (p.w - 3)) / 3, -hw + 0.57 + (i * (p.w - 3)) / 3, 0.3, 2.1);
    L.flat(WOOD, m, -hw + 0.4, hw - 2.3, 0, 0.75, 0.42);
    const x = s * (q.w / 2 - 1.5);
    const fence = fences[(q.v + (age === 'thatch' ? 0 : 1)) % 5];
    const ends: [number, number][] = s > 0 ? [[-q.w / 2, x - 0.9], [x + 0.9, q.w / 2]] : [[-q.w / 2, x - 0.9], [x + 0.9, q.w / 2]];
    for (const [a, c] of ends) if (c - a > 0.3) fence(L, f, r, a, c);
    gate(L, f, x, age === 'thatch' ? PLANK : P.ibushiTileOld);
    if (r() < 0.6) tree(L, r, pick(r, ['pine', 'leaf', 'bush'] as const), ...f(-s * (q.w / 2 - 1.1), 0, -0.9 - back * 0.1), between(r, 2.2, 3.8));
  }
};

/** What the kinds of the front lots are called in fabric.ts. */
export const HOUSES: Partial<Record<string, Draw>> = { boarded, plastered, meiji, signboard, mortar, siding, firebreak, 'soldier-thatch': soldier('thatch'), 'soldier-tile': soldier('tile'), 'soldier-late': soldier('late') };

// ------------------------------------------------------------------ what stands behind the houses, and on ground that was cleared

export const PAINT = [P.white, P.white, P.steel, P.black, P.totanBlue, P.vendingRed, P.cream, P.sidingGrey];
/** A car along x: body, cabin and wheels, 42 triangles. */
export function car(L: Layers, f: Fr, color: number): void {
  L.box(color, f, -2, 2, 0.35, 0.9, -0.84, 0.84);
  L.box(GLASS, f, -1.3, 0.9, 0.9, 1.3, -0.74, 0.74);
  L.flat(color, f, -1.1, 0.7, -0.7, 0.7, 1.32);
  L.box(P.black, f, -1.6, -0.95, 0, 0.5, -0.86, 0.86, false);
  L.box(P.black, f, 0.95, 1.6, 0, 0.5, -0.86, 0.86, false);
}
const EARTH = mix(P.earth, P.gravel, 0.45);

/** Each is drawn about the middle of its own rectangle, its front on +z. */
type Yard = (ink: Ink, f: Fr, r: Rng, w: number, d: number, year: number) => void;
/** A storehouse of thick white plaster over boards or dark tiles, one shuttered window in the gable. */
const kura: Yard = ({ L }, f, r, w, d) => {
  const [hw, hd, h] = [w / 2, d / 2, between(r, 4.3, 5.4)];
  const body = pick(r, [P.shikkui, P.shikkuiAged, P.shikkuiAged, P.jurakuWall]);
  L.box(body, f, -hw, hw, 0, h, -hd, hd, false);
  L.box(pick(r, [P.yakisugi, P.namako, P.yakisugi]), f, -hw - 0.05, hw + 0.05, 0, h * 0.42, -hd - 0.05, hd + 0.05, false);
  L.gable(pick(r, TILES), body, f, -hw, hw, -hd, hd, h, d * 0.27, { over: 0.35, side: 0.3, lines: 1.1 });
  L.face(P.yakisugi, f, 0, hd + 0.07, -0.7, 0.7, 0.1, 2.1);
  for (const s of [1, 3]) L.face(P.yakisugi, f, s, hw + 0.03, -0.4, 0.4, h - 1.2, h - 0.3);
};
/** A row of rooms under one roof, a door and a window to each, four and a half mats or six. */
const tenement = (age: 'board' | 'tile' | 'tin'): Yard => (ink, f, r, w, d) => {
  const { L } = ink;
  const [hw, hd, h] = [w / 2, d / 2, age === 'tin' ? 3 : 2.65];
  const color = age === 'board' ? tint(PLANK, between(r, -0.03, 0.02)) : age === 'tile' ? pick(r, TILES) : pick(r, TIN);
  const wall = age === 'tin' ? pick(r, [mix(P.totanRust, P.steel, 0.5), P.sugiBoard]) : P.tsuchikabe;
  L.box(wall, f, -hw, hw, 0, h, -hd, hd, false);
  L.gable(color, wall, f, -hw, hw, -hd, hd, h, d * (age === 'tile' ? 0.25 : 0.17), { over: 0.7, ...(age === 'board' ? {} : { lines: age === 'tile' ? 1.05 : 1.7 }) });
  const n = Math.max(2, Math.round(w / 2.8));
  for (let i = 0; i < n; i++) {
    const x = -hw + (w * i) / n;
    L.face(WOOD, f, 0, hd + 0.05, x + 0.02, x + 0.14, 0, h - 0.2);
    L.face(DARK, f, 0, hd + 0.03, x + 0.3, x + 1.2, 0, 1.95);
    ink.lit.face(P.shojiPaper, f, 0, hd + 0.03, x + 1.45, x + w / n - 0.2, 0.7, 1.8);
    L.face(WOOD, f, 0, hd + 0.05, x + 1.45, x + w / n - 0.2, 1.2, 1.28);
    if (r() < 0.4) tub(L, f, x + 1.7, hd + 0.5, 0.5, 0.3);
    if (r() < 0.35) L.box(pick(r, [P.hinoki, P.thatch, P.leaf]), f, x + 1.5, x + 2.3, 0, 0.35, hd + 0.2, hd + 0.5);
  }
};
const shed = (tin: boolean): Yard => ({ L }, f, r, w, d) => {
  const h = between(r, 2, 2.5);
  const wall = tin ? pick(r, [...TIN, P.sugiBoard]) : tint(P.sugiBoard, between(r, -0.05, 0.03));
  L.box(wall, f, -w / 2, w / 2, 0, h, -d / 2, d / 2, false);
  L.gable(tin ? pick(r, TIN) : pick(r, [PLANK, P.thatchOld, P.ibushiTileOld]), wall, f, -w / 2, w / 2, -d / 2, d / 2, h, d * 0.2, { over: 0.35, side: 0.2 });
  L.face(DARK, f, 0, d / 2 + 0.03, -w * 0.3, w * 0.15, 0, 1.8);
};
/** A craftsman's shop in the yard: open on one side, with what he works on before it. */
const workshop = (tin: boolean): Yard => (ink, f, r, w, d) => {
  const { L } = ink;
  const [hw, hd, h] = [w / 2, d / 2, 3.1];
  const wall = tin ? pick(r, TIN) : P.sugiBoard;
  L.box(wall, f, -hw, hw, 0, h, -hd, hd - 1.4, false);
  L.gable(tin ? pick(r, TIN) : pick(r, TILES), wall, f, -hw, hw, -hd, hd - 1.4, h, d * 0.2, { over: 0.6, lines: 1.5 });
  L.face(DARK, f, 0, hd - 1.36, -hw + 0.5, hw - 0.5, 0, 2.5);
  for (const x of [-hw / 3, hw / 3]) L.face(WOOD, f, 0, hd - 1.33, x - 0.08, x + 0.08, 0, 2.5);
  for (let i = 0; i < 4; i++) L.box(pick(r, [P.pine, P.hinoki, P.thatch, P.ishigaki]), f, -hw + 0.3 + (i * (w - 1)) / 4, -hw + 0.3 + ((i + 0.75) * (w - 1)) / 4, 0, between(r, 0.3, 0.9), hd - 1, hd - 0.1);
};
/** A bathhouse: a wide door with a dark blue cloth, a vent along the ridge, a stack of firewood; later a tall iron or concrete chimney. */
const bath = (chimney: boolean): Yard => (ink, f, r, w, d) => {
  const { L } = ink;
  const [hw, hd, h] = [w / 2, d / 2, 3.8];
  L.box(chimney ? P.shikkuiAged : P.sugiBoard, f, -hw, hw, 0, h, -hd, hd, false);
  L.gable(P.ibushiTileOld, P.shikkuiAged, f, -hw, hw, -hd, hd, h, d * 0.24, { over: 0.8, lines: 1.1 });
  L.gable(P.ibushiTileOld, WOOD, f, -hw * 0.4, hw * 0.4, -0.7, 0.7, h + d * 0.24 + 0.7, 0.4, { over: 0.3 });
  L.box(WOOD, f, -hw * 0.4, hw * 0.4, h + d * 0.2, h + d * 0.24 + 0.7, -0.6, 0.6, false);
  L.gable(P.ibushiTileOld, P.shikkui, across((x, y, z) => f(x, y, z + hd + 1.4), 2.8), -1.4, 1.4, -1.9, 1.9, 2.7, 0.9, { over: 0.3, side: 0.2 });
  for (const s of [-1, 1]) L.box(WOOD, f, s * 1.7 - 0.1, s * 1.7 + 0.1, 0, 2.7, hd + 1.1, hd + 1.3, false);
  L.face(DARK, f, 0, hd + 0.03, -1.5, 1.5, 0, 2.3);
  noren(L, f, r, hd + 0.2, -1.5, 1.5, 2.3, 0.8, P.norenIndigo);
  L.box(P.pine, f, -hw, -hw + 2, 0, 1.4, -hd - 0.8, -hd - 0.1);
  if (chimney) L.stem(P.concrete, f(hw - 1, 0, -hd + 1), f(hw - 1, 15, -hd + 1), 0.55, 0.4, 6);
};
/** A small shrine of a neighbourhood: a red gate, a fence, the god's house on a stone, a tree. */
const chapel: Yard = ({ L }, f, r, w, d) => {
  const [hw, hd] = [w / 2, d / 2];
  L.flat(mix(P.gravel, P.cream, 0.3), f, -hw, hw, -hd, hd, 0.05);
  L.box(P.ishigaki, f, -0.9, 0.9, 0, 0.6, -hd + 0.4, -hd + 2);
  L.box(P.hinokiAged, f, -0.55, 0.55, 0.6, 1.6, -hd + 0.6, -hd + 1.5, false);
  L.gable(P.hiwada, P.hinokiAged, f, -0.6, 0.6, -hd + 0.5, -hd + 1.6, 1.6, 0.55, { over: 0.35, side: 0.2 });
  for (const s of [-1, 1]) {
    L.box(P.shuNuri, f, s * 1 - 0.09, s * 1 + 0.09, 0, 2.5, hd - 0.7, hd - 0.52, false);
    L.box(tint(P.ishigaki, -0.03), f, s * (hw - 0.1) - 0.06, s * (hw - 0.1) + 0.06, 0, 0.9, -hd, hd - 0.5);
  }
  L.box(P.shuNuri, f, -1.4, 1.4, 2.4, 2.62, hd - 0.72, hd - 0.5);
  L.box(P.shuNuri, f, -1.1, 1.1, 1.9, 2.02, hd - 0.68, hd - 0.54);
  tree(L, r, 'big', ...f(hw - 1, 0, -hd + 1), between(r, 6, 8.5));
};
const well: Yard = ({ L }, f) => {
  L.box(P.ishigaki, f, -0.6, 0.6, 0, 0.7, -0.6, 0.6, false);
  L.flat(P.black, f, -0.6, 0.6, -0.6, 0.6, 0.6);
  L.flat(tint(P.ishigaki, 0.03), f, -1.1, 1.1, -1.1, 1.1, 0.06);
  for (const s of [-1, 1]) L.box(WOOD, f, s * 0.75 - 0.06, s * 0.75 + 0.06, 0, 2.2, -0.06, 0.06, false);
  L.gable(PLANK, WOOD, f, -0.9, 0.9, -0.7, 0.7, 2.2, 0.5, { over: 0.15, side: 0.1 });
  tub(L, f, 0.95, 0.85, 0.4, 0.26);
};
/** Beds of vegetables behind a fence, a fruit tree. */
const garden: Yard = ({ L }, f, r, w, d) => {
  const [hw, hd] = [w / 2, d / 2];
  L.flat(tint(P.soil, 0.04), f, -hw, hw, -hd, hd, 0.05);
  const n = Math.max(2, Math.floor(w / 1.3));
  for (let i = 0; i < n; i++) if (r() < 0.8) L.box(pick(r, [P.leaf, P.paddyGreen, P.leafDark, mix(P.leaf, P.thatch, 0.4)]), f, -hw + 0.25 + (i * (w - 0.3)) / n, -hw + 0.95 + (i * (w - 0.3)) / n, 0, between(r, 0.15, 0.5), -hd + 0.4, hd - 0.4 - r() * d * 0.3);
  L.face(mix(P.bamboo, P.thatch, 0.5), f, 0, hd, -hw, hw, 0, 0.9);
  L.face(mix(P.bamboo, P.thatch, 0.5), f, 2, hd, -hw, hw, 0, 0.9);
  if (r() < 0.55) tree(L, r, 'leaf', ...f(hw - 0.8, 0, -hd + 0.8), between(r, 3, 4.6), r() < 0.4 ? mix(P.leaf, P.brickOrange, 0.3) : undefined);
};
/** Cars let by the month: asphalt or gravel, white lines, some of the bays taken. */
const lot = (gravel: boolean): Yard => ({ L }, f, r, w, d) => {
  const [hw, hd] = [w / 2, d / 2];
  L.flat(gravel ? mix(P.gravel, P.concrete, 0.35) : P.tarmac, f, -hw, hw, -hd, hd, 0.06);
  const two = d > 15;
  const n = Math.floor(w / 2.6);
  for (let row = 0; row < (two ? 2 : 1); row++) {
    const z = two ? (row ? 1 : -1) * (hd - 2.6) : d < 6.5 ? 0 : -hd + 2.8;
    for (let i = 0; i <= n; i++) {
      const x = -((n * 2.6) / 2) + i * 2.6;
      if (!gravel) L.flat(P.white, f, x - 0.06, x + 0.06, z - 2.2, z + 2.2, 0.085);
      if (i < n && r() < 0.5) car(L, (a, y, c) => f(x + 1.3 + c, y, z - a), pick(r, PAINT));
    }
  }
  L.box(P.steel, f, -hw + 0.2, -hw + 0.3, 0, 2, hd - 0.4, hd - 0.3, false);
  L.box(P.white, f, -hw + 0.1, -hw + 1.3, 1.4, 2.1, hd - 0.38, hd - 0.32);
};
/** Ground where a house has gone: gravel and weeds, a board of the dealer's. */
const empty: Yard = ({ L }, f, r, w, d) => {
  L.flat(mix(P.gravel, P.earth, 0.3), f, -w / 2, w / 2, -d / 2, d / 2, 0.05);
  for (let i = 0; i < 4; i++) tree(L, r, 'bush', ...f(between(r, -w / 2 + 0.6, w / 2 - 0.6), 0, between(r, -d / 2 + 0.6, d / 2 - 0.6)), between(r, 0.5, 1.1), mix(P.leaf, P.reed, 0.3));
  L.box(P.white, f, -0.6, 0.6, 0.9, 1.7, d / 2 - 0.5, d / 2 - 0.44);
  L.box(P.steel, f, -0.05, 0.05, 0, 0.9, d / 2 - 0.5, d / 2 - 0.44, false);
};
/** Two floors of small flats with an outside stair and a gallery of steel: the cheap flats of 1958 to 1995. */
const flats: Yard = (ink, f, r, w, d, year) => {
  const { L } = ink;
  const [hw, hd, h] = [w / 2, d / 2, 5.5];
  const wall = pick(r, [P.danchiCream, P.sidingBeige, P.mortarGrey, P.white]);
  L.box(wall, f, -hw, hw, 0, h, -hd, hd - 1.2, false);
  L.gable(year < 1985 ? pick(r, [P.totanBlue, P.totanRed, P.totanRust]) : pick(r, [P.cladGrey, P.kawaraBrown]), wall, f, -hw, hw, -hd, hd - 1.2, h, d * 0.15, { over: 0.5, lines: 1.6 });
  L.box(P.concrete, f, -hw, hw, 2.6, 2.75, hd - 1.2, hd, true);
  L.face(P.steel, f, 0, hd, -hw, hw, 3.6, 3.7);
  const n = Math.max(2, Math.round(w / 3.4));
  for (let i = 0; i < n; i++) for (const y of [0, 2.75]) {
    const x = -hw + (w * i) / n;
    L.face(pick(r, [P.oak, P.totanBlue, P.steel]), f, 0, hd - 1.17, x + 0.4, x + 1.3, y + 0.05, y + 2);
    panes(ink, f, 0, hd - 1.2, x + 1.7, x + w / n - 0.3, y + 1, y + 1.9, P.aluminium, 2);
    L.face(P.steel, f, 0, hd, x, x + 0.06, 0, 3.6);
    panes(ink, f, 2, hd, x + 0.7, x + w / n - 0.5, y + 0.4, y + 2.1, P.aluminium, 2);
  }
  const S = L.of(P.steel);
  S.quad(f(hw + 0.1, 0, hd - 4.4), f(hw + 1, 0, hd - 4.4), f(hw + 1, 2.7, hd - 0.6), f(hw + 0.1, 2.7, hd - 0.6));
  S.quad(f(hw + 1, 0, hd - 4.4), f(hw + 0.1, 0, hd - 4.4), f(hw + 0.1, 2.7, hd - 0.6), f(hw + 1, 2.7, hd - 0.6));
};
/** A car under a sheet of plastic on posts, or a steel garden store. */
const carport: Yard = ({ L }, f, r, w, d) => {
  const [hw, hd] = [w / 2, d / 2];
  L.flat(P.concrete, f, -hw, hw, -hd, hd, 0.06);
  if (r() < 0.7) {
    for (const s of [-1, 1]) L.box(P.aluminium, f, -hw + 0.1, -hw + 0.2, 0, 2.3, s * hd * 0.7 - 0.05, s * hd * 0.7 + 0.05, false);
    L.of(P.cladGrey).quad(f(-hw, 2.2, hd), f(hw, 2.5, hd), f(hw, 2.5, -hd), f(-hw, 2.2, -hd));
    L.of(P.cladGrey).quad(f(hw, 2.48, hd), f(-hw, 2.18, hd), f(-hw, 2.18, -hd), f(hw, 2.48, -hd));
  } else L.box(P.sidingBeige, f, -hw + 0.1, -hw + 1.3, 0, 1.9, -hd + 0.1, -hd + 2);
  if (r() < 0.75) car(L, (a, y, c) => f(0.2 + c, y, a), pick(r, PAINT));
};
/** A garden of today the size of a room: a clipped pine, a hedge, pots, washing on a pole. */
const plot: Yard = ({ L }, f, r, w, d) => {
  const [hw, hd] = [w / 2, d / 2];
  L.flat(mix(P.gravel, P.earth, 0.25), f, -hw, hw, -hd, hd, 0.05);
  L.box(mix(P.leafDark, P.leaf, 0.3), f, -hw, hw, 0, 1.3, -hd, -hd + 0.6);
  tree(L, r, pick(r, ['pine', 'leaf', 'bush', 'cherry'] as const), ...f(-hw + 1, 0, 0.2), between(r, 2.4, 3.8));
  for (let i = 0; i < 4; i++) L.box(pick(r, [P.leaf, 0xd8a59a, P.leafDark, P.paddyGreen]), f, hw - 0.5, hw - 0.1, 0, between(r, 0.3, 0.7), -hd + 0.9 + i * 0.7, -hd + 1.3 + i * 0.7);
  if (w > 3.4) {
    for (const x of [-0.2, hw - 0.9]) L.box(P.steel, f, x - 0.03, x + 0.03, 0, 1.7, hd - 0.7, hd - 0.64, false);
    for (let i = 0; i < 3; i++) L.face(pick(r, CLOTHS), f, 0, hd - 0.66, -0.1 + i * 0.5, 0.3 + i * 0.5, 0.8, 1.7);
  }
};
const trees: Yard = ({ L }, f, r, w, d) => {
  tree(L, r, pick(r, ['oak', 'pine', 'leaf', 'big'] as const), ...f(0, 0, 0), between(r, 4.5, 8));
  if (w > 2.5) tree(L, r, 'bush', ...f(w / 2 - 0.5, 0, d / 2 - 0.5), 1.4);
};
/** The watchmen's box at a crossing of the foot soldiers' lanes: one room with a window to each side. */
const guard: Yard = (ink, f, _r, w, d) => {
  const { L } = ink;
  L.box(P.shikkuiAged, f, -w / 2, w / 2, 0, 2.5, -d / 2, d / 2, false);
  L.gable(P.ibushiTileOld, P.shikkuiAged, f, -w / 2, w / 2, -d / 2, d / 2, 2.5, d * 0.28, { over: 0.45, side: 0.3, lines: 0.9 });
  for (const s of [0, 1, 3]) bars(L, f, s, (s ? w : d) / 2 + 0.03, -0.7, 0.7, 0.9, 1.9, WOOD, 0.2);
  L.box(WOOD, f, -w / 2, w / 2, 0, 0.75, d / 2, d / 2 + 0.06);
  lantern(ink, f, w / 2 - 0.2, 1.7, d / 2 + 0.5);
};

export const YARDS: Record<string, Yard> = {
  kura, 'tenement-board': tenement('board'), 'tenement-tile': tenement('tile'), 'tenement-tin': tenement('tin'), shed: shed(false), 'shed-tin': shed(true), workshop: workshop(false), 'workshop-tin': workshop(true),
  bath: bath(false), 'bath-chimney': bath(true), chapel, well, garden, lot: lot(false), 'lot-gravel': lot(true), empty, flats, carport, plot, trees, guard,
};
/** A flat piece of trodden or metalled ground. */
