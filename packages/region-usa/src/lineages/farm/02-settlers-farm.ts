import { P, tint, type Builder, type BuildingDef } from '@ah/kit';
import { chinking, cow, cropField, deadTree, paling, patch, pig, pitched, quad, soup, stump, wallRects, woodpile, wormFence } from './shared';

/*
 * A farm cut out of the forest, c. 1745. Lane at +Z. The log house stands by the lane on the right,
 * the log barn at the back, the rye field fenced on the left, the woods still at the back of the plot.
 */

/**
 * The projecting ends of saddle-notched round logs at one corner of a pen: courses running along X
 * stick out in X, those along Z (half a log higher) stick out in Z. Pushed into `out` as cheap quads.
 */
function logEnds(out: number[], cx: number, cz: number, sx: number, sz: number, y0: number, y1: number, logH: number): void {
  const t = logH * 0.42;
  const ext = 0.32;
  const box = (x0: number, x1: number, ya: number, yb: number, z0: number, z1: number) => {
    // top, two sides, and the two ends (no bottom)
    quad(out, [x0, yb, z0], [x1, yb, z0], [x1, yb, z1], [x0, yb, z1]);
    quad(out, [x0, ya, z1], [x1, ya, z1], [x1, yb, z1], [x0, yb, z1]);
    quad(out, [x0, ya, z0], [x0, yb, z0], [x1, yb, z0], [x1, ya, z0]);
    quad(out, [x1, ya, z0], [x1, yb, z0], [x1, yb, z1], [x1, ya, z1]);
    quad(out, [x0, ya, z0], [x0, ya, z1], [x0, yb, z1], [x0, yb, z0]);
  };
  let k = 0;
  for (let y = y0; y + logH * 0.6 < y1; y += logH * 0.5, k++) {
    if (k % 2 === 0) {
      // a log along X, its end beyond the corner in X
      const xa = cx + sx * 0.0;
      const xb = cx + sx * ext;
      box(Math.min(xa, xb), Math.max(xa, xb), y, y + logH * 0.9, cz - sz * t * 1.6 - t, cz - sz * t * 1.6 + t);
    } else {
      const za = cz;
      const zb = cz + sz * ext;
      box(cx - sx * t * 1.6 - t, cx - sx * t * 1.6 + t, y, y + logH * 0.9, Math.min(za, zb), Math.max(za, zb));
    }
  }
}

/** The house: a storey and a half of squared logs with pale chinking round a central stone chimney. */
function logHouse(b: Builder): void {
  const hx = 8.5;
  const hz = 5.4;
  const W = 7.6;
  const D = 6.2;
  const base = 0.4;
  const top = 4.1;
  const log = tint(P.hewnLog, b.range(-0.03, 0.02));
  const chink = P.chinking;
  const zf = hz + D / 2;
  const zb = hz - D / 2;
  b.box(W + 0.12, base, D + 0.12, P.fieldstone, { at: [hx, 0, hz] });
  b.box(W, top - base, D, log, { at: [hx, base, hz] });
  chinking(b, W, base, top, chink, [hx, 0, zf], '+z', 0.3, 0.075);
  chinking(b, W, base, top, chink, [hx, 0, zb], '-z', 0.3, 0.075);
  chinking(b, D, base, top, chink, [hx + W / 2, 0, hz], '+x', 0.3, 0.075);
  chinking(b, D, base, top, chink, [hx - W / 2, 0, hz], '-x', 0.3, 0.075);
  // dovetailed corners: the log ends show as a column of end grain
  const ends: number[] = [];
  for (const [x, z] of [[hx - W / 2, zf], [hx + W / 2, zf], [hx + W / 2, zb], [hx - W / 2, zb]]) {
    const nx = x > hx ? 1 : -1;
    const nz = z > hz ? 1 : -1;
    // a strip 0.2 wide on each of the two faces that meet at the corner
    quad(ends, [x + nx * 0.012, base, z], [x + nx * 0.012, base, z - nz * 0.2], [x + nx * 0.012, top, z - nz * 0.2], [x + nx * 0.012, top, z]);
    quad(ends, [x, base, z + nz * 0.012], [x - nx * 0.2, base, z + nz * 0.012], [x - nx * 0.2, top, z + nz * 0.012], [x, top, z + nz * 0.012]);
  }
  soup(b, ends, tint(log, 0.1));

  // a steep roof of long split shingles, the gables boarded
  const rise = 3.7;
  pitched(b, W, D, rise, P.cedarShake, { at: [hx, top, hz], overhang: 0.45, ends: 0.35, wall: tint(P.oakSilver, -0.1), thick: 0.12, courses: 7 });
  // the central chimney of fieldstone, a little off centre, between the kitchen and the stove room
  b.chimney(1.1, 2.3, 1.2, P.fieldstone, { at: [hx - 0.9, top + rise - 1.0, hz] });

  // the front: the door into the kitchen, two small windows to the stove room, board shutters
  b.box(1.3, 0.2, 0.7, P.fieldstone, { at: [hx - 1.7, 0, zf + 0.35] });
  b.panel(1.15, 2.05, P.oak, { at: [hx - 1.7, base - 0.02, zf], facing: '+z', depth: 0.05 });
  b.panel(0.95, 1.92, P.oakDark, { at: [hx - 1.7, base, zf], facing: '+z', depth: 0.08 });
  wallRects(b, [[-0.0, 0.45, 0.85, 0.06], [0, 1.45, 0.85, 0.06]], P.iron, [hx - 1.7, base, zf], '+z', 0.09);
  for (const x of [hx + 1.0, hx + 2.6]) {
    b.window(0.62, 0.78, { at: [x, 1.6, zf], facing: '+z', frame: P.oak, bars: [2, 3] });
    b.panel(0.36, 0.8, tint(P.oakSilver, -0.12), { at: [x + 0.52, 1.59, zf], facing: '+z', depth: 0.06 });
  }
  // gable ends: a window below and a small one in the loft
  b.window(0.62, 0.78, { at: [hx + W / 2, 1.6, hz + 1.2], facing: '+x', frame: P.oak, bars: [2, 3] });
  b.window(0.5, 0.6, { at: [hx + W / 2 + 0.02, top + 0.6, hz], facing: '+x', frame: P.oak, bars: [2, 2] });
  b.window(0.5, 0.6, { at: [hx - W / 2 - 0.02, top + 0.6, hz], facing: '-x', frame: P.oak, bars: [2, 2] });
  b.window(0.62, 0.78, { at: [hx - W / 2, 1.6, hz - 1.0], facing: '-x', frame: P.oak, bars: [2, 3] });
  // back: a door and a window
  b.panel(0.95, 1.92, P.oakDark, { at: [hx + 1.6, base, zb], facing: '-z', depth: 0.08 });
  b.window(0.62, 0.78, { at: [hx - 1.4, 1.6, zb], facing: '-z', frame: P.oak, bars: [2, 3] });
  b.collider(W + 0.2, D + 0.2, { at: [hx, 0, hz] });
  // path to the lane, the woodpile and a chopping block
  patch(b, 1.4, 15 - zf, tint(P.earth, 0.06), [hx - 1.7, (zf + 15) / 2], 0.04);
  woodpile(b, [hx - W / 2 - 1.0, 0, hz + 1.6], 2.2, 3);
  b.loose(() => {
    b.cyl(0.25, 0.5, P.bark, { at: [hx - W / 2 - 1.3, 0, hz - 0.8], segs: 6 });
  });
}

/** The barn: two pens of round logs, unchinked so the hay can breathe, and the threshing floor between, under rye-straw thatch. */
function logBarn(b: Builder): void {
  const bx = -7.0;
  const bz = -6.5;
  const pen = 5.6;
  const floor = 4.0;
  const H = 3.6;
  const sill = 0.3;
  const logH = 0.42;
  const log = tint(P.hewnLog, -0.07);
  const gap = 0x3a3028;
  const boards = tint(P.oakSilver, -0.12);
  const L = pen * 2 + floor;
  const zf = bz + pen / 2;
  const zb = bz - pen / 2;
  const ends: number[] = [];
  for (const s of [-1, 1]) {
    const px = bx + s * (floor / 2 + pen / 2);
    b.box(pen + 0.1, sill, pen + 0.1, P.fieldstone, { at: [px, 0, bz] });
    b.box(pen, H - sill, pen, log, { at: [px, sill, bz] });
    chinking(b, pen, sill, H, gap, [px, 0, zf], '+z', logH, 0.06);
    chinking(b, pen, sill, H, gap, [px, 0, zb], '-z', logH, 0.06);
    const outer = px + (s * pen) / 2;
    chinking(b, pen, sill, H, gap, [outer, 0, bz], s > 0 ? '+x' : '-x', logH, 0.06);
    for (const cx of [px - pen / 2, px + pen / 2]) {
      for (const cz of [zf, zb]) logEnds(ends, cx, cz, cx > px ? 1 : -1, cz > bz ? 1 : -1, sill, H, logH);
    }
  }
  soup(b, ends, tint(log, 0.05));
  // the threshing floor between the pens: boarded at front and back, big doors, one pair standing open
  b.box(floor, H - 0.05, pen - 0.3, boards, { at: [bx, 0, bz] });
  b.panel(floor - 0.5, H - 0.4, P.timberBlack, { at: [bx, 0.05, zf - 0.15], facing: '+z', depth: 0.05 });
  b.box(floor - 0.5, 0.08, 1.2, tint(P.oak, -0.05), { at: [bx, 0, zf + 0.3] });
  for (const s of [-1, 1]) {
    b.box(0.08, H - 0.45, (floor - 0.5) / 2, boards, { at: [bx + s * (floor / 2 - 0.25), 0.05, zf - 0.15 + (floor - 0.5) / 4], rotY: s * 0.35 });
  }
  b.panel(floor - 0.5, H - 0.4, tint(boards, -0.05), { at: [bx, 0.05, zb + 0.15], facing: '-z', depth: 0.06 });
  b.panel(0.06, H - 0.45, tint(boards, -0.15), { at: [bx, 0.05, zb + 0.15], facing: '-z', depth: 0.09 });
  // a stable door in one pen, a hay hole in the other
  b.panel(1.1, 1.85, P.oakDark, { at: [bx + floor / 2 + 1.6, sill, zf], facing: '+z', depth: 0.08 });
  b.panel(0.8, 0.7, P.timberBlack, { at: [bx - floor / 2 - 2.4, 2.3, zf], facing: '+z', depth: 0.05 });
  // rye-straw thatch over the whole, the gables boarded
  const rise = 3.4;
  pitched(b, L, pen, rise, tint(P.thatchOld, 0.06), { at: [bx, H, bz], overhang: 0.6, ends: 0.45, wall: boards, thick: 0.38, ridgeCap: tint(P.thatchOld, -0.06) });
  b.collider(L + 0.4, pen + 0.4, { at: [bx, 0, bz] });
}

/** An outdoor bake oven: a clay dome on a stone base under a small roof of its own. */
function bakeOven(b: Builder, x: number, z: number): void {
  b.box(1.9, 0.85, 2.4, P.fieldstone, { at: [x, 0, z] });
  b.dome(0.92, tint(P.cob, -0.06), { at: [x, 0.85, z - 0.1], squash: 0.85, segs: 10 });
  b.box(0.7, 0.55, 0.5, tint(P.cob, -0.1), { at: [x, 0.85, z + 0.95] });
  b.panel(0.42, 0.36, P.iron, { at: [x, 0.9, z + 1.2], facing: '+z', depth: 0.04 });
  b.box(0.3, 0.8, 0.3, P.fieldstone, { at: [x, 1.35, z + 0.85] });
  for (const [dx, dz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) b.box(0.14, 2.0, 0.14, P.oak, { at: [x + dx * 1.05, 0, z + dz * 1.3] });
  pitched(b, 2.2, 2.7, 0.9, P.cedarShake, { at: [x, 2.0, z], ridge: 'z', overhang: 0.2, ends: 0.15, noFill: true, courses: 2 });
  b.collider(2.3, 2.8, { at: [x, 0, z] });
}

export const settlersFarm: BuildingDef = {
  id: 'settlers-farm',
  name: 'Clearing farm',
  style: 'Colonial frontier',
  date: 'c. 1745',
  summary:
    'From the 1740s German, Scots-Irish and English families took up farms on land the Lenape had just been made to leave. ' +
    'They killed the big trees by girdling, cutting a ring through the bark, sowed rye and wheat among the stumps and dead trunks, and felled and burned them over the years that followed. ' +
    'The house is of squared logs round a central chimney, the German plan of kitchen, stove room and chamber; the barn is two pens of round logs with a threshing floor between, thatched with rye straw as some early German barns were. ' +
    'Everything is built from the forest being cleared: logs, shingles, and the split rails of the fence.',
  materials: ['hewn and round logs', 'clay chinking', 'fieldstone', 'split oak shingles', 'rye-straw thatch', 'split chestnut rails'],
  lookFor: [
    { label: 'Girdled trees', note: 'A ring cut through the bark kills a tree where it stands; the leafless trunks let light onto the crop until there was time to fell them.', at: [-13.0, 4.6, 4.2] },
    { label: 'Worm fence', note: 'Split rails laid in a zigzag, each panel resting on the next, need no posts or nails: wasteful of timber, which was the one thing a clearing farm had too much of.', at: [-8.6, 1.2, 14.0] },
    { label: 'Threshing floor', note: 'Between the two log pens, sheaves were beaten with flails on the plank floor; the open doors front and back let the wind blow away the chaff.', at: [-7.0, 2.4, -3.6] },
    { label: 'Central chimney', note: 'The German house was planned round one big stone stack, with the kitchen hearth on one side and the iron stove of the main room on the other.', at: [7.6, 8.4, 5.4] },
    { label: 'Bake oven', note: 'A dome of clay heated with a wood fire, then raked out; the week’s bread baked in the stored heat.', at: [14.2, 1.6, 0.2] },
  ],
  influences: ['log-building', 'pennsylvania-germans'],
  build(b) {
    // the yard of trodden earth between house and barn
    patch(b, 33.4, 29.4, tint(P.grassDry, -0.01), [0, 0], 0.02);
    patch(b, 18, 9, tint(P.earth, 0.08), [5.0, -1.5], 0.035);

    logHouse(b);
    logBarn(b);
    bakeOven(b, 14.2, -1.0);

    // the rye field: part still standing, part cut and stood in shocks among the stumps
    const rye = 0xd2bb6a;
    patch(b, 15.0, 12.6, tint(P.soil, 0.12), [-8.4, 7.2], 0.035);
    cropField(b, -15.8, -8.9, 1.1, 13.3, 1.15, rye);
    patch(b, 7.6, 12.2, tint(rye, -0.12), [-5.0, 7.2], 0.05);
    const shocks: [number, number][] = [[-7.6, 2.6], [-5.0, 2.4], [-2.4, 3.0], [-7.2, 5.6], [-4.4, 6.2], [-2.2, 8.4], [-7.0, 9.4], [-4.6, 10.8], [-2.6, 12.0], [-7.4, 12.4]];
    b.loose(() => {
      for (const [x, z] of shocks) {
        b.cone(0.5, 1.25, tint(rye, b.range(-0.04, 0.04)), { at: [x + b.range(-0.2, 0.2), 0, z + b.range(-0.2, 0.2)], segs: 6 });
      }
    });
    const stumps: [number, number, number][] = [[-6.0, 4.2, 0.34], [-3.2, 4.8, 0.28], [-6.4, 7.6, 0.4], [-3.4, 9.6, 0.3], [-5.8, 11.8, 0.32], [-1.8, 6.0, 0.26]];
    for (const [x, z, r] of stumps) stump(b, [x, 0, z], r, b.range(0.5, 0.8), { charred: b.chance(0.4) });
    deadTree(b, [-13.0, 0, 4.2], 12.5, 0.3);
    deadTree(b, [-10.4, 0, 10.0], 11.0, 1.9);
    deadTree(b, [-4.0, 0, 8.2], 10.0, 3.6);
    wormFence(b, [[-0.6, 0.6], [-16.0, 0.6], [-16.0, 13.9], [-0.6, 13.9], [-0.6, 0.6]], { rails: 5, panel: 3.1, zig: 0.42 });

    // a small kitchen garden by the house, paled against the pigs
    patch(b, 3.2, 6.6, P.soil, [14.9, 5.6], 0.05);
    b.lasting(() => {
      for (let i = 0; i < 4; i++) b.box(0.4, 0.14, 5.8, tint(P.leaf, (i % 2) * 0.06), { at: [13.8 + i * 0.75, 0.05, 5.6], jitter: false });
    });
    paling(b, [13.1, 2.2], [16.6, 2.2]);
    paling(b, [16.6, 2.2], [16.6, 9.0]);
    paling(b, [16.6, 9.0], [13.1, 9.0]);
    paling(b, [13.1, 9.0], [13.1, 2.2]);

    // the edge of the woods behind, still being cut back
    const trees: [number, number, 'round' | 'conifer', number][] = [
      [3.4, -12.0, 'round', 8.5],
      [8.0, -12.2, 'conifer', 10.5],
      [12.2, -11.8, 'round', 8.5],
      [14.2, -7.6, 'conifer', 10],
      [-14.0, -12.0, 'round', 8],
      [-14.6, -1.8, 'conifer', 9],
    ];
    for (const [x, z, kind, h] of trees) {
      b.tree(h + b.range(-0.6, 0.6), { at: [x, 0, z], kind, color: kind === 'conifer' ? P.leafDark : b.pick([P.leaf, tint(P.leaf, -0.05)]) });
      b.collider(0.8, 0.8, { at: [x, 0, z] });
    }
    stump(b, [5.2, 0, -8.6], 0.36, 0.6);
    stump(b, [10.2, 0, -9.0], 0.3, 0.55);
    stump(b, [12.8, 0, -5.6], 0.38, 0.65);
    b.log(0.3, 7.5, P.bark, { at: [8.6, 0, -7.2], rotY: 0.15, segs: 7 });
    b.cyl(0.29, 0.02, tint(P.pine, 0.05), { at: [12.35, 0.3, -7.75], rot: [0, 0, Math.PI / 2], segs: 7 });

    // beasts: a cow in the yard, pigs rooting at the edge of the woods
    cow(b, [2.0, 0, -1.6], 1.2, 0x8a5a3a);
    pig(b, [11.4, 0, -10.2], 0.6, 0x6a5a4e);
    pig(b, [13.0, 0, -9.8], -1.0, 0x8a6a5a);
  },
};
