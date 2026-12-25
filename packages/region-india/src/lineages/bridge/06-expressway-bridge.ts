import { P, car, tint, type BuildingDef } from '@ah/kit';
import { END, FOOT, WATER, band, boxSoup, crest, decks, embank, quad, reeds, ripple, soup, steps } from './shared';

const f = crest(2.1, 11);
const DW = 8.5; // one carriageway's deck
const CX = 4.65; // and its centre
const ZP = 13.4;
const ZA = 24.5;
const D = 0.98; // depth of the box girder

export const expresswayBridge: BuildingDef = {
  id: 'expressway-bridge',
  name: 'Expressway bridge',
  style: 'Prestressed concrete',
  date: '2012',
  summary:
    'The expressway of 2012 runs from the edge of Delhi to Agra on new ground, clear of every old town: 165 km and six lanes, fenced and tolled, with few places to join it. ' +
    'The real road keeps to the east side of the Yamuna; the model takes it over the river at this town, on the kind of bridge such roads are given. Two separate decks, one for each direction, are hollow boxes of concrete squeezed by steel cables pulled tight inside them, so that they can be long, thin and smooth. ' +
    'Single stems carry them, with nothing in between to catch floating weed. ' +
    'The model squeezes six lanes and a central strip into 18 m; the real road is about twice as wide.',
  materials: ['prestressed concrete', 'steel cables and crash barriers', 'concrete paving', 'chain-link and barbed wire'],
  modelledOn: 'Generic, of the kind on the Yamuna Expressway (Greater Noida to Agra, opened 9 August 2012); that road runs along the east bank, so this river crossing is imagined',
  lookFor: [
    { label: 'Box girder', note: 'One hollow box with thin wings carries three lanes. Its smooth underside is a sign of prestressing: no row of ribs is needed.', at: [7.8, 1.4, 6.0] },
    { label: 'Hammerhead pier', note: 'One stem spreads into a wide head to hold the box, and leaves the water almost clear.', at: [6.9, 0.1, ZP + 0.7] },
    { label: 'Six lanes', note: 'Three each way on separate decks, divided by a gap. In its early years traffic was light and the road struggled to pay.', at: [-4.65, 2.3, 2.0] },
    { label: 'Solar studs', note: 'Studs with a small solar cell and a lamp flash along the lane lines after dark.', at: [3.38, 2.1, -2.0] },
    { label: 'Cattle fence', note: 'Fences keep animals and walkers off a road made for 100 km an hour. Villages on both sides cross by underpasses.', at: [-8.8, 1.1, 27.5] },
  ],
  revisions: [
    { year: 2018, note: 'The yellow sodium lamps have been changed for white LEDs, as on roads all over India after a national programme that began in 2015.' },
  ],
  build(b) {
    b.noCollide();
    const conc = P.concrete;
    const pale = P.concreteWhite;
    for (const k of [-1, 1]) decks(b, DW - 0.5, f, -END, END, 30, k * CX);

    for (const k of [-1, 1]) {
      const x0 = k * CX;
      // the box: a trapezoid under thin wings, swept along the road's curve
      const sec: [number, number][] = [[-DW / 2, -0.02], [-DW / 2, -0.22], [-2.55, -0.36], [-1.85, -D], [1.85, -D], [2.55, -0.36], [DW / 2, -0.22], [DW / 2, -0.02]];
      const zs = steps(20, -ZA - 0.3, ZA + 0.3);
      const web: number[] = [];
      const under: number[] = [];
      for (let i = 0; i < zs.length - 1; i++) for (let j = 0; j < sec.length - 1; j++) {
        const [a, c] = [zs[i], zs[i + 1]];
        const [p, q] = [sec[j], sec[j + 1]];
        quad(j === 0 || j === 6 ? web : under, [x0 + p[0], f(a) + p[1], a], [x0 + p[0], f(c) + p[1], c], [x0 + q[0], f(c) + q[1], c], [x0 + q[0], f(a) + q[1], a]);
      }
      soup(b, web, pale);
      soup(b, under, tint(conc, 0.02));

      for (const s of [-1, 1]) {
        // hammerhead pier on a round well
        const top = f(ZP) - D - 0.1;
        b.extrude([[-1.0, FOOT], [1.0, FOOT], [1.0, top - 0.95], [2.3, top - 0.3], [2.3, top], [-2.3, top], [-2.3, top - 0.3], [-1.0, top - 0.95]], 1.15, tint(conc, 0.03), { at: [x0, 0, s * ZP] });
        b.cyl(1.7, WATER + 0.2 - FOOT, tint(conc, -0.08), { at: [x0, FOOT, s * ZP], segs: 16 });
        for (const x of [-1.4, 1.4]) b.box(0.55, 0.12, 0.55, P.black, { at: [x0 + x, top - 0.01, s * ZP] });
        embank(b, { x: x0, w: DW, f: (z) => f(z) - 0.03, z0: s * ZA, z1: s * 29.95, batter: 0, color: conc, top: conc, n: 5 });
        b.box(DW, 0.22, 0.7, pale, { at: [x0, f(ZA) - D - 0.22, s * (ZA + 0.2)] });
      }

      // paving of pale concrete, with edge and lane lines
      band(b, x0, DW - 0.7, -29.95, 29.95, (z) => f(z) - 0.06, f, tint(P.cementPatch, 0.06), 20);
      for (const e of [-1, 1]) band(b, x0 + e * (DW / 2 - 0.55), 0.1, -29.9, 29.9, f, (z) => f(z) + 0.012, e * k < 0 ? P.doorYellow : P.white, 20, false);
      const dash: number[] = [];
      const studs: number[] = [];
      for (const l of [-1.27, 1.27]) for (let z = -28; z < 28.5; z += 4) {
        quad(dash, [x0 + l - 0.05, f(z - 0.9) + 0.013, z - 0.9], [x0 + l - 0.05, f(z + 0.9) + 0.013, z + 0.9], [x0 + l + 0.05, f(z + 0.9) + 0.013, z + 0.9], [x0 + l + 0.05, f(z - 0.9) + 0.013, z - 0.9]);
        boxSoup(studs, x0 + l - 0.07, x0 + l + 0.07, f(z + 2) - 0.02, f(z + 2) + 0.05, z + 1.94, z + 2.06, false);
      }
      soup(b, dash, P.white);
      soup(b, studs, P.windowLit);

      // crash barriers: concrete outside, steel along the central gap
      band(b, x0 + k * (DW / 2 - 0.16), 0.3, -29.9, 29.9, (z) => f(z) - 0.05, (z) => f(z) + 0.55, pale, 20, false);
      band(b, x0 + k * (DW / 2 - 0.16), 0.1, -29.9, 29.9, (z) => f(z) + 0.72, (z) => f(z) + 0.8, P.steel, 20, false);
      const p: number[] = [];
      const xi = x0 - k * (DW / 2 - 0.2);
      for (const z of steps(20, -29, 29)) {
        boxSoup(p, xi - 0.05, xi + 0.05, f(z) - 0.02, f(z) + 0.72, z - 0.06, z + 0.06, false);
        const xo = x0 + k * (DW / 2 - 0.16);
        boxSoup(p, xo - 0.04, xo + 0.04, f(z) + 0.5, f(z) + 0.76, z - 0.04, z + 0.04, false);
      }
      soup(b, p, P.steel);
      band(b, xi + k * 0.08, 0.06, -29.5, 29.5, (z) => f(z) + 0.4, (z) => f(z) + 0.7, P.giSheet, 20, false);

      // the fence on the bank, turned in to the end of the bridge
      for (const s of [-1, 1]) {
        const fx = k * 8.93;
        const [z0, z1] = s < 0 ? [-29.8, -25.2] : [25.2, 29.8];
        for (const z of steps(3, z0, z1)) b.box(0.08, 1.8, 0.08, P.concreteWhite, { at: [fx, 0, z] });
        const wire: number[] = [];
        for (const y of [0.35, 0.7, 1.05, 1.4, 1.7]) boxSoup(wire, fx - 0.012, fx + 0.012, y, y + 0.025, z0, z1);
        soup(b, wire, P.steel);
      }
    }

    // patches of weed and foam that the river carries now
    for (let i = 0; i < 12; i++) b.blob(b.range(0.3, 0.7), b.pick([P.algaeGreen, P.white, tint(P.algaeGreen, 0.06)]), { at: [b.range(-8, 8), WATER + 0.02, b.range(-20, 20)], stretch: [1.6, 0.1, 1], detail: 0 });
    for (const [x, z] of [[-6, -3], [5.6, 4], [1, -8]]) ripple(b, x, z, 1.8, 0.12);
    for (const [x, z] of [[-7.8, -23.0], [0, -23.2], [7.6, 23.0], [0.4, 23.2]]) reeds(b, x, z);

    // nearly empty at noon
    const sl = 2.1 / 24.5;
    b.group({ at: [CX + 1.9, f(-14), -14], rot: [-sl, 0, 0] }, () => car(b, 'modern', P.white, [0, 0, 0], 0));
    b.group({ at: [-CX - 0.1, f(8), 8], rot: [sl * 0.8, 0, 0] }, () => car(b, 'modern', P.acpSilver, [0, 0, 0], Math.PI));

    // last, the lamps in the central gap: sodium, then LED
    const led = b.since(2018);
    for (const z of [-19, 0, 19]) {
      b.cyl(0.13, 8.6, P.giSheet, { at: [0, f(z) - 0.3, z], rTop: 0.08, segs: 7 });
      b.box(0.9, 0.14, 0.4, P.steel, { at: [0, f(z) - 0.32, z] });
      for (const k of [-1, 1]) {
        const y = f(z) + 8.2;
        b.beam([0, y - 0.1, z], [k * 2.3, y + 0.35, z], 0.07, 0.07, P.giSheet, { jitter: false });
        if (led) {
          b.box(0.85, 0.07, 0.32, P.aluminium, { at: [k * 2.6, y + 0.36, z], jitter: false });
          b.box(0.7, 0.03, 0.24, P.windowLit, { at: [k * 2.6, y + 0.33, z], jitter: false });
        } else {
          b.box(0.8, 0.2, 0.32, P.cladGrey, { at: [k * 2.6, y + 0.3, z], jitter: false });
          b.box(0.55, 0.08, 0.24, P.windowLit, { at: [k * 2.6, y + 0.23, z], jitter: false });
        }
        b.light([k * CX, f(z) + 0.02, z], 4.0, led ? 0xeaf2ff : 0xffa63a);
      }
    }
  },
};
