import { P, mix, oliveTree, pithos, tint, vineRow, type BuildingDef } from '@ah/kit';
import { Mass, SHADE, cart, courtRoof, jar, lamp, tiles, wall, type Gap, type Side, type V } from './shared';

/** About 160 to 396: a great estate. It stands alone on 60 by 50 m. */
export const villaFarm: BuildingDef = {
  id: 'villa-farm',
  name: 'The great estate',
  style: 'Roman country villa',
  date: 'about AD 160',
  summary:
    'One very rich man owns this valley and many others. The house is made for pleasure and for show: a garden like an island, with water running all round it, porches floored with mosaic, a dining hall and heated baths. ' +
    'Beside it is the part that visitors do not see. Olives and grapes are pressed in the yard, and slaves sleep in a row of small rooms. The estate’s owner is modelled on Herodes Atticus of Athens, who was a Roman consul in 143 and paid for buildings at Corinth, Olympia and Delphi.',
  materials: ['brick and rubble in mortar', 'marble', 'mosaic', 'painted plaster', 'clay tiles'],
  lookFor: [
    { label: 'Water round the garden', note: 'A wide channel, lined with brick and plaster and painted red and blue, turned the garden into an island. The real one was about 170 metres long. This one is shorter.', at: [-3, 0.6, 4.2] },
    { label: 'Porches', note: 'Almost fifty columns stood round the garden at Loukou, and the floors behind them were mosaic, some 1,300 square metres of it. Here there are fewer columns, and the patterns are plain ones.', at: [9.8, 2.6, -2] },
    { label: 'Dining hall', note: 'A high hall that ends in a half round, called an apse. Guests ate lying on couches and looked out over the water.', at: [-23, 4.6, -2] },
    { label: 'Baths', note: 'A cold room, a warm room and a hot room in a row. Hot air from a furnace passed under the raised floors.', at: [-5.6, 3.6, -19] },
    { label: 'Working yard', note: 'A press, big jars and a row of rooms for slaves. None of this has been found at Loukou. It is assumed, since estates of this size lived from such work.', at: [21, 1.6, -2] },
  ],
  modelledOn:
    'The villa of Herodes Atticus (about 101 to 177) at Loukou, also called Eva, in Kynouria, dug mainly by Theodoros Spyropoulos from 1979 on. About 6,500 square metres have been dug, of an estate put at 20,000. The model shows less than half of the dug part, rearranged to fit. ' +
    'The first house there is older. Herodes enlarged it greatly, and parts were changed in later years. By the early fifth century craftsmen were working in the baths, and a church was made in the north wing. Whether Goths did damage there in the late fourth century is not settled.',
  influences: ['roman-colony'],
  build(b) {
    const cut = b.cutaway, M = new Mass(), brick = mix(P.brickRed, P.rubble, 0.35), pl = P.stucco, marble = P.marble, tile = P.romanTile, low = 1.1, earth = tint(P.rendzinaSoil, 0.03), white = P.mosaicWhite;
    const foot = { foot: 0.9, footColor: tint(P.rubble, 0.02) }, win = (p: number, sill = 3, w = 0.9): Gap => ({ p, w, h: 0.9, sill, shut: SHADE });
    const column = (x: number, z: number, h: number, r = 0.2, y = 0.12) => {
      M.box(x - r * 1.45, x + r * 1.45, y, y + 0.12, z - r * 1.45, z + r * 1.45, marble);
      M.turn([[r * 1.05, 0.12], [r * 0.84, h - 0.3], [r * 1.3, h - 0.14]], 8, x, y, z, marble);
      M.box(x - r * 1.4, x + r * 1.4, y + h - 0.14, y + h, z - r * 1.4, z + r * 1.4, marble, { under: true });
    };

    // ---- the garden: porches x -19..13, z -13..9; columns on x -15.8, 9.8 and z -9.8, 5.8
    const [ox0, ox1, oz0, oz1] = [-19, 13, -13, 9], [cx0, cx1, cz0, cz1] = [-15.8, 9.8, -9.8, 5.8], H = 4.9, colH = 3.1;
    for (const [x0, x1, z0, z1] of [[ox0, ox1, oz0, cz0 + 0.4], [ox0, ox1, cz1 - 0.4, oz1], [ox0, cx0 + 0.4, cz0 + 0.4, cz1 - 0.4], [cx1 - 0.4, ox1, cz0 + 0.4, cz1 - 0.4]]) M.box(x0, x1, 0, 0.12, z0, z1, tint(marble, -0.06));
    M.floor(cx0 + 0.4, cx1 - 0.4, cz0 + 0.4, cz1 - 0.4, 0.05, P.wadiGravel);
    const nx = 8, nz = 5;
    for (let i = 0; i <= nx; i++) for (const z of [cz0, cz1]) column(cx0 + ((cx1 - cx0) * i) / nx, z, colH);
    for (let j = 1; j < nz; j++) for (const x of [cx0, cx1]) column(x, cz0 + ((cz1 - cz0) * j) / nz, colH);
    const by = 0.12 + colH, be = 3.62;
    for (const z of [cz0, cz1]) M.box(cx0 - 0.24, cx1 + 0.24, by, be, z - 0.24, z + 0.24, tint(marble, -0.03), { under: true });
    for (const x of [cx0, cx1]) M.box(x - 0.24, x + 0.24, by, be, cz0 + 0.24, cz1 - 0.24, tint(marble, -0.03), { under: true });
    courtRoof(M, [ox0, ox1, oz0, oz1], [cx0 + 0.55, cx1 - 0.55, cz0 + 0.55, cz1 - 0.55], H, be, tile, cut ? ['-z', '-x'] : undefined, 1.6);
    // floors of the porches
    b.mosaicFloor(2.7, 18.6, { at: [11.2, 0.12, -2], field: 'grid', borders: ['line'], ground: white, colors: [P.mosaicBlack, P.mosaicRed, P.mosaicOchre], cell: 2.4 });
    b.mosaicFloor(25, 2.7, { at: [-3, 0.12, 7.2], field: 'grid', borders: ['line'], ground: white, colors: [P.mosaicBlack, P.mosaicRed, P.mosaicBlue], cell: 2.5 });

    // the channel: two kerbs, water between them, its sides painted
    const [a0, a1, d0, d1] = [-14.8, 8.8, -8.8, 4.8], cw = 1.75, kerb = 0.42, ring = (x0: number, x1: number, z0: number, z1: number, t: number, y0: number, y1: number, c: number) => {
      for (const [p0, p1, q0, q1] of [[x0, x1, z0, z0 + t], [x0, x1, z1 - t, z1], [x0, x0 + t, z0 + t, z1 - t], [x1 - t, x1, z0 + t, z1 - t]]) M.box(p0, p1, y0, y1, q0, q1, c);
    };
    ring(a0, a1, d0, d1, 0.3, 0.03, kerb, marble);
    ring(a0 + 0.3, a1 - 0.3, d0 + 0.3, d1 - 0.3, cw - 0.6, 0.03, 0.2, P.water);
    ring(a0 + cw - 0.3, a1 - cw + 0.3, d0 + cw - 0.3, d1 - cw + 0.3, 0.3, 0.03, kerb, marble);
    for (const [f, p, u, l] of [['-z', d1 - 0.3, -3, a1 - a0 - 0.6], ['+z', d0 + 0.3, -3, a1 - a0 - 0.6], ['+x', a0 + 0.3, -2, d1 - d0 - 0.6], ['-x', a1 - 0.3, -2, d1 - d0 - 0.6]] as const) { M.pane(f as Side, p, u, 0.2, l, 0.1, P.frescoRed, 0.012); M.pane(f as Side, p, u, 0.3, l, 0.1, P.egyptianBlue, 0.012); }
    for (const [w, d, x, z] of [[a1 - a0, cw, -3, d0 + cw / 2], [a1 - a0, cw, -3, d1 - cw / 2], [cw, d1 - d0 - cw * 2, a0 + cw / 2, -2], [cw, d1 - d0 - cw * 2, a1 - cw / 2, -2]]) b.collider(w, d, { at: [x, 0, z] });
    // the island: beds with clipped edges, laurels
    const [i0, i1, j0, j1] = [a0 + cw, a1 - cw, d0 + cw, d1 - cw];
    M.floor(i0, i1, j0, j1, 0.3, tint(P.wadiGravel, 0.03));
    for (let i = 0; i < 4; i++) for (const e of [0, 1]) {
      const x0 = i0 + 0.7 + i * 4.85, z0 = e ? -1.4 : j0 + 0.6, z1 = e ? j1 - 0.6 : -2.7;
      M.box(x0, x0 + 4, 0.3, 0.62, z0, z1, tint(P.citrusLeaf, 0.03), { top: P.winterGrass });
      M.lasting(() => {
        if ((i + e) % 2) b.lasting(() => { b.blob(0.85, P.citrusLeaf, { at: [x0 + 2, 1.5, (z0 + z1) / 2], jitter: false }); }); else M.turn([[0.42, 0], [0.34, 0.5], [0, 1.7]], 7, x0 + 2, 0.62, (z0 + z1) / 2, 0x2f4a33);
        if ((i + e) % 2) M.rod([x0 + 2, 0.6, (z0 + z1) / 2], [x0 + 2, 1.4, (z0 + z1) / 2], 0.18, P.bark);
      });
    }
    // walls behind the porches
    wall(b, M, ox0, ox1, oz0 - 0.5, oz0, H, pl, { ...foot, gaps: [{ p: -15, w: 1.5, h: 2.6 }, { p: -3, w: 1.5, h: 2.6 }] });
    wall(b, M, ox1, ox1 + 0.5, oz0 - 0.5, oz1 + 0.5, cut ? low : H, pl, { ...foot, gaps: [{ p: 4, w: 1.4, h: 2.4 }] });
    wall(b, M, ox0 - 0.5, ox0, oz0 - 0.5, -7, H, pl, { ...foot, gaps: [{ p: -10, w: 1.3, h: 2.5 }] });
    wall(b, M, ox0 - 0.5, ox0, 3, oz1 + 0.5, cut ? low : H, pl, { ...foot, gaps: [{ p: 6, w: 1.3, h: 2.5 }] });
    wall(b, M, ox0, ox1, oz1, oz1 + 0.5, cut ? low : H, pl, { ...foot, gaps: [{ p: -3, w: 2.6, h: 3.1 }, { p: -12, w: 1.3, h: 2.5 }, { p: 7, w: 1.3, h: 2.5 }] });
    for (const [x, z] of [[-9.4, -12.9], [3.4, -12.9]] as const) lamp(b, x, 2, z + 0.15, 4);
    lamp(b, 9.8, 1.6, 6.3, 4); lamp(b, -15.8, 1.6, 6.3, 4);

    // ---- the dining hall, x -26.3..-19, with its apse to x -29.6
    const hh = 6.4, [h0, h1, hz0, hz1] = [-26.3, -19, -7, 3], hz = -2, R = 3.3;
    wall(b, M, h0, h1, hz0 - 0.5, hz0, hh, brick, { ...foot, gaps: [win(-24.4, 4.4, 1.2), win(-21, 4.4, 1.2)] });
    wall(b, M, h0, h1, hz1, hz1 + 0.5, cut ? low : hh, brick, { ...foot, gaps: cut ? [] : [win(-24.4, 4.4, 1.2), win(-21, 4.4, 1.2)] });
    wall(b, M, h1 - 0.5, h1, hz0, hz1, cut ? 3.6 : hh, brick, { gaps: [{ p: hz, w: 5, h: 3.5 }] });
    for (const z of [hz - 0.95, hz + 0.95]) column(h1 - 0.25, z, 3.38, 0.22);
    for (const e of [-1, 1]) wall(b, M, h0 - 0.5, h0, e < 0 ? hz0 - 0.5 : hz + R, e < 0 ? hz - R : hz1 + 0.5, cut && e > 0 ? low : hh, brick, foot);
    const n = 12, ah = 5.2, arc = (i: number, r: number, y: number): V => { const a = -Math.PI / 2 + (i / n) * Math.PI; return [h0 - 0.25 - Math.cos(a) * r, y, hz + Math.sin(a) * r]; };
    for (let i = 0; i < n; i++) {
      const t = cut && i >= 7 ? low : ah;
      M.face([arc(i, R + 0.0, 0), arc(i + 1, R, 0), arc(i + 1, R, t), arc(i, R, t)].reverse(), t < 2 ? tint(P.rubble, 0.02) : brick);
      M.face([arc(i, R - 0.45, 0), arc(i + 1, R - 0.45, 0), arc(i + 1, R - 0.45, t), arc(i, R - 0.45, t)], i % 2 ? P.frescoRed : P.frescoOchre);
      M.face([arc(i, R - 0.45, t), arc(i + 1, R - 0.45, t), arc(i + 1, R, t), arc(i, R, t)], brick);
      if (!cut) { M.tri(arc(i + 1, R + 0.3, ah - 0.1), arc(i, R + 0.3, ah - 0.1), [h0 - 0.2, 6.3, hz], i % 2 ? tile : tint(tile, 0.04)); }
      if (i % 4 === 1 && !cut) { const p = arc(i, R + 0.02, 3.4), q = arc(i + 1, R + 0.02, 3.4); M.face([p, [p[0], 4.5, p[2]], [q[0], 4.5, q[2]], q], SHADE); }
      M.tri([h0, 0.14, hz], arc(i, R - 0.45, 0.14), arc(i + 1, R - 0.45, 0.14), i % 2 ? white : P.mosaicOchre);
    }
    if (!cut) M.box(h0 - 0.5, h0, ah, hh, hz - R, hz + R, brick, { under: true });
    b.collider(3.2, 6.6, { at: [-28, 0, hz] });
    if (!cut) tiles(b, M, h0 - 0.5, h1, hz0 - 0.5, hz1 + 0.5, hh, 1.9, tile, { ridge: 'x', wall: brick, step: 0.95 });
    b.mosaicFloor(6.6, 9.8, { at: [-22.9, 0.1, hz], field: 'grid', cell: 2.1, borders: ['line', 'wave'], ground: white, colors: [P.mosaicRed, P.mosaicBlue, P.mosaicOchre] });
    const couch = (x: number, z: number, w: number, d: number, c: number) => { M.box(x - w / 2, x + w / 2, 0.12, 0.55, z - d / 2, z + d / 2, P.oakDark); M.box(x - w / 2 + 0.05, x + w / 2 - 0.05, 0.55, 0.72, z - d / 2 + 0.05, z + d / 2 - 0.05, c); };
    M.loose(() => { couch(-24.8, -5.6, 2.2, 1, P.frescoRed); couch(-24.8, 1.6, 2.2, 1, P.frescoRed); couch(-25.6, -2, 1, 2.6, P.egyptianBlue); });
    M.loose(() => { M.turn([[0.28, 0.12], [0.1, 0.3], [0.1, 0.72], [0.62, 0.8], [0, 0.82]], 10, -23.4, 0, -2, marble); });
    lamp(b, -23.4, 0.84, -2, 4.4);

    // rooms either side of the hall
    for (const [z0, z1, c, on] of [[-13.5, -7.5, P.frescoOchre, true], [3.5, 9.5, P.frescoRed, false]] as const) {
      const f = z1 > 0, hs = cut && f ? low : 4;
      wall(b, M, -26.8, -26.3, z0, z1, on ? 4 : hs, brick, foot);
      if (f) wall(b, M, -26.3, -19.5, z1 - 0.5, z1, hs, brick, { ...foot, gaps: cut ? [] : [win(-23, 2.4)] }); else wall(b, M, -26.3, -19.5, z0, z0 + 0.5, 4, brick, { ...foot, gaps: [win(-23, 2.4)] });
      M.floor(-26.3, -19.5, z0, z1, 0.1, white);
      M.floor(-25.3, -20.5, z0 + 1.4, z1 - 1.4, 0.115, c);
      M.loose(() => { couch(-25.6, (z0 + z1) / 2, 0.9, 2, P.frescoRed); });
      if (!cut) tiles(b, M, -26.8, -19.5, z0, z1, 4, 1, tile, { form: 'shed', high: '+x', wall: brick, step: 1.3 });
    }

    // ---- the front: a porch, a hall, rooms for clients
    wall(b, M, -7.5, -7, 9.5, 14, cut ? low : 5, pl, foot); wall(b, M, 1, 1.5, 9.5, 14, cut ? low : 5, pl, foot);
    wall(b, M, -7, 1, 13.5, 14, cut ? low : 5, pl, { ...foot, gaps: [{ p: -3, w: 2.2, h: 3 }] });
    M.box(-7.5, 1.5, 0, 0.3, 14, 16.2, tint(marble, -0.05)); M.box(-6.8, 0.8, 0, 0.15, 16.2, 16.7, tint(marble, -0.05));
    for (const x of [-7.1, -4.5, -1.5, 1.1]) column(x, 15.8, 4.35, 0.27, 0.3);
    M.box(-7.5, 1.5, 4.65, 5, 15.5, 16.1, marble, { under: true });
    if (!cut) tiles(b, M, -7.5, 1.5, 9.5, 16.1, 5, 1.7, tile, { ridge: 'z', wall: marble, step: 1.3 }); else for (const x of [-7.25, 1.25]) M.box(x - 0.2, x + 0.2, 4.65, 5, 14, 15.5, marble, { under: true });
    for (const [x0, x1] of [[-19.5, -7.5], [1.5, 13.5]] as const) {
      wall(b, M, x0, x1, 13.5, 14, cut ? low : 3.7, pl, { ...foot, gaps: cut ? [] : [win(x0 + 3, 2.2), win(x1 - 3, 2.2)] });
      const e = x0 < -10 ? x0 : x1 - 0.5; wall(b, M, e, e + 0.5, 9.5, 13.5, cut ? low : 3.7, pl, foot);
      M.floor(x0 + 0.4, x1 - 0.4, 9.5, 13.5, 0.1, tint(P.brickRed, 0.14));
      const m = (x0 + x1) / 2; wall(b, M, m - 0.15, m + 0.15, 9.5, 13.5, cut ? low : 3.6, pl);
      if (!cut) tiles(b, M, x0, x1, 9.5, 14, 3.7, 1.05, tile, { form: 'shed', high: '-z', wall: pl, step: 1.4 });
      M.loose(() => { couch(x0 + 1.6, 12.6, 2, 0.9, P.frescoOchre); M.box(x1 - 2.4, x1 - 1.2, 0.1, 0.85, 11, 11.7, P.oak); });
    }

    // ---- the baths behind the garden: cold, warm, hot, furnace. x -19..4, z -24.4..-13.5
    const bz0 = -24.4, bz1 = -13.5, rooms = [[-19, -11.6, 4.6], [-11.6, -5.8, 5], [-5.8, 1.2, 5.6]] as const;
    for (const [i, [x0, x1, hr]] of rooms.entries()) {
      wall(b, M, x0, x1, bz0, bz0 + 0.5, hr, brick, { ...foot, gaps: [{ p: (x0 + x1) / 2, w: 1.6, h: 1.5, sill: 2.5, shut: SHADE }] });
      wall(b, M, x0, x0 + 0.5, bz0 + 0.5, bz1, cut && i ? 2.2 : hr, brick, { ...foot, gaps: i ? [{ p: -17, w: 1.1, h: 2.1 }] : [] });
      if (i === 2) wall(b, M, x1 - 0.5, x1, bz0 + 0.5, bz1, cut ? low : hr, brick, foot);
      if (!cut) tiles(b, M, x0, x1, bz0, bz1, hr, 1.3, tile, { ridge: 'z', wall: brick, ov: 0.12, step: 1.4 });
      M.floor(x0 + 0.5, x1, bz0 + 0.5, bz1, 0.1, [P.mosaicWhite, tint(P.brickRed, 0.16), tint(marble, -0.04)][i]);
    }
    const pool = (x0: number, x1: number, z0: number, z1: number) => { ring(x0, x1, z0, z1, 0.35, 0.1, 0.85, marble); M.floor(x0 + 0.35, x1 - 0.35, z0 + 0.35, z1 - 0.35, 0.66, P.water); };
    pool(-18.2, -12.4, -23.6, -20.2); pool(-4.8, 0.4, -23.6, -21.4);
    // the hot room's floor lifted on little brick pillars, with a corner left open
    M.box(-5.3, 0.7, 0.62, 0.78, -21.2, -16.4, tint(marble, -0.03), { under: true });
    for (let i = 0; i < 8; i++) for (const z of [-16.6, -15.7, -14.8]) M.box(-5 + i * 0.76, -4.72 + i * 0.76, 0.1, 0.62, z - 0.14, z + 0.14, brick);
    M.box(1.2, 3.6, 0, 1.9, -20.6, -16.4, brick); M.pane('+x', 3.6, -18.5, 0.1, 0.9, 1, 0xc65a24); b.light([4.4, 0, -18.5], 3.6, 0xff8a3a);
    M.box(4.4, 6, 0, 0.8, -21.6, -20, P.oakDark);
    b.collider(2.4, 4.2, { at: [2.4, 0, -18.5] });
    lamp(b, -8.8, 1.6, -14.2, 3.4); lamp(b, -15.4, 0.86, -20, 3.4);

    // ---- the working yard, x 15..29.6, z -18..14
    const mud = mix(P.rubble, P.mudPlaster, 0.45), yh = 3.1, [y0, y1] = [15, 29.6], yf = { foot: 0.5, footColor: P.rubble };
    M.floor(y0, y1, -17.8, 14, 0.04, earth); M.floor(18.5, 21.5, 14, 24.8, 0.04, earth); M.floor(-4, -2, 16.7, 24.8, 0.04, P.wadiGravel);
    wall(b, M, y0, y1, -18, -17.5, 4, mud, { ...yf, gaps: [win(19, 2.6, 0.6), win(25, 2.6, 0.6)] });
    wall(b, M, y1 - 0.5, y1, -17.5, 14, cut ? low : yh, mud, { ...yf });
    wall(b, M, y0, y0 + 0.5, -17.5, 14, yh, mud, { ...yf, gaps: [{ p: 4, w: 1.4, h: 2.2 }] });
    wall(b, M, y0 + 0.5, y1 - 0.5, 13.5, 14, cut ? low : yh, mud, { ...yf, gaps: [{ p: 20, w: 3, h: 2.7 }] });
    // the press hall
    wall(b, M, y0 + 0.5, y1 - 0.5, -11, -10.6, cut ? low : 3.2, mud, { ...yf, gaps: [{ p: 19, w: 2, h: 2.5 }, { p: 26, w: 2, h: 2.5 }] });
    if (!cut) tiles(b, M, y0, y1, -18, -10.6, 3.6, 1.7, tint(tile, -0.03), { wall: mud, step: 1.3 });
    b.beamPress({ at: [17.8, 0.05, -14.2], len: 5.6, weights: 3, stone: P.porosStone });
    b.crushBasin(0.95, { at: [23, 0.05, -14.2], stone: P.porosStone });
    for (const x of [26, 27.4]) { M.box(x - 0.55, x + 0.55, 0.05, 0.8, -17, -15.4, P.porosStone, { top: 0x8a8a45 }); }
    lamp(b, 20.4, 1.5, -17.2, 4);
    // the slaves' rooms
    const rw = 3.35;
    wall(b, M, 25.6, 25.95, -10.6, 9.5, cut ? low : 2.4, mud, { ...yf, gaps: Array.from({ length: 6 }, (_, i) => ({ p: -8.9 + i * rw, w: 0.85, h: 1.8 })) });
    for (let i = 0; i <= 6; i++) wall(b, M, 25.95, 29.1, -10.6 + i * rw - (i ? 0.25 : 0), -10.6 + i * rw + (i ? 0 : 0.25), cut ? low : 2.4, mud, { solid: false });
    M.loose(() => { for (let i = 0; i < 6; i++) { M.box(26.2, 28.9, 0.05, 0.16, -10 + i * rw, -9.2 + i * rw, P.reedMat); M.box(28.1, 28.9, 0.05, 0.16, -8.8 + i * rw, -7.7 + i * rw, tint(P.reedMat, -0.06)); } });
    if (!cut) tiles(b, M, 25.6, y1, -10.6, 9.5, 2.4, 0.85, tint(tile, -0.03), { form: 'shed', high: '+x', wall: mud, step: 1.4 });
    // jars sunk in the yard, a cart, a shed with straw
    for (let i = 0; i < 3; i++) for (const z of [-8.4, -6.8]) pithos(b, [17.4 + i * 1.6, 0.04, z], 0, { h: 1.6, sunk: true, lid: (i + (z < -8 ? 1 : 0)) % 2 === 0 });
    cart(M, 22.6, 4.4, 2.5, P.oak, P.barleyField);
    for (const z of [7.6, 10.4, 13.2]) M.box(18.9, 19.1, 0, 2.4, z - 0.1, z + 0.1, P.oak);
    tiles(b, M, 15.5, 19.1, 7.4, 13.4, 2.4, 0.8, tint(tile, -0.03), { form: 'shed', high: '-x', step: 1.3 });
    M.loose(() => { M.box(15.7, 18, 0.04, 1.3, 8, 12.8, P.barleyField); });
    for (const z of [-3, -2.2]) jar(M, 16.1, 0.04, z, 0.9, P.terracotta);
    lamp(b, 25.4, 1.7, -0.4, 4);

    // ---- outside: a row of cypresses to the door, vines, olives
    for (const z of [18.6, 21, 23.4]) for (const x of [-6, 0]) b.tree(5.2, { kind: 'cypress', at: [x, 0, z] });
    M.floor(-29, -9, 16, 24.8, 0.02, P.rendzinaSoil);
    for (let i = 0; i < 3; i++) vineRow(b, 18, [-19, 0.02, 17.6 + i * 2.8], 0, { spacing: 2.6, seed: 3 + i });
    for (const [i, [x, z]] of ([[9, 20], [26, 20], [11, -21.5], [21, -21.8], [-24.4, -19]] as const).entries()) oliveTree(b, 4.6 + (i % 3) * 0.3, [x, 0, z], { ancient: i % 3 === 0, seed: 11 + i });
    M.put(b);
  },
};
