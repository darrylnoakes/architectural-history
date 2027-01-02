import { P, cow, mix, neem, tint, type BuildingDef } from '@ah/kit';
import { Bag, bars, boxes, ground, heap, posts, pots, ring, scatter, smoke, type V } from './shared';

/*
 * A yard of about 550 BC, 38 x 34, open to the track at +z. Right: the iron worker (furnace under a
 * thatch, charcoal, slag, a forge shed). Left: the potter (wheel, kiln, rows of dishes). Behind: the
 * family's round hut. Nothing is dug.
 */
const EMBER = 0xe8762c;
const F: V = [7.2, 0, 1.2];
const K: V = [-10.2, 0, -2.6];

export const smithsYard: BuildingDef = {
  id: 'smiths-yard',
  name: 'Smith’s and potter’s yard',
  style: 'Early Iron Age craft',
  date: 'c. 550 BC',
  summary:
    'Two trades that live by fire share a yard on the edge of the village. One family smelts and forges iron for hoes, knives and arrowheads; the other throws pots and fires them in a small round kiln. ' +
    'Diggers find the hard parts of such a yard: iron tools, lumps of slag, now and then the burnt base of a small clay furnace, and great numbers of grey dishes and later glossy black ones. ' +
    'The roofs, the goatskin bellows and the way the work is laid out are supplied from smiths and potters who still worked in this way in recent centuries.',
  materials: ['clay and chaff for furnace and kiln', 'charcoal and brushwood', 'wattle, mud and thatch', 'iron', 'grey and black pottery'],
  modelledOn:
    'A general reconstruction, not one excavated yard. Iron tools are known from sites of the Painted Grey Ware people in the upper Ganges and Yamuna country, such as Atranjikhera and Jakhera, and slag from the first of these; the lowest levels dug at Mathura are dated from about 600 BC. The potter’s kiln and the bellows follow later village practice.',
  revisions: [
    { year: -180, note: 'In the second century BC the town was making copper things as well, and casting coins in clay moulds. A coppersmith has set up under a lean-to here, with a little furnace, crucibles and a row of moulds. The arrangement is imagined.' },
  ],
  lookFor: [
    { label: 'Smelting furnace (bloomery)', note: 'A waist-high pot of clay packed with charcoal and ore. The iron never melts: it gathers as a spongy lump, the bloom, to be hammered clean.', at: [F[0], 1.45, F[2]] },
    { label: 'Goatskin bellows', note: 'Two skins pressed in turn give a steady blast through a clay pipe. Skins rot, so this is known only from later smiths.', at: [F[0] - 1.9, 0.85, F[2]] },
    { label: 'Slag heap', note: 'The glassy waste of smelting. It lasts for ever, and is often the only sign that iron was made in a place.', at: [13.8, 0.95, 4.6] },
    { label: 'Potter’s kiln', note: 'Fire below, pots above on a floor with holes, and a loose cover of sherds and clay on top. The heat rises through the pots.', at: [K[0], 1.95, K[2]] },
    { label: 'Dishes set out to dry', note: 'Thin grey dishes and bowls, thrown on a wheel, were the good tableware of the time; a glossy black ware follows about 600 to 500 BC.', at: [-9.6, 0.4, 7.2] },
  ],
  build(b) {
    const later = b.since(-180);
    const wood = P.oakSilver, clay = tint(P.cob, -0.07), mud = P.mudWall, coal = 0x2b2928;
    ground(b, [[-18, -9], [-11, -15], [2, -16], [15, -13], [18, -4], [17.5, 9], [12, 14.5], [3, 16.4], [-9, 15.4], [-17.5, 10]], tint(P.dungFloor, 0.02));
    ground(b, ring(F[0] + 1, F[2] + 1.5, 6, 14, 0.12), tint(P.dungFloor, -0.12), { y: 0.07, t: 0.04 });

    // ---- the furnace: a tapering clay shaft on a low bank, its thatch open on every side
    new Bag().turn(F[0], F[2], [[1.35, 0.05], [1.1, 0.3], [0.72, 0.32], [0.5, 1.3], [0.36, 1.3], [0.3, 1.12]], 10).put(b, tint(P.brickOrange, -0.08));
    b.loose(() => b.cyl(0.32, 0.06, EMBER, { at: [F[0], 1.1, F[2]], segs: 9, glow: true, jitter: false }));
    b.loose(() => b.box(0.42, 0.34, 0.3, EMBER, { at: [F[0], 0.32, F[2] + 0.56], glow: true, jitter: false }));
    b.light([F[0], 0, F[2] + 1.2], 4.5, 0xff8a3a);
    b.loose(() => { for (const s of [0.42, -0.42]) {
      b.blob(0.42, tint(P.oakDark, 0.06), { at: [F[0] - 2.1, 0.4, F[2] + s], stretch: [1.45, 0.72, 0.8], detail: 1 });
      b.beam([F[0] - 1.6, 0.4, F[2] + s], [F[0] - 0.55, 0.42, F[2] + s * 0.25], 0.12, 0.12, clay);
      b.beam([F[0] - 2.6, 0.62, F[2] + s], [F[0] - 2.9, 1.0, F[2] + s], 0.05, 0.05, wood);
    } });
    // the shelter stands behind and over it, high enough for the heat
    const pc: [number, number][] = [[F[0] - 3.2, F[2] - 2.6], [F[0] + 2.6, F[2] - 2.6], [F[0] - 3.2, F[2] + 1.9], [F[0] + 2.6, F[2] + 1.9]];
    posts(b, pc, 2.75, 0.1, wood);
    const cx = F[0] - 0.3, cz = F[2] - 0.35;
    bars(b, [[[cx - 3.2, 2.72, cz - 2.25], [cx + 3.2, 2.72, cz - 2.25], 0.12], [[cx - 3.2, 2.72, cz + 2.25], [cx + 3.2, 2.72, cz + 2.25], 0.12]], wood);
    b.gable(5.8, 4.5, 1.25, P.thatch, { at: [cx, 2.72, cz], overhang: 0.55, thick: 0.24, wall: P.thatchOld });
    b.box(7, 0.2, 0.5, P.thatchOld, { at: [cx, 4.12, cz] });

    // ---- charcoal, ore and slag
    heap(b, 11.8, -1.2, 1.25, 0.95, coal);
    scatter(b, 11.2, 0.6, 1.4, 0.8, 12, 0.13, coal);
    heap(b, 13.8, 4.6, 1.5, 0.85, 0x4a3f3a, { sx: 1.2 });
    scatter(b, 12.6, 6.2, 1.8, 1.0, 16, 0.16, 0x3b3330);
    heap(b, 9.6, 4.9, 0.65, 0.45, 0x8a4a34);

    // ---- the forge: a low shed with mud walls on three sides
    const S = { x: 10.4, z: -8.6, w: 6.4, d: 4.4, h: 2.1 };
    boxes(b, [[S.x, 0, S.z - S.d / 2, S.w, S.h, 0.4], [S.x - S.w / 2 + 0.2, 0, S.z, 0.4, S.h, S.d], [S.x + S.w / 2 - 0.2, 0, S.z, 0.4, S.h, S.d]], mud);
    posts(b, [[S.x - 1.1, S.z + S.d / 2 - 0.1], [S.x + 1.1, S.z + S.d / 2 - 0.1]], S.h, 0.09, wood);
    b.box(S.w, 0.14, 0.16, wood, { at: [S.x, S.h - 0.05, S.z + S.d / 2 - 0.1] });
    b.gable(S.w, S.d, 1.55, P.thatchOld, { at: [S.x, S.h, S.z], overhang: 0.6, thick: 0.26, wall: mud });
    b.box(S.w + 1.2, 0.18, 0.45, P.thatch, { at: [S.x, S.h + 1.72, S.z] });
    heap(b, S.x - 1.4, S.z + 0.9, 0.6, 0.2, coal);
    b.loose(() => b.cyl(0.22, 0.1, EMBER, { at: [S.x - 1.4, 0.16, S.z + 0.9], segs: 7, glow: true, jitter: false }));
    // the anvil stone out in the light, with a bloom and tools on a mat
    b.loose(() => {
      b.blob(0.5, P.granite, { at: [8.6, 0.22, -4.9], stretch: [1.2, 0.75, 0.9], detail: 1 });
      b.blob(0.17, 0x5a4238, { at: [8.55, 0.66, -4.9], detail: 0 });
      b.beam([9.0, 0.1, -4.3], [9.75, 0.16, -4.0], 0.05, 0.05, wood);
      b.box(0.22, 0.16, 0.16, P.iron, { at: [9.8, 0.08, -3.98], rotY: 0.35 });
      b.box(1.7, 0.03, 1.0, P.rushMat, { at: [12.6, 0.06, -4.2], rotY: 0.15 });
      boxes(b, [-0.6, -0.3, 0, 0.3, 0.6].map((u, i) => [12.6 + u, 0.09, -4.2 + (i % 2) * 0.1, 0.07, 0.04, 0.5]), P.iron);
    });

    // ---- the potter's kiln: round, waist high, with a stoke hole and a loose cover
    new Bag().turn(K[0], K[2], [[1.55, 0.02], [1.4, 1.15], [1.2, 1.15], [1.15, 1.25], [0.75, 1.72], [0.3, 1.9], [0, 1.92]], 12).put(b, mix(P.kiln, P.mudWall, 0.35));
    scatter(b, K[0], K[2], 0.75, 0.75, 9, 0.16, P.terracotta, 1.66);
    b.box(1.3, 0.7, 0.9, clay, { at: [K[0], 0, K[2] + 1.7] });
    b.loose(() => b.panel(0.62, 0.52, EMBER, { at: [K[0], 0.05, K[2] + 2.15], facing: '+z', shape: 'round', glow: true }));
    b.light([K[0], 0, K[2] + 2.8], 3.5, 0xff8a3a);
    smoke(b, [K[0], 1.9, K[2]], 0.5, 0xb4b1aa, 4);
    heap(b, K[0] + 0.9, K[2] + 3.4, 0.7, 0.22, 0x8f8a82);
    // brushwood
    b.loose(() => bars(b, Array.from({ length: 16 }, (_, i) => [[-15.6 + (i % 4) * 0.22, 0.15 + Math.floor(i / 4) * 0.2, -3.6 + (i % 3) * 0.15], [-14.9 + (i % 5) * 0.2, 0.2 + Math.floor(i / 4) * 0.2, -0.6 - (i % 2) * 0.3], 0.09] as [V, V, number]), P.bark));

    // ---- wheel and clay under a small thatch
    const W: V = [-12.6, 0, 3.6];
    posts(b, [[W[0] - 1.8, W[2] - 1.5], [W[0] + 1.8, W[2] - 1.5], [W[0] - 1.8, W[2] + 1.5], [W[0] + 1.8, W[2] + 1.5]], 2.2, 0.08, wood);
    b.gable(3.6, 3, 0.95, P.thatch, { at: [W[0], 2.2, W[2]], overhang: 0.45, thick: 0.2, wall: P.thatchOld });
    b.loose(() => {
      b.cyl(0.55, 0.14, clay, { at: [W[0], 0.24, W[2] + 0.3], segs: 12 });
      b.cyl(0.1, 0.24, wood, { at: [W[0], 0, W[2] + 0.3], segs: 6 });
    });
    pots(b, [[W[0], 0.38, W[2] + 0.3]], 0.2, tint(P.wattle, -0.12));
    heap(b, W[0] - 2.9, W[2] + 0.6, 0.85, 0.6, tint(P.wattle, -0.14));
    // dishes on mats: raw, grey and glossy black
    const rows: [number, number, number][] = [[-12.0, 7.0, tint(P.wattle, -0.08)], [-9.6, 7.2, 0x9a9c9e], [-7.2, 7.0, 0x9a9c9e], [-4.9, 7.5, 0x2c2b2e]];
    for (const [x, z, c] of rows) {
      b.loose(() => b.box(2.0, 0.04, 2.7, P.rushMat, { at: [x, 0.05, z] }));
      pots(b, Array.from({ length: 12 }, (_, i) => [x - 0.6 + (i % 3) * 0.6, 0.09, z - 0.95 + Math.floor(i / 3) * 0.63] as V), 0.24, c, { dish: true, n: 6 });
    }
    pots(b, [[-7.2, 0.05, 2.2], [-6.6, 0.05, 2.7], [-7.4, 0.05, 2.9]], 0.36, P.terracotta);
    pots(b, [[-6.4, 0.05, 1.9]], 0.3, P.terracotta);

    // ---- the family's hut, round, with a cone of thatch
    const H: V = [-2.6, 0, -9.4];
    new Bag().turn(H[0], H[2], [[2.55, 0], [2.5, 1.9], [2.2, 1.9]], 14).put(b, P.gobarPlaster);
    new Bag().turn(H[0], H[2], [[2.2, 1.95], [3.15, 1.45], [3.1, 1.75], [0.5, 4.1], [0.18, 4.45], [0, 4.5]], 14).put(b, P.thatchOld);
    b.panel(0.9, 1.65, tint(P.oakDark, -0.05), { at: [H[0], 0, H[2] + 2.5], facing: '+z', depth: 0.07 });
    b.box(1.8, 0.14, 0.9, P.gobarPlaster, { at: [H[0], 0, H[2] + 3.0] });
    pots(b, [[H[0] + 1.7, 0.05, H[2] + 3.0], [H[0] + 2.3, 0.05, H[2] + 2.6]], 0.27, P.terracotta);
    b.box(0.7, 0.18, 0.5, clay, { at: [H[0] - 2.6, 0.05, H[2] + 3.4] });

    // ---- a thorn fence round the back and sides
    const line: [number, number][] = [[17.4, 7], [18, -4], [15.4, -13.2], [2, -16.2], [-10.8, -15.4], [-17.8, -9.2], [-17.8, 3]];
    const FB = new Bag(), FP: [number, number][] = [];
    for (let i = 0; i + 1 < line.length; i++) {
      const [x0, z0] = line[i], [x1, z1] = line[i + 1], n = Math.round(Math.hypot(x1 - x0, z1 - z0) / 2.4);
      for (let k = 0; k < n; k++) {
        const u = k / n, v = (k + 1) / n, p: V = [x0 + (x1 - x0) * u, 0, z0 + (z1 - z0) * u], q: V = [x0 + (x1 - x0) * v, 0, z0 + (z1 - z0) * v];
        FP.push([p[0], p[2]]);
        FB.bar([p[0], 0.42, p[2]], [q[0], 0.55, q[2]], 0.35, 0.5).bar([p[0], 0.95, p[2]], [q[0], 0.8, q[2]], 0.22, 0.3);
      }
    }
    FB.put(b, tint(P.wattle, -0.12));
    posts(b, FP, 1.3, 0.06, wood, { n: 4 });
    neem(b, 9.5, [3.4, 0, -13], { seed: 4 });
    cow(b, [2.6, 0, 9.4], -0.9, { lying: true });
    b.tree(1.5, { at: [-16.4, 0, -11.6], kind: 'bush' });

    b.collider(3, 3, { at: [F[0], 0, F[2]] }); b.collider(S.w, S.d, { at: [S.x, 0, S.z] });
    b.collider(3.4, 3.4, { at: K }); b.collider(4.8, 4.8, { at: H });

    // ================= the coppersmith, second century BC
    if (later) {
      const C: V = [0.6, 0, 3.2];
      posts(b, [[C[0] - 1.7, C[2] - 1.2], [C[0] + 1.7, C[2] - 1.2]], 2.4, 0.08, wood);
      posts(b, [[C[0] - 1.7, C[2] + 1.2], [C[0] + 1.7, C[2] + 1.2]], 1.9, 0.08, wood);
      b.beam([C[0], 2.55, C[2] - 1.6], [C[0], 1.95, C[2] + 1.7], 4.2, 0.18, P.thatch, { jitter: false });
      new Bag().turn(C[0] - 0.7, C[2] + 0.2, [[0.55, 0.05], [0.42, 0.6], [0.28, 0.6], [0.2, 0.45]], 9).put(b, tint(P.brickOrange, -0.05), { jitter: false });
      b.loose(() => b.cyl(0.26, 0.05, EMBER, { at: [C[0] - 0.7, 0.48, C[2] + 0.2], segs: 8, glow: true, jitter: false }));
      pots(b, [[C[0] + 0.3, 0.06, C[2] + 0.6], [C[0] + 0.65, 0.06, C[2] + 0.3]], 0.13, P.kiln, { n: 6 });
      b.loose(() => {
        b.box(2.4, 0.04, 0.9, P.rushMat, { at: [C[0], 0.05, C[2] + 2.5], jitter: false });
        boxes(b, Array.from({ length: 6 }, (_, i) => [C[0] - 0.95 + i * 0.38, 0.09, C[2] + 2.4, 0.26, 0.12, 0.34]), P.terracotta, { jitter: false });
        boxes(b, [[C[0] + 0.7, 0.21, C[2] + 2.75, 0.5, 0.06, 0.12], [C[0] + 0.2, 0.09, C[2] + 2.8, 0.3, 0.1, 0.2]], 0xb8703c, { jitter: false });
      });
    }
  },
};
