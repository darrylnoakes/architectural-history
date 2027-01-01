import { P, linspace, pine, stoneLantern, tint, type BuildingDef } from '@ah/kit';
import { Quads, andon, basin, boat, bush, jetty, lakeEdge, lantern, pent, plainRoof, posts, railing, screens, sign, steppingStones, tileRoof } from './shared';

/*
 * On the water: the lane is at the front (+Z), the lake (or moat) along the back edge (-Z). The model
 * digs its own strip of water from z = -15 to the bank at z = -11.6. A bamboo fence and small gate, a
 * tea garden with its detached room on the right, the two-storey house across the back with its
 * balconies over the water, the kitchen in the right-hand corner.
 */
export const teaHouse: BuildingDef = {
  id: 'tea-house',
  name: 'Restaurant and tea-house (ryotei)',
  style: 'Late Edo, sukiya manner',
  date: 'c. 1790',
  summary:
    'By the late eighteenth century a prosperous townsman could pay for what lords and tea masters had at home: a meal served course by course in a private room with a view and a garden. ' +
    'The house borrows the manner of the tea hut (sukiya): slender posts, plain earth-coloured walls, thin eaves, and sliding paper on every side that opens to a railed balcony over the water. ' +
    'The kitchen lived off the lake: carp, eel, crucian carp fermented with salt and rice and, in winter, duck. In the garden stands the real thing, a tea room of four and a half mats, entered on one’s knees.',
  materials: ['cedar, some with the bark left on', 'grey pantiles, shingle and thatch', 'ochre earth plaster', 'paper screens', 'bamboo'],
  lookFor: [
    { label: 'Balcony over the water', note: 'The best rooms are at the back, with rails low enough to lean on while seated on the floor. In summer the screens were taken out for the breeze.', at: [-3.6, 4.3, -13.2] },
    { label: 'Tea room of four and a half mats', note: 'A hut about 2.7 m square with a thatched roof, detached from the house and approached through the garden.', at: [6.6, 3.0, 6.6] },
    { label: 'Crawl-in door (nijiriguchi)', note: 'About 65 cm square. Host and guest, whatever their rank, went in on their knees, and a sword was left on the rack outside.', at: [5.8, 0.95, 6.75] },
    { label: 'Dewy path (roji)', note: 'Stepping stones lead guests from the gate, past a stone basin for rinsing hands and mouth, slowly enough to leave the street behind.', at: [1.9, 0.3, 6.8] },
    { label: 'Thin eaves of tile and board', note: 'A light house wants a light edge: the tiles stop short and thin boards carry the eave on.', at: [-9.0, 5.7, -3.2] },
  ],
  influences: ['shoin-tea'],
  revisions: [
    { year: 1912, note: 'Electric light, glass in the screens on the water side, and beer on the menu.' },
  ],
  build(b) {
    const modern = b.since(1912);
    const wood = P.hinokiAged;
    const dark = P.sugiBoard;
    const wall = b.pick([P.jurakuWall, tint(P.jurakuWall, -0.04), tint(P.tsuchikabe, 0.05)]);
    const Q = { jitter: false };
    const face = -11.6;
    lakeEdge(b, 24, -15, face, { top: tint(P.earth, 0.05) });
    b.box(23.6, 0.04, 24.0, tint(P.moss, 0.04), { at: [0, 0, 2.6], ...Q });
    b.box(13.5, 0.07, 1.9, P.rakedGravel, { at: [-4.6, 0, -1.6], ...Q });

    // ---- the house: two storeys across the back, set at the bank
    const hx = -4.4, hw = 12.0, hz = -7.2, hd = 7.4, fl = 0.55, h1 = 2.95, eave = 5.6;
    const zw = hz - hd / 2, zg = hz + hd / 2; // water side, garden side
    const xl = hx - hw / 2, xr = hx + hw / 2;
    b.box(hw, eave, hd, wall, { at: [hx, 0, hz] });
    for (const [z, f] of [[zw, '-z'], [zg, '+z']] as const) {
      posts(b, linspace(7, -hw / 2 + 0.06, hw / 2 - 0.06), eave, wood, [hx, 0, z], f, { ys: [2.42, h1 + 1.9], t: 0.11 });
      const lower = f === '-z' && modern ? { cells: [1, 2] as [number, number], pane: P.windowDark, lower: 0.2 } : { cells: [2, 4] as [number, number], lower: 0.14 };
      screens(b, hw - 0.2, 1.82, wood, [hx, fl, z], f, { leaves: 12, open: f === '-z' ? [3, 8] : [5], ...lower });
      screens(b, hw - 0.2, 1.8, wood, [hx, h1 + 0.05, z], f, { leaves: 12, cells: [2, 4], lower: 0.14, open: f === '-z' ? [2, 6, 7] : [9] });
    }
    for (const f of ['-x', '+x'] as const) {
      const x = f === '-x' ? xl : xr;
      posts(b, linspace(5, -hd / 2 + 0.06, hd / 2 - 0.06), eave, wood, [x, 0, hz], f, { ys: [2.42, h1, h1 + 1.9], t: 0.11 });
      screens(b, 3.4, 1.8, wood, [x, h1 + 0.05, hz], f, { leaves: 4, cells: [2, 4], lower: 0.14 });
      if (f === '-x') screens(b, 3.4, 1.82, wood, [x, fl, hz], f, { leaves: 4, cells: [2, 4], lower: 0.14 });
    }
    // the garden side: a veranda under a boarded pent roof; the upper roof's eave carried on in thin board
    b.veranda(hw, hd, 1.05, wood, { at: [hx, 0, hz], only: ['+z', '-x'], h: fl - 0.05, stones: null, steps: [{ side: '+z', at: 2.2, w: 1.5, kind: 'stone' }] });
    pent(b, hw + 1.4, 1.45, 0.42, P.kokera, [hx, h1 - 0.02, zg], '+z', { thick: 0.06 });
    pent(b, hd + 0.2, 1.4, 0.42, P.kokera, [xl, h1 - 0.02, hz], '-x', { thick: 0.06 });
    b.box(hw + 2.2, 0.05, hd + 2.5, dark, { at: [hx, eave - 0.12, hz], ...Q });
    tileRoof(b, hw, hd, 1.95, [hx, eave, hz], { overhang: 0.8, verge: 0.55, thick: 0.1, ridgeH: 0.24, wall });
    // the water side: balcony on both floors, on posts that stand in the lake
    const out = 1.75;
    for (const y of [fl - 0.05, h1 + 0.02]) {
      b.box(hw + 0.3, 0.1, out, wood, { at: [hx, y - 0.1, zw - out / 2] });
      railing(b, hw + 0.2, 0.62, wood, [hx, y, zw - out + 0.08], '-z', { rails: 2, spacing: 1.5 });
      b.sym((s) => railing(b, out - 0.2, 0.62, wood, [hx + s * (hw / 2 + 0.1), y, zw - out / 2], s > 0 ? '+x' : '-x', { rails: 2 }));
    }
    const wp = new Quads();
    for (const x of linspace(6, hx - hw / 2, hx + hw / 2)) wp.slab(x - 0.07, x + 0.07, -2.4, eave - 0.3, zw - out + 0.02, zw - out + 0.16);
    wp.slab(hx - hw / 2, hx + hw / 2, h1 + 2.2, h1 + 2.32, zw - out + 0.02, zw - out + 0.14);
    b.add(wp.geometry(), wood);
    pent(b, hw + 1.3, out + 0.75, 0.55, P.kokera, [hx, eave - 0.05, zw], '-z', { thick: 0.06 });
    for (const x of [-3.6, 0, 3.6]) lantern(b, [hx + x, h1 + 2.0, zw - out + 0.25], { h: 0.5, color: modern ? P.windowLit : undefined });

    // ---- the entrance at the right-hand end: a small tiled porch and an earth-floored hall
    const ex = 2.6;
    b.box(1.9, 2.6, 4.0, wall, { at: [ex, 0, -6.4] });
    b.panel(1.3, 1.95, P.black, { at: [ex, 0.05, -4.4], depth: 0.02 });
    screens(b, 0.65, 1.95, wood, [ex + 0.33, 0.05, -4.37], '+z', { leaves: 1, cells: [6, 1], pane: P.shojiPaper });
    plainRoof(b, 1.9, 6.0, 0.8, [ex, 2.6, -5.6], { ridge: 'z', overhang: 0.55, verge: 0.3, wall, ridgeH: 0.18 });
    b.sym((s) => b.box(0.1, 2.6, 0.1, wood, { at: [ex + s * 0.9, 0, -2.8] }));
    b.loose(() => b.noren(1.4, 0.55, P.norenIndigo, { at: [ex, 1.6, -4.34], crest: 'ring', panels: 3 }));
    lantern(b, [ex, 2.35, -2.9], { h: 0.5, pool: 2.4 });

    // ---- the kitchen: one storey, smoke vent, a door to its own jetty for fish
    const kx = 7.8, kw = 7.2, kz = -7.2, kd = 6.8;
    b.box(kw, 2.9, kd, tint(wall, -0.03), { at: [kx, 0, kz] });
    b.box(kw + 0.06, 1.0, kd + 0.06, dark, { at: [kx, 0, kz] });
    plainRoof(b, kw, kd, 1.9, [kx, 2.9, kz], { overhang: 0.65, verge: 0.35, wall });
    b.box(2.0, 0.6, 1.0, P.oakDark, { at: [kx + 0.6, 4.65, kz] });
    b.gable(2.2, 1.2, 0.4, P.ibushiTile, { at: [kx + 0.6, 5.25, kz], overhang: 0.2, thick: 0.08 });
    for (const [z, f] of [[kz - kd / 2, '-z'], [kz + kd / 2, '+z']] as const) {
      screens(b, 2.6, 0.9, dark, [kx + (f === '+z' ? 1.4 : -1.2), 1.15, z], f, { leaves: 2, cells: [7, 1] });
      b.panel(1.0, 1.85, P.oakDark, { at: [kx + (f === '+z' ? -1.7 : 2.2), 0, z], facing: f });
    }
    jetty(b, 10.0, -11.0, -14.6, 1.1, dark);
    b.cyl(0.42, 0.5, P.hinokiAged, { at: [8.4, 0, -11.1], segs: 9 });
    b.cyl(0.4, 0.02, P.water, { at: [8.4, 0.46, -11.1], segs: 9, ...Q });
    boat(b, 5.0, 1.2, [6.6, -1.4, -13.6], Math.PI / 2, tint(P.sugiBoard, -0.04));

    // ---- the tea room of four and a half mats
    const tx = 6.8, tz = 5.0, ts = 2.9;
    b.box(ts, 0.3, ts, dark, { at: [tx, 0.05, tz] });
    b.box(ts, 1.75, ts, tint(P.tsuchikabe, -0.03), { at: [tx, 0.35, tz] });
    for (const f of ['+z', '-z', '+x', '-x'] as const) {
      const d = f === '+z' ? [0, ts / 2] : f === '-z' ? [0, -ts / 2] : f === '+x' ? [ts / 2, 0] : [-ts / 2, 0];
      posts(b, [-ts / 2 + 0.05, ts / 2 - 0.05], 2.1, P.bark, [tx + d[0], 0, tz + d[1]], f, { t: 0.1, ys: [0.36] });
    }
    // crawl-in door, its stone, the windows of bared lath, the sword rack
    b.panel(0.72, 0.72, P.hinoki, { at: [tx - 1.0, 0.45, tz + ts / 2], depth: 0.05 });
    b.panel(0.6, 0.6, dark, { at: [tx - 1.0, 0.5, tz + ts / 2], depth: 0.075 });
    b.box(0.7, 0.2, 0.45, P.ishigaki, { at: [tx - 1.0, 0, tz + ts / 2 + 0.4] });
    screens(b, 1.1, 0.6, P.bamboo, [tx + 0.5, 1.2, tz + ts / 2], '+z', { leaves: 1, cells: [6, 4] });
    screens(b, 1.0, 0.8, P.bamboo, [tx - ts / 2, 0.9, tz], '-x', { leaves: 1, cells: [6, 4] });
    screens(b, 0.8, 1.6, wood, [tx, 0.4, tz - ts / 2], '-z', { leaves: 1, cells: [2, 5] });
    b.box(1.0, 0.06, 0.24, wood, { at: [tx + 0.5, 1.95, tz + ts / 2 + 0.12] });
    pent(b, ts + 0.8, 1.0, 0.36, P.kokera, [tx, 2.32, tz + ts / 2], '+z', { thick: 0.06 });
    b.sym((s) => b.cyl(0.05, 1.98, P.bark, { at: [tx + s * 1.7, 0, tz + ts / 2 + 0.9], segs: 5 }));
    b.thatchRoof(ts, ts, 1.7, P.kayaThatchOld, { at: [tx, 2.1, tz], form: 'irimoya', thick: 0.3, overhang: 0.55, ridge: 'bamboo', wall: tint(P.tsuchikabe, 0.02) });
    // the waiting bench
    b.box(1.9, 1.9, 0.08, tint(P.tsuchikabe, -0.02), { at: [10.4, 0, 10.6] });
    b.box(1.8, 0.08, 0.5, wood, { at: [10.4, 0.42, 10.95] });
    b.sym((s) => b.cyl(0.05, 1.85, P.bark, { at: [10.4 + s * 0.95, 0, 11.4], segs: 5 }));
    b.shed(2.3, 1.3, 0.35, P.kokera, { at: [10.4, 1.85, 11.05] });

    // ---- the garden: path, basin, lanterns, moss, pines
    steppingStones(b, [[-1.0, 12.8], [-0.5, 11.9], [0.2, 11.1], [0.7, 10.2], [0.6, 9.2], [0.9, 8.2], [1.6, 7.4], [2.5, 7.2], [3.4, 7.5], [4.3, 7.7], [5.1, 7.4], [1.3, 6.4], [1.5, 5.3], [1.8, 4.2], [2.0, 3.1], [2.3, 2.0], [2.5, 0.9], [2.6, -0.2], [2.6, -1.3], [2.6, -2.3], [1.5, 0.2], [0.3, -0.2], [-0.9, -0.6], [-1.9, -1.2]]);
    basin(b, [3.5, 0, 5.2]);
    stoneLantern(b, 'yukimi', [-6.4, 0, 1.6], { lit: true });
    stoneLantern(b, 'kasuga', [3.0, 0, 9.4], { h: 1.6, lit: true });
    b.cyl(2.0, 0.09, P.ishigakiMoss, { at: [-6.0, 0, 4.6], segs: 10 });
    b.cyl(1.75, 0.1, P.water, { at: [-6.0, 0, 4.6], segs: 10, ...Q });
    pine(b, 5.2, [-9.2, 0, 7.6], { seed: 6, rotY: 0.3 });
    pine(b, 3.4, [-8.6, 0, 2.6], { seed: 2, rotY: 1.2 });
    b.tree(5.5, { at: [9.6, 0, 1.0], color: tint(P.leafAutumn, 0.0) });
    b.tree(5.0, { at: [-3.0, 0, 9.6], color: P.leafDark });
    for (const [x, z, r] of [[-3.6, 3.4, 0.7], [-7.8, 6.6, 0.6], [-1.6, 6.8, 0.8], [-10.4, 4.6, 0.8], [4.2, 2.6, 0.6], [9.4, 7.6, 0.7], [-10.4, 11.2, 0.9], [4.6, 11.6, 0.8]] as const) bush(b, x, z, r);

    // ---- the front: bamboo fence and a low thatched gate, a hedge down the sides
    const gx = -1.2;
    const fence = (xa: number, xb: number) => {
      const q = new Quads();
      const n = Math.round((xb - xa) / 0.3);
      for (let i = 0; i <= n; i++) q.rect(xa + ((xb - xa) * i) / n - 0.05, xa + ((xb - xa) * i) / n + 0.05, 0.1, 1.55, 0.06);
      for (const y of [0.4, 0.95, 1.45]) q.slab(xa, xb, y, y + 0.06, 0.0, 0.12);
      b.add(new Quads().slab(xa, xb, 0.1, 1.5, -0.04, 0.04).geometry(), tint(P.bamboo, -0.14), { at: [0, 0, 13.6] });
      b.add(q.geometry(), P.bamboo, { at: [0, 0, 13.6] });
    };
    fence(-11.6, gx - 1.2);
    fence(gx + 1.2, 11.6);
    b.sym((s) => {
      b.cyl(0.09, 2.2, P.bark, { at: [gx + s * 1.05, 0, 13.6], segs: 6 });
      b.box(0.85, 1.6, 0.05, P.bamboo, { at: [gx + s * 0.95, 0.12, 13.15], rotY: Math.PI / 2 });
      b.box(0.7, 1.5, 14.6, P.hedge, { at: [s * 11.45, 0, 6.2] });
      b.box(0.7, 1.5, 9.5, tint(P.hedge, -0.03), { at: [s * 11.6, 0, -6.0] });
    });
    b.thatchRoof(2.3, 1.0, 0.75, P.kayaThatchOld, { at: [gx, 2.15, 13.6], form: 'kirizuma', thick: 0.22, overhang: 0.35, verge: 0.25, ridge: 'bamboo', wall: P.bamboo });

    // ---- what 1912 brought: a street lamp at the gate and an enamelled sign; before it a paper lantern stand
    if (modern) {
      b.box(0.12, 3.6, 0.12, dark, { at: [gx + 1.9, 0, 14.2], ...Q });
      b.beam([gx + 1.9, 3.4, 14.2], [gx + 1.3, 3.55, 14.2], 0.05, 0.05, P.castIron, Q);
      b.cone(0.26, 0.14, P.porcelainEnamel, { at: [gx + 1.3, 3.38, 14.2], segs: 8, ...Q });
      b.sphere(0.12, P.windowLit, { at: [gx + 1.3, 3.34, 14.2], segs: 6, ...Q });
      b.light([gx + 1.3, 0, 14.2], 5, 0xffd9a0);
      sign(b, 0.6, 1.0, [gx + 3.2, 1.75, 13.72], '+z', { board: P.doorBlue, ink: P.white, n: 2 });
      for (let i = 0; i < 2; i++) b.box(0.45, 0.3, 0.3, P.cedar, { at: [5.0, i * 0.3, -3.4], ...Q });
    } else andon(b, [gx + 1.7, 0, 14.2]);

    b.collider(hw, hd, { at: [hx, 0, hz] });
    b.collider(1.9, 4, { at: [ex, 0, -6.4] });
    b.collider(kw, kd, { at: [kx, 0, kz] });
    b.collider(ts, ts, { at: [tx, 0, tz] });
    b.collider(9.2, 0.3, { at: [-7, 0, 13.6] });
    b.collider(11.6, 0.3, { at: [5.8, 0, 13.6] });
    b.sym((s) => b.collider(0.7, 24, { at: [s * 11.5, 0, 1.5] }));
  },
};
