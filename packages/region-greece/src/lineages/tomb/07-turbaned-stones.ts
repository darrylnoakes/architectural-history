import { P, mix, tint, type BuildingDef } from '@ah/kit';
import { Bag, EARTH, boxes, cypresses, hash, lamp, scrub, stones, type Bx, type V } from './shared';

/*
 * The front (+Z) looks away from Mecca. Graves lie along X, heads at +X: a body on its right side then faces -Z.
 * The open tomb is 4.4 m square, its middle at x = -5, z = -4.6.
 */
const TX = -5, TZ = -4.6, S = 4.4, HA = 3.1;
/** x, z, length, man or woman */
const GRAVES: [number, number, number, 'm' | 'w'][] = [
  [1.2, -8.8, 1.9, 'm'], [4.6, -9.0, 1.8, 'w'], [8.0, -8.7, 1.9, 'm'],
  [0.9, -6.3, 1.8, 'w'], [4.3, -6.5, 1.9, 'm'], [7.7, -6.2, 1.9, 'm'],
  [1.4, -3.9, 1.9, 'm'], [4.7, -3.8, 1.2, 'm'], [7.9, -4.0, 1.8, 'w'],
  [1.0, -1.3, 1.8, 'w'], [4.5, -1.4, 1.9, 'm'], [8.1, -1.2, 1.9, 'm'],
  [-8.0, 1.3, 1.9, 'm'], [-4.4, 1.1, 1.8, 'w'], [4.4, 1.3, 1.9, 'm'], [7.8, 1.4, 1.2, 'w'],
  [-8.2, 4.0, 1.8, 'w'], [-4.6, 3.8, 1.9, 'm'], [4.8, 4.0, 1.9, 'w'], [8.2, 3.9, 1.9, 'm'],
  [-7.8, 6.6, 1.9, 'm'], [-4.3, 6.5, 1.8, 'm'], [4.4, 6.7, 1.9, 'm'], [7.7, 6.5, 1.8, 'w'],
];

export const turbanedStones: BuildingDef = {
  id: 'turbaned-stones',
  name: 'Muslim graveyard',
  style: 'Ottoman',
  date: '1458 to 1821',
  summary:
    'The burial ground of the Muslims of the town, on open ground beside a road, under cypresses. Each grave has a stone at the head and another at the foot, and all lie across the direction of Mecca, so that the dead on their right side face it. ' +
    'A man’s headstone carried a turban or cap that showed his rank and calling. A woman’s might be carved with flowers. ' +
    'The Muslims of the town took refuge on the rock in 1821 and surrendered in January 1822 on terms that they might leave for Asia Minor. George Finlay, who joined the war in 1823 and wrote its history, says that they were attacked and killed while they waited for ships at Kenchreai. After the last Ottoman garrison left in 1823 no Muslim community lived here to tend the graves.',
  materials: ['marble and limestone, some of it from older buildings', 'plaster', 'lead or tile on the dome', 'cypresses'],
  modelledOn:
    'The general type of Ottoman towns: no Muslim graveyard of Corinth stands above ground. In a cemetery of the 1600s in the Panayia Field at Corinth, published by Arthur Rohn, Ethne Barnes and Guy Sanders in 2009, graves laid in the Muslim manner, heads to the south-west, were found beside Christian ones, 81 graves in all. The traveller Evliya Çelebi, here in 1668, tells of the tomb of a holy man, Gazi Ibrahim Baba, on the top of the rock, a place of pilgrimage. What it looked like is not known, and the open dome here is a common form chosen to stand for such a tomb.',
  lookFor: [
    { label: 'Turban stones', note: 'The head of a man’s stone was shaped like the turban or cap he had worn. The writing on the shaft is left out here.', at: [2.1, 1.5, -3.9] },
    { label: 'Women’s stones', note: 'Flat slabs with a pointed or rounded top, in the same rows as the men’s.', at: [5.6, 1.2, -9.0] },
    { label: 'Head and foot', note: 'A pair of stones marks each grave, the taller at the head. The gap between shows whether an adult or a child lies there.', at: [4.8, 0.5, -1.4] },
    { label: 'Open domed tomb', note: 'A dome on four piers over the grave of somebody honoured, left open so that rain and passers-by could reach it.', at: [TX, 5.4, TZ] },
    { label: 'Cypresses', note: 'The usual tree of Ottoman graveyards, evergreen, narrow and sweet-smelling.', at: [-9.6, 5, -8.8] },
  ],
  build(b) {
    const cut = b.cutaway, st = P.marble, lime = tint(P.limewash, -0.02), c = P.porosStone;
    // ---- the open tomb: four piers, pointed arches, eight sides, dome
    b.box(S + 0.9, 0.24, S + 0.9, P.citadelStone, { at: [TX, 0, TZ], jitter: false });
    b.group({ at: [TX, 0.24, TZ] }, () => {
      const e = S / 2 - 0.3;
      b.archWall(S, HA, 0.6, c, { at: [0, 0, -e], openings: 1, openW: 2.9, openH: 2.65, shape: 'pointed' });
      b.archWall(S - 1.2, HA, 0.6, tint(c, -0.02), { at: [-e, 0, 0], facing: '-x', openings: 1, openW: 2.9, openH: 2.65, shape: 'pointed' });
      if (cut) {
        // the two near arches are cut down to the feet of the piers
        boxes(b, [[e, 0, e, 0.62, 1.0, 0.62], [-e, 0, e, 0.6, HA, 0.6], [e, 0, -e + 0.6, 0.6, 1.2, 0.02]], c);
      } else {
        b.archWall(S, HA, 0.6, c, { at: [0, 0, e], openings: 1, openW: 2.9, openH: 2.65, shape: 'pointed' });
        b.archWall(S - 1.2, HA, 0.6, tint(c, -0.02), { at: [e, 0, 0], facing: '+x', openings: 1, openW: 2.9, openH: 2.65, shape: 'pointed' });
      }
      const R = 2.0, dome: [number, number][] = [], ds = cut ? { start: Math.PI * 0.75, sweep: Math.PI } : {};
      for (let i = 0; i <= 7; i++) { const a = (i / 7) * (Math.PI / 2); dome.push([(R + 0.04) * Math.cos(a), R * 0.92 * Math.sin(a)]); }
      if (!cut) boxes(b, [[0, HA, 0, S + 0.24, 0.16, S + 0.24]], tint(c, 0.03));
      else boxes(b, [[0, HA, -e - 0.02, S + 0.24, 0.16, 0.84], [-e - 0.02, HA, 0.41, 0.84, 0.16, S - 0.58]], tint(c, 0.03));
      const T = new Bag(), n = 8, o = (k: number, r: number, y: number): V => { const a = ((k + 0.5) / n) * Math.PI * 2; return [Math.sin(a) * r, y, Math.cos(a) * r]; };
      const ks = cut ? [3, 4, 5, 6] : [0, 1, 2, 3, 4, 5, 6, 7];
      for (const k of ks) {
        T.quad(o(k, 2.2, HA + 0.16), o(k + 1, 2.2, HA + 0.16), o(k + 1, 2.2, HA + 0.78), o(k, 2.2, HA + 0.78));
        T.quad(o(k, 2.2, HA + 0.78), o(k + 1, 2.2, HA + 0.78), o(k + 1, 1.8, HA + 0.78), o(k, 1.8, HA + 0.78));
      }
      T.put(b, tint(c, -0.01), { jitter: false });
      b.lathe(dome, P.lead, { at: [0, HA + 0.78, 0], segs: cut ? 9 : 18, ...ds });
      if (cut) b.lathe(dome.map(([r, h]): [number, number] => [r * 0.92, h * 0.92]), lime, { at: [0, HA + 0.78, 0], segs: 9, ...ds });
      if (!cut) {
        b.lathe([[0.1, 0], [0.05, 0.15], [0.11, 0.28], [0.03, 0.4], [0.02, 0.6]], P.bronze, { at: [0, HA + 0.76 + R * 0.92, 0], segs: 6 });
      }
      // the grave under it
      b.box(2.3, 0.3, 1.2, tint(st, -0.05), { at: [0, 0, 0] });
      b.box(2.0, 0.42, 0.8, st, { at: [0, 0.3, 0] });
    });
    // ---- the rows
    const M = new Bag(), W = new Bag(), H = new Bag();
    GRAVES.forEach(([x, z, l, who], i) => {
      const r = (hash(i, 1) - 0.5) * 0.12, small = l < 1.5, k = small ? 0.72 : 0.92 + 0.2 * hash(i, 2), hx = x + l / 2, fx = x - l / 2, zz = (d: number) => z - Math.sin(r) * d;
      H.box([x, -0.02, z, l - 0.1, 0.13 + 0.06 * hash(i, 5), 0.8], r);
      const w = 0.17 * k, h = 1.0 * k, y = 0;
      if (who === 'm') {
        M.box([hx, y, zz(l / 2), 0.15, h, w * 1.7], r);
        // neck, then the folds of the turban
        const tall = i % 3 === 0;
        W.turn(tall ? [[0.07, h], [0.1, h + 0.04], [0.19, h + 0.1], [0.2, h + 0.2], [0.13, h + 0.26], [0.11, h + 0.42], [0, h + 0.46]] : [[0.07, h], [0.1, h + 0.04], [0.21, h + 0.1], [0.22, h + 0.21], [0.13, h + 0.31], [0, h + 0.34]], 8, [hx, y, zz(l / 2)]);
      } else {
        const Y = h + 0.02, hw = 0.2 * k, t = 0.065, zc = zz(l / 2);
        M.box([hx, y, zc, t * 2, Y, hw * 2], r);
        for (const s of [1, -1]) M.tri([hx + s * t, Y, zc - hw], [hx + s * t, Y, zc + hw], [hx + s * t, Y + 0.24 * k, zc]);
        for (const s of [1, -1]) M.quad([hx - t, Y, zc + s * hw], [hx + t, Y, zc + s * hw], [hx + t, Y + 0.24 * k, zc], [hx - t, Y + 0.24 * k, zc]);
      }
      M.box([fx, y, zz(-l / 2), 0.11, h * 0.62, w * 1.7], r + (hash(i, 9) - 0.5) * 0.2);
    });
    H.put(b, mix(EARTH, P.summerGrass, 0.45));
    b.lasting(() => { M.put(b, tint(st, -0.03)); });
    b.lasting(() => { W.put(b, st); });
    // ---- a low broken wall along the road, with a gap for the path; reused blocks at its ends
    const B: Bx[] = [];
    for (const s of [1, -1]) {
      b.ashlar(8.6, 0.85, 0.5, P.fieldStone, { at: [s * 6.5, 0, 10.4], manner: 'rubble', only: ['+z', '-z'], stones: 60, seed: 3 + s });
      b.collider(8.6, 0.5, { at: [s * 6.5, 0, 10.4] });
      B.push([s * 2.0, 0, 10.4, 0.55, 1.05, 0.6]);
    }
    boxes(b, B, P.porosStone);
    b.box(2.4, 0.04, 14, mix(EARTH, P.wadiGravel, 0.5), { at: [0, 0, 3.6], jitter: false });
    // an old column drum, lying where it was left
    b.lasting(() => { b.log(0.34, 0.9, tint(P.porosStone, 0.02), { at: [-1.9, 0.34, 8.7], rotY: 0.5, segs: 10 }); });
    b.collider(S, S, { at: [TX, 0, TZ] });
    lamp(b, [TX + 1.55, 0.24, TZ + 0.4], 2.2);
    cypresses(b, [[-9.6, -8.8, 9.2], [-9.8, -1.2, 8.2], [-1.6, -8.9, 8.8], [10.2, -10.0, 8.6], [10.4, -5.4, 8.0], [-10.2, 8.4, 7.6], [-10.4, 3.2, 7.4]]);
    scrub(b, [[-6.6, 9.0, 0.3], [6.4, -10.6, 0.35], [-2.2, 4.8, 0.3], [10.2, 8.4, 0.35]]);
    stones(b, [[2.4, 8.9, 0.35], [-10.4, 5.2, 0.4]], P.fieldStone);
  },
};
