import * as THREE from 'three';
import { P, tint, type Builder, type Vec3 } from '@ah/kit';

export type Pt = [number, number];

/** Add a list of raw triangles (flat [x, y, z] runs) as one piece. */
export function addTris(b: Builder, tris: number[], color: number, o?: { mat?: 'matte' | 'glass'; jitter?: boolean }): void {
  if (!tris.length) return;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(tris), 3));
  g.computeVertexNormals();
  b.add(g, color, { mat: o?.mat, jitter: o?.jitter });
}

/** Push the two triangles of the quad a-c-d-e into `t`. */
export function quad(t: number[], a: Vec3, c: Vec3, d: Vec3, e: Vec3): void {
  t.push(...a, ...c, ...d, ...a, ...d, ...e);
}

/** A thin vertical wall standing on a polyline of [x, z, yBottom, yTop] points. */
export function strip(b: Builder, pts: [number, number, number, number][], color: number, o?: { mat?: 'matte' | 'glass' }): void {
  const t: number[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, z0, b0, t0] = pts[i];
    const [x1, z1, b1, t1] = pts[i + 1];
    quad(t, [x0, b0, z0], [x1, b1, z1], [x1, t1, z1], [x0, t0, z0]);
  }
  addTris(b, t, color, o);
}

/** A horizontal band between two matching polylines at height y (a balcony floor, a gallery). */
export function band(b: Builder, a: Pt[], c: Pt[], y: number, color: number): void {
  const t: number[] = [];
  for (let i = 0; i < a.length - 1; i++) {
    quad(t, [a[i][0], y, a[i][1]], [a[i + 1][0], y, a[i + 1][1]], [c[i + 1][0], y, c[i + 1][1]], [c[i][0], y, c[i][1]]);
  }
  addTris(b, t, color);
}

/** Raise a plan outline (x, z points) into a solid h tall with its base at y. `holes` are cut through it. */
export function raise(b: Builder, pts: Pt[], y: number, h: number, color: number, o?: { mat?: 'matte' | 'glass'; holes?: Pt[][] }): void {
  b.extrude(
    pts.map(([x, z]) => [x, -z] as Pt),
    h,
    color,
    { at: [0, y + h / 2, 0], rot: [-Math.PI / 2, 0, 0], mat: o?.mat, holes: o?.holes?.map((hl) => hl.map(([x, z]) => [x, -z] as Pt)) },
  );
}

/** Outline of a rectangle of half sizes hx × hz with its corners rounded to radius r, centred on (cx, cz). */
export function roundedRect(hx: number, hz: number, r: number, cx = 0, cz = 0, segs = 4): Pt[] {
  const pts: Pt[] = [];
  const corners: [number, number, number][] = [
    [hx - r, hz - r, 0],
    [-(hx - r), hz - r, Math.PI / 2],
    [-(hx - r), -(hz - r), Math.PI],
    [hx - r, -(hz - r), (3 * Math.PI) / 2],
  ];
  for (const [x, z, a0] of corners) {
    for (let i = 0; i <= segs; i++) {
      const a = a0 + (i / segs) * (Math.PI / 2);
      pts.push([cx + x + r * Math.cos(a), cz + z + r * Math.sin(a)]);
    }
  }
  return pts;
}

/**
 * A quad laid on a roof slope, just proud of it: a band of coloured slates. The slope runs from the
 * eave (yE at zE) up to the ridge (yR at zR) between x0 and x1; t0..t1 are fractions up the slope.
 */
export function slopeBand(b: Builder, x0: number, x1: number, zE: number, yE: number, zR: number, yR: number, t0: number, t1: number, color: number, lift = 0.06): void {
  const dz = zR - zE;
  const dy = yR - yE;
  const L = Math.hypot(dz, dy);
  // the normal points away from the roof (outwards and up)
  const ny = Math.abs(dz) / L;
  const nzz = dz > 0 ? -Math.abs(dy) / L : Math.abs(dy) / L;
  const p = (x: number, t: number): Vec3 => [x, yE + dy * t + ny * lift, zE + dz * t + nzz * lift];
  const t: number[] = [];
  quad(t, p(x0, t0), p(x1, t0), p(x1, t1), p(x0, t1));
  addTris(b, t, color, { jitter: false });
}

// ------------------------------------------------------------------ block lettering

// each glyph: [x0, y0, x1, y1] bars on a grid 3 wide and 5 tall
const GLYPHS: Record<string, number[][]> = {
  A: [[0, 0, 1, 5], [2, 0, 3, 5], [1, 4, 2, 5], [1, 2, 2, 3]],
  B: [[0, 0, 1, 5], [1, 0, 2.4, 1], [1, 2, 2.4, 3], [1, 4, 2.4, 5], [2, 0.5, 3, 2.3], [2, 2.7, 3, 4.5]],
  C: [[0, 0, 1, 5], [1, 0, 3, 1], [1, 4, 3, 5]],
  M: [[0, 0, 1, 5], [2, 0, 3, 5], [1, 3.4, 2, 4.4]],
  G: [[0, 0, 1, 5], [1, 0, 3, 1], [1, 4, 3, 5], [2, 1, 3, 2.4], [1.6, 2, 2.2, 2.6]],
  D: [[0, 0, 1, 5], [1, 0, 2.2, 1], [1, 4, 2.2, 5], [2, 0.6, 3, 4.4]],
  E: [[0, 0, 1, 5], [1, 0, 3, 1], [1, 2, 2.5, 3], [1, 4, 3, 5]],
  F: [[0, 0, 1, 5], [1, 2, 2.5, 3], [1, 4, 3, 5]],
  H: [[0, 0, 1, 5], [2, 0, 3, 5], [1, 2, 2, 3]],
  I: [[1, 0, 2, 5]],
  K: [[0, 0, 1, 5], [1, 2, 2, 3], [2, 3, 3, 5], [2, 0, 3, 2]],
  L: [[0, 0, 1, 5], [1, 0, 3, 1]],
  N: [[0, 0, 1, 5], [2, 0, 3, 5], [1, 2.6, 1.55, 4.2], [1.45, 1.2, 2, 2.8]],
  O: [[0, 0, 1, 5], [2, 0, 3, 5], [1, 0, 2, 1], [1, 4, 2, 5]],
  P: [[0, 0, 1, 5], [1, 4, 2, 5], [1, 2, 2, 3], [2, 2, 3, 5]],
  R: [[0, 0, 1, 5], [1, 4, 2, 5], [1, 2, 2, 3], [2, 2.6, 3, 5], [1.9, 0, 2.9, 2.2]],
  S: [[0, 0, 3, 1], [0, 2, 3, 3], [0, 4, 3, 5], [0, 3, 1, 4], [2, 1, 3, 2]],
  T: [[1, 0, 2, 4], [0, 4, 3, 5]],
  U: [[0, 0, 1, 5], [2, 0, 3, 5], [1, 0, 2, 1]],
  V: [[0, 1.2, 1, 5], [2, 1.2, 3, 5], [0.8, 0, 2.2, 1.3]],
  Y: [[0, 3, 1, 5], [2, 3, 3, 5], [0, 2.2, 3, 3], [1, 0, 2, 2.2]],
  '-': [[0.4, 2, 2.6, 3]],
};

/** Width in metres of `text` set by `letters` at cap height `size`. */
export function lettersWidth(text: string, size: number, gap = 0.8): number {
  const u = size / 5;
  return text.length * (3 + gap) * u - gap * u;
}

/**
 * Block capitals in raised bars, centred on `at` (the bottom of the line), facing +Z in the frame
 * turned by `rotY`. `vertical` stacks them one above the other, top to bottom, as on a blade sign.
 */
export function letters(
  b: Builder,
  text: string,
  size: number,
  color: number,
  o: { at: Vec3; rotY?: number; depth?: number; gap?: number; vertical?: boolean },
): void {
  const u = size / 5;
  const depth = o.depth ?? 0.12;
  const gap = o.gap ?? 0.8;
  const chars = [...text];
  b.group({ at: o.at, rotY: o.rotY }, () => {
    chars.forEach((ch, i) => {
      let x0: number;
      let y0: number;
      if (o.vertical) {
        x0 = -1.5 * u;
        y0 = (chars.length - 1 - i) * (5 + gap * 1.5) * u;
      } else {
        x0 = -lettersWidth(text, size, gap) / 2 + i * (3 + gap) * u;
        y0 = 0;
      }
      for (const [a, c, d, e] of GLYPHS[ch] ?? []) {
        b.box((d - a) * u, (e - c) * u, depth, color, { at: [x0 + ((a + d) / 2) * u, y0 + c * u, depth / 2], jitter: false });
      }
    });
  });
}

/** A row of light bulbs: small bright boxes from p0 to p1 (marquees, signs). */
export function bulbs(b: Builder, p0: Vec3, p1: Vec3, n: number, size = 0.12, color: number = P.windowLit): void {
  for (let i = 0; i < n; i++) {
    const t = n === 1 ? 0.5 : i / (n - 1);
    b.box(size, size, size, color, { at: [p0[0] + (p1[0] - p0[0]) * t, p0[1] + (p1[1] - p0[1]) * t, p0[2] + (p1[2] - p0[2]) * t], jitter: false });
  }
}

/** A flag on a pole: an American flag of the day, stripes and a blue canton, flying toward +X. */
export function flagpole(b: Builder, at: Vec3, h: number, rotY = 0): void {
  b.group({ at, rotY }, () => {
    b.cyl(0.09, h, P.white, { segs: 6, rTop: 0.05 });
    b.sphere(0.14, P.gold, { at: [0, h + 0.1, 0], segs: 6 });
    const fw = h * 0.16;
    const fh = fw * 0.53;
    const y0 = h - fh - 0.15;
    b.loose(() => {
      for (let i = 0; i < 7; i++) {
        b.box(fw, fh / 7, 0.04, i % 2 ? P.white : tint(P.postRed, -0.05), { at: [fw / 2 + 0.08, y0 + (i * fh) / 7, 0], jitter: false });
      }
      b.box(fw * 0.4, fh * 0.54, 0.06, P.doorBlue, { at: [fw * 0.2 + 0.08, y0 + fh * 0.46, 0], jitter: false });
    });
  });
}

/** A simple rail fence: posts and `rails` horizontal rails from p0 to p1 (x, z). */
export function railFence(b: Builder, p0: Pt, p1: Pt, h: number, color: number, o?: { rails?: number; pitch?: number }): void {
  const len = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]);
  const n = Math.max(1, Math.round(len / (o?.pitch ?? 2.6)));
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    b.box(0.14, h, 0.14, color, { at: [p0[0] + (p1[0] - p0[0]) * t, 0, p0[1] + (p1[1] - p0[1]) * t] });
  }
  const rails = o?.rails ?? 2;
  for (let j = 0; j < rails; j++) {
    const y = h * (0.35 + (0.55 * j) / Math.max(1, rails - 1));
    b.beam([p0[0], y, p0[1]], [p1[0], y, p1[1]], 0.08, 0.12, color);
  }
}

const FACE: Record<string, number> = { '+z': 0, '-z': Math.PI, '+x': Math.PI / 2, '-x': -Math.PI / 2 };

/** The angle of a facing given as '+z' | '-z' | '+x' | '-x' or a number. */
export function faceAngle(f: '+z' | '-z' | '+x' | '-x' | number): number {
  return typeof f === 'number' ? f : FACE[f];
}

/**
 * A cheap flat opening on a wall, much lighter than `b.panel` with a curved head: 'pointed' is a
 * rectangle with a straight-sided gable top, 'round' a rectangle with a five-sided head. `at` is the
 * bottom centre on the wall surface; it stands `depth` proud of the wall.
 */
export function flatOpening(
  b: Builder,
  w: number,
  h: number,
  color: number,
  o: { at: Vec3; facing: '+z' | '-z' | '+x' | '-x' | number; shape?: 'pointed' | 'round' | 'rect'; depth?: number; mat?: 'matte' | 'glass' },
): void {
  const a = w / 2;
  const shape = o.shape ?? 'pointed';
  let pts: Pt[];
  if (shape === 'pointed') {
    const rise = Math.min(h * 0.45, w * 0.75);
    pts = [[-a, 0], [a, 0], [a, h - rise], [a * 0.55, h - rise * 0.35], [0, h], [-a * 0.55, h - rise * 0.35], [-a, h - rise]];
  } else if (shape === 'round') {
    const hs = h - a;
    pts = [[-a, 0], [a, 0], [a, hs]];
    for (let i = 1; i < 6; i++) {
      const t = (i / 6) * Math.PI;
      pts.push([a * Math.cos(t), hs + a * Math.sin(t)]);
    }
    pts.push([-a, hs]);
  } else {
    pts = [[-a, 0], [a, 0], [a, h], [-a, h]];
  }
  const d = o.depth ?? 0.08;
  const ang = faceAngle(o.facing);
  const off = d / 2 - 0.02;
  b.extrude(pts, d + 0.02, color, { at: [o.at[0] + Math.sin(ang) * off, o.at[1], o.at[2] + Math.cos(ang) * off], rotY: ang, jitter: false, mat: o.mat });
}
