import { P, bullockCart, cow, mix, tint, type BuildingDef } from '@ah/kit';
import { Q, SHADE, awning, boxes, bx, courses, flame, flats, floors, leaves, person, pierced, pot, stock, trait, type Box6, type Trade } from './shared';

/*
 * Six brick rooms on one platform. Rooms run from z = 1.4 (back wall) to 6.4 (front), the platform out
 * to 9.2 with the posts of the upper gallery on it, the drain and the street beyond. Behind are the
 * yards. Every opening has a flat timber lintel: no arch.
 */
const N = 6, BAY = 4.3, W = N * BAY; // 25.8
const X0 = -W / 2;
const FL = 0.6; // platform
const ZB = 0.6, ZF = 6.2, ZP = 9.0;
const H1 = 3.3; // first floor
const H2 = 5.9; // eaves

export const kushanShops: BuildingDef = {
  id: 'kushan-shops',
  name: 'Street of brick shops',
  style: 'Kushan',
  date: 'c. AD 100',
  summary:
    'The market has moved indoors. Under the Kushan kings the town is one of the largest in northern India, where the roads from Taxila, the lower Ganges and the western ports meet, and its trades keep shop in rows: open rooms of big baked bricks on a shared platform above the mud, dwellings over some of them, yards behind. ' +
    'Digging at Sonkh, about 20 km south-west of Mathura, has shown streets and lanes of brick houses in level after level of these centuries. Inscriptions on gifts to shrines name the buyers and sellers: merchants, goldsmiths, ironmongers, perfumers. ' +
    'Bricks and plan follow the excavations. The wooden gallery and the barrel-ended roof come from town scenes carved on railings of the time, and the arrangement as a row of shops is a reconstruction.',
  materials: ['large baked bricks in mud mortar', 'timber posts, beams and railings', 'flat clay roof tiles', 'cotton awnings'],
  lookFor: [
    { label: 'Shared platform', note: 'A brick plinth about 0.6 m high along the whole row, with steps. It keeps the goods out of the rains and gives the shopkeeper a seat at the height of the customer’s waist.', at: [-4.3, 0.6, ZP + 0.1] },
    { label: 'Open-fronted rooms', note: 'Each shop is one room with no front wall, closed at night with boards. Timber beams carry the wall above: nobody here builds with a visible arch.', at: [-6.45, 2.4, ZF + 0.1] },
    { label: 'Railed gallery', note: 'An upper floor of wood with a railing of rounded crossbars, the same fence that stupas copied in stone.', at: [2.2, 4.2, 8.3] },
    { label: 'Covered drain', note: 'A brick channel with slabs over it carries waste water along the street.', at: [6, 0.15, 10.4] },
    { label: 'Water-giver’s jars', note: 'Giving water to travellers was a pious act. A thatched stand holds big porous jars that cool the water as they sweat.', at: [14.6, 1.7, 10.2] },
  ],
  influences: [],
  build(b) {
    const br = b.pick([mix(P.kushanBrick, P.mudWall, 0.3), mix(P.kushanBrick, P.buffSandstone, 0.2), mix(P.kushanBrick, P.mudWall, 0.45)]);
    const wood = P.oak, wd = tint(P.oak, -0.06);
    const flip = b.variant > 0 && trait(b, 'flip') < 0.5; // which side the upper floor is built on
    const up0 = flip ? 2 : 1, up1 = up0 + 3; // bays with an upper floor: three of the middle four

    // ---- platform, steps, drain, street edge
    bx(b, X0 - 0.5, -X0 + 0.5, 0, FL, ZB - 0.4, ZP, tint(br, -0.02), {});
    courses(b, W + 1, FL, 0.12, br, [0, 0, ZP], '+z', 'plinth', 22);
    floors(b, [[X0 - 0.4, -X0 + 0.4, ZB, ZP - 0.1]], FL + 0.015, mix(br, P.dungFloor, 0.45));
    for (const i of [0.5, 2.5, 4.5]) {
      const x = X0 + (i + 0.5) * BAY;
      boxes(b, [[x - 0.9, x + 0.9, 0, 0.2, ZP, ZP + 0.9], [x - 0.9, x + 0.9, 0.2, 0.4, ZP, ZP + 0.45]], tint(br, 0.03));
    }
    bx(b, -15.8, 15.8, 0, 0.1, 10.05, 10.85, tint(br, -0.05));
    boxes(b, Array.from({ length: 16 }, (_, i): Box6 => [-15.6 + i * 1.96, -13.85 + i * 1.96, 0.1, 0.17, 10.15, 10.75]).filter((_, i) => i !== 9), P.ghatStone);

    // ---- the rooms: back wall, party walls, a beam across the front, a boarded floor above
    const x = (i: number) => X0 + i * BAY;
    bx(b, X0, -X0, FL, H1, ZB, ZB + 0.5, br, {});
    for (let i = 0; i <= N; i++) bx(b, x(i) - 0.28, x(i) + 0.28, FL, H1, ZB, ZF, br, {});
    flats(b, [[0, 0, W, H1 - FL]], SHADE, [0, FL, ZB + 0.5], '+z', 0.02);
    boxes(b, [[X0 - 0.3, -X0 + 0.3, H1 - 0.35, H1 - 0.02, ZF - 0.34, ZF + 0.06]], wood);
    bx(b, X0 - 0.28, -X0 + 0.28, H1 - 0.02, H1 + 0.24, ZB, ZF, tint(br, 0.02), {});
    for (const i of [0, N]) courses(b, ZF - ZB, H1 - FL, 0.16, br, [x(i) + (i ? 0.28 : -0.28), FL, (ZB + ZF) / 2], i ? '+x' : '-x', 'end' + i, 14);
    courses(b, W, H1 - FL, 0.16, br, [0, FL, ZB], '-z', 'back', 24);

    // ---- flat roofs over the end bays, with a kerb; things drying on them
    const flat = (i0: number, i1: number) => {
      const a = x(i0) - 0.28, c = x(i1) + 0.28, y = H1 + 0.24;
      floors(b, [[a, c, ZB, ZF]], y + 0.02, P.dungFloor);
      boxes(b, [[a, c, y, y + 0.4, ZF - 0.25, ZF], [a, c, y, y + 0.4, ZB, ZB + 0.25], [a, a + 0.25, y, y + 0.4, ZB, ZF], [c - 0.25, c, y, y + 0.4, ZB, ZF]], br);
    };
    flat(0, up0);
    if (up1 < N) flat(up1, N);
    floors(b, [[x(0) + 0.6, x(0) + 2.4, 2, 4]], H1 + 0.29, P.rushMat);
    floors(b, [[x(0) + 0.8, x(0) + 2.2, 2.2, 3.8]], H1 + 0.31, P.wheatRipe);
    pot(b, [x(N) - 1.2, H1 + 0.26, 2.0], 0.32, P.terracotta);

    // ---- the upper floor: light timber walls behind a gallery on posts, a tiled roof with a barrel end
    const ux0 = x(up0), ux1 = x(up1), uw = ux1 - ux0, um = (ux0 + ux1) / 2, uy = H1 + 0.24;
    const gz = 8.1; // the gallery's outer edge
    bx(b, ux0, ux1, uy, H2, ZB + 0.1, ZF - 0.5, P.gobarPlaster, {});
    b.frame(uw, H2 - uy, wood, { at: [um, uy, ZF - 0.5], studs: 8, rails: 1, beam: 0.13 });
    b.frame(uw, H2 - uy, wood, { at: [um, uy, ZB + 0.1], facing: '-z', studs: 5, rails: 1, beam: 0.13 });
    for (let i = 0; i < 3; i++) {
      leaves(b, 0.9, 1.85, wd, [ux0 + (i + 0.5) * BAY, uy + 0.05, ZF - 0.44], '+z', 0.03);
      flats(b, [[-1.35, 0.95, 0.7, 0.8], [1.35, 0.95, 0.7, 0.8]], P.windowDark, [ux0 + (i + 0.5) * BAY, uy, ZF - 0.44], '+z', 0.03);
      flats(b, [[0, 1.0, 0.7, 0.7]], P.windowDark, [ux0 + (i + 0.5) * BAY, uy, ZB + 0.1], '-z', 0.09);
    }
    bx(b, ux0 - 0.2, ux1 + 0.2, uy - 0.2, uy, ZF - 0.5, gz, wood);
    boxes(b, Array.from({ length: 13 }, (_, i): Box6 => [ux0 - 0.1 + (i * (uw + 0.05)) / 12, ux0 + 0.05 + (i * (uw + 0.05)) / 12, uy - 0.36, uy - 0.2, ZF, gz + 0.12]), wd);
    // posts from the platform to the eaves, and the railing between them
    for (let i = 0; i <= 6; i++) {
      const px = ux0 + (i * uw) / 6;
      if (i % 2 === 0) b.cyl(0.13, uy - FL - 0.36, wood, { at: [px, FL, gz - 0.15], segs: 8, rTop: 0.11, ...Q });
      b.box(0.14, H2 - uy, 0.14, wood, { at: [px, uy, gz - 0.12], ...Q });
    }
    for (const y of [0.28, 0.55, 0.82]) b.box(uw, 0.13, 0.05, y > 0.8 ? wd : tint(wood, 0.05), { at: [um, uy + y, gz - 0.14], ...Q });
    for (const s of [ux0, ux1]) for (const y of [0.28, 0.55, 0.82]) b.box(0.05, 0.13, gz - ZF + 0.4, tint(wood, 0.05), { at: [s, uy + y, (gz + ZF - 0.6) / 2], ...Q });
    b.box(uw + 0.3, 0.16, 0.18, wd, { at: [um, H2 - 0.1, gz - 0.12], ...Q });
    // the roof: a barrel with a pointed ridge, as the reliefs draw it, its ends showing the curved gable
    const zc = (ZB + gz) / 2, hw = (gz - ZB) / 2 + 0.35;
    const curve: [number, number][] = [[1, 0], [0.93, 0.55], [0.74, 1.12], [0.42, 1.62], [0, 2.05]];
    const shell = [...curve.map(([k, y]): [number, number] => [-k * hw, y - 0.12]), ...curve.slice(0, 4).reverse().map(([k, y]): [number, number] => [k * hw, y - 0.12])];
    const inner = shell.map(([p, q]): [number, number] => [p * 0.94, q - (Math.abs(p) > hw * 0.95 ? 0 : 0.16)]).reverse();
    b.extrude([...shell, ...inner], uw + 1.3, P.khaprail, { at: [um, H2 + 0.12, zc], rotY: Math.PI / 2 });
    const tiles: number[] = [0.3, 0.6, 0.85];
    for (const s of [1, -1]) for (const t of tiles) {
      const j = Math.floor(t * 4), f = t * 4 - j, p = curve[j], q = curve[j + 1];
      const k = p[0] + (q[0] - p[0]) * f, y = p[1] + (q[1] - p[1]) * f;
      b.box(uw + 1.3, 0.07, 0.12, tint(P.khaprail, -0.06), { at: [um, H2 + y, zc + s * k * hw], ...Q });
    }
    b.box(uw + 1.4, 0.16, 0.3, tint(P.khaprail, -0.05), { at: [um, H2 + 2.02, zc], ...Q });
    for (const s of [1, -1]) {
      const gx = s > 0 ? ux1 + 0.1 : ux0 - 0.1;
      b.extrude(shell.map(([p, q]) => [p * 0.93, Math.max(0, q - 0.1)]), 0.12, P.gobarPlaster, { at: [gx, H2 + 0.05, zc], rotY: Math.PI / 2 });
      flats(b, [[0, 0.2, 1.2, 0.95]], P.windowDark, [gx, H2 + 0.05, zc], s > 0 ? '+x' : '-x', 0.08);
      flats(b, [-0.36, 0, 0.36].map((u): [number, number, number, number] => [u, 0.2, 0.08, 0.95]), wood, [gx, H2 + 0.05, zc], s > 0 ? '+x' : '-x', 0.1);
      for (let i = 0; i < 3; i++) b.cone(0.13, 0.32, P.terracotta, { at: [um + (i - 1) * uw * 0.42, H2 + 2.16, zc], segs: 5, ...Q });
    }

    // ---- the shops: six trades
    const trades: Trade[] = ['pots', 'cloth', 'brass', 'beads', 'grain', 'flowers'];
    const off = b.variant === 0 ? 0 : Math.floor(trait(b, 'trades') * 6);
    for (let i = 0; i < N; i++) {
      const c = x(i) + BAY / 2, t = trades[(i + off) % 6];
      stock(b, t, c, BAY - 0.9, FL + 0.03, ZB + 0.54, ZF + 0.5, 'k' + i);
      if (i === 3 || i === 0) stock(b, t, c, BAY - 1.2, FL + 0.03, ZB + 2.8, ZF + 1.6, 'm' + i);
      if (i % 2 === 0 || i === 3) person(b, [c + 0.9, FL + 0.03, ZF - 0.6], [P.white, P.saffron, P.norenIndigo, P.cream][i % 4], { sit: true, head: [P.sindoor, P.white, P.marigold][i % 3] });
      if (i < up0 || i >= up1) awning(b, x(i) + 0.35, x(i + 1) - 0.35, ZF + 0.05, H1 - 0.1, ZP - 0.15, 2.5, [P.cream, mix(P.sindoor, P.jurakuWall, 0.3), mix(P.norenIndigo, P.white, 0.3), P.marigold][(i + off) % 4], { posts: FL, sag: 0.18 });
    }

    // ---- the yards behind: walls, back doors, a ring well, an oven and a store shed
    const wh = 1.9;
    boxes(b, [[X0 - 0.3, -X0 + 0.3, 0, wh, -13.4, -13], [X0 - 0.3, X0 + 0.1, 0, wh, -13, ZB - 0.4], [-X0 - 0.1, -X0 + 0.3, 0, wh, -13, ZB - 0.4], [x(2) - 0.2, x(2) + 0.2, 0, wh, -13, ZB - 0.4], [x(4) - 0.2, x(4) + 0.2, 0, wh, -13, ZB - 0.4]], br);
    floors(b, [[X0, -X0, -13, ZB - 0.4]], 0.03, P.dungFloor);
    for (const i of [1, 3, 5]) {
      leaves(b, 1.0, 1.85, wd, [x(i) - 1.0, FL, ZB], '-z', 0.03);
      boxes(b, [[x(i) - 1.6, x(i) - 0.4, 0, 0.3, ZB - 0.9, ZB - 0.4]], tint(br, 0.03));
      leaves(b, 1.0, 1.6, wd, [x(i), 0, -13.4], '-z', 0.03);
    }
    b.cyl(0.6, 0.5, P.terracotta, { at: [x(1), 0, -7], segs: 12, ...Q });
    b.cyl(0.46, 0.02, P.black, { at: [x(1), 0.5, -7], segs: 12, ...Q });
    pierced(b, -2, 2, 2.1, 0.3, br, [{ x: 0, w: 3.0, h: 1.8, head: 'flat' }], [x(3), 0, -8.4]);
    bx(b, x(3) - 2, x(3) + 2, 0, 2.1, -12.9, -9.4, br, {});
    b.shed(4.7, 5.4, 0.7, P.thatchOld, { at: [x(3), 2.1, -10.6] });
    b.lathe([[1.0, 0], [0.95, 0.6], [0.5, 1.2], [0.35, 1.3]], P.mudWall, { at: [x(5), 0, -8], segs: 10 });
    flats(b, [[0, 0, 0.5, 0.45]], P.black, [x(5), 0, -7.02], '+z', 0.02);
    for (const p of [0, 1, 2]) pot(b, [x(5) - 1.8 + p * 0.6, 0.03, -11.6], 0.27, P.terracotta);
    cow(b, [x(4) + 2.2, 0, -5.0], 1.8, { lying: true });

    // ---- the corner: water jars under thatch; the street
    const cx = 14.6, cz = 10.0;
    boxes(b, [[cx - 0.9, cx + 0.9, 0, 0.6, cz - 1.4, cz - 0.6]], br);
    for (const s of [-0.5, 0.5]) pot(b, [cx + s, 0.6, cz - 1.0], 0.38, P.terracotta);
    for (const sx of [-0.95, 0.95]) for (const sz of [-1.6, 0.6]) b.cyl(0.05, 2.1, P.oakSilver, { at: [cx + sx, 0, cz + sz], segs: 4, ...Q });
    b.pyramid(2.3, 2.7, 0.9, P.thatch, { at: [cx, 2.1, cz - 0.5], overhang: 0.15 });
    person(b, [cx, 0, cz + 0.1], P.saffron, { sit: true, head: P.white });
    person(b, [-8.4, 0, 11.6], P.white, { head: P.marigold, top: P.sindoor });
    person(b, [-7.5, 0, 11.9], mix(P.sindoor, P.white, 0.2), { head: P.sindoor });
    person(b, [5.2, 0, 11.6], P.cream, { top: P.norenIndigo, head: P.white });
    bullockCart(b, [-1.2, 0, 12.4], Math.PI / 2, { team: true, load: P.jurakuWall });

    flame(b, [x(0) + 1.0, FL + 0.05, ZP - 0.7], 2.4, FL + 0.02);
    flame(b, [x(3) + 0.8, FL + 0.05, ZP - 0.7], 2.4, FL + 0.02);
    flame(b, [x(5) + 0.8, FL + 0.05, ZP - 0.7], 2.4, FL + 0.02);
    b.collider(W + 0.6, ZF - ZB, { at: [0, 0, (ZF + ZB) / 2] });
    b.collider(W + 0.6, 0.4, { at: [0, 0, -13.2] });
    b.deck(W + 0.8, ZP - ZF, FL, { at: [0, 0, (ZP + ZF) / 2] });
  },
};
