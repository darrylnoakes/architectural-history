import { P, camel, donkey, mix, tint, type BuildingDef } from '@ah/kit';
import { Q, awning, bales, band, basket, boxes, flats, floors, goods, heap, jarRow, leaves, person, pierced, pot, sack, shopWall, strokes, type Box6, type Trade } from './shared';

const L = 2.4; // half the street
const X1 = L + 5.2; // the back of the shops
const BAY = 3.3;
const Z1 = 14.4, Z0 = Z1 - BAY * 8; // the rows
const H = 4.2; // the terrace over the vaults
const XY = 14.2; // the yard walls
const zs = Array.from({ length: 8 }, (_, i) => Z1 - (i + 0.5) * BAY);

export const shopRows: BuildingDef = {
  id: 'shop-rows',
  name: 'Market street of the new town',
  style: 'Umayyad and Abbasid',
  date: 'about 740',
  summary:
    'By about 715 Sulayman, while governor and not yet caliph, had founded Ramla near Lydda, and a planned town needed planned markets. Two rows of eight equal shops face each other across a paved street, each under its own barrel vault, with a flat terrace above. Building them all at once and renting them out was a business for rulers. ' +
    'The geographer al-Muqaddasi, a native of Jerusalem writing about 985, praises the markets of Ramla and its white bread, and names dried figs, soap and stuffs of mixed silk and cotton among the goods of the country. ' +
    'The nearest street of this kind to have been excavated is at Beth Shean. The plan here follows it; the gate and the weigh-house are inferred.',
  materials: ['limestone rubble and squared stone', 'lime plaster', 'stone slabs', 'timber', 'cotton and linen awnings'],
  lookFor: [
    { label: 'Pointed arch', note: 'The gate at the end of the street is slightly pointed. Such arches appear in this country in the 700s, long before they are used in the north of Europe.', at: [0, 5.2, 17.6] },
    { label: 'Mosaic panel', note: 'On the gate of the market at Beth Shean there were two panels in gold letters on blue: one a prayer, the other naming the caliph Hisham, on whose order it was built in 738. Here a panel is shown as plain strokes.', at: [2.5, 3.9, 17.6] },
    { label: 'Barrel vaults', note: 'Each shop is a stone tunnel, so the wall between two shops carries both. Above them rubble and plaster make a level terrace.', at: [-5.0, 4.0, 9.4] },
    { label: 'Stone counter', note: 'It fills part of the arch. The seller sits behind it, and boards close the rest at night.', at: [-2.3, 0.95, 2.8] },
    { label: 'Weigh-house', note: 'A large balance hangs in the arch at the end. An inspector of markets checked weights and measures; stamped glass weights of these centuries are common finds.', at: [0, 3.0, -13.4] },
    { label: 'Glass furnace', note: 'Glass was melted and blown in many towns of Palestine, from sand of the coast.', at: [11.2, 1.4, 6.4] },
  ],
  modelledOn: 'Generic, after the market street of the caliph Hisham excavated at Beth Shean (738, destroyed in the earthquake of 749), at a smaller scale',
  build(b) {
    const stone = P.mizziLimestone, pl = b.pick([P.limePlasterLevant, tint(P.limePlasterLevant, -0.025)]), roofC = tint(P.vaultPlaster, -0.03), cut = b.cutaway;
    const earth = tint(P.hamraSoil, 0.09);
    floors(b, [[-XY, XY, Z0, 14.4], [-6, 6, -19, Z0], [-X1, X1, 14.4, 18]], 0.03, mix(earth, P.wadiGravel, 0.72));
    // ---- the paved street with its drain
    floors(b, [[-L, L, -12.6, 18.4]], 0.06, tint(stone, -0.05));
    floors(b, [[-0.2, 0.2, -12.6, 18.4], ...Array.from({ length: 24 }, (_, i): [number, number, number, number] => [i % 2 ? -L : 0.2, i % 2 ? -0.2 : L, -12 + i * 1.26, -11.95 + i * 1.26])], 0.07, tint(stone, -0.15));

    const trades: Trade[][] = [['figs', 'figs', 'fruit', 'grain', 'soap', 'soap', 'jars', 'bread'], ['glass', 'glass', 'copper', 'cotton', 'cotton', 'leather', 'cotton', 'jars']];
    b.sym((s) => {
      const face = s > 0 ? '-x' : '+x', x = (u: number) => s * u, sp = (a: number, c: number): [number, number] => [Math.min(x(a), x(c)), Math.max(x(a), x(c))];
      // ---- the row: a wide arch to each shop
      shopWall(b, -Z1, -Z0, H, pl, zs.map((z) => ({ x: s > 0 ? z : -z, w: 2.3, h: 2.95, head: "round" as const })), [x(L), 0, 0], s > 0 ? '-x' : '+x', { t: 0.45, deep: 3.8, inside: mix(P.vaultPlaster, 0x4a3d31, 0.62), floor: tint(stone, -0.16) });
      zs.forEach((z) => band(b, 2.3, 2.95, 'round', 0.26, tint(stone, 0.02), [x(L), 0, z], face, 0.035));
      const open = cut && s < 0 ? 4 : 0, zr = Z1 - open * BAY;
      boxes(b, [[...sp(X1 - 0.6, X1), 0, H, Z0, Z1], [...sp(L, X1 - 0.6), 0, H, Z1 - 0.45, Z1], [...sp(L, X1 - 0.6), 0, H, Z0, Z0 + 0.45]], stone);
      b.ashlar(Z1 - Z0, H, 0, stone, { at: [x(X1 + 0.005), 0, (Z0 + Z1) / 2], facing: s > 0 ? '+x' : '-x', manner: 'block', stones: 110 });
      // the terrace and its parapet; on one side it is lifted off four shops to show the backs of the vaults
      floors(b, [[...sp(L, X1), Z0, zr]], H, roofC);
      boxes(b, [[...sp(L, L + 0.3), H, H + 0.55, Z0, zr], [...sp(X1 - 0.3, X1), H, H + 0.55, Z0, zr], [...sp(L + 0.3, X1 - 0.3), H, H + 0.55, Z0, Z0 + 0.3], [...sp(L + 0.3, X1 - 0.3), H, H + 0.55, zr - 0.3, zr]], pl);
      if (open) {
        for (let i = 0; i < open; i++) b.vault(BAY - 0.3, X1 - L - 0.9, tint(P.vaultPlaster, i % 2 ? -0.02 : 0.01), { at: [x((L + X1) / 2), 2.55, zs[i]], axis: 'x', squash: 0.9, segs: 8, ...Q });
        boxes(b, [0, 1, 2, 3, 4].map((i): Box6 => [...sp(L + 0.42, X1 - 0.58), 2.3, 2.75, Z1 - i * BAY - 0.22, Z1 - i * BAY + 0.22]), tint(stone, -0.03));
      }
      // ---- counters, goods and sellers
      boxes(b, zs.map((z): Box6 => [...sp(L - 0.1, L + 0.6), 0.06, 0.85, z - 1.15, z + 0.45]), tint(stone, -0.02));
      zs.forEach((z, i) => {
        const t = trades[s > 0 ? 1 : 0][i];
        b.group({ at: [x(L + 0.25), 0, z - 0.32], scale: [1, 1, 0.78] }, () => goods(b, t, [0, 0, 0], face, 0.85, i));
        if (i % 2 === (s > 0 ? 1 : 0)) person(b, [x(L + 1.2), 0.07, z + 0.2], [0x8a5a42, P.linenSail, 0x5e7382, 0x6d7a55][i % 4], { head: [P.white, 0xb9a878][i % 2] });
      });
      b.collider(X1 - L, Z1 - Z0, { at: [x((L + X1) / 2), 0, (Z0 + Z1) / 2] });
        boxes(b, [[...sp(L + 0.9, X1 - 2.2), 0, H, Z1, 15.75]], pl);
      b.collider(X1 - L - 3.1, 1.35, { at: [x((L + X1 - 1.3) / 2), 0, Z1 + 0.675] }); // the wall between the row and the gate
      // awnings on poles
      zs.forEach((z, i) => {
        if ([1, 4, 6].includes(i + (s > 0 ? 1 : 0))) b.group({ at: [x(L), 0, z], rotY: (-s * Math.PI) / 2 }, () => awning(b, -1.35, 1.35, 0, 3.35, 1.45, 2.75, [P.linenSail, 0xa86a4a, 0x7f9a86][i % 3], { stripe: i % 2 ? P.linenSail : undefined, posts: 0.06 }));
      });
      // ---- a yard behind each row, for the trades that needed one
      boxes(b, [[...sp(XY - 0.45, XY), 0, 2.3, Z0 - 0.4, Z1], [...sp(X1, XY - 0.45), 0, 2.3, Z1 - 0.45, Z1], [...sp(X1, XY - 0.45), 0, 2.3, Z0 - 0.4, Z0 + 0.05]], tint(P.mudPlasterLevant, 0.03));
      boxes(b, [[...sp(XY - 0.5, XY + 0.05), 2.3, 2.42, Z0 - 0.45, Z1 + 0.05]], tint(stone, -0.02));
      leaves(b, 1.9, 2.0, P.cedarBeam, [x(10.9), 0, Z1], '+z', 0.03);
      leaves(b, 1.0, 1.9, P.cedarBeam, [x(X1), 0, zs[4]], s > 0 ? '+x' : '-x', 0.12);
      b.collider(0.45, Z1 - Z0, { at: [x(XY - 0.2), 0, (Z0 + Z1) / 2] });
      b.collider(XY - X1, 0.45, { at: [x((XY + X1) / 2), 0, Z1 - 0.2] });
      b.collider(XY - X1, 0.45, { at: [x((XY + X1) / 2), 0, Z0 - 0.2] });
    });
    // a stair to the terrace from the left yard
    b.stairs(1.1, H, 5.6, 14, stone, { at: [-X1 - 0.56, 0, -5.4] });
    b.collider(1.1, 4.4, { at: [-X1 - 0.56, 0, -6] }); // all but the lowest steps

    // ---- left yard: figs drying on mats, soap cakes stacked to dry, oil jars
    b.loose(() => {
      floors(b, [[-13.2, -9.4, 9.6, 12.8], [-13.2, -9.4, 5.6, 8.8]], 0.05, P.rushMat);
      floors(b, [[-13.0, -9.6, 9.8, 12.6]], 0.075, 0x7d5a44); floors(b, [[-13.0, -9.6, 5.8, 8.6]], 0.075, 0x9a7048);
      for (let i = 0; i < 3; i++) boxes(b, [0, 1, 2, 3].map((k): Box6 => [-12.9 + i * 1.35 + k * 0.1, -11.9 + i * 1.35 - k * 0.1, 0.05 + k * 0.38, 0.39 + k * 0.38, 1.6 + k * 0.1, 2.6 - k * 0.1]), tint(0xd3cda8, i * 0.02 - 0.02));
    });
    b.group({ at: [-13.2, 0.04, -5], rotY: Math.PI / 2 }, () => jarRow(b, -3, 3, 7, 0, 0, 0.95, 0xb8835c));
    person(b, [-10.2, 0.04, 4], P.linenSail, { head: P.white });
    // ---- right yard: a glass furnace and cotton bales
    b.dome(1.15, tint(P.mudBrickCanaan, -0.04), { at: [11.2, 0.55, 6.4], segs: 9, ...Q });
    b.cyl(1.25, 0.6, P.mudBrickCanaan, { at: [11.2, 0.03, 6.4], segs: 9, ...Q });
    b.collider(2.3, 2.3, { at: [11.2, 0, 6.4] });
    b.cyl(0.24, 0.5, tint(P.mudBrickCanaan, -0.1), { at: [11.2, 1.6, 6.4], segs: 6, ...Q });
    flats(b, [[0, 0.62, 0.4, 0.4]], P.windowLit, [11.2, 0, 7.5], '+z', 0.07);
    flats(b, [[0, 0.62, 0.4, 0.4]], P.windowLit, [10.1, 0, 6.4], '-x', 0.09);
    b.light([11.2, 0, 8.4], 3, 0xff8a3a);
    heap(b, [12.8, 0.04, 9.4], 0.7, 0x8fb0a0, 0.6); heap(b, [9.4, 0.04, 9.8], 0.8, P.sand, 0.55);
    person(b, [11.9, 0.04, 8.5], 0x9a5a44, { head: P.white });
    bales(b, [[9.2, 0.03, -2, 1.1, 0.75, 0.9], [10.5, 0.03, -2, 1.1, 0.75, 0.9], [9.8, 0.78, -2, 1.1, 0.7, 0.9], [9.2, 0.03, -4, 1.1, 0.75, 0.9], [12.6, 0.03, -3.4, 1.1, 0.75, 0.9]], tint(P.linenSail, 0.02));

    // ---- the gate: two piers and a pointed arch, a panel of gold strokes on blue on each pier
    const gz = 17.4;
    pierced(b, -5.4, 5.4, 6.3, 1.7, stone, [{ x: 0, w: 3.5, h: 5.0, head: 'pointed' }], [0, 0, gz], '+z', {});
    for (const s of [-1, 1]) b.ashlar(3.4, 6.2, 0, stone, { at: [s * 3.68, 0, gz + 0.01], manner: 'block', stones: 45, course: 0.55, seed: s + 3 });
    band(b, 3.5, 5.0, 'pointed', 0.42, tint(stone, 0.05), [0, 0, gz], '+z', 0.09);
    band(b, 3.5, 5.0, 'pointed', 0.42, tint(stone, 0.03), [0, 0, gz - 1.7], '-z', 0.04);
    boxes(b, Array.from({ length: 9 }, (_, i): Box6[] => { const x = -5.0 + i * 1.25; return [[x - 0.38, x + 0.38, 6.3, 6.7, gz - 0.4, gz], [x - 0.19, x + 0.19, 6.7, 7.0, gz - 0.4, gz]]; }).flat(), stone);
    boxes(b, [[-5.4, 5.4, 6.3, 6.55, gz - 1.7, gz - 1.4]], stone);
    b.sym((s) => {
      b.box(1.25, 1.25, 0.06, P.mosaicBlue, { at: [s * 2.75, 3.2, gz + 0.06], ...Q });
      strokes(b, 1.0, 1.0, P.mosaicOchre, [s * 2.75, 3.32, gz + 0.06], '+z', 'gate' + s, { off: 0.06 });
      b.collider(3.6, 1.7, { at: [s * 3.6, 0, gz - 0.85] });
      b.box(0.1, 3.0, 1.7, P.cedarBeam, { at: [s * 1.72, 0.06, gz - 2.55], ...Q });
      b.collider(0.1, 1.7, { at: [s * 1.72, 0, gz - 2.55] }); // the gate leaf, folded back
      b.box(0.16, 0.26, 0.16, P.windowLit, { at: [s * 2.1, 2.7, gz + 0.2], ...Q });
    });
    b.light([0, 0, gz + 1.2], 4, 0xff9a48);

    // ---- the weigh-house across the far end: one large arch, a small dome, the balance hanging in it
    const wz = -13.2, wd = 5.2, ww = 8.4;
    pierced(b, -ww / 2, ww / 2, 5.1, 0.7, pl, [{ x: 0, w: 4.4, h: 4.1, head: 'pointed' }], [0, 0, wz], '+z', {});
    band(b, 4.4, 4.1, 'pointed', 0.35, stone, [0, 0, wz], '+z', 0.04);
    boxes(b, [[-ww / 2, -ww / 2 + 0.7, 0, 5.1, wz - wd, wz - 0.7], [ww / 2 - 0.7, ww / 2, 0, 5.1, wz - wd, wz - 0.7], [-ww / 2 + 0.7, ww / 2 - 0.7, 0, 5.1, wz - wd, wz - wd + 0.7]], pl);
    b.box(ww + 0.2, 0.3, wd + 0.2, roofC, { at: [0, 5.1, wz - wd / 2], ...Q });
    b.indoDome(1.9, P.vaultPlaster, { at: [0, 5.4, wz - wd / 2], profile: 'hemisphere', drum: { h: 0.5, sides: 8 }, finial: 'none', segs: 12, rows: 4 });
    floors(b, [[-ww / 2 + 0.6, ww / 2 - 0.6, wz - wd + 0.6, wz]], 0.07, tint(stone, -0.08));
    for (const [f, at] of [['-z', [0, 0, wz - wd]], ['+x', [ww / 2, 0, wz - wd / 2]], ['-x', [-ww / 2, 0, wz - wd / 2]]] as const) flats(b, [[-1.2, 3.2, 0.5, 0.8], [1.2, 3.2, 0.5, 0.8]], P.windowDark, [...at], f, 0.03);
    leaves(b, 1.0, 1.95, P.cedarBeam, [2.6, 0, wz - wd], '-z', 0.04);
    boxes(b, [[-1.3, 1.3, 3.0, 3.12, wz - 0.95, wz - 0.85], [-0.06, 0.06, 3.1, 4.0, wz - 0.95, wz - 0.85], [-0.04, 0.04, 2.7, 3.0, wz - 0.94, wz - 0.86]], P.iron);
    for (const s of [-1, 1]) {
      for (const e of [-0.35, 0.35]) b.beam([s * 1.25, 3.0, wz - 0.9], [s * 1.25 + e, 1.35 + s * 0.12, wz - 0.9], 0.03, 0.03, P.cedarBeam, Q);
      b.cyl(0.42, 0.08, 0xa8703c, { at: [s * 1.25, 1.28 + s * 0.12, wz - 0.9], segs: 8, ...Q });
    }
    sack(b, [1.25, 1.42, wz - 0.9], tint(P.linenSail, -0.08), 0, true);
    boxes(b, [[-1.45, -1.05, 1.24, 1.5, wz - 1.05, wz - 0.75]], P.basaltGalilee);
    person(b, [-0.2, 0.08, wz - 1.8], 0x3f5a4a, { head: P.white });
    for (let i = 0; i < 4; i++) sack(b, [2.9 - (i % 2) * 0.1, 0.07, wz - 1.4 - i * 0.7], tint(P.linenSail, -0.1), i);
    b.sym((s) => b.collider(2, 0.7, { at: [s * 3.2, 0, wz - 0.35] }));
    b.collider(ww, 0.7, { at: [0, 0, wz - wd + 0.35] });
    b.sym((s) => b.collider(0.7, wd, { at: [s * (ww / 2 - 0.35), 0, wz - wd / 2] }));

    // ---- people and beasts
    camel(b, [0.6, 0.07, -9.6], 0.2, { load: true, kneeling: true });
    donkey(b, [-0.9, 0.07, 7.2], Math.PI, { panniers: true });
    ([[0.9, 12.4, P.linenSail], [0.2, 11.7, 0x5e7382], [-0.9, 9.4, 0x8a5a42], [1.0, 4.2, P.linenSail], [-1.1, 1.2, 0x3a3430], [0.7, -1.6, 0x6d7a55], [-0.8, -5.2, P.linenSail]] as const).forEach(([x, z, c], i) => person(b, [x, 0.07, z], c, { head: c === 0x3a3430 ? c : [P.white, 0xb9a878, P.white][i % 3] }));
    basket(b, [-1.9, 0.07, 13.6], 0.32, 0x6b4a3a); basket(b, [-1.95, 0.07, 12.9], 0.3, 0xb08a4a); pot(b, [1.95, 0.07, -11.6], 0.3, P.terracotta);
    for (const z of [zs[1], zs[6]]) { b.box(0.15, 0.15, 0.15, P.windowLit, { at: [-L + 0.12, 3.1, z + 1.62], ...Q }); b.light([-L + 0.7, 0, z + 1.6], 2.4, 0xff9a48); }
  },
};
