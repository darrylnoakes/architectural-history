import { P, mix, tint, type BuildingDef } from '@ah/kit';
import { Bag, DARK, STILL, boxes, bars, fill, grid, ground, heap, lorry, people, pots, smoke, walls, type Bx, type Gap, type V } from './shared';

const X0 = -14.7, X1 = 6, Z0 = -11, Z1 = 5, H = 5.2, N = 4, T = (Z1 - Z0) / N, UP = 2.2, CUT = -5;

export const cannery: BuildingDef = {
  id: 'cannery',
  name: 'Tomato cannery',
  style: 'Interwar industrial',
  date: 'about 1930',
  summary:
    'Growers of the plain now raise tomatoes for the tin as well as grapes. For a few hot weeks a year the fruit comes in by the cartload, and is washed, sorted by hand, boiled down to paste and sealed in tins before it can rot. ' +
    'Much of the work at the tables is done by women, hired for the season. ' +
    'The boiler needs a tall chimney, and the hall has a roof like the teeth of a saw, with glass on the side away from the sun.',
  materials: ['plastered brick', 'reinforced concrete', 'fired brick', 'corrugated sheet', 'glass'],
  modelledOn:
    'A general type, after the canneries of the Argolid. Kyknos, usually called the oldest canning firm in Greece, dates its first statute to 1 April 1915 and its first factory at Nafplio to 1928, with what it calls the first rapid machines in Greece for boiling down the juice, and tins made in the same works. The sawtooth roof, the plan and the height of the chimney are assumed.',
  lookFor: [
    { label: 'Sawtooth roof', note: 'Each tooth has a wall of glass to the north. It gives an even light all day without the heat of the sun.', at: [-10, 7.9, -3] },
    { label: 'Brick chimney', note: 'About 24 m tall here. Height gives the draught that makes a boiler burn well.', at: [11, 22, -7.5] },
    { label: 'Sorting tables', note: 'Green and spoilt fruit is picked out by hand as the tomatoes roll by.', at: [0.5, 2.0, 1.6] },
    { label: 'Boiling pans', note: 'Closed pans heated by steam. With the air pumped out the juice boils at a lower heat, and keeps its colour.', at: [2.2, 4.2, -7.6] },
    { label: 'Loading dock', note: 'As high as the bed of a lorry, so that crates slide straight on and off.', at: [8.2, 1.9, 1.6] },
  ],
  build(b) {
    const open = b.cutaway, wall = mix(P.intonacoOchre, P.stuccoIvory, 0.45), con = P.concreteRaw, w = X1 - X0, tom = 0xc23b2a, t = 0.35, xe = open ? CUT : X1;
    ground(b, [[-15, 11], [15, 11], [15, -11], [-15, -11]], mix(P.rendzinaSoil, P.cobble, 0.4), 0.04);

    // ---- the hall
    const tz = Array.from({ length: N }, (_, i) => Z0 + (i + 0.5) * T), bay = w / 6, bx = Array.from({ length: 6 }, (_, i) => X0 + (i + 0.5) * bay);
    const gaps: Gap[] = [...bx.map((x) => ['-z', x, 2.3, 2.1, 1.7] as Gap), ...tz.map((z) => ['-x', z, 2.5, 2.1, 1.7] as Gap), ...bx.filter((x, i) => i !== 4 && x < xe).map((x) => ['+z', x, 2.3, 2.1, 1.7] as Gap)];
    const door: Gap[] = open ? [] : [['+z', bx[4], 2.6, 3.2], ['+x', 1.4, 2.6, 2.3, 1.1]];
    walls(b, [X0, X1, Z0, Z1], 0, H, t, wall, [...gaps, ...door], { skip: open ? ['+z', '+x'] : [], frame: P.brickOrange });
    if (open) { walls(b, [X0, CUT, Z0, Z1], 0, H, t, wall, gaps.filter(([s]) => s === '+z'), { skip: ['-z', '+x', '-x'], frame: P.brickOrange }); walls(b, [CUT, X1, Z0, Z1], 0, 0.7, t, wall, [['+z', bx[4], 2.6, 0.7]], { skip: ['-z', '+x', '-x'] }); walls(b, [X0, X1, Z0, Z1], 0, 0.7, t, wall, [], { skip: ['-z', '+z', '-x'] }); }
    fill(b, [X0, X1, Z0, Z1], 0, t, gaps, P.windowDark, P.stuccoIvory); if (!open) fill(b, [X0, X1, Z0, Z1], 0, t, door, P.shutterGreenNile);
    const F: Bx[] = [[(X0 + X1) / 2, H - 0.15, Z0, w + 0.3, 0.4, 0.5], [X0, H - 0.15, (Z0 + Z1) / 2, 0.5, 0.4, Z1 - Z0], [X1, H - 0.15, (Z0 + Z1) / 2, 0.5, 0.4, Z1 - Z0], [(X0 + X1) / 2, H - 0.15, Z1, w + 0.3, 0.4, 0.5]];
    for (let i = 0; i <= 6; i++) F.push([X0 + i * bay, 0, Z0 - 0.05, 0.4, H, 0.3], [X0 + i * bay, 0, Z1 + (open && i > 2 ? -0.18 : 0.05), 0.4, H, open && i > 2 ? 0.36 : 0.3]); for (let i = 0; i <= N; i++) F.push([X0 + 0.05, 0, Z0 + i * T, 0.4, H, 0.4], [X1 + (open ? -0.18 : 0), 0, Z0 + i * T, 0.36, H, 0.4]);
    boxes(b, F, con, STILL);
    // the teeth: glass on the north edge, a long slope of sheet down to the south
    const S = new Bag(), U = new Bag(), G = new Bag(), E = new Bag(), M = new Bag(), R = new Bag(), y0 = H + 0.25, a = X0 - 0.15, c = open ? CUT : X1 + 0.15;
    for (let i = 0; i < N; i++) {
      const n = Z0 + i * T + 0.12, s = n + T - 0.12;
      S.quad([a, y0, s], [c, y0, s], [c, y0 + UP, n], [a, y0 + UP, n]); U.quad([c, y0 - 0.06, s], [a, y0 - 0.06, s], [a, y0 + UP - 0.06, n], [c, y0 + UP - 0.06, n]);
      G.quad([c, y0 + 0.4, n], [a, y0 + 0.4, n], [a, y0 + UP, n], [c, y0 + UP, n]); M.quad([c, y0 - 0.1, n], [a, y0 - 0.1, n], [a, y0 + 0.4, n], [c, y0 + 0.4, n]).quad([c, y0 + UP - 0.14, n - 0.05], [a, y0 + UP - 0.14, n - 0.05], [a, y0 + UP + 0.03, n - 0.05], [c, y0 + UP + 0.03, n - 0.05]);
      for (let x = a + 1.75; x < c - 0.3; x += 1.75) M.quad([x + 0.05, y0 + 0.4, n - 0.03], [x - 0.05, y0 + 0.4, n - 0.03], [x - 0.05, y0 + UP, n - 0.03], [x + 0.05, y0 + UP, n - 0.03]);
      for (let x = a + 0.9; x < c - 0.2; x += 1.2) R.quad([x - 0.05, y0 + 0.03, s], [x + 0.05, y0 + 0.03, s], [x + 0.05, y0 + UP + 0.03, n], [x - 0.05, y0 + UP + 0.03, n]);
      E.tri([a, y0 - 0.1, n], [a, y0 - 0.1, s], [a, y0 + UP, n]).tri([c, y0 - 0.1, s], [c, y0 - 0.1, n], [c, y0 + UP, n]);
      if (open) for (const x of [0.5, X1 - 0.2]) { E.bar([x, y0, s], [x, y0 + UP, n], 0.16).bar([x, y0, n], [x, y0 + UP, n], 0.16).bar([x, y0 - 0.1, s], [x, y0 - 0.1, n], 0.18); }
    }
    S.put(b, P.tinSheet, STILL); U.put(b, tint(P.tinSheet, -0.12), STILL); G.put(b, P.windowDark, STILL); M.put(b, con, STILL); E.put(b, con, STILL); R.put(b, tint(P.tinSheet, 0.06), STILL);

    // ---- inside: wash tank, two sorting tables, the pans, the tin line
    ground(b, [[X0 + t, Z1 - t], [X1 - t, Z1 - t], [X1 - t, Z0 + t], [X0 + t, Z0 + t]], P.concrete, 0.07);
    b.loose(() => { boxes(b, [[0.5, 0.07, 1.6, 8.6, 0.85, 1.1], [0.5, 0.07, -1.8, 8.6, 0.85, 1.1]], tint(P.pine, 0.03), STILL); });
    b.loose(() => { { const A = new Bag(); for (const z of [1.6, -1.8]) for (let i = 0; i < 18; i++) A.cyl(-3.5 + i * 0.46, 0.92, z + 0.28 * Math.sin(i * 2.3), 0.13, 0.15, 5, 0.08); A.put(b, tom, STILL); } });
    { const cl = [0x8a5560, 0x5d7f8a, 0xb58a4a, 0x6d7a58], W: [number, number, number, number, number?][] = []; for (const z of [1.6, -1.8]) for (let i = 0; i < 5; i++) for (const s of open ? [1, -1] : [1]) W.push([-2.9 + i * 1.7, 0.07, z + s * 0.95, cl[(i * 3 + (s > 0 ? 0 : 1) + (z > 0 ? 0 : 2)) % 4], i % 2 ? 0xe9e2d0 : 0xd8c39a]); people(b, open ? W : W.slice(0, 2)); }
    boxes(b, [[-7.6, 0.07, 1.6, 2.6, 0.9, 1.8]], P.concreteDark, STILL); boxes(b, [[-7.6, 0.9, 1.6, 2.3, 0.09, 1.5]], P.water, { mat: 'glass', jitter: false });
    if (open) {
      const K = new Bag(); for (const x of [0.8, 3.6]) K.turn(x, -7.6, [[0.35, 0.6], [0.95, 1.2], [0.95, 2.6], [0.5, 3.3], [0.22, 3.5], [0.22, 4.1], [0, 4.1]], 10); K.put(b, 0xb87848, STILL); boxes(b, [0.8, 3.6].flatMap((x) => [-0.7, 0.7].map((u) => [x + u, 0.07, -7.6, 0.14, 1.4, 0.5] as Bx)), P.iron, STILL); bars(b, [[[0.8, 3.95, -7.6], [6, 3.95, -7.6], 0.16], [[-0.6, 0.5, -8.7], [6, 0.5, -8.7], 0.12]], P.steel, STILL);
      boxes(b, [[-9.6, 0.07, -5.4, 7.4, 0.8, 0.9]], P.iron, STILL); pots(b, grid(-13, -6.2, 15, -5.4, -5.4, 1, 0.87, 0), [[0.09, 0], [0.09, 0.2], [0, 0.2]], P.tinSheet, { n: 6, vary: 0, jitter: false });
      people(b, [[-11.6, 0.07, -4.4, 0x3f5a78], [-8.0, 0.07, -4.4, 0x6d7a58, 0xe9e2d0], [2.2, 0.07, -6.0, 0x3f5a78]]);
      b.loose(() => { const B: Bx[] = []; for (let i = 0; i < 6; i++) for (let j = 0; j < 4 - (i % 2); j++) B.push([-13.4 + i * 0.9, 0.07 + j * 0.4, -9.6, 0.8, 0.37, 0.6]); boxes(b, B, P.pine, STILL); });
    }
    boxes(b, open ? [[0.5, 4.2, 1.6, 0.9, 0.12, 0.3], [0.5, 4.2, -1.8, 0.9, 0.12, 0.3]] : [[bx[4], 3.6, Z1 + 0.35, 0.5, 0.14, 0.4]], P.windowLit, STILL); if (open) bars(b, [[[0.5, 4.3, -3], [0.5, 4.3, 5], 0.06]], DARK, STILL); b.light([bx[4], 0.08, Z1 + 1.6], 4, 0xfff0c8);

    // ---- boiler house and chimney
    walls(b, [7.6, 14.6, -10.8, -4.2], 0, 4.2, 0.35, P.brickOrange, [['+z', 9.4, 1.9, 2.5], ['+z', 12.8, 1.4, 1.2, 1.4], ['+x', -7.5, 1.6, 1.2, 1.6], ['-z', 9.5, 1.6, 1.2, 1.6]]); fill(b, [7.6, 14.6, -10.8, -4.2], 0, 0.35, [['+z', 12.8, 1.4, 1.2, 1.4], ['+x', -7.5, 1.6, 1.2, 1.6], ['-z', 9.5, 1.6, 1.2, 1.6]], P.windowDark, P.stuccoIvory); fill(b, [7.6, 14.6, -10.8, -4.2], 0, 0.35, [['+z', 9.4, 1.9, 2.5]], DARK);
    boxes(b, [[11.1, 4.2, -7.5, 7.4, 0.25, 7.0]], con, STILL);
    { const C = new Bag(); C.turn(11, -7.5, [[1.35, 4.4], [1.35, 6.0], [1.05, 6.2], [0.7, 23.2], [0.86, 23.4], [0.86, 23.9], [0.55, 24], [0.5, 22]], 12); C.put(b, P.brickOrange, STILL); const J = new Bag(); for (const y of [9, 13, 17, 21]) { const r = 1.05 - ((y - 6.2) / 17) * 0.35 + 0.03; J.turn(11, -7.5, [[r, y], [r - 0.004, y + 0.14]], 12); } J.put(b, P.iron, STILL); }
    smoke(b, [11.2, 24.4, -7.5], 0.7, 0x8f8b86, 4, -0.6, 0.1); b.loose(() => { heap(b, 13.2, -2.7, 1.2, 0.8, DARK, { y: 0.03 }); });

    // ---- the loading dock, its canopy, the yard with crates of tomatoes
    boxes(b, [[8.1, 0, 0.4, 4.0, 1.1, 6.6]], con, STILL); boxes(b, [[8.0, 4.0, 0.4, 4.2, 0.16, 7.4]], P.concreteWhite, STILL); bars(b, [-2.8, 3.6].map((z) => [[9.9, 1.1, z], [9.9, 4.0, z], 0.2] as [V, V, number]), con, STILL); b.collider(4, 6.6, { at: [8.1, 0, 0.4] });
    b.loose(() => { { const X: Bx[] = [], A: Bx[] = [], put = (x: number, y: number, z: number, n: number) => { for (let j = 0; j < n; j++) X.push([x, y + j * 0.34, z, 0.82, 0.3, 0.56]); A.push([x, y + (n - 1) * 0.34 + 0.27, z, 0.74, 0.08, 0.48]); }; for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) put(7.0 + i * 0.95, 1.1, -2 + j * 0.7, 2 + ((i + j) % 3)); for (let i = 0; i < 7; i++) for (let j = 0; j < 3; j++) put(-13.6 + i * 0.95, 0.04, 7.4 + j * 0.7, 2 + ((i * 2 + j) % 4)); boxes(b, X, P.pine, STILL); boxes(b, A, tom, STILL); } });
    lorry(b, 12.0, 6.4, 2.6, P.shutterGreenNile, { load: P.pine });
    // a two-wheeled cart, heaped
    b.loose(() => { { const W = new Bag(); boxes(b, [[-1.0, 0.8, 8.6, 2.6, 0.12, 1.5], [-1.0, 0.92, 9.3, 2.6, 0.45, 0.07], [-1.0, 0.92, 7.9, 2.6, 0.45, 0.07], [0.6, 0.76, 8.6, 1.8, 0.09, 0.1]], P.oak, STILL); for (const s of [-0.85, 0.85]) W.roll(-1.1, 0.65, 8.6 + s, 0.65, 0.09, 'z', 12); W.put(b, P.oakDark, STILL); heap(b, -1.0, 8.6, 1.15, 0.6, tom, { y: 0.95, sz: 0.55 }); b.collider(2.6, 1.7, { at: [-1, 0, 8.6] }); } });
    people(b, [[3.4, 0.04, 8.2, 0x6d5a48], [-6.0, 0.04, 8.8, 0x3f5a78], [8.8, 1.1, 2.6, 0x7a6a58], [-3.4, 0.04, 6.6, 0x8a5560, 0xe9e2d0]]);
    boxes(b, [[(open ? bx[0] + bx[1] : bx[1] + bx[2]) / 2, 4.15, Z1 + 0.06, 6, 0.75, 0.1]], P.stuccoIvory, STILL);
  },
};
