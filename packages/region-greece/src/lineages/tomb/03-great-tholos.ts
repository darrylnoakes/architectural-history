import { P, mix, oliveTree, tint, type BuildingDef } from '@ah/kit';
import { Bag, EARTH, boxes, hash, scrub, stones, type Bx, type V } from './shared';

/*
 * The Treasury of Atreus at four fifths of its size. Chamber: radius 5.8 (real 7.25), height 10.56 (13.2), its
 * middle at z = CZ. Doorway 2.16 x 4.32 (2.7 x 5.4), 4.32 deep; passage 28.8 x 4.8 (36 x 6).
 */
const K = 0.8, CZ = -12.9, R = 7.25 * K, HH = 13.2 * K, DW = 2.7 * K, DH = 5.4 * K, DEEP = 5.4 * K, FRONT = 10.5 * K, LEN = 36 * K, W = 6 * K;
const ZF = CZ + Math.sqrt(R * R - (DW * DW) / 4) + DEEP, ZE = ZF + LEN;

export const greatTholos: BuildingDef = {
  id: 'great-tholos',
  name: 'Great beehive tomb',
  style: 'Mycenaean tholos',
  date: 'about 1350 to 1250 BC',
  summary:
    'The tomb of a ruler of the citadel, whose name is not known. A walled passage leads into a hillside, to a door under a single stone of about 120 tonnes. Behind it is a round room of 33 rings of cut stone, each reaching a little further in than the one below, until they close at the top. ' +
    'It is not a true dome. Every ring is locked by its own stones pushing against each other, and the earth heaped over them holds the whole in place. ' +
    'No wider dome is known from anywhere for more than a thousand years, until the Romans began to pour theirs in concrete. The Greeks of later times had forgotten its use and called tombs like it treasuries.',
  materials: ['conglomerate, sawn and hammered', 'green and red marble on the front', 'earth and clay over the chamber'],
  modelledOn:
    'The Treasury of Atreus at Mycenae, shown at four fifths of its size. The real passage is 36 m by 6 m, the door 5.4 m high, the chamber 14.5 m across and about 13.2 m high. Its date is argued: most scholars put it between about 1400 and 1250 BC, and Alan Wace, who tested it in 1920 and 1939, used sherds from under the threshold. Heinrich Schliemann looked into the side room in 1876 and Panagiotis Stamatakis cleared the passage in the following years. Agamemnon and Atreus belong to legend.',
  revisions: [
    { year: -1190, note: 'After the palaces burn nobody is buried here. The tomb is robbed at a time that is not known, and earth washes down and fills the passage.' },
    { year: 1810, note: 'Lord Elgin’s men took pieces of the front in 1802, and Veli Pasha, the Ottoman governor of the Morea, dug out the doorway in 1810 and carried off the large parts of the green columns. Most of what is left of them is in the British Museum.' },
    { year: 1878, note: 'Panagiotis Stamatakis clears the passage for the Archaeological Society between 1876 and 1879. Visitors can again walk in by the door.' },
  ],
  lookFor: [
    { label: 'Passage (dromos)', note: 'Walls of coursed conglomerate rise from knee height to more than 10 m at the front, with the hill piled behind them.', at: [2.3, 3.4, ZF + 9] },
    { label: 'Lintel', note: 'Two stones cross the door. The inner one weighs about 120 tonnes and must have been dragged in from the hillside, level with its final place.', at: [0, DH + 0.4, ZF + 0.2] },
    { label: 'Relieving triangle', note: 'The stones above leave a hollow over the lintel, so that their weight runs down to the sides of the door. It was hidden by a carved marble screen.', at: [0, DH + 2.0, ZF + 0.2] },
    { label: 'Rings of stone', note: 'Each course overhangs the one under it, and the inner face was dressed smooth to one curve. Nails in the wall held ornaments of metal, now gone.', at: [-3.6, 6.6, CZ - 1.6] },
    { label: 'Side room', note: 'A door on the right opens into a room about 6 m square cut in the rock. The main burial may have been there; nothing in it was found to prove it.', at: [R + 2.6, 2.4, CZ] },
  ],
  build(b) {
    const cut = b.cutaway, c = 0xa8987f, grass = mix(P.bathaScrub, P.summerGrass, 0.3);
    const left = b.since(-1190), robbed = b.since(1810), cleared = b.since(1878);
    // the mound, and the walls that hold it back: nothing of this breaks down
    b.solid(() => b.tholosTomb(R, HH, c, {
      at: [0, 0, CZ], dromos: { len: LEN, w: W }, door: { w: DW, h: DH, deep: DEEP }, front: FRONT, mound: { r: 13, h: HH * 1.12 }, earth: grass, open: cut, collide: true,
      relief: robbed ? null : tint(P.marbleRed, 0.02),
    }));
    // ---- the half-columns: narrower at the foot, with a cushion and a slab on top
    if (!robbed) {
      const T = new Bag(), S: Bx[] = [];
      for (const s of [1, -1]) {
        const x = s * (DW / 2 + 0.62);
        S.push([x, 0, ZF + 0.24, 0.78, 0.34, 0.6]);
        T.turn([[0.2, 0.34], [0.27, DH], [0.42, DH + 0.18], [0.42, DH + 0.3], [0.34, DH + 0.38]], 10, [x, 0, ZF + 0.2]);
        T.box([x, DH + 0.38, ZF + 0.22, 0.84, 0.22, 0.6]);
        // the shorter pair above, beside the triangle
        T.turn([[0.14, DH + 0.9], [0.18, DH + 2.7], [0.27, DH + 2.86], [0, DH + 2.9]], 8, [s * 1.5, 0, ZF + 0.12]);
      }
      boxes(b, S, c);
      T.put(b, tint(P.marbleGreen, 0.06));
      boxes(b, [[0, DH + 3.05, ZF + 0.1, 3.6, 0.2, 0.2], [0, DH + 0.76, ZF + 0.1, 3.6, 0.14, 0.2]], tint(P.marbleGreen, 0.1));
    }
    // ---- door leaves, of wood and bronze by the holes in the threshold; gone when robbed
    if (!left) {
      const lv = cut ? 1.15 : 0, z = ZF - DEEP * 0.5;
      for (const s of [1, -1]) b.group({ at: [(s * DW) / 2, 0, z], rotY: s * lv }, () => {
        boxes(b, [[(-s * DW) / 4, 0.04, 0, DW / 2 - 0.03, DH - 0.08, 0.1]], tint(P.oak, 0.02));
        boxes(b, [0.5, 1.6, 2.7, 3.8].map((y): Bx => [(-s * DW) / 4, y, 0.03, DW / 2 - 0.05, 0.14, 0.1]), P.bronze);
      });
    }
    // ---- the side room, cut in the rock on the right of the chamber: seen only when the mound is open
    if (cut) {
      const rk = mix(c, P.terraRossa, 0.18), x0 = R + 0.35, x1 = Math.min(12.75, x0 + 1.8 + 4.6), h = 2.9, z0 = CZ - 2.4, z1 = CZ + 2.4, T = new Bag(), xm = x0 + 1.7;
      // the wall of rock with the small door, then the room, cut off level
      T.box([(x0 + xm) / 2, 0, CZ - 1.75, xm - x0, h, 2.3]);
      T.box([(x0 + xm) / 2, 0, CZ + 1.75, xm - x0, 1.0, 2.3]);
      T.box([(xm + x1) / 2, 0, z0 - 0.25, x1 - xm, h, 0.5]);
      T.box([(xm + x1) / 2, 0, z1 + 0.25, x1 - xm, 1.0, 0.5]);
      T.box([x1 - 0.22, 0, CZ, 0.44, 1.0, z1 - z0]);
      T.put(b, rk, { jitter: false });
      b.box(xm - x0 + 0.2, 0.44, 1.5, tint(c, 0.05), { at: [(x0 + xm) / 2, 2.1, CZ] });
      boxes(b, [[(x0 + xm) / 2, 0, CZ - 0.62, 1.75, 2.1, 0.1], [(x0 + xm) / 2, 0, CZ + 0.64, 1.75, 2.1, 0.14]], tint(c, 0.02));
      b.box(x1 - x0, 0.05, 4.8, tint(EARTH, 0.02), { at: [(x0 + x1) / 2, 0, CZ], jitter: false });
      if (!left) b.box(0.9, 0.5, 2.0, tint(rk, 0.05), { at: [x1 - 1.0, 0.05, CZ - 1.0] });
      // nail holes for metal ornaments: rows of small studs on the inner face while they were there
      if (!left) {
        const N = new Bag();
        for (const [k, y] of [[0.5, 5.3], [0.62, 6.55], [0.73, 7.7]] as const) {
          const r = R * Math.sqrt(1 - Math.pow(y / HH, 1.7)) - 0.05;
          for (let i = 0; i < 11; i++) { const a = 2.75 + (i / 10) * 2.9 + k * 0.1; N.box([Math.sin(a) * r, y, CZ + Math.cos(a) * r, 0.2, 0.2, 0.1], a); }
        }
        N.put(b, P.gold, { jitter: false });
      }
    }
    // ---- earth washed into the passage until 1878
    if (left && !cleared) {
      const E = new Bag(), n = 9, top = (i: number, x: number): V => { const f = i / n, y = robbed ? 1.2 * Math.sin(f * Math.PI) + 0.4 * (1 - f) + 0.1 : (DH * 0.86) * Math.pow(1 - f, 0.8) + 0.1; return [x, Math.min(y, 0.5 + 7.6 * Math.pow(1 - f, 0.9)) + (hash(i, x) - 0.5) * 0.16, ZF + 0.03 + f * LEN]; };
      for (let i = 0; i < n; i++) for (const [x, X] of [[-W / 2, 0], [0, W / 2]]) E.quad(top(i, x), top(i, X), top(i + 1, X), top(i + 1, x));
      E.put(b, mix(EARTH, P.bathaScrub, 0.25), { jitter: false });
    }
    if (cleared) {
      // a gravel path, a low fence on the banks and a bench for visitors
      b.box(1.8, 0.05, LEN + 1.6, tint(P.wadiGravel, 0.05), { at: [0, 0.03, ZF + LEN / 2 - 0.6], jitter: false });
      const G: [number, number, number][] = [];
      const yAt = (z: number) => 0.45 + 7.9 * Math.pow(Math.max(0, (ZE - z) / LEN), 0.9);
      for (const s of [1, -1]) for (let i = 0; i < 9; i++) { const z = ZE - 0.6 - i * 2.4; G.push([s * 3.0, yAt(z), z]); if (i) for (const h of [0.5, 0.96]) { const p = G[G.length - 2], q = G[G.length - 1]; b.beam([p[0], p[1] + h, p[2]], [q[0], q[1] + h, q[2]], 0.05, 0.05, P.iron, { jitter: false }); } }
      boxes(b, G.map(([x, y, z]): Bx => [x, y - 0.1, z, 0.07, 1.1, 0.07]), P.iron, { jitter: false });
    }
    // ---- the hillside
    oliveTree(b, 4.6, [-9.6, 0, 8], { seed: 2 });
    oliveTree(b, 5.0, [9.4, 0, 15], { seed: 9 });
    b.tree(8, { at: [-9.8, 0, 19.5], kind: 'cypress', jitter: false });
    scrub(b, [[8.6, 21.6, 0.5], [-7.2, 23, 0.45], [10.8, 5.4, 0.5], [-11.4, 13.6, 0.5]]);
    stones(b, [[7.0, 23.4, 0.7], [-6.2, 14.6, 0.6], [11.4, 10.4, 0.6]], c);
  },
};
