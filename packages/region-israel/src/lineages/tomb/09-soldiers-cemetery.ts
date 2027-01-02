import { P, tint, type BuildingDef } from '@ah/kit';
import { Bag, boxes, stones, type Bx, type V } from './shared';

/* 50 x 40 m, rising to the back: a paved square (z = 6 to 18), a first terrace at 0.5 m and a second at 1.1 m. */
const Y1 = 0.5, Y2 = 1.1, Z1 = 5.6, Z2 = -6.4, ZB = -18.4;

export const soldiersCemetery: BuildingDef = {
  id: 'soldiers-cemetery',
  name: 'Military cemetery and memorial',
  style: 'Israeli state cemetery and later concrete memorial',
  date: 'about 1950 to today',
  summary:
    'The soldiers from the town who have been killed since 1947 are buried and remembered here. Every grave has the same form, whatever the rank: a planted bed with a low stone at its head like a pillow, with a name, a rank and the dates. The stone follows Jewish custom in being plain, and visitors leave a small pebble on it. ' +
    'Families come above all on the day of remembrance in spring. ' +
    'The town’s other dead lie elsewhere: its Muslims and Christians have cemeteries of their own that are still in use, and its Jews a civil one.',
  materials: ['limestone', 'low shrubs such as rosemary', 'raw concrete', 'pine and cypress'],
  modelledOn:
    'The form common to Israel’s military cemeteries. The architect Asher Hiram won a competition for it in 1949, a law of 1950 made it the duty of the state, and the uniform headstone was brought in from 1951. The square, the memorial and the number of graves are invented and copy no particular town.',
  revisions: [{ year: 1975, note: 'A second terrace of graves has been laid out behind the first, and a memorial of raw concrete stands on the square.' }],
  lookFor: [
    { label: 'Pillow stones', note: 'Low, slightly tilted, and all alike. On the real ones only the words differ.', at: [8.4, 0.9, 0.6] },
    { label: 'Planted graves', note: 'Each bed is framed in stone and filled with earth and low evergreen shrubs, so that the whole terrace is a garden.', at: [-8.4, 0.9, 1.0] },
    { label: 'Memorial', note: 'Concrete slabs stacked 8 m high, added in the 1970s. Many towns built memorials of raw concrete in those years; this one stands for them all.', at: [-13.5, 6.4, 11.4] },
    { label: 'Square and wall', note: 'A paved place for ceremonies, closed by a wall of rough limestone where wreaths are laid.', at: [13.5, 1.8, 7.0] },
    { label: 'Flagpole', note: 'The flag is lowered to half height on the day of remembrance. It is shown here without a design.', at: [5.6, 7.4, 9.6] },
  ],
  build(b) {
    const st = P.mizziLimestone, late = b.since(1975), con = P.concreteRaw;
    b.box(48.8, 0.05, 38.8, tint(P.grassDry, 0.0), { at: [0, -0.02, 0], jitter: false });
    // ---- terraces: a retaining wall in front, earth and gravel behind
    const gravel = tint(P.chalkCut, -0.12);
    const terrace = (y0: number, y1: number, zf: number, zb: number) => {
      b.box(44, y1, zf - zb, gravel, { at: [0, 0, (zf + zb) / 2], jitter: false });
      b.ashlar(44, y1 - y0 + 0.02, 0, st, { at: [0, y0, zf + 0.01], manner: 'rubble', stones: 80, seed: 4 });
      for (const s of [1, -1]) boxes(b, [[s * 12.3, y1, zf - 0.2, 19.2, 0.1, 0.42]], tint(st, 0.05));
      b.deck(44, zf - zb, y1, { at: [0, 0, (zf + zb) / 2] });
      b.stairs(4.6, y1 - y0, 1.2, 4, tint(st, 0.03), { at: [0, y0, zf + 0.6] });
    };
    terrace(0, Y1, Z1, late ? Z2 : -7.2);
    if (late) terrace(Y1, Y2, Z2, ZB);

    // ---- the graves: a stone frame, a bed of shrubs, a pillow stone at the head
    const F = new Bag(), G = new Bag(), S = new Bag();
    const grave = (x: number, y: number, z: number, i: number) => {
      F.box([x, y, z, 0.92, 0.22, 1.9]);
      G.box([x, y + 0.2, z + 0.24, 0.72, 0.16 + (i % 3) * 0.03, 1.22]);
      const X = 0.32, a = y + 0.22, z0 = z - 0.88, z1 = z - 0.46, h0 = a + 0.3, h1 = a + 0.12, f = (u: number, v: number, w: number): V => [x + u, v, w];
      S.quad(f(-X, h1, z1), f(X, h1, z1), f(X, h0, z0), f(-X, h0, z0));
      S.quad(f(-X, a, z1), f(X, a, z1), f(X, h1, z1), f(-X, h1, z1));
      S.quad(f(X, a, z0), f(-X, a, z0), f(-X, h0, z0), f(X, h0, z0));
      for (const s of [1, -1]) S.quad(f(s * X, a, z1), f(s * X, a, z0), f(s * X, h0, z0), f(s * X, h1, z1));
    };
    const rows: [number, number][] = [[2.8, Y1], [-0.4, Y1], [-3.6, Y1], ...(late ? [[-9.6, Y2], [-13.2, Y2]] as [number, number][] : [])];
    rows.forEach(([z, y], r) => { for (const s of [1, -1]) for (let i = 0; i < 12; i++) grave(s * (3.7 + i * 1.5), y, z, i + r); });
    F.put(b, tint(st, 0.02), { jitter: false });
    b.lasting(() => {
      G.put(b, mixGreen(), { jitter: false });
      S.put(b, P.melekeLimestone, { jitter: false });
    });
    // pebbles left on a few of them
    stones(b, [[5.2, 2.02, 0.09, Y1 + 0.48], [-6.7, -1.16, 0.09, Y1 + 0.48], [-6.55, -1.1, 0.07, Y1 + 0.46], [11.2, -4.36, 0.09, Y1 + 0.48], [-14.2, 2.05, 0.08, Y1 + 0.48]], P.fieldStone);

    // ---- the square
    b.box(36, 0.07, 11.6, tint(P.melekeLimestone, -0.03), { at: [0, 0, 12.4], jitter: false });
    const J: Bx[] = [];
    for (let i = 1; i < 9; i++) J.push([-18 + i * 4, 0.07, 12.4, 0.06, 0.006, 11.6]);
    for (const z of [9.5, 12.4, 15.3]) J.push([0, 0.07, z, 36, 0.006, 0.06]);
    boxes(b, J, tint(st, -0.12), { jitter: false });
    b.ashlar(10.4, 2.4, 0.6, st, { at: [12.6, 0.05, 7.0], manner: 'rubble', stones: 130, seed: 9 });
    b.collider(10.4, 0.6, { at: [12.6, 0, 7.0] });
    // a wreath or two at its foot, and a ledge
    b.box(8.4, 0.35, 0.7, tint(st, 0.05), { at: [12.6, 0.07, 7.65] });
    b.loose(() => { for (const x of [11, 14.4]) b.add(new Bag().ring(x, 0.42, 7.72, 0.34, 0.11), P.leafDark); });
    // flagpole with a plain cloth
    b.cyl(0.07, 9, P.marble, { at: [5.6, 0.07, 9.6], rTop: 0.045, segs: 8 });
    b.cyl(0.3, 0.3, st, { at: [5.6, 0.07, 9.6], segs: 8 });
    const C = new Bag(), p = (k: number, y: number): V => [5.66 + k * 0.6, y - k * 0.06, 9.6 + Math.sin(k * 1.5) * 0.13];
    for (let k = 0; k < 4; k++) C.quad(p(k, 7.4), p(k + 1, 7.4), p(k + 1, 8.8), p(k, 8.8));
    b.loose(() => { C.put(b, P.linenSail); });
    // ---- the memorial: slabs stacked and shifted
    const mem: [number, number, number, number][] = [[4.2, 1.5, 0, 0], [3.6, 1.3, 0.35, 0.1], [3.9, 1.2, -0.3, -0.12], [2.9, 1.35, 0.25, 0.16], [3.4, 1.1, -0.15, -0.08], [2.5, 1.3, 0.4, 0.2], [3.1, 1.0, -0.2, 0.02], [2.2, 1.2, 0.1, -0.2], [2.7, 0.95, 0.3, 0.12], [1.7, 1.1, -0.1, 0]];
    if (late) {
      b.box(5.4, 0.3, 3.0, tint(con, -0.05), { at: [-13.5, 0.05, 11] });
      mem.forEach(([w, d, x, r], i) => b.box(w, 0.72, d, tint(con, i % 2 ? 0.03 : -0.03), { at: [-13.5 + x, 0.35 + i * 0.765, 11], rotY: r }));
      mem.forEach(([w], i) => i && b.box(w * 0.5, 0.05, 0.7, tint(con, -0.18), { at: [-13.5, 0.305 + i * 0.765, 11] }));
      b.collider(4.6, 2.4, { at: [-13.5, 0, 11] });
      b.light([-13.5, 0.6, 13.4], 6, 0xffe6c0);
    }
    b.light([12.6, 0.8, 8.8], 5, 0xffe6c0);

    // ---- a low wall towards the road, pines and cypresses
    for (const s of [1, -1]) {
      boxes(b, [[s * 13.4, 0, 19, 21.2, 0.7, 0.45], [s * 13.4, 0.7, 19, 21.3, 0.1, 0.55]], st);
      b.collider(21.2, 0.45, { at: [s * 13.4, 0, 19] });
    }
    for (const [x, z, h] of [[-21, 15.4, 7.6], [21, 9.6, 7.4], [-21.4, 8.6, 6.8]]) b.tree(h, { at: [x, 0, z], kind: 'pine' });
    if (!late) for (const [x, z, h] of [[-14, -13, 8.6], [2, -14.4, 9], [13.5, -12.4, 8.2]]) b.tree(h, { at: [x, 0, z], kind: 'pine' });
    for (const x of [-21, -14, -7, 0, 7, 14, 21]) b.tree(6.6 + (Math.abs(x) % 4) * 0.4, { at: [x, 0, -19], kind: 'cypress' });
  },
};

function mixGreen(): number { return tint(P.olive, -0.04); }
