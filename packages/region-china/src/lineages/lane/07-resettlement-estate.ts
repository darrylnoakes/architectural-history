import { P, car, lamp, mix, tint, type Builder, type BuildingDef } from '@ah/kit';
import { boxes, patch, plane, strokes, wallRects, washing, windows, type BoxSpec, type Rect } from './shared';

/*
 * A resettlement estate of the 2000s (stands alone, 44 × 30): two identical six-storey walk-ups of
 * concrete frame and pale render under hipped roofs of tile, the front one with shops along the
 * road, the back one with a row of garages that the families use as workshops; a yard between them
 * with cars, scooters and washing, and at the east end the estate gate with its guard house.
 */

const L = 34; // block length
const D = 10; // block depth
const GF = 3.0; // ground floor (shops or garages)
const FH = 2.9; // the five floors of flats above
const UP = 5;
const H = GF + UP * FH;
const BAL = 1.15; // enclosed balconies project this far
const STAIRS = [-L / 3, 0, L / 3];
const AX = -4.0; // both blocks are centred here in x
const AZ = 8.5; // the front block, on the road
const BZ = -9.3; // the back block

interface Style {
  wall: number;
  trim: number;
  roof: number;
  frame: number;
}

/** The flats: identical in both blocks. The front (+Z) has the balconies; `yardSide` is where the doors are. */
function block(b: Builder, s: Style, ground: 'shops' | 'garages'): void {
  const zf = D / 2;
  b.box(L, H, D, s.wall);
  b.box(L + 0.06, GF, D + 0.06, mix(s.wall, s.trim, 0.5));
  b.box(L + 0.3, 0.2, D + 0.3, s.trim, { at: [0, GF - 0.1, 0] });
  b.box(L + 0.4, 0.3, D + 0.4, s.trim, { at: [0, H - 0.1, 0] });
  // the hipped roof, with a small gable over each stair on the front slope
  b.hip(L, D, 3.0, s.roof, { at: [0, H + 0.2, 0], overhang: 0.55 });
  for (const x of STAIRS) {
    b.box(2.6, 1.2, 1.4, s.wall, { at: [x, H + 0.4, zf - 1.6] });
    b.gable(2.6, 1.4, 0.9, s.roof, { at: [x, H + 1.6, zf - 1.6], ridge: 'z', overhang: 0.15, wall: s.wall, thick: 0.1 });
  }

  // ---- the front: a glazed balcony to each flat, a bedroom window beside it, air-conditioners
  const flats: number[] = [];
  for (const x of STAIRS) flats.push(x - 2.9, x + 2.9);
  const bays: BoxSpec[] = [];
  const glass: Rect[] = [];
  const mull: Rect[] = [];
  const beds: Rect[] = [];
  const ac: BoxSpec[] = [];
  const grille: Rect[] = [];
  for (const [i, x] of flats.entries()) {
    const bx = x + (i % 2 ? 0.6 : -0.6);
    bays.push([bx, GF, zf + BAL / 2, 3.4, UP * FH, BAL]);
    for (let f = 0; f < UP; f++) {
      const y = GF + f * FH;
      glass.push([bx, y + 0.95, 3.2, 1.6]);
      for (const k of [-1, 0, 1]) mull.push([bx + k * 1.06, y + 0.95, 0.06, 1.6]);
      mull.push([bx, y + 0.95 + 1.0, 3.2, 0.05]);
      const wx = x + (i % 2 ? -2.0 : 2.0);
      beds.push([wx, y + 0.9, 1.4, 1.5]);
      if (b.chance(0.55)) ac.push([wx + (i % 2 ? -1.15 : 1.15), y + 0.35, zf + 0.25, 0.8, 0.55, 0.32]);
      if (f === 0) for (let k = 0; k <= 8; k++) grille.push([bx - 1.6 + k * 0.4, y + 0.9, 0.035, 1.7]);
    }
  }
  boxes(b, bays, s.wall);
  wallRects(b, glass, P.glassDark, [0, 0, zf + BAL], '+z', 0.02);
  wallRects(b, mull, P.aluminium, [0, 0, zf + BAL], '+z', 0.035);
  wallRects(b, grille, P.stainless, [0, 0, zf + BAL], '+z', 0.12);
  boxes(b, flats.map((x, i): BoxSpec => [x + (i % 2 ? 0.6 : -0.6), GF, zf + BAL / 2, 3.5, 0.15, BAL + 0.1]), s.trim);
  windows(b, [0, 0, zf], '+z', beds, { frame: P.aluminium, glass: P.glassDark, bars: [2, 1], border: 0.06, sill: s.trim });
  boxes(b, ac, P.porcelainEnamel);

  // ---- the back: kitchen and bathroom windows, the stair windows, the stair doors
  const back: Rect[] = [];
  const stair: Rect[] = [];
  const small: Rect[] = [];
  const bac: BoxSpec[] = [];
  for (const x of STAIRS) {
    for (let f = 0; f < UP; f++) {
      const y = GF + f * FH;
      for (const k of [-1, 1]) {
        back.push([-(x + k * 3.6), y + 1.0, 1.4, 1.2]);
        small.push([-(x + k * 1.9), y + 1.4, 0.7, 0.8]);
        if (b.chance(0.35)) bac.push([x + k * 4.7, y + 0.6, -D / 2 - 0.2, 0.8, 0.55, 0.32]);
      }
      stair.push([-x, y + 1.6, 1.0, 1.1]);
    }
  }
  windows(b, [0, 0, -D / 2], '-z', back, { frame: P.aluminium, glass: P.glassDark, bars: [2, 1], border: 0.06, sill: s.trim });
  wallRects(b, small, P.glassDark, [0, 0, -D / 2], '-z', 0.02);
  windows(b, [0, 0, -D / 2], '-z', stair, { frame: P.aluminium, glass: P.glassDark, bars: [1, 2], border: 0.06 });
  boxes(b, bac, P.porcelainEnamel);
  // the ends: one window a floor and two air-conditioners
  for (const sx of [-1, 1]) {
    const ends: Rect[] = [];
    for (let f = 0; f < UP; f++) ends.push([sx * -1.5, GF + f * FH + 1.0, 1.2, 1.3]);
    windows(b, [(sx * L) / 2, 0, 0], sx > 0 ? '+x' : '-x', ends, { frame: P.aluminium, glass: P.glassDark, bars: [2, 1], border: 0.06, sill: s.trim });
  }

  // ---- the ground floor
  const doorSide = ground === 'shops' ? -1 : 1;
  for (const x of STAIRS) {
    // the stair door, a canopy and the unit's number plate
    const dz = (doorSide * D) / 2;
    b.panel(1.4, 2.3, mix(P.steel, P.castIron, 0.4), { at: [x, 0.15, dz], facing: doorSide > 0 ? '+z' : '-z', depth: 0.06 });
    b.box(2.2, 0.15, 1.1, s.trim, { at: [x, 2.55, dz + doorSide * 0.55] });
    b.box(0.5, 0.35, 0.05, P.sloganRed, { at: [x + 1.0 * doorSide, 2.1, dz + doorSide * 0.03] });
    b.box(1.8, 0.15, 1.2, P.concrete, { at: [x, 0, dz + doorSide * 0.6] });
  }
  if (ground === 'shops') {
    // shops along the road: glass fronts, roller shutters, lit signboards
    const fronts: Rect[] = [];
    const shut: Rect[] = [];
    const signs: { u: number; c: number }[] = [];
    const n = 9;
    const w = L / n;
    const cols = [P.sloganRed, P.cladBlue, P.cladYellow, P.cladGreen, P.white];
    for (let i = 0; i < n; i++) {
      const u = -L / 2 + (i + 0.5) * w;
      if (b.chance(0.25)) shut.push([u, 0.1, w - 0.4, 2.3]);
      else fronts.push([u, 0.1, w - 0.4, 2.3]);
      signs.push({ u, c: b.pick(cols) });
    }
    windows(b, [0, 0, D / 2], '+z', fronts, { frame: P.aluminium, glass: P.glassDark, bars: [3, 1], border: 0.07 });
    wallRects(b, shut, mix(P.steel, P.concrete, 0.4), [0, 0, D / 2], '+z', 0.04);
    for (const sgn of signs) {
      b.box(w - 0.3, 0.6, 0.12, sgn.c, { at: [sgn.u, 2.42, D / 2 + 0.06], glow: sgn.c !== P.white });
      strokes(b, w - 0.9, 0.42, sgn.c === P.white ? P.sloganRed : P.white, { at: [sgn.u, 2.5, D / 2 + 0.12], facing: '+z', n: 4, push: 0.01 });
    }
    // the back of the shop floor toward the yard: small high windows
    const hi: Rect[] = [];
    for (let i = 0; i < 9; i++) {
      const u = -L / 2 + (i + 0.5) * w;
      if (!STAIRS.some((x) => Math.abs(-u - x) < 1.6)) hi.push([u, 1.9, 1.2, 0.6]);
    }
    windows(b, [0, 0, -D / 2], '-z', hi, { frame: P.aluminium, glass: P.glassDark, border: 0.05 });
  } else {
    // garages under the flats, one to a household, most turned into workshops and stores
    const shut: Rect[] = [];
    const open: Rect[] = [];
    const ribs: Rect[] = [];
    for (let u = -L / 2 + 1.6; u < L / 2 - 1.4; u += 2.9) {
      if (STAIRS.some((x) => Math.abs(u - x) < 1.6)) continue;
      if (b.chance(0.35)) {
        open.push([u, 0.05, 2.4, 2.2]);
        boxes(b, [[u - 0.5, 0, D / 2 - 0.6, 1.1, 0.85, 0.6], [u + 0.7, 0, D / 2 - 1.0, 0.6, 1.4, 0.5]], b.pick([P.oak, P.cladBlue, P.steel]));
      } else {
        shut.push([u, 0.05, 2.4, 2.2]);
        for (let k = 1; k < 7; k++) ribs.push([u, 0.05 + k * 0.31, 2.4, 0.025]);
      }
    }
    wallRects(b, open, P.lacquerBlack, [0, 0, D / 2], '+z', 0.01, { glow: true });
    wallRects(b, shut, mix(P.steel, P.white, 0.3), [0, 0, D / 2], '+z', 0.04);
    wallRects(b, ribs, P.steel, [0, 0, D / 2], '+z', 0.05);
  }
}

/** An electric scooter, along local +X. */
function scooter(b: Builder, x: number, z: number, rotY: number, color: number): void {
  return b.loose(() => {
    b.group({ at: [x, 0, z], rotY }, () => {
      for (const dx of [-0.55, 0.55]) b.cyl(0.24, 0.08, P.black, { at: [dx, 0.24, -0.04], rot: [Math.PI / 2, 0, 0], segs: 8, jitter: false });
      b.box(1.1, 0.35, 0.36, color, { at: [0, 0.3, 0] });
      b.box(0.5, 0.12, 0.32, P.black, { at: [-0.2, 0.65, 0] });
      b.beam([0.5, 0.4, 0], [0.42, 1.05, 0], 0.07, 0.07, color);
      b.box(0.08, 0.05, 0.6, P.black, { at: [0.42, 1.05, 0] });
    });
  });
}

export const resettlementEstate: BuildingDef = {
  id: 'resettlement-estate',
  name: 'Resettlement estate',
  style: 'Contemporary, resettlement housing',
  date: 'c. 2006',
  summary:
    'From the 1990s the development zones spread over the fields round every Jiangnan town, and the villages in their way were pulled down. Their families were rehoused in estates built for them (anzhi xiaoqu, “resettlement estates”), usually with a flat or two for each household according to the size of the house they had lost. ' +
    'The estates went up by the thousand and look alike: six-storey walk-ups on a concrete frame, rendered pale, under the pitched tiled roofs that planners asked for, with glazed balconies, air-conditioners and steel grilles, shops along the road and, often, a garage under the flats for each household. ' +
    'The former farmers made them their own: garages became workshops, stores and rooms to let, washing went out on poles, and vegetables grew on any spare ground.',
  materials: ['reinforced concrete frame', 'brick and block infill', 'coloured render', 'clay or concrete roof tiles', 'aluminium windows', 'stainless-steel grilles'],
  lookFor: [
    { label: 'Pitched “hat” roof', note: 'A tiled roof with little gables, put on flat-roofed blocks at the planners’ wish to keep some likeness to the old houses.', at: [AX, H + 2.4, AZ] },
    { label: 'Glazed balconies and grilles', note: 'Each flat closes its balcony in aluminium and glass, and the lower floors cage theirs in stainless-steel bars against burglars.', at: [AX - L / 3 - 3.5, GF + 1.6, AZ + D / 2 + BAL + 0.1] },
    { label: 'Shops along the road', note: 'The ground floor facing the road is let as shops, under lit signboards.', at: [AX + 8.0, 2.7, AZ + D / 2 + 0.2] },
    { label: 'Garages used as workshops', note: 'Each household here got a garage; few had cars, so most became workshops, stores or rooms to let.', at: [AX - 5.0, 1.2, BZ + D / 2 + 0.3] },
    { label: 'Gate and guard house', note: 'The estate (xiaoqu) is walled, with one gate, a barrier and a guard in a little house beside it.', at: [19.6, 2.6, 12.0] },
  ],
  influences: ['industrial-park'],
  build(b) {
    const s: Style = {
      wall: b.pick([mix(P.cream, P.white, 0.4), mix(P.cream, P.pinkWash, 0.3), mix(P.white, P.cementRender, 0.25)]),
      trim: P.white,
      roof: b.pick([P.tileRed, mix(P.tileRed, P.terracotta, 0.4), P.slate]),
      frame: P.aluminium,
    };

    // ---- the ground: the pavement along the road, the yard between the blocks, the estate road
    patch(b, 43.8, 29.8, mix(P.concrete, P.paving, 0.5), [0, 0], 0.02);
    patch(b, 43.8, 1.2, P.paving, [0, AZ + D / 2 + 0.7], 0.05);
    patch(b, 7.0, 29.8, mix(P.tarmac, P.concrete, 0.3), [17.6, 0], 0.035);
    patch(b, L, AZ - BZ - D, mix(P.tarmac, P.concrete, 0.3), [AX, (AZ + BZ) / 2], 0.035);
    // strips of vegetables grown along the back fence
    patch(b, 9.0, 0.6, P.soil, [AX - 10, BZ - D / 2 - 0.35], 0.05);

    b.group({ at: [AX, 0, AZ] }, () => block(b, s, 'shops'));
    b.group({ at: [AX, 0, BZ] }, () => block(b, s, 'garages'));
    b.collider(L, D + BAL, { at: [AX, 0, AZ + BAL / 2] });
    b.collider(L, D + BAL, { at: [AX, 0, BZ + BAL / 2] });

    // ---- washing on poles out from the balconies
    const hang: [number, number, number][] = [[AX - 14.9, 2, AZ], [AX + 2.5, 4, AZ], [AX + 8.4, 1, AZ], [AX - 8.4, 3, BZ], [AX - 2.5, 1, BZ], [AX + 14.0, 2, BZ]];
    for (const [x, f, z] of hang) {
      const y = GF + f * FH + 2.65;
      washing(b, [x - 1.6, y, z + D / 2 + BAL + 0.3], [x + 1.6, y, z + D / 2 + BAL + 0.3], 5);
    }

    // ---- the yard: cars, scooters, a camphor tree
    car(b, 'modern', P.white, [AX - 9.0, 0, 0.6], Math.PI / 2);
    car(b, 'modern', P.cladGrey, [AX + 5.0, 0, 1.2], -Math.PI / 2);
    const sc = [P.cladRed, P.white, P.cladBlue, P.black, P.cladRed];
    for (let i = 0; i < 5; i++) scooter(b, AX - 15 + i * 1.0 + (i > 2 ? 9 : 0), BZ + D / 2 + BAL + 0.9, Math.PI / 2 + b.range(-0.2, 0.2), sc[i]);
    plane(b, AX + 12.0, -0.6, 6.0);
    plane(b, AX - 15.5, -0.8, 5.4);

    // ---- the gate: two pillars with the estate's name, a sliding gate, a barrier, the guard house
    const gx0 = 14.4;
    const gx1 = 21.3;
    const gz = 14.0;
    for (const x of [gx0, gx1]) {
      b.box(0.9, 2.8, 0.9, mix(P.granite, P.brickRed, 0.25), { at: [x, 0, gz] });
      b.box(1.05, 0.15, 1.05, P.granite, { at: [x, 2.8, gz] });
    }
    strokes(b, 0.5, 1.8, P.gold, { at: [gx0, 0.6, gz + 0.45], facing: '+z', n: 4, vertical: true, push: 0.01 });
    b.box(2.6, 1.4, 0.2, P.stainless, { at: [gx1 - 1.75, 0, gz] });
    b.box(0.25, 1.0, 0.25, P.cladYellow, { at: [gx0 + 0.8, 0, gz - 0.6] });
    b.box(4.2, 0.1, 0.1, P.white, { at: [gx0 + 3.0, 0.95, gz - 0.6] });
    b.group({ at: [20.4, 0, 10.8] }, () => {
      b.box(2.4, 2.6, 2.2, P.white);
      b.box(3.0, 0.2, 2.8, P.cladGrey, { at: [0, 2.6, 0] });
      wallRects(b, [[0, 1.0, 2.0, 1.2]], P.glassDark, [0, 0, 1.1], '+z', 0.02);
      wallRects(b, [[0, 1.0, 1.8, 1.2]], P.glassDark, [-1.2, 0, 0], '-x', 0.02);
      b.panel(0.8, 2.0, P.cladGrey, { at: [0.3, 0.05, -1.1], facing: '-z', depth: 0.04 });
    });
    lamp(b, 'modern', [15.0, 0, 8.4], -Math.PI / 2);
    lamp(b, 'modern', [AX - 10.0, 0, 1.4], 0);
    // the estate's railing along the east edge
    const rail: BoxSpec[] = [];
    for (let z = -14.6; z < 13.0; z += 2.5) rail.push([21.8, 0, z, 0.08, 1.6, 0.08]);
    rail.push([21.8, 1.45, -0.8, 0.06, 0.06, 27.6]);
    rail.push([21.8, 0.3, -0.8, 0.06, 0.06, 27.6]);
    boxes(b, rail, P.castIron);
  },
};
