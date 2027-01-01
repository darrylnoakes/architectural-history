import { P, car, eucalyptus, mix, tint, type Builder, type BuildingDef, type Vec3 } from '@ah/kit';
import {
  Q, RAIL, SHADE, STANDARD, ballast, bars, benches, boxes, bufferStop, carriage, dieselEngine, disc, people, platform, quad, rails, ramp, range, semaphore, soup, steamEngine, wagon, wallHeads, wallRects, waterCrane,
  type Bx, type Rect, type V,
} from './shared';

/*
 * Stands alone on 76 x 56, the forecourt in front (+Z). Three tracks of standard gauge run along X from
 * edge to edge at z = TA, TB and TC. Platform 1 lies between the station block and TA, the island
 * platform between TA and TB. Behind TC are the turntable, the engine shed and the coal stage.
 */
const TA = 2.0, TB = -7.9, TC = -12.6, E = 38, PY = 0.95, G = 1.65;
const X0 = -26, X1 = 30, B0 = 9.6, B1 = 18.4, BW = 12, BH = 5.9;
/** The turntable: its middle and radius. */
const CX = -5, CZ = -21, R = 6.2;
const stone = P.mizziLimestone, dressed = P.melekeLimestone, steelwork = mix(P.iron, P.doorGreen, 0.35);
const cinder = mix(P.gravel, P.asphalt, 0.45), bed = mix(P.gravel, P.wadiGravel, 0.5);

/** A straight length of track between two points [x, z], for the yard. */
function lead(b: Builder, p: readonly [number, number], q: readonly [number, number], rust = false): void {
  const L = Math.hypot(q[0] - p[0], q[1] - p[1]);
  b.group({ at: [(p[0] + q[0]) / 2, 0, (p[1] + q[1]) / 2], rotY: -Math.atan2(q[1] - p[1], q[0] - p[0]) }, () => rails(b, 0, -L / 2, L / 2, STANDARD, rust ? { steel: P.rust } : undefined));
}

/** The island canopy: a shallow double slope of corrugated sheet on one row of lattice posts. */
function canopy(b: Builder): void {
  const x0 = -23, x1 = 27, zc = (TA + TB) / 2, d = 7.2, y = 4.75, n = 6;
  b.gable(x1 - x0, d, 0.95, P.tinSheet, { at: [(x0 + x1) / 2, y, zc], thick: 0.1, wall: tint(P.tinSheet, -0.08), ...Q });
  boxes(b, [-1, 1].map((s): Bx => [(x0 + x1) / 2, y - 0.2, zc + (s * d) / 2, x1 - x0, 0.32, 0.06]), P.cream, { under: true });
  const list: [V, V][] = [], xs = range(n, x0 + 2, x1 - 2), h = y + 0.75;
  for (const x of xs) {
    for (const sx of [-0.2, 0.2]) for (const sz of [-0.2, 0.2]) list.push([[x + sx, PY, zc + sz], [x + sx, h, zc + sz]]);
    for (const [k, yy] of range(5, PY + 0.2, h - 1.1).entries()) for (const s of [-1, 1]) {
      const a = k % 2 ? 0.2 : -0.2;
      list.push([[x + a, yy, zc + s * 0.2], [x - a, yy + 0.88, zc + s * 0.2]]);
    }
    // brackets reaching out to both eaves
    for (const s of [-1, 1]) list.push([[x, 3.7, zc + s * 0.2], [x, y - 0.02, zc + s * 3.4]], [[x, h - 0.05, zc], [x, y + 0.02, zc + s * 3.5]], [[x, 4.2, zc + s * 1.75], [x, y + 0.42, zc + s * 1.75]]);
  }
  bars(b, list, 0.045, steelwork);
  boxes(b, xs.map((x): Bx => [x, PY, zc, 0.6, 0.35, 0.6]), P.concrete);
}

/** The station block: one long storey with its middle raised, and an arcade to the forecourt. */
function block(b: Builder): void {
  const zc = (B0 + B1) / 2, d = B1 - B0;
  boxes(b, [[0, 0, zc, BW * 2 + 0.3, PY, d + 0.3]], tint(stone, -0.05));
  b.ashlar(BW * 2, BH, d, stone, { at: [0, 0, zc], manner: 'block', course: 0.46, stones: 120, only: ['+z', '-z'], ...Q });
  b.ashlar(8, 2.4, d - 0.6, stone, { at: [0, BH, zc], manner: 'block', course: 0.46, stones: 60, only: ['+z', '-z'], ...Q });
  boxes(b, [[0, BH - 0.7, zc, BW * 2 + 0.36, 0.22, d + 0.36], [0, BH, zc, BW * 2 + 0.1, 0.12, d + 0.1], [0, BH + 2.4, zc, 8.4, 0.22, d - 0.2]], dressed, { under: true });
  boxes(b, [[0, BH + 0.121, zc, BW * 2 - 0.5, 0.01, d - 0.5]], P.limePlasterLevant);
  for (const [f, z] of [['+z', B1 - 0.3], ['-z', B0 + 0.3]] as const) {
    wallRects(b, [[-2.6, BH + 0.75, 1.1, 1.0], [2.6, BH + 0.75, 1.1, 1.0]], P.windowDark, [0, 0, z], f, 0.05);
    disc(b, 1.75, P.iron, [0, BH + 0.4, z], f, 0.06);
    disc(b, 1.5, P.white, [0, BH + 0.525, z], f, 0.08, { glow: true });
    wallRects(b, [[0, BH + 1.27, 0.08, 0.6], [0.2, BH + 1.24, 0.4, 0.08]], P.black, [0, 0, z], f, 0.1);
  }
  const doors: Rect[] = [[-7.2, PY, 1.5, 3.0], [0, PY, 1.9, 3.1], [7.2, PY, 1.5, 3.0]];
  const wins: Rect[] = [[-10.2, PY + 0.9, 1.2, 2.0], [-4.2, PY + 0.9, 1.2, 2.0], [4.2, PY + 0.9, 1.2, 2.0], [10.2, PY + 0.9, 1.2, 2.0]];
  const face = (list: Rect[], ds: Rect[], at: Vec3, f: '+z' | '-z' | '+x' | '-x') => {
    wallHeads(b, [...list.map(([u, y, w, h]): Rect => [u, y - 0.14, w + 0.4, h + 0.36]), ...ds.map(([u, y, w, h]): Rect => [u, y, w + 0.4, h + 0.22])], dressed, at, f, 0.09);
    wallHeads(b, list, P.windowDark, at, f, 0.11);
    wallRects(b, list.flatMap(([u, y, w, h]): Rect[] => [[u, y, 0.06, h - 0.1], [u, y + h * 0.62, w, 0.06]]), P.white, at, f, 0.13);
    wallHeads(b, ds, P.doorGreenLevant, at, f, 0.11);
    wallRects(b, ds.map(([u, y, w, h]): Rect => [u, y + h * 0.5, w * 0.72, h * 0.3]), P.windowDark, at, f, 0.13);
  };
  face(wins, doors, [0, 0, B1], '+z');
  face(wins, doors, [0, 0, B0], '-z');
  for (const f of ['+x', '-x'] as const) face([[-2.2, PY + 0.9, 1.2, 2.0], [2.2, PY + 0.9, 1.2, 2.0]], [], [f === '+x' ? BW : -BW, 0, zc], f);
  // the arcade, with a flat roof one can walk on
  const az = B1 + 3;
  b.box(BW * 2 + 0.3, PY, 3.3, tint(stone, -0.05), { at: [0, 0, B1 + 1.65], ...Q });
  b.arcade(BW * 2, 3.95, 7, stone, { at: [0, PY, az - 0.25], t: 0.5, shape: 'round', pier: 0.9, openH: 3.2, ...Q });
  b.sym((s) => b.archway(2.5, 3.95, stone, { at: [s * (BW - 0.25), PY, B1 + 1.25], facing: s > 0 ? '+x' : '-x', t: 0.5, shape: 'round', open: 1.7, openH: 3.1, ...Q }));
  boxes(b, [[0, PY + 3.95, B1 + 1.55, BW * 2 + 0.3, 0.25, 3.3]], dressed, { under: true });
  b.stairs(7, PY, 1.5, 5, dressed, { at: [0, 0, az + 1.05] });
  // the lean-to over platform 1
  const o: number[] = [], ze = 4.7, y0 = 4.85, y1 = 4.15;
  quad(o, [-BW, y0, B0], [-BW, y1, ze], [BW, y1, ze], [BW, y0, B0]);
  soup(b, o, P.tinSheet);
  boxes(b, [[0, y1 - 0.26, ze, BW * 2, 0.28, 0.06]], P.cream, { under: true });
  boxes(b, range(6, -BW + 0.6, BW - 0.6).map((x): Bx => [x, PY, ze + 0.7, 0.16, y1 - PY + 0.04, 0.16]), steelwork);
  bars(b, range(6, -BW + 0.6, BW - 0.6).flatMap((x): [V, V][] => [[[x, 3.3, ze + 0.7], [x, 4.15, ze]], [[x, 3.3, ze + 0.7], [x, 4.4, ze + 2]]]), 0.04, steelwork);
}

/** The signal cabin on its steel legs, glazed on every side, with the wires that work the points. */
function cabin(b: Builder, x: number, z: number): void {
  const y = 3.6;
  boxes(b, [-1.7, 1.7].flatMap((u) => [-1.4, 1.4].map((v): Bx => [x + u, 0, z + v, 0.22, y, 0.22])), steelwork);
  bars(b, [-1.4, 1.4].flatMap((v): [V, V][] => [[[x - 1.7, 0.3, z + v], [x + 1.7, y, z + v]], [[x + 1.7, 0.3, z + v], [x - 1.7, y, z + v]]]), 0.04, steelwork);
  b.box(4.4, 0.95, 3.6, P.larch, { at: [x, y, z], ...Q });
  b.box(4.3, 1.45, 3.5, P.windowDark, { at: [x, y + 0.95, z], ...Q });
  for (const f of ['+z', '-z', '+x', '-x'] as const) {
    const long = f === '+z' || f === '-z', w = long ? 4.3 : 3.5, at: Vec3 = [x + (long ? 0 : (f === '+x' ? 2.15 : -2.15)), 0, z + (long ? (f === '+z' ? 1.75 : -1.75) : 0)];
    wallRects(b, range(long ? 6 : 5, -w / 2 + 0.05, w / 2 - 0.05).map((u): Rect => [u, y + 0.95, 0.09, 1.45]), P.white, at, f, 0.03);
  }
  b.box(4.5, 0.12, 3.7, P.white, { at: [x, y + 2.4, z], ...Q });
  b.gable(4.4, 3.6, 0.9, P.asbestosSheet, { at: [x, y + 2.52, z], overhang: 0.45, wall: P.larch, thick: 0.1, ...Q });
  b.stairs(0.9, y, 3.6, 12, P.oak, { at: [x + 3.95, 0, z + 0.9], rotY: Math.PI / 2 });
  // wires on short posts toward the points
  bars(b, [[[x + 1.8, 0.35, z - 1.6], [x + 1.8, 0.35, TA + 2.6]], ...range(3, z - 2, TA + 2.7).map((v): [V, V] => [[x + 1.8, 0, v], [x + 1.8, 0.45, v]])], 0.03, P.iron);
}

/** The engine shed for two, open to the turntable at -X. */
function engineShed(b: Builder, x0: number, x1: number, z0: number, z1: number, t1: number, t2: number): void {
  const L = x1 - x0, xc = (x0 + x1) / 2, d = z1 - z0, zc = (z0 + z1) / 2, h = 5.6;
  for (const s of [-1, 1]) {
    const z = s > 0 ? z1 - 0.25 : z0 + 0.25;
    b.box(L, h, 0.5, stone, { at: [xc, 0, z], ...Q });
    boxes(b, range(6, x0 + 0.4, x1 - 0.4).map((x): Bx => [x, 0, z + s * 0.2, 0.7, h - 0.5, 0.5]), tint(stone, 0.02));
    wallHeads(b, range(5, x0 + 2.7, x1 - 2.7).map((x): Rect => [s * (x - xc), 1.6, 1.9, 2.6]), P.windowDark, [xc, 0, s > 0 ? z1 : z0], s > 0 ? '+z' : '-z', 0.04);
  }
  b.box(0.5, h, d, stone, { at: [x1 - 0.25, 0, zc], ...Q });
  wallHeads(b, [[-2.4, 1.6, 1.9, 2.6], [2.4, 1.6, 1.9, 2.6]], P.windowDark, [x1, 0, zc], '+x', 0.04);
  // the front: two tall doorways and a gable
  boxes(b, [[x0 + 0.25, 0, z1 - 0.5, 0.5, h, 1.0], [x0 + 0.25, 0, z0 + 0.5, 0.5, h, 1.0], [x0 + 0.25, 0, (t1 + t2) / 2, 0.5, h, Math.abs(t1 - t2) - 3.7], [x0 + 0.25, 4.9, zc, 0.5, h - 4.9, d]], stone, { under: true });
  b.box(L - 1, 0.02, d - 1, tint(cinder, -0.12), { at: [xc, 0.2, zc], ...Q });
  b.gable(L, d, 1.9, P.tinSheet, { at: [xc, h, zc], overhang: 0.45, wall: stone, thick: 0.1, ...Q });
  b.gable(L - 5, 1.8, 0.45, P.tinSheet, { at: [xc, h + 2.25, zc], overhang: 0.3, wall: SHADE, thick: 0.08, ...Q });
  boxes(b, [[xc, h + 1.6, zc, L - 5, 0.68, 1.7]], SHADE);
}

function build(b: Builder): void {
  const cut = b.since(1948), diesel = b.since(1960);
  // ---- the ground: earth in front, cinders round the engine shed with a round hole for the turntable
  b.box(E * 2, 0.05, 23.6, mix(P.hamraSoil, P.sand, 0.5), { at: [0, 0, 16.2], ...Q });
  b.box(44, 0.05, 5.0, mix(P.asphalt, P.gravel, 0.35), { at: [0, 0.05, 25.2], ...Q });
  const hole = range(25, 0, Math.PI * 2).slice(0, 24).map((a): [number, number] => [CX + Math.cos(a) * R, -CZ + Math.sin(a) * R]);
  b.extrude([[-E, 14.4], [E, 14.4], [E, 28], [-E, 28]], 0.2, cinder, { at: [0, 0.1, 0], rot: [-Math.PI / 2, 0, 0], holes: [hole], ...Q });
  for (const z of [TA, TB, TC]) ballast(b, z, -E, E, 1.6, bed);

  // ---- platforms, with a boarded crossing at the end between them
  const top = mix(P.concrete, stone, 0.5);
  platform(b, X0, X1, TA + G, B0 + 0.1, PY, ['-z'], stone, top, P.concrete);
  platform(b, X0, X1, TB + G, TA - G, PY, ['+z', '-z'], stone, top, P.concrete);
  ramp(b, X0 - 4.5, X0, TA + G, 7.6, PY, top);
  ramp(b, X0 - 4.5, X0, TB + G, TA - G, PY, top);
  boxes(b, range(7, TA - 1.3, TA + 1.3).filter((_, i) => i !== 1 && i !== 5).map((z): Bx => [X0 - 5.8, 0.2, z, 2.6, 0.22, 0.4]), P.oakDark);

  canopy(b);
  block(b);
  cabin(b, -34, 8.4);
  const S0 = 12.5, S1 = 36.5, t1 = -18.6, t2 = -23.6;
  engineShed(b, S0, S1, -26.6, -15.6, t1, t2);
  rails(b, TA, -E, E, STANDARD, { pitch: 1.2 });
  rails(b, TB, -E, E, STANDARD, { pitch: 1.2 });
  rails(b, t1, S0 - 1.4, S1 - 1.5, STANDARD);
  rails(b, t2, S0 - 1.4, S1 - 1.5, STANDARD);
  for (const t of [t1, t2]) {
    const a = Math.atan2(t - CZ, S0 - 1.4 - CX);
    lead(b, [CX + Math.cos(a) * (R + 0.15), CZ + Math.sin(a) * (R + 0.15)], [S0 - 1.4, t]);
  }
  const la = Math.atan2(TC - 0.4 - CZ, -29 - CX);
  lead(b, [CX + Math.cos(la) * (R + 0.15), CZ + Math.sin(la) * (R + 0.15)], [-29, TC - 0.4]);

  // ---- the turntable: a shallow walled pit, a ring rail and a bridge on a middle pivot
  b.lathe([[R - 0.02, 0], [R - 0.02, 0.32], [R + 0.4, 0.32], [R + 0.4, 0.18]], P.concrete, { at: [CX, 0, CZ], segs: 24, ...Q });
  b.cyl(R, 0.03, tint(cinder, -0.1), { at: [CX, 0, CZ], segs: 24, ...Q });
  b.lathe([[R - 0.55, 0.03], [R - 0.55, 0.12], [R - 0.45, 0.12], [R - 0.45, 0.03]], P.rust, { at: [CX, 0, CZ], segs: 24, ...Q });
  b.group({ at: [CX, 0, CZ], rotY: -la + 0.32 }, () => {
    const l = R * 2 - 0.12;
    boxes(b, [[0, 0.14, 0, l, 0.12, 3.0]], P.oakSilver, { under: true });
    boxes(b, [[0, 0.1, 1.45, l, 0.85, 0.14], [0, 0.1, -1.45, l, 0.85, 0.14], [0, 0.93, 1.45, l, 0.07, 0.4], [0, 0.93, -1.45, l, 0.07, 0.4], ...[-1, 1].map((s): Bx => [0, 0.26, s * 0.752, l, RAIL - 0.26, 0.07])], steelwork, { under: true });
    boxes(b, range(7, -l / 2 + 0.3, l / 2 - 0.3).flatMap((x): Bx[] => [[x, 0.12, 1.56, 0.08, 0.8, 0.14], [x, 0.12, -1.56, 0.08, 0.8, 0.14]]), tint(steelwork, 0.05));
    b.beam([l / 2 - 0.4, 0.8, 1.6], [l / 2 + 0.2, 1.1, 3.2], 0.12, 0.12, P.oak, Q);
  });
  b.cyl(0.6, 0.14, P.iron, { at: [CX, 0, CZ], segs: 10, ...Q });

  // ---- water: an iron tank on a steel trestle
  const wx = -32.5, wz = -21.5;
  boxes(b, [-1.7, 1.7].flatMap((u) => [-1.7, 1.7].map((v): Bx => [wx + u, 0.2, wz + v, 0.26, 5.8, 0.26])), steelwork);
  bars(b, [-1.7, 1.7].flatMap((v): [V, V][] => [[[wx - 1.7, 0.4, wz + v], [wx + 1.7, 5.8, wz + v]], [[wx + 1.7, 0.4, wz + v], [wx - 1.7, 5.8, wz + v]], [[wx + v, 0.4, wz - 1.7], [wx + v, 5.8, wz + 1.7]], [[wx + v, 0.4, wz + 1.7], [wx + v, 5.8, wz - 1.7]]]), 0.05, steelwork);
  b.box(4.8, 2.4, 4.8, P.rust, { at: [wx, 6, wz], ...Q });
  boxes(b, [-1.6, 0, 1.6].flatMap((u): Bx[] => [[wx + u, 6, wz, 0.09, 2.4, 4.92], [wx, 6, wz + u, 4.92, 2.4, 0.09], [wx, 6.75 + u * 0.7, wz, 4.92, 0.09, 4.92]]), tint(P.rust, -0.06));
  boxes(b, [[wx, 0.2, wz, 0.3, 5.8, 0.3]], P.iron);

  // ---- trees, benches, lamps, a blank board at each end of the island
  eucalyptus(b, 11, [-26, 0, 21], { seed: 3 });
  eucalyptus(b, 10, [22, 0, 20], { seed: 11 });
  const zi = (TA + TB) / 2;
  benches(b, [[-11, PY, zi], [-1, PY, zi], [9, PY, zi], [19, PY, zi], [-9, PY, B0 - 0.6], [3.6, PY, B0 - 0.6]], P.oak, 2);
  boxes(b, [-24.6, 28.8].flatMap((x): Bx[] => [[x, PY, zi - 1.3, 0.12, 2.4, 0.12], [x, PY, zi + 1.3, 0.12, 2.4, 0.12]]), P.oakDark);
  boxes(b, [-24.6, 28.8].map((x): Bx => [x, PY + 1.5, zi, 0.08, 0.8, 2.8]), P.white, { under: true });
  const lit = [-16, -2, 12, 24];
  boxes(b, lit.map((x): Bx => [x, 4.2, zi, 0.3, 0.3, 0.3]), P.windowLit, { under: true });
  for (const x of lit) b.light([x, PY, zi], 5, 0xffd090);
  for (const x of [-8, 0, 8]) b.light([x, PY, 7.2], 4, 0xffd090);
  boxes(b, [-8, 0, 8].map((x): Bx => [x, 3.95, 7, 0.26, 0.26, 0.26]), P.windowLit, { under: true });
  for (const [x, z] of [[-18, 27], [18, 27], [8, -14.9]] as const) {
    b.cyl(0.1, 6, P.stockadeTimber, { at: [x, 0, z], segs: 6, ...Q });
    boxes(b, [[x, 5.6, z - 0.4, 0.4, 0.14, 0.4]], P.windowLit, { under: true });
    b.light([x, 0.1, z - 0.4], 7, 0xffd090);
  }
  semaphore(b, [-36.4, 0, (TA + TB) / 2 + 1], 8, true);
  semaphore(b, [33.5, 0, (TA + TB) / 2 - 1], 8, false);

  b.collider(BW * 2, B1 - B0, { at: [0, 0, (B0 + B1) / 2] });
  b.deck(BW * 2, 3.3, PY, { at: [0, 0, B1 + 1.65] });
  b.collider(4.4, 3.6, { at: [-34, 0, 8.4] });
  b.collider(S1 - S0, 11, { at: [(S0 + S1) / 2, 0, -21.1] });
  b.collider(3.8, 3.8, { at: [wx, 0, wz] });

  // ---- what later years change
  rails(b, TC, -E, cut ? 14 : E, STANDARD, { pitch: 1.2, steel: cut ? P.rust : undefined });
  if (cut) {
    bufferStop(b, 14, TC, 1);
    for (const [x, r] of [[17, 0.6], [20.5, 0.8], [24, 0.5], [28.4, 0.9], [33, 0.6]] as const) b.lasting(() => { b.blob(r, P.bathaScrub, { at: [x, 0.3, TC + (r - 0.7) * 2], stretch: [1.5, 0.6, 1], detail: 0, ...Q }); });
  }
  const goods = mix(P.rust, P.oakDark, 0.3);
  for (const x of cut ? [-13.5, -6.8, 9.6] : [-13.5, -6.8, 14, 20.7, 27.4]) wagon(b, x, TC, STANDARD, goods, Math.round(x) === -7 || Math.round(x) === 21 ? { load: P.basaltGalilee } : undefined);
  // the coal stage
  const kx = -20, kz = -23.6;
  boxes(b, [[kx, 0.2, kz, 9, 1.5, 4.6]], P.oakSilver);
  boxes(b, range(6, kx - 4.4, kx + 4.4).flatMap((x): Bx[] => [[x, 0.2, kz + 2.36, 0.24, 1.7, 0.16], [x, 0.2, kz - 2.36, 0.24, 1.7, 0.16]]), P.oakDark);
  if (!diesel) {
    b.loose(() => { for (const [x, z, r] of [[kx - 2.4, kz - 0.5, 1.5], [kx, kz - 0.7, 1.7], [kx + 2.2, kz - 0.3, 1.3]] as const) b.blob(r, 0x232325, { at: [x, 1.7, z], stretch: [1.2, 0.75, 1], detail: 0, ...Q }); });
    b.cyl(0.16, 2.6, P.castIron, { at: [kx + 3.7, 1.7, kz + 1.2], segs: 6, ...Q });
    b.beam([kx + 3.7, 3.0, kz + 1.2], [kx + 3.2, 4.9, kz + 3.7], 0.14, 0.14, P.castIron, Q);
    bars(b, [[[kx + 3.7, 4.3, kz + 1.2], [kx + 3.2, 4.9, kz + 3.7]], [[kx + 3.2, 4.9, kz + 3.7], [kx + 3.2, 2.6, kz + 3.7]]], 0.025, P.iron);
    waterCrane(b, X1 + 1.5, TA - 2.2, 0, 1);
    waterCrane(b, X0 - 1.0, TB + 2.2, 0.75, -1);
    steamEngine(b, -24.6, TA, STANDARD, P.black);
    b.group({ at: [S0 - 4, 0, t2] }, () => steamEngine(b, 0, 0, STANDARD, mix(P.black, P.shutterGreen, 0.3)));
    b.dome(0.9, tint(P.whitewashAged, -0.05), { at: [S0 + 3, 8.2, t1], segs: 6, ...Q });
  } else {
    dieselEngine(b, -24.6, TA, P.steelRoofBlue, P.cream);
    b.group({ at: [S0 - 4, 0, t1] }, () => dieselEngine(b, 0, 0, P.steelRoofBlue, P.cream));
    for (const [x, z, r] of [[CX - 3, CZ + 3.6, 0.7], [CX + 3.6, CZ - 3.2, 0.9], [CX + 1.4, CZ + 3.9, 0.5], [kx, kz, 1.0], [kx - 3, kz + 1, 0.7]] as const) b.lasting(() => { b.blob(r, P.bathaScrub, { at: [x, Math.abs(x - kx) < 4 ? 1.8 : 0.15, z], stretch: [1.3, 0.6, 1.2], detail: 0, ...Q }); });
  }
  const coat = diesel ? P.steelRoofBlue : mix(P.oakDark, P.doorRed, 0.3);
  for (const x of [-4.3, 10.2, 24.7]) carriage(b, x, TA, 14, STANDARD, coat, { band: P.cream });
  people(b, [[-16, PY, zi + 1.4], [-14.6, PY, zi + 1.7], [4.2, PY, zi + 1.2], [5.2, PY, zi + 1.6], [14, PY, zi + 1.5], [-3, PY, 6.4], [6.3, PY, 7], [3, 0.1, 23.4], [-8, 0.1, 24.2]],
    diesel ? [P.whitewash, P.shutterBlueLevant, P.khakiCanvas] : [P.khakiCanvas, P.whitewashAged, P.norenIndigo, P.goatHair]);
  car(b, diesel ? 'sixties' : 'thirties', diesel ? P.whitewashAged : P.black, [-13.5, 0.1, 25.2], Math.PI / 2);
  if (!diesel) b.loose(() => { boxes(b, [[14, PY, 6.4, 1, 0.7, 0.8], [14, PY, 7.4, 0.9, 0.6, 0.8], [15.2, PY, 6.6, 1.0, 0.9, 0.8], [14, PY + 0.7, 6.4, 0.8, 0.5, 0.6]], P.pine); });
}

export const junction: BuildingDef = {
  id: 'junction',
  name: 'Railway junction',
  style: 'British military and Mandate railway building',
  date: 'c. 1920',
  summary:
    'The British army laid a railway across Sinai behind its advance, and in February 1918 it reached Lydda, where it met the line from Jaffa to Jerusalem. The junction became the most important in the country. A traveller could go to Cairo with one change of train at the Suez Canal, and an army line on from Haifa to Beirut was finished in 1942. ' +
    'Arab and Jewish railwaymen worked here side by side, and joined in one union at times. In April 1946 they struck together with the post office. The main workshops were at Haifa. ' +
    'Lydda airport, 5 km north, was built from 1934 and opened in 1936.',
  materials: ['limestone', 'rolled steel', 'corrugated iron', 'concrete platforms', 'timber', 'cinders'],
  modelledOn: 'Lydda Junction as the army and Palestine Railways laid it out between 1917 and 1920, made much smaller: the real yard had many more tracks. The buildings are generic for the railway and the date',
  revisions: [
    { year: 1948, note: 'Israeli forces took Lydda on 11 July 1948, and on the army’s order most of its Arab inhabitants were expelled eastwards. The line to Egypt was cut by the armistice lines of 1949, and no train has gone through to Cairo since. The third track ends at a buffer stop, and Israel Railways runs the junction.' },
    { year: 1960, note: 'Diesel engines have replaced steam. They need no coal stage and no water crane, and can be driven from either end, so the turntable stands idle.' },
  ],
  lookFor: [
    { label: 'Island platform', note: 'One platform between two tracks lets passengers cross from one train to another without leaving it. That is the whole purpose of a junction.', at: [8, 1.4, -5.6] },
    { label: 'Lattice posts', note: 'Light angle steel riveted into open posts holds up the long canopy. The parts came by ship and were bolted together here.', at: [2, 3.6, -2.7] },
    { label: 'Turntable', note: 'A steam engine runs best forwards. Two men could push it round on this balanced bridge and send it back the way it came.', at: [-5, 1.3, -21] },
    { label: 'Signal cabin', note: 'From this height the signalman saw every track. Levers inside pulled wires to the points and signals.', at: [-34, 5.4, 6.4] },
    { label: 'Arcade', note: 'Round arches of plain squared stone give shade to the entrance. Many public buildings of the British years were faced in the local stone.', at: [7, 4.3, 21.6] },
  ],
  build,
};
