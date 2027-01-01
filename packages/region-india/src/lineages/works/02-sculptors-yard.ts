import { P, bullockCart, mix, neem, tint, type Builder, type BuildingDef } from '@ah/kit';
import { Bag, bars, boxes, ground, heap, posts, pots, ring, scatter, tileRoof, wellHead, type Bx, type V } from './shared';

/*
 * A carvers' yard of the Kushan town, 38 x 34, open to the road at +z. Stone comes in at the front
 * right on carts, is roughed out in the middle, finished in the long shed at the back left and leaves
 * wrapped in matting at the front left. No image is modelled: tall pieces are roughed-out blocks.
 */
const STONE = P.mathuraSpotted, RAW = tint(P.sikriRed, 0.05), CREAM = mix(0xe6d3bb, P.mathuraSpotted, 0.25), TILE = mix(P.khaprail, P.mudWall, 0.35);

/** The cream flecks of the Mathura stone: small patches on the top, front and right of each block. */
function flecks(b: Builder, list: readonly Bx[], n = 5): void {
  n = Math.round(n * 1.6);
  const B = new Bag();
  for (const [x, y, z, w, h, d] of list) for (let i = 0; i < n; i++) {
    const r = (k: number): number => { const q = Math.sin(i * 12.9898 + x * 3.17 + z * 7.31 + k * 78.233) * 43758.5453; return q - Math.floor(q); };
    const u = r(1), v = r(2), s = 0.028 + (i % 3) * 0.014;
    const X = x + (u - 0.5) * (w - 0.24), Z = z + (v - 0.5) * (d - 0.24), Y = y + 0.12 + v * Math.max(0, h - 0.24);
    B.quad([X - s, y + h + 0.012, Z + s], [X + s, y + h + 0.012, Z + s * 0.6], [X + s * 0.8, y + h + 0.012, Z - s], [X - s * 0.7, y + h + 0.012, Z - s * 0.8]);
    B.quad([X - s, Y - s, z + d / 2 + 0.012], [X + s, Y - s * 0.6, z + d / 2 + 0.012], [X + s * 0.7, Y + s, z + d / 2 + 0.012], [X - s * 0.8, Y + s * 0.7, z + d / 2 + 0.012]);
    B.quad([x + w / 2 + 0.012, Y - s, Z + s], [x + w / 2 + 0.012, Y - s * 0.7, Z - s], [x + w / 2 + 0.012, Y + s, Z - s * 0.8], [x + w / 2 + 0.012, Y + s * 0.6, Z + s * 0.7]);
  }
  B.put(b, CREAM, { jitter: false });
}

/** Dressed or rough blocks of the spotted stone. */
function stones(b: Builder, list: readonly Bx[], color: number, n = 5): void {
  boxes(b, list, color);
  flecks(b, list, n);
}

/** A railing post with three lens-shaped sockets a side, standing at x, z (broad side to +z). */
function railPost(B: Bag, S: Bag, x: number, z: number, h: number): void {
  B.box(x, 0.06, z, 0.34, h, 0.26);
  for (const k of [0.2, 0.47, 0.74]) for (const s of [1, -1]) {
    const y = h * k, X = x + s * 0.176;
    S.quad([X, y, z], [X, y + 0.15, z + 0.07], [X, y + 0.3, z], [X, y + 0.15, z - 0.07]);
  }
}

export const sculptorsYard: BuildingDef = {
  id: 'sculptors-yard',
  name: 'Sculptors’ yard',
  style: 'Kushan craft workshop',
  date: 'c. AD 60',
  summary:
    'This is the trade that made the town famous. Blocks of red sandstone flecked with cream come by cart from quarries about 50 km away, near Sikri, and leave as railing posts, lintels, umbrellas and images for Buddhist, Jain and Brahmanical shrines alike. ' +
    'Pieces from Mathura have been found at Sarnath, Sanchi and Shravasti, and the names of donors, monks and now and then a carver are cut on them. ' +
    'No such yard has been dug up whole: this one is put together from unfinished pieces, from the finished stones themselves and from the way quarry-town masons still work.',
  materials: ['spotted red sandstone from the Sikri quarries', 'posts and country tile', 'large baked brick', 'mud walls', 'timber rollers and levers'],
  modelledOn:
    'A reconstruction. The great umbrella is after the one that stood over the image given at Sarnath by the monk Bala in the third year of Kanishka (about AD 130): a stone disc some 3 m across, in Mathura work. The railing posts follow those found at Mathura in great numbers, now in the museums of Mathura, Lucknow and Kolkata.',
  influences: ['buddha-image'],
  revisions: [
    { year: 420, note: 'Under the Gupta kings the Mathura yards were still sending out standing images with great round haloes, along with moulded pillars for the new stone shrines. A halo roughed out as a plain disc, and new pillars, lie in the yard.' },
  ],
  lookFor: [
    { label: 'Spotted red sandstone', note: 'Dull red with cream flecks. The colour is so plain a sign that a Mathura image can usually be told by it wherever it is dug up.', at: [11.2, 1.5, 6.6] },
    { label: 'Railing trial', note: 'Posts and lens-shaped crossbars are cut to fit like carpentry and put together here first. The form copies a wooden fence.', at: [-3.2, 1.95, 9.2] },
    { label: 'Stone umbrella (chattra)', note: 'A single disc about 3 m across, to stand on a shaft over a holy place or an image.', at: [3.4, 1.2, 1.6] },
    { label: 'Pillar on trestles', note: 'Raised to a height where two men can turn it as they cut the square block to eight sides.', at: [-4.2, 1.45, 3.0] },
    { label: 'Finished work, wrapped', note: 'Tall slabs are padded with straw and matting for the road or the river. What lies under the matting would be an image; here it is only a shape.', at: [-13.6, 2.9, 7.6] },
    { label: 'Chips', note: 'Heaps of red waste. Such heaps, and spoiled pieces, are what a workshop leaves behind.', at: [6.6, 0.95, -2.6] },
  ],
  build(b) {
    const later = b.since(420);
    const wood = P.oakSilver, brick = P.kushanBrick;
    ground(b, [[-18.6, -16.4], [18.6, -16.4], [18.6, 14.6], [14, 16.6], [-6, 16.2], [-18.6, 15]], tint(mix(P.dungFloor, STONE, 0.18), 0.04));
    ground(b, ring(3.4, 1.4, 6.6, 16, 0.14), mix(P.dungFloor, STONE, 0.5), { y: 0.07, t: 0.04 });

    // ---- a low mud wall round three sides, thatched on top
    const W: Bx[] = [[0, 0, -16.2, 37.4, 1.7, 0.5], [-18.4, 0, -1.7, 0.5, 1.7, 28.5], [18.4, 0, -4.2, 0.5, 1.7, 23.5]];
    boxes(b, W, P.mudWall);
    boxes(b, W.map(([x, , z, w, , d]) => [x, 1.7, z, w + 0.3, 0.18, d + 0.3]), P.thatchOld);

    // ---- the long shed: tile on posts, open to the yard, an earth floor
    const S = { x: -7.4, z: -10.8, w: 19, d: 6.4, h: 2.9 };
    b.box(S.w + 0.6, 0.18, S.d + 0.4, P.gobarPlaster, { at: [S.x, 0, S.z] });
    const px = [-9.3, -5.6, -1.9, 1.9, 5.6, 9.3];
    posts(b, px.flatMap((u) => [[S.x + u, S.z + S.d / 2 - 0.1], [S.x + u, S.z - S.d / 2 + 0.1]] as [number, number][]), S.h, 0.12, wood);
    boxes(b, [[S.x, S.h - 0.02, S.z + S.d / 2 - 0.1, S.w, 0.18, 0.2], [S.x, S.h - 0.02, S.z - S.d / 2 + 0.1, S.w, 0.18, 0.2], ...px.map((u) => [S.x + u, S.h, S.z, 0.16, 0.16, S.d] as Bx)], wood);
    tileRoof(b, S.w, S.d, 1.75, TILE, [S.x, S.h + 0.16, S.z], { ov: 0.8, rib: 0.95, wall: P.thatchOld });
    b.box(S.w - 0.4, 1.9, 0.14, P.gobarPlaster, { at: [S.x, 0.18, S.z - S.d / 2 + 0.1] });
    // slabs at every stage inside: a rough block, a squared one, one with a niche sunk in it, a lintel
    stones(b, [[S.x - 7.4, 0.18, S.z, 1.0, 1.5, 0.6], [S.x - 3.8, 0.18, S.z + 0.2, 1.0, 1.8, 0.4], [S.x, 0.18, S.z, 1.1, 1.9, 0.38], [S.x + 3.7, 0.5, S.z + 0.4, 2.6, 0.36, 0.5], [S.x + 7.5, 0.18, S.z, 1.1, 0.8, 1.1]], STONE, 6);
    b.panel(0.7, 1.4, tint(STONE, -0.09), { at: [S.x, 0.45, S.z + 0.19], facing: '+z', shape: 'round', depth: 0.02 });
    boxes(b, [[S.x + 2.7, 0.18, S.z + 0.4, 0.3, 0.34, 0.7], [S.x + 4.7, 0.18, S.z + 0.4, 0.3, 0.34, 0.7]], wood);
    scatter(b, S.x, S.z + 1.6, 9, 1.0, 26, 0.12, STONE, 0.19);

    // ---- the master's office: large baked brick, a tiled roof, a shaded platform
    const O = { x: 11.6, z: -11.4, w: 8, d: 5.4, h: 3.1 };
    b.box(O.w + 0.8, 0.45, O.d + 2.6, tint(brick, -0.05), { at: [O.x, 0, O.z + 0.9] });
    b.box(O.w, O.h, O.d, brick, { at: [O.x, 0.45, O.z] });
    boxes(b, [0.9, 1.7, 2.5].map((y) => [O.x, 0.45 + y, O.z, O.w + 0.04, 0.05, O.d + 0.04]), tint(brick, -0.07));
    tileRoof(b, O.w, O.d, 1.6, TILE, [O.x, O.h + 0.45, O.z], { ov: 0.55, rib: 0.95, wall: brick });
    posts(b, [-3.8, -1.3, 1.3, 3.8].map((u) => [O.x + u, O.z + O.d / 2 + 1.9]), 2.2, 0.1, wood, { y: 0.45 });
    b.beam([O.x, 3.35, O.z + O.d / 2], [O.x, 2.62, O.z + O.d / 2 + 2.3], O.w + 0.5, 0.12, tint(TILE, 0.02));
    b.panel(1.2, 2.05, P.oakDark, { at: [O.x - 0.2, 0.45, O.z + O.d / 2], facing: '+z' });
    b.box(1.6, 0.2, 0.24, wood, { at: [O.x - 0.2, 2.5, O.z + O.d / 2 + 0.05] });
    for (const u of [-2.6, 2.4]) b.panel(0.7, 0.9, P.oakDark, { at: [O.x + u, 1.35, O.z + O.d / 2], facing: '+z' });
    b.panel(0.6, 0.6, P.oakDark, { at: [O.x + O.w / 2, 1.9, O.z], facing: '+x' });
    b.panel(0.6, 0.6, P.oakDark, { at: [O.x, 1.9, O.z - O.d / 2], facing: '-z' });
    b.stairs(1.6, 0.45, 0.8, 3, tint(brick, 0.04), { at: [O.x - 0.2, 0, O.z + 3.6 + 1.0] });
    b.box(0.14, 0.14, 0.1, P.windowLit, { at: [O.x + 1.0, 2.2, O.z + O.d / 2 + 0.03], jitter: false });
    b.light([O.x + 0.6, 0.45, O.z + O.d / 2 + 1], 2.8, 0xffb060);

    // ---- raw blocks at the gate, a cart just in, a sledge on rollers
    stones(b, [[11.2, 0.05, 6.4, 2.6, 1.0, 1.4], [14.4, 0.05, 6.0, 1.7, 0.9, 1.5], [14.2, 0.05, 3.4, 2.4, 0.7, 1.2], [14.3, 0.75, 3.5, 1.9, 0.6, 1.0]], RAW, 7);
    bullockCart(b, [12.4, 0.05, 12.2], -Math.PI / 2);
    b.loose(() => stones(b, [[13.0, 0.93, 12.2, 1.7, 0.55, 0.9]], RAW, 4));
    const L: V = [6.6, 0.05, 9.4];
    b.loose(() => {
      for (const u of [-1.4, -0.5, 0.4, 1.3]) b.log(0.13, 1.9, wood, { at: [L[0] + u, 0.05, L[2]], axis: 'z', segs: 6 });
    });
    b.loose(() => {
      boxes(b, [[L[0], 0.31, L[2] - 0.6, 3.6, 0.18, 0.2], [L[0], 0.31, L[2] + 0.6, 3.6, 0.18, 0.2], [L[0] - 1.2, 0.49, L[2], 0.2, 0.12, 1.5], [L[0] + 1.2, 0.49, L[2], 0.2, 0.12, 1.5]], wood);
      stones(b, [[L[0], 0.61, L[2], 2.7, 0.75, 0.95]], RAW, 6);
      bars(b, [[[L[0] + 1.9, 0.1, L[2] + 0.5], [L[0] + 3.7, 0.7, L[2] + 1.1], 0.09], [[L[0] - 1.8, 0.4, L[2] - 0.4], [L[0] - 4.0, 0.12, L[2] - 0.7], 0.05], [[L[0] - 1.8, 0.4, L[2] + 0.4], [L[0] - 4.0, 0.12, L[2] + 0.5], 0.05]], P.rushMat);
    });

    // ---- the umbrella: a disc 3 m across lying on stone blocks, its rim and centre boss up
    const U: V = [3.4, 0, 1.6];
    boxes(b, [0, 1, 2, 3].map((i) => [U[0] + Math.cos(i * 1.57 + 0.7) * 0.95, 0.05, U[2] + Math.sin(i * 1.57 + 0.7) * 0.95, 0.45, 0.45, 0.45]), RAW);
    new Bag().turn(U[0], U[2], [[0.4, 0.5], [1.42, 0.52], [1.52, 0.62], [1.52, 0.86], [1.42, 0.92], [1.36, 0.82], [1.02, 0.84], [0.98, 0.9], [0.92, 0.84], [0.55, 0.88], [0.5, 1.02], [0.24, 1.08], [0.18, 0.95], [0, 0.95]], 24).put(b, STONE);
    new Bag().turn(U[0], U[2], [[0.98, 0.915], [0.62, 0.915]], 24).put(b, tint(STONE, -0.07), { jitter: false });
    // its shaft, half of it already cut to eight sides
    b.box(2.0, 0.42, 0.42, STONE, { at: [5.0, 0.3, -1.0] });
    b.log(0.21, 2.2, tint(STONE, 0.03), { at: [2.9, 0.3, -1.0], segs: 8 });
    boxes(b, [[1.9, 0.05, -1.0, 0.3, 0.26, 0.6], [5.7, 0.05, -1.0, 0.3, 0.26, 0.6]], wood);

    // ---- a pillar on trestles
    const T: V = [-4.2, 0, 3.0];
    bars(b, [-1.5, 1.5].flatMap((u) => [[[T[0] + u, 0.92, T[2] - 0.55], [T[0] + u, 0.92, T[2] + 0.55], 0.16], [[T[0] + u, 0.9, T[2] - 0.35], [T[0] + u - 0.25, 0.05, T[2] - 0.6], 0.1], [[T[0] + u, 0.9, T[2] + 0.35], [T[0] + u + 0.25, 0.05, T[2] + 0.6], 0.1]] as [V, V, number][]), wood);
    stones(b, [[T[0] - 1.75, 1.0, T[2], 0.9, 0.5, 0.5], [T[0] + 1.75, 1.0, T[2], 0.9, 0.5, 0.5]], STONE, 3);
    b.log(0.25, 2.7, tint(STONE, 0.03), { at: [T[0], 1.0, T[2]], segs: 8 });
    // round mouldings already turned out of the middle
    b.log(0.28, 0.12, STONE, { at: [T[0] - 0.7, 0.97, T[2]], segs: 8 });
    b.log(0.28, 0.12, STONE, { at: [T[0] + 0.7, 0.97, T[2]], segs: 8 });

    // ---- three bays of railing put together to try the fit
    const RP = new Bag(), RS = new Bag();
    const rx = [-5.0, -3.2, -1.4];
    for (const x of rx) railPost(RP, RS, x, 9.2, 1.5);
    b.box(4.7, 0.3, 0.32, STONE, { at: [-3.2, 1.56, 9.2] });
    b.vault(0.32, 4.7, STONE, { at: [-3.2, 1.86, 9.2], axis: 'x', squash: 0.7, segs: 6 });
    for (const x of [-4.1, -2.3]) for (const k of [0.3, 0.7, 1.1]) b.beam([x - 0.75, k + 0.21, 9.2], [x + 0.75, k + 0.21, 9.2], 0.13, 0.3, tint(STONE, 0.03));
    // more posts lying in a row, one with its round boss begun
    for (let i = 0; i < 5; i++) b.box(0.34, 0.26, 1.6, STONE, { at: [-7.4 - i * 0.55, 0.05, 11.6 + (i % 2) * 0.12] });
    for (const i of [0, 2, 4]) b.cyl(0.14, 0.03, tint(STONE, -0.08), { at: [-7.4 - i * 0.55, 0.31, 11.6], segs: 10 });
    boxes(b, Array.from({ length: 6 }, (_, i) => [-7.6 - (i % 3) * 0.5, 0.05 + Math.floor(i / 3) * 0.16, 9.4, 0.36, 0.13, 1.5]), tint(STONE, 0.03));
    flecks(b, [[-3.2, 1.56, 9.2, 4.7, 0.3, 0.34]], 9);
    RP.put(b, STONE); RS.put(b, tint(STONE, -0.13), { jitter: false });

    // ---- tall slabs standing against props, roughed out only
    stones(b, [[-0.4, 0.05, -4.0, 1.15, 2.6, 0.7]], STONE, 9);
    b.extrude([[-0.62, 0], [0.62, 0], [0.62, 1.5], [0.36, 2.2], [-0.36, 2.2], [-0.62, 1.5]], 0.6, STONE, { at: [-3.4, 0.05, -4.3] });
    b.loose(() => bars(b, [[[-0.4, 1.9, -4.35], [-0.7, 0.05, -5.7], 0.1], [[-3.4, 1.7, -4.6], [-3.7, 0.05, -5.9], 0.1]], wood));

    // ---- finished work, padded and roped, waiting for the road
    const wrap: [number, number, number, number][] = [[-13.6, 7.6, 1.0, 2.6], [-15.4, 7.2, 0.9, 1.9], [-15.2, 4.8, 1.1, 1.5]];
    b.loose(() => {
      for (const [x, z, w, h] of wrap) {
        b.extrude([[-w / 2, 0], [w / 2, 0], [w / 2, h * 0.72], [w * 0.26, h], [-w * 0.26, h], [-w / 2, h * 0.72]], 0.75, P.rushMat, { at: [x, 0.05, z] });
        boxes(b, [0.18, 0.42, 0.66].map((k) => [x, h * k, z, w + 0.05, 0.07, 0.8]), P.oakDark);
      }
      b.box(3.2, 0.35, 0.9, P.rushMat, { at: [-14.4, 0.05, 11.6], rotY: 0.1 });
      boxes(b, [[-15.4, 0.05, 11.7, 0.08, 0.42, 1.05], [-13.4, 0.05, 11.5, 0.08, 0.42, 1.05]], P.oakDark);
    });

    // ---- chips, water, tools, shade
    heap(b, 6.6, -2.6, 1.8, 0.85, tint(STONE, -0.03), { sx: 1.3 });
    heap(b, -9.4, -2.4, 1.5, 0.65, STONE);
    heap(b, 16.2, -3.6, 1.6, 1.1, tint(STONE, -0.05), { sz: 1.4 });
    scatter(b, 3.6, 1.2, 5.6, 4.4, 60, 0.13, tint(STONE, 0.04), 0.06);
    scatter(b, -4.2, 3.4, 3, 1.6, 22, 0.11, STONE);
    wellHead(b, -14.6, -3.4, 0.7, 0.65, brick);
    pots(b, [[-13.2, 0.05, -2.6], [-13.3, 0.05, -3.5], [-9.9, 0.05, 1.2]], 0.28, P.terracotta);
    b.loose(() => {
      b.box(1.8, 0.04, 1.1, P.rushMat, { at: [-7.8, 0.06, 1.9], rotY: 0.2 });
      boxes(b, [-0.5, -0.25, 0, 0.25, 0.5].map((u) => [-7.8 + u, 0.1, 1.9, 0.05, 0.05, 0.4 - Math.abs(u) * 0.3]), P.iron);
    });
    neem(b, 10.5, [15.6, 0, -1.0], { seed: 7 });

    b.collider(S.w, 0.4, { at: [S.x, 0, S.z - S.d / 2] }); b.collider(O.w, O.d, { at: [O.x, 0, O.z] });
    b.collider(3, 3, { at: U }); b.collider(5, 3, { at: [13, 0, 5] }); b.collider(5, 0.5, { at: [-3.2, 0, 9.2] }); b.collider(4.5, 0.8, { at: T });
    for (const [x, , z, w, , d] of W) b.collider(w, d, { at: [x, 0, z] });

    // ================= the Gupta years
    if (later) {
      b.group({ at: [8.6, 0.12, -5.4], rot: [Math.PI / 2 - 0.28, 0, 0] }, () => {
        b.cyl(1.05, 0.2, STONE, { at: [0, 0, -1.02], segs: 20, jitter: false });
        b.cyl(0.8, 0.03, tint(STONE, 0.05), { at: [0, 0.2, -1.02], segs: 20, jitter: false });
        b.cyl(0.45, 0.03, tint(STONE, -0.07), { at: [0, 0.23, -1.02], segs: 14, jitter: false });
      });
      bars(b, [[[8.6, 1.5, -5.85], [8.6, 0.05, -7.0], 0.1]], wood, { jitter: false });
      b.bracketPillar(0.36, 2.6, STONE, { at: [1.6, 0.05, 5.4], section: 'mixed', jitter: false });
      b.group({ at: [-0.6, 0.23, 6.2], rot: [0, 0, 0] }, () => {
        b.log(0.17, 2.4, STONE, { segs: 8, jitter: false });
        b.box(0.5, 0.36, 0.36, STONE, { at: [-1.3, 0, 0], jitter: false });
      });
      boxes(b, [[-1.4, 0.05, 6.2, 0.2, 0.18, 0.6], [0.3, 0.05, 6.2, 0.2, 0.18, 0.6]], wood, { jitter: false });
    }
  },
};
