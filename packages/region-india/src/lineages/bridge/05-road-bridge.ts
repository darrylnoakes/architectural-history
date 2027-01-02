import { P, bullockCart, car, cycleRickshaw, mix, tint, type Builder, type BuildingDef, type Vec3 } from '@ah/kit';
import { END, FOOT, WATER, band, boat, boxSoup, crest, decks, embank, person, reeds, ripple, soup, steps } from './shared';

const f = crest(2.3, 9);
const ZP = 12.6; // piers
const ZA = 24.4; // abutments
const ROAD = 6.8;
const W = 9.4;
const SLAB = 0.24;
const KERB = 0.2;

/** A goods lorry of the 1950s and after, wooden-bodied, 6.4 m long, nose toward local +Z. */
function lorry(b: Builder, at: Vec3, rotY: number, tilt: number): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => b.group({ rot: [tilt, 0, 0] }, () => {
      b.box(2.0, 0.3, 6.0, P.castIron, { at: [0, 0.6, 0] });
      b.box(2.1, 1.25, 1.1, P.doorYellow, { at: [0, 0.95, 1.55] });
      b.box(1.5, 0.75, 1.0, P.doorYellow, { at: [0, 0.85, 2.55] });
      b.box(2.2, 0.35, 1.2, P.sindoor, { at: [0, 2.2, 1.55] });
      b.panel(1.7, 0.6, P.windowDark, { at: [0, 1.5, 2.1], facing: '+z', glow: false });
      b.sym((k) => b.panel(0.7, 0.5, P.windowDark, { at: [k * 1.05, 1.55, 1.6], facing: k > 0 ? '+x' : '-x', glow: false }));
      b.box(2.2, 1.15, 3.9, P.sindoor, { at: [0, 0.95, -1.05] });
      b.sym((k) => b.box(0.05, 0.35, 3.7, P.doorYellow, { at: [k * 1.11, 1.4, -1.05] }));
      b.blob(1.1, P.rushMat, { at: [0, 2.05, -1.05], stretch: [0.92, 0.5, 1.65], detail: 1 });
      for (const z of [2.2, -1.9]) b.sym((k) => b.log(0.45, 0.3, 0x1d1d1f, { at: [k * 0.9, 0, z], segs: 9 }));
    }));
  });
}

export const roadBridge: BuildingDef = {
  id: 'road-bridge',
  name: 'Concrete road bridge',
  style: 'Public works, reinforced concrete',
  date: '1962',
  summary:
    'For nearly eighty years carts, buses and trains have shared one narrow floor on the railway’s bridge, stopping at its gates. The state’s Public Works Department now builds a crossing for the road alone. ' +
    'The material is reinforced concrete: cement and steel, more and more of them made in India, and shuttering set up and filled by hand by hundreds of labourers. ' +
    'The beams grow deeper toward the piers, where the strain is greatest, which gives the long low curves under the deck. ' +
    'It carries lorries at once, and still far more bicycles, rickshaws and bullock carts.',
  materials: ['reinforced concrete', 'precast concrete railings', 'asphalt', 'steel lamp brackets'],
  modelledOn: 'The road bridge of 1962 on the Raya road at Mathura, reported as seven spans of about 44 m; shortened here to three smaller spans, with details generic for the date',
  lookFor: [
    { label: 'Haunched T-beams', note: 'Slab and ribs are cast as one, so that the slab works as the top of each beam. The ribs deepen in a curve to meet the piers.', at: [3.7, 1.35, 9.0] },
    { label: 'Twin-column piers', note: 'Two round columns under a cross-beam use less concrete than a wall and let the flood pass. Each stands on a well sunk into the bed.', at: [3.6, -0.6, ZP] },
    { label: 'Narrow carriageway', note: 'Two lanes and no more, 6.8 m from kerb to kerb, with a raised path on each side.', at: [0, 2.45, 1.0] },
    { label: 'Precast railing', note: 'Posts and bars were cast in moulds beforehand and slotted together on the deck.', at: [4.6, 3.6, 0] },
    { label: 'Plaque', note: 'A stone let into the end post names the minister and the date. Many public works of these years carry one.', at: [-4.9, 1.7, 29.25] },
  ],
  revisions: [
    { year: 2000, note: 'Steel crash barriers have been bolted along the kerbs, and a water main hung on brackets on the downstream side. The bridge now carries several times the traffic it was drawn for.' },
  ],
  build(b) {
    b.noCollide();
    const conc = mix(P.rccGrey, P.concrete, 0.35);
    const stained = tint(P.cementPatch, -0.02);
    decks(b, W - 0.6, f, -END, END, 30);

    // depth of the ribs: deep and curved at the piers, shallow in mid-span and at the ends
    const depth = (z: number) => {
      const a = Math.abs(z);
      const u = a < ZP ? a / ZP : 1 - (a - ZP) / (ZA - ZP);
      return 0.62 + 0.72 * Math.pow(Math.max(0, u), 2.2);
    };
    const soffit = (z: number) => f(z) - SLAB - depth(z);
    const zs = steps(28, -ZA - 0.3, ZA + 0.3);
    for (const x of [-3.3, -1.1, 1.1, 3.3]) band(b, x, 0.42, 0, 0, soffit, (z) => f(z) - SLAB + 0.01, tint(conc, -0.03), zs, false);
    const dia: number[] = [];
    for (const z of [-ZP, -6.3, 0, 6.3, ZP, -18.5, 18.5]) boxSoup(dia, -3.3, 3.3, soffit(z) + 0.18, f(z) - SLAB, z - 0.12, z + 0.12);
    soup(b, dia, tint(conc, -0.05));

    // piers: two columns and a cross-beam on a sunk well
    for (const s of [-1, 1]) {
      const top = soffit(ZP) - 0.1;
      b.box(7.8, 0.62, 1.3, conc, { at: [0, top - 0.62, s * ZP] });
      for (const k of [-1, 1]) {
        b.cyl(0.55, top - 0.62 - FOOT, tint(conc, -0.02), { at: [k * 2.35, FOOT, s * ZP], segs: 14 });
        b.cyl(1.25, WATER + 0.28 - FOOT, stained, { at: [k * 2.35, FOOT, s * ZP], segs: 14 });
      }
      for (const x of [-3.3, -1.1, 1.1, 3.3]) b.box(0.5, 0.1, 0.5, P.black, { at: [x, top, s * ZP] });
      // abutment, wing walls and the approach
      embank(b, { w: W - 0.3, f: (z) => f(z) - 0.06, z0: s * ZA, z1: s * 29.9, batter: 0, color: conc, top: conc, n: 5 });
      b.box(W + 0.1, 0.3, 0.8, tint(conc, 0.04), { at: [0, soffit(ZA) - 0.32, s * (ZA + 0.3)] });
    }

    // slab, asphalt, paths and drips
    band(b, 0, W, -ZA - 0.4, ZA + 0.4, (z) => f(z) - SLAB, (z) => f(z) - 0.05, conc, 20);
    band(b, 0, ROAD + 0.02, -29.95, 29.95, (z) => f(z) - 0.08, f, P.asphalt, 20);
    const kerb = (z: number) => f(z) + Math.min(KERB, (END - Math.abs(z)) * 0.2);
    b.sym((k) => {
      band(b, k * (ROAD / 2 + 0.65), 1.3, -29.9, 29.9, (z) => f(z) - 0.12, kerb, tint(conc, 0.03), 20);
      band(b, k * (ROAD / 2 + 0.06), 0.12, -29.9, 29.9, (z) => f(z) - 0.1, (z) => kerb(z) + 0.012, P.limewash, 20, false);
      band(b, k * (W / 2 + 0.02), 0.12, -ZA, ZA, (z) => f(z) - SLAB - 0.12, (z) => f(z) + 0.02, tint(conc, 0.06), 20, false);
    });
    const dash: number[] = [];
    for (let z = -28; z < 28.1; z += 4) {
      const [a, c] = [z - 0.9, z + 0.9];
      dash.push(-0.06, f(a) + 0.013, a, -0.06, f(c) + 0.013, c, 0.06, f(c) + 0.013, c, -0.06, f(a) + 0.013, a, 0.06, f(c) + 0.013, c, 0.06, f(a) + 0.013, a);
    }
    soup(b, dash, P.white);

    // precast railing: posts, two bars and a coping, with a stouter post at each end
    const rx = W / 2 - 0.12;
    const posts: number[] = [];
    for (const k of [-1, 1]) for (const z of steps(28, -28.4, 28.4)) boxSoup(posts, k * rx - 0.1, k * rx + 0.1, kerb(z) - 0.02, kerb(z) + 0.95, z - 0.1, z + 0.1, false);
    soup(b, posts, tint(P.concrete, 0.06));
    b.sym((k) => {
      for (const y of [0.3, 0.58]) band(b, k * rx, 0.09, -28.9, 28.9, (z) => kerb(z) + y, (z) => kerb(z) + y + 0.13, tint(P.concrete, 0.08), 16, false);
      band(b, k * rx, 0.24, -28.9, 28.9, (z) => kerb(z) + 0.9, (z) => kerb(z) + 1.03, tint(P.concrete, 0.1), 16, false);
      for (const s of [-1, 1]) {
        b.box(0.62, 1.95, 0.75, tint(P.concrete, 0.05), { at: [k * (rx - 0.02), 0, s * 29.1] });
        b.box(0.74, 0.12, 0.87, P.pwdYellow, { at: [k * (rx - 0.02), 1.95, s * 29.1] });
      }
    });
    // the plaque, with abstract lines, on the end post facing the street
    b.panel(0.46, 0.8, P.makranaAged, { at: [-(rx - 0.02), 0.95, 29.475], facing: '+z', depth: 0.04 });
    for (let i = 0; i < 5; i++) b.panel(0.34 - (i % 2) * 0.08, 0.03, P.cladGrey, { at: [-(rx - 0.02), 1.1 + i * 0.13, 29.52], facing: '+z', depth: 0.01 });

    // lamp posts of spun concrete, staggered, tube lights on short brackets
    for (const [k, z] of [[1, -20], [-1, -7], [1, 7], [-1, 20]]) {
      const y = kerb(z);
      b.cyl(0.13, 6.2, tint(P.concrete, 0.03), { at: [k * (rx - 0.3), y, z], rTop: 0.08, segs: 7 });
      b.beam([k * (rx - 0.3), y + 6.1, z], [k * (rx - 1.7), y + 6.45, z], 0.06, 0.06, P.steel);
      b.box(1.1, 0.09, 0.18, P.aluminium, { at: [k * (rx - 1.9), y + 6.42, z] });
      b.box(0.95, 0.04, 0.1, P.windowLit, { at: [k * (rx - 1.9), y + 6.38, z], jitter: false });
      b.light([k * 2.0, f(z) + 0.02, z], 3.6, 0xe6f0ff);
    }

    // traffic keeps left
    const slope = 2.3 / 25.5;
    lorry(b, [-1.75, f(-3), -3.4], Math.PI, 0);
    b.group({ at: [1.75, f(-15.5), -15.5], rot: [-slope, 0, 0] }, () => car(b, 'sixties', P.cream, [0, 0, 0], 0));
    b.group({ at: [2.2, f(9), 9], rot: [slope * 0.9, 0, 0] }, () => cycleRickshaw(b, [0, 0, 0], 0));
    b.group({ at: [-2.0, f(17.5), 17.5], rot: [slope, 0, 0] }, () => bullockCart(b, [0, 0, 0], Math.PI, { load: P.thatch }));
    person(b, [4.0, kerb(3), 3], 0, { top: P.limewash });
    person(b, [-4.0, kerb(-11), -11], Math.PI, { cloth: P.distemperPink, top: P.distemperPink, head: P.distemperPink });
    person(b, [-4.0, kerb(13), 13], 0, { top: P.limewash, head: P.black });

    boat(b, [7.0, WATER, -3], 0.15, { L: 7.2, W: 1.8, color: mix(P.sugiBoard, P.bark, 0.3), n: 7 });
    person(b, [7.0, WATER + 0.3, -5.7], 0, { pole: 2 });
    for (const [x, z] of [[-7, -6], [-6.8, 5], [7, 9], [6.6, -14]]) ripple(b, x, z, 1.6, 0.12);
    for (const [x, z] of [[-7.8, -23.2], [7.6, 23.2], [7.4, -23.3], [-7.2, 23.3]]) reeds(b, x, z);
    for (const [x, z] of [[-7.6, 28.2], [7.6, -28.2]]) b.tree(1.8, { kind: 'bush', at: [x, 0, z], color: mix(P.leaf, P.olive, 0.4) });

    // last, the additions of 2000
    if (b.since(2000)) {
      b.sym((k) => {
        const x = k * (ROAD / 2 + 0.22);
        const p: number[] = [];
        for (const z of steps(20, -28, 28)) boxSoup(p, x - 0.05, x + 0.05, kerb(z), kerb(z) + 0.72, z - 0.06, z + 0.06, false);
        soup(b, p, P.steel);
        band(b, x - k * 0.09, 0.06, -28.3, 28.3, (z) => kerb(z) + 0.42, (z) => kerb(z) + 0.7, P.giSheet, 16, false);
        band(b, x - k * 0.13, 0.04, -28.3, 28.3, (z) => kerb(z) + 0.53, (z) => kerb(z) + 0.59, tint(P.giSheet, -0.08), 16, false);
      });
      // the main, in straight lengths, dipping into the ground at each end
      const px = W / 2 + 0.55;
      const y = (z: number) => f(z) - 0.42;
      const jz = [-25.2, -17, -9, 0, 9, 17, 25.2];
      for (let i = 0; i < jz.length - 1; i++) pipe(b, [px, y(jz[i]), jz[i]], [px, y(jz[i + 1]), jz[i + 1]]);
      for (const s of [-1, 1]) pipe(b, [px, y(25.2), s * 25.2], [px, -1.1, s * 26.6]);
      for (const z of steps(11, -23.5, 23.5)) b.box(1.0, 0.08, 0.1, P.steel, { at: [W / 2 + 0.4, y(z) - 0.27, z], jitter: false });
    }
  },
};

/** An octagonal pipe between two points in a plane of constant x. */
function pipe(b: Builder, p: Vec3, q: Vec3): void {
  const c = mix(P.giSheetRust, P.giSheet, 0.6);
  b.beam(p, q, 0.36, 0.16, c, { jitter: false });
  b.beam(p, q, 0.16, 0.36, c, { jitter: false });
  b.beam(p, q, 0.28, 0.28, c, { jitter: false });
}
