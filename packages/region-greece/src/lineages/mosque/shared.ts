import * as THREE from 'three';
import { P, mix, tint, type Builder, type Vec3, type WallOpening } from '@ah/kit';

/*
 * Shared parts of "Mosque". The prayer wall is at -Z, towards Mecca (bearing 134 degrees), and the porch at +Z
 * looks north-west; +X is the south-west side, where the minaret stands. Every building is opened on its +X side.
 *
 * `domedMosque` draws one building in three stages (domed-mosque, mosque-school, mosque-cinema) from one plan,
 * the numbers in `D`, so that what survives from one state to the next is drawn by the same call.
 */

export type Pt = [number, number];
export const Q = { jitter: false as const };
export const SIDE = Math.PI / 2;
export const TILE = P.coppi;

/** A bag of triangles added to the model as one piece. */
export class Tri {
  readonly p: number[] = [];
  tri(a: Vec3, b: Vec3, c: Vec3): void { this.p.push(...a, ...b, ...c); }
  quad(a: Vec3, b: Vec3, c: Vec3, d: Vec3): void { this.tri(a, b, c); this.tri(a, c, d); }
  put(b: Builder, color: number, at: Vec3 = [0, 0, 0], rotY = 0): void {
    if (!this.p.length) return;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.p), 3));
    g.computeVertexNormals();
    b.add(g, color, { at, rotY, ...Q });
  }
}

/** The outline of an opening w wide and h high to the crown: up the left side, over, and down. */
export function arch(x: number, y0: number, w: number, h: number, rise = w / 2, n = 5): Pt[] {
  if (rise <= 0) return [[x - w / 2, y0], [x - w / 2, y0 + h], [x + w / 2, y0 + h], [x + w / 2, y0]];
  const a = w / 2, R = (a * a + rise * rise) / (2 * a), phi = Math.atan2(rise, R - a), ys = y0 + h - rise;
  const r = Array.from({ length: n + 1 }, (_, i) => [a - R + R * Math.cos((i / n) * phi), R * Math.sin((i / n) * phi)] as Pt);
  return [[x - a, y0], ...r.map(([u, v]) => [x - u, ys + v] as Pt), ...r.slice(0, -1).reverse().map(([u, v]) => [x + u, ys + v] as Pt), [x + a, y0]];
}
export const rect = (x0: number, x1: number, y0: number, y1: number): Pt[] => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];

/** A wall across the building (facing +Z), its middle at z; points are [x, y]. */
export function wallX(b: Builder, pts: Pt[], z: number, t: number, color: number, holes: Pt[][] = []): void {
  b.extrude(pts, t, color, { at: [0, 0, z], holes, ...Q });
}
/** A wall along the building, its middle at x; points are [z, y]. */
export function wallZ(b: Builder, pts: Pt[], x: number, t: number, color: number, holes: Pt[][] = []): void {
  const f = (l: Pt[]) => l.map(([z, y]) => [-z, y] as Pt);
  b.extrude(f(pts), t, color, { at: [x, 0, 0], rotY: SIDE, holes: holes.map(f), ...Q });
}
/** A flat pane filling an opening; `facing` is the angle its face turns from +Z. */
export function pane(b: Builder, w: number, h: number, color: number, at: Vec3, facing = 0, rise = 0): void {
  b.add(new THREE.ShapeGeometry(new THREE.Shape(arch(0, 0, w, h, rise, 4).map(([x, y]) => new THREE.Vector2(x, y)))), color, { at, rotY: facing, ...Q });
}

/** Half of the outline of a square (or an octagon) a from middle to side, from the +Z side round to -Z. s = -1 is the half at -X. */
export function half(a: number, sides: 4 | 8, s: 1 | -1): Pt[] {
  const t = a * Math.tan(Math.PI / 8);
  return sides === 4 ? [[0, a], [s * a, a], [s * a, -a], [0, -a]] : [[0, a], [s * t, a], [s * a, t], [s * a, -t], [s * t, -a], [0, -a]];
}
/** Upright or sloping faces between two outlines with the same number of corners. */
export function band(T: Tri, p: Pt[], y0: number, q: Pt[], y1: number): void {
  for (let i = 0; i + 1 < p.length; i++) T.quad([p[i][0], y0, p[i][1]], [p[i + 1][0], y0, p[i + 1][1]], [q[i + 1][0], y1, q[i + 1][1]], [q[i][0], y1, q[i][1]]);
}

/**
 * A dome covered with rows of clay tiles, or half of one: eight-sided at the eaves, round at the crown. a is the
 * half-width of the eaves, `ribs` the rows of cover tiles that are drawn.
 */
export function tiledDome(b: Builder, a: number, rise: number, at: Vec3, sides: (1 | -1)[], ribs = 32, rows = 5, color: number = TILE): void {
  const N = 16, eave = Math.min(0.14, a * 0.05);
  const rad = (phi: number, k: number) => { const m = ((((phi % (Math.PI / 4)) + Math.PI / 4) % (Math.PI / 4)) + Math.PI / 8) % (Math.PI / 4) - Math.PI / 8; return 1 + (1 / Math.cos(m) - 1) * (1 - k); };
  const pt = (phi: number, j: number, out = 0): Vec3 => {
    const k = j / rows, t = k * SIDE, r = (a * Math.cos(t) + out * Math.cos(t)) * rad(phi, Math.min(1, k * 1.8));
    return [Math.sin(phi) * r, eave + rise * Math.sin(t) + out * Math.sin(t), Math.cos(phi) * r];
  };
  for (const s of sides) {
    const S = new Tri(), R = new Tri();
    for (let i = 0; i < N / 2; i++) {
      const p = s * (i / N) * Math.PI * 2, q = s * ((i + 1) / N) * Math.PI * 2;
      for (let j = 0; j < rows; j++) if (j === rows - 1) S.tri(pt(p, j), pt(q, j), pt(0, rows)); else S.quad(pt(p, j), pt(q, j), pt(q, j + 1), pt(p, j + 1));
      const e = (v: Vec3): Vec3 => [v[0], 0, v[2]];
      S.quad(e(pt(p, 0)), e(pt(q, 0)), pt(q, 0), pt(p, 0));
    }
    const w = Math.PI / ribs * 0.34, lift = a > 3 ? 0.11 : 0.07;
    for (let i = 0; i < ribs / 2; i++) {
      const p = s * ((i + 0.5) / ribs) * Math.PI * 2, end = i % 2 ? rows - 2 : rows - 1;
      for (let j = 0; j < end; j++) for (const k of [w, -w]) R.quad(pt(p + k, j), pt(p + k, j + 1), pt(p, j + 1, lift), pt(p, j, lift));
    }
    S.put(b, color, at);
    R.put(b, tint(color, 0.05), at);
  }
}

/** The rod on the crown of a dome: with a crescent, with a cross, or a plain knob. */
export function finial(b: Builder, kind: 'crescent' | 'cross' | 'knob', at: Vec3, h: number): void {
  const c = kind === 'cross' ? P.iron : P.bronze, t = h * 0.06;
  b.lathe([[t * 2.6, 0], [t * 2.8, h * 0.1], [t, h * 0.18], [t * 2, h * 0.28], [t * 0.8, h * 0.36], [t * 0.7, h * 0.62], [0, h * 0.64]], c, { at, segs: 6, ...Q });
  if (kind === 'crescent') {
    const R = h * 0.2, o: Pt[] = [];
    for (let i = 0; i <= 8; i++) { const a = -2.3 + (4.6 * i) / 8; o.push([Math.sin(a) * R, -Math.cos(a) * R]); }
    for (let i = 7; i > 0; i--) { const a = -2.3 + (4.6 * i) / 8; o.push([Math.sin(a) * R * 0.74, -Math.cos(a) * R * 0.74 + R * 0.22]); }
    b.extrude(o, h * 0.05, c, { at: [at[0], at[1] + h * 0.81, at[2]], ...Q });
  } else if (kind === 'cross') {
    b.box(t, h * 0.5, t, c, { at: [at[0], at[1] + h * 0.55, at[2]], ...Q });
    b.box(h * 0.32, t, t * 0.96, c, { at: [at[0], at[1] + h * 0.84, at[2]], ...Q });
  }
}

// ------------------------------------------------------------------ furniture

/** The prayer niche: a framed slab against the wall behind it, facing +Z. `at` is the floor under its middle. */
export function mihrab(b: Builder, at: Vec3, w: number, h: number, color: number, inner: number): void {
  b.group({ at }, () => {
    const o = arch(0, 0, w * 0.5, h * 0.72, w * 0.3, 5);
    wallX(b, [[-w / 2, 0], ...o, [w / 2, 0], [w / 2, h], [-w / 2, h]], 0.17, 0.34, color);
    pane(b, w * 0.5, h * 0.72, inner, [0, 0, 0.05], 0, w * 0.3);
    // the honeycomb head, suggested by three small ledges
    for (const [k, y] of [[0.44, 0.5], [0.3, 0.57], [0.15, 0.63]]) b.box(w * k, h * 0.05, 0.16, tint(color, -0.05), { at: [0, h * y, 0.13], ...Q });
    b.box(w * 1.1, 0.14, 0.44, tint(color, 0.03), { at: [0, h, 0.2], ...Q });
  });
}
/** The stepped pulpit, its foot towards +Z and its back to the prayer wall. */
export function minbar(b: Builder, at: Vec3, w: number, h: number, d: number, color: number, canopy = true): void {
  b.group({ at }, () => {
    b.stairs(w - 0.12, h, d, 7, tint(color, 0.06), { at: [0, 0, d / 2 + 0.9] });
    for (const s of [1, -1]) wallZ(b, [[0, 0], [d + 0.95, 0], [d + 0.95, 0.75], [0.9, h + 0.7], [0, h + 0.7]], s * (w / 2), 0.09, color);
    b.box(w, 0.1, 0.9, tint(color, 0.05), { at: [0, h, 0.45], ...Q });
    if (!canopy) return;
    for (const x of [1, -1]) for (const z of [0.08, 0.86]) b.box(0.09, 1.5, 0.09, color, { at: [x * (w / 2 - 0.03), h + 0.65, z], ...Q });
    b.pyramid(w, 0.95, 0.95, tint(color, -0.05), { at: [0, h + 2.1, 0.46], overhang: 0.08, ...Q });
  });
}
/** Rows of carpet across the hall, in x0..x1, from z0 (the prayer wall) forward. */
export function carpets(b: Builder, x0: number, x1: number, z0: number, z1: number, y: number, cols: number[] = [P.frescoRed, mix(P.frescoRed, P.oakDark, 0.35), mix(P.egyptianBlue, P.oakDark, 0.45)], row = 1.25): void {
  return b.loose(() => {
    const n = Math.floor((z1 - z0) / row), w = (x1 - x0) / 2;
    for (let i = 0; i < n; i++) for (const s of [0, 1]) {
      const at: Vec3 = [x0 + w * (s + 0.5), y, z0 + row * (i + 0.5)];
      b.box(w - 0.1, 0.03, row - 0.12, tint(P.frescoOchre, -0.02), { at, ...Q });
      b.box(w - 0.34, 0.05, row - 0.36, cols[(i + s) % cols.length], { at, ...Q });
    }
  });
}
/** A ring of small oil lamps hung from the vault. */
export function lampRing(b: Builder, r: number, at: Vec3, up: number, n = 8): void {
  return b.loose(() => {
    b.lathe([[r, 0], [r + 0.05, 0], [r + 0.05, 0.07], [r, 0.07]], P.iron, { at, segs: 12, ...Q });
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; b.cyl(0.05, 0.15, P.windowLit, { at: [at[0] + Math.sin(a) * r, at[1] - 0.14, at[2] + Math.cos(a) * r], rTop: 0.09, segs: 5, ...Q }); }
    for (const a of [0.4, 2.5, 4.6]) b.beam([at[0] + Math.sin(a) * r, at[1] + 0.05, at[2] + Math.cos(a) * r], [at[0], at[1] + up, at[2]], 0.025, 0.025, P.iron, Q);
  });
}
/** A plain grave: a kerb and two upright stones. */
export function grave(b: Builder, at: Vec3, rotY: number, h: number): void {
  return b.lasting(() => {
    b.group({ at, rotY }, () => {
      b.box(0.75, 0.18, 1.9, tint(P.porosStone, -0.03), Q);
      b.box(0.3, h, 0.1, P.marble, { at: [0, 0.15, -0.85], ...Q });
      b.cyl(0.17, 0.24, tint(P.marble, -0.03), { at: [0, 0.15 + h, -0.85], segs: 7, ...Q });
      b.box(0.28, h * 0.62, 0.09, tint(P.marble, -0.04), { at: [0, 0.15, 0.85], ...Q });
    });
  });
}
/** An eight-sided washing basin with taps, stone seats and a low tiled roof on posts. */
export function washing(b: Builder, at: Vec3, r: number, roof: boolean): void {
  b.group({ at }, () => {
    b.cyl(r + 0.75, 0.1, tint(P.citadelStone, 0.05), { segs: 8, ...Q });
    b.cyl(r, 0.95, P.marble, { segs: 8, ...Q });
    b.cyl(r + 0.08, 0.1, tint(P.marble, -0.05), { at: [0, 0.95, 0], segs: 8, ...Q });
    b.cyl(r - 0.18, 0.02, P.water, { at: [0, 1.05, 0], segs: 8, mat: 'glass', ...Q });
    for (let i = 0; i < 8; i++) {
      const a = ((i + 0.5) / 8) * Math.PI * 2, s = Math.sin(a), c = Math.cos(a), e = r * 0.93;
      b.box(0.06, 0.08, 0.16, P.bronze, { at: [s * e, 0.62, c * e], rotY: a, ...Q });
      if (i % 2) b.box(0.32, 0.36, 0.32, tint(P.porosStone, -0.02), { at: [s * (r + 0.5), 0.08, c * (r + 0.5)], rotY: a, ...Q });
      if (roof && !(i % 2)) b.cyl(0.07, 2.5, tint(P.marble, -0.02), { at: [s * r, 0, c * r], segs: 6, ...Q });
    }
    if (roof) b.lathe([[r + 0.5, 0], [r + 0.5, 0.12], [0, 0.95]], TILE, { at: [0, 2.45, 0], segs: 8, start: Math.PI / 8, ...Q });
  });
}

/** The lower part of an Ottoman minaret: the square base, and as much of the round shaft as is left (`y` is its top). */
export function minaretStump(b: Builder, r: number, baseH: number, y: number, color: number, at: Vec3, cap: number | null): void {
  b.box(r * 2, baseH, r * 2, color, { at, ...Q });
  b.box(r * 2.1, 0.12, r * 2.1, tint(color, 0.03), { at: [at[0], baseH - 0.1, at[2]], ...Q });
  if (y > baseH + 0.5) {
    b.lathe([[r * 1.3, 0], [r * 0.7, r * 0.9], [r * 0.66, y - baseH - 0.35], [r * 0.4, y - baseH]], tint(color, 0.02), { at: [at[0], baseH, at[2]], segs: 12, ...Q });
  } else if (cap !== null) b.pyramid(r * 2, r * 2, 0.55, cap, { at: [at[0], baseH, at[2]], overhang: 0.12, ...Q });
  b.panel(0.75, 1.75, tint(P.oak, -0.1), { at: [at[0], 0.15, at[2] + r], shape: 'round', depth: 0.03 });
}

// ------------------------------------------------------------------ the mosque with one dome on a square

/** Half-width of the hall, its back and front faces, thickness of the walls; floor; heights of walls, drum, dome; the porch. */
export const D = { X: 5.5, B: -8.7, F: 2.3, T: 1, FL: 0.6, H: 6.1, DR: 7.5, R: 5.2, RISE: 3.1, PZ: 6, PH: 4.75, ZC: -3.2 };
export const STONE = tint(P.porosStone, 0.01);
const BRICK = mix(P.brickOrange, P.porosStone, 0.25), PLASTER = P.limewash;
/** Middles of the porch's three bays, and of its four columns. */
export const BAYS = [-3.55, 0, 3.55], COLS = [-5.2, -1.775, 1.775, 5.2];
export const MIN_AT: Vec3 = [6.45, 0, 1.36];

export interface DomedOpts {
  use: 'mosque' | 'church' | 'empty' | 'school' | 'stage' | 'cinema' | 'theatre';
  /** The minaret: whole (and which one), or how much of it is left. */
  minaret: 'first' | 'second' | 'cut' | 'broken' | 'base';
  /** Some of the side windows walled up. */
  blocked: boolean;
  /** What closes the porch: null for open arches, or the colour of the wall in them. */
  porch: number | null;
  /** Something stands over the middle dome of the porch and hides it. */
  boxed?: boolean;
}

export function domedMosque(b: Builder, o: DomedOpts): void {
  const { X, B, F, T, FL, H, DR, R, RISE, PZ, PH, ZC } = D, cut = b.cutaway, sides: (1 | -1)[] = cut ? [-1] : [1, -1], IX = X - T;
  const late = o.porch !== null, glass = P.windowDark;
  // ---- the platform and the steps up to the porch
  b.box(X * 2 + 0.5, FL, PZ - B + 0.5, tint(P.citadelStone, 0.02), { at: [0, 0, (PZ + B) / 2], ...Q });
  for (const i of [0, 1]) b.box(7.2, FL * (2 - i) / 3, 0.36, tint(P.citadelStone, 0.05 - i * 0.02), { at: [0, 0, PZ + 0.43 + i * 0.36], ...Q });
  // ---- walls
  const lay = { manner: 'block' as const, course: 0.42, stone: 0.8, ...Q };
  const low = (x: number, shut = false): WallOpening => ({ x, sill: 0.75, w: 0.95, h: 1.7, color: shut ? tint(STONE, -0.05) : glass, reveal: shut ? 0.12 : 0.3, surround: tint(P.marble, -0.06) });
  const up = (x: number, w: number, h: number, sill: number): WallOpening => ({ x, sill, w, h, shape: 'pointed', color: glass, reveal: 0.3 });
  const L = F - B, zm = (F + B) / 2, h = H - FL;
  const sideWall = (s: 1 | -1) => {
    if (cut && s > 0) b.ashlar(L, 0.72, T, STONE, { at: [s * (X - T / 2), FL, zm], facing: '+x', stones: 30, seed: 3, ...lay });
    else b.ashlar(L, h, T, STONE, {
      at: [s * (X - T / 2), FL, zm], facing: s > 0 ? '+x' : '-x', only: ['+z', '+x', '-x'], stones: 130, seed: 4 + s, ...lay,
      openings: [low(-3, o.blocked), low(0), low(3, o.blocked), up(-2.4, 0.62, 1.15, 3.65), up(0, 0.72, 1.4, 3.75), up(2.4, 0.62, 1.15, 3.65)],
    });
  };
  sideWall(1);
  sideWall(-1);
  b.ashlar(IX * 2, h, T, STONE, { at: [0, FL, B + T / 2], facing: '-z', only: ['+z'], stones: 90, seed: 8, ...lay, openings: [low(-2.6), low(2.6), up(-2.6, 0.62, 1.15, 3.65), up(0, 0.72, 1.3, 3.85), up(2.6, 0.62, 1.15, 3.65)] });
  // the front wall, behind the porch: in the cutaway its right-hand part is taken down
  const xr = cut ? 1.35 : IX, fw = xr + IX;
  const mx = (xr - IX) / 2;
  b.ashlar(fw, h, T, STONE, {
    at: [mx, FL, F - T / 2], only: ['+z'], stones: 60, seed: 9, ...lay,
    openings: [{ x: -mx, w: 1.5, h: 2.7, shape: 'segmental', color: tint(P.oak, -0.08), surround: P.marble, reveal: 0.25 }, low(-3 - mx), ...(cut ? [] : [low(3 - mx)])],
  });
  if (cut) b.ashlar(IX - xr, 0.72, T, STONE, { at: [(xr + IX) / 2, FL, F - T / 2], stones: 14, seed: 10, ...lay });
  // bands of brick right round, between the rows of windows and under the eaves
  for (const y of [3.45, 5.75]) for (const k of [0, 0.17]) {
    const yy = y + k, t = 0.075;
    for (const s of [1, -1]) if (!(cut && s > 0)) b.box(0.05, t, L + 0.05, BRICK, { at: [s * (X + 0.012), yy, zm], ...Q });
    b.box((cut ? IX : X) + X, t, 0.05, BRICK, { at: [((cut ? IX : X) - X) / 2, yy, B - 0.012], ...Q });
    if (y > PH) b.box((cut ? xr : X) + X, t, 0.05, BRICK, { at: [((cut ? xr : X) - X) / 2, yy, F + 0.012], ...Q });
  }
  // ---- from the square to the eight sides: a tiled slope, the drum with its windows, the dome
  for (const s of sides) {
    const E = new Tri(), W = new Tri(), C = new Tri();
    const sq = half(X + 0.2, 4, s), oc = half(R, 8, s);
    band(E, sq, H, sq, H + 0.12);
    band(E, sq, H + 0.12, half(R - 0.15, 4, s), H + 0.5);
    band(E, sq, H, half(X - 0.05, 4, s), H);
    band(W, oc, H + 0.2, oc, DR);
    const e = half(R + 0.13, 8, s);
    band(C, oc, DR - 0.22, e, DR - 0.08);
    band(C, e, DR - 0.08, e, DR + 0.02);
    // corners of the square roof show beside the drum
    for (const k of [1, -1]) { const q = R - 0.15, t = R * Math.tan(Math.PI / 8); E.tri([s * q, H + 0.5, k * q], [s * t, H + 0.5, k * q], [s * q, H + 0.5, k * t]); }
    E.put(b, tint(TILE, -0.02), [0, 0, ZC]);
    W.put(b, STONE, [0, 0, ZC]);
    C.put(b, BRICK, [0, 0, ZC]);
    // a small window in each face of the drum
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2, sx = Math.sin(a);
      if (Math.abs(sx) < 0.01 ? s > 0 || cut : Math.sign(sx) !== s) continue;
      pane(b, 0.5, 0.75, i % 2 ? tint(STONE, -0.12) : glass, [sx * (R + 0.02), H + 0.6, ZC + Math.cos(a) * (R + 0.02)], a, 0.27);
    }
  }
  tiledDome(b, R + 0.2, RISE, [0, DR, ZC], sides, 40, 5);
  finial(b, o.use === 'mosque' ? 'crescent' : o.use === 'church' ? 'cross' : 'knob', [0, DR + RISE + 0.08, ZC], o.use === 'mosque' ? 1.5 : 1.15);
  // ---- the porch: four old columns, three arches in front and one at each end, three small domes
  const cy = FL + 2.3;
  for (const x of COLS) {
    b.orderColumn(0.21, 2.3, P.marble, { at: [x, FL, PZ - 0.35], order: 'corinthian', detail: 'low', cap: tint(P.marble, -0.04), ...Q });
    b.box(0.55, 0.1, 0.62, tint(P.citadelStone, 0.05), { at: [x, cy, PZ - 0.35], ...Q });
  }
  const aw = 2.95, foot = cy + 0.1, front: Pt[] = [[-X, foot]];
  for (const x of BAYS) front.push(...arch(x, foot, aw, 1.4, 1.38, 6));
  front.push([X, foot], [X, PH], [-X, PH]);
  wallX(b, front, PZ - 0.35, 0.6, STONE);
  for (const x of BAYS) archBand(b, x, foot, aw, 1.38, PZ - 0.045);
  for (const s of [1, -1]) if (!(cut && s > 0)) wallZ(b, [[F, foot], ...arch((F + PZ - 0.65) / 2, foot, 2.7, 1.4, 1.3, 5), [PZ - 0.64, foot], [PZ - 0.64, PH], [F, PH]], s * (X - 0.3), 0.6, STONE);
  const re = cut ? 1.775 : X + 0.16;
  b.box(re + X + 0.16, 0.14, PZ - F + 0.12, tint(TILE, -0.02), { at: [(re - X - 0.16) / 2, PH, (PZ + F) / 2 + 0.06], ...Q });
  BAYS.forEach((x, i) => {
    if ((cut && i === 2) || (o.boxed && i === 1)) return;
    b.lathe([[1.78, 0], [1.78, 0.32]], STONE, { at: [x, PH + 0.1, (F + PZ) / 2], segs: 8, start: Math.PI / 8, ...Q });
    tiledDome(b, 1.72, 0.95, [x, PH + 0.38, (F + PZ) / 2], [1, -1], 20, 3);
    if (o.use === 'mosque') finial(b, 'knob', [x, PH + 1.42, (F + PZ) / 2], 0.8);
  });
  if (o.porch !== null) {
    for (const x of BAYS) wallX(b, [[x - 1.6, FL], [x + 1.6, FL], ...arch(x, foot, aw + 0.05, 1.42, 1.4, 6).slice(1, -1).reverse()], PZ - 0.42, 0.2, o.porch);
    for (const s of [1, -1]) if (!(cut && s > 0)) wallZ(b, rect(F, PZ - 0.64, FL, foot + 1.35), s * (X - 0.3), 0.2, o.porch);
  }
  // ---- the minaret, at the corner on the right of the porch
  const mc = o.minaret === 'second' ? tint(P.citadelStone, 0.07) : tint(STONE, 0.02);
  if (o.minaret === 'first' || o.minaret === 'second') b.minaret(0.94, o.minaret === 'first' ? 20 : 21, mc, { at: MIN_AT, form: 'ottoman', baseColor: STONE, segs: 12, finial: 'crescent', ...Q });
  else minaretStump(b, 0.94, o.minaret === 'base' ? 3.6 : 4.1, o.minaret === 'cut' ? 8.2 : o.minaret === 'broken' ? 12.6 : 0, STONE, MIN_AT, late ? TILE : null);
  // ---- inside
  if (cut) {
    const W = late ? tint(P.stucco, 0.01) : PLASTER, t = 0.05, wy = [FL + 0.75, FL + 3.65, FL + 3.75], hole = (z: number, w: number, hh: number, y: number, rise = 0) => arch(z, y, w, hh, rise, 3);
    // plaster on the three standing walls
    const wz = (z: number) => z + zm;
    wallZ(b, rect(B + T, F - T, FL, H), -IX + t / 2, t, W, [hole(wz(0), 0.95, 1.7, wy[0]), ...(o.blocked ? [] : [hole(wz(3), 0.95, 1.7, wy[0]), hole(wz(-3), 0.95, 1.7, wy[0])]), hole(wz(2.4), 0.62, 1.15, wy[1], 0.4), hole(wz(-2.4), 0.62, 1.15, wy[1], 0.4), hole(wz(0), 0.72, 1.4, wy[2], 0.45)]);
    wallX(b, rect(-IX, IX, FL, H), B + T + t / 2, t, W, [hole(-2.6, 0.95, 1.7, wy[0]), hole(2.6, 0.95, 1.7, wy[0]), hole(-2.6, 0.62, 1.15, wy[1], 0.4), hole(2.6, 0.62, 1.15, wy[1], 0.4), hole(0, 0.72, 1.3, FL + 3.85, 0.45)]);
    for (const [z, y, w, hh, r] of [[wz(0), wy[0], 0.95, 1.7, 0], ...(o.blocked ? [] : [[wz(3), wy[0], 0.95, 1.7, 0], [wz(-3), wy[0], 0.95, 1.7, 0]]), [wz(2.4), wy[1], 0.62, 1.15, 0.4], [wz(-2.4), wy[1], 0.62, 1.15, 0.4], [wz(0), wy[2], 0.72, 1.4, 0.45]]) pane(b, w, hh, P.windowDark, [-IX + 0.012, y, z], SIDE, r);
    for (const x of [-2.6, 2.6]) { pane(b, 0.95, 1.7, P.windowDark, [x, wy[0], B + T + 0.012]); pane(b, 0.62, 1.15, P.windowDark, [x, wy[1], B + T + 0.012], 0, 0.4); }
    pane(b, 0.72, 1.3, P.windowDark, [0, FL + 3.85, B + T + 0.012], 0, 0.45);
    wallX(b, [[-IX, FL], ...arch(0, FL, 1.5, 2.7, 0.3, 3), [xr, FL], [xr, H], [-IX, H]], F - T - t / 2, t, W);
    // the corners carried over to eight sides, the drum and half the dome from within
    const ri = IX - 0.02, tt = ri * Math.tan(Math.PI / 8), K = new Tri(), G = new Tri(), oc = half(ri, 8, -1);
    for (const k of [1, -1]) K.tri([-ri, 4.2, k * ri], [-ri, H + 0.15, k * tt], [-tt, H + 0.15, k * ri]);
    band(G, oc, H + 0.02, oc, DR);
    K.put(b, tint(W, -0.07), [0, 0, ZC]);
    G.put(b, tint(W, -0.03), [0, 0, ZC]);
    const V = Array.from({ length: 7 }, (_, i) => [Math.cos((i / 6) * SIDE), Math.sin((i / 6) * SIDE)] as Pt), rx = RISE - 0.35;
    b.lathe(V.map(([u, v]) => [u * (ri + 0.12), v * rx] as Pt), tint(W, -0.05), { at: [0, DR, ZC], start: Math.PI, sweep: Math.PI, segs: 12, ...Q });
    // the cut face of the dome and drum
    const face: Pt[] = [...V.map(([u, v]) => [u * (R + 0.12), v * RISE + 0.1] as Pt), ...V.slice(0, -1).reverse().map(([u, v]) => [-u * (R + 0.12), v * RISE + 0.1] as Pt)];
    const inn: Pt[] = [...V.map(([u, v]) => [-u * (ri + 0.1), v * rx] as Pt), ...V.slice(0, -1).reverse().map(([u, v]) => [u * (ri + 0.1), v * rx] as Pt)];
    wallZ(b, [[R, H - DR + 0.1], ...face, [-R, H - DR + 0.1], [-ri, H - DR + 0.1], ...inn, [ri, H - DR + 0.1]].map(([z, y]) => [z + ZC, y + DR] as Pt), -0.02, 0.06, tint(BRICK, -0.04));
    b.box(IX * 2, 0.03, L - T * 2, late ? P.pine : tint(P.porosStone, -0.04), { at: [0, FL, zm], ...Q });
  }
  b.collider(X * 2 + 0.5, L + 0.2, { at: [0, 0, zm] });
  if (late) b.collider(X * 2, PZ - F, { at: [0, 0, (PZ + F) / 2] });
  else b.deck(X * 2, PZ - F, FL, { at: [0, 0, (PZ + F) / 2] });
  b.collider(1.9, 1.9, { at: MIN_AT });
}

/** The raised ring of brick round an arch, on a wall facing +Z at z. */
export function archBand(b: Builder, x: number, foot: number, w: number, rise: number, z: number, color = BRICK): void {
  const T = new Tri(), i = arch(x, foot, w, rise + 0.02, rise, 6), o = arch(x, foot, w + 0.36, rise + 0.2, rise + 0.18, 6);
  for (let k = 0; k + 1 < i.length; k++) T.quad([i[k][0], i[k][1], z], [i[k + 1][0], i[k + 1][1], z], [o[k + 1][0], o[k + 1][1], z], [o[k][0], o[k][1], z]);
  T.put(b, color);
}
