import { P, tint, type BuildingDef } from '@ah/kit';
import { plaque, star, strokes } from './shared';

/*
 * A workers' cultural palace of the 1950s, standing on its own plot (40 x 36, front to +Z on a road).
 * Symmetrical: a columned portico on a podium in the middle with a red star over it, the lobby behind,
 * then the auditorium and the taller stage house; two-storey wings either side for the reading rooms,
 * classrooms and games rooms. The cut-away lifts the roofs of the auditorium and the stage house.
 */

const HX = 9.0; // half width of the central block
const WT = 0.45;
const ZF = 10.5; // front of the lobby
const ZS = 5.5; // lobby / auditorium
const ZP = -8.5; // proscenium wall
const ZB = -15.8; // back of the stage house
const POD = 1.2; // podium height
const COLH = 8.0; // portico columns
const LH = 11.0; // lobby block height
const AH = 10.5; // auditorium wall height
const SH = 14.0; // stage house height
const WX = 18.2; // outer face of the wings
const WZ0 = -0.5; // back of the wings
const WZ1 = 9.5; // front of the wings
const WH = 8.0; // wing height
const SF = 1.4; // stage floor
const IN = HX - WT;

export const workersClub: BuildingDef = {
  id: 'workers-club',
  name: 'Workers’ cultural palace',
  style: 'Early People’s Republic (Soviet-influenced classical)',
  date: '1953',
  summary:
    'In the 1950s the trade unions built workers’ clubs and cultural palaces in the industrial towns, on the Soviet model: a place for meetings, lectures, film shows, amateur opera and spoken drama, with a library, reading rooms, classrooms and rooms for chess and table tennis. ' +
    'It is a symmetrical brick building with a portico of square columns on a podium, a red star over the entrance and a flagpole, reading rooms in the wings, and an auditorium with a proper stage behind, where the unions held rallies by day and shows by night. Select it to see in: the roof lifts off.',
  materials: ['red brick', 'cement render', 'reinforced concrete columns', 'grey tiled roofs', 'timber floors and seats'],
  modelledOn:
    'Generic: the workers’ clubs and cultural palaces built by the All-China Federation of Trade Unions and its local branches across China in the 1950s, following Soviet examples.',
  influences: ['soviet-model'],
  lookFor: [
    { label: 'Red star', note: 'A red star in a ring over the portico, with the flagpole above: the club belongs to the workers and their state.', at: [0, POD + COLH + 2.4, ZF + 3.4] },
    { label: 'Columned portico', note: 'Square columns on a podium of steps, a classical front adopted from Soviet public buildings.', at: [-4.5, POD + 4.0, ZF + 3.2] },
    { label: 'Reading rooms', note: 'The wings hold a library and reading rooms with newspapers on racks, and rooms for classes and games.', at: [-13.5, 4.0, WZ1 + 0.2] },
    { label: 'Auditorium and stage', note: 'Rows of folding seats face a proscenium stage, used for meetings, film shows and amateur opera and drama; a slogan banner hangs over the stage.', at: [0, SF + 6.0, ZP + 0.6] },
  ],
  build(b) {
    const cutaway = b.cutaway;
    const brick = tint(b.pick([P.brickRed, tint(P.brickRed, -0.05), P.brickShikumenRed]), b.range(-0.02, 0.02));
    const render = tint(b.pick([P.cementRender, P.concreteWhite, tint(P.cementRender, 0.04)]), b.range(-0.02, 0.02));
    const renderDk = tint(render, -0.1);
    const roof = tint(P.greyTile, b.range(-0.03, 0.02));
    const red = P.sloganRed;
    const glass = P.windowDark;
    const wood = tint(P.tungOilWood, -0.08);
    const frame = tint(P.white, -0.12);

    const win = (x: number, y: number, z: number, facing: '+z' | '-z' | '+x' | '-x', w = 1.4, h = 2.0) => {
      b.window(w, h, { at: [x, y, z], facing, frame, glass, bars: [2, 3] });
    };

    // ------------------------------------------------ the podium and portico
    b.box(HX * 2 + 1.0, POD, 4.4, renderDk, { at: [0, 0, ZF + 2.2] });
    b.stairs(10.0, POD, 2.2, 5, renderDk, { at: [0, 0, ZF + 5.5] });
    b.sym((s) => b.box(1.2, POD + 0.5, 2.4, renderDk, { at: [s * 5.6, 0, ZF + 5.5] }));
    for (const x of [-7.5, -4.5, -1.5, 1.5, 4.5, 7.5]) {
      b.box(0.9, COLH, 0.9, render, { at: [x, POD, ZF + 3.6] });
      b.box(1.15, 0.35, 1.15, renderDk, { at: [x, POD + COLH - 0.35, ZF + 3.6] });
      b.box(1.15, 0.3, 1.15, renderDk, { at: [x, POD, ZF + 3.6] });
    }
    b.box(HX * 2 + 0.6, 1.2, 4.8, render, { at: [0, POD + COLH, ZF + 2.0] }); // entablature
    b.box(HX * 2 + 0.9, 0.3, 5.1, renderDk, { at: [0, POD + COLH + 1.2, ZF + 2.0] });
    // the attic over the portico with the star in a ring
    b.box(8.0, 2.2, 0.6, render, { at: [0, POD + COLH + 1.5, ZF + 4.0] });
    b.box(8.3, 0.25, 0.8, renderDk, { at: [0, POD + COLH + 3.7, ZF + 4.0] });
    b.panel(2.3, 2.3, tint(P.gold, -0.1), { at: [0, POD + COLH + 1.45, ZF + 4.3], shape: 'circle', depth: 0.08 });
    b.panel(1.9, 1.9, red, { at: [0, POD + COLH + 1.65, ZF + 4.3], shape: 'circle', depth: 0.1 });
    star(b, [0, POD + COLH + 2.6, ZF + 4.42], 0.85, tint(P.gold, 0.02), '+z', 0.1);
    b.cyl(0.07, 6.0, P.steel, { at: [0, POD + COLH + 3.95, ZF + 4.0], segs: 6 }); // flagpole
    b.loose(() => { b.box(1.8, 1.2, 0.04, red, { at: [0.95, POD + COLH + 8.6, ZF + 4.0], jitter: false }); });
    // the name board under the entablature, and the doors
    plaque(b, [0, POD + COLH - 1.3, ZF + 0.02], '+z', 7.0, 1.0, red, tint(P.gold, 0.05), 6);
    for (const x of [-4.5, 0, 4.5]) {
      b.panel(2.0, 3.2, tint(P.tungOilWood, -0.05), { at: [x, POD, ZF], depth: 0.08 });
      b.panel(1.6, 0.9, glass, { at: [x, POD + 3.4, ZF], depth: 0.08 });
    }
    b.box(HX * 2, 0.1, 4.0, tint(P.paving, 0.04), { at: [0, POD, ZF + 2.0], jitter: false }); // portico floor

    // ------------------------------------------------ the lobby block
    const lz = (ZF + ZS) / 2;
    b.box(HX * 2, LH, ZF - ZS, brick, { at: [0, 0, lz] });
    b.box(HX * 2 + 0.4, 0.6, ZF - ZS + 0.4, render, { at: [0, LH - 0.6, lz] });
    b.box(HX * 2, 0.5, ZF - ZS, render, { at: [0, 0, lz] });
    b.box(HX * 2, 0.3, ZF - ZS, tint(P.concrete, -0.06), { at: [0, LH, lz], jitter: false });
    for (const x of [-6.0, -3.0, 0, 3.0, 6.0]) if (x !== 0) win(x, POD + 4.4, ZF, '+z', 1.2, 2.0);

    // ------------------------------------------------ the wings: reading rooms
    b.sym((s) => {
      const x0 = s * HX;
      const xm = s * (HX + WX) / 2;
      const w = WX - HX;
      const d = WZ1 - WZ0;
      const zm = (WZ0 + WZ1) / 2;
      b.box(w, WH, d, brick, { at: [xm, 0, zm] });
      b.box(w + 0.3, 0.6, d + 0.3, render, { at: [xm, 0, zm] }); // plinth
      b.box(w + 0.4, 0.5, d + 0.4, render, { at: [xm, WH - 0.5, zm] }); // cornice
      b.box(w + 0.2, 0.25, d + 0.2, renderDk, { at: [xm, 3.8, zm] }); // floor band
      b.hip(w + 1.0, d + 1.0, 2.6, roof, { at: [xm, WH, zm], overhang: 0.2 });
      // corner pilasters of render
      for (const x of [x0 + s * 0.4, s * (WX - 0.4)]) b.box(0.8, WH - 0.6, 0.3, render, { at: [x, 0.6, WZ1 + 0.1] });
      for (const i of [0, 1, 2]) {
        const x = s * (HX + 2.2 + i * 2.9);
        for (const y of [1.2, 4.6]) win(x, y, WZ1, '+z');
      }
      for (const z of [1.5, 4.5, 7.5]) for (const y of [1.2, 4.6]) win(s * WX, y, z, s > 0 ? '+x' : '-x');
      for (const i of [0, 1, 2]) for (const y of [1.2, 4.6]) win(s * (HX + 2.2 + i * 2.9), y, WZ0, '-z');
    });

    // ------------------------------------------------ the auditorium and stage house
    const az = (ZS + ZP) / 2;
    const ad = ZS - ZP;
    b.sym((s) => {
      b.box(WT, AH, ad, brick, { at: [s * (HX - WT / 2), 0, az] });
      b.box(WT, SH, ZP - ZB, brick, { at: [s * (HX - WT / 2), 0, (ZP + ZB) / 2] });
      b.box(0.3, 0.5, ad, render, { at: [s * (HX + 0.1), AH - 0.5, az] });
      b.box(0.3, 0.6, ZP - ZB, render, { at: [s * (HX + 0.1), 0, (ZP + ZB) / 2] });
      b.box(0.3, 0.6, ad, render, { at: [s * (HX + 0.1), 0, az] });
      const f = s > 0 ? '+x' : '-x';
      for (const z of [-6.6, -2.6]) win(s * HX, 5.0, z, f, 1.4, 3.2);
      b.panel(1.6, 2.5, wood, { at: [s * HX, 0.3, -4.6], facing: f }); // exit doors
      for (const z of [ZP - 2.0, ZB + 2.0]) win(s * HX, 9.5, z, f, 1.0, 1.6);
    });
    b.box(HX * 2, SH, WT, brick, { at: [0, 0, ZB + WT / 2] });
    b.box(HX * 2, SH - AH, WT, brick, { at: [0, AH, ZP] });
    b.box(HX * 2 + 0.3, 0.6, 0.3, render, { at: [0, 0, ZB - 0.05] });
    b.panel(3.0, 3.6, wood, { at: [0, 0.3, ZB], facing: '-z' }); // scenery door
    for (const x of [-5, 5]) win(x, 9.0, ZB, '-z', 1.0, 1.6);

    // inside: the stage, the proscenium, the banner over it
    b.archWall(IN * 2, AH, 0.5, brick, { at: [0, 0, ZP], facing: '+z', openings: 1, openW: 11, openH: 7.0, sill: SF, shape: 'rect' });
    b.archWall(12.4, SF + 7.8, 0.15, render, { at: [0, 0, ZP + 0.32], facing: '+z', openings: 1, openW: 11, openH: 7.0, sill: SF, shape: 'rect' });
    b.box(IN * 2, SF, ZP - ZB - WT, wood, { at: [0, 0, (ZP + ZB + WT) / 2] });
    b.box(11.4, SF, 1.6, tint(wood, 0.04), { at: [0, 0, ZP + 0.8] }); // the forestage
    b.loose(() => {
      b.sym((s) => b.box(1.6, 6.8, 0.3, tint(red, -0.08), { at: [s * 4.6, SF, ZP - 0.5] }));
      b.box(11.2, 0.9, 0.3, tint(red, -0.12), { at: [0, SF + 6.1, ZP - 0.45] });
    });
    b.loose(() => {
      b.box(10.0, 1.0, 0.1, red, { at: [0, SF + 7.5, ZP + 0.45], jitter: false });
      strokes(b, [0, SF + 7.6, ZP + 0.5], '+z', 8, 0.75, P.white);
    });
    b.loose(() => {
      b.box(9.0, 5.0, 0.1, tint(P.cementRender, -0.1), { at: [0, SF, ZB + WT + 0.3] }); // a plain backcloth
      b.box(4.0, 0.8, 1.0, tint(P.white, -0.1), { at: [0, SF, ZP - 2.5] }); // a table for the platform
    });
    for (const x of [-1.2, 0, 1.2]) b.figure({ at: [x, SF, ZP - 3.3], color: tint(P.glassBlue, -0.1) });
    // rows of seats on a gently raked floor
    b.box(IN * 2, 0.3, ad - 0.4, tint(wood, -0.05), { at: [0, 0, az] });
    const rows = 12;
    for (let r = 0; r < rows; r++) {
      const z = ZP + 2.6 + r * 0.95;
      const y = 0.3 + r * 0.06;
      if (r > 0) b.box(IN * 2, 0.06, 0.95, tint(wood, -0.05), { at: [0, y - 0.06, z], jitter: false });
      b.loose(() => { for (const x of [-4.4, 4.4]) b.box(6.4, 0.5, 0.5, r % 2 ? tint(wood, -0.18) : tint(wood, -0.14), { at: [x, y, z] }); });
    }
    for (const [x, z] of [[-3.0, -3.0], [2.6, -1.1], [-5.2, 0.8], [4.8, 2.7], [1.8, 4.6], [-2.0, 3.7]] as [number, number][]) {
      b.figure({ at: [x, 0.3 + ((z - ZP - 2.6) / 0.95) * 0.06, z], color: b.pick([P.glassBlue, tint(P.glassBlue, -0.15), tint(P.cementRender, -0.2)]) });
    }
    b.light([0, SF, ZP - 2.5], 5.0, 0xfff0d8);
    b.light([0, 0.3, az], 6.0, 0xfff0d8);

    if (cutaway) {
      for (const z of [ZP + 3.5, ZP + 7.5, ZP + 11.5]) b.box(IN * 2, 0.5, 0.3, tint(P.concrete, -0.05), { at: [0, AH - 0.5, z] });
      for (const z of [ZB + 2.5, ZB + 5.0]) b.box(IN * 2, 0.3, 0.3, wood, { at: [0, SH - 0.6, z] });
    } else {
      b.box(IN * 2, 0.2, ad, tint(P.plaster, -0.08), { at: [0, AH - 0.4, az] });
      b.gable(HX * 2 + 0.6, ad + 0.2, 3.4, roof, { at: [0, AH, az], ridge: 'z', overhang: 0.3, wall: brick });
      b.gable(HX * 2 + 0.6, ZP - ZB + 0.6, 3.2, roof, { at: [0, SH, (ZP + ZB) / 2], ridge: 'z', overhang: 0.3, wall: brick });
    }

    // ------------------------------------------------ the forecourt: paving, a noticeboard, poplars
    b.box(WX * 2 + 1.0, 0.06, 1.8, tint(P.paving, 0.02), { at: [0, 0, ZF + 7.0], jitter: false });
    b.sym((s) => {
      b.box(3.0, 1.8, 0.2, tint(P.lacquerBlack, 0.1), { at: [s * 12.0, 0.8, WZ1 + 3.5] }); // noticeboards
      b.box(2.8, 1.6, 0.22, tint(P.paperWindow, -0.05), { at: [s * 12.0, 0.9, WZ1 + 3.5] });
      strokes(b, [s * 12.0, 1.3, WZ1 + 3.63], '+z', 4, 0.45, P.lacquerBlack);
      for (const x of [14.0, 17.5]) b.tree(7 + b.range(-0.6, 0.6), { at: [s * x, 0, ZF + 5.5], kind: 'poplar' });
    });
    b.figure({ at: [-12.6, 0, WZ1 + 4.3], color: P.glassBlue });
    b.figure({ at: [2.2, POD, ZF + 2.4], color: tint(P.cementRender, -0.25) });

    b.collider(HX * 2, ZF - ZB, { at: [0, 0, (ZF + ZB) / 2] });
    b.collider(HX * 2 + 1.0, 4.4, { at: [0, 0, ZF + 2.2] });
    b.sym((s) => b.collider(WX - HX, WZ1 - WZ0, { at: [s * (HX + WX) / 2, 0, (WZ0 + WZ1) / 2] }));
  },
};
