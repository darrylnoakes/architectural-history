import { P, mix, tint, type Builder, type BuildingDef } from '@ah/kit';
import { Bag, bark, cutAt, corridor, flat, grid, maple, mats, oval, pines, raked, rakedRings, rect, rock, rockGroup, room, shrub, steppingStones, type Fill } from './shared';

const KEN = 1.97;
const CX = 5, CZ = -6.5; // the middle of the guest hall
const FLOOR = 0.62;

/** The best room: mats, the picture alcove, the staggered shelves, the desk in its window. */
function bestRoom(b: Builder, timber: number): void {
  const x0 = CX - 0.5 * KEN, x1 = CX + 3.5 * KEN, z0 = CZ - KEN, z1 = CZ + 3 * KEN, h = 2.75;
  mats(b, x0 + 0.05, x1 - 0.05, z0 + 0.05, z1 - KEN - 0.05, FLOOR + 0.03);
  mats(b, x0 + 0.05, x1 - 0.05, z1 - KEN + 0.05, z1 - 0.05, FLOOR + 0.03);
  const top = FLOOR + h;
  // the left side: sliding fusuma, ink landscape on pale paper
  for (let i = 0; i < 4; i++) {
    const z = z0 + KEN * (i + 0.5);
    b.box(0.06, 1.8, KEN - 0.1, mix(P.shikkui, P.sand, 0.35), { at: [x0, FLOOR, z], jitter: false });
    b.box(0.08, 0.5, KEN * 0.7, mix(P.rakedGravel, P.greyTile, 0.35), { at: [x0, FLOOR + 0.5 + (i % 2) * 0.25, z], jitter: false });
    b.box(0.1, 1.85, 0.07, P.lacquerBlack, { at: [x0, FLOOR, z - KEN / 2] });
  }
  b.box(0.1, 0.12, z1 - z0, timber, { at: [x0, FLOOR + 1.82, (z0 + z1) / 2] });
  // the back wall: shallow picture alcove (oshiita) on the left, shelves on the right
  const zb = z0, ow = 4.7;
  b.box(x1 - x0, h, 0.06, P.jurakuWall, { at: [(x0 + x1) / 2, FLOOR, zb - 0.65] });
  b.box(0.14, h, 0.7, timber, { at: [x0 + ow, FLOOR, zb - 0.3] });
  b.box(ow, 0.32, 0.65, P.keyaki, { at: [x0 + ow / 2, FLOOR, zb - 0.32] });
  b.box(x1 - x0, 0.5, 0.1, P.shikkui, { at: [(x0 + x1) / 2, top - 0.5, zb] });
  b.box(x1 - x0, 0.12, 0.14, timber, { at: [(x0 + x1) / 2, top - 0.6, zb] });
  for (const k of [-1, 0, 1]) {
    b.box(0.62, 1.55, 0.03, P.norenBrown, { at: [x0 + ow / 2 + k * 1.35, FLOOR + 0.5, zb - 0.6], jitter: false });
    b.box(0.46, 1.0, 0.04, P.shikkuiAged, { at: [x0 + ow / 2 + k * 1.35, FLOOR + 0.72, zb - 0.59], jitter: false });
    b.box(0.3, 0.45, 0.05, P.greyTileLight, { at: [x0 + ow / 2 + k * 1.35, FLOOR + 0.85 + (k === 0 ? 0.2 : 0), zb - 0.59], jitter: false });
  }
  b.lathe([[0.07, 0], [0.14, 0.14], [0.06, 0.3], [0.1, 0.36]], P.bronze, { at: [x0 + ow / 2 - 0.7, FLOOR + 0.32, zb - 0.25], segs: 7 });
  b.lathe([[0.1, 0], [0.12, 0.1], [0.1, 0.2]], P.bronze, { at: [x0 + ow / 2, FLOOR + 0.32, zb - 0.25], segs: 7 });
  // chigaidana: shelves at two heights and a cupboard above
  const sx = (x0 + ow + x1) / 2, sw = x1 - x0 - ow - 0.15;
  b.box(sw, 0.42, 0.55, P.shikkuiAged, { at: [sx, top - 1.05, zb - 0.32], jitter: false });
  b.box(sw, 0.16, 0.6, P.keyaki, { at: [sx, FLOOR, zb - 0.32] });
  b.box(sw * 0.58, 0.05, 0.42, P.keyaki, { at: [sx - sw * 0.21, FLOOR + 0.8, zb - 0.38] });
  b.box(sw * 0.58, 0.05, 0.42, P.keyaki, { at: [sx + sw * 0.21, FLOOR + 1.12, zb - 0.38] });
  b.box(0.05, 0.32, 0.4, P.keyaki, { at: [sx, FLOOR + 0.82, zb - 0.38] });
  b.loose(() => { b.box(0.3, 0.16, 0.25, P.lacquerRed, { at: [sx - sw * 0.25, FLOOR + 0.85, zb - 0.38] }); });
  // the desk under its paper window, with brush stand and an open scroll
  b.box(0.62, 0.08, 1.8, P.keyaki, { at: [x1 + 0.18, FLOOR + 0.42, CZ + 0.5 * KEN] });
  b.loose(() => {
    b.box(0.35, 0.03, 0.7, P.shikkui, { at: [x1 + 0.1, FLOOR + 0.5, CZ + 0.5 * KEN], jitter: false });
    b.box(0.14, 0.09, 0.22, P.black, { at: [x1 + 0.12, FLOOR + 0.5, CZ + 0.5 * KEN + 0.65] });
  });
  // a tea kettle stand, two cushions' worth of guests' places
  b.loose(() => {
    b.box(0.85, 0.05, 0.42, P.lacquerBlack, { at: [x0 + 2, FLOOR + 0.35, z1 - KEN - 1] });
    b.cyl(0.16, 0.2, P.castIron, { at: [x0 + 1.85, FLOOR + 0.05, z1 - KEN - 1], segs: 7 });
  });
}

export const shoinHouse1490: BuildingDef = {
  id: 'shoin-house',
  name: 'Early shoin house',
  style: 'Muromachi, first shoin manner',
  date: 'c. 1490',
  summary:
    'In the last quarter of the fifteenth century the Japanese room as the world knows it comes together. ' +
    'Posts are now square, mats cover the floor from wall to wall, paper screens and sliding panels divide one room from the next, and the best room has a shallow alcove for pictures, staggered shelves and a desk built into the window (shoin), which gives the style its name. ' +
    'Where the shinden faced a pond to be boated on, this looks on to a dry garden of gravel, rock and moss, made to be seen from the mats. ' +
    'One room of the 1480s survives in Kyoto, but no whole house of this rank and date does; the plan here borrows from guest halls about a century younger.',
  materials: ['planed square cypress posts', 'thin split shingles (kokera)', 'tatami mats', 'paper screens', 'raked gravel, rock and moss', 'earth walls'],
  lookFor: [
    { label: 'Picture alcove (oshiita)', note: 'A shallow recess with a thick board floor where three scrolls hang behind a vase and an incense burner; it soon deepened into the tokonoma.', at: [CX + 1.4, 2.0, CZ - KEN - 0.2] },
    { label: 'Staggered shelves (chigaidana)', note: 'Two shelves at different heights under a small cupboard, for books, boxes and tea things.', at: [CX + 5.4, 1.75, CZ - KEN - 0.2] },
    { label: 'Built-in desk (tsuke-shoin)', note: 'A low writing board set in a papered bay that stands out on to the veranda and takes the light from the garden.', at: [CX + 3.5 * KEN + 0.6, 1.5, CZ + 0.5 * KEN] },
    { label: 'Dry garden (karesansui)', note: 'Raked gravel stands for water and set rocks for mountains and islands; nobody walks in it.', at: [3.0, 0.5, 9.5] },
    { label: 'Shingle roof (kokerabuki)', note: 'Thin split boards laid close and pegged with bamboo give a light roof with a fine, sharp edge.', at: [CX - 3.5, 5.6, CZ + 3.2] },
  ],
  modelledOn:
    'The room: the Dojinsai in the Togudo at Ginkaku-ji, Kyoto (1485 or 1486), which has the desk and the shelves. The hall: the Kojo-in guest hall at Mii-dera, Otsu (1601), whose full set of alcove, shelves and desk, and whose projecting entrance corridor, this house of 1490 partly anticipates. The rest is generic.',
  influences: ['shoin-tea', 'zen-style'],
  build(b) {
    const timber = P.hinokiAged;
    const open = b.cutaway;
    const xs = grid(7, KEN), zs = grid(6, KEN), W = 7 * KEN, D = 6 * KEN, plate = 3.45;
    // ---- ground
    flat(b, [[-16.4, 24], [-12.2, 24], [-12.2, 6], [-4, 3.6], [-4, -1], [-9, -1], [-9, -9], [-17, -9], [-17, 2]], 0.03, mix(P.sand, P.earth, 0.3));

    // ---- the guest hall
    const cut: Fill = open ? 'open' : 'shoji';
    room(b, { at: [CX, CZ], xs, zs, floor: FLOOR, plate, timber, mat: open ? undefined : P.hinokiAged, sides: {
      '+z': ['wall', 'shoji', 'shoji', cut, cut, cut, cut], '-z': ['board', 'wall', 'shoji', 'wall', 'shoji', 'shoji', 'wall'],
      '+x': ['wall', 'shoji', 'wall', 'plaster', 'shoji', 'shoji'], '-x': ['wall', 'dark', 'wall', 'wall', 'shoji', 'wall'] } });
    b.veranda(W, D, 1.3, timber, { at: [CX, 0, CZ], h: FLOOR - 0.06, only: ['+z', '+x'], spacing: 2.6, steps: [{ side: '+z', at: 0, w: 1.6, kind: 'stone' }] });
    // the desk window seen from outside: a small boarded bay with a papered front
    b.box(0.75, 0.5, KEN - 0.1, P.sugiBoard, { at: [CX + W / 2 + 0.36, FLOOR - 0.05, CZ + 0.5 * KEN] });
    b.box(0.08, 0.1, KEN, timber, { at: [CX + W / 2 + 0.72, FLOOR + 1.55, CZ + 0.5 * KEN] });
    b.lattice(KEN - 0.12, 1.12, timber, { at: [CX + W / 2 + 0.72, FLOOR + 0.44, CZ + 0.5 * KEN], facing: '+x', preset: 'shoji' });
    b.box(0.85, 0.06, KEN + 0.2, timber, { at: [CX + W / 2 + 0.4, FLOOR + 1.62, CZ + 0.5 * KEN] });
    // the roof, sliced over the best room when the house is opened up
    cutAt(b, open ? CX - 0.5 * KEN - 0.3 : null, () =>
      bark(b, W, D, 4.7, P.kokera, [CX, plate, CZ], { overhang: 1.9, drop: 0.55, gableAt: 0.36, sag: 0.26, edge: 0.17, verge: 0.8, segs: 3, gableGrid: timber }),
    );
    if (open) bestRoom(b, timber);
    // the entrance corridor (chumon) that stands out at the left, with a gabled end
    corridor(b, [CX - W / 2 + 1.0, CZ + D / 2 + 0.1], [CX - W / 2 + 1.0, CZ + D / 2 + 4.6], { w: 2.0, floor: 0.56, plate: 2.75, timber, roof: P.kokera, edge: 0.16, h: 0.85 });
    b.box(1.3, 0.28, 0.6, P.ishigaki, { at: [CX - W / 2 + 1.0, 0, CZ + D / 2 + 5.0] });

    // ---- kitchen and living quarters at the back, thatched, joined to the hall
    const kx = -13, kz = -15.6;
    room(b, { at: [kx, kz], xs: grid(6, KEN), zs: grid(4, KEN), floor: 0.4, plate: 2.6, timber: P.sugiBoard, plaster: P.tsuchikabe, skirt: true, sides: { '+z': ['wall', 'dark', 'wall', 'shoji', 'shoji', 'wall'], '-z': ['wall', 'board', 'wall', 'wall', 'board', 'wall'], '+x': 'wall', '-x': ['wall', 'dark', 'wall', 'wall'] } });
    b.thatchRoof(6 * KEN, 4 * KEN, 4.6, P.kayaThatchOld, { at: [kx, 2.6, kz], form: 'irimoya', thick: 0.55, overhang: 0.8, ridge: 'bamboo' });
    corridor(b, [kx + 3 * KEN, -14.4], [CX - W / 2 + 2, -14.4], { w: 1.8, floor: 0.5, plate: 2.35, timber: P.sugiBoard, roof: P.sugiBoard, edge: 0.1, h: 0.6, closed: true });
    b.box(1.2, 0.8, 0.12, P.ishigaki, { at: [-17.8, 0, -8.6] });
    b.cyl(0.62, 0.7, P.ishigaki, { at: [-16.4, 0, -6.6], segs: 9 });
    b.cyl(0.46, 0.72, P.windowDark, { at: [-16.4, 0.01, -6.6], segs: 9, jitter: false, glow: false });

    // ---- the dry garden: gravel, three groups of rocks on moss, an earth wall behind
    const g = { x0: -3.2, x1: 18.6, z0: 3.2, z1: 16.6 };
    raked(b, g.x0, g.x1, g.z0, g.z1, 0.45);
    for (const [x0, x1, z0, z1] of [[g.x0 - 0.3, g.x1 + 0.3, g.z0 - 0.3, g.z0], [g.x0 - 0.3, g.x1 + 0.3, g.z1, g.z1 + 0.3], [g.x0 - 0.3, g.x0, g.z0, g.z1], [g.x1, g.x1 + 0.3, g.z0, g.z1]]) b.box(x1 - x0, 0.1, z1 - z0, P.ishigaki, { at: [(x0 + x1) / 2, 0, (z0 + z1) / 2] });
    const islet = (x: number, z: number, rx: number, rz: number) => {
      rakedRings(b, x, z, rx, rz, 3);
      b.blob(1, P.moss, { at: [x, 0.02, z], stretch: [rx, 0.16, rz], detail: 1 });
    };
    islet(3.0, 9.6, 2.0, 1.3); islet(11.4, 12.4, 2.7, 1.5); islet(14.8, 6.8, 1.3, 1.0);
    rockGroup(b, 2.7, 9.5, 1.5, 41, 0.1);
    rockGroup(b, 10.8, 12.4, 2.0, 47, 0.1);
    rock(b, 12.7, 12.0, 0.6, 5, 0.1, 0.6);
    rock(b, 14.8, 6.8, 0.75, 8, 0.1, 0.7);
    // the planted bank between the gravel and the wall
    flat(b, rect(-3.4, 20.4, 16.9, 20.4), 0.04, P.moss);
    [[-1.5, 18.6, 0.8], [1.2, 19.2, 0.6], [6.4, 18.8, 0.9], [8.6, 19.3, 0.65], [16.4, 18.4, 0.95], [18.6, 19.2, 0.7]].forEach(([x, z, r]) => shrub(b, x, z, r, 0, tint(P.hedge, (r - 0.7) * 0.15)));
    pines(b, [[13.2, 18.6, 4.6, 3], [19.6, 11, 4, 7]]);
    maple(b, 3.8, 18.8, 4.2, mix(P.leaf, P.leafAutumn, 0.5));
    flat(b, oval(18.8, -5, 1.9, 6, 10, 3), 0.03, P.moss);
    steppingStones(b, [[16.2, 1.4], [18.2, -1], [18.6, -8], [16.6, -14.5]], 0.8);
    // stone basin by the veranda
    b.cyl(0.4, 0.75, P.ishigaki, { at: [16.6, 0, -3.8], segs: 7 });
    b.cyl(0.26, 0.77, P.water, { at: [16.6, 0, -3.8], segs: 7, mat: 'glass', jitter: false });

    // ---- walls: earth with a board coping round the garden, plain round the rest; the gate at the left
    const earth = { color: P.tsuchikabe, cap: 'board' as const, capColor: P.sugiBoard, footing: 0.3, t: 0.42 };
    b.plasterWall(42.6, 1.85, { ...earth, at: [0, 0, 24], gate: { w: 2.5, at: -14.3, leaves: true, color: timber } });
    b.plasterWall(42.6, 1.85, { ...earth, at: [0, 0, -24.2] });
    b.sym((s) => b.plasterWall(47.6, 1.85, { ...earth, at: [s * 21.1, 0, -0.1], facing: s > 0 ? '+x' : '-x' }));
    b.plasterWall(24.4, 1.6, { ...earth, at: [8.6, 0, 20.9], color: mix(P.tsuchikabe, P.shikkui, 0.45) });
    b.plasterWall(16.2, 1.6, { ...earth, at: [-3.9, 0, 12.8], facing: '-x', color: mix(P.tsuchikabe, P.shikkui, 0.45), gate: { w: 1.1, at: 3.2, h: 1.8, leaves: true, color: timber } });
    // trees behind and a kitchen garden
    b.tree(8, { at: [6, 0, -20.6], kind: 'conifer' });
    b.tree(7, { at: [9.6, 0, -21.2], kind: 'conifer' });
    b.tree(6, { at: [15.6, 0, -19.6], color: P.leafDark });
    b.tree(5.4, { at: [-18.4, 0, 14] });
    for (let i = 0; i < 4; i++) b.box(0.6, 0.32, 5, i % 2 ? P.leaf : P.paddyGreen, { at: [-9.6 + i * 1.1, 0, 14] });
    pines(b, [[-18, 6.5, 4.8, 12]]);

    b.collider(2, 4.6, { at: [CX - W / 2 + 1.0, 0, CZ + D / 2 + 2.3] });
    b.collider(34.6, 0.6, { at: [4.1, 0, 24] });
    b.collider(5.6, 0.6, { at: [-18.4, 0, 24] });
    b.collider(42.6, 0.6, { at: [0, 0, -24.2] });
    b.sym((s) => b.collider(0.6, 48, { at: [s * 21.1, 0, 0] }));
    b.collider(24.4, 0.6, { at: [8.6, 0, 20.9] });
  },
};
