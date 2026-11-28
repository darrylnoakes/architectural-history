import { P, mix, spread, tint, type BuildingDef, type Builder, type Facing } from '@ah/kit';
import { Flat, column, flagpole, joints, pave, rectCollider, sash, steps, type V3 } from './helpers';

/** The block: x -X..X, z Z0..Z1; a granite podium, a rusticated ground floor, the main floor. */
const X = 18;
const Z0 = -10;
const Z1 = 6;
const POD = 2.2;
const G = 7.0;
const TOP = 12.6;
const ENT = 14.0;
const BAL = 15.0;
/** End pavilions and the portico. */
const PAV = 4.2;
const PAV_OUT = 1.0;
const PORT = { w: 15, z1: 9.6, cols: spread(6, -6.4, 6.4) };
const STEP_Z = 15.0;
/** The dome on its drum, over the middle of the block. */
const DOME = { z: -2.5, base: ENT, drum0: 17.2, r: 4.3, drum1: 21.4, top: 26.4 };

function lampStandard(b: Builder, x: number, z: number): void {
  b.box(0.7, 0.8, 0.7, P.granite, { at: [x, 0, z] });
  b.cyl(0.12, 3.6, P.castIron, { at: [x, 0.8, z], segs: 6, rTop: 0.08 });
  b.box(1.4, 0.08, 0.08, P.castIron, { at: [x, 4.0, z], jitter: false });
  for (const s of [-1, 1]) b.sphere(0.24, P.windowLit, { at: [x + s * 0.6, 4.25, z], segs: 6 });
  b.sphere(0.28, P.windowLit, { at: [x, 4.75, z], segs: 6 });
}

export const cityHall: BuildingDef = {
  id: 'city-hall',
  name: 'City Hall',
  style: 'Beaux-Arts classical',
  date: '1908',
  summary:
    'The borough has become a city with a mayor and council, and it wants a hall that looks like one. Since the World’s Columbian Exposition in Chicago in 1893, with its White City of plaster palaces, Americans have believed that public buildings should be white, classical and grand, and the architects who design them have trained at the École des Beaux-Arts in Paris or in offices that copy it. ' +
    'So the city hall is a palace: a heavy rusticated ground floor, a giant portico of Corinthian columns, a balustrade along the roof and a dome over the council chamber, reached by a broad flight of steps. ' +
    'Behind the stone, the floors are carried on a frame of steel, and the offices have electric light and telephones.',
  materials: ['Indiana limestone', 'granite base and steps', 'steel frame', 'copper dome', 'bronze and glass doors'],
  lookFor: [
    { label: 'Corinthian portico', note: 'Six giant columns with leafy capitals rise through both main floors to carry a pediment, the grandest of the classical orders.', at: [PORT.cols[1], 9, PORT.z1 - 0.4] },
    { label: 'Dome', note: 'A copper-covered dome on a drum ringed with columns, raised over the council chamber so it can be seen from the end of every street.', at: [0, DOME.drum1 + 2.2, DOME.z + DOME.r * 0.75] },
    { label: 'Rusticated ground floor', note: 'The stone of the lower storey is cut in deep horizontal channels so the building looks as if it stands on a solid base.', at: [-11, 4.5, Z1 + 0.15] },
    { label: 'Balustrade', note: 'A row of short stone posts (balusters) along the roof line hides the flat roof behind it.', at: [12, BAL - 0.4, Z1 + PAV_OUT + 0.2] },
    { label: 'Broad steps and flagpole', note: 'A wide granite stair rises to the doors, and the flag flies over the forecourt in front.', at: [3, 1.3, (PORT.z1 + STEP_Z) / 2] },
  ],
  influences: ['beaux-arts'],
  build(b) {
    const stone = tint(P.indianaLimestone, b.range(-0.01, 0.02));
    const line = tint(stone, -0.12);
    const gran = mix(P.granite, P.indianaLimestone, 0.25);
    const f = new Flat(b);
    const W = X * 2;
    const D = Z1 - Z0;
    const zc = (Z0 + Z1) / 2;

    // ---------------------------------------------------------- forecourt: paving, lawns, flagpole, lamps
    pave(b, -21.8, 21.8, Z1 + PAV_OUT, 21.8, mix(P.paving, P.indianaLimestone, 0.3), 0, 0.05);
    for (const s of [-1, 1]) pave(b, s * 13.5 - 6, s * 13.5 + 6, 13, 20.5, tint(P.grass, 0.03), 0, 0.08);
    flagpole(b, [-13.5, 0, 11.2], 15, { w: 3, h: 1.7 });
    b.cyl(1.0, 0.6, gran, { at: [-13.5, 0, 11.2], segs: 8 });
    for (const s of [-1, 1]) lampStandard(b, s * 8.4, STEP_Z + 0.6);

    // ---------------------------------------------------------- the block
    b.box(W + 0.4, POD, D + 0.4, gran, { at: [0, 0, zc] });
    b.box(W, TOP - POD, D, stone, { at: [0, POD, zc] });
    b.box(W + 0.3, 0.4, D + 0.3, stone, { at: [0, G - 0.2, zc], jitter: false }); // string course
    b.box(W + 0.8, ENT - TOP, D + 0.8, stone, { at: [0, TOP, zc] });
    b.box(W + 0.4, 0.3, D + 0.4, line, { at: [0, TOP + 0.4, zc], jitter: false });
    b.box(W - 0.4, 0.3, D - 0.4, mix(P.asphalt, P.gravel, 0.45), { at: [0, ENT, zc], jitter: false }); // flat roof
    // end pavilions, stepping forward
    for (const s of [-1, 1]) {
      b.box(PAV * 2, ENT - POD, PAV_OUT + 0.01, stone, { at: [s * (X - PAV), POD, Z1 + PAV_OUT / 2] });
      b.box(PAV * 2 + 0.4, POD, PAV_OUT + 0.4, gran, { at: [s * (X - PAV), 0, Z1 + PAV_OUT / 2] });
      b.box(PAV * 2 + 0.8, 0.5, PAV_OUT + 0.8, stone, { at: [s * (X - PAV), ENT - 0.5, Z1 + PAV_OUT / 2] });
    }
    // balustrade round the roof
    const bal = (len: number, at: V3, rotY: number) =>
      b.group({ at, rotY }, () => {
        b.box(len, 0.2, 0.5, stone, { jitter: false });
        b.box(len, 0.22, 0.55, stone, { at: [0, 0.78, 0], jitter: false });
        const n = Math.round(len / 2.4);
        for (const x of spread(n + 1, -len / 2 + 0.2, len / 2 - 0.2)) b.box(0.45, 0.6, 0.5, stone, { at: [x, 0.2, 0], jitter: false });
      });
    bal(W, [0, ENT, Z0 - 0.2], 0);
    for (const s of [-1, 1]) bal(D, [s * (X + 0.2), ENT, zc], Math.PI / 2);
    for (const s of [-1, 1]) {
      bal(X - PAV * 2 - PORT.w / 2 + 0.6, [s * ((PORT.w / 2 + X - PAV * 2) / 2), ENT, Z1 + 0.2], 0);
      bal(PAV * 2 + 0.6, [s * (X - PAV), ENT, Z1 + PAV_OUT + 0.2], 0);
    }
    // the balusters themselves, drawn flat on the front runs
    for (const [x0, x1, z] of [
      [-X + PAV * 2, -PORT.w / 2, Z1 + 0.47],
      [PORT.w / 2, X - PAV * 2, Z1 + 0.47],
      [-X, -X + PAV * 2, Z1 + PAV_OUT + 0.47],
      [X - PAV * 2, X, Z1 + PAV_OUT + 0.47],
    ] as [number, number, number][])
      for (let x = x0 + 0.3; x < x1 - 0.2; x += 0.42) f.poly(stone, [x, ENT + 0.2, z], '+z', [[-0.1, 0], [0.1, 0], [0.16, 0.25], [0.08, 0.58], [-0.08, 0.58], [-0.16, 0.25]], 0);

    // rustication: deep channels on the ground floor, all round
    const rust = (at: V3, fc: Facing, u0: number, u1: number) => joints(f, line, at, fc, u0, u1, 0, G - POD - 0.2, 0.55, 0.08);
    rust([0, POD, Z0], '-z', -X, X);
    rust([X, POD, 0], '+x', -Z1, -Z0);
    rust([-X, POD, 0], '-x', Z0, Z1);
    for (const s of [-1, 1]) rust([s * (X - PAV), POD, Z1 + PAV_OUT], '+z', -PAV, PAV);
    for (const s of [-1, 1]) rust([s * ((PORT.w / 2 + X - PAV * 2) / 2), POD, Z1], '+z', -(X - PAV * 2 - PORT.w / 2) / 2, (X - PAV * 2 - PORT.w / 2) / 2);

    // windows: arched below, tall and pedimented above, one-over-one sashes
    const win = (at: V3, fc: Facing, ped: boolean) => {
      sash(f, [at[0], POD + 1.1, at[2]], fc, 1.5, 3.2, { bars: [1, 2], shape: 'round', frame: P.cream, lintel: line });
      sash(f, [at[0], G + 0.9, at[2]], fc, 1.6, 3.4, { bars: [1, 2], frame: P.cream, sill: stone });
      f.rect(line, at, fc, 0, G + 4.35, 2.2, 0.25, 0.03);
      if (ped) f.poly(line, at, fc, [[-1.15, G + 4.6], [1.15, G + 4.6], [0, G + 5.15]], 0.03);
    };
    for (const s of [-1, 1]) {
      for (const x of [X - PAV * 2 - 1.6, PORT.w / 2 + 1.5]) win([s * x, 0, Z1], '+z', true);
      for (const x of [X - PAV - 1.8, X - PAV + 1.8]) win([s * x, 0, Z1 + PAV_OUT], '+z', false);
      for (const z of [Z0 + 2, zc - 1.6, zc + 1.6, Z1 - 2]) win([s * X, 0, z], s > 0 ? '+x' : '-x', true);
      // paired pilasters on the end pavilions
      for (const x of [X - PAV * 2 + 0.6, X - 0.6]) b.box(0.8, TOP - G, 0.25, stone, { at: [s * x, G, Z1 + PAV_OUT + 0.12], jitter: false });
    }
    for (const x of spread(9, -X + 2, X - 2)) win([x, 0, Z0], '-z', false);

    // ---------------------------------------------------------- the portico, the doors, the steps
    const pz0 = Z1;
    const pz1 = PORT.z1;
    b.box(PORT.w + 0.6, POD, pz1 - pz0, gran, { at: [0, 0, (pz0 + pz1) / 2] });
    b.deck(PORT.w + 0.6, pz1 - pz0, POD, { at: [0, 0, (pz0 + pz1) / 2] });
    for (const x of PORT.cols) column(b, [x, POD, pz1 - 0.8], 0.55, TOP - POD, stone, 'corinthian', 10);
    for (const s of [-1, 1]) b.box(1.2, TOP - POD, 1.2, stone, { at: [s * (PORT.w / 2 - 0.3), POD, pz0 + 0.6] }); // antae
    b.box(PORT.w + 0.8, ENT - TOP, pz1 - pz0 + 0.4, stone, { at: [0, TOP, (pz0 + pz1) / 2 + 0.2] });
    b.extrude([[-PORT.w / 2 - 0.4, 0], [PORT.w / 2 + 0.4, 0], [0, 2.6]], pz1 - pz0 + 0.4, stone, { at: [0, ENT, (pz0 + pz1) / 2 + 0.2] });
    b.gable(PORT.w + 1.0, pz1 - pz0 + 1.2, 2.7, tint(P.copperGreen, -0.05), { at: [0, ENT + 0.02, (pz0 + pz1) / 2 - 0.2], ridge: 'z', thick: 0.14 });
    b.panel(3.4, 1.3, line, { at: [0, ENT + 0.35, pz1 + 0.4], facing: '+z', shape: 'segmental', depth: 0.05 }); // the city's seal in the tympanum
    // three bronze doors under fanlights, windows over them
    for (const x of [-3.2, 0, 3.2]) {
      f.arch(line, [x, POD, pz0], '+z', 0, 0, 2.3, 4.4, 'round', 0.03);
      f.rect(P.bronze, [x, POD, pz0], '+z', 0, 0, 1.8, 3.0, 0.06);
      f.arch(P.windowDark, [x, POD + 3.1, pz0], '+z', 0, 0, 1.8, 1.0, 'round', 0.06);
      sash(f, [x, G + 0.9, pz0], '+z', 1.6, 3.4, { bars: [1, 2], frame: P.cream });
    }
    steps(b, PORT.w + 0.6, POD, STEP_Z - pz1, 10, gran, [0, 0, (pz1 + STEP_Z) / 2]);
    for (const s of [-1, 1]) {
      b.box(1.4, POD + 0.4, STEP_Z - pz1, gran, { at: [s * (PORT.w / 2 + 1.0), 0, (pz1 + STEP_Z) / 2] });
      b.box(1.6, 0.3, 1.6, gran, { at: [s * (PORT.w / 2 + 1.0), POD + 0.4, STEP_Z - 0.8] });
    }

    // ---------------------------------------------------------- the dome
    const dz = DOME.z;
    b.box(11, DOME.drum0 - DOME.base, 11, stone, { at: [0, DOME.base, dz] });
    b.box(11.6, 0.5, 11.6, stone, { at: [0, DOME.drum0 - 0.5, dz] });
    b.cyl(DOME.r - 0.3, DOME.drum1 - DOME.drum0, stone, { at: [0, DOME.drum0, dz], segs: 16 });
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const r = DOME.r + 0.1;
      b.box(0.5, DOME.drum1 - DOME.drum0 - 0.5, 0.5, stone, { at: [Math.sin(a) * r, DOME.drum0, dz + Math.cos(a) * r], rotY: a, jitter: false });
      const a2 = a + Math.PI / 12;
      sash(f, [Math.sin(a2) * (DOME.r - 0.27), DOME.drum0 + 0.7, dz + Math.cos(a2) * (DOME.r - 0.27)], a2, 1.0, 2.4, { bars: [1, 1], shape: 'round', frame: stone });
    }
    b.cyl(DOME.r + 0.6, 0.6, stone, { at: [0, DOME.drum1 - 0.5, dz], segs: 16 });
    b.dome(DOME.r, P.copperGreen, { at: [0, DOME.drum1 + 0.1, dz], segs: 16, squash: 1.15 });
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      b.lathe(
        [0, 0.25, 0.5, 0.75, 0.92, 1].map((t) => [DOME.r * Math.cos((t * Math.PI) / 2) + 0.06, DOME.drum1 + 0.1 + DOME.r * 1.15 * Math.sin((t * Math.PI) / 2)] as [number, number]),
        tint(P.copperGreen, -0.1),
        { at: [0, 0, dz], segs: 1, start: a - 0.04, sweep: 0.08 },
      );
    }
    const lan = DOME.drum1 + 0.1 + DOME.r * 1.15 - 0.3;
    b.cyl(1.0, 2.0, stone, { at: [0, lan, dz], segs: 8 });
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
      f.rect(P.windowDark, [Math.sin(a) * 0.97, lan + 0.4, dz + Math.cos(a) * 0.97], a, 0, 0, 0.45, 1.1, 0.02);
    }
    b.dome(1.1, P.copperGreen, { at: [0, lan + 2.0, dz], segs: 8 });
    b.cyl(0.07, 1.4, P.bronze, { at: [0, lan + 3.0, dz], segs: 4 });
    b.sphere(0.25, P.gold, { at: [0, lan + 4.4, dz], segs: 6 });
    f.flush();

    // ---------------------------------------------------------- colliders
    rectCollider(b, -X - 0.2, X + 0.2, Z0 - 0.2, Z1 + 0.05);
    for (const s of [-1, 1]) {
      rectCollider(b, s > 0 ? X - PAV * 2 - 0.2 : -X - 0.2, s > 0 ? X + 0.2 : -X + PAV * 2 + 0.2, Z1, Z1 + PAV_OUT + 0.2);
      b.collider(1.4, STEP_Z - pz1, { at: [s * (PORT.w / 2 + 1.0), 0, (pz1 + STEP_Z) / 2] });
      b.collider(0.7, 0.7, { at: [s * 8.4, 0, STEP_Z + 0.6] });
    }
    for (const x of PORT.cols) b.collider(1.2, 1.2, { at: [x, 0, pz1 - 0.8] });
    b.collider(2, 2, { at: [-13.5, 0, 11.2] });
  },
};
