import { P, donkey, goat, mix, orderSize, pitchRise, tint, type BuildingDef, type Builder } from '@ah/kit';
import { Q, SHADE, amphora, awning, basket, boxes, crowd, floors, goods, hangings, jarRow, pot, stones, type Box6 } from './shared';

const EARTH = mix(P.rendzinaSoil, P.terraRossa, 0.16);

/** A booth: four poles, a cloth, a trestle, and what is sold on it. Its open side looks along +Z, turned by rotY. */
function booth(b: Builder, x: number, z: number, rotY: number, w: number, cloth: number, fill: () => void, back?: number): void {
  b.loose(() => {
    b.group({ at: [x, 0.03, z], rotY }, () => {
      boxes(b, [-w / 2, w / 2].flatMap((p): Box6[] => [[p - 0.045, p + 0.045, 0, 2.5, -1.15, -1.06], [p - 0.045, p + 0.045, 0, 2.05, 1.06, 1.15]]), P.cedarBeam);
      boxes(b, [[-w / 2, w / 2, 2.44, 2.5, -1.14, -1.08], [-w / 2, w / 2, 1.99, 2.05, 1.08, 1.14]], P.cedarBeam);
      awning(b, -w / 2 - 0.12, w / 2 + 0.12, -1.25, 2.56, 1.3, 2.06, cloth, { sag: 0.16, valance: 0.14 });
      if (back !== undefined) boxes(b, [[-w / 2, w / 2, 0.5, 2.42, -1.12, -1.09]], back);
      fill();
    });
  });
}
/** A trestle table. */
const trestle = (b: Builder, w: number): void => boxes(b, [[-w / 2, w / 2, 0.68, 0.76, -0.1, 0.65], [-w / 2 + 0.15, -w / 2 + 0.24, 0, 0.68, 0, 0.55], [w / 2 - 0.24, w / 2 - 0.15, 0, 0.68, 0, 0.55]], P.pine);

export const stallsByTheSpring: BuildingDef = {
  id: 'stalls-by-the-spring',
  name: 'Market by the spring',
  style: 'Archaic',
  date: 'about 560 BC',
  summary:
    'The agora of an early Greek city is an open space before it is a building. Farmers and potters put up booths of poles and cloth on market days and take them down again. Stones mark where the public ground begins, and one small stone porch gives shade. ' +
    'Where Corinth held its market is not settled. Houses, shrines and a running track lay under the later Roman forum, and many scholars have looked for the agora elsewhere, in ground not yet dug, perhaps just to the north. In 2010 Jamieson Donati argued from public weights, measures and counting tables found there that it was under the forum after all. ' +
    'The booths, porch and boundary stones here are borrowed from what is known of Athens.',
  materials: ['poles, reed and cloth', 'poros limestone', 'mud brick', 'fired clay tiles'],
  lookFor: [
    { label: 'Booths', note: 'Poles, a cloth and a trestle. Nothing of such a booth survives but post holes, as in the agora of Athens; the goods on them are likely, not found.', at: [1.6, 2.6, 4.4] },
    { label: 'Boundary stone', note: 'A plain post at the corner of the public ground. Those found at Athens are cut with the words “I am the boundary of the Agora”.', at: [18.6, 1.3, 9.6] },
    { label: 'Small stone porch', note: 'Eight Doric columns before a wall of mud brick on a stone footing: the first form of the stoa, a roof with one open side.', at: [-9, 3.4, -4.2] },
    { label: 'Pale tiles', note: 'Corinth made flat pans with angled covers in a pale clay, and sold them abroad.', at: [-4, 5.0, -6.2] },
    { label: 'Spring', note: 'Water led by a clay pipe to a stone trough. Markets grew where people came to draw water.', at: [12.5, 1.5, -8.6] },
  ],
  modelledOn:
    'Generic. The setting is that of the Sacred Spring and the running tracks found under the Roman forum of Corinth by the American School of Classical Studies. No stoa of this date is known beside them.',
  revisions: [
    { year: -480, note: 'By about 480 BC the ground is also used for races. Corinth had a running track here with a curved starting line of stone, dated between 500 and 450 BC. Its full length is not known; David Romano worked it out at about 165 m. Only one end is shown.' },
  ],
  build(b) {
    const poros = P.porosStone, stucco = tint(P.stucco, -0.02);
    floors(b, [[-19.6, 19.6, -10.7, 10.7]], 0.02, EARTH);
    floors(b, [[-18, 14, 1.2, 6.6], [6, 15, -6.5, 1.2]], 0.03, tint(EARTH, 0.045));

    // ---- the porch, 16 x 6 m: two steps, a wall on three sides, eight columns
    b.group({ at: [-9.6, 0, -7.2] }, () => {
      const W = 16, H = 3.25, s = orderSize(H, { age: 'archaic' }), xs = Array.from({ length: 8 }, (_, i) => -7.35 + i * 2.1);
      b.box(W, 0.22, 6, tint(poros, -0.04), Q);
      b.box(W - 0.5, 0.2, 5.5, poros, { at: [0, 0.22, 0], ...Q });
      const top = 0.42;
      boxes(b, [[-7.75, 7.75, top, top + 0.75, -2.75, -2.3], [-7.75, -7.3, top, top + 0.75, -2.3, 1.7], [7.3, 7.75, top, top + 0.75, -2.3, 1.7]], poros);
      boxes(b, [[-7.72, 7.72, top + 0.75, top + H + 0.62, -2.72, -2.33], [-7.72, -7.33, top + 0.75, top + H + 0.62, -2.33, 1.68], [7.33, 7.72, top + 0.75, top + H + 0.62, -2.33, 1.68]], stucco);
      stones(b, -7.7, 7.7, top, top + 0.75, poros, [0, 0, -2.75], '-z', { rough: 0, stone: 1.1, seed: 4 });
      for (const x of xs) b.orderColumn(s.r * 0.86, H, poros, { at: [x, top, 2.25], age: 'archaic' });
      b.box(15.4, 0.62, 0.55, poros, { at: [0, top + H, 2.25], ...Q });
      b.box(15.44, 0.1, 0.6, P.frescoRed, { at: [0, top + H + 0.44, 2.25], ...Q });
      for (const x of [-7.52, 7.52]) boxes(b, [[x - 0.2, x + 0.2, top + H, top + H + 0.62, -2.7, 2.2]], poros);
      if (b.cutaway) {
        // the roof is off: its beams, the bench along the wall, and what is kept dry under it
        boxes(b, xs.map((x): Box6 => [x - 0.09, x + 0.09, top + H + 0.62, top + H + 0.8, -2.7, 2.5]), P.pine);
        boxes(b, [[-7.2, 7.2, top, top + 0.42, -2.3, -1.85]], tint(poros, 0.03));
        jarRow(b, 2.4, 6.4, 6, top, -1.45, 0.95, P.terracotta);
        for (const [i, x] of [-5.8, -5.1, -4.4].entries()) basket(b, [x, top, -1.2], 0.3, [P.wheatRipe, P.olive, 0x8a5a3c][i]);
      } else b.tileRoof(15.9, 5.7, pitchRise(5.7, 15), P.corinthTile, { at: [0, top + H + 0.62, 0], overhang: 0.35, wall: stucco, detail: 'normal', antefixes: ['+z'], antefix: P.terracotta });
      b.collider(15.5, 0.5, { at: [-9.6, 0, -9.7] });
    });
    crowd(b, [[-14.4, -4.3, P.linenSail, undefined, 0.03], [-5.4, -7.6, 0x9c5a3e, undefined, 0.42]]);

    // ---- the spring at the right: a low wall of squared stone, three spouts, a trough and a paved stand
    floors(b, [[8.6, 16.4, -9.4, -5.4]], 0.05, tint(poros, 0.03));
    b.box(7, 1.7, 0.7, poros, { at: [12.5, 0, -9.3], ...Q });
    stones(b, -3.45, 3.45, 0.02, 1.66, poros, [12.5, 0, -8.95], '+z', { rough: 0, stone: 1.2, course: 0.42, seed: 2, holes: [[-2, 0.95, 0.24, 0.24], [0, 0.95, 0.24, 0.24], [2, 0.95, 0.24, 0.24]] });
    b.box(7.4, 0.16, 0.95, tint(poros, 0.04), { at: [12.5, 1.7, -9.25], ...Q });
    for (const x of [10.5, 12.5, 14.5]) {
      b.log(0.1, 0.34, P.terracotta, { at: [x, 0.98, -8.8], axis: 'z', segs: 7, ...Q });
      b.beam([x, 1.04, -8.62], [x, 0.5, -8.42], 0.05, 0.05, P.water, Q);
    }
    boxes(b, [[9.2, 15.8, 0, 0.62, -7.95, -7.72], [9.2, 9.42, 0, 0.62, -8.95, -7.95], [15.58, 15.8, 0, 0.62, -8.95, -7.95]], tint(poros, 0.02));
    floors(b, [[9.42, 15.58, -8.95, -7.95]], 0.5, P.water);
    pot(b, [11.4, 0.06, -7.3], 0.25, P.terracotta);
    crowd(b, [[10.7, -7.0, 0x7e8f6a], [13.6, -6.9, P.linenSail]]);
    b.collider(7, 2, { at: [12.5, 0, -8.6] });

    // ---- the booths
    booth(b, -14.6, 3.6, 0.14, 3.2, P.linenSail, () => { // Corinthian pottery
      trestle(b, 2.8);
      [-1, -0.5, 0, 0.5, 1].forEach((x, i) => pot(b, [x, 0.76, 0.2 + (i % 2) * 0.18], 0.13 + (i % 3) * 0.03, i % 2 ? P.corinthTile : P.terracotta));
      for (const x of [-0.9, 0.1, 1.0]) pot(b, [x, 0, -0.6], 0.27, tint(P.corinthTile, -0.02));
    });
    booth(b, -9.2, 5.0, -0.1, 2.8, 0xb9793f, () => { trestle(b, 2.6); goods(b, 'bread', [0, 0, 0.3], '+z', 0.76); });
    booth(b, -3.9, 3.4, 0.08, 3.0, tint(P.linenSail, -0.08), () => { goods(b, 'fruit', [0, 0, 0.3], '+z', 0.2, 2); basket(b, [-1, 0, -0.5], 0.3, P.olive); basket(b, [0.9, 0, -0.5], 0.3, 0x8a5a3c); });
    booth(b, 1.6, 4.4, -0.06, 3.2, 0xa3533f, () => { // cloth
      trestle(b, 2.8);
      boxes(b, [[-1.2, -0.3, 0.76, 1.0, 0, 0.5]], 0x6d4a72); boxes(b, [[-0.1, 0.8, 0.76, 0.92, 0, 0.5]], P.linenSail);
      hangings(b, -1.45, 1.45, 2.35, -0.95, [P.linenSail, 0x7a3f4a, 0x4d6a86, P.reliefYellow], 1.3, null);
    });
    booth(b, 7.1, 3.0, 0.2, 2.8, P.reedMat, () => { // wine and oil
      jarRow(b, -1, 1, 5, 0, -0.5, 1.0, P.terracotta);
      jarRow(b, -0.7, 0.7, 3, 0, 0.2, 0.9, tint(P.corinthTile, -0.05));
    });
    booth(b, 12.4, 1.0, -0.75, 2.8, tint(P.linenSail, 0.02), () => { trestle(b, 2.4); boxes(b, [-0.9, -0.45, 0, 0.45, 0.9].map((x, i): Box6 => [x - 0.16, x + 0.16, 0.76, 0.82, 0.02 + (i % 2) * 0.1, 0.46 + (i % 2) * 0.1]), 0x8fa0a6); basket(b, [-0.8, 0, -0.5], 0.26, 0x8fa0a6); });
    booth(b, 3.4, -4.4, 0.35, 2.4, 0x7e8f6a, () => { trestle(b, 2.1); goods(b, 'jars', [0, 0, 0.3], '+z', 0.76); });
    crowd(b, [
      [-14.2, 2.7, 0x7a6a4c], [-15.2, 6.3, P.linenSail], [-9.0, 3.9, P.linenSail], [-10.1, 7.2, 0x6b7f8a], [-4.4, 5.9, 0x9c5a3e], [1.4, 3.3, 0x5e7382],
      [2.6, 6.8, P.linenSail], [6.6, 5.5, 0x7a3f4a], [11.6, 3.2, P.linenSail], [3.0, -5.3, P.linenSail], [4.6, -2.0, 0x7e8f6a],
    ]);
    donkey(b, [15.9, 0.03, 4.6], -2.2, { panniers: true });
    goat(b, [8.9, 0.03, 0.2], 0.6); goat(b, [9.8, 0.03, -0.9], 1.7);
    amphora(b, [14.6, 0.03, 5.9], 0.9, P.terracotta);

    // ---- boundary stones at the corners
    b.lasting(() => {
      for (const [x, z] of [[-18.9, 9.8], [18.6, 9.8], [18.8, -4.6], [0.2, 9.9]]) {
        b.box(0.34, 1.15, 0.24, P.marble, { at: [x, 0, z], ...Q });
        boxes(b, [0.94, 0.8, 0.66].map((y): Box6 => [x - 0.13, x + 0.13, y, y + 0.035, z + 0.12, z + 0.128]), SHADE);
      }
    });

    if (b.since(-480)) {
      // the curved starting line: slabs with two grooves for the toes, a post between the runners, the lanes beyond
      const mid = 10.2;
      floors(b, [[mid - 6.6, mid + 6.6, 9.0, 10.7]], 0.035, tint(EARTH, 0.08));
      for (let i = 0; i < 9; i++) {
        const u = (i - 4) * 1.45;
        b.group({ at: [mid + u, 0, 8.4 + (u * u) / 75], rotY: -(u * 2) / 75 }, () => {
          b.box(1.42, 0.1, 0.85, tint(poros, (i % 2) * 0.04 - 0.01), Q);
          floors(b, [[-0.64, 0.64, -0.2, -0.1], [-0.64, 0.64, 0.14, 0.24]], 0.105, SHADE);
          b.box(0.1, 1.1, 0.1, P.cedarBeam, { at: [0.71, 0.1, 0.05], ...Q });
        });
      }
      crowd(b, [[8.9, 8.1, 0x8d5b3d, undefined, 0.1], [11.7, 8.1, 0x8d5b3d, undefined, 0.1]]);
    }
  },
};
