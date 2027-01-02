import { P, car, lamp, tint, type BuildingDef } from '@ah/kit';
import { shadeTree } from '../../thin';
import { cart, finCar, letters, stalls } from './shared';

// The site is 46 × 36 m: the building along the back, its parking lot in front (+Z) toward the highway.
const X0 = -22.5; // west end of the supermarket
const XS = -6.5; // where the supermarket meets the row of shops
const X1 = 22.5; // east end of the shops
const ZF = -4.0; // the building line
const ZW = -1.0; // edge of the covered walk

export const shoppingCenter: BuildingDef = {
  id: 'shopping-center',
  name: 'Shopping center',
  style: 'Postwar commercial modern',
  date: 'c. 1957',
  summary:
    'After the war the town’s young families move to new houses beyond the hill, and shopping follows them out along the highway, where land is cheap and there is room to park. ' +
    'A developer builds a supermarket and a row of shops in one long, low building set back behind its own parking lot, so that customers drive almost to the door, and puts a tall sign by the road to be read from a moving car. ' +
    'In the supermarket shoppers serve themselves from long aisles and pay at checkouts by the door; its glass front shows off the bright interior to the lot. ' +
    'Downtown stores open branches here, and Main Street begins to lose its trade.',
  materials: ['buff brick', 'steel', 'plate glass in aluminium frames', 'porcelain enamel panels', 'asphalt'],
  lookFor: [
    { label: 'Parking lot in front', note: 'The building stands behind its parking, the reverse of Main Street, where shops met the sidewalk.', at: [-6.0, 0.4, 7.6] },
    { label: 'Pylon sign', note: 'A tall sign by the highway, with a star on top, meant to be seen from a car at speed.', at: [19.5, 12.5, 15.0] },
    { label: 'Glass-fronted supermarket', note: 'A wall of plate glass under a tilted fascia shows off the self-service aisles inside.', at: [-14.5, 2.8, -3.8] },
    { label: 'Covered walk', note: 'One long flat canopy on slim steel posts shelters the whole row of shop windows.', at: [8.0, 3.4, -1.2] },
  ],
  influences: ['roadside'],
  build(b) {
    const brick = b.variant === 0 ? P.brickBuff : b.pick([P.brickBuff, P.brickYellow, tint(P.brickBuff, -0.05)]);
    const enamel = P.porcelainEnamel;
    const accent = b.variant === 0 ? P.cladRed : b.pick([P.cladRed, P.cladBlue, P.cladGreen]);

    // ---- the lot: asphalt, a concrete walk along the shops, stripes, a planted strip by the road
    b.box(46, 0.06, 36, P.tarmac, { jitter: false });
    b.box(X1 - X0 + 0.6, 0.18, ZW - ZF + 0.4, P.concrete, { at: [0, 0, (ZF + ZW) / 2 + 0.2] });
    stalls(b, 15, 2.7, 5.2, [-1.5, 0.06, 2.0]);
    stalls(b, 15, 2.7, 5.2, [-1.5, 0.06, 12.4]);
    b.box(46, 0.2, 1.4, P.grass, { at: [0, 0, 17.3], jitter: false });
    b.box(46, 0.24, 0.15, P.concrete, { at: [0, 0, 16.55], jitter: false });
    for (const x of [-21, -16, -10, 4, 10, 15]) shadeTree(b, 1.0, { at: [x, 0.2, 17.1], kind: 'bush' });

    // ---- the supermarket: a brick box, a glass front, a fascia tilted forward with the name
    const SW = XS - X0;
    const sxc = (X0 + XS) / 2;
    const SH = 6.6;
    const SD = ZF + 16.8;
    b.box(SW, SH, SD, brick, { at: [sxc, 0, ZF - SD / 2] });
    b.collider(SW, SD, { at: [sxc, 0, ZF - SD / 2] });
    b.box(SW + 0.2, 0.3, SD + 0.2, enamel, { at: [sxc, SH, ZF - SD / 2] });
    b.box(4.0, 1.4, 3.0, P.aluminium, { at: [sxc - 2.0, SH + 0.3, -11.0] }); // air conditioning on the roof
    // the glass wall
    b.box(SW - 1.6, 4.2, 0.1, P.glass, { at: [sxc, 0.18, ZF + 0.05], mat: 'glass' });
    for (let x = X0 + 0.8; x <= XS - 0.8 + 0.01; x += (SW - 1.6) / 8) b.box(0.1, 4.2, 0.16, P.aluminium, { at: [x, 0.18, ZF + 0.08] });
    b.box(SW - 1.6, 0.12, 0.16, P.aluminium, { at: [sxc, 2.4, ZF + 0.08] });
    for (const dx of [-3.0, 3.0]) b.box(1.8, 2.2, 0.12, P.windowDark, { at: [sxc + dx, 0.18, ZF + 0.12] }); // the in and out doors
    // inside the glass: checkouts and the ends of the aisles under bright light
    for (let k = 0; k < 4; k++) b.box(0.7, 0.9, 2.0, P.stainless, { at: [X0 + 3.0 + k * 3.4, 0.18, ZF - 1.6] });
    b.box(SW - 1.8, 0.05, 1.0, P.windowLit, { at: [sxc, 4.0, ZF - 0.6] });
    // the tilted fascia over the glass, the market's name in red
    b.box(SW + 0.6, 2.2, 0.25, enamel, { at: [sxc, 4.45, ZF + 0.6], rot: [-0.2, 0, 0] });
    b.box(SW + 0.6, 0.18, 0.4, accent, { at: [sxc, 4.3, ZF + 0.4] });
    letters(b, 11, 1.1, accent, [sxc, 4.95, ZF + 0.85], '+z', [5]);
    // the plain brick sides and back: a loading dock and doors
    b.box(5.0, 1.2, 1.2, P.concrete, { at: [sxc + 2.0, 0, ZF - SD - 0.6] });
    b.panel(3.0, 3.0, P.aluminium, { at: [sxc + 2.0, 1.2, ZF - SD], facing: '-z', depth: 0.06 });
    b.panel(1.0, 2.1, P.cladGrey, { at: [sxc - 4.0, 0, ZF - SD], facing: '-z', depth: 0.06 });
    b.panel(1.0, 2.1, P.cladGrey, { at: [X0, 0, -12.0], facing: '-x', depth: 0.06 });

    // ---- the row of shops: one flat roof, six fronts of glass and enamel, one long canopy
    const RW = X1 - XS;
    const rxc = (XS + X1) / 2;
    const RH = 4.6;
    const RD = 12.0;
    b.box(RW, RH, RD, brick, { at: [rxc, 0, ZF - RD / 2] });
    b.collider(RW, RD, { at: [rxc, 0, ZF - RD / 2] });
    b.box(RW + 0.2, 0.35, RD + 0.2, enamel, { at: [rxc, RH, ZF - RD / 2] });
    const n = 6;
    const pw = RW / n;
    const shopColours = [P.cladRed, P.cladBlue, P.cladYellow, P.cladGreen, P.neonBlue, P.doorRed];
    for (let i = 0; i < n; i++) {
      const x = XS + (i + 0.5) * pw;
      const col = shopColours[(i + b.variant) % shopColours.length];
      b.box(pw - 0.6, 0.5, 0.12, col, { at: [x, 0.18, ZF + 0.06] }); // enamel bulkhead
      b.box(pw - 0.6, 2.5, 0.08, P.glass, { at: [x, 0.68, ZF + 0.05], mat: 'glass' });
      b.box(1.0, 2.2, 0.12, P.windowDark, { at: [x + pw / 2 - 1.1, 0.18, ZF + 0.09] });
      b.box(0.08, 2.5, 0.14, P.aluminium, { at: [x + pw / 2 - 1.65, 0.68, ZF + 0.08] });
      b.box(pw - 0.6, 0.06, 0.14, P.aluminium, { at: [x, 3.18, ZF + 0.08] });
      b.box(0.6, RH, 0.4, brick, { at: [XS + i * pw + (i === 0 ? 0.3 : 0), 0, ZF + 0.15] }); // brick pier between shops
      // the shop's name on the canopy fascia
      letters(b, 5 + ((i * 3) % 4), 0.42, col, [x, 3.5, ZW + 0.33]);
    }
    b.box(0.6, RH, 0.4, brick, { at: [X1 - 0.3, 0, ZF + 0.15] });
    // the canopy: a thin flat slab on pipe columns, a white fascia
    b.box(RW, 0.22, ZW - ZF + 0.3, enamel, { at: [rxc, 3.3, (ZF + ZW) / 2 + 0.15] });
    b.box(RW, 0.65, 0.1, P.white, { at: [rxc, 3.35, ZW + 0.3] });
    b.box(RW, 0.1, 0.12, accent, { at: [rxc, 3.3, ZW + 0.3] });
    for (let x = XS + 1.2; x < X1; x += pw) {
      b.cyl(0.07, 3.12, P.steel, { at: [x, 0.18, ZW], segs: 6 });
      b.collider(0.2, 0.2, { at: [x, 0, ZW] });
    }
    // back of the row: service doors
    for (let i = 0; i < n; i++) b.panel(1.0, 2.1, P.cladGrey, { at: [XS + (i + 0.5) * pw, 0, ZF - RD], facing: '-z', depth: 0.06 });
    b.panel(1.0, 2.1, P.cladGrey, { at: [X1, 0, -10.0], facing: '+x', depth: 0.06 });

    // ---- the pylon sign by the highway: two legs, a board, a star on a ball
    b.group({ at: [19.5, 0.06, 15.0] }, () => {
      b.box(1.6, 0.5, 0.8, P.concrete);
      for (const s of [-1, 1]) b.box(0.25, 12.0, 0.25, P.steel, { at: [s * 1.0, 0.5, 0] });
      b.box(3.2, 4.0, 0.5, enamel, { at: [0, 6.2, 0] });
      b.box(3.3, 0.3, 0.55, accent, { at: [0, 10.2, 0] });
      b.box(3.3, 0.3, 0.55, accent, { at: [0, 6.0, 0] });
      for (const s of [-1, 1] as const) {
        letters(b, 4, 0.75, accent, [0, 8.6, s * 0.27], s > 0 ? '+z' : '-z');
        letters(b, 6, 0.42, P.doorBlue, [0, 7.0, s * 0.27], s > 0 ? '+z' : '-z');
      }
      b.box(4.6, 1.1, 0.4, accent, { at: [0, 3.2, 0] }); // the board for the week's specials
      b.box(4.3, 0.8, 0.45, P.white, { at: [0, 3.35, 0] });
      b.sphere(0.6, P.stainless, { at: [0, 13.4, 0], segs: 8 });
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2;
        b.beam([0, 13.4, 0], [Math.cos(a) * 1.7, 13.4 + Math.sin(a) * 1.7, 0], 0.12, 0.12, P.neonRed);
      }
      b.box(0.2, 1.2, 0.2, P.steel, { at: [0, 12.2, 0] });
    });
    b.collider(2.4, 0.9, { at: [19.5, 0, 15.0] });

    // ---- lamps over the lot, carts, and the cars of the late fifties
    for (const x of [-12.0, 6.0]) lamp(b, 'modern', [x, 0.06, 7.8], Math.PI / 2);
    cart(b, [-17.0, 0.18, -2.0], 0.2);
    cart(b, [-16.4, 0.18, -2.1], 0.2);
    cart(b, [-9.5, 0.06, 6.2], 1.9);
    const paint = [P.cladRed, P.cream, P.neonBlue, P.cladGreen, P.white, P.cladYellow, P.doorBlue];
    finCar(b, b.pick(paint), [-16.6, 0.06, 1.8], Math.PI, P.white);
    finCar(b, b.pick(paint), [-8.5, 0.06, 2.1], Math.PI);
    finCar(b, b.pick(paint), [4.9, 0.06, 12.6], 0, P.white);
    car(b, 'thirties', P.doorBlack, [-0.6, 0.06, 2.0], Math.PI);
    car(b, 'sixties', b.pick(paint), [12.9, 0.06, 1.9], Math.PI);
    finCar(b, b.pick(paint), [-11.3, 0.06, 12.4], 0);
  },
};
