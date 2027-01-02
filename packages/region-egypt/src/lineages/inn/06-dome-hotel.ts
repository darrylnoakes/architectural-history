import { P, mix, spread, tint, type Builder, type BuildingDef, type Vec3 } from '@ah/kit';
import { BOUGAINVILLEA, Bag, POOL, arches, barrel, bloom, fr, lounger, lowDome, plank, rail, riverFront, shade } from './shared';

/*
 * Stands alone, 44 x 44. The front (+Z) is the Nile: the bank's face is at z = 9.6 and the model digs its
 * own strip of water from there to z = 22, where the cruise boat lies. The lodge fills z -22 to 9.6.
 */
const BANK = 9.6, H = 3.0;

interface Skin { wall: number; dome: number; trim: number; wood: number; shadow: number }

/** Two rooms side by side, 9 m × 5.4, each under a shallow dome, with a vaulted porch between two arches. Local front +Z. */
function pair(b: Builder, at: Vec3, rotY: number, c: Skin, k: number): void {
  b.group({ at, rotY }, () => {
    const q = { jitter: false };
    b.box(9, H, 5.4, c.wall, { ...q });
    b.box(9.3, 0.4, 5.7, tint(c.wall, -0.05), { ...q });
    const T = new Bag(), dark = new Bag(), lit = new Bag(), wood = new Bag();
    const F = fr([0, 0, 2.7]), B = fr([0, 0, -2.7], Math.PI);
    // a rounded parapet round the roof
    for (const [x0, x1, z0, z1] of [[-4.5, 4.5, 2.45, 2.7], [-4.5, 4.5, -2.7, -2.45], [-4.5, -4.25, -2.45, 2.45], [4.25, 4.5, -2.45, 2.45], [-0.13, 0.13, -2.45, 2.45]] as const) T.box(fr([0, 0, 0]), x0, x1, H, H + 0.32, z0, z1);
    T.add(b, c.wall);
    for (const s of [-1, 1]) {
      lowDome(b, 3.9, c.dome, [s * 2.25, H - 0.05, 0], { rise: k % 2 ? 0.8 : 0.95, drum: 0.45, segs: 9 });
      wood.arch(F, s * 1.35, 0.05, 1.05, 2.15, 0.03);
      lit.arch(F, s * 3.25, 0.7, 1.0, 1.4, 0.03);
      dark.pane(B, s * 2.25 - 0.45, 1.9, 0.3, 0.5).pane(B, s * 2.25, 1.9, 0.3, 0.5).pane(B, s * 2.25 + 0.45, 1.9, 0.3, 0.5);
    }
    wood.add(b, c.wood);
    lit.add(b, P.windowDark);
    dark.add(b, c.shadow);
    // the porch: two arches carrying a vault, cushions on a built bench
    arches(b, 5.2, 2.65, 2, c.wall, { at: [0, 0, 4.35], open: 1.95, openH: 2.25, t: 0.4 });
    b.sym((s) => b.box(0.4, 2.65, 1.5, c.wall, { at: [s * 2.4, 0, 3.4], ...q }));
    barrel(b, 1.95, 5.2, 0.62, c.dome, [0, 2.62, 3.55], Math.PI / 2);
    b.loose(() => b.sym((s) => b.box(0.9, 0.42, 1.5, mix(c.wood, P.reliefRed, 0.55), { at: [s * 0.55, 0.05, 3.4], ...q })));
    b.box(9.3, 0.06, 2.6, P.travertine, { at: [0, 0, 4], ...q });
  });
}

/** A small cruise boat, 41 m long, its bow to -X and its keel under (0, z): a dining deck, a cabin deck and a sun deck. */
function cruiser(b: Builder, z: number): void {
  return b.loose(() => {
    const q = { jitter: false }, W = 3.7, Y = -1.2, white = P.whitewash;
    // the hull: a flat side that narrows to a blunt bow
    const out: [number, number][] = [[20, -W], [20, W], [-14, W], [-18.6, W * 0.62], [-20.6, 0], [-18.6, -W * 0.62], [-14, -W]];
    const hull = new Bag(), belt = new Bag(), deck = new Bag();
    const ring = (T: Bag, y0: number, y1: number, k0: number, k1: number) => out.forEach((p, i) => {
      const r = out[(i + 1) % out.length]!;
      T.quad([r[0] * k0, y0, z + r[1] * k0], [p[0] * k0, y0, z + p[1] * k0], [p[0] * k1, y1, z + p[1] * k1], [r[0] * k1, y1, z + r[1] * k1]);
    });
    const lid = (T: Bag, y: number) => { for (let i = 1; i + 1 < out.length; i++) T.tri([out[0]![0], y, z + out[0]![1]], [out[i + 1]![0], y, z + out[i + 1]![1]], [out[i]![0], y, z + out[i]![1]]); };
    ring(hull, Y - 0.6, Y + 1.5, 0.96, 1);
    ring(belt, Y - 0.05, Y + 0.3, 1.0, 1.004);
    lid(deck, Y + 1.5);
    hull.add(b, white);
    belt.add(b, P.egyptianBlue);
    deck.add(b, P.travertine);
    const y1 = Y + 1.5, y2 = y1 + 2.5, y3 = y2 + 2.5;
    b.box(32, y2 - y1, W * 2 - 0.5, white, { at: [2.6, y1, z], ...q });
    b.box(30, y3 - y2, W * 2 - 0.9, white, { at: [3.4, y2, z], ...q });
    b.box(35, 0.14, W * 2 + 0.3, white, { at: [2.3, y2 - 0.1, z], ...q });
    b.box(33, 0.14, W * 2 + 0.3, white, { at: [3.1, y3 - 0.1, z], ...q });
    const glass = new Bag(), iron = new Bag(), line = new Bag();
    for (const s of [-1, 1]) {
      const f = fr([0, 0, z], s > 0 ? 0 : Math.PI);
      for (const x of spread(9, -11.6, 16.8)) glass.pane(f, s * x, y1 + 0.75, 2.7, 1.3, W - 0.22);
      for (const x of spread(10, -10, 16.8)) glass.pane(f, s * x, y2 + 0.35, 1.9, 1.75, W - 0.42);
      line.pane(f, s * 2.3, y2 - 0.08, 35, 0.1, W + 0.165).pane(f, s * 3.1, y3 - 0.08, 33, 0.1, W + 0.165);
      const g = fr([0, 0, z + s * (W + 0.02)], s > 0 ? 0 : Math.PI);
      rail(iron, g, s > 0 ? -15 : -19.6, s > 0 ? 19.6 : 15, y2, 0.95, 1.6);
      rail(iron, g, s > 0 ? -13.2 : -19.4, s > 0 ? 19.4 : 13.2, y3, 0.95, 1.6);
    }
    rail(iron, fr([-13.3, 0, z], -Math.PI / 2), -W, W, y3, 0.95, 1.2);
    rail(iron, fr([-15.1, 0, z], -Math.PI / 2), -W, W, y2, 0.95, 1.2);
    // the bridge looks out over the bow from the cabin deck
    glass.pane(fr([-11.62, 0, z], -Math.PI / 2), 0, y2 + 0.9, 5.4, 1.2, 0.02).pane(fr([-13.42, 0, z], -Math.PI / 2), 0, y1 + 0.8, 5.6, 1.3, 0.02);
    glass.add(b, P.windowDark);
    iron.add(b, P.steel);
    line.add(b, P.egyptianBlue);
    // the sun deck: an awning, loungers, a small pool, the funnel
    b.box(13, 0.1, W * 2 - 1.2, P.linenSail, { at: [4.5, y3 + 2.3, z], ...q });
    const post = new Bag(), o = fr([0, 0, z]), beds = new Bag();
    for (const x of [-1.8, 4.5, 10.8]) for (const s of [-1, 1]) post.box(o, x - 0.05, x + 0.05, y3, y3 + 2.3, s * 2.9 - 0.05, s * 2.9 + 0.05);
    post.add(b, P.steel);
    for (const x of spread(5, -11.4, -3.4)) for (const s of [-1, 1]) lounger(beds, x, y3, z + s * 2.2, s > 0 ? Math.PI : 0);
    b.loose(() => beds.add(b, P.whitewash));
    b.box(4.2, 0.5, 3.2, white, { at: [14.2, y3, z], ...q });
    b.box(3.6, 0.04, 2.6, POOL, { at: [14.2, y3 + 0.49, z], ...q });
    b.box(1.6, 1.9, 2.2, P.egyptianBlue, { at: [17.8, y3, z] });
  });
}

export const domeHotel: BuildingDef = {
  id: 'dome-hotel',
  name: 'Lodge with domes, and a hotel that floats',
  style: 'Vernacular revival, after Hassan Fathy',
  date: '2006',
  summary:
    'From about 1995 some hotels turned away from the concrete slab and built low, with domes, vaults and earth-coloured plaster. ' +
    'The architect Hassan Fathy had used these forms in the 1940s to house poor villagers cheaply, with Nubian masons; now they sold a quiet holiday to foreigners. ' +
    'The thick walls and high domes do keep rooms cooler. But many of the walls that look like mud are cement block with coloured plaster over it, and every room has an air conditioner out of sight. ' +
    'Many visitors to Upper Egypt slept on the water instead, on a cruise boat of the kind moored here. There were about 300 of them before 2011.',
  materials: ['mud brick, or cement block plastered to look like it', 'lime and sand plaster', 'brick domes and vaults', 'palm-rib shades', 'steel boat with aluminium windows'],
  lookFor: [
    { label: 'Domes in pairs', note: 'Each dome is one bedroom and the vault between is a shared porch. Twelve rooms in all, where the state hotel has sixty.', at: [-8.2, 5.4, -17.4] },
    { label: 'Tower like a pigeon house', note: 'Village pigeon towers have pots and perches for hundreds of birds. This one hides the water tank.', at: [18.4, 10.4, -9.6] },
    { label: 'Pool with a dark edge', note: 'Dark tiles make the water reflect the domes. The same water once fed a field.', at: [-1.0, 1.0, -0.9] },
    { label: 'Palm-rib shade', note: 'Split palm ribs nailed to a frame give broken shade and let the hot air out. Village carpenters still make crates and beds of the same ribs.', at: [13.6, 3.3, 5.6] },
    { label: 'Cruise boat', note: 'Dining room and kitchens near the water line, cabins with sliding windows above, and a sun deck with a small pool. This is a small one; most are 70 m long with four or five decks, and sail between Luxor and Aswan in three or four nights.', at: [4.5, 7.9, 13.4] },
  ],
  modelledOn:
    'Generic. Hotels in this manner stand on the west bank at Luxor, among them Al Moudira of the early 2000s, designed by Olivier Sednaoui, and at El Gouna on the Red Sea, where Rami El Dahan and Soheir Farid built one with Michael Graves in the 1990s.',
  influences: ['fathy-earth'],
  build(b) {
    const wall = b.pick([mix(P.mudBrickPale, P.desertSand, 0.5), mix(P.mudPlasterNile, P.desertSand, 0.45), mix(P.mudBrickPale, P.brickOrange, 0.16)]);
    const c: Skin = { wall, dome: tint(wall, 0.045), trim: tint(wall, -0.06), wood: b.pick([mix(P.doorBlue, P.hajjBlue, 0.35), tint(P.palmLog, -0.05)]), shadow: tint(P.nileMud, -0.16) };
    const q = { jitter: false }, o = fr([0, 0, 0]);

    // ---- the river, the bank, sand and paths
    riverFront(b, 44, BANK, 22, { bank: P.thebanLimestone, top: tint(P.desertSand, 0.02) });
    b.box(44, 0.05, 29.6, tint(P.desertSand, 0.02), { at: [0, 0, -7.2], ...q });
    const green = new Bag(), path = new Bag();
    green.flat(-12.4, -7.4, 0.08, -10.6, 5.4).flat(5.4, 9.6, 0.08, -9.4, 5.4).flat(-7.4, 5.4, 0.08, -11.4, -8.6);
    path.flat(-1.9, 0.0, 0.09, -11.4, -8.6).flat(-22, 22, 0.07, 6.6, 8.6).flat(9.8, 12.2, 0.09, -11, 6.6);
    green.add(b, P.berseemGreen);
    path.add(b, P.travertine);

    // ---- twelve rooms: three pairs along the back, two on the left, one on the right
    pair(b, [-16.6, 0, -18.6], 0, c, 0);
    pair(b, [-6.8, 0, -18.6], 0, c, 1);
    pair(b, [3.0, 0, -18.6], 0, c, 2);
    pair(b, [-18.9, 0, -7.6], Math.PI / 2, c, 3);
    pair(b, [-18.9, 0, 2.0], Math.PI / 2, c, 1);
    pair(b, [18.9, 0, -1.6], -Math.PI / 2, c, 0);

    // ---- the reception: a hall under a big dome, an arch in front, the tower beside it
    const rx = 14.4, rz = -16.6;
    b.box(12.8, 3.6, 9.4, c.wall, { at: [rx, 0, rz], ...q });
    b.box(13.1, 0.45, 9.7, c.trim, { at: [rx, 0, rz], ...q });
    b.box(6.8, 5.0, 6.8, c.wall, { at: [rx - 1.4, 0, rz + 0.8], ...q });
    lowDome(b, 6.4, c.dome, [rx - 1.4, 5.0, rz + 0.8], { rise: 1.0, drum: 0.8, segs: 14 });
    b.sphere(0.2, P.giltElectrum, { at: [rx - 1.4, 8.8, rz + 0.8], segs: 6, ...q });
    for (const z of [-2.9, 0, 2.9]) barrel(b, 2.7, 3.6, 1.0, c.dome, [rx + 4.3, 3.55, rz + z], Math.PI / 2);
    b.archway(5.2, 5.4, c.wall, { at: [rx - 1.4, 0, rz + 4.85], t: 0.9, open: 2.9, openH: 4.2, shape: 'round' });
    const RF = fr([rx - 1.4, 0, rz + 4.72]), dk = new Bag(), gl = new Bag();
    gl.arch(RF, 0, 0.05, 2.5, 3.6, 0.04);
    gl.arch(fr([rx + 4.3, 0, rz + 4.7]), 0, 0.7, 1.3, 1.9, 0.03);
    for (const x of [-3, 0, 3]) dk.pane(fr([rx, 0, rz - 4.7], Math.PI), x, 1.9, 0.5, 0.9);
    for (const x of [-2.6, 0, 2.6]) gl.arch(fr([rx + 6.4, 0, rz], Math.PI / 2), x, 0.9, 0.9, 1.7, 0.03);
    gl.add(b, P.windowDark);
    b.panel(1.3, 2.1, c.wood, { at: [rx + 3, 0, rz - 4.7], facing: '-z', shape: 'round' });
    // small star lights in the big drum
    for (const a of spread(8, 0, (Math.PI * 7) / 4)) dk.pane(fr([rx - 1.4, 0, rz + 0.8], a), 0, 5.2, 0.35, 0.4, 3.28);
    dk.add(b, c.shadow);

    // the tower: a square shaft, a room with arches, and a pigeon-house head
    const tx = 18.4, tz = -9.6;
    b.batterWall(3.6, 6.4, 3.6, c.wall, { at: [tx, 0, tz], batter: 0.05 });
    const TW = new Bag();
    for (const yaw of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) {
      const f = fr([tx, 0, tz], yaw);
      TW.arch(f, 0, 4.1, 0.9, 1.5, 1.7);
      if (yaw !== Math.PI) TW.pane(f, 0, 1.6, 0.4, 0.7, 1.82);
    }
    TW.add(b, c.shadow);
    b.box(3.5, 0.25, 3.5, c.trim, { at: [tx, 6.4, tz], ...q });
    b.pigeonTower(1.6, 4.6, c.dome, { at: [tx, 6.6, tz], taper: 0.72 });
    b.panel(1.0, 2.0, c.wood, { at: [tx - 1.82, 0, tz], facing: '-x', shape: 'round' });

    // ---- the pool on a low deck of stone, its edge dark
    const px = -1, pz = -1.6;
    b.box(12.4, 0.45, 13, P.travertine, { at: [px, 0, pz], ...q });
    const E = new Bag();
    E.box(o, px - 4.2, px + 4.2, 0.45, 0.62, pz + 3.7, pz + 4.3).box(o, px - 4.2, px + 4.2, 0.45, 0.62, pz - 4.3, pz - 3.7);
    E.box(o, px - 4.2, px - 3.6, 0.45, 0.62, pz - 3.7, pz + 3.7).box(o, px + 3.6, px + 4.2, 0.45, 0.62, pz - 3.7, pz + 3.7);
    E.add(b, P.greyGranite);
    b.box(7.3, 0.06, 7.5, mix(POOL, P.slateBlue, 0.55), { at: [px, 0.47, pz], ...q });
    const R = new Bag();
    for (const z of [-3.2, -1.2, 1.2, 3.2]) for (const s of [-1, 1]) lounger(R, px + s * 5.2, 0.45, pz + z, (s * Math.PI) / 2);
    b.loose(() => R.add(b, P.linenSail));
    for (const z of [-2.2, 2.2]) for (const s of [-1, 1]) shade(b, [px + s * 5.5, 0.45, pz + z], 1.3, P.reedMat, 2.3);

    // ---- the terrace restaurant: a palm-rib shade on built piers
    const S = new Bag(), Q = new Bag(), sx = 13.6, sz = 4.4;
    for (const x of [-3.2, 0, 3.2]) for (const z of [-1.7, 1.7]) Q.box(o, sx + x - 0.24, sx + x + 0.24, 0, 2.75, sz + z - 0.24, sz + z + 0.24);
    Q.add(b, c.wall);
    for (const z of [-1.7, 1.7]) S.box(o, sx - 3.8, sx + 3.8, 2.75, 2.92, sz + z - 0.08, sz + z + 0.08, true);
    for (const x of spread(17, sx - 3.7, sx + 3.7)) S.box(o, x - 0.09, x + 0.09, 2.94, 3.0, sz - 2.2, sz + 2.2);
    b.loose(() => S.add(b, P.reedMat));
    for (const x of [-1.6, 1.6]) {
      b.cyl(0.7, 0.4, c.trim, { at: [sx + x, 0, sz], segs: 8, ...q });
      b.loose(() => b.sym((s) => b.box(0.7, 0.35, 2.4, mix(c.wood, P.reliefRed, 0.6), { at: [sx + x + s * 1.15, 0, sz], ...q })));
    }

    // ---- palms, bougainvillea, jars, low lamps along the paths
    for (const [x, z, h] of [[-10, -8.4, 9], [-10.6, 0.4, 10], [7.6, -7.6, 9.5], [7.4, 3.2, 8.5], [-14.4, 7.4, 8]] as const) b.tree(h + b.range(-0.4, 0.4), { kind: 'palm', at: [x, 0, z] });
    for (const [x, z, r] of [[-11.7, -12.2, 0.9], [-12.4, -2.7, 0.8], [14.6, 1.0, 0.75]] as const) bloom(b, r, [x, 0, z], BOUGAINVILLEA, [1.1, 1, 0.9]);
    b.loose(() => {
      for (const [x, z] of [[-3.1, -11.2], [1.2, -11.2]] as const) b.lathe([[0.16, 0], [0.42, 0.5], [0.34, 0.95], [0.2, 1.1]], P.terracotta, { at: [x, 0, z], segs: 7 });
    });
    const L = new Bag();
    for (const [x, z] of [[-11.9, -10.2], [-3.4, -10.6], [9.2, -9.6], [-12.8, 6.4], [-4, 7.6], [8, 6.2], [16.6, 7.8]] as const) {
      L.box(fr([x, 0, z]), -0.13, 0.13, 0, 0.6, -0.13, 0.13);
      b.light([x, 0.05, z], 2.8, 0xffc070);
    }
    L.add(b, P.windowLit);
    b.light([rx - 1.4, 0, rz + 6], 3.6, 0xffc070);
    for (const s of [-1, 1]) b.light([px + s * 2, 0.6, pz], 3.4, 0x8fd8e8);

    // ---- the cruise boat, its bow upstream (-X), a gangway to the bank
    cruiser(b, 16.4);
    plank(b, -15.2, BANK - 0.5, 0, 13.1, 0.3, P.steel);
    b.sym((s) => b.cyl(0.16, 0.6, P.iron, { at: [s * 15, 0, BANK - 0.7], segs: 6 }));

    // ---- where one can walk
    for (const [x, z, w, d] of [[-16.6, -18.6, 9, 5.4], [-6.8, -18.6, 9, 5.4], [3, -18.6, 9, 5.4], [-18.9, -7.6, 5.4, 9], [-18.9, 2, 5.4, 9], [18.9, -1.6, 5.4, 9], [rx, rz, 12.8, 9.4], [tx, tz, 3.6, 3.6]] as const) b.collider(w, d, { at: [x, 0, z] });
    b.deck(12.4, 13, 0.45, { at: [px, 0, pz] });
    b.collider(8.4, 8.6, { at: [px, 0, pz] });
  },
};
