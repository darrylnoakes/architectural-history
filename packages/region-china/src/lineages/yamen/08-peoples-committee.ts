import { P, mix, tint, type BuildingDef } from '@ah/kit';
import { Flat, flagpole, plaque, type V3 } from './shared';

/*
 * Stands alone on a plot of 44 x 30: the front (+Z) on a road, the forecourt between the road and
 * the block. Nothing is needed at the back or the sides.
 */

/** Thirteen bays of 2.8 m across, the middle three brought forward as the entrance bay. */
const NB = 13;
const BW = 2.8;
const W = NB * BW;
const Z0 = -12.5;
const FZ = 0.5;
const D = FZ - Z0;
const ZC = (Z0 + FZ) / 2;
const PL = 0.6;
const FL = 3.9;
const TOP = PL + FL * 3;
/** The entrance bay: three bays wide, a metre forward, its parapet higher. */
const CW = BW * 3;
const CZ = FZ + 1.0;
const CTOP = TOP + 1.6;
const GATE_Z = 14.4;

/** A five-pointed star as an outline in the XY plane, centred on the origin. */
function star(r: number): [number, number][] {
  const pts: [number, number][] = [];
  for (let i = 0; i < 10; i++) {
    const a = Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r * 0.4 : r;
    pts.push([Math.cos(a) * rr, Math.sin(a) * rr]);
  }
  return pts;
}

export const peoplesCommittee: BuildingDef = {
  id: 'peoples-committee',
  name: 'People’s Committee offices',
  style: 'Early People’s Republic (Soviet-influenced)',
  date: '1955',
  summary:
    'After 1949 the county was governed by a People’s Government, from 1955 by a People’s Committee, and in the first years its offices went wherever there was room, often in the old ones. When it built for itself, it built like this: three storeys of brick rendered grey, strictly symmetrical, the middle bays brought forward round the entrance and carried up above the parapet to hold a red star. ' +
    'The windows are tall, the ornament is a cornice and a few bands, and the roof is flat. In 1955 the “big roof” of the revival manner was attacked in the press as a waste of the people’s money, and offices of the following years went without one. ' +
    'In front, a forecourt with a flagpole, a gate with the committee’s name board, and the bicycles of the staff.',
  materials: ['brick', 'grey cement render', 'reinforced concrete floors and canopy', 'timber windows', 'terrazzo steps'],
  lookFor: [
    { label: 'Red star on the parapet', note: 'The middle bays rise above the roof line to a raised parapet carrying a red star, where an older building would have had a plaque or a gable.', at: [0, CTOP + 1.2, CZ + 0.2] },
    { label: 'No curved roof', note: 'A flat roof behind a parapet. The tiled “big roof” had been condemned as waste in 1955.', at: [-12, TOP + 0.6, FZ] },
    { label: 'Tall windows in a symmetrical front', note: 'Thirteen bays of tall windows, the same on either side of the entrance, the first floor the tallest.', at: [-9.8, PL + FL + 1.5, FZ + 0.05] },
    { label: 'Entrance bay', note: 'Three bays brought forward round the door, with a concrete canopy over the steps and a balcony above, from which a speaker could address the forecourt.', at: [0, PL + FL + 0.4, CZ + 1.6] },
    { label: 'Forecourt and flagpole', note: 'The national flag over a paved forecourt; the name board hangs on the gate pier.', at: [0, 8, 9] },
  ],
  modelledOn:
    'No single building: the type of the county and city government offices built across China in the mid 1950s, symmetrical, rendered and flat-roofed after the campaign of 1955 against the “big roof”, with elements borrowed from Soviet practice of the time',
  influences: ['soviet-model'],
  build(b) {
    const render = mix(P.cementRender, P.greyBrick, 0.25);
    const band = tint(render, -0.07);
    const light = tint(render, 0.08);
    const frame = mix(P.doorGreen, P.cementRender, 0.3);
    const f = new Flat(b);
    const xs = Array.from({ length: NB }, (_, i) => -W / 2 + BW * (i + 0.5));

    // ------------------------------------------------ the block: plinth, three storeys, cornice and parapet
    b.box(W + 0.5, PL, D + 0.5, P.jinshanGranite, { at: [0, 0, ZC] });
    b.box(W, FL * 3, D, render, { at: [0, PL, ZC] });
    // ground floor: a band at the first floor and a sill band below the second-floor windows
    b.box(W + 0.16, 0.32, D + 0.16, band, { at: [0, PL + FL - 0.1, ZC] });
    b.box(W + 0.1, 0.14, D + 0.1, band, { at: [0, PL + FL * 2 + 0.75, ZC] });
    // cornice and parapet
    b.box(W + 0.7, 0.4, D + 0.7, light, { at: [0, TOP - 0.2, ZC] });
    b.box(W + 0.2, 1.0, 0.3, render, { at: [0, TOP + 0.2, FZ - 0.05] });
    b.box(W + 0.2, 1.0, 0.3, render, { at: [0, TOP + 0.2, Z0 + 0.05] });
    b.sym((s) => b.box(0.3, 1.0, D - 0.4, render, { at: [s * (W / 2 - 0.05), TOP + 0.2, ZC] }));
    b.box(W + 0.36, 0.12, 0.46, band, { at: [0, TOP + 1.2, FZ - 0.05] });
    b.box(W + 0.36, 0.12, 0.46, band, { at: [0, TOP + 1.2, Z0 + 0.05] });
    b.sym((s) => b.box(0.46, 0.12, D - 0.4, band, { at: [s * (W / 2 - 0.05), TOP + 1.2, ZC] }));
    // the roof behind the parapet: an asphalt deck, a stair housing and a water tank
    b.box(W - 0.4, 0.05, D - 0.4, P.asphalt, { at: [0, TOP + 0.2, ZC], jitter: false });
    b.box(4.2, 2.4, 3.4, render, { at: [-11, TOP + 0.2, ZC - 2] });
    b.box(2.4, 1.6, 2.0, P.concreteDark, { at: [11, TOP + 0.2, ZC - 2.6] });
    // rustication lines on the ground floor, front and back
    for (const [z, face] of [[FZ, '+z'], [Z0, '-z']] as const) {
      for (const v of [0.9, 1.8, 2.7]) {
        for (const s of [-1, 1]) f.rect(band, [s * (CW / 2 + (W / 2 - CW / 2) / 2), PL, z], face, 0, v, W / 2 - CW / 2, 0.05, 0.03);
      }
    }

    // ------------------------------------------------ the windows: tall, timber framed, the first floor tallest
    const win = { frame, glass: P.windowDark, bars: [2, 4] as [number, number] };
    const vs = [0.9, FL + 0.7, FL * 2 + 0.9];
    const hs = [2.2, 2.7, 2.2];
    for (const x of xs) {
      const mid = Math.abs(x) < CW / 2;
      for (const [z, face] of [[mid ? CZ : FZ, '+z'], [Z0, '-z']] as const) {
        for (let k = 0; k < 3; k++) {
          if (face === '+z' && mid && k === 0) continue;
          if (face === '-z' && Math.abs(x) < 1 && k === 0) {
            f.window([x, PL, z], face, 0, 0, 1.6, 2.6, { frame, glass: P.windowDark, bars: [2, 2] });
            continue;
          }
          f.window([x, PL, z], face, 0, vs[k], 1.5, hs[k], win);
          // a moulded sill under each window
          f.rect(light, [x, PL, z], face, 0, vs[k] - 0.14, 1.8, 0.14, 0.06);
        }
      }
    }
    for (const z of [-9.2, -6, -2.8]) {
      for (const s of [-1, 1]) {
        const face = s > 0 ? '+x' : '-x';
        for (let k = 0; k < 3; k++) f.window([s * W / 2, PL, z], face, 0, vs[k], 1.5, hs[k], win);
      }
    }
    b.collider(W + 0.5, D + 0.5, { at: [0, 0, ZC] });

    // ------------------------------------------------ the entrance bay: forward, higher, with pilasters, a balcony and the star
    b.box(CW, TOP + 1.2 - PL, CZ - FZ + 0.1, render, { at: [0, PL, (FZ + CZ) / 2 - 0.05] });
    b.box(CW + 0.5, PL, CZ - FZ + 0.4, P.jinshanGranite, { at: [0, 0, (FZ + CZ) / 2] });
    // four flat pilasters through the upper floors
    for (const x of [-CW / 2, -BW / 2, BW / 2, CW / 2]) b.box(0.6, FL * 2 + 0.2, 0.22, light, { at: [x, PL + FL, CZ + 0.05] });
    // the raised parapet: a stepped attic carrying the star
    b.box(CW + 0.6, 0.4, 0.5, light, { at: [0, TOP - 0.2, CZ] });
    b.box(CW, CTOP - TOP, 0.6, render, { at: [0, TOP + 0.2, CZ - 0.2] });
    b.box(BW + 0.6, 1.0, 0.6, render, { at: [0, CTOP, CZ - 0.2] });
    b.box(CW + 0.3, 0.14, 0.75, band, { at: [0, CTOP, CZ - 0.2] });
    b.box(BW + 0.9, 0.14, 0.75, band, { at: [0, CTOP + 1.0, CZ - 0.2] });
    b.extrude(star(0.85), 0.16, P.sloganRed, { at: [0, CTOP + 0.95, CZ + 0.1] });
    // a red board with gold characters on the attic: the slogan of the day
    plaque(b, f, [0, TOP + 0.38, CZ + 0.1], '+z', CW - 1.6, 0.8, P.sloganRed, P.gold);
    // doors under a concrete canopy; tall windows and a balcony above
    f.window([0, PL, CZ], '+z', 0, 0, 2.4, 3.0, { frame, glass: P.windowDark, bars: [3, 3] });
    for (const s of [-1, 1]) f.window([s * BW, PL, CZ], '+z', 0, 0.9, 1.5, 2.2, win);
    b.box(CW - 0.6, 0.28, 2.6, P.concreteWhite, { at: [0, PL + 3.3, CZ + 1.3] });
    for (const s of [-1, 1]) b.box(0.4, 3.3, 0.4, light, { at: [s * (CW / 2 - 0.8), PL, CZ + 2.3] });
    // balcony slab and balustrade on the second floor
    b.box(CW - 1.6, 0.22, 1.1, P.concreteWhite, { at: [0, PL + FL * 2 - 0.1, CZ + 0.55] });
    b.box(CW - 1.6, 0.9, 0.14, light, { at: [0, PL + FL * 2 + 0.12, CZ + 1.03] });
    for (const s of [-1, 1]) b.box(0.14, 0.9, 1.0, light, { at: [s * (CW / 2 - 0.87), PL + FL * 2 + 0.12, CZ + 0.55] });
    // steps up to the door
    b.stairs(CW - 1.2, PL, 1.6, 4, P.concreteWhite, { at: [0, 0, CZ + 2.7] });
    b.collider(CW + 0.5, CZ - FZ + 3.6, { at: [0, 0, (FZ + CZ) / 2 + 1.6] });
    // a light over the door
    b.box(0.3, 0.25, 0.3, P.windowLit, { at: [0, PL + 3.0, CZ + 1.3] });
    b.light([0, 2.6, CZ + 2.5], 5, 0xffe2b0);

    // ------------------------------------------------ the forecourt: paving, lawns, the flag, the bicycles
    b.box(CW + 4, 0.06, GATE_Z - CZ - 3.4, P.concrete, { at: [0, 0, (CZ + 3.4 + GATE_Z) / 2], jitter: false });
    b.box(W + 2, 0.06, 2.2, P.concrete, { at: [0, 0, FZ + 1.6], jitter: false });
    for (const s of [-1, 1]) {
      b.box(10.5, 0.12, 8.6, P.grass, { at: [s * (CW / 2 + 2 + 5.25 + 0.5), 0, 8.6], jitter: false });
      b.box(10.9, 0.22, 0.2, P.concreteWhite, { at: [s * (CW / 2 + 2 + 5.25 + 0.5), 0, 12.9] });
    }
    flagpole(b, [0, 0, 9.2], 14, P.sloganRed, P.concreteWhite);
    // the five yellow stars of the national flag in the canton: one large, four small in an arc beside it.
    // The flag is 2.1 by 1.4 m, centred 1.08 m from the pole and turned 0.18 rad; the stars sit in its plane.
    const FLAG_TOP = 14 - 1.2 + 1.4;
    const onFlag = (lx: number, down: number, r: number): void => {
      b.loose(() => {
        b.extrude(star(r), 0.06, P.gold, {
          at: [1.08 + lx * Math.cos(0.18), FLAG_TOP - down, 9.2 - lx * Math.sin(0.18) - 0.03],
          rot: [0, 0.18, 0],
        });
      });
    };
    onFlag(-0.7, 0.35, 0.21);
    for (const [lx, down] of [[-0.35, 0.14], [-0.21, 0.28], [-0.21, 0.49], [-0.35, 0.63]]) onFlag(lx, down, 0.075);
    // bicycles in a row on the west side, under a pent shelter
    const bx = -W / 2 + 1.2;
    b.box(9.2, 0.12, 2.0, P.steelRoofBlue, { at: [bx + 4.6, 2.2, 4.0], rot: [0.08, 0, 0] });
    for (const x of [bx + 0.1, bx + 9.1]) for (const z of [3.2, 4.8]) b.cyl(0.05, 2.2, P.steel, { at: [x, 0, z], segs: 4 });
    for (let i = 0; i < 9; i++) bicycle(b, [bx + 0.6 + i * 0.95, 0, 4.0], b.pick([P.doorBlack, P.doorBlack, P.iron, tint(P.doorBlue, -0.2)]));

    // ------------------------------------------------ the compound wall and the gate on the road
    const wall = tint(render, 0.04);
    for (const s of [-1, 1]) {
      b.box(21.6 - 4.2, 1.8, 0.3, wall, { at: [s * (4.2 + 21.6) / 2, 0, GATE_Z] });
      b.box(0.3, 1.8, GATE_Z + 14.6, wall, { at: [s * 21.6, 0, (GATE_Z - 14.6) / 2] });
      b.collider(21.6 - 4.2, 0.3, { at: [s * (4.2 + 21.6) / 2, 0, GATE_Z] });
      b.collider(0.3, GATE_Z + 14.6, { at: [s * 21.6, 0, (GATE_Z - 14.6) / 2] });
      // gate piers, square, with a ball lamp
      b.box(1.1, 2.9, 1.1, light, { at: [s * 3.9, 0, GATE_Z] });
      b.box(1.3, 0.2, 1.3, band, { at: [s * 3.9, 2.9, GATE_Z] });
      b.sphere(0.22, P.windowLit, { at: [s * 3.9, 3.3, GATE_Z], segs: 6 });
      b.light([s * 3.9, 3.2, GATE_Z + 0.4], 4, 0xfff0cc);
    }
    b.box(43.2, 1.8, 0.3, wall, { at: [0, 0, -14.6] });
    b.collider(43.2, 0.3, { at: [0, 0, -14.6] });
    // the name board: white with black characters, hung vertically on the west pier
    const board: V3 = [-3.9, 0.35, GATE_Z + 0.57];
    plaque(b, f, board, '+z', 0.55, 2.1, P.whiteRender, P.doorBlack);
    // trees: planes along the forecourt
    for (const s of [-1, 1]) {
      b.tree(7.5, { at: [s * 8, 0, 11.4] });
      b.tree(7, { at: [s * 18.6, 0, 11.4] });
    }
    b.tree(6.5, { at: [16, 0, -13] });
    f.flush();
  },
};

/** A bicycle standing along Z: two wheels and a dark frame. */
function bicycle(b: Parameters<BuildingDef['build']>[0], at: V3, color: number): void {
  return b.loose(() => {
    for (const dz of [-0.52, 0.52]) b.cyl(0.33, 0.04, P.doorBlack, { at: [at[0], at[1] + 0.33, at[2] + dz], rot: [0, 0, Math.PI / 2], segs: 8, jitter: false });
    b.beam([at[0], at[1] + 0.35, at[2] - 0.52], [at[0], at[1] + 0.8, at[2] + 0.1], 0.04, 0.04, color);
    b.beam([at[0], at[1] + 0.8, at[2] + 0.1], [at[0], at[1] + 0.35, at[2] + 0.52], 0.04, 0.04, color);
    b.beam([at[0], at[1] + 0.8, at[2] - 0.3], [at[0], at[1] + 0.85, at[2] + 0.35], 0.04, 0.04, color);
  });
}
