import { P, car, mix, spread, tint, utilityPole, type BuildingDef } from '@ah/kit';
import { Bars, bicycle, crest } from './shared';

const X0 = -10.2;
const X1 = 7.0; // the curtain-walled block; the car park is to its right
const XC = (X0 + X1) / 2;
const W = X1 - X0;
const ZF = 7.6;
const ZB = -8.6;
const D = ZF - ZB;
const ZC = (ZF + ZB) / 2;
const G = 4.2; // ground floor
const FH = 3.25; // the four above
const TOP = G + 4 * FH;
const XCORE = X0 + 4.2; // the solid stair and lift bay at the left

export const glassBank: BuildingDef = {
  id: 'glass-bank',
  name: 'Branch bank and insurance office',
  style: 'High-growth modern, curtain wall',
  date: '1968',
  summary:
    'In the years of high growth wages began to go into bank accounts, savings poured in, and every bank wanted a bright new branch near the station. ' +
    'This one hangs a skin of glass and aluminium on a concrete frame: the wall that had been thick and closed since the storehouses is now a few millimetres of glass, and passers-by look straight into the hall. ' +
    'The upper floors are let to an insurance company, and the roof carries a neon sign meant to be read from the platform. ' +
    'The height is kept well within the general limit of 31 metres that stood until the 1960s.',
  materials: ['reinforced concrete', 'aluminium curtain wall', 'blue-green glass', 'mosaic tile', 'neon tube'],
  lookFor: [
    { label: 'Curtain wall', note: 'The glass and its aluminium frame carry nothing: they hang from the edges of the concrete floors like a curtain.', at: [2.5, 10.6, ZF + 0.2] },
    { label: 'Spandrel panels', note: 'The opaque blue-green bands hide the floor slabs and the space above the ceilings.', at: [-1.0, G + FH + 0.35, ZF + 0.2] },
    { label: 'Mural', note: 'An abstract mosaic beside the doors; banks and town halls of the 1960s often gave such walls to artists.', at: [X0 + 2.1, 2.1, ZF + 0.15] },
    { label: 'Roof sign', note: 'Neon tubes on a steel frame advertise the bank after dark. The tank beside it feeds the taps below.', at: [1.5, TOP + 2.8, 4.6] },
    { label: 'Cash machine', note: 'From the 1970s customers could draw money from a machine at the side of the doors without going to the counter.', at: [5.75, 1.5, ZF + 0.1] },
  ],
  modelledOn: 'A type: the branch offices built near the stations of provincial Japanese cities in the 1960s; no particular building',
  revisions: [
    { year: 1975, note: 'A cash dispenser has been put in by the entrance, with its own lit sign.' },
    { year: 2009, note: 'The branch has been cut back. Half of the banking hall is shuttered, a notice sends customers to a branch elsewhere, and the cash machine does most of the work. The neon has been taken down and its frame left on the roof.' },
  ],
  build(b) {
    const conc = P.concreteWhite;
    const alu = P.aluminium;
    const glass = P.glassGreen;
    const teal = mix(P.kawaraBlue, P.copperGreen, 0.55);
    const machine = b.since(1975);
    const shrunk = b.since(2009);

    // ---- the ground: tarmac, a pavement, parking to the right
    b.box(23.6, 0.03, 23.6, P.tarmac, { jitter: false });
    b.box(23.6, 0.12, 3.4, P.paving, { at: [0, 0, 10.0], jitter: false });
    const mk = new Bars(b, P.white);
    for (const z of [-7.6, -4.9, -2.2, 0.5, 3.2]) mk.box(4.0, 0.01, 0.12, 9.6, 0.03, z);
    mk.flush();

    // ---- the frame: floors and roof slab, the solid core, columns along the open ground floor
    b.box(W, TOP - G, D - 0.3, tint(P.glassDark, 0.02), { at: [XC, G, ZC], jitter: false, glow: false });
    b.box(W - 0.6, G, D - 1.6, tint(conc, -0.06), { at: [XC, 0, ZC - 0.6], jitter: false });
    b.box(XCORE - X0, TOP + 0.4, D + 0.1, conc, { at: [(X0 + XCORE) / 2, 0, ZC] });
    b.box(W + 0.24, 0.45, D + 0.24, conc, { at: [XC, G - 0.45, ZC], jitter: false });
    b.box(W + 0.3, 0.75, D + 0.3, conc, { at: [XC, TOP - 0.1, ZC], jitter: false });
    b.box(W - 0.3, 0.05, D - 0.3, P.asphalt, { at: [XC, TOP + 0.62, ZC], jitter: false });
    const cx = spread(4, XCORE + 0.3, X1 - 0.3);
    for (const x of cx) b.box(0.55, G - 0.4, 0.55, conc, { at: [x, 0, ZF - 0.35] });

    // ---- the curtain wall on the front and the right side
    const V = new Bars(b, glass, 'glass');
    const S = new Bars(b, teal);
    const M = new Bars(b, alu);
    const n = 10;
    const cw = (X1 - XCORE) / n;
    const m = 12;
    const dw = D / m;
    for (let f = 0; f < 4; f++) {
      const y = G + f * FH;
      for (let i = 0; i < n; i++) {
        V.box(cw - 0.06, FH - 1.0, 0.06, XCORE + (i + 0.5) * cw, y + 0.95, ZF);
        S.box(cw - 0.06, 0.9, 0.07, XCORE + (i + 0.5) * cw, y, ZF);
      }
      for (let i = 0; i < m; i++) {
        V.box(0.06, FH - 1.0, dw - 0.06, X1, y + 0.95, ZB + (i + 0.5) * dw);
        S.box(0.07, 0.9, dw - 0.06, X1, y, ZB + (i + 0.5) * dw);
      }
      for (const h of [0, 0.92]) M.box(X1 - XCORE, 0.07, 0.12, (X1 + XCORE) / 2, y + h - 0.03, ZF + 0.02).box(0.12, 0.07, D, X1 + 0.02, y + h - 0.03, ZC);
    }
    for (let i = 0; i <= n; i++) M.box(0.08, TOP - G, 0.2, XCORE + i * cw, G, ZF + 0.05);
    for (let i = 0; i <= m; i++) M.box(0.2, TOP - G, 0.08, X1 + 0.05, G, ZB + i * dw);
    V.flush();
    S.flush();
    M.flush();

    // ---- the back and the left side are plain: render, strip windows, the drains and the stair lights
    b.box(X1 - XCORE, TOP - G, 0.3, conc, { at: [(X1 + XCORE) / 2, G, ZB + 0.02] });
    for (let f = 0; f < 4; f++) {
      const y = G + f * FH + 1.0;
      for (const x of spread(4, XCORE + 1.7, X1 - 1.7)) b.window(2.4, 1.4, { at: [x, y, ZB - 0.13], facing: '-z', frame: alu, bars: [3, 1], border: 0.07 });
      b.window(0.7, 1.7, { at: [X0 + 2.1, y - 1.0, ZB - 0.05], facing: '-z', frame: alu, border: 0.07 });
      for (const z of [-5.6, 0, 5.0]) b.window(1.6, 1.3, { at: [X0, y, z], facing: '-x', frame: alu, bars: [2, 1], border: 0.07 });
    }
    b.panel(1.2, 2.2, P.steel, { at: [2.0, 0.05, ZB + 0.8 - 0.6], facing: '-z', depth: 0.1 });
    for (const x of [XCORE + 0.5, X1 - 0.5]) b.box(0.14, TOP, 0.14, P.sidingGrey, { at: [x, 0, ZB - 0.2], jitter: false });
    for (const [x, y] of [[0, 0.1], [1.0, 0.1], [4.4, 0.1]]) b.box(0.85, 0.95, 0.4, P.sidingBeige, { at: [x - 2, y, ZB - 0.4], jitter: false });

    // ---- the front of the core: a mosaic mural by the doors, the bank's crest high up
    b.panel(3.6, 3.0, P.tileMosaic, { at: [X0 + 2.1, 0.6, ZF + 0.05], depth: 0.05 });
    const art = [P.cladYellow, P.totanBlue, P.cladRed, P.kawaraBlue, P.copperGreen, P.cream];
    const tiles = art.map((c) => new Bars(b, c));
    for (let i = 0; i < 9; i++) for (let j = 0; j < 7; j++) {
      const wave = Math.sin(i * 0.75 + 0.6) * 1.6 + 2.6;
      const k = j < wave - 1 ? (i + j) % 2 : j < wave + 0.5 ? 4 : j < wave + 1.6 ? 3 : (i * 2 + j) % 5 === 0 ? 0 : 5;
      tiles[[1, 3, 0, 4, 2, 5][k]].box(0.36, 0.38, 0.03, X0 + 2.1 - 1.6 + i * 0.4, 0.72 + j * 0.41, ZF + 0.115);
    }
    tiles.forEach((t) => t.flush());
    crest(b, 0.95, [X0 + 2.1, TOP - 1.7, ZF + 0.05], '+z', P.kawaraBlue, conc);
    const groove = new Bars(b, tint(conc, -0.1));
    for (let f = 1; f < 5; f++) groove.box(XCORE - X0 + 0.02, 0.05, D + 0.12, (X0 + XCORE) / 2, G + (f - 1) * FH + 0.02, ZC);
    groove.flush();

    // ---- the roof: water tank on legs, lift house, and the sign frame
    b.box(3.6, 2.6, 4.6, conc, { at: [X0 + 2.3, TOP + 0.6, -2.0] });
    b.cyl(1.15, 1.9, P.sidingBeige, { at: [-3.4, TOP + 1.5, -4.6], segs: 14 });
    b.sym((s) => b.box(0.14, 0.95, 1.6, P.steel, { at: [-3.4 + s * 0.7, TOP + 0.6, -4.6] }));
    const sx = 1.5;
    const F = new Bars(b, P.steel);
    for (const x of spread(6, sx - 4.2, sx + 4.2)) F.box(0.1, 3.4, 0.1, x, TOP + 0.6, 4.4).box(0.08, 0.08, 1.6, x, TOP + 2.2, 3.6).box(0.08, 1.6, 0.08, x, TOP + 0.6, 2.8);
    for (const y of [1.2, 2.5, 3.9]) F.box(8.6, 0.1, 0.1, sx, TOP + y, 4.4);
    F.flush();

    // ---- the banking hall behind plate glass, its counter seen from the pavement
    const zg = ZF - 1.4;
    const bay = (cx[3] - cx[0]) / 3;
    b.panel(X1 - XCORE - 0.8, 2.6, P.cream, { at: [(XCORE + X1) / 2, 0.6, zg - 0.05], depth: 0.02, glow: false });
    b.box(7.0, 1.05, 0.5, P.keyaki, { at: [-0.6, 0.12, zg + 0.3] });
    b.box(7.1, 0.06, 0.6, P.cladWhite, { at: [-0.6, 1.17, zg + 0.3], jitter: false });
    for (const [i, x] of [-3, -1.2, 0.6].entries()) b.figure({ at: [x, 0.12, zg + 0.02 + 0.03 * i], color: P.kawaraBlue });
    b.box(X1 - XCORE, 0.12, 1.6, P.tileWhite, { at: [(XCORE + X1) / 2, 0, ZF - 0.75], jitter: false });
    const T = new Bars(b, P.windowLit);
    for (const x of spread(5, XCORE + 1.4, X1 - 1.4)) T.box(1.3, 0.05, 0.2, x, G - 0.52, ZF - 0.7);
    T.flush();
    const A = new Bars(b, alu);
    const zp = ZF - 0.02;
    for (let i = 0; i < 3; i++) {
      const x0 = cx[0] + i * bay;
      A.box(bay, 0.1, 0.12, x0 + bay / 2, 0.12, zp).box(bay, 0.1, 0.12, x0 + bay / 2, 2.55, zp);
      for (const k of i === 2 ? [0.5] : [0.33, 0.66]) A.box(0.07, G - 0.55, 0.1, x0 + bay * k, 0.12, zp);
    }
    A.flush();
    b.box(3.6, 0.14, 1.5, conc, { at: [cx[1] + bay / 2, 2.95, ZF + 0.75], jitter: false }); // canopy over the doors
    b.panel(0.05, 2.3, alu, { at: [cx[1] + bay / 2, 0.15, zp], depth: 0.1 });

    // ---- the car park side of the ground floor, and the street
    for (const z of spread(4, ZB + 2, ZF - 3.2)) b.window(2.2, 1.6, { at: [X1 - 0.3, 1.3, z], facing: '+x', frame: alu, bars: [3, 1], border: 0.07 });
    b.tree(4.5, { at: [10.4, 0.1, 9.6] });
    b.box(1.3, 0.3, 1.3, conc, { at: [10.4, 0, 9.6] });
    utilityPole(b, 'concrete', [-11.3, 0, 11.0], Math.PI / 2, { transformer: true, wires: 2, lamp: true });
    bicycle(b, [X0 + 1.0, 0.12, 9.0], 0.15, P.doorBlue);
    bicycle(b, [X0 + 1.7, 0.12, 9.0], 0.1, P.doorRed);
    bicycle(b, [X0 + 2.4, 0.12, 9.0], 0.2, P.black);

    // ---- what changes
    if (!shrunk) {
      const N = new Bars(b, P.neonBlue);
      const R = new Bars(b, P.neonRed);
      for (const y of [1.35, 3.8]) N.box(8.3, 0.12, 0.08, sx, TOP + y, 4.5);
      for (const x of [-4.1, 4.1]) N.box(0.12, 2.5, 0.08, sx + x, TOP + 1.35, 4.5);
      for (let i = 0; i < 4; i++) {
        R.box(1.05, 0.2, 0.1, sx - 1.0 + i * 1.35, TOP + 3.1, 4.5).box(1.05, 0.2, 0.1, sx - 1.0 + i * 1.35, TOP + 1.95, 4.5);
        R.box(0.2, 1.3, 0.1, sx - 1.0 + i * 1.35 + (i % 2 ? 0.25 : -0.25), TOP + 1.95, 4.5);
      }
      N.flush();
      R.flush();
      crest(b, 0.85, [sx - 2.9, TOP + 2.6, 4.45], '+z', P.neonBlue, P.black);
      car(b, 'sixties', P.white, [9.6, 0.03, -3.55], -Math.PI / 2);
      car(b, 'sixties', P.totanBlue, [9.6, 0.03, 1.85], -Math.PI / 2);
    } else {
      car(b, 'modern', P.sidingGrey, [9.6, 0.03, -3.55], -Math.PI / 2);
      // roller shutters across the left half of the hall, and the notice on them
      const sw = bay - 0.6;
      for (const x of [cx[0] + bay / 2]) {
        b.box(sw + 0.1, G - 0.6, 0.1, P.sidingGrey, { at: [x, 0.12, ZF + 0.05], jitter: false });
        const L = new Bars(b, tint(P.sidingGrey, -0.1));
        for (let i = 1; i < 12; i++) L.box(sw + 0.12, 0.03, 0.12, x, 0.12 + i * 0.29, ZF + 0.05);
        L.flush();
        b.panel(1.1, 1.4, P.white, { at: [x, 1.1, ZF + 0.11], depth: 0.02 });
        for (let i = 0; i < 4; i++) b.panel(i ? 0.8 : 0.5, 0.07, i ? P.cladGrey : P.cladRed, { at: [x, 2.2 - i * 0.24, ZF + 0.13], depth: 0.02 });
      }
    }
    if (machine) {
      // the cash machine in the right-hand bay
      const x = 5.75;
      b.box(1.7, 2.5, 0.5, P.cladWhite, { at: [x, 0.12, ZF - 0.15], jitter: false });
      b.panel(1.1, 1.2, P.steel, { at: [x, 0.85, ZF + 0.1], depth: 0.04 });
      b.panel(0.6, 0.4, P.neonBlue, { at: [x - 0.15, 1.5, ZF + 0.14], depth: 0.02 });
      b.panel(0.7, 0.08, P.black, { at: [x, 1.1, ZF + 0.14], depth: 0.02 });
      b.box(1.7, 0.45, 0.3, P.kawaraBlue, { at: [x, 2.62, ZF + 0.1], jitter: false });
      for (const u of [-0.45, 0, 0.45]) b.panel(0.28, 0.14, P.windowLit, { at: [x + u, 2.78, ZF + 0.25], depth: 0.02 });
      b.light([x, 0.12, ZF + 1.0], 2.6, 0xbfd8ff);
    }
    b.figure({ at: [cx[1] + bay / 2 + 0.6, 0.12, 9.4], color: P.cladGrey });
    b.collider(W, D, { at: [XC, 0, ZC] });
  },
};
