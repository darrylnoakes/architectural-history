import { P, mix, pine, tint, type Builder, type BuildingDef, type CurvedRoofOpts } from '@ah/kit';
import { HALF, NJ, WATER, ground, stakes, type XZ } from './shared';

/*
 * The trap. The street comes over the moat from +Z at x = 0, passes the outer gate into the square,
 * turns left on the map (right-handed for a walker coming in: towards +X) and leaves under the inner
 * gate at z = SZ, by the side x = 18. Everything of timber, plaster and tile stands on the stones and
 * goes in 1873; the stones, the moat and the ground of the square are the same before and after.
 */
export const DISPOSAL = 1873;
export const TARRED = 1962;

const H = 3.6; // height of the stones above the ground
const BAT = 0.8; // how far their feet stand out
const TOPX = 4.3; // half the outer opening, at the top of the stones (3.5 at the foot)
const FRONT = { z0: 1.8, z1: 5.2 }; // the front rampart, at the top
const LEFT = { z0: 0.4 }; // it is deeper west of the gate, to carry the turret
const WEST = { x0: -12.6, x1: -9.2 };
const BACK = { z0: -14.6, z1: -11.2 };
const INNER = { x0: 7.1, x1: 12.3 }; // the stones either side of the inner gate
const SZ = -4.7; // the line of the street through the inner gate
const OPEN = 4.3; // half the inner opening, at the top (3.5 at the foot)
const FACE = FRONT.z1 + BAT; // the foot of the front wall at ground level: the moat wall carries on down
const DEPTH = 2.4;
const END = HALF - 0.85; // the ends of the front rampart, at the top

const TILE = P.ibushiTile;
const castleRoof: CurvedRoofOpts = { sag: 0.22, upturn: 0.14, sweep: 0.8, ridgeColor: P.ibushiTileOld, soffit: P.shikkui };

/** The stone faces, the moat and the bare ground: all that is left after 1873. */
function stones(b: Builder) {
  const o = { style: 'uchikomi' as const, batter: BAT, curve: 0, moss: P.ishigakiMoss, deck: false, top: mix(P.earth, P.turf, 0.5), stone: 1.2 };
  const block = (x0: number, x1: number, z0: number, z1: number, only: ('+z' | '-z' | '+x' | '-x')[], seed: number) =>
    b.solid(() => b.stoneBase(x1 - x0, z1 - z0, H, P.ishigaki, { at: [(x0 + x1) / 2, 0, (z0 + z1) / 2], only, seed, ...o }));
  block(-END, -TOPX, LEFT.z0, FRONT.z1, ['+z', '-z', '+x', '-x'], 1);
  block(TOPX, END, FRONT.z0, FRONT.z1, ['+z', '-z', '-x', '+x'], 2);
  block(WEST.x0, WEST.x1, BACK.z1, LEFT.z0, ['+x', '-x'], 3);
  block(WEST.x0, INNER.x1, BACK.z0, BACK.z1, ['+z', '-z', '+x', '-x'], 4);
  // the two piers of the inner gate
  block(INNER.x0, INNER.x1, SZ + OPEN, FRONT.z0, ['-z', '+x', '-x'], 5);
  block(INNER.x0, INNER.x1, BACK.z1, SZ - OPEN, ['+z', '+x', '-x'], 6);
  // the moat wall below the ground, one run from side to side, on under the bridge
  b.solid(() => { b.stoneBase(HALF * 2, 2.4, DEPTH, P.ishigaki, { at: [0, -DEPTH, FACE - 1.2], only: ['+z'], ...o, batter: (BAT * DEPTH) / H, moss: P.ishigakiMoss, seed: 7 }); });
  b.collider(HALF - TOPX + 0.8, FRONT.z1 - LEFT.z0 + 1.6, { at: [-(HALF + TOPX - 0.8) / 2, 0, (FRONT.z1 + LEFT.z0) / 2] });
  b.collider(HALF - TOPX + 0.8, FRONT.z1 - FRONT.z0 + 1.6, { at: [(HALF + TOPX - 0.8) / 2, 0, (FRONT.z1 + FRONT.z0) / 2] });
  b.collider(5.0, 13, { at: [(WEST.x0 + WEST.x1) / 2, 0, -5.4] });
  b.collider(INNER.x1 - WEST.x0 + 1.6, 5.0, { at: [(INNER.x1 + WEST.x0) / 2, 0, (BACK.z0 + BACK.z1) / 2] });
  b.collider(6.8, FRONT.z0 - SZ - OPEN + 0.8, { at: [(INNER.x0 + INNER.x1) / 2, 0, (FRONT.z0 + SZ + OPEN - 0.8) / 2] });
  b.collider(6.8, SZ - OPEN - BACK.z1 + 0.8, { at: [(INNER.x0 + INNER.x1) / 2, 0, (BACK.z1 + SZ - OPEN + 0.8) / 2] });
}

/** A roofed pair of posts, for the outer gate: the main roof and, behind it, one over each rear post. */
function koraimon(b: Builder) {
  const wood = tint(P.hinokiAged, -0.12);
  const iron = P.castIron;
  const z = 3.5;
  const px = 2.75; // the posts; 4.9 m clear between them
  const y = 3.75;
  b.group({ at: [0, 0, z] }, () => {
    b.sym((s) => {
      b.box(0.8, 0.16, 0.8, P.ishigaki, { at: [s * px, 0, 0] });
      b.box(0.6, y, 0.42, wood, { at: [s * px, 0.1, 0] });
      for (const h of [0.35, 1.9, 3.2]) b.box(0.64, 0.2, 0.46, iron, { at: [s * px, h, 0], ...NJ });
      // rear post, tied back to the main one, with a small roof of its own along Z
      b.box(0.3, 2.75, 0.3, wood, { at: [s * px, 0.1, -2.1] });
      b.box(0.5, 0.14, 0.5, P.ishigaki, { at: [s * px, 0, -2.1] });
      for (const h of [0.9, 2.3]) b.box(0.14, 0.24, 2.1, wood, { at: [s * px, h, -1.05] });
      b.box(0.3, 0.2, 2.6, wood, { at: [s * px, 2.75, -1.35] });
      b.gable(1.0, 2.7, 0.6, TILE, { at: [s * px, 2.95, -1.4], ridge: 'z', overhang: 0.35, thick: 0.12, wall: P.shikkui });
      b.box(0.2, 0.26, 3.5, P.ibushiTileOld, { at: [s * px, 3.6, -1.4] });
      // boards between post and stone
      b.box(1.2, 3.0, 0.14, P.sugiBoard, { at: [s * 3.55, 0.1, 0] });
      b.box(1.2, 0.7, 0.16, P.shikkui, { at: [s * 3.6, 3.05, 0] });
      // the leaves, thrown open into the square, with straps and studs of iron
      b.box(0.12, 3.0, 2.3, wood, { at: [s * 2.42, 0.18, -1.35] });
      for (const h of [0.5, 1.6, 2.7]) b.box(0.05, 0.16, 2.3, iron, { at: [s * 2.35, h, -1.35], ...NJ });
      b.box(0.05, 3.0, 0.16, iron, { at: [s * 2.35, 0.18, -2.4], ...NJ });
    });
    b.box(6.6, 0.5, 0.44, wood, { at: [0, 3.3, 0] });
    b.box(7.6, 0.5, 0.2, P.shikkui, { at: [0, y, 0] });
    b.curvedRoof(7.4, 1.5, 1.05, TILE, { at: [0, y + 0.4, 0], form: 'xuanshan', ridge: 'x', overhang: 0.75, verge: 0.4, ...castleRoof, thick: 0.14, ridgeEnds: 'oni', ridgeH: 0.38, wall: P.shikkui });
  });
}

/** The long gallery over the inner gate, and the gate beneath it. */
function yaguramon(b: Builder) {
  const wood = tint(P.hinokiAged, -0.12);
  const iron = P.castIron;
  const xc = (INNER.x0 + INNER.x1) / 2;
  const z0 = BACK.z0 + 0.1;
  const z1 = FRONT.z1 - 0.1;
  const L = z1 - z0;
  const zc = (z0 + z1) / 2;
  const D = 5.0;
  const wall = 3.2;
  const px = 7.7; // the plane of the gate, just inside its outer face
  // ---- the gate: two great posts, a wicket beside, all under the beams of the floor above
  for (const s of [-1, 1]) {
    b.box(0.7, 0.16, 0.95, P.ishigaki, { at: [px, 0, SZ + s * 2.75] });
    b.box(0.5, 3.3, 0.75, wood, { at: [px, 0.1, SZ + s * 2.75] });
    for (const h of [0.4, 1.7, 2.9]) b.box(0.54, 0.22, 0.79, iron, { at: [px, h, SZ + s * 2.75], ...NJ });
    b.box(0.4, 3.3, 0.4, wood, { at: [11.7, 0.1, SZ + s * 2.75] });
    b.box(0.5, 0.14, 0.5, P.ishigaki, { at: [11.7, 0, SZ + s * 2.75] });
    b.box(0.16, 3.4, 1.2, P.sugiBoard, { at: [px, 0.05, SZ + s * 3.65] });
    b.box(2.2, 3.0, 0.14, wood, { at: [px + 1.4, 0.18, SZ + s * 2.3] });
    for (const h of [0.5, 1.6, 2.7]) b.box(2.2, 0.16, 0.05, iron, { at: [px + 1.4, h, SZ + s * 2.21], ...NJ });
  }
  // the low wicket, open when the leaves are shut
  b.box(0.05, 1.5, 0.8, iron, { at: [px - 0.1, 0.2, SZ + 3.5], ...NJ });
  b.box(0.6, 0.55, 7.8, wood, { at: [px, 3.2, SZ] });
  b.box(0.45, 0.45, 7.8, wood, { at: [11.7, 3.3, SZ] });
  for (let i = 0; i < 7; i++) b.box(D + 0.2, 0.26, 0.24, wood, { at: [xc, H - 0.12, SZ + (i - 3) * 1.2] });
  // ---- the gallery: plaster above black boards, windows of thick bars
  b.box(D, wall, L, P.shikkui, { at: [xc, H + 0.1, zc] });
  b.box(D + 0.1, 1.25, L + 0.1, P.yakisugi, { at: [xc, H + 0.1, zc] });
  b.box(D + 0.16, 0.08, L + 0.16, P.black, { at: [xc, H + 1.33, zc], ...NJ });
  const win = (z: number, side: 1 | -1, w = 1.15) => b.lattice(w, 1.0, P.shikkui, { at: [xc + side * (D / 2), H + 1.62, z], facing: side > 0 ? '+x' : '-x', preset: 'mushiko', cells: [5, 1] });
  for (const z of [-11.4, SZ - 1.7, SZ + 1.7, 2.0]) {
    win(z, -1);
    win(z, 1);
  }
  b.lattice(1.3, 1.0, P.shikkui, { at: [xc, H + 1.62, z1], facing: '+z', preset: 'mushiko', cells: [6, 1] });
  b.lattice(1.3, 1.0, P.shikkui, { at: [xc, H + 1.62, z0], facing: '-z', preset: 'mushiko', cells: [6, 1] });
  // a pent roof over the gate on each face
  for (const side of ['-x', '+x'] as const) b.eaveSkirt(D, 8.4, 1.15, 0.5, TILE, { at: [xc, H - 0.02, SZ], only: [side], sag: 0.1, thick: 0.12, soffit: P.shikkui });
  b.curvedRoof(D, L, 2.5, TILE, { at: [xc, H + wall + 0.1, zc], form: 'xieshan', overhang: 1.05, drop: 0.38, gableAt: 0.2, verge: 0.55, ...castleRoof, ribs: 1.7, segs: 2, ridgeEnds: 'oni', ridgeForm: 'noshi', ridgeH: 0.55, wall: P.shikkui, barge: P.shikkui });
}

/** The turret at the corner of the front wall and the low gallery running from it along the moat. */
function flankingTurret(b: Builder) {
  const zc = (LEFT.z0 + FRONT.z1) / 2;
  const D = FRONT.z1 - LEFT.z0 - 0.2;
  const x0 = -10.9;
  const x1 = -TOPX - 0.15;
  const W = x1 - x0;
  const xc = (x0 + x1) / 2;
  const h1 = 2.8;
  b.box(W, h1, D, P.shikkui, { at: [xc, H, zc] });
  b.box(W + 0.1, 1.2, D + 0.1, P.yakisugi, { at: [xc, H, zc] });
  const w2 = W - 1.7;
  const d2 = D - 1.1;
  const y2 = H + h1;
  b.eaveSkirt(w2, d2, 1.65, 0.95, TILE, { at: [xc, y2 - 0.3, zc], ...castleRoof });
  b.box(w2, 2.9, d2, P.shikkui, { at: [xc, y2 + 0.2, zc] });
  b.curvedRoof(w2, d2, 1.9, TILE, { at: [xc, y2 + 3.1, zc], form: 'xieshan', overhang: 0.95, drop: 0.32, gableAt: 0.2, verge: 0.5, ...castleRoof, ribs: 2.2, segs: 2, ridgeEnds: 'shachi', ridgeH: 0.36, wall: P.shikkui, barge: P.shikkui });
  for (const x of [xc - 1.7, xc + 1.7]) b.lattice(1.05, 0.9, P.shikkui, { at: [x, H + 1.45, zc + D / 2], facing: '+z', preset: 'mushiko', cells: [5, 1] });
  for (const [f, z] of [['+z', zc + d2 / 2], ['-z', zc - d2 / 2]] as const) for (const x of [xc - 1.2, xc + 1.2]) b.lattice(1.0, 0.95, P.shikkui, { at: [x, y2 + 1.35, z], facing: f, preset: 'mushiko', cells: [5, 1] });
  b.lattice(1.0, 0.9, P.shikkui, { at: [x1, H + 1.45, zc], facing: '+x', preset: 'mushiko', cells: [5, 1] });
  b.lattice(1.0, 0.95, P.shikkui, { at: [xc + w2 / 2, y2 + 1.35, zc], facing: '+x', preset: 'mushiko', cells: [5, 1] });
  // the low gallery (tamon-yagura) on to the edge of the plot
  const g0 = -END + 0.1;
  const gl = x0 - g0;
  const gx = (g0 + x0) / 2;
  b.box(gl, 2.4, D, P.shikkui, { at: [gx, H, zc] });
  b.box(gl, 1.1, D + 0.1, P.yakisugi, { at: [gx, H, zc] });
  for (const x of [gx - 1.8, gx + 1.8]) b.lattice(1.0, 0.8, P.shikkui, { at: [x, H + 1.35, zc + D / 2], facing: '+z', preset: 'mushiko', cells: [5, 1] });
  for (const x of [gx - 1.8, gx + 1.8]) b.lattice(1.0, 0.8, P.shikkui, { at: [x, H + 1.35, zc - D / 2], facing: '-z', preset: 'mushiko', cells: [5, 1] });
  b.curvedRoof(gl - 0.35, D, 1.45, TILE, { at: [gx + 0.17, H + 2.4, zc], form: 'xuanshan', ridge: 'x', overhang: 0.8, drop: 0.25, verge: 0.35, ...castleRoof, segs: 3, ridgeEnds: 'none', ridgeH: 0.4, wall: P.shikkui });
}

/** The guardhouse against the west wall of the square, its open front to the way through. */
function guardhouse(b: Builder) {
  const wood = P.hinokiAged;
  b.group({ at: [-6.4, 0, -6.6], rotY: Math.PI / 2 }, () => {
    b.box(5.8, 0.18, 2.9, P.ishigaki);
    b.box(5.4, 2.2, 0.12, P.shikkuiAged, { at: [0, 0.18, -1.15] });
    b.sym((s) => b.box(0.12, 2.2, 2.3, P.shikkuiAged, { at: [s * 2.65, 0.18, 0] }));
    b.box(5.2, 0.4, 2.1, wood, { at: [0, 0.18, -0.1] });
    b.box(5.1, 0.04, 1.9, P.tatami, { at: [0, 0.58, -0.15], ...NJ });
    for (const x of [-2.6, -0.9, 0.9, 2.6]) b.box(0.13, 2.2, 0.13, wood, { at: [x, 0.18, 1.1] });
    b.box(5.5, 0.18, 0.16, wood, { at: [0, 2.2, 1.1] });
    b.box(1.7, 1.5, 0.08, P.sugiBoard, { at: [-1.75, 0.62, 1.05] });
    // the guard's lances, pikes and man-catchers in their rack
    b.loose(() => { stakes(b, [0, 1, 2, 3, 4].map((i) => ({ p0: [0.6 + i * 0.35, 0.6, -1.0], p1: [0.6 + i * 0.35, 2.3, -1.03], r: 0.025 })), P.lacquerRed); });
    b.gable(5.6, 2.6, 0.95, TILE, { at: [0, 2.38, 0], overhang: 0.5, thick: 0.13, wall: P.shikkuiAged });
    b.box(6.7, 0.28, 0.24, P.ibushiTileOld, { at: [0, 3.42, 0] });
    b.box(0.24, 0.34, 0.24, P.windowLit, { at: [2.0, 1.75, 1.35] });
  });
  b.collider(3, 6, { at: [-6.4, 0, -6.6] });
  b.light([-4.2, 0, -8.4], 2.6, 0xffb060);
}

/** Plastered walls with loopholes on the ramparts that have no turret, looking down into the square and over the moat. */
function walls(b: Builder) {
  const o = { loopholes: 'mixed' as const, loopSpacing: 2.8, loopY: 0.75, footing: 0.12, boards: P.yakisugi, boardsTo: 0.4, t: 0.4 };
  const h = 1.75;
  // along the moat, east of the inner gate and between it and the outer one
  b.plasterWall(END - INNER.x1, h, { at: [(END + INNER.x1) / 2 - 0.1, H, 4.7], ...o });
  b.plasterWall(INNER.x0 - TOPX - 0.2, h, { at: [(INNER.x0 + TOPX) / 2, H, 4.7], ...o });
  // west and north sides of the square
  b.plasterWall(LEFT.z0 - BACK.z0 - 0.4, h, { at: [WEST.x1 - 0.6, H, (LEFT.z0 + BACK.z0 - 0.4) / 2 + 0.9], facing: '+x', ...o });
  b.plasterWall(INNER.x0 - WEST.x1 + 0.2, h, { at: [(INNER.x0 + WEST.x1) / 2, H, BACK.z1 - 0.6], ...o });
}

/** The timber bridge over the moat. */
function bridge(b: Builder) {
  const wood = P.hinokiAged;
  const z0 = FACE - 0.9;
  const z1 = 16.8;
  const L = z1 - z0;
  const zc = (z0 + z1) / 2;
  for (const z of [9.0, 12.4]) {
    for (const x of [-2.2, 0, 2.2]) b.cyl(0.17, DEPTH - 0.45, wood, { at: [x, -DEPTH, z], segs: 7 });
    b.box(5.6, 0.28, 0.3, wood, { at: [0, -0.52, z] });
    b.box(5.0, 0.14, 0.12, wood, { at: [0, -1.05, z] });
  }
  for (const x of [-2.1, -0.7, 0.7, 2.1]) b.box(0.26, 0.26, L, wood, { at: [x, -0.26, zc] });
  const n = 26;
  for (let i = 0; i < n; i++) b.box(5.5, 0.1, L / n - 0.05, tint(P.sugiBoard, i % 2 ? 0.05 : 0), { at: [0, 0.02, z0 + (L * (i + 0.5)) / n] });
  b.box(5.3, 0.06, L, tint(P.sugiBoard, -0.12), { at: [0, 0, zc] });
  b.sym((s) => {
    for (const z of [z0 + 0.6, 9.0, 12.4, z1 - 0.2]) {
      b.box(0.17, 1.05, 0.17, wood, { at: [s * 2.66, 0.1, z] });
      b.lathe([[0.11, 0], [0.09, 0.08], [0.13, 0.17], [0.09, 0.27], [0, 0.36]], P.bronze, { at: [s * 2.66, 1.15, z], segs: 5, ...NJ });
    }
    b.box(0.13, 0.12, L - 0.8, wood, { at: [s * 2.66, 0.95, zc + 0.2] });
    b.box(0.1, 0.1, L - 0.8, wood, { at: [s * 2.66, 0.55, zc + 0.2] });
  });
  b.deck(5.5, L, 0.12, { at: [0, 0, zc] });
}

export const masugataGate: BuildingDef = {
  id: 'masugata-gate',
  name: 'Trap gate of the castle town',
  style: 'Early Edo castle building',
  date: 'c. 1608',
  summary:
    'The highway enters the castle town over a moat and through a square trap of stone called a masugata, after the wooden box used to measure rice. ' +
    'A first gate opens on to a walled yard; the second stands to one side, so anyone who breaks in must turn at a right angle under the loopholes of the walls and the long turret above. ' +
    'The town itself has no wall: its defences are the moats, gates like this one, streets that do not run straight, and the castle. ' +
    'It was built for a war that never reached it again after 1615, and for two and a half centuries its guards checked travellers and shut the gates at night.',
  materials: ['roughly dressed stone', 'cypress and pine timbers, iron straps', 'white lime plaster', 'charred cedar boards', 'grey clay tiles'],
  influences: ['castle-town', 'guns-and-castles'],
  modelledOn:
    'The Sawaguchi gate of Hikone Castle, whose stone square still stands beside the moat. Its two-storey gate was pulled down in the early Meiji years; the long turret on its left burnt in 1767 and was rebuilt from 1769 to 1771, and the one on the right is a concrete copy of 1960. At Hikone this gate is on the middle moat; here the type is set where the highway crosses the outer one, and its timber parts are drawn from surviving gates of the same kind elsewhere.',
  revisions: [
    { year: DISPOSAL, note: 'After the government’s order of January 1873 for the disposal of castles, the gates, turrets, plastered walls and bridge were pulled down and sold for their timber and tiles. An earth causeway replaced the bridge. The stone walls had no buyer and stayed, and the trap became a kink in a street.' },
    { year: TARRED, note: 'The street through the stones is tarred and has a railing over the moat, and a board explains what the square was.' },
  ],
  lookFor: [
    { label: 'The square (masugata)', note: 'A yard shut in on every side: the way in and the way out are at right angles, so a charge loses its speed under fire from three sides.', at: [0.5, 0.4, -5.6] },
    { label: 'Outer gate (koraimon)', note: 'Two iron-bound posts under a small tiled roof, with a little roof of its own over each rear post, kept low so that defenders above can see over it.', at: [0, 5.2, 4.5] },
    { label: 'Turret gate (watariyagura-mon)', note: 'The inner gate stands under a gallery carried from one stone wall to the other, from which the guard could shoot down at the leaves.', at: [6.4, 5.2, SZ] },
    { label: 'Stone faces (ishigaki)', note: 'Sloping walls of split stone, with long and short blocks laid in turn up the corners to tie the two faces together.', at: [-3.7, 1.6, 6.0] },
    { label: 'Loopholes (sama)', note: 'Tall slots for bows; squares, triangles and circles for matchlock guns.', at: [-9.4, H + 1.3, -7.5] },
    { label: 'Kink in the street', note: 'The way in turns through a right angle here. Long after the gates were sold the stones still make the traffic do the same.', at: [9.5, 0.4, SZ] },
  ],
  build(b) {
    const gone = b.since(DISPOSAL);
    const tarred = b.since(TARRED);
    // the moat: its outline runs 2 m behind the face of the wall, and its far side is an earth bank
    b.trench(-HALF, HALF, FACE - 2, 16, DEPTH, { slope: 1.6, color: mix(P.mud, P.ishigakiMoss, 0.3) });
    b.box(HALF * 2, 0.05, 8.7, P.water, { at: [0, WATER - 0.05, 10.8], mat: 'glass', ...NJ });
    // a stone kerb of rough blocks along the far bank
    for (let i = 0; i < 26; i++) {
      const x = -HALF + 0.7 + i * 1.384;
      if (Math.abs(x) > 5.8) b.box(1.3, 0.4, 0.55, tint(P.ishigaki, (i % 3) * 0.02 - 0.03), { at: [x, -0.24, 15.85 + (i % 2) * 0.05], ...NJ });
    }
    stones(b);
    pine(b, 5.2, [15.6, 0, -13.2], { seed: 5, rotY: 2.2 });
    pine(b, 4.4, [-15.6, 0, -9.5], { seed: 3 });
    pine(b, 3.4, [15.6, H, 3.6], { seed: 8, rotY: 2.8, pads: 3 });

    // ---- what the disposal of 1873 took, and what came instead
    const yard = mix(P.earth, P.gravel, 0.5);
    if (!gone) {
      // the way through, beaten earth and gravel
      ground(b, -8.2, 6.2, -10.3, -0.3, yard, 0.03);
      ground(b, -3.4, 3.4, -0.3, FACE - 0.9, yard, 0.03);
      ground(b, 6.2, HALF, SZ - 3.4, SZ + 3.4, yard, 0.03);
      ground(b, -2.75, 2.75, 16.7, HALF, yard, 0.03);
      koraimon(b);
      yaguramon(b);
      flankingTurret(b);
      walls(b);
      guardhouse(b);
      bridge(b);
      b.sym((s) => b.collider(1.6, 2.6, { at: [s * 3.2, 0, 2.5] }));
      b.sym((s) => b.collider(4.8, 0.9, { at: [9.7, 0, SZ + s * 3.0] }));
      // the notice board (kosatsu) at the end of the bridge
      b.group({ at: [6.4, 0, 17.1], rotY: Math.PI }, () => {
        b.sym((s) => b.box(0.14, 2.3, 0.14, P.hinokiAged, { at: [s * 1.15, 0.3, 0] }));
        b.box(2.9, 0.35, 0.9, P.ishigaki, { ...NJ });
        b.gable(2.6, 0.7, 0.35, P.kokera, { at: [0, 2.6, 0], overhang: 0.22, thick: 0.07 });
        for (const [x, y] of [[-0.55, 1.75], [0.55, 1.75], [0, 1.1]]) {
          b.box(0.95, 0.5, 0.05, P.hinoki, { at: [x, y, 0.08], ...NJ });
          b.box(0.95, 0.5, 0.05, P.hinoki, { at: [x, y, -0.08], ...NJ });
        }
      });
    } else {
      // an earth causeway across the moat, wide enough for the street and its footways
      const way = (y: number, half: number): XZ => [half, y];
      const sec = [way(-DEPTH, -7.0), way(-0.02, -5.5), way(-0.02, 5.5), way(-DEPTH, 7.0)];
      b.group({ at: [0, 0, 11.2], rotY: 0 }, () => b.extrude(sec, 10.6, mix(P.earth, P.turf, 0.35), NJ));
      b.box(10.8, 0.05, 12.0, tarred ? P.tarmac : yard, { at: [0, -0.01, 11.9], ...NJ });
      b.deck(10.8, 12.0, 0.04, { at: [0, 0, 11.9] });
      b.sym((s) => {
        for (const [z, r] of [[7.6, 0.5], [10.4, 0.36], [13.2, 0.45]]) b.blob(r, P.ishigaki, { at: [s * 6.7, -1.35, z], detail: 0, ...NJ });
      });
      // grass and brush on the bare tops of the stones
      const turf = mix(P.turf, P.moss, 0.4);
      const cap = (x0: number, x1: number, z0: number, z1: number) => b.box(x1 - x0, 0.14, z1 - z0, turf, { at: [(x0 + x1) / 2, H, (z0 + z1) / 2], ...NJ });
      cap(-END + 0.2, -TOPX - 0.2, LEFT.z0 + 0.2, FRONT.z1 - 0.2);
      cap(TOPX + 0.2, END - 0.2, FRONT.z0 + 0.2, FRONT.z1 - 0.2);
      cap(WEST.x0 + 0.2, WEST.x1 - 0.2, BACK.z1, LEFT.z0 + 0.2);
      cap(WEST.x0 + 0.2, INNER.x1 - 0.2, BACK.z0 + 0.2, BACK.z1 - 0.2);
      cap(INNER.x0 + 0.2, INNER.x1 - 0.2, SZ + OPEN + 0.2, FRONT.z0 + 0.2);
      cap(INNER.x0 + 0.2, INNER.x1 - 0.2, BACK.z1 - 0.2, SZ - OPEN - 0.2);
      for (const [x, z, r] of [[-15, 2.6, 0.8], [-7.6, 3.4, 0.6], [-10.8, -6, 0.75], [-3, -12.8, 0.7], [4.4, -13.2, 0.5], [9.6, -10.4, 0.7], [6.4, 3.3, 0.55], [9.6, 1.0, 0.6]]) b.blob(r, P.hedge, { at: [x, H + 0.3, z], stretch: [1.3, 0.8, 1.1], detail: 0, ...NJ });
      pine(b, 4.6, [-6.2, H, 2.6], { seed: 11, rotY: 0.6, pads: 4 });
      b.tree(5.5, { at: [-10.8, H, -12.8], kind: 'round', color: P.leafDark, ...NJ });
      if (!tarred) {
        ground(b, -4, 4, -8.2, 5.9, yard, 0.03);
        ground(b, 4, HALF, SZ - 3.4, SZ + 3.4, yard, 0.03);
b.sym((s) => {
          for (let i = 0; i < 5; i++) b.box(0.14, 1.0, 0.14, P.sugiBoard, { at: [s * 5.3, 0, 6.5 + i * 2.3], ...NJ });
          b.box(0.1, 0.1, 9.5, P.sugiBoard, { at: [s * 5.3, 0.8, 11.1], ...NJ });
        });
      } else {
        ground(b, -3.5, 3.5, -8.2, 5.9, P.tarmac, 0.03);
        ground(b, 3.5, HALF, SZ - 3.5, SZ + 3.5, P.tarmac, 0.03);
        b.sym((s) => {
          for (let i = 0; i < 6; i++) b.box(0.08, 0.95, 0.08, P.white, { at: [s * 5.3, 0.03, 6.4 + i * 1.9], ...NJ });
          for (const y of [0.5, 0.92]) b.box(0.06, 0.06, 9.6, P.white, { at: [s * 5.3, y, 11.15], ...NJ });
        });
        b.group({ at: [-5.4, 0, -7.4], rotY: Math.PI / 2 }, () => {
          b.sym((s) => b.box(0.1, 1.7, 0.1, P.concreteDark, { at: [s * 0.75, 0, 0], ...NJ }));
          b.box(1.8, 0.95, 0.08, P.keyaki, { at: [0, 0.75, 0], ...NJ });
          b.box(1.6, 0.78, 0.1, P.cream, { at: [0, 0.83, 0], ...NJ });
        });
      }
    }
  },
};
