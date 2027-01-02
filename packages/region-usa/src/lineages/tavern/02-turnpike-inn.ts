import { P, linspace, spread, tint, type Builder, type BuildingDef } from '@ah/kit';
import { fence, ground, horse, railing, sash, wheel } from './shared';

const X0 = -11.5; // the inn
const X1 = 7.5; // beyond it, the lane into the wagon yard
const ZF = 6.4; // front wall
const ZB = -3.6;
const PL = 0.5; // ground floor and porch floor level
const G = 3.2;
const F1 = 3.0;
const TOP = PL + G + F1;
const PD = 2.4; // porch depth
const RISE = 3.4; // roof

/**
 * A Conestoga wagon, facing local +Z: a boat-shaped body sagging in the middle so the load settles
 * inwards on the hills, painted blue on red running gear, under a white cover whose ends lean out.
 */
export function conestoga(b: Builder, at: [number, number, number], rotY: number, team = 0): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      const blue = 0x3f6a96;
      const red = 0xa8402f;
      // the body, extruded from its side profile (the profile is drawn in Z-Y and turned to lie along Z)
      const side: [number, number][] = [
        [-2.75, 1.45], [-2.35, 0.95], [-1.4, 0.8], [0, 0.78], [1.4, 0.8], [2.35, 0.95], [2.75, 1.45],
        [2.0, 1.62], [0, 1.5], [-2.0, 1.62],
      ];
      b.extrude(side, 1.2, blue, { rotY: Math.PI / 2 });
      b.extrude(side.map(([z, y]) => [z * 0.98, y + 0.06] as [number, number]), 1.26, tint(blue, -0.12), { rotY: Math.PI / 2, at: [0, -0.02, 0] });
      b.box(0.9, 0.12, 4.6, red, { at: [0, 0.68, 0] });
      // the cover: a long hoop-vault over the middle and two raised bonnets leaning out at the ends
      b.vault(1.6, 3.2, P.porcelainEnamel, { at: [0, 1.55, 0], squash: 1.05, segs: 8 });
      b.sym((s) => {
        b.group({ at: [0, 1.55, s * 1.55], rot: [-s * 0.42, 0, 0] }, () => {
          b.vault(1.62, 1.3, P.porcelainEnamel, { at: [0, 0, s * 0.6], squash: 1.05, segs: 8 });
        });
      });
      b.box(1.1, 0.5, 0.06, P.windowDark, { at: [0, 1.75, 2.62] });
      // running gear: big rear wheels, smaller front ones, the tongue and a feed box
      b.sym((s) => {
        wheel(b, [s * 0.8, 0, -1.55], 0.78, red, 8);
        wheel(b, [s * 0.8, 0, 1.55], 0.6, red, 8);
      });
      b.box(1.7, 0.12, 0.14, red, { at: [0, 0.68, -1.55] });
      b.box(1.7, 0.12, 0.14, red, { at: [0, 0.55, 1.55] });
      b.box(0.1, 0.1, 3.2, red, { at: [0, 0.5, 3.6] });
      b.box(0.5, 0.18, 0.08, P.iron, { at: [0.65, 1.0, -2.0] }); // the toolbox on the side
      if (team) {
        // unhitched for the night, horses feeding from the trough laid across the tongue
        b.box(1.8, 0.3, 0.4, P.oak, { at: [0, 0.9, 4.4] });
        horse(b, [-0.6, 0, 5.4], Math.PI, 0x6b4a32);
        horse(b, [0.6, 0, 5.4], Math.PI, 0x3d2c22);
      }
    });
  });
}

export const turnpikeInn: BuildingDef = {
  id: 'turnpike-inn',
  name: 'Turnpike wagon stand',
  style: 'Federal',
  date: 'c. 1815',
  summary:
    'After the Philadelphia and Lancaster Turnpike (begun 1792), private companies built hard-surfaced toll roads across Pennsylvania, and the produce of the valley went to Philadelphia in Conestoga wagons, often six horses to a team. Every few miles a wagon stand fed the drivers and stabled their horses; drovers and stagecoaches stopped too. ' +
    'This one is a long red-brick inn in the plain Federal manner, its bricks laid in Flemish bond, with six-over-six sash windows, chimneys paired in the gable ends and a porch of two storeys across the whole front. ' +
    'Behind it is the business end: a wagon yard big enough to turn a team, a pump and trough, and a stable for dozens of horses. Upstairs, one end of the house is a ballroom, used for dances, militia dinners and meetings.',
  materials: ['red brick in Flemish bond', 'limestone', 'painted pine', 'wood shingles'],
  lookFor: [
    { label: 'Two-storey porch', note: 'A deep porch on both floors across the whole front: a place to sit out of the sun and watch the turnpike traffic.', at: [-6.0, PL + G + 1.2, ZF + PD] },
    { label: 'Conestoga wagon', note: 'The freight wagon of Pennsylvania: its body sags in the middle so the load does not shift, and the cover leans out at the ends.', at: [9.9, 2.9, -8.6] },
    { label: 'Wagon yard', note: 'The open yard where the wagons stood overnight, entered by the lane beside the inn.', at: [9.8, 0.4, 2.0] },
    { label: 'Stable', note: 'A big stone-and-board stable with a hayloft above, for the horses of the teams.', at: [-4.0, 2.2, -5.7] },
    { label: 'Ballroom', note: 'The east end of the upper floor is one large room with taller windows, the only hall in town for a dance or a meeting.', at: [4.8, PL + G + 1.6, ZF + 0.1] },
  ],
  influences: ['georgian-pattern-books'],
  build(b) {
    const brick = b.pick([P.brickRed, tint(P.brickRed, -0.03), tint(P.brickOrange, -0.06)]);
    const stone = b.pick([P.limestone, P.fieldstone]);
    const trim = P.white;
    const shingle = b.pick([P.cedarShake, tint(P.cedarShake, -0.05)]);
    const door = b.pick([P.doorGreen, P.doorBlack, P.oakDark]);
    const W = X1 - X0;
    const XC = (X0 + X1) / 2;
    const D = ZF - ZB;
    const ZC = (ZF + ZB) / 2;

    // the turnpike verge, the lane and the yard
    ground(b, 23.8, 11.8 - ZF - PD, tint(P.gravel, -0.04), [0, (11.9 + ZF + PD) / 2], 0.04);
    ground(b, 11.9 - X1, ZF + PD + 11.9, P.gravel, [(11.9 + X1) / 2, (ZF + PD - 11.9) / 2], 0.03);
    ground(b, 23.8, 11.9 + ZB, P.earth, [0, (-11.9 + ZB) / 2], 0.03);

    // ---------------- the inn
    b.box(W + 0.12, PL, D + 0.12, stone, { at: [XC, 0, ZC] });
    b.box(W, G + F1, D, brick, { at: [XC, PL, ZC] });
    b.box(W + 0.3, 0.25, D + 0.3, trim, { at: [XC, TOP - 0.25, ZC] });
    b.gable(W, D, RISE, shingle, { at: [XC, TOP, ZC], overhang: 0.35, wall: brick });
    // paired chimneys in each gable end
    b.sym((s) => {
      const x = s > 0 ? X1 - 0.4 : X0 + 0.4;
      for (const z of [ZC - 2.6, ZC + 2.6]) b.chimney(0.8, 1.9 + RISE * 0.25, 0.9, brick, { at: [x, TOP + RISE * 0.38, z] });
    });
    // windows: six-over-six sashes with flat brick arches and stone sills; two doors with fanlights
    const bayX = spread(7, X0, X1);
    const win = (x: number, y: number, z: number, f: '+z' | '-z', h: number, w = 1.0) => {
      b.panel(w + 0.3, 0.3, tint(brick, -0.08), { at: [x, y + h, z], facing: f, depth: 0.03 });
      sash(b, w, h, { at: [x, y, z], facing: f, bars: [3, 4], frame: trim, border: 0.07 });
      b.panel(w + 0.15, 0.08, stone, { at: [x, y - 0.08, z], facing: f, depth: 0.1 });
    };
    bayX.forEach((x, i) => {
      if (i === 2 || i === 4) {
        b.panel(1.1, 2.2, door, { at: [x, PL, ZF], facing: '+z', depth: 0.08 });
        b.panel(1.4, 0.55, trim, { at: [x, PL + 2.2, ZF], facing: '+z', shape: 'segmental', depth: 0.06 });
        b.panel(1.2, 0.42, P.windowDark, { at: [x, PL + 2.24, ZF], facing: '+z', shape: 'segmental', depth: 0.08 });
      } else win(x, PL + 0.75, ZF, '+z', 1.8);
      // the ballroom end has taller windows upstairs
      if (i >= 5) win(x, PL + G + 0.25, ZF, '+z', 2.3, 1.1);
      else win(x, PL + G + 0.45, ZF, '+z', 1.65);
    });
    for (const x of bayX.filter((_, i) => i % 2 === 0)) {
      win(x, PL + 0.75, ZB, '-z', 1.8);
      win(x, PL + G + 0.45, ZB, '-z', 1.65);
    }
    b.panel(1.1, 2.2, door, { at: [-3.4, PL, ZB], facing: '-z', depth: 0.08 });
    b.stairs(1.6, PL, 0.7, 2, stone, { at: [-3.4, 0, ZB - 0.35], rotY: Math.PI });
    // gable ends: windows each floor; a half-round fanlight in the ballroom gable
    for (const z of [ZC - 1.6, ZC + 1.6]) {
      sash(b, 1.0, 1.8, { at: [X0, PL + 0.75, z], facing: '-x', bars: [3, 4], frame: trim });
      sash(b, 1.0, 1.65, { at: [X0, PL + G + 0.45, z], facing: '-x', bars: [3, 4], frame: trim });
      sash(b, 1.1, 2.3, { at: [X1, PL + G + 0.25, z], facing: '+x', bars: [3, 4], frame: trim });
      sash(b, 1.0, 1.8, { at: [X1, PL + 0.75, z], facing: '+x', bars: [3, 4], frame: trim });
    }
    b.panel(1.9, 0.95, trim, { at: [X1, TOP + 0.5, ZC], facing: '+x', shape: 'round', depth: 0.05 });
    b.panel(1.6, 0.8, P.windowDark, { at: [X1, TOP + 0.55, ZC], facing: '+x', shape: 'round', depth: 0.07 });
    b.panel(1.1, 0.8, P.windowDark, { at: [X0, TOP + 0.55, ZC], facing: '-x', depth: 0.07 });

    // ---------------- the two-storey porch across the whole front
    const PZ = ZF + PD / 2;
    b.box(W + 0.2, PL, PD, stone, { at: [XC, 0, PZ] });
    b.box(W + 0.2, 0.06, PD, P.oak, { at: [XC, PL, PZ] });
    b.stairs(2.4, PL, 0.8, 3, stone, { at: [bayX[2], 0, ZF + PD + 0.4] });
    const posts = linspace(8, X0 + 0.1, X1 - 0.1);
    for (const x of posts) {
      b.box(0.2, G, 0.2, trim, { at: [x, PL, ZF + PD - 0.15] });
      b.box(0.18, F1 - 0.5, 0.18, trim, { at: [x, PL + G + 0.2, ZF + PD - 0.15] });
    }
    b.box(W + 0.2, 0.2, PD, trim, { at: [XC, PL + G, PZ] }); // the upper porch floor
    b.box(W + 0.2, 0.25, 0.12, trim, { at: [XC, PL + G - 0.25, ZF + PD - 0.06] });
    railing(b, [X0, PL + G + 0.2, ZF + PD - 0.15], [X1, PL + G + 0.2, ZF + PD - 0.15], 0.95, trim, 0.25, 0.04);
    b.sym((s) => railing(b, [s > 0 ? X1 : X0, PL + G + 0.2, ZF], [s > 0 ? X1 : X0, PL + G + 0.2, ZF + PD - 0.15], 0.95, trim, 0.25, 0.04));
    b.shed(W + 0.6, PD + 0.3, 0.55, shingle, { at: [XC, TOP - 0.15, PZ + 0.15], high: '-z' });
    b.deck(W, PD, PL, { at: [XC, 0, PZ] });

    // ---------------- the sign on a tall post at the road: a white horse on blue
    b.group({ at: [9.6, 0, 10.6] }, () => {
      b.box(0.26, 5.0, 0.26, P.oakDark);
      b.box(0.12, 0.16, 1.9, P.oakDark, { at: [0, 4.7, -0.8] });
      b.loose(() => {
        b.box(0.1, 1.2, 1.5, P.doorBlue, { at: [0, 3.2, -1.0] });
        b.box(0.14, 0.08, 1.6, P.gold, { at: [0, 4.42, -1.0] });
        b.box(0.14, 0.08, 1.6, P.gold, { at: [0, 3.18, -1.0] });
        // the horse in silhouette, both faces
        for (const s of [1, -1] as const) {
          b.group({ at: [s * 0.06, 3.5, -1.0], rotY: s * Math.PI / 2 }, () => {
            b.panel(0.75, 0.3, P.white, { at: [0, 0.22, 0], depth: 0.02 });
            b.panel(0.12, 0.36, P.white, { at: [0.36, 0.42, 0], rot: [0, 0, -0.5], depth: 0.02 });
            b.panel(0.08, 0.25, P.white, { at: [-0.28, 0, 0], depth: 0.02 });
            b.panel(0.08, 0.25, P.white, { at: [0.26, 0, 0], depth: 0.02 });
          });
        }
      });
    });
    b.collider(0.4, 0.4, { at: [9.6, 0, 10.6] });

    // ---------------- the stable: stone below, barn-red boards and a hayloft above
    const SX0 = -11.4;
    const SX1 = 3.6;
    const SZ0 = -11.4;
    const SZ1 = -5.6;
    const sw = SX1 - SX0;
    const sd = SZ1 - SZ0;
    const sx = (SX0 + SX1) / 2;
    const sz = (SZ0 + SZ1) / 2;
    b.box(sw, 2.6, sd, stone, { at: [sx, 0, sz] });
    b.box(sw, 2.4, sd, P.barnRed, { at: [sx, 2.6, sz] });
    for (const x of spread(16, SX0, SX1)) {
      b.panel(0.04, 2.3, tint(P.barnRed, -0.1), { at: [x, 2.65, SZ1], facing: '+z', depth: 0.03 });
    }
    b.gable(sw, sd, 2.6, shingle, { at: [sx, 5.0, sz], overhang: 0.4, wall: P.barnRed });
    for (const x of spread(5, SX0 + 0.6, SX1 - 0.6)) {
      b.panel(1.3, 2.2, P.oak, { at: [x, 0, SZ1], facing: '+z' });
      b.panel(1.3, 0.06, P.oakDark, { at: [x, 1.1, SZ1], facing: '+z', depth: 0.09 });
      b.panel(1.45, 0.15, trim, { at: [x, 2.2, SZ1], facing: '+z', depth: 0.05 });
    }
    for (const x of [sx - 3.6, sx + 3.6]) b.panel(1.4, 1.5, tint(P.barnRed, -0.15), { at: [x, 3.1, SZ1], facing: '+z', depth: 0.08 });
    for (const x of spread(5, SX0 + 1, SX1 - 1)) b.panel(0.5, 0.5, P.windowDark, { at: [x, 1.4, SZ0], facing: '-z' });
    b.sym((s) => b.panel(1.6, 1.6, tint(P.barnRed, -0.15), { at: [s > 0 ? SX1 : SX0, 2.9, sz], facing: s > 0 ? '+x' : '-x', depth: 0.06 }));
    b.collider(sw, sd, { at: [sx, 0, sz] });

    // ---------------- the yard: the pump, a long trough, the wagon unhitched for the night
    b.group({ at: [-8.0, 0, -4.6] }, () => {
      b.box(0.3, 1.7, 0.3, P.oak);
      b.beam([0, 1.55, 0], [0.8, 1.8, 0], 0.05, 0.05, P.iron);
      b.beam([0, 1.3, 0.15], [0, 1.2, 0.45], 0.07, 0.07, P.iron);
      b.box(0.6, 0.6, 3.0, tint(P.oak, -0.06), { at: [0, 0, -0.3 + 0.0], rotY: Math.PI / 2 });
    });
    b.box(3.0, 0.04, 0.42, P.water, { at: [-8.0, 0.58, -4.6], mat: 'glass', jitter: false });
    b.collider(3.0, 0.8, { at: [-8.0, 0, -4.6] });
    conestoga(b, [9.2, 0, -8.2], 0, 1);
    b.collider(2.2, 6.0, { at: [9.2, 0, -8.2] });
    fence(b, [5.0, -11.8], [11.8, -11.8], 1.4, P.oak, 3);
    fence(b, [11.8, -11.8], [11.8, -2.0], 1.4, P.oak, 3);

    b.collider(W + 0.2, D + 0.2, { at: [XC, 0, ZC] });
  },
};
