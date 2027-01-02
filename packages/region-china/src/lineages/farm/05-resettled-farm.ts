import { P, mix, tint, type Builder, type BuildingDef } from '@ah/kit';
import { MH, MW } from './04-mulberry-farm';
import { CREEK, boat, buffalo, creek, farmer, field, jar, landing, mulberry, mulberryRow, paddies, patch, pond, reeds, thatchRoof } from './shared';

/*
 * The farm after the Taiping war. The burnt shell of the Ming house still stands where it stood; a
 * migrant family lives in a straw hut in the old yard and has reclaimed one field and part of the
 * mulberry dykes; the rest has gone to scrub. In 1895 (revision) they build a small brick house of
 * two bays inside the west end of the ruin, using its gable and back wall.
 */

const X = MH.x;
const Z = MH.z;
const D = MH.d;
const W = MW;
const FZ = Z + D / 2;
const BZ = Z - D / 2;
const T = 0.3;

const HUT_X = 1.4;
const HUT_Z = 9.4;

/**
 * A wall of the ruin along local X, `len` long and T thick, its top broken to the heights `tops`
 * (sampled evenly along it); `at` is its bottom centre, `rotY` turns it.
 */
function brokenWall(b: Builder, len: number, tops: number[], color: number, at: [number, number, number], rotY = 0): void {
  const pts: [number, number][] = [[-len / 2, 0], [len / 2, 0]];
  for (let i = tops.length - 1; i >= 0; i--) pts.push([-len / 2 + (len * i) / (tops.length - 1), tops[i]]);
  b.extrude(pts, T, color, { at, rotY });
}

/** The small brick house of 1895, built into the west end of the ruin. */
function brickHouse(b: Builder): void {
  const x0 = X - W / 2 + T / 2;
  const x1 = x0 + 6.2;
  const z0 = BZ + T / 2;
  const z1 = z0 + 4.8;
  const cx = (x0 + x1) / 2;
  const cz = (z0 + z1) / 2;
  const eave = 3.0;
  const brick = mix(P.greyBrick, P.greyBrickDark, 0.3);
  const o = { jitter: false };
  // new front and east walls of reused brick, patched in two tones
  b.box(x1 - x0, eave, 0.28, brick, { at: [cx, 0, z1], ...o });
  b.box(0.28, eave, z1 - z0, brick, { at: [x1, 0, cz], ...o });
  for (const [x, y, w, h] of [[-2.2, 0.4, 1.4, 0.7], [1.6, 1.6, 1.8, 0.6], [-0.4, 2.2, 1.2, 0.5]] as const) {
    b.panel(w, h, tint(brick, 0.1), { at: [cx + x, y, z1 + 0.14], facing: '+z', depth: 0.02, ...o });
  }
  b.panel(1.0, 2.0, P.lacquerBlack, { at: [cx - 1.0, 0, z1 + 0.14], facing: '+z', depth: 0.06, ...o });
  b.lattice(0.9, 0.8, P.lacquerBrown, { at: [cx + 1.4, 1.1, z1 + 0.14], facing: '+z', pattern: 'grid', cells: [4, 4], backing: P.paperWindow, ...o });
  b.curvedRoof(x1 - x0 + 0.1, z1 - z0, 1.6, P.greyTile, { at: [cx, eave, cz], form: 'yingshan', sag: 0.3, overhang: 0.5, ridgeEnds: 'none', ridgeColor: P.greyTileLight, wall: brick, ...o });
  b.collider(x1 - x0, z1 - z0, { at: [cx, 0, cz] });
}

export const resettledFarm: BuildingDef = {
  id: 'resettled-farm',
  name: 'Resettled farm',
  style: 'Late Qing, after the Taiping war',
  date: 'c. 1866',
  summary:
    'The Taiping war, fought here from 1860 to 1864, burnt the farmhouses round the town and killed or drove off most of the people of the countryside. After it the land was resettled by migrants from elsewhere, among them people from Henan and Hubei, from northern Jiangsu and from poorer parts of Zhejiang, who took up abandoned fields on easy terms. ' +
    'This family lives in a hut of bamboo and reed thatched to the ground, beside the burnt shell of the old house, with one field back in rice, the mulberries on the dykes cut down to stumps or growing wild, the pond silting up and the rest gone to scrub. The buffalo is borrowed from a neighbour. ' +
    'The ruin is left standing, because its walls will be useful.',
  materials: ['bamboo frame', 'reed mats', 'rice-straw thatch', 'burnt and reused brick'],
  modelledOn: 'No particular farm. The resettlement of the Lake Tai country after the Taiping war is recorded in local gazetteers and in the studies of migration that followed.',
  revisions: [
    {
      year: 1895,
      note: 'A generation on, the family builds a small brick house of two bays into the west end of the ruin, using its old gable and back wall, of bricks picked out of the rubble.',
    },
  ],
  lookFor: [
    { label: 'Burnt shell of the old house', note: 'The brick walls of the Ming house survive the fire that took its timber floors and roof; the whitewash is stained with soot.', at: [X + 2.0, 3.2, FZ + 0.2] },
    { label: 'Straw hut', note: 'A ridge of bamboo poles and a thatch of rice straw coming down to the ground: the first shelter of families who had nothing.', at: [HUT_X, 2.2, HUT_Z + 1.9] },
    { label: 'Fields gone to scrub', note: 'With most of the people gone, fields that had been worked for centuries went back to grass and bushes and had to be cleared again.', at: [-14.7, 0.7, 1.0] },
    { label: 'Mulberry stumps', note: 'Many mulberries were cut for fuel in the war years; new ones are planted between the stumps.', at: [8.0, 0.8, -9.5] },
  ],
  build(b) {
    const soot = mix(P.whitewashAged, P.greyBrickDark, 0.35);
    const sooty = mix(P.whitewashAged, P.greyBrickDark, 0.15);
    const brick = P.greyBrick;
    const xs = MH.xs;

    // ---- the ruined house: the footing, the broken walls, rubble and a fallen beam inside
    b.box(W + 0.1, 0.5, D + 0.1, brick, { at: [X, 0, Z] });
    // the west gable still stands nearly whole; the east gable is broken down to the loft floor
    b.extrude([[-D / 2, 0], [D / 2, 0], [D / 2, MH.eave], [D * 0.15, MH.eave + 1.3], [-D * 0.05, MH.eave + 0.9], [-D / 2, MH.eave]], T, sooty, { at: [X - W / 2 + T / 2, 0, Z], rotY: -Math.PI / 2 });
    brokenWall(b, D, [4.4, 3.6, 3.0, 3.4, 2.2, 1.6], soot, [X + W / 2 - T / 2, 0, Z], -Math.PI / 2);
    // the back wall: whole at the west end, falling away to the east
    brokenWall(b, W - T * 2, [3.4, 3.4, 3.4, 3.4, 3.4, 3.1, 2.4, 2.8, 1.5, 1.9, 1.1], sooty, [X, 0, BZ + T / 2]);
    // the front: brick side bays to window height and more, the timber middle bay gone
    const lw = xs[1] - xs[0] - T;
    brokenWall(b, lw, [4.8, 4.2, 3.0, 2.6, 1.4], soot, [X + (xs[0] + xs[1]) / 2 + T / 2, 0, FZ - T / 2]);
    brokenWall(b, lw, [0.9, 1.6, 2.4, 3.6, 3.2], soot, [X + (xs[2] + xs[3]) / 2 - T / 2, 0, FZ - T / 2]);
    // the empty window holes, black soot licked up the wall above them, the brick showing where the lime fell off
    const hole = 0x2b2723;
    const smoke = 0x4a4642;
    const wx = X + (xs[0] + xs[1]) / 2 + T / 2;
    b.panel(1.0, 0.9, hole, { at: [wx, 1.3, FZ], facing: '+z', depth: 0.03 });
    b.panel(1.3, 1.5, smoke, { at: [wx, 2.2, FZ], facing: '+z', depth: 0.015, shape: 'round' });
    b.panel(1.6, 0.8, tint(brick, 0.04), { at: [wx - 0.6, 0.6, FZ], facing: '+z', depth: 0.02 });
    b.panel(2.0, 2.4, smoke, { at: [X - 1.0, 1.0, BZ], facing: '-z', depth: 0.015, shape: 'round' });
    b.panel(1.4, 0.7, tint(brick, 0.04), { at: [X - 3.2, 0.7, BZ], facing: '-z', depth: 0.02 });
    b.panel(0.6, 0.6, hole, { at: [X - W / 2, MH.ground + 1.0, Z], facing: '-x', depth: 0.03 });
    b.panel(1.8, 2.6, smoke, { at: [X - W / 2, MH.ground + 0.6, Z + 0.2], facing: '-x', depth: 0.015, shape: 'round' });
    b.panel(2.2, 1.0, tint(brick, 0.04), { at: [X + W / 2, 0.6, Z - 0.8], facing: '+x', depth: 0.02 });
    // charred stumps of the posts of the middle bay, a fallen beam, heaps of broken brick and tile
    for (const x of [xs[1], xs[2]]) b.box(0.24, 0.9, 0.24, 0x2a2420, { at: [X + x, 0.5, FZ - 0.3] });
    b.beam([X + 0.8, 0.5, FZ - 0.6], [X + 2.8, 2.4, BZ + 0.6], 0.24, 0.24, 0x2a2420);
    for (const [x, z, r] of [[1.2, 0.4, 1.3], [3.4, -1.2, 1.0], [-1.6, -1.4, 0.9]] as const) {
      b.blob(r, mix(P.greyBrick, P.greyTile, 0.4), { at: [X + x, 0.45, Z + z], stretch: [1.3, 0.4, 1.1], detail: 0 });
    }
    // the kitchen beside it, down to its lowest courses
    const kx = X + W / 2 + 1.6;
    brokenWall(b, 3.2, [1.2, 0.8, 0.5, 0.9], soot, [kx, 0, Z + 1.55]);
    brokenWall(b, 4.6, [0.6, 1.0, 1.6, 2.6], soot, [kx + 1.45, 0, Z - 0.6], -Math.PI / 2);
    b.box(0.6, 2.0, 0.6, brick, { at: [kx + 0.8, 0, Z - 2.2] });
    b.collider(W + 0.4, D + 0.4, { at: [X, 0, Z] });

    // ---- the straw hut in the old yard: thatch to the ground on a ridge of bamboo, reed-mat ends
    patch(b, 11.0, 6.2, tint(P.earth, 0.04), [HUT_X - 1.2, 9.6], 0.03);
    const reed = tint(P.reed, -0.04);
    thatchRoof(b, 4.6, 3.8, 2.6, [HUT_X, 0.05, HUT_Z], { overhang: 0.25, thick: 0.3, wall: reed, color: tint(P.thatch, -0.1) });
    b.panel(0.8, 1.4, 0x231d18, { at: [HUT_X + 2.3, 0.05, HUT_Z], facing: '+x', depth: 0.03 });
    b.panel(0.9, 1.2, tint(reed, -0.1), { at: [HUT_X + 2.32, 0.25, HUT_Z + 0.05], facing: '+x', depth: 0.05 });
    b.sym((s) => b.beam([HUT_X + s * 2.4, 0, HUT_Z - 0.4], [HUT_X + s * 2.4, 3.0, HUT_Z + 0.35], 0.08, 0.08, P.bamboo));
    b.collider(4.8, 4.2, { at: [HUT_X, 0, HUT_Z] });
    // a mud stove in the open, jars, a vegetable patch
    b.box(1.0, 0.7, 0.8, tint(P.mud, 0.08), { at: [HUT_X + 3.8, 0, HUT_Z + 1.4] });
    b.loose(() => { b.cyl(0.25, 0.08, P.iron, { at: [HUT_X + 3.8, 0.7, HUT_Z + 1.4], segs: 8 }); });
    jar(b, [HUT_X + 3.6, 0, HUT_Z - 0.6], 0.3);
    field(b, HUT_X - 7.0, HUT_X - 3.4, 7.6, 11.6, 'ploughed');
    b.lasting(() => { for (let i = 0; i < 4; i++) b.blob(0.32, tint(P.leaf, 0.08), { at: [HUT_X - 6.4 + i * 0.95, 0.25, 9.6], stretch: [1, 0.6, 1], detail: 0 }); });

    // ---- the land: scrub where the mulberry plot was, one field back in rice, the silting pond
    field(b, -16.4, -11.6, -9.4, 12.2, 'weeds');
    mulberry(b, [-13.7, 0, 3.0], 0.9);
    mulberry(b, [-15.8, 0, -5.4], 0.85);
    paddies(b, [3.2, 9.8, 16.4], [2.2, 12.6], [['flooded', 'weeds']]);
    pond(b, 3.2, 14.6, -8.6, -0.4, 1.0, { fill: 0.55, color: tint(P.paddyWater, -0.04) });
    for (const [x, z] of [[4.4, -7.4], [6.4, -1.6], [13.4, -7.6], [13.8, -1.6], [9.4, -1.3]] as const) reeds(b, [x, -0.5, z], 0.7, 1.5);
    mulberryRow(b, [3.6, -9.5], [15.2, -9.5], 1.95, { s: 0.75, stumps: 0.6 });
    mulberryRow(b, [15.8, -7.6], [15.8, 0.0], 1.9, { s: 0.75, stumps: 0.6 });

    // ---- the borrowed buffalo and its owner at the reclaimed field
    buffalo(b, [6.2, 0, 13.3], Math.PI / 2 + 0.2);
    farmer(b, [4.4, 0, 13.6], 1.3, 0x4a4238);

    // ---- the creek, the old landing, a small boat
    creek(b);
    landing(b, X, CREEK.z1 + 0.1, 1.6, P.qingLimestone);
    boat(b, [X + 3.3, CREEK.water - 0.12, CREEK.z1 - 2.0], 0, 4.4, { hood: false });
    for (const x of [-15.0, -9.5, 2.0, 7.0, 14.5]) reeds(b, [x, -0.4, -10.95], 0.6, 1.5);

    // (built last: the revision alters only this, so everything above stays the same)
    if (b.since(1895)) brickHouse(b);
  },
};
