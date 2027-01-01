import { P, mix, tint, type BuildingDef } from '@ah/kit';
import { FOOT, band, boulders, boxSoup, quad, reeds, soup, steps, tamariskBush, wadi } from './shared';

const E = 32;
const SPAN = 64 / 3; // pier to pier; the ends of the model fall in the middle of a span
const RAIL = 13;
const DECK = RAIL - 0.55;
const D = 2.1; // depth of the box
const TX = 2.15; // centre lines of the two tracks

export const railViaduct: BuildingDef = {
  id: 'rail-viaduct',
  name: 'Fast railway viaduct',
  style: 'High-speed railway engineering',
  date: '2018',
  summary:
    'The fast railway from Tel Aviv to Jerusalem runs as straight as the hills allow, for trains of 160 km an hour, so it crosses valleys high up instead of following them. ' +
    'The first trains ran between Ben Gurion Airport and Jerusalem in September 2018, and reached Tel Aviv in December 2019. ' +
    'Each span is one hollow concrete box, and single oval piers leave the ground open to fields and floods. ' +
    'It is the first main line in the country with electric trains. The old railway took a winding valley to the same city and needed well over an hour; this one takes about half an hour.',
  materials: ['prestressed concrete box girder', 'reinforced concrete piers', 'steel rails on ballast', 'galvanised steel masts', 'copper wire'],
  modelledOn: 'Generic, after the viaducts of the Tel Aviv to Jerusalem railway. The longest, over the Ayalon valley near Latrun, is about 1.2 km long and 30 to 40 m high, with spans of 55 m; this one stands at about a third of that height, with much shorter spans',
  lookFor: [
    { label: 'Box girder', note: 'A closed hollow beam resists twisting when a train loads one side only. Its smooth underside has no ribs.', at: [2.9, 11.2, 11.0] },
    { label: 'Oval pier', note: 'One shaft with rounded ends lets the flood slide past. It widens at the top to seat the girder on its bearings.', at: [2.6, 5.0, 0] },
    { label: 'Wires and masts', note: 'The trains draw 25,000 volts from the wire over the track. The masts stand on the outside so that each track can be shut off by itself.', at: [5.1, 17.5, SPAN / 2] },
    { label: 'Double track', note: 'One track for each direction, laid without a joint and with wide, even curves.', at: [2.15, 13.2, 14.0] },
    { label: 'Noise wall', note: 'Low walls beside the track catch the noise of wheels on rails near its source.', at: [5.6, 13.4, -20.0] },
  ],
  build(b) {
    const conc = P.concrete;
    const pale = P.concreteWhite;
    wadi(b, { X: 8, toe: 4.3, trickle: (x) => 2.6 + Math.sin(x * 0.5) * 0.4 });

    // three oval piers, the middle one in the bed on a stone apron
    const oval = (w: number, d: number, n = 20): [number, number][] => Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2;
      return [(Math.cos(a) * w) / 2, (Math.sin(a) * d) / 2];
    });
    for (const i of [-1, 0, 1]) {
      const z = i * SPAN;
      const T: number[] = [];
      const top = DECK - D - 0.18;
      const rings: [number, number, number][] = [[FOOT, 4.4, 2.3], [top - 2.0, 4.0, 1.9], [top - 0.5, 5.4, 2.3], [top, 5.4, 2.3]];
      for (let r = 0; r < rings.length - 1; r++) {
        const [p, q] = [oval(rings[r][1], rings[r][2]), oval(rings[r + 1][1], rings[r + 1][2])];
        for (let k = 0; k < p.length; k++) {
          const m = (k + 1) % p.length;
          quad(T, [p[k][0], rings[r][0], z + p[k][1]], [p[m][0], rings[r][0], z + p[m][1]], [q[m][0], rings[r + 1][0], z + q[m][1]], [q[k][0], rings[r + 1][0], z + q[k][1]]);
        }
      }
      const cap = oval(5.4, 2.3);
      for (let k = 1; k < cap.length - 1; k++) T.push(cap[0][0], top, z + cap[0][1], cap[k][0], top, z + cap[k][1], cap[k + 1][0], top, z + cap[k + 1][1]);
      soup(b, T, tint(conc, 0.03));
      for (const x of [-1.5, 1.5]) b.box(0.8, 0.2, 0.9, P.black, { at: [x, top, z], jitter: false });
      b.collider(4.4, 2.3, { at: [0, 0, z] });
      if (i) b.box(6.4, 0.3, 4.2, tint(conc, -0.04), { at: [0, -0.05, z], jitter: false });
    }
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      b.blob(b.range(0.36, 0.55), b.pick([P.fieldStone, P.mizziLimestone]), { at: [Math.cos(a) * 2.95, -1.0, Math.sin(a) * 1.75], stretch: [1.1, 0.7, 1], detail: 0, rotY: a });
    }

    // the box girder: thin wings over a hollow beam with sloping sides
    const sec: [number, number][] = [[-5.5, 0], [-5.5, -0.28], [-3.1, -0.5], [-2.3, -D], [2.3, -D], [3.1, -0.5], [5.5, -0.28], [5.5, 0]];
    b.extrude(sec, E * 2, pale, { at: [0, DECK, 0], jitter: false });
    // joints between the spans, over the piers
    for (const i of [-1, 0, 1]) b.extrude(sec.map(([x, y]) => [x * 1.004, y * 1.006 - 0.001] as [number, number]).reverse(), 0.08, P.concreteDark, { at: [0, DECK - 0.004, i * SPAN], jitter: false });

    // ballast, two tracks
    b.extrude([[-4.4, 0], [-4.0, 0.33], [4.0, 0.33], [4.4, 0]], E * 2, P.gravel, { at: [0, DECK, 0], jitter: false });
    const [sl, rails]: number[][] = [[], []];
    for (const c of [-TX, TX]) {
      for (const z of steps(63, -E + 0.4, E - 0.4)) boxSoup(sl, c - 1.25, c + 1.25, DECK + 0.3, DECK + 0.41, z - 0.13, z + 0.13);
      for (const k of [-0.75, 0.75]) boxSoup(rails, c + k - 0.04, c + k + 0.04, DECK + 0.4, RAIL, -E, E);
    }
    soup(b, sl, pale);
    soup(b, rails, mix(P.rustDark, P.steel, 0.35));

    // noise walls in panels, a handrail above
    for (const k of [-1, 1]) {
      const x = k * 5.38;
      band(b, x, 0.16, -E, E, () => DECK, () => DECK + 1.35, tint(P.stoneCladding, -0.03), 1);
      const p: number[] = [];
      for (const z of steps(21, -E + 0.12, E - 0.12)) boxSoup(p, x - 0.11, x + 0.11, DECK, DECK + 1.42, z - 0.09, z + 0.09);
      soup(b, p, pale);
    }

    // masts outside each track, with an arm to the wires
    const wires: number[] = [];
    for (const k of [-1, 1]) {
      const m = k * 4.85;
      for (const z of [-SPAN * 1.25, -SPAN / 2, SPAN / 2, SPAN * 1.25]) {
        b.box(0.24, 7.4, 0.24, P.giSheet, { at: [m, DECK, z], jitter: false });
        b.beam([m, RAIL + 6.6, z], [k * TX, RAIL + 6.65, z], 0.07, 0.07, P.steel, { jitter: false });
        b.beam([m, RAIL + 5.4, z], [k * TX, RAIL + 6.55, z], 0.06, 0.06, P.steel, { jitter: false });
        b.beam([m, RAIL + 5.4, z], [k * (TX - 0.3), RAIL + 5.35, z], 0.05, 0.05, P.steel, { jitter: false });
      }
      const x = k * TX;
      boxSoup(wires, x - 0.02, x + 0.02, RAIL + 5.3, RAIL + 5.34, -E, E, true);
      // the bearer sags between the masts
      const sup = [-E, -SPAN * 1.25, -SPAN / 2, SPAN / 2, SPAN * 1.25, E];
      const sag = (z: number) => {
        const i = sup.findIndex((v, j) => j < sup.length - 1 && z <= sup[j + 1]);
        const [a, c] = [sup[Math.max(0, i)], sup[Math.max(0, i) + 1]];
        const half = (c - a) / 2;
        return RAIL + 6.62 - 0.65 * (1 - ((z - (a + c) / 2) / half) ** 2) * Math.min(1, half / 8);
      };
      const zs = steps(24, -E, E);
      for (let i = 0; i < 24; i++) quad(wires, [x, sag(zs[i]) - 0.025, zs[i]], [x, sag(zs[i + 1]) - 0.025, zs[i + 1]], [x, sag(zs[i + 1]) + 0.025, zs[i + 1]], [x, sag(zs[i]) + 0.025, zs[i]]);
      for (const z of steps(16, -E + 2, E - 2)) quad(wires, [x, RAIL + 5.32, z - 0.015], [x, RAIL + 5.32, z + 0.015], [x, sag(z), z + 0.015], [x, sag(z), z - 0.015]);
    }
    soup(b, wires, P.iron);

    // a red and white train on one track: an engine and two double-deck coaches
    const x = -TX;
    const body = (z0: number, z1: number, nose: number) => {
      const [y0, y1] = [RAIL + 0.95, RAIL + 4.05];
      const L = z1 - z0;
      const zc = (z0 + z1) / 2;
      b.box(2.5, 0.75, L - 1.6, P.iron, { at: [x, RAIL + 0.22, zc], jitter: false });
      const side: [number, number][] = nose
        ? [[-L / 2, y0], [L / 2, y0], [L / 2, y0 + 1.2], [L / 2 - 1.0, y1], [-L / 2, y1]]
        : [[-L / 2, y0], [L / 2, y0], [L / 2, y1], [-L / 2, y1]];
      b.extrude(side.map(([u, y]) => [-u, y] as [number, number]).reverse(), 2.75, nose ? P.cladRed : P.cladWhite, { at: [x, 0, zc], rotY: Math.PI / 2, jitter: false });
      b.box(2.45, 0.22, L - (nose ? 2.6 : 0.3), nose ? P.cladGrey : P.steel, { at: [x, y1, zc - nose * 0.5], jitter: false });
      if (nose) {
        b.box(2.79, 0.5, L * 0.55, P.cladWhite, { at: [x, y0 + 0.35, zc - 1], jitter: false });
        b.beam([x, y0 + 1.35, z1 - 0.07], [x, y1 - 0.25, z1 - 0.8], 2.2, 0.12, P.glassDark, { jitter: false });
        for (const s of [-1, 1]) b.box(0.28, 0.16, 0.06, P.windowLit, { at: [x + s * 0.95, y0 + 0.7, z1], jitter: false });
        // the arm that touches the wire
        b.beam([x, y1 + 0.2, zc - 3], [x, y1 + 0.75, zc - 1.6], 0.09, 0.09, P.iron, { jitter: false });
        b.beam([x, y1 + 0.75, zc - 1.6], [x, RAIL + 5.27, zc - 3], 0.09, 0.09, P.iron, { jitter: false });
        b.box(1.6, 0.06, 0.2, P.iron, { at: [x, RAIL + 5.22, zc - 3], jitter: false });
      } else {
        b.box(2.79, 0.45, L, P.cladRed, { at: [x, y0, zc], jitter: false });
        for (const y of [y0 + 0.62, y0 + 1.95]) for (const s of [-1, 1]) {
          const g: number[] = [];
          const n = 8;
          for (let i = 0; i < n; i++) {
            const a = z0 + 1.6 + (i * (L - 3.2)) / n;
            const xx = x + s * 1.395;
            quad(g, [xx, y, a], [xx, y, a + (L - 3.2) / n - 0.25], [xx, y + 0.72, a + (L - 3.2) / n - 0.25], [xx, y + 0.72, a]);
          }
          soup(b, g, P.glassDark);
        }
      }
    };
    b.loose(() => {
      body(10.2, 27.2, 1);
      body(-10.2, 9.8, 0);
    });
    body(-30.6, -10.6, 0);

    boulders(b, [[6.6, -2.7, 0.5], [5.6, 3.6, 0.4], [-6.3, -2.4, 0.55], [-7.1, 0.9, 0.4], [6.9, 5.2, 0.45], [-6.8, 5.1, 0.42]], 4.3);
    reeds(b, 7.0, 1.6, 6);
    reeds(b, -5.6, 3.7, 6);
    tamariskBush(b, 6.2, -8.4, 3.0);
    tamariskBush(b, -6.3, 8.7, 2.4);
    for (const [px, z] of [[-6, -15], [5.6, 12], [6.4, -26], [-5.6, 26], [4.9, 29]]) b.blob(b.range(0.45, 0.7), mix(P.bathaScrub, P.leafDark, 0.25), { at: [px, 0.25, z], stretch: [1.2, 0.8, 1], detail: 0 });
  },
};
