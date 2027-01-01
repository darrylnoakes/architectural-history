import * as THREE from 'three';
import { P, mix, type Builder, type Facing, type Vec3, facingAngle } from '@ah/kit';

/*
 * Shared pieces of the station lineage. The plot is 42 × 24 (x ±21, z -12.2 to +12). The railway
 * crosses it on three bays of the town's brick viaduct, 15 m high, with the track along X at
 * z = -9.4; the street front is +Z, and the station building stands at the foot of the arches on
 * the town side. One track, so one platform, on the north (town) side of the line at y = 16.4.
 *
 * The viaduct is built here exactly as the site's viaduct prop is (14 m bays, piers at x = ±21
 * and ±7), because the prop stops at this plot's edges and these bays join it. Every stage builds
 * it with `viaduct(b)` and the same numbers, so it stays put while the station changes. From 1885
 * on the widened platform on its iron columns is kept in the same way by `ironPlatform(b)`.
 */

export type XY = [number, number];
export const HX = 21;
/** Centre line of the track and of the viaduct. */
export const TRACK = -9.4;
/** North (town) face of the piers and arches. */
export const FACE = -6.8;
/** Top of the rails: rolling stock stands here. */
export const RAIL_TOP = 15.62;
/** Height of the platform surface. */
export const PLAT_Y = 16.4;
/** The platform's edge, 1.5 m from the track centre. */
export const EDGE = -7.9;
/** The outer (town-side) edge of the platform as widened in the 1880s. */
export const OUTER = -1.5;
/** Centres of the three arches, and their opening. */
export const ARCHES = [-14, 0, 14];
export const ARCH = { w: 10.4, h: 12.6 };
/** The columns under the widened platform. */
export const COLS = [-17.5, -10.5, -3.5, 3.5, 10.5, 17.5];
export const COL_Z = -1.8;

const Q = { jitter: false as const };

/**
 * The plot's three bays of the viaduct, its deck, the south parapet and the two rails, exactly as
 * the site's viaduct lays them. Never change these numbers: they must meet the prop at x = ±21.
 */
export function viaduct(b: Builder): void {
  b.archWall(42, 15, 5.2, P.brickDark, { at: [0, 0, -9.4], openings: 3, openW: 10.4, openH: 12.6, shape: 'round', jitter: false });
  b.box(42, 0.5, 6, P.sandstone, { at: [0, 15, -9.4], jitter: false });
  b.box(42, 0.9, 0.3, P.brickDark, { at: [0, 15.5, -12.2], jitter: false });
  b.box(42, 0.12, 0.14, P.iron, { at: [0, 15.5, -10.15], jitter: false });
  b.box(42, 0.12, 0.14, P.iron, { at: [0, 15.5, -8.65], jitter: false });
  // the piers stop walkers; the arches between them are open
  for (const [x, w] of [[-20.1, 1.8], [-7, 3.6], [7, 3.6], [20.1, 1.8]]) b.collider(w, 5.2, { at: [x, 0, -9.4] });
}

/** The north parapet of the viaduct between x0 and x1, wherever no platform stands. */
export function northParapet(b: Builder, x0: number, x1: number): void {
  b.box(x1 - x0, 0.9, 0.3, P.brickDark, { at: [(x0 + x1) / 2, 15.5, -6.6], jitter: false });
}

/** The outline of one arch opening, centred on x = 0, as [x, y] points. */
export function archOutline(inset = 0, n = 10): XY[] {
  const a = ARCH.w / 2 - inset;
  const hs = ARCH.h - ARCH.w / 2;
  const pts: XY[] = [[-a, 0], [a, 0]];
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * Math.PI;
    pts.push([a * Math.cos(t), hs + a * Math.sin(t)]);
  }
  return pts;
}

/**
 * The platform as widened in the 1880s and kept ever since: a brick edge wall on the viaduct deck
 * with a stone coping, and beyond it a deck on iron cross-girders carried by a row of tall
 * cast-iron columns, tied and braced. It runs the whole length of the plot, x = ±21.
 */
export function ironPlatform(b: Builder): void {
  const iron = P.castIron;
  const brick = mix(P.brickRed, P.brickDark, 0.5);
  b.box(42, 0.82, 1.5, brick, { at: [0, 15.5, -7.15], ...Q }); // edge wall on the deck
  b.box(42, 0.37, 4.6, iron, { at: [0, 15.95, -4.1], ...Q }); // the widened deck
  b.box(42, 0.95, 0.3, iron, { at: [0, 15.45, -1.65], ...Q }); // the outer plate girder
  b.box(42, 0.1, 0.6, P.gritstone, { at: [0, 16.32, -7.6], ...Q }); // coping
  b.box(42, 0.08, 5.5, P.asphalt, { at: [0, 16.32, -4.55], ...Q }); // surface
  for (const x of COLS) {
    b.box(0.3, 0.5, 5.0, iron, { at: [x, 15.45, -4.3], ...Q }); // cross-girder into the spandrel
    b.box(0.6, 0.5, 0.6, P.gritstone, { at: [x, 0, COL_Z], ...Q }); // stone footing
    b.cyl(0.18, 14.6, iron, { at: [x, 0.5, COL_Z], rTop: 0.15, segs: 8, ...Q });
    b.cyl(0.28, 0.35, iron, { at: [x, 15.1, COL_Z], rTop: 0.34, segs: 8, ...Q }); // capital
    b.box(0.15, 0.25, 5.0, iron, { at: [x, 7.9, -4.3], ...Q }); // tie back to the piers
  }
  b.box(COLS[COLS.length - 1] - COLS[0], 0.25, 0.15, iron, { at: [0, 7.9, COL_Z], ...Q });
  for (let i = 0; i + 1 < COLS.length; i++) {
    const [x0, x1] = [COLS[i] + 0.2, COLS[i + 1] - 0.2];
    b.beam([x0, 8.2, COL_Z], [x1, 15.2, COL_Z], 0.1, 0.08, iron, Q);
    b.beam([x1, 8.2, COL_Z], [x0, 15.2, COL_Z], 0.1, 0.08, iron, Q);
  }
  b.deck(42, -EDGE + OUTER, PLAT_Y, { at: [0, 0, (EDGE + OUTER) / 2] });
}

/** A plain railing of posts and rails along X at z, from x0 to x1 (the base at y). */
export function railing(b: Builder, x0: number, x1: number, z: number, y: number, color: number, o: { h?: number; step?: number; rails?: number } = {}): void {
  const h = o.h ?? 1.1;
  const n = Math.max(1, Math.round((x1 - x0) / (o.step ?? 2.0)));
  for (let i = 0; i <= n; i++) b.box(0.07, h, 0.07, color, { at: [x0 + ((x1 - x0) * i) / n, y, z], ...Q });
  const rails = o.rails ?? 2;
  for (let k = 1; k <= rails; k++) b.box(x1 - x0, 0.06, 0.06, color, { at: [(x0 + x1) / 2, y + (h * k) / rails - 0.06, z], ...Q });
}

// ------------------------------------------------------------------ stairs

/**
 * A switchback stair up to the platform: `lanes` straight flights side by side along X, each in a
 * lane `laneW` wide, the bottom one at the front (+Z) and the top one at the back, against the
 * platform's outer edge (`zBack`). Landings `landing` long at the ends join one flight to the next.
 */
export interface Stair {
  x0: number;
  x1: number;
  zBack: number;
  lanes: number;
  laneW: number;
  landing: number;
  /** The end where the bottom flight starts. */
  start: 'west' | 'east';
}
export interface Flight {
  z: number;
  xa: number;
  ya: number;
  xb: number;
  yb: number;
}
export interface Landing {
  x0: number;
  x1: number;
  z0: number;
  z1: number;
  y: number;
}

/** Lay out a switchback stair and give walkers its steps and landings. Draws nothing. */
export function switchback(b: Builder, s: Stair): { flights: Flight[]; landings: Landing[] } {
  const R = PLAT_Y / s.lanes;
  const W = s.x0 + s.landing;
  const E = s.x1 - s.landing;
  const flights: Flight[] = [];
  const landings: Landing[] = [];
  let west = s.start === 'west';
  for (let k = 0; k < s.lanes; k++) {
    const lane = s.lanes - 1 - k;
    flights.push({ z: s.zBack + (lane + 0.5) * s.laneW, xa: west ? W : E, ya: k * R, xb: west ? E : W, yb: (k + 1) * R });
    landings.push({
      x0: west ? E : s.x0,
      x1: west ? s.x1 : W,
      z0: s.zBack + Math.max(0, lane - 1) * s.laneW,
      z1: s.zBack + (lane + 1) * s.laneW,
      y: (k + 1) * R,
    });
    west = !west;
  }
  for (const f of flights) {
    const n = Math.ceil((f.yb - f.ya) / 0.3);
    const run = (f.xb - f.xa) / n;
    for (let i = 0; i < n; i++) {
      b.deck(Math.abs(run), s.laneW, f.ya + ((i + 1) * (f.yb - f.ya)) / n, { at: [f.xa + (i + 0.5) * run, 0, f.z] });
    }
  }
  for (const l of landings) b.deck(l.x1 - l.x0, l.z1 - l.z0, l.y, { at: [(l.x0 + l.x1) / 2, 0, (l.z0 + l.z1) / 2] });
  return { flights, landings };
}

/** The treads and risers of one flight as a single stepped solid `w` wide, `thick` deep under the nosings. */
export function flightSteps(b: Builder, f: Flight, w: number, color: number, thick = 0.3, riser = 0.36): void {
  const run = Math.abs(f.xb - f.xa);
  const H = f.yb - f.ya;
  const n = Math.ceil(H / riser);
  const g = run / n;
  const r = H / n;
  const pts: XY[] = [[0, -thick]];
  for (let i = 0; i < n; i++) pts.push([i * g, (i + 1) * r], [(i + 1) * g, (i + 1) * r]);
  pts.push([run, H - thick]);
  b.extrude(pts, w, color, { at: [f.xa, f.ya, f.z], rotY: f.xb > f.xa ? 0 : Math.PI, jitter: false });
}

/** A point on a flight, `t` of the way up, raised by `dy` and moved across by `dz`. */
export function onFlight(f: Flight, t: number, dy = 0, dz = 0): Vec3 {
  return [f.xa + (f.xb - f.xa) * t, f.ya + (f.yb - f.ya) * t + dy, f.z + dz];
}

/** The stair where the stair tower stood, from 1971: three flights up to the platform's east end. */
export const OPEN_STAIR: Stair = { x0: 8.6, x1: 20.6, zBack: OUTER, lanes: 3, laneW: 1.6, landing: 1.6, start: 'west' };

// ------------------------------------------------------------------ the yard

/** Where the double-arrow sign has stood since 1971, at the foot of the stair. */
export const SIGN_AT: Vec3 = [7.7, 0, 3.5];

/**
 * The car park that replaced the forecourt in the 1960s and is still there: tarmac from the stair
 * to the street, with one row of marked bays facing the viaduct.
 */
export function carPark(b: Builder): void {
  b.box(42, 0.05, 8.4, P.tarmac, { at: [0, 0, 7.8], ...Q });
  const lines: number[] = [];
  for (let i = 0; i <= 12; i++) {
    const x = -19.5 + i * 2.5;
    const [a, c] = [x - 0.05, x + 0.05];
    lines.push(a, 0.06, 3.9, c, 0.06, 8.6, c, 0.06, 3.9, a, 0.06, 3.9, a, 0.06, 8.6, c, 0.06, 8.6);
  }
  soup(b, lines, P.white);
  b.box(30.1, 0.012, 0.1, P.white, { at: [-4.5, 0.05, 8.6], ...Q });
}

/** Add a triangle soup (a flat [x, y, z, ...] list, three vertices per triangle). */
export function soup(b: Builder, pos: number[], color: number): void {
  if (!pos.length) return;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  b.add(g, color, { jitter: false });
}

/**
 * Flat rectangles [x, y, w, h] (x the centre, y the bottom) on the plane z, facing +Z (s = 1) or
 * -Z (s = -1), in one mesh: the windows of a carriage side, cheaply.
 */
export function paneRects(b: Builder, rects: [number, number, number, number][], color: number, z: number, s: 1 | -1): void {
  const out: number[] = [];
  for (const [x, y, w, h] of rects) {
    const a = [x - w / 2, y, z];
    const c = [x + w / 2, y, z];
    const d = [x + w / 2, y + h, z];
    const e = [x - w / 2, y + h, z];
    if (s > 0) out.push(...a, ...c, ...d, ...a, ...d, ...e);
    else out.push(...a, ...d, ...c, ...a, ...e, ...d);
  }
  soup(b, out, color);
}

/**
 * Round-headed panes [x, y, w, h] (x the centre, y the sill, h to the crown) on the plane z facing
 * +Z (s = 1) or -Z (s = -1), in one flat mesh, each head a four-sided arc.
 */
export function archPanes(b: Builder, rects: [number, number, number, number][], color: number, z: number, s: 1 | -1): void {
  const out: number[] = [];
  for (const [x, y, w, h] of rects) {
    const a = w / 2;
    const hs = y + Math.max(0, h - a);
    const ring: number[][] = [[x - a, y, z], [x + a, y, z]];
    for (let i = 0; i <= 4; i++) {
      const t = (i / 4) * Math.PI;
      ring.push([x + a * Math.cos(t), hs + a * Math.sin(t), z]);
    }
    for (let i = 1; i + 1 < ring.length; i++) {
      if (s > 0) out.push(...ring[0], ...ring[i], ...ring[i + 1]);
      else out.push(...ring[0], ...ring[i + 1], ...ring[i]);
    }
  }
  soup(b, out, color);
}

/**
 * Round-headed sash windows on one wall plane (z, facing s): a surround of `edge` colour, the dark
 * glass, and a glazing bar and meeting rail of `bar` colour, all as three flat meshes.
 */
export function archWindows(b: Builder, wins: [number, number, number, number][], z: number, s: 1 | -1, edge: number, bar: number): void {
  archPanes(b, wins.map(([x, y, w, h]) => [x, y - 0.12, w + 0.4, h + 0.32]), edge, z + s * 0.02, s);
  archPanes(b, wins, P.windowDark, z + s * 0.04, s);
  const bars: [number, number, number, number][] = [];
  for (const [x, y, w, h] of wins) bars.push([x, y, 0.06, h - 0.05], [x, y + (h - w / 2) * 0.55, w, 0.06]);
  paneRects(b, bars, bar, z + s * 0.05, s);
}

/**
 * British Rail's double-arrow sign of 1965, still the sign of the national railway: a white arrow
 * on a red panel, on a post. `at` is the foot of the post.
 */
export function doubleArrowSign(b: Builder, at: Vec3, facing: Facing, h = 2.6): void {
  b.group({ at, rotY: facingAngle(facing) }, () => {
    b.cyl(0.06, h, P.steel, { segs: 6, ...Q });
    b.box(1.3, 0.85, 0.06, P.postRed, { at: [0, h - 0.2, 0.08], ...Q });
    const y = h + 0.225;
    const z = 0.13;
    // the two shafts and the slanting bar between them, then the arrowheads
    b.box(0.82, 0.08, 0.02, P.white, { at: [0.02, y + 0.13, z], ...Q });
    b.box(0.82, 0.08, 0.02, P.white, { at: [-0.02, y - 0.17, z], ...Q });
    b.beam([-0.36, y + 0.17, z + 0.01], [0.36, y - 0.13, z + 0.01], 0.08, 0.02, P.white, Q);
    b.extrude([[0.43, y + 0.06], [0.58, y + 0.17], [0.43, y + 0.28]], 0.02, P.white, { at: [0, 0, z + 0.01], ...Q });
    b.extrude([[-0.43, y - 0.24], [-0.43, y - 0.02], [-0.58, y - 0.13]], 0.02, P.white, { at: [0, 0, z + 0.01], ...Q });
  });
}

/** A horse cab (a four-wheeled "growler") with its horse, nose toward local +X. */
export function horseCab(b: Builder, at: Vec3, rotY: number, body: number): void {
  return b.loose(() => {
    const horse = b.pick([P.oakDark, mix(P.oakDark, P.black, 0.4), mix(P.oak, P.oakDark, 0.6)]);
    b.group({ at, rotY }, () => {
      b.box(2.2, 1.35, 1.45, body, { at: [0, 0.75, 0] });
      b.box(2.3, 0.1, 1.55, P.black, { at: [0, 2.1, 0] });
      b.sym((s) => b.panel(0.6, 0.55, P.windowDark, { at: [-0.3, 1.4, s * 0.725], facing: s > 0 ? '+z' : '-z', glow: false }));
      b.box(0.7, 0.5, 1.3, body, { at: [1.45, 0.95, 0] }); // the box seat
      for (const [x, r] of [[-0.75, 0.55], [1.35, 0.42]] as const) b.sym((s) => b.log(r, 0.08, P.black, { at: [x, 0, s * 0.8], axis: 'z', segs: 8 }));
      b.sym((s) => b.beam([1.7, 0.95, s * 0.35], [3.6, 1.1, s * 0.35], 0.06, 0.06, P.black)); // shafts
      // the horse between the shafts
      b.group({ at: [3.0, 0, 0] }, () => {
        b.box(1.6, 0.7, 0.55, horse, { at: [0, 1.0, 0] });
        for (const x of [-0.6, 0.6]) b.sym((s) => b.box(0.14, 1.0, 0.14, horse, { at: [x, 0, s * 0.18] }));
        b.beam([0.7, 1.5, 0], [1.05, 2.1, 0], 0.32, 0.4, horse);
        b.box(0.6, 0.3, 0.26, horse, { at: [1.25, 1.85, 0] });
      });
    });
  });
}

/** A pair of rail wheels at local x on a vehicle whose origin is the rail top on the track centre. */
export function wheels(b: Builder, x: number, r: number, color: number): void {
  for (const s of [-1, 1]) b.log(r, 0.1, color, { at: [x, 0, s * 0.72], axis: 'z', segs: r > 0.7 ? 10 : 8 });
}

/**
 * A sawtooth valance: a board along X from x0 to x1 hanging from y, with a row of teeth below it,
 * in one double-sided mesh at z. The timber fringe of a Victorian platform canopy.
 */
export function valance(b: Builder, x0: number, x1: number, y: number, z: number, color: number, o: { board?: number; tooth?: number; pitch?: number } = {}): void {
  const board = o.board ?? 0.35;
  const tooth = o.tooth ?? 0.3;
  const n = Math.max(1, Math.round((x1 - x0) / (o.pitch ?? 0.45)));
  const p = (x1 - x0) / n;
  const out: number[] = [];
  const tri = (a: number[], c: number[], d: number[]) => out.push(...a, ...c, ...d, ...a, ...d, ...c);
  tri([x0, y, z], [x1, y, z], [x1, y - board, z]);
  tri([x0, y, z], [x1, y - board, z], [x0, y - board, z]);
  for (let i = 0; i < n; i++) {
    const a = x0 + i * p;
    tri([a, y - board, z], [a + p, y - board, z], [a + p / 2, y - board - tooth, z]);
  }
  soup(b, out, color);
}
