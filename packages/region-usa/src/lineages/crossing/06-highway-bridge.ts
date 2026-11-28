import { P, tint, mix, lamp, type BuildingDef } from '@ah/kit';
import { BANK, END, FOOT, hump, band, steps, soup, boxSoup } from './shared';

export const highwayBridge: BuildingDef = {
  id: 'highway-bridge',
  name: 'Highway bridge',
  style: 'Postwar highway engineering',
  date: '1958',
  summary:
    'The bypass carries through traffic round the town on four lanes, and crosses the river on a bridge drawn up by state highway engineers from standard plans. ' +
    'Welded steel plate girders, simply deep I-beams, run in parallel lines from bank to bank on plain concrete piers; a concrete deck is cast across them, with a low barrier down the middle to keep the two directions apart, and aluminium rails along the edges. ' +
    'There is no ornament of any kind, by choice: the highway was paid for mostly with federal and state money by the mile, and cost, speed of building and the safety of drivers at speed were what counted, while the engineers and the modernists alike held that a structure honestly made needs no dress. ' +
    'Only the big green sign speaks, in letters sized to be read at sixty miles an hour.',
  materials: ['welded steel plate girders', 'reinforced concrete', 'aluminium', 'asphalt'],
  lookFor: [
    { label: 'Plate girders', note: 'Deep steel I-beams welded from plate, stiffened by upright plates along their webs; six lines of them carry the deck.', at: [6.45, -0.3, -8.5] },
    { label: 'Concrete pier', note: 'A plain wall of reinforced concrete with rounded ends, its cap carrying the girders: no cutwaters of cut stone, no mouldings.', at: [-5.4, -0.9, 4.1] },
    { label: 'Median barrier', note: 'A low concrete wall down the middle with sloping faces, which turns a car back into its own lane instead of letting it cross into oncoming traffic. New Jersey worked out the shape in the 1950s; most states took it up only in the 1960s, so on a bridge of 1958 it is an early one.', at: [0, 1.4, 6.0] },
    { label: 'Aluminium railing', note: 'Light extruded rails on posts along a concrete curb: aluminium was cheap and plentiful after the war and never needs painting.', at: [7.5, 1.9, 2.0] },
    { label: 'Overhead sign', note: 'White letters on green, the colour chosen for the new interstate highways in 1958, on a steel gantry over the lanes.', at: [5.5, 7.2, -9.0] },
  ],
  influences: ['turnpike'],
  build(b) {
    b.noCollide();
    const crown = 0.8;
    const f = hump(crown);
    const HW = 7.6; // half the overall width
    b.deck(2 * HW - 0.8, 34, crown, { yEnds: 0 });
    const conc = tint(P.concrete, 0.02);
    const concD = P.concreteDark;
    const girder = b.pick([mix(P.steel, P.shutterGreen, 0.25), tint(P.steel, -0.05), mix(P.steel, P.cladBlue, 0.2)]);
    const girderD = tint(girder, -0.1);
    const slab = (z: number) => f(z) - 0.25; // underside of the deck slab
    const GD = 1.1; // girder depth
    const gb = (z: number) => slab(z) - GD;
    const AB = BANK + 0.6; // bearings on the abutments
    const piers = [-4.8, 4.8];
    const gx = steps(5, -6.25, 6.25);

    // -------------------------------------------------------- piers and abutments
    for (const z of piers) {
      const top = gb(z) - 0.12;
      // a wall pier with rounded ends, and a cap a little wider
      b.box(2 * HW - 3.0, top - 0.5 - FOOT, 1.2, conc, { at: [0, FOOT, z] });
      b.sym((k) => b.cyl(0.6, top - 0.5 - FOOT, conc, { at: [k * (HW - 1.5), FOOT, z], segs: 10 }));
      b.box(2 * HW - 0.6, 0.5, 1.5, tint(conc, 0.04), { at: [0, top - 0.5, z] });
      for (const x of gx) b.box(0.5, 0.12, 0.5, girderD, { at: [x, top, z] });
    }
    b.sym((s) => {
      const top = gb(AB) - 0.12;
      b.box(2 * HW + 0.4, top - FOOT, 1.6, conc, { at: [0, FOOT, s * (AB + 0.2)] });
      b.box(2 * HW + 0.4, slab(AB + 1.0) + 0.25 - top, 0.5, conc, { at: [0, top, s * (AB + 0.75)] });
      b.sym((k) => b.box(0.5, slab(15.0) - FOOT, 4.6, concD, { at: [k * (HW + 0.0), FOOT, s * (AB + 2.3)] }));
      for (const x of gx) b.box(0.5, 0.12, 0.5, girderD, { at: [x, top, s * AB] });
    });

    // -------------------------------------------------------- girders
    for (const x of gx) {
      band(b, x, 0.03 + 0.012, -AB, AB, gb, slab, girder, 16);
      band(b, x, 0.42, -AB, AB, gb, (z) => gb(z) + 0.05, girderD, 16);
      band(b, x, 0.36, -AB, AB, (z) => slab(z) - 0.04, slab, girderD, 16);
    }
    // stiffeners on the two outer girders, and diaphragms over the piers
    const stiff: number[] = [];
    for (const k of [-1, 1]) {
      const x = k * 6.25;
      for (const z of steps(18, -AB + 0.6, AB - 0.6)) boxSoup(stiff, x - 0.14, x + 0.14, gb(z) + 0.05, slab(z) - 0.04, z - 0.03, z + 0.03);
    }
    soup(b, stiff, girderD);
    for (const z of [...piers, -AB + 0.3, AB - 0.3]) b.box(12.5, 0.7, 0.12, girderD, { at: [0, gb(z) + 0.2, z] });

    // -------------------------------------------------------- deck, barrier, curbs and rails
    band(b, 0, 2 * HW, -END, END, slab, (z) => f(z) - 0.05, conc, 20);
    band(b, 0, 2 * HW - 1.0, -END, END, (z) => f(z) - 0.05, f, P.asphalt, 20);
    // the median barrier: a sloping-faced concrete wall
    const prof: [number, number][] = [[-0.3, 0], [0.3, 0], [0.22, 0.25], [0.08, 0.8], [-0.08, 0.8], [-0.22, 0.25]];
    for (const z of steps(6, -END, END).slice(0, -1)) {
      const z1 = z + (2 * END) / 6;
      const zm = (z + z1) / 2;
      b.group({ at: [0, f(zm) - 0.02, zm], rot: [Math.atan((f(z) - f(z1)) / (z1 - z)), 0, 0] }, () => {
        b.extrude(prof, z1 - z + 0.02, P.concreteWhite, { at: [0, 0, 0], rotY: 0 });
      });
    }
    // lane lines: dashed white between the lanes, solid edge lines
    const paint: number[] = [];
    for (const k of [-1, 1]) {
      for (let z = -END + 0.5; z < END - 2; z += 4.0) {
        const z1 = z + 1.6;
        boxSoup(paint, k * 3.8 - 0.06, k * 3.8 + 0.06, f(z) + 0.001, f(z) + 0.012, z, z1);
      }
    }
    soup(b, paint, P.white);
    b.sym((k) => band(b, k * 0.55, 0.1, -END, END, f, (z) => f(z) + 0.012, P.cladYellow, 20, false));
    b.sym((k) => band(b, k * 7.0, 0.1, -END, END, f, (z) => f(z) + 0.012, P.white, 20, false));
    b.sym((k) => {
      // safety curb and aluminium railing
      band(b, k * (HW - 0.25), 0.5, -END, END, (z) => f(z) - 0.05, (z) => f(z) + 0.3, P.concreteWhite, 20);
      const posts: number[] = [];
      for (const z of steps(17, -END + 0.5, END - 0.5)) boxSoup(posts, k * (HW - 0.2) - 0.05, k * (HW - 0.2) + 0.05, f(z) + 0.3, f(z) + 1.1, z - 0.07, z + 0.07);
      soup(b, posts, P.aluminium);
      for (const y of [0.62, 1.02]) band(b, k * (HW - 0.14), 0.1, -END + 0.5, END - 0.5, (z) => f(z) + y, (z) => f(z) + y + 0.11, P.aluminium, 20, false);
      // light standards
      for (const z of [-11.0, 11.0]) lamp(b, 'modern', [k * (HW - 0.2), f(z) + 0.3, z], k > 0 ? -Math.PI / 2 : Math.PI / 2);
    });

    // -------------------------------------------------------- the sign gantry over the northbound lanes
    const zg = -9.3;
    const yg = f(zg) + 5.6;
    b.sym((k) => {
      b.box(0.4, 0.3, 0.4, concD, { at: [k * (HW - 0.2), f(zg) + 0.3, zg] });
      b.box(0.22, yg - f(zg) + 0.3, 0.22, P.aluminium, { at: [k * (HW - 0.2), f(zg) + 0.6, zg - 0.3] });
      b.box(0.22, yg - f(zg) + 0.3, 0.22, P.aluminium, { at: [k * (HW - 0.2), f(zg) + 0.6, zg + 0.3] });
    });
    // a box truss across the whole width: two chords and a zigzag web
    for (const y of [yg + 0.6, yg + 1.6]) b.box(2 * HW, 0.14, 0.14, P.aluminium, { at: [0, y, zg] });
    const web = steps(14, -HW, HW);
    for (let i = 0; i < web.length - 1; i++) {
      const xa = web[i];
      const xb = web[i + 1];
      b.beam([xa, i % 2 ? yg + 1.6 : yg + 0.6, zg], [xb, i % 2 ? yg + 0.6 : yg + 1.6, zg], 0.06, 0.06, P.aluminium);
    }
    // the signs: white letters on green, facing traffic coming from +Z
    const signs: [number, number][] = [[1.9, 3.0], [5.5, 3.0]];
    for (const [x, w] of signs) {
      b.box(w, 1.9, 0.08, P.cladGreen, { at: [x, yg + 0.15, zg + 0.18] });
      b.panel(w - 0.16, 1.74, P.white, { at: [x, yg + 0.23, zg + 0.22], facing: '+z', depth: 0.01 });
      b.panel(w - 0.26, 1.64, mix(P.cladGreen, P.shutterGreen, 0.35), { at: [x, yg + 0.28, zg + 0.23], facing: '+z', depth: 0.01 });
      for (const [y, lw] of [[1.35, 0.7], [0.95, 0.85], [0.55, 0.5]] as [number, number][]) {
        b.panel((w - 0.6) * lw, 0.2, P.white, { at: [x, yg + 0.15 + y, zg + 0.24], facing: '+z', depth: 0.015 });
      }
    }
    // an arrow over the right-hand lane
    b.panel(0.12, 0.45, P.white, { at: [6.3, yg + 0.45, zg + 0.24], facing: '+z', depth: 0.015 });
  },
};
