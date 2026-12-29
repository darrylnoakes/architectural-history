import { P, cisternHead, mix, tint, type BuildingDef } from '@ah/kit';
import { Q, SHADE, bed, block, bx, courtRoof, dado, door, fire, floors, hand, holes, jar, onPlane, oneOf, oven, paving, size, stoneSkin, table, trait, yardWall, type Rect, type Side } from './shared';

/** About AD 20: rooms on three sides of a small court with four columns, and a shop open to the street. */
export const colonyHouse: BuildingDef = {
  id: 'colony-house',
  name: 'House of the Roman colony',
  style: 'Roman',
  date: 'about AD 20',
  summary:
    'The city was destroyed in 146 BC and founded again as a Roman colony in 44 BC. Its builders had a quarry of ready-cut blocks in the ruins, and houses were pieced together from them. ' +
    'This one looks inward to a small court where four columns carry a roof that sheds its rain into a basin. ' +
    'The room on the street is a shop with a counter and an oven, let or run by the family.',
  materials: ['reused poros blocks', 'sun-dried mud brick', 'stucco', 'timber', 'roof tiles'],
  lookFor: [
    { label: 'Reused blocks', note: 'Squared stones of older buildings, of different sizes, set in the foot of the wall.', at: [-3.8, 0.7, 7.3] },
    { label: 'Court with a basin', note: 'The roof slopes inward on four columns and the rain falls into the basin below.', at: [1.4, 0.4, 0.1] },
    { label: 'Shop on the street', note: 'Food shops with ovens stood on the street east of the theatre at Corinth. Many animal bones lay in one of them.', at: [3.2, 1.2, 7.3] },
    { label: 'Painted walls', note: 'Open the house: the walls have a red or yellow band below and white plaster above.', at: [-1.4, 1.0, -5.4] },
  ],
  modelledOn:
    'Generic. The parts come from buildings east of the theatre at Corinth, dug by Charles Williams for the American School in the 1980s: cooking shops with ovens in one group, rooms with wall paintings in another higher up the slope, which the excavators link with worship. No one of them is a house of this plan. The court with four columns follows Roman houses elsewhere.',
  revisions: [
    { year: 80, note: 'Rebuilt after the earthquake of the 70s: the street front stands again in new stucco, with piers of brick on both sides of the shop. The damage to this house is assumed.' },
    { year: 400, note: 'After the earthquakes of the 300s the house has shrunk. The side rooms are a ruin, the columns are walled in and a hearth burns on the old floor. This is drawn from the general picture of late cities in Greece, not from one excavated house.' },
  ],
  build(b) {
    const s = hand(b), cut = b.cutaway, X = 5.45, zb = -7.35, zr = -3.2, za = 3.4, zf = 7.3, y80 = b.since(80), y400 = b.since(400);
    const plaster = oneOf(b, 'plaster', [P.stucco, mix(P.stucco, P.intonacoOchre, 0.35), mix(P.stucco, P.limewash, 0.5), mix(P.stucco, P.intonacoRose, 0.3)]), rough = mix(P.mudPlaster, P.stucco, 0.35), block0 = P.porosStone, tile = oneOf(b, 'tile', [P.romanTile, tint(P.romanTile, 0.04), mix(P.romanTile, P.terracotta, 0.4)]);
    const front = y80 ? tint(plaster, 0.02) : rough, Hr = size(b, 'hr', 3.6, 4.1, 3.9), Hf = size(b, 'hf', 3.2, 3.7, 3.5), wood = P.oak, floor = mix(P.mosaicWhite, P.earth, 0.35), low = 2.0;
    const red = oneOf(b, 'dado', [P.frescoRed, P.frescoOchre, 0x7a2f2a]), xw = -s * 2.5, xs = s * 0.6, roof = { system: 'laconian' as const, detail: 'low' as const, overhang: 0.25 };

    floors(b, [[-X, X, zr, zf]], 0.03, mix(P.earth, P.stucco, 0.35));
    // ---- the range at the back
    block(b, -X, X, 0, cut ? low : Hr, zb, zr, rough, { open: cut, t: 0.4, inside: P.limewash, floor });
    if (!cut) b.tileRoof(X * 2, zr - zb, 1.05, tile, { at: [0, Hr, (zb + zr) / 2], ...roof, wall: rough });
    onPlane(b, '-z', zb, (u) => {
      stoneSkin(b, -X + 0.05, X - 0.05, 0.02, 1.0, block0, { rough: 0.35, stone: 1.1, course: 0.5, off: 0.04, key: 'back' });
      if (!cut) holes(b, [[u(-3.6), 2.2, 0.45, 0.5], [u(0), 2.2, 0.45, 0.5], [u(3.6), 2.2, 0.45, 0.5]], wood);
    });
    onPlane(b, '+z', zr, (u) => { door(b, u(s * 1.4), 0.04, 1.5, 1.85, { jamb: block0, lintel: wood }); door(b, u(s * 4.4), 0.04, 0.85, 1.75, { leaf: wood }); });
    if (cut) {
      for (const x of [-s * 1.6, s * 3.4]) bx(b, x - 0.13, x + 0.13, 0.04, low, zb + 0.4, zr - 0.4, P.limewash);
      if (!y400) {
        dado(b, -s * 1.47, s * 3.27, zb + 0.4, zr - 0.4, 0.05, 0.95, red);
        dado(b, -s * 5.05, -s * 1.73, zb + 0.4, zr - 0.4, 0.05, 0.95, red === P.frescoOchre ? P.frescoRed : P.frescoOchre);
      }
      bed(b, -s * 1.3, s * 0.5, zb + 0.5, zb + 1.35, 0.05, 0x4f6b7a, s > 0 ? '-x' : '+x');
      if (!y400) bed(b, s * 2.3, s * 3.1, zb + 0.6, zb + 2.3, 0.05, 0x7a3b52, '-z');
      table(b, s * 1.3, -5.4, 0.8, 0.6, 0.05, 0.5);
      bed(b, -s * 4.95, -s * 4.0, zb + 0.6, zb + 2.4, 0.05, P.frescoOchre, '-z');
      for (let i = 0; i < 2; i++) jar(b, [s * 4.5, 0.05, zb + 1 + i * 0.8], 0.27, P.terracotta, 1.35);
    }

    // ---- the rooms down the side
    const side: Side = s > 0 ? '+x' : '-x';
    if (y400) {
      yardWall(b, -s * 5.25, zr, -s * 5.25, za, 1.5, rough, { foot: 0.8, stone: block0, t: 0.4, key: 'ra' });
      yardWall(b, xw, 0.9, xw, za, 1.0, rough, { foot: 0.7, stone: block0, t: 0.4, key: 'rb' });
      for (let i = 0; i < 6; i++) b.blob(0.22 + (i % 3) * 0.08, i % 2 ? block0 : P.rubble, { at: [-s * (3.2 + (i % 3) * 0.75), 0.12, -2.0 + i * 0.85], detail: 0, stretch: [1.2, 0.7, 1], ...Q });
      b.tree(0.8, { at: [-s * 4.4, 0, 1.2], kind: 'bush', color: P.oliveLeaf });
    } else {
      block(b, -s * X, xw, 0, cut ? low : 2.7, zr + 0.02, za, rough, { open: cut, t: 0.35, inside: P.limewash, floor });
      if (!cut) b.tileRoof(X - 2.5, za - zr, 0.8, tile, { at: [(-s * X + xw) / 2, 2.7, (za + zr) / 2], form: 'shed', high: s > 0 ? '-x' : '+x', ...roof, overhang: 0.15, wall: rough });
      onPlane(b, side, xw, (u) => { door(b, u(-1.6), 0.04, 0.85, 1.8, { leaf: wood }); door(b, u(1.9), 0.04, 0.85, 1.8); });
      if (cut) {
        bx(b, -s * 5.1, xw - s * 0.35, 0.04, low, 0.1, 0.32, P.limewash);
        oven(b, [-s * 4.6, 0.04, 2.4], s * Math.PI / 2, 0.42, P.brickOrange);
        table(b, -s * 4.5, -1.6, 0.6, 1.5, 0.04);
      }
    }

    // ---- the court: four columns, a roof that slopes in, a basin
    const cw = s * (X - 0.35), xm = (xw + cw) / 2, hw = 1.65, hz = 1.35, zc = 0.1;
    bx(b, cw, s * X, 0, 2.95, zr, za, rough);
    paving(b, xw, cw, zr + 0.05, za - 0.05, 0.045, y400 ? tint(block0, -0.07) : tint(block0, 0.02), 0.9);
    for (const e of [1, -1]) for (const f of [1, -1]) b.orderColumn(0.17, 2.25, y400 ? tint(P.stucco, -0.06) : P.stucco, { order: 'doric', detail: 'low', at: [xm + e * hw, 0.05, zc + f * hz], ...Q });
    for (const f of [1, -1]) { bx(b, xm - hw - 0.2, xm + hw + 0.2, 2.3, 2.5, zc + f * hz - 0.12, zc + f * hz + 0.12, wood); bx(b, xm + f * hw - 0.12, xm + f * hw + 0.12, 2.3, 2.5, zc - hz, zc + hz, wood); }
    const skip: Side[] = y400 ? [s > 0 ? '-x' : '+x', '+z'] : cut ? ['+z', '-z'] : [];
    courtRoof(b, [xw, cw, zr, za], [xm - hw + 0.25, xm + hw - 0.25, zc - hz + 0.25, zc + hz - 0.25], 3.0, 2.5, tile, skip);
    for (const f of [1, -1]) { bx(b, xm - 0.95, xm + 0.95, 0.05, 0.24, zc + f * 0.65 - 0.1, zc + f * 0.65 + 0.1, P.marble); bx(b, xm + f * 0.95 - 0.1, xm + f * 0.95 + 0.1, 0.05, 0.24, zc - 0.65, zc + 0.65, P.marble); }
    if (y400) floors(b, [[xm - 0.85, xm + 0.85, zc - 0.55, zc + 0.55]], 0.2, P.earth);
    else b.box(1.7, 0.02, 1.1, P.water, { at: [xm, 0.14, zc], mat: 'glass', ...Q });
    if (!y400) cisternHead(b, [cw - s * 0.65, 0.05, za - 0.8], 0, { r: 0.3, h: 0.6, color: block0, trough: false });

    // ---- the front: a passage from the street, and the shop
    const sx0 = xs + s * 0.4, sx1 = s * (X - 0.4), Lf = cut ? low : Hf, zi = za + 0.35, pass = -s * 1.0;
    // the walls: back, sides and front, with the opening of the shop and the door of the house
    bx(b, -s * X, xw, 0, Lf, za + 0.02, zf, front); // the side room behind the front wall stays closed
    bx(b, sx0, s * X, 0, Lf, za, zi, rough);
    bx(b, xs - s * 0.05, sx0, 0, Lf, za, zf, front);
    bx(b, sx1, s * X, 0, Lf, za, zf, front);
    bx(b, xw, pass - s * 0.6, 0, Lf, zf - 0.35, zf, front);
    bx(b, pass + s * 0.6, xs, 0, Lf, zf - 0.35, zf, front);
    if (!cut) {
      bx(b, pass - 0.6, pass + 0.6, 2.2, Lf, zf - 0.35, zf, front);
      bx(b, sx0, sx1, 2.5, Lf, zf - 0.35, zf, front);
      bx(b, sx0 - s * 0.15, sx1 + s * 0.15, 2.35, 2.55, zf - 0.4, zf + 0.04, wood);
      b.tileRoof(X * 2, zf - za, 0.95, tile, { at: [0, Hf, (za + zf) / 2], ...roof, wall: front });
    }
    floors(b, [[Math.min(sx0, sx1), Math.max(sx0, sx1), zi, zf]], 0.05, mix(P.earth, P.stucco, 0.3));
    onPlane(b, '+z', zf - 0.2, () => door(b, pass, 0.02, 1.1, cut ? 1.85 : 2.05, { leaf: wood, jamb: block0, jw: 0.18, out: 0.26 }));
    onPlane(b, '+z', zf, () => {
      const lay = { rough: 0.35, stone: 1.0, course: 0.45, off: 0.04 }, p = [-s * X, pass - s * 0.78];
      stoneSkin(b, Math.min(...p) + 0.04, Math.max(...p) - 0.04, 0.02, 0.95, block0, { ...lay, key: 'fa' });
      if (!cut) holes(b, [[-s * 4.0, 2.3, 0.5, 0.45]], wood);
    });
    // in the shop: the counter with its sunk jars, an oven at the back, shelves
    const mx = (sx0 + sx1) / 2;
    if (!y400) {
      bx(b, sx1 - s * 2.6, sx1, 0.05, 0.95, zf - 1.25, zf - 0.6, block0);
      b.box(2.6, 0.02, 0.65, P.marble, { at: [sx1 - s * 1.3, 0.955, zf - 0.925], ...Q });
      for (const k of [0.7, 1.9]) b.cyl(0.2, 0.03, SHADE, { at: [sx1 - s * k, 0.965, zf - 0.925], segs: 8, ...Q });
      oven(b, [sx0 + s * 0.75, 0.05, zi + 0.65], 0, 0.55, P.brickOrange);
      for (const y of [1.0, 1.5]) bx(b, sx1 - s * 1.8, sx1 - s * 0.1, y, y + 0.05, zi, zi + 0.3, wood);
      for (let i = 0; i < 3; i++) jar(b, [sx1 - s * (0.4 + i * 0.55), 1.05, zi + 0.16], 0.12, i % 2 ? 0xb0603a : P.terracotta);
      jar(b, [sx1 - s * 0.5, 0.05, zi + 0.9], 0.26, P.terracotta, 1.3);
    }
    // ---- later changes
    if (y80 && !y400) for (const x of [xs + s * 0.18, sx1 + s * 0.2]) {
      bx(b, x - 0.24, x + 0.24, 0, Math.min(2.35, Lf), zf - 0.02, zf + 0.06, P.brickRed);
      b.group({ at: [x, 0, zf + 0.06] }, () => stoneSkin(b, -0.23, 0.23, 0.03, Math.min(2.3, Lf - 0.03), tint(P.brickRed, 0.06), { stone: 0.3, course: 0.26, rough: 0.2, off: 0.012, key: 'bk' }));
    }
    if (y400) {
      // the shop is walled up but for a small door; low walls between the columns; a fire on the paving
      b.group({ at: [0, 0, zf - 0.12] }, () => {
        const h = Math.min(2.4, Lf), a = Math.min(sx0, sx1), c = Math.max(sx0, sx1);
        bx(b, a, c, 0, h, -0.3, 0, P.rubble);
        stoneSkin(b, a + 0.03, c - 0.03, 0.03, h - 0.03, block0, { stone: 0.7, course: 0.42, key: 'shut' });
        door(b, mx, 0, 0.85, 1.75, { leaf: P.oakSilver });
      });
      for (const [x0, x1, z0, z1] of [[xm - hw, xm + hw, zc - hz - 0.14, zc - hz + 0.14], [xm + s * hw - 0.14, xm + s * hw + 0.14, zc - hz, zc + hz]] as Rect[]) bx(b, x0, x1, 0.05, 1.7 + trait(b, 'wall') * 0.3, z0, z1, P.rubble);
      fire(b, [xm - s * 0.3, 0.05, za - 0.85], 0.34);
      jar(b, [xm + s * 0.8, 0.05, za - 0.7], 0.26, P.terracotta, 1.2);
    }
    b.collider(X * 2, zr - zb, { at: [0, 0, (zr + zb) / 2] });
    b.collider(X - 2.5, zf - zr, { at: [(-s * X + xw) / 2, 0, (zf + zr) / 2] });
    b.collider(Math.abs(s * X - xs), zf - za, { at: [(s * X + xs) / 2, 0, (za + zf) / 2] });
    b.collider(0.4, za - zr, { at: [s * (X - 0.2), 0, (za + zr) / 2] });
    b.collider(Math.abs(xs - xw), 0.4, { at: [(xw + xs) / 2, 0, zf - 0.2] });
  },
};
