import { P, mix, orderSize, tint, type BuildingDef } from '@ah/kit';
import { Flat, Q, SHADE, courtRoof, couch, cx, cz, hole, inset, jar, oilLamp, op, panels, rect, rim, slab, tiles, wall, type Op, type Rect, type Side } from './shared';

export const romanDomus: BuildingDef = {
  id: 'roman-domus',
  name: 'Town house with painted walls',
  style: 'Roman imperial',
  date: 'about AD 70',
  summary:
    'Corinth is a Roman colony, and its rich families live as rich families do from Spain to Syria: behind a plain front, in rooms round a court with columns. The rooms open wide to the court, and their walls are painted from floor to ceiling in tall panels of red and white. ' +
    'About 300 the house is rebuilt on a grander plan with a second court, a long narrow pool, marble fountains and floors laid in patterns of small coloured stones. ' +
    'Slaves cooked, carried water and waited at table here, as in every house of this size. In the open view the roofs over the left wing and the middle rooms are taken away.',
  materials: ['rubble and brick in mortar', 'fresco on lime plaster', 'stuccoed stone columns', 'mosaic', 'marble', 'clay tiles'],
  modelledOn:
    'A house in the Panayia Field at Corinth, just south-east of the forum, dug from 1995 on by the American School of Classical Studies under Charles Williams and Guy Sanders. The house of about 300 is known best: at least two columned courts, a long ornamental pool, two rooms with geometric mosaics, a room with a marble floor, two fountains, and nine small statues of gods in a plain room, published by Lea Stirling in 2008. It was not uncovered in full, and the model rearranges its parts on a smaller plot. ' +
    'Paintings of the early first and the middle of the third century come from earlier houses on the same ground. The plan of the house in the year 70 is therefore assumed. The real house burnt down some time after 360, perhaps in an earthquake that no writer records.',
  influences: ['roman-colony'],
  lookFor: [
    { label: 'Painted panels', note: 'Tall fields of red and white over a dark foot. Painted plaster of the early first century was found under the later house; the layout here is a guess.', at: [-11.1, 2.0, 3.0] },
    { label: 'Columned court', note: 'Plain columns of stuccoed stone carry the eaves. The court gives light and air to every room, since the outside walls have few windows.', at: [0, 2.4, 0.9] },
    { label: 'Middle hall', note: 'The best room stands wide open to the court on one side and to the garden on the other. After about 300 it has a floor of marble slabs and a fountain.', at: [0, 2.2, -3.0] },
    { label: 'Behind the house', note: 'A kitchen garden at first. From about 300 a second court with columns stands here, round a long narrow pool. In the real house the pool lay in a space of its own. Such a pool was called a euripus, after the strait beside Euboea.', at: [0, 0.6, -9.4] },
    { label: 'Street front', note: 'Rubble and brick under white stucco. The windows are high and barred, and the door is the only thing that shows the owner’s rank.', at: [0, 3.2, 12.9] },
  ],
  revisions: [
    { year: 300, note: 'About 300 the house is rebuilt. A second court with a long pool takes the place of the garden, a channel of water runs round the first court, two rooms have mosaic floors in geometric patterns, and fountains are faced with marble. Some of the new walls hold blocks from older buildings. Small statues of the gods stand in a plain room, probably the family shrine; here they are only plain shapes.' },
  ],
  build(b) {
    const cut = b.cutaway, late = b.since(300), pl = P.stucco, tile = P.romanTile, stone = P.rubble, marble = P.marble;
    const X = 11.7, Z = 12.7, t = 0.5, colH = 3.1, eave = 3.55, yo = 5.1, inn = 0.4, low = 0.85;
    const O = rect(-4.4, 4.4, 1.6, 8.0); // the lines of the columns of the first court
    const back = -0.4, mid = -5.6; // the middle rooms lie between these two lines
    const front = { manner: 'plain' as const };
    const outer = yo - 0.12;
    const slit = (s: Side, p: number, y = 3.2): Op => op(s, p, 0.6, 0.75, y, { color: SHADE, reveal: 0.3 });
    slab(b, rect(-X + 0.1, X - 0.1, mid, Z - 0.1), 0, 0.08, tint(P.mudPlaster, 0.03));

    // ---- outer walls: stucco over rubble and bands of brick, which show low down
    const skin = (r: Rect, h: number, s: Side, ops: Op[]) => {
      wall(b, r, 0, h, pl, { ...front, ops });
      const ends = s.endsWith('z') ? [r.x0, r.x1] : [r.z0, r.z1], face = s === '+z' ? r.z1 : s === '-z' ? r.z0 : s === '+x' ? r.x1 : r.x0;
      let a = ends[0];
      const put = (to: number) => { if (to - a > 0.1) for (const [y, hh, c] of [[0, 0.62, stone], [0.62, 0.14, P.brickRed]] as const) b.panel(to - a, hh, c, { at: s.endsWith('z') ? [(a + to) / 2, y, face] : [face, y, (a + to) / 2], facing: s, depth: 0.03 }); };
      for (const q of ops.filter((q) => q.through)) { put(q.p - q.w / 2); a = q.p + q.w / 2; }
      put(ends[1]);
    };
    skin(rect(-X, X, Z - t, Z), outer, '+z', [hole('+z', 0, 1.9, 3.0), slit('+z', -9.4), slit('+z', -6), slit('+z', 6), slit('+z', 9.4)]);
    skin(rect(-X, -X + t, mid, Z - t), outer, '-x', [slit('-x', -3.2), slit('-x', 2.8), slit('-x', 7.6)]);
    skin(rect(X - t, X, mid, Z - t), outer, '+x', [slit('+x', -3.2), slit('+x', 2.8), slit('+x', 7.6)]);
    // the door: two pilasters and a beam
    for (const s of [1, -1]) { b.box(0.42, 3.1, 0.2, pl, { at: [s * 1.25, 0, Z + 0.08], ...Q }); b.box(0.54, 0.2, 0.26, tint(pl, 0.03), { at: [s * 1.25, 3.1, Z + 0.1], ...Q }); }
    b.box(3.4, 0.32, 0.26, tint(pl, 0.02), { at: [0, 3.3, Z + 0.1], ...Q });
    b.box(2.6, 0.12, 0.28, stone, { at: [0, 0, Z + 0.13], ...Q });
    for (const s of [1, -1]) b.box(0.92, 2.85, 0.08, P.oakDark, { at: [s * 0.98, 0.06, Z - t - 0.4], rotY: s * -1.4, ...Q });
    for (const p of [-9.4, -6, 6, 9.4]) for (const d of [-0.14, 0.14]) b.box(0.04, 0.75, 0.04, P.iron, { at: [p + d, 3.2, Z - 0.05], ...Q });

    // ---- rooms round the first court
    const W0 = -7.0, E0 = 7.0, S0 = 10.0;
    const under = (d: number, run: number) => eave + ((yo - eave) * (d + inn)) / (run + inn);
    const wr = [rect(-X + t, W0 - 0.35, 0.0, 4.4), rect(-X + t, W0 - 0.35, 4.75, 9.0)], doors = [2.2, 6.9];
    wall(b, rect(W0 - 0.35, W0, back, S0 + 0.35), 0, cut ? low : under(2.5, 7.3), pl, { ops: doors.map((p) => hole('+x', p, 1.9, 2.7)) });
    for (const z of [4.4, 9.0]) wall(b, rect(-X + t, W0 - 0.35, z, z + 0.35), 0, cut ? 2.2 : under(2.6, 7.3), pl);
    wall(b, rect(E0, E0 + 0.35, back, S0 + 0.35), 0, under(2.5, 7.3), pl, { ops: [2.2, 6.9].map((p) => hole('-x', p, 1.2, 2.4)) });
    wall(b, rect(E0 + 0.35, X - t, 4.4, 4.75), 0, under(2.6, 7.3), pl);
    for (const s of [1, -1]) wall(b, s > 0 ? rect(1.5, E0, S0, S0 + 0.35) : rect(W0, -1.5, S0, S0 + 0.35), 0, under(1.9, 4.7), pl, { ops: [hole('-z', s * 4.2, 1.0, 2.2)] });
    for (const s of [1, -1]) wall(b, rect(s * 1.65 - 0.17, s * 1.65 + 0.17, S0 + 0.35, Z - t), 0, 3.6, pl);

    // ---- ten columns, beams, eaves
    const D = orderSize(colH, { order: 'ionic' }), xs = [-4.4, -1.47, 1.47, 4.4], zs = [1.6, 4.8, 8.0];
    const col = (x: number, z: number, h = colH) => b.column(D.r, h, pl, { at: [x, 0.1, z], segs: 10, order: 'doric' });
    for (const x of xs) for (const z of zs) if (Math.abs(x) > 4 || z !== 4.8) col(x, z);
    const beam = (R: Rect, y: number, h: number) => { for (const z of [R.z0, R.z1]) slab(b, rect(R.x0 - 0.2, R.x1 + 0.2, z - 0.2, z + 0.2), y, h, tint(pl, -0.02)); for (const x of [R.x0, R.x1]) slab(b, rect(x - 0.2, x + 0.2, R.z0 + 0.2, R.z1 - 0.2), y, h, tint(pl, -0.02)); };
    beam(O, 0.1 + colH, eave - colH - 0.08);
    for (const z of [O.z0, O.z1]) slab(b, rect(O.x0 - 0.3, O.x1 + 0.3, z - 0.3, z + 0.3), 0, 0.13, tint(stone, 0.06));
    for (const x of [O.x0, O.x1]) slab(b, rect(x - 0.3, x + 0.3, O.z0 + 0.3, O.z1 - 0.3), 0, 0.13, tint(stone, 0.06));
    slab(b, rect(O.x0 + 0.3, O.x1 - 0.3, O.z0 + 0.3, O.z1 - 0.3), 0, 0.06, P.winterGrass);
    courtRoof(b, rect(-X - 0.03, X + 0.03, back - 0.1, Z + 0.03), rect(O.x0 + inn, O.x1 - inn, O.z0 + inn, O.z1 - inn), yo, eave, tile, { only: cut ? ['+x', '+z'] : ['-z', '+x', '+z', '-x'], pitch: 1.0 });

    // ---- the middle rooms: a hall between two chambers, higher than the rest
    const hM = 5.5, hall = 3.2;
    for (const [z, sg] of [[back - 0.35, '+z'], [mid, '-z']] as const) {
      const lowHere = cut && z > mid;
      wall(b, rect(-X + t, -hall, z, z + 0.35), 0, lowHere ? low : hM, pl, { ops: [hole(sg, -7.2, 1.2, 2.5)] });
      wall(b, rect(hall, X - t, z, z + 0.35), 0, lowHere ? low : hM, pl, { ops: [hole(sg, 7.2, 1.2, 2.5)] });
      if (!lowHere) slab(b, rect(-hall, hall, z, z + 0.35), 3.5, hM - 3.5, pl);
      for (const x of [-1.15, 1.15]) b.column(0.24, lowHere ? 3.5 : 3.44, pl, { at: [x, 0.07, z + 0.17], segs: 10, order: 'doric' });
    }
    if (cut) slab(b, rect(-1.45, 1.45, back - 0.35, back), 3.55, 0.3, tint(pl, -0.02));
    for (const s of [1, -1]) {
      wall(b, rect(s * (hall + 0.17) - 0.17, s * (hall + 0.17) + 0.17, mid + 0.35, back - 0.35), 0, cut && s > 0 ? low : hM, pl);
      wall(b, rect(s > 0 ? X - t : -X, s > 0 ? X : -X + t, mid, back), outer, hM - outer, pl, { solid: false });
    }
    if (!cut) tiles(b, rect(-X, X, mid, back), hM, 1.0, tile, { overhang: 0.28, wall: pl });

    // ---- painted walls and floors in the open view
    if (cut) {
      const red = P.frescoRed, white = tint(P.stucco, 0.04), dark = tint(P.frescoRed, -0.14);
      wr.forEach((r, i) => { panels(b, '+x', r.z0, r.z1, r.x0, 0.08, 4.0, 5, { a: i ? white : red, b: i ? red : white, ground: i ? tint(P.frescoOchre, 0.16) : dark, dado: i ? dark : P.black }); });
      panels(b, '+z', -X + t, -hall - 0.35, mid + 0.35, 0.08, 4.4, 5, { a: P.frescoOchre, b: P.frescoRed, ground: dark, dado: P.black });
      panels(b, '+x', mid + 0.35, back - 0.35, -hall + 0.34, 0.08, 4.4, 4, { a: red, b: white, ground: dark });
      panels(b, '+z', hall + 0.35, X - t, mid + 0.35, 0.08, 4.4, 5, { a: white, b: red, ground: tint(P.frescoOchre, 0.16) });
      couch(b, [-8.9, 0.1, 0.55], 0, P.frescoRed); couch(b, [-10.7, 0.1, 2.2], Math.PI / 2, P.frescoRed);
      b.loose(() => { b.box(0.8, 0.45, 0.6, P.oak, { at: [-9.2, 0.1, 2.4], ...Q }); });
      b.loose(() => { couch(b, [9.9, 0.1, -4.6], 0, P.egyptianBlue); b.box(0.9, 0.75, 0.5, P.oak, { at: [5.0, 0.1, -4.8], ...Q }); });
      oilLamp(b, [-9.2, 0.55, 2.4], 2.6); oilLamp(b, [5.0, 0.85, -4.8], 2.6);
      if (!late) {
        // plain floors with a frame of darker chips
        const f = new Flat();
        for (const r of wr) f.rect(tint(P.brickRed, 0.16), 0, r.x0, r.x1, r.z0, r.z1).frame(P.mosaicWhite, 1, r.x0 + 0.3, r.x1 - 0.3, r.z0 + 0.3, r.z1 - 0.3, 0.08);
        f.rect(P.mosaicWhite, 0, -hall, hall, mid + 0.35, back - 0.35).frame(P.mosaicBlack, 1, -hall + 0.3, hall - 0.3, mid + 0.65, back - 0.65, 0.1);
        f.put(b, [0, 0.085, 0]);
      }
    }
    oilLamp(b, [0, 2.6, Z + 0.32], 2.4);
    oilLamp(b, [-1.47, 1.8, 8.3], 2.2);

    // ---- the back of the plot
    const Zb = -Z;
    const G = rect(-7.6, 7.6, -11.0, -7.4); // columns of the second court
    if (!late) {
      wall(b, rect(-X, X, Zb, Zb + 0.45), 0, 2.4, stone, { manner: 'rubble', stones: 60, only: ['-z'], ops: [hole('-z', 8.6, 1.2, 2.0)] });
      for (const s of [1, -1]) wall(b, rect(s > 0 ? X - 0.45 : -X, s > 0 ? X : -X + 0.45, Zb + 0.45, mid), 0, 2.4, stone, { manner: 'rubble', stones: 24, only: [s > 0 ? '+x' : '-x'] });
      b.box(1.1, 1.9, 0.08, P.oakDark, { at: [8.6, 0, Zb + 0.3], ...Q });
      const f = new Flat();
      f.rect(P.rendzinaSoil, 0, -X + 0.45, X - 0.45, Zb + 0.45, mid);
      for (let i = 0; i < 5; i++) f.rect(i % 2 ? P.winterGrass : tint(P.winterGrass, -0.05), 1, -10.4 + i * 2.5, -8.6 + i * 2.5, -11.4, -7.4);
      f.put(b, [0, 0.03, 0]);
      b.lasting(() => { for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) b.blob(0.3, i % 2 ? P.vineLeaf : P.citrusLeaf, { at: [-9.5 + i * 2.5, 0.05, -10.8 + j * 1.4], stretch: [1.5, 0.7, 1], detail: 0, ...Q }); });
      b.tree(4.2, { kind: 'olive', at: [5.2, 0, -10.2] });
      b.cyl(0.5, 0.7, stone, { at: [4.6, 0, -7.0], segs: 10 }); b.cyl(0.36, 0.02, SHADE, { at: [4.6, 0.7, -7.0], segs: 10 });
    } else {
      // ---- about 300
      const h2 = 4.6, W = P.mosaicWhite;
      skin(rect(-X, X, Zb, Zb + t), h2 - 0.4, '-z', [slit('-z', -6, 3.0), slit('-z', 0, 3.0), slit('-z', 6, 3.0)]);
      skin(rect(-X, -X + t, Zb + t, mid), h2 - 0.12, '-x', [slit('-x', -9, 3.0)]);
      skin(rect(X - t, X, Zb + t, mid), h2 - 0.12, '+x', [slit('+x', -9, 3.0)]);
      // blocks and a column drum from older buildings, set in the new walls
      for (const [x, y, w, h] of [[-9.6, 0.02, 1.5, 0.7], [-8.0, 0.02, 1.2, 0.62], [3.2, 0.02, 1.7, 0.75], [8.4, 0.05, 1.3, 0.66]] as const) b.box(w, h, 0.12, tint(P.porosStone, 0.03), { at: [x, y, Zb - 0.02], ...Q });
      b.panel(0.8, 0.8, tint(marble, -0.03), { at: [-3.4, 0.05, Zb], facing: '-z', depth: 0.07, shape: 'circle' });
      slab(b, rect(-X + t, X - t, Zb + t, mid), 0, 0.08, tint(P.mudPlaster, 0.04));
      const e2 = 3.2, c2 = 2.75;
      for (const x of [-7.6, -4.56, -1.52, 1.52, 4.56, 7.6]) for (const z of [G.z0, G.z1]) b.column(0.17, c2, tint(marble, -0.02), { at: [x, 0.1, z], segs: 8, order: 'doric' });
      beam(G, 0.1 + c2, e2 - c2 - 0.12);
      courtRoof(b, rect(-X - 0.03, X + 0.03, Zb - 0.03, mid + 0.05), rect(G.x0 + 0.3, G.x1 - 0.3, G.z0 + 0.3, G.z1 - 0.3), h2, e2, tile, { pitch: 1.3 });
      // the long pool: a marble kerb round shallow water
      const pool = rect(-4.1, 4.1, -9.95, -8.45);
      slab(b, inset(pool, 0.2), 0, 0.3, P.water);
      rim(b, pool, 0, 0.46, 0.24, marble);
      for (const x of [-2.6, 0, 2.6]) b.cyl(0.05, 0.42, marble, { at: [x, 0.28, -9.2], segs: 6 });
      b.collider(8.2, 1.5, { at: [0, 0, -9.2] });
      // the channel round the first court
      const ch = rect(O.x0 + 0.55, O.x1 - 0.55, O.z0 + 0.55, O.z1 - 0.55);
      rim(b, ch, 0.02, 0.1, 0.5, tint(marble, -0.04)); rim(b, rect(ch.x0 + 0.12, ch.x1 - 0.12, ch.z0 + 0.12, ch.z1 - 0.12), 0.03, 0.1, 0.26, P.water);
      const fountain = (x: number, z: number) => {
        b.box(1.7, 0.55, 1.7, marble, { at: [x, 0.06, z], ...Q }); b.box(1.36, 0.02, 1.36, P.water, { at: [x, 0.61, z], ...Q });
        b.cyl(0.13, 0.62, marble, { at: [x, 0.6, z], segs: 8 }); b.lathe([[0.1, 0], [0.5, 0.2], [0.54, 0.26], [0.42, 0.22]], marble, { at: [x, 1.2, z], segs: 10 });
        b.collider(1.7, 1.7, { at: [x, 0, z] });
      };
      fountain(0, 4.8);
      if (cut) {
        // two rooms with mosaic floors, a hall of marble slabs, the shrine
        b.mosaicFloor(wr[0].x1 - wr[0].x0 - 0.1, 4.3, { at: [cx(wr[0]), 0.07, cz(wr[0])], field: 'grid', borders: ['line', 'wave'], ground: W, colors: [P.mosaicBlack, P.mosaicRed, P.mosaicOchre] });
        b.mosaicFloor(wr[1].x1 - wr[1].x0 - 0.1, 4.15, { at: [cx(wr[1]), 0.07, cz(wr[1])], field: 'medallions', borders: ['line', 'twist'], ground: W, colors: [P.mosaicRed, P.mosaicBlue, P.mosaicOchre] });
        const f = new Flat(), tones = [marble, tint(marble, -0.07), mix(marble, P.porphyry, 0.35)];
        for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { const w = (hall * 2) / 6, d = (back - mid - 0.7) / 4; f.rect(tones[(i + j * 2) % 3], 0, -hall + w * i + 0.02, -hall + w * (i + 1) - 0.02, mid + 0.35 + d * j + 0.02, mid + 0.35 + d * (j + 1) - 0.02); }
        f.put(b, [0, 0.09, 0]);
        // the shrine: nine plain shapes on a shelf in a room banded red and white
        b.box(3.2, 0.9, 0.45, pl, { at: [-7.2, 0.08, mid + 0.6], ...Q });
        b.loose(() => { for (let i = 0; i < 9; i++) { const h = [0.42, 0.55, 0.38, 0.6, 0.72, 0.5, 0.4, 0.56, 0.44][i], x = -8.6 + i * 0.35; b.box(0.2, 0.08, 0.2, marble, { at: [x, 0.98, mid + 0.6], ...Q }); b.cyl(h * 0.17, h * 0.78, marble, { at: [x, 1.06, mid + 0.6], segs: 6, rTop: h * 0.11 }); b.blob(h * 0.12, marble, { at: [x, 1.06 + h * 0.76, mid + 0.6], detail: 0, ...Q }); } });
      }
      fountain(0, -2.9);
      jar(b, [10.6, 0.08, -11.6], 0.9); jar(b, [10.0, 0.08, -11.7], 0.8);
    }
  },
};
