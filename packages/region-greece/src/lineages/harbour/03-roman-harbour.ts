import { P, entablatureSize, mix, orderSize, roundship, tint, type BuildingDef, type Vec3 } from '@ah/kit';
import { BED, Mesh, Q, SHADE, WATER, amphorae, blockQuay, boxes, people, rope, sea, type Bx } from './shared';

/** Top of the quay. */
const Y = 0.5;
/** The five stores: from x = -21 to 6, each 5.4 m from wall to wall. */
const X0 = -21;
const BAY = 5.4;
const ZB = -14.6;
const ZF = -4.4;
const SPRING = 3.3;
const RAD = (BAY - 0.7) / 2;

export const romanHarbour: BuildingDef = {
  id: 'roman-harbour',
  name: 'The stone harbour',
  style: 'Roman imperial engineering',
  date: 'about AD 45',
  summary:
    'The colony founded by Caesar lived by trade between two seas, and in the first century AD its western harbour, Lechaion, was built up on a new scale. ' +
    'Blocks of about five tonnes make the quay and the moles. Five vaulted stores stand behind, and a tower marks the way in for ships. ' +
    'Moles and basins have been traced under water and mud at Lechaion, and a row of warehouses over 200 m long at Kenchreai, the eastern harbour. ' +
    'The vaults, the crane and the look of the tower are assumed.',
  materials: ['poros limestone blocks', 'concrete', 'brick', 'timber'],
  modelledOn:
    'Lechaion, surveyed and dug by the Lechaion Harbour Project in the 2010s, a Greek and Danish team under Dimitris Kourkoumelis and Bjørn Lovén: an outer mole 45 by 18 m and 4 m high, a footing on it about 12 m square for a lighthouse or a fortified tower, and a monument of the early first century AD on an islet in the inner harbour. The warehouses follow those at Kenchreai, excavated by Robert Scranton from 1963. All is much reduced',
  lookFor: [
    { label: 'Vaulted stores', note: 'Each store is one long room under a round vault, dry and hard to burn. Wine, oil and grain waited here for a ship or a buyer.', at: [-10.2, 3.6, -4.2] },
    { label: 'Harbour tower', note: 'A coin of Corinth of AD 177 to 192 shows a lighthouse. The footing found at Lechaion was for a lighthouse or a fortified tower; which is not known.', at: [17.4, 9.4, 11.6] },
    { label: 'Mole', note: 'A wall of great blocks run out into the water to break the waves. One in the outer harbour at Lechaion is 45 m long.', at: [12.7, 0.2, 13.2] },
    { label: 'Monument on an islet', note: 'A stone base of the early first century AD stood alone in the inner harbour. A sanctuary, the base of a large statue and a customs office have been suggested; the column here is a guess.', at: [-19.4, 3.4, 12.3] },
    { label: 'Merchant ship', note: 'Broad, deep and slow under one square sail, steered by two oars at the stern. This one is about 14 m long; the grain ships of Rome were several times longer.', at: [-6.4, 2.2, 11.4] },
  ],
  influences: ['roman-colony'],
  revisions: [
    { year: 500, note: 'By about 500 the stores are patched with rubble and brick. A breakwater has been added on timber boxes floated out, filled with concrete and sunk end to end. Six were found, 57 m in all, and one is shown. A first radiocarbon date puts them near the time of the great basilica. The jars stacked on the quay are assumed.' },
  ],
  build(b) {
    const late = b.since(500), open = b.cutaway;
    const stone = P.porosStone;
    b.collider(27.6, 10.4, { at: [-7.5, 0, (ZB + ZF) / 2] });
    b.collider(6.2, 6.2, { at: [17.4, 0, 11.6] });
    sea(b, -22, 22, 8, 15);
    blockQuay(b, -22, 22, -15, 8, Y, stone, { stone: 2.2 });

    // ---- five stores under barrel vaults
    const wall = tint(stone, 0.03), brick = P.brickRed;
    const walls = new Mesh();
    // the front, cut by five arches, and the crown of the wall
    const xs = Array.from({ length: 5 }, (_, i) => X0 + BAY * (i + 0.5));
    // the crown of front and back follows the vaults, one low curve to each store
    const crown = (y: number): [number, number][] => {
      const o: [number, number][] = [[X0 - 0.35, 0], [X0 - 0.35, SPRING + 1.3]];
      for (const x of xs) for (let k = 0; k <= 8; k++) {
        const t = Math.PI * (1 - k / 8);
        o.push([x + Math.cos(t) * (BAY / 2 - 0.02), SPRING + 1.3 + Math.sin(t) * (RAD - 0.5) + y]);
      }
      o.push([X0 + BAY * 5 + 0.35, SPRING + 1.3], [X0 + BAY * 5 + 0.35, 0]);
      return o;
    };
    const outline = crown(0);
    for (const x of [...xs].reverse()) {
      const r = 1.55;
      outline.push([x + r, 0]);
      for (let k = 0; k <= 8; k++) outline.push([x + Math.cos((k / 8) * Math.PI) * r, 2.35 + Math.sin((k / 8) * Math.PI) * r]);
      outline.push([x - r, 0]);
    }
    b.extrude(outline, 0.7, wall, { at: [0, Y, ZF - 0.35], ...Q });
    for (const x of xs) {
      // a ring of brick round each arch, and stout doors folded back
      const ring = new Mesh(), r = 1.55, z = ZF + 0.04;
      for (let k = 0; k < 9; k++) {
        const p = (q: number, t: number): Vec3 => [x + Math.cos((t / 9) * Math.PI) * q, Y + 2.35 + Math.sin((t / 9) * Math.PI) * q, z];
        ring.quad(p(r, k), p(r + 0.42, k), p(r + 0.42, k + 1), p(r, k + 1));
      }
      ring.add(b, brick);
      b.sym((s) => b.box(0.1, 2.3, 1.4, tint(P.oak, -0.03), { at: [x + s * 1.5, Y, ZF - 1.3], ...Q }));
    }
    // a coping laid on the curves
    const cop = new Mesh(), line = crown(0).slice(1, -1);
    for (let i = 0; i + 1 < line.length; i++) {
      const [a, c] = [line[i], line[i + 1]], z0 = ZF - 0.8, z1 = ZF + 0.12, d = 0.22;
      cop.quad([a[0], Y + a[1] + d, z1], [c[0], Y + c[1] + d, z1], [c[0], Y + c[1] + d, z0], [a[0], Y + a[1] + d, z0]).quad([a[0], Y + a[1], z1], [c[0], Y + c[1], z1], [c[0], Y + c[1] + d, z1], [a[0], Y + a[1] + d, z1]).quad([a[0], Y + a[1], z0], [c[0], Y + c[1], z0], [c[0], Y + c[1] + d, z0], [a[0], Y + a[1] + d, z0]);
    }
    cop.add(b, tint(stone, 0.09));
    for (let i = 0; i <= 5; i++) walls.box(X0 + BAY * i - 0.35, X0 + BAY * i + 0.35, Y, Y + SPRING + 0.9, ZB, ZF - 0.7);
    walls.add(b, wall);
    b.extrude(crown(0), 0.7, wall, { at: [0, Y, ZB - 0.02], ...Q });
    for (const x of xs) b.panel(0.9, 0.7, SHADE, { at: [x, Y + 4, ZB - 0.37], facing: '-z', glow: false });
    b.ashlar(27.7, 1.6, 0, stone, { at: [X0 + BAY * 2.5, Y, ZB - 0.38], facing: '-z', manner: 'block', course: 0.8 });
    b.ashlar(9.6, 3.9, 0, stone, { at: [X0 - 0.36, Y, (ZB + ZF) / 2], facing: '-x', manner: 'block', course: 0.78 });
    b.ashlar(9.6, 3.9, 0, stone, { at: [X0 + BAY * 5 + 0.36, Y, (ZB + ZF) / 2], facing: '+x', manner: 'block', course: 0.78 });
    // the vaults: the two on the right are taken off when the building is opened
    xs.forEach((x, i) => {
      if (open && i >= 3) return;
      const v = new Mesh(), inn = new Mesh(), n = 9, z0 = ZB + 0.3, z1 = ZF - 0.65;
      const p = (r: number, t: number, z: number): Vec3 => [x + Math.cos((t / n) * Math.PI) * r, Y + SPRING + Math.sin((t / n) * Math.PI) * r, z];
      for (let k = 0; k < n; k++) {
        const [r0, r1] = [RAD, RAD + 0.36];
        v.quad(p(r1, k, z0), p(r1, k, z1), p(r1, k + 1, z1), p(r1, k + 1, z0));
        inn.quad(p(r0, k, z0), p(r0, k, z1), p(r0, k + 1, z1), p(r0, k + 1, z0));
      }
      v.add(b, tint(P.cisternPlaster, late && i === 1 ? -0.1 : 0.02));
      inn.add(b, tint(stone, -0.06));
    });
    // what lies in them: jars, sacks of grain on a raised floor
    b.box(3.9, 0.35, 6.2, P.pine, { at: [xs[4], Y, -10.6], ...Q });
    const sacks: Bx[] = [];
    for (let i = 0; i < 4; i++) for (let k = 0; k < 6; k++) if (i + k < 8) sacks.push([xs[4] - 1.4 + i * 0.92, Y + 0.35 + (k % 2) * 0.03, -13.1 + k * 0.95, 0.84, 0.5, 0.88]);
    b.loose(() => { boxes(b, sacks, tint(P.linenSail, -0.09)); });
    const jars: Vec3[] = [];
    for (let i = 0; i < 6; i++) for (let k = 0; k < 7; k++) jars.push([xs[3] - 1.75 + i * 0.42 + (k % 2) * 0.2, Y, -13.6 + k * 0.42]);
    amphorae(b, jars, P.terracotta);

    // ---- the mole at the right, and the tower on it
    b.box(11, Y - BED, 6.6, tint(stone, -0.04), { at: [16.5, BED, 11.6], ...Q });
    for (const [w, at, f] of [[11, [16.5, BED, 14.92], '+z'], [6.4, [10.98, BED, 11.6], '-x']] as const) b.ashlar(w, Y - BED, 0, stone, { at: [at[0], at[1], at[2]], facing: f, manner: 'block', course: 0.8, stone: 2.2, seed: 7 });
    b.deck(11, 7, Y, { at: [16.5, 0, 11.5] });
    b.group({ at: [17.4, Y, 11.6] }, () => {
      const c = tint(stone, 0.05);
      b.ashlar(6, 4.2, 6, c, { manner: 'block', course: 0.84, stone: 1.5, only: ['+z', '-x', '+x'], openings: [{ side: '-x', w: 1.1, h: 2.1, color: SHADE }] });
      b.box(6.5, 0.35, 6.5, tint(stone, 0.1), { at: [0, 4.2, 0], ...Q });
      b.lathe([[2.55, 4.55], [2.45, 8.6], [2.8, 8.7], [2.8, 9.05], [1.85, 9.05], [1.75, 12], [2.05, 12.1], [2.05, 12.4], [0, 12.4]], c, { segs: 14, ...Q });
      for (const [a, y, r] of [[-0.5, 6.4, 2.5], [-1.9, 6.4, 2.5], [0.9, 6.4, 2.5], [-0.9, 10, 1.8]]) b.group({ rotY: a }, () => b.panel(0.55, 1.1, SHADE, { at: [0, y, r - 0.02], shape: 'round', glow: false }));
      // the fire basket
      b.cyl(0.5, 0.55, P.iron, { at: [0, 12.4, 0], rTop: 0.8, segs: 8, ...Q });
      b.loose(() => { b.cone(0.62, 1.25, 0xf0a040, { at: [0, 12.9, 0], segs: 7, jitter: false, glow: true }); });
    });
    b.light([17.4, 0, 11.6], 10, 0xffb060);

    // ---- the monument on its islet
    b.lasting(() => {
      b.group({ at: [-19.4, BED, 12.3] }, () => {
        for (const [w, y, h] of [[4.8, 0, 2], [4.2, 2, 0.45], [3.4, 2.45, 0.45]]) b.box(w, h, w, tint(stone, y * 0.02), { at: [0, y, 0], ...Q });
        b.box(1.7, 1.5, 1.7, P.marble, { at: [0, 2.9, 0], ...Q });
        const h = 3.4, s = orderSize(h, { order: 'corinthian' });
        b.orderColumn(s.r, h, P.marble, { at: [0, 4.4, 0], order: 'corinthian', plinth: true });
        b.box(0.8, entablatureSize(0.5).cornice + 0.2, 0.8, P.marble, { at: [0, 7.8, 0], ...Q });
        b.cyl(0.22, 1.1, P.bronze, { at: [0, 8.15, 0], rTop: 0.16, segs: 7, ...Q });
      });
    });

    // ---- the ship at the quay, the crane, mooring stones
    const ship: Vec3 = [late ? -8.6 : -6.4, WATER, 10.6];
    b.loose(() => { roundship(b, ship, -Math.PI / 2, { len: 14.4, sail: false }); });
    for (const dx of [-6.6, 6.4]) rope(b, [ship[0] + dx * 0.9, 0.9, 10.2], [ship[0] + dx, Y + 0.45, 7.3], 0.12);
    for (const x of [-15.6, -10.4, -2.2, 3.4, 8.6]) b.cyl(0.24, 0.62, tint(stone, 0.1), { at: [x, Y, 7.35], rTop: 0.3, segs: 7, ...Q });
    // a hoist on two legs, turned by a drum
    b.loose(() => { b.group({ at: [2.6, Y, 4.9] }, () => {
      const w = P.oak, tip: Vec3 = [-2.4, 7.2, 4.3];
      for (const s of [-1, 1]) b.beam([s * 1.1, 0, -s * 0.5], tip, 0.22, 0.22, w, Q);
      b.beam([1.9, 0, -2.4], tip, 0.06, 0.06, P.linenSail, Q);
      b.log(0.24, 1.7, w, { at: [0, 0.85, -0.1], segs: 8, ...Q });
      b.group({ at: [1.25, 1.1, -0.65], rotY: -0.4 }, () => b.lathe([[0.86, -0.06], [1, -0.06], [1, 0.06], [0.86, 0.06], [0.86, -0.06]], w, { rot: [0, 0, Math.PI / 2], segs: 12, ...Q }));
      b.beam(tip, [tip[0], 2.6, tip[2]], 0.05, 0.05, P.linenSail, Q);
      amphorae(b, [[tip[0] - 0.15, 1.7, tip[2]], [tip[0] + 0.15, 1.7, tip[2]]], P.terracotta);
    }); });
    b.loose(() => { boxes(b, [[-3.4, Y, 2.2, 1.2, 0.8, 0.8], [-4.9, Y, 2.5, 0.9, 0.7, 0.8], [-3.3, Y + 0.8, 2.2, 0.8, 0.5, 0.6]], tint(P.pine, -0.02)); });
    boxes(b, [[8.6, Y, -9.4, 1.9, 0.85, 1.1], [10.8, Y, -9.7, 1.6, 0.8, 1.1], [9.4, Y + 0.85, -9.5, 1.7, 0.8, 1.05], [14.6, Y, -10.2, 0.95, 0.9, 5]], tint(P.marble, -0.03));
    people(b, [[-6.4, Y, 5.6, P.linenSail], [-5.2, Y, 4.4, 0xb98d5e], [1.2, Y, 5.6, 0x9c5a44], [4.4, Y, 4.2, 0xb98d5e], [-12.6, Y, -1.6, P.linenSail], [-14, Y, -1.2, 0x7d6a92], [12.4, Y, 2.4, 0x8a7a5c]]);

    if (!late) amphorae(b, [[-14.6, Y, 5.4], [-14.2, Y, 5.7], [-14.7, Y, 5.8], [-13.9, Y, 5.3], [-14.3, Y, 5.2]], P.terracotta);
    else {
      // patches of rubble, a buttress, and one arch walled up but for a small door
      const rub = tint(P.rubble, 0.02);
      b.ashlar(3.2, 3.95, 0.4, rub, { at: [xs[0], Y, ZF - 0.32], manner: 'rubble', only: ['+z'], openings: [{ w: 1, h: 2, x: 0.5, color: SHADE }] });
      b.extrude([[0, 0], [1.6, 0], [0.5, 4.6], [0, 4.6]], 1.4, rub, { at: [X0 + BAY * 5 + 0.37, Y, -6.2], ...Q });
      b.box(1.25, 2.5, 0.12, mix(brick, rub, 0.4), { at: [xs[2] + BAY / 2, Y + 0.4, ZF + 0.02], ...Q });
      const many: Vec3[] = [];
      for (let i = 0; i < 9; i++) for (let k = 0; k < 4; k++) many.push([-18 + i * 0.44 + (k % 2) * 0.2, Y, 3.2 + k * 0.42]);
      amphorae(b, many, mix(P.terracotta, P.sand, 0.35));
      // the caisson: a plank box sunk on the bed, filled with rubble and concrete to above the water
      const cx = 5.6, cw = 9.5, z0 = 12, z1 = 14.9, T = new Mesh();
      T.box(cx - cw / 2, cx + cw / 2, BED, -0.75, z0, z1);
      T.add(b, tint(P.oak, -0.02));
      const posts: Bx[] = [];
      for (let i = 0; i <= 8; i++) for (const z of [z0, z1]) posts.push([cx - cw / 2 + (i * cw) / 8, BED, z, 0.2, 2.3, 0.2]);
      boxes(b, posts, tint(P.oak, 0.05));
      b.ashlar(cw - 0.5, 0.7, z1 - z0 - 0.5, rub, { at: [cx, -0.76, (z0 + z1) / 2], manner: 'rubble', only: ['+z', '-z'] });
    }
  },
};
