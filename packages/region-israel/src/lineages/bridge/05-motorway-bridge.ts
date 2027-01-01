import { P, bus, car, mix, tint, type BuildingDef } from '@ah/kit';
import { FOOT, GROUND, WAY, band, boulders, boxSoup, quad, reeds, soup, steps, strip, wadi } from './shared';

const E = 30;
const ROAD = 5.9; // level from end to end, 7 m above the bed
const DW = 14; // each deck
const CX = 7.6; // and its centre
const ZP = 7.4; // the rows of columns
const ZA = 21; // the abutments
const SOFFIT = ROAD - 0.32;
const BEAM = 0.95;

export const motorwayBridge: BuildingDef = {
  id: 'motorway-bridge',
  name: 'Motorway bridge',
  style: 'Prestressed concrete',
  date: '1978',
  summary:
    'In 1978 a new motorway carries the traffic between Tel Aviv and Jerusalem past the town, on its own ground and without a single crossroads. ' +
    'At the wadi it does not come down to the water: two separate decks, one for each direction, stay level on banks of earth and three short spans. ' +
    'The beams are cast in a yard with steel cables stretched inside them, brought by lorry and lifted into place side by side, so the bridge needs no scaffolding in the bed. ' +
    'It is the ordinary bridge of its time, repeated with small changes at every road and stream.',
  materials: ['prestressed concrete beams', 'reinforced concrete columns', 'asphalt', 'galvanised steel barriers'],
  modelledOn: 'Generic, of the kind on Highway 1 between Ben Gurion Airport and Shaar HaGai, a section opened in 1978',
  lookFor: [
    { label: 'Row of beams', note: 'Seven straight beams under each deck. Steel cables pulled tight inside squeeze the concrete, so that it can span far without cracking.', at: [14.6, 5.0, 2.0] },
    { label: 'Columns and crosshead', note: 'Round columns stand in a row under a heavy cross-beam that gathers the load of all the beams.', at: [14.6, 4.0, ZP] },
    { label: 'Two decks', note: 'Each direction has its own bridge, with a gap between them. Each can be closed for repair by itself.', at: [0, 6.4, -1.0] },
    { label: 'Farm track', note: 'The motorway has cut the fields in two. Tractors, flocks and walkers pass under the end span.', at: [15.5, 0.3, 11.0] },
    { label: 'Oleander', note: 'A tough evergreen that grows wild in the wadis of this country and flowers all summer. Road builders plant it on dry banks.', at: [12.0, 2.6, -18.0] },
  ],
  revisions: [{ year: 2015, note: 'There are now three lanes each way, noise walls along the edges and white LED lamps. The motorway was widened in parts: six lanes as far as Ben Shemen by 1998, and the climb into the hills from Shaar HaGai in a rebuilding of 2013 to 2017. The date for this bridge is typical.' }],
  build(b) {
    const wide = b.since(2015);
    const conc = P.concrete;
    wadi(b, { X: 17, toe: 4.0, trickle: (x) => Math.sin(x * 0.2) * 0.7 });

    // the track under the south span
    strip(b, -17, 17, [9.6, 12.4], () => 0.07, WAY);
    for (const z of [10.3, 11.7]) strip(b, -17, 17, [z - 0.2, z + 0.2], () => 0.085, tint(WAY, -0.07));

    for (const s of [-1, 1]) {
      // earth bank behind each abutment, held at the sides by low walls, and a paved slope down to the wadi
      b.solid(() => b.box(29.4, ROAD - 0.12 + 1, E - ZA, tint(conc, -0.02), { at: [0, -1, s * (ZA + (E - ZA) / 2)], jitter: false }));
      const toe = 13.6;
      const T: number[] = [];
      const y1 = SOFFIT - BEAM - 0.55;
      quad(T, [-14.7, 0.02, s * toe], [14.7, 0.02, s * toe], [14.7, y1, s * ZA], [-14.7, y1, s * ZA]);
      for (const k of [-1, 1]) T.push(k * 14.7, 0.02, s * toe, k * 14.7, y1, s * ZA, k * 16.9, -0.1, s * ZA);
      for (const k of [-1, 1]) quad(T, [k * 14.7, y1, s * ZA], [k * 16.9, -0.1, s * ZA], [k * 16.9, -0.1, s * E], [k * 14.7, y1, s * E]);
      // the outer ends of the banks
      for (const k of [-1, 1]) T.push(k * 14.7, y1, s * E, k * 16.9, -0.1, s * E, k * 14.7, -0.1, s * E);
      soup(b, T, tint(GROUND, 0.02));
      // stone pitching on the slope under the decks
      const J: number[] = [];
      const at = (x: number, t: number): [number, number, number] => [x, 0.06 + (y1 - 0.02) * t, s * (toe + (ZA - toe) * t)];
      for (let i = 0; i < 6; i++) for (const c of [-CX, CX]) for (let j = 0; j < 7; j++) {
        const [x0, t0] = [c - 6 + j * 1.72, i / 6];
        quad(J, at(x0 + 0.05, t0 + 0.01), at(x0 + 1.67, t0 + 0.01), at(x0 + 1.67, t0 + 0.155), at(x0 + 0.05, t0 + 0.155));
      }
      soup(b, J, tint(P.concreteRaw, 0.02));
      // bank seats
      b.box(29.4, 0.55, 1.4, conc, { at: [0, y1, s * (ZA - 0.4)], jitter: false });
      b.collider(29.4, E - ZA + 5, { at: [0, 0, s * (E - (E - ZA + 5) / 2)] });
      // oleander
      for (const k of [-1, 1]) for (const z of [18.2, 23, 27.5]) {
        const [x, zz] = [k * (z < 20 ? 14.2 : 15.8), s * z];
        const y = z < 20 ? 2.4 : 2.1;
        b.blob(0.95, P.oliveLeaf, { at: [x, y + 0.4, zz], stretch: [1.05, 1, 1.3], detail: 0 });
        const F: number[] = [];
        for (let i = 0; i < 9; i++) {
          const a = b.range(0, 6.28);
          const e = b.range(0.2, 1.3);
          const c = [x + Math.cos(a) * Math.cos(e) * 1.0, y + 0.42 + Math.sin(e) * 0.93, zz + Math.sin(a) * Math.cos(e) * 1.23];
          for (let j = 0; j < 3; j++) { const [u, v] = [j * 2.1 + i, j * 2.1 + 2.1 + i]; F.push(c[0], c[1] + 0.14, c[2], c[0] + Math.cos(u) * 0.16, c[1], c[2] + Math.sin(u) * 0.16, c[0] + Math.cos(v) * 0.16, c[1], c[2] + Math.sin(v) * 0.16); }
        }
        soup(b, F, mix(P.neonRed, P.pinkWash, 0.72));
      }

      // columns and crossheads
      for (const c of [-CX, CX]) {
        for (const x of [-4.4, 0, 4.4]) {
          b.cyl(0.52, SOFFIT - BEAM - 0.95 - FOOT, tint(conc, 0.02), { at: [c + x, FOOT, s * ZP], segs: 12, jitter: false });
          b.collider(1.1, 1.1, { at: [c + x, 0, s * ZP] });
        }
        b.box(12.6, 1.0, 1.25, conc, { at: [c, SOFFIT - BEAM - 1.0, s * ZP], jitter: false });
      }
    }

    // two decks: seven beams, a slab, the road
    for (const k of [-1, 1]) {
      const c = k * CX;
      const beams: number[] = [];
      for (let i = 0; i < 7; i++) {
        const x = c - 5.7 + i * 1.9;
        boxSoup(beams, x - 0.3, x + 0.3, SOFFIT - BEAM, SOFFIT, -ZA - 0.2, ZA + 0.2, true);
      }
      soup(b, beams, tint(conc, -0.035));
      b.box(DW, 0.28, E * 2, P.concreteWhite, { at: [c, SOFFIT, 0], jitter: false });
      b.box(DW - 0.9, 0.05, E * 2, P.tarmac, { at: [c, ROAD - 0.045, 0], jitter: false });
      // concrete kerbs and steel barriers
      for (const e of [-1, 1]) {
        const x = c + e * (DW / 2 - 0.22);
        b.box(0.44, 0.24, E * 2, P.concreteWhite, { at: [x, ROAD - 0.04, 0], jitter: false });
        const p: number[] = [];
        for (const z of steps(20, -E + 0.4, E - 0.4)) boxSoup(p, x - 0.05, x + 0.05, ROAD + 0.2, ROAD + 0.85, z - 0.06, z + 0.06);
        soup(b, p, P.steel);
        b.box(0.08, 0.32, E * 2, P.giSheet, { at: [x - e * 0.09, ROAD + 0.56, 0], jitter: false });
      }
      for (const z of [-ZA, ZA]) strip(b, c - DW / 2 + 0.45, c + DW / 2 - 0.45, [z - 0.12, z + 0.12], () => ROAD + 0.015, P.asphaltShingle);
    }

    boulders(b, [[15.5, 2.3, 0.55], [13.0, -2.6, 0.45], [-15.3, 2.7, 0.5], [-13.4, -2.0, 0.55], [2.0, 3.0, 0.4], [-3.4, -3.1, 0.5], [16.0, -4.6, 0.45], [-15.8, -4.9, 0.4]], 4);
    for (const [x, z] of [[14.2, 0.2], [16.0, -1.7], [-14.6, 0.6], [-1.0, 2.2], [0.6, -2.5]]) reeds(b, x, z, 6);

    // last, what 2015 changed: the lines, the lamps, the walls, the traffic
    for (const k of [-1, 1]) {
      const c = k * CX;
      const [T, Y]: number[][] = [[], []];
      const lane = (x: number) => { for (let z = -28.5; z < 29; z += 4.5) quad(T, [x - 0.07, ROAD + 0.02, z - 1], [x - 0.07, ROAD + 0.02, z + 1], [x + 0.07, ROAD + 0.02, z + 1], [x + 0.07, ROAD + 0.02, z - 1]); };
      const line = (S: number[], x: number) => quad(S, [x - 0.08, ROAD + 0.02, -E], [x - 0.08, ROAD + 0.02, E], [x + 0.08, ROAD + 0.02, E], [x + 0.08, ROAD + 0.02, -E]);
      // measured outward from the inner edge of the deck
      const u = (m: number) => c + k * (m - DW / 2);
      if (wide) { lane(u(4.6)); lane(u(8.2)); line(Y, u(11.8)); line(T, u(1.0)); }
      else { lane(u(5.2)); line(Y, u(8.8)); line(T, u(1.6)); }
      soup(b, T, P.white);
      soup(b, Y, P.doorYellow);
      if (wide) {
        const x = k * (CX + DW / 2 - 0.12);
        const p: number[] = [];
        for (const z of steps(15, -E + 0.1, E - 0.1)) boxSoup(p, x - 0.1, x + 0.1, ROAD + 0.2, ROAD + 2.9, z - 0.1, z + 0.1);
        soup(b, p, P.steel);
        band(b, x, 0.12, -E, E, () => ROAD + 0.2, () => ROAD + 1.75, tint(P.stoneCladding, -0.02), 1);
        b.box(0.05, 1.05, E * 2, P.glassGreen, { at: [x, ROAD + 1.78, 0], mat: 'glass', glow: false, jitter: false });
      }
    }
    for (const z of [-20, 0, 20]) {
      b.cyl(0.13, 9.2, P.giSheet, { at: [0, ROAD - 0.4, z], rTop: 0.07, segs: 6, jitter: false });
      b.box(1.5, 0.3, 0.5, conc, { at: [0, ROAD - 0.45, z], jitter: false });
      for (const k of [-1, 1]) {
        const y = ROAD + 8.7;
        b.beam([0, y - 0.1, z], [k * 2.6, y + 0.3, z], 0.08, 0.08, P.giSheet, { jitter: false });
        b.box(0.9, wide ? 0.07 : 0.2, 0.34, wide ? P.aluminium : P.cladGrey, { at: [k * 2.9, y + 0.3, z], jitter: false });
        b.box(0.7, 0.04, 0.26, P.windowLit, { at: [k * 2.9, y + 0.26, z], jitter: false });
        b.light([k * 5.5, ROAD + 0.03, z], 7, wide ? 0xeaf2ff : 0xffa63a);
      }
    }
    // traffic keeps right; the yellow line marks the outer edge of the road
    const r = ROAD + 0.02;
    if (wide) {
      car(b, 'modern', P.white, [CX - 0.6, r, -9], Math.PI);
      car(b, 'modern', P.cladGrey, [CX - 4.2, r, 13], Math.PI);
      bus(b, [-CX - 2.9, r, 8], 0, { modern: true });
      car(b, 'modern', P.doorRed, [-CX + 0.6, r, -15], 0);
    } else {
      car(b, 'sixties', P.white, [CX - 3.6, r, -9], Math.PI);
      bus(b, [CX + 0.1, r, 12], Math.PI, {});
      car(b, 'sixties', P.shutterBlueLevant, [-CX + 0.1, r, 2], 0);
    }
  },
};
