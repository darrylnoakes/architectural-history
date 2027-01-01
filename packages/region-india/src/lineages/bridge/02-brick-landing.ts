import { P, bullockCart, mix, neem, tint, type BuildingDef } from '@ah/kit';
import { FOOT, WATER, band, boat, boxSoup, camel, embank, mattingCabin, natural, person, postRail, reeds, ripple, soup, steeringOar, through } from './shared';

export const brickLanding: BuildingDef = {
  id: 'brick-landing',
  name: 'Brick landing and ferry',
  style: 'Kushan and after',
  date: 'c. AD 140',
  summary:
    'The town is now a chief seat of the Kushan kings, on the road from the north-west to the Ganges plain, and the river carries as much as it hinders: its red stone images went as far as Sarnath and Shravasti, and water is the likely way for such loads. ' +
    'The muddy track has become a paved slope of large bricks between low walls, so that carts can come down to the boats at any level of the river, with a platform beside it for unloading and a shed where the toll is taken. ' +
    'There is still no bridge. A crossing of this kind served the town for more than a thousand years; Chinese pilgrims came to the town soon after AD 400 and about 635. ' +
    'Brick steps and embankments of the Kushan age are known from excavations in north India, but no landing has been identified here, so the plan is an assumption.',
  materials: ['large flat baked bricks laid in mud', 'timber posts and rails', 'planked boats with matting cabins', 'red sandstone in transit'],
  modelledOn: 'Generic; a reconstruction from brickwork of the period, not a known site',
  lookFor: [
    { label: 'Paved ramp', note: 'Bricks nearly 40 cm long, laid in rows across the slope to give hooves a grip. It runs on under water, because the river’s edge moves with the season.', at: [-1.4, -0.4, -22.2] },
    { label: 'Unloading platform', note: 'A block of brickwork with a timber railing stands level with the bank, so that loads are lifted once and not twice.', at: [5.6, 1.4, -21.0] },
    { label: 'Mooring stones', note: 'Stone posts set in the wall and on the platform take the boats’ ropes.', at: [2.75, 0.85, -19.0] },
    { label: 'Steering oar and cabin', note: 'The bigger boats are steered with a long oar over the stern, and a hoop of matting keeps the sun off passengers and goods.', at: [4.6, 0.6, -1.6] },
    { label: 'Red stone for downstream', note: 'Blocks of the spotted red sandstone on which the town’s carvers built their name wait beside bales of cotton cloth.', at: [6.6, 1.5, -25.2] },
    { label: 'Toll shed', note: 'A tiled roof on posts, with a seat for the clerk. The Arthashastra lists the charge for each kind of load, from one coin for a man with a bundle to seven for a big cart.', at: [-6.4, 2.6, -26.6] },
  ],
  build(b) {
    b.noCollide();
    const brick = mix(P.kushanBrick, P.riverSand, 0.16);
    const wood = mix(P.sugiBoard, P.bark, 0.3);
    const X0 = -1.4; // the ramp's middle
    const f = through([[-30, 0.06], [-23.8, 0.06], [-16.0, -1.75]]);

    // the ramp: courses of brick between low walls that step down with it
    embank(b, { x: X0, w: 6.2, f, z0: -16.0, z1: -30, batter: 0.05, color: tint(brick, -0.05), top: brick, n: 10 });
    const rows: number[] = [];
    for (let i = 0; i < 22; i++) {
      const z = -29.6 + i * 0.56;
      if (z > -17.9) break;
      boxSoup(rows, X0 - 2.7, X0 + 2.7, f(z) - 0.1, f(z) + 0.035, z - 0.09, z + 0.09, false);
    }
    soup(b, rows, tint(brick, -0.07));
    for (const k of [-1, 1]) {
      const zs = [-29.0, -26.2, -23.4, -21.0, -18.8, -16.6];
      for (let i = 0; i < zs.length - 1; i++) {
        const top = f(zs[i]) + 0.55;
        b.box(0.55, top - FOOT, zs[i + 1] - zs[i], tint(brick, 0.02 * (i % 2)), { at: [X0 + k * 3.1, FOOT, (zs[i] + zs[i + 1]) / 2] });
        b.box(0.68, 0.1, zs[i + 1] - zs[i] + 0.04, tint(brick, 0.06), { at: [X0 + k * 3.1, top, (zs[i] + zs[i + 1]) / 2] });
      }
    }

    // the platform: a brick block out into the river, level with the bank
    const py = 0.18;
    const T = py + 0.1;
    b.box(5.6, py - FOOT, 8.2, tint(brick, -0.02), { at: [5.6, FOOT, -21.6] });
    for (const y of [-1.0, -0.5]) b.box(5.72, 0.1, 8.32, tint(brick, -0.09), { at: [5.6, y, -21.6] });
    b.box(5.8, 0.12, 8.4, tint(brick, 0.05), { at: [5.6, py - 0.02, -21.6] });
    b.box(5.6, T - 0.02, 4.0, tint(brick, 0.02), { at: [5.6, 0, -27.7] });
    b.box(1.0, T - 0.03 - FOOT, 11.9, tint(brick, -0.03), { at: [2.4, FOOT, -23.75] });
    b.deck(5.6, 8.2, py + 0.1, { at: [5.6, 0, -21.6] });
    b.vedika(8.0, 1.05, wood, { at: [8.25, T, -21.6], rotY: Math.PI / 2 });
    b.vedika(1.7, 1.05, wood, { at: [7.4, T, -17.65] });
    b.vedika(1.5, 1.05, wood, { at: [3.75, T, -17.65] });
    // steps down to the water at the gap in the railing
    for (let i = 0; i < 4; i++) b.box(1.9, WATER + 1.12 - i * 0.32 - FOOT, 0.42, tint(brick, 0.02 * (i % 2)), { at: [5.55, FOOT, -17.3 + i * 0.42] });

    // mooring stones
    for (const [x, y, z] of [[2.75, 0, -19.0], [3.05, 0, -25.0], [-7.0, 0, -24.8]]) {
      const base = z === -25.0 || x < 0 ? 0 : T;
      b.cyl(0.19, 0.75 + (x < 0 ? 0 : 0), P.mathuraSpotted, { at: [x === 2.75 ? 3.05 : x, base + y, z], rTop: 0.15, segs: 8 });
      b.cyl(0.23, 0.14, tint(P.mathuraSpotted, 0.04), { at: [x === 2.75 ? 3.05 : x, base + 0.72, z], segs: 8 });
    }

    // the toll shed: tiled gable on posts, with the clerk's seat and a chest
    b.group({ at: [-6.5, 0, -26.8] }, () => {
      b.box(4.0, 0.3, 4.4, brick);
      for (const x of [-1.6, 1.6]) for (const z of [-1.8, 0, 1.8]) b.cyl(0.11, 2.1, wood, { at: [x, 0.3, z], segs: 6 });
      for (const x of [-1.6, 1.6]) b.box(0.18, 0.18, 4.3, wood, { at: [x, 2.35, 0] });
      b.box(0.14, 1.9, 3.9, P.gobarPlaster, { at: [-1.62, 0.3, 0] });
      b.box(3.2, 1.9, 0.14, P.gobarPlaster, { at: [0, 0.3, -1.85] });
      b.gable(3.6, 4.4, 1.15, P.khaprail, { at: [0, 2.5, 0], ridge: 'z', overhang: 0.4, thick: 0.16, wall: P.gobarPlaster });
      b.loose(() => b.box(1.3, 0.35, 1.1, wood, { at: [-0.5, 0.3, 0.6] }));
      person(b, [-0.5, 0.65, 0.6], Math.PI / 2, { sit: true, head: P.sindoor });
      b.loose(() => {
        b.box(0.6, 0.4, 0.42, P.oakDark, { at: [0.6, 0.3, -0.8] });
        // a lamp on a stand
        b.cyl(0.05, 0.8, P.bronze, { at: [1.2, 0.3, 1.5], segs: 5 });
        b.loose(() => b.cone(0.07, 0.14, P.windowLit, { at: [1.2, 1.12, 1.5], segs: 5, jitter: false }));
        b.light([1.4, 0.05, 1.6], 3.2, 0xffa048);
      });
    });

    b.loose(() => {
      // goods: blocks of red stone on rollers, bales, jars
      for (const [x, z, w, h, d] of [[6.6, -25.2, 1.5, 0.62, 0.8], [6.7, -26.2, 1.7, 0.7, 0.75], [6.5, -25.25, 0.9, 0.5, 0.65]] as const) {
        b.box(w, h, d, P.mathuraSpotted, { at: [x, z === -25.25 ? T + 0.74 : T + 0.12, z] });
      }
      for (const x of [6.1, 7.1]) b.log(0.07, 2.4, wood, { at: [x, T - 0.02, -25.4], axis: 'z', segs: 6 });
      for (const [x, y, z] of [[4.3, T, -24.4], [5.1, T, -24.5], [4.7, T + 0.5, -24.45], [4.4, T, -23.6]]) b.box(0.75, 0.5, 0.6, b.pick([P.limewash, P.rushMat, P.limewashOld]), { at: [x, y, z], rotY: b.range(-0.1, 0.1) });
      for (const [x, z] of [[7.4, -23.6], [7.5, -22.9], [6.9, -23.3]]) b.lathe([[0.12, 0], [0.3, 0.3], [0.26, 0.55], [0.12, 0.66], [0.17, 0.76]], P.terracotta, { at: [x, T, z], segs: 8 });
    });

    // a boat loading at the platform's edge with a block of stone amidships
    boat(b, [1.2, WATER, -11.6], Math.PI, { L: 10.5, W: 2.8, D: 0.95, draft: 0.35, color: wood, bow: 0.9, stern: 0.7, blunt: 0.45 });
    b.group({ at: [1.2, WATER, -11.6], rotY: Math.PI }, () => {
      mattingCabin(b, [0, 0.1, -1.9], 2.0, 3.0);
      b.loose(() => b.box(1.2, 0.6, 1.5, P.mathuraSpotted, { at: [0, 0.08, 1.3] }));
      steeringOar(b, -5.2, 0.9, wood);
      person(b, [0.2, 0.5, -4.1], 0);
    });
    b.loose(() => {
      b.beam([1.2, 0.0, -16.4], [3.05, 1.0, -19.0], 0.05, 0.05, P.rushMat);
      b.beam([0.4, -0.35, -16.3], [0.3, -1.1, -18.6], 0.5, 0.07, wood);
    });

    // the ferry in midstream, bound for the far bank
    boat(b, [4.6, WATER, 1.6], 0.05, { L: 11, W: 3.0, D: 0.95, draft: 0.35, color: tint(wood, 0.03), bow: 1.0, stern: 0.8, blunt: 0.45, thwarts: 0 });
    b.group({ at: [4.6, WATER, 1.6], rotY: 0.05 }, () => {
      mattingCabin(b, [0, 0.1, -2.1], 2.2, 3.0, tint(P.rushMat, 0.03));
      steeringOar(b, -5.4, 0.95, wood);
      person(b, [0.2, 0.55, -4.4], 0, { cloth: P.limewashOld });
      person(b, [-0.8, 0.08, 0.6], 0.2, { sit: true, cloth: P.saffron, top: P.saffron, head: 0x9a6a4a });
      person(b, [0.7, 0.08, 0.7], -0.2, { sit: true, cloth: P.saffron, top: P.saffron, head: 0x9a6a4a });
      person(b, [-0.6, 0.08, 1.9], 0.1, { cloth: P.limewash });
      person(b, [0.6, 0.08, 3.1], 0, { pole: 2.4 });
      b.loose(() => {
        for (const [x, z] of [[0.5, 1.9], [0.1, 2.4]]) b.box(0.6, 0.45, 0.5, P.rushMat, { at: [x, 0.08, z] });
      });
    });
    for (const [x, z] of [[4.6, 7.8], [1.2, -5.2], [-4, 5], [-6, -8], [-2, 13]]) ripple(b, x, z, 2.0, 0.14, b.range(-0.2, 0.2));

    // a small fishing boat upstream
    boat(b, [-5.6, WATER, 9.5], 1.1, { L: 5.2, W: 1.3, color: tint(wood, -0.04), n: 6, thwarts: 1 });
    person(b, [-5.9, WATER + 0.06, 9.3], 1.1, { pole: 1.6 });

    // the far side: only a bank of sand faced with stakes, for the channel shifts too much to build on
    const g = through([[17.6, -1.6], [23.8, 0.05], [30, 0.05]]);
    embank(b, { x: 0.8, w: 5.4, f: g, z0: 17.6, z1: 29.9, batter: 0.5, color: tint(P.riverSand, -0.06), top: P.riverSand, n: 8 });
    for (const k of [-1, 1]) for (let i = 0; i < 7; i++) {
      const z = 18.6 + i * 0.95;
      b.cyl(0.08, g(z) + 0.45 - FOOT, wood, { at: [0.8 + k * 2.75, FOOT, z], segs: 5 });
    }
    b.sym((k) => band(b, 0.8 + k * 2.68, 0.06, 18.4, 24.5, (z) => Math.max(natural(z), WATER - 0.2) - 0.1, (z) => g(z) + 0.18, P.wattle, 6));
    bullockCart(b, [0.8, 0.05, 27.0], Math.PI, { load: P.limewashOld });
    person(b, [-1.6, 0.05, 26.6], Math.PI, { cloth: P.limewash, load: P.rushMat });
    camel(b, [-5.4, 0, 27.6], 2.2, P.rushMat);

    // life on the near side
    person(b, [-1.0, f(-23.2), -23.2], 0, { load: P.limewash });
    person(b, [-2.4, f(-21.2), -21.2], Math.PI, { cloth: P.sindoor, top: P.sindoor, head: P.sindoor, load: P.terracotta });
    person(b, [5.6, T, -19.4], Math.PI, { head: P.marigold });
    postRail(b, { x: 2.35, f: () => T, zs: [-29.6, -28.2, -26.8], h: 0.9, post: 0.12, rails: [[0.7, 0.08, 0.07], [0.35, 0.08, 0.07]], color: wood });
    neem(b, 8, [6.0, T - 0.05, -28.0], { seed: 5 });
    for (const [x, z] of [[-8, -23.2], [-6, -23.4], [-7.6, 23.2], [7.2, 23.3], [5.6, 23.2]]) reeds(b, x, z);
    b.tree(1.8, { kind: 'bush', at: [6.6, 0, 27.6], color: mix(P.leaf, P.olive, 0.5) });
  },
};
