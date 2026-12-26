import { P, car, lamp, mix, nileBoat, tint, type BuildingDef, type Builder } from '@ah/kit';
import { DOWN, FOOT, UP, WATER, awning, boxSoup, crop, donkeys, farPalms, hull, path, person, quad, reeds, ripple, rope, shore, skiff, soup } from './shared';

const silt = mix(P.nileMud, P.desertSand, 0.36);
const T = 0.6;
/** Edge of the quay. */
const Z = -52.6;

/** A cruise boat of four decks, 29 m long and 7 m wide, bow to local +Z. `rich` draws rails, a pool and a lit saloon. */
function cruiseBoat(b: Builder, z: number, trim: number, rich: boolean, dark: boolean): void {
  b.group({ at: [0, WATER, z], rotY: UP }, () => {
    const w = P.cladWhite;
    const L = 28.8;
    b.extrude([[-L / 2 + 0.3, -0.5], [L / 2 - 2.6, -0.5], [L / 2, 1.5], [-L / 2, 1.5]], 6.7, w, { rotY: -Math.PI / 2 });
    b.sym((k) => b.box(0.06, 0.32, L - 3.2, trim, { at: [k * 3.36, 0.55, -1.2], jitter: false }));
    const H = 2.35;
    const pane: number[] = [];
    const slab: number[] = [];
    const rail: number[] = [];
    // three cabin decks, each a little shorter forward, and the sun deck on top
    for (let d = 0; d < 3; d++) {
      const y = 1.0 + d * H;
      const [z0, z1] = [-L / 2 + 0.5, L / 2 - 3.4 - d * 0.7];
      b.box(6.3, H - 0.16, z1 - z0, w, { at: [0, y + 0.16, (z0 + z1) / 2] });
      boxSoup(slab, -3.5, 3.5, y + H - 0.18, y + H + 0.02, z0 - 0.35, z1 + 1.1, true);
      const n = 9;
      const p = (z1 - z0) / n;
      for (let i = 0; i < n; i++) for (const k of [-1, 1]) {
        const [a, c, x, lo, hi] = [z0 + p * (i + 0.16), z0 + p * (i + 0.84), k * 3.19, y + (d ? 0.4 : 0.85), y + H - 0.45];
        if (k > 0) quad(pane, [x, lo, c], [x, lo, a], [x, hi, a], [x, hi, c]);
        else quad(pane, [x, lo, a], [x, lo, c], [x, hi, c], [x, hi, a]);
      }
      const f = z1 + 0.03;
      quad(pane, [-2.7, y + 0.75, f], [2.7, y + 0.75, f], [2.7, y + H - 0.45, f], [-2.7, y + H - 0.45, f]);
      quad(pane, [1.6, y + 0.75, z0 - 0.03], [-1.6, y + 0.75, z0 - 0.03], [-1.6, y + H - 0.45, z0 - 0.03], [1.6, y + H - 0.45, z0 - 0.03]);
    }
    soup(b, slab, tint(w, 0.02));
    soup(b, pane, dark ? tint(P.glassDark, -0.03) : P.windowDark, { glow: dark ? false : undefined });
    // sun deck: bridge, awning, funnel
    const y = 1.0 + 3 * H + 0.02;
    b.box(4.4, 2.0, 2.4, w, { at: [0, y, 7.8] });
    b.panel(3.9, 0.8, P.windowDark, { at: [0, y + 0.85, 9.0], facing: '+z', glow: false });
    b.box(5.0, 0.12, 3.2, trim, { at: [0, y + 2.0, 7.9] });
    b.box(1.5, 1.9, 1.8, trim, { at: [0, y, -11.4] });
    for (const kz of [-9, -5.4, -1.8]) b.sym((k) => b.box(0.09, 2.2, 0.09, w, { at: [k * 2.9, y, kz], jitter: false }));
    if (!dark) b.box(6.2, 0.1, 8.0, P.linenSail, { at: [0, y + 2.2, -5.4] });
    for (const x of [-3.42, 3.42]) {
      boxSoup(rail, x - 0.03, x + 0.03, y + 0.95, y + 1.02, -13.9, 9.4, true);
      boxSoup(rail, x - 0.03, x + 0.03, y + 0.45, y + 0.5, -13.9, 9.4, true);
      for (let i = 0; i < 8; i++) boxSoup(rail, x - 0.04, x + 0.04, y, y + 1.0, -13.9 + i * 3.32, -13.82 + i * 3.32);
    }
    soup(b, rail, P.steel);
    if (rich) {
      b.box(3.4, 0.45, 3.4, P.hajjBlue, { at: [0, y, 2.6] });
      b.box(3.0, 0.03, 3.0, mix(P.water, P.white, 0.25), { at: [0, y + 0.45, 2.6], jitter: false });
      for (let i = 0; i < 4; i++) b.sym((k) => b.box(0.6, 0.3, 1.6, P.white, { at: [k * 2.4, y, -7.8 + i * 1.7], jitter: false }));
      b.sym((k) => { for (const kz of [0.8, 4.6]) b.cone(1.0, 0.5, trim, { at: [k * 2.3, y + 1.9, kz], segs: 7 }); });
      b.sym((k) => { for (const kz of [0.8, 4.6]) b.cyl(0.04, 2.0, P.white, { at: [k * 2.3, y, kz], segs: 4 }); });
      person(b, [1.2, y, 5.6], 0.6, { cloth: P.cream, head: P.oak });
      person(b, [-1.8, y, -0.4], 2, { cloth: P.cladRed, head: P.oakDark });
    }
    // the way through at the middle of the lowest deck, both sides
    b.sym((k) => b.panel(1.5, 1.95, dark ? P.cladGrey : P.oak, { at: [k * 3.18, 1.16, 1.33], facing: k > 0 ? '+x' : '-x', depth: 0.08 }));
  });
  if (!dark) b.light([0, WATER + 1.2, z], 6, 0xffe2b0);
}

/** A tour coach, 11 m long, nose to local +Z. */
function coach(b: Builder, x: number, z: number, rotY: number, trim: number): void {
  b.group({ at: [x, 0, z], rotY }, () => {
    b.box(2.5, 2.75, 10.8, P.white, { at: [0, 0.42, 0] });
    b.sym((k) => b.panel(10.0, 1.05, P.glassDark, { at: [k * 1.25, 1.75, -0.1], facing: k > 0 ? '+x' : '-x', glow: false, depth: 0.03 }));
    b.sym((k) => b.panel(10.4, 0.42, trim, { at: [k * 1.25, 0.85, 0], facing: k > 0 ? '+x' : '-x', depth: 0.03 }));
    b.panel(2.2, 1.5, P.glassDark, { at: [0, 1.4, 5.4], facing: '+z', glow: false });
    b.panel(2.0, 0.8, P.glassDark, { at: [0, 1.9, -5.4], facing: '-z', glow: false });
    for (const kz of [-3.4, 3.3]) b.sym((k) => b.log(0.46, 0.3, P.black, { at: [k * 1.12, 0, kz], segs: 8 }));
  });
}

export const cruiseDock: BuildingDef = {
  id: 'cruise-dock',
  name: 'Cruise-boat dock',
  style: 'Late twentieth-century concrete',
  date: 'about 1985',
  summary:
    'Freight has gone to the road and the railway, and the landing works for visitors. A concrete quay with steps and lamps stands over the old bank, with a floating stage that rises and falls as the engineers at Aswan let water through. ' +
    'White boats of four decks, floating hotels, tie up side by side: there is less quay than there are boats, so passengers walk through the hall of one to reach the next. ' +
    'They stop here for the temple of Dendera, on the run to or from Luxor. ' +
    'Long voyages from Cairo stopped in the 1990s, when armed attacks made the valley unsafe, and came back from about 2012. ' +
    'Villagers cross as before, on a motor ferry. The model’s boats are some 29 m long; real ones are often more than twice that.',
  materials: ['reinforced concrete', 'steel hulls, painted', 'sheet glass', 'asphalt'],
  modelledOn: 'Generic; the docks of Qena and Luxor and the boats of the 1980s, shortened to fit',
  lookFor: [
    { label: 'Four-deck cruise boat', note: 'Flat-bottomed, square and full of windows: a hotel on a steel raft with three decks of cabins below a sun deck, and a small pool on top.', at: [0, 6.6, -40.6] },
    { label: 'Boats side by side', note: 'The doors amidships line up, so that people from the outer boats go ashore through the inner ones.', at: [13.4, 6.0, -33.0] },
    { label: 'Floating stage', note: 'A steel pontoon joined to the quay by a hinged gangway. With the High Dam the river changes by a metre or two in a year, not by seven.', at: [-5.6, 0.1, -49.8] },
    { label: 'Sand barge', note: 'The last heavy freight on this reach: sand and stone for concrete, carried so low that the deck is almost awash.', at: [2, 0.4, 24] },
    { label: 'Second ramp', note: 'On the far bank the motor ferry drops its flap on a strip of concrete, where pickup trucks wait beside the cane.', at: [2.2, 0.2, 56] },
  ],
  revisions: [
    { year: 2015, note: 'By 2015 half the boats are laid up. After the revolution of 2011 few visitors came for some years. The lamps on the quay now have solar panels.' },
  ],
  build(b) {
    // only the kiosk and the coaches stop a walker
    b.collider(3.6, 2.4, { at: [8.8, 0, -60.4] });
    b.collider(10.8, 2.5, { at: [5.6, 0, -72.6] });
    const quiet = b.since(2015);
    if (!quiet) b.collider(10.8, 2.5, { at: [-7.2, 0, -70.2] });

    // the quay, with a flight of steps let into its face at each end
    const c = P.concrete;
    b.box(16, T - FOOT, 6.4, c, { at: [0, FOOT, Z - 3.2] });
    b.sym((k) => b.box(1.2, T - FOOT, 6.4, c, { at: [k * 13.4, FOOT, Z - 3.2] }));
    b.sym((k) => {
      b.box(4.9, T - FOOT, 3.0, c, { at: [k * 10.4, FOOT, Z - 4.9] });
      for (let i = 0; i < 8; i++) b.box(4.8, T - (i + 1) * 0.25 - FOOT, 0.44, tint(c, i % 2 ? 0.03 : -0.01), { at: [k * 10.4, FOOT, Z - 3.2 + i * 0.42], jitter: false });
    });
    b.box(28, T + 0.02, 3.4, tint(c, -0.02), { at: [0, 0, Z - 8.0], jitter: false });
    b.shed(28, 4.0, T, P.asphalt, { at: [0, 0, Z - 11.7], high: '+z', jitter: false });
    b.box(28, 0.08, 9.6, P.asphalt, { at: [0, 0, -70.1], jitter: false });
    b.box(16.1, 0.16, 0.5, P.concreteWhite, { at: [0, T, Z - 0.28] });
    b.deck(28, 7, T, { at: [0, 0, Z - 6.4] });
    b.deck(16, 6.4, T, { at: [0, 0, Z - 3.2] });
    for (const x of [-6.8, -2.4, 2.4, 6.8]) b.cyl(0.17, 0.45, P.castIron, { at: [x, T + 0.1, Z - 0.7], rTop: 0.24, segs: 7 });
    for (const x of [-7, -3.5, 0, 3.5, 7]) b.box(0.3, 1.4, 0.2, P.black, { at: [x, -1.2, Z + 0.08], jitter: false });

    // lamps: tall steel columns, later with their own panels
    for (const x of [-13.4, 0, 13.4]) {
      lamp(b, 'modern', [x, T, Z - 5.6], 0);
      if (quiet) b.box(1.1, 0.06, 0.8, P.solar, { at: [x, T + 7.75, Z - 5.8], rot: [-0.45, 0, 0], jitter: false });
      if (quiet) b.box(0.4, 0.5, 0.3, P.cladGrey, { at: [x, T + 6.4, Z - 5.8], jitter: false });
    }

    // the floating stage and its gangway
    b.box(18, 1.0, 3.0, P.cladBlue, { at: [-1, WATER - 0.35, -49.8] });
    b.box(18, 0.06, 3.0, P.steel, { at: [-1, WATER + 0.65, -49.8], jitter: false });
    b.beam([-5.6, WATER + 0.75, -50.2], [-5.6, T + 0.12, -53.4], 1.7, 0.1, P.steel);
    b.sym((k) => b.beam([-5.6 + k * 0.8, WATER + 1.7, -50.2], [-5.6 + k * 0.8, T + 1.05, -53.4], 0.06, 0.06, P.white));
    b.beam([-1.33, WATER + 0.75, -48.6], [-1.33, WATER + 1.2, -47.3], 1.4, 0.08, P.oak);
    for (const x of [-9.4, 7.4]) b.cyl(0.18, 4.6, P.steel, { at: [x, FOOT, -51.6], segs: 7 });

    // three boats side by side; in the lean years one has gone and one lies dark
    cruiseBoat(b, -43.9, P.cladBlue, true, false);
    cruiseBoat(b, -36.5, P.khedivalOchre, false, quiet);
    if (!quiet) cruiseBoat(b, -29.1, P.cladGreen, false, false);
    rope(b, [-12.6, 0.2, -47.2], [-13.2, T + 0.3, Z - 0.6], 0.15);
    rope(b, [12.8, 0.2, -47.2], [13.2, T + 0.3, Z - 0.6], 0.15);

    // on land: coaches, a ticket and drinks kiosk, a carriage-driver's shade, a few people
    if (!quiet) coach(b, -7.2, -70.2, Math.PI / 2, P.cladRed);
    coach(b, 5.6, -72.6, Math.PI / 2, P.cladBlue);
    car(b, 'sixties', P.black, [9.6, 0.08, -68.0], Math.PI / 2);
    b.group({ at: [8.8, T, -60.4] }, () => {
      b.box(3.6, 2.6, 2.4, P.cladYellow);
      b.box(4.4, 0.2, 3.2, P.concreteWhite, { at: [0, 2.6, 0.2] });
      b.panel(2.6, 1.1, P.windowDark, { at: [0, 1.1, 1.2], facing: '+z' });
      b.box(2.9, 0.1, 0.5, P.aluminium, { at: [0, 1.0, 1.4] });
      b.panel(0.8, 2.0, P.cladBlue, { at: [0, 0.02, -1.2], facing: '-z' });
      b.light([0, 0.02, 2.0], 3, 0xffe8c0);
    });
    if (!quiet) awning(b, [-9.6, T, -60.6], 5.0, 2.6, 2.4, P.cladRed, P.white);
    for (const [x, y, z, r, k] of [[-5.6, T, -55.0, Math.PI, P.cream], [-4.2, T, -57.0, 2.6, P.cladRed], [2.6, T, -56.4, 0.5, P.hajjBlue], [7.6, T, -58.0, Math.PI, P.linenSail], [-3.0, 0.08, -67.6, 0, P.cream]] as const) {
      if (quiet && k === P.cream) continue;
      person(b, [x, y, z], r, { cloth: k, head: k === P.linenSail || k === P.hajjBlue ? P.gypsumWhite : P.oakDark });
    }

    // the river: motor ferry, sand barge, a felucca
    b.group({ at: [1.5, WATER, 4], rotY: 0.08 }, () => {
      b.extrude([[-7.4, 0.9], [-6.2, -0.4], [6.2, -0.4], [7.4, 0.9]], 5.6, P.cladGreen, { rotY: -Math.PI / 2 });
      b.box(5.4, 0.06, 13.6, P.steel, { at: [0, 0.9, 0], jitter: false });
      b.sym((k) => {
        b.box(0.12, 0.75, 11.6, P.white, { at: [k * 2.72, 0.92, 0] });
        b.beam([0, 0.95, k * 7.0], [0, 2.4, k * 8.6], 4.2, 0.12, P.steel);
      });
      for (const kx of [1.4, 2.5]) for (const kz of [-1, 1]) b.box(0.12, 2.3, 0.12, P.white, { at: [kx, 0.92, kz], jitter: false });
      b.box(1.6, 1.9, 2.2, P.white, { at: [1.95, 3.2, 0] });
      b.box(1.9, 0.1, 2.6, P.cladGreen, { at: [1.95, 5.1, 0] });
      b.sym((k) => b.panel(1.2, 0.8, P.windowDark, { at: [1.95, 4.0, k * 1.1], facing: k > 0 ? '+z' : '-z' }));
      b.panel(1.7, 0.8, P.windowDark, { at: [1.15, 4.0, 0], facing: '-x' });
      car(b, 'modern', P.white, [-1.2, 0.96, 3.2], 0);
      // a pickup with cane
      b.box(1.7, 0.6, 4.4, P.cladRed, { at: [-1.2, 1.35, -2.8] });
      b.box(1.6, 0.75, 1.4, P.cladRed, { at: [-1.2, 1.95, -1.6] });
      b.box(1.6, 1.1, 2.4, P.caneGreen, { at: [-1.2, 1.95, -3.8] });
      for (const kz of [-1.4, -4.2]) b.sym((k) => b.log(0.34, 0.24, P.black, { at: [-1.2 + k * 0.76, 0.95, kz], segs: 7 }));
      for (const [px, pz, k] of [[0.7, 4.4, P.black], [1.3, -3.6, P.hajjBlue], [0.6, -4.6, P.black]]) person(b, [px, 0.96, pz], 0, { cloth: k, head: k === P.black ? P.black : P.gypsumWhite });
    });
    hull(b, [1.5, WATER, 24], DOWN, { L: 25, W: 5.4, side: 0.5, bow: 0.8, stern: 0.35, curl: 5, tipBow: 0.55, tipStern: 0.8, color: P.cladGrey, deck: P.steel, strake: P.cladRed }, (y) => {
      for (const [z, h] of [[5.4, 1.6], [0.6, 1.9], [-4.0, 1.5]]) b.cone(2.4, h, P.sand, { at: [0, y - 0.1, z], segs: 8 });
      b.box(3.0, 2.1, 2.8, P.white, { at: [0, y, -9.0] });
      b.box(3.4, 0.12, 3.2, P.cladRed, { at: [0, y + 2.1, -9.0] });
      b.panel(2.2, 0.8, P.windowDark, { at: [0, y + 1.0, -7.6], facing: '+z' });
      b.sym((k) => b.panel(1.6, 0.8, P.windowDark, { at: [k * 1.5, y + 1.0, -9.0], facing: k > 0 ? '+x' : '-x' }));
    });
    nileBoat(b, 'lateen', [6, WATER, 40], DOWN, { len: 9, sail: false });
    skiff(b, [-9, WATER, -14], UP + 0.3, 4.4);

    // the far bank: a ramp, waiting people, cane, a lamp
    shore(b, { s: 1, land: 61, toe: 47, x0: -13, x1: 14, color: tint(silt, 0.02), seed: 5 });
    path(b, 2.2, 4.4, 56.4, 75, P.asphalt);
    const r: number[] = [];
    // it lies on the mud, and breaks where the bank does
    const slab = [[57.4, 0.12], [54.8, 0.2], [48.9, -0.88], [46.4, -1.75]];
    for (let i = 0; i < 3; i++) {
      const [[z0, y0], [z1, y1]] = [slab[i], slab[i + 1]];
      quad(r, [0, y0, z0], [4.4, y0, z0], [4.4, y1, z1], [0, y1, z1]);
      for (const x of [0, 4.4]) quad(r, [x, y0, z0], [x, y1, z1], [x, FOOT, z1], [x, FOOT, z0]);
    }
    quad(r, [0, FOOT, 46.4], [4.4, FOOT, 46.4], [4.4, -1.75, 46.4], [0, -1.75, 46.4]);
    quad(r, [0, 0, 57.4], [4.4, 0, 57.4], [4.4, 0.12, 57.4], [0, 0.12, 57.4]);
    soup(b, r, P.concrete);
    lamp(b, 'modern', [5.4, 0, 59.4], Math.PI);
    if (quiet) b.box(1.1, 0.06, 0.8, P.solar, { at: [5.4, 7.75, 59.6], rot: [-0.45, 0, 0], jitter: false });
    car(b, 'modern', P.cladBlue, [1.4, 0.08, 63.4], Math.PI);
    donkeys(b, [3.4, 0.08, 66.6], Math.PI, 1, P.caneGreen);
    person(b, [-0.8, 0.05, 60.0], Math.PI, { cloth: P.black, head: P.black, load: P.linenSail });
    person(b, [-1.7, 0.05, 60.6], Math.PI, { cloth: P.hajjBlue, head: P.gypsumWhite });
    crop(b, -7.8, -0.6, 64.5, 74.4, P.caneGreen, 1.8);
    crop(b, 6.0, 11.4, 65.5, 74.4, P.berseemGreen, 0.4);
    farPalms(b);
    for (const [x, z] of [[13.4, 50.2], [-12.6, 50.4], [-10.6, 48.6]]) reeds(b, x, z, 8);
    for (const [x, z] of [[-8, -6], [8, -14], [-9, 14], [-4, 36]]) ripple(b, x, z, 2.6);
  },
};
