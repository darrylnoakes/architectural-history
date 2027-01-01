import { P, tint, type Builder, type Vec3 } from '@ah/kit';
import { sash } from '../lineages/home/shared';

/*
 * The farmstead out in the enclosed fields, from 1790 to today. Three stages share the farmhouse,
 * the threshing barn, the pond and the roadside hedge: each is built here by one function, with
 * fixed numbers and `jitter: false`, so that in the town they stand still while the yard round them
 * is rebuilt. Each stage calls `farmhouse` and then `barn` first, so their colour picks agree.
 *
 * Footprint 46 by 38 m: x -23..23, z -19..19, the road along the front (+Z).
 */

const J = { jitter: false } as const;

/** The farmhouse: three bays, two storeys, a hipped roof, facing the road. */
export const HOUSE = { x: -11.5, z: 12.5, w: 10.8, d: 8, eaves: 6 };
/** The threshing barn across the back of the yard, its cart doors in a porch facing the house. */
export const BARN = { x: -2.5, z: -13.5, l: 22, d: 8, h: 5.2, rise: 4.6, porchW: 6, porchD: 2.5 };
/** The farm track runs from the road to the barn doors along x = TRACK. */
export const TRACK = -2.5;
/** The pond by the road. */
export const POND = { x: 17.5, z: 14.2, r: 3.8 };
/** The roadside hedge line. */
export const ROAD_Z = 18.5;

const houseFront = HOUSE.z + HOUSE.d / 2;
const barnFront = BARN.z + BARN.d / 2;
/** z of the face of the barn's cart doors (the front of the porch). */
export const BARN_DOORS_Z = barnFront + BARN.porchD;

/** The Georgian farmhouse of 1790, kept unaltered in every later stage. */
export function farmhouse(b: Builder): void {
  const { x: hx, z: hz, w: W, d: D, eaves: H } = HOUSE;
  const brick = b.pick([P.brickRed, tint(P.brickRed, 0.03), tint(P.brickOrange, -0.03)]);
  const tile = b.pick([P.tileRed, P.tileBrown, tint(P.tileRed, -0.04)]);
  const door = b.pick([P.doorGreen, P.doorBlack, P.doorBlue]);
  const zf = houseFront;
  const zb = hz - D / 2;
  const plinth = 0.35;
  const f1 = 3.2;
  const arch = tint(brick, 0.07);

  // brick box on a darker plinth, a plain band at the first floor and a white eaves cornice
  b.box(W + 0.14, plinth, D + 0.14, tint(brick, -0.1), { at: [hx, 0, hz], ...J });
  b.box(W, H, D, brick, { at: [hx, 0, hz], ...J });
  b.box(W + 0.08, 0.16, D + 0.08, tint(brick, -0.06), { at: [hx, f1 - 0.12, hz], ...J });
  b.box(W + 0.36, 0.22, D + 0.36, P.white, { at: [hx, H - 0.22, hz], ...J });
  // hipped roof of plain tiles, a stack at each end of the short ridge
  b.hip(W, D, 3.0, tile, { at: [hx, H, hz], overhang: 0.35, ...J });
  for (const s of [-1, 1]) {
    const cx = hx + s * 1.4;
    b.box(0.95, 2.3, 0.62, brick, { at: [cx, H + 1.6, hz], ...J });
    b.box(1.09, 0.14, 0.76, tint(brick, -0.08), { at: [cx, H + 3.86, hz], ...J });
    for (const px of [-0.22, 0.22]) b.cyl(0.11, 0.4, P.terracotta, { at: [cx + px, H + 4.0, hz], rTop: 0.09, segs: 6, ...J });
  }

  // front: three bays, a central door under a pedimented doorcase, sashes with gauged brick arches
  const bays = [-3.2, 0, 3.2];
  for (const bx of bays) {
    if (bx !== 0) {
      sash(b, 1.15, 1.8, [hx + bx, plinth + 0.6, zf], '+z', [3, 4]);
      b.panel(1.45, 0.3, arch, { at: [hx + bx, plinth + 2.4, zf], facing: '+z', depth: 0.03 });
      b.box(1.35, 0.08, 0.14, P.limestone, { at: [hx + bx, plinth + 0.54, zf + 0.05], ...J });
    }
    sash(b, 1.15, 1.6, [hx + bx, f1 + 0.45, zf], '+z', [3, 4]);
    b.panel(1.45, 0.3, arch, { at: [hx + bx, f1 + 2.05, zf], facing: '+z', depth: 0.03 });
  }
  b.stairs(1.8, plinth, 0.7, 2, P.limestone, { at: [hx, 0, zf + 0.35] });
  b.panel(1.0, 2.2, door, { at: [hx, plinth, zf], facing: '+z' });
  for (const y of [0.25, 1.05]) {
    for (const s of [-1, 1]) b.panel(0.34, 0.65, tint(door, 0.06), { at: [hx + s * 0.22, plinth + y, zf + 0.06], facing: '+z', depth: 0.02 });
  }
  b.window(1.0, 0.42, { at: [hx, plinth + 2.24, zf], facing: '+z', bars: [3, 1] });
  for (const s of [-1, 1]) b.box(0.2, 2.75, 0.12, P.white, { at: [hx + s * 0.7, plinth, zf + 0.06], ...J });
  b.box(1.7, 0.2, 0.28, P.white, { at: [hx, plinth + 2.75, zf + 0.12], ...J });
  b.extrude([[-0.85, 0], [0.85, 0], [0, 0.4]], 0.28, P.white, { at: [hx, plinth + 2.95, zf + 0.12], ...J });

  // sides: a window to each floor, lighting the front rooms
  for (const s of [-1, 1]) {
    const f = s > 0 ? '+x' : '-x';
    sash(b, 1.05, 1.7, [hx + s * W / 2, plinth + 0.65, hz + 1.8], f, [3, 2]);
    sash(b, 1.05, 1.5, [hx + s * W / 2, f1 + 0.5, hz + 1.8], f, [3, 2]);
  }

  // back, to the yard: kitchen door, a tall stair window over it, plain sashes
  b.panel(0.95, 2.1, P.doorBlack, { at: [hx, plinth, zb], facing: '-z' });
  b.box(1.4, 0.12, 0.5, P.white, { at: [hx, plinth + 2.2, zb - 0.25], ...J });
  sash(b, 1.1, 2.0, [hx, 2.95, zb], '-z', [2, 3], { shape: 'round' });
  for (const s of [-1, 1]) {
    sash(b, 1.1, 1.6, [hx + s * 3.2, plinth + 0.7, zb], '-z', [3, 2]);
    sash(b, 1.1, 1.45, [hx + s * 3.2, f1 + 0.5, zb], '-z', [3, 2]);
  }
  b.stairs(1.2, plinth, 0.45, 1, P.limestone, { at: [hx, 0, zb - 0.22], rotY: Math.PI });

  // front garden: a path to the gate in a low wall on the road
  const zg = ROAD_Z;
  b.box(1.3, 0.03, zg - zf - 0.7, P.gravel, { at: [hx, 0, (zf + 0.7 + zg) / 2], ...J });
  for (const s of [-1, 1]) {
    const x0 = hx + s * 0.95;
    const x1 = hx + s * (W / 2);
    b.box(Math.abs(x1 - x0), 0.85, 0.3, brick, { at: [(x0 + x1) / 2, 0, zg], ...J });
    b.box(Math.abs(x1 - x0) + 0.06, 0.1, 0.4, P.limestone, { at: [(x0 + x1) / 2, 0.85, zg], ...J });
    b.box(0.3, 0.85, zg - zf, brick, { at: [x1 - s * 0.15, 0, (zf + zg) / 2], ...J });
    b.box(0.45, 1.35, 0.45, brick, { at: [x0, 0, zg], ...J });
    b.pyramid(0.55, 0.55, 0.28, P.limestone, { at: [x0, 1.35, zg], ...J });
  }
  for (const x of [-0.6, -0.2, 0.2, 0.6]) b.box(0.07, 0.95, 0.05, P.white, { at: [hx + x, 0.05, zg], ...J });
  b.box(1.4, 0.08, 0.06, P.white, { at: [hx, 0.75, zg], ...J });
  b.box(1.4, 0.08, 0.06, P.white, { at: [hx, 0.25, zg], ...J });
}

/** The threshing barn of 1790, kept in every later stage. */
export function barn(b: Builder): void {
  const { x: bx, z: bz, l: L, d: D, h: H, rise, porchW: PW, porchD: PD } = BARN;
  const brick = b.pick([P.brickRed, tint(P.brickOrange, -0.04), tint(P.brickRed, -0.05)]);
  const tile = b.pick([P.tileRed, tint(P.tileRed, -0.05), P.tileBrown]);
  const zb = bz - D / 2;
  const pier = tint(brick, -0.04);

  b.box(L + 0.14, 0.45, D + 0.14, tint(brick, -0.12), { at: [bx, 0, bz], ...J });
  b.box(L, H, D, brick, { at: [bx, 0, bz], ...J });
  b.gable(L, D, rise, tile, { at: [bx, H, bz], overhang: 0.3, wall: brick, thick: 0.18, ...J });

  // the porch (midstrey) over the threshing floor, its roof running back into the main roof
  const slope = rise / (D / 2);
  const pr = (PW / 2) * slope;
  const zEnd = bz + (rise - pr) / slope;
  b.box(PW, H, PD + 0.2, brick, { at: [bx, 0, barnFront + PD / 2 - 0.1], ...J });
  b.box(PW + 0.14, 0.45, PD, tint(brick, -0.12), { at: [bx, 0, barnFront + PD / 2 + 0.07], ...J });
  const zs = BARN_DOORS_Z;
  b.gable(PW, zs - zEnd, pr, tile, { at: [bx, H, (zs + zEnd) / 2], ridge: 'z', overhang: 0.3, wall: brick, thick: 0.18, ...J });

  // brick piers marking the five bays, and diamond patterns of breathers to air the corn
  const bayX = [-8.8, -4.4, 4.4, 8.8];
  for (const x of [-11, -6.6, -2.2, 2.2, 6.6, 11]) {
    const px = bx + Math.max(-L / 2 + 0.22, Math.min(L / 2 - 0.22, x));
    if (Math.abs(x) > 3.3) b.box(0.45, H - 0.2, 0.16, pier, { at: [px, 0, barnFront + 0.08], ...J });
    b.box(0.45, H - 0.2, 0.16, pier, { at: [px, 0, zb - 0.08], ...J });
  }
  const diamond: [number, number][] = [[0, 0.42], [-0.42, 0], [0, 0], [0.42, 0], [0, -0.42]];
  for (const x of bayX) {
    for (const [dx, dy] of diamond) {
      b.panel(0.13, 0.13, P.timberBlack, { at: [bx + x + dx, 3.2 + dy, barnFront], facing: '+z', depth: 0.03 });
      b.panel(0.13, 0.13, P.timberBlack, { at: [bx + x + dx, 3.2 + dy, zb], facing: '-z', depth: 0.03 });
    }
  }
  // owl holes high in the gable ends, and a row of breathers below
  for (const s of [-1, 1]) {
    const f = s > 0 ? '+x' : '-x';
    b.panel(0.45, 0.45, P.timberBlack, { at: [bx + s * L / 2, H + rise - 1.5, bz], facing: f, shape: 'circle', depth: 0.03 });
    for (const z of [-2.2, -0.8, 0.8, 2.2]) b.panel(0.13, 0.13, P.timberBlack, { at: [bx + s * L / 2, 3.4, bz + z], facing: f, depth: 0.03 });
  }
}

/**
 * The barn's doors: tall cart doors in the porch, smaller winnowing doors opposite. Converted
 * (2011 on), the openings are glazed, the roof gets rooflights and the gable a window and a flue.
 */
export function barnDoors(b: Builder, converted: boolean): void {
  const { x: bx, z: bz, l: L, d: D, h: H, rise } = BARN;
  const zb = bz - D / 2;
  const zs = BARN_DOORS_Z;
  if (!converted) {
    b.panel(4.2, 4.6, P.oakDark, { at: [bx, 0.05, zs], facing: '+z', depth: 0.08 });
    b.panel(0.08, 4.5, P.timberBlack, { at: [bx, 0.05, zs], facing: '+z', depth: 0.12 });
    for (const y of [0.6, 2.2, 3.8]) b.panel(4.0, 0.16, tint(P.oakDark, -0.05), { at: [bx, y, zs], facing: '+z', depth: 0.12 });
    b.panel(3.4, 3.6, P.oakDark, { at: [bx, 0.05, zb], facing: '-z', depth: 0.08 });
    b.panel(0.08, 3.5, P.timberBlack, { at: [bx, 0.05, zb], facing: '-z', depth: 0.12 });
    for (const y of [0.5, 2.6]) b.panel(3.2, 0.16, tint(P.oakDark, -0.05), { at: [bx, y, zb], facing: '-z', depth: 0.12 });
    return;
  }
  b.window(4.2, 4.6, { at: [bx, 0.05, zs], facing: '+z', frame: P.timberBlack, bars: [3, 2], border: 0.12 });
  b.window(3.4, 3.6, { at: [bx, 0.05, zb], facing: '-z', frame: P.timberBlack, bars: [3, 2], border: 0.12 });
  // conservation rooflights, two to each slope, set flush in the tiles
  const pitch = Math.atan2(rise, D / 2);
  const t = (0.18 * Math.hypot(D / 2, rise)) / (D / 2);
  for (const s of [-1, 1]) {
    for (const x of [-7.5, 6.0]) {
      const dz = 2.0;
      const y = H + t + rise * (1 - dz / (D / 2));
      b.box(0.8, 0.05, 1.1, P.glassDark, { at: [bx + x, y - 0.02, bz + s * dz], rot: [s * pitch, 0, 0], ...J });
    }
  }
  // a window in the east gable and a steel flue for the stove
  b.window(1.2, 1.6, { at: [bx + L / 2, 1.0, bz - 1.6], facing: '+x', frame: P.timberBlack, bars: [2, 1] });
  b.window(1.2, 1.6, { at: [bx + L / 2, 1.0, bz + 1.6], facing: '+x', frame: P.timberBlack, bars: [2, 1] });
  b.cyl(0.13, 1.6, P.steel, { at: [bx - 7.0, H + rise * 0.5, bz - 2.0], segs: 8, ...J });
  b.cyl(0.2, 0.12, P.steel, { at: [bx - 7.0, H + rise * 0.5 + 1.6, bz - 2.0], segs: 8, ...J });
}

/** The farm pond, dug out of the ground, with reeds round its edge. */
export function pond(b: Builder): void {
  const { x, z, r } = POND;
  const pts: [number, number][] = [];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    pts.push([x + r * Math.sin(a), z + r * Math.cos(a)]);
  }
  b.dig(pts, 1.0, { slope: 1.5, color: P.mud });
  b.cyl(r - 1.05, 0.04, P.water, { at: [x, -0.62, z], segs: 8, mat: 'glass', ...J });
  b.lasting(() => {
    for (const a of [0.4, 0.9, 1.5, 3.6, 4.1, 5.5]) {
      const rr = r - 0.75;
      b.cone(0.18, 1.1, P.reed, { at: [x + rr * Math.sin(a), -0.45, z + rr * Math.cos(a)], segs: 5, ...J });
    }
  });
}

/** The hedge along the road, with gaps for the garden wall and the farm track. */
export function roadHedge(b: Builder): void {
  return b.lasting(() => {
    const runs: [number, number][] = [
      [-23, HOUSE.x - HOUSE.w / 2 - 0.1],
      [HOUSE.x + HOUSE.w / 2 + 0.1, TRACK - 1.8],
      [TRACK + 1.8, 23],
    ];
    for (const [x0, x1] of runs) b.box(x1 - x0, 1.45, 0.9, P.hedge, { at: [(x0 + x1) / 2, 0, ROAD_Z], ...J });
  });
}

/** A hedge of hawthorn (quickthorn), the enclosure fence, between two points along X or Z. */
export function quickset(b: Builder, x0: number, z0: number, x1: number, z1: number): void {
  return b.lasting(() => {
    const len = Math.hypot(x1 - x0, z1 - z0);
    b.group({ at: [(x0 + x1) / 2, 0, (z0 + z1) / 2], rotY: Math.atan2(x1 - x0, z1 - z0) }, () => {
      b.box(0.85, 1.4, len, tint(P.hedge, 0.02));
    });
  });
}

/** A five-bar field gate, closed, between two posts `w` apart, centred on `at`, along X then turned. */
export function fieldGate(b: Builder, at: Vec3, w: number, rotY = 0, color: number = P.oakSilver): void {
  b.group({ at, rotY }, () => {
    for (const s of [-1, 1]) b.box(0.2, 1.4, 0.2, P.oak, { at: [s * (w / 2 + 0.1), 0, 0] });
    for (let i = 0; i < 5; i++) b.box(w, 0.08, 0.06, color, { at: [0, 0.25 + i * 0.24, 0] });
    b.beam([-w / 2 + 0.1, 0.25, 0], [w / 2 - 0.1, 1.2, 0], 0.07, 0.08, color);
  });
}

/** A rick of corn sheaves on staddle stones: round, with a thatched cone, so rats cannot climb in. */
export function roundRick(b: Builder, x: number, z: number, r = 1.9): void {
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const at: Vec3 = [x + (r - 0.4) * Math.sin(a), 0, z + (r - 0.4) * Math.cos(a)];
    b.cyl(0.12, 0.55, P.limestone, { at, segs: 4 });
    b.cyl(0.3, 0.1, P.limestone, { at: [at[0], 0.55, at[2]], segs: 5 });
  }
  b.loose(() => {
    b.cyl(r, 2.45, P.crop, { at: [x, 0.65, z], rTop: r + 0.15, segs: 8 });
    b.cone(r + 0.35, 2.0, P.thatch, { at: [x, 3.05, z], segs: 8 });
    b.cyl(0.08, 0.5, P.oak, { at: [x, 4.95, z], segs: 4 });
  });
}

/** A two-wheeled farm cart (a tumbril), shafts toward local +Z. */
export function cart(b: Builder, at: Vec3, rotY: number, color: number = P.cedar): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      b.box(1.5, 0.7, 2.4, color, { at: [0, 0.75, -0.3] });
      b.box(1.3, 0.05, 2.2, tint(color, -0.15), { at: [0, 1.42, -0.3] });
      for (const s of [-1, 1]) {
        b.log(0.65, 0.12, P.oakDark, { at: [s * 0.85, 0.0, -0.3], segs: 10 });
        b.beam([s * 0.5, 0.95, 0.9], [s * 0.45, 0.5, 2.6], 0.08, 0.08, P.oak);
      }
    });
  });
}
