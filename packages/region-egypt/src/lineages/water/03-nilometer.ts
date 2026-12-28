import { P, datePalm, mix, tint, type BuildingDef } from '@ah/kit';
import { Bag, WATER, WELL_D, WELL_W, boxes, channel, cubits, digRect, floor, oxWheel, patch, pot, reeds, shaft, sheet, type Bx, type Rect } from './shared';

/*
 * Stands alone, 18 x 24, its back (-Z) on the temple's canal, its gate at +Z.
 * Dug: the canal 2.4 m (x -9 to 9, z -12 to -4.6, open at both ends); the stair and well chamber 2.6 m
 * (x 1.2 to 7.6, z -7 to 4.4); the ox-wheel's well 2.6 m (x -7.9 to -0.7, z -4.9 to 0.3).
 */
const T0 = 0.6; // the stone terrace
const QZ = -6.4; // the face of the quay wall
const SX = 4.4, SW = 0.95; // the stair: its middle and half its width
const SLOT: Rect = [SX - SW, SX + SW, -5.0, 4.4];
const NT = 20, RISE = 3.0 / NT, RUN = 0.34;
const OX = -4.3, OZ = 3.0;
const WELL: Rect = [OX - WELL_W / 2, OX + WELL_W / 2, OZ - 5.3 - WELL_D / 2, OZ - 5.3 + WELL_D / 2];

export const nilometer: BuildingDef = {
  id: 'nilometer',
  name: 'Nilometer',
  style: 'Ptolemaic temple building',
  date: 'c. 250 BC',
  summary:
    'A stair to the river, made to measure it. Twenty steps go down between stone walls to a chamber where the water stands at the same level as in the Nile, and lines cut in the wall count its height in cubits of about half a metre. ' +
    'Priests watched the flood rise here day by day. A low one meant hunger, a very high one broken dikes, and officials used the height to judge the harvest and the tax. ' +
    'Beside it turns something new, an ox-wheel that lifts water in a chain of pots; the earliest evidence for it in Egypt is usually put in the third century BC. The flood was read on scales like this until 1964, when the river began to be held back at Aswan. Since then there has been no flood to measure.',
  materials: ['sandstone blocks', 'mud brick', 'lime plaster', 'palm wood and clay pots'],
  modelledOn:
    'The plan follows the long stair on Elephantine at Aswan, which was rebuilt under the Romans and given a new scale in 1870, here much shorter. Temple nilometers with stairs or wells also survive at Edfu, Dendera and Kom Ombo. The small gate and the ox-wheel beside it are supplied.',
  revisions: [
    { year: 100, note: 'About AD 100, under Roman rule, a second and lower stair is built down the face of the quay for the months when the river is low, and new marks are cut on plastered panels. On Elephantine too the scales are of Roman date.' },
  ],
  lookFor: [
    { label: 'Measuring stair', note: 'Twenty steps between two walls. As the river rises it climbs the stair, and each step it covers can be counted.', at: [4.4, -0.2, 0.6] },
    { label: 'Cubit scale', note: 'Long and short lines cut in the wall beside the steps. A cubit is about 52 cm, divided into palms and fingers.', at: [3.5, 0.3, -2.4] },
    { label: 'Gate', note: 'A single stone doorway with leaning walls, a roll and a hollow cornice, like a very small temple. It stands over the head of the stair.', at: [4.4, 4.0, 6.8] },
    { label: 'Well chamber', note: 'A culvert through the quay joins it to the canal, so the water inside is calm enough to read.', at: [4.4, -1.0, -4.0] },
    { label: 'Ox-wheel', note: 'An ox walks in a circle and turns a flat wheel, whose pegs drive an upright one hung with pots. It fills the plastered basin.', at: [-4.3, 2.2, 3.0] },
  ],
  build(b) {
    const st = P.silsilaSandstone, dk = P.silsilaSandstoneDark;
    b.trench(-9, 9, -12, QZ + 1.8, 2.4, { slope: 2, color: P.floodSilt });
    digRect(b, [SLOT[0] - 2.25, SLOT[1] + 2.25, QZ - 0.6, SLOT[3]], 2.6);
    digRect(b, [WELL[0] - 2.1, WELL[1] + 2.1, WELL[2] - 2, WELL[3] + 2], 2.6);
    sheet(b, [-9, 9, -11.3, QZ], WATER);

    // ---- the quay wall and the terrace behind it
    b.batterWall(18, 3.2, 1.0, st, { at: [0, -2.6, QZ + 0.42], batter: { front: 0, back: 0.06, side: 0 }, courses: 0.62, jitter: false });
    boxes(b, [[0, T0 - 0.02, QZ + 0.42, 18, 0.22, 0.85]], tint(st, 0.04), { jitter: false });
    floor(b, [-9, 9, QZ + 0.6, 8.6], T0, 0.75, tint(st, -0.02), [SLOT, WELL]);
    b.deck(3.6, 15, T0, { at: [7.2, 0, 1.1] });
    b.deck(12.4, 15, T0, { at: [-2.8, 0, 1.1] });
    b.stairs(2.2, T0, 0.9, 3, dk, { at: [SX, 0, 9.05] });
    // pavement joints: a few long lines
    const J: Bx[] = [];
    for (const x of [7.6, 1.6, -1.0, -7.8]) J.push([x, T0, 1.4, 0.05, 0.015, 14]);
    for (const z of [-3.6, -0.4, 5.6, 7.2]) J.push([8, T0, z, 1.9, 0.015, 0.05], [1.4, T0, z, 3, 0.015, 0.05]);
    boxes(b, J, dk, { jitter: false });

    // ---- the stair: twenty steps from the gate down to the chamber
    shaft(b, SLOT, -2.7, T0 + 0.02, tint(st, -0.03));
    const S: Bx[] = [];
    const z0 = SLOT[3] - 0.1;
    for (let i = 1; i <= NT; i++) S.push([SX, -2.7, z0 - (i - 0.5) * RUN, SW * 2, T0 - i * RISE + 2.7, RUN]);
    boxes(b, S, tint(st, 0.02), { jitter: false });
    const zb = z0 - NT * RUN;
    boxes(b, [[SX, -2.75, (zb + SLOT[2]) / 2, SW * 2, 0.35, zb - SLOT[2]]], dk, { jitter: false });
    // the water stands in the chamber and on the lowest steps: 12 steps down is y = -1.2
    sheet(b, [SLOT[0], SLOT[1], SLOT[2], z0 - 12 * RUN], WATER, mix(P.nileWater, P.nileFlood, 0.2));
    // the culvert mouth, seen in the back wall of the chamber and on the canal
    boxes(b, [[SX, -2.4, SLOT[2] + 0.05, 0.9, 1.75, 0.06], [SX, -2.4, QZ - 0.1, 0.9, 1.75, 0.06]], tint(dk, -0.38), { jitter: false });
    boxes(b, [[SX, -0.65, QZ - 0.14, 1.6, 0.34, 0.14]], tint(st, 0.05), { jitter: false });
    // parapets either side, and slabs still roofing the chamber end
    for (const s of [1, -1]) {
      b.box(0.4, 0.42, 8.6, tint(st, 0.02), { at: [SX + s * (SW + 0.2), T0, 0.0], jitter: false });
      b.box(0.5, 0.1, 8.7, tint(st, 0.07), { at: [SX + s * (SW + 0.2), T0 + 0.42, 0.0], jitter: false });
      b.collider(0.5, 9.5, { at: [SX + s * (SW + 0.2), 0, 0] });
    }
    b.collider(2.3, 0.4, { at: [SX, 0, -5.0] });
    b.box(2.9, 0.52, 0.4, tint(st, 0.02), { at: [SX, T0, SLOT[2] - 0.2], jitter: false });
    // the scale: cut lines, inked red as masons' marks were
    const ink = tint(dk, -0.3);
    for (const s of [1, -1] as const) {
      cubits(b, SX - s * SW, s, -4.6, -1.15, T0 + 0.35, 0.62, ink, 0.17);
      cubits(b, SX - s * SW, s, -2.5, -0.85, T0 + 0.35, 0.5, ink, 0.17);
      cubits(b, SX - s * SW, s, -0.2, -0.3, T0 + 0.35, 0.4, ink, 0.17);
    }

    // ---- the gate over the head of the stair
    b.batterWall(3.5, 3.0, 2.5, st, {
      at: [SX, T0, 5.6], batter: 0.07, torus: true, cavetto: 0.55, leaves: [P.egyptianBlue, st, P.reliefRed, st], jitter: false,
      door: { w: 1.15, h: 2.1, through: true, cavetto: false, disc: true }, bands: [{ y: 0.1, h: 0.3, color: dk }],
    });
    b.sym((s) => b.collider(1.1, 2.4, { at: [SX + s * 1.15, 0, 5.6] }));
    const lamp = SX + 0.95;
    b.box(0.16, 0.12, 0.16, P.windowLit, { at: [lamp, T0 + 1.5, 6.86], jitter: false });
    b.box(0.3, 0.08, 0.3, dk, { at: [lamp, T0 + 1.42, 6.86], jitter: false });
    b.light([SX, T0, 7.6], 3.2, 0xffa850);

    // ---- the ox-wheel, its well, a trough and the plastered basin
    shaft(b, WELL, -2.7, T0 + 0.02, P.mudBrickEgypt);
    sheet(b, WELL, WATER);
    const k = 0.32;
    boxes(b, [[OX, T0, WELL[2] - k / 2, WELL_W + 2 * k, 0.42, k], [WELL[0] - k / 2, T0, (WELL[2] + WELL[3]) / 2, k, 0.42, WELL_D], [WELL[1] + k / 2, T0, (WELL[2] + WELL[3]) / 2, k, 0.42, WELL_D]], P.mudBrickEgypt, { jitter: false });
    oxWheel(b, [OX, T0, OZ], Math.PI);
    b.collider(8.4, 8.4, { at: [OX, 0, OZ] });
    b.collider(3.4, 1.9, { at: [OX, 0, OZ - 5.3] });
    // the pots tip into a plank trough beside the wheel; it runs to a channel along the edge
    boxes(b, [[OX + 1.2, T0 + 1.02, WELL[2] - 0.02, 2.9, 0.07, 0.42], [OX + 1.2, T0 + 1.05, WELL[2] - 0.24, 2.9, 0.22, 0.05], [OX + 1.2, T0 + 1.05, WELL[2] + 0.2, 2.9, 0.22, 0.05]], P.palmLog, { jitter: false });
    b.box(2.7, 0.03, 0.36, P.nileWater, { at: [OX + 1.2, T0 + 1.14, WELL[2] - 0.02], mat: 'glass', jitter: false });
    b.group({ at: [0, T0, 0] }, () => channel(b, [[OX + 2.75, WELL[2] - 0.02], [1.2, WELL[2] - 0.02], [1.2, 7.4], [-1.2, 7.4]], 0.34, 0.95, P.mudPlasterNile, { y1: 0.66, batter: 0.02, lip: 0.18 }));
    const bz = 8.35 + 1.6;
    // the basin stands in front of the terrace, a step lower
    boxes(b, [[-4.0, 0, bz - 1.55, 6.8, 0.95, 0.35], [-4.0, 0, bz + 1.35, 6.8, 0.95, 0.35], [-0.78, 0, bz - 0.1, 0.35, 0.95, 2.6], [-7.22, 0, bz - 0.1, 0.35, 0.95, 2.6]], tint(P.limewashNile, -0.04), { jitter: false });
    sheet(b, [-7.1, -0.9, bz - 1.4, bz + 1.2], 0.72, mix(P.nileWater, P.faienceBlue, 0.3));
    b.collider(6.9, 3.2, { at: [-4, 0, bz - 0.1] });
    boxes(b, [[-1.4, T0 + 0.5, 7.9, 0.5, 0.1, 1.2]], P.palmLog, { jitter: false });
    for (const [x, z] of [[1.4, 9.4], [2.0, 9.9], [1.3, 10.1]] as const) pot(b, 0.26, [x, 0, z]);
    patch(b, [-0.2, 9, 8.6, 11.9], 0.04, tint(P.mudBrickPale, 0.02));
    datePalm(b, 7.5, [0.6, 0, 11.0], { seed: 2 });
    for (const [x, z] of [[-6.4, -11.2], [-1.0, -11.3], [3.4, -11.2], [7.6, -11.3]] as const) reeds(b, x, z, 8);

    // ================= revision: AD 100, the lower stair on the quay and new plastered scales
    if (b.since(100)) {
      const L: Bx[] = [], n = 14, x0 = -4.2;
      for (let i = 0; i < n; i++) L.push([x0 + (i + 0.5) * 0.46, -2.55, QZ - 0.68, 0.46, 2.55 + T0 - 0.1 - i * 0.2, 1.1]);
      L.push([x0 - 0.55, -2.55, QZ - 0.68, 1.1, 2.55 + T0, 1.1], [x0 + n * 0.46 + 0.8, -2.55, QZ - 0.68, 1.6, 0.35 + 1.15, 1.1]);
      boxes(b, L, tint(st, 0.05), { jitter: false });
      // a gap in the coping's line where one steps down, marked by two low posts
      boxes(b, [[x0 - 1.0, T0, QZ + 0.1, 0.4, 1.0, 0.4], [x0 + 0.1, T0, QZ + 0.1, 0.4, 1.0, 0.4]], P.gypsumWhite, { jitter: false });
      const pl: Bx[] = [], M = new Bag();
      for (const x of [x0 - 2.2, x0 + 9.9]) {
        pl.push([x, -1.6, QZ - 0.1, 1.0, 2.1, 0.08]);
        for (let i = 0; i < 9; i++) { const w = i % 4 ? 0.4 : 0.8, y = -1.05 + i * 0.17; M.quad([x + 0.4, y, QZ - 0.16], [x + 0.4 - w, y, QZ - 0.16], [x + 0.4 - w, y + 0.05, QZ - 0.16], [x + 0.4, y + 0.05, QZ - 0.16]); }
      }
      for (const s of [1, -1] as const) pl.push([SX - s * (SW - 0.03), -1.1, -3.55, 0.05, T0 + 1.45, 0.75]);
      boxes(b, pl, P.gypsumWhite, { jitter: false });
      M.put(b, P.reliefRed, { jitter: false });
      for (const s of [1, -1] as const) cubits(b, SX - s * (SW - 0.06), s, -3.85, -1.05, T0 + 0.35, 0.55, P.reliefRed, 0.17);
    }
  },
};
