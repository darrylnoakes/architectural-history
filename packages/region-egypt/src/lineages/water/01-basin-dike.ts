import { P, acacia, datePalm, donkey, mix, nileBoat, tint, type BuildingDef } from '@ah/kit';
import { Bag, WATER, bank, basket, boxes, canal, digRect, floor, hash, hoe, patch, reeds, rows, sheet, type Bx, type V, type XZ } from './shared';

/*
 * Dug: the canal (2.3 m, x -14 to 14, z -13.8 to -7.6), the ditch through the cut (0.9 m, x 6 to 10, z -10 to 1.6)
 * and the pit well (2.4 m under x -13 to -7.4, z 6 to 11.6). Water at -1.2; in the ditch at -0.5, running out.
 */
const CUT = 8, DZ = -4.6;
const WELL: [number, number] = [-10.2, 8.8];

export const basinDike: BuildingDef = {
  id: 'basin-dike',
  name: 'Flood basin, dike and cut',
  style: 'Basin irrigation',
  date: 'c. 2900 BC',
  summary:
    'The river does the work. From about August to October the Nile stands above its banks, and the plain is divided by earth dikes into basins, each a great shallow dish. At the height of the flood men cut the dike, fill the basin and close the cut again. ' +
    'The water stands on the field for some six weeks, soaks it and drops its silt; then it is let back into the falling river, and barley is sown in the mud. ' +
    'One flood gives one crop, and no machine lifts water yet: a garden or a house is supplied by jar from a pit well. This way of farming went on beside every later device in the lineage, and ended only when the High Dam began to hold back the flood in 1964.',
  materials: ['river mud and clay', 'mud brick', 'reeds and stakes', 'wattle'],
  modelledOn:
    'A general reconstruction of one corner of a basin, which in life covered hundreds or thousands of hectares. The mace head of King Scorpion from Hierakonpolis (about 3100 BC) shows a ruler with a hoe beside a channel, the oldest picture of such work, though its meaning is debated. How early the plain was divided by dikes is debated too: the flood also filled and drained natural hollows by itself, and the first works were probably small and local. The section of the dike follows basins surveyed in the nineteenth century; the brick cheeks of the cut are a suggestion.',
  lookFor: [
    { label: 'Dike', note: 'A bank of earth 2 m high, mended every year after the flood. For part of the year its crest is the only dry road across the plain.', at: [-4, 2.15, -4.6] },
    { label: 'Cut', note: 'A gap in the dike between two cheeks of mud brick. It is stopped with stakes, bundles of reed and clay, and opened by hand.', at: [8, 1.2, -5.2] },
    { label: 'Silt', note: 'The basin on this side has just been drained. A film of new black mud, worth more than any manure, lies on it with the last pools.', at: [7.5, 0.15, 6.5] },
    { label: 'Barley', note: 'The basin beside it was drained first and is already green. It will be reaped in spring without another watering.', at: [-5, 0.6, 3.5] },
    { label: 'Pit well', note: 'A hole dug down to the water that lies under the whole valley, its side held up by woven branches. Water is drawn from it by hand.', at: [-10.2, 0.5, 8.8] },
  ],
  build(b) {
    const earth = mix(P.nileMud, P.mudBrickEgypt, 0.45), silt = P.floodSilt;
    canal(b);
    digRect(b, [CUT - 2, CUT + 2, -10, 1.6], 0.9);
    digRect(b, [WELL[0] - 2.8, WELL[0] + 2.8, WELL[1] - 2.8, WELL[1] + 2.8], 2.4);

    // ---- the big dike, with the cut in it, and the small banks that part the basins
    bank(b, [[-14, DZ + 0.3], [-6, DZ - 0.1], [CUT - 1.35, DZ]], 5.6, 2.0, 2.0, earth, { path: tint(P.mudBrickPale, -0.03), cap: 0.15 });
    bank(b, [[CUT + 1.35, DZ], [14, DZ + 0.2]], 5.6, 2.0, 2.0, earth, { path: tint(P.mudBrickPale, -0.03), cap: 0.15 });
    bank(b, [[2.2, -2.6], [2.5, 5], [2.0, 13.4]], 2.0, 0.6, 0.85, tint(earth, 0.02), { rough: 0.2 });
    bank(b, [[-14, 13.2], [2, 13.1], [14, 13.3]], 1.5, 0.5, 0.6, tint(earth, 0.02), { rough: 0.2 });
    b.deck(20, 2, 2, { at: [-3.6, 0, DZ] });
    b.deck(4.4, 2, 2, { at: [11.7, 0, DZ] });
    b.collider(20.6, 4, { at: [-3.7, 0, DZ] });
    b.collider(4.6, 4, { at: [11.7, 0, DZ] });

    // ---- the cut: cheeks of mud brick going down to the bed of the ditch, stakes, reeds, clay
    b.solid(() => {
      for (const s of [1, -1] as const) {
        const x = CUT + s * 1.55;
        b.box(0.65, 2.95, 4.4, P.mudBrickEgypt, { at: [x, -0.95, DZ], jitter: false });
        boxes(b, [[x + s * 0.75, -0.6, DZ - 2.0, 1.6, 1.7, 0.45], [x + s * 0.75, -0.6, DZ + 2.0, 1.6, 1.7, 0.45]], tint(P.mudBrickEgypt, -0.03), { jitter: false });
        b.box(0.85, 0.12, 4.6, P.mudBrickPale, { at: [x, 2.0, DZ], jitter: false });
      }
    });
    // half taken down: the last of the water runs out between the reeds
    const st: Bx[] = [];
    for (let i = 0; i < 6; i++) st.push([CUT - 1.05 + i * 0.42, -0.9, DZ - 0.6, 0.1, 2.35 + hash(i, 3) * 0.5, 0.1]);
    boxes(b, st, P.palmLog, { jitter: false });
    boxes(b, [[CUT, 0.75, DZ - 0.72, 2.4, 0.1, 0.12]], P.palmLog, { jitter: false });
    for (const [y, x0, x1] of [[-0.85, -1.2, -0.25], [-0.45, -1.2, -0.3], [-0.05, -1.2, -0.25], [0.35, -1.2, -0.45], [-0.85, 0.5, 1.2], [-0.45, 0.55, 1.2]] as const)
      b.log(0.21, x1 - x0, P.reedMat, { at: [CUT + (x0 + x1) / 2, y, DZ - 0.32], segs: 6 });
    b.blob(0.75, earth, { at: [CUT - 0.8, -0.75, DZ + 0.35], stretch: [0.9, 1, 1], detail: 0, jitter: false });
    b.blob(0.6, earth, { at: [CUT + 0.95, -0.8, DZ + 0.35], stretch: [0.8, 0.9, 1], detail: 0, jitter: false });
    sheet(b, [CUT - 0.75, CUT + 0.75, -8.2, 0.7], -0.5);
    const F = new Bag();
    F.quad([CUT - 0.75, -0.5, -8.2], [CUT + 0.75, -0.5, -8.2], [CUT + 0.9, WATER - 0.02, -9.1], [CUT - 0.9, WATER - 0.02, -9.1]);
    // the ditch's muddy sides, laid just over the ground's own slope
    const D = new Bag(), za = -7.4, zb = 1.85;
    for (const u of [1, -1]) {
      const x = (q: number) => CUT + u * q;
      D.quad([x(2.35), 0.06, za], [x(2.35), 0.06, zb], [x(0.5), -0.66, zb - 1.5], [x(0.5), -0.66, za]);
      D.quad([x(2.35), 0.06, zb], [x(0), 0.06, zb], [x(0), -0.66, zb - 1.5], [x(0.5), -0.66, zb - 1.5]);
    }
    D.put(b, tint(silt, 0.03), { jitter: false });
    F.put(b, tint(P.nileWater, 0.12), { mat: 'glass', jitter: false });

    const pool = mix(P.nileWater, P.nileFlood, 0.35);
    // ---- the drained basin: black silt, drying at the edges, and pools
    const mud = (list: XZ[], y: number, c: number, wet = false) => {
      b.extrude(list.map(([x, z]) => [x, -z] as XZ), 0.02, c, { at: [0, y, 0], rot: [-Math.PI / 2, 0, 0], mat: wet ? 'glass' : 'matte', jitter: false });
    };
    mud([[2.4, 1.7], [14, 1.7], [14, 12.8], [2.2, 12.8]], 0.03, silt);
    mud([[2.2, -2.3], [5.9, -2.3], [5.9, 1.72], [2.2, 1.72]], 0.03, silt);
    mud([[10.1, -2.3], [14, -2.3], [14, 1.72], [10.1, 1.72]], 0.03, silt);
    mud([[6.4, 2.6], [9.6, 2.2], [11.2, 3.6], [10.4, 5.4], [8.2, 5.2], [6.8, 6.4], [5.6, 4.6]], 0.055, pool, true);
    mud([[9.2, 8.2], [12.2, 7.6], [13.2, 9.2], [11.6, 10.6], [9.4, 10.2]], 0.055, pool, true);
    mud([[4.2, 8.8], [6.2, 8.6], [6.6, 10.4], [5.0, 11.2]], 0.055, pool, true);
    // the thread of water that drains them
    mud([[7.5, 0.4], [8.5, 0.4], [8.7, 2.7], [7.7, 2.8]], 0.05, pool, true);
    // a few furrows already scratched with the hoe
    const H = new Bag();
    for (let i = 0; i < 5; i++) H.box([4.6, 0.03, -1.1 + i * 0.62, 2.2, 0.14, 0.22]);
    H.put(b, tint(silt, 0.07), { jitter: false });

    // ---- the green basin
    patch(b, [-14, 2.2, -2.3, 5.9], 0.05, tint(silt, 0.08));
    patch(b, [-7.3, 2.1, 5.9, 12.8], 0.05, tint(silt, 0.08));
    const crop = mix(mix(P.caneGreen, P.berseemGreen, 0.3), P.olive, 0.4);
    rows(b, [-13.8, 1.0, -1.4, 5.8], 9, 0.55, crop, { seg: 2.1 });
    rows(b, [-7.0, 0.8, 6.0, 12.3], 8, 0.55, tint(crop, 0.02), { seg: 1.95 });

    // ---- the pit well: a trodden apron, wattle round the shaft, water far down
    const [wx, wz] = WELL;
    floor(b, [wx - 3.0, wx + 2.8, wz - 2.9, wz + 3.6], 0.1, 0.3, tint(P.mudBrickPale, -0.06), [], [[wx, wz, 0.95]]);
    b.lathe([[0.98, -2.3], [0.93, 0.05], [1.0, 0.42], [0.86, 0.42], [0.82, 0]], P.wattle, { at: [wx, 0, wz], segs: 12, jitter: false });
    boxes(b, Array.from({ length: 10 }, (_, i) => [wx + Math.sin((i / 10) * 6.283) * 0.95, 0, wz + Math.cos((i / 10) * 6.283) * 0.95, 0.09, 0.62 + hash(i, 7) * 0.15, 0.09] as Bx), P.palmLog, { jitter: false });
    b.cyl(0.9, 0.04, P.nileWater, { at: [wx, WATER - 0.04, wz], segs: 12, mat: 'glass', jitter: false });
    // jars, baskets and hoes; a mat on four posts for shade
    b.loose(() => {
      for (const [x, z, r] of [[-8.6, 9.6, 0.24], [-8.2, 9.0, 0.2]] as const) b.lathe([[0.02, 0], [r, r * 1.5], [r * 0.8, r * 2.4], [r * 0.5, r * 2.7]], tint(P.reliefRed, 0.04), { at: [x, 0.1, z], segs: 7, jitter: false });
    });
    b.loose(() => {
      boxes(b, [[-12.9, 0, 10.6], [-10.6, 0, 10.6], [-12.9, 0, 12.2], [-10.6, 0, 12.2]].map(([x, , z]) => [x, 0, z, 0.1, 1.95, 0.1] as Bx), P.palmLog, { jitter: false });
      b.box(2.9, 0.1, 2.2, P.reedMat, { at: [-11.75, 1.92, 11.4], rot: [0.06, 0, 0.03] });
      b.box(1.5, 0.04, 0.9, tint(P.reedMat, -0.06), { at: [-11.7, 0.1, 11.4] });
    });
    const tools: [V, number | undefined][] = [[[5.6, 2.02, -4.2], silt], [[5.0, 2.02, -4.9], undefined], [[10.5, 2.02, -4.3], silt]];
    for (const [at, load] of tools) basket(b, 0.32, at, P.reedMat, load);
    hoe(b, [10.9, 2.0, -5.0], 0.8);
    hoe(b, [3.9, 0.1, 2.2], -0.6);
    b.blob(0.8, earth, { at: [11.9, 2.0, -5.0], stretch: [1.2, 0.6, 0.9], detail: 0, jitter: false });

    // ---- the living things
    donkey(b, [-2.2, 2.0, -4.6], Math.PI / 2, { panniers: true });
    nileBoat(b, 'papyrus', [-6.6, WATER, -10.4], Math.PI / 2 + 0.06);
    datePalm(b, 8.5, [-11.3, 0, 6.2], { seed: 2 });
    acacia(b, 5.5, [12.4, 0, -1.2], { seed: 4 });
    for (const [x, z] of [[-12.4, -8.9], [-1.2, -8.8], [2.6, -8.9], [12.2, -8.8], [-9.6, -12.6], [4.8, -12.5], [10.6, -12.6]] as const) reeds(b, x, z, 9);
  },
};
