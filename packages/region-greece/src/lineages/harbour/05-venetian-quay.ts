import { P, tint, type BuildingDef, type Vec3 } from '@ah/kit';
import { Mesh, Q, SHADE, barrels, blockQuay, boxes, discWheels, hipRoof, lateenBoat, onWall, people, rope, sea, WATER, type Bx } from './shared';

const Y = 0.4;
/** The store: 33.5 by 13.7 m and 15.6 m to the ridge, as at Nafplio. */
const W = 33.5;
const Z1 = -0.8;
const D = 13.7;
const Z0 = Z1 - D;
const T = 0.9;
/** Floors above the quay, and the eaves. */
const F1 = 5.6;
const F2 = 9.4;
const EAVE = 13.1;
const BAY = W / 5;
const CUT = BAY / 2;

export const venetianQuay: BuildingDef = {
  id: 'venetian-quay',
  name: 'The fleet’s store',
  style: 'Venetian military building',
  date: '1713',
  summary:
    'Venice took the Morea, as the Peloponnese was called, from the Ottomans between 1685 and 1687 and held it with a fleet. This store kept the fleet’s gear dry behind thick walls; sails, rope, arms and biscuit are likely, but no list was found. ' +
    'It is symmetrical and almost bare, with its one effort at show in the row of five heavy arches. ' +
    'The model follows the naval store at Nafplio, built in 1713 under Agostino Sagredo, as a Latin inscription on its front records. That building stands on the main square and not on the water: the quay is ours. ' +
    'An Ottoman army retook the Morea in 1715. The store later served as a barracks and became a museum in 1926 or the early 1930s; sources differ.',
  materials: ['poros limestone', 'marble panel', 'timber floors', 'curved clay tiles'],
  modelledOn: 'The naval store of 1713 on Syntagma Square, Nafplio, now the archaeological museum, at its full size of about 33.5 by 13.7 m. The number and form of the windows and the goods inside are simplified',
  lookFor: [
    { label: 'Arcade', note: 'Five deep arches on heavy square piers. Carts could be loaded under cover, out of rain and sun.', at: [-6.7, 4.7, -0.7] },
    { label: 'Rusticated piers', note: 'The blocks are left with sunk joints between them, which makes the foot of the wall look stronger still.', at: [-10.05, 2.4, -0.6] },
    { label: 'Marble panel', note: 'The lion of Saint Mark and an inscription name the republic and its officer. The model leaves the panel blank.', at: [0, 7.4, -0.6] },
    { label: 'Store floors', note: 'A row of arches down the middle carries the timber floors of the upper storeys, so that heavy goods could be piled on them.', at: [10, 7.2, -7] },
    { label: 'Guns on the quay', note: 'Ships’ guns and coils of cable wait to be taken aboard. This part is imagined.', at: [11.6, 1.1, 4.2] },
  ],
  influences: ['venetian-bastions'],
  build(b) {
    const open = b.cutaway, stone = P.porosStone, pale = tint(stone, 0.08);
    // solid behind the arcade; the arcade can be walked through
    b.collider(W, D - 4.2, { at: [0, 0, Z0 + (D - 4.2) / 2] });
    for (let i = 0; i <= 5; i++) b.collider(i % 5 ? 2.2 : 1.6, 1, { at: [-W / 2 + i * BAY + (i === 0 ? 0.8 : i === 5 ? -0.8 : 0), 0, Z1 - 0.5] });
    sea(b, -22, 22, 8, 15);
    blockQuay(b, -22, 22, -15, 8, Y, stone, { coping: tint(P.citadelStone, 0.08) });
    new Mesh().quad([-22, Y + 0.02, 5], [22, Y + 0.02, 5], [22, Y + 0.02, -15], [-22, Y + 0.02, -15]).add(b, tint(P.rendzinaSoil, 0.03));

    // ---- the ground floor: five arches
    const r = 2.2, sp = 2.4, out: [number, number][] = [[-W / 2, 0], [-W / 2, F1], [W / 2, F1], [W / 2, 0]];
    for (let i = 4; i >= 0; i--) {
      const x = -W / 2 + (i + 0.5) * BAY;
      out.push([x + r, 0]);
      for (let k = 0; k <= 10; k++) out.push([x + Math.cos((k / 10) * Math.PI) * r, sp + Math.sin((k / 10) * Math.PI) * r]);
      out.push([x - r, 0]);
    }
    b.extrude(out, 1.1, stone, { at: [0, Y, Z1 - 0.55], ...Q });
    // rustication on the piers, and the arch stones
    const rust = [new Mesh(), new Mesh()], vou = new Mesh();
    for (let i = 0; i <= 5; i++) {
      const x = -W / 2 + i * BAY, a = i === 0 ? x : x - (BAY / 2 - r), c = i === 5 ? x : x + (BAY / 2 - r);
      for (let k = 0; k < 4; k++) rust[k % 2].box(a + 0.02, c - 0.02, Y + k * 0.6 + 0.02, Y + k * 0.6 + 0.55, Z1 - 0.4, Z1 + 0.1, true);
    }
    for (let i = 0; i < 5; i++) {
      const x = -W / 2 + (i + 0.5) * BAY, n = 11, z = Z1 + 0.1;
      for (let k = 0; k < n; k++) {
        const [t0, t1] = [((k + 0.06) / n) * Math.PI, ((k + 0.94) / n) * Math.PI], R = k === 5 ? 3 : 2.75;
        const p = (q: number, t: number, zz: number): Vec3 => [x + Math.cos(t) * q, Y + sp + Math.sin(t) * q, zz];
        vou.quad(p(r, t0, z), p(R, t0, z), p(R, t1, z), p(r, t1, z)).quad(p(R, t0, z), p(R, t0, Z1), p(R, t1, Z1), p(R, t1, z)).quad(p(r, t0, z), p(r, t0, Z1), p(r, t1, Z1), p(r, t1, z));
      }
    }
    rust[0].add(b, tint(stone, 0.03));
    rust[1].add(b, tint(stone, -0.03));
    vou.add(b, pale);
    // behind the arcade, the wall of the store with its doors
    const zi = Z1 - 4.2;
    b.box(W - 1, F1, 0.7, tint(stone, -0.03), { at: [0, Y, zi - 0.35], ...Q });
    for (let i = 0; i < 5; i++) {
      const x = -W / 2 + (i + 0.5) * BAY;
      b.panel(2, 2.9, i === 2 || i === 4 ? SHADE : tint(P.oak, -0.05), { at: [x, Y, zi], facing: '+z', shape: 'segmental', glow: false });
      onWall(b, [[0, 0, 0.24, 2.5], [2.24, 0, 0.24, 2.5]], pale, [x - 1.12, Y, zi]);
    }

    // ---- side and back walls below, then the two upper storeys
    const base = (w: number, x: number, z: number, f: '+x' | '-x' | '-z') => b.ashlar(w, F1, 0, stone, { at: [x, Y, z], facing: f, manner: 'block', course: 0.7, stone: 1.6, stones: 170, openings: f === '-z' ? [-10, 0, 10].map((u) => ({ x: u, sill: 2.8, w: 0.9, h: 0.9, color: SHADE, reveal: 0.05 })) : [] });
    b.sym((s) => b.box(T, F1, D, stone, { at: [s * (W / 2 - T / 2), Y, (Z0 + Z1) / 2], ...Q }));
    b.box(W - T * 2, F1, T, stone, { at: [0, Y, Z0 + T / 2], ...Q });
    base(D, W / 2 + 0.01, (Z0 + Z1) / 2, '+x');
    base(D, -W / 2 - 0.01, (Z0 + Z1) / 2, '-x');
    base(W, 0, Z0 - 0.01, '-z');
    const up = EAVE - F1, plaster = tint(stone, 0.02);
    const wins = (xs: readonly number[]) => xs.flatMap((x) => [{ x, sill: 1.15, w: 1.05, h: 1.75, color: P.windowDark, reveal: 0.25, surround: pale }, { x, sill: F2 - F1 + 1.35, w: 1.05, h: 1.05, color: P.windowDark, reveal: 0.25, surround: pale }]);
    const bay = [-2, -1, 0, 1, 2].map((i) => i * BAY);
    // front: when opened, the two bays on the right are left off
    const fw = open ? W / 2 + CUT : W, fx = -W / 2 + fw / 2;
    b.ashlar(fw, up, T, plaster, { at: [fx, Y + F1, Z1 - T / 2], manner: 'block', course: 0.62, stone: 1.35, stones: 260, only: ['+z'], openings: wins(bay.filter((x) => !open || x < CUT).map((x) => x - fx)).filter((o) => Math.abs(o.x + fx) > 1 || o.sill > 3) });
    b.ashlar(W, up, T, plaster, { at: [0, Y + F1, Z0 + T / 2], manner: 'block', course: 0.75, stone: 1.6, stones: 200, only: ['-z'], openings: [...wins(bay).map((o) => ({ ...o, side: '-z' as const })), ...(open ? wins(bay) : [])], seed: 5 });
    const sw = (s: 1 | -1, half: boolean) => {
      const d = half ? D * 0.42 : D - T * 2, z = half ? Z0 + T + d / 2 : (Z0 + Z1) / 2;
      b.ashlar(d, up, T, plaster, { at: [s * (W / 2 - T / 2), Y + F1, z], facing: s > 0 ? '+x' : '-x', manner: 'block', course: 0.75, stone: 1.6, stones: 110, only: ['+z'], openings: wins(half ? [0] : [-3.2, 3.2]), seed: 6 });
    };
    sw(-1, false);
    sw(1, open);
    // string course, cornice and corner stones
    const band = (y: number, h: number, o: number, right: number) => boxes(b, [[(-W / 2 - o + right) / 2, Y + y, Z1 + o / 2 - 0.05, right + W / 2 + o, h, o + 0.1]], pale, true);
    band(F1 - 0.18, 0.32, 0.18, W / 2 + 0.18);
    band(F2 - 0.1, 0.2, 0.1, open ? CUT : W / 2 + 0.1);
    band(EAVE - 0.35, 0.37, 0.28, open ? CUT : W / 2 + 0.28);
    b.box(W + 0.4, 0.34, 0.3, pale, { at: [0, Y + EAVE - 0.33, Z0 - 0.1], ...Q });
    b.box(0.3, 0.34, D, pale, { at: [-W / 2 - 0.12, Y + EAVE - 0.33, (Z0 + Z1) / 2], ...Q });
    if (!open) b.box(0.3, 0.34, D, pale, { at: [W / 2 + 0.12, Y + EAVE - 0.33, (Z0 + Z1) / 2], ...Q });
    // the blank panel, in a moulded frame
    b.box(2.7, 1.9, 0.2, tint(P.marble, -0.06), { at: [0, Y + 5.95, Z1 + 0.04], ...Q });
    b.panel(2.2, 1.4, P.marble, { at: [0, Y + 6.2, Z1 + 0.14], facing: '+z', depth: 0.03 });
    // (the lower window of the middle bay gives way to it)

    hipRoof(b, -W / 2 - 0.55, W / 2 + 0.55, Z0 - 0.42, Z1 + 0.5, Y + EAVE, 2.5, P.coppi, { cut: open ? CUT : undefined, ribs: 1 });

    // ---- inside: the floors on a middle row of arches, and what was kept
    const wood = tint(P.oak, 0.03), x0 = open ? CUT + 0.1 : 0;
    if (open) {
      const len = W / 2 - T - x0, xc = x0 + len / 2, zm = (Z0 + Z1) / 2, mid = W / 2 - T;
      b.box(len, 0.25, D - 2, wood, { at: [xc, Y + F1 - 0.22, zm], ...Q });
      b.box(len, 0.22, 5.6, wood, { at: [xc, Y + F2 - 0.2, Z0 + T + 2.8], ...Q });
      const row = (y: number, h: number) => {
        const o: [number, number][] = [[0, 0], [0, h], [len, h], [len, 0], [len - 0.7, 0]];
        const a = (len - 0.7 * 3) / 2;
        for (const c of [len - 0.7 - a / 2, 0.7 + a / 2]) {
          for (let k = 0; k <= 8; k++) o.push([c + Math.cos((k / 8) * Math.PI) * (a / 2), h * 0.42 + Math.sin((k / 8) * Math.PI) * (h * 0.42)]);
          o.push([c - a / 2, 0]);
          if (c > len / 2) o.push([c - a / 2 - 0.7, 0]);
        }
        b.extrude(o, 0.6, tint(P.limewash, -0.04), { at: [x0, y, zm], ...Q });
      };
      row(Y + F1 + 0.02, F2 - F1 - 0.24);
      row(Y + F2 + 0.02, EAVE - F2 - 0.3);
      // the section of wall and roof where the building is opened
      b.box(0.14, 2.3, 0.2, wood, { at: [x0, Y + EAVE, zm], ...Q });
      // rope in coils, folded sails, casks; muskets in a rack above
      b.loose(() => { for (let i = 0; i < 4; i++) for (let k = 0; k < 2; k++) b.lathe([[0.35, 0], [0.75, 0], [0.75, 0.55], [0.35, 0.55], [0.35, 0]], tint(P.reed, k * 0.05 - 0.05), { at: [5 + i * 1.75, Y + F1 + 0.04 + k * 0.56, -3.1], segs: 9, ...Q }); });
      const sails: Bx[] = [];
      for (let i = 0; i < 4; i++) for (let k = 0; k < 3 - (i % 2); k++) sails.push([13.2 + (i % 2) * 1.4, Y + F1 + 0.04 + k * 0.42, -4 + Math.floor(i / 2) * 1.5, 1.25, 0.4, 1.3]);
      b.loose(() => { boxes(b, sails, tint(P.linenSail, -0.04)); });
      barrels(b, Array.from({ length: 10 }, (_, i) => ({ at: [4.6 + i * 1.05, Y + F1 + 0.04, -10.4 - (i % 2) * 0.8] as Vec3 })), P.oak, 0.42, 1);
      const rack: Bx[] = [];
      for (let i = 0; i < 16; i++) rack.push([mid - 11 + i * 0.6, Y + F2 + 0.05, -11.9, 0.07, 1.5, 0.12]);
      b.loose(() => {
        boxes(b, rack, P.iron);
        boxes(b, [[mid - 6.5, Y + F2 + 0.7, -12, 9.8, 0.12, 0.2], [6.2, Y + F2 + 0.05, -9.4, 1.3, 0.6, 0.8], [8, Y + F2 + 0.05, -9.5, 1.3, 0.6, 0.8], [6.3, Y + F2 + 0.65, -9.4, 1.2, 0.55, 0.8]], wood);
      });
      people(b, [[11.6, Y + F1 + 0.04, -4.4, 0x3f4a63], [9.8, Y + F2 + 0.05, -9.8, 0x8a4a3a]]);
    }

    // ---- the quay: guns, cable, shot, a boat of the fleet
    b.loose(() => {
      const gun = (x: number, z: number) => b.group({ at: [x, Y, z], rotY: 0 }, () => {
        b.group({ at: [0, 0.78, 0], rot: [Math.PI / 2 - 0.05, 0, 0] }, () => b.lathe([[0, -1.25], [0.12, -1.2], [0.26, -1.05], [0.25, -0.3], [0.19, 1.15], [0.23, 1.25], [0.23, 1.35], [0.1, 1.35], [0.09, 1.1]], P.castIron, { segs: 9, ...Q }));
        boxes(b, [[-0.3, 0.3, -0.45, 0.14, 0.46, 1.5], [0.3, 0.3, -0.45, 0.14, 0.46, 1.5], [0, 0.26, -0.45, 0.6, 0.12, 1.4]], P.oak, true);
        discWheels(b, [[-0.44, 0.24, 0], [0.44, 0.24, 0], [-0.44, 0.24, -0.95], [0.44, 0.24, -0.95]], 0.24, 'x', tint(P.oak, -0.08), 0.12, 8);
      });
      for (const x of [9.4, 11.6, 13.8]) gun(x, 4.6);
    });
    b.loose(() => { for (const [x, z] of [[16.8, 4.2], [18.6, 4.6], [17.8, 2.8]]) b.lathe([[0.4, 0], [0.9, 0], [0.9, 0.5], [0.4, 0.5], [0.4, 0]], tint(P.reed, -0.04), { at: [x, Y, z], segs: 10, ...Q }); });
    const shot = new Mesh();
    for (let l = 0; l < 3; l++) for (let i = 0; i < 4 - l; i++) for (let k = 0; k < 4 - l; k++) shot.turn([[0, 0], [0.11, 0.06], [0.11, 0.17], [0, 0.23]], 5, 6.4 + (i + l / 2) * 0.24, 4.2 + (k + l / 2) * 0.24, Y + l * 0.18);
    b.loose(() => { shot.add(b, P.castIron); });
    b.box(0.5, 0.5, 5.6, P.oakSilver, { at: [-18.8, Y, 1.4], ...Q });
    b.box(0.5, 0.5, 5.6, tint(P.oakSilver, -0.05), { at: [-18.2, Y, 1.6], ...Q });
    lateenBoat(b, [-9.4, WATER, 11.3], -Math.PI / 2, 12.5, tint(P.oak, -0.03), P.frescoRed, { sail: true });
    for (const x of [-15, -9, -3.4, 3, 9, 15]) b.cyl(0.2, 0.7, P.citadelStone, { at: [x, Y, 7.3], rTop: 0.26, segs: 7, ...Q });
    rope(b, [-14.6, -0.1, 10.7], [-15, Y + 0.5, 7.3], 0.1);
    rope(b, [-4.2, -0.1, 10.7], [-3.4, Y + 0.5, 7.3], 0.1);
    b.cyl(0.09, 9.5, P.oakSilver, { at: [20.4, Y, 5.8], segs: 6, ...Q });
    b.loose(() => { new Mesh().quad([20.5, Y + 9.2, 5.8], [22, Y + 9, 5.95], [22, Y + 7.7, 5.75], [20.5, Y + 7.8, 5.8]).add(b, P.frescoRed); });
    people(b, [[8.2, Y, 3.4, 0x3f4a63], [12.6, Y, 2.8, 0x8a4a3a], [-7.4, Y, 5.4, 0xb98d5e], [-9.4, Y, 6.2, P.linenSail], [2.8, Y, 2, 0x8a4a3a], [-14.2, Y, 1.6, 0x3f4a63]]);
  },
};
