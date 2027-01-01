import { P, tint, type BuildingDef } from '@ah/kit';
import { ASH, Q, SHADE, bx, pot } from './shared';

/*
 * House 8 x 6 m, front to +Z, the round end at the back; with the altar and pits in front, 8 x 13 m.
 * The house runs from z = -6 to 2, the altar lies at z = 5.
 */
const R = 3, ZA = -3, ZF = 0.7, ZP = 2, WT = 0.45, WH = 2.3, FOOT = 0.4;

const def: BuildingDef = {
  id: 'apsidal-temple',
  name: 'House of the goddess',
  style: 'Geometric',
  date: 'c. 800 BC',
  summary:
    'Nearly four centuries after the palaces a god is given a house again. It is a house like other houses: one room with a rounded back, walls of mud brick and a steep thatch. People did not gather inside. They met at the open altar in front, where animals and cakes were offered, and later buried the gifts in pits.',
  materials: ['Mud brick', 'Pebble and field stone footing', 'Timber posts', 'Thatch'],
  modelledOn:
    'The early building of Hera Akraia at Perachora, about 8 by 6 m, put between the late ninth and the middle of the eighth century BC (dug by Humfry Payne for the British School, 1930 to 1933). Only low walls were found. Porch, roof and opening are completed from small clay models of houses found there and at the Argive Heraion. Payne called it the first temple of Hera; its early date has been questioned since.',
  lookFor: [
    { label: 'Rounded back', note: 'A curved end was common in houses of the time. It needs no corners, and thatch runs round it well.', at: [0, 2.2, -5.9] },
    { label: 'Porch on paired posts', note: 'The clay models show two thin posts at each side of the door. This is the seed of the later temple porch. At Perachora itself no posts are known.', at: [2.2, 1.8, 2] },
    { label: 'Steep thatch', note: 'Straw must lie steep to shed rain. Roofs grew flatter only when clay tiles came, over a century later. The slope is taken from the models.', at: [-1.8, 4.6, 0.5] },
    { label: 'Opening over the door', note: 'A small square hole in the gable let out smoke and gave a little light. One of the clay models has it.', at: [0, 3.6, 0.75] },
    { label: 'Ash altar', note: 'The altar was the real place of worship. Here it is a low heap of ash inside a ring of stones. Its form is assumed.', at: [0, 0.7, 5] },
  ],
  build(b) {
    const cut = b.cutaway, mb = P.mudbrick, stone = P.rubble;
    // the footing of pebbles and stones, and the floor
    const rim = (r: number) => [[r - WT - 0.12, 0], [r + 0.06, 0], [r + 0.06, FOOT], [r - WT - 0.12, FOOT]] as [number, number][];
    b.lathe(rim(R), stone, { at: [0, 0, ZA], start: Math.PI / 2, sweep: Math.PI, segs: 14, ...Q });
    for (const s of [1, -1]) {
      bx(b, s * (R - WT - 0.12), s * (R + 0.06), 0, FOOT, ZA, ZF, stone);
      b.ashlar(ZF - ZA, FOOT, 0, stone, { at: [s * (R + 0.065), 0, (ZA + ZF) / 2], facing: s > 0 ? '+x' : '-x', manner: 'rubble', stones: 26, seed: 3 + s, ...Q });
    }
    bx(b, -R + 0.1, R - 0.1, 0, 0.12, ZA, ZP, tint(P.rendzinaSoil, 0.04));
    b.cyl(R - 0.2, 0.12, tint(P.rendzinaSoil, 0.04), { at: [0, 0, ZA], segs: 18, ...Q });
    // mud-brick walls: the round end, the sides (the +X one cut down to look in), and the front with the door
    b.lathe([[R - WT, FOOT], [R, FOOT], [R, WH], [R - WT, WH], [R - WT, FOOT]], mb, { at: [0, 0, ZA], start: cut ? Math.PI : Math.PI / 2, sweep: cut ? Math.PI / 2 : Math.PI, segs: cut ? 7 : 14, ...Q });
    if (cut) b.lathe([[R - WT, FOOT], [R, FOOT], [R, 0.95], [R - WT, 0.95], [R - WT, FOOT]], mb, { at: [0, 0, ZA], start: Math.PI / 2, sweep: Math.PI / 2, segs: 7, ...Q });
    bx(b, -R, -R + WT, FOOT, WH, ZA, ZF, mb);
    bx(b, R - WT, R, FOOT, cut ? 0.95 : WH, ZA, ZF, mb);
    const D = 0.62, DH = 1.95, pk = 6.1, slope = (pk - WH) / R;
    // the front wall rises into the gable, with a square hole over the door
    b.extrude([[-R, 0.05], [-D, 0.05], [-D, DH], [D, DH], [D, 0.05], [R, 0.05], [R, WH], [0, pk - 0.15], [-R, WH]], WT, mb, { at: [0, 0, ZF - WT / 2], holes: [[[-0.32, 3.2], [0.32, 3.2], [0.32, 3.8], [-0.32, 3.8]]], ...Q });
    for (const s of [1, -1]) b.box(0.16, DH - 0.05, 0.55, P.oak, { at: [s * (D + 0.02), 0.05, ZF - WT / 2], ...Q });
    b.box(1.9, 0.18, 0.6, P.oak, { at: [0, DH, ZF - WT / 2], ...Q });
    b.box(0.92, 0.1, 0.55, P.oak, { at: [0, 3.1, ZF - WT / 2], ...Q });
    b.box(0.92, 0.1, 0.55, P.oak, { at: [0, 3.8, ZF - WT / 2], ...Q });
    b.box(0.64, 0.62, 0.04, SHADE, { at: [0, 3.19, ZF - WT + 0.04], ...Q });
    b.group({ at: [-D, 0.12, ZF - WT], rotY: 1.9 }, () => b.box(1.15, 1.8, 0.07, P.oakDark, { at: [-0.58, 0, 0], ...Q }));
    // the porch: two pairs of thin posts, a cross beam, a flat ceiling of poles
    for (const s of [1, -1]) for (const x of [1.95, 2.5]) {
      b.cyl(0.19, 0.12, P.citadelStone, { at: [s * x, 0.1, ZP - 0.2], segs: 8, ...Q });
      b.cyl(0.1, WH - 0.3, P.oak, { at: [s * x, 0.2, ZP - 0.2], rTop: 0.085, segs: 8, ...Q });
    }
    b.box(R * 2 + 0.2, 0.2, 0.22, P.oakDark, { at: [0, WH - 0.1, ZP - 0.2], ...Q });
    for (const s of [1, -1]) b.box(0.18, 0.18, ZP - ZF + 0.2, P.oakDark, { at: [s * (R - 0.25), WH - 0.1, (ZP + ZF) / 2 - 0.1], ...Q });
    for (let i = 0; i < 7; i++) b.box(0.11, 0.11, ZP - ZF + 0.15, P.oak, { at: [-2.1 + i * 0.7, WH + 0.1, (ZP + ZF) / 2], ...Q });
    // the thatch, 0.4 m thick; opened, the +X half is left off and shows the rafters
    const e = 0.55, X = R + e, y0 = WH - e * slope, th = 0.62;
    const half: [number, number][] = [[-X, y0], [0, pk], [0, pk + th], [-X - 0.12, y0 + 0.3]];
    const z0 = ZA, z1 = ZP + 0.35, straw = P.thatch;
    b.extrude(half, z1 - z0, straw, { at: [0, 0, (z0 + z1) / 2], ...Q });
    if (!cut) b.extrude(half.map(([x, y]) => [-x, y] as [number, number]).reverse(), z1 - z0, tint(straw, -0.02), { at: [0, 0, (z0 + z1) / 2], ...Q });
    b.lathe([[X, y0], [X + 0.12, y0 + 0.3], [0.01, pk + th]], straw, { at: [0, 0, ZA], start: cut ? Math.PI : Math.PI / 2, sweep: cut ? Math.PI / 2 : Math.PI, segs: cut ? 7 : 14, ...Q });
    b.lathe([[0.01, pk], [X, y0]], tint(straw, -0.12), { at: [0, 0, ZA], start: cut ? Math.PI : Math.PI / 2, sweep: cut ? Math.PI / 2 : Math.PI, segs: cut ? 7 : 14, ...Q });
    b.box(0.5, 0.2, z1 - z0 + 0.1, tint(straw, -0.12), { at: [0, pk + th - 0.12, (z0 + z1) / 2], ...Q });
    for (let i = 0; i < 4; i++) b.beam([-0.42, pk + th - 0.35, z0 + 0.6 + i * 1.4], [0.42, pk + th - 0.35, z0 + 0.6 + i * 1.4], 0.1, 0.5, P.oakDark, Q);
    if (cut) {
      b.box(0.18, 0.2, z1 - z0 - 0.3, P.oak, { at: [0, pk - 0.25, (z0 + z1) / 2 - 0.1], ...Q });
      for (let i = 0; i < 6; i++) { const z = ZA + i * 1; b.beam([R + 0.35, WH - 0.35 * slope + 0.05, z], [0, pk - 0.1, z], 0.1, 0.12, P.oak, Q); }
      for (let i = 1; i < 4; i++) { const a = Math.PI / 2 + (i * Math.PI) / 8; b.beam([Math.sin(a) * (R + 0.3), WH - 0.3 * slope, ZA + Math.cos(a) * (R + 0.3)], [0, pk - 0.15, ZA], 0.1, 0.12, P.oak, Q); }
      b.box(0.12, 0.14, ZF - ZA, P.oakDark, { at: [R - WT / 2, 0.95, (ZF + ZA) / 2], ...Q });
      for (const z of [ZA + 0.1, ZA + 1.8]) b.box(0.14, WH - 0.95, 0.14, P.oak, { at: [R - WT / 2, 0.95, z], ...Q });
    }
    // inside: a stone base with a draped block, a bench of gifts, a small hearth
    b.box(0.8, 0.45, 0.6, P.citadelStone, { at: [0, 0.12, ZA - 1.6], ...Q });
    b.loose(() => {
      b.box(0.4, 0.75, 0.34, P.frescoRed, { at: [0, 0.57, ZA - 1.6], ...Q });
    });
    b.box(0.5, 0.36, 2.2, tint(mb, 0.05), { at: [-R + WT + 0.27, 0.12, ZA + 1.5], ...Q });
    for (let i = 0; i < 4; i++) pot(b, [-R + WT + 0.27, 0.48, ZA + 0.7 + i * 0.52], 0.24 + (i % 2) * 0.1, tint(P.terracotta, (i % 3) * 0.05));
    b.cyl(0.42, 0.08, P.rubble, { at: [0.3, 0.12, ZA + 0.7], segs: 10, ...Q });
    b.cyl(0.3, 0.03, ASH, { at: [0.3, 0.2, ZA + 0.7], segs: 10, ...Q });

    // ---- the altar: ash in a ring of stones; two offering pits, one filled in, one with broken cups
    b.cyl(1.35, 0.55, ASH, { at: [0, 0, 5], rTop: 0.85, segs: 13, ...Q });
    b.cyl(0.5, 0.08, 0x55504a, { at: [0.1, 0.55, 5], segs: 9, ...Q });
    for (let i = 0; i < 13; i++) { const a = (i / 13) * Math.PI * 2; b.box(0.55, 0.3 + (i % 3) * 0.05, 0.36, tint(P.citadelStone, ((i % 4) - 1.5) * 0.03), { at: [Math.sin(a) * 1.42, 0, 5 + Math.cos(a) * 1.42], rotY: a, ...Q }); }
    b.cyl(0.6, 0.05, tint(P.rendzinaSoil, -0.08), { at: [-3.1, 0, 4.4], segs: 10, ...Q });
    b.cyl(0.6, 0.12, tint(P.rendzinaSoil, 0.04), { at: [3, 0, 5.6], rTop: 0.35, segs: 10, ...Q });
    for (const [x, z, s] of [[-3.3, 4.3, 0.2], [-2.9, 4.6, 0.16], [-3, 4.2, 0.22], [-1.9, 3.1, 0.3]]) pot(b, [x, 0.04, z], s, tint(P.terracotta, 0.05));
    b.collider(6.2, 7.4, { at: [0, 0, -2.5] }).collider(2.8, 2.8, { at: [0, 0, 5] });
  },
};
export default def;
