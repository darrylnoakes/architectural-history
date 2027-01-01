import { P, donkey, tint, tipTruck, waterJars, type BuildingDef } from '@ah/kit';
import { Bag, Paint, blackTop, boxes, floor, heap, jar, pitWalls, type Bx, type Rect, type V } from './shared';

/*
 * The house stands across the front (z 3 to 9, veranda to 11.4), the dig behind it: a sheet of gravel over
 * ground dug 1.9 m deep, x -14.5 to 10, z -14.5 to -1.5, with twelve open graves in it.
 */
const SHEET: Rect = [-14.8, 10.2, -15.0, -0.9], DEPTH = 1.6;

export const digHouse: BuildingDef = {
  id: 'dig-house',
  name: 'Archaeologists’ camp',
  style: 'Mud-brick excavation house',
  date: '1894 to c. 1935',
  summary:
    'The latest people to dig in the cemetery came for knowledge, and for objects. They live beside the work in a row of mud-brick rooms run up in a few days, with vaults because timber is dear, and cover the yard with numbered pots. ' +
    'Behind the house the graves are opened one by one in a grid, planned, emptied and left. The digging was done by hired men and boys, paid by the day with a reward for each find; the experienced ones came from the town of Qift near by, and their descendants, the Quftis, have led workmen on digs all over Egypt since. ' +
    'By agreement the finds were divided: Cairo chose first, and the rest went to the museums and subscribers abroad who had paid.',
  materials: ['mud brick, unplastered', 'reed and palm ribs', 'packing cases', 'canvas', 'iron rails (from about 1912)'],
  modelledOn:
    'The camps of W. M. Flinders Petrie at Naqada in the winter of 1894 to 1895, with J. E. Quibell at Ballas near by, and at Dendera in 1898, as he and his colleagues describe them. The plan and the vaulted roofs are not a copy of either. Pots and other finds from Naqada and Ballas went to more than thirty museums and collections, among them Cairo, London, Oxford, Berlin and Philadelphia.',
  revisions: [
    { year: 1912, note: 'Light railways with tipping trucks, borrowed from the sugar estates and quarries, now carry the spoil away from the larger digs. Before that it went in baskets on boys’ shoulders.' },
    { year: 1983, note: 'An iron store, a fence and a guard’s hut stand beside the old house. A law of 1983 made antiquities the property of the state. Foreign expeditions could still be given up to a tenth of what they found, until that too was ended in 2010; nearly everything now stays in Egypt, much of it in local stores like this.' },
  ],
  lookFor: [
    { label: 'Row of vaulted rooms', note: 'Each a little wider than a bed. Petrie’s wife Hilda and his students lived in rows of huts like this, through the cool months only: digs ran from about November to March.', at: [-5.57, 3.2, 8.0] },
    { label: 'Numbered pots', note: 'Every pot was marked in ink with the number of its grave. From about nine hundred such groups Petrie worked out, around 1899, which kinds were earlier and which later.', at: [-11.6, 1.5, 12.6] },
    { label: 'Open graves', note: 'Each grave is cleared to its floor and drawn before anything is lifted. What was not noted then is lost.', at: [-6.5, 0.2, -5.5] },
    { label: 'Drawing table', note: 'A board, a tape and a straight edge. The plan is made on the spot, outside, because the light is better.', at: [1.6, 1.0, 13.4] },
    { label: 'Spoil heap', note: 'The gravel from the graves. Later archaeologists sieve such heaps again for beads and bones their forerunners missed.', at: [13.4, 1.9, -8.2] },
  ],
  build(b) {
    const rail = b.since(1912), store = b.since(1983);
    const brick = P.mudBrickEgypt, plaster = P.mudPlasterNile;

    // ---- the dig: one sheet of gravel with the graves cut in it, in rows
    const [sx0, sx1, sz0, sz1] = SHEET;
    b.dig([[sx0 + 0.6, sz0 + 0.6], [sx1 - 0.6, sz0 + 0.6], [sx1 - 0.6, sz1 - 0.6], [sx0 + 0.6, sz1 - 0.6]], DEPTH + 0.35, { slope: 1.5, color: P.desertGravel });
    const holes: Rect[] = [], depths: number[] = [];
    for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) {
      const x = -11.4 + i * 5.7 + (r % 2 ? 0.7 : 0), z = -12.4 + r * 4.3, w = 1.5 + ((i * 7 + r * 3) % 4) * 0.28, d = 1.9 + ((i * 3 + r * 5) % 3) * 0.35;
      holes.push([x - w / 2, x + w / 2, z - d / 2, z + d / 2]);
      depths.push([1.0, 1.35, DEPTH, 1.15, 0.9][(i * 2 + r * 3) % 5]);
    }
    const Y = 0.1;
    floor(b, [[sx0, sz1], [-6, sz1 + 0.5], [2, sz1 + 0.2], [sx1, sz1], [sx1 + 0.4, -7], [sx1, sz0], [0, sz0 - 0.4], [sx0, sz0], [sx0 - 0.4, -8]], Y, 0.16, P.desertGravel, holes);
    b.deck(sx1 - sx0, sz1 - sz0, Y, { at: [(sx0 + sx1) / 2, 0, (sz0 + sz1) / 2] });
    const W = new Bag(), F = new Bag(), Pt = new Paint(), Mat = new Bag();
    holes.forEach(([x0, x1, z0, z1], i) => {
      const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = (x1 - x0) / 2, d = (z1 - z0) / 2, y = -depths[i];
      pitWalls(W, [cx, cz], [[w, d], [w, -d], [-w, -d], [-w, d]], y, Y);
      F.box([cx, y - 0.02, cz, w * 2, 0.03, d * 2]);
      for (let k = 0; k < 1 + (i % 3); k++) blackTop(Pt, 0.13 + 0.02 * (k % 3), [x0 + 0.28 + (k % 2) * 0.42, y, z0 + 0.35 + k * 0.4], 2.4 + (k % 3) * 0.3, 5);
      if (i % 2) Mat.box([cx + w * 0.35, y, cz, w * 0.8, 0.09, d * 1.1]);
      b.collider(w * 2, d * 2, { at: [cx, 0, cz] });
    });
    W.put(b, tint(P.desertGravel, -0.1));
    F.put(b, tint(P.desertGravel, -0.16));
    b.loose(() => {
      Mat.put(b, tint(P.reedMat, -0.12));
      Pt.put(b);
    });
    // pegs and string of the grid, and two striped poles
    const Pg: Bx[] = [], St = new Bag();
    for (let i = 0; i < 5; i++) for (let r = 0; r < 4; r++) Pg.push([-14.2 + i * 5.7, Y, -14.5 + r * 4.3, 0.06, 0.4, 0.06]);
    for (let r = 0; r < 4; r++) St.box([-2.8, Y + 0.33, -14.5 + r * 4.3, 22.8, 0.025, 0.025]);
    for (let i = 0; i < 5; i++) St.box([-14.2 + i * 5.7, Y + 0.33, -8.05, 0.025, 0.025, 12.9]);
    b.loose(() => {
      boxes(b, Pg, P.oak);
      St.put(b, P.white);
      for (const [x, z] of [[-8.6, -9.9], [2.9, -5.6]]) for (let k = 0; k < 4; k++) b.box(0.05, 0.45, 0.05, k % 2 ? P.white : P.reliefRed, { at: [x, Y + k * 0.45, z] });
    });
    // the level on its three legs, a ladder, baskets
    const tx = -5.8, tz = -10.0;
    b.loose(() => {
      for (const a of [0, 2.1, 4.2]) b.beam([tx + Math.sin(a) * 0.5, Y, tz + Math.cos(a) * 0.5], [tx, 1.4, tz], 0.05, 0.05, P.oak);
      b.box(0.16, 0.18, 0.34, P.bronze, { at: [tx, 1.4, tz] });
    });
    const [lx0, , , lz1] = holes[7];
    b.loose(() => {
      for (const s of [0.1, 0.5]) b.beam([lx0 + s, -depths[7], lz1 - 0.5], [lx0 + s, 0.8, lz1 + 0.05], 0.05, 0.05, P.palmLog);
    });
    const Bk = new Bag();
    for (const [x, z] of [[-8.2, -6.0], [-7.7, -5.6], [3.4, -10.0], [8.4, -6.0], [11.0, -4.4]]) Bk.box([x, 0.1, z, 0.42, 0.3, 0.42]);
    b.loose(() => Bk.put(b, P.reedMat));

    // ---- spoil heaps at the side and the back
    const S = new Bag(), S2 = new Bag();
    heap(S, 5.0, 9.5, 2.0, [13.6, 0, -8.4], 0.05, 1);
    heap(S2, 3.6, 3.4, 1.2, [13.4, 0, -2.2], 0.4, 2);
    heap(S2, 6.0, 1.9, 0.8, [-8.0, 0, -15.9], 0, 3);
    b.solid(() => S.put(b, tint(P.desertSand, -0.03)));
    S2.put(b, tint(P.desertGravel, 0.04));

    // ---- the house: six rooms side by side under vaults, a kitchen with a flat roof at the end
    const n = 6, rw = 2.75, hx = -4.2, hz = 5.6, hd = 5.4, wh = 2.1, zf = hz + hd / 2;
    b.brickVault(rw, hd, 1.0, brick, { at: [hx, 0, hz], n, walls: wh, rings: 2, front: { kind: 'door', w: 0.85, h: 1.85, color: tint(P.oak, -0.12), shape: 'segmental' }, back: 'wall' });
    const x0 = hx - (n * rw) / 2, x1 = hx + (n * rw) / 2;
    const Win: Bx[] = [];
    for (let i = 0; i < n; i++) Win.push([x0 + (i + 0.5) * rw, 1.55, hz - hd / 2 - 0.02, 0.45, 0.45, 0.06]);
    boxes(b, Win, P.windowDark, { jitter: false });
    const kw = 3.4, kx = x1 + kw / 2;
    b.batterWall(kw, 2.7, hd, plaster, { at: [kx, 0, hz], batter: { front: 0.02, back: 0.02, side: 0 }, door: { w: 0.85, h: 1.85, color: tint(P.oak, -0.12), frame: false } });
    b.mudRoof(kw, hd - 0.1, plaster, { at: [kx, 2.7, hz], parapet: 0.3 });
    // two rope beds on that roof, and the steps up to it
    for (const x of [-0.75, 0.75]) {
      b.loose(() => {
        b.box(0.85, 0.1, 1.9, P.reedMat, { at: [kx + x, 3.2, hz - 0.8] });
        boxes(b, [[-0.38, 0.9], [0.38, 0.9], [-0.38, -0.9], [0.38, -0.9]].map(([u, v]) => [kx + x + u, 2.86, hz - 0.8 + v, 0.07, 0.42, 0.07] as Bx), P.palmLog);
        b.box(0.8, 0.07, 1.3, x > 0 ? P.white : P.doorRed, { at: [kx + x, 3.3, hz - 0.6] });
      });
    }
    b.stairs(0.9, 2.75, 4.2, 11, brick, { at: [kx + kw / 2 + 0.5, 0, hz + 0.6] });
    b.box(0.5, 0.8, 0.5, brick, { at: [kx - 1.1, 2.8, hz + 1.9] }); // the kitchen flue

    // the veranda of reeds on palm posts
    const vd = 2.5, posts: Bx[] = [];
    for (let i = 0; i <= n; i++) posts.push([x0 + 0.15 + (i * (n * rw - 0.3)) / n, 0, zf + vd, 0.13, 2.25, 0.13]);
    boxes(b, posts, P.palmLog);
    b.box(n * rw + 0.2, 0.1, 0.12, P.palmLog, { at: [hx, 2.2, zf + vd] });
    b.group({ at: [hx, 2.38, zf + vd / 2 + 0.05], rot: [0.05, 0, 0] }, () => { b.box(n * rw + 0.7, 0.09, vd + 0.5, P.reedMat); });
    const ribs: Bx[] = [];
    for (let i = 0; i < 12; i++) ribs.push([x0 + 0.5 + i * 1.42, 2.49, zf + vd / 2 + 0.05, 0.06, 0.05, vd + 0.5]);
    boxes(b, ribs, tint(P.reedMat, -0.1));
    // deck chairs, a long table for sorting, packing cases waiting for the boat
    b.loose(() => {
      boxes(b, [[-9.0, 0.72, zf + 1.3, 2.4, 0.07, 0.8], [-10.0, 0, zf + 1.3, 0.1, 0.72, 0.7], [-8.0, 0, zf + 1.3, 0.1, 0.72, 0.7]], P.oak);
      boxes(b, [[-2.8, 0, zf + 0.7, 1.1, 0.7, 0.8], [-1.6, 0, zf + 0.7, 0.9, 0.55, 0.7], [-2.7, 0.7, zf + 0.7, 0.8, 0.5, 0.6], [2.6, 0, zf + 0.75, 1.1, 0.65, 0.8]], tint(P.pine, 0.02));
    });
    const Q = new Bag();
    for (let i = 0; i < 5; i++) jar(Q, 0.12, 0.34, [-9.9 + i * 0.45, 0.79, zf + 1.3 + (i % 2) * 0.2]);
    b.loose(() => Q.put(b, P.terracotta));

    // ---- the yard: shelves of pots, each with its pale mark, the drawing table, water, a donkey
    const shelves: Bx[] = [], Tag = new Bag(), Pots = new Paint();
    for (const z of [12.4, 14.7]) {
      const x = -11.8;
      for (const y of [0.35, 0.95, 1.55]) shelves.push([x, y, z, 5.2, 0.06, 0.55]);
      for (const u of [-2.5, -0.85, 0.85, 2.5]) shelves.push([x + u, 0, z, 0.1, 1.6, 0.5]);
      for (const [k, y] of [0.41, 1.01, 1.61].entries()) for (let i = 0; i < 8; i++) {
        const u = -2.17 + i * 0.62, r = 0.13 + 0.03 * ((i * 5 + k * 3) % 3), v: V = [x + u, y, z];
        if ((i + k) % 3 === 0) blackTop(Pots, r, v, 2.5, 5); else jar(Pots.of((i + k) % 3 === 1 ? 0xc4a17c : 0xa9583c), r * 1.05, 0.28 + 0.05 * ((i + k * 2) % 4), v, 5);
        Tag.flat(x + u - 0.05, x + u + 0.05, y + 0.12, y + 0.18, z + r * 1.06);
      }
    }
    b.loose(() => {
      boxes(b, shelves, P.pine);
      Pots.put(b);
      Tag.put(b, P.white);
      boxes(b, [[1.6, 0.76, 13.4, 1.5, 0.05, 1.0], [1.0, 0, 13.4, 0.08, 0.76, 0.8], [2.2, 0, 13.4, 0.08, 0.76, 0.8], [1.6, 0, 14.5, 0.45, 0.45, 0.4]], P.oak);
      b.box(1.1, 0.02, 0.75, P.white, { at: [1.6, 0.81, 13.4], rotY: 0.08 });
    });
    waterJars(b, [6.6, 0, 11.6], 0, { kind: 'zir', n: 2 });
    donkey(b, [-3.8, 0, 14.6], 1.3, { panniers: P.reedMat });
    const Yw: Bx[] = [[-16.6, 0, 9.4, 0.4, 1.1, 13.6], [-9.4, 0, 16.3, 14.0, 1.1, 0.4], [6.6, 0, 16.3, 9.4, 1.1, 0.4]];
    boxes(b, Yw, brick);
    // two paraffin lamps under the veranda
    for (const x of [-8.6, 1.2]) {
      b.loose(() => {
        b.cyl(0.07, 0.2, P.windowLit, { at: [x, 1.95, zf + 1.3], segs: 6, jitter: false });
        b.cone(0.13, 0.1, P.iron, { at: [x, 2.15, zf + 1.3], segs: 6 });
        b.light([x, 0.05, zf + 1.5], 4.2, 0xffc070);
      });
    }
    b.collider(n * rw + kw, hd, { at: [(x0 + x1 + kw) / 2, 0, hz] });
    for (const [x, , z, w, , d] of Yw) b.collider(w, d, { at: [x, 0, z] });
    for (const z of [12.4, 14.7]) b.collider(5.2, 0.6, { at: [-11.8, 0, z] });

    // ---- what came later, built last
    if (rail) tipTruck(b, [11.0, 0.1, -8.2], 0.03, { n: 2, track: 14.5 });
    if (store) {
      const o = { jitter: false } as const, x = 13.2, z = 11.0;
      boxes(b, [[x, 0, z, 6.0, 0.15, 5.0]], P.concrete, o);
      b.box(5.6, 2.8, 4.6, P.giSheet, { at: [x, 0.15, z], ...o });
      b.gable(5.6, 4.6, 0.8, tint(P.giSheet, -0.05), { at: [x, 2.95, z], overhang: 0.2, wall: P.giSheet, thick: 0.08, ...o });
      b.box(1.9, 2.3, 0.08, P.shutterGreenNile, { at: [x - 0.6, 0.15, z + 2.32], ...o });
      const ribsS: Bx[] = [];
      for (let i = 0; i < 9; i++) ribsS.push([x - 2.6 + i * 0.65, 0.15, z - 2.32, 0.06, 2.8, 0.05], [x + 2.82, 0.15, z - 2.1 + i * 0.52, 0.05, 2.8, 0.06], [x - 2.82, 0.15, z - 2.1 + i * 0.52, 0.05, 2.8, 0.06]);
      boxes(b, ribsS, tint(P.giSheet, -0.08), o);
      // the guard's hut and its lamp
      boxes(b, [[8.8, 0, 14.4, 1.9, 2.3, 1.9]], P.concrete, o);
      boxes(b, [[8.8, 2.3, 14.4, 2.3, 0.12, 2.3]], P.concreteRaw, o);
      b.box(0.8, 1.9, 0.05, P.hajjBlue, { at: [8.6, 0, 15.37], ...o });
      b.box(0.6, 0.5, 0.05, P.windowDark, { at: [7.83, 1.1, 14.4], rotY: -Math.PI / 2, ...o });
      b.cyl(0.05, 4.6, P.iron, { at: [10.3, 0, 15.6], segs: 5, ...o });
      b.box(0.5, 0.1, 0.18, P.windowLit, { at: [10.3, 4.55, 15.7], ...o });
      b.light([10.3, 0.05, 15.4], 6, 0xe4ecff);
      // iron posts and wire round the dig
      const Po: Bx[] = [], Wi: Bx[] = [];
      for (let i = 0; i <= 9; i++) Po.push([-17 + i * 3.78, 0, -16.8, 0.07, 1.7, 0.07]);
      for (let i = 1; i <= 5; i++) Po.push([-17, 0, -16.8 + i * 3.7, 0.07, 1.7, 0.07], [17, 0, -16.8 + i * 3.7, 0.07, 1.7, 0.07]);
      for (const y of [0.6, 1.1, 1.6]) Wi.push([0, y, -16.8, 34, 0.025, 0.025], [-17, y, -7.5, 0.025, 0.025, 18.6], [17, y, -7.5, 0.025, 0.025, 18.6]);
      boxes(b, Po, P.iron, o);
      boxes(b, Wi, P.steel, o);
      b.collider(6, 5, { at: [x, 0, z] });
      b.collider(1.9, 1.9, { at: [8.8, 0, 14.4] });
    }
  },
};
