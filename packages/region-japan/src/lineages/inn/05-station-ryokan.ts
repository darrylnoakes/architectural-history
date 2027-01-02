import { P, linspace, pine, stoneLantern, tint, utilityPole, type BuildingDef } from '@ah/kit';
import { Quads, boardFence, bush, kura, lantern, pent, plainRoof, posts, railing, rickshaw, screens, sign, steppingStones, strokes, well } from './shared';

/*
 * By the station, facing the forecourt (+Z). A three-storey front block with glazed corridors along
 * every floor, a porch with an undulating gable, a two-storey wing stepping down behind on the left,
 * a one-storey kitchen on the right, bath house with a chimney, garden and storehouse at the back.
 */
export const stationRyokan: BuildingDef = {
  id: 'station-ryokan',
  name: 'Three-storey station inn (ryokan)',
  style: 'Meiji timber inn',
  date: 'c. 1890',
  summary:
    'When the main line opened along the lake in 1889 the traffic left the highway, and the inns followed it to the station. ' +
    'The old limits on height, which had kept townsmen to two low storeys, had been lifted at the very end of the shogunate, so carpenters used to town houses now piled up three. ' +
    'The frame, the mats and the paper screens inside are as before; the new things are window glass, in long corridors on every floor, and a curved gable over the door that a commoner could not have had. ' +
    'Commercial travellers, soldiers and pilgrims stayed, two meals included. Generic: many such inns stood by Japanese stations, and few are left.',
  materials: ['cedar and cypress frame', 'window glass in timber sashes', 'grey pantiles', 'lime plaster and earth', 'granite footings'],
  lookFor: [
    { label: 'Three full storeys', note: 'Few townsmen had been allowed to build so high before the 1860s. Each floor is a little lower than the one beneath it.', at: [-9.6, 7.6, 10.5] },
    { label: 'Glazed corridors', note: 'A passage runs along the front of every floor behind sliding glass. Guests looked out from it to the station and the trains.', at: [3.6, 4.7, 10.5] },
    { label: 'Porch with undulating gable (karahafu)', note: 'Once a mark of lords and temples, later popular on inns and public baths.', at: [-2.4, 4.0, 13.6] },
    { label: 'Rickshaw stand', note: 'The two-wheeled man-drawn carriage appeared in Tokyo about 1870 and soon waited outside every station.', at: [5.6, 1.2, 13.4] },
    { label: 'Stepped roofs', note: 'The building goes down behind from three storeys to two and to one, so each part has its own light.', at: [-7.4, 8.0, -4.0] },
  ],
  influences: ['railway'],
  revisions: [
    { year: 1955, note: 'School parties and works outings fill the big rooms: a neon sign on the corner, the name on the roof and a television aerial.' },
  ],
  build(b) {
    const wood = b.pick([tint(P.sugiBoard, -0.08), P.oakDark, tint(P.bengara, -0.06)]);
    const dark = P.sugiBoard;
    const wall = P.shikkuiAged;
    const earth = P.jurakuWall;
    const Q = { jitter: false };
    b.box(23.6, 0.04, 28.6, tint(P.earth, 0.05), { at: [0, 0, -0.4], ...Q });
    b.box(23.6, 0.07, 3.6, P.rakedGravel, { at: [0, 0, 12.4], ...Q });

    // ---- the front block: three storeys, each glazed from post to post
    const hx = -2.2, hw = 17.4, zf = 10.3, zb = 2.3, hd = zf - zb, hz = (zf + zb) / 2;
    const fl = 0.5;
    const F = [0, 3.35, 6.25]; // floor lines
    const eave = 9.0;
    const n = 9;
    b.box(hw, eave, hd, wall, { at: [hx, 0, hz] });
    b.box(hw + 0.2, 0.4, hd + 0.2, P.granite, { at: [hx, 0, hz] });
    for (const [z, f] of [[zf, '+z'], [zb, '-z']] as const) {
      posts(b, linspace(n + 1, -hw / 2 + 0.08, hw / 2 - 0.08), eave, wood, [hx, 0, z], f, { ys: [2.75, F[1] - 0.05, F[1] + 2.35, F[2] - 0.05, eave - 0.1], t: 0.15 });
      for (let k = 0; k < 3; k++) {
        if (f === '-z' && k === 0) {
          screens(b, 7.6, 1.9, wood, [hx + 4.6, fl, z], f, { leaves: 8, lower: 0.2, cells: [2, 3], pane: P.windowDark });
          continue;
        }
        const h = k === 0 ? 2.1 : k === 1 ? 1.95 : 1.85;
        screens(b, hw - 0.2, h, wood, [hx, F[k] + (k ? 0.3 : fl), z], f, { leaves: f === '+z' ? n * 2 : n, lower: 0.26, cells: [1, f === '+z' ? 3 : 2], pane: P.windowDark });
      }
    }
    for (const f of ['-x', '+x'] as const) {
      const x = hx + ((f === '+x' ? 1 : -1) * hw) / 2;
      posts(b, linspace(5, -hd / 2 + 0.08, hd / 2 - 0.08), eave, wood, [x, 0, hz], f, { ys: [2.75, F[1] - 0.05, F[2] - 0.05, eave - 0.1], t: 0.15 });
      for (let k = 1; k < 3; k++) screens(b, 1.8, 1.4, wood, [x, F[k] + 0.75, hz + 2.2 * (f === '+x' ? -1 : 1)], f, { leaves: 2, cells: [2, 3], pane: P.windowDark });
    }
    // pent roofs at each floor, with the rails the guests hung their towels on
    for (const k of [1, 2]) {
      pent(b, hw + 0.8, k === 1 ? 1.25 : 0.85, k === 1 ? 0.42 : 0.3, P.ibushiTile, [hx, F[k] + 0.02, zf], '+z');
      railing(b, hw - 0.1, 0.8, wood, [hx, F[k] + 0.24, zf + 0.28], '+z', { rails: 1, spacing: hw / n });
      pent(b, hw + 0.4, 0.7, 0.26, P.ibushiTile, [hx, F[k] + 0.02, zb], '-z');
    }
    b.curvedRoof(hw, hd, 2.7, P.ibushiTile, {
      at: [hx, eave, hz], overhang: 0.85, drop: 0.3, sag: 0.1, upturn: 0.03, sweep: 1, gableAt: 0.3, verge: 0.6, segs: 3,
      ridgeEnds: 'oni', ridgeH: 0.4, ridgeColor: P.ibushiTileOld, soffit: dark, wall,
    });

    // ---- the porch: undulating gable on posts, stone step, lanterns, the name board
    const px = -2.2;
    b.karahafu(4.4, 3.4, 0.95, P.ibushiTile, { at: [px, 3.0, zf + 1.65], posts: { h: 3.0, color: wood, r: 0.12 }, barge: wood, wall });
    b.box(4.0, 0.16, 2.6, P.granite, { at: [px, 0, zf + 1.7] });
    b.box(3.2, 0.34, 0.6, P.granite, { at: [px, 0, zf + 0.35] });
    b.panel(3.0, 2.05, P.black, { at: [px, 0.34, zf + 0.06], depth: 0.02 });
    b.sym((s) => screens(b, 0.75, 2.05, wood, [px + s * 1.15, 0.34, zf + 0.09], '+z', { leaves: 1, cells: [2, 4], pane: P.shojiPaper }));
    b.loose(() => b.noren(3.2, 0.6, P.norenIndigo, { at: [px, 2.0, zf + 2.95], crest: 'ring', panels: 5 }));
    sign(b, 2.2, 0.6, [px, 2.85, zf + 3.05], '+z', { board: P.keyaki, ink: P.gold, n: 4 });
    b.sym((s) => lantern(b, [px + s * 1.75, 2.75, zf + 3.1], { h: 0.8, pool: 3.4 }));
    for (const x of [-10.4, -8.2, -6.0, 1.2, 3.4, 5.6]) lantern(b, [x, F[1] - 0.42, zf + 1.1], { h: 0.42, color: P.shojiPaper });

    // ---- the wing behind: two storeys of guest rooms on the garden, stepping down
    const gx = -7.6, gw = 7.0, gz = -4.6, gd = 13.8, ge = 6.0;
    b.box(gw, ge, gd, earth, { at: [gx, 0, gz] });
    const gf = gx + gw / 2;
    posts(b, linspace(8, -gd / 2 + 0.08, gd / 2 - 0.08), ge, wood, [gf, 0, gz], '+x', { ys: [2.7, 3.15, ge - 0.12], t: 0.14 });
    for (const y of [0.5, 3.35]) screens(b, gd - 0.5, 1.95, wood, [gf, y, gz], '+x', { leaves: 14, lower: 0.22, cells: [2, 2], pane: P.windowDark });
    pent(b, gd, 0.9, 0.32, P.ibushiTile, [gf, 3.12, gz], '+x');
    b.box(0.6, 0.16, 5, dark, { at: [gf + 0.4, 0.34, gz] });
    posts(b, linspace(8, -gd / 2 + 0.08, gd / 2 - 0.08), ge, wood, [gx - gw / 2, 0, gz], '-x', { ys: [3.0, ge - 0.12], t: 0.14 });
    for (const y of [0.9, 3.7]) screens(b, 9.0, 1.1, wood, [gx - gw / 2, y, gz], '-x', { leaves: 8, cells: [2, 2], pane: P.windowDark });
    posts(b, linspace(4, -gw / 2 + 0.08, gw / 2 - 0.08), ge, wood, [gx, 0, gz - gd / 2], '-z', { ys: [3.0, ge - 0.12], t: 0.14 });
    screens(b, 2.4, 1.2, wood, [gx, 3.6, gz - gd / 2], '-z', { leaves: 2, cells: [2, 2], pane: P.windowDark });
    plainRoof(b, gw, gd + 1.0, 2.0, [gx, ge, gz + 0.5], { ridge: 'z', overhang: 0.8, verge: 0.45, wall: earth, ridgeH: 0.32 });

    // ---- the kitchen range on the right, one storey, and the bath house with its iron chimney
    const kx = 8.8, kw = 5.2, kz = 4.4, kd = 10.6;
    b.box(kw, 3.0, kd, earth, { at: [kx, 0, kz] });
    b.box(kw + 0.06, 1.0, kd + 0.06, dark, { at: [kx, 0, kz] });
    plainRoof(b, kw, kd, 1.6, [kx, 3.0, kz], { ridge: 'z', overhang: 0.55, verge: 0.4, wall: earth });
    screens(b, 3.2, 1.3, wood, [kx, 1.05, kz + kd / 2], '+z', { leaves: 4, cells: [2, 3], pane: P.windowDark });
    b.panel(1.4, 2.0, P.black, { at: [kx - 0.4, 0, kz - kd / 2], facing: '-z' });
    for (const z of [-3, 0.6]) screens(b, 1.8, 0.9, wood, [kx + kw / 2, 1.3, kz + z], '+x', { leaves: 2, cells: [2, 2], pane: P.windowDark });
    b.box(5.0, 2.6, 4.2, dark, { at: [8.6, 0, -4.4] });
    plainRoof(b, 5.0, 4.2, 1.3, [8.6, 2.6, -4.4], { overhang: 0.5, verge: 0.3, wall: dark });
    b.box(1.8, 0.7, 1.0, dark, { at: [8.6, 3.55, -4.4] });
    b.gable(2.0, 1.2, 0.35, P.ibushiTile, { at: [8.6, 4.25, -4.4], overhang: 0.2, thick: 0.08 });
    screens(b, 2.6, 0.7, wood, [8.6, 1.6, -6.5], '-z', { leaves: 3, cells: [2, 2], pane: P.windowDark });
    screens(b, 1.6, 1.9, wood, [6.1, 0.2, -4.4], '-x', { leaves: 2, cells: [2, 3], lower: 0.4, pane: P.windowDark });
    b.cyl(0.2, 7.2, P.castIron, { at: [10.6, 0, -7.0], segs: 7 });
    b.cyl(0.27, 0.25, P.castIron, { at: [10.6, 7.1, -7.0], segs: 7 });
    for (const y of [3.6, 6]) for (const a of [0.6, 2.7]) b.beam([10.6, y, -7.0], [10.6 - Math.cos(a) * 1.6, 2.9, -7.0 + Math.sin(a) * 1.6], 0.025, 0.025, P.castIron);

    // ---- garden, storehouse, fences
    b.box(9.8, 0.07, 11.0, P.moss, { at: [1.0, 0, -5.4], ...Q });
    steppingStones(b, [[-3.2, 0.2], [-2.4, -0.7], [-1.6, -1.7], [-0.6, -2.4], [0.6, -2.9], [1.8, -3.4], [3.0, -3.8], [4.2, -4.2], [5.4, -4.4], [-1.0, -3.8], [-1.2, -5.2], [-0.8, -6.6], [0.2, -7.8]]);
    b.cyl(1.7, 0.09, P.ishigakiMoss, { at: [2.4, 0, -7.0], segs: 10 });
    b.cyl(1.45, 0.1, P.water, { at: [2.4, 0, -7.0], segs: 10, ...Q });
    stoneLantern(b, 'yukimi', [0.4, 0, -5.4], { lit: true });
    pine(b, 5.0, [3.6, 0, -9.2], { seed: 8, rotY: 2.6 });
    b.tree(4.6, { at: [-1.6, 0, -9.0], color: P.leafDark });
    for (const [x, z, r] of [[-0.4, -0.4, 0.6], [3.8, -1.4, 0.7], [4.9, -7.8, 0.6], [1.0, -10.0, 0.7]] as const) bush(b, x, z, r);
    well(b, [4.6, 0, 0.6], { roof: true, stone: true });
    kura(b, 4.0, 4.6, 4.4, [9.0, 0, -11.2]);
    boardFence(b, 23.2, 1.9, [0, 0, -14.6], '-z');
    boardFence(b, 14.2, 1.9, [11.6, 0, -7.6], '+x');
    boardFence(b, 2.8, 1.9, [-11.6, 0, -13.2], '-x');

    // ---- the forecourt: rickshaws, trunks from the train, a pine by the door
    rickshaw(b, [5.0, 0.07, 12.4], 0.5);
    rickshaw(b, [6.7, 0.07, 12.5], 0.5);
    b.loose(() => { b.box(0.8, 0.4, 0.45, P.cedar, { at: [0.6, 0.07, 11.8], rotY: 0.2 }); });
    b.loose(() => { b.box(0.6, 0.3, 0.4, P.norenBrown, { at: [0.6, 0.47, 11.8], rotY: -0.1 }); });
    pine(b, 3.8, [-9.8, 0, 12.6], { seed: 4, rotY: 0.2 });
    bush(b, -7.8, 13.2, 0.55);

    // ---- 1955: neon on the corner, the name on the roof, an aerial, a pole with wires
    if (b.since(1955)) {
      const nx = hx + hw / 2 + 0.55;
      b.box(0.9, 5.6, 0.28, P.steel, { at: [nx, 3.6, zf + 0.5], ...Q });
      for (const [z, f] of [[zf + 0.64, '+z'], [zf + 0.36, '-z']] as const) strokes(b, 0.55, 4.8, P.neonRed, [nx, 4.1, z], f, 4, true);
      b.box(1.02, 0.08, 0.34, P.neonBlue, { at: [nx, 9.2, zf + 0.5], ...Q });
      b.box(1.02, 0.08, 0.34, P.neonBlue, { at: [nx, 3.55, zf + 0.5], ...Q });
      for (const x of [-3.6, 3.6]) b.box(0.1, 1.8, 0.1, P.steel, { at: [hx + x, 10.1, hz + 2.6], ...Q });
      b.box(8.6, 1.2, 0.1, P.white, { at: [hx, 10.7, hz + 2.6], ...Q });
      strokes(b, 7.6, 0.8, P.neonRed, [hx, 10.9, hz + 2.65], '+z', 5);
      b.cyl(0.03, 2.6, P.aluminium, { at: [3.6, 11.4, hz], segs: 4, ...Q });
      const a = new Quads();
      for (let i = 0; i < 4; i++) a.slab(3.0 + i * 0.06, 4.2 - i * 0.06, 13.4, 13.44, hz - 0.5 + i * 0.3, hz - 0.46 + i * 0.3);
      b.add(a.geometry(), P.aluminium, Q);
      b.light([nx, 0, zf + 2.2], 6, 0xff7060);
      utilityPole(b, 'timber', [11.2, 0, 13.6], Math.PI / 2, { h: 8, lamp: true });
    }

    b.collider(hw, hd, { at: [hx, 0, hz] });
    b.collider(gw, gd, { at: [gx, 0, gz] });
    b.collider(kw, kd, { at: [kx, 0, kz] });
    b.collider(5, 4.2, { at: [8.6, 0, -4.4] });
    b.collider(4.2, 4.8, { at: [9, 0, -11.2] });
    b.collider(23.2, 0.2, { at: [0, 0, -14.6] });
  },
};
