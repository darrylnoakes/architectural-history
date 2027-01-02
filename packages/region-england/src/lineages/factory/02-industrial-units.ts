import { P, car, lamp, mix, spread, tint, type BuildingDef, type Builder } from '@ah/kit';
import { bays, lettering, van } from './shared';

/** The terrace: six units of one bay each, under one shallow roof. */
const T = { z: -7.5, d: 12, unit: 6, n: 6, h: 5.5, rise: 0.7, plinth: 1.2 };
const W = T.unit * T.n;
const FRONT = T.z + T.d / 2;
const BACK = T.z - T.d / 2;

/** x of the centre of unit i (0 to 5, left to right). */
const ux = (i: number) => -W / 2 + T.unit * (i + 0.5);

/** Vertical ribs of profiled sheet on a face, `n` of them over `w`, standing on `at`. */
function ribs(b: Builder, w: number, h: number, step: number, color: number, at: [number, number, number], rotY: number, skip?: [number, number]) {
  b.group({ at, rotY }, () => {
    for (const x of spread(Math.round(w / step), -w / 2 + step / 2, w / 2 - step / 2)) {
      if (skip && x > skip[0] && x < skip[1]) continue;
      b.box(0.1, h, 0.07, color, { at: [x, 0, -0.015], jitter: false });
    }
  });
}

/** A skip: a steel box with sloping ends, painted yellow, with rubbish in it. */
function skip(b: Builder, at: [number, number, number], rotY: number) {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      b.extrude([[-1.4, 0], [1.4, 0], [1.9, 1.2], [-1.9, 1.2]], 1.7, P.cladYellow);
      b.box(3.4, 0.2, 1.5, P.oak, { at: [0, 1.1, 0], rotY: 0.08 });
      b.blob(0.6, P.cladGrey, { at: [0.8, 1.2, 0.1], stretch: [1.2, 0.5, 0.9], detail: 0 });
      b.box(0.08, 0.6, 0.08, P.oakDark, { at: [-0.6, 1.1, -0.3], rot: [0.3, 0, 0.4] });
    });
  });
}

export const industrialUnits: BuildingDef = {
  id: 'industrial-units',
  name: 'Nursery industrial units',
  style: 'Late twentieth-century industrial',
  date: 'c. 1982',
  summary:
    'As the old works closed in the late 1970s and early 1980s, councils and government agencies built terraces of small units on the edge of town, putting them up before there were tenants and letting them cheaply to new firms: "nursery" units, where a small business could start and grow. ' +
    'Each unit is one bay of a steel portal frame, clad in profiled steel sheet coated in a coloured finish at the factory over a low brick plinth, with a roller shutter big enough for a van and a door to a small office. ' +
    'Printers, joiners, car mechanics and sign-writers took them on short, simple tenancies and moved on to larger premises if they did well. Where the engineering works had been one firm behind a wall and a gate, this is many small ones sharing a forecourt.',
  materials: ['steel portal frame', 'profiled steel sheet', 'brick', 'translucent rooflights', 'tarmac'],
  lookFor: [
    { label: 'Roller shutter', note: 'A curtain of steel slats that rolls up into the box above the opening, wide and tall enough for a van to back in.', at: [ux(0) - 1.0, 4.3, FRONT + 0.3] },
    { label: 'Profiled steel cladding', note: 'Thin steel sheet rolled into ribs for stiffness and coated in coloured plastic at the factory, quick to fix and cheap to buy.', at: [W / 2 + 0.2, 3.4, T.z + 2] },
    { label: 'Brick plinth', note: 'A low brick wall round the foot of the building takes the knocks from vans and forklifts that would dent the sheet above.', at: [ux(5) + 2.4, 0.9, FRONT + 0.2] },
    { label: 'Portal frame', note: 'Each unit is one bay of a steel frame: two columns and two sloping rafters joined rigidly at the corners, so no walls inside need to carry the roof.', at: [ux(3) - 2.6, 4.6, FRONT - 1.0] },
    { label: 'Rooflights', note: 'Panels of translucent plastic sheet in the roof light the workshops by day, so the walls need only a few small windows.', at: [ux(1), T.h + 0.5, T.z + 3.2] },
  ],
  build(b) {
    const blue = b.chance(0.5);
    const clad = blue ? P.cladBlue : mix(P.tileBrown, P.timberBlack, 0.35);
    const rib = tint(clad, -0.06);
    const brick = b.pick([P.brickRed, P.brickDark, tint(P.brickRed, -0.05)]);
    const trim = blue ? b.pick([P.cladWhite, P.cladYellow]) : b.pick([P.cream, P.cladWhite]);
    const roof = blue ? P.cladGrey : mix(P.tileBrown, P.timberBlack, 0.5);
    const open = 3; // the unit with its shutter up

    // ---- the terrace: solid units either side of the open one, which is a shell with a frame inside
    const solid = (i0: number, i1: number) => {
      const x0 = -W / 2 + T.unit * i0;
      const x1 = -W / 2 + T.unit * (i1 + 1);
      b.box(x1 - x0, T.plinth, T.d, brick, { at: [(x0 + x1) / 2, 0, T.z] });
      b.box(x1 - x0 - 0.1, T.h - T.plinth, T.d - 0.1, clad, { at: [(x0 + x1) / 2, T.plinth, T.z] });
      b.collider(x1 - x0, T.d, { at: [(x0 + x1) / 2, 0, T.z] });
    };
    solid(0, open - 1);
    solid(open + 1, T.n - 1);
    const ox = ux(open);
    const half = T.unit / 2;
    b.box(T.unit, T.plinth, 0.25, brick, { at: [ox, 0, BACK + 0.125] });
    b.box(T.unit, T.h - T.plinth, 0.2, clad, { at: [ox, T.plinth, BACK + 0.15] });
    // the front of the open unit: wall beside and above the opening
    b.box(2.4, T.plinth, 0.25, brick, { at: [ox + half - 1.2, 0, FRONT - 0.125] });
    b.box(2.4, T.h - T.plinth, 0.2, clad, { at: [ox + half - 1.2, T.plinth, FRONT - 0.15] });
    b.box(0.4, T.h, 0.25, brick, { at: [ox - half + 0.2, 0, FRONT - 0.125] });
    b.box(3.2, T.h - 4.0, 0.2, clad, { at: [ox - 1.0, 4.0, FRONT - 0.15] });
    b.box(T.unit - 0.2, 0.05, T.d - 0.4, P.concrete, { at: [ox, 0, T.z], jitter: false });
    b.collider(T.unit, 0.4, { at: [ox, 0, BACK + 0.2] });
    b.collider(2.8, 0.4, { at: [ox + 1.6, 0, FRONT - 0.2] });
    // inside: the portal frame at each party wall, a bench, racking and stock
    for (const s of [-1, 1]) {
      const x = ox + s * (half - 0.25);
      for (const z of [FRONT - 0.5, BACK + 0.5]) b.box(0.3, T.h - 0.2, 0.3, P.cladGrey, { at: [x, 0, z] });
      b.box(0.25, 0.45, T.d - 0.6, P.cladGrey, { at: [x, T.h - 0.65, T.z] });
    }
    b.beam([ox - half + 0.4, T.h - 0.4, FRONT - 1.0], [ox + half - 0.4, T.h - 0.4, FRONT - 1.0], 0.2, 0.35, P.cladGrey);
    b.loose(() => {
      b.box(2.6, 0.9, 0.8, P.oak, { at: [ox - 1.4, 0, BACK + 1.0] });
      b.box(0.6, 2.4, 3.0, P.cladBlue, { at: [ox + 2.4, 0, T.z - 1.0] });
      for (const y of [0.8, 1.6]) b.box(0.6, 0.4, 2.6, P.pine, { at: [ox + 2.4, y, T.z - 1.0] });
      b.box(1.2, 0.15, 1.0, P.pine, { at: [ox - 1.6, 0, T.z + 2.5] });
      b.box(1.0, 0.8, 0.9, mix(P.pine, P.sand, 0.5), { at: [ox - 1.6, 0.15, T.z + 2.5] });
    });
    // the roller shutter rolled up in its box over the opening
    b.box(3.4, 0.45, 0.45, P.steel, { at: [ox - 1.0, 4.0, FRONT + 0.2] });

    // ---- roof: one shallow pitch over the whole terrace, with rooflights, a fascia and gutters
    b.gable(W, T.d, T.rise, roof, { at: [0, T.h, T.z], overhang: 0.25, wall: clad });
    const slope = Math.atan2(T.rise, T.d / 2);
    for (let i = 0; i < T.n; i++) {
      for (const s of [1, -1]) {
        b.group({ at: [ux(i), T.h + T.rise / 2 + 0.18, T.z + (s * T.d) / 4], rot: [s * slope, 0, 0] }, () => {
          b.box(1.6, 0.04, 3.2, P.glass, { mat: 'glass', jitter: false });
        });
      }
    }
    for (const s of [1, -1]) {
      const z = s > 0 ? FRONT + 0.3 : BACK - 0.3;
      b.box(W + 0.5, 0.5, 0.12, trim, { at: [0, T.h - 0.35, z] });
      b.box(W + 0.5, 0.15, 0.25, trim, { at: [0, T.h - 0.4, z + s * 0.12] });
    }
    b.sym((s) => b.box(0.12, 0.25, T.d + 0.6, trim, { at: [s * (W / 2 + 0.25), T.h - 0.15, T.z] }));

    // ---- profiled sheet ribs on every face
    for (let i = 0; i < T.n; i++) {
      ribs(b, T.unit, T.h - T.plinth - 0.4, 0.9, rib, [ux(i), T.plinth, FRONT], 0, i === open ? [-2.8, 0.8] : undefined);
      ribs(b, T.unit, T.h - T.plinth - 0.4, 0.9, rib, [ux(i), T.plinth, BACK], Math.PI);
    }
    b.sym((s) => ribs(b, T.d, T.h - T.plinth, 0.9, rib, [s * (W / 2), T.plinth, T.z], s * Math.PI / 2));
    b.sym((s) => b.extrude([[-T.d / 2, 0], [T.d / 2, 0], [0, T.rise]], 0.06, rib, { at: [s * (W / 2 + 0.03), T.h, T.z], rotY: Math.PI / 2 }));

    // ---- each unit's front: a shutter (one is up), a door with a window, a number and a lamp
    const shutter = b.pick([P.steel, P.cladGrey, trim]);
    for (let i = 0; i < T.n; i++) {
      const x = ux(i);
      if (i !== open) {
        b.box(3.2, 4.0, 0.12, shutter, { at: [x - 1.0, 0, FRONT + 0.06] });
        for (const y of spread(9, 0.3, 3.7)) b.box(3.2, 0.04, 0.04, tint(shutter, -0.12), { at: [x - 1.0, y, FRONT + 0.13], jitter: false });
        b.box(3.4, 0.45, 0.45, P.steel, { at: [x - 1.0, 4.0, FRONT + 0.2] });
      }
      b.panel(1.0, 2.1, b.pick([P.doorBlue, P.doorRed, P.doorBlack, P.cladGrey]), { at: [x + 1.3, 0, FRONT], facing: '+z', depth: 0.08 });
      b.window(0.9, 1.2, { at: [x + 2.35, 1.1, FRONT], facing: '+z', frame: P.cladGrey, glass: P.windowDark });
      // the unit number on a board over the door
      b.panel(0.7, 0.5, P.white, { at: [x + 1.3, 2.55, FRONT], facing: '+z', depth: 0.06 });
      b.panel(0.1, 0.32, P.black, { at: [x + 1.3, 2.64, FRONT], facing: '+z', depth: 0.08 });
      if (i % 2 === 1) b.panel(0.22, 0.08, P.black, { at: [x + 1.3, 2.88, FRONT], facing: '+z', depth: 0.08 });
      // a bulkhead lamp, and the downpipe at the party wall
      b.box(0.3, 0.2, 0.15, P.windowLit, { at: [x + 1.8, 3.2, FRONT + 0.08] });
      b.light([x + 1.8, 0, FRONT + 2], 3.5, 0xffe0b0);
      b.cyl(0.06, T.h - 0.3, P.cladGrey, { at: [-W / 2 + T.unit * i + 0.15, 0, FRONT + 0.15], segs: 6 });
    }
    b.cyl(0.06, T.h - 0.3, P.cladGrey, { at: [W / 2 - 0.15, 0, FRONT + 0.15], segs: 6 });
    // a firm's own sign on one unit, and a to-let board on the end one
    b.panel(3.0, 0.7, b.pick([P.cladRed, P.cladGreen, P.cladYellow]), { at: [ux(1) + 1.6, 4.25, FRONT], facing: '+z', depth: 0.06 });
    lettering(b, [5, 4], 0.32, P.white, [ux(1) + 1.6, 4.44, FRONT + 0.06], '+z');
    b.panel(1.6, 1.0, P.white, { at: [ux(5) - 1.0, 4.5, FRONT + 0.2], facing: '+z', depth: 0.04 });
    lettering(b, [2, 3], 0.32, P.cladRed, [ux(5) - 1.0, 4.82, FRONT + 0.24], '+z');
    // back: a fire door and a small high window to each unit
    for (let i = 0; i < T.n; i++) {
      b.panel(0.9, 2.0, P.cladGrey, { at: [ux(i) + 1.6, 0, BACK], facing: '-z', depth: 0.08 });
      b.window(1.2, 0.6, { at: [ux(i) - 1.0, 3.0, BACK], facing: '-z', frame: P.cladGrey, glass: P.windowDark });
    }

    // ---- the forecourt: tarmac, an apron in front of the shutters, parking along the road
    b.box(W + 3, 0.03, 13.4 - FRONT + 0.4, P.tarmac, { at: [0, 0, (FRONT + 13.4) / 2 - 0.2], jitter: false });
    b.box(W + 3, 0.03, 0.5, P.paving, { at: [0, 0, BACK - 0.25], jitter: false });
    b.sym((s) => b.box(1.5, 0.03, T.d + 0.5, P.paving, { at: [s * (W / 2 + 0.75), 0, T.z - 0.25], jitter: false }));
    b.sym((s) => bays(b, 5, 2.5, 4.8, [s * 11.75, 0.03, 10.6]));
    b.sym((s) => b.box(12.6, 0.15, 0.2, P.concrete, { at: [s * 11.75, 0, 13.1] }));
    b.sym((s) => b.box(12.6, 0.06, 0.7, P.grass, { at: [s * 11.75, 0, 13.6], jitter: false }));
    // the estate board at the way in, and a lamp column
    b.sym((s) => b.box(0.1, 2.2, 0.1, P.steel, { at: [-5.2 + s * 0.8, 0, 13.4] }));
    b.box(2.2, 1.3, 0.08, P.white, { at: [-5.2, 0.9, 13.4] });
    for (let k = 0; k < 4; k++) b.box(1.8, 0.12, 0.04, k === 0 ? P.cladBlue : P.black, { at: [-5.2, 1.85 - k * 0.27, 13.46], jitter: false });
    lamp(b, 'modern', [5.2, 0, 13.0], Math.PI);

    // ---- vans, cars, a skip and some pallets
    const vans = [P.cladWhite, P.white, P.cladRed, P.cladBlue];
    van(b, b.pick(vans), [ox - 1.0, 0, FRONT + 4.0], 0);
    van(b, b.pick(vans), [-14.25, 0, 10.6], 0);
    const cars = [P.cladRed, P.cladYellow, 0x9a8f78, 0x7a8a9a, P.cladGreen];
    car(b, 'modern', b.pick(cars), [-9.25, 0, 10.6], 0);
    car(b, 'modern', b.pick(cars), [9.25, 0, 10.6], 0);
    car(b, 'sixties', b.pick(cars), [14.5, 0, 10.6], Math.PI);
    skip(b, [W / 2 + 1.0, 0, T.z + 3.5], Math.PI / 2);
    b.loose(() => {
      for (let k = 0; k < 4; k++) b.box(1.2, 0.14, 1.0, P.pine, { at: [ux(2) + 2.4, k * 0.15, FRONT + 1.4], rotY: k * 0.05 });
    });
  },
};
