import { P, mix, neem, spread, tint, type Builder, type BuildingDef } from '@ah/kit';
import { hearth, voids, well } from './shared';

/*
 * Four ranges round a court on a brick platform. The colonnade line runs all round the court; behind it
 * the back range is one long sleeping hall, the left range the physician's room and stores, the right
 * range the kitchen, and the front range is the entrance porch.
 */
const X = 13.5, Z = 14; // outer walls
const CX = 6.6, CZF = 6.6, CZB = -5.4; // the court, inside the columns
const RX = 9.4, RZB = -8.4; // fronts of the rooms, behind the colonnade
const PL = 0.9; // platform
const H = 3.2; // columns and beam

export const pilgrimsHall: BuildingDef = {
  id: 'pilgrims-hall',
  name: 'Pilgrims’ hall by the monastery',
  style: 'Gupta',
  date: 'c. AD 400',
  summary:
    'A lodging for travelling monks and pilgrims beside a monastery: a sleeping hall, a kitchen and a room where a physician saw the sick, round a court with a colonnade of stone posts under tiled roofs. ' +
    'The Chinese monk Faxian passed through Mathura soon after 400. He says that a monk arriving at a monastery here was met, given water to wash his feet and oil to rub them, and shown to a room with bedding. ' +
    'Elsewhere in the middle country he saw roadside houses of charity with rooms, beds, food and drink for travellers of every kind, and in the cities free houses of medicine set up by merchant families. ' +
    'No building of this kind has been identified, so the plan here is a guess based on the excavated monasteries, which also set small rooms round a court.',
  materials: ['fired brick in mud mortar', 'red sandstone posts and beams', 'timber roof', 'flat clay tiles', 'lime and clay plaster'],
  lookFor: [
    { label: 'Colonnade of stone posts', note: 'Posts square below and eight-sided above, with bracket heads, carry flat stone beams. There is no arch: the builders of this country did not use them where they could be seen.', at: [-3.3, 3.1, CZB + 0.2] },
    { label: 'Sleeping platforms', note: 'Low brick benches along the wall of the open hall at the back, where guests spread their bedding side by side.', at: [2.5, 1.7, -10.6] },
    { label: 'Foot-washing tank', note: 'A shallow stone basin just inside the gate. Faxian mentions water for the feet first among the things a guest was given.', at: [0, 1.3, 3.6] },
    { label: 'Physician’s room', note: 'Jars of oils and dried herbs stand by the door. Houses that gave free food and medicine were kept up by merchants and heads of households, as a work of merit.', at: [-8.9, 1.9, 0.6] },
    { label: 'Tiled gable roofs', note: 'Overlapping flat tiles on a timber frame. Reliefs show many such pitched roofs; later the flat roof won in this dry country.', at: [0, 6.4, -9.8] },
  ],
  build(b) {
    const brick = b.pick([P.kushanBrick, tint(P.kushanBrick, 0.03), tint(P.kushanBrick, -0.02)]);
    const wall = mix(P.limewashOld, P.kushanBrick, 0.22);
    const post = P.mathuraSpotted;
    const tile = b.pick([P.khaprail, tint(P.khaprail, 0.04)]);
    const dark = tint(P.kiln, -0.16);

    // ---- the platform, stepping back in courses, open in the middle for the court
    const mz = (CZF + CZB) / 2;
    b.box(X * 2 + 1.6, 0.3, Z * 2 + 1.6, brick, {});
    b.box(X * 2 + 1.0, PL - 0.3, Z * 2 + 1.0, tint(brick, 0.03), { at: [0, 0.3, 0] });
    b.box(CX * 2 - 0.6, 0.04, CZF - CZB - 0.6, tint(brick, 0.09), { at: [0, PL, mz], jitter: false });
    b.stairs(4.2, PL, 1.8, 5, P.ghatStone, { at: [0, 0, Z + 1.4] });

    // ---- the ranges: walls
    const hw = 0.55;
    b.box(X * 2, H, hw, wall, { at: [0, PL, -Z + hw / 2] });
    b.sym((s) => {
      b.box(hw, H, Z * 2, wall, { at: [s * (X - hw / 2), PL, 0] });
      b.box(X - 2.4, H, hw, wall, { at: [s * (X + 2.4) / 2, PL, Z - hw / 2] });
      // a pier of brick each side of the porch
      b.box(0.8, H, 3, wall, { at: [s * 2.8, PL, Z - 1.5] });
    });
    // solid ranges down the sides: rooms with doors on the colonnade
    b.sym((s) => b.box(X - RX - 0.04, H, Z - RZB - 0.1, wall, { at: [s * (X + RX) / 2, PL, (Z + RZB) / 2] }));
    b.sym((s) => {
      const rot = s > 0 ? -Math.PI / 2 : Math.PI / 2;
      voids(b, dark, [-4.4, -0.6, 3.4, 8.4].map((z) => [s > 0 ? z : -z, PL, 1.1, 2.0]), { at: [s * RX, 0, 0], rotY: rot, square: true });
      voids(b, dark, [-2.6, 1.4, 6].map((z) => [s > 0 ? z : -z, PL + 1.5, 0.5, 0.6]), { at: [s * RX, 0, 0], rotY: rot, square: true });
      voids(b, dark, [-11, -7, -3, 1, 5, 9].map((z) => [s > 0 ? -z : z, PL + 1.9, 0.5, 0.55]), { at: [s * X, 0, 0], rotY: -rot, square: true });
    });
    voids(b, dark, spread(7, -11, 11).map((x) => [x, PL + 1.9, 0.5, 0.55]), { at: [0, 0, -Z], rotY: Math.PI, square: true });
    voids(b, dark, [-9.5, -6, 6, 9.5].map((x) => [x, PL + 1.8, 0.5, 0.6]), { at: [0, 0, Z], square: true });

    // ---- the colonnade round the court, and a second row inside the hall
    const colH = H - 0.34;
    const beam = tint(post, 0.05);
    b.bracketPillar(0.32, colH, post, { at: [0, PL, 0], xs: spread(5, -CX, CX), zs: [CZB, CZF], section: 'octagon', arms: 'x', low: true, reach: 0.6 });
    b.bracketPillar(0.32, colH, post, { at: [0, PL, 0], xs: [-CX, CX], zs: spread(5, CZB, CZF).slice(1, 4), section: 'octagon', arms: 'z', low: true, reach: 0.6 });
    b.bracketPillar(0.32, colH, post, { at: [0, PL, 0], xs: spread(5, -8.6, 8.6), zs: [-8.9], section: 'octagon', arms: 'x', low: true, reach: 0.6 });
    for (const z of [CZB, CZF]) b.box(CX * 2 + 0.4, 0.34, 0.34, beam, { at: [0, PL + colH, z] });
    for (const x of [-CX, CX]) b.box(0.34, 0.34, CZF - CZB, beam, { at: [x, PL + colH, mz] });
    b.box(X * 2 - 1, 0.34, 0.34, beam, { at: [0, PL + colH, -8.9] });

    // ---- roofs: one long gable at the back, two down the sides, a lower one with the porch in front
    const y = PL + H;
    b.gable(X * 2, Z + CZB + 0.2, 2.9, tile, { at: [0, y, (-Z + CZB + 0.2) / 2], overhang: 0.6, wall, thick: 0.2 });
    b.box(X * 2 + 1.2, 0.26, 0.4, tint(tile, -0.06), { at: [0, y + 3.0, (-Z + CZB + 0.2) / 2] });
    b.sym((s) => {
      const w = X - CX + 0.2;
      // (a second piece without eaves carries it on until it is buried in the back roof)
      b.gable(w - 0.1, 3.4, 2.2, tile, { at: [s * (X - w / 2), y - 0.03, CZB - 1.6], ridge: 'z', thick: 0.2 });
      b.gable(w, Z - CZB, 2.2, tile, { at: [s * (X - w / 2), y, (Z + CZB) / 2], ridge: 'z', overhang: 0.5, wall, thick: 0.2 });
      b.box(0.36, 0.24, Z - CZB + 3.6, tint(tile, -0.06), { at: [s * (X - w / 2), y + 2.32, (Z + CZB) / 2 - 1.2] });
    });
    // (run on under the side roofs until it is buried, so its front eave is a strip of its own)
    b.gable(CX * 2 + 5.4, Z - CZF + 0.1, 1.75, tile, { at: [0, y - 0.02, (Z + CZF) / 2 - 0.1], wall, thick: 0.18 });
    b.beam([0, y - 0.17, Z + 0.42], [0, y + 0.12, Z - 0.3], CX * 2 + 0.2, 0.16, tile);
    // the porch gable over the way in, with its two posts
    b.bracketPillar(0.36, colH, post, { at: [0, PL, 0], xs: [-1.9, 1.9], zs: [Z + 0.2], section: 'mixed', arms: 'x', base: 0.3 });
    b.sym((s) => b.box(0.5, PL, 0.5, P.ghatStone, { at: [s * 1.9, 0, Z + 0.2] }));
    porchGable(b, y, tile, wall, beam);

    // ---- inside: sleeping benches with bedding, jars, the kitchen fire
    b.box(X * 2 - 1.6, 0.5, 2.1, brick, { at: [0, PL, -Z + hw + 1.05] });
    b.loose(() => {
      for (const [i, x] of spread(8, -10.5, 10.5).entries()) if (i % 3 !== 1) b.box(0.8, 0.1, 1.8, [P.limewash, P.saffron, P.ochreWash][i % 3]!, { at: [x, PL + 0.5, -Z + hw + 1.05] });
      for (const [x, z, r] of [[-8.9, 0.6, 0.3], [-8.9, 1.3, 0.24], [-8.8, -1.7, 0.32], [-8.9, 0, 0.2]] as const) b.sphere(r, P.kiln, { at: [x, PL + r, z], segs: 7 });
    });
    hearth(b, [8.4, PL, 1.6]);
    hearth(b, [8.4, PL, 0.6]);
    b.box(0.8, 0.8, 0.5, tint(P.khaprail, -0.04), { at: [10, y + 1.9, 0.6] }); // smoke vent on the kitchen roof
    b.light([8, PL, 1.2], 3.2, 0xffa050);

    // ---- the court: the basin, a planted tree
    b.group({ at: [0, PL, 3.6] }, () => {
      b.box(3.6, 0.34, 1.9, P.ghatStone);
      b.box(3.0, 0.03, 1.3, P.water, { at: [0, 0.34, 0], mat: 'glass' });
      b.sym((s) => b.box(0.6, 0.16, 1.9, P.ghatStone, { at: [s * 2.2, 0, 0] }));
    });
    neem(b, 6.5, [-3.2, PL, -1.6], { seed: 5 });

    // ---- outside: the well, and a lamp in a niche by the gate
    well(b, [-10.5, 0, 17.3], 0.85, P.ghatStone, { kerb: 0.7, frame: P.oakDark });
    b.sym((s) => b.box(0.14, 0.18, 0.12, P.windowLit, { at: [s * 2.8, PL + 1.5, Z + 0.04] }));
    b.light([0, 0, Z + 2.4], 4.5, 0xffb060);
    b.box(0.14, 0.16, 0.14, P.windowLit, { at: [0, PL + 2.2, -8.8] });
    b.light([0, PL, -7.5], 4, 0xffb060);

    // ---- walking
    b.deck(X * 2 + 1, Z * 2 + 1, PL, {});
    b.collider(X * 2, 0.6, { at: [0, 0, -Z + 0.3] });
    b.sym((s) => {
      b.collider(X - RX, Z * 2 - 6, { at: [s * (X + RX) / 2, 0, 3] });
      b.collider(X - 2.4, 0.6, { at: [s * (X + 2.4) / 2, 0, Z - 0.3] });
    });
  },
};

/** The small cross gable over the entrance. */
function porchGable(b: Builder, y: number, tile: number, wall: number, beam: number): void {
  b.box(4.4, 0.34, 0.36, beam, { at: [0, y - 0.4, Z + 0.2] });
  b.gable(4.6, 4.2, 1.7, tile, { at: [0, y - 0.06, Z - 1.4], ridge: 'z', overhang: 0.45, wall: tint(wall, 0.03), thick: 0.18 });
}
