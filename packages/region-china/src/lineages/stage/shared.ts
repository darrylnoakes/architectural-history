import * as THREE from 'three';
import { P, tint, type BracketOpts, type Builder, type Vec3 } from '@ah/kit';

/*
 * Shared helpers for "Stage and Theatre". Every stage of this lineage is a different building (none
 * is the same structure altered), so nothing here has to line up between stages: these are drawing
 * helpers. The cinema of 1932 carries a revision (1966) built last in its own file.
 */

export type Side = '+z' | '-z' | '+x' | '-x';
export const ANG: Record<Side, number> = { '+z': 0, '-z': Math.PI, '+x': Math.PI / 2, '-x': -Math.PI / 2 };

/** Add raw triangles (flat x, y, z runs) as one piece. */
export function addTris(b: Builder, tris: number[], color: number, o?: { mat?: 'matte' | 'glass'; jitter?: boolean; glow?: boolean }): void {
  if (!tris.length) return;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(tris, 3));
  g.computeVertexNormals();
  b.add(g, color, { mat: o?.mat, jitter: o?.jitter, glow: o?.glow });
}

/**
 * A straight compound wall from (x0, z0) to (x1, z1), along X or along Z, h high and t thick, with a
 * tiled coping (`coping: null` for none) and a collider.
 */
export function wall(
  b: Builder,
  x0: number,
  z0: number,
  x1: number,
  z1: number,
  h: number,
  color: number,
  o: { t?: number; coping?: number | null; ridge?: number; plinth?: number } = {},
): void {
  const t = o.t ?? 0.4;
  const alongX = Math.abs(x1 - x0) >= Math.abs(z1 - z0);
  const len = alongX ? Math.abs(x1 - x0) : Math.abs(z1 - z0);
  if (len < 0.05) return;
  const cx = (x0 + x1) / 2;
  const cz = (z0 + z1) / 2;
  const rotY = alongX ? 0 : Math.PI / 2;
  b.box(len, h, t, color, { at: [cx, 0, cz], rotY });
  if (o.plinth !== undefined) b.box(len + 0.02, 0.5, t + 0.06, o.plinth, { at: [cx, 0, cz], rotY });
  b.collider(alongX ? len : t, alongX ? t : len, { at: [cx, 0, cz] });
  if (o.coping !== null) b.coping(len, t, o.coping ?? P.greyTile, { at: [cx, h, cz], rotY, ridge: o.ridge ?? P.greyTileLight });
}

/**
 * Abstract brush strokes on a surface facing `facing`: a plaque, a couplet or a name, never real
 * characters. `n` groups side by side (or one above the other with `vertical`), each `size` tall.
 */
export function strokes(b: Builder, at: Vec3, facing: Side | number, n: number, size: number, color: number, o: { vertical?: boolean; glow?: boolean } = {}): void {
  const ang = typeof facing === 'number' ? facing : ANG[facing];
  // brush dabs in a unit square: centre x, centre y, length, angle from upright (degrees), width.
  // Slanting, tapering and never crossing at right angles, so they read as brushwork and not as a character.
  const DABS: [number, number, number, number, number][][] = [
    [[-0.18, 0.74, 0.5, -62, 0.15], [0.14, 0.5, 0.62, 18, 0.17], [-0.26, 0.26, 0.36, 38, 0.13], [0.3, 0.16, 0.3, -55, 0.12]],
    [[0.0, 0.8, 0.34, 70, 0.13], [-0.2, 0.46, 0.58, -22, 0.17], [0.22, 0.42, 0.44, 30, 0.15], [0.02, 0.1, 0.4, -68, 0.12]],
    [[-0.24, 0.62, 0.62, 12, 0.16], [0.2, 0.72, 0.38, -48, 0.13], [0.18, 0.3, 0.5, 52, 0.15], [-0.12, 0.12, 0.26, -30, 0.11]],
  ];
  const pos: number[] = [];
  for (let i = 0; i < n; i++) {
    const x0 = o.vertical ? 0 : (i - (n - 1) / 2) * size * 1.2;
    const y0 = o.vertical ? (n - 1 - i) * size * 1.15 : 0;
    for (const [cx, cy, len, deg, w] of DABS[(i * 2 + n) % DABS.length]) {
      const a = (deg * Math.PI) / 180;
      const dx = Math.sin(a) * len * size * 0.5;
      const dy = Math.cos(a) * len * size * 0.5;
      const nx = Math.cos(a) * w * size * 0.5;
      const ny = -Math.sin(a) * w * size * 0.5;
      const X = x0 + cx * size;
      const Y = y0 + cy * size;
      const p1 = [X - dx + nx, Y + dy + ny], p2 = [X - dx - nx, Y + dy - ny];
      const p3 = [X + dx - nx * 0.35, Y - dy - ny * 0.35], p4 = [X + dx + nx * 0.35, Y - dy + ny * 0.35];
      for (const [p, q, r] of [[p1, p2, p3], [p1, p3, p4]]) pos.push(p[0], p[1], 0.04, q[0], q[1], 0.04, r[0], r[1], 0.04);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  b.add(g, color, { at, rotY: ang, jitter: false, glow: o.glow });
}

/** A signboard: a framed board with abstract strokes, on a wall facing `facing`. */
export function plaque(b: Builder, at: Vec3, facing: Side, w: number, h: number, board: number, ink: number, n = 3, vertical = false): void {
  const ang = ANG[facing];
  b.group({ at, rotY: ang }, () => {
    b.box(w + 0.12, h + 0.12, 0.08, tint(board, -0.12), { at: [0, -0.06, 0.04] });
    b.box(w, h, 0.1, board, { at: [0, 0, 0.06] });
  });
  const s = vertical ? Math.min(w * 0.75, (h * 0.85) / (n * 1.15)) : Math.min(h * 0.7, (w * 0.85) / (n * 1.2));
  const off = vertical ? (h - n * s * 1.15) / 2 + 0.05 : (h - s) / 2;
  const dx = Math.sin(ang) * 0.12;
  const dz = Math.cos(ang) * 0.12;
  strokes(b, [at[0] + dx, at[1] + off, at[2] + dz], ang, n, s, ink, { vertical });
}

/** A cloth banner hanging from a pole with a cross-arm: `h` the pole, the cloth hanging toward +X of the frame turned `rotY`. */
export function banner(b: Builder, at: Vec3, h: number, cloth: number, o: { rotY?: number; w?: number; len?: number; pole?: number } = {}): void {
  return b.loose(() => {
    const w = o.w ?? 0.7;
    const len = o.len ?? h * 0.45;
    b.group({ at, rotY: o.rotY ?? 0 }, () => {
      b.cyl(0.07, h, o.pole ?? P.bamboo, { segs: 5, rTop: 0.05 });
      b.box(w + 0.25, 0.06, 0.06, o.pole ?? P.bamboo, { at: [w / 2, h - 0.25, 0] });
      b.box(w, len, 0.03, cloth, { at: [w / 2 + 0.05, h - 0.3 - len, 0] });
      // a notched tail
      b.extrude([[-w / 2, 0], [w / 2, 0], [w / 2, -0.4], [0, -0.15], [-w / 2, -0.4]], 0.03, cloth, { at: [w / 2 + 0.05, h - 0.3 - len, 0] });
    });
  });
}

/** A paper lantern hung at `at` (its bottom): warm, dim and few before electricity. */
export function lantern(b: Builder, at: Vec3, r = 0.22, pool = 3.0): void {
  return b.loose(() => {
    b.cyl(r, r * 1.6, P.windowLit, { at, segs: 6, rTop: r });
    b.cyl(r * 0.6, 0.06, P.lacquerBlack, { at: [at[0], at[1] + r * 1.6, at[2]], segs: 6 });
    b.cyl(r * 0.6, 0.06, P.lacquerBlack, { at: [at[0], at[1] - 0.06, at[2]], segs: 6 });
    if (pool > 0) b.light([at[0], 0, at[2]], pool, 0xffb468);
  });
}

/** A five-pointed star of radius r, standing on a surface facing `facing`, its centre at `at`. */
export function star(b: Builder, at: Vec3, r: number, color: number, facing: Side | number = '+z', depth = 0.12, glow?: boolean): void {
  const pts: [number, number][] = [];
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const rr = i % 2 === 0 ? r : r * 0.4;
    pts.push([Math.sin(a) * rr, Math.cos(a) * rr]);
  }
  const ang = typeof facing === 'number' ? facing : ANG[facing];
  b.extrude(pts, depth, color, { at: [at[0] + Math.sin(ang) * depth / 2, at[1], at[2] + Math.cos(ang) * depth / 2], rotY: ang, jitter: false, glow });
}

/**
 * Where a curved roof sits on a bracket band: the eave purlin rides on the outer beam, which stands
 * `projection` beyond the line the roof is measured from, so the roof's own line is lifted by the fall
 * of the slope over that distance.
 */
export function roofSeat(bandTop: number, rise: number, sag: number, halfSpan: number, br: BracketOpts): number {
  const s = br.size ?? 0.3;
  const k = Math.min(3, Math.max(1, Math.round(br.tiers ?? 2)));
  const proj = br.projection ?? s * (0.5 + 0.7 * k);
  const fall = rise * (1 - sag) * 0.8 * (proj / halfSpan);
  return bandTop + Math.max(0, fall - 0.12);
}

/** Rows of benches along X, `n` rows stepping back from z0 toward z1 and up by `step` each row. */
export function benches(b: Builder, x: number, w: number, z0: number, z1: number, n: number, y0: number, step: number, color: number): void {
  return b.loose(() => {
    for (let i = 0; i < n; i++) {
      const z = z0 + ((z1 - z0) * (i + 0.5)) / n;
      const y = y0 + i * step;
      b.box(w, 0.08, 0.36, color, { at: [x, y + 0.42, z], jitter: false });
      b.sym((s) => b.box(0.08, 0.42, 0.3, tint(color, -0.1), { at: [x + s * (w / 2 - 0.2), y, z], jitter: false }));
    }
  });
}

/** A pair of round painted columns (or one) with a stone drum, quick. */
export function post(b: Builder, x: number, z: number, y: number, r: number, h: number, color: number, base: number | null = P.jinshanGranite): void {
  if (base !== null) b.cyl(r * 1.45, 0.18, base, { at: [x, y, z], segs: 8 });
  b.cyl(r, h, color, { at: [x, y, z], segs: 6 });
}

/** A plain tree for courts and gardens: a camphor or an osmanthus. */
export function roundTree(b: Builder, at: Vec3, h: number, color: number = P.leafDark): void {
  return b.lasting(() => {
    b.group({ at }, () => {
      b.cyl(h * 0.05, h * 0.45, P.bark, { segs: 5, rTop: h * 0.03 });
      b.blob(h * 0.3, color, { at: [0, h * 0.62, 0], stretch: [1.2, 0.85, 1.2] });
      b.blob(h * 0.2, tint(color, 0.04), { at: [h * 0.18, h * 0.5, h * 0.08] });
    });
  });
}

// ------------------------------------------------------------------ block capitals (the cinema's name)

const GLYPHS: Record<string, number[][]> = {
  A: [[0, 0, 1, 5], [2, 0, 3, 5], [1, 4, 2, 5], [1, 2, 2, 3]],
  C: [[0, 0, 1, 5], [1, 0, 3, 1], [1, 4, 3, 5]],
  D: [[0, 0, 1, 5], [1, 0, 2.2, 1], [1, 4, 2.2, 5], [2, 0.6, 3, 4.4]],
  E: [[0, 0, 1, 5], [1, 0, 3, 1], [1, 2, 2.5, 3], [1, 4, 3, 5]],
  G: [[0, 0, 1, 5], [1, 0, 3, 1], [1, 4, 3, 5], [2, 1, 3, 2.4], [1.6, 2, 2.2, 2.6]],
  I: [[1, 0, 2, 5]],
  M: [[0, 0, 1, 5], [2, 0, 3, 5], [1, 3.4, 2, 4.4]],
  N: [[0, 0, 1, 5], [2, 0, 3, 5], [1, 2.6, 1.55, 4.2], [1.45, 1.2, 2, 2.8]],
  R: [[0, 0, 1, 5], [1, 4, 2, 5], [1, 2, 2, 3], [2, 2.6, 3, 5], [1.9, 0, 2.9, 2.2]],
};

/** Width of `text` in block capitals of cap height `size`. */
export function lettersWidth(text: string, size: number, gap = 0.8): number {
  const u = size / 5;
  return text.length * (3 + gap) * u - gap * u;
}

/** Block capitals in raised bars, centred on `at` (the bottom of the line), facing +Z in the frame turned `rotY`. `vertical` stacks them. */
export function letters(b: Builder, text: string, size: number, color: number, o: { at: Vec3; rotY?: number; depth?: number; vertical?: boolean }): void {
  const u = size / 5;
  const depth = o.depth ?? 0.1;
  const chars = [...text];
  const tris: number[] = [];
  const push = (x0: number, x1: number, y0: number, y1: number) => {
    // one raised bar: its face and its four sides
    const z0 = 0;
    const z1 = depth;
    const q = (a: Vec3, c: Vec3, d: Vec3, e: Vec3) => tris.push(...a, ...c, ...d, ...a, ...d, ...e);
    q([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]);
    q([x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0]);
    q([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]);
    q([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]);
    q([x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]);
  };
  chars.forEach((ch, i) => {
    const x0 = o.vertical ? -1.5 * u : -lettersWidth(text, size) / 2 + i * 3.8 * u;
    const y0 = o.vertical ? (chars.length - 1 - i) * 6.2 * u : 0;
    for (const [a, c, d, e] of GLYPHS[ch] ?? []) push(x0 + a * u, x0 + d * u, y0 + c * u, y0 + e * u);
  });
  b.group({ at: o.at, rotY: o.rotY }, () => addTris(b, tris, color, { jitter: false }));
}

// ------------------------------------------------------------------ flat shapes and ponds

export type Pt = [number, number];

function signedArea(pts: Pt[]): number {
  let a = 0;
  for (let i = 0; i < pts.length; i++) {
    const [x0, z0] = pts[i];
    const [x1, z1] = pts[(i + 1) % pts.length];
    a += x0 * z1 - x1 * z0;
  }
  return a / 2;
}

/** The outline moved `d` metres inwards (corners mitred). Fine for gentle outlines. */
export function insetPoly(pts: Pt[], d: number): Pt[] {
  const s = signedArea(pts) > 0 ? 1 : -1;
  const n = pts.length;
  return pts.map((p, i) => {
    const a = pts[(i - 1 + n) % n];
    const c = pts[(i + 1) % n];
    const e1 = [p[0] - a[0], p[1] - a[1]];
    const e2 = [c[0] - p[0], c[1] - p[1]];
    const l1 = Math.hypot(e1[0], e1[1]) || 1;
    const l2 = Math.hypot(e2[0], e2[1]) || 1;
    const n1 = [(-e1[1] / l1) * s, (e1[0] / l1) * s];
    const n2 = [(-e2[1] / l2) * s, (e2[0] / l2) * s];
    let mx = n1[0] + n2[0];
    let mz = n1[1] + n2[1];
    const ml = Math.hypot(mx, mz) || 1;
    mx /= ml;
    mz /= ml;
    const cos = Math.max(0.35, mx * n1[0] + mz * n1[1]);
    return [p[0] + (mx * d) / cos, p[1] + (mz * d) / cos] as Pt;
  });
}

/** A level outline at height y (water, a paved floor): one piece of upward-facing triangles. */
export function flatPoly(b: Builder, pts: Pt[], y: number, color: number, o?: { mat?: 'matte' | 'glass'; glow?: boolean }): void {
  const faces = THREE.ShapeUtils.triangulateShape(pts.map(([x, z]) => new THREE.Vector2(x, z)), []);
  const pos: number[] = [];
  for (const [i, j, k] of faces) {
    const A = pts[i];
    const B = pts[j];
    const C = pts[k];
    const up = (B[1] - A[1]) * (C[0] - A[0]) - (B[0] - A[0]) * (C[1] - A[1]) > 0;
    for (const p of up ? [A, B, C] : [A, C, B]) pos.push(p[0], y, p[1]);
  }
  addTris(b, pos, color, { mat: o?.mat, jitter: false, glow: o?.glow });
}

/**
 * A pond dug into the ground (`b.dig`), its water at `water` (below 0), and Lake Tai rocks round the
 * edge every `rocks` metres (0 for none).
 */
export function pond(b: Builder, outline: Pt[], o: { depth?: number; water?: number; rocks?: number } = {}): void {
  const depth = o.depth ?? 1.1;
  const water = o.water ?? -0.45;
  const slope = 1.5;
  b.dig(outline, depth, { slope, color: tint(P.soil, -0.05) });
  flatPoly(b, insetPoly(outline, (-water / depth) * slope - 0.05), water, P.water, { mat: 'glass' });
  if (o.rocks) {
    const ring = insetPoly(outline, 0.35);
    for (let i = 0; i < ring.length; i++) {
      const p = ring[i];
      const q = ring[(i + 1) % ring.length];
      const n = Math.max(1, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / o.rocks));
      for (let j = 0; j < n; j++) {
        const t = (j + 0.25 + b.rand() * 0.5) / n;
        const r = 0.38 + b.rand() * 0.3;
        b.solid(() => { b.blob(r, tint(P.taihuStone, (b.rand() - 0.5) * 0.1), { at: [p[0] + (q[0] - p[0]) * t, -0.2 + r * 0.25, p[1] + (q[1] - p[1]) * t], stretch: [1.3, 0.75, 1.0], rotY: b.rand() * 6.28, detail: 0 }); });
      }
    }
  }
}

// ------------------------------------------------------------------ auditoria

/** A thin upright wall standing on a polyline of [x, z, yBottom, yTop] points (a balcony front). */
export function strip(b: Builder, pts: [number, number, number, number][], color: number): void {
  const t: number[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, z0, b0, t0] = pts[i];
    const [x1, z1, b1, t1] = pts[i + 1];
    t.push(x0, b0, z0, x1, b1, z1, x1, t1, z1, x0, b0, z0, x1, t1, z1, x0, t0, z0);
  }
  addTris(b, t, color);
}

/** A level band between two matching polylines at height y (a balcony floor). */
export function band(b: Builder, a: Pt[], c: Pt[], y: number, color: number): void {
  const t: number[] = [];
  for (let i = 0; i < a.length - 1; i++) {
    t.push(a[i][0], y, a[i][1], a[i + 1][0], y, a[i + 1][1], c[i + 1][0], y, c[i + 1][1]);
    t.push(a[i][0], y, a[i][1], c[i + 1][0], y, c[i + 1][1], c[i][0], y, c[i][1]);
  }
  addTris(b, t, color);
}

/** A horseshoe in plan: straight along the sides from z0, round the back about a centre at zc. */
export function horseshoe(ax: number, az: number, z0: number, zc: number, segs = 10): Pt[] {
  const pts: Pt[] = [[ax, z0]];
  for (let i = 0; i <= segs; i++) {
    const t = (i / segs) * Math.PI;
    pts.push([ax * Math.cos(t), zc + az * Math.sin(t)]);
  }
  pts.push([-ax, z0]);
  return pts;
}

/** A row of bulbs from p0 to p1: small bright boxes, one piece. */
export function bulbs(b: Builder, p0: Vec3, p1: Vec3, n: number, size = 0.12): void {
  const t: number[] = [];
  const h = size / 2;
  for (let i = 0; i < n; i++) {
    const k = n === 1 ? 0.5 : i / (n - 1);
    const x = p0[0] + (p1[0] - p0[0]) * k;
    const y = p0[1] + (p1[1] - p0[1]) * k;
    const z = p0[2] + (p1[2] - p0[2]) * k;
    // an octahedron: eight triangles
    const v: Vec3[] = [[x + h, y, z], [x - h, y, z], [x, y + h, z], [x, y - h, z], [x, y, z + h], [x, y, z - h]];
    for (const [a, c, d] of [[0, 2, 4], [2, 1, 4], [1, 3, 4], [3, 0, 4], [2, 0, 5], [1, 2, 5], [3, 1, 5], [0, 3, 5]]) t.push(...v[a], ...v[c], ...v[d]);
  }
  addTris(b, t, P.windowLit, { jitter: false });
}

/** A rickshaw parked with its shafts toward local +Z. */
export function rickshaw(b: Builder, at: Vec3, rotY: number, hood: number = P.lacquerBlack): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      b.sym((s) => b.log(0.55, 0.06, P.lacquerBlack, { at: [s * 0.55, 0, 0], segs: 10 }));
      b.box(0.9, 0.12, 0.7, P.lacquerBlack, { at: [0, 0.6, 0] });
      b.box(0.9, 0.5, 0.12, P.lacquerBlack, { at: [0, 0.72, -0.35] });
      b.box(0.95, 0.06, 0.75, hood, { at: [0, 1.22, -0.05], rot: [-0.25, 0, 0] });
      b.sym((s) => b.beam([s * 0.4, 0.62, 0.3], [s * 0.4, 0.1, 2.0], 0.05, 0.05, P.tungOilWood));
    });
  });
}
