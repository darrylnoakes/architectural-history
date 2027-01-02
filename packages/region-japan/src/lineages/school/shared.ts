import * as THREE from 'three';
import { P, facingAngle, mix, tint, type Builder, type Facing, type Vec3 } from '@ah/kit';

/*
 * Helpers for the school lineage: ground, fences, playground things, trees and simple walls. All of
 * them are cheap (a dozen to two hundred triangles), because a school's yard is full of them.
 */

const Q = { jitter: false } as const;

/** A flat sheet of ground from (x0, z0) to (x1, z1), `h` thick. Give overlapping sheets different heights. */
export function ground(b: Builder, x0: number, x1: number, z0: number, z1: number, color: number, h = 0.05): void {
  b.box(x1 - x0, h, z1 - z0, color, { at: [(x0 + x1) / 2, 0, (z0 + z1) / 2], jitter: false });
}

/** A box given by its corners in plan, from height y0 to y1. */
export function block(b: Builder, x0: number, x1: number, z0: number, z1: number, y0: number, y1: number, color: number, o?: { jitter?: boolean; mat?: 'glass' }): void {
  b.box(x1 - x0, y1 - y0, z1 - z0, color, { at: [(x0 + x1) / 2, y0, (z0 + z1) / 2], ...o });
}

/** A run of posts with two rails, from p to q (x, z). */
export function railFence(b: Builder, p: [number, number], q: [number, number], h: number, color: number, o?: { step?: number; rails?: number[]; t?: number }): void {
  const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
  const n = Math.max(1, Math.round(len / (o?.step ?? 2.4)));
  const t = o?.t ?? 0.08;
  for (let i = 0; i <= n; i++) b.box(t, h, t, color, { at: [p[0] + ((q[0] - p[0]) * i) / n, 0, p[1] + ((q[1] - p[1]) * i) / n], ...Q });
  for (const k of o?.rails ?? [0.5, 0.95]) b.beam([p[0], h * k, p[1]], [q[0], h * k, q[1]], t * 0.6, t * 0.8, color, Q);
}

/** A clipped hedge from p to q (x, z), square to the axes. */
export function hedge(b: Builder, p: [number, number], q: [number, number], h = 1.1, t = 0.6, color: number = P.hedge): void {
  return b.lasting(() => {
    b.box(Math.abs(q[0] - p[0]) + t, h, Math.abs(q[1] - p[1]) + t, tint(color, b.range(-0.02, 0.02)), { at: [(p[0] + q[0]) / 2, 0, (p[1] + q[1]) / 2] });
  });
}

/** The soft pink-white of cherry blossom, and the white of plum. */
export const BLOSSOM = mix(P.white, 0xe6a9b4, 0.55);
export const PLUM = mix(P.white, 0xe9c9c6, 0.35);

/** A spreading tree with a dark, low-forking trunk: a cherry or a plum by its colour. */
export function blossomTree(b: Builder, h: number, at: Vec3, color: number = BLOSSOM): void {
  return b.lasting(() => {
    b.group({ at, rotY: b.range(0, 6.28) }, () => {
      b.cyl(h * 0.055, h * 0.34, P.oakDark, { segs: 5, rTop: h * 0.042 });
      for (const [a, r] of [[0.4, 0.25], [3.4, 0.27]] as const) {
        const x = Math.sin(a) * h * r, z = Math.cos(a) * h * r;
        b.beam([0, h * 0.3, 0], [x, h * 0.58, z], h * 0.035, h * 0.035, P.oakDark, Q);
        b.blob(h * 0.28, tint(color, b.range(-0.02, 0.02)), { at: [x, h * 0.66, z], stretch: [1.15, 0.72, 1.15] });
      }
      b.blob(h * 0.27, color, { at: [h * 0.17, h * 0.8, -h * 0.06], stretch: [1.2, 0.7, 1.2] });
    });
  });
}

/** A flagpole with a plain white flag bearing a red disc. */
export function flagpole(b: Builder, at: Vec3, h: number, color: number, o?: { flag?: boolean; base?: number }): void {
  b.group({ at }, () => {
    if (o?.base) b.box(1.0, 0.35, 1.0, o.base);
    b.cyl(0.07, h, color, { segs: 6, rTop: 0.045, ...Q });
    b.sphere(0.12, P.gold, { at: [0, h + 0.06, 0], segs: 6, ...Q });
    if (o?.flag !== false) b.loose(() => {
      const fw = 1.8, fh = 1.2;
      b.box(fw, fh, 0.03, P.white, { at: [fw / 2 + 0.08, h - fh - 0.25, 0], ...Q });
      for (const f of ['+z', '-z'] as const) b.panel(0.68, 0.68, P.vendingRed, { at: [fw / 2 + 0.08, h - fh - 0.25 + 0.26, f === '+z' ? 0.015 : -0.015], facing: f, shape: 'circle', depth: 0.012 });
    });
  });
}

/** A child, or a teacher if `h` is 1.6 or so. */
export function person(b: Builder, x: number, z: number, h: number, color: number, y = 0): void {
  return b.loose(() => {
    b.group({ at: [x, y, z], scale: h / 1.7 }, () => {
      b.cyl(0.24, 1.32, color, { rTop: 0.17, segs: 5, ...Q });
      b.sphere(0.17, 0xd9ae8c, { at: [0, 1.5, 0], segs: 5, ...Q });
      b.sphere(0.175, P.black, { at: [0, 1.56, -0.03], segs: 5, ...Q });
    });
  });
}

/** Horizontal bars (tetsubo) of three heights in a row along X. */
export function ironBars(b: Builder, at: Vec3, color: number, o?: { rotY?: number; n?: number; w?: number }): void {
  const w = o?.w ?? 1.8;
  const hs = [0.95, 1.25, 1.6, 2.0].slice(0, o?.n ?? 3);
  b.group({ at, rotY: o?.rotY }, () => {
    hs.forEach((h, i) => {
      b.box(0.08, h + 0.05, 0.08, color, { at: [i * w, 0, 0], ...Q });
      b.box(w, 0.045, 0.045, P.steel, { at: [(i + 0.5) * w, h, 0], ...Q });
    });
    b.box(0.08, hs[hs.length - 1] + 0.05, 0.08, color, { at: [hs.length * w, 0, 0], ...Q });
  });
}

/** Parallel bars: two rails on four posts. */
export function parallelBars(b: Builder, at: Vec3, color: number, rotY = 0): void {
  b.group({ at, rotY }, () => {
    b.sym((s) => {
      for (const x of [-1.0, 1.0]) b.box(0.09, 1.25, 0.09, color, { at: [x, 0, s * 0.27], ...Q });
      b.box(2.6, 0.07, 0.07, color, { at: [0, 1.25, s * 0.27], ...Q });
    });
  });
}

/** A frame of four swings. */
export function swings(b: Builder, at: Vec3, color: number, rotY = 0): void {
  b.group({ at, rotY }, () => {
    b.sym((s) => b.sym((k) => b.beam([s * 2.8, 0, k * 0.8], [s * 2.5, 2.3, 0], 0.08, 0.08, color, Q)));
    b.box(5.1, 0.09, 0.09, color, { at: [0, 2.26, 0], ...Q });
    for (const x of [-1.75, -0.6, 0.6, 1.75]) {
      b.sym((s) => b.box(0.025, 1.8, 0.025, P.steel, { at: [x + s * 0.2, 0.48, 0], ...Q }));
      b.box(0.48, 0.05, 0.2, P.oak, { at: [x, 0.44, 0], ...Q });
    }
  });
}

/** A slide: a ladder, a landing and a chute. */
export function slide(b: Builder, at: Vec3, color: number, rotY = 0): void {
  b.group({ at, rotY }, () => {
    b.sym((s) => {
      b.beam([s * 0.27, 0, -1.7], [s * 0.27, 2.0, -0.8], 0.07, 0.07, color, Q);
      b.box(0.07, 2.7, 0.07, color, { at: [s * 0.3, 0, -0.1], ...Q });
      b.box(0.05, 0.05, 0.75, color, { at: [s * 0.3, 2.65, -0.45], ...Q });
      b.beam([s * 0.27, 2.05, -0.1], [s * 0.27, 0.4, 2.7], 0.05, 0.22, color, Q);
    });
    for (let i = 1; i < 5; i++) b.box(0.5, 0.04, 0.08, color, { at: [0, i * 0.4, -1.7 + i * 0.18], ...Q });
    b.box(0.6, 0.06, 0.8, color, { at: [0, 1.95, -0.45], ...Q });
    b.beam([0, 1.95, -0.1], [0, 0.3, 2.7], 0.5, 0.05, P.stainless, Q);
  });
}

/** A climbing frame of steel tubes in cubes, stepped in at the top. */
export function jungleGym(b: Builder, at: Vec3, colors: number[]): void {
  b.group({ at }, () => {
    const u = 0.7;
    const t = 0.05;
    const lay = (n: number, y0: number, y1: number, c: number) => {
      const half = (n * u) / 2;
      for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) b.box(t, y1 - y0, t, c, { at: [-half + i * u, y0, -half + j * u], ...Q });
      for (let y = y0 + u; y <= y1 + 0.01; y += u) {
        for (let i = 0; i <= n; i++) {
          b.box(n * u, t, t, c, { at: [0, y - t, -half + i * u], ...Q });
          b.box(t, t, n * u, c, { at: [-half + i * u, y - t, 0], ...Q });
        }
      }
    };
    lay(3, 0, 2 * u, colors[0]);
    lay(1, 2 * u, 3 * u, colors[1 % colors.length]);
  });
}

/** A bicycle, side on along local X. */
export function bicycle(b: Builder, at: Vec3, rotY: number, color: number = P.black): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      b.sym((s) => b.cyl(0.32, 0.03, P.iron, { at: [s * 0.52, 0.32, -0.015], rot: [Math.PI / 2, 0, 0], segs: 8, ...Q }));
      b.beam([-0.52, 0.32, 0], [0.1, 0.78, 0], 0.04, 0.04, color, Q);
      b.beam([0.42, 0.8, 0], [-0.1, 0.4, 0], 0.04, 0.04, color, Q);
      b.box(0.04, 0.04, 0.5, P.steel, { at: [0.42, 0.95, 0], ...Q });
      b.box(0.26, 0.06, 0.16, P.black, { at: [-0.18, 0.85, 0], ...Q });
    });
  });
}

/** An outdoor pool: a raised concrete deck round a basin of blue water, lanes on the floor, starting blocks, a mesh fence. */
export function pool(b: Builder, x: number, z: number, w: number, len: number, o: { deck?: number; color: number; lanes: number; fence?: number; blocks?: boolean; water?: number }): void {
  const h = o.deck ?? 0.7;
  const m = 1.8;
  b.group({ at: [x, 0, z] }, () => {
    b.sym((s) => {
      b.box(m, h, len + 2 * m, o.color, { at: [s * (w / 2 + m / 2), 0, 0] });
      b.box(w, h, m, o.color, { at: [0, 0, s * (len / 2 + m / 2)] });
      b.box(0.3, 0.06, len, P.white, { at: [s * (w / 2 + 0.15), h, 0], ...Q });
      b.box(w + 0.6, 0.06, 0.3, P.white, { at: [0, h, s * (len / 2 + 0.15)], ...Q });
    });
    b.box(w, h - 0.22, len, o.water ?? 0x6fb7cf, { ...Q });
    for (let i = 1; i < o.lanes; i++) b.box(0.1, 0.02, len - 1.2, mix(P.cladBlue, P.white, 0.25), { at: [-w / 2 + (w * i) / o.lanes, h - 0.22, 0], ...Q });
    if (o.blocks) for (let i = 0; i < o.lanes; i++) b.box(0.55, 0.35, 0.5, P.concreteWhite, { at: [-w / 2 + (w * (i + 0.5)) / o.lanes, h, -len / 2 - 0.6], ...Q });
    if (o.fence) {
      const X = w / 2 + m - 0.08, Z = len / 2 + m - 0.08;
      b.group({ at: [0, h, 0] }, () => {
        for (const [p, r] of [[[-X, -Z], [X, -Z]], [[-X, Z], [X, Z]], [[-X, -Z], [-X, Z]], [[X, -Z], [X, Z]]] as [[number, number], [number, number]][])
          railFence(b, p, r, 1.4, o.fence!, { step: 3, rails: [0.12, 0.55, 0.97], t: 0.06 });
      });
    }
  });
}

export interface SashOpts {
  /** Panes across and up (default 2 × 3). */
  cols?: number;
  rows?: number;
  /** Colour of the glass or paper (default `P.windowDark`). */
  pane?: number;
  /** Width of the outer frame and of the bars. */
  border?: number;
  bar?: number;
  /** How far the frame stands off the wall. */
  depth?: number;
  /** A round head: the top half-width is a semicircle. */
  round?: boolean;
  jitter?: boolean;
}

/**
 * A flat window or paper screen on a wall surface, placed like `b.window` (`at` the bottom centre on the
 * surface). The pane is one piece, so it is lit or dark as a whole at night. Bars are single faces, so a
 * window of 2 × 3 panes costs about 24 triangles and a paper screen of 4 × 4 about 30.
 */
export function sash(b: Builder, w: number, h: number, frame: number, at: Vec3, facing: Facing, o?: SashOpts): void {
  const cols = o?.cols ?? 2, rows = o?.rows ?? 3;
  const bd = o?.border ?? 0.07, t = o?.bar ?? 0.035, d = o?.depth ?? 0.06;
  const angle = facingAngle(facing);
  const r = w / 2;
  const hs = o?.round ? h - r : h; // the springing of a round head
  b.group({ at, rotY: angle }, () => {
    const F: number[] = [];
    const G: number[] = [];
    const quad = (T: number[], x0: number, x1: number, y0: number, y1: number, z: number) => T.push(x0, y0, z, x1, y0, z, x1, y1, z, x0, y0, z, x1, y1, z, x0, y1, z);
    const edge = (x0: number, y0: number, x1: number, y1: number) => F.push(x0, y0, 0, x1, y1, 0, x1, y1, d, x0, y0, 0, x1, y1, d, x0, y0, d);
    quad(F, -r, -r + bd, 0, hs, d);
    quad(F, r - bd, r, 0, hs, d);
    quad(F, -r + bd, r - bd, 0, bd, d);
    edge(-r, 0, r, 0);
    edge(r, 0, r, hs);
    edge(-r, hs, -r, 0);
    quad(G, -r + bd, r - bd, bd, o?.round ? hs : h - bd, d - 0.025);
    if (o?.round) {
      const N = 6;
      for (let i = 0; i < N; i++) {
        const a = Math.PI - (i * Math.PI) / N, c = Math.PI - ((i + 1) * Math.PI) / N;
        const p = (k: number, ang: number): [number, number] => [Math.cos(ang) * k, hs + Math.sin(ang) * k];
        const [ax, ay] = p(r, a), [bx, by] = p(r, c), [cx, cy] = p(r - bd, c), [dx, dy] = p(r - bd, a);
        F.push(ax, ay, d, bx, by, d, cx, cy, d, ax, ay, d, cx, cy, d, dx, dy, d);
        edge(ax, ay, bx, by);
        G.push(0, hs, d - 0.025, dx, dy, d - 0.025, cx, cy, d - 0.025);
      }
      quad(F, -r + bd, r - bd, hs - t / 2, hs + t / 2, d);
      for (const a of [Math.PI / 4, Math.PI / 2, (3 * Math.PI) / 4]) {
        const c = Math.cos(a), s = Math.sin(a), k = r - bd, n = t / 2;
        F.push(-s * n, hs + c * n, d, s * n, hs - c * n, d, c * k + s * n, hs + s * k - c * n, d, -s * n, hs + c * n, d, c * k + s * n, hs + s * k - c * n, d, c * k - s * n, hs + s * k + c * n, d);
      }
    } else {
      quad(F, -r + bd, r - bd, h - bd, h, d);
      edge(r, h, -r, h);
    }
    const y1 = o?.round ? hs : h - bd;
    for (let i = 1; i < cols; i++) quad(F, -r + bd + ((w - 2 * bd) * i) / cols - t / 2, -r + bd + ((w - 2 * bd) * i) / cols + t / 2, bd, y1, d - 0.005);
    for (let j = 1; j < rows; j++) quad(F, -r + bd, r - bd, bd + ((y1 - bd) * j) / rows - t / 2, bd + ((y1 - bd) * j) / rows + t / 2, d - 0.005);
    const geo = (T: number[]) => {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(T), 3));
      g.computeVertexNormals();
      return g;
    };
    b.add(geo(F), frame, { jitter: o?.jitter ?? false });
    b.add(geo(G), o?.pane ?? P.windowDark, Q);
  });
}

/** Paper screens filling one bay (two sliding leaves, 4 × 4 panes), with a boarded foot if `board` is given. */
export function screens(b: Builder, w: number, h: number, frame: number, at: Vec3, facing: Facing, o?: { cols?: number; rows?: number; board?: number }): void {
  sash(b, w, h, frame, at, facing, { cols: o?.cols ?? 4, rows: o?.rows ?? 4, pane: P.shojiPaper });
  if (o?.board) b.panel(w, 0.32, o.board, { at, facing, depth: 0.08 });
}

/** A barred opening: upright bars in front of a dark room (or paper). */
export function barred(b: Builder, w: number, h: number, frame: number, at: Vec3, facing: Facing, o?: { bars?: number; pane?: number }): void {
  sash(b, w, h, frame, at, facing, { cols: o?.bars ?? 9, rows: 1, pane: o?.pane ?? P.windowDark, bar: 0.06 });
}
