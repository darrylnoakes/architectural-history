import { P, bays, curvedRoofHeight, stoneLantern, tint, type BuildingDef, type CurvedRoofOpts } from '@ah/kit';

/**
 * EXEMPLAR for the Japan region. Read this file (and georgian-chapel.ts in region-england) before
 * writing a building: it shows the conventions every generator follows (front faces +Z, `at` is the
 * base centre, card text style, feature anchors) and how the Japanese primitives fit together.
 *
 * Compare jiangnan-hall.ts in region-china. Both are timber frames whose walls carry nothing. What
 * is different here, and should be in every Japanese building:
 *  - No platform. Each post stands on its own stone and the floor is a raised deck of boards; you
 *    step up, take off your shoes and sit on it. So set out the floor level first.
 *  - The posts are square, slender and unpainted, and there are no bracket sets on a house.
 *  - The front is sliding paper screens between the posts, up to a lintel at about 1.8 m; above
 *    the lintel is white plaster.
 *  - The roof is quiet: a gentle sag, a level eave, hardly any lift at the corners, and a deep
 *    overhang that puts the front in shadow. The big clean gable is the ornament.
 */
export const shoinHouse: BuildingDef = {
  id: 'shoin-house',
  name: 'Reception hall',
  style: 'Early Edo, shoin manner',
  date: 'c. 1650',
  summary:
    'The hall where an important household or a temple received its guests, in the manner called shoin after the writing alcove of its best room. ' +
    'A frame of slender square posts stands on separate stones; inside, a raised floor covered with tatami mats runs from wall to wall. ' +
    'Paper screens slide open to a veranda and a garden, so the front can almost disappear, and the deep eaves keep off sun and rain. ' +
    'Halls like this of about 1600 stand at Onjo-ji in Otsu, roofed with thin shingles; this one is given the grey tile that was spreading on larger buildings. A formal porch was a mark of rank, and commoners were generally not allowed one.',
  materials: ['cypress and cedar, unpainted', 'grey clay tiles', 'white lime plaster', 'paper screens', 'foundation stones'],
  lookFor: [
    { label: 'Hip-and-gable roof (irimoya)', note: 'Hipped slopes below and a large gable above, closed with a timber lattice; the eave runs almost level, without the swept-up corners of southern China.', at: [5.6, 5.7, 0] },
    { label: 'Sliding screens (shoji)', note: 'Light frames pasted with white paper, two to a bay, which slide past each other or lift out; the paper lets in a soft daylight.', at: [2.0, 1.6, 4.05] },
    { label: 'Veranda (engawa)', note: 'A boarded walk under the eaves, neither quite inside nor outside, which serves as the corridor of the house and a seat facing the garden.', at: [5.0, 0.75, 5.0] },
    { label: 'Rain-shutter box (tobukuro)', note: 'By day the wooden shutters that close the veranda at night are stacked in this narrow box at the end of their track.', at: [-1.0, 1.7, 5.45] },
    { label: 'Formal entrance and its curved gable (karahafu)', note: 'Guests of rank stepped straight from a palanquin on to a low board platform under this undulating gable.', at: [-3.95, 4.0, 6.6] },
  ],
  build(b) {
    // ---- dimensions (metres). The module is the ken, here 1.97 m, the length of a Kyoto mat with its post
    const ken = 1.97;
    const xs = bays([ken, ken, ken, ken, ken, ken]); // post lines across the front: -5.91 to 5.91
    const zs = bays([ken, ken, ken, ken]); // front to back: -3.94 to 3.94
    const W = 6 * ken;
    const D = 4 * ken;
    const X = W / 2;
    const Z = D / 2;
    const floor = 0.6; // the raised floor: everything indoors is measured from it
    const lintel = floor + 1.85; // the head of the screens
    const beamY = 3.55; // underside of the beam on the post tops
    const plate = beamY + 0.26; // where the roof starts
    const walk = 1.25; // depth of the veranda
    const split = xs[2]; // the entrance takes the two bays left of this line

    const timber = b.pick([P.hinokiAged, tint(P.hinokiAged, -0.05), P.sugiBoard]);
    const plaster = P.shikkui;
    const tile = P.ibushiTile;

    // ---- the frame: square posts (`segs: 4`), each on its own stone
    b.pillars(xs, zs, 0.11, beamY, timber, { only: 'perimeter', segs: 4, base: P.ishigaki, baseH: 0.12 });
    for (const z of [Z, -Z]) b.box(W + 0.3, 0.26, 0.18, timber, { at: [0, beamY, z] });
    b.sym((s) => b.box(0.18, 0.26, D + 0.3, timber, { at: [s * X, beamY, 0] }));

    // ---- the raised floor, and the veranda along the front (right of the entrance) and the right side
    b.raisedFloor(W, D, floor, timber, { stones: P.ishigaki, square: true, r: 0.08 });
    const vw = X - split; // the veranda's core is the part of the house right of the entrance
    b.veranda(vw, D, walk, timber, { at: [split + vw / 2, 0, 0], only: ['+z', '+x'], h: floor - 0.06, steps: [{ side: '+z', at: ken, w: 1.5, kind: 'stone' }] });

    // ---- the screens: two shoji to a bay, on the front and the right side
    const leaf = (ken - 0.16) / 2;
    const screens = (along: number, facing: '+z' | '+x') => {
      for (const s of [-1, 1]) {
        const p = along + (s * leaf) / 2;
        // one leaf of each pair runs in the outer groove
        const out = s > 0 ? 0.03 : -0.03;
        b.lattice(leaf, lintel - floor, timber, { at: facing === '+z' ? [p, floor, Z + out] : [X + out, floor, p], facing, preset: 'shoji', lower: 0.16 });
      }
    };
    for (let i = 2; i < 6; i++) screens((xs[i] + xs[i + 1]) / 2, '+z');
    for (let i = 1; i < 4; i++) screens((zs[i] + zs[i + 1]) / 2, '+x');

    // ---- above the lintel: a plain timber band (nageshi) and white plaster up to the beam
    const high = beamY - lintel;
    b.box(W, high, 0.08, plaster, { at: [0, lintel, Z] });
    b.box(0.08, high, D, plaster, { at: [X, lintel, 0] });
    b.box(W + 0.24, 0.14, 0.24, timber, { at: [0, lintel, Z] });
    b.box(0.24, 0.14, D + 0.24, timber, { at: [X, lintel, 0] });

    // ---- the closed sides: plaster over a boarded foot, with a few paper windows
    const board = tint(P.sugiBoard, -0.04);
    b.box(W, beamY - 0.3, 0.1, plaster, { at: [0, 0.3, -Z] });
    b.box(0.1, beamY - 0.3, D, plaster, { at: [-X, 0.3, 0] });
    b.box(0.1, lintel - 0.3, ken, plaster, { at: [X, 0.3, (zs[0] + zs[1]) / 2] });
    b.box(W - 0.1, 1.0, 0.16, board, { at: [0, 0.3, -Z] });
    b.box(0.16, 1.0, D - 0.1, board, { at: [-X, 0.3, 0] });
    for (const i of [1, 3, 4]) b.lattice(1.5, 0.95, timber, { at: [(xs[i] + xs[i + 1]) / 2, 1.45, -Z - 0.05], facing: '-z', preset: 'shoji' });
    b.lattice(1.5, 0.95, timber, { at: [-X - 0.05, 1.45, ken / 2], facing: '-x', preset: 'shoji' });

    // ---- the roof. `w` and `d` are the post lines; the eaves reach `overhang` beyond them, and `drop`
    //      lays them flatter than the slope above, as Japanese eave rafters lie. Lift: 12 cm, spread
    //      along the whole eave. The gable is large (`gableAt` low) and set in under a wide verge.
    const rise = 3.5;
    const roof: CurvedRoofOpts = { form: 'xieshan', overhang: 1.95, drop: 0.62, sag: 0.26, upturn: 0.12, sweep: 1, gableAt: 0.26, verge: 0.85 };
    b.curvedRoof(W, D, rise, tile, {
      at: [0, plate, 0],
      ...roof,
      ridgeForm: 'noshi',
      ridgeEnds: 'oni', // end tiles, not horns
      ridgeH: 0.5,
      ridgeColor: P.ibushiTileOld,
      soffit: timber, // the underside of the eaves is seen from the garden: boards and parallel rafters
      rafters: 0.6,
      barge: timber,
      gableGrid: timber,
      wall: plaster,
    });

    // ---- slim posts and a head rail at the veranda's edge, where the rain shutters run, and the box
    //      they are stacked in. `curvedRoofHeight` tells how high the eave is there.
    const edge = Z + walk - 0.1;
    const eave = plate + curvedRoofHeight(D, rise, edge, roof) - 0.36;
    const runX = X + walk - 0.1;
    for (const x of [xs[3], xs[5], runX]) b.box(0.1, eave - floor, 0.1, timber, { at: [x, floor - 0.06, edge] });
    for (const z of [-Z + 0.1, 0]) b.box(0.1, eave - floor, 0.1, timber, { at: [runX, floor - 0.06, z] });
    b.box(runX - split, 0.14, 0.12, timber, { at: [(runX + split) / 2, lintel - 0.02, edge] });
    b.box(0.12, 0.14, edge + Z, timber, { at: [runX, lintel - 0.02, (edge - Z) / 2] });
    b.box(1.0, 1.86, 0.3, board, { at: [split + 0.6, floor - 0.06, edge + 0.1] });
    b.box(1.1, 0.07, 0.4, timber, { at: [split + 0.6, floor + 1.8, edge + 0.1] });
    b.box(0.3, 1.86, 1.0, board, { at: [runX + 0.1, floor - 0.06, -Z + 0.65] });
    b.box(0.4, 0.07, 1.1, timber, { at: [runX + 0.1, floor + 1.8, -Z + 0.65] });

    // ---- the formal entrance (genkan): a porch before the two left bays, with a low board to step on
    //      (shikidai), under an undulating gable that tucks in beneath the main eave
    const gx = (xs[0] + split) / 2;
    b.box(2 * ken - 0.2, lintel - floor + 0.1, 0.06, P.black, { at: [gx, floor, Z - 0.5], jitter: false });
    b.sym((s) => b.lattice(0.95, lintel - floor, timber, { at: [gx + s * 1.36, floor, Z], facing: '+z', pattern: 'bars', backing: board, lower: 0.4 }));
    b.box(2.5, 0.3, 1.15, timber, { at: [gx, 0, Z + 0.62] });
    b.box(3.0, 0.14, 0.9, P.ishigaki, { at: [gx, 0, Z + 1.7] });
    const porchY = 2.72;
    b.karahafu(4.3, 3.0, 0.85, tile, {
      at: [gx, porchY, Z + 1.35],
      barge: timber,
      wall: plaster,
      ridge: P.ibushiTileOld,
      posts: { h: porchY, color: timber, r: 0.1 },
    });

    // ---- a lantern by the garden side: scenery is sparing
    stoneLantern(b, 'yukimi', [X + 2.6, 0, Z + 1.4], { lit: true });
  },
};
