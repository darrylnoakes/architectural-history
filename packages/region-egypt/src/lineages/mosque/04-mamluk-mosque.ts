import { P, donkey, tint, type BuildingDef } from '@ah/kit';
import { F, OUTER, PLASTER, ROWS, STILL, TOMB, archRow, arched, backTomb, columnColors, crest, crestRound, flat, fridayCore, hangingLamp, nicheDome, oldColumn, pulpit, rect, rim, slab, star, strokes, threeStage, type Pt } from './shared';

/*
 * The Friday mosque of 02 enlarged: its court, arcades, brick minaret and the tomb behind the prayer
 * wall come from shared.ts and stay where they were. New are the two outer aisles, the street front
 * with portal and second minaret, and the coloured niche.
 */

const { X, Q, HF, FZ, ROOF, MIN } = F;
const W = 17.5; // half width of the widened hall
const S = 17.4; // the street front
const FH = 7.6;
const M2: Pt = [-9.6, 15.65];

export const mamlukMosque: BuildingDef = {
  id: 'mamluk-mosque',
  name: 'Mamluk Friday mosque',
  style: 'Mamluk, provincial',
  date: 'c. 1335',
  summary:
    'The same mosque, enlarged when the port was at its richest. The hall has an extra aisle on each side, on more columns of marble and granite taken from older buildings, and the street has a new front in red and cream stripes. ' +
    'The Fatimid court and its brick minaret were kept, as was the domed tomb of 1172 behind the prayer wall. ' +
    'Stripes, stalactites and the three-stage minaret are forms of Cairo, here at a provincial scale: brick and plaster over a stone base, with fine masonry only where the street sees it.',
  materials: ['brick and plaster over a limestone base', 'red and cream striped masonry', 'reused marble and granite columns', 'coloured marble and stucco', 'palm logs', 'bronze'],
  modelledOn:
    'The al-Amri mosque at Qus, the great mosque of medieval Upper Egypt, has a Mamluk stucco niche, an inlaid Koran stand of the early fourteenth century and a ribbed dome of 1172 to 1173 in a separate corner. Its street fronts have been rebuilt and it has one minaret: the portal, the striped front and the second minaret here follow Cairo buildings of the same years and are generic.',
  lookFor: [
    { label: 'Stalactite portal', note: 'The door stands in a tall recess that ends in tiers of little hanging niches. It rises above the wall, so it can be seen from the harbour street.', at: [0, 9.0, 18.5] },
    { label: 'Old and new minaret', note: 'The brick minaret of about 1085 stands behind the front. The new one has three stages, square, eight-sided and round, with a stone balcony over each, and an open pavilion on top.', at: [M2[0], 16.2, M2[1] + 1.6] },
    { label: 'Striped front', note: 'Red and cream courses (ablaq in Arabic) under stepped merlons. Only the front, the portal and the foot of the new minaret have them.', at: [4.4, 6.6, S + 0.2] },
    { label: 'Tomb of 1172', note: 'A ribbed brick dome on an eight-sided drum with star-shaped openings. It is older than the front by a century and a half.', at: [TOMB.x, 9.2, TOMB.z - 2.6] },
    { label: 'Reused columns', note: 'The new aisles stand on more old shafts. After six hundred years the mosque holds stones from the temple, the Roman town and its churches.', at: [-1.7, 2.2, HF + 0.45] },
  ],
  revisions: [
    { year: 1817, note: 'Repaired: a new roof with a raised wooden lantern to let in light, and a plain wooden gallery in the hall. The mosque at Qus was restored in 1233 AH (1817 to 1818), when many arches of its prayer hall were changed; the lantern is of a kind common in that century.' },
    { year: 1955, note: 'Electric light, and square concrete posts in place of worn columns at the sides of the court.' },
    { year: 1990, note: 'Loudspeakers and green tube lights on both minarets.' },
  ],
  build(b) {
    const st = P.cairoLimestone, red = P.ablaqRed, cream = P.ablaqCream, roofC = P.mudPlasterNile, dark = tint(P.mudPlasterNile, -0.38);
    fridayCore(b, { concrete: b.since(1955) });
    backTomb(b);

    // ---- the widened hall: outer aisles, walls, roof
    slab(b, -X, X, Q, Q + 0.7, 0, ROOF, OUTER, { solid: true });
    b.sym((s) => {
      const L = (a: number, c: number): Pt => (s > 0 ? [a, c] : [-c, -a]);
      slab(b, ...L(X, W), Q, HF + 0.3, 0, 0.06, tint(P.thebanLimestone, -0.05));
      slab(b, ...L(X, W - 0.7), Q + 0.7, HF - 0.3, 0.06, 0.1, P.reedMat);
      slab(b, ...L(X, W), Q, Q + 0.7, 0, ROOF, OUTER, { solid: true });
      slab(b, ...L(W - 0.6, W), Q + 0.7, HF - 0.3, 0, ROOF, OUTER, { solid: true });
      slab(b, ...L(X, W), HF - 0.3, HF + 0.3, 0, ROOF, OUTER, { solid: true });
      ROWS.forEach((z, j) => {
        archRow(b, W - 0.5 - X, 2, PLASTER, { at: [s * (X + (W - 0.5 - X) / 2), 0, z], spring: 3.35, rise: 1.05, top: ROOF, shape: 'pointed', low: true });
        for (const [i, x] of [X, X + 2.5].entries()) oldColumn(b, s * x, z, 3.35, ...columnColors(i + j + (s > 0 ? 1 : 3)), 0.24, 6);
      });
    });
    slab(b, -W, 3.45, Q, HF + 0.25, ROOF, ROOF + 0.3, roofC);
    rim(b, -W, 3.45, Q, HF + 0.3, ROOF + 0.3, 0.5, OUTER, 'nws');
    if (!b.cutaway) {
      slab(b, 3.45, W, Q, HF + 0.25, ROOF, ROOF + 0.3, roofC);
      rim(b, 3.45, W, Q, HF + 0.3, ROOF + 0.3, 0.5, OUTER, 'nes');
    }
    slab(b, -X, -X + 0.25, HF + 0.3, FZ, ROOF + 0.3, ROOF + 0.8, OUTER);
    slab(b, X - 0.25, X, HF + 0.3, MIN[1] - 2.35, ROOF + 0.3, ROOF + 0.8, OUTER);
    // the dome before the niche, as it was
    nicheDome(b);
    b.lathe([[1.15, 0], [1.1, 3.4], [0, 3.9]], OUTER, { at: [0, 0, Q + 0.05], start: Math.PI / 2, sweep: Math.PI, segs: 8 });
    // windows, and the stone base that shows below the plaster
    for (const [facing, at, xs, len, mid] of [['-z', [0, 0, Q], [-14.6, -9.6, -6.4, -3.2, 14.6], 2 * W, 0], ['+x', [W, 0, 0], [13.7, 10.7, 7.2, 4], 14.3, 8.85], ['-x', [-W, 0, 0], [-13.7, -10.7, -7.2, -4], 14.3, -8.85]] as const) {
      flat(b, [rect(mid, 0, len, 1.1)], st, { at: [...at], facing, z: 0.05 });
      flat(b, xs.map((x) => arched(x, 3.4, 0.95, 1.6)), dark, { at: [...at], facing });
      flat(b, xs.flatMap((x) => star(x, 4.1, 0.32)), P.stuccoIvory, { at: [...at], facing, z: 0.05 });
    }

    // ---- the street front: two striped ranges, the portal between them, the new minaret at the left
    slab(b, -X, -2.8, FZ, S, 0, FH, st, { solid: true });
    slab(b, 2.8, X, FZ, S, 0, FH, st, { solid: true });
    b.ablaq(4.9, FH, st, red, { at: [-5.25, 0, S], course: 0.45 });
    b.ablaq(9.2, FH, st, red, { at: [7.4, 0, S], course: 0.45 });
    const bays = [-5.25, 5.1, 7.6, 10.1];
    flat(b, bays.map((x) => arched(x, 1.1, 1.6, 5.7)), cream, { at: [0, 0, S], z: 0.09 });
    flat(b, bays.flatMap((x) => [rect(x, 1.5, 1.05, 1.9), arched(x, 4.6, 0.85, 1.5)]), P.windowDark, { at: [0, 0, S], z: 0.12 });
    flat(b, bays.flatMap((x) => [-0.35, 0, 0.35].map((d) => rect(x + d, 1.5, 0.07, 1.9)).concat([rect(x, 2.1, 1.05, 0.07), rect(x, 2.75, 1.05, 0.07)])), P.bronze, { at: [0, 0, S], z: 0.14 });
    crestRound(b, 2.8, X, FZ, S, FH, 0.85, st, 'se', 1.3);
    crest(b, 4.9, 0.85, st, { at: [-5.25, FH, S - 0.14], pitch: 1.3 });
    flat(b, [arched(-1.6, 2.4, 0.9, 1.6)], dark, { at: [X, 0, 14.2], facing: '+x' });
    b.pishtaq(5.6, 10.6, 4.4, st, { at: [0, 0, 16.2], recessForm: 'stalactite', tiers: 3, open: 3.0, openH: 8.7, recess: 1.4, stripes: red, course: 0.45, benches: P.marble, door: { w: 1.5, h: 2.9, color: P.bronze } });
    crestRound(b, -2.8, 2.8, FZ, 18.4, 10.6, 0.85, st, 'nsew', 1.3);
    b.collider(5.6, 3, { at: [0, 0, 15.5] });
    b.stairs(4.2, 0.36, 1.1, 2, P.greyGranite, { at: [0, 0, 18.95] });
    threeStage(b, 1.9, 25.5, [M2[0], 0, M2[1]], st, { baseH: 0.4, stripes: red, zig: cream });
    b.collider(3.8, 3.8, { at: [M2[0], 0, M2[1]] });

    // ---- the two side yards: washing on the left, a garden and graves on the right
    b.sym((s) => {
      const L = (a: number, c: number): Pt => (s > 0 ? [a, c] : [-c, -a]);
      slab(b, ...L(W - 0.4, W), HF + 0.3, FZ, 0, 3.0, OUTER, { solid: true });
      slab(b, ...L(X, 14.2), FZ - 0.4, FZ, 0, 3.0, OUTER, { solid: true });
      slab(b, ...L(15.4, W), FZ - 0.4, FZ, 0, 3.0, OUTER, { solid: true });
      slab(b, ...L(14.2, 15.4), FZ - 0.4, FZ, 2.2, 3.0, OUTER);
      b.box(1.2, 2.2, 0.1, P.cedarMast, { at: [s * 14.8, 0, FZ - 0.2] });
    });
    slab(b, -16.2, -13.4, 3.4, 8.2, 0, 0.6, P.thebanLimestone, { solid: true });
    b.box(2.3, 0.03, 4.3, P.water, { at: [-14.8, 0.6, 5.8], mat: 'glass' });
    slab(b, -W + 0.4, -X, HF + 0.3, 1.6, 0, 2.6, OUTER, { solid: true });
    flat(b, [-16.2, -14.7, -13.2].map((x) => rect(x, 0, 0.8, 1.8)), P.cedarMast, { at: [0, 0, 1.6] });
    b.lasting(() => {
      for (const [x, z] of [[13.8, 3], [15.8, 6.5]]) { b.box(1.0, 0.3, 2.1, P.limewashOld, { at: [x, 0, z], rotY: Math.PI / 2 }); b.box(0.7, 0.3, 1.7, P.limewashOld, { at: [x, 0.3, z], rotY: Math.PI / 2 }); }
    });
    b.tree(4.2, { at: [14.6, 0, 10.4], kind: 'olive' });

    // ---- the niche of coloured marble, the pulpit of 1155, the Koran stand, lamps
    b.archway(3.4, 4.4, cream, { at: [0, 0.06, Q + 0.92], t: 0.4, open: 1.5, openH: 3.0, shape: 'pointed', blind: P.marbleGreen, surround: cream, surround2: red });
    flat(b, [-0.5, -0.25, 0, 0.25, 0.5].map((d) => rect(d, 0.2, 0.12, 1.5)), P.marble, { at: [0, 0, Q + 0.94], z: 0.04 });
    flat(b, strokes(0, 3.75, 3.1, 0.45), P.reliefGreen, { at: [0, 0, Q + 1.13], z: 0.05 });
    pulpit(b, [2.8, 0.06, Q + 1.15], P.cedarMast);
    b.loose(() => b.box(1.1, 0.9, 0.8, P.mashrabiyaWood, { at: [-2.6, 0.1, Q + 3.4] }));
    b.loose(() => {
      for (const s of [-1, 1]) b.box(0.6, 0.06, 0.7, P.cedarMast, { at: [-2.6 + s * 0.24, 1.0, Q + 3.4], rot: [0, 0, s * 0.5] });
    });
    for (const [x, z] of [[0, Q + 3], [-6.8, -7.2], [6.8, -7.2], [-14.6, -7.2], [14.6, -7.2]]) hangingLamp(b, [x, 3.4, z], 3.6);
    hangingLamp(b, [0, 4.6, 18.0], 3.2);
    // the fountain in the court, a stone basin under a small dome on columns
    b.lathe([[1.7, 0], [1.7, 0.7], [1.4, 0.7], [1.4, 0.4]], P.marble, { at: [0, 0.06, 4.2], segs: 8 });
    b.cyl(1.42, 0.03, P.water, { at: [0, 0.5, 4.2], segs: 8, mat: 'glass' });
    for (const [x, z] of [[-1.35, 2.85], [1.35, 2.85], [-1.35, 5.55], [1.35, 5.55]]) b.cyl(0.13, 2.7, P.marble, { at: [x, 0.06, z], segs: 6 });
    b.box(3.3, 0.35, 3.3, PLASTER, { at: [0, 2.76, 4.2] });
    b.dome(1.45, PLASTER, { at: [0, 3.11, 4.2], squash: 0.9, segs: 10 });
    b.collider(3, 3, { at: [0, 0, 4.2] });
    donkey(b, [5.6, 0, 19.6], 1.3, { panniers: true });

    // ---- later alterations, drawn last
    if (b.since(1817)) {
      b.box(6.4, 1.3, 3.0, P.mashrabiyaWood, { at: [-0.1, ROOF + 0.3, -7.25], ...STILL });
      b.pyramid(6.4, 3.0, 0.7, P.palmLog, { at: [-0.1, ROOF + 1.6, -7.25], overhang: 0.35, ...STILL });
      for (const f of ['+z', '-z'] as const) flat(b, [-2.4, -1.2, 0, 1.2, 2.4].map((x) => rect(x, 0.25, 0.9, 0.8)), P.windowDark, { at: [-0.1, ROOF + 0.3, -7.25 + (f === '+z' ? 1.5 : -1.5)], facing: f });
      // the gallery behind the arches of the court
      b.box(6.4, 0.16, 2.4, P.palmLog, { at: [0, 2.7, -3.85], ...STILL });
      for (const z of [-2.7, -5.0]) b.box(6.4, 0.7, 0.07, P.mashrabiyaWood, { at: [0, 2.86, z], ...STILL });
      for (const x of [-3, 0, 3]) for (const z of [-2.8, -4.9]) b.box(0.16, 2.64, 0.16, P.palmLog, { at: [x, 0.06, z], ...STILL });
    }
    if (b.since(1955)) for (const [x, z] of [[-6.4, 1], [6.4, 1], [-6.4, 7.4], [6.4, 7.4]]) {
      b.cyl(0.06, 3.6, P.iron, { at: [x, 0.06, z], segs: 6, ...STILL });
      b.box(0.34, 0.34, 0.34, P.windowLit, { at: [x, 3.66, z], ...STILL });
      b.light([x, 0.1, z], 4.2, 0xffe2b0);
    }
    if (b.since(1990)) for (const [x, z, y, r] of [[MIN[0], MIN[1], 17.95, 2.12], [M2[0], M2[1], 21.2, 1.6]]) {
      for (let k = 0; k < 4; k++) { const a = (k * Math.PI) / 2; b.box(0.55, 0.45, 0.6, P.concreteWhite, { at: [x + Math.sin(a) * r, y, z + Math.cos(a) * r], rotY: a, ...STILL }); }
      b.lathe([[r + 0.04, 0], [r + 0.04, 0.1]], P.islamicGreen, { at: [x, y - 0.85, z], segs: 12, glow: true, ...STILL });
    }
  },
};
