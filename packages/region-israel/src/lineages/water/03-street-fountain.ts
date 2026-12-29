import { P, donkey, mix, tint, type BuildingDef } from '@ah/kit';
import { Bag, J, boxes, flame, jar, patch, pool, rect, trough, type Bx } from './shared';

/* Nothing is dug. The fountain wall faces +Z, its face at z = -3; the aqueduct comes in from +X behind it. */
const F = -3, HW = 4.5, BASE = 0.3;
const CH = 2.55; // the bed of the channel

export const streetFountain: BuildingDef = {
  id: 'street-fountain',
  name: 'Aqueduct and street fountain',
  style: 'Roman public waterworks',
  date: 'about AD 130 to 640',
  summary:
    'Water for the street, brought from a spring in the hills by its own weight. The channel is lined with waterproof plaster and covered with slabs; it runs on a wall, crosses a lane on three round arches and ends in a tank behind a fountain front, where spouts fill a long basin day and night. ' +
    'People filled their jars for nothing; a city paid for such a fountain for its own honour as much as for need. ' +
    'Emmaus, the next town towards Jerusalem and the city of Nicopolis from about 221, had aqueducts of this kind. No aqueduct or fountain house of this date is known at Lydda, or Diospolis as it was called from about 200, where people chiefly used wells and cisterns. This one shows what a neighbour had.',
  materials: ['limestone blocks', 'lime plaster with crushed pottery', 'stone paving', 'lead or clay spouts'],
  modelledOn:
    'An invented example at a modest size. The aqueduct follows remains at Emmaus-Nicopolis. The front of niches between columns is a plain country version of the public fountain (nymphaeum) of Beth Shean, then called Scythopolis, which is far larger.',
  influences: ['roman-city'],
  lookFor: [
    { label: 'Covered channel', note: 'Slabs keep out dirt, animals and sunlight. The channel falls by only a hand’s breadth or two in a hundred metres, so surveying was the hard part of the work.', at: [9.5, 3.3, -5.7] },
    { label: 'Arches', note: 'Arches let the lane pass and use less stone than a solid wall. Romans built them where the ground fell away, not for show.', at: [7.8, 1.95, -5.3] },
    { label: 'Niches', note: 'Three round-headed niches, each with a half-dome of stone. In large cities such niches held statues; here a plain base stands empty in the middle one.', at: [0, 3.0, -2.95] },
    { label: 'Spouts', note: 'Water ran all the time, since there were no taps to shut. What was not carried off washed the street and the drain.', at: [-3, 1.65, -2.6] },
    { label: 'Worn rim', note: 'Jars were rested on the edge of the basin and pulled over it. On old fountains the rim is worn into hollows.', at: [1.5, 1.05, -0.95] },
  ],
  build(b) {
    const stone = P.mizziLimestone, fine = P.melekeLimestone, pl = P.cisternPlaster;

    // ---- the street and the paved square before the fountain
    patch(b, -13.6, 13.6, 8.6, 17.6, 0.07, tint(stone, -0.13));
    {
      const A = new Bag(), C = new Bag();
      for (let i = 0; i < 9; i++) for (let k = 0; k < 6; k++) {
        const w = 1.96, x = -7.9 + i * 2 - (k % 2) * 0.35, z = -0.2 + k * 1.52;
        ((i * 5 + k * 3) % 4 ? A : C).box([x, 0, z, w, 0.11, 1.48]);
      }
      A.put(b, tint(stone, 0.02), J);
      C.put(b, tint(stone, -0.035), J);
      // the street itself: long slabs laid across it, joints showing
      const S = new Bag(), D = new Bag();
      for (let k = 0; k < 5; k++) for (let i = 0; i < 12; i++) {
        const x0 = Math.max(-13.5, -13.5 + i * 2.5 - (k % 2) * 1.2), x1 = Math.min(13.5, -13.5 + (i + 1) * 2.5 - (k % 2) * 1.2 - 0.09), z1 = 10.4 + k * 1.78;
        if (x1 - x0 > 0.3) ((i * 3 + k * 5) % 4 ? S : D).quad([x0, 0.085, z1], [x1, 0.085, z1], [x1, 0.085, z1 - 1.69], [x0, 0.085, z1 - 1.69]);
      }
      S.put(b, tint(stone, 0.0), J);
      D.put(b, tint(stone, -0.03), J);
    }

    // ---- the platform, the tank behind and the front with its niches
    const TK = 4.3, FT = 1.65, zb = F - TK; // the block runs from F back to zb
    b.box(HW * 2 + 1, BASE, TK + 3.2, tint(stone, 0.0), { at: [0, 0, F + 0.95 - TK / 2], ...J });
    b.archWall(HW * 2, 4.1, 0.55, fine, { at: [0, BASE, F - 0.275], openings: 3, openW: 1.9, openH: 3.1, shape: 'round', sill: 1.0, ...J });
    for (const x of [-3, 0, 3]) {
      const r = 0.95, y0 = BASE + 1.0, hs = 3.1 - r, c = tint(pl, 0.06);
      b.lathe([[r, y0], [r, y0 + hs], ...[1, 2, 3].map((i): [number, number] => [r * Math.cos((i * Math.PI) / 8), y0 + hs + r * Math.sin((i * Math.PI) / 8)]), [0, y0 + hs + r]], c, { at: [x, 0, F - 0.5], start: Math.PI / 2, sweep: Math.PI, segs: 8, ...J });
      const S = new Bag();
      S.sheet([[x - r, F], [x + r, F], [x + r, F - 0.5], [x + r * 0.7, F - 0.5 - r * 0.7], [x, F - 0.5 - r], [x - r * 0.7, F - 0.5 - r * 0.7], [x - r, F - 0.5]], y0 + 0.01);
      S.put(b, tint(c, -0.05), J);
      // the spout and its fall
      b.box(0.3, 0.26, 0.42, tint(fine, -0.12), { at: [x, 1.42, F + 0.16], ...J });
      b.beam([x, 1.52, F + 0.36], [x, 0.9, F + 0.62], 0.13, 0.07, tint(P.water, 0.14), { mat: 'glass', jitter: false });
    }
    b.box(0.8, 0.75, 0.7, fine, { at: [0, BASE + 1.0, F - 0.65], ...J }); // the empty base of a statue
    // the back and ends of the front, closed over the half-domes
    const top = BASE + 4.1, zf = F - FT, tt = CH + 0.62, zc = (zf + zb) / 2, zl = FT ? TK - FT : 0;
    b.sym((s) => b.ashlar(FT - 0.55, top - BASE, 0, stone, { at: [s * HW, BASE, F - 0.55 - (FT - 0.55) / 2], facing: s > 0 ? '+x' : '-x', manner: 'block', course: 0.5, ...J }));
    b.ashlar(HW * 2, top - BASE, 0, stone, { at: [0, BASE, zf], facing: '-z', manner: 'block', course: 0.5, stones: 120, ...J });
    boxes(b, [[0, top - 0.12, F - 0.55 - (FT - 0.55) / 2, HW * 2, 0.12, FT - 0.55]], tint(stone, 0.04));
    // the tank behind it, no higher than the channel that fills it
    b.sym((s) => b.ashlar(zl, tt - BASE, 0, stone, { at: [s * HW, BASE, zc], facing: s > 0 ? '+x' : '-x', manner: 'block', course: 0.52, ...J }));
    b.ashlar(HW * 2, tt - BASE, 0, stone, { at: [0, BASE, zb], facing: '-z', manner: 'block', course: 0.52, ...J });
    const TW: Bx[] = [[0, tt - 0.9, zb + 0.25, HW * 2 - 0.02, 0.88, 0.5]];
    for (const s of [1, -1]) TW.push([s * (HW - 0.26), tt - 0.9, zc, 0.5, 0.88, zl]);
    boxes(b, TW, tint(stone, 0.01));
    pool(b, rect(-HW + 0.5, HW - 0.5, zb + 0.5, zf), CH + 0.3);
    // columns on pedestals, the entablature broken forward over them
    for (const x of [-4.25, -1.5, 1.5, 4.25]) {
      boxes(b, [[x, BASE, F + 0.32, 0.56, 1.02, 0.6]], tint(fine, -0.02));
      b.column(0.17, 2.75, tint(fine, 0.02), { at: [x, BASE + 1.02, F + 0.33], order: 'corinthian', segs: 8 });
      boxes(b, [[x, top - 0.33, F + 0.24, 0.66, 0.42, 0.66], [x, top + 0.09, F + 0.27, 0.84, 0.16, 0.84]], tint(fine, 0.03));
    }
    boxes(b, [[0, top - 0.33, F + 0.03, HW * 2 + 0.06, 0.42, 0.22], [0, top + 0.09, F - 0.14, HW * 2 + 0.24, 0.16, 0.8]], tint(fine, 0.02));
    // a low gable over the middle niche
    b.extrude([[-2, 0], [2, 0], [0, 0.95]], 0.6, fine, { at: [0, top + 0.25, F - 0.05], ...J });
    b.extrude([[-1.45, 0.14], [1.45, 0.14], [0, 0.78]], 0.05, tint(fine, -0.09), { at: [0, top + 0.25, F + 0.26], ...J });

    // ---- the basin: its rim worn in hollows where the jars are dragged over
    const z1 = F + 2.2, y1 = BASE + 0.72;
    {
      const R = new Bag(), n = 18, xs = Array.from({ length: n + 1 }, (_, i) => -HW + (i * HW * 2) / n);
      const y = (i: number) => y1 - (i % 3 === 1 ? 0.09 : 0) - (i % 6 === 4 ? 0.04 : 0);
      for (let i = 0; i < n; i++) {
        const [a, c] = [xs[i], xs[i + 1]];
        R.quad([a, BASE, z1], [c, BASE, z1], [c, y(i + 1), z1], [a, y(i), z1]);
        R.quad([a, y(i), z1], [c, y(i + 1), z1], [c, y(i + 1), z1 - 0.34], [a, y(i), z1 - 0.34]);
        R.quad([a, y(i), z1 - 0.34], [c, y(i + 1), z1 - 0.34], [c, BASE, z1 - 0.34], [a, BASE, z1 - 0.34]);
      }
      for (const s of [1, -1]) R.box([s * (HW - 0.16), BASE, (F + z1) / 2, 0.32, 0.72, z1 - F]);
      R.put(b, tint(fine, -0.015), J);
      const D = new Bag(); // panels between flat uprights
      for (let i = 0; i <= 6; i++) D.box([-HW + 0.12 + (i * (HW * 2 - 0.24)) / 6, BASE, z1 + 0.03, 0.22, 0.56, 0.07]);
      D.put(b, tint(fine, 0.03), J);
      pool(b, rect(-HW + 0.3, HW - 0.3, F, z1 - 0.3), BASE + 0.52);
    }
    // the overflow: a slot, a stone gutter and a trough for animals at the side
    boxes(b, [[-HW - 0.35, BASE + 0.4, F + 1.2, 0.9, 0.1, 0.34]], tint(fine, -0.06));
    pool(b, rect(-HW - 0.78, -HW + 0.02, F + 1.1, F + 1.3), BASE + 0.51);
    trough(b, 2.6, [-5.7, 0, F + 2.0], stone, 'z', 0.62, 0.95);
    boxes(b, [[-5.7, 0.05, 4.6, 0.42, 0.07, 7.6]], tint(stone, -0.16));

    // ---- the aqueduct: wall, three arches, wall, all at one height so that the water can run
    const zq = -6.0, tq = 1.3, x0 = HW, a1 = 11.1;
    b.archWall(a1 - x0 - 0.05, CH - 0.05, tq, stone, { at: [(a1 + x0) / 2, 0, zq], openings: 3, openW: 1.55, openH: 2.0, shape: 'round', ...J });
    for (let i = 0; i < 4; i++) boxes(b, [[x0 + 0.33 + (i * (a1 - x0 - 0.68)) / 3, 1.08, zq, 0.72, 0.15, tq + 0.16]], tint(stone, 0.04));
    b.ashlar(14 - a1, CH - 0.05, tq, stone, { at: [(14 + a1) / 2, 0, zq], manner: 'block', course: 0.5, only: ['+z', '-z', '+x'], ...J });
    boxes(b, [[(14 + x0) / 2, CH - 0.05, zq, 14 - x0, 0.1, tq + 0.2]], tint(stone, 0.05));
    b.sym((s) => boxes(b, [[(14 + x0) / 2, CH + 0.05, zq + s * 0.46, 14 - x0, 0.5, 0.36]], tint(stone, 0.01)));
    boxes(b, [[(14 + x0) / 2, CH + 0.05, zq, 14 - x0, 0.06, 0.56]], pl);
    pool(b, rect(x0 - 0.5, 14, zq - 0.27, zq + 0.27), CH + 0.36);
    {
      const C = new Bag(); // cover slabs, two of them lifted for cleaning
      for (let i = 0; i < 12; i++) if (i !== 3 && i !== 4) C.box([x0 + 0.42 + i * 0.79, CH + 0.55, zq, 0.74, 0.14, 1.15 + 0.1 * ((i * 7) % 3)]);
      C.box([x0 + 2.9, CH + 0.69, zq + 0.05, 0.74, 0.14, 1.1], 0.3);
      C.put(b, tint(P.fieldStone, 0.06), J);
    }
    // the lane under it
    patch(b, 5, 10.6, -17.4, -6, 0.05, tint(P.rendzinaSoil, 0.0));
    patch(b, 5, 10.6, -6, 8.6, 0.045, tint(P.rendzinaSoil, 0.0));
    // a garden behind: the tank's waste goes to a bed of pot herbs
    b.ashlar(16.5, 1.2, 0.5, P.fieldStone, { at: [-4.6, 0, -16.6], manner: 'rubble', stones: 90, only: ['+z', '-z'], ...J });
    b.ashlar(0.5, 1.2, 10, P.fieldStone, { at: [-12.6, 0, -11.35], manner: 'rubble', stones: 60, only: ['+x', '-x'], ...J });
    for (let i = 0; i < 5; i++) boxes(b, [[-6.4, -0.02, -8.4 - i * 1.5, 9, 0.16, 0.85]], tint(P.hamraSoil, -0.05));
    for (let i = 0; i < 5; i++) boxes(b, [[-6.4, 0.1, -8.4 - i * 1.5, 8.7, 0.22, 0.42]], i % 2 ? P.vineLeaf : tint(P.leaf, -0.02));

    // ---- jars, a donkey at the trough, a lamp in the wall
    const clay = tint(P.terracotta, 0.02);
    for (const [x, z, y] of [[3.6, 0.1, 0.11], [4.1, 0.5, 0.11], [2.5, z1 - 0.17, y1 - 0.08], [-0.6, 0.6, 0.11]] as const) jar(b, 0.24, [x, y, z], clay);
    donkey(b, [-7.3, 0, F + 2.3], 1.5, { panniers: mix(clay, P.reedMat, 0.5) });
    b.sym((s) => flame(b, [s * 1.5, BASE + 1.3, F + 0.68], 3, 0.1));

    b.collider(HW * 2 + 0.4, TK + 2.4, { at: [0, 0, F + 1.1 - TK / 2] });
    for (let i = 0; i < 4; i++) b.collider(0.75, tq, { at: [x0 + 0.33 + (i * (a1 - x0 - 0.68)) / 3, 0, zq] });
    b.collider(2.9, tq, { at: [12.55, 0, zq] });
    b.collider(1, 2.6, { at: [-5.7, 0, F + 2] });
    b.collider(16.5, 0.5, { at: [-4.6, 0, -16.6] });
    b.collider(0.5, 10, { at: [-12.6, 0, -11.35] });
  },
};
