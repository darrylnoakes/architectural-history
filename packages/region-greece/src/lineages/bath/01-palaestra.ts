import { P, mix, orderSize, pithos, tint, type BuildingDef } from '@ah/kit';
import { Q, SHADE, bx, flats, floors, pool, solid, stones, wall } from './shared';

/*
 * A block 31.3 x 31.3 m with its door at +Z. In the middle the sand court, porches on its four sides, and rooms behind
 * them on three. At the back (-Z), left to right: oil room, hall with benches, bath room. The bath room keeps the
 * order of Nemea: a pool in the middle and four tubs end to end on each side of it. Nothing is dug: at Nemea the bath
 * lay in a sunken chamber, here it stands on the floor. Cut open, the roofs of the bath room and the right side are off.
 */
const E = 15.65, CX = 8.4, CN = -5, CS = 12; // half size, the court's edges
const RB = -8.2, RS = 11.4; // front of the back rooms, inner face of the side rooms
const FL = 0.18, HC = 3.4, T = 0.5;
const S = orderSize(HC, { age: 'hellenistic' }), H = FL + HC + S.entablature; // eaves
const zs = Array.from({ length: 8 }, (_, i) => CN + (i * (CS - CN)) / 7), xs = Array.from({ length: 8 }, (_, i) => -CX + (i * CX * 2) / 7);
const BX = 0.2; // left wall of the bath room

export const palaestra: BuildingDef = {
  id: 'palaestra',
  name: 'Wrestling ground (palaestra)',
  style: 'Late Classical',
  date: 'about 330 BC',
  summary:
    'The town trained its young citizens here, naked and oiled, on a court of raked sand. Boys and men also came to talk and to listen, so that a wrestling ground was half a school. Women and slaves were kept out. ' +
    'Four porches give shade, and the rooms behind them are for undressing, oiling and lessons. ' +
    'Afterwards the men scraped off oil and sand and washed in cold water: they splashed it from stone tubs too small to sit in, then stepped into a pool about chest deep. It was only in later centuries that a hot bath became the reason to come.',
  materials: ['poros limestone', 'mud brick and plaster', 'pale fired roof tiles', 'waterproof plaster', 'sand'],
  influences: ['athens-fifth'],
  modelledOn:
    'The bath room follows the bath at Nemea, dug by Carl Blegen in 1924 and 1926. Later work under Stephen Miller confirmed its date in the later fourth century BC. It has a central pool with four tubs on each side, in a chamber below floor level; here they stand on the floor. ' +
    'No wrestling court is certain at Nemea; a large building found beside the bath in 1979 may have been one. Court, porches and rooms are a type known from Olympia and Delphi, made smaller. At Corinth James Wiseman dug the gymnasium area north of the theatre from 1965. What he found there is chiefly Roman, and little is known of a Greek one.',
  lookFor: [
    { label: 'Sand court', note: 'About 17 metres square and open to the sky. Wrestlers fell on it, so the sand was dug over and raked.', at: [0, 0.2, 4] },
    { label: 'Doric porches', note: 'Thin columns of the late fourth century BC carry a plain beam and a tiled roof on all four sides.', at: [-8.4, 2.6, 3.5] },
    { label: 'Tubs in a row', note: 'Four stone tubs end to end, filled from a channel in the wall behind through a hole for each. What ran over left by notches in the rim.', at: [12.6, 1.1, -14.5] },
    { label: 'Plunge pool', note: 'Cold water about chest deep, for several bathers at once. At Nemea it came from a tank outside the wall, fed by a clay pipe from a spring.', at: [7.6, 1.3, -13] },
    { label: 'Hall with benches (exedra)', note: 'A room open to the porch, where teachers and their listeners sat.', at: [-3.8, 0.8, -9.5] },
  ],
  build(b) {
    const cut = b.cutaway, poros = P.porosStone, wash = mix(P.stucco, poros, 0.35), tile = P.corinthTile, plaster = tint(P.cisternPlaster, 0.05);
    const pave = tint(poros, 0.03);

    // ---- floors: the court a step lower than the porches
    floors(b, [[-CX, CX, CN, CS]], 0.04, tint(P.sand, -0.02));
    const step = 0.45;
    bx(b, -E, E, 0, FL, -E, CN + step, pave);
    bx(b, -E, E, 0, FL, CS - step, E, pave);
    b.sym((s) => bx(b, Math.min(s * E, s * (CX - step)), Math.max(s * E, s * (CX - step)), 0, FL, CN + step, CS - step, pave));

    // ---- outer walls: squared stone below, plaster above
    const low = cut ? 1.4 : H;
    const outer = (axis: 'x' | 'z', c: number, a0: number, a1: number, h: number, holes: { at: number; w: number; h: number }[] = []) => wall(b, axis, c, a0, a1, h, T, wash, holes);
    const door = { at: 0, w: 1.8, h: 2.9 };
    outer('x', E - T / 2, -E, E, H, [door]);
    outer('x', -E + T / 2, -E, E, H);
    outer('z', -E + T / 2, -E + T, E - T, H);
    outer('z', E - T / 2, -E + T, E - T, low);
    stones(b, E * 2, 1.4, poros, [0, 0, E], '+z', 60, [{ x: 0, w: 1.8, h: 1.4 }]);
    stones(b, E * 2, 1.4, poros, [0, 0, -E], '-z', 40, [], 4);
    for (const f of ['+x', '-x'] as const) stones(b, E * 2, 1.4, poros, [f === '+x' ? E : -E, 0, 0], f, 40, [], 5);
    // small high windows of the rooms
    flats(b, [-11.5, -4, 4, 11.5].map((x) => [x, 3, 0.7, 0.6]), SHADE, [0, 0, -E], '-z', 0.05);
    flats(b, [-11, -4, 3, 10].map((x) => [x, 3, 0.6, 0.6]), SHADE, [-E, 0, 0], '-x', 0.05);

    // ---- walls of the rooms
    wall(b, 'x', RB, -E + T, -8, H, 0.4, wash, [{ at: -11.6, w: 1.2, h: 2.5 }]);
    wall(b, 'x', RB, BX, E - T, cut ? 1.3 : H, 0.4, wash, [{ at: 3.2, w: 1.2, h: 2.5 }, { at: 12.6, w: 1.2, h: 2.5 }]);
    wall(b, 'z', -8, -E + T, RB + 0.2, H, 0.4, wash);
    wall(b, 'z', BX, -E + T, RB + 0.2, H, 0.4, wash);
    wall(b, 'z', -RS, CN - 0.2, E - T, H, 0.4, wash, [{ at: -1.6, w: 1.2, h: 2.5 }, { at: 8.6, w: 1.2, h: 2.5 }]);
    wall(b, 'z', RS, CN - 0.2, E - T, cut ? 2.6 : H, 0.4, wash, [{ at: -1.6, w: 1.2, h: 2.5 }, { at: 8.6, w: 1.2, h: 2.5 }]);
    for (const s of [-1, 1]) for (const z of [CN, 3.4]) wall(b, 'x', z, s < 0 ? -E + T : RS, s < 0 ? -RS : E - T, s > 0 && cut ? 2.2 : H, 0.4, wash);
    // the two columns of the hall, and its beam
    for (const x of [-5.3, -2.5]) b.orderColumn(S.r, HC, poros, { at: [x, FL, RB], age: 'hellenistic', detail: 'low' });
    bx(b, -7.8, BX - 0.2, FL + HC, H, RB - 0.2, RB + 0.2, wash);

    // ---- the columns of the court, and the beams they carry
    for (const x of xs) for (const z of zs) if (Math.abs(x) > CX - 0.1 || z < CN + 0.1 || z > CS - 0.1) b.orderColumn(S.r, HC, poros, { at: [x, FL, z], age: 'hellenistic', detail: 'low' });
    const run = (len: number, x: number, z: number, rotY: number, normal: boolean) => {
      const c = Array.from({ length: 8 }, (_, i) => -len / 2 + (i * len) / 7);
      b.group({ at: [x, FL + HC, z], rotY }, () => { b.entablature(c, S.entablature, wash, { t: S.top * 2, detail: normal ? 'normal' : 'low', between: 2 }); });
    };
    run(CX * 2, 0, CN, 0, true);
    run(CX * 2, 0, CS, Math.PI, false);
    run(CS - CN, -CX, (CN + CS) / 2, Math.PI / 2, true);
    run(CS - CN, CX, (CN + CS) / 2, -Math.PI / 2, false);

    // ---- roofs: a gable over the back, one over each side, a lean-to over the front porch
    const dB = CN + E, rB = 1.4, wS = E - CX, rS = 0.96;
    const back = (x0: number, x1: number) => b.tileRoof(x1 - x0, dB, rB, tile, { at: [(x0 + x1) / 2, H, (CN - E) / 2], overhang: 0.3, wall: wash, rows: 60 });
    if (cut) back(-E, BX - 0.6); else back(-E, E);
    const side = (s: number) => b.tileRoof(wS, E - CN + 3.7, rS, tile, { at: [(s * (E + CX)) / 2, H, (E + CN - 3.7) / 2], ridge: 'z', overhang: 0.3, wall: wash, rows: 60 });
    side(-1);
    if (!cut) side(1);
    b.tileRoof(CX * 2 + 0.6, E - CS, 1, tile, { at: [0, H, (E + CS) / 2], form: 'shed', high: '+z', overhang: 0.1, wall: wash, rows: 24 });
    bx(b, -CX + 0.3, CX - 0.3, H, H + 0.98, E - 0.28, E, wash);

    // ---- the street door: a stone frame and a small gable
    b.sym((s) => bx(b, s * 1.15 - 0.25, s * 1.15 + 0.25, 0, 2.95, E - 0.1, E + 0.16, poros));
    bx(b, -1.6, 1.6, 2.95, 3.4, E - 0.1, E + 0.24, poros);
    b.pediment(3.4, 0.75, poros, { at: [0, 3.4, E], d: 0.24, ledge: true });
    b.sym((s) => bx(b, s * 0.5 - 0.42, s * 0.5 + 0.42, FL, 2.85, E - 0.42, E - 0.3, P.oak));
    solid(b, -0.95, 0.95, E - 0.5, E);

    // ---- the court: a rake, a bench, a plain pillar for the god of the place
    b.lasting(() => {
      b.box(0.4, 1.5, 0.4, P.marble, { at: [-6.6, 0.04, CN + 1.5], ...Q });
      b.box(0.32, 0.34, 0.32, P.marble, { at: [-6.6, 1.54, CN + 1.5], ...Q });
    });
    b.loose(() => {
      b.beam([5.8, 0.1, -3.9], [6.4, 1.8, CN + 0.35], 0.06, 0.06, P.oak, Q);
      b.beam([5.4, 0.12, -3.9], [6.2, 0.12, -3.9], 0.08, 0.08, P.oak, Q);
    });
    for (let i = 0; i < 9; i++) bx(b, -7 + i * 1.6, -6.94 + i * 1.6, 0.04, 0.06, 0, 9, tint(P.sand, -0.07));
    b.sym((s) => bx(b, s * 4.5 - 2, s * 4.5 + 2, FL, FL + 0.45, E - T - 0.45, E - T, poros));

    // ---- hall with benches, always open to the court
    bx(b, -7.8, BX - 0.2, FL, FL + 0.45, -E + T, -E + T + 0.5, poros);
    bx(b, -7.8, -7.3, FL, FL + 0.45, -E + T + 0.5, RB - 0.6, poros);
    bx(b, BX - 0.7, BX - 0.2, FL, FL + 0.45, -E + T + 0.5, RB - 0.6, poros);
    if (!cut) return;

    // ---- the bath room
    const zb = -E + T, y = FL;
    floors(b, [[BX + 0.2, E - T, zb, RB - 0.2]], y + 0.02, plaster);
    const px0 = 5.1, px1 = 10.1, pz = -11.6; // the pool
    // the channel in the back wall, and the tubs under it
    bx(b, BX + 0.2, E - T, y, y + 1.25, zb, zb + 0.3, poros);
    bx(b, BX + 0.2, E - T, y + 1.25, y + 1.27, zb + 0.08, zb + 0.24, P.water);
    for (const x0 of [BX + 0.3, px1 + 0.25]) for (let i = 0; i < 4; i++) {
      const a = x0 + i * 1.12;
      pool(b, a, a + 1.07, zb + 0.32, zb + 0.98, y, 0.72, tint(poros, i % 2 ? 0.02 : -0.03), 0.12);
      bx(b, a + 0.49, a + 0.59, y + 0.98, y + 1.08, zb + 0.28, zb + 0.34, SHADE);
    }
    pool(b, px0, px1, zb + 0.3, pz, y, 1.15, plaster, 0.32);
    b.stairs(3.2, 1.05, 1.1, 4, poros, { at: [(px0 + px1) / 2, y, pz + 0.55] });
    // ---- the right-hand rooms: a jar of oil, dust in a bin, a leather bag to box with
    b.loose(() => { pithos(b, [14.4, FL, 5], 0, { h: 1.2 }); });
    bx(b, 12.4, 14.6, FL, FL + 0.5, 13.6, 15, poros);
    floors(b, [[12.5, 14.5, 13.7, 14.9]], FL + 0.52, tint(P.sand, 0.04));
    b.beam([11.6, 2.5, -2.6], [15.2, 2.5, -2.6], 0.12, 0.12, P.oak, Q);
    b.loose(() => {
      b.beam([13.6, 2.5, -2.6], [13.6, 1.7, -2.6], 0.03, 0.03, P.oakDark, Q);
      b.cyl(0.24, 0.8, P.oak, { at: [13.6, 0.95, -2.6], rTop: 0.14, segs: 8, ...Q });
    });
    bx(b, 14.65, 15.15, FL, FL + 0.45, -4, 3, poros);
  },
};
