import { P, mix, pitchRise, tint, type BuildingDef, type Vec3 } from '@ah/kit';
import { Q, boxes, crowd, floors, goods, heap, jarRow, person, pierced, stones, type Box6, type Hole, type Trade } from './shared';

/*
 * Nine vaulted shops behind a colonnade, 39 x 13 m, and the paved square before them down to the front of the plot.
 * The middle shop is x -3 to 3; four of 4.1 m stand on each side of it.
 */
const Y0 = 0.3, ZB = -10.4, ZS = -4.2, ZC = 0.6; // floor, back wall, shop front, colonnade
const PITCH = 4.1, XE = 3 + PITCH * 4; // half length: 19.4
const HC = 4.3, EN = 0.85; // columns and entablature
const WALL = 6.3, SPR = 3.3; // height of the shop front, and the springing of the side vaults
const side = (i: number): number => (i < 4 ? -XE + PITCH * (i + 0.5) : 3 + PITCH * (i - 4 + 0.5)); // middles of the eight side shops

export const forumShops: BuildingDef = {
  id: 'forum-shops',
  name: 'Shops of the colony',
  style: 'Roman',
  date: 'first century AD',
  summary:
    'Julius Caesar founded Corinth again in 44 BC as a Roman colony, and its forum was lined with buildings of a new kind: rooms of one size under vaults, let as shops. A colonnade kept off sun and rain. ' +
    'The model is the row called the North-west Shops, built later in the first century AD. That row had a great middle room and seven shops on each side, with 28 columns in front. Four on each side are shown here, with 18 columns, and they are set earlier than the real ones. ' +
    'Inscriptions of the time of Augustus name a meat market and a fish market given by one family. The apostle Paul writes of meat sold in the market of Corinth (1 Corinthians 10:25). Its place has not been found.',
  materials: ['poros limestone', 'Roman concrete', 'stucco', 'fired roof tiles'],
  lookFor: [
    { label: 'Great middle vault', note: 'Built of cut stone, wider and higher than its neighbours. At Corinth this vault still stands to its full height.', at: [0, 7.9, -4.0] },
    { label: 'Vaults in a row', note: 'Each vault pushes sideways against the next, so only the two ends need thick walls. The side vaults at Corinth were of concrete, and have fallen.', at: [15.2, 3.4, -4.0] },
    { label: 'Corinthian colonnade', note: 'Capitals of acanthus leaves, the order Roman builders liked best. The Greeks used it sparingly.', at: [-12.4, 4.4, 1.0] },
    { label: 'Fish and meat', note: 'Slabs of stone and hooks on a rail. These are assumed here: the market the inscriptions name stood somewhere else.', at: [5.05, 1.3, -5.0] },
    { label: 'Paved square', note: 'Large slabs of hard limestone. The forum of Corinth was about 200 m long and 100 m wide; this is one edge of it.', at: [8, 0.2, 7] },
  ],
  influences: ['roman-colony'],
  modelledOn:
    'The North-west Shops at Corinth (Corinth I.3), with nine shops for fifteen. The depth, the counters and the goods are assumed. Prayers and curses cut by prisoners were found on paving in front of the shops. Robert Scranton dated them to the 9th or 10th century; a recent study puts the prison in late antiquity.',
  revisions: [
    { year: 150, note: 'By about AD 150 Corinth is rich in marble. The front of the shops is faced with thin slabs of it, white and coloured, and a statue stands in the square. The facing is assumed from other buildings of the forum.' },
  ],
  build(b) {
    const cut = b.cutaway, poros = P.porosStone, stucco = mix(P.stucco, poros, 0.25), later = b.since(150);
    const xs = Array.from({ length: 18 }, (_, i) => -18.9 + (i * 37.8) / 17);

    // ---- the paved square
    floors(b, [[-20, 20, 1.6, 11]], 0.03, tint(P.paving, -0.12));
    const A: [number, number, number, number][] = [], B: [number, number, number, number][] = [];
    for (let i = 0; i < 20; i++) for (let j = 0; j < 6; j++) ((i * 5 + j * 3) % 7 < 4 ? A : B).push([-19.95 + i * 2, -18.05 + i * 2, 1.7 + j * 1.55, 3.18 + j * 1.55]);
    floors(b, A, 0.05, P.paving); floors(b, B, 0.05, tint(P.paving, 0.04));

    // ---- floor and steps
    b.box(39.4, 0.15, 12.7, tint(poros, -0.04), { at: [0, 0, -4.65], ...Q });
    b.box(38.9, 0.15, 12.2, poros, { at: [0, 0.15, -4.65], ...Q });

    // ---- the colonnade
    for (const x of xs) b.orderColumn(0.27, HC, P.limestone, { at: [x, Y0, ZC], order: 'corinthian', detail: 'low' });
    b.entablature(xs, EN, stucco, { at: [0, Y0 + HC, ZC], order: 'ionic', detail: 'low', t: 0.46, paint: false });
    const eave = Y0 + HC + EN, run = ZC + 0.35 - (ZS + 0.02), rise = pitchRise(run * 2, 13);
    const porch = (x0: number, x1: number): void => { b.tileRoof(x1 - x0, run, rise, P.romanTile, { at: [(x0 + x1) / 2, eave, ZS + 0.02 + run / 2], form: 'shed', overhang: 0.02, wall: stucco, pitch: 0.8 }); };
    const cutX = -3.2;
    porch(-XE, cut ? cutX : XE);
    if (cut) for (let i = 8; i < 18; i += 2) b.beam([xs[i], eave + 0.1, ZC], [xs[i], eave + rise - 0.08, ZS], 0.16, 0.2, P.pine, Q);

    // ---- the front wall: arch after arch, the middle one higher
    const arch = (i: number): Hole => ({ x: side(i), w: 2.7, h: 4.2, head: 'round' });
    pierced(b, -XE, -3, WALL, 0.55, stucco, [0, 1, 2, 3].map(arch), [0, Y0, ZS]);
    pierced(b, -3, 3, 9.3, 0.7, poros, [{ x: 0, w: 4.5, h: 7.7, head: 'round' }], [0, Y0, ZS + 0.05]);
    const low = 2.7;
    pierced(b, 3, XE, cut ? low : WALL, 0.55, stucco, [4, 5, 6, 7].map((i): Hole => (cut ? { ...arch(i), h: low, head: 'flat' } : arch(i))), [0, Y0, ZS]);
    stones(b, -3, 3, 0, 9.3, poros, [0, Y0, ZS + 0.05], '+z', { rough: 0, stone: 1.25, course: 0.55, seed: 3, holes: [[0, 0, 4.9, 6.6], [0, 6.2, 3.6, 1.6]] });
    // the ring of arch stones
    for (let k = 0; k < 11; k++) {
      const a = ((k + 0.5) / 11) * Math.PI;
      b.box(0.62, 0.62, 0.1, tint(P.limestone, (k % 2) * 0.03), { at: [Math.cos(a) * 2.58, Y0 + 5.45 + Math.sin(a) * 2.58, ZS + 0.1], rot: [0, 0, a - Math.PI / 2], ...Q });
    }
    b.box(6.5, 0.32, 1.0, tint(poros, 0.04), { at: [0, Y0 + 9.3, ZS - 0.2], ...Q });
    if (!cut) b.box(XE - 3, 0.2, 0.75, tint(stucco, 0.03), { at: [(XE + 3) / 2, Y0 + WALL, ZS - 0.25], ...Q });
    b.box(XE - 3, 0.2, 0.75, tint(stucco, 0.03), { at: [-(XE + 3) / 2, Y0 + WALL, ZS - 0.25], ...Q });

    // ---- party walls, back wall and vaults
    const party: Box6[] = [];
    for (let i = 0; i <= 4; i++) for (const s of [-1, 1]) {
      const x = s * (XE - i * PITCH), t = i === 0 ? 0.3 : 0.2, inner = i === 4 ? 0.35 : 0.2;
      const lo = Math.min(x + s * (i === 0 ? 0 : t), x - s * (i === 0 ? 0.45 : inner)), hi = Math.max(x + s * (i === 0 ? 0 : t), x - s * (i === 0 ? 0.45 : inner));
      party.push([lo, hi, Y0, Y0 + (i === 4 ? 5.45 : cut && s > 0 ? low : SPR), ZB, ZS - 0.5]);
    }
    boxes(b, party, tint(stucco, -0.03));
    boxes(b, [[-XE, -3, Y0, Y0 + 5.6, ZB - 0.4, ZB], [-3, 3, Y0, Y0 + 9.0, ZB - 0.4, ZB], [3, XE, Y0, Y0 + (cut ? low : 5.6), ZB - 0.4, ZB]], stucco);
    const ring = (x: number, r0: number, r1: number, y: number, c: number, n: number): void => {
      const pts: [number, number][] = [];
      for (let k = 0; k <= n; k++) { const a = (k / n) * Math.PI; pts.push([Math.cos(a) * r1, Math.sin(a) * r1]); }
      for (let k = n; k >= 0; k--) { const a = (k / n) * Math.PI; pts.push([Math.cos(a) * r0, Math.sin(a) * r0]); }
      b.extrude(pts, ZS - 0.5 - ZB, c, { at: [x, Y0 + y, (ZS - 0.5 + ZB) / 2], ...Q });
    };
    for (let i = 0; i < (cut ? 4 : 8); i++) ring(side(i), 1.8, 2.05, SPR, mix(P.concrete, poros, 0.4), 9);
    ring(0, 2.6, 3.0, 5.45, tint(poros, -0.02), 13);

    // ---- inside the shops
    const counter = (x: number, c: number): void => boxes(b, [[x - 1.15, x + 0.35, Y0, Y0 + 0.85, ZS - 1.3, ZS - 0.75]], c);
    const trades: (Trade | 'fish' | 'meat')[] = ['bread', 'jars', 'cotton', 'grain', 'fish', 'meat', 'glass', 'copper'];
    trades.forEach((t, i) => {
      const x = side(i), at: Vec3 = [x - 0.1, Y0, ZS - 1.0];
      counter(x, t === 'fish' || t === 'meat' ? P.marble : tint(poros, 0.03));
      if (t === 'fish') { b.loose(() => { boxes(b, [-0.9, -0.55, -0.2, 0.1].map((k): Box6 => [x + k - 0.1, x + k + 0.1, Y0 + 0.85, Y0 + 0.92, ZS - 1.22, ZS - 0.82]), 0x8fa0a6); b.cyl(0.42, 0.55, tint(poros, 0.05), { at: [x + 1.1, Y0, ZS - 2.6], segs: 9, ...Q }); }); }
      else if (t === 'meat') { boxes(b, [[x - 1.6, x + 1.6, Y0 + 2.1, Y0 + 2.18, ZS - 2.6, ZS - 2.52]], P.iron); b.loose(() => { boxes(b, [-1.1, -0.4, 0.3, 1.0].map((k): Box6 => [x + k - 0.17, x + k + 0.17, Y0 + 1.15, Y0 + 2.1, ZS - 2.68, ZS - 2.44]), 0x9c4a42); }); }
      else goods(b, t, [at[0] - 0.3, 0, at[2]], '+z', Y0 + 0.85, i);
      if (i > 3) {
        if (t === 'glass' || t === 'fish') boxes(b, [[x - 1.7, x + 1.7, Y0 + 1.2, Y0 + 1.26, ZB + 0.02, ZB + 0.4], [x - 1.7, x + 1.7, Y0 + 1.8, Y0 + 1.86, ZB + 0.02, ZB + 0.4]], P.pine);
        if (t === 'glass') b.loose(() => { boxes(b, Array.from({ length: 9 }, (_, k): Box6 => [x - 1.5 + k * 0.36, x - 1.34 + k * 0.36, Y0 + 1.26, Y0 + 1.5, ZB + 0.12, ZB + 0.28]), 0x7fb0a4); });
        else jarRow(b, x - 1.4, x + 1.4, 5, Y0, ZB + 0.45, 1.0, P.terracotta);
        person(b, [x - 0.4, Y0, ZS - 1.8], [0x9c5a3e, P.linenSail, 0x5e7382, 0x7e8f6a][i - 4]);
      }
    });
    heap(b, [-0.9, Y0, ZS - 3.2], 0.55, P.wheatRipe, 0.6); jarRow(b, 0.6, 2.0, 4, Y0, ZS - 4.6, 1.0, P.terracotta);
    crowd(b, [
      [-15, 3.2, P.linenSail], [-13.8, 3.6, 0x9c5a3e], [-8.2, 7.8, 0x7e8f6a], [-2.2, 3.4, P.white], [-1.2, 3.1, P.linenSail], [4.6, -2.6, 0x7a3f4a, undefined, Y0], [9.6, -2.8, P.linenSail, undefined, Y0],
      [11.6, 5.8, 0x5e7382], [12.7, 5.5, P.linenSail], [0.4, -5.4, 0x8a7a5a, undefined, Y0], [17.2, 8.6, 0x9c5a3e],
    ]);
    b.collider(39, 6.4, { at: [0, 0, -7.6] });

    if (later) {
      // slabs of marble on the piers, a band over them, and a draped figure on a tall base
      const w = P.marble, face = ZS + 0.02, hi = (i: number): number => (cut && i > 3 ? low : 4.4);
      const piers: Box6[] = [], red: Box6[] = [], base: Box6[] = [];
      for (let i = 0; i < 8; i++) for (const s of [-1, 1]) {
        const a = side(i) + s * 1.37, c = side(i) + s * (PITCH / 2 - 0.02), x0 = Math.min(a, c), x1 = Math.max(a, c);
        piers.push([x0, x1, Y0 + 0.4, Y0 + Math.min(hi(i), 2.95), face - 0.02, face + 0.05]);
        red.push([x0 + 0.14, x1 - 0.14, Y0 + 0.75, Y0 + Math.min(hi(i) - 0.3, 2.5), face, face + 0.07]);
        base.push([x0, x1, Y0, Y0 + 0.4, face - 0.02, face + 0.08]);
      }
      boxes(b, piers, w); boxes(b, red, P.marbleRed); boxes(b, base, P.marbleGreen);
      boxes(b, [[-XE + 0.02, -3.02, Y0 + 4.45, Y0 + 4.95, face - 0.02, face + 0.06], ...(cut ? [] : [[3.02, XE - 0.02, Y0 + 4.45, Y0 + 4.95, face - 0.02, face + 0.06] as Box6])], w);
      b.lasting(() => {
        b.box(1.7, 0.3, 1.7, P.marbleGreen, { at: [-13.5, 0.04, 8], ...Q });
        b.box(1.25, 1.7, 1.25, w, { at: [-13.5, 0.34, 8], ...Q });
        b.box(1.5, 0.18, 1.5, w, { at: [-13.5, 2.04, 8], ...Q });
        b.cyl(0.42, 1.75, tint(w, 0.02), { at: [-13.5, 2.22, 8], rTop: 0.27, segs: 9, ...Q });
        b.blob(0.18, tint(w, 0.02), { at: [-13.5, 4.13, 8], detail: 1, ...Q });
      });
    }
  },
};
