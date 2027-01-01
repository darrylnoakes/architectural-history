import { P, entablatureSize, orderSize, pitchRise, tint, type Builder, type Vec3 } from '@ah/kit';

/*
 * Helpers for the temple, and above all the Doric temple itself, which four of the eight stages show
 * (new, repaired by the Romans, quarried, and as seven columns). It is one model with one set of numbers:
 * every stage asks the functions below for the parts that are still there.
 *
 * Directions: the front (+Z) is the east. Then +X is the north and -X the south, and the seven columns
 * that stand today are at the back (-Z), the western end, and round its -X corner.
 */

export const Q = { jitter: false as const };
/** The dark of an opening: not a glazing colour, which would light up at night. */
export const SHADE = 0x3d342c;
/** Old ash of burnt offerings. */
export const ASH = 0x8e8a82;

/** A box between two corners. */
export function bx(b: Builder, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, color: number): void {
  b.box(Math.abs(x1 - x0), y1 - y0, Math.abs(z1 - z0), color, { at: [(x0 + x1) / 2, y0, (z0 + z1) / 2], ...Q });
}

export interface Door { at: number; w: number; h: number; sill?: number }

/**
 * A straight wall with doors, along x (`axis: 'x'`, standing at z = `on`) or along z. It is stone up to
 * `foot` and `color` above that.
 */
export function wall(b: Builder, axis: 'x' | 'z', on: number, from: number, to: number, y: number, h: number, t: number, color: number, o: { doors?: Door[]; foot?: number; footColor?: number } = {}): void {
  const put = (a: number, c: number, y0: number, y1: number) => {
    if (c - a < 0.01 || y1 - y0 < 0.01) return;
    const cut = o.foot ? Math.min(y1, Math.max(y0, y + o.foot)) : y0;
    const piece = (lo: number, hi: number, k: number, grow: number) => {
      if (hi - lo < 0.01) return;
      if (axis === 'x') bx(b, a, c, lo, hi, on - t / 2 - grow, on + t / 2 + grow, k);
      else bx(b, on - t / 2 - grow, on + t / 2 + grow, lo, hi, a, c, k);
    };
    piece(y0, cut, o.footColor ?? P.rubble, 0.03);
    piece(cut, y1, color, 0);
  };
  let p = from;
  for (const d of [...(o.doors ?? [])].sort((m, n) => m.at - n.at)) {
    const a = d.at - d.w / 2, c = d.at + d.w / 2, s = d.sill ?? 0;
    put(p, a, y, y + h);
    put(a, c, y, y + Math.min(s, h));
    put(a, c, y + s + d.h, y + h);
    p = c;
  }
  put(p, to, y, y + h);
}

/** A jar of offerings or a cup: a small turned pot. */
export function pot(b: Builder, at: Vec3, h: number, color: number): void {
  return b.loose(() => {
    b.lathe([[h * 0.18, 0], [h * 0.38, h * 0.42], [h * 0.16, h * 0.8], [h * 0.24, h]], color, { at, segs: 7, ...Q });
  });
}

/** A vessel set up in the open on a base, as a gift: it stands with the sanctuary. */
export function votive(b: Builder, at: Vec3, h: number, color: number): void {
  return b.lasting(() => {
    b.lathe([[h * 0.18, 0], [h * 0.38, h * 0.42], [h * 0.16, h * 0.8], [h * 0.24, h]], color, { at, segs: 7, ...Q });
  });
}

/** Squared blocks lying about: [x, z, length, turn]. */
export function blocks(b: Builder, list: [number, number, number, number][], y: number, color: number, size = 0.55): void {
  list.forEach(([x, z, l, r], i) => b.box(l, size, size * 1.15, tint(color, ((i % 3) - 1) * 0.03), { at: [x, y, z], rotY: r, ...Q }));
}

/** A drum of a column lying on its side. */
export function drum(b: Builder, at: Vec3, r: number, len: number, rotY: number, color: number): void {
  return b.lasting(() => {
    b.group({ at, rotY }, () => b.log(r, len, color, { segs: 12, ...Q }));
  });
}

// ---------------------------------------------------------------- the Doric temple

/** Stylobate 21.5 x 53.8 m; columns 7.25 m; four steps. The temple stands a little west of the middle of the plot, for the altar. */
export const ZC = -2.3, SW = 21.5, SL = 53.8, RISE = 0.36, TREAD = 0.4, FL = RISE * 4, H = 7.25;
/** Centres of the columns: the bays at the corners are narrower. */
export const XS = [-9.82, -6.045, -2.015, 2.015, 6.045, 9.82];
export const ZS = [-25.94, ...Array.from({ length: 13 }, (_, i) => -22.44 + i * 3.74), 25.94];
export const SZ = orderSize(H, { age: 'archaic' });
export const EH = SZ.entablature, E = entablatureSize(EH), TB = SZ.top * 2;
/** Level of the ceiling beams (top of the columns) and of the roof. */
export const YC = FL + H, YR = YC + EH;
/** Outside of the hall's long walls, their thickness, and the lines of the cross walls (temple coordinates). */
const CX = 5.9, CT = 1, CZ1 = 20.2, DOOR_E = 15.2, MID = -4.6, DOOR_W = -14.4, CZ0 = -20.2;
/** The two rows of columns inside each room: x, and z in the eastern and the western room. */
const IX = 2.5, IZE = [-1.2, 2.7, 6.6, 10.5], IZW = [-11, -7.8];

/** Does a column stand? i counts from the south (-X) corner, k from the west (-Z) end. */
export type Stands = (i: number, k: number) => boolean;
/** The seven columns of today: five of the west front, and two more of the south side. */
export const seven: Stands = (i, k) => (k === 0 && i <= 4) || (i === 0 && k <= 2);
/** The eleven outer columns the travellers of the 1600s counted. Which eleven is partly a guess. */
export const eleven: Stands = (i, k) => (k === 0 && i <= 4) || (i === 0 && k <= 6);

/** Four steps with the floor on top, whole. */
export function steps(b: Builder, color: number): void {
  for (let i = 0; i < 4; i++) {
    const g = (3 - i) * TREAD * 2;
    b.box(SW + g, RISE, SL + g, tint(color, i % 2 ? 0 : -0.035), { at: [0, i * RISE, ZC], ...Q });
  }
}

/** The outer columns. `near` are drawn with twelve sides, one with true flutes, the rest with eight. */
export function peristyle(b: Builder, color: number, o: { stands?: Stands; near?: Stands; show?: [number, number]; cap?: number; seed?: number } = {}): void {
  XS.forEach((x, i) => ZS.forEach((z, k) => {
    if (i > 0 && i < 5 && k > 0 && k < ZS.length - 1) return;
    if (o.stands && !o.stands(i, k)) return;
    const show = o.show && o.show[0] === i && o.show[1] === k;
    b.orderColumn(SZ.r, H, color, { at: [x, FL, ZC + z], age: 'archaic', entasis: 0, cap: o.cap, detail: show ? 'high' : o.near?.(i, k) ? 'normal' : 'low', seed: i * 17 + k + (o.seed ?? 0) });
  }));
}

/** The beam, frieze and cornice, with or without the north (+X) side, which the opened view leaves off. */
export function beams(b: Builder, color: number, open: boolean): void {
  b.entablature(XS, EH, color, { at: [0, YC, ZC], zs: ZS, t: TB, only: open ? ['+z', '-z', '-x'] : undefined, ...Q });
}

const span = XS[5] * 2 + TB + E.out * 2, len = ZS[14] * 2 + TB + E.out * 2;
export const RH = pitchRise(span, 13);

/** Gables and tiles. Opened, only the southern slope is drawn, and the roof timbers over the hall. */
export function roof(b: Builder, stone: number, tile: number, open: boolean, o: { ornaments?: 'palmette' | 'disc' | 'none'; ornament?: number; antefixes?: boolean; field?: number } = {}): void {
  for (const s of [1, -1] as const) b.pediment(span, RH, stone, { at: [0, YR, ZC + s * (len / 2 - 0.5)], facing: s > 0 ? '+z' : '-z', d: 0.5, out: 0.5, field: o.field, ornaments: o.ornaments ?? 'none', ornament: o.ornament, ...Q });
  const cover = { antefixes: o.antefixes ?? false, wall: false as const, overhang: 0.06, ...Q };
  if (!open) b.tileRoof(span, len - 1, RH, tile, { at: [0, YR, ZC], ridge: 'z', ...cover });
  else {
    b.tileRoof(span / 2, len - 1, RH, tile, { at: [-span / 4, YR, ZC], form: 'shed', high: '+x', ...cover });
    for (let i = 0; i < 6; i++) { // beams across the hall, a prop on each, and the ridge
      const z = ZC - 16 + i * 6.4;
      b.box(CX * 2, 0.45, 0.4, P.oak, { at: [0, YR - 0.6, z], ...Q });
      b.box(0.35, RH - 0.3, 0.35, P.oak, { at: [0, YR - 0.15, z], ...Q });
      b.beam([CX + 4, YR + RH * 0.05, z], [0, YR + RH - 0.12, z], 0.24, 0.28, P.oak, Q);
    }
    b.box(0.4, 0.4, CZ1 - CZ0, P.oak, { at: [0, YR + RH - 0.42, ZC], ...Q });
  }
}

/** The hall: a porch at each end and two rooms back to back. Opened, its north wall is cut down. */
export function hall(b: Builder, color: number, open: boolean, o: { inner?: boolean; door?: number } = {}): void {
  const top = H + EH * 0.55, y = FL, z = (v: number) => ZC + v, low = open ? 1.1 : top;
  const inner = tint(color, -0.04);
  bx(b, -CX, -CX + CT, y, y + top, z(CZ0), z(CZ1), color);
  if (open) { // the north wall whole at the two porches only
    bx(b, CX - CT, CX, y, y + low, z(CZ0 + 2), z(CZ1 - 2), color);
    for (const s of [1, -1]) bx(b, CX - CT, CX, y, y + top, z(s * (CZ1 - 2)), z(s * CZ1), color);
  } else bx(b, CX - CT, CX, y, y + top, z(CZ0), z(CZ1), color);
  const ends = CX - CT;
  for (const v of [DOOR_E, DOOR_W]) wall(b, 'x', z(v), -ends, ends, y, top, 0.8, inner, { doors: [{ at: 0, w: 2.6, h: 5 }] });
  wall(b, 'x', z(MID), -ends, ends, y, open ? 4.6 : top, 0.8, inner);
  // the leaves of the two doors, standing open into the rooms
  for (const [v, s] of [[DOOR_E, -1], [DOOR_W, 1]] as const) for (const e of [1, -1]) bx(b, e * 1.3 - 0.06, e * 1.3 + 0.06, y, y + 4.9, z(v + s * 0.4), z(v + s * 1.7), o.door ?? P.oakDark);
  // the porch columns, and the beam over them
  for (const s of [1, -1]) {
    for (const x of [-1.95, 1.95]) b.orderColumn(SZ.r * 0.92, H, color, { at: [x, y, z(s * (CZ1 - 0.75))], age: 'archaic', entasis: 0, detail: 'low', seed: 5 });
    bx(b, -ends, ends, YC, y + top, z(s * (CZ1 - 0.75)) - 0.5, z(s * (CZ1 - 0.75)) + 0.5, color);
  }
  if (o.inner) for (const x of [-IX, IX]) for (const v of [...IZE, ...IZW]) {
    // two tiers: a tall column and a shorter one on a stone beam. The upper tier is left off on the open side.
    b.orderColumn(0.62, 5.2, color, { at: [x, y, z(v)], age: 'archaic', entasis: 0, detail: 'low', seed: 9 });
  }
  if (o.inner) for (const x of open ? [-IX] : [-IX, IX]) {
    bx(b, x - 0.42, x + 0.42, y + 5.2, y + 5.8, z(MID + 0.4), z(DOOR_E - 0.4), color);
    bx(b, x - 0.42, x + 0.42, y + 5.2, y + 5.8, z(DOOR_W + 0.4), z(MID - 0.4), color);
    for (const v of [...IZE, ...IZW]) b.orderColumn(0.4, top - 5.8, color, { at: [x, y + 5.8, z(v)], age: 'archaic', entasis: 0, detail: 'low', seed: 9 });
  }
}
export const ROOM_E = ZC + (DOOR_E + MID) / 2, ROOM_W = ZC + (DOOR_W + MID) / 2, WALL_MID = ZC + MID;

/** A long altar for burnt offerings, along the front of the temple, with a step for the priest on its west side. */
export function altar(b: Builder, stone: number, state: 'whole' | 'robbed'): void {
  return b.lasting(() => {
    const z = 29.1;
    b.box(9, 0.22, 2.6, tint(stone, -0.05), { at: [0, 0, z], ...Q });
    if (state === 'whole') {
      b.box(8.2, 0.85, 1.2, stone, { at: [0, 0.22, z + 0.35], ...Q });
      b.box(8.5, 0.16, 1.45, tint(stone, 0.04), { at: [0, 1.07, z + 0.35], ...Q });
      b.box(7.4, 0.24, 0.7, tint(stone, -0.03), { at: [0, 0.22, z - 0.75], ...Q });
      b.box(5.6, 0.1, 0.9, ASH, { at: [0, 1.23, z + 0.35], ...Q });
    } else {
      b.box(3.1, 0.5, 1.2, stone, { at: [-2.4, 0.22, z + 0.35], ...Q });
      blocks(b, [[1.6, z + 0.2, 1.2, 0.3], [3.4, z - 0.3, 1, -0.5]], 0.22, stone);
    }
  });
}

// ---------------------------------------------------------------- the temple as a ruin

/** Half the width and length of the lowest step. */
const BX = SW / 2 + TREAD * 3, BZ = SL / 2 + TREAD * 3;

/**
 * The hill where the temple was taken away: bare rock, cut in long beds for the walls and the rows of columns,
 * with the four steps left only under the columns that stand (k = 0 to `south` along the south side).
 */
export function ruinedFloor(b: Builder, color: number, south: number, o: { beds?: boolean; grass?: number } = {}): void {
  const rock = o.grass ?? tint(P.porosStone, -0.1), bed = tint(P.porosStone, -0.2), y0 = 0.14, y1 = 0.42;
  bx(b, -BX, BX, 0, y0, ZC - BZ, ZC + BZ, bed);
  // the rock left standing between the beds: a ring under the walk, and the floors of the two rooms and porches
  const ox = XS[5] - 1.15, oz = ZS[14] - 1.15, ix = CX + 0.3, iz = CZ1 + 0.3;
  for (const s of [1, -1]) {
    bx(b, s * ix, s * ox, y0, y1, ZC - oz, ZC + oz, rock);
    bx(b, -ix, ix, y0, y1, ZC + s * iz, ZC + s * oz, rock);
  }
  const f = CX - CT - 0.3, room = (a: number, c: number) => bx(b, -f, f, y0, y1, ZC + a + 0.6, ZC + c - 0.6, rock);
  room(CZ0 - 0.6, DOOR_W); room(DOOR_W, MID); room(MID, DOOR_E); room(DOOR_E, CZ1 + 0.6);
  // the levelled beds, one for each lost column
  if (o.beds !== false) XS.forEach((x, i) => ZS.forEach((z, k) => {
    if ((i > 0 && i < 5 && k > 0 && k < 14) || (k === 0 && i <= 4) || (i === 0 && k <= south + 1)) return;
    b.box(1.95, 0.09, 1.95, tint(P.porosStone, -0.04), { at: [x, y0, ZC + z], ...Q });
  }));
  // the steps that are left: along the west front and up the south side
  const e = ZC + ZS[south] + 1.2;
  for (let i = 0; i < 4; i++) {
    const g = (3 - i) * TREAD, c = tint(color, i % 2 ? 0 : -0.04), x1 = XS[4] + 1.5 + g * 0.6;
    bx(b, -SW / 2 - g, x1, i * RISE, (i + 1) * RISE, ZC - SL / 2 - g, ZC - SL / 2 + 2 + g * 0.3, c);
    bx(b, -SW / 2 - g, -SW / 2 + 2 + g * 0.3, i * RISE, (i + 1) * RISE, ZC - SL / 2 + 2 + g * 0.3, e + g * 0.6, c);
  }
}

/**
 * One beam block (architrave) from column to column. `west` blocks lie between columns i and i + 1 of the west front,
 * `south` ones between k and k + 1 of the south side.
 */
export function beamBlocks(b: Builder, color: number, west: number[], south: number[]): void {
  const h = E.architrave, t = TB * 0.92;
  for (const i of west) b.box(XS[i + 1] - XS[i] - 0.05, h, t, tint(color, i % 2 ? 0.03 : -0.02), { at: [(XS[i] + XS[i + 1]) / 2, YC, ZC + ZS[0]], ...Q });
  for (const k of south) {
    const a = ZS[k] + (k === 0 ? t / 2 + 0.02 : 0), c = ZS[k + 1];
    b.box(t, h, c - a - 0.05, tint(color, k % 2 ? 0.02 : -0.03), { at: [XS[0], YC, ZC + (a + c) / 2], ...Q });
  }
}

