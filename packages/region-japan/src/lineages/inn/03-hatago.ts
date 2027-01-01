import { P, linspace, stoneLantern, tint, type BuildingDef } from '@ah/kit';
import { Quads, andon, basin, boardFence, boardRoof, bush, horse, kura, lantern, pent, plainRoof, posts, railing, screens, sign, steppingStones, strawHats, tileRoof, well } from './shared';

/*
 * On the highway (+Z). The inn proper is on the left: open front, upper rooms with a rail over the
 * street; the packhorse entry and shed on the right. Behind, a two-storey wing of guest rooms down
 * the left side of a small garden, the kitchen down the right, bath, privy and storehouse at the back.
 * As built the street range is roofed with boards and stones; tiles come in 1765.
 */
export const hatago: BuildingDef = {
  id: 'hatago',
  name: 'Travellers’ inn (hatago)',
  style: 'Edo highway town',
  date: 'c. 1700',
  summary:
    'Everyone who was not a lord slept in a hatago: merchants, pilgrims to Ise, samurai on small errands. The price covered a bed on the mats, supper and breakfast, and rooms were divided only by paper screens. ' +
    'The front stood open to the street by day, with a raised floor where travellers sat to have their feet washed, while maids called to passers-by and sometimes pulled them in by the sleeve. ' +
    'The plot is narrow and deep, like a town house: guest rooms on one side of a garden, a noisy kitchen on the other. Inns on the highways grew in number as pilgrimage became the holiday of ordinary people.',
  materials: ['cedar and cypress', 'boards held by stones, later grey pantiles', 'earth walls', 'paper screens and lattice'],
  lookFor: [
    { label: 'Open front', note: 'By day the shutters were put away and the raised floor was open to the street: guests sat on its edge, and a tub of water was brought for their feet.', at: [-5.6, 1.0, 13.0] },
    { label: 'Upper rail', note: 'The best rooms looked over the street from behind a low railing. The upper storey is set back a little and kept low.', at: [-4.2, 4.2, 12.9] },
    { label: 'Club boards', note: 'Pilgrim and travellers’ clubs hung their signs at inns they trusted. A well-known club of the 1800s listed houses that did not press guests to gamble or to hire women.', at: [-0.4, 2.8, 14.0] },
    { label: 'Packhorse entry', note: 'A wide doorway for loads and horses, which the station supplied in relays from town to town.', at: [6.9, 2.4, 13.4] },
    { label: 'Guest wing and garden', note: 'Two storeys of small mat rooms behind paper screens, away from the street, looking on to a courtyard garden.', at: [-3.4, 3.6, -3.0] },
  ],
  influences: ['castle-town', 'pantile'],
  revisions: [
    { year: 1765, note: 'The street front reroofed with light pantiles, which the authorities now encouraged against fire, in place of boards and stones.' },
    { year: 1890, note: 'Glass doors on the street and an iron lamp on a post. The railway has taken the long-distance travellers, and pedlars and carters are left.' },
    { year: 2017, note: 'Repaired as a guesthouse, much used by foreign visitors: the front opened up again, a long cedar table inside, soft electric light under the eaves.' },
  ],
  build(b) {
    const tiled = b.since(1765);
    const glass = b.since(1890) && !b.since(2017);
    const now = b.since(2017);
    const wood = b.pick([P.bengara, tint(P.sugiBoard, -0.1), tint(P.bengara, -0.04)]);
    const dark = P.sugiBoard;
    const wall = P.tsuchikabe;
    const Q = { jitter: false };
    b.box(23.4, 0.04, 28.2, tint(P.earth, 0.05), { at: [0, 0, -0.6], ...Q });

    // ---- the street range: ground floor open, upper floor with its rail
    const hx = -4.2, hw = 14.6, zf = 13.0, zb = 5.0, hd = zf - zb, hz = (zf + zb) / 2;
    const x0 = hx - hw / 2, x1 = hx + hw / 2;
    const fl = 0.5, h1 = 2.75, eave = 5.0;
    // side and back walls, and the back rooms; the front 2.6 m of the ground floor is hollow
    const zi = zf - 2.7;
    b.box(hw, h1, zi - zb, wall, { at: [hx, 0, (zi + zb) / 2] });
    b.sym((s) => b.box(0.14, h1, zf - zi, wall, { at: [hx + (s * hw) / 2 - s * 0.07, 0, (zf + zi) / 2] }));
    b.box(hw, 0.2, zf - zi, dark, { at: [hx, h1 - 0.2, (zf + zi) / 2] });
    b.box(9.4, fl, 2.5, tint(P.hinokiAged, 0.03), { at: [x0 + 4.85, 0, zi + 1.25] }); // the raised floor
    b.box(9.3, 0.04, 1.6, P.tatami, { at: [x0 + 4.85, fl, zi + 0.8], ...Q });
    b.box(9.4, 0.12, 0.14, P.keyaki, { at: [x0 + 4.85, fl - 0.08, zi + 2.52] });
    screens(b, 9.2, 1.95, wood, [x0 + 4.85, fl, zi + 0.02], '+z', { leaves: 8, lower: 0.18, cells: [2, 4], open: [3] });
    // the earth-floored passage to the kitchen, dark within
    b.panel(2.2, 2.3, P.black, { at: [x1 - 2.4, 0.04, zi], depth: 0.02 });
    b.box(1.5, 1.9, 0.5, dark, { at: [x1 - 0.95, 0, zi + 0.3] });
    // posts along the street
    const sx = [x0 + 0.1, x0 + 3.2, x0 + 6.4, x0 + 9.6, x1 - 0.1];
    const pq = new Quads();
    for (const x of sx) pq.slab(x - 0.1, x + 0.1, 0, h1, zf - 0.18, zf);
    pq.slab(x0, x1, h1 - 0.45, h1 - 0.2, zf - 0.17, zf - 0.02);
    b.add(pq.geometry(), wood);
    b.box(hw, 0.12, 0.3, P.ishigaki, { at: [hx, 0, zf - 0.05] });

    // upper storey, set back behind a gallery
    const uz = zf - 0.75;
    b.box(hw, eave - h1, uz - zb, wall, { at: [hx, h1, (uz + zb) / 2] });
    b.sym((s) => b.box(0.14, eave - h1, 0.8, wall, { at: [hx + (s * hw) / 2 - s * 0.07, h1, uz + 0.38] }));
    screens(b, hw - 0.4, 1.75, wood, [hx, h1 + 0.08, uz], '+z', { leaves: 14, lower: 0.12, cells: [2, 4], open: [4, 9] });
    railing(b, hw - 0.3, 0.75, wood, [hx, h1 + 0.02, zf - 0.02], '+z', { rails: 2, spacing: 1.45 });
    pent(b, hw + 0.3, 1.25, 0.42, tiled ? P.ibushiTile : P.sugiBoard, [hx, h1 - 0.02, zf], '+z');
    if (tiled) tileRoof(b, hw, hd, 2.1, [hx, eave, hz], { overhang: 0.9, wall });
    else boardRoof(b, hw - 0.9, hd, 1.45, [hx, eave, hz], { overhang: 0.85, wall });
    posts(b, linspace(6, -hw / 2 + 0.1, hw / 2 - 0.1), eave, dark, [hx, 0, zb], '-z', { ys: [h1, eave - 0.1] });
    screens(b, 5.6, 1.1, dark, [hx + 4, h1 + 0.8, zb], '-z', { leaves: 6, cells: [2, 3] });
    posts(b, linspace(5, -hd / 2 + 0.1, hd / 2 - 0.9), eave, dark, [x0, 0, hz], '-x', { ys: [h1, eave - 0.1] });

    // ---- the packhorse entry and shed: lower, one storey and a loft
    const ax = 7.3, aw = 8.2, az = 9.4, ad = 6.4;
    b.box(aw, 3.5, ad, wall, { at: [ax, 0, az] });
    const af = az + ad / 2;
    posts(b, [-4.0, -1.7, 1.3, 4.0], 3.5, dark, [ax, 0, af], '+z', { ys: [2.75, 3.4], t: 0.18 });
    b.panel(2.8, 2.6, P.black, { at: [ax - 0.2, 0.04, af], depth: 0.02 });
    screens(b, 2.2, 1.0, dark, [ax + 2.65, 1.1, af], '+z', { leaves: 1, cells: [11, 1], pane: P.windowDark, bar: 0.07 });
    screens(b, 1.9, 1.6, dark, [ax - 2.85, 0.6, af], '+z', { leaves: 1, cells: [9, 1], pane: P.shojiPaper, bar: 0.05 });
    if (tiled) plainRoof(b, aw, ad, 1.8, [ax, 3.5, az], { overhang: 0.75, verge: 0.2, wall });
    else boardRoof(b, aw - 0.5, ad, 1.15, [ax, 3.5, az], { overhang: 0.6, wall });
    posts(b, linspace(4, -4.0, 4.0), 3.5, dark, [ax, 0, az - ad / 2], '-z', { ys: [2.2, 3.4] });
    if (!b.since(1890)) horse(b, P.bark, [ax - 0.1, 0, 12.3], 0.15, { load: P.rushMat });

    // ---- the guest wing: two storeys of small rooms, galleries towards the garden
    const gx = -7.6, gw = 6.6, gz = -3.6, gd = 16.4, ge = 4.7;
    b.box(gw, ge, gd, wall, { at: [gx, 0, gz] });
    const gf = gx + gw / 2;
    b.veranda(gw, gd, 0.95, dark, { at: [gx, 0, gz], only: ['+x'], h: 0.5, stones: null, steps: [{ side: '+x', at: 1, w: 1.2, kind: 'stone' }] });
    screens(b, gd - 0.6, 1.85, wood, [gf, 0.52, gz], '+x', { leaves: 16, lower: 0.18, cells: [2, 4], open: [6] });
    screens(b, gd - 0.6, 1.7, wood, [gf, 2.9, gz], '+x', { leaves: 16, lower: 0.12, cells: [2, 4], open: [11] });
    b.box(0.95, 0.1, gd, dark, { at: [gf + 0.47, 2.68, gz] });
    railing(b, gd - 0.1, 0.72, wood, [gf + 0.9, 2.76, gz], '+x', { rails: 2, spacing: 1.9 });
    const vp = new Quads();
    for (const z of linspace(5, gz - gd / 2 + 0.1, gz + gd / 2 - 0.1)) vp.slab(gf + 0.82, gf + 0.94, 0.4, ge - 0.1, z - 0.06, z + 0.06);
    b.add(vp.geometry(), dark);
    plainRoof(b, gw, gd, 1.7, [gx, ge, gz], { ridge: 'z', overhang: 1.05, verge: 0.4, color: tiled ? P.ibushiTile : P.kokera, ridgeColor: tiled ? P.ibushiTileOld : dark, wall });
    posts(b, linspace(9, -gd / 2 + 0.1, gd / 2 - 0.1), ge, dark, [gx - gw / 2, 0, gz], '-x', { ys: [2.6, ge - 0.1] });
    for (const z of [-7, -2.4, 2.2]) screens(b, 1.3, 0.8, dark, [gx - gw / 2, 3.2, gz + z + 1], '-x', { leaves: 1, cells: [7, 1] });
    posts(b, linspace(4, -gw / 2 + 0.1, gw / 2 - 0.1), ge, dark, [gx, 0, gz - gd / 2], '-z', { ys: [2.6, ge - 0.1] });

    // ---- the kitchen down the right side, its smoke vent on the ridge
    const kx = 8.0, kw = 6.6, kz = 0.2, kd = 11.6;
    b.box(kw, 3.3, kd, wall, { at: [kx, 0, kz] });
    plainRoof(b, kw, kd, 2.3, [kx, 3.3, kz], { ridge: 'z', overhang: 0.55, verge: 0.4, color: tiled ? P.ibushiTile : P.kokera, ridgeColor: tiled ? P.ibushiTileOld : dark, wall });
    b.box(1.1, 0.7, 2.2, P.oakDark, { at: [kx, 5.35, kz + 1] });
    b.gable(1.2, 2.4, 0.4, tiled ? P.ibushiTile : P.kokera, { at: [kx, 6.05, kz + 1], ridge: 'z', overhang: 0.25, thick: 0.08 });
    posts(b, linspace(6, -kd / 2 + 0.1, kd / 2 - 0.1), 3.3, dark, [kx - kw / 2, 0, kz], '-x', { ys: [2.2, 3.2] });
    posts(b, linspace(4, -kw / 2 + 0.1, kw / 2 - 0.1), 3.3, dark, [kx, 0, kz - kd / 2], '-z', { ys: [2.2] });
    b.panel(1.5, 2.0, P.black, { at: [kx - kw / 2, 0.04, kz + 2.2], facing: '-x' });
    for (const z of [-3.4, -0.6]) screens(b, 1.9, 0.9, dark, [kx - kw / 2, 1.1, kz + z], '-x', { leaves: 1, cells: [9, 1], pane: P.shojiPaper, bar: 0.05 });
    b.panel(1.2, 1.9, dark, { at: [kx, 0, kz - kd / 2], facing: '-z' });

    // ---- the back of the plot: bath with its firewood, privy, storehouse, fence
    b.box(3.6, 2.4, 3.0, dark, { at: [0.6, 0, -11.6] });
    plainRoof(b, 3.6, 3.0, 0.9, [0.6, 2.4, -11.6], { overhang: 0.4, verge: 0.25, color: P.kokera, ridgeColor: dark, wall: dark, thick: 0.09, ridgeH: 0.1 });
    screens(b, 1.4, 0.5, dark, [1.2, 1.7, -10.1], '+z', { leaves: 1, cells: [7, 1] });
    b.panel(0.85, 1.75, tint(dark, -0.06), { at: [-0.4, 0, -10.1] });
    const fw = new Quads();
    for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) fw.slab(2.5, 3.2, r * 0.2, r * 0.2 + 0.17, -12.9 + i * 0.36, -12.6 + i * 0.36);
    b.loose(() => { b.add(fw.geometry(), P.bark); });
    b.box(1.5, 2.1, 1.5, dark, { at: [-2.4, 0, -12.9] });
    b.shed(1.9, 1.9, 0.4, P.kokera, { at: [-2.4, 2.1, -12.9] });
    b.panel(0.75, 1.7, tint(dark, -0.06), { at: [-2.4, 0, -12.15] });
    kura(b, 4.0, 4.8, 4.2, [8.6, 0, -10.6]);
    boardFence(b, 23.2, 1.8, [0, 0, -14.5], '-z');
    boardFence(b, 8.4, 1.8, [11.6, 0, -10.2], '+x');
    boardFence(b, 2.6, 1.8, [-11.5, 0, -13.2], '-x');

    // ---- the courtyard garden and the well
    b.box(5.6, 0.07, 9.4, P.moss, { at: [0.2, 0, -4.4], ...Q });
    well(b, [2.9, 0, 2.6], { roof: true });
    steppingStones(b, [[-2.6, -2.6], [-1.9, -3.4], [-1.2, -4.4], [-0.8, -5.6], [-0.6, -6.8], [-0.4, -8.0], [-0.4, -9.2]]);
    stoneLantern(b, 'kasuga', [1.6, 0, -5.4], { h: 1.6, lit: true });
    basin(b, [-2.4, 0, -0.6]);
    for (const [x, z, r] of [[2.2, -7.2, 0.6], [1.0, -1.2, 0.5], [2.4, -2.6, 0.7]] as const) bush(b, x, z, r);
    b.tree(4.4, { at: [1.2, 0, -7.6], color: P.leafDark });

    // ---- the street: tub, straw hats, club boards, the hanging sign
    b.loose(() => { b.cyl(0.32, 0.22, P.hinoki, { at: [x0 + 2.4, 0.04, zf - 0.02], rTop: 0.36, segs: 9 }); });
    b.loose(() => { b.cyl(0.31, 0.02, P.water, { at: [x0 + 2.4, 0.22, zf - 0.02], segs: 9, ...Q }); });
    strawHats(b, [x0 + 0.9, x0 + 1.5, x0 + 4.0, x0 + 4.6, x0 + 5.2], 2.05, zf + 0.1);
    lantern(b, [x0 + 3.2, 2.5, zf + 0.75], { h: 0.75, pool: 3 });
    lantern(b, [x0 + 9.6, 2.5, zf + 0.75], { h: 0.75, pool: 3 });
    b.loose(() => { for (let i = 0; i < 3; i++) sign(b, 0.36, 0.95, [x1 - 4.0 + i * 0.62, 1.5, zf + 0.6 + (i % 2) * 0.2], '+z', { board: [P.hinoki, P.hinokiAged, P.keyaki][i], n: 3 }); });
    b.loose(() => { sign(b, 2.4, 0.62, [hx - 1.0, 3.4, zf + 0.12], '+z', { board: P.keyaki, ink: P.gold, n: 4 }); });

    // ---- what the dates changed on the front
    if (glass) {
      screens(b, 9.2, 2.2, wood, [x0 + 4.85, 0.12, zf - 0.22], '+z', { leaves: 8, lower: 0.35, cells: [2, 2], pane: P.windowDark });
      b.cyl(0.06, 3.0, P.castIron, { at: [x1 + 0.2, 0, 14.4], segs: 6, ...Q });
      b.cyl(0.15, 0.42, P.windowLit, { at: [x1 + 0.2, 3.0, 14.4], rTop: 0.22, segs: 4, ...Q });
      b.cone(0.27, 0.2, P.castIron, { at: [x1 + 0.2, 3.42, 14.4], segs: 4, ...Q });
      b.light([x1 + 0.2, 0, 14.4], 5, 0xffb060);
    } else {
      b.loose(() => b.noren(2.6, 0.7, P.norenIndigo, { at: [x1 - 2.4, 1.6, zf + 0.02], crest: 'bars', panels: 5, ...Q }));
      andon(b, [x1 - 0.7, 0.04, 14.2]);
    }
    if (now) {
      b.box(6.2, 0.06, 0.6, P.hinoki, { at: [x0 + 4.9, fl + 0.7, zi + 1.1], ...Q });
      b.sym((s) => b.box(0.08, 0.7, 0.5, P.hinoki, { at: [x0 + 4.9 + s * 2.8, fl, zi + 1.1], ...Q }));
      b.box(9.0, 0.05, 0.08, P.windowLit, { at: [x0 + 4.85, h1 - 0.52, zf - 0.3], ...Q });
      b.box(0.7, 1.5, 0.1, P.white, { at: [x1 - 4.9, 0.04, 14.2], ...Q });
      sign(b, 0.5, 1.1, [x1 - 4.9, 0.3, 14.26], '+z', { board: P.white, ink: P.norenIndigo, n: 3 });
      b.light([x0 + 4.85, 0, 13.6], 5, 0xffd9a0);
    }

    b.collider(hw, zi - zb, { at: [hx, 0, (zi + zb) / 2] });
    b.collider(aw, ad, { at: [ax, 0, az] });
    b.collider(gw, gd, { at: [gx, 0, gz] });
    b.collider(kw, kd, { at: [kx, 0, kz] });
    b.collider(4.2, 5, { at: [8.6, 0, -10.6] });
    b.collider(3.6, 3, { at: [0.6, 0, -11.6] });
    b.collider(23.2, 0.2, { at: [0, 0, -14.5] });
    b.deck(9.4, 2.5, fl, { at: [x0 + 4.85, 0, zi + 1.25] });
  },
};
