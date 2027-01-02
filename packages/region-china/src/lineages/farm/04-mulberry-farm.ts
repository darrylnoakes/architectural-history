import { P, bays, tint, type BuildingDef } from '@ah/kit';
import { CREEK, boat, creek, fowl, jar, landing, mulberryRow, paddies, patch, pond, reeds, trayRack } from './shared';

/*
 * A Ming silk-farming household. The two-storey house stands at the front of the plot facing south
 * over its drying yard, the silkworm loft upstairs; behind it the fish pond ringed by dykes planted
 * with low-cut mulberries, a mulberry plot to the west, rice to the east, and the creek with the
 * boat landing along the back.
 */

/** The house: shared with the resettled farm, which is built round its ruin. */
export const MH = {
  x: -5.2,
  z: 1.6,
  xs: bays([3.4, 4.0, 3.4]),
  d: 6.4,
  ground: 3.3, // first-floor level
  eave: 5.9,
  rise: 2.2,
};
export const MW = MH.xs[3] - MH.xs[0];

export const mulberryFarm: BuildingDef = {
  id: 'mulberry-farm',
  name: 'Silk-farming household',
  style: 'Ming, Jiangnan',
  date: 'c. 1550',
  summary:
    'By the Ming the country round Lake Tai lives by silk as much as by rice. The family keeps silkworms in the loft of a two-storey house of whitewashed brick under small grey tiles, and feeds them on the leaves of mulberries cut low every year on the banks of a fish pond. ' +
    'The pond fattens fish on the worms’ droppings, and its black mud is dug out each winter to feed the mulberries: the "mulberry dyke and fish pond" (sangji yutang) of Huzhou and the south of the lake. ' +
    'The house is three bays with plain flush gables and no ornament, as the sumptuary rules required; the round bamboo trays of the worms are scrubbed and dried in the sun in the yard, and the cocoons go by boat from the landing to the reelers and the town.',
  materials: ['brick, whitewashed', 'small grey clay tiles', 'China fir', 'paper-backed lattice', 'bamboo'],
  modelledOn:
    'No particular house. The dyke-and-pond farming follows the descriptions of Huzhou in the late Ming (the Shen family’s farming book of about 1640 is the best known); the house follows surviving Ming and Qing farmhouses of the villages round Lake Tai.',
  lookFor: [
    { label: 'Silkworm loft', note: 'The worms are reared upstairs, on bamboo trays in tiers, where it is dry and airy; the lattice windows can be opened or papered as the weather needs.', at: [MH.x - 3.6, MH.ground + 1.4, MH.z + MH.d / 2 + 0.1] },
    { label: 'Mulberries on the dykes', note: 'Cut back to a knuckled stump every year, so that the leaves grow thick and can be picked from the ground.', at: [9.6, 1.7, -9.4] },
    { label: 'Fish pond', note: 'Dug where the dykes were raised; its fish eat the worms’ droppings, and its mud goes back on the mulberries.', at: [8.9, -0.4, -4.4] },
    { label: 'Silkworm trays', note: 'Round flat trays of woven bamboo, washed and dried in the sun between the spring and summer broods.', at: [-9.4, 1.3, 9.6] },
    { label: 'Boat landing', note: 'Stone steps down to the creek, where the boat is loaded with cocoons, rice and leaves bought from neighbours.', at: [MH.x, -0.4, CREEK.z1 - 0.8] },
  ],
  build(b) {
    const { x: X, z: Z, xs, d: D, ground: G, eave: E, rise: R } = MH;
    const W = MW;
    const lime = tint(P.whitewash, b.range(-0.03, 0));
    const timber = b.pick([P.lacquerBrown, tint(P.lacquerBrown, 0.04), tint(P.tungOilWood, -0.1)]);
    const brick = P.greyBrick;
    const fz = Z + D / 2;
    const bz = Z - D / 2;

    // ---- the yard: beaten earth in front of the house, a brick-paved strip along its front
    patch(b, 16.0, 7.6, tint(P.earth, 0.06), [X, fz + 3.8], 0.035);
    patch(b, W + 1.0, 1.0, tint(P.greyBrick, 0.08), [X, fz + 0.5], 0.06);
    patch(b, 1.4, 2.2, tint(P.earth, 0.06), [X, fz + 8.7], 0.035);
    patch(b, 1.4, bz - CREEK.z1, tint(P.earth, 0.04), [X, (bz + CREEK.z1) / 2], 0.035);

    // ---- the house: brick walls, whitewashed over a grey brick footing
    b.box(W + 0.1, 0.5, D + 0.1, brick, { at: [X, 0, Z] });
    b.box(W, E - 0.5, D, lime, { at: [X, 0.5, Z] });
    b.curvedRoof(W, D, R, P.greyTile, {
      at: [X, E, Z],
      form: 'yingshan',
      overhang: 0.6,
      sag: 0.35,
      upturn: 0.18,
      ridgeEnds: 'curl',
      ridgeH: 0.32,
      ridgeColor: P.greyTileLight,
      wall: lime,
    });
    // the front of the middle bay is timber: four lattice door leaves, and a timber loft front above
    const mid = (xs[1] + xs[2]) / 2;
    const bw = xs[2] - xs[1];
    b.box(bw, E - 0.6, 0.1, timber, { at: [X + mid, 0.5, fz] });
    for (let i = 0; i < 4; i++) {
      const x = X + xs[1] + 0.1 + ((bw - 0.2) * (i + 0.5)) / 4;
      b.lattice((bw - 0.2) / 4 - 0.04, 2.5, timber, { at: [x, 0.5, fz + 0.05], facing: '+z', pattern: 'grid', lower: 0.36, cells: [3, 6], backing: P.paperWindow });
    }
    // a small pent roof over the ground floor along the front
    b.eaveSkirt(W, D, 0.75, 0.4, P.greyTile, { at: [X, G - 0.1, Z], only: ['+z'], sag: 0.3, ridgeColor: P.greyTileLight });
    // the side bays: plain walls with one small window each below; upstairs, lattice all along the loft
    b.sym((s) => {
      const cx = X + s * (xs[2] + xs[3]) / 2;
      b.lattice(1.0, 0.9, timber, { at: [cx, 1.3, fz], facing: '+z', pattern: 'grid', cells: [4, 4], backing: P.shellWindow });
    });
    for (let i = 0; i < 3; i++) {
      const cx = X + (xs[i] + xs[i + 1]) / 2;
      const ww = xs[i + 1] - xs[i] - 0.9;
      b.lattice(ww, 1.15, timber, { at: [cx, G + 0.65, fz + (i === 1 ? 0.1 : 0)], facing: '+z', pattern: i === 1 ? 'diamond' : 'grid', cells: [Math.round(ww / 0.28), 4], backing: i === 0 ? P.windowDark : P.paperWindow });
    }
    // through the open west loft window: the tiers of trays inside
    b.loose(() => { for (let k = 0; k < 3; k++) b.box(xs[1] - xs[0] - 1.2, 0.04, 0.6, tint(P.bamboo, -0.05), { at: [X + (xs[0] + xs[1]) / 2, G + 0.85 + k * 0.32, fz - 0.35], jitter: false }); });
    // the back: a plain door to the landing, small windows high up
    b.panel(1.1, 2.1, P.lacquerBlack, { at: [X + mid, 0.5, bz], facing: '-z', depth: 0.06 });
    b.sym((s) => {
      b.lattice(0.7, 0.6, timber, { at: [X + s * (xs[2] + xs[3]) / 2, 1.9, bz], facing: '-z', pattern: 'bars', backing: P.paperWindow });
      b.lattice(0.9, 0.7, timber, { at: [X + s * (xs[2] + xs[3]) / 2, G + 0.9, bz], facing: '-z', pattern: 'bars', backing: P.paperWindow });
    });
    // a small window in each gable for the loft
    b.sym((s) => b.lattice(0.6, 0.6, timber, { at: [X + s * (W / 2 + 0.18), G + 1.0, Z], facing: s > 0 ? '+x' : '-x', pattern: 'bars', backing: P.paperWindow }));
    b.collider(W + 0.4, D + 0.4, { at: [X, 0, Z] });

    // ---- the kitchen against the east gable, its stove flue in a small brick stack
    const kx = X + W / 2 + 1.6;
    b.box(3.2, 3.0, 4.6, lime, { at: [kx, 0, Z - 0.6] });
    b.box(3.25, 0.5, 4.65, brick, { at: [kx, 0, Z - 0.6] });
    b.curvedRoof(3.2, 4.6, 0.9, P.greyTile, { at: [kx, 3.0, Z - 0.6], form: 'xuanshan', ridge: 'z', sag: 0.2, overhang: 0.45, verge: 0.3, ridgeEnds: 'none', wall: lime, segs: 2 });
    b.panel(0.9, 2.0, P.lacquerBlack, { at: [kx, 0.4, Z + 1.7], facing: '+z', depth: 0.06 });
    b.box(0.6, 2.2, 0.6, brick, { at: [kx + 0.8, 3.0, Z - 2.2] });
    b.gable(0.9, 0.9, 0.3, P.greyTile, { at: [kx + 0.8, 5.2, Z - 2.2], overhang: 0.05, thick: 0.08 });
    b.collider(3.4, 4.8, { at: [kx, 0, Z - 0.6] });

    // ---- in the yard: racks of silkworm trays drying, jars, hens, a bench
    trayRack(b, [X - 4.6, 0, fz + 5.2], 0.1, 4);
    trayRack(b, [X + 2.0, 0, fz + 6.4], -0.08, 3);
    jar(b, [X - W / 2 - 0.4, 0, fz + 0.9], 0.36);
    jar(b, [X - W / 2 - 0.4, 0, fz + 1.8], 0.3, tint(P.lacquerBrown, 0.05));
    b.loose(() => { b.box(1.8, 0.45, 0.35, timber, { at: [X + 3.4, 0, fz + 1.4] }); });
    fowl(b, [X + 0.4, 0, fz + 3.2], 0.5);
    fowl(b, [X + 1.4, 0, fz + 2.6], 2.8, 0xe6e0d2);

    // ---- the fish pond behind, ringed by mulberry dykes
    pond(b, 3.2, 14.6, -8.6, -0.4, 1.6, { fill: 0.4, color: tint(P.paddyWater, -0.1) });
    mulberryRow(b, [3.6, -9.5], [15.2, -9.5], 1.95, { s: 0.9 });
    mulberryRow(b, [15.8, -7.6], [15.8, 0.0], 1.9, { s: 0.85 });
    mulberryRow(b, [2.2, -8.2], [2.2, -2.6], 1.9);
    mulberryRow(b, [4.6, 0.7], [13.6, 0.7], 2.25, { s: 0.9 });
    // the mulberry plot to the west
    for (const x of [-15.8, -13.7]) mulberryRow(b, [x, -9.2], [x, 12.0], 2.1, { s: x < -15 ? 0.85 : 0.95 });
    mulberryRow(b, [-12.0, -9.2], [-12.0, -3.0], 2.1);

    // ---- rice to the east of the yard
    paddies(b, [3.2, 9.8, 16.4], [2.2, 12.6], [['green', 'flooded']]);

    // ---- the creek, the landing behind the house, the boat
    creek(b);
    landing(b, X, CREEK.z1 + 0.1, 1.6, P.qingLimestone);
    boat(b, [X + 3.3, CREEK.water - 0.12, CREEK.z1 - 2.0], 0, 5.6, { hood: true });
    for (const x of [-15.0, 7.0, 14.5]) reeds(b, [x, -0.4, -10.95], 0.55, 1.4);
  },
};
