import { P, camel, donkey, mix, tint, vineRow, type BuildingDef } from '@ah/kit';
import { Bag, DARK, EMBER, GAZA, STILL, bars, baskets, boxes, grid, ground, heap, poly, pots, smoke, sunk, yard, type Bx, type P2, type V } from './shared';

/*
 * One press of the five at Yavne, about 15 m square: the treading floor (centre FX, FZ) stands 0.95 m up with
 * bins round three sides; in front of it a settling tank and two octagonal vats are sunk in the paving. The
 * jar store runs down the right-hand side, the kiln stands at the back.
 */
const FX = -5.2, FZ = -2.6, F = 9, H = 0.95, FF = FZ + F / 2; // the floor and its front face
const VX = [FX - 3.1, FX + 3.1], VZ = 7.0, VR = 1.75; // the vats
const SX0 = 5.6, SX1 = 13.4, SZ0 = -14.6, SZ1 = 5.4; // the jar store

export const wineFactory: BuildingDef = {
  id: 'wine-factory',
  name: 'Byzantine wine factory',
  style: 'Byzantine industry, Palaestina Prima',
  date: 'about AD 480',
  summary:
    'Wine made for export. The floor where the grapes were trodden is as big as a house and laid with coarse white mosaic, which does not crumble under bare feet; a screw in the middle pressed the skins a second time. The juice cleared in a settling tank and ran into two deep vats, from which it was drawn into long clay jars and carried by camel to the ports of Gaza and Ashkelon. ' +
    'Pilgrims to the holy places spread its fame, and the jars are found all round the Mediterranean and as far as Britain. The trade had shrunk by the end of the seventh century. The Persian and Arab conquests are the usual explanation; some scholars see a decline already in the sixth century, with plague and falling demand.',
  materials: ['limestone', 'white mosaic', 'waterproof plaster', 'timber', 'roof tiles', 'clay jars'],
  modelledOn:
    'The winery at Yavne, 15 km south-west of Ramla, dug for the Israel Antiquities Authority from 2019 and made public in 2021: five presses of about 225 square metres each, with warehouses and kilns between them, able to make some two million litres a year. It is the largest of its age known. One press of the five is shown at full size, with a shorter store and a smaller kiln.',
  revisions: [{ year: 600, note: 'About 600 one of the two vats was lined with a new wall and made smaller. Changes of this kind are common in the presses of the time; the year here is a convention.' }],
  lookFor: [
    { label: 'Treading floor', note: 'Nine metres square, of white stone cubes about 2 cm across. It slopes a little to the front so that the juice runs off.', at: [FX - 2.2, H + 0.3, FZ + 1.6] },
    { label: 'Screw press', note: 'The socket of its post is found in the middle of the floor. The timber screw above it is worked out from the shape of the socket.', at: [FX, 3.1, FZ] },
    { label: 'Collecting vat', note: 'Eight-sided, nearly two metres deep, plastered and floored with mosaic, with steps for whoever had to clean it.', at: [VX[1], 0.25, VZ + 0.4] },
    { label: 'Shell niche', note: 'Two round-headed niches with a fluted shell face the vats. Nothing in the work needs them: they show that the owners were rich.', at: [FX - 1.05, 0.85, FF + 0.12] },
    { label: 'Grape bins', note: 'Plastered boxes on three sides, where each load waited its turn. The weight of the heap pressed out a little of the sweetest juice.', at: [FX + 5.3, 1.35, FZ] },
    { label: 'Gaza jars', note: 'Long jars holding about 25 litres, made to be stowed in ships. They were fired on the spot, and the spoilt ones lie in heaps by the kiln.', at: [SX0 + 0.3, 1.0, -2.6] },
  ],
  build(b) {
    const stone = b.pick([P.mizziLimestone, tint(P.mizziLimestone, -0.025)]), lime = P.limePlasterLevant, cis = P.cisternPlaster, must = 0x8a3440, grape = 0x553049, jar = mix(P.terracotta, P.mudBrickCanaan, 0.3), earth = mix(P.hamraSoil, P.rendzinaSoil, 0.6);
    const open = b.cutaway;
    ground(b, [[-14.8, -16.4], [14.6, -16.4], [14.6, 1.95], [-14.8, 1.95]], earth, 0.05);
    ground(b, [[0.6, 1.9], [14.6, 1.9], [14.6, 16.2], [-14.8, 16.2], [-14.8, 11.2], [0.6, 11.2]], earth, 0.05);
    ground(b, [[-14.8, 1.9], [-11, 1.9], [-11, 11.3], [-14.8, 11.3]], earth, 0.05);

    // ---- paving with the settling tank and the two vats sunk in it
    const oct = (x: number, r: number) => poly(x, VZ, r, 8), tank: P2[] = [[FX - 1.7, 2.75], [FX + 1.7, 2.75], [FX + 1.7, 4.15], [FX - 1.7, 4.15]];
    sunk(b, [[-11, 1.9], [0.6, 1.9], [0.6, 11.3], [-11, 11.3]], [
      { pts: tank, depth: 0.7, wall: cis, liquid: 0.22, liquidColor: must },
      ...VX.map((x) => ({ pts: oct(x, VR), depth: 1.8, wall: cis, floor: P.mosaicWhite, liquid: 1.05, liquidColor: must })),
    ], tint(P.mizziLimestone, 0.03));
    // kerbs, steps down into each vat, channels between the tank and the vats
    const K = new Bag(), S = new Bag();
    for (const x of VX) {
      const a = oct(x, VR + 0.32), c = oct(x, VR);
      for (let i = 0; i < 8; i++) { const j = (i + 1) % 8, u = (p: P2, y: number): V => [p[0], y, p[1]]; K.quad(u(a[i], 0.09), u(a[j], 0.09), u(a[j], 0.24), u(a[i], 0.24)).quad(u(a[i], 0.24), u(a[j], 0.24), u(c[j], 0.24), u(c[i], 0.24)).quad(u(c[j], 0.05), u(c[i], 0.05), u(c[i], 0.24), u(c[j], 0.24)); }
      for (let k = 0; k < 5; k++) S.box(x, -1.8, VZ + VR * 0.92 - 0.2 - k * 0.27, 0.75, 1.8 - (k + 1) * 0.32, 0.28);
    }
    K.box(FX, 0.09, 2.65, 3.8, 0.13, 0.2).box(FX, 0.09, 4.25, 3.8, 0.13, 0.2).box(FX - 1.8, 0.09, 3.45, 0.2, 0.13, 1.6).box(FX + 1.8, 0.09, 3.45, 0.2, 0.13, 1.6);
    K.put(b, tint(stone, 0.05), STILL); S.put(b, tint(cis, 0.05), STILL);
    boxes(b, [...VX.map((x) => [x + (x < FX ? 0.35 : -0.35), 0.1, 4.6, 0.2, 0.02, 1.3] as Bx), ...[-1, 1].map((s) => [FX + s * 2.25, 0.1, 3.95, 1.0, 0.02, 0.2] as Bx)], mix(must, stone, 0.3), STILL);

    // ---- the treading floor on its podium, with a rim; the front wall is higher and carries the spout and niches
    const wall = { manner: 'block' as const, course: 0.32, stones: 90, jitter: false };
    b.ashlar(F + 0.8, H, F + 0.8, stone, { at: [FX, 0, FZ - 0.0], ...wall, only: ['+z'] });
    b.mosaicFloor(F, F, { at: [FX, H, FZ], field: 'grid', ground: P.mosaicWhite, borders: ['line'], colors: [tint(P.mosaicWhite, -0.05), tint(P.mosaicWhite, -0.035)], lift: 0.03 });
    boxes(b, [[FX, H, FZ + F / 2 + 0.2, F + 0.8, 0.32, 0.4], [FX, H, FZ - F / 2 - 0.2, F + 0.8, 0.32, 0.4], [FX - F / 2 - 0.2, H, FZ, 0.4, 0.32, F], [FX + F / 2 + 0.2, H, FZ, 0.4, 0.32, F]], lime, STILL);
    const face = FF + 0.4;
    // the frame of the niches: a low panel of finer stone with two shells and the spout between them
    b.box(3.7, 1.75, 0.35, P.melekeLimestone, { at: [FX, 0.09, face + 0.17], jitter: false }); b.box(3.95, 0.14, 0.5, P.melekeLimestone, { at: [FX, 1.84, face + 0.17], jitter: false });
    for (const s of [-1, 1]) {
      b.panel(0.85, 1.2, tint(stone, -0.16), { at: [FX + s * 1.05, 0.42, face + 0.345], facing: '+z', shape: 'round', depth: 0.02, ...STILL });
      const R = new Bag(), cx = FX + s * 1.05, cy = 0.42 + 1.2 - 0.425, z = face + 0.385;
      for (let i = 0; i < 7; i++) { const a0 = Math.PI * ((i + 0.12) / 7), a1 = Math.PI * ((i + 0.88) / 7); R.tri([cx, cy - 0.08, z], [cx + Math.cos(a0) * 0.4, cy + Math.sin(a0) * 0.4, z], [cx + Math.cos(a1) * 0.4, cy + Math.sin(a1) * 0.4, z]); }
      R.put(b, P.melekeLimestone, STILL);
    }
    boxes(b, [[FX, 0.78, face + 0.5, 0.36, 0.14, 0.6]], tint(stone, 0.06), STILL); boxes(b, [[FX, -0.2, face + 0.78, 0.15, 1.13, 0.04], [FX, 0.92, face + 0.55, 0.15, 0.02, 0.5]], tint(must, 0.05), STILL);
    // steps up to the floor at the right of the vats
    b.stairs(1.2, H + 0.3, 1.5, 5, tint(stone, 0.02), { at: [FX + 3.9, 0.05, face + 0.75] });

    // ---- the screw on its base, and the trodden skins stacked under it
    b.screwPress({ at: [FX, H + 0.03, FZ], stone: tint(stone, 0.04) });
    heap(b, FX - 2.7, FZ - 2.2, 1.5, 0.38, grape, { y: H + 0.03, n: 11, sx: 1.2 }); heap(b, FX + 2.6, FZ - 2.8, 1.1, 0.28, tint(grape, 0.06), { y: H + 0.03 });

    // ---- bins on three sides, plastered, some heaped with grapes
    const B = new Bag(), I = new Bag(), BH = 1.25, half = F / 2 + 0.4, heaps: [number, number, number][] = [];
    const bin = (cx: number, cz: number, w: number, d: number, k: number) => {
      B.box(cx - w / 2 + 0.1, 0.05, cz, 0.2, BH, d).box(cx + w / 2 - 0.1, 0.05, cz, 0.2, BH, d).box(cx, 0.05, cz - d / 2 + 0.1, w - 0.4, BH, 0.2).box(cx, 0.05, cz + d / 2 - 0.1, w - 0.4, BH, 0.2);
      I.box(cx, 0.05, cz, w - 0.4, 0.62, d - 0.4); if (k % 4 !== 3) heaps.push([cx, cz, k]);
    };
    for (let i = 0; i < 5; i++) for (const s of [-1, 1]) bin(FX + s * (half + 0.75), FZ - half + 0.98 + i * 1.96, 1.5, 1.96, i + (s > 0 ? 2 : 0));
    for (let i = 0; i < 5; i++) bin(FX - half + 0.98 + i * 1.96, FZ - half - 0.75, 1.96, 1.5, i + 1);
    B.put(b, stone); I.put(b, lime);
    for (const [x, z, k] of heaps) heap(b, x, z, 0.62, 0.42, k % 3 ? grape : 0x8d9a55, { y: 0.66, n: 6 });

    // ---- the jar store: a long tiled shed, open to the yard between piers; the jars lie in ranks
    const sw = SX1 - SX0, sd = SZ1 - SZ0, sx = (SX0 + SX1) / 2, sz = (SZ0 + SZ1) / 2, sh = 3.6, tw = 0.6;
    const mas = { manner: 'block' as const, course: 0.45, stones: 70, jitter: false };
    b.ashlar(tw, sh, sd, stone, { at: [SX1 - tw / 2, 0, sz], ...mas, only: ['+x'], openings: [-7, -2.4, 2.4, 7].map((x) => ({ side: '+x' as const, x, sill: 2.2, w: 0.6, h: 0.8, color: DARK })) });
    b.ashlar(sw - tw, sh, tw, stone, { at: [sx - tw / 2, 0, SZ0 + tw / 2], ...mas, only: ['-z'], openings: [{ side: '-z', sill: 2.2, w: 0.6, h: 0.8, color: DARK }] });
    b.ashlar(sw - tw, sh, tw, stone, { at: [sx - tw / 2, 0, SZ1 - tw / 2], ...mas, only: ['+z'], openings: [{ w: 1.7, h: 2.5, shape: 'round', color: DARK }], seed: 2 });
    b.archWall(sd - 2 * tw, sh, tw, stone, { at: [SX0 + tw / 2, 0, sz], facing: '-x', openings: 5, openW: 2.7, openH: 2.95, shape: 'round', jitter: false });
    const rise = 1.75, tile = P.romanTile;
    const roof = (z0: number, z1: number) => b.gable(sw, z1 - z0, rise, tile, { at: [sx, sh, (z0 + z1) / 2], ridge: 'z', wall: stone, overhang: 0.35, thick: 0.14 });
    if (!open) { roof(SZ0, SZ1); const Rb = new Bag(); for (let i = 1; i < 14; i++) for (const s of [-1, 1]) { const z = SZ0 - 0.3 + ((sd + 0.6) * i) / 14; Rb.bar([sx + s * (sw / 2 + 0.33), sh + 0.02, z], [sx, sh + rise + 0.2, z], 0.16, 0.1); } Rb.put(b, tint(tile, -0.07)); }
    else {
      // opened: the trusses only
      const L: [V, V, number][] = []; for (let i = 0; i < 6; i++) { const z = SZ0 + 0.4 + (i * (sd - 0.8)) / 5; L.push([[SX0, sh, z], [sx, sh + rise, z], 0.2], [[SX1, sh, z], [sx, sh + rise, z], 0.2], [[SX0, sh, z], [SX1, sh, z], 0.2]); }
      L.push([[sx, sh + rise, SZ0], [sx, sh + rise, SZ1], 0.2]); bars(b, L, P.cedarBeam);
    }
    const lying = (x: number, y: number, z: number, J: Bag, dir: 1 | -1) => { const pr: P2[] = [[0.04, 0], [0.15, 0.25], [0.15, 0.75], [0.08, 0.9]], q = (r: number, h: number, i: number): V => [x + dir * h, y + 0.15 + Math.cos((i / 6) * 6.283) * r, z + Math.sin((i / 6) * 6.283) * r]; for (let k = 0; k < 3; k++) for (let i = 0; i < 6; i++) J.quad(q(pr[k][0], pr[k][1], i), q(pr[k][0], pr[k][1], i + 1), q(pr[k + 1][0], pr[k + 1][1], i + 1), q(pr[k + 1][0], pr[k + 1][1], i)); };
    // a pile in each arch, two high
    const J = new Bag();
    for (let a = 0; a < 5; a++) { if (a === 2) continue; const z = sz + (a - 2) * ((sd - 2 * tw) / 5); for (let r = 0; r < 2; r++) for (let i = 0; i < 5 - r; i++) lying(SX0 + 1.75, 0.06 + r * 0.26, z + (i - (4 - r) / 2) * 0.32, J, -1); }
    b.loose(() => { J.put(b, jar); });
    if (open) pots(b, [...grid(10.4, 12.2, 5, SZ0 + 1.2, SZ1 - 1.4, 7, 0.06, 0.04)], [[0.06, 0], [0.16, 0.3], [0.09, 0.82], [0, 0.82]], tint(jar, 0.03), { n: 5 });

    // ---- the kiln at the back, its stoke hole, a heap of wasters, jars drying
    const kx = -10.8, kz = -13.0;
    new Bag().turn(kx, kz, [[1.9, 0], [1.85, 1.4], [1.6, 2.1], [0.95, 2.6], [0.4, 2.7], [0.36, 2.45]], 14).put(b, mix(P.mudBrickCanaan, P.redBrickInfill, 0.35));
    b.box(1.4, 1.1, 1.1, P.mudBrickCanaan, { at: [kx + 1.95, 0.05, kz] }); b.panel(0.7, 0.75, DARK, { at: [kx + 2.65, 0.05, kz], facing: '+x', shape: 'round', ...STILL }); b.panel(0.5, 0.4, EMBER, { at: [kx + 2.68, 0.05, kz], facing: '+x', shape: 'round', glow: true, ...STILL }); b.light([kx + 3.8, 0.05, kz], 3.6, 0xff9a4a);
    smoke(b, [kx, 2.7, kz], 0.55, 0xa8a49b, 4, 0.16, 0.1);
    heap(b, -4.2, -13.6, 1.9, 0.85, tint(jar, -0.08), { sx: 1.4, n: 11 }); pots(b, [[-3, 0.35, -12.6], [-5.6, 0.4, -13], [-4.6, 0.7, -13.9]], GAZA, jar, { n: 6 });
    pots(b, grid(0.6, 4.0, 7, -14.5, -12.6, 3, 0.05), [[0.06, 0], [0.15, 0.3], [0.09, 0.82], [0, 0.82]], tint(jar, 0.05), { n: 5 });

    // ---- the front yard: loads of grapes coming in, jars going out
    yard(b, [-14.8, 14.6, -16.4, 16.2], 1.7, 0.5, stone, [['+z', 4.2, 4.4]]);
    baskets(b, [[2.4, 0.05, 3.2], [3.1, 0.05, 2.6], [2.9, 0.05, 3.9], [-12.6, 0.05, 3.6], [-13, 0.05, 2.8]], grape, 0.4);
    pots(b, [...grid(8.4, 11.6, 6, 7.4, 8.1, 2, 0.05)], GAZA, jar, { n: 6 });
    camel(b, [7.6, 0.05, 11.6], -0.5, { kneeling: true, load: jar }); camel(b, [11.4, 0.05, 12.0], -0.3, { load: jar }); donkey(b, [2.6, 0.05, 6.6], 2.9, { panniers: grape });
    for (const z of [12.9, 14.6]) vineRow(b, 11, [-8.2, 0.05, z], 0, { trellis: true });
    // lamps by the vats and in the store
    boxes(b, [[FX, 1.98, face + 0.17, 0.2, 0.2, 0.2], [SX0 - 0.02, 2.3, sz + 1.95, 0.16, 0.22, 0.16]], P.windowLit, STILL); b.light([FX, 0.09, face + 1.2], 4, 0xffb060); b.light([SX0 - 1, 0.05, sz + 1.95], 3, 0xffb060);

    // ---- about 600: the left-hand vat relined and made smaller
    if (b.since(600)) {
      const A = oct(VX[0], VR), C = oct(VX[0], 1.05), R = new Bag(), u = (p: P2, y: number): V => [p[0], y, p[1]];
      for (let i = 0; i < 8; i++) { const j = (i + 1) % 8; R.quad(u(A[i], 0.2), u(A[j], 0.2), u(C[j], 0.2), u(C[i], 0.2)).quad(u(C[i], -1.1), u(C[j], -1.1), u(C[j], 0.2), u(C[i], 0.2)); }
      R.put(b, tint(cis, 0.09), STILL);
    }

    // ---- solids
    b.collider(F + 3.8, F + 2.3, { at: [FX, 0, FZ - 0.75] }); b.collider(3.8, 1, { at: [FX, 0, face + 0.3] });
    for (const x of VX) b.collider(3.4, 3.4, { at: [x, 0, VZ] }); b.collider(3.8, 1.8, { at: [FX, 0, 3.45] });
    b.collider(tw, sd, { at: [SX1 - tw / 2, 0, sz] }); b.collider(sw, tw, { at: [sx, 0, SZ0 + tw / 2] }); b.collider(sw, tw, { at: [sx, 0, SZ1 - tw / 2] });
    for (let i = 0; i < 6; i++) b.collider(1.1, 1.1, { at: [SX0 + tw / 2, 0, sz + (i - 2.5) * ((sd - 2 * tw) / 5)] }); b.collider(4, 4, { at: [kx, 0, kz] });
  },
};
