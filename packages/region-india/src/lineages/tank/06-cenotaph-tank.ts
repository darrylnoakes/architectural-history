import { P, mix, neem, tint, type Builder, type BuildingDef } from '@ah/kit';
import { Bag, archFlats, boxes, kiosk, lightArcade, turned, type Bx, type V } from './shared';

/*
 * Stands alone, 90 x 100, set square to the compass with its front (+z, the tank) to the east.
 * The tank is 50 m square, centred at z = 18: water at y = -2.8, floor at -4.0, dug 4.4 m deep over 54 x 54 m
 * (x ±27, z -9 to 45). The terrace with the cenotaphs stands behind it on level ground, z -28 to -9.1.
 */
const TZ = 18, S = 50, DEPTH = 4, WATER = 2.8;
const TH = 2.6, TF = -9.1, TB = -28, TX = 28;

export const cenotaphTank: BuildingDef = {
  id: 'cenotaph-tank',
  name: 'Great tank with a raja’s cenotaph',
  style: 'Jat kingdom of Bharatpur',
  date: 'c. 1768',
  summary:
    'A Jat raja has been killed in battle near Delhi, and his son builds this for him on the pilgrims’ road round the holy hill. Hindus are cremated, so nobody lies here: a cenotaph (chhatri) marks the memory of a ruler, and a pair of carved footprints stands for him. ' +
    'It borrows the best of the Mughal court, cusped arches, a swelling dome and the drooping eaves of a Bengal hut, all cut in buff sandstone from the raja’s own quarries. ' +
    'Below lies a square tank with steps on every side, so that the whole group is seen twice, once in the water.',
  materials: ['buff sandstone', 'red sandstone', 'lime plaster', 'painted ceilings'],
  modelledOn:
    'Kusum Sarovar near Govardhan, built by Jawahar Singh for his father Suraj Mal, killed near Delhi in December 1763 (Growse gives 1764), and for the queens Hansiya and Kishori. Growse measured the tank at 460 feet (140 m) square and the raja’s cenotaph at 57 feet (17 m). Here the tank is about a third of that and the buildings two thirds, and the number of kiosks is reduced.',
  influences: ['akbari-synthesis'],
  lookFor: [
    { label: 'The raja’s cenotaph', note: 'A square pavilion with an inner room, open arches all round and a dome. Memorials of this kind follow the plan of a Mughal tomb, though there is no grave.', at: [0, 14.0, -15.4] },
    { label: 'Drooping eaves (bangla)', note: 'The stone eave curves down towards the corners like the bamboo and thatch roof of a hut in Bengal. Shah Jahan’s builders had made the shape royal.', at: [0, 9.2, -11.0] },
    { label: 'Plinth without steps', note: 'Carved panels run round all four sides and leave no room for a stair. Growse, who admired the carving, was puzzled by it.', at: [6.0, 3.6, -10.6] },
    { label: 'Stone jetties', note: 'Panelled walls run out over the steps and into the water. They divide each side into five bathing places.', at: [6.5, 0.5, 34] },
    { label: 'Terrace kiosks', note: 'Eight-sided kiosks of two storeys break the long front of the terrace: a cool room at the water’s level and a lookout above it.', at: [-15.5, 6.3, -9.2] },
    { label: 'A queen’s cenotaph', note: 'The smaller pavilions on each side are for two of the raja’s wives.', at: [17, 9.0, -14.8] },
  ],
  build(b) {
    const buff = P.buffSandstone, pale = tint(buff, 0.05), red = P.sikriRed, shade = mix(buff, P.oakDark, 0.5);
    // ---- the tank and its jetties
    b.tank(S, S, DEPTH, { at: [0, 0, TZ], color: tint(buff, -0.04), water: WATER, paving: buff, waterColor: mix(P.water, P.algaeGreen, 0.35) });
    {
      const J = new Bag(), C = new Bag(), N = new Bag(), L = 9.6, half = 0.7;
      for (let q = 0; q < 4; q++) {
        const f = turned((q * Math.PI) / 2, 0, TZ);
        for (const u of [-14.4, -6.5, 6.5, 14.4]) {
          const z = S / 2 - L / 2 + 0.1;
          J.box([u, -DEPTH, z, half * 2, DEPTH + 0.14, L], f);
          C.box([u, 0.14, z, half * 2 + 0.2, 0.14, L + 0.1], f);
          // arched panels along both flanks, over the steps, and on the end
          for (const e of [1, -1]) archFlats(N, [[-S / 2 + 6.0, -1.55, 1.0, 1.4], [-S / 2 + 7.5, -2.4, 1.0, 2.1], [-S / 2 + 9.0, -2.7, 1.0, 2.4]], half + 0.02, (x, y, d) => f(u + e * d, y, -x));
          archFlats(N, [[u, -2.7, 0.9, 2.4]], 0, (x, y) => f(x, y, S / 2 - L + 0.07));
        }
      }
      J.put(b, tint(buff, -0.02));
      C.put(b, pale);
      N.put(b, shade);
      for (let q = 0; q < 4; q++) {
        const f = turned((q * Math.PI) / 2, 0, TZ);
        for (const u of [-14.4, -6.5, 6.5, 14.4]) { const p = f(u, 0, S / 2 - L / 2 + 0.1); b.deck(1.5, L, 0.28, { at: [p[0], 0, p[2]], rotY: (q * Math.PI) / 2 }); }
      }
    }

    // ---- the terrace, its arcaded front to the water, its two stairs
    b.solid(() => {
      b.box(TX * 2, TH, TF - TB, red, { at: [0, 0, (TF + TB) / 2] });
      b.box(TX * 2 + 0.5, 0.22, TF - TB + 0.5, pale, { at: [0, TH - 0.1, (TF + TB) / 2] });
    });
    b.deck(TX * 2, TF - TB, TH + 0.12, { at: [0, 0, (TF + TB) / 2] });
    {
      const A = new Bag(), R = new Bag();
      const list: [number, number, number, number][] = [];
      for (let i = 0; i < 28; i++) list.push([-TX + 1 + i * 2, 0.35, 1.25, 1.85]);
      archFlats(A, list.filter(([u]) => Math.abs(u) > 6.5), TF + 0.03);
      archFlats(A, list, TB - 0.03);
      for (const s of [1, -1]) for (let i = 0; i < 9; i++) archFlats(A, [[TB + 1.3 + i * 2, 0.35, 1.25, 1.85]], TX + 0.03, (x, y, z) => [s * z, y, x]);
      b.solid(() => A.put(b, tint(red, -0.1)));
      // a low parapet, open where the stairs arrive
      const y = TH + 0.12;
      for (const s of [1, -1]) R.box([s * (TX + 8.1) / 2, y, TF - 0.15, TX - 8.1, 0.55, 0.22]);
      R.box([0, y, TF - 0.15, 12, 0.55, 0.22]);
      R.box([0, y, TB + 0.15, TX * 2, 0.55, 0.22]);
      for (const s of [1, -1]) R.box([s * (TX - 0.15), y, (TF + TB) / 2, 0.22, 0.55, TF - TB]);
      R.put(b, buff);
      for (const s of [1, -1]) {
        b.solid(() => {
          b.stairs(1.5, TH + 0.1, 5.2, 12, pale, { at: [s * 4.8, 0, TF + 0.8], rotY: (-s * Math.PI) / 2 });
          b.box(1.0, TH + 0.1, 1.5, red, { at: [s * 7.9, 0, TF + 0.8] });
        });
        for (let i = 0; i < 4; i++) b.deck(1.3, 1.5, ((i + 0.5) * (TH + 0.1)) / 4, { at: [s * (2.85 + i * 1.3), 0, TF + 0.8] });
        b.deck(1, 2, TH + 0.1, { at: [s * 7.9, 0, TF + 0.5] });
      }
    }
    // kiosks of two storeys along the front, and a pair at the back corners
    for (const x of [-27, -15.5, -9.9, 9.9, 15.5, 27]) {
      const z = TF + 0.2;
      b.solid(() => {
        b.cyl(1.55, TH + 0.12, buff, { at: [x, 0, z], segs: 8, rotY: Math.PI / 8 });
        const A = new Bag();
        for (const a of [0, Math.PI / 4, -Math.PI / 4]) archFlats(A, [[0, 0.3, 0.8, 1.9]], 1.55 * Math.cos(Math.PI / 8) + 0.02, turned(a, x, z));
        A.put(b, shade);
      });
      kiosk(b, 2.7, 4.0, buff, [x, TH + 0.12, z], { dome: pale, bulb: true });
    }
    // ---- a long shallow pavilion closing the terrace at each end
    b.sym((s) => {
      const x = s * 25.6, z = -19.4, len = 12.6, y = TH + 0.12;
      b.box(3.4, 0.35, len + 0.6, red, { at: [x, y, z] });
      {
        const A = new Bag();
        lightArcade(A, len, 3.0, 5, 1.4, 0.4, { pier: 0.55, crown: 2.55 }, turned((-s * Math.PI) / 2));
        for (let i = 0; i < A.p.length; i += 3) { A.p[i] += x; A.p[i + 1] += y + 0.35; A.p[i + 2] += z; }
        A.put(b, buff);
      }
      b.box(0.35, 3.0, len, buff, { at: [x + s * 1.25, y + 0.35, z] });
      for (const k of [1, -1]) b.box(2.2, 3.0, 0.35, buff, { at: [x, y + 0.35, z + k * (len / 2 - 0.17)] });
      b.box(2.9, 0.25, len + 0.1, pale, { at: [x, y + 3.35, z] });
      b.chhajja(len, 0.8, pale, { at: [x - s * 1.42, y + 3.4, z], facing: s > 0 ? '-x' : '+x', spacing: 0 });
      b.box(2.9, 0.45, len, buff, { at: [x, y + 3.6, z] });
      b.collider(0.4, len, { at: [x + s * 1.25, 0, z] });
    });

    // ---- the three cenotaphs
    cenotaph(b, [0, TH + 0.12, -18.6], 12, 5, 4.4, 1.7, 2.95, true, red);
    b.sym((s) => cenotaph(b, [s * 17, TH + 0.12, -18.6], 7.4, 3, 3.3, 1.25, 1.85, false, red));

    // ---- the garden behind and along the sides, inside a low wall
    boxes(b, [[0, 0, -49.6, 80, 1.6, 0.5], [-39.8, 0, -39, 0.5, 1.6, 21.6], [39.8, 0, -39, 0.5, 1.6, 21.6]], P.limewashOld);
    boxes(b, [[0, 0, -39, 2.4, 0.06, 20.6], [0, 0, -38, 60, 0.06, 2.4]], P.riverSand);
    ([[-34, -21, 12, 5], [-13, -45, 10, 3], [13, -45, 11, 4], [34, -22, 11, 6], [-35.5, 6, 10, 7], [-35, 34, 9.5, 9], [35.5, 37, 10, 10]] as const).forEach(([x, z, h, seed]) => neem(b, h, [x, 0, z], { seed }));

    // ---- lamps at the footprints and a few on the steps
    for (const x of [-17, 0, 17]) { b.sphere(0.12, P.windowLit, { at: [x, x ? 4.6 : 5.1, x ? -16.0 : -13.9], segs: 5, jitter: false }); b.light([x, x ? 4.0 : 4.45, x ? -15.6 : -13.4], 3.2, 0xffa850); }
    for (let i = -3; i <= 3; i++) b.sphere(0.07, P.windowLit, { at: [i * 1.5, 0.16, -7.3], segs: 4, jitter: false });
    b.light([0, 0.1, -7.6], 6, 0xffa850);
    b.collider(80, 0.5, { at: [0, 0, -49.6] });
  },
};

/** A square cenotaph w across on its panelled plinth: arcades of `n` cusped arches, curved eaves, a dome of radius r. */
function cenotaph(b: Builder, at: V, w: number, n: number, h: number, ph: number, r: number, great: boolean, red: number): void {
  const buff = P.buffSandstone, pale = tint(buff, 0.05);
  const pw = w + (great ? 3.4 : 2.2);
  b.group({ at }, () => {
    // plinth: a moulded foot, a band of carved panels, a moulded edge
    b.box(pw + 0.5, 0.25, pw + 0.5, red, {});
    b.box(pw, ph - 0.2, pw, buff, { at: [0, 0.2, 0] });
    b.box(pw + 0.5, 0.2, pw + 0.5, pale, { at: [0, ph - 0.18, 0] });
    const N = new Bag(), m = Math.round(pw / 1.15);
    for (let q = 0; q < 4; q++) for (let i = 0; i < m; i++) {
      const f = turned((q * Math.PI) / 2), u = -pw / 2 + ((i + 0.5) * pw) / m, k = (pw / m) * 0.36, z = pw / 2 + 0.03;
      N.quad(f(u - k, 0.42, z), f(u + k, 0.42, z), f(u + k, ph - 0.36, z), f(u - k, ph - 0.36, z));
    }
    N.put(b, mix(buff, red, 0.55));
    // the arcades, an inner room with a door on each side, and the slab over
    const y = ph + 0.02;
    const Ar = new Bag();
    for (let q = 0; q < 4; q++) lightArcade(Ar, w, h, n, w / 2, 0.55, { pier: great ? 0.62 : 0.55, crown: h * 0.84, cusps: great ? 3 : 2 }, turned((q * Math.PI) / 2, 0, 0));
    for (let i = 1; i < Ar.p.length; i += 3) Ar.p[i] += y;
    Ar.put(b, buff);
    const c = w * 0.52;
    b.box(c, h, c, mix(buff, P.limewashOld, 0.4), { at: [0, y, 0] });
    {
      const O = new Bag();
      for (let q = 0; q < 4; q++) archFlats(O, [[0, y, c * 0.3, h * 0.62]], c / 2 + 0.03, turned((q * Math.PI) / 2));
      O.put(b, P.oakDark);
    }
    // the footprints, on a low altar outside the room's door
    b.box(1.0, 0.45, 0.6, P.makranaAged, { at: [0, y, c / 2 + 0.6] });
    // ---- the curved eave: high in the middle of each side, drooping to the corners
    const top = y + h, rise = w * 0.075, out = w * 0.115, W = w / 2;
    const E = new Bag(), F = new Bag(), seg = great ? 10 : 6;
    const yi = (s: number) => top + rise * (1 - s * s), t = 0.12;
    for (let q = 0; q < 4; q++) {
      const f = turned((q * Math.PI) / 2);
      for (let i = 0; i < seg; i++) {
        const s0 = -1 + (2 * i) / seg, s1 = -1 + (2 * (i + 1)) / seg;
        const I = (s: number, d = 0): V => f(s * W, yi(s) + d, W), O = (s: number, d = 0): V => f(s * (W + out), yi(s) - out * 0.55 + d, W + out);
        E.quad(O(s0, t), O(s1, t), I(s1, t), I(s0, t));
        E.quad(O(s0), O(s1), I(s1), I(s0));
        E.quad(O(s0), O(s1), O(s1, t), O(s0, t));
        // the wall between the arcade and the eave
        F.quad(f(s0 * W, top - 0.02, W - 0.01), f(s1 * W, top - 0.02, W - 0.01), I(s1, t), I(s0, t));
      }
    }
    E.put(b, pale);
    F.put(b, buff);
    const roof = top + rise + t;
    b.box(w - 0.1, roof - top + 0.35, w - 0.1, buff, { at: [0, top, 0] });
    b.box(w + 0.1, 0.16, w + 0.1, pale, { at: [0, roof + 0.3, 0] });
    const deck = roof + 0.46;
    // ---- the skyline: a bulbous dome, kiosks at the corners, small bangla roofs between them
    b.box(r * 2.5, 0.35, r * 2.5, buff, { at: [0, deck, 0] });
    b.indoDome(r, pale, { at: [0, deck + 0.35, 0], profile: 'bulb', swell: 0.17, rise: 1.45, drum: { h: great ? 1.1 : 0.65, sides: 8, color: buff }, lotus: great ? buff : false, segs: great ? 16 : 12, rows: great ? 7 : 6, finial: 'lotus-spike', finialColor: P.kalashGold });
    const e = w / 2 - w * 0.1, kw = w * 0.155;
    for (const x of [e, -e]) for (const z of [e, -e]) kiosk(b, kw, kw * 1.6, buff, [x, deck, z], { sides: 4, dome: pale, bulb: true });
    if (great) for (let q = 0; q < 4; q++) b.group({ rotY: (q * Math.PI) / 2 }, () => {
      const z = e + 0.1, k = 1.25;
      boxes(b, [-1, 1].flatMap((u) => [-0.5, 0.5].map((v) => [u * k, deck, z + v, 0.15, 1.15, 0.15] as Bx)), buff);
      // a little curved roof with a bowed ridge
      const B = new Bag(), g = 6;
      const p = (s: number, v: number): V => [s * (k + 0.35), deck + 1.62 - 0.42 * s * s + (1 - v * v) * 0.62 - Math.abs(v) * 0.3, z + v * 0.95];
      for (let i = 0; i < g; i++) for (const [v0, v1] of [[-1, -0.55], [-0.55, 0], [0, 0.55], [0.55, 1]]) B.quad(p(-1 + (2 * i) / g, v0), p(-1 + (2 * (i + 1)) / g, v0), p(-1 + (2 * (i + 1)) / g, v1), p(-1 + (2 * i) / g, v1));
      for (const s of [-1, 1]) B.quad(p(s, -1), p(s, -0.55), p(s, 0.55), p(s, 1));
      for (const s of [-1, 1]) B.tri(p(s, -0.55), p(s, 0), p(s, 0.55));
      B.put(b, pale);
    });
  });
  b.collider(pw, pw, { at: [at[0], 0, at[2]] });
}
