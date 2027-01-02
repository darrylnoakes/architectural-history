import * as THREE from 'three';
import { P, tint, facingAngle, type Builder, type Facing, type Vec3 } from '@ah/kit';

/*
 * Helpers for the family home. The plot is 16 × 20 (x from -8 to 8, z from -10 to 10), front (+Z) on
 * the street; from the foursquare on there is an alley along the back (-Z).
 */

/** Run fn in the frame of a wall surface: local x along the wall to the viewer's right, y up, +z out of the wall. */
export function onWall(b: Builder, at: Vec3, facing: Facing, fn: () => void): void {
  b.group({ at, rotY: facingAngle(facing) }, fn);
}

/** The opposite x facing, for builds mirrored left to right with a sign `m`. */
export const xFace = (m: number): Facing => (m > 0 ? '+x' : '-x');

/** How many panes across and up one sash of `n` panes has. */
function grid(n: number): [number, number] {
  switch (n) {
    case 1: return [1, 1];
    case 2: return [2, 1];
    case 3: return [3, 1];
    case 4: return [2, 2];
    case 6: return [3, 2];
    case 8: return [4, 2];
    case 9: return [3, 3];
    case 12: return [3, 4];
    default: return [1, 1];
  }
}

export interface SashOpts {
  /** Sash and frame paint. */
  frame?: number;
  glass?: number;
  /** Shutters folded back either side: 'panel' (solid, raised panels) or 'louvre' (slatted). */
  shutters?: 'panel' | 'louvre';
  shutterColor?: number;
  /** A flat lintel (marble, stone or a painted head board) over the window. */
  lintel?: number;
  /** A sill under the window. */
  sill?: number;
  /** A hood moulding over the window (Italianate): its colour. */
  hood?: number;
  /** Width of the surround in metres (default 0.09). */
  border?: number;
  mat?: 'matte' | 'glass';
}

/**
 * A double-hung sash window, the best dating clue on an American house. `panes` is upper/lower, as
 * '12/12', '9/9', '6/6', '2/2', '1/1' or '3/1'. `at` is the bottom centre on the wall surface.
 * Cheap: a frame, the glass, the meeting rail and the glazing bars, plus optional shutters, lintel,
 * sill and hood.
 */
export function sash(b: Builder, w: number, h: number, at: Vec3, facing: Facing, panes: string, o: SashOpts = {}): void {
  const frame = o.frame ?? P.white;
  const border = o.border ?? 0.09;
  const [up, lo] = panes.split('/').map((s) => parseInt(s, 10));
  onWall(b, at, facing, () => {
    b.panel(w, h, frame, { depth: 0.05 });
    const iw = w - border * 2;
    const ih = h - border * 2;
    b.panel(iw, ih, o.glass ?? P.windowDark, { at: [0, border, 0], depth: 0.07, mat: o.mat });
    const half = ih / 2;
    const t = Math.min(0.045, iw * 0.06);
    // meeting rail
    b.panel(iw, 0.06, frame, { at: [0, border + half - 0.03, 0], depth: 0.09 });
    const bars = (n: number, y0: number) => {
      const [c, r] = grid(n);
      for (let i = 1; i < c; i++) b.panel(t, half, frame, { at: [-iw / 2 + (iw * i) / c, y0, 0], depth: 0.09 });
      for (let j = 1; j < r; j++) b.panel(iw, t, frame, { at: [0, y0 + (half * j) / r - t / 2, 0], depth: 0.09 });
    };
    bars(up, border + half);
    bars(lo, border);
    if (o.sill !== undefined) b.box(w + 0.16, 0.08, 0.16, o.sill, { at: [0, -0.07, 0.06], jitter: false });
    if (o.lintel !== undefined) b.panel(w + 0.24, 0.26, o.lintel, { at: [0, h, 0], depth: 0.07 });
    if (o.hood !== undefined) {
      b.panel(w + 0.3, 0.3, o.hood, { at: [0, h + 0.02, 0], depth: 0.16, shape: 'segmental' });
      b.box(w + 0.36, 0.06, 0.2, o.hood, { at: [0, h + 0.02, 0.1], jitter: false });
    }
    if (o.shutters) {
      const sc = o.shutterColor ?? P.shutterGreen;
      const line = tint(sc, -0.08);
      const lw = w / 2;
      for (const s of [-1, 1]) {
        const cx = s * (w / 2 + lw / 2 + 0.04);
        b.panel(lw, h, sc, { at: [cx, 0, 0.01], depth: 0.05 });
        if (o.shutters === 'louvre') {
          for (const f of [0.25, 0.5, 0.75]) b.panel(lw - 0.08, 0.04, line, { at: [cx, h * f, 0.01], depth: 0.075 });
        } else {
          b.panel(lw - 0.14, h * 0.4, line, { at: [cx, h * 0.07, 0.01], depth: 0.065 });
          b.panel(lw - 0.14, h * 0.4, line, { at: [cx, h * 0.53, 0.01], depth: 0.065 });
        }
      }
    }
  });
}

/**
 * A pitched roof with its own end overhang (0 for a row between party walls). Ridge along X unless
 * `ridge: 'z'`. The gable-end triangles take `wall` (skip them with `noFill`).
 */
export function pitched(
  b: Builder,
  w: number,
  d: number,
  h: number,
  color: number,
  o: { at: Vec3; ridge?: 'x' | 'z'; overhang?: number; ends?: number; wall?: number; thick?: number; noFill?: boolean; ridgeCap?: number; courses?: number; sides?: (1 | -1)[] },
): void {
  const ov = o.overhang ?? 0.3;
  const oe = o.ends ?? ov;
  const thick = o.thick ?? 0.14;
  const alongX = (o.ridge ?? 'x') === 'x';
  const span = alongX ? d : w;
  const run = alongX ? w : d;
  const half = span / 2;
  const drop = (ov * h) / half;
  const t = (thick * Math.hypot(half, h)) / half;
  const rot = alongX ? Math.PI / 2 : 0;
  const L = run + oe * 2;
  b.extrude(
    [[-half - ov, -drop], [0, h], [half + ov, -drop], [half + ov, -drop + t], [0, h + t], [-half - ov, -drop + t]],
    L,
    color,
    { at: o.at, rotY: rot },
  );
  if (!o.noFill) b.extrude([[-half, 0], [half, 0], [0, h]], run, o.wall ?? color, { at: o.at, rotY: rot });
  const [x0, y0, z0] = o.at;
  const nc = o.courses ?? 0;
  if (nc) {
    const line = tint(color, -0.07);
    for (const sd of o.sides ?? [1, -1]) {
      for (let i = 1; i <= nc; i++) {
        const f = i / (nc + 1);
        const e = (half + ov) * (1 - f);
        const y = y0 - drop + t + (h + drop) * f + 0.012;
        if (alongX) b.box(L - 0.04, 0.03, 0.05, line, { at: [x0, y, z0 + sd * e], jitter: false });
        else b.box(0.05, 0.03, L - 0.04, line, { at: [x0 + sd * e, y, z0], jitter: false });
      }
    }
  }
  if (o.ridgeCap !== undefined) {
    if (alongX) b.box(L, 0.1, 0.2, o.ridgeCap, { at: [x0, y0 + h + t - 0.05, z0], jitter: false });
    else b.box(0.2, 0.1, L, o.ridgeCap, { at: [x0, y0 + h + t - 0.05, z0], jitter: false });
  }
}

/**
 * Horizontal lines across a wall face to show clapboards, shingle courses or log joints. `at` is the
 * bottom centre of the face on the wall surface.
 */
export function courses(b: Builder, w: number, h: number, at: Vec3, facing: Facing, color: number, spacing = 0.32, thick = 0.035): void {
  const n = Math.floor(h / spacing);
  onWall(b, at, facing, () => {
    for (let i = 1; i <= n; i++) b.panel(w, thick, color, { at: [0, i * spacing - thick, 0], depth: 0.03 });
  });
}

/** Vertical battens on a wall face (board-and-batten). */
export function battens(b: Builder, w: number, h: number, at: Vec3, facing: Facing, color: number, spacing = 0.45): void {
  const n = Math.max(1, Math.floor(w / spacing));
  onWall(b, at, facing, () => {
    for (let i = 1; i < n; i++) b.panel(0.05, h, color, { at: [-w / 2 + (w * i) / n, 0, 0], depth: 0.04 });
  });
}

/** A thin flat surface just above the ground: a lawn, a path, a drive, a yard. */
export function pave(b: Builder, w: number, d: number, color: number, at: Vec3, y = 0.005): void {
  b.box(w, 0.03, d, color, { at: [at[0], at[1] + y, at[2]], jitter: false });
}

/** A picket fence from (x0, z0) to (x1, z1). */
export function picket(b: Builder, x0: number, z0: number, x1: number, z1: number, h: number, color: number, gap = 0.22): void {
  const len = Math.hypot(x1 - x0, z1 - z0);
  const n = Math.max(2, Math.round(len / gap));
  b.group({ at: [(x0 + x1) / 2, 0, (z0 + z1) / 2], rotY: Math.atan2(x1 - x0, z1 - z0) }, () => {
    for (let i = 0; i <= n; i++) b.box(0.06, h, 0.07, color, { at: [0, 0, -len / 2 + (i * len) / n], jitter: false });
    b.box(0.05, 0.07, len, color, { at: [0.05, h * 0.3, 0], jitter: false });
    b.box(0.05, 0.07, len, color, { at: [0.05, h * 0.72, 0], jitter: false });
  });
}

/**
 * A worm (snake) fence of split rails laid zigzag, no posts: the usual farm fence of colonial
 * Pennsylvania. Runs from (x0, z0) to (x1, z1).
 */
export function wormFence(b: Builder, x0: number, z0: number, x1: number, z1: number, color: number = P.oakSilver): void {
  const len = Math.hypot(x1 - x0, z1 - z0);
  const panel = 2.4;
  const n = Math.max(1, Math.round(len / (panel * 0.9)));
  const step = len / n;
  const off = 0.45;
  b.group({ at: [(x0 + x1) / 2, 0, (z0 + z1) / 2], rotY: Math.atan2(x1 - x0, z1 - z0) }, () => {
    for (let i = 0; i < n; i++) {
      const za = -len / 2 + i * step;
      const zb = za + step;
      const xa = i % 2 ? off : -off;
      const xb = -xa;
      for (let k = 0; k < 4; k++) {
        const y = 0.12 + k * 0.26 + (i % 2) * 0.13;
        b.beam([xa, y, za - 0.15], [xb, y, zb + 0.15], 0.1, 0.1, k % 2 ? color : tint(color, -0.05), { jitter: false });
      }
    }
  });
}

/** Rows of a kitchen garden: dark soil with green rows. */
export function garden(b: Builder, x: number, z: number, w: number, d: number, o: { rows?: number; color?: number } = {}): void {
  return b.lasting(() => {
    b.box(w, 0.08, d, P.soil, { at: [x, 0, z], jitter: false });
    const rows = o.rows ?? Math.max(2, Math.round(w / 0.7));
    const col = o.color ?? P.leaf;
    for (let i = 0; i < rows; i++) {
      const t = -0.5 + (i + 0.5) / rows;
      b.box(0.26, 0.24, d - 0.3, i % 2 ? tint(col, 0.06) : col, { at: [x + t * w, 0.08, z] });
    }
  });
}

/** A young tree held up by a stake, as planted by a builder in a new lawn. */
export function youngTree(b: Builder, at: Vec3, h = 2.6, color: number = P.leaf): void {
  return b.lasting(() => {
    b.cyl(0.04, h * 0.6, P.bark, { at, segs: 5 });
    b.box(0.04, h * 0.45, 0.04, P.pine, { at: [at[0] + 0.12, at[1], at[2]] });
    b.blob(h * 0.2, color, { at: [at[0], at[1] + h * 0.72, at[2]], stretch: [1, 1.3, 1], detail: 0 });
  });
}

/** A shrub or foundation planting. */
export function shrub(b: Builder, at: Vec3, r = 0.45, color: number = P.hedge): void {
  return b.lasting(() => {
    b.blob(r, color, { at: [at[0], at[1] + r * 0.75, at[2]], stretch: [1.15, 0.85, 1.15], detail: 0 });
  });
}

/**
 * A Ford Model T of the 1910s and 20s: a high, square black car on thin spoked wheels, about 3.4 m
 * long, nose toward local +Z.
 */
export function modelT(b: Builder, at: Vec3, rotY: number, color: number = P.black): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      const tyre = 0x1d1d1f;
      b.box(1.3, 0.12, 3.2, tyre, { at: [0, 0.48, 0] }); // chassis and running boards
      b.box(1.0, 0.55, 2.0, color, { at: [0, 0.6, -0.4] }); // body
      b.box(0.8, 0.55, 0.9, color, { at: [0, 0.6, 1.05] }); // bonnet
      b.box(0.85, 0.08, 0.06, P.steel, { at: [0, 1.1, 0.55] });
      b.box(0.06, 0.7, 0.06, P.black, { at: [-0.45, 1.15, 0.5] });
      b.box(0.06, 0.7, 0.06, P.black, { at: [0.45, 1.15, 0.5] });
      b.box(1.04, 0.06, 1.8, P.black, { at: [0, 1.85, -0.35] }); // top
      b.box(0.06, 0.7, 0.06, P.black, { at: [-0.5, 1.15, -1.2] });
      b.box(0.06, 0.7, 0.06, P.black, { at: [0.5, 1.15, -1.2] });
      b.panel(0.8, 0.45, P.windowDark, { at: [0, 1.2, 0.56], facing: '+z', depth: 0.02 });
      b.sym((s) => b.cyl(0.08, 0.1, 0xe8e2c0, { at: [s * 0.35, 1.0, 1.52], segs: 6 }));
      for (const z of [-1.05, 1.05]) b.sym((s) => b.log(0.36, 0.1, tyre, { at: [s * 0.62, 0, z], segs: 10 }));
    });
  });
}

/** The side of the plot the alley garage stands on, fixed per plot so it stays put from one stage to the next. */
export function garageSide(b: Builder): 1 | -1 {
  return b.variant === 0 || b.seed % 2 === 0 ? 1 : -1;
}

/**
 * The garage on the alley, built in the 1910s for the first car and kept by the bungalow: a small
 * gabled shed of boards with hinged doors opening onto the alley at the back of the plot. The same
 * call in both stages, so it stands while the house in front is replaced.
 */
export function alleyGarage(b: Builder, wall: number, roof: number, door: number): void {
  const s = garageSide(b);
  const x = s * 4.9;
  const z = -7.4;
  const w = 3.2;
  const d = 4.8;
  const zb = z - d / 2;
  b.box(w, 2.4, d, wall, { at: [x, 0, z] });
  pitched(b, w, d, 1.1, roof, { at: [x, 2.4, z], ridge: 'z', overhang: 0.2, ends: 0.2, wall });
  courses(b, w, 2.3, [x, 0, zb], '-z', tint(wall, -0.08), 0.3);
  courses(b, d, 2.3, [x - s * (w / 2), 0, z], xFace(-s), tint(wall, -0.08), 0.3);
  b.sym((k) => b.panel(1.2, 2.05, door, { at: [x + k * 0.63, 0, zb], facing: '-z', depth: 0.06 }));
  b.sym((k) => b.panel(0.9, 0.06, tint(door, -0.15), { at: [x + k * 0.63, 1.0, zb], facing: '-z', depth: 0.08 }));
  b.panel(0.04, 2.05, tint(door, -0.15), { at: [x, 0, zb], facing: '-z', depth: 0.09 });
  b.window(0.7, 0.6, { at: [x - s * (w / 2), 1.3, z + 0.9], facing: xFace(-s), frame: P.white, bars: [2, 2] });
  b.panel(0.85, 1.95, door, { at: [x - s * (w / 2), 0, z - 1.1], facing: xFace(-s), depth: 0.05 });
  pave(b, w, 0.5, P.gravel, [x, 0, -9.75]);
}

/** A chimney of fieldstone or brick that rises through a roof from y0, top at y1. */
export function stack(b: Builder, x: number, z: number, y0: number, y1: number, w: number, d: number, color: number): void {
  b.chimney(w, y1 - y0, d, color, { at: [x, y0, z] });
}

/** An upright prism on a plan of (x, z) points (counter-clockwise seen from above), h tall, its base at `at`. */
export function prism(b: Builder, plan: [number, number][], h: number, color: number, at: Vec3): void {
  const shape = new THREE.Shape(plan.map(([x, z]) => new THREE.Vector2(x, -z)));
  const g = new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false });
  g.rotateX(-Math.PI / 2);
  b.add(g, color, { at });
}

/**
 * A canted bay window standing out from a wall: `at` is the base centre on the wall, `facing` the way
 * the wall faces; w is its width at the wall, proj how far it stands out. The front face takes a sash
 * of `panes`, the two angled cheeks narrower ones. A hipped cap of `roof` on top.
 */
export function cantedBay(
  b: Builder,
  at: Vec3,
  facing: Facing,
  w: number,
  proj: number,
  h: number,
  wall: number,
  roof: number,
  panes: string,
  o: { frame?: number; sill?: number; winY?: number; winH?: number; base?: number } = {},
): void {
  const f = w - proj * 1.3;
  const winY = o.winY ?? 0.8;
  const winH = o.winH ?? h - winY - 0.45;
  onWall(b, at, facing, () => {
    prism(b, [[-w / 2, 0], [-f / 2, proj], [f / 2, proj], [w / 2, 0]], h, wall, [0, 0, 0]);
    if (o.base !== undefined) prism(b, [[-w / 2 - 0.05, 0], [-f / 2 - 0.05, proj + 0.05], [f / 2 + 0.05, proj + 0.05], [w / 2 + 0.05, 0]], winY - 0.1, o.base, [0, 0, 0]);
    prism(b, [[-w / 2 - 0.15, 0], [-f / 2 - 0.12, proj + 0.2], [f / 2 + 0.12, proj + 0.2], [w / 2 + 0.15, 0]], 0.18, o.frame ?? P.white, [0, h, 0]);
    b.hip(w + 0.3, (proj + 0.2) * 2, 0.5, roof, { at: [0, h + 0.18, 0], ridge: w + 0.3 - (proj + 0.2) * 2 });
    sash(b, f - 0.3, winH, [0, winY, proj], 0, panes, { frame: o.frame, sill: o.sill });
    const ang = Math.atan2(proj, (w - f) / 2);
    const cheek = Math.hypot(proj, (w - f) / 2);
    for (const s of [-1, 1]) {
      sash(b, cheek - 0.25, winH, [s * (w + f) / 4, winY, proj / 2], s * ang, panes, { frame: o.frame });
    }
  });
}
