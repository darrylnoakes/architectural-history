import { P, cow, mix, neem, tint, type Builder, type BuildingDef } from '@ah/kit';
import { Q, SHADE, awning, band, bx, boxes, eave, flame, flats, floors, leaves, oneOf, opening, person, pierced, stock, trait, type Box6, type Hole, type Trade } from './shared';

/*
 * A paved square open to the street (+Z), with ranges of shops on two sides: across the back, with
 * the gateway in it, and down one side to the street. `s` is the side with the wing (+1 = right). The
 * outer side walls are blank party walls, because several of these squares stand in a row.
 */
const D = 6.6; // depth of a range
const ZR = -7.4; // face of the back range
const H1 = 4.1; // first floor
const H2 = 7.7; // roof
const FL = 0.7; // floor of the shops

const TRADES: Trade[] = ['cloth', 'brass', 'grain', 'sweets', 'beads', 'flowers', 'pots', 'fruit'];

export const chowk: BuildingDef = {
  id: 'chowk',
  name: 'Mughal market square',
  style: 'Mughal, Akbar’s time',
  date: 'c. 1600',
  summary:
    'The town lies on the road between Agra and Delhi, and trade gets a room of its own under the sky: a paved square (chowk) lined with one repeated cell, a shop below behind an arch, a dwelling above, all under one stone eave. Rows of this kind were built by the court, by governors and by pious founders, whose mosques and tombs lived on the rent. ' +
    'The parts are those of Agra and Fatehpur Sikri, where a bazaar road with stone shops ran through the new city: four-centred arches and plastered walls beside flat stone brackets and domed kiosks. ' +
    'No Mughal market square is known to survive whole in the town, so this one is typical and not a copy. The town was plundered and burnt in March 1757.',
  materials: ['red sandstone', 'thin lakhauri brick', 'burnished lime plaster', 'timber shutters', 'cotton awnings'],
  lookFor: [
    { label: 'Four-centred arch', note: 'A low arch, tightly curved at the shoulders and nearly straight to the point. Every shop has one of the same size, so the row can be made as long as the ground allows.', at: [4.4, 3.35, ZR + 0.1] },
    { label: 'Raised shop floor', note: 'The shopkeeper sits on his floor at about the height of the customer’s hand, with the stock behind him, and closes the arch with boards at night.', at: [7.75, 0.6, ZR + 0.15] },
    { label: 'Stone eave (chhajja)', note: 'A sloping slab on brackets throws the rain clear and shades the shops. It comes from the older Indian way of building with posts and beams.', at: [-7.75, 4.2, ZR + 1.3] },
    { label: 'Gateway with kiosks', note: 'Two small domed pavilions (chhatris) mark where the lane leaves the square, and can be seen over the roofs.', at: [-1.95, 11.6, -6.9] },
    { label: 'Crier’s platform', note: 'Orders and prices were called out here to the beat of a drum.', at: [0, 0.7, 2.6] },
  ],
  modelledOn: 'Generic, after the bazaar streets and arcades of Fatehpur Sikri and Agra (1570s onwards).',
  influences: ['akbari-synthesis'],
  build(b) {
    const hero = b.variant === 0;
    const s: 1 | -1 = hero || trait(b, 'side') < 0.5 ? 1 : -1;
    const wingUp = hero || trait(b, 'wing') < 0.55; // rooms over the shops of the wing
    const red = oneOf(b, 'red', [P.sikriRed, tint(P.sikriRed, 0.03), mix(P.sikriRed, P.buffSandstone, 0.25)]);
    const pl = oneOf(b, 'lime', [P.chunam, P.limewash, mix(P.chunam, P.ochreWash, 0.25), mix(P.chunam, P.pinkWash, 0.35)]);
    const lite = tint(red, 0.05), dk = tint(SHADE, -0.02);
    const wood = oneOf(b, 'wood', [P.oakDark, P.doorGreen, P.oak]);
    const k0 = hero ? 0 : Math.floor(trait(b, 'trades') * 8);
    const cloth = [P.sindoor, P.cream, P.marigold, P.norenIndigo, P.white, P.glazeTileGreen];
    const c0 = hero ? 0 : Math.floor(trait(b, 'cloth') * 6);

    // the square: stone flags, laid in a grid
    const X0 = s > 0 ? -16 : -9.5, X1 = X0 + 25.5;
    floors(b, [[X0, X1, ZR, 13.9]], 0.04, mix(P.sikriRed, P.sand, 0.55));
    const joints: [number, number, number, number][] = [];
    for (let x = X0 + 2.55; x < X1; x += 2.55) joints.push([x - 0.04, x + 0.04, ZR, 13.9]);
    for (let z = ZR + 2.6; z < 13.9; z += 2.6) joints.push([X0, X1, z - 0.04, z + 0.04]);
    floors(b, joints, 0.05, mix(P.sikriRed, P.sand, 0.35));

    /** A range of n shops of width w, its face along local z = 0 and its body behind, its middle at the origin. */
    const range = (n: number, len: number, two: boolean, key: string, trade: number) => {
      const w = len / n, a = -len / 2, y2 = two ? H2 : H1;
      const xs = Array.from({ length: n }, (_, i) => a + (i + 0.5) * w);
      bx(b, a, -a, 0, y2, -D, -2.7, pl, {});
      bx(b, a, -a, 0, FL, -2.7, 0, red, {});
      bx(b, a, -a, FL - 0.1, FL, 0, 0.12, lite);
      boxes(b, Array.from({ length: n + 1 }, (_, i): Box6 => [a + i * w - 0.18, a + i * w + 0.18, FL, H1 - 0.3, -2.7, -0.45]).map((q): Box6 => [Math.max(a, q[0]), Math.min(-a, q[1]), q[2], q[3], q[4], q[5]]), pl);
      flats(b, [[0, FL, len, H1 - FL - 0.3]], dk, [0, 0, -2.7], '+z', 0.02);
      bx(b, a, -a, H1 - 0.3, y2, -2.7, 0, pl, {});
      const aw = w - 0.75;
      const hs: Hole[] = xs.map((x) => ({ x, w: aw, h: 2.75, head: 'four' }));
      pierced(b, a, -a, H1 - 0.3 - FL, 0.45, red, hs, [0, FL, 0], '+z', { skin: true });
      // plaster in the spandrels: a sunk panel over each arch, and a moulding along the row
      for (const x of xs) band(b, aw, 2.75, 'four', 0.13, lite, [x, FL, 0], '+z', 0.03);
      bx(b, a, -a, H1 - 0.3, H1 - 0.05, 0, 0.1, lite);
      eave(b, a, -a, H1 + 0.28, 0, 1.35, red, { brackets: n * 2 + 1, drop: 0.42 });
      if (two) xs.forEach((x, i) => {
        // the rooms above: an arch with doors, or a pierced screen
        const scr = (i + trade) % 2 === 0;
        flats(b, [[0, 0, w - 0.5, 2.75]], red, [x, H1 + 0.42, 0], '+z', 0.02);
        opening(b, w - 1.35, 2.2, 'four', scr ? lite : wood, [x, H1 + 0.62, 0], '+z', 0.04);
        band(b, w - 1.35, 2.2, 'four', 0.12, lite, [x, H1 + 0.62, 0], '+z', 0.05);
        if (scr) flats(b, [0, 1, 2, 3].flatMap((u) => [0, 1, 2, 3].map((v): [number, number, number, number] => [(u - 1.5) * (w - 1.5) * 0.24, 0.15 + v * 0.37, (w - 1.5) * 0.16, 0.25])), P.windowDark, [x, H1 + 0.62, 0], '+z', 0.055);
        else flats(b, [[0, 0, 0.05, 1.7], [0, 0.85, w - 1.5, 0.06]], tint(wood, -0.07), [x, H1 + 0.62, 0], '+z', 0.055);
      });
      if (two) eave(b, a, -a, H2 + 0.05, 0, 0.8, red, { brackets: n + 1 });
      // roof: beaten lime, a parapet all round
      floors(b, [[a, -a, -D, 0]], y2 + 0.02, tint(P.limewashOld, -0.05));
      boxes(b, [[a, -a, y2, y2 + 0.8, -0.3, 0], [a, -a, y2, y2 + 0.8, -D, -D + 0.25], [a, a + 0.25, y2, y2 + 0.8, -D + 0.25, -0.3], [-a - 0.25, -a, y2, y2 + 0.8, -D + 0.25, -0.3]], pl);
      flats(b, [[0, 0.62, len, 0.12]], red, [0, y2, 0], '+z', 0.03);
      // goods and keepers
      xs.forEach((x, i) => {
        const t = TRADES[(i * 3 + trade + k0) % 8];
        stock(b, t, x, w - 0.8, FL + 0.01, -2.66, 0.05, key + i);
        if (i % 2 === 0) person(b, [x + 0.55, FL, -1.1], [P.white, P.cream, P.saffron][i % 3], { sit: true, head: [P.white, P.sindoor, P.marigold][(i + k0) % 3] });
        if ((i + k0) % 3 !== 1) awning(b, x - w * 0.42, x + w * 0.42, 1.2, 3.72, 2.7, 2.75, cloth[(i + c0) % 6], { posts: 0.04, ...((i + c0) % 2 ? { stripe: P.cream } : {}) });
      });
    };

    // ---- the back range either side of the gateway, and the corner behind the wing
    const gx = 0; // the gateway, in the middle of the plot whichever side the wing is on
    const GW = 2.75;
    const zc = ZR;
    const outer = s * -16, corner = s * 9.5;
    const seg = (x0: number, x1: number, key: string, t: number, bays: number) => b.group({ at: [(x0 + x1) / 2, 0, zc] }, () => range(bays, Math.abs(x1 - x0), true, key, t));
    seg(Math.min(outer, gx - s * GW), Math.max(outer, gx - s * GW), 'A', 0, 4);
    seg(Math.min(gx + s * GW, corner), Math.max(gx + s * GW, corner), 'B', 4, 2);
    const cx0 = Math.min(corner, s * 16), cx1 = Math.max(corner, s * 16);
    bx(b, cx0, cx1, 0, H2, -14, ZR, pl, {});
    floors(b, [[cx0, cx1, -14, ZR]], H2 + 0.02, tint(P.limewashOld, -0.05));
    boxes(b, [[cx0, cx1, H2, H2 + 0.8, -14, -13.75], [s > 0 ? 15.75 : -16, s > 0 ? 16 : -15.75, H2, H2 + 0.8, -13.75, ZR], [cx0, cx1, H2, H2 + 0.8, ZR - 0.25, ZR]], pl);

    // ---- the wing down to the street
    const n = hero ? 6 : trait(b, 'bays') < 0.5 ? 6 : 7;
    const wl = 13.4 - ZR;
    b.group({ at: [corner, 0, (13.4 + ZR) / 2], rotY: s > 0 ? -Math.PI / 2 : Math.PI / 2 }, () => range(n, wl, wingUp, 'C', 2));
    // its end on the street: one more shop, facing +Z, cut in the end wall
    const ex = (cx0 + cx1) / 2;
    flats(b, [[0, 0, 6.5, 4.05]], red, [ex, 0, 13.4], '+z', 0.03);
    flats(b, [[0, 4.05, 6.5, (wingUp ? H2 : H1) + 0.6 - 4.05]], pl, [ex, 0, 13.4], '+z', 0.025);
    eave(b, cx0, cx1, H1 + 0.28, 13.4, 0.6, red, { brackets: 5, drop: 0.24 });
    opening(b, 3.0, 2.7, 'four', dk, [ex, FL, 13.4], '+z', 0.05);
    band(b, 3.0, 2.7, 'four', 0.14, lite, [ex, FL, 13.4], '+z', 0.06);
    boxes(b, [[ex - 1.7, ex + 1.7, 0, FL, 13.4, 13.95]], red);
    stock(b, TRADES[(5 + k0) % 8], ex, 2.4, FL, 13.42, 13.98, 'end');
    if (wingUp) for (const x of [-1.5, 1.5]) {
      opening(b, 1.2, 2.1, 'four', x > 0 ? lite : wood, [ex + x, H1 + 0.7, 13.4], '+z', 0.03);
      band(b, 1.2, 2.1, 'four', 0.12, red, [ex + x, H1 + 0.7, 13.4], '+z', 0.05);
      if (x > 0) flats(b, [0, 1, 2].flatMap((u) => [0, 1, 2, 3].map((v): [number, number, number, number] => [(u - 1) * 0.33, 0.12 + v * 0.36, 0.2, 0.24])), P.windowDark, [ex + x, H1 + 0.7, 13.4], '+z', 0.045);
    }

    // ---- the gateway
    const GH = 9.2, GF = ZR + 0.55;
    b.group({ at: [gx, 0, 0] }, () => {
      pierced(b, -GW, GW, GH, GF + 14, red, [{ x: 0, w: 3.2, h: 5.6, head: 'four' }], [0, 0, GF], '+z', {});
      for (const [z, f] of [[GF, '+z'], [-14, '-z']] as const) {
        band(b, 3.2, 5.6, 'four', 0.22, P.chunam, [0, 0, z], f, 0.04);
        flats(b, [[-2.2, 0.4, 0.14, 6.3], [2.2, 0.4, 0.14, 6.3], [0, 6.56, 4.54, 0.14]], P.chunam, [0, 0, z], f, 0.05);
        flats(b, [[0, 7.3, 4.6, 0.9]], lite, [0, 0, z], f, 0.04);
        for (const x of [-1.5, 0, 1.5]) opening(b, 0.8, 0.75, 'four', x ? dk : P.windowDark, [x, 7.35, z], f, 0.06);
      }
      for (const sg of [-1, 1] as const) leaves(b, 1.5, 4.0, P.oakDark, [sg * 1.6, 0.04, GF - 1.7], sg > 0 ? '-x' : '+x', 0.05);
      eave(b, -GW, GW, GH - 0.5, GF, 0.9, red, { brackets: 6 });
      boxes(b, [[-GW, GW, GH, GH + 0.75, GF - 0.3, GF], [-GW, GW, GH, GH + 0.75, -14, -13.7], [-GW, -GW + 0.25, GH, GH + 0.75, -13.7, GF - 0.3], [GW - 0.25, GW, GH, GH + 0.75, -13.7, GF - 0.3]], red);
      floors(b, [[-GW, GW, -14, GF]], GH + 0.02, tint(P.limewashOld, -0.05));
      for (const sg of [-1, 1]) b.chhatri(1.45, 2.4, red, { at: [sg * 1.95, GH + 0.7, GF - 0.8], domeColor: P.chunam });
    });

    // ---- backs of the ranges, on the lane behind: doors and small high windows
    for (const [x0, x1] of [[outer, gx - s * GW], [gx + s * GW, s * 16]]) for (let i = 0; i < 3; i++) {
      const x = x0 + ((x1 - x0) * (i + 0.5)) / 3;
      leaves(b, 1.0, 1.95, wood, [x, 0.1, -14], '-z', 0.03);
      flats(b, [[0, 2.9, 0.7, 0.55], [0, 5.3, 0.8, 1.1]], P.windowDark, [x, 0, -14], '-z', 0.03);
      flats(b, [[0, 4.05, Math.abs(x1 - x0) / 3, 0.14]], red, [x, 0, -14], '-z', 0.03);
    }

    // ---- the open side: the neighbour's boundary, and stalls under cloth against it
    const px = s * -16;
    bx(b, Math.min(px, px + s * 0.35), Math.max(px, px + s * 0.35), 0, 3.0, ZR, 13.4, pl, {});
    bx(b, Math.min(px, px + s * 0.45), Math.max(px, px + s * 0.45), 3.0, 3.15, ZR, 13.4, red);
    const stalls = (b2: Builder) => {
      for (let i = 0; i < 3; i++) {
        const z = 11.4 - i * 3.6;
        b.loose(() => boxes(b2, [[Math.min(px + s * 0.36, px + s * 2.5), Math.max(px + s * 0.36, px + s * 2.5), 0.04, 0.4, z - 1.4, z + 1.4]], P.oak));
        b2.group({ at: [px + s * 0.36, 0, z], rotY: s > 0 ? Math.PI / 2 : -Math.PI / 2 }, () => {
          stock(b2, TRADES[(i * 3 + 7 + k0) % 8], 0, 2.5, 0.4, 0.05, 2.0, 'S' + i);
          awning(b2, -1.55, 1.55, 0.05, 2.9, 2.7, 2.1, cloth[(i + c0 + 3) % 6], { posts: 0.04, ...(i % 2 ? {} : { stripe: P.white }) });
          person(b2, [0.95, 0.4, 0.7], P.white, { sit: true, head: [P.sindoor, P.white, P.saffron][i] });
        });
      }
    };
    stalls(b);

    // ---- in the square: the crier's platform with its drum, the well, a tree
    const qx = 0;
    b.cyl(1.9, 0.75, red, { at: [qx, 0.04, 0.2], segs: 8, rotY: Math.PI / 8 });
    b.cyl(2.0, 0.12, lite, { at: [qx, 0.79, 0.2], segs: 8, rotY: Math.PI / 8, ...Q });
    boxes(b, [[qx - 0.7, qx + 0.7, 0.04, 0.45, 1.9, 2.5]], red);
    b.loose(() => {
      b.lathe([[0.2, 0], [0.42, 0.25], [0.42, 0.5]], P.brickRed, { at: [qx - 0.7, 0.91, 0.1], segs: 9, ...Q });
      b.cyl(0.42, 0.03, P.cream, { at: [qx - 0.7, 1.4, 0.1], segs: 9, ...Q });
    });
    person(b, [qx + 0.4, 0.91, 0.2], P.sindoor, { head: P.white, top: P.cream });
    const wx = s * 5.3, wz = -0.4;
    b.cyl(2.3, 0.35, red, { at: [wx, 0.04, wz], segs: 8, rotY: Math.PI / 8 });
    b.cyl(1.15, 0.65, lite, { at: [wx, 0.39, wz], segs: 12, ...Q });
    b.cyl(0.88, 0.02, 0x1f3038, { at: [wx, 1.045, wz], segs: 12, ...Q });
    for (const q of [-1.0, 1.0]) b.box(0.24, 2.3, 0.24, red, { at: [wx + q, 0.39, wz], ...Q });
    b.box(2.7, 0.2, 0.26, red, { at: [wx, 2.69, wz], ...Q });
    b.log(0.16, 0.3, P.oak, { at: [wx, 2.3, wz], axis: 'z', segs: 8, ...Q });
    b.loose(() => b.beam([wx, 2.35, wz], [wx, 1.2, wz], 0.03, 0.03, P.wattle, Q));
    if (hero || trait(b, 'tree') < 0.6) neem(b, 8.5, [s * -7.6, 0, 5.4], { seed: 5 });
    else cow(b, [s * -6.6, 0.04, 5.2], 0.5, { lying: true });

    // people and beasts by the street
    person(b, [s * 5.9, 0.04, 5.2], P.white, { head: P.marigold, top: P.glazeTileGreen });
    person(b, [s * 5.2, 0.04, 5.9], P.sindoor, { head: P.sindoor });
    person(b, [s * -1.0, 0.04, 10.8], P.cream, { head: P.white, top: P.norenIndigo });
    person(b, [s * -11.4, 0.04, 9.6], P.saffron, { head: P.saffron });
    person(b, [s * 1.2, 0.04, -4.4], P.white, { head: P.sindoor });
    cow(b, [s * 1.8, 0.04, 11.6], s * 1.2);
    // a hawker's basket stands on the edge of the street
    b.loose(() => {
      for (let i = 0; i < 3; i++) b.cone(0.5, 0.4, [P.marigold, P.leaf, P.brickRed][i], { at: [s * (4.2 + i * 1.2), 0.05, 12.8], segs: 7, ...Q });
    });
    person(b, [s * 5.0, 0.04, 12.0], P.norenIndigo, { sit: true, head: P.cream });

    // lamps: one at the gate, a few in the shops, one on the platform
    flame(b, [gx + 2.0, 2.4, GF + 0.12], 4);
    flame(b, [outer + s * 3.4, FL + 0.7, ZR + 0.3], 3);
    flame(b, [corner - s * 1.2, 0.05 + FL, ZR + 0.02], 2.6);
    flame(b, [corner - s * 0.02, FL + 0.02, 1.4], 3);
    flame(b, [corner - s * 0.02, FL + 0.02, 8.4], 3);
    flame(b, [qx + 1.3, 0.92, 0.4], 2.4, 0.92);
    flame(b, [px + s * 0.5, 1.9, 7.8], 3.4, 0.05);

    const bk = (x0: number, x1: number, z0: number, z1: number) => b.collider(Math.abs(x1 - x0), z1 - z0, { at: [(x0 + x1) / 2, 0, (z0 + z1) / 2] });
    bk(outer, gx - s * 1.65, -14, ZR);
    bk(gx + s * 1.65, s * 16, -14, ZR);
    bk(corner, s * 16, ZR, 13.4);
    bk(px, px + s * 2.5, ZR, 13.4);
    b.collider(3.6, 3.6, { at: [qx, 0, 0.2] });
    b.collider(2.4, 2.4, { at: [wx, 0, wz] });
  },
};
