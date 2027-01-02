import { P, linspace, tint, type BuildingDef } from '@ah/kit';
import { inclinedLoom, mulberryTree, trayRack } from './shared';

/*
 * A household's silk under the Wu state of the Three Kingdoms, about 250: a farm dwelling, and
 * beside it an open-fronted thatched shed with a treadle loom and racks of silkworm trays; the
 * reeling pot on its stove in the yard; mulberry trees round about. Straight thatched roofs, earth
 * and reed walls: no tiles for a farm household yet.
 */

export const loomShed: BuildingDef = {
  id: 'loom-shed',
  name: 'Household loom shed',
  style: 'Three Kingdoms (Wu), farmstead',
  date: 'c. 250',
  summary:
    'Silk began as a household’s work: the women fed silkworms on mulberry leaves in round bamboo trays, boiled the cocoons in a pot and reeled off the thread, and wove it at home, much of it to pay tax in cloth. ' +
    'In the third century the great silk country was still the north, Shandong, Henan and Hebei, with Sichuan; Jiangnan, under the Wu state of Sun Quan, was a minor producer, and grew in importance only as northerners moved south from the fourth century. ' +
    'The shed is a frame of posts with walls of reed mats under a straight thatched roof, open along the front for light. Nothing of the kind survives: the loom is drawn from Han tomb reliefs, the buildings from excavated farm sites and pottery models.',
  materials: ['timber posts', 'reed mats', 'mud plaster', 'rice-straw thatch', 'split bamboo'],
  modelledOn:
    'Generic. The loom follows the treadle looms with a sloping warp carved on Han stone reliefs from Shandong and northern Jiangsu; the reeling pot and trays follow later pictures of the work, which changed little',
  lookFor: [
    { label: 'Treadle loom', note: 'The warp is stretched on a frame sloping up away from the weaver; two treadles lift the threads, so both hands are free to pass the shuttle.', at: [3.5, 1.4, -3.0] },
    { label: 'Silkworm trays', note: 'Round shallow trays of woven bamboo, stacked on a rack, where the worms eat chopped mulberry leaves for about a month before spinning their cocoons.', at: [6.4, 2.2, -4.6] },
    { label: 'Reeling pot', note: 'The cocoons are boiled to soften their gum, and the filaments of several are drawn off together on to a hand-turned reel.', at: [2.0, 1.4, 2.4] },
    { label: 'Mulberry trees', note: 'Kept low and pollarded so the leaves can be picked from the ground; the worms eat nothing else.', at: [-10.0, 2.6, 8.0] },
    { label: 'Thatched shed', note: 'Posts in the ground, walls of reed mats and a straight thatched roof, open along the front to light the work.', at: [5.0, 4.4, -0.2] },
  ],
  build(b) {
    const post = b.pick([P.oak, tint(P.oak, 0.05), P.tungOilWood]);
    const thatch = b.pick([P.thatch, tint(P.thatch, -0.04), P.thatchOld]);

    // ---- the yard: trodden earth, with grass beyond
    b.box(30, 0.03, 22, tint(P.earth, 0.08), { at: [0, 0, 0], jitter: false });

    // ---- the dwelling: posts and mud-plastered wattle walls, a straight thatched gable roof
    const hx = -7.5, hz = -4.2, HW = 8, HD = 5, eave = 2.4;
    b.box(HW, eave, HD, P.mudPlaster, { at: [hx, 0, hz] });
    for (const x of linspace(4, hx - HW / 2, hx + HW / 2)) {
      b.box(0.2, eave, 0.2, post, { at: [x, 0, hz + HD / 2 + 0.02] });
      b.box(0.2, eave, 0.2, post, { at: [x, 0, hz - HD / 2 - 0.02] });
    }
    b.gable(HW, HD, 2.6, thatch, { at: [hx, eave, hz], overhang: 0.6, thick: 0.4, wall: P.mudPlaster });
    b.log(0.1, HW + 1.6, post, { at: [hx, eave + 2.95, hz], segs: 6 }); // ridge pole
    b.panel(1.0, 1.9, tint(post, -0.1), { at: [hx + 1.2, 0, hz + HD / 2], facing: '+z' });
    b.panel(0.8, 0.5, P.windowDark, { at: [hx - 2.0, 1.3, hz + HD / 2], facing: '+z' });
    b.panel(0.7, 0.5, P.windowDark, { at: [hx, 1.3, hz - HD / 2], facing: '-z' });

    // ---- the loom shed: open to the south, reed-mat walls on the other three sides
    const sx = 5, sz = -3, SW = 7, SD = 5, sh = 2.6;
    b.box(SW, 0.1, SD, tint(P.earth, -0.06), { at: [sx, 0, sz], jitter: false });
    for (const x of linspace(3, sx - SW / 2, sx + SW / 2)) {
      for (const z of [sz - SD / 2, sz + SD / 2]) b.cyl(0.11, sh, post, { at: [x, 0, z], segs: 6 });
    }
    b.box(SW, sh, 0.1, P.reed, { at: [sx, 0, sz - SD / 2] });
    b.sym((s) => b.box(0.1, sh, SD, P.reed, { at: [sx + (s * SW) / 2, 0, sz] }));
    b.box(SW + 0.2, 0.18, 0.18, post, { at: [sx, sh - 0.18, sz + SD / 2] });
    b.gable(SW, SD, 2.2, thatch, { at: [sx, sh, sz], overhang: 0.7, thick: 0.4, wall: P.reed });
    b.log(0.1, SW + 1.8, post, { at: [sx, sh + 2.6, sz], segs: 6 });
    // inside: the loom, two racks of trays and a basket of leaves
    inclinedLoom(b, [3.4, 0.1, -2.5], 0, post);
    trayRack(b, [6.4, 0.1, -4.6], 0, 5);
    trayRack(b, [7.7, 0.1, -3.4], Math.PI / 2, 4);
    b.loose(() => {
      b.cyl(0.35, 0.45, P.bamboo, { at: [6.4, 0.1, -2.2], segs: 8, rTop: 0.42 });
      b.blob(0.32, P.mulberry, { at: [6.4, 0.55, -2.2], stretch: [1.1, 0.5, 1.1] });
    });

    // ---- in the yard: the reeling stove with its pot, and the hand reel beside it
    b.box(1.1, 0.75, 0.85, P.mudPlaster, { at: [2.0, 0, 1.8] });
    b.loose(() => {
      b.cyl(0.36, 0.35, tint(P.mud, -0.05), { at: [2.0, 0.75, 1.8], segs: 8, rTop: 0.42 });
      b.cyl(0.3, 0.05, P.paddyWater, { at: [2.0, 1.05, 1.8], segs: 8 });
    });
    b.box(0.25, 1.1, 0.25, tint(P.mud, -0.1), { at: [1.6, 0.75, 1.5] }); // the flue
    b.loose(() => {
      b.sym((s) => b.box(0.08, 1.35, 0.08, post, { at: [2.0 + s * 0.45, 0, 2.75] }));
      b.log(0.32, 0.8, tint(post, 0.08), { at: [2.0, 1.02, 2.75], segs: 6 });
      b.box(1.2, 0.4, 0.5, post, { at: [2.0, 0, 3.4] }); // the reeler's stool
      b.cyl(0.32, 0.3, P.bamboo, { at: [3.3, 0, 2.2], segs: 8, rTop: 0.38 }); // a basket of cocoons
      b.cyl(0.3, 0.04, P.white, { at: [3.3, 0.3, 2.2], segs: 8 });
    });

    // ---- a woodpile, a water jar, the bamboo fence along the lane with its gap for a gate
    b.loose(() => {
      b.box(2.0, 0.9, 0.8, tint(post, -0.08), { at: [-12.5, 0, -6.5] });
      b.cyl(0.35, 0.7, P.mud, { at: [-3.0, 0, -1.3], segs: 8, rTop: 0.28 });
    });
    const fz = 10.6;
    for (const [x0, x1] of [[-14.5, -1.2], [1.2, 14.5]]) {
      for (const y of [0.45, 0.95]) b.box(x1 - x0, 0.06, 0.06, P.bamboo, { at: [(x0 + x1) / 2, y, fz], jitter: false });
      for (const x of linspace(Math.round((x1 - x0) / 1.6) + 1, x0, x1)) b.cyl(0.04, 1.2, tint(P.bamboo, -0.08), { at: [x, 0, fz], segs: 4, jitter: false });
    }
    b.sym((s) => b.cyl(0.08, 1.6, post, { at: [s * 1.2, 0, fz], segs: 5 }));

    // ---- mulberry trees round the house and along the lane
    for (const [x, z] of [[-14, 6.5], [-10, 8], [-6, 6.4], [9.5, 7.5], [12.8, 4.5], [13.2, 8.8], [-13.5, 2.2], [12.5, -8]] as [number, number][]) {
      mulberryTree(b, [x, 0, z], b.range(2.4, 3.2));
    }

    b.collider(HW, HD, { at: [hx, 0, hz] });
    b.collider(SW, 0.3, { at: [sx, 0, sz - SD / 2] });
  },
};
