import { P, camel, donkey, mix, tint, type Builder, type SiteProp } from '@ah/kit';
import { QIBLA, TERRACE, cliffFoot, ground } from './plan';
import { Layers, awning, bricks, cart, frame, jars, kiosk, lorry, rubbish, straw } from './small';
import { reserve, rng } from './taken';

/*
 * The desert terrace east of the fort (x 90 to 330, z 185 to 330), a little of each age:
 *
 *  3400..2600 BC   low graves of the first villages (in scenery.ts, with the other graves)
 *  1950 BC on      the halt of the desert road by the caravan yard: troughs, tethered beasts, tents; asses until about
 *                  AD 90, then camels to 700, and again from 1060 to 1370
 *  1900 BC on      a quarry in the foot of the cliff (x 170 to 206), worked in the Middle and New Kingdom and for the last
 *                  great temple; its steps stay
 *  AD 100 on       the rubbish mounds of the Roman town (x 118, z 272), dug away for fertiliser about 1870 to 1925
 *  1150 on         small domed tombs among the graves south of the great ones
 *  1840..1935      lime kilns by the old quarry
 *  1905..1985      clamps of red brick, until the law forbade taking the fields' mud for them
 *  1955 on         a walled cemetery, a football pitch, a water tank, a yard for lorries
 */
const END = 2026;
const T = TERRACE;
const prop = (id: string, since: number, until: number, build: SiteProp['build']): SiteProp => ({ id, since, ...(until < END ? { until } : {}), build });
const CHIPS = mix(P.cliffLimestone, P.desertGravel, 0.35);
const CUT = mix(P.cliffLimestone, P.thebanLimestone, 0.55);
const flat = { jitter: false } as const;

// ------------------------------------------------------------------ the quarry and its yard

const QUARRY: [number, number, number][] = [[170, 7.4, 0.1], [177.4, 7.2, -0.7], [184.6, 7.4, -0.1], [192, 7.6, -0.9], [199.6, 6.6, 0]];
const quarry = prop('quarry-face', -1900, END, (b) => {
  const L = new Layers();
  QUARRY.forEach(([x, w, e], i) => {
    const z0 = cliffFoot(x) + e;
    const f = frame(x + w / 2, 0, z0, 0);
    // three steps, each with the slots left by the last blocks
    const steps: [number, number, number][] = [[0, 3.6 + (i % 2), 6], [3.2, 9.4 - (i % 3), 6], [6, 15.4 + (i % 2) * 1.2, 5]];
    steps.forEach(([front, top, deep], k) => {
      L.box(tint(CUT, (k + i) % 2 ? -0.03 : 0.02), f, -w / 2, w / 2, k ? T : T - 0.5, T + top, front, front + deep);
      if (k < 2) for (let s = 0; s < 3; s++) if ((s + i + k) % 3) L.box(CUT, f, -w / 2 + 0.4 + s * 2.2, -w / 2 + 2 + s * 2.2, T + top, T + top + 0.9, front + 0.7, front + 2.4);
      for (let y = 1.2; y < top - 0.3; y += 1.3) if (T + y > (k ? T + steps[k - 1][1] : T)) L.box(tint(CUT, -0.13), f, -w / 2 + 0.1, w / 2 - 0.1, T + y, T + y + 0.07, front - 0.02, front);
    });
  });
  // the chips of centuries, in long tips either side of the way in
  for (const [x, s] of [[166, 1.5], [181, 1.1], [206, 1.7], [212, 1.2]]) rubbish(L, frame(x, T - 0.15, cliffFoot(x) - 5.5, x), s, CHIPS);
  L.add(b);
});
const cutters = (id: string, since: number, until: number): SiteProp =>
  prop(id, since, until, (b) => {
    const L = new Layers();
    const r = rng(since + 4000);
    for (let i = 0; i < 13; i++) {
      const [x, z] = [172 + (i % 5) * 6.4 + r() * 2, 317 + Math.floor(i / 5) * -5.6 + r() * 1.6];
      const [w, d, h] = [0.8 + r() * 0.5, 0.45 + r() * 0.3, 0.7 + r() * 0.4];
      L.box(tint(CUT, r() * 0.06 - 0.02), frame(x, T, z, r() * 0.8 - 0.4), -w, w, 0, h, -d, d);
    }
    // a block on its sledge, on the way to the river; a drum of a column; a mat to sit under
    const f = frame(164, T, 302, 0.35);
    for (const s of [-0.7, 0.7]) L.box(P.palmLog, f, s - 0.12, s + 0.12, 0, 0.26, -2, 2.3);
    L.box(CUT, f, -0.9, 0.9, 0.26, 1.35, -1.5, 1.5);
    L.heap(CUT, frame(190, T, 303, 0), 0, 0, [[0.9, 0], [0.88, 1.1], [0, 1.12]], 10);
    awning(L, frame(200, T, 306, 0.2), 4, 3, P.reedMat);
    jars(L, frame(203.4, T, 306, 0), 4);
    for (let i = 0; i < 3; i++) donkey(b, [168 + i * 2.6, T, 296 + i], 2.6 + i * 0.4, { panniers: i > 0 });
    L.add(b);
  });

// ------------------------------------------------------------------ the halt of the desert road

const trough = (L: Layers, x: number, z: number, rot: number): void => {
  const f = frame(x, T, z, rot);
  L.box(P.mudPlasterNile, f, -2.6, 2.6, 0, 0.62, -0.55, 0.55);
  L.box(P.nileWater, f, -2.4, 2.4, 0.62, 0.64, -0.36, 0.36);
};
const halt = (id: string, since: number, until: number, camels: boolean): SiteProp =>
  prop(id, since, until, (b) => {
    const L = new Layers();
    const r = rng(Math.abs(since) + 9);
    trough(L, 292, 190, 0.1);
    trough(L, 301, 192, 0.25);
    // the well that fills them
    L.heap(tint(P.mudPlasterNile, -0.04), frame(296, T, 195.6, 0), 0, 0, [[1.3, 0], [1.2, 0.8], [0.85, 0.8], [0.85, 0.1]], 10);
    for (const s of [-1.2, 1.2]) L.box(P.palmLog, frame(296, T, 195.6, 0), s - 0.09, s + 0.09, 0, 2.3, -0.09, 0.09);
    L.box(P.palmLog, frame(296, T, 195.6, 0), -1.4, 1.4, 2.2, 2.36, -0.08, 0.08);
    for (let i = 0; i < (camels ? 8 : 7); i++) {
      const [x, z, rot] = [288 + (i % 4) * 6.6 + r() * 2, 201 + Math.floor(i / 4) * 7 + r() * 2, r() * 6.28];
      if (camels) camel(b, [x, T, z], rot, { kneeling: i % 3 > 0, load: i % 4 === 0 });
      else donkey(b, [x, T, z], rot, { panniers: i % 3 === 0 });
    }
    // bales and jars set down in a ring, and the drivers' tents
    for (const [x, z] of [[311, 217], [314, 214.4]]) L.box(b.pick([P.linenSail, P.reedMat]), frame(x, T, z, x), -0.8, 0.8, 0, 0.9, -0.5, 0.5);
    jars(L, frame(308.6, T, 219, 0), 6);
    for (const [x, z, rot] of [[318, 203, -1.3], [320, 211, -1.6]]) awning(L, frame(x, T, z, rot), 5, 3.6, camels ? mix(P.nileMud, P.oakDark, 0.6) : P.reedMat, 1.8);
    straw(L, frame(306, T, 199, 0), 0.7);
    L.add(b);
  });

// ------------------------------------------------------------------ the rubbish mounds

/** [x, z, size] */
const HILLS: [number, number, number][] = [[117, 270, 5.2], [137, 284, 3.9], [101, 288, 3.4]];
const BROWN = [mix(P.mudBrickEgypt, P.desertGravel, 0.45), mix(P.nileMud, P.desertGravel, 0.5)];
const hills = (id: string, since: number, until: number, k: number, diggers: boolean): SiteProp =>
  prop(id, since, until, (b) => {
    const L = new Layers();
    const r = rng(77);
    for (const [i, [x, z, s]] of HILLS.entries()) {
      const f = frame(x, T - 0.05, z, i * 0.8);
      const R = 3 * s;
      const h = 0.6 * s * k;
      L.heap(BROWN[i % 2], f, 0, 0, [[R, 0], [R * 0.78, h * 0.42], [R * 0.5, h * 0.8], [R * 0.22, h], [0, h * 1.03]], 13, 0.74);
      // later tips over the older ones, in the colours of ash and of brick
      for (let j = 0; j < 9; j++) {
        const [a, q] = [j * 0.72 + r() * 0.5, R * (0.5 + r() * 0.32)];
        L.heap(j > 3 ? tint(BROWN[(i + j) % 2], r() * 0.06 - 0.03) : j % 2 ? mix(P.romanBrickEgypt, BROWN[0], 0.5) : mix(P.nileMud, P.cliffLimestone, 0.4), f, Math.cos(a) * q, Math.sin(a) * q * 0.74, [[s * (0.7 + j * 0.05), 0], [s * (0.4 + j * 0.03), h * 0.44], [0, h * (0.55 + (j % 3) * 0.1)]], 7, 0.8);
      }
    }
    if (diggers) {
      // the diggers' cuttings: raw upright faces, sieved earth in cones, carts and asses waiting for their loads
      for (const [x, z, rot] of [[106.5, 262.5, 0.5], [127, 262, -0.4], [146, 277, -1]]) L.box(tint(P.nileMud, 0.02), frame(x, T, z, rot), -4, 4, 0, 2.1 * k, 0, 4.4);
      for (const [x, z] of [[108, 256], [113, 254.4], [130, 255.6], [151, 270]]) L.heap(tint(P.nileMud, 0.06), frame(x, T, z, 0), 0, 0, [[1.7, 0], [0, 1.5]], 8);
      for (let i = 0; i < 5; i++) donkey(b, [104 + i * 5.4, T, 250.6 + (i % 2) * 1.4], 1.4 + i * 0.3, { panniers: true });
      cart(L, frame(135, T, 251.5, 1.2), tint(P.nileMud, 0.04));
    }
    L.add(b);
  });

// ------------------------------------------------------------------ graves

const smallDome = (b: Builder, x: number, z: number, w: number, color: number): void => {
  const y = ground(x, z);
  b.box(w, w * 0.72, w, color, { at: [x, y - 0.2, z], rotY: QIBLA, ...flat });
  b.mudDome(w * 0.88, w * 0.52, color, { at: [x, y + w * 0.72 - 0.2, z] });
  b.box(0.85, 1.6, 0.08, P.palmLog, { at: [x + Math.sin(QIBLA) * (w / 2 + 0.02), y, z + Math.cos(QIBLA) * (w / 2 + 0.02)], rotY: QIBLA, ...flat });
};
const domes = [
  prop('tomb-domes-1', 1150, END, (b) => { smallDome(b, 214, 252, 3.8, P.mudPlasterNile); smallDome(b, 176, 262, 3.4, P.limewashOld); }),
  prop('tomb-domes-2', 1720, END, (b) => { smallDome(b, 198, 270, 4.2, P.limewashNile); smallDome(b, 218, 279, 3.6, P.limewashNile); }),
];
const NEW: [number, number, number, number] = [236, 294, 260, 304];
const newCemetery = prop('tomb-new-cemetery', 1955, END, (b) => {
  const [L, r] = [new Layers(), rng(1955)];
  const [x0, x1, z0, z1] = NEW;
  const f = frame(0, T, 0);
  const wall = P.stuccoIvory;
  L.box(wall, f, x0, x1, 0, 2.1, z1 - 0.3, z1);
  L.box(wall, f, x0, x0 + 0.3, 0, 2.1, z0, z1);
  L.box(wall, f, x1 - 0.3, x1, 0, 2.1, z0, z1);
  for (const [a, c] of [[x0, 261], [266, x1]]) L.box(wall, f, a, c, 0, 2.1, z0, z0 + 0.3);
  for (const x of [260.6, 266.4]) L.box(P.redBrickInfill, f, x - 0.45, x + 0.45, 0, 3, z0 - 0.15, z0 + 0.5);
  L.box(P.hajjBlue, f, 261, 266, 0.1, 2.2, z0 + 0.1, z0 + 0.16);
  for (let i = 0; i < 9; i++)
    for (let k = 0; k < 7; k++) {
      const [x, z] = [x0 + 5 + i * 6 + r(), z0 + 7 + k * 5.4 + r()];
      if (r() < 0.2 || Math.abs(x - 263.5) < 1.6) continue;
      const g = frame(x, T, z, QIBLA + Math.PI / 2);
      L.box(r() < 0.2 ? P.berseemGreen : r() < 0.5 ? P.limewashNile : P.concreteWhite, g, -1.1, 1.1, 0, 0.45, -0.5, 0.5);
      if (r() < 0.55) L.box(P.limewashNile, g, 0.85, 1.05, 0.45, 1.05, -0.3, 0.3);
    }
  L.add(b);
  smallDome(b, 286, 296, 4.4, P.limewashNile);
});

// ------------------------------------------------------------------ kilns and bricks

const limeKilns = (id: string, since: number, until: number, h: number): SiteProp =>
  prop(id, since, until, (b) => {
    const L = new Layers();
    const lit = h > 3;
    for (const [x, z, s] of [[222, 317, 1], [233, 315, 0.85]]) {
      const f = frame(x, T, z, 0.2);
      L.heap(mix(P.mudBrickEgypt, P.cliffLimestone, 0.35), f, 0, 0, [[3.2 * s, 0], [2.5 * s, h * s], [1.7 * s, h * s], [1.6 * s, h * s - 0.7], [0, h * s - 0.6]], 12);
      L.box(0x2a221b, f, -0.55, 0.55, 0, 1.4, -3.15 * s, -2.7 * s);
      L.heap(P.limewashNile, frame(x + 4.6, T, z - 3, 0), 0, 0, [[1.5, 0], [0, 1]], 8);
    }
    rubbish(L, frame(212, T, 312, 0), 1, CHIPS);
    if (lit) {
      for (const [x, z] of [[227, 307], [231, 306]]) L.box(P.wheatStubble, frame(x, T, z, 0.3), -1.5, 1.5, 0, 1.3, -1, 1);
      for (let i = 0; i < 3; i++) donkey(b, [214 + i * 3, T, 304 + (i % 2)], 1 + i, { panniers: P.limewashNile });
    }
    L.add(b);
  });
const clamps = prop('stalls-brick-clamps', 1905, 1985, (b) => {
  const L = new Layers();
  const red = P.redBrickInfill;
  for (const [x, z, w] of [[306, 270, 6], [308, 284, 4.6]]) {
    const f = frame(x, T, z, 0.15);
    L.box(red, f, -w, w, 0, 2.6, -2.4, 2.4);
    L.box(tint(red, -0.08), f, -w + 0.6, w - 0.6, 2.6, 3.4, -1.8, 1.8);
    for (let i = 0; i < 4; i++) L.box(0x2a221b, f, -w + 1 + i * (w / 2), -w + 1.7 + i * (w / 2), 0, 0.9, -2.45, -2.38);
  }
  for (let i = 0; i < 6; i++) bricks(L, frame(302 + (i % 3) * 4.4, T, 294 + Math.floor(i / 3) * 3, 0.1), i % 2 ? red : P.mudBrickPale);
  cart(L, frame(316, T, 262, 1.9), red);
  donkey(b, [318, T, 261.3], 1.9);
  L.add(b);
});

// ------------------------------------------------------------------ after 1955

const pitch = prop('football-pitch', 1962, END, (b) => {
  const L = new Layers();
  const f = frame(118, T, 279, 0.06);
  L.box(mix(P.desertSand, P.nileMud, 0.22), f, -18, 18, 0, 0.04, -25, 25);
  const line = P.white;
  for (const s of [-1, 1]) {
    L.box(line, f, s * 17 - 0.07, s * 17 + 0.07, 0.04, 0.06, -24, 24);
    L.box(line, f, -17, 17, 0.04, 0.06, s * 24 - 0.07, s * 24 + 0.07);
    for (const x of [-2.6, 2.6]) L.box(line, f, x - 0.07, x + 0.07, 0, 2.3, s * 24 - 0.07, s * 24 + 0.07);
    L.box(line, f, -2.6, 2.6, 2.2, 2.34, s * 24 - 0.07, s * 24 + 0.07);
  }
  L.box(line, f, -17, 17, 0.04, 0.06, -0.07, 0.07);
  L.box(P.concreteRaw, f, 19, 20.4, 0, 0.5, -8, 8);
  L.add(b);
});
const tank = prop('water-tank', 1972, END, (b) => {
  const [x, z] = [306, 201];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    b.box(0.5, 13, 0.5, P.concreteRaw, { at: [x + Math.cos(a) * 3, T, z + Math.sin(a) * 3], ...flat });
  }
  for (const y of [4.4, 8.8]) b.cyl(3.35, 0.35, P.concreteRaw, { at: [x, T + y, z], segs: 10, ...flat });
  b.cyl(4.3, 4.6, P.concreteWhite, { at: [x, T + 13, z], segs: 14, ...flat });
  b.cyl(4.35, 1, P.hajjBlue, { at: [x, T + 14.8, z], segs: 14, ...flat });
  b.cone(4.5, 1.1, P.concreteRaw, { at: [x, T + 17.6, z], segs: 14, ...flat });
});
const lorries = prop('cars-lorry-yard', 1982, END, (b) => {
  const L = new Layers();
  const colors = [P.hajjBlue, 0x9c3a2c, P.khedivalOchre, P.white];
  for (let i = 0; i < 6; i++) lorry(L, frame(266 + i * 4.6, T, 222 + (i % 3) * 1.1, i === 3 ? 0.4 : 0.05), colors[i % 4], [P.redBrickInfill, P.desertSand, P.caneGreen, P.concreteRaw][i % 4], 4.6);
  kiosk(L, frame(264, T, 236, Math.PI), P.stuccoIvory, P.linenSail);
  for (let i = 0; i < 4; i++) L.heap(i % 2 ? P.rust : P.hajjBlue, frame(268.6 + i * 0.8, T, 236.4, 0), 0, 0, [[0.32, 0], [0.32, 0.9], [0, 0.92]], 7);
  for (let i = 0; i < 3; i++) bricks(L, frame(279 + i * 4, T, 236, 0), i === 1 ? P.concreteRaw : P.redBrickInfill);
  L.add(b);
});

for (const [x, z] of [[214, 252], [176, 262], [198, 270], [218, 279]]) reserve(x, z, 6, 6, 0, 1150, END);

export const terraceProps: SiteProp[] = [
  quarry, cutters('stones-cutters-1', -1900, -1050), cutters('stones-cutters-2', -300, 220),
  halt('carts-halt-donkeys', -1950, 90, false), halt('carts-halt-camels', 90, 700, true), halt('carts-halt-pilgrims', 1060, 1370, true),
  hills('rubbish-hills-1', 100, 420, 0.55, false), hills('rubbish-hills-2', 420, 1870, 1, false), hills('rubbish-hills-3', 1870, 1925, 0.8, true), hills('rubbish-hills-4', 1925, 1962, 0.3, false),
  ...domes, newCemetery, limeKilns('kilns-lime', 1840, 1935, 4.4), limeKilns('kilns-lime-ruined', 1935, 1995, 2), clamps, pitch, tank, lorries,
];
