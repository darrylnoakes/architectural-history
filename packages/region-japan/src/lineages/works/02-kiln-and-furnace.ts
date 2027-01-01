import * as THREE from 'three';
import { P, linspace, tint, type BuildingDef, type Vec3 } from '@ah/kit';
import { EMBER, boardRoof, fence, ground, loft, smoke, worker } from './shared';

/*
 * A state-run works, about 720. The hillside is part of the model: a bank of earth along the back,
 * rising from right to left, with the tunnel kiln up its crest (cut open along its near side in the
 * cut-away). In front, from left to right: the tile-drying shed, the iron furnace, the smithy.
 */

const K = { z: -7.6, foot: 11, top: -8.2, rise: 5.4, w: 2.2 };

export const kilnAndFurnace: BuildingDef = {
  id: 'kiln-and-furnace',
  name: 'Kiln and iron furnace',
  style: 'Nara-period state works',
  date: 'c. 720',
  summary:
    'The new Chinese-style state needed roof tiles for its temples and offices and iron for its tools, and made both together in the wooded hills, where there was fuel. ' +
    'A long tunnel kiln (anagama) climbs the slope, so that the hill itself gives the draught; it fires the hard grey pottery called Sue ware, and tiles, at more than 1,100 degrees. ' +
    'Beside it a clay furnace smelts iron, and a smith forges the rough metal into bars. Omi smelted iron ore, dug or gathered locally, where most of Japan came to use iron sand. ' +
    'A works like this ate the woods round it and then moved on; most here had stopped by the ninth century.',
  materials: ['clay', 'charcoal and split pine', 'thatch and boards on set posts', 'grey tiles and Sue ware, drying and fired'],
  modelledOn:
    'After the Bokewara site at Kusatsu, Shiga, excavated from 1990 in the hills near the south-east shore of the lake, where an iron furnace, a smithy, charcoal kilns, a Sue-ware kiln and a pit for casting a temple bell stood close together, dated to the end of the seventh century and the early eighth. The arrangement here, the roofs and the bellows are reconstructed',
  influences: ['kiln-and-stove'],
  lookFor: [
    { label: 'Climbing kiln (anagama)', note: 'A single sloping tunnel, half sunk in the hillside and roofed with clay: fire at the foot, pots on the slope, smoke out at the top.', at: [2.5, 4.2, -6.4] },
    { label: 'Stoke hole', note: 'Wood is fed in here for days on end. At the close the mouth is sealed, and the starved fire turns the clay grey.', at: [11.6, 1.2, -7.6] },
    { label: 'Iron furnace', note: 'A box of clay, charged from the top with charcoal and ore and broken open to take out the lump of iron; the dark heap beside it is slag.', at: [2, 1.3, 3.9] },
    { label: 'Treadle bellows (fumi-fuigo)', note: 'A pivoted board over a trough: men tread its two ends in turn, and air goes both ways through clay pipes into the furnace.', at: [2, 1.0, 1.2] },
    { label: 'Tiles drying', note: 'Tiles shaped on a mould must dry slowly in the shade for weeks before they can be fired.', at: [-12.5, 1.2, 5.4] },
    { label: 'Charcoal kiln', note: 'Smelting took many times the iron’s weight in charcoal, so it was burnt on the spot.', at: [-15.6, 1.8, -3.6] },
  ],
  build(b) {
    const post = P.sugiBoard;
    const turf = P.grass;
    ground(b, [[-18.4, -2], [-12, 1], [6, -1], [10.5, -4], [12, -11], [17.5, -11], [18, 9], [13, 11.6], [6, 11.4], [4, 13.9], [-1, 13.9], [-4, 12.6], [-16, 12], [-18.6, 8]], tint(P.earth, 0.02));

    // ---- the bank: a ridge of earth rising from right to left
    const run = K.foot - K.top;
    const slope = K.rise / run;
    const ang = Math.atan(slope);
    const sec = (x: number, h: number, side: number): Vec3[] => [
      [x, 0, K.z + 2 + side], [x, h, K.z + 1.9], [x, h, K.z - 1.9], [x, 0, K.z - 2 - Math.min(side, 4.2)],
    ];
    b.solid(() => {
      loft(b, [
        sec(K.foot, 0, 0.2), sec(K.foot - 0.05, 0.25, 0.5), sec(5, (K.foot - 5) * slope, 2.1), sec(-1, (K.foot + 1) * slope, 3.4),
        sec(K.top, K.rise, 4.2), sec(K.top - 3.2, K.rise + 0.25, 4.0), sec(K.top - 7.5, 1.6, 2.4), sec(-19, 0, 0.3),
      ], turf);
    });

    // ---- the tunnel kiln on its crest. Local +X here runs down the slope to the mouth
    const clay = tint(P.cob, -0.06);
    const L = Math.hypot(run, K.rise) - 0.6;
    b.group({ at: [(K.foot + K.top) / 2, K.rise / 2 + 0.02, K.z], rot: [0, 0, -ang] }, () => {
      const r = K.w / 2;
      b.box(L, 0.06, K.w + 0.5, tint(P.brickDark, -0.04), {});
      const shell = (t0: number, sweep: number): void => {
        const g = new THREE.CylinderGeometry(r, r, L, 5, 1, true, t0, sweep);
        g.rotateZ(Math.PI / 2);
        b.add(g, clay, { at: [0, 0.05, 0], jitter: false });
      };
      shell(Math.PI / 2, Math.PI / 2); // the far half of the vault
      // the ware set on the slope: jars and stacks of tiles, seen when the near half is cut away
      b.loose(() => {
        for (const [i, x] of linspace(10, -L / 2 + 1.6, L / 2 - 3.6).entries()) {
          for (const z of [-0.45, 0.3]) {
            if ((i + (z > 0 ? 1 : 0)) % 3 === 0) b.box(0.62, 0.42, 0.42, P.ibushiTileOld, { at: [x, 0.08, z] });
            else b.lathe([[0.13, 0], [0.27, 0.2], [0.27, 0.32], [0.12, 0.46], [0.17, 0.56]], P.ibushiTile, { at: [x, 0.08, z], segs: 7 });
          }
        }
      });
      b.loose(() => { b.box(1.5, 0.25, 1.3, EMBER, { at: [L / 2 - 1.4, 0.06, 0], glow: true, jitter: false }); });
      for (const x of linspace(5, -L / 2 + 0.4, L / 2 - 0.4)) b.sym((s) => b.blob(0.34, P.ishigakiMoss, { at: [x, 0.05, s * (r + 0.15)], detail: 0 }));
      if (!b.cutaway) shell(0, Math.PI / 2);
    });
    // the mouth, faced with clay, and the flue
    b.box(0.6, 1.7, 3.0, clay, { at: [K.foot + 0.1, 0, K.z] });
    b.panel(0.95, 1.05, EMBER, { at: [K.foot + 0.4, 0.15, K.z], facing: '+x', shape: 'round', glow: true });
    b.light([K.foot + 1.2, 0, K.z], 3.5, 0xff9a4a);
    b.cyl(0.65, 1.2, clay, { at: [K.top - 0.1, K.rise, K.z], rTop: 0.42, segs: 9 });
    b.cyl(0.32, 0.05, P.black, { at: [K.top - 0.1, K.rise + 1.18, K.z], segs: 9 });
    smoke(b, [K.top - 0.1, K.rise + 1.3, K.z], 0.6, 0xb4b1aa, 5);
    // split pine for the fire, and the stokers
    b.loose(() => { for (let r = 0; r < 4; r++) b.box(3.4, 0.28, 0.9, tint(P.pine, r % 2 ? -0.06 : 0), { at: [15.2, r * 0.28, K.z - 2.6] }); });
    worker(b, [12.6, 0, K.z + 0.2], -Math.PI / 2, P.daub, { bow: 0.25 });
    worker(b, [14.6, 0, K.z - 1.2], -2.2, P.wattle);

    // ---- the charcoal kiln, a low clay dome in the foot of the bank
    b.dome(1.7, tint(P.daub, -0.1), { at: [-15.6, 0, -3.4], squash: 0.75, segs: 10 });
    b.panel(0.7, 0.8, P.black, { at: [-15.6, 0, -1.78], facing: '+z', shape: 'round', depth: 0.15 });
    b.cyl(0.2, 0.7, clay, { at: [-15.6, 1.1, -3.9], segs: 6 });
    smoke(b, [-15.6, 1.8, -3.9], 0.35, 0xcfccc4, 4);
    b.loose(() => { b.cone(1.0, 0.7, 0x2b2928, { at: [-17.6, 0, -0.8], segs: 8 }); });

    // ---- the tile-drying shed: a long open thatched roof over racks of raw tiles
    const D = { x: -11.5, z: 6, w: 11, d: 4.2, h: 2.1 };
    for (const x of linspace(4, -D.w / 2, D.w / 2)) for (const z of [-D.d / 2, D.d / 2]) b.cyl(0.1, D.h, post, { at: [D.x + x, 0, D.z + z], segs: 6 });
    b.sym((s) => b.box(D.w + 0.5, 0.14, 0.14, post, { at: [D.x, D.h, D.z + (s * D.d) / 2] }));
    b.thatchRoof(D.w, D.d, 1.9, P.kayaThatchOld, { at: [D.x, D.h + 0.08, D.z], form: 'kirizuma', thick: 0.3, overhang: 0.35, verge: 0.5, sag: 0, ridge: 'bamboo' });
    for (const z of [-1.5, 1.5]) {
      for (const y of [0.35, 1.0]) {
        b.box(D.w - 1, 0.06, 0.7, P.bamboo, { at: [D.x, y, D.z + z] });
        b.loose(() => { for (const x of linspace(11, -D.w / 2 + 1, D.w / 2 - 1)) b.box(0.62, 0.3, 0.32, tint(P.mudPlaster, (x * 7) % 1 > 0 ? 0.02 : -0.03), { at: [D.x + x, y + 0.06, D.z + z] }); });
      }
    }
    // fired tiles stacked in the yard, ready to go to the temple
    b.loose(() => { for (const [x, z, n] of [[-3.6, 9.6, 4], [-2.4, 9.8, 3], [-4.8, 9.5, 3], [-3.0, 11.0, 2]] as [number, number, number][]) for (let k = 0; k < n; k++) b.box(0.95, 0.26, 0.9, k % 2 ? P.ibushiTile : P.ibushiTileOld, { at: [x, k * 0.27, z] }); });
    b.loose(() => { for (const [x, z] of [[-6.4, 11.2], [-7.2, 11.6], [-6.7, 12.1]] as [number, number][]) b.lathe([[0.14, 0], [0.34, 0.28], [0.32, 0.45], [0.14, 0.62], [0.22, 0.78]], P.ibushiTile, { at: [x, 0, z], segs: 8 }); });
    worker(b, [-8.6, 0, 9.4], 2.6, P.cob, { bow: 0.25 });
    worker(b, [-4.6, 0, 11.4], 0.9, P.daub);

    // ---- the iron furnace under a high open roof, a treadle bellows behind it
    const F = { x: 2, z: 2.6, w: 6.4, d: 6.4, h: 3.5 };
    for (const x of [-F.w / 2, F.w / 2]) for (const z of [-F.d / 2, F.d / 2]) b.cyl(0.15, F.h, post, { at: [F.x + x, 0, F.z + z], segs: 6 });
    b.sym((s) => b.box(F.w + 0.8, 0.18, 0.16, post, { at: [F.x, F.h - 0.05, F.z + (s * F.d) / 2] }));
    // a roof in two slopes with a gap along the ridge to let out the heat
    b.sym((s) => b.beam([F.x, F.h + 0.05, F.z + s * (F.d / 2 + 0.5)], [F.x, F.h + 1.7, F.z + s * 0.75], F.w + 1.2, 0.1, P.sugiBoard));
    b.sym((s) => b.beam([F.x - F.w / 2 - 0.5, F.h + 0.95, F.z + s * 2.1], [F.x + F.w / 2 + 0.5, F.h + 0.95, F.z + s * 2.1], 0.1, 0.1, P.oakSilver));
    b.gable(F.w + 0.6, 2.3, 0.5, P.sugiBoard, { at: [F.x, F.h + 2.05, F.z], thick: 0.08, wall: P.oakDark });
    b.sym((s) => b.box(0.12, 2.3, 0.12, post, { at: [F.x + (s * F.w) / 2, F.h - 0.1, F.z] }));
    const fz = 3.6;
    b.box(3.0, 0.2, 1.7, tint(P.soil, -0.03), { at: [F.x, 0, fz] });
    b.extrude([[-1.25, 0], [1.25, 0], [1.1, 1.15], [-1.1, 1.15]], 0.85, tint(P.brickOrange, -0.05), { at: [F.x, 0.18, fz] });
    b.box(1.9, 0.06, 0.5, EMBER, { at: [F.x, 1.31, fz], glow: true, jitter: false });
    for (const x of linspace(5, -0.9, 0.9)) b.panel(0.13, 0.13, EMBER, { at: [F.x + x, 0.5, fz + 0.42], facing: '+z', shape: 'circle', glow: true });
    b.light([F.x, 0, fz + 0.9], 4.5, 0xff8a3a);
    b.group({ at: [F.x, 0, 1.2] }, () => {
      b.box(2.5, 0.4, 0.9, P.daub, {});
      b.box(2.3, 0.08, 0.75, P.hinokiAged, { at: [0, 0.5, 0], rot: [0, 0, 0.12] });
      b.sym((s) => b.beam([s * 0.6, 0.35, 0.4], [s * 0.6, 0.6, 1.95], 0.12, 0.12, P.brickOrange));
    });
    worker(b, [F.x - 0.85, 0.4, 1.2], 0, P.daub);
    worker(b, [F.x + 0.85, 0.68, 1.2], 0, P.wattle);
    worker(b, [F.x + 2.2, 0, 3.7], -Math.PI / 2, P.cob, { bow: 0.2 });
    // slag, ore and charcoal
    for (const [x, z, r, c] of [[5.0, 7.2, 0.9, 0x3a3432], [4.0, 7.9, 0.6, 0x453b36], [-0.6, 7.4, 0.8, 0x7a4a3a]] as [number, number, number, number][]) b.blob(r, c, { at: [x, 0.05, z], stretch: [1.2, 0.6, 1], detail: 0 });
    b.cone(1.1, 0.8, 0x2b2928, { at: [-2.4, 0, 3.2], segs: 8 });

    // ---- the smithy: a small thatched house over a sunk floor, its front open
    const S = { x: 13.2, z: 3.4, w: 6, d: 4.6, h: 2.2 };
    b.sym((s) => b.box(0.14, S.h, S.d, P.tsuchikabe, { at: [S.x + (s * S.w) / 2, 0, S.z] }));
    b.box(S.w, S.h, 0.14, P.tsuchikabe, { at: [S.x, 0, S.z - S.d / 2] });
    for (const x of [-3, -1, 1, 3]) b.cyl(0.1, S.h, post, { at: [S.x + x, 0, S.z + S.d / 2], segs: 6 });
    b.box(S.w + 0.2, 0.14, 0.16, post, { at: [S.x, S.h, S.z + S.d / 2] });
    boardRoof(b, S.w, S.d, 1.45, P.sugiBoard, [S.x, S.h + 0.1, S.z], { rows: 3 });
    b.box(1.1, 0.3, 0.8, P.daub, { at: [S.x - 1.5, 0, S.z + 0.6] });
    b.box(0.7, 0.06, 0.4, EMBER, { at: [S.x - 1.5, 0.3, S.z + 0.6], glow: true, jitter: false });
    b.cyl(0.22, 0.35, P.oakDark, { at: [S.x, 0, S.z + 1.3], segs: 6 });
    b.box(0.3, 0.14, 0.22, P.iron, { at: [S.x, 0.35, S.z + 1.3] });
    worker(b, [S.x + 0.8, 0, S.z + 1.3], -Math.PI / 2, P.cob, { bow: 0.25 });
    for (let k = 0; k < 4; k++) b.box(1.0, 0.07, 0.12, P.iron, { at: [S.x + 1.9, k * 0.07, S.z + 3.2 + (k % 2) * 0.1] });

    fence(b, 18.8, -12.5, 18.8, 8, 1.5, P.sugiBoard, { step: 3 });
    for (const [x, z, h] of [[-17.8, -11.6, 7], [5.4, -12.2, 7.5], [16.6, -12, 6.5], [9.4, -12.4, 5.5]] as [number, number, number][]) b.tree(h, { at: [x, 0, z], kind: 'conifer' });
    for (const [x, z] of [[-13, -12.8], [-2, -13]] as [number, number][]) b.tree(1.6, { at: [x, 0, z], kind: 'bush' });
    for (const [x, z] of [[-18.2, 3], [8.2, -3.4]] as [number, number][]) b.cyl(0.26, 0.45, P.bark, { at: [x, 0, z], segs: 6 }); // stumps

    b.collider(20, 6, { at: [-2, 0, K.z] });
    b.collider(6, 5, { at: [-14, 0, K.z] });
    b.collider(3, 1.4, { at: [F.x, 0, fz] });
    b.collider(D.w, D.d, { at: [D.x, 0, D.z] });
    b.collider(S.w, S.d, { at: [S.x, 0, S.z] });
  },
};
