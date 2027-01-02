import { P, linspace, spread, tint, type Builder, type BuildingDef } from '@ah/kit';
import { cresting, frustum, ground, horse, railing, sash, wheel } from './shared';

const X0 = -11.1;
const X1 = 6.4; // beyond it, the carriage drive where the omnibus waits
const ZF = 8.2; // front wall
const ZB = -1.6;
const PL = 0.7; // raised basement
const G = 4.2; // lobby, dining room and sample rooms
const F = 3.4; // bedroom floors
const BT = PL + G + 2 * F; // top of the brickwork
const MH = 3.3; // the steep face of the mansard
const MI = 0.75; // how far it leans in
const VD = 2.6; // veranda depth

/** A horse-drawn hotel omnibus: a long box body with side windows and a roof rail for luggage, facing local +Z. */
function omnibus(b: Builder, at: [number, number, number], rotY: number, color: number): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      b.box(1.75, 1.7, 3.6, color, { at: [0, 0.9, -0.3] });
      b.box(1.85, 0.1, 3.8, tint(color, -0.15), { at: [0, 2.6, -0.3] });
      b.sym((s) => {
        for (const z of spread(4, -1.9, 1.3)) b.panel(0.65, 0.6, P.windowDark, { at: [s * 0.875, 1.75, z], facing: s > 0 ? '+x' : '-x' });
        b.panel(3.4, 0.12, P.gold, { at: [s * 0.875, 1.5, -0.3], facing: s > 0 ? '+x' : '-x', depth: 0.03 });
        railing(b, [s * 0.85, 2.7, -2.0], [s * 0.85, 2.7, 1.4], 0.25, P.iron, 0.6, 0.03);
        wheel(b, [s * 0.95, 0, -1.4], 0.62, P.doorRed, 8);
        wheel(b, [s * 0.95, 0, 1.0], 0.48, P.doorRed, 8);
      });
      b.panel(1.0, 1.4, P.windowDark, { at: [0, 0.9, -2.1], facing: '-z' }); // the door at the back
      b.box(0.6, 0.1, 0.4, P.iron, { at: [0, 0.4, -2.3] });
      b.box(1.5, 0.12, 0.8, tint(color, -0.15), { at: [0, 1.9, 1.75] }); // the driver's box
      b.box(1.3, 0.5, 0.1, tint(color, -0.15), { at: [0, 1.95, 2.15] });
      b.box(0.1, 0.1, 2.8, P.oakDark, { at: [0, 0.6, 2.9] });
      horse(b, [-0.45, 0, 3.4], 0, 0x3d2c22);
      horse(b, [0.45, 0, 3.4], 0, 0x6b4a32);
    });
  });
}

export const railroadHotel: BuildingDef = {
  id: 'railroad-hotel',
  name: 'Railroad hotel',
  style: 'Second Empire',
  date: 'c. 1873',
  summary:
    'Once the railroad reaches town in 1855 the turnpike goes quiet and the trade moves to the depot. Here, facing the station, a hotel of four storeys is built for the people the trains bring: commercial travellers above all, the salesmen who went from town to town with trunks of samples to show the storekeepers. ' +
    'It wears the Second Empire style of Napoleon III’s Paris: a mansard roof of slate with dormers and a fringe of iron cresting, tall two-over-two windows under projecting hoods, and a heavy bracketed cornice. ' +
    'On the ground floor are the office, the dining room and the sample rooms where the travellers laid out their goods; a veranda the width of the front looks across at the trains, and the hotel omnibus meets every one.',
  materials: ['red brick', 'slate', 'cast and wrought iron', 'painted wood', 'sandstone'],
  lookFor: [
    { label: 'Mansard roof', note: 'Steep sides of slate with dormer windows give a whole extra floor of rooms under the roof, the mark of the Second Empire style.', at: [-8.6, BT + 1.6, ZF - MI * 0.5] },
    { label: 'Iron cresting', note: 'A fringe of cast-iron spikes along the top of the mansard, as much for show as anything.', at: [-3.0, BT + MH + 0.7, ZF - MI - 0.2] },
    { label: 'Veranda', note: 'A long porch on posts across the front, where guests sat and watched the trains come in.', at: [-6.0, PL + 2.4, ZF + VD] },
    { label: 'Sample rooms', note: 'Big ground-floor rooms with wide windows where commercial travellers unpacked their samples for local storekeepers.', at: [X1 + 0.1, PL + 2.0, 4.6] },
    { label: 'Omnibus', note: 'The hotel’s own horse-drawn bus, sent to the depot to meet each train and bring guests and their trunks.', at: [9.2, 2.9, 2.6] },
  ],
  influences: ['mansard'],
  build(b) {
    const brick = b.pick([P.brickRed, tint(P.brickRed, -0.05), P.brickDark]);
    const stone = b.pick([P.brownstone, P.sandstone]);
    const trim = b.pick([P.cream, P.white, tint(P.brownstone, 0.2)]);
    const slate = P.slate;
    const iron = P.castIron;
    const W = X1 - X0;
    const XC = (X0 + X1) / 2;
    const D = ZF - ZB;
    const ZC = (ZF + ZB) / 2;

    // sidewalk in front, the carriage drive and the yard behind
    ground(b, 23.8, 11.9 - ZF - VD + 0.4, P.paving, [0, (11.9 + ZF + VD - 0.4) / 2], 0.08);
    ground(b, 11.9 - X1, 11.9 + ZF, P.gravel, [(11.9 + X1) / 2, (ZF - 11.9) / 2], 0.03);
    ground(b, X1 + 11.9, 11.9 + ZB, tint(P.gravel, -0.06), [(X1 - 11.9) / 2, (ZB - 11.9) / 2], 0.03);

    // ---------------- the main block: brownstone basement, three floors of brick
    b.box(W + 0.12, PL, D + 0.12, stone, { at: [XC, 0, ZC] });
    b.box(W, BT - PL, D, brick, { at: [XC, PL, ZC] });
    b.box(W + 0.16, 0.18, D + 0.16, trim, { at: [XC, PL + G - 0.1, ZC] });
    // bracketed cornice
    b.box(W + 0.9, 0.3, D + 0.9, trim, { at: [XC, BT - 0.05, ZC] });
    b.box(W + 0.3, 0.45, D + 0.3, trim, { at: [XC, BT - 0.5, ZC] });
    for (const x of linspace(13, X0 + 0.3, X1 - 0.3)) {
      b.box(0.16, 0.5, 0.35, trim, { at: [x, BT - 0.5, ZF + 0.25], jitter: false });
      b.box(0.16, 0.5, 0.35, trim, { at: [x, BT - 0.5, ZB - 0.25], jitter: false });
    }
    for (const z of linspace(7, ZB + 0.3, ZF - 0.3)) b.sym((s) => b.box(0.35, 0.5, 0.16, trim, { at: [s > 0 ? X1 + 0.25 : X0 - 0.25, BT - 0.5, z], jitter: false }));

    // ---------------- windows: tall two-over-twos under projecting hoods
    const bays = spread(7, X0, X1);
    const win = (x: number, y: number, z: number, f: '+z' | '-z' | '+x' | '-x', w: number, h: number) => {
      const along = f === '+z' || f === '-z';
      const at = (dy: number): [number, number, number] => (along ? [x, y + dy, z] : [z, y + dy, x]);
      sash(b, w, h, { at: at(0), facing: f, bars: [2, 2], frame: trim, border: 0.08 });
      b.panel(w + 0.4, 0.3, trim, { at: at(h + 0.02), facing: f, depth: 0.14 });
      b.panel(w + 0.2, 0.1, trim, { at: at(-0.1), facing: f, depth: 0.1 });
    };
    for (const x of bays) {
      for (let k = 0; k < 2; k++) {
        win(x, PL + G + 0.55 + k * F, ZF, '+z', 1.0, 2.1);
        win(x, PL + G + 0.55 + k * F, ZB, '-z', 1.0, 2.1);
      }
    }
    for (const z of spread(3, ZB, ZF)) {
      for (let k = 0; k < 2; k++) {
        win(z, PL + G + 0.55 + k * F, X0, '-x', 1.0, 2.1);
        win(z, PL + G + 0.55 + k * F, X1, '+x', 1.0, 2.1);
      }
    }
    // ground floor: a pair of doors in the middle, big windows either side
    bays.forEach((x, i) => {
      if (i === 3) {
        b.panel(2.1, 3.4, trim, { at: [x, PL, ZF], facing: '+z', depth: 0.06 });
        b.panel(1.7, 2.6, P.oakDark, { at: [x, PL, ZF], facing: '+z', depth: 0.1 });
        b.panel(0.05, 2.6, P.timberBlack, { at: [x, PL, ZF], facing: '+z', depth: 0.12 });
        b.panel(1.7, 0.6, P.windowDark, { at: [x, PL + 2.7, ZF], facing: '+z', depth: 0.1 });
      } else win(x, PL + 0.6, ZF, '+z', 1.4, 2.9);
      win(x, PL + 0.8, ZB, '-z', 1.1, 2.4);
    });
    // the sample rooms down the east side: wide windows and their own door from the drive
    for (const z of [ZB + 1.4, 1.8, 6.4]) {
      sash(b, 2.2, 2.6, { at: [X1, PL + 0.6, z], facing: '+x', bars: [2, 2], frame: trim, border: 0.1 });
      b.panel(2.6, 0.3, trim, { at: [X1, PL + 3.22, z], facing: '+x', depth: 0.14 });
    }
    b.panel(1.1, 2.5, P.oakDark, { at: [X1, PL, 4.1], facing: '+x', depth: 0.08 });
    b.stairs(1.4, PL, 0.8, 3, stone, { at: [X1 + 0.4, 0, 4.1], rotY: Math.PI / 2 });
    for (const z of spread(3, ZB, ZF)) win(z, PL + 0.8, X0, '-x', 1.1, 2.4);

    // ---------------- the mansard: slate sides, a flat top, dormers, cresting and chimneys
    const RT = BT + 0.25;
    frustum(b, W + 0.2, D + 0.2, RT, RT + MH, 0, MI, slate, { at: [XC, 0, ZC] });
    frustum(b, W + 0.2, D + 0.2, RT + 1.25, RT + 1.75, MI * (1.25 / MH) - 0.03, MI * (1.75 / MH) - 0.03, tint(slate, 0.12), { at: [XC, 0, ZC], jitter: false }); // a band of coloured slates
    frustum(b, W + 0.2, D + 0.2, RT + MH, RT + MH + 0.7, MI - 0.05, MI + 1.2, tint(slate, 0.05), { at: [XC, 0, ZC], cap: true });
    b.box(W + 0.2 - 2 * MI + 0.2, 0.18, D + 0.2 - 2 * MI + 0.2, trim, { at: [XC, RT + MH - 0.1, ZC] });
    const dormer = (x: number, z: number, rotY: number) => {
      b.group({ at: [x, RT + 0.35, z], rotY }, () => {
        b.box(1.3, 2.0, 1.1, trim, { at: [0, 0, -0.35] });
        sash(b, 0.85, 1.45, { at: [0, 0.2, 0.2], facing: '+z', frame: trim, bars: [2, 2], border: 0.07 });
        b.extrude([[-0.8, 0], [0.8, 0], [0.8, 0.12], [0, 0.5], [-0.8, 0.12]], 1.2, trim, { at: [0, 2.0, -0.35] });
      });
    };
    for (const x of bays) {
      dormer(x, ZF + 0.1 - 0.12, 0);
      dormer(x, ZB - 0.1 + 0.12, Math.PI);
    }
    for (const z of spread(3, ZB, ZF)) {
      dormer(X1 + 0.1 - 0.12, z, Math.PI / 2);
      dormer(X0 - 0.1 + 0.12, z, -Math.PI / 2);
    }
    const TX0 = X0 - 0.1 + MI;
    const TX1 = X1 + 0.1 - MI;
    const TZ0 = ZB - 0.1 + MI;
    const TZ1 = ZF + 0.1 - MI;
    const CY = RT + MH;
    cresting(b, [TX0, CY, TZ1], [TX1, CY, TZ1], 0.55, iron);
    cresting(b, [TX1, CY, TZ0], [TX0, CY, TZ0], 0.55, iron);
    cresting(b, [TX1, CY, TZ1], [TX1, CY, TZ0], 0.55, iron);
    cresting(b, [TX0, CY, TZ0], [TX0, CY, TZ1], 0.55, iron);
    for (const x of [X0 + 3.0, XC, X1 - 3.0]) b.chimney(0.9, 2.4, 0.8, brick, { at: [x, CY - 0.2, ZC - 1.5], pots: 2 });

    // ---------------- the veranda across the front
    const VZ = ZF + VD / 2;
    b.box(W + 0.4, PL, VD, stone, { at: [XC, 0, VZ] });
    b.box(W + 0.4, 0.06, VD, P.oak, { at: [XC, PL, VZ] });
    b.stairs(3.2, PL, 1.0, 4, stone, { at: [bays[3], 0, ZF + VD + 0.5] });
    const posts = linspace(9, X0 + 0.1, X1 - 0.1);
    for (const x of posts) {
      b.cyl(0.11, 3.5, trim, { at: [x, PL, ZF + VD - 0.2], segs: 6 });
      b.sym((s) => b.beam([x, PL + 3.0, ZF + VD - 0.2], [x + s * 0.5, PL + 3.45, ZF + VD - 0.2], 0.07, 0.07, trim));
    }
    b.box(W + 0.5, 0.35, 0.18, trim, { at: [XC, PL + 3.5, ZF + VD - 0.15] });
    b.shed(W + 0.6, VD + 0.4, 0.45, P.tinRoof, { at: [XC, PL + 3.85, VZ + 0.2], high: '-z' });
    for (let i = 0; i < posts.length - 1; i++) {
      if (i === 3 || i === 4) continue;
      railing(b, [posts[i], PL, ZF + VD - 0.2], [posts[i + 1], PL, ZF + VD - 0.2], 0.85, trim, 0.32, 0.04);
    }
    b.deck(W, VD, PL, { at: [XC, 0, VZ] });

    // ---------------- the kitchen and dining wing behind
    const KX0 = -9.0;
    const KX1 = -1.0;
    const KZ0 = -11.2;
    const kw = KX1 - KX0;
    const kd = ZB - KZ0;
    const kx = (KX0 + KX1) / 2;
    const kz = (ZB + KZ0) / 2;
    const KH = PL + G + F;
    b.box(kw, KH, kd, brick, { at: [kx, 0, kz] });
    b.box(kw + 0.5, 0.3, kd + 0.5, trim, { at: [kx, KH - 0.1, kz] });
    b.gable(kw, kd, 2.2, slate, { at: [kx, KH + 0.2, kz], ridge: 'z', overhang: 0.3, wall: brick });
    for (const z of spread(4, KZ0, ZB)) {
      b.sym((s) => {
        win(z, PL + 0.8, s > 0 ? KX1 : KX0, s > 0 ? '+x' : '-x', 1.0, 2.2);
        win(z, PL + G + 0.55, s > 0 ? KX1 : KX0, s > 0 ? '+x' : '-x', 1.0, 2.1);
      });
    }
    b.panel(1.2, 2.4, P.oakDark, { at: [kx, 0, KZ0], facing: '-z' });
    b.chimney(1.1, 3.2, 0.9, brick, { at: [kx, KH + 0.8, KZ0 + 1.2], pots: 2 });
    // coal and ash in the yard, a privy against the back fence
    b.box(1.8, 2.2, 1.4, P.clapboardGrey, { at: [4.5, 0, -10.8] });
    b.shed(1.9, 1.5, 0.4, P.tinRoof, { at: [4.5, 2.2, -10.8] });
    b.panel(0.8, 1.9, P.oakDark, { at: [4.5, 0, -10.1], facing: '+z' });

    // ---------------- the omnibus in the drive, pointed at the depot
    omnibus(b, [9.2, 0, 1.4], 0, b.pick([P.doorGreen, 0x8a2f2a, P.doorBlue]));

    // ---------------- colliders: the hotel, the wing, the privy, the omnibus; the drive stays open
    b.collider(W + 0.2, D + 0.2, { at: [XC, 0, ZC] });
    b.collider(kw, kd, { at: [kx, 0, kz] });
    b.collider(1.8, 1.4, { at: [4.5, 0, -10.8] });
    b.collider(2.0, 9.0, { at: [9.2, 0, 3.2] });
  },
};
