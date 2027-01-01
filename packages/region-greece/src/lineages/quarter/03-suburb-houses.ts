import { P, mix, tint, type BuildingDef } from '@ah/kit';
import { SHADE, batch, bed, door, hand, jar, maybe, oneOf, table, trait, tree, win, type Batch } from './shared';

/*
 * Wall to wall toward its left (x -11.6), a street corner on its right. Row of five plots 3 x 6 m, one plot
 * 6 x 8 m, the street along the front (+z) with a pump. Behind, plots are pegged out for the next families.
 */
const ZF = 4.2; // the street front
const X0 = -11.6, W = 3, DEEP = 3.6, HB = 3.15, HF = 2.05;
const BX0 = 4.0, BX1 = 10.0;

export const suburbHouses: BuildingDef = {
  id: 'suburb-houses',
  name: 'The suburb for the war’s homeless',
  style: 'Planned refugee suburb',
  date: '1828 to about 1835',
  summary:
    'Five houses of one room each, wall to wall, on plots three metres wide and six deep. The War of Independence had filled the towns with people who had lost their homes. ' +
    'In April 1828 the government of Ioannis Kapodistrias had the huts round Nafplio counted: 2,158 people in 662 huts. The engineer Stamatis Voulgaris drew a new suburb of straight streets for them, and Kapodistrias named it Pronoia, “care” or “providence”. ' +
    'Ninety-six small houses, which the record calls huts, were handed over on 24 May; two days later plague broke out and the work stopped. By November 1830 larger houses were taking their place, like the one at the corner.',
  materials: ['rubble', 'limewash', 'matting or reeds on poles', 'curved clay tiles on the larger house'],
  lookFor: [
    { label: 'Equal plots', note: 'Every family had the same three metres of street. The whole suburb was ruled out in rectangles.', at: [-7.1, 2.2, 4.3] },
    { label: 'A front two metres high', note: 'A door and one window. The single slope of roof rises away from the street.', at: [-10.1, 1.5, 4.3] },
    { label: 'Roof of matting', note: 'The first roofs were probably of matting or reeds. Tiles came as families could pay for them.', at: [-4.1, 2.9, 2.2] },
    { label: 'The larger kind', note: 'In November 1830 Kapodistrias wrote that the huts of two years before were giving way to large, decent houses.', at: [7, 3.2, 4.3] },
    { label: 'Pegged plots', note: 'The poorest carried their old hut to a new plot and went on living in it. From June 1831 they owed nothing for the ground while they lived in it.', at: [-6, 1.6, -6.2] },
  ],
  modelledOn:
    'Pronoia, outside Nafplio, from one local study in the Argolic Archival Library, which gives all the figures here. Voulgaris’ own plans are lost; later plans show the grid. A few of the small houses still stand. The larger house, the pump, the yards and everything inside are inferred.',
  influences: ['french-engineers'],
  build(b) {
    const h = hand(b), cut = b.cutaway, hero = b.variant === 0;
    const t = (n: string, i: number) => trait(b, n + i);
    const k = (HB - HF) / DEEP;
    const lime = P.limewash, tall = !hero && t('tall', 0) < 0.45;

    const small = (m: Batch, i: number) => {
      const x0 = X0 + i * W, x1 = x0 + W, xc = x0 + W / 2, zb = ZF - DEEP, open = cut && (i === 1 || i === 2);
      const c = tint(hero ? [lime, lime, tint(0xe9d9b4, 0), lime, lime][i] : [lime, lime, lime, 0xe9d9b4, 0xdfe3df][Math.floor(t('c', i) * 5)], (t('v', i) - 0.5) * 0.04);
      const tiled = hero ? i === 0 || i === 3 : t('tiled', i) < 0.4, dx = xc + (i % 2 ? 0.7 : -0.7), wx = 2 * xc - dx;
      // side walls shared with the neighbours
      m.flank(x0 - (i ? 0.17 : 0), x0 + (i ? 0.17 : 0.34), 0, zb, HB, ZF - 0.02, HF, c);
      if (i === 4) m.flank(x1 - 0.34, x1, 0, zb, HB, ZF - 0.02, HF, c);
      const a = x0 + (i ? 0.17 : 0.02), d = x1 - (i < 4 ? 0.17 : 0.02);
      m.box(a, d, 0, HB - 0.13, zb, zb + 0.35, c); m.pane('-z', zb, a, d, HB - 0.13, HB, c, 0); // kept under the slope of the roof
      m.box(a, d, 0, open ? 0.9 : HF, ZF - 0.35, ZF, c);
      m.floor(a, d, zb, ZF, 0.05, tint(P.earth, 0.1));
      m.stones('+z', ZF, a, d, 0.03, 0.45, P.rubble, i * 9 + Math.floor(t('k', i) * 99), { w: 0.5, h: 0.21, share: 0.5 });
      if (open) m.pane('+z', ZF, dx - 0.4, dx + 0.4, 0.02, 0.9, oneOf(b, 'door' + i, [0x55728a, P.oakDark, 0x7c4a36]), 0.05);
      else {
        door(m, '+z', ZF, dx, 0.02, 0.8, 1.72, hero ? [0x55728a, P.oakDark, 0x5b6b4a, 0x55728a, P.oakDark][i] : [0x55728a, P.oakDark, 0x5b6b4a, 0x7c4a36][Math.floor(t('dc', i) * 4)], P.cedarBeam);
        m.pane('+z', ZF, wx - 0.28, wx + 0.28, 0.95, 1.6, SHADE, 0.03);
        m.pane('+z', ZF, wx - 0.62, wx - 0.3, 0.92, 1.63, P.oakDark, 0.06);
        const e = ZF + 0.28, ye = HF - 0.28 * k + 0.02;
        if (tiled) m.lean(x0 - 0.02, x1 + 0.02, e, ye, zb - 0.12, HB + 0.12 * k + 0.02, tint(P.coppi, (t('tl', i) - 0.5) * 0.06), 5);
        else {
          m.slope(x0 - 0.02, x1 + 0.02, zb - 0.12, HB + 0.12 * k + 0.02, e, ye, mix(P.reedMat, P.thatchOld, t('m', i) * 0.8), 0.14);
          for (const u of [0.25, 0.7]) { const q = e + (zb - e) * u, y = ye + (HB - ye) * u + 0.2; m.rod([x0, y, q], [x1, y, q], 0.09, P.cedarBeam); }
        }
      }
      m.pane('-z', zb, xc - 0.42, xc + 0.42, 0.05, 1.75, P.oakDark, 0.03);
      // the yard behind: walls, a lean-to for cooking
      const zy = ZF - 6;
      m.box(x0, x0 + 0.22, 0, 1.45, zy, zb, tint(P.rubble, 0.04));
      if (i === 4) m.box(x1 - 0.22, x1, 0, 1.45, zy, zb, tint(P.rubble, 0.04));
      m.box(x0 + 0.22, x1 - 1.05, 0, 1.45, zy, zy + 0.22, tint(P.rubble, 0.02));
      if (t('cook', i) < 0.6) { m.slope(x0 + 0.22, x0 + 1.5, zy + 0.1, 1.5, zb, 1.95, P.reedMat, 0.06); m.box(x0 + 0.3, x0 + 0.9, 0, 0.45, zy + 0.3, zy + 0.9, P.rubble); }
      else jar(m, x0 + 0.7, 0.03, zy + 0.7, 0.7);
      if (open) {
        const f = i === 1 ? 1 : -1;
        bed(m, xc + 0.72 * f, 0.05, zb + 1.35, 1.0, 1.9, i === 1 ? 0.3 : 0.08, i === 1 ? 0x9c5a48 : 0x5f7488);
        if (i === 1) { table(m, xc - 0.7, 0.05, zb + 1.1, 0.8, 0.8, P.cedarBeam, 0.42); m.loose(() => { m.box(xc - 1.2, xc - 0.5, 0.05, 0.5, zb + 2.1, zb + 2.55, P.oakDark); }); }
        else { bed(m, xc + 0.6, 0.05, zb + 1.3, 0.75, 1.6, 0.08, 0xb89a4e); jar(m, xc + 1.0, 0.05, zb + 2.7, 0.6); }
        m.pane('+z', zb + 0.35, xc - 0.42, xc + 0.42, 0.05, 1.75, P.cedarBeam, 0.02);
        m.rod([x0 + 0.2, 2.1, zb + 0.5], [x1 - 0.2, 2.1, zb + 0.5], 0.05, P.cedarBeam);
      }
    };

    batch(b, (m) => {
      m.floor(-11.7, 11.7, -8.8, 8.8, 0.02, mix(P.earth, P.summerGrass, 0.45));
      m.floor(-11.7, 11.7, ZF, 8.8, 0.035, tint(P.earth, 0.12));
      m.floor(10.4, 11.7, -8.8, ZF, 0.035, tint(P.earth, 0.12));
      m.floor(-11.7, 10.4, -4.1, -2.1, 0.035, tint(P.earth, 0.08));
      m.box(X0, 10.2, 0, 0.12, ZF, ZF + 0.7, P.paving); // a curb of rough slabs along the fronts
      for (let i = 0; i < 5; i++) small(m, i);

      // the larger house of 1830
      const z0 = ZF - 8, H = tall ? 6.1 : 3.7, c = oneOf(b, 'big', [0xeadfc4, lime, 0xdcb98f, 0xd9a78a]), sh = oneOf(b, 'sh', [0x5b6b4a, 0x55728a, P.oakDark]);
      m.box(BX0, BX1, 0, H, z0, ZF, c, { top: false });
      m.box(BX0 - 0.03, BX1 + 0.03, 0, 0.45, z0 - 0.03, ZF + 0.03, P.fieldStone);
      m.stones('+z', ZF + 0.03, BX0, BX1, 0.02, 0.45, P.fieldStone, 3, { w: 0.6, h: 0.22, share: 0.5, n: 0.01 });
      for (const x of [BX0, BX1]) m.box(x - (x === BX0 ? 0.03 : 0.42), x + (x === BX0 ? 0.42 : 0.03), 0.45, H, ZF - 0.42, ZF + 0.04, P.fieldStone, { top: false });
      m.box(BX0 - 0.1, BX1 + 0.1, H - 0.18, H, z0 - 0.1, ZF + 0.1, tint(c, 0.04), { under: true });
      m.tiles(BX0, BX1, z0, ZF, H, 1.65, P.coppi, { ov: 0.35, v0: 0, v1: 0.12, wall: c, n: 8 });
      const xm = (BX0 + BX1) / 2;
      m.box(xm - 0.7, xm + 0.7, 0, 0.42, ZF, ZF + 0.55, P.paving);
      door(m, '+z', ZF, xm, 0.42, 1.0, 2.1, sh, P.fieldStone);
      for (let f = 0; f < (tall ? 2 : 1); f++) {
        const y = 1.15 + f * 2.75;
        for (const u of f ? [-2, 0, 2] : [-2, 2]) win(m, '+z', ZF, xm + u, y, 0.8, 1.35, P.fieldStone, sh);
        for (const u of [-1.6, 1.6]) win(m, '-z', z0, xm + u, y, 0.75, 1.2, P.fieldStone, sh);
        for (const u of [-1.6, 1.9]) win(m, '+x', BX1, u, y, 0.75, 1.3, P.fieldStone, sh);
      }
      door(m, '-z', z0, xm, 0.05, 0.9, 1.95, P.oakDark, P.fieldStone);
      m.box(BX0 + 0.5, BX0 + 1.1, H, H + 2.1, 1.2, 1.8, c); m.box(BX0 + 0.42, BX0 + 1.18, H + 2.1, H + 2.24, 1.12, 1.88, P.coppi);

      // the pump at the corner: an iron column with a handle, a stone trough
      m.box(10.3, 11.6, 0, 0.16, 5.6, 7.3, P.paving);
      m.turn([[0.2, 0.16], [0.13, 0.4], [0.12, 1.35], [0.17, 1.42], [0, 1.62]], 7, 10.95, 0, 6.0, P.iron);
      m.rod([10.95, 1.36, 6.0], [10.95, 1.62, 5.65], 0.06, P.iron); m.rod([10.95, 1.62, 5.65], [10.95, 0.8, 5.35], 0.06, P.iron);
      m.rod([10.95, 1.05, 6.05], [10.95, 0.98, 6.45], 0.1, P.iron);
      m.box(10.5, 11.4, 0.16, 0.62, 6.4, 7.0, P.fieldStone); m.floor(10.6, 11.3, 6.5, 6.9, 0.63, 0x5b7078);

      jar(m, 10.0, 0.04, 6.6, 0.55); jar(m, 9.55, 0.04, 6.2, 0.5, tint(P.terracotta, 0.06));

      // the next block: pegs and cord, a hut of matting, a wall begun
      for (let i = 0; i <= 5; i++) { const x = X0 + 0.2 + i * W; for (const z of [-4.5, -8.6]) m.box(x - 0.05, x + 0.05, 0, 0.5, z - 0.05, z + 0.05, P.oakDark); m.rod([x, 0.42, -4.5], [x, 0.42, -8.6], 0.03, P.cream); }
      m.rod([X0 + 0.2, 0.42, -4.5], [X0 + 0.2 + 5 * W, 0.42, -4.5], 0.03, P.cream);
      const hut = (x: number, q: number) => {
        const mat = mix(P.reedMat, P.thatchOld, q), [y, w] = [1.95, 1.15];
        for (const s of [1, -1]) { const p: [number, number, number][] = [[x + s * w, 0, -5.0], [x + s * w, 0, -7.7], [x, y, -7.7], [x, y, -5.0]]; m.face(p, mat); m.face([...p].reverse(), tint(mat, -0.12)); }
        m.face([[x + w, 0, -7.6], [x - w, 0, -7.6], [x, y, -7.6]], tint(mat, -0.06));
        m.face([[x - w * 0.92, 0, -5.1], [x + w * 0.92, 0, -5.1], [x, y * 0.92, -5.1]], SHADE);
        m.pane('+z', -5.1, x - 0.85, x - 0.1, 0, 0.95, tint(mat, 0.05), 0.03);
        m.rod([x, y + 0.02, -4.8], [x, y + 0.02, -7.9], 0.09, P.cedarBeam);
        for (const z of [-5.2, -7.5]) m.rod([x - w - 0.05, 0, z], [x + 0.12, y + 0.25, z], 0.07, P.cedarBeam);
      };
      m.loose(() => { hut(X0 + 0.2 + 1.5 * W, 0.2); });
      m.loose(() => { if (maybe(b, 'hut2', 0.5)) hut(X0 + 0.2 + 3.5 * W, 0.7); });
      const u = X0 + 0.2 + 4 * W;
      m.box(u + 0.1, u + 2.9, 0, 0.7, -8.6, -8.25, P.rubble); m.box(u + 0.1, u + 0.45, 0, 1.1, -8.25, -6.4, P.rubble); m.box(u + 2.55, u + 2.9, 0, 0.5, -8.25, -7.2, P.rubble);
      m.turn([[1.0, 0], [0.5, 0.42], [0, 0.6]], 7, u + 1.7, 0, -5.6, tint(P.rubble, -0.03));
      tree(m, oneOf(b, 'tree', ['olive', 'round'] as const), 8.4, 0, -6.6, 3.7, 3);
    }, h);
    b.collider(15, DEEP, { at: [h * (X0 + 7.5), 0, ZF - DEEP / 2] });
    b.collider(6, 8, { at: [h * 7, 0, ZF - 4] });
  },
};
