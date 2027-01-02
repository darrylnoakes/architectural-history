import { P, donkey, mix, tint, type BuildingDef, type Builder } from '@ah/kit';
import { Q, SHADE, arches, barrel, bathWell, bullseyes, bx, flats, floors, heap, oilLamp, parapet, pool, post, shell, solid, wall } from './shared';

/*
 * Plan, with the street at +Z. In front, left, the square rest hall; beside it the entrance passage; behind,
 * a turn in the passage and the warm room; at the back the cross-shaped hot room with the furnace on its
 * right. The well is the Roman bath's, on the same spot. Cut open, the roof of the rest hall and the front
 * halves of the domes are left off.
 */
const T = 0.7;
const HX0 = -13, HX1 = -2, HZ0 = 5, HZ1 = 16; // rest hall
const WX1 = 4.4, WZ0 = -1.4; // the warm range, x from HX0
const X0 = -3.4, X1 = 7.4, Z0 = -10.8, CX = 2, CZ = -6.1; // hot room, z from Z0 to WZ0
const H1 = 5.6, H2 = 3.6, H3 = 4.2;

export const hammam: BuildingDef = {
  id: 'hammam',
  name: 'Hot bath (hammam)',
  style: 'Fatimid to Ottoman',
  date: 'c. 1150',
  summary:
    'A bathhouse under the caliphs and sultans, heir to the Roman one that had stood here and long since been robbed for its bricks. The steam room and the furnace remain, but the great cold pool has gone: people now wash with running water poured from a bowl. ' +
    'From the street there is only a doorway in a blank wall. Behind it the bather passes from a cool hall round a fountain, through a passage that turns to keep the heat in, to a warm room and then a hot one shaped like a cross. ' +
    'Friday prayers, weddings and births all sent people here, men and women on different days or at different hours. The fire burned straw, dung and the town’s rubbish.',
  materials: ['fired brick, much of it reused', 'grey lime and ash plaster', 'marble and old columns', 'glass', 'wood (roof lantern)'],
  modelledOn:
    'No single bath. Medieval writers mention baths at Qus and Esna, but the oldest that can still be traced in Upper Egypt, at Asyut, Girga and Qena, are of the Ottoman centuries. The plan follows Cairo, where more survives, at a small provincial size.',
  influences: ['roman-bath-brick'],
  lookFor: [
    { label: 'Dome with glass bull’s-eyes', note: 'Small round glasses set in the plaster of the dome let daylight through and keep the steam in. Windows in the walls would have lost the heat, and shown the bathers.', at: [2, 7.9, -5.6] },
    { label: 'Cross-shaped hot room', note: 'Four arms open off a middle space with a warm marble slab, where bathers sit to be scrubbed. The small rooms in the corners hold tubs of hot water.', at: [2, 1.0, -6.1] },
    { label: 'Rest hall with a fountain', note: 'Bathers undress here, leave their clothes on the raised benches, and come back afterwards to lie wrapped in towels and drink. It is the only tall and airy room.', at: [-7.5, 1.7, 10.5] },
    { label: 'Striped doorway', note: 'The one showy thing on the street. Edward Lane, who lived in Cairo in the 1830s, says a cloth hung over the door meant that women were inside.', at: [1.2, 3.9, 16.5] },
    { label: 'Furnace and fuel heap', note: 'The stoker burns straw, dung and rubbish. His hot ash is of use too: cooks bury jars of beans in it overnight, a habit Lane describes in Cairo.', at: [10.6, 1.5, -2.5] },
    { label: 'Ox-driven water wheel (saqiya)', note: 'The well has outlasted the Roman bath. A bath needs water all day, and an ox can lift it hour after hour.', at: [-6.1, 2.6, -13.2] },
  ],
  revisions: [
    { year: 1800, note: 'About 1800 the bath is repaired. Its grey domes and its street wall are limewashed, and the door is painted.' },
  ],
  build(b) {
    const cut = b.cutaway, late = b.since(1800);
    const brick = P.romanBrickEgypt, plaster = P.mudPlasterNile;
    const grey = late ? P.limewashNile : mix(P.limewashNile, P.concreteDark, 0.42);
    const front = late ? P.limewashNile : tint(plaster, 0.05);
    const marble = P.marble, low = mix(P.kotaStone, P.marble, 0.5);
    const inner = P.stuccoIvory;

    floors(b, [[-15.4, 15.4, -17.4, WZ0], [WX1, 15.4, WZ0, 15.5]], 0.03, tint(P.mudBrickPale, -0.05));
    floors(b, [[HX0, WX1, WZ0, HZ1 - 0.1]], 0.12, low);

    // ---- the street wall: blank, with one tall doorway
    wall(b, 'x', HZ1 - T / 2, HX0, HX1, 0, H1, T, front);
    wall(b, 'x', HZ1 - T / 2, HX1, WX1, 0, H1 - 0.8, T, front, [{ at: 1.2, w: 1.6, h: 3 }]);
    b.pishtaq(3.2, 5.4, 1.1, P.ablaqCream, {
      at: [1.2, 0, HZ1 + 0.06], recessForm: 'trefoil', open: 1.9, openH: 4.3, recess: 0.7, stripes: P.ablaqRed, benches: P.thebanLimestone,
      door: { w: 1.1, h: 2.1, color: late ? P.doorTurquoise : P.cedarMast },
    });
    b.loose(() => {
      b.box(0.9, 1.05, 0.05, P.linenSail, { at: [1.2, 1.6, HZ1 + 0.08], ...Q }); // the cloth over the door
    });
    bx(b, HX0 - 0.06, -0.45, H1 + 0.72, H1 + 0.86, HZ1 - 0.42, HZ1 + 0.08, tint(front, 0.03), Q);
    if (late) flats(b, [[-7.5, 0, 11, 1.1]], tint(P.kotaStone, 0.1), [0, 0, HZ1], '+z', 0.02);

    // ---- the entrance: one turn before the hall
    wall(b, 'z', WX1 - T / 2, HZ0, HZ1 - T, 0, H1 - 0.8, T, plaster);
    wall(b, 'x', 11.6, HX1, WX1 - T, 0, H1 - 0.8, 0.4, inner);
    if (!cut) bx(b, HX1, WX1 - 0.1, H1 - 0.8, H1 - 0.6, HZ0, HZ1 - 0.1, P.mudBrickPale, Q);
    parapet(b, HX1, WX1, HZ0, HZ1, H1 - 0.8, 0.75, front, 0.3, ['-x', '-z']);

    // ---- the rest hall: benches on three sides, four old columns, a fountain, a wooden lantern over it
    wall(b, 'z', HX0 + T / 2, HZ0, HZ1 - T, 0, H1, T, plaster);
    wall(b, 'z', HX1 - T / 2, HZ0, HZ1 - T, 0, H1, T, plaster, [{ at: 13.4, w: 1.3, h: 2.4 }]);
    wall(b, 'x', HZ0 + T / 2, HX0 + T, HX1 - T, 0, H1, T, plaster, [{ at: -11, w: 1, h: 2.1 }]);
    parapet(b, HX0, HX1, HZ0, HZ1, H1, 0.75, front, 0.32);
    const hx = (HX0 + HX1) / 2, hz = (HZ0 + HZ1) / 2, q = 2.15;
    const bench = (x0: number, x1: number, z0: number, z1: number) => {
      bx(b, x0, x1, 0.12, 0.85, z0, z1, inner, Q);
      b.loose(() => floors(b, [[x0 + 0.15, x1 - 0.15, z0 + 0.15, z1 - 0.15]], 0.87, P.reedMat));
    };
    bench(HX0 + T, HX0 + T + 2.2, HZ0 + 2.3, HZ1 - T);
    bench(HX0 + T + 2.2, HX1 - T - 2.2, HZ1 - T - 2, HZ1 - T);
    bench(HX1 - T - 2, HX1 - T, HZ0 + T, HZ0 + 6.2);
    b.loose(() => {
      for (const [x, z, c] of [[-12, 8.4, P.reliefRed], [-12, 11, P.egyptianBlue], [-9, 14.4, P.linenSail], [-3.4, 7.4, P.reliefYellow], [-6.2, 14.4, P.reliefRed]]) b.box(0.55, 0.24, 0.8, c, { at: [x, 0.87, z], ...Q });
    });
    for (const x of [hx - q, hx + q]) for (const z of [hz - q, hz + q]) post(b, 0.2, H1 - 0.35, [x, 0.12, z], x > hx === z > hz ? P.aswanGranite : marble, P.thebanLimestone);
    b.cyl(1.35, 0.5, marble, { at: [hx, 0.12, hz], segs: 8, rotY: Math.PI / 8, ...Q });
    b.cyl(1.12, 0.03, P.water, { at: [hx, 0.62, hz], segs: 8, rotY: Math.PI / 8, mat: 'glass', ...Q });
    b.lathe([[0.16, 0], [0.12, 0.6], [0.5, 0.78], [0.42, 0.82], [0, 0.8]], marble, { at: [hx, 0.62, hz], segs: 8, ...Q });
    b.sym((s) => bx(b, hx - q - 0.2, hx + q + 0.2, H1 - 0.3, H1, hz + s * q - 0.15, hz + s * q + 0.15, P.mashrabiyaWood, Q));
    b.sym((s) => bx(b, hx + s * q - 0.15, hx + s * q + 0.15, H1 - 0.3, H1, hz - q, hz + q, P.mashrabiyaWood, Q));
    if (!cut) {
      const e = 0.32;
      bx(b, HX0 + e, HX1 - e, H1, H1 + 0.2, hz + q, HZ1 - e, P.mudBrickPale, Q);
      bx(b, HX0 + e, HX1 - e, H1, H1 + 0.2, HZ0 + e, hz - q, P.mudBrickPale, Q);
      bx(b, HX0 + e, hx - q, H1, H1 + 0.2, hz - q, hz + q, P.mudBrickPale, Q);
      bx(b, hx + q, HX1 - e, H1, H1 + 0.2, hz - q, hz + q, P.mudBrickPale, Q);
      // the lantern: turned-wood grilles between posts, and a low boarded roof with a wide eave
      const y = H1 + 0.2, w = 4.6;
      b.box(w, 0.5, w, P.mashrabiyaWood, { at: [hx, y, hz], ...Q });
      b.box(w - 0.5, 1.4, w - 0.5, SHADE, { at: [hx, y + 0.5, hz], ...Q });
      for (const f of ['+z', '-z', '+x', '-x'] as const) {
        const k = w / 2 - 0.2, o = f === '+z' ? [0, k] : f === '-z' ? [0, -k] : f === '+x' ? [k, 0] : [-k, 0];
        b.jali(w - 0.4, 1.4, P.cedarMast, { at: [hx + o[0], y + 0.5, hz + o[1]], facing: f, pattern: 'diagonal', cell: 0.5, backing: null });
      }
      b.box(w + 1, 0.14, w + 1, P.mashrabiyaWood, { at: [hx, y + 1.9, hz], ...Q });
      b.pyramid(w + 0.2, w + 0.2, 1.1, tint(P.cedarMast, 0.05), { at: [hx, y + 2.04, hz], ...Q });
    }
    oilLamp(b, [HX1 - T - 0.12, 2.4, 9.4], 2.6, 0.12);
    b.sphere(0.16, P.windowLit, { at: [hx, 3.4, hz], segs: 6, ...Q });
    b.loose(() => b.beam([hx, 3.5, hz], [hx, H1, hz], 0.03, 0.03, P.iron, Q));
    b.loose(() => b.light([hx, 0.12, hz], 4, 0xffb060));

    // ---- the warm range: a turn of the passage under a small dome, then a long room under two
    wall(b, 'x', WZ0 + T / 2, HX0, X0, 0, H2, T, brick);
    wall(b, 'z', HX0 + T / 2, WZ0 + T, HZ0, 0, H2, T, brick);
    wall(b, 'z', WX1 - T / 2, WZ0, HZ0, 0, H2, T, brick);
    wall(b, 'z', -8.6, WZ0 + T, HZ0, 0, H2, 0.5, brick, [{ at: 0.6, w: 0.9, h: 2 }]);
    const wz = (WZ0 + HZ0) / 2;
    bx(b, -8.3, -2, 0.12, 0.6, HZ0 - 0.9, HZ0, inner, Q);
    bx(b, HX0 - 0.02, WX1 + 0.02, H2, H2 + 0.22, WZ0, wz, grey, Q);
    if (!cut) bx(b, HX0 - 0.02, WX1 + 0.02, H2, H2 + 0.22, wz, HZ0, grey, Q);
    for (const [x, r] of [[-10.8, 1.55], [-5.6, 2.35], [0.6, 2.35]]) domed(b, x, wz, H2, r, grey, cut, r > 2 ? [[0.55, 8], [1.0, 5]] : [[0.75, 5]]);

    // ---- the hot room: a cross in a square
    wall(b, 'x', WZ0 - T / 2, X0, X1, 0, H3, T, brick, [{ at: 0.6, w: 0.9, h: 2 }]);
    wall(b, 'x', Z0 + T / 2, X0, X1, 0, H3, T, brick);
    wall(b, 'z', X0 + T / 2, Z0 + T, WZ0 - T, 0, H3, T, brick);
    wall(b, 'z', X1 - T / 2, Z0 + T, WZ0 - T, 0, H3, T, brick);
    b.sym((s) => {
      wall(b, 'x', CZ + s * 2.3, X0 + T, X1 - T, 0, H3 - 0.2, 0.45, inner, [{ at: CX, w: 3.7, h: 3.4 }, { at: CX - 3.4, w: 0.75, h: 1.9 }, { at: CX + 3.4, w: 0.75, h: 1.9 }], { collide: false });
      wall(b, 'z', CX + s * 2.3, Z0 + T, WZ0 - T, 0, H3 - 0.2, 0.45, inner, [{ at: CZ, w: 3.7, h: 3.4 }], { collide: false });
    });
    floors(b, [[X0 + T, X1 - T, Z0 + T, WZ0 - T]], 0.14, marble);
    floors(b, [[CX - 0.35, CX + 0.35, CZ + 2.6, WZ0 - T], [X1 - T - 1.9, X1 - T, CZ - 0.35, CZ + 0.35], [X0 + T, X0 + T + 1.9, CZ - 0.35, CZ + 0.35], [CX - 0.35, CX + 0.35, Z0 + T, CZ - 2.6]], 0.16, P.reliefRed);
    b.cyl(1.55, 0.45, P.ablaqRed, { at: [CX, 0.14, CZ], segs: 8, rotY: Math.PI / 8, ...Q });
    b.cyl(1.35, 0.1, marble, { at: [CX, 0.59, CZ], segs: 8, rotY: Math.PI / 8, ...Q });
    b.sym((s) => {
      pool(b, CX + s * 3.45 - 1.05, CX + s * 3.45 + 1.05, Z0 + T, CZ - 2.6, 0.14, 0.75, inner, 0.2);
      b.box(0.9, 0.6, 0.6, marble, { at: [CX + s * 3.6, 0.14, WZ0 - T - 0.35], ...Q });
      b.box(1.9, 0.45, 0.5, inner, { at: [CX + s * 3.8, 0.14, CZ + 1.6], ...Q });
    });
    if (!cut) {
      bx(b, X0, X1, H3, H3 + 0.25, Z0, WZ0, grey, Q);
      // the arms show on the roof as low barrels, the corner rooms as small domes
      barrel(b, 'x', CZ, X0 + 0.3, X1 - 0.3, H3 + 0.2, 3.6, 0.85, grey, { lid: true, n: 6 });
      barrel(b, 'z', CX, Z0 + 0.3, WZ0 - 0.3, H3 + 0.2, 3.6, 0.85, grey, { lid: true, n: 6 });
      for (const x of [CX - 3.55, CX + 3.55]) for (const z of [CZ - 3.3, CZ + 3.3]) shell(b, [x, H3 + 0.2, z], 1.05, 0.7, grey, { segs: 8 });
    }
    // the great dome on its eight-sided drum
    const half = { start: Math.PI / 2, sweep: Math.PI }, fore = { start: -Math.PI / 2, sweep: Math.PI };
    for (const part of cut ? [half] : [half, fore]) {
      b.lathe([[2.95, 0], [2.95, 1.35]], grey, { at: [CX, H3 + 0.0, CZ], segs: 4, ...part, ...Q });
      b.lathe([[2.95, 1.35], [2.6, 1.42]], grey, { at: [CX, H3, CZ], segs: 4, ...part, ...Q });
      shell(b, [CX, H3 + 1.4, CZ], 2.7, 0.82, grey, { ...part, segs: 8 });
      bullseyes(b, [CX, H3 + 1.4, CZ], 2.7, 0.82, [[0.38, 5], [0.78, 4], [1.18, 2]], GLASS, { ...part, size: 0.2, glow: true });
    }
    b.light([CX, 0.14, CZ], 3.5, 0xffb060);
    oilLamp(b, [X0 + T + 0.15, 2.1, CZ], 2.2, 0.14);

    yard(b, brick, plaster, grey, front);
  },
};

const GLASS = 0x3f8f7c;

/** A small dome on a round collar with its glasses. */
function domed(b: Builder, x: number, z: number, y: number, r: number, color: number, cut: boolean, rings: [number, number][]) {
  const back = { start: Math.PI / 2, sweep: Math.PI }, fore = { start: -Math.PI / 2, sweep: Math.PI };
  for (const part of cut ? [back] : [back, fore]) {
    b.lathe([[r + 0.2, 0], [r + 0.2, 0.55], [r - 0.1, 0.6]], color, { at: [x, y, z], segs: 4, ...part, ...Q });
    shell(b, [x, y + 0.55, z], r, 0.8, color, { ...part, segs: 7 });
    bullseyes(b, [x, y + 0.55, z], r, 0.8, rings.map(([e, n]): [number, number] => [e, Math.ceil(n / 2)]), GLASS, { ...part, glow: true });
  }
}

/** The stoker's side: well, tank, furnace, chimney, fuel, bean jars, towels, and the yard wall. */
function yard(b: Builder, brick: number, plaster: number, grey: number, front: number) {
  bathWell(b);
  const cy = 2.9;
  bx(b, -4.4, -1, 0, cy, -15, -11.7, brick, Q);
  bx(b, -4.55, -0.85, cy, cy + 0.14, -15.15, -11.55, P.stuccoIvory, Q);
  floors(b, [[-4.1, -1.3, -14.7, -12]], cy + 0.155, P.water, { mat: 'glass' });
  solid(b, -4.4, -1, -15, -11.7);
  b.beam([-5.9, 2.35, -13.2], [-4.5, 2.25, -13.2], 0.3, 0.14, P.palmLog, Q);
  b.beam([-2.6, 2.6, -11.8], [-2.6, 2.5, Z0], 0.3, 0.22, P.terracotta, Q);
  // the furnace against the hot room, its mouth to the yard, and one stout chimney
  const x0 = X1, x1 = 12.8, z0 = -9.2, z1 = -3.6;
  wall(b, 'x', z0 + 0.25, x0, x1, 0, 3, 0.5, brick);
  wall(b, 'z', x1 - 0.25, z0 + 0.5, z1 - 0.5, 0, 3, 0.5, brick);
  b.archway(x1 - x0, 3, brick, { at: [(x0 + x1) / 2, 0, z1 - 0.25], t: 0.5, open: 2.4, openH: 2.3, shape: 'pointed' });
  solid(b, x0, 8.8, z1 - 0.5, z1);
  solid(b, 11.2, x1, z1 - 0.5, z1);
  barrel(b, 'z', (x0 + x1) / 2, z0, z1, 3, x1 - x0, 1.2, tint(grey, -0.04), { lid: true, n: 8 });
  bx(b, X1, 9.2, 0, 2.4, -8.6, -5.4, tint(brick, -0.1), Q);
  arches(b, [[0, 0.2, 1, 1.2]], 'round', P.black, [9.2, 0, -7], '+x', 0.03);
  b.loose(() => b.cone(0.4, 0.75, 0xe58a3c, { at: [9.45, 0.15, -7], segs: 6, glow: true, ...Q }));
  b.light([10.2, 0.05, -4.6], 3.6, 0xff9440);
  b.box(1.1, 6.6, 1.1, brick, { at: [X1 + 0.5, 2.4, -8.5], ...Q });
  b.box(1.3, 0.25, 1.3, tint(brick, 0.05), { at: [X1 + 0.5, 9, -8.5], ...Q });
  // the ash pit with the bean jars buried to their necks, and the fuel: straw, dung, sweepings
  heap(b, [8.2, 0, -2], 1.25, 0.55, P.concreteDark);
  b.loose(() => {
    for (const [x, z] of [[7.7, -1.5], [8.4, -1.3], [8.7, -2.1], [7.8, -2.4]]) b.cyl(0.17, 0.62, P.terracotta, { at: [x, 0.05, z], rTop: 0.1, segs: 6, ...Q });
  });
  heap(b, [12.4, 0, -0.2], 2.3, 2.2, tint(P.floodSilt, 0.13));
  heap(b, [13.4, 0, 3.6], 1.7, 1.5, P.wheatStubble);
  heap(b, [10.4, 0, 1.8], 1.1, 0.8, tint(P.nileMud, 0.05));
  donkey(b, [9.2, 0, 4.4], 2.5, { panniers: P.wheatStubble });
  // towels on lines
  b.loose(() => {
    for (const [z, n] of [[8.6, 6], [10.8, 5]]) {
      b.sym((s) => b.cyl(0.07, 2.1, P.palmLog, { at: [9.9 + s * 4, 0, z], segs: 5, ...Q }));
      b.beam([5.9, 2, z], [13.9, 2, z], 0.03, 0.03, P.palmLog, Q);
      for (let i = 0; i < n; i++) b.box(0.95, 1.15, 0.04, [P.linenSail, P.hajjBlue, P.linenSail, P.reliefRed][i % 4], { at: [6.8 + i * 1.22, 0.84, z], ...Q });
    }
  });
  wall(b, 'x', -17.4, -15.6, 15.6, 0, 2.6, 0.5, plaster);
  wall(b, 'z', -15.35, -17.2, 3, 0, 2.6, 0.5, plaster);
  wall(b, 'x', 3.2, -15.6, HX0, 0, 2.6, 0.4, plaster);
  wall(b, 'z', 15.35, -17.2, HZ1 - 0.4, 0, 2.6, 0.5, plaster);
  wall(b, 'x', HZ1 - 0.35, WX1, 15.6, 0, 3, 0.6, front, [{ at: 11.6, w: 2.2, h: 2.4 }]);
  b.box(1.1, 2.3, 0.1, P.cedarMast, { at: [11, 0, HZ1 - 0.35], ...Q });
}
