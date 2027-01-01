import { P, cisternHead, citrusTree, mix, tint, type BuildingDef } from '@ah/kit';
import { bed, block, bx, door, flats, floors, hand, jar, maybe, onPlane, oneOf, paving, shuttered, size, table, trait, washing, yardWall, type Rect } from './shared';

/** About 1850: two storeys, three bays, pilasters, a marble balcony and a tiled roof with a row of antefixes. */
export const neoclassicalHouse: BuildingDef = {
  id: 'neoclassical-house',
  name: 'Tiled house with a face to the street',
  style: 'Greek neoclassical',
  date: 'about 1850',
  summary:
    'After independence the new state laid out its towns with straight streets, and the house turned round to face them. ' +
    'It borrows the grammar of the public buildings in Athens for a family of shopkeepers: a front the same on both sides of the door, pilasters at the corners, a balcony in the middle. ' +
    'Behind the plaster the walls are still rubble with timber ties, and the kitchen, the cistern and the lemon tree are in the yard.',
  materials: ['rubble with timber ties', 'coloured plaster', 'marble', 'cast iron', 'pine', 'roof tiles'],
  lookFor: [
    { label: 'Antefixes', note: 'Upright clay palm leaves along the edge of the roof. They copy the ends of the cover tiles on ancient temples.', at: [2.4, 6.85, 7.2] },
    { label: 'Balcony', note: 'A marble slab on carved brackets, with a rail of cast iron, over the street door.', at: [0, 4.4, 7.7] },
    { label: 'Corner pilasters', note: 'Flat pillars in plaster. They carry nothing, but give the front a frame.', at: [5.05, 3.0, 6.9] },
    { label: 'Yard behind', note: 'Kitchen, cistern and lemon tree: the working half of the house has no show front.', at: [-3.2, 1.6, -5.6] },
  ],
  modelledOn:
    'Generic, after streets of the kind that survive in Nafplio, Argos and Aigio, built between about 1840 and 1910. It copies no single house. The plan with a hall through the middle and two rooms on each side is common; the furniture is assumed.',
  influences: ['munich-athens'],
  revisions: [
    { year: 1886, note: 'The rear roof has flat Marseilles tiles, pressed by machine and hooked to each other. No record was found of when such tiles first reached Corinth. The year, and their place at the back of this house, are assumed.' },
  ],
  build(b) {
    const s = hand(b), cut = b.cutaway, X = 5.2, zb = -2.9, zm = 0.1, zf = 6.9, F = 0.45, H1 = 3.7, H2 = size(b, 'h', 6.5, 6.9, 6.7), Hw = cut ? 5.5 : H2;
    const wall = oneOf(b, 'wall', [mix(P.intonacoOchre, P.limewash, 0.3), mix(P.intonacoRose, P.limewash, 0.2), P.intonacoCream, mix(P.intonacoOchre, P.intonacoRose, 0.5), mix(P.intonacoCream, P.limewash, 0.5)]), trim = P.stucco, green = oneOf(b, 'green', [P.shutterGreen, P.shutterGreen, 0x6b5a44, 0x6f8894]), tile = oneOf(b, 'tile', [P.coppi, mix(P.coppi, P.terracotta, 0.4), tint(P.coppi, 0.03)]), plain = tint(mix(wall, P.limewash, 0.35), -0.01), pine = P.pine;

    // ---- the main house, two storeys on a plinth
    bx(b, -X - 0.05, X + 0.05, 0, F, zm, zf + 0.05, P.porosStone);
    block(b, -X, X, F, H1, zm, zf, wall);
    block(b, -X, X, H1, Hw, zm, zf, wall, { open: cut, t: 0.4, inside: P.limewash, floor: pine });
    onPlane(b, '+z', zf, (u) => {
      const w1: Rect[] = [[-3.2, F + 0.75, 1.0, 1.75], [3.2, F + 0.75, 1.0, 1.75]], w2: Rect[] = [[-3.2, H1 + 0.75, 1.0, 1.7], [3.2, H1 + 0.75, 1.0, 1.7]];
      shuttered(b, w1.map(([a, v, w, h]): Rect => [u(a), v, w, h]), green, trim, { shut: maybe(b, 'shut', 0.4, false) ? [0] : [] });
      shuttered(b, cut ? w2.map(([a, v, w]): Rect => [u(a), v, w, Hw - v - 0.12]) : w2, green, trim, { shut: maybe(b, 'shut2', 0.4, false) ? [1] : [] });
      // street door with its fanlight, balcony door above
      door(b, 0, 0.15, 1.25, 2.2, { leaf: oneOf(b, 'leaf', [P.oakDark, 0x4a5a48, 0x6b3b2c]), jamb: P.marble, jw: 0.2 });
      flats(b, [[0, 2.55, 1.25, 0.45]], P.windowDark, 0.05);
      flats(b, [[0, 2.55, 0.05, 0.45], [-0.35, 2.55, 0.04, 0.45], [0.35, 2.55, 0.04, 0.45]], P.castIron, 0.06);
      shuttered(b, [[0, H1 + 0.05, 1.05, cut ? Hw - H1 - 0.17 : 2.35]], green, trim);
      // the band between the storeys, the pilasters with their capitals, the cornice
      bx(b, -X - 0.06, X + 0.06, H1 - 0.22, H1 - 0.04, -0.1, 0.1, trim);
      for (const f of [1, -1]) {
        const a = Math.min(f * X, f * (X - 0.5)), c = Math.max(f * X, f * (X - 0.5)), e = f * 0.06;
        for (const [y0, y1] of [[F, H1 - 0.22], [H1 - 0.04, cut ? Hw : H2 - 0.45]]) bx(b, a + (f > 0 ? 0 : e), c + (f > 0 ? e : 0), y0, y1, -0.1, 0.09, trim);
        for (const y of cut ? [H1 - 0.4] : [H1 - 0.4, H2 - 0.62]) bx(b, a - 0.05, c + 0.05, y, y + 0.17, -0.1, 0.14, trim);
      }
      if (!cut) { bx(b, -X - 0.08, X + 0.08, H2 - 0.45, H2 - 0.18, -0.12, 0.1, trim); bx(b, -X - 0.14, X + 0.14, H2 - 0.18, H2, -0.12, 0.22, trim); }
    });
    bx(b, -0.85, 0.85, 0, 0.15, zf, zf + 0.35, P.marble);
    b.ironBalcony(2.3, 0.85, P.castIron, { at: [0, H1 - 0.04, zf], slab: P.marble, spacing: 0.2, brackets: 2, railH: 0.95 });
    b.light([0, 2.8, zf + 0.4], 2.2);
    if (!cut) {
      b.tileRoof(X * 2, zf - zm, 1.35, tile, { at: [0, H2, (zm + zf) / 2], form: 'hip', system: 'corinthian', detail: 'low', overhang: 0.3, antefixes: ['+z'], antefix: mix(P.corinthTile, P.stucco, 0.4) });
      bx(b, s * 2.9 - 0.3, s * 2.9 + 0.3, H2 + 0.3, H2 + 1.75, 1.9, 2.4, plain);
    }

    // ---- the back of the house, lower and plain
    const late = b.since(1886), Hb = 5.3;
    block(b, -X, X, 0, Hb, zb, zm, plain);
    b.tileRoof(X * 2, zm - zb, 0.95, late ? P.marseillesTile : tile, { at: [0, Hb, (zb + zm) / 2], form: 'shed', high: '+z', system: late ? 'corinthian' : 'laconian', detail: 'low', overhang: 0.22, wall: plain, ...(late ? { cover: tint(P.marseillesTile, 0.015) } : {}) });
    onPlane(b, '-z', zb, (u) => {
      shuttered(b, [[u(-3.4), 3.3, 0.8, 1.2], [u(0), 3.3, 0.8, 1.2], [u(3.4), 3.3, 0.8, 1.2], [u(s * 3.2), 1.0, 0.8, 1.2]], green, trim, { shut: [Math.floor(trait(b, 'rear') * 3)] });
      door(b, u(-s * 0.4), 0.05, 0.95, 2.05, { leaf: P.oakDark });
    });

    if (cut) {
      // the upper floor: a hall through the middle, two rooms on each side
      const y = H1 + 0.05, z0 = zm + 0.4, z1 = zf - 0.4, zc = 3.3;
      for (const f of [1, -1]) {
        bx(b, f * 1.35 - 0.08, f * 1.35 + 0.08, y, Hw, z0, 1.2, P.limewash);
        bx(b, f * 1.35 - 0.08, f * 1.35 + 0.08, y, Hw, 2.1, 4.6, P.limewash);
        bx(b, f * 1.35 - 0.08, f * 1.35 + 0.08, y, Hw, 5.5, z1, P.limewash);
        bx(b, Math.min(f * 1.4, f * 4.8), Math.max(f * 1.4, f * 4.8), y, Hw, zc - 0.08, zc + 0.08, P.limewash);
      }
      b.loose(() => { floors(b, [[-0.6, 0.6, 3.0, 6.3]], y + 0.03, 0x8a3f35); });
      for (let i = 0; i < 5; i++) bx(b, -s * 1.2, -s * 0.3, y, y + 0.02, z0 + 0.1 + i * 0.3, z0 + 0.36 + i * 0.3, tint(P.oakDark, -0.02 * (5 - i)));
      // the best room, a dining room, two bedrooms
      b.loose(() => { floors(b, [[s * 1.8, s * 4.4, 3.9, 6.1]], y + 0.03, 0x6d7f8e); });
      bed(b, s * 4.05, s * 4.75, 3.9, 5.9, y, 0x9a4a3a, '-z', P.oakDark);
      table(b, s * 2.8, 5.0, 1.0, 0.7, y, 0.6, P.oakDark);
      b.loose(() => { bx(b, s * 1.6, s * 3.2, y, y + 0.95, zc + 0.12, zc + 0.5, P.oakDark); });
      table(b, -s * 3.1, 5.0, 1.7, 1.0, y, 0.74, P.oakDark);
      b.loose(() => { for (const k of [-0.55, 0.55]) for (const e of [-0.8, 0.8]) bx(b, -s * 3.1 + k - 0.18, -s * 3.1 + k + 0.18, y, y + 0.45, 5.0 + e - 0.18, 5.0 + e + 0.18, pine); });
      for (const f of [1, -1]) { bed(b, f * 3.6, f * 4.75, z0 + 0.1, z0 + 2.1, y, f > 0 ? 0xe6dcc6 : 0x5f7f8c, '-z', P.oakDark); b.loose(() => { bx(b, f * 1.5, f * 2.4, y, y + 0.9, z0 + 0.05, z0 + 0.5, pine); }); }
    }

    // ---- the yard: kitchen, cistern, lemon tree
    const kx = -s * X, w = { foot: 0.5, t: 0.35 };
    paving(b, -5.3, 5.3, -7.7, zb, 0.035, tint(P.porosStone, -0.04), 1.4);
    block(b, kx, -s * 2.2, 0, 2.4, -7.6, zb - 1.4, plain);
    b.tileRoof(X - 2.2, 7.6 + zb - 1.4, 0.6, tile, { at: [(kx - s * 2.2) / 2, 2.4, (-7.6 + zb - 1.4) / 2], form: 'shed', high: s > 0 ? '-x' : '+x', system: 'laconian', detail: 'low', overhang: 0.12, wall: plain });
    onPlane(b, s > 0 ? '+x' : '-x', s > 0 ? -2.2 : 2.2, (u) => { door(b, u(-5.1), 0.04, 0.85, 1.85, { leaf: green }); flats(b, [[u(-6.6), 1.1, 0.6, 0.7]], P.windowDark, 0.05); });
    bx(b, kx + s * 0.3, kx + s * 0.8, 2.6, 3.7, -7.2, -6.7, plain);
    yardWall(b, -s * 2.2, -7.6, s * 5.3, -7.6, 1.9, plain, { ...w, key: 'yb' });
    for (const f of [1, -1]) yardWall(b, f * 5.15, zb, f * 5.15, f * s > 0 ? -7.7 : zb - 1.4, 1.9, plain, { ...w, key: `y${f}` });
    citrusTree(b, 2.9, [s * 3.6, 0.03, -6.1], { fruit: 0xe8c83a });
    cisternHead(b, [s * 1.0, 0.03, -6.6], 0, { r: 0.42, h: 0.7, color: P.marble, trough: false, lid: true });
    if (maybe(b, 'wash', 0.6)) washing(b, [-s * 1.6, 1.95, -4.6], [s * 2.2, 1.95, -4.4], [0xf0ead8, 0x9a4a3a, 0x5f7f8c, 0xe6dcc6], 'w', 1.9);
    jar(b, [s * 4.6, 0.03, -3.4], 0.25, P.terracotta);
    b.collider(X * 2, zf - zb, { at: [0, 0, (zf + zb) / 2] });
    b.collider(X - 2.2, 3.3, { at: [(kx - s * 2.2) / 2, 0, -5.95] });
    b.collider(7.5, 0.4, { at: [s * 1.55, 0, -7.6] });
    for (const f of [1, -1]) b.collider(0.4, 4.8, { at: [f * 5.15, 0, -5.3] });
  },
};
