import { P, mix, tint, type Builder, type BuildingDef, type Vec3 } from '@ah/kit';
import { Bag, VOID, boarding, flight, gablet, gatelet, giltTiles, irimoya, katomado, kirizuma, koran, pent, plankWall, screens, shuttered, lineCollider, type Pt } from './shared';

/*
 * Two terraces faced in rough stone: the lower 3.2 m above the plot's ground (top z -6 to 26), the
 * upper 7.2 m (top z -43 to -8). A straight stair climbs from the road through the gate. Nothing is dug.
 */
const LOW = 3.2, HIGH = 7.2, BASE = 4.2;
const TOWER: Vec3 = [7, HIGH, -27];
const GX = 5;

const TILE = tint(P.ibushiTile, -0.03), RIDGE = P.ibushiTileOld;
const BOARD = P.yakisugi, TIMBER = mix(P.sugiBoard, P.oak, 0.3);
const ROUGH = mix(P.ishigaki, P.sandstone, 0.35);

/** The tower: a broad hall of two storeys under one great roof, and a lookout of two more standing on it. */
function tower(b: Builder) {
  const roof = { color: TILE, ridgeColor: RIDGE, soffit: TIMBER, ribs: 1.5 };
  const [W1, D1, W2, D2] = [17, 14.4, 14.6, 12];
  b.solid(() => { b.stoneBase(W1 + 0.5, D1 + 0.5, BASE, ROUGH, { style: 'nozura', batter: 1.35, curve: 0.25, stone: 1.6, moss: P.ishigakiMoss, seed: 2 }); });
  b.group({ at: [0, BASE, 0] }, () => {
    // first storey: planks from sill to eave
    b.box(W1, 4.2, D1, BOARD, { jitter: false });
    boarding(b, W1, D1, 3.5, [0, 0, 0], { step: 2.1 });
    for (const s of [1, -1] as const) {
      shuttered(b, [-6.3, -2.1, 2.1, 6.3], 1.2, 1.1, [0, 1.6, s * (D1 / 2 + 0.06)], s > 0 ? '+z' : '-z');
      shuttered(b, [-4.4, 0, 4.4], 1.2, 1.1, [s * (W1 / 2 + 0.06), 1.6, 0], s > 0 ? '+x' : '-x');
    }
    pent(b, W2, D2, 2.35, 1.3, [0, 3.95, 0], roof, 0.16);
    giltTiles(b, W2, D2, 2.35, 4.05, 0.16, [0, 0, 0], 0.9);
    // second storey: planks below, white plaster above, under the great hip-and-gable roof
    b.box(W2, 3.8, D2, P.shikkui, { at: [0, 4.2, 0], jitter: false });
    boarding(b, W2, D2, 2.1, [0, 5.0, 0], { step: 2.1 });
    for (const s of [1, -1] as const) {
      shuttered(b, [-4.6, 0, 4.6], 1.2, 1.0, [0, 5.9, s * (D2 / 2 + 0.06)], s > 0 ? '+z' : '-z');
      shuttered(b, [-3, 3], 1.2, 1.0, [s * (W2 / 2 + 0.06), 5.9, 0], s > 0 ? '+x' : '-x');
    }
    irimoya(b, W2, D2, 5.0, [0, 8.0, 0], roof, { overhang: 1.5, drop: 0.5, gableAt: 0.3, verge: 0.6, up: 0.18, barge: BOARD, wall: P.shikkui, ridgeH: 0.45 });
    giltTiles(b, W2, D2, 1.5, 7.6, 0.18, [0, 0, 0], 0.9);
    // a gable on each long slope, to light the room in the roof
    for (const s of [1, -1] as const) gablet(b, 'peak', 5.6, 2.5, 3.2, [0, 8.75, s * (D2 / 2 - 0.4)], s > 0 ? '+z' : '-z', { roof: TILE, ridge: RIDGE, barge: BOARD, wall: P.shikkui, gilt: P.gold });

    // third storey: white, with cusped windows
    b.box(7.6, 4.2, 7.0, P.shikkui, { at: [0, 10.4, 0], jitter: false });
    b.box(7.7, 0.24, 7.1, BOARD, { at: [0, 12.2, 0], jitter: false });
    for (const s of [1, -1] as const) {
      katomado(b, [-2.2, 2.2], 1.0, 1.35, [0, 12.6, s * 3.5], s > 0 ? '+z' : '-z');
      katomado(b, [-1.8, 1.8], 1.0, 1.35, [s * 3.8, 12.6, 0], s > 0 ? '+x' : '-x');
    }
    pent(b, 5.8, 5.2, 2.0, 0.95, [0, 14.3, 0], { ...roof, ribs: undefined }, 0.14);
    giltTiles(b, 5.8, 5.2, 2.0, 14.4, 0.14, [0, 0, 0], 0.8);
    // fourth storey: the lookout, black lacquer and gilding, doors in the middle of each side and a gallery
    b.box(5.8, 3.0, 5.2, P.kuroShikkui, { at: [0, 14.8, 0], jitter: false });
    b.box(7.3, 0.16, 6.7, BOARD, { at: [0, 15.25, 0], jitter: false });
    koran(b, 7.2, 6.6, 0.75, [0, 15.4, 0], P.lacquerRed);
    const G = new Bag(), D = new Bag();
    for (const s of [1, -1]) {
      for (const [u0, u1] of [[-2.6, -1.0], [1.0, 2.6]]) {
        G.quad([u0, 15.7, s * 2.63], [u1, 15.7, s * 2.63], [u1, 17.2, s * 2.63], [u0, 17.2, s * 2.63]);
        G.quad([s * 2.93, 15.7, u0 * 0.88], [s * 2.93, 15.7, u1 * 0.88], [s * 2.93, 17.2, u1 * 0.88], [s * 2.93, 17.2, u0 * 0.88]);
      }
      D.quad([-0.8, 15.4, s * 2.64], [0.8, 15.4, s * 2.64], [0.8, 17.2, s * 2.64], [-0.8, 17.2, s * 2.64]);
      D.quad([s * 2.94, 15.4, -0.7], [s * 2.94, 15.4, 0.7], [s * 2.94, 17.2, 0.7], [s * 2.94, 17.2, -0.7]);
    }
    G.add(b, mix(P.gold, P.tsuchikabe, 0.25), { jitter: false });
    D.add(b, VOID, { jitter: false });
    irimoya(b, 5.8, 5.2, 2.5, [0, 17.9, 0], { ...roof, ribs: 1.3 }, { overhang: 1.25, drop: 0.42, gableAt: 0.26, verge: 0.5, up: 0.18, barge: BOARD, wall: P.kuroShikkui, ridgeH: 0.42, shachi: P.gold });
    giltTiles(b, 5.8, 5.2, 1.25, 17.6, 0.18, [0, 0, 0], 0.75);
  });
  // the way in: a stone stair against the front of the base, and a door at its head
  // the tower is built in a group at TOWER: decks do not follow it, so they are given the building's coordinates
  flight(b, 2.6, 0, BASE, 5.6, 10, tint(ROUGH, 0.03), [-8.0, 0, D1 / 2 + 1.4], -Math.PI / 2, TOWER);
  b.box(2.8, 0.25, 1.9, ROUGH, { at: [-1.2, BASE - 0.24, D1 / 2 + 1.0] });
  b.box(2.8, BASE - 0.2, 2.0, tint(ROUGH, -0.04), { at: [-1.2, 0, D1 / 2 + 1.1] });
  b.deck(2.8, 1.9, TOWER[1] + BASE, { at: [TOWER[0] - 1.2, 0, TOWER[2] + D1 / 2 + 1.0] });
  b.box(1.7, 2.2, 0.1, tint(TIMBER, -0.06), { at: [-0.2, BASE, D1 / 2 + 0.12], jitter: false });
}

/** A corner turret of one storey, or two, in planks and plaster. */
function corner(b: Builder, at: Vec3, w: number, d: number, two: boolean, front: '+z' | '-z') {
  const roof = { color: TILE, ridgeColor: RIDGE, soffit: TIMBER };
  b.group({ at }, () => {
    b.box(w, 3.0, d, P.shikkui, { jitter: false });
    boarding(b, w, d, 1.9, [0, 0, 0], { step: 1.8 });
    const s = front === '+z' ? 1 : -1;
    shuttered(b, [-1.4, 1.4], 1.0, 0.9, [0, 1.5, s * (d / 2 + 0.06)], front);
    if (two) {
      pent(b, w - 1.6, d - 1.6, 1.6, 0.9, [0, 2.75, 0], roof, 0.08);
      b.box(w - 1.6, 2.4, d - 1.6, P.shikkui, { at: [0, 3.0, 0], jitter: false });
      shuttered(b, [0], 1.0, 0.85, [0, 4.0, s * (d / 2 - 0.8)], front);
      irimoya(b, w - 1.6, d - 1.6, 2.0, [0, 5.3, 0], roof, { overhang: 0.9, barge: BOARD });
    } else irimoya(b, w, d, 2.2, [0, 3.0, 0], roof, { overhang: 0.95, barge: BOARD });
  });
  b.collider(w, d, { at: [at[0], 0, at[2]] });
}

/** The main gate: a boarded passage with a gallery over it under a tiled roof with gilded end tiles. */
function mainGate(b: Builder) {
  b.group({ at: [GX, LOW, 23.4] }, () => {
    for (const s of [1, -1]) {
      for (const z of [-1.7, 1.7]) b.box(0.5, 3.2, 0.5, TIMBER, { at: [s * 2.3, 0, z], jitter: false });
      b.box(2.6, 3.2, 3.8, BOARD, { at: [s * 3.8, 0, 0], jitter: false });
      b.box(0.14, 2.9, 2.0, tint(TIMBER, -0.07), { at: [s * 2.05, 0, 0.2], jitter: false });
    }
    for (const z of [-1.75, 1.75]) b.box(5.2, 0.5, 0.42, TIMBER, { at: [0, 2.8, z], jitter: false });
    b.box(10.6, 2.6, 4.4, P.shikkui, { at: [0, 3.2, 0], jitter: false });
    boarding(b, 10.6, 4.4, 1.2, [0, 3.2, 0], { step: 1.8 });
    for (const [f, z] of [['+z', 2.26], ['-z', -2.26]] as const) shuttered(b, [-3.6, -1.2, 1.2, 3.6], 1.0, 0.9, [0, 4.55, z], f);
    irimoya(b, 10.6, 4.4, 2.3, [0, 5.8, 0], { color: TILE, ridgeColor: RIDGE, soffit: TIMBER, ribs: 1.3 }, { overhang: 1.1, barge: BOARD, ridgeH: 0.42 });
    giltTiles(b, 10.6, 4.4, 1.1, 5.53, 0.1, [0, 0, 0], 0.7);
  });
  b.sym((s) => b.collider(2.8, 4, { at: [GX + s * 3.8, 0, 23.4] }));
}

export const stoneCastle: BuildingDef = {
  id: 'stone-castle',
  name: 'Stone castle with a tower',
  style: 'Azuchi-Momoyama castle',
  date: 'c. 1578',
  summary:
    'From 1571 Oda Nobunaga gave the lands round the lake to his generals as he won them, and from 1576 he built his own castle at Azuchi on its eastern shore. Castles begun after it followed its manner. ' +
    'What was earth is now faced with high walls of unhewn stone, the roofs are tiled, and above the upper terrace stands a tower meant to be seen across the water as much as to be defended. ' +
    'This one has four storeys and is a guess. Azuchi’s tower, with six storeys above its basement, burnt in 1582 three years after it was finished; its base has been excavated and it is described in writing, but the reconstructions drawn from these disagree.',
  materials: ['unhewn hill stone', 'rubble packing', 'timber frame', 'blackened boards', 'lime plaster', 'smoked tiles', 'gold leaf over lacquer'],
  modelledOn:
    'A smaller and simpler relative of Azuchi: the straight stair, the rough walls, the gilded end tiles and the dark lower storeys under a bright lookout come from there. The shape of the tower, a two-storey hall with a lookout riding on its roof, follows the oldest type of keep that survives elsewhere; its proportions and colours are ours.',
  influences: ['castle-town', 'guns-and-castles'],
  lookFor: [
    { label: 'Wall of unhewn stone (nozura-zumi)', note: 'Boulders are set as they come, long end inward, with small stones wedged between and rubble behind so that rain drains away. Tradition gives such walls to the masons of Ano, near Sakamoto on the lake.', at: [-16, 1.7, 27.1] },
    { label: 'Tower (tenshu)', note: 'The lower two storeys form a broad hall under one great roof, and the lookout stands on top like a second building. Later keeps are drawn as one tapering stack.', at: [TOWER[0], HIGH + BASE + 9.6, TOWER[2] + 5.75] },
    { label: 'Gilded end tiles', note: 'The tiles that close each row at the eaves are lacquered and covered with gold leaf in their hollows or on their raised parts. Nobunaga’s are the earliest known, and some scholars think he allowed them only to himself and his sons, so on a general’s castle they are a liberty.', at: [GX, LOW + 5.55, 26.75] },
    { label: 'Straight stair', note: 'Broad stone steps run up from the road to the gate. Azuchi has a stair like this, which suits a procession better than a defence.', at: [GX, 1.5, 31.5] },
    { label: 'Lookout', note: 'The top storey has doors on all four sides and a gallery with a red railing, black lacquer and gilded panels. Azuchi’s was gold inside and out, by the accounts.', at: [TOWER[0] + 1.8, HIGH + BASE + 16.5, TOWER[2] + 2.75] },
  ],
  build(b) {
    const ground = mix(P.gravel, P.earth, 0.45);
    const stone = { style: 'nozura' as const, moss: P.ishigakiMoss, curve: 0.2 };
    b.solid(() => { b.stoneBase(74, 32, LOW, ROUGH, { at: [0, 0, 10], ...stone, batter: 1.4, stone: 1.7, top: ground }); });
    b.solid(() => { b.stoneBase(62, 35, HIGH, ROUGH, { at: [1, 0, -25.5], ...stone, batter: 2.2, stone: 2.0, top: tint(ground, 0.03), seed: 6 }); });
    // the stair from the road, and the one up to the tower's terrace
    b.solid(() => { flight(b, 6.5, 0, LOW, 8.6, 11, tint(ROUGH, 0.04), [GX, 0, 34.8]); });
    b.box(7.2, 0.07, 12.5, mix(P.gravel, P.earth, 0.3), { at: [GX, 0, 41], jitter: false });
    b.solid(() => { flight(b, 4.4, LOW, HIGH, 7.4, 12, tint(ROUGH, 0.03), [-12, 0, -0.8]); });

    b.group({ at: TOWER }, () => tower(b));
    b.collider(19.4, 16.8, { at: [TOWER[0], 0, TOWER[2]] });
    mainGate(b);
    corner(b, [-32.6, LOW, 22], 7, 6.4, true, '+z');
    corner(b, [32.8, LOW, 22.2], 6.4, 6, false, '+z');
    corner(b, [-25.4, HIGH, -39.4], 6.4, 6, false, '-z');

    // the lord's house on the lower terrace: a shingled hall and a kitchen
    b.group({ at: [21, LOW, 6] }, () => {
      const wood = P.hinokiAged;
      b.box(17, 3.3, 9, P.jurakuWall);
      b.box(17.1, 1.0, 9.1, P.sugiBoard);
      screens(b, -8.3, 8.3, 1.85, [0, 0.55, 4.5], '+z', wood);
      screens(b, -4.2, 4.2, 1.85, [-8.5, 0.55, 0], '-x', wood);
      b.box(17.4, 0.13, 1.3, wood, { at: [0, 0.42, 5.1] });
      irimoya(b, 17, 9, 3.3, [0, 3.3, 0], { color: P.kokera, ridgeColor: tint(P.kokera, -0.12), soffit: wood }, { overhang: 1.5, verge: 0.7, barge: wood, wall: P.sugiBoard });
    });
    b.collider(17, 9, { at: [21, 0, 6] });
    b.group({ at: [-26, LOW, 5.5] }, () => {
      b.box(9, 2.8, 7, P.tsuchikabe);
      b.box(9.1, 1.2, 7.1, P.sugiBoard);
      kirizuma(b, 9, 7, 2.3, P.kokera, { at: [0, 2.8, 0], ridge: 'z', overhang: 0.9, verge: 0.7, ridgeColor: tint(P.kokera, -0.12), barge: P.sugiBoard, soffit: P.sugiBoard, wall: P.sugiBoard });
      b.box(1.6, 2.0, 0.08, VOID, { at: [-1.4, 0, 3.58], jitter: false });
    });
    b.collider(9, 7, { at: [-26, 0, 5.5] });
    // a storehouse by the tower
    b.group({ at: [-17, HIGH, -31] }, () => {
      b.box(6, 3.4, 9.6, P.shikkui, { jitter: false });
      boarding(b, 6, 9.6, 1.9, [0, 0, 0], { step: 2.4 });
      kirizuma(b, 6, 9.6, 2.1, TILE, { at: [0, 3.4, 0], ridge: 'z', overhang: 0.7, verge: 0.4, ridgeColor: RIDGE, soffit: TIMBER, barge: BOARD });
      b.box(0.1, 2.1, 1.7, TIMBER, { at: [3.08, 0.1, 0], jitter: false });
    });
    b.collider(6, 9.6, { at: [-17, 0, -31] });

    // walls along the edges: clay plastered white under a tiled coping in front, planks behind
    const w = { color: P.shikkui, capColor: TILE, footing: 0.3 };
    b.plasterWall(28.6, 2.1, { at: [-14.6, LOW, 25.3], ...w, loopholes: 'mixed', loopSpacing: 3.6 });
    b.plasterWall(19, 2.1, { at: [20, LOW, 25.3], ...w, loopholes: 'mixed', loopSpacing: 3.6 });
    b.plasterWall(24.6, 2.1, { at: [36.3, LOW, 6.7], facing: '+x', ...w });
    b.plasterWall(24, 2.1, { at: [-36.3, LOW, 6.4], facing: '-x', ...w });
    b.plasterWall(16, 2.0, { at: [-22.2, HIGH, -8.7], ...w });
    b.plasterWall(41, 2.0, { at: [10.9, HIGH, -8.7], ...w });
    gatelet(b, 3.8, 2.9, [-12, HIGH, -8.8], TIMBER, TILE, RIDGE);
    for (const [W, D, x, z] of [[28.6, 0.6, -14.6, 25.3], [19, 0.6, 20, 25.3], [0.6, 24.6, 36.3, 6.7], [0.6, 24, -36.3, 6.4], [16, 0.6, -22.2, -8.7], [41, 0.6, 10.9, -8.7]]) b.collider(W, D, { at: [x, 0, z] });
    const back: Pt[][] = [[[31.3, -8.7], [31.3, -42.3], [-22, -42.3]], [[-29.3, -36], [-29.3, -8.7]]];
    for (const l of back) {
      plankWall(b, l, HIGH, 1.9, TIMBER, { cap: TILE });
      lineCollider(b, l);
    }
    for (const [x, z] of [[24, -14], [-24, -14], [25.5, -37]]) b.tree(6.5, { kind: 'pine', at: [x, HIGH, z] });
    // a fire basket inside the gate
    b.loose(() => {
      b.group({ at: [GX + 5.5, LOW, 18.6] }, () => {
        b.cyl(0.07, 1.2, TIMBER, { segs: 5 });
        b.cyl(0.2, 0.3, P.iron, { at: [0, 1.15, 0], rTop: 0.33, segs: 6 });
        b.cone(0.22, 0.4, P.windowLit, { at: [0, 1.4, 0], segs: 5, jitter: false });
        b.light([0, 0, 0], 4, 0xffa850);
      });
    });
  },
};
