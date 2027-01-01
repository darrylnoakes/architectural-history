import { P, currantFloor, donkey, oliveTree, tint, vineRow, waterJars, type BuildingDef } from '@ah/kit';
import { Mass, cart, dryWall, figure, hand, jar, lamp, maybe, oneOf, size, tiles, tree, wall } from './shared';

/** 1850 on: a small farm living from one crop. */
export const currantFarm: BuildingDef = {
  id: 'currant-farm',
  name: 'Currant farm',
  style: 'Farmhouse of the Corinthian coast',
  date: 'about 1850',
  summary:
    'Currants are small black grapes without seeds, dried in the sun. The name comes from Corinth. Britain, which puts them in cakes and puddings, is the great buyer, and more and more of the coast along the gulf is planted with them. ' +
    'The family lives over the store and the stable. In August everyone picks, and then waits, since rain on the drying floors can spoil the year’s work in an hour. ' +
    'In the 1890s the price fell by well over half, and many growers left for America.',
  materials: ['field stone and lime plaster', 'timber', 'clay tiles', 'beaten earth'],
  lookFor: [
    { label: 'Drying floors', note: 'Bare ground made level and beaten hard, often coated with a paste of cow dung that dries smooth. The grapes lie here for ten days or more, and are turned at least once. Cloths are rolled at the side in case of rain.', at: [10, 0.4, 7.6] },
    { label: 'Low vines', note: 'The bushes are kept short and planted in lines. In February the earth is drawn up into small heaps between them, to let the spring rain reach the roots. William Leake described this near Patras.', at: [-8.8, 0.9, 1.4] },
    { label: 'Hut on poles', note: 'Someone keeps watch over the ripe fruit and sleeps above the damp. Huts like this are known from vineyards elsewhere. That farms here had them is assumed.', at: [2, 3.6, -0.4] },
    { label: 'House over the store', note: 'Barrels, tools and the donkey below, two rooms above, and a stair outside so that no space is lost within.', at: [-7, 3.6, -5.2] },
    { label: 'Windbreak', note: 'Tall cypresses on the north side. They break the wind that comes off the gulf.', at: [6, 5, -15.4] },
  ],
  modelledOn:
    'Generic. Farms of the Vocha plain, between Corinth and Sikyon, where William Leake in 1806 saw olive groves and thought the soil well suited to currants. The drying floors follow Gustav Eisen’s account of the raisin trade, printed in 1890, and the Greek culture ministry’s record of currant growing today. The house and the plan of the farm are assumed.',
  influences: ['currants-england'],
  revisions: [
    { year: 1900, note: 'By 1900 half the currant vines have been pulled up. Olives stand there, with two rows of pale seedless grapes for sultanas on wires. The price of currants collapsed in the 1890s, and a law of 1895 held back part of each crop from the market. What this family planted instead is assumed.' },
    { year: 1960, note: 'By 1960 the family has a new house of concrete beside the old one, on one floor, with iron rods left standing on the roof for a storey that may come later. The old house is a store.' },
  ],
  build(b) {
    const s = hand(b), cut = b.cutaway, M = new Mass(s), X = (x: number) => s * x, white = oneOf(b, 'wall', [P.limewash, tint(P.limewash, -0.03), P.stuccoIvory]), tile = oneOf(b, 'tile', [P.coppi, tint(P.coppi, -0.04), tint(P.coppi, 0.04)]), shut = oneOf(b, 'shut', [P.shutterGreen, 0x6c5a45, P.shutterBlueLevant]), wood = P.oak, earth = P.rendzinaSoil;
    const olives = b.since(1900), modern = b.since(1960);

    M.floor(-15, 16, -14.6, -1.4, 0.02, tint(earth, 0.05));
    M.floor(-1, 1.4, -1.4, 16.8, 0.03, tint(earth, 0.06));

    // ---- the house, x -14..-3, z -13.6..-6.6, two storeys
    const [x0, x1, z0, z1, t] = [-14, -3, -13.6, -6.6, 0.55], f = 2.7, H = size(b, 'house', 5.3, 5.8, 5.6), cx = -8.5;
    const win = (p: number) => ({ p, w: 0.85, h: 1.25, sill: f + 0.9, shut: P.windowDark });
    // each front is built as two storeys, so that the open view can take the upper one down
    const lowS = { foot: 0.35, footColor: P.fieldStone };
    wall(b, M, x0, x1, z1 - t, z1, cut ? 0.8 : f, white, { ...lowS, gaps: [{ p: -12, w: 1.9, h: 2.2 }, { p: -5.2, w: 1.1, h: 2 }] });
    wall(b, M, x0, x1, z0, z0 + t, H, white, { ...lowS, gaps: [{ p: -11, w: 0.5, h: 0.5, sill: 1.6, shut: P.windowDark }, { p: -6, w: 0.5, h: 0.5, sill: 1.6, shut: P.windowDark }, win(-10.6), win(-6)] });
    wall(b, M, x0, x0 + t, z0 + t, z1 - t, H, white, { ...lowS, gaps: [win(-10.1)] });
    wall(b, M, x1 - t, x1, z0 + t, z1 - t, cut ? 0.8 : H, white, { ...lowS, gaps: cut ? [] : [win(-10.1)] });
    wall(b, M, x0 + t, x1 - t, z1 - t, z1, cut ? 0.75 : H - f, white, { y: f, gaps: cut ? [{ p: cx, w: 1.05, h: 2 }] : [{ p: cx, w: 1.05, h: 2, shut }, { p: -12, w: 0.85, h: 1.25, sill: 0.9, shut: P.windowDark }, { p: -5, w: 0.85, h: 1.25, sill: 0.9, shut: P.windowDark }] });
    if (!cut) { wall(b, M, x0, x0 + t, z1 - t, z1, H - f, white, { y: f }); wall(b, M, x1 - t, x1, z1 - t, z1, H - f, white, { y: f }); }
    M.box(x0 + t, x1 - 0.05, f - 0.18, f, z0 + t, z1 - t, wood, { under: true });
    const shutters = (side: '+z' | '-z' | '+x' | '-x', p: number, u: number) => { for (const e of [-1, 1]) M.pane(side, p, u + e * 0.68, f + 0.86, 0.45, 1.33, shut, 0.05); };
    if (!cut) { shutters('+z', z1, -12); shutters('+z', z1, -5); shutters('+x', x1, -10.1); }
    shutters('-z', z0, -10.6); shutters('-z', z0, -6); shutters('-x', x0, -10.1);
    for (const u of [-12.45, -11.1]) M.at(u, 0.02, z1 - 0.05, u < -12 ? 0.4 : -0.4, () => M.box(u < -12 ? -0.95 : 0, u < -12 ? 0 : 0.95, 0, 2.1, -0.04, 0.04, shut));
    if (!cut) tiles(b, M, x0, x1, z0, z1, H, 1.55, tile, { form: 'hip', ov: 0.4 });
    M.box(-12.9, -12.3, H - 0.2, H + 1.9, -12.6, -12, cut ? tint(white, -0.03) : white, { top: P.black });
    // the stair up the front, to a landing over the lower door
    M.box(cx - 0.9, cx + 0.9, 0, f, z1, z1 + 1.4, white, { top: P.fieldStone });
    for (let i = 0; i < 11; i++) M.box(cx + 0.9 + i * 0.3, cx + 1.2 + i * 0.3, 0, f - (i + 1) * 0.225, z1 + 0.05, z1 + 1.35, i % 2 ? white : tint(white, -0.03), { top: P.fieldStone });
    b.collider(1.8, 1.4, { at: [X(cx), 0, z1 + 0.7] }); b.collider(3.3, 1.3, { at: [X(cx + 2.55), 0, z1 + 0.7] });
    M.rod([cx - 0.85, f, z1 + 1.35], [cx - 0.85, f + 0.95, z1 + 1.35], 0.07, wood); M.rod([cx + 0.9, f, z1 + 1.35], [cx + 0.9, f + 0.95, z1 + 1.35], 0.07, wood);
    M.rod([cx - 0.85, f + 0.95, z1 + 1.35], [cx + 0.9, f + 0.95, z1 + 1.35], 0.07, wood); M.rod([cx + 0.9, f + 0.95, z1 + 1.35], [cx + 4.2, 1.15, z1 + 1.35], 0.07, wood); M.rod([cx + 4.2, 0, z1 + 1.35], [cx + 4.2, 1.15, z1 + 1.35], 0.07, wood);
    lamp(b, X(cx + 0.7), f + 1.9, z1 + 0.12, 3);
    // inside
    wall(b, M, -8.6, -8.35, z0 + t, z1 - t, f - 0.2, white, { gaps: [{ p: -8.4, w: 1, h: 1.9 }] });
    wall(b, M, -8.6, -8.4, z0 + t, z1 - t, cut ? 2.2 : H - f, white, { y: f, gaps: [{ p: -8, w: 0.9, h: 1.95 }] });
    M.loose(() => { for (const x of [-7.6, -6.5, -5.4, -4.3]) M.turn([[0.32, 0], [0.42, 0.45], [0.32, 0.9], [0, 0.9]], 9, x, 0.02, -12.4, tint(P.oak, (x * 7) % 1 > 0.5 ? 0.04 : -0.02)); });
    M.loose(() => { M.box(-4.6, -3.7, 0.02, 1, -10.8, -9.2, P.oak, { top: P.currantDry }); });
    donkey(b, [X(-11.6), 0.02, -10.4], 0.4, {});
    M.box(-13.3, -10, 0.02, 0.7, -13, -12.3, wood, { top: P.barleyField });
    M.loose(() => { M.box(-13.3, -11.5, f, f + 0.5, -9.6, -7.3, wood, { top: white }); M.box(-13.3, -12.2, f + 0.5, f + 0.62, -9.4, -7.5, P.frescoRed); });
    M.box(-12.9, -11.4, f, f + 1.1, -13, -12.4, tint(white, -0.05)); M.pane('+z', -12.4, -12.2, f + 0.1, 0.8, 0.7, 0xd9813a, 0.02); b.light([X(-12), 0, -11.6], 2.8, 0xff9a50);
    M.loose(() => { M.box(-6.8, -5.2, f, f + 0.76, -10.8, -9.8, wood); for (const x of [-7.3, -4.8]) M.box(x - 0.2, x + 0.2, f, f + 0.45, -10.5, -10.1, wood); });
    M.box(-4.4, -3.7, f, f + 0.9, -12.8, -11.4, P.oakDark);

    // ---- the drying floors, a stack of trays, the carts
    const dry = size(b, 'dry', 10, 12, 11.4);
    currantFloor(b, dry, 13.2, [X(9.9), 0.02, 7.8], 0, { covers: true, fresh: 0.35, seed: b.seed });
    for (const [x, z, r] of [[4.9, 12, 1.2], [9.4, 3, -0.4]] as const) { figure(M, x, 0.05, z, r, x > 5 ? 0x5b6a86 : 0xd8cdb4, { h: 1.6, head: x > 5 ? 0xe8e0cc : 0xcbb27a, arm: 0.56 }); M.loose(() => { M.rod([x + 0.3, 1, z + 0.2], [x + 0.9, 0.08, z + 1.2], 0.05, wood); M.box(x + 0.55, x + 1.3, 0.06, 0.14, z + 1.1, z + 1.3, wood); }); }
    cart(M, 2.7, -6.2, 0.5, tint(P.oak, 0.05));
    M.loose(() => { for (let i = 0; i < 5; i++) M.box(-1.8, -0.4, i * 0.14, i * 0.14 + 0.1, -10.4, -9.4, i % 2 ? P.reedMat : tint(P.reedMat, -0.06)); });
    waterJars(b, [X(-1.6), 0.02, -7.4], 0, { kind: 'zir', n: 2 });
    jar(M, -14.6, 0, -5.8, 0.6, P.terracotta);

    // ---- the hut on poles
    const hx = 2, hz = -1.2, hy = 2.6;
    for (const dx of [-1, 1]) for (const dz of [-0.9, 0.9]) { M.rod([hx + dx * 1.15, 0, hz + dz * 1.1], [hx + dx, hy + 1.75 - (dz < 0 ? 0.25 : 0), hz + dz], 0.13, wood); M.rod([hx + dx * 1.1, 0.7, hz + dz], [hx + dx * 1.02, hy, hz - dz], 0.06, wood); }
    M.box(hx - 1.15, hx + 1.15, hy, hy + 0.1, hz - 1, hz + 1, wood, { under: true });
    M.box(hx - 1.05, hx + 1.05, hy + 0.1, hy + 0.75, hz - 0.98, hz - 0.9, P.reedMat); for (const e of [-1, 1]) M.box(hx + e * 1.05 - 0.04, hx + e * 1.05 + 0.04, hy + 0.1, hy + 0.75, hz - 0.9, hz + 0.9, tint(P.reedMat, -0.05));
    M.lean(hx - 1.5, hx + 1.5, hz - 1.35, hz + 1.35, hy + 1.85, hy + 1.45, tint(P.thatchOld, 0.02));
    for (const e of [-0.22, 0.22]) M.rod([hx + e, 0, hz + 2], [hx + e, hy + 0.3, hz + 0.95], 0.07, wood);
    for (let i = 1; i < 8; i++) M.rod([hx - 0.22, i * 0.33, hz + 2 - i * 0.12], [hx + 0.22, i * 0.33, hz + 2 - i * 0.12], 0.05, wood);

    // ---- vines that stay, the wall by the track, the cypresses
    M.floor(-16.4, -1.4, -3.4, 16, 0.02, earth);
    for (let i = 0; i < 4; i++) vineRow(b, 13.8, [X(-8.9), 0.02, -2.1 + i * 2.1], 0, { spacing: 2, h: 0.75, seed: b.seed + i });
    dryWall(M, [[-16.6, 16.4], [-1.4, 16.4]], 0.75, 0.45, P.fieldStone, 9); dryWall(M, [[1.8, 16.4], [16.6, 16.4]], 0.75, 0.45, P.fieldStone, 10);
    b.collider(15.2, 0.45, { at: [X(-9), 0, 16.4] }); b.collider(14.8, 0.45, { at: [X(9.2), 0, 16.4] });
    for (let i = 0; i < 9; i++) b.tree(5.2 + ((i * 5) % 3) * 0.5 + (b.variant ? 0.4 : 0), { kind: 'cypress', at: [X(-15 + i * 3.7), 0, -15.6] });
    if (maybe(b, 'fig', 0.6)) tree(b, X(15), -3.6, 3.8, tint(P.leaf, -0.03), { wide: 1.25, seed: 4 });
    M.put(b);

    // ---- half the land: currants, then olives and sultanas
    const N = new Mass(s);
    if (!olives) for (let i = 4; i < 8; i++) vineRow(b, 13.8, [X(-8.9), 0.02, -2.1 + i * 2.1], 0, { spacing: 2, h: 0.75, seed: 40 + i });
    else {
      for (const z of [6.6, 8.7]) vineRow(b, 13.8, [X(-8.9), 0.02, z], 0, { trellis: true, spacing: 2, h: 1.6, seed: 60 + z });
      for (const [i, [x, z]] of ([[-14.2, 11.4], [-9.6, 11.2], [-5, 11.5], [-12, 14.4], [-7, 14.4], [-3, 14.6]] as const).entries()) oliveTree(b, modern ? 4 : 2.7, [X(x), 0.02, z], { seed: 70 + i });
    }

    // ---- the ground right of the house: a kitchen garden, then a house of concrete
    if (!modern) {
      N.floor(5.6, 14.4, -13.6, -5.4, 0.035, earth);
      N.lasting(() => { for (let i = 0; i < 5; i++) N.box(6, 14, 0.03, 0.32, -13.2 + i * 1.6, -12.4 + i * 1.6, [P.leaf, P.winterGrass, P.vineLeaf][i % 3]); });
    } else {
      const c = P.concreteWhite, g = 0.45, h = 3.45, [a0, a1, c0, c1] = [5.2, 14.4, -13.8, -6.6];
      N.box(a0, a1, 0, g, c0, c1 + 1.8, P.concrete);
      const pane = (p: number, w = 1.3) => ({ p, w, h: 1.2, sill: g + 0.95, shut: P.windowDark });
      wall(b, N, a0, a1, c0, c0 + 0.25, h, c, { gaps: [pane(7.4, 0.9), pane(12, 0.9)] });
      wall(b, N, a0, a0 + 0.25, c0 + 0.25, c1 - 0.25, h, c, { gaps: [pane(-10.4)] });
      wall(b, N, a1 - 0.25, a1, c0 + 0.25, c1 - 0.25, cut ? 1.2 : h, c, { gaps: cut ? [] : [pane(-10.4)] });
      wall(b, N, a0, a1, c1 - 0.25, c1, cut ? 1.2 : h, c, { gaps: cut ? [{ p: 9.8, w: 1, h: 2.5 }] : [{ p: 9.8, w: 1, h: 2.5, shut }, pane(7.4), pane(12.4)] });
      wall(b, N, 9.1, 9.25, c0 + 0.25, c1 - 0.25, cut ? 1.2 : h, c, { solid: false });
      if (!cut) {
        N.box(a0 - 0.35, a1 + 0.35, h, h + 0.22, c0 - 0.35, c1 + 1.9, tint(c, -0.05), { under: true });
        for (const x of [a0 + 0.3, 9.8, a1 - 0.3]) for (const z of [c0 + 0.3, c1 - 0.3]) { N.box(x - 0.16, x + 0.16, h + 0.22, h + 0.75, z - 0.16, z + 0.16, P.concrete); for (const d of [-0.09, 0.09]) N.rod([x + d, h + 0.75, z + d], [x + d * 1.4, h + 1.45, z + d], 0.03, P.rust); }
      }
      for (const x of [a0 + 0.1, a1 - 0.1]) N.box(x - 0.11, x + 0.11, g, h, c1 + 1.45, c1 + 1.67, c);
      N.box(9.2, 10.4, 0, 0.22, c1 + 1.8, c1 + 2.2, P.concrete);
      N.loose(() => { N.box(11.6, 13.9, g, g + 0.5, -13.3, -11.8, P.oak, { top: 0xb7c3cf }); N.box(5.7, 7.6, g, g + 0.85, -13.3, -12.7, P.white); N.box(6.4, 7.8, g, g + 0.76, -10.4, -9.4, 0xb7a27a); });
      N.box(12.2, 12.36, 3.2, 3.3, c1 + 0.9, c1 + 1.06, P.windowLit, { under: true }); b.light([X(12.2), 0, c1 + 1], 4, 0xffdf9f);
    }
    N.put(b);
  },
};
