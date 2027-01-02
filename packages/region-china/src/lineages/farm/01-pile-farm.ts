import { P, tint, type BuildingDef } from '@ah/kit';
import { CREEK, buffalo, creek, dugout, fowl, jar, paddies, patch, pig, reeds, thatchRoof } from './shared';

/*
 * A Wu rice farm of about 600 BC. The house on piles stands at the front left with its yard; the
 * granary on four posts beside it; the paddies fill the rest of the plot; the creek along the back
 * has the dugout and a buffalo wallowing.
 */

const HX = -8.5; // the house on piles
const HZ = 5.2;
const W = 7.0;
const D = 4.6;
const FLOOR = 1.4;
const WALL = 1.9;
const RISE = 3.2;
const RD = D + 1.2; // the roof covers the room and the veranda in front
const RZ = HZ + 0.6;

const GX = 0.6; // the granary
const GZ = 9.0;
const GH = 1.35;

export const pileFarm: BuildingDef = {
  id: 'pile-farm',
  name: 'Rice farm on piles',
  style: 'Wu vernacular (ganlan)',
  date: 'c. 600 BC',
  summary:
    'A rice-growing family of the kingdom of Wu: a house raised on piles out of the wet ground (ganlan, "dry rail"), a granary on four posts, and small paddies flooded from the creek and divided by low banks of earth. ' +
    'The house is one room of mud-plastered bamboo and reed under a steep thatch; the granary stands clear of the ground with a disc on each post to stop rats climbing. The water buffalo treads the fields, and the dugout is the cart of a country of creeks. ' +
    'Nothing of such a farm stands: it is pieced together from the waterlogged posts, joints and stored rice excavated at Hemudu and later sites of the lower Yangtze, and from rice paddies of the Neolithic found round Lake Tai.',
  materials: ['round timber piles and posts', 'split bamboo and reed mats, plastered with mud', 'rice-straw thatch', 'earth banks', 'a dugout of one log'],
  modelledOn:
    'No particular farm. The piles follow the excavations at Hemudu (Yuyao, Zhejiang, about 5000 BC); the small banked paddies follow the excavated fields of the Majiabang and Liangzhu cultures round Lake Tai, such as Caoxieshan near Suzhou. The details of a farm of 600 BC are a reconstruction.',
  influences: ['ganlan'],
  lookFor: [
    { label: 'House on piles (ganlan)', note: 'The floor stands 1.4 m up on round posts, above floods and damp, with the pigs and hens below.', at: [HX - W / 2, 0.8, HZ + D / 2] },
    { label: 'Granary with rat guards', note: 'The rice is kept on a raised floor; a flat disc on each post stops rats and mice climbing up to it.', at: [GX + 1.0, GH - 0.25, GZ + 0.85] },
    { label: 'Paddy fields', note: 'Small fields kept flooded for the young rice and drained for the harvest, each ringed by a low bank of earth that holds the water and serves as a path.', at: [-4.1, 0.4, -2.2] },
    { label: 'Dugout', note: 'A canoe hollowed out of one log: in a country of creeks and lakes the boat, not the cart, carries the harvest.', at: [-6, CREEK.water + 0.4, -12.2] },
    { label: 'Water buffalo', note: 'Becoming the beast of the rice country, though when the domestic buffalo reached the lower Yangtze is uncertain: it tramples and later pulls the plough through the mud of the paddies, and cools itself in the creek.', at: [10.2, -0.3, -12.5] },
  ],
  build(b) {
    const post = tint(P.bark, b.range(-0.02, 0.03));
    const pole = tint(P.oak, -0.05);
    const thatch = b.pick([tint(P.thatch, -0.08), P.thatchOld, tint(P.thatchOld, 0.04)]);
    const mud = tint(P.mudPlaster, b.range(-0.04, 0.02));

    // ---- ground: the beaten yard round the house and granary, a track to the path
    patch(b, 17.5, 10.6, tint(P.earth, 0.05), [-5.0, 7.9], 0.035);
    patch(b, 2.0, 3.0, tint(P.earth, 0.05), [-3.0, 13.6], 0.035);

    // ---- the house on piles: three rows of four piles and a row under the veranda
    const xs = [HX - W / 2, HX - W / 6, HX + W / 6, HX + W / 2];
    const zs = [HZ - D / 2, HZ, HZ + D / 2, HZ + D / 2 + 1.2];
    for (const x of xs) for (const z of zs) b.cyl(0.11, FLOOR, post, { at: [x, 0, z], segs: 6, rTop: 0.1 });
    for (const z of zs) b.box(W + 0.4, 0.18, 0.18, pole, { at: [HX, FLOOR - 0.3, z] });
    b.box(W + 0.5, 0.1, D + 1.5, tint(P.oak, 0.05), { at: [HX, FLOOR - 0.02, HZ + 0.6] });
    for (const x of [HX - W / 2, HX + W / 2]) for (const z of [HZ - D / 2, HZ + D / 2]) b.cyl(0.11, WALL, post, { at: [x, FLOOR, z], segs: 6 });
    const wy = FLOOR + 0.08;
    b.box(W - 0.1, WALL - 0.08, 0.12, mud, { at: [HX, wy, HZ + D / 2] });
    b.box(W - 0.1, WALL - 0.08, 0.12, mud, { at: [HX, wy, HZ - D / 2] });
    b.sym((s) => b.box(0.12, WALL - 0.08, D - 0.1, mud, { at: [HX + s * W / 2, wy, HZ] }));
    // the doorway with a mat hung in it, a little window at the back, a bare patch of reed matting
    b.panel(0.9, 1.55, 0x1f1a16, { at: [HX + 1.1, FLOOR + 0.08, HZ + D / 2], facing: '+z', depth: 0.03 });
    b.panel(0.8, 1.0, tint(P.reed, -0.12), { at: [HX + 1.1, FLOOR + 0.6, HZ + D / 2], facing: '+z', depth: 0.05 });
    b.panel(0.7, 0.42, 0x1f1a16, { at: [HX - 1.6, FLOOR + 1.1, HZ - D / 2], facing: '-z', depth: 0.03 });
    b.panel(1.5, 1.0, tint(P.reed, -0.06), { at: [HX + W / 2 + 0.06, FLOOR + 0.4, HZ - 0.5], facing: '+x', depth: 0.03 });
    // the front wall carried up under the slope where the veranda roof passes over it
    const roofY = FLOOR + WALL;
    b.box(W - 0.1, (RISE * 1.2) / (RD / 2) - 0.05, 0.12, mud, { at: [HX, roofY, HZ + D / 2] });
    thatchRoof(b, W, RD, RISE, [HX, roofY, RZ], { overhang: 0.7, wall: mud, color: thatch, thick: 0.36 });
    // the ridge poles crossed like scissors at both ends
    const ridgeY = roofY + RISE + 0.36;
    b.sym((s) => {
      const x = HX + s * (W / 2 + 0.68);
      b.beam([x, ridgeY - 1.2, RZ - 1.15], [x, ridgeY + 0.95, RZ + 0.8], 0.14, 0.14, pole);
      b.beam([x, ridgeY - 1.2, RZ + 1.15], [x, ridgeY + 0.95, RZ - 0.8], 0.14, 0.14, pole);
    });
    // the notched-log ladder up to the veranda
    const lx = HX + 2.3;
    const z1 = HZ + D / 2 + 1.25;
    const z0 = z1 + 1.1;
    b.beam([lx, 0, z0], [lx, FLOOR + 0.05, z1], 0.24, 0.2, P.oakDark);
    for (let i = 1; i <= 4; i++) {
      const t = i / 5;
      b.box(0.26, 0.05, 0.12, tint(P.oakDark, 0.1), { at: [lx, t * FLOOR + 0.05, z0 + (z1 - z0) * t], jitter: false });
    }
    // under the house: a bamboo pen, pigs, hens, jars and firewood
    for (let i = 0; i < 2; i++) b.box(W / 2, 0.06, 0.06, P.bamboo, { at: [HX - W / 4, 0.35 + i * 0.4, HZ + D / 2 + 0.05], jitter: false });
    pig(b, [HX - 2.4, 0, HZ + 0.4], 0.4);
    pig(b, [HX - 0.9, 0, HZ - 0.6], 2.6);
    fowl(b, [HX + 1.0, 0, HZ + D / 2 + 2.6], 1.0);
    fowl(b, [HX + 2.0, 0, HZ + D / 2 + 3.6], -0.6, 0xe8e0d0);
    fowl(b, [GX - 1.8, 0, GZ + 1.6], 2.2);
    jar(b, [HX + W / 2 + 0.6, 0, HZ + 1.0], 0.32, tint(P.mud, 0.05));
    jar(b, [HX + W / 2 + 0.6, 0, HZ + 0.2], 0.26, tint(P.mud, -0.05));
    b.loose(() => { for (let i = 0; i < 4; i++) b.log(0.07, 1.4, tint(P.bark, 0.05), { at: [HX - 1.0, i * 0.13, HZ - D / 2 - 0.4], segs: 5 }); });
    b.collider(W + 0.6, D + 1.6, { at: [HX, 0, HZ + 0.6] });

    // ---- the granary on four posts, each with a rat guard, under its own little thatch
    const gw = 2.2;
    const gd = 1.8;
    for (const x of [-gw / 2 + 0.15, gw / 2 - 0.15]) {
      for (const z of [-gd / 2 + 0.15, gd / 2 - 0.15]) {
        b.cyl(0.1, GH, post, { at: [GX + x, 0, GZ + z], segs: 6 });
        b.cyl(0.34, 0.05, tint(P.oak, 0.08), { at: [GX + x, GH - 0.3, GZ + z], segs: 8 });
      }
    }
    b.box(gw + 0.2, 0.12, gd + 0.2, pole, { at: [GX, GH, GZ] });
    b.box(gw, 1.35, gd, tint(P.tungOilWood, -0.12), { at: [GX, GH + 0.12, GZ] });
    for (let i = 1; i < 6; i++) b.panel(0.03, 1.3, tint(P.tungOilWood, -0.22), { at: [GX - gw / 2 + (gw * i) / 6, GH + 0.14, GZ + gd / 2], facing: '+z', depth: 0.03 });
    b.panel(0.6, 0.8, 0x2a2018, { at: [GX, GH + 0.3, GZ + gd / 2], facing: '+z', depth: 0.05 });
    thatchRoof(b, gw, gd, 1.45, [GX, GH + 1.47, GZ], { overhang: 0.45, color: thatch, thick: 0.28, wall: tint(P.tungOilWood, -0.12) });
    // its ladder, taken down and laid on the ground so nothing can climb it
    b.loose(() => { b.beam([GX + 1.4, 0.08, GZ - 0.6], [GX + 1.4, 0.08, GZ + 1.7], 0.22, 0.16, P.oakDark); });
    b.collider(gw + 0.4, gd + 0.4, { at: [GX, 0, GZ] });

    // ---- the paddies: two rows of four behind the yard, two more at the front right
    const st = (n: number) => (b.chance(0.5) ? 'flooded' : 'green') as 'flooded' | 'green';
    paddies(b, [-16.4, -8.2, 0, 8.2, 16.4], [-9.3, -4.6, 0.4], [
      [st(0), 'green', st(0), 'flooded'],
      ['flooded', st(0), 'green', st(0)],
    ]);
    paddies(b, [5.6, 11.0, 16.4], [1.2, 6.6, 12.2], [
      ['flooded', 'green'],
      [st(0), 'flooded'],
    ]);
    // the gap in the bank where the water comes in from the ditch
    b.box(0.6, 0.06, 0.6, tint(P.mud, -0.04), { at: [-4.1, 0, -9.3], jitter: false });

    // ---- the creek along the back, the dugout tied to a stake, the buffalo cooling in the water
    creek(b);
    dugout(b, [-6.0, CREEK.water - 0.18, -12.2], 0.05);
    b.cyl(0.08, 1.9, post, { at: [-8.6, -1.1, -11.6], segs: 5 });
    buffalo(b, [10.2, CREEK.water - 0.1, -12.5], 1.4, { wallow: true });
    for (const x of [-14.5, -11.0, 3.5, 14.8]) reeds(b, [x, -0.3, -10.9 - b.range(0, 0.4)], 0.6, 1.5);
    for (const x of [-12.5, 7.0]) reeds(b, [x, -0.3, -14.3], 0.6, 1.4);
  },
};
