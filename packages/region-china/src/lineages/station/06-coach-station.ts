import { P, car, lamp, mix, tint, type Builder, type BuildingDef } from '@ah/kit';
import { boxes, clock, quad, soup, strokes } from './shared';

/*
 * A long-distance coach station of the 1990s on the ring road. It stands alone on a plot of 46 × 30
 * (x ±23, z ±15). The ring road runs along the front (+Z), where taxis and buses set down at the
 * forecourt. The ticket hall fills the front of the plot; behind it a canopy covers the departure
 * bays and the coach yard, which the coaches leave and enter by a gate in the east end (+X) at the
 * back of the plot, so a side road must meet the plot there (between z = -9 and z = -5).
 */

const HXS = 23;
const HZS = 15;
const HZ0 = 1.4; // the ticket hall's back wall, on the departure concourse
const HZ1 = 10.4; // its front wall
const HW = 34.0;
const FL = 4.0;
const HH = FL * 3 + 0.8; // top of its parapet
const CANOPY = { z0: -3.8, z1: HZ0, y: 4.6 };

/** A 1990s long-distance coach, nose toward local +Z: white, a coloured band, a long dark window band. */
function coach(b: Builder, x: number, z: number, band: number): void {
  b.group({ at: [x, 0, z] }, () => {
    const L = 10.4;
    const W = 2.5;
    b.box(W, 2.9, L, P.white, { at: [0, 0.45, 0] });
    b.box(W - 0.2, 0.25, L - 0.6, tint(P.white, -0.06), { at: [0, 3.35, -0.2] });
    b.sym((s) => {
      b.box(0.03, 0.4, L - 0.4, band, { at: [s * (W / 2 + 0.01), 0.95, 0], jitter: false });
      b.box(0.03, 1.0, L - 2.6, P.glassDark, { at: [s * (W / 2 + 0.01), 1.85, -0.6], mat: 'glass', jitter: false, glow: false });
    });
    b.box(W - 0.2, 1.5, 0.03, P.glassDark, { at: [0, 1.6, L / 2 + 0.01], mat: 'glass', jitter: false, glow: false });
    b.box(W - 0.4, 0.3, 0.03, P.black, { at: [0, 3.0, L / 2 + 0.01], jitter: false });
    for (const wz of [-L / 2 + 2.4, L / 2 - 2.2]) b.sym((s) => b.log(0.5, 0.3, P.black, { at: [s * (W / 2 - 0.1), 0, wz], axis: 'x', segs: 8 }));
  });
  b.collider(2.5, 10.4, { at: [x, 0, z] });
}

export const coachStation: BuildingDef = {
  id: 'coach-station',
  name: 'Long-distance coach station',
  style: 'Reform era: white tile and blue glass',
  date: '1994',
  summary:
    'In the 1990s the new expressways and the coaches that ran on them carried more of Jiangnan’s travellers than the railway: to Shanghai, to the county towns and to the villages, every hour from early morning. ' +
    'Each town built a coach station on its ring road: a ticket hall faced in white ceramic tile, with ribbon windows of blue mirror glass, a clock and a sign that lights up in neon at night, and behind it a waiting hall opening onto a long canopy over the departure bays. ' +
    'Faced tile and blue glass were the look of prosperity in the reform years, on factories, banks and farmers’ houses alike.',
  materials: ['reinforced concrete', 'white ceramic tile', 'blue reflective glass', 'steel', 'neon tube', 'asphalt'],
  modelledOn: 'Generic: the coach stations built on the ring roads of Jiangnan towns in the 1990s',
  lookFor: [
    { label: 'White tile and blue glass', note: 'Walls faced in small white ceramic tiles and ribbon windows of blue mirror glass: the look of the 1990s.', at: [-11.0, 6.0, HZ1 + 0.2] },
    { label: 'Neon sign', note: 'The name of the station in red neon tubes on a frame on the roof, lit at night (abstract strokes here).', at: [0, HH + 1.8, HZ1 - 1.2] },
    { label: 'Clock', note: 'A big clock over the entrance, for passengers running for the next coach.', at: [0, FL * 2 + 1.2, HZ1 + 0.6] },
    { label: 'Departure bays', note: 'Coaches stand nose-in under a long steel canopy, each bay numbered for its route.', at: [-8.0, CANOPY.y + 0.4, CANOPY.z0 + 0.5] },
    { label: 'Coaches', note: 'Long-distance coaches with reclining seats, built for the new expressways; the one from Shanghai to Nanjing through Suzhou opened in 1996.', at: [-14.0, 3.6, -11.0] },
  ],
  build(b) {
    const tile = P.tileWhite;
    const glass = P.glassBlue;
    const steel = mix(P.white, P.steel, 0.4);
    const zc = (HZ0 + HZ1) / 2;
    const D = HZ1 - HZ0;

    // ---- the ground: the coach yard and the forecourt in asphalt, a concourse of concrete flags
    b.box(HXS * 2, 0.05, HZS + CANOPY.z0, P.asphalt, { at: [0, 0, (-HZS + CANOPY.z0) / 2], jitter: false });
    b.box(HXS * 2, 0.2, CANOPY.z1 - CANOPY.z0, mix(P.concrete, P.paving, 0.5), { at: [0, 0, (CANOPY.z0 + CANOPY.z1) / 2], jitter: false });
    b.box(HXS * 2, 0.05, HZS - HZ1, mix(P.asphalt, P.concrete, 0.25), { at: [0, 0, (HZS + HZ1) / 2], jitter: false });
    // the bay lines and numbers on the yard, as one piece
    const lines: number[] = [];
    for (let i = 0; i <= 6; i++) {
      const x = -20.4 + i * 3.6;
      quad(lines, [x - 0.06, 0.07, CANOPY.z0 - 0.2], [x - 0.06, 0.07, CANOPY.z0 - 12.0 + 3], [x + 0.06, 0.07, CANOPY.z0 - 12.0 + 3], [x + 0.06, 0.07, CANOPY.z0 - 0.2]);
    }
    soup(b, lines, P.white);

    // ---- the ticket hall: three storeys of white tile with ribbons of blue glass
    b.box(HW, HH, D, tile, { at: [0, 0, zc] });
    for (const [z, f] of [[HZ1 + 0.03, 1], [HZ0 - 0.03, -1]] as const) {
      for (let k = 0; k < 3; k++) {
        if (k === 0 && f > 0) continue;
        b.box(HW - 1.6, 1.9, 0.08, glass, { at: [0, k * FL + 1.1, z], mat: 'glass' });
      }
      // mullions over the glass ribbons, every 1.8 m
      const mull: [number, number, number, number, number, number][] = [];
      for (let x = -HW / 2 + 0.8; x <= HW / 2 - 0.8 + 0.01; x += 1.8) for (let k = f > 0 ? 1 : 0; k < 3; k++) mull.push([x, k * FL + 1.1, z + f * 0.04, 0.1, 1.9, 0.06]);
      boxes(b, mull, steel);
    }
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++) b.box(0.08, 1.9, D - 2.0, glass, { at: [s * (HW / 2 + 0.03), k * FL + 1.1, zc], mat: 'glass' });
    // the ground floor front: a glazed entrance hall in the middle, shops either side behind roller shutters
    b.box(12.0, 3.3, 0.08, glass, { at: [0, 0.2, HZ1 + 0.03], mat: 'glass' });
    const shutters: [number, number, number, number, number, number][] = [];
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) shutters.push([s * (8.4 + i * 3.0), 0, HZ1 + 0.05, 2.6, 2.8, 0.08]);
    boxes(b, shutters, mix(P.aluminium, P.steel, 0.3));
    const signs: [number, number, number, number, number, number][] = [];
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) signs.push([s * (8.4 + i * 3.0), 3.0, HZ1 + 0.08, 2.6, 0.7, 0.1]);
    boxes(b, signs, b.pick([P.cladRed, P.cladBlue]));
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) strokes(b, 2.2, 0.55, P.white, { at: [s * (8.4 + i * 3.0), 3.05, HZ1 + 0.14], facing: '+z', n: 4 });
    // the canopy over the entrance, and the raised middle with the clock
    b.box(14.0, 0.45, 3.4, steel, { at: [0, 3.7, HZ1 + 1.7] });
    b.box(0.3, 3.7, 0.3, steel, { at: [-6.5, 0, HZ1 + 3.1] });
    b.box(0.3, 3.7, 0.3, steel, { at: [6.5, 0, HZ1 + 3.1] });
    b.box(10.0, HH + 1.6, D + 0.4, tint(tile, -0.02), { at: [0, 0, zc] });
    b.box(4.0, FL * 2 - 0.6, 0.1, glass, { at: [-3.2, FL + 0.4, HZ1 + 0.23], mat: 'glass' });
    b.box(4.0, FL * 2 - 0.6, 0.1, glass, { at: [3.2, FL + 0.4, HZ1 + 0.23], mat: 'glass' });
    clock(b, 2.0, [0, FL * 2 + 0.2, HZ1 + 0.2], { facing: '+z', rim: P.cladBlue });
    // the neon sign on a steel frame on the roof
    const ny = HH + 1.6;
    boxes(b, [[-6.0, ny, HZ1 - 1.2, 0.12, 2.2, 0.12], [6.0, ny, HZ1 - 1.2, 0.12, 2.2, 0.12], [0, ny + 0.4, HZ1 - 1.2, 12.4, 0.1, 0.1], [0, ny + 2.1, HZ1 - 1.2, 12.4, 0.1, 0.1]], P.castIron);
    strokes(b, 11.0, 1.6, P.neonRed, { at: [0, ny + 0.45, HZ1 - 1.15], facing: '+z', n: 6 });
    strokes(b, 11.0, 1.6, P.neonRed, { at: [0, ny + 0.45, HZ1 - 1.25], facing: '-z', n: 6 });
    b.light([0, 0, HZ1 + 4.0], 9, 0xff9a90);
    // air-conditioner boxes on the end walls and the roof
    boxes(b, [[HW / 2 + 0.35, 5.0, 3.0, 0.6, 0.6, 0.9], [HW / 2 + 0.35, 9.0, 6.0, 0.6, 0.6, 0.9], [-HW / 2 - 0.35, 5.0, 4.0, 0.6, 0.6, 0.9], [-12.0, HH, 3.0, 1.2, 1.0, 1.2], [12.0, HH, 3.0, 1.2, 1.0, 1.2]], mix(P.white, P.concrete, 0.4));
    b.collider(HW, D, { at: [0, 0, zc] });

    // ---- the canopy over the departure bays: a steel roof on a row of columns, bays below
    const cw = HXS * 2 - 1.0;
    b.box(cw, 0.4, CANOPY.z1 - CANOPY.z0 + 1.2, steel, { at: [0, CANOPY.y, (CANOPY.z0 + CANOPY.z1) / 2 - 0.6] });
    b.box(cw + 0.1, 0.5, 0.2, P.cladBlue, { at: [0, CANOPY.y - 0.05, CANOPY.z0 - 1.2] });
    const cols: [number, number, number, number, number, number][] = [];
    for (let i = 0; i < 7; i++) cols.push([-20.4 + i * 3.6 * 1.0 + (i === 6 ? 0 : 0), 0.2, CANOPY.z0 + 0.2, 0.3, CANOPY.y - 0.2, 0.3]);
    cols.push([20.0, 0.2, CANOPY.z0 + 0.2, 0.3, CANOPY.y - 0.2, 0.3]);
    boxes(b, cols, steel);
    for (const [x, , z] of cols) b.collider(0.4, 0.4, { at: [x, 0, z] });
    // bay number boards hung under the canopy, and benches on the concourse
    const boards: [number, number, number, number, number, number][] = [];
    for (let i = 0; i < 6; i++) boards.push([-18.6 + i * 3.6, CANOPY.y - 0.8, CANOPY.z0 + 0.4, 1.0, 0.6, 0.06]);
    boxes(b, boards, P.cladBlue);
    b.loose(() => { boxes(b, [[-12, 0.2, -1.2, 3.0, 0.45, 0.6], [-3, 0.2, -1.2, 3.0, 0.45, 0.6], [6, 0.2, -1.2, 3.0, 0.45, 0.6]], P.cladRed); });

    // ---- the coaches in their bays, nose to the concourse; the yard and the gate on the east side
    const bands = [P.cladBlue, P.cladRed, P.cladGreen, P.cladBlue, P.cladRed];
    for (let i = 0; i < 5; i++) {
      if (i === 3) continue;
      coach(b, -18.6 + i * 3.6, CANOPY.z0 - 5.5, bands[i]);
    }
    coach(b, 12.0, -9.2, P.cladGreen);
    // the yard wall along the back, the gate and its barrier at the east end
    b.box(HXS * 2 - 6.0, 2.2, 0.3, mix(P.white, P.concrete, 0.3), { at: [-3.0, 0, -HZS + 0.3] });
    b.box(0.3, 2.2, 5.6, mix(P.white, P.concrete, 0.3), { at: [HXS - 0.3, 0, -HZS + 3.1] });
    b.collider(HXS * 2 - 6.0, 0.4, { at: [-3.0, 0, -HZS + 0.3] });
    b.box(1.6, 2.6, 1.8, P.tileWhite, { at: [HXS - 1.8, 0, -6.0] });
    b.box(2.0, 0.15, 2.2, P.cladBlue, { at: [HXS - 1.8, 2.6, -6.0] });
    b.box(0.08, 0.08, 4.0, P.sloganRed, { at: [HXS - 0.6, 1.0, -9.0] });
    // the forecourt: taxis, a bus shelter, lamps
    car(b, 'modern', P.cladRed, [-14.0, 0.05, 12.6], Math.PI / 2);
    car(b, 'modern', mix(P.cladRed, P.white, 0.2), [-9.0, 0.05, 12.6], Math.PI / 2);
    car(b, 'sixties', P.white, [15.5, 0.05, 12.8], Math.PI / 2);
    for (const x of [-18.0, 18.0]) lamp(b, 'modern', [x, 0.05, 14.4], Math.PI);
    for (const [x, z] of [[-2.0, 12.0], [1.5, 11.5], [3.5, 13.0], [-6.0, -1.8], [2.0, -3.0], [-15.0, -2.5]] as const) {
      b.figure({ at: [x, z < HZ0 ? 0.2 : 0.05, z], color: b.pick([P.doorBlue, P.cladGrey, P.cladRed, P.black, P.cream]) });
    }
    b.tree(6, { kind: 'round', at: [-21.0, 0, 12.5] });
    b.tree(6, { kind: 'round', at: [21.0, 0, 12.5] });
  },
};
