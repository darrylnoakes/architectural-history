import { P, donkey, mix, tint, waterJars, type BuildingDef } from '@ah/kit';
import { MUD, SHADE, batch, door, drying, heap, logEnds, maybe, oneOf, oven, patches, pot, slit, stalks, trait, type Batch } from './shared';

/*
 * Two rows of five houses, back to back, inside one wall. A house is 4.8 m wide and 8.7 m deep: a
 * front room and a small open court beside it, one room across, and a store behind it that some
 * houses roof with a barrel vault. The street in front is 4.2 m wide, the one behind 3 m.
 */
const W = 4.8;
const D = 8.7;
const N = 5;
const X0 = -13.3;
const X1 = X0 + N * W;
const ZF = 8.1; // the fronts of the near row
const ZB = ZF - 2 * D; // the fronts of the far row
const FRONT = -2.9; // depth of the front room and the court
const MID = -5.8;

export const stateTerrace: BuildingDef = {
  id: 'state-terrace',
  name: 'Terrace in a planned town',
  style: 'Middle Kingdom state planning',
  date: 'about 1870 to 1650 BC',
  summary:
    'When a king of the Middle Kingdom founded a town to serve his pyramid or his temple, his surveyors drew it with a cord: straight streets, a wall round everything, and houses in blocks to two or three standard sizes. This is the smallest size, ten houses in two rows back to back. ' +
    'Each is about 5 metres by 9, with a front room, a small court, a living room and a store. They share every wall they can, which saves brick and labour. ' +
    'The people here worked for the state or the temple and drew rations of bread and beer. No terrace of this kind has been found on this bend of the Nile: it is shown here to stand for the planned towns of the time.',
  materials: ['sun-dried mud brick', 'mud plaster', 'palm logs and reeds', 'limestone gutter'],
  lookFor: [
    { label: 'Back to back', note: 'The two rows share a spine wall. Every house is the same width, and only the household’s own things on the roof tell one from another.', at: [-1.3, 4.0, -0.6] },
    { label: 'Barrel vault', note: 'Some back rooms have a vault of mud brick, laid in leaning rings so that it needs no timber to hold it up while it is built.', at: [-11, 3.9, 0.9] },
    { label: 'Stone gutter', note: 'A channel of limestone down the middle of the street. Petrie found one at Lahun and thought it the earliest street drain then known.', at: [-6, 0.2, 10.3] },
    { label: 'Roof stair', note: 'Steps of mud brick climb from the court. The roof is a second yard for sleeping, drying and storing fuel.', at: [-4.4, 2.3, 6.4] },
    { label: 'One gate', note: 'One wall encloses the block, with a single way in and out.', at: [12, 2.7, 12.6] },
  ],
  modelledOn:
    'The workers’ side of the town at Lahun, in the Fayum, some 400 kilometres to the north, which Flinders Petrie excavated in 1889 and 1890: some 220 small houses in straight rows, built for the people who served the pyramid of Senwosret II. The model shows ten and simplifies their plans. Nearer to this bend, the University of Pennsylvania (Josef Wegner) has excavated Wah-Sut at South Abydos, a planned town of about 1850 BC with blocks of large houses and other housing beside them.',
  build(b) {
    const mud = oneOf(b, 'mud', [MUD, mix(MUD, P.mudBrickEgypt, 0.4), P.mudBrickPale, tint(MUD, -0.04)]);
    const earth = tint(P.desertSand, -0.09);
    const vaulted = (k: number) => (b.variant === 0 ? [0, 2, 3, 6, 9].includes(k) : trait(b, `v${k}`) < 0.5);

    const house = (m: Batch, k: number, i: number, open: boolean): void => {
      const [a, d] = [-W / 2, W / 2], xw = 0.25;
      const skip = `b${i > 0 ? 'l' : ''}${i < N - 1 ? 'r' : ''}`;
      const c = tint(mud, (trait(b, `c${k}`) - 0.5) * 0.035);
      // the living room and the store behind it under one roof, or shown without it
      m.mud(a, d, -D, FRONT, 3.0, c, { skip, key: k + 3, open, sunk: 0.32 });
      if (open) {
        m.box(a + 0.28, 0.5, 0.06, 2.9, MID - 0.12, MID + 0.12, tint(c, -0.03));
        m.box(1.4, d - 0.28, 0.06, 2.9, MID - 0.12, MID + 0.12, tint(c, -0.03));
        m.loose(() => m.floor(-1.9, 0.6, -5.2, -3.6, 0.09, P.reedMat));
        m.taper(a + 0.28, a + 0.95, 0.06, 0.42, MID + 0.12, -3.2, 0.03, tint(c, 0.04));
        for (const [x, z, r] of [[1.75, -4.9, 0.24], [-1.6, -7.6, 0.33], [-0.8, -7.8, 0.3], [0.1, -7.7, 0.34], [1.4, -7.5, 0.26]]) pot(m, x, 0.06, z, r, r > 0.29 ? P.mudBrickPale : P.terracotta);
        m.loose(() => m.box(1.2, 1.9, 0.06, 0.2, -4.0, -3.6, P.silsilaSandstone));
      } else if (vaulted(k)) m.vault(a + 0.1, d - 0.1, -D + 0.2, MID, 2.66, 0.98, 'x', tint(P.mudBrickEgypt, 0.05), 4, true);
      const roof = 2.68;
      // the front room, its own low roof, and the court beside it open to the sky
      m.mud(a, xw, FRONT, 0, 2.6, tint(c, 0.01), { skip: `b${i > 0 ? 'l' : ''}`, key: k + 23, sunk: 0.3 });
      m.mudWall(xw, -0.17, d, -0.17, 2.15, 0.34, c, k + 40);
      m.mudWall(d - 0.15, 0, d - 0.15, FRONT, 2.35, 0.3, c, k + 60);
      m.floor(xw, d, FRONT, 0, 0.03, tint(earth, -0.04));
      m.steps(d - 1.05, d - 0.3, 0, roof, -0.45, FRONT + 0.02, 10, tint(c, 0.02));
      oven(b, m, 0.75, 0, -2.35, 0.36, k % 4 === 0 || trait(b, `f${k}`) < 0.2, 0.3);
      door(m, '+z', 0, -0.75, 0, 0.8, 1.75, trait(b, `d${k}`) < 0.5 ? P.palmLog : SHADE, tint(c, 0.06));
      slit(m, '+z', 0, -1.85, 1.75, 0.36, 0.28);
      logEnds(m, '+z', 0, a + 0.35, 0.0, 2.2, 0.75);
      if (trait(b, `p${k}`) < 0.6) patches(m, '+z', 0, [[-1.65, 0.15, 1.0, 0.8]], tint(c, -0.05));
      // what the household keeps on its roofs
      const r = trait(b, `r${k}`);
      if (!open) {
        if (r < 0.35) stalks(m, -0.9, roof, -4.3, 1.7, 3, P.wheatStubble, 0.1);
        else if (r < 0.6) drying(m, -0.6, -4.3, roof, 2.2, 1.5, oneOf(b, `dr${k}`, [P.reliefYellow, 0x7a3f28, P.wheatStubble]));
        else if (r < 0.8) for (const s of [0, 1]) pot(m, -1.7 + s * 0.6, roof, -3.7, 0.22 + s * 0.04, s ? P.terracotta : P.mudBrickPale);
        if (!vaulted(k) && r > 0.3) stalks(m, 0.4, roof, -7.3, 2.2, 4, tint(P.reedMat, -0.06), 0);
      }
      if (r > 0.55) pot(m, 0.55, 0, 0.32, 0.23);
    };

    batch(b, (m) => {
      m.floor(X0 - 0.35, 13.65, -12.65, 12.65, 0.012, earth);
      // the gutter down the street, and along the side lane to the gate
      const g = 10.25;
      m.box(X0, 12.2, 0, 0.07, g - 0.42, g + 0.42, P.thebanLimestone);
      m.floor(X0, 12.2, g - 0.14, g + 0.14, 0.085, 0x8b7b62);
      for (let x = X0 + 1.5; x < 12; x += 1.5) m.floor(x, x + 0.05, g - 0.42, g + 0.42, 0.08, tint(P.thebanLimestone, -0.14));
      m.box(11.6, 12.4, 0, 0.07, ZB - 1.6, g - 0.42, P.thebanLimestone);
      m.floor(11.86, 12.14, ZB - 1.6, g, 0.085, 0x8b7b62);
      const cut = b.cutaway ? 1 : -1;
      for (let i = 0; i < N; i++) {
        m.at(X0 + W * (i + 0.5), 0, ZF, () => house(m, i, i, i === cut));
        m.at(X0 + W * (i + 0.5), 0, ZB, () => house(m, N + i, N - 1 - i, false), Math.PI);
      }
      // the blank end of the rows, on the side lane
      patches(m, '+x', X1 - 0.02, [[5.6, 0.5, 2.0, 1.1], [1.6, 0.9, 1.8, 0.9], [-3.4, 0.4, 2.2, 1.2]], tint(P.mudBrickEgypt, 0.05));
      // the wall round it all, and the gate
      const wall = tint(mud, -0.03), h = 2.6;
      m.mudWall(-13.65, -12.5, -13.65, 12.65, h, 0.66, wall, 1);
      m.mudWall(13.65, 12.65, 13.65, -12.5, h, 0.66, wall, 2);
      m.mudWall(13.95, -12.65, -13.95, -12.65, h, 0.66, wall, 3);
      m.mudWall(-13.95, 12.65, 11.0, 12.65, h, 0.66, wall, 4);
      m.mud(10.5, 11.2, 12.2, 12.99, 2.95, tint(wall, 0.03), { sunk: 0.04, key: 5, t: 0.3 });
      m.mud(12.9, 13.95, 12.2, 12.99, 2.95, tint(wall, 0.03), { sunk: 0.04, key: 6, t: 0.3 });
      m.box(10.95, 13.15, 2.45, 2.72, 12.35, 12.9, P.palmLog, { under: true });
      m.box(12.72, 12.84, 0.05, 2.4, 11.2, 12.2, P.palmLog, { under: true }); // the leaf, standing open
      patches(m, '+z', 12.97, [[-8.5, 0.3, 2.6, 1.1], [1.5, 0.7, 2.0, 1.0], [6.4, 0.2, 1.8, 0.9]], tint(P.mudBrickEgypt, 0.05));
      patches(m, '-z', -12.97, [[-6, 0.5, 2.6, 1.2], [4.5, 0.3, 2.2, 0.9]], tint(P.mudBrickEgypt, 0.05));
      patches(m, '-x', -13.97, [[-6, 0.4, 2.4, 1.1], [5, 0.6, 2.0, 1.0]], tint(P.mudBrickEgypt, 0.05));
      // in the street
      heap(m, -12.3, 0, 11.6, 0.7, 0.45, tint(P.nileMud, 0.12));
      m.loose(() => {
        for (let i = 0; i < 3; i++) if (trait(b, `br${i}`) < 0.8) m.box(6.2 + i * 0.75, 6.85 + i * 0.75, 0, 0.35 + 0.18 * i, 11.5, 12.15, P.mudBrickEgypt); // bricks for repairs
      });
    });
    waterJars(b, [9.2, 0, 11.85], Math.PI, { n: 3, color: P.mudBrickPale });
    if (maybe(b, 'donkey', 0.6)) donkey(b, [2.2, 0, 11.3], 1.4, { panniers: true, saddle: P.reedMat });
    b.collider(N * W, 2 * D, { at: [(X0 + X1) / 2, 0, (ZF + ZB) / 2] });
    b.sym((s) => b.collider(0.66, 26, { at: [s * 13.65, 0, 0] }));
    b.collider(27.9, 0.66, { at: [0, 0, -12.65] });
    b.collider(25.1, 0.7, { at: [-1.4, 0, 12.65] });
  },
};
