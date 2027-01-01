import { P, lamp, mix, tint, type BuildingDef } from '@ah/kit';
import { NJ, WATER, ground, stakes, sweep, type XY } from './shared';

/*
 * Stands alone, 40 × 26. The lake is at the back (-Z), the land and the road at the front (+Z). The
 * river's last reach runs along Z through the middle, 10 m wide between walls, dug by the model from
 * one end of the plot to the other. The bank runs along X.
 */
const QUAY = 5; // half the width of the water
const CREST = 2.6;
const SEC: XY[] = [[-9.4, 0], [-4.0, CREST], [2.8, CREST], [7.2, 0]]; // the bank's section: [z, y]
const DEPTH = 2.6;

export const floodGate: BuildingDef = {
  id: 'flood-gate',
  name: 'Flood gate and disaster store',
  style: 'Contemporary civil engineering',
  date: '2004',
  summary:
    'The newest gate of the town keeps out water, not people. When heavy rain lifts the lake above the river, the steel gate is let down between its concrete piers so that the lake cannot run back up into the streets, and pumps lift the river over the bank. ' +
    'The bank along the shore was raised as part of the great works on the lake of 1972 to 1997; the lake’s level itself is managed at its only natural outflow by a weir, first built at Nango in 1905 after the flood of 1896 and replaced in 1961. ' +
    'Beside the gate stands a store for the next disaster, earthquake or flood, a lesson taken from Kobe in 1995, and a map showing how deep the water could come.',
  materials: ['reinforced concrete', 'painted steel', 'precast concrete blocks', 'steel panels'],
  modelledOn:
    'The river-mouth gates and shore banks built round Lake Biwa from the 1970s on, as a type; no one gate is followed.',
  lookFor: [
    { label: 'Lift gate', note: 'A steel leaf stiffened with girders, hanging clear of the water in ordinary weather and lowered in grooves in the piers when the lake rises.', at: [0, 4.6, -1.1] },
    { label: 'Control house', note: 'Winches for the gate, kept high above any flood, with their own generator.', at: [0, 12.6, 0.9] },
    { label: 'Shore bank', note: 'Faced with concrete blocks towards the lake and with grass towards the town, with a path along the top.', at: [-13, 1.5, -6.6] },
    { label: 'Disaster store (bosai soko)', note: 'A prefabricated store with boats, blankets, water, rice, toilets and a generator for the people of the ward.', at: [13.2, 2.4, 12.4] },
    { label: 'Hazard map', note: 'Shows how deep each street would lie under water and where to go; the blue bands on the post mark the levels.', at: [-8.6, 2.0, 9.4] },
  ],
  build(b) {
    const conc = P.concrete;
    const pale = P.concreteWhite;
    // ---- the river, its walls and the water
    b.dig([[-QUAY - 2, -13], [QUAY + 2, -13], [QUAY + 2, 13], [-QUAY - 2, 13]], DEPTH, { slope: 1.6, color: mix(P.mud, P.concreteDark, 0.4), open: [0, 2] });
    b.box(QUAY * 2 + 0.1, 0.05, 26, P.water, { at: [0, WATER - 0.05, 0], mat: 'glass', ...NJ });
    b.sym((s) => {
      b.box(2.2, DEPTH + 0.12, 26, conc, { at: [s * (QUAY + 1.1), -DEPTH, 0], ...NJ });
      b.box(0.05, 0.5, 26, tint(conc, -0.12), { at: [s * (QUAY - 0.01), WATER - 0.2, 0], ...NJ });
      // rails along the wall, front and back of the bank
      for (const [z0, z1] of [[7.6, 12.8], [-12.8, -9.6]]) {
        for (let z = z0; z <= z1 + 0.01; z += (z1 - z0) / 3) b.box(0.07, 1.1, 0.07, P.steel, { at: [s * (QUAY + 0.3), 0.1, z], ...NJ });
        for (const y of [0.65, 1.15]) b.box(0.06, 0.06, z1 - z0, P.steel, { at: [s * (QUAY + 0.3), y, (z0 + z1) / 2], ...NJ });
      }
    });

    // ---- the bank each side of it: grass to the land, a facing of blocks to the lake
    const inner = QUAY + 0.9;
    b.sym((s) => {
      const p: [number, number][] = s > 0 ? [[inner, 0], [20, 0]] : [[-20, 0], [-inner, 0]];
      const xm = (s * (inner + 20)) / 2;
      const L = 20 - inner;
      b.solid(() => {
        sweep(b, p, SEC, P.turf);
        // block facing: a slab, joints across and along it, a toe beam
        const slope = Math.hypot(5.4, CREST);
        b.group({ at: [xm, CREST / 2 + 0.05, -6.7], rot: [-Math.atan2(CREST, 5.4), 0, 0] }, () => {
          b.box(L, 0.1, slope, pale, { ...NJ });
          for (let i = 1; i < 9; i++) b.box(0.06, 0.03, slope, P.concreteDark, { at: [-L / 2 + (L * i) / 9, 0.09, 0], ...NJ });
          for (let i = 1; i < 5; i++) b.box(L, 0.03, 0.06, P.concreteDark, { at: [0, 0.09, -slope / 2 + (slope * i) / 5], ...NJ });
        });
        b.box(L, 0.45, 0.5, conc, { at: [xm, 0, -9.5] });
        // the wing wall that ends the bank at the river: the same section, a hand higher
        b.extrude([[9.7, -0.3], [9.7, 0.3], [4.1, CREST + 0.3], [-2.9, CREST + 0.05], [-7.5, 0.3], [-7.5, -0.3]], 0.9, conc, { at: [s * (QUAY + 0.55), 0, 0], rotY: Math.PI / 2, ...NJ });
      });
      // the path along the top, and its rail on the lake side
      b.box(L, 0.06, 2.4, P.tarmac, { at: [xm, CREST, 1.3], ...NJ });
      for (let i = 0; i < 6; i++) b.box(0.08, 1.0, 0.08, P.steel, { at: [s * (inner + 1.4 + i * 2.45), CREST, -3.7], ...NJ });
      for (const y of [0.5, 0.95]) b.box(L - 1, 0.06, 0.06, P.steel, { at: [xm + s * 0.4, CREST + y, -3.7], ...NJ });
      // walking up and over it: shallow steps of deck
      b.deck(L, 6.8, CREST + 0.05, { at: [xm, 0, -0.6] });
      for (let i = 0; i < 8; i++) {
        const t = (i + 0.5) / 8;
        b.deck(L, 0.6, CREST * t, { at: [xm, 0, 7.2 - 4.4 * t] });
        b.deck(L, 0.72, CREST * t, { at: [xm, 0, -9.4 + 5.4 * t] });
      }
    });

    // ---- the piers, grooved for the gate, and the house on them
    const top = 11.0;
    b.sym((s) => {
      const x = s * (QUAY + 0.8);
      b.box(1.8, top + DEPTH, 1.5, pale, { at: [x, -DEPTH, -2.85], ...NJ });
      b.box(1.8, top + DEPTH, 1.5, pale, { at: [x, -DEPTH, -0.85], ...NJ });
      b.box(1.2, top + DEPTH, 0.5, tint(pale, -0.06), { at: [x + s * 0.3, -DEPTH, -1.85], ...NJ });
      b.box(2.0, 0.35, 3.8, conc, { at: [x, top * 0.62, -1.85], ...NJ });
      // painted level marks on the lake side
      for (let i = 0; i < 6; i++) b.panel(0.35, 0.25, i % 2 ? P.white : P.cladBlue, { at: [x, -0.8 + i * 0.5, -3.6], facing: '-z' });
      b.collider(1.8, 3.5, { at: [x, 0, -1.85] });
    });
    b.box(15.4, 0.4, 5.4, conc, { at: [0, top, -1.85], ...NJ });
    b.box(12.8, 2.7, 3.7, P.sidingBeige, { at: [0, top + 0.4, -1.85] });
    b.box(12.9, 0.7, 3.8, P.cladBlue, { at: [0, top + 0.4, -1.85] });
    b.shed(13.8, 4.9, 0.75, P.steelRoofBlue, { at: [0, top + 3.1, -1.85], high: '-z' });
    for (const x of [-4.4, -1.5, 1.5, 4.4]) {
      b.window(1.6, 1.1, { at: [x, top + 1.45, 0], facing: '+z', bars: [2, 1], frame: P.aluminium });
      b.window(1.6, 1.1, { at: [x, top + 1.45, -3.7], facing: '-z', bars: [2, 1], frame: P.aluminium });
    }
    b.panel(0.9, 2.0, P.cladGrey, { at: [6.4, top + 0.4, -1.4], facing: '+x' });
    b.panel(0.9, 0.9, P.windowDark, { at: [-6.4, top + 1.5, -1.85], facing: '-x' });
    // the rail round the deck
    for (const z of [0.7, -4.4]) for (const y of [0.55, 1.05]) b.box(15.2, 0.06, 0.06, P.steel, { at: [0, top + 0.4 + y, z], ...NJ });
    b.sym((s) => {
      for (const y of [0.55, 1.05]) b.box(0.06, 0.06, 5.1, P.steel, { at: [s * 7.6, top + 0.4 + y, -1.85], ...NJ });
      for (const z of [0.7, -4.4]) for (const x of [2.5, 5.0, 7.6]) b.box(0.06, 1.1, 0.06, P.steel, { at: [s * x, top + 0.4, z], ...NJ });
    });
    // the stair up the right-hand pier: flights to and fro on a steel frame
    const sx = 8.0;
    b.sym((s) => b.sym((t) => b.box(0.12, top - CREST + 0.4, 0.12, P.steel, { at: [sx + s * 0.75, CREST, -1.85 + t * 1.75], ...NJ })));
    for (let i = 0; i < 4; i++) {
      const ya = CREST + ((top + 0.3 - CREST) * i) / 4;
      const yb = CREST + ((top + 0.3 - CREST) * (i + 1)) / 4;
      const d = i % 2 ? 1 : -1;
      const x = sx + (i % 2 ? 0.38 : -0.38);
      b.beam([x, ya, -1.85 - d * 1.6], [x, yb, -1.85 + d * 1.6], 0.68, 0.12, P.steel, NJ);
      b.beam([x + (i % 2 ? 0.36 : -0.36), ya + 0.95, -1.85 - d * 1.6], [x + (i % 2 ? 0.36 : -0.36), yb + 0.95, -1.85 + d * 1.6], 0.05, 0.05, P.steel, NJ);
      b.box(1.6, 0.08, 0.7, P.steel, { at: [sx, yb - 0.06, -1.85 + d * 1.85], ...NJ });
    }

    // ---- the gate itself, hung clear of the water: a skin of plate, girders towards the land, cables
    const gy = 3.3, gh = 4.4, gz = -1.85;
    b.box(QUAY * 2 - 0.1, gh, 0.14, P.cladBlue, { at: [0, gy, gz - 0.15], ...NJ });
    for (const y of [0, 1.05, 2.1, 3.15, 4.2]) b.box(QUAY * 2 - 0.1, 0.18, 0.5, tint(P.cladBlue, 0.05), { at: [0, gy + y, gz + 0.12], ...NJ });
    for (let i = 0; i <= 6; i++) b.box(0.14, gh, 0.36, tint(P.cladBlue, -0.03), { at: [-4.85 + i * 1.617, gy, gz + 0.08], ...NJ });
    b.box(QUAY * 2 - 0.1, 0.12, 0.3, P.black, { at: [0, gy - 0.1, gz], ...NJ });
    b.sym((s) => b.box(0.07, top - gy - gh, 0.07, P.black, { at: [s * 3.4, gy + gh, gz], ...NJ }));
    b.sym((s) => b.box(0.5, 0.35, 0.4, P.steel, { at: [s * 3.4, gy + gh, gz], ...NJ }));

    // ---- the footbridge that carries the path across, on the land side of the gate
    b.box(12.2, 0.35, 2.4, conc, { at: [0, CREST - 0.32, 1.3], ...NJ });
    b.box(12.2, 0.04, 2.0, P.tarmac, { at: [0, CREST + 0.03, 1.3], ...NJ });
    for (const z of [0.18, 2.42]) {
      for (let i = 0; i < 7; i++) b.box(0.08, 1.1, 0.08, P.white, { at: [-5.7 + i * 1.9, CREST, z], ...NJ });
      for (const y of [0.55, 1.08]) b.box(11.6, 0.07, 0.07, P.white, { at: [0, CREST + y, z], ...NJ });
    }
    b.deck(12.4, 2.4, CREST + 0.06, { at: [0, 0, 1.3] });

    // ---- steps up the land side
    {
      const x = -13.5;
      b.stairs(2.2, CREST, 4.4, 13, pale, { at: [x, 0.02, 5.0] });
      b.sym((s) => b.beam([x + s * 1.1, 0.9, 7.2], [x + s * 1.1, CREST + 0.9, 2.8], 0.06, 0.06, P.steel, NJ));
      b.sym((s) => { for (const t of [0.05, 0.5, 0.95]) b.box(0.06, 0.95, 0.06, P.steel, { at: [x + s * 1.1, CREST * t, 7.2 - 4.4 * t], ...NJ }); });
    }

    // ---- the ground on the land side: tarmac, the store, boats, the map
    ground(b, 7.3, 19.8, 7.4, 13, P.tarmac, 0.05);
    ground(b, -19.8, -7.3, 8.4, 13, P.paving, 0.05);
    b.group({ at: [13.2, 0.05, 9.9] }, () => {
      const w = 7.6, d = 4.2, h = 2.9;
      b.box(w, 0.25, d, conc);
      b.box(w - 0.1, h, d - 0.1, P.sidingBeige, { at: [0, 0.25, 0] });
      for (let i = 0; i <= 8; i++) b.box(0.05, h, d + 0.02, tint(P.sidingBeige, -0.08), { at: [-w / 2 + 0.1 + (i * (w - 0.2)) / 8, 0.25, 0], ...NJ });
      b.shed(w + 0.5, d + 0.6, 0.45, P.cladGreen, { at: [0, h + 0.25, 0], high: '+z' });
      // one shutter up, the shelves inside; one down
      b.panel(2.8, 2.3, P.black, { at: [-1.9, 0.27, d / 2], facing: '+z', glow: false });
      for (const y of [0.45, 1.15, 1.8]) for (let i = 0; i < 4; i++) b.box(0.55, 0.42, 0.1, [P.kokera, P.cladBlue, P.hinoki, P.cream][(i + Math.round(y * 3)) % 4], { at: [-2.85 + i * 0.64, y, d / 2 + 0.06], ...NJ });
      b.panel(2.8, 2.3, P.aluminium, { at: [1.6, 0.27, d / 2], facing: '+z' });
      for (let k = 1; k < 7; k++) b.box(2.8, 0.03, 0.04, P.steel, { at: [1.6, 0.27 + k * 0.33, d / 2 + 0.07], ...NJ });
      b.panel(1.6, 0.35, P.doorGreen, { at: [0, 2.7, d / 2 + 0.02], facing: '+z' });
      b.window(0.9, 0.6, { at: [w / 2 - 0.05, 1.7, 0], facing: '+x', frame: P.aluminium });
      b.panel(0.8, 1.9, P.cladGrey, { at: [1.5, 0.25, -d / 2 + 0.05], facing: '-z' });
      // a lamp with a battery and a solar panel over the door
      b.box(1.8, 0.05, 1.1, P.solar, { at: [2.0, h + 0.95, -0.2], rot: [0.35, 0, 0], ...NJ });
      b.box(0.08, 0.5, 0.08, P.steel, { at: [2.0, h + 0.45, -0.2], ...NJ });
      b.box(0.5, 0.1, 0.16, P.windowLit, { at: [0, 3.0, d / 2 + 0.25], ...NJ });
      b.light([0, 0, d / 2 + 0.9], 3.6, 0xeaf0ff);
    });
    b.collider(7.6, 4.2, { at: [13.2, 0, 9.9] });
    // two rescue boats upturned on a rack
    for (let i = 0; i < 2; i++) {
      b.group({ at: [18.2, 0.35 + i * 0.75, 9.8] }, () => {
        b.sym((s) => b.box(1.5, 0.08, 0.1, P.steel, { at: [0, -0.02, s * 1.2] }));
        b.loose(() => { b.blob(0.65, i ? P.cladYellow : P.neonRed, { at: [0, 0.08, 0], stretch: [1, 0.5, 2.6], glow: false }); });
      });
    }
    b.sym((s) => b.sym((t) => b.box(0.08, 1.7, 0.08, P.steel, { at: [18.2 + s * 0.78, 0, 9.8 + t * 1.2] })));
    b.collider(1.8, 3.4, { at: [18.2, 0, 9.8] });
    // sandbags stacked ready
    b.loose(() => { for (let r = 0; r < 3; r++) for (let i = 0; i < 4 - r; i++) b.blob(0.32, mix(P.sand, P.white, 0.4), { at: [8.2 + (i + r / 2) * 0.55 - 0.5, 0.2 + r * 0.26, 8.2], stretch: [1, 0.5, 0.8], detail: 0 }); });
    // the hazard map, and the post banded with flood depths
    b.group({ at: [-8.6, 0, 9.3] }, () => {
      b.sym((s) => b.box(0.1, 2.3, 0.1, P.steel, { at: [s * 1.25, 0, 0] }));
      b.box(2.7, 1.5, 0.1, P.white, { at: [0, 0.8, 0] });
      b.box(0.9, 1.3, 0.03, P.cladBlue, { at: [-0.75, 0.9, 0.06], ...NJ });
      b.box(0.7, 1.0, 0.03, P.glass, { at: [0.0, 1.05, 0.06], ...NJ });
      b.box(0.8, 0.6, 0.03, P.cladYellow, { at: [0.72, 1.5, 0.06], ...NJ });
      b.box(0.8, 0.6, 0.03, P.leaf, { at: [0.72, 0.9, 0.06], ...NJ });
      b.beam([-0.5, 1.0, 0.09], [0.35, 2.15, 0.09], 0.1, 0.02, P.water, NJ);
      b.box(2.9, 0.08, 0.5, P.steel, { at: [0, 2.35, 0.1] });
      b.box(0.14, 3.0, 0.14, P.white, { at: [1.9, 0, 0] });
      for (const y of [0.5, 1.0, 2.0]) b.box(0.18, 0.16, 0.18, P.cladBlue, { at: [1.9, y, 0], ...NJ });
    });
    lamp(b, 'modern', [-17.8, 0, 9.2], 0);
    b.box(1.8, 0.45, 0.5, P.concreteWhite, { at: [-13, 0, 9.6] });
    // reeds at the foot of the bank on the lake side
    const reeds: { p0: [number, number, number]; p1: [number, number, number]; r: number }[] = [];
    for (let i = 0; i < 120; i++) {
      const s = i % 2 ? 1 : -1;
      const x = s * b.range(8.5, 19.5);
      const z = b.range(-12.7, -10.6);
      reeds.push({ p0: [x, 0, z], p1: [x + b.range(-0.3, 0.3), b.range(1.4, 2.3), z + b.range(-0.2, 0.3)], r: 0.04 });
    }
    b.lasting(() => { stakes(b, reeds, mix(P.reed, P.leaf, 0.45)); });
  },
};
