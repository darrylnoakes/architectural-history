import { P, acacia, donkey, doumPalm, mix, tamarisk, tint, type BuildingDef } from '@ah/kit';
import { Bag, DARK, EMBER, bars, boxes, grid, ground, heap, matShelter, mudBlock, mudWall, pots, ring, smoke, type P2, type V } from './shared';

/*
 * An open working ground, 34 x 32. The vat platform stands left of the middle, its front right-hand
 * corner broken open; the pit kiln is at the back right, the potter's shelter in front of it. The
 * mud-brick bakery of the revision fills the back left-hand corner.
 */
const PX = -7.2, PZ = 1.2, H = 1.05; // the vat platform and its height
const KX = 9.6, KZ = -9.4; // the pit kiln

export const vatBrewery: BuildingDef = {
  id: 'vat-brewery',
  name: 'Brewery and pottery yard',
  style: 'Predynastic (Naqada culture) industry',
  date: 'c. 3500 BC',
  summary:
    'Beer for far more people than one household. Large tapering vats stand in two rows inside a platform of mud, propped on bars of clay over a fire, and a mash of wheat and barley is kept warm in them for hours. ' +
    'Beside it potters burn red jars with black tops, and a man bores bowls out of hard stone. ' +
    'Who gave the orders is not recorded, but somebody could collect grain and feed workers, some centuries before the first kings. ' +
    'The evidence is from Hierakonpolis, about 100 km to the south as the crow flies, and similar vats are known at Abydos, down river; we know of no certain brewery on this bend, so the yard is a likely guess for a big village here.',
  materials: ['Nile mud', 'coarse pottery vats', 'clay fire bars', 'reeds and matting', 'acacia wood for fuel'],
  modelledOn:
    'The vats follow the brewery HK24A at Hierakonpolis, dug by Jeremy Geller in the late 1980s and dated by radiocarbon to about 3600 to 3400 BC: at least six vats in two rows in a mud platform. He reckoned that they could make several hundred gallons (well over a thousand litres) a day. The pit kiln, covered with sherds, is of the kind suggested by digging at site HK11C there and perhaps used at the potter’s house HK29; its low wall is a guess. The arrangement of the yard is invented.',
  revisions: [
    { year: -2300, note: 'Under the Old Kingdom bread and beer are made side by side for officials, temples and gangs of workers, and paid out as wages. A mud-brick bakery has been built beside the vats, with rows of thick bell-shaped bread moulds. Bakeries of the governors’ time have been dug at Ayn Asil in Dakhla oasis.' },
  ],
  lookFor: [
    { label: 'Vats in a mud platform', note: 'Eight coarse vats sunk to their rims. The mud holds them up and keeps the heat in.', at: [PX - 2.9, 1.35, PZ - 1.1] },
    { label: 'Fire bars', note: 'One corner has broken open. The vat stands on upright bars of baked clay, and the fire burned round its foot.', at: [PX + 3.0, 0.75, PZ + 2.3] },
    { label: 'Pit kiln', note: 'A scoop in the ground with a low wall. Pots and fuel are stacked together and covered with sherds, so the heat is uneven.', at: [KX, 1.7, KZ + 1.2] },
    { label: 'Black-topped jars', note: 'A fine pottery of the time. The rims were probably set in hot ash or chaff after firing, which turned them black.', at: [4.9, 0.8, 10.6] },
    { label: 'Stone borer’s bench', note: 'Bowls are hollowed from hard stone with a weighted drill, sand and weeks of patience.', at: [13.0, 1.5, 3.6] },
  ],
  build(b) {
    const bakery = b.since(-2300);
    const mud = tint(P.nileMud, b.range(0.07, 0.12)), silt = mix(P.nileMud, P.desertSand, 0.62), ash = 0x8f8a80, red = mix(P.terracotta, P.reliefRed, 0.55);
    ground(b, [[-16.5, -13], [-9, -15.6], [6, -15], [15.5, -14.4], [16.8, -2], [16.4, 11], [9, 15.4], [-5, 14.6], [-15, 15.6], [-17, 4]], silt);
    ground(b, ring(PX + 0.6, PZ + 3.9, 5.4, 2.0), mix(silt, ash, 0.6), 0.08);
    ground(b, ring(KX, KZ, 3.7, 3.4), mix(silt, ash, 0.7), 0.08);

    // ---- the platform: an L in plan, leaning outside, upright where it has broken
    const xs = [-3, -1, 1, 3], z = 1.1;
    const foot: P2[] = [[2, 0], [2, 2.4], [-4.3, 2.4], [-4.3, -2.4], [4.3, -2.4], [4.3, 0]], head: P2[] = [[2, 0], [2, 2.15], [-4.0, 2.15], [-4.0, -2.15], [4.0, -2.15], [4.0, 0]];
    const move = (l: P2[]): P2[] => l.map(([x, y]) => [PX + x, PZ + y]);
    new Bag().loft(move(foot), 0, move(head), H).put(b, mud);
    const rim = new Bag(), mash = new Bag(), vat = tint(P.terracotta, -0.1);
    for (const x of xs) for (const s of [-1, 1]) {
      if (x === 3 && s === 1) continue;
      rim.turn(PX + x, PZ + s * z, [[0.68, H - 0.05], [0.7, H + 0.16], [0.56, H + 0.16], [0.54, H + 0.02]], 10);
      mash.turn(PX + x, PZ + s * z, [[0.55, H + 0.06], [0, H + 0.07]], 10);
    }
    // the exposed vat, tapering to its foot, on its bars; ash and embers below
    const vx = PX + 3.05, vz = PZ + 1.12;
    rim.turn(vx, vz, [[0.24, 0.3], [0.44, 0.62], [0.66, H + 0.1], [0.68, H + 0.16], [0.55, H + 0.16], [0.52, H]], 10);
    mash.turn(vx, vz, [[0.54, H + 0.04], [0, H + 0.05]], 10);
    rim.put(b, vat); mash.put(b, 0xc3a067, { jitter: false });
    const B = new Bag();
    for (let i = 0; i < 7; i++) { const a = (i / 7) * 6.283; B.bar([vx + Math.sin(a) * 0.62, 0.03, vz + Math.cos(a) * 0.62], [vx + Math.sin(a) * 0.42, 0.68, vz + Math.cos(a) * 0.42], 0.15, 0.13); }
    // the broken edge: the mud lies where it fell
    B.box(PX + 4.3, 0, PZ + 2.2, 0.5, 0.22, 0.4).box(PX + 2.3, 0, PZ + 2.6, 0.45, 0.28, 0.35).box(PX + 4.8, 0, PZ + 1.3, 0.35, 0.16, 0.3);
    B.put(b, tint(P.terracotta, 0.02));
    ground(b, ring(vx, vz, 1.0, 0.95, 10), 0x4b443d, 0.1);
    b.cyl(0.3, 0.12, EMBER, { at: [vx, 0.1, vz], segs: 6, glow: true, jitter: false });
    // stoke holes along the front and back
    for (const x of [-3, -1, 1]) for (const s of [1, -1]) {
      b.panel(0.62, 0.5, DARK, { at: [PX + x, 0, PZ + s * 2.37], facing: s > 0 ? '+z' : '-z', shape: 'round', jitter: false });
      if (s > 0 && x !== -1) b.panel(0.4, 0.2, EMBER, { at: [PX + x, 0.02, PZ + 2.4], facing: '+z', shape: 'round', glow: true, jitter: false });
    }
    smoke(b, [PX - 3, 0.6, PZ + 2.9], 0.3, 0xc4bfb5, 3, 0.2, 0.3);
    b.light([PX + 1.5, 0, PZ + 3.4], 4.5, 0xff9a4a);
    // a wattle screen keeps the wind off, a ladle and strainer jars stand ready
    const W = new Bag();
    for (let i = 0; i < 9; i++) { const a = -2.35 - i * 0.17, c = a - 0.17, r = 6.3; W.quad([PX + Math.sin(a) * r, 0, PZ + Math.cos(a) * r * 0.75], [PX + Math.sin(c) * r, 0, PZ + Math.cos(c) * r * 0.75], [PX + Math.sin(c) * r, 1.75 + 0.1 * Math.sin(i * 3 + 3), PZ + Math.cos(c) * r * 0.75], [PX + Math.sin(a) * r, 1.75 + 0.1 * Math.sin(i * 3), PZ + Math.cos(a) * r * 0.75]); }
    W.put(b, P.wattle);
    const jar: P2[] = [[0.08, 0], [0.26, 0.32], [0.24, 0.5], [0.13, 0.64], [0, 0.64]];
    pots(b, [[-13.2, 0.05, 4.6], [-12.6, 0.05, 5.3], [-13.6, 0.05, 5.5], [-12.9, 0.05, 6.1], [-13.9, 0.05, 6.4], [-14.3, 0.05, 5.0]], jar, mix(P.mudBrickPale, P.terracotta, 0.25));

    // ---- the pit kiln, burning, under a cover of sherds
    new Bag().turn(KX, KZ, [[2.1, 0], [1.95, 0.85], [1.62, 0.9], [1.55, 0.2]], 12).put(b, tint(mud, -0.02));
    heap(b, KX, KZ, 1.62, 1.0, mix(P.terracotta, 0x5a463c, 0.45), { y: 0.55, n: 10 });
    pots(b, [[KX - 0.5, 1.12, KZ + 0.3], [KX + 0.45, 1.2, KZ - 0.35], [KX + 0.35, 1.05, KZ + 0.65], [KX - 0.4, 1.15, KZ - 0.6]], [[0.12, 0], [0.24, 0.2], [0.16, 0.42], [0, 0.42]], red);
    boxes(b, [[KX + 0.2, 1.1, KZ + 1.05, 0.5, 0.16, 0.16], [KX - 0.95, 1.05, KZ + 0.4, 0.18, 0.2, 0.4], [KX + 1.0, 1.1, KZ - 0.1, 0.18, 0.16, 0.4]], EMBER, { glow: true, jitter: false });
    b.panel(0.6, 0.55, DARK, { at: [KX, 0, KZ + 2.06], facing: '+z', shape: 'round', jitter: false });
    b.panel(0.36, 0.2, EMBER, { at: [KX, 0.02, KZ + 2.1], facing: '+z', glow: true, jitter: false });
    smoke(b, [KX, 1.6, KZ], 0.62, 0x9c978d, 5, 0.2, 0.16);
    b.light([KX, 0, KZ + 2.6], 5, 0xff9a4a);
    heap(b, 14.2, -8.6, 1.5, 0.7, red, { sz: 1.3 }); heap(b, 14.0, -12.4, 1.7, 0.6, ash);

    // ---- fuel: crooked acacia branches
    const F = new Bag();
    for (let i = 0; i < 16; i++) F.bar([3.6 + 0.1 * (i % 5), 0.1 + 0.17 * Math.floor(i / 5), -12.2 + (i % 5) * 0.34], [6.6 - 0.2 * (i % 3), 0.16 + 0.17 * Math.floor(i / 5), -12.4 + (i % 5) * 0.36 + 0.3 * Math.sin(i * 2)], 0.15);
    F.put(b, P.oakSilver);

    // ---- the potter's shelter: pots shaped by hand on a mat, a block of clay under wet cloth
    matShelter(b, 5.8, 11.2, -3.4, -0.2, 2.45, 1.95);
    boxes(b, [[8.5, 0.05, -1.7, 4.4, 0.03, 2.4]], tint(P.rushMat, 0.02));
    heap(b, 10.3, -2.6, 0.75, 0.6, P.floodSilt); heap(b, 6.5, -2.6, 0.5, 0.35, P.reedMat);
    pots(b, [[7.6, 0.09, -1.2], [8.4, 0.09, -0.9], [9.2, 0.09, -1.3], [7.9, 0.09, -2.2]], [[0.1, 0], [0.24, 0.24], [0.2, 0.46], [0.15, 0.46]], tint(P.nileMud, 0.02));
    // rows drying and rows finished: red with black tops; a few pale jars with painted lines
    const ware = grid(3.0, 8.2, 8, 9.2, 11.6, 4, 0.08), tall = ware.filter((_, i) => i % 3 !== 1), low = ware.filter((_, i) => i % 3 === 1);
    boxes(b, [[5.6, 0.05, 10.4, 6.4, 0.03, 3.6]], P.reedMat);
    pots(b, tall, [[0.06, 0], [0.22, 0.3], [0.21, 0.52]], red, { n: 5, vary: 0 }); pots(b, tall, [[0.21, 0.52], [0.17, 0.64], [0.2, 0.7], [0, 0.62]], 0x2f2927, { n: 5, vary: 0 });
    pots(b, low, [[0.12, 0], [0.29, 0.24]], red, { n: 5, vary: 0 }); pots(b, low, [[0.29, 0.24], [0.31, 0.31], [0, 0.18]], 0x2f2927, { n: 5, vary: 0 });
    pots(b, [[10.2, 0.08, 9.2], [10.9, 0.08, 9.9], [10.1, 0.08, 10.4]], [[0.1, 0], [0.3, 0.26], [0.24, 0.46], [0.12, 0.5], [0, 0.5]], P.mudBrickPale);
    const swirl = new Bag();
    for (const [x, zz] of [[10.2, 9.2], [10.9, 9.9], [10.1, 10.4]]) swirl.turn(x, zz, [[0.275, 0.26], [0.33, 0.33], [0.285, 0.4]], 7);
    swirl.put(b, P.reliefRed, { jitter: false });

    // ---- grain and saddle querns
    heap(b, -1.0, 8.4, 0.95, 0.5, P.wheatRipe); heap(b, 0.7, 9.4, 0.6, 0.3, 0xc3a067);
    for (const [x, zz, r] of [[-1.9, 10.2, 0.3], [-0.4, 10.6, -0.2], [-3.3, 9.6, 0.7]]) b.group({ at: [x, 0.05, zz], rotY: r }, () => { b.box(0.42, 0.2, 0.75, P.sandstone, { rot: [0.12, 0, 0] }); b.log(0.07, 0.34, P.greyGranite, { at: [0, 0.2, 0.05], segs: 6 }); });

    // ---- the stone borer: a bench of mud, bowls of black and speckled stone, the weighted drill
    b.box(2.6, 0.62, 0.95, mud, { at: [13.0, 0.03, 3.4] });
    pots(b, [[12.2, 0.65, 3.4], [13.85, 0.65, 3.3]], [[0.14, 0], [0.26, 0.12], [0.24, 0.26], [0.18, 0.28], [0, 0.1]], P.basaltBlack, { n: 9 });
    pots(b, [[13.0, 0.65, 3.4]], [[0.16, 0], [0.28, 0.14], [0.25, 0.3], [0.18, 0.32], [0, 0.12]], P.egyptianAlabaster, { n: 9 });
    b.cyl(0.035, 0.95, P.oakDark, { at: [13.0, 0.8, 3.4], segs: 5 }); b.beam([12.85, 1.72, 3.4], [13.35, 1.85, 3.4], 0.05, 0.05, P.oakDark);
    boxes(b, [[12.82, 1.38, 3.4, 0.2, 0.26, 0.2], [13.18, 1.38, 3.4, 0.2, 0.26, 0.2]], P.greyGranite);
    heap(b, 14.6, 4.6, 0.7, 0.35, P.greyGranite, { n: 7 }); heap(b, 11.4, 4.7, 0.55, 0.22, P.desertSand, { n: 7 });

    // ---- a beast with grain, trees at the edge
    donkey(b, [-7.4, 0.04, 10.4], 1.9, { panniers: true, saddle: P.reedMat });
    acacia(b, 6.4, [1.2, 0, -13.2], { seed: 4 }); tamarisk(b, 2.6, [15.2, 0, 12.2], { seed: 3 }); doumPalm(b, 8, [-15.0, 0, 11.6], { seed: 2 });
    b.collider(8.6, 4.8, { at: [PX, 0, PZ] }); b.collider(4.2, 4.2, { at: [KX, 0, KZ] }); b.collider(2.6, 1, { at: [13, 0, 3.4] });

    // ================= the bakery of the Old Kingdom
    if (bakery) {
      const wall = mix(P.mudPlasterNile, P.mudBrickEgypt, 0.35), R: [number, number, number, number] = [-16.4, -5.2, -14.6, -8.2];
      mudBlock(b, R, 3.1, wall, { jitter: false, parapet: 0.3 });
      b.panel(0.95, 1.9, DARK, { at: [-9.0, 0, -8.19], facing: '+z', jitter: false }); b.panel(1.2, 0.12, P.palmLog, { at: [-9.0, 1.9, -8.23], facing: '+z', jitter: false });
      for (const x of [-15, -12.6, -6.6]) b.panel(0.4, 0.3, DARK, { at: [x, 2.3, -8.24], facing: '+z', jitter: false });
      for (const x of [-13.4, -8]) b.panel(0.4, 0.3, DARK, { at: [x, 2.3, -14.56], facing: '-z', jitter: false });
      // smoke holes in the roof over the hearths
      boxes(b, [[-13.6, 3.3, -11.6, 1.0, 0.45, 1.0], [-10.6, 3.3, -11.6, 1.0, 0.45, 1.0]], tint(wall, -0.05), { jitter: false });
      boxes(b, [[-13.6, 3.76, -11.6, 0.5, 0.02, 0.5], [-10.6, 3.76, -11.6, 0.5, 0.02, 0.5]], DARK, { jitter: false });
      smoke(b, [-13.6, 3.7, -11.6], 0.4, 0xb7b1a7, 3, 0.2, 0.2);
      mudWall(b, [-16.2, -8.0], [-16.2, -3.2], 1.3, 0.4, wall, { jitter: false });
      // bell-shaped bread moulds, mouth down in rows and stacked against the wall
      const M: V[] = [...grid(-15.2, -11.4, 7, -7.2, -5.8, 3, 0.08), ...grid(-15.0, -11.6, 6, -7.1, -5.9, 2, 0.4)];
      pots(b, M, [[0.24, 0], [0.1, 0.34], [0, 0.38]], tint(P.terracotta, -0.06), { n: 6, jitter: false });
      bars(b, [[[-6.4, 0, -7.6], [-6.4, 1.2, -7.6], 0.1], [[-4.4, 0, -7.6], [-4.4, 1.2, -7.6], 0.1], [[-6.6, 1.0, -7.6], [-4.2, 1.0, -7.6], 0.12, 0.6]], P.palmLog, { jitter: false });
      pots(b, [[-6.0, 1.3, -7.6], [-5.4, 1.3, -7.6], [-4.8, 1.3, -7.6]], [[0.16, 0], [0.13, 0.2], [0, 0.3]], P.crop, { n: 6, jitter: false });
      b.light([-9, 0, -7.2], 3, 0xffa858);
    }
  },
};
