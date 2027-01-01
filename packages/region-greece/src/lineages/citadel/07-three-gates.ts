import { P, donkey, tint, type Builder, type BuildingDef } from '@ah/kit';
import { Mesh, Q, SHADE, WARD, bx, castle, climb, hole, house, mosque, pot, rock, rockH, scrub, skin, straightWay, way } from './shared';

/** The Venetian barrack: one long range with an upper floor, 17 x 6.4 m here. */
export const BARRACK = { x0: -19.4, x1: -2.4, z0: -17.3, z1: -10.9 };
export function barrack(b: Builder, o: { roof: boolean }): void {
  const { x0, x1, z0, z1 } = BARRACK, y = WARD + 0.04, h = 5.6, c = tint(P.stucco, -0.03), t = 0.6, cx = (x0 + x1) / 2, W = x1 - x0, M = new Mesh();
  const topAt = (x: number) => (o.roof ? h : 3.1 + 1.5 * Math.sin(x * 0.9 + 1) + (x < -15 ? 1.1 : 0));
  const n = 9;
  for (let i = 0; i < n; i++) {
    const a = x0 + (W * i) / n, d = x0 + (W * (i + 1)) / n;
    M.box(a, d, y, y + topAt(a), z1 - t, z1).box(a, d, y, y + topAt(a + 5), z0, z0 + t);
  }
  M.box(x0, x0 + t, y, y + (o.roof ? h : 4.6), z0 + t, z1 - t).box(x1 - t, x1, y, y + (o.roof ? h : 2.6), z0 + t, z1 - t);
  M.box(cx - 0.25, cx + 0.25, y, y + (o.roof ? h : 2.2), z0 + t, z1 - t);
  M.add(b, o.roof ? c : tint(P.rubble, 0.04));
  b.group({ at: [cx, 0, 0] }, () => {
    skin(b, -W / 2, W / 2, y, y + h - 0.1, z1, o.roof ? c : P.rubble, { fill: o.roof ? 0.12 : 0.5, seed: 90, top: (x) => y + topAt(x + cx) - 0.4 });
    for (let i = 0; i < n; i++) {
      const x = -W / 2 + (W * (i + 0.5)) / n, tp = topAt(cx + x - W / n / 2);
      if (i % 3 === 1) hole(b, x, y, 1, 2, z1, o.roof ? P.oakDark : SHADE, P.porosStone);
      else hole(b, x, y + 0.9, 0.7, 1, z1, SHADE, P.porosStone);
      if (tp > 5) hole(b, x, y + 3.6, 0.7, 1.1, z1, SHADE, P.porosStone);
    }
  });
  if (o.roof) {
    // looked at closely, half of the roof is left off
    const open = b.cutaway, xr = open ? cx : x1, w = xr - x0;
    b.tileRoof(w, z1 - z0, 1.5, P.coppi, { at: [(x0 + xr) / 2, y + h, (z0 + z1) / 2], form: 'gable', system: 'laconian', detail: 'low', overhang: 0.35, wall: c });
    if (open) {
      bx(b, cx + 0.25, x1 - t, y + 2.75, y + 2.9, z0 + t, z1 - t, P.oakSilver);
      b.loose(() => { for (let i = 0; i < 5; i++) for (const z of [z0 + 1.7, z1 - 1.7]) { const x = cx + 1.1 + i * 1.5; bx(b, x - 0.45, x + 0.45, y + 2.9, y + 3.35, z - 0.95, z + 0.95, P.oak); bx(b, x - 0.42, x + 0.42, y + 3.35, y + 3.45, z - 0.9, z + 0.9, P.linenSail); } });
    }
  }
  b.collider(W, z1 - z0, { at: [cx, 0, (z0 + z1) / 2] });
}

/** A cannon on a low carriage, its muzzle to local +Z. */
function cannon(b: Builder, x: number, y: number, z: number): void {
  b.loose(() => {
    b.box(0.8, 0.45, 1.5, P.oakDark, { at: [x, y, z - 0.5], ...Q });
    b.beam([x, y + 0.7, z - 1.3], [x, y + 0.8, z + 0.9], 0.32, 0.32, P.iron, Q);
  });
}

export const threeGates: BuildingDef = {
  id: 'three-gates',
  name: 'Three gates, one behind another',
  style: 'Ottoman and Venetian',
  date: 'about AD 1480',
  summary:
    'Sultan Mehmed II took the rock in August 1458, after a siege of some months. He left 400 men to hold it, and a village of houses, mosques and churches grew up inside, where the town could shelter when there was danger. ' +
    'The way in passes three walls and three gates, on the only side where a path can climb. Whoever forces one gate stands in a pocket under the next. ' +
    'About three kilometres of wall ran round 24 hectares. The three gates are really spread over a long climb; here they are pushed together.',
  materials: ['rubble in lime mortar', 'poros blocks', 'reused marble', 'curved clay tiles', 'lead on the minaret (assumed)'],
  lookFor: [
    { label: 'First gate', note: 'Low and plain, under a flat vault of small stones.', at: [0, 6, 14] },
    { label: 'Second gate', note: 'A round arch beside a square tower. The tower commands the last steps of the climb.', at: [0, 8, 7.6] },
    { label: 'Third gate', note: 'The Byzantine gate, five hundred years old by now and still in use.', at: [0, 9.4, 0] },
    { label: 'Mosque', note: 'One dome over a square room, a porch and a thin round minaret. It stands within the third wall and is still there. The Ministry of Culture puts it between 1458 and 1687.', at: [3.3, 11.8, -13.2] },
    { label: 'Round gun holes', note: 'The first wall has a few round openings low down for small guns. Large guns came later.', at: [7, 3.2, 13.9] },
  ],
  modelledOn:
    'The western approach of Acrocorinth, from Corinth III.2 (Carpenter and Bon, 1936), whose authors give the ditch, the fine front of the second gate and most of the gun platforms to the Venetians. The Turkish traveller Evliya Celebi came in 1668, and Jacob Spon and George Wheler in the 1670s; they describe the village with its mosques and churches. The houses here are restored, and there were many more.',
  influences: ['venetian-bastions'],
  revisions: [
    {
      year: 1700,
      note:
        'Venice held the rock from 1687 to 1715. Its engineers cut a dry ditch before the first gate, with a plank bridge that could be taken up, squared bastions at both ends, and platforms for guns along all three walls. The second gate has a new front of squared poros. Inside there is a barrack: at 17 by 6 metres the model is smaller than the real ones. The mosque serves as a store for munitions.',
    },
    {
      year: 1765,
      note:
        'An Ottoman army took the rock back in July 1715, after a short siege; a powder store blew up, and many soldiers and townspeople were killed or sold as slaves. Richard Chandler, who came in 1765, found the village inside almost wholly in ruins and nearly empty. A later traveller was told that six men kept the castle, and that they were away at the harvest.',
    },
  ],
  build(b) {
    const ven = b.since(1700), late = b.since(1765);
    rock(b, { ditch: ven, ward: tint(P.rendzinaSoil, 0.03) });
    const road = tint(P.cobble, 0.05);
    if (ven) way(b, [[0, 2.26, 13.8], [0, climb(6.5) + 0.07, 6.5], [0, climb(1) + 0.07, 1], [0, WARD + 0.07, -1.5], [0, WARD + 0.07, -5]], 3, road);
    else straightWay(b, road);
    mosque(b);
    const w = tint(P.rubble, 0.06), lime = tint(P.limewash, -0.05);
    house(b, 4.6, 3.8, late ? 2.8 : 4.6, [-16.6, WARD, -6.4], { wall: lime, seed: 21, windows: [-1.4, 1.4], form: late ? 'none' : 'hip', broken: 0.6 });
    house(b, 4.2, 3.6, 2.8, [-11, WARD, -6.2], { wall: w, seed: 22, windows: [1.3], door: -0.5, form: late ? 'none' : 'gable', broken: 0.7 });
    if (!ven) {
      house(b, 5, 4.2, 4.4, [-16.4, WARD, -14.6], { wall: w, seed: 23, windows: [-1.5, 1.5], form: 'hip' });
      house(b, 4.4, 4, 2.8, [-10.8, WARD, -15], { wall: lime, seed: 24, windows: [1.4], door: -0.5 });
      house(b, 4, 3.6, 2.7, [-5.6, WARD, -15.2], { wall: w, seed: 25, windows: [1.2], door: -0.6 });
      house(b, 4, 3.4, 2.7, [-4.6, WARD, -8.8], { wall: lime, seed: 26, windows: [1.2], door: -0.6, rotY: 0.3 });
      b.tree(5, { kind: 'cypress', at: [-13.4, WARD, -10.6] });
    } else barrack(b, { roof: true });
    // houses between the gates
    house(b, 4.2, 3, 2.6, [9.4, 2.9, 3.4], { wall: w, seed: 27, windows: [1.2], door: -0.6, form: late ? 'none' : 'gable', broken: 0.7 });
    b.cyl(0.6, 0.75, P.marble, { at: [-1.6, WARD, -7], segs: 10, ...Q });
    b.cyl(0.42, 0.04, SHADE, { at: [-1.6, WARD + 0.75, -7], segs: 10, ...Q });
    pot(b, [-8.4, WARD + 0.05, -6.2], 0.32);
    donkey(b, [-6.6, WARD, -5.8], 1.8, { panniers: true });
    b.collider(4.6, 3.8, { at: [-16.6, 0, -6.4] });
    b.collider(4.2, 3.6, { at: [-11, 0, -6.2] });
    if (ven) {
      for (const x of [-18.3, -14.5, -11.2]) cannon(b, x, 11.2, -1.5);
      for (const x of [10.9, 14.7, 17.9]) cannon(b, x, 11.2, -1.5);
      for (const x of [-15.2, -11.7, -8.2]) cannon(b, x, 8, 6.7);
    }
    scrub(b, rockH(ven), [[-12, 10.2], [8, 10.6], [11, 10], [-15, 10.6], [6, 4.4], [-14, 3.6], [15, 3]]);
    castle(b, { second: ven ? 'venetian' : 'old', first: true, guns: ven ? 'many' : 'few', ditch: ven, keep: true });
  },
};
