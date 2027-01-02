import * as THREE from 'three';
import { P, linspace, mix, tint, type Builder, type BuildingDef } from '@ah/kit';
import { Bag, bars, boxes, ground, lorry, panes, smoke, track, type Bx, type V } from './shared';

/*
 * Stands alone, 130 x 100, on a much reduced footprint (the real site covers square kilometres). The
 * gate is at +z, the railway comes in along the back at z = -38. Left the tank farm, right the
 * process units on either side of a pipe rack along x, front right the cooling tower, far right the
 * flare. Plain cylinders of few sides, all parts of one colour merged: under 10,000 triangles.
 */
type Col = [number, number, number, number]; // x, z, radius, height

/** Columns on their skirts with platforms and a ladder cage, a few warning lamps for the night. */
function columns(b: Builder, list: readonly Col[], color: number, steel: number, o?: { jitter?: boolean }): void {
  const C = new Bag(), S = new Bag(), L: Bx[] = [];
  for (const [x, z, r, h] of list) {
    C.turn(x, z, [[r * 1.12, 0], [r, 2.2], [r, h - r * 0.6], [r * 0.6, h - r * 0.12], [0, h]], 8);
    const n = Math.max(2, Math.round(h / 8.5));
    for (let i = 1; i <= n; i++) {
      const y = (i / n) * (h - r * 0.6) - 0.3;
      S.turn(x, z, [[r, y], [r + 1.0, y], [r + 1.0, y + 1.0]], 6);
      if (i % 2 === 0 || i === n) L.push([x + r + 0.8, y + 0.9, z + 0.5, 0.35, 0.35, 0.35], [x - r - 0.6, y + 0.9, z - 0.4, 0.35, 0.35, 0.35]);
    }
    S.bar([x + r + 0.5, 0, z], [x + r + 0.5, h - r, z], 0.7, 0.5);
    // the overhead vapour pipe, over the top and down to the rack
    S.bar([x, h - 0.2, z], [x, h + 1.0, z], 0.5).bar([x, h + 0.9, z], [x - r - 1.6, h + 0.9, z], 0.5).bar([x - r - 1.5, h + 1.0, z], [x - r - 1.5, 8.5, z], 0.5);
  }
  C.put(b, color, o); S.put(b, steel, o); boxes(b, L, P.windowLit, { jitter: false });
}

/** An open steel or concrete frame of floors with vessels standing in it. */
function frame(B: Bag, x: number, z: number, w: number, d: number, floors: number, fh: number): void {
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) B.box(x + (sx * w) / 2, 0, z + (sz * d) / 2, 0.55, floors * fh + 1, 0.55);
  for (let i = 1; i <= floors; i++) B.box(x, i * fh, z, w + 0.8, 0.35, d + 0.8);
}

/** A cheap tree of the green belt, under 30 triangles, into two bags. */
function beltTree(T: Bag, C: Bag, x: number, z: number, h: number): void {
  T.turn(x, z, [[h * 0.03, 0], [h * 0.025, h * 0.4]], 3);
  C.turn(x, z, [[h * 0.12, h * 0.3], [h * 0.3, h * 0.6], [h * 0.17, h * 0.9], [0, h]], 4);
}

export const refinery: BuildingDef = {
  id: 'refinery',
  name: 'Oil refinery',
  style: 'Public-sector heavy industry',
  date: '1982',
  summary:
    'A state company’s refinery changes the scale of the country round it: crude oil comes by pipeline from the coast of Gujarat and leaves as petrol, diesel, kerosene and cooking gas for Delhi and the north-west. Nothing here is a building in the old sense. It is plant in the open air, with walls only for the people who watch it. ' +
    'It is drawn on a much reduced footprint: the real one covers several square kilometres, with many more tanks and units and taller stacks. ' +
    'It stands about 40 km from the Taj Mahal in a straight line. A government committee on its effect there, under S. Varadarajan, sat from 1974 to 1977, before it was finished; a petition of 1984 named the refinery, with foundries and other works, as a source of the sulphur dioxide said to harm the marble.',
  materials: ['welded steel plate', 'lagged and painted steel pipe', 'reinforced concrete', 'earth bunds', 'corrugated sheet'],
  modelledOn:
    'After the Mathura Refinery of Indian Oil. The government approved it in August 1973; it was commissioned on 19 January 1982 for six million tonnes a year, and its catalytic cracker and sulphur-recovery units followed in January 1983. The arrangement of the units, their number and their heights are simplified.',
  revisions: [
    { year: 2000, note: 'In the 1990s the Supreme Court dealt with the refinery in the case brought in 1984. An official institute recommended natural gas as its fuel, a hydrocracker, better sulphur recovery and a belt of trees, and the court kept watch on the work. On 30 December 1996 it ordered 292 other works in Agra that burnt coke or coal to change to gas or leave. Here a unit to take sulphur out of diesel (1999) and a hydrocracker (2000) have been added, and the trees have grown.' },
  ],
  lookFor: [
    { label: 'Distillation column', note: 'Heated crude goes in near the foot and its vapours rise. Petrol is drawn off near the top, diesel lower down, and fuel oil and bitumen stay at the bottom.', at: [2, 43, -12] },
    { label: 'Catalytic cracker', note: 'Breaks heavy oil into petrol and cooking gas over hot powder, which is blown round and round between two great vessels.', at: [29, 33.5, -13] },
    { label: 'Pressure spheres', note: 'Cooking gas is kept liquid under pressure. A ball has no corners for the pressure to work on.', at: [-34, 12.6, 29] },
    { label: 'Floating-roof tanks', note: 'The lid rides on the oil, so that no vapour can collect. The earth banks round them would hold a spill.', at: [-47, 11.6, -20] },
    { label: 'Flare', note: 'A safety valve: gas that cannot be used or held is burnt at the top of a tall pipe. The flame can be seen from the town at night.', at: [53, 63, -34] },
    { label: 'Green belt', note: 'Rows of trees inside and outside the wall. A report made for the Supreme Court in 1993 asked for a belt round the whole refinery.', at: [-20, 5, 47.4] },
  ],
  build(b) {
    const later = b.since(2000);
    const steel = P.steel, lag = P.aluminium, pale = P.cladWhite, conc = P.concrete;
    ground(b, [[-58, -43], [58, -43], [58, 43], [-58, 43]], mix(P.gravel, P.dungFloor, 0.35));
    b.box(8, 0.06, 19, P.tarmac, { at: [4, 0.02, 41.5] }); b.box(112, 0.06, 6, P.tarmac, { at: [0, 0.02, 35.4 - 13.6] });
    b.box(46, 0.08, 15, P.cementPatch, { at: [24, 0.02, -12.5] }); b.box(46, 0.08, 14, P.cementPatch, { at: [24, 0.02, 10.5] });

    // ---- the tank farm: crude in open tanks with floating lids, products under cones, gas in spheres
    const T1 = new Bag(), LID = new Bag(), RIB = new Bag(), CONE = new Bag();
    for (const [x, z] of [[-47, -20], [-26, -20]]) {
      T1.turn(x, z, [[8.6, 0], [8.6, 11], [8.3, 11], [8.3, 7.6]], 16); LID.turn(x, z, [[8.3, 7.7], [7.2, 7.7], [7.0, 8.1], [0, 8.1]], 16);
      RIB.turn(x, z, [[8.6, 9.6], [9.1, 9.6], [9.1, 9.85], [8.6, 9.85]], 16);
    }
    for (const [x, z] of [[-49, 9.5], [-35, 9.5], [-21, 9.5]]) { T1.turn(x, z, [[5.6, 0], [5.6, 9]], 12); CONE.turn(x, z, [[5.8, 8.95], [0, 10.2]], 12); RIB.turn(x, z, [[5.6, 6], [5.75, 6], [5.75, 6.2], [5.6, 6.2]], 12); }
    T1.put(b, pale); LID.put(b, tint(P.cladGrey, 0.12)); RIB.put(b, steel); CONE.put(b, tint(pale, -0.05));
    // spiral stairs up the crude tanks
    const ST: [V, V, number, number][] = [];
    for (const x of [-47, -26]) for (let i = 0; i < 9; i++) { const f = (k: number): V => { const a = 0.5 + k * 0.16; return [x + Math.sin(a) * 9.0, 0.4 + (k / 9) * 10.6, -20 + Math.cos(a) * 9.0]; }; ST.push([f(i), f(i + 1), 0.7, 0.3]); }
    bars(b, ST, P.cladYellow);
    const bund: Bx[] = [];
    const rim = (x0: number, x1: number, z0: number, z1: number): void => void bund.push([(x0 + x1) / 2, 0, z0, x1 - x0, 1.2, 1.2], [(x0 + x1) / 2, 0, z1, x1 - x0, 1.2, 1.2], [x0, 0, (z0 + z1) / 2, 1.2, 1.2, z1 - z0], [x1, 0, (z0 + z1) / 2, 1.2, 1.2, z1 - z0]);
    rim(-57, -15.6, -30.6, -9.4); bund.push([-36.5, 0, -20, 1.2, 1.2, 20]); rim(-56, -14.2, 2.4, 16.6);
    boxes(b, bund, P.grassDry);
    for (const x of [-47, -34, -21]) {
      b.add(sphereGeo(x, 7, 29, 4.7), pale);
      const L = new Bag();
      for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2; L.bar([x + Math.sin(a) * 4.5, 0, 29 + Math.cos(a) * 4.5], [x + Math.sin(a) * 4.5, 7, 29 + Math.cos(a) * 4.5], 0.4); }
      L.box(x, 11.6, 29, 2.2, 0.3, 2.2).bar([x + 5.6, 0, 29], [x + 1.0, 11.7, 29], 0.8, 0.3); L.put(b, steel);
    }

    // ---- the pipe rack along the middle
    const RK = new Bag();
    for (const x of linspace(12, -53, 50)) { RK.box(x, 0, -1.9, 0.4, 8.2, 0.4).box(x, 0, 1.9, 0.4, 8.2, 0.4).box(x, 5.8, 0, 0.35, 0.35, 4.4).box(x, 7.9, 0, 0.35, 0.35, 4.4); }
    RK.put(b, conc);
    for (const [i, y] of [6.15, 8.25].entries()) for (const [k, z] of [-1.4, -0.5, 0.4, 1.3].entries()) boxes(b, [[-1.5, y, z, 104, 0.5 - ((i + k) % 2) * 0.16, 0.5 - ((i + k) % 2) * 0.16]], [lag, P.cladYellow, pale, steel, P.cladRed, lag, steel, P.cladGreen][i * 4 + k]);
    // branches to the units and the tanks
    bars(b, [[-47, -11], [-26, -11], [2, -9], [14, -9], [27, -8], [40, -8], [8, 8], [22, 8], [36, 8], [-49, 4], [-35, 4], [-21, 4]].map(([x, z]) => [[x, 7.0, 0], [x, 7.0, z], 0.45] as [V, V, number]), lag);
    bars(b, [[-47, -11], [-26, -11], [-49, 4], [-35, 4], [-21, 4], [8, 8], [36, 8]].map(([x, z]) => [[x, 7.2, z], [x, 0.4, z], 0.45] as [V, V, number]), lag);

    // ---- crude unit: the tall atmospheric column, the fat vacuum column, their furnaces and stack
    columns(b, [[2, -12, 2.2, 41], [7.6, -14, 1.1, 24], [47, -10, 1.3, 27]], lag, steel);
    new Bag().turn(14, -12, [[2.0, 0], [1.9, 7], [3.6, 10], [3.6, 23], [2.0, 26], [2.0, 30], [0, 31.4]], 12).put(b, lag);
    new Bag().turn(14, -12, [[3.6, 11.5], [4.7, 11.5], [4.7, 12.6]], 10).turn(14, -12, [[3.6, 21], [4.7, 21], [4.7, 22.1]], 10).bar([14, 31, -12], [14, 32.4, -12], 0.8).bar([14, 32.2, -12], [10.6, 32.2, -12], 0.8).bar([10.7, 32.3, -12], [10.7, 8, -12], 0.8).put(b, steel);
    const FU = new Bag();
    for (const x of [1.5, 10.5]) { FU.box(x, 1.4, -23.5, 6.4, 8.6, 5).turn(x, -23.5, [[2.4, 10], [1.0, 13], [0.95, 22], [0, 22]], 8); for (const u of [-2.8, 2.8]) for (const v of [-2, 2]) FU.box(x + u, 0, -23.5 + v, 0.4, 1.5, 0.4); }
    FU.put(b, tint(P.cladGrey, 0.1));
    panes(b, [0.2, 2.8, 9.2, 11.8].map((x) => [[x, 2.2, -21], 0.5, 0.5] as [V, number, number]), '+z', 0xe8762c, { glow: true, jitter: false });

    // ---- the catalytic cracker: regenerator, reactor and riser in a tall frame
    new Bag().turn(29, -13, [[1.6, 0], [1.6, 5], [4.6, 9.5], [4.6, 22], [2.4, 25.5], [1.2, 26.4], [0, 26.4]], 14).put(b, tint(pale, -0.07));
    new Bag().turn(37, -13, [[1.0, 8], [2.7, 11.5], [2.7, 26], [1.3, 29], [0, 29.5]], 12).bar([36.8, 2, -13], [36.8, 9, -13], 1.5).bar([30, 5, -13], [37, 9.5, -13], 1.2).bar([32, 11, -13], [36, 14, -13], 1.2).bar([37, 29, -13], [37, 32, -13], 0.9).bar([37, 31.8, -13], [43, 31.8, -13], 0.9).bar([43, 32, -13], [43, 7, -13], 0.9).bar([29, 26, -13], [29, 29, -13], 1.4).bar([29, 28.7, -13], [27.5, 28.7, -20], 1.4).bar([27.5, 29, -20], [27.5, 4, -24], 1.4).put(b, lag);
    const FR = new Bag();
    frame(FR, 37, -13, 7.4, 7.4, 3, 7.4); frame(FR, 22, 11, 9, 7, 3, 4.4); frame(FR, 47.6, 10, 6, 7, 2, 5);
    for (const [x0, x1] of [[33.3, 40.7]]) for (let i = 0; i < 3; i++) FR.bar([x0, i * 7.4, -9.3], [x1, (i + 1) * 7.4, -9.3], 0.3);
    for (const x of [29]) FR.turn(x, -13, [[4.6, 15], [5.8, 15], [5.8, 16.1]], 12);
    FR.put(b, conc);

    // ---- the units in front of the rack: gas plant, reformer, sulphur recovery
    columns(b, [[6, 12, 1.2, 25], [10.6, 12, 0.9, 20], [14.6, 12, 1.0, 28], [32, 12, 1.3, 22], [36.4, 12, 1.0, 17]], tint(pale, -0.03), steel);
    const DR = new Bag();
    for (const [x, y, z, r, l] of [[22, 4.8, 9.4, 1.0, 7], [22, 4.8, 12.6, 1.0, 7], [22, 9.2, 11, 1.3, 7], [47.6, 5.4, 10, 1.4, 6]] as [number, number, number, number, number][]) hcyl(DR, x, y, z, r, l);
    for (const z of [-4.8]) for (let i = 0; i < 6; i++) hcyl(DR, 4 + i * 7.4, 0.8, z, 0.5, 5);
    DR.put(b, lag);
    // banks of fin-fan coolers on the rack
    boxes(b, linspace(7, 4, 46).map((x) => [x, 9.6, 0, 5.6, 0.9, 5] as Bx), tint(P.cladGrey, 0.14));
    { const F = new Bag(); for (const x of linspace(7, 4, 46)) for (const u of [-1.4, 1.4]) F.turn(x + u, 0, [[1.15, 10.5], [1.15, 10.95], [0, 10.7]], 6); F.put(b, P.cladGrey); }

    // ---- two chimneys with aviation bands
    const CH = new Bag(), BA = new Bag();
    for (const [x, h] of [[24, 56], [40, 50]]) {
      const r = (y: number): number => 2.3 - (y / h) * 1.0;
      CH.turn(x, -28, [[r(0), 0], [r(h), h], [r(h) - 0.25, h], [0, h - 1]], 10);
      for (const y of [h - 4.5, h - 12.5, h - 20.5]) BA.turn(x, -28, [[r(y) + 0.05, y], [r(y + 4) + 0.05, y + 4]], 10);
    }
    CH.put(b, P.concreteWhite); BA.put(b, P.cladRed);
    boxes(b, [[24, 56], [40, 50]].flatMap(([x, h]) => [[x + 1.4, h - 0.6, -28, 0.5, 0.5, 0.5], [x - 1.4, h - 0.6, -28, 0.5, 0.5, 0.5]] as Bx[]), P.neonRed, { jitter: false });
    smoke(b, [24, 56, -28], 1.5, 0xd2d2ce, 3);

    // ---- the flare: a thin pipe held up by a lattice, always alight
    const X = 53, Z = -34, FL: [V, V, number][] = [], fh = 56;
    const leg = (i: number, y: number): V => { const a = (i / 3) * Math.PI * 2, q = 3.6 - (y / fh) * 2.7; return [X + Math.sin(a) * q, y, Z + Math.cos(a) * q]; };
    for (let i = 0; i < 3; i++) { FL.push([leg(i, 0), leg(i, fh), 0.35]); for (let k = 0; k < 6; k++) FL.push([leg(i, (k * fh) / 6), leg(i + 1, ((k + 1) * fh) / 6), 0.18], [leg(i, ((k + 1) * fh) / 6), leg(i + 1, ((k + 1) * fh) / 6), 0.18]); }
    bars(b, FL, P.cladRed);
    b.cyl(0.6, 58, steel, { at: [X, 0, Z], segs: 8 });
    b.lathe([[0.35, 0], [1.2, 1.3], [0.9, 3.0], [0, 5.4]], 0xf29a3a, { at: [X, 58, Z], segs: 7, glow: true, rot: [0, 0, -0.35], jitter: false });
    b.light([X, 0, Z], 22, 0xff9a4a);

    // ---- the cooling tower: a row of timber and concrete cells with a fan in each
    const CT = new Bag(), FN = new Bag();
    CT.box(38, 1.2, 32, 32, 6.6, 8); for (const x of linspace(6, 22, 54)) CT.box(x, 0, 32, 0.4, 8.6, 8.4);
    for (const x of linspace(5, 25.2, 50.8)) FN.turn(x, 32, [[2.5, 7.8], [2.15, 9.2], [2.5, 10.8], [2.0, 9.2], [0, 9.0]], 9);
    CT.put(b, mix(P.oakSilver, P.concrete, 0.5)); FN.put(b, P.cladGreen);
    boxes(b, linspace(3, 2.2, 6.2).flatMap((y) => [1, -1].map((s) => [38, y, 32 + s * 4.02, 31.6, 0.35, 0.24] as Bx)), tint(P.oakSilver, -0.08));
    for (const x of [31.6, 44.4]) smoke(b, [x, 10.8, 32], 1.4, 0xeceeed, 2);

    // ---- loading rack on the railway, tank wagons
    track(b, -58, 58, -38, 1.68, 3);
    boxes(b, linspace(8, -24, 18).map((x) => [x, 0, -35.2, 0.35, 6.4, 0.35] as Bx), steel); b.box(46, 0.35, 2.4, steel, { at: [-3, 4.4, -35.2] });
    b.beam([-3, 6.5, -34.0], [-3, 6.9, -40.6], 47, 0.15, P.giSheet);
    b.loose(() => {
      boxes(b, linspace(6, -24, 14).map((x) => [x, 1.0, -38, 8.2, 0.4, 2.0] as Bx), P.oakDark);
      { const W = new Bag(); for (const x of linspace(6, -24, 14)) hcyl(W, x, 1.4, -38, 1.35, 8); W.put(b, P.sintexBlack); }
    });

    // ---- control room, offices, gate and wall with watch posts
    const off = P.limewash;
    b.box(16, 7.2, 7, off, { at: [-9.5, 0, 34.6] }); boxes(b, [3.5, 7.2].map((y) => [-9.5, y, 34.6, 17, 0.25, 8.4] as Bx), conc);
    plain(b, [1.2, 4.7].flatMap((y) => linspace(5, -15.2, -3.8).map((x) => [[x, y, 38.1], 1.8, 1.5] as [V, number, number])), '+z', P.concreteWhite);
    plain(b, [1.2, 4.7].flatMap((y) => linspace(4, -14.6, -4.4).map((x) => [[x, y, 31.1], 1.8, 1.5] as [V, number, number])), '-z', P.concreteWhite);
    b.box(12, 4.6, 6, P.brickRed, { at: [13.6, 0, 35.2] }); b.box(12.6, 0.3, 6.6, conc, { at: [13.6, 4.6, 35.2] });
    plain(b, [10, 13.6, 17.2].map((x) => [[x, 1.3, 38.2], 2.0, 1.2] as [V, number, number]), '+z', P.concreteWhite);
    const wall: Bx[] = [[-29, 0, 43, 58, 2.6, 0.3], [33, 0, 43, 50, 2.6, 0.3], [0, 0, -43, 116, 2.6, 0.3], [-58, 0, 1.7, 0.3, 2.6, 82.6], [58, 0, 1.7, 0.3, 2.6, 82.6]];
    boxes(b, wall, P.limewashOld);
    bars(b, wall.map(([x, , z, w, , d]) => [[x - (w > 1 ? w / 2 : 0), 3.1, z - (d > 1 ? d / 2 : 0)], [x + (w > 1 ? w / 2 : 0), 3.1, z + (d > 1 ? d / 2 : 0)], 0.08] as [V, V, number]), P.iron);
    for (const x of [-57, 57]) for (const z of [-41.6, 41.6]) {
      boxes(b, [[x, 0, z, 1.8, 4.4, 1.8], [x, 6.4, z, 2.8, 0.2, 2.8]], conc); b.box(2.2, 2.0, 2.2, P.windowDark, { at: [x, 4.4, z] });
    }
    boxes(b, [[-0.6, 0, 43, 1, 5, 1], [8.6, 0, 43, 1, 5, 1], [4, 4.6, 43, 11, 0.9, 2.6]], conc);
    b.box(6, 0.4, 0.06, P.hoardingRed, { at: [4, 4.85, 44.32], jitter: false });
    lorry(b, P.saffron, P.aluminium, [2, 0.08, 47], Math.PI, { tank: true });

    // ---- lights: a refinery never sleeps
    boxes(b, [...linspace(8, -48, 48).map((x) => [x, 5.4, 2.3, 0.5, 0.25, 0.3] as Bx), ...[7.4, 14.8, 22.2].flatMap((y) => [33.2, 40.8].map((x) => [x, y + 2.2, -9, 0.4, 0.4, 0.4] as Bx)), ...[4.4, 8.8, 13.2].map((y) => [26.6, y + 2, 14.6, 0.4, 0.4, 0.4] as Bx)], P.windowLit, { jitter: false });
    for (const [x, z] of [[4, 40], [4, -12], [22, 14], [37, -8], [-36, 22], [-3, -36], [46, 14], [-36, -4]]) b.light([x, 0, z], 11, 0xffd9a0);
    b.collider(116, 0.4, { at: [0, 0, -43] }); b.collider(58, 0.4, { at: [-29, 0, 43] }); b.collider(50, 0.4, { at: [33, 0, 43] }); b.collider(0.4, 86, { at: [-58, 0, 0] }); b.collider(0.4, 86, { at: [58, 0, 0] });

    // ---- the green belt: young and thin at first, grown up and closed later
    const TR = new Bag(), CR = new Bag(), CR2 = new Bag();
    const put = (x: number, z: number, i: number): void => { if (!later && i % 3 === 0) return; beltTree(TR, i % 2 ? CR : CR2, x, z, (later ? 8 : 4) * (0.85 + ((i * 7) % 5) * 0.09)); };
    let n = 0;
    for (const x of linspace(17, -61.5, 61.5)) { put(x, -46.8, n++); if (Math.abs(x - 4) > 7) put(x, 47, n++); }
    for (const z of linspace(12, -40, 40)) { put(-61.6, z, n++); put(61.6, z, n++); }
    b.lasting(() => { TR.put(b, P.bark, { jitter: false }); CR.put(b, P.leafDark, { jitter: false }); CR2.put(b, P.leaf, { jitter: false }); });

    // ================= 1999 and 2000: diesel desulphurisation and the hydrocracker
    if (later) {
      columns(b, [[52.4, 1.6 + 16.4, 1.5, 30]], pale, steel, { jitter: false });
      new Bag().turn(42.4, 11, [[1.7, 0], [1.7, 19], [0.9, 21], [0, 21.4]], 12).turn(42.4, 16.4, [[1.7, 0], [1.7, 19], [0.9, 21], [0, 21.4]], 12).put(b, P.cladGrey, { jitter: false });
      const F = new Bag(); frame(F, 42.4, 13.7, 5.6, 9.6, 3, 5.8); F.put(b, P.cladYellow, { jitter: false });
      // a radio mast by the offices
      const M: [V, V, number][] = [], q = (i: number, y: number): V => { const a = (i / 4) * Math.PI * 2 + 0.78, r = 2.6 - (y / 48) * 2.2; return [23.5 + Math.sin(a) * r, y, 36.8 + Math.cos(a) * r]; };
      for (let i = 0; i < 4; i++) { M.push([q(i, 0), q(i, 48), 0.22]); for (let k = 0; k < 4; k++) M.push([q(i, k * 12), q(i + 1, (k + 1) * 12), 0.14]); }
      bars(b, M, P.cladRed, { jitter: false }); b.box(0.5, 0.5, 0.5, P.neonRed, { at: [23.5, 48, 36.8], jitter: false });
    }
  },
};

/** A horizontal cylinder along x, 8 sides with ends, its underside at y. */
function hcyl(B: Bag, x: number, y: number, z: number, r: number, l: number): void {
  const n = 8, p = (i: number, s: number): V => [x + (s * l) / 2, y + r + Math.cos((i / n) * Math.PI * 2) * r, z + Math.sin((i / n) * Math.PI * 2) * r];
  for (let i = 0; i < n; i++) {
    B.quad(p(i, -1), p(i + 1, -1), p(i + 1, 1), p(i, 1));
    for (const s of [1, -1]) B.tri(p(i, s), p(i + 1, s), [x + (s * l) / 2, y + r, z]);
  }
}

function sphereGeo(x: number, y: number, z: number, r: number): THREE.BufferGeometry {
  const g = new THREE.SphereGeometry(r, 12, 8);
  g.translate(x, y, z);
  return g;
}

/** Framed windows without glazing bars: enough at this distance. */
function plain(b: Builder, list: readonly [V, number, number][], facing: '+z' | '-z', frame: number): void {
  panes(b, list.map(([[x, y, z], w, h]) => [[x, y - 0.12, z], w + 0.24, h + 0.24]), facing, frame, { jitter: false });
  panes(b, list, facing, P.windowDark, { out: 0.085, jitter: false });
}
