import { P, car, lamp, tint, type BuildingDef, type Builder } from '@ah/kit';
import { forklift, lin, lorry, meshFence, pallet } from './shared';

/*
 * A logistics warehouse by the tangenziale, c. 2006. Footprint 64 × 44 (x ±32, z ±22): the box
 * fills the back and left of the lot with its loading docks facing the lorry yard at the front, the
 * office block is built on to its right-hand end beside the staff car park, and lorries come in at
 * a guarded gate on the street at the front right.
 */

const X0 = -30; // the box
const X1 = 16;
const Z0 = -19;
const Z1 = 2;
const H = 11; // top of the parapet
const DOCK = 1.2; // floor level inside, the height of a trailer's floor
const DOCKS = lin(9, -27, 5); // dock door centres along the front

/** Horizontal joints of the sandwich panels on one face, from a to e along it. */
function joints(b: Builder, axis: 'x' | 'z', c: number, a: number, e: number, color: number) {
  for (const y of lin(7, 3.5, 9.5)) {
    if (axis === 'x') b.box(e - a, 0.05, 0.05, color, { at: [(a + e) / 2, y, c], jitter: false });
    else b.box(0.05, 0.05, e - a, color, { at: [c, y, (a + e) / 2], jitter: false });
  }
}

export const logisticsHub: BuildingDef = {
  id: 'logistics-hub',
  name: 'Logistics warehouse by the ring road',
  style: 'Contemporary industrial (steel frame and sandwich panels)',
  date: 'c. 2006',
  summary:
    'By the 2000s the biggest new sheds at the edge of town made nothing at all: they stored and sorted goods for shops and supermarkets, and later for online orders, and they were built where lorries could reach the motorway fastest, beside the tangenziale. ' +
    'The building is a vast box with hardly a window, a steel or precast frame clad in sandwich panels (two skins of steel round a core of insulating foam), with a row of loading docks whose floor stands at the height of a lorry’s trailer. ' +
    'A glazed office block with fins against the sun, a guard house at the gate and a high fence are all the architecture it is given. ' +
    'Its flat roof was later covered with solar panels, helped by the state’s Conto Energia, which for installations made between 2005 and 2013 paid a fixed tariff on solar electricity for twenty years.',
  materials: ['steel frame', 'insulated sandwich panels', 'precast concrete', 'glass', 'asphalt', 'photovoltaic panels'],
  lookFor: [
    { label: 'Loading docks', note: 'Each door is raised to the height of a trailer floor, with a hinged steel plate to bridge the gap and a rubber seal to close round the lorry.', at: [-15, 4.6, 2.9] },
    { label: 'Articulated lorries', note: 'A tractor unit pulls a box semi-trailer 13.6 metres long; backed up to a dock, its load is driven straight out on pallets by forklift.', at: [-11, 4.4, 11] },
    { label: 'Photovoltaic roof', note: 'Rows of solar panels turn the flat roof into a small power station, selling electricity to the grid.', at: [-19, 11.2, -13] },
    { label: 'Office with sun fins', note: 'The only glazed part of the building: offices behind upright aluminium fins that cut out the low sun.', at: [22.6, 6.5, 2.6] },
    { label: 'Sprinkler tank', note: 'A steel tank holds the water for the fire sprinklers under the roof, with a pump house beside it.', at: [25, 9.4, -13.4] },
  ],
  influences: [],
  build(b) {
    const clad = b.pick([tint(P.aluminium, 0.03), P.cladWhite, tint(P.concrete, 0.12)]);
    const band = b.pick([P.cladGrey, P.cladBlue, tint(P.cladGrey, -0.1)]);
    const conc = P.concrete;
    const line = tint(clad, -0.12);
    const cx = (X0 + X1) / 2;
    const cz = (Z0 + Z1) / 2;
    const W = X1 - X0;
    const D = Z1 - Z0;

    b.box(64, 0.04, 44, P.tarmac, { at: [0, 0, 0], jitter: false });

    // ---- the box: a precast base, sandwich panels above, a coloured band at the parapet
    b.box(W, H - 0.6, D, clad, { at: [cx, 0, cz] });
    b.box(W + 0.12, 2.5, D + 0.12, conc, { at: [cx, 0, cz] });
    b.box(W + 0.16, 1.1, 0.3, band, { at: [cx, H - 1.1, Z1 - 0.07] });
    b.box(W + 0.16, 1.1, 0.3, band, { at: [cx, H - 1.1, Z0 + 0.07] });
    b.box(0.3, 1.1, D - 0.4, band, { at: [X0 + 0.07, H - 1.1, cz] });
    b.box(0.3, 1.1, D - 0.4, band, { at: [X1 - 0.07, H - 1.1, cz] });
    b.box(W - 0.4, 0.02, D - 0.4, tint(P.concrete, 0.08), { at: [cx, H - 0.6, cz], jitter: false }); // roof membrane
    joints(b, 'x', Z1 + 0.03, X0, X1, line);
    joints(b, 'x', Z0 - 0.03, X0, X1, line);
    joints(b, 'z', X0 - 0.03, Z0, Z1, line);
    joints(b, 'z', X1 + 0.03, Z0, -8, line);
    // fire exits on the back and the far end
    for (const x of [-22, -4, 10]) {
      b.panel(1.2, 2.2, P.cladGreen, { at: [x, 0, Z0 - 0.07], facing: '-z' });
      b.box(1.8, 0.1, 0.9, P.steel, { at: [x, 2.5, Z0 - 0.5] });
    }
    b.panel(1.2, 2.2, P.cladGreen, { at: [X0 - 0.07, 0, -8], facing: '-x' });

    // ---- the loading docks along the front, under a steel canopy
    for (const x of DOCKS) {
      b.panel(3.0, 3.0, tint(clad, -0.06), { at: [x, DOCK, Z1 + 0.05], facing: '+z' }); // sectional door
      for (const y of [DOCK + 1.0, DOCK + 2.0]) b.panel(3.0, 0.05, line, { at: [x, y, Z1 + 0.06], facing: '+z', depth: 0.08 });
      b.sym((k) => b.box(0.4, 3.6, 0.7, P.black, { at: [x + k * 1.75, DOCK - 0.1, Z1 + 0.35] })); // the seal round the lorry
      b.box(3.9, 0.5, 0.7, P.black, { at: [x, DOCK + 3.5, Z1 + 0.35] });
      b.box(2.4, 0.12, 0.6, P.steel, { at: [x, DOCK - 0.12, Z1 + 0.3] }); // dock leveller plate
      b.sym((k) => b.box(0.3, 0.4, 0.25, P.black, { at: [x + k * 1.2, DOCK - 0.6, Z1 + 0.12] })); // bumpers
      b.sym((k) => b.box(0.12, 0.02, 15, P.white, { at: [x + k * 2.0, 0.04, Z1 + 9.0], jitter: false })); // bay lines
    }
    const c0 = DOCKS[0] - 2.5;
    const c1 = DOCKS[DOCKS.length - 1] + 2.5;
    b.box(c1 - c0, 0.3, 2.2, band, { at: [(c0 + c1) / 2, 6.2, Z1 + 1.1] });
    for (const x of lin(5, c0 + 1, c1 - 1)) b.beam([x, 6.5, Z1 + 2.1], [x, 8.6, Z1 + 0.05], 0.06, 0.06, P.steel, { jitter: false });
    // a drive-in door at ground level, reached by a ramp up to the warehouse floor
    const rx = 11;
    b.shed(4.6, 6, DOCK, conc, { at: [rx, 0, Z1 + 3], high: '-z' });
    b.panel(4.0, 4.5, tint(clad, -0.06), { at: [rx, DOCK, Z1 + 0.05], facing: '+z' });
    for (const y of lin(4, DOCK + 0.9, DOCK + 3.6)) b.panel(4.0, 0.05, line, { at: [rx, y, Z1 + 0.06], facing: '+z', depth: 0.08 });
    b.sym((k) => b.cyl(0.15, 1.1, P.cladYellow, { at: [rx + k * 2.6, 0, Z1 + 6.2], segs: 8 })); // bollards
    // the firm's sign high on the corner, lit at night
    b.panel(9.0, 1.6, P.cladWhite, { at: [9, 7.6, Z1 + 0.04], facing: '+z', glow: true });
    b.panel(1.4, 1.2, P.neonBlue, { at: [5.6, 7.8, Z1 + 0.06], facing: '+z', depth: 0.1 });
    b.panel(5.6, 0.3, band, { at: [9.8, 8.25, Z1 + 0.06], facing: '+z', depth: 0.08 });

    // ---- lorries at the docks, a forklift and pallets by the drive-in door
    lorry(b, [DOCKS[1], 0, Z1 + 0.75], 0, b.pick([P.cladRed, P.white, P.doorBlue]), P.cladWhite);
    lorry(b, [DOCKS[4], 0, Z1 + 0.75], 0, b.pick([P.cladBlue, P.white]), tint(P.cladGrey, 0.25));
    lorry(b, [DOCKS[5], 0, Z1 + 0.75], 0, b.pick([P.white, P.cladYellow, P.cladRed]), P.cladWhite);
    forklift(b, [14.6, 0, 9.5], Math.PI * 0.85, P.cladRed);
    for (let i = 0; i < 4; i++) pallet(b, [7.6 + (i % 2) * 1.4, 0, 8.5 + Math.floor(i / 2) * 1.1], 1.2, b.pick([P.sand, P.cladWhite]));

    // ---- the office block on the end of the box: three floors behind sun fins
    const ox0 = X1;
    const ox1 = 28;
    const oz0 = -8;
    const oz1 = Z1;
    const ocx = (ox0 + ox1) / 2;
    const ocz = (oz0 + oz1) / 2;
    const ow = ox1 - ox0;
    const od = oz1 - oz0;
    const fl = 3.6;
    const oh = fl * 3;
    b.box(ow, oh + 0.6, od, P.cladWhite, { at: [ocx, 0, ocz] });
    // glazing on the front and the end, floor by floor between the slab edges
    for (let k = 0; k < 3; k++) {
      const y = k * fl + 0.35;
      b.box(ow - 0.6, fl - 0.7, 0.06, P.glassDark, { at: [ocx, y, oz1 + 0.04], mat: 'glass', jitter: false });
      b.box(0.06, fl - 0.7, od - 0.6, P.glassDark, { at: [ox1 + 0.04, y, ocz], mat: 'glass', jitter: false });
      b.box(ow + 0.3, 0.35, 0.3, P.cladWhite, { at: [ocx, k * fl, oz1 + 0.1] });
      b.box(0.3, 0.35, od + 0.3, P.cladWhite, { at: [ox1 + 0.1, k * fl, ocz] });
      // the back: a band of ordinary windows
      b.panel(ow - 2, 1.4, P.windowDark, { at: [ocx, y + 0.9, oz0 - 0.01], facing: '-z' });
    }
    b.box(ow + 0.3, 0.6, od + 0.3, P.cladWhite, { at: [ocx, oh, ocz] });
    for (const x of lin(11, ox0 + 0.7, ox1 - 0.7)) b.box(0.08, oh - 0.4, 0.7, P.aluminium, { at: [x, 0.5, oz1 + 0.55] });
    for (const z of lin(8, oz0 + 0.7, oz1 - 0.7)) b.box(0.7, oh - 0.4, 0.08, P.aluminium, { at: [ox1 + 0.55, 0.5, z] });
    b.box(5, 2.0, 3.5, tint(P.cladGrey, 0.2), { at: [ocx - 2, oh + 0.6, ocz - 1] }); // plant on the roof
    // the entrance: a glass canopy on two posts
    b.box(4.0, 0.15, 2.6, P.glass, { at: [ocx + 2, 3.0, oz1 + 1.3], mat: 'glass' });
    b.sym((k) => b.cyl(0.08, 3.0, P.steel, { at: [ocx + 2 + k * 1.8, 0, oz1 + 2.4], segs: 6 }));

    // ---- the sprinkler tank and its pump house behind the office
    const tx = 25;
    const tz = -15.5;
    b.cyl(3.4, 9.0, tint(P.cladGreen, 0.1), { at: [tx, 0, tz], segs: 16 });
    b.cone(3.5, 0.8, tint(P.cladGreen, 0.05), { at: [tx, 9.0, tz], segs: 16 });
    for (const y of lin(4, 2, 8)) b.cyl(3.43, 0.08, tint(P.cladGreen, -0.05), { at: [tx, y, tz], segs: 16, jitter: false });
    b.box(4.4, 3.0, 3.0, P.concreteWhite, { at: [tx, 0, -10.5] });
    b.box(4.8, 0.2, 3.4, P.cladGrey, { at: [tx, 3.0, -10.5] });
    b.panel(1.2, 2.2, P.cladGrey, { at: [tx - 2.21, 0, -10.5], facing: '-x' });

    // ---- the staff car park beside the office
    for (const [i, x] of lin(6, 18.5, 30).entries()) {
      b.box(0.1, 0.02, 5.0, P.white, { at: [x - 1.15, 0.04, 8.5], jitter: false });
      if (i % 3 !== 2) car(b, 'modern', b.pick([P.white, P.cladGrey, P.black, P.doorRed, P.cladBlue, P.aluminium]), [x, 0, 8.5], b.chance(0.5) ? 0 : Math.PI);
    }
    for (const x of [17.8, 29.8]) b.tree(5, { at: [x, 0, 12.6], kind: 'round' });
    lamp(b, 'modern', [17.5, 0, 4.0], Math.PI / 2);

    // ---- the fence, the gate and the guard house on the street
    const fz = 21.8;
    const g0 = 18.5;
    const g1 = 27.5;
    meshFence(b, -31.8, fz, g0, fz, P.doorGreen, 2.4);
    meshFence(b, g1, fz, 31.8, fz, P.doorGreen, 2.4);
    meshFence(b, 31.8, fz, 31.8, -21.8, P.doorGreen, 2.4);
    meshFence(b, 31.8, -21.8, -31.8, -21.8, P.doorGreen, 2.4);
    meshFence(b, -31.8, -21.8, -31.8, fz, P.doorGreen, 2.4);
    for (const x of [g0, g1]) b.box(0.35, 2.6, 0.35, P.cladGrey, { at: [x, 0, fz] });
    // the sliding gate, drawn back behind the fence
    b.group({ at: [g0 - (g1 - g0) / 2 - 0.2, 0, fz - 0.4] }, () => {
      const L = g1 - g0;
      b.box(L, 0.12, 0.1, P.doorGreen, { at: [0, 0.2, 0] });
      b.box(L, 0.12, 0.1, P.doorGreen, { at: [0, 2.3, 0] });
      for (const x of lin(12, -L / 2 + 0.1, L / 2 - 0.1)) b.box(0.05, 2.1, 0.05, P.doorGreen, { at: [x, 0.2, 0], jitter: false });
    });
    // guard house with its barriers
    const hx = 29.6;
    const hz = 19.6;
    b.box(3.4, 1.0, 2.8, P.cladWhite, { at: [hx, 0, hz] });
    b.box(3.4, 1.5, 2.8, P.glassDark, { at: [hx, 1.0, hz], mat: 'glass' });
    b.box(4.2, 0.35, 3.6, P.cladGrey, { at: [hx, 2.5, hz] });
    b.panel(0.9, 2.1, P.cladGrey, { at: [hx - 1.71, 0, hz - 0.6], facing: '-x' });
    for (const z of [17.6, 20.6]) {
      b.box(0.35, 1.1, 0.35, P.cladYellow, { at: [g1 - 0.4, 0, z] });
      for (let i = 0; i < 4; i++) b.box(1.9, 0.1, 0.1, i % 2 ? P.white : P.cladRed, { at: [g1 - 1.5 - i * 1.9, 1.0, z], jitter: false });
    }
    b.box(g1 - g0, 0.02, 0.4, P.white, { at: [(g0 + g1) / 2, 0.04, 19.1], jitter: false });
    // lights over the yard
    for (const x of [-22, -2]) lamp(b, 'modern', [x, 0, 20.8], Math.PI);

    // ---- the roof: rows of smoke vents along the middle, photovoltaic panels either side
    const ry = H - 0.6;
    for (const x of lin(7, X0 + 4, X1 - 4)) b.box(1.4, 0.45, 2.6, P.glass, { at: [x, ry, -8.5], mat: 'glass' });
    const solarRow = (z: number) => {
      b.box(W - 2.0, 0.06, 1.7, P.solar, { at: [cx, ry + 0.35, z], rot: [0.17, 0, 0], jitter: false });
      b.box(W - 2.0, 0.5, 0.08, P.steel, { at: [cx, ry, z - 0.75], jitter: false });
      b.box(W - 2.0, 0.22, 0.08, P.steel, { at: [cx, ry, z + 0.75], jitter: false });
    };
    for (const z of lin(4, Z0 + 1.8, -11.0)) solarRow(z);
    for (const z of lin(4, -6.0, Z1 - 1.6)) solarRow(z);

    b.collider(W, D, { at: [cx, 0, cz] });
    b.collider(ow, od, { at: [ocx, 0, ocz] });
    b.collider(7, 7, { at: [tx, 0, tz] });
    b.collider(4.4, 3, { at: [tx, 0, -10.5] });
    b.collider(3.4, 2.8, { at: [hx, 0, hz] });
  },
};
