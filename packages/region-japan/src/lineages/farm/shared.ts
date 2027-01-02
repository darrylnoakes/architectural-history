import * as THREE from 'three';
import { Builder, P, facingAngle, mix, tint, type Facing, type Vec3 } from '@ah/kit';

/*
 * Helpers for the farm lineage. The plot is 34 m along the path (X) by 32 m deep (Z): x from -17 to
 * 17, z from -16 to 16, the path at the front (+Z). Nothing is dug: paddies are thin sheets of water
 * or crop a few centimetres above the ground, inside banks built up on it, and the ditches run
 * between banks in the same way.
 */

export type P2 = [number, number];

// ------------------------------------------------------------------ plain geometry

/** Add a triangle soup: `pos` is a flat [x, y, z, ...] list, three vertices per triangle. */
export function soup(b: Builder, pos: number[], color: number, o: { mat?: 'matte' | 'glass'; glow?: boolean; at?: Vec3; rotY?: number } = {}): void {
  if (!pos.length) return;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  b.add(g, color, { ...o, jitter: false });
}

/** Push a quad (a, b, c, d in order round its edge) as two triangles. */
export function quad(out: number[], a: number[], b: number[], c: number[], d: number[]): void {
  out.push(...a, ...b, ...c, ...a, ...c, ...d);
}

/** A thin flat patch on the ground: a yard, a path, a drying mat. */
export function patch(b: Builder, w: number, d: number, color: number, at: P2, h = 0.03, rotY = 0): void {
  b.box(w, h, d, color, { at: [at[0], 0, at[1]], jitter: false, rotY });
}

/** Flat rectangles on one wall plane as one piece: `rects` are [x (middle), y (bottom), w, h] from `at`, `off` proud of it. */
export function flats(b: Builder, rects: [number, number, number, number][], color: number, at: Vec3, facing: Facing, off = 0.03): void {
  const pos: number[] = [];
  for (const [x, y, w, h] of rects) quad(pos, [x - w / 2, y, off], [x + w / 2, y, off], [x + w / 2, y + h, off], [x - w / 2, y + h, off]);
  soup(b, pos, color, { at, rotY: facingAngle(facing) });
}

/** A sliding paper screen (shoji), or with `pane` another leaf, drawn with flat bars: about 30 triangles. */
export function screen(b: Builder, w: number, h: number, at: Vec3, facing: Facing, o: { frame?: number; pane?: number; cols?: number; rows?: number; lower?: number } = {}): void {
  const frame = o.frame ?? P.hinokiAged;
  const low = h * (o.lower ?? 0.16);
  const cols = o.cols ?? 3;
  const rows = o.rows ?? 5;
  flats(b, [[0, 0, w, low]], tint(frame, -0.06), at, facing, 0.02);
  flats(b, [[0, low, w, h - low]], o.pane ?? P.shojiPaper, at, facing, 0.02);
  const r: [number, number, number, number][] = [[-w / 2 + 0.03, 0, 0.06, h], [w / 2 - 0.03, 0, 0.06, h], [0, h - 0.06, w, 0.06], [0, low - 0.03, w, 0.06]];
  for (let i = 1; i < cols; i++) r.push([-w / 2 + (w * i) / cols, low, 0.03, h - low]);
  for (let i = 1; i < rows; i++) r.push([0, low + ((h - low) * i) / rows, w, 0.03]);
  flats(b, r, frame, at, facing, 0.035);
}

/** An opening in a wall closed with upright wooden bars, dark behind. */
export function barred(b: Builder, w: number, h: number, at: Vec3, facing: Facing, color: number = P.sugiBoard, pitch = 0.2): void {
  flats(b, [[0, 0, w, h]], P.windowDark, at, facing, 0.015);
  const r: [number, number, number, number][] = [[0, -0.06, w + 0.14, 0.08], [0, h - 0.02, w + 0.14, 0.08]];
  const n = Math.max(2, Math.round(w / pitch));
  for (let i = 0; i <= n; i++) r.push([-w / 2 + (w * i) / n, 0, 0.07, h]);
  flats(b, r, color, at, facing, 0.05);
}

// ------------------------------------------------------------------ fields

export type FieldState = 'flooded' | 'green' | 'ripe' | 'stubble' | 'barley' | 'bare' | 'weeds';

/**
 * One paddy inside the four corners `c` (back left, back right, front right, front left), in one of its
 * seasons: 'flooded' (a sheet of water with rows of seedlings), 'green' and 'ripe' (standing rice),
 * 'stubble' (drained and cut), 'barley' (the winter crop, in ridged rows on the drained field), 'bare'
 * (puddled mud) or 'weeds' (given up).
 */
export function paddy(b: Builder, c: [P2, P2, P2, P2], state: FieldState, o: { inset?: number; pitch?: number; cell?: number } = {}): void {
  return b.lasting(() => {
    // draw the corners in from the banks
    const k = o.inset ?? 0.2;
    const mx = (c[0][0] + c[1][0] + c[2][0] + c[3][0]) / 4;
    const mz = (c[0][1] + c[1][1] + c[2][1] + c[3][1]) / 4;
    const q = c.map(([x, z]) => [x + Math.sign(mx - x) * k, z + Math.sign(mz - z) * k] as P2);
    const at = (u: number, v: number): P2 => [
      (q[0][0] * (1 - u) + q[1][0] * u) * (1 - v) + (q[3][0] * (1 - u) + q[2][0] * u) * v,
      (q[0][1] * (1 - u) + q[1][1] * u) * (1 - v) + (q[3][1] * (1 - u) + q[2][1] * u) * v,
    ];
    const p3 = (u: number, v: number, y: number) => {
      const [x, z] = at(u, v);
      return [x, y, z];
    };
    const w = Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]);
    const d = Math.hypot(q[3][0] - q[0][0], q[3][1] - q[0][1]);
    const sheet = (y: number, color: number, glass = false) => {
      const s: number[] = [];
      quad(s, p3(0, 1, y), p3(1, 1, y), p3(1, 0, y), p3(0, 0, y));
      soup(b, s, color, { mat: glass ? 'glass' : 'matte' });
    };
    const rows = (pitch: number, half: number, y0: number, h: number, color: number) => {
      const n = Math.max(2, Math.round(d / pitch));
      const out: number[] = [];
      for (let i = 0; i < n; i++) {
        const v = (i + 0.5) / n;
        const e = half / d;
        const u0 = 0.15 / w;
        const u1 = 1 - u0;
        quad(out, p3(u0, v + e, y0), p3(u1, v + e, y0), p3(u1, v, y0 + h), p3(u0, v, y0 + h));
        quad(out, p3(u1, v - e, y0), p3(u0, v - e, y0), p3(u0, v, y0 + h), p3(u1, v, y0 + h));
      }
      soup(b, out, color);
    };
    if (state === 'flooded') {
      sheet(0.06, P.paddyWater, true);
      rows(o.pitch ?? 0.6, 0.07, 0.055, 0.2, tint(P.paddyGreen, 0.03));
      return;
    }
    if (state === 'bare') {
      sheet(0.05, tint(P.mud, -0.03));
      return;
    }
    if (state === 'stubble') {
      sheet(0.05, mix(P.earth, P.paddyStubble, 0.45));
      rows(o.pitch ?? 0.5, 0.1, 0.05, 0.12, tint(P.paddyStubble, 0.02));
      return;
    }
    if (state === 'barley') {
      sheet(0.05, tint(P.soil, 0.06));
      rows(o.pitch ?? 0.75, 0.24, 0.05, 0.28, tint(P.paddyGreen, -0.04));
      return;
    }
    const h = state === 'weeds' ? 0.45 : 0.55;
    const color = state === 'green' ? P.paddyGreen : state === 'ripe' ? mix(P.paddyStubble, P.crop, 0.6) : tint(P.grassDry, -0.03);
    const cell = o.cell ?? 1.3;
    const nx = Math.max(1, Math.round(w / cell));
    const nz = Math.max(1, Math.round(d / cell));
    const jit = state === 'weeds' ? 0.25 : 0.07;
    const H: number[][] = [];
    for (let i = 0; i <= nx; i++) {
      H.push([]);
      for (let j = 0; j <= nz; j++) H[i].push(i === 0 || j === 0 || i === nx || j === nz ? h * 0.8 : h + b.range(-jit, jit));
    }
    const top: number[] = [];
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) quad(top, p3(i / nx, (j + 1) / nz, H[i][j + 1]), p3((i + 1) / nx, (j + 1) / nz, H[i + 1][j + 1]), p3((i + 1) / nx, j / nz, H[i + 1][j]), p3(i / nx, j / nz, H[i][j]));
    soup(b, top, color);
    const side: number[] = [];
    const y0 = 0.02;
    const e = h * 0.8;
    quad(side, p3(0, 1, y0), p3(1, 1, y0), p3(1, 1, e), p3(0, 1, e));
    quad(side, p3(1, 0, y0), p3(0, 0, y0), p3(0, 0, e), p3(1, 0, e));
    quad(side, p3(0, 0, y0), p3(0, 1, y0), p3(0, 1, e), p3(0, 0, e));
    quad(side, p3(1, 1, y0), p3(1, 0, y0), p3(1, 0, e), p3(1, 1, e));
    soup(b, side, tint(color, -0.1));
  });
}

/** The colour of the turfed earth banks (aze) between paddies. */
export const BANK = mix(P.earth, P.grass, 0.45);

/** A low earth bank along a line of points, flat on top. `w` is its width at the foot. */
export function bank(b: Builder, pts: P2[], o: { w?: number; h?: number; color?: number } = {}): void {
  const w = (o.w ?? 0.6) / 2;
  const h = o.h ?? 0.26;
  const t = w * 0.62;
  const out: number[] = [];
  for (let i = 0; i + 1 < pts.length; i++) {
    let [x0, z0] = pts[i];
    let [x1, z1] = pts[i + 1];
    const L = Math.hypot(x1 - x0, z1 - z0);
    const dx = (x1 - x0) / L;
    const dz = (z1 - z0) / L;
    // run each length on a little so that corners close
    x0 -= dx * t; z0 -= dz * t; x1 += dx * t; z1 += dz * t;
    const p = (x: number, z: number, s: number, y: number) => [x - dz * s, y, z + dx * s];
    quad(out, p(x0, z0, w, 0), p(x1, z1, w, 0), p(x1, z1, t, h), p(x0, z0, t, h));
    quad(out, p(x1, z1, -w, 0), p(x0, z0, -w, 0), p(x0, z0, -t, h), p(x1, z1, -t, h));
    quad(out, p(x0, z0, t, h), p(x1, z1, t, h), p(x1, z1, -t, h), p(x0, z0, -t, h));
    quad(out, p(x0, z0, -w, 0), p(x0, z0, w, 0), p(x0, z0, t, h), p(x0, z0, -t, h));
    quad(out, p(x1, z1, w, 0), p(x1, z1, -w, 0), p(x1, z1, -t, h), p(x1, z1, t, h));
  }
  soup(b, out, o.color ?? BANK);
}

/** A square-set grid of paddies: banks on the lines `xs` and `zs`, and `states[row][col]` in the cells (row 0 at the back). */
export function fieldGrid(b: Builder, xs: number[], zs: number[], states: (FieldState | null)[][], o: { w?: number; h?: number; color?: number } = {}): void {
  const x1 = xs[xs.length - 1];
  const z1 = zs[zs.length - 1];
  for (const z of zs) bank(b, [[xs[0], z], [x1, z]], o);
  for (const x of xs) bank(b, [[x, zs[0]], [x, z1]], o);
  const inset = (o.w ?? 0.6) / 2;
  states.forEach((row, r) => row.forEach((s, c) => {
    if (s) paddy(b, [[xs[c], zs[r]], [xs[c + 1], zs[r]], [xs[c + 1], zs[r + 1]], [xs[c], zs[r + 1]]], s, { inset });
  }));
}

/** A strip of running water at ground level, between banks the caller lays. */
export function ditch(b: Builder, w: number, d: number, at: P2): void {
  b.box(w, 0.05, d, tint(P.paddyWater, -0.08), { at: [at[0], 0.01, at[1]], mat: 'glass', jitter: false });
}

/** A vegetable patch: dark raised beds along X, each row with its own crop. */
export function vegetables(b: Builder, x0: number, x1: number, z0: number, z1: number, o: { pitch?: number } = {}): void {
  return b.lasting(() => {
    patch(b, x1 - x0, z1 - z0, tint(P.soil, 0.04), [(x0 + x1) / 2, (z0 + z1) / 2]);
    const n = Math.max(1, Math.round((z1 - z0) / (o.pitch ?? 0.95)));
    const cols = [tint(P.leaf, -0.02), tint(P.leafDark, 0.05), tint(P.paddyGreen, 0.02), mix(P.leaf, P.grassDry, 0.4)];
    for (let i = 0; i < n; i++) {
      const z = z0 + ((i + 0.5) * (z1 - z0)) / n;
      b.box(x1 - x0 - 0.3, 0.14, 0.5, tint(P.soil, 0.0), { at: [(x0 + x1) / 2, 0, z], jitter: false });
      // plants: little pyramids along the bed
      const m = Math.max(2, Math.round((x1 - x0 - 0.5) / 0.55));
      const out: number[] = [];
      const h = 0.22 + 0.12 * ((i * 7) % 3);
      for (let j = 0; j < m; j++) {
        const x = x0 + 0.4 + (j * (x1 - x0 - 0.8)) / Math.max(1, m - 1);
        const r = 0.2;
        const A = [x - r, 0.13, z + r], B = [x + r, 0.13, z + r], C = [x + r, 0.13, z - r], D = [x - r, 0.13, z - r], T = [x, 0.13 + h, z];
        out.push(...A, ...B, ...T, ...B, ...C, ...T, ...C, ...D, ...T, ...D, ...A, ...T);
      }
      soup(b, out, cols[i % cols.length]);
    }
  });
}

/**
 * A rack of rice sheaves hung to dry (hasa): posts with `tiers` poles between them, each covered with
 * sheaves parted over it. Along local X, `len` long.
 */
export function sheafRack(b: Builder, at: Vec3, rotY: number, len: number, o: { tiers?: number; color?: number; empty?: boolean } = {}): void {
  return b.loose(() => {
    const tiers = o.tiers ?? 2;
    const wood = tint(P.bark, 0.08);
    const col = o.color ?? tint(P.paddyStubble, 0.02);
    b.group({ at, rotY }, () => {
      const n = Math.max(1, Math.round(len / 2.2));
      const top = 0.35 + tiers * 0.72;
      for (let i = 0; i <= n; i++) b.box(0.09, top + 0.15, 0.09, wood, { at: [-len / 2 + (len * i) / n, 0, 0], jitter: false });
      for (let t = 0; t < tiers; t++) {
        const y = 0.35 + (t + 1) * 0.72;
        b.box(len + 0.4, 0.06, 0.06, wood, { at: [0, y - 0.05, 0], jitter: false });
        if (o.empty) continue;
        const m = Math.round((len - 0.2) / 0.3);
        const out: number[] = [];
        for (let j = 0; j < m; j++) {
          const x = -len / 2 + 0.25 + (j * (len - 0.5)) / Math.max(1, m - 1);
          for (const s of [1, -1]) {
            const lo = y - 0.62 - 0.05 * ((j * 5) % 3);
            quad(out, [x - s * 0.17, lo, s * 0.24], [x + s * 0.17, lo, s * 0.24], [x + s * 0.09, y + 0.07, 0], [x - s * 0.09, y + 0.07, 0]);
          }
        }
        soup(b, out, col);
      }
    });
  });
}

/** Sheaves of rice stood together in the stubble. */
export function stooks(b: Builder, pts: P2[], color: number = tint(P.paddyStubble, 0.03)): void {
  return b.loose(() => {
    for (const [x, z] of pts) {
      b.cyl(0.3, 0.55, color, { at: [x, 0.04, z], rTop: 0.12, segs: 6 });
      b.cyl(0.12, 0.35, tint(color, 0.05), { at: [x, 0.55, z], rTop: 0.28, segs: 6 });
    }
  });
}

// ------------------------------------------------------------------ plants, beasts and things

/** A persimmon tree: open, crooked, bare or in thin leaf, hung with orange fruit. About 200 triangles. */
export function persimmon(b: Builder, h: number, at: Vec3, o: { leaf?: boolean; fruit?: boolean; seed?: number } = {}): void {
  return b.lasting(() => {
    const bark = tint(P.bark, 0.05);
    const [x, y, z] = at;
    const s0 = o.seed ?? 1;
    const rnd = (i: number) => {
      const v = Math.sin(i * 12.9898 + s0 * 78.233) * 43758.5453;
      return v - Math.floor(v);
    };
    const fork: Vec3 = [x + 0.15 * h * 0.3, y + h * 0.36, z];
    b.beam([x, y, z], fork, 0.042 * h, 0.042 * h, bark, { jitter: false });
    const tips: Vec3[] = [];
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + rnd(i) * 0.8;
      const mid: Vec3 = [fork[0] + Math.cos(a) * h * 0.2, y + h * (0.52 + 0.2 * rnd(i + 9)), fork[2] + Math.sin(a) * h * 0.2];
      b.beam(fork, mid, 0.024 * h, 0.024 * h, bark, { jitter: false });
      for (const k of [0, 1, 2]) {
        if (o.leaf && (i * 3 + k) % 2) continue;
        const a2 = a + [-0.7, 0.75, 2.6][k];
        const tip: Vec3 = [mid[0] + Math.cos(a2) * h * 0.19, mid[1] + h * (k === 2 ? 0.26 : 0.03 + 0.16 * rnd(i * 3 + k + 20)), mid[2] + Math.sin(a2) * h * 0.19];
        b.beam(mid, tip, 0.012 * h, 0.012 * h, bark, { jitter: false });
        tips.push(tip);
      }
    }
    if (o.leaf) tips.forEach((t, i) => { b.blob(h * 0.17, tint(mix(P.leaf, P.leafAutumn, 0.3), rnd(i + 40) * 0.04), { at: t, stretch: [1.2, 0.8, 1.2], detail: 0 }); });
    if (o.fruit ?? true) {
      const out: number[] = [];
      const r = 0.13;
      tips.forEach((t, i) => {
        for (let k = 0; k < (o.leaf ? 4 : 2); k++) {
          // round the skirts of a leafy clump, or strung along a bare twig
          const a = (k / 4) * Math.PI * 2 + rnd(i * 3 + k + 60) * 1.2;
          const f = o.leaf ? h * 0.165 : h * 0.03;
          const cx = t[0] + Math.cos(a) * f;
          const cy = t[1] - h * (o.leaf ? 0.02 + 0.08 * rnd(i * 3 + k + 90) : 0.02 + 0.05 * k);
          const cz = t[2] + Math.sin(a) * f;
          const R: number[][] = [[cx + r, cy, cz], [cx, cy, cz + r], [cx - r, cy, cz], [cx, cy, cz - r]];
          for (let e = 0; e < 4; e++) {
            const n = R[(e + 1) % 4];
            out.push(...n, ...R[e], cx, cy + r * 0.8, cz, ...R[e], ...n, cx, cy - r * 0.8, cz);
          }
        }
      });
      soup(b, out, 0xdf7426);
    }
  });
}

/** A small black ox, facing local +Z: the draught beast of the Omi farm. */
export function ox(b: Builder, at: Vec3, rotY: number, o: { color?: number } = {}): void {
  return b.loose(() => {
    const c = o.color ?? 0x3b322e;
    b.group({ at, rotY }, () => {
      b.box(0.62, 0.62, 1.55, c, { at: [0, 0.6, 0] });
      b.box(0.5, 0.2, 0.5, tint(c, 0.03), { at: [0, 1.14, 0.45] });
      b.box(0.32, 0.36, 0.4, c, { at: [0, 0.88, 0.92], rot: [0.35, 0, 0] });
      b.box(0.24, 0.24, 0.24, tint(c, 0.06), { at: [0, 0.76, 1.2] });
      b.sym((s) => b.beam([s * 0.12, 1.2, 0.98], [s * 0.28, 1.36, 1.06], 0.05, 0.05, 0xb0a58e, { jitter: false }));
      for (const [x, z] of [[-0.2, -0.6], [0.2, -0.6], [-0.2, 0.55], [0.2, 0.55]]) b.box(0.13, 0.62, 0.13, tint(c, -0.04), { at: [x, 0, z] });
      b.box(0.05, 0.5, 0.05, c, { at: [0, 0.6, -0.8] });
    });
  });
}

/** A hen, facing local +Z. */
export function fowl(b: Builder, at: Vec3, rotY: number, color = 0xa8743c): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      b.box(0.18, 0.18, 0.28, color, { at: [0, 0.12, 0] });
      b.box(0.1, 0.12, 0.1, color, { at: [0, 0.28, 0.12] });
      b.box(0.03, 0.05, 0.05, P.shuNuri, { at: [0, 0.39, 0.12], jitter: false });
      b.box(0.05, 0.12, 0.05, P.doorYellow, { at: [0, 0, 0], jitter: false });
    });
  });
}

/** Someone at work, in a sedge hat (or bareheaded): for scale and life. */
export function farmer(b: Builder, at: Vec3, rotY: number, o: { color?: number; hat?: boolean } = {}): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      b.cyl(0.17, 1.2, o.color ?? P.norenIndigo, { rTop: 0.15, segs: 6, jitter: false });
      b.sphere(0.13, 0xd8b08a, { at: [0, 1.34, 0], segs: 5, jitter: false });
      if (o.hat ?? true) b.cone(0.33, 0.17, tint(P.reed, 0.06), { at: [0, 1.42, 0], segs: 7 });
    });
  });
}

/** A stack of rice straw built round a pole. */
export function strawStack(b: Builder, at: Vec3, r = 0.95, h = 2.5): void {
  return b.loose(() => {
    const c = tint(P.paddyStubble, -0.03);
    b.cyl(r, h * 0.55, c, { at, segs: 8, rTop: r * 1.08 });
    b.cone(r * 1.14, h * 0.5, tint(c, -0.05), { at: [at[0], at[1] + h * 0.55, at[2]], segs: 8 });
    b.cyl(0.04, 0.35, P.bark, { at: [at[0], at[1] + h * 1.0, at[2]], segs: 4 });
  });
}

/** An earthen or glazed storage jar. */
export function jar(b: Builder, at: Vec3, r = 0.3, color: number = 0x6a4a36): void {
  return b.loose(() => {
    b.lathe([[r * 0.55, 0], [r, r * 0.8], [r * 0.95, r * 1.5], [r * 0.6, r * 1.8], [r * 0.66, r * 2]], color, { at, segs: 8 });
  });
}

/** A clump of bamboo: thin leaning culms with feathery tops. */
export function bamboo(b: Builder, at: Vec3, h = 7, n = 4): void {
  return b.lasting(() => {
    b.group({ at, rotY: b.range(0, 6.28) }, () => {
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + b.range(-0.3, 0.3);
        const lean = b.range(0.5, 1.1);
        const hh = h * b.range(0.82, 1.04);
        b.beam([Math.cos(a) * 0.3, 0, Math.sin(a) * 0.3], [Math.cos(a) * lean, hh * 0.9, Math.sin(a) * lean], 0.07, 0.07, P.bamboo, { jitter: false });
        b.blob(h * 0.14, tint(P.leaf, 0.04), { at: [Math.cos(a) * lean * 1.05, hh * 0.78, Math.sin(a) * lean * 1.05], stretch: [0.8, 1.7, 0.8], detail: 0 });
      }
    });
  });
}

/** A fence of brushwood tied to poles, from p0 to p1. */
export function brushFence(b: Builder, p0: P2, p1: P2, h = 1.15, color: number = tint(P.wattle, -0.08)): void {
  const dx = p1[0] - p0[0];
  const dz = p1[1] - p0[1];
  const len = Math.hypot(dx, dz);
  b.group({ at: [(p0[0] + p1[0]) / 2, 0, (p0[1] + p1[1]) / 2], rotY: Math.atan2(-dz, dx) }, () => {
    // a ragged top: a strip whose height varies, drawn on both faces
    const n = Math.max(2, Math.round(len / 0.4));
    const out: number[] = [];
    const H = Array.from({ length: n + 1 }, () => h * b.range(0.86, 1.08));
    for (let i = 0; i < n; i++) {
      const xa = -len / 2 + (len * i) / n;
      const xb = -len / 2 + (len * (i + 1)) / n;
      quad(out, [xa, 0, 0.07], [xb, 0, 0.07], [xb, H[i + 1], 0.02], [xa, H[i], 0.02]);
      quad(out, [xb, 0, -0.07], [xa, 0, -0.07], [xa, H[i], -0.02], [xb, H[i + 1], -0.02]);
    }
    soup(b, out, color);
    const m = Math.max(1, Math.round(len / 1.7));
    for (let i = 0; i <= m; i++) b.box(0.1, h + 0.12, 0.1, P.bark, { at: [-len / 2 + (len * i) / m, 0, 0], jitter: false });
    for (const y of [h * 0.35, h * 0.75]) b.box(len, 0.06, 0.22, P.bark, { at: [0, y, 0], jitter: false });
  });
}

/** A clipped hedge from p0 to p1. */
export function hedge(b: Builder, p0: P2, p1: P2, h = 1.2, t = 0.7, color: number = P.hedge): void {
  return b.lasting(() => {
    const dx = p1[0] - p0[0];
    const dz = p1[1] - p0[1];
    b.box(Math.hypot(dx, dz), h, t, color, { at: [(p0[0] + p1[0]) / 2, 0, (p0[1] + p1[1]) / 2], rotY: Math.atan2(-dz, dx) });
  });
}

/** A square well curb with its bucket, and if `roof` a little roof on four posts (or two). */
export function well(b: Builder, at: Vec3, o: { roof?: number; stone?: boolean } = {}): void {
  b.group({ at }, () => {
    const col = o.stone ? P.ishigaki : P.sugiBoard;
    b.sym((s) => {
      b.box(1.1, 0.7, 0.12, col, { at: [0, 0, s * 0.45], jitter: false });
      b.box(0.12, 0.7, 1.1, col, { at: [s * 0.45, 0, 0], jitter: false });
    });
    b.box(0.8, 0.04, 0.8, P.black, { at: [0, 0.4, 0], jitter: false });
    b.cyl(0.16, 0.26, P.hinokiAged, { at: [0.75, 0, 0.2], rTop: 0.19, segs: 7 });
    if (o.roof !== undefined) {
      b.sym((s) => b.box(0.12, 2.2, 0.12, P.sugiBoard, { at: [s * 0.8, 0, 0], jitter: false }));
      b.box(1.9, 0.1, 0.1, P.sugiBoard, { at: [0, 1.95, 0], jitter: false });
      b.gable(1.9, 1.5, 0.55, o.roof, { at: [0, 2.15, 0], overhang: 0.2, thick: 0.08 });
    }
  });
}

/** A roof of boards or shingles held down by poles and stones, its ridge along X (the medieval kind). */
export function boardRoof(b: Builder, w: number, d: number, h: number, at: Vec3, o: { overhang?: number; color?: number; stones?: boolean; wall?: number } = {}): void {
  const ov = o.overhang ?? 0.5;
  const color = o.color ?? P.kokera;
  b.gable(w, d, h, color, { at, overhang: ov, thick: 0.08, wall: o.wall ?? P.sugiBoard });
  const s = h / (d / 2);
  b.group({ at }, () => {
    for (const k of [0.25, 0.62, 0.95]) {
      b.sym((e) => {
        const z = e * (d / 2 + ov) * k;
        const y = h - Math.abs(z) * s + 0.1;
        b.box(w + ov * 2, 0.06, 0.07, P.bamboo, { at: [0, y, z], jitter: false });
        if (o.stones ?? true) for (let i = 0; i < Math.round(w / 1.4); i++) b.blob(0.13, P.ishigaki, { at: [-w / 2 + 0.5 + i * 1.4 + k * 0.5, y + 0.1, z], stretch: [1.2, 0.7, 1], detail: 0 });
      });
    }
  });
}

/**
 * A plastered storehouse (kura), its door in the long front: thick walls w × d, white over a boarded or
 * tiled foot, under a tiled gable whose ridge runs along X.
 */
export function kura(b: Builder, w: number, d: number, h: number, at: Vec3, rotY: number, o: { wall?: number; foot?: number; tile?: number; namako?: boolean } = {}): void {
  const wall = o.wall ?? P.shikkui;
  const tile = o.tile ?? P.ibushiTile;
  b.group({ at, rotY }, () => {
    b.box(w + 0.3, 0.35, d + 0.3, P.ishigaki, { jitter: false });
    b.box(w, h - 0.35, d, wall, { at: [0, 0.35, 0] });
    if (o.namako) {
      b.namako(w, 1.2, P.namako, { at: [0, 0.35, d / 2], facing: '+z', cell: 0.7 });
      b.namako(d, 1.2, P.namako, { at: [w / 2, 0.35, 0], facing: '+x', cell: 0.7 });
      b.namako(d, 1.2, P.namako, { at: [-w / 2, 0.35, 0], facing: '-x', cell: 0.7 });
      b.box(w, 1.2, 0.05, P.namako, { at: [0, 0.35, -d / 2 - 0.02], jitter: false });
    } else {
      b.box(w + 0.1, 1.5, d + 0.1, o.foot ?? P.yakisugi, { at: [0, 0.35, 0] });
    }
    // the plaster doorway standing proud, its thick leaves folded back, and a small roof over it
    b.box(1.75, 2.3, 0.36, wall, { at: [0, 0.35, d / 2 + 0.06], jitter: false });
    b.panel(1.0, 1.85, P.windowDark, { at: [0, 0.45, d / 2 + 0.24], facing: '+z', depth: 0.02, glow: false });
    b.sym((s) => b.box(0.5, 1.95, 0.2, tint(wall, -0.03), { at: [s * 0.8, 0.42, d / 2 + 0.36], jitter: false }));
    b.shed(2.5, 1.2, 0.45, tile, { at: [0, 2.72, d / 2 + 0.6], high: '-z' });
    b.box(1.5, 0.22, 0.6, P.ishigaki, { at: [0, 0, d / 2 + 0.55], jitter: false });
    // a small shuttered window high in each gable
    b.sym((s) => {
      b.panel(0.75, 0.75, tint(wall, 0.03), { at: [s * (w / 2), h - 0.35, 0], facing: s > 0 ? '+x' : '-x', depth: 0.09 });
      b.panel(0.45, 0.45, P.windowDark, { at: [s * (w / 2), h - 0.2, 0], facing: s > 0 ? '+x' : '-x', depth: 0.11, glow: false });
    });
    b.curvedRoof(w, d, d * 0.3, tile, { at: [0, h, 0], form: 'xuanshan', overhang: 0.55, verge: 0.4, sag: 0.08, ridgeH: 0.32, ridgeEnds: 'oni', ridgeColor: P.ibushiTileOld, soffit: P.shikkui, wall, segs: 2, thick: 0.12 });
  });
}

/** A walk-behind power tiller (koun-ki), its handles toward local -Z. */
export function powerTiller(b: Builder, at: Vec3, rotY: number, color: number = P.vendingRed): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      const tyre = 0x1d1d1f;
      b.box(0.42, 0.42, 0.75, color, { at: [0, 0.5, 0.35], jitter: false });
      b.box(0.34, 0.26, 0.4, P.cladGrey, { at: [0, 0.35, 0.8], jitter: false });
      b.cyl(0.05, 0.4, P.black, { at: [0.14, 0.9, 0.45], segs: 5 });
      b.sym((s) => {
        b.log(0.3, 0.16, tyre, { at: [s * 0.36, 0, 0], segs: 9 });
        b.beam([s * 0.12, 0.7, 0], [s * 0.3, 0.98, -1.15], 0.05, 0.05, P.steel, { jitter: false });
      });
      b.box(0.7, 0.32, 0.45, P.cladGrey, { at: [0, 0.12, -0.5], jitter: false });
    });
  });
}

// ------------------------------------------------------------------ cutting a piece in half

/**
 * Build something on the side and add only the part behind the plane z = `zc` (in the current frame):
 * used to slice the great roof open along its ridge. Colours are kept.
 */
export function behind(b: Builder, zc: number, make: (t: Builder) => void): void {
  const LIFT = 20; // clear of the shading the builder gives to anything near the ground
  const t = new Builder(1, 0, true);
  t.group({ at: [0, LIFT, 0] }, () => make(t));
  const built = t.finish();
  const by = new Map<number, number[]>();
  const c = new THREE.Color();
  built.object.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh || mesh.userData.kind === 'light') return;
    const pos = mesh.geometry.attributes.position;
    const col = mesh.geometry.attributes.color;
    for (let i = 0; i < pos.count; i += 3) {
      const tri = [0, 1, 2].map((k) => [pos.getX(i + k), pos.getY(i + k) - LIFT, pos.getZ(i + k)]);
      const kept: number[][] = [];
      for (let k = 0; k < 3; k++) {
        const p = tri[k];
        const q = tri[(k + 1) % 3];
        if (p[2] <= zc) kept.push(p);
        if (p[2] <= zc !== q[2] <= zc) {
          const f = (zc - p[2]) / (q[2] - p[2]);
          kept.push([p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f, zc]);
        }
      }
      if (kept.length < 3) continue;
      c.setRGB(col.getX(i), col.getY(i), col.getZ(i));
      const hex = c.getHex(THREE.SRGBColorSpace);
      let out = by.get(hex);
      if (!out) by.set(hex, (out = []));
      for (let k = 1; k + 1 < kept.length; k++) out.push(...kept[0], ...kept[k], ...kept[k + 1]);
    }
    mesh.geometry.dispose();
  });
  for (const [hex, pos] of by) soup(b, pos, hex);
}

// ------------------------------------------------------------------ the farmhouse of Omi (thatch-farm, sheet-farm)

/** Where the farmhouse stands on the plot, and its frame: eight bays by four, the earth floor in the three on the left. */
export const FH = { x: -3.4, z: -3.8, bay: 2.1, w: 16.8, d: 8.4, wall: 2.9, rise: 5.0, over: 1.0, thick: 0.7, floor: 0.5, doma: -2.1 } as const;

/** Height above the ground of the farmhouse's roof surface, `z` from the ridge line. */
export function roofY(z: number): number {
  const eave = FH.d / 2 + FH.over;
  const lo = FH.wall - FH.over * (FH.rise / (FH.d / 2)) * 0.85 + FH.thick;
  return lo + (FH.wall + FH.rise + FH.thick - lo) * (1 - Math.min(1, Math.abs(z) / eave));
}

const roofOpts = { at: [0, FH.wall, 0] as Vec3, form: 'irimoya' as const, overhang: FH.over, thick: FH.thick, gableAt: 0.64, wall: P.sugiBoard };

/**
 * The farmhouse, built once for two stages. `skin` is what covers the roof: the reed thatch, or the
 * same thatch cased in painted sheet metal; `modern` puts aluminium and glass in the openings, and
 * `shut` closes them. `open` slices the roof along the ridge and shows the frame and the rooms.
 */
export function farmhouse(b: Builder, o: { skin: 'thatch' | number; modern?: boolean; shut?: boolean; open?: boolean; ox?: boolean }): void {
  const { bay, w: W, d: D, wall: H, rise, floor, doma } = FH;
  const X = W / 2;
  const Z = D / 2;
  const xs = Array.from({ length: 9 }, (_, i) => -X + i * bay);
  const post = tint(P.sugiBoard, -0.1);
  const board = tint(P.sugiBoard, -0.03);
  const earth = tint(P.tsuchikabe, 0.03);
  const lintel = floor + 1.8;

  b.group({ at: [FH.x, 0, FH.z] }, () => {
    // ---- posts on their stones, and the plate they carry
    const posts: P2[] = [];
    for (const x of xs) posts.push([x, Z], [x, -Z]);
    for (const z of [-Z / 2, 0, Z / 2]) posts.push([X, z], [-X, z]);
    for (const [x, z] of posts) {
      b.box(0.36, 0.1, 0.36, P.ishigaki, { at: [x, 0, z], jitter: false });
      b.box(0.17, H - 0.1, 0.17, post, { at: [x, 0.1, z], jitter: false });
    }
    b.sym((s) => {
      b.box(W + 0.2, 0.22, 0.2, post, { at: [0, H - 0.22, s * Z], jitter: false });
      b.box(0.2, 0.22, D + 0.2, post, { at: [s * X, H - 0.22, 0], jitter: false });
    });

    // ---- earth walls, boarded at the foot
    const wallX = (x0: number, x1: number, z: number, y0 = 0.1, y1 = H - 0.2, foot = true) => {
      b.box(x1 - x0, y1 - y0, 0.1, earth, { at: [(x0 + x1) / 2, y0, z], jitter: false });
      if (foot) b.box(x1 - x0, 0.9, 0.15, board, { at: [(x0 + x1) / 2, y0, z], jitter: false });
    };
    const wallZ = (z0: number, z1: number, x: number, y0 = 0.1, y1 = H - 0.2, foot = true) => {
      b.box(0.1, y1 - y0, z1 - z0, earth, { at: [x, y0, (z0 + z1) / 2], jitter: false });
      if (foot) b.box(0.15, 0.9, z1 - z0, board, { at: [x, y0, (z0 + z1) / 2], jitter: false });
    };
    wallX(xs[0], xs[2], Z);
    wallX(xs[2], doma, Z, lintel, H - 0.2, false);
    wallX(doma, X, Z, lintel, H - 0.2, false);
    b.box(X - doma, floor - 0.12, 0.06, tint(board, -0.08), { at: [(X + doma) / 2, 0.06, Z - 0.06], jitter: false });
    wallX(xs[0], xs[8], -Z);
    wallZ(-Z, Z, -X);
    wallZ(-Z, 0, X);
    wallZ(0, Z, X, lintel, H - 0.2, false);
    b.box(0.06, floor - 0.12, Z, tint(board, -0.08), { at: [X - 0.06, 0.06, Z / 2], jitter: false });
    b.box(W, 0.12, 0.14, post, { at: [0, lintel, Z], jitter: false });

    // ---- the great door of the earth-floored end, slid open in front of the next bay
    if (!o.open) b.panel(1.9, lintel - 0.05, P.windowDark, { at: [(xs[2] + doma) / 2, 0.02, Z - 0.3], facing: '+z', depth: 0.01, glow: false });

    // ---- the small openings: the ox stall's bars at the left, the kitchen's at the back
    barred(b, 1.4, 0.8, [(xs[0] + xs[1]) / 2, 1.35, Z + 0.05], '+z', post);
    barred(b, 1.5, 0.7, [-X - 0.05, 1.5, 1.9], '-x', post);
    barred(b, 1.7, 0.75, [(xs[1] + xs[2]) / 2, 1.45, -Z - 0.05], '-z', post);
    b.panel(1.2, 1.75, tint(board, -0.05), { at: [(xs[2] + xs[3]) / 2, 0.12, -Z - 0.08], facing: '-z', depth: 0.05, jitter: false });

    // ---- the narrow veranda along the rooms
    b.veranda(X - doma, D, 0.85, tint(P.hinokiAged, -0.08), { at: [(X + doma) / 2, 0, 0], only: ['+z', '+x'], h: floor - 0.05, spacing: 2.1, steps: [{ side: '+z', at: -bay, w: 1.3, kind: 'stone' }] });

    // ---- what closes the rooms: paper screens; later aluminium sashes, and in the end shutters
    const h = lintel - floor;
    const sash = (along: number, facing: '+z' | '+x', k: number) => {
      const pos = (p: number): Vec3 => (facing === '+z' ? [p, floor, Z] : [X, floor, p]);
      const half = bay / 2 - 0.09;
      if (o.shut) {
        flats(b, [[0, 0, bay - 0.17, h]], tint(P.aluminium, -0.12), pos(along), facing, 0.03);
        flats(b, Array.from({ length: 7 }, (_, i) => [0, 0.12 + i * 0.25, bay - 0.17, 0.04] as [number, number, number, number]), tint(P.aluminium, -0.24), pos(along), facing, 0.045);
        return;
      }
      for (const s of [-1, 1]) {
        const p = along + (s * half) / 2;
        if (o.modern) screen(b, half, h, pos(p), facing, { frame: P.aluminium, pane: P.windowDark, cols: 1, rows: 2, lower: 0.04 });
        else if (k === 1) {
          flats(b, [[0, 0, half, h]], tint(board, 0.03), pos(p), facing, 0.03);
          flats(b, [0.3, 0.9, 1.5].map((y) => [0, y, half, 0.05] as [number, number, number, number]), post, pos(p), facing, 0.045);
        } else screen(b, half, h, pos(p), facing);
      }
    };
    // boards in the first bay (the everyday room), paper in the rest; the right-hand end has two bays of the parlour
    for (let i = 3; i < 8; i++) sash((xs[i] + xs[i + 1]) / 2, '+z', i === 3 ? 1 : 0);
    sash(Z * 0.25, '+x', 0);
    sash(Z * 0.75, '+x', 0);
    // small high windows of the back rooms
    for (const i of [4, 6]) {
      if (o.shut) b.panel(1.5, 0.85, tint(P.aluminium, -0.12), { at: [(xs[i] + xs[i + 1]) / 2, 1.4, -Z - 0.05], facing: '-z', depth: 0.05 });
      else screen(b, 1.5, 0.85, [(xs[i] + xs[i + 1]) / 2, 1.4, -Z - 0.06], '-z', o.modern ? { frame: P.aluminium, pane: P.windowDark, cols: 2, rows: 1, lower: 0 } : { cols: 5, rows: 3, lower: 0 });
    }
    if (o.modern) {
      // an aluminium front door in the old doorway
      const cx = (xs[2] + doma) / 2;
      for (const s of [-1, 1]) screen(b, 0.93, lintel - 0.05, [cx + s * 0.47, 0.05, Z - 0.04], '+z', { frame: P.aluminium, pane: o.shut ? tint(P.aluminium, -0.12) : P.windowDark, cols: 2, rows: 4, lower: 0.25 });
    } else {
      b.box(1.9, lintel - 0.1, 0.07, tint(board, 0.02), { at: [(xs[1] + xs[2]) / 2 + 0.15, 0.08, Z + 0.17], jitter: false });
      for (const y of [0.4, 1.1, 1.8]) b.box(1.9, 0.08, 0.03, post, { at: [(xs[1] + xs[2]) / 2 + 0.15, y, Z + 0.21], jitter: false });
    }

    // ---- the roof
    const cased = o.skin !== 'thatch';
    const roof = (t: Builder) => t.thatchRoof(W, D, rise, cased ? (o.skin as number) : P.kayaThatchOld, cased ? { ...roofOpts, cased: true } : { ...roofOpts, ridge: 'bamboo' });
    if (o.open) {
      behind(b, 0.05, roof);
      interior(b, xs, o.ox ?? true);
    } else roof(b);
  });
  b.collider(W + 0.9, D + 0.9, { at: [FH.x + 0.4, 0, FH.z + 0.4] });
}

/** Inside the farmhouse, seen when the roof is cut open: the frame, the earth-floored end and the four rooms. */
function interior(b: Builder, xs: number[], beast: boolean): void {
  const { w: W, d: D, wall: H, rise, floor, doma } = FH;
  const X = W / 2;
  const Z = D / 2;
  const black = tint(P.timberBlack, 0.03);
  // ---- the roof frame: pairs of poles (sasu) leaning together over a tie beam, and the ridge pole
  for (let i = 1; i < 8; i++) {
    const x = xs[i];
    b.beam([x, H, Z], [x, H + rise, 0], 0.16, 0.16, black, { jitter: false });
    b.beam([x, H, -Z], [x, H + rise - 0.1, 0], 0.16, 0.16, black, { jitter: false });
    // the tie beams, thick and a little arched, black with smoke
    b.beam([x, H + 0.05, Z], [x, H + 0.28, 0], 0.24, 0.3, black, { jitter: false });
    b.beam([x, H + 0.28, 0], [x, H + 0.05, -Z], 0.24, 0.3, black, { jitter: false });
  }
  b.log(0.13, W - 4.0, black, { at: [0, H + rise - 0.2, 0], segs: 6 });
  for (const f of [0.33, 0.66]) b.box(W - 1.0 - f * 5, 0.09, 0.09, black, { at: [0, H + rise * f + 0.05, Z * (1 - f) + 0.12], jitter: false });
  b.beam([-X, H + 0.32, 0], [doma, H + 0.45, 0], 0.32, 0.38, black, { jitter: false });
  // ---- the posts within: the stout one (daikoku-bashira) where the earth floor meets the rooms
  b.box(0.36, H + 0.1, 0.36, tint(P.keyaki, -0.12), { at: [doma, 0, 0], jitter: false });
  for (const [x, z] of [[doma, Z / 2], [doma, -Z / 2], [3.15, 0], [3.15, Z / 2], [3.15, -Z / 2]]) b.box(0.16, H, 0.16, black, { at: [x, 0, z], jitter: false });

  // ---- the earth floor, the clay stove, the ox stall
  patch(b, doma + X, D - 0.2, tint(P.earth, -0.04), [(doma - X) / 2, 0], 0.04);
  b.group({ at: [-4.6, 0.04, -3.1] }, () => {
    b.box(2.6, 0.7, 0.85, tint(P.tsuchikabe, -0.04));
    for (const x of [-0.85, 0, 0.85]) {
      b.panel(0.36, 0.34, P.black, { at: [x, 0.05, 0.43], facing: '+z', shape: 'round', depth: 0.02 });
      b.loose(() => { b.cyl(0.3, 0.22, P.iron, { at: [x, 0.68, 0], segs: 8 }); });
      b.loose(() => { b.cyl(0.34, 0.06, P.hinokiAged, { at: [x, 0.9, 0], segs: 8 }); });
    }
    b.panel(0.3, 0.2, P.windowLit, { at: [0, 0.06, 0.45], facing: '+z', depth: 0.02 });
  });
  jar(b, [-7.6, 0.04, -3.4], 0.36);
  jar(b, [-6.8, 0.04, -3.5], 0.3);
  b.loose(() => { b.cyl(0.26, 0.55, P.keyaki, { at: [-3.2, 0.04, -0.9], rTop: 0.32, segs: 8 }); }); // the mortar for pounding rice
  b.box(4.2, 0.09, 0.09, P.sugiBoard, { at: [-6.3, 1.1, 0.4], jitter: false });
  b.box(4.2, 0.09, 0.09, P.sugiBoard, { at: [-6.3, 0.6, 0.4], jitter: false });
  b.box(0.09, 0.09, 3.7, P.sugiBoard, { at: [-4.25, 1.1, 2.3], jitter: false });
  b.box(0.14, 1.5, 0.14, black, { at: [-4.25, 0, 0.4], jitter: false });
  b.loose(() => { patch(b, 3.9, 3.4, tint(P.paddyStubble, -0.06), [-6.3, 2.35], 0.1); });
  if (beast) ox(b, [-6.3, 0.08, 2.2], 1.2);

  // ---- four rooms in a square: two floored with boards beside the kitchen, two with mats beyond
  const rooms: [number, number, number, number, boolean][] = [[doma, 3.15, -Z, 0, false], [doma, 3.15, 0, Z, false], [3.15, X, -Z, 0, true], [3.15, X, 0, Z, true]];
  for (const [x0, x1, z0, z1, mats] of rooms) {
    b.box(x1 - x0 - 0.06, 0.1, z1 - z0 - 0.1, mats ? P.tatami : tint(P.hinokiAged, -0.05), { at: [(x0 + x1) / 2, floor - 0.1, (z0 + z1) / 2], jitter: false });
    if (mats) {
      const r: number[] = [];
      const line = (xa: number, za: number, xb: number, zb: number) => {
        const t = 0.035;
        const nx = zb === za ? 0 : t;
        const nz = xb === xa ? 0 : t;
        quad(r, [xa - nx, floor + 0.012, zb + nz], [xb + nx, floor + 0.012, zb + nz], [xb + nx, floor + 0.012, za - nz], [xa - nx, floor + 0.012, za - nz]);
      };
      const zm = (z0 + z1) / 2;
      line(x0 + 0.1, zm, x1 - 0.1, zm);
      line(x0 + 1.75, z0 + 0.1, x0 + 1.75, z1 - 0.1);
      line(x0 + 3.5, z0 + 0.1, x0 + 3.5, z1 - 0.1);
      soup(b, r, tint(P.norenIndigo, -0.04));
    }
  }
  // the hearth in the board floor, its kettle hung from the beams
  b.box(1.0, 0.03, 1.0, P.oakDark, { at: [0.5, floor, -2.1], jitter: false });
  b.box(0.78, 0.04, 0.78, tint(P.granite, 0.05), { at: [0.5, floor, -2.1], jitter: false });
  b.box(0.2, 0.06, 0.2, P.windowLit, { at: [0.5, floor + 0.03, -2.1], jitter: false });
  b.loose(() => { b.box(0.05, 2.2, 0.05, P.bamboo, { at: [0.5, floor + 0.45, -2.1], jitter: false }); });
  b.loose(() => { b.sphere(0.17, P.iron, { at: [0.5, floor + 0.42, -2.1], segs: 6 }); });
  // sliding partitions between the rooms, some pushed back
  const door = (x0: number, x1: number, z: number, alongX: boolean, c: number) =>
    alongX ? b.box(x1 - x0, 1.8, 0.05, c, { at: [(x0 + x1) / 2, floor, z], jitter: false }) : b.box(0.05, 1.8, x1 - x0, c, { at: [z, floor, (x0 + x1) / 2], jitter: false });
  const paper = tint(P.shikkuiAged, 0.02);
  door(-2.0, 0.4, 0, true, tint(P.sugiBoard, 0.02));
  door(4.2, 8.3, 0, true, paper);
  door(-4.1, -2.1, 3.15, false, paper);
  door(2.1, 4.1, 3.15, false, paper);
  for (const [x, z, ax] of [[(doma + X) / 2, 0, true], [3.15, 0, false]] as [number, number, boolean][]) b.box(ax ? X - doma : 0.12, 0.12, ax ? 0.12 : D, black, { at: [x, floor + 1.8, z], jitter: false });
  // the household altar (butsudan) in the back of the mat parlour, black and gold
  b.loose(() => {
    b.box(1.1, 1.65, 0.5, P.lacquerBlack, { at: [7.0, floor, 0.32], jitter: false });
    b.panel(0.85, 1.15, P.gold, { at: [7.0, floor + 0.4, 0.57], facing: '+z', depth: 0.02 });
    b.panel(0.25, 0.6, P.lacquerBlack, { at: [7.0, floor + 0.55, 0.59], facing: '+z', depth: 0.02 });
  });
}

// ------------------------------------------------------------------ the rest of the same farm

/** The ground of the farm both stages share: its two paddies and their banks, the vegetable patch, the back trees, the earth-walled store. */
export const FIELDS = { xs: [8.0, 16.6], zs: [-3.2, 5.8, 15.5] };

export function farmGround(b: Builder): void {
  // the yard of beaten earth, and the way in from the path
  patch(b, 23.4, 8.0, mix(P.earth, P.sand, 0.35), [-4.9, 5.5], 0.03);
  patch(b, 3.0, 6.4, mix(P.earth, P.sand, 0.35), [-8.4, 12.7], 0.03);
  for (const z of FIELDS.zs) bank(b, [[FIELDS.xs[0], z], [FIELDS.xs[1], z]]);
  for (const x of FIELDS.xs) bank(b, [[x, FIELDS.zs[0]], [x, FIELDS.zs[2]]]);
  // the wind-break behind the house: bamboo and a few evergreens
  for (const [x, z, h] of [[-14.9, -13.4, 7], [-12.8, -14.0, 6.4], [-11.0, -13.8, 7]] as const) bamboo(b, [x, 0, z], h);
  for (const [x, z, h] of [[-7.4, -13.6, 7.6], [-3.2, -14.0, 6.6], [1.4, -13.7, 7.8]] as const) b.tree(h, { at: [x, 0, z], kind: 'conifer', color: tint(P.leafDark, -0.02) });
  // the earth-walled store, tiled in the nineteenth century or not at all: here under boards and thatch
  b.group({ at: [14.4, 0, -11.6] }, () => {
    b.box(3.9, 0.3, 3.3, P.ishigaki, { jitter: false });
    b.box(3.6, 2.7, 3.0, tint(P.tsuchikabe, 0.02), { at: [0, 0.3, 0], jitter: false });
    b.box(3.7, 0.9, 3.1, tint(P.sugiBoard, -0.06), { at: [0, 0.3, 0], jitter: false });
    b.panel(1.1, 1.8, tint(P.sugiBoard, -0.12), { at: [0, 0.35, 1.5], facing: '+z', depth: 0.09, jitter: false });
    b.box(1.3, 0.2, 0.5, P.ishigaki, { at: [0, 0, 1.95], jitter: false });
  });
  b.collider(3.9, 3.3, { at: [14.4, 0, -11.6] });
}
