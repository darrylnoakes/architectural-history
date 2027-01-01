import { P, car, datePalm, donkey, lamp, mix, sycamoreFig, tint, waterJars, type Builder, type BuildingDef, type Facing, type Vec3 } from '@ah/kit';
import {
  Q, SHADE, bars, boxes, carriage, dieselEngine, disc, letters, platform, quad, semaphore, soup, steamEngine, track, valance, wallArches, wallRects,
  type Bx, type Rect, type V,
} from './shared';

/*
 * Stands alone on 54 x 30. The town and the forecourt are in front (+Z); the line is behind, along X from
 * edge to edge: the first track at z = T1, the second (from 1985) at z = T2.
 */
const T1 = -6.4, T2 = -10.6;
/** Floor and platform height; the building's half width, back and front of the main body; the head of its wall. */
const PY = 0.75, HW = 13, Z0 = 3.6, Z1 = 8.2, H = 5.4;
const brick = mix(P.brickRed, P.khedivalOchre, 0.28), trim = P.ablaqCream, green = P.shutterGreenNile, iron = tint(P.shutterGreenNile, -0.05);

/** Round-headed doors or windows with a stone surround, louvred leaves and a glazed fanlight. */
function openings(b: Builder, list: readonly Rect[], at: Vec3, f: Facing, leaf: number = green): void {
  wallArches(b, list.map(([u, y, w, h]): Rect => [u, y, w + 0.44, h + 0.22]), trim, at, f, 0.05);
  wallArches(b, list, P.windowDark, at, f, 0.08);
  wallRects(b, list.map(([u, y, w, h]): Rect => [u, y, w, h - w / 2 - 0.1]), leaf, at, f, 0.1);
  wallRects(b, list.map(([u, y, , h]): Rect => [u, y, 0.06, h]), tint(leaf, -0.06), at, f, 0.12);
}

function build(b: Builder): void {
  const raised = b.since(1935), concrete = b.since(1985), pharaonic = b.since(2015);
  // ---- the ground: a gravelled forecourt with a kerb, and the line behind
  b.box(53.6, 0.06, 29.6, mix(P.desertGravel, P.desertSand, 0.5), { ...Q });
  b.box(38, 0.05, 5.2, mix(P.desertSand, P.concreteDark, 0.25), { at: [0, 0.06, 12.1], ...Q });
  track(b, T1, -27, 27);
  platform(b, -14, 27, T1 + 1.7, Z0, PY, '-z', brick, P.cliffLimestone);
  soup(b, (() => {
    const o: number[] = [], z0 = T1 + 1.7, z1 = Z0;
    quad(o, [-18, 0.06, z1], [-14, PY, z1], [-14, PY, z0], [-18, 0.06, z0]);
    o.push(-18, 0, z1, -14, 0, z1, -14, PY, z1, -14, 0, z0, -18, 0, z0, -14, PY, z0);
    return o;
  })(), P.cliffLimestone);

  // ---- the building: a low range, its two end rooms brought forward with a veranda between
  const zc = (Z0 + Z1) / 2, D = Z1 - Z0, PW = 4.4, PZ = 10.2, px = HW - PW / 2;
  b.box(HW * 2 + 0.3, PY, PZ - Z0 + 0.15, P.cliffLimestone, { at: [0, 0, (Z0 + PZ) / 2 + 0.07], ...Q });
  b.box(HW * 2, H - PY, D, brick, { at: [0, PY, zc], ...Q });
  b.sym((s) => b.box(PW, H - PY, PZ - Z0, brick, { at: [s * px, PY, (Z0 + PZ) / 2], ...Q }));
  // plinth course, corner stones, cornice and a low parapet
  const q: Bx[] = [];
  for (const s of [-1, 1]) for (const [x, z] of [[HW, Z0], [HW, PZ], [HW - PW, PZ]] as const) for (let k = 0; k < 5; k++) q.push([s * x, PY + 0.3 + k * 0.92, z, k % 2 ? 0.62 : 0.9, 0.44, k % 2 ? 0.9 : 0.62]);
  boxes(b, q.map(([x, y, z, w, h, d]): Bx => [x - Math.sign(x) * (Math.abs(x) === HW - PW ? -1 : 1) * (w / 2 - 0.06), y, z - (z === Z0 ? -1 : 1) * (d / 2 - 0.06), w, h, d]), trim);
  boxes(b, [[0, H - 0.05, zc, HW * 2 + 0.5, 0.26, D + 0.5]], trim, { under: true });
  b.sym((s) => boxes(b, [[s * px, H - 0.05, (Z0 + PZ) / 2, PW + 0.5, 0.26, PZ - Z0 + 0.5]], trim, { under: true }));
  boxes(b, [
    [0, H + 0.2, Z0 + 0.12, HW * 2, 0.6, 0.26], [0, H + 0.2, Z1 - 0.12, HW * 2 - PW * 2, 0.6, 0.26],
    ...[-1, 1].flatMap((s): Bx[] => [[s * (HW - 0.12), H + 0.2, (Z0 + PZ) / 2, 0.26, 0.6, PZ - Z0], [s * (HW - PW + 0.12), H + 0.2, (Z1 + PZ) / 2, 0.26, 0.6, PZ - Z1], [s * px, H + 0.2, PZ - 0.12, PW, 0.75, 0.26]]),
  ], brick);
  boxes(b, [[0, H + 0.2, zc, HW * 2 - 0.4, 0.05, D - 0.3]], P.limewashNile);

  openings(b, [[-6.4, PY + 0.02, 1.25, 3.1], [-4.0, PY + 0.02, 1.25, 3.1], [4.0, PY + 0.02, 1.25, 3.1], [6.4, PY + 0.02, 1.25, 3.1]], [0, 0, Z1], '+z');
  openings(b, [[-11.4, PY + 0.9, 1.15, 2.4], [-9.4, PY + 0.9, 1.15, 2.4], [9.4, PY + 0.9, 1.15, 2.4], [11.4, PY + 0.9, 1.15, 2.4]].map(([u, y, w, h]): Rect => [u! + (u! > 0 ? 0.4 : -0.4) * (Math.abs(u!) < 10 ? 1 : 0) + (Math.abs(u!) > 10 ? (u! > 0 ? 0.25 : -0.25) : 0), y!, w!, h!]), [0, 0, PZ], '+z');
  openings(b, [-10.6, -7.8, -5, -2.2, 2.2, 5, 7.8, 10.6].map((u): Rect => [u, PY + 0.02, 1.3, 3.1]), [0, 0, Z0], '-z');
  for (const f of ['+x', '-x'] as const) openings(b, [[-2, PY + 0.9, 1.15, 2.4], [0.6, PY + 0.9, 1.15, 2.4], [2.4, PY + 0.9, 1.15, 2.4]].slice(0, 2) as Rect[], [f === '+x' ? HW : -HW, 0, 7], f);

  // the veranda: a tiled lean-to on slim iron columns
  b.sym((s) => {
    const x0 = 2.5, x1 = HW - PW, w = x1 - x0, x = s * (x0 + w / 2), out: number[] = [];
    quad(out, [x - w / 2, 4.75, Z1], [x - w / 2, 3.95, PZ + 0.2], [x + w / 2, 3.95, PZ + 0.2], [x + w / 2, 4.75, Z1]);
    soup(b, out, P.terracotta);
    boxes(b, [[x, 3.78, PZ + 0.1, w, 0.17, 0.16]], iron, { under: true });
    boxes(b, [x0 + 0.5, x0 + 2.2, x0 + 3.9, x0 + 5.6].map((u): Bx => [s * u, PY, PZ, 0.13, 3.1, 0.13]), iron);
    b.loose(() => boxes(b, [[s * 5.2, PY + 0.42, Z1 + 0.35, 1.9, 0.08, 0.45], [s * 5.2, PY, Z1 + 0.35, 1.5, 0.42, 0.25]], P.oak));
  });

  // the middle: a brick porch with one round arch
  const PCZ = PZ + 0.35;
  b.box(5, 5.9 - PY, PCZ - Z1, brick, { at: [0, PY, (Z1 + PCZ) / 2], ...Q });
  openings(b, [[0, PY + 0.02, 2.5, 4.05]], [0, 0, PCZ], '+z');
  b.sym((s) => b.box(0.55, 5.9 - PY, 0.3, trim, { at: [s * 2.25, PY, PCZ + 0.05], ...Q }));
  b.box(5.4, 0.25, PCZ - Z1 + 0.4, trim, { at: [0, 5.9, (Z1 + PCZ) / 2 + 0.1], ...Q });
  b.stairs(4.4, PY, 1.4, 4, P.cliffLimestone, { at: [0, 0, PZ + 0.95] });

  // ---- goods shed on the far end of the platform
  const gx = 21, gz = -0.3;
  b.group({ at: [gx, 0, gz] }, () => {
    b.box(10, 3.4, 6, brick, { at: [0, PY, 0], ...Q });
    b.gable(10, 6, 1.7, P.giSheet, { at: [0, PY + 3.4, 0], ridge: 'x', overhang: 0.6, wall: brick });
    for (const f of ['+z', '-z'] as const) {
      const at: Vec3 = [0, 0, f === '+z' ? 3 : -3];
      wallRects(b, [[-2.4, PY, 2.7, 2.95], [2.4, PY, 2.7, 2.95]], trim, at, f, 0.03);
      wallRects(b, [[-2.4, PY, 2.3, 2.75], [2.4, PY, 2.3, 2.75]], green, at, f, 0.06);
    }
    wallArches(b, [[0, PY + 3.5, 0.9, 0.9]], SHADE, [5, 0, 0], '+x', 0.04);
    wallArches(b, [[0, PY + 3.5, 0.9, 0.9]], SHADE, [-5, 0, 0], '-x', 0.04);
  });
  // ---- the water tower: a brick base and an iron tank
  const wx = -23, wz = 7.6;
  b.group({ at: [wx, 0, wz] }, () => {
    b.box(4, 5.4, 4, brick, { ...Q });
    boxes(b, [[0, 5.3, 0, 4.4, 0.25, 4.4], [0, 0, 0, 4.2, 0.5, 4.2]], trim, { under: true });
    b.box(4.7, 1.9, 4.7, P.iron, { at: [0, 5.55, 0], ...Q });
    boxes(b, [-1.4, 0, 1.4].flatMap((u): Bx[] => [[u, 5.55, 0, 0.09, 1.9, 4.8], [0, 5.55, u, 4.8, 1.9, 0.09]]), tint(P.iron, 0.1));
    for (const f of ['+z', '-z', '+x', '-x'] as const) wallArches(b, [[0, 0.5, 1.3, 2.4], [0, 3.5, 0.8, 1.2]], f === '+z' ? green : SHADE, [f === '+x' ? 2 : f === '-x' ? -2 : 0, 0, f === '+z' ? 2 : f === '-z' ? -2 : 0], f, 0.05);
  });
  // ---- the signal cabin: brick below, windows all round above
  const sx = -21.6, sz = -1.6;
  b.group({ at: [sx, 0, sz] }, () => {
    b.box(4.2, 2.5, 3, brick, { ...Q });
    b.box(4.5, 2.2, 3.3, trim, { at: [0, 2.5, 0], ...Q });
    for (const [f, at, n] of [['-z', [0, 0, -1.65], 3], ['+z', [0, 0, 1.65], 3], ['+x', [2.25, 0, 0], 2], ['-x', [-2.25, 0, 0], 2]] as const) wallRects(b, Array.from({ length: n }, (_, i): Rect => [(i + 0.5 - n / 2) * 1.4, 3.3, 1.2, 1.05]), P.windowDark, at as unknown as Vec3, f, 0.04);
    b.hip(4.5, 3.3, 1.1, P.terracotta, { at: [0, 4.7, 0], overhang: 0.45 });
    b.stairs(0.9, 2.5, 3.2, 7, P.oak, { at: [-0.4, 0, 2.95], rotY: Math.PI / 2 });
  });
  semaphore(b, [-25.6, 0, T1 + 2.1], 6.5, true);

  // ---- things on the platform and in the forecourt
  b.loose(() => boxes(b, [-8.5, -3.6, 3.6, 8.5].flatMap((x): Bx[] => [[x, PY + 0.42, Z0 - 0.45, 1.7, 0.08, 0.45], [x, PY, Z0 - 0.45, 1.4, 0.42, 0.25]]), P.oak));
  waterJars(b, [0, PY, Z0 - 0.5], Math.PI, { kind: 'zir', n: 3 });
  b.loose(() => boxes(b, [[13.9, PY, 1.7, 1.0, 0.7, 0.8], [13.9, PY, 0.7, 0.8, 0.55, 0.7], [14.4, PY + 0.7, 1.6, 0.8, 0.6, 0.7]], P.reedMat));
  for (const x of [-12.6, 25]) {
    b.sym((s) => b.box(0.14, 2.6, 0.14, P.oakDark, { at: [x + s * 1.75, PY, -3.7], ...Q }));
    b.box(3.5, 0.85, 0.1, P.white, { at: [x, PY + 1.65, -3.7], ...Q });
    for (const f of ['+z', '-z'] as const) letters(b, 'STATION', 0.5, P.black, [x, PY + 1.83, -3.7], f, 0.07);
  }
  datePalm(b, 9, [-15.6, 0, 12.4], { seed: 4 });
  datePalm(b, 8, [15.6, 0, 12.6], { seed: 8 });
  sycamoreFig(b, 7, [22, 0, 10], { seed: 3 });
  for (const x of [-7.5, 7.5]) lamp(b, 'gas', [x, 0.06, 12.8], 0);

  b.collider(HW * 2, D, { at: [0, 0, zc] });
  b.sym((s) => b.collider(PW, PZ - Z0, { at: [s * px, 0, (Z0 + PZ) / 2] }));
  b.collider(5, PCZ - Z1, { at: [0, 0, (Z1 + PCZ) / 2] });
  b.collider(10, 6, { at: [gx, 0, gz] });
  b.collider(4.2, 4.2, { at: [wx, 0, wz] });
  b.collider(4.4, 3.2, { at: [sx, 0, sz] });

  // ---- what later years change
  // the top of the middle: a gable with the name; from 1935 a taller front with three pointed windows and a clock
  const HX = 5.2, HY = 9.6, hz1 = PCZ - 0.05, cream = trim;
  if (!raised) {
    b.gable(5, 4.6, 1.7, P.terracotta, { at: [0, 6.15, PCZ - 2.3], ridge: 'z', overhang: 0.3, wall: brick, ...Q });
    b.box(3.9, 0.8, 0.1, P.white, { at: [0, 5.02, PCZ + 0.12], ...Q });
    letters(b, 'STATION', 0.52, P.black, [0, 5.16, PCZ + 0.17], '+z', 0.03);
  } else {
    b.box(HX * 2, HY - 5.6, hz1 - Z0 - 0.8, brick, { at: [0, 5.6, (hz1 + Z0 + 0.8) / 2], ...Q });
    if (!pharaonic) {
      const bands: Bx[] = [];
      for (let y = 5.95; y < HY - 0.3; y += 0.62) bands.push([0, y, (hz1 + Z0 + 0.8) / 2, HX * 2 + 0.06, 0.3, hz1 - Z0 - 0.74]);
      boxes(b, bands, cream);
      wallRects(b, [[0, 6.35, 7.6, 2.75]], brick, [0, 0, hz1], '+z', 0.06);
      wallArches(b, [[-2.5, 6.45, 1.75, 2.5], [0, 6.45, 1.75, 2.5], [2.5, 6.45, 1.75, 2.5]], cream, [0, 0, hz1], '+z', 0.09, { form: 'pointed' });
      wallArches(b, [[-2.5, 6.5, 1.3, 2.05], [0, 6.5, 1.3, 2.05], [2.5, 6.5, 1.3, 2.05]], P.windowDark, [0, 0, hz1], '+z', 0.12, { form: 'pointed' });
      b.box(HX * 2 + 0.4, 0.25, hz1 - Z0 - 0.4, cream, { at: [0, HY, (hz1 + Z0 + 0.8) / 2], ...Q });
      b.kangura(HX * 2 + 0.2, 0.75, cream, { at: [0, HY + 0.25, hz1 - 0.1], form: 'stepped', spacing: 1.05, t: 0.3, ...Q });
      b.kangura(HX * 2 + 0.2, 0.75, cream, { at: [0, HY + 0.25, Z0 + 0.9], form: 'stepped', spacing: 1.05, t: 0.3, ...Q });
    }
    wallArches(b, [[-2.5, 6.5, 1.3, 2.05], [0, 6.5, 1.3, 2.05], [2.5, 6.5, 1.3, 2.05]], P.windowDark, [0, 0, Z0 + 0.8], '-z', 0.06, { form: 'pointed' });
    // the clock, on a square block over the middle
    const cy = HY + 0.25, cz = hz1 - 0.75;
    b.box(2.2, 2.3, 1.5, pharaonic ? P.silsilaSandstone : cream, { at: [0, cy, cz], ...Q });
    b.box(2.5, 0.22, 1.8, pharaonic ? P.silsilaSandstone : brick, { at: [0, cy + 2.3, cz], ...Q });
    for (const [f, z] of [['+z', cz + 0.75], ['-z', cz - 0.75]] as const) {
      disc(b, 1.75, P.black, [0, cy + 0.28, z], f, 0.03);
      disc(b, 1.5, P.white, [0, cy + 0.4, z], f, 0.05, { glow: true });
      wallRects(b, [[0, 1.12, 0.09, 0.62], [0.2, 1.12, 0.42, 0.09]], P.black, [0, cy, z], f, 0.08);
    }
    b.box(4.4, 0.78, 0.1, pharaonic ? P.steelRoofBlue : P.white, { at: [0, 5.02, PCZ + 0.12], ...Q });
    letters(b, 'STATION', 0.52, pharaonic ? P.white : P.black, [0, 5.16, PCZ + 0.17], '+z', 0.03);
  }

  // the platform canopy: corrugated iron on iron columns, then flat concrete on both platforms
  const lampAt: number[] = [-9, 0, 9];
  if (!concrete) {
    const ze = T1 + 2.3, zcol = -2.4, out: number[] = [], under: number[] = [];
    quad(out, [-13, 4.75, Z0], [13, 4.75, Z0], [13, 4.05, ze], [-13, 4.05, ze]);
    quad(under, [-13, 4.69, Z0], [13, 4.69, Z0], [13, 3.99, ze], [-13, 3.99, ze]);
    soup(b, out, P.giSheet);
    soup(b, under, tint(P.giSheet, -0.12));
    valance(b, -13, 13, 4.08, ze, P.white);
    const xs = Array.from({ length: 7 }, (_, i) => (i - 3) * 4.1), br: [V, V][] = [];
    for (const x of xs) {
      br.push([[x, 3.2, zcol], [x, 4.0, zcol - 1.2]], [[x, 3.2, zcol], [x, 4.3, zcol + 1.2]], [[x, 3.2, zcol], [x - 1.1, 4.08, zcol]], [[x, 3.2, zcol], [x + 1.1, 4.08, zcol]]);
    }
    boxes(b, [...xs.map((x): Bx => [x, PY, zcol, 0.15, 3.3, 0.15]), ...xs.map((x): Bx => [x, PY, zcol, 0.32, 0.5, 0.32]), [0, 3.96, zcol, 26, 0.14, 0.14]], iron, { under: true });
    bars(b, br, 0.035, iron);
    boxes(b, lampAt.map((x): Bx => [x, 3.35, 0.4, 0.24, 0.32, 0.24]), P.windowLit);
    bars(b, lampAt.map((x) => [[x, 3.6, 0.4], [x, 4.4, 0.4]] as const), 0.015, P.iron);
    for (const x of lampAt) b.light([x, PY, 0.4], raised ? 5 : 3.2, raised ? 0xffd090 : 0xffb060);
    // the water crane that fills the engines
    boxes(b, [[-14.6, 0, -4.1, 0.4, 3.4, 0.4], [-14.6, 3.4, -4.9, 0.22, 0.22, 2.0]], P.castIron, { under: true });
    boxes(b, [[-14.6, 2.7, -5.8, 0.2, 0.75, 0.2]], P.oakDark);
    steamEngine(b, -18.4, T1, mix(P.black, green, 0.35));
    for (const x of [-5.0, 5.9]) carriage(b, x, T1, 10.6, mix(P.doorRed, P.oakDark, 0.45), P.cream);
    if (!raised) {
      donkey(b, [-11, 0.06, 12.6], Math.PI / 2, { panniers: true });
      donkey(b, [10.8, 0.06, 12.8], -Math.PI / 2, { saddle: P.reliefRed });
    } else car(b, 'thirties', P.black, [10.6, 0.06, 13], Math.PI / 2);
  } else {
    const conc = pharaonic ? P.concreteWhite : P.concrete;
    boxes(b, [[-0.4, 4.2, -0.35, 27.2, 0.32, 7.4]], conc, { under: true });
    boxes(b, [-12, -6, 0, 6, 12].map((x): Bx => [x, PY, -1.6, 0.5, 3.45, 0.5]), conc);
    track(b, T2, -27, 27);
    platform(b, -20, 20, -14.6, T2 - 1.7, PY, '+z', P.concreteDark, P.concrete);
    boxes(b, [[0, 3.95, -13.4, 22, 0.28, 2.9]], conc, { under: true });
    boxes(b, [-8, 0, 8].map((x): Bx => [x, PY, -14, 0.5, 3.2, 0.5]), conc);
    boxes(b, [-12, -4, 4, 12].map((x): Bx => [x, PY + 0.45, -14.1, 1.8, 0.1, 0.5]), P.terrazzo, { under: true });
    boxes(b, [-9.4, -3.2, 3.2, 9.4].flatMap((x): Bx[] => [[x, 4.1, -0.4, 1.4, 0.08, 0.12], [x, 3.86, -13.2, 1.4, 0.08, 0.12]]), P.windowLit, { under: true });
    for (const x of [-9.4, 0, 9.4]) { b.light([x, PY, -0.4], 5.5, 0xe6eeff); b.light([x, PY, -13.2], 5, 0xe6eeff); }
    dieselEngine(b, -23.8, T1, pharaonic ? P.white : P.steelRoofBlue, pharaonic ? P.doorRed : P.doorYellow);
    for (const x of [-5.2, 5.7, 16.6]) carriage(b, x, T1, 10.6, pharaonic ? P.steelRoofBlue : P.khedivalOchre, P.whitewashAged, { roof: P.steel });
    car(b, pharaonic ? 'modern' : 'sixties', P.white, [10.6, 0.06, 13], Math.PI / 2);
  }

  // 2015: stone-coloured panels, a pharaonic cornice and papyrus columns fixed to the old front
  if (pharaonic) {
    const st = P.silsilaSandstone, z = hz1;
    b.box(HX * 2 + 0.5, HY - 5.9, 0.3, st, { at: [0, 5.9, z + 0.1], ...Q });
    b.box(HX * 2, 0.06, z - Z0 - 0.8, P.limewashNile, { at: [0, HY, (z + Z0 + 0.8) / 2], ...Q });
    b.sym((s) => b.box(0.3, HY - 5.9, z - Z0 - 0.8, st, { at: [s * (HX + 0.1), 5.9, (z + Z0 + 0.8) / 2], ...Q }));
    b.cavetto(HX * 2 + 0.6, 0.7, st, { at: [0, HY - 0.45, z + 0.1], d: 0.5, facing: '+z', leaves: [P.reliefRed, P.egyptianBlue, P.reliefGreen], disc: true, ...Q });
    wallRects(b, [[-2.5, 6.45, 1.3, 2.2], [0, 6.45, 1.3, 2.2], [2.5, 6.45, 1.3, 2.2]], P.windowDark, [0, 0, z + 0.25], '+z', 0.03);
    b.sym((s) => {
      b.box(1.1, 4.95, 0.35, st, { at: [s * 3.15, PY, PCZ + 0.1], ...Q });
      b.egyptColumn(0.36, 4.5, st, { at: [s * 3.15, PY, PCZ + 0.75], form: 'papyrus-open', low: true, ...Q });
      b.box(1.2, 0.35, 1.3, st, { at: [s * 3.15, PY + 4.5, PCZ + 0.6], ...Q });
      b.box(1.3, PY, 1.3, P.cliffLimestone, { at: [s * 3.15, 0, PCZ + 0.6], ...Q });
    });
  }
}

export const railwayStation: BuildingDef = {
  id: 'railway-station',
  name: 'Station on the Upper Egypt line',
  style: 'Railway round-arched, fired brick and stone',
  date: '1897',
  summary:
    'The line up the valley from Cairo reached Nag Hammadi in 1896, Qena in 1897 and Luxor in 1898. A journey that took a steamer many days was now a night and a morning. Sugar cane and grain went north by it, and tourists, letters and newspapers came south. ' +
    'The station stands between the town and the desert, off the good soil. It is one long storey of fired brick with stone at the corners, a veranda to the town and an iron canopy to the train, much like others built along the line. ' +
    'Beyond Luxor the track was at first narrower, so that everyone for Aswan changed trains there until 1926. For all the roads built since, the railway is still how much of the valley travels to Cairo.',
  materials: ['fired brick', 'limestone dressings', 'cast and corrugated iron', 'terracotta tiles', 'steel rails on ballast'],
  modelledOn: 'Generic: a country station of the 1890s on the line from Nag Hammadi to Luxor. The dates are those of the line; the building and its later fronts are typical, not a record of one station',
  influences: ['railway'],
  revisions: [
    { year: 1935, note: 'The middle has been raised, with pointed windows, striped stone and stepped battlements borrowed from the mosques of medieval Cairo, and a clock. The main station in Cairo had been dressed in this manner since the 1890s.' },
    { year: 1985, note: 'Diesel engines have taken over from steam, so the water crane has gone. A second track and platform have been laid, and flat concrete has replaced the iron canopy.' },
    { year: 2015, note: 'Sandstone-coloured panels, a hollow cornice and two papyrus columns now dress up the front as an ancient temple, a fashion of recent decades for public buildings in Upper Egypt.' },
  ],
  lookFor: [
    { label: 'Platform canopy', note: 'A deep roof along the platform, because nobody can wait in the open here in summer. It is of iron at first and of concrete later.', at: [-9, 4.3, -3.4] },
    { label: 'Water tower', note: 'A steam engine drank several tonnes of water at a stop. The tank stands high enough for the water to run down to the engines on its own.', at: [-23, 6.6, 10] },
    { label: 'Signal cabin', note: 'From behind these windows one man worked the points and the signals of the whole station with levers and wires.', at: [-21.6, 3.9, -3.3] },
    { label: 'Round-arched doors', note: 'Fired brick, segments of pale stone and louvred shutters: a railway manner that would look at home in Italy or in India. The town’s own houses were still of mud.', at: [5, 3.6, 8.4] },
    { label: 'Goods shed', note: 'Raised floor, wide doors on both sides: carts unloaded at one and wagons were filled from the other.', at: [21, 3.6, 2.8] },
  ],
  build,
};
