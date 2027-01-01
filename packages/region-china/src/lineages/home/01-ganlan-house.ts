import { P, tint, type BuildingDef } from '@ah/kit';
import { hen, jar, pig } from './shared';

const Z0 = 4.0; // centre of the house
const FLOOR = 1.5; // the floor on its piles
const W = 8.0; // the room, 8 × 5
const D = 5.0;
const WALL = 2.0; // walls above the floor
const RISE = 3.4; // a steep thatched roof, about 47°
const RD = D + 1.3; // the roof spans the room and the veranda in front of it
const RZ = Z0 + 0.65;

export const ganlanHouse: BuildingDef = {
  id: 'ganlan-house',
  name: 'House on piles',
  style: 'Wu and Yue vernacular (ganlan)',
  date: 'c. 600 BC',
  summary:
    'A farming family of the kingdom of Wu lives off the wet ground in a house raised on piles (ganlan, "dry rail"): one room about 8 by 5 m on a timber floor 1.5 m up, reached by a notched log. ' +
    'The walls are split bamboo and reed matting plastered with mud, the roof a steep thatch to shed the rain, its ridge poles crossed at the ends. Pigs and hens live underneath, and the paddy and the ditch with the dugout are at the door. ' +
    'Nothing of such a house stands: it is pieced together from the waterlogged posts and mortise-and-tenon joints excavated at Hemudu, south of Hangzhou Bay (about 5000 BC), and at later sites of the lower Yangtze, and from a small bronze house model of the Yue people found near Shaoxing and now in the Zhejiang Museum.',
  materials: ['round timber piles and posts', 'split bamboo and reed mats, plastered with mud', 'rice-straw thatch', 'a dugout of one log'],
  modelledOn:
    'No particular house. The piles and joints follow the excavations at Hemudu (Yuyao, Zhejiang); the crossed ridge poles follow house models of the rice-growing south. The details of a Wu house of 600 BC are a reconstruction.',
  influences: ['ganlan'],
  lookFor: [
    { label: 'Piles (ganlan)', note: 'Round posts lift the floor 1.5 m above the wet ground, out of the floods and the damp, with the animals below.', at: [-W / 2, 0.8, Z0 + D / 2] },
    { label: 'Crossed ridge poles', note: 'The pairs of rafters at each end are carried past the ridge and cross like scissors, a mark of the pile houses of the south.', at: [W / 2 + 0.72, FLOOR + WALL + RISE + 1.0, RZ] },
    { label: 'Notched-log ladder', note: 'A single log with steps cut into it, the stair of the house; Hemudu has yielded the like.', at: [2.4, 0.9, Z0 + D / 2 + 1.9] },
    { label: 'Mud-plastered bamboo walls', note: 'Split bamboo and reed mats tied to the posts and daubed with mud; on the side wall a patch is left bare.', at: [-W / 2 - 0.05, FLOOR + 1.0, Z0 - 0.6] },
    { label: 'Paddy and dugout', note: 'Wet rice in bunded fields, and a canoe cut from one log in the drainage ditch: the boat is the cart of this country.', at: [1.0, -0.3, -13.6] },
  ],
  build(b) {
    const post = tint(P.bark, b.range(-0.02, 0.03));
    const pole = tint(P.oak, -0.05);
    const thatch = b.pick([tint(P.thatch, -0.08), P.thatchOld, tint(P.thatchOld, 0.04)]);
    const mud = tint(P.mudPlaster, b.range(-0.04, 0.02));
    const side = b.variant === 0 || b.seed % 2 === 0 ? 1 : -1;

    // ---- the yard of beaten earth round the house
    b.box(11.5, 0.03, 10.5, tint(P.earth, 0.04), { at: [0, 0, Z0 + 0.8], jitter: false });

    // ---- piles: three rows of four, and a row under the veranda at the front
    const xs = [-W / 2, -W / 6, W / 6, W / 2];
    const zs = [Z0 - D / 2, Z0, Z0 + D / 2, Z0 + D / 2 + 1.3];
    for (const x of xs) for (const z of zs) b.cyl(0.11, FLOOR, post, { at: [x, 0, z], segs: 6, rTop: 0.1 });
    // joists along each row of piles, the floor of planks over them
    for (const z of zs) b.box(W + 0.5, 0.18, 0.18, pole, { at: [0, FLOOR - 0.3, z] });
    for (const x of xs) b.box(0.16, 0.14, D + 1.6, pole, { at: [x, FLOOR - 0.14, Z0 + 0.65] });
    b.box(W + 0.6, 0.1, D + 1.7, tint(P.oak, 0.05), { at: [0, FLOOR - 0.02, Z0 + 0.65] });

    // ---- the room: corner and door posts, mud-plastered bamboo walls
    for (const x of [-W / 2, W / 2]) for (const z of [Z0 - D / 2, Z0 + D / 2]) b.cyl(0.11, WALL, post, { at: [x, FLOOR, z], segs: 6 });
    const wy = FLOOR + 0.08;
    b.box(W - 0.1, WALL - 0.08, 0.12, mud, { at: [0, wy, Z0 + D / 2] });
    b.box(W - 0.1, WALL - 0.08, 0.12, mud, { at: [0, wy, Z0 - D / 2] });
    b.sym((s) => b.box(0.12, WALL - 0.08, D - 0.1, mud, { at: [s * W / 2, wy, Z0] }));
    // a bare patch of reed matting, and split-bamboo laths, on the left-hand wall
    b.panel(1.6, 1.1, tint(P.reed, -0.06), { at: [-W / 2 - 0.06, FLOOR + 0.35, Z0 - 0.6], facing: '-x', depth: 0.03 });
    for (const dz of [-0.55, -0.15, 0.25]) b.panel(0.05, 1.1, P.bamboo, { at: [-W / 2 - 0.06, FLOOR + 0.35, Z0 - 0.6 + dz], facing: '-x', depth: 0.05 });
    // the doorway, a mat hung in it, and a little window opening under the eaves at the back
    b.panel(0.95, 1.6, 0x1f1a16, { at: [side * 1.2, FLOOR + 0.08, Z0 + D / 2], facing: '+z', depth: 0.03 });
    b.panel(0.85, 1.1, tint(P.reed, -0.12), { at: [side * 1.2, FLOOR + 0.6, Z0 + D / 2], facing: '+z', depth: 0.05 });
    b.panel(0.7, 0.45, 0x1f1a16, { at: [-side * 1.8, FLOOR + 1.1, Z0 - D / 2], facing: '-z', depth: 0.03 });

    // ---- the thatched roof: steep, deep at the eaves over the veranda, crossed ridge poles at both ends
    const roofY = FLOOR + WALL;
    // the front wall is carried up under the slope where the veranda roof passes over it
    b.box(W - 0.1, (RISE * 1.3) / (RD / 2) - 0.05, 0.12, mud, { at: [0, roofY, Z0 + D / 2] });
    b.gable(W, RD, RISE, thatch, { at: [0, roofY, RZ], overhang: 0.75, thick: 0.38, wall: mud });
    const ridgeY = roofY + RISE + 0.38;
    b.log(0.14, W + 1.6, tint(thatch, -0.2), { at: [0, ridgeY - 0.2, RZ], segs: 6 });
    b.sym((s) => {
      const x = s * (W / 2 + 0.72);
      b.beam([x, ridgeY - 1.3, RZ - 1.25], [x, ridgeY + 1.05, RZ + 0.85], 0.15, 0.15, pole);
      b.beam([x, ridgeY - 1.3, RZ + 1.25], [x, ridgeY + 1.05, RZ - 0.85], 0.15, 0.15, pole);
    });

    // ---- the notched-log ladder up to the veranda
    const lx = 2.4;
    const z1 = Z0 + D / 2 + 1.35;
    const z0 = z1 + 1.15;
    b.beam([lx, 0, z0], [lx, FLOOR + 0.05, z1], 0.24, 0.2, P.oakDark);
    for (let i = 1; i <= 4; i++) {
      const t = i / 5;
      b.box(0.26, 0.05, 0.12, tint(P.oakDark, 0.1), { at: [lx, t * FLOOR + 0.05, z0 + (z1 - z0) * t], jitter: false });
    }

    // ---- underneath: a pen of bamboo poles for the pigs, hens in the yard, jars by the piles
    const penX = -side * W / 4;
    for (let i = 0; i < 2; i++) b.box(W / 2, 0.06, 0.06, P.bamboo, { at: [penX, 0.35 + i * 0.4, Z0 + D / 2 + 0.05], jitter: false });
    for (let i = 0; i < 5; i++) b.box(0.05, 0.95, 0.05, P.bamboo, { at: [penX - W / 4 + 0.2 + i * (W / 2 - 0.4) / 4, 0, Z0 + D / 2 + 0.05], jitter: false });
    pig(b, [penX - 0.6, 0, Z0 + 0.6], 0.4);
    pig(b, [penX + 0.9, 0, Z0 - 0.4], 2.6);
    hen(b, [side * 1.5, 0, Z0 + D / 2 + 2.6], 1.0);
    hen(b, [side * 2.4, 0, Z0 + D / 2 + 3.4], -0.6, 0xe8e0d0);
    hen(b, [-side * 3.2, 0, Z0 + D / 2 + 2.2], 2.2);
    jar(b, [side * 4.9, 0, Z0 + 1.2], 0.32, tint(P.mud, 0.05));
    jar(b, [side * 4.9, 0, Z0 + 0.4], 0.26, tint(P.mud, -0.05));
    // a stack of firewood under the eaves
    b.loose(() => { for (let i = 0; i < 4; i++) b.log(0.07, 1.4, tint(P.bark, 0.05), { at: [side * 0.0 - 1.2, i * 0.13, Z0 - D / 2 - 0.4], segs: 5 }); });

    // ---- the paddy: two bunded fields of flooded rice behind the house
    const pz0 = -10.4;
    const pz1 = Z0 - D / 2 - 1.6;
    const pd = pz1 - pz0;
    b.box(13.0, 0.06, pd, P.paddyWater, { at: [0, 0, (pz0 + pz1) / 2], mat: 'glass', jitter: false });
    const bund = tint(P.earth, -0.04);
    b.box(13.2, 0.28, 0.5, bund, { at: [0, 0, pz1], jitter: false });
    b.box(13.2, 0.28, 0.5, bund, { at: [0, 0, pz0], jitter: false });
    b.box(0.5, 0.28, pd, bund, { at: [side * 1.5, 0, (pz0 + pz1) / 2], jitter: false });
    b.sym((s) => b.box(0.5, 0.28, pd, bund, { at: [s * 6.35, 0, (pz0 + pz1) / 2], jitter: false }));
    b.lasting(() => {
      for (let i = 0; i < 11; i++) {
        const x = -5.6 + i * 1.12;
        if (Math.abs(x - side * 1.5) < 0.5) continue;
        b.box(0.22, 0.3, pd - 1.0, i % 2 ? P.paddy : tint(P.paddy, 0.05), { at: [x, 0.02, (pz0 + pz1) / 2] });
      }
    });

    // ---- the ditch at the back, with water and the dugout
    b.dig([[-6.6, -15.8], [6.6, -15.8], [6.6, -11.3], [-6.6, -11.3]], 0.95, { slope: 1.5, color: tint(P.mud, -0.05) });
    b.box(10.4, 0.05, 2.4, P.water, { at: [0, -0.62, -13.55], mat: 'glass', jitter: false });
    // the dugout: one log hollowed out, pointed at the ends
    b.loose(() => {
      b.group({ at: [-0.6, -0.66, -13.6] }, () => {
        b.extrude([[-2.4, 0.35], [-2.0, 0], [2.0, 0], [2.4, 0.35]], 0.62, P.oakDark, { rotY: 0 });
        b.box(3.6, 0.04, 0.42, 0x2a1d14, { at: [0, 0.32, 0], jitter: false });
        b.beam([0.6, 0.35, 0.1], [2.8, 0.55, 0.4], 0.05, 0.03, P.bamboo);
      });
    });
    b.cyl(0.09, 1.6, post, { at: [-3.4, -0.75, -12.6], segs: 5 });
  },
};
