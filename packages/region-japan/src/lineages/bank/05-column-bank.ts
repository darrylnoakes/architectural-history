import { P, mix, spread, tint, type BuildingDef } from '@ah/kit';
import { Bars, bicycle, crest, scored } from './shared';

const W = 16.4;
const X = W / 2;
const ZF = 8.8; // face of the front wall
const ZH = -5.2; // back of the banking hall
const ZB = -10.8; // back of the offices
const PL = 1.4; // granite plinth
const COL = 6.6; // columns
const TOP = PL + COL; // underside of the entablature
const CORN = TOP + 1.5; // top of the cornice
const PAR = CORN + 1.0; // parapet
const cols = [-4.95, -1.75, 1.75, 4.95];

export const columnBank: BuildingDef = {
  id: 'column-bank',
  name: 'Bank with a columned front',
  style: 'Interwar classicism',
  date: '1925',
  summary:
    'By the 1920s Japan had its own architects trained in the classical style and its own reinforced concrete, and a bank that meant to be trusted built both. ' +
    'Behind four giant columns is one tall hall with a counter down its length; the strongroom is now a concrete box with a steel door, and no storehouse is needed. ' +
    'The money behind the front was less solid than it looked. After the panic of 1927 small banks failed or merged, and in 1933 the two chief banks of the province, the 133rd of Hikone and the Hachiman Bank, joined to form the Shiga Bank.',
  materials: ['reinforced concrete', 'granite facing', 'cement render', 'bronze doors', 'wrought-iron grilles', 'steel windows'],
  lookFor: [
    { label: 'Giant order', note: 'Columns rising the full height of the front make two storeys of offices look like one great hall. They are engaged, that is, half sunk in the wall.', at: [cols[0], 5.0, ZF + 0.75] },
    { label: 'Bronze doors', note: 'Heavy leaves in a granite frame, shown to customers as a promise of safety.', at: [0, 2.2, ZF + 0.55] },
    { label: 'Window grilles', note: 'Iron bars guard the tall windows, until 1942, when the metal was wanted for the war.', at: [3.35, 3.0, ZF + 0.25] },
    { label: 'Clock', note: 'A public clock over the entrance: the bank keeps the town’s time as well as its money.', at: [0, 5.75, ZF + 0.3] },
    { label: 'Skylight', note: 'With offices and neighbours on three sides, the hall takes much of its light from above.', at: [0, 11.3, 1.5] },
  ],
  modelledOn:
    'A type, not a portrait. The 133rd Bank put up a new head office in Hikone in November 1925, which became a branch of the Shiga Bank in 1933, but its appearance was not found; the front is that of provincial Japanese banks of the 1920s in general',
  revisions: [
    { year: 1942, note: 'The bronze doors, the window grilles and the lamps have been handed over for the war’s metal collection. Plain boarded doors have been hung in their place, and paper strips are pasted across the glass.' },
  ],
  build(b) {
    const granite = mix(P.granite, P.limestone, 0.5);
    const dark = tint(granite, -0.09);
    const render = P.cementRender;
    const war = b.since(1942);

    b.box(19.6, 0.03, 23.6, mix(P.gravel, P.concrete, 0.4), { jitter: false });
    b.box(19.6, 0.12, 2.6, P.paving, { at: [0, 0, 10.5], jitter: false });
    b.box(19.6, 0.15, 0.22, P.granite, { at: [0, 0, 11.75], jitter: false });

    // ---- the hall and the offices behind it
    const hd = ZF - ZH;
    const hc = (ZF + ZH) / 2;
    b.box(W, CORN - 0.2, hd, render, { at: [0, 0, hc] });
    b.box(W + 0.02, CORN - 0.2, 0.9, granite, { at: [0, 0, ZF - 0.45] }); // the granite front returns a little
    b.box(W + 0.3, PL, hd + 0.3, dark, { at: [0, 0, hc] });
    scored(b, W + 0.3, hd + 0.3, 0, hc, 0, PL, 0.47, tint(dark, -0.1), ['+z']);
    const od = ZH - ZB;
    const oc = (ZH + ZB) / 2;
    b.box(W - 1.0, 8.2, od, render, { at: [0, 0, oc] });
    b.box(W - 0.7, 0.3, od + 0.15, tint(render, -0.06), { at: [0, 8.0, oc - 0.05] });
    b.box(W - 1.5, 0.12, od - 0.4, P.asphalt, { at: [0, 8.3, oc], jitter: false });

    // ---- the front: two solid end pieces, three bays between four engaged columns
    b.sym((s) => {
      b.box(1.75, TOP - PL, 0.32, granite, { at: [s * (X - 0.88), PL, ZF + 0.14] });
      b.box(1.95, 0.5, 0.45, dark, { at: [s * (X - 0.88), PL, ZF + 0.14] });
    });
    const J = new Bars(b, tint(granite, -0.13));
    for (let y = PL + 1.0; y < TOP - 0.2; y += 0.62) for (const s of [-1, 1]) J.box(1.77, 0.03, 0.34, s * (X - 0.88), y, ZF + 0.14);
    J.flush();
    for (const x of cols) {
      b.box(1.35, 0.45, 1.0, dark, { at: [x, PL, ZF + 0.25] });
      b.column(0.5, COL - 0.45, granite, { at: [x, PL + 0.45, ZF + 0.25], order: 'ionic', segs: 14 });
    }

    // ---- the entablature, the cornice on its blocks, the parapet with its raised middle
    b.box(W + 0.2, 0.55, 1.75, granite, { at: [0, TOP, ZF + 0.05] });
    b.box(W + 0.1, 0.55, 1.6, tint(granite, 0.03), { at: [0, TOP + 0.55, ZF + 0.02] });
    b.box(W + 0.12, 0.4, hd - 0.4, tint(render, -0.05), { at: [0, CORN - 0.6, hc - 0.4] });
    const D = new Bars(b, dark);
    for (const x of spread(27, -X + 0.1, X - 0.1)) D.box(0.26, 0.2, 0.3, x, TOP + 0.92, ZF + 0.92);
    D.flush();
    b.box(W + 0.9, 0.36, 2.2, granite, { at: [0, TOP + 1.12, ZF + 0.2] });
    b.box(W + 0.5, 0.25, hd, tint(render, -0.03), { at: [0, CORN - 0.25, hc - 0.2] });
    for (const [w, d, x, z] of [[W, 0.4, 0, ZF - 0.05], [W, 0.3, 0, ZH + 0.15], [0.3, hd, X - 0.15, hc], [0.3, hd, -X + 0.15, hc]]) b.box(w, PAR - CORN + 0.02, d, z === ZF - 0.05 ? granite : render, { at: [x, CORN - 0.02, z] });
    b.extrude([[-3.6, 0], [-3.6, 1.0], [-2.6, 1.15], [-1.9, 1.7], [1.9, 1.7], [2.6, 1.15], [3.6, 1.0], [3.6, 0]], 0.5, granite, { at: [0, CORN, ZF] });
    crest(b, 0.55, [0, CORN + 0.85, ZF + 0.25], '+z', dark, granite);
    // roof, the long skylight over the hall, a tank
    b.box(W - 0.5, 0.1, hd - 0.5, P.asphalt, { at: [0, CORN, hc], jitter: false });
    b.box(6.2, 0.5, 8.0, tint(render, -0.05), { at: [0, CORN, 1.5] });
    b.gable(5.8, 7.6, 1.1, P.glassGreen, { at: [0, CORN + 0.5, 1.5], ridge: 'z', overhang: 0.05, thick: 0.06, mat: 'glass' });
    const G = new Bars(b, P.iron);
    for (const z of spread(7, -2.2, 5.2)) G.box(0.07, 1.08, 0.09, 0, CORN + 0.5, z);
    G.box(0.14, 0.12, 7.8, 0, CORN + 1.62, 1.5);
    G.flush();
    b.chimney(0.7, 2.4, 0.7, render, { at: [6.0, 8.2, -9.6] });
    b.box(2.4, 1.6, 2.0, render, { at: [-5.2, 8.3, -9.0] });

    // ---- the bays: tall steel windows below, a panel, square ones above
    const glaze = (x: number, z: number, f: '+z' | '+x' | '-x', w: number) => {
      b.window(w, 3.3, { at: [x, PL + 0.35, z], facing: f, frame: P.iron, bars: [4, 6], border: 0.07 });
      b.panel(w + 0.1, 0.7, dark, { at: [x, PL + 3.8, z], facing: f, depth: 0.1 });
      b.window(w, 1.5, { at: [x, PL + 4.65, z], facing: f, frame: P.iron, bars: [4, 3], border: 0.07 });
    };
    for (const s of [-1, 1]) glaze(s * 3.35, ZF, '+z', 1.95);
    // the doorway in its granite frame, a hood on consoles, and the clock above
    b.panel(2.3, 4.4, dark, { at: [0, 0.6, ZF], depth: 0.35 });
    b.box(2.9, 0.28, 0.85, granite, { at: [0, 4.6, ZF + 0.35] });
    b.sym((s) => b.box(0.24, 0.5, 0.5, granite, { at: [s * 1.12, 4.12, ZF + 0.42] }));
    b.panel(1.7, 0.75, P.windowDark, { at: [0, 3.65, ZF + 0.35], depth: 0.02 });
    b.panel(1.55, 0, dark, { at: [0, 5.1, ZF], shape: 'circle', depth: 0.16 });
    b.panel(1.25, 0, P.shikkui, { at: [0, 5.25, ZF], shape: 'circle', depth: 0.19, glow: !war });
    b.box(0.06, 0.45, 0.03, P.black, { at: [0, 5.87, ZF + 0.21], jitter: false });
    b.box(0.34, 0.06, 0.03, P.black, { at: [0.16, 5.85, ZF + 0.21], jitter: false });
    b.stairs(3.4, 0.6, 1.5, 4, granite, { at: [0, 0, ZF + 0.9 + 0.3] });
    b.sym((s) => b.box(0.5, 0.85, 1.6, dark, { at: [s * 1.95, 0, ZF + 1.15] }));

    // ---- the sides: flat pilasters in render, tall windows between; the offices' two rows behind
    const zs = [-3.2, 0.1, 3.4, 6.4];
    for (const s of [-1, 1] as const) {
      const f = s > 0 ? '+x' : '-x';
      for (const z of [-4.85, -1.55, 1.75, 5.0, 7.75]) b.box(0.26, TOP - PL, 0.7, tint(render, 0.03), { at: [s * (X + 0.05), PL, z] });
      for (const z of zs.slice(0, 3)) glaze(s * X, z, f, 1.7);
      b.window(0.95, 3.3, { at: [s * X, PL + 0.35, zs[3]], facing: f, frame: P.iron, bars: [2, 6], border: 0.07 });
      b.window(0.95, 1.5, { at: [s * X, PL + 4.65, zs[3]], facing: f, frame: P.iron, bars: [2, 3], border: 0.07 });
      for (const y of [1.3, 5.1]) for (const z of [-9.3, -6.9]) b.window(1.2, 1.8, { at: [s * (X - 0.5), y, z], facing: f, frame: P.iron, bars: [2, 3], border: 0.07 });
    }
    for (const x of [-5.4, -2.7, 2.7, 5.4]) for (const y of [1.3, 5.1]) b.window(1.5, 1.8, { at: [x, y, ZB], facing: '-z', frame: P.iron, bars: [3, 3], border: 0.07 });
    b.window(1.5, 1.8, { at: [0, 5.1, ZB], facing: '-z', frame: P.iron, bars: [3, 3], border: 0.07 });
    b.panel(1.3, 2.3, P.doorGreen, { at: [0, 0.1, ZB], facing: '-z', depth: 0.08 });
    b.box(2.0, 0.14, 1.0, P.concrete, { at: [0, 2.7, ZB - 0.45] });
    bicycle(b, [3.6, 0, -11.2], Math.PI / 2);

    // ---- what the war took: doors, grilles, lamps
    if (!war) {
      b.panel(1.75, 3.0, P.bronze, { at: [0, 0.6, ZF + 0.35], depth: 0.04 });
      const B = new Bars(b, tint(P.bronze, 0.1));
      for (const s of [-1, 1]) for (const y of [0.8, 1.72, 2.64]) B.box(0.62, 0.75, 0.05, s * 0.43, y, ZF + 0.4);
      B.flush();
      b.panel(0.05, 3.0, P.black, { at: [0, 0.6, ZF + 0.35], depth: 0.05 });
      const R = new Bars(b, P.castIron);
      for (const s of [-1, 1]) {
        for (const u of spread(8, -0.9, 0.9)) R.box(0.045, 3.2, 0.045, s * 3.35 + u, PL + 0.4, ZF + 0.18);
        for (const y of [0.55, 1.6, 2.65, 3.4]) R.box(1.95, 0.06, 0.05, s * 3.35, PL + y, ZF + 0.18);
        for (const z of zs.slice(0, 3)) {
          for (const u of spread(7, -0.78, 0.78)) R.box(0.045, 3.2, 0.045, s * (X + 0.16), PL + 0.4, z + u);
          for (const y of [0.55, 1.6, 2.65, 3.4]) R.box(0.05, 0.06, 1.7, s * (X + 0.16), PL + y, z);
        }
      }
      R.flush();
      b.sym((s) => {
        b.cyl(0.08, 1.7, P.bronze, { at: [s * 1.95, 0.85, ZF + 1.45], segs: 6, jitter: false });
        b.sphere(0.24, P.windowLit, { at: [s * 1.95, 2.75, ZF + 1.45], segs: 8, jitter: false });
        b.light([s * 1.95, 0.12, ZF + 1.8], 3.5);
      });
    } else {
      b.panel(1.75, 3.0, P.sugiBoard, { at: [0, 0.6, ZF + 0.35], depth: 0.04 });
      for (const y of [0.9, 2.0, 3.1]) b.panel(1.7, 0.14, tint(P.sugiBoard, -0.08), { at: [0, y, ZF + 0.35], depth: 0.07 });
      b.panel(0.05, 3.0, P.black, { at: [0, 0.6, ZF + 0.35], depth: 0.075 });
      for (const s of [-1, 1]) {
        for (const k of [0, 1]) {
          const y0 = PL + 0.45 + k * 1.6;
          b.beam([s * 3.35 - 0.85, y0, ZF + 0.12], [s * 3.35 + 0.85, y0 + 1.5, ZF + 0.12], 0.05, 0.02, P.shikkui, { jitter: false });
          b.beam([s * 3.35 + 0.85, y0, ZF + 0.12], [s * 3.35 - 0.85, y0 + 1.5, ZF + 0.12], 0.05, 0.02, P.shikkui, { jitter: false });
        }
      }
    }
    b.figure({ at: [2.9, 0.12, 10.9], color: P.cladGrey });
    b.figure({ at: [-4.6, 0.12, 11.0], color: P.black });
    b.collider(W + 0.3, ZF - ZB + 1.0, { at: [0, 0, (ZF + ZB) / 2 + 0.4] });
  },
};
