import { P, camel, cisternHead, donkey, mix, tabun, tint, vineRow, waterJars, type BuildingDef } from '@ah/kit';
import { DARK, Q, hung, ringRoof } from './shared';

/*
 * A square house round a court. Half-widths from the middle of the court: C the court, G the fronts of
 * the rooms, O the outside. F the upper floor, H the flat roof. The street is at +Z; the chapel takes
 * the back of the range at +X and its apse stands out behind.
 */
const C = 6, G = 8.5, O = 13.2, F = 3.1, H = 6;
const MID = (O + G) / 2, DEEP = O - G;
const CH0 = -O, CH1 = -4;

export const pilgrimHostel: BuildingDef = {
  id: 'pilgrim-hostel',
  name: 'Pilgrims’ hostel',
  style: 'Byzantine courtyard house',
  date: 'about AD 520',
  summary:
    'Christian pilgrims on the road from the coast to Jerusalem passed through Diospolis, as Lydda was then called, and about 570 a traveller from Piacenza noted the tomb of the martyr George there. A xenodochion, a house for strangers, gave them a bed and a meal, usually as a charity run by a church or a monastery. ' +
    'This one is inferred: no such building is known at Lydda. It is drawn as a large plain house beside the church, with animals and a kitchen below, bedrooms above and a small chapel in one corner. ' +
    'Before it, no inn is known here, and travellers would have slept in private houses.',
  materials: ['limestone rubble and lime plaster', 'square stone pillars', 'timber floors and gallery', 'clay roof tiles', 'mosaic'],
  modelledOn:
    'No single building. Such hostels are named in church records and have been excavated beside monasteries in the hills east of Jerusalem, one of them with a stable, long guest rooms and a chapel. The house itself follows ordinary Byzantine courtyard houses of the country.',
  influences: ['basilica'],
  revisions: [
    { year: 614, note: 'A Persian army took Jerusalem in this year. A Syriac chronicle of about 660 tells of its soldiers at the church of George in Lydda, kept out, it says, by divine power. No fire at a hostel is recorded; the model supposes one in one wing of this house: the upper rooms on the left are roofless and the walls are propped with timber.' },
  ],
  lookFor: [
    { label: 'Threshold mosaic', note: 'A small panel of coloured stone cubes in the passage. The flat patches stand for a cup and loaves, a welcome that needs no words.', at: [0, 0.3, 11.2] },
    { label: 'Portico', note: 'Square stone pillars carry a timber gallery. It keeps off sun and rain and is the only way to the upper rooms.', at: [-6.1, 2.5, 1.5] },
    { label: 'Guest rooms', note: 'A row of plain rooms with stone benches along the walls for sleeping. Guests brought or borrowed a mat.', at: [-8.4, 5.2, -1.5] },
    { label: 'Chapel with an apse', note: 'The half-round end holds the altar and points east. It is the one part with a pitched, tiled roof.', at: [MID, 3.2, -15.2] },
    { label: 'Cistern mouth', note: 'Winter rain from the roofs was kept in a plastered tank under the court.', at: [2.6, 1, 1.8] },
  ],
  build(b) {
    const wall = mix(P.limePlasterLevant, P.mizziLimestone, 0.45), low = mix(P.fieldStone, P.mizziLimestone, 0.5), roof = P.vaultPlaster, wood = P.cedarBeam, stone = P.mizziLimestone;
    const cut = b.cutaway, burnt = b.since(614);
    // ---- court and passage
    b.box(G * 2, 0.06, G * 2, tint(stone, -0.02), { ...Q });
    b.box(2.6, 0.07, DEEP + 1.6, tint(stone, 0.03), { at: [0, 0, MID + 0.8], ...Q });
    // ---- the ranges: front (with its passage), back, right, chapel; the left one is built last
    b.extrude([[-O, 0], [-1.3, 0], [-1.3, 2.9], [1.3, 2.9], [1.3, 0], [O, 0], [O, H], [-O, H]], DEEP, wall, { at: [0, 0, MID], ...Q });
    b.box(G + O, H, DEEP, wall, { at: [(G - O) / 2, 0, -MID], ...Q });
    b.box(DEEP, H, G - CH1, wall, { at: [MID, 0, (G + CH1) / 2], ...Q });
    b.box(O * 2, 0.12, DEEP, roof, { at: [0, H, MID], ...Q });
    b.box(G + O, 0.12, DEEP, roof, { at: [(G - O) / 2, H, -MID], ...Q });
    b.box(DEEP, 0.12, G - CH1, roof, { at: [MID, H, (G + CH1) / 2], ...Q });
    b.box(O * 2, 0.45, 0.3, wall, { at: [0, H, O - 0.15], ...Q });
    b.box(G + O, 0.45, 0.3, wall, { at: [(G - O) / 2, H, -O + 0.15], ...Q });
    for (const s of [1, -1]) b.box(0.3, 0.45, DEEP - 0.3, wall, { at: [-O + 0.15, H, s * (MID - 0.15)], ...Q });
    b.box(0.3, 0.45, O - CH1 - 0.3, wall, { at: [O - 0.15, H, (O - 0.3 + CH1) / 2], ...Q });
    // stone shows below the plaster on the street and at the sides
    for (const s of [1, -1]) {
      b.ashlar(O - 1.5, 1.5, 0, low, { at: [s * (O + 1.5) / 2, 0, O + 0.02], manner: 'block', course: 0.38, stones: 60, seed: s + 3 });
      b.box(0.08, 1.2, O * 2, low, { at: [s * (O + 0.03), 0, 0], ...Q });
    }
    b.box(G + O, 1.2, 0.08, low, { at: [(G - O) / 2, 0, -O - 0.03], ...Q });
    // ---- the street door: a flat lintel with a plain cross in a ring, as on many churches' property
    for (const s of [1, -1]) b.box(0.42, 2.9, 0.3, P.melekeLimestone, { at: [s * 1.45, 0, O + 0.08], ...Q });
    b.box(3.9, 0.55, 0.34, P.melekeLimestone, { at: [0, 2.9, O + 0.08], ...Q });
    b.panel(0.42, 0.42, tint(stone, -0.1), { at: [0, 2.96, O + 0.25], shape: 'circle', depth: 0.03 });
    b.box(0.07, 0.34, 0.04, P.melekeLimestone, { at: [0, 3, O + 0.3], ...Q }).box(0.28, 0.07, 0.04, P.melekeLimestone, { at: [0, 3.15, O + 0.3], ...Q });
    for (const s of [1, -1]) b.box(0.1, 2.6, 1.2, wood, { at: [s * 1.24, 0.06, O - 0.95], ...Q });
    b.mosaicFloor(2.2, 1.9, { at: [0, 0.07, 11.2], field: 'plain', borders: ['line', 'twist'] });
    b.box(0.34, 0.02, 0.34, P.mosaicRed, { at: [-0.35, 0.12, 11.1], ...Q }).box(0.1, 0.02, 0.3, P.mosaicRed, { at: [-0.35, 0.12, 11.35], ...Q });
    for (const z of [10.98, 11.32]) b.cyl(0.13, 0.02, P.mosaicOchre, { at: [0.35, 0.12, z], segs: 8, ...Q });
    // ---- windows to the outside: few, small, high
    const pane = (x: number, y: number, z: number, f: '+x' | '-x' | '+z' | '-z', lit = false) => b.panel(0.55, 0.75, lit ? P.windowLit : DARK, { at: [x, y, z], facing: f, depth: 0.03 });
    for (const x of [-11, -7.4, -3.8, 3.8, 7.4, 11]) pane(x, 4.35, O, '+z', x === 3.8);
    for (const x of [-10.5, -6.3, -2.1, 2.1, 6.3]) pane(x, 4.35, -O, '-z');
    for (const z of [-1.5, 2.2, 6, 10]) pane(O, 4.35, z, '+x');
    // ---- the portico: pillars, beams, the gallery and its tiled roof
    const ps = [-C - 0.1, -2.2, 2.2, C + 0.1];
    for (const x of ps) for (const z of ps) if (Math.abs(x) > 5 || Math.abs(z) > 5) {
      b.box(0.5, 2.6, 0.5, stone, { at: [x, 0, z], ...Q }).box(0.64, 0.16, 0.64, tint(stone, 0.04), { at: [x, 2.44, z], ...Q });
      b.box(0.17, 2.1, 0.17, wood, { at: [x, F, z], ...Q });
    }
    for (const s of [1, -1]) {
      b.box(C * 2 + 0.6, 0.28, 0.34, wood, { at: [0, 2.6, s * (C + 0.1)], ...Q }).box(0.34, 0.28, C * 2, wood, { at: [s * (C + 0.1), 2.6, 0], ...Q });
      b.box(C * 2 + 0.4, 0.18, 0.2, wood, { at: [0, 5.1, s * (C + 0.1)], ...Q }).box(0.2, 0.18, C * 2, wood, { at: [s * (C + 0.1), 5.1, 0], ...Q });
      for (const y of [F + 0.42, F + 0.85]) {
        b.box(C * 2, 0.08, 0.08, wood, { at: [0, y, C + 0.1], ...Q });
        b.box(0.08, 0.08, C * 2, wood, { at: [s * (C + 0.1), y, 0], ...Q });
        b.box(3.9, 0.08, 0.08, wood, { at: [s * 4.1, y, -C - 0.1], ...Q });
      }
    }
    b.box(4.3, 0.08, 0.08, wood, { at: [0, F + 0.85, -C - 0.1], ...Q });
    ringRoof(b, G, F, C - 0.15, F, 0, tint(wood, 0.06));
    ringRoof(b, G, F - 0.22, C - 0.15, F - 0.22, 0, tint(wood, -0.05));
    ringRoof(b, G, 6.05, C - 0.45, 5.2, 0, P.romanTile);
    ringRoof(b, C - 0.44, 5.2, C - 0.45, 5.02, 0, tint(P.romanTile, -0.06));
    // stair from the court to the gallery, along the back
    b.stairs(1.05, F, 4.6, 12, stone, { at: [-3.6 + 0.2, 0, -C + 0.62], rotY: Math.PI / 2, ...Q });
    // ---- doors: two rows on each side of the court
    const door = (x: number, y: number, z: number, f: '+x' | '-x' | '+z' | '-z', w = 0.95, h = 1.85) => b.panel(w, h, tint(wood, -0.03), { at: [x, y, z], facing: f, depth: 0.05 });
    for (const x of [-5.6, -1.9, 1.9, 5.6]) { door(x, F, -G, '+z'); door(x, 0.06, -G, '+z'); door(x, F, G, '-z'); }
    for (const x of [-5.4, 5.4]) b.panel(2, 2.3, DARK, { at: [x, 0.06, G], facing: '-z', depth: 0.03 });
    for (const z of [-1.9, 1.9, 5.8]) { door(G, F, z, '-x'); if (z !== 1.9) door(G, 0.06, z, '-x'); }
    b.panel(1.7, 2.1, 0x54382a, { at: [G, 0.06, 1.9], facing: '-x', depth: 0.03 }).panel(0.5, 0.45, P.windowLit, { at: [G, 0.5, 3.4], facing: '-x', depth: 0.05 });
    b.light([7.4, 0, 2.6], 3, 0xff9a50);
    // ---- the chapel: its own tiled gable, and an apse
    const cz = (CH0 + CH1) / 2, cl = CH1 - CH0;
    b.box(DEEP, 6.5, cl, tint(wall, 0.03), { at: [MID, 0, cz], ...Q });
    b.gable(DEEP, cl, 1.25, P.romanTile, { at: [MID, 6.5, cz], ridge: 'z', overhang: 0.3, wall: tint(wall, 0.03) });
    b.cyl(1.75, 4.6, tint(wall, 0.03), { at: [MID, 0, CH0], segs: 14, ...Q }).cone(1.95, 0.95, P.romanTile, { at: [MID, 4.6, CH0], segs: 14 });
    b.panel(0.45, 1.1, P.windowDark, { at: [MID, 2.2, CH0 - 1.74], facing: '-z', shape: 'round', depth: 0.05 });
    for (const z of [-11, -8.4, -5.8]) b.panel(0.5, 1, P.windowDark, { at: [O, 4.6, z], facing: '+x', shape: 'round', depth: 0.03 });
    b.box(0.09, 0.75, 0.09, P.bronze, { at: [MID, 7.75, CH1 - 0.1], ...Q }).box(0.44, 0.09, 0.09, P.bronze, { at: [MID, 8.18, CH1 - 0.1], ...Q });
    door(G, 0.06, -6.6, '-x', 1.15, 2.1);
    b.box(0.09, 0.3, 1.7, P.melekeLimestone, { at: [G - 0.04, 2.18, -6.6], ...Q });
    // ---- the court
    cisternHead(b, [2.6, 0.06, 1.8], 0.3, { trough: true });
    tabun(b, [4.6, 0.06, 4.6], 2.4, { lit: true });
    waterJars(b, [7.6, 0.06, 4.4], -Math.PI / 2, { n: 2 });
    donkey(b, [-3.4, 0.06, 3.2], 2.5, { panniers: true });
    donkey(b, [-5.2, 0.06, 7.2], 0.2);
    vineRow(b, 5, [2.6, 0.06, -3.2], 0, { trellis: true, h: 2.2, seed: 4 });
    camel(b, [6.2, 0, O + 2.3], Math.PI / 2 + 0.2, { kneeling: true, load: true });
    b.box(4, 0.45, 0.6, stone, { at: [-6.4, 0, O + 0.4], ...Q });
    hung(b, [0, 2.1, 10], 0.55, 3);
    b.box(0.16, 0.2, 0.12, P.windowLit, { at: [-1.9 + 0.9, F + 1.4, -G + 0.06], ...Q });
    // ---- the left wing: stores below, bedrooms above, open to view when looked into, roofless after the fire
    const open = cut || burnt, seen = burnt ? mix(wall, 0x4a4038, 0.4) : wall;
    b.box(DEEP, F, G * 2, wall, { at: [-MID, 0, 0], ...Q });
    for (const z of [-5.6, -1.9, 1.9, 5.6]) door(-G, 0.06, z, '+x');
    const z0 = -G, z1 = G, L = z1 - z0, zm = (z0 + z1) / 2, up = H - F;
    if (!open) {
      b.box(DEEP, up, L, wall, { at: [-MID, F, zm], ...Q });
      b.box(DEEP, 0.12, L, roof, { at: [-MID, H, zm], ...Q });
      for (const z of [-5.6, -1.9, 1.9, 5.6]) door(-G, F, z, '+x');
    } else {
      b.box(DEEP - 0.1, 0.06, L - 0.1, tint(roof, -0.06), { at: [-MID, F, zm], ...Q });
      b.box(0.5, burnt ? 1.9 : up, L, seen, { at: [-O + 0.25, F, zm], ...Q });
      if (burnt) { b.box(0.5, 1, 4, seen, { at: [-O + 0.25, F + 1.9, 5], ...Q }).box(0.5, 0.5, 5, seen, { at: [-O + 0.25, F + 1.9, -6], ...Q }); }
      const ds = [-5.6, -1.9, 1.9, 5.6], cuts = [z0, ...ds.flatMap((d) => [d - 0.48, d + 0.48]), z1];
      for (let i = 0; i < cuts.length; i += 2) b.box(0.4, burnt ? 1.7 + (i % 3) * 0.35 : up, cuts[i + 1] - cuts[i], seen, { at: [-G - 0.2, F, (cuts[i] + cuts[i + 1]) / 2], ...Q });
      if (!burnt) for (const d of ds) b.box(0.4, up - 1.85, 0.96, seen, { at: [-G - 0.2, F + 1.85, d], ...Q });
      for (const z of [-3.75, 0, 3.75]) b.box(DEEP - 0.9, burnt ? 1.4 : up, 0.35, tint(seen, 0.02), { at: [-MID - 0.05, F, z], ...Q });
      for (const z of [-6.1, -1.9, 1.9, 6.1]) {
        b.box(0.75, 0.45, 2.6, tint(stone, 0.04), { at: [-O + 0.88, F, z], ...Q });
        b.loose(() => { if (!burnt) b.box(0.65, 0.07, 1.9, P.reedMat, { at: [-O + 0.88, F + 0.45, z], ...Q }); });
      }
    }
    if (!burnt) {
      b.box(0.3, 0.45, L, wall, { at: [-O + 0.15, H, zm], ...Q });
      for (const z of [-6, -1.9, 1.9, 6]) pane(-O, 4.35, z, '-x');
    } else {
      for (const z of [-6.6, -2.4, 2, 6.6]) b.beam([-O - 2.1, 0, z], [-O - 0.05, 4.4, z], 0.22, 0.22, wood, Q);
      for (const [z, dy] of [[-4, 0.3], [2.6, 0.1], [5.8, 0.5]] as const) b.beam([-O + 0.4, F + 1.9, z], [-G - 0.3, F + 0.3 + dy, z + 1.1], 0.2, 0.2, 0x3b322c, Q);
    }
    // ---- colliders
    b.collider(DEEP, O * 2, { at: [-MID, 0, 0] }).collider(DEEP, O * 2, { at: [MID, 0, 0] }).collider(G * 2, DEEP, { at: [0, 0, -MID] });
    for (const s of [1, -1]) b.collider(G - 1.3, DEEP, { at: [s * (G + 1.3) / 2, 0, MID] });
    b.collider(3.5, 2, { at: [MID, 0, CH0 - 1] }).collider(1.6, 1.6, { at: [2.6, 0, 1.8] });
  },
};
