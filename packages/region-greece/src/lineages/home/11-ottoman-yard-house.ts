import { P, cisternHead, citrusTree, donkey, mix, tint, type BuildingDef } from '@ah/kit';
import { bed, block, bx, door, fire, flight, floors, hand, holes, jar, maybe, onPlane, oneOf, post, railing, shelter, shuttered, size, stoneSkin, table, trait, trodden, washing, yardWall, type Rect } from './shared';

/** About 1680: a long house of two storeys at the back of a walled garden, animals below, a gallery above. */
export const ottomanYardHouse: BuildingDef = {
  id: 'ottoman-yard-house',
  name: 'Long house in a garden',
  style: 'Ottoman period',
  date: 'about 1680',
  summary:
    'Travellers from 1676 on did not find a city at Corinth but clusters of houses, spread among cornfields and gardens of orange and lemon. ' +
    'Each house stood in its own walled ground. The animals, the oil and the tools were kept below, behind a wall with few openings, and the family lived above, reached by an outside stair and an open gallery. ' +
    'Christian and Muslim households probably lived in much the same kind of house.',
  materials: ['rubble in lime', 'limewash', 'oak and pine', 'curved roof tiles'],
  lookFor: [
    { label: 'Gallery', note: 'The hayat, an open wooden gallery along the upper floor, was the summer living room.', at: [1.0, 3.5, -0.3] },
    { label: 'Blind ground floor', note: 'A door and small slits only. It is a stable and a store.', at: [-1.2, 1.4, -1.75] },
    { label: 'Garden wall', note: 'It keeps goats out as much as strangers. The well inside waters the trees.', at: [-3.6, 1.2, 7.35] },
    { label: 'Vine on poles', note: 'Shade over the way to the door, and grapes in September.', at: [-2.9, 2.3, 3.0] },
  ],
  modelledOn:
    'Generic. George Wheler, here in 1676, saw houses in groups of ten to twenty among orange and lemon gardens. William Leake counted about 200 Greek and 100 Turkish houses in 1806 and names orange, fig, almond and cypress trees. No plan of a house of this date in the old town was found. The plan is taken from the later long houses of the Peloponnese, with animals below and rooms above, and the gallery from Ottoman houses in general.',
  build(b) {
    const s = hand(b), cut = b.cutaway, X = 5.1, zb = -7.2, zr = -1.9, zg = -0.2, H1 = 2.55, H2 = size(b, 'h', 4.9, 5.3, 5.1), Hw = cut ? 4.25 : H2;
    const lime = oneOf(b, 'lime', [P.limewash, mix(P.limewash, P.intonacoOchre, 0.4), mix(P.limewash, P.intonacoRose, 0.25), P.limewash]), stone = oneOf(b, 'stone', [P.rubble, mix(P.rubble, P.porosStone, 0.45), P.fieldStone]), wood = oneOf(b, 'wood', [P.oak, P.oakDark, P.oakSilver]), tile = oneOf(b, 'tile', [P.coppi, tint(P.coppi, 0.035), mix(P.coppi, P.terracotta, 0.35)]), pine = P.pine;

    // ---- the house: rubble below, limewashed above
    block(b, -X, X, 0, H1, zb, zr, tint(stone, -0.06));
    block(b, -X, X, H1, Hw, zb, zr, lime, { open: cut, t: 0.4, inside: P.limewash, floor: pine });
    onPlane(b, '+z', zr, (u) => {
      stoneSkin(b, -X + 0.03, X - 0.03, 0.03, H1 - 0.03, stone, { stone: 1.0, course: 0.5, key: 'f' });
      door(b, u(-s * 1.2), 0, 1.4, 1.9, { leaf: P.oakDark, jamb: P.porosStone, jw: 0.2 });
      holes(b, [[u(s * 1.6), 1.5, 0.22, 0.6], [u(s * 3.8), 1.5, 0.22, 0.6]], P.porosStone);
      for (const x of [-3.0, 1.7]) door(b, u(s * x), H1 + 0.06, 0.95, cut ? 1.62 : 1.85, { leaf: wood });
      holes(b, [[u(-s * 0.6), H1 + 0.75, 0.75, 0.85], [u(s * 3.6), H1 + 0.75, 0.75, 0.85]], wood);
    });
    onPlane(b, '-z', zb, (u) => {
      stoneSkin(b, -X + 0.03, X - 0.03, 0.03, 1.7, stone, { stone: 1.1, course: 0.55, key: 'r' });
      shuttered(b, [[u(-3.2), H1 + 0.75, 0.75, 0.85], [u(0.2), H1 + 0.75, 0.75, 0.85], [u(3.4), H1 + 0.75, 0.75, 0.85]], wood, wood, { pane: 0x3d342c, shut: [oneOf(b, 'shut', [0, 1, 2])] });
    });
    for (const f of [1, -1] as const) onPlane(b, f > 0 ? '+x' : '-x', f * X, (u) => { stoneSkin(b, Math.min(u(zb), u(zr)) + 0.03, Math.max(u(zb), u(zr)) - 0.03, 0.03, 1.7, stone, { stone: 1.1, course: 0.55, key: `s${f}` }); });

    // ---- the gallery on posts, its stair, the roof over all
    bx(b, -X, X, H1 - 0.18, H1, zr, zg + 0.1, pine);
    for (const x of [-X + 0.12, -X / 3, X / 3, X - 0.12]) {
      post(b, x, zg, 0, H1 - 0.18, 0.11, wood);
      bx(b, x - 0.08, x + 0.08, H1, H2 - 0.1, zg - 0.08, zg + 0.08, wood);
    }
    bx(b, -X, X, H2 - 0.14, H2, zg - 0.09, zg + 0.09, wood);
    const sx = -s * X, gap = -s * (X - 1.15);
    railing(b, [gap, zg + 0.02], [s * X, zg + 0.02], H1, 0.9, wood, 0.26, 0.06);
    for (const f of [1, -1]) railing(b, [f * (X - 0.04), zr], [f * (X - 0.04), zg], H1, 0.9, wood, 0.26, 0.06);
    // up beside the gallery from the garden
    flight(b, 1.0, H1, 3.2, 11, mix(stone, P.porosStone, 0.4), [sx + s * 0.58, 0, zg + 3.3]);
    railing(b, [gap + s * 0.02, zg + 0.1], [gap + s * 0.02, zg + 0.9], H1 - 0.3, 0.9, wood, 0.26, 0.06);
    const D = zg - zb + 0.1;
    if (!cut) b.tileRoof(X * 2, D, 1.55, tile, { at: [0, H2, (zb + zg + 0.1) / 2], form: 'hip', system: 'laconian', detail: 'low', overhang: 0.42 });
    else for (const x of [-3.4, 0, 3.4]) b.beam([x, Hw + 0.02, zr], [x, H2 - 0.02, zg], 0.1, 0.12, wood);
    // the smoke hole and chimney
    if (!cut) { bx(b, s * 2.5 - 0.35, s * 2.5 + 0.35, H2, H2 + 1.75, zb + 0.05, zb + 0.65, lime); bx(b, s * 2.5 - 0.42, s * 2.5 + 0.42, H2 + 1.75, H2 + 1.85, zb - 0.02, zb + 0.72, tile); }

    if (cut) {
      const y = H1 + 0.05;
      bx(b, -s * 0.3 - 0.1, -s * 0.3 + 0.1, y, Hw, zb + 0.4, zr - 0.4, P.limewash);
      // the winter room with its hearth, and the room with a low divan round it
      bx(b, s * 2.5 - 0.65, s * 2.5 + 0.65, y, y + 1.35, zb + 0.4, zb + 0.8, P.limewash);
      fire(b, [s * 2.5, y, zb + 1.15], 0.3);
      bed(b, s * 4.0, s * 4.65, zb + 0.9, zr - 1.0, y, 0x8a3f35, '-z', pine);
      b.loose(() => { floors(b, [[s * 1.0, s * 3.4, -5.2, -3.4]], y + 0.03, 0x9a4a3a); });
      b.loose(() => { floors(b, [[s * 1.2, s * 3.2, -5.0, -3.6]], y + 0.045, 0xc9a35c); });
      const c: Rect[] = [[-s * 4.65, -s * 3.95, zb + 0.45, zr - 1.6], [-s * 3.95, -s * 0.5, zb + 0.45, zb + 1.1]];
      for (const r of c) { bx(b, r[0], r[1], y, y + 0.32, r[2], r[3], pine); b.loose(() => { floors(b, [r], y + 0.36, 0x4f6b5a); }); }
      table(b, -s * 2.2, -4.6, 0.8, 0.8, y, 0.35, P.oakDark);
      jar(b, [-s * 0.8, y, zr - 0.8], 0.24, P.terracotta);
    }

    // ---- the garden
    const gx = s * 1.3, w = { foot: 0.0, t: 0.42, lay: { stone: 1.0, course: 0.43 } }, wc = mix(stone, P.limewash, 0.15);
    trodden(b, 0, 2.2, 4.8, 2.6, 0.025, mix(P.earth, P.terraRossa, 0.25), 14);
    floors(b, [[gx - 0.6, gx + 0.6, 4.2, 7.5]], 0.035, mix(P.earth, P.terraRossa, 0.15));
    yardWall(b, -5.7, 7.4, gx - 0.75, 7.4, 1.7, wc, { ...w, foot: 1.3, stone, show: -1, key: 'ga' });
    yardWall(b, gx + 0.75, 7.4, 5.7, 7.4, 1.7, wc, { ...w, foot: 1.3, stone, show: -1, key: 'gb' });
    for (const f of [1, -1]) yardWall(b, f * 5.6, zr, f * 5.6, 7.6, 1.55, wc, { ...w, foot: 1.0, stone, key: `g${f}` });
    for (const f of [1, -1]) bx(b, f * 5.6 - 0.2, f * 5.6 + 0.2, 0, 1.5, zr - 0.35, zr, wc);
    for (const f of [1, -1]) bx(b, gx + f * 0.75 - 0.2, gx + f * 0.75 + 0.2, 0, 2.15, 7.18, 7.62, P.limewash);
    bx(b, gx - 1.05, gx + 1.05, 2.15, 2.3, 7.1, 7.7, wood);
    b.tileRoof(2.2, 0.55, 0.22, tile, { at: [gx, 2.3, 7.4], detail: 'low', overhang: 0.08, wall: false });
    b.group({ at: [gx - 0.55, 0, 7.4], rotY: 1.1 }, () => bx(b, 0, 1.05, 0.05, 1.95, -0.04, 0.04, P.oakDark));
    // trees: oranges, and a fig or an almond
    citrusTree(b, 3.0, [s * 4.1, 0, 5.4], { fruit: 0xe08a2c });
    if (maybe(b, 'second', 0.7)) b.tree(3.4, { at: [-s * 4.0, 0, 5.8], kind: 'round', color: oneOf(b, 'leaf', [P.oliveLeaf, 0x5f7a3a, 0x7d8f58]) });
    cisternHead(b, [s * 3.5, 0.03, 2.1], 0, { r: 0.5, h: 0.65, color: P.porosStone, trough: true });
    shelter(b, -s * 3.4, -s * 0.6, 1.7, 4.6, 0, 2.15, P.vineLeaf, true);
    if (trait(b, 'donkey') < 0.6 || !b.variant) donkey(b, [s * 1.9, 0, 0.9], s * 1.9, { panniers: true });
    if (maybe(b, 'wash', 0.5, false)) washing(b, [s * 0.4, 1.9, 5.6], [s * 3.0, 1.9, 6.4], [0xe6dcc6, 0x8a3f35, 0x4f6b7a], 'w', 1.9);
    b.collider(X * 2, zr - zb, { at: [0, 0, (zr + zb) / 2] });
    b.collider(1.0, 3.2, { at: [sx + s * 0.58, 0, zg + 1.7] });
    b.collider(gx - 0.75 + 5.7, 0.4, { at: [(gx - 6.45) / 2, 0, 7.4] });
    b.collider(5.7 - gx - 0.75, 0.4, { at: [(gx + 6.45) / 2, 0, 7.4] });
    for (const f of [1, -1]) b.collider(0.4, 9.3, { at: [f * 5.6, 0, 2.85] });
  },
};
