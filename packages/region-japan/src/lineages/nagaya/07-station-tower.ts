import { P, car, lamp, mix, tint, vendingMachine, type BuildingDef, type Facing, type Vec3 } from '@ah/kit';
import { bicycle, boxes, patch, wallRects, windows, type BoxSpec, type Rect } from './shared';

/*
 * A tower of flats by the station (stands alone, 32 × 30, road at +Z): nineteen identical floors on a
 * taller ground floor of shops, a windowless car-stacking tower beside it. One floor is drawn as a
 * few long pieces and repeated; everything of one colour is one mesh.
 */

const W = 19; // the tower's walls
const D = 15;
const CX = -4.6;
const CZ = -3.2;
const G = 4.8; // ground floor
const FH = 2.95;
const N = 19; // storeys of flats: twenty in all
const TOP = G + N * FH; // 60.85
const BAL = 1.6;
const FRONT = CZ + D / 2;

export const stationTower: BuildingDef = {
  id: 'station-tower',
  name: 'Tower by the station',
  style: 'Contemporary, market housing',
  date: 'c. 2014',
  summary:
    'A tower mansion: a mansion, in Japanese usage, is a flat in a concrete block, and these are for sale, not to let. The buyers pay for the station at the door, from which the fast train reaches Kyoto in under an hour, for the view of the lake, and for not having to clear snow or keep up a house. ' +
    'The frame is reinforced concrete standing on rubber bearings, which let the ground move under the building in an earthquake; the owners share the cost of looking after it for as long as it stands. ' +
    'Towers of this kind belong chiefly to the south of Shiga, round Kusatsu and Otsu, where the population was still growing while that of the north of the lake was falling. One this tall in an old castle town further up the line is the exception.',
  materials: ['reinforced concrete frame', 'laminated rubber bearings', 'beige and brown ceramic tile', 'glass balustrades', 'aluminium windows'],
  lookFor: [
    { label: 'Glass balconies', note: 'Each floor is the same floor repeated. The balconies run all along the front as the fire escape too, with a thin panel between neighbours that can be broken through.', at: [CX - 5.6, G + 8 * FH + 0.7, FRONT + BAL + 0.1] },
    { label: 'No futons on the rail', note: 'House rules in most towers forbid hanging bedding where it could fall or be seen, so the oldest sign of a Japanese home is missing here.', at: [CX + 5.6, G + 3 * FH + 0.8, FRONT + BAL + 0.1] },
    { label: 'Movement gap', note: 'A steel cover plate all round the foot hides the space in which the building can slide on its bearings, half a metre or so in any direction.', at: [CX - W / 2 - 1.4, 0.3, CZ + 3.0] },
    { label: 'Car-stacking tower', note: 'Cars ride up on pallets in a lift and are parked by machine, some thirty on the ground of two.', at: [12.0, 20.0, -0.8] },
    { label: 'Convenience store', note: 'It is open all night at the foot of the tower, beside a clinic: the corner shop and the doctor of several hundred people.', at: [CX - 4.6, 2.6, FRONT + 3.1] },
  ],
  influences: ['convenience-store'],
  build(b) {
    const tile = mix(P.sidingBeige, P.brickBuff, 0.3);
    const dark = b.pick([P.tileBrownMansion, mix(P.tileBrownMansion, P.cladGrey, 0.5)]);
    const pale = P.concreteWhite;
    const x0 = CX - W / 2, x1 = CX + W / 2, zb = CZ - D / 2;

    // ---- the ground: paving, the drive to the car tower, planting; the movement gap round the foot
    patch(b, -15.8, 15.8, -14.8, 14.8, P.paving, 0.03);
    patch(b, 7.6, 15.6, 3.6, 14.8, P.tarmac, 0.045);
    patch(b, x0 - 1.7, x1 + 1.7, zb - 1.7, FRONT + 3.4, P.steel, 0.06);
    patch(b, x0 - 1.25, x1 + 1.25, zb - 1.25, FRONT + 2.95, P.concreteDark, 0.1);

    // ---- the shaft: a solid core, its corners and piers faced in darker tile from the ground up
    b.box(W, TOP, D, tile, { at: [CX, 0, CZ], jitter: false });
    boxes(b, [[CX, G, zb - 0.05, 3.4, N * FH + 0.4, 0.5]], dark);
    const bays = 5;
    const bw = W / bays;
    const fins: BoxSpec[] = [];
    for (let i = 0; i <= bays; i++) {
      const x = x0 + i * bw;
      const end = i === 0 || i === bays;
      fins.push([end ? x + (i ? -0.25 : 0.25) : x, G - 0.3, FRONT + BAL / 2, end ? 0.5 : 0.1, N * FH + 0.6, BAL + (end ? 0.1 : -0.15)]);
    }
    boxes(b, [fins[0], fins[bays]], dark);
    boxes(b, fins.slice(1, bays), pale);

    // ---- one floor, nineteen times: slab edge, glass rail, the glazed wall behind, windows on the other sides
    const slabs: BoxSpec[] = [];
    const glass: Rect[] = [];
    const solid: Rect[] = [];
    const cap: BoxSpec[] = [];
    const front: Rect[] = [], back: Rect[] = [];
    const side: Record<'+x' | '-x', Rect[]> = { '+x': [], '-x': [] };
    const sideSlabs: BoxSpec[] = [];
    for (let f = 0; f < N; f++) {
      const y = G + f * FH;
      slabs.push([CX, y - 0.16, FRONT + BAL / 2, W - 0.3, 0.26, BAL]);
      cap.push([CX, y + 1.14, FRONT + BAL - 0.04, W - 0.9, 0.05, 0.07]);
      for (let i = 0; i < bays; i++) {
        const u = CX - W / 2 + (i + 0.5) * bw;
        // the end bays have tiled parapets, the middle ones glass
        if (i === 0 || i === bays - 1) solid.push([u, y + 0.1, bw - 0.1, 1.04]);
        else glass.push([u, y + 0.1, bw - 0.14, 1.04]);
        front.push([u - 0.8, y + 0.15, 1.5, 2.15], [u + 0.95, y + 0.15, 1.3, 2.15]);
      }
      // the sides: a corner balcony towards the front, two windows behind
      for (const s of ['+x', '-x'] as const) {
        const k = s === '+x' ? -1 : 1; // u runs towards the back on +x
        side[s].push([k * 4.6, y + 0.15, 2.4, 2.1], [k * 0.6, y + 0.9, 1.3, 1.2], [k * -3.9, y + 0.9, 1.3, 1.2]);
        sideSlabs.push([s === '+x' ? x1 + 0.55 : x0 - 0.55, y - 0.16, CZ + 4.6, 1.1, 1.2, 3.4]);
      }
      // the back: the galleries' windows on either side of the lift shaft
      for (const u of [-7.6, -5.2, -2.9, 2.9, 5.2, 7.6]) back.push([-CX + u, y + 1.0, 1.2, 1.1]);
    }
    boxes(b, slabs, pale, { bottom: true });
    boxes(b, sideSlabs, pale, { bottom: true });
    wallRects(b, glass, tint(P.glass, 0.03), [0, 0, FRONT + BAL], '+z', -0.04, { mat: 'glass' });
    wallRects(b, solid, tile, [0, 0, FRONT + BAL], '+z', -0.04);
    boxes(b, cap, P.aluminium);
    windows(b, [0, 0, FRONT], '+z', front, { frame: P.cladGrey, bars: [1, 1], border: 0.06 });
    windows(b, [0, 0, zb], '-z', back, { frame: P.cladGrey, bars: [1, 1], border: 0.06 });
    windows(b, [x1, 0, CZ], '+x', side['+x'], { frame: P.cladGrey, bars: [1, 1], border: 0.06 });
    windows(b, [x0, 0, CZ], '-x', side['-x'], { frame: P.cladGrey, bars: [1, 1], border: 0.06 });
    // a slit of light up the stair, at the back
    wallRects(b, Array.from({ length: N }, (_, f): Rect => [-CX, G + f * FH + 0.6, 0.5, 1.7]), P.windowDark, [0, 0, zb - 0.3], '-z', 0.03);

    // ---- the top: a parapet, the plant behind its screen, a space marked for the rescue helicopter
    b.box(W + 0.3, 1.1, D + 0.3, pale, { at: [CX, TOP - 0.1, CZ], jitter: false });
    b.box(W, 0.3, BAL + 0.1, pale, { at: [CX, TOP - 0.16, FRONT + BAL / 2], jitter: false });
    b.box(8.4, 3.2, 6.4, tile, { at: [CX - 3.6, TOP + 0.9, CZ - 3.0], jitter: false });
    boxes(b, [0, 1, 2, 3].map((k): BoxSpec => [CX - 3.6, TOP + 1.5 + k * 0.6, CZ - 3.0, 8.5, 0.16, 6.5]), P.cladGrey);
    b.cyl(3.0, 0.04, P.cladGreen, { at: [CX + 5.0, TOP + 1.0, CZ + 2.0], segs: 16, jitter: false });
    b.cyl(2.5, 0.04, P.concreteDark, { at: [CX + 5.0, TOP + 1.03, CZ + 2.0], segs: 16, jitter: false });
    b.cyl(0.05, 4.5, P.steel, { at: [CX - 6.5, TOP + 4.1, CZ - 5], segs: 5, jitter: false });
    for (const [x, y, z] of [[x0 + 0.3, TOP + 1.0, zb + 0.3], [x1 - 0.3, TOP + 1.0, FRONT - 0.3], [CX - 6.5, TOP + 8.6, CZ - 5]] as Vec3[]) b.sphere(0.2, P.neonRed, { at: [x, y + 0.1, z], segs: 6, jitter: false });

    // ---- the ground floor: shops under a deep canopy that stands forward of the tower
    const pz = FRONT + 2.6; // shop fronts
    b.box(W, G - 0.7, 2.6, pale, { at: [CX, 0, FRONT + 1.3], jitter: false });
    b.box(W + 1.0, 0.45, 5.2, pale, { at: [CX, G - 0.75, FRONT + 2.0], jitter: false });
    boxes(b, [x0 + 0.3, CX + 1.2, CX + 5.0, x1 - 0.3].map((x): BoxSpec => [x, 0, pz + 1.6, 0.5, G - 0.7, 0.5]), dark);
    // the convenience store: a wall of light under a striped band
    const sx = CX - 4.6;
    wallRects(b, [[sx, 0.25, 8.6, 2.55]], P.windowLit, [0, 0, pz], '+z', 0.02);
    wallRects(b, [-4.3, -2.6, -0.9, 0.9, 2.6, 4.3].map((u): Rect => [sx + u, 0.1, 0.09, 2.75]), P.aluminium, [0, 0, pz], '+z', 0.05);
    wallRects(b, [[sx - 3.4, 0.25, 1.5, 0.9], [sx - 1.75, 0.25, 1.5, 0.9], [sx + 3.4, 0.25, 1.5, 0.9]], P.cladBlue, [0, 0, pz], '+z', 0.04);
    b.box(9.0, 0.85, 0.3, P.white, { at: [sx, 2.9, pz + 0.15], glow: true, jitter: false });
    wallRects(b, [[sx, 3.1, 9.0, 0.16]], P.cladGreen, [0, 0, pz + 0.3], '+z', 0.02, { glow: true });
    wallRects(b, [[sx, 3.34, 9.0, 0.16]], P.cladBlue, [0, 0, pz + 0.3], '+z', 0.02, { glow: true });
    b.light([sx, 0.05, pz + 2.2], 5.5, 0xf0f4ff);
    // the residents' entrance, and the clinic with its green cross
    wallRects(b, [[CX + 3.0, 0.1, 2.9, 3.2]], P.glassDark, [0, 0, pz], '+z', 0.02, { mat: 'glass' });
    boxes(b, [[CX + 1.4, 0, pz + 0.1, 0.25, 3.7, 0.3], [CX + 4.6, 0, pz + 0.1, 0.25, 3.7, 0.3], [CX + 3.0, 3.35, pz + 0.1, 3.4, 0.35, 0.3]], dark);
    windows(b, [0, 0, pz], '+z', [[CX + 6.9, 0.2, 3.6, 2.5]], { frame: P.aluminium, bars: [3, 1] });
    b.box(3.8, 0.7, 0.2, P.white, { at: [CX + 6.9, 2.95, pz + 0.1], jitter: false });
    wallRects(b, [[CX + 5.6, 3.05, 0.16, 0.5], [CX + 5.6, 3.22, 0.5, 0.16]], P.cladGreen, [0, 0, pz + 0.2], '+z', 0.02, { glow: true });
    // back doors, bin store
    b.panel(1.6, 2.2, P.cladGrey, { at: [CX, 0.1, zb], facing: '-z' });
    b.box(5.0, 2.4, 2.4, pale, { at: [CX + 5.5, 0, zb - 1.9] });
    wallRects(b, [[-CX - 5.5, 0.1, 3.4, 2.0]], P.sidingGrey, [0, 0, zb - 3.1], '-z', 0.03);

    // ---- the car-stacking tower: blank ribbed metal, one door, a turntable before it
    const tx = 12.0, tz = -1.6, tw = 6.4, td = 7.2, th = 33;
    b.box(tw, th, td, P.sidingGrey, { at: [tx, 0, tz], jitter: false });
    b.box(tw + 0.15, 0.5, td + 0.15, P.cladGrey, { at: [tx, th, tz], jitter: false });
    for (const [f, len, at] of [['+z', tw, [tx, 0, tz + td / 2]], ['-z', tw, [tx, 0, tz - td / 2]], ['+x', td, [tx + tw / 2, 0, tz]], ['-x', td, [tx - tw / 2, 0, tz]]] as [Facing, number, Vec3][]) {
      wallRects(b, Array.from({ length: 7 }, (_, i): Rect => [-len / 2 + ((i + 1) * len) / 8, 4.2, 0.07, th - 4.4]), tint(P.sidingGrey, -0.06), at, f, 0.03);
    }
    wallRects(b, [[tx, 4.2, 1.2, th - 4.4]], dark, [0, 0, tz + td / 2], '+z', 0.05);
    wallRects(b, [[tx, 0.1, 2.9, 2.6]], P.stainless, [0, 0, tz + td / 2], '+z', 0.04);
    wallRects(b, [[tx - 2.2, 1.0, 0.45, 0.7]], P.neonRed, [0, 0, tz + td / 2], '+z', 0.05);
    b.cyl(2.5, 0.05, P.steel, { at: [tx, 0.04, tz + td / 2 + 3.2], segs: 20, jitter: false });
    car(b, 'modern', P.white, [tx, 0.06, tz + td / 2 + 3.3], Math.PI);

    // ---- the pavement: bicycles, a drinks machine, planters, lamps
    boxes(b, Array.from({ length: 6 }, (_, i): BoxSpec => [-14.4 + i * 0.8, 0, 11.8, 0.05, 0.6, 1.0]), P.stainless);
    for (let i = 0; i < 3; i++) bicycle(b, [-14.0 + i * 1.6, 0, 11.8], Math.PI / 2, [P.white, P.cladRed, P.cladBlue][i]);
    vendingMachine(b, P.white, [x0 - 0.9, 0.05, FRONT + 1.9], 0);
    for (const [x, z, h] of [[-13.2, -9.5, 5], [-14.0, -2.5, 5.5], [3.0, 12.6, 4.6], [-6.0, 13.0, 4.6], [14.2, -10.5, 5.2]]) {
      b.box(1.7, 0.4, 1.7, P.granite, { at: [x, 0, z] });
      b.tree(h, { at: [x, 0.2, z] });
    }
    lamp(b, 'modern', [6.6, 0, 14.2], Math.PI);
    b.collider(W, D + 2.6, { at: [CX, 0, CZ + 1.3] });
    b.collider(tw, td, { at: [tx, 0, tz] });
  },
};
