import { P, tint, type BuildingDef } from '@ah/kit';
import { barrel, hitchingPost, letters, sidewalk, slab } from './shared';

export const generalStore: BuildingDef = {
  id: 'general-store',
  name: 'General store',
  style: 'Federal',
  date: 'c. 1800',
  summary:
    'Once the town has farms round it, it needs a store. The storekeeper sells what the farms cannot make, cloth, tea, coffee, sugar, salt, ironware, crockery, powder and almanacs, much of it on credit until the harvest, and takes butter, grain, flaxseed and whiskey in payment to send down to Philadelphia. ' +
    'The building is a brick house with the shop in its front room: wide windows of small panes, a pent roof on posts to keep the weather off the goods and the customers, and the family living upstairs. ' +
    'The post office is a corner of the store, because the storekeeper is so often the postmaster, and a stone storehouse next door keeps the barrels and sacks.',
  materials: ['brick in Flemish bond', 'fieldstone', 'cedar shingles', 'painted pine'],
  lookFor: [
    { label: 'Small-paned shop windows', note: 'Wider than house windows but still made of many little panes, because glass came only in small sheets.', at: [7.6, 2.2, 6.75] },
    { label: 'Pent roof on posts', note: 'A lean-to roof over the sidewalk shelters customers, goods and the hitched horses’ riders.', at: [5.0, 3.6, 8.6] },
    { label: 'Post office', note: 'The storekeeper is often the postmaster, and letters wait in pigeonholes in a corner of the shop.', at: [0.6, 2.0, 6.75] },
    { label: 'Counter and shelves', note: 'Behind the counter, shelves of cloth, tea and crockery; barrels of sugar and salt stand in front. The end wall is left off to show them.', at: [6.0, 1.6, -1.8] },
    { label: 'Hoist beam', note: 'Barrels and sacks are hauled up into the loft of the storehouse by a rope over the beam above its doors.', at: [-5.5, 7.6, 6.5] },
  ],
  influences: ['adam-style'],
  build(b) {
    const open = b.cutaway;
    const brick = b.variant === 0 ? P.brickRed : b.pick([P.brickRed, tint(P.brickRed, -0.04), P.brickOrange]);
    const trim = P.white;
    const door = b.variant === 0 ? P.doorGreen : b.pick([P.doorGreen, P.doorBlack, P.doorRed]);
    const roof = P.cedarShake;
    const XA = -1.0;
    const XB = 11.0;
    const ZF = 6.5;
    const ZB = -3.5;
    const W = XB - XA;
    const D = ZF - ZB;
    const xc = (XA + XB) / 2;
    const zc = (ZF + ZB) / 2;
    const F = 0.45; // ground floor level, on a stone foundation
    const G = 3.3; // ground storey
    const U = 2.9; // upper storey
    const H = F + G + U; // eaves
    const R = 3.4; // rise of the roof
    const T = 0.35;

    // ---- the sidewalk of brick with a stone kerb, the street beyond
    sidewalk(b, 29.6, 3.6, [0, 0, ZF + 1.8], tint(P.brickRed, -0.1), P.fieldstone, 0.12);

    // ---- the store: stone foundation, brick walls, floors
    b.box(W + 0.1, F, D + 0.1, P.fieldstone, { at: [xc, 0, zc] });
    b.box(W, H - F, T, brick, { at: [xc, F, ZF - T / 2] });
    b.box(W, H - F, T, brick, { at: [xc, F, ZB + T / 2] });
    // the end walls with their gables: the west one shared with the storehouse, the east one left off to show the inside
    const endWall = [[-D / 2, 0], [D / 2, 0], [D / 2, H - F], [0, H - F + R], [-D / 2, H - F]] as [number, number][];
    b.extrude(endWall, 0.4, brick, { at: [XA + 0.2, F, zc], rotY: Math.PI / 2 });
    if (!open) b.extrude(endWall, 0.4, brick, { at: [XB - 0.2, F, zc], rotY: Math.PI / 2 });
    b.collider(W, D, { at: [xc, 0, zc] });
    b.box(W - 0.4, 0.15, D - 2 * T, tint(P.pine, -0.1), { at: [xc, F, zc] });
    b.box(W - 0.4, 0.2, D - 2 * T, tint(P.pine, -0.05), { at: [xc, F + G - 0.2, zc] });
    b.box(W - 0.4, 0.15, D - 2 * T, tint(P.pine, -0.05), { at: [xc, H - 0.15, zc] });
    // the cornice and the roof, two shingled planes
    b.box(W + 0.2, 0.3, 0.4, trim, { at: [xc, H - 0.3, ZF] });
    b.box(W + 0.2, 0.3, 0.4, trim, { at: [xc, H - 0.3, ZB] });
    const ov = 0.45;
    const run = D / 2 + ov;
    const drop = (ov * R) / (D / 2);
    for (const s of [-1, 1]) {
      const ze = zc + s * run;
      slab(b, [[XA - 0.3, H - drop + 0.2, ze], [XB + 0.3, H - drop + 0.2, ze], [XB + 0.3, H + R + 0.2, zc], [XA - 0.3, H + R + 0.2, zc]], 0.2, roof);
      for (const t of [0.25, 0.5, 0.75]) {
        b.box(W + 0.6, 0.03, 0.06, tint(roof, -0.08), { at: [xc, H - drop + 0.22 + (R + drop) * t, ze + (zc - ze) * t], jitter: false });
      }
    }
    b.box(W + 0.6, 0.12, 0.25, tint(roof, -0.1), { at: [xc, H + R + 0.18, zc] });
    // end chimneys standing in the gables
    for (const x of [XA + 0.55, XB - 0.55]) b.chimney(0.8, H + R + 1.0, 1.4, brick, { at: [x, 0, zc] });
    // two dormers on the front slope
    for (const x of [xc - 2.6, xc + 2.6]) {
      const zd = ZF - 1.0;
      const yd = H + (1.0 / (D / 2)) * R - 0.2;
      b.box(1.5, 1.9, 2.4, trim, { at: [x, yd - 0.6, zd - 1.0] });
      b.window(0.85, 1.15, { at: [x, yd - 0.1, zd + 0.2], bars: [2, 3] });
      b.gable(1.7, 2.6, 0.8, roof, { at: [x, yd + 1.3, zd - 1.0], ridge: 'z', overhang: 0.1, wall: trim, thick: 0.12 });
    }

    // ---- the front: the shop door with a fanlight, two shop windows, the post office door at the corner
    const zf = ZF;
    b.stairs(1.8, F, 0.6, 2, P.fieldstone, { at: [5.2, 0.12, zf + 0.3] });
    b.panel(1.5, 2.55, trim, { at: [5.2, F, zf], depth: 0.07 });
    b.panel(1.1, 2.3, door, { at: [5.2, F, zf], depth: 0.1 });
    b.panel(1.5, 0.55, trim, { at: [5.2, F + 2.6, zf], shape: 'segmental', depth: 0.07 });
    b.panel(1.2, 0.4, P.windowDark, { at: [5.2, F + 2.65, zf], shape: 'segmental', depth: 0.09 });
    for (const x of [2.6, 8.0]) {
      b.window(2.4, 2.0, { at: [x, F + 0.6, zf], frame: trim, bars: [6, 4] });
      b.panel(2.6, 0.15, trim, { at: [x, F + 0.5, zf], depth: 0.25 });
      b.panel(2.6, 0.12, trim, { at: [x, F + 2.6, zf], depth: 0.15 });
      for (const dx of [-1.55, 1.55]) b.panel(0.55, 2.0, P.shutterGreen, { at: [x + dx, F + 0.6, zf], depth: 0.08 });
    }
    // the post office door, its own small sign, a letter slot
    b.panel(1.0, 2.2, trim, { at: [0.3, F, zf], depth: 0.07 });
    b.panel(0.8, 2.05, P.doorBlue, { at: [0.3, F, zf], depth: 0.1 });
    b.panel(0.3, 0.05, P.iron, { at: [0.3, F + 1.2, zf + 0.05], depth: 0.08 });
    b.stairs(1.0, F, 0.5, 2, P.fieldstone, { at: [0.3, 0.12, zf + 0.25] });
    // the pent roof on posts over the sidewalk, the store's sign along its back edge
    const yp0 = F + G + 0.05;
    const zp = zf + 2.7;
    slab(b, [[XA + 0.2, yp0 + 0.12, zf], [XB - 0.2, yp0 + 0.12, zf], [XB - 0.2, yp0 - 0.65, zp + 0.25], [XA + 0.2, yp0 - 0.65, zp + 0.25]], 0.12, roof);
    for (const x of [XA + 0.4, xc - 2.2, xc + 2.2, XB - 0.4]) {
      b.box(0.18, yp0 - 0.62 - 0.12, 0.18, trim, { at: [x, 0.12, zp] });
      b.collider(0.25, 0.25, { at: [x, 0, zp] });
    }
    b.box(W - 0.4, 0.2, 0.15, trim, { at: [xc, yp0 - 0.82, zp] });
    b.panel(6.0, 0.6, P.doorGreen, { at: [xc, F + G + 0.15, zf], depth: 0.08 });
    letters(b, 12, 0.36, P.gold, [xc, F + G + 0.27, zf + 0.06], '+z', [7]);
    // the family's floor: five sash windows of six over six, shuttered
    for (const x of [0.3, 2.6, 5.2, 8.0, 10.1]) {
      b.window(1.0, 1.75, { at: [x, F + G + 0.75, zf], frame: trim, bars: [3, 4] });
      b.panel(1.2, 0.12, P.fieldstone, { at: [x, F + G + 0.65, zf], depth: 0.1 });
      b.panel(1.2, 0.22, P.fieldstone, { at: [x, F + G + 2.52, zf], depth: 0.08 }); // flat arch lintel
      for (const dx of [-0.75, 0.75]) b.panel(0.48, 1.75, P.shutterGreen, { at: [x + dx, F + G + 0.75, zf], depth: 0.06 });
    }
    // the back: windows, a door to the yard
    for (const x of [1.0, 8.6]) b.window(1.0, 1.75, { at: [x, F + 0.8, ZB], facing: '-z', frame: trim, bars: [3, 4] });
    b.panel(1.0, 2.2, door, { at: [5.0, F, ZB], facing: '-z', depth: 0.08 });
    for (const x of [1.0, 5.0, 8.6]) b.window(1.0, 1.6, { at: [x, F + G + 0.8, ZB], facing: '-z', frame: trim, bars: [3, 4] });

    // ---- inside the shop (seen with the end wall off): shelves, counter, barrels, the post office, a stove
    const shelf = tint(P.pine, -0.12);
    b.box(W - 1.6, 2.6, 0.5, shelf, { at: [xc + 0.4, F + 0.15, ZB + T + 0.25] });
    b.loose(() => {
      for (let k = 0; k < 5; k++) {
        const y = F + 0.55 + k * 0.48;
        for (let i = 0; i < 9; i++) {
          b.box(0.8, 0.28, 0.06, b.pick([P.doorBlue, P.doorRed, P.cream, P.ochreWash, P.oak, P.white, P.doorGreen]), { at: [XA + 1.5 + i * 1.05, y, ZB + T + 0.53] });
        }
      }
    });
    b.loose(() => {
      b.box(W - 2.6, 1.0, 0.7, tint(P.pine, -0.05), { at: [xc + 0.6, F + 0.15, ZB + 2.0] }); // the counter
      b.box(W - 2.4, 0.06, 0.85, P.oak, { at: [xc + 0.6, F + 1.15, ZB + 2.0] });
      b.box(0.5, 0.25, 0.3, P.bronze, { at: [7.4, F + 1.21, ZB + 2.0] }); // scales
    });
    for (const [x, z] of [[3.2, 1.2], [3.8, 1.5], [8.6, 1.1], [9.2, 1.6]] as [number, number][]) barrel(b, [x, F + 0.15, z], 0.8);
    b.loose(() => {
      b.blob(0.32, P.daub, { at: [6.4, F + 0.5, 1.4], stretch: [1, 1.3, 0.9], detail: 0 });
      b.blob(0.32, P.daub, { at: [6.9, F + 0.5, 1.6], stretch: [1, 1.3, 0.9], detail: 0 });
    });
    // a Pennsylvania iron stove with its pipe into the chimney
    b.box(0.7, 0.75, 0.5, P.iron, { at: [XB - 2.0, F + 0.15, zc + 1.0] });
    b.beam([XB - 2.0, F + 0.9, zc + 1.0], [XB - 2.0, F + 2.6, zc + 1.0], 0.12, 0.12, P.iron);
    b.beam([XB - 2.0, F + 2.6, zc + 1.0], [XB - 0.9, F + 2.6, zc + 0.4], 0.12, 0.12, P.iron);
    // the post office: a cabinet of pigeonholes and a little window in the front corner
    b.loose(() => {
      b.box(1.3, 1.8, 0.4, P.oak, { at: [XA + 1.2, F + 0.15, ZF - T - 1.6], rotY: Math.PI / 2 });
      for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
        b.box(0.04, 0.18, 0.22, P.windowDark, { at: [XA + 1.42, F + 1.0 + r * 0.22, ZF - T - 2.05 + c * 0.3] });
      }
      b.box(0.08, 0.04, 0.12, P.white, { at: [XA + 1.46, F + 1.2, ZF - T - 1.75] });
      // upstairs: the family's room, a bed, a table and chairs, a chest; in the attic, boxes
      b.box(1.5, 0.5, 2.0, P.oakDark, { at: [XB - 1.6, F + G, ZB + 1.5] });
      b.box(1.45, 0.15, 1.6, P.cream, { at: [XB - 1.6, F + G + 0.5, ZB + 1.6] });
      b.box(1.2, 0.75, 0.8, P.oak, { at: [XB - 3.0, F + G, ZF - 2.0] });
      for (const dx of [-0.8, 0.8]) b.box(0.4, 0.95, 0.4, P.oakDark, { at: [XB - 3.0 + dx, F + G, ZF - 2.0] });
      b.box(1.1, 0.6, 0.55, P.doorBlue, { at: [XB - 5.2, F + G, ZB + 0.8] });
      for (const [x, z] of [[XB - 2.5, zc - 0.5], [XB - 3.4, zc + 0.6], [XB - 1.6, zc + 0.9]] as [number, number][]) b.box(0.8, 0.6, 0.7, P.pine, { at: [x, H, z] });
    });

    // ---- the storehouse: fieldstone, gable to the street, wagon doors and a loft door under a hoist beam
    const SX0 = -10.4;
    const SX1 = XA;
    const SW = SX1 - SX0;
    const sxc = (SX0 + SX1) / 2;
    const SZ0 = -3.0;
    const SZ1 = 5.5;
    const SD = SZ1 - SZ0;
    const szc = (SZ0 + SZ1) / 2;
    const SH = 4.6;
    const stone = P.fieldstoneWarm;
    b.box(SW, SH, SD, stone, { at: [sxc, 0, szc] });
    b.collider(SW, SD, { at: [sxc, 0, szc] });
    b.gable(SW + 0.3, SD, 3.2, roof, { at: [sxc, SH, szc], ridge: 'z', overhang: 0.35, wall: stone, thick: 0.14 });
    for (const s of [-1, 1]) for (const t of [0.3, 0.6]) {
      const run2 = SW / 2 + 0.4;
      b.box(0.06, 0.03, SD + 1.0, tint(roof, -0.08), { at: [sxc + s * run2 * (1 - t), SH - 0.2 + 3.4 * t + 0.14, szc], jitter: false });
    }
    // quoins of dressed stone at the front corners
    for (const x of [SX0 + 0.3, SX1 - 0.3]) for (let i = 0; i < 6; i++) {
      b.box(i % 2 ? 0.45 : 0.7, 0.36, 0.06, tint(stone, 0.06), { at: [x + (x < sxc ? 1 : -1) * (i % 2 ? 0.0 : 0.12), 0.1 + i * 0.75, SZ1 + 0.02] });
    }
    // the wagon doors, a loft door above, the hoist beam with its rope and a barrel on the way up
    b.panel(3.0, 3.0, P.oakDark, { at: [sxc, 0, SZ1], depth: 0.08 });
    for (const dx of [-0.75, 0.75]) b.panel(1.38, 2.85, P.barnRed, { at: [sxc + dx, 0, SZ1], depth: 0.11 });
    b.panel(0.2, 0.2, P.iron, { at: [sxc, 1.4, SZ1 + 0.1], depth: 0.04 });
    b.panel(1.3, 1.6, P.oakDark, { at: [sxc, SH + 0.2, SZ1], depth: 0.08 });
    b.panel(1.1, 1.45, P.barnRed, { at: [sxc, SH + 0.25, SZ1], depth: 0.11 });
    b.box(0.25, 0.25, 1.6, P.oak, { at: [sxc, SH + 2.25, SZ1 + 0.5] });
    b.loose(() => {
      b.beam([sxc, SH + 2.25, SZ1 + 1.2], [sxc, 2.4, SZ1 + 1.2], 0.03, 0.03, P.oakDark);
    });
    barrel(b, [sxc, 1.6, SZ1 + 1.2], 0.75);
    b.panel(0.6, 0.8, P.oakDark, { at: [sxc, 2.0, SZ0], facing: '-z', depth: 0.06 });

    // ---- the sidewalk: hitching posts at the kerb, barrels and crates, a bench
    for (const x of [-7.5, -3.0, 2.0, 9.0, 12.6]) hitchingPost(b, [x, 0.12, ZF + 3.2]);
    for (const [x, z] of [[9.8, 7.4], [10.4, 7.2], [10.1, 7.9]] as [number, number][]) barrel(b, [x, 0.12, z], 0.8);
    b.loose(() => {
      for (const [x, z, y] of [[0.0, 7.6, 0.12], [-2.6, 7.2, 0.12], [-2.6, 7.2, 0.6]] as [number, number, number][]) b.box(0.7, 0.48, 0.5, P.pine, { at: [x, y, z] });
      b.box(1.8, 0.08, 0.4, P.oak, { at: [3.2, 0.55, 7.0] });
      for (const dx of [-0.75, 0.75]) b.box(0.08, 0.43, 0.35, P.oak, { at: [3.2 + dx, 0.12, 7.0] });
    });
  },
};
