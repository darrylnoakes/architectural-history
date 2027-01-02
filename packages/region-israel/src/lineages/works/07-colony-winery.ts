import { P, bullockCart, car, datePalm, donkey, eucalyptus, mix, tint, vineRow, type BuildingDef } from '@ah/kit';
import { Bag, DARK, STILL, bars, boxes, ground, groundRound, heap, panes, smoke, sunk, windows, yard, type Bx, type P2, type V } from './shared';

/*
 * Three sheds side by side on the left, gables to the front; a ramp goes down to the cellars under the middle
 * one. Engine house, chimney and cooperage stand on the right. Opened, the right-hand shed loses its roof and
 * the wall towards the yard, so that the rows of vats show.
 */
const W = 10, SX = [-20, -10, 0], Z0 = -19, Z1 = 9, H = 5.4, RISE = 3.3; // sheds: width, middles, back, front, eaves, roof
const ZM = (Z0 + Z1) / 2, LEN = Z1 - Z0;
const RX = SX[1], R1 = 17.4, DEEP = 2.2; // the ramp: its middle, its top, depth at the cellar door

/** Casks lying on their sides, rounded: x, y, z of the middle, along x or z. */
function casks(b: import('@ah/kit').Builder, list: readonly V[], r: number, len: number, axis: 'x' | 'z', color: number): void {
  return b.loose(() => {
    const A = new Bag(), I = new Bag(), n = 8;
    const p = (c: V, i: number, s: number, q: number): V => { const a = (i / n) * Math.PI * 2, u = Math.sin(a) * q, v = Math.cos(a) * q; return axis === 'x' ? [c[0] + s, c[1] + v, c[2] + u] : [c[0] + u, c[1] + v, c[2] + s]; };
    for (const c of list) for (let i = 0; i < n; i++) {
      for (const [s0, q0, s1, q1] of [[-len / 2, r * 0.8, 0, r], [0, r, len / 2, r * 0.8]]) A.p.push(...(axis === 'z' ? [p(c, i, s0, q0), p(c, i, s1, q1), p(c, i + 1, s1, q1), p(c, i, s0, q0), p(c, i + 1, s1, q1), p(c, i + 1, s0, q0)] : [p(c, i, s0, q0), p(c, i + 1, s1, q1), p(c, i, s1, q1), p(c, i, s0, q0), p(c, i + 1, s0, q0), p(c, i + 1, s1, q1)]).flat());
      for (const s of [-1, 1]) { const m: V = axis === 'x' ? [c[0] + s * len * 0.47, c[1], c[2]] : [c[0], c[1], c[2] + s * len * 0.47], e = p(c, i, (s * len) / 2, r * 0.8), f = p(c, i + 1, (s * len) / 2, r * 0.8); if ((axis === 'z') === (s > 0)) I.tri(m, e, f); else I.tri(m, f, e); }
    }
    A.put(b, color, STILL); I.put(b, tint(color, -0.08), STILL);
  });
}

/** The outline of a block with rounded front corners. */
function rounded(x0: number, x1: number, z0: number, z1: number, r: number): P2[] {
  const q = (cx: number, cz: number, a0: number): P2[] => Array.from({ length: 6 }, (_, i) => { const a = a0 + (i / 5) * (Math.PI / 2); return [cx + Math.sin(a) * r, cz + Math.cos(a) * r]; });
  return [[x0, z0], ...q(x0 + r, z1 - r, -Math.PI / 2), ...q(x1 - r, z1 - r, 0), [x1, z0]];
}

export const colonyWinery: BuildingDef = {
  id: 'colony-winery',
  name: 'Winery of the colony',
  style: 'Colonists’ building, French engineering',
  date: 'about 1890 to 1900',
  summary:
    'The Jewish farmers of the first colonies planted vines on the advice of Baron Edmond de Rothschild’s French experts, and he paid for a winery to take the crop. Grapes come in by cart from August, are crushed and run into great oak vats, and the wine then ages in long vaulted cellars. ' +
    'The first vintages spoiled in the heat, even with an ice machine brought from Egypt, and between 1893 and 1896 the cellars were dug deep to keep the wine cool. Steam engines drove the machinery, and it was one of the first large factories in the country. ' +
    'In 1906 the growers took it over as a cooperative.',
  materials: ['limestone', 'Marseilles tiles', 'brick', 'oak', 'iron'],
  modelledOn:
    'The winery at Rishon LeZion, about 8 km west of Lod, planned from about 1889. The first section took in the harvest of 1890 and the great cellars were finished in 1896. Regular winemaking there ended in 2010, and the main old buildings still stand. The model is much smaller, and the cellars, shown here by one door at the foot of a ramp, really lie several metres deeper.',
  influences: ['rothschild', 'marseilles-tiles'],
  revisions: [
    { year: 1935, note: 'In the 1930s a white office block with rounded corners was built beside the gate, in the new manner of the coast towns.' },
    { year: 2010, note: 'Winemaking stopped in 2010. The gabled sheds, the cellars and the chimney were kept, and the yard became a car park.' },
  ],
  lookFor: [
    { label: 'Three gables', note: 'Each shed is a plain hall of stone under a timber roof, with a round window at the top to let the heat out.', at: [SX[0], 7.2, Z1 + 0.5] },
    { label: 'Cellar door', note: 'A ramp for rolling casks down to the vaulted cellars, which run the whole length of the sheds and stay cool all summer.', at: [RX, 0.4, Z1 + 0.6] },
    { label: 'Red tiles', note: 'Pressed at Marseilles and shipped to Jaffa. They mark every building of the colonies from afar.', at: [SX[0] - 2.5, 7.4, -4] },
    { label: 'Vats', note: 'Upright tuns of oak bound with iron, in two rows. The must fermented here before it went down to the casks.', at: [SX[2] + 2.3, 3.2, 0.5] },
    { label: 'Engine house and chimney', note: 'Steam engines drove the crushers and the pumps. The brick stack is 18 m high.', at: [24.5, 17, -14] },
    { label: 'Cooperage', note: 'Coopers bent oak staves over a small fire and drove on the hoops. The wood came by sea.', at: [17, 2.6, 1.6] },
  ],
  build(b) {
    const stone = b.pick([P.kurkarSandstone, tint(P.mizziLimestone, 0.01), mix(P.kurkarSandstone, P.mizziLimestone, 0.5)]), trim = P.melekeLimestone, tile = P.marseillesTile, wood = 0x8a6242;
    const open = b.cutaway, office = b.since(1935), shut = b.since(2010), green = P.doorGreenLevant;

    // ---- the ground, with the ramp left out of it
    const crust: P2[] = [[RX - 4.2, Z1 - 2.2], [RX - 4.2, R1 + 1.4], [RX + 4.2, R1 + 1.4], [RX + 4.2, Z1 - 2.2]], sand = mix(P.hamraSoil, P.rendzinaSoil, 0.62);
    groundRound(b, [[-28, 21], [29, 21], [29, -21], [-28, -21]], [crust], sand, 0.05);
    const ramp: P2[] = [[RX - 2.1, Z1 + 0.02], [RX - 2.1, R1], [RX + 2.1, R1], [RX + 2.1, Z1 + 0.02]];
    sunk(b, crust, [{ pts: ramp, depth: DEEP, wall: stone, floor: tint(stone, -0.1) }], tint(stone, -0.05), { lift: 0.07 });
    const R = new Bag(); R.quad([RX - 2.1, 0.08, R1], [RX + 2.1, 0.08, R1], [RX + 2.1, -DEEP + 0.03, Z1 + 2.4], [RX - 2.1, -DEEP + 0.03, Z1 + 2.4]); R.put(b, tint(stone, -0.08), STILL);
    boxes(b, [[RX - 2.3, 0.07, (Z1 + R1) / 2, 0.4, 0.45, R1 - Z1], [RX + 2.3, 0.07, (Z1 + R1) / 2, 0.4, 0.45, R1 - Z1]], trim, STILL);

    // ---- the three sheds: long walls, gabled fronts, tiled roofs
    const t = 0.7, front = { manner: 'block' as const, course: 0.6, stones: 22, jitter: false };
    const gableAt = (x: number, z: number, s: 1 | -1) => {
      // a stone gable a little higher than the tiles, with a coping and a round window
      b.extrude([[-W / 2, 0], [W / 2, 0], [W / 2, 0.35], [0, RISE + 0.4], [-W / 2, 0.35]], 0.6, stone, { at: [x, H, z], ...STILL });
      bars(b, [[[x - W / 2, H + 0.42, z], [x, H + RISE + 0.47, z], 0.75, 0.16], [[x + W / 2, H + 0.42, z], [x, H + RISE + 0.47, z], 0.75, 0.16]], trim, STILL);
      const C = new Bag(), G = new Bag(), y = H + 1.5, f = z + s * 0.32; C.roll(x, y, f, 0.92, 0.12, 'z', 10); G.roll(x, y, f + s * 0.04, 0.68, 0.12, 'z', 10); C.put(b, trim, STILL); G.put(b, shut ? P.steel : P.windowDark, STILL);
    };
    SX.forEach((x, i) => {
      const door = i !== 1;
      b.ashlar(W, H, t, stone, { at: [x, 0, Z1 - t / 2], ...front, only: ['+z'], seed: i + 1, openings: door ? [{ side: '+z', x: 0, w: 2.8, h: 3.7, shape: 'round', color: green, reveal: 0.35, surround: trim }] : [] });
      for (const u of [-3.3, 3.3]) { b.panel(1.55, 2.8, trim, { at: [x + u, 1.4, Z1], facing: '+z', shape: 'round', depth: 0.08, ...STILL }); b.panel(1.1, 2.5, P.windowDark, { at: [x + u, 1.5, Z1], facing: '+z', shape: 'round', depth: 0.11, ...STILL }); }
      b.box(W, H, t, stone, { at: [x, 0, Z0 + t / 2], ...STILL });
      gableAt(x, Z1 - 0.3, 1); gableAt(x, Z0 + 0.3, -1);
    });
    windows(b, SX.flatMap((x) => [-2.6, 2.6].map((u) => [[x + u, 1.8, Z0], 1.1, 2.2] as [V, number, number])), '-z', trim, { bars: true });
    boxes(b, [...(open ? [] : [[SX[2] + W / 2 - t / 2, 0, ZM, t, H, LEN - 2 * t] as Bx]), [SX[0] - W / 2 + t / 2, 0, ZM, t, H, LEN - 2 * t], [-15, 0, ZM, t, H, LEN - 2 * t], [-5, 0, ZM, t, H, LEN - 2 * t]], stone, STILL);
    const side = Array.from({ length: 6 }, (_, i) => Z0 + 2.8 + i * 4.5);
    windows(b, side.map((z) => [[-25, 1.8, z], 1.1, 2.2]), '-x', trim, { bars: true });
    if (!open) windows(b, side.map((z) => [[5, 1.8, z], 1.1, 2.2]), '+x', trim, { bars: true });
    const roof = (x: number) => {
      new Bag().gable(x - W / 2, x + W / 2, Z0 + 0.55, Z1 - 0.55, H, H + RISE, 'z').put(b, tile, STILL);
      const L = new Bag(); for (let i = 1; i < 10; i++) for (const s of [-1, 1]) { const z = Z0 + 0.55 + ((LEN - 1.1) * i) / 10; L.bar([x + s * (W / 2 - 0.05), H + 0.05, z], [x, H + RISE + 0.02, z], 0.16, 0.12); } L.bar([x, H + RISE + 0.03, Z0 + 0.6], [x, H + RISE + 0.03, Z1 - 0.6], 0.36, 0.2); L.put(b, tint(tile, -0.06), STILL);
      // two louvred vents on the ridge
      const V0 = new Bag(), T = new Bag(); for (const z of [-12.5, 2.5]) { V0.box(x, H + RISE - 0.5, z, 1.3, 1.25, 2.2); T.gable(x - 0.95, x + 0.95, z - 1.35, z + 1.35, H + RISE + 0.72, H + RISE + 1.35, 'z'); } V0.put(b, P.oakSilver, STILL); T.put(b, tile, STILL);
    };
    roof(SX[0]); roof(SX[1]); if (!open) roof(SX[2]);
    // the cellar door at the foot of the ramp
    b.panel(3.2, 2.85, trim, { at: [RX, -DEEP, Z1], facing: '+z', shape: 'round', depth: 0.1, ...STILL }); b.panel(2.6, 2.5, DARK, { at: [RX, -DEEP, Z1], facing: '+z', shape: 'round', depth: 0.14, ...STILL });

    if (open) {
      // inside the right-hand shed: trusses, two rows of vats, a gangway over them
      const x = SX[2], L: [V, V, number][] = []; for (let i = 0; i < 6; i++) { const z = Z0 + 2.4 + i * 4.6; L.push([[x - 4.8, H, z], [x + 4.8, H, z], 0.2], [[x - 4.8, H, z], [x, H + RISE - 0.1, z], 0.2], [[x + 4.8, H, z], [x, H + RISE - 0.1, z], 0.2]); } L.push([[x, H + RISE - 0.1, Z0 + 0.6], [x, H + RISE - 0.1, Z1 - 0.6], 0.18]); bars(b, L, P.cedarBeam);
      ground(b, [[x - 4.6, Z1 - t], [x + 5, Z1 - t], [x + 5, Z0 + t], [x - 4.6, Z0 + t]], tint(stone, -0.08), 0.09);
      if (!shut) {
        const T = new Bag(), I = new Bag(); for (let i = 0; i < 7; i++) for (const u of [-2.6, 2.3]) { const z = Z0 + 2.6 + i * 3.45; T.turn(x + u, z, [[1.45, 0.4], [1.25, 3.0], [1.12, 3.0], [1.1, 2.75], [0, 2.75]], 11); for (const y of [0.8, 2.3]) I.turn(x + u, z, [[1.47 - (y - 0.4) * 0.077, y], [1.46 - (y - 0.4) * 0.077, y + 0.14]], 11); }
        T.put(b, wood, STILL); I.put(b, P.iron, STILL); boxes(b, [[x - 0.15, 3.05, ZM - 0.6, 1.1, 0.1, 23]], P.oakSilver);
        const G: [V, V, number][] = []; for (let i = 0; i < 6; i++) G.push([[x - 0.15, 0.1, Z0 + 2 + i * 4.4], [x - 0.15, 3.1, Z0 + 2 + i * 4.4], 0.16]); bars(b, G, P.cedarBeam);
      }
    }

    // ---- engine house of brick with its chimney, a pipe across to the sheds
    const brick = P.brickYellow, ex = 14.5, ez = -14.4;
    b.box(10, 4.6, 8.4, brick, { at: [ex, 0, ez], ...STILL }); new Bag().gable(ex - 5.4, ex + 5.4, ez - 4.6, ez + 4.6, 4.5, 7.0, 'x').put(b, tile, STILL);
    windows(b, [-3.4, 0, 3.4].map((u) => [[ex + u, 1.5, ez - 4.2], 1.3, 2.2]), '-z', trim, { bars: true }); windows(b, [-3.4, 3.4].map((u) => [[ex + u, 1.5, ez + 4.2], 1.3, 2.2]), '+z', trim, { bars: true }); panes(b, [[[ex, 0, ez + 4.2], 2.2, 3.2]], '+z', green, STILL); windows(b, [[[ex + 5, 1.5, ez - 1.5], 1.3, 2.2]], '+x', trim, { bars: true });
    const sq = (x: number, z: number, r: number): P2[] => [[x - r, z - r], [x - r, z + r], [x + r, z + r], [x + r, z - r]], cx = 24.5, cz = -14;
    b.box(2.9, 3.4, 2.9, brick, { at: [cx, 0, cz], ...STILL }); boxes(b, [[cx, 3.4, cz, 3.1, 0.25, 3.1]], trim, STILL);
    new Bag().loft(sq(cx, cz, 1.12), 3.6, sq(cx, cz, 0.72), 17.2).put(b, brick, STILL); boxes(b, [[cx, 16.3, cz, 1.75, 0.3, 1.75], [cx, 17.2, cz, 1.95, 0.5, 1.95]], P.brickOrange, STILL); boxes(b, [[cx, 17.7, cz, 1.1, 0.03, 1.1]], DARK, STILL);
    boxes(b, [[21, 1.2, cz, 4.2, 0.9, 0.9]], brick, STILL); { const F = new Bag(); F.roll(7.2, 4.2, ez, 0.16, 4.6, 'x', 6, false); F.put(b, P.iron, STILL); }

    // ---- a stone wall round the yard, palms at the gate, trees along the side
    yard(b, [-28.4, 29.2, -21.2, 21], 1.3, 0.5, tint(stone, -0.03), [['+z', 4.5, 5.2]], { wear: 0 });
    boxes(b, [[1.6, 0, 20.75, 0.9, 2.6, 0.9], [7.4, 0, 20.75, 0.9, 2.6, 0.9], [1.6, 2.6, 20.75, 1.1, 0.2, 1.1], [7.4, 2.6, 20.75, 1.1, 0.2, 1.1]], trim, STILL);
    datePalm(b, 8, [-0.6, 0.05, 18.8], { seed: 2, fronds: 9 }); datePalm(b, 7.4, [9.4, 0.05, 18.9], { seed: 5, fronds: 9 }); eucalyptus(b, 9, [-24.5, 0.05, 17.6], { seed: 3 });
    // lamps by the doors
    boxes(b, [[SX[0] + 1.9, 2.7, Z1 + 0.15, 0.24, 0.36, 0.26], [SX[2] + 1.9, 2.7, Z1 + 0.15, 0.24, 0.36, 0.26]], P.windowLit, STILL); b.light([SX[0] + 1.4, 0.05, Z1 + 1.8], 3.6, 0xffc070); b.light([SX[2] + 1.4, 0.05, Z1 + 1.8], 3.6, 0xffc070);

    // ---- what the years change, drawn last
    if (!shut) {
      smoke(b, [cx, 17.8, cz], 1.0, 0x8f8a82, 5, 0.2, 0.1);
      heap(b, 21.4, -9.4, 1.7, 1.0, 0x35302c, { sx: 1.3, jitter: false });
      // the cooperage: a tiled roof on posts, staves, casks, a fire
      const kx = 17, kz = -1.6, K = new Bag(); K.quad([kx - 6.4, 3.3, kz + 4.2], [kx + 6.4, 3.3, kz + 4.2], [kx + 6.4, 4.6, kz - 3.6], [kx - 6.4, 4.6, kz - 3.6]); K.quad([kx - 6.4, 4.45, kz - 3.6], [kx + 6.4, 4.45, kz - 3.6], [kx + 6.4, 3.15, kz + 4.2], [kx - 6.4, 3.15, kz + 4.2]); K.quad([kx - 6.4, 3.15, kz + 4.2], [kx + 6.4, 3.15, kz + 4.2], [kx + 6.4, 3.3, kz + 4.2], [kx - 6.4, 3.3, kz + 4.2]); K.put(b, tile, STILL);
      boxes(b, [[kx, 0, kz - 3.3, 12.2, 4.4, 0.4]], stone, STILL); boxes(b, [-6, -2, 2, 6].map((u) => [kx + u, 0, kz + 3.8, 0.24, 3.2, 0.24] as Bx), P.cedarBeam, STILL);
      const S: Bx[] = []; for (let i = 0; i < 5; i++) S.push([kx + 4.2, 0.05 + i * 0.34, kz + 0.2, i % 2 ? 1.6 : 0.5, 0.3, i % 2 ? 0.5 : 1.6], [kx + 4.2, 0.05 + i * 0.34, kz + (i % 2 ? 1.1 : 0.2), i % 2 ? 1.6 : 0.5, 0.3, i % 2 ? 0.5 : 1.6]); b.loose(() => { boxes(b, S, P.oakSilver, STILL); });
      const U = new Bag(); for (const [x, z] of [[kx - 4.6, kz + 1.8], [kx - 3.3, kz + 2.4], [kx - 4.2, kz + 0.2]]) U.turn(x, z, [[0.42, 0.05], [0.52, 0.55], [0.42, 1.05], [0.38, 0.95], [0, 0.95]], 9); b.loose(() => { U.put(b, wood, STILL); });
      b.loose(() => { boxes(b, [[kx + 0.4, 0.05, kz + 1.4, 0.7, 0.35, 0.7]], DARK, STILL); b.box(0.45, 0.14, 0.45, 0xe8762c, { at: [kx + 0.4, 0.38, kz + 1.4], glow: true, jitter: false }); b.light([kx + 0.4, 0.05, kz + 1.6], 3.4, 0xff9a4a); });
      // casks in the yard, two on the ramp
      casks(b, [[7.6, 0.55, 5.4], [8.75, 0.55, 5.4], [9.9, 0.55, 5.4], [8.15, 1.5, 5.4], [9.3, 1.5, 5.4], [RX - 0.9, -1.35, 12.8], [RX + 0.6, -0.62, 15.0]], 0.52, 1.35, 'z', wood);
      // grapes coming in
      const grape = 0x5a2a4a;
      bullockCart(b, [-20, 0.05, 14.4], Math.PI, { load: grape });
      donkey(b, [3.4, 0.05, 13.4], 2.4, { panniers: grape });
      { const B = new Bag(); for (const [x, z] of [[-17.2, 10.4], [-16.4, 10.9], [-17, 11.4], [2.9, 10.3], [3.7, 10.6]]) B.turn(x, z, [[0.3, 0.05], [0.4, 0.5], [0.3, 0.62], [0, 0.7]], 7); b.loose(() => { B.put(b, tint(grape, 0.05), STILL); }); }
    }
    if (!office) for (const z of [10, 13, 16]) vineRow(b, 13, [19.6, 0.05, z], 0, { trellis: true, spacing: 1.9 });
    else {
      // the white office block: two floors, rounded corners, long bands of window, a thin canopy
      const O = (e: number) => rounded(12.4 - e, 27.4 + e, 7.8 - e, 16.4 + e, 2.4 + e), w = P.whiteCityPlaster, M = new Bag(), N = new Bag(), G = new Bag();
      M.loft(O(0), 0, O(0), 7.6); N.loft(O(0.45), 7.1, O(0.45), 7.35); N.loft(O(0.12), 7.6, O(0.12), 7.75, true); for (const y of [1.0, 4.5]) { G.loft(O(0.05), y, O(0.05), y + 1.5, false); N.loft(O(0.28), y + 1.5, O(0.28), y + 1.66); N.loft(O(0.12), y - 0.14, O(0.12), y); }
      M.put(b, w, STILL); N.put(b, tint(w, 0.02), STILL); G.put(b, P.windowDark, STILL);
      const X = new Bag(); for (const y of [1.0, 4.5]) { for (const x of [14.9, 17.4, 22.4, 24.9]) X.box(x, y, 16.44, 0.3, 1.5, 0.1); for (const z of [8.8, 11.4, 13.9]) for (const x of [12.36, 27.44]) X.box(x, y, z, 0.1, 1.5, 0.3); for (const x of [13.4, 16.4, 19.9, 23.4, 26.4]) X.box(x, y, 7.76, 0.3, 1.5, 0.1); } X.put(b, w, STILL);
      boxes(b, [[19.9, 0, 16.5, 2.4, 2.7, 0.3]], P.shutterBlueLevant, STILL); boxes(b, [[19.9, 2.85, 17.3, 4.4, 0.18, 2.0], [19.9, 7.7, 11, 3.4, 2.1, 3.0]], w, STILL); boxes(b, [[19.9, 0, 17.4, 3.2, 0.16, 1.4]], P.concrete, STILL);
      b.box(1.2, 0.12, 0.3, P.windowLit, { at: [19.9, 2.72, 17.2], jitter: false }); b.light([19.9, 0.05, 18], 4.5, 0xffe2b0); b.collider(15, 8.6, { at: [19.9, 0, 12.1] });
    }
    if (shut) {
      // the yard paved for cars, a rail across the ramp
      ground(b, [[7, 6.5], [28, 6.5], [28, -9.2], [7, -9.2]], P.asphalt, 0.09); boxes(b, Array.from({ length: 7 }, (_, i) => [9.5 + i * 2.7, 0.1, -6.4, 0.1, 0.02, 4.6] as Bx), P.concreteWhite, STILL);
      [P.concreteWhite, P.totanBlue, P.steel].forEach((c, i) => car(b, 'modern', c, [10.85 + [0, 2, 4][i] * 2.7, 0.1, -6.2], i % 2 ? Math.PI : 0)); bars(b, [[[RX - 2.1, 1.0, R1], [RX + 2.1, 1.0, R1], 0.07], [[RX - 2.1, 0.5, R1], [RX + 2.1, 0.5, R1], 0.07]], P.steel, STILL);
    }

    // ---- solids
    b.collider(3 * W, LEN, { at: [SX[1], 0, ZM] }); b.collider(4.8, R1 - Z1, { at: [RX, 0, (Z1 + R1) / 2] }); b.collider(10, 8.4, { at: [ex, 0, ez] }); b.collider(5, 3, { at: [23.4, 0, cz] });
    if (!shut) { b.collider(12.2, 0.4, { at: [17, 0, -4.9] }); b.collider(2, 2.5, { at: [21.2, 0, -1] }); b.collider(4, 1.4, { at: [8.8, 0, 5.4] }); }
  },
};
