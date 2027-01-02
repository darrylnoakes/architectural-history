import { P, bays, mix, tint, type Builder, type BuildingDef } from '@ah/kit';
import { CREEK, boat, creek, field, flats, landing, mulberryRow, paddies, patch, pig, strawStack } from './shared';

/*
 * The farmer's new house of the early 1980s in southern Jiangsu, on the farm plot. The two-storey
 * block of three bays faces south over a cement threshing yard; the kitchen with its straw-burning
 * stove is a single-storey annex on the east, the pigsty on the west. Behind are the vegetable plot
 * and the creek with a ferro-cement boat; the household's contracted fields are to the east.
 */

const X = -4.4;
const Z = -1.2;
const XS = bays([3.4, 4.0, 3.4]);
const W = XS[3] - XS[0];
const D = 7.6;
const F1 = 3.3; // first-floor level
const TOP = 6.4; // roof slab
const PAR = 0.8; // parapet
const BAL = 1.3; // balcony depth

const FZ = Z + D / 2;
const BZ = Z - D / 2;

const RENDER = mix(P.cementRender, P.jinshanGranite, 0.35); // the grey granite-chip render of the front
const STEEL = mix(P.doorGreen, P.concreteWhite, 0.4); // steel window frames, painted green

/** A walking tractor (the two-wheeled hand tractor) hitched to its trailer, facing local +Z. */
function handTractor(b: Builder, at: [number, number, number], rotY: number): void {
  return b.loose(() => {
    const red = 0x9c3a30;
    b.group({ at, rotY }, () => {
      // the engine unit on its two big wheels, the long handlebars reaching back over the trailer
      b.box(0.55, 0.5, 0.9, red, { at: [0, 0.45, 1.5] });
      b.box(0.5, 0.3, 0.3, tint(red, -0.1), { at: [0, 0.95, 1.35] });
      b.cyl(0.07, 0.4, P.castIron, { at: [0.15, 0.95, 1.7], segs: 6 });
      b.box(0.3, 0.32, 0.3, 0x2a2a2a, { at: [0, 0.6, 2.05] });
      b.sym((s) => b.log(0.36, 0.16, 0x2a2a2a, { at: [s * 0.45, 0, 1.4], segs: 10 }));
      b.sym((s) => b.beam([s * 0.12, 0.9, 1.1], [s * 0.35, 1.25, 0.2], 0.04, 0.04, P.castIron));
      // the trailer
      b.box(1.5, 0.08, 2.4, P.steel, { at: [0, 0.55, -0.8] });
      for (const z of [0.4, -2.0]) b.box(1.5, 0.4, 0.05, tint(red, 0.05), { at: [0, 0.63, z] });
      b.sym((s) => b.box(0.05, 0.4, 2.4, tint(red, 0.05), { at: [s * 0.75, 0.63, -0.8] }));
      b.sym((s) => b.log(0.3, 0.14, 0x2a2a2a, { at: [s * 0.82, 0, -1.1], segs: 10 }));
      b.beam([0, 0.5, 0.4], [0, 0.45, 1.05], 0.08, 0.08, P.castIron);
      // a load of sacks of grain
      for (const [x, z] of [[-0.4, -0.3], [0.35, -0.4], [-0.3, -1.3], [0.4, -1.4]] as const) b.box(0.5, 0.32, 0.75, 0xd8ceb0, { at: [x, 0.63, z] });
    });
    b.collider(1.8, 4.0, { at: [at[0] + Math.sin(rotY) * 0.4, 0, at[2] + Math.cos(rotY) * 0.4], rotY });
  });
}

/** A bicycle standing on its stand, along local X. */
function bicycle(b: Builder, at: [number, number, number], rotY: number): void {
  return b.loose(() => {
    const black = 0x24262a;
    b.group({ at, rotY }, () => {
      for (const x of [-0.55, 0.55]) b.cyl(0.34, 0.03, black, { at: [x, 0.34, 0], rot: [Math.PI / 2, 0, 0], segs: 10 });
      b.beam([-0.55, 0.36, 0], [0.0, 0.8, 0], 0.04, 0.04, black);
      b.beam([0.0, 0.8, 0], [0.5, 0.85, 0], 0.04, 0.04, black);
      b.beam([0.0, 0.8, 0], [-0.05, 0.35, 0], 0.04, 0.04, black);
      b.beam([0.55, 0.36, 0], [0.5, 1.0, 0], 0.04, 0.04, black);
      b.box(0.08, 0.03, 0.5, black, { at: [0.5, 1.0, 0] });
      b.box(0.22, 0.05, 0.1, 0x3a3030, { at: [-0.05, 0.86, 0] });
      b.box(0.4, 0.03, 0.18, black, { at: [-0.45, 0.72, 0] });
    });
  });
}

export const newFarmhouse: BuildingDef = {
  id: 'new-farmhouse',
  name: 'Farmer’s new house',
  style: 'Reform era, southern Jiangsu',
  date: 'c. 1984',
  summary:
    'From 1978 the land was contracted back to households, and in southern Jiangsu by 1983; with the money from their own harvests and from wages in the new township factories, families pulled down their old tiled cottages and built again. ' +
    'The new house is the old plan in new materials: three bays with the main room in the middle, but two storeys of brick with floors and a flat roof of precast concrete slabs, steel windows, and a balcony across the whole front on which to sit and hang the washing. ' +
    'The flat roof behind its parapet dries grain; the kitchen with its straw-burning stove stays in a lean-to at the side; the cement yard in front, where the family threshes and dries its own rice, is as important as the house.',
  materials: ['brick', 'precast concrete floor slabs', 'cement render with granite chips', 'lime wash', 'steel windows', 'cement yard'],
  modelledOn:
    'No particular house. The type is the two-storey flat-roofed house built in great numbers in the villages of Wuxi, Changshu and Wujiang in the first years of reform, before the tiled three-storey houses of the 1990s.',
  lookFor: [
    { label: 'Balcony across the front', note: 'The upper floor has a balcony the whole width of the house, with a balustrade of cast concrete balusters: a place to sit, dry clothes and see the neighbours.', at: [X - 3.0, F1 + 0.7, FZ + BAL] },
    { label: 'Flat roof and parapet', note: 'A roof of concrete slabs behind a low wall, used for drying grain and vegetables; the stair comes up into a small box with a door.', at: [X + 3.4, TOP + 0.5, FZ - 0.1] },
    { label: 'Steel windows', note: 'Slim steel frames painted green, with glass, replaced the timber lattice of the old houses.', at: [X + XS[0] + 1.7, 1.9, FZ + 0.1] },
    { label: 'Cement threshing yard', note: 'Each household now threshes and dries its own rice: the yard is cemented, and grain is spread on it in the sun.', at: [-1.6, 0.2, 9.6] },
    { label: 'Hand tractor', note: 'The two-wheeled walking tractor with its trailer: the farm machine of the reform years, for ploughing and for carrying loads.', at: [4.4, 1.2, 10.6] },
  ],
  build(b) {
    const lime = tint(P.whitewash, -0.02);
    const door = b.pick([tint(P.doorRed, -0.04), P.lacquerBrown, mix(P.doorBlue, P.concrete, 0.3)]);
    const concrete = tint(P.concrete, 0.04);

    // ---- the yard, the path round to the back, the vegetables behind
    patch(b, 18.6, 9.4, concrete, [-3.0, 9.0], 0.07);
    b.deck(18.6, 9.4, 0.07, { at: [-3.0, 0, 9.0] });
    patch(b, 1.6, 2.8, tint(P.earth, 0.04), [X + XS[3] + 2.0, -7.6], 0.035);
    field(b, X - 4.8, X + 3.6, BZ - 5.0, BZ - 1.0, 'ploughed');
    for (let i = 0; i < 8; i++) b.blob(0.3, tint(P.leaf, 0.08 + (i % 2) * 0.04), { at: [X - 4.2 + i * 1.05, 0.28, BZ - 2.0 - (i % 3) * 0.9], stretch: [1, 0.6, 1], detail: 0 });

    // ---- the house: brick, the front rendered, the sides and back limewashed over a cement dado
    b.box(W + 0.1, 0.45, D + 0.1, tint(P.cementRender, -0.04), { at: [X, 0, Z] });
    b.box(W, TOP - 0.45, D, lime, { at: [X, 0.45, Z] });
    b.box(W - 0.02, TOP - 0.45, 0.06, RENDER, { at: [X, 0.45, FZ] });
    b.box(W + 0.2, 0.25, D + 0.2, concrete, { at: [X, TOP, Z] });
    // the parapet round the roof, capped, and the stair-head box with its door
    const parT = 0.24;
    b.box(W + 0.2, PAR, parT, RENDER, { at: [X, TOP + 0.25, FZ + 0.1 - parT / 2] });
    b.box(W + 0.2, PAR, parT, lime, { at: [X, TOP + 0.25, BZ - 0.1 + parT / 2] });
    b.sym((s) => b.box(parT, PAR, D + 0.2 - parT * 2, lime, { at: [X + s * (W / 2 + 0.1 - parT / 2), TOP + 0.25, Z] }));
    b.box(W + 0.34, 0.1, 0.36, concrete, { at: [X, TOP + 0.25 + PAR, FZ + 0.1 - parT / 2] });
    const sx = X + XS[3] - 1.6;
    b.box(2.6, 2.4, 3.0, lime, { at: [sx, TOP + 0.25, Z - 1.6] });
    b.box(2.9, 0.15, 3.3, concrete, { at: [sx, TOP + 2.65, Z - 1.6] });
    b.panel(0.9, 2.0, door, { at: [sx - 0.3, TOP + 0.25, Z - 0.1], facing: '+z', depth: 0.06 });
    // the TV aerial on a bamboo pole lashed to the stair head
    b.cyl(0.04, 4.2, P.bamboo, { at: [sx + 1.1, TOP + 0.25, Z - 2.9], segs: 4 });
    b.box(1.4, 0.04, 0.04, P.aluminium, { at: [sx + 1.1, TOP + 4.0, Z - 2.9] });
    b.box(1.0, 0.04, 0.04, P.aluminium, { at: [sx + 1.1, TOP + 4.25, Z - 2.9] });
    b.box(0.04, 0.04, 0.9, P.aluminium, { at: [sx + 1.1, TOP + 4.12, Z - 2.9] });

    // ---- the balcony across the front of the upper floor, on the ends of the floor slab
    b.box(W + 0.2, 0.18, BAL, concrete, { at: [X, F1 - 0.18, FZ + BAL / 2] });
    const rail = mix(P.concreteWhite, P.cementRender, 0.3);
    b.box(W + 0.2, 0.1, 0.16, rail, { at: [X, F1 + 0.95, FZ + BAL - 0.08] });
    b.box(W + 0.2, 0.12, 0.16, rail, { at: [X, F1, FZ + BAL - 0.08] });
    b.sym((s) => {
      b.box(0.16, 1.05, BAL, rail, { at: [X + s * (W / 2 + 0.02), F1, FZ + BAL / 2] });
      b.box(0.24, 1.08, 0.24, rail, { at: [X + s * (W / 2 + 0.02), F1, FZ + BAL - 0.08] });
    });
    // cast concrete balusters, vase-shaped: a belly and a neck each, as flat pieces
    const bal: [number, number, number, number][] = [];
    const nb = Math.round(W / 0.26);
    for (let i = 0; i < nb; i++) {
      const x = -W / 2 + 0.2 + ((W - 0.4) * i) / (nb - 1);
      bal.push([x, 0.12, 0.08, 0.15], [x, 0.27, 0.15, 0.35], [x, 0.62, 0.07, 0.12], [x, 0.74, 0.12, 0.21]);
    }
    flats(b, bal, rail, [X, F1, FZ + BAL - 0.1], '+z', 0.06);
    flats(b, bal, rail, [X, F1, FZ + BAL - 0.06], '-z', 0.06);
    // the balcony's own little ceiling-and-drip moulding seen from the yard
    b.box(W + 0.24, 0.08, 0.1, rail, { at: [X, F1 - 0.26, FZ + BAL + 0.02] });

    // ---- the front: double doors to the main room, steel windows to the side rooms, upstairs the same
    const mid = X + (XS[1] + XS[2]) / 2;
    b.panel(1.9, 2.5, rail, { at: [mid, 0.45, FZ + 0.03], facing: '+z', depth: 0.05 });
    b.panel(1.6, 2.3, door, { at: [mid, 0.45, FZ + 0.03], facing: '+z', depth: 0.08 });
    b.panel(0.04, 2.3, tint(door, -0.15), { at: [mid, 0.45, FZ + 0.03], facing: '+z', depth: 0.1 });
    b.window(1.6, 0.4, { at: [mid, 2.85, FZ + 0.03], facing: '+z', frame: STEEL, bars: [4, 1] });
    // the New Year couplets pasted either side of the door and across its head: red paper, black strokes
    b.sym((s) => b.panel(0.3, 1.7, P.sloganRed, { at: [mid + s * 1.15, 0.75, FZ + 0.03], facing: '+z', depth: 0.03 }));
    b.panel(1.4, 0.26, P.sloganRed, { at: [mid, 2.62, FZ + 0.03], facing: '+z', depth: 0.03 });
    b.box(2.4, 0.15, 1.0, concrete, { at: [mid, 0.0, FZ + 0.5] });
    b.box(2.4, 0.15, 0.6, concrete, { at: [mid, 0.15, FZ + 0.3] });
    for (const i of [0, 2]) {
      const cx = X + (XS[i] + XS[i + 1]) / 2;
      b.window(1.8, 1.5, { at: [cx, 1.1, FZ + 0.03], facing: '+z', frame: STEEL, bars: [3, 3] });
    }
    // upstairs: a door onto the balcony in the middle, windows either side
    b.panel(1.0, 2.2, door, { at: [mid, F1, FZ + 0.03], facing: '+z', depth: 0.08 });
    b.window(0.9, 1.2, { at: [mid + 1.05, F1 + 0.8, FZ + 0.03], facing: '+z', frame: STEEL, bars: [2, 3] });
    for (const i of [0, 2]) {
      const cx = X + (XS[i] + XS[i + 1]) / 2;
      b.window(1.8, 1.5, { at: [cx, F1 + 0.6, FZ + 0.03], facing: '+z', frame: STEEL, bars: [3, 3] });
    }
    // the back and the ends: smaller windows, a back door
    for (const [y, h] of [[1.2, 1.2], [F1 + 0.7, 1.2]] as const) {
      for (const i of [0, 2]) b.window(1.4, h, { at: [X + (XS[i] + XS[i + 1]) / 2, y, BZ], facing: '-z', frame: STEEL, bars: [3, 3] });
      b.sym((s) => b.window(1.0, h, { at: [X + s * W / 2, y, Z + 1.0], facing: s > 0 ? '+x' : '-x', frame: STEEL, bars: [2, 3] }));
    }
    b.panel(1.0, 2.1, door, { at: [mid, 0.45, BZ], facing: '-z', depth: 0.06 });
    b.window(0.9, 1.2, { at: [mid, F1 + 0.7, BZ], facing: '-z', frame: STEEL, bars: [2, 3] });
    b.collider(W + 0.3, D + 0.3, { at: [X, 0, Z] });

    // ---- the kitchen annex on the east: tiled lean-to roof, the stove's brick chimney
    const kx = X + W / 2 + 2.0;
    const kz = Z - 1.4;
    b.box(4.0, 3.0, 4.8, lime, { at: [kx, 0, kz] });
    b.box(4.05, 0.5, 4.85, tint(P.cementRender, -0.04), { at: [kx, 0, kz] });
    b.curvedRoof(4.0, 4.8, 1.2, P.greyTile, { at: [kx, 3.0, kz], form: 'xuanshan', ridge: 'z', sag: 0.08, overhang: 0.4, verge: 0.25, ridgeEnds: 'none', wall: lime, segs: 2 });
    b.panel(0.9, 2.0, door, { at: [kx - 0.8, 0.3, kz + 2.4], facing: '+z', depth: 0.06 });
    b.window(1.0, 0.9, { at: [kx + 0.9, 1.3, kz + 2.4], facing: '+z', frame: STEEL, bars: [2, 2] });
    b.box(0.6, 6.2, 0.6, P.greyBrick, { at: [kx + 1.1, 0, kz - 1.6] });
    b.box(0.8, 0.14, 0.8, concrete, { at: [kx + 1.1, 6.2, kz - 1.6] });
    b.collider(4.4, 5.2, { at: [kx, 0, kz] });
    // straw for the stove stacked by the kitchen
    strawStack(b, [kx + 2.3, 0, kz + 3.4], 0.9, 2.2);

    // ---- the pigsty on the west: a low brick pen under a tiled lean-to
    const px = X - W / 2 - 2.0;
    const pz = Z - 1.0;
    b.box(3.0, 1.1, 0.24, P.greyBrick, { at: [px, 0, pz + 2.0] });
    b.box(0.24, 1.1, 4.0, P.greyBrick, { at: [px - 1.5, 0, pz] });
    b.box(3.0, 2.2, 0.24, lime, { at: [px, 0, pz - 2.0] });
    b.shed(3.4, 2.6, 0.5, P.greyTile, { at: [px, 2.0, pz - 0.9], high: '-z' });
    for (const x of [-1.3, 1.3]) b.box(0.18, 2.0, 0.18, P.greyBrick, { at: [px + x, 0, pz + 0.3] });
    pig(b, [px - 0.4, 0, pz + 0.8], 0.4, 0x2e2a28);
    pig(b, [px + 0.6, 0, pz - 0.4], 2.0, 0xe2c8b8);
    b.collider(3.2, 4.2, { at: [px, 0, pz] });

    // ---- in the yard: rice spread to dry, the hand tractor, a bicycle, washing on a bamboo pole
    b.loose(() => {
      patch(b, 7.0, 3.6, mix(P.crop, P.gold, 0.2), [-6.4, 9.6], 0.1);
      patch(b, 4.6, 2.6, mix(P.crop, P.gold, 0.15), [-2.2, 11.6], 0.1);
      b.box(0.06, 0.04, 1.4, P.oak, { at: [-2.2, 0.16, 10.0] });
    });
    handTractor(b, [4.4, 0.07, 9.6], -0.35);
    bicycle(b, [mid - 2.0, 0.07, FZ + 1.0], 0.1);
    b.loose(() => {
      for (const x of [-12.4, -8.8]) b.cyl(0.04, 2.2, P.bamboo, { at: [x, 0.07, 6.0], segs: 4 });
      b.box(3.6, 0.03, 0.03, P.bamboo, { at: [-10.6, 2.2, 6.0] });
      const cloth = [0x4a6a9a, 0xd8d4c8, 0x9a4a4a, 0x6a8a5a];
      for (let i = 0; i < 4; i++) b.box(0.6, 0.8, 0.02, cloth[i], { at: [-11.9 + i * 0.85, 1.4, 6.0] });
    });
    // the concrete ring of the well
    b.cyl(0.55, 0.7, concrete, { at: [-11.8, 0.07, 10.6], segs: 10 });
    b.cyl(0.44, 0.02, P.windowDark, { at: [-11.8, 0.77, 10.6], segs: 10, glow: false });
    // the electricity: a concrete pole by the road, the wire to the house
    b.cyl(0.11, 7.0, tint(P.concrete, -0.04), { at: [-14.6, 0, 14.0], segs: 6, rTop: 0.08 });
    b.box(0.08, 0.08, 1.0, P.castIron, { at: [-14.6, 6.8, 14.0] });
    b.beam([-14.6, 6.8, 14.0], [X - W / 2 + 0.3, TOP - 0.5, FZ], 0.02, 0.02, P.castIron, { jitter: false });

    // ---- the fields: the household's contracted paddies to the east, mulberries on the west edge
    paddies(b, [6.6, 11.5, 16.4], [-9.4, 1.6, 12.6], [
      ['green', 'flooded'],
      ['flooded', 'green'],
    ]);
    mulberryRow(b, [-15.8, -9.0], [-15.8, 3.6], 2.1, { s: 0.85 });

    // ---- the creek, the concrete steps, the ferro-cement boat
    creek(b);
    landing(b, X + XS[3] + 2.0, CREEK.z1 + 0.1, 1.4, concrete);
    boat(b, [X + XS[3] - 1.2, CREEK.water - 0.12, CREEK.z1 - 2.0], 0, 6.0, { concrete: true });
  },
};
