import { P, mix, orderSize, tint, type BuildingDef } from '@ah/kit';
import { Flat, Sheet, drapedBlock, hole, op, pane, paving, rect, slab, slope, strokes, wall, type Side } from './shared';

/*
 * The Julian Basilica on the forum of Corinth, at nine-tenths of its size: 35.0 x 21.5 m for the 38.44 x 23.67 m that Paul
 * Scotton gives (130 x 80 Roman feet). It faces the forum with its long side. All rests on his module of 10 Roman feet,
 * here M = 2.69 m: thirteen bays by eight outside, nine by four round the inner hall.
 */
export const julianBasilica: BuildingDef = {
  id: 'julian-basilica',
  name: 'Law court of the colony',
  style: 'Roman basilica of the time of Augustus',
  date: 'about AD 10',
  summary:
    'Magistrates of the Roman colony judged cases here, among statues of the emperor’s family. The hall stands on a basement 4 metres high, so that everyone in the forum looked up at it, and columns run round all four sides of the middle space. ' +
    'It is a type brought from Italy and set in a town where many of the first settlers had been slaves. Slaves did much of the heavy work of building it. ' +
    'Remains: the basement, and loose blocks from a small part of what stood above it. The model is nine-tenths of the true size. The upper windows, the roof and the furniture are restored; dates offered for it run from about 2 BC to AD 15.',
  materials: ['poros limestone', 'white stucco', 'marble floor and statues', 'timber trusses', 'fired clay tiles'],
  modelledOn:
    'The Julian Basilica at Corinth, dug by the American School in 1914 and 1915 and studied anew by Paul Scotton, Catherine de Grazia Vanderpool and Carolynn Roncaglia (Corinth XXII, 2022). Saul Weinberg had dated it under Claudius',
  influences: ['roman-colony'],
  lookFor: [
    { label: 'Hall on a basement', note: 'The basement was a real room, a corridor round a core of earth, lit by small windows. What was kept or sold in it is not known.', at: [11, 2.2, 3.3] },
    { label: 'Stair and porch', note: 'The door is in the long side towards the forum, not at a narrow end as in most later churches.', at: [0, 4.4, 7.6] },
    { label: 'Two rows of half-columns', note: 'Corinthian outside, a tall order below and a short one above, one bay to every ten Roman feet. They hold nothing up.', at: [-10.7, 9.4, 3.2] },
    { label: 'Raised windows', note: 'A window in each upper bay lets light in over the heads of the crowd. Their place is worked out from loose blocks.', at: [-13.4, 11.4, 3.1] },
    { label: 'Columns on all four sides', note: 'Ionic columns make a walk round the inner hall. A crowd could stand under it while the court sat in the middle.', at: [9.4, 8.5, -2.6] },
    { label: 'Statues of the ruling house', note: 'Augustus with his head covered for sacrifice, his grandsons Gaius and Lucius and others were found here. They stand here as plain draped blocks.', at: [0, 6.6, -16.2] },
  ],
  revisions: [
    { year: 150, note: 'In the time of the Antonine emperors the porch and walls are dressed again: granite, marble carving and slabs of coloured marble. Which parts were of granite is assumed here.' },
  ],
  build(b) {
    const cut = b.cutaway, rich = b.since(150), M = 2.69, X = (13 * M) / 2, D = 8 * M, Z1 = 3.0, Z0 = Z1 - D, cz = (Z0 + Z1) / 2, T = 0.8;
    const PL = 3.75, H1 = 5.3, S1 = 0.55, H2 = 2.66, y1 = PL + H1, y2 = y1 + S1, y3 = y2 + H2, EN = 1.05, WT = y3 + EN;
    const poros = P.porosStone, st = P.stucco, marble = P.marble, tile = P.corinthTile, wood = P.oak, wallC = st;
    const cxw = 4.2; // opened to the right of this line

    // ---- the forum, the basement with its slits
    slab(b, rect(-17.8, 17.8, Z0 - 0.7, 19.8), 0, 0.04, tint(P.gravel, 0.02)); paving(b, rect(-17.8, 17.8, Z1 + 0.4, 19.8), 0.03, mix(marble, P.citadelStone, 0.3), 1.8);
    const bas = (s: Side): number[] => (s.endsWith('z') ? [-13.4, -10.7, -8.0, 8.0, 10.7, 13.4] : [cz - 7, cz, cz + 7]);
    const slit = (s: Side) => bas(s).map((p) => op(s, p, 0.7, 0.7, 2.3, { color: tint(poros, -0.6), reveal: 0.3 }));
    wall(b, rect(-X, X, Z0, Z1), 0, PL - 0.3, poros, { manner: 'block', course: 0.62, stone: 1.4, stones: 210, ops: [...slit('+z'), ...slit('-z').map((o) => ({ ...o })), ...slit('+x'), ...slit('-x')] });
    slab(b, rect(-X - 0.12, X + 0.12, Z0 - 0.12, Z1 + 0.12), 0, 0.35, tint(poros, -0.06));
    slab(b, rect(-X - 0.15, X + 0.15, Z0 - 0.15, Z1 + 0.15), PL - 0.3, 0.3, tint(poros, 0.05));

    // ---- outer walls in two orders, a window in every upper bay
    const wins = (s: Side, ps: number[]) => ps.map((p) => op(s, p, 1.25, 1.75, y2 - PL + 0.4, { through: true }));
    const bx = Array.from({ length: 13 }, (_, i) => -X + (i + 0.5) * M), bz = Array.from({ length: 8 }, (_, i) => Z0 + (i + 0.5) * M), full = y3 - PL;
    const low = 0.95;
    wall(b, rect(-X, cut ? cxw : X, Z1 - T, Z1), PL, full, wallC, { solid: false, ops: [hole('+z', 0, 2.5, 4.2), ...wins('+z', bx.filter((x) => !cut || x < cxw - 1))] });
    if (cut) slab(b, rect(cxw, X, Z1 - T, Z1), PL, low, wallC);
    wall(b, rect(-X, X, Z0, Z0 + T), PL, full, wallC, { solid: false, ops: wins('-z', bx) });
    wall(b, rect(-X, -X + T, Z0 + T, Z1 - T), PL, full, wallC, { solid: false, ops: wins('-x', bz.slice(1, 7)) });
    if (cut) slab(b, rect(X - T, X, Z0 + T, Z1 - T), PL, low, wallC); else wall(b, rect(X - T, X, Z0 + T, Z1 - T), PL, full, wallC, { solid: false, ops: wins('+x', bz.slice(1, 7)) });
    b.collider(X * 2, D, { at: [0, 0, cz] });
    // half-columns, their capitals, string course and entablature
    const pil = new Sheet(), cap = new Sheet(), str = new Sheet(), band = new Sheet();
    const each = (s: Side, face: number, p: number) => {
      const q = s === '+z' || s === '+x' ? 1 : -1, ax = s.endsWith('z'), put = (S: Sheet, y: number, w: number, h: number, d: number) => S.box(ax ? p : face + (q * d) / 2, y, ax ? face + (q * d) / 2 : p, ax ? w : d, h, ax ? d : w, true);
      put(pil, PL, 0.52, H1 - 0.5, 0.22); put(cap, PL, 0.68, 0.22, 0.3); put(cap, y1 - 0.5, 0.66, 0.5, 0.3); put(pil, y2, 0.38, H2 - 0.3, 0.18); put(cap, y3 - 0.3, 0.5, 0.3, 0.25);
    };
    const line = (n: number, a: number) => Array.from({ length: n + 1 }, (_, i) => a + i * M).map((p, i) => (i === 0 ? p + 0.26 : i === n ? p - 0.26 : p));
    for (const x of line(13, -X)) { if (!cut || x < cxw) each('+z', Z1, x); each('-z', Z0, x); }
    for (const z of line(8, Z0)) { each('-x', -X, z); if (!cut) each('+x', X, z); }
    const course = (S: Sheet, y: number, h: number, e: number) => {
      const fx1 = cut ? cxw : X + e, w = fx1 + X + e;
      S.box((fx1 - X - e) / 2, y, Z1 - T / 2 + e / 2, w, h, T + e, true); S.box(0, y, Z0 + T / 2 - e / 2, X * 2 + e * 2, h, T + e, true); S.box(-X + T / 2 - e / 2, y, cz, T + e, h, D - T * 2, true); if (!cut) S.box(X - T / 2 + e / 2, y, cz, T + e, h, D - T * 2, true);
    };
    course(str, y1, S1 - 0.14, 0.14); course(str, y2 - 0.14, 0.14, 0.32); course(str, y3, 0.45, 0.14); course(band, y3 + 0.45, 0.32, 0.1); course(str, WT - 0.28, 0.28, 0.42);
    pil.put(b, rich ? mix(P.citadelStone, marble, 0.35) : tint(st, -0.05)); cap.put(b, rich ? marble : tint(st, 0.03)); str.put(b, rich ? marble : tint(st, -0.02)); band.put(b, rich ? tint(marble, -0.08) : tint(P.frescoRed, 0.12), { glow: false });
    if (rich) { // slabs of coloured marble between the half-columns of the front
      const a = new Sheet(), c = new Sheet(); bx.forEach((x, i) => { if (Math.abs(x) < 4 || (cut && x > cxw)) return; (i % 2 ? a : c).on('+z', Z1, pane(x, PL + 0.6, 1.5, 3.4), 0.04); }); a.put(b, mix(P.marbleGreen, marble, 0.3), { glow: false }); c.put(b, mix(P.marbleRed, marble, 0.35), { glow: false });
    }

    // ---- inside: marble floor, Ionic columns all round, the beams
    const ix = (9 * M) / 2, iz = (4 * M) / 2, ih = y3 - PL - 0.55, os = orderSize(ih, { order: 'ionic' }), bm = new Sheet();
    slab(b, rect(-X + T, X - T, Z0 + T, Z1 - T), PL, 0.05, tint(marble, -0.03));
    const pts: [number, number][] = [];
    for (let i = 0; i <= 9; i++) for (const s of [-1, 1]) pts.push([-ix + i * M, cz + s * iz]);
    for (let i = 1; i < 4; i++) for (const s of [-1, 1]) pts.push([s * ix, cz - iz + i * M]);
    for (const [x, z] of pts) b.orderColumn(os.r * 0.92, ih, st, { order: 'ionic', detail: 'low', at: [x, PL + 0.05, z] });
    for (const s of [-1, 1]) bm.box(0, PL + 0.05 + ih, cz + s * iz, ix * 2 + 0.7, 1.05, 0.6, true).box(s * ix, PL + 0.05 + ih, cz, 0.6, 1.05, iz * 2 - 0.6, true);
    bm.put(b, st);
    const f = new Flat(); f.frame(P.marbleGreen, 0, -ix + 0.7, ix - 0.7, cz - iz + 0.7, cz + iz - 0.7, 0.18);
    for (let i = 0; i < 8; i++) for (let j = 0; j < 3; j++) f.rect((i + j) % 2 ? tint(P.marbleYellow, 0.08) : tint(marble, -0.14), 0, -ix + 1.35 + i * M, -ix + 1.35 + (i + 0.94) * M, cz - iz + 1.35 + j * M, cz - iz + 1.35 + (j + 0.94) * M);
    f.put(b, [0, PL + 0.062, 0]);
    // the three niches of the back wall, the judge's platform, the altar, the statues
    const nw = Z0 + T, nf = new Sheet(), nd = new Sheet();
    for (const [x, w] of [[0, 4.6], [-9.4, 3.4], [9.4, 3.4]] as const) { nd.on('+z', nw, pane(x, PL + 0.05, w, 4.3), 0.03); for (const e of [-1, 1]) nf.box(x + e * (w / 2 + 0.2), PL + 0.05, nw + 0.12, 0.4, 4.3, 0.24); nf.box(x, PL + 4.35, nw + 0.16, w + 1.0, 0.45, 0.32, true); }
    nd.put(b, tint(P.frescoRed, 0.14), { glow: false }); nf.put(b, marble);
    slab(b, rect(-3.4, 3.4, cz - iz + 0.8, cz - iz + 3.4), PL + 0.05, 0.75, marble); b.stairs(1.6, 0.75, 0.9, 4, marble, { at: [0, PL + 0.05, cz - iz + 3.85] });
    b.box(1.0, 0.55, 0.7, marble, { at: [0, PL + 0.8, cz - iz + 1.4], jitter: false }); b.box(1.0, 0.95, 0.14, marble, { at: [0, PL + 1.35, cz - iz + 1.12], jitter: false }); b.sym((s) => b.box(2.0, 0.48, 0.55, wood, { at: [s * 2.1, PL + 0.8, cz - iz + 1.6], jitter: false }));
    b.box(0.95, 1.1, 0.95, marble, { at: [0, PL + 0.05, cz + 2.4], jitter: false }); strokes(b, 0.7, 2, 0.24, tint(marble, -0.45), [0, PL + 0.4, cz + 2.89]);
    b.loose(() => {
      for (const x of [0, -1.5, 1.5, -9.4, 9.4]) drapedBlock(b, [x, PL + 0.05, nw + 0.85], x === 0 ? 2.2 : 1.95, marble);
      for (const x of [-5.4, 5.4]) drapedBlock(b, [x, PL + 0.05, nw + 0.7], 1.9, marble, 0.9);
    });
    const bench = new Sheet(); for (const x of [-7.5, -5.2, 5.2, 7.5]) bench.box(x, PL + 0.05, cz + 0.6, 0.45, 0.45, 3.4); b.loose(() => { bench.put(b, wood); });

    // ---- roof: one low gable of 9 degrees over everything, on trusses
    const rise = (D / 2) * Math.tan((9 * Math.PI) / 180), RY = WT + rise, ov = 0.55, k = rise / (D / 2);
    const A: [number, number] = [-X - 0.5, X + 0.5], half: [number, number] = [-X - 0.5, cxw];
    const sl = (s: Side, a: [number, number]) => slope(b, s, [0, cz], { D: D / 2 + ov, D1: 0, y0: WT - ov * k + 0.02, y1: RY + 0.02, a, i: a, step: 1.0, color: tile, under: wood });
    sl('-z', A); sl('+z', cut ? half : A);
    b.box(X * 2 + 1.0, 0.18, 0.42, tint(tile, 0.05), { at: [0, RY + 0.12, cz], jitter: false });
    const gable = (x: number) => b.extrude([[-D / 2, 0], [D / 2, 0], [0, rise - 0.03]], T, wallC, { at: [x, WT, cz], rotY: Math.PI / 2, jitter: false });
    gable(-X); if (!cut) gable(X - T);
    for (const s of cut ? [-1] : [-1, 1]) for (const e of [-1, 1]) b.beam([s * (X + 0.25), WT + 0.05 - ov * k, cz + e * (D / 2 + ov)], [s * (X + 0.25), RY + 0.05, cz], 0.5, 0.22, rich ? marble : st, { jitter: false });
    const tr = new Sheet();
    for (let i = 0; i < 6; i++) { const x = cxw + 0.4 + i * ((X - cxw - 1.2) / 5); if (i % 2 === 0) { const e = cut ? cz + iz + 0.5 : Z1 - T / 2, a = Z0 + T / 2; tr.box(x, WT - 0.5, (a + e) / 2, 0.3, 0.42, e - a, true); if (cut) { b.beam([x, RY - 0.25 - k * (iz + 0.5), e], [x, RY - 0.25, cz], 0.22, 0.24, wood, { jitter: false }); b.beam([x, WT - 0.1, cz], [x, RY - 0.25, cz], 0.2, 0.2, wood, { jitter: false }); } } }
    for (const x of [-14.5, -10.5, -6.5, -2.5, 1.5]) tr.box(x, WT - 0.5, cz, 0.3, 0.42, D - T, true);
    tr.put(b, wood);

    // ---- stair and porch
    const pw = 4.4, pz = Z1 + 3.1, run = 6.0;
    slab(b, rect(-pw, pw, Z1, pz + 0.35), 0, PL, poros); b.collider(pw * 2, 3.4, { at: [0, 0, Z1 + 1.7] });
    b.stairs(pw * 2 - 1.2, PL, run, 15, tint(marble, -0.05), { at: [0, 0, pz + 0.35 + run / 2], jitter: false });
    for (const s of [-1, 1]) { b.extrude([[0, 0], [run, 0], [run, 0.9], [run - 0.8, 0.9], [0.4, PL], [0, PL]], 0.6, poros, { at: [s > 0 ? pw - 0.6 : -pw, 0, pz + 0.35], rotY: -Math.PI / 2, jitter: false }); }
    const ph = 5.1, cs = orderSize(ph, { order: 'corinthian' });
    for (const x of [-3.75, -1.35, 1.35, 3.75]) b.orderColumn(cs.r, ph, rich ? mix(P.citadelStone, P.slate, 0.15) : st, { order: 'corinthian', cap: marble, flutes: !rich, detail: 'normal', plinth: true, at: [x, PL, pz - 0.35] });
    b.entablature([-3.75, 3.75], 1.0, rich ? marble : st, { order: 'ionic', at: [0, PL + ph, pz - 0.35], zs: [-3.0, 0], only: ['+z', '+x', '-x'], t: 0.62, detail: 'low', paint: rich ? false : undefined });
    b.pediment(9.0, 1.15, rich ? marble : st, { at: [0, PL + ph + 1.0, pz + 0.0], ornaments: 'palmette', ornament: tile, field: tint(P.egyptianBlue, 0.15) });
    b.tileRoof(8.7, 3.2, 1.1, tile, { at: [0, PL + ph + 1.0, Z1 + 1.55], ridge: 'z', detail: 'low', wall: false, overhang: 0.1 });
    strokes(b, 5.6, 1, 0.3, tint(marble, -0.5), [0, PL + ph + 0.42, pz - 0.35 + 0.34]);
    b.sym((s) => b.box(1.15, 4.1, 0.12, P.bronze, { at: [s * 1.32, PL + 0.03, Z1 - T - 0.5], rotY: Math.PI / 2 + s * 0.15, jitter: false }));
    const fr = new Sheet(); for (const s of [-1, 1]) fr.box(s * 1.45, PL, Z1 + 0.06, 0.4, 4.3, 0.22); fr.box(0, PL + 4.25, Z1 + 0.1, 3.6, 0.45, 0.34, true); fr.put(b, marble);
    // forum furniture
    b.lasting(() => { for (const x of [-9.5, 9.5]) drapedBlock(b, [x, 0.06, 9.6], 2.0, tint(marble, -0.03), 1.6); });
    b.light([0, 0, 14], 4, 0xffb868);
  },
};
