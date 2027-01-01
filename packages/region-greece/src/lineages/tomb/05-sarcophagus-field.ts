import { P, donkey, mix, tint, type BuildingDef } from '@ah/kit';
import { Bag, EARTH, boxes, cypresses, hash, heap, paintedJar, pots, scrub, slabBox, stones } from './shared';

/* One trench, x = -4.6 to 4.6, z = -3.2 to 2.8, 1.5 m deep, is open in the cutaway: seven coffins in two rows. Coffins lie along X. */
const Y = -1.5, TX = 9.2, TZ = 6, CZ = -0.2;
type Row = { x: number; z: number; l: number; lid: 'on' | 'gable' | 'off' };
const COFFINS: Row[] = [
  { x: -3.3, z: 1.55, l: 1.7, lid: 'on' }, { x: -0.7, z: 1.45, l: 1.6, lid: 'off' }, { x: 1.75, z: 1.6, l: 1.5, lid: 'on' }, { x: 3.7, z: 1.5, l: 0.9, lid: 'on' },
  { x: -3.2, z: -1.7, l: 1.6, lid: 'gable' }, { x: -0.6, z: -1.8, l: 1.75, lid: 'on' }, { x: 2.0, z: -1.7, l: 1.6, lid: 'on' },
];

function coffin(S: Bag, L: Bag, x: number, y: number, z: number, l: number, lid: Row['lid'], r = 0): void {
  const w = 0.78, h = 0.62;
  if (lid === 'off') { slabBox(S, [x, y, z], l, w, h, 0.1, r); S.box([x, y, z, l - 0.1, 0.09, w - 0.1], r); return; }
  S.box([x, y, z, l, h, w], r);
  L.box([x, y + h, z, l + 0.1, 0.15, w + 0.1], r);
  if (lid === 'gable') L.box([x, y + h + 0.15, z, l + 0.1, 0.09, w * 0.55], r);
}

export const sarcophagusField: BuildingDef = {
  id: 'sarcophagus-field',
  name: 'Cemetery outside the walls',
  style: 'Archaic and Classical Greek',
  date: 'about 700 to 146 BC',
  summary:
    'The city buried its dead beside the roads outside its walls. At Corinth the usual coffin from about 700 BC was a trough cut from a single block of the local soft limestone, with a slab for a lid, set about a metre down. The early ones are short, because the body lay with its knees bent. After about 550 BC the dead were laid out straight. ' +
    'Inside and beside it went a few small pots, later sometimes a strigil, the metal scraper used after exercise, and very rarely a mirror. Above ground there was little to see: a plain post or block, and no carved figures of the kind that Athens put up. ' +
    'The same men who cut these troughs from about 900 BC may have been the first in Greece since the Bronze Age to handle large squared stones, two centuries before the first temple.',
  materials: ['blocks of poros limestone', 'white stucco', 'roof tiles for the plainer graves', 'fired clay'],
  modelledOn:
    'The North Cemetery of Corinth, found in 1915 and dug by Theodore Leslie Shear and Josephine Platner in 1928 to 1930: 530 graves, from the Middle Bronze Age to Roman times but with none of the Mycenaean age, published by Carl Blegen, Hazel Palmer and Rodney Young in 1964. The rows here are straighter than the real ones, and the trees are assumed.',
  revisions: [
    { year: -410, note: 'Cheaper graves stand among the coffins: a body in a plain pit under a tent of roof tiles. From about 425 to 400 BC they outnumber new coffins. Square stone posts mark some of the newer ones.' },
  ],
  lookFor: [
    { label: 'Stone coffins (sarcophagi)', note: 'Each is one hollowed block of soft limestone, weighing about a tonne. Many were coated inside with white stucco.', at: [-0.6, -0.8, -1.6] },
    { label: 'Open coffin', note: 'It was cut to the length of the person, here with the knees bent, and with room for one or two small pots.', at: [-0.7, -0.9, 1.45] },
    { label: 'Plain markers', note: 'Short posts and blocks of stone, seldom knee-high. Very few have been found in place.', at: [-3.2, 0.45, 5.2] },
    { label: 'Coffins from the quarry', note: 'New troughs came by cart or sledge with the inside already hollowed, to save weight.', at: [6.8, 0.8, 7.6] },
    { label: 'Offerings', note: 'Small jugs, cups and oil flasks were laid by the coffin, outside as well as in.', at: [0.6, -1.2, 0.6] },
  ],
  build(b) {
    const cut = b.cutaway, late = b.since(-410), c = P.porosStone, soil = tint(EARTH, 0.03);
    b.cutPits([{ x: 0, z: CZ, w: TX, d: TZ, depth: -Y, color: tint(EARTH, -0.05), closed: !cut, steps: cut ? { side: '-x', w: 0.9, at: 0 } : undefined }], { margin: 2, paving: soil, lift: 0.05, seed: 6 });
    const S = new Bag(), L = new Bag(), H = new Bag(), M = new Bag(), Q = new Bag();
    if (cut) for (const k of COFFINS) coffin(S, L, k.x, Y, k.z, k.l, k.lid);
    else for (const k of COFFINS) { heap(H, k.x, k.z, k.l + 0.5, 1.2, 0.2 + 0.06 * hash(k.x, 1), 0.04); }
    // lid of the open one, leaning on the side of the trench
    if (cut) b.box(1.7, 0.14, 0.88, tint(c, 0.03), { at: [-0.7, Y + 0.12, 2.5], rot: [-1.15, 0, 0] });
    // ---- the rows outside the trench, always closed
    for (const [x, z] of [[-6.8, 5.8], [-3.2, 6.0], [0.2, 5.8], [3.4, 6.1], [-6.9, -5.9], [-3.6, -6.1], [-0.2, -5.9], [3.4, -6.0], [6.9, -5.9], [-7.6, -2.2], [-7.7, 1.8], [7.6, 1.2]] as const) {
      heap(H, x, z, 2.1, 1.15, 0.2 + 0.08 * hash(x, z), (hash(z, x) - 0.5) * 0.2);
      const kind = Math.floor(hash(x, z + 3) * 3), mx = x + 0.1, mz = z - 0.75;
      if (kind === 0) M.box([mx, 0, mz, 0.34, 0.5, 0.3], 0.1);
      else if (kind === 1) M.turn([[0.16, 0], [0.14, 0.45], [0, 0.45]], 8, [mx, 0, mz]);
      else { M.box([mx, 0, mz, 0.6, 0.16, 0.5]); M.box([mx, 0.16, mz, 0.42, 0.42, 0.18]); }
    }
    H.put(b, tint(EARTH, -0.02));
    b.lasting(() => { M.put(b, tint(c, 0.02)); });
    // ---- two troughs waiting, one still on its sledge
    coffin(S, L, 6.8, 0.3, 7.6, 1.7, 'off', 0.15);
    coffin(S, L, 9.2, 0, 6.6, 1.6, 'on', 1.4);
    S.put(b, c);
    L.put(b, tint(c, 0.04));
    for (const s of [1, -1]) b.beam([5.6, 0.14, 7.75 + s * 0.3], [8.2, 0.14, 7.4 + s * 0.3], 0.16, 0.18, P.oak);
    boxes(b, [[6.2, 0.2, 7.68, 0.14, 0.1, 0.95], [7.4, 0.2, 7.52, 0.14, 0.1, 0.95]], tint(P.oak, 0.05));
    donkey(b, [10.0, 0, 9.4], -0.6);
    if (cut) {
      pots(b, [['jug', 0.75, [0.55, Y, 0.75]], ['bowl', 0.7, [0.85, Y, 0.7]], ['flask', 1, [0.3, Y, 0.7]], ['jug', 0.7, [-3.9, Y, 0.75]], ['bowl', 0.7, [-3.6, Y, 0.7]], ['flask', 1, [2.0, Y, 0.85]], ['jug', 0.8, [0.7, Y, -1.5]], ['flask', 0.9, [-1.2, Y + 0.09, 1.55]], ['bowl', 0.5, [-0.2, Y + 0.09, 1.5]]], tint(P.corinthTile, 0.02));
      paintedJar(b, [-1.9, Y, -1.8], 0.5, [[0.2, 0.26], [0.44, 0.6]], { paint: P.reliefRed });
      paintedJar(b, [0.75, Y, -2.0], 0.44, [[0.3, 0.5], [0.86, 0.96]]);
    } else pots(b, [['jug', 0.75, [-2.6, 0, 5.2]], ['bowl', 0.7, [4.0, 0, 5.3]]], tint(P.corinthTile, 0.02));
    // ---- a tile grave among the coffins, and newer posts
    if (late) {
      const T = new Bag();
      const tent = (x: number, y: number, z: number, l: number) => {
        const n = 3, d = l / n;
        for (let i = 0; i < n; i++) for (const s of [1, -1]) { const a = x - l / 2 + i * d + 0.02, e = a + d - 0.04; T.quad([a, y, z + s * 0.36], [e, y, z + s * 0.36], [e, y + 0.52, z], [a, y + 0.52, z]); }
        for (const e of [1, -1]) T.tri([x + (e * l) / 2, y, z + 0.34], [x + (e * l) / 2, y, z - 0.34], [x + (e * l) / 2, y + 0.5, z]);
        Q.box([x, y + 0.48, z, l, 0.08, 0.18]);
      };
      if (cut) { tent(1.0, Y, 0.0, 1.9); tent(3.9, Y, -1.5, 1.6); }
      tent(-7.6, 0, -9.3, 1.8); // one not yet covered with earth
      T.put(b, tint(P.terracotta, 0.04), { jitter: false });
      Q.put(b, P.corinthTile, { jitter: false });
      boxes(b, [[-5.2, 0, 5.0, 0.4, 0.1, 0.4], [-5.2, 0.1, 5.0, 0.26, 0.95, 0.26], [5.4, 0, -6.6, 0.4, 0.1, 0.4], [5.4, 0.1, -6.6, 0.26, 0.85, 0.26]], tint(P.porosStone, 0.06), { jitter: false });
    }
    // ---- the edge of the road, and trees
    b.box(23, 0.05, 1.8, mix(P.wadiGravel, EARTH, 0.3), { at: [0, 0, 10.9], jitter: false });
    cypresses(b, [[-9.8, 7.6, 7.6], [-9.9, -7.4, 8.2], [9.8, -8.4, 7.4], [-3.4, -9.8, 6.8]]);
    scrub(b, [[-10, 2.6, 0.4], [6.6, -9.4, 0.45], [-2.4, -9.6, 0.4], [9.6, -3.4, 0.4], [1.6, 8.6, 0.3]]);
    stones(b, [[-9.4, -2.6, 0.45], [8.2, -10, 0.5]], P.fieldStone);
    b.noCollide();
  },
};
