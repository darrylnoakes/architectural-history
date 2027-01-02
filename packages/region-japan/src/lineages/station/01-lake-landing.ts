import { P, mix, pine, tint, type Builder, type BuildingDef } from '@ah/kit';
import { HX, HZ, WATER, bales, boxes, packhorse, people, quad, smallBoat, soup, type Bx } from './shared';

/*
 * A landing on the lake shore. The lake is along the back of the plot (its edge z = -15 is open water).
 * There is no quay: the ground is dug to a shelving beach that leaves the grass at z = 1, meets the
 * water (y = -1.2) at about z = -4.5 and is 2.4 m down from z = -10 outward. Both ends of the cut are
 * open, so the beach can carry on along the shore.
 */
const TOP = 1;
const RUN = 11;
const DEPTH = 2.4;
const PITCH = Math.atan(DEPTH / RUN);
/** Height of the beach at z. */
const beach = (z: number) => -Math.max(0, Math.min(DEPTH, ((TOP - z) * DEPTH) / RUN));

/** The open shed where the tax rice waits for a boat: posts set in the ground, boarded ends and back, thatch. */
function riceShed(b: Builder, x: number, z: number): void {
  const W = 8.4, D = 4.8, H = 2.5;
  const wood = mix(P.sugiBoard, P.oak, 0.25);
  b.group({ at: [x, 0, z] }, () => {
    const posts: Bx[] = [];
    for (let i = 0; i < 5; i++) for (const s of [-1, 1]) posts.push([-W / 2 + (i * W) / 4, 0, (s * D) / 2, 0.2, H, 0.2]);
    posts.push([0, H - 0.2, D / 2, W + 0.3, 0.2, 0.22], [0, H - 0.2, -D / 2, W + 0.3, 0.2, 0.22]);
    boxes(b, posts, wood);
    b.box(W - 0.1, 0.35, D - 0.3, tint(wood, -0.05), { at: [0, 0.12, 0] }); // a floor of logs and planks, clear of the damp
    // boards along the ends and the outer bays; the middle is open to the lake and to the road
    const wall: Bx[] = [];
    for (const s of [-1, 1]) wall.push([s * (W / 2), 0.1, 0, 0.08, H - 0.3, D - 0.2]);
    for (const s of [-1, 1]) wall.push([-W * 0.375, 0.1, (s * D) / 2, W / 4 - 0.2, H - 0.3, 0.07]);
    boxes(b, wall, P.sugiBoard);
    bales(b, [0.9, 0.47, 0.2], 10, 4, 1);
    b.thatchRoof(W, D, 3.0, P.kayaThatchOld, { at: [0, H, 0], form: 'kirizuma', thick: 0.42, overhang: 0.75, verge: 0.7, ridge: 'boards', ridgeColor: P.sugiBoard, wall: P.sugiBoard });
  });
  b.collider(W, D, { at: [x, 0, z] });
}

/** The hut of the men who keep the landing: low, walled with boards and mats, under thatch. */
function hut(b: Builder, x: number, z: number): void {
  b.group({ at: [x, 0, z] }, () => {
    const W = 4.6, D = 3.6, H = 1.95;
    b.box(W, H, D, P.tsuchikabe, {});
    b.panel(0.95, 1.65, P.windowDark, { at: [-0.7, 0.02, D / 2], facing: '+z', depth: 0.03 });
    b.box(1.0, 1.3, 0.05, P.rushMat, { at: [-0.7, 0.45, D / 2 + 0.08] });
    b.panel(0.9, 0.45, P.windowDark, { at: [1.2, 1.1, D / 2], facing: '+z', depth: 0.03 });
    boxes(b, [-1.0, 1.0].map((s) => [s * (W / 2), 0, D / 2, 0.16, H, 0.16] as Bx).concat([[-W / 2, 0, -D / 2, 0.16, H, 0.16], [W / 2, 0, -D / 2, 0.16, H, 0.16], [0.35, 0, D / 2, 0.14, H, 0.14]]), P.oak);
    b.thatchRoof(W, D, 2.2, P.kayaThatch, { at: [0, H, 0], thick: 0.4, overhang: 0.65, ridge: 'bamboo' });
  });
  b.collider(4.6, 3.6, { at: [x, 0, z] });
}

/** The little shrine of the god of the lake: a box of plain boards on posts under a bark roof, a fence and a torii. */
function shrine(b: Builder, x: number, z: number): void {
  const wood = P.hinokiAged;
  b.group({ at: [x, 0, z] }, () => {
    b.box(7.0, 0.05, 8.6, P.rakedGravel, { at: [0, 0, 0.2] });
    b.group({ at: [0, 0, -2.0] }, () => {
      b.box(2.7, 0.3, 2.5, P.ishigaki, {});
      b.raisedFloor(1.9, 1.5, 0.95, wood, { at: [0, 0.3, 0], xs: [-0.8, 0.8], zs: [-0.6, 0.6], r: 0.08, ladder: { side: '+z', kind: 'steps', w: 0.9 } });
      b.box(1.5, 1.35, 1.1, wood, { at: [0, 1.25, -0.1] });
      b.panel(0.75, 1.0, tint(wood, -0.16), { at: [0, 1.3, 0.45], facing: '+z', depth: 0.04 });
      b.curvedRoof(1.5, 1.1, 0.85, P.hiwada, { at: [0, 2.6, -0.1], form: 'xuanshan', edge: 0.16, overhang: 0.45, front: 1.05, sag: 0.3, verge: 0.4, hips: false, ridgeEnds: 'none', ridgeH: 0.16, ridgeW: 0.2, ridgeColor: P.sugiBoard, wall: wood, barge: wood, bargeH: 0.12, gegyo: false, segs: 3 });
    });
    // the offering: a model boat hollowed from a billet of wood, on a stand before the shrine
    b.loose(() => {
      b.group({ at: [1.45, 0, 0.3] }, () => {
        boxes(b, [[-0.4, 0, 0, 0.08, 0.75, 0.5], [0.4, 0, 0, 0.08, 0.75, 0.5], [0, 0.75, 0, 1.2, 0.06, 0.6]], wood);
        smallBoat(b, [0, 0.81, 0], 0, { L: 1.3, color: P.hinoki });
      });
    });
    b.torii(2.0, 2.7, wood, { at: [0, 0, 3.6], style: 'shinmei' });
    // a fence of stakes round three sides
    const f: Bx[] = [];
    for (let i = 0; i <= 13; i++) f.push([-3.3 + (i * 6.6) / 13, 0, -3.9, 0.1, 1.0, 0.07]);
    for (let i = 1; i <= 9; i++) for (const s of [-1, 1]) f.push([s * 3.3, 0, -3.9 + i * 0.5, 0.07, 1.0, 0.1]);
    f.push([0, 0.7, -3.9, 6.7, 0.08, 0.1], [-3.3, 0.7, -1.65, 0.1, 0.08, 4.5], [3.3, 0.7, -1.65, 0.1, 0.08, 4.5]);
    boxes(b, f, P.sugiBoard);
  });
  b.collider(2.7, 2.5, { at: [x, 0, z - 2] });
}

/** Nets hung to dry over poles along the top of the beach. */
function nets(b: Builder, x0: number, x1: number, z: number): void {
  return b.loose(() => {
    const wood = P.oak;
    const n = 4;
    const posts: Bx[] = [];
    for (let i = 0; i < n; i++) posts.push([x0 + ((x1 - x0) * i) / (n - 1), beach(z) - 0.1, z, 0.1, 1.95 - beach(z), 0.1]);
    posts.push([(x0 + x1) / 2, 1.72, z, x1 - x0 + 0.6, 0.09, 0.09]);
    boxes(b, posts, wood);
    const net: number[] = [];
    const t = 0.028;
    const col = mix(P.reed, P.oakDark, 0.45);
    const dip = (u: number) => 0.55 + 0.35 * Math.abs(Math.sin(u * 9.4));
    for (const side of [-1, 1]) {
      const pt = (u: number, v: number): [number, number, number] => [x0 + (x1 - x0) * u, 1.78 - v * (1.78 - dip(u)), z + side * (0.06 + v * 0.45)];
      const N = 22;
      for (let i = 0; i <= N; i++) {
        const u = i / N;
        const a = pt(u, 0), c = pt(u, 1);
        quad(net, [a[0] - t, a[1], a[2]], [a[0] + t, a[1], a[2]], [c[0] + t, c[1], c[2]], [c[0] - t, c[1], c[2]]);
      }
      for (const v of [0.35, 0.7, 1]) for (let i = 0; i < N; i++) {
        const a = pt(i / N, v), c = pt((i + 1) / N, v);
        quad(net, [a[0], a[1] - t, a[2]], [c[0], c[1] - t, c[2]], [c[0], c[1] + t, c[2]], [a[0], a[1] + t, a[2]]);
      }
    }
    soup(b, net, col);
  });
}

export const lakeLanding: BuildingDef = {
  id: 'lake-landing',
  name: 'Lake landing',
  style: 'Heian working shore',
  date: 'c. 900',
  summary:
    'Before there was a town here there was a beach where boats could be drawn up. The lake was the best road in the country: tax rice, fish and timber from the provinces on the northern sea came over a short pass to its head, went down it by boat to Otsu, and so over the hills to the capital, less than a day beyond. ' +
    'The landing needed little: a shelving shore, a jetty of poles, a thatched shed to keep the rice dry until a boat was ready, and a shrine to the god whose winds decided whether it arrived. ' +
    'Nothing here was meant to last, and nothing of the kind survives above ground.',
  materials: ['poles set in the ground', 'reed thatch', 'cedar boards', 'cypress bark (shrine roof)', 'straw and rope'],
  modelledOn:
    'No landing of this date survives; this one is generic. The freight of goods by lake to Otsu is listed in the law code called the Engishiki, completed in 927. Excavations since 2006 at Shiotsu, at the northern tip of the lake, have found a harbour town of a later date, chiefly the twelfth century, with a shrine and wooden tablets on which carriers swore before the gods of the lake.',
  lookFor: [
    { label: 'Boats drawn up on the shingle', note: 'Narrow, flat-bottomed boats built up with planks. With no quay to lie at, they are hauled bow first up the beach.', at: [-4.6, 0.3, -2.4] },
    { label: 'Pole jetty', note: 'Pairs of poles driven into the lake bed carry a walk of split logs out to where a laden boat still floats.', at: [6.5, 0.5, -9.5] },
    { label: 'Shed for tax rice', note: 'An open thatched shed with a floor clear of the damp. Rice was packed in straw bales (tawara), light enough for one man or two to a horse.', at: [-12.0, 2.0, 9.3] },
    { label: 'Shrine to the god of the lake', note: 'A hall no bigger than a cupboard, on posts, with a bark roof carried forward over the steps, behind a plain gateway (torii).', at: [14.5, 3.4, 5.5] },
    { label: 'Boat-shaped offering', note: 'A small boat carved from a billet of wood, given to ask for a safe passage or to give thanks for one.', at: [15.95, 1.5, 7.3] },
  ],
  build(b) {
    const shingle = mix(P.gravel, P.sand, 0.35);
    b.dig([[-HX, -HZ], [HX, -HZ], [HX, TOP], [-HX, TOP]], DEPTH, { slope: RUN, color: mix(shingle, P.mud, 0.25), open: [0, 1, 3] });
    b.box(HX * 2, 0.04, 11.2, P.water, { at: [0, WATER - 0.04, -HZ + 5.6], mat: 'glass', jitter: false });
    // the shingle itself, a skin just over the dug slope, and the wet strip where the water laps it
    const skin: number[] = [], wet: number[] = [];
    quad(skin, [-HX, 0.03, TOP + 0.05], [HX, 0.03, TOP + 0.05], [HX, beach(-4.3) + 0.05, -4.3], [-HX, beach(-4.3) + 0.05, -4.3]);
    quad(wet, [-HX, beach(-4.3) + 0.05, -4.3], [HX, beach(-4.3) + 0.05, -4.3], [HX, beach(-6) + 0.05, -6], [-HX, beach(-6) + 0.05, -6]);
    soup(b, skin, shingle);
    soup(b, wet, mix(shingle, P.mud, 0.45));
    // the dry top of the beach, trodden, and a path up from it to the road
    b.box(HX * 2, 0.03, 2.4, shingle, { at: [0, 0, 2.2], jitter: false });
    b.box(4.4, 0.03, HZ - 3.4, mix(P.earth, P.sand, 0.3), { at: [-3.6, 0, 3.4 + (HZ - 3.4) / 2], jitter: false });
    b.box(11.0, 0.028, 3.2, mix(P.earth, P.sand, 0.3), { at: [-11.0, 0, 11.6], jitter: false });

    // ---- boats: three on the beach, one loading at the jetty, one out on the water
    const up = [-14.6, -10.2, -4.6];
    up.forEach((x, i) => {
      const z = -2.4 + (i % 2) * 0.5;
      // the bow (local +X) points up the beach, towards +Z
      smallBoat(b, [x, beach(z) + 0.02, z], -Math.PI / 2 + (i - 1) * 0.12, { L: i === 1 ? 7.4 : 6.2, pitch: PITCH, color: mix(P.sugiBoard, P.oak, 0.2 + i * 0.2) });
      b.collider(1.4, 6, { at: [x, 0, z] });
      b.log(0.12, 1.8, P.oak, { at: [x, beach(z + 3.6), z + 3.6], segs: 5 }); // a roller
    });
    smallBoat(b, [8.7, WATER - 0.22, -9.4], Math.PI / 2, { L: 8.6, load: true });
    smallBoat(b, [-8.0, WATER - 0.2, -12.4], 0.35, { L: 6.4, color: P.sugiBoard });
    b.figure({ at: [-9.6, WATER, -11.8], color: P.norenBrown });
    b.beam([-9.4, 0.6, -11.6], [-10.6, WATER - 0.4, -10.4], 0.06, 0.06, P.oak);

    // ---- the jetty
    const jx = 6.5, j0 = 1.6, j1 = -13.6, jy = -0.1;
    const poles: Bx[] = [];
    for (let z = -0.6; z > j1; z -= 2.4) for (const s of [-1, 1]) poles.push([jx + s * 0.8, -DEPTH, z, 0.17, DEPTH + 0.35, 0.17]);
    for (let z = -0.6; z > j1; z -= 2.4) poles.push([jx, jy - 0.24, z, 1.9, 0.13, 0.13]);
    boxes(b, poles, P.oak);
    const planks: Bx[] = [];
    for (let z = j0; z > j1; z -= 0.42) planks.push([jx + ((Math.round(z * 7) % 3) - 1) * 0.04, jy - 0.1, z, 1.55, 0.1, 0.36]);
    boxes(b, planks, P.sugiBoard, { under: true });
    b.deck(1.6, j0 - j1, jy, { at: [jx, 0, (j0 + j1) / 2] });
    for (const z of [-7.2, -12.0]) b.cyl(0.11, 2.6, P.oak, { at: [jx - 1.15, -DEPTH, z], segs: 5 });

    // ---- on the land
    riceShed(b, -12.0, 6.6);
    hut(b, 2.4, 9.8);
    shrine(b, 14.5, 7.0);
    nets(b, 10.2, 18.4, 0.2);
    // bales on their way down, oars and poles stacked by the shed, fish drying on a rack, a hearth
    bales(b, [4.4, 0.02, 2.9], 4, 2, 1, 0.3);
    b.loose(() => {
      for (let i = 0; i < 4; i++) b.beam([-6.9 + i * 0.16, 0.05, 6.4 + i * 0.25], [-7.45, 2.2, 6.0 + i * 0.3], 0.07, 0.07, P.oak);
      const rack: Bx[] = [[-1.4, 0, 5.4, 0.08, 1.5, 0.08], [-1.4, 0, 8.2, 0.08, 1.5, 0.08], [-1.4, 1.4, 6.8, 0.07, 0.07, 3.0], [-1.4, 0.9, 6.8, 0.07, 0.07, 3.0]];
      boxes(b, rack, P.oak);
      boxes(b, Array.from({ length: 14 }, (_, i) => [-1.4, i % 2 ? 1.05 : 0.55, 5.6 + i * 0.18, 0.03, 0.36, 0.1] as Bx), P.aluminium);
    });
    b.cyl(0.45, 0.16, P.ishigaki, { at: [5.8, 0, 11.6], segs: 7 });
    b.loose(() => { b.cone(0.2, 0.28, P.windowLit, { at: [5.8, 0.14, 11.6], segs: 5 }); });
    b.light([5.8, 0, 11.6], 4, 0xff9a4a);
    packhorse(b, [-7.0, 0, 11.4], -0.3);
    packhorse(b, [-4.6, 0, 12.6], -0.2, false);
    people(b, [[-6.0, 0, 10.4], [-9.4, 0.0, 10.4], [5.9, 0, 2.2], [6.6, jy, -6.8], [-7.4, beach(0.4) + 0.03, 0.4], [13.0, 0, 12.4], [6.9, 0, 11.0]], [P.norenBrown, P.reed, P.norenIndigo, P.reed, P.sugiBoard]);
    // the old trees behind the shrine that mark the landing from the lake
    pine(b, 6.6, [20.4, 0, 3.4], { seed: 3, rotY: 2.8 });
    pine(b, 6.4, [9.2, 0, 5.2], { seed: 8, rotY: 3.6 });
    b.tree(8.5, { at: [19.6, 0, 12.2], kind: 'conifer' });
    pine(b, 5.2, [-20.2, 0, 4.0], { seed: 5, rotY: 0.2 });
    b.tree(1.3, { at: [-19.5, 0, 11.0], kind: 'bush' });
    // reeds at the edge of the water
    const reeds: number[] = [];
    for (let i = 0; i < 60; i++) {
      const x = i % 3 === 0 ? 12.5 + b.rand() * 9 : -21.6 + b.rand() * 4;
      const z = -5.0 - b.rand() * 2.8;
      const y = beach(z), h = 1.9 + b.rand() * 1.1, lean = (b.rand() - 0.5) * 0.5;
      reeds.push(x - 0.07, y, z, x + 0.07, y, z, x + lean, y + h, z, x, y, z - 0.07, x, y, z + 0.07, x + lean, y + h, z);
    }
    soup(b, reeds, mix(P.leaf, P.reed, 0.45));
  },
};
