import { P, donkey, tint, waterJars, type Builder, type BuildingDef } from '@ah/kit';
import { Bag, block, fr, ringWall, torch, type Pt } from './shared';

/** The enclosure at Hierakonpolis at about five sixths of its size: 55 by 46 m against 67 by 57. */
const X = 27.5, Z = 23, CZ = -1.5, T = 4.2, H = 8;
const GX = 14, GW = 11.4, GAP = 2.4, OUT = 3.6; // the gate tower: its middle, width, passage, projection

function build(b: Builder) {
  const white = tint(P.gypsumWhite, -0.03), brick = P.mudBrickEgypt;
  const zf = CZ + Z;
  const niche = { pitch: 2.35, depth: 0.62, foot: 0.7, head: 1.1, batter: 0, topColor: brick };

  // ---- the great wall: niched and plastered outside, plain within
  b.sym((s) => b.nicheWall(Z * 2, H, white, { at: [s * X, 0, CZ], facing: s > 0 ? '+x' : '-x', ...niche }));
  b.nicheWall(X * 2, H, white, { at: [0, 0, CZ - Z], facing: '-z', ...niche });
  const g0 = GX - GW / 2, g1 = GX + GW / 2;
  b.nicheWall(g0 + X, H, white, { at: [(g0 - X) / 2, 0, zf], ...niche });
  b.nicheWall(X - g1, H, white, { at: [(g1 + X) / 2, 0, zf], ...niche });
  const In = new Bag(), Top = new Bag(), gaps = { '+z': [[GX - GAP / 2, GX + GAP / 2]] as Pt[] };
  ringWall(Top, X, Z, [[0.02, H], [-0.35, H + 0.38], [-T + 0.4, H + 0.38], [-T, H]], { gaps });
  ringWall(In, X, Z, [[-T, H], [-T - 0.2, 0]], { gaps });
  Top.add(b, brick, { at: [0, 0, CZ] });
  In.add(b, tint(P.limewashNile, -0.05), { at: [0, 0, CZ] });

  // ---- the gate stands forward of the wall: two niched masses with the passage between
  const bw = (GW - GAP) / 2, bd = T + OUT + 0.1, gz = zf + OUT - bd / 2, gh = H + 0.75;
  b.sym((s) => {
    b.nicheWall(bw, gh, white, { at: [GX + s * (GAP + bw) / 2, 0, gz], d: bd, only: ['+z', s > 0 ? '+x' : '-x'], ...niche, pitch: 1.5, depth: 0.45 });
    b.box(bw - 0.5, 0.3, bd - 0.5, brick, { at: [GX + s * (GAP + bw) / 2, gh, gz] });
  });
  b.box(GAP, 0.35, bd - 0.6, P.palmLog, { at: [GX, 3.6, gz] });
  b.box(GAP, gh - 4.05, bd - 0.6, white, { at: [GX, 3.95, gz] });
  b.box(GAP + 0.6, 0.24, bd - 0.7, brick, { at: [GX, gh - 0.1, gz] });
  b.box(0.14, 3.4, 1.15, P.cedarMast, { at: [GX - 1.1, 0, gz - bd / 2 + 1] });

  // ---- the outer wall: thin, low and plain. It passes in front of the gate, and its own opening is to one side
  const Q = new Bag(), px = 30.6, pz = 28;
  ringWall(Q, px, pz, [[0, 0], [-0.12, 2.7], [-0.5, 3], [-1.1, 3], [-1.45, 2.7], [-1.55, 0]], { gaps: { '+z': [[2, 4.8]] } });
  Q.add(b, tint(white, -0.02));

  // ---- the building in the court, not quite square to the walls
  const hx = -5, hz = -5, turn = 0.09;
  block(b, 17, 4.6, 9, white, { at: [hx, 0, hz], rotY: turn, doors: [0], doorW: 1.5, doorH: 2.7, doorColor: P.cedarMast, windows: [[-6, 3.3], [-3.6, 3.3], [3.6, 3.3], [6, 3.3]], roof: tint(P.mudPlasterNile, -0.04), ribs: [-3, 3], lean: 0.03 });
  b.group({ at: [hx, 0, hz], rotY: turn }, () => {
    // a porch on two wooden columns; their pink granite bases are what was found
    b.sym((s) => {
      b.cyl(0.52, 0.28, P.aswanGranite, { at: [s * 1.7, 0, 6.6], segs: 12 });
      b.cyl(0.22, 2.95, P.cedarMast, { at: [s * 1.7, 0.28, 6.6], segs: 8, rTop: 0.18 });
    });
    b.box(4.8, 0.24, 0.3, P.cedarMast, { at: [0, 3.23, 6.6] });
    b.box(5, 0.26, 2.75, P.mudPlasterNile, { at: [0, 3.47, 5.6] });
  });

  // ---- a corner of the court where the bricks for thickening the wall are made and dried
  const K = new Bag(), f = fr([-17, 0, 10]);
  for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) K.box(f, i * 1.1 - 2.6, i * 1.1 - 1.8, 0, 0.16, j * 1.3 - 2.2, j * 1.3 - 1.1);
  K.box(f, 4.2, 6.6, 0, 1.1, -2, -0.8);
  K.box(f, 4.4, 6.2, 1.1, 1.6, -1.9, -0.9);
  b.loose(() => K.add(b, P.mudBrickPale));
  b.cyl(1.9, 0.06, tint(P.nileMud, 0.03), { at: [-20.2, 0, 4.4], segs: 10 });
  b.loose(() => b.cone(1.1, 0.9, P.nileMud, { at: [-17.2, 0, 3.6], segs: 7 }));
  b.loose(() => b.cone(0.8, 0.6, P.reedMat, { at: [-15.2, 0, 4.6], segs: 7 }));
  donkey(b, [-11.5, 0, 6], 2.4, { panniers: true });
  donkey(b, [GX - 4, 0, 10], 0.4, { panniers: true });
  waterJars(b, [-20.6, 0, -8], Math.PI / 2, { kind: 'ballas', n: 6 });
  torch(b, [GX - 2.2, 0, zf - T - 1.4], 1.8, 4);
  torch(b, [hx - 3.4, 0, hz + 6.4], 1.7, 4);

  // ---- what stops a walker
  const wz = zf - T / 2;
  b.sym((s) => {
    b.collider(T, Z * 2, { at: [s * (X - T / 2), 0, CZ] });
    b.collider(bw, bd, { at: [GX + s * (GAP + bw) / 2, 0, gz] });
    b.collider(1.55, pz * 2, { at: [s * (px - 0.78), 0, 0] });
  });
  b.collider(X * 2, T, { at: [0, 0, CZ - Z + T / 2] });
  b.collider(g0 + X, T, { at: [(g0 - X) / 2, 0, wz] });
  b.collider(X - g1, T, { at: [(g1 + X) / 2, 0, wz] });
  b.collider(px * 2, 1.55, { at: [0, 0, -pz + 0.78] });
  b.collider(px + 2, 1.55, { at: [(2 - px) / 2, 0, pz - 0.78] });
  b.collider(px - 4.8, 1.55, { at: [(px + 4.8) / 2, 0, pz - 0.78] });
  b.collider(17, 9, { at: [hx, 0, hz], rotY: turn });
}

export const royalEnclosure: BuildingDef = {
  id: 'royal-enclosure',
  name: 'Royal enclosure',
  style: 'Early Dynastic, niched mud brick',
  date: 'c. 2700 BC',
  summary:
    'An almost empty court inside a mud-brick wall as thick as a house, built for a king about 2700 BC. ' +
    'Its like at Hierakonpolis, upriver, has long been called the Fort, but it is not known to have had any military use, and its excavators think it had none. It was probably for royal ceremony, perhaps a festival of the king’s rule, or was connected with his funeral. ' +
    'The niches outside are the mark of the king: the same pattern frames his name. The first fort on this plot is therefore very likely not a fort at all.',
  materials: ['sun-dried mud brick', 'mud and white gypsum plaster', 'timber', 'a little pink granite'],
  lookFor: [
    { label: 'Niched outer face', note: 'Tall recesses, one inside another, run round the whole wall. This palace facade stands for the king, and may have come from Mesopotamia.', at: [-10, 5, 21.9] },
    { label: 'Two walls', note: 'A low, thin wall stands a few steps outside the great one. At Hierakonpolis it was added later.', at: [-20, 3.2, 27.4] },
    { label: 'Projecting gate', note: 'The outer wall runs straight across in front of the one gate, so nobody can walk or see straight in. Where the opening in it was is not known; the place shown is a guess.', at: [14, 5.2, 25.3] },
    { label: 'Building in the court', note: 'One mud-brick building stood inside, not quite square to the walls. Two bases of pink granite carried wooden columns; the porch is a reconstruction.', at: [-4.4, 3.9, 2.9] },
    { label: 'Brick yard', note: 'The great wall was thickened from about 2 to 5 m during the work, probably for the same king, by adding bricks to both faces. Mud, straw and sun are all the work needs.', at: [-17, 0.6, 10] },
  ],
  modelledOn: 'The enclosure of King Khasekhemwy at Hierakonpolis, known as the Fort, about 67 by 57 m and in places still nearly 10 m high, among the oldest standing mud-brick buildings in the world. Shown at about five sixths of its size; the outer wall is lower than the rest in that proportion, and the brick yard is imagined.',
  influences: ['niched-brick'],
  build,
};
