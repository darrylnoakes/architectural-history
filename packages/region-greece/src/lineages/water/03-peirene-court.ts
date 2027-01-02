import { P, mix, tint, type BuildingDef } from '@ah/kit';
import { Bag, COURT, COURT_LINE, J, LEDGE, POROS, XE, ZF, bands, blocks, digSpring, halfColumn, jar, romanFront, springRock, sunkBasin, wall, type Hole, type V2 } from './shared';

/*
 * The same spring with its Roman front and court, 29.9 x 30 m. The court is 14.7 m wide and 13.5 m deep (the real one 14.7 to 15.9
 * by about 17.5). Dug as in `spring-caves`; from the first revision the sunk basin in the court is open.
 */
const H = 6.45, T = 0.74;

export const peireneCourt: BuildingDef = {
  id: 'peirene-court',
  name: 'Six arches and a court',
  style: 'Early Roman, arches framed by columns',
  date: 'about 20 BC, court first century AD',
  summary:
    'Caesar founded Corinth again in 44 BC as a colony of Roman citizens. In the late first century BC its builders set a new front before the old spring: six arches, one for each Greek chamber, framed by half-columns, with a second storey above. ' +
    'Low walls across the arches turned the chambers themselves into basins, so the water now stood at the front. ' +
    'Arches framed by columns that carry nothing are a Roman habit, seen on theatres and markets in Italy. The rock behind was kept, and can still be seen through the arches.',
  materials: ['poros limestone', 'white lime stucco', 'conglomerate rock, left in place', 'marble slabs, from about AD 100'],
  lookFor: [
    { label: 'Arches between columns', note: 'Doric half-columns below, Ionic above. They are cut in one with the blocks of the wall and hold up nothing but their own beam.', at: [4.87, 3.3, -3.6] },
    { label: 'The old rock inside', note: 'Through each arch you see a Greek chamber, its small Ionic columns and the bare ledge above.', at: [6.08, 1.7, -4.4] },
    { label: 'Chambers full of water', note: 'The new sills dammed the chambers. Jars with pointed feet wore sockets into the stone beside them.', at: [-3.65, 0.85, -4.2] },
    { label: 'Second storey', note: 'Its bases are partly preserved, but no piece of its beam was found. Its height here is assumed.', at: [2.43, 5.6, -3.7] },
    { label: 'Sunk basin', note: 'From about AD 50 in this model: broad steps lead down to a floor with a channel round it, fed by up to fourteen spouts. The real one is about 6 by 13 m. It is the open-air fountain that Pausanias saw in the second century.', at: [0, 0.1, 2.6] },
  ],
  influences: ['roman-colony'],
  modelledOn:
    'The spring of Peirene at Corinth in the first century and a half of the colony. After Bert Hodge Hill, Corinth I.6 (1964), and Betsey Robinson, Histories of Peirene (2011). The court is about 4 m shorter than the real one, and the sunk basin 2 m.',
  revisions: [
    { year: 50, note: 'High walls with the same two rows of half-columns make a closed court before the arches, with a small apse and two doors on the north. Then the middle is sunk for a basin with steps and spouts. The order of these works is known but not their years; both are shown here in the middle of the century.' },
    { year: 100, note: 'In the late first or early second century the soft stone is covered with marble slabs, and the half-columns are partly cut away to make room for them. Statues stood in the court; none is shown. A painting of fish in blue water inside the chambers is probably of this century too.' },
  ],
  build(b) {
    const court = b.since(50), marble = b.since(100), open = b.cutaway;
    const white = P.stucco, face = marble ? tint(P.marble, -0.02) : tint(white, -0.03), trim = marble ? P.marble : white, pave = marble ? tint(P.marble, -0.06) : tint(P.porosStone, 0.01);
    const frieze = marble ? mix(P.marble, 0x7f9a8c, 0.45) : tint(white, -0.06);
    digSpring(b);
    springRock(b, { open, walls: 'six', screen: 'ionic', low: 1.5, top: 'paved' });
    romanFront(b, { open, face, trim, frieze });

    if (!court) {
      // the open yard, its paving running over the hollow that is not yet used
      const A = new Bag(), E = new Bag(), L = new Bag();
      A.sheet([[-7.6, 6.6], [7.6, 6.6], [7.6, ZF + 0.5], [-7.6, ZF + 0.5]], 0.07);
      A.put(b, pave);
      for (let i = 1; i < 9; i++) L.box([-7.6, 7.6, 0.05, 0.075, -3.2 + i * 1.15, -3.17 + i * 1.15]);
      for (let i = 1; i < 12; i++) L.box([-7.6 + i * 1.27, -7.57 + i * 1.27, 0.05, 0.075, -2.8, 6.6]);
      L.put(b, tint(pave, -0.12));
      E.sheet([[-9.3, 11.6], [-4, 12.6], [3, 12.2], [9.4, 12.8], [10.4, 6], [9.8, -1], [10, -4], [-10, -4], [-9.6, 3]], 0.03);
      E.put(b, mix(P.rendzinaSoil, P.porosStone, 0.35));
      // low walls beside the front, where the ground was higher
      b.sym((s) => b.box(1.25, 1.1, 0.5, tint(white, -0.04), { at: [s * 8.2, 0, -3.4], ...J }));
      b.deck(15, 14, 0.06, { at: [0, 0, 2.6] });
    } else {
      sunkBasin(b, { line: COURT_LINE, paving: pave, wall: marble ? tint(P.marble, -0.08) : P.cisternPlaster });
      // ---- the walls of the court: niches between the columns
      const F = new Bag(), N = new Bag(), O = new Bag(), B = new Bag(), D = new Bag(), S1 = new Bag(), S2 = new Bag();
      const run = (len: number, cols: number[], niches: number[], x: number, z: number, r: number, cut: boolean, doors: Hole[] = [], u0 = -len / 2, u1 = len / 2) => {
        for (const G of [F, N, O, B, D, S1, S2]) G.frame(x, 0, z, r);
        if (cut) {
          const e = [-len / 2, ...doors.flatMap((d) => [d.x - d.w / 2, d.x + d.w / 2]).sort((p, q) => p - q), len / 2];
          for (let i = 0; i < e.length; i += 2) O.box([e[i], e[i + 1], 0, 0.9, -T, 0]);
          return;
        }
        wall(F, N, O, len, H, T, { niches: niches.map((n) => ({ x: n, w: 1.15, h: 1.95, sill: 1.1 })), doors, seg: 4 });
        blocks(S1, S2, len, H, -T - 0.02, Math.round(x + z), { clear: doors, stone: 1.5 });
        bands(B, D, u0, u1, 3.42, 0.58, 0.34);
        bands(B, D, u0, u1, 5.98, 0.47, 0.32);
        for (const c of cols) { B.box([c - 0.3, c + 0.3, 0, 0.42, 0, 0.32]); halfColumn(B, c, 0.42, 0.21, 3.0, 'doric', 4); halfColumn(B, c, 4.0, 0.19, 1.98, 'ionic', 4); }
      };
      const len = COURT - (ZF + 0.55), zm = (COURT + ZF + 0.55) / 2, cols = [-2, -1, 0, 1, 2].map((k) => k * 2.5), nic = [-1.5, -0.5, 0.5, 1.5].map((k) => k * 2.5);
      run(len, cols, nic, XE + 0.05, zm, -Math.PI / 2, open);
      run(len, cols, nic, -XE - 0.05, zm, Math.PI / 2, false);
      // the north side with its two doors and the apse between
      const w = XE + 0.05 + T - 2.5;
      for (const s of [1, -1]) run(w, [-1.25, 1.25], [], s * (2.5 + w / 2), COURT, Math.PI, open, [{ x: 0, w: 1.3, h: 2.7 }], s > 0 ? T - w / 2 + 0.2 : -w / 2 + 0.05, s > 0 ? w / 2 - 0.05 : w / 2 - T - 0.2);
      const n = 5, fl: V2[] = [];
      for (let i = 0; i <= n; i++) fl.push([-2.5 * Math.cos((i / n) * Math.PI), COURT + 2.5 * Math.sin((i / n) * Math.PI)]);
      for (let i = 0; i < n; i++) {
        const [p, q] = [fl[i], fl[i + 1]], a = Math.atan2(-(p[0] + q[0]) / 2, -((p[1] + q[1]) / 2 - COURT)), lw = Math.hypot(q[0] - p[0], q[1] - p[1]), ap = Math.hypot((p[0] + q[0]) / 2, (p[1] + q[1]) / 2 - COURT);
        for (const G of [F, N, O, B, D, S1, S2]) G.frame((p[0] + q[0]) / 2, 0, (p[1] + q[1]) / 2, a);
        wall(F, N, O, lw, open ? 0.9 : H, T, { flare: 1 / ap, ends: false });
        if (!open) blocks(S1, S2, lw, H, -T - 0.02, i + 7, { k: 1 + T / ap });
        if (!open) { B.box([-lw / 2, lw / 2, 3.86, 4.0, 0, 0.12]); B.box([-lw / 2, lw / 2, H - 0.14, H, 0, 0.14]); }
      }
      const A = new Bag();
      A.sheet(fl, 0.2);
      A.quad([-2.5, 0, COURT], [2.5, 0, COURT], [2.5, 0.2, COURT], [-2.5, 0.2, COURT]);
      A.put(b, pave);
      F.put(b, face); N.put(b, tint(face, -0.1)); O.put(b, tint(POROS, -0.03)); S1.put(b, tint(POROS, 0.015)); S2.put(b, tint(POROS, -0.06)); B.put(b, trim); D.put(b, frieze);
      b.sym((s) => { b.collider(0.8, 13.6, { at: [s * 7.75, 0, 2.9] }); b.collider(2, 0.8, { at: [s * 3.5, 0, 10] }); b.collider(2, 0.8, { at: [s * 7, 0, 10] }); });
      b.collider(6.4, 2.6, { at: [0, 0, 11.6] });
    }
    // jars, and planting on the terrace
    for (const [x, z, h] of [[-2.4, -3.15, 0.5], [2.6, -3.2, 0.5], [3.1, -3.0, 0.46], [6.4, 0.4, 0.5], [-6.5, 5, 0.5]] as const) jar(b, h, [x, 0.07, z], P.terracotta);
    for (const [x, z] of [[9.6, -7.4], [-9.8, -7.6], [12, -11], [-12, -11.4]] as const) b.tree(3.4, { kind: 'cypress', at: [x, LEDGE, z] });
  },
};
