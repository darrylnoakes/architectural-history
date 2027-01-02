import * as THREE from 'three';
import { P, pine, spread, tint, type Builder, type BuildingDef, type Vec3 } from '@ah/kit';
import { bicycle, block, flagpole, ground, person, railFence, sash } from './shared';

/*
 * The townsmen's school: a timber building of three storeys (12.8 × 10.6 m) plastered white, with false
 * corner stones and trim in pale blue plaster, a two-storey porch under an undulating gable, and an
 * eight-sided drum tower on a hipped tile roof. The tower and the one-storey back wing are the pieces
 * the revisions of 1937 and 2000 take off and put back, so they are built last.
 */
const W = 12.8, D = 10.6;
const CZ = -5; // centre of the main block
const X = W / 2;
const F = CZ + D / 2; // front wall
const K = CZ - D / 2; // back wall
const PL = 0.55;
const Y2 = PL + 3.15; // second floor
const Y3 = Y2 + 2.95; // third floor
const EV = Y3 + 2.7; // wall top
const ROOF = 2.1;
const T0 = EV + 0.55; // foot of the tower
const T1 = EV + ROOF + 0.45; // its open stage
const TW = 3.7; // across the flats
const TC = CZ;
const blue = P.giyofuBlue;
const deep = tint(P.giyofuBlue, -0.16);
const white = P.giyofuWhite;
const Q = { jitter: false } as const;

export const towerSchool: BuildingDef = {
  id: 'tower-school',
  name: 'Tower school',
  style: 'Early Meiji, pseudo-Western (giyofu)',
  date: '1874',
  summary:
    'The government’s Education Law of 1872 called for a primary school within reach of every child and left the towns to pay for it. Here the merchants subscribed the money themselves and wanted the result to look like the new age. ' +
    'Their master carpenter had seen little of the West beyond the treaty ports or pictures of them, so he built what he knew, a timber frame plastered like a storehouse under a tiled roof, and dressed it: corner “stones” of coloured plaster, round-headed windows of glass, a columned porch, and on top an eight-sided tower with a drum to beat the hours. ' +
    'The manner is called giyofu (擬洋風), imitation Western, and was mostly over by the end of the 1880s, as trained architects took over. ' +
    'It is also the first school in the town for everyone: girls and boys, townsmen and former samurai.',
  materials: ['timber frame', 'white lime plaster', 'tinted plaster trim', 'window glass', 'grey pantiles', 'granite footings'],
  modelledOn:
    'Two schools of Omi. From the former Kaichi School at Nagahama (1874), paid for almost wholly by the townspeople: three timber storeys, corner stones imitated in coloured plaster and the octagonal drum tower. From the Hakuunkan at Omihachiman (1877), the former Hachiman East School: the porch with a balcony under an undulating gable. Window shapes and colours are a likely mixture, not a record. The better-known Kaichi School of Matsumoto (1876) is a different school with the same name.',
  influences: ['giyofu'],
  lookFor: [
    { label: 'Drum tower', note: 'An eight-sided lookout on the roof. The drum inside told the hours to a town that had only just begun to live by the clock.', at: [0, T1 + 1.6, TC + TW / 2 + 0.3] },
    { label: 'Undulating gable (karahafu)', note: 'The one openly Japanese ornament, taken from castle palaces and temple gates and set over a Western balcony.', at: [0, Y2 + 2.95, F + 2.5] },
    { label: 'Corner stones that are not stone', note: 'Quoins imitated in raised, tinted plaster on a timber wall: the plasterer of storehouses doing masonry.', at: [X + 0.1, 5.2, F + 0.1] },
    { label: 'Round-headed sash windows', note: 'Glass was new and mostly imported, and arched windows were the plainest sign of the West.', at: [4.3, Y2 + 1.7, F + 0.15] },
    { label: 'Porch and balcony', note: 'Slim turned columns stand for the classical orders. From the balcony the headmaster could address the yard.', at: [2.4, 2.4, F + 2.6] },
  ],
  revisions: [
    { year: 1903, note: 'The town’s children had outgrown the building, and after thirty years the school moved to larger premises. The house became a girls’ practical school, then took in other uses.' },
    { year: 1937, note: 'When the building at Nagahama was moved to a new site in 1937, its tower and back part were taken off and much was altered. This one loses them in the same way, though it stays where it is.' },
    { year: 2000, note: 'The building has been repaired to its first form and the eight-sided tower built again. It is a registered cultural property, with a shop, a cafe table or two and rooms for exhibitions and meetings.' },
  ],
  build(b) {
    const later = b.since(1903);
    const cut = b.since(1937) && !b.since(2000);

    // ---- the yard: raked earth, a paved way, fence and gate
    ground(b, -15, 15, -20, 18.6, tint(P.earth, 0.15), 0.04);
    ground(b, -1.3, 1.3, F + 3.6, 18.6, P.paving, 0.08);
    b.sym((s) => {
      railFence(b, [s * 2.2, 18.4], [s * 14.8, 18.4], 1.3, white, { step: 0.9, rails: [0.35, 0.82], t: 0.09 });
      b.box(0.5, 2.3, 0.5, P.ishigaki, { at: [s * 1.95, 0, 18.4] });
      b.box(0.62, 0.14, 0.62, P.jinshanGranite, { at: [s * 1.95, 2.3, 18.4] });
      b.box(0.3, 0.42, 0.3, P.windowLit, { at: [s * 1.95, 2.44, 18.4], ...Q });
      b.pyramid(0.46, 0.46, 0.22, P.castIron, { at: [s * 1.95, 2.86, 18.4] });
      b.light([s * 1.95, 0, 18.4], 3.6, 0xffb060);
      block(b, s * 14.9 - 0.08, s * 14.9 + 0.08, -20, 18.4, 0, 1.6, P.sugiBoard);
    });
    block(b, -14.9, 14.9, -20.08, -19.92, 0, 1.6, P.sugiBoard);

    // ---- the body: granite footing, white plaster, bands of blue at each floor
    b.box(W + 0.5, PL, D + 0.5, P.ishigaki, { at: [0, 0, CZ] });
    b.box(W, EV - PL, D, white, { at: [0, PL, CZ] });
    b.box(W + 0.16, 0.34, D + 0.16, blue, { at: [0, PL, CZ], ...Q });
    for (const y of [Y2 - 0.14, Y3 - 0.14]) {
      b.box(W + 0.18, 0.24, D + 0.18, blue, { at: [0, y, CZ], ...Q });
      b.box(W + 0.34, 0.08, D + 0.34, white, { at: [0, y + 0.24, CZ], ...Q });
    }
    b.box(W + 0.22, 0.3, D + 0.22, blue, { at: [0, EV - 0.3, CZ], ...Q });
    // quoins, long and short by turns, of tinted plaster
    for (const [y0, y1] of [[PL + 0.38, Y2 - 0.16], [Y2 + 0.22, Y3 - 0.16], [Y3 + 0.22, EV - 0.32]]) {
      const n = 4, st = (y1 - y0) / n;
      for (let i = 0; i < n; i++) {
        const long = i % 2 === 0;
        for (const sx of [1, -1]) for (const sz of [1, -1]) {
          const lx = long ? 0.78 : 0.48, lz = long ? 0.48 : 0.78;
          b.box(lx, st - 0.07, lz, blue, { at: [sx * (X + 0.05 - lx / 2), y0 + i * st, CZ + sz * (D / 2 + 0.05 - lz / 2)], ...Q });
        }
      }
    }

    // ---- windows: round-headed, five to a floor in front, four on the sides and back
    const win = (x: number, y: number, z: number, f: '+z' | '-z' | '+x' | '-x', h: number) => {
      const p: Vec3 = [x, y, z];
      sash(b, 1.08, h, white, p, f, { cols: 2, rows: 3, round: true, border: 0.08, depth: 0.1 });
      hood(b, 1.08, h, p, f);
    };
    const plain: typeof win = (x, y, z, f, h) => {
      sash(b, 1.08, h, white, [x, y, z], f, { cols: 2, rows: 3, border: 0.08, depth: 0.1 });
      b.panel(1.4, 0.1, blue, { at: [x, y - 0.1, z], facing: f, depth: 0.12 });
    };
    const rows: [number, number][] = [[PL + 0.75, 2.05], [Y2 + 0.68, 1.95], [Y3 + 0.62, 1.7]];
    rows.forEach(([y, h], i) => {
      for (const x of [-4.9, -2.95, 2.95, 4.9]) win(x, y, F, '+z', h);
      // the back, and the top floor at the sides, make do with square heads and no hoods
      for (const x of spread(4, -X, X)) plain(x, y, K, '-z', h - 0.25);
      b.sym((s) => { for (const z of spread(4, K, F)) (i < 2 ? win : plain)(s * X, y, z, s > 0 ? '+x' : '-x', i < 2 ? h : h - 0.15); });
      if (i === 2) for (const x of [-0.62, 0.62]) win(x, y + 0.12, F, '+z', h - 0.12);
    });

    // ---- the doors: coloured glass in the fanlights
    for (const [y, h] of [[PL, 2.75], [Y2 + 0.12, 2.35]] as const) {
      b.panel(2.0, h, deep, { at: [0, y, F], shape: 'round', depth: 0.08 });
      b.panel(1.7, h - 1.0, tint(P.cedar, -0.05), { at: [0, y, F], depth: 0.12 });
      b.panel(0.05, h - 1.0, P.black, { at: [0, y, F], depth: 0.135 });
      b.sym((s) => b.panel(0.5, 0.85, P.windowDark, { at: [s * 0.43, y + h - 1.95, F], depth: 0.135 }));
      fan(b, 0.86, [0, y + h - 0.98, F + 0.1]);
    }

    // ---- the porch: slim columns, a balcony, and the undulating gable on its own posts
    const pz = F + 2.25;
    b.box(5.4, PL - 0.05, 2.7, P.jinshanGranite, { at: [0, 0, F + 1.35] });
    b.stairs(3.0, PL - 0.05, 0.9, 3, P.jinshanGranite, { at: [0, 0, F + 3.1] });
    for (const x of [-2.3, -1.05, 1.05, 2.3]) {
      column(b, [x, PL - 0.05, pz], Y2 - PL - 0.3, 0.13);
      if (Math.abs(x) > 2) column(b, [x, PL - 0.05, F + 0.25], Y2 - PL - 0.3, 0.13);
    }
    b.box(5.3, 0.36, 2.6, blue, { at: [0, Y2 - 0.36, F + 1.3], ...Q });
    b.box(5.5, 0.08, 2.75, white, { at: [0, Y2, F + 1.35], ...Q });
    for (const x of [-2.4, 2.4]) column(b, [x, Y2 + 0.08, pz + 0.1], 2.32, 0.1);
    // balustrade
    const rail = (p: Vec3, q: Vec3, n: number) => {
      b.beam([p[0], p[1] + 0.86, p[2]], [q[0], q[1] + 0.86, q[2]], 0.12, 0.09, blue, Q);
      b.beam([p[0], p[1] + 0.12, p[2]], [q[0], q[1] + 0.12, q[2]], 0.09, 0.07, blue, Q);
      for (let i = 0; i < n; i++) {
        const k = (i + 0.5) / n;
        b.box(0.07, 0.72, 0.07, white, { at: [p[0] + (q[0] - p[0]) * k, p[1] + 0.14, p[2] + (q[2] - p[2]) * k], ...Q });
      }
    };
    const by = Y2 + 0.08;
    rail([-2.4, by, pz + 0.1], [2.4, by, pz + 0.1], 14);
    b.sym((s) => rail([s * 2.4, by, F + 0.1], [s * 2.4, by, pz + 0.1], 6));
    b.karahafu(5.2, 2.9, 0.82, P.ibushiTile, { at: [0, by + 2.4, F + 1.4], barge: blue, wall: white, gegyo: true, ridge: P.ibushiTileOld, thick: 0.12 });
    b.panel(0.9, 0.42, P.gold, { at: [0, by + 2.5, F + 2.62], depth: 0.05 }); // the name board, left blank

    // ---- the main roof
    b.curvedRoof(W, D, ROOF, P.ibushiTile, {
      at: [0, EV, CZ], form: 'hip', overhang: 0.95, drop: 0.2, sag: 0.14, upturn: 0.08, sweep: 1, segs: 3,
      ridgeLen: 3.4, ridgeEnds: 'oni', ridgeH: 0.32, ridgeColor: P.ibushiTileOld, soffit: white,
    });

    // ---- trees and the flagpole
    pine(b, 6.2, [-10.6, 0, 9.6], { seed: 5, rotY: 0.4 });
    b.tree(8, { at: [11, 0, 12.4], color: tint(P.leaf, 0.03) });
    b.tree(6, { at: [-11.6, 0, -15.2], color: P.leafDark });
    flagpole(b, [7.4, 0, 14.6], 8.5, P.hinokiAged, { base: P.ishigaki });
    b.box(1.3, 0.7, 1.3, P.ishigaki, { at: [-11.2, 0, -3.4], ...Q }); // the well
    b.box(0.95, 0.02, 0.95, P.black, { at: [-11.2, 0.7, -3.4], ...Q });

    b.collider(W, D, { at: [0, 0, CZ] });
    b.sym((s) => b.collider(12.8, 0.3, { at: [s * 8.5, 0, 18.4] }));
    b.sym((s) => b.collider(0.3, 38.4, { at: [s * 14.9, 0, -0.8] }));
    b.collider(29.8, 0.3, { at: [0, 0, -20] });

    // ================= what the revisions change
    if (!later) {
      // school in progress: a class drilling in the yard, and the master in a Western coat
      const robes = [P.norenIndigo, P.bengara, P.sugiBoard, P.norenBrown];
      for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) person(b, -7.6 + i * 1.15, 10.4 + j * 1.3, 1.15 + ((i + j) % 3) * 0.08, robes[(i + j * 3) % 4]);
      person(b, -5.8, 7.8, 1.65, P.black);
      b.cyl(0.24, 0.03, P.black, { at: [-5.8, 1.6, 7.8], segs: 8, ...Q });
    } else {
      // electric light at the door, and bicycles
      b.sphere(0.17, P.windowLit, { at: [0, Y2 - 0.55, F + 1.5], segs: 6, ...Q });
      b.light([0, PL, F + 1.6], 4, 0xffe0b0);
      if (!b.since(1937)) for (let i = 0; i < 3; i++) bicycle(b, [4.4 + i * 0.7, 0.04, 4.3], Math.PI / 2 + 0.15);
    }
    if (b.since(2000)) {
      b.loose(() => {
        for (const [x, z] of [[-6.2, 5.6], [-8.9, 7.4]] as const) {
          b.cyl(0.45, 0.04, white, { at: [x, 0.72, z], segs: 8, ...Q });
          b.cyl(0.04, 0.72, P.iron, { at: [x, 0, z], segs: 5, ...Q });
          b.sym((s) => b.box(0.4, 0.45, 0.4, deep, { at: [x + s * 0.85, 0, z], ...Q }));
        }
        b.box(1.3, 1.0, 0.1, P.cladGrey, { at: [3.6, 0.6, 16.4], ...Q });
        b.sym((s) => b.box(0.08, 1.6, 0.08, P.cladGrey, { at: [3.6 + s * 0.6, 0, 16.36], ...Q }));
      });
    }
    if (!cut) tower(b);
    if (!b.since(1937)) backWing(b);
  },
};

/** The blue plaster hood over a round-headed window, and its sill. */
function hood(b: Builder, w: number, h: number, at: Vec3, f: '+z' | '-z' | '+x' | '-x'): void {
  const r0 = w / 2 + 0.02, r1 = r0 + 0.13, hs = h - w / 2, N = 5;
  const T: number[] = [];
  const d = 0.12;
  for (let i = 0; i < N; i++) {
    const a = Math.PI - (i * Math.PI) / N, c = Math.PI - ((i + 1) * Math.PI) / N;
    const p = (k: number, g: number, z: number) => [Math.cos(g) * k, hs + Math.sin(g) * k, z];
    T.push(...p(r1, a, d), ...p(r1, c, d), ...p(r0, c, d), ...p(r1, a, d), ...p(r0, c, d), ...p(r0, a, d));
    T.push(...p(r1, a, 0), ...p(r1, c, 0), ...p(r1, c, d), ...p(r1, a, 0), ...p(r1, c, d), ...p(r1, a, d));
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(T), 3));
  g.computeVertexNormals();
  const ang = { '+z': 0, '+x': Math.PI / 2, '-z': Math.PI, '-x': -Math.PI / 2 }[f];
  b.group({ at, rotY: ang }, () => {
    b.add(g, blue, Q);
    b.box(w + 0.3, 0.1, 0.16, blue, { at: [0, -0.1, 0.05], ...Q });
  });
}

/** A half-round fanlight of coloured glass in six slices. */
function fan(b: Builder, r: number, at: Vec3): void {
  const glass = [0xb8483c, P.gold, 0x4f8a5c, 0x3f6f9c, P.gold, 0xb8483c];
  b.group({ at }, () => {
    glass.forEach((c, i) => {
      const a = (i * Math.PI) / 6 + 0.03, e = ((i + 1) * Math.PI) / 6 - 0.03;
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, 0, 0.03, Math.cos(a) * r, Math.sin(a) * r, 0.03, Math.cos(e) * r, Math.sin(e) * r, 0.03]), 3));
      g.computeVertexNormals();
      b.add(g, c, Q);
    });
  });
}

/** A slim turned column, white with a blue foot and capital. */
function column(b: Builder, at: Vec3, h: number, r: number): void {
  b.group({ at }, () => {
    b.box(r * 3, 0.22, r * 3, blue, Q);
    b.cyl(r, h - 0.4, white, { at: [0, 0.2, 0], rTop: r * 0.8, segs: 7, ...Q });
    b.cyl(r * 0.85, 0.14, blue, { at: [0, h - 0.24, 0], rTop: r * 1.4, segs: 7, ...Q });
    b.box(r * 3, 0.1, r * 3, blue, { at: [0, h - 0.1, 0], ...Q });
  });
}

/** The eight-sided tower: a plastered drum astride the ridge, an open stage with the drum, a tiled cap. */
function tower(b: Builder): void {
  const R = TW / 2 / Math.cos(Math.PI / 8);
  const oct = { segs: 8, rotY: Math.PI / 8 } as const;
  b.cyl(R, T1 - T0, white, { at: [0, T0, TC], ...oct, ...Q });
  b.cyl(R + 0.09, 0.2, blue, { at: [0, T1 - 0.2, TC], ...oct, ...Q });
  b.cyl(R + 0.42, 0.12, white, { at: [0, T1, TC], ...oct, ...Q });
  const h = 2.35, y = T1 + 0.12;
  const rr = R - 0.12;
  // eight walls with arched openings between corner posts
  const face = 2 * (TW / 2) * Math.tan(Math.PI / 8);
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    b.extrude([[-face / 2 + 0.03, 0], [face / 2 - 0.03, 0], [face / 2 - 0.03, h], [-face / 2 + 0.03, h]], 0.1, white, {
      at: [Math.sin(a) * (TW / 2 - 0.08), y, TC + Math.cos(a) * (TW / 2 - 0.08)], rotY: a, holes: [[[-0.48, 0.35], [-0.48, 1.62], [-0.34, 1.96], [0, 2.1], [0.34, 1.96], [0.48, 1.62], [0.48, 0.35]]],
    });
    const c = a + Math.PI / 8;
    b.box(0.2, h, 0.2, blue, { at: [Math.sin(c) * rr, y, TC + Math.cos(c) * rr], rotY: c, ...Q });
    // the railing round it
    const k = R + 0.34, n = c + Math.PI / 4;
    b.box(0.08, 0.72, 0.08, blue, { at: [Math.sin(c) * k, y, TC + Math.cos(c) * k], ...Q });
    for (const v of [0.36, 0.68]) b.beam([Math.sin(c) * k, y + v, TC + Math.cos(c) * k], [Math.sin(n) * k, y + v, TC + Math.cos(n) * k], 0.06, 0.06, blue, Q);
  }
  b.cyl(R + 0.06, 0.2, blue, { at: [0, y + h - 0.12, TC], ...oct, ...Q });
  // the drum on its stand
  b.log(0.46, 0.95, P.bengara, { at: [0, y + 0.55, TC], axis: 'z', segs: 10, ...Q });
  b.log(0.41, 1.0, P.cream, { at: [0, y + 0.6, TC], axis: 'z', segs: 10, ...Q });
  b.box(0.7, 0.6, 0.6, P.oakDark, { at: [0, y, TC], ...Q });
  b.curvedRoof(TW, TW, 1.25, P.ibushiTile, { at: [0, y + h + 0.05, TC], form: 'pyramid', sides: 8, overhang: 0.6, drop: 0.12, sag: 0.2, upturn: 0.06, sweep: 1, segs: 2, finial: 0, ridgeH: 0.16, ridgeW: 0.16, ridgeColor: P.ibushiTileOld });
  b.sphere(0.2, P.gold, { at: [0, y + h + 1.5, TC], segs: 6, ...Q });
  b.cone(0.09, 0.75, P.gold, { at: [0, y + h + 1.6, TC], segs: 5, ...Q });
}

/** One storey behind: matted rooms for the caretaker, the kitchen, and the latrines at the end. */
function backWing(b: Builder): void {
  const z0 = K - 6.6, z1 = K;
  b.box(8.4, 2.9, z1 - z0, tint(P.shikkui, -0.01), { at: [1.4, 0, (z0 + z1) / 2], ...Q });
  b.box(8.46, 1.1, z1 - z0 - 0.02, P.sugiBoard, { at: [1.4, 0, (z0 + z1) / 2 - 0.02], ...Q });
  b.panel(0.95, 1.9, P.oakDark, { at: [5.6, 0.05, z0 + 1.4], facing: '+x' });
  sash(b, 1.8, 1.1, P.sugiBoard, [5.63, 1.25, z0 + 4.2], '+x', { cols: 4, rows: 2, pane: P.shojiPaper });
  for (const x of [-0.6, 3.2]) sash(b, 1.8, 1.1, P.sugiBoard, [x, 1.25, z0], '-z', { cols: 4, rows: 2, pane: P.shojiPaper });
  sash(b, 1.6, 1.1, P.sugiBoard, [-2.83, 1.25, z0 + 3.2], '-x', { cols: 4, rows: 2, pane: P.shojiPaper });
  b.gable(8.4, z1 - z0, 1.7, P.ibushiTile, { at: [1.4, 2.9, (z0 + z1) / 2], ridge: 'z', overhang: 0.55, thick: 0.14, wall: P.shikkui, ...Q });
}
