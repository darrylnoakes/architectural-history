import { P, car, coach, lamp, mix, tint, type Builder, type BuildingDef } from '@ah/kit';
import { METRE, Q, RAIL, bars, benches, boxes, carBody, carriage, onWall, people, platform, quad, range, soup, tankEngine, track, wagon, wall, wheels, type Bx, type Hole, type Rect, type Sect, type V } from './shared';

/*
 * The station house is 26 x 9 m, x -13 to 13, z -4.5 to 4.5: two storeys in the middle, a wing at each side. The platform
 * lies behind it with the running line at z = -10 and a siding beyond at z = -12.8. A goods shed stands at the right.
 */
const FL = 0.7, W = 13, C = 4.5, D = 4.5, T = 0.4, HW = 4.3, H1 = 4.5, H2 = 8.1, EDGE = -8.85, LINE = -10, SIDE = -12.75;

/** Quoins up a corner: long and short blocks in turn. */
function quoins(b: Builder, corners: readonly (readonly [number, number, 1 | -1, 1 | -1])[], y: number, h: number, color: number): void {
  const n = Math.round(h / 0.62), list: Bx[] = [];
  for (const [x, z, sx, sz] of corners) for (let i = 0; i < n; i += 1) {
    const a = i % 2 ? 0.62 : 0.4, c = i % 2 ? 0.4 : 0.62;
    list.push([x - (sx * a) / 2 + sx * 0.05, y + (i * h) / n, z - (sz * c) / 2 + sz * 0.05, a, h / n - 0.04, c]);
  }
  boxes(b, list, color);
}

/** The pierced board along the edge of the canopy: a row of points. */
function valance(b: Builder, x0: number, x1: number, y: number, z: number, color: number, gone: (x: number) => boolean): void {
  const n = Math.round((x1 - x0) / 0.55), o: number[] = [], w = (x1 - x0) / n;
  for (let i = 0; i < n; i++) {
    const a = x0 + i * w, c = a + w;
    if (gone(a)) continue;
    for (const s of [1, -1]) {
      const zz = z - s * 0.02, l = s > 0 ? c : a, r = s > 0 ? a : c;
      quad(o, [l, y - 0.2, zz], [r, y - 0.2, zz], [r, y + 0.12, zz], [l, y + 0.12, zz]);
      o.push(l, y - 0.2, zz, (a + c) / 2, y - 0.46, zz, r, y - 0.2, zz);
    }
  }
  soup(b, o, color);
}

/** The pale railcar of the 1950s in two joined cars, rounded at both ends. */
function railcar(b: Builder, x0: number, z: number): void {
  const body = mix(P.whitewash, 0x8fb2cc, 0.35), blue = 0x4f86b0, w = 1.2, L = 14.4;
  const y = RAIL + 0.62;
  for (const s of [1, -1] as const) {
    b.group({ at: [x0 + L + 0.3 + s * 0.25, 0, z], rotY: s > 0 ? 0 : Math.PI }, () => {
      const at = (x: number, k: number, top: number): Sect => [x, w * k, y, y + 1.15, y + 2.05, y + top];
      const secs = [at(0, 1, 2.55), at(L - 1.7, 1, 2.55), at(L - 0.7, 0.93, 2.5), at(L - 0.15, 0.68, 2.3), at(L, 0.4, 2.1)];
      carBody(b, secs, (i) => (i === 1 ? [blue, body, blue] : i === 2 ? [blue, 0x34414b, blue] : i === 3 ? [blue, 0x34414b, body] : [blue, body, blue]));
      for (const f of ['+z', '-z'] as const) {
        const k = f === '+z' ? 1 : -1;
        onWall(b, range(8, 1.1, L - 3).map((u): Rect => [u * k, y + 1.2, 1, 0.75]), P.windowDark, [0, 0, k * w], f, 0.02);
        onWall(b, [[(L - 2.1) * k, y + 0.1, 0.75, 1.9]], tint(body, -0.08), [0, 0, k * w], f, 0.025);
      }
      b.box(0.08, 0.6, 1.0, P.aluminium, { at: [L - 0.02, y + 0.1, 0], ...Q });
      boxes(b, [-0.62, 0.62].map((d): Bx => [L - 0.12, y + 0.66, d, 0.16, 0.2, 0.2]), P.windowLit, { under: true });
      b.box(L - 2, 0.35, 1.7, P.black, { at: [L / 2 - 0.4, RAIL + 0.28, 0], ...Q });
      wheels(b, [1.2, L - 4.2, L - 2.4], 0.38, METRE / 2, P.black, 8);
    });
  }
  b.box(0.7, 2.2, 1.9, 0x3a3f44, { at: [x0 + L + 0.3, y, z], ...Q });
}

export const railwayStation: BuildingDef = {
  id: 'railway-station',
  name: 'Station of the metre-gauge railway',
  style: 'Neoclassical railway building',
  date: '1885',
  summary:
    'The government of Charilaos Trikoupis wanted a railway round the Peloponnese, with rails only a metre apart, which are cheaper to lay. A Greek company, the SPAP, built it. Trains ran from Corinth to the Saronic shore in July 1884, and passengers went on by steamer; the line from Athens was complete in 1885. It reached Nafplio in 1886 and Patras in 1887. ' +
    'It carried currants to the ports. ' +
    'The station faces the town like a small neoclassical house, with stone corners and a row of tile ornaments along the eaves. Its other side is made for trains, with a long platform under a timber canopy. ' +
    'Little is left of the first station at Corinth: parts are of 1916 and 1929, and the main building is of 1955.',
  materials: ['plastered rubble', 'poros limestone', 'Marseilles tiles', 'terracotta', 'pine', 'cast and rolled iron', 'steel rails'],
  modelledOn: 'The corner stones, the framed windows, the edge of ornaments and the canopy with its pointed boards follow a postcard of the station at Nafplio, about 1911. The plan, the sizes and the goods shed are assumed, and the train is shorter than a real one',
  lookFor: [
    { label: 'Canopy', note: 'Rafters on iron posts keep sun and rain off the platform. The pointed boards at the edge throw the drips clear.', at: [4, 4.1, -8.5] },
    { label: 'Stationmaster’s flat', note: 'The upper floor of the middle is a home, so that someone is always there. The stationmaster had rooms upstairs at the company’s station in Athens; that he did at Corinth is assumed.', at: [0, 7.2, 4.6] },
    { label: 'Narrow track', note: 'The rails are one metre apart. On the main line built later from Athens to the north the gap is 1.435 metres, and no train could pass from one to the other.', at: [-19, 0.6, -10] },
    { label: 'Tile ornaments', note: 'Upright palm-leaf tiles along the eaves were copied from ancient temples. Potteries in Athens made them in fired clay for houses of every class.', at: [9, 5.2, 4.8] },
    { label: 'Water crane', note: 'A steam engine boils away its water and has to take on more along the way. An iron arm swings out over its tanks to fill them.', at: [-20.6, 3.4, -9.2] },
    { label: 'Goods shed', note: 'Sacks and crates are rolled across a floor level with the wagons. In late summer the railway carried currants.', at: [18.5, 3, 3.6] },
  ],
  influences: ['railway-france', 'munich-athens'],
  revisions: [
    { year: 1952, note: 'Diesel railcars took over many of the passenger trains. The first had been bought in 1937, and thirteen more came from France between 1950 and 1952. Steam engines still pulled other trains, and the first main-line diesel engines came in 1965. The state took over the company in 1954.' },
    { year: 2011, note: 'Nearly all the metre-gauge lines of the Peloponnese stopped in the winter of 2010 to 2011, when the state train company cut its costs. It suspended the trains from Corinth to Nafplio and Tripoli from 1 January 2011. The old station at Corinth had already closed to regular trains in July 2007. The windows are boarded and the rails rust.' },
  ],
  build(b) {
    const open = b.cutaway, diesel = b.since(1952), shut = b.since(2011);
    const plaster = shut ? mix(P.intonacoCream, P.concrete, 0.42) : mix(P.intonacoCream, P.intonacoRose, 0.3), stone = P.porosStone, tile = P.marseillesTile, trim = shut ? 0x6f7a68 : P.shutterGreen;
    const glass = shut ? P.oakSilver : P.windowDark;
    // ---- trees and lamps, which are the same at every date
    for (const [x, z, h] of [[-18.6, 1, 6.4], [-16.6, 8.6, 5.6], [17.4, 9.6, 5.8]] as const) b.tree(h, { at: [x, 0, z], kind: 'pine' });
    for (const x of [-8, 8]) lamp(b, 'gas', [x, 0, 6.6], 0);
    // ---- the track: the planner's rails carry on at both edges
    const rail = shut ? P.rust : undefined;
    track(b, [[-22, LINE], [22, LINE]], METRE, { rail });
    const S = 7, curve = range(S, 0, 1).map((t): [number, number] => [-8 + t * 13, LINE + (SIDE - LINE) * (3 * t * t - 2 * t * t * t)]);
    track(b, [...curve, [20.6, SIDE]], METRE, { rail });
    b.box(0.3, 0.45, 1.9, P.oakDark, { at: [20.8, 0.85, SIDE], ...Q });
    boxes(b, [-0.55, 0.55].map((d): Bx => [20.9, 0, SIDE + d, 0.22, 1.2, 0.18]), P.rust);
    platform(b, -21.5, 13.4, EDGE, -D, FL, '-z', tint(stone, -0.06), tint(P.gravel, 0.06), tint(P.citadelStone, 0.06));

    // ---- the house: a plinth, the walls with their openings, floors
    b.box(W * 2 + 0.24, FL, D * 2 + 0.24, tint(stone, -0.03), { at: [0, 0, 0], ...Q });
    b.deck(W * 2, D * 2, FL, {});
    const win = (u: number): Hole => ({ u, y: 0.95, w: 1.05, h: 2, fill: glass, frame: stone, bars: shut ? undefined : trim });
    const door = (u: number, w = 1.3, h = 2.7): Hole => ({ u, w, h, fill: shut ? P.oakSilver : undefined, frame: stone });
    const wing = W - C;
    wall(b, [-W, D - T / 2], [-C, D - T / 2], FL, HW, T, plaster, [win(1.6), win(4.25), win(6.9)]);
    wall(b, [C, D - T / 2], [W, D - T / 2], FL, HW, T, plaster, [win(1.6), win(4.25), win(6.9)]);
    wall(b, [W, T / 2 - D], [C, T / 2 - D], FL, HW, T, plaster, [win(1.6), door(4.25), win(6.9)]);
    wall(b, [-C, T / 2 - D], [-W, T / 2 - D], FL, HW, T, plaster, [win(1.6), door(4.25), win(6.9)]);
    wall(b, [W - T / 2, D], [W - T / 2, -D], FL, HW, T, plaster, [win(2.7), win(6.3)]);
    wall(b, [-W + T / 2, -D], [-W + T / 2, D], FL, HW, T, plaster, [win(2.7), win(6.3)]);
    // the middle stands forward a little on the square and rises to two floors
    const F = D + 0.35;
    wall(b, [-C, F - T / 2], [C, F - T / 2], FL, H1, T, plaster, [{ u: 1.55, y: 0.95, w: 1.05, h: 2.1, round: true, fill: glass, frame: stone }, { u: 4.5, w: 1.6, h: 3.1, round: true, fill: shut ? P.oakSilver : undefined, frame: stone }, { u: 7.45, y: 0.95, w: 1.05, h: 2.1, round: true, fill: glass, frame: stone }]);
    wall(b, [C, T / 2 - D], [-C, T / 2 - D], FL, H1, T, plaster, [door(1.8), door(4.5, 1.5), door(7.2)]);
    for (const s of [1, -1] as const) {
      const p: [number, number] = [s * (C - T / 2), s * (s > 0 ? F : D)], q: [number, number] = [s * (C - T / 2), -s * (s > 0 ? D : F)];
      wall(b, p, q, FL, H1, T, plaster, [{ u: s > 0 ? F : D, w: 1.4, h: 2.5 }], false);
      wall(b, p, q, FL + H1, H2 - H1, T, plaster, [{ u: s > 0 ? F - 1.4 : D - 1.7, y: 0.9, w: 0.9, h: 1.6, fill: glass }], false);
    }
    const up = (u: number): Hole => ({ u, y: 0.8, w: 1, h: 1.75, fill: glass, frame: stone, bars: shut ? undefined : trim });
    wall(b, [-C, F - T / 2], [C, F - T / 2], FL + H1, H2 - H1, T, plaster, [up(1.55), up(4.5), up(7.45)], false);
    wall(b, [C, T / 2 - D], [-C, T / 2 - D], FL + H1, H2 - H1, T, plaster, [up(1.8), up(4.5), up(7.2)], false);
    b.box(C * 2 - T, 0.2, F + D - T, P.pine, { at: [0, FL + H1 - 0.2, (F - D) / 2], ...Q });
    // string course, cornices and quoins
    boxes(b, [[0, FL + H1 - 0.14, F + 0.02, C * 2 + 0.16, 0.24, 0.2], [0, FL + H1 - 0.14, -D - 0.02, C * 2 + 0.16, 0.24, 0.2]], stone, { under: true });
    const cor = (x: number, z: number, w: number, d: number, y: number): Bx[] => [[x, y, z + d / 2, w + 0.5, 0.26, 0.5], [x, y, z - d / 2, w + 0.5, 0.26, 0.5], [x + w / 2, y, z, 0.5, 0.26, d - 0.5], [x - w / 2, y, z, 0.5, 0.26, d - 0.5]];
    boxes(b, [...cor((W + C) / 2, 0, wing, D * 2, FL + HW), ...cor(-(W + C) / 2, 0, wing, D * 2, FL + HW)].filter(([x, , z, w]) => !(w === 0.5 && z === 0 && Math.abs(x) < C + 0.1)), stone, { under: true });
    boxes(b, cor(0, (F - D) / 2, C * 2, F + D, FL + H2), stone, { under: true });
    quoins(b, [[W, D, 1, 1], [-W, D, -1, 1], [W, -D, 1, -1], [-W, -D, -1, -1]], FL, HW, stone);
    quoins(b, [[C, F, 1, 1], [-C, F, -1, 1]], FL, H2, stone);
    quoins(b, [[C, -D, 1, -1], [-C, -D, -1, -1]], FL + H1, H2 - H1, stone);

    // ---- roofs, off when opened
    if (!open) {
      for (const s of [1, -1]) b.tileRoof(wing + 0.35, D * 2 + 0.3, 1.5, tile, { at: [s * ((W + C) / 2 + 0.05), FL + HW + 0.26, 0], form: 'hip', detail: 'low', overhang: 0.12, antefixes: [s > 0 ? '+x' : '-x', '+z', '-z'], antefix: P.terracotta });
      b.tileRoof(C * 2 + 0.3, F + D + 0.3, 1.45, tile, { at: [0, FL + H2 + 0.26, (F - D) / 2], ridge: 'z', detail: 'low', overhang: 0.1, wall: plaster, antefixes: ['+x', '-x'], antefix: P.terracotta });
      for (const [x, y] of [[-9, FL + HW + 1.1], [2.6, FL + H2 + 0.7]] as const) b.chimney(0.55, 1.7, 0.55, plaster, { at: [x, y, -2.2], pots: 1 });
    }
    b.pediment(C * 2 + 0.5, 1.5, stone, { at: [0, FL + H2 + 0.26, F + 0.06], out: 0.2, ornaments: 'palmette', ...Q });
    // a clock on the platform side and a blank name board on each end
    b.panel(0.95, 0.95, stone, { at: [0, FL + H1 + 2.75, -D], facing: '-z', shape: 'circle', depth: 0.1 });
    b.panel(0.76, 0.76, P.white, { at: [0, FL + H1 + 2.84, -D], facing: '-z', shape: 'circle', depth: 0.13 });
    bars(b, [[[0, FL + H1 + 3.22, -D - 0.15], [0.02, FL + H1 + 3.5, -D - 0.15]], [[0, FL + H1 + 3.22, -D - 0.15], [-0.18, FL + H1 + 3.14, -D - 0.15]]], 0.02, P.black);
    for (const f of ['+x', '-x'] as const) b.panel(2.4, 0.5, shut ? P.oakSilver : 0x2f4f7a, { at: [f === '+x' ? W : -W, FL + 3.45, 0], facing: f, depth: 0.06 });

    // ---- the canopy along the platform
    const cx0 = -W, cx1 = W, zi = -D - 0.05, zo = -8.35, yi = FL + 3.85, yo = FL + 3.25, iron = shut ? P.rust : P.castIron, roof: number[] = [], under: number[] = [];
    quad(roof, [cx1, yi, zi], [cx1, yo, zo], [cx0, yo, zo], [cx0, yi, zi]);
    quad(under, [cx0, yi - 0.1, zi], [cx0, yo - 0.1, zo], [cx1, yo - 0.1, zo], [cx1, yi - 0.1, zi]);
    for (const [x, s] of [[cx0, 1], [cx1, -1]] as const) { const p: V[] = [[x, yi - 0.1, zi], [x, yi, zi], [x, yo, zo], [x, yo - 0.1, zo]]; s > 0 ? quad(roof, p[0], p[1], p[2], p[3]) : quad(roof, p[3], p[2], p[1], p[0]); }
    soup(b, roof, shut ? P.rust : P.tinSheet);
    soup(b, under, shut ? P.oakSilver : P.pine);
    bars(b, range(27, cx0 + 0.1, cx1 - 0.1).map((x): [V, V] => [[x, yi - 0.15, zi], [x, yo - 0.15, zo]]), 0.06, shut ? P.oakSilver : tint(P.pine, -0.08));
    const px = range(7, cx0 + 0.6, cx1 - 0.6), pz = -7.55, py = FL + 2.98;
    for (const x of px) b.lathe([[0.17, 0], [0.17, 0.35], [0.08, 0.5], [0.07, 2.4], [0.14, 2.52]], iron, { at: [x, FL, pz], segs: 6, ...Q });
    boxes(b, [...px.map((x): Bx => [x, FL + 2.5, pz, 0.11, 0.7, 0.11]), [0, py, pz, cx1 - cx0, 0.14, 0.14]], iron, { under: true });
    bars(b, px.flatMap((x): [V, V][] => [-1, 1].filter((s) => Math.abs(x + s * 0.8) < W).map((s): [V, V] => [[x, FL + 2.3, pz], [x + s * 0.7, py, pz]])), 0.04, iron);
    valance(b, cx0, cx1, yo - 0.05, zo - 0.04, shut ? P.oakSilver : tint(P.pine, 0.12), (x) => shut && (Math.abs(x - 5) < 1.4 || Math.abs(x + 9.3) < 0.8));
    for (const x of px) b.collider(0.3, 0.3, { at: [x, 0, pz] });

    // ---- inside: hall with the ticket window, waiting room at the right, office at the left, the flat above
    boxes(b, [[0, FL, 0, C * 2 - 0.8, 0.03, D * 2 - 0.8], [(W + C) / 2, FL, 0, wing - 0.4, 0.03, D * 2 - 0.8]], P.terrazzo);
    boxes(b, [[-(W + C) / 2, FL, 0, wing - 0.4, 0.03, D * 2 - 0.8], [0, FL + H1, 0.17, C * 2 - 0.8, 0.03, D * 2 - 0.5]], tint(P.pine, -0.04));
    if (!shut) {
      wall(b, [-8.6, D - T], [-8.6, T - D], FL, 3.4, 0.2, plaster, [{ u: 2, w: 1, h: 2.2 }], false);
      b.loose(() => {
        boxes(b, [[-5.6, FL, -1.2, 0.7, 1.05, 3.4], [-11, FL + 0.72, 1.2, 1.6, 0.08, 0.9], [-11.7, FL, 1.2, 0.1, 0.72, 0.8], [-10.3, FL, 1.2, 0.1, 0.72, 0.8], [-12.2, FL, -2.4, 0.6, 1.9, 1.8], [-7.2, FL, 3.4, 2, 1.8, 0.5]], P.oak, { under: true });
        boxes(b, [[-11, FL + 0.8, 1.2, 0.5, 0.24, 0.3], [-10.6, FL + 0.8, 1, 0.16, 0.3, 0.16]], P.gold);
        benches(b, [[8.6, FL, 3.3], [11, FL, 3.3], [8.6, FL, 0.6], [11, FL, 0.6], [6.2, FL, -3.3], [11, FL, -3.3]], P.oak, 2);
      });
      b.cyl(0.28, 1.5, P.castIron, { at: [5.6, FL, 0.6], segs: 8, ...Q });
      const y2 = FL + H1 + 0.03;
      wall(b, [0.4, F - T], [0.4, T - D], FL + H1, open ? 2.6 : 3.4, 0.16, plaster, [{ u: 5, w: 0.9, h: 2.1 }], false);
      b.loose(() => {
        boxes(b, [[2.9, y2, 3, 1.5, 0.45, 2], [-2.2, y2 + 0.72, 1.6, 1.5, 0.07, 1], [-2.8, y2, 1.6, 0.1, 0.72, 0.8], [-1.6, y2, 1.6, 0.1, 0.72, 0.8], [3.8, y2, -1.8, 0.6, 1.9, 1.5], [-3.6, y2, -3, 0.8, 0.85, 1.7]], P.oak, { under: true });
        boxes(b, [[2.9, y2 + 0.45, 3, 1.4, 0.16, 1.9]], P.whiteRender);
      });
    }

    // ---- steps to the square, the goods shed and its loading floor
    b.stairs(3, FL, 1.4, 4, tint(stone, 0.04), { at: [0, 0, F + 0.8] });
    const gx = 18.4, gy = 0.9, shed = shut ? P.oakSilver : mix(P.oak, P.barnRed, 0.4);
    b.box(6.4, gy, 9.6, tint(stone, -0.08), { at: [gx, 0, -1.4], ...Q });
    b.deck(6.4, 9.6, gy, { at: [gx, 0, -1.4] });
    wall(b, [gx - 2.8, 3], [gx + 2.8, 3], gy, 3, 0.25, shed, [{ u: 2.8, w: 2.2, h: 2.4, fill: tint(shed, -0.08) }]);
    wall(b, [gx + 2.8, 3], [gx + 2.8, -3.4], gy, 3, 0.25, shed);
    wall(b, [gx - 2.8, -3.4], [gx - 2.8, 3], gy, 3, 0.25, shed);
    wall(b, [gx + 2.8, -3.4], [gx - 2.8, -3.4], gy, 3, 0.25, shed, [{ u: 2.8, w: 2.2, h: 2.4, fill: shut ? tint(shed, -0.08) : undefined }]);
    const seams = range(9, -2.6, 2.6).map((u): Rect => [u, 0, 0.05, 2.95]);
    onWall(b, seams.filter(([u]) => Math.abs(u) > 1.2), tint(shed, -0.09), [gx, gy, 3.125], '+z', 0.01);
    onWall(b, [...seams, [-2.9, 0, 0.05, 2.95], [2.9, 0, 0.05, 2.95]], tint(shed, -0.09), [gx + 2.925, gy, -0.2], '+x', 0.01);
    if (!open) b.tileRoof(5.7, 6.5, 1.4, tile, { at: [gx, gy + 3, -0.2], ridge: 'z', detail: 'low', overhang: 0.45, wall: shed });
    if (!shut) {
      b.loose(() => {
        boxes(b, [[gx - 1.6, gy, 1.6, 1.4, 0.9, 1.1], [gx - 1.5, gy + 0.9, 1.6, 1, 0.7, 0.9], [gx + 1.7, gy, -0.6, 1, 1, 1], [gx + 1.5, gy, -4.7, 1, 0.8, 0.8]], P.pine);
        const sacks: [number, number, number][] = [[-1.7, 0, -0.9], [-1, 0, -0.9], [-1.35, 0.38, -0.9], [-1.7, 0, -1.9], [-1, 0, -1.9], [-1.8, 0, -5], [-1.1, 0, -5], [-1.45, 0.38, -5]];
        for (const [x, y, z] of sacks) b.blob(0.42, P.linenSail, { at: [gx + x, gy + y + 0.24, z], stretch: [0.9, 0.55, 1.15], detail: 0, ...Q });
      });
    }

    // ---- the water crane at the end of the platform
    b.cyl(0.24, 0.4, iron, { at: [-20.6, FL, -8.1], segs: 8, ...Q });
    b.cyl(0.13, 2.7, iron, { at: [-20.6, FL, -8.1], segs: 8, ...Q });
    boxes(b, [[-20.6, 3.25, -8.75, 0.2, 0.2, 1.5]], iron, { under: true });
    if (!shut) boxes(b, [[-20.6, 2.5, -9.45, 0.18, 0.85, 0.18]], P.oakDark, { under: true });

    // ---- trains, passengers, the square
    if (!diesel) {
      tankEngine(b, -21, LINE, mix(P.doorGreen, P.black, 0.5));
      for (const [i, c] of [P.oak, mix(P.doorGreen, P.oak, 0.35), P.oak].entries()) carriage(b, -9.1 + i * 8.5, LINE, 8.2, c, tint(c, 0.12));
    } else if (!shut) b.loose(() => { railcar(b, -15, LINE); });
    if (!shut) {
      wagon(b, 10.5, SIDE, 0x8a4f3a);
      wagon(b, 16.4, SIDE, 0x6f6a5c);
      people(b, [[-6, FL, -6.4], [-1.6, FL, -7], [2.3, FL, -6.2], [6.9, FL, -7.1], [-15.4, FL, -7.3], [1, FL, 1.2], [-1.6, 0, 8.4], [9, 0, 7.4], [16.8, gy, -5.4]], [0x3d4a5c, P.linenSail, P.oakDark, 0x7a4a44, 0x4f5a4a]);
      b.loose(() => {
        benches(b, [[-10.4, FL, -5.15], [-6.4, FL, -5.15], [6.4, FL, -5.15], [10.4, FL, -5.15]], trim, 1.8);
        boxes(b, [[3.6, FL, -6.8, 0.9, 0.5, 0.5], [3.7, FL + 0.5, -6.8, 0.6, 0.35, 0.4], [-14.2, FL, -6, 1.1, 0.6, 0.6]], P.cedar);
      });
      if (diesel) car(b, 'sixties', 0x8fa6a0, [-6.6, 0, 9.6], Math.PI / 2);
      else coach(b, [-6.4, 0, 9.4], Math.PI / 2, { color: 0x4a2f2a });
    }
    // the railings of the square
    const zf = 4.2, posts = [...range(6, -21.6, -W - 0.4)];
    bars(b, [...posts.flatMap((x): [V, V][] => [[[x, 0, zf], [x, 1.35, zf]]]), [[-21.6, 1.2, zf], [-W, 1.2, zf]], [[-21.6, 0.35, zf], [-W, 0.35, zf]], ...range(18, -21.3, -W - 0.2).map((x): [V, V] => [[x, 0.35, zf], [x, 1.3, zf]])], 0.035, iron);
    b.collider(8.6, 0.15, { at: [-17.3, 0, zf] });
    for (const x of [-9, 0, 9]) { b.cyl(0.13, 0.2, shut ? P.iron : P.windowLit, { at: [x, FL + 2.75, -6.4], segs: 6, ...Q }); boxes(b, [[x, FL + 2.95, -6.4, 0.04, 0.6, 0.04]], P.iron); if (!shut) b.light([x, FL, -6.4], 4.5, 0xffc070); }
    b.lasting(() => { if (shut) for (let i = 0; i < 26; i++) b.blob(b.range(0.18, 0.5), b.pick([P.summerGrass, P.bathaScrub, P.oliveLeaf]), { at: [i % 3 ? b.range(-21, 21) : b.range(6, 20), b.range(0.2, 0.3), (i % 3 ? LINE : SIDE) + b.range(-0.35, 0.35)], stretch: [1.2, 0.8, 1], detail: 0 }); });
  },
};
