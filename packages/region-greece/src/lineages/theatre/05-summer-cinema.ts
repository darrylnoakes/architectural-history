import { P, car, kafeneioSet, tint, type BuildingDef } from '@ah/kit';
import { Q, bx, flat, solid } from './shared';

/*
 * The garden is 22 x 32 m, x -8 to 14 and z -16 to 16, with the gate on the street (+Z). The strip at
 * x -14 to -8 is the side of a neighbour's house, whose balconies look into the garden.
 */
const X0 = -8, X1 = 14, ZB = -16, ZF = 16, XM = 3;

export const summerCinema: BuildingDef = {
  id: 'summer-cinema',
  name: 'The summer cinema',
  style: 'Open-air cinema of a Greek town',
  date: '1936',
  summary:
    'A walled garden with a white wall to throw the picture on. It has no roof, because from May to September it hardly rains, and indoor halls were too hot. The film starts when it is dark. People sit on light chairs on gravel, among jasmine, with a drink or a paper of sunflower seeds. ' +
    'Films were shown in the cafés of Athens in the first years of the century. The new town of Corinth, rebuilt after the earthquake of 1928, is given one here as most towns had, though none of this date is confirmed there. Their best years were the 1950s and 1960s.',
  materials: ['rendered brick', 'whitewash', 'reinforced concrete', 'gravel', 'canvas and timber chairs'],
  modelledOn: 'Generic, after summer cinemas of the 1930s to the 1960s in Greek towns. The nearest named one of its age is the Thission at Athens, open since 1935.',
  influences: ['karagiozis'],
  revisions: [
    { year: 1950, note: 'On some nights a player of shadow theatre sets up his lit cloth on a stand. His hero is Karagiozis, a hungry and quick-witted poor man. The art came from the Ottoman Karagöz in the nineteenth century and was given its Greek form largely at Patras in the 1890s.' },
    { year: 1985, note: 'Television and home video have taken the audience. The chairs are gone, the screen is stained, and the gravel is let as a car park. The date and the new use are assumed.' },
  ],
  lookFor: [
    { label: 'Screen wall', note: 'A tall rendered wall, whitewashed, with a black edge to sharpen the picture.', at: [3, 6.9, -14.8] },
    { label: 'Projection box', note: 'A small fireproof room over the gate. Early film burnt easily, so the machine was kept away from the public.', at: [3, 5.6, 13] },
    { label: 'Jasmine', note: 'Climbers cover the side walls. Their scent opens in the evening, with the show.', at: [13.3, 2.8, -4] },
    { label: 'Neighbours’ balconies', note: 'From the houses next door the film could be watched for nothing.', at: [-7.2, 5.2, -3] },
    { label: 'Bar', note: 'A counter with lemonade, beer and seeds, open before the film and in the break.', at: [11.8, 2.4, 9.4] },
  ],
  build(b) {
    const y50 = b.since(1950), shut = b.since(1985), cut = b.cutaway;
    const wall = shut ? tint(P.whiteRender, -0.14) : P.whiteRender, base = tint(P.intonacoOchre, shut ? -0.08 : 0), red = 0x9c4b3c;
    bx(b, X0, X1, 0, 0.05, ZB, ZF, shut ? tint(P.gravel, -0.08) : P.gravel);
    // ---- the garden wall
    const side = (x0: number, x1: number, z0: number, z1: number) => { bx(b, x0, x1, 0, 3, z0, z1, wall); bx(b, x0 - 0.05, x1 + 0.05, 3, 3.12, z0 - 0.05, z1 + 0.05, tint(wall, -0.06)); solid(b, x0, x1, z0, z1); };
    side(X1 - 0.25, X1, ZB, ZF - 0.3);
    side(X0, X1 - 0.3, ZB, ZB + 0.25);
    side(X0 + 0.1, X0 + 0.35, ZB + 0.3, ZF - 0.3);
    // ---- the screen
    const sw = 11, sy = 1.7, sh = 6.2, zs = ZB + 0.3;
    bx(b, XM - sw / 2 - 0.4, XM + sw / 2 + 0.4, 0, sy + sh + 0.4, zs, zs + 0.5, wall);
    b.sym((k) => b.shed(0.5, 1.6, 5, wall, { at: [XM + k * (sw / 2), 0, zs + 1.25], ...Q }));
    flat(b, XM, sy - 0.25, zs + 0.5, sw + 0.5, sh + 0.5, '+z', P.black, 0.03);
    flat(b, XM, sy, zs + 0.5, sw, sh, '+z', shut ? tint(P.whiteRender, -0.1) : P.white, 0.06);
    if (shut) for (const [x, y, w, h] of [[-0.6, 4, 0.9, 3.9], [5.4, 5.4, 0.6, 2.5], [6.8, 1.7, 1.6, 1.3]]) flat(b, XM + x - 2, y, zs + 0.5, w, h, '+z', tint(P.concrete, 0.02), 0.075);
    bx(b, XM - 4.6, XM + 4.6, 0.05, 0.7, zs + 1.6, zs + 3, shut ? tint(P.concrete, -0.05) : P.concrete);
    solid(b, XM - 6, XM + 6, zs, zs + 3);

    // ---- the front: a wall to the street, the gate, the box above it
    const zg = ZF - 0.3, gw = 2.1, GH = 4.3;
    for (const [x0, x1] of [[X0, XM - gw], [XM + gw, X1]]) { bx(b, x0, x1, 0, GH, zg, ZF, wall); bx(b, x0, x1, 0, 1, ZF, ZF + 0.05, base); bx(b, x0, x1, GH, GH + 0.16, zg - 0.08, ZF + 0.1, base); solid(b, x0, x1, zg, ZF); }
    bx(b, XM - gw, XM + gw, 2.9, GH, zg, ZF, wall);
    const bz = 12.6, by = 3.3, bh = 2.9, bw = 2.7;
    for (const x of [-bw + 0.15, bw - 0.15]) for (const z of [bz + 0.2]) bx(b, XM + x - 0.15, XM + x + 0.15, 0.05, by, z - 0.15, z + 0.15, P.concrete);
    bx(b, XM - bw, XM + bw, by - 0.2, by, bz, ZF + 0.5, P.concrete);
    bx(b, XM - bw, XM + bw, by, by + bh, bz, bz + 0.2, wall);
    bx(b, XM - bw, XM + bw, by, by + bh, ZF + 0.3, ZF + 0.5, wall);
    bx(b, XM - bw, XM - bw + 0.2, by, by + bh, bz + 0.2, ZF + 0.3, wall);
    bx(b, XM + bw - 0.2, XM + bw, by, cut ? by + 0.5 : by + bh, bz + 0.2, ZF + 0.3, wall);
    if (!cut) bx(b, XM - bw - 0.3, XM + bw + 0.3, by + bh, by + bh + 0.2, bz - 0.3, ZF + 0.8, tint(P.concrete, 0.05));
    // ports for the beam and for the operator, and an iron stair
    for (const x of [-0.8, 0.3, 1.2]) flat(b, XM + x, by + 1.2, bz, x === 0.3 ? 0.5 : 0.35, 0.35, '-z', shut ? tint(P.concrete, -0.1) : x === 0.3 ? P.windowLit : P.windowDark, 0.04);
    b.beam([XM - bw - 0.6, 0.05, 8.6], [XM - bw - 0.6, by, bz + 0.6], 0.8, 0.12, P.iron, Q);
    bx(b, XM - bw - 1, XM - bw, by - 0.1, by, bz + 0.5, bz + 1.6, P.iron);
    flat(b, XM - bw, by, bz + 1.1, 0.8, 2, '-x', P.shutterGreen, 0.05);
    if (cut && !shut) {
      for (const x of [-0.4, 0.8]) { b.cyl(0.28, 1.1, P.iron, { at: [XM + x, by, bz + 1.3], segs: 8, ...Q }); bx(b, XM + x - 0.25, XM + x + 0.25, by + 1.1, by + 1.65, bz + 0.7, bz + 1.8, P.black); for (const z of [0.9, 1.6]) b.log(0.28, 0.12, P.steel, { at: [XM + x, by + 1.6, bz + z], segs: 9, ...Q }); }
      b.loose(() => {
        bx(b, XM - 2.3, XM - 1.4, by, by + 0.9, ZF - 1, ZF + 0.1, P.oak);
      });
    }
    // gate leaves, ticket window, posters, a blank sign with bulbs
    if (!shut) {
      b.sym((k) => b.box(1.9, 2.5, 0.07, P.shutterGreen, { at: [XM + k * gw, 0.05, zg - 0.9], rotY: Math.PI / 2, ...Q }));
      flat(b, XM + 3.6, 1.1, ZF, 1, 1.1, '+z', P.windowLit, 0.05);
      flat(b, XM + 3.6, 1, ZF, 1.3, 0.1, '+z', P.marble, 0.3);
      b.loose(() => { [[-6, 0xb8653f], [-3.9, 0x5f8a80], [-1.8, 0xd2b25e]].forEach(([x, k]) => { flat(b, x, 1.15, ZF, 1.5, 2.2, '+z', P.iron, 0.07); flat(b, x, 1.25, ZF, 1.3, 2, '+z', k, 0.09); flat(b, x + 0.1, 1.5, ZF, 0.7, 0.8, '+z', tint(k, -0.15), 0.1); }); });
    } else {
      flat(b, XM + 3.6, 1.1, ZF, 1, 1.1, '+z', P.oakSilver, 0.05);
      flat(b, -4, 1.6, ZF, 3, 1.4, '+z', P.awningCanvas, 0.06);
      b.beam([XM - 1.9, 0.9, ZF + 0.4], [XM + 1.9, 1, ZF + 0.4], 0.1, 0.1, P.whiteRender, Q);
      b.box(0.25, 1, 0.25, P.concrete, { at: [XM - 1.9, 0, ZF + 0.4], ...Q });
    }
    flat(b, XM, by + 1, ZF + 0.5, 4.4, 1.1, '+z', shut ? tint(red, 0.1) : red, 0.12);
    if (!shut) { for (let i = 0; i < 9; i++) for (const y of [0.9, 2.2]) b.box(0.13, 0.13, 0.1, P.windowLit, { at: [XM - 2.2 + i * 0.55, by + y, ZF + 0.62], ...Q }); b.light([XM, 0.05, ZF + 1.6], 5); }

    // ---- the seats, or the cars that took their place
    if (!shut) {
      b.loose(() => {
        const T = (x: number, z: number, k: number) => { b.box(0.44, 0.07, 0.42, k, { at: [x, 0.47, z], ...Q }); b.box(0.44, 0.42, 0.05, k, { at: [x, 0.6, z + 0.24], ...Q }); b.box(0.36, 0.42, 0.04, P.oak, { at: [x, 0.05, z], ...Q }); };
        for (let r = 0; r < 8; r++) for (let i = 0; i < 10; i++) T(XM - 4.9 + i * 0.85 + (i > 4 ? 1.9 : 0), -8 + r * 1.7, r % 2 ? P.shutterGreen : P.awningCanvas);
        for (const [x, z, s] of [[10.6, 1.6, 1], [11.2, -2.4, 2], [10.6, 5.2, 3], [-6, 9.6, 4]]) kafeneioSet(b, [x, 0.05, z], s, { chairs: 3, seed: s });
      });
      // the bar
      bx(b, 10.4, 13.6, 0.05, 1.1, 9, 9.6, P.shutterGreen);
      bx(b, 10.3, 13.7, 1.1, 1.18, 8.9, 9.7, P.marble);
      bx(b, 10.4, 13.6, 0.05, 2.3, 11.2, 11.4, wall);
      b.loose(() => {
        for (const [i, k] of [P.awningCanvas, P.shutterGreen, P.frescoRed, P.white].entries()) bx(b, 10.8 + i * 0.65, 11.2 + i * 0.65, 1.3, 1.65, 11, 11.2, k);
        b.awning(3.4, 2.6, P.awningCanvas, { at: [12, 2.9, 11.4], facing: '-z', stripe: P.white });
      });
      for (const z of [-9, 0, 9]) for (const x of [X0 + 0.4, X1 - 0.3]) { b.sphere(0.14, P.windowLit, { at: [x, 2.7, z], segs: 6, ...Q }); b.light([x + (x < 0 ? 0.6 : -0.6), 0.06, z], 2.6); }
    } else {
      car(b, 'sixties', 0x8a9a86, [0, 0.05, -8.4], 0.05);
      car(b, 'modern', 0xb9b3a6, [5.4, 0.05, -8.2], Math.PI);
      car(b, 'modern', 0x8c4038, [8.4, 0.05, -8.5], 0.03);
      car(b, 'sixties', 0xd6cfb8, [10.6, 0.05, 2.4], Math.PI / 2);
      car(b, 'modern', 0x55687a, [-4.4, 0.05, 3], Math.PI);
      b.lasting(() => { for (const [x, z] of [[-6.6, -9], [13, -12], [12.8, 7], [-6.8, 9]]) b.blob(0.5, P.summerGrass, { at: [x, 0.2, z], stretch: [1.4, 0.6, 1.2], ...Q }); });
    }
    // jasmine on the walls, an oil drum of basil by the bar
    b.lasting(() => {
      for (const [z, y, r] of [[-11, 1.7, 1.1], [-8.6, 2.4, 1], [-4, 1.9, 1.2], [-1.7, 2.6, 0.9], [6.4, 2, 1.1]]) {
        b.beam([X1 - 0.35, 0, z + 0.3], [X1 - 0.35, y, z], 0.1, 0.12, P.oakDark, Q);
        b.blob(r, shut ? tint(P.leafDark, -0.06) : P.leafDark, { at: [X1 - 0.6, y, z], stretch: [0.3, 1, 1.5], detail: 1, ...Q });
        if (!shut) for (let i = 0; i < 4; i++) b.box(0.13, 0.13, 0.13, P.white, { at: [X1 - 0.6 - r * 0.27, y - 0.45 + (i % 2) * 0.7, z - 1 + i * 0.6], ...Q });
      }
    });

    // ---- shadow theatre, about 1950: a lit cloth on a stand before the screen
    if (y50 && !shut) {
      const z = zs + 2.4, w = 4.6;
      b.loose(() => {
        bx(b, XM - w / 2 - 0.3, XM + w / 2 + 0.3, 0.7, 1.7, z, z + 0.08, red);
        b.sym((k) => bx(b, XM + k * (w / 2), XM + k * (w / 2 + 0.3), 0.7, 3.7, z - 0.05, z + 0.12, P.oak));
        bx(b, XM - w / 2 - 0.4, XM + w / 2 + 0.4, 3.4, 3.9, z - 0.05, z + 0.12, red);
        bx(b, XM - w / 2, XM + w / 2, 1.7, 3.4, z, z + 0.05, P.windowLit);
        // the hut on one side of the cloth and the palace on the other
        flat(b, XM - 1.8, 1.7, z + 0.05, 0.8, 0.7, '+z', P.oakDark, 0.03, { glow: false });
        flat(b, XM + 1.7, 1.7, z + 0.05, 1, 1.2, '+z', red, 0.03);
      });
      b.light([XM, 0.7, z + 1], 3.4);
    }

    // ---- the neighbour's house, a plain rendered block with balconies on this side
    const nx = X0 - 0.05, nw = P.intonacoCream;
    bx(b, -14, nx, 0, 10.2, -9, 5, nw);
    bx(b, -14.1, nx + 0.05, 10.2, 10.9, -9.1, 5.1, tint(nw, -0.05));
    for (const y of [3.7, 7]) for (const z of [-6.4, -2]) {
      flat(b, nx, y, z, 1.7, 2.3, '+x', P.shutterGreen, 0.05);
      flat(b, nx, y, z, 0.9, 2.2, '+x', P.windowDark, 0.08);
      bx(b, nx, nx + 1, y - 0.16, y, z - 1.4, z + 1.4, P.concreteWhite);
      bx(b, nx + 0.94, nx + 1, y + 0.9, y + 0.96, z - 1.4, z + 1.4, P.iron);
      for (let i = 0; i < 9; i++) bx(b, nx + 0.95, nx + 0.99, y, y + 0.9, z - 1.38 + i * 0.342, z - 1.34 + i * 0.342, P.iron);
      b.loose(() => {
        if ((y + z) % 2 > 0.5) b.box(0.4, 0.8, 0.4, P.oak, { at: [nx + 0.5, y, z + 0.8], ...Q });
      });
    }
    for (const y of [3.9, 7.2]) { flat(b, nx, y, 3, 0.9, 1.4, '+x', P.windowDark, 0.05); for (const x of [-12.4, -9.8]) { flat(b, x, y, 5, 1.5, 1.6, '+z', P.shutterGreen, 0.05); flat(b, x, y, 5, 0.8, 1.5, '+z', P.windowDark, 0.08); flat(b, x, y, -9, 0.9, 1.4, '-z', P.windowDark, 0.05); } for (const z of [-6, -1.6, 2.6]) flat(b, -14, y, z, 0.9, 1.4, '-x', P.windowDark, 0.05); }
    flat(b, -11, 0, 5, 1.2, 2.4, '+z', P.oak, 0.06);
    solid(b, -14, nx, -9, 5);
  },
};
