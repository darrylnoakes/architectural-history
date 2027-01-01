import { P, citrusTree, datePalm, mix, orderSize, tint, type BuildingDef } from '@ah/kit';
import { Flat, Q, SHADE, block, carpet, facade, hipRoof, hole, iron, oilLamp, paving, rect, shutters, slab, wall, type Side, type Win } from './shared';

export const neoclassicalMansion: BuildingDef = {
  id: 'neoclassical-mansion',
  name: 'A fighter’s town mansion',
  style: 'Greek neoclassical',
  date: 'about 1840',
  summary:
    'The war is over, and Greece is a kingdom with new streets drawn on paper. Men who led troops, sat in assemblies or owned ships build houses in town that look like the new state: even rows of tall windows, a porch with two marble columns, a low gable in the middle, small upright ornaments along the roof. ' +
    'The parts come from ancient temples by way of architects trained in Germany, France and Italy. The plan is plain: a hall and stair in the middle, with a room at each corner on both floors, and painted ceilings in the best of them. ' +
    'In the open view the right-hand side wall and the roof over it are taken away.',
  materials: ['plastered rubble', 'marble', 'pine floors and shutters', 'clay tiles', 'wrought and cast iron'],
  modelledOn:
    'Town houses of the first years of the state at Nafplio and Argos. Two at Argos are well documented: the house of Dimitrios Kallergis, built about 1830, used for a time as a seat of government and now part of the museum, and that of Spyridon Trikoupis, on land he asked for in 1830. Kallergis led troops in the war; Trikoupis wrote its history. ' +
    'The model is not a portrait of either. Its porch, gable and row of ornaments follow the neoclassical manner that spread from Athens in the next decades, and the rooms are typical.',
  influences: ['munich-athens'],
  lookFor: [
    { label: 'Porch with two columns', note: 'Ionic columns with scrolled heads carry a balcony. Marble is kept for the parts that visitors touch and see: columns, steps and sills.', at: [1.55, 3.6, 9.4] },
    { label: 'Pediment', note: 'A low triangle taken from the end of a temple roof. Here it is only a front, set on the wall above the middle windows.', at: [0, 10.2, 7.6] },
    { label: 'Antefixes', note: 'Upright clay ornaments at the edge of the tiles. On ancient roofs they closed the ends of the cover tiles; on these they are mostly for show.', at: [-6.0, 8.95, 8.15] },
    { label: 'Painted ceiling', note: 'Boards or plaster painted with borders and a round centre. It is seen from the open side, under the floor of the upper rooms.', at: [6.4, 4.5, 4.2] },
    { label: 'Iron railings', note: 'Bars forged or cast to a pattern take the place of the high blank garden wall. The house is now meant to be looked at.', at: [5.5, 1.2, 12.3] },
  ],
  build(b) {
    const cut = b.cutaway, col = P.intonacoCream, white = tint(P.marble, 0.01), sh = P.shutterGreen, tile = P.romanTile;
    const X = 8, zb = -6, zf = 7.6, t = 0.6, P0 = 0.7, F1 = 4.1, F2 = 3.8, y1 = P0, y2 = P0 + F1, y3 = y2 + F2, xc = 2.7;
    // ---- a plinth, two floors, a cornice
    slab(b, rect(-X - 0.1, X + 0.1, zb - 0.1, zf + 0.1), 0, P0 - 0.02, tint(P.porosStone, 0.05));
    const xs = [-6, -3, 0, 3, 6];
    const low: Win[] = xs.map((p) => (p === 0 ? { p, w: 1.5, h: 2.9, sill: 0, door: true } : { p, w: 1.15, h: 2.0, sill: 0.85 }));
    const high: Win[] = xs.map((p) => (p === 0 ? { p, w: 1.3, h: 2.6, sill: 0.02, door: true } : { p, w: 1.1, h: 1.95, sill: 0.75 }));
    const o = { trim: white, bars: [2, 3] as [number, number], frame: P.white };
    facade(b, rect(-X, X, zf - t, zf), '+z', y1, F1, col, low.filter((q) => q.p), o);
    facade(b, rect(-X, X, zf - t, zf), '+z', y2, F2, col, high, { ...o, shutter: undefined });
    for (const q of high) if (q.p) shutters(b, '+z', q.p, zf, y2 + q.sill, q.w, q.h, sh);
    // the great door: two leaves with a light over them
    b.box(1.5, 2.3, 0.1, P.oakDark, { at: [0, y1, zf], ...Q });
    b.window(1.5, 0.55, { at: [0, y1 + 2.3, zf], bars: [3, 1], frame: P.white });
    for (const e of [1, -1]) b.box(0.18, 2.95, 0.1, white, { at: [e * 0.84, y1, zf + 0.03], ...Q });
    b.box(2.1, 0.2, 0.16, white, { at: [0, y1 + 2.9, zf + 0.05], ...Q });
    for (const e of [1, -1]) for (const v of [0.15, 1.2]) b.panel(0.5, 0.9, tint(P.oakDark, 0.06), { at: [e * 0.36, y1 + v, zf + 0.05], depth: 0.03 });
    const backLow: Win[] = [-6, -3, 3, 6].map((p) => ({ p, w: 1.05, h: 1.8, sill: 0.95 })), backHigh: Win[] = [-6, -3, 0, 3, 6].map((p) => ({ p, w: 1.05, h: 1.8, sill: 0.85 }));
    facade(b, rect(-X, X, zb, zb + t), '-z', y1, F1, col, backLow, o);
    facade(b, rect(-X, X, zb, zb + t), '-z', y2, F2, col, backHigh, o);
    b.panel(1.2, 2.3, P.oakDark, { at: [0, y1, zb], facing: '-z', depth: 0.08 });
    b.stairs(1.8, P0, 0.9, 4, P.porosStone, { at: [0, 0, zb - 0.55], rotY: Math.PI });
    for (const s of [1, -1]) {
      if (cut && s > 0) continue;
      const r = rect(s > 0 ? X - t : -X, s > 0 ? X : -X + t, zb + t, zf - t), sd: Side = s > 0 ? '+x' : '-x';
      const zs = [-3.2, 0.8, 4.8];
      facade(b, r, sd, y1, F1, col, zs.map((p) => ({ p, w: 1.05, h: 1.9, sill: 0.9 })), o);
      facade(b, r, sd, y2, F2, col, zs.map((p) => ({ p, w: 1.05, h: 1.85, sill: 0.8 })), o);
      for (const p of zs) shutters(b, sd, p, s * X, y2 + 0.8, 1.05, 1.85, sh);
    }
    block(b, rect(-X, -0.75, zf - t, zf)); block(b, rect(0.75, X, zf - t, zf)); block(b, rect(-X, X, zb, zb + t));
    for (const s of [1, -1]) block(b, rect(s > 0 ? X - t : -X, s > 0 ? X : -X + t, zb, zf));
    // corner pilasters, the string course between the floors, the cornice under the eaves
    const pil = (x: number, z: number) => { b.box(0.8, F1 + F2 - 0.36, 0.8, tint(white, -0.015), { at: [x, y1, z], ...Q }); b.box(0.96, 0.22, 0.96, white, { at: [x, y3 - 0.36, z], ...Q }); };
    for (const s of [1, -1]) for (const z of [zf - 0.34, zb + 0.34]) pil(s * (X - 0.34), z);
    const band = (y: number, h: number, d: number) => { for (const [z, sg] of [[zf, 1], [zb, -1]] as const) slab(b, sg > 0 ? rect(-X - d, X + d, z - 0.02, z + d) : rect(-X - d, X + d, z - d, z + 0.02), y, h, white); for (const s of cut ? [-1] : [1, -1]) slab(b, s > 0 ? rect(X - 0.02, X + d, zb, zf) : rect(-X - d, -X + 0.02, zb, zf), y, h, white); };
    band(y2 - 0.16, 0.2, 0.1); band(y3 - 0.18, 0.18, 0.16);

    // ---- the porch: two ionic columns, a balcony on them
    const px = 1.55, pz = zf + 1.75, ph = 3.3, D = orderSize(ph, { order: 'ionic' });
    slab(b, rect(-2.4, 2.4, zf, zf + 2.3), 0, P0 - 0.02, P.marble);
    b.stairs(3.4, P0 - 0.02, 1.2, 4, P.marble, { at: [0, 0, zf + 2.9] });
    for (const s of [1, -1]) {
      b.orderColumn(D.r, ph, white, { at: [s * px, P0, pz], order: 'ionic', plinth: true, detail: 'normal' });
      b.box(0.42, ph, 0.16, white, { at: [s * px, P0, zf + 0.06], ...Q });
    }
    b.entablature([-px, px], 0.62, white, { order: 'ionic', at: [0, P0 + ph, pz - D.top], t: D.top * 2, paint: false, detail: 'low' });
    for (const s of [1, -1]) slab(b, rect(s * px - 0.17, s * px + 0.17, zf, pz - D.top), P0 + ph, 0.6, white);
    slab(b, rect(-2.15, 2.15, zf, pz + 0.55), y2 - 0.2, 0.2, white);
    for (const [a, e] of [[[-2.05, pz + 0.45], [2.05, pz + 0.45]], [[-2.05, zf], [-2.05, pz + 0.45]], [[2.05, zf], [2.05, pz + 0.45]]] as [number, number][][]) iron(b, a, e, y2, 0.95, { step: 0.17 });

    // ---- roof with a low gable over the middle of the front
    hipRoof(b, rect(-X, X, zb, zf), y3, 2.1, tile, { overhang: 0.5, cutAt: cut ? xc : undefined, soffit: white, pitch: 0.8, antefix: tint(P.terracotta, 0.12) });
    const gw = 5.0;
    slab(b, rect(-gw / 2, gw / 2, zf - 0.5, zf + 0.16), y3 + 0.0, 0.62, col);
    slab(b, rect(-gw / 2 - 0.12, gw / 2 + 0.12, zf - 0.5, zf + 0.58), y3 + 0.5, 0.16, white);
    b.pediment(gw + 0.3, 1.15, white, { at: [0, y3 + 0.66, zf + 0.16], d: 0.6, ornaments: 'palmette', ornament: tint(P.terracotta, 0.12), field: P.intonacoOchre });
    b.gable(gw, 3.6, 1.05, tile, { at: [0, y3 + 0.6, zf - 1.75], ridge: 'z', overhang: 0.05, wall: tile });
    for (const x of [-4.6, 1.6]) { b.box(0.8, 1.6, 0.6, col, { at: [x, y3 + 1.3, -1.2], ...Q }); b.box(0.96, 0.14, 0.76, white, { at: [x, y3 + 2.9, -1.2], ...Q }); }

    // ---- floors and partitions, in the open view furnished on the right
    slab(b, rect(-X + t, X - (cut ? 0.02 : t), zb + t, zf - t), y1 - 0.02, 0.05, P.pine);
    slab(b, rect(-X + t, X - (cut ? 0.02 : t), zb + t, zf - t), y2 - 0.3, 0.3, P.pine);
    if (cut) {
      const c1 = tint(P.intonacoOchre, 0.1), c2 = mix(P.stucco, P.egyptianBlue, 0.22), wh = 2.4;
      for (const [y, h, z1] of [[y1, F1 - 0.3, 0.9], [y2, F2, 0.9]] as const) {
        const c = y === y1 ? c1 : c2;
        wall(b, rect(xc - 0.12, xc + 0.12, zb + t, zf - t), y, h, c, { solid: false, ops: [hole('+x', 4.6, 1.1, wh), hole('+x', -2.6, 1.0, wh)] });
        wall(b, rect(xc + 0.12, X - 0.05, z1 - 0.1, z1 + 0.1), y, h, c, { solid: false, ops: [hole('+z', 4.2, 1.1, wh)] });
        b.panel(X - xc - 0.3, 0.14, white, { at: [(X + xc) / 2, y + h - 0.35, z1 + 0.1], facing: '+z', depth: 0.05 });
      }
      // painted ceiling of the ground-floor parlour, on the underside of the floor above
      const yc = y2 - 0.3, z0 = 1.0, z2 = zf - t, x0 = xc + 0.15, x2 = X - 0.05, ring = (d: number, c: number, k: number) => slab(b, rect(x0 + d, x2 - d, z0 + d, z2 - d), yc - 0.012 * k, 0.012, c);
      ring(0, P.white, 1); ring(0.25, P.frescoRed, 2); ring(0.4, tint(P.intonacoCream, 0.06), 3); ring(0.75, P.egyptianBlue, 4); ring(0.85, tint(P.egyptianBlue, 0.3), 5);
      b.cyl(1.0, 0.012, P.frescoOchre, { at: [(x0 + x2) / 2, yc - 0.072, (z0 + z2) / 2], segs: 20, ...Q });
      b.cyl(0.8, 0.012, P.white, { at: [(x0 + x2) / 2, yc - 0.084, (z0 + z2) / 2], segs: 20, ...Q });
      b.loose(() => {
        b.cyl(0.02, 0.9, P.iron, { at: [(x0 + x2) / 2, yc - 0.98, (z0 + z2) / 2], segs: 4 });
        for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; b.box(0.07, 0.16, 0.07, P.windowLit, { at: [(x0 + x2) / 2 + Math.sin(a) * 0.34, yc - 1.0, (z0 + z2) / 2 + Math.cos(a) * 0.34], ...Q }); }
      });
      b.light([5.3, 0, 4], 4, 0xffc880);
      // parlour
      carpet(b, rect(3.8, 7.0, 2.2, 5.8), y1 + 0.04, P.frescoRed, P.frescoOchre);
      const sofa = (x: number, z: number, w: number, d: number, y: number, c: number, back: Side) => { b.box(w, 0.42, d, c, { at: [x, y, z], ...Q }); b.box(back.endsWith('x') ? 0.18 : w, 0.5, back.endsWith('x') ? d : 0.18, tint(c, -0.05), { at: [x + (back === '-x' ? -w / 2 + 0.09 : 0), y + 0.42, z + (back === '-z' ? -d / 2 + 0.09 : 0)], ...Q }); };
      b.loose(() => {
        sofa(3.3, 2.6, 0.75, 1.9, y1 + 0.03, P.frescoRed, '-x');
        sofa(6.4, 1.5, 1.8, 0.75, y1 + 0.03, P.frescoRed, '-z');
        b.cyl(0.55, 0.05, P.oakDark, { at: [5.3, y1 + 0.75, 4.0], segs: 12 }); b.cyl(0.07, 0.72, P.oakDark, { at: [5.3, y1 + 0.04, 4.0], segs: 6 });
      });
      // dining room behind, bedrooms above
      b.loose(() => {
        b.box(2.4, 0.78, 1.0, P.oakDark, { at: [5.4, y1 + 0.03, -2.6], ...Q });
        for (const z of [-3.6, -1.6]) for (const x of [4.7, 5.4, 6.1]) { b.box(0.42, 0.46, 0.4, P.oak, { at: [x, y1 + 0.03, z], ...Q }); b.box(0.42, 0.5, 0.05, P.oak, { at: [x, y1 + 0.49, z + (z < -2.6 ? -0.18 : 0.18)], ...Q }); }
      });
      const bed = (x: number, z: number, c: number) => { b.box(1.5, 0.5, 2.0, P.oakDark, { at: [x, y2, z], ...Q }); b.box(1.44, 0.16, 1.9, c, { at: [x, y2 + 0.5, z], ...Q }); b.box(1.5, 1.1, 0.08, P.oakDark, { at: [x, y2, z - 1.0], ...Q }); b.box(1.2, 0.12, 0.4, P.white, { at: [x, y2 + 0.66, z - 0.7], ...Q }); };
      b.loose(() => { bed(6.2, 2.4, P.white); bed(6.2, -3.9, tint(P.frescoRed, 0.1)); });
      carpet(b, rect(3.6, 5.0, 2.6, 5.4), y2 + 0.01, P.egyptianBlue, P.white);
      b.loose(() => { b.box(1.2, 2.0, 0.6, P.oakDark, { at: [3.4, y2, 0.5 - 1.2], ...Q }); });
    }

    // ---- the garden: railings on a low wall, gate piers, palms, a paved yard behind
    paving(b, rect(-1.8, 1.8, 10.8, 12.0), 0.01, P.marble, 0.9);
    const zr = 12.3;
    for (const s of [1, -1]) {
      slab(b, s > 0 ? rect(1.9, 11.4, zr - 0.2, zr + 0.2) : rect(-11.4, -1.9, zr - 0.2, zr + 0.2), 0, 0.55, tint(P.porosStone, 0.04));
      b.collider(9.5, 0.4, { at: [s * 6.65, 0, zr] });
      for (const x of [1.7, 11.4]) { b.box(0.55, 2.1, 0.55, tint(P.porosStone, 0.06), { at: [s * x, 0, zr], ...Q }); b.box(0.7, 0.14, 0.7, white, { at: [s * x, 2.1, zr], ...Q }); }
      iron(b, [s * 2.0, zr], [s * 11.1, zr], 0.55, 1.05, { step: 0.2, spear: true });
      iron(b, [s * 0.05, zr], [s * 1.42, zr], 0.05, 1.7, { step: 0.14, spear: true });
      wall(b, rect(s > 0 ? 11.2 : -11.6, s > 0 ? 11.6 : -11.2, -12.4, zr - 0.2), 0, 1.7, tint(P.rubble, 0.03), { manner: 'rubble', only: [s > 0 ? '+x' : '-x'], stones: 26 });
    }
    wall(b, rect(-11.2, 11.2, -12.4, -12.0), 0, 1.7, tint(P.rubble, 0.03), { manner: 'rubble', only: ['-z'], stones: 30 });
    const f = new Flat();
    for (const s of [1, -1]) { const x0 = s > 0 ? 3.2 : -10.6, x1 = s > 0 ? 10.6 : -3.2; f.rect(P.rendzinaSoil, 0, x0, x1, 9.6, 11.8).frame(P.porosStone, 1, x0, x1, 9.6, 11.8, 0.16); }
    f.rect(tint(P.fieldStone, 0.05), 0, -7, 7, -11.8, -7.0);
    f.put(b, [0, 0.03, 0]);
    datePalm(b, 8.2, [-9.6, 0, 9.0], { seed: 2, fronds: 11 }); datePalm(b, 7.0, [9.6, 0, 9.6], { seed: 5, fronds: 11 }); datePalm(b, 6.2, [-9.7, 0, -9.4], { seed: 7, fronds: 9 });
    citrusTree(b, 2.8, [5.4, 0, 10.7], { fruit: true }); citrusTree(b, 2.6, [-5.4, 0, 10.7], { fruit: true });
    b.cyl(0.6, 0.8, P.marble, { at: [3.6, 0.03, -9.2], segs: 12, jitter: false }); b.cyl(0.45, 0.02, SHADE, { at: [3.6, 0.83, -9.2], segs: 12, jitter: false });
    b.collider(1.2, 1.2, { at: [3.6, 0, -9.2] });
    oilLamp(b, [0.95, P0 + 2.1, zf + 0.14], 2.8);
  },
};
