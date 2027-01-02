import { P, mix, tint, type Builder, type BuildingDef, type Vec3 } from '@ah/kit';
import { bank, ditch, farmer, paddy, patch, sheafRack, stooks, jar, type FieldState, type P2 } from './shared';

/*
 * A Yayoi farm. The dwelling and the store stand on the drier ground at the front; behind a boarded
 * ditch lie the paddies, tiny and out of true, following the fall of the ground.
 */

const HX = -9.4;
const HZ = 8.2;
const GX = -0.6; // the granary
const GZ = 8.4;
const GW = 4.0;
const GD = 2.8;
const GF = 2.1; // its floor
const DZ = 1.2; // the ditch

/** A spade or hoe of oak, leaning or lying; shod with iron after the fifth century. */
function spade(b: Builder, at: Vec3, rotY: number, iron: boolean): void {
  return b.loose(() => {
    b.group({ at, rotY, rot: [-0.28, 0, 0] }, () => {
      b.box(0.045, 1.0, 0.045, P.oak, { at: [0, 0.42, 0], jitter: false });
      b.box(0.2, 0.45, 0.04, P.oak, { jitter: false });
      if (iron) b.box(0.24, 0.16, 0.06, P.iron, { jitter: false });
    });
  });
}

export const paddyFarm: BuildingDef = {
  id: 'paddy-farm',
  name: 'Yayoi farm',
  style: 'Yayoi, pit house and raised granary',
  date: 'c. 200 BC',
  summary:
    'The first rice farm on this ground. The family lives in a pit house, a sunken floor under a thatched roof that comes down to the earth, and keeps its harvest in a small storehouse lifted on posts, out of reach of damp and rats. ' +
    'The wet land towards the lake is cut into paddies by low earth banks that hold a few centimetres of water. They are tiny and crooked, because each has to be level and the only tools are wooden spades and hoes. ' +
    'Nothing here is nailed, tiled or plastered: the posts are set in the ground, and the whole farm is rebuilt every generation or so.',
  materials: ['reed thatch', 'chestnut and oak posts set in the ground', 'split boards', 'earth banks', 'wooden stakes and planks'],
  modelledOn:
    'No single farm. Pit houses and stores of the type have been rebuilt at Toro, Shizuoka (about the first century AD). In Omi, ditches edged with stakes and boards, ground thought to have been paddy, and many wooden farm tools of the middle Yayoi were found at Onaka-no-konan, on the bed of a drained lagoon by Lake Biwa, in 1964.',
  influences: ['wet-rice', 'kiln-and-stove'],
  revisions: [
    {
      year: 450,
      note:
        'By about 450 a clay cooking stove, an idea from Korea, stands against the back wall of the house in place of the open hearth, its flue breaking through the foot of the thatch. Spades have an iron edge, and a second house has been built for married children.',
    },
  ],
  lookFor: [
    { label: 'Raised granary (takayuka)', note: 'The rice is stored on a board floor about two metres up. The gabled, board-walled store on posts is the ancestor of the oldest form of Shinto shrine.', at: [GX, 3.0, GZ + 1.6] },
    { label: 'Rat guards (nezumi-gaeshi)', note: 'A broad disc of board on the head of each post stops rats climbing up to the grain.', at: [GX + 1.9, 1.85, GZ + 1.6] },
    { label: 'Pit house (tateana)', note: 'The floor is sunk about half a metre and the roof stands on four posts inside; the thatch reaches the ground, and smoke leaves through the little roof at the top.', at: [HX, 3.0, HZ + 1.6] },
    { label: 'Banked paddies', note: 'Low banks of earth divide the wet ground into plots a few metres across, small enough to level by hand and flood evenly.', at: [-3.0, 0.4, -5.4] },
    { label: 'Ditch and sluice', note: 'Water is led along a ditch edged with stakes and boards, and let into the fields through a gap closed with planks.', at: [3.4, 0.8, 0.45] },
  ],
  build(b) {
    const thatch = b.pick([P.kayaThatch, tint(P.kayaThatch, -0.05), mix(P.kayaThatch, P.kayaThatchOld, 0.4)]);
    const late = b.since(450);

    // ---- the paddies: a lattice of crooked banks
    const X = [-16.3, -10.4, -4.4, 1.0, 6.4, 11.6, 16.3];
    const Z = [-15.4, -10.8, -6.0, -0.4];
    const jx = [[0, 0.5, -0.4, 0.3, -0.5, 0.4, 0], [0, -0.6, 0.6, -0.3, 0.7, -0.4, 0], [0, 0.4, -0.7, 0.6, -0.2, 0.5, 0], [0, 0.2, 0.3, -0.4, 0.3, -0.2, 0]];
    const jz = [[0, 0.2, -0.1, 0.3, 0, 0.2, 0], [0.4, -0.5, 0.5, -0.3, 0.6, -0.2, 0.3], [-0.4, 0.5, -0.3, 0.6, -0.5, 0.3, -0.4], [0, 0.1, -0.1, 0.1, 0, -0.1, 0]];
    const pt = (i: number, j: number): P2 => [X[i] + jx[j][i], Z[j] + jz[j][i]];
    for (let j = 0; j < 4; j++) bank(b, X.map((_, i) => pt(i, j)), { w: 0.7, h: 0.24 });
    for (let i = 0; i < 7; i++) bank(b, Z.map((_, j) => pt(i, j)), { w: 0.7, h: 0.24 });
    const states: FieldState[][] = [
      ['ripe', 'ripe', 'stubble', 'ripe', 'ripe', 'stubble'],
      ['ripe', 'stubble', 'ripe', 'ripe', 'bare', 'ripe'],
      ['flooded', 'ripe', 'stubble', 'ripe', 'ripe', 'ripe'],
    ];
    for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) paddy(b, [pt(i, j), pt(i + 1, j), pt(i + 1, j + 1), pt(i, j + 1)], states[j][i], { inset: 0.4, pitch: 0.55 });
    stooks(b, [[0.2, -13.4], [-1.6, -12.6], [-6.4, -8.0]]);
    // reapers cutting the ears one by one
    farmer(b, [-7.8, 0.05, -7.6], 0.8, { color: tint(P.wattle, -0.1), hat: false });
    farmer(b, [-1.2, 0.05, -3.0], 2.4, { color: tint(P.wattle, 0.02), hat: false });

    // ---- the ditch, its edges staked and boarded, and the sluices
    ditch(b, 33, 0.95, [0, DZ]);
    bank(b, [[-16.5, DZ + 0.85], [16.5, DZ + 0.85]], { w: 0.7, h: 0.3 });
    for (const s of [1, -1]) b.box(33, 0.24, 0.05, tint(P.oak, 0.04), { at: [0, 0, DZ + s * 0.5], jitter: false });
    for (const s of [1, -1]) for (let i = 0; i < 17; i++) b.box(0.08, 0.42, 0.08, tint(P.oak, -0.06), { at: [-16 + i * 2, 0, DZ + s * 0.55], jitter: false });
    for (const x of [-7.6, 3.4, 13.6]) {
      b.sym((s) => b.box(0.12, 0.85, 0.12, P.oak, { at: [x + s * 0.45, 0, 0.25], jitter: false }));
      b.box(0.8, 0.34, 0.06, P.pine, { at: [x, 0.05, 0.25], jitter: false });
      b.box(1.15, 0.08, 0.1, P.oak, { at: [x, 0.66, 0.25], jitter: false });
      b.box(0.7, 0.03, 1.1, P.water, { at: [x, 0.27, -0.45], mat: 'glass', jitter: false });
    }
    // a plank to cross by
    b.box(0.6, 0.09, 2.3, P.pine, { at: [-4.2, 0.3, DZ + 0.1] });

    // ---- the trodden yard
    b.cyl(5.4, 0.03, mix(P.earth, P.grassDry, 0.25), { at: [HX + 0.6, 0, HZ], segs: 14, jitter: false });
    b.cyl(5.0, 0.035, mix(P.earth, P.grassDry, 0.25), { at: [GX, 0, GZ + 0.2], segs: 14, jitter: false });

    // ---- the pit house
    b.thatchRoof(6.6, 5.6, 4.2, thatch, { at: [HX, 0, HZ], form: 'tent', thick: 0.35, bank: tint(P.earth, 0.02) });
    b.light([HX, 0, HZ + 3.6], 2.2, 0xff9a48);

    // ---- the granary: posts in the ground, rat guards, board walls, a steep thatched gable
    const wood = tint(P.hinokiAged, -0.03);
    b.raisedFloor(GW, GD, GF, wood, { at: [GX, 0, GZ], xs: [-1.85, 0, 1.85], zs: [-1.25, 1.25], r: 0.13, guards: tint(wood, 0.05), ladder: { side: '+z', at: 0, kind: 'ladder' } });
    b.box(GW - 0.5, 1.5, GD - 0.5, tint(P.sugiBoard, 0.05), { at: [GX, GF, GZ] });
    for (const y of [0.35, 0.7, 1.05]) b.box(GW - 0.44, 0.04, GD - 0.44, tint(P.sugiBoard, -0.08), { at: [GX, GF + y, GZ], jitter: false });
    b.panel(0.8, 1.15, tint(P.sugiBoard, -0.14), { at: [GX, GF + 0.12, GZ + GD / 2 - 0.25], facing: '+z', depth: 0.07 });
    b.sym((s) => b.box(0.16, 3.0, 0.16, wood, { at: [GX + s * (GW / 2 + 0.05), GF - 0.9, GZ], jitter: false }));
    b.thatchRoof(GW - 0.3, GD - 0.2, 1.8, thatch, { at: [GX, GF + 1.5, GZ], form: 'kirizuma', verge: 0.85, overhang: 0.6, thick: 0.36, sag: 0, ridge: 'boards', wall: tint(P.sugiBoard, 0.03) });

    // ---- the harvest drying, a pounding mortar, jars, the tools
    sheafRack(b, [4.9, 0, 11.6], -0.35, 4.4, { tiers: 2, color: mix(P.paddyStubble, P.crop, 0.5) });
    sheafRack(b, [6.6, 0, 6.4], 0.2, 4.4, { tiers: 2, color: mix(P.paddyStubble, P.crop, 0.4) });
    b.loose(() => {
      b.cyl(0.3, 0.6, P.oak, { at: [-4.6, 0, 11.4], rTop: 0.36, segs: 8 });
      b.beam([-4.6, 0.3, 11.4], [-4.3, 1.7, 11.5], 0.09, 0.09, P.pine);
    });
    farmer(b, [-3.9, 0, 11.6], -1.6, { color: tint(P.wattle, -0.04), hat: false });
    jar(b, [-6.0, 0, 5.3], 0.28, 0xb07c54);
    jar(b, [-5.4, 0, 5.6], 0.22, 0xa87450);
    for (const [x, z, h] of [[-13.6, 13.2, 6.2], [14.0, 12.8, 6.4]] as const) if (!(late && x > 12)) b.tree(h, { at: [x, 0, z], color: tint(P.leaf, -0.03) });

    // ---- the fifth century: the stove's flue, a second house, iron on the spades
    spade(b, [GX + 2.3, 0, GZ - 1.0], 0.4, late);
    spade(b, [GX + 2.6, 0, GZ - 0.6], 0.7, late);
    if (late) {
      b.group({ at: [HX + 1.1, 0, HZ - 3.1] }, () => {
        b.dome(0.62, tint(P.tsuchikabe, -0.02), { squash: 0.9, segs: 8, jitter: false });
        b.cyl(0.17, 0.75, tint(P.tsuchikabe, -0.08), { at: [0, 0.3, -0.15], rTop: 0.14, segs: 7, jitter: false });
        b.cyl(0.1, 0.02, P.black, { at: [0, 1.05, -0.15], segs: 7, jitter: false });
      });
      b.thatchRoof(5.4, 4.8, 3.7, tint(thatch, 0.03), { at: [12.0, 0, 7.6], form: 'tent', thick: 0.33, bank: tint(P.earth, 0.02), jitter: false });
      patch(b, 1.6, 2.4, mix(P.earth, P.grassDry, 0.25), [12.0, 11.6], 0.03);
      b.collider(5.2, 4.6, { at: [12.0, 0, 7.6] });
    }
    b.collider(6.4, 5.4, { at: [HX, 0, HZ] });
    b.collider(3.4, 2.2, { at: [GX, 0, GZ] });
  },
};
