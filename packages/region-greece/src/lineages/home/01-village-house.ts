import { P, mix, pithos, tint, type BuildingDef } from '@ah/kit';
import { bx, beamEnds, door, drying, fire, floors, hand, herringbone, holes, jar, ladder, maybe, onFace, oneOf, quern, room, size, trait, yardWall, type Side } from './shared';

/** About 2700 BC: two rooms of mud brick on a footing of slanted stones, flat clay roof, a small yard with storage jars. */
export const villageHouse: BuildingDef = {
  id: 'village-house',
  name: 'House in a farming village',
  style: 'Early Helladic II',
  date: 'about 2700 BC',
  summary:
    'A farming family’s house in a village of the third millennium BC. It has two rooms, thick walls of sun-dried brick on a stone footing, and a flat roof of reeds and clay. ' +
    'Such villages had no standard plan. A room was added when it was needed, and houses crowded together until a lane was all that was left between them. ' +
    'In the same age a few villages, Lerna among them, also had one much larger house with a roof of tiles.',
  materials: ['sun-dried mud brick', 'field stone', 'clay plaster', 'timber poles', 'reeds and clay'],
  lookFor: [
    { label: 'Herringbone footing', note: 'Flat stones are set aslant, to the right in one course and to the left in the next. House walls at Lerna were built so.', at: [1.6, 0.35, 0.95] },
    { label: 'Flat clay roof', note: 'Poles, reeds and a thick coat of clay, which has to be rolled and mended every year. No roof of this kind has survived: it is inferred from the plans.', at: [0, 2.75, -2.6] },
    { label: 'Storage jars', note: 'Large jars, pithoi, held the grain and oil of the year. Standing them in the yard is assumed.', at: [-3.1, 1.2, 1.7] },
    { label: 'Fixed hearth', note: 'Open the house to see it: a low round of clay on the floor of the larger room.', at: [1.7, 0.4, -2.4] },
  ],
  modelledOn:
    'Generic. Herringbone walls are reported in houses at Lerna, dug by John Caskey for the American School in 1952 to 1958. Whole blocks of village houses were cleared at Zygouries, between Corinth and Mycenae, by Carl Blegen in 1921 and 1922. The size, the walls above the footing, the roof and the yard are reconstructed.',
  build(b) {
    const s = hand(b), cut = b.cutaway, inner: Side = s > 0 ? '-x' : '+x';
    const mud = oneOf(b, 'mud', [mix(P.mudPlaster, P.mudbrick, 0.45), P.mudbrick, tint(P.mudPlaster, 0.03), mix(P.mudPlaster, P.terraRossa, 0.12)]);
    const stone = oneOf(b, 'stone', [P.fieldStone, mix(P.fieldStone, P.citadelStone, 0.6), tint(P.fieldStone, 0.03)]);
    const full = size(b, 'h', 2.55, 2.9, 2.7), H = cut ? Math.min(full, 2.25) : full, foot = 0.63, z0 = -5.2, z1 = 0.8, split = -s * size(b, 'split', 0.6, 1.4, 1.0), clay = tint(mud, 0.045), earth = mix(P.earth, mud, 0.4);
    const base = { foot, stone, parapet: 0.1, uneven: 0.04, floor: clay, t: 0.55, lean: 0.006, ...(cut ? { open: 0.06, floor: earth, inside: tint(mud, 0.05) } : {}) };

    floors(b, [[-4.0, 4.0, z1 - 1.3, 5.4]], 0.03, tint(earth, -0.02));
    const A = room(b, split, s * 4, z0, z1, H, mud, { ...base, key: 'A' });
    const B = room(b, -s * 4, split + s * 0.02, z0 + 0.03, z1 - size(b, 'back', 0, 1.2, 0.5), H - (cut ? 0.05 : size(b, 'step', 0.12, 0.4, 0.25)), tint(mud, -0.02), { ...base, key: 'B' });
    for (const [k, q] of [[A, 'A'], [B, 'B']] as const) {
      onFace(b, k, '+z', () => herringbone(b, k.x0 + 0.05, k.x1 - 0.05, 0.02, foot, stone, { key: q }));
      if (!cut) onFace(b, k, '+z', () => beamEnds(b, k.x0 + 0.5, k.x1 - 0.5, k.h - 0.42, 0.95, 0.2, P.oakSilver));
    }
    onFace(b, A, s > 0 ? '+x' : '-x', () => herringbone(b, A.z0 + 0.1 - (s > 0 ? A.z0 + A.z1 : 0), A.z1 - 0.1 - (s > 0 ? A.z0 + A.z1 : 0), 0.02, foot, stone, { key: 'side' }));
    onFace(b, A, '-z', (u) => holes(b, [[u(s * 2), 1.75, 0.4, 0.35]], P.oakSilver));
    // the door stands off the middle of the wall; the second room opens to the yard too
    onFace(b, A, '+z', () => { door(b, s * 0.6, 0, 0.9, 1.65, { leaf: P.oak }); holes(b, [[s * 2.6, 1.75, 0.4, 0.35]], P.oakSilver); });
    onFace(b, B, '+z', () => door(b, -s * 2.0, 0, 0.8, 1.55));

    // a third room, added later on some plots
    if (maybe(b, 'third', 0.45, false)) {
      const C = room(b, -s * 4, -s * 1.7, z1 - 1.25, 3.4, H - 0.5, tint(mud, 0.02), { foot, stone, parapet: 0.1, floor: clay, t: 0.45, lean: 0.006, key: 'C' });
      onFace(b, C, inner === '-x' ? '+x' : '-x', (u) => door(b, u(2.4), 0, 0.75, 1.5));
      onFace(b, C, '+z', () => herringbone(b, C.x0 + 0.05, C.x1 - 0.05, 0.02, foot, stone, { key: 'C' }));
    } else b.loose(() => { for (let i = 0; i < 2; i++) pithos(b, [-s * (3.35 - i * 1.05), 0.03, 1.35 + i * 0.35], 0, { h: 1.25 - i * 0.15, lid: i === 0 }); });

    // ---- the yard: a low wall, a grindstone, a fire, a ladder to the roof
    const w = { foot: 0.63, stone, t: 0.45 }, gx = s * 1.2;
    yardWall(b, -4.1, 5.3, gx - 0.6, 5.3, 1.15, mud, { ...w, key: 'a' });
    yardWall(b, gx + 0.6, 5.3, 4.1, 5.3, 1.15, mud, { ...w, key: 'b' });
    for (const x of [4.0, -4.0]) yardWall(b, x, z1 - 0.2, x, 5.45, 1.05, mud, { ...w, key: `s${x}` });
    b.group({ at: [0, 0, 5.53] }, () => { herringbone(b, -4.0, gx - 0.65, 0.02, 0.6, stone, { key: 'ya' }); herringbone(b, gx + 0.65, 4.0, 0.02, 0.6, stone, { key: 'yb' }); });
    fire(b, [s * 2.9, 0.03, 3.9], 0.32);
    jar(b, [s * 2.2, 0.03, 4.4], 0.22, P.terracotta);
    quern(b, [s * 1.6, 0.03, 2.9], 0.5);
    ladder(b, [s * 3.2, 0.03, 2.1], [s * 3.2, full + 0.4, z1 + 0.1], 0.5, 6);
    if (!cut && maybe(b, 'crop', 0.6)) drying(b, s * 2.0, -3.0, A.roof + 0.04, 2.2, 1.8, trait(b, 'what') < 0.5 ? P.barleyField : 0x6d5a34);

    if (cut) {
      // the main room: a clay hearth, a bench along the back, jars; the store room
      b.cyl(0.62, 0.12, tint(mud, 0.06), { at: [s * 1.7, 0.06, -2.4], segs: 12, jitter: false });
      b.cyl(0.4, 0.03, 0x4d443c, { at: [s * 1.7, 0.18, -2.4], segs: 10, jitter: false });
      bx(b, split + s * 0.7, s * 3.4, 0.06, 0.45, z0 + 0.6, z0 + 1.1, tint(mud, 0.02));
      for (let i = 0; i < 3; i++) jar(b, [s * (0.9 + i * 0.6), 0.45, z0 + 0.85], 0.17, i % 2 ? P.terracotta : 0x6b4a3c);
      b.loose(() => { floors(b, [[s * 2.4, s * 3.3, -1.9, 0]], 0.09, P.reed); });
      b.loose(() => { pithos(b, [-s * 3.0, 0.06, z0 + 1.1], 0, { h: 1.2 }); });
      b.loose(() => { pithos(b, [-s * 1.9, 0.06, z0 + 1.1], 0, { h: 1.05, lid: true }); });
    }
    b.collider(8.1, 6.1, { at: [0, 0, (z0 + z1) / 2] });
    b.collider(gx - 0.6 + 4.1, 0.4, { at: [(gx - 4.7) / 2, 0, 5.3] });
    b.collider(4.1 - gx - 0.6, 0.4, { at: [(gx + 4.7) / 2, 0, 5.3] });
    for (const x of [4, -4]) b.collider(0.4, 4.5, { at: [x, 0, 3.1] });
  },
};
