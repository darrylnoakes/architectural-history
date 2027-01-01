import { P, bullockCart, cow, mix, neem, tint, type BuildingDef } from '@ah/kit';
import { Bag, bars, boxes, ground, heap, posts, pots, ring, smoke, wellHead, type Bx, type V } from './shared';

/*
 * An indigo works on the edge of a village, 34 x 30, open to the field track at +z. Levels: the two
 * square steeping vats stand in a masonry block 1.75 m high, their floors at 0.15; the two round
 * beating vats in front are sunk, rims at 0.4, floors at -0.9, the bowl in each floor to -1.3. The
 * ground is dug 1.7 m deep over x -13.6..5.6, z -4.0..5.2, all of it under the paving.
 */
const VX = [-8.2, 0.2], RZ = 0.6, R = 2.55, SQ = -5.6, TOP = 1.75;

export const indigoVats: BuildingDef = {
  id: 'indigo-vats',
  name: 'Indigo works',
  style: 'Mughal rural industry',
  date: 'c. 1605',
  summary:
    'Blue for the cloth of Asia and Europe is made in the fields round here. Cut indigo plants are pressed down under water in a square plastered vat for about sixteen hours, then the liquor runs into a round vat below, where men beat it until the blue separates and sinks as mud. ' +
    'The best came from round Bayana, 80 km to the south-west, and in the 1620s the Dutch factor Francisco Pelsaert described the work there: these vats follow him. ' +
    'Merchants of Agra, then the Dutch and English companies, bought it for the wool dyers of Europe, until cheaper indigo from the West Indies, and at the end of the 1700s from Bengal, took the trade.',
  materials: ['small brick in lime mortar', 'waterproof lime plaster', 'mud walls and thatch', 'indigo plant, water and ashes'],
  modelledOn:
    'After the two-vat method described for the Bayana country by Francisco Pelsaert in his report (Remonstrantie) of about 1626 and by the Englishman William Finch about 1610: a rectangular vat, a round one somewhat lower and a bowl in its floor. Sizes, the well and the sheds are our own guess.',
  influences: ['cotton-cloth'],
  revisions: [
    { year: 1795, note: 'From the 1780s Europeans set up indigo factories in Bengal, and soon in the Doab. In the new method the blue mud was boiled in a copper before it was pressed and dried, so a boiling house with a chimney and a drying shed have been added.' },
  ],
  lookFor: [
    { label: 'Steeping vat', note: 'About a man’s height deep and plastered with lime. Beams and stones hold the leaves under water while they ferment.', at: [VX[1], 2.0, SQ] },
    { label: 'Beating vat', note: 'Lower than the first, so that the liquor runs down into it. Men stir and beat it for hours, and air turns the green water blue.', at: [VX[1], 0.6, RZ] },
    { label: 'Bowl in the floor', note: 'When the beating stops the blue sinks into a small hollow in the middle, the water is let off, and the mud is scooped out.', at: [VX[0], -0.4, RZ] },
    { label: 'Drying ground', note: 'The mud is drained in cloth, rolled into balls and dried on a bed of ashes.', at: [10.8, 0.45, 6.4] },
    { label: 'Well and bullock ramp', note: 'Two bullocks walk down a slope and haul up a leather bag of water. The vats swallow hundreds of bags.', at: [9.6, 2.4, -7.6] },
  ],
  build(b) {
    const later = b.since(1795);
    const lime = P.limewashOld, brick = P.lakhauri, wood = P.oakSilver, blue = 0x26355e, plant = 0x5f7f4c;
    const yard = tint(P.dungFloor, 0.02);

    // ---- the cut for the two round vats, and the pavement that covers its edges
    const x0 = VX[0] - 5.4, x1 = VX[1] + 5.4, z0 = RZ - 4.6, z1 = RZ + 4.6;
    b.dig([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], 1.7, { slope: 1.5, color: P.mud });
    const hole = (x: number): [number, number][] => ring(x, RZ, R + 0.02, 20);
    ground(b, [[x0 - 0.1, z0 - 0.1], [x1 + 0.1, z0 - 0.1], [x1 + 0.1, z1 + 0.1], [x0 - 0.1, z1 + 0.1]], mix(brick, lime, 0.55), { y: 0.1, t: 0.25, holes: [hole(VX[0]), hole(VX[1])] });
    ground(b, [[-16.6, -14.4], [16.6, -14.4], [16.6, 11], [11, 14.6], [-10, 14.4], [-16.6, 11]], yard, { holes: [[[x0, z0], [x1, z0], [x1, z1], [x0, z1]]] });

    // ---- the round beating vats
    for (const [i, x] of VX.entries()) {
      new Bag().turn(x, RZ, [[R + 0.42, 0.05], [R + 0.38, 0.42], [R, 0.42], [R - 0.05, -0.9], [0.62, -1.0], [0.45, -1.3], [0, -1.32]], 20).put(b, lime);
      if (i === 0) {
        // drained: the bowl holds the blue mud
        new Bag().turn(x, RZ, [[0.56, -1.08], [0, -1.08]], 14).put(b, blue, { jitter: false });
        new Bag().turn(x, RZ, [[1.7, -0.945], [0.64, -0.985]], 14).put(b, mix(blue, lime, 0.45), { jitter: false });
        // a short ladder to climb in by
        b.loose(() => bars(b, [[[x + 1.5, -0.93, RZ + 0.6], [x + 2.6, 0.95, RZ + 0.9], 0.08], [[x + 1.4, -0.93, RZ + 1.1], [x + 2.5, 0.95, RZ + 1.4], 0.08], ...[0.2, 0.42, 0.64].map((k) => [[x + 1.5 + 1.1 * k, -0.93 + 1.88 * k, RZ + 0.6 + 0.3 * k], [x + 1.4 + 1.1 * k, -0.93 + 1.88 * k, RZ + 1.1 + 0.3 * k], 0.06] as [V, V, number])], wood));
      } else {
        new Bag().turn(x, RZ, [[R, -0.12], [0, -0.12]], 20).put(b, mix(blue, P.water, 0.22), { mat: 'glass', jitter: false });
        new Bag().turn(x, RZ, [[1.9, -0.1], [1.35, -0.1]], 14).put(b, mix(blue, P.white, 0.45), { jitter: false });
        // beating staves resting on the rim, each with a paddle
        b.loose(() => bars(b, [[[x - 1.1, -0.3, RZ + 0.9], [x - 2.3, 1.5, RZ + 2.9], 0.07], [[x + 0.7, -0.3, RZ + 1.0], [x + 1.6, 1.5, RZ + 3.1], 0.07], [[x + 1.2, -0.3, RZ - 0.4], [x + 3.4, 1.3, RZ - 0.2], 0.07]], wood));
      }
    }

    // ---- the block of square steeping vats: floors at 0.15, steps up at the left-hand end
    const w = 5.0, d = 4.6, t = 0.55, B = new Bag();
    const bx0 = VX[0] - w / 2 - t, bx1 = VX[1] + w / 2 + t, mid = (VX[0] + VX[1]) / 2;
    B.box((bx0 + bx1) / 2, 0, SQ - d / 2 - t / 2, bx1 - bx0, TOP, t).box((bx0 + bx1) / 2, 0, SQ + d / 2 + t / 2, bx1 - bx0, TOP, t);
    B.box(bx0 + t / 2, 0, SQ, t, TOP, d).box(bx1 - t / 2, 0, SQ, t, TOP, d).box(mid, 0, SQ, VX[1] - VX[0] - w, TOP, d);
    B.put(b, lime);
    boxes(b, [[(bx0 + bx1) / 2, 0, SQ + d / 2 + t, bx1 - bx0 + 0.02, 0.5, 0.08], [(bx0 + bx1) / 2, 0, SQ - d / 2 - t, bx1 - bx0 + 0.02, 0.5, 0.08]], brick);
    for (const [i, x] of VX.entries()) {
      b.box(w, 0.1, d, lime, { at: [x, 0.05, SQ] });
      if (i === 0) {
        // empty but for spent stalks
        heap(b, x - 0.6, SQ + 0.3, 1.7, 0.5, mix(plant, P.wattle, 0.5), { y: 0.15 });
      } else {
        b.box(w, 0.1, d, mix(plant, blue, 0.35), { at: [x, 1.2, SQ], mat: 'glass', jitter: false });
        heap(b, x, SQ, 2.1, 0.22, plant, { y: 1.24, n: 11 });
        boxes(b, [-1.3, 0, 1.3].map((u) => [x + u, 1.42, SQ, 0.2, 0.18, d - 0.1] as Bx), wood);
        boxes(b, [[x - 1.3, 1.6, SQ - 1.1, 0.5, 0.3, 0.45], [x, 1.6, SQ + 0.9, 0.55, 0.3, 0.45], [x + 1.3, 1.6, SQ - 0.3, 0.5, 0.32, 0.5], [x - 1.2, 1.6, SQ + 1.3, 0.45, 0.28, 0.45]], P.sikriRed);
      }
      // the outlet: a clay spout through the wall and over the rim of the round vat
      b.beam([x, 0.62, SQ + d / 2 + t - 0.05], [x, 0.5, RZ - R + 0.1], 0.34, 0.2, brick);
      b.box(0.24, 0.24, 0.1, wood, { at: [x, 0.62, SQ + d / 2 + t + 0.02] });
    }
    b.stairs(1.6, TOP, 2.2, 7, tint(lime, -0.03), { at: [bx0 - 1.1, 0, SQ], rotY: -Math.PI / 2 });

    // ---- the well: a masonry ring on a mound, two posts, a pulley, the ramp running away to the right
    const W: V = [9.6, 0, -7.6];
    b.cyl(2.7, 0.6, tint(P.mudWall, 0.03), { at: W, rTop: 2.2, segs: 14 });
    b.group({ at: [0, 0.55, 0] }, () => wellHead(b, W[0], W[2], 0.95, 0.5, brick));
    boxes(b, [[W[0], 0.5, W[2] - 1.45, 0.34, 2.0, 0.34], [W[0], 0.5, W[2] + 1.45, 0.34, 2.0, 0.34]], brick);
    b.box(0.2, 0.2, 3.5, wood, { at: [W[0], 2.4, W[2]] });
    b.log(0.32, 0.14, wood, { at: [W[0], 1.95, W[2]], segs: 10 });
    b.beam([W[0] + 0.3, 2.25, W[2]], [W[0] + 4.6, 1.25, W[2]], 0.04, 0.04, P.rushMat);
    for (const s of [1, -1]) cow(b, [W[0] + 5.6, 0.2, W[2] + s * 0.5], Math.PI / 2, { color: s > 0 ? 0xddd6c8 : 0xcfc4b0 });
    b.box(0.12, 0.12, 1.7, wood, { at: [W[0] + 6.5, 1.32, W[2]] });
    b.beam([W[0], 1.9, W[2]], [W[0], 1.2, W[2]], 0.04, 0.04, P.rushMat);
    b.extrude([[2.1, 0.58], [6.9, 0.06], [6.9, 0], [2.1, 0]], 2.4, tint(P.mudWall, 0.02), { at: [W[0], 0, W[2]] });
    // the channel along the back of the vats, on a low wall that falls towards them
    b.box(W[0] - bx1 - 0.6, 1.0, 0.7, brick, { at: [(W[0] - 1.2 + bx1) / 2, 0, W[2]] });
    boxes(b, [[(W[0] - 1.2 + bx1) / 2, 1.0, W[2] - 0.28, W[0] - bx1 - 0.6, 0.85, 0.14], [(W[0] - 1.2 + bx1) / 2, 1.0, W[2] + 0.28, W[0] - bx1 - 0.6, 0.85, 0.14]], lime);
    b.box(W[0] - bx1 - 0.6, 0.72, 0.42, P.water, { at: [(W[0] - 1.2 + bx1) / 2, 1.0, W[2]], mat: 'glass', jitter: false });

    // ---- the thatched store, mud walls, at the back right
    const S = { x: 9.8, z: -12.2, w: 9, d: 3.8, h: 2.3 };
    b.box(S.w, S.h, S.d, P.gobarPlaster, { at: [S.x, 0, S.z] });
    b.gable(S.w, S.d, 1.7, P.thatchOld, { at: [S.x, S.h, S.z], overhang: 0.6, thick: 0.28, wall: P.gobarPlaster });
    b.box(S.w + 1.2, 0.2, 0.5, P.thatch, { at: [S.x, S.h + 1.9, S.z] });
    b.panel(1.2, 1.8, P.oakDark, { at: [S.x - 1.6, 0, S.z + S.d / 2], facing: '+z' });
    b.panel(0.5, 0.45, P.oakDark, { at: [S.x + 2.2, 1.35, S.z + S.d / 2], facing: '+z' });
    b.panel(0.5, 0.45, P.oakDark, { at: [S.x, 1.35, S.z - S.d / 2], facing: '-z' });
    b.box(0.12, 0.12, 0.08, P.windowLit, { at: [S.x - 0.6, 1.6, S.z + S.d / 2 + 0.02], jitter: false });
    b.light([S.x - 1, 0, S.z + S.d / 2 + 1], 2.6, 0xffb060);

    // ---- cloths of draining mud on a frame, balls drying on ashes
    ground(b, [[7.4, 3.4], [15.2, 3.4], [15.2, 9.4], [7.4, 9.4]], 0x9a958a, { y: 0.09, t: 0.08 });
    const balls = new Bag();
    for (let i = 0; i < 11; i++) for (let j = 0; j < 8; j++) {
      const x = 7.9 + i * 0.68, z = 3.9 + j * 0.7, r = 0.15;
      balls.turn(x, z, [[r * 0.8, 0.09], [r, 0.17], [0, 0.3]], 5);
    }
    b.loose(() => balls.put(b, blue));
    b.loose(() => {
      bars(b, [[[7.6, 1.5, 0.9], [14.6, 1.5, 0.9], 0.09], ...[7.6, 11.1, 14.6].map((x) => [[x, 0, 0.9], [x, 1.6, 0.9], 0.1] as [V, V, number])], wood);
      for (const x of [8.5, 9.9, 12.1, 13.6]) new Bag().turn(x, 0.9, [[0.06, 0.45], [0.42, 0.65], [0.36, 1.05], [0.08, 1.5]], 7).put(b, mix(blue, P.white, 0.18));
    });
    pots(b, [[8.5, 0.05, 0.9], [9.9, 0.05, 0.9], [12.1, 0.05, 0.9], [13.6, 0.05, 0.9]], 0.3, P.terracotta, { dish: true });
    pots(b, [[5.9, 0.1, 3.0], [5.9, 0.1, 3.8]], 0.32, P.terracotta);

    // ---- the plant: a load coming in, a stack by the vats, a strip still growing
    bullockCart(b, [-3.6, 0.05, 10.6], -Math.PI / 2, { load: plant });
    heap(b, -14.4, -1.2, 1.5, 1.2, plant, { sz: 1.5 });
    heap(b, -13.6, -11.6, 2.0, 0.9, mix(plant, P.wattle, 0.55), { sx: 1.5 });
    const crop = new Bag();
    for (const z of [8.6, 9.7, 10.8, 11.9]) for (let x = -15.9; x < -8.6; x += 1.05) crop.turn(x, z + 0.1 * Math.sin(x * 3), [[0.32, 0.05], [0.46, 0.45], [0, 0.95]], 5);
    b.lasting(() => crop.put(b, plant));
    neem(b, 10, [-9.6, 0, -12.8], { seed: 9 });
    b.tree(1.7, { at: [15.4, 0, 11.6], kind: 'bush' });

    b.collider(bx1 - bx0, d + 2 * t, { at: [mid, 0, SQ] }); b.collider(S.w, S.d, { at: [S.x, 0, S.z] }); b.collider(4.4, 4.4, { at: W });
    for (const x of VX) b.collider(5.4, 5.4, { at: [x, 0, RZ] });

    // ================= the boiling house and the drying shed of the European method
    if (later) {
      const H = { x: 0.2, z: -11.6, w: 8, d: 4.4, h: 3.2 };
      b.box(H.w, H.h, H.d, lime, { at: [H.x, 0, H.z], jitter: false });
      boxes(b, [[H.x, H.h, H.z, H.w + 0.3, 0.2, H.d + 0.3], [H.x, H.h + 0.2, H.z + H.d / 2 - 0.1, H.w, 0.35, 0.2], [H.x, H.h + 0.2, H.z - H.d / 2 + 0.1, H.w, 0.35, 0.2], [H.x - H.w / 2 + 0.1, H.h + 0.2, H.z, 0.2, 0.35, H.d], [H.x + H.w / 2 - 0.1, H.h + 0.2, H.z, 0.2, 0.35, H.d]], tint(lime, -0.04), { jitter: false });
      b.panel(1.2, 2.1, P.doorGreen, { at: [H.x + 1.6, 0, H.z + H.d / 2], facing: '+z', shape: 'round' });
      b.panel(1.0, 0.9, 0x2b2422, { at: [H.x - 1.8, 0.1, H.z + H.d / 2], facing: '+z', shape: 'round' });
      b.panel(0.6, 0.4, 0xe8762c, { at: [H.x - 1.8, 0.12, H.z + H.d / 2], facing: '+z', shape: 'round', depth: 0.08, glow: true });
      for (const u of [-2, 2]) b.panel(0.9, 1.0, P.oakDark, { at: [H.x + u, 1.5, H.z - H.d / 2], facing: '-z' });
      b.box(1.0, 5.6, 1.0, brick, { at: [H.x - 3.2, 0, H.z - 1.4], jitter: false });
      b.box(1.2, 0.25, 1.2, tint(brick, -0.05), { at: [H.x - 3.2, 5.6, H.z - 1.4], jitter: false });
      smoke(b, [H.x - 3.2, 5.9, H.z - 1.4], 0.45, 0xaaa69e, 4);
      posts(b, [-3.2, 0, 3.2].flatMap((u) => [[11 + u, 11.0], [11 + u, 13.4]] as [number, number][]), 2.4, 0.09, wood);
      b.gable(7, 2.8, 1.0, P.thatch, { at: [11, 2.35, 12.2], overhang: 0.45, thick: 0.22, wall: P.thatchOld, jitter: false });
      boxes(b, [0.5, 1.1, 1.7].map((y) => [11, y, 12.2, 6.2, 0.06, 1.8] as Bx), wood, { jitter: false });
      b.loose(() => boxes(b, [0.56, 1.16, 1.76].flatMap((y) => Array.from({ length: 9 }, (_, i) => [8.3 + i * 0.68, y, 12.2, 0.42, 0.16, 1.4] as Bx)), blue, { jitter: false }));
      b.collider(H.w, H.d, { at: [H.x, 0, H.z] });
    }
  },
};
