import { P, roofTank, satelliteDish, tint, type BuildingDef } from '@ah/kit';
import { STILL, arched, flat, rect, slab, star, strokes, type Pt } from './shared';

/*
 * A prayer room on the ground floor of a block of flats, on a plot 12 x 16 m: the street along +Z, a
 * lane along +X, blank party wall at -X. Six storeys, the top one waiting for another.
 */

const X = 5.6, Z0 = -7.6, Z1 = 6.6; // the block
const G = 3.7, S = 2.95, N = 5; // ground floor, storey, storeys over it
const R = G + S * N; // roof
const MX = X - 0.75, MZ = Z1 - 0.75;

export const cornerMosque: BuildingDef = {
  id: 'corner-mosque',
  name: 'Mosque under the flats',
  style: 'Concrete frame with applied tiles',
  date: 'c. 1995',
  summary:
    'An ordinary concrete house of six storeys, built with money saved from wages, whose ground floor and basement have been given over to prayer. The people of the street call such a room a zawiya. ' +
    'Nothing in the frame says mosque: that is done by green and white tiles, pointed window heads, a thin concrete minaret on the corner of the roof with a green tube light, and loudspeakers. ' +
    'Since the 1970s private givers have opened many thousands of these rooms all over Egypt, far faster than the ministry that oversees mosques could staff them.',
  materials: ['reinforced concrete frame', 'red brick infill, rendered on the front', 'glazed ceramic tiles', 'aluminium windows', 'green neon'],
  modelledOn: 'No single building. It is often said that a house with a prayer room in it was let off some of the tax on buildings; places of worship are exempt, but how far that covered the flats above is not established here.',
  influences: ['gulf-money'],
  lookFor: [
    { label: 'Thin minaret', note: 'A concrete tube fixed to the corner of the roof. Nobody climbs it: it holds up loudspeakers and a crescent.', at: [MX, R + 5.4, MZ + 0.5] },
    { label: 'Loudspeakers', note: 'The call to prayer is given from a microphone downstairs and heard from the roof, several mosques at once.', at: [MX - 0.5, R + 7.5, MZ + 0.4] },
    { label: 'Tiled front', note: 'Bathroom tiles in green and white mark the prayer floor and are easy to wash. The floors above are plain render.', at: [-2.4, 2.9, Z1 + 0.15] },
    { label: 'Wash place and shoe rack', note: 'Taps with a seat before each for washing before prayer, and shelves for shoes beside the door.', at: [-4.2, 1.3, Z1 + 1.0] },
    { label: 'Bars left standing', note: 'The steel of the columns sticks out of the roof, ready for one more floor when there is money for it.', at: [-X + 0.6, R + 1.7, Z0 + 0.6] },
  ],
  build(b) {
    const brick = P.redBrickInfill, conc = P.concreteRaw, green = P.islamicGreen, tile = P.white, alu = P.stainless;
    const render = b.pick([P.stuccoIvory, tint(P.khedivalOchre, 0.1), tint(P.distemperGreen, 0.12)]), D = Z1 - Z0, CZ = (Z0 + Z1) / 2;
    slab(b, -5.9, 5.9, -7.9, 7.9, 0, 0.12, P.cementPatch);
    // ---- the block, floors jutting a little over the prayer room
    slab(b, -X, X, Z0, Z1, 0.12, G, brick, { solid: true });
    slab(b, -X, X, Z0, Z1 + 0.35, G, R, brick);
    b.box(2 * X, R - G, 0.06, render, { at: [0, G, Z1 + 0.36] });
    // frame: slabs and columns drawn on the brick
    const ys = Array.from({ length: N + 1 }, (_, i) => G + i * S - 0.28);
    const us = [-6.4, -1.8, 2.8, 6.4];
    for (const [facing, at] of [['+x', [X, 0, -0.35]], ['-x', [-X, 0, 0.35]]] as const) {
      flat(b, [...ys.map((y) => rect(0, y, D, 0.3)), ...us.map((u) => rect(facing === '+x' ? u : -u, 0.12, 0.42, R - 0.2))], conc, { at: [at[0], 0, CZ + 0.02], facing });
    }
    flat(b, [...ys.map((y) => rect(0, y, 2 * X, 0.3)), ...[-5.4, -1.8, 1.8, 5.4].map((u) => rect(u, 0.12, 0.4, R - 0.2))], conc, { at: [0, 0, Z0], facing: '-z' });
    // ---- windows of the flats: plain, shuttered on the front, small behind
    const lv = Array.from({ length: N }, (_, i) => G + i * S);
    flat(b, lv.flatMap((y) => [rect(3.7, y + 0.95, 1.2, 1.35), rect(-1.9, y + 0.1, 1.9, 2.15)]), P.windowDark, { at: [0, 0, Z1 + 0.39] });
    flat(b, lv.flatMap((y) => [rect(2.75, y + 0.9, 0.62, 1.45), rect(4.65, y + 0.9, 0.62, 1.45)]), P.shutterGreenNile, { at: [0, 0, Z1 + 0.39], z: 0.06 });
    flat(b, lv.flatMap((y) => [-4.4, -0.2, 4.4].map((u) => rect(u, y + 1.0, 1.05, 1.2))), P.windowDark, { at: [X, 0, CZ], facing: '+x' });
    flat(b, lv.flatMap((y) => [rect(-3.5, y + 1.0, 1.0, 1.2), rect(0, y + 1.5, 0.6, 0.6), rect(3.5, y + 1.0, 1.0, 1.2)]), P.windowDark, { at: [0, 0, Z0], facing: '-z' });
    lv.forEach((y, i) => {
      slab(b, -3.9, 0.3, Z1 + 0.35, Z1 + 1.3, y - 0.14, y, conc);
      slab(b, -3.9, 0.3, Z1 + 1.2, Z1 + 1.3, y, y + 0.9, i === 3 ? brick : render);
      b.sym((s) => slab(b, s > 0 ? 0.2 : -3.9, s > 0 ? 0.3 : -3.8, Z1 + 0.35, Z1 + 1.2, y, y + 0.9, i === 3 ? brick : render));
      if (i === 1 || i === 4) for (const [k, c] of [P.linenSail, P.hajjBlue, P.reliefRed].entries()) b.box(0.6, 0.8, 0.04, c, { at: [-3.2 + k * 0.9, y + 0.15, Z1 + 1.36] });
    });
    // ---- the prayer floor: bands of tile, pointed windows in aluminium, a green board with strokes
    const front = (len: number, at: [number, number, number], facing: '+z' | '+x', wins: number[]) => {
      flat(b, [rect(0, 0.12, len, G - 0.4)], tile, { at, facing, z: 0.05 });
      flat(b, [0.12, 0.98, 1.84].map((y) => rect(0, y, len, 0.43)), green, { at, facing, z: 0.065 });
      flat(b, wins.map((u) => arched(u, 0.95, 1.5, 2.2)), green, { at, facing, z: 0.08 });
      flat(b, wins.map((u) => arched(u, 1.05, 1.28, 1.98)), P.windowDark, { at, facing, z: 0.1 });
      flat(b, wins.flatMap((u) => [rect(u, 1.05, 0.07, 1.9), rect(u, 1.95, 1.28, 0.07)]), alu, { at, facing, z: 0.12 });
      // basement lights at the foot of the wall
      flat(b, wins.map((u) => rect(u, 0.2, 1.1, 0.4)), P.windowDark, { at, facing, z: 0.1 });
    };
    front(2 * X, [0, 0, Z1], '+z', [0.1]);
    front(D, [X, 0, CZ], '+x', [-4.6, -1.6, 1.4, 4.4]);
    // door
    flat(b, [arched(2.9, 0.12, 1.9, 3.0)], tile, { at: [0, 0, Z1], z: 0.09 });
    flat(b, [arched(2.9, 0.12, 1.55, 2.7)], tint(green, -0.05), { at: [0, 0, Z1], z: 0.11 });
    flat(b, [2.5, 3.3].flatMap((u) => [rect(u, 0.4, 0.5, 0.7), rect(u, 1.25, 0.5, 0.7)]), P.windowDark, { at: [0, 0, Z1], z: 0.13 });
    b.box(2.4, 0.16, 0.7, P.terrazzo, { at: [2.9, 0.12, Z1 + 0.4] });
    b.box(4.4, 0.75, 0.14, green, { at: [2.6, 3.72, Z1 + 0.48], ...STILL });
    flat(b, strokes(2.6, 3.76, 4.1, 0.66), P.white, { at: [0, 0, Z1 + 0.55] });
    flat(b, star(-4.6, 3.95, 0.24), green, { at: [0, 0, Z1 + 0.39], z: 0.04 });
    // ---- wash place under an awning, shoe rack by the door
    b.box(3.0, 0.12, 0.55, P.terrazzo, { at: [-3.95, 0.12, Z1 + 0.34] });
    b.beam([-5.4, 1.0, Z1 + 0.16], [-2.5, 1.0, Z1 + 0.16], 0.05, 0.05, P.steel);
    for (const u of [-5.0, -4.0, -3.0]) { b.box(0.06, 0.12, 0.16, alu, { at: [u, 0.88, Z1 + 0.24], ...STILL }); b.box(0.34, 0.36, 0.3, P.terrazzo, { at: [u, 0.12, Z1 + 0.95] }); }
    b.box(3.2, 0.05, 1.15, green, { at: [-3.95, 2.62, Z1 + 0.62], rot: [0.14, 0, 0] });
    b.loose(() => b.box(0.9, 1.3, 0.32, P.oak, { at: [4.95, 0.12, Z1 + 0.3] }));
    b.loose(() => flat(b, [0.2, 0.62, 1.04].map((y) => rect(4.95, y, 0.78, 0.28)), P.oakDark, { at: [0, 0, Z1 + 0.46] }));
    b.loose(() => flat(b, [0.2, 0.62, 1.04].flatMap((y, i) => [4.72, 5.08].map((u) => rect(u + i * 0.05, y, 0.24, 0.1))), P.black, { at: [0, 0, Z1 + 0.46], z: 0.05 }));
    // steps down to the basement on the lane, behind a rail: only the hood shows
    b.box(0.32, 1.0, 1.7, P.cementPatch, { at: [X + 0.16, 0.12, -6.4] });
    b.box(0.34, 0.08, 1.8, green, { at: [X + 0.17, 1.12, -6.4] });

    // ---- the roof: parapet, bars, stair head, tank, dishes, coops
    slab(b, -X, X, Z0, Z1 + 0.35, R, R + 0.12, conc);
    for (const [x0, x1, z0, z1] of [[-X, X, Z1 + 0.2, Z1 + 0.35], [-X, X, Z0, Z0 + 0.15], [-X, -X + 0.15, Z0, Z1 + 0.2], [X - 0.15, X, Z0, Z1 + 0.2]]) slab(b, x0, x1, z0, z1, R + 0.12, R + 0.9, brick);
    for (const x of [-X + 0.35, -1.8, 1.8, X - 0.35]) for (const z of [Z0 + 0.35, -0.5]) {
      b.box(0.36, 0.95, 0.36, conc, { at: [x, R + 0.1, z] });
      for (const d of [-0.11, 0.11]) b.box(0.03, 0.9, 0.03, P.rust, { at: [x + d, R + 1.05, z + d] });
    }
    slab(b, -4.6, -2.0, -5.4, -2.2, R + 0.12, R + 2.6, brick);
    slab(b, -4.8, -1.8, -5.6, -2.0, R + 2.6, R + 2.75, conc);
    flat(b, [rect(3.8, R + 0.15, 0.9, 1.95)], P.doorTurquoise, { at: [-2.0, 0, 0], facing: '+x' });
    roofTank(b, [-3.4, R + 2.75, -3.8], { r: 0.55, stand: 0.3 });
    satelliteDish(b, [1.2, R + 0.12, -5.2], 2.6, { r: 0.55 });
    satelliteDish(b, [3.0, R + 0.12, -4.4], 2.4, { r: 0.55 });
    satelliteDish(b, [-0.2, R + 0.12, -5.6], 2.7, { r: 0.45 });
    b.loose(() => b.box(1.8, 0.9, 1.1, P.palmLog, { at: [3.9, R + 0.12, -1.6] }));
    b.loose(() => b.box(2.0, 0.08, 1.3, P.reedMat, { at: [3.9, R + 1.02, -1.6] }));

    // ---- the minaret on its corner, tied to a column; green tubes, speakers
    b.minaret(0.5, 9.4, tile, { at: [MX, R + 0.12, MZ], form: 'modern', segs: 8, capColor: green, balconyColor: green, finialColor: alu, speakers: true });
    const tubes: Pt[] = [[-1, 1], [1, 1], [1, -1]];
    for (const [i, j] of tubes) b.box(0.08, 4.6, 0.08, green, { at: [MX + i * 0.4, R + 1.2, MZ + j * 0.4], glow: true, ...STILL });
    b.light([MX, 0.15, Z1 + 1.2], 5, 0x6fe0a0);
    // tube lights at the door and the taps
    for (const [u, w] of [[2.9, 1.2], [-3.95, 1.1]]) { b.box(w, 0.07, 0.07, P.windowLit, { at: [u, u > 0 ? 3.35 : 2.45, Z1 + 0.2], ...STILL }); b.light([u, 0.15, Z1 + 1], 3.6, 0xdfe8ff); }
  },
};
