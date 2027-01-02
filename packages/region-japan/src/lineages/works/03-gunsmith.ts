import { P, linspace, tint, type BuildingDef } from '@ah/kit';
import { EMBER, boardRoof, fence, ground, smoke, worker } from './shared';

/*
 * A matchlock maker's holding, about 1580: on the street the dwelling (right) and the lower workshop
 * (left, its roof off in the cut-away); behind, a storehouse, a powder store in an earth bank and a
 * range 30 m long across the back. Revision of 1760: tile on both roofs instead of boards and stones (and on the two stores).
 */

const FRONT = 12.2;
const SHOP = { x: -9.2, w: 9.4, d: 8.6, h: 3.0, rise: 1.7 };
const HOUSE = { x: 0.2, w: 9.4, d: 8.6, h: 3.7, rise: 1.75 };

export const gunsmith: BuildingDef = {
  id: 'gunsmith',
  name: 'Gunsmith’s house',
  style: 'Craftsman’s town house',
  date: 'c. 1580',
  summary:
    'The house and workshop of a maker of matchlock guns, on a craftsmen’s street. The gun came with Portuguese traders in 1543, and by their own chronicle the smiths of Kunitomo, near Nagahama on this lake, made their first in 1544. ' +
    'The work was divided: one man forged and welded the barrel round a rod, another made the lock, another carved the stock. ' +
    'About 1615 some seventy smiths’ houses and 500 hands were at work there, chiefly for the shogunate. In the long peace that followed orders dwindled, and gunsmiths turned to hunting guns, metalwork and fireworks; one of them, Kunitomo Ikkansai (1778 to 1840), built reflecting telescopes and drew the spots on the sun.',
  materials: ['timber posts and lattice', 'earth walls', 'split boards held down with stones', 'iron and charcoal', 'thick earth and plaster for the powder store'],
  modelledOn:
    'Generic, after Kunitomo in Nagahama, Shiga, where some later gunsmiths’ houses and a museum keep the memory. The workshop follows early modern pictures of smiths at work; the range and powder store are placed as they might have been',
  influences: ['guns-and-castles'],
  revisions: [
    { year: 1760, note: 'The boards and stones came off and grey pantiles went on. Tiles were urged on townspeople from the 1720s against fire, which a smith’s neighbours had good reason to fear.' },
  ],
  lookFor: [
    { label: 'Workshop (tsuchima)', note: 'An earth-floored room open to the street by day. Smiths worked sitting or crouching at a low hearth, with a box bellows (fuigo) beside it.', at: [-10.4, 1.2, 10.4] },
    { label: 'Barrels', note: 'A strip of iron was wrapped round a rod and welded, a second strip wound over it in a coil, and the breech closed with a screw, which was new to Japanese smiths.', at: [-8.5, 1.9, 4.4] },
    { label: 'Lattice front (koshi)', note: 'Upright bars let the family see out and keep the street from seeing in.', at: [-1.2, 1.7, 12.5] },
    { label: 'Test range', note: 'Every barrel was proved with a heavy charge before it was sold, fired into a bank of earth.', at: [-15.6, 1.6, -10.4] },
    { label: 'Powder store', note: 'Small, thick-walled, and set in a bank of earth well away from the forge.', at: [14.6, 2.0, -3.4] },
  ],
  build(b) {
    const wood = b.pick([P.sugiBoard, tint(P.sugiBoard, -0.05), P.oakDark]);
    const earth = P.tsuchikabe;
    const tiled = b.since(1760);
    ground(b, [[-19.4, 13.8], [-19.4, -13.4], [19.4, -13.4], [19.4, 13.8]], tint(P.earth, 0.04));

    // ---- the workshop: open front, earth floor, forge
    const s = SHOP;
    const back = FRONT - s.d;
    const zc = FRONT - s.d / 2;
    b.box(s.w, 0.05, s.d, tint(P.soil, 0.03), { at: [s.x, 0.03, zc] });
    b.box(s.w, s.h, 0.14, earth, { at: [s.x, 0, back + 0.07] });
    b.box(0.14, s.h, s.d, earth, { at: [s.x - s.w / 2 + 0.07, 0, zc] });
    for (const x of linspace(4, -s.w / 2 + 0.1, s.w / 2 - 0.1)) {
      b.box(0.17, s.h, 0.17, wood, { at: [s.x + x, 0, FRONT] });
      b.box(0.17, s.h, 0.2, wood, { at: [s.x + x, 0, back - 0.02] });
    }
    for (const z of linspace(4, back, FRONT)) b.box(0.2, s.h, 0.17, wood, { at: [s.x - s.w / 2, 0, z] });
    b.box(s.w, 0.2, 0.2, wood, { at: [s.x, s.h - 0.2, FRONT] });
    b.box(s.w, 0.16, 0.12, wood, { at: [s.x, 2.1, FRONT] });
    b.box(s.w - 0.1, 0.55, 0.06, earth, { at: [s.x, 2.26, FRONT] });
    // one bay closed with boards, the others with their shutters hung up under the lintel
    b.box(2.9, 1.5, 0.08, P.sugiBoard, { at: [s.x - 3.1, 0.62, FRONT] });
    b.box(2.9, 0.6, 0.12, earth, { at: [s.x - 3.1, 0, FRONT] });
    for (const x of [0, 3.05]) b.beam([s.x + x, 2.12, FRONT + 0.1], [s.x + x, 2.35, FRONT + 1.15], 2.7, 0.06, P.sugiBoard);
    b.lattice(1.6, 0.7, wood, { at: [s.x - 2, 1.5, back - 0.08], facing: '-z', pattern: 'bars', cells: [7, 1], backing: P.windowDark });
    b.panel(1.2, 1.9, P.oakDark, { at: [s.x + 2.6, 0.05, back], facing: '-z' });
    // the hearth, the box bellows and the anvil
    const fx = s.x - 1.2;
    const fz = FRONT - 3.2;
    b.box(1.7, 0.4, 1.1, P.daub, { at: [fx, 0.05, fz] });
    b.box(0.75, 0.08, 0.6, EMBER, { at: [fx + 0.25, 0.44, fz], glow: true, jitter: false });
    b.box(0.35, 0.75, 1.0, tint(P.daub, -0.08), { at: [fx - 0.7, 0.4, fz] });
    b.light([fx, 0, fz + 0.6], 3, 0xff9a4a);
    b.box(1.5, 0.62, 0.45, P.hinoki, { at: [fx - 1.9, 0.05, fz] });
    b.beam([fx - 3.1, 0.4, fz], [fx - 2.6, 0.4, fz], 0.06, 0.06, wood);
    b.box(0.3, 0.42, 0.42, P.oakDark, { at: [fx + 1.7, 0.05, fz + 0.5] });
    b.box(0.26, 0.2, 0.3, P.iron, { at: [fx + 1.7, 0.47, fz + 0.5] });
    b.beam([fx + 0.4, 0.55, fz], [fx + 1.75, 0.7, fz + 0.5], 0.06, 0.06, EMBER, { jitter: false });
    worker(b, [fx - 3.3, 0.05, fz], Math.PI / 2, P.norenBrown, { seated: true, bow: 0.15 });
    worker(b, [fx + 1.2, 0.05, fz - 0.5], 0.6, P.norenIndigo, { seated: true, bow: 0.2 });
    worker(b, [fx + 2.6, 0.05, fz + 0.7], -Math.PI / 2, P.norenIndigo, { bow: 0.25 });
    worker(b, [fx + 1.8, 0.05, fz + 1.7], Math.PI, P.norenBrown, { bow: 0.25 });
    // the stock-carver's bench, and barrels racked along the back wall
    b.loose(() => {
      b.box(2.6, 0.45, 0.7, P.hinokiAged, { at: [s.x + 2.6, 0.05, back + 2.2] });
      for (const z of [-0.15, 0.15]) b.box(1.25, 0.12, 0.09, P.keyaki, { at: [s.x + 2.6, 0.5, back + 2.2 + z] });
    });
    worker(b, [s.x + 2.6, 0.05, back + 3.0], Math.PI, P.wattle, { seated: true, bow: 0.25 });
    for (const y of [0.9, 1.9]) b.box(5.2, 0.08, 0.16, wood, { at: [s.x + 0.4, y, back + 0.3] });
    b.loose(() => { for (const x of linspace(13, -2, 2.8)) b.beam([s.x + x, 0.75, back + 0.5], [s.x + x, 2.15, back + 0.33], 0.055, 0.055, P.iron, { jitter: false }); });

    // ---- the dwelling, a little taller, with its lattice and a lifted door curtain
    const h = HOUSE;
    b.box(h.w, h.h, h.d, earth, { at: [h.x, 0, zc] });
    for (const x of linspace(5, -h.w / 2 + 0.08, h.w / 2 - 0.08)) {
      b.box(0.17, h.h, 0.12, wood, { at: [h.x + x, 0, FRONT] });
      b.box(0.17, h.h, 0.12, wood, { at: [h.x + x, 0, back] });
    }
    for (const z of linspace(4, back + 0.1, FRONT - 0.1)) b.box(0.12, h.h, 0.17, wood, { at: [h.x + h.w / 2, 0, z] });
    for (const y of [0, 2.45, h.h - 0.2]) for (const z of [FRONT, back]) b.box(h.w, 0.17, 0.14, wood, { at: [h.x, y, z] });
    b.box(1.75, 2.05, 0.05, P.black, { at: [h.x + 3.45, 0.15, FRONT + 0.02], jitter: false });
    b.loose(() => b.noren(1.7, 0.7, P.norenIndigo, { at: [h.x + 3.45, 1.7, FRONT + 0.12], facing: '+z', crest: 'diamond' }));
    for (const x of [-3.5, -1.2]) {
      b.lattice(2.1, 1.65, wood, { at: [h.x + x, 0.72, FRONT + 0.06], facing: '+z', preset: 'koshi' });
      b.box(2.1, 0.55, 0.08, P.sugiBoard, { at: [h.x + x, 0.17, FRONT + 0.05] });
    }
    b.lattice(2.0, 0.55, wood, { at: [h.x - 1.2, 2.8, FRONT + 0.04], facing: '+z', pattern: 'bars', cells: [10, 1], backing: P.windowDark });
    // the back: screens on to a narrow veranda
    b.veranda(5, 0.2, 1.0, P.hinokiAged, { at: [h.x + 1.5, 0, back + 0.1], only: ['-z'], h: 0.5 });
    for (const x of [-0.95, 0.95, 2.85]) b.lattice(1.75, 1.75, wood, { at: [h.x + x, 0.55, back - 0.07], facing: '-z', preset: 'shoji', cells: [3, 4] });
    // a board pent roof over the front
    b.beam([h.x, 2.52, FRONT + 1.15], [h.x, 2.82, FRONT], h.w, 0.08, tiled ? P.ibushiTileOld : P.kokera);

    // ---- roofs: boards and stones, or tile after 1760. The workshop's is off in the cut-away
    const roof = (r: typeof SHOP): void => {
      if (tiled) {
        b.curvedRoof(r.w, r.d, r.rise + 0.45, P.ibushiTile, { at: [r.x, r.h, zc], form: 'xuanshan', ridge: 'x', mukuri: 0.06, overhang: 0.75, verge: 0.3, thick: 0.13, ridgeEnds: 'oni', ridgeH: 0.3, ridgeW: 0.24, ridgeColor: P.ibushiTileOld, wall: earth, segs: 3 });
      } else boardRoof(b, r.w, r.d, r.rise, earth, [r.x, r.h, zc], { ov: r === HOUSE ? 0.6 : 0.55, rows: 4 });
    };
    if (!b.cutaway) {
      roof(SHOP);
      // the smoke louver over the forge
      b.box(1.5, 0.55, 1.1, wood, { at: [fx, s.h + s.rise + 0.05, zc] });
      b.gable(1.9, 1.5, 0.4, P.sugiBoard, { at: [fx, s.h + s.rise + 0.6, zc], thick: 0.07 });
      smoke(b, [fx, s.h + s.rise + 1.0, zc], 0.4, 0xc4c1ba, 4);
    }
    roof(HOUSE);

    // ---- the street wall and gate to the yard
    b.plasterWall(12.6, 1.9, { at: [11.6, 0, FRONT + 0.1], color: earth, cap: 'board', capColor: P.kokera, t: 0.3, gate: { w: 2.0, at: -1.5, h: 2.1, leaves: true, color: wood } });
    fence(b, -19.2, -13.2, -19.2, FRONT, 1.7, P.sugiBoard, { step: 3 });
    fence(b, 19.2, -13.2, 19.2, FRONT, 1.7, P.sugiBoard, { step: 3 });
    fence(b, -19.2, -13.2, 19.2, -13.2, 1.7, P.sugiBoard, { step: 3 });
    fence(b, -19.2, FRONT, -14, FRONT, 1.7, P.sugiBoard, {});

    // ---- the storehouse: earth walls, boards to half height
    const k = { x: 14.6, z: 4.2, w: 4.6, d: 6, h: 3.6 };
    b.box(k.w, k.h, k.d, earth, { at: [k.x, 0, k.z] });
    b.box(k.w + 0.12, 1.7, k.d + 0.12, P.sugiBoard, { at: [k.x, 0, k.z] });
    b.panel(1.3, 2.0, P.oakDark, { at: [k.x - k.w / 2 - 0.06, 0.1, k.z], facing: '-x', depth: 0.12 });
    b.panel(0.6, 0.6, P.windowDark, { at: [k.x, 2.5, k.z - k.d / 2], facing: '-z' });
    b.gable(k.w, k.d, 1.5, tiled ? P.ibushiTileOld : P.kokera, { at: [k.x, k.h, k.z], ridge: 'z', overhang: 0.45, wall: earth });

    // ---- the powder store in its bank of earth, open on the yard side
    const w = { x: 14.6, z: -5 };
    b.solid(() => {
      b.sym((q) => b.extrude([[-1.4, 0], [1.4, 0], [0.4, 1.7], [-0.4, 1.7]], 4.6, P.grass, { at: [w.x + q * 2.5, 0, w.z] }));
      b.extrude([[-1.4, 0], [1.4, 0], [0.4, 1.7], [-0.4, 1.7]], 6, P.grass, { at: [w.x, 0, w.z - 2.2], rotY: Math.PI / 2 });
    });
    b.box(2.2, 2.0, 2.2, P.shikkui, { at: [w.x, 0, w.z] });
    b.panel(0.8, 1.4, P.oakDark, { at: [w.x, 0.15, w.z + 1.1], facing: '+z', depth: 0.1 });
    b.gable(2.2, 2.2, 0.8, tiled ? P.ibushiTileOld : P.kokera, { at: [w.x, 2.0, w.z], overhang: 0.4, wall: P.shikkui });

    // ---- the range along the back: a rest under a small roof, targets before a bank of earth
    const rz = -10.8;
    b.solid(() => { b.extrude([[-1.9, 0], [1.3, 0], [0.5, 2.3], [-0.6, 2.3]], 4.2, P.earth, { at: [-16.6, 0, rz] }); });
    for (const z of [-1.1, 0, 1.1]) {
      b.box(0.08, 0.75, 0.75, P.hinoki, { at: [-15.0, 0.75, rz + z] });
      b.log(0.2, 0.1, P.black, { at: [-14.96, 0.92, rz + z], segs: 8 });
      b.box(0.08, 0.8, 0.08, wood, { at: [-15.02, 0, rz + z] });
    }
    for (const x of [9.2, 11.8]) for (const z of [-1.4, 1.4]) b.box(0.12, z > 0 ? 2.1 : 2.4, 0.12, wood, { at: [x, 0, rz + z] });
    b.beam([10.5, 2.5, rz - 1.9], [10.5, 2.1, rz + 1.9], 3.4, 0.09, P.kokera);
    b.box(0.6, 0.75, 1.8, P.hinokiAged, { at: [9.4, 0, rz] });
    b.beam([8.6, 1.28, rz], [10.1, 1.22, rz], 0.07, 0.08, P.iron);
    b.beam([9.6, 1.18, rz], [10.6, 1.12, rz], 0.09, 0.12, P.keyaki);
    worker(b, [10.7, 0, rz], -Math.PI / 2, P.norenIndigo);
    worker(b, [11.3, 0, rz + 0.9], -Math.PI / 2, P.norenBrown);

    // ---- the yard: a well, charcoal, barrels airing, a persimmon tree
    b.box(1.2, 0.7, 1.2, P.hinokiAged, { at: [5.6, 0, -1.6] });
    b.box(0.95, 0.03, 0.95, P.black, { at: [5.6, 0.7, -1.6], jitter: false });
    b.sym((q) => b.box(0.1, 2.1, 0.1, wood, { at: [5.6 + q * 0.65, 0, -1.6] }));
    b.gable(1.7, 1.5, 0.4, P.kokera, { at: [5.6, 2.1, -1.6], thick: 0.07 });
    b.box(3.6, 1.9, 2.6, P.sugiBoard, { at: [-12.6, 0, -2.4] }); // the charcoal shed
    b.beam([-12.6, 2.2, -4.0], [-12.6, 1.8, -0.7], 4.2, 0.08, P.kokera);
    b.panel(1.4, 1.5, P.black, { at: [-12.6, 0, -1.1], facing: '+z' });
    b.loose(() => { b.cone(0.9, 0.55, 0x2b2928, { at: [-10, 0, -0.6], segs: 7 }); });
    b.sym((q) => b.beam([-4.5 + q * 1.1, 0, -3], [-4.5 + q * 1.1, 1.1, -3], 0.1, 0.1, wood));
    b.box(2.4, 0.08, 0.1, wood, { at: [-4.5, 1.05, -3] });
    b.loose(() => { for (const x of linspace(7, -0.95, 0.95)) b.beam([-4.5 + x, 0, -2.55], [-4.5 + x, 1.35, -3.05], 0.055, 0.055, P.iron, { jitter: false }); });
    b.tree(5.5, { at: [0.6, 0, -5.6] });
    b.tree(1.2, { at: [8.4, 0, 1.8], kind: 'bush' });

    b.collider(18.8, s.d, { at: [-4.5, 0, zc] });
    b.collider(k.w, k.d, { at: [k.x, 0, k.z] });
    b.collider(6, 5, { at: [w.x, 0, w.z] });
    b.collider(3.6, 2.6, { at: [-12.6, 0, -2.4] });
  },
};
