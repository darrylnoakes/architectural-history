import { P, donkey, mix, tint, waterJars, type BuildingDef } from '@ah/kit';
import { MUD, SHADE, batch, door, drying, logEnds, maybe, oneOf, oven, patches, pot, shade, slit, stalks, trait, type Batch } from './shared';

/*
 * A street 2.6 m wide runs back from the gate at +Z between two rows of four houses, their back yards
 * against the village wall. A house is 5.6 m wide and 11.3 m deep: front room, high second room with a
 * column, a small room, and the kitchen yard with the stair to the roof.
 */
const W = 5.6;
const N = 4;
const SX = 1.3;
const Z0 = -12.2;
const Z1 = Z0 + N * W;
const D = 11.3;
const [A, B, C] = [-3.3, -7.2, -9.0];

export const walledVillage: BuildingDef = {
  id: 'walled-village',
  name: 'Walled village of craftsmen',
  style: 'New Kingdom state housing',
  date: 'about 1290 to 1070 BC',
  summary:
    'Eight houses stand in two rows along one street, inside a wall with one gate. The state built such villages for men whose work it wanted kept together: stonecutters, plasterers, draughtsmen and their families, who were paid in grain. ' +
    'Each house is a long strip: a front room with a raised brick platform, a higher room with a column, a small room, and an open kitchen at the back. Nothing grows here and there is no well, so water, fish and firewood come up from the valley on donkeys. ' +
    'The two best known villages of this kind served kings, at Thebes and at Amarna. A provincial town had no royal tombs to cut. Its temple may have housed craftsmen in the same way, but nothing on this bend proves it.',
  materials: ['sun-dried mud brick', 'mud plaster and whitewash', 'palm logs', 'limestone column bases', 'red ochre paint'],
  lookFor: [
    { label: 'One gate', note: 'The wall is only about two metres high: enough to mark who belonged inside, not to stand a siege.', at: [0, 2.9, 12.6] },
    { label: 'Water jars', note: 'Water was carried up from the valley and shared out here. At Deir el-Medina the state paid the water carriers.', at: [5.0, 1.3, 11.4] },
    { label: 'Brick platform', note: 'A box of brick in the front room, plastered and reached by a few steps. It may have been a household shrine, a bed or a place for childbirth: scholars disagree.', at: [2.5, 1.5, 0.1] },
    { label: 'Column', note: 'The second room is higher than the rest, with slits under its roof for light, and one palm-log column on a stone base.', at: [6.5, 2.9, 1.8] },
    { label: 'Kitchen yard', note: 'Oven, quern and bins stand in the open at the back, half shaded by mats, beside the stair to the roof.', at: [-11.4, 2.2, 7.3] },
  ],
  modelledOn:
    'Two state villages, simplified and reduced to eight houses. Deir el-Medina, on the west bank at Thebes, about 60 kilometres up the river, housed the men who cut the kings’ tombs; it was excavated by Bernard Bruyere for the French Institute between 1922 and 1951, and held some seventy houses inside its wall. The workmen’s village at Amarna is a square of 69 metres with 72 equal houses and one larger one.',
  build(b) {
    const mud = oneOf(b, 'mud', [MUD, mix(MUD, P.mudBrickEgypt, 0.4), P.mudBrickPale]);
    const paint = oneOf(b, 'paint', [P.reliefRed, P.reliefRed, P.palmLog]);

    const house = (m: Batch, k: number, i: number, open: boolean): void => {
      const [a, d] = [-W / 2, W / 2];
      const s = `${i > 0 ? 'l' : ''}${i < N - 1 ? 'r' : ''}`;
      const white = tint(mix(P.limewashNile, mud, 0.06 + trait(b, `w${k}`) * 0.14), 0);
      const yard = tint(mud, (trait(b, `y${k}`) - 0.5) * 0.04);
      const roofC = tint(mud, -0.02);
      const hA = 2.95, hB = 4.05, hC = 2.85;
      // three blocks one behind another, the middle one highest
      m.mud(a, d, A, 0, hA, white, { skip: 'b' + s, key: k + 2, roof: roofC, open });
      m.mud(a, d, B, A, open ? 3.0 : hB, white, { skip: open ? 'fb' + s : s, key: k + 12, roof: roofC, open });
      m.mud(a, d, C, B, hC, yard, { skip: 'f' + s, key: k + 22, roof: roofC });
      door(m, '+z', 0, 1.0, 0, 0.85, 1.85, trait(b, `d${k}`) < 0.7 ? tint(paint, -0.03) : SHADE, paint);
      slit(m, '+z', -0.03, -1.2, 1.95, 0.4, 0.3, paint);
      logEnds(m, '+z', 0, a + 0.5, d - 0.5, hA - 0.6, 1.1);
      patches(m, '+z', 0, [[-1.5, 0.08, 1.8, 0.4], [2.2, 0.06, 0.8, 0.5]], tint(mud, 0.01));
      if (open) {
        // the platform in the front room, its steps, and the doorways through
        m.box(a + 0.28, a + 2.1, 0.06, 0.85, A + 0.3, -1.45, P.limewashNile);
        m.pane('+x', a + 2.1, -2.6, -1.6, 0.95, 1.5, P.limewashNile, 0);
        for (const [z0, z1] of [[A + 0.3, -2.65], [-1.6, -1.45]]) m.box(a + 1.95, a + 2.1, 0.85, 1.5, z0, z1, P.limewashNile);
        m.pane('+x', a + 2.1, -2.5, -1.7, 0.2, 0.7, P.reliefRed, 0.02);
        m.box(a + 2.1, a + 2.4, 0.06, 0.45, -2.5, -1.8, tint(P.limewashNile, -0.03));
        for (const [z, u0, u1] of [[A, a + 0.28, 0.1], [A, 1.0, d - 0.28]]) m.box(u0, u1, 0.06, 2.95, z - 0.14, z + 0.14, white);
        m.turn([[0.42, 0], [0.4, 0.16], [0, 0.16]], 9, 0, 0.06, -5.2, P.thebanLimestone);
        m.turn([[0.17, 0.16], [0.15, 2.75], [0, 2.75]], 7, 0, 0.06, -5.2, P.reliefRed);
        m.taper(d - 1.15, d - 0.28, 0.06, 0.45, B + 0.35, A - 0.5, 0.03, P.limewashNile); // the divan
        m.loose(() => m.floor(-1.8, -0.6, -6.6, -4.2, 0.09, P.reedMat));
        for (const [x, z] of [[-2.1, -3.9], [-1.5, -3.95]]) pot(m, x, 0.06, z, 0.25);
        m.box(-0.3, 0.3, 0.06, 0.16, -4.1, -3.7, 0x6d6257); // a hearth
      } else {
        for (const u of [-1.4, 0, 1.4]) slit(m, '+z', A - 0.06, u, hB - 0.95, 0.34, 0.42, white);
      }
      for (const u of [-1, 1]) slit(m, '-z', C, u, 1.9, 0.38, 0.3);
      // the kitchen yard
      m.floor(a, d, -D, C, 0.03, tint(P.desertSand, -0.13));
      m.mudWall(d - 0.1, C, d - 0.1, -D, 2.0, 0.3, yard, k + 70);
      if (k >= N && i === 0) m.mudWall(a + 0.15, -D, a + 0.15, C, 2.0, 0.3, yard, k + 80);
      m.pane('-z', C, 1.2, 2.0, 0, 1.75, SHADE, 0.03);
      m.steps(a + 0.35, a + 1.1, 0, hC - 0.35, -D + 0.25, C - 0.02, 10, yard);
      oven(b, m, 2.1, 0, -10.75, 0.42, k % 3 === 0);
      const r = trait(b, `r${k}`);
      if (r < 0.6 || k === 0) shade(m, 0.3, 2.6, -11.2, -9.7, 0, 2.05, tint(P.reedMat, (r - 0.5) * 0.06));
      pot(m, 0.0, 0, -10.6, 0.27, P.mudBrickPale);
      m.loose(() => {
        m.box(-0.9, -0.3, 0, 0.32, -9.7, -9.35, P.silsilaSandstone); // the quern
      });
      // on the roofs
      if (r < 0.4) stalks(m, 0.7, hC - 0.35, -8.1, 2.4, 3, P.wheatStubble);
      else pot(m, 1.7, hC - 0.35, -7.8, 0.25);
      if (!open) {
        if (r > 0.65) shade(m, -1.6, 1.0, -2.9, -0.6, hA - 0.35, 1.7);
        else if (r > 0.3) drying(m, 0.4, -1.6, hA - 0.35, 2.4, 1.5, oneOf(b, `c${k}`, [0x7a3f28, P.reliefYellow, P.wheatStubble]));
        if (r < 0.75) {
          // a low vent, its mouth toward +Z: the plot's north
          m.at(0, hB - 0.35, -5.4, () => {
            m.box(-0.6, 0.6, 0, 0.12, -0.55, 0.55, white);
            m.face([[-0.6, 0.12, -0.55], [0.6, 0.12, -0.55], [0.6, 0.95, 0.5], [-0.6, 0.95, 0.5]], [0, 1, -1], white);
            for (const s of [-1, 1]) m.face([[s * 0.6, 0.12, -0.55], [s * 0.6, 0.12, 0.5], [s * 0.6, 0.95, 0.5]], [s, 0, 0], white);
            m.pane('+z', 0.5, -0.6, 0.6, 0.12, 0.95, SHADE, 0);
          }, k < N ? Math.PI / 2 : -Math.PI / 2);
        }
      }
    };

    batch(b, (m) => {
      m.floor(-12.9, 12.9, -12.6, 12.6, 0.012, tint(P.desertSand, -0.08));
      const cut = b.cutaway ? 2 : -1;
      for (let i = 0; i < N; i++) {
        m.at(SX, 0, Z0 + W * (i + 0.5), () => house(m, i, i, i === cut), -Math.PI / 2);
        m.at(-SX, 0, Z0 + W * (i + 0.5), () => house(m, N + i, N - 1 - i, false), Math.PI / 2);
      }
      // the village wall, thin and only head high and a little more, and its gate
      const wall = tint(mud, -0.03), h = 2.15;
      m.mudWall(-12.95, -12.4, -12.95, 12.6, h, 0.5, wall, 1);
      m.mudWall(12.95, 12.6, 12.95, -12.4, h, 0.5, wall, 2);
      m.mudWall(13.15, -12.5, -13.15, -12.5, h, 0.5, wall, 3);
      m.mudWall(-13.15, 12.6, -1.1, 12.6, h, 0.5, wall, 4);
      m.mudWall(1.1, 12.6, 13.15, 12.6, h, 0.5, wall, 5);
      for (const s of [-1, 1]) m.mud(s > 0 ? 0.75 : -1.6, s > 0 ? 1.6 : -0.75, 12.15, 13.0, 2.75, P.limewashNile, { sunk: 0.04, t: 0.3, key: 8 + s });
      m.box(-1.25, 1.25, 2.3, 2.55, 12.3, 12.85, paint, { under: true });
      m.box(-0.72, -0.62, 0.05, 2.28, 11.3, 12.2, P.palmLog, { under: true });
      // the doorkeeper's bench and mat, and the lamp in its niche
      m.taper(-5.4, -2.2, 0, 0.42, 11.6, 12.3, 0.03, wall);
      shade(m, -5.6, -2.0, 10.9, 12.3, 0, 2.2);
      m.pane('+z', 13.0, 1.02, 1.32, 1.35, 1.65, SHADE, 0.01);
      m.pane('+z', 13.0, 1.12, 1.22, 1.4, 1.55, P.windowLit, 0.02);
      b.light([1.2, 0, 13.6], 1.8, 0xff9a48);
    });
    waterJars(b, [5.0, 0, 11.6], Math.PI, { n: 4, color: P.mudBrickPale, roof: true });
    donkey(b, [2.1, 0, 11.3], -1.9, { panniers: P.mudBrickPale, saddle: P.reedMat });
    if (maybe(b, 'second', 0.4)) donkey(b, [7.8, 0, 11.4], 1.7, { panniers: true, saddle: P.reedMat });
    b.sym((s) => {
      b.collider(D, N * W, { at: [s * (SX + D / 2), 0, (Z0 + Z1) / 2] });
      b.collider(0.5, 25.6, { at: [s * 12.95, 0, 0] });
      b.collider(12.4, 0.6, { at: [s * 6.95, 0, 12.6] });
    });
    b.collider(26.3, 0.5, { at: [0, 0, -12.5] });
  },
};
