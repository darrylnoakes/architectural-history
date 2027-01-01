import * as THREE from 'three';
import { P, facingAngle, tint, type Builder, type Facing, type Vec3 } from '@ah/kit';

/* Small helpers for the school lineage: cheap flat openings, walls, and what stands about in a school yard. */

export type Side = '+z' | '-z' | '+x' | '-x';
/** [x, y, w, h] in a wall's own frame: x the middle, y the bottom. */
export type Rect = [number, number, number, number];
type Pt = [number, number];

export const Q = { jitter: false as const };
/** The dark of an open doorway in shade: not a window colour, which would light up as one sheet. */
export const SHADE = 0x54463b;

/** A box given by its limits: x0 to x1, y0 to y1, z0 to z1. */
export function bx(b: Builder, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, color: number, o: { jitter?: boolean; glow?: boolean } = {}) {
  b.box(x1 - x0, y1 - y0, z1 - z0, color, { at: [(x0 + x1) / 2, y0, (z0 + z1) / 2], ...o });
}

/** The same, and walkers cannot pass through it. */
export function solid(b: Builder, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, color: number) {
  bx(b, x0, x1, y0, y1, z0, z1, color);
  b.collider(x1 - x0, z1 - z0, { at: [(x0 + x1) / 2, 0, (z0 + z1) / 2] });
}

function mesh(b: Builder, pos: number[], color: number, at: Vec3, facing: Facing, o: { mat?: 'matte' | 'glass'; glow?: boolean } = {}) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  b.add(g, color, { at, jitter: false, ...o }, facingAngle(facing));
}

/** Flat rectangles on one wall plane as a single piece, two triangles each, standing `off` proud of it. */
export function flats(b: Builder, rects: Rect[], color: number, at: Vec3, facing: Facing, off = 0.03, o: { mat?: 'matte' | 'glass'; glow?: boolean } = {}) {
  if (!rects.length) return;
  const p: number[] = [];
  for (const [x, y, w, h] of rects) {
    const x0 = x - w / 2, x1 = x + w / 2;
    p.push(x0, y, off, x1, y, off, x1, y + h, off, x0, y, off, x1, y + h, off, x0, y + h, off);
  }
  mesh(b, p, color, at, facing, o);
}

export type Head = 'round' | 'pointed';

/** Flat arched shapes on one wall plane as a single piece, eight triangles each: doors and windows behind an arcade. */
export function arches(b: Builder, rects: Rect[], head: Head, color: number, at: Vec3, facing: Facing, off = 0.03, o: { glow?: boolean } = {}) {
  const p: number[] = [];
  for (const [x, y, w, h] of rects) {
    const a = w / 2;
    const rise = head === 'round' ? a : w * 0.62;
    const hs = h - rise;
    const half: Pt[] = head === 'round'
      ? [[-a, hs], [-a * 0.81, hs + a * 0.59], [-a * 0.31, hs + a * 0.95]]
      : [[-a, hs], [-a * 0.8, hs + rise * 0.48], [-a * 0.42, hs + rise * 0.82]];
    const out: Pt[] = [[-a, 0], ...half, [0, h], ...half.map(([u, v]): Pt => [-u, v]).reverse(), [a, 0]];
    for (let i = 1; i < out.length - 1; i++) {
      // a fan from the left foot, wound to face outward
      p.push(x + out[0][0], y + out[0][1], off, x + out[i + 1][0], y + out[i + 1][1], off, x + out[i][0], y + out[i][1], off);
    }
  }
  if (p.length) mesh(b, p, color, at, facing, o);
}

/** Level rectangles as one piece: paving, roof floors. Each is [x0, x1, z0, z1] at height y. */
export function floors(b: Builder, rects: [number, number, number, number][], y: number, color: number) {
  const p: number[] = [];
  for (const [x0, x1, z0, z1] of rects) p.push(x0, y, z1, x1, y, z1, x1, y, z0, x0, y, z1, x1, y, z0, x0, y, z0);
  mesh(b, p, color, [0, 0, 0], '+z');
}

/** A straight wall along one axis with a coping, solid to walkers. */
export function wall(b: Builder, x0: number, z0: number, x1: number, z1: number, h: number, t: number, color: number, cap?: number, y = 0) {
  const w = Math.abs(x1 - x0) || t, d = Math.abs(z1 - z0) || t;
  const at: Vec3 = [(x0 + x1) / 2, y, (z0 + z1) / 2];
  b.box(w, h, d, color, { at });
  if (cap !== undefined) b.box(w + 0.12, 0.12, d + 0.12, cap, { at: [at[0], y + h, at[2]] });
  if (y === 0) b.collider(w, d, { at });
}

/** A parapet round the edge of a flat roof, inside the given limits. */
export function parapet(b: Builder, x0: number, x1: number, z0: number, z1: number, y: number, h: number, color: number, t = 0.25) {
  bx(b, x0, x1, y, y + h, z1 - t, z1, color);
  bx(b, x0, x1, y, y + h, z0, z0 + t, color);
  bx(b, x0, x0 + t, y, y + h, z0 + t, z1 - t, color);
  bx(b, x1 - t, x1, y, y + h, z0 + t, z1 - t, color);
}

/** An open flight of steps in one piece, climbing h over `run` from `at` towards `dir`. */
export function flight(b: Builder, at: Vec3, dir: Side, w: number, h: number, run: number, color: number, n = Math.max(3, Math.round(h / 0.2))) {
  const pts: Pt[] = [[0, 0]];
  for (let i = 0; i < n; i++) pts.push([(run * i) / n, (h * (i + 1)) / n], [(run * (i + 1)) / n, (h * (i + 1)) / n]);
  pts.push([run, 0]);
  b.extrude(pts, w, color, { at, rotY: { '+x': 0, '-z': Math.PI / 2, '-x': Math.PI, '+z': -Math.PI / 2 }[dir] });
}

/** A small oil lamp on a bracket or in a niche, with its pool of light on the floor below. */
export function oilLamp(b: Builder, at: Vec3, r = 2.6, floor = 0) {
  return b.loose(() => {
    b.cyl(0.1, 0.05, P.terracotta, { at, segs: 6 });
    b.cone(0.05, 0.14, P.windowLit, { at: [at[0], at[1] + 0.05, at[2]], segs: 5, jitter: false });
    b.light([at[0], floor, at[2]], r, 0xffa850);
  });
}

/** A tube light on a wall: cold white, from the 1960s. */
export function tubeLight(b: Builder, at: Vec3, alongX = true, r = 4, floor = 0) {
  b.box(alongX ? 1.1 : 0.08, 0.06, alongX ? 0.08 : 1.1, 0xe4eef4, { at, jitter: false, glow: true });
  b.light([at[0], floor, at[2]], r, 0xcfe2f0);
}

/** Flat bands of cloth on a pole. `bands` from the top down; one colour for a plain school flag. */
export function flag(b: Builder, at: Vec3, h: number, bands: number[], o: { pole?: number; w?: number } = {}) {
  const w = o.w ?? 1.7, H = w * 0.66, k = H / bands.length;
  b.cyl(0.08, h, o.pole ?? P.aluminium, { at, rTop: 0.045, segs: 6, ...Q });
  b.loose(() => bands.forEach((c, i) => b.box(w, k, 0.03, c, { at: [at[0] + w / 2 + 0.05, at[1] + h - 0.12 - k * (i + 1), at[2]], ...Q })));
}

/** A row of parked bicycles along local X, wheels toward local +Z: thin plates and two bars each. */
export function bicycles(b: Builder, n: number, at: Vec3, rotY = 0, pitch = 0.55) {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      for (let i = 0; i < n; i++) {
        const x = (i - (n - 1) / 2) * pitch;
        for (const z of [-0.52, 0.52]) b.cyl(0.33, 0.03, 0x55534e, { at: [x - 0.015, 0.33, z], rot: [0, 0, -Math.PI / 2], segs: 8, ...Q });
        b.beam([x, 0.36, -0.5], [x, 0.86, -0.12], 0.04, 0.04, P.black, Q);
        b.beam([x, 0.82, -0.12], [x, 0.9, 0.42], 0.04, 0.04, P.black, Q);
        b.beam([x - 0.24, 0.98, 0.4], [x + 0.24, 0.98, 0.4], 0.04, 0.04, P.steel, Q);
        b.box(0.14, 0.07, 0.24, P.bark, { at: [x, 0.92, -0.2], ...Q });
      }
    });
  });
}

/** A lean-to of posts and sheet along local X, high at the back (-Z). */
export function openShed(b: Builder, w: number, d: number, h: number, at: Vec3, rotY: number, roof: number, post: number) {
  b.group({ at, rotY }, () => {
    const n = Math.max(2, Math.round(w / 3.2) + 1);
    for (let i = 0; i < n; i++) {
      const x = -w / 2 + 0.1 + ((w - 0.2) * i) / (n - 1);
      b.box(0.12, h + 0.45, 0.12, post, { at: [x, 0, -d / 2 + 0.1] });
      b.box(0.12, h, 0.12, post, { at: [x, 0, d / 2 - 0.1] });
    }
    b.beam([0, h + 0.53, -d / 2 - 0.25], [0, h - 0.02, d / 2 + 0.3], w + 0.4, 0.07, roof);
  });
}

/** A coach or college bus, about 9 m long, nose toward local +Z, unlit and unlettered. */
export function bus(b: Builder, at: Vec3, rotY: number, color: number, stripe: number) {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      b.box(2.4, 2.35, 9, color, { at: [0, 0.55, 0] });
      b.box(2.1, 0.12, 8.4, tint(color, 0.04), { at: [0, 2.9, 0] });
      for (const f of ['+x', '-x'] as const) {
        const at2: Vec3 = [f === '+x' ? 1.2 : -1.2, 0, 0];
        flats(b, [-3.4, -2.05, -0.7, 0.65, 2.0].map((x): Rect => [x, 1.75, 1.2, 0.8]), P.windowDark, at2, f, 0.02, { glow: false });
        flats(b, [[0, 1.15, 9, 0.28]], stripe, at2, f, 0.02);
      }
      flats(b, [[0, 1.5, 2.1, 1.1]], P.windowDark, [0, 0, 4.5], '+z', 0.02, { glow: false });
      flats(b, [[0, 1.75, 1.9, 0.8]], P.windowDark, [0, 0, -4.5], '-z', 0.02, { glow: false });
      for (const z of [-2.8, 2.9]) b.sym((s) => b.log(0.48, 0.3, 0x1d1d1f, { at: [s * 1.02, 0, z], segs: 8, ...Q }));
    });
  });
}

/**
 * A plain run of n arched openings through a wall `len` × h × t, standing on `at` and facing `facing`, in one
 * piece: about 34 triangles a bay, half of what the kit's `arcade` costs, for walls seen many times over.
 */
export function plainArcade(
  b: Builder, len: number, h: number, n: number, color: number,
  o: { at: Vec3; facing?: Facing; t: number; open: number; openH: number; head: Head | 'segmental' | 'cusped'; sill?: number },
) {
  const a = o.open / 2, sill = o.sill ?? 0;
  const rise = o.head === 'round' ? a : o.head === 'pointed' ? o.open * 0.62 : o.head === 'cusped' ? o.open * 0.56 : o.open * 0.2;
  const hs = o.openH - rise;
  const half: Pt[] = o.head === 'round'
    ? [[-a, hs], [-a * 0.92, hs + a * 0.38], [-a * 0.71, hs + a * 0.71], [-a * 0.38, hs + a * 0.92]]
    : o.head === 'pointed'
      ? [[-a, hs], [-a * 0.8, hs + rise * 0.48], [-a * 0.42, hs + rise * 0.82]]
      : o.head === 'cusped'
        ? [[-a, hs], [-a * 1.0, hs + rise * 0.24], [-a * 0.8, hs + rise * 0.4], [-a * 0.8, hs + rise * 0.66], [-a * 0.48, hs + rise * 0.7], [-a * 0.36, hs + rise * 0.92]]
        : [[-a, hs], [-a * 0.55, hs + rise * 0.72]];
  const head: Pt[] = [...half, [0, o.openH], ...half.map(([u, v]): Pt => [-u, v]).reverse()];
  const mid = (i: number) => (i - (n - 1) / 2) * (len / n);
  const L = len / 2;
  if (sill > 0) {
    const holes = Array.from({ length: n }, (_, i): Pt[] => [[mid(i) - a, sill], ...head.map(([u, v]): Pt => [mid(i) + u, v]), [mid(i) + a, sill]]);
    b.extrude([[-L, 0], [L, 0], [L, h], [-L, h]], o.t, color, { at: o.at, rotY: facingAngle(o.facing), holes });
    return;
  }
  const pts: Pt[] = [[-L, 0]];
  for (let i = 0; i < n; i++) pts.push([mid(i) - a, 0], ...head.map(([u, v]): Pt => [mid(i) + u, v]), [mid(i) + a, 0]);
  pts.push([L, 0], [L, h], [-L, h]);
  b.extrude(pts, o.t, color, { at: o.at, rotY: facingAngle(o.facing) });
}

/**
 * Carved flowers in low relief on one wall plane, as a single piece: each is an eight-pointed rosette
 * [x, y of its middle, radius], eight triangles, folded so that it catches the light.
 */
export function rosettes(b: Builder, list: [number, number, number][], color: number, at: Vec3, facing: Facing, off = 0.03, relief = 0.06) {
  const p: number[] = [];
  for (const [x, y, r] of list) {
    for (let k = 0; k < 8; k++) {
      const u = (i: number): [number, number, number] => {
        const a = (i * Math.PI) / 4, q = i % 2 ? r * 0.8 : r;
        return [x + Math.cos(a) * q, y + Math.sin(a) * q, off + (i % 2 ? 0 : relief * 0.3)];
      };
      p.push(x, y, off + relief, ...u(k), ...u((k + 1) % 8));
    }
  }
  if (p.length) mesh(b, p, color, at, facing);
}

/** A piece of old sculpture on a plinth, as a plain block: `kind` 0 a tall slab, 1 a seated mass, 2 a broken pillar. */
export function sculptureBlock(b: Builder, at: Vec3, rotY: number, kind: 0 | 1 | 2, stone: number, plinth?: number) {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      const y = plinth ? 0.55 : 0;
      if (plinth) b.box(0.85, 0.55, 0.65, plinth, Q);
      if (kind === 0) b.extrude([[-0.32, 0], [0.32, 0], [0.32, 1.0], [0.2, 1.25], [-0.2, 1.25], [-0.32, 1.0]], 0.24, stone, { at: [0, y, 0] });
      else if (kind === 1) {
        b.box(0.75, 0.3, 0.45, stone, { at: [0, y, 0] });
        b.box(0.44, 0.5, 0.3, stone, { at: [0, y + 0.3, -0.04] });
      } else {
        b.box(0.36, 0.3, 0.36, stone, { at: [0, y, 0] });
        b.cyl(0.17, 0.85, stone, { at: [0, y + 0.3, 0], segs: 8 });
      }
    });
  });
}

/**
 * A row of leaf-shaped merlons cut from a thin sheet, `len` long and facing `facing`, on `at`: five triangles
 * each and no thickness, for parapets high up. (The kit's `kangura` is the solid one, at four times the cost.)
 */
export function crest(b: Builder, len: number, h: number, color: number, at: Vec3, facing: Facing, spacing = h * 1.05) {
  const n = Math.max(1, Math.round(len / spacing)), k = len / n, a = k * 0.44;
  const p: number[] = [];
  for (let i = 0; i < n; i++) {
    const x = (i - (n - 1) / 2) * k;
    const q: Pt[] = [[-a, 0], [a, 0], [a, h * 0.5], [a * 0.55, h * 0.8], [0, h], [-a * 0.55, h * 0.8], [-a, h * 0.5]];
    for (let j = 1; j < q.length - 1; j++) p.push(x + q[0][0], q[0][1], 0, x + q[j][0], q[j][1], 0, x + q[j + 1][0], q[j + 1][1], 0);
  }
  mesh(b, p, color, at, facing);
}

/** The same all round the top of a box w × d, a little inside its faces; `only` for some of the sides. */
export function crestRound(b: Builder, w: number, d: number, h: number, color: number, at: Vec3, o: { spacing?: number; only?: Side[] } = {}) {
  for (const s of o.only ?? (['+z', '-z', '+x', '-x'] as Side[])) {
    const alongX = s === '+z' || s === '-z', k = s === '+z' || s === '+x' ? 1 : -1;
    crest(b, alongX ? w : d, h, color, [at[0] + (alongX ? 0 : k * (w / 2 - 0.08)), at[1], at[2] + (alongX ? k * (d / 2 - 0.08) : 0)], s, o.spacing);
  }
}

/** A small roof kiosk, w across and h to the top of its dome: posts, a sloping eave, a bulb dome and a spike. About 170 triangles. */
export function kiosk(b: Builder, w: number, h: number, color: number, dome: number, at: Vec3, sides: 4 | 8 = 4) {
  b.group({ at }, () => {
    const r = w / 2, post = h * 0.46;
    b.box(w, h * 0.06, w, color, Q);
    if (sides === 4) for (const x of [-1, 1]) for (const z of [-1, 1]) b.box(w * 0.12, post, w * 0.12, color, { at: [x * (r - w * 0.09), h * 0.06, z * (r - w * 0.09)], ...Q });
    else for (let i = 0; i < 8; i++) {
      const t = ((i + 0.5) * Math.PI) / 4;
      b.box(w * 0.09, post, w * 0.09, color, { at: [Math.sin(t) * r * 0.9, h * 0.06, Math.cos(t) * r * 0.9], ...Q });
    }
    const k = sides === 4 ? Math.SQRT2 : 1.06;
    b.cyl(r * 1.4 * k, h * 0.09, color, { at: [0, h * 0.5, 0], rTop: r * 0.9 * k, segs: sides, rotY: Math.PI / sides, ...Q });
    b.lathe([[r * 0.78, 0], [r * 0.93, h * 0.11], [r * 0.84, h * 0.23], [r * 0.46, h * 0.35], [r * 0.06, h * 0.42], [r * 0.09, h * 0.47], [0, h * 0.58]], dome, { at: [0, h * 0.58, 0], segs: 8, ...Q });
  });
}
