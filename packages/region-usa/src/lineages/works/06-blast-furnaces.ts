import * as THREE from 'three';
import { P, mix, tint, type BuildingDef, type Builder, type Vec3 } from '@ah/kit';
import { lin, longHeap, pipe, track } from './shared';

/**
 * The blast furnace plant: one furnace with its stoves, skip hoist, dust catcher, cast house and ore
 * trestle. Built by one function for both the working steel works (1907) and the same structure kept
 * as a monument (2011), with the same numbers, so that in the town only what changed changes. The
 * plant stands on its own plot: everything is kept at z >= -13 (the river line) and within x = ±30.
 */
export interface SteelWorksOpts {
  /** 2011: the works cold and rusting, kept as SteelStacks. Changes colours only. */
  monument?: boolean;
}

/** Where the main pieces stand (plot-local), for anchors and for the stage that reuses them. */
export const SW = {
  /** The furnace axis. */
  fx: -6.0,
  fz: -4.0,
  /** The top of the furnace (platform) and the top of the top works. */
  topY: 36.5,
  /** The four hot-blast stoves. */
  stoves: [6.0, 12.8, 19.6, 26.4],
  stoveZ: -8.0,
  stoveR: 3.2,
  stoveH: 30.0,
  /** The dust catcher. */
  dx: -21.0,
  /** The ore trestle: from x0 to x1 along X, centred on z, its deck at y. */
  trestle: { x0: -30.0, x1: 6.0, z: 15.5, y: 14.0, w: 3.6 },
  /** The cast house. */
  cast: { x0: -29.0, x1: -9.2, z0: 0.6, z1: 8.6, h: 11.0 },
};

export function steelWorks(b: Builder, o: SteelWorksOpts = {}): void {
  const mon = !!o.monument;
  // colours: painted iron and steel when working; rust once the works have stood cold for years
  const shell = mon ? P.rust : tint(P.iron, 0.08);
  const steel = mon ? P.rustDark : P.castIron;
  const plate = mon ? mix(P.rust, P.rustDark, 0.4) : tint(P.iron, 0.06);
  const pipeC = mon ? tint(P.rust, -0.04) : tint(P.iron, -0.03);
  const sheet = mon ? mix(P.rust, P.tinRoof, 0.35) : P.tinRoof;
  const conc = mon ? tint(P.concrete, -0.08) : P.concrete;
  const fire = mon ? P.brickDark : P.brickRed;
  const q = { jitter: false as const };
  const { fx, fz, topY } = SW;

  // ---- the furnace: hearth, bosh, stack and top cone, as one turned profile
  b.lathe(
    [
      [5.4, 0],
      [5.4, 6.5],
      [6.6, 12.0],
      [6.6, 13.4],
      [4.8, 31.0],
      [4.8, 32.0],
      [2.8, 35.6],
      [2.8, topY],
    ],
    shell,
    { at: [fx, 0, fz], segs: 16 },
  );
  b.cyl(7.0, 0.9, plate, { at: [fx, 12.3, fz], segs: 16, ...q }); // the mantle ring
  for (const y of [2.2, 4.4]) b.cyl(5.55, 0.35, plate, { at: [fx, y, fz], segs: 16, ...q }); // hearth jacket bands
  b.cyl(6.3, 0.6, fire, { at: [fx, 0, fz], segs: 16, ...q }); // the foundation
  // mantle columns carrying the stack, round the hearth
  for (let i = 0; i < 8; i++) {
    const a = ((i + 0.5) / 8) * Math.PI * 2;
    b.box(0.6, 12.3, 0.6, steel, { at: [fx + Math.cos(a) * 7.3, 0, fz + Math.sin(a) * 7.3], ...q });
  }
  // the bustle pipe: the ring main of hot blast round the furnace, and the tuyere stocks down from it
  const bustle = new THREE.TorusGeometry(8.0, 0.85, 6, 20);
  bustle.rotateX(Math.PI / 2);
  b.add(bustle, pipeC, { at: [fx, 11.0, fz], jitter: false });
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + 0.13;
    pipe(b, [fx + Math.cos(a) * 7.8, 10.4, fz + Math.sin(a) * 7.8], [fx + Math.cos(a) * 5.7, 5.6, fz + Math.sin(a) * 5.7], 0.24, pipeC, 5);
  }
  // the furnace tower: four corner columns to the top platform, girders and cross bracing
  const c = 7.4;
  const corners: [number, number][] = [
    [-c, -c],
    [c, -c],
    [c, c],
    [-c, c],
  ];
  for (const [x, z] of corners) b.box(0.8, topY, 0.8, steel, { at: [fx + x, 0, fz + z], ...q });
  const levels = [13.4, 24.6, topY - 0.6];
  for (let k = 0; k < 4; k++) {
    const [x0, z0] = corners[k];
    const [x1, z1] = corners[(k + 1) % 4];
    for (const y of levels) b.beam([fx + x0, y, fz + z0], [fx + x1, y, fz + z1], 0.5, 0.8, steel, q);
    for (let j = 0; j < 2; j++) {
      b.beam([fx + x0, levels[j], fz + z0], [fx + x1, levels[j + 1], fz + z1], 0.3, 0.3, steel, q);
      b.beam([fx + x1, levels[j], fz + z1], [fx + x0, levels[j + 1], fz + z0], 0.3, 0.3, steel, q);
    }
  }
  // the platform at the top, with its railing, and a stair climbing the tower
  b.box(2 * c + 1.6, 0.3, 2 * c + 1.6, plate, { at: [fx, topY - 0.3, fz], ...q });
  for (const s of [-1, 1]) {
    b.box(2 * c + 1.6, 0.08, 0.08, steel, { at: [fx, topY + 1.0, fz + s * (c + 0.8)], ...q });
    b.box(0.08, 0.08, 2 * c + 1.6, steel, { at: [fx + s * (c + 0.8), topY + 1.0, fz], ...q });
  }
  b.box(2 * c, 0.2, 1.4, plate, { at: [fx, 24.6, fz - c - 0.7], ...q });
  for (let k = 0; k < 6; k++) {
    const y0 = (k * topY) / 6;
    const y1 = ((k + 1) * topY) / 6;
    const xa = k % 2 === 0 ? fx - c + 1.0 : fx + c - 1.0;
    const xb = k % 2 === 0 ? fx + c - 1.0 : fx - c + 1.0;
    b.beam([xa, y0, fz - c - 0.7], [xb, y1, fz - c - 0.7], 1.0, 0.25, steel, q);
  }
  // the top works: receiving hopper and bell housing, and the house for the bell gear
  b.cyl(2.4, 4.2, plate, { at: [fx, topY, fz], segs: 12, ...q });
  b.box(5.6, 3.4, 5.0, sheet, { at: [fx + 0.4, topY + 4.2, fz], ...q });
  b.gable(6.0, 5.4, 1.0, steel, { at: [fx + 0.4, topY + 7.6, fz], overhang: 0.2 });
  // the four uptakes from the top cone, joined in pairs, the bleeder stacks, and the crossover
  const ux = 4.3;
  const uz = 2.6;
  const yU = 56.0;
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      pipe(b, [fx + sx * 2.0, 34.2, fz + sz * 1.6], [fx + sx * ux, 39.0, fz + sz * uz], 0.75, pipeC, 8);
      pipe(b, [fx + sx * ux, 39.0, fz + sz * uz], [fx + sx * ux, yU, fz + sz * uz], 0.75, pipeC, 8);
    }
    pipe(b, [fx + sx * ux, yU, fz - uz - 0.6], [fx + sx * ux, yU, fz + uz + 0.6], 0.9, pipeC, 8);
    b.sphere(1.25, pipeC, { at: [fx + sx * ux, yU, fz], segs: 8, jitter: false });
    pipe(b, [fx + sx * ux, yU, fz], [fx + sx * ux, yU + 9.0, fz], 0.7, pipeC, 8);
    b.cyl(1.1, 1.0, steel, { at: [fx + sx * ux, yU + 9.0, fz], segs: 8, ...q }); // the bleeder valve
    b.cone(0.9, 0.9, steel, { at: [fx + sx * ux, yU + 10.0, fz], segs: 8, ...q });
  }
  pipe(b, [fx - ux, yU, fz], [fx + ux, yU, fz], 0.9, pipeC, 8);
  // the downcomer, falling from the uptakes to the dust catcher
  const dx = SW.dx;
  const dTop = 30.0;
  pipe(b, [fx - ux, yU, fz], [dx, dTop, fz], 1.15, pipeC, 10);
  b.sphere(1.4, pipeC, { at: [dx, dTop, fz], segs: 8, jitter: false });

  // ---- the dust catcher: a great drum on legs where the dust drops out of the gas, then the gas washer
  b.cone(4.2, 5.0, plate, { at: [dx, 11.0, fz], rot: [Math.PI, 0, 0], segs: 14 });
  b.cyl(4.2, 12.0, plate, { at: [dx, 11.0, fz], segs: 14, ...q });
  b.cyl(4.2, 4.0, plate, { at: [dx, 23.0, fz], rTop: 1.1, segs: 14, ...q });
  b.cyl(1.1, 3.0, pipeC, { at: [dx, 27.0, fz], segs: 8, ...q });
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    b.box(0.6, 12.0, 0.6, steel, { at: [dx + Math.cos(a) * 3.6, 0, fz + Math.sin(a) * 3.6], ...q });
  }
  b.cyl(0.5, 4.0, steel, { at: [dx, 2.0, fz], segs: 6, ...q }); // the dust valve
  const wx = -27.6;
  pipe(b, [dx - 4.0, 17.0, fz], [wx, 17.0, fz], 1.0, pipeC, 8);
  b.cyl(2.2, 18.0, plate, { at: [wx, 0, fz], segs: 12, ...q });
  b.cone(2.2, 2.2, plate, { at: [wx, 18.0, fz], segs: 12, ...q });
  pipe(b, [wx, 3.0, fz + 2.0], [wx, 3.0, fz + 4.4], 0.8, pipeC, 8);
  pipe(b, [wx, 3.0, fz + 4.4], [wx, 0.0, fz + 4.4], 0.8, pipeC, 8);

  // ---- the hot-blast stoves: four domed steel cylinders lined with checker brick, the main to the bustle pipe
  const { stoves, stoveZ: sz, stoveR: sr, stoveH: sh } = SW;
  for (const x of stoves) {
    b.cyl(sr + 0.35, 1.2, fire, { at: [x, 0, sz], segs: 14, ...q });
    b.cyl(sr, sh, plate, { at: [x, 1.2, sz], segs: 14, ...q });
    b.dome(sr, plate, { at: [x, 1.2 + sh, sz], squash: 0.55, segs: 14, jitter: false });
    for (const y of [9.0, 19.0]) b.cyl(sr + 0.15, 0.4, steel, { at: [x, y, sz], segs: 14, ...q });
    b.cyl(0.55, 1.6, steel, { at: [x, 1.2 + sh + sr * 0.55 - 0.2, sz], segs: 6, ...q });
    pipe(b, [x, 8.0, sz + sr - 0.2], [x, 8.0, -3.4], 0.65, pipeC, 8); // the hot-blast valve and branch
    b.box(1.6, 1.6, 1.0, steel, { at: [x, 7.2, sz + sr + 0.2], ...q });
    pipe(b, [x - sr + 0.3, 2.4, sz], [x - sr - 0.4, 2.4, sz - 2.6], 0.5, pipeC, 6); // to the flue
  }
  pipe(b, [stoves[3] + 0.5, 8.0, -3.4], [2.6, 8.0, -3.4], 0.95, pipeC, 10); // the hot-blast main
  pipe(b, [2.6, 8.0, -3.4], [fx + 7.5, 11.0, fz + 0.4], 0.95, pipeC, 10);
  // the flue along the back to the stove stack
  b.box(stoves[3] - stoves[0] + 3, 2.4, 1.6, fire, { at: [(stoves[0] + stoves[3]) / 2, 0, -11.9], ...q });
  const kx = (stoves[1] + stoves[2]) / 2;
  b.cyl(1.25, 3.0, fire, { at: [kx, 2.4, -11.6], segs: 10, ...q });
  b.cyl(1.05, 58.0, plate, { at: [kx, 5.4, -11.6], rTop: 0.9, segs: 10, ...q });
  b.cyl(1.1, 0.6, steel, { at: [kx, 63.0, -11.6], segs: 10, ...q });

  // ---- the cast house: a steel shed against the furnace, its raised cast floor, a monitor roof
  const cs = SW.cast;
  const cw = cs.x1 - cs.x0;
  const cd = cs.z1 - cs.z0;
  const cx = (cs.x0 + cs.x1) / 2;
  const cz = (cs.z0 + cs.z1) / 2;
  b.box(cw, 4.0, cd, conc, { at: [cx, 0, cz] }); // the cast floor on its base
  for (const x of lin(6, cs.x0 + 0.3, cs.x1 - 0.3)) for (const z of [cs.z0 + 0.3, cs.z1 - 0.3]) b.box(0.5, cs.h - 4.0, 0.5, steel, { at: [x, 4.0, z], ...q });
  for (const z of [cs.z0 + 0.15, cs.z1 - 0.15]) b.box(cw, cs.h - 7.4, 0.15, sheet, { at: [cx, 7.4, z] }); // sheeting high on the long walls
  b.box(0.15, cs.h - 4.0, cd, sheet, { at: [cs.x0 + 0.08, 4.0, cz] });
  b.gable(cw + 0.6, cd + 0.8, 2.2, steel, { at: [cx, cs.h, cz], overhang: 0.3, thick: 0.12 });
  b.box(cw - 2, 1.4, 2.4, sheet, { at: [cx, cs.h + 2.0, cz] });
  b.gable(cw - 1.6, 3.0, 0.7, steel, { at: [cx, cs.h + 3.4, cz], thick: 0.1 });
  // runners and a ladle spout at the front edge of the cast floor
  b.box(cw - 4, 0.1, 0.5, P.timberBlack, { at: [cx, 4.0, cz], ...q });

  // ---- the skip hoist: an inclined truss from the pit under the stock bins up to the furnace top
  const p0: Vec3 = [fx, 1.0, 15.2];
  const p1: Vec3 = [fx, topY + 7.4, fz + 1.4];
  const dy = p1[1] - p0[1];
  const dz = p1[2] - p0[2];
  const L = Math.hypot(dy, dz);
  const ny = -dz / L; // the normal to the incline, upward and toward the front
  const nz = dy / L;
  const dpt = 1.8;
  const at = (t: number, up: number, sx: number): Vec3 => [fx + sx * 1.35, p0[1] + dy * t + ny * up, p0[2] + dz * t + nz * up];
  for (const sx of [-1, 1]) {
    b.beam(at(0, 0, sx), at(1, 0, sx), 0.35, 0.35, steel, q);
    b.beam(at(0.04, dpt, sx), at(1, dpt, sx), 0.35, 0.35, steel, q);
    const n = 9;
    for (let i = 0; i <= n; i++) {
      const t = 0.04 + (0.96 * i) / n;
      b.beam(at(t, 0, sx), at(t, dpt, sx), 0.2, 0.2, steel, q);
      if (i < n) b.beam(at(t, 0, sx), at(0.04 + (0.96 * (i + 1)) / n, dpt, sx), 0.16, 0.16, steel, q);
    }
  }
  for (let i = 0; i <= 9; i++) {
    const t = 0.04 + (0.96 * i) / 9;
    b.beam(at(t, 0, -1), at(t, 0, 1), 0.2, 0.2, steel, q);
    b.beam(at(t, dpt, -1), at(t, dpt, 1), 0.16, 0.16, steel, q);
  }
  // a tall bent carrying the incline half way up, and the hoist house at its foot
  const tb = 0.5;
  const yb = p0[1] + dy * tb;
  const zb = p0[2] + dz * tb;
  for (const sx of [-1, 1]) {
    b.box(0.6, yb, 0.6, steel, { at: [fx + sx * 1.6, 0, zb], ...q });
    b.beam([fx + sx * 1.6, 0, zb + 3.5], [fx + sx * 1.6, yb * 0.6, zb], 0.3, 0.3, steel, q);
  }
  for (const y of [yb * 0.35, yb * 0.7]) b.box(3.8, 0.4, 0.4, steel, { at: [fx, y, zb], ...q });
  b.box(4.0, 5.0, 4.0, sheet, { at: [4.0, 0, 5.5] });
  b.gable(4.4, 4.4, 1.0, steel, { at: [4.0, 5.0, 5.5], thick: 0.1 });
  b.box(1.4, 1.2, 2.0, plate, { at: at(0.86, 0.6, 0) }); // the skip car near the top

  // ---- the ore trestle: a high steel railway on bents, the concrete stock bins beneath it
  const tr = SW.trestle;
  const tl = tr.x1 - tr.x0;
  const tmx = (tr.x0 + tr.x1) / 2;
  for (const x of lin(7, tr.x0 + 0.5, tr.x1 - 0.5)) {
    for (const s of [-1, 1]) b.box(0.5, tr.y - 0.9, 0.5, steel, { at: [x, 0, tr.z + s * (tr.w / 2 - 0.3)], ...q });
    b.box(0.5, 0.9, tr.w, steel, { at: [x, tr.y - 0.9, tr.z], ...q });
    b.beam([x, 0.4, tr.z - tr.w / 2 + 0.3], [x, tr.y - 1.0, tr.z + tr.w / 2 - 0.3], 0.2, 0.2, steel, q);
  }
  for (const s of [-1, 1]) b.box(tl, 1.2, 0.4, steel, { at: [tmx, tr.y - 1.2, tr.z + s * (tr.w / 2 - 0.2)], ...q });
  b.box(tl, 0.3, tr.w, plate, { at: [tmx, tr.y - 0.3, tr.z], ...q });
  // the bins, open where the skip pit is
  for (const [x0, x1] of [
    [-21.0, fx - 2.2],
    [fx + 2.2, 5.0],
  ]) {
    b.box(x1 - x0, 6.0, tr.w - 1.0, conc, { at: [(x0 + x1) / 2, 6.6, tr.z] });
    b.extrude([[-(tr.w - 1.0) / 2, 0], [(tr.w - 1.0) / 2, 0], [0.6, -2.2], [-0.6, -2.2]], x1 - x0, conc, { at: [(x0 + x1) / 2, 6.6, tr.z], rotY: Math.PI / 2 });
    for (const x of lin(Math.round((x1 - x0) / 3), x0 + 1, x1 - 1)) b.box(0.6, 4.4, 0.6, conc, { at: [x, 0, tr.z], ...q });
  }
  b.box(4.0, 0.3, 3.0, conc, { at: [fx, 0, 15.2], ...q }); // the skip pit

  b.collider(16.6, 16.6, { at: [fx, 0, fz] });
  b.collider(stoves[3] - stoves[0] + 2 * sr, 2 * sr + 1.6, { at: [(stoves[0] + stoves[3]) / 2, 0, sz - 0.6] });
  b.collider(cw, cd, { at: [cx, 0, cz] });
  b.collider(8.6, 8.6, { at: [dx, 0, fz] });
  b.collider(4.4, 4.4, { at: [wx, 0, fz] });
  b.collider(tl, 1.2, { at: [tmx, 0, tr.z] });
}

/** A hot-metal ladle car: a steel bowl on a four-wheeled frame. */
function ladleCar(b: Builder, x: number, z: number, full: boolean) {
  return b.loose(() => {
    const q = { jitter: false as const };
    b.box(5.0, 0.6, 2.4, P.castIron, { at: [x, 0.7, z], ...q });
    for (const dx of [-1.6, 1.6]) b.sym((s) => b.log(0.42, 0.2, P.timberBlack, { at: [x + dx, 0.2, z + s * 0.75], axis: 'x', segs: 8, ...q }));
    b.cyl(1.4, 2.0, P.iron, { at: [x, 1.3, z], rTop: 1.8, segs: 10, ...q });
    if (full) b.cyl(1.7, 0.1, 0xe0702c, { at: [x, 3.2, z], segs: 10, ...q });
  });
}

/** A small hopper car of ore on the trestle. */
function oreCar(b: Builder, x: number, y: number, z: number) {
  return b.loose(() => {
    const q = { jitter: false as const };
    b.extrude([[-2.2, 0], [2.2, 0], [2.6, 1.4], [-2.6, 1.4]], 2.2, P.castIron, { at: [x, y + 0.5, z], ...q });
    b.box(4.6, 0.4, 1.8, 0x7a4a32, { at: [x, y + 1.7, z], ...q });
    b.sym((s) => b.log(0.32, 0.2, P.timberBlack, { at: [x + s * 1.6, y, z], axis: 'z', segs: 6, ...q }));
  });
}

/** A saddle-tank locomotive for the hot-metal cars. */
function locomotive(b: Builder, x: number, z: number) {
  return b.loose(() => {
    const q = { jitter: false as const };
    b.group({ at: [x, 0.3, z] }, () => {
      b.box(6.0, 0.6, 2.4, P.castIron, { at: [0, 0.5, 0], ...q });
      b.log(0.9, 3.4, P.iron, { at: [0.8, 1.1, 0], segs: 10, ...q });
      b.box(2.0, 2.6, 2.4, P.iron, { at: [-1.8, 1.1, 0], ...q });
      b.box(2.3, 0.15, 2.6, P.timberBlack, { at: [-1.8, 3.7, 0], ...q });
      b.cyl(0.25, 1.1, P.timberBlack, { at: [2.0, 2.6, 0], segs: 6, ...q });
      for (const xx of [-1.6, 0.4, 2.0]) b.sym((s) => b.log(0.5, 0.15, P.timberBlack, { at: [xx, -0.3, s * 0.75], axis: 'x', segs: 8, ...q }));
    });
  });
}

export const blastFurnaces: BuildingDef = {
  id: 'blast-furnaces',
  name: 'Blast furnace of a steel works',
  style: 'Industrial steel',
  date: 'c. 1907',
  summary:
    'By 1900 iron was made in furnaces of steel plate lined with firebrick, many times the size of the old stone stacks, and burning coke instead of anthracite. In 1904 Charles Schwab made the Bethlehem works the heart of a new Bethlehem Steel Corporation and built it into the second largest steel company in the country. ' +
    'Each furnace is a tower of plant sixty to seventy metres high to the tops of its pipes: the furnace shell itself, the skip hoist that tips coke, ore and limestone into the top, the hot-blast stoves that heat the air, the bustle pipe that rings the furnace and feeds the blast into it, and the pipes that carry its gas away to a dust catcher to be cleaned and then burnt in the stoves. ' +
    'Ore, coke and limestone came in on a high trestle and were dropped into bins beneath. The furnaces were relined, rebuilt and enlarged again and again; the model shows one as it stood at its largest, about mid-century.',
  materials: ['steel plate', 'riveted and rolled steel sections', 'firebrick', 'reinforced concrete bins', 'corrugated iron'],
  modelledOn:
    'The blast furnaces of Bethlehem Steel, Bethlehem, where five furnaces, A to E, still stand, rebuilt and enlarged again and again between 1910 and 1955, beside the ore trestle of about 1907 (named after Hoover and Mason, the engineers who designed it). The layout of one furnace with its four stoves, skip, dust catcher and trestle follows them; the details are simplified',
  lookFor: [
    { label: 'Blast furnace and bustle pipe', note: 'A steel shell lined with firebrick; the ring of pipe round its waist feeds hot air in through the tuyeres at the foot.', at: [-1.8, 20.0, 0.2] },
    { label: 'Hot-blast stoves', note: 'Four domed towers full of firebrick: each in turn is heated by burning furnace gas, then the blast is passed through it and carries the heat to the furnace.', at: [6.0, 22.0, -4.6] },
    { label: 'Skip hoist', note: 'Little cars run up the inclined bridge and tip coke, ore and limestone into the top of the furnace, day and night.', at: [-6.0, 24.0, 6.4] },
    { label: 'Downcomer and dust catcher', note: 'Gas leaves the top through the uptakes, falls down the great pipe and drops its dust in the drum before it is burnt in the stoves.', at: [-21.0, 20.0, 0.4] },
    { label: 'Ore trestle', note: 'A railroad on steel legs high above the yard: cars of ore and coke dropped their loads into the bins below.', at: [-24.0, 14.8, 15.5] },
  ],
  revisions: [
    {
      year: 1995,
      note: 'The last iron was cast here on 18 November 1995. The furnaces have stood cold since: no ore comes in on the trestle, no hot metal goes out, and the steel is left to rust while the town decides what to do with them.',
    },
  ],
  build(b) {
    b.box(60, 0.04, 33, tint(P.gravel, -0.12), { at: [0, 0, 3.5], jitter: false });
    steelWorks(b, {});
    // the tracks stay when the works close; only what moved on them goes
    const tr = SW.trestle;
    track(b, -30, 30, 11.0);
    b.group({ at: [0, tr.y, 0] }, () => track(b, tr.x0, tr.x1, tr.z, 0.91, { ties: 2.4, ballast: tint(P.iron, 0.1) }));
    // ---- the working yard (built last, so the furnace is untouched when the works go cold in 1995):
    // hot-metal ladles under the cast house, their locomotive, ore cars on the trestle, the ore yard
    if (!b.since(1995)) {
      ladleCar(b, -21.0, 11.0, true);
      ladleCar(b, -14.6, 11.0, false);
      locomotive(b, 1.0, 11.0);
      oreCar(b, -24.0, tr.y + 0.2, tr.z);
      oreCar(b, -18.6, tr.y + 0.2, tr.z);
      longHeap(b, [19.0, 0, 6.0], 16, 5.0, 3.6, 0x7a4a32, false);
      longHeap(b, [19.0, 0, 15.0], 16, 5.0, 3.0, 0xc4c0b2, false);
      longHeap(b, [-17.0, 0, 19.0], 14, 2.0, 1.2, 0x2a2a2c, false);
    }
  },
};
