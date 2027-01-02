import { P, mix, tint, type SiteProp } from '@ah/kit';
import { FOUNDED, FRONTS } from './centre';
import { streetLength, beside, type P2 } from './plan';
import { Layers, crown, frame, rng, roof, type Fr } from './small';
import { plots } from '../plots';
import { freeIn, freeUntil, reserve } from './taken';
import './wharfland';

/*
 * The close-built middle of the town. The lord of the manor measured out burgage plots along the market and the streets
 * into it, narrow to the street and long behind, and their houses have stood wall to wall ever since. Each piece of a
 * building line that no plot of `plots.ts` stands on is cut into frontages of 5 to 9 m that fill it, now and then with a
 * cart passage between two, and each frontage is rebuilt in its own years: thatch and daub, then a timber
 * house with a jetty from about 1450, a brick front or a whole brick house from about 1690, Victorian shops and banks,
 * the chain stores of the 1920s and 30s, and here and there a concrete box of the 1960s. Behind each lies its yard with
 * the back range, closed by walls.
 */

export type Kind =
  | 'low' | 'gable' | 'hall' | 'solar' | 'stone'
  | 'jetty' | 'twin' | 'tall' | 'plaster' | 'oriel'
  | 'plain' | 'three' | 'stucco' | 'refront' | 'bow'
  | 'shop' | 'gothic' | 'bank' | 'dutch' | 'inn'
  | 'deco' | 'mock' | 'neo'
  | 'slab' | 'fins' | 'pastiche';
const MEDIEVAL: Kind[] = ['low', 'gable', 'low', 'hall'];
const LATER_MEDIEVAL: Kind[] = ['solar', 'gable', 'stone', 'hall', 'solar'];
const TIMBER: Kind[] = ['jetty', 'twin', 'tall', 'plaster', 'oriel'];
const BRICK: Kind[] = ['plain', 'three', 'stucco', 'refront', 'bow', 'plain'];
const VICTORIAN: Kind[] = ['shop', 'gothic', 'bank', 'dutch', 'inn', 'shop'];
const INTERWAR: Kind[] = ['deco', 'mock', 'neo'];
const POSTWAR: Kind[] = ['slab', 'fins', 'slab'];

export const BRICKS = [P.brickRed, mix(P.brickRed, P.brickOrange, 0.5), tint(P.brickRed, -0.05), P.brickBuff, mix(P.brickRed, P.brickBuff, 0.35)];
const WASH = [P.limewash, P.plaster, P.ochreWash, P.pinkWash, tint(P.limewash, -0.04)];
const STUCCO = [P.stucco, P.cream, 0xe5d9bd, 0xd9dfd8, 0xe8cfc0];
const PAINT = [P.doorGreen, P.doorBlue, P.doorBlack, P.doorRed, 0x5b3a2a, 0x6b6f72];

type Style = 'sash' | 'mullion' | 'plate' | 'casement';
/** A window on the front (or the back) of a house: a frame, the panes, and the bars of its age. */
export function light(L: Layers, f: Fr, x: number, y: number, z: number, w: number, h: number, edge: number, style: Style = 'sash', back = false): void {
  const e = back ? -1 : 1;
  const m = style === 'plate' ? 0.06 : 0.09;
  L.face(edge, f, x - w / 2, x + w / 2, y, y + h, z + 0.03 * e, back);
  L.face(P.windowDark, f, x - w / 2 + m, x + w / 2 - m, y + m, y + h - m, z + 0.05 * e, back);
  const bar = (a: number, b: number, c: number, d: number) => L.face(edge, f, a, b, c, d, z + 0.07 * e, back);
  const ups = style === 'mullion' ? Math.max(2, Math.round(w / 0.45)) : style === 'casement' ? 3 : 2;
  for (let i = 1; i < ups; i++) bar(x - w / 2 + (w * i) / ups - 0.03, x - w / 2 + (w * i) / ups + 0.03, y + m, y + h - m);
  if (style !== 'plate' || h > 1.3) bar(x - w / 2 + m, x + w / 2 - m, y + h * (style === 'mullion' ? 0.6 : 0.5) - 0.03, y + h * (style === 'mullion' ? 0.6 : 0.5) + 0.03);
}
const sill = (L: Layers, f: Fr, x: number, y: number, z: number, w: number, c: number) => L.face(c, f, x - w / 2 - 0.08, x + w / 2 + 0.08, y - 0.13, y, z + 0.06);
function chimney(L: Layers, f: Fr, x: number, z: number, y0: number, y1: number, c: number, pots = 2, w = 0.8): void {
  L.box(c, f, x - w / 2, x + w / 2, y0, y1, z - 0.38, z + 0.38);
  L.box(tint(c, -0.06), f, x - w / 2 - 0.07, x + w / 2 + 0.07, y1 - 0.28, y1 - 0.12, z - 0.45, z + 0.45);
  for (let i = 0; i < pots; i++) {
    const u = x + (i - (pots - 1) / 2) * 0.34;
    L.box(P.terracotta, f, u - 0.11, u + 0.11, y1, y1 + 0.42, z - 0.11, z + 0.11);
  }
}
const door = (L: Layers, f: Fr, x: number, z: number, c: number, w = 0.95, h = 2.05, surround?: number) => {
  if (surround !== undefined) L.face(surround, f, x - w / 2 - 0.2, x + w / 2 + 0.2, 0, h + 0.45, z + 0.03);
  L.face(c, f, x - w / 2, x + w / 2, 0.02, h, z + 0.06);
};
/** Posts, rails and braces over a plastered wall between two heights. */
function timbers(L: Layers, f: Fr, x0: number, x1: number, y0: number, y1: number, z: number, wood: number, step: number, brace: boolean): void {
  const n = Math.max(2, Math.round((x1 - x0) / step));
  for (const y of [y0, y1 - 0.2]) L.face(wood, f, x0, x1, y, y + 0.2, z + 0.03);
  for (let i = 0; i <= n; i++) {
    const x = x0 + 0.09 + ((x1 - x0 - 0.18) * i) / n;
    L.face(wood, f, x - 0.085, x + 0.085, y0 + 0.2, y1 - 0.2, z + 0.03);
  }
  if (brace) for (const s of [-1, 1]) {
    const a = s > 0 ? x1 - 0.15 : x0 + 0.15;
    const q = [f(a, y0 + 0.9, z + 0.045), f(a, y0 + 1.15, z + 0.045), f(a - s * 0.95, y1 - 0.2, z + 0.045), f(a - s * 1.2, y1 - 0.2, z + 0.045)] as const;
    if (s > 0) L.of(wood).quad(q[0], q[1], q[2], q[3]);
    else L.of(wood).quad(q[3], q[2], q[1], q[0]);
  }
}

/** Height of the walls of a house, for what is built against its back. */
const eaves = (kind: Kind, k: number): number => {
  const j = (k * 31) % 1;
  if (kind === 'low') return 2.3 + j * 0.4;
  if (kind === 'gable' || kind === 'hall') return 3.1 + j * 0.9;
  if (kind === 'solar' || kind === 'stone') return 4.6 + j * 0.5;
  if (kind === 'tall') return 7.1 + j * 0.3;
  if (kind === 'jetty' || kind === 'twin' || kind === 'plaster' || kind === 'oriel' || kind === 'mock') return 4.8 + j * 0.5;
  if (kind === 'three' || kind === 'bank' || kind === 'gothic' || kind === 'deco') return 8.2 + j * 0.8;
  if (kind === 'slab' || kind === 'fins') return 6.6 + j * 2.4;
  if (kind === 'inn' || kind === 'dutch') return 6.9 + j * 0.6;
  return 6 + j * 0.9;
};
/** Kinds with a shop on the ground floor whose front is renewed from age to age (see `shopfront`). */
export const trades = (kind: Kind, k: number): boolean => !['bank', 'inn'].includes(kind) && (['deco', 'slab', 'fins', 'shop', 'pastiche', 'mock'].includes(kind) || (k * 17) % 1 < 0.66);

/** A house with its front on z 0 facing +z, `w` wide and `d` deep, its side walls shared with its neighbours. `k` is its own number, 0 to 1. */
export function house(L: Layers, f: Fr, kind: Kind, w: number, d: number, k: number): void {
  const pick = <T,>(l: readonly T[], n: number): T => l[Math.floor((k * 997 * n) % l.length)];
  const a = w / 2;
  const foot = -0.8;
  const H = eaves(kind, k);
  const left = k * 7 % 1 < 0.5 ? -1 : 1;
  const n = w > 8 ? 4 : w > 5.9 ? 3 : 2;
  const bays = Array.from({ length: n }, (_, i) => -a + (w * (i + 0.5)) / n);

  // ---- daub, thatch and the first tiles
  if (kind === 'low' || kind === 'gable' || kind === 'hall' || kind === 'solar' || kind === 'stone') {
    const wall = kind === 'stone' ? pick([P.rubble, P.limestone, P.ragstone], 1) : pick([P.daub, P.limewash, P.cob, P.plaster], 1);
    const wood = pick([P.oakSilver, P.oak, P.oakDark], 2);
    const thatch = pick([P.thatch, P.thatchOld], 3);
    L.box(wall, f, -a, a, foot, H, -d, 0);
    const end = kind === 'gable' || kind === 'solar';
    const cover = kind === 'stone' ? P.sandstone : kind === 'solar' && k > 0.5 ? P.tileBrown : thatch;
    const h = end ? a * (cover === thatch ? 1.2 : 1.05) : d * 0.55;
    roof(L, f, -a, a, H, -d, 0, h, cover, wall, { deep: end, over: end ? 0.16 : 0.3, thick: cover === thatch ? 0.3 : 0.14 });
    if (kind !== 'stone') {
      timbers(L, f, -a, a, 0.15, kind === 'solar' ? 2.5 : H, 0, wood, 1.9, kind === 'hall');
      if (kind === 'solar') timbers(L, f, -a, a, 2.5, H, 0, wood, 1.5, true);
      if (end) for (const x of [-a * 0.4, 0, a * 0.4]) L.face(wood, f, x - 0.08, x + 0.08, H, H + h * (1 - Math.abs(x) / a) - 0.2, 0.03);
    }
    if (kind === 'hall') {
      // a tall unglazed window to the open hall
      for (const u of [-0.25, 0.25]) L.face(P.timberBlack, f, a * 0.35 * -left + u - 0.19, a * 0.35 * -left + u + 0.19, 1, 2.6, 0.05);
    }
    if (kind === 'solar' || kind === 'stone') for (const x of n > 2 ? [-a * 0.5, a * 0.5] : [0]) {
      L.face(P.limestone, f, x - 0.5, x + 0.5, 3.05, 4.15, 0.045);
      for (const u of [-0.22, 0.22]) L.face(P.timberBlack, f, x + u - 0.17, x + u + 0.17, 3.15, 4.05, 0.06);
    }
    door(L, f, left * a * 0.55, 0.02, P.oakDark, 1, 1.9);
    if (k * 11 % 1 < 0.6 && kind !== 'hall') {
      // the shop: a shutter let down for a counter, another propped up over it
      const x = -left * a * 0.35;
      L.face(P.timberBlack, f, x - 0.9, x + 0.9, 0.95, 1.95, 0.05);
      L.box(P.oak, f, x - 0.95, x + 0.95, 0.88, 0.96, 0.03, 0.72);
      const T = L.of(P.oak);
      const q = [f(x - 0.95, 1.98, 0.05), f(x + 0.95, 1.98, 0.05), f(x + 0.95, 2.28, 0.78), f(x - 0.95, 2.28, 0.78)] as const;
      T.quad(q[3], q[2], q[1], q[0]);
      T.quad(q[0], q[1], q[2], q[3]);
    } else if (kind !== 'hall') L.face(P.timberBlack, f, -left * a * 0.35 - 0.4, -left * a * 0.35 + 0.4, 1.1, 1.8, 0.05);
    return;
  }

  // ---- the great rebuilding in timber
  if (kind === 'jetty' || kind === 'twin' || kind === 'tall' || kind === 'plaster' || kind === 'oriel') {
    const wall = pick(WASH, 1);
    const wood = pick([P.timberBlack, P.oakSilver, P.oakDark, P.oak], 2);
    const cover = pick([P.tileRed, P.tileBrown, tint(P.tileRed, -0.05)], 4);
    const step = pick([0.62, 0.95, 1.3], 5);
    L.box(wall, f, -a, a, foot, 2.5, -d, -0.5);
    L.box(wall, f, -a, a, 2.5, kind === 'tall' ? 4.8 : H, -d, kind === 'tall' ? -0.05 : 0);
    if (kind === 'tall') L.box(wall, f, -a, a, 4.8, H, -d, 0.4);
    L.face(wood, f, -a, a, 2.38, 2.6, 0.03);
    const bare = kind === 'plaster';
    if (!bare) {
      timbers(L, f, -a, a, 0.1, 2.5, -0.5, wood, step * 1.4, false);
      timbers(L, f, -a, a, 2.6, kind === 'tall' ? 4.8 : H, kind === 'tall' ? -0.05 : 0, wood, step, k > 0.3);
      if (kind === 'tall') timbers(L, f, -a, a, 4.8, H, 0.4, wood, step, k < 0.6);
    } else for (const y of [2.75, H - 0.35]) L.face(tint(wall, -0.08), f, -a + 0.15, a - 0.15, y, y + 0.14, 0.02);
    const front = kind === 'tall' ? 0.4 : 0;
    let top: number;
    if (kind === 'twin') {
      // two gables to the street
      top = a * 0.56;
      for (const s of [-1, 1]) {
        roof(L, f, s < 0 ? -a : 0, s < 0 ? 0 : a, H, -d, 0, top, cover, wall, { deep: true, over: 0.14 });
        for (const u of [-0.5, 0, 0.5]) L.face(wood, f, s * a * 0.5 + u * a * 0.5 - 0.07, s * a * 0.5 + u * a * 0.5 + 0.07, H, H + top * (1 - Math.abs(u)) - 0.12, 0.03);
      }
    } else if (kind === 'tall' || (kind === 'jetty' && k > 0.55)) {
      top = a * 1.02;
      roof(L, f, -a, a, H, -d, front, top, cover, wall, { deep: true, over: 0.16 });
      for (const x of [-a * 0.45, 0, a * 0.45]) L.face(wood, f, x - 0.08, x + 0.08, H, H + top * (1 - Math.abs(x) / a) - 0.15, front + 0.03);
      light(L, f, 0, H + 0.35, front, 0.9, 0.9, wood, 'mullion');
    } else {
      top = d * 0.46;
      roof(L, f, -a, a, H, -d, 0, top, cover, wall, { over: 0.22 });
      if (w > 6.4) {
        // a dormer in the slope
        const x = -left * a * 0.35;
        L.box(wall, f, x - 0.75, x + 0.75, H, H + 1.25, -2.4, -0.35);
        roof(L, f, x - 0.75, x + 0.75, H + 1.25, -3, -0.35, 0.8, cover, wall, { deep: true, over: 0.12 });
        light(L, f, x, H + 0.3, -0.35, 1, 0.8, wood, 'casement');
      }
    }
    for (const y of kind === 'tall' ? [3.1, 5.4] : [3.2]) {
      const z = y > 5 ? 0.4 : kind === 'tall' ? -0.05 : 0;
      if (kind === 'oriel' && w > 5) {
        L.box(wall, f, -1.3, 1.3, y - 0.45, y + 1.2, 0, 0.55);
        L.box(wood, f, -1.4, 1.4, y + 1.2, y + 1.32, 0, 0.62);
        light(L, f, 0, y, 0.55, 2.4, 1.1, wood, 'mullion');
      } else for (const x of n > 3 ? [-a * 0.55, a * 0.55, 0] : [-a * 0.48, a * 0.48]) light(L, f, x, y, z, 1.25, 1.05, wood, 'mullion');
    }
    door(L, f, left * (a - 0.85), -0.48, P.oakDark, 0.95, 1.95);
    light(L, f, -left * a * 0.22, 0.85, -0.5, Math.min(2.3, w * 0.38), 1.15, wood, 'mullion');
    chimney(L, f, k < 0.5 ? left * a * 0.35 : -left * (a - 0.45), -d * 0.62, H - 1, H + top + 0.9, P.brickRed, 2, 1);
    return;
  }

  // ---- a parapet, a flat front: brick and what came after
  const late = kind === 'deco' || kind === 'slab' || kind === 'fins';
  const wall =
    kind === 'stucco' ? pick(STUCCO, 1)
    : kind === 'bank' ? pick([P.portland, P.bathStone, P.limestone], 1)
    : kind === 'deco' ? pick([P.cream, P.portland, 0xdfe3da], 1)
    : kind === 'slab' ? pick([P.brickBuff, P.brickDark, P.concreteWhite], 1)
    : kind === 'fins' ? P.concreteWhite
    : kind === 'gothic' ? pick([P.brickRed, P.brickYellow], 1)
    : kind === 'shop' ? pick([P.brickRed, P.brickYellow, P.brickOrange, P.brickBuff], 1)
    : pick(BRICKS, 1);
  const trim = kind === 'stucco' ? tint(wall, 0.03) : kind === 'dutch' || kind === 'neo' ? P.portland : pick([P.portland, P.limestone], 2);
  const slate = kind === 'refront' ? pick([P.tileRed, P.tileBrown], 2) : pick([P.slate, P.slateBlue, P.tileBrown], 3);
  const shop = trades(kind, k);
  L.box(wall, f, -a, a, foot, H, -d, 0);
  const behind = (s: number) => { for (const x of n > 2 ? [-a * 0.45, a * 0.45] : [0]) light(L, f, x, s, -d, 0.95, 1.4, P.white, late ? 'plate' : 'sash', true); };
  behind(H > 7.5 ? 5.4 : 3.5);

  if (late) {
    const z = -d;
    L.box(tint(wall, -0.1), f, -a, a, H, H + 0.35, z, 0.06);
    if (kind === 'deco') {
      // a chain store: faience, tall metal windows between pilasters, its name along the top
      for (const x of bays) {
        L.face(P.castIron, f, x - w / n / 2 + 0.28, x + w / n / 2 - 0.28, 3.7, H - 1.1, 0.03);
        for (let y = 3.8; y < H - 1.5; y += 1.15) for (const s of [-1, 1]) L.face(P.windowDark, f, x + s * (w / n / 4 - 0.07) - w / n / 4 + 0.2, x + s * (w / n / 4 - 0.07) + w / n / 4 - 0.2, y, Math.min(y + 1.05, H - 1.2), 0.05);
      }
      L.box(wall, f, -a * 0.5, a * 0.5, H, H + 0.8, -0.5, 0.1);
      L.face(tint(wall, -0.2), f, -a + 0.2, a - 0.2, H - 0.75, H - 0.45, 0.04);
    } else {
      const floors = H > 7.8 ? 2 : 1;
      for (let i = 0; i < floors; i++) {
        const y = 3.7 + i * 2.7;
        L.face(P.white, f, -a + 0.35, a - 0.35, y + 0.4, y + 2.05, 0.03);
        for (const x of bays) L.face(P.windowDark, f, x - w / n / 2 + 0.42, x + w / n / 2 - 0.42, y + 0.5, y + 1.95, 0.05);
        if (kind === 'slab') L.face(pick([0x6d8f9c, 0xc9a45a, 0x8a9a9a, 0x5f7a66], 2), f, -a + 0.35, a - 0.35, y - 0.2, y + 0.4, 0.05);
      }
      if (kind === 'fins') for (let i = 0; i <= n * 2; i++) L.box(P.concreteWhite, f, -a + ((w - 0.16) * i) / (n * 2), -a + ((w - 0.16) * i) / (n * 2) + 0.16, 3.5, H, 0, 0.32);
      L.box(P.concrete, f, a * 0.1, a * 0.7, H + 0.3, H + 1.9, -d * 0.7, -d * 0.4);
    }
  } else if (kind === 'refront' || kind === 'mock' || kind === 'dutch' || kind === 'inn' || kind === 'pastiche') {
    // a gable or a steep roof shown to the street
    if (kind === 'refront') {
      // the timber house is still there behind its new brick face
      roof(L, f, -a, a, H - 0.5, -d, -0.25, d * 0.46, slate, wall, { over: 0.05 });
      L.box(trim, f, -a, a, H, H + 0.16, -0.3, 0.12);
      for (const x of w > 6.4 ? [-a * 0.45, a * 0.45] : [0]) {
        L.box(P.white, f, x - 0.55, x + 0.55, H - 0.1, H + 1.15, -2.6, -0.95);
        light(L, f, x, H + 0.2, -0.95, 0.9, 0.85, P.white, 'casement');
        L.box(P.lead ?? P.slate, f, x - 0.65, x + 0.65, H + 1.15, H + 1.25, -2.9, -0.8);
      }
    } else if (kind === 'dutch') {
      roof(L, f, -a, a, H, -d, -0.35, a * 0.9, slate, wall, { deep: true, over: 0.02 });
      for (const [u, v] of [[1, 0.9], [0.74, 1.9], [0.46, 2.9], [0.22, 3.7]] as const) L.box(wall, f, -a * u, a * u, H, H + (v * a) / 3.4, -0.35, 0);
      for (const [u, v] of [[1, 0.9], [0.74, 1.9], [0.46, 2.9], [0.22, 3.7]] as const) L.box(trim, f, -a * u - 0.05, a * u + 0.05, H + (v * a) / 3.4, H + (v * a) / 3.4 + 0.14, -0.38, 0.06);
      light(L, f, 0, H + 0.3, 0, 1.1, 1.1, P.white);
    } else {
      roof(L, f, -a, a, H, -d, 0, a * 0.95, kind === 'inn' ? slate : P.tileRed, kind === 'mock' ? P.limewash : wall, { deep: true, over: 0.22 });
      if (kind === 'mock') {
        L.face(P.limewash, f, -a, a, 3.1, H, 0.02);
        timbers(L, f, -a, a, 3.1, H, 0.02, P.timberBlack, 0.8, true);
        for (const x of [-a * 0.5, -a * 0.25, 0, a * 0.25, a * 0.5]) L.face(P.timberBlack, f, x - 0.08, x + 0.08, H, H + a * 0.95 * (1 - Math.abs(x) / a) - 0.15, 0.04);
      } else light(L, f, 0, H + 0.4, 0, 1, 1.1, P.white);
    }
  } else {
    L.box(trim, f, -a, a, H - 0.2, H, -0.2, 0.2);
    L.box(wall, f, -a, a, H, H + 0.55, -0.28, 0);
    L.box(trim, f, -a, a, H + 0.55, H + 0.65, -0.32, 0.05);
    roof(L, f, -a, a, H, -d, -0.28, d * (kind === 'plain' ? 0.34 : 0.26), slate, wall, { over: 0.02 });
  }

  if (!late) {
    const head = kind === 'bank' || kind === 'gothic';
    const style: Style = kind === 'mock' || kind === 'pastiche' ? 'casement' : ['shop', 'gothic', 'bank', 'inn', 'dutch'].includes(kind) ? 'plate' : 'sash';
    const tier = (y: number, h: number) => {
      for (const [i, x] of bays.entries()) {
        const blind = kind === 'plain' && k > 0.7 && i === 1 && n === 3;
        if (blind) { L.face(tint(wall, -0.05), f, x - 0.48, x + 0.48, y, y + h, 0.02); continue; }
        if (kind === 'bow' && n === 3 && i === 1) continue;
        if (head) L.face(trim, f, x - 0.68, x + 0.68, y - 0.1, y + h + 0.32, 0.02);
        light(L, f, x, y, 0, Math.min(1.02, w / n - 0.5), h, P.white, style);
        sill(L, f, x, y, 0, 0.95, trim);
      }
      if (kind === 'bow') {
        L.box(wall, f, -0.95, 0.95, y - 0.4, y + h + 0.25, 0, 0.5);
        L.box(P.white, f, -1.05, 1.05, y + h + 0.25, y + h + 0.4, 0, 0.6);
        light(L, f, 0, y, 0.5, 1.7, h, P.white, 'casement');
      }
    };
    const y1 = kind === 'neo' ? 3.7 : 3.55;
    if (H > 8) { tier(y1, 1.75); tier(6.15, 1.25); } else tier(y1, Math.min(1.75, H - y1 - 0.55));
    if (kind === 'gothic') for (const y of [3.2, 5.75]) L.face(P.brickBuff, f, -a, a, y, y + 0.2, 0.025);
    if (kind === 'stucco') for (const s of [-1, 1]) L.box(trim, f, s > 0 ? a - 0.42 : -a, s > 0 ? a : -a + 0.42, 3.2, H - 0.2, 0, 0.09);
    if (kind === 'bank') {
      // rusticated below, a door between columns
      for (let y = 0.5; y < 3; y += 0.5) L.face(tint(wall, -0.14), f, -a, a, y, y + 0.05, 0.02);
      L.box(trim, f, -a, a, 3, 3.3, 0, 0.25);
      for (const s of [-1, 1]) L.box(trim, f, left * a * 0.5 + s * 0.85 - 0.16, left * a * 0.5 + s * 0.85 + 0.16, 0, 3, 0, 0.42);
      door(L, f, left * a * 0.5, 0.01, P.oakDark, 1.15, 2.4);
      light(L, f, -left * a * 0.4, 0.95, 0.02, Math.min(2.2, a * 0.8), 1.8, P.oakDark, 'plate');
    } else if (kind === 'inn') {
      const tile = pick([0x3f5a46, 0x6b3328, 0x8a6a3a], 3);
      L.face(tile, f, -a + 0.05, a - 0.05, 0, 1, 0.03);
      L.box(tile, f, -a, a, 2.75, 3.1, 0, 0.22);
      for (const x of [-a * 0.6, a * 0.6]) light(L, f, x, 1.05, 0, a * 0.55, 1.6, P.oakDark, 'casement');
      door(L, f, 0, 0.02, P.oakDark, 1.1, 2.4);
      // the sign
      L.box(P.castIron, f, -0.04, 0.04, 4.1, 4.18, 0, 1.15);
      L.box(pick([0x7a2b25, 0x2f4f6b, 0x3d5a3a], 7), f, -0.05, 0.05, 3.1, 4.05, 0.3, 1.1);
    } else if (!shop) {
      const at = left > 0 ? n - 1 : 0;
      for (const [i, x] of bays.entries()) if (i !== at) light(L, f, x, 0.95, 0, Math.min(1.02, w / n - 0.5), 1.8, P.white, style);
      door(L, f, bays[at], 0.01, pick(PAINT, 7), 0.95, 2.15, trim);
      L.box(trim, f, bays[at] - 0.8, bays[at] + 0.8, 2.6, 2.75, 0, 0.35);
      L.box(P.limestone, f, bays[at] - 0.65, bays[at] + 0.65, -0.3, 0.14, 0, 0.45);
    }
    const stack = kind === 'refront' || kind === 'pastiche' ? P.brickRed : kind === 'stucco' || kind === 'bank' ? P.brickBuff : wall;
    const ridge = kind === 'refront' ? H + d * 0.46 : kind === 'dutch' || kind === 'mock' || kind === 'inn' || kind === 'pastiche' ? H + a * 0.8 : H + d * 0.34;
    chimney(L, f, left * (a - 0.45), -d * 0.5, H - 0.4, ridge + 1, stack, 3, 0.9);
    if (w > 7 && kind !== 'pastiche') chimney(L, f, -left * (a - 0.45), -d * 0.45, H - 0.4, ridge + 0.7, stack, 2, 0.8);
  } else if (!shop) door(L, f, 0, 0.02, P.timberBlack);
}

/** What an open side wall shows: a few windows, and studs on a timber house. */
export function sideWall(L: Layers, f: Fr, kind: Kind, side: 1 | -1, w: number, d: number, k: number): void {
  const H = eaves(kind, k);
  const back = kind === 'refront' || TIMBER.includes(kind) ? 0.5 : 0;
  const F: Fr = (x, y, z) => f(side * (w / 2 + z), y, -(d + back) / 2 - side * x);
  const h = (d - back) / 2;
  const wood = [P.timberBlack, P.oakSilver, P.oakDark, P.oak][Math.floor((k * 997 * 2) % 4)];
  if (TIMBER.includes(kind) && kind !== 'plaster') {
    timbers(L, F, -h, h, 0.1, 2.5, 0, wood, 1.6, false);
    timbers(L, F, -h, h, 2.6, H, 0, wood, 1.6, true);
  } else if (MEDIEVAL.includes(kind) || kind === 'solar') {
    timbers(L, F, -h, h, 0.15, H, 0, [P.oakSilver, P.oak, P.oakDark][Math.floor((k * 997 * 2) % 3)], 2.4, false);
    L.face(P.timberBlack, F, -0.35, 0.35, 1.1, 1.8, 0.05);
    return;
  }
  const old = TIMBER.includes(kind);
  const edge = old ? wood : P.white;
  const style: Style = old ? 'mullion' : VICTORIAN.includes(kind) || POSTWAR.includes(kind) ? 'plate' : 'sash';
  const up = H > 3.9 ? 3.4 : 1;
  for (const x of k > 0.5 ? [-h * 0.45, h * 0.5] : [h * 0.3]) light(L, F, x, up, 0, 0.95, Math.min(1.4, H - up - 0.4), edge, style);
  light(L, F, -h * 0.35, 1, 0, 0.95, 1.2, edge, style);
  if (H > 7.6) light(L, F, h * 0.3, 6, 0, 0.9, 1.1, edge, style);
}

/** The ground floor of a shop, renewed from age to age: 3.1 m high over the whole of its front. */
type Trade = 'bowed' | 'plate' | 'chrome' | 'plastic' | 'painted';
function shopfront(L: Layers, f: Fr, t: Trade, w: number, k: number): void {
  const pick = <T,>(l: readonly T[], n: number): T => l[Math.floor((k * 991 * n) % l.length)];
  const a = w / 2 - 0.12;
  const s = k * 7 % 1 < 0.5 ? -1 : 1;
  const glass = (x0: number, x1: number, y0: number, y1: number, z: number, cols: number, rows: number, c: number) => {
    L.face(P.windowDark, f, x0, x1, y0, y1, z);
    for (let i = 0; i <= cols; i++) { const x = x0 + ((x1 - x0) * i) / cols; L.face(c, f, x - 0.03, x + 0.03, y0, y1, z + 0.02); }
    for (let i = 1; i < rows; i++) { const y = y0 + ((y1 - y0) * i) / rows; L.face(c, f, x0, x1, y - 0.025, y + 0.025, z + 0.02); }
  };
  const c = t === 'plastic' ? pick([P.cladRed, 0x3f6f9c, 0xd9912f, 0x3d7a52, 0xf0efea, 0x7a3f78], 3) : t === 'chrome' ? pick([0x1d1f22, 0x24433a, 0x5a1f22, P.cream], 3) : t === 'painted' ? pick([0x3b4a54, 0x4f6350, 0x7a8a92, 0x2b2f3a, 0x8a4a3f, 0xdcd6c6, 0x27414f], 3) : pick([P.doorGreen, P.doorBlack, 0x5b3a2a, P.doorBlue, 0x6b2f2a, P.cream], 3);
  const face = t === 'bowed' ? P.cream : c;
  const door = s * (a - 0.75);
  const [g0, g1] = s > 0 ? [-a + 0.2, door - 0.75] : [door + 0.75, a - 0.2];
  L.face(face, f, -a, a, 0, 3.1, 0.06);
  if (t === 'bowed') {
    L.box(P.white, f, g0, g1, 0.75, 2.5, 0.05, 0.42);
    L.box(c, f, g0, g1, 0, 0.75, 0.05, 0.34);
    glass(g0 + 0.08, g1 - 0.08, 0.85, 2.42, 0.44, Math.max(3, Math.round((g1 - g0) / 0.5)), 4, P.white);
    L.box(c, f, -a, a, 2.55, 3, 0.05, 0.5);
  } else {
    const z = t === 'plastic' ? 0.09 : 0.12;
    const low = t === 'plastic' || t === 'chrome' ? 0.35 : 0.7;
    if (t === 'plate' || t === 'painted') for (const x of [-a, a - 0.24]) L.box(c, f, x, x + 0.24, 0, 2.6, 0.05, 0.22);
    glass(g0, g1, low, 2.45, z, g1 - g0 > 3.4 ? 3 : 2, 1, t === 'plastic' ? 0xc9ced2 : t === 'chrome' ? 0xd5d9dc : c);
    L.box(c, f, -a, a, 2.5, t === 'plastic' ? 3.15 : 3, 0.05, t === 'plastic' ? 0.24 : 0.36);
    if (t !== 'plastic') L.box(tint(c, 0.08), f, -a - 0.04, a + 0.04, 3, 3.1, 0.05, 0.46);
    // the name over the shop
    L.face(t === 'plastic' ? (c === 0xf0efea ? 0x3f6f9c : P.white) : 0xd8c489, f, -a * 0.55, a * 0.45, 2.66, 2.88, t === 'plastic' ? 0.26 : 0.38);
    if ((t === 'plate' || t === 'painted') && k * 23 % 1 < 0.35) {
      // the blind let down
      const q = [f(-a + 0.1, 2.25, 1.55), f(a - 0.1, 2.25, 1.55), f(a - 0.1, 2.95, 0.38), f(-a + 0.1, 2.95, 0.38)] as const;
      const B = L.of(pick([0xd9cdb2, 0x5d7a6a, 0xb5655a], 5));
      B.quad(q[0], q[1], q[2], q[3]);
      B.quad(q[3], q[2], q[1], q[0]);
    }
  }
  L.face(t === 'plastic' || t === 'chrome' ? P.windowDark : c, f, door - 0.48, door + 0.48, 0.03, 2.2, 0.08);
  if (t !== 'plastic' && t !== 'chrome') L.face(P.windowDark, f, door - 0.32, door + 0.32, 1, 2.05, 0.1);
}

// ------------------------------------------------------------------ the frontages

interface Front {
  id?: string;
  x: number;
  z: number;
  rotY: number;
  w: number;
  /** The house's depth, and how far back its yard runs (0 for none). */
  d: number;
  yard: number;
  k: number;
  life: { kind: Kind; from: number; to: number }[];
  /** A cart passage with a room over it, or a mere gap closed with a wall. */
  gap?: 'passage' | 'wall';
  /** The side walls that no neighbour stands against: -1 the left, 1 the right. */
  ends: (1 | -1)[];
  /** Does a neighbour's wall close the right side of the yard, as far back as this? */
  right: number;
}
const fronts: Front[] = [];
const r = rng(1120);
const between = (a: number, b: number) => a + (b - a) * r();
const dice = (p: number) => r() < p;
const one = <T,>(l: readonly T[]): T => l[Math.floor(r() * l.length)];
const year = (a: number, b: number) => Math.round(between(a, b));

/** One frontage's houses, each in the years it was the newest. */
function life(busy: boolean): Front['life'] {
  const l: [Kind, number][] = [[one(MEDIEVAL), year(FOUNDED + 2, 1195)]];
  if (dice(0.62)) l.push([one(LATER_MEDIEVAL), year(1245, 1342)]);
  if (busy || dice(0.9)) l.push([one(TIMBER), year(1448, 1612)]);
  if (dice(busy ? 0.7 : 0.62)) l.push([one(BRICK), year(1692, 1838)]);
  if (dice(busy ? 0.34 : 0.3)) l.push([one(VICTORIAN), year(1856, 1905)]);
  const u = r();
  if (u < (busy ? 0.12 : 0.02)) l.push([one(INTERWAR), year(1923, 1938)]);
  else if (u < 0.22) l.push([one(POSTWAR), year(1957, 1973)]);
  else if (u < 0.26) l.push(['pastiche', year(1986, 2002)]);
  return l.map(([kind, from], i) => ({ kind, from, to: l[i + 1]?.[1] ?? Infinity }));
}

const at = (f: { x: number; z: number; rotY: number }, back: number, along = 0): P2 => [f.x - Math.sin(f.rotY) * back + Math.cos(f.rotY) * along, f.z - Math.cos(f.rotY) * back - Math.sin(f.rotY) * along];
/** Is the ground behind a piece of the line free from the founding of the market to now? */
const clear = (p: { x: number; z: number; rotY: number }, w: number, d0: number, d1: number): boolean => {
  const [x, z] = at(p, (d0 + d1) / 2);
  return freeUntil(x, z, w, d1 - d0, p.rotY, FOUNDED) === Infinity;
};
/** The ground just behind a building line is for the houses on it, not for the yards of those round the corner. */
const LINES = FRONTS.flatMap(({ line }) => line.slice(1).map((b, i) => [line[i], b] as const));
const fronted = (p: { x: number; z: number; rotY: number }, w: number, d0: number, d1: number, own: readonly P2[]): boolean =>
  LINES.some(([[ax, az], [bx, bz]]) => {
    if (ax === own[0][0] && az === own[0][1]) return false;
    const l = Math.hypot(bx - ax, bz - az);
    for (let i = 0; i <= 4; i++) for (const u of [-w / 2, 0, w / 2]) {
      const [x, z] = at(p, d0 + ((d1 - d0) * i) / 4, u);
      const s = ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / l;
      const back = ((x - ax) * (bz - az) - (z - az) * (bx - ax)) / l;
      if (s > 0.5 && s < l - 0.5 && back > 0.2 && back < 9) return true;
    }
    return false;
  });
for (const { id, line } of FRONTS) {
  const busy = /market|high/.test(id);
  for (let i = 0; i + 1 < line.length; i++) {
    const seg = [line[i], line[i + 1]];
    const len = streetLength(seg);
    const step = 0.25;
    const open = Array.from({ length: Math.floor(len / step) }, (_, j) => clear(beside(seg, (j + 0.5) * step, 0.001), 0.2, 0.25, 6.6));
    for (let j = 0; j < open.length; j++) {
      if (!open[j]) continue;
      let e = j;
      while (e < open.length && open[e]) e++;
      const [s0, s1] = [j * step, e * step];
      j = e;
      const run = s1 - s0;
      if (run < 0.7) continue;
      const put = (s: number, w: number, gap?: Front['gap']) => {
        const p = beside(seg, s + w / 2, 0.001);
        const d = [10.5, 9.4, 8.4, 7.4, 6.5].slice(Math.floor(r() * 3)).find((v) => clear(p, w - 0.5, 0.3, v)) ?? 6.5;
        const yard = gap ? 0 : ([26, 20, 15, 11, 8, 5.5, 3.5].find((v) => clear(p, w + 0.1, d + 0.3, d + v + 0.3) && !fronted(p, w - 0.5, d, d + v, seg)) ?? 0);
        fronts.push({ id, ...p, w, d, yard, k: r(), life: life(busy), gap, ends: [], right: 0 });
      };
      if (run < 3.2) put(s0, run, 'wall');
      else {
        const cart = run > 13 && dice(0.75) ? 3 : 0;
        const n = Math.max(1, Math.round((run - cart) / 6.5));
        const shares = Array.from({ length: n }, () => between(0.78, 1.25));
        const sum = shares.reduce((a, b) => a + b, 0);
        const where = cart ? 1 + Math.floor(r() * (n - 1)) : -1;
        let s = s0;
        shares.forEach((u, m) => {
          if (m === where) { put(s, cart, 'passage'); s += cart; }
          const w = (u / sum) * (run - cart);
          put(s, w);
          s += w;
        });
      }
      // (only now is the ground taken, or a house would be kept out by its own neighbour's wall)
      for (const f of fronts) if (!f.right) {
        f.right = -1;
        const depth = f.gap === 'wall' ? 0.6 : f.d + f.yard;
        const [x, z] = at(f, depth / 2 + 0.05);
        reserve(x, z, f.w - 0.1, depth, f.rotY, FOUNDED);
      }
    }
  }
}
for (const f of fronts) {
  const [x, z] = at(f, 0, f.w / 2);
  const next = fronts.find((g) => g !== f && Math.hypot(at(g, 0, -g.w / 2)[0] - x, at(g, 0, -g.w / 2)[1] - z) < 0.1);
  const beside = (s: 1 | -1) => fronts.some((g) => g !== f && g.gap !== 'wall' && Math.hypot(at(g, 0, (-s * g.w) / 2)[0] - at(f, 0, (s * f.w) / 2)[0], at(g, 0, (-s * g.w) / 2)[1] - at(f, 0, (s * f.w) / 2)[1]) < 0.3);
  f.ends = ([-1, 1] as const).filter((s) => !beside(s));
  f.right = next && Math.abs(next.rotY - f.rotY) < 0.01 && next.yard ? next.d + next.yard : 0;
}

// ------------------------------------------------------------------ the yards behind

type Yard = 'toft' | 'court' | 'rear';
const GROUND: Record<Yard, number> = { toft: 0x877356, court: 0x8c867b, rear: 0x6e6d6b };
const CROP = [0x6d8f46, 0x7f9a4a, 0x8aa356, 0x5f7f45];
function yard(L: Layers, lie: (x: number, z: number) => number, f: Front, style: Yard, solid: (x: number, z: number, w: number, d: number) => void): void {
  const q = rng(Math.floor(f.k * 1e6) + style.length);
  const pick = <T,>(l: readonly T[]): T => l[Math.floor(q() * l.length)];
  // (a finger's breadth short of the neighbour's)
  const a = f.w / 2 - 0.08;
  const [b0, b1] = [f.d, f.d + f.yard];
  const P3 = (x: number, back: number, up: number): [number, number, number] => { const [u, v] = at(f, back, x); return [u, lie(u, v) + up, v]; };
  const top = crown(lie);
  const G3 = (x: number, back: number, up: number): [number, number, number] => { const [u, v] = at(f, back, x); return [u, top(u, v) + up, v]; };
  const local = (x: number, back: number): Fr => { const [u, v] = at(f, back, x); return frame(u, lie(u, v), v, f.rotY); };
  const paved = style === 'toft' ? Math.min(b1, b0 + 7) : b1;
  const spread = (c: number, x0: number, x1: number, z0: number, z1: number, up: number) => {
    const n = Math.max(1, Math.round((z1 - z0) / 3));
    for (let i = 0; i < n; i++) {
      const [u, v] = [z0 + ((z1 - z0) * i) / n, z0 + ((z1 - z0) * (i + 1)) / n];
      const C = L.of(tint(c, (q() - 0.5) * 0.02));
      const m = Math.max(1, Math.round((x1 - x0) / 2.6));
      for (let k = 0; k < m; k++) {
        const [s, e] = [x0 + ((x1 - x0) * k) / m, x0 + ((x1 - x0) * (k + 1)) / m];
        C.quad(G3(s, u, up), G3(e, u, up), G3(e, v, up), G3(s, v, up));
      }
    }
  };
  spread(GROUND[style], -a, a, b0 - 0.2, paved, 0.09);
  if (paved < b1) spread(0x7c8a4e, -a, a, paved, b1, 0.05);
  const fence = style === 'toft' ? (q() < 0.5 ? P.wattle : P.oakSilver) : tint(pick(BRICKS), -0.05);
  const [h, t] = style === 'toft' ? [1.25, 0.05] : [2.1, 0.12];
  const wall = (x0: number, z0: number, x1: number, z1: number) => {
    const n = Math.max(1, Math.round(Math.hypot(x1 - x0, z1 - z0) / 5));
    for (let i = 0; i < n; i++) {
      const [u0, v0, u1, v1] = [x0 + ((x1 - x0) * i) / n, z0 + ((z1 - z0) * i) / n, x0 + ((x1 - x0) * (i + 1)) / n, z0 + ((z1 - z0) * (i + 1)) / n];
      const g = local((u0 + u1) / 2, (v0 + v1) / 2);
      if (x0 === x1) L.box(fence, g, -t, t, -0.5, h, -(v1 - v0) / 2, (v1 - v0) / 2);
      else L.box(fence, g, -(u1 - u0) / 2, (u1 - u0) / 2, -0.5, h, -t, t);
    }
  };
  wall(-a + t, b0, -a + t, b1);
  wall(-a, b1 - t, a, b1 - t);
  if (f.right < b1 - 0.5) wall(a - t, Math.max(b0, f.right), a - t, b1);
  // the back range: a kitchen standing apart for fear of fire, later a brick wing against the house
  const side = f.k * 7 % 1 < 0.5 ? 1 : -1;
  const wide = Math.min(f.w * 0.5, 4.2);
  const x0 = side > 0 ? a - wide - 0.28 : -a + 0.28;
  if (f.yard > 7.5) {
    const long = Math.min(f.yard * 0.48, style === 'toft' ? 5 : 9.5);
    const from = b0 + (style === 'toft' ? 1.8 : 0);
    const g = local(x0 + wide / 2, from + long / 2);
    const [u, v] = [wide / 2, long / 2];
    const wc = style === 'toft' ? pick([P.daub, P.cob, P.limewash]) : tint(pick(BRICKS), -0.02);
    const H = style === 'toft' ? 2.1 : pick([2.9, 4.5, 4.8]);
    L.box(wc, g, -u, u, -0.6, H, -v, v);
    roof(L, g, -u, u, H, -v, v, u * (style === 'toft' ? 1.1 : 0.75), style === 'toft' ? P.thatchOld : pick([P.slate, P.tileBrown, P.tileRed]), wc, { deep: true, over: style === 'toft' ? 0.25 : 0.06, thick: style === 'toft' ? 0.26 : 0.1 });
    // its windows look across the yard
    const F: Fr = (x, up, z) => g(-side * z, up, side * x);
    door(L, F, -v * 0.5, u, style === 'toft' ? P.oakDark : pick(PAINT), 0.9, 1.9);
    for (const e of H > 4 ? [1, 3] : [1]) light(L, F, v * 0.4, e, u, 1, e > 2 ? 1 : 1.1, style === 'toft' ? P.oakDark : P.white, style === 'toft' ? 'mullion' : 'casement');
    if (style !== 'toft') chimney(L, g, side * (u - 0.4), -v * 0.2, H - 0.3, H + u * 0.75 + 0.8, wc, 1, 0.7);
    solid(...at(f, from + long / 2, x0 + wide / 2), wide, long);
    // at the bottom of the yard: a sty and beds, then a privy or a workshop, then cars
    const bottom = b1 - 1.9;
    if (style === 'toft') {
      if (f.yard > 13) for (let z = paved + 0.5; z < b1 - 4; z += 3.4) for (let x = -a + 1; x < a - 1.4; x += 1.05) {
        const c = pick(CROP);
        L.of(c).quad(P3(x, z, 0.1), P3(x + 0.35, z, 0.42), P3(x + 0.35, z + 2.6, 0.42), P3(x, z + 2.6, 0.1));
        L.of(c).quad(P3(x + 0.35, z, 0.42), P3(x + 0.7, z, 0.1), P3(x + 0.7, z + 2.6, 0.1), P3(x + 0.35, z + 2.6, 0.42));
      }
      const s = local(-side * (a - 1.5), bottom);
      L.box(P.daub, s, -1, 1, -0.5, 1.3, -1, 1);
      roof(L, s, -1, 1, 1.3, -1, 1, 0.9, P.thatchOld, P.daub, { over: 0.2, thick: 0.2 });
    } else {
      const big = f.w > 6.5 && f.yard > 17;
      const [m, l] = big ? [a - 0.35, 2.6] : [1.1, 1.1];
      const s = local(big ? 0 : -side * (a - 1.5), b1 - 0.35 - l);
      L.box(wc, s, -m, m, -0.5, big ? 3 : 2.1, -l, l);
      roof(L, s, -m, m, big ? 3 : 2.1, -l, l, big ? 1.7 : 0.7, P.slate, wc, { over: 0.1 });
      if (big) {
        L.face(pick(PAINT), s, -1.1, 1.1, 0, 2.4, l + 0.04);
        light(L, s, m * 0.65, 1, l, 1.2, 1.1, P.white, 'casement');
      } else L.face(P.doorGreen, s, -0.4, 0.4, 0, 1.8, l + 0.04);
      solid(...at(f, b1 - 0.35 - l, big ? 0 : -side * (a - 1.5)), m * 2, l * 2);
      if (style === 'court') L.box(P.oak, local(-side * (a - 0.9), b0 + 1), -0.45, 0.45, 0, 0.9, -0.45, 0.45);
    }
  }
}

// ------------------------------------------------------------------ as props

interface Piece { since: number; until: number; f: Front; what: string; draw: (L: Layers, lie: (x: number, z: number) => number, solid: (x: number, z: number, w: number, d: number, rotY: number) => void) => void }
const pieces: Piece[] = [];
const standing = (f: Front, lie: (x: number, z: number) => number, depth = f.d): Fr => frame(f.x, lie(...at(f, depth / 2)), f.z, f.rotY);
for (const f of fronts) {
  if (f.gap) {
    const phases: [string, number, number][] = [['earth', FOUNDED + 4, 1520 + Math.floor(f.k * 60)], ['timber', 1520 + Math.floor(f.k * 60), 1745 + Math.floor(f.k * 50)], ['brick', 1745 + Math.floor(f.k * 50), Infinity]];
    for (const [what, since, until] of phases)
      pieces.push({ since, until, f, what: `gap-${what}`, draw: (L, lie) => {
        const g = standing(f, lie, 1);
        const a = f.w / 2;
        if (f.gap === 'passage') {
          const top = crown(lie);
          const q = (x: number, back: number): [number, number, number] => { const [u, v] = at(f, back, x); return [u, top(u, v) + 0.12, v]; };
          for (let i = 0; i < 4; i++) L.of(what === 'brick' ? 0x85807a : 0x84755a).quad(q(-a, (f.d * i) / 4), q(a, (f.d * i) / 4), q(a, (f.d * (i + 1)) / 4), q(-a, (f.d * (i + 1)) / 4));
        }
        const brick = what === 'brick' ? tint(BRICKS[Math.floor(f.k * 5)], -0.03) : what === 'timber' ? P.limewash : P.wattle;
        if (f.gap === 'passage' && what !== 'earth') {
          const H = 5.1;
          L.box(P.oakDark, g, -a, a, 2.75, 3, -7, 0.02);
          L.box(brick, g, -a, a, 3, H, -7, 0);
          roof(L, g, -a, a, H, -7, 0, 2, P.tileBrown, brick, { over: 0.12 });
          if (what === 'timber') timbers(L, g, -a, a, 3, H, 0, P.timberBlack, 0.9, false);
          light(L, g, 0, 3.45, 0, 1, 1.15, what === 'timber' ? P.timberBlack : P.white, what === 'timber' ? 'mullion' : 'sash');
          for (const s of [-1, 1]) L.box(P.oakDark, g, s * (a - 0.12) - 0.1, s * (a - 0.12) + 0.1, 0, 2.75, -0.3, 0);
          return;
        }
        const h = what === 'earth' ? 1.9 : 2.5;
        L.box(brick, g, -a, a, -0.6, h, -0.35, -0.1);
        if (what === 'brick') L.box(P.limestone, g, -a, a, h, h + 0.1, -0.4, -0.05);
        if (a > 0.8) L.face(what === 'brick' ? PAINT[Math.floor(f.k * 6)] : P.oakDark, g, -Math.min(a - 0.3, 1.2), Math.min(a - 0.3, 1.2), 0, h - 0.3, -0.07);
      } });
    continue;
  }
  for (const s of f.life)
    pieces.push({ since: s.from, until: s.to, f, what: s.kind, draw: (L, lie, solid) => {
      house(L, standing(f, lie), s.kind, f.w, f.d, f.k);
      for (const e of f.ends) sideWall(L, standing(f, lie), s.kind, e, f.w, f.d, f.k);
      solid(...at(f, f.d / 2), f.w, f.d, f.rotY);
    } });
  // the shopfronts, on the houses that have a flat front to put them on
  const trade: [Trade, number, number][] = [['bowed', 1758, 1850], ['plate', 1850, 1930], ['chrome', 1930, 1962], ['plastic', 1962, 1996], ['painted', 1996, Infinity]];
  const shift = Math.floor((f.k * 53) % 1 * 14);
  for (const s of f.life) {
    if (s.to <= 1760 || !trades(s.kind, f.k) || [...MEDIEVAL, ...LATER_MEDIEVAL, ...TIMBER].includes(s.kind)) continue;
    for (const [t, a, b] of trade) {
      const [since, until] = [Math.max(a + shift, s.from), Math.min(b + shift, s.to)];
      if (until > since) pieces.push({ since, until, f, what: 'front', draw: (L, lie) => shopfront(L, standing(f, lie), t, f.w, f.k) });
    }
  }
  if (!f.yard) continue;
  const change = [FOUNDED + 8 + Math.floor(f.k * 30), 1700 + Math.floor(f.k * 75), 1926 + Math.floor((f.k * 29 % 1) * 40)];
  (['toft', 'court', 'rear'] as const).forEach((style, i) =>
    pieces.push({ since: change[i], until: change[i + 1] ?? Infinity, f, what: 'yard', draw: (L, lie, solid) => yard(L, lie, f, style, (x, z, w, d) => solid(x, z, w, d, f.rotY)) }));
}

/*
 * Where a plot's own house is narrower than its frontage, a wall with a door runs from it to the neighbour: for each
 * house on a building line the years of its Tudor and its Georgian fronts, which are that narrow.
 */
const NARROW: [string, number, number?][] = [['home-2', 1584, 1753], ['home-3', 1576], ['home-4', 1596], ['home-5', 1572, 1737], ['home-8', 1600, 1775], ['home-9', 1568], ['home-10', 1592, 1764], ['home-11', 1576, 1742]];
const flanks: SiteProp[] = NARROW.flatMap(([id, tudor, georgian]) => {
  const p = plots.find((q) => q.id === id)!;
  const wall = (name: string, since: number, until: number | undefined, sides: [number, number][], z: number, color: number, edge: number, paint: number): SiteProp => ({
    id: `${name}-wall-${id}`,
    since,
    ...(until ? { until } : {}),
    build(b, ground) {
      const L = new Layers();
      for (const [x0, x1] of sides) {
        const m = (x0 + x1) / 2;
        const [u, v] = at(p, -z, m);
        const f = frame(u, ground(u, v), v, p.rotY);
        const a = (x1 - x0) / 2;
        L.box(color, f, -a, a, -0.6, 2.35, -0.12, 0.1);
        L.box(edge, f, -a, a, 2.35, 2.45, -0.17, 0.15);
        if (a > 0.7) {
          L.face(edge, f, -0.62, 0.62, 0, 2.15, 0.12);
          L.face(paint, f, -0.5, 0.5, 0, 2.05, 0.14);
        }
      }
      L.add(b);
    },
  });
  return [
    wall('timber', tudor, georgian, [[-7.5, -4], [4, 7.5]], 5, P.limewash, P.tileBrown, P.oakDark),
    ...(georgian ? [wall('brick', georgian, undefined, [[-7.5, -5.9], [4.25, 7.5]], 4.7, tint(P.brickRed, -0.03), P.limestone, P.doorGreen)] : []),
  ];
});

/** The odd corners inside the blocks, which nobody laid to grass: trodden earth, then cobbles and cinders, then tarmac. */
const corners: SiteProp[] = ([['earth', FOUNDED + 30, 1785, 0x84755a], ['cobbled', 1785, 1934, 0x88837a], ['tarred', 1934, undefined, 0x74736f]] as const).map(([name, since, until, color]) => ({
  id: `paving-yards-${name}`,
  since,
  ...(until ? { until } : {}),
  build(b, ground) {
    const L = new Layers();
    const open = freeIn(since, until ?? 2026);
    const C = 1.25;
    const top = crown(ground);
    const inside = (x: number, z: number): boolean =>
      open(x, z, -0.1) && LINES.some(([[ax, az], [bx, bz]]) => {
        const l = Math.hypot(bx - ax, bz - az);
        const s = ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / l;
        const back = ((x - ax) * (bz - az) - (z - az) * (bx - ax)) / l;
        return s > -6 && s < l + 6 && back > 0 && back < 21;
      });
    for (let z = -84; z < 68; z += C)
      for (let x = -78; x < 104; ) {
        let n = 0;
        while (n < 3 && inside(x + (n + 0.5) * C, z + C / 2)) n++;
        if (!n) { x += C; continue; }
        const q = (u: number, v: number): [number, number, number] => [u, top(u, v) + 0.05, v];
        L.of(tint(color, (((x * 7 + z * 13) % 5) - 2) * 0.004)).quad(q(x, z + C), q(x + n * C, z + C), q(x + n * C, z), q(x, z));
        x += n * C;
      }
    L.add(b, true);
  },
}));

/** The years a set of houses shares: what follows on the same ground must begin in the year the last ends. */
const round = (y: number): number => (y === Infinity || y <= FOUNDED + 40 ? y : y < 1300 ? Math.round(y / 9) * 9 : Math.round(y / 5) * 5 + ((Math.round(y / 5) * 7) % 4) - 1);
/** What the shops put out at the back: dustbins, and from the early 1980s bins on wheels. */
for (const f of fronts) {
  if (f.gap || f.yard <= 7.5) continue;
  const side = f.k * 7 % 1 < 0.5 ? 1 : -1;
  for (const [since, until, wheels] of [[1932, 1982 + Math.floor(f.k * 4), false], [1982 + Math.floor(f.k * 4), Infinity, true]] as const)
    pieces.push({ since, until, f, what: 'bins', draw: (L, lie) => {
      // (as many as fit beside the back range)
      const n = Math.min(3, 1 + Math.floor((f.w - Math.min(f.w * 0.5, 4.2) - 1.75) / 0.75));
      for (let i = 0; i < n; i++) {
        const [u, v] = at(f, f.d + 0.8, -side * (f.w / 2 - 0.9 - i * 0.75));
        const g = frame(u, lie(u, v) + 0.08, v, f.rotY);
        if (wheels) L.box([0x35523d, 0x2f3336, 0x3f6f9c][(i + Math.floor(f.k * 9)) % 3], g, -0.3, 0.3, 0, 1.1, -0.35, 0.35);
        else {
          L.box(0x8f979b, g, -0.24, 0.24, 0, 0.68, -0.24, 0.24);
          L.box(0x7f878b, g, -0.27, 0.27, 0.68, 0.75, -0.27, 0.27);
        }
      }
    } });
}

/** Pieces of the same few years are one prop, so that a year changes little and the town draws quickly. */
const groups = new Map<string, Piece[]>();
for (const p of pieces) {
  if (round(p.until) <= round(p.since)) continue;
  const q = (y: number) => (y === Infinity ? 'now' : y < 1300 ? Math.round(y / 9) : Math.round(y / 5));
  const key = `${/yard|gap|front|bins/.exec(p.what)?.[0] ?? 'house'}:${q(p.since)}:${q(p.until)}`;
  const g = groups.get(key);
  if (g) g.push(p);
  else groups.set(key, [p]);
}
export const burgageProps: SiteProp[] = [...corners, ...flanks, ...[...groups.values()].map((g, i): SiteProp => ({
  id: `burgage-${/yard|gap|front|bins/.exec(g[0].what)?.[0] ?? 'house'}-${i + 1}`,
  since: round(Math.max(...g.map((p) => p.since))),
  ...(g[0].until === Infinity ? {} : { until: round(Math.max(...g.map((p) => p.until))) }),
  solid: true,
  build(b, ground) {
    const L = new Layers();
    for (const p of g) p.draw(L, ground, (x, z, w, d, rotY) => b.collider(w, d, { at: [x, 0, z], rotY }));
    L.add(b);
  },
}))];
