import * as THREE from 'three';
import { P, facingAngle, mix, tint, type Builder, type Facing, type Vec3 } from '@ah/kit';

/*
 * Local helpers for the Wharf and Station lineage. The street front is +Z.
 *
 * The three canal stages (610, 1429, 1896) share the main plot, 40 × 24 (x ±20, z ±12). The Grand
 * Canal runs along X behind them: its near bank (the face of the stone quay) is at z = -6, the water
 * at y = -1.2 and the bed at y = -2.4, and the water carries on beyond the back edge of the plot
 * (z = -12) and past both ends. The cut is dug the same way in every canal stage (`canalQuay`), so
 * it stays put when the buildings on the quay are rebuilt.
 *
 * The railway stages stand alone. Their tracks run along X behind the station building (see
 * `RAIL`), with the same profile of ballast, sleepers and rails as the other regions' stations.
 */

export type XY = [number, number];
export type XZ = [number, number];
export const HX = 20;
/** The stone of the quay: laid in the Sui and kept, repaired, by every canal stage after. */
export const QUAY_STONE = 0x8f8a86;

/** The canal along the back of the main plot. */
export const CANAL = {
  back: -12, // the back edge of the plot: the canal carries on beyond it
  face: -6, // the face of the stone quay: the near bank
  edge: -4, // the outline of the cut, 2 m behind the face (under the paved top of the quay)
  depth: 2.4,
  water: -1.2,
};

/** The railway behind the stand-alone stations of 1906 and 1976 (plot 46 × 26, z ±13). */
export const RAIL = {
  hx: 23,
  tracks: [-9.0, -11.25],
  gauge: 1.435,
  top: 0.43, // top of the rails
  plat: { y: 0.55, edge: -7.5, back: -3.4 },
};

// ------------------------------------------------------------------ raw geometry

/** Add a triangle soup: `pos` is a flat [x, y, z, ...] list, three vertices per triangle. */
export function soup(b: Builder, pos: number[], color: number, o?: { mat?: 'matte' | 'glass'; glow?: boolean }): void {
  if (!pos.length) return;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  b.add(g, color, { mat: o?.mat, jitter: false, glow: o?.glow });
}

/** Push a quad (a, b, c, d in order round its edge) as two triangles. */
export function quad(out: number[], a: number[], b: number[], c: number[], d: number[]): void {
  out.push(...a, ...b, ...c, ...a, ...c, ...d);
}

/** Flat rectangles [u, y, w, h] on a wall plane through `at` facing `facing`, in one mesh. */
export function wallRects(
  b: Builder,
  rects: [number, number, number, number][],
  color: number,
  at: Vec3,
  facing: Facing,
  push = 0.04,
  o?: { mat?: 'matte' | 'glass'; glow?: boolean },
): void {
  const a = facingAngle(facing);
  const c = Math.cos(a);
  const s = Math.sin(a);
  const P3 = (u: number, y: number): number[] => [at[0] + u * c + push * s, y, at[2] - u * s + push * c];
  const out: number[] = [];
  for (const [u, y, w, h] of rects) quad(out, P3(u - w / 2, y), P3(u + w / 2, y), P3(u + w / 2, y + h), P3(u - w / 2, y + h));
  soup(b, out, color, o);
}

/** Many boxes [x, y, z, w, h, d] (base centres) of one colour merged into one piece: rows of posts, sacks, bars. */
export function boxes(b: Builder, list: [number, number, number, number, number, number][], color: number, o?: { mat?: 'matte' | 'glass'; glow?: boolean }): void {
  const out: number[] = [];
  for (const [x, y, z, w, h, d] of list) {
    const x0 = x - w / 2, x1 = x + w / 2, y1 = y + h, z0 = z - d / 2, z1 = z + d / 2;
    quad(out, [x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0]);
    quad(out, [x0, y, z1], [x1, y, z1], [x1, y1, z1], [x0, y1, z1]);
    quad(out, [x1, y, z0], [x0, y, z0], [x0, y1, z0], [x1, y1, z0]);
    quad(out, [x1, y, z1], [x1, y, z0], [x1, y1, z0], [x1, y1, z1]);
    quad(out, [x0, y, z0], [x0, y, z1], [x0, y1, z1], [x0, y1, z0]);
  }
  soup(b, out, color, o);
}

/** A clock face with hands, on a wall. `at` is the bottom of the face. */
export function clock(b: Builder, d: number, at: Vec3, o?: { facing?: Facing; rim?: number; face?: number }): void {
  b.panel(d + 0.24, d + 0.24, o?.rim ?? P.castIron, { at: [at[0], at[1] - 0.12, at[2]], facing: o?.facing, shape: 'circle', depth: 0.06 });
  b.panel(d, d, o?.face ?? P.white, { at, facing: o?.facing, shape: 'circle', depth: 0.09 });
  b.group({ at: [at[0], at[1] + d / 2, at[2]], rotY: facingAngle(o?.facing) }, () => {
    b.box(0.07, d * 0.38, 0.03, P.black, { at: [0, 0, 0.11], jitter: false });
    b.box(d * 0.3, 0.06, 0.03, P.black, { at: [d * 0.14, 0, 0.11], jitter: false });
  });
}

/**
 * Abstract brush strokes filling w × h on a surface: `n` characters' worth of short bars, in a row or
 * a column. They stand for writing without being writing (no real or fake characters). `at` is the
 * bottom centre of the area on the surface, `facing` the way it faces. All in one piece.
 */
export function strokes(b: Builder, w: number, h: number, ink: number, o: { at: Vec3; facing?: Facing; n?: number; vertical?: boolean; glow?: boolean }): void {
  const n = o.n ?? 3;
  const vertical = o.vertical ?? false;
  const c = vertical ? Math.min(w * 0.85, (h / n) * 0.85) : Math.min(h * 0.85, (w / n) * 0.85);
  const t = c * 0.13;
  const a = facingAngle(o.facing);
  const ca = Math.cos(a);
  const sa = Math.sin(a);
  const out: number[] = [];
  const W3 = (u: number, y: number): number[] => [o.at[0] + u * ca + 0.05 * sa, o.at[1] + y, o.at[2] - u * sa + 0.05 * ca];
  for (let i = 0; i < n; i++) {
    const k = i - (n - 1) / 2;
    const cx = vertical ? 0 : (k * w) / n;
    const cy = vertical ? h / 2 - (k * h) / n : h / 2;
    const m = 2 + Math.floor(b.rand() * 3);
    for (let j = 0; j < m; j++) {
      const kind = b.rand();
      let len = c * 0.75;
      let ang = 0;
      if (kind < 0.35) len = c * b.range(0.5, 0.8);
      else if (kind < 0.6) {
        ang = Math.PI / 2;
        len = c * b.range(0.55, 0.85);
      } else if (kind < 0.85) {
        ang = b.pick([0.75, -0.75, 0.55]);
        len = c * b.range(0.35, 0.55);
      } else {
        len = t * 1.3;
        ang = 0.6;
      }
      const x = cx + b.range(-0.22, 0.22) * c;
      const y = cy + b.range(-0.25, 0.25) * c;
      const dx = (Math.cos(ang) * len) / 2;
      const dy = (Math.sin(ang) * len) / 2;
      const nx = (-Math.sin(ang) * t) / 2;
      const ny = (Math.cos(ang) * t) / 2;
      quad(out, W3(x - dx - nx, y - dy - ny), W3(x + dx - nx, y + dy - ny), W3(x + dx + nx, y + dy + ny), W3(x - dx + nx, y - dy + ny));
    }
  }
  soup(b, out, ink, { glow: o.glow });
}

/** A signboard: a framed board with abstract strokes, flat on a wall (`at` its bottom centre on the surface). */
export function plaque(b: Builder, w: number, h: number, board: number, ink: number, o: { at: Vec3; facing?: Facing; n?: number; vertical?: boolean; frame?: number }): void {
  b.group({ at: o.at, rotY: facingAngle(o.facing) }, () => {
    b.box(w + 0.14, h + 0.14, 0.08, o.frame ?? tint(board, -0.15), { at: [0, -0.07, 0.04] });
    b.box(w, h, 0.04, board, { at: [0, 0, 0.1], jitter: false });
  });
  const a = facingAngle(o.facing);
  const at: Vec3 = [o.at[0] + Math.sin(a) * 0.1, o.at[1] + h * 0.07, o.at[2] + Math.cos(a) * 0.1];
  strokes(b, w * 0.86, h * 0.86, ink, { at, facing: o.facing, n: o.n, vertical: o.vertical });
}

// ------------------------------------------------------------------ the canal quay

/**
 * The Grand Canal along the back of the main plot: the cut (open along the back and at both ends,
 * so it runs on into the canal and the neighbouring plots), the water, and the stone quay from the
 * bed to the ground with a coping and a paved top. Built identically in every canal stage.
 */
export function canalQuay(b: Builder, stone: number): void {
  const { back, face, edge, depth, water } = CANAL;
  b.dig([[-HX, back], [HX, back], [HX, edge], [-HX, edge]], depth, { color: P.mud, open: [0, 1, 3] });
  b.box(HX * 2, 0.04, face - back, P.water, { at: [0, water - 0.04, (face + back) / 2], mat: 'glass', jitter: false });
  b.box(HX * 2, depth + 0.04, edge - face, stone, { at: [0, -depth, (face + edge) / 2], jitter: false });
  b.box(HX * 2, 0.1, 0.55, tint(stone, 0.07), { at: [0, 0.0, face + 0.275], jitter: false });
  // the wet band where the water laps the stone
  b.box(HX * 2, 0.45, 0.03, mix(stone, 0x3e4a44, 0.5), { at: [0, water - 0.15, face - 0.01], jitter: false });
}

/**
 * A flight of stone steps down the quay face to the water, built out from the face and running
 * along it: the top at x0 at ground level, the foot `dir` (±1) along X below the water.
 */
export function quaySteps(b: Builder, x0: number, dir: 1 | -1, stone: number, w = 1.5): void {
  const { face, depth } = CANAL;
  const n = 11;
  const run = 0.32;
  const out: [number, number, number, number, number, number][] = [];
  for (let i = 0; i < n; i++) {
    const top = -0.05 - i * 0.22;
    const x = x0 + dir * (i + 0.5) * run;
    out.push([x, -depth, face - w / 2, run, top + depth, w]);
  }
  boxes(b, out, stone);
}

/** Where the mooring posts stand on the quay, the same in every canal stage. */
export const BOLLARDS = [-17.5, -6.5, 3.5, 18.6];

/** Mooring posts of stone along the coping. */
export function bollards(b: Builder, xs: number[], stone: number): void {
  boxes(b, xs.map((x) => [x, 0.05, CANAL.face + 0.35, 0.32, 0.55, 0.32] as [number, number, number, number, number, number]), stone);
}

// ------------------------------------------------------------------ boats

/**
 * A flat-bottomed wooden canal boat floating at the canal's water level, long axis along X, bow at
 * +X, centred on `at` (x, z). `L` long and `W` wide. `cabin` adds a barrel roof of bamboo matting
 * over the stern half; `mast` a mast with a furled sail; `load` a heap amidships of that colour.
 */
export function canalBoat(
  b: Builder,
  at: [number, number],
  L: number,
  W: number,
  o: { hull?: number; cabin?: number; mast?: boolean; load?: number; loadH?: number; rotY?: number; oar?: boolean } = {},
): void {
  return b.loose(() => {
    const wl = CANAL.water;
    const hull = o.hull ?? mix(P.tungOilWood, P.oakDark, 0.45);
    b.group({ at: [at[0], 0, at[1]], rotY: o.rotY ?? 0 }, () => {
      const bot = wl - 0.45;
      const top = wl + 0.45;
      const h = L / 2;
      b.extrude([[-h, top + 0.35], [-h + 1.0, bot], [h - 1.4, bot], [h, top + 0.5], [h - 0.5, top + 0.1], [-h + 0.4, top + 0.05]], W, hull);
      b.box(L - 1.6, 0.06, W - 0.3, tint(hull, 0.08), { at: [0, top - 0.1, 0] });
      if (o.load !== undefined) {
        const lh = o.loadH ?? 0.7;
        b.hip(L * 0.42, W - 0.5, lh, o.load, { at: [L * 0.06, top - 0.05, 0], ridge: L * 0.3 });
      }
      if (o.cabin !== undefined) {
        b.vault(W - 0.2, L * 0.28, o.cabin, { at: [-L * 0.28, top - 0.05, 0], axis: 'x', squash: 0.75, segs: 6 });
      }
      if (o.mast) {
        b.cyl(0.1, 7.0, P.oakDark, { at: [L * 0.22, top, 0], segs: 5, rTop: 0.06 });
        b.box(0.3, 2.6, 0.3, mix(P.reed, P.oakDark, 0.3), { at: [L * 0.22 + 0.2, top + 0.9, 0] });
      }
      // the long stern oar (yuloh)
      if (o.oar !== false) b.beam([-h + 0.3, top + 0.4, 0], [-h - 2.0, wl + 0.05, 0.4], 0.08, 0.08, P.oakDark);
    });
  });
}

/** A small black-awninged boat (wupeng chuan), the water taxi of the canals. */
export function awningBoat(b: Builder, at: [number, number], rotY = 0): void {
  return b.loose(() => {
    const wl = CANAL.water;
    b.group({ at: [at[0], 0, at[1]], rotY }, () => {
      b.extrude([[-3.2, wl + 0.55], [-2.4, wl - 0.35], [2.3, wl - 0.35], [3.3, wl + 0.6], [3.0, wl + 0.3], [-2.9, wl + 0.3]], 1.6, mix(P.oakDark, P.lacquerBlack, 0.3));
      for (const x of [-1.1, 0.5]) b.vault(1.7, 1.3, P.lacquerBlack, { at: [x, wl + 0.3, 0], axis: 'x', squash: 0.6, segs: 5 });
    });
  });
}

// ------------------------------------------------------------------ the railway

/** Ballast, sleepers and rails for one track along X: the same profile as the other regions' stations. */
export function track(b: Builder, z: number, x0: number, x1: number, o?: { sleeper?: number }): void {
  const L = x1 - x0;
  const xc = (x0 + x1) / 2;
  b.box(L, 0.18, 2.3, mix(P.gravel, P.concreteDark, 0.3), { at: [xc, 0, z], jitter: false });
  const out: number[] = [];
  const hw = 1.1;
  for (let x = x0 + 0.4; x < x1; x += 0.8) {
    const a = x - 0.12;
    const c = x + 0.12;
    quad(out, [a, 0.28, z - hw], [c, 0.28, z - hw], [c, 0.28, z + hw], [a, 0.28, z + hw]);
    quad(out, [a, 0.18, z - hw], [a, 0.28, z - hw], [a, 0.28, z + hw], [a, 0.18, z + hw]);
    quad(out, [c, 0.18, z - hw], [c, 0.18, z + hw], [c, 0.28, z + hw], [c, 0.28, z - hw]);
  }
  soup(b, out, o?.sleeper ?? mix(P.oakDark, P.concreteDark, 0.3));
  for (const s of [-1, 1]) b.box(L, 0.15, 0.08, P.steel, { at: [xc, 0.28, z + (s * RAIL.gauge) / 2], jitter: false });
}

/** A low platform along X between its back and its track edge, walkable, with a stone coping. */
export function railPlatform(b: Builder, x0: number, x1: number, top: number, edge: number): void {
  const { y, edge: ze, back } = RAIL.plat;
  const L = x1 - x0;
  const xc = (x0 + x1) / 2;
  const d = back - ze;
  const zc = (back + ze) / 2;
  b.box(L, y - 0.08, d, tint(top, -0.12), { at: [xc, 0, zc], jitter: false });
  b.box(L, 0.08, d, top, { at: [xc, y - 0.08, zc], jitter: false });
  b.box(L, 0.1, 0.45, edge, { at: [xc, y - 0.08, ze + 0.22], jitter: false });
  b.deck(L, d, y, { at: [xc, 0, zc] });
}

/** A pair of rail wheels on an axle at local x, for a vehicle centred on its track. */
function wheels(b: Builder, x: number, r: number, color: number, segs = 10): void {
  for (const s of [-1, 1]) b.log(r, 0.12, color, { at: [x, RAIL.top, (s * RAIL.gauge) / 2 + s * 0.06], axis: 'z', segs });
}

/** A two-axle or bogie passenger carriage of teak, `L` long, centred at local x, with a low arched roof. */
export function teakCoach(b: Builder, cx: number, L: number, body: number): void {
  return b.loose(() => {
    b.group({ at: [cx, 0, 0] }, () => {
      b.box(L + 0.3, 0.3, 2.3, P.black, { at: [0, 0.95, 0] });
      b.box(L, 2.1, 2.6, body, { at: [0, 1.25, 0] });
      b.vault(2.75, L + 0.1, tint(P.castIron, 0.15), { at: [0, 3.35, 0], axis: 'x', squash: 0.22, segs: 6 });
      const n = Math.round(L / 1.2);
      for (const s of [-1, 1]) {
        const rects: [number, number, number, number][] = [];
        for (let i = 0; i < n; i++) rects.push([-L / 2 + (i + 0.5) * (L / n), 2.2, 0.6, 0.7]);
        wallRects(b, rects, P.windowDark, [0, 0, s * 1.3], s > 0 ? '+z' : '-z', 0.02);
        b.box(L + 0.02, 0.07, 0.04, P.gold, { at: [0, 2.05, s * 1.31], jitter: false });
      }
      for (const x of [-L * 0.32, L * 0.32]) wheels(b, x, 0.48, P.black, 8);
    });
  });
}

/**
 * A small British-built tank engine of the 1900s facing -X: a short boiler with side tanks either
 * side of it, a cab with round spectacle windows, a tall chimney and a dome, three coupled wheels.
 * `at` is the front buffer beam on the track centre line.
 */
export function tankEngine(b: Builder, at: Vec3): void {
  return b.loose(() => {
    const green = mix(P.doorGreen, P.black, 0.35);
    const lining = P.gold;
    b.group({ at }, () => {
      b.box(9.0, 0.35, 2.3, P.black, { at: [4.5, 0.85, 0] });
      b.box(0.3, 0.55, 2.6, P.doorRed, { at: [0.15, 0.75, 0] });
      b.sym((s) => b.cyl(0.13, 0.3, P.black, { at: [0, 0.95, s * 0.85], segs: 6, rot: [0, 0, Math.PI / 2] }));
      b.log(0.7, 1.2, P.black, { at: [1.3, 1.2, 0], segs: 12 }); // smokebox
      b.log(0.68, 3.8, green, { at: [3.6, 1.25, 0], segs: 12 });
      b.cyl(0.22, 1.1, P.black, { at: [1.2, 2.5, 0], segs: 8, rTop: 0.25 });
      b.cyl(0.3, 0.12, P.black, { at: [1.2, 3.6, 0], segs: 8 });
      b.cyl(0.32, 0.45, P.gold, { at: [3.2, 2.55, 0], segs: 8 });
      b.dome(0.32, P.gold, { at: [3.2, 3.0, 0], segs: 8 });
      // side tanks, with a line of lining
      b.sym((s) => {
        b.box(3.4, 1.3, 0.7, green, { at: [3.8, 1.2, s * 0.95] });
        b.box(3.42, 0.05, 0.72, lining, { at: [3.8, 2.2, s * 0.95], jitter: false });
      });
      // cab and coal bunker
      b.box(1.9, 2.25, 2.5, green, { at: [6.55, 1.2, 0] });
      b.box(2.2, 0.12, 2.7, P.black, { at: [6.6, 3.45, 0] });
      b.box(1.3, 1.6, 2.4, green, { at: [8.2, 1.2, 0] });
      b.sym((s) => b.panel(0.5, 0.75, P.windowDark, { at: [6.6, 2.3, s * 1.25], facing: s > 0 ? '+z' : '-z', depth: 0.03 }));
      b.sym((s) => b.panel(0.38, 0.38, P.windowDark, { at: [5.58, 2.7, s * 0.6], facing: '-x', shape: 'circle', depth: 0.03 }));
      b.panel(0.32, 0.32, P.windowLit, { at: [-0.02, 1.4, 0], facing: '-x', shape: 'circle', depth: 0.04 });
      for (const x of [2.3, 3.9, 5.5]) wheels(b, x, 0.7, P.black, 12);
      wheels(b, 7.9, 0.48, P.black, 8);
      b.sym((s) => b.box(3.3, 0.1, 0.06, P.steel, { at: [3.9, 0.82, s * 1.12], jitter: false }));
    });
  });
}

/**
 * A Dongfeng 4 diesel of the 1970s facing -X (in general terms): a long hood body on two
 * three-axle bogies, cab windows at each end, green below and pale above with a yellow band.
 */
export function dieselLoco(b: Builder, at: Vec3): void {
  return b.loose(() => {
    const green = mix(P.doorGreen, P.black, 0.15);
    const L = 20.5;
    b.group({ at }, () => {
      b.box(L, 0.4, 2.9, P.black, { at: [L / 2, 1.0, 0] });
      b.box(L - 0.4, 1.4, 3.0, green, { at: [L / 2, 1.4, 0] });
      b.box(L - 0.4, 1.4, 3.0, mix(P.cream, P.concreteWhite, 0.4), { at: [L / 2, 2.8, 0] });
      b.box(L - 0.6, 0.18, 3.02, P.cladYellow, { at: [L / 2, 2.7, 0], jitter: false });
      b.box(L - 1.2, 0.35, 2.7, tint(green, -0.05), { at: [L / 2, 4.2, 0] });
      for (const e of [-1, 1]) {
        const x = L / 2 + e * (L / 2 - 0.2);
        b.sym((s) => b.panel(1.05, 0.75, P.windowDark, { at: [x, 3.0, s * 0.62], facing: e > 0 ? '+x' : '-x', depth: 0.04 }));
        b.sym((s) => b.panel(0.7, 0.7, P.windowDark, { at: [L / 2 + e * (L / 2 - 1.3), 3.05, s * 1.5], facing: s > 0 ? '+z' : '-z', depth: 0.03 }));
      }
      b.sym((s) => {
        const rects: [number, number, number, number][] = [];
        for (let i = 0; i < 7; i++) rects.push([-6.0 + i * 2.0, 3.05, 1.2, 0.8]);
        wallRects(b, rects, tint(green, -0.18), [L / 2, 0, s * 1.5], s > 0 ? '+z' : '-z', 0.02);
      });
      for (const x of [3.6, L - 3.6]) {
        b.box(3.8, 0.55, 2.5, P.black, { at: [x, 0.4, 0] });
        for (const dx of [-1.25, 0, 1.25]) wheels(b, x + dx, 0.53, P.black, 8);
      }
    });
  });
}

/** A green steel coach of the 1960s and 1970s (the "22" type, in general terms), centred at local x. */
export function greenCoach(b: Builder, cx: number): void {
  return b.loose(() => {
    const L = 23.6;
    const green = mix(P.doorGreen, P.leafDark, 0.35);
    b.group({ at: [cx, 0, 0] }, () => {
      b.box(L, 2.7, 3.0, green, { at: [0, 1.15, 0] });
      b.vault(3.05, L + 0.1, mix(P.concrete, P.steel, 0.4), { at: [0, 3.85, 0], axis: 'x', squash: 0.24, segs: 6 });
      for (const s of [-1, 1]) {
        b.box(L + 0.02, 0.12, 0.04, P.cladYellow, { at: [0, 1.6, s * 1.51], jitter: false });
        b.box(L + 0.02, 0.12, 0.04, P.cladYellow, { at: [0, 3.45, s * 1.51], jitter: false });
        const rects: [number, number, number, number][] = [];
        for (let i = 0; i < 12; i++) rects.push([-L / 2 + 1.6 + i * 1.86, 2.15, 1.1, 1.0]);
        wallRects(b, rects, P.windowDark, [0, 0, s * 1.5], s > 0 ? '+z' : '-z', 0.02);
      }
      for (const x of [-L / 2 + 2.8, L / 2 - 2.8]) {
        b.box(2.6, 0.45, 2.3, P.black, { at: [x, 0.45, 0] });
        for (const dx of [-0.8, 0.8]) wheels(b, x + dx, 0.45, P.black, 8);
      }
    });
  });
}

// ------------------------------------------------------------------ street things

/** A rickshaw, shafts toward local +Z, hood up. */
export function rickshaw(b: Builder, at: Vec3, rotY: number): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      b.sym((s) => b.log(0.6, 0.06, P.black, { at: [s * 0.55, 0, -0.2], axis: 'x', segs: 10 }));
      b.box(0.9, 0.45, 0.7, P.lacquerBlack, { at: [0, 0.6, -0.2] });
      b.box(0.9, 0.6, 0.12, P.lacquerBlack, { at: [0, 1.05, -0.55] });
      b.box(0.95, 0.06, 0.7, mix(P.lacquerBlack, P.oak, 0.3), { at: [0, 1.6, -0.35], rot: [0.35, 0, 0] });
      b.sym((s) => b.beam([s * 0.35, 0.6, 0.1], [s * 0.3, 0.45, 1.7], 0.05, 0.05, P.oak));
    });
  });
}

/** A bicycle standing on its stand, along local X. */
export function bicycle(b: Builder, at: Vec3, rotY: number, color: number = P.black): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      for (const x of [-0.5, 0.5]) b.cyl(0.34, 0.04, color, { at: [x, 0.34, 0], rot: [Math.PI / 2, 0, 0], segs: 8 });
      b.beam([-0.5, 0.36, 0], [0.1, 0.85, 0], 0.04, 0.04, color);
      b.beam([0.5, 0.36, 0], [0.4, 0.95, 0], 0.04, 0.04, color);
      b.beam([0.1, 0.85, 0], [0.4, 0.9, 0], 0.04, 0.04, color);
      b.box(0.1, 0.05, 0.45, color, { at: [0.42, 0.95, 0] });
    });
  });
}

/** A row of bicycles parked side by side along X, as one cheap piece of frames and wheels. */
export function bicycleRow(b: Builder, x0: number, x1: number, z: number, color: number = P.black): void {
  return b.loose(() => {
    const list: [number, number, number, number, number, number][] = [];
    for (let x = x0; x <= x1; x += 0.6) {
      list.push([x, 0, z - 0.5, 0.05, 0.68, 0.06], [x, 0, z + 0.5, 0.05, 0.68, 0.06], [x, 0.4, z, 0.05, 0.4, 1.0], [x, 0.85, z + 0.35, 0.45, 0.05, 0.05]);
    }
    boxes(b, list, color);
  });
}

/** A rectangular pole flag on a mast: the cloth hangs toward local +X. */
export function flag(b: Builder, at: Vec3, h: number, cloth: number, o?: { w?: number; d?: number; mast?: number }): void {
  b.cyl(0.07, h, o?.mast ?? P.steel, { at, segs: 6, rTop: 0.05 });
  const w = o?.w ?? 1.8;
  const d = o?.d ?? 1.2;
  b.loose(() => b.box(w, d, 0.03, cloth, { at: [at[0] + w / 2 + 0.06, at[1] + h - d - 0.1, at[2]] }));
}
