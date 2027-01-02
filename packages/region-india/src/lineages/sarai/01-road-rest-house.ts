import { P, banyan, bullockCart, cow, mix, spread, tint, type Builder, type BuildingDef } from '@ah/kit';
import { hearth, voids, well } from './shared';

/*
 * A halt on the royal road (at +Z): the rest house across the back, the well and trough to the right of
 * the path, the grove to the left and along the front, the polished stone by the road.
 */
const HZ = -9; // middle of the house, front to back
const HW = 15, HD = 5.2; // walls
const VER = 2.6; // depth of the veranda
const FL = 0.5; // floor
const WT = 2.9; // height of the walls above the floor

/** A sapling inside a ring of stakes, to keep the cattle off. */
function guarded(b: Builder, x: number, z: number, h: number, color: number): void {
  b.tree(h, { at: [x, 0, z], kind: 'round', color });
  const n = 8, r = 1.15;
  const p = (i: number, y: number): [number, number, number] => [x + Math.sin((i / n) * 6.283) * r, y, z + Math.cos((i / n) * 6.283) * r];
  for (let i = 0; i < n; i++) {
    const [px, , pz] = p(i, 0);
    b.box(0.09, 1.2, 0.09, P.oakSilver, { at: [px, 0, pz] });
    for (const y of [0.5, 1.0]) b.beam(p(i, y), p(i + 1, y), 0.05, 0.07, P.wattle);
  }
}

export const roadRestHouse: BuildingDef = {
  id: 'road-rest-house',
  name: 'Rest house on the royal road',
  style: 'Mauryan, Ashoka’s reign',
  date: 'c. 245 BC',
  summary:
    'A halt on a highway of the Mauryan empire: a long mud-walled house under thatch, open in front as a deep veranda where travellers could spread their mats, with a well, a trough and young shade trees. ' +
    'It is known from words, not from remains. In the seventh of his pillar edicts, of about 242 BC, the emperor Ashoka says that he has had banyans planted along the roads to shade beasts and men, and mango groves, and wells dug at intervals, and has built what many translators read as rest houses. Others take the word to mean steps down to the water. ' +
    'He adds that earlier kings had done the same, and that he did it so that people would follow the moral law. No such house has been identified on the ground, so the building here is drawn from the common village architecture of the time.',
  materials: ['mud walls with a dung and clay finish', 'timber posts', 'grass thatch', 'stone well kerb', 'polished sandstone post'],
  lookFor: [
    { label: 'Deep veranda', note: 'A thatched roof carried forward on timber posts. It gives shade by day and a dry earth floor to sleep on.', at: [-4.5, 2.2, HZ + HD / 2 + VER] },
    { label: 'Well', note: 'A round well with a stone kerb and a pulley. The edict speaks of wells dug at regular distances; readers of the text disagree whether that was every half kos or every eight.', at: [9, 2.6, 2.5] },
    { label: 'Fenced saplings', note: 'Young banyans and mangoes inside rings of stakes, which keep cattle and goats from eating them. The shade was for later travellers.', at: [-9.5, 1.4, 6] },
    { label: 'Watering trough', note: 'The edict says the shade and water were for beasts as well as men: goods moved by ox cart.', at: [12.4, 0.8, 2.5] },
    { label: 'Polished stone post', note: 'A smooth round shaft of sandstone, a small cousin of the emperor’s great pillars. It is imagined here: no roadside post of this kind has been found in Braj.', at: [5, 2.4, 13.6] },
  ],
  influences: ['persian-stone'],
  build(b) {
    const mud = b.pick([P.gobarPlaster, tint(P.gobarPlaster, 0.03), mix(P.gobarPlaster, P.daub, 0.3)]);
    const post = P.oakSilver;
    const dark = tint(P.mud, -0.18);

    // trodden ground before the house and the path to the road
    b.box(20, 0.04, 9, mix(P.sand, P.dungFloor, 0.5), { at: [0, 0, -1.5], jitter: false });
    b.box(4, 0.04, 14, mix(P.sand, P.dungFloor, 0.5), { at: [1, 0, 10], jitter: false });

    // ---- the house: a low earth platform, thick mud walls, the roof brought forward over the veranda
    const front = HZ + HD / 2;
    b.box(HW + 1.6, FL, HD + VER + 1.4, P.mudWall, { at: [0, 0, HZ + VER / 2] });
    b.box(HW + 1.2, 0.05, HD + VER + 1.0, P.dungFloor, { at: [0, FL, HZ + VER / 2], jitter: false });
    b.box(4, FL / 2, 0.8, P.mudWall, { at: [1, 0, front + VER + 1.0] });
    b.box(HW, WT, HD, mud, { at: [0, FL, HZ] });
    b.box(HW + 0.06, 0.5, HD + 0.06, tint(P.sikriRed, 0.12), { at: [0, FL, HZ], jitter: false }); // a dado of red earth
    voids(b, dark, [-5, 0, 5].map((x) => [x, FL, 1.1, 1.95]), { at: [0, 0, front], square: true });
    voids(b, dark, [-7, -2.7, 2.7, 7].map((x) => [x * 0.95, FL + 1.35, 0.5, 0.5]), { at: [0, 0, front], square: true });
    voids(b, dark, [-5, 0, 5].map((x) => [x, FL + 1.7, 0.45, 0.4]), { at: [0, 0, HZ - HD / 2], rotY: Math.PI, square: true });
    for (const x of [-5, 0, 5]) {
      b.sym((s) => b.box(0.12, 2.0, 0.16, P.oakDark, { at: [x + s * 0.62, FL, front + 0.05] }));
      b.box(1.5, 0.14, 0.18, P.oakDark, { at: [x, FL + 2.0, front + 0.05] });
    }
    for (const x of spread(7, -HW / 2 + 0.1, HW / 2 - 0.1)) b.cyl(0.13, WT - 0.32, post, { at: [x, FL, front + VER], segs: 6 });
    b.box(HW + 0.5, 0.2, 0.22, post, { at: [0, FL + WT - 0.32, front + VER] });
    b.sym((s) => b.box(0.18, 0.2, VER, post, { at: [s * (HW / 2 - 0.1), FL + WT - 0.32, front + VER / 2] }));
    // the walls stop under the thatch: the ceiling is the thatch itself
    b.thatchRoof(HW, HD + VER, 2.9, mix(P.thatch, P.thatchOld, b.pick([0.55, 0.7, 0.85])), {
      at: [0, FL + WT - 0.1, HZ + VER / 2], overhang: 0.75, thick: 0.34, ridge: 'none', cut: 'sloped', round: 1.4,
    });
    b.log(0.24, 7.6, P.thatchOld, { at: [0, FL + WT + 2.95, HZ + VER / 2], segs: 6 }); // a roll of grass tied along the ridge
    // an earth bench along the wall, water jars, a rolled mat
    b.box(3.2, 0.42, 0.7, mud, { at: [-2.5, FL, front + 0.36] });
    b.loose(() => {
      for (const x of [3.0, 3.55, 6.6]) b.sphere(0.26, P.kiln, { at: [x * 1.0, FL + 0.24, front + 0.4], segs: 7 });
    });

    // ---- the cooking place at the side, under a scrap of thatch
    for (const x of [-12.8, -10.2]) for (const z of [-7.6, -4.6]) b.cyl(0.08, z < -5 ? 2.4 : 2.0, post, { at: [x, 0, z], segs: 5 });
    b.shed(3.6, 4.2, 0.55, P.thatchOld, { at: [-11.5, 2.0, -6.1] });
    hearth(b, [-11.6, 0, -6]);
    b.light([-11.5, 0, -5.8], 3.5, 0xffa050);
    b.loose(() => {
      b.box(1.6, 0.5, 0.7, P.wattle, { at: [-11.6, 0, -8.6] }); // firewood
    });

    // ---- the well with its paving, and the trough
    b.cyl(2.9, 0.16, P.ghatStone, { at: [9, 0, 2.5], segs: 14 });
    well(b, [9, 0.1, 2.5], 0.95, P.buffSandstone, { kerb: 0.7, frame: P.oakDark });
    b.box(0.95, 0.55, 3.2, P.buffSandstone, { at: [12.6, 0, 2.5] });
    b.box(0.6, 0.03, 2.8, P.water, { at: [12.6, 0.55, 2.5], mat: 'glass' });
    b.loose(() => b.sphere(0.24, P.kiln, { at: [7.4, 0.4, 3.6], segs: 7 }));

    // ---- the grove: one banyan already grown, the rest saplings in their rings
    banyan(b, 8, [-12, 0, 11.5], { seed: 3 });
    for (const [x, z, h, m] of [[-9.5, 4.5, 3.6, 1], [-4.5, 9.5, 3.2, 0], [-14.5, 1, 3.4, 0], [10, 10.5, 3.6, 1], [15, 8.5, 3.1, 0], [15.5, -3, 3.8, 1]] as const) guarded(b, x, z, h, m ? P.leafDark : P.leaf);

    // ---- the post by the road
    b.lasting(() => {
      b.cyl(0.55, 0.3, P.ghatStone, { at: [5, 0, 13.6], segs: 10 });
      b.cyl(0.26, 2.7, P.buffSandstone, { at: [5, 0.3, 13.6], rTop: 0.21, segs: 14, mat: 'glass', jitter: false });
    });

    // a carter who has stopped for the night
    bullockCart(b, [14, 0, -9], 2.7, { team: false, load: P.jurakuWall });
    cow(b, [14.0, 0, 2.0], -Math.PI / 2);
    cow(b, [14.4, 0, 4.2], -1.2);
    b.box(0.14, 0.16, 0.14, P.windowLit, { at: [1.6, FL + 1.5, front + 0.1] });
    b.light([0, FL, front + 1.3], 4, 0xffb060);

    b.collider(HW, HD, { at: [0, 0, HZ] });
    b.collider(2.6, 2.6, { at: [9, 0, 2.5] });
    b.deck(HW + 1.2, HD + VER + 1.0, FL + 0.05, { at: [0, 0, HZ + VER / 2] });
  },
};
