import { P, mix, tint, type Builder, type BuildingDef } from '@ah/kit';
import { BOLLARDS, CANAL, HX, QUAY_STONE, boxes, canalBoat, canalQuay, quaySteps, bollards } from './shared';

/*
 * The Grand Canal wharf of the Sui: the stone quay along the canal at the back of the plot (its face
 * at z = -6), two flights of steps down to the water, a long granary raised on posts behind the quay,
 * a weighing shed, grain boats moored and porters at work. The street is at +Z.
 */

const GX = -4; // the granary's centre
const GZ = 1.6;
const GW = 22; // along X, between the corner posts
const GD = 7.4;
const FLOOR = 1.5; // top of the raised floor
const EAVE = FLOOR + 3.4;

/** The weighing shed. */
const SX = 13.2;
const SZ = 1.0;

function granary(b: Builder, timber: number, wall: number): void {
  const x0 = GX - GW / 2;
  const z0 = GZ - GD / 2;
  const z1 = GZ + GD / 2;
  // the posts it stands on, in one piece: nine along, three across
  const posts: [number, number, number, number, number, number][] = [];
  for (let i = 0; i <= 8; i++) for (const z of [z0 + 0.2, GZ, z1 - 0.2]) posts.push([x0 + 0.2 + (i * (GW - 0.4)) / 8, 0, z, 0.32, FLOOR - 0.25, 0.32]);
  boxes(b, posts, tint(timber, -0.08));
  // stone pads under them
  boxes(b, posts.map(([x, , z]) => [x, 0, z, 0.6, 0.18, 0.6] as [number, number, number, number, number, number]), P.jinshanGranite);
  // the floor and the walls of plastered timber, framed by posts and a top plate
  b.box(GW + 0.6, 0.25, GD + 0.6, timber, { at: [GX, FLOOR - 0.25, GZ] });
  b.box(GW, EAVE - FLOOR, GD, wall, { at: [GX, FLOOR, GZ] });
  const frame: [number, number, number, number, number, number][] = [];
  for (let i = 0; i <= 8; i++) {
    const x = x0 + (i * GW) / 8;
    frame.push([x, FLOOR, z1 + 0.04, 0.24, EAVE - FLOOR, 0.1], [x, FLOOR, z0 - 0.04, 0.24, EAVE - FLOOR, 0.1]);
  }
  for (const z of [z0 + GD / 3, z1 - GD / 3]) frame.push([x0 - 0.04, FLOOR, z, 0.1, EAVE - FLOOR, 0.24], [x0 + GW + 0.04, FLOOR, z, 0.1, EAVE - FLOOR, 0.24]);
  frame.push([GX, EAVE - 0.3, z1 + 0.06, GW + 0.3, 0.3, 0.14], [GX, EAVE - 0.3, z0 - 0.06, GW + 0.3, 0.3, 0.14]);
  frame.push([GX, FLOOR + 1.2, z1 + 0.05, GW, 0.14, 0.1], [GX, FLOOR + 1.2, z0 - 0.05, GW, 0.14, 0.1]);
  boxes(b, frame, timber);
  // plank doors, two to the street and two to the quay, and small barred vents high up
  for (const [z, f] of [[z1, '+z'], [z0, '-z']] as const) {
    for (const x of [GX - 5.5, GX + 5.5]) {
      b.panel(1.6, 2.1, tint(timber, -0.1), { at: [x, FLOOR, z], facing: f, depth: 0.12 });
    }
    for (let i = 0; i < 8; i++) {
      const x = x0 + ((i + 0.5) * GW) / 8;
      if (Math.abs(x - (GX - 5.5)) < 1 || Math.abs(x - (GX + 5.5)) < 1) continue;
      b.lattice(0.9, 0.45, timber, { at: [x, EAVE - 0.95, z], facing: f, pattern: 'bars', cells: [5, 1], backing: P.windowDark });
    }
  }
  // ramps of planks up to the doors, porters' ramps on both sides
  for (const s of [-1, 1]) {
    const zd = s > 0 ? z1 + 0.3 : z0 - 0.3;
    for (const x of [GX - 5.5, GX + 5.5]) {
      b.beam([x, FLOOR - 0.05, zd], [x, 0.05, zd + s * 3.2], 1.5, 0.1, tint(timber, 0.08));
    }
  }
  // a low-pitched tiled roof with deep eaves and only a first lift at the ends
  b.curvedRoof(GW, GD, 2.0, P.greyTile, {
    at: [GX, EAVE, GZ],
    form: 'xuanshan',
    ridge: 'x',
    overhang: 1.5,
    verge: 0.7,
    sag: 0.16,
    upturn: 0.35,
    sweep: 1,
    reach: 0.4,
    ridgeEnds: 'none',
    ridgeColor: P.greyTileLight,
    wall: wall,
    segs: 3,
  });
}

function weighingShed(b: Builder, timber: number): void {
  const W = 5.0;
  const D = 4.2;
  const H = 3.4;
  b.box(W + 0.6, 0.25, D + 0.6, P.jinshanGranite, { at: [SX, 0, SZ] });
  const posts: [number, number, number, number, number, number][] = [];
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) posts.push([SX + (sx * W) / 2, 0.25, SZ + (sz * D) / 2, 0.24, H - 0.25, 0.24]);
  posts.push([SX, H - 0.3, SZ + D / 2, W + 0.3, 0.3, 0.24], [SX, H - 0.3, SZ - D / 2, W + 0.3, 0.3, 0.24]);
  boxes(b, posts, timber);
  b.box(W, H - 0.55, 0.16, P.mudPlaster, { at: [SX, 0.25, SZ + D / 2 - 0.1] });
  b.curvedRoof(W, D, 1.2, P.greyTile, { at: [SX, H, SZ], form: 'xuanshan', ridge: 'x', overhang: 0.9, verge: 0.5, sag: 0.15, upturn: 0.15, sweep: 1, ridgeEnds: 'none', wall: P.mudPlaster, segs: 3 });
  // the great steelyard (gancheng) hanging from a beam: the arm, the weight, the pan of grain
  b.box(0.2, 0.2, D + 0.3, timber, { at: [SX, H - 0.5, SZ] });
  b.loose(() => {
    b.box(0.04, 0.6, 0.04, P.iron, { at: [SX, H - 1.1, SZ - 0.6] });
    b.beam([SX - 1.9, H - 1.05, SZ - 0.6], [SX + 1.3, H - 1.2, SZ - 0.6], 0.09, 0.09, P.oakDark);
    b.box(0.03, 0.9, 0.03, P.iron, { at: [SX + 1.0, H - 2.1, SZ - 0.6] });
    b.cyl(0.14, 0.25, P.iron, { at: [SX + 1.0, H - 2.35, SZ - 0.6], segs: 6 });
    b.box(0.03, 1.1, 0.03, P.iron, { at: [SX - 1.6, H - 2.15, SZ - 0.6] });
    b.cyl(0.5, 0.35, mix(P.bamboo, P.reed, 0.5), { at: [SX - 1.6, H - 2.5, SZ - 0.6], segs: 8, rTop: 0.55 });
  });
  // the clerk's table
  b.loose(() => {
    b.box(1.4, 0.75, 0.7, timber, { at: [SX + 1.4, 0.25, SZ + 1.1] });
    b.box(0.5, 0.04, 0.35, P.paperWindow, { at: [SX + 1.4, 1.0, SZ + 1.1] });
  });
}

export const canalWharf: BuildingDef = {
  id: 'canal-wharf',
  name: 'Grand Canal wharf and granary',
  style: 'Sui and early Tang',
  date: 'c. 610',
  summary:
    'In 610 the Sui emperor Yang had the Jiangnan Canal cut from Jingkou (Zhenjiang) on the Yangtze to Yuhang (Hangzhou), the last link of the Grand Canal that tied the rice lands of the south to the capitals of the north; the histories give it as more than 800 li long and more than ten zhang (some 30 m) wide. ' +
    'The towns on it became ports. The tax grain came in by boat, was weighed, stored and sent north again in convoys. ' +
    'Here a stone quay with steps down to the water serves a long granary raised on posts, to keep the grain dry and away from rats in the wet south, under a low tiled roof with deep eaves. ' +
    'Nothing of a Sui wharf stands: the granary follows the raised granaries of southern tomb models; the great state granaries of the Sui and Tang at Luoyang were pits dug in the dry northern loess.',
  materials: ['stone', 'China fir', 'mud plaster', 'grey clay tiles', 'bamboo baskets'],
  modelledOn:
    'Generic. The raised granary follows the pottery granary models of southern tombs and the pile-built tradition of the lower Yangtze; the Sui and Tang granary pits excavated at Luoyang (Huiluo and Hanjia granaries) show the state grain system, though not this kind of building',
  influences: ['grand-canal'],
  lookFor: [
    { label: 'Stone quay', note: 'The canal bank faced in stone, with flights of steps down to the water so that porters can load at any level of the canal.', at: [-11.5, -0.4, CANAL.face - 0.8] },
    { label: 'Raised granary', note: 'The floor stands on posts a metre and a half above the damp ground, with small barred vents under the eaves to air the grain.', at: [GX - GW / 2 + 0.2, 1.0, GZ + GD / 2 + 0.2] },
    { label: 'Deep eaves, low roof', note: 'The roof of the Sui and Tang: a low pitch, a slight sag in the slope and eaves reaching far out over the walls.', at: [GX + 5, EAVE + 1.2, GZ + GD / 2 + 0.4] },
    { label: 'Steelyard', note: 'In the weighing shed every load is weighed on a great steelyard (gancheng), a long arm hung off-centre with a sliding weight, before the tax grain goes into store.', at: [SX - 0.4, 2.3, SZ - 0.6] },
    { label: 'Grain boats', note: 'Flat-bottomed wooden boats, rowed with a long stern oar (yuloh) or sailed, carried the tax grain north in convoys.', at: [-2, 0.4, -8.6] },
  ],
  build(b) {
    const timber = b.pick([mix(P.tungOilWood, P.lacquerRed, 0.25), P.tungOilWood]);
    const wall = b.pick([P.mudPlaster, tint(P.mudPlaster, 0.05)]);

    canalQuay(b, QUAY_STONE);
    quaySteps(b, -11.0, -1, QUAY_STONE);
    quaySteps(b, 9.0, 1, QUAY_STONE);
    bollards(b, BOLLARDS, QUAY_STONE);

    // the yard of beaten earth between the quay and the street
    b.box(HX * 2, 0.03, CANAL.edge * -1 + 11.6, mix(P.earth, P.gravel, 0.35), { at: [0, 0, (CANAL.edge + 11.6) / 2], jitter: false });

    granary(b, timber, wall);
    weighingShed(b, timber);
    b.collider(GW + 1, GD + 1, { at: [GX, 0, GZ] });
    b.collider(5.6, 4.8, { at: [SX, 0, SZ] });

    // sacks of grain and baskets stacked by the quay and the granary doors
    const sack = mix(P.reed, P.mudPlaster, 0.4);
    const pile: [number, number, number, number, number, number][] = [];
    for (let i = 0; i < 5; i++) pile.push([-3.5 + i * 0.75, 0.03, -3.0, 0.65, 0.45, 0.9]);
    for (let i = 0; i < 4; i++) pile.push([-3.1 + i * 0.75, 0.48, -3.0, 0.65, 0.42, 0.9]);
    for (let i = 0; i < 3; i++) pile.push([7.0 + i * 0.75, 0.03, -2.9, 0.65, 0.45, 0.9]);
    for (let i = 0; i < 4; i++) pile.push([GX + 5.5 + (i - 1.5) * 0.75, 0.03, GZ + GD / 2 + 4.0, 0.65, 0.45, 0.9]);
    b.loose(() => { boxes(b, pile, sack); });

    // the boats: one loaded beside the quay with a gangplank, one with a mast waiting further out
    canalBoat(b, [-2, -8.6], 15, 3.6, { load: sack, loadH: 0.8, cabin: mix(P.bamboo, P.reed, 0.6) });
    b.loose(() => { b.beam([-0.5, 0.05, CANAL.face + 0.4], [-0.5, CANAL.water + 0.5, -7.2], 0.6, 0.06, tint(timber, 0.1)); });
    canalBoat(b, [11.2, -10.2], 12.5, 3.0, { mast: true, cabin: mix(P.bamboo, P.reed, 0.6), load: sack, loadH: 0.5 });

    // porters with carrying poles
    for (const [x, z] of [[-0.4, -4.6], [-2.6, -2.2], [GX + 5.5, GZ + GD / 2 + 2.5], [6.4, -4.0]] as const) {
      b.figure({ at: [x, 0.03, z], color: mix(P.doorBlue, P.mudPlaster, 0.5) });
    }
    b.figure({ at: [SX + 1.4, 0.25, SZ + 1.8], color: mix(P.lacquerBrown, P.mudPlaster, 0.3) });
    b.tree(9, { kind: 'round', at: [16.5, 0, 8.5] });
    b.tree(7, { kind: 'round', at: [-18, 0, 8] });
  },
};
