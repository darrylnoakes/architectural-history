import { P, mix, tint, type BuildingDef } from '@ah/kit';
import { Mesh, Q, SHADE, bx, door, drying, fire, flats, floors, hand, holes, jar, lampNiche, maybe, oneOf, onFace, onPlane, beamEnds, quern, room, shelter, size, trait, yardWall } from './shared';

/** About 2900 BC: one broad room, its door in the long side, with a bench round the walls. */
export const broadRoomHouse: BuildingDef = {
  id: 'broad-room-house',
  name: 'Broad-room house',
  style: 'Early Bronze Age II, first walled towns',
  date: 'about 2900 BC',
  summary:
    'The house now has corners. Its one main room is broader than it is deep and is entered in the middle of the long side, two steps down from the yard. A stone bench runs round the walls, and a post on a flat stone carries a flat roof of beams, brush and rolled mud that is used as another floor. ' +
    'A small kitchen, a round granary and a work-slab share a walled yard. ' +
    'The type is best known from Arad, in the dry south, where dozens were dug. In this part of the country houses of the age are only partly known, and the town as a whole is drawn from what is sure elsewhere.',
  materials: ['field stone', 'sun-dried mud brick', 'mud plaster', 'timber beams, brush and rolled mud'],
  lookFor: [
    { label: 'Door in the long side', note: 'This is what makes it a broad room. Temples of the age have the same plan.', at: [-1.6, 1.5, -2.95] },
    { label: 'Steps down', note: 'The floor lies lower than the yard and the lane. A stone sill keeps the rain out.', at: [-1.6, 0.45, -2.6] },
    { label: 'Bench', note: 'A low bench of stones and clay along the foot of all four walls, for sitting and for pots.', at: [-4.2, 0.55, -7.0] },
    { label: 'Flat mud roof', note: 'Beams, then brush, then earth rolled hard. This roof will be built here for the next three thousand years.', at: [1.2, 3.0, -4.3] },
    { label: 'Granary', note: 'A round bin of brick on a stone base for the year’s grain. Only the round bases are found.', at: [4.4, 1.7, -5.9] },
  ],
  modelledOn:
    'The “Arad house”, from the many dug by Ruth Amiran at Arad between 1962 and 1984. A pottery model of a house found there also has its door in the long side and a flat roof edge. The height of the walls and the windows are worked out.',
  build(b) {
    const s = hand(b), y = 0.3; // the yard lies 0.3 m up, on trodden earth and rubbish, and the floors of the rooms at the old level
    const mud = oneOf(b, 'mud', [P.mudPlasterLevant, tint(P.mudPlasterLevant, -0.04), mix(P.mudPlasterLevant, P.mudBrickCanaan, 0.45), tint(P.mudPlasterLevant, 0.025)]);
    const stone = P.fieldStone, earth = mix(P.rendzinaSoil, P.mudBrickCanaan, 0.35);
    const h = size(b, 'h', 2.75, 3.25, 2.95), x0 = -s * 5.9, x1 = s * 2.7, zb = -7.8, zf = -3.0, open = b.cutaway;
    const dx = -s * 1.6;

    // ---- the yard, and its wall to the lane
    bx(b, -5.8, 5.8, 0, y, zf - 0.2, 7.5, earth);
    bx(b, s * 2.6, s * 5.8, 0, y, zb + 0.1, zf - 0.2, earth);
    const wall = { foot: 0.75, stone };
    const gx = s * size(b, 'gate', -2.4, 1.2, 0.4), wy = size(b, 'wy', 1.7, 2.1, 1.85);
    yardWall(b, gx - 0.6, 7.6, -5.75, 7.6, wy, mud, { ...wall, show: 1, key: 'a' });
    yardWall(b, 5.75, 7.6, gx + 0.6, 7.6, wy, mud, { ...wall, show: 1, key: 'b' });
    yardWall(b, 5.72, zb, 5.72, 7.8, wy, mud, { ...wall, key: 'c' });
    yardWall(b, -5.72, 7.8, -5.72, zb, wy, mud, { ...wall, key: 'd' });
    yardWall(b, s * 5.7, zb + 0.2, x1, zb + 0.2, wy, mud, { ...wall, show: s > 0 ? -1 : 1, key: 'e' });
    bx(b, gx - 0.85, gx + 0.85, wy - 0.16, wy + 0.06, 7.38, 7.82, P.cedarBeam);
    bx(b, gx - 0.62, gx + 0.62, 0, 0.16, 7.3, 8.0, tint(stone, 0.03));

    // ---- the broad room
    const k = room(b, x0, x1, zb, zf, h, mud, { foot: 0.8, stone, show: ['+z', '-z'], parapet: 0.28, t: 0.5, key: 'broad', ...(open ? { open: 0.03, floor: tint(earth, 0.03), inside: tint(mud, 0.03) } : {}) });
    onFace(b, k, '+z', () => {
      door(b, dx, y, 0.95, 1.6, { lintel: P.cedarBeam, jamb: tint(stone, 0.02), jw: 0.2 });
      bx(b, dx - 0.6, dx + 0.6, y, y + 0.12, -0.3, 0.3, tint(stone, 0.04));
      beamEnds(b, x0 + s * 0.5, x1 - s * 0.5, h - 0.5, 0.95);
      holes(b, [[-s * 4.4, 1.75, 0.4, 0.35], [s * 1.4, 1.75, 0.4, 0.35]]);
      lampNiche(b, dx + s * 0.95, y + 0.9);
    });
    onFace(b, k, '-z', (u) => beamEnds(b, u(x0 + s * 0.6), u(x1 - s * 0.6), h - 0.5, 1.5));
    if (open) {
      const X0 = Math.min(x0, x1) + 0.52, X1 = Math.max(x0, x1) - 0.52, Z0 = zb + 0.52, Z1 = zf - 0.52, B = tint(stone, 0.03);
      bx(b, X0, X1, 0, 0.42, Z0, Z0 + 0.42, B);
      bx(b, X0, X0 + 0.42, 0, 0.42, Z0 + 0.42, Z1, B);
      bx(b, X1 - 0.42, X1, 0, 0.42, Z0 + 0.42, Z1, B);
      bx(b, X0 + 0.42, dx - 0.55, 0, 0.42, Z1 - 0.42, Z1, B);
      bx(b, dx + 0.55, X1 - 0.42, 0, 0.42, Z1 - 0.42, Z1, B);
      onPlane(b, '-z', Z1, (u) => flats(b, [[u(dx), 0.1, 1.0, 1.85]], SHADE, 0.02));
      bx(b, dx - 0.5, dx + 0.5, 0, 0.32, Z1 - 0.32, Z1, tint(stone, 0.05));
      bx(b, dx - 0.5, dx + 0.5, 0, 0.17, Z1 - 0.64, Z1 - 0.32, tint(stone, 0.05));
      const cx = (x0 + x1) / 2;
      b.cyl(0.32, 0.12, tint(stone, 0.04), { at: [cx, 0.03, -5.4], segs: 7, ...Q });
      b.cyl(0.11, h - 0.6, P.cedarBeam, { at: [cx, 0.15, -5.4], segs: 6, ...Q });
      // the main beam, and a few of the cross beams, left to show how the roof was carried
      bx(b, X0 - 0.2, X1 + 0.2, h - 0.62, h - 0.42, -5.5, -5.3, P.cedarBeam);
      for (const x of [X0 + 0.5, X0 + 1.4, X0 + 2.3]) bx(b, x - 0.07, x + 0.07, h - 0.42, h - 0.28, Z0 - 0.2, Z1 + 0.2, P.cedarBeam);
      for (const i of [0, 1, 2]) jar(b, [x1 - s * (1.25 + i * 0.1), 0.03, -6.6 + i * 0.75], 0.28, i % 2 ? P.terracotta : tint(P.mudBrickCanaan, 0.03), 1.15);
      quern(b, [cx - s * 1.8, 0.03, -5.0], 0.5);
      floors(b, [[cx - s * 3.2, cx - s * 1.4, -6.9, -5.9]], 0.06, P.reedMat);
    } else {
      // on the roof: a crop drying, a mat on poles, jars
      const up = oneOf(b, 'roof', ['crop', 'mat', 'crop', 'jars']);
      if (up === 'crop') drying(b, s * 0.4, -5.4, k.roof, 2.6, 2.4, oneOf(b, 'crop', [P.barleyField, 0x6d3b32, P.mosaicOchre]));
      if (up === 'mat') shelter(b, s * 0.2, s * 2.3, -7.2, -4.8, k.roof, 1.8);
      if (up !== 'mat') for (const i of [0, 1]) jar(b, [-s * (4.9 - i * 0.6), k.roof, -7.0 + i * 0.2], 0.24);
    }

    // ---- the kitchen, lower, across the yard
    const kz = size(b, 'kz', 0.6, 2.2, 1.4), kh = size(b, 'kh', 2.15, 2.5, 2.3);
    const c = room(b, s * 3.1, s * 5.9, -2.6, kz, kh, tint(mud, -0.02), { foot: 0.7, stone, show: [s > 0 ? '-x' : '+x', '+z'], parapet: 0.2, key: 'kitchen' });
    onFace(b, c, s > 0 ? '-x' : '+x', (u) => {
      door(b, u(-0.9), y, 0.8, 1.45, { jamb: tint(stone, 0.02), lintel: P.cedarBeam });
      beamEnds(b, u(-2.2), u(kz - 0.4), kh - 0.36, 0.95, 0.18);
    });
    if (maybe(b, 'fuel', 0.6)) for (let i = 0; i < 3; i++) b.log(0.13, 1.7, tint(P.wattle, i * 0.03 - 0.05), { at: [s * 4.5, c.roof, -1.4 + i * 0.28], axis: 'x', segs: 5, ...Q });

    // ---- the round granary on its base
    const sr = size(b, 'silo', 0.7, 0.95, 0.85), sx = s * 4.35, sz = -5.9;
    b.cyl(sr + 0.12, 0.35, tint(stone, -0.03), { at: [sx, y, sz], segs: 10, ...Q });
    b.lathe([[sr, 0.3], [sr * 0.97, 1.0], [sr * 0.78, 1.5], [sr * 0.35, 1.8], [0, 1.85]], tint(mud, 0.01), { at: [sx, y, sz], segs: 10, ...Q });
    const H = new Mesh();
    H.quad([sx - s * 0.2, y + 0.45, sz + sr + 0.01], [sx + s * 0.2, y + 0.45, sz + sr + 0.01], [sx + s * 0.2, y + 0.85, sz + sr + 0.01], [sx - s * 0.2, y + 0.85, sz + sr + 0.01]);
    H.add(b, SHADE);
    if (maybe(b, 'silo2', 0.35, false)) b.lathe([[0.6, 0], [0.58, 0.9], [0.4, 1.3], [0, 1.45]], tint(mud, -0.03), { at: [-s * 4.8, y, 0.3], segs: 9, ...Q });

    // ---- the yard: a stone slab to work on, a fire, water jars brought up from the spring
    const wx = -s * 2.6, wz = size(b, 'slab', 1.4, 3.6, 2.6);
    bx(b, wx - 0.75, wx + 0.75, y, y + 0.32, wz - 0.5, wz + 0.5, tint(stone, 0.04));
    quern(b, [wx + s * 1.3, y, wz + 0.2], 1.2);
    fire(b, [s * 1.4, y, 0.4], 0.34);
    const jars = b.variant ? 2 + Math.floor(trait(b, 'jars') * 3) : 3;
    for (let i = 0; i < jars; i++) jar(b, [-s * (4.95 - (i % 2) * 0.55), y, 5.6 - i * 0.5], 0.27, i % 2 ? P.terracotta : tint(P.mudBrickCanaan, 0.04), 1.1);
    if (maybe(b, 'yardmat', 0.5)) shelter(b, s * 2.6, s * 5.2, 3.6, 6.2, y, 1.9);

    b.deck(11.4, 10.6, y, { at: [0, 0, 2.2] });
    b.collider(8.6, 4.8, { at: [-s * 1.6, 0, -5.4] });
    b.collider(2.8, kz + 2.6, { at: [s * 4.5, 0, (kz - 2.6) / 2] });
    b.collider(3.2, 4.8, { at: [s * 4.3, 0, -5.4] });
    for (const q of [5.72, -5.72]) b.collider(0.4, 11, { at: [q, 0, 2.3] });
    b.collider(gx + 5.2, 0.4, { at: [(gx - 0.6 - 5.8) / 2, 0, 7.6] });
    b.collider(5.2 - gx, 0.4, { at: [(gx + 0.6 + 5.8) / 2, 0, 7.6] });
  },
};
