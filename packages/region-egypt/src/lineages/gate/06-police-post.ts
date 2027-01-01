import { P, car, datePalm, donkey, mix, roofTank, satelliteDish, tamarisk, tint, type Builder, type BuildingDef, type Vec3 } from '@ah/kit';
import { Bag, NJ, fr, patches, road } from './shared';

const W = 16, D = 6.4, BZ = 0.4; // the main block and its middle
const PL = 0.75, GH = 4.3, UH = 4.0; // platform, ground floor, upper floor
const FZ = BZ + D / 2, KZ = BZ - D / 2, VD = 2.7; // front and back faces, depth of the veranda
const VZ = FZ + VD; // front of the arcade

/** Quoins: pale stones up a corner, long and short. */
function quoins(T: Bag, x: number, z: number, y0: number, y1: number, sx: number, sz: number) {
  const id = fr([0, 0, 0]), h = 0.42, n = Math.floor((y1 - y0) / h);
  for (let i = 0; i < n; i++) {
    const a = i % 2 ? 0.62 : 0.4, c = i % 2 ? 0.4 : 0.62, o = 0.05;
    T.box(id, Math.min(x + sx * o, x - sx * a), Math.max(x + sx * o, x - sx * a), y0 + i * h, y0 + i * h + h - 0.03, Math.min(z + sz * o, z - sz * c), Math.max(z + sz * o, z - sz * c));
  }
}

/** A tall window with a stone sill and a segmental head; shutters if wanted. */
function sash(b: Builder, x: number, y: number, z: number, facing: '+z' | '-z' | '+x' | '-x', shutters: boolean) {
  const yaw = { '+z': 0, '+x': Math.PI / 2, '-z': Math.PI, '-x': -Math.PI / 2 }[facing];
  b.group({ at: [x, y, z], rotY: yaw }, () => {
    const S = new Bag(), f = fr([0, 0, 0]);
    const o: [number, number][] = [[-0.62, -0.12], [0.62, -0.12], [0.62, 1.72], [0.36, 1.92], [0, 2], [-0.36, 1.92], [-0.62, 1.72]];
    for (let i = 1; i + 1 < o.length; i++) S.tri(f(o[0][0], o[0][1], 0.05), f(o[i][0], o[i][1], 0.05), f(o[i + 1][0], o[i + 1][1], 0.05));
    for (let i = 0; i < o.length; i++) {
      const p = o[i], q = o[(i + 1) % o.length];
      S.quad(f(p[0], p[1], 0.05), f(p[0], p[1], 0), f(q[0], q[1], 0), f(q[0], q[1], 0.05));
    }
    S.add(b, P.ablaqCream);
    b.box(0.94, 1.68, 0.04, P.windowDark, { at: [0, 0, 0.06], ...NJ });
    const T = new Bag();
    T.pane(f, 0, 0, 0.06, 1.68, 0.09);
    T.pane(f, 0, 1.1, 0.94, 0.06, 0.095);
    T.add(b, P.limewashOld);
    if (shutters) {
      const H = new Bag(), L = new Bag();
      for (const s of [1, -1]) {
        H.box(f, s * 0.76 - 0.25, s * 0.76 + 0.25, 0, 1.7, 0, 0.11);
        for (let i = 0; i < 4; i++) L.pane(f, s * 0.76, 0.16 + i * 0.39, 0.38, 0.17, 0.12);
      }
      H.add(b, P.shutterGreenNile);
      L.add(b, tint(P.shutterGreenNile, -0.08));
    }
  });
}

/** A small high window with iron bars, for a cell. */
function cellWindow(b: Builder, at: Vec3, yaw: number) {
  b.group({ at, rotY: yaw }, () => {
    b.box(0.95, 0.8, 0.06, P.ablaqCream, { at: [0, 0, 0.02], ...NJ });
    b.box(0.7, 0.55, 0.06, tint(P.nileMud, -0.3), { at: [0, 0.12, 0.05], ...NJ });
    const T = new Bag(), f = fr([0, 0, 0]);
    for (let i = 0; i < 5; i++) T.pane(f, -0.28 + i * 0.14, 0.1, 0.04, 0.6, 0.11);
    T.add(b, P.iron);
  });
}

/** A horse, from the kit's ass made larger and darker. */
function horse(b: Builder, at: Vec3, rotY: number, color: number) {
  b.group({ at, rotY, scale: [1.28, 1.42, 1.35] }, () => donkey(b, [0, 0, 0], 0, { color, saddle: P.shutterGreenNile }));
}

export const policePost: BuildingDef = {
  id: 'police-post',
  name: 'Karakol: police post and district office',
  style: 'Public works, fired brick',
  date: 'from 1896',
  summary:
    'Order is now kept by a uniformed police, answering to the provincial governor and to the Ministry of the Interior in Cairo. In 1894, under the British occupation, the force was placed under the governors, with British inspectors to watch over the ministry’s work in the provinces. ' +
    'The railway brought both the need for a post beside the line and the bricks to build it. It is a plain office of fired red brick with pale stone at the corners, raised on a platform out of the dust, with a deep arcade to keep the sun off the walls. ' +
    'Compared with the gate across the lane it stands apart, on its own open ground, and belongs to the state and not to the quarter. Behind are the cells and a stable for the mounted men.',
  materials: ['Fired red brick', 'Limestone quoins and sills', 'Steel joists and concrete floors', 'Painted timber shutters', 'Iron bars'],
  modelledOn:
    'No single building: a generic district post, after the type of small government offices of the 1890s to 1930s that still stand along the railway in Upper Egypt. The name karakol comes from the Turkish word for a guard post. The plan, the dates of the alterations and the later booths are our own arrangement.',
  revisions: [
    { year: 1935, note: 'An upper floor has been added for the district office, with a balustraded terrace over the arcade. Electric light has come, and the flag is now the green one of the kingdom.' },
    { year: 1965, note: 'Radio has replaced the horses: a tall concrete mast stands in the yard and a concrete garage takes the police cars. The flag is that of the republic.' },
    { year: 2012, note: 'Concrete barriers now keep vehicles away from the front, with a steel sentry box beside them, and a booth for the tourist police stands by the road.' },
  ],
  lookFor: [
    { label: 'Arcaded veranda', note: 'A row of brick arches shades the wall behind and gives people somewhere to wait. The idea is common in British public works from India to the Sudan.', at: [-3.2, 3.1, VZ + 0.15] },
    { label: 'Quoins', note: 'Pale stones set long and short up the corners. They strengthen the brick and make a cheap building look official.', at: [W / 2, 2.6, VZ + 0.1] },
    { label: 'Barred cells', note: 'A row of small rooms with windows too high to see out of. Prisoners waited here for the magistrate.', at: [11.65, 3.1, -7.0] },
    { label: 'Stable', note: 'Open stalls for the mounted police, who patrolled the villages along the canal banks.', at: [-6.6, 2.2, -9.3] },
    { label: 'Telephone wire', note: 'The line to the provincial capital came with the railway’s own telegraph poles.', at: [-11.4, 6.5, 9.4] },
  ],
  build(b) {
    const red = b.pick([P.brickRed, mix(P.brickRed, P.romanBrickEgypt, 0.35)]);
    const brick = mix(red, P.romanBrickEgypt, 0.45), pale = P.ablaqCream, wood = P.shutterGreenNile, white = P.stuccoIvory;
    const y1935 = b.since(1935), y1965 = b.since(1965), y2012 = b.since(2012);
    road(b, 1.6, VZ + 1.3, 14, mix(P.desertGravel, P.desertSand, 0.4));

    // ---- platform, main block, arcade
    const pd = D + VD + 0.5;
    b.box(W + 0.6, PL - 0.05, pd, pale, { at: [0, 0, KZ - 0.2 + pd / 2], ...NJ, glow: false });
    b.box(W + 0.75, 0.12, pd + 0.15, tint(pale, 0.02), { at: [0, PL - 0.12, KZ - 0.2 + pd / 2], ...NJ, glow: false });
    b.box(W, GH, D, brick, { at: [0, PL, BZ], ...NJ });
    const n = 5, bay = W / n;
    b.arcade(W, GH - 0.45, n, brick, { at: [0, PL, VZ - 0.25], t: 0.5, shape: 'segmental', pier: 0.75, openH: 3.15, surround: pale, ...NJ });
    b.sym((s) => b.archway(VD - 0.5, GH - 0.45, brick, { at: [s * (W / 2 - 0.25), PL, FZ + (VD - 0.5) / 2], facing: s > 0 ? '+x' : '-x', t: 0.5, shape: 'segmental', open: 1.5, openH: 3.0, surround: pale, ...NJ }));
    // band, floor of the terrace, cornice
    b.box(W + 0.16, 0.2, D + VD + 0.16, pale, { at: [0, PL + GH - 0.45, BZ + VD / 2], ...NJ });
    b.box(W + 0.04, 0.27, D + VD + 0.04, brick, { at: [0, PL + GH - 0.25, BZ + VD / 2], ...NJ });
    b.box(W + 0.4, 0.16, D + VD + 0.4, pale, { at: [0, PL + GH, BZ + VD / 2], ...NJ });
    const Q = new Bag();
    b.sym((s) => {
      quoins(Q, (s * W) / 2, VZ, PL, PL + GH - 0.5, s, 1);
      quoins(Q, (s * W) / 2, KZ, PL, PL + GH - 0.5, s, -1);
    });
    Q.add(b, pale);
    patches(b, fr([0, 0, KZ], Math.PI), -7.2, 7.2, PL, PL + GH - 0.6, 22, brick, { w: 0.8, h: 0.24 });
    b.sym((s) => patches(b, fr([(s * W) / 2, 0, BZ], (s * Math.PI) / 2), -2.4, 2.4, PL, PL + GH - 0.6, 10, brick, { w: 0.8, h: 0.24 }));

    // doors and windows behind the arcade, at the back and the sides
    b.panel(1.7, 2.9, pale, { at: [0, PL, FZ], facing: '+z', shape: 'segmental', depth: 0.06 });
    b.panel(1.3, 2.6, wood, { at: [0, PL, FZ], facing: '+z', shape: 'segmental', depth: 0.1 });
    b.box(0.05, 2.4, 0.05, tint(wood, -0.1), { at: [0, PL, FZ + 0.11], ...NJ });
    for (const x of [-2, -1, 1, 2]) sash(b, x * bay, PL + 1.0, FZ, '+z', false);
    for (const x of [-6.2, -3.1, 3.1]) sash(b, x, PL + 1.0, KZ, '-z', true);
    b.panel(1.1, 2.3, wood, { at: [0, PL, KZ], facing: '-z', depth: 0.08 });
    b.sym((s) => sash(b, (s * W) / 2, PL + 1.0, BZ, s > 0 ? '+x' : '-x', true));
    b.stairs(3.4, PL, 1.3, 4, pale, { at: [0, 0, VZ + 0.3 + 0.65] });
    b.stairs(1.6, PL, 1.2, 4, pale, { at: [0, 0, KZ - 0.2 - 0.6], rotY: Math.PI });
    b.box(2.2, 0.45, 0.5, wood, { at: [-3.2, PL, FZ + 0.4], ...NJ }); // the bench where people wait

    // ---- the yard: cells on the east, stable at the back, walls between
    const wall = mix(brick, P.mudPlasterNile, 0.35);
    b.box(3.6, 3.3, 8.6, wall, { at: [9.8, 0, -8.3] });
    b.box(3.9, 0.18, 8.9, pale, { at: [9.8, 3.3, -8.3], ...NJ });
    const doors = new Bag();
    for (let i = 0; i < 4; i++) {
      const z = -5.2 - i * 2.05;
      cellWindow(b, [11.6, 2.1, z], Math.PI / 2);
      b.box(0.08, 1.95, 0.85, P.iron, { at: [7.99, 0.05, z], ...NJ });
      doors.pane(fr([7.95, 0, z], -Math.PI / 2), 0, 1.45, 0.35, 0.2, 0.02);
    }
    doors.add(b, tint(P.nileMud, -0.3));
    cellWindow(b, [9.8, 2.1, -12.6], Math.PI);
    // stable: a back wall, posts, a lean-to roof, three stalls
    b.box(9.6, 2.6, 0.3, wall, { at: [-6.6, 0, -12.6], ...NJ });
    b.sym((s) => b.box(0.3, 2.6, 3.2, wall, { at: [-6.6 + s * 4.65, 0, -11.0], ...NJ }));
    b.beam([-6.6, 2.72, -12.85], [-6.6, 2.42, -9.1], 10.1, 0.12, P.palmLog, NJ);
    b.beam([-6.6, 2.84, -12.85], [-6.6, 2.54, -9.1], 9.9, 0.12, P.reedMat, NJ);
    for (const x of [-9.8, -6.6, -3.4]) b.box(0.2, 2.4, 0.2, wood, { at: [x, 0, -9.4], ...NJ });
    for (const x of [-9.8 + 1.6, -5.0]) b.box(0.1, 1.2, 2.6, P.palmLog, { at: [x, 0, -11.1], ...NJ });
    b.box(9.0, 0.7, 0.6, wall, { at: [-6.6, 0, -12.1], ...NJ });
    if (!y1965) {
      horse(b, [-9.7, 0, -10.9], Math.PI, 0x6d4a33);
      horse(b, [-6.5, 0, -10.9], Math.PI, 0x8a5e3d);
    }
    // yard walls: left side, back, and the front pieces beside the block, with a gate for the horses
    b.box(0.3, 2.2, 11.6, wall, { at: [-11.45, 0, -7.0] });
    b.box(0.44, 0.1, 11.7, pale, { at: [-11.45, 2.2, -7.0], ...NJ });
    b.box(9.7, 2.2, 0.3, wall, { at: [3.15, 0, -12.6] });
    b.box(9.7, 0.1, 0.44, pale, { at: [3.15, 2.2, -12.6], ...NJ });
    b.box(3.4, 2.2, 0.3, wall, { at: [-9.8, 0, -1.3] });
    b.box(3.4, 0.1, 0.44, pale, { at: [-9.8, 2.2, -1.3], ...NJ });
    b.box(0.5, 2.5, 0.5, pale, { at: [11.35, 0, -1.3], ...NJ });
    b.box(0.3, 2.2, 2.6, wall, { at: [11.45, 0, -2.75], ...NJ });
    b.box(1.35, 2.0, 0.1, wood, { at: [10.4, 0.1, -1.3], ...NJ });
    b.box(0.1, 2.0, 1.35, wood, { at: [8.35, 0.1, -2.0], ...NJ });
    tamarisk(b, 4.5, [-1.2, 0, -8.4]);

    // ---- in front: the flag, the telephone pole and its wire, a palm
    b.box(0.9, 0.35, 0.9, pale, { at: [5.2, 0, 10.4], ...NJ });
    b.loose(() => b.cyl(0.06, 8.6, P.white, { at: [5.2, 0.35, 10.4], rTop: 0.035, segs: 6, ...NJ }));
    const bands = y1965 ? [P.reliefRed, P.white, P.black] : [y1935 ? P.islamicGreen : P.reliefRed];
    b.loose(() => bands.forEach((c, i) => b.box(1.7, 1.1 / bands.length, 0.04, c, { at: [6.1, 8.75 - ((i + 1) * 1.1) / bands.length, 10.4], ...NJ })));
    b.loose(() => {
      if (!y1965) b.lathe([[0.16, 0], [0.24, 0], [0.24, 0.06], [0.16, 0.06]], P.white, { at: [6.05, 8.2, 10.37], rot: [Math.PI / 2, 0, 0], segs: 8, start: 0.5, sweep: 5.2, ...NJ });
    });
    b.cyl(0.11, 7, P.palmLog, { at: [-11.4, 0, 9.4], rTop: 0.08, segs: 6, ...NJ });
    b.box(1.2, 0.1, 0.1, P.palmLog, { at: [-11.4, 6.5, 9.4], ...NJ });
    b.sym((s) => {
      b.cyl(0.05, 0.14, P.white, { at: [-11.4 + s * 0.5, 6.6, 9.4], segs: 5, ...NJ });
      b.beam([-11.4 + s * 0.5, 6.68, 9.4], [-7.8 + s * 0.12, PL + GH - 0.55, FZ + 1.4], 0.025, 0.025, P.castIron, NJ);
    });
    datePalm(b, 8.5, [11.2, 0, 5.4]);
    b.box(1.5, 0.8, 0.06, wood, { at: [2.7, 1.1, 9.2], ...NJ }); // the notice board, its papers blank
    for (const x of [2.05, 3.35]) b.box(0.08, 1.9, 0.08, wood, { at: [x, 0, 9.2], ...NJ });
    for (const x of [2.35, 2.75, 3.05]) b.box(0.26, 0.38, 0.03, P.white, { at: [x, 1.3, 9.24], ...NJ });

    // ---- 1935: from a flat roof with a parapet to an upper floor and a terrace
    const RY = PL + GH + 0.16;
    if (!y1935) {
      b.sym((s) => {
        b.box(W + 0.1, 0.55, 0.3, brick, { at: [0, RY, BZ + VD / 2 + s * ((D + VD) / 2 - 0.1)], ...NJ });
        b.box(0.3, 0.55, D + VD - 0.3, brick, { at: [s * (W / 2 - 0.1), RY, BZ + VD / 2], ...NJ });
      });
      b.box(3.4, 1.1, 0.34, brick, { at: [0, RY, VZ - 0.08], ...NJ });
      b.box(3.7, 0.16, 0.5, pale, { at: [0, RY + 1.1, VZ - 0.08], ...NJ });
      // a kerosene lamp in the middle arch
      b.loose(() => {
        b.box(0.03, 0.5, 0.03, P.castIron, { at: [0, PL + 2.75, FZ + 1.3], ...NJ });
        b.cyl(0.12, 0.3, P.windowLit, { at: [0, PL + 2.45, FZ + 1.3], segs: 6, ...NJ });
      });
      b.light([0, 0.08, VZ + 2], 4.2, 0xffb060);
    } else {
      b.box(W, UH, D, brick, { at: [0, RY, BZ], ...NJ });
      const U = new Bag();
      b.sym((s) => {
        quoins(U, (s * W) / 2, FZ, RY, RY + UH - 0.1, s, 1);
        quoins(U, (s * W) / 2, KZ, RY, RY + UH - 0.1, s, -1);
      });
      U.add(b, pale);
      for (const x of [-2, -1, 1, 2]) sash(b, x * bay, RY + 1.0, FZ, '+z', true);
      b.panel(1.5, 2.8, pale, { at: [0, RY, FZ], facing: '+z', depth: 0.06 });
      b.panel(1.2, 2.5, wood, { at: [0, RY, FZ], facing: '+z', depth: 0.1 });
      for (const x of [-6.2, -3.1, 0, 3.1, 6.2]) sash(b, x, RY + 1.0, KZ, '-z', false);
      b.sym((s) => sash(b, (s * W) / 2, RY + 1.0, BZ, s > 0 ? '+x' : '-x', true));
      const top = RY + UH;
      b.box(W + 0.7, 0.2, D + 0.7, pale, { at: [0, top, BZ], ...NJ });
      b.sym((s) => {
        b.box(W, 0.6, 0.25, brick, { at: [0, top + 0.2, BZ + s * (D / 2 - 0.12)], ...NJ });
        b.box(0.25, 0.6, D - 0.5, brick, { at: [s * (W / 2 - 0.12), top + 0.2, BZ], ...NJ });
      });
      b.box(2.6, 2.3, 2.4, brick, { at: [-5.6, top + 0.2, BZ - 1.4], ...NJ });
      b.box(2.9, 0.14, 2.7, pale, { at: [-5.6, top + 2.5, BZ - 1.4], ...NJ });
      b.panel(0.85, 1.9, wood, { at: [-4.3, top + 0.2, BZ - 1.4], facing: '+x' });
      // the balustrade of the terrace: piers and a rail over thin uprights
      const R = new Bag(), id = fr([0, 0, 0]);
      for (let i = 0; i <= n; i++) R.box(id, -W / 2 + i * bay - 0.18, -W / 2 + i * bay + 0.18, RY, RY + 1.05, VZ - 0.36, VZ);
      R.box(id, -W / 2, W / 2, RY + 0.85, RY + 0.98, VZ - 0.28, VZ - 0.08);
      for (let i = 0; i < n * 6; i++) if (i % 6) R.box(id, -W / 2 + (i * bay) / 6 - 0.05, -W / 2 + (i * bay) / 6 + 0.05, RY, RY + 0.85, VZ - 0.23, VZ - 0.13);
      b.sym((s) => {
        R.box(id, s * (W / 2 - 0.13) - 0.1, s * (W / 2 - 0.13) + 0.1, RY + 0.85, RY + 0.98, FZ, VZ - 0.3);
        for (let i = 1; i < 5; i++) R.box(id, s * (W / 2 - 0.13) - 0.05, s * (W / 2 - 0.13) + 0.05, RY, RY + 0.85, FZ + i * 0.5 - 0.05, FZ + i * 0.5 + 0.05);
      });
      R.add(b, white);
      // electric globes under the arcade
      for (const x of [-bay, bay]) {
        b.sphere(0.16, P.windowLit, { at: [x, PL + 3.0, FZ + 1.3], segs: 6, ...NJ });
        b.light([x, 0.08, VZ + 1.6], 4.6, 0xffe0b0);
      }
    }

    // ---- 1965: the mast and the garage
    if (y1965) {
      const mx = 3.8, mz = -9.8, c = P.concreteRaw;
      for (const x of [-0.7, 0.7]) for (const z of [-0.7, 0.7]) b.beam([mx + x, 0, mz + z], [mx + x * 0.3, 14, mz + z * 0.3], 0.24, 0.24, c, NJ);
      for (let i = 1; i < 8; i++) {
        const y = i * 1.85, w = 1.4 * (1 - (0.7 * y) / 14) + 0.2;
        b.box(w, 0.18, w, c, { at: [mx, y, mz], ...NJ });
      }
      b.box(1.3, 0.16, 1.3, c, { at: [mx, 14, mz], ...NJ });
      b.cyl(0.05, 5, P.steel, { at: [mx, 14.1, mz], rTop: 0.025, segs: 5, ...NJ });
      for (const y of [16, 17.2, 18.2]) b.box(1.5, 0.05, 0.05, P.steel, { at: [mx, y, mz], ...NJ });
      // the garage, out to the road on the west side
      const gx = -10.55, gz = 2.9;
      b.box(4.0, 3.1, 0.2, white, { at: [gx, 0, gz - 3.1], ...NJ });
      b.sym((s) => b.box(0.2, 3.1, 6.2, white, { at: [gx + s * 1.9, 0, gz], ...NJ }));
      b.box(4.4, 0.24, 7.2, c, { at: [gx, 3.1, gz + 0.2], ...NJ });
      b.box(3.6, 0.55, 0.12, P.steel, { at: [gx, 2.55, gz + 3.0], ...NJ });
      car(b, y2012 ? 'modern' : 'sixties', y2012 ? P.shutterGreen : P.egyptianBlue, [gx, 0, gz + 0.4], 0);
      // a tube light over the garage
      b.box(1.2, 0.06, 0.08, P.windowLit, { at: [gx, 3.0, gz + 3.3], ...NJ });
      b.light([gx, 0.08, gz + 4.4], 4.4, 0xe4f0ff);
    }

    // ---- 2012: barriers, sentry box, the tourist police
    if (y2012) {
      const B = new Bag();
      const block = (x: number, z: number, yaw: number) => {
        const f = fr([x, 0, z], yaw), o: [number, number][] = [[0.32, 0], [0.32, 0.22], [0.12, 0.42], [0.09, 0.95], [-0.09, 0.95], [-0.12, 0.42], [-0.32, 0.22], [-0.32, 0]];
        for (let k = 0; k + 1 < o.length; k++) B.quad(f(-0.95, o[k][1], o[k][0]), f(0.95, o[k][1], o[k][0]), f(0.95, o[k + 1][1], o[k + 1][0]), f(-0.95, o[k + 1][1], o[k + 1][0]));
        for (const e of [-0.95, 0.95]) for (let k = 1; k + 1 < o.length; k++) {
          const p = f(e, o[0][1], o[0][0]), q = f(e, o[k][1], o[k][0]), r = f(e, o[k + 1][1], o[k + 1][0]);
          if (e > 0) B.tri(p, r, q);
          else B.tri(p, q, r);
        }
      };
      for (let i = 0; i < 7; i++) if (i !== 3) block(-6.3 + i * 2.1, 12.6, 0);
      B.add(b, P.concreteWhite);
      const S = new Bag();
      for (let i = 0; i < 7; i++) if (i !== 3) S.box(fr([-6.3 + i * 2.1, 0, 12.6]), -0.96, 0.96, 0.6, 0.78, -0.13, 0.13);
      S.add(b, P.reliefRed);
      // sentry box of steel plate with a slot to look through
      b.box(1.3, 2.3, 1.3, P.shutterGreenNile, { at: [-2.6, 0.1, 10.9], ...NJ });
      b.box(1.55, 0.12, 1.55, P.steel, { at: [-2.6, 2.4, 10.9], ...NJ });
      b.panel(0.8, 0.5, P.windowDark, { at: [-2.6, 1.35, 11.55], facing: '+z', glow: false });
      b.panel(0.7, 1.9, tint(P.shutterGreenNile, -0.1), { at: [-1.95, 0.1, 10.9], facing: '+x' });
      // the booth of the tourist police
      b.box(2.4, 2.5, 2.0, P.white, { at: [9.6, 0.1, 11.0], ...NJ });
      b.box(2.44, 0.35, 2.04, P.hajjBlue, { at: [9.6, 0.9, 11.0], ...NJ });
      b.box(2.9, 0.14, 2.6, P.hajjBlue, { at: [9.6, 2.6, 11.0], ...NJ });
      b.panel(1.6, 0.85, P.windowDark, { at: [9.6, 1.35, 12.02], facing: '+z' });
      b.panel(0.8, 2.0, P.steel, { at: [8.4, 0.1, 10.8], facing: '-x' });
      b.box(1.3, 0.5, 0.45, P.white, { at: [9.6, 2.74, 10.6], ...NJ });
      b.box(1.0, 0.06, 0.08, P.windowLit, { at: [9.6, 2.5, 12.2], ...NJ });
      b.light([9.6, 0.08, 12.6], 4, 0xe4f0ff);
      const top = RY + UH + 0.2;
      satelliteDish(b, [2.6, top, 1.2], 2.6);
      roofTank(b, [5.6, top, -0.8]);
    }

    // ---- walking
    b.collider(W + 0.6, pd, { at: [0, 0, KZ - 0.2 + pd / 2] });
    b.collider(3.6, 8.6, { at: [9.8, 0, -8.3] });
    b.collider(9.6, 3.6, { at: [-6.6, 0, -11] });
    b.collider(0.4, 11.6, { at: [-11.45, 0, -7] });
    b.collider(9.7, 0.4, { at: [3.15, 0, -12.6] });
    b.collider(3.4, 0.4, { at: [-9.8, 0, -1.3] });
    b.collider(0.5, 3.2, { at: [11.4, 0, -2.6] });
    if (y1965) {
      b.collider(4.2, 6.4, { at: [-10.55, 0, 2.9] });
      b.collider(1.8, 1.8, { at: [3.8, 0, -9.8] });
    }
    if (y2012) {
      b.collider(6.2, 0.7, { at: [-4.2, 0, 12.6] });
      b.collider(6.2, 0.7, { at: [4.2, 0, 12.6] });
      b.collider(1.4, 1.4, { at: [-2.6, 0, 10.9] });
      b.collider(2.4, 2.1, { at: [9.6, 0, 11] });
    }
  },
};
