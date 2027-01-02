import { P, mix, neem, tint, type BuildingDef, type Builder } from '@ah/kit';
import { Q, arches, bicycles, bx, crestRound, flats, floors, plainArcade, rosettes, sculptureBlock, solid, wall, type Rect } from './shared';

/*
 * The old museum at Mathura, from photographs of its front and of the court inside, and from Growse's
 * account. Stands alone on 32 x 28 m with the high road hard against the front (+Z).
 * The block is 17.4 m square, one storey, with the old open court in the middle raised and roofed.
 */
const X = 8.7;
const ZF = 7.6; // the face of the porch
const ZW = 4.2; // the wall behind it
const ZB = -9.8;
const PL = 0.36; // one carved step
const E = 5.1; // underside of the eave
const T = 6.55; // top of the parapet
const CZ = -2.7; // centre of the court
const C = 4.6; // half its width

export const museum: BuildingDef = {
  id: 'museum',
  name: 'Museum in carved stone',
  style: 'Raj, in the manner of the Mathura stone carvers',
  date: '1874',
  summary:
    'A small museum, and the most carefully made building of its day in the civil lines. The magistrate Mark Thornhill began it shortly before 1857, with money raised by subscription, as a rest house for Indian gentlemen visiting the courts. The rising stopped the work, the next collector ran the road close along its front, and it stood unfinished under the name of Thornhill’s Folly. ' +
    'In 1874 F. S. Growse began to turn it into a museum for the sculptures being dug out of the mounds round the town. He raised and vaulted the middle court; the porch, he says, was the design of the municipal architect, Yusuf. The museum was still unfinished when Growse was moved to another district in 1877, and its doors and windows were put in afterwards. ' +
    'It is a government building made by the bazaar’s own masons in their own manner, which Growse held up as a lesson to the public works department.',
  materials: ['carved buff sandstone', 'pierced stone screens', 'brick and lime behind the porch', 'stone vault'],
  modelledOn:
    'The old museum at Mathura, which still stands near the courts. The porch follows photographs; the raised court follows Growse’s “Mathura: A District Memoir”, a photograph taken inside, and the sides and back are filled in from the style.',
  influences: ['growse-craft', 'indo-saracenic'],
  lookFor: [
    { label: 'Cusped arches', note: 'Three arches with scalloped edges stand on swelling (baluster) columns in the middle of the porch. The form comes from the Mughal court of the 1600s and never left the local workshops.', at: [0, 4.35, 7.85] },
    { label: 'Pierced screen (jali)', note: 'A thin slab of stone cut right through in a pattern. It shades a room and lets the wind pass; the ends of the porch are closed with them.', at: [8.95, 3.2, 5.9] },
    { label: 'Parapet of flowers', note: 'A tall band of carved flowers hides the roof. Growse thought the porch a beautiful design, but too delicate for the side of a dusty road.', at: [-4.6, 6.0, 7.75] },
    { label: 'Raised court (clerestory)', note: 'The court in the middle was carried up with windows of stone tracery and covered with a stone vault, so that the sculptures inside could stand in the light and out of the rain.', at: [4.7, 7.9, -1.0] },
    { label: 'Sculptures in the yard', note: 'Pieces of red stone from the ruins of the Kushan city, shown here as plain blocks. Growse wrote that many were still lying about in the garden of his old bungalow.', at: [-11.6, 1.5, 4.6] },
  ],
  revisions: [
    { year: 1930, note: 'In 1930 the sculptures moved to a new and much larger museum in red sandstone in Dampier Park, built round a garden. The old rooms went to other uses, with electric light and a notice board; later they were used to store part of the collection.' },
  ],
  build(b) {
    const stone = mix(P.buffSandstone, P.sikriRed, b.range(0.13, 0.18));
    const light = tint(stone, 0.05), deep = tint(stone, -0.07), dark = tint(stone, -0.42);
    const plaster = P.ochreWash, red = P.mathuraSpotted;

    // ---- the ground: swept earth, a paved strip at the step
    floors(b, [[-16, 16, -14, 14]], 0.03, P.grassDry);
    floors(b, [[-11, 11, ZF, 13.4]], 0.05, P.gravel);
    b.box(X * 2 + 0.7, PL, ZF - ZB + 0.6, deep, { at: [0, 0, (ZF + ZB) / 2] });
    b.deck(X * 2 + 0.6, ZF - ZB + 0.6, PL, { at: [0, 0, (ZF + ZB) / 2] });
    b.box(9, 0.18, 0.9, stone, { at: [0, 0, ZF + 0.7] });
    rosettes(b, Array.from({ length: 22 }, (_, i): [number, number, number] => [-8.4 + i * 0.8, 0.19, 0.13]), light, [0, 0, ZF + 0.3], '+z', 0.01, 0.03);

    // ---- the rooms round the court: lime-washed brick, faced with stone at the front
    solid(b, -X + 0.15, X - 0.15, PL, E + 0.3, ZB + 0.15, ZW, tint(plaster, 0.06));
    bx(b, -X, X, PL, PL + 0.5, ZB, ZW, stone);
    porch(b, stone, light, deep);

    // ---- the wall at the back of the porch: a carved doorway and two windows, filled after 1877
    b.archway(2.6, 3.9, stone, { at: [0, PL, ZW + 0.12], t: 0.3, shape: 'cusped', open: 1.5, openH: 3.0, blind: P.oakDark, frame: light, cusps: 5 });
    for (const x of [-6, 6]) arches(b, [[0, PL + 0.02, 1.7, 3.2]], 'round', light, [x, 0, ZW], '+z', 0.03);
    for (const x of [-6, 6]) arches(b, [[0, PL + 0.1, 1.3, 2.9]], 'round', P.windowDark, [x, 0, ZW], '+z', 0.06);

    // ---- sides and back: arched windows with screens in stone frames
    b.sym((s) => {
      const f = s > 0 ? '+x' : '-x';
      for (const z of [1.8, -2.0, -5.8]) windowBay(b, [s * (X - 0.15), PL + 0.75, z], f, stone, light);
      // carved strips between them
      for (const z of [3.7, -0.1, -3.9, -7.9]) bx(b, s * (X - 0.02) - 0.12, s * (X - 0.02) + 0.12, PL, E, z - 0.3, z + 0.3, stone);
    });
    for (const x of [-6, 0, 6]) {
      if (x === 0) {
        b.archway(2.4, 3.6, stone, { at: [0, PL, ZB + 0.02], facing: '-z', t: 0.3, shape: 'cusped', open: 1.4, openH: 2.7, blind: P.oakDark, cusps: 5 });
        b.box(2.2, 0.2, 0.7, stone, { at: [0, 0, ZB - 0.6] });
      } else windowBay(b, [x, PL + 0.75, ZB + 0.15], '-z', stone, light);
    }
    for (const x of [-8.45, -3.1, 3.1, 8.45]) bx(b, x - 0.27, x + 0.27, PL, E, ZB - 0.03, ZB + 0.2, stone);

    // ---- the eave all round, on close brackets, and the parapet above it
    const zc = (ZF + ZB) / 2, dd = ZF - ZB;
    b.box(X * 2 + 0.1, 0.4, dd + 0.1, stone, { at: [0, E, zc] });
    b.chhajja(X * 2 + 0.1, 0.95, light, { at: [0, E + 0.32, zc], d: dd + 0.1, only: ['+z'], spacing: 0.72, bracketH: 0.42, drop: 0.24 });
    b.chhajja(X * 2 + 0.1, 0.95, light, { at: [0, E + 0.32, zc], d: dd + 0.1, only: ['+x', '-x', '-z'], spacing: 2.4, bracketH: 0.42, drop: 0.24 });
    const ph = T - E - 0.4;
    for (const [w, d, x, z] of [[X * 2, 0.35, 0, ZF - 0.17], [X * 2, 0.35, 0, ZB + 0.17], [0.35, dd - 0.7, X - 0.17, zc], [0.35, dd - 0.7, -X + 0.17, zc]] as const) b.box(w, ph, d, stone, { at: [x, E + 0.4, z] });
    for (const y of [E + 0.4, T - 0.1]) {
      bx(b, -X - 0.08, X + 0.08, y, y + 0.14, ZF - 0.36, ZF + 0.08, light);
      b.sym((s) => bx(b, s * X - 0.09, s * X + 0.09, y, y + 0.14, ZB, ZF - 0.36, light));
    }
    flats(b, [[0, E + 0.58, X * 2 - 0.4, 0.82]], deep, [0, 0, ZF], '+z', 0.008);
    b.sym((s) => flats(b, [[0, E + 0.58, dd - 0.6, 0.82]], deep, [s * X, 0, zc], s > 0 ? '+x' : '-x', 0.008));
    rosettes(b, Array.from({ length: 19 }, (_, i): [number, number, number] => [(i - 9) * 0.9, E + 0.98, 0.36]), light, [0, 0, ZF], '+z', 0.01, 0.07);
    b.sym((s) => rosettes(b, Array.from({ length: 9 }, (_, i): [number, number, number] => [(i - 4) * 1.8, E + 0.98, 0.36]), light, [s * X, 0, zc], s > 0 ? '+x' : '-x', 0.01, 0.07));
    floors(b, [[-X + 0.3, X - 0.3, ZB + 0.3, ZF - 0.3]], E + 0.5, P.limewashOld);

    clerestory(b, stone, light, dark);

    // ---- the compound: the road hard against the front, and on the right the high wall that a
    // collector ran up "at a most awkward angle"
    b.group({ at: [12.7, 0, -1.5], rotY: 0.13 }, () => {
      b.box(0.5, 3.1, 24, tint(P.limewashOld, -0.04), { at: [0, 0, 0] });
      b.box(0.7, 0.14, 24.1, P.limewashOld, { at: [0, 3.1, 0] });
    });
    b.collider(0.6, 24, { at: [12.7, 0, -1.5], rotY: 0.13 });
    wall(b, -15.6, -13.6, -15.6, 13.4, 1.1, 0.35, P.rajBrick, P.limewashOld);
    wall(b, -15.4, -13.6, 14, -13.6, 1.1, 0.35, P.rajBrick, P.limewashOld);
    b.sym((s) => {
      for (const x of [3.4, 7.2, 11]) b.box(0.45, 1.15, 0.45, stone, { at: [s * x, 0, 13.2] });
      b.beam([s * 3.4, 0.9, 13.2], [s * 11, 0.9, 13.2], 0.06, 0.08, P.castIron);
      b.beam([s * 3.4, 0.5, 13.2], [s * 11, 0.5, 13.2], 0.06, 0.08, P.castIron);
      b.collider(7.8, 0.3, { at: [s * 7.2, 0, 13.2] });
    });
    neem(b, 9, [-12.6, 0, -9.2], { seed: 4 });
    neem(b, 7.5, [-13, 0, 10.4], { seed: 9 });

    // ---- the collection, or what came after it
    if (!b.since(1930)) {
      [[-11.6, 5.2, 0], [-11.6, 3.7, 2], [-11.7, 2.2, 1], [-11.6, 0.6, 0], [-11.6, -1.0, 2], [-11.7, -2.6, 0]].forEach(([x, z, k], i) =>
        sculptureBlock(b, [x, 0.03, z], Math.PI / 2 + (i % 2 ? 0.1 : -0.06), k as 0 | 1 | 2, tint(red, (i % 3) * 0.02 - 0.02), i % 2 ? undefined : P.limewashOld));
      [[-7.2, 0], [-4.7, 1], [-2.4, 2], [2.4, 0], [4.7, 2], [7.2, 1]].forEach(([x, k]) => sculptureBlock(b, [x, PL, ZW + 0.55], 0, k as 0 | 1 | 2, red, P.limewashOld));
      b.sym((s) => {
        b.box(0.24, 0.34, 0.24, P.windowLit, { at: [s * 1.8, 3.4, ZF - 0.55], ...Q });
        b.beam([s * 1.8, 3.74, ZF - 0.55], [s * 1.8, E, ZF - 0.55], 0.03, 0.03, P.castIron);
        b.light([s * 1.8, PL, ZF - 0.4], 4, 0xffb868);
      });
    } else {
      // an office: a board, a desk and bench in the porch, bicycles, a bare bulb
      b.box(2.4, 1.0, 0.08, P.doorGreen, { at: [-9.6, 1.0, 9.4], rotY: 0.2, ...Q });
      b.sym((s) => b.box(0.1, 1.2, 0.1, P.bark, { at: [-9.6 + s * 1.0, 0, 9.4 - s * 0.2], ...Q }));
      flats(b, [[0, 1.65, 1.7, 0.09], [-0.2, 1.42, 1.3, 0.07], [0.1, 1.22, 1.8, 0.07]], P.white, [-9.59, 0, 9.44], 0.2, 0.03);
      for (const x of [-6, 6]) {
        b.loose(() => {
          b.box(1.5, 0.76, 0.7, P.bark, { at: [x, PL, ZW + 1.4], ...Q });
          b.box(1.6, 0.44, 0.35, P.oak, { at: [x, PL, ZW + 2.3], ...Q });
        });
      }
      bicycles(b, 3, [9.9, 0.03, 10.6], 0);
      for (const x of [-6, 0, 6]) {
        b.sphere(0.13, P.windowLit, { at: [x, 4.1, ZW + 1.4], segs: 6, ...Q });
        b.beam([x, 4.2, ZW + 1.4], [x, E, ZW + 1.4], 0.03, 0.03, P.black, Q);
        b.light([x, PL, ZW + 1.8], 4.5, 0xffe0b0);
      }
    }
  },
};

/** The carved front: three cusped arches on baluster columns between two wide arches and panelled piers. */
function porch(b: Builder, stone: number, light: number, deep: number) {
  const h = E - PL, z = ZF - 0.3;
  b.arcade(7.2, h, 3, stone, { at: [0, PL, z], t: 0.5, shape: 'cusped', piers: 'baluster', open: 1.85, openH: 3.75, cusps: 7, pier: 0.46, spandrel: deep, frame: light });
  b.sym((s) => {
    const cx = s * 6.15; // the wide side arch, 3.1 m
    b.archway(3.1, h, stone, { at: [cx, PL, z], t: 0.5, shape: 'cusped', cusps: 9, open: 2.3, openH: 3.75, rise: 1.2, spandrel: deep, frame: light });
    // panelled piers: beside the middle arches and at the corners
    for (const [x, w] of [[4.1, 1.0], [8.2, 1.0]] as const) {
      bx(b, s * x - w / 2, s * x + w / 2, PL, E, ZF - 0.6, ZF - 0.02, stone);
      const rows: Rect[] = [[s * x, PL + 0.25, 0.52, 1.0], [s * x, PL + 1.4, 0.52, 0.62], [s * x, PL + 2.16, 0.52, 0.62], [s * x, PL + 2.92, 0.52, 0.62], [s * x, PL + 3.68, 0.52, 0.62]];
      flats(b, rows, deep, [0, 0, ZF], '+z', 0.01);
      rosettes(b, rows.map(([u, y, , r]): [number, number, number] => [u, y + r / 2, 0.24]), light, [0, 0, ZF], '+z', 0.02, 0.06);
    }
    // a slender shaft on each corner
    b.lathe([[0.17, 0], [0.17, 0.25], [0.1, 0.4], [0.15, 0.9], [0.1, 1.5], [0.1, 4.0], [0.16, 4.3], [0.16, h]], light, { at: [s * X, PL, ZF - 0.02], segs: 8 });
    b.collider(1.4, 0.6, { at: [s * 8.2, 0, z] });
    b.collider(1.0, 0.6, { at: [s * 4.2, 0, z] });
    // the ends of the porch: carved below, a pierced screen above under an arch
    const f = s > 0 ? '+x' : '-x', ex = s * (X - 0.2);
    solid(b, ex - 0.18, ex + 0.18, PL, PL + 1.5, ZW, ZF - 0.55, stone);
    plainArcade(b, ZF - 0.55 - ZW, h - 1.5, 1, stone, { at: [ex, PL + 1.5, (ZF - 0.55 + ZW) / 2], facing: f, t: 0.36, open: 1.9, openH: 2.5, head: 'round' });
    b.jali(1.9, 1.75, light, { at: [ex, PL + 1.5, (ZF - 0.55 + ZW) / 2], facing: f, pattern: 'star', cell: 0.46, backing: null });
    rosettes(b, [-0.9, 0, 0.9].map((u): [number, number, number] => [u, PL + 0.8, 0.4]), light, [s * (X - 0.02), 0, (ZF - 0.55 + ZW) / 2], f, 0.01, 0.07);
  });
  // a frieze of leaves over the arches
  rosettes(b, Array.from({ length: 25 }, (_, i): [number, number, number] => [(i - 12) * 0.68, E - 0.2, 0.15]), deep, [0, 0, ZF - 0.05], '+z', 0.03, 0.04);
  // the porch floor
  floors(b, [[-X + 0.3, X - 0.3, ZW, ZF - 0.1]], PL + 0.02, tint(P.kotaStone, 0.05));
}

/** A round-headed window in a stone frame, closed with a pierced screen. */
function windowBay(b: Builder, at: [number, number, number], facing: '+x' | '-x' | '-z', stone: number, light: number) {
  arches(b, [[0, -0.15, 1.9, 3.1]], 'round', stone, at, facing, 0.02);
  arches(b, [[0, 0, 1.45, 2.7]], 'round', P.windowDark, at, facing, 0.035);
  // the net of the screen: a few slanting bars are enough at this distance
  b.jali(1.4, 1.95, light, { at, facing, pattern: 'diagonal', cell: 0.5, bar: 0.06, backing: null, border: 0.08 });
}

/** The old court carried up through the roof: tracery windows on four sides, a cornice, a vault behind a cresting. */
function clerestory(b: Builder, stone: number, light: number, dark: number) {
  const y0 = E + 0.4, y1 = 8.7;
  b.box(C * 2, y1 - y0, C * 2, stone, { at: [0, y0, CZ] });
  b.box(C * 2 + 0.3, 0.16, C * 2 + 0.3, light, { at: [0, y0 + 1.1, CZ] });
  b.box(C * 2 + 0.5, 0.2, C * 2 + 0.5, light, { at: [0, y1 - 0.1, CZ] });
  for (const f of ['+z', '-z', '+x', '-x'] as const) {
    const [ox, oz] = f === '+z' ? [0, C] : f === '-z' ? [0, -C] : f === '+x' ? [C, 0] : [-C, 0];
    const alongX = f === '+z' || f === '-z';
    for (const u of [-2.9, 0, 2.9]) b.jali(1.5, 1.25, light, { at: [ox + (alongX ? u : 0), y0 + 1.45, CZ + oz + (alongX ? 0 : u)], facing: f, pattern: f === '-z' ? 'diagonal' : 'hex', cell: 0.58, backing: dark, border: 0.12 });
  }
  crestRound(b, C * 2 + 0.3, C * 2 + 0.3, 0.45, light, [0, y1 + 0.1, CZ], { spacing: 0.5 });
  // the stone vault: steep to a flat top, as Growse built it after the hall of Harideva at Govardhan
  b.hip(C * 2 - 0.5, C * 2 - 0.5, 1.7, tint(stone, 0.03), { at: [0, y1 + 0.1, CZ], ridge: 0 });
  b.box(1.6, 0.35, 1.6, stone, { at: [0, y1 + 1.35, CZ] });
}
