import * as THREE from 'three';
import { P, pine, tint, type BuildingDef, type Builder } from '@ah/kit';
import { CLOTH, crest, lantern, nobori, sitter, stander } from './shared';

/*
 * A neighbourhood's festival float half drawn out of its store. The store is a fireproof storehouse as
 * tall as the car; beside it stands the neighbourhood's meeting house. The float is built once by `float`,
 * the lamps last, so that the revision of 1920 changes only those.
 */

const X = -5.4; // the store and float share this centre line
const W = 6.4;
const Z0 = -12.6; // back of the store
const Z1 = -3.8; // its front
const EAVE = 8.5;
const DOOR = 7.75;
const DW = 4.3;
const FZ = -2.1; // centre of the float

export const floatStore: BuildingDef = {
  id: 'float-store',
  name: 'Festival float and its store',
  style: 'Late Edo townsmen’s festival',
  date: 'c. 1770',
  summary:
    'In several castle and market towns of Omi groups of streets kept festival floats (hikiyama), and spent on them what the sumptuary laws would not let their members spend on their houses. This one, of the kind known at Nagahama, is a lacquered stage on four wheels with a small pavilion on top. Once a year it was dragged through the streets by ropes, and boys of about five to twelve played kabuki on it. ' +
    'For the rest of the year it stood in a store built only for it: a plastered, fire-resistant storehouse, narrow and very tall, with doors the height of the car. ' +
    'Unlike the Noh stage, this belongs to townspeople, who paid for it, built it and acted on it.',
  materials: ['lacquered timber with gilt metal', 'imported and Kyoto-woven hangings', 'white lime plaster on earth', 'dark wall tiles', 'grey pantiles'],
  modelledOn:
    'The floats of the Nagahama Hikiyama festival, Shiga: thirteen, twelve of them with stages, 6 to 9 m high and weighing 5 or 6 tonnes, built between the 1740s and the early nineteenth century. Tradition takes the festival back to Hashiba Hideyoshi in the 1570s; a book of play texts dated 1742 shows that kabuki was by then acted there. This float is generic, and so are the store and the meeting house.',
  revisions: [
    {
      year: 1920,
      note: 'Electric lamps are strung along the eaves of the float for the evening performances, in place of most of the candles in paper lanterns, and an electric lamp hangs over the store door. The year is typical, not a recorded one.',
    },
  ],
  lookFor: [
    { label: 'Stage on wheels', note: 'The front of the car is a railed stage under a gabled roof; behind a gilt screen is a cramped room for the musicians.', at: [X, 2.4, FZ + 2.9] },
    { label: 'Upper pavilion (tei)', note: 'A miniature building, often in two tiers, carried over the back of the stage and used by the flute and drum players on the move.', at: [X, 6.0, FZ + 0.6] },
    { label: 'Doors as tall as the car', note: 'Two leaves of plaster nearly 8 m high, thick enough to keep out a street fire once the gaps are sealed with clay.', at: [X - 3.6, 5.2, Z1 + 1.4] },
    { label: 'Fireproof store (kura)', note: 'Earth walls about 30 cm thick, plastered white, with dark tiles and raised plaster joints below where rain and carts would damage them.', at: [X + W / 2 + 0.1, 5.4, -8.0] },
    { label: 'Drag ropes', note: 'Two long ropes for the men of the streets; the wheels do not steer, so corners were taken by levering the car round.', at: [X + 0.6, 0.2, 5.6] },
  ],
  build(b) {
    const plaster = b.pick([P.shikkui, P.shikkuiAged, P.shikkui]);
    const tile = P.ibushiTile;
    const wood = P.hinokiAged;
    const zc = (Z0 + Z1) / 2;
    const D = Z1 - Z0;
    const T = 0.35;

    // ---- the store: four walls with the great opening in front, dark inside
    b.box(W + 0.5, 0.3, D + 0.4, P.ishigaki, { at: [X, 0, zc] });
    b.sym((s) => b.box(T, EAVE - 0.2, D, plaster, { at: [X + s * (W / 2 - T / 2), 0.2, zc], jitter: false }));
    b.box(W, EAVE - 0.2, T, plaster, { at: [X, 0.2, Z0 + T / 2], jitter: false });
    b.archWall(W, EAVE, T, plaster, { at: [X, 0, Z1 - T / 2], openings: 1, openW: DW, openH: DOOR, shape: 'rect', jitter: false });
    b.box(W - 0.8, EAVE - 0.6, 0.06, P.timberBlack, { at: [X, 0.3, Z0 + T + 0.1], jitter: false });
    b.sym((s) => b.box(0.06, EAVE - 0.6, D - 0.8, P.timberBlack, { at: [X + s * (W / 2 - T - 0.05), 0.3, zc], jitter: false }));
    b.box(W - 0.4, 0.1, D - 0.4, P.oakDark, { at: [X, EAVE - 0.3, zc], jitter: false });
    // the tile and plaster criss-cross round the foot
    b.sym((s) => b.namako(D, 2.0, P.namako, { at: [X + s * (W / 2), 0.3, zc], facing: s > 0 ? '+x' : '-x' }));
    b.namako(W, 2.0, P.namako, { at: [X, 0.3, Z0], facing: '-z' });
    // mouldings under the eaves, small iron-shuttered windows high up
    b.sym((s) => b.box(0.14, 0.3, D, plaster, { at: [X + s * (W / 2 + 0.07), EAVE - 0.7, zc] }));
    for (const z of [-10.2, -6.4]) {
      b.window(0.8, 0.9, { at: [X + W / 2, 6.0, z], facing: '+x', frame: plaster, border: 0.14, glass: P.black });
      b.window(0.8, 0.9, { at: [X - W / 2, 6.0, z], facing: '-x', frame: plaster, border: 0.14, glass: P.black });
    }
    b.window(0.9, 1.0, { at: [X, 6.4, Z0], facing: '-z', frame: plaster, border: 0.14, glass: P.black });
    b.curvedRoof(W, D, 2.1, tile, {
      at: [X, EAVE, zc], form: 'xuanshan', ridge: 'z', overhang: 0.75, verge: 0.7, sag: 0.05, thick: 0.15,
      ridgeEnds: 'oni', ridgeH: 0.42, ridgeW: 0.28, ridgeColor: P.ibushiTileOld, soffit: plaster, wall: plaster, barge: plaster, bargeH: 0.24, gegyo: false,
    });
    crest(b, [X, EAVE + 0.75, Z1 + 0.02], 0.42, P.kuroShikkui, plaster);
    // the plastered leaves, thrown wide open: stepped edges, black faces inside
    b.sym((s) => {
      b.group({ at: [X + s * (DW / 2 + 0.1), 0.25, Z1 + 0.05], rotY: s > 0 ? -1.12 : Math.PI + 1.12 }, () => {
        b.box(DW / 2, DOOR - 0.2, 0.26, plaster, { at: [DW / 4, 0, 0], jitter: false });
        b.box(DW / 2 - 0.3, DOOR - 0.5, 0.36, P.kuroShikkui, { at: [DW / 4, 0.15, 0], jitter: false });
        for (const y of [1.4, 3.7, 6.0]) b.box(DW / 2 + 0.02, 0.14, 0.4, P.iron, { at: [DW / 4, y, 0], jitter: false });
      });
    });
    // two planks for the wheels, stone runners across the threshold
    b.sym((s) => b.box(0.5, 0.1, 9.0, P.ishigaki, { at: [X + s * 1.2, 0.0, -0.6] }));

    // ---- the float
    float(b);

    // ---- the drag ropes laid out in front, and the levers
    b.sym((s) => {
      const y = 0.06;
      b.beam([X + s * 0.6, 0.55, FZ + 2.7], [X + s * 0.75, y, FZ + 4.2], 0.09, 0.09, P.reed);
      b.beam([X + s * 0.75, y, FZ + 4.2], [X + s * 1.2, y, 7.0], 0.09, 0.09, P.reed);
      b.beam([X + s * 1.2, y, 7.0], [X + s * 0.7, y, 13.4], 0.09, 0.09, P.reed);
    });
    b.beam([X + 2.5, 0.1, 0.6], [X + 2.9, 0.1, 3.6], 0.16, 0.14, P.keyaki);

    // ---- the neighbourhood's meeting house beside it, where the boys rehearse
    const mx = 6.0;
    b.group({ at: [mx, 0, -7.6] }, () => {
      const w = 9.0;
      const d = 7.6;
      const z = d / 2;
      b.box(w + 0.2, 0.25, d + 0.2, P.ishigaki);
      b.box(w, 3.9, d - 0.2, P.jurakuWall, { at: [0, 0.2, -0.1] });
      b.box(w - 0.1, 1.0, 0.1, P.shikkui, { at: [0, 3.0, z - 0.18] });
      b.curvedRoof(w, d, 2.0, tile, { at: [0, 4.1, 0], form: 'xuanshan', ridge: 'x', mukuri: 0.08, overhang: 0.75, verge: 0.4, thick: 0.13, ridgeEnds: 'oni', ridgeH: 0.32, ridgeW: 0.24, ridgeColor: P.ibushiTileOld, soffit: P.sugiBoard, wall: P.shikkui });
      b.eaveSkirt(w, d - 0.2, 1.1, 0.5, tile, { at: [0, 2.45, -0.1], only: ['+z'], sag: 0, thick: 0.1, soffit: P.sugiBoard });
      for (const x of [-w / 2 + 0.1, -1.7, 1.7, w / 2 - 0.1]) b.box(0.16, 2.8, 0.2, P.bengara, { at: [x, 0.2, z - 0.15] });
      b.box(w, 0.2, 0.2, P.bengara, { at: [0, 2.35, z - 0.15] });
      for (const x of [-3.1, 3.1]) {
        b.lattice(2.5, 1.65, P.bengara, { at: [x, 0.75, z - 0.18], facing: '+z', preset: 'koshi' });
        b.box(2.6, 0.5, 0.12, P.bengara, { at: [x, 0.22, z - 0.16] });
        b.lattice(1.7, 0.6, P.shikkui, { at: [x, 3.2, z - 0.13], facing: '+z', preset: 'mushiko' });
      }
      // open in the middle: a glimpse of mats and a gilt screen behind the striped festival curtain
      b.box(3.2, 2.1, 0.05, P.timberBlack, { at: [0, 0.25, z - 0.18], jitter: false });
      b.loose(() => { b.box(2.2, 1.2, 0.05, P.gold, { at: [0, 0.6, z - 0.14], jitter: false }); });
      b.loose(() => { for (let i = 0; i < 12; i++) b.box(0.75, 0.6, 0.04, i % 2 ? P.shikkui : tint(P.norenIndigo, 0.05), { at: [-4.13 + i * 0.75, 1.9, z + 0.98], jitter: false }); });
      for (const x of [-4.4, -1.6, 1.6, 4.4]) b.box(0.1, 2.5, 0.1, P.bengara, { at: [x, 0, z + 0.98] });
      b.lattice(1.8, 0.9, wood, { at: [-1.8, 1.2, -z], facing: '-z', preset: 'shoji', cells: [4, 3] });
      b.panel(0.9, 1.8, P.sugiBoard, { at: [2.2, 0.25, -z], facing: '-z' });
      b.box(w, 0.9, 0.08, P.sugiBoard, { at: [0, 0.25, -z - 0.02] });
      for (const x of [-3.6, 3.6]) lantern(b, [x, 1.65, z + 1.15], 0.2, { band: P.shuNuri, pool: x > 0 ? 3 : 0 });
    });

    // ---- the fire lookout: a ladder on a pole, with the bell
    b.group({ at: [0.2, 0, -10.6] }, () => {
      b.sym((s) => b.beam([s * 0.75, 0, 0], [s * 0.32, 9.2, 0], 0.16, 0.16, wood));
      b.beam([0, 0, -1.7], [0, 8.6, 0], 0.14, 0.14, wood);
      for (let i = 1; i < 13; i++) b.box(1.4 - i * 0.06, 0.07, 0.07, wood, { at: [0, i * 0.68, 0], jitter: false });
      b.box(1.3, 0.1, 0.9, P.sugiBoard, { at: [0, 8.9, 0] });
      b.lathe([[0.26, 0], [0.22, 0.4], [0.05, 0.52]], P.bronze, { at: [0, 8.15, 0.3], segs: 7 });
    });

    // ---- water butts for fire, a pine, the wall at the back
    b.loose(() => { for (const [x, z] of [[0.6, -3.4], [1.5, -3.4], [1.05, -4.0]]) b.cyl(0.38, 0.8, P.sugiBoard, { at: [x, 0, z], rTop: 0.44, segs: 8 }); });
    b.plasterWall(28, 1.8, { at: [0, 0, -14.2], color: P.tsuchikabe });
    pine(b, 4.4, [11.6, 0, -12.6], { seed: 6, rotY: 2.8 });

    // ---- the crowd on their mats, the men waiting at the ropes, banners at the street
    b.loose(() => { b.box(7.6, 0.03, 5.0, tint(P.reed, 0.05), { at: [1.6, 0, 3.6], jitter: false }); });
    for (let r = 0; r < 4; r++) {
      for (let i = 0; i < 6; i++) if (!b.chance(0.2)) sitter(b, [-1.4 + i * 1.2 + (r % 2) * 0.4, 0.03, 1.8 + r * 1.2], b.pick(CLOTH), b.chance(0.3) ? 0.7 : 1);
    }
    for (const [x, z] of [[X - 1.9, 6.4], [X + 1.9, 8.0], [X - 1.5, 9.6], [X + 1.4, 11.2], [X - 1.6, 12.4]]) stander(b, [x, 0, z], tint(P.norenIndigo, 0.04));
    nobori(b, [-13.2, 0, 11.8], 6.5, P.bengara);
    nobori(b, [11.8, 0, 11.8], 6.5, tint(P.norenIndigo, 0.08));

    b.collider(W, D, { at: [X, 0, zc] });
    b.collider(3.0, 5.8, { at: [X, 0, FZ] });
    b.collider(9.0, 7.6, { at: [mx, 0, -7.6] });

    // ---- the lamps (built last)
    lamps(b, b.since(1920));
  },
};

/** The float, standing on y = 0.1 with its front (the stage) at +Z. About 7.3 m high. */
function float(b: Builder): void {
  return b.loose(() => {
    const black = P.lacquerBlack;
    const red = P.lacquerRed;
    const gold = P.gold;
    b.group({ at: [X, 0.1, FZ] }, () => {
      // four solid wheels bound in iron, two axles, the undercarriage
      for (const z of [-1.7, 1.7]) {
        b.sym((s) => {
          b.cyl(0.58, 0.26, P.keyaki, { at: [s * 1.33, 0.58, z], rot: [0, 0, Math.PI / 2], segs: 14 });
          b.cyl(0.2, 0.34, P.iron, { at: [s * 1.37, 0.58, z], rot: [0, 0, Math.PI / 2], segs: 8 });
          b.add(new THREE.TorusGeometry(0.58, 0.035, 3, 14), P.iron, { at: [s * 1.2, 0.58, z], rotY: Math.PI / 2, jitter: false });
        });
        b.box(2.7, 0.2, 0.2, P.oakDark, { at: [0, 0.5, z] });
      }
      b.sym((s) => b.box(0.24, 0.3, 5.4, P.oakDark, { at: [s * 0.85, 0.72, 0] }));
      // the body: black lacquer panels, gilt edges, carving in colours
      b.box(2.5, 0.75, 4.9, black, { at: [0, 1.0, 0], jitter: false });
      for (const y of [1.0, 1.66]) b.box(2.58, 0.09, 4.98, gold, { at: [0, y, 0], jitter: false });
      b.sym((s) => {
        for (let i = 0; i < 4; i++) b.box(0.05, 0.36, 0.86, [P.glazeGreen, red, P.shinkansenBlue, red][i], { at: [s * 1.27, 1.2, -1.8 + i * 1.2], jitter: false });
      });
      for (const x of [-0.75, 0, 0.75]) b.box(0.56, 0.36, 0.05, x ? red : P.glazeGreen, { at: [x, 1.2, 2.47], jitter: false });
      // the stage floor, wider than the body, and its red rail with gilt caps
      const F = 1.78;
      b.box(3.0, 0.14, 5.3, P.hinoki, { at: [0, F - 0.02, 0], jitter: false });
      b.box(3.06, 0.08, 5.36, black, { at: [0, F - 0.05, 0], jitter: false });
      b.sym((s) => {
        b.box(0.07, 0.07, 2.6, red, { at: [s * 1.45, F + 0.42, 1.3], jitter: false });
        b.box(0.06, 0.06, 2.6, red, { at: [s * 1.45, F + 0.24, 1.3], jitter: false });
        for (const z of [0.1, 1.3, 2.55]) b.box(0.1, 0.55, 0.1, red, { at: [s * 1.45, F + 0.1, z], jitter: false });
        b.box(0.13, 0.1, 0.13, gold, { at: [s * 1.45, F + 0.63, 2.55], jitter: false });
      });
      b.box(2.9, 0.06, 0.06, red, { at: [0, F + 0.24, 2.58], jitter: false });
      // posts, the gilt screen across the middle, the musicians' room behind, hangings on its sides and back
      const R = F + 2.15; // the stage roof's eaves
      for (const z of [2.3, 0.05, -2.3]) b.sym((s) => b.box(0.13, R - F + 0.1, 0.13, black, { at: [s * 1.28, F + 0.1, z], jitter: false }));
      b.box(2.5, 1.9, 0.07, gold, { at: [0, F + 0.12, 0.05], jitter: false });
      b.box(0.6, 1.45, 0.03, red, { at: [-0.85, F + 0.12, 0.1], jitter: false }); // the curtained door the actors use
      b.box(0.9, 0.9, 0.03, P.leafDark, { at: [0.45, F + 0.5, 0.1], jitter: false });
      b.sym((s) => b.box(0.06, 1.85, 2.25, tint(P.bengara, -0.02), { at: [s * 1.27, F + 0.12, -1.12], jitter: false }));
      b.sym((s) => b.lattice(1.3, 0.7, gold, { at: [s * 1.3, F + 0.75, -1.1], facing: s > 0 ? '+x' : '-x', pattern: 'grid', cells: [5, 3], backing: P.timberBlack, border: 0.05 }));
      // the great hanging at the back
      b.box(2.7, 2.9, 0.07, P.shinkansenBlue, { at: [0, 1.0, -2.68], jitter: false });
      b.box(2.2, 2.4, 0.09, red, { at: [0, 1.25, -2.69], jitter: false });
      b.box(1.5, 1.6, 0.11, gold, { at: [0, 1.65, -2.7], jitter: false });
      b.box(0.9, 0.9, 0.13, P.glazeGreen, { at: [0, 2.0, -2.7], jitter: false });
      // eave beams with gilt ends and carving
      for (const z of [2.36, -2.36]) b.box(2.9, 0.26, 0.16, red, { at: [0, R - 0.12, z], jitter: false });
      b.sym((s) => b.box(0.16, 0.26, 4.8, red, { at: [s * 1.32, R - 0.12, 0], jitter: false }));
      b.sym((s) => b.box(0.05, 0.12, 4.9, gold, { at: [s * 1.43, R - 0.05, 0], jitter: false }));
      b.box(1.7, 0.3, 0.1, gold, { at: [0, R - 0.42, 2.36], jitter: false });
      // the stage roof: black boards, a curving gable to the front and back
      b.karahafu(3.5, 5.7, 0.75, tint(black, 0.05), { at: [0, R + 0.14, 0], thick: 0.12, barge: gold, bargeH: 0.2, wall: red, recess: 0.5, soffit: red, ridge: null, gegyo: true });
      b.panel(0.62, 0.62, gold, { at: [0, R + 0.24, 2.42], shape: 'circle', depth: 0.03 });
      // the pavilion on top: a railed floor, four posts, open sides, a pyramid roof with a gilt bird
      const U = R + 0.85;
      b.box(2.1, 0.12, 2.4, black, { at: [0, U, -0.6], jitter: false });
      b.box(2.16, 0.06, 2.46, gold, { at: [0, U + 0.1, -0.6], jitter: false });
      for (const [x, z, w, d] of [[0, 0.55, 2.0, 0.05], [0, -1.75, 2.0, 0.05], [1.0, -0.6, 0.05, 2.3], [-1.0, -0.6, 0.05, 2.3]] as const) {
        b.box(w, 0.05, d, red, { at: [x, U + 0.4, z], jitter: false });
        b.box(w, 0.05, d, red, { at: [x, U + 0.26, z], jitter: false });
      }
      for (const x of [-1.0, 1.0]) for (const z of [0.55, -1.75]) b.box(0.08, 0.42, 0.08, gold, { at: [x, U + 0.12, z], jitter: false });
      for (const x of [-0.7, 0.7]) for (const z of [0.2, -1.4]) b.box(0.1, 1.2, 0.1, red, { at: [x, U + 0.12, z], jitter: false });
      b.box(1.3, 0.95, 1.5, P.timberBlack, { at: [0, U + 0.15, -0.6], jitter: false });
      b.box(1.6, 0.14, 1.8, gold, { at: [0, U + 1.2, -0.6], jitter: false });
      b.curvedRoof(1.5, 1.7, 0.72, tint(black, 0.05), { at: [0, U + 1.34, -0.6], form: 'xieshan', ridge: 'z', overhang: 0.42, verge: 0.2, sag: 0.3, upturn: 0.1, sweep: 1, thick: 0.08, segs: 3, hips: false, ridgeH: 0.12, ridgeW: 0.12, ridgeColor: gold, ridgeEnds: 'none', wall: gold, barge: gold, bargeH: 0.1, gegyo: false });
      b.cone(0.16, 0.5, gold, { at: [0, U + 2.12, -0.6], segs: 5, jitter: false });
      b.box(0.7, 0.05, 0.2, gold, { at: [0, U + 2.35, -0.6], jitter: false });
      // two boys in the middle of a play
      for (const [x, z, c, c2] of [[-0.65, 1.5, P.shuNuri, gold], [0.55, 1.2, P.shinkansenBlue, P.white]] as const) {
        b.cone(0.38, 1.0, c, { at: [x, F + 0.12, z], segs: 5, jitter: false });
        b.box(0.9, 0.28, 0.12, c2, { at: [x, F + 0.68, z], jitter: false });
        b.blob(0.13, P.whiteRender, { at: [x, F + 1.2, z], detail: 0, jitter: false });
        b.blob(0.15, P.black, { at: [x, F + 1.29, z - 0.06], detail: 0, jitter: false });
      }
    });
  });
}

/** Candles in paper lanterns; from 1920 strings of electric lamps along the eaves, and one over the store door. */
function lamps(b: Builder, electric: boolean): void {
  const R = 1.78 + 2.15 + 0.1;
  if (!electric) {
    b.sym((s) => {
      lantern(b, [X + s * 1.62, R - 0.62, FZ + 2.55], 0.16, { band: P.shuNuri, pool: s > 0 ? 4 : 0 });
      lantern(b, [X + s * 1.72, R - 0.62, FZ + 0.6], 0.16, { band: P.shuNuri });
    });
    return;
  }
  for (let i = 0; i < 7; i++) b.sphere(0.075, P.windowLit, { at: [X - 1.5 + i * 0.5, R - 0.14, FZ + 2.95], segs: 5, jitter: false });
  b.sym((s) => {
    for (let i = 0; i < 6; i++) b.sphere(0.075, P.windowLit, { at: [X + s * 1.86, R - 0.14, FZ + 2.6 - i * 0.55], segs: 5, jitter: false });
    b.box(0.03, 0.03, 3.4, P.black, { at: [X + s * 1.86, R - 0.06, FZ + 1.2], jitter: false });
  });
  b.box(3.7, 0.03, 0.03, P.black, { at: [X, R - 0.06, FZ + 2.95], jitter: false });
  b.beam([X, 8.15, Z1], [X, 8.3, Z1 + 0.9], 0.05, 0.05, P.iron, { jitter: false });
  b.cone(0.3, 0.2, P.porcelainEnamel, { at: [X, 8.1, Z1 + 0.9], segs: 8, jitter: false });
  b.sphere(0.1, P.windowLit, { at: [X, 8.06, Z1 + 0.9], segs: 5, jitter: false });
  b.light([X, 0, FZ + 4.2], 5.5, 0xffdca6);
}
