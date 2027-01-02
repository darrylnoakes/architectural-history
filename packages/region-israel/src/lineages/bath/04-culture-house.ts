import { P, bus, car, eucalyptus, tint, type BuildingDef, type Builder } from '@ah/kit';
import { Q, bx, flats, floors, solid, type Rect } from './shared';

/*
 * The front to +Z. Right: the hall under a folded roof, its glazed lobby in front. Left front: the
 * library round a small yard. Left rear: the open-air theatre, its steps rising towards the street and
 * its screen wall at the back.
 */
const HX0 = -3, HX1 = 21, HZ0 = -14, HZ1 = 4, HH = 8; // the hall
const LZ = 9.4, LH = 4.2; // the lobby
const AX0 = -23.4, AX1 = -7, ZL0 = 1, ZL1 = 15; // the library

export const cultureHouse: BuildingDef = {
  id: 'culture-house',
  name: 'People’s house (culture house)',
  style: 'Israeli public building in exposed concrete and brick',
  date: '1958',
  summary:
    'After 1948 many towns wanted a people’s house. The money might come from the local council, the trade unions or donors abroad. The state was ten years old and most of the audience had come from somewhere else. ' +
    'Choirs, travelling theatre, lectures and evening classes in Hebrew were meant to make one public out of people who had arrived from Iraq, Romania, Morocco and Poland. ' +
    'The building spends little and shows how it is made: a concrete frame, panels of pale sand-lime brick, and a roof stiffened by folding it like paper. On summer nights everything moved outdoors to the concrete steps behind.',
  materials: ['reinforced concrete', 'sand-lime (silicate) brick', 'glass in steel frames', 'glass mosaic', 'whitewashed render'],
  modelledOn:
    'No single building. The ambition is that of the Mann Auditorium in Tel Aviv (1957, by Dov Karmi, Zeev Rechter and Yaakov Rechter), which seats about 2,400 and has a glazed foyer round a closed hall. This is a small town’s answer to it, with about 600 seats.',
  revisions: [
    { year: 1995, note: 'By 1995 the library has become a music school. Among the million or so immigrants who came from the former Soviet Union after 1989 were many trained musicians, and some of them teach here. The yard has been roofed for concerts.' },
  ],
  lookFor: [
    { label: 'Folded roof', note: 'A thin slab of concrete is stiff if it is bent into ridges and valleys, so it can cross the hall without beams below.', at: [9, 10.1, 4.4] },
    { label: 'Glazed lobby', note: 'The lobby is a glass box, so that the lit crowd in the interval can be seen from the street.', at: [5, 2.6, 9.6] },
    { label: 'Mosaic wall', note: 'Blocks of coloured glass mosaic. Artists were often asked for a mural or a mosaic on the public buildings of these years.', at: [17, 2.4, 9.7] },
    { label: 'Open-air theatre', note: 'Concrete steps face a stage and a white wall for films. A town with six dry months a year hardly needed the roof.', at: [-15, 2.2, -5] },
    { label: 'Pierced block screen', note: 'Hollow blocks set on their sides shade the library and let the breeze through.', at: [-18, 2.4, 15.2] },
  ],
  build(b) {
    const later = b.since(1995);
    const conc = P.concreteRaw, brick = P.silicateBrick, white = P.whiteCityPlaster, steel = P.iron;
    floors(b, [[-24.6, 24.6, 9, 21.6], [-7, 24.6, -20, 9]], 0.05, tint(P.concrete, 0.04));
    floors(b, Array.from({ length: 11 }, (_, i): [number, number, number, number] => [-24 + i * 4.8, -23.9 + i * 4.8, 15.4, 21.6]), 0.065, tint(P.concrete, -0.06));

    // ---- the hall: brick between concrete posts, no windows but a strip under the folds
    const w = HX1 - HX0, d = HZ1 - HZ0, cx = (HX0 + HX1) / 2, cz = (HZ0 + HZ1) / 2;
    b.box(w, HH, d, brick, { at: [cx, 0, cz], ...Q });
    for (let i = 0; i <= 6; i++) for (const z of [HZ0 - 0.12, HZ1 + 0.12]) b.box(0.45, HH, 0.45, conc, { at: [HX0 + 0.1 + (i * (w - 0.2)) / 6, 0, z], ...Q });
    b.sym((s) => {
      for (let i = 1; i < 4; i++) b.box(0.45, HH, 0.45, conc, { at: [cx + s * (w / 2 + 0.12), 0, HZ0 + (i * d) / 4], ...Q });
      flats(b, [[0, 6.9, d - 0.6, 0.7]], P.windowDark, [cx + s * (w / 2), 0, cz], s > 0 ? '+x' : '-x', 0.04);
      flats(b, [[-5.6, 0.05, 1.8, 2.3]], P.doorGreenLevant, [cx + s * (w / 2), 0, cz], s > 0 ? '+x' : '-x', 0.05);
    });
    // the folds run from front to back, and show as a zigzag
    const n = 6, p = (w + 1.6) / n, up = 1.9, th = 0.28, x0 = -(w + 1.6) / 2, top: [number, number][] = [], bot: [number, number][] = [];
    for (let i = 0; i <= n * 2; i++) { const y = i % 2 ? up : 0; top.push([x0 + (i * p) / 2, y + th]); bot.push([x0 + (i * p) / 2, y]); }
    b.extrude([...top, ...bot.reverse()], d + 3, tint(P.concreteWhite, -0.02), { at: [cx, HH, cz + 0.2], ...Q });
    // glazed triangles close the ends under the folds
    for (const [z, f] of [[HZ1, '+z'], [HZ0, '-z']] as const) {
      const s = f === '+z' ? 1 : -1;
      for (let i = 0; i < n; i++) b.extrude([[-p / 2 + 0.2, 0], [p / 2 - 0.2, 0], [0, up - 0.16]], 0.08, P.windowDark, { at: [cx + x0 + (i + 0.5) * p, HH, z - s * 0.1], ...Q });
    }
    solid(b, HX0, HX1, HZ0, LZ);
    // a low block behind the stage
    bx(b, 3, 15, 0, 5, HZ0 - 4, HZ0, tint(brick, -0.04));
    bx(b, 2.8, 15.2, 5, 5.25, HZ0 - 4.2, HZ0, conc);
    flats(b, [[-4, 1.4, 1.6, 1], [0, 0.05, 2.6, 3], [4, 1.4, 1.6, 1]], P.windowDark, [9, 0, HZ0 - 4], '-z', 0.04);
    solid(b, 3, 15, HZ0 - 4, HZ0);

    // ---- the lobby: glass on the left two thirds, the mosaic wall on the right
    const gx = 12.6;
    b.box(gx - HX0, LH - 0.35, LZ - HZ1, P.glass, { at: [(HX0 + gx) / 2, 0.15, (HZ1 + LZ) / 2 - 0.1], mat: 'glass', ...Q });
    for (let i = 0; i <= 8; i++) bx(b, HX0 + (i * (gx - HX0)) / 8 - 0.05, HX0 + (i * (gx - HX0)) / 8 + 0.05, 0, LH, LZ - 0.14, LZ, steel);
    for (const y of [0, 2.6]) bx(b, HX0, gx, y, y + 0.15, LZ - 0.14, LZ, steel);
    bx(b, gx, HX1, 0, LH, HZ1, LZ, white);
    mosaic(b, gx + 0.4, HX1 - 0.4, 0.4, LH - 0.3, LZ + 0.02);
    bx(b, HX0 - 1.2, HX1 + 1.2, LH, LH + 0.4, HZ1, LZ + 2.4, conc);
    for (const x of [-2.6, 4.8, 12.2, 19.8]) b.cyl(0.16, LH, white, { at: [x, 0, LZ + 1.7], segs: 8, ...Q });
    b.box(9, 0.15, 2.4, conc, { at: [4.6, 0, LZ + 1.2], ...Q });
    flats(b, [[2.2, 0.15, 1.8, 2.45], [6.4, 0.15, 1.8, 2.45]], P.doorBlue, [0, 0, LZ], '+z', 0.03);
    b.light([4.6, 0.16, LZ + 1.4], 5, 0xffe6bc);

    library(b, later, conc, brick, white);
    theatre(b, conc, white);

    // ---- trees and what stands on the forecourt
    b.box(6.4, 0.45, 2.2, conc, { at: [-20, 0, 19.4], ...Q });
    b.box(6, 0.06, 1.8, P.grass, { at: [-20, 0.45, 19.4], ...Q });
    b.tree(5, { at: [-20.6, 0.4, 19.4], kind: 'pine' });
    eucalyptus(b, 9.5, [22.6, 0, -17.2], { seed: 5 });
    b.cyl(0.07, 7, P.aluminium, { at: [-1, 0, 17.6], segs: 6, ...Q });
    b.loose(() => { b.box(1.8, 1.1, 0.03, 0xe6e8ea, { at: [-0.05, 5.7, 17.6], ...Q }); });
    if (later) car(b, 'modern', 0xb8bcc0, [8, 0.05, 19], Math.PI / 2);
    else bus(b, [-10, 0.05, 19.4], Math.PI / 2);
  },
};

/** The wall of coloured glass: flat blocks in six colours, no picture. */
function mosaic(b: Builder, x0: number, x1: number, y0: number, y1: number, z: number) {
  const cols = [0x2f6f92, 0xd2a23c, 0xb5563f, 0x5d8d74, 0xe6dcc6, 0x39464f], nx = 11, ny = 5, w = (x1 - x0) / nx, h = (y1 - y0) / ny;
  flats(b, [[(x0 + x1) / 2, y0, x1 - x0, y1 - y0]], 0xd8d2c2, [0, 0, z], '+z', 0.01);
  const by: Rect[][] = cols.map(() => []);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const c = (i * 5 + j * 7 + ((i * j) % 3) * 2) % 7;
    if (c < 6) by[c].push([x0 + (i + 0.5) * w, y0 + j * h, w * (c % 2 ? 1 : 0.94), h * (c % 3 ? 1 : 0.94)]);
  }
  by.forEach((r, i) => flats(b, r, cols[i], [0, 0, z], '+z', 0.03));
}

/** Four low ranges round a yard with a tree; from 1995 a light roof over the yard. */
function library(b: Builder, later: boolean, conc: number, brick: number, white: number) {
  const h = 3.4, r = 4.2, X0 = AX0, X1 = AX1, Z0 = ZL0, Z1 = ZL1;
  bx(b, X0, X1, 0, h, Z1 - r, Z1, brick);
  bx(b, X0, X1, 0, h, Z0, Z0 + r - 1, brick);
  bx(b, X0, X0 + r, 0, h, Z0 + r - 1, Z1 - r, white);
  bx(b, X1 - r, X1, 0, h, Z0 + r - 1, Z1 - r, white);
  for (const [a, c, e, f] of [[X0 - 0.5, X1 + 0.5, Z1 - r, Z1 + 0.6], [X0 - 0.5, X1 + 0.5, Z0 - 0.4, Z0 + r - 1], [X0 - 0.5, X0 + r, Z0 + r - 1, Z1 - r], [X1 - r, X1 + 0.5, Z0 + r - 1, Z1 - r]]) bx(b, a, c, h, h + 0.3, e, f, conc);
  solid(b, X0, X1, Z0, Z1);
  // the way across to the lobby
  bx(b, X1 + 0.5, HX0 - 1.2, 2.9, 3.1, 6.4, 8.6, conc);
  for (const z of [6.7, 8.3]) b.cyl(0.08, 2.9, white, { at: [-4.9, 0, z], segs: 6, ...Q });
  // the yard
  const y0 = X0 + r, y1 = X1 - r, v0 = Z0 + r - 1, v1 = Z1 - r;
  floors(b, [[y0, y1, v0, v1]], 0.05, later ? tint(P.concrete, 0.08) : P.grass);
  if (later) {
    b.gable(y1 - y0 + 0.6, v1 - v0 + 0.4, 1.3, P.glassGreen, { at: [(y0 + y1) / 2, h + 0.7, (v0 + v1) / 2], mat: 'glass', overhang: 0.2, thick: 0.08, ...Q });
    for (const x of [y0, y1]) for (const z of [v0, v1]) bx(b, x - 0.08, x + 0.08, h, h + 0.7, z - 0.08, z + 0.08, P.white);
    for (const x of [-21, -18.6, -10]) bx(b, x - 0.5, x + 0.5, h + 0.3, h + 1, 2.2, 3, P.aluminium);
  } else {
    b.tree(5, { at: [(y0 + y1) / 2, 0, (v0 + v1) / 2], color: tint(P.vineLeaf, -0.03) });
  }
  // the front: a screen of hollow blocks, glass, a door
  const cx = (X0 + X1) / 2;
  flats(b, [[-3, 0.6, 9, 2.4]], P.windowDark, [cx, 0, Z1], '+z', 0.03);
  b.jali(9, 2.4, tint(P.concreteWhite, 0.02), { at: [cx - 3, 0.6, Z1 + 0.3], facing: '+z', pattern: 'brick', cell: 0.75, backing: null });
  flats(b, [[4, 0.05, 1.8, 2.5], [6.4, 1, 2, 1.8]], later ? P.cladRed : P.doorBlue, [cx, 0, Z1], '+z', 0.03);
  flats(b, [[3.55, 0.3, 0.7, 2], [4.45, 0.3, 0.7, 2], [6.4, 1.1, 1.8, 1.6]], P.windowDark, [cx, 0, Z1], '+z', 0.05);
  if (later) flats(b, [[4.6, 2.7, 5, 0.6]], P.cladYellow, [cx, 0, Z1], '+z', 0.06);
  flats(b, [-5, -2.5, 0, 2.5, 5].map((x): Rect => [x, 1, 1.9, 1.6]), P.windowDark, [X0, 0, (Z0 + Z1) / 2], '-x', 0.03);
  flats(b, [-5, -2.5, 0].map((x): Rect => [x, 1, 1.9, 1.6]), P.windowDark, [X1, 0, (Z0 + Z1) / 2], '+x', 0.03);
  flats(b, [-6, -2, 2, 6].map((x): Rect => [x, 1.6, 2, 1]), P.windowDark, [cx, 0, Z0], '-z', 0.03);
  bx(b, X1 - 1.6, X1 - 0.6, 0.05, 0.12, Z1, Z1 + 1.2, white);
}

/** Concrete steps, a stage and a white screen wall. */
function theatre(b: Builder, conc: number, white: number) {
  const x0 = -23.4, x1 = -7.4, cx = (x0 + x1) / 2, n = 8, z0 = -11.6, td = 1.35, rs = 0.42;
  floors(b, [[x0, x1, -20.6, z0]], 0.05, tint(P.sand, -0.02));
  const pts: [number, number][] = [[0, 0]];
  for (let i = 0; i < n; i++) pts.push([i * td, (i + 1) * rs], [(i + 1) * td, (i + 1) * rs]);
  pts.push([n * td, 0]);
  // the two blocks of steps with an aisle between
  b.sym((s) => b.extrude(pts, 7.2, conc, { at: [cx + s * 4.4, 0, z0], rotY: -Math.PI / 2, ...Q }));
  for (let i = 0; i < n; i++) {
    const y = (i + 1) * rs, z = z0 + (i + 0.5) * td;
    bx(b, cx - 0.8, cx + 0.8, 0, y, z - td / 2, z + td / 2, tint(conc, 0.05));
    b.deck(16, td, y, { at: [cx, 0, z] });
    if (i % 2 === 0) b.sym((s) => bx(b, cx + s * 4.4 - 3.4, cx + s * 4.4 + 3.4, y, y + 0.07, z - 0.55, z - 0.05, P.stockadeTimber));
  }
  b.sym((s) => solid(b, cx + s * 8 - 0.15, cx + s * 8 + 0.15, z0 + 1, z0 + n * td));
  bx(b, x0, x1, n * rs, n * rs + 0.9, z0 + n * td - 0.2, z0 + n * td, tint(conc, 0.03));
  // stage and screen
  bx(b, cx - 6, cx + 6, 0, 0.8, -19, -14.6, tint(conc, 0.04));
  b.deck(12, 4.4, 0.8, { at: [cx, 0, -16.8] });
  bx(b, cx - 6.4, cx + 6.4, 0, 7.4, -19.6, -19.2, white);
  b.sym((s) => bx(b, cx + s * 6.1 - 0.3, cx + s * 6.1 + 0.3, 0, 7.4, -20.7, -19.6, conc));
  solid(b, cx - 6.4, cx + 6.4, -20.7, -19.2);
  b.sym((s) => {
    const x = cx + s * 7.4;
    b.cyl(0.09, 6.2, P.iron, { at: [x, 0, -13], segs: 6, ...Q });
    b.box(0.6, 0.35, 0.3, P.windowLit, { at: [x, 6.1, -13], ...Q });
    b.light([x - s * 1.5, 0.06, -14], 4, 0xfff0d0);
  });
}
