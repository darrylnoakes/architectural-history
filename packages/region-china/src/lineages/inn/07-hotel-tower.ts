import { P, car, linspace, spread, tint, type Builder, type BuildingDef } from '@ah/kit';
import { strokes } from './shared';

/*
 * Stands alone on a plot of 36 x 36 outside the walls, front (+Z) on the main road, the car park
 * down the east side. A two-storey podium with the lobby, a porte-cochère and a fountain in front;
 * a slab of eighteen more storeys in white tile with ribbons of blue reflective glass and a glass
 * bay up the middle; a round revolving restaurant on the roof; a row of flagpoles along the road.
 */

const PX0 = -15.0;
const PX1 = 10.0;
const PZB = -14.0;
const PZF = 4.0;
const G = 5.0; // lobby storey
const PH = 9.0; // podium height
const FL = 3.2; // tower storey
const NF = 18; // tower storeys above the podium
const TX = 11.0; // tower half-length
const TZB = -12.0;
const TZF = -1.0;
const TCX = -2.5; // tower centre x
const TOP = PH + NF * FL; // 66.6 m

/** A flag on a pole: two or three bands of colour, standing out from the pole in the wind. */
function flag(b: Builder, x: number, z: number, colors: number[]): void {
  b.cyl(0.08, 10, P.aluminium, { at: [x, 0, z], rTop: 0.05, segs: 5, jitter: false });
  b.sphere(0.1, P.gold, { at: [x, 10.05, z], segs: 4 });
  const n = colors.length;
  b.loose(() => { colors.forEach((c, i) => b.box(1.9 / n, 1.25, 0.03, c, { at: [x + 0.1 + (1.9 * (i + 0.5)) / n, 8.55, z], jitter: false })); });
}

export const hotelTower: BuildingDef = {
  id: 'hotel-tower',
  name: 'Joint-venture hotel tower',
  style: 'Reform-era international',
  date: 'c. 1996',
  summary:
    'In the reform years foreign capital came first to hotels: the Jianguo in Beijing, opened in 1982 with 49 per cent of its money from abroad and run by a Hong Kong hotel group, was the first joint-venture hotel, and star ratings for hotels taking foreign guests followed in 1988. ' +
    'By the 1990s every city that wanted investors and tour groups had a tower like this one outside the old walls: twenty storeys clad in white tile with bands of blue reflective glass, a lobby with a marble floor, a porte-cochère for the taxis, a row of flagpoles flying the flags of the countries whose guests it hoped to receive, and on the roof a round restaurant that turned slowly so that diners saw the whole town in an hour. ' +
    'The Jinling Hotel in Nanjing (1983) had led the way with China’s first revolving restaurant on a tower. Generic.',
  materials: ['reinforced concrete frame', 'white ceramic tile', 'blue reflective glass', 'granite paving', 'aluminium', 'neon'],
  lookFor: [
    { label: 'Revolving restaurant', note: 'The round drum on the roof turns on a ring of rollers once in about an hour; the view of the old town is the point.', at: [TCX, TOP + 4.5, (TZB + TZF) / 2 + 7.2] },
    { label: 'Blue reflective glass', note: 'Bands of mirrored blue glass between bands of white tile: the look of the new China in the 1990s.', at: [TCX + 6.0, PH + 30, TZF + 0.1] },
    { label: 'Porte-cochère', note: 'A canopy over the drive where taxis set down guests at the revolving door.', at: [TCX, 5.6, PZF + 4.0] },
    { label: 'Flags of many nations', note: 'A row of flagpoles along the road, flying the flags of the guests’ countries; here plain bands of colour.', at: [-2.6, 9.0, 16.8] },
    { label: 'Neon name', note: 'The hotel’s name in red neon along the podium and in large characters at the top of the tower; here abstract strokes.', at: [TCX, TOP - 2.0, TZF + 0.4] },
  ],
  influences: ['modern-movement'],
  build(b) {
    const tile = b.pick([P.tileWhite, tint(P.tileWhite, -0.03)]);
    const tileDim = tint(tile, -0.08);
    const glass = P.glassBlue;
    const pc = (PX0 + PX1) / 2;
    const tzc = (TZB + TZF) / 2;

    // ---- ground: forecourt paving, a drive, the car park down the east side, lawn strips
    b.box(36, 0.05, 36, P.grass, { jitter: false });
    b.box(PX1 - PX0 + 2, 0.08, 12.6, P.paving, { at: [pc, 0, PZF + 6.3], jitter: false });
    b.box(16, 0.1, 5.2, P.tarmac, { at: [TCX, 0, PZF + 4.0], jitter: false });
    for (const s of [-1, 1]) b.box(4.4, 0.1, 8.0, P.tarmac, { at: [TCX + s * 6.0, 0, PZF + 9.9], jitter: false });
    b.box(7.0, 0.1, 36, P.tarmac, { at: [14.5, 0, 0], jitter: false });
    for (const z of linspace(8, -15, 11)) b.box(2.4, 0.12, 0.1, P.white, { at: [15.9, 0, z], jitter: false });
    for (const z of linspace(8, -15, 11)) b.box(2.4, 0.12, 0.1, P.white, { at: [12.4, 0, z], jitter: false });
    // a round fountain in the island
    b.cyl(2.4, 0.6, P.granite, { at: [TCX, 0, PZF + 10.6], segs: 12 });
    b.cyl(2.1, 0.62, P.water, { at: [TCX, 0, PZF + 10.6], segs: 12, jitter: false });
    b.cyl(0.25, 1.6, P.granite, { at: [TCX, 0, PZF + 10.6], segs: 6 });

    // ---- the podium: a glass lobby under a white-tiled first floor with a band of glass
    b.box(PX1 - PX0, PH, PZF - PZB, tile, { at: [pc, 0, (PZF + PZB) / 2] });
    b.panel(PX1 - PX0 - 2.0, G - 0.8, P.glass, { at: [pc, 0.2, PZF], facing: '+z', mat: 'glass' });
    for (const x of spread(9, PX0 + 0.8, PX1 - 0.8)) b.box(0.5, G, 0.3, tileDim, { at: [x, 0, PZF + 0.1] });
    b.panel(PX1 - PX0 - 1.0, 1.8, glass, { at: [pc, G + 1.0, PZF], facing: '+z', mat: 'glass' });
    b.box(PX1 - PX0 + 0.3, 0.6, PZF - PZB + 0.3, tileDim, { at: [pc, PH, (PZF + PZB) / 2] });
    for (const f of ['-x', '+x'] as const) {
      const x = f === '-x' ? PX0 : PX1;
      b.panel(PZF - PZB - 2, 1.8, glass, { at: [x, G + 1.0, (PZF + PZB) / 2], facing: f, mat: 'glass' });
      b.panel(PZF - PZB - 4, 2.6, glass, { at: [x, 1.0, (PZF + PZB) / 2], facing: f, mat: 'glass' });
    }
    b.panel(PX1 - PX0 - 1.0, 1.8, glass, { at: [pc, G + 1.0, PZB], facing: '-z', mat: 'glass' });
    // service doors and a loading bay at the back
    for (const x of [PX0 + 3, PX0 + 7]) b.panel(1.8, 2.4, P.steel, { at: [x, 0, PZB], facing: '-z' });
    b.panel(4.0, 3.6, P.steelRoofBlue, { at: [PX1 - 5, 0, PZB], facing: '-z' });
    b.box(5.2, 0.3, 2.0, tileDim, { at: [PX1 - 5, 3.9, PZB - 1.0] });
    // plant on the podium roof: a cooling tower and a duct
    b.cyl(1.6, 2.6, P.cladGrey, { at: [PX0 + 3.0, PH + 0.6, PZB + 2.6], segs: 8 });
    b.box(5.0, 1.0, 1.0, P.cladGrey, { at: [PX0 + 6.5, PH + 0.6, PZB + 2.6] });
    // the neon name along the podium front
    strokes(b, 14, 1.3, P.neonRed, { at: [pc, PH - 1.55, PZF + 0.06], n: 6, glow: true });

    // ---- the porte-cochère and the revolving door
    b.box(14, 0.7, 7.6, tile, { at: [TCX, G - 0.2, PZF + 3.8] });
    b.box(14.2, 0.12, 7.8, tileDim, { at: [TCX, G + 0.5, PZF + 3.8] });
    for (const x of [TCX - 6.2, TCX + 6.2]) for (const z of [PZF + 6.8]) b.cyl(0.32, G - 0.2, P.stainless, { at: [x, 0, z], segs: 8 });
    strokes(b, 6.0, 0.5, P.gold, { at: [TCX, G - 0.1, PZF + 7.64], n: 4, glow: true });
    b.cyl(1.2, 2.6, P.glass, { at: [TCX, 0.1, PZF + 0.9], segs: 10, mat: 'glass' });
    b.cyl(1.3, 0.3, P.stainless, { at: [TCX, 2.7, PZF + 0.9], segs: 10 });
    b.light([TCX, 0, PZF + 3.8], 9, 0xfff0d0);

    // ---- the tower: a white-tiled slab with ribbons of blue glass, a glass bay up the middle
    const TW = 2 * TX;
    const TD = TZF - TZB;
    b.box(TW, NF * FL, TD, tile, { at: [TCX, PH, tzc] });
    for (let k = 0; k < NF; k++) {
      const y = PH + k * FL + 0.9;
      for (const f of ['+z', '-z'] as const) {
        const z = f === '+z' ? TZF : TZB;
        for (const s of [-1, 1]) b.panel(TX - 4.4, 1.75, glass, { at: [TCX + s * (TX + 2.2) / 2 + s * 0.1, y, z], facing: f, mat: 'glass' });
      }
    }
    // the middle bay of glass, projecting, front and back, the full height
    b.box(4.6, NF * FL + 2.2, TD + 1.4, glass, { at: [TCX, PH, tzc], mat: 'glass' });
    for (const y of linspace(NF + 1, PH, PH + NF * FL)) b.box(4.7, 0.12, TD + 1.5, P.aluminium, { at: [TCX, y, tzc], jitter: false });
    // the ends: white, with a strip of glass for the stair
    for (const f of ['-x', '+x'] as const) b.panel(1.6, NF * FL - 1.6, glass, { at: [f === '-x' ? TCX - TX : TCX + TX, PH + 0.8, tzc], facing: f, mat: 'glass' });
    // a crown: a deep white parapet with the name in large strokes on the front
    b.box(TW + 0.4, 1.8, TD + 0.4, tileDim, { at: [TCX, TOP, tzc] });
    for (const s of [-1, 1]) strokes(b, 6.0, 1.3, P.neonRed, { at: [TCX + s * 6.0, TOP + 0.25, TZF + 0.22], n: 2, glow: true });

    // ---- the revolving restaurant: a core, a broad drum with a ring of glass, a cap and a mast
    const RZ = tzc;
    const RY = TOP + 1.8;
    b.cyl(2.6, 2.6, tile, { at: [TCX, RY, RZ], segs: 10 });
    b.cyl(7.0, 0.7, tile, { at: [TCX, RY + 2.6, RZ], rTop: 7.6, segs: 20 });
    b.cyl(7.6, 2.9, glass, { at: [TCX, RY + 3.3, RZ], rTop: 7.9, segs: 20, mat: 'glass' });
    b.cyl(8.2, 0.6, tile, { at: [TCX, RY + 6.2, RZ], segs: 20 });
    b.cyl(7.4, 1.6, tileDim, { at: [TCX, RY + 6.8, RZ], rTop: 3.0, segs: 20 });
    b.cyl(0.25, 6.0, P.steel, { at: [TCX, RY + 8.4, RZ], rTop: 0.08, segs: 5 });
    b.sphere(0.25, P.neonRed, { at: [TCX, RY + 14.4, RZ], segs: 4, glow: true });

    // ---- flags of many nations along the road, and the hotel's own in the middle
    const flags: number[][] = [
      [P.postRed, P.white, P.doorBlue],
      [P.doorBlue, P.white],
      [P.black, P.postRed, P.glazeYellow],
      [P.doorGreen, P.white, P.postRed],
      [P.postRed, P.glazeYellow],
      [P.white, P.doorBlue, P.white],
      [P.doorBlue, P.glazeYellow],
      [P.postRed, P.white],
      [P.doorGreen, P.glazeYellow, P.doorBlue],
    ];
    [-15.6, -14.0, -12.4, -5.0, -2.6, -0.2, 6.9, 8.5, 10.1].forEach((x, i) => flag(b, x, 16.8, flags[i]));

    // ---- taxis at the door, cars in the car park, a tour coach at the side
    car(b, 'modern', P.postRed, [TCX - 3.2, 0, PZF + 4.0], Math.PI / 2);
    car(b, 'modern', tint(P.glazeYellow, -0.1), [TCX + 3.4, 0, PZF + 4.0], Math.PI / 2);
    for (const [z, c] of [[-13.6, P.black], [-9.2, P.white], [-4.6, P.cladGrey], [3.2, P.white], [7.4, P.postRed]] as const) car(b, 'modern', c, [15.8, 0, z + 1.2], -Math.PI / 2);
    for (const [z, c] of [[-11.2, P.doorBlue], [-2.4, P.black]] as const) car(b, 'modern', c, [12.4, 0, z + 1.2], Math.PI / 2);
    b.loose(() => {
      b.group({ at: [12.4, 0, 9.6] }, () => {
        b.box(2.5, 3.0, 11.0, P.white, { at: [0, 0.5, 0] });
        b.box(2.52, 1.0, 10.6, P.glassDark, { at: [0, 2.1, 0.1] });
        b.box(2.52, 0.3, 11.0, P.doorBlue, { at: [0, 1.0, 0], jitter: false });
        for (const z of [-3.8, 3.4]) for (const s of [-1, 1]) b.log(0.5, 0.3, 0x1d1d1f, { at: [s * 1.1, 0, z], segs: 8 });
      });
    });
    // street lamps along the drive, palms in tubs
    for (const x of [-14.5, 6.5]) {
      b.cyl(0.1, 5.0, P.steel, { at: [x, 0, 14.6], segs: 5 });
      b.sphere(0.35, P.windowLit, { at: [x, 5.2, 14.6], segs: 6 });
      b.light([x, 0, 14.6], 7, 0xfff0d0);
    }

    b.collider(PX1 - PX0, PZF - PZB, { at: [pc, 0, (PZF + PZB) / 2] });
    b.collider(2.6, 11.0, { at: [12.4, 0, 9.6] });
  },
};
