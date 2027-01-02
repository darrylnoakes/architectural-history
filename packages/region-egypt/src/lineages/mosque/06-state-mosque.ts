import { P, datePalm, tint, type BuildingDef } from '@ah/kit';
import { STILL, T, archRow, arched, carvedDome, crescent, crestRound, flat, pulpit, rect, slab, star, strokes, threeStage, tombChamber, type Pt } from './shared';

/*
 * The shrine rebuilt by the state on the same ground, 44 x 50 m. The saint's chamber (`T`) stays where
 * it was inside a casing of stone; the great hall stands to its left, its prayer wall at z = -21.
 */

const X0 = -17.5, X1 = 10.5, CX = (X0 + X1) / 2, Z0 = -21.5, Z1 = 5, CZ = (Z0 + Z1) / 2;
const H = 10.4, FL = 0.9; // roof, and the floor of the hall above the square
const MX = 15.4, MZ = 3.0; // the minarets, either side of the hall's middle line

export const stateMosque: BuildingDef = {
  id: 'state-mosque',
  name: 'State mosque',
  style: 'Neo-Mamluk',
  date: '1948',
  summary:
    'The old shrine has been pulled down and a great mosque built in its place, round the grave that has not moved. ' +
    'Pointed windows, striped arches, stepped merlons and minarets of three stages come from the Cairo of the Mamluks, by way of fifty years of drawings and repairs, but the frame is reinforced concrete and the stone is a facing. ' +
    'The court is roofed, with a raised lantern in the middle, and a wide paved square has been cleared in front for the festival crowds.',
  materials: ['reinforced concrete', 'limestone facing', 'red and cream striped arches', 'coloured glass and gypsum', 'marble'],
  modelledOn:
    'The Qenawi mosque at Qena, rebuilt in 1948 under King Farouk, who is said to have laid the foundation stone himself. From descriptions of it come the porch on columns up six steps, the roofed court with a small shallow dome and the domed tomb beside the hall. The size is reduced. Two published descriptions give it one minaret, beside the main entrance; the pair here, the stripes and the carved dome are typical of state mosques of the period, not a record of that building.',
  influences: ['neo-mamluk'],
  lookFor: [
    { label: 'Minarets of three stages', note: 'Square, eight-sided and round, with a balcony over each stage, after the towers of the fourteenth century. At about 40 metres they can be seen from all over the town.', at: [CX + MX, 27, MZ + 2.2] },
    { label: 'Porch', note: 'Six steps lead to a canopy on columns before the main door. The old mosques had a recess in the wall instead.', at: [CX, 6.4, 9.3] },
    { label: 'The same tomb chamber', note: 'The saint’s grave and the four walls round it are where they were in 1760, now inside a stone casing under a tall dome carved in zigzags.', at: [T.x, 3.2, T.z + 4.4] },
    { label: 'Lantern over the court', note: 'What was once an open court is a roofed hall, lit from windows round a raised middle part with a shallow dome.', at: [CX - 3, H + 3.4, CZ + 5.4] },
    { label: 'Striped arches', note: 'Red and cream stones alternate round the windows. Here they are a facing on concrete, and carry nothing.', at: [CX - 9.5, 7.2, Z1 + 0.2] },
  ],
  revisions: [{ year: 2006, note: 'The square has been laid with marble and planted with palms, and floodlights shine on the front. At Qena the mosque and its square were restored and enlarged between 2002 and 2006.' }],
  build(b) {
    const st = P.cairoLimestone, red = P.ablaqRed, cream = P.ablaqCream, conc = P.concrete, late = b.since(2006);
    tombChamber(b);

    // ---- the hall: walls, floor, four rows of columns, roof
    slab(b, X0, X1, Z0, Z1, 0, FL, tint(st, -0.04));
    b.deck(X1 - X0, Z1 - Z0, FL, { at: [CX, 0, CZ] });
    slab(b, X0 + 0.6, X1 - 0.6, Z0 + 0.6, Z1 - 0.6, FL, FL + 0.04, tint(P.reliefRed, -0.08));
    slab(b, X0, X1, Z0, Z0 + 0.6, FL, H, st, { solid: true });
    slab(b, X0, X0 + 0.6, Z0 + 0.6, Z1, FL, H, st, { solid: true });
    slab(b, X1 - 0.6, X1, Z0 + 0.6, Z1, FL, H, st, { solid: true });
    slab(b, X0 + 0.6, CX - 1.5, Z1 - 0.6, Z1, FL, H, st, { solid: true });
    slab(b, CX + 1.5, X1 - 0.6, Z1 - 0.6, Z1, FL, H, st, { solid: true });
    slab(b, CX - 1.5, CX + 1.5, Z1 - 0.6, Z1, 5.2, H, st);
    for (const z of [-16.4, -12.6, -3.9, -0.1]) {
      archRow(b, X1 - X0 - 1.2, 7, P.stuccoIvory, { at: [CX, 0, z], spring: 5.2, rise: 1.9, top: H - 0.1, pier: 0.8, t: 0.55, shape: 'pointed', low: true });
      for (let i = 1; i < 7; i++) b.cyl(0.3, 5.2 - FL, P.marble, { at: [X0 + 0.6 + (i * (X1 - X0 - 1.2)) / 7, FL, z], segs: 6 });
    }
    // the roof: a ring of slabs round the lantern; the front right part is lifted off for study
    const lz0 = -12.6, lz1 = -3.9, lw = 5.9;
    slab(b, X0, X1, Z0, lz0, H, H + 0.35, conc);
    slab(b, X0, CX - lw, lz0, Z1, H, H + 0.35, conc);
    if (!b.cutaway) {
      slab(b, CX + lw, X1, lz0, Z1, H, H + 0.35, conc);
      slab(b, CX - lw, CX + lw, lz1, Z1, H, H + 0.35, conc);
    }
    // the lantern
    for (const s of [-1, 1]) {
      slab(b, CX - lw, CX + lw, s > 0 ? lz1 - 0.4 : lz0, s > 0 ? lz1 : lz0 + 0.4, H, H + 3.0, st);
      slab(b, s > 0 ? CX + lw - 0.4 : CX - lw, s > 0 ? CX + lw : CX - lw + 0.4, lz0 + 0.4, lz1 - 0.4, H, H + 3.0, st);
      const wz = (n: number): Pt[][] => Array.from({ length: n }, (_, i) => arched((i - (n - 1) / 2) * 1.8, 0.9, 1.0, 1.7));
      flat(b, wz(6), P.windowDark, { at: [CX, H, s > 0 ? lz1 : lz0], facing: s > 0 ? '+z' : '-z' });
      flat(b, wz(4), P.windowDark, { at: [CX + s * lw, H, (lz0 + lz1) / 2], facing: s > 0 ? '+x' : '-x' });
    }
    slab(b, CX - lw - 0.2, CX + lw + 0.2, lz0 - 0.2, lz1 + 0.2, H + 3, H + 3.3, conc);
    b.indoDome(3.0, P.stuccoIvory, { at: [CX, H + 3.3, (lz0 + lz1) / 2], profile: 'shallow', drum: { h: 0.6 }, finial: 'crescent', finialColor: P.bronze, segs: 16, rows: 5 });

    // ---- outside: a string course, a crest, two-light windows under striped arches
    crestRound(b, X0, X1, Z0, Z1, H + 0.35, 1.15, st, 'nsew', 2.2);
    for (const [facing, at, len] of [['+z', [CX, 0, Z1], X1 - X0], ['-z', [CX, 0, Z0], X1 - X0], ['-x', [X0, 0, CZ], Z1 - Z0], ['+x', [X1, 0, CZ], Z1 - Z0]] as const) {
      flat(b, [rect(0, H - 0.75, len, 0.35), rect(0, FL + 0.9, len, 0.18)], cream, { at: [...at], facing, z: 0.05 });
      let us = len > 27 ? [-9.6, -6.4, 6.4, 9.6] : [-10.6, -7, -3.4, 0.2, 3.8, 7.4, 11];
      if (facing === '-z') us = [-11, -7.4, -3.8, 3.8, 7.4, 11];
      if (facing === '+x') us = [-3.4, 11]; // the tomb and a minaret stand against the rest
      if (facing === '-x') us = us.filter((u) => u < 9);
      const ring = (k: number): Pt[][] => us.flatMap((u) => {
        const c = arched(0, 0, 2.0, 2.0, 'pointed', 1.5).slice(1, -1), out: Pt[][] = [];
        for (let i = 0; i + 1 < c.length; i++) if (i % 2 === k) { const o = (p: Pt): Pt => [p[0] * 1.32, (p[1] - 0.5) * 1.28 + 0.5]; out.push(([c[i], c[i + 1], o(c[i + 1]), o(c[i])] as Pt[]).map(([x, y]): Pt => [x + u, y + 5.35])); }
        return out;
      });
      flat(b, us.map((u) => arched(u, 2.4, 2.0, 4.95, 'pointed', 1.5)), tint(st, -0.08), { at: [...at], facing, z: 0.04 });
      flat(b, ring(0), red, { at: [...at], facing, z: 0.07 });
      flat(b, ring(1), cream, { at: [...at], facing, z: 0.07 });
      flat(b, us.flatMap((u) => [arched(u - 0.42, 2.7, 0.65, 3.0), arched(u + 0.42, 2.7, 0.65, 3.0)]), P.windowDark, { at: [...at], facing, z: 0.07 });
      flat(b, us.flatMap((u) => star(u, 6.35, 0.36)), P.windowDark, { at: [...at], facing, z: 0.07 });
    }
    b.lathe([[1.7, 0], [1.65, 6.5], [0, 7.6]], st, { at: [CX, 0, Z0 + 0.05], start: Math.PI / 2, sweep: Math.PI, segs: 8 });

    // ---- the porch: six steps, four pairs of columns, a flat canopy with a crest
    slab(b, CX - 5.6, CX + 5.6, Z1, 9.2, 0, FL, tint(st, -0.02));
    b.deck(11.2, 4.2, FL, { at: [CX, 0, 7.1] });
    b.stairs(9.4, FL, 2.1, 6, P.marble, { at: [CX, 0, 10.25] });
    for (let i = 0; i < 6; i++) b.deck(9.4, 0.35, (FL * (i + 1)) / 6, { at: [CX, 0, 11.3 - (i + 0.5) * 0.35] });
    archRow(b, 11, 3, st, { at: [CX, 0, 8.7], spring: 4.6, rise: 1.7, top: 7.2, pier: 0.95, t: 0.6, shape: 'pointed', vous: [red, cream] });
    b.sym((s) => archRow(b, 3.4, 1, st, { at: [CX + s * 5.2, 0, 6.75], rotY: Math.PI / 2, spring: 4.6, rise: 1.5, top: 7.2, pier: 0.8, t: 0.6, shape: 'pointed' }));
    for (const u of [-5.2, -1.83, 1.83, 5.2]) for (const d of [-0.24, 0.24]) b.cyl(0.19, 4.6 - FL, P.marble, { at: [CX + u + d, FL, 8.7], segs: 8 });
    slab(b, CX - 5.7, CX + 5.7, Z1, 9.2, 7.2, 7.55, conc);
    crestRound(b, CX - 5.7, CX + 5.7, Z1, 9.2, 7.55, 0.8, st, 'sew', 1.3);
    // the door
    flat(b, [arched(0, FL, 2.7, 4.25)], P.bronze, { at: [CX, 0, Z1 - 0.5] });
    flat(b, [-0.9, -0.45, 0.45, 0.9].flatMap((u) => [1.3, 2.3, 3.3].map((y) => rect(u, y, 0.34, 0.8))), P.giltElectrum, { at: [CX, 0, Z1 - 0.5], z: 0.05 });
    flat(b, [rect(0, 5.7, 5, 0.8)], P.reliefGreen, { at: [CX, 0, Z1], z: 0.06 });
    flat(b, strokes(0, 5.7, 4.8, 0.8), cream, { at: [CX, 0, Z1], z: 0.08 });

    // ---- the tomb: casing of stone round the old walls, eight sides, a tall carved dome
    const { x, z } = T, e = 4.35, ch = 10.6;
    slab(b, x - e, x + e, z - e, z - T.w / 2, 0, ch, st, { solid: true });
    slab(b, x - e, x - T.w / 2, z - T.w / 2, z + e, 0, ch, st);
    slab(b, x + T.w / 2, x + e, z - T.w / 2, z + e, 0, ch, st, { solid: true });
    slab(b, x - T.w / 2, x - 0.8, z + T.w / 2, z + e, 0, ch, st, { solid: true });
    slab(b, x + 0.8, x + T.w / 2, z + T.w / 2, z + e, 0, ch, st, { solid: true });
    slab(b, x - 0.8, x + 0.8, z + T.w / 2, z + e, 2.5, ch, st);
    slab(b, x - T.w / 2, x + T.w / 2, z - T.w / 2, z + T.w / 2, ch - 0.4, ch, conc);
    crestRound(b, x - e, x + e, z - e, z + e, ch, 0.95, st, 'nsew', 1.45);
    for (const [facing, at] of [['+z', [x, 0, z + e]], ['+x', [x + e, 0, z]], ['-z', [x, 0, z - e]]] as const) {
      flat(b, [arched(-2.4, 3.6, 1.1, 4.4), arched(0, 3.6, 1.1, 4.4), arched(2.4, 3.6, 1.1, 4.4)], P.windowDark, { at: [...at], facing });
      flat(b, [rect(0, 8.7, 8.6, 0.55)], P.reliefGreen, { at: [...at], facing });
      flat(b, strokes(0, 8.7, 8.2, 0.55), cream, { at: [...at], facing, z: 0.05 });
    }
    b.cyl(4.2, 1.1, st, { at: [x, ch, z], rTop: 3.8, segs: 8, rotY: Math.PI / 8 });
    carvedDome(b, 3.35, 4.9, 2.4, [x, ch + 1.1, z], st, cream);
    crescent(b, [x, ch + 8.35, z], 2.0);
    for (let k = 0; k < 8; k++) { const a = ((k + 0.5) * Math.PI) / 4; flat(b, [arched(0, 0.4, 0.8, 1.6)], P.windowDark, { at: [x + Math.sin(a) * 3.48, ch + 1.1, z + Math.cos(a) * 3.48], facing: a, z: 0.03 }); }

    // ---- the two minarets
    b.sym((s) => {
      threeStage(b, 2.15, 40, [CX + s * MX, 0, MZ], st, { baseH: 0.34, zig: cream });
      b.collider(4.3, 4.3, { at: [CX + s * MX, 0, MZ] });
    });

    // ---- inside: niche, pulpit, electric chandeliers
    b.archway(4.4, 6.4, cream, { at: [CX, FL, Z0 + 0.85], t: 0.45, open: 1.9, openH: 4.2, shape: 'pointed', blind: P.marbleGreen, surround: cream, surround2: red });
    pulpit(b, [CX + 3.2, FL, Z0 + 1.1], P.cedarMast);
    b.loose(() => {
      for (const [u, v] of [[-8, -14.5], [0, -14.5], [8, -14.5], [-8, -2], [0, -2], [8, -2]]) { b.lathe([[0.5, 0], [0.62, 0.25], [0.2, 0.5]], P.windowLit, { at: [CX + u, 5.4, v], segs: 6, ...STILL }); b.light([CX + u, FL + 0.1, v], 4.2, 0xffe2b0); }
    });

    // ---- the square: lamps on posts, low wall at the sides
    const pave = (y: number, c: number, j = false) => slab(b, -22, 22, 11.4, 25, 0, y, c, { jitter: j });
    pave(0.06, late ? P.marble : P.paving);
    for (const lx of [-19.5, -10.5, 4, 19.5]) for (const lz of [14.5, 22.5]) {
      b.cyl(0.09, 4.4, P.iron, { at: [lx, 0.06, lz], segs: 6 });
      for (const s of [-1, 1]) b.box(0.32, 0.4, 0.32, P.windowLit, { at: [lx + s * 0.45, 4.1, lz], ...STILL });
      b.box(1.0, 0.06, 0.06, P.iron, { at: [lx, 4.5, lz] });
      b.light([lx, 0.1, lz], 5, 0xffe2b0);
    }
    if (late) {
      for (const zz of [13, 17, 21, 24.6]) slab(b, -21.6, 21.6, zz, zz + 0.35, 0.06, 0.08, P.aswanGranite, { jitter: false });
      for (const [px, pz] of [[-14.5, 18.6], [-6.5, 18.6], [0.5, 18.6], [8.5, 18.6], [14.5, 18.6], [19.8, 8.5]]) {
        b.lathe([[0.9, 0], [0.9, 0.45], [0.3, 0.45]], P.marble, { at: [px, 0.06, pz], segs: 8, ...STILL });
        datePalm(b, 7, [px, 0.3, pz], { seed: 5 });
      }
      for (const fx of [-13.5, 6.5]) {
        b.box(0.9, 0.5, 0.4, P.steel, { at: [fx, 0.06, 12.3], rot: [0.5, 0, 0], ...STILL });
        b.box(0.7, 0.35, 0.06, P.windowLit, { at: [fx, 0.2, 12.05], rot: [0.5, 0, 0], ...STILL });
        b.light([fx, 0.1, 9.5], 7, 0xfff0d0);
      }
    }
  },
};
