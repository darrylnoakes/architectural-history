import { P, cisternHead, mix, tint, type BuildingDef } from '@ah/kit';
import { flatRoof, hole, jar, oilLamp, op, paving, rect, rim, slab, wall, type Op, type Side } from './shared';

export const receptionHouse: BuildingDef = {
  id: 'reception-house',
  name: 'House with a reception hall',
  style: 'Abbasid, house of the city of Ramla',
  date: 'about AD 760',
  summary:
    'Ramla was founded about 715 as the capital of the district of Filastin, and wealth moved there from Lydda. From the street a rich house shows a blank wall and one door. The passage inside turns a corner, so that nobody outside can see the family. ' +
    'Beyond lies a paved court with a pool. A portico of three pointed arches stands on the south side with its back to the sun, and behind it is a hall, wide open to the air, where guests are received on a floor of patterned mosaic. Ramla has no spring, so rain from the roofs is led to cisterns. ' +
    'In the open view the roofs over the hall and the portico are taken off.',
  materials: ['limestone', 'lime plaster and carved stucco', 'mosaic', 'timber beams and plaster roofs'],
  modelledOn:
    'Houses of the eighth to eleventh centuries dug at Ramla, mostly in rescue excavations since 1990. They give floors, drains, pools and cisterns. The walls were robbed for their stone, so the height, arches, roofs and stucco here are inferred from better kept buildings of the time. No one house is copied.',
  influences: ['pointed-arch-789'],
  lookFor: [
    { label: 'Portico of pointed arches', note: 'The pointed arch became usual here early: the underground cistern at Ramla, dated 789 by its inscription, stands on rows of them.', at: [0, 3.2, -2.8] },
    { label: 'Reception hall', note: 'A hall with one side open to the court. It faces north, the cool side.', at: [0, 1.2, -9.2] },
    { label: 'Patterned mosaic', note: 'Knots and squares cover the floor like a carpet. A mosaic found in Ramla in 1973 shows an arch on two columns round a line of the Quran, which is not copied here.', at: [2.2, 0.35, -7.4] },
    { label: 'Pool', note: 'A shallow basin in the court, lined with small stones, cooled the air. Fed by hand or by pipe.', at: [0, 0.5, 2.4] },
    { label: 'Two cisterns and a settling pit', note: 'Rain ran down from the roofs into a small pit where dirt sank, then into the tanks below the court.', at: [-1.9, 0.8, 6.7] },
    { label: 'Bent passage', note: 'The way in turns a corner behind the only door. The street sees nothing of the house.', at: [-5.2, 2.0, 13.1] },
  ],
  revisions: [
    { year: 1033, note: 'The earthquake of December 1033 broke much of Ramla. Here the walls are cracked, one arch and the rooms of one side are walled up, and a timber prop holds the wall. Such patched houses are found in the digs; this one is a type.' },
  ],
  build(b) {
    const pl = tint(P.limePlasterLevant, b.range(-0.015, 0.015)), stucco = tint(P.limePlasterLevant, 0.03), stone = P.mizziLimestone;
    const roof = tint(mix(pl, P.mudPlasterLevant, 0.45), -0.02);
    const cut = b.cutaway, quake = b.since(1033);
    const X = 10, Z = 13, t = 0.6, H = 4.2, C = 5.2; // C: half the width of the court
    const cf = 8.2, cb = -2.8, pb = -5.6; // the court's front and back, the back of the portico
    const win = (s: Side, p: number, y: number, w = 0.5, h = 0.6): Op => op(s, p, w, h, y, { reveal: 0.3 });
    const lay = { manner: 'block' as const, course: 0.5, stone: 1.0, stones: 36, upper: { from: 1.0, color: pl } };

    slab(b, rect(-X + 0.2, X - 0.2, -Z + 0.2, Z - 0.2), 0, 0.06, tint(P.nariChalk, -0.03));
    // ---- outer walls: blank, with slits high up for air
    wall(b, rect(-X, X, Z - t, Z), 0, H, stone, { ...lay, stones: 70, only: ['+z'], ops: [hole('+z', -6.2, 1.4, 2.5), win('+z', 1.5, 3.1, 0.35, 0.5), win('+z', 6.5, 3.1, 0.35, 0.5)] });
    wall(b, rect(-X, X, -Z, -Z + t), 0, H, stone, { ...lay, stones: 60, only: ['-z'], ops: [win('-z', -1.8, 3.1), win('-z', 1.8, 3.1), win('-z', 7, 3.1, 0.35, 0.5), win('-z', -7, 3.1, 0.35, 0.5)] });
    for (const s of [1, -1] as const) wall(b, rect(s > 0 ? X - t : -X, s > 0 ? X : -X + t, -Z + t, Z - t), 0, H, stone, { ...lay, stones: 70, only: [s > 0 ? '+x' : '-x'], ops: [-9, -3, 2, 8].map((p) => win(s > 0 ? '+x' : '-x', p, 3.1, 0.35, 0.5)) });
    // the door in its plain frame of dressed stone
    b.archway(2.6, 3.7, P.melekeLimestone, { at: [-6.2, 0, Z + 0.09], t: 0.2, shape: 'pointed', open: 1.4, openH: 2.5, surround: tint(P.melekeLimestone, 0.04) });
    b.box(2.0, 0.14, 0.6, P.melekeLimestone, { at: [-6.2, 0, Z + 0.35], jitter: false });
    b.box(0.72, 2.3, 0.08, P.oakDark, { at: [-6.78, 0.08, Z - t - 0.35], rotY: 1.35, jitter: false });

    // ---- the front range: porter's lobby, the turn, stores
    wall(b, rect(-X + t, X - t, cf, cf + 0.5), 0, H, pl, { ops: [hole('-z', 1.6, 1.5, 2.5), win('-z', -3.2, 2.2)] });
    wall(b, rect(-3.6, -3.1, cf + 0.5, Z - t), 0, H, pl, { ops: [hole('+x', 9.6, 1.3, 2.3)] });
    wall(b, rect(3.0, 3.5, cf + 0.5, Z - t), 0, H, pl);
    // ---- the side ranges
    for (const s of [1, -1] as const) {
      const face: Side = s > 0 ? '-x' : '+x', shut = quake && s < 0;
      wall(b, rect(s > 0 ? C : -C - 0.5, s > 0 ? C + 0.5 : -C, pb, cf), 0, H, pl, { ops: shut ? [win(face, -0.5, 2.2), win(face, 3.6, 2.2)] : [hole(face, -1.6, 1.0, 2.1), ...(s < 0 ? [hole(face, 4.8, 1.0, 2.1), win(face, 2.6, 2.3)] : [])] });
    }
    // ---- the hall and a room each side, behind the portico
    const hx = 3.7;
    wall(b, rect(-X + t, -hx + 0.6, pb - 0.5, pb), 0, H, pl, { ops: [hole('+z', -4.35, 0.95, 2.1)] });
    wall(b, rect(hx - 0.6, X - t, pb - 0.5, pb), 0, H, pl, { ops: [hole('+z', 4.35, 0.95, 2.1)] });
    if (!cut) slab(b, rect(-hx + 0.6, hx - 0.6, pb - 0.5, pb), H - 0.7, 0.7, pl);
    for (const s of [1, -1]) wall(b, rect(s > 0 ? hx : -hx - 0.5, s > 0 ? hx + 0.5 : -hx, -Z + t, pb - 0.5), 0, H, pl, { ops: [hole(s > 0 ? '-x' : '+x', -9.2, 0.95, 2.1)] });

    // ---- the portico: three pointed arches with bands of stucco
    b.arcade(C * 2, H, 3, pl, { at: [0, 0, cb - 0.3], shape: 'pointed', t: 0.6, pier: 0.7, openH: 3.35, surround: stucco });
    b.box(C * 2, 0.24, 0.1, stucco, { at: [0, H - 0.42, cb + 0.05], jitter: false });
    for (let i = 0; i < 21; i++) b.box(0.26, 0.26, 0.05, i % 2 ? tint(P.nariChalk, -0.05) : tint(pl, -0.06), { at: [-4.9 + i * 0.49, H - 0.43, cb + 0.09], jitter: false });
    for (const x of [-C, -1.73, 1.73, C]) b.box(Math.abs(x) > 5 ? 0.45 : 0.84, 0.2, 0.74, stucco, { at: [Math.abs(x) > 5 ? x * 0.96 : x, 2.02, cb - 0.3], jitter: false });
    b.collider(0.7, 0.6, { at: [-1.73, 0, cb - 0.3] }).collider(0.7, 0.6, { at: [1.73, 0, cb - 0.3] });

    // ---- flat roofs, and a wall round them high enough to hide those who sleep there
    const R = (r: ReturnType<typeof rect>, skip: Side[]) => { flatRoof(b, r, H, pl, { top: roof, parapet: 0, t: 0.28 }); rim(b, r, H + 0.28, 0.35, 0.25, pl, skip); };
    R(rect(-X, X, cf, Z), ['-x', '+x', '+z']);
    R(rect(-X, -C, cut ? pb : cb, cf), ['-x', '+z', '-z']);
    R(rect(C, X, cut ? pb : cb, cf), ['+x', '+z', '-z']);
    if (!cut) { R(rect(-X, X, -Z, cb), ['-x', '+x', '-z', '+z']); slab(b, rect(-C, C, cb - 0.25, cb), H + 0.28, 0.35, pl); }
    const back = cut ? pb : -Z, y = H + 0.28, sc = 1.45;
    slab(b, rect(-X, X, Z - 0.3, Z), y, sc, pl);
    for (const s of [1, -1]) slab(b, rect(s > 0 ? X - 0.3 : -X, s > 0 ? X : -X + 0.3, back, Z - 0.3), y, sc, pl);
    if (!cut) slab(b, rect(-X + 0.3, X - 0.3, -Z, -Z + 0.3), y, sc, pl);
    for (const x of [-7.4, -2.5, 2.5, 7.4]) b.jali(1.5, 0.75, stucco, { at: [x, y + 0.45, Z + 0.005], pattern: 'diagonal', cell: 0.36, bar: 0.08, border: 0.1 });
    // the stair to the roof
    b.stairs(1.0, H + 0.28, 6.2, 17, stone, { at: [C - 0.52, 0.06, 4.9] });
    b.collider(1.0, 6.2, { at: [C - 0.52, 0, 4.9] });

    // ---- the court: paving, pool, two cisterns with the pit between them
    paving(b, rect(-C, C, cb, cf), 0.06, tint(P.melekeLimestone, -0.02), 1.15);
    const pool = rect(-1.6, 1.6, 0.9, 3.9);
    slab(b, pool, 0.12, 0.1, P.mosaicWhite);
    rim(b, pool, 0.12, 0.42, 0.3, P.melekeLimestone);
    rim(b, rect(-1.32, 1.32, 1.18, 3.62), 0.12, 0.34, 0.06, P.mosaicBlue);
    b.box(2.5, 0.05, 2.3, P.water, { at: [0, 0.34, 2.4], jitter: false, mat: 'glass' });
    cisternHead(b, [-3.4, 0.12, 6.7], 0, { r: 0.42, h: 0.6, color: P.melekeLimestone, trough: false });
    cisternHead(b, [-0.5, 0.12, 6.7], 0, { r: 0.42, h: 0.6, color: P.melekeLimestone, trough: false });
    rim(b, rect(-2.4, -1.5, 6.2, 7.2), 0.12, 0.2, 0.12, P.cisternPlaster);
    slab(b, rect(-2.28, -1.62, 6.32, 7.08), 0.12, 0.08, P.water);
    slab(b, rect(-4.95, -2.4, 7.55, 7.7), 0.12, 0.04, P.cisternPlaster);
    b.box(0.2, H - 0.1, 0.2, tint(P.mudBrickCanaan, 0.03), { at: [-C + 0.12, 0.12, 7.62], jitter: false });
    // a sour orange in a pit of earth would come with the caliphs' gardeners: a pot of myrtle here
    b.tree(1.5, { at: [3.0, 0.12, -1.6], kind: 'bush' });

    // ---- the hall in the open view
    if (cut) {
      b.mosaicFloor(hx * 2 - 0.1, 6.2, { at: [0, 0.07, -9.25], field: 'carpet', borders: ['line', 'twist', 'line'], borderW: 0.42, colors: [P.mosaicRed, P.mosaicBlack, P.mosaicOchre] });
      b.mosaicFloor(C * 2 - 0.2, 2.1, { at: [0, 0.07, -4.5], field: 'grid', borders: ['line'], colors: [P.mosaicBlack, P.mosaicRed] });
      // stucco round the back wall, mats and cushions along it
      b.panel(7.2, 0.45, stucco, { at: [0, 1.1, -Z + t], depth: 0.07 });
      for (let i = 0; i < 9; i++) b.panel(0.4, 0.28, tint(pl, -0.07), { at: [-3.2 + i * 0.8, 1.18, -Z + t], depth: 0.1 });
      for (const x of [-1.8, 1.8]) b.panel(1.5, 1.3, tint(stucco, -0.03), { at: [x, 1.9, -Z + t], depth: 0.06, shape: 'pointed' });
      b.loose(() => {
        b.box(6.0, 0.2, 0.9, P.frescoRed, { at: [0, 0.12, -11.8], jitter: false });
        for (let i = 0; i < 4; i++) b.box(1.1, 0.34, 0.25, i % 2 ? P.mosaicOchre : P.mosaicBlue, { at: [-2.2 + i * 1.47, 0.32, -12.1], jitter: false });
        b.box(1.2, 0.07, 1.2, P.bronze, { at: [0, 0.32, -9.4], jitter: false });
        b.box(0.5, 0.2, 0.5, P.oakDark, { at: [0, 0.12, -9.4], jitter: false });
        for (const s of [1, -1]) b.box(1.1, 0.24, 2.0, s > 0 ? P.frescoOchre : P.mosaicBlue, { at: [s * 8.6, 0.06, -10.8], jitter: false });
      });
      for (let i = 0; i < 4; i++) jar(b, [5.0 + i * 0.6, 0.06, -6.7], 0.85);
      oilLamp(b, [0, 0.4, -9.4], 2.6);
    }
    oilLamp(b, [-1.73, 2.25, cb + 0.12], 2.6);
    oilLamp(b, [1.73, 2.25, cb + 0.12], 2.6);
    oilLamp(b, [-5.15, 2.2, Z + 0.24], 2.0);

    // ---- after 1033: cracks, one arch and one side walled up, a prop
    if (quake) {
      const rough = tint(P.fieldStone, 0.05), dark = 0x5b5247;
      wall(b, rect(-C + 0.35, -2.1, cb - 0.5, cb - 0.1), 0.06, 3.0, rough, { manner: 'rubble', stones: 40, stone: 0.5, only: ['+z'] });
      for (const z of [-1.6, 4.8]) b.box(0.12, 2.1, 1.0, rough, { at: [-C + 0.04, 0.1, z], jitter: false });
      const crack = (pts: [number, number][], place: (u: number, v: number) => [number, number, number]) => { for (let i = 0; i + 1 < pts.length; i++) b.beam(place(...pts[i]), place(...pts[i + 1]), 0.07 - i * 0.008, 0.03, dark, { jitter: false }); };
      crack([[3.4, 5.6], [3.1, 4.3], [3.7, 3.3], [3.2, 2.2], [3.6, 1.1]], (u, v) => [u, v, Z + 0.01]);
      crack([[-1.2, 5.7], [-0.8, 4.6], [-1.4, 3.6]], (u, v) => [u, v, Z + 0.01]);
      crack([[3, 5.6], [2.4, 4.2], [3.2, 3.0], [2.6, 1.6]], (u, v) => [X + 0.01, v, u]);
      crack([[-0.3, 4.2], [0.2, 3.7], [0, 3.4]], (u, v) => [u, v, cb + 0.02]);
      for (const z of [0.6, 6.0]) { b.beam([X + 1.7, 0, z], [X + 0.02, 3.4, z], 0.24, 0.24, P.oakDark); b.box(0.12, 0.9, 0.5, P.oakDark, { at: [X + 0.06, 2.9, z], jitter: false }); }
      b.beam([-3.4, 0.1, -1.0], [-4.2, 3.4, cb + 0.05], 0.2, 0.2, P.oakDark);
    }
  },
};
