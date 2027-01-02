import { P, cisternHead, donkey, tint, type BuildingDef } from '@ah/kit';
import { Bag, Q, SHADE, blocks, oilLamp, people, row, type Gap } from './shared';

/*
 * 18 x 14 m. Yard: x -9 to -3.6. The two-storey block: x -3.6 to 2.2, kitchen below, six rooms above on a
 * gallery over the yard. The bar runs along the street from x -3.6 to 9; the dining room is behind it.
 */
const W = -3.6, M = 2.2, E = 9, F = 7, UP = 3.5, TOP = 6.1, RED = P.frescoRed;

export const romanTavern: BuildingDef = {
  id: 'roman-tavern',
  name: 'Roman tavern with rooms',
  style: 'Roman',
  date: 'about AD 60',
  summary:
    'Rome refounded Corinth as a colony in 44 BC. Ports on two seas and games every second year brought it travellers, and the poet Horace could already joke that not everyone gets to Corinth. ' +
    'At a house like this they ate and drank behind the street counter, stabled a mule in the yard and climbed to a small room on a wooden gallery. ' +
    'No inn has been identified in Roman Corinth. The kitchen follows two buildings excavated beside its theatre, which cooked for the crowds; the bar, yard and rooms follow inns at Pompeii.',
  materials: ['rubble and mud brick', 'painted plaster', 'limestone piers', 'timber', 'curved and flat roof tiles'],
  modelledOn:
    'Buildings 1 and 3 east of the theatre at Corinth, dug in 1983 to 1985. Their domed ovens, their counter in a street window and more than 175 kg of animal bone, mostly from goats’ heads and mainly of the second century AD, are evidence of cooked food for sale. The excavators found no counters with jars there and think it likely that families lived upstairs. The jar counter and the mule yard are borrowed from Pompeii. The plan as a whole is a reconstruction.',
  influences: ['roman-colony'],
  lookFor: [
    { label: 'Counter with jars', note: 'Set in masonry, open to the street. This is the Italian type, common at Pompeii; none has been found in the shops by the Corinth theatre.', at: [4.4, 1.2, 6.3] },
    { label: 'Window for hot food', note: 'One of the Corinth buildings had such an opening 1.4 m wide, with a counter for selling to people outside.', at: [-0.8, 1.7, F + 0.2] },
    { label: 'Domed ovens', note: 'The kitchen of the other building at Corinth had three, with floors of fired clay.', at: [1.2, 1.5, -5.4] },
    { label: 'Six small rooms', note: 'Each has a bed, a door on the gallery and a shuttered window. The upper floor is assumed from inns in Italy.', at: [0.4, 4.5, 4.6] },
    { label: 'Red band', note: 'Dark paint low on the wall hid the splashes of the street. Plain stucco above was cheaper to whiten again.', at: [6.6, 0.8, F + 0.1] },
  ],
  build(b) {
    const cut = b.cutaway, B = new Bag(b), st = P.stucco, stone = P.porosStone, wood = P.oak, dark = P.oakDark, floor = P.terrazzo;
    B.box(-E - 0.1, E + 0.1, 0, 0.12, -F - 0.1, F + 0.1, tint(P.cobble, 0.1));
    B.floor(W, E - 0.3, -F + 0.3, F - 0.3, 0.14, floor);
    /** A plastered wall with its red band on the outer side. */
    const band = (s: '+z' | '-z' | '+x' | '-x', d: number, a: number, e: number, gaps: Gap[] = []) => {
      let p = a;
      for (const [q, w, sill] of [...gaps.filter((g) => g[2] < 1), [e, 0, 0, 0] as Gap]) { void sill; if (q - w / 2 > p) B.pane(s, (p + q - w / 2) / 2, d + 0.015, q - w / 2 - p, 0.12, 0.98, RED); p = q + w / 2; }
    };
    // ---- the street front
    const west: Gap[] = [[-0.8, 1.4, 0.9, 1.5]], east: Gap[] = [[4.5, 3.4, 0, 2.7], [7.6, 1.2, 0, 2.4]];
    B.wall(W, M, F - 0.4, F, 0.12, UP - 0.2, st, west);
    band('+z', F, W, M); band('+z', F, M, E, east);
    B.box(-1.7, 0.1, 0.98, 1.08, F - 0.5, F + 0.28, wood, { under: true });
    B.box(-1.75, 0.15, 2.55, 2.63, F, F + 0.75, wood, { under: true });
    const cutY = 1.1;
    B.wall(M, E, F - 0.4, F, 0.12, cut ? cutY : 3.0, st, east);
    B.wall(-F, F, E - 0.4, E, 0.12, cut ? cutY : 3.0, st, cut ? [] : [[-3, 0.7, 1.7, 0.6], [0.5, 0.7, 1.7, 0.6]], true);
    band('+x', E, -F, F);
    if (!cut) for (const z of [-3, 0.5]) B.box(E - 0.2, E - 0.14, 1.8, 2.45, z - 0.35, z + 0.35, dark);
    B.wall(W, E, -F, -F + 0.4, 0.12, cut ? cutY : 3.0, st);
    if (cut) B.wall(W, M, -F, -F + 0.4, cutY, UP - 0.2, st);
    band('-z', F, -E, E);
    // ---- the counter: an L of masonry with five jars let into its top
    const top = (x0: number, x1: number, z0: number, z1: number) => { B.box(x0, x1, 0.14, 0.92, z0, z1, RED); B.box(x0 - 0.05, x1 + 0.05, 0.92, 1.0, z0 - 0.05, z1 + 0.05, P.marble, { under: true }); };
    top(3.0, 5.3, 5.95, 6.65); top(3.0, 3.7, 4.2, 5.9);
    for (const [x, z] of [[4.05, 6.3], [4.85, 6.3], [3.35, 6.3], [3.35, 5.4], [3.35, 4.7]]) b.cyl(0.24, 0.05, P.terracotta, { at: [x, 1.0, z], segs: 9, ...Q }).cyl(0.17, 0.012, SHADE, { at: [x, 1.05, z], segs: 9, ...Q });
    // a rack of wine jars, two tables with benches
    B.loose(() => { B.box(8.2, 8.5, 0.14, 0.5, 3.2, 5.8, wood); });
    b.loose(() => { for (const z of row(5, 3.5, 5.5)) b.lathe([[0.05, 0], [0.17, 0.35], [0.17, 0.62], [0.07, 0.75], [0.09, 0.95]], P.terracotta, { at: [8.1, 0.14, z], segs: 6, ...Q }); });
    const table = (x: number, z: number) => B.loose(() => { B.box(x - 0.6, x + 0.6, 0.7, 0.78, z - 0.35, z + 0.35, P.pine, { under: true }); for (const k of [-0.45, 0.45]) B.box(x + k - 0.06, x + k + 0.06, 0.14, 0.7, z - 0.25, z + 0.25, wood); for (const k of [-0.65, 0.65]) B.box(x - 0.6, x + 0.6, 0.14, 0.56, z + k - 0.14, z + k + 0.14, wood); });
    table(6.4, 3.9);
    // ---- between bar, dining room and kitchen
    const h1 = cut ? 1.6 : 2.95;
    B.wall(M, E - 0.4, 2.2, 2.5, 0.14, h1, st, [[4.2, 1.2, 0, 2.2]]);
    B.wall(W, M, 2.2, 2.5, 0.14, UP - 0.2, st, [[0.8, 1.1, 0, 2.1]]);
    for (const z of [6.7, 4.6, 2.35, -2.1, -6.7]) B.box(M - 0.25, M + 0.25, 0.14, UP - 0.45, z - 0.25, z + 0.25, stone);
    B.box(M - 0.2, M + 0.2, UP - 0.45, UP - 0.2, -F, F, wood, { under: true });
    // the wall between the piers is left out of the opened view, so that the kitchen shows
    if (!cut) B.wall(-F, 2.3, M - 0.15, M + 0.15, 0.14, UP - 0.45, st, [[-0.8, 1.1, 0, 2.1]], true);
    // dining room: three couches of masonry round a table, and a painted wall
    for (const [x0, x1, z0, z1, c] of [[3.6, 8.4, -6.5, -5.3, RED], [3.6, 4.8, -5.3, -2.3, P.frescoOchre], [7.2, 8.4, -5.3, -2.3, P.frescoOchre]] as const) { B.box(x0, x1, 0.14, 0.55, z0, z1, st); B.loose(() => { B.box(x0 + 0.05, x1 - 0.05, 0.55, 0.68, z0 + 0.05, z1 - 0.05, c); }); }
    b.loose(() => { b.cyl(0.5, 0.08, P.marble, { at: [6, 0.62, -4], segs: 10, ...Q }).cyl(0.1, 0.5, P.marble, { at: [6, 0.14, -4], segs: 6, ...Q }); });
    table(5.3, 0.9);
    // ---- kitchen: three domed ovens, a raised hearth, firewood
    for (const x of [-2.55, -0.65, 1.2]) {
      b.cyl(0.88, 0.5, P.rubble, { at: [x, 0.14, -5.65], segs: 10, ...Q }).dome(0.82, tint(P.terracotta, -0.05), { at: [x, 0.64, -5.65], segs: 10, ...Q });
      B.box(x - 0.24, x + 0.24, 0.64, 1.06, -5.0, -4.8, SHADE);
    }
    B.box(-3.25, -2.4, 0.14, 0.9, -3.2, -1.2, P.brickRed); B.box(-3.1, -2.55, 0.9, 0.95, -3, -1.4, SHADE);
    B.loose(() => { B.box(-3.2, -2.3, 0.14, 0.9, 0.3, 1.9, dark); });
    b.loose(() => { for (const x of [-2.6, -0.4]) b.lathe([[0.2, 0], [0.42, 0.4], [0.4, 0.75], [0.24, 0.95], [0.3, 1.05]], P.terracotta, { at: [x, 0.14, 4], segs: 8, ...Q }); });
    // ---- the wall to the yard, the upper floor and its gallery
    B.wall(-F, F, W, W + 0.35, 0.12, UP - 0.2, st, [[1.3, 1.1, 0, 2.2], [-4.6, 0.6, 1.8, 0.6]], true);
    B.box(W - 1.15, M + 0.1, UP - 0.2, UP, -F, F, wood, { under: true });
    const zs = row(7, -F, F), lim = 0.1; // rooms with z beyond `lim` are opened
    const low = UP + 1.0;
    const doors: Gap[] = zs.slice(0, 6).map((z) => [z + 0.75, 0.8, 0, 1.95]);
    const wins: Gap[] = zs.slice(0, 6).map((z) => [z + 1.17, 0.6, 0.95, 0.75]);
    const parts: [number, number, number][] = cut ? [[-F, zs[3], TOP], [zs[3], F, low]] : [[-F, F, TOP]];
    for (const [a, e, y] of parts) {
      B.wall(a, e, W, W + 0.2, UP, y, st, doors.filter((d) => d[0] > a && d[0] < e), true);
      B.wall(a, e, M - 0.2, M, UP, Math.min(y, TOP - 0.4), st, y > low ? wins.filter((d) => d[0] > a && d[0] < e) : [], true);
    }
    B.wall(W + 0.2, M - 0.2, F - 0.22, F, UP, cut ? low : TOP - 0.35, st, cut ? [] : [[-1.9, 0.7, 0.95, 0.85], [0.5, 0.7, 0.95, 0.85]]);
    if (!cut) for (const x of [-1.9, 0.5]) for (const k of [-1, 1]) B.box(x + k * 0.55 - 0.18, x + k * 0.55 + 0.18, UP + 0.95, UP + 1.8, F, F + 0.05, wood);
    B.wall(W + 0.2, M - 0.2, -F, -F + 0.22, UP, TOP - 0.35, st, [[-0.7, 0.7, 0.95, 0.75]]);
    for (const z of zs.slice(1, 6)) B.box(W + 0.2, M - 0.2, UP, cut && z > lim ? low : TOP - 0.4, z - 0.07, z + 0.07, tint(st, -0.04));
    if (cut) B.box(W + 0.2, M - 0.2, UP, TOP - 0.36, zs[3] - 0.08, zs[3] + 0.08, st);
    B.box(W - 0.02, M + 0.03, UP - 0.22, UP - 0.04, F - 0.01, F + 0.04, wood);
    for (const z of zs.slice(cut ? 3 : 6, 6)) { B.bed(0.9, UP, z + 0.72, Math.PI, wood, z > 4 ? RED : P.frescoOchre, 0.8, 1.9); B.loose(() => { B.box(-2.9, -2.4, UP, UP + 0.45, z + 1.5, z + 2, dark); }); b.loose(() => { b.cyl(0.13, 0.3, P.terracotta, { at: [-2.65, UP + 0.45, z + 1.75], segs: 6, rTop: 0.07, ...Q }); }); }
    for (const d of doors) if (!(cut && d[0] > lim)) B.box(W + 0.06, W + 0.1, UP, UP + 1.95, d[0] - 0.4, d[0] + 0.4, dark);
    for (const w of wins) if (!(cut && w[0] > lim)) B.box(M - 0.12, M - 0.08, UP + 0.95, UP + 1.7, w[0] - 0.3, w[0] + 0.3, dark);
    // gallery: posts, rail, stair
    const gx = W - 1.05;
    for (const z of row(7, -F + 0.1, F - 0.5)) { B.box(gx - 0.08, gx + 0.08, 0.12, UP - 0.2, z - 0.08, z + 0.08, wood); B.box(gx - 0.06, gx + 0.06, UP, cut && z > 0.3 ? UP + 1.0 : TOP - 0.42, z - 0.06, z + 0.06, wood); }
    for (const [a, e] of [[-F, -2.4], [-1.4, F - 0.1]]) for (const y of [0.45, 0.92]) B.box(gx - 0.035, gx + 0.035, UP + y, UP + y + 0.07, a, e, wood, { under: true });
    for (let k = 0; k < 14; k++) B.box(gx - 1.05, gx - 0.1, 0.12 + k * 0.242, 0.42 + k * 0.242, 3.4 - k * 0.38, 3.8 - k * 0.38, wood, { under: true });
    B.box(gx - 1.05, gx - 0.05, UP - 0.16, UP, -2.6, -1.5, wood, { under: true }); B.box(gx - 1.0, gx - 0.88, 0.12, UP - 0.1, -2.55, -2.43, wood);
    B.rod([gx - 1.02, 1.2, 3.7], [gx - 1.02, UP + 0.95, -1.5], 0.06, wood);
    // ---- the yard
    B.wall(-E, W, F - 0.35, F, 0.12, 2.7, st, [[-6.6, 2.3, 0, 9]]); B.box(-7.95, -5.25, 2.7, 2.95, F - 0.4, F + 0.05, wood, { under: true });
    band('+z', F, -E, W, [[-6.6, 2.3, 0, 9]]);
    B.wall(-F, F - 0.35, -E, -E + 0.35, 0.12, 2.7, st, [], true); B.wall(-E, W, -F, -F + 0.35, 0.12, 2.7, st);
    band('-x', E, -F, F);
    for (const [x0, x1, z0, z1] of [[-E - 0.05, -7.75, F - 0.42, F + 0.07], [-5.45, W, F - 0.42, F + 0.07], [-E - 0.05, -E + 0.42, -F, F - 0.42], [-E + 0.42, W, -F - 0.05, -F + 0.42]]) if (z1 < F) B.box(x0, x1, 2.7, 2.82, z0, z1, P.romanTile, { under: true });
    for (const k of [-1, 1]) B.box(-6.6 + k * 1.15 - 0.03, -6.6 + k * 1.15 + 0.03, 0.2, 2.6, F - 1.45, F - 0.35, dark);
    b.tileRoof(3.4, 6.6, 0.8, P.romanTile, { at: [-7.0, 2.45, -3.6], form: 'shed', high: '-x', system: 'laconian', detail: 'low', overhang: 0.15, ...Q });
    for (const z of [-6.4, -3.6, -0.6]) B.box(-5.5, -5.34, 0.12, 2.5, z - 0.08, z + 0.08, wood);
    B.box(-8.6, -8.0, 0.12, 0.75, -6.3, -0.9, P.rubble); B.loose(() => { B.floor(-8.5, -8.1, -6.2, -1, 0.76, P.reed); });
    donkey(b, [-6.9, 0.12, -3.2], -Math.PI / 2); donkey(b, [-6.9, 0.12, -5.1], -Math.PI / 2 + 0.15, { panniers: false });
    b.lasting(() => { cisternHead(b, [-7.7, 0.12, 2.6], 0.4, { r: 0.5, trough: false }); });
    // ---- roofs
    if (!cut) {
      b.tileRoof(M - W + 1.15, 14, 1.55, P.romanTile, { at: [(M + W - 1.15) / 2, TOP - 0.35, 0], ridge: 'z', system: 'laconian', detail: 'low', overhang: 0.35, wall: st, ...Q });
      b.tileRoof(E - M, 14, 1.2, P.romanTile, { at: [(E + M) / 2, 3.0, 0], form: 'shed', high: '-x', system: 'laconian', detail: 'low', overhang: 0.25, wall: st, ...Q });
    } else b.tileRoof(M - W + 1.15, 7, 1.55, P.romanTile, { at: [(M + W - 1.15) / 2, TOP - 0.35, -3.5], ridge: 'z', system: 'laconian', detail: 'low', overhang: 0.1, wall: st, ...Q });
    B.flush();
    if (!cut) oilLamp(b, 4.6, 2.35, 6.85, 2.82, 0.14, 2.6); else b.light([4.6, 0.14, 6.85], 2.6, 0xffbf7a); // no lintel to hang it from in the opened view
    oilLamp(b, -0.8, 2.15, 6.3, 3.3, 0.14, 1.8); oilLamp(b, -6.6, 2.2, 6.8, 2.7, 0.14, 2.2);
    people(b, [[4.1, 0.14, 5.2, RED], [-0.9, 0.14, 5.5, P.stucco], [-5.6, 0.12, 4.7, P.frescoOchre], [6.4, 0.14, 4.9, P.stucco]]);
    b.collider(12.7, 13.9, { at: [2.7, 0, 0] }); b.collider(0.4, 13.9, { at: [-8.8, 0, 0] }); b.collider(5.3, 0.4, { at: [-6.3, 0, -6.8] });
    blocks(B, '+z', F, W, W + 0.45, [[0.12, 1.1, 0.5], [1.1, 2.1, 0.5], [2.1, 3.2, 0.5]], stone, 4); B.flush();
  },
};
