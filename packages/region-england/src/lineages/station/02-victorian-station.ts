import { P, lamp, mix, tint, type Builder, type BuildingDef } from '@ah/kit';
import {
  EDGE,
  OUTER,
  PLAT_Y,
  RAIL_TOP,
  TRACK,
  horseCab,
  ironPlatform,
  paneRects,
  archWindows,
  railing,
  switchback,
  valance,
  viaduct,
  wheels,
  type Stair,
} from './shared';

// the station building at the foot of the viaduct
const BX0 = -19.4;
const BX1 = 8.6;
const BZ0 = -1.2;
const BZ1 = 5.4; // street front
const G = 4.4; // ground storey
const EAVES = 8.2;
const RISE = 2.6;
const BCX = (BX0 + BX1) / 2;
const BCZ = (BZ0 + BZ1) / 2;
const PAV = { x0: -9.4, x1: -1.4, z1: 6.0 }; // the entrance pavilion
// the stair tower: three flights inside, up to a door on to the platform
const TX0 = 8.6;
const TX1 = 20.6;
const TZ0 = OUTER;
const TZ1 = 3.7;
const TOP = 19.8;
const TCX = (TX0 + TX1) / 2;
const TCZ = (TZ0 + TZ1) / 2;
const STAIR: Stair = { x0: TX0 + 0.35, x1: TX1 - 0.35, zBack: TZ0 + 0.35, lanes: 3, laneW: 1.5, landing: 1.5, start: 'west' };
const DOOR_X = 19.5; // the door from the tower on to the platform
// the platform canopy
const CX0 = -16.5;
const CX1 = 16.5;
const CZ0 = -7.72;
const CZ1 = -1.6;
const CY = 19.8; // the foot of its glass ridges

/** A tank engine of the 1880s (an 0-4-4T: four coupled wheels and a trailing bogie) and two six-wheeled coaches, facing -X. */
function tankTrain(b: Builder, x: number): void {
  return b.loose(() => {
    const green = mix(P.doorGreen, P.black, 0.2);
    const lining = P.gold;
    b.group({ at: [x, RAIL_TOP, TRACK] }, () => {
      b.group({ at: [4.8, 0, 0] }, () => {
        b.box(9.2, 0.35, 2.3, P.black, { at: [0, 0.9, 0] });
        b.box(0.3, 0.55, 2.7, P.doorRed, { at: [-4.7, 0.8, 0] });
        b.sym((s) => b.log(0.13, 0.35, P.black, { at: [-5.0, 0.93, s * 0.85], segs: 6 }));
        b.log(0.66, 4.4, green, { at: [-1.6, 1.25, 0], segs: 12 });
        b.box(0.9, 1.6, 1.6, P.black, { at: [-3.9, 1.2, 0] });
        b.cyl(0.22, 1.0, P.black, { at: [-3.9, 2.8, 0], segs: 8 });
        b.cyl(0.32, 0.14, P.black, { at: [-3.9, 3.8, 0], segs: 8 });
        b.cyl(0.3, 0.4, lining, { at: [-1.4, 2.5, 0], segs: 8 });
        b.dome(0.3, lining, { at: [-1.4, 2.9, 0], segs: 8 });
        b.sym((s) => b.box(3.6, 1.35, 0.55, green, { at: [-1.4, 1.25, s * 0.95] })); // side tanks
        b.sym((s) => b.box(3.6, 0.06, 0.02, lining, { at: [-1.4, 2.35, s * 1.23] }));
        b.box(2.0, 2.45, 2.4, green, { at: [1.5, 1.25, 0] }); // cab
        b.box(2.4, 0.1, 2.55, P.black, { at: [1.6, 3.7, 0] });
        b.sym((s) => b.panel(0.55, 0.9, P.black, { at: [1.6, 1.9, s * 1.2], facing: s > 0 ? '+z' : '-z', depth: 0.03 }));
        b.sym((s) => b.panel(0.32, 0.32, P.windowDark, { at: [0.49, 3.0, s * 0.55], facing: '-x', shape: 'circle', glow: false }));
        b.box(1.6, 1.6, 2.3, green, { at: [3.4, 1.25, 0] }); // coal bunker
        b.box(1.4, 0.25, 2.0, P.black, { at: [3.35, 2.85, 0] });
        for (const wx of [-2.6, -0.4]) wheels(b, wx, 0.85, green);
        for (const wx of [2.9, 4.0]) wheels(b, wx, 0.45, P.black);
        b.sym((s) => b.box(2.4, 0.1, 0.07, P.steel, { at: [-1.5, 0.82, s * 0.88] }));
      });
      const teak = mix(P.oak, P.cedar, 0.55);
      for (const cx of [14.4, 24.0]) {
        b.group({ at: [cx, 0, 0] }, () => {
          const L = 9.2;
          b.box(L + 0.3, 0.3, 2.3, P.black, { at: [0, 0.85, 0] });
          b.box(L, 2.05, 2.6, teak, { at: [0, 1.1, 0] });
          b.vault(2.7, L + 0.1, mix(P.black, P.lead, 0.5), { at: [0, 3.15, 0], axis: 'x', squash: 0.25, segs: 8 });
          for (const s of [-1, 1] as const) {
            const doors: [number, number, number, number][] = [];
            const panes: [number, number, number, number][] = [];
            for (let i = 0; i < 5; i++) {
              const dx = -L / 2 + (i + 0.5) * (L / 5);
              doors.push([dx, 1.25, 0.72, 1.75]);
              panes.push([dx, 2.15, 0.44, 0.6], [dx - 0.62, 2.2, 0.38, 0.5], [dx + 0.62, 2.2, 0.38, 0.5]);
            }
            paneRects(b, doors, tint(teak, -0.1), s * 1.31, s);
            paneRects(b, panes, P.windowDark, s * 1.32, s);
          }
          for (const wx of [-3.4, 0, 3.4]) wheels(b, wx, 0.5, P.black);
          for (const lx of [-3.0, 0, 3.0]) b.cyl(0.11, 0.25, P.black, { at: [lx, 3.75, 0], segs: 4 }); // lamp tops
        });
      }
    });
  });
}

export const victorianStation: BuildingDef = {
  id: 'victorian-station',
  name: 'Victorian high-level station',
  style: 'High Victorian, polychrome brick',
  date: 'c. 1885',
  summary:
    'By the 1880s the little station could not cope with the trains, the excursion crowds and the people now going to work by rail every day, and the company rebuilt it. ' +
    'The new building is long and confident, of red brick banded and arched with yellow, with the booking hall and parcels office below and the stationmaster’s rooms above, and a glass awning on iron columns over the pavement where the cabs set down. ' +
    'A brick stair tower with the station clock takes passengers up to a platform widened on tall cast-iron columns and roofed in ridge-and-furrow glass behind a saw-tooth timber valance. Points and signals are worked from a signal box at the platform end, interlocked so that no two conflicting routes can be set, which the Regulation of Railways Act made compulsory on passenger lines in 1889.',
  materials: ['red and yellow brick', 'Welsh slate', 'cast-iron columns and girders', 'glass', 'painted timber'],
  influences: ['industrial-export'],
  lookFor: [
    { label: 'Polychrome brick', note: 'Red brick with bands and arch heads of yellow brick: the High Victorian taste for colour built into the wall, cheap once the railways carried bricks from anywhere.', at: [-5.4, 6.4, PAV.z1 + 0.3] },
    { label: 'Glazed awning', note: 'A glass roof on cast-iron columns over the pavement, so that passengers stepping out of a cab stay dry.', at: [-14.2, 4.4, 8.6] },
    { label: 'Stair tower and clock', note: 'Three flights of stairs inside climb fifteen metres from the booking hall to the platform; the clock on the tower can be seen from the street.', at: [TCX, 17.2, TZ1 + 0.4] },
    { label: 'Ridge-and-furrow canopy', note: 'Small glass roofs side by side, the system Joseph Paxton developed and used at the Crystal Palace, edged with a saw-tooth valance of boards that sheds the rain.', at: [-2.0, CY + 1.0, CZ1 + 0.4] },
    { label: 'Signal box', note: 'The signalman works every point and signal from a frame of levers, interlocked so that he cannot set conflicting routes.', at: [-19.3, 19.5, -2.0] },
  ],
  build(b) {
    const red = tint(P.brickRed, b.range(-0.03, 0.02));
    const yellow = P.brickYellow;
    const slate = P.slateBlue;
    const iron = mix(P.castIron, P.doorGreen, 0.3);
    const timber = b.pick([mix(P.cream, P.oak, 0.2), mix(P.doorGreen, P.cream, 0.55)]);
    const frame = P.cream;

    viaduct(b);
    ironPlatform(b);

    // ------------------------------------------------ the building
    b.box(BX1 - BX0, EAVES, BZ1 - BZ0, red, { at: [BCX, 0, BCZ] });
    for (const [y, h] of [[0, 0.9], [G - 0.1, 0.35], [EAVES - 0.45, 0.45]]) {
      b.box(BX1 - BX0 + 0.12, h, BZ1 - BZ0 + 0.12, yellow, { at: [BCX, y, BCZ] });
    }
    b.gable(BX1 - BX0, BZ1 - BZ0, RISE, slate, { at: [BCX, EAVES, BCZ], overhang: 0.35, wall: red });
    // the entrance pavilion, gabled to the street
    const pw = PAV.x1 - PAV.x0;
    const pcx = (PAV.x0 + PAV.x1) / 2;
    b.box(pw, EAVES, PAV.z1 - BZ1, red, { at: [pcx, 0, (BZ1 + PAV.z1) / 2] });
    for (const [y, h] of [[0, 0.9], [G - 0.1, 0.35], [EAVES - 0.45, 0.45]]) b.box(pw + 0.12, h, PAV.z1 - BZ1 + 0.12, yellow, { at: [pcx, y, (BZ1 + PAV.z1) / 2] });
    b.gable(pw, PAV.z1 - BCZ, RISE, slate, { at: [pcx, EAVES, (PAV.z1 + BCZ) / 2], ridge: 'z', overhang: 0.35, wall: red });
    b.panel(1.4, 1.4, yellow, { at: [pcx, EAVES + 0.45, PAV.z1], shape: 'circle', depth: 0.04 });
    b.panel(1.0, 1.0, P.windowDark, { at: [pcx, EAVES + 0.65, PAV.z1], shape: 'circle', depth: 0.07 });
    for (const x of [-7.6, -5.4, -3.2]) {
      b.panel(1.9, 3.5, yellow, { at: [x, 0.2, PAV.z1], shape: 'round', depth: 0.03 });
      b.panel(1.5, 3.2, P.doorGreen, { at: [x, 0.2, PAV.z1 + 0.03], shape: 'round', depth: 0.05 });
      b.panel(1.2, 0.6, P.windowDark, { at: [x, 2.65, PAV.z1 + 0.08], shape: 'round', depth: 0.03 });
    }
    archWindows(b, [-7.6, -5.4, -3.2].map((x) => [x, G + 0.7, 1.1, 2.1]), PAV.z1, 1, yellow, frame);
    // windows of the wings, front and back, and the west end
    const two = (xs: number[]): [number, number, number, number][] => xs.flatMap((x) => [[x, 1.15, 1.25, 2.5], [x, G + 0.7, 1.1, 2.1]] as [number, number, number, number][]);
    archWindows(b, two([-17.4, -14.3, -11.2, 0.4, 3.5, 6.6]), BZ1, 1, yellow, frame);
    archWindows(b, two([-15.4, -9.4, -3.4, 2.6]), BZ0, -1, yellow, frame);
    b.group({ at: [BX0, 0, BCZ], rotY: -Math.PI / 2 }, () => archWindows(b, two([-1.5, 1.5]), 0, 1, yellow, frame));
    for (const x of [-16.0, pcx, 4.2]) b.chimney(0.9, 2.2, 0.7, red, { at: [x, EAVES + 1.3, BCZ], pots: 2 });
    // enamel advertising signs beside the doors
    for (const [x, c] of [[-10.3, P.doorBlue], [-0.5, P.doorYellow]] as const) {
      b.panel(0.9, 1.2, P.white, { at: [x, 1.3, BZ1], depth: 0.03 });
      b.panel(0.78, 1.08, c, { at: [x, 1.36, BZ1 + 0.03], depth: 0.03 });
    }
    b.collider(BX1 - BX0, BZ1 - BZ0, { at: [BCX, 0, BCZ] });
    b.collider(pw, PAV.z1 - BZ1, { at: [pcx, 0, (BZ1 + PAV.z1) / 2] });

    // ------------------------------------------------ the glass awning over the pavement
    const AZ1 = 8.8;
    b.box(BX1 - BX0 + 12, 0.05, AZ1 - BZ1 + 0.4, P.paving, { at: [BCX + 6, 0, (BZ1 + AZ1) / 2 + 0.2] });
    b.beam([BCX, G + 0.05, BZ1 + 0.05], [BCX, 3.85, AZ1], BX1 - BX0 - 0.4, 0.06, mix(P.glass, P.white, 0.35), { mat: 'glass' });
    for (let x = BX0 + 0.4; x <= BX1 - 0.3; x += 2.3) b.beam([x, G + 0.12, BZ1], [x, 3.92, AZ1], 0.06, 0.1, iron);
    b.box(BX1 - BX0 - 0.4, 0.25, 0.14, iron, { at: [BCX, 3.65, AZ1] });
    valance(b, BX0 + 0.2, BX1 - 0.2, 3.65, AZ1 + 0.08, timber, { board: 0.25, tooth: 0.22, pitch: 0.4 });
    for (let x = BX0 + 1.0; x < BX1; x += 4.6) {
      b.cyl(0.09, 3.65, iron, { at: [x, 0, AZ1 - 0.05], segs: 6 });
      b.box(0.3, 0.3, 0.3, iron, { at: [x, 0, AZ1 - 0.05] });
      b.beam([x, 2.9, AZ1 - 0.05], [x, 3.65, AZ1 - 1.1], 0.05, 0.1, iron);
    }

    // ------------------------------------------------ the stair tower
    b.box(TX1 - TX0, TOP, TZ1 - TZ0, red, { at: [TCX, 0, TCZ] });
    for (const y of [0, G - 0.1, 9.9, 14.2]) b.box(TX1 - TX0 + 0.12, y === 0 ? 0.9 : 0.35, TZ1 - TZ0 + 0.12, yellow, { at: [TCX, y, TCZ] });
    b.box(TX1 - TX0 + 0.5, 0.5, TZ1 - TZ0 + 0.5, yellow, { at: [TCX, TOP - 0.5, TCZ] }); // corbelled cornice
    b.hip(TX1 - TX0 + 0.5, TZ1 - TZ0 + 0.5, 2.3, slate, { at: [TCX, TOP, TCZ], overhang: 0.2 });
    b.box(TX1 - TX0 - 5.2, 0.45, 0.06, iron, { at: [TCX, TOP + 2.3, TCZ] }); // cresting on the ridge
    b.group({ at: [TCX, 0, TZ1] }, () => {
      archWindows(b, [-3.2, 0, 3.2].flatMap((x) => [7.0, 12.2].map((y) => [x, y, 1.0, 2.4] as [number, number, number, number])), 0, 1, yellow, frame);
      archWindows(b, [[-0.6, 1.6, 1.0, 2.4], [2.6, 1.6, 1.0, 2.4]], 0, 1, yellow, frame);
      b.panel(2.6, 2.6, yellow, { at: [0, 15.6, 0], shape: 'circle', depth: 0.04 });
      b.panel(2.0, 2.0, P.castIron, { at: [0, 15.9, 0.02], shape: 'circle', depth: 0.06 });
      b.panel(1.75, 1.75, P.white, { at: [0, 16.02, 0.02], shape: 'circle', depth: 0.09 });
      b.box(0.08, 0.7, 0.03, P.black, { at: [0, 16.85, 0.12] });
      b.box(0.5, 0.08, 0.03, P.black, { at: [-0.25, 16.9, 0.12] });
      // the way in, at the foot of the first flight
      b.panel(1.7, 3.4, yellow, { at: [-TCX + 9.7, 0.2, 0], shape: 'round', depth: 0.03 });
      b.panel(1.3, 3.1, P.windowDark, { at: [-TCX + 9.7, 0.2, 0.03], shape: 'round', depth: 0.05 });
    });
    b.group({ at: [TX1, 0, TCZ], rotY: Math.PI / 2 }, () => {
      archWindows(b, [3.0, 9.0, 14.6].map((y) => [0, y, 0.9, 2.2]), 0, 1, yellow, frame);
    });
    b.group({ at: [TCX, 0, TZ0], rotY: Math.PI }, () => {
      archWindows(b, [[-3, 5.5, 0.9, 2.2], [3, 5.5, 0.9, 2.2], [-3, 11.0, 0.9, 2.2], [3, 11.0, 0.9, 2.2]], 0, 1, yellow, frame);
      b.panel(1.7, 2.9, yellow, { at: [TCX - DOOR_X, PLAT_Y - 0.05, 0], shape: 'round', depth: 0.03 });
      b.panel(1.3, 2.6, P.doorGreen, { at: [TCX - DOOR_X, PLAT_Y, 0.03], shape: 'round', depth: 0.05 });
    });
    switchback(b, STAIR);
    b.deck(1.3, 0.4, PLAT_Y, { at: [DOOR_X, 0, TZ0 + 0.17] });
    b.collider(DOOR_X - 0.65 - TX0, 0.35, { at: [(TX0 + DOOR_X - 0.65) / 2, 0, TZ0 + 0.175] });
    b.collider(TX1 - DOOR_X - 0.65, 0.35, { at: [(TX1 + DOOR_X + 0.65) / 2, 0, TZ0 + 0.175] });
    b.collider(0.45, 0.35, { at: [TX0 + 0.225, 0, TZ1 - 0.175] });
    b.collider(TX1 - 10.35, 0.35, { at: [(TX1 + 10.35) / 2, 0, TZ1 - 0.175] });
    b.collider(0.35, TZ1 - TZ0, { at: [TX1 - 0.175, 0, TCZ] });
    b.collider(0.35, TZ1 - TZ0, { at: [TX0 + 0.175, 0, TCZ] });

    // ------------------------------------------------ the platform: canopy, signal box, furniture
    railing(b, -21, TX0, OUTER - 0.12, PLAT_Y, iron, { h: 1.1, step: 2.4, rails: 3 });
    for (const x of [-20.9, 20.9]) b.group({ at: [x, 0, 0], rotY: Math.PI / 2 }, () => railing(b, -OUTER + 0.15, -EDGE - 0.6, 0, PLAT_Y, iron, { h: 1.1, step: 1.5, rails: 3 }));
    for (const [x, c] of [[-13.6, P.doorBlue], [-12.4, P.doorRed], [-2.0, P.doorYellow], [5.2, P.doorBlue]] as const) {
      b.box(0.9, 0.65, 0.03, P.white, { at: [x, PLAT_Y + 0.25, OUTER - 0.17] });
      b.box(0.8, 0.55, 0.03, c, { at: [x, PLAT_Y + 0.3, OUTER - 0.19] });
    }
    const cxs = [-15, -10, -5, 0, 5, 10, 15];
    for (const x of cxs) {
      b.box(0.3, 0.3, 0.3, iron, { at: [x, PLAT_Y, -4.66] });
      b.cyl(0.11, CY - PLAT_Y - 0.4, iron, { at: [x, PLAT_Y, -4.66], segs: 6 });
      b.box(0.15, 0.3, CZ1 - CZ0, iron, { at: [x, CY - 0.3, (CZ0 + CZ1) / 2] });
      b.sym((s) => b.beam([x, CY - 1.3, -4.66], [x, CY - 0.3, -4.66 + s * 2.4], 0.07, 0.12, iron));
    }
    b.box(CX1 - CX0, 0.3, 0.2, iron, { at: [0, CY - 0.35, -4.66] });
    const glassRoof = mix(P.glass, P.white, 0.3);
    const nb = 11;
    for (let i = 0; i < nb; i++) {
      const x = CX0 + ((i + 0.5) * (CX1 - CX0)) / nb;
      b.gable((CX1 - CX0) / nb, CZ1 - CZ0, 0.9, glassRoof, { at: [x, CY, (CZ0 + CZ1) / 2], ridge: 'z', wall: timber, thick: 0.06 });
    }
    valance(b, CX0, CX1, CY + 0.05, CZ0 - 0.02, timber);
    valance(b, CX0, CX1, CY + 0.05, CZ1 + 0.02, timber);
    for (const x of [-12.5, 7.5]) b.group({ at: [x, PLAT_Y, -2.35], scale: 0.85 }, () => lamp(b, 'gas', [0, 0, 0], 0));
    b.loose(() => {
      for (const x of [-5.5, 2.5, 12.5]) b.box(2.0, 0.45, 0.5, timber, { at: [x, PLAT_Y, -2.3] });
    });
    // the running-in board with the station's name
    b.group({ at: [-10, PLAT_Y, -2.3] }, () => {
      b.sym((s) => b.box(0.12, 2.3, 0.12, iron, { at: [s * 1.9, 0, 0] }));
      b.box(4.2, 0.85, 0.1, P.black, { at: [0, 1.6, 0] });
      b.box(3.9, 0.6, 0.12, P.white, { at: [0, 1.72, 0] });
    });

    // the signal box at the west end, and the starting signal
    b.group({ at: [-19.3, PLAT_Y, -3.6] }, () => {
      b.box(3.0, 1.3, 2.8, timber);
      b.box(2.9, 1.25, 2.7, P.windowDark, { at: [0, 1.3, 0] });
      for (const [x, z] of [[-1.45, -1.35], [1.45, -1.35], [-1.45, 1.35], [1.45, 1.35]]) b.box(0.12, 1.25, 0.12, timber, { at: [x, 1.3, z] });
      b.box(3.1, 0.15, 2.9, timber, { at: [0, 2.55, 0] });
      b.hip(3.5, 3.3, 1.0, slate, { at: [0, 2.7, 0], overhang: 0.1 });
      b.cyl(0.1, 1.4, P.black, { at: [0.9, 3.0, 0.6], segs: 6 });
    });
    b.group({ at: [-20.4, PLAT_Y, -7.6] }, () => {
      b.box(0.28, 6.0, 0.28, P.white);
      b.cone(0.2, 0.45, P.black, { at: [0, 6.0, 0], segs: 4 });
      b.box(0.07, 0.3, 1.3, P.doorRed, { at: [0, 5.2, 0.75] });
      b.box(0.09, 0.3, 0.16, P.white, { at: [0, 5.2, 1.15] });
      b.box(0.28, 0.35, 0.28, P.black, { at: [0, 4.4, 0.3] });
      b.panel(0.15, 0.15, P.neonRed, { at: [0.15, 4.5, 0.3], facing: '+x', shape: 'circle' });
    });

    // ------------------------------------------------ the forecourt
    b.box(42, 0.04, 12 - AZ1 - 0.4, P.cobble, { at: [0, 0, (12 + AZ1 + 0.4) / 2] });
    for (const x of [-12, 4]) lamp(b, 'gas', [x, 0, 10.9], 0);
    horseCab(b, [-17.6, 0, 10.6], 0, mix(P.oakDark, P.black, 0.3));

    tankTrain(b, -14.2);
  },
};
