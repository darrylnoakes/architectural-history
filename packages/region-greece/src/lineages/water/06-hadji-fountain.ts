import { P, mix, mulberry32, tint, type BuildingDef } from '@ah/kit';
import { Bag, J, boxes, hash, jar, pool, rect, type V, type V2 } from './shared';

/*
 * A roadside fountain, 7 x 3 m and 4.7 m high, in the middle of its plot against a low bank. The block is x -3.5 to 3.5, z -2.6 to 0.4, with
 * the tank in its back half. Nothing is dug.
 */
const ZF = 0.4, ZW = -0.95, H = 4.55, A = 1.65, SPR = 2.25, RISE = 1.85;

/** The arch, from its left foot at the springing over the point to the right, following the photograph: round below, straighter above. */
const HALF: V2[] = [[A, 0], [A * 0.985, 0.42], [A * 0.9, 0.86], [A * 0.7, 1.26], [A * 0.4, 1.58], [0, RISE]];
const arch = (g: number): V2[] => { const h = HALF.map(([x, y]): V2 => [x * (1 + g / A), SPR + y * (1 + g / RISE)]); return [...h.map(([x, y]): V2 => [-x, y]), ...h.slice(0, -1).reverse()]; };

export const hadjiFountain: BuildingDef = {
  id: 'hadji-fountain',
  name: 'The fountain of Hadji Mustafa',
  style: 'Ottoman roadside fountain',
  date: '1515 (921 of the Hijra)',
  summary:
    'A fountain at the foot of the road that climbs to the castle, for people, donkeys and flocks. Giving water was an act of piety, and the donor’s name was cut in the stone. ' +
    'The text over the basin says that Joseph (Yusuf) the tailor ordered it entirely at his own expense, for the love of God. Hadji Mustafa is only the name that the neighbourhood later gave it. ' +
    'Much of it is older stone: ancient marble, Byzantine window pillars, blocks with Christian monograms. Evliya Çelebi saw it in 1668, and it still ran in the 1960s, when Pierre MacKay read the text.',
  materials: ['limestone blocks', 'marble from ancient and Byzantine buildings', 'lime mortar', 'waterproof plaster in the tank'],
  lookFor: [
    { label: 'Pointed arch', note: 'A deep niche keeps the basin in shade. Its arch springs from two carved marble blocks taken from a church.', at: [0.9, 3.7, 0.5] },
    { label: 'Donor’s stone', note: 'A marble panel just under 1 m long, dated 921 of the Muslim calendar, which is AD 1515. The lines here are marks that stand for the script and cannot be read.', at: [0, 2.75, -0.85] },
    { label: 'Band of scales', note: 'A long old block with a carved pattern of scales, laid across the niche for its looks.', at: [-0.9, 1.95, -0.85] },
    { label: 'Spout', note: 'One carved spout in the middle of a large block feeds the basin. It was blocked later and rough holes were cut beside it.', at: [0, 1.25, -0.8] },
    { label: 'Tank', note: 'Behind the wall a tank collects water led down from the hill, so that the jar fills quickly though the flow is small.', at: [2.4, 2.4, -1.8] },
  ],
  influences: ['ottoman-house'],
  modelledOn:
    'The Fountain of Hadji Mustafa at Old Corinth, on the road to Acrocorinth. After Pierre MacKay in Hesperia 36 (1967) and his photograph. He gives few measurements, so the sizes here are judged from the picture. The trough, the seats and the plane tree are assumed.',
  revisions: [
    { year: 1960, note: 'By the 1960s the middle spout is blocked. Of the two rough holes beside it only the right one runs, through a modern tap.' },
  ],
  build(b) {
    const open = b.cutaway, tap = b.since(1960), lime = mix(P.porosStone, P.rubble, 0.35);
    const F = new Bag(), I = new Bag(), T = new Bag();
    // ---- the front wall with its niche; opened, the tank's roof and its right side are off
    const body: V2[] = [[-3.5, 0], [-A, 0], ...arch(0), [A, 0], [3.5, 0], [3.5, H], [-3.5, H]];
    F.face(body, ZF);
    const line: V2[] = [[-A, 0], ...arch(0), [A, 0]];
    for (let i = 0; i + 1 < line.length; i++) I.quad([...line[i], ZF] as V, [...line[i + 1], ZF] as V, [...line[i + 1], ZW] as V, [...line[i], ZW] as V);
    I.face([...line], ZW);
    F.quad([-3.5, 0, ZF], [-3.5, 0, -2.6], [-3.5, H, -2.6], [-3.5, H, ZF]);
    F.quad([-3.5, 0, -2.6], [3.5, 0, -2.6], [3.5, H - 0.7, -2.6], [-3.5, H - 0.7, -2.6]);
    F.quad([-3.5, H - 0.7, -2.6], [3.5, H - 0.7, -2.6], [3.5, H, -2.5], [-3.5, H, -2.5]);
    F.quad([3.5, 0, ZF], [3.5, 0, -2.6], [3.5, open ? 1.0 : H, -2.6], [3.5, open ? 1.0 : H, ZF - (open ? 1.35 : 0)]);
    if (open) {
      F.quad([3.5, 0, ZF], [3.5, 0, ZW], [3.5, H, ZW], [3.5, H, ZF]);
      F.sheet(rect(-3.5, 3.5, ZW, ZF), H);
      F.quad([-3.5, 0.9, ZW - 0.02], [3.5, 0.9, ZW - 0.02], [3.5, H, ZW - 0.02], [-3.5, H, ZW - 0.02]);
      F.sheet([[-3.5, ZW], [-3.0, ZW], [-3.0, -2.15], [-3.5, -2.6]], H - 0.01); F.sheet([[-3.5, -2.6], [-3.0, -2.15], [3.1, -2.15], [3.5, -2.6]], H - 0.69);
      T.quad([-3.0, 0.9, -2.15], [3.1, 0.9, -2.15], [3.1, H - 0.7, -2.15], [-3.0, H - 0.7, -2.15]);
      T.quad([-3.0, 0.9, ZW - 0.04], [-3.0, 0.9, -2.15], [-3.0, H, -2.15], [-3.0, H, ZW - 0.04]);
      T.quad([-3.0, 0.9, ZW - 0.04], [3.1, 0.9, ZW - 0.04], [3.1, 2.4, ZW - 0.04], [-3.0, 2.4, ZW - 0.04]);
      T.quad([3.1, 0.9, ZW - 0.04], [3.1, 0.9, -2.15], [3.1, 1.0, -2.15], [3.1, 1.0, ZW - 0.04]);
      F.sheet(rect(3.1, 3.5, -2.6, ZW), 1.0);
      T.sheet(rect(-3.0, 3.1, -2.15, ZW), 0.92);
      T.put(b, tint(P.cisternPlaster, 0.03));
      // the water keeps its height in the picture though the side is off
      boxes(b, [[-2.99, 3.09, 0.93, 1.75, -2.14, ZW - 0.05]], mix(P.water, P.cisternPlaster, 0.25), { mat: 'glass', jitter: false });
      b.log(0.09, 0.5, P.terracotta, { at: [-0.9, 2.5, -2.3], axis: 'z', segs: 7, ...J });
    } else {
      F.sheet(rect(-3.5, 3.5, -2.5, ZF), H);
    }
    F.put(b, lime);
    I.put(b, tint(P.marble, -0.09));

    // ---- blocks picked out on the front and the sides
    const r = mulberry32(31), sets = [new Bag(), new Bag(), new Bag()], cs = [tint(lime, 0.05), tint(lime, -0.05), tint(P.marble, -0.06)];
    const course = [0, 0.62, 1.12, 1.7, SPR, 2.75, 3.2, 3.68, 4.14, H];
    const lay = (len: number, to: (u: number, y: number) => V, skip: (u0: number, u1: number, y0: number, y1: number) => boolean) => {
      for (let j = 0; j + 1 < course.length; j++) for (let u = 0; u < len - 0.05; ) {
        let e = Math.min(len, u + 0.5 + r() * 0.75); if (len - e < 0.3) e = len;
        const k = r(), B = sets[k < 0.13 ? 2 : k < 0.55 ? 0 : 1];
        if (!skip(u, e, course[j], course[j + 1])) B.quad(to(u + 0.025, course[j] + 0.02), to(e - 0.025, course[j] + 0.02), to(e - 0.025, course[j + 1] - 0.02), to(u + 0.025, course[j + 1] - 0.02));
        u = e;
      }
    };
    const inArch = (x: number, y: number) => { const q = arch(0.34); if (y < SPR) return Math.abs(x) < A + 0.02; for (let i = 0; i + 1 < q.length; i++) if (x >= q[i][0] && x <= q[i + 1][0]) return y < q[i][1] + ((x - q[i][0]) / (q[i + 1][0] - q[i][0])) * (q[i + 1][1] - q[i][1]); return false; };
    // the front is laid in two halves up to the arch and in one length above it
    lay(7, (u, y) => [u - 3.5, y, ZF + 0.02], (u0, u1, y0) => [u0, (u0 + u1) / 2, u1].some((u) => inArch(u - 3.5, y0 + 0.03)));
    for (const s of [1, -1]) lay(3, (u, y) => [s * 3.52, y, ZF - u], (u0, _u1, y0, y1) => open && s > 0 && (y1 > 1.05 && u0 > 1.0));
    sets.forEach((B, i) => B.put(b, cs[i]));

    // ---- the ring of the arch, the marble blocks it springs from, the bench of old pillars
    const K = new Bag(), g0 = arch(0), g1 = arch(0.32);
    for (let i = 0; i + 1 < g0.length; i++) { K.quad([...g0[i], ZF + 0.07] as V, [...g0[i + 1], ZF + 0.07] as V, [...g1[i + 1], ZF + 0.07] as V, [...g1[i], ZF + 0.07] as V); K.quad([...g1[i], ZF + 0.07] as V, [...g1[i + 1], ZF + 0.07] as V, [...g1[i + 1], ZF] as V, [...g1[i], ZF] as V); K.quad([...g0[i], ZF + 0.07] as V, [...g0[i + 1], ZF + 0.07] as V, [...g0[i + 1], ZF] as V, [...g0[i], ZF] as V); }
    for (const s of [1, -1]) { K.box([s > 0 ? A - 0.14 : -3.52, s > 0 ? 3.52 : -A + 0.14, SPR - 0.3, SPR, ZW, ZF + 0.12]); }
    K.put(b, tint(P.marble, -0.02));
    b.sym((s) => { b.box(1.95, 0.42, 0.75, tint(lime, 0.02), { at: [s * 2.55, 0, ZF + 0.36], ...J }); b.log(0.17, 1.95, tint(P.marble, -0.04), { at: [s * 2.55, 0.42, ZF + 0.42], axis: 'x', segs: 8, ...J }); });

    // ---- the back of the niche: spout block, band of scales, the donor's panel
    const zb = ZW + 0.05;
    boxes(b, [[-1.0, 1.0, 0.75, 1.62, ZW, zb]], tint(P.marble, 0.0));
    boxes(b, [[-A, A, 1.72, 2.12, ZW, zb]], tint(P.marble, -0.04));
    const Z = new Bag();
    for (let j = 0; j < 2; j++) for (let i = 0; i < 12; i++) { const x = -1.5 + i * 0.26 + j * 0.13, y = 1.77 + j * 0.17; Z.tri([x, y, zb + 0.015], [x + 0.2, y, zb + 0.015], [x + 0.1, y + 0.13, zb + 0.015]); }
    // strokes that stand for the three lines of the text
    for (let j = 0; j < 3; j++) for (let i = 0, x = -0.41; x < 0.38; i++) { const w = 0.05 + 0.1 * hash(i, j); Z.quad([x, 2.54 + j * 0.18, zb + 0.055], [Math.min(0.42, x + w), 2.54 + j * 0.18, zb + 0.055], [Math.min(0.42, x + w), 2.58 + j * 0.18, zb + 0.055], [x, 2.58 + j * 0.18, zb + 0.055]); x += w + 0.04; }
    boxes(b, [[-0.55, 0.55, 2.4, 3.12, ZW, zb + 0.01]], tint(P.marble, -0.14));
    boxes(b, [[-0.47, 0.47, 2.47, 3.05, zb, zb + 0.04]], P.marble);
    Z.put(b, tint(P.rubble, -0.14));
    if (!tap) { b.log(0.13, 0.16, P.marble, { at: [0, 1.12, zb + 0.06], axis: 'z', segs: 8, ...J }); boxes(b, [[-0.035, 0.035, 0.56, 1.2, zb + 0.15, zb + 0.18]], tint(P.water, 0.22)); }
    else {
      boxes(b, [[-0.12, 0.12, 1.1, 1.36, zb, zb + 0.03]], P.rubble);
      boxes(b, [[-0.62, -0.46, 1.12, 1.28, zb, zb + 0.012]], 0x3a322b);
      boxes(b, [[0.46, 0.62, 1.12, 1.28, zb, zb + 0.012]], 0x3a322b);
      boxes(b, [[0.51, 0.57, 1.18, 1.24, zb, zb + 0.2], [0.49, 0.59, 1.24, 1.29, zb + 0.1, zb + 0.14]], P.steel);
      boxes(b, [[0.525, 0.555, 0.56, 1.18, zb + 0.16, zb + 0.185]], tint(P.water, 0.22));
    }
    // ---- the basin in the niche, and a trough beside the road for beasts, fed by its overflow
    boxes(b, [[-A, A, 0, 0.62, ZF - 0.28, ZF - 0.06], [-A, A, 0, 0.3, ZW, ZF - 0.28]], tint(P.marble, -0.07));
    pool(b, [rect(-A, A, ZW, ZF - 0.28)], 0.5);
    const tx0 = -1.5, tx1 = 1.5, tz0 = 1.5, tz1 = 2.2, st = tint(P.marble, -0.1);
    boxes(b, [[tx0, tx1, 0, 0.48, tz1 - 0.12, tz1], [tx0, tx1, 0, 0.48, tz0, tz0 + 0.12], [tx0, tx0 + 0.14, 0, 0.48, tz0 + 0.12, tz1 - 0.12], [tx1 - 0.14, tx1, 0, 0.48, tz0 + 0.12, tz1 - 0.12]], st);
    pool(b, [rect(tx0 + 0.14, tx1 - 0.14, tz0 + 0.12, tz1 - 0.12)], 0.38);
    boxes(b, [[0.95, 1.15, 0.4, 0.5, ZF - 0.1, tz0 + 0.1]], tint(lime, -0.05));

    // ---- paving, the road, the bank behind, the plane tree
    const G = new Bag(), R = new Bag(), S = new Bag();
    S.sheet([[-4.2, 0], [-4.4, 2.9], [-1, 3.3], [2.4, 3.1], [4.5, 2.9], [4.2, 0]], 0.05); S.put(b, tint(P.rubble, 0.03));
    R.sheet([[-14.5, 4.2], [-5, 3.5], [5, 3.4], [14.5, 3.0], [14.6, 6.2], [5, 6.6], [-5, 6.8], [-14.6, 7.4]], 0.03); R.put(b, mix(P.rendzinaSoil, P.earth, 0.35));
    const top = (x: number, k: number): V => { const e = 1 - Math.min(1, Math.abs(x) / 11) ** 2.2; return ([[x, 0.02, -1.5 - Math.abs(x) * 0.09], [x, (1.5 + 0.35 * hash(x, 1)) * e, -3.0], [x, (2.1 + 0.5 * hash(x, 2)) * e, -4.7], [x, (1.2 + 0.4 * hash(x, 3)) * e, -7], [x, 0.02, -9.2]] as V[])[k]; };
    const xs = [-11, -8.4, -6, -3.55, 0, 3.55, 6, 8.4, 11];
    for (let i = 0; i + 1 < xs.length; i++) for (let k = 0; k < 4; k++) { const mid = i === 3 || i === 4, f = (x: number, q: number): V => (mid && q === 0 ? [x, 0, -2.62] : Math.abs(x) === 3.55 && q === 0 ? [x, 0.02, -1.7] : top(x, q)); G.quad(f(xs[i], k), f(xs[i + 1], k), f(xs[i + 1], k + 1), f(xs[i], k + 1)); }
    b.solid(() => G.put(b, mix(P.summerGrass, P.bathaScrub, 0.4)));
    for (const [x, y, z, q] of [[-7, 0.7, -3.2, 0.8], [6.6, 0.8, -3.6, 0.7], [8.6, 0.2, -2.6, 0.5], [-4.6, 0.1, -0.9, 0.35], [4.7, 0.1, -0.3, 0.4]] as const) b.blob(q, tint(P.citadelStone, 0.03), { at: [x, y, z], stretch: [1.2, 0.8, 1], detail: 0, ...J });
    b.tree(9.5, { at: [-7.2, 0, 0.6], color: mix(P.leaf, P.oliveLeaf, 0.15) });
    for (const [x, y, z] of [[2.2, 1.7, -5], [-2, 1.8, -5.2], [7.4, 0.8, -5]] as const) b.tree(0.8, { kind: 'bush', at: [x, y, z], color: P.bathaScrub });
    jar(b, 0.5, [-0.8, 0.05, 0.75], P.terracotta); jar(b, 0.46, [2.1, 0.05, 1.8], tint(P.terracotta, 0.05));

    b.collider(7, 3, { at: [0, 0, -1.1] }); b.collider(3, 0.7, { at: [0, 0, 1.85] }); b.collider(0.8, 0.8, { at: [-7.2, 0, 0.6] });
  },
};
