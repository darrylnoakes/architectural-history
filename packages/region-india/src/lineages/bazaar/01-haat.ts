import { P, banyan, bullockCart, cow, mix, tint, type BuildingDef } from '@ah/kit';
import { Q, awning, basket, battered, clothFrame, flame, floors, heap, person, plate, pot, potStack, sack, type Pt } from './shared';

/*
 * The weekly market by the ferry. The great tree stands left of the middle with the toll platform at
 * its foot; the sellers sit on mats in two rows that run in from the path at the front (+Z); the carts
 * are drawn up at the back and side.
 */
const TX = -4.5, TZ = -4;

export const haat: BuildingDef = {
  id: 'haat',
  name: 'Weekly market under the tree',
  style: 'Late Iron Age, before the Mauryas',
  date: 'c. 400 BC',
  summary:
    'A market with nothing built but a low bank of earth. One day in the week potters, weavers, farmers and salt carriers from the villages meet under a great tree by the ferry, spread mats, prop up cloths for shade, and are gone by dark. ' +
    'What is new is the money. By about the fourth century BC small bits of cut silver, each struck with several little marks, pass by weight and count across the Ganges plain; they are among the earliest coins of India, and their first date is still argued. ' +
    'A gathering like this leaves no ruin, so the scene is a reconstruction from finds of pots, beads and coins and from the village markets (haat) that are still held today.',
  materials: ['trodden earth', 'reed mats', 'bamboo and branch poles', 'cotton cloth', 'fired clay pots'],
  lookFor: [
    { label: 'The market tree', note: 'A banyan, whose hanging roots grow into props. It is the shade, the landmark and very likely the shrine of the place.', at: [TX, 8.4, TZ + 3] },
    { label: 'Toll platform', note: 'A low bank of beaten earth where the headman sits to settle quarrels and take a share. It is the only thing here that stays when the market has gone.', at: [TX + 1.2, 0.9, TZ + 2.8] },
    { label: 'Punch-marked coins', note: 'Flat bits of silver, square, oblong or round, each with several small stamps, laid out on a dark cloth beside a balance. They are drawn here far larger than life: a real one is about 2 cm across.', at: [TX + 2.0, 0.8, TZ + 3.2] },
    { label: 'Mats and awnings', note: 'A shop is a mat on the ground and a cloth on four sticks. Everything can go home on the cart.', at: [4.6, 2.2, 6.4] },
    { label: 'Ox carts', note: 'Two-wheeled carts bring grain, salt and pots down to the crossing.', at: [11.5, 1.7, -8] },
  ],
  build(b) {
    const ground = mix(P.sand, P.dungFloor, 0.55);
    // the ground trodden bare: overlapping patches, not a pavement
    const patch = (pts: Pt[], c: number, h: number) => plate(b, pts, 0, h, c);
    patch([[-1.6, 14], [-2.4, 12.2], [-7.5, 11.4], [-12.2, 9.6], [-13.4, 4.5], [-13.2, 0], [-10, -6.5], [-5, -9.6], [1.5, -9.2], [6.5, -7.2], [11.8, -5.4], [13.6, -0.5], [13.2, 6.5], [10.6, 10], [5.5, 11.6], [2.6, 12.4], [1.9, 14]], ground, 0.03);
    patch([[-9, 10], [-3, 10.6], [6, 10.2], [9, 5], [5, -1], [-1, 0.6], [-7, 3]], tint(ground, 0.03), 0.04);

    banyan(b, 10.5, [TX, 0, TZ], { seed: 3 });
    // the platform of beaten earth on the near side of the trunk
    battered(b, 6.6, 0.55, 4.6, 0.3, P.mudWall, [TX + 0.9, 0, TZ + 2.5]);
    floors(b, [[TX - 2.0, TX + 3.8, TZ + 0.6, TZ + 4.4]], 0.565, P.dungFloor);
    b.loose(() => floors(b, [[TX - 0.8, TX + 0.9, TZ + 1.9, TZ + 3.4]], 0.59, P.rushMat));
    person(b, [TX, 0.58, TZ + 2.6], P.white, { sit: true, head: P.saffron });
    person(b, [TX - 1.3, 0.56, TZ + 3.4], P.limewashOld, { sit: true });
    b.loose(() => {
      // silver on a dark cloth, and the balance that weighs it
      floors(b, [[TX + 1.4, TX + 2.7, TZ + 2.6, TZ + 3.8]], 0.6, P.norenIndigo);
      const bits: [number, number, number, number][] = [];
      for (let i = 0; i < 12; i++) {
        const x = TX + 1.55 + (i % 4) * 0.27, z = TZ + 2.75 + Math.floor(i / 4) * 0.33 + ((i * 5) % 3) * 0.03;
        bits.push([x, x + 0.13, z, z + 0.1 + (i % 3) * 0.03]);
      }
      floors(b, bits, 0.625, 0xdfe6ea);
      b.beam([TX + 3.2, 0.56, TZ + 3.2], [TX + 3.2, 1.5, TZ + 3.2], 0.05, 0.05, P.oak, Q);
      b.beam([TX + 2.8, 1.46, TZ + 3.2], [TX + 3.6, 1.5, TZ + 3.2], 0.04, 0.04, P.oak, Q);
      for (const s of [-0.4, 0.4]) {
        b.cone(0.18, 0.4, P.bronze, { at: [TX + 3.2 + s, 1.05, TZ + 3.2], segs: 4, ...Q });
      }
    });

    // ---- the sellers: mats, some with a cloth on sticks
    const cloths = [P.limewashOld, mix(P.sindoor, P.jurakuWall, 0.35), mix(P.norenIndigo, P.white, 0.25), mix(P.marigold, P.jurakuWall, 0.45), P.cream];
    const k = b.pick([0, 1, 2, 3]);
    const stall = (x: number, z: number, i: number, roof: boolean, w = 3, d = 2.2) => {
      b.loose(() => {
        floors(b, [[x - w / 2, x + w / 2, z - d / 2, z + d / 2]], 0.05, i % 2 ? P.rushMat : P.wattle);
        if (!roof) return;
        const c = cloths[(i + k) % 5];
        awning(b, x - w / 2 - 0.15, x + w / 2 + 0.15, z - d / 2, 2.35, z + d / 2 + 0.4, 1.95, c, { posts: 0, valance: 0.12, sag: 0.16 });
        for (const s of [-1, 1]) b.cyl(0.045, 2.35, P.oakSilver, { at: [x + s * (w / 2 + 0.08), 0, z - d / 2 + 0.03], segs: 4, ...Q });
      });
    };
    // potter
    stall(-9.4, 7.2, 0, false, 4.2, 2.8);
    potStack(b, [-10.7, 0.05, 6.7], 3, 0.27, P.terracotta);
    potStack(b, [-9.2, 0.05, 7.7], 2, 0.2, P.greyBrickDark); // the grey and black wares of the time
    for (const x of [-8.5, -8.1]) pot(b, [x, 0.05, 6.6], 0.3, P.kiln);
    person(b, [-8.7, 0.05, 7.9], P.wattle, { sit: true, head: P.white });
    // grain
    stall(-4.6, 7.0, 1, true);
    [P.wheatRipe, P.cream, P.oakSilver].forEach((c, i) => heap(b, [-5.6 + i * 1.0, 0.05, 7.3 - (i % 2) * 0.5], 0.48, c));
    sack(b, [-5.6, 0.05, 6.2], P.jurakuWall, 0.4);
    person(b, [-4.3, 0.05, 6.2], P.limewashOld, { sit: true, head: P.sindoor });
    // salt and spice
    stall(4.6, 6.4, 2, true, 3.4);
    heap(b, [3.8, 0.05, 6.7], 0.55, P.white, 0.75);
    heap(b, [4.9, 0.05, 6.9], 0.3, P.marigold);
    heap(b, [5.6, 0.05, 6.8], 0.3, P.sindoor);
    heap(b, [5.3, 0.05, 6.2], 0.3, P.soil);
    person(b, [4.4, 0.05, 5.7], P.white, { sit: true });
    // greens and fruit
    stall(9.0, 7.2, 3, false, 3.4);
    [P.leaf, P.saffron, P.leafDark, P.glazeTileYellow].forEach((c, i) => basket(b, [7.9 + (i % 2) * 1.1, 0.05, 6.7 + Math.floor(i / 2) * 0.9], 0.36, c));
    person(b, [10.2, 0.05, 7.0], mix(P.sindoor, P.white, 0.2), { sit: true, head: mix(P.sindoor, P.white, 0.2) });
    // the cloth seller, with a frame
    stall(8.4, 1.8, 4, true, 3.4);
    clothFrame(b, [8.4, 0, 3.6], 0.08, [P.white, mix(P.norenIndigo, P.white, 0.15), P.sindoor, P.cream, P.marigold], 3);
    person(b, [7.8, 0.05, 1.7], P.norenIndigo, { sit: true, head: P.white });
    // blades and beads, on the shady side
    stall(2.6, 1.4, 5, false, 2.4, 1.8);
    floors(b, [0, 1, 2, 3, 4].map((i): [number, number, number, number] => [1.7 + i * 0.36, 1.82 + i * 0.36, 0.9, 1.7]), 0.07, P.iron);
    person(b, [2.6, 0.05, 0.6], P.wattle, { sit: true });

    // fowl baskets, rope and mats, sugar cane, along the path
    stall(-1.6, 4.4, 6, false, 2.2, 1.6);
    b.loose(() => {
      for (const [x, z] of [[-2.2, 4.3], [-1.3, 4.6]]) b.dome(0.42, P.wattle, { at: [x, 0.05, z], segs: 7, ...Q });
    });
    person(b, [-1.8, 0.05, 3.7], P.cream, { sit: true, head: P.marigold });
    stall(3.9, 9.9, 7, false, 2.6, 1.5);
    b.loose(() => {
      for (let i = 0; i < 4; i++) b.log(0.13, 1.5, i % 2 ? P.rushMat : P.reed, { at: [3.9, 0.05 + (i === 3 ? 0.22 : 0), 9.5 + (i % 3) * 0.28], segs: 6, ...Q });
    });
    person(b, [5.0, 0.05, 9.4], P.norenIndigo, { sit: true, head: P.white });
    b.loose(() => {
      for (let i = 0; i < 5; i++) b.beam([-10.8 + i * 0.12, 0, 3.4], [-10.6 + i * 0.12, 2.3, 2.6], 0.05, 0.05, P.leaf, Q);
      b.beam([-11.4, 1.9, 2.7], [-9.4, 1.9, 2.7], 0.06, 0.06, P.oakSilver, Q);
      for (const x of [-11.3, -9.5]) b.cyl(0.05, 1.95, P.oakSilver, { at: [x, 0, 2.7], segs: 4, ...Q });
    });
    person(b, [-9.4, 0.04, 3.6], P.wattle, { head: P.sindoor });

    // ---- buyers, carts, animals
    person(b, [-6.4, 0.03, 9.4], P.white, { head: P.marigold, top: P.limewashOld });
    person(b, [0.4, 0.03, 8.6], mix(P.sindoor, P.jurakuWall, 0.2), { head: mix(P.sindoor, P.jurakuWall, 0.2) });
    pot(b, [0.4, 1.68, 8.6], 0.2, P.terracotta); // carried on the head
    person(b, [1.4, 0.03, 8.0], P.cream, { head: P.white });
    person(b, [6.7, 0.03, 9.2], P.limewashOld, { top: P.norenIndigo });
    person(b, [-1.0, 0.03, 2.6], P.white, { head: P.sindoor });
    bullockCart(b, [11.5, 0, -8], b.range(-0.5, -0.2) + Math.PI, { team: false, load: P.jurakuWall });
    bullockCart(b, [6.4, 0, -9.6], 2.8, { team: false });
    cow(b, [13.4, 0, -3.6], -1.2, { lying: true });
    cow(b, [10.8, 0, -3.0], 0.6);
    cow(b, [2.4, 0, -8.6], 1.9, { lying: true });
    cow(b, [-12.6, 0, 2.0], 0.4);
    b.loose(() => floors(b, [[9.6, 11.6, -2.0, -1.2]], 0.05, P.thatch));
    for (const x of [8.6, 9.3]) sack(b, [x, 0, -6.0], P.jurakuWall, x);

    // dusk: a lamp on the platform and one by the salt
    flame(b, [TX - 0.2, 0.6, TZ + 3.7], 2.6, 0.58);
    flame(b, [3.4, 0.06, 7.3], 2.6, 0.05);
    b.loose(() => {
      // and the carters' fire by the carts
      for (const a of [0, 1, 2]) b.log(0.07, 0.8, P.oakDark, { at: [8.8, 0, -7.6], rotY: a * 1.05, segs: 4, ...Q });
      b.cone(0.17, 0.4, P.windowLit, { at: [8.8, 0.1, -7.6], segs: 5, ...Q });
      b.light([8.8, 0, -7.6], 4.5, 0xff8a3a);
    });
    b.collider(2.2, 2.2, { at: [TX, 0, TZ] });
    b.collider(2.2, 4, { at: [11.5, 0, -8] });
    b.deck(5.8, 3.8, 0.56, { at: [TX + 0.9, 0, TZ + 2.5] });
  },
};
