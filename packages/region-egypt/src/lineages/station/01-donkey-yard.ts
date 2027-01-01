import { P, acacia, camel, donkey, doumPalm, mix, tint, type Builder, type BuildingDef } from '@ah/kit';
import { Q, bales, bars, boxes, grid, jars, mudWall, shade, trough, turned, wellHead } from './shared';

/* The expedition yard: plot 40 x 34, the desert road in front (+Z). Donkeys only until 250 BC. */
const mud = P.mudPlasterNile, brick = P.mudBrickEgypt;

function build(b: Builder): void {
  b.box(37.6, 0.05, 31.6, mix(P.desertSand, brick, 0.3), { ...Q });
  // ---- the wall, waist- to head-high, its gate between two leaning piers
  const X = 19, Z = 16;
  mudWall(b, [-X, -Z], [X, -Z], 1.8, 0.65, mud);
  mudWall(b, [-X, -Z], [-X, Z], 1.7, 0.65, mud);
  mudWall(b, [X, -Z], [X, Z], 1.7, 0.65, mud);
  mudWall(b, [-X, Z], [1.6, Z], 1.5, 0.65, mud);
  mudWall(b, [7.4, Z], [X, Z], 1.5, 0.65, mud);
  for (const x of [1.4, 7.6]) b.batterWall(1.3, 2.4, 1.3, P.limewashNile, { at: [x, 0, Z], batter: 0.05 });

  // ---- the store: three vaults of mud brick, and in front of the next stretch a mat over rows of water jars
  b.brickVault(3.3, 7.2, 3.0, mud, { at: [-13, 0, -11.4], n: 3, walls: 1.1, front: { kind: 'door', w: 0.95, h: 1.75, color: 0x43382d }, back: 'wall' });
  shade(b, 8.4, 4, 2.4, P.reedMat, { at: [-2.4, 0, -12.8], poles: 4, drop: 0.3 });
  jars(b, grid(12, 2, 0.66, 0.85, -2.4, -13.2), P.terracotta);
  jars(b, grid(12, 1, 0.64, 1, -2.4, -11.5), P.mudBrickPale);

  // ---- the well and its trough
  wellHead(b, [4.6, 0, -4.4], 1.35, 0.75, brick);
  trough(b, 4.4, [4.6, 0, -7.4], 0, brick, P.nileWater, { h: 0.55 });

  // ---- long clay mangers with the donkeys at them
  trough(b, 9.5, [14.4, 0, -7.2], Math.PI / 2, brick, P.berseemGreen, { h: 0.6, w: 0.75 });
  trough(b, 7, [14.4, 0, 3.4], Math.PI / 2, brick, P.wheatStubble, { h: 0.6, w: 0.75 });
  const coat = [undefined, tint(P.oakSilver, -0.05), tint(P.bark, 0.05)];
  [[12.7, -9.8, 1], [12.7, -7.0, 1], [16.1, -8.2, -1], [12.7, 2.2, 1], [16.1, 4.4, -1]].forEach(([x, z, s], i) => donkey(b, [x!, 0, z!], (s! * Math.PI) / 2, { color: coat[i % 3] }));
  // three loaded and on their way out
  donkey(b, [3.6, 0, 7.4], 0.12, { panniers: P.oakDark });
  donkey(b, [5.6, 0, 9.8], -0.05, { panniers: true });
  donkey(b, [4.2, 0, 12.6], 0.05, { panniers: P.oakDark });
  // picket stones to tie them to
  turned(b, [[0.28, 0], [0.22, 0.45], [0, 0.55]], 5, [[8.4, 0, 5.4], [8.4, 0, 7.6], [8.4, 0, 9.8], [0.4, 0, 5.4], [0.4, 0, 7.6], [0.4, 0, 9.8]], P.cliffLimestone);

  // ---- fodder: chopped straw in heaps, and bundles
  b.loose(() => turned(b, [[1.5, 0], [1.6, 0.5], [1.15, 1.5], [0.4, 2.1], [0, 2.15]], 9, [[-16, 0, -4.4], [-15.6, 0, -0.6, 0.85], [-12.8, 0, -3, 0.72]], P.wheatStubble));
  bales(b, [[-12.6, 0, 0.6], [-11.6, 0, 0.7], [-12.1, 0.42, 0.65]], P.berseemGreen, 0.9, 0.45, 0.55);

  // ---- water skins hung on a pole to keep off the ground
  const S: [number, number] = [-15.6, 6.4];
  b.loose(() => bars(b, [[[S[0] - 2, 0, S[1]], [S[0] - 1.8, 1.9, S[1]]], [[S[0] + 2, 0, S[1]], [S[0] + 1.8, 1.9, S[1]]], [[S[0] - 2.1, 1.8, S[1]], [S[0] + 2.1, 1.8, S[1]]]], 0.07, P.palmLog));
  b.loose(() => turned(b, [[0.05, 0], [0.2, 0.15], [0.23, 0.45], [0.12, 0.75], [0.03, 0.95]], 6, [-1.4, -0.85, -0.3, 0.3, 0.85, 1.4].map((u) => [S[0] + u, 0.85, S[1]]), P.oakDark));

  // ---- sledges: one loaded with a dark block from the Wadi Hammamat, one waiting; dressed blocks and rope
  const sledge = (x: number, z: number, block: boolean) => {
    return b.loose(() => {
      boxes(b, [[x, 0.05, z - 0.55, 3.4, 0.2, 0.2], [x, 0.05, z + 0.55, 3.4, 0.2, 0.2], [x - 1.2, 0.25, z, 0.18, 0.12, 1.3], [x, 0.25, z, 0.18, 0.12, 1.3], [x + 1.2, 0.25, z, 0.18, 0.12, 1.3]], P.cedarMast);
      bars(b, [[[x + 1.7, 0.18, z - 0.55], [x + 2.15, 0.42, z - 0.55]], [[x + 1.7, 0.18, z + 0.55], [x + 2.15, 0.42, z + 0.55]], [[x + 2.1, 0.4, z - 0.6], [x + 2.1, 0.4, z + 0.6]]], 0.08, P.cedarMast);
      if (block) {
        b.box(2.3, 0.95, 0.95, mix(P.basaltBlack, P.reliefGreen, 0.22), { at: [x, 0.37, z], ...Q });
        boxes(b, [[x - 0.7, 0.36, z, 0.09, 0.99, 1.0], [x + 0.7, 0.36, z, 0.09, 0.99, 1.0]], P.reedMat);
      }
    });
  };
  sledge(-7.2, 5.2, true);
  sledge(-7.2, 8.4, false);
  b.loose(() => boxes(b, [[-8.4, 0, 11.6, 1.3, 0.6, 0.8], [-6.8, 0, 11.7, 1.2, 0.7, 0.8], [-7.7, 0.7, 11.6, 1.2, 0.55, 0.7]], mix(P.basaltBlack, P.greyGranite, 0.55)));
  b.loose(() => turned(b, [[0.5, 0], [0.56, 0.12], [0.46, 0.24], [0.2, 0.2]], 9, [[-3.8, 0, 5.4], [-4.1, 0, 7.0, 0.85]], P.reedMat));

  // ---- the scribe's awning by the gate: a mat, a chest, baskets of bread
  shade(b, 4.6, 3.4, 2.35, P.linenSail, { at: [12.8, 0, 11.6], poles: 2, drop: 0.25 });
  b.loose(() => b.box(3.9, 0.04, 2.8, P.reedMat, { at: [12.8, 0.05, 11.6], ...Q }));
  b.loose(() => boxes(b, [[13.8, 0.09, 11.0, 0.95, 0.5, 0.55], [12.2, 0.09, 11.2, 0.55, 0.32, 0.4]], P.cedarMast));
  b.loose(() => turned(b, [[0.28, 0], [0.4, 0.32], [0, 0.3]], 7, [[10.0, 0, 12.7], [10.0, 0, 11.7], [10.0, 0, 10.7], [16.0, 0, 12.6], [16.0, 0, 11.6]], P.palmLog));
  b.loose(() => turned(b, [[0.33, 0.3], [0.28, 0.44], [0, 0.5]], 7, [[10.0, 0, 12.7], [10.0, 0, 11.7], [10.0, 0, 10.7], [16.0, 0, 12.6], [16.0, 0, 11.6]], P.pine));

  // a lamp on the chest: a wick in a dish of oil
  b.loose(() => b.box(0.16, 0.12, 0.16, P.windowLit, { at: [13.8, 0.59, 11.0], ...Q }));
  b.light([13.4, 0.05, 11.8], 2.4, 0xffa850);

  acacia(b, 6.5, [-16.4, 0, 12.6], { seed: 4 });
  doumPalm(b, 8, [9.6, 0, -13.2], { seed: 2 });

  b.collider(10, 7.4, { at: [-13, 0, -11.4] });
  b.collider(38, 0.7, { at: [0, 0, -Z] });
  b.sym((s) => b.collider(0.7, 32, { at: [s * X, 0, 0] }));
  b.collider(20.6, 0.7, { at: [-8.7, 0, Z] });
  b.collider(11.6, 0.7, { at: [13.2, 0, Z] });
  b.collider(2.8, 2.8, { at: [4.6, 0, -4.4] });

  if (b.since(-250)) {
    camel(b, [-1.6, 0, -2.2], 0.5, { load: true });
    camel(b, [-4.6, 0, -4.4], 0.9, { kneeling: true });
    camel(b, [-1.4, 0, -7.4], 1.8, { kneeling: true, load: P.linenSail });
  }
}

export const donkeyYard: BuildingDef = {
  id: 'donkey-yard',
  name: 'Expedition yard at the head of the desert road',
  style: 'Pharaonic, mud brick',
  date: 'about 1950 BC',
  summary:
    'East of the town a dry valley opens and a track begins. It leads to the dark stone of the Wadi Hammamat and on to the Red Sea, some 170 km away. Ancient Koptos, on this bend, was where the king’s parties mustered for it. ' +
    'Inscriptions cut in the valley tell of one of 3,000 men under an official called Henenu, about 2000 BC, and of one of more than 17,000 under Senwosret I, about 1920 BC. Whether the numbers are exact is another matter. ' +
    'All water, bread and tools went on men’s and donkeys’ backs, for the camel was not yet in use here. No such yard has been found: this one is worked out from what the texts say was carried.',
  materials: ['mud brick and mud plaster', 'reed mats and palm poles', 'pottery jars', 'goatskin', 'acacia and imported timber'],
  modelledOn: 'No single site. The evidence is the inscriptions of the Wadi Hammamat, reasoned back to a mustering yard at Koptos. Donkeys and sledges are shown in tomb paintings and reliefs',
  revisions: [
    { year: -250, note: 'A few camels now stand among the donkeys. They had been known in Egypt for some centuries, and under the Ptolemies, who opened a chain of ports on the Red Sea, they began to carry goods over the desert.' },
  ],
  lookFor: [
    { label: 'Donkeys', note: 'The pack animal of Egypt from before the first kings. A donkey needs water every day or two, so a desert march was planned from well to well.', at: [5.6, 1.4, 9.8] },
    { label: 'Water jars', note: 'Rows of jars filled at the well. Henenu says that each of his men had a skin of water and a carrying pole, and a daily ration of two jars and twenty loaves.', at: [-2.4, 1.1, -11.3] },
    { label: 'Water skins', note: 'A whole goatskin, sewn up and hung clear of the ground. It is lighter than a jar, does not break, and cools the water as it sweats.', at: [-15.6, 1.4, 6.6] },
    { label: 'Sledge with a stone block', note: 'Heavy stone was dragged, not wheeled. The dark block is the greenish-black stone of the Wadi Hammamat, used for statues and coffins.', at: [-7.2, 1.4, 5.2] },
    { label: 'Vaulted store', note: 'Barrel vaults of mud brick need no timber, which was dear. Builders used them for stores more than a thousand years before the Romans.', at: [-13, 3.0, -7.9] },
  ],
  build,
};
