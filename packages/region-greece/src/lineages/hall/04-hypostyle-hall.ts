import { P, mix, orderSize, tint, type BuildingDef } from '@ah/kit';
import { Flat, Sheet, hole, paving, rect, slab, slope, wall, type V3 } from './shared';

/*
 * The hypostyle hall on the agora of Argos, 32.75 m a side: its open front is a row of fifteen Doric columns between the
 * ends of the side walls, and sixteen Ionic columns stand inside about 6.4 m apart. At Argos the front looks east.
 */
export const hypostyleHall: BuildingDef = {
  id: 'hypostyle-hall',
  name: 'Hall of the council',
  style: 'Classical Greek public hall',
  date: 'about 460 BC',
  summary:
    'A square hall for several hundred men to sit under one roof and argue. Only citizens did so: women, foreigners and slaves had no seat. ' +
    'At Argos such a hall was built at the time when the city had become a democracy, and it is thought to be the house of its council. Corinth was ruled by a few rich families and left no hall of this kind that is known, so its place in our town is borrowed. ' +
    'Remains: the foundations, the lowest course of the walls and the bases of the inner columns. The roof, a low pyramid with a raised light, is assumed. So are the height, the paint and the form of the wooden seats.',
  materials: ['poros limestone foundations', 'grey limestone walls', 'timber beams and benches', 'Corinthian roof tiles', 'painted stucco'],
  modelledOn:
    'The hypostyle hall on the agora of Argos, found by Wilhelm Vollgraff in the first years of the twentieth century and published by Jean-François Bommelaer and Jacques des Courtils for the French School at Athens in 1994',
  influences: ['athens-fifth'],
  lookFor: [
    { label: 'Fifteen Doric columns', note: 'The whole front is one row between the ends of the side walls. An odd number puts a column, not a gap, in the middle.', at: [0, 3.2, 14.1] },
    { label: 'Hall full of columns', note: 'Sixteen Ionic columns in four rows of four, about 6.4 metres apart. This is as near as Greek builders of the time came to a wide room.', at: [3.2, 4.6, 0.8] },
    { label: 'Benches on three sides', note: 'Everyone faces the middle and everyone can be seen. Wooden seats round three walls have been proposed; their tiers here are guessed.', at: [-13.6, 1.7, -6] },
    { label: 'Raised light', note: 'With solid walls on three sides the middle of the hall needs light from above. This lantern is one answer. No piece of it has been found.', at: [0, 10.9, 1.7] },
    { label: 'Grilles between columns', note: 'The gaps of the front could be shut. Wood is assumed.', at: [-8.9, 1.5, 13.4] },
  ],
  build(b) {
    const cut = b.cutaway, W = 16.38, cz = -2.4, Z0 = cz - W, Z1 = cz + W, PL = 0.55, T = 1.06, h = 4.95;
    const poros = P.porosStone, grey = mix(P.citadelStone, P.marble, 0.42), wood = P.pine, white = P.stucco, tile = P.corinthTile;
    const d = orderSize(h, { order: 'doric' }), E = d.entablature, WT = PL + h + E, rise = 3.35;
    const roofY = (r: number) => WT + 0.1 + rise * (1 - r / W);

    // ---- ground, base and steps
    slab(b, rect(-17.4, 17.4, Z0 - 0.7, 19.6), 0, 0.04, mix(P.earth, P.gravel, 0.6)); paving(b, rect(-17.4, 17.4, Z1 + 1.1, 19.6), 0.03, tint(poros, -0.06), 1.9);
    slab(b, rect(-W - 0.25, W + 0.25, Z0 - 0.25, Z1 + 1.0), 0, 0.2, tint(poros, -0.05)); slab(b, rect(-W - 0.12, W + 0.12, Z0 - 0.12, Z1 + 0.65), 0.2, 0.18, poros); slab(b, rect(-W, W, Z0, Z1 + 0.3), 0.38, PL - 0.38, tint(poros, 0.03));
    b.deck(W * 2, W * 2 + 0.6, PL, { at: [0, 0, cz + 0.15] });

    // ---- walls: a small door in the left side, which is south at Argos
    const mas = { manner: 'block' as const, course: 0.62, stone: 1.5 }, lo = cut ? 1.1 : WT - PL;
    wall(b, rect(-W, -W + T, Z0, Z1), PL, WT - PL, grey, { ...mas, stones: 60, only: ['-x'], ops: [hole('-x', 3.8, 1.3, 2.5)] });
    wall(b, rect(-W + T, W - T, Z0, Z0 + T), PL, WT - PL, grey, { ...mas, stones: 60, only: ['-z'] });
    wall(b, rect(W - T, W, Z0, Z1 - 1.3), PL, lo, grey, { ...mas, stones: cut ? 30 : 60, only: ['+x'] });
    if (cut) slab(b, rect(W - T, W, Z0, Z0 + T), PL + lo, WT - PL - lo, grey);
    slab(b, rect(W - T, W, Z1 - 1.3, Z1), PL, h, grey); b.collider(T, 1.3, { at: [W - T / 2, 0, Z1 - 0.65] });
    // a moulding along the wall tops, at the height of the front's cornice
    const cor = new Sheet(); cor.box(-W - 0.02, WT - 0.24, cz, 0.44, 0.24, W * 2 + 0.3, true).box(0, WT - 0.24, Z0 - 0.02, W * 2, 0.24, 0.44, true); if (!cut) cor.box(W + 0.02, WT - 0.24, cz, 0.44, 0.24, W * 2 + 0.3, true); cor.put(b, white);
    slab(b, rect(-W, -W + T, Z1 - 0.02, Z1 + 0.04), PL + h - 0.32, 0.32, white); slab(b, rect(W - T, W, Z1 - 0.02, Z1 + 0.04), PL + h - 0.32, 0.32, white);

    // ---- the front
    const xe = W - T / 2, sp = (xe * 2) / 16, zc = Z1 - 0.62, cols = Array.from({ length: 15 }, (_, i) => -xe + sp * (i + 1));
    cols.forEach((x, i) => { b.orderColumn(d.r, h, i % 3 ? white : tint(white, -0.03), { order: 'doric', detail: i === 13 ? 'high' : 'normal', at: [x, PL, zc] }); b.collider(d.r * 2, d.r * 2, { at: [x, 0, zc] }); });
    b.entablature([-xe, ...cols, xe], E, white, { at: [0, PL + h, zc], t: d.top * 2, between: 1 });
    slab(b, rect(-W + 0.1, W - 0.1, zc - 0.72, zc - 0.3), PL + h, E - 0.05, grey);
    const gr = new Sheet();
    for (let i = 0; i < 16; i++) {
      const x = -xe + sp * (i + 0.5), w = sp - d.r * 1.9; if (i === 7 || i === 8) { gr.box(x + (i === 7 ? -1 : 1) * w * 0.5, PL, zc - 0.55, 0.07, 2.1, w * 0.9); continue; }
      gr.box(x, PL + 0.1, zc - 0.1, w, 0.09, 0.07).box(x, PL + 1.05, zc - 0.1, w, 0.08, 0.07).box(x, PL + 2.05, zc - 0.1, w, 0.09, 0.07); for (const e of [-0.33, 0, 0.33]) gr.box(x + e * w, PL + 0.1, zc - 0.1, 0.05, 2.0, 0.05);
    }
    gr.put(b, P.oak);

    // ---- sixteen inner columns, beams, short posts up to the rafters
    const ih = 6.2, os = orderSize(ih, { order: 'ionic' }), P4 = [-9.6, -3.2, 3.2, 9.6], fr = new Sheet();
    for (const x of P4) for (const z of P4) { b.box(1.15, 0.12, 1.15, poros, { at: [x, PL, cz + z], jitter: false }); b.orderColumn(os.r, ih - 0.12, white, { order: 'ionic', detail: 'low', at: [x, PL + 0.12, cz + z] }); b.collider(0.9, 0.9, { at: [x, 0, cz + z] }); }
    for (const x of P4) fr.box(x, PL + ih, cz, 0.4, 0.45, W * 2 - T * 2 + 0.2, true); // the beams run back from the front
    for (const x of P4) for (const z of P4) { const top = roofY(Math.max(Math.abs(x), Math.abs(z))) - 0.42; if (top > PL + ih + 0.5) fr.box(x, PL + ih + 0.45, cz + z, 0.3, top - PL - ih - 0.45, 0.3); }
    for (const r of [9.6, 3.2]) { const y = roofY(r) - 0.42; for (const s of [-1, 1]) { fr.box(s * r, y, cz, 0.3, 0.32, r * 2 + 0.3, true); fr.box(0, y, cz + s * r, r * 2 - 0.3, 0.32, 0.3, true); } }
    fr.put(b, wood);
    // rafters: on the two open sides they are what is left of the roof
    const raf = (p: V3, q: V3, w = 0.2) => b.beam(p, q, w, 0.2, wood, { jitter: false }), q0 = 3.9;
    for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]] as const) raf([sx * (W - 0.4), WT - 0.02, cz + sz * (W - 0.4)], [sx * q0, roofY(q0) - 0.14, cz + sz * q0], 0.26);
    if (cut) for (let i = -5; i <= 5; i++) { const p = i * 2.6, r = Math.max(q0, Math.abs(p)); if (r < 10) raf([10.3, roofY(10.3) - 0.14, cz + p], [r, roofY(r) - 0.14, cz + p]); raf([p, WT - 0.02, cz + W - 0.4], [p, roofY(r) - 0.14, cz + r]); }

    // ---- roof: four slopes of a low pyramid; the lantern over the four middle columns
    const ov = 0.55, De = W + ov, y0 = roofY(De), y1 = roofY(q0), sl = { D: De, D1: q0, y0, y1, a: [-De, De] as [number, number], i: [-q0, q0] as [number, number], step: 1.05, color: tile };
    for (const s of cut ? (['-x', '-z'] as const) : (['-x', '-z', '+x', '+z'] as const)) slope(b, s, [0, cz], sl);
    const hip = (sx: number, sz: number) => b.beam([sx * De, y0 + 0.24, cz + sz * De], [sx * q0, y1 + 0.24, cz + sz * q0], 0.34, 0.16, tint(tile, 0.05), { jitter: false });
    hip(-1, -1); hip(-1, 1); hip(1, -1); if (!cut) hip(1, 1);
    const L = new Sheet(), q1 = q0 - 0.2, ly = y1 - 0.1, lh = 1.75;
    for (const s of [-1, 1]) { L.box(s * q1, ly, cz, 0.24, 0.5, q1 * 2 + 0.24, true).box(0, ly, cz + s * q1, q1 * 2 - 0.24, 0.5, 0.24, true).box(s * q1, ly + lh - 0.24, cz, 0.24, 0.24, q1 * 2 + 0.24, true).box(0, ly + lh - 0.24, cz + s * q1, q1 * 2 - 0.24, 0.24, 0.24, true); for (const e of [-1, -0.33, 0.33, 1]) { L.box(s * q1, ly + 0.5, cz + e * (q1 - 0.02), 0.22, lh - 0.74, 0.22); if (Math.abs(e) < 1) L.box(e * q1, ly + 0.5, cz + s * q1, 0.22, lh - 0.74, 0.22); } }
    L.put(b, wood);
    b.tileRoof(q1 * 2 + 0.2, q1 * 2 + 0.2, 1.0, tile, { form: 'hip', detail: 'low', at: [0, ly + lh, cz], overhang: 0.45 });

    // ---- the benches, in three tiers round three sides; the speaker's place
    const xi = W - T, zb = Z0 + T, B = new Sheet();
    for (let k = 0; k < 3; k++) {
      const hh = 0.42 * (3 - k), o0 = 0.05 + k * 0.85, w = 0.85, zf = 10.4;
      for (const s of [-1, 1]) if (s < 0) { B.box(-xi + o0 + w / 2, PL, (zb + o0 + 2.6) / 2, w, hh, 2.6 - zb - o0); B.box(-xi + o0 + w / 2, PL, (5.0 + zf) / 2, w, hh, zf - 5.0); } else B.box(xi - o0 - w / 2, PL, (zb + o0 + zf) / 2, w, hh, zf - zb - o0);
      B.box(0, PL, zb + o0 + w / 2, (xi - o0) * 2 - w * 2, hh, w);
    }
    B.put(b, wood);
    slab(b, rect(-1.5, 1.5, cz - 1.0, cz + 1.0), PL, 0.36, poros); b.box(0.7, 0.75, 0.7, white, { at: [0, PL + 0.36, cz - 0.4], jitter: false });
    const f = new Flat(); for (const p of P4) f.rect(tint(poros, -0.07), 0, p - 0.04, p + 0.04, cz - 12.4, Z1 - 1.2).rect(tint(poros, -0.07), 0, -12.6, 12.6, cz + p - 0.04, cz + p + 0.04); f.put(b, [0, PL + 0.012, 0]);
    b.light([0, 0, cz], 6, 0xffb868);
  },
};
