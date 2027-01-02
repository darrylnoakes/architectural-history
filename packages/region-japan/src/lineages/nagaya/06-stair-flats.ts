import { P, keiTruck, mix, tint, vendingMachine, type BuildingDef } from '@ah/kit';
import { bicycle, boxes, gasBottles, longGable, numeral, patch, wallRects, washing, windows, type BoxSpec, type Rect } from './shared';

/*
 * Timber-and-mortar flats (stands alone, 20 × 14, road at +Z): two storeys of four flats, each one or
 * two rooms, their doors in a row on a gallery reached by an outside steel stair. One bay is drawn
 * and repeated eight times.
 */

const BAYS = 4;
const BW = 3.5;
const L = BAYS * BW;
const X0 = -8.6;
const X1 = X0 + L; // 5.4
const ZF = 1.6;
const ZB = -4.4;
const D = ZF - ZB;
const G = 1.3; // the gallery
const F2 = 2.75; // upper floor level
const EAVE = 5.35;

export const stairFlats: BuildingDef = {
  id: 'stair-flats',
  name: 'Timber and mortar flats',
  style: 'High growth, builder’s work',
  date: 'c. 1972',
  summary:
    'Few of the young workers who came to town in the boom years lived in a danchi. If they did not lodge with their employer, many rented a room or two in a mokuchin apato, a “wooden rented apartment”: a timber frame covered in wire mesh and cement mortar, two storeys of flats in a row, with their doors on an open gallery. ' +
    'A local builder could put one up in a few months. The owner was often a farmer whose paddy had a road beside it, and rent paid better than rice. ' +
    'The walls are thin, the rooms hot in summer, and the steel stair rings underfoot. After the earthquake code of 1981 such buildings were below standard, and as the tenants grew old many were pulled down, often for parking.',
  materials: ['light timber frame', 'cement mortar on wire mesh', 'coloured sheet-metal roof', 'steel stair and gallery', 'aluminium windows'],
  lookFor: [
    { label: 'Outside steel stair', note: 'Prefabricated and bolted on at the end, so no floor space is lost inside. The upstairs tenants’ comings and goings were heard by everyone.', at: [6.8, 1.7, 3.2] },
    { label: 'Row of doors', note: 'One plywood door and one small kitchen window with a grille to each flat, all opening straight on the gallery.', at: [-1.4, F2 + 1.4, ZF + 0.2] },
    { label: 'Washing machine outdoors', note: 'There was no place for it inside, so it stood by the door and drained into the gutter.', at: [-6.4, 1.0, ZF + 0.6] },
    { label: 'Gas bottles', note: 'Where there was no gas main, each flat had its own bottles of propane, changed by a man with a truck.', at: [X0 - 0.4, 1.3, -1.4] },
    { label: 'Sheet-metal roof', note: 'Thin coloured steel in long seams, light enough for the thin frame and laid at a very low pitch.', at: [-3.0, 6.1, -0.4] },
  ],
  build(b) {
    const cx = (X0 + X1) / 2;
    const cz = (ZF + ZB) / 2;
    const wall = b.pick([P.mortarGrey, mix(P.mortarGrey, P.cream, 0.5), mix(P.mortarGrey, P.pinkWash, 0.3)]);
    const metal = b.pick([P.totanBlue, P.totanRed, P.totanBlue]);
    const steel = b.pick([P.rust, P.cladGreen, P.steel]);
    // ---- the ground: gravel in front, a strip of concrete, a block wall behind towards the paddy
    patch(b, -9.8, 9.8, -6.8, 6.8, P.gravel, 0.025);
    patch(b, X0, X1 + 0.4, ZF, ZF + G + 0.2, P.concrete, 0.12);
    boxes(b, [[0, 0, -6.7, 19.6, 1.2, 0.14], [-9.7, 0, -2.9, 0.14, 1.2, 7.6]], P.concrete);
    boxes(b, [0.4, 0.8].flatMap((y): BoxSpec[] => [[0, y, -6.7, 19.62, 0.02, 0.16], [-9.7, y, -2.9, 0.16, 0.02, 7.62]]), P.concreteDark);

    // ---- the body
    b.box(L, EAVE, D, wall, { at: [cx, 0, cz] });
    b.box(L + 0.05, 0.35, D + 0.05, P.concreteDark, { at: [cx, 0, cz] });
    boxes(b, [[cx, F2 - 0.12, cz, L + 0.05, 0.14, D + 0.05]], tint(wall, -0.07));
    longGable(b, X0, X1, (ZB + ZF + G) / 2, D + G, EAVE, 0.95, metal, { overhang: 0.35, verge: [0.35, 0.35], thick: 0.07, lines: 0.42, lineColor: tint(metal, -0.06), ridge: tint(metal, -0.05), walls: [wall, wall] });
    b.box(L, 0.28, 0.08, tint(wall, 0.03), { at: [cx, EAVE - 0.3, ZF + G - 0.1] });

    // ---- the doors, kitchen windows and machines, floor by floor and bay by bay
    const doors: Rect[][] = [[], []];
    const kits: Rect[] = [], grille: Rect[] = [], meters: BoxSpec[] = [], wash: BoxSpec[] = [], lids: BoxSpec[] = [];
    const tubes: BoxSpec[] = [];
    for (let i = 0; i < BAYS; i++) {
      const x = X0 + (i + 0.5) * BW;
      for (const [f, y] of [0.13, F2 + 0.05].entries()) {
        doors[(i + f) % 2].push([x + 0.95, y, 0.85, 1.95]);
        kits.push([x - 0.55, y + 1.05, 1.35, 0.8]);
        for (let k = 0; k < 7; k++) grille.push([x - 1.15 + k * 0.2, y + 1.0, 0.03, 0.9]);
        grille.push([x - 0.55, y + 1.0, 1.4, 0.04], [x - 0.55, y + 1.88, 1.4, 0.04]);
        meters.push([x + 0.25, y + 1.5, ZF + 0.08, 0.22, 0.32, 0.14]);
        if ((i + f) % 3 !== 2) {
          wash.push([x - 1.1, y, ZF + 0.34, 0.6, 0.85, 0.55]);
          lids.push([x - 1.1, y + 0.85, ZF + 0.34, 0.6, 0.06, 0.55]);
        }
        if (i % 2 === f) tubes.push([x + 0.2, y + 2.28, ZF + 0.12, 0.7, 0.06, 0.08]);
      }
    }
    wallRects(b, doors[0], P.totanBlue, [0, 0, ZF], '+z', 0.05);
    wallRects(b, doors[1], P.tileBrownMansion, [0, 0, ZF], '+z', 0.05);
    wallRects(b, doors.flat().map(([x, y]): Rect => [x + 0.3, y + 0.92, 0.1, 0.1]), P.stainless, [0, 0, ZF], '+z', 0.07);
    windows(b, [0, 0, ZF], '+z', kits, { frame: P.aluminium, bars: [2, 1], border: 0.05 });
    wallRects(b, grille, P.aluminium, [0, 0, ZF], '+z', 0.12);
    boxes(b, meters, P.sidingGrey);
    boxes(b, wash, P.white);
    boxes(b, lids, P.totanBlue);
    boxes(b, tubes, P.windowLit);
    b.light([-5, 0.12, ZF + 1.2], 3.2, 0xdce8ff);
    b.light([2, 0.12, ZF + 1.2], 3.2, 0xdce8ff);

    // ---- the gallery and its rail, on thin steel posts
    b.box(L + 1.0, 0.12, G, P.concrete, { at: [cx + 0.5, F2 - 0.08, ZF + G / 2] });
    const ze = ZF + G - 0.05;
    const st: BoxSpec[] = [[cx + 0.5, F2 - 0.2, ze, L + 1.0, 0.14, 0.08], [cx, F2 + 1.05, ze, L, 0.06, 0.06], [cx, F2 + 0.12, ze, L, 0.04, 0.04]];
    for (let i = 0; i <= BAYS; i++) st.push([X0 + i * BW + (i === 0 ? 0.05 : i === BAYS ? -0.05 : 0), 0.1, ze, 0.09, EAVE - 0.3, 0.09]);
    boxes(b, st, steel);
    wallRects(b, Array.from({ length: 47 }, (_, i): Rect => [X0 + 0.15 + i * 0.298, F2 + 0.14, 0.03, 0.92]), steel, [0, 0, ze], '+z', 0);

    // ---- the stair at the right-hand end, climbing towards the back of the gallery
    const n = 13;
    const sx = X1 + 0.75;
    const run = 3.6;
    const z0 = ZF + G + run - 1.5; // foot
    const treads: BoxSpec[] = [];
    for (let i = 0; i < n; i++) treads.push([sx, (F2 * (i + 1)) / n - 0.05, z0 - (i + 0.5) * (run / n), 1.0, 0.05, 0.29]);
    boxes(b, treads, P.steel, { bottom: true });
    for (const s of [-1, 1]) {
      const x = sx + s * 0.53;
      b.beam([x, 0.05, z0], [x, F2, z0 - run], 0.06, 0.22, steel, { jitter: false });
      b.beam([x, 1.0, z0], [x, F2 + 1.0, z0 - run], 0.05, 0.05, steel, { jitter: false });
      boxes(b, [0, 0.33, 0.66, 1].map((t): BoxSpec => [x, F2 * t, z0 - run * t, 0.05, 1.0, 0.05]), steel);
    }
    boxes(b, [[sx, F2 - 0.08, z0 - run - 0.35, 1.2, 0.1, 1.0]], P.concrete, { bottom: true });
    boxes(b, [[sx + 0.55, 0, z0 - run - 0.8, 0.09, F2 + 1.0, 0.09], [sx + 0.55, F2 + 0.95, z0 - run - 0.35, 0.05, 0.05, 1.0]], steel);
    // letter boxes at its foot
    b.box(0.9, 0.7, 0.25, P.sidingGrey, { at: [X1 - 0.6, 1.0, ZF + 0.16] });
    wallRects(b, Array.from({ length: 8 }, (_, i): Rect => [X1 - 0.93 + (i % 4) * 0.22, 1.08 + Math.floor(i / 4) * 0.32, 0.17, 0.22]), P.stainless, [0, 0, ZF + 0.29], '+z', 0.01);

    // ---- the back: a window to the floor for each flat, a rail to hang bedding on, washing
    const back: Rect[] = [], small: Rect[] = [], rail: BoxSpec[] = [], ac: BoxSpec[] = [], fut: BoxSpec[] = [];
    for (let i = 0; i < BAYS; i++) {
      const x = X0 + (i + 0.5) * BW;
      for (const [f, y] of [0.35, F2 + 0.05].entries()) {
        back.push([-(x - 0.4), y + (f ? 0.35 : 0.05), 1.8, f ? 1.55 : 1.85]);
        small.push([-(x + 1.25), y + 1.2, 0.5, 0.5]);
        if ((i + f) % 2) ac.push([x + 1.2, f ? y + 0.1 : 0.05, ZB - 0.24, 0.75, 0.55, 0.3]);
      }
      rail.push([x - 0.4, F2 + 0.95, ZB - 0.4, 2.0, 0.05, 0.05], [x - 0.4, F2 + 0.35, ZB - 0.4, 2.0, 0.05, 0.05]);
      for (let k = 0; k <= 5; k++) rail.push([x - 1.38 + k * 0.392, F2 + 0.35, ZB - 0.4, 0.03, 0.62, 0.03]);
      for (const s of [-1, 1]) rail.push([x - 0.4 + s * 0.98, F2 + 0.35, ZB - 0.2, 0.05, 0.62, 0.4]);
      if (i % 2 === 0) fut.push([x - 0.7, F2 + 0.3, ZB - 0.42, 0.95, 0.75, 0.16]);
    }
    windows(b, [0, 0, ZB], '-z', back, { frame: P.aluminium, bars: [2, 1], border: 0.05 });
    wallRects(b, small, P.windowDark, [0, 0, ZB], '-z', 0.03);
    boxes(b, rail, steel);
    boxes(b, ac, P.white);
    b.loose(() => { boxes(b, fut, mix(P.pinkWash, P.white, 0.4)); });
    washing(b, [X0 + 3.9, 2.05, ZB - 0.75], [X0 + 6.6, 2.05, ZB - 0.75], 4);
    washing(b, [X0 + 10.9, 2.05, ZB - 0.75], [X0 + 13.6, 2.05, ZB - 0.75], 4);
    // the ends: a small window each, the name of the building as a plain board, gas bottles in a row
    for (const s of [1, -1] as const) wallRects(b, [[s * -1.6, F2 + 1.0, 0.9, 0.9]], P.windowDark, [s > 0 ? X1 : X0, 0, cz], s > 0 ? '+x' : '-x', 0.03);
    gasBottles(b, [-3.4, -3.0, -2.2, -1.8, -1.0, -0.6].map((z) => [X0 - 0.24, 0.02, z]));
    boxes(b, [[X0 - 0.05, 1.45, -2.0, 0.06, 0.08, 3.6], [X0 - 0.05, 0.8, -2.0, 0.42, 0.03, 3.6]], P.steel);
    numeral(b, 2, 0.55, P.totanBlue, [X1, 4.1, cz + 1.2], '+x', 0.03);

    // ---- in front: bicycles, the landlord's little truck, a drinks machine on the road
    for (let i = 0; i < 4; i++) bicycle(b, [X0 + 1.0 + i * 0.75, 0, 4.2], Math.PI / 2 + 0.12, [P.cladRed, P.black, P.cladBlue, P.black][i]);
    keiTruck(b, P.white, [1.4, 0, 5.0], -Math.PI / 2);
    vendingMachine(b, P.vendingRed, [8.9, 0, 5.8], 0);
    // a television aerial
    b.cyl(0.03, 2.4, P.steel, { at: [-2.4, EAVE + 0.8, -0.75], segs: 4, jitter: false });
    boxes(b, [0, 0.3, 0.6].map((k): BoxSpec => [-2.4, EAVE + 2.4 + k, -0.75, 1.2 - k * 0.7, 0.03, 0.03]), P.steel);
    b.collider(L, D, { at: [cx, 0, cz] });
    b.collider(1.2, 4.4, { at: [sx, 0, z0 - 2.2] });
    b.deck(L + 1.0, G, F2 + 0.05, { at: [cx + 0.5, 0, ZF + G / 2] });
  },
};
