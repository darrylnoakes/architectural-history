import { P, autoRickshaw, car, mix, spread, tint, type BuildingDef } from '@ah/kit';
import { acUnit, blackTank, coach, dish, voids } from './shared';

/*
 * An eight-storey slab at the back left of its plot, a glazed restaurant at its foot, coaches on the
 * forecourt and a walled banquet lawn down the right side.
 */
const X0 = -17.2, X1 = 2.2, ZB = -14.6, ZF = -1.6;
const G = 4.4, ST = 3.1, N = 7; // ground floor, storey, storeys above it
const TOP = G + N * ST;
const SX = -1.6; // the lift shaft
const BAY = 3.1;

export const pilgrimsHotel: BuildingDef = {
  id: 'pilgrims-hotel',
  name: 'Pilgrims’ hotel on the temple road',
  style: 'After liberalisation, panel and mirror glass',
  date: 'c. 2014',
  summary:
    'A family hotel of eight storeys on the way to the temples. Pilgrims now come from all over India for a weekend, by car along the expressway opened in 2012 or by the coachload, and they want a lift, a bathroom, cold air and a vegetarian restaurant. ' +
    'The frame is concrete like that of any block of flats; what the street sees is a skin of cream and maroon aluminium panels, a shaft of mirror glass and a plaster crest. ' +
    'Beside it a walled lawn is let for weddings. The old free lodging has not gone: ashrams and dharamshalas nearby still take pilgrims for little or nothing.',
  materials: ['reinforced concrete', 'aluminium composite panels', 'mirror glass', 'granite and tile cladding', 'moulded plaster'],
  lookFor: [
    { label: 'Panel cladding', note: 'Thin sheets of aluminium with a plastic core, screwed to a light frame in front of the wall. They go up in weeks and can be changed when the fashion does.', at: [-15.6, 15.5, ZF + 0.5] },
    { label: 'Mirrored lift shaft', note: 'Reflective glass over the lift and stair. It marks the entrance and says that the building is new.', at: [SX, 19, ZF + 1.8] },
    { label: 'Balconies too small to use', note: 'Each is deep enough to stand on, or to dry a towel. They mostly give the front something to do and hide the air-conditioners.', at: [-9.5, G + 3 * ST + 1.2, ZF + 1.0] },
    { label: 'Lotus and flute', note: 'Plaster signs of Krishna, whose country this is, in place of a name in lights.', at: [SX, TOP + 4.3, ZF + 1.2] },
    { label: 'Banquet lawn', note: 'Artificial grass, a canopy and a stage behind a wall. Weddings of several hundred guests are often the best business of the year.', at: [10, 4.6, -7] },
    { label: 'Tanks on the roof', note: 'Town water comes for a few hours a day, so every building stores its own in black plastic tanks.', at: [-13.8, TOP + 2.4, -11.5] },
  ],
  modelledOn: 'Generic, after the hotels and guest houses built along the roads to Vrindavan since about 2005.',
  influences: ['glass-box'],
  build(b) {
    const cream = b.pick([P.cream, mix(P.cream, P.acpSilver, 0.3), P.danchiCream]);
    const maroon = b.pick([P.claddingRed, P.doorRed, tint(P.claddingRed, -0.05)]);
    const wall = P.pebbledash;
    const W = X1 - X0, D = ZF - ZB, xc = (X0 + X1) / 2, zc = (ZF + ZB) / 2;

    // ---- the forecourt and the lawn
    b.box(35.4, 0.06, 15, P.paving, { at: [0, 0, 7.9], jitter: false });
    b.box(3.4, 0.06, 1.6, P.paving, { at: [1.4, 0, -0.4], jitter: false });
    b.box(14.4, 0.06, 15.2, P.cladGreen, { at: [10.2, 0, -7.8], jitter: false });
    b.box(35.4, 0.05, 1.2, P.concrete, { at: [0, 0, -15], jitter: false });

    // ---- the tower: floors above a glazed ground floor
    b.box(W, G, D, wall, { at: [xc, 0, zc] });
    b.box(W, TOP - G, D, wall, { at: [xc, G, zc] });
    b.box(W + 0.5, 0.9, 0.5, maroon, { at: [xc, G - 0.75, ZF + 0.15], jitter: false });
    // the panel skin: two maroon stripes on a cream field, proud of the wall
    const mids = spread(5, X0 + 1.7, X0 + 1.7 + 4 * BAY); // window bays, left of the shaft
    const fieldW = SX - 1.9 - X0;
    b.box(fieldW, TOP - G + 1.2, 0.2, cream, { at: [X0 + fieldW / 2, G + 0.15, ZF + 0.1], jitter: false });
    for (const i of [0, 3]) b.box(BAY - 0.7, TOP - G + 2.0, 0.24, maroon, { at: [mids[i]!, G + 0.15, ZF + 0.16], jitter: false });
    b.box(X1 - SX - 1.7, TOP - G + 1.2, 0.2, cream, { at: [(X1 + SX + 1.7) / 2, G + 0.15, ZF + 0.1], jitter: false });
    // panel joints
    for (let k = 1; k < N; k++) b.box(fieldW, 0.05, 0.03, tint(cream, -0.14), { at: [X0 + fieldW / 2, G + k * ST, ZF + 0.2], jitter: false });
    const wins: [number, number, number, number][] = [];
    for (let k = 0; k < N; k++) for (const x of mids) wins.push([x, G + k * ST + 0.75, 1.5, 1.8]);
    voids(b, P.windowDark, wins, { at: [0, 0, ZF + 0.27], square: true });
    // balconies: a slab and a strip of green glass
    for (let k = 0; k < N; k++)
      for (const i of [1, 2, 4]) {
        b.box(2.2, 0.14, 0.75, P.white, { at: [mids[i]!, G + k * ST + 0.32, ZF + 0.55], jitter: false });
        b.box(2.2, 0.8, 0.05, P.glassGreen, { at: [mids[i]!, G + k * ST + 0.46, ZF + 0.9], jitter: false, glow: false });
      }
    // ---- the mirrored shaft, running up past the roof
    b.box(3.4, TOP - 1.2, 1.4, P.mirrorGlass, { at: [SX, G - 0.2, ZF + 0.6], mat: 'glass', jitter: false });
    b.sym((s) => b.box(0.18, TOP + 2.6 - G + 0.2, 1.6, P.acpSilver, { at: [SX + s * 1.72, G - 0.2, ZF + 0.6], jitter: false }));
    for (let k = 1; k <= N; k++) b.box(3.4, 0.06, 0.04, P.acpSilver, { at: [SX, G + k * ST, ZF + 1.31], jitter: false });
    b.box(4.4, 0.3, 2.4, maroon, { at: [SX, TOP + 2.6, ZF + 0.3], jitter: false });
    b.box(3.4, 2.7, 2.6, wall, { at: [SX, TOP, ZF - 1.2] });

    // ---- the crest: an open lotus and a flute laid across it
    b.group({ at: [SX, TOP + 2.9, ZF + 0.6] }, () => {
      const petal: [number, number][] = [[0, 0], [0.42, 0.6], [0.36, 1.15], [0, 1.75], [-0.36, 1.15], [-0.42, 0.6]];
      for (const [i, a] of [-1.15, 1.15, -0.6, 0.6, 0].entries()) b.extrude(petal, 0.14, i < 2 ? P.distemperPink : tint(P.distemperPink, 0.05), { at: [0, 0.1, i * 0.05], rot: [0, 0, a], jitter: false });
      b.beam([-1.7, 0.75, 0.42], [1.7, 1.75, 0.42], 0.18, 0.18, P.kalashGold, { jitter: false });
      b.box(1.6, 0.18, 0.5, P.kalashGold, { jitter: false });
    });

    // ---- ground floor: restaurant glass, the canopy, a lit sign without a name
    b.box(fieldW - 0.6, 2.9, 0.16, P.glassDark, { at: [X0 + fieldW / 2, 0.35, ZF + 0.06], jitter: false });
    for (const x of spread(6, X0 + 0.4, SX - 2.2)) b.box(0.4, G, 0.4, maroon, { at: [x, 0, ZF + 0.12], jitter: false });
    b.box(5.2, 0.35, 4.4, P.acpSilver, { at: [SX, 3.5, ZF + 2.9], jitter: false });
    b.sym((s) => b.cyl(0.18, 3.5, P.stainless, { at: [SX + s * 2.1, 0, ZF + 4.6], segs: 8 }));
    b.box(3.2, 0.3, 3.6, P.granite, { at: [SX, 0, ZF + 2.4] });
    b.panel(2.4, 2.6, P.windowDark, { at: [SX, 0.3, ZF + 1.3], facing: '+z' });
    b.box(7.4, 0.8, 0.14, P.islamicGreen, { at: [-10.8, G - 0.7, ZF + 0.5], jitter: false, glow: true });
    b.box(5.6, 0.2, 0.05, P.white, { at: [-10.8, G - 0.42, ZF + 0.59], jitter: false });

    // ---- the other three sides: render, windows, air-conditioners, drainpipes
    const back: [number, number, number, number][] = [];
    for (let k = 0; k < N; k++) for (const x of spread(6, -7.7, 7.7)) back.push([x, G + k * ST + 0.95, 1.2, 1.3]);
    voids(b, P.windowDark, back, { at: [xc, 0, ZB], rotY: Math.PI, square: true });
    b.sym((s) => {
      const side: [number, number, number, number][] = [];
      for (let k = 0; k < N; k++) for (const z of [-3.6, 3.6]) side.push([z, G + k * ST + 0.95, 1.2, 1.3]);
      voids(b, P.windowDark, side, { at: [s > 0 ? X1 : X0, 0, zc], rotY: (s * Math.PI) / 2, square: true });
      b.box(0.12, TOP + 0.9, 2.6, s > 0 ? maroon : cream, { at: [s > 0 ? X1 + 0.02 : X0 - 0.02, 0, zc], jitter: false });
    });
    for (let k = 0; k < N; k += 1) for (const i of [k % 3, 3 + (k % 3)]) acUnit(b, [xc - 7.7 + i * 3.08 + (i > 4 ? -1.5 : 1.5), G + k * ST + 0.7, ZB], '-z');
    for (const x of [-14, -7.5, -1]) b.box(0.12, TOP, 0.12, P.cladGrey, { at: [x, 0, ZB - 0.08] });

    // the service side: kitchen door, louvres and the diesel generator
    b.panel(1.4, 2.2, P.steel, { at: [-4, 0, ZB], facing: '-z' });
    voids(b, P.windowDark, [-14, -11, -8, 0].map((x) => [-x, 1.6, 1.6, 1.0]), { at: [0, 0, ZB], rotY: Math.PI, square: true });
    voids(b, P.windowDark, [-4, 0, 4].map((z) => [z, 1.6, 1.8, 1.2]), { at: [X0, 0, zc], rotY: -Math.PI / 2, square: true });
    b.box(2.6, 1.6, 0.6, P.cladGreen, { at: [-0.4, 0.05, ZB - 0.45], jitter: false });

    // ---- the roof
    b.box(W, 0.9, 0.2, wall, { at: [xc, TOP, ZB + 0.1] });
    b.sym((s) => b.box(0.2, 0.9, D, wall, { at: [s > 0 ? X1 - 0.1 : X0 + 0.1, TOP, zc] }));
    for (const [x, z] of [[-15.3, -12.5], [-13.8, -12.5], [-15.3, -10.9], [-13.8, -10.9]] as const) blackTank(b, [x, TOP, z], 0.68);
    for (const [x, z] of [[-10, -8], [-8.6, -8], [-10, -6.4]] as const) dish(b, [x, TOP, z], 0.4, 0.6);
    b.box(4.2, 0.12, 2.4, P.solar, { at: [-6.6, TOP + 0.9, -11.6], rot: [0.35, 0, 0] });
    b.box(4, 0.7, 0.2, P.steel, { at: [-6.6, TOP, -12.2] });

    // ---- the banquet lawn: wall, gate, canopy and stage
    const lx0 = 3.0, lx1 = 17.4, lz1 = -0.2;
    const lw = (lx0 + lx1) / 2;
    b.box(0.2, 2.4, 15, cream, { at: [lx1, 0, -7.7], jitter: false });
    b.box(lx1 - lx0, 2.4, 0.2, cream, { at: [lw, 0, -15.1], jitter: false });
    for (const [x, w] of [[lx0 + 2.4, 4.8], [lx1 - 2.4, 4.8]] as const) b.box(w, 2.4, 0.2, cream, { at: [x, 0, lz1], jitter: false });
    // the arch of cloth flowers over the way in
    b.loose(() => {
      b.sym((s) => b.box(0.6, 3.4, 0.6, P.sindoor, { at: [lw + s * 2.2, 0, lz1], jitter: false }));
      b.box(5.4, 0.7, 0.6, P.marigold, { at: [lw, 3.4, lz1], jitter: false });
    });
    // canopy: three peaks of white and pink cloth
    b.loose(() => {
      for (const [i, z] of [-4.4, -8.2].entries()) {
        b.pyramid(9.5, 3.6, 1.5, i ? P.distemperPink : P.white, { at: [lw, 3.1, z], jitter: false });
        for (const s of [-1, 1]) for (const dz of [-1.7, 1.7]) b.box(0.12, 3.1, 0.12, P.kalashGold, { at: [lw + s * 4.6, 0, z + dz] });
      }
      b.box(7, 0.7, 2.6, P.sindoor, { at: [lw, 0, -13.2], jitter: false });
      b.box(6.4, 2.8, 0.2, P.marigold, { at: [lw, 0.7, -14.4], jitter: false });
      b.box(2.6, 0.9, 0.8, P.kalashGold, { at: [lw, 0.7, -13.4], jitter: false });
      for (const x of [-4.4, -2.2, 2.2, 4.4]) b.cyl(0.75, 0.75, P.white, { at: [lw + x, 0, -6.3], segs: 8, jitter: false });
      // strings of lights along the wall and the canopy
      for (const x of spread(16, lx0 + 0.3, lx1 - 0.3)) if (Math.abs(x - lw) > 2.6) b.box(0.1, 0.1, 0.1, P.windowLit, { at: [x, 2.5, lz1 + 0.1], jitter: false });
      for (const x of spread(9, -4.6, 4.6)) b.box(0.1, 0.1, 0.1, P.windowLit, { at: [lw + x, 3.0, -2.6], jitter: false });
    });

    // ---- the forecourt: coaches two deep, a car, autorickshaws waiting for a fare
    coach(b, [-10.6, 0, 7.6], Math.PI / 2, P.white, P.saffron, { len: 11.4 });
    coach(b, [-8.4, 0, 11.4], Math.PI / 2, P.white, P.cladBlue, { len: 11.4 });
    car(b, 'modern', P.white, [5.4, 0, 4.4], 0.1);
    car(b, 'modern', P.acpSilver, [8.4, 0, 4.4], 0);
    autoRickshaw(b, [12.5, 0, 11.6], -Math.PI / 2);
    autoRickshaw(b, [15.6, 0, 11.4], -Math.PI / 2);
    b.box(0.3, 7, 0.3, P.steel, { at: [15.4, 0, 14.3] });
    b.box(3.2, 2.2, 0.2, P.hoardingYellow, { at: [15.4, 5, 14.6], jitter: false, glow: true });
    b.box(1.6, 1.2, 0.06, maroon, { at: [15.4, 5.5, 14.73], jitter: false });

    b.box(4.6, 0.06, 3.6, P.windowLit, { at: [SX, 3.44, ZF + 2.9], jitter: false });
    b.light([SX, 0, ZF + 4], 8, 0xf2f6ff);
    b.light([lw, 0, -6], 9, 0xffd8b0);
    b.light([-11, 0, ZF + 2.5], 6, 0xf2f6ff);

    b.collider(W, D + 0.6, { at: [xc, 0, zc] });
    b.collider(11.4, 2.5, { at: [-10.6, 0, 7.6] });
    b.collider(11.4, 2.5, { at: [-8.4, 0, 11.4] });
    b.collider(0.4, 15, { at: [lx1, 0, -7.7] });
    b.collider(lx1 - lx0, 1.6, { at: [lw, 0, -14.2] });
    b.collider(4.8, 0.4, { at: [lx0 + 2.4, 0, lz1] });
    b.collider(4.8, 0.4, { at: [lx1 - 2.4, 0, lz1] });
  },
};
