import { P, tint, type BuildingDef, type Builder, type Vec3 } from '@ah/kit';
import { barrel, horse, wagon } from './shared';

/** A hand-pumped fire engine of the eighteenth century: a tub on four wheels, long pump handles, nose toward local +X. */
function fireEngine(b: Builder, at: Vec3, rotY: number): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      const red = P.doorRed;
      b.box(1.5, 0.75, 0.8, red, { at: [0, 0.55, 0] });
      b.box(1.55, 0.08, 0.85, P.gold, { at: [0, 1.28, 0] });
      b.box(0.4, 0.6, 0.4, tint(red, 0.05), { at: [0, 1.3, 0] }); // the air vessel's case
      b.cyl(0.08, 0.5, P.bronze, { at: [0, 1.9, 0], segs: 6 }); // the branch pipe
      b.beam([-1.4, 1.75, 0.5], [1.4, 1.75, 0.5], 0.07, 0.07, P.oak); // the brakes (pump handles)
      b.beam([-1.4, 1.75, -0.5], [1.4, 1.75, -0.5], 0.07, 0.07, P.oak);
      b.beam([0, 1.4, 0.5], [0, 1.75, 0.5], 0.06, 0.06, P.iron);
      b.beam([0, 1.4, -0.5], [0, 1.75, -0.5], 0.06, 0.06, P.iron);
      for (const x of [-0.55, 0.55]) for (const s of [-1, 1]) b.log(0.32, 0.08, P.oakDark, { at: [x, 0, s * 0.48], axis: 'z', segs: 8 });
      b.beam([0.75, 0.5, 0], [1.7, 0.25, 0], 0.08, 0.08, P.oak); // drag bar
    });
  });
}

export const marketHouse: BuildingDef = {
  id: 'market-house',
  name: 'Market house',
  style: 'Colonial, on the Philadelphia pattern',
  date: 'c. 1755',
  summary:
    'The new town is laid out on William Penn’s plan, and like Philadelphia it keeps its market in the middle of the main street. ' +
    'Twice a week farmers bring meat, butter, eggs, fruit and vegetables to sell from stalls under a long roof on brick piers, open on every side so that the air moves and buyers can come in from anywhere. ' +
    'A small brick head house closes one end, with a bell in its cupola to open and close the market and, below, room for the hand-pumped fire engine that towns of this size were buying in the later eighteenth century. ' +
    'It is modelled on the New Market and Head House on Second Street in Philadelphia.',
  materials: ['brick', 'oak timber', 'cedar shingles', 'brick paving'],
  lookFor: [
    { label: 'Brick piers', note: 'Square piers of brick carry the roof. Between them the shed is open on every side.', at: [4.0, 1.6, 3.4] },
    { label: 'Stalls', note: 'Each farmer rented a bench between two piers, and butchers hung meat from hooks on the beams overhead.', at: [-1.2, 1.2, -2.3] },
    { label: 'Head house and cupola', note: 'A bell in the cupola could ring the market open and shut or call out the fire company, whose engine was kept below.', at: [-10.0, 9.6, 0] },
    { label: 'Fire engine', note: 'A hand pump on wheels, worked by men on the long handles either side and filled by a line of leather buckets.', at: [-13.6, 1.9, 0.2] },
    { label: 'Market in the street', note: 'The shed stands in the roadway itself, and farmers’ wagons draw up on either side of it.', at: [6.0, 1.6, 7.6] },
  ],
  modelledOn: 'The New Market and Head House (the Shambles), Second Street, Philadelphia: the market shed of 1745 and the head house of about 1804, used by fire companies. Here the shed is shorter and both are shown together from the start',
  influences: ['penn-grid'],
  build(b) {
    const brick = b.variant === 0 ? P.brickRed : b.pick([P.brickRed, tint(P.brickRed, -0.04), P.brickOrange]);
    const X0 = -7.5; // where the shed meets the head house
    const X1 = 12.8; // the open end
    const ZP = 3.0; // the two rows of piers
    const PH = 2.7; // height of the piers
    const F = 0.2; // the raised brick floor

    // ---- floor: a step of brick paving the length of the shed
    b.box(X1 - X0 + 1.2, F, 2 * ZP + 1.6, tint(brick, -0.08), { at: [(X0 + X1) / 2 + 0.6, 0, 0], jitter: false });
    b.box(X1 - X0 + 1.0, 0.02, 2 * ZP + 1.4, tint(brick, 0.04), { at: [(X0 + X1) / 2 + 0.6, F, 0], jitter: false });

    // ---- the shed: brick piers, oak plates and tie beams, a long shingled roof
    const n = 8;
    const xs: number[] = [];
    for (let i = 0; i < n; i++) xs.push(X0 + 0.9 + (i * (X1 - X0 - 0.9)) / (n - 1));
    for (const x of xs) {
      for (const s of [-1, 1]) {
        b.box(0.52, PH, 0.52, brick, { at: [x, F, s * ZP] });
        b.box(0.66, 0.12, 0.66, tint(brick, 0.05), { at: [x, F + PH - 0.12, s * ZP] });
        b.collider(0.6, 0.6, { at: [x, 0, s * ZP] });
      }
      b.box(0.22, 0.26, 2 * ZP - 0.3, P.oak, { at: [x, F + PH + 0.02, 0] });
    }
    const L = X1 - X0;
    const xm = (X0 + X1) / 2;
    for (const s of [-1, 1]) b.box(L + 0.2, 0.3, 0.3, P.oak, { at: [xm, F + PH, s * ZP] });
    const yR = F + PH + 0.3;
    b.gable(L + 0.6, 2 * ZP + 0.4, 2.3, P.cedarShake, { at: [xm + 0.3, yR, 0], overhang: 0.75, wall: P.clapboardGrey, thick: 0.14 });
    // shingle courses, a few lines along each slope
    for (const s of [-1, 1]) {
      for (const t of [0.25, 0.5, 0.75]) {
        const half = ZP + 0.2 + 0.75;
        b.box(L + 1.8, 0.03, 0.06, tint(P.cedarShake, -0.08), { at: [xm + 0.3, yR - 0.35 + (2.3 + 0.35) * t + 0.14, s * half * (1 - t)], jitter: false });
      }
    }
    // a hook rail under each plate, joints of meat on the butchers' side
    for (const s of [-1, 1]) b.box(L - 0.4, 0.05, 0.05, P.iron, { at: [xm, F + PH - 0.35, s * (ZP - 0.5)] });
    b.loose(() => {
      for (const x of [xs[1] + 0.6, xs[1] + 1.4, xs[2] + 0.9]) b.blob(0.18, P.cladRed, { at: [x, F + PH - 0.75, -(ZP - 0.5)], stretch: [0.8, 1.5, 0.8], detail: 0 });
    });

    // ---- stalls: a bench in each bay on both sides, goods on most of them
    const goodsKinds = [P.crop, P.leaf, P.doorRed, P.leafAutumn, P.cream];
    b.loose(() => {
      for (let i = 0; i < n - 1; i++) {
        const x = (xs[i] + xs[i + 1]) / 2;
        for (const s of [-1, 1]) {
          if ((i + (s > 0 ? 1 : 0)) % 4 === 3) continue; // an empty stall now and then
          const z = s * (ZP - 0.6);
          b.box(2.0, 0.08, 0.8, P.pine, { at: [x, F + 0.8, z] });
          for (const dx of [-0.85, 0.85]) b.box(0.08, 0.8, 0.7, tint(P.pine, -0.1), { at: [x + dx, F, z] });
          if (s < 0 && i < 3) {
            b.box(0.9, 0.12, 0.6, P.cladRed, { at: [x - 0.4, F + 0.88, z] }); // the butchers' end
            b.box(0.6, 0.85, 0.6, P.oakDark, { at: [x + 1.15, F, z - 0.1] }); // chopping block
          } else {
            for (const dx of [-0.6, 0, 0.6]) {
              b.cyl(0.2, 0.14, P.wattle, { at: [x + dx, F + 0.88, z], rTop: 0.25, segs: 6 });
              b.blob(0.17, b.pick(goodsKinds), { at: [x + dx, F + 1.06, z], stretch: [1, 0.45, 1], detail: 0 });
            }
          }
        }
      }
    });
    barrel(b, [xs[4] + 0.6, F, 1.2], 0.8);
    barrel(b, [xs[4] + 1.2, F, 1.3], 0.8);

    // ---- the head house: two storeys of brick, the engine door to the street, a cupola
    const HX0 = -12.6;
    const HW = X0 - HX0 + 0.1;
    const HD = 2 * ZP + 1.8;
    const HH = 6.4;
    const hx = (HX0 + X0 + 0.1) / 2;
    b.box(HW, HH, HD, brick, { at: [hx, 0, 0] });
    b.collider(HW, HD, { at: [hx, 0, 0] });
    b.box(HW + 0.2, 0.25, HD + 0.2, tint(brick, 0.05), { at: [hx, 3.1, 0] }); // belt course
    b.box(HW + 0.3, 0.3, HD + 0.3, P.white, { at: [hx, HH - 0.3, 0] }); // cornice
    b.gable(HW + 0.3, HD + 0.3, 2.6, P.cedarShake, { at: [hx, HH, 0], ridge: 'x', overhang: 0.25, wall: brick, thick: 0.14 });
    // the front to the street: arched engine doors standing open, a window, a lunette in the gable
    const xf = HX0;
    b.panel(2.6, 3.2, P.white, { at: [xf, 0, 0], facing: '-x', shape: 'round', depth: 0.08 });
    b.panel(2.3, 3.0, P.windowDark, { at: [xf, 0, 0], facing: '-x', shape: 'round', depth: 0.1 });
    for (const s of [-1, 1]) b.box(0.08, 2.25, 1.15, P.doorGreen, { at: [xf - 0.55, 0, s * 1.7], rotY: s * 0.5 });
    b.window(1.1, 1.9, { at: [xf, 3.7, 0], facing: '-x', shape: 'round', bars: [3, 4] });
    b.window(1.0, 1.0, { at: [xf, HH + 0.5, 0], facing: '-x', shape: 'circle', frame: P.white });
    // the sides: a door and a window below, two windows above
    for (const s of [-1, 1] as const) {
      const zf = s * (HD / 2);
      const facing = s > 0 ? '+z' : '-z';
      b.panel(1.1, 2.3, P.doorGreen, { at: [hx - 0.9, 0, zf], facing, depth: 0.08 });
      b.panel(1.3, 0.5, P.white, { at: [hx - 0.9, 2.3, zf], facing, shape: 'segmental', depth: 0.07 });
      b.window(1.0, 1.6, { at: [hx + 1.2, 0.9, zf], facing, bars: [3, 4] });
      for (const dx of [-0.9, 1.2]) b.window(1.0, 1.6, { at: [hx + dx, 3.9, zf], facing, bars: [3, 4] });
    }
    // leather fire buckets on pegs by the doors
    b.loose(() => {
      for (let k = 0; k < 4; k++) b.cyl(0.13, 0.32, P.timberBlack, { at: [xf - 0.12, 1.4, -1.9 - k * 0.38], rTop: 0.15, segs: 6 });
    });
    // the cupola: a square base, an open octagonal belfry with its bell, a dome and a vane
    b.group({ at: [hx, HH + 1.75, 0] }, () => {
      b.box(1.5, 1.2, 1.5, P.white);
      b.box(1.7, 0.12, 1.7, P.white, { at: [0, 1.2, 0] });
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2 + Math.PI / 8;
        b.box(0.1, 1.1, 0.1, P.white, { at: [Math.sin(a) * 0.6, 1.32, Math.cos(a) * 0.6] });
      }
      b.lathe([[0.01, 0], [0.22, 0], [0.18, 0.15], [0.12, 0.35], [0.01, 0.4]], P.bronze, { at: [0, 1.75, 0], segs: 8, rot: [Math.PI, 0, 0] });
      b.cyl(0.78, 0.15, P.white, { at: [0, 2.42, 0], segs: 8 });
      b.dome(0.68, P.copperGreen, { at: [0, 2.57, 0], squash: 1.2, segs: 8 });
      b.cyl(0.03, 1.0, P.iron, { at: [0, 3.35, 0], segs: 4 });
      b.box(0.6, 0.2, 0.03, P.gold, { at: [0.15, 4.0, 0] });
    });

    // ---- the engine run out on the street, wagons drawn up beside the shed
    fireEngine(b, [-13.6, 0, 0.1], Math.PI);
    b.collider(2.0, 1.2, { at: [-13.6, 0, 0.1] });
    wagon(b, [5.6, 0, 7.2], 0);
    horse(b, [10.4, 0, 7.2], 0, P.oak, undefined, true);
    b.collider(7.5, 1.6, { at: [7.6, 0, 7.2] });
    wagon(b, [-2.6, 0, -7.0], Math.PI);
    b.collider(3.6, 1.6, { at: [-2.6, 0, -7.0] });
  },
};
