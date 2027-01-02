import { P, cisternHead, mix, tint, type BuildingDef } from '@ah/kit';
import { Q, bed, block, bx, dado, door, fire, floors, hand, holes, jar, maybe, onPlane, oneOf, paving, post, size, stoneSkin, table, trait } from './shared';

/** About 480 BC: a two-storey range behind a porch, a court open to the sun, and a dining room at the street corner. */
export const courtAndPorchHouse: BuildingDef = {
  id: 'court-and-porch-house',
  name: 'House with a court and a porch',
  style: 'Classical',
  date: 'about 480 BC',
  summary:
    'From the street there is a blank wall and one door. Inside is a paved court with a well and a small altar, open to the sun. ' +
    'Behind it runs a deep porch, the pastas, which joins the rooms and shades them in summer. The living rooms are at the back and a stair leads to more above. ' +
    'Guests were received in a dining room by the street, the andron, so that they saw little of the household.',
  materials: ['sun-dried mud brick', 'poros stone', 'lime plaster', 'timber', 'curved roof tiles'],
  lookFor: [
    { label: 'Court open to the south', note: 'The court lay in the south or the middle of the plot where it could, so that the low winter sun reached the rooms behind.', at: [-0.6, 0.6, 1.5] },
    { label: 'Pastas', note: 'The porch across the back of the court. Three wooden posts carry its roof.', at: [0, 2.3, -0.4] },
    { label: 'Corner dining room', note: 'The andron. A raised border round the walls carries the couches, and the floor in the middle is of pebbles.', at: [3.4, 0.6, 5.4] },
    { label: 'Blank street wall', note: 'Light comes from the court. The few windows to the street are small and high.', at: [-2.8, 1.7, 7.35] },
  ],
  modelledOn:
    'Generic. Remains of houses at Corinth show courts, an andron in two of them and a possible pastas in one, but no common plan, and few plans are whole. The arrangement is taken from the houses of Olynthus in northern Greece, dug by David Robinson between 1928 and 1938, which are larger, about 17 m square. The upper storey, the posts and the wall heights are reconstructed.',
  revisions: [
    { year: -300, note: 'The andron has a pebble mosaic, dark and light, in place of its plain floor. Such floors were laid in richer houses of the 300s BC. That this house had one is assumed.' },
  ],
  build(b) {
    const s = hand(b), cut = b.cutaway, X = 5.45, zb = -7.35, zr = -2.9, zp = -0.55, zf = 7.35, za = 3.3, xa = s * 1.5;
    const lime = oneOf(b, 'lime', [mix(P.limewash, P.mudPlaster, 0.25), P.limewash, mix(P.limewash, P.intonacoOchre, 0.3), mix(P.limewash, P.mudPlaster, 0.5)]), upper = mix(lime, P.mudPlaster, 0.45), sock = P.porosStone;
    const tile = oneOf(b, 'tile', [P.corinthTile, tint(P.terracotta, 0.04), mix(P.corinthTile, P.terracotta, 0.5)]), H1 = 2.7, H2 = size(b, 'h', 5.0, 5.5, 5.3), Hf = size(b, 'hf', 2.8, 3.2, 3.0), wood = P.oak;
    const roof = { system: 'laconian' as const, detail: 'low' as const, wall: upper, overhang: 0.3 };

    // ---- the ground of the court, the porch and the passage
    floors(b, [[-X, X, zr, zf]], 0.03, mix(P.earth, lime, 0.4));
    paving(b, -s * 3.1, s * 5.1, zp + 0.1, za - 0.1, 0.05, tint(P.porosStone, -0.03), 0.95);

    // ---- the range at the back: two storeys; opened, the half on the andron's side is cut down to its ground floor
    const mid = -s * 1.0;
    if (cut) {
      block(b, -s * X, mid, 0, H2, zb, zr, upper);
      block(b, mid, s * X, 0, 2.2, zb, zr, upper, { open: true, inside: lime, floor: mix(P.earth, lime, 0.35) });
      b.tileRoof(X - 1.0, zr - zb, 1.15, tile, { at: [(-s * X + mid) / 2, H2, (zb + zr) / 2], ...roof });
      bx(b, s * 2.1 - 0.15, s * 2.1 + 0.15, 0.04, 2.2, zb + 0.4, zr - 0.4, lime);
      // the hearth room and the loom room
      fire(b, [s * 0.6, 0.05, -5.2], 0.36);
      table(b, s * 0.4, -6.5, 1.2, 0.5, 0.04);
      jar(b, [s * 1.6, 0.04, -6.5], 0.24, P.terracotta, 1.2);
      b.loose(() => { for (const x of [3.0, 4.4]) b.beam([s * x, 0.04, -6.35], [s * x, 1.9, -6.8], 0.09, 0.09, wood, Q); });
      b.loose(() => { bx(b, s * 2.9, s * 4.5, 1.8, 1.9, -6.85, -6.75, wood); });
      b.loose(() => { b.group({ at: [s * 3.7, 0, -6.55] }, () => { const m = 9; for (let i = 0; i < m; i++) b.beam([-0.6 + i * 0.15, 0.45, 0.12], [-0.6 + i * 0.15, 1.8, -0.2], 0.02, 0.02, 0xe6dcc6, Q); }); });
      bed(b, s * 4.0, s * 4.95, -5.2, -3.4, 0.04, P.frescoRed, '-z');
    } else {
      block(b, -X, X, 0, H2, zb, zr, upper);
      b.tileRoof(X * 2, zr - zb, 1.15, tile, { at: [0, H2, (zb + zr) / 2], ...roof });
    }
    onPlane(b, '-z', zb, (u) => {
      stoneSkin(b, -X + 0.05, X - 0.05, 0.02, 0.6, sock, { rough: 0.2, stone: 1.3, course: 0.6, off: 0.04, key: 'back' });
      holes(b, [[u(-s * 4), 1.6, 0.4, 0.45], [u(-s * 2.2), 3.9, 0.5, 0.6], [u(s * 3.4), 1.5, 0.4, 0.45], ...(cut ? [] : [[u(s * 3.4), 3.9, 0.5, 0.6] as [number, number, number, number]])], wood);
    });
    onPlane(b, '+z', zr, (u) => {
      door(b, u(-s * 2.6), 0.04, 0.95, 1.9, { leaf: wood });
      door(b, u(s * 0.6), 0.04, 0.95, 1.9);
      door(b, u(s * 3.6), 0.04, 0.95, 1.9);
      holes(b, (cut ? [-3.4, -1.7] : [-3.4, -1.7, 1.2, 3.6]).map((x) => [u(s * x), 4.0, 0.6, 0.75]), wood);
    });

    // ---- the porch: three posts and a tiled lean-to; opened, its roof is left on over the closed half
    for (const x of [-2.9, 0.1, 3.1]) post(b, s * x, zp, 0.05, 2.35, 0.13, wood);
    bx(b, -X + 0.02, X - 0.02, 2.35, 2.55, zp - 0.12, zp + 0.12, wood);
    if (cut) b.tileRoof(X - 1.0, zp - zr + 0.1, 0.75, tile, { at: [(-s * X + mid) / 2, 2.55, (zp + zr) / 2], form: 'shed', high: '-z', ...roof });
    else b.tileRoof(X * 2, zp - zr + 0.1, 0.75, tile, { at: [0, 2.55, (zp + zr) / 2], form: 'shed', high: '-z', ...roof });
    for (const x of [X - 0.2, -X + 0.2]) bx(b, x - 0.2, x + 0.2, 0, 2.5, zr, zp + 0.12, lime);

    // ---- the store and kitchen down the side, under a roof that falls to the court
    block(b, -s * X, -s * 3.2, 0, 2.35, zp + 0.1, zf - 0.02, tint(lime, -0.015));
    b.tileRoof(X - 3.2, zf - zp - 0.1, 0.65, tile, { at: [-s * (X + 3.2) / 2, 2.35, (zf + zp) / 2], form: 'shed', high: s > 0 ? '-x' : '+x', ...roof, wall: tint(lime, -0.015), overhang: 0.2 });
    onPlane(b, s > 0 ? '+x' : '-x', s > 0 ? -3.2 : 3.2, (u) => { door(b, u(0.9), 0.04, 0.85, 1.8, { leaf: wood }); door(b, u(3.4), 0.04, 0.85, 1.8); });
    // the wall that closes the court toward the neighbour
    bx(b, s * (X - 0.35), s * X, 0, 2.5, zp, za, lime);
    bx(b, s * (X - 0.45), s * (X + 0.03), 2.5, 2.62, zp, za, tile);

    // ---- the andron at the corner
    const ax0 = Math.min(xa, s * X), ax1 = Math.max(xa, s * X), late = b.since(-300);
    block(b, xa, s * X, 0, cut ? 1.4 : Hf, za, zf, lime, { open: cut, t: 0.35, inside: tint(lime, 0.02), floor: 0xb9ae98 });
    if (!cut) b.tileRoof(ax1 - ax0, zf - za, 0.95, tile, { at: [(ax0 + ax1) / 2, Hf, (za + zf) / 2], ...roof, wall: lime });
    onPlane(b, '-z', za, (u) => door(b, u(s * 2.6), 0.04, 0.9, cut ? 1.4 : 1.9, { lintel: cut ? lime : wood, leaf: cut ? undefined : wood }));
    if (cut) {
      const i0 = ax0 + 0.35, i1 = ax1 - 0.35, j0 = za + 0.35, j1 = zf - 0.35;
      dado(b, i0, i1, j0, j1, 0.05, 1.0, P.frescoRed, ['-x', '+x', '+z']);
      for (const r of [[i0, i1, j1 - 0.85, j1], [i0, i0 + 0.85, j0 + (s > 0 ? 1.1 : 0), j1 - 0.85], [i1 - 0.85, i1, j0 + (s > 0 ? 0 : 1.1), j1 - 0.85]] as const) bx(b, r[0], r[1], 0.05, 0.14, r[2], r[3], 0xd8c9a4);
      bed(b, i0 + 0.95, i1 - 0.95, j1 - 0.75, j1 - 0.05, 0.14, 0x7a3b52, '-x');
      if (s > 0) bed(b, i1 - 0.75, i1 - 0.05, j0 + 0.05, j1 - 1.0, 0.14, P.frescoOchre, '-z');
      else bed(b, i0 + 0.05, i0 + 0.75, j0 + 0.05, j1 - 1.0, 0.14, P.frescoOchre, '-z');
      table(b, (i0 + i1) / 2, (j0 + j1) / 2 + 0.15, 0.8, 0.4, 0.06, 0.42);
    }

    // ---- the street wall and its one door
    const dx = -s * 0.9;
    bx(b, -s * 3.2, dx - s * 0.6, 0, 2.6, zf - 0.35, zf, lime);
    bx(b, dx + s * 0.6, xa, 0, 2.6, zf - 0.35, zf, lime);
    bx(b, dx - 0.6, dx + 0.6, 2.15, 2.6, zf - 0.35, zf, lime);
    bx(b, -s * 3.2, xa, 2.6, 2.72, zf - 0.45, zf + 0.08, tile);
    onPlane(b, '+z', zf - 0.2, () => door(b, dx, 0, 1.1, 2.05, { leaf: oneOf(b, 'leaf', [wood, 0x6b3b2c, P.oakDark]), jamb: sock, jw: 0.2, out: 0.26 }));
    onPlane(b, '+z', zf, (u) => {
      const lay = { rough: 0.2, stone: 1.2, course: 0.6, off: 0.04 };
      stoneSkin(b, u(Math.min(-s * X, dx - s * 0.75)) + 0.05, u(Math.max(-s * X, dx - s * 0.75)) - 0.05, 0.02, 0.6, sock, { ...lay, key: 'fa' });
      stoneSkin(b, Math.min(s * X, dx + s * 0.75) + 0.05, Math.max(s * X, dx + s * 0.75) - 0.05, 0.02, 0.6, sock, { ...lay, key: 'fb' });
      holes(b, [[-s * 4.3, 1.75, 0.4, 0.35], ...(cut ? [] : [[s * 3.5, 2.05, 0.45, 0.4] as [number, number, number, number]])], wood);
    });

    // ---- the court: a well, an altar, jars
    cisternHead(b, [s * 3.9, 0.05, 1.1], 0, { r: 0.42, h: 0.6, color: P.porosStone, trough: false });
    b.lasting(() => {
      bx(b, s * 0.6 - 0.38, s * 0.6 + 0.38, 0.05, 0.75, 1.0, 1.6, P.porosStone);
      bx(b, s * 0.6 - 0.46, s * 0.6 + 0.46, 0.75, 0.87, 0.92, 1.68, tint(P.porosStone, 0.05));
      floors(b, [[s * 0.6 - 0.2, s * 0.6 + 0.2, 1.15, 1.45]], 0.885, 0x4d443c);
    });
    const n = b.variant ? 1 + Math.floor(trait(b, 'jars') * 3) : 2;
    for (let i = 0; i < n; i++) jar(b, [-s * 2.7, 0.05, 0.2 + i * 0.65], 0.24, i % 2 ? 0x3a322d : P.terracotta, 1.25);
    if (maybe(b, 'bush', 0.4, false)) b.tree(1.0, { at: [s * 4.7, 0.05, 2.7], kind: 'bush', color: P.oliveLeaf });

    if (late && cut) {
      // black and white pebbles: a border and a lozenge
      const cx = (ax0 + ax1) / 2, z0 = za + 0.45, z1 = zf - 1.25, cz = (z0 + z1) / 2, w = 1.05;
      floors(b, [[cx - w, cx + w, z0, z1]], 0.062, P.mosaicBlack);
      floors(b, [[cx - w + 0.14, cx + w - 0.14, z0 + 0.14, z1 - 0.14]], 0.068, P.mosaicWhite);
      b.box(0.92, 0.012, 0.92, P.mosaicBlack, { at: [cx, 0.066, cz], rotY: Math.PI / 4, ...Q });
      b.box(0.55, 0.012, 0.55, P.mosaicWhite, { at: [cx, 0.074, cz], rotY: Math.PI / 4, ...Q });
    }
    b.collider(X * 2, zr - zb, { at: [0, 0, (zr + zb) / 2] });
    b.collider(X - 3.2, zf - zp, { at: [-s * (X + 3.2) / 2, 0, (zf + zp) / 2] });
    b.collider(ax1 - ax0, zf - za, { at: [(ax0 + ax1) / 2, 0, (za + zf) / 2] });
    b.collider(0.4, za - zp, { at: [s * (X - 0.2), 0, (za + zp) / 2] });
    b.collider(4.7, 0.4, { at: [(-s * 3.2 + xa) / 2, 0, zf - 0.2] });
  },
};
