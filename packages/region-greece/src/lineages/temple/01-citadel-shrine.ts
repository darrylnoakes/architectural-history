import { P, tint, type BuildingDef } from '@ah/kit';
import { ASH, Q, bx, pot, wall } from './shared';

/*
 * 14 x 12 m. A yard with an altar in front (+Z), two rooms behind it on a terrace, and a small store at
 * the back, higher up the slope. The west (-X) room follows the Temple at Mycenae, the east (+X) one the
 * Room with the Fresco beside it, and the yard altar that of Tsountas' House.
 */
const T = 0.6, F = 0.5, WH = 2.7;
const LIME = P.limewash;

const def: BuildingDef = {
  id: 'citadel-shrine',
  name: 'Shrine in the citadel',
  style: 'Late Bronze Age (Mycenaean)',
  date: 'c. 1300 BC',
  summary:
    'A cluster of small rooms on the slope inside the citadel wall. Nothing outside marks it as holy. The benches, the altar in the yard and a store of clay figures do. The rooms burnt or were left when the palaces fell. The temples of later centuries stand on other ground, and no worship is known to link the two.',
  materials: ['Field stone', 'Mud brick', 'Lime plaster', 'Timber', 'Clay roof'],
  modelledOn:
    'The Cult Centre at Mycenae, 13th century BC: the building called the Temple and the Room with the Fresco (dug by Lord William Taylour for the British School, 1968 to 1969) and the yard altar of Tsountas’ House. The model draws together features of these neighbours. Wall heights, roofs and doors are restored.',
  lookFor: [
    { label: 'Benches at the back', note: 'Plastered platforms of uneven height ran along the back wall. In the Temple at Mycenae a clay figure still stood on one of them. The plain pots here only mark the place.', at: [-3.5, 1.7, -2.6] },
    { label: 'Stair to the store', note: 'A few steps led to a room about 2 m wide. It held clay figures over half a metre high, coiled clay snakes and small tables. Its door had been walled up before the fire.', at: [-5.3, 1.8, -3.2] },
    { label: 'Oval hearth and painted wall', note: 'These belong to the room next door at Mycenae. Its painting showed women and a goddess or priestess. Only fields of colour are drawn here.', at: [2.9, 1.6, -2.7] },
    { label: 'Altar in the yard', note: 'A plastered block with a horseshoe-shaped hollow, blackened by fire. A squared stone stood by it. It may have served for killing animals, but this is a guess.', at: [2.2, 0.9, 3.7] },
    { label: 'No grand front', note: 'The rooms are the size of rooms in a house. Without the finds inside, nobody would take them for a shrine.', at: [0, 2.6, 1.6] },
  ],
  build(b) {
    const cut = b.cutaway, low = 0.75;
    // the terrace and the yard
    b.ashlar(14, F, 7.6, P.citadelStone, { at: [0, 0, -2.2], manner: 'rubble', only: ['+z', '+x', '-x'], stones: 70, top: tint(P.rendzinaSoil, 0.02), ...Q });
    bx(b, -6.9, 6.9, 0, 0.08, 1.6, 6, tint(P.rendzinaSoil, 0.06));
    // yard wall, broken by a gateway in front
    for (const [x, w] of [[-4.45, 5.1], [4.45, 5.1]]) b.ashlar(w, 1.25, 0.5, P.citadelStone, { at: [x, 0, 5.75], manner: 'rubble', stones: 40, ...Q });
    for (const s of [1, -1]) b.ashlar(0.5, 1.25, 3.9, P.citadelStone, { at: [s * 6.75, 0, 3.55], manner: 'rubble', stones: 26, ...Q });
    // three steps up to each door
    for (const x of [-3.4, 3]) for (let i = 0; i < 2; i++) bx(b, x - 0.8, x + 0.8, 0, F - (i + 1) * 0.17, 1.6 + i * 0.32, 1.92 + i * 0.32, tint(P.citadelStone, i * 0.04));

    // walls: west room, east room, store
    const h = WH, f = 0.9;
    const front = cut ? low : h;
    wall(b, 'x', 1.3, -6.7, 6.7, F, front, T, LIME, { foot: f, doors: [{ at: -3.4, w: 1.05, h: cut ? 9 : 2 }, { at: 3, w: 1.05, h: cut ? 9 : 2 }] });
    wall(b, 'x', -3.3, -6.7, 6.7, F, h, T, LIME, { foot: f, doors: [{ at: -5.5, w: 0.9, h: 1.7, sill: 0.8 }] });
    wall(b, 'z', -6.4, -3, 1, F, h, T, LIME, { foot: f });
    wall(b, 'z', -0.35, -3, 1, F, cut ? 1.5 : h, 0.5, LIME, { foot: f });
    wall(b, 'z', 6.4, -3, 1, F, cut ? low : h, T, LIME, { foot: f });
    const sh = 2.9;
    wall(b, 'x', -5.7, -6.7, -3.4, 0, cut ? 2.4 : F + sh, 0.55, LIME, { foot: 1.6 });
    for (const x of [-6.42, -3.68]) wall(b, 'z', x, -5.45, -3.6, 0, x > -5 && cut ? 1.9 : F + sh, 0.55, LIME, { foot: 1.6 });
    bx(b, -6.2, -3.9, 0, F + 0.8, -5.45, -3.6, tint(P.rendzinaSoil, 0.1));
    if (!cut) {
      for (const [x, w] of [[-3.38, 6.6], [3.18, 6.55]]) b.mudRoof(w, 4.95, P.mudPlasterLevant, { at: [x, F + h, -1], parapet: 0.12, only: ['+z'], spacing: 0.7, ...Q });
      b.mudRoof(3.3, 2.4, P.mudPlasterLevant, { at: [-5.05, F + sh, -4.72], parapet: 0.1, only: [], ...Q });
      for (const x of [-3.4, 3]) b.box(1.5, 0.16, 0.7, P.oakDark, { at: [x, F + 2, 1.3], ...Q });
      for (const x of [-3.4, 3]) b.box(1.05, 2, 0.05, 0x3d342c, { at: [x, F, 1.18], ...Q });
    }
    // floors of the rooms
    bx(b, -6.1, -0.6, F, F + 0.04, -3, 1, tint(LIME, -0.08));
    bx(b, -0.1, 6.1, F, F + 0.04, -3, 1, tint(LIME, -0.1));

    // ---- west room: dais, column bases, benches of uneven height, stair to the store
    b.box(1.5, 0.14, 1.1, tint(LIME, 0.03), { at: [-3.7, F + 0.04, -0.7], ...Q });
    for (const x of [-1.5]) for (const z of [-2.1, -0.8, 0.4]) {
      b.cyl(0.24, 0.1, P.citadelStone, { at: [x, F + 0.04, z], segs: 9, ...Q });
      b.cyl(0.13, cut ? 1.7 : WH - 0.1, P.frescoRed, { at: [x, F + 0.12, z], rTop: 0.15, segs: 8, ...Q });
    }
    ([[-4.4, 0.75, 0.55], [-3.5, 0.95, 0.8], [-2.6, 0.75, 0.45], [-1.8, 0.65, 0.65]] as const).forEach(([x, w, bh]) => b.box(w, bh, 0.7, tint(LIME, bh > 0.6 ? 0.02 : -0.03), { at: [x, F, -2.65], ...Q }));
    pot(b, [-3.5, F + 0.8, -2.65], 0.42, P.terracotta);
    pot(b, [-2.6, F + 0.45, -2.6], 0.24, tint(P.terracotta, 0.1));
    b.loose(() => {
      b.box(0.45, 0.32, 0.36, tint(P.terracotta, 0.06), { at: [-3.7, F + 0.18, -0.7], ...Q });
    });
    for (let i = 0; i < 4; i++) bx(b, -5.95, -5.05, F, F + 0.2 * (i + 1), -1.8 - i * 0.3, -3, tint(P.citadelStone, i % 2 ? 0.05 : 0));
    for (const [x, z, s] of [[-5.7, -5, 0.5], [-5, -5.1, 0.38], [-4.4, -4.9, 0.45], [-4.4, -4.2, 0.3]]) pot(b, [x, F + 0.8, z], s, tint(P.terracotta, s - 0.4));

    // ---- east room: oval hearth, high bench, painted wall
    b.group({ at: [2.6, F + 0.04, -0.6], scale: [1.35, 1, 0.8] }, () => {
      b.cyl(0.72, 0.13, tint(LIME, -0.05), { segs: 14, ...Q });
      b.cyl(0.52, 0.02, ASH, { at: [0, 0.13, 0], segs: 14, ...Q });
    });
    b.box(1.6, 1, 0.75, tint(LIME, -0.02), { at: [4.9, F, -2.62], ...Q });
    pot(b, [4.6, F + 1, -2.6], 0.34, tint(P.terracotta, 0.06));
    b.loose(() => {
      b.lathe([[0.16, 0], [0.2, 0.05], [0.07, 0.12], [0.2, 0.2]], tint(P.terracotta, -0.06), { at: [5.2, F + 1, -2.55], segs: 8, ...Q });
    });
    const wz = -2.98;
    b.panel(3.7, 0.4, P.frescoRed, { at: [2.1, F + 0.3, wz], ...Q });
    ([[0.95, P.frescoOchre], [2.15, P.egyptianBlue], [3.35, P.frescoOchre]] as const).forEach(([x, c]) => b.panel(1.12, 1.15, c, { at: [x, F + 0.78, wz], ...Q }));
    b.panel(3.7, 0.12, P.limewash, { at: [2.1, F + 2, wz], depth: 0.07, ...Q });
    b.panel(3.7, 0.18, P.frescoRed, { at: [2.1, F + 2.14, wz], ...Q });

    // ---- the yard: altar with a burnt hollow, a squared stone, ash and bones
    b.box(1.5, 0.75, 1.3, tint(LIME, -0.02), { at: [2.2, 0.08, 3.7], ...Q });
    b.lathe([[0.3, 0], [0.48, 0], [0.48, 0.16], [0.3, 0.16], [0.3, 0]], LIME, { at: [2.2, 0.83, 3.7], start: 0.7, sweep: 4.9, segs: 12, ...Q });
    b.cyl(0.3, 0.03, 0x55504a, { at: [2.2, 0.83, 3.7], segs: 10, ...Q });
    b.box(0.95, 0.5, 0.6, P.citadelStone, { at: [3.9, 0.08, 3.6], rotY: 0.12, ...Q });
    b.cyl(0.85, 0.05, ASH, { at: [-4.6, 0.08, 4.1], segs: 11, ...Q });
    b.cyl(0.62, 0.42, tint(P.citadelStone, 0.05), { at: [-4.6, 0.08, 4.1], segs: 11, ...Q });
    b.cyl(0.5, 0.04, ASH, { at: [-4.6, 0.5, 4.1], segs: 11, ...Q });
    pot(b, [-2.2, 0.08, 2.4], 0.6, P.terracotta);
    pot(b, [-1.6, 0.08, 2.2], 0.45, tint(P.terracotta, 0.08));
  },
};
export default def;
