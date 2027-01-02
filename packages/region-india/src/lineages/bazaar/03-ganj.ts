import { P, bullockCart, cow, mix, neem, tint, type Builder, type BuildingDef } from '@ah/kit';
import { Q, SHADE, awning, band, battered, boxes, bx, flame, flats, floors, heap, leaves, opening, person, pierced, sack, trait, type Box6 } from './shared';

/*
 * A walled yard 30 x 26: gate in the middle of the front (+Z), brick stores across the back, thatched
 * sheds down both sides, the scale and the heaps of grain in the open middle.
 */
const X = 15.2, ZB = -13, ZF = 11.4, H = 3.3;

/** A bullock with a pack on either side. */
function packBullock(b: Builder, x: number, z: number, r: number, load: number, lying = false): void {
  cow(b, [x, 0, z], r, { lying });
  b.loose(() => {
    b.group({ at: [x, lying ? -0.5 : 0, z], rotY: r }, () => {
      for (const s of [-1, 1]) b.blob(0.42, load, { at: [s * 0.4, 1.0, -0.15], stretch: [0.62, 0.8, 1.15], detail: 0, ...Q });
      b.box(0.5, 0.08, 0.7, P.sindoor, { at: [0, 1.27, -0.15], ...Q });
    });
  });
}

export const ganj: BuildingDef = {
  id: 'ganj',
  name: 'Walled grain market',
  style: 'Delhi Sultanate, Khalji period',
  date: 'c. 1310',
  summary:
    'A yard for one trade, with a wall round it and one gate, so that everything going in or out can be counted. Between about 1296 and 1316 Sultan Alauddin Khalji, who had a large army to feed and pay, fixed the price of grain, had stocks laid up in royal granaries and set a controller over the market at Delhi. ' +
    'The historian Barani, writing some forty years later, says the carriers who brought grain on the backs of oxen were made to settle along the Yamuna, and gives the price of wheat as seven and a half jitals a man, the maund of the time. ' +
    'How far the rules reached down river is not clear, and no grain market of that date stands in Braj. This is a typical one of the kind (ganj or mandi), and its gate shows what the conquest had brought: a true pointed arch in rubble and lime.',
  materials: ['rubble and reused brick', 'lime mortar and plaster', 'red sandstone dressings', 'thatch on brick piers', 'earth floors'],
  lookFor: [
    { label: 'Pointed arch', note: 'Wedge-shaped stones leaning on one another across the gap: the true arch, rare in India until it came into use round Delhi in the later thirteenth century. Openings here before it were nearly all spanned by beams.', at: [0, 4.75, 13.6] },
    { label: 'Beam scale', note: 'A balance hung from three poles, big enough for sacks. By Barani’s account false weight was heavily punished in Delhi.', at: [-1.6, 3.2, 0.6] },
    { label: 'Inspector’s platform', note: 'The seat of the market’s controller, under a cloth, in sight of the gate, the heaps and the scale.', at: [5.4, 2.6, -4.4] },
    { label: 'Pack bullocks', note: 'Grain, salt and sugar moved on the backs of oxen in droves of hundreds. The carriers lived on the road with their herds; later centuries call them Banjaras.', at: [-5.4, 1.7, 6.4] },
    { label: 'Locked stores', note: 'Brick rooms with one small door each under a flat roof, where grain bought cheap at harvest was kept for a dear year.', at: [-6.3, 2.4, -8.3] },
  ],
  influences: ['arch-and-dome'],
  build(b) {
    const wall = b.pick([P.limewashOld, mix(P.limewashOld, P.mudWall, 0.25), mix(P.limewashOld, P.rubble, 0.3)]);
    const red = P.sikriRed, br = mix(P.lakhauri, P.mudWall, 0.25);
    const dark = SHADE;

    floors(b, [[-X + 0.5, X - 0.5, ZB + 0.5, ZF]], 0.03, mix(P.sand, P.dungFloor, 0.6));
    floors(b, [[-1.9, 1.9, ZF, 14]], 0.03, mix(P.sand, P.dungFloor, 0.5));

    // ---- the wall, thicker at the foot, plaster gone in places
    const wl = (w: number, d: number, x: number, z: number) => {
      battered(b, w, H, d, 0.14, wall, [x, 0, z]);
      b.box(w - 0.2, 0.22, d - 0.1, tint(wall, 0.04), { at: [x, H, z], ...Q });
    };
    for (const s of [-1, 1]) {
      wl(X - 4, 0.9, s * ((X + 4) / 2), ZF);
      wl(0.9, ZF - ZB + 0.9, s * (X - 0.02), (ZF + ZB) / 2);
      battered(b, 1.9, H + 0.6, 1.9, 0.22, wall, [s * (X - 0.4), 0, ZF - 0.1]);
      battered(b, 1.9, H + 0.6, 1.9, 0.22, wall, [s * (X - 0.4), 0, ZB + 0.3]);
      flats(b, s < 0 ? [[-3, 0.5, 1.5, 0.5], [-2.5, 0.85, 0.9, 0.5]] : [[1.4, 1.6, 1.0, 0.45], [1.0, 1.3, 1.3, 0.4]], br, [s * ((X + 4) / 2), 0, ZF + 0.4], '+z', 0.07);
      flats(b, [[-6, 0.4, 1.8, 0.6], [-5.3, 0.8, 1.0, 0.6], [5, 1.4, 1.6, 0.5]], br, [s * (X + 0.4), 0, -1], s > 0 ? '+x' : '-x', 0.06);
    }

    // ---- the gate: a block pierced by one arch, dressed in red stone, with a guard's niche each side
    const GZ = 13.5, GD = 4.4, GW = 4.3, GH = 6.3;
    pierced(b, -GW, GW, GH, GD, wall, [{ x: 0, w: 3.3, h: 4.6, head: 'pointed' }], [0, 0, GZ], '+z', {});
    for (const [z, f] of [[GZ, '+z'], [GZ - GD, '-z']] as const) {
      band(b, 3.3, 4.6, 'pointed', 0.34, red, [0, 0, z], f, 0.05);
      flats(b, [[-2.15, 0, 0.16, 5.45], [2.15, 0, 0.16, 5.45], [0, 5.29, 4.14, 0.16]], tint(red, 0.05), [0, 0, z], f, 0.06);
    }
    for (const s of [-1, 1]) {
      opening(b, 0.9, 2.0, 'pointed', dark, [s * 2.83, 0.55, GZ], '+z', 0.02);
      band(b, 0.9, 2.0, 'pointed', 0.12, red, [s * 2.83, 0.55, GZ], '+z', 0.05);
      opening(b, 0.6, 0.9, 'pointed', dark, [s * 2.83, 3.7, GZ], '+z', 0.02);
      battered(b, 1.5, GH + 1.0, 1.5, 0.28, wall, [s * GW, 0, GZ - 0.55]);
      b.cone(0.62, 0.7, wall, { at: [s * GW, GH + 1.0, GZ - 0.55], segs: 8 });
      // the leaves, standing open against the sides of the passage
      leaves(b, 1.6, 3.2, P.oakDark, [s * 1.65, 0.05, GZ - 2.6], s > 0 ? '-x' : '+x', 0.05);
    }
    b.box(2 * GW + 0.2, 0.18, GD + 0.2, tint(red, 0.03), { at: [0, GH, GZ - GD / 2], ...Q });
    floors(b, [[-GW + 0.1, GW - 0.1, GZ - GD + 0.1, GZ - 0.1]], GH + 0.2, tint(P.limewashOld, -0.1));
    boxes(b, Array.from({ length: 10 }, (_, i): Box6 => [-3.4 + i * 0.7, -2.95 + i * 0.7, GH + 0.18, GH + 0.8, GZ - 0.35, GZ - 0.05]), wall);
    boxes(b, Array.from({ length: 10 }, (_, i): Box6 => [-3.4 + i * 0.7, -2.95 + i * 0.7, GH + 0.18, GH + 0.8, GZ - GD + 0.05, GZ - GD + 0.35]), wall);

    // ---- stores across the back
    const sz = -8.6, n = 7, sw = (2 * X - 1.0) / n;
    bx(b, -X + 0.5, X - 0.5, 0, 3.0, ZB + 0.4, sz, br, {});
    floors(b, [[-X + 0.5, X - 0.5, ZB + 0.4, sz]], 3.02, P.dungFloor);
    boxes(b, [[-X + 0.5, X - 0.5, 3, 3.3, sz - 0.25, sz + 0.1]], tint(wall, -0.02));
    for (let i = 0; i < n; i++) {
      const x = -X + 0.5 + (i + 0.5) * sw;
      leaves(b, 1.05, 1.75, i === 3 ? dark : P.oakDark, [x, 0.25, sz], '+z', 0.03);
      flats(b, [[-0.6, 0, 0.13, 1.9], [0.6, 0, 0.13, 1.9], [0, 1.78, 1.5, 0.2]], P.ghatStone, [x, 0.25, sz], '+z', 0.07);
      flats(b, [[0, 2.35, 0.5, 0.25]], dark, [x, 0.25, sz], '+z', 0.03);
      b.box(1.5, 0.25, 0.6, P.ghatStone, { at: [x, 0, sz + 0.3], ...Q });
    }

    // ---- sheds down the sides: thatch on brick piers, sloping in to the yard
    for (const s of [-1, 1]) {
      const zs = [-7.4, -3.4, 0.6, 4.6, 8.6];
      boxes(b, zs.map((z): Box6 => [Math.min(s * 10.2, s * 10.75), Math.max(s * 10.2, s * 10.75), 0, 2.35, z - 0.28, z + 0.28]), br);
      b.box(0.2, 0.2, 17, P.oakSilver, { at: [s * 10.45, 2.33, 0.6], ...Q });
      const o: [number, number][] = [[-14.9, 3.2], [-9.7, 2.36], [-9.6, 2.62], [-12.2, 3.24], [-14.9, 3.62]];
      b.extrude(s < 0 ? o : o.map(([p, q]): [number, number] => [-p, q]).reverse(), 17.6, tint(P.thatchOld, s * 0.02), { at: [0, 0, 0.6] });
      boxes(b, [-1.4, 2.6].map((z): Box6 => [Math.min(s * 11, s * 14.6), Math.max(s * 11, s * 14.6), 0, 0.35, z - 1.4, z + 1.4]), P.mudWall);
      for (let i = 0; i < 9; i++) sack(b, [s * (11.6 + (i % 3) * 0.95), i > 5 ? 0.75 : 0.35, -2.1 + Math.floor((i % 6) / 3) * 0.8 + (i > 5 ? 0.4 : 0)], P.jurakuWall, i, true);
      heap(b, [s * 12.6, 0.35, 2.6], 1.15, s > 0 ? P.wheatRipe : P.white, 0.7);
      heap(b, [s * 12.4, 0.03, 6.4], 1.0, s > 0 ? P.cream : P.oakSilver, 0.6);
      person(b, [s * 11.4, 0.03, 4.6], s > 0 ? P.white : P.norenIndigo, { sit: true, head: s > 0 ? P.sindoor : P.white });
    }

    // ---- the open yard: the scale, heaps, carriers and their beasts
    const cx = -1.6, cz = 0.4;
    const top: [number, number, number] = [cx, 3.3, cz];
    b.loose(() => {
      for (const a of [0.3, 2.4, 4.5]) b.beam([cx + Math.sin(a) * 1.5, 0, cz + Math.cos(a) * 1.5], top, 0.09, 0.09, P.oakSilver, Q);
      b.beam([cx - 1.05, 2.42, cz], [cx + 1.05, 2.52, cz], 0.08, 0.08, P.oakDark, Q);
      b.beam([cx, 2.47, cz], top, 0.04, 0.04, P.oakDark, Q);
      for (const s of [-1, 1]) {
        const y = 0.75 + s * 0.05;
        for (const [dx, dz] of [[-0.42, 0], [0.42, 0], [0, 0.42]]) b.beam([cx + s + dx, y, cz + dz], [cx + s, 2.45, cz], 0.02, 0.02, P.oakDark, Q);
        b.cyl(0.46, 0.06, P.wattle, { at: [cx + s, y, cz], segs: 9, ...Q });
        if (s < 0) sack(b, [cx + s, y + 0.05, cz], P.jurakuWall, 0.4, true);
        else b.box(0.4, 0.34, 0.4, P.ghatStone, { at: [cx + s, y + 0.06, cz], ...Q });
      }
    });
    heap(b, [-5.8, 0.03, -3.6], 1.7, P.wheatRipe, 0.6);
    heap(b, [-2.2, 0.03, -5.2], 1.3, tint(P.wheatRipe, 0.07), 0.6);
    heap(b, [2.4, 0.03, 2.2], 1.0, P.white, 0.75);
    for (const [x, z, r] of [[0.6, -2.0, 0.3], [1.3, -2.4, 1.2], [0.9, -1.2, 2.0]] as const) sack(b, [x, 0.03, z], P.jurakuWall, r);
    person(b, [cx - 0.2, 0.03, cz - 1.3], P.white, { head: P.saffron });
    person(b, [cx + 1.9, 0.03, cz + 0.5], P.limewashOld, { head: P.sindoor, top: P.norenIndigo });
    person(b, [-4.0, 0.03, -2.6], P.cream, { head: P.white });
    const beasts: [number, number, number, boolean][] = [[-5.4, 6.4, 2.6, false], [-6.9, 5.2, 2.2, false], [-4.0, 8.0, 1.8, true], [-7.4, 8.2, 2.8, true]];
    for (const [x, z, r, l] of beasts) packBullock(b, x, z, r, b.pick([P.jurakuWall, P.wattle, tint(P.jurakuWall, -0.05)]), l);
    person(b, [-5.8, 0.03, 7.9], mix(P.sindoor, P.black, 0.2), { head: P.marigold });
    if (b.variant === 0 || trait(b, 'cart') < 0.6) bullockCart(b, [5.6, 0, 6.2], -2.6, { team: false, load: P.jurakuWall });

    // ---- the controller's platform, a carpet, a cloth on poles
    battered(b, 4.4, 0.8, 3.4, 0.12, wall, [5.4, 0, -5.2]);
    boxes(b, [[4.7, 6.1, 0, 0.4, -3.5, -3.0]], P.ghatStone);
    b.loose(() => {
      floors(b, [[3.7, 7.1, -6.5, -4.0]], 0.82, mix(P.sindoor, P.black, 0.15));
      floors(b, [[4.0, 6.8, -6.2, -4.3]], 0.835, P.norenIndigo);
    });
    awning(b, 3.5, 7.3, -6.7, 3.2, -3.8, 2.95, P.cream, { stripe: P.sindoor, posts: 0.8, sag: 0.05, valance: 0.3 });
    b.loose(() => {
      for (const x of [3.56, 7.24]) b.cyl(0.05, 2.4, P.oakSilver, { at: [x, 0.8, -6.66], segs: 4, ...Q });
    });
    person(b, [5.4, 0.84, -5.5], P.white, { sit: true, head: P.glazeTileGreen });
    person(b, [6.4, 0.84, -4.9], P.cream, { sit: true, head: P.white });
    b.loose(() => b.box(0.6, 0.25, 0.4, P.oak, { at: [6.0, 0.84, -4.4], ...Q }));

    neem(b, 8, [8.2, 0, -1.6], { seed: 4 });

    // ---- outside on the road: a cook, a sweetmeat tray, a man asleep on his sacks, a loaded beast going in
    awning(b, -13.6, -10.2, ZF + 0.62, 2.6, 13.8, 2.1, P.jurakuWall, { stripe: P.sindoor, posts: 0, valance: 0.15 });
    battered(b, 3.2, 0.45, 1.0, 0.08, P.mudWall, [-11.9, 0, 12.6]);
    b.loose(() => b.cone(0.42, 0.3, P.iron, { at: [-12.6, 0.75, 12.6], rot: [Math.PI, 0, 0], segs: 8, ...Q }));
    for (let i = 0; i < 3; i++) heap(b, [-11.9 + i * 0.55, 0.45, 12.7], 0.24, [P.cream, P.saffron, P.marigold][i], 0.8);
    person(b, [-10.4, 0, 12.6], P.white, { sit: true, head: P.saffron });
    person(b, [-11.6, 0, 13.6], P.norenIndigo, { head: P.white });
    for (let i = 0; i < 5; i++) sack(b, [8.2 + (i % 3) * 1.0, i > 2 ? 0.42 : 0, 12.7 + (i > 2 ? 0.05 : 0)], P.jurakuWall, i, true);
    packBullock(b, 0.4, 11.4, Math.PI, P.jurakuWall);
    person(b, [-0.7, 0, 12.6], P.cream, { head: P.sindoor });
    cow(b, [12.6, 0, 13.0], -1.4, { lying: true });

    // torches at the gate, a lamp by the controller
    for (const s of [-1, 1]) {
      b.loose(() => b.beam([s * 2.34, 2.7, GZ + 0.05], [s * 2.3, 3.2, GZ + 0.35], 0.07, 0.07, P.oakDark, Q));
      flame(b, [s * 2.3, 3.18, GZ + 0.36], 3.6);
    }
    flame(b, [4.2, 0.84, -4.6], 2.6, 0.84);
    b.collider(X - 1.9, 1.2, { at: [-(X + 1.9) / 2, 0, ZF] });
    b.collider(X - 1.9, 1.2, { at: [(X + 1.9) / 2, 0, ZF] });
    for (const s of [-1, 1]) {
      b.collider(1.0, ZF - ZB, { at: [s * X, 0, (ZF + ZB) / 2] });
      b.collider(2.2, GD, { at: [s * 2.8, 0, GZ - GD / 2] });
    }
    b.collider(2 * X, 4.6, { at: [0, 0, -10.8] });
    b.collider(4.4, 3.4, { at: [5.4, 0, -5.2] });
  },
};
