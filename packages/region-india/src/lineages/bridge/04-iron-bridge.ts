import { P, bullockCart, mix, tint, tonga, type BuildingDef, type Builder } from '@ah/kit';
import { END, FOOT, WATER, band, boat, boxSoup, decks, embank, person, quad, reeds, ripple, soup, steps, through, webBar } from './shared';

/** One real span, 150 feet from pier to pier; the plot has room for one. */
const ZP = 45.72 / 2;
const X = 2.95; // girder centre lines
const f = through([[-END, 0], [-ZP - 0.6, 0.86], [-12, 1.0], [12, 1.0], [ZP + 0.6, 0.86], [END, 0]]);
const LO = 0.2; // underside of the girders
const HI = 5.9; // and their top

function pier(b: Builder, s: number): void {
  const stone = P.buffSandstone;
  for (const k of [-1, 1]) {
    b.cyl(1.62, WATER + 0.35 - FOOT, tint(stone, -0.07), { at: [k * X, FOOT, s * ZP], segs: 18 });
    let y = WATER + 0.35;
    for (let i = 0; i < 3; i++) {
      b.cyl(1.5, 0.29, tint(stone, i % 2 ? 0.03 : -0.02), { at: [k * X, y, s * ZP], segs: 18 });
      b.cyl(1.46, 0.05, tint(stone, -0.14), { at: [k * X, y + 0.29, s * ZP], segs: 18 });
      y += 0.34;
    }
    b.cyl(1.68, 0.2, tint(stone, 0.05), { at: [k * X, y - 0.02, s * ZP], segs: 18 });
    b.box(0.8, LO - y - 0.16, 0.9, P.castIron, { at: [k * X, y + 0.16, s * ZP] });
  }
  // the stone web that ties the two wells together
  b.box(X * 2 - 2.4, 0.85, 1.1, tint(stone, -0.03), { at: [0, -0.92, s * ZP] });
}

/** A small brick toll house of the public works pattern, its veranda toward local +Z. */
function tollHouse(b: Builder, x: number, z: number, rotY: number): void {
  b.group({ at: [x, 0, z], rotY }, () => {
    const br = P.rajBrick;
    b.box(4.2, 0.3, 4.6, tint(br, -0.05));
    b.box(3.6, 3.0, 2.8, br, { at: [0, 0.3, -0.7] });
    b.box(3.72, 0.14, 2.92, P.buffSandstone, { at: [0, 3.0, -0.7] });
    b.box(3.8, 0.45, 3.0, br, { at: [0, 3.25, -0.7] });
    b.box(3.95, 0.1, 3.15, P.buffSandstone, { at: [0, 3.7, -0.7] });
    b.archway(1.1, 2.7, br, { at: [-1.25, 0.3, 1.85], open: 0.8, openH: 2.1, shape: 'segmental', t: 0.3 });
    b.archway(1.4, 2.7, br, { at: [0, 0.3, 1.85], open: 1.05, openH: 2.1, shape: 'segmental', t: 0.3 });
    b.archway(1.1, 2.7, br, { at: [1.25, 0.3, 1.85], open: 0.8, openH: 2.1, shape: 'segmental', t: 0.3 });
    b.shed(4.0, 1.6, 0.35, P.khaprail, { at: [0, 3.0, 1.35] });
    b.panel(0.85, 1.95, P.doorGreen, { at: [-0.9, 0.3, 0.7], facing: '+z' });
    b.window(0.75, 1.1, { at: [0.8, 1.2, 0.7], facing: '+z', frame: P.limewash });
    for (const k of [-1, 1]) b.window(0.75, 1.1, { at: [k * 1.8, 1.2, -0.7], facing: k > 0 ? '+x' : '-x', frame: P.limewash });
    b.window(0.75, 1.1, { at: [0, 1.2, -2.1], facing: '-z', frame: P.limewash });
  });
}

/** Two iron gates across the road, swung back beside it; shut before a train. */
function gates(b: Builder, s: number): void {
  for (const k of [-1, 1]) {
    b.box(0.34, 1.75, 0.34, P.limewash, { at: [k * 2.95, 0, s * 28.9] });
    b.box(0.44, 0.1, 0.44, P.limewash, { at: [k * 2.95, 1.75, s * 28.9] });
    const g: number[] = [];
    const [z0, z1] = [s * 28.7, s * 26.0];
    const [a, c] = [Math.min(z0, z1), Math.max(z0, z1)];
    for (const y of [0.62, 1.0, 1.48]) boxSoup(g, k * 3.0 - 0.03, k * 3.0 + 0.03, y, y + 0.07, a, c);
    for (const z of steps(5, a + 0.04, c - 0.04)) boxSoup(g, k * 3.0 - 0.03, k * 3.0 + 0.03, 0.62, 1.55, z - 0.03, z + 0.03);
    soup(b, g, P.limewash);
    b.cyl(0.26, 0.05, P.sindoor, { at: [k * 3.07, 1.1, s * 27.3], rot: [0, 0, Math.PI / 2], segs: 12 });
  }
}

export const ironBridge: BuildingDef = {
  id: 'iron-bridge',
  name: 'Iron railway and road bridge',
  style: 'Railway engineering',
  date: '1884',
  summary:
    'The railway needs a crossing that a flood cannot carry off, and in 1884 the river gets its first permanent bridge at this town. ' +
    'Iron girders, latticed like basketwork, reach from pier to pier without touching the water, and the piers are wells sunk through 20 m of sand and clay. ' +
    'One floor serves everyone: a metre-gauge line runs down the middle of a roadway for carts, and gates at each end shut out the road when a train is due. ' +
    'The bridge at Mathura has seven spans of 150 feet (45.7 m); the model shows one of them at full size, set lower over the water than in life.',
  materials: ['riveted wrought iron, painted', 'sandstone facing on sunk wells', 'timber decking', 'red brick'],
  modelledOn: 'The Yamuna railway bridge at Mathura, opened 15 December 1884: seven spans of 150 feet, 1,146 feet (349 m) over all, sunk 71 feet below low water, Rs 849,000 (district gazetteer, 1911). The form of the girders, piers, gates and toll houses is generic',
  lookFor: [
    { label: 'Lattice girder', note: 'Many thin flat bars, crossed and riveted, do the work of a solid wall of iron for a fraction of its weight.', at: [3.2, 3.4, 5.0] },
    { label: 'Rails in the road', note: 'Two rails, at first a metre apart, lie level with the planks, so that carts and trains can use the same floor by turns.', at: [0.5, 1.1, 0.5] },
    { label: 'Twin round piers', note: 'Each pier is a pair of wells: hollow cylinders that sank under their own weight as men dug out the sand inside. The part above water is faced in stone.', at: [4.5, -0.4, ZP] },
    { label: 'Portal', note: 'Cross-frames over the road tie the tops of the two girders together so that they cannot lean or buckle.', at: [0, 6.0, ZP] },
    { label: 'Gates and toll house', note: 'Carts pay at the gate and wait for trains. The right to collect the tolls was let each year for a large sum.', at: [5.6, 2.6, -25.0] },
    { label: 'Signal', note: 'An arm that stands out level means stop; dropped, it lets the train on to the bridge.', at: [-3.7, 6.45, 24.8] },
  ],
  influences: ['railway'],
  revisions: [
    { year: 1963, note: 'The model has the girders strengthened and painted grey about this time; no record of such work at Mathura has been found. From 1962 the new concrete bridge took much of the road traffic.' },
    { year: 2009, note: 'The branch is relaid to the broad gauge of 1.676 m and opened again after two years. The model widens the track on the old floor; what was done to the bridge itself for the heavier trains has not been looked up.' },
  ],
  build(b) {
    b.noCollide();
    const later = b.since(1963);
    const rail = b.since(2009) ? 0.84 : 0.5;
    const brick = P.rajBrick;
    decks(b, 5, f, -END, END, 30);

    for (const s of [-1, 1]) {
      pier(b, s);
      // the approach: brick walls holding a bank, from just behind the pier to the street
      embank(b, { w: 6.6, f: (z) => f(z) - 0.06, z0: s * 24.45, z1: s * 29.8, batter: 0.06, color: brick, top: mix(P.earth, P.gravel, 0.4), n: 6 });
      b.box(7.0, 0.22, 0.5, P.buffSandstone, { at: [0, f(24.5) - 0.55, s * 24.42] });
      b.sym((k) => {
        band(b, k * 3.35, 0.32, s < 0 ? -29.7 : 24.3, s < 0 ? -24.3 : 29.7, (z) => f(z) - 0.12, (z) => f(z) + 0.42, tint(brick, 0.02), 5);
        band(b, k * 3.35, 0.42, s < 0 ? -29.75 : 24.25, s < 0 ? -24.25 : 29.75, (z) => f(z) + 0.42, (z) => f(z) + 0.52, P.buffSandstone, 5);
        b.box(0.62, 2.1, 0.62, tint(brick, 0.02), { at: [k * 3.45, 0, s * 24.4] });
        b.box(0.76, 0.14, 0.76, P.buffSandstone, { at: [k * 3.45, 2.1, s * 24.4] });
      });
      gates(b, s);
    }

    // floor: planks on cross girders, two rails, and the timbers that guard them
    band(b, 0, 5.3, -24.6, 24.6, (z) => f(z) - 0.16, (z) => f(z) - 0.02, mix(P.sugiBoard, P.earth, 0.3), 12);
    b.sym((k) => {
      band(b, k * rail, 0.08, -29.9, 29.9, (z) => f(z) - 0.1, (z) => f(z) + 0.035, P.iron, 14, false);
      band(b, k * (rail + 0.22), 0.16, -24.5, 24.5, (z) => f(z) - 0.05, (z) => f(z) + 0.02, P.hinokiAged, 8, false);
    });
    const gaps: number[] = [];
    for (let z = -24.2; z < 24.3; z += 1.1) quad(gaps, [-2.65, f(z) - 0.008, z - 0.03], [-2.65, f(z) - 0.008, z + 0.03], [2.65, f(z) - 0.008, z + 0.03], [2.65, f(z) - 0.008, z - 0.03]);
    soup(b, gaps, P.oakDark);
    const N = 14;
    const nodes = steps(N, -ZP, ZP);
    const cross: number[] = [];
    for (const z of nodes) boxSoup(cross, -X, X, f(z) - 0.58, f(z) - 0.16, z - 0.11, z + 0.11);
    soup(b, cross, P.iron);

    // toll houses at opposite corners, a signal and telegraph posts
    tollHouse(b, 6.4, -26.9, 0.0);
    tollHouse(b, -6.6, 26.7, Math.PI);
    b.group({ at: [-4.6, 0, 23.9 + 0.7] }, () => {
      b.box(0.24, 6.6, 0.24, P.limewash);
      b.cone(0.22, 0.45, P.iron, { at: [0, 6.6, 0], segs: 4 });
      b.box(1.25, 0.26, 0.05, P.sindoor, { at: [0.72, 6.0, 0.17] });
      b.box(0.14, 0.27, 0.06, P.limewash, { at: [1.1, 5.995, 0.17] });
      b.box(0.16, 0.24, 0.1, P.windowLit, { at: [-0.2, 5.95, 0.16], jitter: false });
    });
    for (const [x, z] of [[-6.6, -26.6], [4.9, 27.4]]) {
      b.cyl(0.11, 7.2, P.iron, { at: [x, 0, z], rTop: 0.07, segs: 6 });
      for (const y of [6.3, 6.7]) b.box(1.3, 0.08, 0.08, P.iron, { at: [x, y, z] });
    }
    // oil lamps on the gate piers
    for (const [k, s] of [[1, -1], [-1, 1]]) {
      b.cyl(0.12, 0.3, P.windowLit, { at: [k * 2.95, 1.85, s * 28.9], segs: 4, jitter: false });
      b.cone(0.18, 0.16, P.iron, { at: [k * 2.95, 2.15, s * 28.9], segs: 4 });
      b.light([k * 2.95, 0.06, s * 28.9], 3.4, 0xffb060);
    }

    // on the bridge and under it
    bullockCart(b, [-1.55, f(6), 5.6], Math.PI, { load: P.limewash });
    b.group({ at: [1.6, f(-8), -8.5] }, () => tonga(b, [0, 0, 0], 0));
    person(b, [2.2, f(9), 9.4], 0, { load: P.rushMat });
    person(b, [-2.2, f(-15), -15], Math.PI, { cloth: P.sindoor, top: P.sindoor, head: P.sindoor, load: P.bronze });
    person(b, [4.6, 0.02, -23.6 - 1.2], 0, { cloth: P.norenIndigo, top: P.norenIndigo, head: P.sindoor });
    boat(b, [7.0, WATER, 3], 0.1, { L: 7.6, W: 1.9, color: mix(P.sugiBoard, P.bark, 0.3), n: 7 });
    person(b, [7.05, WATER + 0.3, 0.2], 0, { pole: 2 });
    for (const [x, z] of [[-6.5, -7], [-7.4, 10], [6.8, -12], [6.5, 14]]) ripple(b, x, z, 1.6, 0.12);
    for (const [x, z] of [[-7.8, -23.2], [7.6, 23.2], [-6.2, -23.4]]) reeds(b, x, z);

    // last, the ironwork above the floor: renewed heavier in 1963, on the same lines
    const iron = later ? P.cladGrey : mix(P.rustDark, P.sikriRedDark, 0.45);
    const t = later ? 0.2 : 0.13;
    const web: number[] = [];
    const chord: number[] = [];
    const [y0, y1] = [LO + 0.3, HI - 0.3];
    for (const k of [-1, 1]) {
      const x = k * X;
      boxSoup(chord, x - 0.26, x + 0.26, HI - 0.36, HI, -ZP - 0.25, ZP + 0.25);
      boxSoup(chord, x - 0.24, x + 0.24, LO, LO + 0.34, -ZP - 0.25, ZP + 0.25);
      for (const s of [-1, 1]) boxSoup(chord, x - 0.24, x + 0.24, LO, HI, s * ZP - 0.25, s * ZP + 0.25);
      if (later) {
        // single crossings of deep channel bars, with an upright at every other panel
        for (let i = 0; i < N; i++) {
          webBar(web, x + k * 0.07, 0.1, [nodes[i], y0], [nodes[i + 1], y1], 0.26);
          webBar(web, x - k * 0.07, 0.1, [nodes[i], y1], [nodes[i + 1], y0], 0.26);
          if (i) boxSoup(web, x - 0.12, x + 0.12, y0, y1, nodes[i] - 0.1, nodes[i] + 0.1, false);
        }
      } else {
        // a close lattice: bars at half the panel, each crossing four others
        const hp = nodes[1] - nodes[0];
        const run = hp * 1.5;
        const h = y1 - y0;
        for (let i = -3; i < N * 2; i++) {
          const a = -ZP + (i * hp) / 2;
          const clip = (z: number) => Math.min(ZP, Math.max(-ZP, z));
          const [p, q] = [clip(a), clip(a + run)];
          if (q - p < 0.3) continue;
          const at = (z: number) => y0 + (h * (z - a)) / run;
          webBar(web, x + k * 0.06, 0.05, [p, at(p)], [q, at(q)], t);
          webBar(web, x - k * 0.06, 0.05, [p, y0 + y1 - at(p)], [q, y0 + y1 - at(q)], t);
        }
        for (let i = 2; i < N; i += 2) boxSoup(web, x - 0.1, x + 0.1, y0, y1, nodes[i] - 0.09, nodes[i] + 0.09, false);
      }
    }
    soup(b, chord, iron);
    soup(b, web, tint(iron, later ? 0.03 : 0.02));
    // over the road: struts and crossed ties, and a deeper latticed portal at each end
    for (let i = 0; i <= N; i += 2) b.box(X * 2, 0.24, 0.2, iron, { at: [0, HI - 0.32, nodes[i]], jitter: false });
    for (let i = 0; i < N; i += 2) for (const k of [-1, 1]) b.beam([-X * k, HI - 0.15, nodes[i]], [X * k, HI - 0.15, nodes[i + 2]], 0.12, 0.06, iron, { jitter: false });
    for (const s of [-1, 1]) {
      const z = s * ZP;
      b.box(X * 2, 0.16, 0.24, iron, { at: [0, HI - 1.15, z], jitter: false });
      for (let i = 0; i < 6; i++) {
        const [a, c] = [-X + i * (X / 3), -X + (i + 1) * (X / 3)];
        b.beam([a, HI - 1.05, z], [c, HI - 0.3, z], 0.07, 0.07, iron, { jitter: false });
        b.beam([a, HI - 0.3, z], [c, HI - 1.05, z], 0.07, 0.07, iron, { jitter: false });
      }
      b.sym((k) => b.beam([k * (X - 0.1), HI - 2.2, z], [k * (X - 1.1), HI - 1.05, z], 0.14, 0.14, iron, { jitter: false }));
    }
  },
};
