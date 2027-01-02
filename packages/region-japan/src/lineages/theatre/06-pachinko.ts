import { P, car, keiTruck, tint, utilityPole, vendingMachine, type BuildingDef } from '@ah/kit';
import { nobori, stander } from './shared';

/*
 * A pachinko parlour on the bypass: a blind tiled box whose whole effort goes into the front, which is
 * open to view two storeys high, with the rows of machines inside under strip lights. All its colour is
 * light: neon tubes, sign boxes and a pole sign for the traffic. No writing anywhere.
 */

const X = 11.5; // half the width of the box
const ZF = 0.5; // its front
const ZB = -14.2;
const H = 8.6;
const GX = 7.4; // half the glazed front
const GH = 6.4;

export const pachinko: BuildingDef = {
  id: 'pachinko',
  name: 'Pachinko parlour',
  style: 'Roadside commercial, late Showa',
  date: '1979',
  summary:
    'Pachinko is a game of steel balls dropped through a board of pins, part pinball and part slot machine, and in the 1980s Japan spent more on it than on almost any other pastime. The building follows the car out to the bypass: a cheap steel box without windows, a wall of glass in front to show the machines, and as much light as the site will carry. ' +
    'Ten-pin bowling came here first and collapsed: Japan had 3,697 bowling centres in 1972, and closed most of them within a few years. ' +
    'Gambling for money is illegal, so winners take a token prize, and sell it at a hatch round the corner that is in law a separate business.',
  materials: ['steel frame', 'ceramic tile cladding', 'plate glass and chrome', 'neon tube and acrylic light boxes', 'asphalt'],
  modelledOn: 'A generic parlour of the kind built along provincial bypasses from the late 1970s; the colours and shapes of the signs are invented.',
  lookFor: [
    { label: 'Glass front', note: 'Two storeys of glass between chrome posts let the noise and light of the hall sell themselves to the road.', at: [0, 4.6, ZF + 0.5] },
    { label: 'Neon tower', note: 'Tubes in rising stripes, switched in sequence so that the light seems to climb; by day it is only a painted frame.', at: [-9.4, 9.6, ZF + 1.6] },
    { label: 'Rows of machines', note: 'Upright machines stand back to back in long islands with a stool to each, so one attendant can watch a whole aisle.', at: [2.4, 1.6, -1.6] },
    { label: 'Prize-exchange hatch', note: 'A tiny window in a hut round the corner, where a prize of no use is bought back for cash by a legally separate firm.', at: [13.55, 1.6, -7.1] },
    { label: 'Pole sign', note: 'A sign box on a steel mast, tall enough to be read from a moving car in time to brake.', at: [12.0, 11.2, 13.0] },
  ],
  build(b) {
    const J = { jitter: false as const };
    const wall = b.pick([P.tileWhite, tint(P.pinkWash, 0.08), P.porcelainEnamel]);
    const accent = b.pick([P.cladRed, P.shinkansenBlue, P.cladRed]);
    const chrome = P.stainless;
    const zm = (ZF + ZB) / 2;
    const D = ZF - ZB;

    // ---- the asphalt, marked in bays, open to the road at +Z
    b.box(29.6, 0.05, 31.4, P.tarmac, { at: [0, 0, 0], ...J });
    for (let i = 0; i <= 6; i++) b.box(0.1, 0.02, 4.8, P.white, { at: [-13.6 + i * 2.7, 0.05, 11.8], ...J });
    for (let i = 0; i <= 3; i++) b.box(0.1, 0.02, 4.6, P.white, { at: [5.0 + i * 2.7 - 0.6, 0.05, 6.4], ...J });

    // ---- the box: side and back walls, floor, roof, and the solid parts of the front
    b.box(X * 2, 0.2, D, P.marble, { at: [0, 0, zm], ...J });
    b.sym((s) => b.box(0.3, H, D, wall, { at: [s * (X - 0.15), 0, zm] }));
    b.box(X * 2, H, 0.3, wall, { at: [0, 0, ZB + 0.15] });
    b.box(X * 2, 0.4, D, tint(P.concrete, -0.04), { at: [0, H - 0.4, zm], ...J });
    b.box(X * 2 - 1.2, 0.06, D - 1.2, P.asphalt, { at: [0, H, zm], ...J });
    b.sym((s) => b.box(X - GX, H + 0.7, 0.6, wall, { at: [s * (GX + (X - GX) / 2), 0, ZF - 0.1] }));
    b.box(GX * 2, H + 0.7 - GH, 0.6, wall, { at: [0, GH, ZF - 0.1] });
    // coloured tile bands that run round three sides
    for (const [y, c] of [[H - 1.0, accent], [H - 1.5, P.cladYellow], [0.0, P.granite]] as const) {
      const h = y === 0 ? 0.9 : 0.4;
      b.sym((s) => b.box(0.06, h, D, c, { at: [s * (X + 0.02), y, zm], ...J }));
      b.box(X * 2 + 0.1, h, 0.06, c, { at: [0, y, ZB - 0.02], ...J });
    }
    // the plain back: fire door, extractor hoods, pipes; plant on the roof
    b.panel(1.0, 2.1, P.steel, { at: [-6, 0.1, ZB], facing: '-z' });
    b.panel(1.6, 2.2, P.steel, { at: [5, 0.1, ZB], facing: '-z' });
    for (const x of [-2.4, 0.6]) b.box(0.9, 0.7, 0.4, P.zinc, { at: [x, 3.6, ZB - 0.2] });
    for (const x of [-10.2, 9.8]) b.cyl(0.08, H, P.steel, { at: [x, 0, ZB - 0.12], segs: 5 });
    b.panel(1.0, 2.1, P.steel, { at: [-X, 0.1, -9], facing: '-x' });
    for (const [x, z] of [[-6, -10], [-2.6, -10], [5.5, -8]]) {
      b.box(2.4, 1.3, 1.6, P.sidingGrey, { at: [x, H, z] });
      b.cyl(0.55, 0.12, P.iron, { at: [x, H + 1.3, z], segs: 10, ...J });
    }

    // ---- the hall inside, seen through the glass: islands of machines, strip lights, a counter
    for (let r = 0; r < 5; r++) {
      const x = -6.0 + r * 3.0;
      b.box(0.7, 1.95, 9.6, P.tileWhite, { at: [x, 0.2, -5.9], ...J });
      b.box(0.9, 0.35, 9.8, accent, { at: [x, 2.15, -5.9], ...J });
      b.sym((s) => {
        for (let i = 0; i < 8; i++) {
          const z = -1.7 - i * 1.18;
          b.box(0.05, 0.95, 0.8, [P.cladRed, P.shinkansenBlue, P.cladYellow, P.glazeGreen][(i + r) % 4], { at: [x + s * 0.37, 1.02, z], glow: true, ...J });
          if (i < 5) b.box(0.32, 0.62, 0.32, P.cladRed, { at: [x + s * 0.95, 0.2, z], ...J });
        }
      });
      b.box(0.62, 1.2, 0.04, P.neonRed, { at: [x, 0.65, -1.08], ...J });
      b.box(0.3, 0.08, 11.5, P.windowLit, { at: [x + 1.5, 5.4, -6.0], glow: true, ...J });
    }
    b.box(X * 2 - 0.8, 0.1, D - 0.8, P.tileWhite, { at: [0, 5.55, zm], ...J });
    b.box(X * 2 - 0.8, 5.3, 0.1, tint(P.cladYellow, 0.18), { at: [0, 0.2, ZB + 0.5], glow: true, ...J });
    for (const [x, z] of [[-4.6, -2.4], [-1.6, -4.0], [1.4, -2.8], [4.5, -3.6]]) stander(b, [x, 0.2, z], P.sidingGrey, 0.9);

    // ---- the glass front: chrome posts and rails, a mirrored fascia, a canopy, sliding doors
    for (let i = 0; i <= 8; i++) b.box(0.12, GH - 0.2, 0.16, chrome, { at: [-GX + (i * GX * 2) / 8, 0.2, ZF + 0.05], mat: 'glass', ...J });
    for (const y of [2.75, 5.2]) b.box(GX * 2, 0.12, 0.14, chrome, { at: [0, y, ZF + 0.05], mat: 'glass', ...J });
    b.box(GX * 2 + 0.6, 0.45, 1.9, chrome, { at: [0, 2.95, ZF + 1.0], mat: 'glass', ...J });
    b.sym((s) => b.cyl(0.24, 2.95, chrome, { at: [s * 6.6, 0.05, ZF + 1.6], segs: 12, mat: 'glass', ...J }));
    b.box(4.6, 0.12, 2.4, P.marble, { at: [0, 0.05, ZF + 1.2], ...J });
    b.box(3.4, 0.03, 1.5, accent, { at: [0, 0.17, ZF + 1.2], ...J });
    // bulbs along the canopy
    for (let i = 0; i < 18; i++) b.box(0.14, 0.14, 0.08, P.windowLit, { at: [-7.2 + (i * 14.4) / 17, 3.1, ZF + 1.98], ...J });

    // ---- the neon: arches of tube over the glass, a fan of rays, and the tower at the left
    b.box(GX * 2, 2.1, 0.1, P.timberBlack, { at: [0, GH + 0.25, ZF + 0.22], ...J });
    for (let i = 0; i < 13; i++) {
      const a = (Math.PI * (i + 0.5)) / 13;
      const c = [P.neonRed, P.windowLit, P.neonBlue][i % 3];
      b.beam([Math.cos(a) * 1.0, GH + 0.45 + Math.sin(a) * 0.35, ZF + 0.32], [Math.cos(a) * 6.6, GH + 0.45 + Math.sin(a) * 1.7, ZF + 0.32], 0.09, 0.09, c, J);
    }
    b.cyl(0.8, 0.16, P.neonRed, { at: [0, GH + 0.65, ZF + 0.28], rot: [Math.PI / 2, 0, 0], segs: 14, ...J });
    b.cyl(0.5, 0.2, P.windowLit, { at: [0, GH + 0.65, ZF + 0.3], rot: [Math.PI / 2, 0, 0], segs: 12, ...J });
    b.group({ at: [-9.4, 0, ZF + 0.8] }, () => {
      const th = 13.6;
      b.box(2.6, th, 1.2, P.timberBlack, J);
      b.box(2.5, th - 0.1, 0.08, wall, { at: [0, 0, -0.62], ...J });
      for (let i = 0; i < 6; i++) b.box(2.5, 0.12, 0.1, P.steel, { at: [0, 1.4 + i * 2.2, -0.63], ...J });
      for (let i = 0; i < 9; i++) {
        const c = [P.neonRed, P.neonBlue, P.windowLit][i % 3];
        b.box(2.2, 0.14, 0.08, c, { at: [0, 3.2 + i * 0.78, 0.64], ...J });
        b.sym((s) => b.box(0.08, 0.14, 0.9, c, { at: [s * 1.34, 3.2 + i * 0.78, 0], ...J }));
      }
      b.sym((s) => b.box(0.12, th - 0.4, 0.12, P.neonBlue, { at: [s * 1.3, 0.3, 0.62], ...J }));
      // the top: three discs like the balls, and a crown of tube
      for (const [x, y, r, c] of [[0, 11.7, 0.95, P.neonRed], [0, 11.7, 0.6, P.windowLit]] as const) b.cyl(r, r > 0.8 ? 0.16 : 0.24, c, { at: [x, y, 0.6], rot: [Math.PI / 2, 0, 0], segs: 16, ...J });
      for (let i = 0; i < 5; i++) b.beam([-1.0 + i * 0.5, th, 0], [-1.7 + i * 0.85, th + 1.3, 0], 0.1, 0.1, i % 2 ? P.windowLit : P.neonRed, J);
      b.light([0, 0, 1.8], 6, 0xff7f8f);
    });
    // stripes of tube down the right-hand pier
    for (let i = 0; i < 4; i++) b.box(0.1, 7.6 - i * 1.1, 0.08, [P.neonRed, P.windowLit, P.neonBlue, P.windowLit][i], { at: [8.2 + i * 0.75, 0.9, ZF + 0.26], ...J });
    b.light([0, 0, ZF + 2.4], 8, 0xfff0d0);
    b.light([6.5, 0, ZF + 2.4], 5, 0xffe0b8);
    b.light([-4.5, 0, ZF + 5.5], 6, 0xffb0b8);

    // ---- round the corner: the hut with the prize-exchange hatch
    b.box(1.9, 2.5, 2.8, P.sidingBeige, { at: [12.55, 0.05, -7.1] });
    b.box(2.2, 0.14, 3.2, P.totanBlue, { at: [12.65, 2.5, -7.1] });
    b.window(0.6, 0.42, { at: [13.5, 1.2, -7.1], facing: '+x', frame: P.steel, glass: P.windowLit, border: 0.06 });
    b.box(0.22, 0.06, 0.8, P.steel, { at: [13.6, 1.12, -7.1], ...J });
    b.light([14.1, 0, -7.1], 2.2, 0xfff0d0);
    stander(b, [14.3, 0.05, -6.9], P.norenIndigo);

    // ---- opening-day wreaths on stands, banners along the road, machines for drinks, cars
    b.loose(() => {
      for (let i = 0; i < 4; i++) {
        const x = i < 2 ? -6.2 + i * 1.5 : 1.7 + i * 1.5;
        b.beam([x - 0.4, 0.05, ZF + 3.0], [x, 1.3, ZF + 2.7], 0.06, 0.06, P.bamboo);
        b.beam([x + 0.4, 0.05, ZF + 3.0], [x, 1.3, ZF + 2.7], 0.06, 0.06, P.bamboo);
        b.cyl(0.62, 0.1, [P.cladRed, P.cladYellow][i % 2], { at: [x, 1.75, ZF + 2.7], rot: [Math.PI / 2, 0, 0], segs: 12, ...J });
        b.cyl(0.4, 0.14, P.white, { at: [x, 1.75, ZF + 2.7], rot: [Math.PI / 2, 0, 0], segs: 10, ...J });
        b.cyl(0.2, 0.18, [P.cladYellow, P.cladRed][i % 2], { at: [x, 1.75, ZF + 2.7], rot: [Math.PI / 2, 0, 0], segs: 8, ...J });
      }
    });
    [P.cladRed, P.cladYellow, P.glazeGreen, P.cladRed, P.shinkansenBlue].forEach((c, i) => nobori(b, [-13.8 + i * 3.4, 0.05, 15.0], 3.0, c, { w: 0.6, pole: P.steel }));
    vendingMachine(b, P.vendingRed, [8.4, 0.05, ZF + 0.75], 0);
    vendingMachine(b, P.shinkansenBlue, [9.6, 0.05, ZF + 0.75], 0);
    car(b, 'sixties', P.white, [-12.2, 0.05, 11.8], 0);
    car(b, 'sixties', P.cladRed, [-6.8, 0.05, 11.8], Math.PI);
    car(b, 'sixties', P.cladBlue, [-4.1, 0.05, 11.7], 0);
    keiTruck(b, P.white, [5.7, 0.05, 6.4], 0);
    b.box(0.9, 0.8, 14, P.hedge, { at: [-13.9, 0.05, -6.6] }); // a low hedge on the side boundary

    // ---- the pole sign by the entrance from the road
    b.group({ at: [12.0, 0, 13.0] }, () => {
      b.box(1.4, 0.5, 1.4, P.concrete);
      b.cyl(0.28, 13.0, P.white, { segs: 10, ...J });
      b.box(3.6, 4.2, 0.9, P.cladYellow, { at: [0, 9.2, 0], glow: true, ...J });
      b.box(3.3, 1.2, 0.96, accent, { at: [0, 9.35, 0], glow: true, ...J });
      b.cyl(1.15, 1.0, P.neonRed, { at: [0, 11.9, -0.5], rot: [Math.PI / 2, 0, 0], segs: 18, ...J }).cyl(0.8, 1.06, P.white, { at: [0, 11.9, -0.53], rot: [Math.PI / 2, 0, 0], segs: 16, glow: true, ...J });
      b.cyl(0.42, 1.12, P.neonBlue, { at: [0, 11.9, -0.56], rot: [Math.PI / 2, 0, 0], segs: 12, ...J });
      b.box(2.2, 1.1, 0.6, P.white, { at: [0, 7.6, 0], glow: true, ...J });
      b.box(1.3, 0.16, 0.7, P.neonRed, { at: [-0.1, 8.05, 0], ...J }); // a bar with a point: this way in
      b.extrude([[-0.75, 0.13], [-0.45, 0.42], [-0.45, -0.16]], 0.7, P.neonRed, { at: [-0.1, 8.0, 0], ...J });
      b.light([0, 0, 0], 5.5, 0xffe08a);
    });
    utilityPole(b, 'concrete', [-14.0, 0, 13.2], Math.PI / 2, { h: 9, lamp: true });

    b.collider(X * 2, D, { at: [0, 0, zm] });
    b.collider(1.9, 2.8, { at: [12.55, 0, -7.1] });
    b.collider(1.4, 1.4, { at: [12.0, 0, 13.0] });
    b.collider(2.6, 1.2, { at: [-9.4, 0, ZF + 0.8] });
  },
};
