import { P, datePalm, mix, tint, type BuildingDef } from '@ah/kit';
import { Flat, Mesh, Q, SHADE, block, carpet, facade, hipRoof, hole, iron, oilLamp, paving, quoins, rect, shutters, slab, tiles, wall, type Rect, type Side, type V3, type Win } from './shared';

/** A sawn timber border hanging from the eaves of `r`: a row of points and drops, two triangles each. */
const fretwork = (r: Rect, y: number, h: number, skip: Side[], step = 0.3): Mesh => {
  const m = new Mesh();
  const run = (a: V3, e: V3) => { const L = Math.hypot(e[0] - a[0], e[2] - a[2]), n = Math.round(L / step), p = (u: number, v: number): V3 => [a[0] + ((e[0] - a[0]) * u) / n, y - v, a[2] + ((e[2] - a[2]) * u) / n]; m.quad(p(0, 0.1), p(n, 0.1), p(n, 0), p(0, 0)); for (let i = 0; i < n; i++) m.tri(p(i + 0.08, 0.1), p(i + 0.5, h), p(i + 0.92, 0.1)); };
  if (!skip.includes('+z')) run([r.x0, 0, r.z1], [r.x1, 0, r.z1]);
  if (!skip.includes('-z')) run([r.x1, 0, r.z0], [r.x0, 0, r.z0]);
  if (!skip.includes('+x')) run([r.x1, 0, r.z1], [r.x1, 0, r.z0]);
  if (!skip.includes('-x')) run([r.x0, 0, r.z0], [r.x0, 0, r.z1]);
  return m;
};

export const currantVilla: BuildingDef = {
  id: 'currant-villa',
  name: 'Currant merchant’s villa',
  style: 'Eclectic, late nineteenth century',
  date: 'about 1890',
  summary:
    'The small black grape of the Gulf goes to British puddings and French wine vats, and a man who buys, dries and ships it can build like this: two storeys and a square tower in pink plaster, wrought-iron balconies, flat red tiles from a factory, sawn wood along the eaves and a veranda with coloured glass, all in a garden of palms. ' +
    'The sober manner of the first mansions has loosened, and pieces of Italy, France and the Alps are mixed as the owner likes. The boom ended in 1893, when the price of currants fell and many who had borrowed were ruined. ' +
    'In the open view the right-hand side wall and the roof over it are taken away.',
  materials: ['plastered rubble and brick', 'factory-made flat tiles', 'wrought iron', 'coloured glass', 'sawn timber', 'marble'],
  modelledOn:
    'No single house. It stands for the houses that rich families built in the currant towns along the south shore of the Gulf in the later nineteenth century. Some survive at Aigio and Patras. That new Corinth had a villa like this is assumed. The earthquake of 1928 left few buildings standing there, so one still there today would be a rare thing. ' +
    'The tower, the veranda and the stable are typical parts put together for this model. Its use by a garrison in the war, as let rooms and as a gallery later is assumed, and is not the record of any one house.',
  influences: ['currants-england'],
  lookFor: [
    { label: 'Tower room', note: 'One square room higher than the rest, with windows on all sides. From here an owner could see the gulf, the road and his drying floors.', at: [-5.0, 12.2, 7.6] },
    { label: 'Veranda with coloured glass', note: 'An iron and timber room with small panes of red, blue, green and yellow. Factory glass was now cheap enough to play with.', at: [2.4, 2.8, 9.0] },
    { label: 'Flat red tiles', note: 'Pressed, interlocking tiles, named after Marseilles, where many were made. They are lighter than the old round ones and all alike. No record of their first use here was found.', at: [-0.6, 10.6, 3.4] },
    { label: 'Fretwork eaves', note: 'A border cut with a mechanical saw hangs from the edge of the roof, in the manner of Swiss chalets.', at: [0.6, 8.5, 6.95] },
    { label: 'Stable', note: 'Room for a carriage and two horses behind the house, on its own gate.', at: [4.6, 2.4, -8.4] },
  ],
  revisions: [
    { year: 1943, note: 'The house has been requisitioned for officers of the occupation, Italian first and then German. This is assumed for the model. The shutters stay closed. On the garden wall someone has painted slogans at night, shown here only as strokes. German parachute troops had taken the canal bridge on 26 April 1941. Italian and German garrisons held the town until October 1944, when the retreating Germans blew in the sides of the canal and blocked it with wreckage.' },
    { year: 1950, note: 'The house has been given back and is let by the room. The shutters are open again, the slogans are under a coat of whitewash, and washing hangs in the yard. There is less money for paint. All this is assumed.' },
    { year: 1995, note: 'The town has bought and repaired the house and opened it as a gallery. There is a ramp beside the steps, a banner by the door, lamps in the garden, and pictures on white walls inside. The stable sells tickets. This too is assumed.' },
  ],
  build(b) {
    const cut = b.cutaway, war = b.since(1943) && !b.since(1950), after = b.since(1950) && !b.since(1995), gallery = b.since(1995);
    const col = P.intonacoRose, white = tint(P.marble, 0.01), tile = P.marseillesTile, sh = P.shutterGreen, quoin = tint(P.intonacoCream, 0.06);
    const P0 = 0.9, F1 = 4.0, F2 = 3.7, y1 = P0, y2 = P0 + F1, y3 = y2 + F2, t = 0.55;
    const M = rect(-7.5, 7.5, -4.6, 6.2), T = rect(-7.7, -2.8, 3.4, 8.3), xc = 2.6;
    slab(b, rect(M.x0 - 0.1, M.x1 + 0.1, M.z0 - 0.1, M.z1 + 0.1), 0, P0 - 0.02, tint(P.porosStone, 0.03));
    slab(b, rect(T.x0 - 0.1, T.x1 + 0.1, 6.0, T.z1 + 0.1), 0, P0 - 0.02, tint(P.porosStone, 0.03));
    const o = { trim: quoin, bars: [2, 3] as [number, number], frame: P.white };
    const shut: [Side, number, number, number, number, number][] = [];
    const wins = (r: Rect, s: Side, y: number, h: number, ps: number[], w: number, hh: number, sill: number, door?: number) => {
      const list: Win[] = ps.map((p) => (p === door ? { p, w: 1.2, h: 2.6, sill: 0.02, door: true } : { p, w, h: hh, sill }));
      facade(b, r, s, y, h, col, list, o);
      const face = s === '+z' ? r.z1 : s === '-z' ? r.z0 : s === '+x' ? r.x1 : r.x0;
      for (const q of list) if (!q.door) shut.push([s, q.p, face, y + q.sill, q.w, q.h]);
    };
    // ---- the main block
    const fr = rect(T.x1, M.x1, M.z1 - t, M.z1);
    wins(fr, '+z', y1, F1, [-1.2, 2.3, 5.6], 1.1, 2.1, 0.7, 2.3);
    wins(fr, '+z', y2, F2, [-1.2, 2.3, 5.6], 1.05, 1.95, 0.7, 2.3);
    const bk = rect(M.x0, M.x1, M.z0, M.z0 + t);
    wins(bk, '-z', y1, F1, [-5.4, -1.8, 5.4], 1.05, 1.9, 0.8); wins(bk, '-z', y2, F2, [-5.4, -1.8, 1.8, 5.4], 1.05, 1.85, 0.75);
    b.panel(1.2, 2.3, P.oakDark, { at: [1.8, y1, M.z0], facing: '-z', depth: 0.08 });
    b.stairs(1.8, P0, 1.2, 5, P.porosStone, { at: [1.8, 0, M.z0 - 0.7], rotY: Math.PI });
    for (const s of [1, -1]) {
      if (cut && s > 0) continue;
      const r = s > 0 ? rect(M.x1 - t, M.x1, M.z0 + t, M.z1 - t) : rect(M.x0, M.x0 + t, M.z0 + t, T.z0), sd: Side = s > 0 ? '+x' : '-x', ps = s > 0 ? [-2.4, 0.8, 4.0] : [-2.4, 1.2];
      wins(r, sd, y1, F1, ps, 1.05, 2.0, 0.75); wins(r, sd, y2, F2, ps, 1.05, 1.9, 0.72);
    }
    // ---- the tower, a storey higher
    const F3 = 3.1, yt = y3 + 0.5, hT = [F1, F2 + 0.5, F3];
    [y1, y2, yt].forEach((y, i) => {
      const h = hT[i], ps = i === 2 ? [-1.1, 1.1] : [0], mx = -5.25, mz = 5.85, w = i === 2 ? 0.85 : 1.1, hh = i === 2 ? 1.5 : 2.0, sill = i === 2 ? 0.8 : 0.75;
      wins(rect(T.x0, T.x1, T.z1 - t, T.z1), '+z', y, h, ps.map((p) => mx + p), w, hh, sill, i === 1 ? mx : undefined);
      wins(rect(T.x0, T.x0 + t, T.z0, T.z1 - t), '-x', y, h, ps.map((p) => mz + p), w, hh, sill);
      if (i < 2) wall(b, rect(T.x1 - t, T.x1, T.z0, T.z1 - t), y, h, col, { solid: false }); else { wins(rect(T.x1 - t, T.x1, T.z0, T.z1 - t), '+x', y, h, ps.map((p) => mz + p), w, hh, sill); wins(rect(T.x0 + t, T.x1 - t, T.z0, T.z0 + t), '-z', y, h, ps.map((p) => mx + p), w, hh, sill); }
    });
    block(b, rect(M.x0, M.x1, M.z0, M.z0 + t)); block(b, rect(M.x0, M.x0 + t, M.z0, T.z1)); block(b, rect(M.x1 - t, M.x1, M.z0, M.z1)); block(b, rect(T.x0, T.x1, T.z1 - t, T.z1)); block(b, rect(T.x1 - t, T.x1, M.z1, T.z1)); block(b, rect(T.x1, M.x1, M.z1 - t, M.z1), [hole('+z', 2.3, 1.3, 2.6)]);
    // rusticated corners, a string course, a cornice under the eaves
    for (const [x, z, sx, sz, h] of [[M.x1, M.z1, 1, 1, F1 + F2], [M.x1, M.z0, 1, -1, F1 + F2], [M.x0, M.z0, -1, -1, F1 + F2], [T.x0, T.z1, -1, 1, F1 + F2 + F3 + 0.5], [T.x1, T.z1, 1, 1, F1 + F2 + F3 + 0.5]] as const) quoins(b, x, z, sx, sz, h, quoin, y1, 0.62);
    const band = (y: number, h: number, d: number) => { slab(b, rect(T.x1, M.x1 + d, M.z1 - 0.02, M.z1 + d), y, h, quoin); slab(b, rect(M.x0 - d, M.x1 + d, M.z0 - d, M.z0 + 0.02), y, h, quoin); slab(b, rect(T.x0 - d, T.x1 + d, T.z1 - 0.02, T.z1 + d), y, h, quoin); slab(b, rect(T.x0 - d, T.x0 + 0.02, M.z0, T.z1), y, h, quoin); slab(b, rect(T.x1 - 0.02, T.x1 + d, M.z1, T.z1), y, h, quoin); if (!cut) slab(b, rect(M.x1 - 0.02, M.x1 + d, M.z0, M.z1), y, h, quoin); };
    band(y2 - 0.16, 0.22, 0.09);
    for (const [r, y] of [[T, y3 + 0.36], [T, yt + F3 - 0.2]] as const) { slab(b, rect(r.x0 - 0.1, r.x1 + 0.1, r.z0 - 0.1, r.z1 + 0.1), y, 0.18, quoin); }

    // ---- flat red tiles, sawn borders under them
    const ov = 0.65;
    hipRoof(b, M, y3, 2.3, tile, { overhang: ov, cutAt: cut ? xc : undefined, soffit: tint(P.pine, 0.05), pitch: 0.85 });
    const E = rect(M.x0 - ov, cut ? xc : M.x1 + ov, M.z0 - ov, M.z1 + ov), wood = tint(P.pine, 0.12);
    fretwork(E, y3 + 0.06, 0.34, cut ? ['+x'] : []).add(b, wood);
    const ts = T.x1 - T.x0, tc: [number, number] = [(T.x0 + T.x1) / 2, (T.z0 + T.z1) / 2], ty = yt + F3;
    slab(b, rect(T.x0 - 0.55, T.x1 + 0.55, T.z0 - 0.55, T.z1 + 0.55), ty, 0.1, tint(P.pine, 0.05));
    b.pyramid(ts + 1.1, ts + 1.1, 2.0, tile, { at: [tc[0], ty + 0.1, tc[1]], ...Q });
    for (const sx of [1, -1]) for (const sz of [1, -1]) b.beam([tc[0] + sx * (ts / 2 + 0.55), ty + 0.12, tc[1] + sz * (ts / 2 + 0.55)], [tc[0], ty + 2.12, tc[1]], 0.18, 0.1, tint(tile, 0.05), Q);
    b.cone(0.09, 0.8, P.iron, { at: [tc[0], ty + 2.0, tc[1]], segs: 5 });
    fretwork(rect(T.x0 - 0.55, T.x1 + 0.55, T.z0 - 0.55, T.z1 + 0.55), ty + 0.06, 0.32, []).add(b, wood);
    for (const [x, z] of [[-1.4, -1.6], [1.6, 1.6]] as const) { b.box(0.75, 1.7, 0.55, col, { at: [x, y3 + 1.3, z], ...Q }); b.box(0.92, 0.14, 0.72, quoin, { at: [x, y3 + 3.0, z], ...Q }); }

    // ---- the veranda: iron posts, small coloured panes, a terrace on its flat roof
    const V = rect(-2.4, 7.1, M.z1, 9.0), vh = 3.75;
    slab(b, V, 0, P0 - 0.02, tint(P.porosStone, 0.03));
    paving(b, rect(V.x0 + 0.1, V.x1 - 0.1, V.z0, V.z1 - 0.1), P0 - 0.05, tint(P.marble, -0.03), 0.8);
    const tones = [tint(P.frescoRed, 0.08), P.egyptianBlue, P.vineLeaf, tint(P.frescoOchre, 0.08), P.white], bay = (V.x1 - V.x0) / 6;
    const green = tint(P.shutterGreen, 0.02);
    const screen = (a: V3, dx: number, dz: number, i: number) => {
      const sz = Math.abs(dz) > 0, L = Math.abs(dx + dz), mid: V3 = [a[0] + dx / 2, P0, a[2] + dz / 2];
      const put = (w: number, h: number, d: number, u: number, y: number, c: number, mat?: 'glass') => b.box(sz ? d : w, h, sz ? w : d, c, { at: [mid[0] + (sz ? 0 : u), P0 + y, mid[2] + (sz ? u : 0)], jitter: false, mat });
      put(L - 0.08, 0.7, 0.06, 0, 0, green); put(L - 0.08, 0.1, 0.08, 0, 2.2, green);
      put(L - 0.1, 1.5, 0.03, 0, 0.7, P.windowDark);
      for (let k = 0; k < 4; k++) put(L / 4 - 0.07, 0.86, 0.05, -L / 2 + (L * (k + 0.5)) / 4, 2.34, tones[(k + i * 2) % 5]);
      put(0.05, 1.5, 0.06, 0, 0.7, green);
    };
    for (let i = 0; i < 6; i++) if (i !== 3) screen([V.x0 + bay * i, 0, V.z1 - 0.08], bay, 0, i);
    for (const x of [V.x0 + 0.06, V.x1 - 0.06]) for (let j = 0; j < 2; j++) screen([x, 0, V.z0 + 0.1 + j * 1.3], 0, 1.3, j + 1);
    for (let i = 0; i <= 6; i++) b.box(0.11, vh - 0.45, 0.11, green, { at: [V.x0 + bay * i + (i ? (i === 6 ? -0.06 : 0) : 0.06), P0, V.z1 - 0.08], ...Q });
    slab(b, rect(V.x0 - 0.15, V.x1 + 0.15, V.z0, V.z1 + 0.15), P0 + vh - 0.48, 0.2, green);
    slab(b, rect(V.x0 - 0.1, V.x1 + 0.1, V.z0, V.z1 + 0.1), P0 + vh - 0.28, F1 - vh + 0.26, white);
    fretwork(rect(V.x0 - 0.16, V.x1 + 0.16, V.z0, V.z1 + 0.16), P0 + vh - 0.3, 0.2, ['-z'], 0.25).add(b, wood);
    for (const [a, e] of [[[V.x0, V.z1], [V.x1, V.z1]], [[V.x1, V.z0], [V.x1, V.z1]], [[V.x0, T.z1], [V.x0, V.z1]]] as [number, number][][]) iron(b, a, e, y2, 0.95, { step: 0.17 });
    b.collider(4.7, 0.2, { at: [-0.05, 0, V.z1 - 0.1] }); b.collider(3.2, 0.2, { at: [5.5, 0, V.z1 - 0.1] }); b.collider(0.2, 2.8, { at: [V.x1 - 0.1, 0, 7.6] });
    const dx = V.x0 + bay * 3.5;
    b.stairs(1.9, P0 - 0.02, 1.5, 5, P.marble, { at: [dx, 0, V.z1 + 0.75] });
    // the balcony on the tower
    b.ironBalcony(2.5, 0.95, P.castIron, { at: [-5.25, y2 + 0.02, T.z1], rings: true, slab: white });

    // ---- inside, on the open side
    slab(b, rect(M.x0 + t, M.x1 - (cut ? 0.02 : t), M.z0 + t, M.z1 - t), y1 - 0.02, 0.05, P.pine);
    slab(b, rect(M.x0 + t, M.x1 - (cut ? 0.02 : t), M.z0 + t, M.z1 - t), y2 - 0.3, 0.3, P.pine);
    if (cut) {
      const plain = tint(P.white, -0.02), c1 = gallery ? plain : mix(P.stucco, P.vineLeaf, 0.3), c2 = gallery ? plain : mix(P.stucco, P.frescoOchre, 0.35);
      for (const [y, h, c] of [[y1, F1 - 0.3, c1], [y2, F2, c2]] as const) {
        wall(b, rect(xc - 0.12, xc + 0.12, M.z0 + t, M.z1 - t), y, h, c, { solid: false, ops: [hole('+x', 4.4, 1.1, 2.4), hole('+x', -2.8, 1.0, 2.3)] });
        wall(b, rect(xc + 0.12, M.x1 - 0.05, 0.6, 0.8), y, h, c, { solid: false, ops: [hole('+z', 3.6, 1.1, 2.4)] });
      }
      if (gallery) {
        // pictures as plain fields of colour, a bench, a plinth
        const pics = [P.frescoRed, P.egyptianBlue, P.frescoOchre, P.vineLeaf, P.black, P.citrusLeaf];
        [y1, y2].forEach((y, f) => { for (let i = 0; i < 3; i++) { const p = [5.1, 6.5][i % 2] ?? 5.1, z = [-1.4, 2.0, 3.0][i], w = 0.9 + (i % 2) * 0.3; if (i < 2) { b.panel(w + 0.12, 1.12, P.black, { at: [p, y + 1.2, 0.8], facing: '+z', depth: 0.04 }); b.panel(w, 1.0, pics[(i + f * 2) % 6], { at: [p, y + 1.26, 0.8], facing: '+z', depth: 0.055 }); } b.panel(0.92, 1.3, P.black, { at: [xc + 0.12, y + 1.1, z], facing: '+x', depth: 0.04 }); b.panel(0.8, 1.18, tint(pics[(i * 2 + f + 1) % 6], 0.08), { at: [xc + 0.12, y + 1.16, z], facing: '+x', depth: 0.055 }); } b.box(1.8, 0.45, 0.45, P.oak, { at: [5.2, y + 0.03, 3.2], ...Q }); });
        b.loose(() => { b.box(0.5, 1.1, 0.5, P.white, { at: [5.2, y1 + 0.03, -2.2], ...Q }); b.blob(0.28, P.marble, { at: [5.2, y1 + 1.35, -2.2], detail: 0, ...Q }); });
      } else {
        carpet(b, rect(3.6, 6.8, 1.6, 5.0), y1 + 0.04, P.frescoRed, P.frescoOchre);
        b.loose(() => {
          b.box(0.7, 0.42, 1.8, P.frescoOchre, { at: [3.2, y1 + 0.03, 2.2], ...Q }); b.box(0.18, 0.5, 1.8, tint(P.frescoOchre, -0.05), { at: [2.95, y1 + 0.45, 2.2], ...Q });
          b.box(1.5, 1.15, 0.6, P.oakDark, { at: [6.2, y1 + 0.03, 1.15], ...Q }); b.box(1.4, 0.06, 0.24, P.white, { at: [6.2, y1 + 0.78, 1.55], ...Q });
          b.cyl(0.5, 0.05, P.oakDark, { at: [5.2, y1 + 0.75, 3.3], segs: 10, ...Q }); b.cyl(0.07, 0.72, P.oakDark, { at: [5.2, y1 + 0.04, 3.3], segs: 6, ...Q });
        });
        // the counting room: a desk, a safe, sample boxes of currants
        b.loose(() => {
          b.box(1.7, 0.76, 0.8, P.oakDark, { at: [5.0, y1 + 0.03, -2.0], ...Q }); b.box(0.8, 1.2, 0.7, P.castIron, { at: [6.7, y1 + 0.03, -3.5], ...Q });
          for (let i = 0; i < 4; i++) { b.box(0.34, 0.12, 0.26, P.oak, { at: [4.4 + i * 0.4, y1 + 0.79, -2.0], ...Q }); b.box(0.28, 0.02, 0.2, i % 2 ? P.black : 0x3a2430, { at: [4.4 + i * 0.4, y1 + 0.9, -2.0], ...Q }); }
          for (const [x, z, c] of [[6.0, 2.3, P.white], [6.0, -2.7, tint(P.egyptianBlue, 0.12)]] as const) { b.box(1.5, 0.5, 2.0, P.castIron, { at: [x, y2, z], ...Q }); b.box(1.44, 0.16, 1.9, c, { at: [x, y2 + 0.5, z], ...Q }); b.box(1.2, 0.12, 0.4, P.white, { at: [x, y2 + 0.66, z - 0.7], ...Q }); }
        });
      }
      b.light([5.2, 0, 3.2], 3.6, 0xffc880);
    }

    // ---- stable and coach house behind
    const B = rect(1.6, 8.6, -12.2, -8.4);
    wall(b, B, 0, 3.0, tint(col, -0.02), { ops: [{ s: '+z', p: 3.6, w: 2.4, h: 2.5, sill: 0, color: gallery ? P.windowDark : P.oakDark }, { s: '+z', p: 7.0, w: 1.0, h: 2.1, sill: 0, color: P.oakDark }, { s: '-z', p: 5, w: 0.8, h: 0.8, sill: 1.6, color: SHADE }] });
    tiles(b, B, 3.0, 1.2, tile, { overhang: 0.35, wall: tint(col, -0.02) });
    fretwork(rect(B.x0 - 0.35, B.x1 + 0.35, B.z0 - 0.35, B.z1 + 0.35), 2.85, 0.24, ['-x', '+x', '-z'], 0.3).add(b, wood);

    // ---- garden
    const zr = 12.4;
    for (const s of [1, -1]) {
      slab(b, s > 0 ? rect(4.1, 11.4, zr - 0.2, zr + 0.2) : rect(-11.4, 0.5, zr - 0.2, zr + 0.2), 0, 0.9, tint(P.intonacoCream, 0.02));
      iron(b, s > 0 ? [4.2, zr] : [-11.1, zr], s > 0 ? [11.1, zr] : [0.4, zr], 0.9, 0.85, { step: 0.24, spear: true });
      for (const x of s > 0 ? [3.9, 11.4] : [0.7, -11.4]) { b.box(0.6, 2.2, 0.6, quoin, { at: [x, 0, zr], ...Q }); b.box(0.76, 0.14, 0.76, white, { at: [x, 2.2, zr], ...Q }); }
      wall(b, rect(s > 0 ? 11.2 : -11.6, s > 0 ? 11.6 : -11.2, -12.6, zr - 0.3), 0, 1.7, tint(P.intonacoCream, -0.02));
    }
    b.collider(12, 0.4, { at: [-5.45, 0, zr] }); b.collider(7.3, 0.4, { at: [7.75, 0, zr] });
    iron(b, [1.0, zr], [3.6, zr], 0.05, 1.8, { step: 0.17, spear: true });
    wall(b, rect(-11.2, 11.2, -12.6, -12.3), 0, 1.7, tint(P.intonacoCream, -0.02));
    const f = new Flat();
    f.rect(tint(P.wadiGravel, 0.04), 0, 1.0, 3.7, 10.4, 12.2).rect(tint(P.wadiGravel, 0.04), 0, -11, 11, -8.2, -5.4);
    for (const [x0, x1, z0, z1] of [[-10.6, 0.2, 9.9, 11.8], [4.6, 10.6, 10.6, 11.8]] as const) f.rect(P.terraRossa, 0, x0, x1, z0, z1).frame(P.porosStone, 1, x0, x1, z0, z1, 0.14);
    f.put(b, [0, 0.03, 0]);
    datePalm(b, 9.0, [-9.4, 0, 10.6], { seed: 3, fronds: 11 }); datePalm(b, 7.6, [9.6, 0, 11.0], { seed: 8, fronds: 11 }); datePalm(b, 8.2, [-9.9, 0, -8.8], { seed: 4, fronds: 9 }); datePalm(b, 6.4, [9.7, 0, -5.6], { seed: 6, fronds: 9 });
    b.lasting(() => { for (let i = 0; i < 6; i++) b.blob(0.5, i % 2 ? P.citrusLeaf : P.vineLeaf, { at: [-7.8 + i * 1.5, 0.25, 11.0], detail: 0, stretch: [1.1, 0.8, 0.9], ...Q }); });
    oilLamp(b, [dx, P0 + 2.4, V.z0 + 0.3], 2.8);

    // ---- what changes: shutters, slogans, the gallery
    for (const [s, p, face, y, w, h] of shut) if (y < yt) shutters(b, s, p, face, y, w, h, war ? tint(sh, -0.03) : sh, war);
    if (war) {
      const m = (x: number, y: number, w: number, h: number, r: number) => b.box(w, h, 0.02, P.sloganRed, { at: [x, y, zr + 0.21], rot: [0, 0, r], ...Q });
      for (const [x0, n] of [[-9.4, 7], [5.2, 6]] as const) for (let i = 0; i < n; i++) { m(x0 + i * 0.62, 0.25, 0.09, 0.42, i % 2 ? 0.25 : -0.12); m(x0 + i * 0.62 + 0.2, 0.25 + (i % 3) * 0.17, 0.32, 0.08, i % 3 ? 0.1 : -0.35); }
      b.loose(() => { b.box(1.5, 1.6, 0.12, P.oakSilver, { at: [1.0, 0, 11.0], rotY: 0.3, ...Q }); b.box(0.5, 1.5, 0.5, P.oakSilver, { at: [4.5, 0, 9.8], ...Q }); });
    }
    if (after) {
      // whitewash over the slogans, washing on a line, a wireless aerial
      for (const [x, w] of [[-7.4, 4.9], [6.9, 4.2]] as const) b.box(w, 0.62, 0.02, P.whiteRender, { at: [x, 0.16, zr + 0.21], ...Q });
      for (const x of [-9.2, -3.4]) b.box(0.1, 2.0, 0.1, P.oakSilver, { at: [x, 0, -7.6], ...Q });
      b.loose(() => {
        b.beam([-9.2, 1.95, -7.6], [-3.4, 1.95, -7.6], 0.02, 0.02, P.iron, Q);
        for (let i = 0; i < 5; i++) b.box(0.8, 0.9 + (i % 2) * 0.25, 0.03, [P.white, tint(P.egyptianBlue, 0.25), P.white, P.frescoOchre, P.white][i], { at: [-8.5 + i * 1.1, 1.93 - 0.9 - (i % 2) * 0.25, -7.6], ...Q });
      });
      b.box(0.05, 2.6, 0.05, P.iron, { at: [-1.4, y3 + 3.1, -1.6], ...Q }); b.box(1.2, 0.04, 0.04, P.iron, { at: [-1.4, y3 + 5.4, -1.6], ...Q });
    }
    if (gallery) {
      // the ramp runs along the front of the veranda and turns onto it at the steps
      b.group({ at: [6.0, 0, V.z1 + 0.72] }, () => { b.extrude([[-2.4, 0], [4.0, 0], [-2.4, P0 - 0.02]], 1.15, tint(P.white, -0.12), Q); });
      slab(b, rect(dx + 0.95, 3.6, V.z1 + 0.14, V.z1 + 1.3), 0, P0 - 0.02, tint(P.white, -0.12));
      b.beam([3.6, P0 + 0.9, V.z1 + 1.28], [10.0, 0.95, V.z1 + 1.28], 0.05, 0.05, P.castIron, Q);
      for (let i = 0; i <= 4; i++) { const u = i / 4; b.box(0.05, 0.95, 0.05, P.castIron, { at: [3.6 + 6.4 * u, (P0 - 0.02) * (1 - u), V.z1 + 1.28], ...Q }); }
      b.box(0.9, 3.0, 0.05, P.egyptianBlue, { at: [-3.7 + 0.35, y1 + 0.6, T.z1 + 0.1], ...Q }); b.box(0.5, 0.5, 0.03, P.white, { at: [-3.35, y1 + 2.6, T.z1 + 0.14], ...Q });
      for (const [x, z] of [[0.2, 10.2], [4.4, 11.5], [-9.4, 0]] as const) { b.box(0.1, 1.0, 0.1, P.castIron, { at: [x, 0, z], ...Q }); b.box(0.2, 0.16, 0.2, P.windowLit, { at: [x, 1.0, z], ...Q }); b.light([x, 0, z], 2.4, 0xffe2b0); }
    }
  },
};
