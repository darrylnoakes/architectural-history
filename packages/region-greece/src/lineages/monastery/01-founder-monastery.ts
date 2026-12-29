import { P, mix, tint, type BuildingDef } from '@ah/kit';
import { Q, SOUTH, semantron } from '../church/shared';
import { D, EARTH, OLD_LIME, RUBBLE, TIMBER, WOOD, WX, ZE, ZF, T, beds, cell, church, court, enclosure, gateHouse, spring, stonework, well, wing } from './shared';

const WALL = mix(RUBBLE, P.porosStone, 0.2);

export const founderMonastery: BuildingDef = {
  id: 'founder-monastery',
  name: 'The bishop’s foundation',
  style: 'Middle Byzantine monastery',
  date: 'AD 1149',
  summary:
    'A church in the middle of a court, with a wall round it and rows of cells against the wall. Its founder was Leo, bishop of Argos and Nafplio. He first settled 36 nuns here. In a deed of October 1143 he says that pirates swarm on this coast, moves the nuns to another house, and brings in 36 monks. ' +
    'The deed asks the monks to eat together, own nothing and stay out of one another’s cells. A verse on marble dates his church to April 1149. Few monasteries here are known in such detail, and none before about 1100 could be modelled.',
  materials: ['squared stone framed in brick', 'rubble', 'marble columns', 'clay tiles', 'large ancient blocks'],
  modelledOn:
    'Agia Moni at Areia, near Nafplio, for the church. Its outer porch and side porch are left out, and the size is assumed. Guy Sanders argued in 2015 that the inscription comes from an older church and that this one is of the late 13th century; others keep to 1149. The cells, dining hall, wall and gate are inferred from the deed and from monasteries elsewhere. There are 22 cells here, not 36.',
  influences: ['constantinople-dome'],
  lookFor: [
    { label: 'Church in the court', note: 'The main church, or katholikon, stands free in the middle, so that every cell looks towards it.', at: [0, 5.6, 5.8] },
    { label: 'Stones framed in brick', note: 'Each squared stone has thin bricks round it. The builders took the same care on all sides.', at: [-3.4, 2.8, 5.6] },
    { label: 'Cells', note: 'One small room for each monk, with a bed and a chest. Meals and property were shared.', at: [-13.6, 1.4, 9.6] },
    { label: 'Dining hall', note: 'The refectory. The monks came here from the church porch in procession, singing.', at: [-11, 1.4, 16] },
    { label: 'Spring', note: 'Water rises by the monastery at Areia, among ancient blocks. Many take it for Kanathos, where Pausanias says that Hera bathed each year.', at: [8, 1.2, 20.4] },
  ],
  build(b) {
    const cut = b.cutaway, H = 3.7, gw = 2, gh = 2.7;
    court(b, -WX + T, WX - T, ZE + T, ZF - T, EARTH);
    church(b, { paint: false });
    enclosure(b, { H, color: WALL, gateW: gw, gateH: gh, west: true, stones: 64 });
    const cells = { floors: 1 as const, hF: 2.45, hB: 3.45, color: OLD_LIME, door: WOOD, roof: 'tile' as const };
    // cells against the north wall and the east one
    wing(b, { ...cells, at: [-WX + D, 0, (ZE + ZF) / 2], rotY: SOUTH, L: ZF - ZE - D * 2, n: 10, seed: 2 });
    wing(b, { ...cells, at: [0.6, 0, ZE + D], rotY: 0, L: WX * 2 - 1.2, n: 12, seed: 3, open: cut ? 3 : 0, room: (x, _i, w, y) => cell(b, x, y, w) });
    // the dining hall on the west, north of the gate
    const x0 = -WX + T, x1 = -2.3, z0 = ZF - D - 0.6, zi = ZF - T, xm = (x0 + x1) / 2, len = x1 - x0;
    if (cut) {
      b.box(len, 0.1, zi - z0, tint(P.cotto, -0.03), { at: [xm, 0, (z0 + zi) / 2], ...Q });
      b.box(len, 2.6, 0.55, OLD_LIME, { at: [xm, 0, z0 + 0.28], ...Q });
      b.box(11, 0.72, 0.85, tint(P.stucco, -0.05), { at: [xm, 0.1, (z0 + zi) / 2 + 0.1], ...Q });
      b.box(11.3, 0.1, 1.05, P.marble, { at: [xm, 0.82, (z0 + zi) / 2 + 0.1], ...Q });
      for (const s of [1, -1]) b.box(11, 0.45, 0.4, tint(P.stucco, -0.1), { at: [xm, 0.1, (z0 + zi) / 2 + 0.1 + s * 1.05], ...Q });
      for (let i = 0; i < 9; i++) b.cyl(0.13, 0.09, i % 2 ? P.terracotta : P.glazeGreen, { at: [xm - 4.8 + i * 1.2, 0.92, (z0 + zi) / 2 + (i % 2 ? 0.35 : -0.15)], rTop: 0.18, segs: 6, ...Q });
      b.box(0.5, 1, zi - z0, OLD_LIME, { at: [x1 - 0.2, 0, (z0 + zi) / 2], ...Q });
    } else {
      b.box(len, 3, zi - z0, OLD_LIME, { at: [xm, 0, (z0 + zi) / 2], ...Q });
      b.tileRoof(len, ZF - z0 - 0.1, 1.5, P.coppi, { at: [xm, 3.62, (z0 + ZF) / 2], system: 'laconian', detail: 'low', overhang: 0.2, wall: WALL, ...Q });
      b.box(len, 0.7, ZF - z0 - 0.3, OLD_LIME, { at: [xm, 3, (z0 + ZF) / 2 - 0.1], ...Q });
    }
    for (const x of [-15, -12.2, -6.4]) b.panel(0.5, 0.9, P.windowDark, { at: [x, 1.2, z0], facing: '-z', shape: 'round', ...Q });
    b.panel(1.1, 2.1, WOOD, { at: [-9.4, 0, z0], facing: '-z', shape: 'round', ...Q });
    gateHouse(b, { h: 4.2, hood: 1.1, color: WALL, tile: P.coppi, barred: false, leaf: WOOD }, gw, gh);
    // the south side: a garden, a well and an oven
    well(b, 10.4, 5.6);
    beds(b, 14.8, -5, 5, 8.4, 6, P.leaf);
    b.dome(1.15, tint(P.mudPlaster, 0.03), { at: [15.6, 0.05, 13.4], squash: 0.95, segs: 9, ...Q });
    b.panel(0.55, 0.55, 0x2c2622, { at: [14.78, 0.25, 13.4], facing: '-x', shape: 'round', depth: 0.1, glow: false, ...Q });
    b.tree(4.8, { at: [9.6, 0, 14.4], kind: 'olive' });
    b.tree(4.2, { at: [14.6, 0, 3], kind: 'olive' });
    b.tree(8.5, { at: [9.6, 0, -11.8], kind: 'cypress' });
    b.box(0.16, 2.6, 0.16, TIMBER, { at: [8.2, 0, 9.6], ...Q });
    b.box(0.16, 2.6, 0.16, TIMBER, { at: [10, 0, 9.6], ...Q });
    b.box(2.2, 0.14, 0.14, TIMBER, { at: [9.1, 2.6, 9.6], ...Q });
    semantron(b, [9.1, 1.5, 9.6], 0.95);
    spring(b, 8, ZF + 1.4);
    stonework(b, 5, 0.9, [11.5, 0, ZF + 0.03], 0, 10, 17, P.porosStone);
    b.collider(WX - 2.3, D, { at: [-(WX + 2.3) / 2, 0, ZF - D / 2] });
    b.collider(D, ZF - ZE, { at: [-WX + D / 2, 0, (ZE + ZF) / 2] });
    b.collider(WX * 2, D, { at: [0, 0, ZE + D / 2] });
    b.light([0, 0, ZF + 1.2], 2.4, 0xffc890);
  },
};
