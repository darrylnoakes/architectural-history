import { P, caique, car, lamp, mix, tint, type BuildingDef, type Vec3 } from '@ah/kit';
import { BED, Mesh, Q, WATER, blockQuay, boxes, hull, onWall, people, rope, sea, type Bx } from './shared';

const Y = 0.6;
const YELLOW = 0xe0b434;
/** The ice house, 6.4 by 5 m. */
const I = { x: 10.8, z: -5.4, w: 6.4, d: 5, h: 3.4 };

export const ferryQuay: BuildingDef = {
  id: 'ferry-quay',
  name: 'Fishing quay and yachts',
  style: 'Modern Greek harbour works',
  date: 'late 1960s',
  summary:
    'Lorries and trains now carry the freight, and the old quay is left to a few fishing boats and, in summer, to visiting yachts. ' +
    'It has been rebuilt in plain concrete, with a small light at the end of the mole and a flat-roofed ice house where the catch is boxed. ' +
    'Diesel engines have replaced the sails of the caiques, though many hulls are still built of wood in the old shape. ' +
    'Quays of this kind were poured all along the Greek coast in these years. The arrangement here is made up from several.',
  materials: ['concrete', 'whitewashed block', 'steel', 'glass fibre'],
  modelledOn: 'Generic: the small harbours of the Gulf of Corinth and the Saronic Gulf. The light, the boats and the ice house are of common types and copy no single place',
  lookFor: [
    { label: 'Light on the mole', note: 'A small tower at the end of the mole, lit without a keeper. Boats steer in by its lamp.', at: [19.2, 5.2, 11.9] },
    { label: 'Caiques', note: 'Broad wooden boats with a high bow and an engine. The European Union has paid owners to give up fishing, and since the 1990s many such boats have been broken up.', at: [-14.6, 1.2, 11.2] },
    { label: 'Ice house', note: 'A plain box of concrete with thick walls. Crushed ice comes down a chute, and fish leave in crates for the market.', at: [9.4, 3.2, -2.8] },
    { label: 'Nets', note: 'Nylon nets are heaped on the quay to dry and be mended. Yellow floats keep the top edge up.', at: [-7.2, 1.2, 4.4] },
    { label: 'Yacht', note: 'Light hulls of glass fibre with a tall metal mast. Sailing holidays grew quickly in Greece from the 1970s.', at: [6.2, 0.5, 11.2] },
  ],
  influences: [],
  build(b) {
    const open = b.cutaway, con = P.concrete;
    b.collider(I.w, I.d, { at: [I.x, 0, I.z] });
    b.collider(1.8, 1.8, { at: [19.2, 0, 11.9] });
    sea(b, -22, 22, 8, 15);
    blockQuay(b, -22, 22, -15, 8, Y, tint(con, -0.02), { stone: 4.4, coping: tint(con, 0.06) });
    // asphalt behind, a painted edge, and a strip of paving with a tree or two
    new Mesh().quad([-22, Y + 0.02, -0.6], [22, Y + 0.02, -0.6], [22, Y + 0.02, -13], [-22, Y + 0.02, -13]).add(b, mix(P.asphalt, con, 0.25));
    boxes(b, [[0, Y, 7.65, 43.8, 0.05, 0.24]], YELLOW);
    boxes(b, Array.from({ length: 7 }, (_, i): Bx => [-20.6 + i * 2.7, Y, -9.8, 0.12, 0.035, 5]), P.white);
    b.box(44, 0.16, 1.9, tint(con, 0.05), { at: [0, Y, -14], ...Q });
    for (const x of [-17, -8, 1, 19]) b.tree(4.6, { at: [x, Y + 0.1, -13.2], kind: 'round', color: P.oliveLeaf });
    // old tyres hung as fenders
    const tyre = new Mesh();
    for (let i = 0; i < 9; i++) tyre.roll(0.42, 0.2, 10, [-19 + i * 3.7, -0.15, 8.16], 'z');
    b.loose(() => { tyre.add(b, 0x26272a); });

    // ---- the mole at the right, and its light
    b.box(5.6, Y - BED, 7.4, tint(con, -0.03), { at: [19.2, BED, 11.25], ...Q });
    b.box(5.6, 1, 0.5, tint(con, 0.03), { at: [19.2, Y, 14.7], ...Q });
    b.deck(5.6, 6.6, Y, { at: [19.2, 0, 11.2] });
    b.group({ at: [19.2, Y, 11.9] }, () => {
      b.box(2, 0.4, 2, tint(con, 0.02), { at: [0, 0, 0], ...Q });
      b.lathe([[0.72, 0.4], [0.5, 4.2], [0.85, 4.35], [0.85, 4.5], [0.42, 4.5]], P.white, { segs: 12, ...Q });
      b.cyl(0.58, 0.55, 0x3f8a5a, { at: [0, 1.9, 0], rTop: 0.55, segs: 12, ...Q });
      b.cyl(0.66, 0.02, 0x3f8a5a, { at: [0, 1.88, 0], segs: 12, ...Q });
      b.cyl(0.34, 0.62, 0x9fd8a8, { at: [0, 4.5, 0], segs: 10, jitter: false, glow: true });
      b.cone(0.48, 0.4, 0x3f8a5a, { at: [0, 5.12, 0], segs: 10, ...Q });
      b.panel(0.55, 1.5, 0x5a6a70, { at: [0, 0.4, 0.68], facing: '+z' });
    });
    b.light([19.2, 0, 11.9], 7, 0x9fe0b0);

    // ---- the ice house; opened, the roof comes off
    b.group({ at: [I.x, Y, I.z] }, () => {
      const { w, d, h } = I, t = 0.3, wall = P.whiteRender ?? P.white, m = new Mesh(), zf = d / 2;
      m.box(-w / 2, w / 2, 0, h, -zf, -zf + t).box(-w / 2, -w / 2 + t, 0, h, -zf + t, zf).box(w / 2 - t, w / 2, 0, h, -zf + t, zf);
      m.box(-w / 2 + t, -2.5, 0, h, zf - t, zf).box(-0.3, 1.2, 0, h, zf - t, zf).box(2.3, w / 2 - t, 0, h, zf - t, zf).box(-2.5, -0.3, 2.4, h, zf - t, zf, true).box(1.2, 2.3, 0, 1.1, zf - t, zf).box(1.2, 2.3, 2.2, h, zf - t, zf, true);
      m.add(b, wall);
      b.box(w - t * 2, 0.06, d - t * 2, tint(con, -0.06), { at: [0, 0, 0], ...Q });
      // blue band, sliding door pushed aside, a canopy over the door
      onWall(b, [[-2.85, 0, 0.7, 0.7], [0.45, 0, 1.5, 0.7], [2.75, 0, 0.9, 0.7]], 0x3f78a8, [0, 0, zf], 0, 0.012);
      b.box(1.2, 2.3, 0.08, 0x3f78a8, { at: [0.35, 0.08, zf + 0.08], ...Q });
      b.box(3.4, 0.14, 1.4, con, { at: [-1.2, 2.6, zf + 0.7], ...Q });
      if (!open) {
        b.box(w + 0.5, 0.26, d + 0.5, con, { at: [0, h, 0], ...Q });
        b.box(1.3, 0.9, 1, P.steel, { at: [1.6, h + 0.26, -1], ...Q });
      } else boxes(b, [[0, h, -zf + 0.15, w, 0.05, 0.3], [-w / 2 + 0.15, h, 0.15, 0.3, 0.05, d - 0.3], [w / 2 - 0.15, h, 0.15, 0.3, 0.05, d - 0.3], [0, h, zf - 0.15, w - 0.6, 0.05, 0.3]], con);
      // the ice bin and its chute, a table, crates of fish, scales
      b.box(2.1, 2.3, 1.5, P.steel, { at: [1.6, 0.06, -1.3], ...Q });
      b.beam([0.6, 1.5, -1.2], [-0.5, 0.75, -0.9], 0.5, 0.08, tint(P.steel, 0.06), Q);
      b.loose(() => { new Mesh().turn([[0.75, 0], [0.4, 0.4], [0, 0.6]], 7, -0.7, -0.9, 0.06).add(b, 0xdfeaf0); });
      b.loose(() => { boxes(b, [[-2, 0.86, 0.1, 1.2, 0.08, 2.4], [-2.4, 0.06, -0.9, 0.08, 0.8, 0.08], [-1.6, 0.06, -0.9, 0.08, 0.8, 0.08], [-2.4, 0.06, 1.1, 0.08, 0.8, 0.08], [-1.6, 0.06, 1.1, 0.08, 0.8, 0.08]], P.steel, true); });
      people(b, [[-0.8, 0.06, 0.6, 0x3d5a78]]);
    });
    const crate = (list: readonly Vec3[], c: number) => b.loose(() => {
      const m = new Mesh(), f = new Mesh();
      for (const [x, y, z] of list) {
        m.box(x - 0.36, x + 0.36, y, y + 0.26, z - 0.24, z + 0.24);
        f.quad([x - 0.31, y + 0.265, z + 0.2], [x + 0.31, y + 0.265, z + 0.2], [x + 0.31, y + 0.265, z - 0.2], [x - 0.31, y + 0.265, z - 0.2]);
      }
      m.add(b, c);
      f.add(b, 0xb9c6cc);
    });
    crate([[8.4, Y + 0.94, -5.9], [9.2, Y + 0.94, -4.8], [8.6, Y, -1.4], [8.6, Y + 0.27, -1.4], [8.6, Y + 0.54, -1.4], [7.8, Y, -1.4], [7.8, Y + 0.27, -1.4]], 0x3f78a8);
    crate([[8.9, Y + 0.94, -5.3], [6.6, Y, 5.8], [6.6, Y + 0.27, 5.8], [5.8, Y, 5.7], [-12.4, Y, 6], [-11.6, Y, 6.1], [-12.4, Y + 0.27, 6]], 0xd9822b);

    // ---- nets in heaps, with floats
    const net = (x: number, z: number, r: number, c: number) => b.loose(() => {
      new Mesh().turn([[r, 0], [r * 0.85, 0.25], [r * 0.45, 0.52], [0, 0.62]], 9, x, z, Y).add(b, c);
      const f = new Mesh();
      for (let i = 0; i < 9; i++) {
        const a = i * 0.7 + x, q = r * (0.35 + 0.06 * i);
        f.turn([[0, 0], [0.09, 0.07], [0, 0.15]], 5, x + Math.cos(a) * q, z + Math.sin(a) * q, Y + 0.56 - q / r * 0.42);
      }
      f.add(b, YELLOW);
    });
    net(-7.2, 4.4, 1.5, 0xb0623c);
    net(-4.2, 4.9, 1.15, 0x4f7a6a);
    net(-17.8, 4.6, 1.3, 0xb0623c);

    // ---- boats: two caiques with engines, a yacht lying along the quay
    b.loose(() => {
      caique(b, [-14.6, WATER, 11.2], -Math.PI / 2, { len: 11, engine: true, color: P.white, trim: 0x3f78a8 });
      caique(b, [-3.4, WATER, 10.6], Math.PI / 2, { len: 8.5, engine: true, color: 0x3f78a8, trim: P.white });
    });
    const yacht = (x: number, z: number, L: number, ry: number, stripe: number) => b.loose(() => b.group({ at: [x, WATER, z], rotY: ry }, () => {
      const H = L / 2, w = L * 0.16;
      hull(b, [[-H, w * 0.62, 1, 0.1], [-H * 0.4, w, 0.95, -0.35], [H * 0.1, w, 1, -0.4], [H * 0.6, w * 0.6, 1.1, -0.3], [H, 0.05, 1.25, 0.1]], P.white, stripe, mix(P.white, P.pine, 0.25), { sink: 0.12, band: 0.82 });
      b.box(w * 1.15, 0.42, L * 0.34, P.white, { at: [0, 0.88, L * 0.05], ...Q });
      for (const s of [1, -1]) onWall(b, [[0, 1.02, L * 0.26, 0.16]], P.windowDark, [s * w * 0.575, 0, L * 0.05], s * Math.PI / 2, 0.015);
      b.cyl(0.07, L * 1.15, P.steel, { at: [0, 1.25, L * 0.1], rTop: 0.05, segs: 6, ...Q });
      b.beam([0, 2.1, L * 0.09], [0, 2.05, -H * 0.72], 0.09, 0.09, P.steel, Q);
      b.beam([0, 2.26, L * 0.07], [0, 2.2, -H * 0.68], 0.24, 0.22, stripe, Q);
      const top = 1.25 + L * 1.13;
      for (const e of [[0, 1.25, H * 0.97], [0, 1, -H * 0.97], [w * 0.95, 1, L * 0.08], [-w * 0.95, 1, L * 0.08]] as Vec3[]) b.beam([0, top, L * 0.1], e, 0.025, 0.025, P.steel, Q);
    }));
    b.loose(() => {
      yacht(6.2, 10.6, 11, -Math.PI / 2, 0x2f4f7a);
      yacht(13.6, 11.5, 6.4, 0, 0x9a3b34);
    });
    for (const x of [-20, -9.6, -7.2, 0.8, 11.4, 15.2]) b.lathe([[0.2, 0], [0.16, 0.34], [0.27, 0.42], [0.2, 0.54], [0, 0.56]], P.castIron, { at: [x, Y, 7], segs: 8, ...Q });
    rope(b, [-19.6, 0.4, 10.6], [-20, Y + 0.4, 7], 0.12);
    rope(b, [-9.8, 0.3, 10.4], [-9.6, Y + 0.4, 7], 0.12);
    rope(b, [0.3, 0.2, 10.1], [0.8, Y + 0.4, 7], 0.12);
    rope(b, [11.3, 0, 10.2], [11.4, Y + 0.4, 7], 0.12);
    rope(b, [1, 0.1, 10.3], [0.8, Y + 0.4, 7], 0.12);
    // parked cars, a bench, lamps
    car(b, 'sixties', 0x9fb8b4, [-13.8, Y + 0.02, -9.8], Math.PI);
    car(b, 'sixties', 0xc9b98a, [-5.8, Y + 0.02, -9.8], 0);
    for (const x of [-15, -1, 16.4]) lamp(b, 'modern', [x, Y, 1.4], 0);
    boxes(b, [[2.4, Y + 0.42, 0.4, 2, 0.08, 0.5], [2.4, Y + 0.5, 0.16, 2, 0.5, 0.06], [1.6, Y, 0.4, 0.1, 0.42, 0.44], [3.2, Y, 0.4, 0.1, 0.42, 0.44]], 0x3f78a8, true);
    people(b, [[-7.8, Y, 2.6, 0x3d5a78], [-5.6, Y, 6.2, P.white], [2, Y, 1.4, 0x8a4a4a], [6.4, Y, 4.6, 0xd9822b], [-16.2, Y, 6.4, 0x3d5a78], [14.6, Y, 5, P.white]]);
  },
};
