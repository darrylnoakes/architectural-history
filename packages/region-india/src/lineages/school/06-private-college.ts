import { P, car, datePalm, mix, neem, roofTank, tint, type BuildingDef, type Builder } from '@ah/kit';
import { Q, bus, bx, flats, floors, solid, tubeLight, wall, type Rect } from './shared';

/*
 * A private engineering college on the highway (stands alone, 80 x 56). A ring of five storeys round a
 * court (x -23 to 21, z -26 to -1) with a mirrored drum at the entrance; the hostel on the left, a wing
 * left unfinished on the right; lawn, coaches and the boundary wall with its hoardings in front (+Z).
 */
const X0 = -23, X1 = 21;
const ZB = -26, ZF = -1;
const F = 3.5, N = 5, PL = 0.6;
const TOP = PL + F * N;
const MX = -1; // the entrance
const D = 8; // depth of a range

export const privateCollege: BuildingDef = {
  id: 'private-college',
  name: 'Private engineering college',
  style: 'Glass-fronted concrete frame',
  date: '2008',
  summary:
    'A college of engineering and management beside the highway, owned by a private society and paid for by fees. The state of Uttar Pradesh set up one technical university for such colleges on 8 May 2000; within a few years most of its colleges were privately run. ' +
    'This one stands among fields, where land costs less than in town and the road brings both the coaches and the notice of passers-by. A mirrored drum, a porch with columns and a globe tell parents that this is a modern and international place; behind the front is the ordinary concrete frame with brick walls. ' +
    'Within some years there were more seats than students; reports from about 2019 speak of more than 50 colleges giving up engineering.',
  materials: ['reinforced concrete frame', 'brick infill and render', 'mirrored curtain glass', 'aluminium composite panels', 'steel pipe'],
  modelledOn: 'A type seen along the Delhi to Agra highway, not one college. The owner, the statue and the colours are invented.',
  influences: ['glass-box'],
  lookFor: [
    { label: 'Mirrored drum', note: 'Coated glass on an aluminium frame turns the sun back and shows the sky. It covers the stair and lobby only; the classrooms have ordinary windows.', at: [-1, 11.5, 3.0] },
    { label: 'Grand porch', note: 'Tall columns and a pediment, put up in brick and render. They come from the image of a western university, not from anything built in this district.', at: [-5.2, 5.6, 8.8] },
    { label: 'Hoardings', note: 'The boards along the wall advertise to the traffic. They would carry courses, examination results and faces; here they are left as plain colour.', at: [23.5, 4.2, 27.5] },
    { label: 'College coaches', note: 'Students who live at home come in by the college’s own coaches, morning and evening, because no town lies within walking distance.', at: [27.5, 2.2, 8.4] },
    { label: 'Unfinished wing', note: 'Columns and slabs for another department, stopped when the money or the students ran short. The rods are left standing in case it goes on.', at: [30.5, 9.8, -8] },
  ],
  build(b) {
    const cream = mix(P.cream, P.white, 0.45);
    const band = b.pick([mix(P.terracotta, P.sikriRed, 0.4), mix(P.doorBlue, P.white, 0.18), mix(P.terracotta, P.bark, 0.3)]);

    // ---- the ground: paving, the lawn, the coach park
    floors(b, [[-39.6, 39.6, ZF - 0.5, 27.4]], 0.03, tint(P.concrete, 0.03));
    floors(b, [[-25, -8.6, 8.4, 23.6], [6.6, 18.6, 11.4, 23.6]], 0.07, P.grass);
    for (const [x0, x1, z0, z1] of [[-25, -8.6, 8.4, 23.6], [6.6, 18.6, 11.4, 23.6]]) {
      b.lasting(() => {
        bx(b, x0, x1, 0, 0.35, z0, z0 + 0.4, P.leafDark);
        bx(b, x0, x1, 0, 0.35, z1 - 0.4, z1, P.leafDark);
      });
    }

    ring(b, cream, band);
    entrance(b, cream, band);
    hostel(b, cream, band);
    halfBuilt(b);
    grounds(b, cream, band);
  },
};

/** Windows of one wall: a dark strip on each floor cut by posts, in one mesh each. */
function strips(b: Builder, len: number, at: [number, number, number], facing: '+z' | '-z' | '+x' | '-x', o: { floors?: number; from?: number; w?: number; pitch?: number; h?: number; f?: number } = {}) {
  const pitch = o.pitch ?? 3.1, n = Math.max(1, Math.floor(len / pitch)), w = o.w ?? 1.9, h = o.h ?? 1.55, f = o.f ?? F;
  const glass: Rect[] = [], bars: Rect[] = [];
  for (let k = o.from ?? 0; k < (o.floors ?? N); k++)
    for (let i = 0; i < n; i++) {
      const x = (i - (n - 1) / 2) * (len / n), y = k * f + 1.0;
      glass.push([x, y, w, h]);
      bars.push([x, y, 0.07, h]);
    }
  flats(b, glass, P.windowDark, at, facing, 0.03);
  flats(b, bars, P.aluminium, at, facing, 0.05);
}

/** Four ranges round a court, with bands of coloured render, and open galleries to the court. */
function ring(b: Builder, cream: number, band: number) {
  const w = X1 - X0, zc = (ZF + ZB) / 2, xc = (X0 + X1) / 2;
  const d2 = 6.4; // depth of the back and side ranges
  solid(b, X0, X1, 0, TOP, ZF - D, ZF, cream);
  solid(b, X0, X1, 0, TOP, ZB, ZB + d2, cream);
  solid(b, X0, X0 + d2, 0, TOP, ZB + d2, ZF - D, cream);
  solid(b, X1 - d2, X1, 0, TOP, ZB + d2, ZF - D, cream);
  // coloured bands at each floor, all round
  for (let k = 0; k <= N; k++) {
    const y = k === 0 ? 0 : PL + k * F - 0.5, h = k === 0 ? PL + 0.35 : 0.5;
    bx(b, X0 - 0.06, X1 + 0.06, y, y + h, ZF - 0.3, ZF + 0.06, band);
    bx(b, X0 - 0.06, X1 + 0.06, y, y + h, ZB - 0.06, ZB + 0.3, band);
    bx(b, X0 - 0.06, X0 + 0.3, y, y + h, ZB + 0.3, ZF - 0.3, band);
    bx(b, X1 - 0.3, X1 + 0.06, y, y + h, ZB + 0.3, ZF - 0.3, band);
  }
  // the parapet, and a sheet of colour carried up at the two front corners
  for (const [a, c, e, g] of [[X0, X1, ZF - 0.25, ZF], [X0, X1, ZB, ZB + 0.25], [X0, X0 + 0.25, ZB + 0.25, ZF - 0.25], [X1 - 0.25, X1, ZB + 0.25, ZF - 0.25]] as const) bx(b, a, c, TOP, TOP + 1.0, e, g, cream);
  b.sym((s) => {
    const x = s > 0 ? X1 : X0;
    bx(b, x - 2.4, x + 2.4 * 0 + (s > 0 ? 0.35 : 2.4), 0, TOP + 2.0, ZF - 1.2, ZF + 0.35, band);
    flats(b, Array.from({ length: N }, (_, k): Rect => [s > 0 ? -1.0 : 0, PL + k * F + 0.9, 1.5, 1.9]), P.mirrorGlass, [x, 0, ZF + 0.35], '+z', 0.03, { mat: 'glass' });
  });
  const y0: [number, number, number][] = [[-14.4, PL, ZF], [12.55, PL, ZF]];
  for (const at of y0) strips(b, at[0] < 0 ? 11.4 : 11.8, at, '+z');
  strips(b, w - 1, [xc, PL, ZB], '-z', { pitch: 3.6 });
  strips(b, ZF - ZB - 1.4, [X1, PL, zc], '+x', { pitch: 3.6 });
  strips(b, ZF - ZB - 1.4, [X0, PL, zc], '-x', { pitch: 3.6 });
  // the court: galleries as dark strips behind a pale balustrade
  const cw = w - d2 * 2, cz0 = ZB + d2, cz1 = ZF - D, cd = cz1 - cz0;
  floors(b, [[X0 + d2, X1 - d2, cz0, cz1]], 0.06, P.cementPatch);
  for (const [len, at, f] of [[cw, [xc, 0, cz0], '+z'], [cw, [xc, 0, cz1], '-z'], [cd, [X0 + d2, 0, (cz0 + cz1) / 2], '+x'], [cd, [X1 - d2, 0, (cz0 + cz1) / 2], '-x']] as [number, [number, number, number], '+z' | '-z' | '+x' | '-x'][]) {
    flats(b, Array.from({ length: N }, (_, k): Rect => [0, PL + k * F + 1.0, len - 0.6, 1.9]), tint(cream, -0.42), at, f, 0.03);
    const posts = Math.max(2, Math.round(len / 4));
    flats(b, Array.from({ length: posts + 1 }, (_, i): Rect => [-len / 2 + (i * len) / posts, 0, 0.4, TOP]), cream, at, f, 0.06);
  }
  // the roof: tanks in a row, a stair head, a mast for the telephone companies
  floors(b, [[X0 + 0.25, X1 - 0.25, ZF - D, ZF - 0.25], [X0 + 0.25, X1 - 0.25, ZB + 0.25, ZB + d2], [X0 + 0.25, X0 + d2, ZB + d2, ZF - D], [X1 - d2, X1 - 0.25, ZB + d2, ZF - D]], TOP + 0.05, P.concrete);
  for (const x of [-17, -15.2, 13, 14.8]) roofTank(b, [x, TOP, ZB + 3], { stand: 0.6 });
  b.box(4, 2.6, 3.6, cream, { at: [X1 - 3.4, TOP, -14] });
  b.box(4.4, 0.16, 4, P.concrete, { at: [X1 - 3.4, TOP + 2.6, -14] });
  for (const [x, z] of [[-19.6, -16.4], [-18.2, -16.4], [-18.9, -15.2]]) b.beam([x, TOP, z], [-18.9, TOP + 9, -16], 0.09, 0.09, P.steel);
  for (const y of [5.6, 7.2]) for (const x of [-0.45, 0.45]) b.box(0.24, 1.3, 0.12, P.white, { at: [-18.9 + x, TOP + y, -15.9] });
}

/** The mirrored drum, the porch on tall columns, the pediment and the globe above it. */
function entrance(b: Builder, cream: number, band: number) {
  const r = 5.4, h = TOP + 2.6;
  b.cyl(r, h, P.mirrorGlass, { at: [MX, 0, ZF], segs: 20, mat: 'glass', ...Q });
  for (let k = 1; k <= N; k++) b.cyl(r + 0.06, 0.16, P.aluminium, { at: [MX, PL + k * F - 0.4, ZF], segs: 20 });
  for (let i = 1; i < 10; i++) {
    const a = (i * Math.PI) / 10;
    b.box(0.1, h, 0.1, P.aluminium, { at: [MX + Math.cos(a) * r, 0, ZF + Math.sin(a) * r], rotY: -a, ...Q });
  }
  b.cyl(r + 0.45, 0.55, band, { at: [MX, h, ZF], segs: 20 });
  // panels of composite sheet on either side of the drum
  b.sym((s) => {
    bx(b, MX + s * 6.4 - 1.1, MX + s * 6.4 + 1.1, 0, TOP + 1.6, ZF - 0.3, ZF + 0.5, 0xc9ced2);
    flats(b, Array.from({ length: 9 }, (_, i): Rect => [0, 2 + i * 2, 2.2, 0.05]), P.steel, [MX + s * 6.4, 0, ZF + 0.5], '+z', 0.02);
  });
  // the porch
  const zp = 8.6, hp = 5.9;
  b.box(12.4, 0.45, 5.6, P.concrete, { at: [MX, 0, 6.6] });
  b.stairs(11, 0.45, 1.0, 3, P.concrete, { at: [MX, 0, 9.9] });
  for (const x of [-5.2, -2.6, 2.6, 5.2]) {
    b.box(0.95, 0.4, 0.95, cream, { at: [MX + x, 0.45, zp] });
    b.cyl(0.36, hp - 1.2, P.white, { at: [MX + x, 0.85, zp], rTop: 0.31, segs: 10 });
    b.box(0.95, 0.35, 0.95, cream, { at: [MX + x, hp - 0.35, zp] });
    b.collider(0.95, 0.95, { at: [MX + x, 0, zp] });
  }
  b.box(12.4, 0.9, 5.4, cream, { at: [MX, hp, 6.5] });
  b.box(12.9, 0.22, 5.9, band, { at: [MX, hp + 0.9, 6.5] });
  b.extrude([[-6.2, 0], [6.2, 0], [0, 2.5]], 0.7, cream, { at: [MX, hp + 1.12, 8.7] });
  b.extrude([[-4.3, 0.35], [4.3, 0.35], [0, 2.05]], 0.1, band, { at: [MX, hp + 1.12, 9.08] });
  // the globe, on a short stem, with rings for its lines
  b.cyl(0.3, 0.8, P.steel, { at: [MX, hp + 3.4, 8.7], segs: 8 });
  b.sphere(1.05, mix(P.doorBlue, P.white, 0.3), { at: [MX, hp + 5.0, 8.7], segs: 12 });
  for (const rr of [0, 1.05, 2.1]) b.cyl(1.12, 0.07, P.bronze, { at: [MX, hp + 5.0, 8.7], segs: 14, rot: [Math.PI / 2, rr, 0], ...Q });
  flats(b, [[0, 0.45, 3.4, 2.7]], P.windowDark, [MX, 0, ZF + r], '+z', 0.05);
  tubeLight(b, [MX - 3, hp - 0.1, 6.8], true, 4, 0.45);
  tubeLight(b, [MX + 3, hp - 0.1, 6.8], true, 4, 0.45);
  // a line of light round the top of the drum
  b.cyl(r + 0.5, 0.08, 0xcfe6ff, { at: [MX, h + 0.56, ZF], segs: 20, glow: true, ...Q });
  b.cyl(r + 0.35, 0.16, P.concrete, { at: [MX, h + 0.56, ZF], segs: 20, ...Q });
}

/** The hostel: four floors, a balcony to every room, washing on the rails. */
function hostel(b: Builder, cream: number, band: number) {
  const x0 = -39, x1 = -29, z0 = -26, z1 = -5, f = 3.2, n = 4, top = f * n, zc = (z0 + z1) / 2, len = z1 - z0;
  solid(b, x0, x1, 0, top, z0, z1, tint(P.distemperPink, 0.05));
  bx(b, x0 - 0.1, x1 + 0.1, top, top + 0.9, z0 - 0.1, z1 + 0.1, cream);
  floors(b, [[x0 + 0.2, x1 - 0.2, z0 + 0.2, z1 - 0.2]], top + 0.92, P.concrete);
  strips(b, len - 1, [x0, 0, zc], '-x', { floors: n, f, w: 1.2, h: 1.2, pitch: 3.4 });
  const doors: Rect[] = [];
  for (let k = 0; k < n; k++) {
    if (k) {
      b.box(1.2, 0.14, len - 0.8, P.concrete, { at: [x1 + 0.6, k * f - 0.14, zc] });
      b.box(0.08, 0.85, len - 0.8, k % 2 ? band : cream, { at: [x1 + 1.16, k * f, zc] });
    }
    for (let i = 0; i < 6; i++) doors.push([(i - 2.5) * 3.35, k * f + 0.05, 0.9, 2.1]);
  }
  flats(b, doors, P.doorBlue, [x1, 0, zc], '+x', 0.03);
  flats(b, doors.map(([u, v]): Rect => [u + 1.2, v + 0.95, 1.0, 1.1]), P.windowDark, [x1, 0, zc], '+x', 0.03);
  [P.sindoor, P.white, P.distemperBlue, P.saffron].forEach((c, i) => flats(b, [[-6 + i * 3.6, (1 + (i % 3)) * f + 0.15, 0.8, 0.75]], c, [x1 + 1.2, 0, zc], '+x', 0.03));
  flats(b, [[0, 0.02, 1.8, 2.3]], P.doorBlue, [(x0 + x1) / 2, 0, z1], '+z', 0.03);
  flats(b, [0, 1, 2, 3].flatMap((k): Rect[] => [[-2.8, k * f + 1, 1.2, 1.2], [2.8, k * f + 1, 1.2, 1.2]]), P.windowDark, [(x0 + x1) / 2, 0, z1], '+z', 0.03);
  flats(b, [0, 1, 2, 3].map((k): Rect => [0, k * f + 1, 1.2, 1.2]), P.windowDark, [(x0 + x1) / 2, 0, z0], '-z', 0.03);
  for (const z of [-22, -20.2]) roofTank(b, [x0 + 2, top + 0.9, z], { stand: 0.5 });
}

/** The wing that stopped: three slabs on bare columns, one floor walled in raw brick, rods in the air. */
function halfBuilt(b: Builder) {
  const x0 = 24.6, x1 = 37.4, z0 = -25, z1 = -7, h = 3.4, c = P.concrete;
  for (let k = 1; k <= 3; k++) b.box(x1 - x0 + 0.6, 0.2, z1 - z0 + 0.6, c, { at: [(x0 + x1) / 2, k * h - 0.2, (z0 + z1) / 2] });
  for (const x of [x0 + 0.2, (x0 + x1) / 2, x1 - 0.2])
    for (let i = 0; i < 5; i++) {
      const z = z0 + 0.2 + (i * (z1 - z0 - 0.4)) / 4;
      b.box(0.36, 3 * h + 0.6, 0.36, c, { at: [x, 0, z] });
      flats(b, [-0.1, 0.1].map((u): Rect => [u, 0, 0.04, 1.4]), P.rust, [x, 3 * h + 0.6, z], '+z', 0.0);
      flats(b, [-0.1, 0.1].map((u): Rect => [u, 0, 0.04, 1.4]), P.rust, [x, 3 * h + 0.6, z], '+x', 0.0);
      b.collider(0.5, 0.5, { at: [x, 0, z] });
    }
  const raw = mix(P.brickBuff, P.rajBrick, 0.5);
  bx(b, x0 + 0.4, x1 - 0.4, 0, h - 0.2, z0 + 0.1, z0 + 0.33, raw);
  bx(b, x1 - 0.33, x1 - 0.1, 0, h - 0.2, z0 + 0.4, z1 - 5, raw);
  bx(b, x1 - 0.33, x1 - 0.1, h, h + 1.6, z0 + 0.4, z0 + 9, raw);
  // a slope of slab for the stair, a heap of sand, a stack of bricks
  b.beam([x0 + 3, 0.1, z1 - 2.6], [x0 + 6, h - 0.2, z1 - 2.6], 1.5, 0.2, c);
  b.loose(() => {
    b.cone(1.7, 1.1, P.riverSand, { at: [x0 + 3.2, 0, z1 + 2.6], segs: 9 });
    b.box(2.2, 0.9, 1.2, raw, { at: [x0 + 7.4, 0, z1 + 2.4] });
  });
}

/** Lawn with its statue, the coaches, the wall, the gate and the hoardings. */
function grounds(b: Builder, cream: number, band: number) {
  // the statue of the founder, as a plain block on a plinth under a small canopy
  b.lasting(() => {
    b.box(2.6, 0.3, 2.6, cream, { at: [-16.8, 0.05, 16] });
    b.box(1.3, 1.7, 1.3, P.sikriRed, { at: [-16.8, 0.35, 16] });
    b.box(0.7, 1.5, 0.5, P.bronze, { at: [-16.8, 2.05, 16] });
  });
  b.collider(2.6, 2.6, { at: [-16.8, 0, 16] });
  for (const x of [-1.5, 1.5]) for (const z of [-1.5, 1.5]) b.cyl(0.06, 3.9, P.steel, { at: [-16.8 + x, 0, 16 + z], segs: 5 });
  b.cone(2.5, 0.8, band, { at: [-16.8, 3.9, 16], segs: 4, rotY: Math.PI / 4 });

  for (let i = 0; i < 4; i++) bus(b, [23.6 + i * 3.7, 0.03, 8.4], 0, i === 3 ? P.white : P.pwdYellow, band);
  b.collider(14, 9, { at: [29.2, 0, 8.4] });
  car(b, 'modern', P.white, [-29.5, 0.03, 6], Math.PI / 2);
  car(b, 'modern', P.steel, [-35.4, 0.03, 10], 0.1);

  const gx = MX, z = 27.6;
  wall(b, -39.8, z, gx - 5, z, 1.7, 0.3, cream, band);
  wall(b, gx + 5, z, 39.8, z, 1.7, 0.3, cream, band);
  b.sym((s) => wall(b, s * 39.8, -27.6, s * 39.8, z - 0.2, 1.9, 0.25, mix(P.brickBuff, P.rajBrick, 0.5)));
  wall(b, -39.6, -27.7, 39.6, -27.7, 1.9, 0.25, mix(P.brickBuff, P.rajBrick, 0.5));
  // the gate: two slabs of composite panel and a beam of colour between them
  b.sym((s) => {
    solid(b, gx + s * 4.6 - 0.7, gx + s * 4.6 + 0.7, 0, 6.2, z - 0.6, z + 0.3, 0xc9ced2);
    b.box(2.9, 1.5, 0.08, P.steel, { at: [gx + s * 2.4, 0.15, z - 1.2], rotY: s * 1.1 });
  });
  bx(b, gx - 5.6, gx + 5.6, 5.1, 6.5, z - 0.5, z + 0.2, band);
  bx(b, gx - 5.0, gx + 5.0, 5.45, 6.15, z + 0.2, z + 0.26, cream);
  solid(b, gx + 5.6, gx + 8, 0, 2.7, z - 3.2, z - 0.7, cream);
  b.box(3, 0.15, 3.1, P.concrete, { at: [gx + 6.8, 2.7, z - 1.9] });
  flats(b, [[0, 1.0, 1.4, 1.1]], P.windowDark, [gx + 5.6, 0, z - 1.95], '-x', 0.03);
  // hoardings: plain fields of colour in steel frames
  const c = [P.distemperBlue, P.saffron, P.distemperGreen, P.sindoor, P.white];
  [-33, -22, 14.5, 23.5, 32.5].forEach((x, i) => {
    for (const s of [-2.6, 2.6]) b.box(0.14, 3.2, 0.14, P.steel, { at: [x + s, 0, z - 0.45] });
    b.box(7, 3.1, 0.16, P.steel, { at: [x, 2.5, z - 0.4] });
    flats(b, [[0, 2.62, 6.76, 2.86]], c[i], [x, 0, z - 0.32], '+z', 0.01);
    flats(b, [[i % 2 ? 1.9 : -1.9, 2.9, 2.0, 2.3]], c[(i + 2) % 5], [x, 0, z - 0.32], '+z', 0.03);
  });
  for (const x of [-22, 23.5]) {
    b.box(4.8, 0.08, 0.14, 0xe6f0ff, { at: [x, 5.75, z + 0.2], glow: true, ...Q });
    b.light([x, 0, z + 0.6], 4.5, 0xdbe8ff);
  }
  datePalm(b, 7, [-7, 0, 13], { seed: 2 });
  datePalm(b, 7.4, [5, 0, 13], { seed: 5 });
  neem(b, 6, [-36, 0, 20.5], { seed: 4 });
  neem(b, 6.5, [12.6, 0, 17.6], { seed: 8 });
}
