import { P, mix, tint, type BuildingDef } from '@ah/kit';
import { batch, bed, door, hand, heater, oneOf, table, trait, tree, type Batch } from './shared';

/*
 * One block, 18 x 13.6 on the ground, on a plot of 24: side walls nearly blank, so it may stand close to its
 * neighbours. Shops to the street (+z) behind a row of square columns, four storeys of flats with a balcony
 * right across each, and a top storey set back.
 */
const X = 9, ZF = 6.0, ZB = -7.6, SHOP = 3.4; // the shop fronts stand behind the columns at z 3.4
const G = 3.7, FH = 3.0, N = 4, TOP = G + N * FH, SET = 2.9, ZS = 2.8; // front of the set-back storey
const BAL = 1.45;
const CX = 3.2; // the cut: everything of the flats in front, right of here

export const polykatoikia: BuildingDef = {
  id: 'polykatoikia',
  name: 'Block of flats built on shares',
  style: 'Post-war polykatoikia',
  date: '1955 to about 1985',
  summary:
    'Shops, four floors of flats and a sixth storey set back from the street. The frame is reinforced concrete, the walls are hollow brick, and a balcony runs the whole width of every floor. This is the commonest building of the Greek town. ' +
    'Most were put up by an arrangement called antiparochi. The owner of an old house gave the plot to a builder and got some of the new flats in return, often two or three; the builder sold the rest, many of them before they were finished. No bank was needed. It worked because a law of 1929 had let each floor or flat have its own owner. ' +
    'In the civil war of 1946 to 1949 between the government and the communist-led Democratic Army, people of the hill villages moved, or were moved by the army, into the towns. They and their children were among those who needed homes.',
  materials: ['reinforced concrete frame', 'hollow brick, rendered', 'terrazzo', 'iron rails', 'canvas awnings'],
  lookFor: [
    { label: 'Balconies right across', note: 'An outdoor room for every flat. In summer people eat, talk and sleep there.', at: [-2, 11.3, 7.5] },
    { label: 'Awnings', note: 'Canvas on iron arms, let down against the afternoon sun. Each flat chooses its own colour, or the owners agree on one.', at: [-6, 9.2, 7.2] },
    { label: 'Shops behind columns', note: 'The frame carries the house, so the ground floor can be all glass, with a covered pavement in front.', at: [-3, 2.6, 5.9] },
    { label: 'Set-back top', note: 'The building rules let the highest storey rise only behind a line, to keep light in the street.', at: [-4, 17.6, 2.9] },
    { label: 'Rooms on slabs', note: 'Each floor is a thin plate of concrete on columns. Walls of brick can go anywhere, and flats on two floors need not match.', at: [6.4, 7.4, 5.6] },
  ],
  modelledOn:
    'Generic: the usual town block of 1955 to 1985, after studies of Athens and smaller towns. The floors, flats and shops shown here are typical and not those of a real address.',
  influences: ['domino-frame'],
  revisions: [
    { year: 1980, note: 'The first solar water heaters have come to the roof, bought flat by flat. They had been made in Greece since 1974, and dear oil helped to sell them.' },
    { year: 2012, note: 'After 2008 the country fell into a deep debt crisis. Two of the three shops have shut, one with a blank sign waiting for a tenant, and hardly any new blocks are being built.' },
  ],
  build(b) {
    const h = hand(b), cut = b.cutaway, hero = b.variant === 0;
    const y80 = b.since(1980), y12 = b.since(2012);
    const t = (n: string, i: number) => trait(b, n + i);
    const wall = oneOf(b, 'wall', [P.concreteWhite, 0xe6dcc6, 0xd9cbb4, 0xe3e3dc, 0xd8cfc6]);
    const slab = tint(P.concrete, 0.05), band = oneOf(b, 'band', [P.whiteRender, 0xb9ab93, 0x9fb0ae, 0xc48a66]);
    const canvas = oneOf(b, 'canvas', [P.awningCanvas, 0x4c7a5c, 0x3f6c94, 0xb08a3c]), stripe = tint(canvas, 0.16);
    const solid = hero ? false : t('solid', 0) < 0.4; // concrete parapets instead of iron rails
    const y = (f: number) => G + f * FH;

    /** A glazed double door to the balcony, with its rolled or half-lowered shutter. */
    const french = (m: Batch, side: '+z' | '-z', p: number, x: number, y0: number, w: number, hh: number, k: number) => {
      m.pane(side, p, x - w / 2 - 0.08, x + w / 2 + 0.08, y0, y0 + hh + 0.08, P.whiteRender, 0.02);
      m.pane(side, p, x - w / 2, x + w / 2, y0 + 0.04, y0 + hh, P.windowDark, 0.04);
      m.pane(side, p, x - 0.03, x + 0.03, y0 + 0.04, y0 + hh, P.whiteRender, 0.055);
      const drop = [0, 0.35, 0.75, 1][k % 4];
      if (drop) m.pane(side, p, x - w / 2, x + w / 2, y0 + hh * (1 - drop), y0 + hh, 0xb9b3a2, 0.07);
    };
    const awning = (m: Batch, x0: number, x1: number, y0: number, z: number, out: number, drop: number) => {
      m.loose(() => {
      const n = 5, f = (u: number, k: number): [number, number, number] => [x0 + ((x1 - x0) * u) / n, y0 - (k ? drop : 0), z + (k ? out : 0)];
      for (let i = 0; i < n; i++) {
        const c = i % 2 ? stripe : canvas, [p, q, r, s] = [f(i, 1), f(i + 1, 1), f(i + 1, 0), f(i, 0)];
        m.face([p, q, r, s], c); m.face([s, r, q, p], tint(c, -0.08));
        m.pane('+z', z + out, p[0], q[0], p[1] - 0.22, p[1], c, 0);
      }
      });
    };

    batch(b, (m) => {
      // ground, pavement, a drive down one side
      m.floor(-11.8, 11.8, -8.9, 8.9, 0.02, P.concrete);
      m.floor(-11.8, 11.8, ZF + 0.5, 8.9, 0.04, P.paving);
      m.floor(-11.7, -X, -8.8, 5.5, 0.045, mix(P.earth, P.vineLeaf, 0.35));
      m.floor(-X, X, SHOP, ZF + 0.5, 0.05, P.terrazzo);

      // the ground floor: shops set back behind the columns, the entrance in the middle
      m.box(-X, X, 0, G - 0.3, ZB, SHOP, wall, { top: false });
      const cols = [-8.8, -5.2, -1.5, 1.5, 5.2, 8.8];
      for (const x of cols) m.box(x - 0.2, x + 0.2, 0, G - 0.3, ZF - 0.45, ZF - 0.05, P.concreteWhite, { top: false });
      for (const [i, [a, d]] of [[-8.7, -5.3], [-5.1, -1.5], [1.5, 8.7]].entries()) {
        const n = i === 2 ? 4 : 2, w = (d - a) / n;
        for (let q = 0; q < n; q++) { m.pane('+z', SHOP, a + q * w + 0.05, a + (q + 1) * w - 0.05, 0.45, 2.55, P.windowDark, 0.03); m.pane('+z', SHOP, a + q * w + 0.05, a + (q + 1) * w - 0.05, 0.06, 0.4, tint(P.concrete, -0.05), 0.03); }
        m.box(a, d, 2.65, 3.25, SHOP, SHOP + 0.14, [0x4d6f7c, 0xa85a45, 0x6d7d55][(i + Math.floor(t('sign', 0) * 3) * (hero ? 0 : 1)) % 3]); // sign boards, left without words
        m.pane('+z', SHOP, a + w - 0.42, a + w + 0.42, 0.06, 2.5, tint(P.windowDark, 0.12), 0.05);
      }
      m.pane('+z', SHOP, -1.3, 1.3, 0.06, 2.9, P.terrazzo, 0.03);
      m.pane('+z', SHOP, -0.75, 0.75, 0.06, 2.45, P.windowDark, 0.05); m.pane('+z', SHOP, -0.04, 0.04, 0.06, 2.45, P.iron, 0.07);
      m.pane('+z', SHOP, 0.9, 1.15, 1.2, 1.75, P.steel, 0.05); // the bells
      m.box(-1.3, 1.3, 0, 0.14, SHOP, SHOP + 0.7, P.terrazzo);

      // the flats
      if (!cut) m.box(-X, X, G - 0.3, TOP, ZB, ZF, wall, { top: false, under: true });
      else {
        const zc = 0.6; // the flats are open to here
        m.box(-X, CX, G - 0.3, TOP, ZB, ZF, wall, { top: false, under: true });
        m.box(CX, X, G - 0.3, TOP, ZB, zc, wall, { top: false });
        for (let f = 0; f <= N; f++) m.box(CX, X, y(f) - 0.22, y(f), zc, ZF, slab, { under: true });
        for (let f = 0; f < N; f++) {
          const yy = y(f);
          for (const x of [5.2, 8.8]) m.box(x - 0.16, x + 0.16, yy, yy + FH - 0.22, ZF - 0.4, ZF - 0.06, P.concreteWhite, { top: false });
          m.pane('+z', zc, CX, X, yy, yy + FH - 0.22, [0xe9dcc0, 0xcfd9d2, 0xe6d3c2, 0xdfe0d2][f], 0.01);
          m.pane('+z', zc, 4.0, 4.8, yy, yy + 2.05, P.cedarBeam, 0.03);
          m.box(6.55, 6.65, yy, yy + FH - 0.22, zc, 3.9, 0xe9e4d8, { top: false });
          m.floor(CX, X, zc, ZF, yy + 0.015, f % 2 ? 0x9c7a55 : P.terrazzo);
          // no two families furnish alike
          if (f % 2 === 0) { bed(m, 7.8, yy, 1.8, 1.5, 2.0, 0.4, [0x6f8fb0, 0, 0xb5645a][f]); table(m, 5.0, yy, 3.6, 1.3, 0.9); m.loose(() => { m.box(3.4, 4.0, yy, yy + 1.7, 2.2, 3.0, P.cedarBeam); }); }
          else m.loose(() => { m.box(6.8, 8.8, yy, yy + 0.42, 1.0, 1.8, 0x5f7a5a); m.box(6.8, 8.8, yy + 0.42, yy + 0.85, 0.75, 1.1, 0x5f7a5a); bed(m, 5.9, yy, 1.8, 1.0, 1.9, 0.4, 0xd0a24e); table(m, 7.6, yy, 3.7, 1.2, 0.8, P.cedarBeam, 0.45); m.box(3.35, 3.75, yy, yy + 0.75, 3.4, 4.3, P.oakDark); m.box(3.4, 3.7, yy + 0.75, yy + 1.15, 3.6, 4.15, 0x3a3d40); });
        }
      }
      for (let f = 0; f < N; f++) {
        const yy = y(f), x1 = cut ? CX : X;
        // front: a slab right across, a rail, a screen between the two flats
        m.box(-X, x1, yy - 0.2, yy, ZF, ZF + BAL, slab, { under: true });
        const e = ZF + BAL - 0.04;
        if (solid) { m.box(-X, x1, yy, yy + 0.85, e - 0.08, e, band); m.rod([-X, yy + 1.05, e - 0.04], [x1, yy + 1.05, e - 0.04], 0.05, P.iron); }
        else {
          m.rod([-X, yy + 1.0, e], [x1, yy + 1.0, e], 0.06, P.iron); m.rod([-X, yy + 0.12, e], [x1, yy + 0.12, e], 0.05, P.iron);
          const n = Math.round((x1 + X) / 0.6);
          for (let i = 0; i <= n; i++) { const x = -X + (i * (x1 + X)) / n; m.pane('+z', e, x - 0.02, x + 0.02, yy, yy + 1, P.iron, 0); }
        }
        for (const x of cut ? [-X] : [-X, X]) { m.rod([x, yy + 1.0, ZF], [x, yy + 1.0, e], 0.06, P.iron); m.rod([x, yy + 0.5, ZF], [x, yy + 0.5, e], 0.04, P.iron); }
        m.box(-0.05, 0.05, yy, yy + 2.1, ZF, e, tint(band, -0.03));
        for (const [q, x] of [-7.2, -4.4, -1.6, 1.6, 4.4, 7.2].entries()) {
          if (cut && x > CX - 1.2) continue;
          french(m, '+z', ZF, x, yy, q % 3 === 1 ? 2.0 : 1.5, 2.2, Math.floor(t('sh', f * 6 + q) * 4));
          if (((q + f * 2 + (hero ? 1 : Math.floor(t('aw', 0) * 3))) % 3) === 0) awning(m, x - 1.2, x + 1.2, yy + FH - 0.28, ZF + 0.05, BAL + 0.05, 0.75);
        }
        // back: shorter balconies for the kitchens, small windows, the lit stair in the middle
        for (const s of [-1, 1]) {
          m.box(s > 0 ? 3.4 : -7.6, s > 0 ? 7.6 : -3.4, yy - 0.18, yy, ZB - 1.15, ZB, slab, { under: true });
          m.pane('-z', ZB - 1.12, s > 0 ? 3.4 : -7.6, s > 0 ? 7.6 : -3.4, yy, yy + 0.95, band, 0); m.pane('+z', ZB - 1.12, s > 0 ? 3.4 : -7.6, s > 0 ? 7.6 : -3.4, yy, yy + 0.95, band, 0);
          french(m, '-z', ZB, s * 5.9, yy, 0.95, 2.15, Math.floor(t('bk', f * 2 + s) * 3));
          m.pane('-z', ZB, s * 4.2 - 0.5, s * 4.2 + 0.5, yy + 1.05, yy + 2.1, P.windowDark, 0.03);
          m.pane('-z', ZB, s * 2.2 - 0.3, s * 2.2 + 0.3, yy + 1.4, yy + 2.1, P.windowDark, 0.03);
        }
        m.pane('-z', ZB, -0.7, 0.7, yy - 0.9, yy + 0.9, tint(P.windowDark, 0.1), 0.03);
        for (const s of [-1, 1]) if (!(cut && s > 0)) m.pane(s > 0 ? '+x' : '-x', s * X, -1.6, -0.7, yy + 1.1, yy + 2.1, P.windowDark, 0.03);
        for (const s of [-1, 1]) m.pane(s > 0 ? '+x' : '-x', s * X, ZB, cut && s > 0 ? 0.6 : ZF, yy - 0.25, yy, slab, 0.02);
      }
      for (const s of [-1, 1]) m.box(s * 5.9 - 0.4, s * 5.9 + 0.4, 0, 1.0, ZB - 0.55, ZB, tint(P.concrete, -0.05));
      door(m, '-z', ZB, -2.4, 0.05, 1, 2.1, P.iron, P.concrete); door(m, '-z', ZB, 5.2, 0.05, 1, 2.1, P.iron, P.concrete);

      // the roof terrace, the set-back storey, the stair head
      m.floor(-X, X, ZB, ZF, TOP + 0.02, P.terrazzo);
      m.box(-X, X, TOP - 0.2, TOP + 0.02, ZF, ZF + 0.35, slab, { under: true });
      m.box(-X, X, TOP, TOP + 0.75, ZF - 0.12, ZF, band); m.rod([-X, TOP + 1.05, ZF - 0.06], [X, TOP + 1.05, ZF - 0.06], 0.05, P.iron);
      for (const s of [-1, 1]) m.box(s > 0 ? X - 0.14 : -X, s > 0 ? X : -X + 0.14, TOP, TOP + 0.95, ZS, ZF - 0.12, band);
      const yt = TOP + SET;
      m.box(-X, X, TOP, yt, ZB, ZS, wall, { top: false });
      m.box(-X - 0.12, X + 0.12, yt - 0.18, yt + 0.06, ZB - 0.12, ZS + 0.6, slab, { under: true });
      for (const [q, x] of [-6.6, -3, 3, 6.6].entries()) { french(m, '+z', ZS, x, TOP, 1.8, 2.2, Math.floor(t('top', q) * 3)); m.pane('-z', ZB, x - 0.5, x + 0.5, TOP + 1.05, TOP + 2.1, P.windowDark, 0.03); }
      awning(m, 4.6, 8.2, yt - 0.3, ZS + 0.05, 1.9, 0.6);
      for (const [x, z] of [[-7.8, 5.3], [-6.4, 5.4], [-2.2, 5.4], [2.6, 5.4]]) { m.box(x - 0.3, x + 0.3, TOP, TOP + 0.4, z - 0.22, z + 0.22, P.brickOrange, { top: false }); m.turn([[0.3, 0.35], [0.42, 0.7], [0, 1.15]], 5, x, TOP, z, P.citrusLeaf); }
      m.box(-1.8, 1.8, yt, yt + 2.3, -5.2, -1.2, wall); m.pane('+z', -1.2, -0.45, 0.45, yt + 0.06, yt + 2, P.iron, 0.03);
      for (const [x, z] of [[-1.1, -4.4], [1.0, -4.5]]) { m.turn([[0.5, 0], [0.5, 1.0], [0, 1.08]], 7, x, yt + 2.3, z, P.steel); }
      for (const [x, z, v] of [[-4.5, -1.5, 0.3], [-7, -4.5, -0.4], [4.2, -5.8, 0.8]]) {
        m.rod([x, yt, z], [x, yt + 3, z], 0.06, P.steel);
        for (const [k, w] of [[2.3, 0.7], [2.6, 0.55], [2.9, 0.4]]) m.rod([x - Math.cos(v) * w, yt + k, z - Math.sin(v) * w], [x + Math.cos(v) * w, yt + k, z + Math.sin(v) * w], 0.04, P.steel);
      }
      m.box(6.9, 7.5, yt, yt + 1.5, -6.6, -6.0, wall);

      // a bitter orange in the pavement, a shrub or two down the side
      for (const x of [-7, 7]) tree(m, 'round', x, 0, 7.75, 2.8, x + 8);
      for (const z of [-6, -2.5, 1.5]) tree(m, 'bush', -10.4, 0, z, 1.2, z + 7);
    }, h);

    if (y80) batch(b, (m) => {
      for (const x of [-7.8, -5.9, -3.6, 3.4, 5.2, 7.6]) heater(m, x, TOP + SET + 0.06, 1.0);
    }, h);

    if (y12) batch(b, (m) => {
      // two shops shut: ribbed shutters down, one sign painted out, bills left without words
      for (const [a, d] of [[-5.1, -1.5], [1.5, 8.7]]) {
        m.box(a + 0.03, d - 0.03, 0.06, 2.6, SHOP + 0.06, SHOP + 0.1, 0x9da19f);
        for (let q = 1; q < 6; q++) m.pane('+z', SHOP + 0.1, a + 0.03, d - 0.03, 0.06 + q * 0.42, 0.11 + q * 0.42, 0x7f8482, 0.01);
      }
      m.box(1.46, 8.74, 2.62, 3.28, SHOP + 0.14, SHOP + 0.2, P.white);
      for (const [x, k, c] of [[-4.4, 0, 0xe3d9a6], [-3.9, 0.15, P.cream], [2.6, 0.1, 0xd9b765], [3.2, -0.05, P.cream]] as const) m.pane('+z', SHOP + 0.1, x - 0.2, x + 0.2, 1.2 + k, 1.75 + k, c, 0.03);
      m.box(5.4, 7.2, 1.1, 1.9, SHOP + 0.12, SHOP + 0.15, 0xd8a13a); // the agent's yellow board, blank
    }, h);
    b.collider(18, 11, { at: [0, 0, -2.1] });
    b.light([0, 0, 5.4], 5, 0xffe0b0);
  },
};
