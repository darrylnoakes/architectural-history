import { P, mix, oliveTree, tint, type BuildingDef } from '@ah/kit';
import { batch, lantern, tree, type V } from './shared';

/* A white wedge on the left and a glass box on the right, with a wall of stone cladding between them; all on a low platform. */
const PY = 0.6; // the platform
const X0 = -15.4, XW = 1.2, XG = 2.3, X1 = 15, ZB = -14.5, ZF = 3.6; // wedge from X0 to XW, wall to XG, glass box to X1
const LO = 4.2, HI = 10.6, GT = 8.3; // the wedge's low and high ends, the top of the glass box
const roofY = (x: number) => PY + LO + ((x - X0) / (XW - X0)) * (HI - LO);

export const library: BuildingDef = {
  id: 'library',
  name: 'Library and arts centre',
  style: 'Contemporary public building',
  date: '2008',
  summary:
    'A public library with rooms for music, painting and evening classes, open to every age and free to enter. Where the older schools shut a wall round their pupils, this one puts its reading room behind glass and gives the street a paved square to sit in. ' +
    'Towns such as Lod and Ramla have several languages at home, so the shelves and the children’s story hours are in Hebrew, Arabic, Russian and Amharic. ' +
    'The parts are those of public buildings in many countries at this date: a sharp white shape, a glass box and a long wall. Stone cladding, a few centimetres thick, is hung on a concrete frame.',
  materials: ['reinforced concrete', 'white render', 'glass and aluminium', 'limestone cladding', 'granite paving'],
  modelledOn: 'Generic. It is not a portrait of a library in Lod or Ramla.',
  lookFor: [
    { label: 'White wedge', note: 'One roof slopes from a low children’s room to a tall reading hall. The form is simple so that it can be recognised from the road.', at: [-8, 5.6, ZF + 0.1] },
    { label: 'Glass box', note: 'The arts rooms and the cafe. Tinted glass, blinds and a deep roof keep out some of the sun, and air conditioning does the rest.', at: [X1 + 0.1, 4.6, -5] },
    { label: 'Stone-clad wall', note: 'Thin slabs fixed to concrete. Limestone still says "public building" here, as it did in the time of the Mandate.', at: [(XW + XG) / 2, 10, 8.1] },
    { label: 'Stepped square', note: 'Wide low steps are seats as well as stairs. An old olive tree, dug up elsewhere and moved, stands in a stone ring.', at: [-7.2, 1.2, 14.2] },
    { label: 'Covered terrace', note: 'The roof runs on over the cafe tables. Shade is what makes an outdoor place usable for half the year.', at: [9, 8.1, 8.4] },
    { label: 'Banner', note: 'Announces what is on. It is left blank here.', at: [-13.4, 3.2, ZF + 0.3] },
  ],
  build(b) {
    const white = P.whiteRender, clad = P.stoneCladding, pave = tint(P.paving, 0.06), steel = P.aluminium;
    batch(b, (m) => {
      m.floor(-22.6, 22.6, -19.4, 19.6, 0.03, mix(P.grassDry, P.leaf, 0.25));
      m.floor(-17, 17, 12, 19.6, 0.05, pave);
      for (let i = 0; i < 9; i++) m.floor(-17, 17, 12.6 + i * 0.8, 12.66 + i * 0.8, 0.06, tint(pave, -0.08));
      // the platform and its broad steps; a ramp at the right
      m.box(-17, 17, 0, PY, -16, 9, pave);
      for (let i = 0; i < 3; i++) m.box(-17, 14, 0, PY - (i + 1) * 0.15, 9 + i * 1, 10 + i * 1, tint(pave, i % 2 ? 0.02 : -0.03));
      m.face([[14.3, PY, 9], [17, PY, 9], [17, 0.05, 16.4], [14.3, 0.05, 16.4]], tint(pave, -0.05));
      for (const x of [14.3, 17]) { m.face([[x, 0, 9], [x, PY, 9], [x, 0.05, 16.4]], pave); m.rod([x, PY + 0.95, 9], [x, 1, 16.4], 0.06, steel); for (const k of [0, 0.5, 1]) m.rod([x, PY * (1 - k), 9 + 7.4 * k], [x, PY * (1 - k) + 0.96, 9 + 7.4 * k], 0.06, steel); }

      // ---- the wedge
      const f = [[X0, PY], [XW, PY], [XW, roofY(XW)], [X0, roofY(X0)]] as [number, number][];
      m.poly('+z', ZF, f, white, 0);
      m.poly('-z', ZB, f, white, 0);
      m.pane('-x', X0, ZB, ZF, PY, roofY(X0), white, 0);
      const top = (x0: number, x1: number, z0: number, z1: number, c: number, n: number, mat?: 'glass') => m.face([[x0, roofY(x0) + n, z1], [x1, roofY(x1) + n, z1], [x1, roofY(x1) + n, z0], [x0, roofY(x0) + n, z0]], c, { mat });
      top(X0, XW, ZB, ZF, tint(white, -0.03), -0.35);
      for (const [z0, z1] of [[ZB, ZB + 0.35], [ZF - 0.35, ZF]]) { top(X0, XW, z0, z1, white, 0); for (const z of [z0, z1]) m.face([[X0, roofY(X0) - 0.36, z], [XW, roofY(XW) - 0.36, z], [XW, roofY(XW), z], [X0, roofY(X0), z]], white); }
      m.box(X0, X0 + 0.35, roofY(X0) - 0.36, roofY(X0), ZB + 0.35, ZF - 0.35, white);
      for (let i = 0; i < 4; i++) top(-12.4 + i * 3.4, -11 + i * 3.4, ZB + 3, ZF - 3, P.glassDark, -0.2);
      // long slits that climb with the roof, a tall window for the reading hall
      const slit = (x0: number, x1: number, d: number, h: number) => { m.poly('+z', ZF, [[x0, roofY(x0) - d - h], [x1, roofY(x1) - d - h], [x1, roofY(x1) - d], [x0, roofY(x0) - d]], P.windowDark, 0.03); };
      for (let i = 0; i < 5; i++) slit(-11.8 + i * 1.85, -10.1 + i * 1.85, 1.1, 0.85);
      for (let i = 0; i < 7; i++) { const x = -11.8 + i * 1.32; m.pane('+z', ZF, x, x + 1.22, PY + 0.9, PY + 2.2, P.windowDark, 0.03); }
      m.box(-2.3, 0.6, PY + 0.4, PY + 8.6, ZF, ZF + 0.5, white, { under: true }); // the bay of the reading hall stands out
      m.pane('+z', ZF + 0.5, -2.05, 0.35, PY + 0.65, PY + 8.35, P.windowDark, 0.02);
      for (let i = 1; i < 6; i++) m.pane('+z', ZF + 0.5, -2.05, 0.35, PY + 0.65 + i * 1.28, PY + 0.72 + i * 1.28, steel, 0.04);
      m.pane('+z', ZF + 0.5, -0.88, -0.82, PY + 0.65, PY + 8.35, steel, 0.04);
      for (let i = 0; i < 8; i++) { const x = -14 + i * 1.9; m.pane('-z', ZB, x, x + 1.2, PY + 1, PY + 2.4, P.windowDark, 0.03); if (i > 3) m.pane('-z', ZB, x, x + 1.2, PY + 4.6, PY + 6, P.windowDark, 0.03); }
      for (const z of [-11, -7, -3, 1]) m.pane('-x', X0, z - 1, z + 1, PY + 0.8, PY + 2.6, P.windowDark, 0.03);
      m.pane('-z', ZB, 0, 1, PY, PY + 2.2, P.cladGrey, 0.03);

      // ---- the stone-clad wall, running out into the square
      m.box(XW, XG, 0, PY + 10.6, ZB - 0.8, 8, clad);
      m.stones('+x', XG, ZF, 8, PY, PY + 10.6, clad, { course: 0.66, len: 1.45, fill: 0.7, seed: 61 });
      m.stones('-x', XW, ZF, 8, PY, PY + 10.6, clad, { course: 0.66, len: 1.45, fill: 0.7, seed: 62 });
      m.stones('+x', XG, ZB - 0.8, ZF, PY + GT, PY + 10.6, clad, { course: 0.66, len: 1.45, fill: 0.7, seed: 63 });

      // ---- the glass box, its roof carried on over the terrace
      m.box(XG, X1, PY, PY + 7.4, ZB + 2, ZF, P.glass, { mat: 'glass', top: false });
      for (const y of [0, 3.6, 7.2]) { m.pane('+z', ZF, XG, X1, PY + y, PY + y + 0.2, steel, 0.04); m.pane('+x', X1, ZB + 2, ZF, PY + y, PY + y + 0.2, steel, 0.04); m.pane('-z', ZB + 2, XG, X1, PY + y, PY + y + 0.2, steel, 0.04); }
      for (let i = 0; i <= 7; i++) { const x = XG + 0.06 + (i * (X1 - XG - 0.12)) / 7; m.pane('+z', ZF, x - 0.05, x + 0.05, PY, PY + 7.4, steel, 0.06); m.pane('-z', ZB + 2, x - 0.05, x + 0.05, PY, PY + 7.4, steel, 0.06); }
      for (let i = 0; i <= 9; i++) { const z = ZB + 2.06 + (i * (ZF - ZB - 2.12)) / 9; m.box(X1, X1 + 0.35, PY + 0.2, PY + 7.4, z - 0.04, z + 0.04, steel); } // fins against the low sun
      m.box(XG, X1 + 0.9, PY + 7.4, PY + 7.75, ZB + 1.6, 8.6, white, { under: true });
      m.rim(XG, X1 + 0.9, ZB + 1.6, 8.6, PY + 7.75, PY + GT, 0.2, white, ['-x']);
      for (const x of [6, 10.4, 14.8]) m.box(x - 0.11, x + 0.11, PY, PY + 7.4, 7.9, 8.12, white, { top: false });
      // the entrance beside the stone wall
      m.box(XG, XG + 3, PY + 2.6, PY + 2.78, ZF, ZF + 1.6, steel, { under: true });
      m.pane('+z', ZF, XG + 0.35, XG + 2.65, PY, PY + 2.55, P.glassDark, 0.07);
      m.pane('+z', ZF, XG + 1.47, XG + 1.53, PY, PY + 2.55, steel, 0.09);
      // panels and machines on the roof
      for (let i = 0; i < 4; i++) for (let k = 0; k < 3; k++) { const x = 4 + i * 2.6, z = -10.4 + k * 2.1; m.face([[x, PY + 7.95, z + 1.5], [x + 2.4, PY + 7.95, z + 1.5], [x + 2.4, PY + 8.5, z], [x, PY + 8.5, z]], P.solarGlass); }
      for (const x of [5, 8, 11]) m.box(x, x + 1.8, PY + 7.75, PY + 9, -2.6, -1.2, P.cladGrey);

      // ---- cafe tables, a blank banner, seats, a bicycle rack, trees behind
      m.loose(() => {
        for (const [x, z] of [[7.6, 5.6], [10.4, 6.2], [13, 5.5]]) {
          m.turn([[0.45, 0.72], [0.45, 0.76], [0, 0.76]], 8, x, PY, z, P.white);
          m.rod([x, PY, z], [x, PY + 0.72, z], 0.08, steel);
          for (const s of [-1, 1]) { m.box(x + s * 0.85 - 0.2, x + s * 0.85 + 0.2, PY + 0.4, PY + 0.45, z - 0.2, z + 0.2, P.cladRed, { under: true }); m.box(x + s * 1.03 - 0.02, x + s * 1.03 + 0.02, PY + 0.45, PY + 0.85, z - 0.2, z + 0.2, P.cladRed); m.rod([x + s * 0.85, PY, z], [x + s * 0.85, PY + 0.4, z], 0.06, steel); }
        }
        m.pane('+z', ZF, -14.4, -12.5, PY + 0.7, PY + 3.7, 0xd98a3a, 0.14);
        for (const y of [0.7, 3.7]) m.rod([-14.5, PY + y, ZF + 0.14], [-12.4, PY + y, ZF + 0.14], 0.08, steel);
      });
      const O: V = [-7.2, 0, 15.6];
      m.turn([[2, 0.05], [2, 0.55], [1.5, 0.55], [1.5, 0.42], [0, 0.42]], 14, O[0], 0, O[2], clad);
      m.floor(O[0] - 0.95, O[0] + 0.95, O[2] - 0.95, O[2] + 0.95, 0.44, P.hamraSoil);
      for (const x of [1, 5.4]) m.box(x, x + 2.6, 0.05, 0.5, 15.2, 15.8, clad);
      for (let i = 0; i < 5; i++) { const x = -16 + i * 0.7; m.rod([x, 0, 17.6], [x, 0.8, 17.6], 0.07, steel); m.rod([x, 0.8, 17.6], [x, 0.8, 18.4], 0.07, steel); m.rod([x, 0.8, 18.4], [x, 0, 18.4], 0.07, steel); }
      for (const [k, x, z, h] of [['round', -20, -12, 5.5], ['round', -20, -3.6, 5], ['round', -20, 5, 5.6], ['pine', 19.8, -14, 8], ['round', 20, -5, 5], ['round', 20, 3.4, 5.4], ['pine', -9, -17.8, 7.6]] as const) tree(m, k, x, z, h, Math.round(z + 20));
      // lamps on the square and a line of light under the terrace roof
      for (const x of [-12.6, 9.4]) { m.rod([x, 0, 18.6], [x, 4.4, 18.6], 0.14, P.cladGrey); m.box(x - 0.3, x + 0.3, 4.4, 4.5, 18.1, 18.8, P.windowLit, { under: true }); b.light([x, 0, 18.3], 6, 0xfff0d8); }
      m.box(4, 14, PY + 7.32, PY + 7.38, 6, 6.12, P.windowLit, { under: true });
      b.light([9, PY + 0.02, 6], 5, 0xfff0d8);
      lantern(b, m, XG + 1.5, PY + 2.3, ZF + 1.2, 3.4, 0xfff0d8, PY + 0.02);
    });
    oliveTree(b, 4.2, [-7.2, 0.42, 15.6], { ancient: true });
    b.collider(XG - X0, ZF - ZB, { at: [(X0 + XG) / 2, 0, (ZB + ZF) / 2] });
    b.collider(X1 - XG, ZF - ZB - 2, { at: [(X1 + XG) / 2, 0, (ZB + 2 + ZF) / 2] });
    b.collider(XG - XW, 4.4, { at: [(XW + XG) / 2, 0, 5.8] });
    b.collider(4, 4, { at: [-7.2, 0, 15.6] });
    b.deck(34, 25, PY, { at: [0, 0, -3.5] });
    for (let i = 0; i < 3; i++) b.deck(31, 1, PY - (i + 1) * 0.15, { at: [-1.5, 0, 9.5 + i] });
  },
};
