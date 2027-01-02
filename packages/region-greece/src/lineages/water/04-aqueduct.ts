import { P, donkey, mix, tint, type BuildingDef } from '@ah/kit';
import { Bag, J, PI, boxes, hash, outline, pool, rect, wall, type Hole, type V } from './shared';

/*
 * Stands alone: 60 x 6 m. Water comes from +X (a tank raised on a solid base, x 21 to 30) and goes to -X. Seven arches between x -21 and 21,
 * a solid length x -30 to -21 whose end is cut off square, as if the line went on.
 */
const N = 7, BAY = 6, HALF = (N * BAY) / 2, W = 2.6, DECK = 7.15, TOP = 9;
const CORE = mix(P.rubble, P.porosStone, 0.35);

export const aqueduct: BuildingDef = {
  id: 'aqueduct',
  name: 'Hadrian’s aqueduct',
  style: 'Roman water engineering',
  date: 'about AD 125 to 130',
  summary:
    'The emperor Hadrian gave Corinth a channel that brought water some 85 km from Lake Stymphalos, in the mountains of Arcadia. Pausanias mentions it a generation later. The city needed it for baths and fountains more than for drinking. ' +
    'Yannis Lolos walked the line and published it in 1997. Nearly all of it runs in the ground along the hillsides, and most of its bridges are only 1.5 to 4 m high. A few are large: the greatest is 42 m long and over 11 m high. ' +
    'A row of seven high arches is our choice. No bridge like it is known on this line.',
  materials: ['rubble in lime mortar', 'brick arches', 'waterproof plaster in two or three coats', 'stone cover vault'],
  lookFor: [
    { label: 'Round arches', note: 'Two rings of brick on piers of mortared rubble. The brick is assumed for this model: the bridges that survive are mostly of stone.', at: [0, 6.9, 1.4] },
    { label: 'Covered channel', note: 'From 1 to 1.2 m wide and tall enough to walk along bent over, lined with hard plaster and vaulted against dirt and sun. Inspection holes let men climb in to clean it.', at: [-3, 8.4, 0.9] },
    { label: 'Settling tank', note: 'The water slows down here and drops its mud. One long tank with six buttresses is known on the line. It stood on the ground in the hills; this small raised one is assumed.', at: [25.5, 8.4, 2.2] },
    { label: 'The slope', note: 'On average the channel falls about 5 m in a kilometre, too little for the eye to see. Water does the whole journey by its own weight.', at: [-24, 9.0, 0] },
    { label: 'Track', note: 'A path runs beside the arches, for the men who kept the line and anyone else going that way.', at: [-9, 0.1, 2.5] },
  ],
  influences: ['roman-colony'],
  modelledOn:
    'The Hadrianic aqueduct of Corinth. After Yannis Lolos in Hesperia 66 (1997). The channel follows his measurements. The number, height and brick of the arches, and the tank, are not taken from any one place.',
  revisions: [
    { year: 300, note: 'Buttresses are built against weak piers. Lolos found such repairs at two places on the real line, and thought the third or fourth century most likely. Which piers are propped here is assumed.' },
  ],
  build(b) {
    const open = b.cutaway, mended = b.since(300);
    const F = new Bag(), R = new Bag(), O = new Bag(), K = new Bag(), L = new Bag(), M = new Bag(), C = new Bag();
    const z = W / 2, arch: Omit<Hole, 'x'> = { w: 4.3, h: 6.35 };

    // ---- the arcade, its brick rings, the bands at the springing
    const doors = Array.from({ length: N }, (_, i): Hole => ({ x: -HALF + BAY * (i + 0.5) + 4.5, ...arch }));
    for (const G of [F, R, O]) G.frame(-4.5, 0, z, 0);
    wall(F, R, O, 51, DECK, W, { doors, seg: 10 });
    const spring = arch.h - arch.w / 2;
    for (let i = 0; i < N; i++) {
      const x = -HALF + BAY * (i + 0.5), n = 14, a = arch.w / 2;
      for (const s of [1, -1]) for (let k = 0; k < n; k++) for (const [r0, r1, B] of [[a - 0.02, a + 0.3, K], [a + 0.32, a + 0.6, L]] as const) {
        const p = (r: number, j: number): V => [x - r * Math.cos((j / n) * PI), spring + r * Math.sin((j / n) * PI), s * (z + 0.03)];
        B.quad(p(r0, k + 0.06), p(r0, k + 0.94), p(r1, k + 0.94), p(r1, k + 0.06));
      }
    }
    for (let i = 0; i <= N; i++) {
      const x = -HALF + BAY * i, h = (BAY - arch.w) / 2, l = i === 0 ? 0.6 : h, r = i === N ? 0 : h;
      M.box([x - l - 0.12, x + r + (i === N ? 0 : 0.12), spring - 0.22, spring, -z - 0.13, z + 0.13]);
      M.box([x - l - 0.18, x + r + (i === N ? 0 : 0.18), 0, 0.55, -z - 0.2, z + 0.2]);
    }
    // levelling courses of brick in the piers and the solid length
    for (const y of [1.7, 2.85]) for (let i = 0; i <= N; i++) { const x = -HALF + BAY * i, l = i === 0 ? 9 : 0.85, r = i === N ? 0 : 0.85; K.box([x - l, x + r, y, y + 0.16, -z - 0.02, z + 0.02]); }
    // rubble picked out on both faces
    const S = new Bag();
    for (let i = 0; i < 620; i++) {
      const s = i % 2 ? 1 : -1, x = -30 + hash(i, 1) * 51, y = 0.7 + hash(i, 2) * 6.3, near = Math.abs(((x + HALF + 600) % BAY) - BAY / 2);
      if (x > -HALF && (y < spring ? near < 2.45 : Math.hypot(near, y - spring) < 2.95)) continue;
      const w = 0.18 + 0.2 * hash(i, 3), h = 0.1 + 0.09 * hash(i, 4);
      S.quad([x - w, y - h, s * (z + 0.02)], [x + w, y - h * 0.8, s * (z + 0.02)], [x + w * 0.9, y + h, s * (z + 0.02)], [x - w * 0.8, y + h * 0.9, s * (z + 0.02)]);
    }

    // ---- the channel on top: two walls, a plaster lining, a low vault. Opened over the middle
    const X0 = -30, X1 = 21, cut: [number, number] = [-7.6, 7.6], ci = 0.6, y1 = 8.35;
    M.box([X0, X1, DECK, DECK + 0.14, -z - 0.14, z + 0.14]);
    const y0 = DECK + 0.14;
    C.box([X0, X1, y0, y1, ci, z - 0.12]); C.box([X0, X1, y0, y1, -z + 0.12, -ci]);
    const P1 = new Bag();
    P1.sheet(rect(X0, X1, -ci, ci), y0 + 0.02);
    for (const s of [1, -1]) P1.quad([X0, y0, s * (ci - 0.02)], [X1, y0, s * (ci - 0.02)], [X1, y1 + 0.01, s * (ci - 0.02)], [X0, y1 + 0.01, s * (ci - 0.02)]);
    for (const s of [1, -1]) P1.quad([cut[0], y1 + 0.015, s * (ci - 0.02)], [cut[1], y1 + 0.015, s * (ci - 0.02)], [cut[1], y1 + 0.015, s * (ci + 0.06)], [cut[0], y1 + 0.015, s * (ci + 0.06)]);
    P1.put(b, tint(P.cisternPlaster, 0.06));
    pool(b, [rect(X0, X1, -ci + 0.02, ci - 0.02)], y0 + 0.5);
    const V = new Bag(), n = 6, out = (j: number): [number, number] => [-(z - 0.12) * Math.cos((j / n) * PI), y1 + (TOP - y1) * Math.sin((j / n) * PI)], inn = (j: number): [number, number] => [-ci * Math.cos((j / n) * PI), y1 + 0.4 * Math.sin((j / n) * PI)];
    for (const [a, c] of open ? [[X0, cut[0]], [cut[1], X1]] : [[X0, X1]]) {
      for (let j = 0; j < n; j++) {
        const [q, h] = out(j), [q1, h1] = out(j + 1);
        V.quad([a, h, q], [c, h, q], [c, h1, q1], [a, h1, q1]);
        for (const x of [a, c]) if (x !== X1) { const [u, v] = inn(j), [u1, v1] = inn(j + 1); C.quad([x, h, q], [x, h1, q1], [x, v1, u1], [x, v, u]); }
      }
    }
    // inspection holes with a slab on them
    for (const x of [-26, -13.5, 13.5]) V.box([x - 0.55, x + 0.55, TOP - 0.18, TOP + 0.16, -0.5, 0.5]);
    V.put(b, tint(CORE, 0.07));

    // ---- the raised settling tank
    const t0 = 21, t1 = 29.5, tz = 2.55, tb = 6.4, th = TOP + 0.35, tw = 0.6, near = open ? tb + 0.5 : th;
    O.frame(); F.frame();
    F.box([t0, t1, 0, tb, -tz, tz]);
    F.box([t0, t1, tb, th, -tz, -tz + tw]); F.box([t0, t1, tb, near, tz - tw, tz]);
    F.box([t0, t0 + tw, tb, y0 + 0.12, -tz + tw, tz - tw]); F.box([t1 - tw, t1, tb, th, -tz + tw, tz - tw]);
    for (const s of [1, -1]) F.box([t0, t0 + tw, y0 + 0.12, th, s > 0 ? ci : -tz + tw, s > 0 ? (open ? ci + 0.01 : tz - tw) : -ci]);
    for (const s of [1, -1]) for (const x of [22.1, 25.35, 28.6]) M.box([x - 0.5, x + 0.5, 0, s > 0 && open ? tb : 8.3, s > 0 ? tz : -tz - 0.42, s > 0 ? tz + 0.42 : -tz]);
    const Q = new Bag();
    Q.walls(rect(t0 + tw, t1 - tw, -tz + tw + 0.02, tz - tw - 0.02), tb, open ? tb + 0.5 : th, open ? [2] : []);
    if (open) Q.quad([t0 + tw, tb, -tz + tw + 0.02], [t1 - tw, tb, -tz + tw + 0.02], [t1 - tw, th - 0.1, -tz + tw + 0.02], [t0 + tw, th - 0.1, -tz + tw + 0.02]);
    Q.sheet(rect(t0 + tw, t1 - tw, -tz + tw, tz - tw), tb + 0.02);
    Q.put(b, tint(P.cisternPlaster, 0.06));
    boxes(b, [[t0 + tw + 0.01, t1 - tw - 0.01, tb + 0.03, tb + 0.2, -tz + tw + 0.03, tz - tw - 0.03]], mix(P.earth, P.cisternPlaster, 0.3));
    if (open) pool(b, [rect(t0 + tw, t1 - tw, -tz + tw, tz - tw)], tb + 0.44);
    else {
      // roof of tiles over the tank
      const T = new Bag();
      for (const s of [1, -1]) T.quad([t0 - 0.2, th, s * (tz + 0.25)], [t1 + 0.2, th, s * (tz + 0.25)], [t1 + 0.2, th + 0.95, 0], [t0 - 0.2, th + 0.95, 0]);
      for (const x of [t0 - 0.05, t1 - 0.02]) O.tri([x, th, -tz], [x, th, tz], [x, th + 0.86, 0]);
      T.put(b, P.corinthTile);
    }
    F.put(b, CORE); O.put(b, tint(CORE, -0.03)); R.put(b, tint(CORE, -0.07)); K.put(b, P.brickOrange); L.put(b, tint(P.brickRed, 0.04));
    M.put(b, tint(P.porosStone, 0.01)); C.put(b, tint(CORE, 0.02)); S.put(b, tint(P.rubble, 0.09));

    if (mended) {
      const U = new Bag();
      for (const [x, s] of [[-9, 1], [-3, 1], [-3, -1], [15, -1]] as const) {
        const e = z + 0.2, f = (y: number, d: number, q: number): V => [x + q * 1.05, y, s * (e + d)];
        U.quad(f(0, 0.42, -1), f(0, 0.42, 1), f(3.9, 0.02, 1), f(3.9, 0.02, -1));
        for (const q of [1, -1]) { U.tri(f(0, 0.42, q), f(0, -0.2, q), f(3.9, 0.02, q)); U.tri(f(0, -0.2, q), f(3.9, -0.2, q), f(3.9, 0.02, q)); }
        U.quad(f(3.9, 0.02, -1), f(3.9, 0.02, 1), f(3.9, -0.2, 1), f(3.9, -0.2, -1));
      }
      U.put(b, mix(P.brickRed, P.rubble, 0.45));
    }
    // ---- the track, and somebody's donkey
    const A = new Bag();
    A.sheet([[-30, 2.95], [-12, 2.9], [4, 2.95], [20.5, 2.95], [20.5, 1.7], [6, 1.62], [-10, 1.66], [-30, 1.6]], 0.03);
    A.put(b, mix(P.rendzinaSoil, P.earth, 0.3));
    donkey(b, [-16.4, 0.03, 2.35], PI / 2, { panniers: true });
    for (let i = 0; i < 7; i++) b.tree(0.55 + 0.3 * hash(i, 5), { kind: 'bush', at: [-28 + i * 8.1, 0, -2.1], color: P.bathaScrub });

    b.collider(9, W, { at: [-25.5, 0, 0] });
    for (let i = 1; i < N; i++) b.collider(1.7, W, { at: [-HALF + BAY * i, 0, 0] });
    b.collider(10, 5.9, { at: [25, 0, 0] });
  },
};
