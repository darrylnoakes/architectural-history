import { P, car, mix, tint, type Builder, type BuildingDef } from '@ah/kit';
import {
  ARCHES,
  EDGE,
  FACE,
  OPEN_STAIR,
  OUTER,
  PLAT_Y,
  RAIL_TOP,
  SIGN_AT,
  TRACK,
  archOutline,
  carPark,
  doubleArrowSign,
  flightSteps,
  ironPlatform,
  onFlight,
  paneRects,
  railing,
  switchback,
  viaduct,
  wheels,
  type XY,
} from './shared';

// the lift tower beside the stair
const LX = 7.1;
const LZ = -0.15;
const LW = 2.6;
const LTOP = PLAT_Y + 3.4;
// the platform canopy
const KX0 = -12.2;
const KX1 = 12.2;
const KZ0 = -7.6;
const KZ1 = -1.8;
const KY = 19.5;
// the stair's roof
const SROOF = PLAT_Y + 3.2;

/**
 * One car of a two-car diesel unit of the 1990s, its cab at local -X: a yellow nose with a raked
 * windscreen, a pale body with a coloured band, sliding plug doors and bogies.
 */
function unitCar(b: Builder, body: number, band: number): void {
  return b.loose(() => {
    const L = 19.6;
    const W = 2.8;
    const H = 3.85;
    const x0 = -L / 2;
    const nose: XY[] = [[x0 + 0.05, 0.6], [x0 + 1.7, 0.6], [x0 + 1.7, H], [x0 + 0.95, H], [x0 + 0.15, 2.3], [x0, 1.5]];
    b.extrude(nose, W, P.doorYellow);
    // the windscreen on the rake of the nose
    const p = (t: number, o: number): XY => [x0 + 0.15 + 0.8 * t - 0.9 * o, 2.3 + 1.55 * t + 0.43 * o];
    b.extrude([p(0.12, 0), p(0.9, 0), p(0.9, 0.06), p(0.12, 0.06)], W - 0.5, P.glassDark, { glow: false });
    b.box(L - 1.7, H - 0.6, W, body, { at: [0.85, 0.6, 0] });
    b.box(L - 2.2, 0.14, W - 0.5, tint(body, -0.12), { at: [0.9, H, 0] });
    b.box(L - 1.7, 0.4, W + 0.04, band, { at: [0.85, 0.95, 0], jitter: false });
    for (const s of [-1, 1] as const) {
      const panes: [number, number, number, number][] = [];
      for (const wx of [-6.6, -5.0, -1.6, 0, 1.6, 3.2, 6.6, 8.2]) panes.push([wx, 2.05, 1.3, 0.95]);
      paneRects(b, panes, P.windowDark, s * 1.42, s);
      paneRects(b, [[-3.3, 0.7, 1.3, 2.0], [4.9, 0.7, 1.3, 2.0]], band, s * 1.42, s);
      paneRects(b, [[-3.3, 1.6, 1.1, 0.9], [4.9, 1.6, 1.1, 0.9]], P.glassDark, s * 1.43, s);
    }
    b.box(L - 4, 0.4, 2.1, P.black, { at: [1, 0.2, 0] });
    b.box(0.3, 2.6, 1.3, P.black, { at: [L / 2 - 0.1, 0.8, 0] }); // gangway to the next car
    for (const bx of [-L / 2 + 2.8, L / 2 - 2.6]) {
      b.box(2.4, 0.4, 2.2, mix(P.black, P.cladGrey, 0.3), { at: [bx, 0.12, 0] });
      for (const dx of [-0.8, 0.8]) wheels(b, bx + dx, 0.42, P.black);
    }
    b.sym((s) => b.panel(0.22, 0.14, P.windowLit, { at: [x0 + 0.03, 1.0, s * 0.95], facing: '-x', depth: 0.03 })); // headlights
  });
}

/** A two-car diesel unit, facing -X, its front at x. */
function dieselUnit(b: Builder, x: number): void {
  return b.loose(() => {
    const body = mix(P.white, P.aluminium, 0.35);
    const band = b.pick([mix(P.cladBlue, P.doorBlue, 0.4), mix(P.cladGreen, P.doorGreen, 0.4), mix(P.doorRed, P.cladRed, 0.5)]);
    b.group({ at: [x + 9.8, RAIL_TOP, TRACK] }, () => unitCar(b, body, band));
    b.group({ at: [x + 29.8, RAIL_TOP, TRACK], rotY: Math.PI }, () => unitCar(b, body, band));
  });
}

/** An arch let to a tenant: a glazed steel screen across the front, brick infill behind. */
function letArch(b: Builder, x: number, frame: number, infill: number, kind: 'cafe' | 'workshop'): void {
  const outline = archOutline(0, 8);
  b.group({ at: [x, 0, 0] }, () => {
    b.extrude(outline, 0.06, P.glassDark, { at: [0, 0, FACE - 0.45], mat: 'glass', jitter: false });
    for (const mx of [-3.4, -1.7, 1.7, 3.4]) b.box(0.12, 7.4 + Math.sqrt(Math.max(0, 5.2 * 5.2 - mx * mx)) - 0.1, 0.16, frame, { at: [mx, 0, FACE - 0.4] });
    for (const y of [3.2, 7.4]) b.box(10.4, 0.16, 0.16, frame, { at: [0, y, FACE - 0.4] });
    b.extrude(outline, 0.3, infill, { at: [0, 0, -11.75], jitter: false });
    b.panel(1.0, 1.4, P.windowDark, { at: [-2.5, 1.2, -11.9], facing: '-z' });
    b.panel(1.0, 1.4, P.windowDark, { at: [2.5, 1.2, -11.9], facing: '-z' });
    b.panel(1.6, 1.6, P.windowDark, { at: [0, 8.2, -11.9], facing: '-z', shape: 'circle' });
    if (kind === 'cafe') {
      b.box(1.8, 2.4, 0.08, frame, { at: [0, 0, FACE - 0.3] });
      b.box(1.6, 2.25, 0.04, P.glassDark, { at: [0, 0, FACE - 0.24], mat: 'glass' });
      b.box(5.0, 0.55, 0.12, mix(P.doorGreen, P.black, 0.3), { at: [0, 2.55, FACE - 0.3] });
      b.box(3.6, 0.12, 0.04, P.windowLit, { at: [0, 2.75, FACE - 0.22], jitter: false });
      for (const tx of [-2.6, 0.2, 2.8]) {
        const tz = -4.9 + (tx > 0 ? 0.5 : 0);
        b.cyl(0.05, 0.72, P.black, { at: [tx, 0, tz], segs: 5 });
        b.cyl(0.4, 0.04, P.white, { at: [tx, 0.72, tz], segs: 8 });
        b.sym((s) => b.box(0.42, 0.45, 0.42, P.black, { at: [tx + s * 0.7, 0, tz] }));
      }
    } else {
      b.box(3.6, 3.0, 0.1, mix(P.cladGrey, P.steel, 0.4), { at: [-1.6, 0, FACE - 0.32] }); // roller shutter
      for (let i = 1; i < 8; i++) b.box(3.6, 0.03, 0.03, P.cladGrey, { at: [-1.6, i * 0.37, FACE - 0.25], jitter: false });
      b.box(1.0, 2.2, 0.08, frame, { at: [2.0, 0, FACE - 0.32] });
    }
  });
  b.collider(10.4, 5.2, { at: [x, 0, TRACK] });
}

export const stationToday: BuildingDef = {
  id: 'station-today',
  name: 'Step-free station',
  style: 'Contemporary',
  date: 'c. 2012',
  summary:
    'Rail travel in Britain roughly doubled between the mid-1990s and the 2010s, and the halt became a busy station again. Under the government’s Access for All programme, begun in 2006, it is rebuilt so that anyone can reach the trains: a glass lift tower and a new stair of steel and glass, a light canopy of steel with a timber soffit, ticket machines, departure screens and tactile paving along the platform edge. ' +
    'The Victorian platform on its iron columns is kept once more. The car park gains a cycle store and a bus stop, and the arches under the line, glazed at the front and bricked in behind, are let as a café and workshops. A diesel unit of the 1990s works the line.',
  materials: ['steel', 'glass', 'timber', 'concrete', 'the Victorian iron platform'],
  lookFor: [
    { label: 'Lift tower', note: 'A glazed lift beside the stair gives step-free access from the car park to the platform, fifteen metres up.', at: [LX, LTOP + 0.6, LZ + LW / 2 + 0.3] },
    { label: 'Steel and glass stair', note: 'Three flights with glass balustrades under a light roof, where the stair tower of the 1880s stood.', at: [14.6, 12.6, 3.6] },
    { label: 'Arches let as a café and workshops', note: 'The spaces under the viaduct, open since 1848, are glazed in and rented out, as railway arches all over Britain are.', at: [0, 3.4, FACE + 0.4] },
    { label: 'Tactile paving', note: 'A strip of studded paving and a yellow line warn people, especially those who cannot see well, of the platform edge.', at: [-15, PLAT_Y + 0.3, -7.0] },
    { label: 'Diesel unit', note: 'Two cars with engines under the floor and a cab at each end, with the yellow front long required on British trains.', at: [-19.6, 19.2, TRACK + 1.6] },
  ],
  build(b) {
    const steel = mix(P.cladGrey, P.black, 0.25);
    const pale = mix(P.steel, P.aluminium, 0.4);
    const glass = mix(P.glass, P.white, 0.3);
    const timber = P.larch;

    viaduct(b);
    ironPlatform(b);
    carPark(b);
    b.box(42, 0.04, 5.1, mix(P.paving, P.concrete, 0.4), { at: [0, 0, 1.05] });

    // ------------------------------------------------ the arches, let
    const infill = mix(P.brickRed, P.brickYellow, 0.25);
    letArch(b, ARCHES[0], steel, infill, 'workshop');
    letArch(b, ARCHES[1], steel, infill, 'cafe');
    letArch(b, ARCHES[2], steel, infill, 'workshop');

    // ------------------------------------------------ the platform renewed
    b.box(42, 0.02, 0.4, mix(P.cream, P.doorYellow, 0.55), { at: [0, PLAT_Y + 0.01, -7.05], jitter: false }); // tactile strip
    b.box(42, 0.02, 0.1, P.doorYellow, { at: [0, PLAT_Y + 0.01, -6.7], jitter: false }); // the yellow line
    for (const [x0, x1] of [[-21, LX - LW / 2], [LX + LW / 2, OPEN_STAIR.x1 - OPEN_STAIR.landing]]) {
      railing(b, x0, x1, OUTER - 0.12, PLAT_Y, steel, { h: 1.2, step: 2.5, rails: 1 });
      b.box(x1 - x0, 0.95, 0.03, mix(P.cladGrey, P.white, 0.2), { at: [(x0 + x1) / 2, PLAT_Y + 0.1, OUTER - 0.12] }); // mesh infill
    }
    for (const x of [-20.9, 20.9]) b.group({ at: [x, 0, 0], rotY: Math.PI / 2 }, () => railing(b, -OUTER + 0.15, -EDGE - 0.6, 0, PLAT_Y, steel, { h: 1.2, step: 1.5, rails: 2 }));

    // the canopy: slim steel columns, a thin roof with a timber soffit
    for (const x of [-10, -5, 0, 5, 10]) {
      b.cyl(0.1, KY - PLAT_Y - 0.3, steel, { at: [x, PLAT_Y, -4.7], segs: 6 });
      b.box(0.18, 0.3, KZ1 - KZ0, steel, { at: [x, KY - 0.3, (KZ0 + KZ1) / 2] });
      b.sym((s) => b.beam([x, KY - 1.4, -4.7], [x, KY - 0.3, -4.7 + s * 2.4], 0.08, 0.08, steel));
    }
    b.box(KX1 - KX0, 0.3, 0.18, steel, { at: [0, KY - 0.3, -4.7] });
    b.box(KX1 - KX0, 0.07, KZ1 - KZ0 - 0.2, timber, { at: [0, KY - 0.02, (KZ0 + KZ1) / 2] });
    b.box(KX1 - KX0 + 0.2, 0.2, KZ1 - KZ0, pale, { at: [0, KY + 0.05, (KZ0 + KZ1) / 2] });
    // departure screens hung from the canopy, and ticket machines
    for (const x of [-7.5, 7.5]) {
      b.sym((s) => b.box(0.04, 0.55, 0.04, steel, { at: [x + s * 0.5, KY - 0.85, -4.7] }));
      b.box(1.4, 0.55, 0.14, P.black, { at: [x, KY - 1.4, -4.7] });
      b.sym((s) => b.panel(1.25, 0.42, mix(P.doorYellow, P.black, 0.35), { at: [x, KY - 1.34, -4.7 + s * 0.07], facing: s > 0 ? '+z' : '-z', depth: 0.02, glow: true }));
    }
    const machine = (at: [number, number, number], rotY: number) =>
      b.group({ at, rotY }, () => {
        b.box(0.8, 1.75, 0.55, mix(P.doorBlue, P.black, 0.35));
        b.panel(0.45, 0.35, mix(P.cladBlue, P.white, 0.3), { at: [0, 1.15, 0.275], depth: 0.02, glow: true });
        b.box(0.86, 0.08, 0.62, P.black, { at: [0, 1.75, 0] });
      });
    machine([3.3, PLAT_Y, -2.3], Math.PI);
    machine([4.3, PLAT_Y, -2.3], Math.PI);
    machine([4.6, 0, 1.8], 0);
    b.loose(() => {
      for (const x of [-15.5, -2.5]) {
        b.box(2.4, 0.08, 0.4, pale, { at: [x, PLAT_Y + 0.75, -2.3] });
        b.sym((s) => b.box(0.06, 0.75, 0.3, steel, { at: [x + s * 1.0, PLAT_Y, -2.3] }));
      }
    });
    // the station's name on a modern board
    b.group({ at: [-18.5, PLAT_Y, -2.25] }, () => {
      b.sym((s) => b.box(0.1, 2.3, 0.1, steel, { at: [s * 2.0, 0, 0] }));
      b.box(4.4, 0.7, 0.08, mix(P.doorBlue, P.black, 0.45), { at: [0, 1.6, 0] });
      b.box(4.2, 0.08, 0.1, P.white, { at: [0, 1.66, 0] });
    });

    // ------------------------------------------------ the lift tower
    b.group({ at: [LX, 0, LZ] }, () => {
      const h = LTOP;
      b.box(LW - 0.1, h, LW - 0.1, P.glassDark, { mat: 'glass' });
      for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.box(0.16, h, 0.16, steel, { at: [(x * LW) / 2, 0, (z * LW) / 2] });
      for (const y of [4.0, 8.0, 12.0, PLAT_Y - 0.1]) b.box(LW + 0.04, 0.14, LW + 0.04, steel, { at: [0, y, 0] });
      b.box(LW + 0.3, 0.5, LW + 0.3, pale, { at: [0, h, 0] });
      b.panel(1.1, 2.2, pale, { at: [0, 0.05, LW / 2], depth: 0.05 });
      b.panel(1.1, 2.2, pale, { at: [0, PLAT_Y, -LW / 2], facing: '-z', depth: 0.05 });
    });
    b.collider(LW, LW, { at: [LX, 0, LZ] });

    // ------------------------------------------------ the stair of steel and glass, under a light roof
    const { flights, landings } = switchback(b, OPEN_STAIR);
    const hw = OPEN_STAIR.laneW / 2;
    for (const f of flights) {
      flightSteps(b, f, OPEN_STAIR.laneW - 0.1, steel, 0.25);
      for (const s of [-1, 1]) {
        b.beam(onFlight(f, 0, 0.55, s * (hw - 0.06)), onFlight(f, 1, 0.55, s * (hw - 0.06)), 0.03, 1.0, glass, { mat: 'glass' });
        b.beam(onFlight(f, 0, 1.08, s * (hw - 0.06)), onFlight(f, 1, 1.08, s * (hw - 0.06)), 0.07, 0.06, timber);
      }
      const [mx, my] = onFlight(f, 0.5, -0.3);
      b.cyl(0.1, my, steel, { at: [mx, 0, f.z], segs: 6 });
    }
    for (const l of landings) {
      const cx = (l.x0 + l.x1) / 2;
      const cz = (l.z0 + l.z1) / 2;
      b.box(l.x1 - l.x0, 0.22, l.z1 - l.z0, steel, { at: [cx, l.y - 0.22, cz] });
      const top = l.y >= PLAT_Y - 0.01;
      const xo = cx > 14 ? l.x1 - 0.2 : l.x0 + 0.2;
      for (const z of top ? [l.z1 - 0.2] : [l.z0 + 0.2, l.z1 - 0.2]) b.cyl(0.1, l.y - 0.22, steel, { at: [xo, 0, z], segs: 6 });
      for (const z of top ? [l.z1 - 0.04] : [l.z0 + 0.04, l.z1 - 0.04]) b.box(l.x1 - l.x0, 1.05, 0.03, glass, { at: [cx, l.y, z], mat: 'glass' });
      b.box(0.03, 1.05, l.z1 - l.z0, glass, { at: [cx > 14 ? l.x1 - 0.04 : l.x0 + 0.04, l.y, cz], mat: 'glass' });
    }
    // the roof over the stair on four tall columns
    const { x0: sx0, x1: sx1 } = OPEN_STAIR;
    const sz0 = OUTER + 0.1;
    const sz1 = OUTER + OPEN_STAIR.lanes * OPEN_STAIR.laneW;
    for (const [x, z] of [[sx0 + 0.2, sz1 + 0.2], [sx1 - 0.2, sz1 + 0.2]]) b.cyl(0.13, SROOF, steel, { at: [x, 0, z], segs: 6 });
    for (const x of [sx0 + 0.2, sx1 - 0.2]) b.cyl(0.1, SROOF - PLAT_Y, steel, { at: [x, PLAT_Y, OUTER - 0.15], segs: 6 });
    b.box(sx1 - sx0 + 0.4, 0.07, sz1 - sz0 + 0.5, timber, { at: [(sx0 + sx1) / 2, SROOF - 0.02, (sz0 + sz1) / 2 + 0.15] });
    b.box(sx1 - sx0 + 0.6, 0.2, sz1 - sz0 + 0.7, pale, { at: [(sx0 + sx1) / 2, SROOF + 0.05, (sz0 + sz1) / 2 + 0.15] });
    doubleArrowSign(b, SIGN_AT, '+z');

    // ------------------------------------------------ the yard: cycle store, bus stop, cars
    b.group({ at: [-16.2, 0, 1.6] }, () => {
      for (const [x, z] of [[-3, -1.2], [3, -1.2], [-3, 1.2], [3, 1.2]]) b.box(0.1, 2.3, 0.1, steel, { at: [x, 0, z] });
      b.vault(2.8, 6.4, glass, { at: [0, 2.3, 0], axis: 'x', squash: 0.35, segs: 8, mat: 'glass' });
      for (let i = 0; i < 5; i++) {
        const x = -2.4 + i * 1.2;
        b.sym((s) => b.box(0.05, 0.8, 0.05, pale, { at: [x, 0, s * 0.35] }));
        b.box(0.05, 0.05, 0.75, pale, { at: [x, 0.78, 0] });
        b.loose(() => {
          if (i % 2 === 0 || b.chance(0.4)) {
            const bike = b.pick([P.doorRed, P.doorBlue, P.black, P.doorGreen]);
            b.sym((s) => b.log(0.33, 0.04, P.black, { at: [x + 0.12, 0, s * 0.52], segs: 8 }));
            b.beam([x + 0.12, 0.36, -0.52], [x + 0.12, 0.62, 0.2], 0.04, 0.04, bike);
            b.beam([x + 0.12, 0.62, 0.2], [x + 0.12, 0.36, 0.52], 0.04, 0.04, bike);
          }
        });
      }
    });
    b.group({ at: [16.5, 0, 11.0] }, () => {
      b.sym((s) => b.box(0.08, 2.4, 0.08, steel, { at: [s * 1.6, 0, -0.5] }));
      b.box(3.2, 2.0, 0.03, glass, { at: [0, 0.3, -0.5], mat: 'glass' });
      b.sym((s) => b.box(0.03, 2.0, 0.9, glass, { at: [s * 1.6, 0.3, -0.05], mat: 'glass' }));
      b.box(3.4, 0.1, 1.3, pale, { at: [0, 2.4, -0.15] });
      b.box(2.6, 0.06, 0.3, pale, { at: [0, 0.7, -0.3] });
      b.cyl(0.05, 2.9, steel, { at: [2.6, 0, 0.3], segs: 6 });
      b.box(0.5, 0.5, 0.05, P.white, { at: [2.6, 2.4, 0.3] });
      b.panel(0.36, 0.36, P.postRed, { at: [2.6, 2.47, 0.33], shape: 'circle', depth: 0.02 });
    });
    const colours = [P.white, P.cladGrey, P.black, mix(P.doorBlue, P.white, 0.2), P.doorRed, P.aluminium];
    for (let i = 0; i < 12; i++) if (b.chance(0.3)) car(b, 'modern', b.pick(colours), [-18.25 + i * 2.5, 0.05, 6.2], Math.PI);

    dieselUnit(b, -19.8);
  },
};
