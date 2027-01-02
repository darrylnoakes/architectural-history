import { P, cisternHead, donkey, mix, tint, type BuildingDef } from '@ah/kit';
import { Bag, DARK, EMBER, STILL, bars, boxes, grid, ground, heap, panes, pots, smoke, type Bx, type P2, type V } from './shared';

/*
 * A walled yard behind a street front of three arches. The dyers have the shed on the left (x -13.4 to -1,
 * z -1.6 to 3.8) and the lines on the right; the potters have the back: kiln on the right, workshop on the left.
 */
const X = 14, Z = 15.6, ZF = 10.4; // half width, the front, and the back of the front range
const SX = -7.2, SZ = 1.1, SW = 12.4, SD = 5.4;
const KX = 9.2, KZ = -10.6;

export const dyeWorks: BuildingDef = {
  id: 'dye-works',
  name: 'Dyers’ and potters’ yard',
  style: 'Early Islamic, Abbasid Filastin',
  date: 'about AD 780',
  summary:
    'Two trades behind one street front in the new capital of Filastin. Dyers worked cloth in rows of plastered vats, blue with indigo and red with madder, and hung it in the yard; potters pressed thin pale jugs in moulds and fired them in a round kiln. ' +
    'The historian al-Baladhuri, writing in the ninth century, says that Sulayman, who founded Ramla about 715, built his palace first, then the House of the Dyers with a cistern in the middle of it, and the mosque after. ' +
    'Workshops have been found in many parts of the town, and an industrial quarter to the south.',
  materials: ['limestone rubble', 'lime plaster', 'waterproof plaster', 'fired brick', 'timber and matting', 'clay'],
  modelledOn:
    'Workshops dug at Ramla since the 1960s: plastered vats and pools, some still with traces of red, linked by channels and cisterns, and close by them pottery kilns, clay moulds and glass furnaces. No single yard has been found with everything shown here. The arches of the front, the shed roof and the lines of cloth are worked out. The blue dye is a guess too: only red traces are reported from the vats.',
  influences: ['pointed-arch-789'],
  lookFor: [
    { label: 'Dye vats', note: 'Twelve plastered tanks in two rows. Cloth was moved from one to the next, for a deeper colour or for a second dye on top of the first.', at: [SX + 2, 1.0, SZ + 1.3] },
    { label: 'Cistern and channel', note: 'Dyeing takes a great deal of clean water. An overflow carries it from the cistern to the vats.', at: [0.8, 0.9, -3.6] },
    { label: 'Lines of cloth', note: 'Cloth had to dry slowly and evenly. The yard is as large as it is mostly for this.', at: [6.4, 2.2, 3.2] },
    { label: 'Potter’s kiln', note: 'About 2.5 metres across. The fire is below, the pots stand on a pierced floor above it.', at: [KX, 2.8, KZ] },
    { label: 'Moulded jugs', note: 'Unglazed, pale and thin, so that water seeping through cooled what was inside. Their patterns were pressed from carved moulds.', at: [-3.4, 1.8, -12.0] },
    { label: 'Pointed arches', note: 'Slightly pointed, a fashion of these years. The great cistern at Ramla, dated by its inscription to 789, has them throughout.', at: [0, 3.5, 15.75] },
  ],
  build(b) {
    const stone = b.pick([P.mizziLimestone, tint(P.mizziLimestone, -0.03)]), lime = b.pick([P.limePlasterLevant, tint(P.limePlasterLevant, -0.03)]), open = b.cutaway, earth = mix(P.rendzinaSoil, P.hamraSoil, 0.25), pale = 0xe3d3b0;
    const blue = mix(P.mosaicBlue, P.norenIndigo, 0.45), red = P.frescoRed, ochre = P.frescoOchre;
    ground(b, [[-X, Z], [X, Z], [X, -Z], [-X, -Z]], earth, 0.05);

    // ---- the yard walls
    const W: Bx[] = [[-X + 0.3, 0, (ZF - Z) / 2, 0.6, 2.8, ZF + Z], [X - 0.3, 0, (ZF - Z) / 2, 0.6, 2.8, ZF + Z], [0, 0, -Z + 0.3, 2 * X - 1.2, 2.8, 0.6]];
    boxes(b, W, stone, STILL); boxes(b, W.map(([x, , z, w, , d]) => [x, 2.8, z, w + 0.12, 0.14, d + 0.12]), tint(lime, -0.04), STILL);
    b.ashlar(2 * X, 1.5, 0, stone, { at: [0, 0, -Z - 0.01], facing: '-z', manner: 'rubble', stones: 110 });
    b.sym((s) => b.ashlar(ZF + Z, 1.5, 0, stone, { at: [s * (X + 0.01), 0, (ZF - Z) / 2], facing: s > 0 ? '+x' : '-x', manner: 'rubble', stones: 100 }));

    // ---- the street front: a porch of three arches between two shops, all under flat roofs
    const pw = 15, ph = 4.7, pz = (ZF + Z) / 2, pd = Z - ZF;
    b.arcade(pw, ph, 3, stone, { at: [0, 0, Z - 0.35], t: 0.7, open: 3.7, openH: 3.55, shape: 'pointed', surround: P.melekeLimestone });
    b.archWall(pw, ph, 0.6, stone, { at: [0, 0, ZF + 0.3], openings: 3, openW: 2.6, openH: 3.0, shape: 'pointed', jitter: false });
    boxes(b, [[0, ph, pz, pw, 0.3, pd]], lime, STILL); boxes(b, [[0, ph + 0.3, Z - 0.15, pw, 0.55, 0.3], [0, ph + 0.3, ZF + 0.15, pw, 0.55, 0.3]], stone, STILL);
    boxes(b, [[0, ph - 0.12, Z + 0.06, pw, 0.2, 0.14]], P.melekeLimestone, STILL);
    b.sym((s) => {
      const w = X - pw / 2, x = s * (pw / 2 + w / 2);
      b.ashlar(w, 4.0, pd, stone, { at: [x, 0, pz], manner: 'block', course: 0.4, stones: 60, only: ['+z', s > 0 ? '+x' : '-x'], openings: [{ w: 2.2, h: 2.6, shape: 'pointed', color: DARK, reveal: 0.6 }, { side: s > 0 ? '+x' : '-x', w: 0.7, h: 0.8, sill: 2.2, color: DARK }, { side: '-z', w: 1.1, h: 2, color: DARK }], jitter: false });
      b.mudRoof(w, pd, lime, { at: [x, 4.0, pz], parapet: 0.5, only: [], logs: 0 });
      // a counter with goods: dyed cloth on one side, jugs on the other
      boxes(b, [[x, 0, Z + 0.1, 2.0, 0.75, 0.7]], P.cedarBeam);
      b.loose(() => { if (s < 0) [blue, red, ochre].forEach((c, i) => boxes(b, [[x - 0.6 + i * 0.6, 0.75, Z + 0.1, 0.5, 0.3 - i * 0.05, 0.5]], c)); else pots(b, grid(x - 0.75, x + 0.75, 5, Z - 0.05, Z + 0.25, 2, 0.75, 0), [[0.07, 0], [0.12, 0.13], [0.05, 0.24], [0.07, 0.36], [0, 0.34]], pale, { n: 6 }); });
    });
    boxes(b, [[0, 0.02, pz, pw, 0.06, pd]], tint(stone, 0.02), STILL);

    // ---- the dyers' shed: a paved floor, twelve vats in two rows with a walk between them, stains on the paving
    boxes(b, [[SX, 0.02, SZ, SW, 0.1, SD]], tint(stone, 0.03), STILL);
    const V = new Bag(), C = [blue, blue, tint(blue, 0.12), red, red, mix(red, ochre, 0.4), blue, tint(blue, -0.07), P.mosaicWhite, red, ochre, ochre], F = new Map<number, Bag>(), ST = new Map<number, Bag>();
    for (let i = 0; i < 12; i++) {
      const x = SX - 5 + (i % 6) * 2, z = SZ + (i < 6 ? -1.45 : 1.45), s = 0.82;
      V.box(x, 0.12, z - s + 0.11, 2 * s, 0.72, 0.22).box(x, 0.12, z + s - 0.11, 2 * s, 0.72, 0.22).box(x - s + 0.11, 0.12, z, 0.22, 0.72, 2 * s - 0.44).box(x + s - 0.11, 0.12, z, 0.22, 0.72, 2 * s - 0.44);
      const f = F.get(C[i]) ?? new Bag(); F.set(C[i], f); f.quad([x - 0.62, 0.66, z + 0.62], [x + 0.62, 0.66, z + 0.62], [x + 0.62, 0.66, z - 0.62], [x - 0.62, 0.66, z - 0.62]);
      const g = ST.get(C[i]) ?? new Bag(); ST.set(C[i], g); const zz = z + (i < 6 ? 1.1 : -1.1) * 0.95; g.box(x + 0.2, 0.12, zz, 0.7, 0.012, 0.45).box(x - 0.15, 0.4, z + (i < 6 ? 0.83 : -0.83), 0.35, 0.44, 0.03);
    }
    V.put(b, P.cisternPlaster); for (const [c, f] of F) f.put(b, c, { mat: 'glass', jitter: false }); for (const [c, g] of ST) g.put(b, mix(c, stone, 0.4), STILL);
    const posts: [V, V, number][] = []; for (let i = 0; i < 5; i++) for (const z of [-1, 1]) posts.push([[SX - 6 + i * 3, 0.1, SZ + z * 2.55], [SX - 6 + i * 3, z < 0 ? 3.4 : 2.9, SZ + z * 2.55], 0.2]);
    for (const z of [-1, 1]) posts.push([[SX - 6.3, z < 0 ? 3.4 : 2.9, SZ + z * 2.55], [SX + 6.3, z < 0 ? 3.4 : 2.9, SZ + z * 2.55], 0.2]); for (let i = 0; i < 9; i++) posts.push([[SX - 6 + i * 1.5, 3.55, SZ - 2.9], [SX - 6 + i * 1.5, 2.95, SZ + 3], 0.12]);
    bars(b, posts, P.cedarBeam);
    if (!open) b.shed(SW + 0.6, SD + 0.7, 0.62, mix(P.reedMat, P.reed, 0.5), { at: [SX, 3.02, SZ], high: '-z' });

    // ---- the cistern, its trough and the channel to the vats
    boxes(b, [[0.8, 0.02, -4.2, 4.2, 0.1, 3.4]], tint(stone, 0.02), STILL);
    cisternHead(b, [0.8, 0.12, -4.4], 0, { r: 0.6, h: 0.65, color: P.melekeLimestone, trough: false });
    bars(b, [[[-0.3, 0.1, -4.4], [-0.1, 2.5, -4.4], 0.16], [[1.9, 0.1, -4.4], [1.7, 2.5, -4.4], 0.16], [[-0.3, 2.4, -4.4], [1.9, 2.4, -4.4], 0.16]], P.cedarBeam); new Bag().roll(0.8, 2.25, -4.4, 0.24, 0.12, 'x', 9).put(b, P.cedarBeam); bars(b, [[[0.8, 0.8, -4.18], [0.8, 2.25, -4.18], 0.04]], P.reedMat);
    boxes(b, [[-2.6, 0.02, -3.4, 5.0, 0.22, 0.6], [-5, 0.02, -2.6, 0.6, 0.22, 2.1]], tint(stone, 0.05), STILL); boxes(b, [[-2.6, 0.22, -3.4, 4.8, 0.03, 0.25], [-5, 0.22, -2.6, 0.25, 0.03, 1.9]], mix(P.water, P.cisternPlaster, 0.3), { mat: 'glass', jitter: false });

    // ---- lines of cloth
    const L: [V, V, number][] = [], cloth: [number, number, number, number][] = [];
    [-1.4, 1.2, 3.8, 6.4].forEach((z, r) => { for (const x of [1.6, 7.1, 12.6]) L.push([[x, 0.05, z], [x, 2.9, z], 0.13]); L.push([[1.6, 2.8, z], [12.6, 2.8, z], 0.05]); let x = 1.9; let k = r; while (x < 11.8) { const w = 1.25 + 0.5 * ((k * 7) % 3) / 2; if (Math.abs(x + w / 2 - 7.1) > w / 2 + 0.05 && x + w < 12.5) cloth.push([x + w / 2, z, w, k]); x += w + 0.22; k++; } });
    b.loose(() => { bars(b, L, P.cedarBeam); });
    const tones = [blue, P.linenSail, red, tint(blue, 0.1), ochre, red], CB = tones.map(() => new Bag());
    b.loose(() => {
      for (const [x, z, w, k] of cloth) { const h = 1.6 + 0.3 * ((k * 5) % 3) / 2, n = 3; for (let i = 0; i < n; i++) { const e = (j: number) => 0.09 * (j % 2 ? 1 : -1), u = (j: number) => x - w / 2 + (j * w) / n; CB[k % 6].quad([u(i), 2.8 - h, z + e(i)], [u(i + 1), 2.8 - h, z + e(i + 1)], [u(i + 1), 2.82, z], [u(i), 2.82, z]); } }
      CB.forEach((B, i) => B.put(b, tones[i]));
    });

    // ---- the potters: a workshop along the back wall with racks of jugs, a wheel, a heap of clay, the kiln
    const px = -6.6, pw2 = 13;
    b.archWall(pw2, 3.2, 0.5, lime, { at: [px, 0, -10.4], openings: 4, openW: 2.5, openH: 2.6, shape: 'pointed', jitter: false }); boxes(b, [[px + pw2 / 2 - 0.25, 0, -12.7, 0.5, 3.2, 4.3]], lime, STILL);
    if (!open) b.mudRoof(pw2, 5, lime, { at: [px, 3.2, -12.7], parapet: 0.35, logColor: P.cedarBeam, only: ['+z'], spacing: 1.1 });
    const R = new Bag(), jug: P2[] = [[0.07, 0], [0.13, 0.14], [0.05, 0.27], [0.08, 0.42], [0, 0.4]], J: V[] = [];
    for (const [x, z] of [[-3.4, -12.0], [-8.4, -13.8]]) { for (const y of [0.55, 1.15, 1.75]) R.box(x, y, z, 4.2, 0.06, 0.55); for (const u of [-2, 0, 2]) R.box(x + u, 0.05, z, 0.08, 1.75, 0.5); if (open) for (const y of [0.61, 1.21, 1.81]) J.push(...grid(x - 1.8, x + 1.8, 8, z, z, 1, y, 0.03)); }
    b.loose(() => { R.put(b, P.cedarBeam); }); pots(b, J, jug, pale, { n: 5 });
    pots(b, grid(1.4, 5.0, 8, -13.4, -11.8, 3, 0.05), jug, pale, { n: 5 }); heap(b, 3.6, -8.2, 1.3, 0.8, mix(P.cisternPlaster, P.rendzinaSoil, 0.5)); boxes(b, [[6.2, 0.04, -7.2, 1.8, 0.35, 1.2]], P.cisternPlaster);
    b.loose(() => { b.cyl(0.45, 0.1, stone, { at: [-10.6, 0.65, -11.6], segs: 10 }); b.cyl(0.1, 0.6, P.cedarBeam, { at: [-10.6, 0.05, -11.6], segs: 6 }); });
    new Bag().turn(KX, KZ, [[1.35, 0], [1.3, 1.5], [1.1, 2.1], [0.6, 2.55], [0.32, 2.6], [0.3, 2.4]], 14).put(b, mix(P.redBrickInfill, P.mudBrickCanaan, 0.4)); b.cyl(0.3, 0.04, DARK, { at: [KX, 2.42, KZ], segs: 10, ...STILL });
    boxes(b, [[KX - 1.6, 0.05, KZ, 1.0, 1.05, 1.1]], P.mudBrickCanaan); panes(b, [[[KX - 2.1, 0.05, KZ], 0.65, 0.7]], '-x', DARK, STILL); panes(b, [[[KX - 2.1, 0.05, KZ], 0.45, 0.4]], '-x', EMBER, { out: 0.09, glow: true, jitter: false }); b.light([KX - 3.1, 0.05, KZ], 3.4, 0xff9a4a);
    smoke(b, [KX, 2.6, KZ], 0.45, 0xa8a49b, 4, 0.18, 0.1); heap(b, 12.0, -13.4, 1.2, 0.8, pale); heap(b, 12.2, -8.0, 0.9, 0.7, P.oakSilver);
    donkey(b, [10.6, 0.05, 8.6], -1.3, { panniers: true });
    // lamps under the arches
    boxes(b, [-5, 0, 5].map((x) => [x, 2.75, Z - 1.4, 0.2, 0.26, 0.2] as Bx), P.windowLit, STILL); bars(b, [-5, 0, 5].map((x) => [[x, 3, Z - 1.4], [x, ph, Z - 1.4], 0.03] as [V, V, number]), P.iron); for (const x of [-5, 0, 5]) b.light([x, 0.08, Z - 0.6], 3, 0xffb060);

    // ---- solids
    b.sym((s) => { b.collider(0.6, ZF + Z, { at: [s * (X - 0.3), 0, (ZF - Z) / 2] }); b.collider(X - pw / 2, pd, { at: [s * (pw / 4 + X / 2), 0, pz] }); b.collider(1.3, 0.7, { at: [s * 2.5, 0, Z - 0.35] }); b.collider(2.4, 0.6, { at: [s * 2.5, 0, ZF + 0.3] }); });
    b.collider(2 * X, 0.6, { at: [0, 0, -Z + 0.3] }); b.collider(SW - 0.4, 1.7, { at: [SX, 0, SZ - 1.45] }); b.collider(SW - 0.4, 1.7, { at: [SX, 0, SZ + 1.45] }); b.collider(1.3, 1.3, { at: [0.8, 0, -4.4] });
    b.collider(2.7, 2.7, { at: [KX, 0, KZ] }); for (let i = 0; i < 5; i++) b.collider(0.75, 0.5, { at: [px + (i - 2) * 3.25, 0, -10.4] });
  },
};
