import * as THREE from 'three';
import { P, facingAngle, mix, tint, type Builder, type Facing, type Vec3 } from '@ah/kit';

/*
 * Local helpers for the Harbour and Station lineage. The town is always at +Z, the water or the rails
 * at -Z.
 *
 *  - The two harbour stages (900, 1610) stand on the lake shore, on the main plot, 44 × 30 (x ±22,
 *    z ±15). The back edge of the plot, z = -15, is open lake; the water stands at y = -1.2.
 *  - The three stages on the main line (1889, 1931, 2007) stand on a plot of the same size. The line
 *    runs along X straight through the plot, two tracks whose centres are at z = -4.5 and z = -8.3
 *    (`LINE`), at ground level, rail tops at y = 0.43. It is the same in all three.
 *  - The lake station of 1882 and the Shinkansen stand alone, on plots of their own.
 */

/** A box given by the centre of its base and its size: [x, y, z, w, h, d]. */
export type Bx = [number, number, number, number, number, number];
export type Pt = [number, number, number];

export const HX = 22;
export const HZ = 15;
export const WATER = -1.2;

/** The main line of the three through stations (see above). */
export const LINE = {
  tracks: [-4.5, -8.3] as const,
  /** Track edge and back of the platform beside the building, and of the one across the line. */
  near: { edge: -2.95, back: 0.0 },
  far: { edge: -9.85, back: -12.6 },
};
/** 3 feet 6 inches, the Japanese main-line gauge. */
export const GAUGE = 1.067;
export const RAIL_TOP = 0.43;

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
export function quad(out: number[], a: readonly number[], b: readonly number[], c: readonly number[], d: readonly number[]): void {
  out.push(...a, ...b, ...c, ...a, ...c, ...d);
}

/** Many boxes of one colour merged into one piece: rows of posts, bales, sleepers. The undersides are left off. */
export function boxes(b: Builder, list: readonly Bx[], color: number, o?: { mat?: 'matte' | 'glass'; glow?: boolean; under?: boolean }): void {
  const out: number[] = [];
  for (const [x, y, z, w, h, d] of list) {
    const x0 = x - w / 2, x1 = x + w / 2, y1 = y + h, z0 = z - d / 2, z1 = z + d / 2;
    quad(out, [x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0]);
    quad(out, [x0, y, z1], [x1, y, z1], [x1, y1, z1], [x0, y1, z1]);
    quad(out, [x1, y, z0], [x0, y, z0], [x0, y1, z0], [x1, y1, z0]);
    quad(out, [x1, y, z1], [x1, y, z0], [x1, y1, z0], [x1, y1, z1]);
    quad(out, [x0, y, z0], [x0, y, z1], [x0, y1, z1], [x0, y1, z0]);
    if (o?.under) quad(out, [x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]);
  }
  soup(b, out, color, o);
}

/** Flat rectangles [u, y, w, h] on a wall plane through `at` facing `facing`, in one mesh. */
export function wallRects(b: Builder, rects: readonly [number, number, number, number][], color: number, at: Vec3, facing: Facing, push = 0.04, o?: { mat?: 'matte' | 'glass'; glow?: boolean }): void {
  const a = facingAngle(facing);
  const c = Math.cos(a);
  const s = Math.sin(a);
  const p3 = (u: number, y: number): Pt => [at[0] + u * c + push * s, at[1] + y, at[2] - u * s + push * c];
  const out: number[] = [];
  for (const [u, y, w, h] of rects) quad(out, p3(u - w / 2, y), p3(u + w / 2, y), p3(u + w / 2, y + h), p3(u - w / 2, y + h));
  soup(b, out, color, o);
}

/** A shallow-arched outline w × h (h to the crown), as [u, y] from its bottom centre. */
function segHead(w: number, h: number): [number, number][] {
  const rise = w * 0.16;
  const out: [number, number][] = [[-w / 2, 0], [w / 2, 0]];
  for (let i = 0; i <= 5; i++) {
    const t = 1 - (2 * i) / 5;
    out.push([(t * w) / 2, h - rise * t * t]);
  }
  return out;
}

/**
 * Segment-headed sash windows on one wall, merged: `list` gives [u, y, w, h] along the wall from `at`.
 * Flat sheets one in front of the other (surround, sash, panes, bars), so a wall of them costs little.
 */
export function archSashes(b: Builder, list: readonly [number, number, number, number][], at: Vec3, facing: Facing, o: { surround?: number; margin?: number; frame: number; pane: number; bars?: boolean }): void {
  const a = facingAngle(facing);
  const c = Math.cos(a), s = Math.sin(a);
  const p3 = (u: number, y: number, k: number): Pt => [at[0] + u * c + k * s, at[1] + y, at[2] - u * s + k * c];
  const bag: [number[], number[], number[]] = [[], [], []];
  const fan = (out: number[], u: number, y: number, w: number, h: number, k: number) => {
    const pts = segHead(w, h).map(([pu, py]) => p3(u + pu, y + py, k));
    for (let i = 1; i + 1 < pts.length; i++) out.push(...pts[0], ...pts[i], ...pts[i + 1]);
  };
  const m = o.margin ?? 0.2;
  for (const [u, y, w, h] of list) {
    if (o.surround !== undefined) fan(bag[0], u, y - 0.12, w + m * 2, h + 0.12 + m, 0.04);
    fan(bag[1], u, y, w, h, 0.055);
    fan(bag[2], u, y + 0.08, w - 0.16, h - 0.16, 0.07);
    if (o.bars === false) continue;
    quad(bag[1], p3(u - 0.03, y + 0.05, 0.085), p3(u + 0.03, y + 0.05, 0.085), p3(u + 0.03, y + h - 0.05, 0.085), p3(u - 0.03, y + h - 0.05, 0.085));
    quad(bag[1], p3(u - w / 2 + 0.04, y + h * 0.5, 0.085), p3(u + w / 2 - 0.04, y + h * 0.5, 0.085), p3(u + w / 2 - 0.04, y + h * 0.5 + 0.07, 0.085), p3(u - w / 2 + 0.04, y + h * 0.5 + 0.07, 0.085));
  }
  if (o.surround !== undefined) soup(b, bag[0], o.surround);
  soup(b, bag[1], o.frame);
  soup(b, bag[2], o.pane);
}

/** A clock face with hands, on a wall. `at` is the bottom of the face. */
export function clock(b: Builder, d: number, at: Vec3, facing: Facing, rim: number = P.castIron): void {
  b.panel(d + 0.2, d + 0.2, rim, { at: [at[0], at[1] - 0.1, at[2]], facing, shape: 'circle', depth: 0.06 });
  b.panel(d, d, P.white, { at, facing, shape: 'circle', depth: 0.09 });
  b.group({ at: [at[0], at[1] + d / 2, at[2]], rotY: facingAngle(facing) }, () => {
    b.box(0.07, d * 0.38, 0.03, P.black, { at: [0, 0, 0.11], jitter: false });
    b.box(d * 0.3, 0.06, 0.03, P.black, { at: [d * 0.14, 0, 0.11], jitter: false });
  });
}

/**
 * A station name-board or sign: a board with a few abstract bars where the writing was (no real or
 * imitation characters): a big line, a thin line under it, and an arrow-like band at the foot.
 * `at` is its bottom centre on the surface.
 */
export function sign(b: Builder, w: number, h: number, at: Vec3, facing: Facing, o: { board?: number; ink?: number; band?: number; glow?: boolean; n?: number } = {}): void {
  const board = o.board ?? P.white;
  const ink = o.ink ?? P.black;
  b.panel(w, h, board, { at, facing, depth: 0.05, glow: o.glow });
  const n = o.n ?? 3;
  const k = Math.min((w * 0.8) / n, h * 0.55);
  const big: [number, number, number, number][] = [];
  for (let i = 0; i < n; i++) {
    const u = (i - (n - 1) / 2) * k * 1.15;
    big.push([u, h * 0.42 + (i % 2) * k * 0.1, k * 0.82, k * (i % 2 ? 0.5 : 0.7)]);
  }
  big.push([0, h * 0.24, w * 0.4, h * 0.07]);
  wallRects(b, big, ink, at, facing, 0.065);
  if (o.band !== undefined) wallRects(b, [[0, h * 0.06, w * 0.94, h * 0.1]], o.band, at, facing, 0.065);
}

/** A name-board on two posts, standing on a platform, seen from both sides. */
export function platformSign(b: Builder, x: number, y: number, z: number, o: { w?: number; board?: number; ink?: number; band?: number; post?: number; glow?: boolean } = {}): void {
  const w = o.w ?? 2.2;
  boxes(b, [[x - w / 2 + 0.1, y, z, 0.1, 2.1, 0.08], [x + w / 2 - 0.1, y, z, 0.1, 2.1, 0.08]], o.post ?? P.white);
  for (const f of ['+z', '-z'] as const) sign(b, w, 0.95, [x, y + 1.15, z + (f === '+z' ? 0.03 : -0.03)], f, o);
}

// ------------------------------------------------------------------ boats

/** A section of a hull: where along X, half-width at the top and the bottom, height of the bottom and of the gunwale. */
export type Section = [x: number, top: number, bottom: number, y0: number, y1: number];

/** An open wooden hull lofted through sections from stern to bow, with a floor `deck` below the gunwale. */
export function hull(b: Builder, s: readonly Section[], color: number, o: { deck?: number; deckColor?: number; rim?: number } = {}): void {
  const out: number[] = [];
  const floor: number[] = [];
  const rim: number[] = [];
  const dd = o.deck ?? 0.25;
  for (let i = 0; i + 1 < s.length; i++) {
    const [xa, ta, ba, ya, ga] = s[i];
    const [xb, tb, bb, yb, gb] = s[i + 1];
    for (const e of [1, -1]) {
      quad(out, [xa, ya, e * ba], [xb, yb, e * bb], [xb, gb, e * tb], [xa, ga, e * ta]);
      // the inside of the gunwale
      quad(out, [xa, ga - dd, e * ta * 0.9], [xb, gb - dd, e * tb * 0.9], [xb, gb, e * tb], [xa, ga, e * ta]);
      if (o.rim !== undefined) quad(rim, [xa, ga - 0.16, e * (ta + 0.02)], [xb, gb - 0.16, e * (tb + 0.02)], [xb, gb + 0.02, e * (tb + 0.02)], [xa, ga + 0.02, e * (ta + 0.02)]);
    }
    quad(out, [xa, ya, ba], [xa, ya, -ba], [xb, yb, -bb], [xb, yb, bb]);
    quad(floor, [xa, ga - dd, ta * 0.92], [xb, gb - dd, tb * 0.92], [xb, gb - dd, -tb * 0.92], [xa, ga - dd, -ta * 0.92]);
  }
  for (const [x, t, bt, y, g] of [s[0], s[s.length - 1]]) quad(out, [x, y, bt], [x, y, -bt], [x, g, -t], [x, g, t]);
  soup(b, out, color);
  soup(b, floor, o.deckColor ?? tint(color, 0.08));
  soup(b, rim, o.rim ?? color);
}

/** Straw rice bales (tawara) lying in a stack along X: `n` long, `rows` high, `deep` deep. `at` is the middle of the foot. */
export function bales(b: Builder, at: Vec3, n: number, rows: number, deep = 1, rotY = 0): void {
  return b.loose(() => {
    const straw = mix(P.reed, P.kayaThatch, 0.4);
    const r = 0.25;
    const L = 0.78;
    const pos: number[] = [];
    const band: number[] = [];
    const S = 5;
    for (let k = 0; k < deep; k++) {
      for (let j = 0; j < rows; j++) {
        for (let i = 0; i < n - j; i++) {
          const cx = (i - (n - j - 1) / 2) * r * 2.02;
          const cy = r + j * r * 1.72;
          const cz = (k - (deep - 1) / 2) * (L + 0.05);
          const ring = (z: number, rr: number): Pt[] => Array.from({ length: S }, (_, q) => [cx + Math.cos((q / S) * 6.283) * rr, cy + Math.sin((q / S) * 6.283) * rr, cz + z]);
          const a = ring(-L / 2, r * 0.8), c = ring(L / 2, r * 0.8);
          const m0 = ring(-0.1, r * 1.04), m1 = ring(0.1, r * 1.04);
          for (let q = 0; q < S; q++) {
            const t = (q + 1) % S;
            quad(pos, a[q], a[t], c[t], c[q]);
            if (j === rows - 1 || i === 0 || i === n - j - 1) quad(band, m0[q], m0[t], m1[t], m1[q]);
            if (q > 0 && q < S - 1) {
              if (k === deep - 1) pos.push(...c[0], ...c[q], ...c[q + 1]);
              if (k === 0) pos.push(...a[0], ...a[q + 1], ...a[q]);
            }
          }
        }
      }
    }
    b.group({ at, rotY }, () => {
      soup(b, pos, straw);
      soup(b, band, tint(straw, -0.16));
    });
  });
}

/**
 * The lake's own cargo boat, the maruko-bune, 17 m long and 2.5 m wide, floating at the lake's level
 * with its bow at local +X: a bow built up of upright staves like a barrel, half a cedar log along
 * each side at the waterline, a high stern, one mast. `sail` raises the square sail; without it the
 * yard lies lowered along the boat. `load` stacks bales amidships.
 */
export function marukoBune(b: Builder, x: number, z: number, rotY: number, o: { sail?: boolean; load?: boolean } = {}): void {
  return b.loose(() => {
    const wood = mix(P.sugiBoard, P.oak, 0.4);
    const w = WATER;
    b.group({ at: [x, 0, z], rotY }, () => {
      hull(b, [
        [-8.4, 0.62, 0.3, w + 0.05, w + 1.35],
        [-6.6, 0.95, 0.6, w - 0.4, w + 0.95],
        [-3.0, 1.05, 0.75, w - 0.45, w + 0.72],
        [3.0, 1.05, 0.75, w - 0.45, w + 0.72],
        [6.2, 0.85, 0.5, w - 0.4, w + 0.95],
        [7.8, 0.45, 0.2, w - 0.1, w + 1.35],
        [8.5, 0.14, 0.06, w + 0.35, w + 1.75],
      ], wood, { deck: 0.3 });
      // the half logs (omogi) along the sides
      b.sym((s) => b.log(0.27, 11.4, mix(P.keyaki, P.oak, 0.5), { at: [-0.6, w - 0.12, s * 1.0], segs: 6 }));
      // black copper plates along the seams of the bow
      const plate: Bx[] = [];
      for (const [px, pz, py] of [[6.4, 0.82, 0.45], [6.9, 0.7, 0.55], [7.4, 0.56, 0.7], [7.9, 0.4, 0.85]]) for (const s of [-1, 1]) plate.push([px, w + py, s * pz, 0.16, 0.55, 0.06]);
      boxes(b, plate, P.black);
      // the stern gallows on which the lowered mast and yard rest, the rudder
      boxes(b, [[-6.8, w + 0.8, 0.6, 0.12, 1.5, 0.12], [-6.8, w + 0.8, -0.6, 0.12, 1.5, 0.12], [-6.8, w + 2.25, 0, 0.16, 0.14, 1.7], [-8.75, w - 0.4, 0, 0.7, 1.5, 0.1]], tint(wood, -0.1));
      // a mat shelter over the crew's place aft
      b.vault(1.9, 2.3, P.rushMat, { at: [-4.9, w + 0.6, 0], axis: 'x', squash: 0.8, segs: 6 });
      if (o.load) bales(b, [0.2, w + 0.4, 0], 7, 3, 1);
      else boxes(b, [[-1.8, w + 0.42, 0, 1.2, 0.5, 1.2], [2.6, w + 0.42, 0.1, 1.5, 0.45, 1.1]], P.rushMat);
      if (o.sail) {
        b.cyl(0.12, 8.6, wood, { at: [1.6, w + 0.3, 0], rTop: 0.07, segs: 6 });
        b.box(0.12, 0.12, 5.0, wood, { at: [1.5, w + 8.3, 0] });
        // the square cotton sail in strips laced side by side, bellied by the wind
        const cloth: number[] = [];
        const seam: number[] = [];
        const bel = (t: number) => 1.75 + 0.75 * Math.sin(Math.PI * Math.min(1, t * 1.05));
        const N = 5;
        for (let i = 0; i < 5; i++) {
          const z0 = -2.35 + i * 0.94;
          for (let j = 0; j < N; j++) {
            const y0 = w + 2.0 + (j * 6.3) / N, y1 = w + 2.0 + ((j + 1) * 6.3) / N;
            quad(cloth, [bel(1 - j / N), y0, z0], [bel(1 - (j + 1) / N), y1, z0], [bel(1 - (j + 1) / N), y1, z0 + 0.9], [bel(1 - j / N), y0, z0 + 0.9]);
          }
        }
        soup(b, cloth, mix(P.white, P.cream, 0.5));
        soup(b, seam, P.cream);
        for (const s of [-1, 1]) b.beam([1.6, w + 2.0, s * 2.3], [-5.0, w + 0.9, s * 0.9], 0.03, 0.03, P.reed);
        b.beam([1.6, w + 8.7, 0], [8.2, w + 1.7, 0], 0.03, 0.03, P.reed);
      } else {
        b.beam([-7.4, w + 2.45, 0.15], [5.2, w + 1.55, 0.15], 0.17, 0.17, wood);
        b.beam([-6.4, w + 2.6, -0.2], [0.6, w + 2.1, -0.2], 0.4, 0.34, mix(P.white, P.cream, 0.6));
      }
    });
  });
}

/** A small lake boat, about 6 m, flat and narrow. The frame's origin is its keel amidships; bow at local +X. */
export function smallBoat(b: Builder, at: Vec3, rotY: number, o: { L?: number; pitch?: number; color?: number; load?: boolean } = {}): void {
  return b.loose(() => {
    const k = (o.L ?? 6) / 6;
    const col = o.color ?? mix(P.sugiBoard, P.oak, 0.3);
    b.group({ at, rotY, rot: [0, 0, o.pitch ?? 0] }, () => {
      hull(b, [
        [-3.0 * k, 0.5, 0.38, 0.12, 0.62],
        [-1.6 * k, 0.62, 0.48, 0, 0.5],
        [1.3 * k, 0.6, 0.46, 0, 0.5],
        [2.4 * k, 0.4, 0.26, 0.16, 0.66],
        [3.1 * k, 0.12, 0.06, 0.42, 0.86],
      ], col, { deck: 0.3 });
      boxes(b, [[-1.5 * k, 0.4, 0, 0.18, 0.08, 1.1], [0.8 * k, 0.4, 0, 0.18, 0.08, 1.1]], tint(col, -0.1));
      if (o.load) bales(b, [-0.3, 0.22, 0], 4, 2, 1);
    });
  });
}

// ------------------------------------------------------------------ people's things

/** A packhorse, about 1.35 m at the shoulder, facing local +X, with a rice bale on each side. */
export function packhorse(b: Builder, at: Vec3, rotY: number, load = true): void {
  return b.loose(() => {
    const c = mix(P.oak, P.oakDark, 0.3);
    b.group({ at, rotY }, () => {
      b.box(1.35, 0.6, 0.5, c, { at: [0, 0.78, 0] });
      boxes(b, [[-0.5, 0, 0.16, 0.13, 0.8, 0.13], [-0.5, 0, -0.16, 0.13, 0.8, 0.13], [0.5, 0, 0.16, 0.13, 0.8, 0.13], [0.5, 0, -0.16, 0.13, 0.8, 0.13], [-0.72, 0.6, 0, 0.12, 0.6, 0.12]], tint(c, -0.08));
      b.beam([0.6, 1.2, 0], [0.98, 1.62, 0], 0.22, 0.32, c);
      b.beam([0.94, 1.62, 0], [1.32, 1.3, 0], 0.18, 0.22, c);
      b.beam([0.5, 1.38, 0], [0.92, 1.78, 0], 0.07, 0.16, P.oakDark);
      if (load) for (const s of [-1, 1]) b.log(0.24, 0.8, P.reed, { at: [-0.05, 0.85, s * 0.45], segs: 6 });
    });
  });
}

/** A rickshaw, shafts toward local +Z, hood up. */
export function rickshaw(b: Builder, at: Vec3, rotY: number): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      b.sym((s) => b.log(0.58, 0.05, P.black, { at: [s * 0.52, 0, -0.2], segs: 9 }));
      b.box(0.85, 0.42, 0.7, P.lacquerBlack, { at: [0, 0.6, -0.2] });
      b.box(0.85, 0.6, 0.12, P.doorRed, { at: [0, 1.02, -0.5] });
      b.box(0.92, 0.06, 0.75, P.lacquerBlack, { at: [0, 1.62, -0.3], rot: [0.35, 0, 0] });
      b.sym((s) => b.beam([s * 0.35, 0.62, 0.1], [s * 0.3, 0.42, 1.75], 0.05, 0.05, P.oak));
    });
  });
}

/** A low oval island, half-axes rx and rz, h high. */
export function oval(b: Builder, at: Vec3, rx: number, rz: number, h: number, color: number): void {
  const out: number[] = [], n = 18;
  const p = (i: number, y: number): Pt => [at[0] + Math.cos((i / n) * Math.PI * 2) * rx, at[1] + y, at[2] + Math.sin((i / n) * Math.PI * 2) * rz];
  for (let i = 0; i < n; i++) {
    quad(out, p(i, 0), p(i + 1, 0), p(i + 1, h), p(i, h));
    out.push(at[0], at[1] + h, at[2], ...p(i, h), ...p(i + 1, h));
  }
  soup(b, out, color);
}

/** Bicycles parked side by side along X, as one cheap piece. */
export function bicycles(b: Builder, x0: number, n: number, z: number, y = 0): void {
  return b.loose(() => {
    const list: Bx[] = [];
    for (let i = 0; i < n; i++) {
      const x = x0 + i * 0.6;
      list.push([x, y, z - 0.5, 0.05, 0.64, 0.5], [x, y, z + 0.5, 0.05, 0.64, 0.5], [x, y + 0.6, z, 0.05, 0.12, 1.0], [x, y + 0.9, z + 0.35, 0.45, 0.05, 0.06]);
    }
    boxes(b, list, P.cladGrey);
  });
}

/** Standing people, all in local colours. [x, y, z] of the feet. */
export function people(b: Builder, list: readonly (readonly [number, number, number])[], colors: readonly number[]): void {
  list.forEach(([x, y, z], i) => b.figure({ at: [x, y, z], color: colors[i % colors.length] }));
}

/** A bus or coach, nose toward local +X. */
export function bus(b: Builder, at: Vec3, rotY: number, style: 'thirties' | 'fifties' | 'modern', body: number, band: number): void {
  return b.loose(() => {
    const L = style === 'thirties' ? 6.2 : style === 'fifties' ? 8.4 : 10.4;
    const W = style === 'modern' ? 2.45 : 2.2;
    const H = style === 'modern' ? 2.75 : 2.35;
    b.group({ at, rotY }, () => {
      const x0 = -L / 2;
      const cab = style === 'thirties' ? L - 1.5 : L;
      b.box(cab, H, W, body, { at: [x0 + cab / 2, 0.4, 0] });
      b.box(cab - 0.2, 0.14, W - 0.25, tint(body, -0.08), { at: [x0 + cab / 2, 0.4 + H, 0] });
      if (style === 'thirties') b.box(1.6, 1.0, 1.3, band, { at: [L / 2 - 0.8, 0.4, 0] });
      b.box(cab + 0.03, 0.4, W + 0.03, band, { at: [x0 + cab / 2, 0.85, 0], jitter: false });
      const n = Math.round(cab / 1.15);
      const w: [number, number, number, number][] = [];
      for (let i = 0; i < n; i++) w.push([(i + 0.5 - n / 2) * (cab / n), 0.4 + H * 0.47, (cab / n) * 0.82, H * 0.36]);
      for (const s of [1, -1]) wallRects(b, w, P.glassDark, [x0 + cab / 2, 0, (s * W) / 2], s > 0 ? '+z' : '-z', 0.02, { glow: false });
      wallRects(b, [[0, 0.4 + H * 0.42, W * 0.84, H * 0.42]], P.glassDark, [x0 + cab, 0, 0], '+x', 0.02, { glow: false });
      wallRects(b, [[0, 0.4 + H * 0.5, W * 0.7, H * 0.32]], P.glassDark, [x0, 0, 0], '-x', 0.02, { glow: false });
      for (const x of [x0 + L * 0.22, x0 + L * 0.8]) b.sym((s) => b.log(0.44, 0.22, P.black, { at: [x, 0, s * (W / 2 - 0.08)], axis: 'z', segs: 8 }));
    });
  });
}

// ------------------------------------------------------------------ the railway

/** Ballast, sleepers and rails for one track along X. */
export function track(b: Builder, z: number, x0: number, x1: number, o: { sleeper?: number; y?: number; gauge?: number } = {}): void {
  const L = x1 - x0;
  const xc = (x0 + x1) / 2;
  const y = o.y ?? 0;
  const gauge = o.gauge ?? GAUGE;
  b.box(L, 0.18, 2.5, mix(P.gravel, P.concreteDark, 0.35), { at: [xc, y, z], jitter: false });
  const out: number[] = [];
  const hw = gauge * 0.98;
  for (let x = x0 + 0.4; x < x1; x += 0.8) {
    const a = x - 0.12, c = x + 0.12;
    quad(out, [a, y + 0.27, z - hw], [a, y + 0.27, z + hw], [c, y + 0.27, z + hw], [c, y + 0.27, z - hw]);
    quad(out, [a, y + 0.18, z - hw], [a, y + 0.18, z + hw], [a, y + 0.27, z + hw], [a, y + 0.27, z - hw]);
    quad(out, [c, y + 0.18, z - hw], [c, y + 0.27, z - hw], [c, y + 0.27, z + hw], [c, y + 0.18, z + hw]);
  }
  soup(b, out, o.sleeper ?? mix(P.oakDark, P.concreteDark, 0.3));
  boxes(b, [-1, 1].map((s) => [xc, y + 0.27, z + (s * gauge) / 2, L, 0.16, 0.08] as Bx), mix(P.steel, P.rust, 0.25));
}

/** The two tracks of the main line, straight through the plot from edge to edge. */
export function mainLine(b: Builder, sleeper?: number): void {
  for (const z of LINE.tracks) track(b, z, -HX, HX, { sleeper });
}

/** A platform along X between z0 and z1, walkable, with a pale coping along its track edge(s). */
export function platform(b: Builder, x0: number, x1: number, z0: number, z1: number, y: number, o: { top: number; face: number; coping: number; edges: readonly ('+z' | '-z')[]; line?: number }): void {
  const L = x1 - x0, xc = (x0 + x1) / 2, d = z1 - z0, zc = (z0 + z1) / 2;
  b.box(L, y, d, o.face, { at: [xc, 0, zc], jitter: false });
  b.box(L - 0.02, 0.03, d - 0.02, o.top, { at: [xc, y, zc], jitter: false });
  const cop: Bx[] = [];
  const line: Bx[] = [];
  for (const e of o.edges) {
    const s = e === '+z' ? 1 : -1;
    const ze = s > 0 ? z1 : z0;
    cop.push([xc, y - 0.14, ze - s * 0.18, L + 0.04, 0.2, 0.44]);
    line.push([xc, y + 0.03, ze - s * 0.85, L, 0.02, 0.28]);
  }
  boxes(b, cop, o.coping);
  if (o.line !== undefined) boxes(b, line, o.line);
  b.deck(L, d, y + 0.03, { at: [xc, 0, zc] });
}

/** Pairs of wheels standing on the rails at each of `xs`. */
function wheels(b: Builder, xs: readonly number[], r: number, color: number, segs = 9): void {
  for (const x of xs) for (const s of [-1, 1]) b.log(r, 0.12, color, { at: [x, RAIL_TOP, s * (GAUGE / 2 + 0.05)], axis: 'z', segs });
}

/**
 * A small British-built tank engine of the 1880s facing -X: side tanks, a tall chimney, a brass dome,
 * two coupled axles and a carrying axle each end. `x` is its front buffer beam; it is 7.6 m long.
 */
export function tankEngine(b: Builder, x: number, z: number): void {
  return b.loose(() => {
    const paint = mix(P.doorGreen, P.black, 0.45);
    b.group({ at: [x, 0, z] }, () => {
      b.box(7.4, 0.3, 2.0, P.black, { at: [3.8, 0.95, 0] });
      b.box(0.25, 0.45, 2.2, P.doorRed, { at: [0.12, 0.85, 0] });
      b.log(0.56, 1.0, P.black, { at: [1.05, 1.25, 0], segs: 10 });
      b.log(0.53, 3.0, paint, { at: [2.9, 1.28, 0], segs: 10 });
      b.cyl(0.17, 1.25, P.black, { at: [0.95, 2.25, 0], segs: 8, rTop: 0.2 });
      b.cyl(0.25, 0.1, P.black, { at: [0.95, 3.48, 0], segs: 8 });
      b.cyl(0.25, 0.4, P.gold, { at: [2.5, 2.25, 0], segs: 8 });
      b.dome(0.25, P.gold, { at: [2.5, 2.65, 0], segs: 8 });
      boxes(b, [[3.3, 1.25, 0.82, 2.7, 1.0, 0.5], [3.3, 1.25, -0.82, 2.7, 1.0, 0.5], [6.9, 1.25, 0, 0.9, 1.3, 2.0]], paint);
      boxes(b, [[3.3, 2.08, 0.82, 2.72, 0.06, 0.52], [3.3, 2.08, -0.82, 2.72, 0.06, 0.52]], P.gold);
      // an open-sided cab
      boxes(b, [[4.72, 1.25, 0, 0.1, 2.0, 2.1], [5.6, 1.25, 1.02, 1.7, 1.0, 0.06], [5.6, 1.25, -1.02, 1.7, 1.0, 0.06], [6.42, 1.25, 0, 0.08, 2.0, 2.1]], paint);
      b.vault(2.4, 2.2, P.black, { at: [5.6, 3.22, 0], axis: 'x', squash: 0.16, segs: 6 });
      b.sym((s) => b.panel(0.4, 0.4, P.windowDark, { at: [4.68, 2.45, s * 0.6], facing: '-x', shape: 'circle', depth: 0.03 }));
      b.panel(0.28, 0.28, P.windowLit, { at: [0.0, 1.55, 0], facing: '-x', shape: 'circle', depth: 0.03 });
      wheels(b, [2.6, 4.4], 0.62, P.black, 12);
      wheels(b, [1.1, 6.6], 0.42, P.black, 8);
      boxes(b, [[3.5, 0.98, 0.72, 2.0, 0.09, 0.05], [3.5, 0.98, -0.72, 2.0, 0.09, 0.05]], P.steel);
    });
  });
}

/** A four-wheeled "matchbox" carriage of the first railways, a door to each compartment, 7 m long, centred at x. */
export function compartmentCoach(b: Builder, x: number, z: number, body: number, o: { L?: number; stripe?: number } = {}): void {
  return b.loose(() => {
    const L = o.L ?? 6.6;
    b.group({ at: [x, 0, z] }, () => {
      b.box(L + 0.3, 0.25, 1.9, P.black, { at: [0, 0.95, 0] });
      b.box(L, 1.95, 2.3, body, { at: [0, 1.2, 0] });
      b.vault(2.45, L + 0.15, mix(P.concreteWhite, P.steel, 0.35), { at: [0, 3.13, 0], axis: 'x', squash: 0.22, segs: 6 });
      const n = 5;
      for (const s of [1, -1]) {
        const pane: [number, number, number, number][] = [];
        const seam: [number, number, number, number][] = [];
        for (let i = 0; i < n; i++) {
          const u = (i + 0.5 - n / 2) * (L / n);
          pane.push([u - 0.38, 2.15, 0.3, 0.6], [u, 2.15, 0.36, 0.6], [u + 0.38, 2.15, 0.3, 0.6]);
          seam.push([u - 0.23, 1.25, 0.03, 1.8], [u + 0.23, 1.25, 0.03, 1.8]);
        }
        const f = s > 0 ? '+z' : '-z';
        wallRects(b, pane, P.windowDark, [0, 0, s * 1.15], f, 0.025);
        wallRects(b, seam, tint(body, -0.12), [0, 0, s * 1.15], f, 0.015);
        wallRects(b, [[0, 1.92, L, 0.09]], o.stripe ?? P.gold, [0, 0, s * 1.15], f, 0.02);
        b.box(L, 0.05, 0.3, P.oakDark, { at: [0, 0.92, s * 1.15] });
      }
      wheels(b, [-L * 0.32, L * 0.32], 0.46, P.black, 8);
    });
  });
}

/** A covered goods van, 6 m long, black, centred at x. */
export function goodsVan(b: Builder, x: number, z: number): void {
  return b.loose(() => {
    b.group({ at: [x, 0, z] }, () => {
      const c = tint(P.black, 0.07);
      b.box(5.8, 0.25, 1.9, P.black, { at: [0, 0.95, 0] });
      b.box(5.5, 1.95, 2.25, c, { at: [0, 1.2, 0] });
      b.vault(2.4, 5.7, P.cladGrey, { at: [0, 3.13, 0], axis: 'x', squash: 0.2, segs: 6 });
      for (const f of ['+z', '-z'] as const) b.panel(1.6, 1.75, tint(c, 0.06), { at: [0, 1.28, f === '+z' ? 1.125 : -1.125], facing: f, depth: 0.06 });
      wheels(b, [-1.7, 1.7], 0.43, P.black, 8);
    });
  });
}

/** A Pacific of the 1920s and 1930s with its tender (in general terms the C51 and C53 classes), facing -X, 19 m long. */
export function expressEngine(b: Builder, x: number, z: number): void {
  return b.loose(() => {
    const k = tint(P.black, 0.03);
    b.group({ at: [x, 0, z] }, () => {
      b.box(11.4, 0.3, 1.5, k, { at: [6.0, 1.15, 0] });
      b.box(0.25, 0.55, 2.4, k, { at: [0.15, 0.85, 0] });
      b.sym((s) => b.box(7.4, 0.07, 0.55, k, { at: [5.2, 1.95, s * 1.0] }));
      b.log(0.82, 2.0, k, { at: [1.75, 1.75, 0], segs: 12 });
      b.log(0.78, 5.6, tint(k, 0.03), { at: [5.5, 1.79, 0], segs: 12 });
      b.cyl(0.24, 0.75, k, { at: [1.6, 3.3, 0], segs: 8, rTop: 0.28 });
      b.dome(0.4, k, { at: [3.9, 3.25, 0], segs: 8, squash: 1.1 });
      b.box(1.0, 0.45, 0.75, k, { at: [5.4, 3.25, 0] });
      b.sym((s) => b.log(0.32, 1.1, k, { at: [1.9, 0.75, s * 1.12], segs: 8 }));
      b.box(1.9, 2.1, 2.6, k, { at: [9.4, 1.75, 0] });
      b.box(2.3, 0.14, 2.8, k, { at: [9.5, 3.85, 0] });
      b.sym((s) => b.panel(0.9, 0.7, P.windowDark, { at: [9.4, 2.75, s * 1.3], facing: s > 0 ? '+z' : '-z', depth: 0.03 }));
      b.panel(0.36, 0.36, P.windowLit, { at: [0.72, 2.95, 0], facing: '-x', shape: 'circle', depth: 0.05 });
      // smoke deflectors
      b.sym((s) => b.box(1.8, 1.25, 0.05, k, { at: [1.5, 2.0, s * 1.2] }));
      wheels(b, [1.5, 2.9], 0.46, P.black, 8);
      wheels(b, [4.3, 6.1, 7.9], 0.85, tint(P.black, 0.05), 12);
      wheels(b, [9.7], 0.5, P.black, 8);
      b.sym((s) => b.box(3.8, 0.12, 0.06, P.steel, { at: [6.1, 1.2, s * 0.72], jitter: false }));
      b.sym((s) => b.beam([1.9, 1.08, s * 0.98], [6.1, 1.25, s * 0.78], 0.06, 0.12, P.steel));
      // the tender and its coal
      b.box(6.4, 0.3, 2.0, P.black, { at: [14.9, 1.05, 0] });
      b.box(6.2, 1.5, 2.6, k, { at: [14.9, 1.35, 0] });
      b.hip(4.0, 2.1, 0.6, 0x1b1b1d, { at: [13.9, 2.85, 0] });
      wheels(b, [12.7, 14.1, 15.8, 17.2], 0.46, P.black, 8);
    });
  });
}

/** An express electric locomotive of the 1950s with rounded ends (in general terms the EF58), 19 m long; nose at x, facing -X. */
export function electricEngine(b: Builder, x: number, z: number): void {
  return b.loose(() => {
    const brown = mix(P.oakDark, P.tileBrown, 0.3);
    const L = 18.8;
    b.group({ at: [x, 0, z] }, () => {
      b.box(L, 0.4, 2.3, P.black, { at: [L / 2, 1.0, 0] });
      b.box(L - 3.0, 2.3, 2.7, brown, { at: [L / 2, 1.4, 0] });
      for (const e of [-1, 1]) {
        b.cyl(1.35, 2.3, brown, { at: [L / 2 + e * (L / 2 - 1.5), 1.4, 0], segs: 14 });
        b.sym((s) => b.panel(0.62, 0.7, P.windowDark, { at: [L / 2 + e * (L / 2 - 0.32), 2.65, s * 0.45], facing: e < 0 ? (s > 0 ? -Math.PI / 2 + 0.34 : -Math.PI / 2 - 0.34) : s > 0 ? Math.PI / 2 - 0.34 : Math.PI / 2 + 0.34, depth: 0.06, glow: false }));
      }
      b.vault(2.6, L - 2.6, tint(brown, -0.05), { at: [L / 2, 3.68, 0], axis: 'x', squash: 0.24, segs: 6 });
      b.panel(0.36, 0.36, P.windowLit, { at: [0.12, 3.35, 0], facing: '-x', shape: 'circle', depth: 0.06 });
      b.box(L - 2.9, 0.09, 2.74, P.cream, { at: [L / 2, 1.75, 0], jitter: false });
      const r: [number, number, number, number][] = [];
      for (let i = 0; i < 7; i++) r.push([(i - 3) * 1.7, 2.6, 0.95, 0.65]);
      for (const s of [1, -1]) wallRects(b, r, P.windowDark, [L / 2, 0, s * 1.35], s > 0 ? '+z' : '-z', 0.02, { glow: false });
      // two folding current collectors, the front one up
      for (const [px, h] of [[4.2, 5.62], [L - 4.2, 4.5]]) {
        b.beam([px - 0.7, 4.05, 0], [px + 0.5, (h + 4.05) / 2, 0], 0.9, 0.05, P.steel);
        b.beam([px + 0.5, (h + 4.05) / 2, 0], [px, h, 0], 0.9, 0.05, P.steel);
        b.box(0.12, 0.06, 1.7, P.steel, { at: [px, h, 0] });
      }
      wheels(b, [1.8, 3.2, 5.0, 6.6, 8.0, L - 8.0, L - 6.6, L - 5.0, L - 3.2, L - 1.8], 0.5, P.black, 8);
    });
  });
}

/** A steel carriage of the 1930s to 1950s, chocolate brown, `L` long, centred at x. */
export function brownCoach(b: Builder, x: number, z: number, L: number): void {
  return b.loose(() => {
    const body = mix(P.oakDark, P.tileBrown, 0.35);
    b.group({ at: [x, 0, z] }, () => {
      b.box(L, 2.5, 2.75, body, { at: [0, 1.15, 0] });
      b.vault(2.8, L + 0.05, P.cladGrey, { at: [0, 3.65, 0], axis: 'x', squash: 0.24, segs: 6 });
      const n = Math.round(L / 1.35);
      const r: [number, number, number, number][] = [];
      for (let i = 0; i < n; i++) r.push([(i + 0.5 - n / 2) * (L / n), 2.2, 0.85, 0.85]);
      for (const s of [1, -1]) wallRects(b, r, P.windowDark, [0, 0, s * 1.375], s > 0 ? '+z' : '-z', 0.02);
      for (const e of [-1, 1]) b.box(2.8, 0.35, 1.9, P.black, { at: [e * (L / 2 - 2.6), 0.65, 0] });
      wheels(b, [-L / 2 + 1.7, -L / 2 + 3.5, L / 2 - 3.5, L / 2 - 1.7], 0.44, P.black, 8);
    });
  });
}

/** A suburban electric train of the 2000s in pale metal with a blue and brown stripe: `cars` cars from x0 (nose) towards +X. */
export function emu(b: Builder, x0: number, z: number, cars: number): void {
  return b.loose(() => {
    const L = 19.4;
    const body = mix(P.aluminium, P.white, 0.45);
    for (let c = 0; c < cars; c++) {
      b.group({ at: [x0 + (c + 0.5) * (L + 0.4), 0, z] }, () => {
        b.box(L, 2.55, 2.8, body, { at: [0, 1.15, 0] });
        b.vault(2.8, L, tint(body, -0.1), { at: [0, 3.7, 0], axis: 'x', squash: 0.2, segs: 6 });
        boxes(b, [[-2.5, 4.0, 0, 3.4, 0.25, 1.7], [4.0, 4.0, 0, 3.4, 0.25, 1.7]], P.cladGrey);
        const win: [number, number, number, number][] = [];
        const door: [number, number, number, number][] = [];
        for (const u of [-6.4, 0, 6.4]) door.push([u, 1.3, 1.3, 1.95]);
        for (const u of [-3.2, 3.2]) win.push([u, 2.15, 4.4, 0.85]);
        win.push([-8.4, 2.15, 1.5, 0.85], [8.4, 2.15, 1.5, 0.85]);
        for (const s of [1, -1]) {
          const f = s > 0 ? '+z' : '-z';
          wallRects(b, win, P.windowDark, [0, 0, s * 1.4], f, 0.02);
          wallRects(b, door, tint(body, -0.12), [0, 0, s * 1.4], f, 0.015);
          wallRects(b, door.map(([u]) => [u, 2.15, 0.9, 0.85]), P.windowDark, [0, 0, s * 1.4], f, 0.03);
          wallRects(b, [[0, 1.72, L, 0.24]], P.shinkansenBlue, [0, 0, s * 1.4], f, 0.025);
          wallRects(b, [[0, 1.96, L, 0.08]], P.cedar, [0, 0, s * 1.4], f, 0.025);
        }
        if (c === 0) {
          b.panel(2.3, 1.05, P.glassDark, { at: [-L / 2, 2.4, 0], facing: '-x', depth: 0.05, glow: false });
          b.sym((s) => b.panel(0.4, 0.18, P.windowLit, { at: [-L / 2, 1.6, s * 0.95], facing: '-x', depth: 0.06 }));
        }
        for (const e of [-1, 1]) b.box(3.0, 0.4, 1.9, P.black, { at: [e * (L / 2 - 2.8), 0.6, 0] });
        wheels(b, [-L / 2 + 1.8, -L / 2 + 3.8, L / 2 - 3.8, L / 2 - 1.8], 0.42, P.black, 8);
      });
    }
  });
}

/** Overhead wires for the main line: a steel gantry over both tracks at each of `xs`, contact and carrying wires between them. */
export function overhead(b: Builder, xs: readonly number[], o: { z0: number; z1: number; x0?: number; x1?: number; color?: number; h?: number }): void {
  const col = o.color ?? P.steel;
  const h = o.h ?? 7.0;
  const list: Bx[] = [];
  for (const x of xs) {
    list.push([x, 0, o.z0, 0.22, h, 0.22], [x, 0, o.z1, 0.22, h, 0.22]);
    list.push([x, h - 0.6, (o.z0 + o.z1) / 2, 0.12, 0.1, o.z1 - o.z0], [x, h - 0.1, (o.z0 + o.z1) / 2, 0.12, 0.1, o.z1 - o.z0]);
    for (const z of LINE.tracks) list.push([x, 5.65, z, 0.08, h - 6.2, 0.08]);
  }
  boxes(b, list, col, { under: true });
  const x0 = o.x0 ?? -HX, x1 = o.x1 ?? HX;
  boxes(b, LINE.tracks.flatMap((z) => [[(x0 + x1) / 2, 5.62, z, x1 - x0, 0.035, 0.035], [(x0 + x1) / 2, 6.35, z, x1 - x0, 0.035, 0.035]] as Bx[]), P.black, { under: true });
}

// ------------------------------------------------------------------ the Shinkansen

/** One end-on ring of a train body, as fractions: [half-width, height]. The strips between rows take the colours in `skin`. */
const RING: [number, number][] = [[0.86, 0], [1, 0.16], [1.0, 0.4], [0.97, 0.68], [0.84, 0.9], [0.5, 1.0]];

export interface HighSpeedStyle {
  /** The nose, from the full section to the tip: [distance from the full section, width, top height, bottom height] (heights as fractions of the body's). */
  nose: [number, number, number, number][];
  /** Colours of the five strips up the side: skirt, lower side, window band, upper side, shoulder. */
  skin: [number, number, number, number, number];
  /** The strips of the nose (pairs of stations) that are windscreen, on the upper side and shoulder. */
  screen: number;
  tip: number;
}

/** The first train of 1964 (the 0 series): a short bullet nose, ivory white with a blue band at the windows and a blue skirt. */
export const SERIES_0: HighSpeedStyle = {
  nose: [[0, 1, 1, 0], [1.3, 0.97, 0.97, 0], [2.5, 0.88, 0.84, 0.01], [3.5, 0.7, 0.68, 0.04], [4.2, 0.45, 0.53, 0.1], [4.55, 0.2, 0.42, 0.18]],
  skin: [P.shinkansenBlue, P.shinkansenWhite, P.shinkansenBlue, P.shinkansenWhite, P.shinkansenWhite],
  screen: 1,
  tip: 0xdfe3e0,
};

/** The first Nozomi train of 1992 (the 300 series): a long smooth wedge, white, with one line of blue under the windows. */
export const SERIES_300: HighSpeedStyle = {
  nose: [[0, 1, 1, 0], [1.6, 0.99, 0.93, 0], [3.2, 0.95, 0.76, 0], [4.8, 0.86, 0.56, 0.0], [6.0, 0.68, 0.4, 0.02], [6.7, 0.42, 0.28, 0.06]],
  skin: [P.shinkansenWhite, P.shinkansenBlue, P.shinkansenWhite, P.shinkansenWhite, P.shinkansenWhite],
  screen: 1,
  tip: P.shinkansenWhite,
};

/**
 * A high-speed train of `cars` 25 m cars along local X, centred on its track, rail tops at y = 0, its
 * nose towards -X at x0. The far end is a nose too if `both`.
 */
export function highSpeedTrain(b: Builder, x0: number, cars: number, S: HighSpeedStyle, both = true): void {
  return b.loose(() => {
    const HW = 1.69, y0 = 0.35, H = S === SERIES_0 ? 3.6 : 3.3;
    const nl = S.nose[S.nose.length - 1][0];
    const x1 = x0 + cars * 25;
    const bags = new Map<number, number[]>();
    const put = (col: number) => {
      let l = bags.get(col);
      if (!l) bags.set(col, (l = []));
      return l;
    };
    const ringAt = (x: number, w: number, top: number, bot: number, side: number): Pt[] =>
      RING.map(([rw, rh]) => [x, y0 + H * (bot + (top - bot) * rh), side * HW * w * rw]);
    const strip = (a: { x: number; w: number; t: number; b: number }, c: { x: number; w: number; t: number; b: number }, dark: (row: number) => boolean) => {
      for (const side of [1, -1]) {
        const p = ringAt(a.x, a.w, a.t, a.b, side), q = ringAt(c.x, c.w, c.t, c.b, side);
        for (let r = 0; r < 5; r++) quad(put(dark(r) ? P.black : S.skin[r]), p[r], q[r], q[r + 1], p[r + 1]);
      }
      const pl = ringAt(a.x, a.w, a.t, a.b, 1)[5], pr = ringAt(a.x, a.w, a.t, a.b, -1)[5];
      const ql = ringAt(c.x, c.w, c.t, c.b, 1)[5], qr = ringAt(c.x, c.w, c.t, c.b, -1)[5];
      quad(put(dark(5) ? P.black : S.skin[4]), pl, ql, qr, pr);
    };
    const full = { w: 1, t: 1, b: 0 };
    strip({ x: x0 + nl, ...full }, { x: both ? x1 - nl : x1, ...full }, () => false);
    for (const [bx, dir] of both ? ([[x0 + nl, -1], [x1 - nl, 1]] as const) : ([[x0 + nl, -1]] as const)) {
      for (let i = 0; i + 1 < S.nose.length; i++) {
        const [da, wa, ta, ba] = S.nose[i], [dc, wc, tc, bc] = S.nose[i + 1];
        strip({ x: bx + dir * da, w: wa, t: ta, b: ba }, { x: bx + dir * dc, w: wc, t: tc, b: bc }, (r) => i === S.screen && r >= 4);
      }
      // the tip: a round cap over the coupler on the first train
      const [dt, wt, tt, bt] = S.nose[S.nose.length - 1];
      const ring = [...ringAt(bx + dir * dt, wt, tt, bt, 1), ...ringAt(bx + dir * dt, wt, tt, bt, -1).reverse()];
      const c: Pt = [bx + dir * (dt + 0.18), y0 + H * ((tt + bt) / 2), 0];
      for (let i = 0; i < ring.length; i++) put(S.tip).push(...c, ...ring[i], ...ring[(i + 1) % ring.length]);
    }
    for (const [col, pos] of bags) soup(b, pos, col, { glow: false });
    // windows, doors, the gaps between cars, the bogies
    const win: Bx[] = [], door: Bx[] = [], dark: Bx[] = [];
    const zs = HW * 1.0;
    for (let c = 0; c < cars; c++) {
      const a = x0 + c * 25 + (c === 0 ? nl + 0.8 : 0.9), z = x0 + (c + 1) * 25 - (c === cars - 1 && both ? nl + 0.8 : 0.9);
      const n = Math.floor((z - a - 2.4) / 1.9);
      for (const s of [1, -1]) {
        for (let i = 0; i < n; i++) win.push([a + 1.9 + i * 1.9 + 0.3, y0 + H * 0.45, s * (zs - 0.02), 1.4, H * 0.17, 0.07]);
        door.push([a + 0.5, y0 + H * 0.1, s * (zs - 0.01), 0.75, H * 0.62, 0.05], [z - 0.5, y0 + H * 0.1, s * (zs - 0.01), 0.75, H * 0.62, 0.05]);
        if (c) dark.push([x0 + c * 25, y0, s * (zs - 0.05), 0.4, H * 0.8, 0.12]);
      }
      if (c) dark.push([x0 + c * 25, y0 + H * 0.97, 0, 0.4, 0.12, 2.0]);
      for (const e of [3.2 + (c === 0 ? 3 : 0), 25 - 3.2 - (c === cars - 1 ? 3 : 0)]) dark.push([x0 + c * 25 + e, 0, 0, 3.4, 0.5, 2.6]);
    }
    boxes(b, win, P.windowDark);
    boxes(b, door, tint(P.shinkansenWhite, -0.1));
    boxes(b, dark, P.black);
    // current collectors on the roof
    for (const x of [x0 + 27, x0 + 52]) {
      boxes(b, [[x, y0 + H, 0, 1.6, 0.3, 1.3]], P.concreteWhite);
      b.beam([x - 0.5, y0 + H + 0.3, 0], [x + 0.4, 4.6, 0], 0.7, 0.05, P.steel);
      b.beam([x + 0.4, 4.6, 0], [x, 5.0, 0], 1.6, 0.05, P.steel);
    }
  });
}
