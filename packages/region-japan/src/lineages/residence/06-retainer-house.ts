import { P, mix, stoneLantern, tint, type Builder, type BuildingDef } from '@ah/kit';
import { Bag, WORLD, bark, boardFence, boardRoof, corridor, flat, grid, maple, pines, rect, rock, rockGroup, room, shrub, steppingStones, well } from './shared';

const GX = -6; // the gate's middle
const GZ = 21.2, GD = 4.8, GW = 41.4;

/** The long gatehouse: a tiled range with rooms and stable either side of the gateway. */
function gatehouse(b: Builder): void {
  const timber = P.sugiBoard, h = 3.35, z1 = GZ + GD / 2, z0 = GZ - GD / 2, gw = 4.4;
  const [xl, xr] = [-GW / 2, GW / 2];
  for (const [a, c] of [[xl, GX - gw / 2], [GX + gw / 2, xr]]) {
    const m = (a + c) / 2, w = c - a;
    b.box(w, h, GD, P.shikkui, { at: [m, 0, GZ] });
    b.box(w + 0.1, 0.35, GD + 0.12, P.ishigaki, { at: [m, 0, GZ] });
    // black boards to the sill, with thin battens
    b.box(w + 0.06, 1.35, GD + 0.08, P.yakisugi, { at: [m, 0.35, GZ] });
    const B = new Bag();
    const n = Math.round(w / 1.0);
    for (let i = 0; i <= n; i++) for (const s of [-1, 1]) B.rect((u, y, q) => [u, y, GZ + s * (GD / 2 + q)], a + (w * i) / n - 0.025, a + (w * i) / n + 0.025, 0.35, 1.7, 0.055);
    B.add(b, tint(P.yakisugi, 0.1));
    for (const s of [-1, 1]) b.box(w, 0.1, 0.06, timber, { at: [m, 1.68, GZ + s * (GD / 2 + 0.04)] });
    b.collider(w, GD, { at: [m, 0, GZ] });
  }
  // windows to the street: two projecting barred ones by the gate, small ones further along
  for (const x of [GX - 5.0, GX + 5.2]) {
    b.box(2.7, 1.25, 0.5, timber, { at: [x, 1.35, z1 + 0.22] });
    b.box(2.95, 0.08, 0.72, P.ibushiTileOld, { at: [x, 2.62, z1 + 0.28] });
    b.lattice(2.5, 1.0, timber, { at: [x, 1.48, z1 + 0.47], facing: '+z', pattern: 'bars', backing: P.windowDark, cells: [8, 1] });
  }
  for (const x of [-18.6, 6.4, 12, 17.4]) b.lattice(1.3, 0.75, timber, { at: [x, 1.9, z1 + 0.02], facing: '+z', pattern: 'bars', backing: P.windowDark, cells: [5, 1] });
  // the yard side: doors to the servants' rooms, stable openings
  for (const x of [-18, -13.6, 4, 9.4]) {
    b.box(1.6, 1.95, 0.08, P.sugiBoard, { at: [x, 0.35, z0 - 0.06] });
    b.box(0.72, 1.35, 0.1, P.shojiPaper, { at: [x + 0.38, 0.85, z0 - 0.07], jitter: false });
  }
  b.box(5.2, 2.2, 0.08, P.black, { at: [16, 0.35, z0 - 0.06], jitter: false });
  for (const x of [13.4, 14.7, 16, 17.3, 18.6]) b.box(0.14, 2.3, 0.14, timber, { at: [x, 0.3, z0 - 0.1] });
  b.box(5.4, 0.12, 0.14, timber, { at: [16, 1.35, z0 - 0.12] });
  // the gateway: big posts, a lintel, plank leaves with iron, one of them ajar, and a wicket beside
  b.sym((s) => b.box(0.42, h - 0.1, 0.42, P.keyaki, { at: [GX + s * 1.75, 0, z1 - 1.1] }));
  b.box(gw, 0.46, 0.4, P.keyaki, { at: [GX, 2.75, z1 - 1.1] });
  b.box(gw, h - 3.1, 0.12, P.shikkui, { at: [GX, 3.1, z1 - 1.1] });
  b.box(1.52, 2.65, 0.12, P.sugiBoard, { at: [GX - 0.77, 0.08, z1 - 1.15] });
  b.group({ at: [GX + 1.5, 0, z1 - 1.2], rotY: 1.15 }, () => {
    b.box(1.52, 2.65, 0.12, P.sugiBoard, { at: [-0.76, 0.08, 0] });
    for (const y of [0.4, 1.35, 2.3]) b.box(1.5, 0.1, 0.15, P.castIron, { at: [-0.76, y, 0] });
  });
  for (const y of [0.4, 1.35, 2.3]) b.box(1.5, 0.1, 0.15, P.castIron, { at: [GX - 0.77, y, z1 - 1.15] });
  b.box(gw, 0.12, GD, timber, { at: [GX, h - 0.14, GZ] });
  b.curvedRoof(GW, GD, 2.0, P.ibushiTile, {
    at: [0, h, GZ], form: 'xieshan', overhang: 0.8, drop: 0.42, sag: 0.04, upturn: 0, sweep: 1, gableAt: 0.5, verge: 0.4, segs: 2,
    ridgeEnds: 'oni', ridgeForm: 'noshi', ridgeH: 0.42, ridgeColor: P.ibushiTileOld, soffit: P.shikkuiAged, barge: P.shikkuiAged, wall: P.shikkui,
  });
}

export const retainerHouse: BuildingDef = {
  id: 'retainer-house',
  name: 'Senior retainer’s house',
  style: 'Early Edo, samurai residence (buke yashiki)',
  date: 'c. 1615',
  summary:
    'The new castle town is laid out by rank, and the lord’s chief retainers are given large plots beside the castle, inside the middle moat. ' +
    'The household faces the street with a long tiled gatehouse in white plaster and black boards, where servants and horses are lodged; behind it stands a low house in three parts: rooms for receiving, rooms for living, and a kitchen. ' +
    'As a rule the ground and the main buildings belonged to the lord and went with the office, not the family. The house itself is a reconstruction of the type: at Hikone gatehouses survive, but not the great houses behind them.',
  materials: ['white lime plaster', 'charred cedar boards', 'grey tile', 'thin shingles', 'boards', 'granite footings'],
  lookFor: [
    { label: 'Long gatehouse (nagaya-mon)', note: 'Gate, servants’ rooms and stable under one roof; its length told a passer-by the rank of the house.', at: [9, 2.7, 23.8] },
    { label: 'Projecting barred window (degoshi)', note: 'A guard inside could watch the street in both directions without opening the gate.', at: [-0.8, 2.0, 24.4] },
    { label: 'Formal entrance (shikidai)', note: 'A wide low board under a gable, on to which a guest stepped from his palanquin; only samurai of standing might have one.', at: [GX, 2.9, 9.5] },
    { label: 'Reception wing', note: 'Shoin rooms under a shingle roof open to a garden that the rest of the household did not use.', at: [9.5, 2.0, 7.0] },
    { label: 'Smoke louvre', note: 'A small raised roof lets the smoke out of the kitchen, which has no chimney.', at: [-14, 5.95, -9] },
  ],
  modelledOn:
    'Generic. The gatehouse follows the former Saigo house at Hikone, where the gatehouse, built in 1742 for the house next door and moved to its present place in 1883, is some 44 m long and tiled, with a window standing out on either side of the gate; this one is given to an earlier generation.',
  influences: ['castle-town'],
  build(b) {
    const timber = P.hinokiAged, ken = 1.97;
    gatehouse(b);
    // ---- the forecourt and the paths
    flat(b, [[-20, 18.4], [2.6, 18.4], [2.6, 10.4], [-1, 9.6], [-1, 7], [-20, 5.5]], 0.03, P.rakedGravel);
    b.box(2.2, 0.09, 10.4, P.ishigaki, { at: [GX, 0, 13.7] });
    flat(b, rect(-20, -8.4, -4, 5.5), 0.025, tint(P.earth, 0.1));

    // ---- the entrance block with its board step under a gable
    room(b, { at: [GX, 4.0], xs: grid(3, ken), zs: grid(3, ken), floor: 0.6, plate: 3.2, timber, sides: { '+z': ['wall', 'dark', 'wall'], '-z': 'wall', '-x': ['wall', 'shoji', 'wall'], '+x': 'wall' } });
    bark(b, 3 * ken, 3 * ken, 2.3, P.kokera, [GX, 3.2, 4.0], { form: 'xuanshan', ridge: 'z', overhang: 1.1, drop: 0.3, verge: 0.7, edge: 0.15, segs: 2, sag: 0.18 });
    b.box(3.3, 0.32, 1.5, timber, { at: [GX, 0, 7.75] });
    b.box(3.7, 0.13, 0.8, P.ishigaki, { at: [GX, 0, 8.9] });
    b.sym((s) => b.box(0.18, 2.75, 0.18, timber, { at: [GX + s * 1.85, 0, 9.0] }));
    b.box(4.2, 0.24, 0.2, timber, { at: [GX, 2.55, 9.0] });
    b.chidori(4.9, 3.0, 1.35, P.kokera, { at: [GX, 2.8, 8.4], barge: timber, wall: P.shikkui, edge: 0.14, soffit: timber, ridge: P.ibushiTileOld });

    // ---- the reception wing and its garden
    const rx = 9.2, rz = 1.2;
    room(b, { at: [rx, rz], xs: grid(6, ken), zs: grid(4, ken), floor: 0.6, plate: 3.3, timber, sides: { '+z': ['wall', 'shoji', 'shoji', 'shoji', 'shoji', 'shoji'], '+x': ['wall', 'plaster', 'shoji', 'shoji'], '-z': ['wall', 'shoji', 'wall', 'shoji', 'wall', 'wall'], '-x': 'wall' } });
    b.veranda(6 * ken, 4 * ken, 1.2, timber, { at: [rx, 0, rz], h: 0.54, only: ['+z', '+x'], spacing: 2.6, steps: [{ side: '+z', at: 1, w: 1.4, kind: 'stone' }] });
    bark(b, 6 * ken, 4 * ken, 3.3, P.kokera, [rx, 3.3, rz], { overhang: 1.7, drop: 0.5, gableAt: 0.34, edge: 0.16, sag: 0.24, segs: 2, gableGrid: timber });
    corridor(b, [GX + 2.8, 3.2], [rx - 5.6, 3.2], { w: 2.2, floor: 0.55, plate: 2.7, timber, roof: P.kokera, edge: 0.14, h: 0.8, closed: true });
    flat(b, [[3.6, 8.6], [8, 9.2], [12, 8.6], [19.8, 9.4], [19.8, 18], [3.6, 18]], 0.03, P.moss);
    flat(b, [[4.5, 9.4], [9, 10.2], [14, 9.4], [16.5, 11.6], [12.5, 13.4], [8.5, 12.4], [5, 13.6]], 0.05, P.rakedGravel);
    rockGroup(b, 15, 14.8, 1.7, 61);
    rockGroup(b, 6.4, 15.2, 1.1, 63);
    rock(b, 11, 14.6, 0.6, 9);
    [[4.8, 17, 0.7], [8.6, 16.6, 0.95], [10.6, 17.2, 0.65], [13, 16.6, 0.8], [18.6, 16.8, 0.9], [18.8, 11.6, 0.7]].forEach(([x, z, r]) => shrub(b, x, z, r));
    pines(b, [[17, 13.2, 5, 4], [6.6, 16.8, 3.8, 8]]);
    maple(b, 12, 16.8, 3.8, mix(P.leaf, P.leafAutumn, 0.35));
    stoneLantern(b, 'kasuga', [13.4, 0, 14.4], { h: 1.8, lit: true });
    steppingStones(b, [[10.4, 7.6], [10.2, 10], [12, 12.6], [16.6, 10]], 0.85, 7, 0.02);
    boardFence(b, [[[2.9, 18.6], [2.9, 6.6]]], 1.7, P.sugiBoard, { every: 2 });

    // ---- the family wing, behind and plainer
    const fx = 4.5, fz = -11.6;
    room(b, { at: [fx, fz], xs: grid(6, 8 * ken / 6), zs: grid(3, 4 * ken / 3), floor: 0.5, plate: 2.95, timber: P.sugiBoard, plaster: P.shikkuiAged, sides: { '+z': ['wall', 'shoji', 'wall', 'shoji', 'shoji', 'shoji'], '-z': ['wall', 'shoji', 'wall', 'wall', 'shoji', 'wall'], '+x': ['wall', 'shoji', 'shoji'], '-x': 'wall' } });
    b.veranda(8 * ken, 4 * ken, 1.0, P.sugiBoard, { at: [fx, 0, fz], h: 0.45, only: ['+x'], spacing: 2.6 });
    boardRoof(b, 8 * ken, 4 * ken, 2.5, [fx, 2.95, fz], { overhang: 0.95, wall: P.shikkuiAged, stones: 3, color: P.kokera });
    corridor(b, [rx + 1, rz - 4], [rx + 1, fz + 4], { w: 1.9, floor: 0.5, plate: 2.5, timber: P.sugiBoard, roof: P.kokera, edge: 0.12, h: 0.65 });

    // ---- the kitchen block with its louvre
    const kx = -14, kz = -9;
    room(b, { at: [kx, kz], xs: grid(5, ken), zs: grid(4, ken), floor: 0.25, plate: 3.0, timber: P.sugiBoard, plaster: P.tsuchikabe, lintel: 2.0, sides: { '+z': ['wall', 'dark', 'wall', 'board', 'wall'], '-z': ['wall', 'wall', 'dark', 'wall', 'wall'], '+x': ['wall', 'dark', 'wall', 'wall'], '-x': 'wall' } });
    boardRoof(b, 5 * ken, 4 * ken, 2.4, [kx, 3.0, kz], { overhang: 0.8, wall: P.tsuchikabe, stones: 2.8 });
    b.box(2.4, 0.75, 1.3, P.windowDark, { at: [kx, 5.2, kz], jitter: false, glow: false });
    for (let i = 0; i <= 4; i++) b.box(0.08, 0.8, 1.38, P.sugiBoard, { at: [kx - 1.2 + i * 0.6, 5.2, kz] });
    b.gable(2.6, 1.5, 0.5, P.sugiBoard, { at: [kx, 5.95, kz], overhang: 0.35, thick: 0.08, wall: P.sugiBoard });
    corridor(b, [kx + 5, fz + 0.6], [fx - 7.9, fz + 0.6], { w: 2, floor: 0.4, plate: 2.6, timber: P.sugiBoard, roof: P.sugiBoard, edge: 0.1, h: 0.6, closed: true });
    well(b, -16.6, -1.2, { curb: P.ishigaki, roof: P.sugiBoard });
    b.box(2.4, 1.1, 0.7, P.pine, { at: [-19.3, 0, -3.8] });

    // ---- a plastered storehouse at the back, the kitchen garden and fruit trees
    b.box(5.4, 4.2, 4.2, P.shikkui, { at: [-15.6, 0, -19.6] });
    b.box(5.5, 1.3, 4.3, P.yakisugi, { at: [-15.6, 0, -19.6] });
    b.curvedRoof(5.4, 4.2, 1.7, P.ibushiTile, { at: [-15.6, 4.2, -19.6], form: 'xuanshan', overhang: 0.55, verge: 0.4, sag: 0.1, segs: 2, ridgeEnds: 'oni', ridgeH: 0.3, ridgeColor: P.ibushiTileOld, wall: P.shikkui });
    b.box(1.3, 2.1, 0.14, P.shikkuiAged, { at: [-15.6, 0.2, -17.46] });
    b.box(0.9, 1.8, 0.18, P.black, { at: [-15.6, 0.2, -17.46], jitter: false });
    b.box(0.7, 0.6, 0.12, P.black, { at: [-15.6, 3.1, -17.46], jitter: false });
    const V = new Bag(), S = new Bag();
    for (let i = 0; i < 5; i++) {
      S.box(WORLD, -7, 6, 0, 0.14, -21.6 + i * 0.95, -20.95 + i * 0.95);
      V.box(WORLD, -6.8, 5.8, 0.14, 0.38, -21.42 + i * 0.95, -21.12 + i * 0.95);
    }
    S.add(b, P.soil);
    V.add(b, P.leaf);
    b.tree(4.6, { at: [10, 0, -19.8] });
    b.tree(4.2, { at: [14, 0, -20.6], color: P.leafDark });
    b.tree(5.2, { at: [18, 0, -18.4] });
    b.tree(7.5, { at: [18.6, 0, -22], kind: 'conifer' });

    // ---- plastered walls round the sides and back
    const wall = { cap: 'tile' as const, capColor: P.ibushiTile, footing: 0.35 };
    b.plasterWall(41.4, 1.95, { ...wall, at: [0, 0, -23.8] });
    b.box(41.4, 0.75, 0.53, P.yakisugi, { at: [0, 0.35, -23.8] });
    b.sym((s) => {
      b.plasterWall(42.6, 1.95, { ...wall, at: [s * 20.5, 0, -2.5], facing: s > 0 ? '+x' : '-x' });
      b.box(0.53, 0.75, 42.6, P.yakisugi, { at: [s * 20.5, 0.35, -2.5] });
      b.collider(0.6, 43, { at: [s * 20.5, 0, -2.5] });
    });
    b.collider(41.4, 0.6, { at: [0, 0, -23.8] });
    b.collider(5.5, 4.3, { at: [-15.6, 0, -19.6] });
    b.collider(6, 2.2, { at: [0.2, 0, 3.2] });
  },
};
