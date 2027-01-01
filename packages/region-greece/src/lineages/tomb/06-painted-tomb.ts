import { P, mix, sarcophagus, tint, type BuildingDef } from '@ah/kit';
import { Bag, EARTH, boxes, cypresses, heap, lamp, pots, scrub, slabBox, stones, type Bx, type V } from './shared';

/*
 * 8 m wide and 7 m deep. Walls 0.6 m thick, floor at y = F. A front room with a couch on each side (z = 2.9 to -0.4) and
 * a back room with three burial places (z = -0.8 to -2.9). Opened, the roof is off and the +X side is cut down.
 */
const T = 0.6, X = 4, Z = 3.5, F = 0.2, H = 3.3, ZI = -0.6, ix = X - T;

export const paintedTomb: BuildingDef = {
  id: 'painted-tomb',
  name: 'Family tomb by the road',
  style: 'Roman, painted chamber tomb',
  date: 'about AD 60 to 550',
  summary:
    'A house for the dead of one household, built where travellers on the road would see it. The colony of 44 BC brought the custom: one family, its freed slaves and their children shared a chamber, some as ashes in urns and others laid out whole. ' +
    'The front room had couches where the living ate and drank with the dead on their feast days. Some had walls plastered white and painted. ' +
    'Later generations went on using such tombs for four or five hundred years. When the people of the town became Christians they opened the floors and buried there, often ten or twenty to a tomb, and mostly without gifts.',
  materials: ['poros limestone', 'mortared rubble', 'painted lime plaster', 'roof tiles', 'fired clay and glass urns'],
  modelledOn:
    'The two rooms and the pair of couches follow the Painted Tomb in the northern cemetery of Corinth, dug by Rebecca Robinson in 1962 and published by Kathleen Slane in 2017. That tomb was cut into the face of a terrace. The urn niches are from the chamber tombs of the Koutsongila ridge at Kenchreai, the eastern harbour, studied by a team under Joseph Rife from 2002. Garlands are painted in tombs there too; their pattern here is assumed. The house front, with its pilasters and gable, is a general Roman type and was not found at either place.',
  influences: ['roman-colony'],
  revisions: [
    { year: 400, note: 'Christian families now bury in the floor under stone slabs, and outside along the wall under tiles.' },
  ],
  lookFor: [
    { label: 'House front', note: 'A door between pilasters under a small gable, like the front of a temple or a good house. The blank panel stands for a carved name.', at: [0, 3.9, 3.75] },
    { label: 'Dining couches', note: 'A pair of masonry couches, called a biclinium, for meals or toasts in memory of the dead.', at: [-2.8, 0.9, 1.2] },
    { label: 'Urn niches', note: 'Small arched holes in the wall, each for a jar of ashes. A wall full of them is called a columbarium, a dovecote.', at: [-3.35, 2.0, 1.3] },
    { label: 'Burial places', note: 'In the back room three bodies could lie in chests along the walls, under arches, with stone pillows for their heads.', at: [0, 1.2, -2.4] },
    { label: 'Painted garlands', note: 'Swags of leaves and red bands on white plaster, a quick and cheerful kind of painting found in tombs all over the empire.', at: [-1.6, 2.6, -0.3] },
  ],
  build(b) {
    const cut = b.cutaway, c = P.porosStone, pl = P.stucco, red = P.frescoRed, late = b.since(400), tiles = tint(P.terracotta, 0.02);
    const low = 0.55;
    b.box(2 * X + 0.5, 0.2, 2 * Z + 0.5, P.citadelStone, { at: [0, 0, 0], jitter: false });
    // ---- walls: front and west whole, back whole, east cut down when open
    b.ashlar(2 * X, H, T, c, { at: [0, F, Z - T / 2], only: ['+z'], stones: 70, seed: 2, openings: [{ w: 1.15, h: 2.05, color: cut ? null : tint(P.oak, -0.1), through: cut, reveal: 0.32 }] });
    b.ashlar(2 * X, H, T, tint(c, -0.03), { at: [0, F, -Z + T / 2], only: ['-z'], manner: 'rubble', stones: 80, seed: 3 });
    b.ashlar(T, H, 2 * Z - 2 * T, tint(c, -0.03), { at: [-X + T / 2, F, 0], only: ['-x'], manner: 'rubble', stones: 70, seed: 4 });
    b.ashlar(T, cut ? low : H, 2 * Z - 2 * T, tint(c, -0.03), { at: [X - T / 2, F, 0], only: ['+x'], manner: 'rubble', stones: cut ? 22 : 70, seed: 5 });
    // ---- the front: base, four pilasters, beam and gable
    const zf = Z, hp = H - 0.42, fine = tint(P.stucco, -0.02);
    const O: Bx[] = [[0, F + H - 0.42, zf + 0.06, 2 * X + 0.12, 0.42, 0.22], [0, F + H, zf - 0.2, 2 * X + 0.4, 0.14, 1.0]];
    for (const x of [-3.68, -1.3, 1.3, 3.68]) O.push([x, F, zf + 0.08, 0.62, 0.26, 0.24], [x, F + 0.26, zf + 0.06, 0.48, hp - 0.5, 0.18], [x, F + hp - 0.24, zf + 0.08, 0.62, 0.24, 0.24]);
    for (const s of [1, -1]) O.push([s * 0.68, F, zf + 0.05, 0.2, 2.25, 0.16]);
    O.push([0, F + 2.05, zf + 0.07, 1.56, 0.26, 0.2]);
    boxes(b, O, fine);
    b.box(1.5, 0.42, 0.07, P.marble, { at: [0, F + 2.36, zf + 0.02], jitter: false });
    b.box(1.5, 0.2, 0.6, P.citadelStone, { at: [0, 0, zf + 0.5] });
    const rise = 1.35, top = F + H + 0.14;
    b.pediment(2 * X + 0.4, rise, fine, { at: [0, top, zf - 0.1], d: 0.4, out: 0.28, ornaments: 'palmette', ornament: P.terracotta });
    b.group({ at: [0, F + H, 0] }, () => {
      const R = new Bag();
      R.quad([-X - 0.02, 0, -Z + 0.02], [X + 0.02, 0, -Z + 0.02], [0.001, rise, -Z + 0.02], [-0.001, rise, -Z + 0.02]);
      R.put(b, tint(c, -0.03), { jitter: false });
    });
    if (!cut) b.tileRoof(2 * X + 0.12, 2 * Z - 0.5, rise - 0.1, tiles, { at: [0, top - 0.02, -0.24], ridge: 'z', overhang: 0.12, wall: false, detail: 'low', system: 'laconian' });

    if (cut) {
      const dz = 2 * Z - 2 * T, W = new Bag(), A: Bx[] = [], D: Bx[] = [], G = new Bag(), N = new Bag(), J = new Bag(), J2 = new Bag(), zi1 = Z - T, zi0 = -Z + T;
      b.box(2 * ix, 0.05, dz, tint(c, 0.06), { at: [0, F, 0], jitter: false });
      // plaster on the inner faces
      W.box([-ix + 0.03, F, 0, 0.06, H, dz]);
      W.box([0, F, zi0 + 0.03, 2 * ix, H, 0.06]);
      for (const s of [1, -1]) W.box([s * 1.99, F, zi1 - 0.03, 2.82, H, 0.06]);
      W.box([0, F + 2.05, zi1 - 0.03, 1.16, H - 2.05, 0.06]);
      // the wall between, whole on the left and low on the right
      W.box([-1.98, F, ZI, 2.84, H, 0.36]);
      W.box([0, F + 2.15, ZI, 1.12, H - 2.15, 0.36]);
      W.box([0.62, F, ZI, 0.12, H, 0.36]);
      W.box([2.04, F, ZI, 2.72, low + 0.35, 0.36]);
      // couches with sloping tops
      for (const s of [1, -1]) {
        const x0 = s * ix, x1 = s * (ix - 1.25), za = ZI + 0.2, zb = zi1 - 0.35, y1 = F + 0.74, y0 = F + 0.52;
        W.quad([x0, y0, zb], [x1, y1, zb], [x1, y1, za], [x0, y0, za]);
        W.quad([x1, F, zb], [x1, F, za], [x1, y1, za], [x1, y1, zb]);
        W.quad([x0, F, zb], [x1, F, zb], [x1, y1, zb], [x0, y0, zb]);
        D.push([x1 - s * 0.02, F + 0.52, (za + zb) / 2, 0.06, 0.12, zb - za]);
      }
      // burial chests under arches in the back room
      W.box([0, F, zi0 + 0.45, 2.2, 0.78, 0.9]);
      W.box([-ix + 0.42, F, -1.75, 0.84, 0.78, 1.95]);
      W.box([ix - 0.42, F, -1.75, 0.84, 0.78, 1.95]);
      W.put(b, pl, { jitter: false });
      boxes(b, [[0, F + 0.78, zi0 + 0.5, 2.3, 0.1, 0.98], [-ix + 0.46, F + 0.78, -1.75, 0.92, 0.1, 2.05]], P.marble);
      // the third chest is open: a hollow with a pillow of stone
      A.push([ix - 0.42, F + 0.785, -1.75, 0.6, 0.01, 1.7]);
      boxes(b, A, tint(P.oak, -0.12), { jitter: false });
      b.box(0.56, 0.1, 0.3, c, { at: [ix - 0.42, F + 0.79, -2.4] });
      const arch = (w: number, h: number, f: (u: number, v: number) => V, B: Bag) => { const n = 6, r = w / 2, p: V[] = [f(-r, 0), f(r, 0)]; for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI; p.push(f(Math.cos(a) * r, h - r + Math.sin(a) * r)); } for (let i = 1; i + 1 < p.length; i++) B.tri(p[0], p[i], p[i + 1]); };
      const back = zi0 + 0.075, side = -ix + 0.075, mid = ZI + 0.195;
      arch(2.1, 1.5, (u, v) => [u, F + 0.9 + v, back], G);
      arch(1.7, 1.45, (u, v) => [side, F + 0.9 + v, -1.75 + u], G);
      G.put(b, mix(P.frescoOchre, pl, 0.55), { jitter: false });
      // rows of urn niches over the west couch and on the wall between
      const urns: V[] = [];
      for (const y of [1.15, 1.95]) for (let i = 0; i < 4; i++) { const z = 0.25 + i * 0.75; arch(0.44, 0.52, (u, v) => [side, F + y + v, z + u], N); urns.push([-ix + 0.12, F + y, z]); }
      for (const x of [-2.75, -1.95, -1.15]) { arch(0.44, 0.52, (u, v) => [x + u, F + 1.15 + v, mid], N); urns.push([x, F + 1.15, ZI + 0.24]); }
      N.put(b, tint(P.oak, -0.12), { jitter: false });
      urns.forEach(([x, y, z], i) => { if (i % 5 !== 4) (i % 3 ? J : J2).turn([[0.06, 0.01], [0.13, 0.16], [0.1, 0.27], [0.12, 0.3], [0, 0.35]], 7, [x + (x < -3 ? 0.03 : 0), y, z]); });
      b.loose(() => { J.put(b, P.terracotta); });
      b.loose(() => { J2.put(b, mix(P.glassGreen ?? P.water, pl, 0.4)); });
      // red bands and garlands
      const y2 = F + 2.95;
      D.push([side, F + 1.02, 1.3, 0.02, 0.06, 3.1], [side, y2, 1.3, 0.02, 0.07, 3.1], [-1.98, y2, mid, 2.7, 0.07, 0.02], [-1.98, F + 1.02, mid, 2.7, 0.06, 0.02], [0, y2, back, 6.6, 0.07, 0.02], [side, y2, -1.75, 0.02, 0.07, 2.0]);
      boxes(b, D, red, { jitter: false });
      const V2 = new Bag(), swag = (f: (u: number, v: number) => V) => { const n = 6; for (let i = 0; i < n; i++) { const g = (k: number) => -0.3 * Math.sin((k / n) * Math.PI), t = (k: number) => 0.05 + 0.07 * Math.sin((k / n) * Math.PI), u = (k: number) => -0.42 + (0.84 * k) / n; V2.quad(f(u(i), g(i) - t(i)), f(u(i + 1), g(i + 1) - t(i + 1)), f(u(i + 1), g(i + 1) + t(i + 1)), f(u(i), g(i) + t(i))); } };
      for (const x of [-2.8, -1.9, -1.0]) swag((u, v) => [x + u, F + 2.72 + v, mid + 0.012]);
      for (const z of [0.4, 1.3, 2.2]) swag((u, v) => [side + 0.012, F + 2.86 + v, z + u]);
      for (const x of [-2.4, 2.4]) swag((u, v) => [x + u, F + 2.6 + v, back + 0.012]);
      V2.put(b, tint(P.leafDark, 0.05), { jitter: false });
      // a small table, cups and lamps
      b.loose(() => { b.cyl(0.05, 0.55, P.bronze, { at: [0, F, 1.2], segs: 6 }); });
      b.loose(() => { b.cyl(0.36, 0.05, P.marble, { at: [0, F + 0.55, 1.2], segs: 10 }); });
      pots(b, [['bowl', 0.6, [0.1, F + 0.6, 1.25]], ['jug', 0.6, [-0.15, F + 0.6, 1.1]]], P.terracotta);
      lamp(b, [-0.02, F + 0.6, 1.4], 2.4);
      lamp(b, [0.5, F + 0.88, zi0 + 0.6], 2);
      if (late) {
        // slabs of graves let into the floor
        const q: Bx[] = [[0, F + 0.05, 0.75, 0.95, 0.05, 1.95], [0.35, F + 0.05, 2.35, 1.9, 0.05, 0.7], [0.75, F + 0.05, -1.6, 0.75, 0.05, 1.2], [-0.95, F + 0.05, -1.55, 0.85, 0.05, 1.2]];
        boxes(b, q, tint(P.citadelStone, 0.08), { jitter: false });
      }
    }
    b.collider(2 * X, 2 * Z);
    // ---- the road and the older graves beside it
    b.box(23, 0.05, 2.4, mix(P.wadiGravel, P.citadelStone, 0.3), { at: [0, 0, 9.6], jitter: false });
    sarcophagus(b, [7.4, 0, 3.6], Math.PI / 2, { len: 2.1, color: P.marble, garland: true });
    const H2 = new Bag();
    heap(H2, -7.6, 1.6, 2.2, 1.2, 0.3, 1.5);
    heap(H2, 7.4, -3.8, 2.1, 1.2, 0.28, 1.6);
    H2.put(b, tint(EARTH, -0.02));
    b.lasting(() => { boxes(b, [[-7.6, 0, 3.1, 0.62, 0.12, 0.4], [-7.6, 0.12, 3.1, 0.5, 0.95, 0.16], [7.4, 0, -2.4, 0.5, 0.8, 0.15]], P.marble); });
    cypresses(b, [[-9.4, -5.6, 8.4], [-6.8, -8.2, 7.4], [9.2, -8.0, 8.0], [10.2, -4.4, 7.0]]);
    scrub(b, [[-9.6, 6.2, 0.45], [4.8, -8.4, 0.45], [-2.2, -7.4, 0.4], [10, -0.6, 0.4]]);
    stones(b, [[-9.8, 0.4, 0.45], [5.6, 6.6, 0.4]], P.fieldStone);
    if (late) {
      const B = new Bag(), C = new Bag();
      for (const [x, z] of [[5.5, 1.4], [5.5, -1.2], [-5.4, -1.6]]) {
        for (let i = 0; i < 3; i++) for (const s of [1, -1]) { const a = z - 0.95 + i * 0.63 + 0.02, e = a + 0.59; B.quad([x + s * 0.38, 0, a], [x + s * 0.38, 0, e], [x, 0.5, e], [x, 0.5, a]); }
        for (const e of [1, -1]) B.tri([x - 0.36, 0, z + e * 0.94], [x + 0.36, 0, z + e * 0.94], [x, 0.49, z + e * 0.94]);
      }
      slabBox(C, [-5.4, 0, 1.4], 0.7, 1.9, 0.3, 0.1);
      C.box([-5.4, 0.3, 1.4, 0.8, 0.1, 2.0]);
      B.put(b, tint(P.terracotta, 0.05), { jitter: false });
      C.put(b, tint(P.citadelStone, 0.05), { jitter: false });
    }
  },
};
