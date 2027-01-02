import { P, camel, datePalm, donkey, mix, tint, type Builder, type BuildingDef } from '@ah/kit';
import { Q, SHADE, bales, baleStack, bars, boxes, grid, jars, mudWall, shade, trough, turned, wallRects, type Bx } from './shared';

/* The Roman customs yard: plot 40 x 34, the desert road in front (+Z), the gate at x = 4. */
const mud = P.mudPlasterNile, stone = P.cliffLimestone, red = P.romanBrickEgypt;
const X = 19, Z = 15, GX = 4;

function build(b: Builder): void {
  b.box(37.4, 0.05, 30.2, mix(P.desertSand, P.mudBrickEgypt, 0.35), { ...Q });
  const w = { foot: stone, footH: 0.8, uneven: 0.1 };
  mudWall(b, [-X, -Z], [X, -Z], 3.1, 0.8, mud, w);
  mudWall(b, [-X, -Z], [-X, Z], 3.0, 0.8, mud, w);
  mudWall(b, [X, -Z], [X, Z], 3.0, 0.8, mud, w);
  mudWall(b, [-X, Z], [-10.6, Z], 3.0, 0.8, mud, w);
  mudWall(b, [GX + 3, Z], [X, Z], 3.0, 0.8, mud, w);

  // ---- the gate: a round arch of fired brick
  b.archway(6.2, 4.7, P.limewashNile, { at: [GX, 0, Z], t: 1.3, open: 3.1, openH: 3.7, shape: 'round', surround: red, both: true });
  b.box(6.6, 0.28, 1.7, red, { at: [GX, 4.7, Z], ...Q });
  b.sym((s) => b.box(1.7, 0.9, 1.5, stone, { at: [GX + s * 2.33, 0, Z], ...Q }));

  // ---- the toll office, its counter open to the road under a mat, and a door to the yard
  const ox = -5, od = 5.6, oz = Z - od / 2 + 0.4;
  b.box(11.4, 0.6, od + 0.2, stone, { at: [ox, 0, oz], ...Q });
  b.batterWall(11.2, 3.5, od, P.limewashNile, { at: [ox, 0, oz], batter: 0.02 });
  b.mudRoof(10.9, od - 0.3, mud, { at: [ox, 3.5, oz], parapet: 0.45, spacing: 0.9 });
  const fz = Z + 0.4;
  boxes(b, [[-6.4, 1.05, fz + 0.12, 3.6, 0.14, 0.65], [-8.25, 1.05, fz, 0.16, 1.5, 0.16], [-4.55, 1.05, fz, 0.16, 1.5, 0.16], [-6.4, 2.45, fz, 3.9, 0.18, 0.18]], P.cedarMast, { under: true });
  wallRects(b, [[-6.4, 1.15, 3.4, 1.3]], SHADE, [0, 0, fz], '+z', 0.0);
  shade(b, 4.6, 0.9, 2.95, P.linenSail, { at: [-6.4, 0, fz + 0.85], drop: 0.45 });
  wallRects(b, [[-9.8, 2.1, 0.5, 0.6]], SHADE, [0, 0, fz], '+z', 0.0);
  b.box(1.2, 2.2, 0.12, P.cedarMast, { at: [-3.4, 0.05, oz - od / 2 - 0.02], ...Q });
  wallRects(b, [[4.4, 2.0, 0.55, 0.6], [1.4, 2.0, 0.55, 0.6]], SHADE, [-3.4, 0, oz - od / 2], '-z', 0.02);
  // the strongbox and a jar inside the door
  b.loose(() => boxes(b, [[-5.4, 0.05, oz - od / 2 - 0.6, 1.1, 0.65, 0.65]], P.cedarMast));
  b.loose(() => boxes(b, [[-5.75, 0.04, oz - od / 2 - 0.6, 0.08, 0.68, 0.69], [-5.05, 0.04, oz - od / 2 - 0.6, 0.08, 0.68, 0.69]], P.iron));

  // ---- the tariff: a plain slab with rows of strokes, set up where everyone must pass
  const tx = -1.4, tz = fz + 0.55;
  b.box(1.5, 0.3, 0.75, stone, { at: [tx, 0, tz], ...Q });
  b.box(1.15, 1.95, 0.26, P.thebanLimestone, { at: [tx, 0.3, tz], ...Q });
  wallRects(b, Array.from({ length: 11 }, (_, i) => [0.06 * ((i * 3) % 4) - 0.09, 0.5 + i * 0.145, 0.82 - 0.05 * ((i * 5) % 4), 0.055]), P.reliefRed, [tx, 0, tz + 0.13], '+z', 0.012);

  // ---- vaulted sheds along the back, open to the yard, with goods in them
  b.brickVault(3.7, 6.2, 3.3, mud, { at: [-9.2, 0, -11.6], n: 5, walls: 1.3, front: 'open', back: 'wall' });
  bales(b, [...baleStack(-16.6, -10.6, 2, 3), ...baleStack(-9.2, -11, 2, 2)], P.linenSail);
  jars(b, [...grid(4, 2, 0.55, 0.6, -12.9, -11), ...grid(4, 2, 0.55, 0.6, -5.5, -11)], P.terracotta, true);
  bales(b, baleStack(-1.8, -10.8, 2, 3), P.reedMat);

  // ---- a lean-to of palm logs over the mangers on the far side
  b.group({ at: [16.6, 0, -4.5], rotY: -Math.PI / 2 }, () => {
    b.box(17, 0.2, 3.8, P.palmLog, { at: [0, 2.6, 0], ...Q });
    b.box(17.2, 0.16, 4, tint(mud, -0.03), { at: [0, 2.8, 0], ...Q });
    boxes(b, Array.from({ length: 6 }, (_, i): Bx => [(i - 2.5) * 3.3, 0, 1.6, 0.24, 2.6, 0.24]), P.palmLog);
  });
  trough(b, 15, [17.6, 0, -4.5], Math.PI / 2, P.mudBrickEgypt, P.wheatStubble, { h: 0.7 });

  // ---- the cistern: a raised tank plastered inside, with steps to dip from and a trough below it
  const cx = 6.6, cz = -8.6;
  b.group({ at: [cx, 0, cz] }, () => {
    boxes(b, [[0, 0, 1.75, 6.4, 1.25, 0.5], [0, 0, -1.75, 6.4, 1.25, 0.5], [2.95, 0, 0, 0.5, 1.25, 3], [-2.95, 0, 0, 0.5, 1.25, 3]], red);
    boxes(b, [[0, 1.25, 1.75, 6.5, 0.08, 0.6], [0, 1.25, -1.75, 6.5, 0.08, 0.6], [2.95, 1.25, 0, 0.6, 0.08, 3], [-2.95, 1.25, 0, 0.6, 0.08, 3]], P.limewashNile);
    b.box(5.4, 0.95, 3, P.nileWater, { ...Q });
    b.stairs(1.5, 1.2, 1.4, 5, stone, { at: [-3.9, 0, 0], rotY: -Math.PI / 2 });
  });
  trough(b, 6, [cx, 0, cz + 3], 0, red, P.nileWater, { h: 0.65 });

  // ---- the scale: a beam on a post frame, a bale in one pan and weights in the other
  const sx = -2.6, sz = 4.6;
  b.loose(() => bars(b, [[[sx - 0.9, 0, sz - 0.7], [sx, 2.7, sz]], [[sx + 0.9, 0, sz - 0.7], [sx, 2.7, sz]], [[sx, 0, sz + 1], [sx, 2.7, sz]]], 0.07, P.cedarMast));
  b.loose(() => bars(b, [[[sx - 1.6, 2.3, sz], [sx + 1.6, 2.3, sz]]], 0.07, P.oakDark));
  b.loose(() => bars(b, [[sx, 2.7, sz, sx, 2.3, sz], ...[-1.5, 1.5].flatMap((u) => [-0.4, 0.4].map((e) => [sx + u, 2.3, sz, sx + u + e, 0.8, sz]))].map((r) => [[r[0]!, r[1]!, r[2]!], [r[3]!, r[4]!, r[5]!]] as const), 0.02, P.reedMat));
  b.loose(() => boxes(b, [[sx - 1.5, 0.74, sz, 1.0, 0.07, 0.8], [sx + 1.5, 0.74, sz, 1.0, 0.07, 0.8]], P.bronze, { under: true }));
  bales(b, [[sx - 1.5, 0.81, sz]], P.linenSail, 0.85, 0.42, 0.55);
  b.loose(() => boxes(b, [[sx + 1.3, 0.81, sz, 0.35, 0.28, 0.35], [sx + 1.72, 0.81, sz, 0.28, 0.22, 0.28]], P.basaltBlack));

  // ---- camels loading and leaving, two donkeys, jars waiting in rows
  camel(b, [4.2, 0, 9.6], 0, { load: P.terracotta });
  camel(b, [3.6, 0, 5.4], 0.1, { load: true });
  camel(b, [-8.8, 0, 1.2], 1.2, { kneeling: true, load: P.terracotta });
  camel(b, [-13.6, 0, 3.6], 0.9, { kneeling: true });
  camel(b, [14.6, 0, -7.8], Math.PI / 2);
  camel(b, [14.6, 0, -1.6], Math.PI / 2);
  donkey(b, [9.4, 0, 6.6], -0.5, { panniers: true });
  donkey(b, [11.4, 0, 7.6], -0.7, { panniers: true });
  jars(b, [...grid(6, 3, 0.5, 0.52, -10.6, 5.6)], P.terracotta, true);
  bales(b, [...baleStack(-15.6, 7.4, 3, 2), [-15.6, 0, 8.5]], P.linenSail);
  b.loose(() => turned(b, [[0.32, 0], [0.42, 0.36], [0, 0.34]], 7, [[12.6, 0, 11.6], [13.6, 0, 11.9], [13.0, 0, 12.8]], P.palmLog));
  datePalm(b, 9, [15.6, 0, 11.6], { seed: 3 });
  datePalm(b, 7.5, [-16.4, 0, 12.2], { seed: 7 });

  // a lamp in a niche by the counter, and one over the gate
  b.loose(() => boxes(b, [[-9.0, 1.7, fz + 0.03, 0.14, 0.16, 0.08], [GX - 1.9, 2.4, Z + 0.7, 0.14, 0.16, 0.08]], P.windowLit));
  b.light([-8.6, 0, fz + 0.9], 2.6, 0xffa850);
  b.light([GX - 1.4, 0, Z + 1.3], 2.4, 0xffa850);

  b.collider(38, 0.8, { at: [0, 0, -Z] });
  b.sym((s) => b.collider(0.8, 30.8, { at: [s * X, 0, 0] }));
  b.collider(8.6, 0.8, { at: [-14.8, 0, Z] });
  b.collider(12, 0.8, { at: [13, 0, Z] });
  b.collider(11.4, od, { at: [ox, 0, oz] });
  b.sym((s) => b.collider(1.6, 1.4, { at: [GX + s * 2.33, 0, Z] }));
  b.collider(18.5, 6.2, { at: [-9.2, 0, -11.6] });
  b.collider(6.4, 4, { at: [cx, 0, cz] });
}

export const camelYard: BuildingDef = {
  id: 'camel-yard',
  name: 'Customs yard of the Red Sea road',
  style: 'Roman provincial, mud brick and fired brick',
  date: 'AD 90',
  summary:
    'Under the Romans the desert road carried pepper, cotton, ivory and incense from the ports of Myos Hormos and Berenike, and wine, grain and coin the other way. On the Nile the road ended at ancient Koptos, on this bend, and the loads went by camel. ' +
    'Here the state took its share. The yard has an office with a counter to the road, sheds for goods in bond, a scale and a store of water. ' +
    'Beside the gate stands the price of a pass. Such a stone, dated May of AD 90, was found by Flinders Petrie at Koptos in 1894. It lists what each traveller paid by trade: a sailor 5 drachmas, a skilled craftsman 8, a woman travelling as a prostitute 108, and one obol for a camel’s ticket.',
  materials: ['mud brick on rough stone footings', 'fired brick and lime mortar', 'lime plaster', 'palm logs', 'imported jars'],
  modelledOn: 'The yard is invented: no customs house has been identified at Koptos. The tariff slab follows the Koptos tariff of AD 90, with strokes in place of its Greek text',
  influences: ['monsoon-road'],
  lookFor: [
    { label: 'Tariff slab', note: 'The list of tolls, cut in stone so that nobody could be charged more, or claim not to know. The strokes stand for writing.', at: [-1.4, 1.5, 16.2] },
    { label: 'Toll counter', note: 'Passes were bought and sealed here before a party could set out. Some of the highest charges fell on people, not on goods.', at: [-6.4, 1.5, 15.7] },
    { label: 'Camels', note: 'A camel carries twice a donkey’s load and goes several days without water. Receipts on potsherds from about 6 BC to AD 68 record the camel loads of one family firm, that of Nikanor.', at: [3.6, 2.2, 5.4] },
    { label: 'Fired-brick arch', note: 'Round arches in baked brick and lime came into everyday building with the Romans. The walls beside it are still of mud.', at: [4, 4.0, 15.8] },
    { label: 'Cistern', note: 'A raised tank lined with waterproof plaster. Along the road the army kept more of them, with wells, at small forts a day or less apart.', at: [6.6, 1.35, -6.7] },
  ],
  build,
};
