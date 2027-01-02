import { P, tint, type Builder, type BuildingDef } from '@ah/kit';
import { battens, cow, horse, paling, patch, pitched, quad, soup, stoneWall, wallRects } from './shared';

/*
 * The Pennsylvania German farm, c. 1795. Lane at +Z. The barn stands across the back of the plot
 * with its forebay to the south (+Z, toward the lane and the sun) over a walled barnyard; its bank
 * and ramp are at the back (-Z). The stone house stands by the lane on the right, with the smokehouse,
 * the springhouse and the four-square garden behind it.
 */

// the barn: long axis along X
const XB0 = -16;
const XB1 = 2;
const L = XB1 - XB0;
const XC = (XB0 + XB1) / 2;
const ZR = -7.5; // rear (bank) wall
const ZS = 2.0; // stable front wall, under the forebay
const ZF = 4.4; // forebay front: an overhang of 2.4 m, the classic eight feet
const LH = 2.8; // the upper (threshing) floor
const E = 7.2; // eaves
const RISE = 5.0;
const ZM = (ZR + ZF) / 2;
const HALF = (ZF - ZR) / 2;
const T = 0.6; // gable wall thickness
const RAMP = 7.0;
const DOOR = 3.8; // threshing doors

/** Roof height above the eaves plane at a given z (the underside of the roof). */
const roofY = (z: number) => E + RISE * (1 - Math.abs(z - ZM) / HALF);

/** Dressed corner stones on both faces of a vertical corner, from y 0 to `top`. */
function quoins(b: Builder, x: number, z: number, top: number, color: number): void {
  const sx = x > XC ? 1 : -1;
  const sz = z > ZM ? 1 : -1;
  const gable: [number, number, number, number][] = [];
  const side: [number, number, number, number][] = [];
  let k = 0;
  for (let y = 0.05; y + 0.42 < top; y += 0.5, k++) {
    const a = k % 2 ? 0.75 : 0.45;
    const c = k % 2 ? 0.4 : 0.58;
    gable.push([0, y, a, 0.42]);
    side.push([0, y, c, 0.42]);
  }
  // on the gable face: u runs along -z for a +x face; shift each block so it starts at the corner
  const gableFacing = sx > 0 ? '+x' : '-x';
  const g = gable.map(([, y, w, h]) => [(sx > 0 ? sz : -sz) * (w / 2), y, w, h] as [number, number, number, number]);
  wallRects(b, g, color, [x, 0, z], gableFacing, 0.035);
  const sideFacing = sz > 0 ? '+z' : '-z';
  const s = side.map(([, y, w, h]) => [(sz > 0 ? sx : -sx) * -(w / 2), y, w, h] as [number, number, number, number]);
  wallRects(b, s, color, [x, 0, z], sideFacing, 0.035);
}

/** A louvred ventilator: a framed opening filled with sloping boards. */
function louvre(b: Builder, x: number, y: number, z: number, w: number, h: number, frame: number): void {
  b.panel(w, h, frame, { at: [x, y, z], facing: '+z', depth: 0.06 });
  b.panel(w - 0.14, h - 0.14, P.timberBlack, { at: [x, y + 0.07, z], facing: '+z', depth: 0.075 });
  const n = Math.round((h - 0.14) / 0.16);
  const out: number[] = [];
  for (let i = 0; i < n; i++) {
    const yy = y + 0.1 + i * 0.16;
    quad(out, [x - w / 2 + 0.08, yy, z + 0.14], [x + w / 2 - 0.08, yy, z + 0.14], [x + w / 2 - 0.08, yy + 0.13, z + 0.06], [x - w / 2 + 0.08, yy + 0.13, z + 0.06]);
  }
  soup(b, out, tint(frame, -0.15));
}

/** A painted star on a white ring, facing +z, centred on (x, y): two four-pointed stars make eight points. */
function barnStar(b: Builder, x: number, y: number, z: number, r: number, field: number, a: number, c: number): void {
  const circle = (rr: number, n = 20): [number, number][] => Array.from({ length: n }, (_, i) => [Math.cos((i / n) * Math.PI * 2) * rr, Math.sin((i / n) * Math.PI * 2) * rr]);
  const star = (ro: number, ri: number, rot: number): [number, number][] =>
    Array.from({ length: 8 }, (_, i) => {
      const t = rot + (i / 8) * Math.PI * 2;
      const rr = i % 2 ? ri : ro;
      return [Math.cos(t) * rr, Math.sin(t) * rr];
    });
  b.extrude(circle(r), 0.03, P.white, { at: [x, y, z + 0.015], jitter: false });
  b.extrude(circle(r * 0.86), 0.03, field, { at: [x, y, z + 0.03], jitter: false });
  b.extrude(star(r * 0.66, r * 0.17, Math.PI / 4), 0.03, c, { at: [x, y, z + 0.045], jitter: false });
  b.extrude(star(r * 0.84, r * 0.2, Math.PI / 2), 0.03, a, { at: [x, y, z + 0.06], jitter: false });
  b.extrude(circle(r * 0.14, 10), 0.03, P.white, { at: [x, y, z + 0.075], jitter: false });
}

/** The barn, everything but its revisions. */
function bankBarn(b: Builder, boards: number): void {
  const stone = tint(P.fieldstone, b.range(-0.03, 0.02));
  const dressed = tint(P.limestone, -0.04);
  const roof = P.cedarShake;
  const yS = roofY(ZS);

  // the stable storey of fieldstone and the timber upper storey with its forebay
  b.box(L, LH, ZS - ZR, stone, { at: [XC, 0, (ZR + ZS) / 2] });
  b.box(L - 0.04, E - LH, ZF - ZR, boards, { at: [XC, LH, ZM] });
  // the stone gable ends, carried up to the roof over the stable part of the barn
  for (const x of [XB0 + T / 2, XB1 - T / 2]) {
    b.extrude(
      [[-ZR, 0], [-ZS, 0], [-ZS, yS], [-ZM, E + RISE], [-ZR, E]],
      T,
      stone,
      { at: [x, 0, 0], rotY: Math.PI / 2 },
    );
  }
  for (const x of [XB0, XB1]) {
    quoins(b, x, ZS, yS - 0.4, dressed);
    quoins(b, x, ZR, E - 0.3, dressed);
  }
  pitched(b, L - 0.04, ZF - ZR, RISE, roof, { at: [XC, E, ZM], overhang: 0.45, ends: 0.32, wall: boards, thick: 0.13, courses: 9 });

  // the forebay: joists cantilevered over the stable wall, a sill along the front
  const joists = 19;
  for (let i = 0; i < joists; i++) {
    const x = XB0 + 0.45 + (i * (L - 0.9)) / (joists - 1);
    b.box(0.2, 0.26, ZF - ZS + 0.05, tint(P.oak, -0.05), { at: [x, LH - 0.26, (ZS + ZF) / 2 - 0.02], jitter: false });
  }
  b.box(L - 0.04, 0.3, 0.26, P.oak, { at: [XC, LH - 0.3, ZF - 0.13] });

  // forebay front: battens, louvred ventilators, two granary windows
  battens(b, L - 0.04, E - LH, tint(boards, -0.08), [XC, LH, ZF], '+z', 0.5);
  for (const x of [-12.0, -8.65, -5.35, -2.05]) louvre(b, x, LH + 0.75, ZF, 0.75, 1.35, tint(P.oak, 0.05));
  for (const x of [-14.95, 0.95]) b.window(0.65, 0.8, { at: [x, LH + 1.0, ZF], facing: '+z', frame: tint(P.oak, 0.05), bars: [2, 2] });

  // the stable wall under the forebay: Dutch doors and small windows
  for (const x of [-14.0, -10.5, -7.0, -3.5, 0.0]) {
    b.panel(1.25, 2.2, dressed, { at: [x, 0, ZS], facing: '+z', depth: 0.04 });
    b.panel(1.05, 2.05, tint(P.oak, -0.04), { at: [x, 0, ZS], facing: '+z', depth: 0.07 });
    b.panel(1.05, 0.06, P.oakDark, { at: [x, 1.05, ZS], facing: '+z', depth: 0.09 });
  }
  for (const x of [-12.25, -8.75, -5.25, -1.75]) b.window(0.6, 0.6, { at: [x, 1.15, ZS], facing: '+z', frame: dressed, bars: [2, 2] });

  // gable ends: ventilation slits in a triangle, a small stable window below
  for (const [x, f] of [[XB0, '-x'], [XB1, '+x']] as const) {
    const slits: [number, number][] = [[4.0, -2.6], [4.0, 0], [4.0, 2.6], [5.9, -1.3], [5.9, 1.3], [7.9, 0], [9.8, 0]];
    const rects: [number, number, number, number][] = slits.map(([y, u]) => [u, y, 0.14, 1.0]);
    wallRects(b, rects, P.timberBlack, [x, 0, ZM], f, 0.03);
    b.window(0.6, 0.6, { at: [x, 1.2, -4.5], facing: f, frame: dressed, bars: [2, 2] });
    b.window(0.6, 0.6, { at: [x, 1.2, -0.8], facing: f, frame: dressed, bars: [2, 2] });
  }

  // the bank side: battens, the big threshing doors standing open onto the floor
  battens(b, L - 0.04, E - LH, tint(boards, -0.08), [XC, LH, ZR], '-z', 0.5, [[-3.95, 3.95]]);
  b.panel(DOOR, 4.0, P.timberBlack, { at: [XC, LH, ZR], facing: '-z', depth: 0.04 });
  b.box(DOOR - 0.1, 0.06, 1.5, tint(P.oak, -0.08), { at: [XC, LH - 0.02, ZR + 0.8] });
  for (const s of [-1, 1]) b.panel(DOOR / 2, 4.0, tint(boards, -0.05), { at: [XC + s * (DOOR * 0.75 + 0.05), LH, ZR], facing: '-z', depth: 0.1 });
  b.box(DOOR + 0.5, 0.22, 0.22, P.oak, { at: [XC, LH + 4.0, ZR - 0.11] });

  // the bank: earth heaped against the stable wall, a ramp between stone wing walls up to the doors
  const turf = tint(P.turf, -0.02);
  for (const s of [-1, 1]) {
    const x0 = s < 0 ? XB0 : XC + 2.9;
    const x1 = s < 0 ? XC - 2.9 : XB1;
    b.solid(() => b.extrude(
      [[-ZR, 0], [-ZR, LH - 0.35], [-(ZR - 1.2), LH - 0.75], [-(ZR - 2.4), 1.3], [-(ZR - 3.4), 0.45], [-(ZR - 4.0), 0]],
      x1 - x0,
      turf,
      { at: [(x0 + x1) / 2, 0, 0], rotY: Math.PI / 2 },
    ));
    b.collider(x1 - x0, 3.6, { at: [(x0 + x1) / 2, 0, ZR - 1.8] });
  }
  b.solid(() => b.extrude([[-ZR, 0], [-ZR, LH], [-(ZR - RAMP), 0]], 5.2, tint(P.earth, 0.04), { at: [XC, 0, 0], rotY: Math.PI / 2 }));
  // the wheel track up the ramp
  const k = LH / RAMP;
  const track: number[] = [];
  quad(track, [XC - 1.6, 0.04, ZR - RAMP], [XC + 1.6, 0.04, ZR - RAMP], [XC + 1.6, LH + 0.03, ZR], [XC - 1.6, LH + 0.03, ZR]);
  soup(b, track, tint(P.gravel, -0.06));
  for (const s of [-1, 1]) {
    b.extrude([[-ZR, 0], [-ZR, LH + 0.35], [-(ZR - RAMP), 0.35], [-(ZR - RAMP), 0]], 0.5, stone, { at: [XC + s * 2.85, 0, 0], rotY: Math.PI / 2 });
    b.collider(0.5, RAMP, { at: [XC + s * 2.85, 0, ZR - RAMP / 2] });
  }
  // walkable: the ramp in short level steps, and the threshing floor inside the doors
  const steps = 14;
  for (let i = 0; i < steps; i++) {
    const z = ZR - RAMP + ((i + 0.5) * RAMP) / steps;
    b.deck(5.0, RAMP / steps + 0.02, (ZR - z < RAMP ? RAMP - (ZR - z) : 0) * k + 0.02, { at: [XC, 0, z] });
  }
  b.deck(DOOR, ZS - 0.6 - ZR, LH, { at: [XC, 0, (ZR + ZS - 0.6) / 2] });

  // colliders: the mows and stables either side of the floor, and the stable wall behind the floor
  const side = XC - DOOR / 2 - XB0;
  b.collider(side, ZS - ZR, { at: [XB0 + side / 2, 0, (ZR + ZS) / 2] });
  b.collider(side, ZS - ZR, { at: [XB1 - side / 2, 0, (ZR + ZS) / 2] });
  b.collider(DOOR, 0.6, { at: [XC, 0, ZS - 0.3] });
}

/** The stone farmhouse: two storeys, a symmetrical five-bay front, a pent eave, chimneys in the gables. */
function farmhouse(b: Builder): void {
  const hx = 10.6;
  const hz = 6.6;
  const W = 10.0;
  const D = 7.6;
  const top = 5.7;
  const rise = 3.7;
  const stone = tint(P.fieldstoneWarm, b.range(-0.03, 0.02));
  const dressed = tint(P.limestone, -0.02);
  const zf = hz + D / 2;
  const zb = hz - D / 2;
  const trim = P.white;
  const shut = b.pick([P.shutterGreen, tint(P.doorRed, -0.05), P.shutterGreen]);
  b.box(W, top, D, stone, { at: [hx, 0, hz] });
  b.box(W + 0.1, 0.3, D + 0.1, tint(stone, -0.06), { at: [hx, 0, hz] });
  pitched(b, W, D, rise, P.cedarShake, { at: [hx, top, hz], overhang: 0.4, ends: 0.25, wall: stone, thick: 0.12, courses: 7 });
  b.box(W + 0.5, 0.18, 0.3, trim, { at: [hx, top - 0.18, zf + 0.15] });
  b.box(W + 0.5, 0.18, 0.3, trim, { at: [hx, top - 0.18, zb - 0.15] });
  for (const s of [-1, 1]) b.chimney(0.9, 2.0, 0.7, stone, { at: [hx + s * (W / 2 - 0.55), top + rise - 0.85, hz] });

  // the front: five bays, the door in the middle, nine-over-six sash below and six-over-six above
  const bays = [-3.6, -1.8, 0, 1.8, 3.6];
  for (const u of bays) {
    if (u !== 0) {
      b.window(0.95, 1.6, { at: [hx + u, 0.95, zf], facing: '+z', frame: trim, bars: [3, 5] });
      b.sym((s) => b.panel(0.48, 1.62, shut, { at: [hx + u + s * 0.75, 0.94, zf], facing: '+z', depth: 0.07 }));
    }
    b.window(0.95, 1.4, { at: [hx + u, 3.55, zf], facing: '+z', frame: trim, bars: [3, 4] });
  }
  b.panel(1.25, 2.55, trim, { at: [hx, 0.3, zf], facing: '+z', depth: 0.05 });
  b.panel(1.0, 2.0, tint(P.doorGreen, 0.02), { at: [hx, 0.3, zf], facing: '+z', depth: 0.08 });
  b.window(1.0, 0.4, { at: [hx, 2.35, zf], facing: '+z', frame: trim, bars: [4, 1] });
  b.box(1.8, 0.3, 0.9, dressed, { at: [hx, 0, zf + 0.45] });
  // the pent eave across the front between the storeys
  b.shed(W + 0.3, 0.85, 0.4, P.cedarShake, { at: [hx, 2.95, zf + 0.42], high: '-z' });
  b.box(W + 0.3, 0.12, 0.06, trim, { at: [hx, 2.88, zf + 0.84] });
  // gable ends: a window to each floor, two small attic windows and the datestone between them
  for (const [x, f] of [[hx - W / 2, '-x'], [hx + W / 2, '+x']] as const) {
    b.window(0.95, 1.5, { at: [x, 0.95, hz - 1.6], facing: f, frame: trim, bars: [3, 5] });
    b.window(0.95, 1.35, { at: [x, 3.55, hz - 1.6], facing: f, frame: trim, bars: [3, 4] });
    b.sym((s) => b.window(0.55, 0.65, { at: [x, top + 0.5, hz + s * 1.3], facing: f, frame: trim, bars: [2, 2] }));
  }
  b.panel(0.9, 0.6, dressed, { at: [hx - W / 2, top + 1.55, hz], facing: '-x', depth: 0.06 });
  wallRects(b, [[0, 0.12, 0.6, 0.06], [0, 0.28, 0.5, 0.06], [0, 0.42, 0.3, 0.05]], tint(dressed, -0.3), [hx - W / 2 - 0.04, top + 1.55, hz], '-x', 0.03);
  // the cellar bulkhead on the east gable
  b.shed(1.5, 1.7, 0.75, tint(P.oak, -0.03), { at: [hx + W / 2 + 0.75, 0, hz + 1.6], high: '-x' });
  // the back: a door, windows
  b.panel(1.0, 2.0, tint(P.oak, -0.05), { at: [hx + 1.8, 0.3, zb], facing: '-z', depth: 0.08 });
  for (const u of [-3.6, -0.9, 3.6]) b.window(0.95, 1.6, { at: [hx + u, 0.95, zb], facing: '-z', frame: trim, bars: [3, 5] });
  for (const u of [-3.6, -0.9, 1.8, 3.6]) b.window(0.95, 1.4, { at: [hx + u, 3.55, zb], facing: '-z', frame: trim, bars: [3, 4] });
  b.collider(W + 0.3, D + 0.3, { at: [hx, 0, hz] });
  // the dooryard path to the lane
  patch(b, 1.6, 15 - zf - 0.9, tint(P.gravel, -0.03), [hx, (zf + 0.9 + 15) / 2], 0.04);
}

/** The springhouse: a little stone house over the spring, its cold water running through a trough inside. */
function springhouse(b: Builder, x: number, z: number): void {
  const stone = tint(P.fieldstone, 0.03);
  b.box(3.0, 2.5, 3.8, stone, { at: [x, 0, z] });
  pitched(b, 3.0, 3.8, 1.6, P.cedarShake, { at: [x, 2.5, z], ridge: 'z', overhang: 0.3, ends: 0.35, wall: stone, thick: 0.1, courses: 3 });
  b.panel(0.95, 1.85, tint(P.oak, -0.06), { at: [x, 0, z + 1.9], facing: '+z', depth: 0.07 });
  b.panel(0.5, 0.45, P.timberBlack, { at: [x, 2.65, z + 1.9], facing: '+z', depth: 0.05 });
  b.window(0.5, 0.4, { at: [x - 1.5, 1.4, z - 0.4], facing: '-x', frame: P.oak, bars: [2, 1] });
  // the run of water leaving it
  b.panel(0.35, 0.18, P.timberBlack, { at: [x + 1.5, 0.02, z - 0.6], facing: '+x', depth: 0.05 });
  patch(b, 16.8 - (x + 1.5), 0.45, P.water, [(x + 1.5 + 16.8) / 2, z - 0.6], 0.035);
  b.collider(3.2, 4.0, { at: [x, 0, z] });
}

/** The smokehouse: a windowless little stone house with a vent under the eaves. */
function smokehouse(b: Builder, x: number, z: number): void {
  const stone = tint(P.fieldstoneWarm, -0.04);
  b.box(2.3, 2.3, 2.3, stone, { at: [x, 0, z] });
  pitched(b, 2.3, 2.3, 1.3, P.cedarShake, { at: [x, 2.3, z], overhang: 0.25, ends: 0.2, wall: stone, thick: 0.1, courses: 2 });
  b.panel(0.85, 1.7, P.oakDark, { at: [x, 0, z + 1.15], facing: '+z', depth: 0.07 });
  b.sym((s) => b.panel(0.3, 0.2, P.timberBlack, { at: [x + s * 1.15, 2.6, z], facing: s > 0 ? '+x' : '-x', depth: 0.04 }));
  b.collider(2.4, 2.4, { at: [x, 0, z] });
}

/** The four-square garden: four raised beds divided by cross paths inside a paling fence. */
function fourSquare(b: Builder): void {
  const x0 = 6.0;
  const x1 = 15.8;
  const z0 = -14.2;
  const z1 = -7.0;
  const cx = (x0 + x1) / 2;
  const cz = (z0 + z1) / 2;
  patch(b, x1 - x0, z1 - z0, tint(P.gravel, 0.02), [cx, cz], 0.035);
  const bw = (x1 - x0 - 1.6) / 2;
  const bd = (z1 - z0 - 1.6) / 2;
  const greens = [P.leaf, P.leafDark, tint(P.leaf, 0.08), P.hedge];
  let g = 0;
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const bx = cx + sx * (bw / 2 + 0.4);
      const bz = cz + sz * (bd / 2 + 0.4);
      b.box(bw, 0.22, bd, tint(P.oak, -0.08), { at: [bx, 0, bz], jitter: false });
      b.lasting(() => {
        b.box(bw - 0.16, 0.24, bd - 0.16, P.soil, { at: [bx, 0, bz], jitter: false });
        const rows = 5;
        for (let r = 0; r < rows; r++) {
          const c = greens[(g + r) % greens.length];
          b.box(bw - 0.5, 0.22, 0.32, c, { at: [bx, 0.24, bz - bd / 2 + 0.45 + (r * (bd - 0.9)) / (rows - 1)], jitter: false });
        }
      });
      g++;
    }
  }
  // a rose or herb bush at the crossing
  b.lasting(() => {
    b.blob(0.45, tint(P.hedge, 0.04), { at: [cx, 0.4, cz], detail: 0 });
  });
  paling(b, [x0, z0], [x1, z0]);
  paling(b, [x1, z0], [x1, z1]);
  paling(b, [x0, z1], [x0, z0]);
  paling(b, [x0, z1], [cx - 0.6, z1]);
  paling(b, [cx + 0.6, z1], [x1, z1]);
}

export const bankBarnFarm: BuildingDef = {
  id: 'bank-barn-farm',
  name: 'Pennsylvania German farm',
  style: 'Pennsylvania German',
  date: 'c. 1795',
  summary:
    'Two generations on, the clearing has become a settled farm, and its pride is the Pennsylvania barn. It is built into a bank so that loaded wagons drive straight onto the threshing floor between the haymows of the upper storey, while horses and cattle stand in the stone stable below; ' +
    'on the downhill side the upper floor runs out over the stable doors as a forebay, sheltering them and the barnyard, which faces south into the sun. ' +
    'Its ancestors were probably the bank barns of Switzerland and southern Germany, but here it grew bigger and became the barn of English and Scots-Irish farmers too. ' +
    'The stone house takes its symmetrical front from the Georgian pattern books and keeps the German pent eave; behind it are a smokehouse, a springhouse to keep milk and butter cool, and a four-square kitchen garden.',
  materials: ['fieldstone', 'oak frame', 'weatherboards', 'split oak shingles', 'limestone dressings'],
  modelledOn:
    'The forebay bank barns of Berks, Lehigh and Lancaster counties: a generic example of the type Robert Ensminger calls the standard Pennsylvania barn (built from about 1790), with a cantilevered forebay and stone gable ends; not one particular barn.',
  lookFor: [
    { label: 'Forebay', note: 'The upper storey overhangs the stable wall by about 2.4 m (eight feet) on cantilevered joists, keeping the rain off the stable doors and the cattle in the yard.', at: [-9.0, LH - 0.2, ZF - 0.2] },
    { label: 'Bank and threshing doors', note: 'The ramp of earth between stone walls brings wagons up to the big doors, so hay and sheaves go in at the level where they are stored and threshed.', at: [XC, LH + 1.0, ZR - 2.5] },
    { label: 'Stone gable end', note: 'The gables are of fieldstone up to the roof; the narrow slits let air through the hay without letting in much rain.', at: [XB1 + 0.1, 6.4, ZM - 1.3] },
    { label: 'Pent eave', note: 'A narrow roof between the storeys, a habit the Germans brought from home, sheds rain off the wall and the door.', at: [9.0, 3.3, 11.25] },
    { label: 'Springhouse', note: 'Built over a spring, the cold water running through a trough in its floor, where crocks of milk and butter stood to keep.', at: [14.4, 2.0, -1.6] },
  ],
  influences: ['pennsylvania-germans', 'georgian-pattern-books'],
  revisions: [
    {
      year: 1850,
      note: 'By the middle of the century the barn’s boards are painted red, and the forebay carries painted stars. The Pennsylvania Dutch called them Schtanne (stars) or Blumme (flowers); the name "hex sign" came from tourist writers in the 1920s, and the story that they ward off witches is mostly a later legend.',
    },
    {
      year: 1905,
      note: 'A round wooden silo stands at the corner of the barnyard. Chopped green maize, sealed in it, keeps as silage to feed a growing dairy herd through the winter.',
    },
  ],
  build(b) {
    const boards = tint(P.oakSilver, -0.1);
    patch(b, 33.4, 29.4, tint(P.grass, -0.03), [0, 0], 0.02);
    // the barnyard in front of the forebay, trodden to mud, and the farm lane
    patch(b, 17.4, 7.0, tint(P.earth, -0.02), [-7.3, 8.0], 0.035);
    patch(b, 2.6, 21.5, tint(P.earth, 0.08), [3.7, 4.2], 0.04);
    patch(b, 9.0, 2.2, tint(P.earth, 0.08), [-0.4, -12.6], 0.04);
    patch(b, 2.2, 4.6, tint(P.earth, 0.08), [3.7, -10.4], 0.04);

    bankBarn(b, boards);
    farmhouse(b);
    smokehouse(b, 8.4, -0.9);
    springhouse(b, 14.4, -3.6);
    fourSquare(b);

    // the barnyard wall, a water trough, the muck heap, the beasts
    const wall = tint(P.fieldstone, 0.02);
    stoneWall(b, [-16.2, ZF + 0.3], [-16.2, 11.6], 1.1, wall);
    stoneWall(b, [-16.2, 11.6], [-3.2, 11.6], 1.1, wall);
    stoneWall(b, [-0.4, 11.6], [1.7, 11.6], 1.1, wall);
    stoneWall(b, [1.7, 11.6], [1.7, ZF + 0.3], 1.1, wall);
    b.collider(0.6, 11.6 - ZF, { at: [-16.2, 0, (ZF + 11.6) / 2] });
    b.collider(13.0, 0.6, { at: [-9.7, 0, 11.6] });
    b.collider(2.1, 0.6, { at: [0.65, 0, 11.6] });
    b.collider(0.6, 11.6 - ZF, { at: [1.7, 0, (ZF + 11.6) / 2] });
    b.box(2.6, 0.6, 0.7, tint(P.oak, -0.1), { at: [-5.0, 0, 9.6] });
    b.box(2.4, 0.06, 0.5, P.water, { at: [-5.0, 0.55, 9.6], jitter: false });
    b.loose(() => {
      b.blob(1.4, tint(P.soil, -0.06), { at: [-1.2, 0.2, 8.4], stretch: [1.3, 0.45, 1.0] });
    });
    cow(b, [-9.6, 0, 7.6], 0.4 + b.range(-0.2, 0.2), b.pick([0x8a5a3a, 0x6a4a34]));
    cow(b, [-7.2, 0, 9.6], 2.6, 0xe0d6c4);
    horse(b, [-11.8, 0, 9.2], -0.8, 0x6a4a32);

    // apple trees behind the house, a walnut behind the barn
    for (const [x, z, h] of [[3.0, -13.0, 5.0], [5.0, -1.2, 5.5]] as const) {
      b.tree(h, { at: [x, 0, z], kind: 'round', color: tint(P.leaf, 0.04) });
      b.collider(0.6, 0.6, { at: [x, 0, z] });
    }
    b.tree(7, { at: [-13.6, 0, -12.2], kind: 'round', color: tint(P.leaf, -0.04) });
    b.collider(0.8, 0.8, { at: [-13.6, 0, -12.2] });

    // ---- revisions, built last so nothing else moves
    if (b.since(1850)) {
      const red = P.barnRed;
      const h = E - LH;
      b.panel(L - 0.06, h, red, { at: [XC, LH, ZF], facing: '+z', depth: 0.03, jitter: false });
      battens(b, L - 0.06, h, tint(red, -0.07), [XC, LH, ZF + 0.03], '+z', 0.5);
      // the rear wall round the threshing doors
      const sideW = (L - 0.06 - DOOR - 3.2) / 2;
      b.sym((s) => b.panel(sideW, h, red, { at: [XC + s * (L - 0.06 - sideW) / 2, LH, ZR], facing: '-z', depth: 0.03, jitter: false }));
      b.panel(DOOR + 3.2, h - 4.2, red, { at: [XC, LH + 4.2, ZR], facing: '-z', depth: 0.03, jitter: false });
      const stars: [number, number, number][] = [
        [-13.6, 0x2f5d8a, P.doorRed],
        [-10.3, 0x3f6f4a, P.doorRed],
        [-7.0, 0x2f5d8a, P.doorRed],
        [-3.7, 0x3f6f4a, P.doorRed],
        [-0.4, 0x2f5d8a, P.doorRed],
      ];
      for (const [x, field, pt] of stars) barnStar(b, x, E - 0.85, ZF + 0.04, 0.62, field, pt, P.doorYellow);
    }
    if (b.since(1905)) {
      // a wooden stave silo bound with iron hoops, a conical roof and a filling door
      const sx = -14.0;
      const sz = 7.4;
      const r = 1.8;
      const sh = 10.5;
      const wood = tint(P.barnRed, 0.04);
      b.cyl(r + 0.1, 0.4, P.concrete, { at: [sx, 0, sz], segs: 14, jitter: false });
      b.cyl(r, sh, wood, { at: [sx, 0.4, sz], segs: 14, jitter: false });
      for (let i = 1; i < 11; i++) b.cyl(r + 0.035, 0.07, P.iron, { at: [sx, 0.4 + i * 0.95, sz], segs: 14, jitter: false });
      b.cone(r + 0.3, 1.9, tint(P.cedarShake, -0.05), { at: [sx, sh + 0.4, sz], segs: 14, jitter: false });
      b.cone(0.18, 0.5, P.iron, { at: [sx, sh + 2.2, sz], segs: 6, jitter: false });
      // the filling doors up the side facing the yard, with a ladder
      for (let i = 0; i < 6; i++) b.panel(0.5, 0.65, P.oakDark, { at: [sx + r * 0.71, 1.2 + i * 1.5, sz + r * 0.71], facing: Math.PI / 4, depth: 0.06, jitter: false });
      b.sym((s) => b.box(0.06, sh - 0.4, 0.06, P.oak, { at: [sx + r * 0.71 + 0.18 + s * 0.28 * 0.71, 0.4, sz + r * 0.71 + 0.18 - s * 0.28 * 0.71], jitter: false }));
      b.collider(r * 2 + 0.2, r * 2 + 0.2, { at: [sx, 0, sz] });
    }
  },
};
