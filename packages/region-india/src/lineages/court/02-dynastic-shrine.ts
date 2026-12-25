import { P, mix, neem, tint, type BuildingDef } from '@ah/kit';
import { compound, torch, yard, EARTH } from './shared';

/*
 * After the plan published from the excavation of 1911 and 1912 (Rosenfield 1967, text figure 16): a shrine
 * about 30 x 18 m on a paved plinth, two rounded walls at one end propped by rows of closed cells, and an
 * entrance with a stair or ramp at the other. Walls, roofs, verandas and porch are conjecture.
 * The long axis ran north-west to south-east with the entrance on the south-east.
 */
const PL = 1.1; // the plinth
const W = 18;
const Z0 = -20.4;
const Z1 = 10.1;
const RZ = -12.2; // centre of the round chamber
const R1 = 5.7; // outer wall
const R2 = 3.3; // inner wall
const H1 = 4.0;
const H2 = 6.6;

export const dynasticShrine: BuildingDef = {
  id: 'dynastic-shrine',
  name: 'Shrine of the Kushan kings',
  style: 'Kushan dynastic shrine (devakula)',
  date: 'c. AD 110',
  summary:
    'A sanctuary where statues of the Kushan kings stood, on the far bank of the river some nine miles (14 km) from the city. Inscriptions found there call it a devakula, a house of the gods, and say that it was restored under Huvishka, in the second century, by a general. ' +
    'What was dug up in 1911 and 1912 is a plan: a brick plinth, a round chamber at one end made of two walls one inside the other, an entrance at the other, and rooms near by. The walls had been robbed for bricks. ' +
    'Everything here above the height of a man, the tiled cones, the verandas and the porch, is conjecture. The pedestals are shown empty: the statues, of a seated king, of Kanishka in his heavy boots and of others, lay broken when they were found and are now in the Mathura museum.',
  materials: ['large baked bricks', 'mud and lime plaster', 'red spotted sandstone for pillars and pedestals', 'timber', 'clay roof tiles'],
  lookFor: [
    { label: 'Round chamber', note: 'Two rounded walls, one inside the other, were found at the north-west end. Their heavy footings suggest that they stood taller than the rest. How they were roofed is not known: the tiled cones are a guess.', at: [2.6, 8.1, -9.9] },
    { label: 'Closed cells', note: 'Rows of small brick boxes with no doors prop the round walls on three sides. They seem to have been only structure.', at: [6.9, 3.2, -11] },
    { label: 'Empty pedestals', note: 'Where each statue stood is not known, except perhaps for one: the lower half of a seated king was found in a niche of the round wall, on the main axis.', at: [2.4, 2.2, -1.2] },
    { label: 'Brick plinth', note: 'The whole shrine, 100 feet by 59 (about 30 by 18 m), stood on a platform paved with flat bricks. A few are still in the ground.', at: [9.05, 0.7, 3] },
    { label: 'Entrance and steps', note: 'Traces of a stair or ramp, between two more blocks of closed cells, were found at the south-east end. The pillared porch is drawn from other buildings of the time.', at: [0, 4.9, 11.2] },
  ],
  modelledOn:
    'The shrine at Tokri Tila, near the village of Mat, dug by Pandit Radha Krishna in 1911 and 1912. The outline, the round walls, the closed cells and the entrance follow the excavated plan; the rest is generic. A great brick tank of the same age lay about 180 m to the south-west and is not shown. The nearest relation is the hill temple at Surkh Kotal in Afghanistan, where Kushan royal statues were also found',
  influences: ['hellenistic-gandhara'],
  build(b) {
    const brick = b.pick([P.kushanBrick, tint(P.kushanBrick, 0.02)]);
    const plaster = mix(P.limewashOld, P.gobarPlaster, 0.3);
    const stone = P.mathuraSpotted;
    const tile = tint(P.khaprail, 0.02);
    const wood = P.bark;
    const cz = (Z0 + Z1) / 2;

    // ---- the plinth, in courses, and the steps
    b.box(W + 0.7, 0.35, Z1 - Z0 + 0.7, tint(brick, -0.05), { at: [0, 0, cz] });
    b.box(W, PL - 0.05, Z1 - Z0, brick, { at: [0, 0, cz] });
    b.box(W + 0.24, 0.16, Z1 - Z0 + 0.24, tint(brick, 0.05), { at: [0, PL - 0.16, cz] });
    b.box(W - 0.1, 0.05, Z1 - Z0 - 0.1, tint(brick, 0.09), { at: [0, PL, cz], jitter: false });
    b.deck(W, Z1 - Z0, PL + 0.05, { at: [0, 0, cz] });
    b.stairs(4, PL, 2.4, 6, tint(brick, 0.03), { at: [0, 0, Z1 + 1.3] });
    b.sym((s) => b.box(0.7, PL + 0.1, 2.5, brick, { at: [s * 2.35, 0, Z1 + 1.35] }));
    const F = PL + 0.05;

    // ---- the round chamber: an outer wall with a door gap, an inner drum rising above it
    const gap = 0.27; // half-angle of the door in the outer wall
    const ring = (r: number, t: number, h: number, g: number, color: number, y = F) =>
      b.lathe([[r - t, 0], [r, 0], [r, h], [r - t, h], [r - t, 0]], color, { at: [0, y, RZ], start: g, sweep: Math.PI * 2 - g * 2, segs: 28 });
    ring(R1, 0.8, H1, gap, plaster);
    ring(R1 + 0.06, 0.1, 0.7, gap, brick);
    ring(R2, 0.7, H2, 0.3, plaster);
    b.lathe([[R2 - 0.7, 3.0], [R2, 3.0], [R2, H2], [R2 - 0.7, H2], [R2 - 0.7, 3]], plaster, { at: [0, F, RZ], start: -0.31, sweep: 0.62, segs: 4 });
    b.lathe([[R1 - 0.8, 3.0], [R1, 3.0], [R1, H1], [R1 - 0.8, H1], [R1 - 0.8, 3]], plaster, { at: [0, F, RZ], start: -0.28, sweep: 0.56, segs: 5 });
    // the door frame of red stone
    const dz = RZ + R1 * Math.cos(gap) + 0.12;
    b.sym((s) => b.box(0.36, 2.9, 0.6, stone, { at: [s * 1.38, F, dz] }));
    b.box(3.5, 0.42, 0.66, stone, { at: [0, F + 2.86, dz] });
    // small openings under the upper eave
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.39;
      b.panel(0.5, 0.65, 0x3a2c26, { at: [Math.sin(a) * R2 * 0.99, F + 5.55, RZ + Math.cos(a) * R2 * 0.99], facing: a, depth: 0.05 });
    }
    // the pedestal in the niche on the main axis, seen when the roofs are lifted off
    b.box(2.1, 0.7, 1.7, stone, { at: [0, F, RZ - 1.3] });

    // the roofs, cut open at the front right to show the two walls
    const open = b.cutaway;
    const start = open ? Math.PI * 0.62 : 0;
    const sweep = open ? Math.PI * 1.25 : Math.PI * 2;
    b.lathe([[R1 + 0.75, H1 - 0.22], [R1 + 0.75, H1 - 0.06], [R2 - 0.05, H1 + 1.25], [R2 - 0.05, H1 + 1.05], [R1 + 0.75, H1 - 0.22]], tile, { at: [0, F, RZ], segs: 28, start, sweep });
    b.lathe([[R2 + 0.75, H2 - 0.25], [R2 + 0.75, H2 - 0.08], [1.7, H2 + 1.55], [0.3, H2 + 2.75], [0, H2 + 2.8]], tint(tile, -0.02), { at: [0, F, RZ], segs: 24, start, sweep });
    // rings of lapped tile
    for (const k of [0.3, 0.62]) b.lathe([[R2 + 0.75 - k * 3, H2 + 0.02 + k * 1.72], [R2 + 0.85 - k * 3, H2 - 0.1 + k * 1.72], [R2 + 0.75 - k * 3, H2 - 0.14 + k * 1.72]], tint(tile, -0.07), { at: [0, F, RZ], segs: 24, start, sweep });
    if (!open) b.lathe([[0.34, 0], [0.5, 0.25], [0.16, 0.5], [0.24, 0.66], [0, 1.15]], P.terracotta, { at: [0, F + H2 + 2.72, RZ], segs: 8 });

    // ---- the closed cells that prop the round walls on three sides: low brick boxes with blind tops
    const cell = (x: number, z: number, w: number, d: number) => {
      b.box(w, 1.9, d, brick, { at: [x, F, z] });
      b.box(w + 0.1, 0.14, d + 0.1, tint(brick, 0.06), { at: [x, F + 1.9, z] });
    };
    b.sym((s) => {
      for (let i = 0; i < 6; i++) cell(s * 7.0, RZ - 5.4 + i * 1.95, 1.7, 1.75);
      cell(s * 5.15, RZ - 5.15, 1.7, 2.0);
    });
    for (const x of [-3.3, -1.1, 1.1, 3.3]) cell(x, RZ - 6.6, 2.0, 1.5);
    b.collider(R1 * 2, 1.6, { at: [0, 0, RZ - 5] });
    b.sym((s) => {
      b.collider(2.4, 12, { at: [s * 6.6, 0, RZ] });
      b.collider(1.6, 9, { at: [s * 4.6, 0, RZ] });
    });

    // ---- verandas on stone pillars down both sides of the court
    b.sym((s) => {
      const x0 = s * (W / 2 - 0.35);
      b.box(0.55, 3.3, 9.4, plaster, { at: [x0, F, -0.4] });
      b.box(0.61, 0.6, 9.46, brick, { at: [x0, F, -0.4] });
      b.bracketPillar(0.3, 2.75, stone, { at: [0, F, 0], xs: [s * 5.7], zs: [-4.8, -1.87, 1.07, 4.0], section: 'octagon', arms: 'z', reach: 0.55, low: true });
      b.box(0.3, 0.3, 9.5, wood, { at: [s * 5.7, F + 2.75, -0.4] });
      b.beam([s * 8.95, F + 3.75, -0.4], [s * 5.2, F + 2.95, -0.4], 9.8, 0.18, tile);
      b.beam([s * 8.75, F + 3.68, -0.4], [s * 9.25, F + 3.45, -0.4], 9.8, 0.18, tile);
      b.collider(0.6, 9.4, { at: [x0, 0, -0.4] });
    });

    // ---- pedestals in the court, left empty
    const pedestal = (x: number, z: number, w: number, h: number) => {
      b.box(w + 0.3, 0.2, w + 0.3, tint(stone, -0.03), { at: [x, F, z] });
      b.box(w, h, w, stone, { at: [x, F + 0.2, z] });
      b.box(w + 0.16, 0.14, w + 0.16, tint(stone, 0.05), { at: [x, F + 0.2 + h, z] });
      b.collider(w + 0.3, w + 0.3, { at: [x, 0, z] });
    };
    b.sym((s) => {
      pedestal(s * 2.4, -4.2, 1.2, 0.8);
      pedestal(s * 2.4, -1.2, 1.0, 0.65);
      pedestal(s * 2.4, 1.8, 1.0, 0.65);
    });

    // ---- the entrance: two blocks of closed cells with a pillared porch between and in front
    b.sym((s) => {
      b.box(5.6, 3.6, 4.0, plaster, { at: [s * 6.0, F, 7.6] });
      b.box(5.7, 0.7, 4.1, brick, { at: [s * 6.0, F, 7.6] });
      b.box(6.0, 0.25, 4.4, tint(plaster, -0.05), { at: [s * 6.0, F + 3.6, 7.6] });
      b.box(5.8, 0.45, 0.3, plaster, { at: [s * 6.0, F + 3.85, 9.5] });
      // blind niches, plain
      for (const x of [4.6, 7.2]) {
        b.panel(1.2, 1.7, tint(plaster, 0.05), { at: [s * x, F + 1.1, 9.6], depth: 0.06 });
        b.panel(0.84, 1.36, tint(plaster, -0.12), { at: [s * x, F + 1.18, 9.6], depth: 0.08 });
      }
      b.collider(5.6, 4, { at: [s * 6.0, 0, 7.6] });
    });
    b.bracketPillar(0.36, 3.2, stone, { at: [0, F, 0], xs: [-2.6, -1.35, 1.35, 2.6], zs: [9.7], section: 'octagon', reach: 0.6 });
    b.bracketPillar(0.34, 3.2, stone, { at: [0, F, 0], xs: [-2.6, 2.6], zs: [5.9], section: 'octagon', low: true, reach: 0.6 });
    for (const z of [9.7, 5.9]) b.box(6.2, 0.36, 0.36, stone, { at: [0, F + 3.2, z] });
    b.box(6.9, 0.26, 5.3, tint(stone, 0.04), { at: [0, F + 3.56, 7.9] });
    // a wagon roof with the horseshoe gable of the reliefs
    b.vault(5.6, 5.4, tile, { at: [0, F + 3.82, 7.9], squash: 0.72, segs: 12 });
    b.vault(4.7, 5.5, mix(plaster, wood, 0.25), { at: [0, F + 3.82, 7.9], squash: 0.7, segs: 12 });
    b.panel(1.9, 1.35, tint(wood, -0.1), { at: [0, F + 3.84, 10.65], shape: 'round', depth: 0.06 });
    b.sym((s) => b.box(0.16, 1.2, 0.1, stone, { at: [s * 0.32, F + 3.84, 10.72] }));
    b.lathe([[0.14, 0], [0.2, 0.14], [0.07, 0.3], [0, 0.6]], P.terracotta, { at: [0, F + 5.8, 10.3], segs: 6 });

    // ---- the precinct: a brick wall, a range of rooms on the west side, a garden and a well on the other
    compound(b, { x: 19.5, z0: -22.4, z1: 22.2, h: 1.8, t: 0.6, color: brick, cap: tint(brick, 0.06), gate: 4.4 });
    b.sym((s) => {
      b.box(1.1, 2.7, 1.1, brick, { at: [s * 2.7, 0, 22.2] });
      b.box(1.3, 0.2, 1.3, stone, { at: [s * 2.7, 2.7, 22.2] });
      torch(b, [s * 3.8, 0, 23.0], 1.8);
    });
    b.box(3.6, 0.04, 9.4, tint(brick, 0.08), { at: [0, 0.03, 17.4], jitter: false });
    b.group({ at: [-16.6, 0, -4] }, () => {
      b.box(5.0, 0.4, 17.4, brick);
      b.box(3.6, 2.9, 17, plaster, { at: [-0.5, 0.4, 0] });
      b.box(4.0, 0.3, 17.4, tint(plaster, -0.06), { at: [-0.5, 3.3, 0] });
      for (const z of [-6.8, -3.4, 0, 3.4, 6.8]) {
        b.panel(1.1, 2.0, wood, { at: [1.3, 0.4, z], facing: '+x', depth: 0.06 });
        b.cyl(0.11, 2.5, wood, { at: [2.3, 0.4, z + 1.7], segs: 6 });
      }
      b.cyl(0.11, 2.5, wood, { at: [2.3, 0.4, -8.3], segs: 6 });
      b.beam([1.2, 3.35, 0], [2.7, 2.75, 0], 17.4, 0.16, tile);
      b.collider(5, 17.4, { at: [-16.6, 0, -4] });
    });
    // the well: the inscription speaks of a garden, a tank and a well
    b.lathe([[0.95, 0], [1.35, 0], [1.35, 0.7], [0.95, 0.7], [0.95, 0.05]], brick, { at: [14.2, 0, 8.5], segs: 14 });
    b.cyl(0.95, 0.05, 0x2c2a26, { at: [14.2, 0.06, 8.5], segs: 14 });
    b.sym((s) => b.cyl(0.09, 2.2, wood, { at: [14.2 + s * 1.5, 0, 8.5], segs: 5 }));
    b.log(0.08, 3.4, wood, { at: [14.2, 2.1, 8.5], segs: 5 });
    b.collider(2.7, 2.7, { at: [14.2, 0, 8.5] });
    for (const [x, z, h] of [[14.5, -15, 6.5], [13.4, -5.5, 5.8], [14.8, 2, 6.2], [-14, 15.5, 6.8]] as const) neem(b, h, [x, 0, z]);
    yard(b, -19.2, 19.2, 10, 21.9, EARTH);
  },
};
