import { P, tint, type Builder, type BuildingDef } from '@ah/kit';
import { Bag, boxes, cypresses, hash, lamp, type Bx } from './shared';

/* 24 x 24 m inside the wall line. Gate at +Z, chapel at the back with its altar at -Z, two paths crossing at z = 1. */
const X = 11.6, Z = 11.6, CZ = -7.3;
type Kind = 'temple' | 'cross' | 'slab' | 'urn' | 'column';
/** x, z of the middle of each plot (graves lie along Z, their heads and stones at -Z), and its marker. */
const PLOTS: [number, number, Kind][] = [
  [-9.4, 8.2, 'slab'], [-6.8, 8.2, 'cross'], [-4.2, 8.2, 'temple'], [4.2, 8.2, 'column'], [6.8, 8.2, 'cross'], [9.4, 8.2, 'slab'],
  [-9.4, 4.6, 'cross'], [-6.8, 4.6, 'urn'], [-4.2, 4.6, 'cross'], [4.2, 4.6, 'temple'], [6.8, 4.6, 'slab'], [9.4, 4.6, 'cross'],
  [-9.4, -2.6, 'temple'], [-6.8, -2.6, 'cross'], [-4.2, -2.6, 'column'], [4.2, -2.6, 'cross'], [6.8, -2.6, 'urn'], [9.4, -2.6, 'cross'],
  [-9.4, -6.4, 'cross'], [-6.8, -6.4, 'slab'], [6.8, -6.4, 'cross'],
];

function chapel(b: Builder, cut: boolean): void {
  const w = 4, d = 5, h = 3.1, t = 0.45, wall = P.limewash;
  b.box(w + 0.5, 0.2, d + 0.5, P.citadelStone, { at: [0, 0, CZ], jitter: false });
  b.group({ at: [0, 0.2, CZ] }, () => {
    b.ashlar(w, h, t, wall, { at: [0, 0, d / 2 - t / 2], manner: 'plain', openings: [{ w: 1.0, h: 2.1, color: cut ? null : P.doorBlue, through: cut, shape: 'round', reveal: 0.2 }] });
    b.ashlar(t, h, d - 2 * t, wall, { at: [-w / 2 + t / 2, 0, 0], manner: 'plain', openings: [{ side: '-x', sill: 1.4, w: 0.5, h: 1.1, shape: 'round', color: P.windowDark, reveal: 0.2 }] });
    if (cut) b.box(t, 0.8, d - 2 * t, wall, { at: [w / 2 - t / 2, 0, 0] });
    else b.ashlar(t, h, d - 2 * t, wall, { at: [w / 2 - t / 2, 0, 0], manner: 'plain', openings: [{ side: '+x', sill: 1.4, w: 0.5, h: 1.1, shape: 'round', color: P.windowDark, reveal: 0.2 }] });
    for (const s of [1, -1]) b.box(1.05, h, t, wall, { at: [s * (w / 2 - 0.525), 0, -d / 2 + t / 2], jitter: false });
    // the apse, half round
    b.lathe([[1.0, 0], [1.0, 2.5]], wall, { at: [0, 0, -d / 2 + 0.02], start: Math.PI / 2, sweep: Math.PI, segs: 8 });
    b.lathe([[1.12, 2.5], [0.7, 2.95], [0, 3.15]], P.coppi, { at: [0, 0, -d / 2 + 0.02], start: Math.PI / 2, sweep: Math.PI, segs: 8 });
    b.box(1.95, h - 2.5, 0.2, wall, { at: [0, 2.5, -d / 2 + 0.1], jitter: false });
    b.pediment(w + 0.3, 1.0, tint(P.marble, -0.02), { at: [0, h, d / 2 - 0.1], d: 0.35, out: 0.18, ledge: true });
    if (!cut) b.tileRoof(w, d - 0.3, 0.95, P.coppi, { at: [0, h, -0.15], ridge: 'z', overhang: 0.18, wall, detail: 'low', system: 'laconian' });
    // bell over the front
    boxes(b, [[-0.42, h + 0.75, d / 2 - 0.15, 0.2, 1.15, 0.3], [0.42, h + 0.75, d / 2 - 0.15, 0.2, 1.15, 0.3], [0, h + 1.9, d / 2 - 0.15, 1.2, 0.16, 0.42], [0, h + 2.06, d / 2 - 0.15, 0.08, 0.55, 0.08], [0, h + 2.34, d / 2 - 0.15, 0.34, 0.08, 0.08]], P.marble);
    b.lathe([[0.2, 0], [0.13, 0.12], [0.1, 0.3], [0, 0.34]], P.bronze, { at: [0, h + 1.4, d / 2 - 0.15], segs: 8 });
    if (cut) {
      b.box(w - 2 * t, 0.04, d - 2 * t, tint(P.marble, -0.06), { at: [0, 0, 0], jitter: false });
      // the screen before the altar, with plain fields where the icons hang; a table, a lampstand
      const z = -0.75;
      boxes(b, [[-1.05, 0, z, 1.0, 2.0, 0.12], [1.05, 0, z, 1.0, 2.0, 0.12], [0, 2.0, z, 3.1, 0.24, 0.16]], P.oak);
      boxes(b, [[-1.05, 0.75, z + 0.07, 0.6, 0.95, 0.03], [1.05, 0.75, z + 0.07, 0.6, 0.95, 0.03]], P.gold, { jitter: false });
      b.box(0.9, 0.95, 0.7, P.marble, { at: [0, 0, -1.7] });
      b.loose(() => { b.cyl(0.24, 0.8, P.bronze, { at: [0.95, 0, 1.0], segs: 8 }); });
      lamp(b, [0.95, 0.8, 1.0], 2);
    }
  });
}

export const marbleCemetery: BuildingDef = {
  id: 'marble-cemetery',
  name: 'Town cemetery',
  style: 'Neoclassical, Greek Orthodox',
  date: '1840 to today',
  summary:
    'For centuries the dead of Greek towns were buried in and around the churches. The new kingdom ruled in 1834 that cemeteries must lie outside the towns, for the sake of health. ' +
    'Inside the wall, families who had done well put up tombs of white marble like small temple fronts, by sculptors trained in Athens and on the island of Tinos. Beside them are plain crosses, and lamps that relatives come to fill with oil. ' +
    'Most graves are let and not owned. After some years, often three to five, the family has the bones lifted, washed, in some places with wine, and put in a box in the ossuary, and the place goes to somebody else.',
  materials: ['white marble', 'limewashed rubble walls', 'cast and wrought iron', 'cypresses'],
  modelledOn:
    'Cemeteries of towns such as Nafplio, whose present one was laid out in 1852 to replace the old ground at the chapel of All Saints. Thirty-five of its monuments are listed. This is a much smaller ground of no one place, and its tombs are typical and not copied.',
  influences: ['munich-athens'],
  revisions: [
    { year: 1950, note: 'Photographs baked on to oval plates are set on many of the stones. They are left blank here. The year stands for the custom’s spread.' },
    { year: 1960, note: 'A white wall with the names of the town’s dead in the wars since 1912 is put up by the path. The names are only strokes here. The wall and its year are assumed.' },
  ],
  lookFor: [
    { label: 'Tomb like a temple front', note: 'Two columns or pilasters, a gable and leaf-shaped ornaments, taken from ancient gravestones that were being dug up in the same years.', at: [-4.2, 2.5, 7.2] },
    { label: 'Oil lamp', note: 'A glazed box of metal or marble at the head of the grave keeps a small flame out of the wind.', at: [6.8, 0.7, 7.5] },
    { label: 'Ossuary', note: 'A shed lined with shelves for boxes of bones, one for each person, after the grave has been given up.', at: [8.9, 2.4, -9.6] },
    { label: 'Chapel', note: 'One room with a round end to the altar, for the funeral and for the services of remembrance held forty days and a year after a death.', at: [0, 3.9, -4.7] },
    { label: 'Broken column', note: 'A sign of a life cut short, common in cemeteries all over Europe in the 1800s.', at: [4.2, 1.6, 7.0] },
  ],
  build(b) {
    const cut = b.cutaway, m = P.marble, lime = tint(P.stucco, 0.01), gravel = tint(P.wadiGravel, 0.05);
    b.box(23.2, 0.06, 23.2, tint(P.rendzinaSoil, 0.04), { at: [0, -0.01, 0], jitter: false });
    b.box(2.5, 0.05, 16, gravel, { at: [0, 0.03, 3.6], jitter: false });
    b.box(22, 0.045, 1.9, gravel, { at: [0, 0.03, 1.0], jitter: false });
    // ---- the wall and the gate
    const w: Bx[] = [[0, 0, -Z, 2 * X + 0.4, 1.9, 0.4], [-X, 0, 0, 0.4, 1.9, 2 * Z - 0.4], [X, 0, 0, 0.4, 1.9, 2 * Z - 0.4], [-6.75, 0, Z, 10.1, 1.9, 0.4], [6.75, 0, Z, 10.1, 1.9, 0.4]];
    boxes(b, w, lime);
    boxes(b, w.map(([x, , z, a, , d]): Bx => [x, 1.9, z, a + 0.14, 0.12, d + 0.14]), P.coppi);
    for (const [x, , z, a, , d] of w) b.collider(a, d, { at: [x, 0, z] });
    const G: Bx[] = [], I: Bx[] = [];
    for (const s of [1, -1]) {
      G.push([s * 1.55, 0, Z, 0.66, 2.7, 0.66], [s * 1.55, 2.7, Z, 0.86, 0.16, 0.86], [s * 1.55, 2.86, Z, 0.5, 0.34, 0.5]);
      // the leaves stand open
      for (let i = 0; i < 6; i++) I.push([s * 1.18, 0.12, Z - 0.35 - i * 0.2, 0.04, 2.0 - 0.05 * i, 0.04]);
      I.push([s * 1.18, 0.3, Z - 0.85, 0.05, 0.06, 1.1], [s * 1.18, 1.5, Z - 0.85, 0.05, 0.06, 1.1]);
    }
    boxes(b, G, tint(m, -0.03));
    boxes(b, I, P.castIron);
    // ---- the graves
    const E = new Bag(), S = new Bag(), S2 = new Bag(), L: Bx[] = [], R: [number, number, number][] = [], F = new Bag();
    PLOTS.forEach(([x, z, k], i) => {
      const hz = z - 1.05, big = k === 'temple', bw = big ? 1.7 : 1.05;
      // kerb and bed
      S2.box([x, 0.04, z, bw, 0.22, 2.2]);
      if (k === 'slab') { S.box([x, 0.26, z, bw - 0.1, 0.12, 2.1]); S.box([x, 0.38, hz + 0.25, bw - 0.4, 0.2, 0.45]); S.box([x, 0.38, hz + 0.05, 0.12, 0.95, 0.1]); S.box([x, 0.98, hz + 0.05, 0.5, 0.12, 0.1]); }
      else E.box([x, 0.26, z + 0.1, bw - 0.24, 0.03, 1.9]);
      if (k === 'cross') { S.box([x, 0.26, hz, 0.72, 0.4, 0.45]); S.box([x, 0.66, hz, 0.46, 0.34, 0.3]); S.box([x, 1.0, hz, 0.14, 1.05, 0.12]); S.box([x, 1.58, hz, 0.62, 0.14, 0.12]); }
      if (k === 'urn') { S.box([x, 0.26, hz, 0.8, 0.22, 0.6]); S.box([x, 0.48, hz, 0.6, 1.0, 0.44]); S.box([x, 1.48, hz, 0.76, 0.12, 0.58]); S.turn([[0.14, 1.6], [0.07, 1.7], [0.25, 1.95], [0.2, 2.12], [0.25, 2.18], [0, 2.32]], 9, [x, 0, hz]); }
      if (k === 'column') { S.box([x, 0.26, hz, 0.86, 0.3, 0.6]); S.box([x, 0.56, hz, 0.56, 0.14, 0.52]); }
      if (big) {
        S.box([x, 0.26, hz, 1.7, 0.24, 0.62]); S.box([x, 0.5, hz, 1.2, 1.35, 0.26]);
        S.box([x, 1.85, hz, 1.62, 0.24, 0.5]);
        const Y = 2.09, h = 0.4, hw = 0.88;
        for (const e of [0.28, -0.28]) S.tri([x - hw, Y, hz + e], [x + hw, Y, hz + e], [x, Y + h, hz + e]);
        for (const e of [1, -1]) S.quad([x + e * hw, Y, hz + 0.28], [x + e * hw, Y, hz - 0.28], [x, Y + h, hz - 0.28], [x, Y + h, hz + 0.28]);
        S.turn([[0.05, Y + h - 0.04], [0.14, Y + h + 0.12], [0, Y + h + 0.32]], 5, [x, 0, hz + 0.1]);
        for (const e of [1, -1]) S.turn([[0.04, Y], [0.1, Y + 0.12], [0, Y + 0.26]], 5, [x + e * 0.8, 0, hz + 0.12]);
        b.lasting(() => { for (const e of [1, -1]) b.column(0.1, 1.35, m, { at: [x + e * 0.62, 0.5, hz + 0.18], order: 'doric', segs: 8 }); });
      }
      // lamp box at the head, and flowers
      const lx = x + (big ? 0.0 : k === 'slab' ? 0.3 : 0), lz = hz + (big ? 0.55 : k === 'slab' ? 0.75 : 0.45), ly = k === 'slab' ? 0.38 : 0.29;
      L.push([lx, ly, lz, 0.24, 0.05, 0.22], [lx, ly + 0.33, lz, 0.26, 0.05, 0.24], [lx - 0.1, ly, lz, 0.03, 0.33, 0.2], [lx + 0.1, ly, lz, 0.03, 0.33, 0.2]);
      R.push([lx, ly + 0.05, lz]);
      if (i % 2 === 0 && k !== 'slab') for (let j = 0; j < 3; j++) F.turn([[0.14, 0.27], [0.1, 0.42 + 0.06 * hash(i, j)], [0, 0.48]], 5, [x + (j - 1) * 0.24, 0, z + 0.45 + 0.2 * (j % 2)]);
    });
    S2.put(b, tint(m, -0.06));
    E.put(b, tint(P.terraRossa, 0.12), { jitter: false });
    b.lasting(() => { S.put(b, m); });
    boxes(b, L, P.bronze);
    b.loose(() => { F.put(b, tint(P.frescoRed, 0.12)); });
    const fl: Bx[] = R.filter((_, i) => i % 2 === 0).map(([x, y, z]) => [x, y, z, 0.07, 0.13, 0.07]);
    b.loose(() => { boxes(b, fl, P.windowLit, { jitter: false }); });
    for (const i of [2, 8, 12, 16]) b.light([R[i][0], 0.1, R[i][2] + 0.4], 1.5, 0xffb060);
    // broken columns on two graves
    b.lasting(() => { for (const [x, z, k] of PLOTS) if (k === 'column') b.orderColumn(0.2, 2.2, m, { at: [x, 0.7, z - 1.05], broken: 1.15, seed: 4 }); });
    // ---- the ossuary against the back wall
    b.group({ at: [8.9, 0.04, -9.9] }, () => {
      const W = 4.2, D = 2.6, H = 2.3;
      boxes(b, [[0, 0, -D / 2 + 0.15, W, H, 0.3], [-W / 2 + 0.15, 0, 0, 0.3, H, D], [W / 2 - 0.15, 0, 0, 0.3, H, D], [-1.45, 0, D / 2 - 0.15, 1.3, H, 0.3], [1.45, 0, D / 2 - 0.15, 1.3, H, 0.3], [0, 1.95, D / 2 - 0.15, 1.6, H - 1.95, 0.3]], P.limewash);
      b.tileRoof(W, D, 0.7, P.coppi, { at: [0, H, 0], form: 'shed', high: '-z', overhang: 0.2, wall: P.limewash, detail: 'low', system: 'laconian' });
      b.box(W - 0.6, 0.03, D - 0.6, P.citadelStone, { at: [0, 0.02, 0], jitter: false });
      const Q: Bx[] = [], K: Bx[] = [];
      for (const y of [0.3, 0.9, 1.5]) { Q.push([0, y, -0.8, W - 0.6, 0.05, 0.5]); for (let i = 0; i < 6; i++) K.push([-1.5 + i * 0.6, y + 0.05, -0.8, 0.46, 0.3, 0.32]); }
      boxes(b, Q, P.oak);
      boxes(b, K, tint(P.tinSheet, 0.02));
    });
    b.collider(4.2, 2.6, { at: [8.9, 0, -9.9] });
    chapel(b, cut);
    b.collider(4, 6, { at: [0, 0, CZ - 0.5] });
    cypresses(b, [[-2.1, 9.6, 7.4], [2.1, 9.6, 7.6], [-2.1, 3.0, 7.0], [2.1, 3.0, 7.2], [-10.4, -9.9, 8.6], [-5.2, -10.3, 8.0], [4.4, -10.2, 8.2]]);
    // ---- later alterations
    if (b.since(1950)) {
      const O = new Bag();
      for (const [x, z, k] of PLOTS) {
        if (k === 'slab' || k === 'column') continue;
        const y = k === 'cross' ? 0.83 : k === 'urn' ? 1.1 : 1.4, zz = z - 1.05 + (k === 'cross' ? 0.16 : k === 'urn' ? 0.23 : 0.14), n = 8;
        for (let i = 0; i < n; i++) { const p = (a: number): [number, number, number] => [x + Math.sin((a / n) * Math.PI * 2) * 0.1, y + Math.cos((a / n) * Math.PI * 2) * 0.13, zz]; O.tri(p(i), p(i + 1), [x, y, zz + 0.01]); }
      }
      b.lasting(() => { O.put(b, tint(P.slate, -0.05), { jitter: false }); });
    }
    if (b.since(1960)) {
      const N: Bx[] = [];
      b.lasting(() => { b.group({ at: [-9.0, 0.05, 1.0] }, () => {
        boxes(b, [[-1.9, 0, 0, 0.7, 0.22, 3.0], [-1.95, 0.22, 0, 0.32, 2.0, 2.6], [-1.95, 2.22, 0, 0.44, 0.14, 2.8]], P.white, { jitter: false });
        for (const s of [-0.62, 0.62]) for (let i = 0; i < 9; i++) N.push([-1.785, 0.5 + i * 0.17, s, 0.012, 0.05, 0.8 - 0.25 * hash(i, s)]);
        boxes(b, N, P.slate, { jitter: false });
        b.box(0.5, 0.3, 0.5, P.marble, { at: [-1.2, 0, 0], jitter: false });
        b.lathe([[0.16, 0], [0.22, 0.1], [0.19, 0.16], [0, 0.1]], P.bronze, { at: [-1.2, 0.3, 0], segs: 8, jitter: false });
      }); });
    }
  },
};
