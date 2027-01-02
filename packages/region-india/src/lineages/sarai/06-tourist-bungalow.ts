import { P, car, mix, neem, spread, tint, type BuildingDef } from '@ah/kit';
import { coach, voids } from './shared';

/*
 * Two storeys of ten rooms each along the back, reached by an open corridor on the front; a stair
 * behind a tall brick screen where the porch comes in; the restaurant in a single-storey wing to the right.
 */
const X0 = -20, X1 = 12; // room block
const ZB = -14.5, ZR = -7, ZC = -5; // back wall, room fronts, corridor edge
const G = 0.45;
const ST = 3.3;
const TOP = G + 2 * ST;
const BAY = (X1 - X0 - 2) / 10;

export const touristBungalow: BuildingDef = {
  id: 'tourist-bungalow',
  name: 'State tourist bungalow',
  style: 'Post-Independence public works modern',
  date: 'c. 1974',
  summary:
    'A hotel run by the state for the new kind of traveller: the family, the clerk on his leave allowance, the coach party and the foreign student. Uttar Pradesh set up its tourism corporation in 1974, and it ran plain, cheap hotels, called tourist bungalows, in the towns people wanted to see. ' +
    'The name is all that is left of the bungalow. This is a concrete frame of two storeys filled in with brick, with twenty rooms opening off corridors in the open air, a flat porch, a lawn and a restaurant with a painted frieze. ' +
    'The brick screens and deep slabs follow the public buildings of Chandigarh and Ahmedabad, in the reduced form that a state engineer could build anywhere.',
  materials: ['reinforced concrete', 'exposed brick', 'brick screens', 'terrazzo floors', 'steel windows'],
  lookFor: [
    { label: 'Brick screen (jali)', note: 'Bricks laid with gaps shade the stair and let the air through: an old idea in a cheap new material.', at: [-8.4, 5.6, ZC + 0.7] },
    { label: 'Open corridors', note: 'Rooms are reached from a gallery in the open air, which costs little and shades the doors.', at: [4, G + ST + 2.4, ZC] },
    { label: 'Porch slab', note: 'A flat sheet of concrete on four thin posts, reaching out to the drive so that guests step down in the shade.', at: [-8.4, 3.9, 0.6] },
    { label: 'Mural band', note: 'A frieze of coloured shapes along the restaurant: cows, peacocks and lotuses were the usual subjects, and are only hinted at here.', at: [15, 3.7, 4.2] },
    { label: 'Tour coach', note: 'Coaches brought parties from Delhi and Agra to see the temples in a day.', at: [6, 3.2, 12] },
  ],
  modelledOn: 'Generic, after the tourist bungalows that the state corporations of north India built in the 1970s.',
  influences: ['chandigarh', 'indian-modernism'],
  revisions: [{ year: 1992, note: 'A banquet hall now stands on half the lawn, painted pink and hung with small coloured lights. In the wedding season it earns more than the twenty rooms.' }],
  build(b) {
    const brick = b.pick([P.rajBrick, tint(P.rajBrick, 0.04), mix(P.rajBrick, P.brickOrange, 0.3)]);
    const rcc = P.rccGrey;
    const slab = tint(P.rccGrey, 0.06);
    const y1992 = b.since(1992);

    // ---- ground: lawn, the drive along the front, a low wall
    b.box(27, 0.06, 13.5, P.grass, { at: [-7.6, 0, 1.6 + 1], jitter: false });
    b.box(43, 0.07, 6.6, P.gravel, { at: [0, 0, 12.6], jitter: false });
    b.box(4.4, 0.08, 14, P.paving, { at: [-8.4, 0, 2.4], jitter: false });
    b.box(43, 0.05, 5, P.paving, { at: [0, 0, -3.0], jitter: false });
    for (const [x, w] of [[-14.2, 15.2], [14.2, 15.2]] as const) b.box(w, 0.9, 0.25, brick, { at: [x, 0, 16.4] });
    b.sym((s) => b.box(0.25, 1.4, 32.8, brick, { at: [s * 21.7, 0, 0.1] }));
    b.box(43.4, 1.8, 0.25, brick, { at: [0, 0, -16.3] });
    for (const x of [-6.2, 6.2]) b.box(0.6, 1.7, 0.6, slab, { at: [x, 0, 16.4] });

    // ---- the room block
    const W = X1 - X0, xc = (X0 + X1) / 2;
    b.box(W + 0.3, G, ZC - ZB + 0.3, P.terrazzo, { at: [xc, 0, (ZC + ZB) / 2] });
    b.box(W - 0.3, 2 * ST - 0.3, ZR - ZB - 0.2, brick, { at: [xc, G, (ZR + ZB) / 2] });
    const lines = spread(11, X0 + 1, X1 - 1);
    for (const k of [1, 2]) {
      b.box(W + (k === 2 ? 1.2 : 0), 0.3, ZC - ZB + (k === 2 ? 1.4 : 0.1), slab, { at: [xc, G + k * ST - 0.3, (ZC + ZB) / 2 + (k === 2 ? 0.1 : 0)] });
      b.box(W + 0.06, 0.4, 0.3, rcc, { at: [xc, G + k * ST - 0.62, ZB + 0.12] });
    }
    for (const x of lines) {
      b.box(0.3, 2 * ST - 0.3, 0.36, rcc, { at: [x, G, ZB + 0.1] });
      b.box(0.28, 2 * ST - 0.3, 0.34, rcc, { at: [x, G, ZC - 0.2] });
    }
    // doors and windows on the corridor and at the back
    const mids = spread(10, X0 + 1 + BAY / 2, X1 - 1 - BAY / 2);
    for (const k of [0, 1]) {
      const y = G + k * ST;
      voids(b, P.doorBlue, mids.filter((_, i) => i !== 3).map((x) => [x - 0.7, y, 0.9, 2.05]), { at: [0, 0, ZR - 0.1], square: true });
      voids(b, P.windowDark, mids.filter((_, i) => i !== 3).map((x) => [x + 0.6, y + 0.95, 1.1, 1.1]), { at: [0, 0, ZR - 0.1], square: true });
      voids(b, P.windowDark, mids.map((x) => [-x, y + 0.95, 1.5, 1.25]), { at: [0, 0, ZB + 0.09], rotY: Math.PI, square: true });
      b.box(W - 2, 0.09, 0.75, slab, { at: [xc, y + 2.3, ZB - 0.3] }); // sunshade
      if (k) {
        b.box(W - 0.6, 0.55, 0.12, brick, { at: [xc, y, ZC - 0.1] });
        b.box(W - 0.6, 0.1, 0.18, slab, { at: [xc, y + 0.95, ZC - 0.1] });
        for (const x of spread(21, X0 + 0.6, X1 - 0.6)) b.box(0.1, 0.42, 0.1, slab, { at: [x, y + 0.55, ZC - 0.1] });
      }
    }
    b.sym((s) => voids(b, P.windowDark, [[s * 1, G + 1, 0.8, 1.2], [s * 1, G + ST + 1, 0.8, 1.2]], { at: [s > 0 ? X1 - 0.15 : X0 + 0.15, 0, (ZB + ZR) / 2], rotY: (s * Math.PI) / 2, square: true }));
    // the roof: a low parapet, a concrete water tank on legs, the stair head
    b.box(W + 0.2, 0.5, 0.15, brick, { at: [xc, TOP, ZC + 0.3] });
    b.box(W + 0.2, 0.5, 0.15, brick, { at: [xc, TOP, ZB - 0.2] });
    b.sym((s) => b.box(0.15, 0.5, ZC - ZB + 0.6, brick, { at: [xc + s * (W / 2 + 0.1), TOP, (ZC + ZB) / 2 + 0.05] }));
    b.box(3.4, 2.4, 3.6, brick, { at: [-8.4, TOP, ZR - 1.2] });
    b.box(4, 0.2, 4.2, slab, { at: [-8.4, TOP + 2.4, ZR - 1.2] });
    for (const x of [6.7, 9.3]) for (const z of [-12.4, -10.2]) b.box(0.25, 1.4, 0.25, rcc, { at: [x, TOP, z] });
    b.box(3.2, 1.5, 2.8, slab, { at: [8, TOP + 1.4, -11.3] });

    // ---- the stair bay: a tower of brick screen in front of the corridor
    b.sym((s) => b.box(0.3, 2 * ST + 0.9, 1.5, brick, { at: [-8.4 + s * 2.1, G, ZC + 0.35] }));
    b.box(4.5, 0.25, 1.7, slab, { at: [-8.4, G + 2 * ST + 0.9, ZC + 0.35] });
    b.box(4.0, 0.3, 0.3, slab, { at: [-8.4, G + 2.85, ZC + 0.9] });
    b.jali(3.9, 2 * ST - 2.3, brick, { at: [-8.4, G + 3.15, ZC + 0.8], facing: '+z', pattern: 'brick', backing: tint(brick, -0.22), border: 0 });
    b.panel(2.4, 2.4, P.windowDark, { at: [-8.4, G, ZR], facing: '+z' });

    // ---- the porch
    b.box(6.2, 0.26, 5.6, slab, { at: [-8.4, 3.3, -1.0] });
    b.sym((s) => { for (const z of [-3.2, 1.3]) b.cyl(0.13, 3.3, rcc, { at: [-8.4 + s * 2.6, 0, z], segs: 8 }); });
    b.box(4.2, 0.6, 0.12, P.hoardingRed, { at: [-8.4, 3.56, 1.6], jitter: false });
    b.box(3.4, 0.16, 0.04, P.white, { at: [-8.4, 3.78, 1.68], jitter: false });

    // ---- the restaurant
    b.group({ at: [15.4, 0, -1.4] }, () => {
      b.box(11, G, 11, P.terrazzo, {});
      b.box(10.4, 3.4, 10.4, brick, { at: [0, G, 0] });
      b.box(11.6, 0.3, 11.8, slab, { at: [0, G + 3.4, 0] });
      b.box(10.4, 0.9, 0.16, P.cream, { at: [0, G + 2.45, 5.24], jitter: false });
      const col = [P.saffron, P.glazeBlue, P.islamicGreen, P.sindoor, P.marigold];
      for (const [i, x] of spread(13, -4.8, 4.8).entries()) {
        if (i % 3 === 0) b.cone(0.3, 0.62, col[i % 5]!, { at: [x, G + 2.58, 5.3], segs: 4, jitter: false });
        else b.panel(i % 3 === 1 ? 0.55 : 0.36, i % 3 === 1 ? 0.4 : 0.6, col[i % 5]!, { at: [x, G + 2.6, 5.32], facing: '+z', shape: i % 3 === 1 ? 'round' : 'pointed' });
      }
      for (const x of [-3.6, -1.2, 1.2, 3.6]) b.window(2.0, 2.0, { at: [x, G + 0.25, 5.2], facing: '+z', frame: P.white, bars: [2, 1] });
      for (const z of [-3, 0, 3]) b.window(1.8, 1.3, { at: [5.2, G + 1.0, z], facing: '+x', frame: P.white, bars: [2, 1] });
      b.box(1, 1.4, 1, brick, { at: [3.4, G + 3.7, -3.6] });
    });

    // ---- who is here
    coach(b, [5, 0, 12], Math.PI / 2, P.cream, P.cladBlue, { old: true, len: 9.4 });
    car(b, 'sixties', P.cream, [-14.5, 0, 12.4], Math.PI / 2);
    if (!y1992) neem(b, 7.5, [-19, 0, 4], { detail: 0, seed: 3 });
    neem(b, 7, [6.2, 0, 4.5], { detail: 0, seed: 8 });
    for (const x of [-3.6, -0.6, 2.4]) {
      b.cyl(0.4, 0.4, brick, { at: [x, 0, 8.2], segs: 7 });
      b.blob(0.42, [P.sindoor, P.marigold, P.distemperPink][Math.round((x + 3.6) / 3)]!, { at: [x, 0.6, 8.2], detail: 0 });
    }

    // tube lights along the corridors and in the porch
    for (const k of [0, 1]) for (const x of [-17, -2.6, 3.4, 9.4]) b.box(1.1, 0.07, 0.07, P.windowLit, { at: [x, G + k * ST + 2.72, ZR + 0.12] });
    b.box(1.1, 0.07, 0.07, P.windowLit, { at: [-8.4, 3.2, -0.6] });
    b.light([-8.4, 0, 0], 6, 0xe4f0ff);
    b.light([3, G, ZC], 6, 0xe4f0ff);

    // ---- 1992: the banquet hall on the lawn
    if (y1992) {
      const pink = P.distemperPink;
      b.group({ at: [-16.2, 0, 4.0] }, () => {
        b.box(9.6, 4.2, 9.6, pink, { jitter: false });
        b.box(10.2, 0.25, 10.2, P.white, { at: [0, 4.2, 0], jitter: false });
        b.box(9.8, 0.7, 0.2, pink, { at: [0, 4.45, 4.8], jitter: false });
        b.sym((s) => b.cyl(0.24, 3.4, P.white, { at: [s * 1.7, 0, 5.9], segs: 8, jitter: false }));
        b.box(4.6, 0.35, 1.9, P.white, { at: [0, 3.4, 5.6], jitter: false });
        b.gable(4.8, 1.9, 1.0, pink, { at: [0, 3.75, 5.6], ridge: 'z', overhang: 0.1, jitter: false });
        b.panel(2.2, 2.6, P.windowDark, { at: [0, 0, 4.8], facing: '+z' });
        for (const s of [-1, 1]) for (const z of [-2.8, 0, 2.8]) b.panel(1.2, 1.6, P.windowDark, { at: [s * 4.8, 1.2, z], facing: s > 0 ? '+x' : '-x', shape: 'round' });
        const lamps = [P.neonRed, P.windowLit, P.neonBlue, P.windowLit];
        // strings of small lights down the front
        for (let i = 0; i < 9; i++) {
          const x = -4.5 + (9 * i) / 8;
          if (Math.abs(x) > 2.3) for (let j = 0; j < 5; j++) b.box(0.08, 0.08, 0.05, lamps[(i + j) % 4]!, { at: [x, 0.7 + j * 0.75, 4.86], jitter: false });
        }
        for (const x of spread(12, -4.7, 4.7)) b.box(0.1, 0.1, 0.06, lamps[Math.abs(Math.round(x * 3)) % 4]!, { at: [x, 5.0, 4.94], jitter: false });
        b.light([0, 0, 7], 7, 0xffc0d0);
        b.collider(9.6, 9.6, { at: [-16.2, 0, 4.0] });
      });
    }

    b.collider(W, ZR - ZB, { at: [xc, 0, (ZR + ZB) / 2] });
    b.collider(10.4, 10.4, { at: [15.4, 0, -1.4] });
    b.collider(9.4, 2.5, { at: [5, 0, 12] });
  },
};
