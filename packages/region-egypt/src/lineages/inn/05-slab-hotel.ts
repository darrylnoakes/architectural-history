import { P, mix, satelliteDish, spread, tint, type Builder, type BuildingDef, type Vec3 } from '@ah/kit';
import { Bag, POOL, bloom, caneSet, faceOf, fr, lounger, parapet, shade } from './shared';

/*
 * Stands alone, 44 x 40. The front (+Z) is the river road. A slab 34 m long and 10 deep, z -15 to -5,
 * its lobby in front under a folded roof, the pool on the left, the coach stand on the right.
 */
const L = 34, ZB = -15, ZF = -5, CZ = -10, GF = 3.8, SH = 3, N = 6, TOP = GF + N * SH, BAYS = 10, BW = L / BAYS;

/** A tourist coach, 10.5 m long, its nose to local +Z. About 190 triangles. */
function coach(b: Builder, at: Vec3, rotY: number, color: number, stripe: number): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      const o = fr([0, 0, 0]), T = new Bag(), S = new Bag();
      T.box(o, -1.22, 1.22, 0.42, 3.05, -5.25, 5.25, true);
      S.box(o, -1.235, 1.235, 0.95, 1.2, -5.26, 5.26);
      S.box(o, -0.9, 0.9, 3.05, 3.25, -2.6, 1.6);
      T.add(b, color);
      S.add(b, stripe);
      b.sym((s) => b.panel(9.2, 1.0, P.windowDark, { at: [s * 1.23, 1.65, -0.2], facing: s > 0 ? '+x' : '-x', glow: false, depth: 0.02 }));
      b.panel(2.2, 1.45, P.windowDark, { at: [0, 1.35, 5.26], glow: false, depth: 0.02 });
      b.panel(2.0, 0.8, P.windowDark, { at: [0, 1.9, -5.26], facing: '-z', glow: false, depth: 0.02 });
      for (const z of [-3.1, 3.3]) b.sym((s) => b.log(0.48, 0.3, P.black, { at: [s * 1.08, 0, z], segs: 8 }));
    });
  });
}

export const slabHotel: BuildingDef = {
  id: 'slab-hotel',
  name: 'State tourist hotel',
  style: 'International Modern, concrete',
  date: '1974',
  summary:
    'A hotel for package tours: seven storeys, sixty rooms all the same, every one with a balcony and a view of the river. ' +
    'From the 1960s state companies built hotels of this kind at Luxor and Aswan to earn foreign money, and in June 1974 a new law invited Arab and foreign investors in as well. ' +
    'The design could stand on any warm coast of the time. The balconies do shade the glass, and the pattern on the blank end walls is the only ornament. ' +
    'Trade goes up and down with the news: there are good years and there are winters when whole floors stay shut.',
  materials: ['reinforced concrete frame', 'hollow brick infill, rendered and painted', 'concrete screen blocks', 'aluminium sliding doors', 'glazed tiles'],
  lookFor: [
    { label: 'A balcony to every room', note: 'Each front is a white tray hung between thin fins. One mould cast them all.', at: [-8.5, 14.3, -3.4] },
    { label: 'Pattern on the blank wall', note: 'The ends have no windows, so the builder set raised blocks in the render. The sun does the rest.', at: [17.5, 11.5, -10] },
    { label: 'Folded roof over the lobby', note: 'A thin concrete sheet bent in zigzags is stiff enough to span the lobby without beams. It was a favourite of architects in the 1960s.', at: [4.8, 5.2, 4.9] },
    { label: 'Pool', note: 'Filled with treated water; the Nile was thought unsafe to swim in because of the bilharzia worm.', at: [-12.5, 1.4, 5.2] },
    { label: 'Coach', note: 'Guests come in forties, by coach from the airport or the station, and leave after two nights.', at: [12.8, 3.6, 12] },
  ],
  modelledOn: 'Generic. No single hotel is copied. Luxor’s New Winter Palace, a slab put up beside the old hotel in the 1960s or 1970s (sources differ) and pulled down in 2008, was of this family.',
  revisions: [
    { year: 1998, note: 'By 1998 each balcony has an air conditioner, and the entrance has been given new blue tiles.' },
    { year: 2015, note: 'By 2015 visitors have been few for four years. The upper three floors are closed, the pool is empty, and somebody has painted the fence in bright colours.' },
  ],
  build(b) {
    const ac = b.since(1998), shut = b.since(2015);
    const base = b.pick([P.concreteWhite, mix(P.concreteWhite, P.stuccoIvory, 0.6), mix(P.concreteWhite, P.desertSand, 0.25)]);
    const wall = shut ? tint(base, -0.05) : base, tray = shut ? tint(P.whitewash, -0.07) : P.whitewash;
    const q = { jitter: false }, o = fr([0, 0, 0]);
    const accent = b.pick([P.brickOrange, P.reliefYellow, P.brickOrange]);

    // ---- ground: road strip, drive, terrace, planting
    b.box(44, 0.05, 40, tint(P.desertSand, 0.02), { at: [0, 0, 0], ...q });
    b.box(24, 0.05, 11.2, P.asphalt, { at: [10, 0.02, 12.8], ...q });
    b.box(14.8, 0.05, 1.7, P.asphalt, { at: [9.9, 0.02, 19.15], ...q });
    const green = new Bag();
    green.flat(-21.6, -2.4, 0.08, 14.6, 18.6).flat(-21.6, 21.6, 0.08, -19.6, -17.6).flat(18.6, 21.6, 0.08, -15, 6.4);
    green.add(b, shut ? mix(P.berseemGreen, P.wheatStubble, 0.6) : P.berseemGreen);

    // ---- the slab
    b.box(L, TOP, ZF - ZB, wall, { at: [0, 0, CZ], ...q });
    parapet(b, L, ZF - ZB, 0.9, wall, [0, TOP, CZ], 0.2, false);
    b.box(L - 0.4, 0.05, ZF - ZB - 0.4, P.concrete, { at: [0, TOP, CZ], ...q });
    b.box(7, 3.0, 4.6, wall, { at: [6, TOP, CZ - 1.6], ...q });
    b.box(7.6, 0.2, 5.2, tray, { at: [6, TOP + 3.0, CZ - 1.6], ...q });
    for (const x of [-9, -7.4]) b.log(0.62, 1.3, P.aluminium, { at: [x, TOP + 0.5, CZ - 2.4], segs: 8 });
    b.box(3.4, 0.5, 1.4, P.concreteDark, { at: [-8.2, TOP, CZ - 2.4], ...q });
    satelliteDish(b, [-2, TOP, CZ - 1], 0.4, { r: 1.0, h: 1.0 });
    for (const x of [-14.6, -12.8, 12.6]) b.box(1.1, 0.9, 1.1, P.aluminium, { at: [x, TOP, CZ - 2], ...q });

    // ---- the front: one mesh of trays, slabs and fins; glass doors and curtains behind
    const D = 1.5, F = fr([0, 0, ZF]), T = new Bag(), glass = new Bag(), curtain = new Bag(), frame = new Bag(), dead = new Bag();
    for (let k = 0; k <= BAYS; k++) T.box(F, -L / 2 + k * BW - 0.08, -L / 2 + k * BW + 0.08, GF, TOP + 0.35, 0, D, true);
    for (let j = 0; j < N; j++) {
      const y = GF + j * SH, closed = shut && j >= 3;
      T.box(F, -L / 2, L / 2, y - 0.14, y + 0.06, 0, D, true);
      for (let k = 0; k < BAYS; k++) {
        const x = -L / 2 + (k + 0.5) * BW;
        const a = x - BW / 2 + 0.22, c = x + BW / 2 - 0.22;
        T.pane(F, x, y - 0.05, c - a, 1.03, D + 0.1);
        T.quad(F(c, y, D - 0.06), F(a, y, D - 0.06), F(a, y + 0.98, D - 0.06), F(c, y + 0.98, D - 0.06));
        T.quad(F(a, y + 0.98, D + 0.1), F(c, y + 0.98, D + 0.1), F(c, y + 0.98, D - 0.06), F(a, y + 0.98, D - 0.06));
        if (closed) {
          dead.pane(F, x + 0.2, y + 0.06, 2.3, 2.25, 0.03);
          continue;
        }
        glass.pane(F, x + 0.2, y + 0.06, 2.3, 2.25, 0.03);
        if (b.chance(0.6)) curtain.pane(F, x + 0.2 + b.pick([-0.72, 0.72]), y + 0.06, 0.8, 2.25, 0.05);
        frame.pane(F, x + 0.2, y + 0.06, 0.07, 2.25, 0.06);
      }
    }
    T.box(F, -L / 2, L / 2, TOP + 0.15, TOP + 0.35, 0, D, true);
    T.add(b, tray);
    // the back wall of each balcony in the hotel's colour
    const back = new Bag();
    back.pane(F, 0, GF, L, N * SH, 0.012);
    back.add(b, shut ? mix(accent, P.concreteWhite, 0.62) : mix(accent, P.concreteWhite, 0.35));
    glass.add(b, P.windowDark);
    b.loose(() => curtain.add(b, P.linenSail));
    frame.add(b, P.aluminium);
    dead.add(b, tint(P.concrete, -0.05));

    // ---- the back: corridor windows in strips, a stair tower of screen blocks
    const BK = fr([0, 0, ZB], Math.PI), strip = new Bag(), sill = new Bag();
    for (let j = 0; j < N; j++) {
      const y = GF + j * SH + 1.1;
      for (const x of spread(8, -14.4, 14.4)) {
        if (Math.abs(x + 6) < 2.8) continue;
        (shut && j >= 3 ? dead : strip).pane(BK, x, y, 2.6, 1.1, 0.03);
        sill.box(BK, x - 1.45, x + 1.45, y + 1.1, y + 1.24, 0, 0.4, true);
      }
    }
    b.box(4.6, TOP + 1.4, 2.2, tint(wall, -0.03), { at: [6, 0, ZB - 1.1], ...q });
    const screen = new Bag(), BS = fr([6, 0, ZB - 2.2], Math.PI);
    for (let r = 0; r < 20; r++) for (let k = 0; k < 4; k++) screen.pane(BS, -1.35 + k * 0.9, 2.6 + r * 0.95, 0.55, 0.6, 0.02);
    screen.add(b, tint(P.concreteDark, -0.18));
    b.panel(1.4, 2.1, P.steel, { at: [6, 0, ZB - 2.2], facing: '-z' });
    for (const x of [-13, -8.6, -4.2, 0.2, 11, 14.6]) strip.pane(BK, -x, 1.2, 2.2, 1.4, 0.03);
    strip.add(b, P.windowDark);
    sill.add(b, tray);
    if (shut) {
      const d2 = new Bag();
      for (let j = 3; j < N; j++) for (const x of spread(8, -14.4, 14.4)) if (Math.abs(x + 6) >= 2.8) d2.pane(BK, x, GF + j * SH + 1.1, 2.6, 1.1, 0.03);
      d2.add(b, tint(P.concrete, -0.05));
    }

    // ---- the ends: a pattern of raised blocks
    const blocks = new Bag();
    for (const s of ['+x', '-x'] as const) {
      const { f, len } = faceOf(0, CZ, L, ZF - ZB, s);
      for (let r = 0; r < 12; r++) for (let k = 0; k < 6; k++) {
        if ((r + k) % 2) continue;
        const x = -len / 2 + (len * (k + 0.5)) / 6, y = GF + 0.35 + r * 1.46, long = (r + 2 * k) % 3 === 0;
        blocks.box(f, x - 0.62, x + 0.62, y, y + (long ? 1.2 : 0.62), 0, long ? 0.26 : 0.16, true);
      }
    }
    blocks.add(b, tray);

    // ---- the lobby: glass walls under a folded roof, and a canopy on slanting posts
    const lx0 = -3.4, lx1 = 15.4, lz = 3.2, lw = lx1 - lx0, lx = (lx0 + lx1) / 2;
    b.box(lw, 3.5, lz - ZF, wall, { at: [lx, 0, (lz + ZF) / 2], ...q });
    const lg = new Bag(), lm = new Bag(), LF = fr([lx, 0, lz]);
    lg.pane(LF, 0, 0.15, lw - 1.2, 3.1, 0.03);
    for (const x of spread(9, -lw / 2 + 0.6, lw / 2 - 0.6)) lm.pane(LF, x, 0.1, 0.12, 3.2, 0.06);
    lm.pane(LF, 0, 2.4, lw - 1.2, 0.1, 0.055);
    for (const s of [-1, 1]) {
      const SF = fr([s > 0 ? lx1 : lx0, 0, -0.9], (s * Math.PI) / 2);
      lg.pane(SF, 0, 0.9, 6.4, 2.2, 0.03);
      for (const x of [-3.2, -1.1, 1.1, 3.2]) lm.pane(SF, x, 0.85, 0.12, 2.3, 0.06);
    }
    lg.add(b, P.windowDark);
    lm.add(b, P.aluminium);
    // the fold: a ribbon of nine ridges carried 2.6 m forward of the glass
    const folds = 8, zz = new Bag(), fw = (lw + 1.2) / folds, fy = 3.5, fh = 1.05, z1 = lz + 2.7, z0 = ZF + 1.4, th = 0.16;
    for (let k = 0; k < folds; k++) for (const h of [0, 1]) {
      const a = lx0 - 0.6 + (k + h / 2) * fw, c = a + fw / 2, ya = fy + (h ? fh : 0), yc = fy + (h ? 0 : fh);
      zz.quad([a, ya + th, z1], [c, yc + th, z1], [c, yc + th, z0], [a, ya + th, z0]);
      zz.quad([a, ya, z0], [c, yc, z0], [c, yc, z1], [a, ya, z1]);
      zz.quad([a, ya, z1], [c, yc, z1], [c, yc + th, z1], [a, ya + th, z1]);
      zz.tri([a, fy, lz + 0.02], [c, fy, lz + 0.02], h ? [a, ya, lz + 0.02] : [c, yc, lz + 0.02]);
    }
    zz.add(b, tray);
    for (let k = 1; k < folds; k += 2) {
      const x = lx0 - 0.6 + k * fw;
      for (const s of [-1, 1]) b.beam([x, 0, z1 - 0.7], [x + s * fw * 0.5, fy + (fh * 0.02), z1 - 0.5], 0.16, 0.2, tray, q);
    }
    // the entrance, its frame tiled
    const tiles = ac ? P.faienceBlue : tint(accent, 0.02);
    b.box(4.4, 3.1, 0.3, tiles, { at: [5.2, 0, lz + 0.12], ...q });
    b.panel(3.4, 2.5, P.windowDark, { at: [5.2, 0.05, lz + 0.28], depth: 0.04 });
    b.panel(0.08, 2.5, P.aluminium, { at: [5.2, 0.05, lz + 0.33], depth: 0.02 });
    b.box(5.4, 0.16, 2.6, P.travertine, { at: [5.2, 0, lz + 1.4], ...q });
    if (ac) {
      const g = new Bag();
      for (const x of [-1.9, 1.9]) for (let r = 0; r < 7; r++) g.pane(fr([5.2, 0, lz + 0.27]), x, 0.2 + r * 0.4, 0.42, 0.2, 0.012);
      g.add(b, P.egyptianBlue);
      b.box(L, 0.55, 0.14, P.faienceBlue, { at: [0, GF - 0.75, ZF + D + 0.02], ...q });
    }
    for (const x of [1.4, 5.2, 9]) b.light([x, 0.05, lz + 1.6], 3.6, 0xffe0b0);

    // ---- the name on the roof in bars of light
    const sign = new Bag(), SG = fr([-6.6, TOP + 1.3, ZF - 0.4]), h = 2.0, w = 1.25, t = 0.26;
    const strokes: [number, number, number, number][][] = [
      [[0, 0, t, h], [w - t, 0, w, h], [0, h / 2 - t / 2, w, h / 2 + t / 2]],
      [[0, 0, t, h], [w - t, 0, w, h], [0, 0, w, t], [0, h - t, w, h]],
      [[w / 2 - t / 2, 0, w / 2 + t / 2, h], [0, h - t, w, h]],
      [[0, 0, t, h], [0, 0, w, t], [0, h / 2 - t / 2, w * 0.8, h / 2 + t / 2], [0, h - t, w, h]],
      [[0, 0, t, h], [0, 0, w, t]],
    ];
    strokes.forEach((l, i) => l.forEach(([a, c, d, e]) => sign.box(SG, i * 1.75 + a, i * 1.75 + d, c, e, -0.1, 0.1, true)));
    sign.add(b, shut ? tint(P.reliefRed, -0.05) : P.windowLit);
    const legs = new Bag();
    for (const x of spread(6, 0.2, 8)) legs.box(SG, x - 0.05, x + 0.05, -1.3, 0.05, -0.2, -0.1);
    legs.box(SG, -0.2, 8.6, -0.1, 0, -0.2, -0.1, true);
    legs.add(b, P.steel);

    // ---- the pool on a low deck, left of the lobby
    const px = -12.4, pz = 5.6;
    b.box(17.6, 0.45, 15, shut ? tint(P.travertine, -0.06) : P.travertine, { at: [px, 0, pz], ...q });
    b.box(9.4, 0.05, 6.4, shut ? mix(P.faienceBlue, P.concreteWhite, 0.62) : POOL, { at: [px, 0.43, pz + 1.0], ...q });
    const E = new Bag(), ex = 5.0, ez = 3.5;
    E.box(o, px - ex, px + ex, 0.45, 0.58, pz + 1 + ez - 0.35, pz + 1 + ez).box(o, px - ex, px + ex, 0.45, 0.58, pz + 1 - ez, pz + 1 - ez + 0.35);
    E.box(o, px - ex, px - ex + 0.35, 0.45, 0.58, pz + 1 - ez, pz + 1 + ez).box(o, px + ex - 0.35, px + ex, 0.45, 0.58, pz + 1 - ez, pz + 1 + ez);
    E.add(b, ac ? P.egyptianBlue : P.whitewash);
    if (!shut) {
      const R = new Bag();
      for (const x of spread(7, px - 7, px + 5)) lounger(R, x, 0.45, pz - 3.6, Math.PI);
      b.loose(() => R.add(b, P.whitewash));
      for (const x of [px - 6, px - 2, px + 2]) shade(b, [x, 0.45, pz - 3.9], 1.2, accent);
      for (const x of [px + 6.6]) for (const z of [pz - 1, pz + 2.4]) caneSet(b, [x, 0.45, z], 0.3, P.whitewash, accent);
    } else {
      // the chairs stacked, sand in the corner of the basin
      b.loose(() => b.box(0.8, 1.3, 0.9, P.whitewash, { at: [px - 7.6, 0.45, pz - 5.4] }));
      b.loose(() => b.box(0.8, 0.9, 0.9, P.whitewash, { at: [px - 6.4, 0.45, pz - 5.4] }));
      b.blob(1.1, P.desertSand, { at: [px + 3.6, 0.44, pz + 3], stretch: [1.3, 0.12, 0.9] });
    }
    // the bar: a slab on two walls
    b.box(3.8, 0.14, 2.4, tray, { at: [px + 5, 2.9, pz - 5.6], ...q });
    b.sym((s) => b.box(0.16, 2.45, 2.0, wall, { at: [px + 5 + s * 1.5, 0.45, pz - 5.6], ...q }));
    b.box(2.8, 1.05, 0.5, tiles, { at: [px + 5, 0.45, pz - 4.9], ...q });

    // ---- the fence on the road
    const G = [new Bag(), new Bag(), new Bag(), new Bag()], rowZ = fr([0, 0, 19.3]);
    G[0]!.box(rowZ, -21.8, 2.4, 0, 0.5, -0.12, 0.12).box(rowZ, 17.4, 21.8, 0, 0.5, -0.12, 0.12);
    let gi = 0;
    for (const [x0, x1] of [[-21.8, 2.4], [17.4, 21.8]] as const) {
      const n = Math.round((x1 - x0) / 2.2);
      for (let k = 0; k <= n; k++) G[0]!.box(rowZ, x0 + ((x1 - x0) * k) / n - 0.1, x0 + ((x1 - x0) * k) / n + 0.1, 0, 1.6, -0.1, 0.1);
      for (let k = 0; k < n; k++) {
        const x = x0 + ((x1 - x0) * (k + 0.5)) / n, w2 = (x1 - x0) / n - 0.24;
        const B = shut ? G[1 + (gi++ % 3)]! : G[1]!;
        if (shut) B.box(rowZ, x - w2 / 2, x + w2 / 2, 0.55, 1.45, -0.03, 0.03);
        else for (const y of [0.7, 1.0, 1.3]) B.box(rowZ, x - w2 / 2, x + w2 / 2, y, y + 0.08, -0.03, 0.03);
      }
    }
    G[0]!.add(b, tray);
    G[1]!.add(b, shut ? P.reliefYellow : P.steel);
    G[2]!.add(b, P.faienceBlue);
    G[3]!.add(b, P.brickOrange);

    // ---- palms and bushes, flags, lamps, the coach
    for (const [x, z, ht] of [[-19.2, 16.6, 9], [-13.6, 16.8, 10], [-7.4, 16.4, 8.5], [19.4, 3.4, 9], [19.4, -5, 9], [-19.4, -4.4, 9]] as const) b.tree(ht + b.range(-0.4, 0.4), { kind: 'palm', at: [x, 0, z] });
    for (const [x, z] of [[-10.4, 16.8], [-16.6, 16.4], [-4, 16.6]] as const) bloom(b, 0.8, [x, 0, z], shut ? P.leaf : 0xb0407a, [1.3, 0.8, 0.9]);
    for (const x of [-0.6, 0.6, 1.8]) {
      b.cyl(0.05, 7, P.aluminium, { at: [x, 0, 17.4], segs: 5, ...q });
      b.loose(() => {
        if (!shut) b.box(1.0, 0.6, 0.03, x < 0 ? accent : x < 1 ? P.whitewash : P.faienceBlue, { at: [x + 0.55, 6.2, 17.4], rotY: -0.3, ...q });
      });
    }
    for (const [x, z] of [[3.6, 16.9], [16.6, 16.9]] as const) {
      b.cyl(0.07, 5, P.steel, { at: [x, 0, z], segs: 5 });
      b.sphere(0.3, P.windowLit, { at: [x, 5.2, z], segs: 6, ...q });
      b.light([x, 0.05, z], 6, 0xffe0b0);
    }
    if (!shut) for (const x of [px - 5, px + 5]) b.light([x, 0.5, pz + 1], 4, 0x9fe0f0);
    coach(b, [12.8, 0.07, 10.6], Math.PI / 2, P.whitewash, ac ? P.faienceBlue : accent);

    // ---- 1998: an air conditioner on each balcony; 2015 streaks under the closed floors
    if (ac) {
      const A = new Bag(), S = new Bag();
      for (let j = 0; j < N; j++) for (let k = 0; k < BAYS; k++) {
        const x = -L / 2 + (k + 0.5) * BW - 1.25, y = GF + j * SH + 0.06;
        A.box(F, x - 0.12, x + 0.32, y + 1.55, y + 2.05, 0.02, 0.4);
        if (shut && (j * 7 + k * 3) % 4 === 0) S.pane(F, x + 0.3 + (k % 3) * 0.8, y - 0.1, 0.26, 0.8, D + 0.11);
      }
      A.add(b, P.aluminium);
      S.add(b, tint(P.concrete, -0.05));
    }

    // ---- where one can walk
    b.collider(L, ZF - ZB, { at: [0, 0, CZ] });
    b.collider(4.6, 2.2, { at: [6, 0, ZB - 1.1] });
    b.collider(lw, lz - ZF, { at: [lx, 0, (lz + ZF) / 2] });
    b.deck(17.6, 15, 0.45, { at: [px, 0, pz] });
    b.collider(10, 7, { at: [px, 0, pz + 1] });
    b.collider(10.5, 2.5, { at: [12.8, 0, 10.6] });
    b.collider(24.2, 0.3, { at: [-9.7, 0, 19.3] });
    b.collider(4.4, 0.3, { at: [19.6, 0, 19.3] });
  },
};
