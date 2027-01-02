import { P, orderSize, tint, type BuildingDef } from '@ah/kit';
import { Flat, Q, SHADE, blocks, couch, cx, cz, hole, jar, courtRoof, oilLamp, op, paving, rect, slab, tiles, wall, type Op, type Rect, type Side } from './shared';

/** Three floors of river pebbles set in mortar, `r` the whole floor of the room. */
function pebbles(r: Rect, kind: number): Flat {
  const f = new Flat(), K = P.mosaicBlack, W = P.mosaicWhite, R = P.mosaicRed, X = cx(r), Z = cz(r), b = 0.95;
  // the plain raised border on which the couches stood, then the picture floor
  f.rect(tint(P.mudPlaster, 0.05), 0, r.x0, r.x1, r.z0, r.z1);
  const [x0, x1, z0, z1] = [r.x0 + b, r.x1 - b, r.z0 + b, r.z1 - b], h = Math.min(x1 - x0, z1 - z0) / 2;
  f.rect(K, 1, x0, x1, z0, z1).frame(W, 2, x0 + 0.06, x1 - 0.06, z0 + 0.06, z1 - 0.06, 0.05);
  if (kind === 0) {
    f.teeth(W, 2, x0 + 0.16, x1 - 0.16, z0 + 0.16, z1 - 0.16, 0.2).disc(W, 2, X, Z, h * 0.68, 20).disc(K, 3, X, Z, h * 0.62, 20).star(W, 4, X, Z, h * 0.56, h * 0.2, 8).star(R, 5, X, Z, h * 0.3, h * 0.12, 8).disc(W, 6, X, Z, h * 0.08, 8);
  } else if (kind === 1) {
    f.rect(W, 2, X - h * 0.72, X + h * 0.72, Z - h * 0.72, Z + h * 0.72).disc(K, 3, X, Z, h * 0.68, 20).disc(R, 4, X, Z, h * 0.62, 20).disc(K, 5, X, Z, h * 0.54, 20);
    for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2; for (const u of [0.12, h * 0.5]) f.poly(W, 6, [[X + Math.sin(a - 0.07) * u, Z + Math.cos(a - 0.07) * u], [X + Math.sin(a + 0.07) * u, Z + Math.cos(a + 0.07) * u], [X, Z]]); }
    f.disc(W, 7, X, Z, h * 0.14, 10).teeth(W, 2, x0 + 0.16, x1 - 0.16, z0 + 0.16, z1 - 0.16, 0.12, 0.22);
  } else {
    const n = 6, s = (x1 - x0 - 0.4) / n, m = Math.round((z1 - z0 - 0.4) / s), t = (z1 - z0 - 0.4) / m;
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) if ((i + j) % 2 === 0) f.rect((i + j) % 4 ? W : tint(W, -0.06), 2, x0 + 0.2 + s * i, x0 + 0.2 + s * (i + 1), z0 + 0.2 + t * j, z0 + 0.2 + t * (j + 1));
  }
  return f;
}

export const peristyleHouse: BuildingDef = {
  id: 'peristyle-house',
  name: 'House with a columned court',
  style: 'Early Hellenistic',
  date: 'about 330 BC',
  summary:
    'From the street there is little to see: high blank walls, a row of tiles and one door in a porch. Everything faces inward, to a court with twelve Doric columns under a tiled walk on all four sides (a peristyle). The living rooms lie behind a deep porch on the north side, where the low winter sun comes in. ' +
    'Guests are received on the left, in three rooms where men dine on couches round the walls. Their floors are pictures of black, white and red river pebbles, and the plaster is painted to look like fine blocks of stone. ' +
    'Much of the daily work in such a house was done by slaves. In the open view the roof over the dining rooms and the kitchen is taken away.',
  materials: ['mud brick on a stone footing', 'stuccoed poros limestone', 'pebbles in mortar', 'painted plaster', 'clay tiles'],
  modelledOn:
    'The House of the Mosaics at Eretria on Euboea, dug by the Swiss School from 1972 to 1980 and published by Pierre Ducrey, Ingrid Metzger and Karl Reber in 1993. It was built in the fourth century BC, covered about 625 square metres, and had its guest rooms round a columned court and its family rooms round a yard. ' +
    'The model is a little smaller and has only one court. The house at Eretria had one storey; the upper storey here follows houses at Olynthos. Pebble floors of the time are known at Corinth and Sikyon too, but no whole house of this kind has been found at Corinth. The patterns on the floors are free inventions in the manner of the time, and the place of windows and stairs is assumed.',
  influences: ['macedonian-court'],
  lookFor: [
    { label: 'Columned court', note: 'Twelve Doric columns of soft local limestone, coated with fine stucco so that they pass for marble. Rain from four roofs falls into the court and fills a cistern.', at: [-3.3, 2.4, 5.0] },
    { label: 'Pebble floors', note: 'Natural pebbles sorted by colour. The plain border round each floor is where the couches stood, and the door stands off centre to leave room for them.', at: [-9.1, 0.25, 1.7] },
    { label: 'Painted blocks', note: 'Plaster marked out and coloured as courses of masonry: a dark foot, tall slabs, a red band, smaller blocks above. Walls painted like this are known from Olynthos and, later, from Delos. The colours here are assumed.', at: [-10.9, 1.9, -3.4] },
    { label: 'North porch', note: 'Deeper than the other walks and open to the south, so that it is sunny in winter and shaded in summer. Socrates, in Xenophon’s account, recommends just this.', at: [0, 3.0, -2.9] },
    { label: 'One street door', note: 'The door stands back in a small porch. Windows, where there are any, are small and high.', at: [3.0, 2.4, 10.9] },
  ],
  build(b) {
    const cut = b.cutaway, pl = P.stucco, tile = P.corinthTile, stone = P.porosStone;
    const X = 11.6, Z = 11, t = 0.5, colH = 3.0, ent = 0.55, eave = colH + ent + 0.1, yo = 5.05;
    const O = rect(-5, 5, -2.8, 5); // the lines of the columns
    const north = 6.7, inn = 0.45, low = 0.95; // the eaves stand a little inside the line of the columns
    const yN = -6.3; // wall between the north rooms and the porch
    // the underside of the roof over a point `d` metres outside the columns, on the three deep sides
    const under = (d: number, run = X - 5) => eave + ((yo - eave) * (d + inn)) / (run + inn);
    const outer = yo - 0.12;
    const foot = { manner: 'block' as const, upper: { from: 0.9, color: pl }, course: 0.45, stone: 1.1 };
    slab(b, rect(-X + 0.1, X - 0.1, -Z + 0.1, Z - 0.1), 0, 0.08, tint(P.mudPlaster, 0.04));

    // ---- the blank outside
    const slit = (s: Side, p: number, y = 3.1): Op => op(s, p, 0.55, 0.5, y, { color: SHADE, reveal: 0.3 });
    wall(b, rect(-X, -X + t, yN + 0.4, Z), 0, outer, stone, { ...foot, stones: 26, only: ['-x'], ops: [slit('-x', -3.4), slit('-x', 1.7), slit('-x', 7.8)] });
    wall(b, rect(X - t, X, yN + 0.4, Z), 0, outer, stone, { ...foot, stones: 26, only: ['+x'], ops: [slit('+x', -1), slit('+x', 7)] });
    for (const s of [1, -1]) wall(b, rect(s > 0 ? X - t : -X, s > 0 ? X : -X + t, -Z, yN + 0.4), 0, north, stone, { ...foot, stones: 8, only: [s > 0 ? '+x' : '-x'] });
    const up = (s: Side, p: number): Op => op(s, p, 0.8, 0.9, 5.05, { color: SHADE, reveal: 0.25, surround: P.oakDark });
    wall(b, rect(-X + t, X - t, -Z, -Z + t), 0, north, stone, { ...foot, stones: 36, only: ['-z'], ops: [slit('-z', -8, 2.0), slit('-z', 0, 2.0), slit('-z', 6, 2.0), up('-z', -5), up('-z', 3), up('-z', 9)] });
    const door = 3.0, south = outer;
    wall(b, rect(-X + t, door - 1.5, Z - t, Z), 0, south, stone, { ...foot, stones: 24, only: ['+z'], ops: [slit('+z', -7)] });
    wall(b, rect(door + 1.5, X - t, Z - t, Z), 0, south, stone, { ...foot, stones: 14, only: ['+z'], ops: [slit('+z', 8.2)] });
    slab(b, rect(door - 1.5, door + 1.5, Z - t, Z), 3.2, south - 3.2, pl);
    // the street porch, set back
    for (const s of [1, -1]) { b.box(0.42, 3.0, 0.62, stone, { at: [door + s * 1.31, 0, Z - 0.29], ...Q }); b.box(0.52, 0.2, 0.7, tint(stone, 0.05), { at: [door + s * 1.3, 3.0, Z - 0.3], ...Q }); }
    b.box(3.2, 0.14, 0.5, stone, { at: [door, 0, Z - 0.35], ...Q });
    wall(b, rect(door - 1.5, door + 1.5, 9.4, 9.7), 0, 3.4, pl, { ops: [hole('+z', door, 1.5, 2.5)] });
    for (const s of [1, -1]) b.box(0.74, 2.4, 0.08, P.oakDark, { at: [door + s * 0.95, 0.06, 9.1], rotY: s * -1.3, ...Q });
    for (const s of [1, -1]) wall(b, rect(door + s * 1.5 - 0.15, door + s * 1.5 + 0.15, 7.2, 10.5), 0, cut ? low : 3.4, pl);

    // ---- rooms round the court
    const W0 = -7.1, E0 = 7.1;
    const rooms = [rect(-X + t, W0, -5.9, -0.9), rect(-X + t, W0, -0.6, 4.1), rect(-X + t, W0, 4.4, Z - t)];
    const doors = [-1.7, 3.2, 6.0];
    wall(b, rect(W0, W0 + 0.35, yN + 0.4, Z - t), 0, cut ? low : under(1.7), pl, { ops: doors.map((p) => hole('+x', p, 1.1, 2.3)) });
    for (const z of [-0.75, 4.25]) wall(b, rect(-X + t, W0, z - 0.15, z + 0.15), 0, cut ? low + 0.9 : under(2.1), pl);
    wall(b, rect(E0 - 0.35, E0, yN + 0.4, Z - t), 0, under(1.7), pl, { ops: [-3.5, 1.2, 6.0].map((p) => hole('-x', p, 1.1, 2.2)) });
    for (const z of [-1.2, 3.6]) wall(b, rect(E0, X - t, z - 0.15, z + 0.15), 0, 3.6, pl);
    wall(b, rect(W0 + 0.35, door - 1.65, 7.0, 7.3), 0, cut ? low : under(1.95, 6), pl, { ops: [hole('-z', -3.2, 1.0, 2.2)] });
    wall(b, rect(door + 1.65, E0 - 0.35, 7.0, 7.3), 0, cut ? low : under(1.95, 6), pl);
    if (!cut) slab(b, rect(door - 1.65, door + 1.65, 7.0, 7.3), 2.6, under(1.95, 6) - 2.6, pl);
    // the north rooms: two storeys, doors and windows to the porch
    wall(b, rect(-X + t, X - t, yN, yN + 0.4), 0, north, pl, { ops: [hole('+z', -8.6, 1.1, 2.3), hole('+z', 0, 2.2, 2.6), hole('+z', 5.4, 1.1, 2.3), ...[-8.6, -4.8, -1.0, 2.8, 6.6].map((p) => op('+z', p, 0.9, 1.0, 5.4, { color: SHADE, reveal: 0.25 })), op('+z', -3.6, 0.8, 0.8, 1.5, { color: SHADE, reveal: 0.25 }), op('+z', 8.4, 0.8, 0.8, 1.5, { color: SHADE, reveal: 0.25 })] });
    for (const p of [-8.6, -4.8, -1.0, 2.8, 6.6]) for (const s of [1, -1]) b.box(0.42, 1.0, 0.05, P.oakDark, { at: [p + s * 0.68, 5.4, yN + 0.43], ...Q });

    // ---- twelve columns, with an entablature turned to the court on each side
    const D = orderSize(colH, { order: 'doric', age: 'hellenistic' }), xs = [0, 1, 2, 3].map((i) => O.x0 + ((O.x1 - O.x0) * i) / 3), zs = [0, 1, 2, 3].map((i) => O.z0 + ((O.z1 - O.z0) * i) / 3);
    const T = D.top * 2;
    for (const x of xs) for (const z of zs) {
      const edge = x === xs[0] || x === xs[3] || z === zs[0] || z === zs[3];
      if (edge) b.orderColumn(D.r, colH, pl, { at: [x, 0.1, z], order: 'doric', age: 'hellenistic', cap: tint(pl, 0.03) });
    }
    const y1 = 0.1 + colH, hw = (O.x1 - O.x0) / 2, hd = (O.z1 - O.z0) / 2, mx = cx(O), mz = cz(O);
    const row = (h: number, n = 4) => Array.from({ length: n }, (_, i) => -h + (h * 2 * i) / (n - 1));
    const E = { t: T, detail: 'low' as const, between: 3 };
    b.entablature(row(hw), ent, pl, { ...E, at: [mx, y1, O.z0] });
    b.entablature(row(hw), ent, pl, { ...E, at: [mx, y1, O.z1], rotY: Math.PI });
    b.entablature(row(hd - T * 0.5 - 0.01), ent, pl, { ...E, at: [O.x0, y1, mz], rotY: Math.PI / 2 });
    b.entablature(row(hd - T * 0.5 - 0.01), ent, pl, { ...E, at: [O.x1, y1, mz], rotY: -Math.PI / 2 });
    // the step they stand on, the paved court, the mouth of the cistern
    paving(b, rect(O.x0 + 0.3, O.x1 - 0.3, O.z0 + 0.3, O.z1 - 0.3), 0.02, tint(stone, 0.02), 1.25);
    for (const z of [O.z0, O.z1]) slab(b, rect(O.x0 - 0.35, O.x1 + 0.35, z - 0.35, z + 0.35), 0, 0.13, stone);
    for (const x of [O.x0, O.x1]) slab(b, rect(x - 0.35, x + 0.35, O.z0 + 0.35, O.z1 - 0.35), 0, 0.13, stone);
    b.cyl(0.42, 0.7, stone, { at: [2.6, 0.08, 2.9], segs: 10 });
    b.cyl(0.3, 0.02, SHADE, { at: [2.6, 0.78, 2.9], segs: 10 });
    b.collider(0.8, 0.8, { at: [2.6, 0, 2.9] });
    // a small altar of the house
    b.lasting(() => {
      b.box(0.75, 0.85, 0.75, stone, { at: [-1.6, 0.08, 1.1], ...Q });
      b.box(0.95, 0.14, 0.95, tint(stone, 0.05), { at: [-1.6, 0.93, 1.1], ...Q });
    });
    b.collider(0.95, 0.95, { at: [-1.6, 0, 1.1] });

    // ---- red and yellow tiles, falling to the court and over the north range
    courtRoof(b, rect(-X - 0.03, X + 0.03, yN + 0.4, Z + 0.03), rect(O.x0 + inn, O.x1 - inn, O.z0 + inn, O.z1 - inn), yo, eave, tile, { only: cut ? ['-z', '+x'] : ['-z', '+x', '+z', '-x'] });
    tiles(b, rect(-X, X, -Z, yN + 0.4), north, 1.15, tile, { overhang: 0.36, wall: pl, antefixes: ['+z'], antefix: P.frescoRed });

    // ---- the dining rooms
    if (cut) {
      rooms.forEach((r, i) => {
        pebbles(r, i).put(b, [0, 0.085, 0]);
        blocks(b, '+x', r.z0, r.z1, r.x0, 0.08, 3.3, [{ foot: P.black, main: P.stucco, band: P.frescoRed }, { foot: tint(P.frescoRed, -0.08), main: tint(P.frescoOchre, 0.1), band: P.egyptianBlue, top: P.stucco }, { foot: P.black, main: P.stucco, band: P.frescoOchre, top: P.frescoRed }][i]);
        const n = i === 2 ? 3 : 2;
        for (let j = 0; j < n; j++) couch(b, [r.x0 + 0.5, 0.1, r.z0 + (r.z1 - r.z0) * ((j + 0.5) / n)], Math.PI / 2, [P.frescoRed, P.egyptianBlue, P.frescoOchre][i]);
        if (i !== 1) for (const x of [-9.6]) couch(b, [x + 0.3, 0.1, r.z0 + 0.5], 0, [P.frescoRed, P.egyptianBlue, P.frescoOchre][i]);
        b.loose(() => { b.box(0.9, 0.42, 0.5, P.oak, { at: [r.x0 + 1.4, 0.1, cz(r)], ...Q }); });
      });
      blocks(b, '+z', -X + t, W0, yN + 0.4, 0.08, 3.3);
      oilLamp(b, [-9.7, 0.52, 1.75], 2.6); oilLamp(b, [-9.7, 0.52, -3.4], 2.6);
      // the kitchen by the street: a hearth, a mill, jars
      slab(b, rect(-5.6, -3.8, 9.6, 10.45), 0.08, 0.5, tint(P.mudPlaster, -0.05));
      b.box(0.7, 0.05, 0.5, P.black, { at: [-4.7, 0.58, 10.0], ...Q });
      b.loose(() => { b.cyl(0.14, 0.24, P.terracotta, { at: [-4.7, 0.62, 10.0], segs: 7, rTop: 0.2 }); });
      for (let i = 0; i < 4; i++) jar(b, [-6.2 + i * 0.66, 0.08, 7.75], 0.95, tint(P.terracotta, i * 0.02));
      b.cyl(0.42, 0.45, P.citadelStone, { at: [-1.6, 0.08, 9.3], segs: 9 });
      b.loose(() => { b.box(1.3, 0.7, 0.6, P.oak, { at: [0.2, 0.08, 9.9], ...Q }); });
      b.light([-4.7, 0, 9.6], 2.6, 0xff9a50);
    }
    // ---- signs of the household under the walks
    b.box(1.1, 1.3, 0.6, P.oakDark, { at: [6.3, 0.08, -3.4], ...Q });
    for (let i = 0; i < 3; i++) jar(b, [6.35, 0.08, 2.4 + i * 0.6], 0.85, tint(P.terracotta, i * 0.03));
    oilLamp(b, [-1.1, 2.2, -5.75], 2.6);
    oilLamp(b, [door, 2.7, 9.75], 2.2);
  },
};
