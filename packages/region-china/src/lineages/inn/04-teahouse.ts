import { P, bays, spread, tint, type Builder, type BuildingDef } from '@ah/kit';
import { CANAL, banner, boat, canalStrip, jar, lantern, plaque, strips } from './shared';

/*
 * A Qing teahouse on the canal: a two-storey hall of five bays, its street front (+Z) of lattice
 * leaves that lift out, a pent eave between the floors, flush gables behind stepped fire walls; at
 * the back a veranda on posts along the bank, with tables over the water and boats tied at the steps.
 * Square tables and benches on both floors; upstairs at the east end the raised platform where a
 * storyteller and a musician perform. The cut-away lifts the roof off to show the upper room.
 */

const ZF = 7.4; // street front
const ZB = -4.0; // back wall, on the waterside veranda
const BASE = 0.35;
const G1 = 3.6;
const Y1 = BASE + G1; // the upper floor
const EAVE = 7.1;
const VZ = -8.05; // the veranda's outer posts, on the bank
const QING = { sag: 0.38, upturn: 0.25, sweep: 0.5, ridgeColor: P.greyTileLight };

/** A square table with a bench on two sides, cheaply: a top, a pedestal and two plank benches. */
function teaTable(b: Builder, x: number, y: number, z: number, wood: number, rot = 0): void {
  return b.loose(() => {
    b.group({ at: [x, y, z], rotY: rot }, () => {
      b.box(0.92, 0.07, 0.92, wood, { at: [0, 0.75, 0] });
      b.box(0.7, 0.75, 0.7, tint(wood, -0.12), { at: [0, 0, 0] });
      for (const s of [-1, 1]) {
        b.box(1.0, 0.06, 0.24, tint(wood, 0.05), { at: [0, 0.42, s * 0.72] });
        b.box(0.9, 0.42, 0.12, tint(wood, -0.15), { at: [0, 0, s * 0.72] });
      }
      b.cyl(0.07, 0.12, P.whitewash, { at: [0.15, 0.82, 0.1], segs: 5 }); // a teapot and a cup
      b.cyl(0.04, 0.06, P.whitewash, { at: [-0.2, 0.82, -0.15], segs: 4 });
    });
  });
}

export const teahouse: BuildingDef = {
  id: 'teahouse',
  name: 'Qing teahouse',
  style: 'Qing, Jiangnan',
  date: 'c. 1700',
  summary:
    'By the Qing every Jiangnan town and water town had its teahouses (chaguan) by the bridges and canals, where men met from early morning to drink tea, trade, hear the news and settle quarrels. Many were also halls for storytelling: Suzhou pingtan, spoken tales (pinghua) and tales sung to the three-stringed sanxian and the pipa (tanci), grew up in rooms like this, and by tradition the storyteller Wang Zhoushi sang for the Qianlong emperor on one of his southern tours. ' +
    'The building is an ordinary two-storey hall of five bays with no bracket sets or paint: flush gables behind stepped fire walls, a pent eave between the floors, and fronts of lattice leaves that lift out so the room opens to the street and, behind, to the water. ' +
    'Water is boiled on a brick stove by the door; customers come by boat to the steps at the back. Generic: teahouses of this kind still stand in the water towns, nearly all rebuilt in the nineteenth or twentieth century.',
  materials: ['China fir, oiled and lacquered', 'whitewashed brick', 'grey clay tiles', 'granite', 'paper and oyster-shell panes'],
  lookFor: [
    { label: 'Storyteller’s platform (shutai)', note: 'A low dais at one end of the upper room with a table and two chairs, for the storyteller and the musician who accompanies the sung parts on a sanxian or pipa.', at: [7.2, Y1 + 1.4, 1.7] },
    { label: 'Lattice fronts', note: 'Leaves of lattice backed with paper or oyster shell, lifted out in fine weather to open the whole room to the street.', at: [-3.8, 2.2, ZF + 0.1] },
    { label: 'Stepped fire gables', note: 'The end walls of brick rise in steps above the roof, with tiled copings, to stop a fire spreading along the street.', at: [9.0, 9.0, ZF - 1.0] },
    { label: 'Stove and kettles', note: 'Water was boiled by the door on a brick stove with a row of kettles; poorer households bought hot water here too.', at: [-3.0, 1.3, ZF + 0.8] },
    { label: 'Waterside veranda', note: 'A covered walk on posts along the canal bank, with tables over the water and steps down to the boats.', at: [-3.0, 2.6, VZ + 0.2] },
  ],
  modelledOn: 'Generic: the canal-side teahouses of the Jiangnan water towns (Tongli, Zhouzhuang, Wuzhen, Nanxun) and of Suzhou, as they stand after nineteenth- and twentieth-century rebuilding',
  build(b) {
    canalStrip(b, P.jinshanGranite);

    const wood = b.pick([P.lacquerBrown, tint(P.lacquerBrown, 0.04), tint(P.tungOilWood, -0.08)]);
    const plaster = b.pick([P.whitewash, P.whitewashAged]);
    const tile = P.greyTile;
    const xs = bays([3.4, 3.6, 4.2, 3.6, 3.4]);
    const W = xs[5] - xs[0];
    const D = ZF - ZB;
    const zc = (ZF + ZB) / 2;
    const leaf = (x: number, y: number, z: number, w: number, h: number, facing: '+z' | '-z', lower = 0.34) =>
      b.lattice(w, h, wood, { at: [x, y, z], facing, pattern: 'grid', cells: [2, 5], lower, backing: P.paperWindow });

    // ---- platform and floor
    b.terrace(W, D, BASE, P.jinshanGranite, { at: [0, 0, zc], top: tint(P.qingLimestone, 0.12) });
    b.box(W, 0.12, ZB - CANAL.edge + 0.2, tint(P.jinshanGranite, 0.04), { at: [0, 0, (ZB + CANAL.edge) / 2 - 0.1], jitter: false });

    // ---- the end walls (blank to the neighbours) and the stepped fire gables above the roof
    b.sym((s) => b.box(0.3, EAVE - BASE, D, plaster, { at: [s * (W / 2 - 0.15), BASE, zc] }));
    // ---- the frame: columns front and back on both storeys, beams, the upper floor
    for (const x of xs.slice(1, -1)) {
      b.cyl(0.15, EAVE - BASE, wood, { at: [x, BASE, ZF], segs: 6 });
      b.cyl(0.15, EAVE - BASE, wood, { at: [x, BASE, ZB], segs: 6 });
    }
    for (const z of [ZF, ZB]) {
      b.box(W, 0.3, 0.26, wood, { at: [0, Y1 - 0.3, z] });
      b.box(W, 0.26, 0.26, wood, { at: [0, EAVE - 0.26, z] });
    }
    b.box(W - 0.6, 0.18, D - 0.3, tint(P.tungOilWood, 0.08), { at: [0, Y1 - 0.18, zc] });

    // ---- ground floor, street front: the middle bay open, lattice doors either side, windows at the ends
    for (const k of [1, 3]) {
      const x0 = xs[k] + 0.16;
      const x1 = xs[k + 1] - 0.16;
      for (const x of spread(4, x0, x1)) leaf(x, BASE, ZF, (x1 - x0) / 4 - 0.02, 2.9, '+z');
      b.box(x1 - x0, Y1 - 0.3 - BASE - 2.9, 0.12, tint(wood, 0.04), { at: [(x0 + x1) / 2, BASE + 2.9, ZF] });
    }
    for (const k of [0, 4]) {
      const x0 = xs[k] + (k === 0 ? 0.3 : 0.16);
      const x1 = xs[k + 1] - (k === 4 ? 0.3 : 0.16);
      const xm = (x0 + x1) / 2;
      b.box(x1 - x0, 1.0, 0.24, P.greyBrick, { at: [xm, BASE, ZF] });
      b.lattice(x1 - x0, 1.9, wood, { at: [xm, BASE + 1.0, ZF], facing: '+z', pattern: 'grid', cells: [6, 4], backing: P.shellWindow });
      b.box(x1 - x0, Y1 - 0.3 - BASE - 2.9, 0.12, tint(wood, 0.04), { at: [xm, BASE + 2.9, ZF] });
    }
    // the leaves taken out of the middle bay, stacked against a column
    b.box(0.9, 2.7, 0.3, tint(wood, 0.06), { at: [xs[2] + 0.55, BASE, ZF - 0.45] });
    // a board with the teahouse's name over the open bay, a tea banner, lanterns by the door
    plaque(b, 2.6, 0.7, P.lacquerBlack, P.gold, { at: [0, Y1 + 0.15, ZF + 0.14], facing: '+z', n: 3 });
    banner(b, P.cream, P.doorBlue, [xs[4], Y1 - 0.95, ZF + 0.15], 1.8, 0);
    for (const x of [xs[2] + 0.4, xs[3] - 0.4]) lantern(b, [x, Y1 - 0.35, ZF + 0.45], P.paperWindow, { r: 0.17 });

    // ---- the pent eave between the floors, on the street
    b.eaveSkirt(W, D, 1.1, 0.6, tile, { at: [0, Y1 - 0.45, zc], only: ['+z'], ...QING, upturn: 0.15, segs: 2 });

    // ---- upper storey, street front: a boarded waist and a row of lattice windows
    for (let k = 0; k < 5; k++) {
      const x0 = xs[k] + (k === 0 ? 0.3 : 0.16);
      const x1 = xs[k + 1] - (k === 4 ? 0.3 : 0.16);
      const xm = (x0 + x1) / 2;
      b.box(x1 - x0, 0.85, 0.14, tint(wood, 0.05), { at: [xm, Y1, ZF] });
      b.lattice(x1 - x0, EAVE - 0.26 - Y1 - 0.85, wood, { at: [xm, Y1 + 0.85, ZF], facing: '+z', pattern: 'grid', cells: [Math.round((x1 - x0) / 0.5), 3], backing: P.paperWindow });
    }

    // ---- the back: lattice doors to the veranda below, a full row of windows over the water above
    for (let k = 0; k < 5; k++) {
      const x0 = xs[k] + (k === 0 ? 0.3 : 0.16);
      const x1 = xs[k + 1] - (k === 4 ? 0.3 : 0.16);
      const xm = (x0 + x1) / 2;
      if (k === 0 || k === 4) {
        b.box(x1 - x0, Y1 - 0.3 - BASE, 0.2, plaster, { at: [xm, BASE, ZB] });
        b.lattice(1.6, 1.1, wood, { at: [xm, BASE + 1.2, ZB - 0.1], facing: '-z', pattern: 'bars', cells: [6, 1], backing: P.paperWindow });
      } else {
        for (const x of spread(2, x0, x1)) leaf(x, BASE, ZB, (x1 - x0) / 2 - 0.02, 2.9, '-z');
        b.box(x1 - x0, Y1 - 0.3 - BASE - 2.9, 0.12, tint(wood, 0.04), { at: [xm, BASE + 2.9, ZB] });
      }
      b.box(x1 - x0, 0.75, 0.14, tint(wood, 0.05), { at: [xm, Y1, ZB] });
      b.lattice(x1 - x0, EAVE - 0.26 - Y1 - 0.75, wood, { at: [xm, Y1 + 0.75, ZB], facing: '-z', pattern: 'grid', cells: [Math.round((x1 - x0) / 0.6), 3], backing: P.shellWindow });
    }

    // ---- the veranda on the bank: posts, a lean-to roof from the back wall, a bench rail over the water
    for (const x of xs) b.box(0.18, 2.65, 0.18, wood, { at: [Math.max(-W / 2 + 0.3, Math.min(W / 2 - 0.3, x)), 0.12, VZ] });
    b.box(W, 0.22, 0.2, wood, { at: [0, 2.6, VZ] });
    b.eaveSkirt(W, D, ZB - VZ + 0.4, 1.15, tile, { at: [0, 2.75, zc], only: ['-z'], ...QING, upturn: 0.1, segs: 2 });
    // the goose-neck bench along the edge: a plank seat and a curved back rail leaning out over the water
    b.box(W - 0.6, 0.07, 0.36, tint(wood, 0.06), { at: [0, 0.5, VZ + 0.1] });
    b.box(W - 0.6, 0.38, 0.06, tint(wood, -0.1), { at: [0, 0.12, VZ + 0.24] });
    b.group({ at: [0, 0.55, VZ - 0.02] }, () => {
      b.box(W - 0.6, 0.06, 0.06, wood, { at: [0, 0.55, -0.22] });
      strips(b, -W / 2 + 0.3, W / 2 - 0.3, 0, 0.55, -0.12, Math.round((W - 0.6) / 0.25), 0.04, tint(wood, 0.04));
    });
    for (const x of [-6.0, -2.4, 2.4]) teaTable(b, x, 0.12, VZ + 1.3, wood, Math.PI / 2);
    for (const x of [xs[1] - 0.3, xs[4] + 0.3]) lantern(b, [x, 2.55, VZ + 0.25], P.paperWindow, { r: 0.15 });

    // ---- inside, ground floor: tables, the stove and kettles by the door
    for (const x of [-4.0, 0.4, 4.4]) for (const z of [zc + 2.0, zc - 1.6]) teaTable(b, x, BASE, z, tint(wood, 0.1));
    // the stove out under the pent eave by the open door: brick, three kettles, a short flue
    const sx = (xs[1] + xs[2]) / 2 - 0.2;
    const sz = ZF + 0.75;
    b.box(2.4, 0.85, 0.8, P.greyBrick, { at: [sx, 0, sz] });
    b.box(2.5, 0.08, 0.9, P.greyBrickDark, { at: [sx, 0.85, sz] });
    b.panel(0.4, 0.3, P.windowLit, { at: [sx - 0.6, 0.2, sz + 0.4], facing: '+z' }); // the fire door, glowing
    b.loose(() => {
      for (const x of spread(3, sx - 1.2, sx + 0.6)) {
        b.cyl(0.22, 0.32, P.bronze, { at: [x, 0.93, sz], rTop: 0.14, segs: 7 });
        b.beam([x + 0.16, 1.1, sz], [x + 0.34, 1.25, sz], 0.04, 0.04, P.bronze);
      }
    });
    b.box(0.45, 1.6, 0.45, P.greyBrick, { at: [sx + 1.0, 0.93, sz - 0.1] });
    jar(b, [sx - 1.7, 0, sz], 1.1, P.greyBrickDark);

    // ---- upstairs: rows of tables facing the storyteller's platform at the east end
    const px = xs[4] + 1.5;
    b.box(2.6, 0.38, 3.8, tint(P.tungOilWood, -0.04), { at: [px, Y1, zc] });
    b.loose(() => { b.box(0.9, 0.8, 1.6, P.lacquerRed, { at: [px + 0.2, Y1 + 0.38, zc] }); });
    b.loose(() => { b.box(1.0, 0.05, 1.7, P.lacquerRed, { at: [px + 0.2, Y1 + 1.18, zc] }); });
    b.loose(() => {
      for (const s of [-1, 1]) {
        b.box(0.5, 0.45, 0.5, wood, { at: [px + 0.95, Y1 + 0.38, zc + s * 0.5] });
        b.box(0.06, 0.6, 0.5, wood, { at: [px + 1.2, Y1 + 0.83, zc + s * 0.5] });
      }
    });
    b.loose(() => {
      b.box(0.3, 0.9, 0.08, P.tungOilWood, { at: [px + 0.7, Y1 + 0.85, zc + 0.5], rot: [0, 0, 0.3] }); // a pipa leaning on a chair
    });
    for (const x of [-6.4, -2.6, 1.2]) for (const z of [zc + 2.2, zc - 1.8]) teaTable(b, x, Y1, z, tint(wood, 0.1), Math.PI / 2);

    // ---- the roof: flush gables, a moderate Qing sag and a small lift; fire gables standing above it
    if (!b.cutaway) {
      b.curvedRoof(W, D, 3.4, tile, { at: [0, EAVE, zc], form: 'yingshan', ridge: 'x', overhang: 0.75, ...QING, ridgeEnds: 'none', wall: plaster });
    }
    b.sym((s) => b.stepGable(D, EAVE, EAVE + 3.4, plaster, { at: [s * (W / 2 - 0.15), 0, zc], facing: s > 0 ? '+x' : '-x', steps: 3, sag: QING.sag }));

    // ---- boats at the steps: a covered boat of customers, an open one with a jar of water
    boat(b, [CANAL.stepX - 4.7, CANAL.water, CANAL.face - 1.3], 0, true);
    boat(b, [-6.0, CANAL.water, CANAL.face - 1.4], Math.PI, false, tint(P.tungOilWood, -0.08));

    b.collider(W, D, { at: [0, 0, zc] });
  },
};
