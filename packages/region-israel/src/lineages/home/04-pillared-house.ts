import { P, cisternHead, donkey, goat, mix, roofRoller, tabun, tint, type BuildingDef } from '@ah/kit';
import { Q, beamEnds, bx, door, drying, floors, hand, holes, jar, ladder, lampNiche, maybe, onFace, onPlane, oneOf, paving, pit, quern, room, size, stoneSkin, trait, trodden, type Side } from './shared';

/** About 1050 BC: three long spaces parted by rows of stone pillars, and a broad room across the back. */
export const pillaredHouse: BuildingDef = {
  id: 'pillared-house',
  name: 'Pillared, or four-room, house',
  style: 'Iron Age, Israel and Judah',
  date: 'about 1050 BC',
  summary:
    'Two rows of stone pillars split the ground floor into three long spaces, and a fourth room lies across the back: hence the modern name, four-room house. Goats and a donkey stood in one side space, stores in the other, and many scholars think that the family lived upstairs. ' +
    'The plan is usually linked with the early Israelites, though it is also found among their neighbours, and it was built here for some five centuries. ' +
    'Excavation finds the footings, the pillars and the ovens. The brick storey and the roof are worked out, and whether the middle space was a yard or a room is still argued. Here its back part is roofed and the rest is open.',
  materials: ['field stone', 'single stones for pillars', 'sun-dried mud brick', 'mud plaster', 'timber beams and rolled mud'],
  lookFor: [
    { label: 'Stone pillars', note: 'Each is one roughly squared stone. They carry the floor above and let light and air into the side spaces.', at: [1.6, 1.4, 1.2] },
    { label: 'Cobbled side space', note: 'One side is often paved with cobbles, with low walls or troughs between the pillars, and is taken for the stable.', at: [3.2, 0.4, 2.4] },
    { label: 'Half-roofed middle', note: 'A light roof of beams and mud over the back of the middle space. How much of it was open to the sky is not known.', at: [0, 2.8, -2.0] },
    { label: 'Roof roller', note: 'A stone cylinder to press the mud roof tight again after rain. They are found in the ruins of such houses.', at: [-3.4, 5.2, 0.6] },
    { label: 'Grain pits', note: 'Pits lined with stones. At ’Izbet Sartah, on the edge of the hills above Aphek, 43 of them belonged to a hamlet round one large house of this kind.', at: [3.5, 0.4, 6.4] },
  ],
  modelledOn:
    'Generic, from the house at ’Izbet Sartah dug by Moshe Kochavi and Israel Finkelstein (1976 to 1978) and others at Tell Beit Mirsim and Beth Shemesh. At Gezer houses beside the city gate were burnt in the eighth century BC, a fire the excavators put down to the Assyrians.',
  revisions: [
    { year: -850, note: 'By about 850 BC the house has a cistern of its own under the middle space, cut in the chalk and lined with plaster, and a stone mouth to draw through.' },
    { year: -700, note: 'By about 700 BC a small oil press stands in the side space: a beam wedged in the wall, stone weights hung on its end and a basin under it. The great presses of the time were at Ekron, on the plain.' },
  ],
  build(b) {
    const s = hand(b), X = 5, Z = 4.7, zb = -3.4, zz = -7.6, t = 0.6, px = 1.65;
    const mud = oneOf(b, 'mud', [P.mudPlasterLevant, tint(P.mudPlasterLevant, -0.035), mix(P.mudPlasterLevant, P.mudBrickCanaan, 0.4), tint(P.mudPlasterLevant, 0.02)]);
    const stone = oneOf(b, 'stone', [P.fieldStone, mix(P.fieldStone, P.mizziLimestone, 0.6), tint(P.fieldStone, 0.03)]);
    const f2 = 2.25, up = size(b, 'up', 2.45, 2.85, 2.65), foot = 0.95, earth = tint(P.rendzinaSoil, -0.02);
    // on some plots the wing without the animals is one storey only
    const single = maybe(b, 'single', 0.35, false);
    const cut = b.cutaway;

    trodden(b, 0, 6.3, 5.4, 1.7, 0.015, tint(earth, -0.02), 10);
    floors(b, [[-X + 0.2, X - 0.2, zb, Z - 0.2]], 0.03, earth);
    paving(b, s * (px + 0.2), s * (X - t), zb, Z - t, 0.045, tint(stone, -0.02), 0.95);

    // ---- the ground floor: side walls, the two ends to the lane, and the low wall with the door between them
    const yb = f2 - 0.2;
    for (const k of [1, -1] as const) {
      const face: Side = k > 0 ? '+x' : '-x';
      bx(b, k * X, k * (X - t), 0, foot, zb - 0.1, Z, tint(stone, -0.09));
      bx(b, k * (X - 0.02), k * (X - t), foot, f2 + 0.1, zb - 0.1, Z - 0.02, mud);
      onPlane(b, face, k * X, (u) => stoneSkin(b, Math.min(u(zb), u(Z)), Math.max(u(zb), u(Z)), 0.02, foot, stone, { stone: 1.05, course: 0.47, key: face }));
      bx(b, k * (X - t), k * px, 0, foot, Z - t, Z, tint(stone, -0.09));
      bx(b, k * (X - t), k * px, foot, f2 + 0.1, Z - t, Z - 0.02, mud);
    }
    bx(b, -px, -0.55, 0, foot, Z - t, Z, tint(stone, -0.09));
    bx(b, 0.55, px, 0, foot, Z - t, Z, tint(stone, -0.09));
    bx(b, -px, -0.55, foot, 1.9, Z - t, Z - 0.02, mud);
    bx(b, 0.55, px, foot, 1.9, Z - t, Z - 0.02, mud);
    bx(b, -px, px, 2.08, 2.75, Z - t, Z - 0.02, mud);
    bx(b, -0.95, 0.95, 1.9, 2.08, Z - t - 0.05, Z + 0.06, P.cedarBeam);
    bx(b, -px, -0.95, 1.9, 2.08, Z - t, Z - 0.02, mud);
    bx(b, 0.95, px, 1.9, 2.08, Z - t, Z - 0.02, mud);
    bx(b, -0.6, 0.6, 0, 0.12, Z - t - 0.1, Z + 0.15, tint(stone, 0.05));
    b.box(0.95, 1.75, 0.07, P.cedarBeam, { at: [-s * 0.62, 0.12, Z - t - 0.42], rotY: s * 1.35, ...Q });
    onPlane(b, '+z', Z, () => {
      stoneSkin(b, -X, -0.58, 0.02, foot, stone, { key: 'fl', stone: 0.8, course: 0.47 });
      stoneSkin(b, 0.58, X, 0.02, foot, stone, { key: 'fr', stone: 0.8, course: 0.47 });
      lampNiche(b, s * 1.15, 1.2);
    });

    // ---- the pillars and what stands between them: troughs on the animals' side, a low wall on the other
    const n = 5, run = Z - t - zb - 0.4;
    for (const k of [1, -1] as const)
      for (let i = 0; i < n; i++) {
        const z = zb + 0.45 + (i * (run - 0.45)) / (n - 1), w = 0.4 + ((i * 7 + (k > 0 ? 0 : 3)) % 3) * 0.04;
        bx(b, k * px - w / 2, k * px + w / 2, 0, yb - 0.02, z - 0.2, z + 0.2, tint(stone, ((i * 5) % 3) * 0.025 + 0.02));
        if (i === n - 1 || i === (k === s ? 3 : 1)) continue;
        const d = (run - 0.45) / (n - 1);
        bx(b, k * px - 0.17, k * px + 0.17, 0, k === s ? 0.55 : 0.75, z + 0.2, z + d - 0.2, tint(stone, -0.05));
        b.loose(() => { if (k === s) floors(b, [[k * px - 0.1, k * px + 0.1, z + 0.28, z + d - 0.28]], 0.56, P.barleyField); });
      }

    // ---- the broad room, two storeys, and the upper rooms over the side spaces
    const back = room(b, -X, X, zz, zb, f2 + up, mud, { foot, stone, show: ['-z', '+z'], lay: { stone: 1.05, course: 0.47 }, key: 'back' });
    onFace(b, back, '+z', () => {
      door(b, -s * 0.4, 0, 0.9, 1.65, { jamb: tint(stone, 0.05) });
      door(b, s * 0.75, f2 + 0.42, 0.8, 1.5);
    });
    onFace(b, back, '-z', (u) => { holes(b, [[u(-2.4), 3.2, 0.42, 0.5], [u(2.2), 3.2, 0.42, 0.5]]); beamEnds(b, u(-4.5), u(4.5), back.h - 0.62, 2.2); });
    const roofs: number[] = [];
    for (const k of [1, -1] as const) {
      const low = single && k !== s;
      if (k === s && cut) continue; // looked at closely, the stable is open from above
      const w = room(b, k * X, k * (px - 0.15), zb - 0.02, Z, low ? 0.75 : up, tint(mud, 0.012 * k), { y0: f2, parapet: low ? 0.45 : 0.4, key: `wing${k}` });
      bx(b, k * (X - t), k * (px - 0.13), yb, f2, zb, Z - t, tint(P.cedarBeam, -0.03));
      if (k !== s) roofs.push(w.roof);
      if (low) continue;
      onFace(b, w, '+z', () => holes(b, [[k * 3.3, 1.1, 0.5, 0.6]]));
      onFace(b, w, k > 0 ? '-x' : '+x', (u) => { holes(b, [[u(-0.4), 1.0, 0.55, 0.7], [u(2.7), 1.0, 0.55, 0.7]]); beamEnds(b, u(zb + 0.5), u(Z - 0.6), 0.06, 1.8, 0.2); });
    }

    // ---- the middle: roofed at the back, open in front
    const rz = size(b, 'mid', -1.6, 0.2, -0.9);
    bx(b, -px + 0.1, px - 0.1, f2, f2 + 0.26, zb, rz, tint(mud, -0.02));
    for (let i = 0; i < 4; i++) bx(b, -px + 0.35 + i * 0.85, -px + 0.49 + i * 0.85, f2 - 0.14, f2, zb, rz + 0.22, P.cedarBeam);
    ladder(b, [s * 0.75, 0.05, rz + 1.0], [s * 0.75, f2 + 0.9, rz - 0.08], 0.5, 4);
    tabun(b, [-s * 0.85, 0.04, 2.9], s * 0.8, { r: 0.5, color: tint(P.mudBrickCanaan, -0.01), lit: true });
    b.light([-s * 0.5, 0, 2.9], 2.2, 0xff8a3c);
    quern(b, [-s * 0.95, 0.04, 1.4], 0.3);
    const jars = b.variant ? 2 + Math.floor(trait(b, 'jars') * 2.9) : 3;
    for (let i = 0; i < jars; i++) jar(b, [-s * (3.0 + (i % 2) * 0.7), 0.04, 2.9 - i * 0.75], 0.29, i % 2 ? P.terracotta : tint(P.mudPlasterLevant, 0.02), 1.25);
    if (maybe(b, 'donkey', 0.35, false)) donkey(b, [s * 3.3, 0.05, 0.6], s * 0.2);
    else { goat(b, [s * 3.4, 0.05, 2.6], s * 2.5); if (maybe(b, 'goat2', 0.4)) goat(b, [s * 3.0, 0.05, 0.4], s * 0.5, { color: 0x8d7a62 }); }

    // ---- the roofs, and the grain pits before the door
    const top = roofs[0];
    roofRoller(b, [-s * 3.4, top, 0.6], 0.2 + trait(b, 'roller'), { r: 0.16, len: 0.75 });
    if (maybe(b, 'crop', 0.6)) drying(b, -s * 3.4, -1.6, top, 2, 2, oneOf(b, 'crop', [0x6d3b32, P.barleyField, P.mosaicOchre]));
    if (maybe(b, 'rjars', 0.5)) for (const i of [0, 1]) jar(b, [s * (3.6 - i * 0.6), back.roof, -6.6], 0.24);
    pit(b, [s * 3.5, 0.02, 6.4], 0.6, stone, maybe(b, 'lid1', 0.5, false) ? P.wattle : undefined);
    if (maybe(b, 'pit2', 0.6)) pit(b, [s * 1.9, 0.02, 7.1], 0.45, stone, P.wattle);
    if (maybe(b, 'pit3', 0.5, false)) pit(b, [-s * 3.6, 0.02, 6.6], 0.55, stone, P.wattle);

    // ---- later: a cistern under the middle space, and a press in the side space
    if (b.since(-850)) cisternHead(b, [s * 0.5, 0.04, 2.1], 0, { r: 0.36, h: 0.45, color: P.mizziLimestone, trough: false });
    if (b.since(-700)) {
      const z = 3.35;
      b.beam([-s * (X - t), 1.0, z], [-s * 0.75, 1.25, z], 0.2, 0.22, P.cedarBeam, Q);
      b.cyl(0.48, 0.4, P.mizziLimestone, { at: [-s * 3.6, 0.04, z], segs: 9, ...Q });
      b.cyl(0.36, 0.42, P.wattle, { at: [-s * 3.6, 0.44, z], segs: 8, ...Q });
      for (const i of [0, 1]) {
        bx(b, -s * (0.85 + i * 0.4) - 0.14, -s * (0.85 + i * 0.4) + 0.14, 0.32, 0.72, z - 0.14, z + 0.14, P.mizziLimestone);
        bx(b, -s * (0.85 + i * 0.4) - 0.02, -s * (0.85 + i * 0.4) + 0.02, 0.72, 1.2, z - 0.02, z + 0.02, P.wattle);
      }
    }

    for (const k of [1, -1]) {
      b.collider(t, Z - zb, { at: [k * (X - t / 2), 0, (Z + zb) / 2] });
      b.collider(X - 0.55, t, { at: [(k * (X + 0.55)) / 2, 0, Z - t / 2] });
      b.collider(0.45, run, { at: [k * px, 0, zb + 0.2 + run / 2] });
    }
    b.collider(X * 2, zb - zz, { at: [0, 0, (zb + zz) / 2] });
  },
};
