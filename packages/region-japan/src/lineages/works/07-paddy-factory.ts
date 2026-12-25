import { P, facingAngle, linspace, tint, type Builder, type BuildingDef, type Facing } from '@ah/kit';
import { bikeShed, bus, boxLorry, ground, plainCar, railing, signBars, worker } from './shared';

/*
 * A factory in the paddies, about 1965 (stands alone, 92 × 62): one low steel-framed hall under two
 * ridges of folded sheet, a two-storey office with a glass stair, a lawn with flagpoles, bicycle
 * sheds, and four buses drawn up for the end of the shift. A strip of the rice it was built on is
 * left along the right-hand side. Revision of 1980: cars in place of buses.
 */

const S = { x0: -43, x1: 28, z0: -28.5, z1: 5.5, h: 6.6, rise: 1.5 };
const W = S.x1 - S.x0;
const XC = (S.x0 + S.x1) / 2;
const SPAN = (S.z1 - S.z0) / 2;
const O = { x0: -40, x1: -12, z0: 7, z1: 15.5, fl: 3.5 };

/** The green cross that Japanese factories fly for safety at work, on a white board. */
function greenCross(b: Builder, s: number, x: number, y: number, z: number, facing: Facing): void {
  b.group({ at: [x, y, z], rotY: facingAngle(facing) }, () => {
    b.box(s, s, 0.08, P.white, { at: [0, 0, 0.04], jitter: false });
    b.box(s * 0.72, s * 0.24, 0.05, 0x1f8a4c, { at: [0, s * 0.38, 0.09], jitter: false });
    b.box(s * 0.24, s * 0.72, 0.05, 0x1f8a4c, { at: [0, s * 0.14, 0.1], jitter: false });
  });
}

export const paddyFactory: BuildingDef = {
  id: 'paddy-factory',
  name: 'Factory in the paddies',
  style: 'High-growth industrial, steel frame',
  date: 'c. 1965',
  summary:
    'A refrigerator factory put down in the rice fields a few minutes from the new expressway. The first section of the Meishin Expressway, from Ritto in Shiga to Amagasaki, opened on 16 July 1963, and electrical, bearing, plastics and sanitary-ware firms bought flat land beside it. ' +
    'The building is as plain as it could be made: one floor, so that the line can run straight, under a wide light steel roof of folded sheet that needs no boards or tiles. ' +
    'In front the firm shows its best face, with a lawn, flags and an office with a glazed stair. ' +
    'Buses brought in the hands from villages and new estates; many were farmers’ sons and daughters, and those who still had fields grew their rice on Sundays.',
  materials: ['steel frame', 'folded steel roofing sheet', 'corrugated cement and steel sheet', 'reinforced concrete office', 'aluminium windows and plate glass'],
  modelledOn:
    'Generic. Refrigerators have been made at Kusatsu, Shiga, since about 1969 in a works that its makers called a park factory; this one is smaller and simpler, and not a portrait of it',
  influences: ['danchi-2dk'],
  revisions: [
    { year: 1980, note: 'Most of the hands now drive to work. The bus stands have been painted out as parking bays, and one bus is enough.' },
  ],
  lookFor: [
    { label: 'Folded-sheet roof (seppan)', note: 'Steel sheet bent into deep ribs is stiff enough to span from beam to beam by itself, which made it the roof of Japanese factories and garages from the 1960s.', at: [10, 8.1, 0.8] },
    { label: 'Ridge ventilators', note: 'A long raised hood on each ridge lets out the heat of the presses and paint ovens.', at: [-6, 9.0, -2.4] },
    { label: 'Glass stair', note: 'The one showpiece: a stair seen from the road, by day and, lit up, by night.', at: [-13.6, 5.5, 16.1] },
    { label: 'Safety board', note: 'A green cross and a slogan of the month, here only as bars of colour, remind the shift to go home unhurt.', at: [6.5, 4.9, 6.0] },
    { label: 'The last paddy', note: 'The fields run up to the fence. The factory stands on earth trucked in to lift it above their water.', at: [41.5, 0.7, 4] },
  ],
  build(b) {
    const sheet = b.pick([P.cladWhite, tint(P.sidingBeige, 0.05), tint(P.cladWhite, -0.03)]);
    const roof = b.pick([tint(P.totanBlue, 0.12), P.sidingGrey, tint(P.cladGreen, 0.12)]);
    const trim = tint(P.steel, -0.1);
    const late = b.since(1980);

    // ---- the ground: a concrete apron, a lawn, the paddy
    ground(b, [[-45.6, 30.4], [-45.6, -30.6], [36.2, -30.6], [36.2, 30.4]], tint(P.concreteDark, 0.03));
    ground(b, [[-44, 18], [-9, 18], [-9, 24], [-44, 24]], P.grass, { y: 0.03 });
    ground(b, [[37.6, 30], [37.6, -30], [45.4, -30], [45.4, 30]], P.paddyWater, { y: 0 });
    for (const x of linspace(6, 38.4, 44.6)) for (const z of [-19.6, 0.4, 20.4]) b.box(0.5, 0.42, 18, P.paddyGreen, { at: [x, 0.02, z] });
    for (const z of [-9.6, 10.4, 29.8, -29.8]) b.box(8.4, 0.35, 0.7, P.grassDry, { at: [41.4, 0, z] });
    b.box(0.6, 0.4, 60.6, P.grassDry, { at: [45.6, 0, 0] });
    b.box(0.5, 0.55, 61, P.concrete, { at: [36.9, 0, 0] });

    // ---- the hall: concrete dado, sheet walls, a strip of windows under the eave
    const zc = (S.z0 + S.z1) / 2;
    b.box(W, S.h, S.z1 - S.z0, sheet, { at: [XC, 0, zc] });
    b.box(W + 0.16, 1.1, S.z1 - S.z0 + 0.16, P.concrete, { at: [XC, 0, zc] });
    b.sym((s) => {
      const f = s > 0 ? '+z' : '-z';
      const z = s > 0 ? S.z1 : S.z0;
      b.panel(W - 1.6, 1.3, P.glass, { at: [XC, 4.7, z], facing: f, mat: 'glass' });
      for (const x of linspace(16, S.x0 + 0.8, S.x1 - 0.8)) b.box(0.14, 5.4, 0.14, trim, { at: [x, 1.1, z + s * 0.08], jitter: false });
      b.box(W + 0.5, 0.3, 0.4, trim, { at: [XC, S.h - 0.25, z + s * 0.3] });
    });
    b.sym((s) => {
      const x = s > 0 ? S.x1 : S.x0;
      for (const k of [-1, 1]) {
        b.panel(4.4, 4.2, tint(P.steel, 0.05), { at: [x, 0.05, zc + k * 8.5], facing: s > 0 ? '+x' : '-x' });
        b.panel(9, 0.9, P.glass, { at: [x, 5.0, zc + k * 8.5], facing: s > 0 ? '+x' : '-x', mat: 'glass' });
      }
    });
    // the roof: two ridges side by side, ribbed, each with its ventilator and its strips of clear sheet
    for (const k of [-1, 1]) {
      const rz = zc + (k * SPAN) / 2;
      b.gable(W, SPAN, S.rise, roof, { at: [XC, S.h, rz], overhang: 0.25, thick: 0.12, wall: sheet });
      const slope = Math.hypot(SPAN / 2, S.rise);
      const lift = (0.12 * slope) / (SPAN / 2);
      for (const s of [1, -1]) {
        for (const x of linspace(24, S.x0 + 0.4, S.x1 - 0.4)) b.beam([x, S.h + lift + 0.03, rz + s * (SPAN / 2)], [x, S.h + S.rise + lift + 0.03, rz], 0.35, 0.14, tint(roof, 0.04), { jitter: false });
        for (const x of [-34, -19, -4, 11]) b.beam([x, S.h + 0.35 + lift, rz + s * (SPAN / 2 - 1.6)], [x, S.h + S.rise - 0.35 + lift, rz + s * 1.7], 2.2, 0.12, P.glass, { mat: 'glass', jitter: false });
      }
      b.box(W - 8, 0.7, 1.1, trim, { at: [XC, S.h + S.rise - 0.05, rz] });
      b.box(W - 7.6, 0.14, 2.0, tint(roof, -0.05), { at: [XC, S.h + S.rise + 0.65, rz] });
    }
    // a water tank on legs, painted in the firm's colour
    b.sym((s) => b.sym((q) => b.beam([31.8 + s * 1.5, 0, -24 + q * 1.5], [31.8 + s * 1.0, 11, -24 + q * 1.0], 0.2, 0.2, trim)));
    b.cyl(1.9, 3, P.cladBlue, { at: [31.8, 11, -24], segs: 12 });
    b.cone(2.0, 0.8, tint(P.cladBlue, 0.05), { at: [31.8, 14, -24], segs: 12 });
    // the loading bay on the right, under a canopy
    b.box(5, 0.25, 13, roof, { at: [S.x1 + 2.5, 5, zc + 8.5] });
    boxLorry(b, P.cladBlue, P.cladWhite, [S.x1 + 5.0, 0.04, zc + 10.2], Math.PI / 2);

    // ---- the safety board on the hall
    b.box(13.5, 2.6, 0.12, P.white, { at: [6.5, 1.75, S.z1 + 0.24], jitter: false });
    greenCross(b, 2.1, 1.3, 2.0, S.z1 + 0.3, '+z');
    for (const [i, c] of [0x1f8a4c, P.cladRed, P.cladYellow].entries()) signBars(b, 3.0, 1.4, c, [4.9 + i * 3.1, 2.3, S.z1 + 0.32], '+z', 3);

    // ---- the office: two storeys of concrete frame, long windows, a glass stair at the end
    const ow = O.x1 - O.x0;
    const oxc = (O.x0 + O.x1) / 2;
    const ozc = (O.z0 + O.z1) / 2;
    const od = O.z1 - O.z0;
    const oh = O.fl * 2;
    b.box(ow, oh, od, P.tileWhite, { at: [oxc, 0, ozc] });
    for (const y of [O.fl - 0.35, oh - 0.1]) b.box(ow + 1.2, 0.4, od + 1.2, P.concreteWhite, { at: [oxc, y, ozc] });
    for (const f of [0, 1]) {
      for (const [z, face] of [[O.z1, '+z'], [O.z0, '-z']] as [number, Facing][]) {
        for (const x of linspace(6, O.x0 + 2.2, O.x1 - 5.2)) b.panel(3.4, 1.7, P.windowDark, { at: [x, f * O.fl + 0.95, z], facing: face });
        b.box(ow - 5, 0.06, 0.2, P.aluminium, { at: [oxc - 1.6, f * O.fl + 1.75, z], jitter: false });
      }
      b.panel(od - 2, 1.7, P.windowDark, { at: [O.x0, f * O.fl + 0.95, ozc], facing: '-x' });
    }
    // the stair tower, glazed from ground to roof, its flights showing through
    const tx = O.x1 - 1.6;
    b.box(3.8, oh + 2.4, 3.8, P.concreteWhite, { at: [tx, 0, ozc] });
    b.box(3.5, oh + 1.6, 2.6, P.glass, { at: [tx, 0.3, O.z1 - 0.9], mat: 'glass' });
    for (const x of [-1.7, 0, 1.7]) b.box(0.12, oh + 1.8, 0.12, P.aluminium, { at: [tx + x, 0.2, O.z1 + 0.42], jitter: false });
    for (const y of [1.9, 3.7, 5.4, 7.2]) b.box(3.6, 0.1, 0.12, P.aluminium, { at: [tx, y, O.z1 + 0.42], jitter: false });
    b.box(4.4, 0.3, 4.6, P.concreteWhite, { at: [tx, oh + 2.0, ozc + 2.2] });
    b.box(5.4, 0.22, 3.2, P.concreteWhite, { at: [tx - 4.6, 2.75, O.z1 + 1.5] });
    b.sym((s) => b.cyl(0.09, 2.75, P.steel, { at: [tx - 4.6 + s * 2.4, 0, O.z1 + 2.8], segs: 6 }));
    b.panel(2.6, 2.3, P.glassDark, { at: [tx - 4.6, 0.1, O.z1], facing: '+z', depth: 0.1 });
    b.box(ow - 8, 2.8, 1.6, sheet, { at: [oxc, 0, 6.2] }); // the link to the hall

    // ---- flagpoles, a clipped hedge, trees on the lawn
    for (const [i, c] of [P.white, P.cladBlue, P.white].entries()) {
      const x = -30 + i * 2.6;
      b.cyl(0.07, i === 1 ? 10.5 : 9.5, P.aluminium, { at: [x, 0, 21], rTop: 0.045, segs: 6 });
      b.box(1.7, 1.1, 0.03, c, { at: [x + 0.88, (i === 1 ? 10.5 : 9.5) - 1.3, 21], jitter: false });
      if (i === 0) b.log(0.3, 0.05, P.vendingRed, { at: [x + 0.88, 7.95 + 0.5 - 0.0, 21], axis: 'z', segs: 12, jitter: false });
      if (i === 2) greenCross(b, 1.0, x + 0.88, 8.25, 21, '+z');
    }
    b.box(24, 0.7, 0.9, P.hedge, { at: [-31, 0, 18.4] });
    for (const x of [-42, -37, -19, -12]) b.tree(x === -42 ? 6 : 5, { at: [x, 0, 21.6] });

    // ---- bicycle and motorcycle sheds along the fence
    bikeShed(b, 26, [-30.5, 0.04, 28], P.totanBlue, 11, Math.PI);
    b.box(0.12, 0.02, 0.12, P.white, { at: [-9, 0.04, 27], jitter: false });

    // ---- the gate, the gatehouse and a mesh fence
    const gx = -2;
    b.box(3.4, 2.7, 3.0, P.tileWhite, { at: [gx + 7.6, 0, 26.6] });
    b.box(4.2, 0.2, 3.8, P.concreteWhite, { at: [gx + 7.6, 2.7, 26.6] });
    b.panel(2.8, 1.2, P.windowDark, { at: [gx + 7.6, 1.1, 28.1], facing: '+z' });
    b.panel(2.4, 1.2, P.windowDark, { at: [gx + 5.9, 1.1, 26.6], facing: '-x' });
    b.sym((s) => b.box(0.8, 1.7, 0.8, P.concreteWhite, { at: [gx + s * 4.6, 0, 29.8] }));
    b.box(3, 1.3, 0.4, P.tileWhite, { at: [gx - 6.6, 0, 29.8] });
    signBars(b, 2.4, 0.8, P.cladBlue, [gx - 6.6, 0.25, 30.0], '+z', 5);
    const mesh = P.doorGreen;
    railing(b, -45.4, 30, gx - 8.2, 30, 1.6, mesh, 5);
    railing(b, gx + 5, 30, 36, 30, 1.6, mesh, 5);
    railing(b, -45.4, -30.4, 36, -30.4, 1.6, mesh, 6);
    railing(b, -45.4, -30.4, -45.4, 30, 1.6, mesh, 6);
    railing(b, 36.3, -30.4, 36.3, 30, 1.6, mesh, 6);
    for (const x of [9, 35]) {
      b.cyl(0.09, 7, P.steel, { at: [x, 0, 28.4], segs: 6, rTop: 0.06 });
      b.box(0.3, 0.12, 1.4, P.steel, { at: [x, 7, 27.8] });
      b.box(0.22, 0.04, 0.7, P.windowLit, { at: [x, 6.96, 27.4], jitter: false });
      b.light([x, 0, 27.4], 9, 0xe4eeff);
    }
    for (const [x, z, r] of [[-2, 17.2, 0], [-3.2, 18.4, 0.3], [0, 19.6, 1.2], [1.4, 20, 1], [-13, 19, 2]] as [number, number, number][]) worker(b, [x, 0.04, z], r, tint(P.sidingGrey, 0.03));

    b.collider(W, S.z1 - S.z0, { at: [XC, 0, zc] });
    b.collider(ow, od, { at: [oxc, 0, ozc] });
    b.collider(3.4, 3.0, { at: [gx + 7.6, 0, 26.6] });
    b.collider(26, 2.2, { at: [-30.5, 0, 28] });
    b.collider(0.4, 60, { at: [36.6, 0, 0] });

    // ---- the buses, or from 1980 the cars
    const stand = (x: number): void => void b.box(0.14, 0.02, 10, P.white, { at: [x, 0.036, 16], jitter: false });
    if (!late) {
      for (const [i, x] of [12.5, 18, 23.5, 29].entries()) {
        bus(b, i % 2 ? P.cream : P.white, [P.cladRed, P.cladBlue, P.cladGreen, P.cladRed][i], [x, 0.04, 16], Math.PI * (i === 3 ? 1 : 0));
        stand(x - 2.75);
      }
      stand(31.75);
    } else {
      bus(b, P.white, P.cladGreen, [32, 0.04, 16], 0);
      const cols = [P.white, P.cladYellow, P.steel, P.cladRed, P.white, P.doorBlue, P.cream, P.cladGreen, P.white, P.cladRed, P.steel, P.doorYellow];
      for (const [i, x] of linspace(7, 10.4, 27.2).entries()) {
        b.box(0.12, 0.02, 14, P.white, { at: [x - 1.4, 0.036, 16.6], jitter: false });
        if (i !== 4) plainCar(b, cols[i], [x, 0.04, 12.2], Math.PI);
        if (i !== 1) plainCar(b, cols[(i + 5) % 12], [x, 0.04, 20.8], 0);
      }
    }
  },
};
