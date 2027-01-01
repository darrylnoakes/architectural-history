import { P, acacia, donkey, mix, tint, type BuildingDef, type Vec3 } from '@ah/kit';
import { Bag, EDGE, NJ, flame, fr, jar, patches, road, wallX, type Pt } from './shared';

/** The mud bank or wall: 2 m high, 2 m thick at the foot, 1.1 m at the top. */
const H = 2, SEC: Pt[] = [[1, 0], [0.75, 1.5], [0.45, H], [-0.45, H], [-0.75, 1.5], [-1, 0]];
const IN = 2.25; // where each stub begins

export const palisadeGate: BuildingDef = {
  id: 'palisade-gate',
  name: 'Mud wall and thorn fence',
  style: 'Predynastic (Naqada II and III)',
  date: 'c. 3300 to 2700 BC',
  summary:
    'The first towns of this bend grew rich enough to need an edge: something to keep cattle in, and wild animals and strangers out. ' +
    'Here a thick wall of river mud stands no higher than a man, with a fence of posts and cut thorn bush on top. ' +
    'The gate is two stout posts and a pair of hurdles, light frames of woven sticks, and a watchman sits above it in a shelter of reeds. ' +
    'How such towns were really closed is little known, so most of this gate is a careful guess.',
  materials: ['Nile mud', 'Acacia and tamarisk posts', 'Thorn bush', 'Reeds and palm-fibre cord'],
  modelledOn:
    'No standing example. In 1895 Flinders Petrie reported a thick mud-brick wall at the South Town of Naqada. Only a sketch of it was published, and it is not known whether it went round the whole town. A small clay model from a grave of this age at Abadiya, now in the Ashmolean Museum, Oxford, is usually read as two sentries looking over a town wall. The gate, fence and shelter are generic.',
  lookFor: [
    { label: 'Mud wall', note: 'River mud built up in layers and smoothed by hand, broad at the foot so that it does not slump. Each year it needs new mud.', at: [-7.5, 1.3, 1.05] },
    { label: 'Thorn fence', note: 'Cut branches of acacia tied between posts. Goats, hyenas and thieves all dislike it.', at: [8.2, 2.75, 0.3] },
    { label: 'Hurdle gate', note: 'Two light frames of woven sticks, tied to the posts with cord. There are no hinges: at night they are dragged shut and barred.', at: [1.95, 1.5, -1.5] },
    { label: 'Watchman’s shelter', note: 'A floor on four posts under a reed roof, just high enough to see over the wall.', at: [5.2, 4.2, -2.4] },
    { label: 'Midden', note: 'Ash, bones and broken pots thrown out beside the gate. Heaps like these are the main thing archaeologists find of such a town.', at: [-9.2, 0.75, 6.5] },
  ],
  build(b) {
    const mud = b.pick([mix(P.nileMud, P.mudPlasterNile, 0.45), mix(P.nileMud, P.mudBrickEgypt, 0.6)]);
    const wood = P.palmLog, stick = tint(P.wattle, -0.05);
    road(b, 1.7, -12, 12);

    b.sym((s) => {
      const T = new Bag();
      wallX(b, T, s * IN, s * EDGE, SEC, 0.28);
      T.add(b, mud);
      const f = fr([0, 0, 0]), g = fr([0, 0, 0], Math.PI), out = (y: number) => 1 - y / 6;
      const a = s > 0 ? IN + 0.2 : -EDGE, c = s > 0 ? EDGE : -IN - 0.2;
      patches(b, f, a, c, 0.1, 1.4, 14, mud, { w: 1.5, h: 0.4, out, spread: 0.015 });
      patches(b, g, -c, -a, 0.1, 1.4, 12, mud, { w: 1.5, h: 0.4, out, spread: 0.015 });

      // posts, two rails and thorn bush tied between them
      const Q = new Bag(), id = fr([0, 0, 0]), n = 9;
      for (let i = 0; i < n; i++) {
        const x = s * (IN + 0.35 + (i * (EDGE - IN - 0.55)) / (n - 1)), h = 3.15 + b.rand() * 0.45, l = (b.rand() - 0.5) * 0.12;
        Q.box(fr([x + l, 0, l], l), -0.07, 0.07, H - 0.3, h, -0.07, 0.07);
      }
      for (const y of [2.3, 2.85]) Q.box(id, Math.min(s * IN, s * EDGE), Math.max(s * IN, s * EDGE), y, y + 0.06, 0.06, 0.12);
      Q.add(b, wood);
      const A = new Bag(), B = new Bag();
      for (let i = 0; i < 190; i++) {
        const x = s * (IN + 0.5 + b.rand() * (EDGE - IN - 1)), y = 2.05 + b.rand() * 0.8, z = (b.rand() - 0.5) * 0.5;
        const t = b.rand() * 1.9 - 0.4, l = 0.55 + b.rand() * 0.45, dx = Math.cos(t) * l * (i % 2 ? 1 : -1), dy = Math.abs(Math.sin(t)) * l * 0.8, dz = (b.rand() - 0.5) * 0.7;
        const p: Vec3 = [x, y, z], q: Vec3 = [x + 0.16, y + 0.1, z + 0.05], tip: Vec3 = [Math.max(-EDGE, Math.min(EDGE, x + dx)), y + dy, z + dz];
        const M = i % 3 ? A : B;
        M.tri(p, q, tip);
        M.tri(q, p, tip);
      }
      A.add(b, mix(P.wattle, P.nileMud, 0.5));
      B.add(b, mix(P.wattle, P.papyrusGreen, 0.4));

      // the gate post, a trunk with its fork left on, and the hurdle dragged open behind it
      b.cyl(0.2, 3.7, wood, { at: [s * 2.02, 0, 0], rTop: 0.15, segs: 7, ...NJ });
      b.beam([s * 2.02, 3.5, 0], [s * 2.35, 4.1, 0], 0.13, 0.13, wood, NJ);
      b.beam([s * 2.02, 3.5, 0], [s * 1.75, 4.05, 0], 0.13, 0.13, wood, NJ);
      for (const y of [0.7, 2.2]) b.cyl(0.24, 0.16, P.reedMat, { at: [s * 2.02, y, 0], segs: 7, ...NJ });
      const L = new Bag(), h = fr([s * 1.95, 0, -0.35 - 0.95], Math.PI / 2);
      for (let i = 0; i < 6; i++) L.box(h, -0.92 + i * 0.35, -0.86 + i * 0.35, 0.12, 2.15 + (i % 2) * 0.1, -0.03, 0.03);
      L.add(b, wood);
      const W = new Bag();
      for (let i = 0; i < 9; i++) W.box(h, -0.95, 0.95, 0.25 + i * 0.21, 0.37 + i * 0.21, i % 2 ? -0.07 : -0.01, i % 2 ? 0.01 : 0.07);
      W.add(b, stick);
    });
    b.beam([-2.3, 3.62, 0], [2.3, 3.7, 0], 0.16, 0.16, wood, NJ); // the pole across

    // the watchman's shelter behind the wall
    b.group({ at: [5.2, 0, -2.4] }, () => {
      for (const x of [-1.1, 1.1]) for (const z of [-0.85, 0.85]) b.cyl(0.09, z > 0 ? 4.5 : 4.1, wood, { at: [x, 0, z], segs: 5, ...NJ });
      const T = new Bag(), f = fr([0, 0, 0]);
      for (let i = 0; i < 7; i++) T.box(f, -1.3 + i * 0.37, -0.98 + i * 0.37, 2.3, 2.42, -1.05, 1.05);
      T.add(b, tint(wood, -0.05));
      const R = new Bag();
      for (const [yaw, w, d] of [[Math.PI, 2.2, 0.9], [Math.PI / 2, 1.7, 1.15], [-Math.PI / 2, 1.7, 1.15]] as const) for (let i = 0; i < 6; i++) R.box(fr([0, 0, 0], yaw), -w / 2 + (i * w) / 6, -w / 2 + ((i + 0.9) * w) / 6, 2.42, 3.25 + (i % 3) * 0.1, d - 0.06, d);
      R.add(b, P.reedMat);
      // the roof: two layers of reed sloping to the back
      for (const [k, y] of [[1, 0], [0.8, 0.12]]) b.box(2.9 * k, 0.12, 2.5 * k, tint(P.reedMat, y ? 0.03 : -0.06), { at: [0, 4.25 + y, 0], rot: [-0.2, 0, 0], ...NJ });
      b.loose(() => {
        for (const x of [-1.75, -1.35]) b.beam([x, 0, 0.75], [x, 2.75, 0.1], 0.07, 0.07, wood, NJ);
      });
      b.loose(() => {
        for (let i = 0; i < 6; i++) b.beam([-1.8, 0.35 + i * 0.4, 0.67 - i * 0.095], [-1.3, 0.35 + i * 0.4, 0.67 - i * 0.095], 0.05, 0.05, wood, NJ);
      });
    });

    // middens outside, with ash and sherds
    for (const [x, z, r, h] of [[-9.2, 6.5, 2.6, 0.75], [-6.6, 8.2, 1.7, 0.45], [9.6, 7.4, 2.1, 0.55]]) {
      b.lathe([[r, 0], [r * 0.7, h * 0.6], [r * 0.3, h], [0, h * 1.05]], mix(P.nileMud, P.desertGravel, 0.5), { at: [x, 0, z], segs: 10 });
      const S = new Bag(), G = new Bag();
      for (let i = 0; i < 16; i++) {
        const a = b.rand() * 6.28, q = b.rand() * r * 0.75, y = q < r * 0.3 ? h : q < r * 0.7 ? h - ((q - r * 0.3) / (r * 0.4)) * h * 0.4 : h * 0.5;
        (i % 3 ? S : G).box(fr([x + Math.sin(a) * q, y, z + Math.cos(a) * q], a * 3), -0.08, 0.08, -0.06, 0.05, -0.06, 0.06);
      }
      S.add(b, P.reliefRed);
      G.add(b, P.gypsumWhite);
    }

    // inside: a hearth, jars, a stack of brush for mending the fence
    b.cyl(0.55, 0.12, tint(P.nileMud, -0.1), { at: [-4.6, 0, -3.6], segs: 8, ...NJ });
    flame(b, [-4.6, 0.16, -3.6], [-4.6, 0.05, -3.6], 3.4);
    jar(b, [-5.8, 0, -2.6], 1.1, P.reliefRed);
    jar(b, [-6.4, 0, -2.9], 0.9, mix(P.reliefRed, P.black, 0.55));
    b.loose(() => {
      for (let i = 0; i < 7; i++) b.beam([-10.8 + i * 0.18, 0.15 + (i % 3) * 0.2, -4.6 + (i % 2) * 0.2], [-8.6 + i * 0.1, 0.2 + (i % 2) * 0.35, -3.4], 0.09, 0.09, i % 2 ? wood : stick, NJ);
    });
    donkey(b, [8.8, 0, -5.2], 1.1);
    acacia(b, 5.2, [-10.8, 0, -8.2]);

    b.sym((s) => b.collider(EDGE - IN + 0.4, 2, { at: [s * (EDGE + IN - 0.4) / 2, 0, 0] }));
    b.collider(2.6, 2, { at: [5.2, 0, -2.4] });
  },
};
