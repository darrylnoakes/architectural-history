import { P, goat, mix, tint, type BuildingDef } from '@ah/kit';
import { FOOT, GROUND, band, boulders, boxSoup, reeds, soup, steps, tamariskBush, wadi, webBar, type ZY } from './shared';

const E = 24;
const ZA = 15; // the faces of the abutments: 30 m between them
const ZP = 5; // the piers
const RAIL = 1.7; // top of the rails, level from end to end
const LO = 1.0; // underside of the girders
const HI = 2.2;

export const girderBridge: BuildingDef = {
  id: 'girder-bridge',
  name: 'Railway girder bridge',
  style: 'Railway engineering',
  date: '1892',
  summary:
    'The first railway in the country runs from Jaffa to Jerusalem on rails one metre apart. It was built by a French company under a concession that Joseph Navon of Jerusalem had obtained in 1888; trains reached Ramla in 1891, and the whole line opened on 26 September 1892. ' +
    'It crosses the wadi on wrought-iron girders, made in France, shipped to Jaffa and bolted together on stone piers. ' +
    'Each girder is a lattice of crossed bars between two flanges: almost as stiff as a solid plate, and far lighter to carry. There is no walkway.',
  materials: ['riveted wrought iron, painted', 'dressed limestone', 'timber sleepers', 'broken-stone ballast'],
  modelledOn: 'The iron bridges of the Jaffa to Jerusalem railway, six of the seven longer ones supplied by the Eiffel company. The three spans of 10 m and the stonework are typical, not those of one bridge',
  lookFor: [
    { label: 'Lattice girder', note: 'Crossed bars riveted between a top and a bottom flange. The top is squeezed and the bottom stretched when a train passes.', at: [1.85, 1.7, 9.6] },
    { label: 'Narrow track', note: 'The rails are one metre apart. A narrow line can turn tighter bends, and the way up to Jerusalem is full of them.', at: [0.5, 1.75, 1.5] },
    { label: 'Pier with round noses', note: 'Dressed stone, with a rounded end to split the flood. The flat bearing stone on top spreads the load of the girders.', at: [3.0, 0.2, ZP] },
    { label: 'Abutment', note: 'A stone wall holds back the end of the embankment and carries the outer end of the girder.', at: [2.7, 0.8, -ZA] },
  ],
  revisions: [
    { year: 1920, note: 'Heavier plate girders of steel replace the lattices, and the rails are now 1.435 m apart, the standard gauge. The British army’s railway department relaid the line in 1920. Five of its bridges had been blown up in November 1917 by the retreating Ottoman side and were first replaced with timber trestles.' },
    { year: 1947, note: 'One span is new and rests on steel props at one end. Between 1945 and 1947 Jewish underground groups attacked many railways and bridges of Palestine in their campaign against British rule, and repairs like this were common. This one is typical, not a recorded case.' },
  ],
  build(b) {
    const std = b.since(1920);
    const mended = b.since(1947);
    const st = tint(P.mizziLimestone, 0.01);
    wadi(b, { X: 7, toe: 3.8, trickle: (x) => Math.sin(x * 0.5) * 0.7 });

    // two piers: a straight shaft with round ends, a coping and a bearing stone
    for (const s of [-1, 1]) {
      const shaft = (g: number, y0: number, y1: number, c: number) => {
        b.box(4.4, y1 - y0, 1.3 + g * 2, c, { at: [0, y0, s * ZP], jitter: false });
        for (const k of [-1, 1]) b.cyl(0.65 + g, y1 - y0, c, { at: [k * 2.2, y0, s * ZP], segs: 14, jitter: false });
      };
      shaft(0.22, FOOT, -0.75, tint(st, -0.05));
      let y = -0.75;
      for (let i = 0; i < 4; i++, y += 0.36) shaft(0, y, y + 0.36, tint(st, i % 2 ? 0.02 : -0.035));
      shaft(0.1, y, LO - 0.14, tint(P.melekeLimestone, 0));
      for (const k of [-1, 1]) b.box(0.7, 0.14, 1.0, P.castIron, { at: [k * 1.9, LO - 0.14, s * ZP], jitter: false });
    }

    // abutments with wing walls, and the bank behind them
    for (const s of [-1, 1]) {
      b.ashlar(5.8, LO - FOOT, 1.4, st, { at: [0, FOOT, s * (ZA + 0.7)], manner: 'block', course: 0.4, stones: 90, only: [s > 0 ? '-z' : '+z', '+x', '-x'], jitter: false });
      b.box(5.8, RAIL - 0.35 - LO, 0.7, st, { at: [0, LO, s * (ZA + 1.05)], jitter: false });
      for (const k of [-1, 1]) {
        b.box(0.85, RAIL + 0.3 - LO, 1.6, st, { at: [k * 2.6, LO, s * (ZA + 0.8)], jitter: false });
        b.box(1.0, 0.16, 1.75, P.melekeLimestone, { at: [k * 2.6, RAIL + 0.3, s * (ZA + 0.8)], jitter: false });
      }
      // the embankment: earth sides, ballast on top
      const [z0, z1] = [s * (ZA + 1.3), s * E];
      const len = Math.abs(z1 - z0);
      const top = RAIL - 0.42;
      b.extrude([[-6.6, -0.4], [-6.3, 0], [-2.5, top], [2.5, top], [6.3, 0], [6.6, -0.4]], len, GROUND, { at: [0, 0, (z0 + z1) / 2], jitter: false });
      b.extrude([[-2.1, 0], [-1.6, 0.27], [1.6, 0.27], [2.1, 0]], len, P.gravel, { at: [0, top, (z0 + z1) / 2], jitter: false });
      b.collider(5.8, E - ZA, { at: [0, 0, s * (ZA + (E - ZA) / 2)] });
      b.collider(5.8, 1.4, { at: [0, 0, s * ZP] });
    }

    boulders(b, [[5.4, 1.7, 0.45], [4.4, -1.6, 0.35], [-5.3, 2.2, 0.5], [-5.9, -2.1, 0.4], [5.6, -4.6, 0.45], [-4.6, 5.0, 0.4]], 3.8);
    reeds(b, 5.6, -0.4, 6);
    reeds(b, -5.4, -0.7, 6);
    tamariskBush(b, 5.7, 7.6, 2.6);
    tamariskBush(b, -5.8, -8.0, 2.1);
    goat(b, [-4.4, 0.03, 9.3], 1.2, { grazing: true });
    goat(b, [-5.2, 0.03, 10.8], 2.4, { grazing: true });
    goat(b, [4.8, 0.03, 11.4], -0.7);

    // last, what was renewed: the rails, then the girders span by span
    const g = std ? 0.75 : 0.525;
    const sl: number[] = [];
    for (const z of steps(68, -E + 0.2, E - 0.2)) boxSoup(sl, -g - 0.5, g + 0.5, RAIL - 0.25, RAIL - 0.11, z - 0.11, z + 0.11);
    soup(b, sl, P.oakDark);
    const rails: number[] = [];
    for (const k of [-1, 1]) boxSoup(rails, k * g - 0.04, k * g + 0.04, RAIL - 0.11, RAIL, -E, E);
    soup(b, rails, mix(P.rustDark, P.steel, 0.35));
    const X = std ? 2.05 : 1.75;
    const paint = std ? P.cladGrey : mix(P.iron, P.rustDark, 0.45);
    for (const c of [-10, 0, 10]) {
      const fresh = mended && c === 10;
      const col = fresh ? mix(P.rustDark, P.cladGrey, 0.35) : paint;
      const [z0, z1] = [c - 4.93, c + 4.93];
      const [chord, web, floor]: number[][] = [[], [], []];
      const top = std ? HI + 0.12 : HI;
      for (const k of [-1, 1]) {
        const x = k * X;
        for (const [y0, y1] of [[LO, LO + 0.09], [top - 0.09, top]]) boxSoup(chord, x - 0.2, x + 0.2, y0, y1, z0, z1, true);
        if (std) {
          boxSoup(web, x - 0.025, x + 0.025, LO + 0.09, top - 0.09, z0, z1);
          for (const z of steps(8, z0 + 0.06, z1 - 0.06)) boxSoup(chord, x - 0.15, x + 0.15, LO + 0.09, top - 0.09, z - 0.05, z + 0.05);
        } else {
          const n = 14;
          const p = (z1 - z0) / n;
          const [y0, y1] = [LO + 0.09, HI - 0.09];
          const bar = (a: ZY, d: ZY, o: number) => webBar(web, x + o, a, d, 0.1);
          for (let i = -1; i < n; i++) {
            // each bar crosses two panels; those at the ends stop at the post
            const clip = (z: number) => Math.min(z1, Math.max(z0, z));
            const [a, e] = [z0 + i * p, z0 + (i + 2) * p];
            const at = (z: number) => y0 + ((y1 - y0) * (z - a)) / (e - a);
            const [u, v] = [clip(a), clip(e)];
            bar([u, at(u)], [v, at(v)], 0.05);
            bar([u, y0 + y1 - at(u)], [v, y0 + y1 - at(v)], -0.05);
          }
          for (const z of [z0 + 0.09, c, z1 - 0.09]) boxSoup(chord, x - 0.13, x + 0.13, y0, y1, z - 0.08, z + 0.08);
        }
      }
      for (const z of steps(6, z0 + 0.15, z1 - 0.15)) boxSoup(floor, -X, X, LO + 0.1, LO + 0.36, z - 0.09, z + 0.09, true);
      for (const k of [-1, 1]) boxSoup(floor, k * g - 0.1, k * g + 0.1, LO + 0.2, RAIL - 0.25, z0, z1, true);
      soup(b, chord, col);
      soup(b, web, tint(col, std ? -0.03 : 0.03));
      soup(b, floor, tint(col, -0.05));
    }
    if (mended) {
      // steel props under the outer end of the mended span
      for (const k of [-1, 1]) for (const z of [12.6, 13.8]) b.box(0.22, LO + 0.1, 0.22, P.rust, { at: [k * 1.7, -0.1, z], jitter: false });
      for (const k of [-1, 1]) b.beam([k * 1.7, 0.1, 12.6], [k * 1.7, 0.9, 13.8], 0.1, 0.1, P.rust, { jitter: false });
      b.box(4.4, 0.2, 2.0, P.oakDark, { at: [0, -0.02, 13.2], jitter: false });
      band(b, 2.32, 0.05, 6, 7.6, () => 1.2, () => 2.0, mix(P.rust, P.cladGrey, 0.4), 1);
    }
  },
};
