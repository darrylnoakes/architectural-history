import { P, oliveTree, tint, type BuildingDef } from '@ah/kit';
import { SLICE, Bag, apron, boxes, court, doorWall, dug, lamp, mound, pots, scrub, stones, type V, type V2 } from './shared';

/* A stepped pit in front (z = 1.2 to 4.9, 1.9 m deep) and a two-lobed chamber behind it, floor at -2.2. Sliced at 0.12. */
const ZC = 1.2, YC = 0.12, PIT = 1.9, FL = -2.2;
const LINE: V2[] = [
  [-0.4, 0.5], [-1.2, 0.35], [-2.6, 0.1], [-3.7, -0.7], [-4.1, -2], [-3.8, -3.3], [-2.8, -4.1], [-1.6, -4.0], [-0.6, -3.3], [0, -2.5],
  [0.6, -3.4], [1.6, -4.3], [2.9, -4.35], [3.9, -3.4], [4.2, -2.1], [3.7, -0.8], [2.6, 0.05], [1.2, 0.35], [0.4, 0.5],
];

export const familyChamber: BuildingDef = {
  id: 'family-chamber',
  name: 'Family burial chamber',
  style: 'Middle and Late Bronze Age, rock-cut',
  date: 'about 1700 to 1200 BC',
  summary:
    'A Canaanite family of the walled town used one chamber for generations. Each time somebody died the blocking stones were taken out, the newly dead was laid on the bench with food, drink and ornaments, and those who had been there longest were moved aside to make room. ' +
    'Meat, jars and lamps were left with the dead, so the living thought they would have some use for them; no writing found here says more than that. ' +
    'Scarabs and glass from Egypt lie beside local pots, because these were the centuries when Egypt’s power reached this road.',
  materials: ['living chalk', 'packed earth for the benches', 'fired clay', 'bronze, alabaster and glass among the grave goods'],
  modelledOn:
    'A burial cave at Gezer dug about 1970 by an American team under Joe Seger and dated by them to about 1450 to 1400 BC. It had begun as a cistern, and held some ninety people of what was thought to be one large family, with a chest among them for one of the dead. The stepped pit and the two-lobed plan are common to chamber tombs of the time across the country.',
  lookFor: [
    { label: 'Stepped pit', note: 'Steps cut in the rock lead down to a small door at the bottom, which was blocked with stones and buried again after every funeral.', at: [0, -0.6, 3.6] },
    { label: 'Two lobes', note: 'The chamber swells to either side of a spur of rock left standing to hold up the roof.', at: [0, -0.4, -2.6] },
    { label: 'Clay chest', note: 'A lidded chest on short feet, for one person among the many. A clay box with handles found at Gezer recalls coffins of the Aegean world, though one early report calls it stone.', at: [-2.35, -1.3, -1.7] },
    { label: 'Benches', note: 'Low shelves of rock and packed earth round both lobes. The newly dead lay here.', at: [3.5, -1.6, -2.6] },
    { label: 'Pots from home and abroad', note: 'Jars, bowls and little flasks. Small flasks from Cyprus and white alabaster from Egypt turn up in many tombs of this kind.', at: [1.8, -1.4, -3.6] },
  ],
  build(b) {
    const cut = b.cutaway, rock = P.nariChalk, chalk = P.chalkCut;
    dug(b, [-4.2, 4.2, -4.4, 4.1], 2.25, 1.8);
    const top = mound(b, { hw: 9, zf: ZC, zb: -9, yc: YC, H: 1.7, must: [-1.3, 1.3], seed: 21 }, cut);
    // ---- the pit and the door
    court(b, [-1.3, 1.3, ZC, 4.9], PIT, chalk, { sw: 1.5 });
    const T = new Bag(), L = new Bag();
    doorWall(T, L, -1.3, 1.3, -PIT, 0, ZC, 0.7, [-0.4, 0.4, -PIT, -0.8], false);
    T.put(b, tint(chalk, -0.04), { jitter: false });
    L.put(b, tint(chalk, -0.12), { jitter: false });
    apron(b, [-7.7, 7.7, ZC - 0.7, 8.1], [[[-1.3, 4.9], [1.3, 4.9], [1.3, ZC], [1.29, ZC - 0.1], [-1.29, ZC - 0.1], [-1.3, ZC]]], { seed: 14, lift: 0.1 });
    if (cut) {
      stones(b, [[0.85, 1.6, 0.5, -PIT], [1.0, 2.05, 0.42, -PIT], [0.8, 1.75, 0.36, -PIT + 0.3], [-0.95, 1.55, 0.45, -PIT]], P.fieldStone);
      const S = new Bag(), W = new Bag(), F = new Bag(), B = new Bag();
      S.sheet(top, YC, [LINE]);
      S.put(b, SLICE, { jitter: false });
      W.walls(LINE, FL, YC, [LINE.length - 1]);
      // the rock over the door, seen from inside
      W.quad([-0.4, -0.8, 0.5], [0.4, -0.8, 0.5], [0.4, YC, 0.5], [-0.4, YC, 0.5]);
      W.quad([-0.4, FL, 0.5], [0.4, FL, 0.5], [0.4, -PIT, 0.5], [-0.4, -PIT, 0.5]);
      W.put(b, tint(chalk, -0.07), { jitter: false });
      F.sheet(LINE, FL);
      F.put(b, tint(P.rendzinaSoil, 0.05), { jitter: false });
      for (const [i0, i1, cx] of [[3, 8, -2.35], [10, 15, 2.45]]) {
        const inn = (i: number): V2 => [LINE[i][0] + (cx - LINE[i][0]) * 0.46, LINE[i][1] + (-1.9 - LINE[i][1]) * 0.4];
        const V3 = (p: V2, y: number): V => [p[0], y, p[1]], y = FL + 0.45;
        for (let i = i0; i < i1; i++) {
          B.quad(V3(LINE[i], y), V3(LINE[i + 1], y), V3(inn(i + 1), y), V3(inn(i), y));
          B.quad(V3(inn(i), FL), V3(inn(i + 1), FL), V3(inn(i + 1), y), V3(inn(i), y));
        }
        for (const i of [i0, i1]) B.quad(V3(LINE[i], FL), V3(inn(i), FL), V3(inn(i), y), V3(LINE[i], y));
      }
      B.put(b, tint(P.chalkCut, 0.0), { jitter: false });
      b.box(0.8, 0.15, 0.4, tint(chalk, -0.05), { at: [0, FL, 0.25] });
      // the chest on its feet
      b.group({ at: [-2.2, FL, -1.55], rotY: 0.25 }, () => {
        boxes(b, [[-0.45, 0, -0.2, 0.12, 0.2, 0.12], [0.45, 0, -0.2, 0.12, 0.2, 0.12], [-0.45, 0, 0.2, 0.12, 0.2, 0.12], [0.45, 0, 0.2, 0.12, 0.2, 0.12], [0, 0.18, 0, 1.2, 0.5, 0.62], [0, 0.3, 0, 1.24, 0.06, 0.66], [0, 0.54, 0, 1.24, 0.06, 0.66]], P.terracotta);
        const K = new Bag(), X = 0.66, Z = 0.36;
        K.quad([-X, 0.68, Z], [X, 0.68, Z], [X * 0.8, 0.93, 0], [-X * 0.8, 0.93, 0]);
        K.quad([X, 0.68, -Z], [-X, 0.68, -Z], [-X * 0.8, 0.93, 0], [X * 0.8, 0.93, 0]);
        K.tri([X, 0.68, Z], [X, 0.68, -Z], [X * 0.8, 0.93, 0]);
        K.tri([-X, 0.68, -Z], [-X, 0.68, Z], [-X * 0.8, 0.93, 0]);
        K.put(b, tint(P.terracotta, 0.05));
      });
      const y = FL + 0.45;
      pots(b, [['jar', 0.85, [2.5, y, -3.9]], ['jar', 0.95, [3.2, y, -3.6]], ['jar', 0.8, [3.7, y, -2.9]], ['bowl', 1, [1.7, y, -3.9]], ['jug', 1.1, [3.75, y, -1.9]], ['bowl', 1.1, [3.5, y, -1.35]], ['jar', 0.9, [1.0, FL, -0.2]], ['jar', 0.8, [1.6, FL, -0.35]]], P.terracotta);
      pots(b, [['jar', 0.85, [-3.75, y, -2.3]], ['bowl', 1, [-3.4, y, -3.1]], ['jug', 1, [-2.7, y, -3.75]], ['bowl', 0.9, [-1.7, y, -3.7]], ['jar', 0.75, [-1.1, FL, -0.1]]], tint(P.terracotta, 0.08));
      pots(b, [['flask', 1.2, [1.3, y, -3.55]], ['flask', 1.1, [1.15, y, -3.3]], ['flask', 1.2, [-3.55, y, -1.6]]], P.marble);
      // a lamp in its niche in the spur, a bronze dagger on the bench
      b.box(0.5, 0.06, 0.24, tint(chalk, -0.02), { at: [0, FL + 1.05, -2.45] });
      lamp(b, [0, FL + 1.11, -2.42], 2.6);
      b.box(0.34, 0.02, 0.06, P.bronze, { at: [2.6, y, -3.3], rotY: 0.5 });
    } else {
      // blocked: rough stones fill the doorway
      stones(b, [[-0.22, 1.05, 0.44, -PIT], [0.2, 1.08, 0.46, -PIT], [-0.2, 1.05, 0.42, -PIT + 0.32], [0.22, 1.02, 0.42, -PIT + 0.33], [-0.18, 1.06, 0.4, -PIT + 0.62], [0.2, 1.04, 0.42, -PIT + 0.63], [0, 1.0, 0.44, -PIT + 0.85]], P.fieldStone);
      b.box(0.8, 1.1, 0.05, tint(rock, -0.45), { at: [0, -PIT, 0.7], jitter: false });
      scrub(b, [[-3, -2, 0.5, 1.6], [3.4, -1.6, 0.5, 1.5], [0.6, -5, 0.55, 1.65], [-5, -4.6, 0.45, 1.2], [5.2, -4.4, 0.5, 1.2]]);
      stones(b, [[1.4, -2.2, 0.7, 1.6], [-1.6, -5.2, 0.8, 1.6]], tint(rock, -0.04));
    }
    // ---- a hillside outside the town: an olive tree, scrub, the heap from the pit
    oliveTree(b, 4.6, [-8.0, 0, 7.6], { seed: 7 });
    const H = new Bag();
    H.turn([[1.5, 0], [1.0, 0.42], [0, 0.66]], 9, [-3.6, 0.05, 4.2]);
    H.put(b, tint(chalk, -0.03));
    stones(b, [[3.6, 3.0, 0.5, 0.05], [3.1, 3.6, 0.4, 0.05], [-7.8, 4.8, 0.7], [8.8, 2.4, 0.8], [-9.6, -1.4, 0.7]], tint(rock, -0.03));
    scrub(b, [[7.6, 7.6, 0.55], [-5.4, 9.4, 0.45], [2.6, 9.0, 0.45], [10.2, 0.6, 0.5], [-10, 2, 0.5], [5.0, 8.6, 0.35], [-9.2, -7.4, 0.5]]);
    b.collider(16, 9.6, { at: [0, 0, -3.9] });
  },
};
