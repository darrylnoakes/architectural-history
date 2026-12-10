import { P, car, mix, type Builder, type BuildingDef } from '@ah/kit';
import {
  EDGE,
  OUTER,
  PLAT_Y,
  RAIL_TOP,
  TRACK,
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
  type Stair,
} from './shared';

/** The open stair of concrete where the stair tower stood: three flights up to the platform's east end. */
export const OPEN_STAIR: Stair = { x0: 8.6, x1: 20.6, zBack: OUTER, lanes: 3, laneW: 1.6, landing: 1.6, start: 'west' };
/** Where the double-arrow sign stands at the foot of the stair. */
export const SIGN_AT: [number, number, number] = [7.7, 0, 3.5];

/** A first-generation diesel railcar of about 1960 in rail blue with a yellow warning panel, facing -X. */
function railcar(b: Builder, x: number): void {
  const blue = mix(P.doorBlue, P.cladGrey, 0.35);
  const L = 20;
  b.group({ at: [x + L / 2, RAIL_TOP, TRACK] }, () => {
    b.box(L - 1.0, 0.55, 2.3, P.black, { at: [0, 0.7, 0] }); // engines and gear slung below
    b.box(L, 2.45, 2.8, blue, { at: [0, 1.1, 0] });
    b.vault(2.8, L, mix(P.cladGrey, P.black, 0.45), { at: [0, 3.55, 0], axis: 'x', squash: 0.22, segs: 8 });
    for (const e of [-1, 1]) {
      const f = e > 0 ? '+x' : '-x';
      b.panel(2.3, 0.95, P.doorYellow, { at: [e * (L / 2), 1.25, 0], facing: f, depth: 0.04 });
      b.sym((s) => b.panel(0.85, 0.75, P.windowDark, { at: [e * (L / 2), 2.4, s * 0.62], facing: f, depth: 0.05, glow: false }));
      b.box(0.5, 0.28, 0.9, P.black, { at: [e * (L / 2 - 0.25), 3.5, 0] }); // route indicator
      b.sym((s) => b.log(0.14, 0.4, P.black, { at: [e * (L / 2 + 0.2), 0.95, s * 0.85], segs: 6 }));
    }
    for (const s of [-1, 1] as const) {
      const panes: [number, number, number, number][] = [];
      for (let i = 0; i < 10; i++) panes.push([-6.9 + i * 1.53, 2.25, 1.25, 0.85]);
      paneRects(b, panes, P.windowDark, s * 1.41, s);
      paneRects(b, [[-L / 2 + 1.3, 1.25, 0.75, 1.95], [L / 2 - 1.3, 1.25, 0.75, 1.95], [-L / 2 + 2.4, 1.25, 0.75, 1.95], [L / 2 - 2.4, 1.25, 0.75, 1.95]], mix(blue, P.black, 0.25), s * 1.41, s);
      paneRects(b, [[-L / 2 + 1.3, 2.5, 0.5, 0.55], [L / 2 - 1.3, 2.5, 0.5, 0.55]], P.windowDark, s * 1.42, s);
    }
    for (const bx of [-L / 2 + 3.2, L / 2 - 3.2]) {
      b.box(2.6, 0.45, 2.3, P.black, { at: [bx, 0.25, 0] });
      for (const dx of [-0.85, 0.85]) wheels(b, bx + dx, 0.45, P.black);
    }
  });
}

/** A concrete lamp standard with a swan neck reaching out over the platform edge. */
function concreteLamp(b: Builder, x: number, z: number, concrete: number): void {
  b.group({ at: [x, PLAT_Y, z] }, () => {
    b.cyl(0.11, 4.3, concrete, { segs: 6, rTop: 0.07 });
    b.beam([0, 4.25, 0], [0, 4.55, -0.35], 0.09, 0.09, concrete);
    b.beam([0, 4.55, -0.35], [0, 4.45, -0.8], 0.09, 0.09, concrete);
    b.box(0.28, 0.2, 0.6, P.concreteWhite, { at: [0, 4.25, -0.9] });
    b.box(0.2, 0.03, 0.45, P.windowLit, { at: [0, 4.23, -0.9] });
    b.light([0, 0, -0.9], 6, 0xfff0d0);
  });
}

export const payTrainHalt: BuildingDef = {
  id: 'pay-train-halt',
  name: 'Unstaffed halt',
  style: 'British Rail corporate',
  date: 'c. 1971',
  summary:
    'By the 1960s most people went by car or bus, and the Beeching report of 1963, The Reshaping of British Railways, proposed closing more than two thousand stations. This line survived, but its station was cut to the bone. ' +
    'The staff were withdrawn and tickets are sold on board by the conductor of the “pay train”; the building, the stair tower and the canopy were pulled down to save their upkeep, leaving the Victorian platform on its iron columns, an open concrete stair, a glazed shelter and concrete lamp posts. ' +
    'The signs carry the double arrow of British Rail’s new corporate identity of 1965, the forecourt is a car park, and a diesel railcar has replaced steam, which ended on British Rail in 1968.',
  materials: ['precast concrete', 'steel', 'glass', 'tarmac', 'the Victorian iron platform'],
  lookFor: [
    { label: 'The Victorian platform kept', note: 'The cast-iron columns and girders of the 1880s still carry the platform: cheaper to keep than to replace.', at: [-10.5, 9.0, -1.4] },
    { label: 'Bus shelter', note: 'A glazed steel shelter of the kind used at bus stops, the only cover left on the platform.', at: [-6, PLAT_Y + 2.6, -2.0] },
    { label: 'Concrete lamp post', note: 'Precast concrete standards with a swan neck, bought by the thousand for roads and stations in the 1950s and 1960s.', at: [-17, PLAT_Y + 4.7, -2.6] },
    { label: 'Double-arrow symbol', note: 'British Rail’s sign from 1965: two arrows on two lines, for trains going both ways. It still marks stations today.', at: [SIGN_AT[0], 3.2, SIGN_AT[2] + 0.3] },
    { label: 'Diesel railcar', note: 'A single self-propelled coach with an engine under the floor and a cab at each end, enough for a branch line’s traffic.', at: [-11, 19.0, TRACK + 1.7] },
  ],
  build(b) {
    const concrete = mix(P.concrete, P.concreteDark, 0.25);
    const steel = mix(P.steel, P.aluminium, 0.3);

    viaduct(b);
    ironPlatform(b);
    carPark(b);
    b.box(42, 0.03, 5.1, mix(P.gravel, P.concreteDark, 0.3), { at: [0, 0, 1.05] });

    // ------------------------------------------------ the open stair
    const { flights, landings } = switchback(b, OPEN_STAIR);
    const hw = OPEN_STAIR.laneW / 2;
    for (const f of flights) {
      flightSteps(b, f, OPEN_STAIR.laneW - 0.1, concrete, 0.35);
      for (const s of [-1, 1]) {
        b.beam(onFlight(f, 0, 1.0, s * (hw - 0.08)), onFlight(f, 1, 1.0, s * (hw - 0.08)), 0.05, 0.05, steel);
        for (const t of [0.2, 0.5, 0.8]) b.box(0.05, 1.0, 0.05, steel, { at: onFlight(f, t, 0, s * (hw - 0.08)) });
      }
      const [mx, my] = onFlight(f, 0.5, -0.4);
      b.box(0.35, my, 0.35, concrete, { at: [mx, 0, f.z] });
    }
    for (const l of landings) {
      const cx = (l.x0 + l.x1) / 2;
      const cz = (l.z0 + l.z1) / 2;
      b.box(l.x1 - l.x0, 0.3, l.z1 - l.z0, concrete, { at: [cx, l.y - 0.3, cz] });
      const xo = cx > 14 ? l.x1 - 0.25 : l.x0 + 0.25;
      const zs = l.y >= PLAT_Y - 0.01 ? [l.z1 - 0.25] : [l.z0 + 0.25, l.z1 - 0.25];
      for (const z of zs) b.box(0.35, l.y - 0.3, 0.35, concrete, { at: [xo, 0, z] });
      railing(b, l.x0, l.x1, l.z1 - 0.05, l.y, steel, { h: 1.0, step: 1.6, rails: 2 });
      if (zs.length > 1) railing(b, l.x0, l.x1, l.z0 + 0.05, l.y, steel, { h: 1.0, step: 1.6, rails: 2 });
      b.group({ at: [xo + (cx > 14 ? 0.2 : -0.2), 0, 0], rotY: Math.PI / 2 }, () => railing(b, -l.z1, -l.z0, 0, l.y, steel, { h: 1.0, step: 1.6, rails: 2 }));
    }

    // ------------------------------------------------ the platform as a halt
    railing(b, -21, 19.0, OUTER - 0.12, PLAT_Y, steel, { h: 1.1, step: 2.4, rails: 3 });
    for (const x of [-20.9, 20.9]) b.group({ at: [x, 0, 0], rotY: Math.PI / 2 }, () => railing(b, -OUTER + 0.15, -EDGE - 0.6, 0, PLAT_Y, steel, { h: 1.1, step: 1.5, rails: 3 }));
    b.box(42, 0.012, 0.1, P.white, { at: [0, PLAT_Y + 0.02, -7.15] }); // the white line
    for (const x of [-17, -9, -1, 7, 15]) concreteLamp(b, x, -2.1, concrete);
    // the glazed shelter
    b.group({ at: [-6, PLAT_Y, -2.95] }, () => {
      const pane = mix(P.glass, P.white, 0.3);
      for (const [x, z] of [[-2, -0.7], [2, -0.7], [-2, 0.7], [2, 0.7]]) b.box(0.08, 2.3, 0.08, steel, { at: [x, 0, z] });
      b.box(4.0, 1.9, 0.03, pane, { at: [0, 0.3, 0.7], mat: 'glass' });
      b.sym((s) => b.box(0.03, 1.9, 1.3, pane, { at: [s * 2, 0.3, 0], mat: 'glass' }));
      b.box(4.3, 0.12, 1.7, steel, { at: [0, 2.3, 0] });
      b.box(3.4, 0.08, 0.35, steel, { at: [0, 0.75, 0.45] }); // a perch seat
    });
    // the station's name, and a poster case for the timetable
    b.group({ at: [12, PLAT_Y, -2.2] }, () => {
      b.sym((s) => b.box(0.1, 2.0, 0.1, P.black, { at: [s * 2.0, 0, 0] }));
      b.box(4.4, 0.75, 0.08, P.black, { at: [0, 1.45, 0] });
      b.box(4.2, 0.6, 0.1, P.white, { at: [0, 1.52, 0] });
    });
    b.box(1.1, 0.8, 0.06, P.white, { at: [3.2, PLAT_Y + 0.35, OUTER - 0.2] });
    b.box(1.0, 0.7, 0.06, P.postRed, { at: [3.2, PLAT_Y + 0.4, OUTER - 0.24] });
    doubleArrowSign(b, SIGN_AT, '+z');

    // ------------------------------------------------ the car park
    const colours = [P.doorRed, P.cream, mix(P.doorBlue, P.white, 0.2), P.doorGreen, mix(P.ochreWash, P.oak, 0.3)];
    for (let i = 0; i < 12; i++) if (b.chance(0.3)) car(b, 'sixties', b.pick(colours), [-18.25 + i * 2.5, 0.05, 6.2], Math.PI);

    railcar(b, -12);
  },
};
