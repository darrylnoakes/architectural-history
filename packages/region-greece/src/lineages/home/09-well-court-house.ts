import { P, cisternHead, mix, pithos, tint, type BuildingDef } from '@ah/kit';
import { Q, bed, block, bx, door, fire, flats, flight, floors, hand, holes, jar, maybe, onPlane, oneOf, oven, post, railing, size, stoneSkin, table, trait, trodden, type Rect } from './shared';

/** About 1050: low rooms on four sides of a working court with a well, an oven and jars sunk in the ground. */
export const wellCourtHouse: BuildingDef = {
  id: 'well-court-house',
  name: 'House round a well court',
  style: 'Middle Byzantine',
  date: 'about 1050',
  summary:
    'The old market place of Corinth is now a crowded quarter of workshops and houses. Each house turns its back to the lane and lives round a small court. ' +
    'The well, the oven, the animals and the storage jars are all there, and a stair on the outside climbs to an upper room. ' +
    'The walls are rubble in clay, eked out with broken tile and with cut stones from the ruins below.',
  materials: ['rubble in clay', 'broken tile', 'reused marble and poros', 'timber', 'curved roof tiles'],
  lookFor: [
    { label: 'Well', note: 'Wells stood in the courts and rooms of these houses. One at Corinth, emptied in 2009, had been filled in under the Franks, after 1210.', at: [0.2, 0.7, 0.6] },
    { label: 'Sunk jars', note: 'Two storage jars are buried to the neck in the floor of the court, which keeps oil and grain cool.', at: [-1.7, 0.3, 2.3] },
    { label: 'Outside stair', note: 'Few stairs were found at Corinth. Robert Scranton supposed that most stood outside, as at Mystras.', at: [-0.2, 1.8, -2.9] },
    { label: 'Old stones at the door', note: 'The jambs are pieces of older buildings, one still showing its carving.', at: [-0.4, 1.4, 7.15] },
  ],
  modelledOn:
    'Generic, after houses in the centre of Corinth published by Robert Scranton in 1957, and a court house south of the South Stoa, first dug by Henry Robinson in the early 1960s and again under Guy Sanders from 2007. That one had suites of rooms round a court with a well, and a field report dates the court to about 1080 to 1120. The model is smaller and simpler. Sunk jars are common at Corinth. Scranton found few clear traces of built stoves, so the oven here is assumed.',
  revisions: [
    { year: 1150, note: 'The front room is now a store of glazed bowls for sale, and a vat for treading grapes has been built in the court. Scranton saw the mark of the Norman raid of 1147 in some rebuilding nearby; that this house escaped is assumed. The trades are known at Corinth; giving both to this house is assumed.' },
  ],
  build(b) {
    const s = hand(b), cut = b.cutaway, late = b.since(1150), X = 5.45, zb = -7.2, zr = -3.4, za = 3.7, zf = 7.15, low = 1.9;
    const stone = oneOf(b, 'stone', [P.rubble, mix(P.rubble, P.porosStone, 0.5), mix(P.rubble, P.mudPlaster, 0.3)]), wall = tint(mix(stone, P.mudPlaster, 0.45), 0.02), inside = mix(P.limewash, P.mudPlaster, 0.6), tile = oneOf(b, 'tile', [P.coppi, tint(P.coppi, 0.04), mix(P.coppi, P.terracotta, 0.4)]), wood = P.oak, earth = mix(P.earth, stone, 0.25);
    const Hr = 2.6, Hu = size(b, 'hu', 4.8, 5.3, 5.05), Hf = size(b, 'hf', 2.5, 2.9, 2.7), roof = { system: 'laconian' as const, detail: 'low' as const, overhang: 0.25 }, xu = s * 0.9, xl = -s * 2.8, xs = s * 3.2;
    // rubble with courses and scraps of red tile
    const face = (u0: number, u1: number, h: number, key: string, y0 = 0.03) => {
      const a = Math.min(u0, u1) + 0.05, c = Math.max(u0, u1) - 0.05;
      if (c - a < 0.3) return;
      stoneSkin(b, a, c, y0, h, stone, { stone: 0.95, course: 0.46, key });
      const r: Rect[] = [];
      for (let i = 0; i < Math.round((c - a) * 1.4); i++) r.push([a + 0.2 + trait(b, `${key}t${i}`) * (c - a - 0.4), y0 + 0.44 * (1 + Math.floor(trait(b, `${key}v${i}`) * ((h - y0) / 0.46 - 1))), 0.34, 0.07]);
      flats(b, r, P.brickOrange, 0.045);
    };

    floors(b, [[-X, X, zr - 0.1, zf]], 0.03, earth);
    trodden(b, s * 0.2, 0.3, 2.6, 3.0, 0.045, tint(earth, 0.03));
    // ---- the back: a low room, and one of two storeys at the corner
    block(b, -s * X, xu, 0, cut ? low : Hr, zb, zr, wall, { open: cut, inside, floor: earth });
    block(b, xu, s * X, 0, 2.62, zb, zr, wall);
    block(b, xu + s * 0.02, s * X, 2.62, cut ? 4.3 : Hu, zb, zr, tint(wall, 0.02), { open: cut, t: 0.36, inside, floor: P.pine });
    if (!cut) {
      b.tileRoof(X + 0.9, zr - zb, 0.85, tile, { at: [(-s * X + xu) / 2, Hr, (zb + zr) / 2], ...roof, wall });
      b.tileRoof(X - 0.9, zr - zb, 0.95, tile, { at: [(s * X + xu) / 2, Hu, (zb + zr) / 2], ...roof, wall: tint(wall, 0.02) });
    }
    onPlane(b, '-z', zb, (u) => {
      face(-X, X, 1.4, 'back');
      holes(b, [[u(-s * 3.2), 1.45, 0.35, 0.35], [u(s * 3.2), 3.3, 0.45, 0.55]], wood);
    });
    onPlane(b, '+z', zr, (u) => {
      door(b, u(-s * 2.2), 0.04, 0.85, 1.75, { leaf: wood });
      door(b, u(s * 2.6), 0.04, 0.95, 1.85);
      door(b, u(s * 1.75), 2.65, 0.8, cut ? 1.6 : 1.7, { leaf: wood });
      holes(b, [[u(s * 4.0), 3.4, 0.5, 0.6]], wood);
    });
    if (cut) {
      fire(b, [-s * 1.0, 0.05, -5.6], 0.34);
      bed(b, -s * 5.0, -s * 4.1, zb + 0.5, zb + 2.4, 0.05, 0x7a3b3a);
      table(b, -s * 2.5, zb + 0.8, 1.1, 0.5, 0.05);
      jar(b, [s * 0.1, 0.05, zb + 0.75], 0.26, P.terracotta, 1.3);
      bed(b, s * 4.0, s * 5.0, zb + 0.5, zb + 2.4, 2.66, 0x3f5d6e);
      b.loose(() => { bx(b, s * 1.5, s * 2.6, 2.66, 3.15, zb + 0.45, zb + 0.95, P.oakDark); });
    }
    // the stair up to the upper room, with a landing on a post
    const y1 = 2.62;
    flight(b, 0.95, y1, 3.1, 11, mix(stone, P.porosStone, 0.5), [-s * 1.85, 0.03, zr + 0.55], -s * Math.PI / 2);
    bx(b, s * 1.24, s * 2.3, y1 - 0.12, y1 + 0.03, zr, zr + 1.05, wood);
    bx(b, s * 2.1 - 0.07, s * 2.1 + 0.07, 0, y1 - 0.12, zr + 0.88, zr + 1.02, wood);
    railing(b, [s * 1.25, zr + 1.02], [s * 2.3, zr + 1.02], y1, 0.85, wood, 0.3, 0.06);

    // ---- down one side a store and a workroom, down the other a lean-to on posts for the animals
    block(b, -s * X, xl, 0, cut ? low : 2.25, zr + 0.02, za, tint(wall, -0.015), { open: cut, inside, floor: earth });
    if (!cut) b.tileRoof(X - 2.8, za - zr, 0.65, tile, { at: [(-s * X + xl) / 2, 2.25, (za + zr) / 2], form: 'shed', high: s > 0 ? '-x' : '+x', ...roof, overhang: 0.15, wall: tint(wall, -0.015) });
    onPlane(b, s > 0 ? '+x' : '-x', xl, (u) => { door(b, u(-0.9), 0.04, 0.85, 1.65, { leaf: wood }); door(b, u(2.6), 0.04, 0.85, 1.65); });
    if (cut) {
      bx(b, -s * 5.0, xl - s * 0.42, 0.04, low - 0.1, 0.9, 1.15, inside);
      for (let i = 0; i < 3; i++) jar(b, [-s * 4.6, 0.05, -2.4 + i * 0.85], 0.27, P.terracotta, 1.35);
      b.loose(() => { floors(b, [[-s * 4.8, -s * 3.6, 1.7, 3.0]], 0.09, P.reed); });
      jar(b, [-s * 4.6, 0.05, 1.6], 0.22, 0x6a7a45);
    }
    bx(b, xs + s * 1.9, s * X, 0, 2.5, zr, za, wall);
    for (const z of [zr + 1.6, za - 1.2]) post(b, xs + s * 0.1, z, 0.03, 1.95, 0.09, wood);
    bx(b, xs, xs + s * 0.2, 1.95, 2.1, zr + 0.02, za, wood);
    b.tileRoof(X - 3.2, za - zr - 0.05, 0.45, tile, { at: [(xs + s * X) / 2, 2.1, (za + zr) / 2], form: 'shed', high: s > 0 ? '+x' : '-x', ...roof, overhang: 0.15, wall: false });
    bx(b, s * 4.4, s * 5.1, 0.03, 0.6, zr + 0.3, zr + 2.0, stone);
    b.loose(() => { floors(b, [[s * 4.5, s * 5.0, zr + 0.4, zr + 1.9]], 0.615, P.barleyField); });

    // ---- the front: a covered passage with the street door, a store room, and a small room
    const px = -s * 0.4, pa = px - s * 0.75, pb = px + s * 0.95, Lf = cut ? low : Hf;
    block(b, pb, s * X, 0, Lf, za, zf, wall, { open: cut, inside, floor: earth });
    block(b, -s * X, pa, 0, Lf, za, zf, tint(wall, 0.01), { open: cut, inside, floor: earth });
    if (!cut) {
      b.tileRoof(X * 2, zf - za, 0.8, tile, { at: [0, Hf, (za + zf) / 2], ...roof, wall });
      bx(b, pa, pb, 2.1, Hf, zf - 0.4, zf, wall);
    }
    bx(b, pa, pb, 2.02, 2.2, zf - 0.42, zf + 0.03, wood);
    onPlane(b, '+z', zf, () => {
      face(-s * X, px - s * 0.95, Math.min(1.9, Lf), 'fa');
      face(s * X, px + s * 1.05, Math.min(1.9, Lf), 'fb');
      // jambs from older buildings: a marble slab with a rosette, a poros block with the flutes of a column
      bx(b, pa - 0.17, pa + 0.17, 0, 2.02, -0.1, 0.08, P.marble);
      bx(b, pb - 0.17, pb + 0.17, 0, 1.2, -0.1, 0.09, P.porosStone);
      bx(b, pb - 0.17, pb + 0.17, 1.2, 2.02, -0.1, 0.07, P.marble);
      flats(b, [[pb - 0.09, 0.08, 0.04, 1.05], [pb, 0.08, 0.04, 1.05], [pb + 0.09, 0.08, 0.04, 1.05]], tint(P.porosStone, -0.08), 0.1);
      b.cyl(0.11, 0.03, tint(P.marble, -0.06), { at: [pa, 1.5, 0.08], rot: [Math.PI / 2, 0, 0], segs: 8, ...Q });
      if (!cut) holes(b, [[s * 3.0, 2.0, 0.4, 0.3], [-s * 3.6, 2.0, 0.4, 0.3]], wood);
    });
    onPlane(b, '-z', za, (u) => { door(b, u(s * 1.7), 0.04, 0.85, 1.65); door(b, u(-s * 2.0), 0.04, 0.75, 1.65, { leaf: wood }); });
    // the leaf of the street door, standing open against the passage wall
    bx(b, pa + s * 0.03, pa + s * 0.1, 0.05, 2.0, zf - 1.5, zf - 0.42, P.oakDark);
    if (cut) {
      bed(b, -s * 5.0, -s * 3.2, zf - 1.35, zf - 0.5, 0.05, P.frescoOchre, s > 0 ? '-x' : '+x');
      if (!late) { for (let i = 0; i < 4; i++) jar(b, [s * (4.7 - i * 0.75), 0.05, zf - 0.85], 0.25, i % 2 ? 0xb58a5a : P.terracotta, 1.2); b.loose(() => { bx(b, s * 3.6, s * 5.0, 0.05, 0.75, za + 0.5, za + 1.1, P.pine); }); }
    }

    // ---- the court
    cisternHead(b, [s * 0.4, 0.04, 0.7], 0, { r: 0.45, h: 0.65, color: P.marble, trough: false });
    for (const x of [-1, 1]) bx(b, s * 0.4 + x * 0.62 - 0.05, s * 0.4 + x * 0.62 + 0.05, 0.04, 1.85, 0.65, 0.75, wood);
    bx(b, s * 0.4 - 0.75, s * 0.4 + 0.75, 1.8, 1.92, 0.64, 0.76, wood);
    oven(b, [s * 2.2, 0.04, 2.75], -s * 0.9, 0.55, P.brickOrange);
    pithos(b, [-s * 1.9, 0.04, 2.6], 0, { sunk: true, lid: true });
    pithos(b, [-s * 1.0, 0.04, 2.9], 0, { sunk: true });
    if (maybe(b, 'pots', 0.7)) jar(b, [-s * 2.3, 0.04, -0.2], 0.22, 0xb58a5a);

    if (late) {
      // a plastered vat with a spout and a sunk basin, against the side rooms
      const v0 = xl + s * 0.05, v1 = xl + s * 1.35;
      for (const [x0, x1, z0, z1] of [[v0, v1, 0.0, 0.16], [v0, v1, 1.34, 1.5], [v0, v0 + s * 0.16, 0.16, 1.34], [v1 - s * 0.16, v1, 0.16, 1.34]] as Rect[]) bx(b, x0, x1, 0.04, 0.95, z0, z1, P.cisternPlaster);
      bx(b, v0 + s * 0.16, v1 - s * 0.16, 0.04, 0.5, 0.16, 1.34, tint(P.cisternPlaster, -0.02));
      floors(b, [[v0 + s * 0.16, v1 - s * 0.16, 0.16, 1.34]], 0.56, 0x5a2540);
      bx(b, v1, v1 + s * 0.28, 0.5, 0.6, 0.67, 0.83, P.marble);
      b.cyl(0.26, 0.05, P.cisternPlaster, { at: [v1 + s * 0.32, 0.04, 0.75], segs: 9, ...Q });
      b.cyl(0.19, 0.02, 0x5a2540, { at: [v1 + s * 0.32, 0.08, 0.75], segs: 9, ...Q });
      if (cut) {
        // shelves of glazed bowls
        const G = [0x6f8a4a, 0xd9c88f, 0x8a5a2c, 0xa9b36a];
        for (const y of [0.7, 1.35]) {
          bx(b, s * 2.0, s * 4.95, y, y + 0.05, za + 0.42, za + 0.78, P.pine);
          b.loose(() => { for (let i = 0; i < 4; i++) b.cyl(0.1, 0.15, G[(i + Math.round(y * 2)) % 4], { at: [s * (2.4 + i * 0.72), y + 0.05, za + 0.6], rTop: 0.22, segs: 5, ...Q }); });
        }
        b.loose(() => { for (let i = 0; i < 2; i++) b.cyl(0.1, 0.42, G[i], { at: [s * (4.7 - i * 0.6), 0.05, zf - 0.8], rTop: 0.2, segs: 6, ...Q }); });
      } else b.loose(() => { for (let i = 0; i < 3; i++) b.cyl(0.1, 0.3, [0x6f8a4a, 0xd9c88f, 0x8a5a2c][i], { at: [s * (1.5 + i * 0.5), 0.04, zf + 0.3], rTop: 0.19, segs: 6, ...Q }); });
    }
    b.collider(X * 2, zr - zb, { at: [0, 0, (zr + zb) / 2] });
    b.collider(X - 2.8, zf - zr, { at: [(-s * X + xl) / 2, 0, (zf + zr) / 2] });
    b.collider(Math.abs(s * X - pb), zf - za, { at: [(s * X + pb) / 2, 0, (za + zf) / 2] });
    b.collider(0.4, za - zr, { at: [s * (X - 0.2), 0, (za + zr) / 2] });
  },
};
