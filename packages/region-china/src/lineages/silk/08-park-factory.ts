import { P, car, lamp, linspace, tint, type Builder, type BuildingDef } from '@ah/kit';
import { flagpoles, lorry, strokes } from './shared';

/*
 * A standard factory in the industrial park, about 1998 (stands alone, 60 × 40): a steel portal-frame
 * shed about 42 × 24, clad in grey and blue profiled sheet under a shallow blue roof with a ridge
 * ventilator; a two-storey office of blue glass in a white tile frame across the front; loading docks
 * with roller shutters and a canopy on the east side, box lorries backed up to them; a car park on the
 * west; a lawn with three flagpoles; a railing along the road with a sliding gate and a guard booth.
 */

// the shed
const SX0 = -26, SX1 = 16, SZ0 = -18.5, SZ1 = 5.5, EAVES = 8.0, RISE = 1.25;
const SW = SX1 - SX0, SD = SZ1 - SZ0, SXC = (SX0 + SX1) / 2, SZC = (SZ0 + SZ1) / 2;
// the office across the front of the shed
const OX0 = -12, OX1 = 10, OZ0 = SZ1, OZ1 = 12.5, OFL = 3.9;
const OW = OX1 - OX0, OD = OZ1 - OZ0, OXC = (OX0 + OX1) / 2, OZC = (OZ0 + OZ1) / 2;
// the road front
const FZ = 19.4;

/** A roller shutter in a steel frame on the +X wall, `w` wide, its bottom at `y`. */
function shutter(b: Builder, z: number, y: number, w: number, h: number): void {
  b.panel(w + 0.3, h + 0.25, tint(P.steel, -0.2), { at: [SX1, y, z], facing: '+x', depth: 0.05 });
  b.panel(w, h, P.aluminium, { at: [SX1, y, z], facing: '+x', depth: 0.08 });
  for (const yy of linspace(5, y + h * 0.2, y + h * 0.85)) b.panel(w, 0.04, tint(P.aluminium, -0.12), { at: [SX1, yy, z], facing: '+x', depth: 0.1 });
}

export const parkFactory: BuildingDef = {
  id: 'park-factory',
  name: 'Industrial park factory',
  style: 'Late twentieth-century industrial: the “standard factory”',
  date: 'c. 1998',
  summary:
    'In 1994 China and Singapore agreed to build an industrial park east of Suzhou, laid out on Singapore’s model with the roads, power, water and drains put in before the factories came, and every town in Jiangnan soon had a development zone of its own. ' +
    'Their “standard factories” were sheds of a steel portal frame clad in profiled steel sheet, put up in a few months, with a shallow roof of blue sheet that became the colour of the zones seen from the air; a two-storey office of reflective glass at the front for managers and visitors, loading docks at the side, a car park and three flags by the door. ' +
    'In the later 1990s many of the old state silk mills were closed or sold, and the trade went on in firms like this one, often joint ventures or private, making yarn, fabric and finished clothes for export.',
  materials: ['steel portal frame', 'profiled steel sheet', 'blue reflective glass', 'white ceramic tile', 'concrete', 'tarmac'],
  modelledOn: 'Generic: the standard factories of the China–Singapore Suzhou Industrial Park and the development zones of Jiangnan in the 1990s',
  influences: ['industrial-park'],
  lookFor: [
    { label: 'Blue steel roof', note: 'A shallow roof of blue profiled sheet on a steel portal frame, with a ventilator along the ridge: the roof of every development zone.', at: [SXC, EAVES + RISE + 0.6, SZC] },
    { label: 'Glass office', note: 'Two storeys of blue reflective glass in a frame of white tile, the face the firm shows to the road.', at: [OXC + 5, 4.5, OZ1] },
    { label: 'Loading docks', note: 'Raised docks under a canopy with roller shutters, box lorries backed up to them to take the yarn and cloth away to the port.', at: [SX1 + 2.6, 3.2, -6] },
    { label: 'Three flags', note: 'The national flag in the middle, the flags of the province or the park and of the firm (or a foreign partner) either side.', at: [0, 10, 16.4] },
    { label: 'Gate and guard booth', note: 'A motorised sliding gate on the road and a guard in a booth, checking lorries in and out.', at: [25.6, 2.2, 17] },
  ],
  build(b) {
    const greySheet = 0xd5d9dc;
    const blueSheet = tint(P.steelRoofBlue, 0.05);
    const trim = P.cladWhite;
    const tile = P.tileWhite;

    // ---- the ground: lawn, tarmac yards, the car park
    b.box(60, 0.04, 40, P.grass, { at: [0, 0, 0], jitter: false });
    b.box(60, 0.05, 1.2, P.concrete, { at: [0, 0, FZ + 0.0], jitter: false }); // the footway along the road
    b.box(14, 0.06, 38.6, P.tarmac, { at: [23, 0, -0.5], jitter: false }); // the lorry yard on the east
    b.box(SW + 3, 0.06, 2.4, P.tarmac, { at: [SXC - 1.5 + 0.0, 0, SZ0 - 0.8], jitter: false }); // round the back
    b.box(16.5, 0.06, 12, P.tarmac, { at: [-20.75, 0, 12.9], jitter: false }); // the car park
    for (const x of linspace(7, -28.4, -13.2)) {
      b.box(0.1, 0.02, 4.4, P.white, { at: [x, 0.06, 9.4], jitter: false });
      b.box(0.1, 0.02, 4.4, P.white, { at: [x, 0.06, 16.4], jitter: false });
    }
    b.box(13, 0.06, 2.0, P.paving, { at: [OXC + 3, 0, OZ1 + 1.0], jitter: false }); // the forecourt
    b.box(3.6, 0.06, 4.8, P.paving, { at: [4.0, 0, 16.4], jitter: false }); // the path to the road

    // ---- the shed: a dado, grey sheet, a blue band under the eaves, the blue roof
    b.box(SW, 1.2, SD, P.concreteWhite, { at: [SXC, 0, SZC] });
    b.box(SW - 0.04, 4.0, SD - 0.04, greySheet, { at: [SXC, 1.2, SZC] });
    b.box(SW - 0.04, EAVES - 5.2, SD - 0.04, blueSheet, { at: [SXC, 5.2, SZC] });
    b.box(SW + 0.1, 0.18, SD + 0.1, trim, { at: [SXC, 5.15, SZC] }); // the flashing between the two
    b.gable(SW, SD, RISE, P.steelRoofBlue, { at: [SXC, EAVES, SZC], ridge: 'x', overhang: 0.45, wall: blueSheet, thick: 0.12 });
    b.box(SW + 0.2, 0.25, 0.25, trim, { at: [SXC, EAVES - 0.2, SZ1 + 0.45] }); // gutters
    b.box(SW + 0.2, 0.25, 0.25, trim, { at: [SXC, EAVES - 0.2, SZ0 - 0.45] });
    b.sym((s) => b.box(0.2, EAVES, 0.2, trim, { at: [s > 0 ? SX1 + 0.02 : SX0 - 0.02, 0, SZ1 + 0.02] }));
    b.sym((s) => b.box(0.2, EAVES, 0.2, trim, { at: [s > 0 ? SX1 + 0.02 : SX0 - 0.02, 0, SZ0 - 0.02] }));
    // the ridge ventilator and three strips of roof lights each side
    b.box(SW - 8, 0.55, 1.0, tint(P.steelRoofBlue, -0.06), { at: [SXC, EAVES + RISE - 0.05, SZC] });
    b.gable(SW - 7.6, 1.6, 0.35, tint(P.steelRoofBlue, 0.04), { at: [SXC, EAVES + RISE + 0.5, SZC], ridge: 'x' });
    const onRoof = (d: number): number => EAVES + RISE * (1 - d / (SD / 2)) + 0.17;
    for (const s of [1, -1]) {
      for (const x of [SXC - 12, SXC, SXC + 12]) {
        b.beam([x, onRoof(SD / 2 - 1.5), SZC + s * (SD / 2 - 1.5)], [x, onRoof(1.8), SZC + s * 1.8], 5.0, 0.05, P.glass, { mat: 'glass', jitter: false });
      }
    }
    // downpipes on the long sides
    for (const x of linspace(6, SX0 + 3, SX1 - 3)) {
      b.box(0.14, EAVES - 0.2, 0.14, trim, { at: [x, 0, SZ0 - 0.12] });
      if (x < OX0 - 0.5 || x > OX1 + 0.5) b.box(0.14, EAVES - 0.2, 0.14, trim, { at: [x, 0, SZ1 + 0.12] });
    }
    // ribbon windows of translucent glass in the grey sheet
    const ribbon = (x0: number, x1: number, z: number, facing: '+z' | '-z'): void => {
      b.panel(x1 - x0, 1.3, P.glass, { at: [(x0 + x1) / 2, 2.6, z], facing, mat: 'glass' });
      b.panel(x1 - x0 + 0.2, 0.12, trim, { at: [(x0 + x1) / 2, 2.5, z], facing, depth: 0.1 });
    };
    ribbon(SX0 + 1.5, OX0 - 1.0, SZ1, '+z');
    ribbon(OX1 + 1.0, SX1 - 1.5, SZ1, '+z');
    ribbon(SX0 + 1.5, SX1 - 1.5, SZ0, '-z');
    b.panel(SD - 3, 1.3, P.glass, { at: [SX0, 2.6, SZC], facing: '-x', mat: 'glass' });
    b.panel(2.0, 3.2, tint(P.steel, -0.2), { at: [SX0, 0, SZC + 6], facing: '-x' }); // a fire door
    // the firm's name on the blue band, west of the office
    b.box(11, 1.6, 0.08, P.white, { at: [SX0 + 7.2, 6.0, SZ1 + 0.06] });
    strokes(b, 10, 1.2, P.steelRoofBlue, { at: [SX0 + 7.2, 6.2, SZ1 + 0.12], n: 6, weight: 0.18 });

    // ---- the loading docks on the east side under a canopy
    b.box(3.2, 1.2, 15.6, P.concrete, { at: [SX1 + 1.6, 0, -6.2] });
    b.box(3.3, 0.12, 15.7, P.concreteDark, { at: [SX1 + 1.6, 1.15, -6.2] });
    for (const z of [-11.4, -6.2, -1.0]) {
      shutter(b, z, 1.2, 3.6, 3.8);
      b.box(0.2, 0.6, 3.4, 0x1d1d1f, { at: [SX1 + 3.25, 0.4, z] }); // the bumpers
    }
    b.stairs(1.2, 1.2, 1.9, 6, P.concrete, { at: [SX1 + 1.6, 0, 2.6] });
    b.box(5.4, 0.22, 17, P.cladWhite, { at: [SX1 + 2.7, 5.8, -6.0] });
    for (const z of [-14, -6, 2]) b.beam([SX1, 7.4, z], [SX1 + 5.0, 6.02, z], 0.08, 0.08, tint(P.steel, -0.25)); // the hangers
    for (const z of [-13.8, -8.6, -3.4]) b.light([SX1 + 3, 5.4, z], 8, 0xf2f6ff);
    // box lorries backed up to two of the bays
    lorry(b, 'cabover', P.white, [SX1 + 7.7, 0, -11.4], Math.PI / 2, P.cladWhite);
    lorry(b, 'cabover', 0x2f6b8f, [SX1 + 7.7, 0, -1.0], Math.PI / 2, tint(P.cladWhite, -0.04));
    b.loose(() => {
      for (let k = 0; k < 4; k++) b.box(1.1, 0.14, 1.1, P.tungOilWood, { at: [SX1 + 1.0, 1.2 + k * 0.15, -8.6 + (k % 2) * 0.1] }); // pallets
      b.box(1.0, 1.0, 1.0, 0xb08a5a, { at: [SX1 + 1.0, 1.8, -8.6] });
    });

    // ---- the office: two storeys of blue glass in a frame of white tile
    b.box(OW, 0.35, OD + 0.6, tile, { at: [OXC, 0, OZC + 0.3] });
    b.box(OW - 0.6, OFL * 2, OD - 0.6, P.glassBlue, { at: [OXC, 0.35, OZC], mat: 'glass' });
    for (const z of [OZ0 + 0.45, OZ1 - 0.45]) b.sym((s) => b.box(0.9, OFL * 2, 0.9, tile, { at: [OXC + s * (OW / 2 - 0.45), 0.35, z] }));
    b.box(OW, 0.45, OD, tile, { at: [OXC, OFL + 0.1, OZC] });
    b.box(OW, 1.3, OD, tile, { at: [OXC, OFL * 2 + 0.35, OZC] }); // the parapet
    for (const x of linspace(9, OX0 + 0.9, OX1 - 0.9).slice(1, -1)) {
      b.box(0.1, OFL * 2, 0.1, tile, { at: [x, 0.35, OZ1 - 0.3] });
    }
    for (const z of linspace(4, OZ0 + 0.3, OZ1 - 0.3).slice(1, -1)) b.sym((s) => b.box(0.1, OFL * 2, 0.1, tile, { at: [OXC + s * (OW / 2 - 0.3), 0.35, z] }));
    // the porch: a flat slab on two round columns over the doors, the name on the parapet
    const DX = OXC + 5;
    b.box(6.4, 0.4, 3.4, tile, { at: [DX, 3.6, OZ1 + 1.5] });
    b.sym((s) => b.cyl(0.18, 3.6, P.stainless, { at: [DX + s * 2.8, 0, OZ1 + 2.9], segs: 8 }));
    b.panel(3.0, 2.6, P.glassDark, { at: [DX, 0.35, OZ1 - 0.3], facing: '+z', mat: 'glass' });
    b.box(4.6, 0.02, 2.4, P.stainless, { at: [DX, 4.0, OZ1 + 1.5], glow: true, jitter: false });
    b.light([DX, 3.2, OZ1 + 1.5], 7, 0xfff1d8);
    b.box(9.0, 0.9, 0.06, P.steelRoofBlue, { at: [OXC - 4, OFL * 2 + 0.55, OZ1 + 0.04] });
    strokes(b, 8.2, 0.65, P.white, { at: [OXC - 4, OFL * 2 + 0.67, OZ1 + 0.09], n: 5, weight: 0.12 });

    // ---- the lawn and the flags
    flagpoles(b, [0, 0, 16.4], [0x1f5fa8, P.sloganRed, 0x2f8f6a], 11);
    for (const [x, z] of [[-10.4, 16.6], [-7, 17.9], [13.6, 15.2], [11.2, 17.9], [-10.5, 6.6]] as [number, number][]) b.tree(b.range(5.5, 7), { at: [x, 0, z], kind: 'round' });
    for (const x of linspace(9, -11, 2)) b.tree(1.0, { at: [x, 0, OZ1 + 3.6], kind: 'bush' });
    for (const x of [-28.6, -12.4]) for (const z of [9.0, 16.8]) lamp(b, 'modern', [x, 0, z], x < -20 ? Math.PI / 2 : -Math.PI / 2);

    // ---- the car park: managers' and visitors' cars
    const cars = [P.white, 0x1d1d1f, P.steel, P.white, 0x8a2a2a, 0x2a3a5a, P.white, P.aluminium];
    const bays = linspace(6, -27.1, -14.5);
    for (const [i, x] of bays.entries()) {
      if (i !== 2) car(b, 'modern', cars[i], [x, 0, 9.6], Math.PI);
      if (i % 3 !== 1) car(b, 'modern', cars[(i + 3) % cars.length], [x, 0, 16.2], 0);
    }

    // ---- the railing on the road, the sliding gate and the guard booth
    const rail = (x0: number, x1: number): void => {
      const xc = (x0 + x1) / 2, w = x1 - x0;
      b.box(w, 0.5, 0.3, P.concreteWhite, { at: [xc, 0, FZ - 0.9] });
      b.box(w, 0.06, 0.06, P.castIron, { at: [xc, 1.75, FZ - 0.9] });
      for (const x of linspace(Math.max(2, Math.round(w / 1.4)), x0 + 0.3, x1 - 0.3)) b.box(0.04, 1.3, 0.04, P.castIron, { at: [x, 0.5, FZ - 0.9], jitter: false });
      for (const x of linspace(Math.max(2, Math.round(w / 6)), x0, x1)) b.box(0.45, 2.0, 0.45, P.concreteWhite, { at: [x, 0, FZ - 0.9] });
    };
    rail(-30, 1.6);
    rail(6.4, 17.0);
    rail(26.6, 30);
    // a wire fence round the other three sides
    const wire = (x0: number, z0: number, x1: number, z1: number): void => {
      const L = Math.hypot(x1 - x0, z1 - z0);
      b.beam([x0, 1.8, z0], [x1, 1.8, z1], 0.04, 0.04, P.castIron);
      b.beam([x0, 0.3, z0], [x1, 0.3, z1], 0.04, 0.04, P.castIron);
      for (let i = 0; i <= Math.round(L / 5); i++) {
        const t = i / Math.round(L / 5);
        b.box(0.08, 1.9, 0.08, tint(P.doorGreen, -0.1), { at: [x0 + (x1 - x0) * t, 0, z0 + (z1 - z0) * t], jitter: false });
      }
    };
    wire(-29.7, FZ - 0.9, -29.7, -19.7);
    wire(-29.7, -19.7, 29.7, -19.7);
    wire(29.7, -19.7, 29.7, FZ - 0.9);
    // the sliding gate, slid half open, and its track
    b.box(9.6, 0.04, 0.2, P.steel, { at: [21.8, 0.04, FZ - 0.9], jitter: false });
    b.box(4.8, 0.14, 0.12, P.stainless, { at: [24.2, 0.15, FZ - 1.2] });
    b.box(4.8, 0.1, 0.1, P.stainless, { at: [24.2, 1.55, FZ - 1.2] });
    for (const x of linspace(9, 21.9, 26.5)) b.box(0.05, 1.4, 0.05, P.stainless, { at: [x, 0.15, FZ - 1.2], jitter: false });
    // the booth: a white box, glazed all round, a flat overhanging roof
    const BX = 28.0, BZ = 15.8;
    b.box(2.6, 2.6, 2.6, P.cladWhite, { at: [BX, 0, BZ] });
    b.box(3.2, 0.25, 3.2, P.steelRoofBlue, { at: [BX, 2.6, BZ] });
    b.panel(2.2, 1.1, P.glass, { at: [BX, 1.1, BZ + 1.3], facing: '+z', mat: 'glass' });
    b.panel(2.2, 1.1, P.glass, { at: [BX - 1.3, 1.1, BZ], facing: '-x', mat: 'glass' });
    b.panel(0.9, 2.1, P.cladGrey, { at: [BX + 1.3, 0, BZ], facing: '+x' });
    b.box(0.2, 1.0, 0.2, 0xd8c040, { at: [BX - 1.6, 0, BZ + 2.6] }); // the barrier post and arm
    b.box(4.0, 0.08, 0.08, P.white, { at: [BX - 3.6, 0.95, BZ + 2.6] });
    b.light([BX, 2.4, BZ + 1.8], 6, 0xfff1d8);

    b.collider(SW, SD, { at: [SXC, 0, SZC] });
    b.collider(OW, OD, { at: [OXC, 0, OZC] });
    b.collider(3.2, 15.6, { at: [SX1 + 1.6, 0, -6.2] });
    b.collider(2.6, 2.6, { at: [BX, 0, BZ] });
    b.collider(31.6, 0.3, { at: [-14.2, 0, FZ - 0.9] });
    b.collider(10.6, 0.3, { at: [11.7, 0, FZ - 0.9] });
  },
};
