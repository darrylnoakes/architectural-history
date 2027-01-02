import { P, mix, tint, type BuildingDef } from '@ah/kit';
import { SHADE, basil, batch, bed, door, hand, jar, table, trait, tree, washing, win, type Batch } from './shared';

/*
 * Two twin houses side by side, each two equal halves under one roof: four families. The street is in front
 * (+z). Gardens front and back; blank party walls inside each pair, windows in the outer ends.
 */
const ZF = 5.0, ZB = -2.2, W = 5.4, H = 3.45, RH = 1.75;
/** Left edge of each half. */
const HX = [-11.5, -6.1, 0.7, 6.1];
const FENCE = -8.7;

export const refugeeHouses: BuildingDef = {
  id: 'refugee-houses',
  name: 'Refugee street',
  style: 'State refugee housing, 1920s',
  date: 'about 1925',
  summary:
    'Two twin houses, each with two families under one tiled roof. Every family had a room, a kitchen behind it, a strip of garden and a privy at the far end. ' +
    'A convention signed at Lausanne on 30 January 1923 made the Orthodox of Turkey and the Muslims of Greece change countries, with few exceptions. Most of the Orthodox had already fled in 1922. About 1.2 million people came to Greece and some 350,000 to 400,000 Muslims left it. The families of these houses came from Asia Minor. ' +
    'The state and the Refugee Settlement Commission, set up in 1923 under the League of Nations, built thousands of houses to a few standard plans. Nea Kios near Argos was settled from 1926 by people from Kios, now Gemlik; 1,084 lived there in 1928.',
  materials: ['brick or rubble, rendered and whitened', 'flat machine-made tiles', 'timber floors and shutters', 'corrugated iron'],
  lookFor: [
    { label: 'Twin houses', note: 'Two homes share a wall and a roof. It saved bricks, and both halves got light from the side.', at: [-6.1, 5.2, 1.4] },
    { label: 'Equal plots', note: 'The same frontage, the same door and the same window for all. Standard plans were quick to build and gave every family equal measure.', at: [3.4, 1.6, 7.8] },
    { label: 'Flat tiles', note: 'Pressed by machine to a French pattern. They are lighter than curved tiles and lock together.', at: [-8.8, 4.5, 3.7] },
    { label: 'Privies', note: 'Two back to back at the end of the gardens, for a street without drains.', at: [-6.1, 2.1, -8] },
    { label: 'Basil in tins', note: 'Cheese and oil tins, whitewashed or not, with a plant in each. It smells good and is said to keep flies away.', at: [2.2, 0.8, 5.5] },
  ],
  modelledOn:
    'Generic. The history is that of Nea Kios; the plan follows the standard single-storey twin houses of 1924 to 1930 and is not a survey of a house there. Gardens, privies and furniture are inferred.',
  influences: ['asia-minor-1922'],
  revisions: [
    { year: 1950, note: 'Families have grown and nobody has moved. Kitchens and porches of corrugated iron and old boards have been added, front and back.' },
    { year: 1975, note: 'One family has pulled down its half and built two storeys in concrete. The iron bars left sticking out of the roof are for a third, when there is money or a daughter marries.' },
  ],
  build(b) {
    const h = hand(b), cut = b.cutaway, hero = b.variant === 0;
    const y50 = b.since(1950), y75 = b.since(1975);
    const t = (n: string, i: number) => trait(b, n + i);
    const G = 0.35;
    const colour = (i: number) => (hero ? [P.whiteRender, P.whiteRender, 0xf0e3c4, P.whiteRender] : [P.whiteRender, P.whiteRender, 0xf0e3c4, 0xdbe5e6, 0xecd9c4])[hero ? i : Math.floor(t('c', i) * 5)];
    const paint = (i: number) => [P.shutterGreen, 0x4a7391, 0x7a4a34, 0x3f6b74][hero ? i % 2 : Math.floor(t('p', i) * 4)];

    const half = (m: Batch, i: number) => {
      const x0 = HX[i], x1 = x0 + W, s = i % 2 ? 1 : -1, c = colour(i), p = paint(i), open = cut && i === 1, xc = (x0 + x1) / 2;
      const dx = xc - s * 1.25, wx = xc + s * 1.15, base = tint(P.concrete, -0.03), out = s > 0 ? x1 : x0, oside = s > 0 ? '+x' : '-x';
      m.box(x0, x1, 0, G, ZB, ZF, base, { top: open });
      if (open) {
        m.walls(x0, x1, G, H, ZB, ZF, 0.3, c, 'f');
        for (const [u, v] of [[x0, dx - 0.45], [dx + 0.45, x1]]) m.box(u, v, G, G + 0.8, ZF - 0.3, ZF, c);
        // the room in front, the kitchen behind
        m.floor(x0 + 0.3, x1 - 0.3, ZB + 0.3, ZF - 0.3, G + 0.02, tint(P.oakDark, 0.16));
        m.box(x0 + 0.3, xc - 0.1, G, H - 0.35, 0.3, 0.46, c); m.box(xc + 0.8, x1 - 0.3, G, H - 0.35, 0.3, 0.46, c);
        bed(m, x1 - 1.15, G, 1.6, 1.4, 2.0, 0.45, 0xb5645a);
        bed(m, x0 + 0.8, G, 1.55, 0.85, 1.9, 0.4, 0x6f8fb0);
        table(m, xc + 0.6, G, 3.3, 1.1, 0.8);
        m.box(x1 - 0.75, x1 - 0.35, G, G + 0.6, 3.1, 4.1, P.oakDark); // the trunk they came with
        m.box(xc + 0.45, xc + 0.75, G + 0.74, G + 1.0, 3.15, 3.4, P.iron); // a sewing machine
        m.box(x0 + 0.35, x0 + 1.7, G, G + 0.8, -1.85, -1.2, P.whitewash); m.loose(() => { m.box(x0 + 0.7, x0 + 1.0, G + 0.8, G + 1.05, -1.7, -1.4, 0xb06a42); });
        table(m, x1 - 1.1, G, -1.2, 1.0, 0.7);
        m.pane('+z', ZB + 0.3, dx - 0.4, dx + 0.4, G, G + 2, P.cedarBeam, 0.02);
      } else {
        m.box(x0, x1, G, H, ZB, ZF, c, { top: false });
        door(m, '+z', ZF, dx, G, 0.9, 2.1, p, tint(c, -0.06));
        win(m, '+z', ZF, wx, G + 0.85, 0.9, 1.3, tint(c, -0.06), p);
        m.tiles(x0, x1, ZB, ZF, H, RH, P.marseillesTile, { ov: 0.42, v0: s < 0 ? 0.3 : 0, v1: s > 0 ? 0.3 : 0, n: 8 });
        for (const x of [x0, x1]) m.face(x === x1 ? [[x, H, ZF], [x, H, ZB], [x, H + RH, (ZF + ZB) / 2]] : [[x, H, ZB], [x, H, ZF], [x, H + RH, (ZF + ZB) / 2]], c);
        const kx = xc + s * 1.2; m.box(kx - 0.28, kx + 0.28, H + 0.3, H + 1.85, -1.5, -0.95, c); m.box(kx - 0.36, kx + 0.36, H + 1.85, H + 1.97, -1.58, -0.87, P.brickOrange);
      }
      m.box(dx - 0.65, dx + 0.65, 0, G - 0.03, ZF, ZF + 0.6, P.concrete);
      door(m, '-z', ZB, dx, G, 0.85, 2.0, p, tint(c, -0.06));
      win(m, '-z', ZB, wx, G + 0.95, 0.7, 0.95, tint(c, -0.06));
      m.box(dx - 0.55, dx + 0.55, 0, G - 0.05, ZB - 0.5, ZB, P.concrete);
      win(m, oside, out, 2.6, G + 0.85, 0.85, 1.25, tint(c, -0.06), p);
    };

    batch(b, (m) => {
      const garden = mix(P.earth, P.summerGrass, 0.3);
      m.floor(-11.8, 11.8, -8.9, 8.9, 0.02, garden);
      m.floor(-11.8, 11.8, 7.9, 8.9, 0.035, tint(P.earth, 0.14));
      HX.forEach((x0, i) => {
        const x1 = x0 + W, xc = x0 + W / 2, s = i % 2 ? 1 : -1, dx = xc - s * 1.25;
        // front garden: a low wall with a gate, a path
        m.box(x0, dx - 0.5, 0, 0.6, 7.6, 7.8, P.whitewash); m.box(dx + 0.5, x1, 0, 0.6, 7.6, 7.8, P.whitewash);
        m.pane('+z', 7.7, dx - 0.5, dx + 0.5, 0.05, 0.95, paint(i), 0); m.pane('-z', 7.7, dx - 0.5, dx + 0.5, 0.05, 0.95, paint(i), 0);
        m.floor(dx - 0.5, dx + 0.5, 5.6, 7.6, 0.04, P.concrete);
        basil(m, xc + s * 0.3, xc + s * 2.1, 0.02, ZF + 0.4, hero ? [2, 3, 3, 2][i] : 1 + Math.floor(t('basil', i) * 3), i);
        // back garden: fence, vegetable rows, the privy against the neighbour's
        if (i === 0 || i === 2) m.box(x0 - 0.05, x0 + 0.05, 0, 1.1, FENCE, ZB, P.cedarBeam);
        if (i !== 0 && i !== 2) m.box(x1 - 0.05, x1 + 0.05, 0, 1.1, FENCE, ZB, P.cedarBeam);
        if (s < 0) m.box(x1 - 0.05, x1 + 0.05, 0, 1.1, -7.2, ZB, P.cedarBeam);
        m.box(x0, x1, 0, 1.1, FENCE - 0.05, FENCE + 0.05, P.cedarBeam);
        const px = s < 0 ? x1 - 1.25 : x0;
        m.box(px, px + 1.25, 0, 2.05, -8.6, -7.25, P.whitewash, { top: false });
        m.slope(px - 0.08, px + 1.33, -7.1, 2.25, -8.62, 2.05, P.tinSheet, 0.05);
        m.pane('+z', -7.25, px + 0.25, px + 0.95, 0.05, 1.85, paint(i), 0.03); m.pane('+z', -7.25, px + 0.45, px + 0.75, 1.5, 1.65, SHADE, 0.04);
        m.lasting(() => { for (let q = 0; q < 3; q++) { const u = s < 0 ? x0 + 0.5 : x1 - 2.6; m.box(u, u + 2.1, 0, 0.16, -5.6 - q * 0.8, -5.25 - q * 0.8, tint(P.vineLeaf, (q % 2) * 0.05), {}); } });
      });
      washing(m, [-10.9, 2.0, -4.3], [-6.4, 2.0, -4.3], 6, Math.floor(t('w', 0) * 8));
      m.rod([-10.9, 0, -4.3], [-10.9, 2.05, -4.3], 0.1, P.cedarBeam); m.rod([-6.4, 0, -4.3], [-6.4, 2.05, -4.3], 0.1, P.cedarBeam);
      if (hero || t('mul', 0) < 0.6) tree(m, 'round', 4.6, 0, -4.6, 3.9, 3);
      else tree(m, 'olive', -4.0, 0, -4.4, 3.6, 2);
      for (let i = 0; i < 3; i++) half(m, i);
    }, h);
    if (!y75) batch(b, (m) => half(m, 3), h);

    if (y50) batch(b, (m) => {
      // kitchens behind, porches in front, of tin and boards
      const lean = (i: number, w: number, d: number, c: number) => {
        const s = i % 2 ? 1 : -1, xc = HX[i] + W / 2, a = s > 0 ? xc + 0.1 : xc - 0.1 - w, z0 = ZB - d;
        m.box(a, a + w, 0, 2.15, z0, ZB, c, { top: false });
        m.slope(a - 0.1, a + w + 0.1, ZB, 2.62, z0 - 0.15, 2.12, P.tinSheet, 0.05);
        for (let q = 0; q < 5; q++) { const x = a + ((q + 0.5) * w) / 5; m.rod([x, 2.7, ZB], [x, 2.2, z0 - 0.12], 0.06, tint(P.tinSheet, -0.08)); }
        for (const x of [a, a + w]) m.face(x === a ? [[x, 2.15, z0], [x, 2.15, ZB], [x, 2.62, ZB]] : [[x, 2.15, ZB], [x, 2.15, z0], [x, 2.62, ZB]], c);
        m.pane('-z', z0, a + w / 2 - 0.4, a + w / 2 + 0.4, 0.9, 1.6, P.windowDark, 0.03);
        m.rod([a + w * 0.8, 2.1, z0 + 0.5], [a + w * 0.8, 3.5, z0 + 0.5], 0.16, P.rust);
      };
      lean(0, 2.3, 1.7, 0xa7b4a2); lean(1, 2.4, 1.5, P.tinSheet); lean(2, 2.2, 1.9, 0xc9b48f);
      for (const i of [0, 2]) {
        const dx = HX[i] + W / 2 + 1.25, tin = i ? tint(P.tinSheet, 0.03) : mix(P.tinSheet, P.rust, 0.35);
        m.slope(dx - 1.1, dx + 1.1, ZF, 2.95, ZF + 1.6, 2.6, tin, 0.05);
        for (let q = 0; q < 5; q++) { const x = dx - 0.9 + q * 0.45; m.rod([x, 3.02, ZF], [x, 2.67, ZF + 1.58], 0.06, tint(tin, -0.08)); }
        for (const u of [-1, 1]) m.rod([dx + u, 0, ZF + 1.5], [dx + u, 2.62, ZF + 1.5], 0.11, P.cedarBeam);
        m.pane('-x', dx - 1, ZF + 0.1, ZF + 1.45, 0, 1.5, 0x8d7355, 0); m.pane('+x', dx - 1, ZF + 0.1, ZF + 1.45, 0, 1.5, 0x8d7355, 0.02);
      }
      jar(m, 5.0, 0.02, -2.8, 0.7);
    }, h);

    if (y75) batch(b, (m) => {
      const [x0, x1, z0, z1, F, c] = [HX[3], HX[3] + W, -4.0, 5.6, 3.05, hero ? 0xe9e2d0 : [0xe9e2d0, P.whiteRender, 0xe3cfae][Math.floor(t('new', 0) * 3)]], xc = (x0 + x1) / 2, p = 0x6b4a35;
      m.box(x0, x1, 0, F * 2 + 0.3, z0, z1, c, { top: false });
      m.floor(x0, x1, z0, z1, F * 2 + 0.3, P.concrete);
      for (const y of [F, F * 2]) m.box(x0 - 0.04, x1 + 0.04, y, y + 0.3, z0 - 0.04, z1 + 0.04, P.concrete, { under: true, top: false });
      m.tray(x0, x1, F + 0.3, z1, 1.3, 0.12, P.concrete);
      for (const y of [F + 0.7, F + 1.2]) { m.rod([x0, y, z1 + 1.25], [x1, y, z1 + 1.25], 0.05, P.iron); m.rod([x0 + 0.03, y, z1], [x0 + 0.03, y, z1 + 1.25], 0.05, P.iron); m.rod([x1 - 0.03, y, z1], [x1 - 0.03, y, z1 + 1.25], 0.05, P.iron); }
      for (let i = 0; i <= 6; i++) { const x = x0 + 0.03 + (i * (W - 0.06)) / 6; m.pane('+z', z1 + 1.25, x - 0.02, x + 0.02, F + 0.3, F + 1.2, P.iron, 0); }
      door(m, '+z', z1, xc - 1.25, 0.12, 0.95, 2.15, p, P.concrete); win(m, '+z', z1, xc + 1.1, 1.05, 1.5, 1.2, P.whiteRender);
      win(m, '+z', z1, xc - 1.2, F + 0.35, 1.3, 2.05, P.whiteRender); win(m, '+z', z1, xc + 1.3, F + 0.35, 1.3, 2.05, P.whiteRender);
      win(m, '-z', z0, xc + 1.2, F + 1.2, 1.1, 1.2, P.whiteRender); win(m, '-z', z0, xc - 1.2, F + 1.2, 0.7, 0.9, P.whiteRender);
      door(m, '-z', z0, xc - 1.2, 0.1, 0.9, 2.1, p, P.concrete); win(m, '-z', z0, xc + 1.2, 1.1, 1.1, 1.1, P.whiteRender);
      win(m, '+x', x1, 2.6, F + 1.2, 1.1, 1.2, P.whiteRender); win(m, '+x', x1, -1.6, 1.1, 0.8, 1.0, P.whiteRender);
      // columns begun for the next floor, their iron left standing
      for (const x of [x0 + 0.25, x1 - 0.25]) for (const z of [z0 + 0.25, 0.8, z1 - 0.25]) {
        m.box(x - 0.17, x + 0.17, F * 2 + 0.3, F * 2 + 0.85, z - 0.17, z + 0.17, P.concreteRaw);
        for (const u of [-0.1, 0.1]) m.rod([x + u, F * 2 + 0.8, z], [x + u * 1.5, F * 2 + 1.75, z], 0.04, P.rust);
      }
      m.rod([xc, F * 2 + 0.3, -1.5], [xc, F * 2 + 3, -1.5], 0.06, P.steel); for (const y of [2.3, 2.65, 2.95]) m.rod([xc - 0.6, F * 2 + y, -1.5], [xc + 0.6, F * 2 + y, -1.5], 0.04, P.steel);
    }, h);
    for (const s of [-1, 1]) b.collider(10.8, 7.2, { at: [s * 6.1, 0, 1.4] });
    if (y75) b.collider(W, 9.6, { at: [h * 8.8, 0, 0.8] });
  },
};
