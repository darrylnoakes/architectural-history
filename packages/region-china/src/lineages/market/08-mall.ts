import { P, car, tint, type Builder, type BuildingDef } from '@ah/kit';
import { strokes } from './shared';

/*
 * A mall in the new district (stands alone, 70 × 60): a three-storey box of glass and metal panels
 * round a skylit atrium, an LED wall across one corner, a cinema on the roof, a plaza in front with
 * electric scooters, and a ramp down to the car park under it. The cut-away takes the skylight off
 * to show the atrium.
 */

const X = 27.8; // half the width of the box
const ZF = 12; // its front
const ZB = -26; // its back
const FL = 5.5; // storey height
const TOP = 3 * FL; // 16.5
const AT = { x0: -7, x1: 7, z0: -13, z1: 1 }; // the atrium
const RING = 5; // depth of the galleries round it

/** A flat slab on a plan outline [x, z], from y0 up h, with holes. */
function planSolid(b: Builder, pts: [number, number][], h: number, color: number, y0 = 0, holes?: [number, number][][], mat?: 'glass'): void {
  const flip = (p: [number, number][]) => p.map(([x, z]) => [x, -z] as [number, number]);
  b.extrude(flip(pts), h, color, { at: [0, y0 + h / 2, 0], rot: [-Math.PI / 2, 0, 0], holes: holes?.map(flip), mat });
}

const rect = (x0: number, x1: number, z0: number, z1: number): [number, number][] => [
  [x0, z0],
  [x1, z0],
  [x1, z1],
  [x0, z1],
];

/** An electric scooter, about 1.6 m long along local X. */
function scooter(b: Builder, at: [number, number, number], rotY: number, color: number): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      for (const x of [-0.55, 0.55]) b.log(0.22, 0.08, 0x1d1d1f, { at: [x, 0, 0], axis: 'z', segs: 6, jitter: false });
      b.box(1.2, 0.35, 0.36, color, { at: [-0.05, 0.25, 0] });
      b.box(0.5, 0.12, 0.32, P.black, { at: [-0.3, 0.6, 0] });
      b.beam([0.5, 0.3, 0], [0.4, 1.05, 0], 0.08, 0.08, color);
      b.box(0.08, 0.06, 0.6, P.black, { at: [0.4, 1.05, 0] });
    });
  });
}

export const mall: BuildingDef = {
  id: 'mall',
  name: 'Shopping mall',
  style: 'Contemporary',
  date: '2010',
  summary:
    'From the 2000s the shopping of a Jiangnan city moved out to malls in its new districts, built by developers with the housing estates round them. ' +
    'This one is a box of glass and metal panels three storeys high round a skylit atrium, with chain stores and restaurants on every floor, a cinema on the roof and parking underneath, reached down a ramp. ' +
    'Its face to the plaza is a wall of glass and, across one corner, a screen of LEDs showing advertisements day and night. People arrive by electric scooter, car and metro; the old market streets inside the walls are restored for visitors.',
  materials: ['steel frame', 'reinforced concrete', 'glass curtain wall', 'aluminium panels', 'LED screen'],
  lookFor: [
    { label: 'LED wall', note: 'A screen of light-emitting diodes wrapped round the corner, showing advertisements; it lights the plaza at night.', at: [-X - 0.2, 10, ZF - 4] },
    { label: 'Atrium', note: 'A void through all three floors under a glass roof, lined with galleries of shops and crossed by escalators.', at: [0, TOP + 1, -6] },
    { label: 'Cinema on the roof', note: 'A windowless box of the cinema halls on top, where the auditoriums need no daylight.', at: [20.5, TOP + 7, 9.3] },
    { label: 'Car park ramp', note: 'A ramp down to the parking under the mall and the plaza.', at: [31.8, -1.2, 14] },
    { label: 'Electric scooters', note: 'The ordinary way to get about a Chinese city since the middle 2000s.', at: [-14, 1.0, 22.6] },
  ],
  build(b) {
    const panel = b.pick([P.aluminium, tint(P.aluminium, -0.04), P.cladGrey]);
    const dark = tint(P.cladGrey, -0.12);
    const D = ZF - ZB;
    const zc = (ZF + ZB) / 2;
    const hole = rect(AT.x0, AT.x1, AT.z0, AT.z1);

    // ---- the plaza: paving, planters with trees, benches
    b.box(63, 0.05, 30 - ZF, P.paving, { at: [-3.5, 0, (30 + ZF) / 2], jitter: false });
    for (let x = -32; x <= 26; x += 4.5) b.box(0.08, 0.06, 30 - ZF, tint(P.paving, -0.07), { at: [x, 0, (30 + ZF) / 2], jitter: false });
    for (const x of [-22, -8, 8, 22]) {
      b.box(3.2, 0.5, 3.2, P.concreteWhite, { at: [x, 0, 24] });
      b.box(3.0, 0.05, 3.0, P.soil, { at: [x, 0.5, 24], jitter: false });
      b.tree(6.5, { at: [x, 0.5, 24], kind: 'round' });
      b.box(3.0, 0.45, 0.7, P.concreteWhite, { at: [x, 0, 27.2] });
    }

    // ---- the box: ground floor all glass on the plaza, panels above, a deep canopy over the entrance
    b.box(2 * X, TOP, D, panel, { at: [0, 0, zc] });
    b.box(2 * X - 0.4, FL - 0.4, 0.1, P.glass, { at: [0, 0, ZF + 0.02], mat: 'glass' });
    for (let x = -X + 4; x < X; x += 4) b.box(0.15, FL - 0.4, 0.2, P.steel, { at: [x, 0, ZF + 0.08] });
    b.box(2 * X, 0.5, 0.3, dark, { at: [0, FL - 0.4, ZF + 0.05] });
    // a tall glazed entrance hall in the middle of the front, up through the building
    b.box(16, TOP - FL + 0.1, 0.12, P.glass, { at: [0, FL + 0.1, ZF + 0.05], mat: 'glass' });
    for (let x = -8; x <= 8; x += 2) b.box(0.12, TOP - FL, 0.25, P.steel, { at: [x, FL, ZF + 0.12] });
    b.box(20, 0.5, 5, dark, { at: [0, FL + 0.2, ZF + 2.5] });
    // bands of panels and a horizontal strip window on each upper floor
    for (let f = 1; f < 3; f++) {
      for (const s of [-1, 1]) {
        b.box(X - 8.5, 1.2, 0.1, P.glassDark, { at: [s * (8 + (X - 8) / 2), f * FL + 2.0, ZF + 0.03], mat: 'glass' });
        b.box(X - 8.5, 1.2, 0.1, P.glassDark, { at: [s * (8 + (X - 8) / 2), f * FL + 2.0, ZB - 0.03], mat: 'glass' });
      }
    }
    // brand signs: coloured panels with abstract marks, generic
    for (const [x, c] of [
      [-16, P.cladRed],
      [16, P.cladBlue],
    ] as [number, number][]) {
      b.box(7, 2.4, 0.2, c, { at: [x, TOP - 3.4, ZF + 0.1], glow: true });
      strokes(b, 6, 1.8, P.white, { at: [x, TOP - 3.1, ZF + 0.22], n: 4 });
    }
    b.box(10, 1.6, 0.3, P.cladWhite, { at: [0, TOP + 0.4, ZF - 0.2] });
    strokes(b, 9, 1.2, P.cladRed, { at: [0, TOP + 0.6, ZF - 0.04], n: 4 });

    // ---- the LED wall wrapped round the front-left corner, a grid of bright panels
    const led = [P.neonBlue, P.cladYellow, P.neonRed, P.cladGreen, P.white, P.cladBlue];
    const pick = () => b.pick(led);
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 3; j++) {
        b.box(3.4, 3.3, 0.3, pick(), { at: [-X + 1.8 + i * 3.5, FL + 0.4 + j * 3.4, ZF + 0.2], glow: true });
        b.box(0.3, 3.3, 3.4, pick(), { at: [-X - 0.2, FL + 0.4 + j * 3.4, ZF - 1.8 - i * 3.5], glow: true });
      }
    }
    b.light([-X + 6, 0, ZF + 6], 12, 0xa0c8ff);

    // ---- the roof: a slab with the atrium hole, the skylight (off in the cut-away), the cinema, plant
    const gal = rect(AT.x0 - RING, AT.x1 + RING, AT.z0 - RING, AT.z1 + RING);
    planSolid(b, rect(-X, X, ZB, ZF), 0.4, P.concreteDark, TOP, [gal]);
    if (!b.cutaway) planSolid(b, gal, 0.4, P.concreteDark, TOP, [hole]);
    b.box(2 * X, 1.0, 0.3, panel, { at: [0, TOP, ZF - 0.15] });
    b.box(2 * X, 1.0, 0.3, panel, { at: [0, TOP, ZB + 0.15] });
    for (const s of [-1, 1]) b.box(0.3, 1.0, D, panel, { at: [s * (X - 0.15), TOP, zc] });
    if (!b.cutaway) {
      b.gable(AT.x1 - AT.x0, AT.z1 - AT.z0, 2.0, P.glass, { at: [0, TOP + 0.4, (AT.z0 + AT.z1) / 2], ridge: 'z', thick: 0.06, mat: 'glass', wall: P.glass });
      for (let z = AT.z0; z <= AT.z1; z += 3) b.beam([AT.x0, TOP + 0.45, z], [0, TOP + 2.45, z], 0.15, 0.2, P.steel);
    }
    // the cinema: a dark box on the front half of the roof, its name sign facing the plaza
    const CZ0 = -22;
    const CZ1 = 9;
    const CX = (AT.x1 + RING + 0.6 + X - 0.5) / 2;
    const CW = X - 0.5 - (AT.x1 + RING + 0.6);
    b.box(CW, 8.5, CZ1 - CZ0, dark, { at: [CX, TOP + 0.4, (CZ0 + CZ1) / 2] });
    b.box(CW + 0.4, 0.4, CZ1 - CZ0 + 0.4, tint(dark, 0.08), { at: [CX, TOP + 8.9, (CZ0 + CZ1) / 2] });
    b.box(CW - 3, 2.2, 0.3, P.lacquerBlack, { at: [CX, TOP + 4.5, CZ1 + 0.15] });
    strokes(b, CW - 4.5, 1.6, P.neonBlue, { at: [CX, TOP + 4.8, CZ1 + 0.32], n: 3, weight: 0.11 });
    for (const x of [-20, -14]) b.box(4, 2.5, 6, P.steel, { at: [x, TOP + 0.4, -20] });

    // ---- the atrium, seen in the cut-away: floors as galleries round the void, glass balustrades, escalators
    for (let f = 1; f < 3; f++) {
      planSolid(b, rect(AT.x0 - RING, AT.x1 + RING, AT.z0 - RING, AT.z1 + RING), 0.35, P.concreteWhite, f * FL - 0.35, [hole]);
      for (const [x0, z0, x1, z1] of [
        [AT.x0, AT.z0, AT.x1, AT.z0],
        [AT.x0, AT.z1, AT.x1, AT.z1],
        [AT.x0, AT.z0, AT.x0, AT.z1],
        [AT.x1, AT.z0, AT.x1, AT.z1],
      ]) {
        const len = Math.hypot(x1 - x0, z1 - z0);
        b.box(x0 === x1 ? 0.05 : len, 1.0, x0 === x1 ? len : 0.05, P.glassGreen, { at: [(x0 + x1) / 2, f * FL, (z0 + z1) / 2], mat: 'glass', glow: false });
      }
    }
    b.box(AT.x1 - AT.x0, 0.1, AT.z1 - AT.z0, tint(P.granite, -0.1), { at: [0, 0.01, (AT.z0 + AT.z1) / 2], jitter: false });
    // shopfronts round the void on each floor, in bright panels
    for (let f = 0; f < 3; f++) {
      for (let k = 0; k < 5; k++) {
        const c = b.pick([P.cladRed, P.cladYellow, P.cladBlue, P.cladWhite, P.cladGreen]);
        const x = AT.x0 - RING + 2.4 + k * 4.8;
        b.box(4.2, 3.6, 0.2, c, { at: [x, f * FL, AT.z0 - RING + 0.1] });
        b.box(4.2, 3.6, 0.2, c, { at: [x, f * FL, AT.z1 + RING - 0.1] });
      }
      for (const s of [-1, 1]) {
        for (let k = 0; k < 4; k++) {
          const c = b.pick([P.cladRed, P.cladYellow, P.cladBlue, P.cladWhite, P.cladGreen]);
          b.box(0.2, 3.6, 4.2, c, { at: [s * (AT.x1 + RING - 0.1), f * FL, AT.z0 - RING + 2.5 + k * 4.75] });
        }
      }
    }
    for (let f = 0; f < 2; f++) {
      const z = (AT.z0 + AT.z1) / 2 + (f ? 3 : -3);
      b.beam([-6, f * FL + 0.3, z], [6, (f + 1) * FL, z], 1.2, 0.5, P.steel);
    }

    // ---- the ramp down to the car park, along the east side, between retaining walls
    const rx0 = 30.0; // inner face of the west retaining wall
    const rx1 = 33.6; // inner face of the east one
    const rz0 = 4; // the head wall at the bottom, with the way in
    const rz1 = 27; // the top of the ramp
    const dep = 3.6;
    b.dig(rect(rx0 - 2, 35, rz0 - 2, rz1 + 1), dep, { color: P.concreteDark });
    b.beam([(rx0 + rx1) / 2, 0.02, rz1 + 1], [(rx0 + rx1) / 2, -dep + 0.2, rz0 + 1.5], rx1 - rx0, 0.3, P.tarmac);
    b.box(rx1 - rx0, 0.3, 1.5, P.tarmac, { at: [(rx0 + rx1) / 2, -dep - 0.1, rz0 + 0.75] });
    // fill behind the walls (2 m of ground carried over the sloping sides of the cut)
    b.box(rx0 - (rx0 - 2), dep + 0.05, rz1 - rz0 + 3, P.concrete, { at: [rx0 - 1, -dep, (rz0 + rz1 + 1) / 2 - 1] });
    b.box(35 - rx1, dep + 0.05, rz1 - rz0 + 3, P.concrete, { at: [(35 + rx1) / 2, -dep, (rz0 + rz1 + 1) / 2 - 1] });
    b.box(rx1 - rx0, dep + 0.05, 2, P.concrete, { at: [(rx0 + rx1) / 2, -dep, rz0 - 1] });
    for (const x of [rx0 - 0.15, rx1 + 0.15]) b.box(0.3, 1.1, rz1 - rz0, P.concreteWhite, { at: [x, 0, (rz0 + rz1) / 2] });
    b.box(rx1 - rx0 + 0.6, 1.0, 0.3, P.concreteWhite, { at: [(rx0 + rx1) / 2, 0, rz0 - 0.15] });
    b.panel(rx1 - rx0 - 0.6, 2.6, P.windowDark, { at: [(rx0 + rx1) / 2, -dep + 0.1, rz0], facing: '+z', glow: false });
    b.box(rx1 - rx0 + 1.2, 0.3, 3, P.steel, { at: [(rx0 + rx1) / 2, 1.0, rz0 + 1.0] });
    b.box(rx1 - rx0, 0.6, 0.2, P.cladYellow, { at: [(rx0 + rx1) / 2, 0.4, rz0 + 2.5] });
    car(b, 'modern', P.white, [(rx0 + rx1) / 2, -1.6, 16], Math.PI);

    // ---- on the plaza: scooters parked in a row, a car at the kerb
    for (let k = 0; k < 9; k++) scooter(b, [-18 + k * 0.8, 0.05, 22.6], Math.PI / 2, b.pick([P.white, P.cladBlue, P.cladRed, P.black, P.cladYellow]));
    for (let k = 0; k < 6; k++) scooter(b, [12 + k * 0.8, 0.05, 20.4], Math.PI / 2, b.pick([P.white, P.cladBlue, P.black, P.cladGreen]));
    car(b, 'modern', b.pick([P.black, P.cladGrey, P.white]), [-27, 0.05, 27.5], Math.PI / 2);
    b.light([0, 0, ZF + 4], 14, 0xffe8c0);
    b.light([18, 0, ZF + 8], 9, 0xffe8c0);

    b.collider(2 * X, D, { at: [0, 0, zc] });
    b.collider(1, rz1 - rz0, { at: [rx0 - 0.15, 0, (rz0 + rz1) / 2] });
    b.collider(1, rz1 - rz0, { at: [rx1 + 0.15, 0, (rz0 + rz1) / 2] });
  },
};
