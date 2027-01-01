import { P, mix, tint, utilityPole, type Builder, type BuildingDef } from '@ah/kit';
import { ark, pews, tablets } from './shared';

const W = 8, D = 11, T = 0.25;
const COLOURS = [P.shutterBlueLevant, P.gold, P.cladGreen, P.lacquerRed];

/** A small high window of coloured panes. One pane in each is the ordinary dark glass, so that it can show a light. */
function panes(b: Builder, x: number, y: number, z: number, facing: '+x' | '-x' | '+z' | '-z', k: number) {
  b.window(1.3, 0.95, { at: [x, y, z], facing, frame: P.concrete, border: 0.07 });
  const sx = facing === '+x' ? 1 : facing === '-x' ? -1 : 0, sz = facing === '+z' ? 1 : facing === '-z' ? -1 : 0;
  for (let i = 0; i < 3; i++) {
    const o = (i - 1) * 0.4;
    b.panel(0.3, 0.32, COLOURS[(i + k) % 4], { at: [x + sz * o, y + (i % 2 ? 0.5 : 0.12), z - sx * o], facing, depth: 0.1 });
  }
}

export const estateSynagogues: BuildingDef = {
  id: 'estate-synagogues',
  name: 'Synagogues of the estate',
  style: 'Public housing, plain concrete block',
  date: '1955',
  summary:
    'The new estate houses immigrants from many countries, and they do not pray to the same melodies or with quite the same words. So a corner of ground holds not one synagogue but several, each a single plain room. ' +
    'The hall under the concrete vault is kept by families from Tripoli in Libya, the flat-roofed one by families from Morocco, and the old army hut by families from Yemen. Those from Iraq and from Romania have rooms of their own elsewhere on the estate. ' +
    'Many had left their homes and property behind. The state or the town gave the ground and the bare shell, and members did much of the rest. In this town other congregations began in houses whose Arab owners had been expelled in July 1948.',
  materials: ['hollow concrete block', 'sprayed grey plaster', 'reinforced concrete', 'timber boards', 'asbestos cement sheet', 'coloured glass'],
  modelledOn: 'No single place. Small synagogues of this kind, each named for a community or a home town, stand in many Israeli towns, Lod and Ramla among them, and many are still in use. The three families of worshippers named here are an invented example.',
  influences: ['mass-housing', 'hut-imports'],
  revisions: [{ year: 1990, note: 'A family has paid for the Moroccan hall to be faced in marble and given a small metal dome, in memory of a relative. Gifts like this have changed many such halls.' }],
  lookFor: [
    { label: 'Hall under a vault', note: 'A thin concrete barrel spans the room without columns. It is cheap, and it sets the building apart from the flats.', at: [-11.6, 4.7, 4.2] },
    { label: 'Tablets over the door', note: 'A pair of round-headed tablets, for the Ten Commandments, is often the only sign on the outside.', at: [0, 3.5, 2.2] },
    { label: 'Army hut', note: 'A surplus timber hut under asbestos sheets, given as a stopgap. Some lasted for decades.', at: [11.6, 3.6, 5.4] },
    { label: 'Tap for washing hands', note: 'A row of taps over a trough by the path, for washing the hands before prayer.', at: [-5.9, 1.2, 6] },
    { label: 'Frame of a festival booth', note: 'In autumn it is roofed with branches and the congregation eats in it during the week of Sukkot.', at: [5.4, 2.6, 9.3] },
  ],
  build(b) {
    const cut = b.cutaway, pl = P.shikunPlaster, con = P.concrete, solid = { jitter: false as const };
    /** The shell of one hall: walls, floor, windows, benches, the ark on the back wall. `lo` cuts the right wall and lifts the roof. */
    const hall = (x: number, z: number, h: number, wall: number, k: number, door: number, open: boolean, cloth: number) => {
      const at = (dx: number, y: number, dz: number): [number, number, number] => [x + dx, y, z + dz];
      const o = { ...solid };
      b.box(W + 0.3, 0.2, D + 0.3, con, { at: at(0, 0, 0), ...o });
      b.box(T, h, D, wall, { at: at(-W / 2 + T / 2, 0.2, 0), ...o });
      b.box(T, open ? 1.0 : h, D, wall, { at: at(W / 2 - T / 2, 0.2, 0), ...o });
      b.box(W - T * 2, h, T, wall, { at: at(0, 0.2, -D / 2 + T / 2), ...o });
      b.box(W - T * 2, h, T, wall, { at: at(0, 0.2, D / 2 - T / 2), ...o });
      b.panel(1.7, 2.2, door, { at: at(0, 0.2, D / 2), facing: '+z', depth: 0.08 });
      b.box(2.6, 0.14, 1.1, con, { at: at(0, 2.6, D / 2 + 0.55), ...o });
      b.box(2.4, 0.12, 1.2, con, { at: at(0, 0, D / 2 + 0.7), ...o });
      for (const dz of [-3.6, 0, 3.6]) {
        panes(b, x - W / 2, 1.9, z + dz, '-x', k + Math.round(dz));
        if (!open) panes(b, x + W / 2, 1.9, z + dz, '+x', k + 1 + Math.round(dz));
      }
      b.sym((s) => { panes(b, x + s * 2.6, 1.9, z + D / 2, '+z', k); panes(b, x + s * 2.6, 1.9, z - D / 2, '-z', k + 1); });
      if (open) {
        ark(b, 1.6, 2, at(0, 0.5, -D / 2 + T), P.larch, cloth);
        b.box(2.6, 0.3, 1.3, con, { at: at(0, 0.2, -D / 2 + 0.9), ...o });
        b.box(1.5, 0.3, 1.5, tint(P.larch, -0.05), { at: at(0, 0.2, -0.6), ...o });
        b.box(1.1, 0.95, 0.55, P.larch, { at: at(0, 0.5, -0.9), ...o });
        // benches round the walls, facing in, as in the East; and two rows behind the desk
        b.box(0.45, 0.45, 8, P.larch, { at: at(-W / 2 + 0.6, 0.2, 0.6), ...o });
        b.box(0.45, 0.45, 8, P.larch, { at: at(W / 2 - 0.6, 0.2, 0.6), ...o });
        pews(b, 4.6, x, 0.2, [z + 1.6, z + 2.8], P.larch);
        // the women's end: a curtain across the last bays
        b.loose(() => { b.box(W - T * 2 - 0.1, 1.5, 0.05, P.linenSail, { at: at(0, 0.5, 3.6), ...o }); });
      }
      b.collider(W, D, { at: [x, 0, z] });
    };

    // ---- the hall under a vault (Tripoli): its end walls rise into the curve
    const vx = -11.6, vz = -1.2, vh = 3.1;
    hall(vx, vz, vh, pl, 0, P.shutterBlueLevant, cut, P.lacquerRed);
    const seg = (n: number, r: number, f: number): [number, number][] => Array.from({ length: n + 1 }, (_, i) => { const a = (i / n) * Math.PI; return [-Math.cos(a) * r, Math.sin(a) * r * f] as [number, number]; });
    b.sym((s) => b.extrude(seg(10, W / 2, 0.42), T, pl, { at: [vx, 0.2 + vh, vz + s * (D / 2 - T / 2)], ...solid }));
    b.window(1.5, 0.9, { at: [vx, 0.2 + vh + 0.25, vz + D / 2], shape: 'round', frame: con, bars: [3, 1] });
    if (cut) {
      // the far quarter of the vault stays
      const n = 5, r0 = W / 2 + 0.25, out: [number, number][] = [], inn: [number, number][] = [];
      for (let i = 0; i <= n; i++) { const a = (i / n) * (Math.PI / 2) * 0.72; out.push([-Math.cos(a) * r0, Math.sin(a) * r0 * 0.44]); inn.push([-Math.cos(a) * (r0 - 0.25), Math.sin(a) * (r0 - 0.25) * 0.42]); }
      b.extrude([...out, ...inn.reverse()], D + 0.7, con, { at: [vx, 0.2 + vh, vz], ...solid });
    } else b.extrude([...seg(12, W / 2 + 0.25, 0.44), ...seg(12, W / 2, 0.42).reverse()], D + 0.7, con, { at: [vx, 0.2 + vh, vz], ...solid });

    // ---- the flat-roofed hall (Morocco), set back
    const mx = 0, mz = -3.4, mh = 3.9;
    hall(mx, mz, mh, pl, 1, P.larch, cut, P.shutterBlueLevant);
    if (!cut) {
      b.box(W + 0.5, 0.25, D + 0.5, con, { at: [mx, 0.2 + mh, mz], ...solid });
      b.box(W + 0.5, 0.35, 0.2, pl, { at: [mx, 0.45 + mh, mz + D / 2 + 0.15], ...solid });
      b.box(1.2, 0.5, 1.2, con, { at: [mx - 2.4, 0.45 + mh, mz - 3.6], ...solid });
    } else b.box(W + 0.5, 0.25, 1.4, con, { at: [mx, 0.2 + mh, mz + D / 2 - 0.45], ...solid });

    // ---- the hut (Yemen): boards and asbestos
    const hx = 11.6, hz = 0, board = mix(P.stockadeTimber, P.shikunPlaster, 0.25);
    hall(hx, hz, 2.6, board, 2, P.doorGreenLevant, false, P.lacquerRed);
    for (let i = 0; i < 9; i++) for (const s of [1, -1]) b.box(0.05, 2.6, 0.08, tint(board, -0.08), { at: [hx + s * (W / 2 + 0.01), 0.2, hz - D / 2 + 0.6 + i * 1.22], ...solid });
    b.gable(W, D, 1.5, P.asbestosSheet, { at: [hx, 2.8, hz], ridge: 'z', overhang: 0.35, wall: board, thick: 0.08 });
    for (let i = 0; i < 5; i++) for (const s of [1, -1]) b.beam([hx + s * 4.3, 2.79, hz - 4.6 + i * 2.3], [hx + 0.05 * s, 4.4, hz - 4.6 + i * 2.3], 0.08, 0.05, tint(P.asbestosSheet, -0.07), solid);
    b.box(1.1, 0.5, 0.06, P.white, { at: [hx, 3.1, hz + D / 2 + 0.03], ...solid });

    // ---- the yard: paths, tap, bench under a tree, booth frame, wire fence
    const path = tint(P.concrete, 0.03);
    b.box(33, 0.04, 1.6, path, { at: [0, 0, 7.4], ...solid });
    for (const [x, z] of [[vx, vz], [mx, mz], [hx, hz]]) b.box(1.8, 0.04, 6.6 - (z + D / 2), path, { at: [x, 0, (6.6 + z + D / 2) / 2], ...solid });
    b.box(2, 0.04, 3.8, path, { at: [0, 0, 10.1], ...solid });
    b.box(1.7, 0.75, 0.5, con, { at: [-5.9, 0, 5.7] });
    b.box(1.7, 0.95, 0.14, con, { at: [-5.9, 0.4, 5.4] });
    for (const x of [-6.4, -5.9, -5.4]) b.box(0.06, 0.07, 0.22, P.bronze, { at: [x, 1.12, 5.55], ...solid });
    b.tree(6.2, { at: [-6.6, 0, 9.9], kind: 'round', color: P.leafDark });
    b.cyl(1.2, 0.42, con, { at: [-6.6, 0, 9.9], segs: 10 });
    b.loose(() => {
      b.box(2.4, 0.08, 0.4, P.larch, { at: [-10.4, 0.42, 9.4], ...solid });
      b.sym((s) => b.box(0.1, 0.42, 0.36, con, { at: [-10.4 + s * 0.9, 0, 9.4], ...solid }));
      for (const x of [3.2, 7.6]) for (const z of [8.7, 11.5]) b.box(0.1, 2.4, 0.1, P.larch, { at: [x, 0, z], ...solid });
      for (const z of [8.7, 11.5]) b.box(4.7, 0.1, 0.1, P.larch, { at: [5.4, 2.4, z], ...solid });
      for (let i = 0; i < 7; i++) b.box(0.08, 0.07, 3.2, P.larch, { at: [3.4 + i * 0.67, 2.5, 10.1], ...solid });
      b.box(3.4, 0.08, 0.8, P.larch, { at: [5.4, 0.72, 10.1], ...solid });
      b.sym((s) => b.box(0.08, 0.72, 0.7, P.larch, { at: [5.4 + s * 1.4, 0, 10.1], ...solid }));
    });
    b.sym((s) => {
      b.box(15.9, 0.55, 0.2, pl, { at: [s * 9.55, 0, 12.4], ...solid });
      b.box(0.3, 1.2, 0.3, pl, { at: [s * 1.6, 0, 12.4], ...solid });
      b.box(0.2, 0.55, 24.8, pl, { at: [s * 17.4, 0, 0], ...solid });
      b.collider(16, 0.2, { at: [s * 9.5, 0, 12.4] });
      b.collider(0.2, 24.8, { at: [s * 17.4, 0, 0] });
    });
    b.box(34.8, 0.55, 0.2, pl, { at: [0, 0, -12.4], ...solid });
    b.collider(34.8, 0.2, { at: [0, 0, -12.4] });
    utilityPole(b, 'timber', [16.4, 0, 10.8], 0.3, { h: 7, lamp: true });
    for (const [x, y, z] of [[vx, 2.35, vz], [mx, 2.35, mz], [hx, 2.35, hz]]) {
      b.box(0.3, 0.14, 0.1, P.windowLit, { at: [x + 1.15, y, z + D / 2 + 0.06], ...solid });
      b.light([x, 0.1, z + D / 2 + 1], 2.8, 0xffe0b0);
    }

    // ---- altered pieces last: the Moroccan hall faced and domed
    const front = mz + D / 2;
    if (b.since(1990)) {
      const m = P.stoneCladding;
      b.sym((s) => b.box(2.95, mh + 0.6, 0.12, m, { at: [mx + s * 2.62, 0.2, front + 0.12], ...solid }));
      b.box(2.3, mh + 0.6 - 2.6, 0.12, m, { at: [mx, 2.8, front + 0.12], ...solid });
      b.sym((s) => { panes(b, mx + s * 2.6, 1.9, front + 0.18, '+z', 1); b.box(0.35, mh + 0.6, 0.2, tint(P.marbleRed, 0.12), { at: [mx + s * 1.3, 0.2, front + 0.18], ...solid }); });
      b.cyl(1.05, 0.5, m, { at: [mx, 0.45 + mh, front - 1.2], segs: 8, ...solid });
      b.dome(1, P.steel, { at: [mx, 0.95 + mh, front - 1.2], squash: 1, segs: 12, ...solid });
      tablets(b, 0.95, [mx, 3.0, front + 0.18], P.marble);
    } else tablets(b, 0.95, [mx, 3.0, front], P.whitewash);
  },
};
