import { P, acacia, car, lamp, mix, tint, type BuildingDef, type Builder } from '@ah/kit';
import { FOOT, UP, WATER, band, boxSoup, crop, decks, donkeys, embank, farPalms, gyassa, jars, path, person, reeds, ripple, shore, skiff, soup, through, webBar, type ZY } from './shared';

const silt = mix(P.nileMud, P.desertSand, 0.36);
/** Top of the sleepers, and the bottom chord of the girders. */
const Y = 4.75;
const LOW = 4.15;
/** The bearings: seven fixed spans, and the one that turns between -31.5 and -7.5. */
const FIXED: ZY[] = [[-57.5, -44.5], [-44.5, -31.5], [-7.5, 5.5], [5.5, 18.5], [18.5, 31.5], [31.5, 44.5], [44.5, 57.5]];
const SWING: ZY = [-31.5, -7.5];
const PIVOT = -19.5;

/** The two girders of a span, their web crossed twice over in the light old way or framed in heavy single braces. */
function girders(b: Builder, z0: number, z1: number, top: (z: number) => number, X: number, heavy: boolean, color: number): void {
  const [a, c] = [z0 + 0.12, z1 - 0.12];
  const n = Math.round((c - a) / (heavy ? 3.2 : 2.5));
  const d = (c - a) / n;
  const s: number[] = [];
  for (const k of [-1, 1]) {
    const x = k * X;
    const t = heavy ? 0.36 : 0.2;
    for (let i = 0; i < n; i++) {
      const [p, q] = [a + i * d, a + (i + 1) * d];
      const up = heavy ? i < n / 2 : true;
      if (heavy) webBar(s, x, 0.26, up ? [p, LOW + 0.3] : [q, LOW + 0.3], up ? [q, top(q) - 0.3] : [p, top(p) - 0.3], 0.34);
      else {
        webBar(s, x + 0.05, 0.07, [p, LOW + 0.2], [q, top(q) - 0.2], 0.17, true);
        webBar(s, x - 0.05, 0.07, [q, LOW + 0.2], [p, top(p) - 0.2], 0.17, true);
        const m = (p + q) / 2;
        const h = (top(m) + LOW) / 2;
        webBar(s, x + 0.05, 0.07, [p, h], [m, top(m) - 0.2], 0.14, true);
        webBar(s, x - 0.05, 0.07, [m, LOW + 0.2], [q, h], 0.14, true);
      }
    }
    for (let i = 0; i <= n; i++) if (heavy || i === n / 2 || i === 0 || i === n) webBar(s, x, t * 0.8, [a + i * d, LOW + 0.2], [a + i * d, top(a + i * d) - 0.1], heavy ? 0.3 : 0.22);
  }
  soup(b, s, color);
  b.sym((k) => {
    band(b, k * X, heavy ? 0.55 : 0.42, a, c, () => LOW, () => LOW + (heavy ? 0.45 : 0.32), tint(color, -0.02), 1);
    band(b, k * X, heavy ? 0.6 : 0.45, a, c, (z) => top(z) - (heavy ? 0.42 : 0.28), top, tint(color, 0.03), z1 - z0 > 20 ? 4 : 1);
  });
  // cross girders under the track, and in the heavy bridge a frame overhead to walk or drive beneath
  const f: number[] = [];
  for (let i = 0; i <= n; i += 2) boxSoup(f, -X, X, LOW + 0.02, LOW + 0.36, a + i * d - 0.14, a + i * d + 0.14, true);
  if (heavy) for (let i = 0; i <= n; i++) {
    const h = top(a + i * d);
    boxSoup(f, -X, X, h - 0.36, h - 0.06, a + i * d - 0.12, a + i * d + 0.12, true);
  }
  soup(b, f, tint(color, -0.03));
}

/** A pair of iron cylinders filled with masonry, braced together; cased in concrete from 1939. */
function pier(b: Builder, z: number, heavy: boolean, iron: number): void {
  b.sym((k) => {
    b.cyl(1.0, 1.9, P.greyGranite, { at: [k * 2.4, FOOT, z], segs: 8, rTop: 0.95 });
    b.cyl(heavy ? 0.95 : 0.78, LOW - 0.3 + 0.65 - 0.02, heavy ? P.concrete : iron, { at: [k * 2.4, -0.65, z], segs: 8 });
    if (!heavy) for (const y of [1.4]) b.cyl(0.85, 0.16, tint(iron, 0.05), { at: [k * 2.4, y, z], segs: 8 });
    b.cyl(1.0, 0.3, heavy ? tint(P.concrete, 0.04) : tint(iron, 0.05), { at: [k * 2.4, LOW - 0.32, z], segs: 8 });
  });
  if (heavy) b.box(4.4, 0.9, 1.1, tint(P.concrete, -0.02), { at: [0, 2.4, z] });
  else {
    b.beam([-1.8, 0.2, z], [1.8, 3.2, z], 0.13, 0.2, iron);
    b.beam([1.8, 0.2, z], [-1.8, 3.2, z], 0.13, 0.2, iron);
    b.box(3.6, 0.28, 0.35, iron, { at: [0, 3.3, z] });
  }
}

export const railwayBridge: BuildingDef = {
  id: 'railway-bridge',
  name: 'Railway bridge',
  style: 'Iron lattice girder',
  date: 'about 1897',
  summary:
    'A single line of rails crosses the Nile on iron. For the first time people and goods can pass from bank to bank without a boat, and Cairo is a night away instead of weeks. ' +
    'The line up the valley reached Nag Hammadi in 1896, crossed the river there and came to Qena in 1897. ' +
    'The girders are lattices, two flat chords joined by many thin crossed bars, made in a workshop and riveted together on the spot. They stand on pairs of iron cylinders sunk into the river bed and filled with masonry. ' +
    'Sailing boats still carry most of the freight, and their yards are far taller than the bridge, so one span opens to let them through at set hours. A passenger on a houseboat, whose journal of the winter of 1905 is printed, waited here for the bridge to open at nine in the morning and was towed through. The same traveller walked out on it beside a passing train: it has a path for riders and carts on each side. ' +
    'The model gives the crossing about a quarter of its real length, which was some 415 m. The number of spans and the detail of the girders are the model’s own, and so is the way the span opens: it is shown turning on a round pier, as on other Nile bridges.',
  materials: ['wrought iron and steel', 'masonry-filled cylinders', 'granite', 'timber sleepers'],
  modelledOn: 'The Nile bridge at Nag Hammadi, shortened to about a quarter; girders and piers after other Egyptian railway bridges of the 1890s. The opening span and the two side paths are known from A Nile Journal by the traveller E. H. (Liverpool, 1908). The bridge was built by the Société de Levallois-Perret, the former firm of Gustave Eiffel',
  lookFor: [
    { label: 'Lattice girder', note: 'Many light crossing bars share the load between two chords. It uses little iron and much riveting, which suited a time of dear metal and cheap labour.', at: [2.5, 5.9, -1] },
    { label: 'Swing span', note: 'The longest span balances on one round pier and turns a quarter circle on a ring of rollers. Its girders are deepest over the middle, where they carry most.', at: [2.5, 9.0, -19.5] },
    { label: 'Cylinder piers', note: 'Iron tubes were sunk through the mud by digging out the inside, then filled with stone and mortar. Paired tubes let the flood pass with little to push against.', at: [2.6, 1.6, 18.5] },
    { label: 'Side paths', note: 'A path of planks outside each girder, for people on foot, riders and light carts. In the 1930s motor cars crossed on them too, if they were narrow enough: the limit was about 1.9 m.', at: [4.3, 5.9, 12] },
    { label: 'Signal and keeper’s hut', note: 'A train may cross only when the span is closed and locked, and only one at a time, since there is a single track.', at: [-4.7, 8.0, -61.5] },
  ],
  influences: ['railway'],
  revisions: [
    { year: 1939, note: 'Heavier trains need a stronger bridge. At Nag Hammadi the Belgian firm Baume et Marpent built a new one between 1936 and 1939, 453.5 m long, with six fixed spans of 65 m and one of 57.3 m that turns. Its girders are deeper, with fewer and thicker bars. The model changes the old bridge in its place; the road deck beside and between the rails is an assumption.' },
  ],
  build(b) {
    // only the hut stops a walker
    b.collider(3.6, 3.6, { at: [-6, 0, -66.8] });
    const heavy = b.since(1939);
    const iron = heavy ? tint(P.iron, 0.1) : P.iron;
    const X = heavy ? 2.75 : 2.4;
    const flat = () => (heavy ? 8.9 : 7.1);
    const hump = heavy
      ? through([[-31.5, 8.9], [-22, 10.6], [-17, 10.6], [-7.5, 8.9]])
      : through([[-31.5, 7.1], [-21.5, 8.9], [-17.5, 8.9], [-7.5, 7.1]]);

    // banks, then the masonry: abutments and the round pier under the swing span
    shore(b, { s: -1, land: 62, toe: 46.5, x0: -13, x1: 13, color: silt, seed: 3 });
    shore(b, { s: 1, land: 62, toe: 46.5, x0: -13, x1: 13, color: tint(silt, 0.02), seed: 5 });
    for (const k of [-1, 1]) {
      b.solid(() => b.batterWall(12, LOW - FOOT - 0.05, 4.4, tint(P.greyGranite, 0.08), { at: [0, FOOT, k * 59.5], batter: 0.04, courses: 0.8 }));
      b.sym((s) => b.batterWall(1.1, 6.2 - LOW + 0.1, 3.4, tint(P.greyGranite, 0.11), { at: [s * 5.3, LOW - 0.1, k * 59.7], batter: 0.03 }));
      b.sym((s) => b.box(1.35, 0.22, 3.7, tint(P.greyGranite, 0.14), { at: [s * 5.3, 6.2, k * 59.7] }));
    }
    for (const z of [-44.5, -31.5, -7.5, 5.5, 18.5, 31.5, 44.5]) pier(b, z, heavy, iron);
    b.cyl(3.5, 2.6, tint(P.greyGranite, 0.05), { at: [0, FOOT, PIVOT], segs: 14, rTop: 3.4 });
    b.cyl(3.15, 3.2, tint(P.greyGranite, 0.1), { at: [0, FOOT + 2.6, PIVOT], segs: 14, rTop: 3.05 });
    b.cyl(3.35, 0.3, tint(P.greyGranite, 0.14), { at: [0, 3.2, PIVOT], segs: 14 });
    b.cyl(2.5, 0.5, P.castIron, { at: [0, 3.5, PIVOT], segs: 14 });
    b.cyl(2.75, 0.16, P.steel, { at: [0, 3.98, PIVOT], segs: 14 });
    // timber fenders up and down stream of it, to guide the boats
    for (const k of [-1, 1]) {
      for (const [dx, dz] of [[5.2, 1.6], [5.2, -1.6], [7.6, 0]]) b.cyl(0.2, 3.4, P.oakDark, { at: [k * dx, FOOT, PIVOT + dz], segs: 6 });
      b.beam([k * 4.8, 0.2, PIVOT + 1.8], [k * 7.8, 0.2, PIVOT], 0.2, 0.3, P.oakDark);
      b.beam([k * 4.8, 0.2, PIVOT - 1.8], [k * 7.8, 0.2, PIVOT], 0.2, 0.3, P.oakDark);
    }

    // the ironwork
    for (const [z0, z1] of FIXED) girders(b, z0, z1, flat, X, heavy, iron);
    girders(b, SWING[0], SWING[1], hump, X, heavy, iron);
    if (!heavy) b.sym((k) => b.beam([k * X, LOW, PIVOT], [k * X, 8.9, PIVOT], 0.36, 0.36, iron));

    // the embankments, cut off at the ends of the plot, and the track from end to end
    const top = Y - 0.35;
    for (const k of [-1, 1]) b.solid(() => embank(b, { w: 8.6, f: () => top, z0: k < 0 ? -75 : 61.2, z1: k < 0 ? -61.2 : 75, batter: 0.75, color: tint(silt, 0.05), top: P.desertGravel, n: 3 }));
    const s: number[] = [];
    for (let z = -74.6; z < 75; z += 1.8) boxSoup(s, -1.3, 1.3, Y - 0.36, Y - 0.16, z - 0.14, z + 0.14, true);
    if (!heavy) soup(b, s, P.oakDark);
    b.sym((k) => b.box(0.1, 0.18, 150, P.steel, { at: [k * 0.72, Y - 0.17, 0], jitter: false }));
    if (heavy) {
      b.box(5.0, 0.16, 121, P.asphalt, { at: [0, Y - 0.2, 0], jitter: false });
      for (const k of [-1, 1]) b.box(6.2, 0.16, 14.4, P.asphalt, { at: [0, Y - 0.2, k * 67.8], jitter: false });
      car(b, 'thirties', P.black, [-0.9, Y, 36], Math.PI);
      donkeys(b, [0.9, Y, -48], 0, 1, P.caneGreen);
    }
    decks(b, 4.4, () => Y, -75, 75, 10);

    // the paths outside the girders, their rails, and people on them
    const PW = 1.9, fx = X + 0.25 + PW / 2, r: number[] = [];
    for (const k of [-1, 1]) {
      b.box(PW, 0.1, 122.6, P.oak, { at: [k * fx, Y - 0.1, 0], jitter: false });
      b.deck(PW, 122.6, Y, { at: [k * fx, 0, 0] });
      const [e0, e1] = k > 0 ? [fx + PW / 2 - 0.08, fx + PW / 2] : [-fx - PW / 2, -fx - PW / 2 + 0.08];
      for (let z = -57; z <= 57.1; z += 5.7) boxSoup(r, e0, e1, Y, Y + 1.05, z - 0.04, z + 0.04);
      for (const y of [0.52, 1.02]) boxSoup(r, e0, e1, Y + y, Y + y + 0.07, -57.4, 57.4, true);
      for (let z = -56.5; z <= 57; z += 8.05) boxSoup(r, Math.min(k * X, k * (fx + PW / 2)), Math.max(k * X, k * (fx + PW / 2)), LOW + 0.15, Y - 0.1, z - 0.07, z + 0.07, true);
    }
    soup(b, r, iron);
    person(b, [fx, Y, 22], 0.1, { cloth: P.hajjBlue, head: P.gypsumWhite });
    person(b, [fx, Y, 24], 0, { cloth: P.black, head: P.black, load: P.terracotta });
    person(b, [fx, Y, -26], Math.PI, { cloth: P.khedivalOchre, head: P.postRed });
    if (!heavy) donkeys(b, [-fx, Y, 9], Math.PI, 1, P.caneGreen);
    // steps down the embankment to the river path, on the town side and beyond
    for (const k of [-1, 1]) {
      const n = 10;
      for (let i = 0; i < n; i++) b.box(0.46, top - (i * top) / n + 0.1, 1.5, tint(P.greyGranite, 0.03), { at: [4.35 + i * 0.44, 0, k * 63.2], jitter: false });
    }

    // the keeper's hut and the signal, beside the line on a platform of its own
    b.solid(() => b.box(5.4, top - 0.02, 5.6, tint(silt, 0.03), { at: [-5.6, 0, -66.6] }));
    b.group({ at: [-6.0, top, -66.8] }, () => {
      b.box(3.6, 2.7, 3.6, P.khedivalOchre);
      b.box(3.75, 0.3, 3.75, P.limewashNile, { at: [0, 0, 0] });
      b.hip(4.6, 4.6, 1.2, P.tileRed, { at: [0, 2.7, 0] });
      b.panel(0.9, 2.0, P.shutterGreenNile, { at: [1.8, 0.1, 0.7], facing: '+x' });
      b.window(0.8, 1.0, { at: [1.8, 1.05, -0.8], facing: '+x', frame: P.limewashNile });
      b.window(0.9, 1.0, { at: [0, 1.05, 1.8], facing: '+z', frame: P.limewashNile });
      b.window(0.9, 1.0, { at: [0, 1.05, -1.8], facing: '-z', frame: P.limewashNile });
      b.light([2.2, 0.1, 0.7], 3.5, 0xffb568);
    });
    b.cyl(0.13, 5.4, P.limewashNile, { at: [-4.0, top, -61.6], rTop: 0.09, segs: 6 });
    b.beam([-4.0, top + 4.9, -61.55], [-5.6, top + 4.5, -61.55], 0.06, 0.32, P.postRed);
    b.box(0.24, 0.3, 0.24, heavy ? P.windowLit : tint(P.windowLit, -0.05), { at: [-3.8, top + 4.75, -61.5], glow: true, jitter: false });
    b.box(0.05, 4.6, 0.3, P.castIron, { at: [-3.85, top, -61.75], jitter: false });
    if (heavy) for (const z of [-61.6, 61.6]) lamp(b, 'gas', [9.4, 0, z], 0);

    // under and around it: boats waiting for the span to turn, a village landing on the far bank
    gyassa(b, [-9.2, WATER, -37], Math.PI, { L: 14, furled: true, load: P.wheatStubble });
    skiff(b, [-8.4, WATER, 26], UP + 0.4, 4.6);
    path(b, 9.4, 1.8, 58, 75, silt);
    crop(b, -13.6, -8.4, 65.5, 74.4, P.caneGreen, 1.8);
    person(b, [9.0, 0.07, 62.2], Math.PI, { cloth: P.black, head: P.black, load: P.terracotta });
    jars(b, [10.8, 0.05, -61], 3, 3, { h: 0.7, r: 0.22, color: P.mudBrickPale });
    person(b, [9.6, 0.05, -60.4], 1, { cloth: P.linenSail, head: P.gypsumWhite });
    acacia(b, 6.5, [10.8, 0, -69.5]);
    farPalms(b);
    for (const [x, z] of [[-12.4, -50], [12.6, -50.4], [12.4, 50.4], [-11.6, 50.2]]) reeds(b, x, z, 9);
    for (const [x, z] of [[-8, 9], [8, -9], [-9, -10], [9, 34], [8, -40]]) ripple(b, x, z, 2.6);
  },
};
