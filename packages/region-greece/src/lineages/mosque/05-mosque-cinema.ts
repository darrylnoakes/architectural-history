import { P, mix, tint, type BuildingDef } from '@ah/kit';
import { BAYS, D, Q, domedMosque } from './shared';

export const mosqueCinema: BuildingDef = {
  id: 'mosque-cinema',
  name: 'Mosque turned cinema',
  style: 'Ottoman mosque reused',
  date: 'about 1937',
  summary:
    'The same building again, now the town’s picture house. A box for the projector sits on the roof of the porch and throws its light through two holes in the old front wall. The arches are painted and hold frames for posters. A concrete balcony has been put in over the door. ' +
    'Many Ottoman buildings in Greece lasted because someone found a use for them. The dome still shows behind.',
  materials: ['soft local limestone and brick', 'clay tiles', 'painted plaster', 'reinforced concrete', 'steel and timber seats'],
  modelledOn:
    'The Trianon in Nafplio. Sources differ on its dates: a local paper has a theatre opening there in 1893, several writers put the cinema and its name in 1915, and another has a municipal cinema from 1937. Works of about 1915 put in stairs, a concrete balcony and false ceilings that hid the domes. The ceilings are left out here so that the dome can be seen. The projection box, the frames and the colours are assumed.',
  lookFor: [
    { label: 'Projection box', note: 'Films burnt easily, so the projector was kept in a small room of its own, away from the public. Gone since 1993.', at: [0, 6.2, 5.6] },
    { label: 'Poster frames', note: 'One in each side arch, where the porch was once open. Windows since 1993.', at: [-3.55, 2.5, 5.8] },
    { label: 'Dome behind', note: 'The tiled dome of the mosque, on its eight-sided drum.', at: [-2.6, 9.6, -0.6] },
    { label: 'Base of the minaret', note: 'All that is left of the tower.', at: [6.45, 3, 2.4] },
    { label: 'Screen', note: 'It hangs on the wall that faces Mecca, in front of the prayer niche. From 1993 there is a stage here.', at: [0, 3, -7] },
  ],
  revisions: [
    { year: 1993, note: 'The building becomes the seat of the town’s small municipal theatre. The walls are cleaned, the box and the frames are gone, and a stage with a curtain takes the place of the screen. The look of these works is assumed.' },
  ],
  build(b) {
    const FL = D.FL, th = b.since(1993), paint = th ? tint(P.stucco, 0.03) : mix(P.intonacoRose, P.stucco, 0.25);
    domedMosque(b, { use: th ? 'theatre' : 'cinema', minaret: 'base', blocked: true, porch: paint, boxed: !th });
    const z = D.PZ - 0.32, trim = th ? P.oakDark : tint(P.frescoRed, -0.04);
    // ---- the doors, half-round lights and frames
    b.panel(2.1, 2.3, trim, { at: [0, FL, z], depth: 0.05 });
    for (const s of [1, -1]) b.window(0.95, 2.2, { at: [s * 0.51, FL, z + 0.04], frame: trim, bars: [1, 3] });
    for (const x of BAYS) b.window(1.7, 0.85, { at: [x, FL + 2.65, z], shape: 'round', frame: th ? P.oakDark : P.white, bars: [3, 1] });
    for (const x of [BAYS[0], BAYS[2]]) {
      if (th) b.window(1.5, 1.6, { at: [x, FL + 0.85, z], frame: P.oakDark, bars: [2, 2] });
      else {
        b.panel(1.7, 1.95, trim, { at: [x, FL + 0.5, z], depth: 0.1 });
        for (const s of [1, -1]) b.panel(0.68, 1.6, s * x > 0 ? tint(P.frescoOchre, 0.15) : tint(P.stucco, -0.02), { at: [x + s * 0.4, FL + 0.67, z + 0.08], depth: 0.05 });
      }
    }
    if (!th) {
      // a painted band and a blank sign board over the arches, and the box on the roof of the porch
      b.box(10.7, 0.32, 0.06, paint, { at: [0, D.PH - 0.36, D.PZ - 0.02], ...Q });
      const c = tint(P.whiteRender, -0.03);
      b.box(3.7, 2.15, 2.9, c, { at: [0, D.PH + 0.14, 4.2], ...Q });
      b.box(4, 0.14, 3.15, tint(P.concreteWhite, -0.06), { at: [0, D.PH + 2.29, 4.2], ...Q });
      b.box(3.2, 0.75, 0.1, trim, { at: [0, D.PH + 0.95, 5.7], ...Q });
      b.box(3, 0.57, 0.1, tint(P.stucco, 0.04), { at: [0, D.PH + 1.04, 5.73], ...Q });
      b.window(0.8, 0.9, { at: [1.85, D.PH + 0.95, 4.4], facing: '+x', frame: trim });
      b.panel(0.75, 1.75, trim, { at: [-1.85, D.PH + 0.16, 3.7], facing: '-x' });
      b.cyl(0.12, 1.1, P.tinSheet, { at: [1.2, D.PH + 2.4, 3.6], segs: 7, ...Q });
    }
    if (b.cutaway) {
      const zq = D.B + D.T + 0.05, c = tint(P.concreteWhite, -0.04), seat = th ? mix(P.frescoRed, P.oakDark, 0.3) : P.oakDark;
      // stage and screen, or stage and curtain
      b.box(8.2, th ? 0.8 : 0.5, 2.1, tint(P.oak, -0.05), { at: [0, FL, zq + 1.05], ...Q });
      if (th) {
        b.loose(() => {
          b.box(8.2, 0.5, 0.12, tint(P.frescoRed, -0.05), { at: [0, FL + 4.1, zq + 1.7], ...Q });
          for (const s of [1, -1]) for (let i = 0; i < 5; i++) b.box(0.32, 3.4, i % 2 ? 0.1 : 0.2, tint(P.frescoRed, i % 2 ? -0.07 : -0.03), { at: [s * (3.95 - i * 0.3), FL + 0.8, zq + 1.7], ...Q });
        });
      } else {
        b.loose(() => {
          b.box(5.6, 3.3, 0.08, P.windowDark, { at: [0, FL + 0.95, zq + 0.7], ...Q });
          b.box(5.2, 2.9, 0.08, P.white, { at: [0, FL + 1.15, zq + 0.74], ...Q });
          for (const s of [1, -1]) b.box(0.12, 1, 0.12, P.oakDark, { at: [s * 2.6, FL + 0.4, zq + 0.7], ...Q });
        });
      }
      // the floor stepped up in three, with rows of tip-up seats
      for (let j = 0; j < 5; j++) {
        const zz = zq + 3.1 + j * 0.92, y = FL + j * 0.12;
        if (j) b.box(8.7, y - FL, 0.92, tint(P.oak, -0.1), { at: [0, FL, zz + 0.05], ...Q });
        for (const s of [1, -1]) {
          b.box(3.3, 0.1, 0.42, seat, { at: [s * 2.3, y + 0.38, zz], ...Q });
          for (let k = 0; k < 6; k++) b.box(0.48, 0.55, 0.07, seat, { at: [s * 2.3 - 1.375 + k * 0.55, y + 0.4, zz + 0.24], ...Q });
          for (const k of [-1.6, 0, 1.6]) b.box(0.06, 0.4, 0.4, P.iron, { at: [s * 2.3 + k, y, zz], ...Q });
        }
      }
      // the concrete balcony over the door
      b.box(5.7, 0.2, 1.9, c, { at: [-1.6, FL + 2.85, D.F - D.T - 1], ...Q });
      b.box(5.7, 0.85, 0.12, paint, { at: [-1.6, FL + 3, D.F - D.T - 1.95], ...Q });
      for (const x of [-4.1, 0.9]) b.box(0.26, 2.85, 0.26, c, { at: [x, FL, D.F - D.T - 1.75], ...Q });
      if (!th) for (const x of [-0.45, 0.35]) b.panel(0.26, 0.26, P.windowLit, { at: [x, 5.35, D.F - D.T - 0.05], facing: '-z', depth: 0.03 });
    }
    // ---- the square in front
    b.box(18, 0.06, 5.2, tint(P.citadelStone, 0.05), { at: [0, 0, 9.3], ...Q });
    for (const x of [-6.6, 6.6]) {
      b.cyl(0.07, 3.3, P.castIron, { at: [x, 0.06, 9.6], segs: 6, ...Q });
      b.cyl(0.13, 0.5, P.castIron, { at: [x, 0.06, 9.6], segs: 6, ...Q });
      b.sphere(0.2, P.windowLit, { at: [x, 3.5, 9.6], segs: 8, ...Q });
      b.light([x, 0, 9.6], 3.2);
    }
    b.tree(9.8, { at: [8.7, 0, -10.8], kind: 'cypress' });
    b.tree(5.4, { at: [-7.7, 0, 4.4], kind: 'olive' });
    b.light([0, 0, 7.6], 2.4, 0xffd9a0);
  },
};
