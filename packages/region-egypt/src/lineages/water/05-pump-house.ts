import { P, datePalm, donkey, mix, nileBoat, tint, type BuildingDef } from '@ah/kit';
import { Bag, WATER, bank, basket, boxes, patch, river, rows, sheet, wheel, type Bx, type V, type XZ } from './shared';

/*
 * Stands alone, 26 x 32, its back (-Z) on the river bank.
 * Dug: the edge of the river, 2.4 m deep, x -13 to 13, z -16 to -9.5, open to the river and at both ends. Its
 * water is drawn at -1.25, just under the town's own river.
 */
const CX = -3, CZ = -1.4, W = 13, D = 8.4, H = 5.4, T = 0.5, RISE = 2.5;
const X0 = CX - W / 2, X1 = CX + W / 2, Z0 = CZ - D / 2, Z1 = CZ + D / 2;
const AX = -11.4; // the raised channel
const PX: readonly number[] = [-6.6, -5.2]; // the two suction pipes

export const pumpHouse: BuildingDef = {
  id: 'pump-house',
  name: 'Steam pumping station',
  style: 'Khedivial industry',
  date: '1869',
  summary:
    'Sugar cane needs water in every month of the year, and the flood gives it for two. The Khedive Ismail, who planted cane on a great scale in Middle and Upper Egypt in the 1860s, bought steam engines from Europe to lift the river when it is low. ' +
    'Coal comes up by boat; two boilers drive one engine, the engine drives the pumps, and the water runs away along a raised brick channel to fields that never lie idle. The chimney is one of the first in the province. ' +
    'Digging canals and carrying coal and cane were often done by compulsory labour, which was still legal. From the 1930s barrages and electric pumps did the same work; after 1964, when the High Dam held back the flood, water stood in the canals all year for everyone.',
  materials: ['fired red brick', 'lime mortar', 'cast and wrought iron', 'corrugated iron', 'imported coal'],
  modelledOn:
    'A general example of an estate pumping station of the 1860s and 1870s; no single building is followed. Few are left on this reach of the river, and they are known chiefly from photographs and engineers’ reports.',
  revisions: [
    { year: 1912, note: 'In 1912 a diesel engine is installed in a small new house beside the old one. It needs one man, no boiler and no chimney, and the steam engine is kept only for the weeks when the river is lowest.' },
  ],
  lookFor: [
    { label: 'Chimney', note: 'A square brick shaft 22 m high. The draught it draws makes the boiler fires burn hot, and it can be seen for miles over the flat fields.', at: [5.6, 16, -3.4] },
    { label: 'Suction pipes', note: 'Two iron pipes go down the bank below the lowest level of the river. The pumps must stand close to the water, as they can draw it up only a few metres.', at: [-5.2, 0.1, -10.2] },
    { label: 'Raised channel', note: 'The pumps deliver into a brick trough on arches, high enough for the water to flow by itself to the far end of the estate.', at: [-11.4, 2.4, 6.5] },
    { label: 'Engine house', note: 'Round-headed windows give light for the engineman, and the iron roof cannot catch fire from sparks. The roof is opened here to show the engine and boilers.', at: [-3, 3.2, 2.95] },
    { label: 'Coal', note: 'Egypt has none. It is British coal, brought by sea to Alexandria and then hundreds of kilometres up the river.', at: [8.2, 1.3, 2.6] },
  ],
  build(b) {
    const brick = P.romanBrickEgypt, trim = tint(P.cairoLimestone, 0.02), iron = P.castIron, J = { jitter: false };
    river(b, 13, -16, -9.5);
    patch(b, [-13, 13, -9.3, 6.9], 0.05, tint(P.desertGravel, 0.02));

    // ---- the engine house: four walls of open arches, glazed; the front slope of the roof comes off to show the inside
    b.box(W + 0.3, 0.45, D + 0.3, tint(brick, -0.06), { at: [CX, 0, CZ], ...J });
    const glass = new Bag();
    const wall = (w: number, n: number, x: number, z: number, f: '+z' | '-z' | '+x' | '-x', skip = -1) => {
      b.archWall(w, H, T, brick, { at: [x, 0.02, z], facing: f, openings: n, openW: 1.35, openH: 2.7, sill: 1.35, shape: 'round', ...J });
      const pitch = w / n, along = f === '+z' || f === '-z';
      for (let i = 0; i < n; i++) if (i !== skip) {
        const u = -w / 2 + (i + 0.5) * pitch;
        // a flat pane in the middle of the wall
        const at = (v: number, y: number): V => (along ? [x + u + v, y, z] : [x, y, z + u + v]);
        glass.quad(at(-0.7, 1.35), at(0.7, 1.35), at(0.7, 3.38), at(-0.7, 3.38));
        for (let k = 0; k < 6; k++) glass.tri(at(0, 3.38), at(Math.cos((k / 6) * Math.PI) * 0.7, 3.38 + Math.sin((k / 6) * Math.PI) * 0.7), at(Math.cos(((k + 1) / 6) * Math.PI) * 0.7, 3.38 + Math.sin(((k + 1) / 6) * Math.PI) * 0.7));
      }
    };
    wall(W, 5, CX, Z1 - T / 2, '+z', 2);
    wall(W, 5, CX, Z0 + T / 2, '-z');
    wall(D - 2 * T, 2, X0 + T / 2, CZ, '-x');
    wall(D - 2 * T, 2, X1 - T / 2, CZ, '+x');
    glass.put(b, P.windowDark, J);
    // the door fills the middle bay
    b.box(2.5, 4.35, 0.12, trim, { at: [CX, 0.05, Z1 + 0.02], ...J });
    b.panel(1.9, 3.8, P.shutterGreenNile, { at: [CX, 0.05, Z1 + 0.08], facing: '+z', shape: 'round', depth: 0.05 });
    // glazing bars, sills and a band, on the two long sides
    const bars: Bx[] = [], st: Bx[] = [];
    for (let i = 0; i < 5; i++) for (const [z, s] of [[Z1, 1], [Z0, -1]] as const) {
      if (i === 2 && s > 0) continue;
      const x = X0 + ((i + 0.5) * W) / 5;
      bars.push([x, 1.35, z - s * 0.2, 0.07, 2.65, 0.07], [x, 2.2, z - s * 0.2, 1.35, 0.07, 0.07], [x, 3.2, z - s * 0.2, 1.35, 0.07, 0.07]);
      st.push([x, 1.2, z + s * 0.06, 1.7, 0.16, 0.2]);
    }
    boxes(b, bars, P.stuccoIvory, J);
    for (const [z, s] of [[Z1, 1], [Z0, -1]] as const) st.push([CX, H - 0.42, z + s * 0.05, W + 0.2, 0.42, 0.14]);
    for (const [x, s] of [[X1, 1], [X0, -1]] as const) st.push([x + s * 0.05, H - 0.42, CZ, 0.14, 0.42, D + 0.2]);
    for (const x of [X0, X1]) for (const z of [Z0, Z1]) st.push([x, 0, z, 0.75, H, 0.75]);
    boxes(b, st, trim, J);
    // gables, with a round vent
    const g: XZ[] = [[-D / 2, 0], [D / 2, 0], [0, RISE]];
    for (const x of [X0 + T / 2, X1 - T / 2]) {
      b.extrude(g, T, brick, { at: [x, H, CZ], rotY: Math.PI / 2, ...J });
      b.panel(0.9, 0.9, P.windowDark, { at: [x, H + 0.55, CZ], facing: x < CX ? '-x' : '+x', shape: 'circle', depth: T / 2 + 0.04, glow: false });
    }
    // the roof: two slopes of corrugated iron, a raised vent along the ridge
    const e = 0.45, y0 = H - (e * RISE) / (D / 2), R = new Bag(), S = new Bag();
    for (const s of [1, -1] as const) {
      if (s > 0 && b.cutaway) continue;
      const z = CZ + s * (D / 2 + e), a = X0 - e, c = X1 + e;
      R.quad([a, y0 + 0.1, z], [c, y0 + 0.1, z], [c, H + RISE + 0.1, CZ], [a, H + RISE + 0.1, CZ]);
      R.quad([a, y0, z], [c, y0, z], [c, y0 + 0.1, z], [a, y0 + 0.1, z]);
      for (let i = 0; i < 7; i++) { const x = a + ((i + 0.5) * (c - a)) / 7; S.quad([x - 0.06, y0 + 0.13, z], [x + 0.06, y0 + 0.13, z], [x + 0.06, H + RISE + 0.13, CZ], [x - 0.06, H + RISE + 0.13, CZ]); }
    }
    R.put(b, P.giSheet, J);
    S.put(b, tint(P.giSheet, -0.1), J);
    if (!b.cutaway) b.box(6, 0.55, 1.1, tint(P.giSheet, -0.1), { at: [CX, H + RISE - 0.15, CZ], ...J });
    if (!b.cutaway) b.gable(6, 1.1, 0.35, P.giSheet, { at: [CX, H + RISE + 0.4, CZ], overhang: 0.25, thick: 0.08, ...J });
    if (b.cutaway) for (const x of [X0 + 3.2, CX, X1 - 3.2]) {
      b.beam([x, H, Z0 + 0.3], [x, H, Z1 - 0.3], 0.1, 0.14, P.iron, J);
      for (const s of [1, -1]) b.beam([x, H, CZ + s * (D / 2 - 0.3)], [x, H + RISE - 0.1, CZ], 0.1, 0.14, P.iron, J);
    }

    // ---- two boilers in brick beds, their fire doors to the front, and a flue to the chimney
    boxes(b, [[1.45, 0.4, CZ - 0.5, 4.0, 1.0, 5.4]], tint(brick, -0.04), J);
    for (const x of [0.45, 2.45]) {
      b.log(0.82, 5.2, tint(P.iron, 0.06), { at: [x, 0.95, CZ - 0.5], axis: 'z', segs: 12, ...J });
      b.cyl(0.3, 0.55, P.iron, { at: [x, 2.5, CZ - 0.2], segs: 8, ...J });
      b.box(0.55, 0.5, 0.08, iron, { at: [x, 0.55, CZ + 2.24], ...J });
    }
    b.beam([0.45, 2.95, CZ - 0.2], [-4.2, 2.95, CZ - 0.2], 0.16, 0.16, P.bronze, J);
    boxes(b, [[4.1, 0.05, -3.4, 1.6, 1.5, 1.5]], brick, J);
    // ---- the engine: bed, cylinder, rod, crank and flywheel; a belt to the two pumps
    const ex = -4.6;
    boxes(b, [[ex, 0.4, 0.4, 5.4, 0.45, 1.1]], P.greyGranite, J);
    b.log(0.5, 1.5, P.shutterGreenNile, { at: [ex + 1.6, 0.9, 0.4], segs: 10, ...J });
    b.beam([ex + 0.9, 1.4, 0.4], [ex - 1.2, 1.4, 0.4], 0.12, 0.12, P.steel, J);
    b.beam([ex - 1.2, 1.4, 0.4], [ex - 2.0, 1.75, 0.4], 0.12, 0.12, P.steel, J);
    const M = new Bag();
    wheel(M, (u, v, w) => [ex - 2.2 + u, 1.75 + v, -0.35 + w], 1.6, 0.2, 0.28, { spokes: 6, n: 14 });
    b.beam([ex - 2.2, 1.75, 0.7], [ex - 2.2, 1.75, -1.0], 0.16, 0.16, P.steel, J);
    for (const x of PX) {
      b.log(0.62, 0.55, tint(P.shutterGreenNile, -0.05), { at: [x, 0.5, -3.7], segs: 12, ...J });
      wheel(M, (u, v, w) => [x + u, 1.12 + v, -3.1 + w], 0.4, 0.4, 0.2, { n: 8 });
    }
    M.put(b, iron, J);
    b.beam([ex - 2.2, 3.3, -0.35], [PX[0], 1.5, -3.1], 0.24, 0.03, P.oakDark, J);

    // ---- the river side: suction pipes on an iron trestle, a stone footing on the bank
    for (const x of PX) {
      b.log(0.2, 4.4, iron, { at: [x, 0.92, -6.2], axis: 'z', segs: 8, ...J });
      b.beam([x, 1.12, -8.3], [x, -2.1, -12.9], 0.38, 0.38, iron, J);
      b.log(0.32, 0.5, P.iron, { at: [x, -2.3, -13.0], axis: 'z', segs: 8, ...J });
    }
    boxes(b, [[-5.9, -0.3, -8.4, 3.0, 1.15, 0.8], [-5.9, -0.8, -10.1, 3.0, 0.5, 0.5]], trim, J);
    for (const x of [-7.3, -4.5]) { b.beam([x, -2.4, -11.9], [x, 0.6, -11.9], 0.16, 0.16, P.iron, J); b.beam([x, -0.55, -10.1], [x, 0.5, -11.9], 0.08, 0.08, P.iron, J); }
    b.beam([-7.3, -1.0, -11.9], [-4.5, -1.0, -11.9], 0.14, 0.14, P.iron, J);
    b.beam([-7.3, 0.55, -11.9], [-4.5, 0.55, -11.9], 0.14, 0.14, P.iron, J);

    // ---- delivery: over the wall into a brick head tank, then away down a raised channel
    b.log(0.2, 3.0, iron, { at: [-9.0, 1.5, -3.7], segs: 8, ...J });
    b.beam([-10.5, 1.7, -3.7], [-10.5, 2.75, -3.7], 0.38, 0.38, iron, J);
    b.log(0.2, 0.9, iron, { at: [-10.8, 2.6, -3.7], segs: 8, ...J });
    const len = 18, zc = 16 - len / 2;
    b.box(2.6, 2.4, 3.0, brick, { at: [AX, 0, -3.5], ...J });
    boxes(b, [[AX, 2.4, -4.85, 2.6, 0.5, 0.3], [AX - 1.15, 2.4, -3.5, 0.3, 0.5, 2.4], [AX + 1.15, 2.4, -3.5, 0.3, 0.5, 2.4], [AX - 0.95, 2.4, -2.15, 0.7, 0.5, 0.3], [AX + 0.95, 2.4, -2.15, 0.7, 0.5, 0.3]], trim, J);
    sheet(b, [AX - 1, AX + 1, -4.7, -2.0], 2.74);
    b.archWall(len, 1.9, 1.3, brick, { at: [AX, 0, zc], facing: '+x', openings: 5, openW: 2.4, openH: 1.45, shape: 'segmental', ...J });
    boxes(b, [[AX - 0.52, 1.9, zc, 0.26, 0.62, len], [AX + 0.52, 1.9, zc, 0.26, 0.62, len], [AX, 1.9, zc, 0.8, 0.12, len]], tint(brick, 0.04), J);
    sheet(b, [AX - 0.4, AX + 0.4, -2.0, 16], 2.34);
    for (const s of [1, -1]) b.box(0.1, 0.02, len, trim, { at: [AX + s * 0.52, 2.53, zc], ...J });
    // a sluice in its side drops water to the cane
    boxes(b, [[AX + 0.72, 1.55, 9.6, 0.2, 1.3, 0.9]], P.oakDark, J);
    boxes(b, [[AX + 1.9, 0, 9.6, 2.4, 0.3, 0.9]], tint(brick, -0.03), J);

    // ---- the chimney
    const hx = 5.6, hz = -3.4;
    b.box(3.0, 3.4, 3.0, brick, { at: [hx, 0, hz], ...J });
    boxes(b, [[hx, 3.4, hz, 3.2, 0.3, 3.2], [hx, 0, hz, 3.3, 0.5, 3.3]], trim, J);
    b.batterWall(2.2, 17, 2.2, brick, { at: [hx, 3.7, hz], batter: 0.022, ...J });
    boxes(b, [[hx, 19.2, hz, 1.72, 0.22, 1.72], [hx, 20.5, hz, 1.75, 0.35, 1.75], [hx, 20.85, hz, 2.05, 0.4, 2.05], [hx, 21.25, hz, 1.6, 0.75, 1.6]], trim, J);
    b.box(1.1, 0.06, 1.1, P.basaltBlack, { at: [hx, 22, hz], ...J });
    b.panel(0.9, 1.2, iron, { at: [hx, 0.5, hz + 1.5], facing: '+z', shape: 'round' });

    // ---- coal: the heap, baskets, a plank to the barge
    const coal = tint(P.basaltBlack, -0.03);
    b.loose(() => {
      b.lathe([[2.7, -0.05], [1.9, 0.75], [0.9, 1.25], [0.01, 1.4]], coal, { at: [8.2, 0, 2.6], segs: 9, ...J });
      b.lathe([[1.6, -0.05], [0.9, 0.6], [0.01, 0.8]], coal, { at: [10.2, 0, 4.0], segs: 7, ...J });
    });
    for (const [x, z] of [[5.7, 4.6], [6.3, 5.0], [8.6, -7.6]] as const) basket(b, 0.32, [x, 0.05, z], P.reedMat, coal);
    b.beam([8.2, 0.12, -8.7], [8.2, -0.25, -12.4], 0.6, 0.08, P.palmLog, J);
    nileBoat(b, 'lateen', [5.0, WATER, -13.9], -Math.PI / 2, { len: 14, masts: 2, sail: false, load: coal });
    donkey(b, [5.4, 0.05, -7.6], 1.2, { panniers: coal });

    // ---- the cane the water is for
    bank(b, [[-9.2, 8.2], [4.2, 8.2]], 1.2, 0.4, 0.4, mix(P.nileMud, P.mudBrickEgypt, 0.5), { rough: 0.15 });
    patch(b, [-9.0, 4.2, 8.9, 15.8], 0.05, tint(P.floodSilt, 0.1));
    patch(b, [5.4, 10.4, 6.9, 15.8], 0.05, tint(P.desertGravel, 0.02));
    rows(b, [-8.4, 3.8, 9.1, 15.6], 5, 2.2, mix(P.caneGreen, P.olive, 0.25), { seg: 2.4 });
    datePalm(b, 9, [11.6, 0, 9.0], { seed: 7 });

    // ---- one oil lantern by the door
    boxes(b, [[CX + 1.6, 2.5, Z1 + 0.25, 0.06, 0.06, 0.5]], P.iron, J);
    b.box(0.18, 0.26, 0.18, P.windowLit, { at: [CX + 1.6, 2.22, Z1 + 0.42], ...J });
    b.light([CX + 1.6, 0.05, Z1 + 0.9], 3.5, 0xffb060);

    b.collider(W, D, { at: [CX, 0, CZ] });
    b.collider(3, 3, { at: [hx, 0, hz] });
    b.collider(2.6, 3, { at: [AX, 0, -3.5] });
    b.collider(1.3, len, { at: [AX, 0, zc] });
    b.collider(4.6, 4.2, { at: [8.4, 0, 2.8] });

    // ================= revision: 1912, the diesel house and its own pipes
    if (b.since(1912)) {
      const x = 10.2, z = -4.6, w = 4.6, d = 5.6;
      b.box(w, 3.5, d, P.khedivalOchre, { at: [x, 0, z], ...J });
      b.box(w + 0.5, 0.2, d + 0.5, P.concrete, { at: [x, 3.5, z], ...J });
      boxes(b, [[x, 3.7, z + d / 2, w + 0.3, 0.35, 0.2], [x, 3.7, z - d / 2, w + 0.3, 0.35, 0.2], [x - w / 2, 3.7, z, 0.2, 0.35, d + 0.3], [x + w / 2, 3.7, z, 0.2, 0.35, d + 0.3], [x, 0, z, w + 0.16, 0.6, d + 0.16]], trim, J);
      b.panel(1.7, 2.5, P.shutterGreenNile, { at: [x, 0.05, z + d / 2], facing: '+z', depth: 0.08 });
      for (const s of [1, -1] as const) for (const v of [-1.4, 1.4]) b.window(1.1, 1.3, { at: [x + (s * w) / 2, 1.3, z + v], facing: s > 0 ? '+x' : '-x', frame: P.stuccoIvory, bars: [2, 1], ...J });
      b.window(1.4, 1.3, { at: [x, 1.3, z - d / 2], facing: '-z', frame: P.stuccoIvory, bars: [2, 1], ...J });
      b.cyl(0.13, 3.0, P.rust, { at: [x + 1.6, 3.6, z + 1.8], segs: 8, ...J });
      b.cyl(0.32, 0.8, P.rust, { at: [x + 1.6, 4.2, z + 1.8], segs: 8, ...J });
      b.cyl(0.75, 1.7, P.giSheetRust, { at: [x + 1.2, 0.05, z + d / 2 + 1.4], segs: 10, ...J });
      b.beam([x + 1, 1.0, z - d / 2], [x + 1, 1.0, -8.6], 0.3, 0.3, P.iron, J);
      b.beam([x + 1, 1.0, -8.5], [x + 1, -2.0, -12.8], 0.3, 0.3, P.iron, J);
      // its delivery runs behind the old engine house to the same channel
      b.beam([x - 1, 0.5, z - d / 2], [x - 1, 0.5, -7.9], 0.26, 0.26, P.iron, J);
      b.beam([x - 1, 0.5, -7.8], [AX, 0.5, -7.8], 0.26, 0.26, P.iron, J);
      b.beam([AX, 0.4, -7.8], [AX, 2.9, -5.2], 0.26, 0.26, P.iron, J);
      b.collider(w, d, { at: [x, 0, z] });
    }
  },
};
