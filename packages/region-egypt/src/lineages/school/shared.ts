import * as THREE from 'three';
import { P, facingAngle, saqiya, type Builder, type Facing, type Vec3 } from '@ah/kit';

/*
 * Helpers of the school lineage: walls set out by their limits and pierced with openings, shells of
 * vaults and domes that can be cut open, cheap flat windows, and what stands about in the yards.
 * Everything here takes the building's own coordinates, so the colliders fall where the walls are.
 */

export type Side = '+z' | '-z' | '+x' | '-x';
/** [x, y, w, h] in a wall's own frame: x the middle, y the bottom. */
export type Rect = [number, number, number, number];
type Pt = [number, number];
export const Q = { jitter: false as const };

/** The dark of an open doorway in shade: not a window colour, which would light up. */
export const SHADE = 0x54463b;

/** A box given by its limits. */
export function bx(b: Builder, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, color: number, o: { jitter?: boolean; glow?: boolean } = {}) {
  b.box(x1 - x0, y1 - y0, z1 - z0, color, { at: [(x0 + x1) / 2, y0, (z0 + z1) / 2], ...o });
}

/** Tell walkers a rectangle is solid. */
export function solid(b: Builder, x0: number, x1: number, z0: number, z1: number) {
  b.collider(x1 - x0, z1 - z0, { at: [(x0 + x1) / 2, 0, (z0 + z1) / 2] });
}

function mesh(b: Builder, pos: number[], color: number, at: Vec3 = [0, 0, 0], rotY = 0, o: { mat?: 'matte' | 'glass'; glow?: boolean } = {}) {
  if (!pos.length) return;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  b.add(g, color, { at, ...Q, ...o }, rotY);
}

/** Flat rectangles on one wall plane as a single piece, two triangles each, `off` proud of it. */
export function flats(b: Builder, rects: Rect[], color: number, at: Vec3, facing: Facing, off = 0.03, o: { mat?: 'matte' | 'glass'; glow?: boolean } = {}) {
  const p: number[] = [];
  for (const [x, y, w, h] of rects) {
    const x0 = x - w / 2, x1 = x + w / 2;
    p.push(x0, y, off, x1, y, off, x1, y + h, off, x0, y, off, x1, y + h, off, x0, y + h, off);
  }
  mesh(b, p, color, at, facingAngle(facing), o);
}

export type Head = 'round' | 'pointed' | 'segmental';
/** Flat arched shapes on one wall plane as a single piece, seven or so triangles each. */
export function arches(b: Builder, rects: Rect[], head: Head, color: number, at: Vec3, facing: Facing, off = 0.03, o: { glow?: boolean } = {}) {
  const p: number[] = [];
  for (const [x, y, w, h] of rects) {
    const a = w / 2, rise = head === 'round' ? a : head === 'pointed' ? w * 0.8 : w * 0.16, hs = h - rise;
    const half: Pt[] = head === 'pointed' ? [[-a, hs], [-a * 0.8, hs + rise * 0.48], [-a * 0.42, hs + rise * 0.82]] : [[-a, hs], [-a * 0.81, hs + rise * 0.59], [-a * 0.31, hs + rise * 0.95]];
    const out: Pt[] = [[-a, 0], [a, 0], ...half.map(([u, v]): Pt => [-u, v]), [0, h], ...half.slice().reverse()];
    for (let i = 1; i < out.length - 1; i++) for (const k of [0, i, i + 1]) p.push(x + out[k][0], y + out[k][1], off);
  }
  mesh(b, p, color, at, facingAngle(facing), o);
}

/** Level rectangles as one piece: paving, beds, roof floors. Each is [x0, x1, z0, z1] at height y. */
export function floors(b: Builder, rects: [number, number, number, number][], y: number, color: number, o: { mat?: 'matte' | 'glass' } = {}) {
  const p: number[] = [];
  for (const [x0, x1, z0, z1] of rects) p.push(x0, y, z1, x1, y, z1, x1, y, z0, x0, y, z1, x1, y, z0, x0, y, z0);
  mesh(b, p, color, [0, 0, 0], 0, o);
}

/** An opening in a wall: its middle along the wall's axis, its width, its head and its foot above the wall's foot. */
export interface Hole { at: number; w: number; h: number; sill?: number }

/**
 * A straight wall along X or Z from a0 to a1, its middle on `c`, with square openings that go right
 * through. It stands at y0. Solid to walkers except where an opening reaches the ground.
 */
export function wall(b: Builder, axis: 'x' | 'z', c: number, a0: number, a1: number, y0: number, h: number, t: number, color: number, holes: Hole[] = [], o: { collide?: boolean } = {}) {
  const put = (p: number, q: number, lo: number, hi: number) => {
    if (q - p < 0.01 || hi - lo < 0.01) return;
    if (axis === 'x') bx(b, p, q, y0 + lo, y0 + hi, c - t / 2, c + t / 2, color, Q);
    else bx(b, c - t / 2, c + t / 2, y0 + lo, y0 + hi, p, q, color, Q);
  };
  const block = (p: number, q: number) => {
    if (o.collide === false || q - p < 0.05) return;
    if (axis === 'x') solid(b, p, q, c - t / 2, c + t / 2);
    else solid(b, c - t / 2, c + t / 2, p, q);
  };
  let from = a0, open = a0;
  for (const k of [...holes].sort((p, q) => p.at - q.at)) {
    const l = k.at - k.w / 2, r = k.at + k.w / 2, sill = k.sill ?? 0;
    put(from, l, 0, h);
    put(l, r, k.h, h);
    if (sill > 0) put(l, r, 0, sill);
    else { block(open, l); open = r; }
    from = r;
  }
  put(from, a1, 0, h);
  block(open, a1);
}

/** Half of an ellipse's points, from the left foot over the crown to the right one. */
const half = (a: number, r: number, n: number): Pt[] => Array.from({ length: n + 1 }, (_, i): Pt => [-Math.cos((i / n) * Math.PI) * a, Math.sin((i / n) * Math.PI) * r]);

/** The shell of a barrel vault along `axis` from a0 to a1, w over all, its crown r above y. */
export function barrel(b: Builder, axis: 'x' | 'z', c: number, a0: number, a1: number, y: number, w: number, r: number, color: number, o: { t?: number; n?: number; lid?: boolean } = {}) {
  const t = o.t ?? 0.3, n = o.n ?? 10, out = half(w / 2, r, n);
  const pts = o.lid ? out : [...out, ...half(w / 2 - t, r - t, n).reverse()];
  b.extrude(pts, a1 - a0, color, { at: axis === 'z' ? [c, y, (a0 + a1) / 2] : [(a0 + a1) / 2, y, c], rotY: axis === 'z' ? 0 : Math.PI / 2, ...Q });
}

/** Part of a dome's shell, from `start` over `sweep` (0 is +Z, a quarter turn is +X), its crown r * k above y. `eye` leaves a round opening. */
export function shell(b: Builder, at: Vec3, r: number, k: number, color: number, o: { start?: number; sweep?: number; segs?: number; eye?: number } = {}) {
  const e = o.eye ? Math.acos(o.eye / r) : Math.PI / 2;
  const prof = Array.from({ length: 6 }, (_, i): Pt => [Math.cos((i / 5) * e) * r, Math.sin((i / 5) * e) * r * k]);
  b.lathe(prof, color, { at, segs: o.segs ?? 14, start: o.start ?? 0, sweep: o.sweep ?? Math.PI * 2, ...Q });
}

/** Small round glasses set in the shell of a dome, in rings, as one piece: six triangles each. */
export function bullseyes(b: Builder, at: Vec3, r: number, k: number, rings: [number, number][], color: number, o: { start?: number; sweep?: number; size?: number; glow?: boolean } = {}) {
  const p: number[] = [], s0 = o.start ?? 0, sw = o.sweep ?? Math.PI * 2, s = o.size ?? 0.17;
  for (const [el, n] of rings) for (let i = 0; i < n; i++) {
    const a = s0 + ((i + 0.5) / n) * sw;
    const N = new THREE.Vector3(Math.sin(a) * Math.cos(el), Math.sin(el) / k, Math.cos(a) * Math.cos(el)).normalize();
    const C = new THREE.Vector3(Math.sin(a) * Math.cos(el) * r, Math.sin(el) * r * k, Math.cos(a) * Math.cos(el) * r).addScaledVector(N, 0.09);
    const U = new THREE.Vector3(Math.cos(a), 0, -Math.sin(a)), V = N.clone().cross(U);
    for (let j = 0; j < 6; j++) {
      const v = (q: number) => C.clone().addScaledVector(U, Math.cos((q * Math.PI) / 3) * s).addScaledVector(V, Math.sin((q * Math.PI) / 3) * s);
      for (const w of [C, v(j), v(j + 1)]) p.push(w.x, w.y, w.z);
    }
  }
  mesh(b, p, color, at, 0, { glow: o.glow });
}

/** A parapet round the edge of a flat roof, inside the given limits. */
export function parapet(b: Builder, x0: number, x1: number, z0: number, z1: number, y: number, h: number, color: number, t = 0.25, skip: Side[] = []) {
  if (!skip.includes('+z')) bx(b, x0, x1, y, y + h, z1 - t, z1, color, Q);
  if (!skip.includes('-z')) bx(b, x0, x1, y, y + h, z0, z0 + t, color, Q);
  if (!skip.includes('-x')) bx(b, x0, x0 + t, y, y + h, z0 + t, z1 - t, color, Q);
  if (!skip.includes('+x')) bx(b, x1 - t, x1, y, y + h, z0 + t, z1 - t, color, Q);
}

/** An open flight of steps in one piece, climbing h over `run` from `at` towards `dir`. */
export function flight(b: Builder, at: Vec3, dir: Side, w: number, h: number, run: number, color: number, n = Math.max(3, Math.round(h / 0.2))) {
  const pts: Pt[] = [[0, 0]];
  for (let i = 0; i < n; i++) pts.push([(run * i) / n, (h * (i + 1)) / n], [(run * (i + 1)) / n, (h * (i + 1)) / n]);
  pts.push([run, 0]);
  b.extrude(pts, w, color, { at, rotY: { '+x': 0, '-z': Math.PI / 2, '-x': Math.PI, '+z': -Math.PI / 2 }[dir], ...Q });
}

/** A small oil lamp in a niche or on a bracket, with its pool of light on the floor below. */
export function oilLamp(b: Builder, at: Vec3, r = 2.6, floor = 0) {
  return b.loose(() => {
    b.cyl(0.1, 0.05, P.terracotta, { at, segs: 6, ...Q });
    b.cone(0.06, 0.15, P.windowLit, { at: [at[0], at[1] + 0.05, at[2]], segs: 5, ...Q });
    b.light([at[0], floor, at[2]], r, 0xffa850);
  });
}

/** A tube light on a wall or ceiling: cold white, from the 1960s. */
export function tubeLight(b: Builder, at: Vec3, alongX = true, r = 4, floor = 0) {
  b.box(alongX ? 1.1 : 0.08, 0.06, alongX ? 0.08 : 1.1, 0xe4eef4, { at, glow: true, ...Q });
  b.light([at[0], floor, at[2]], r, 0xcfe2f0);
}

/** Bands of cloth on a pole, from the top down. */
export function flag(b: Builder, at: Vec3, h: number, bands: number[], w = 1.7) {
  return b.loose(() => {
    const k = (w * 0.66) / bands.length;
    b.cyl(0.08, h, P.aluminium, { at, rTop: 0.045, segs: 6, ...Q });
    bands.forEach((c, i) => b.box(w, k, 0.03, c, { at: [at[0] + w / 2 + 0.05, at[1] + h - 0.12 - k * (i + 1), at[2]], ...Q }));
  });
}

/** A heap: fuel, dung, ash, brushwood. */
export function heap(b: Builder, at: Vec3, r: number, h: number, color: number) {
  return b.loose(() => {
    b.lathe([[r, 0], [r * 0.82, h * 0.42], [r * 0.4, h * 0.85], [0, h]], color, { at, segs: 7, ...Q });
  });
}

/** The well of the bath plot, turned by an ox: the same pit, on the same spot, in the Roman and the medieval bath. */
export function bathWell(b: Builder) {
  saqiya(b, [-11.2, 0, -13.2], Math.PI / 2, { brick: P.romanBrickEgypt });
  solid(b, -6.8, -5, -14.9, -11.5);
}

/** A plain column of any classical kind seen from a little way off: base, tapering shaft, spreading capital, 70 triangles. */
export function post(b: Builder, r: number, h: number, at: Vec3, color: number, cap = color) {
  b.box(r * 2.9, r * 0.9, r * 2.9, cap, { at, ...Q });
  b.cyl(r, h - r * 3.2, color, { at: [at[0], at[1] + r * 0.9, at[2]], rTop: r * 0.84, segs: 8, ...Q });
  b.cyl(r * 0.88, r * 1.5, cap, { at: [at[0], at[1] + h - r * 2.3, at[2]], rTop: r * 1.35, segs: 8, ...Q });
  b.box(r * 2.9, r * 0.8, r * 2.9, cap, { at: [at[0], at[1] + h - r * 0.8, at[2]], ...Q });
}

/** A basin with a kerb, full of water. */
export function pool(b: Builder, x0: number, x1: number, z0: number, z1: number, y: number, h: number, kerb: number, t = 0.28) {
  bx(b, x0, x1, y, y + h, z1 - t, z1, kerb, Q);
  bx(b, x0, x1, y, y + h, z0, z0 + t, kerb, Q);
  bx(b, x0, x0 + t, y, y + h, z0 + t, z1 - t, kerb, Q);
  bx(b, x1 - t, x1, y, y + h, z0 + t, z1 - t, kerb, Q);
  floors(b, [[x0 + t, x1 - t, z0 + t, z1 - t]], y + h - 0.14, P.water, { mat: 'glass' });
}

/** Windows on one wall plane, two or three flat pieces for all of them: a surround, the panes, glazing bars, a sill, open shutters. */
export function windows(b: Builder, rects: Rect[], at: Vec3, facing: Facing, o: { frame: number; head?: Head; edge?: number; bars?: boolean; sill?: number; shutter?: number; off?: number }) {
  const e = o.edge ?? 0.12, z = o.off ?? 0.02;
  const outer = rects.map(([x, y, w, h]): Rect => [x, y - e, w + e * 2, h + e * 2]);
  if (o.head) {
    arches(b, outer, o.head, o.frame, at, facing, z);
    arches(b, rects, o.head, P.windowDark, at, facing, z + 0.02);
  } else {
    flats(b, outer, o.frame, at, facing, z);
    flats(b, rects, P.windowDark, at, facing, z + 0.02);
  }
  if (o.bars) flats(b, rects.flatMap(([x, y, w, h]): Rect[] => [[x, y, 0.06, h * 0.96], [x, y + h * 0.6, w, 0.06]]), o.frame, at, facing, z + 0.035);
  if (o.shutter !== undefined) flats(b, rects.flatMap(([x, y, w, h]): Rect[] => [-1, 1].map((s): Rect => [x + s * (w * 0.75 + e), y, w * 0.48, h * 0.94])), o.shutter, at, facing, z + 0.03);
  if (o.sill !== undefined) {
    const p: Rect[] = rects.map(([x, y, w]) => [x, y - e - 0.12, w + 0.36, 0.14]);
    flats(b, p, o.sill, at, facing, z + 0.06);
  }
}

/** A eucalyptus: a tall pale stem, often forked, with loose hanging heads of grey-green. */
export function gum(b: Builder, h: number, at: Vec3, turn = 0) {
  return b.lasting(() => {
    b.group({ at, rotY: turn }, () => {
      const bark = 0xcdbfa8, leaf = 0x7f9474;
      b.cyl(h * 0.022, h * 0.62, bark, { rTop: h * 0.013, segs: 6, ...Q });
      b.beam([0, h * 0.42, 0], [h * 0.14, h * 0.7, h * 0.03], h * 0.018, h * 0.018, bark, Q);
      b.beam([0, h * 0.55, 0], [-h * 0.1, h * 0.78, -h * 0.04], h * 0.018, h * 0.018, bark, Q);
      for (const [x, y, z, r] of [[0.15, 0.74, 0.03, 0.13], [-0.1, 0.82, -0.05, 0.14], [0.03, 0.92, 0.02, 0.12], [-0.02, 0.66, 0.1, 0.09]])
        b.blob(h * r, leaf, { at: [h * x, h * y, h * z], stretch: [1, 1.15, 1], detail: 0 });
    });
  });
}
