import { P, tint, type Builder, type BuildingDef } from '@ah/kit';
import { battens, cow, gambrel, milkCan, patch, pitched, quad, soup, wallRects } from './shared';

/*
 * A dairy farm of the 1920s, standing on a plot of its own: lane at +Z, the drive coming in on the
 * right (+X). The gambrel barn runs across the back with the silo at its west end and the hay hood at
 * its east end over the drive; the milk house, the corn crib and the barnyard are in front.
 */

const XB0 = -11;
const XB1 = 11;
const L = XB1 - XB0;
const ZC = -7.3;
const W = 11;
const ZF = ZC + W / 2;
const ZB = ZC - W / 2;
const FOUND = 0.6; // concrete foundation
const E = 3.4; // top of the stable walls, the mow floor just below
const H_LOW = 4.6;
const INSET = 1.8;
const H_UP = 2.4;
const RIDGE = E + H_LOW + H_UP;

/** A board fence on posts from p0 to p1: three boards, white-washed. */
function boardFence(b: Builder, p0: [number, number], p1: [number, number], color: number): void {
  const dx = p1[0] - p0[0];
  const dz = p1[1] - p0[1];
  const len = Math.hypot(dx, dz);
  const n = Math.max(1, Math.round(len / 2.4));
  b.group({ at: [(p0[0] + p1[0]) / 2, 0, (p0[1] + p1[1]) / 2], rotY: Math.atan2(-dz, dx) }, () => {
    for (const y of [0.35, 0.75, 1.15]) b.box(len, 0.14, 0.04, color, { at: [0, y, 0.06], jitter: false });
    for (let i = 0; i <= n; i++) b.box(0.12, 1.35, 0.12, tint(color, -0.2), { at: [-len / 2 + (len * i) / n, 0, 0], jitter: false });
  });
  b.collider(len, 0.3, { at: [(p0[0] + p1[0]) / 2, 0, (p0[1] + p1[1]) / 2], rotY: Math.atan2(-dz, dx) });
}

/** A metal ridge ventilator: the outlet of a flue drawing the stale, damp air out of the stable. */
function ventilator(b: Builder, x: number): void {
  const m = tint(P.aluminium, -0.05);
  b.box(0.8, 0.5, 0.8, P.tinRoof, { at: [x, RIDGE - 0.15, ZC] });
  b.cyl(0.32, 0.75, m, { at: [x, RIDGE + 0.3, ZC], segs: 10 });
  b.cyl(0.36, 0.08, tint(m, -0.1), { at: [x, RIDGE + 0.62, ZC], segs: 10 });
  b.cone(0.52, 0.4, m, { at: [x, RIDGE + 1.05, ZC], segs: 10 });
  b.sphere(0.08, m, { at: [x, RIDGE + 1.5, ZC], segs: 6 });
}

/** The gambrel barn: concrete stable below with rows of windows, a big clear hay mow above. */
function dairyBarn(b: Builder): void {
  const red = tint(P.barnRed, b.range(-0.02, 0.02));
  const trim = P.white;
  const roof = P.tinRoof;
  b.box(L + 0.1, FOUND, W + 0.1, P.concrete, { at: [0, 0, ZC] });
  b.box(L, E - FOUND, W, red, { at: [0, FOUND, ZC] });
  gambrel(b, L, W, H_LOW, INSET, H_UP, roof, { at: [0, E, ZC], overhang: 0.4, ends: 0.35, wall: red, thick: 0.14, ribs: 0.9 });
  // board and batten walls
  battens(b, L, E - FOUND, tint(red, -0.07), [0, FOUND, ZF], '+z', 0.55);
  battens(b, L, E - FOUND, tint(red, -0.07), [0, FOUND, ZB], '-z', 0.55);
  // white trim: corner boards, and the rake boards along the gambrel at each gable
  for (const x of [XB0, XB1]) {
    for (const z of [ZF, ZB]) b.box(0.18, E - FOUND, 0.18, trim, { at: [x, FOUND, z], jitter: false });
    const xs = x + (x > 0 ? 0.04 : -0.04);
    const pts: [number, number][] = [[ZF + 0.05, E], [ZC + W / 2 - INSET, E + H_LOW], [ZC, RIDGE], [ZC - W / 2 + INSET, E + H_LOW], [ZB - 0.05, E]];
    for (let i = 0; i < pts.length - 1; i++) b.beam([xs, pts[i][1], pts[i][0]], [xs, pts[i + 1][1], pts[i + 1][0]], 0.12, 0.2, trim, { jitter: false });
  }
  for (const z of [ZF, ZB]) b.box(L + 0.2, 0.16, 0.12, trim, { at: [0, E - 0.16, z], jitter: false });

  // the stable: rows of small windows for light, doors to the barnyard
  for (const [z, f] of [[ZF, '+z'], [ZB, '-z']] as const) {
    for (let i = -5; i <= 5; i++) {
      const x = i * 1.9;
      if (z === ZF && (i === -3 || i === 0 || i === 3)) {
        b.panel(1.35, 2.35, trim, { at: [x, 0.0, z], facing: f, depth: 0.05 });
        b.panel(1.15, 2.2, tint(red, -0.05), { at: [x, 0.0, z], facing: f, depth: 0.08 });
        b.panel(1.15, 0.07, trim, { at: [x, 1.1, z], facing: f, depth: 0.1 });
        continue;
      }
      if (z === ZB && i === 0) {
        b.panel(2.0, 2.3, trim, { at: [x, 0.0, z], facing: f, depth: 0.05 });
        b.panel(1.8, 2.2, tint(red, -0.05), { at: [x, 0.0, z], facing: f, depth: 0.08 });
        continue;
      }
      b.window(0.85, 0.72, { at: [x, 1.55, z], facing: f, frame: trim, bars: [3, 2] });
    }
  }
  // east gable: the big sliding door on its track, the hay door high up under the hood
  const xe = XB1;
  b.box(0.12, 0.14, 7.0, P.iron, { at: [xe + 0.08, 3.05, ZC] });
  b.panel(3.4, 3.0, trim, { at: [xe, 0.0, ZC + 0.8], facing: '+x', depth: 0.06 });
  b.panel(3.1, 2.85, tint(red, -0.03), { at: [xe, 0.0, ZC + 0.8], facing: '+x', depth: 0.09 });
  b.group({ at: [xe + 0.12, 0, ZC + 0.8], rotY: Math.PI / 2 }, () => {
    b.beam([-1.5, 0.1, 0], [1.5, 2.8, 0], 0.14, 0.04, trim, { jitter: false });
    b.beam([1.5, 0.1, 0], [-1.5, 2.8, 0], 0.14, 0.04, trim, { jitter: false });
  });
  b.panel(2.3, 2.5, trim, { at: [xe, E + 2.2, ZC], facing: '+x', depth: 0.06 });
  b.panel(2.1, 2.35, P.timberBlack, { at: [xe, E + 2.27, ZC], facing: '+x', depth: 0.08 });
  b.window(0.8, 0.8, { at: [xe, E + 0.6, ZC - 3.0], facing: '+x', frame: trim, bars: [2, 2] });
  b.window(0.8, 0.8, { at: [xe, E + 0.6, ZC + 3.0], facing: '+x', frame: trim, bars: [2, 2] });
  // the hay hood: the ridge run out over the hay door, the steel hay track under it
  pitched(b, 1.9, 3.4, 1.25, roof, { at: [xe + 0.95 + 0.2, RIDGE - 1.25, ZC], overhang: 0.08, ends: 0.0, noFill: true, thick: 0.1 });
  b.box(0.12, 0.16, 3.6, trim, { at: [xe + 2.2, RIDGE - 1.33, ZC] });
  b.box(5.2, 0.12, 0.1, P.iron, { at: [xe - 0.6, RIDGE - 0.75, ZC] });
  b.box(0.45, 0.28, 0.3, P.castIron, { at: [xe + 1.6, RIDGE - 1.05, ZC] });
  b.box(0.03, 1.9, 0.03, P.oakSilver, { at: [xe + 1.6, RIDGE - 2.95, ZC] });
  // the harpoon fork hanging from the carrier
  b.box(0.06, 1.0, 0.06, P.iron, { at: [xe + 1.6, RIDGE - 3.95, ZC] });
  b.box(0.36, 0.05, 0.05, P.iron, { at: [xe + 1.6, RIDGE - 3.95, ZC] });
  // west gable: a door to the feed room by the silo
  b.panel(1.2, 2.2, tint(red, -0.05), { at: [XB0, 0.0, ZC - 2.2], facing: '-x', depth: 0.08 });
  b.panel(2.3, 2.5, trim, { at: [XB0, E + 2.2, ZC], facing: '-x', depth: 0.06 });
  b.panel(2.1, 2.35, tint(red, -0.06), { at: [XB0, E + 2.27, ZC], facing: '-x', depth: 0.08 });

  for (const x of [-6.6, 0, 6.6]) ventilator(b, x);
  b.collider(L + 0.3, W + 0.3, { at: [0, 0, ZC] });
}

/** The concrete stave silo, bound with steel hoops, a metal dome, and the chute down to the barn. */
function silo(b: Builder): void {
  const sx = -13.9;
  const sz = -5.0;
  const r = 2.15;
  const h = 13.2;
  const c = tint(P.concrete, 0.02);
  b.cyl(r + 0.12, 0.3, P.concreteDark, { at: [sx, 0, sz], segs: 14 });
  b.cyl(r, h, c, { at: [sx, 0.3, sz], segs: 14 });
  for (let i = 1; i <= 11; i++) b.cyl(r + 0.03, 0.06, P.iron, { at: [sx, 0.3 + i * 1.12, sz], segs: 14, jitter: false });
  b.dome(r + 0.1, tint(P.aluminium, -0.08), { at: [sx, h + 0.3, sz], squash: 0.55, segs: 14 });
  b.box(0.7, 0.6, 0.6, tint(P.aluminium, -0.08), { at: [sx + 0.9, h + 0.6, sz] });
  // the chute: a boarded shaft with the doors and the ladder inside it, down into the feed room
  const red = tint(P.barnRed, 0.02);
  b.box(0.75, h, 0.95, red, { at: [sx + r + 0.2, 0.3, sz] });
  b.shed(0.85, 1.05, 0.5, P.tinRoof, { at: [sx + r + 0.2, h + 0.3, sz], high: '-x' });
  b.box(1.0, 2.8, 2.4, red, { at: [XB0 - 0.5, 0, sz] });
  b.shed(1.2, 2.6, 0.5, P.tinRoof, { at: [XB0 - 0.6, 2.8, sz], high: '+x' });
  b.collider(r * 2 + 0.4, r * 2 + 0.4, { at: [sx, 0, sz] });
  b.collider(1.6, 2.6, { at: [XB0 - 0.7, 0, sz] });
}

/** The milk house: whitewashed concrete block, a ventilator, a screen door, the cans drying on a rack. */
function milkHouse(b: Builder): void {
  const mx = 7.8;
  const mz = 4.0;
  const w = 3.8;
  const d = 3.0;
  const h = 2.7;
  const block = P.concreteWhite;
  b.box(w, h, d, block, { at: [mx, 0, mz] });
  // block courses
  const courses: [number, number, number, number][] = [];
  for (let y = 0.2; y < h; y += 0.2) courses.push([0, y, w - 0.02, 0.015]);
  wallRects(b, courses, tint(block, -0.08), [mx, 0, mz + d / 2], '+z', 0.01);
  wallRects(b, courses.map(([u, y, , hh]) => [u, y, d - 0.02, hh]), tint(block, -0.08), [mx + w / 2, 0, mz], '+x', 0.01);
  pitched(b, w, d, 1.1, P.tinRoof, { at: [mx, h, mz], overhang: 0.3, ends: 0.25, wall: block, thick: 0.08 });
  b.box(0.55, 0.45, 0.55, P.white, { at: [mx, h + 0.95, mz] });
  b.pyramid(0.75, 0.75, 0.35, P.tinRoof, { at: [mx, h + 1.4, mz] });
  b.panel(1.05, 2.1, P.white, { at: [mx - 0.7, 0, mz + d / 2], facing: '+z', depth: 0.05 });
  b.panel(0.85, 1.95, tint(P.windowDark, 0.12), { at: [mx - 0.7, 0.05, mz + d / 2], facing: '+z', depth: 0.07 });
  b.window(0.9, 0.9, { at: [mx + 0.9, 1.2, mz + d / 2], facing: '+z', frame: P.white, bars: [2, 2] });
  b.window(0.9, 0.9, { at: [mx + w / 2, 1.2, mz], facing: '+x', frame: P.white, bars: [2, 2] });
  b.panel(0.9, 2.0, P.white, { at: [mx - w / 2, 0, mz - 0.4], facing: '-x', depth: 0.07 });
  // the can rack: cans upturned to drain and dry in the sun
  const rx = mx + w / 2 + 0.75;
  for (const z of [mz - 1.1, mz + 1.1]) for (const x of [rx - 0.5, rx + 0.5]) b.box(0.08, 0.9, 0.08, P.oakSilver, { at: [x, 0, z] });
  b.box(1.2, 0.08, 2.4, P.oakSilver, { at: [rx, 0.9, mz] });
  for (const z of [mz - 0.8, mz - 0.25, mz + 0.3, mz + 0.85]) milkCan(b, [rx, 0.98, z], true);
  b.collider(w + 0.2, d + 0.2, { at: [mx, 0, mz] });
  b.collider(1.3, 2.5, { at: [rx, 0, mz] });
}

/** The corn crib: walls of spaced slats leaning outward, so the ears dry and the rain runs off. */
function cornCrib(b: Builder): void {
  const cx = -10.6;
  const cz = 6.4;
  const len = 6.4;
  const y0 = 0.6;
  const y1 = 3.6;
  const b0 = 0.65;
  const b1 = 1.0;
  const slat = tint(P.oakSilver, -0.08);
  for (const x of [-len / 2 + 0.3, 0, len / 2 - 0.3]) for (const s of [-1, 1]) b.box(0.3, y0, 0.3, P.concrete, { at: [cx + x, 0, cz + s * (b0 - 0.15)] });
  b.box(len + 0.1, 0.12, b0 * 2 + 0.1, P.oak, { at: [cx, y0 - 0.12, cz] });
  b.loose(() => {
    b.extrude([[-b0, 0], [b0, 0], [b1, y1 - y0], [-b1, y1 - y0]], len - 0.1, P.gold, { at: [cx, y0, cz], rotY: Math.PI / 2 });
  });
  const out: number[] = [];
  for (const s of [1, -1]) {
    for (let y = 0.05; y < y1 - y0 - 0.1; y += 0.26) {
      const f0 = y / (y1 - y0);
      const f1 = (y + 0.13) / (y1 - y0);
      const z0 = cz + s * (b0 + (b1 - b0) * f0 + 0.03);
      const z1 = cz + s * (b0 + (b1 - b0) * f1 + 0.03);
      quad(out, [cx - len / 2, y0 + y, z0], [cx + len / 2, y0 + y, z0], [cx + len / 2, y0 + y + 0.13, z1], [cx - len / 2, y0 + y + 0.13, z1]);
    }
  }
  soup(b, out, slat);
  for (const s of [-1, 1]) {
    b.extrude([[-b0 - 0.05, 0], [b0 + 0.05, 0], [b1 + 0.06, y1 - y0], [-b1 - 0.06, y1 - y0]], 0.08, slat, { at: [cx + s * (len / 2 - 0.0), y0, cz], rotY: Math.PI / 2 });
    for (const x of [-len / 4, len / 4]) b.box(0.1, y1 - y0, 0.1, P.oakSilver, { at: [cx + x, y0, cz + s * ((b0 + b1) / 2 + 0.06)], rot: [s * -0.12, 0, 0] });
  }
  pitched(b, len, b1 * 2, 0.9, P.tinRoof, { at: [cx, y1, cz], overhang: 0.3, ends: 0.25, wall: slat, thick: 0.08 });
  b.collider(len + 0.4, b1 * 2 + 0.4, { at: [cx, 0, cz] });
}

/** A light grey tractor of the Fordson kind: big lugged rear wheels, small front ones, no cab. */
function tractor(b: Builder, at: [number, number, number], rotY: number): void {
  return b.loose(() => {
    const grey = 0x6d7175;
    b.group({ at, rotY }, () => {
      b.box(0.62, 0.6, 1.8, grey, { at: [0, 0.55, 0.35] });
      b.box(0.55, 0.5, 0.3, tint(grey, -0.1), { at: [0, 0.6, 1.35] });
      b.box(0.5, 0.15, 0.5, tint(grey, 0.05), { at: [0, 1.15, 0.75] });
      b.cyl(0.05, 0.6, P.black, { at: [0.12, 1.15, 0.95], segs: 6 });
      b.beam([0, 1.15, -0.2], [0, 1.6, 0.25], 0.05, 0.05, P.black);
      b.cyl(0.2, 0.04, P.black, { at: [0, 1.6, 0.27], rot: [0.9, 0, 0], segs: 8 });
      b.box(0.42, 0.06, 0.38, P.black, { at: [0, 1.25, -0.6] });
      b.box(0.06, 0.45, 0.06, P.black, { at: [0, 0.82, -0.6] });
      b.sym((s) => {
        b.log(0.62, 0.32, 0x3a3a3a, { at: [s * 0.62, 0, -0.45], segs: 12 });
        b.log(0.36, 0.2, 0x3a3a3a, { at: [s * 0.45, 0, 1.25], segs: 10 });
        b.box(0.32, 0.06, 0.9, grey, { at: [s * 0.62, 1.28, -0.45] });
      });
    });
    b.collider(2.0, 3.0, { at, rotY });
  });
}

/** A flat hay wagon with a load of loose hay, standing under the hood to be forked up into the mow. */
function hayWagon(b: Builder, at: [number, number, number]): void {
  return b.loose(() => {
    b.group({ at }, () => {
      b.box(2.0, 0.12, 4.4, P.oak, { at: [0, 1.0, 0] });
      for (const z of [-2.15, 2.15]) b.box(2.0, 0.9, 0.08, P.oak, { at: [0, 1.1, z] });
      for (const z of [-1.5, 1.4]) b.sym((s) => b.log(z < 0 ? 0.52 : 0.42, 0.1, P.oakDark, { at: [s * 1.0, 0, z], axis: 'x', segs: 10 }));
      b.blob(1.3, tint(P.grassDry, 0.04), { at: [0, 1.55, 0], stretch: [0.85, 0.65, 1.55] });
      b.beam([0, 0.5, 2.2], [0, 0.4, 3.6], 0.08, 0.08, P.oak);
    });
    b.collider(2.2, 4.6, { at });
  });
}

export const dairyFarm: BuildingDef = {
  id: 'dairy-farm',
  name: 'Dairy farm',
  style: 'American industrial farm',
  date: 'c. 1925',
  summary:
    'By the 1920s the farms round the town lived by selling milk to the cities. The new barn is not framed with hewn timbers but with light sawn planks nailed and bolted into trusses, which leave the gambrel roof clear of beams; ' +
    'the great mow holds loose hay that a fork lifts through the hay hood and runs along a steel track under the ridge. ' +
    'Below, the cows stand in rows on a concrete floor, lit by rows of windows and aired by flues to the ventilators on the ridge, as the city health rules came to demand, and the milk is cooled in a separate milk house before the cans go out to the lane for the dairy’s truck. ' +
    'The silo holds chopped green maize as silage, so the cows can be fed and milked all winter.',
  materials: ['sawn plank frame', 'board and batten', 'concrete', 'concrete staves', 'galvanised steel roofing', 'concrete block'],
  lookFor: [
    { label: 'Gambrel roof', note: 'Two slopes on each side, the lower one steep: the plank trusses leave the whole roof space free for hay.', at: [-4.0, E + H_LOW - 0.5, ZF - 1.5] },
    { label: 'Hay hood and hay track', note: 'The ridge runs out over the hay door; a fork lifts hay off the wagon and a carrier runs it along a steel track into the mow.', at: [XB1 + 1.6, RIDGE - 1.1, ZC] },
    { label: 'Ridge ventilators', note: 'Metal ventilators draw the warm, damp air of the cows out of the stable through flues in the walls.', at: [0, RIDGE + 1.1, ZC] },
    { label: 'Concrete stave silo', note: 'Chopped green maize packed in airtight and left to ferment keeps as silage: winter feed that keeps the milk coming.', at: [-13.9, 8.0, -2.85] },
    { label: 'Milk house', note: 'Health rules kept the milk away from the stable: it was strained and cooled here in tanks of cold water, and the cans washed and dried in the sun.', at: [7.8, 2.2, 5.55] },
  ],
  influences: ['balloon-frame'],
  build(b) {
    patch(b, 33.4, 29.4, tint(P.grass, -0.02), [0, 0], 0.02);
    // the drive from the lane to the hay door and the milk house, the trodden barnyard
    patch(b, 3.2, 26.0, tint(P.gravel, -0.04), [13.4, 1.6], 0.04);
    patch(b, 4.6, 2.6, tint(P.gravel, -0.04), [10.4, 7.0], 0.04);
    patch(b, 14.0, 9.6, tint(P.earth, -0.02), [-2.0, 3.0], 0.035);

    dairyBarn(b);
    silo(b);
    milkHouse(b);
    cornCrib(b);

    // the barnyard fence and the herd
    const fence = P.white;
    boardFence(b, [-9.0, ZF + 0.2], [-9.0, 7.8], fence);
    boardFence(b, [-9.0, 7.8], [0.6, 7.8], fence);
    boardFence(b, [3.6, 7.8], [5.0, 7.8], fence);
    boardFence(b, [5.0, 7.8], [5.0, ZF + 0.2], fence);
    b.cyl(0.85, 0.6, tint(P.aluminium, -0.1), { at: [-6.6, 0, 5.6], segs: 12 });
    b.cyl(0.78, 0.62, P.water, { at: [-6.6, 0, 5.6], segs: 12, jitter: false });
    b.collider(1.8, 1.8, { at: [-6.6, 0, 5.6] });
    cow(b, [-4.4, 0, 1.6], 0.5, 0xf2f0ea, { holstein: true });
    cow(b, [-1.8, 0, 4.6], 2.3, 0xf2f0ea, { holstein: true });
    cow(b, [1.8, 0, 2.2], -0.9 + b.range(-0.2, 0.2), 0xf2f0ea, { holstein: true });
    if (b.chance(0.7)) cow(b, [-7.0, 0, 2.4], 1.6, 0xf2f0ea, { holstein: true });

    tractor(b, [3.0, 0, 10.6], Math.PI / 2 + 0.25);
    hayWagon(b, [13.4, 0, ZC]);

    // the milk stand at the lane, at the height of a truck bed
    const sx = 11.0;
    const sz = 13.6;
    for (const [dx, dz] of [[-0.85, -0.55], [0.85, -0.55], [0.85, 0.55], [-0.85, 0.55]]) b.box(0.12, 1.1, 0.12, P.oakSilver, { at: [sx + dx, 0, sz + dz] });
    b.box(2.0, 0.1, 1.3, P.oakSilver, { at: [sx, 1.1, sz] });
    for (const dx of [-0.6, -0.2, 0.2, 0.6]) milkCan(b, [sx + dx, 1.2, sz]);
    b.collider(2.1, 1.4, { at: [sx, 0, sz] });

    // a shade tree in the corner by the lane
    b.tree(8, { at: [-14.4, 0, 12.0], kind: 'round' });
    b.collider(0.8, 0.8, { at: [-14.4, 0, 12.0] });
  },
};
