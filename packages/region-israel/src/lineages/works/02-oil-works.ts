import { P, donkey, mix, oliveTree, tint, roofRoller, type BuildingDef } from '@ah/kit';
import { Bag, DARK, JAR, STILL, bars, baskets, boxes, grid, heap, pots, yard, ground, type Bx, type V } from './shared';

/*
 * The works fills x -10 to 1, z -5 to 12: the press room at the back, the store in the middle, the front room
 * open to the street between pillars. The yard runs round the right-hand side and the back.
 */
const X0 = -10, X1 = 1, Z0 = -5, Z1 = 12, CX = (X0 + X1) / 2, T = 0.75, H = 3.1;
const ZA = 2.6, ZB = 7.0; // the walls between press room and store, store and front room (their middles)
const CUT = 1.15; // height of the walls when the building is opened

export const oilWorks: BuildingDef = {
  id: 'oil-works',
  name: 'Olive-oil works',
  style: 'Late Iron Age industry, under Assyria and after',
  date: 'about 680 BC',
  summary:
    'A workshop that made oil for sale, not for one family. Olives were crushed under a stone roller in a long basin; the pulp went into baskets on the vats at either side and was squeezed by a beam held in the wall at one end and pulled down at the other by four pierced stones. ' +
    'At Tel Miqne, the Philistine city of Ekron, about 20 km south of Lod, 115 such works are known, most of them from stones on the surface. The excavators, Trude Dothan and Seymour Gitin (1981 to 1996), reckoned that they could press at least 500 tonnes of oil a year. ' +
    'Ekron was then a vassal of Assyria, and many scholars think that Assyrian rule gave it peace and markets. The Babylonian army destroyed it, probably in 604 BC.',
  materials: ['field stone', 'mud brick', 'mud plaster', 'timber beams', 'limestone basins and weights'],
  modelledOn:
    'The oil works dug at Tel Miqne (Ekron): a rectangular basin with a vat on each side and four weights to a beam, in a building of three rooms from the street back. Smaller presses of the same family are known at Gezer and Tel Batash. Walls above the footings and the roof are worked out; the pillared front is taken from other houses of the time.',
  lookFor: [
    { label: 'Crushing basin', note: 'A long stone trough. A stone roller pushed to and fro broke the olives, and the first and finest oil was skimmed off before any pressing.', at: [CX, 1.05, -1.6] },
    { label: 'Beam and weights', note: 'The butt of the beam sits in a hole in the back wall and four stones hang from the other end. Each weighs about 90 kilograms.', at: [CX + 2.7, 1.5, 0.9] },
    { label: 'Pressing vat', note: 'A block with a hollow inside and a hole in the lid. Baskets of pulp stand on it and the oil runs straight down into it.', at: [CX - 2.7, 1.0, -2.7] },
    { label: 'Horned altar', note: 'A small stone altar with four raised corners. More than a dozen were found at Ekron, some in the oil works themselves.', at: [CX + 3.3, 1.0, 9.2] },
    { label: 'Olive pulp', note: 'What is left after pressing: stones and skins, black and greasy. It was burnt as fuel.', at: [6.4, 1.1, -6.2] },
  ],
  build(b) {
    const mud = b.pick([P.mudPlasterLevant, tint(P.mudPlasterLevant, -0.03), tint(P.mudPlasterLevant, 0.02)]), stone = b.pick([P.fieldStone, P.mizziLimestone]), earth = tint(P.rendzinaSoil, -0.03), pulp = 0x3f3128;
    const open = b.cutaway, W = X1 - X0;
    ground(b, [[-10.6, 12.6], [10.4, 12.6], [10.4, -12.6], [-10.6, -12.6]], earth, 0.05);
    boxes(b, [[CX, 0.04, (Z0 + Z1) / 2, W - 0.4, 0.05, Z1 - Z0 - 0.4]], tint(P.limePlasterLevant, -0.12));

    // ---- walls: stone to a metre, brick above. Opened, they stand to the height at which they are found
    const h = open ? CUT : H, wall = { manner: 'rubble' as const, upper: { from: 0.95, color: mud }, stones: 80, jitter: false };
    const high = (side: '-x' | '+x' | '-z', xs: number[]) => (open ? [] : xs.map((x) => ({ side, x, sill: 2.1, w: 0.5, h: 0.5, color: DARK, reveal: 0.25 })));
    b.ashlar(T, h, Z1 - Z0, stone, { at: [X0 + T / 2, 0, (Z0 + Z1) / 2], ...wall, only: ['-x', '+z'], openings: high('-x', [-5, -1, 4]) });
    b.ashlar(T, h, Z1 - Z0, stone, { at: [X1 - T / 2, 0, (Z0 + Z1) / 2], ...wall, only: ['+x', '+z'], openings: [...high('+x', [-1.2, 1.2, 6.2]), ...(open ? [] : [{ side: '+x' as const, x: 4.6, w: 1.2, h: 1.95, color: DARK }])], seed: 2 });
    b.ashlar(W - 2 * T, H, T, stone, { at: [CX, 0, Z0 + T / 2], ...wall, only: ['-z'], openings: [-2.4, 2.4].map((x) => ({ side: '-z' as const, x, sill: 2.1, w: 0.5, h: 0.5, color: DARK, reveal: 0.25 })), seed: 3 });
    // inner walls, each with a doorway
    for (const [z, dx] of [[ZA, 0], [ZB, -1.2]]) for (const s of [-1, 1]) {
      const a = s < 0 ? X0 + T : CX + dx + 0.6, e = s < 0 ? CX + dx - 0.6 : X1 - T;
      boxes(b, [[(a + e) / 2, 0.05, z, e - a, h - 0.05, 0.55]], tint(mud, -0.02), STILL);
    }

    // the two inner rooms cannot be seen into when the roof is on
    if (open) {
      // ---- the press room: the long basin with its roller, and a lever press on each side
      const oil = mix(P.mosaicOchre, P.oliveLeaf, 0.4), lime = tint(P.mizziLimestone, 0.03), S = new Bag(), D = new Bag(), O = new Bag();
      S.box(CX, 0.05, -1.7, 1.9, 0.62, 0.22).box(CX, 0.05, -3.1, 1.9, 0.62, 0.22).box(CX - 0.86, 0.05, -2.4, 0.2, 0.62, 1.2).box(CX + 0.86, 0.05, -2.4, 0.2, 0.62, 1.2).box(CX, 0.05, -2.4, 1.6, 0.34, 1.2);
      D.box(CX, 0.39, -2.4, 1.5, 0.05, 1.16); S.roll(CX + 0.15, 0.72, -2.4, 0.28, 1.1, 'z', 10);
      const beam: [V, V, number, number?][] = [[[CX + 0.15, 0.72, -3.4], [CX + 0.15, 0.72, -1.4], 0.08]], rope: [V, V, number][] = [], BK = new Bag(), WS = new Bag();
      for (const s of [-1, 1]) {
        const x = CX + s * 2.7;
        S.box(x, 0.05, -2.4, 1.15, 0.72, 1.15); D.box(x, 0.77, -2.4, 0.95, 0.012, 0.95); O.turn(x, -1.98, [[0.13, 0.792], [0, 0.792]], 8);
        for (let i = 0; i < 5; i++) BK.turn(x, -2.42, [[0.36, 0.79 + i * 0.1], [0.42, 0.84 + i * 0.1], [0.36, 0.89 + i * 0.1], [0, 0.89 + i * 0.1]], 9);
        beam.push([[x, 1.3, Z0 + 0.4], [x, 1.62, 1.55], 0.32, 0.3]);
        boxes(b, [[x, 1.29, -2.42, 0.75, 0.1, 0.6]], P.cedarBeam);
        for (let i = 0; i < 4; i++) {
          const z = -0.85 + i * 0.68, yb = 1.46 + (z - -1.7) * 0.047;
          WS.turn(x, z, [[0, 0.22], [0.27, 0.24], [0.28, 0.55], [0.2, 0.86], [0.1, 0.92], [0, 0.92]], 8);
          for (const e of [-0.13, 0.13]) rope.push([[x + e, 0.78, z], [x + e * 1.25, yb + 0.14, z], 0.045]);
        }
        // the socket in the back wall
        b.panel(0.6, 0.6, DARK, { at: [x, 1.0, Z0 + T], facing: '+z', ...STILL });
      }
      S.put(b, lime); D.put(b, pulp); O.put(b, oil, STILL); BK.put(b, P.reedMat); WS.put(b, tint(stone, 0.02)); bars(b, beam, P.cedarBeam); bars(b, rope, tint(P.reedMat, -0.2));
      heap(b, X0 + 1.7, 1.3, 0.7, 0.55, pulp); baskets(b, [[CX - 0.5, 0.06, -0.5], [CX + 0.4, 0.06, -0.3]], 0x55502f);

      // ---- the store: jars leaning in rows along the walls
      pots(b, [...grid(X0 + 1.2, X0 + 3.6, 5, 3.35, 3.95, 2, 0.06), ...grid(X0 + 1.2, X0 + 3.0, 4, 5.8, 6.4, 2, 0.06), ...grid(CX + 1.0, X1 - 1.2, 7, 3.35, 3.95, 2, 0.06)], JAR, P.terracotta, { n: 7 });
      boxes(b, [[X1 - 2.0, 0.05, 6.3, 2.2, 0.5, 0.7]], tint(mud, -0.05));
    }

    // ---- the front room, open to the street between stone pillars; the altar, a bench, jars for sale
    b.sym((s) => { b.ashlar(1.5, open ? CUT : H, T, stone, { at: [CX + s * (W / 2 - T - 0.75), 0, Z1 - T / 2], ...wall, stones: 30, only: ['+z'], seed: 5 + s }); });
    const px = [-1.95, 0, 1.95].map((x) => CX + x);
    b.pillars(px, [Z1 - 0.4], 0.24, 2.2, tint(stone, 0.05), { base: null });
    boxes(b, [[CX, 2.2, Z1 - 0.4, W - 2 * T - 2.6, 0.24, 0.5]], P.cedarBeam);
    if (!open) boxes(b, [[CX, 2.44, Z1 - T / 2, W - 2 * T - 2.99, H - 2.44, T]], mud, STILL);
    b.hornedAltar(0.42, P.nariChalk, { at: [CX + 3.3, 0.06, 9.2], form: 'incense' });
    boxes(b, [[X0 + 1.1, 0.05, 9.3, 0.6, 0.42, 3.6]], tint(mud, -0.04)); pots(b, [[X0 + 1.1, 0.47, 8.4], [X0 + 1.1, 0.47, 9.2], [CX + 1.6, 0.06, 7.8], [CX + 2.2, 0.06, 7.8]], JAR, P.terracotta, { n: 7 });

    // an oil lamp on the bench
    b.loose(() => { b.box(0.16, 0.1, 0.16, P.windowLit, { at: [X0 + 1.1, 0.47, 10.2] }); b.light([X0 + 2.2, 0.05, 10.2], 3.2, 0xffb060); });

    // ---- the roof: beams, brush and rolled earth, a parapet, olives drying, the roller
    if (!open) {
      b.mudRoof(W, Z1 - Z0, mud, { at: [CX, H, (Z0 + Z1) / 2], parapet: 0.45, only: ['+z', '+x'], spacing: 0.9, logColor: P.cedarBeam });
      roofRoller(b, [CX + 2.6, H + 0.28, 8.6], 0.5);
      b.loose(() => { ground(b, [[CX - 4, -2], [CX - 1, -2], [CX - 1, 1.6], [CX - 4, 1.6]], P.reedMat, H + 0.33); heap(b, CX - 2.5, -0.2, 1.2, 0.2, 0x55502f, { y: H + 0.33 }); });
      pots(b, [[X0 + 1, H + 0.28, 10.6], [X0 + 1.6, H + 0.28, 10.8]], JAR, P.terracotta);
    }

    // ---- the yard: a ladder to the roof, heaps of olives and of black pulp, broken weights, a donkey
    yard(b, [-10, 10, -12.2, 12], 1.5, 0.45, tint(mud, -0.03), [['+z', 5.6, 2.8], ['+z', CX, W - 0.4]]);
    if (!open) { const L: [V, V, number][] = [-0.25, 0.25].map((e) => [[2.5, 0.05, 1 + e], [1.04, H + 1.0, 1 + e], 0.07]); for (let i = 1; i < 11; i++) { const k = i / 11; L.push([[2.5 - 1.46 * k, 0.05 + (H + 0.95) * k, 0.72], [2.5 - 1.46 * k, 0.05 + (H + 0.95) * k, 1.28], 0.05]); } b.loose(() => { bars(b, L, P.cedarBeam); }); }
    heap(b, 6.4, -6.2, 2.1, 1.05, pulp, { n: 11 }); heap(b, 3.6, -8.6, 1.4, 0.7, tint(pulp, 0.05)); heap(b, 7.4, 3.8, 1.3, 0.6, 0x55502f, { sx: 1.2 });
    baskets(b, [[5.6, 0.05, 4.6], [5.9, 0.05, 5.4], [6.8, 0.05, 5.7]], 0x55502f, 0.36);
    const spare: Bx[] = [[3.0, 0.04, -3.2, 1.1, 0.7, 1.1], [4.2, 0.04, -2.6, 0.6, 0.4, 0.8]]; boxes(b, spare, tint(P.mizziLimestone, -0.01));
    pots(b, grid(-9, -4.6, 7, -11.2, -11.2, 1, 0.05), JAR, tint(P.terracotta, -0.03), { n: 6 });
    donkey(b, [7.2, 0.05, 8.6], 0.3, { panniers: 0x55502f });
    oliveTree(b, 4.2, [-5.4, 0, -8.2], { seed: 3 });

    b.collider(T, Z1 - Z0, { at: [X0 + T / 2, 0, (Z0 + Z1) / 2] }); b.collider(T, Z1 - Z0, { at: [X1 - T / 2, 0, (Z0 + Z1) / 2] }); b.collider(W, T, { at: [CX, 0, Z0 + T / 2] });
    for (const [z, dx] of [[ZA, 0], [ZB, -1.2]]) { b.collider(CX + dx - 0.6 - X0, 0.55, { at: [(X0 + CX + dx - 0.6) / 2, 0, z] }); b.collider(X1 - CX - dx - 0.6, 0.55, { at: [(X1 + CX + dx + 0.6) / 2, 0, z] }); }
    b.sym((s) => b.collider(2.2, T, { at: [CX + s * (W / 2 - 1.1), 0, Z1 - T / 2] })); for (const x of px) b.collider(0.5, 0.5, { at: [x, 0, Z1 - 0.4] });
    b.collider(6.6, 1.3, { at: [CX, 0, -2.4] });
  },
};
