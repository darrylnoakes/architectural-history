import { P, bays, mix, spread, tint, type Builder, type BuildingDef } from '@ah/kit';
import { CANAL, bench, boat, canalStrip, jar, lantern, plaque, strips, strokes, table, willow, wineFlag } from './shared';

/*
 * A Song wine tower (jiulou), rebuilt after 1130: a two-storey tower of five bays on the street (+Z)
 * with a pent eave over the ground floor and a balcony with a lattice railing round the upper floor;
 * in front of its door the festive gateway (caimen huanmen) of poles lashed together and hung with
 * coloured silk and lanterns, and red-and-green barriers (chazi) along the street. Behind the tower a
 * covered corridor crosses a small court to a range of private rooms (gezi) on the canal.
 */

const ZF = 7.0; // the street front of the tower (column line)
const ZB = 0.6; // its back
const BASE = 0.45;
const G1 = 3.6; // ground-floor columns
const Y1 = BASE + G1; // first floor
const SKIRT = 3.7; // eave edge of the pent roof over the ground floor
const BAL = 4.6; // the balcony floor
const G2 = 3.05; // upper storey
const Y2 = BAL + G2; // where the main roof starts
const BALD = 1.0; // how far the balcony stands out
const RZ0 = -6.2; // the range of private rooms at the back
const RZ1 = -2.7;
const SONG = { sag: 0.3, upturn: 0.9, sweep: 0.6, reach: 0.15, ridgeColor: P.greyTileLight };

/** The festive gateway of lashed poles in front of the door, its posts at x = ±w/2 and z = z0, z1. */
function huanmen(b: Builder, w: number, z0: number, z1: number, h: number, peak: number, wood: number, silks: number[], gauze: number): void {
  const xs = [-w / 2, w / 2];
  const zs = [z0, z1];
  const pole = (p0: [number, number, number], p1: [number, number, number], r = 0.07) => b.beam(p0, p1, r, r, wood);
  for (const x of xs) for (const z of zs) b.cyl(0.09, h + 0.3, wood, { at: [x, 0, z], rTop: 0.06, segs: 5 });
  const levels = [2.75, 4.8, 6.6, h];
  for (const y of levels) {
    for (const z of zs) pole([-w / 2 - 0.25, y, z], [w / 2 + 0.25, y, z]);
    for (const x of xs) pole([x, y, z0 - 0.2], [x, y, z1 + 0.2]);
  }
  // the upper part braced in crossing poles on the front and the sides
  for (let k = 1; k < levels.length - 1; k++) {
    const ya = levels[k];
    const yb = levels[k + 1];
    for (let i = 0; i < 2; i++) {
      const xa = -w / 2 + (i * w) / 2;
      const xb = xa + w / 2;
      pole([xa, ya, z1 + 0.05], [xb, yb, z1 + 0.05], 0.05);
      pole([xb, ya, z1 + 0.05], [xa, yb, z1 + 0.05], 0.05);
    }
    for (const x of xs) {
      pole([x + 0.05 * Math.sign(x), ya, z0], [x + 0.05 * Math.sign(x), yb, z1], 0.05);
      pole([x + 0.05 * Math.sign(x), ya, z1], [x + 0.05 * Math.sign(x), yb, z0], 0.05);
    }
  }
  // the crown: a gable of poles on the front and back, a ridge pole, tall spikes and two pennants
  for (const z of zs) {
    pole([-w / 2 - 0.4, h - 0.3, z], [0, peak, z]);
    pole([w / 2 + 0.4, h - 0.3, z], [0, peak, z]);
    pole([-w / 4, h, z], [-w / 8, peak - 0.45, z], 0.05);
    pole([w / 4, h, z], [w / 8, peak - 0.45, z], 0.05);
  }
  pole([0, peak, z0 - 0.3], [0, peak, z1 + 0.3]);
  b.sym((s) => {
    pole([s * (w / 2), h, z1], [s * (w / 2 + 0.9), h + 1.4, z1 + 0.3], 0.05);
    pole([s * (w / 2), levels[2], z1], [s * (w / 2 + 0.7), levels[2] + 1.0, z1 + 0.3], 0.05);
  });
  b.cyl(0.05, 1.3, wood, { at: [0, peak, z1 + 0.25], segs: 4 });
  b.loose(() => { b.box(0.03, 0.4, 0.7, silks[0], { at: [0, peak + 0.85, z1 + 0.62] }); });
  // swags of silk across the front and the sides at each level, in turn red, green, yellow and blue
  let c = 0;
  b.loose(() => {
    for (const y of levels.slice(0, 3)) {
      const sag = 0.45;
      const m = 2;
      for (let i = 0; i < m; i++) {
        const xa = -w / 2 + (i * w) / m;
        const xb = xa + w / m;
        const col = silks[c++ % silks.length];
        b.beam([xa, y - 0.05, z1 + 0.1], [(xa + xb) / 2, y - sag, z1 + 0.12], 0.03, 0.32, col, { jitter: false });
        b.beam([(xa + xb) / 2, y - sag, z1 + 0.12], [xb, y - 0.05, z1 + 0.1], 0.03, 0.32, col, { jitter: false });
      }
      for (const x of xs) {
        const col = silks[c++ % silks.length];
        b.beam([x + 0.1 * Math.sign(x), y - 0.05, z0], [x + 0.12 * Math.sign(x), y - sag * 0.6, (z0 + z1) / 2], 0.03, 0.3, col, { jitter: false });
        b.beam([x + 0.12 * Math.sign(x), y - sag * 0.6, (z0 + z1) / 2], [x + 0.1 * Math.sign(x), y - 0.05, z1], 0.03, 0.3, col, { jitter: false });
      }
    }
  });
  // long streamers of silk hanging down the front posts
  b.loose(() => {
    b.sym((s) => {
      b.box(0.45, h - 3.0, 0.03, silks[s > 0 ? 1 : 0], { at: [s * (w / 2 + 0.3), 3.0, z1 + 0.12] });
      b.box(0.3, h - 3.6, 0.03, silks[s > 0 ? 2 : 3], { at: [s * (w / 2 - 0.25), 3.6, z1 + 0.14] });
    });
  });
  // gardenia lanterns of red gauze: a pair low by the door, a pair higher up, one under the crown
  const gard = (x: number, y: number, z: number, r: number, light: boolean) => {
    return b.loose(() => {
      b.box(0.02, 0.3, 0.02, P.lacquerBlack, { at: [x, y - 0.3, z] });
      b.lathe([[0.02, 0], [r * 0.9, r * 0.35], [r, r * 1.0], [r * 0.8, r * 1.7], [0.02, r * 2.0]], gauze, { at: [x, y - 0.3 - r * 2.0, z], segs: 6, glow: true });
      b.cyl(0.03, 0.14, P.gold, { at: [x, y - 0.3 - r * 2.0 - 0.14, z], segs: 4 });
      if (light) b.light([x, 0, z], 2.8, 0xffa060);
    });
  };
  b.sym((s) => gard(s * (w / 2 - 0.55), levels[0] - 0.05, z1, 0.26, true));
  b.sym((s) => gard(s * (w / 2 - 0.4), levels[1] - 0.05, z1 + 0.05, 0.2, false));
  gard(0, levels[2] - 0.1, z1 + 0.05, 0.22, false);
}

/** A red-and-green barrier (chazi) set out along the street: two crossed-leg trestles and three rails. */
function chazi(b: Builder, x: number, z: number, len: number, red: number, green: number): void {
  b.group({ at: [x, 0, z] }, () => {
    for (const s of [-1, 1]) {
      b.beam([s * (len / 2 - 0.1), 0, -0.3], [s * (len / 2 - 0.1), 1.0, 0.3], 0.07, 0.07, red);
      b.beam([s * (len / 2 - 0.1), 0, 0.3], [s * (len / 2 - 0.1), 1.0, -0.3], 0.07, 0.07, red);
    }
    b.box(len + 0.2, 0.09, 0.09, red, { at: [0, 0.98, 0] });
    b.box(len, 0.07, 0.07, green, { at: [0, 0.66, 0] });
    b.box(len, 0.07, 0.07, green, { at: [0, 0.36, 0] });
    for (const x of spread(5, -len / 2, len / 2)) b.box(0.05, 0.62, 0.05, x > 0 ? green : red, { at: [x, 0.36, 0], jitter: false });
  });
}

/** A plain balcony railing along X from x0 to x1 at floor height y, line z: posts, rails and a band of upright bars. */
function railing(b: Builder, x0: number, x1: number, y: number, z: number, wood: number, along: 'x' | 'z' = 'x'): void {
  const len = Math.abs(x1 - x0);
  const c = (x0 + x1) / 2;
  b.group({ at: along === 'x' ? [c, y, z] : [z, y, c], rotY: along === 'x' ? 0 : Math.PI / 2 }, () => {
    b.box(len, 0.09, 0.12, wood, { at: [0, 0.92, 0] });
    b.box(len, 0.07, 0.09, wood, { at: [0, 0.55, 0] });
    b.box(len, 0.12, 0.1, wood, { at: [0, 0, 0] });
    const n = Math.max(2, Math.round(len / 1.8));
    for (let i = 0; i <= n; i++) b.box(0.1, 1.0, 0.1, wood, { at: [-len / 2 + (len * i) / n, 0, 0], jitter: false });
    // the lower band of short bars (flat strips merged into one piece, cheap)
    strips(b, -len / 2, len / 2, 0.12, 0.55, 0, Math.round(len / 0.22), 0.04, tint(wood, 0.06));
  });
}

export const wineTower: BuildingDef = {
  id: 'wine-tower',
  name: 'Song wine tower (jiulou)',
  style: 'Southern Song',
  date: 'c. 1140',
  summary:
    'In the Song the great wine houses were the showiest buildings of a commercial street. The licensed “principal shops” (zhengdian) brewed under government licence and supplied the smaller taverns: Meng Yuanlao counted seventy-two in Kaifeng, and Wu Zimu’s Mengliang lu (1274) describes those of Hangzhou, with painted gateways, red-and-green barriers and lanterns of red gauze at the door, a main corridor and small private rooms (gezi) on either side. ' +
    'Every wine house of the capital, Meng Yuanlao says, had a festive gateway (cailou huanmen) bound up at its door: a frame of poles lashed together and hung with coloured silk and lanterns, sometimes as high as the building behind it. ' +
    'This one is rebuilt after the Jin army burnt the city in 1130: a two-storey tower with a pent eave and a balcony, a steeper roof than the Tang with corners swept well up, and lattice in place of barred windows. Nothing of the kind survives; the model follows the Qingming scroll, which shows Kaifeng in the early twelfth century (not Jiangnan), and the written accounts.',
  materials: ['China fir', 'lime plaster', 'grey clay tiles', 'Wukang stone', 'bamboo poles', 'silk and gauze'],
  lookFor: [
    { label: 'Festive gateway (cailou huanmen)', note: 'Poles lashed into a tall frame in front of the door and hung with silk swags, streamers and lanterns: the sign of a great wine house, put up anew for festivals.', at: [0, 7.6, 9.4] },
    { label: 'Gardenia lanterns', note: 'Lanterns of red gauze shaped like the fruit of the gardenia hung at the doors of wine houses; the Mengliang lu speaks of them at the door of a Hangzhou wine shop.', at: [1.65, 1.9, 9.6] },
    { label: 'Balcony (pingzuo)', note: 'A gallery round the upper floor, where drinkers sat above the street behind a railing.', at: [-6.0, BAL + 1.1, ZF + BALD] },
    { label: 'Pent eave and upswept roof', note: 'A skirt of tiles round the ground floor and a hip-and-gable roof whose corners sweep up much more than the Tang roofs did.', at: [-9.4, 8.6, ZF + 1.6] },
    { label: 'Red-and-green barriers (chazi)', note: 'Painted trestles set out along the street before the door, as the accounts of Kaifeng and Hangzhou wine houses describe.', at: [-5.0, 1.2, 9.9] },
    { label: 'Private rooms (gezi)', note: 'A range of small rooms behind the tower, reached by a covered corridor, for parties who wanted to drink apart.', at: [-5.0, 2.4, RZ1 + 0.2] },
  ],
  modelledOn:
    'The wine house of the Sun Yang family with its festive gateway in the Qingming scroll (Kaifeng, early twelfth century; not Jiangnan); the accounts of Kaifeng in Meng Yuanlao’s Dongjing menghua lu (1147) and of Hangzhou in Wu Zimu’s Mengliang lu (1274). A typical wine house, not a particular one',
  influences: ['pingjiang-map'],
  build(b) {
    canalStrip(b, P.wukangStone);

    const wood = b.pick([P.tungOilWood, tint(P.tungOilWood, -0.05)]);
    const dark = P.lacquerBrown;
    const plaster = b.pick([P.whitewash, P.whitewashAged]);
    const tile = P.greyTile;
    const red = mix(P.lacquerRed, P.postRed, 0.4);
    const green = P.glazeGreen;
    const silks = [P.postRed, P.glazeGreen, P.glazeYellow, P.doorBlue];
    const gauze = mix(P.postRed, P.windowLit, 0.25);

    const xs = bays([3.2, 3.6, 4.4, 3.6, 3.2]);
    const W = xs[5] - xs[0];
    const D = ZF - ZB;
    const zc = (ZF + ZB) / 2;

    // ---- platform of Wukang stone, steps up to the middle bay
    b.terrace(W + 1.0, D + 1.0, BASE, P.wukangStone, { at: [0, 0, zc], stairs: [{ side: '+z', w: 4.0 }], top: tint(P.wukangStone, 0.08) });

    // ---- ground floor: columns, the head beam, walls at the ends and back
    for (const x of xs) {
      b.cyl(0.17, G1, wood, { at: [x, BASE, ZF], segs: 8 });
      b.cyl(0.17, G1 + G2 + 0.6, wood, { at: [x, BASE, ZB], segs: 6 });
    }
    b.sym((s) => b.cyl(0.17, G1 + G2 + 0.6, wood, { at: [s * xs[5], BASE, zc], segs: 6 }));
    b.box(W + 0.3, 0.32, 0.28, wood, { at: [0, Y1 - 0.32, ZF] });
    b.box(W, G1 - 0.32, 0.22, plaster, { at: [0, BASE, ZB] });
    b.sym((s) => b.box(0.22, G1 - 0.32, D, plaster, { at: [s * xs[5], BASE, zc] }));
    // the front: the middle bay open under a curtain valance, lattice doors in the next bays, plaster and a window at the ends
    b.loose(() => { b.box(xs[3] - xs[2] - 0.3, 0.45, 0.04, red, { at: [0, Y1 - 0.8, ZF + 0.18] }); });
    b.loose(() => { b.box(xs[3] - xs[2] - 0.3, 0.12, 0.05, green, { at: [0, Y1 - 0.92, ZF + 0.2], jitter: false }); });
    for (const k of [1, 3]) {
      const x0 = xs[k] + 0.18;
      const x1 = xs[k + 1] - 0.18;
      for (const x of spread(3, x0, x1)) b.lattice((x1 - x0) / 3 - 0.02, 2.75, dark, { at: [x, BASE, ZF], facing: '+z', pattern: 'grid', cells: [2, 5], lower: 0.36 });
      b.box(x1 - x0, G1 - 0.32 - 2.75, 0.14, plaster, { at: [(x0 + x1) / 2, BASE + 2.75, ZF] });
    }
    for (const k of [0, 4]) {
      const xm = (xs[k] + xs[k + 1]) / 2;
      b.box(xs[k + 1] - xs[k] - 0.34, G1 - 0.32, 0.2, plaster, { at: [xm, BASE, ZF] });
      b.lattice(1.8, 1.1, dark, { at: [xm, BASE + 1.2, ZF + 0.1], facing: '+z', pattern: 'grid', cells: [5, 3] });
    }
    // inside: the counter with jars, a few tables
    b.box(4.0, 0.95, 0.7, dark, { at: [xs[3] + 1.0, BASE, ZB + 1.3] });
    for (const x of spread(2, xs[3], xs[3] + 2.0)) jar(b, [x, BASE, ZB + 0.45], 0.95, P.terracotta, P.mudPlaster);
    for (const x of [xs[1] + 0.6, xs[2] + 0.6]) {
      table(b, [x, BASE, zc + 0.4], 1.0, 0.8, tint(wood, 0.12));
      bench(b, [x, BASE, zc + 1.15], 1.3, tint(wood, 0.08));
      bench(b, [x, BASE, zc - 0.35], 1.3, tint(wood, 0.08));
    }
    b.box(W - 0.5, 0.2, D - 0.3, tint(wood, -0.12), { at: [0, Y1 - 0.2, zc] }); // the first floor

    // ---- the pent eave round the ground floor, and above it the balcony and its railing
    b.eaveSkirt(W, D, 1.35, 0.65, tile, { at: [0, SKIRT, zc], only: ['+z', '+x', '-x'], ...SONG, upturn: 0.45, segs: 2 });
    b.box(W + 2 * BALD, 0.16, D + BALD, tint(wood, -0.08), { at: [0, BAL - 0.16, zc + BALD / 2] });
    b.box(W + 2 * BALD, 0.22, 0.16, wood, { at: [0, BAL - 0.38, ZF + BALD - 0.08] });
    railing(b, -W / 2 - BALD + 0.05, W / 2 + BALD - 0.05, BAL, ZF + BALD - 0.06, red);
    b.sym((s) => railing(b, ZB, ZF + BALD - 0.06, BAL, s * (W / 2 + BALD - 0.06), red, 'z'));

    // ---- the upper storey: plaster walls, a full front of lattice windows, the posts carried up
    const wall2 = G2 - 0.3;
    b.box(W, wall2, 0.2, plaster, { at: [0, BAL, ZB] });
    b.sym((s) => b.box(0.2, wall2, D, plaster, { at: [s * xs[5], BAL, zc] }));
    for (const x of xs) b.cyl(0.15, G2, wood, { at: [x, BAL, ZF], segs: 6 });
    b.box(W + 0.3, 0.3, 0.26, wood, { at: [0, Y2 - 0.3, ZF] });
    b.box(W + 0.3, 0.3, 0.26, wood, { at: [0, Y2 - 0.3, ZB] });
    b.sym((s) => b.box(0.26, 0.3, D, wood, { at: [s * xs[5], Y2 - 0.3, zc] }));
    for (let k = 0; k < 5; k++) {
      const x0 = xs[k] + 0.17;
      const x1 = xs[k + 1] - 0.17;
      b.box(x1 - x0, 0.8, 0.12, tint(wood, -0.05), { at: [(x0 + x1) / 2, BAL, ZF] });
      b.lattice(x1 - x0, wall2 - 0.8, dark, { at: [(x0 + x1) / 2, BAL + 0.8, ZF - 0.02], facing: '+z', pattern: 'grid', cells: [Math.round((x1 - x0) / 0.55), 3] });
    }
    b.sym((s) => b.lattice(2.6, 1.4, dark, { at: [s * xs[5], BAL + 0.8, zc], facing: s > 0 ? '+x' : '-x', pattern: 'bars', cells: [9, 1] }));
    // windows of bars in the back wall, upstairs and down
    for (let k = 0; k < 5; k++) {
      if (k === 2) continue;
      const xm = (xs[k] + xs[k + 1]) / 2;
      b.lattice(1.6, 1.0, dark, { at: [xm, BAL + 1.0, ZB - 0.11], facing: '-z', pattern: 'bars', cells: [7, 1], backing: P.windowDark });
      b.panel(1.2, 0.8, P.windowDark, { at: [xm, BASE + 1.4, ZB - 0.11], facing: '-z' });
    }
    b.panel(1.6, 2.3, tint(dark, -0.1), { at: [0, BASE, ZB - 0.11], facing: '-z' });
    for (const x of [xs[1] + 0.4, xs[3] + 1.6]) table(b, [x, BAL, ZF + 0.5], 0.9, 0.78, tint(wood, 0.12), 0.6);

    // ---- the roof: hip-and-gable, steeper than the Tang, corners swept well up
    b.curvedRoof(W, D, 2.2, tile, { at: [0, Y2, zc], form: 'xieshan', overhang: 1.35, verge: 0.4, ...SONG, ridgeEnds: 'curl', wall: plaster });
    // a name-board under the pent eave over the open bay (strokes, not letters)
    plaque(b, 2.2, 0.62, P.lacquerBlack, P.gold, { at: [0, SKIRT + 0.15, ZF + 0.25], facing: '+z', n: 3 });
    // lanterns along the balcony
    for (const x of [xs[1], xs[4]]) lantern(b, [x, Y2 - 0.05, ZF + 0.55], P.paperWindow, { r: 0.15, light: false });

    // ---- the festive gateway in front of the open bay, and the barriers along the street
    b.loose(() => { b.group({ at: [0, 0, 0] }, () => huanmen(b, 3.9, ZF + 1.55, ZF + 3.2, 8.4, 10.6, mix(P.bamboo, P.tungOilWood, 0.4), silks, gauze)); });
    b.loose(() => { chazi(b, -5.0, 9.9, 3.2, red, green); });
    b.loose(() => { chazi(b, 5.0, 9.9, 3.2, red, green); });
    // the wine flag on its pole at the east corner, and a standing signboard at the west
    wineFlag(b, [10.4, 0, 10.2], 10.5, P.cream, P.doorBlue, { len: 3.8, w: 0.85, rotY: Math.PI, ink: P.doorBlue });
    b.loose(() => {
      b.box(0.16, 1.0, 0.16, P.lacquerBlack, { at: [-9.6, 0, 10.0] });
      b.box(0.8, 2.2, 0.14, P.lacquerBlack, { at: [-9.6, 1.0, 10.0] });
      b.box(0.64, 2.0, 0.04, P.cream, { at: [-9.6, 1.1, 10.08], jitter: false });
      strokes(b, 0.5, 1.8, P.lacquerBlack, { at: [-9.6, 1.2, 10.1], n: 4, vertical: true });
    });

    // ---- behind: a covered corridor across the court to the range of private rooms on the canal
    const cw = 2.4;
    b.box(cw, 0.2, ZB - RZ1, tint(P.wukangStone, 0.1), { at: [0, 0, (ZB + RZ1) / 2] });
    for (const z of [ZB - 0.3, (ZB + RZ1) / 2, RZ1 + 0.3]) b.sym((s) => b.box(0.16, 2.8, 0.16, wood, { at: [s * (cw / 2), 0.2, z] }));
    b.curvedRoof(cw, ZB - RZ1, 0.8, tile, { at: [0, 3.0, (ZB + RZ1) / 2], form: 'xuanshan', ridge: 'z', overhang: 0.45, verge: 0.1, ...SONG, upturn: 0.15, ridgeEnds: 'none', segs: 2 });
    // the court: stone paving, walls to the neighbours, a jar of water against fire, a willow
    b.box(W, 0.04, ZB - RZ1, tint(P.qingLimestone, 0.12), { at: [0, 0, (ZB + RZ1) / 2], jitter: false });
    b.sym((s) => {
      b.box(0.3, 2.8, ZB - RZ1, plaster, { at: [s * (W / 2 - 0.15), 0, (ZB + RZ1) / 2] });
      b.coping(ZB - RZ1, 0.3, tile, { at: [s * (W / 2 - 0.15), 2.8, (ZB + RZ1) / 2], rotY: Math.PI / 2, ridge: P.greyTileLight });
    });
    jar(b, [-4.5, 0, -1.0], 1.2, P.greyBrickDark);
    jar(b, [4.6, 0, -0.9], 1.2, P.greyBrickDark);
    // the range of private rooms: a long single storey, a lattice door to each room off a veranda
    const RW = W;
    const rzc = (RZ0 + RZ1) / 2;
    const RD = RZ1 - RZ0;
    b.box(RW, 0.3, RD + 0.6, tint(P.wukangStone, 0.06), { at: [0, 0, rzc + 0.3] });
    b.box(RW, 2.9, RD - 0.9, plaster, { at: [0, 0.3, rzc - 0.45] });
    const rooms = spread(6, -RW / 2, RW / 2);
    rooms.forEach((x, i) => {
      if (Math.abs(x) < 1.2) {
        b.box(1.6, 2.3, 0.1, P.windowDark, { at: [x, 0.3, RZ1 - 0.85], glow: false }); // the passage through to the canal
        return;
      }
      b.lattice(1.1, 2.3, dark, { at: [x - 0.35, 0.3, RZ1 - 0.9], facing: '+z', pattern: 'bars', cells: [4, 1], lower: 0.35 });
      b.lattice(0.9, 0.9, dark, { at: [x + 0.75, 1.35, RZ1 - 0.9], facing: '+z', pattern: 'bars', cells: [4, 1] });
    });
    for (const x of bays([3.0, 3.0, 3.0, 3.0, 3.0, 3.0])) b.cyl(0.13, 2.9, wood, { at: [x, 0.3, RZ1 + 0.1], segs: 6 });
    b.curvedRoof(RW, RD, 1.4, tile, { at: [0, 3.2, rzc], form: 'xuanshan', ridge: 'x', overhang: 0.7, verge: 0.3, ...SONG, upturn: 0.4, ridgeEnds: 'curl', wall: plaster, segs: 3 });
    // the canal side: small windows and the passage door, steps down, a covered boat bringing wine
    for (const x of rooms) {
      if (Math.abs(x) < 1.2) b.panel(1.4, 2.2, tint(dark, -0.1), { at: [x, 0.3, RZ0], facing: '-z' });
      else b.panel(0.9, 0.7, P.windowDark, { at: [x, 1.5, RZ0], facing: '-z' });
    }
    boat(b, [CANAL.stepX - 4.7, CANAL.water, CANAL.face - 1.3], 0, true);
    willow(b, [-9.5, 0, -7.4], 6.2);

    b.collider(W, D, { at: [0, 0, zc] });
    b.collider(RW, RD, { at: [0, 0, rzc] });
    b.collider(0.4, 1.8, { at: [-1.95, 0, ZF + 2.4] });
    b.collider(0.4, 1.8, { at: [1.95, 0, ZF + 2.4] });
  },
};
