import * as THREE from 'three';
import { P, facingAngle, mulberry32, tint, type Builder, type Vec3 } from '@ah/kit';

/*
 * Helpers for the town house. The plot is 12 × 16 (x from -6 to 6, z from -8 to 8), the lane along the
 * front (+Z). From the Classical house on, neighbours may stand against both sides: side walls are blank
 * and stop at x 5.6 or less, so that a tiled eave stays inside the plot.
 *
 * This lineage stands on more plots than any other, so everything is drawn cheaply:
 *  - `room` and `yardWall`: mud brick on a stone footing, with a flat clay roof;
 *  - `herringbone` and `stoneSkin`: the stones of a wall, two triangles each, laid on a face through `onFace`;
 *  - `bentWall` and `thatch`: walls and roofs of the houses with round ends;
 *  - `block`: a storey that is solid when closed and a hollow shell when it is cut open;
 *  - `courtRoof`: the inward-sloping roof round a small court.
 *
 * What varies from house to house comes from `trait`, which depends on the plot's seed and a name and
 * not on the random stream, so a revision cannot disturb anything built before it.
 */

export const Q = { jitter: false as const };
/** The dark of a doorway or an unglazed opening: not a glazing colour, which would light up at night. */
export const SHADE = 0x3d342c;

export type Rect = [number, number, number, number];
export type Pt = [number, number];
export type Side = '+z' | '-z' | '+x' | '-x';

// ---------------------------------------------------------------- what the seed decides

/** A number from 0 to 1 fixed by the plot's seed and a name. */
export function trait(b: Builder, name: string): number {
  let h = 2166136261 ^ Math.imul(b.seed + 23, 40503);
  for (let i = 0; i < name.length; i++) h = Math.imul(h ^ name.charCodeAt(i), 16777619);
  return mulberry32(h >>> 0)();
}

/** One of a list, by the plot's seed; the main plot always has the first. */
export function oneOf<T>(b: Builder, name: string, items: readonly T[]): T {
  return b.variant === 0 ? items[0] : items[Math.min(items.length - 1, Math.floor(trait(b, name) * items.length))];
}

/** True on a share `p` of the plots; the main plot has what `hero` says. */
export function maybe(b: Builder, name: string, p: number, hero = true): boolean {
  return b.variant === 0 ? hero : trait(b, name) < p;
}

/** A length between lo and hi by the plot's seed; the main plot has `hero`. */
export function size(b: Builder, name: string, lo: number, hi: number, hero = (lo + hi) / 2): number {
  return b.variant === 0 ? hero : lo + (hi - lo) * trait(b, name);
}

/** Which way round the plan lies: multiply every x by it. */
export function hand(b: Builder): 1 | -1 {
  return maybe(b, 'hand', 0.5) ? 1 : -1;
}

// ---------------------------------------------------------------- triangles

/** A handful of triangles gathered into one piece. */
export class Mesh {
  pos: number[] = [];
  tri(p: Vec3, q: Vec3, r: Vec3): this {
    this.pos.push(...p, ...q, ...r);
    return this;
  }
  quad(p: Vec3, q: Vec3, r: Vec3, s: Vec3): this {
    return this.tri(p, q, r).tri(p, r, s);
  }
  add(b: Builder, color: number, o: { at?: Vec3; rotY?: number; jitter?: boolean; glow?: boolean } = {}): void {
    if (!this.pos.length) return;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.computeVertexNormals();
    b.add(g, color, { jitter: false, ...o });
  }
}

/** A box given by its limits, in either order along x: x0 to x1, y0 to y1, z0 to z1. */
export function bx(b: Builder, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, color: number, o: { jitter?: boolean; glow?: boolean } = Q): void {
  b.box(Math.abs(x1 - x0), y1 - y0, z1 - z0, color, { at: [(x0 + x1) / 2, y0, (z0 + z1) / 2], ...o });
}

/** Level flat rectangles as one piece (a yard, a mat): each is [x0, x1, z0, z1] at height y. */
export function floors(b: Builder, rects: Rect[], y: number, color: number): void {
  const m = new Mesh();
  for (const [xa, xb, z0, z1] of rects) {
    const x0 = Math.min(xa, xb), x1 = Math.max(xa, xb);
    m.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]);
  }
  m.add(b, color);
}

/** Paving of uneven slabs over a rectangle, two triangles a slab, on a floor of the joints' colour. */
export function paving(b: Builder, xa: number, xb: number, z0: number, z1: number, y: number, color: number, slab = 0.95): void {
  const x0 = Math.min(xa, xb), x1 = Math.max(xa, xb), rnd = mulberry32(Math.floor(Math.abs(x0 * 37 + z0 * 91)) + b.seed);
  floors(b, [[x0, x1, z0, z1]], y, tint(color, -0.1));
  const A = [new Mesh(), new Mesh()], rows = Math.max(1, Math.round((z1 - z0) / slab));
  for (let j = 0; j < rows; j++) {
    const za = z0 + ((z1 - z0) * j) / rows, zb = z0 + ((z1 - z0) * (j + 1)) / rows;
    for (let x = x0; x < x1 - 0.1; ) {
      let e = Math.min(x1, x + slab * (0.75 + rnd() * 0.8));
      if (x1 - e < 0.35) e = x1;
      A[rnd() < 0.5 ? 0 : 1].quad([x + 0.03, y + 0.015, zb - 0.03], [e - 0.03, y + 0.015, zb - 0.03], [e - 0.03, y + 0.015, za + 0.03], [x + 0.03, y + 0.015, za + 0.03]);
      x = e;
    }
  }
  A[0].add(b, color);
  A[1].add(b, tint(color, -0.035));
}

/** An uneven patch of trodden ground: `n` triangles. */
export function trodden(b: Builder, x: number, z: number, rx: number, rz: number, y: number, color: number, n = 12): void {
  const m = new Mesh(), p = (i: number): Vec3 => { const a = (i / n) * Math.PI * 2, k = 0.9 + 0.1 * Math.sin((i % n) * 2.7 + x); return [x + Math.sin(a) * rx * k, y, z + Math.cos(a) * rz * k]; };
  for (let i = 0; i < n; i++) m.tri([x, y, z], p(i), p(i + 1));
  m.add(b, color);
}

// ---------------------------------------------------------------- on a wall's face

/** Flat rectangles on a wall, two triangles each: [u, v, w, h], u the middle and v the bottom. Call inside `onFace`. */
export function flats(b: Builder, rects: Rect[], color: number, off = 0.05, o: { glow?: boolean } = {}): void {
  const m = new Mesh();
  for (const [u, v, w, h] of rects) m.quad([u - w / 2, v, off], [u + w / 2, v, off], [u + w / 2, v + h, off], [u - w / 2, v + h, off]);
  m.add(b, color, o);
}

/** The right-to-left outline of an arch head from (w/2, spring) over the crown to (-w/2, spring). */
function head(w: number, h: number, shape: 'round' | 'pointed', n = 6): Pt[] {
  const a = w / 2, r = Math.min(h * 0.9, shape === 'round' ? a : a * 1.25), y = h - r;
  return Array.from({ length: n + 1 }, (_, i): Pt => {
    const t = i / n;
    if (shape === 'round') return [Math.cos(t * Math.PI) * a, y + Math.sin(t * Math.PI) * r];
    const s = t <= 0.5 ? 1 : -1, k = t <= 0.5 ? t * 2 : (1 - t) * 2; // 0 at the springing, 1 at the point
    return [s * a * (1 - Math.pow(k, 1.55)), y + r * Math.sin((k * Math.PI) / 2) * (0.88 + 0.12 * k)];
  });
}

/** Flat arch-headed shapes on a wall: [u, v, w, h] with h to the crown. 8 triangles each. Call inside `onFace`. */
export function archFlats(b: Builder, rects: Rect[], color: number, shape: 'round' | 'pointed' = 'round', off = 0.05): void {
  const m = new Mesh();
  for (const [u, v, w, h] of rects) {
    const L: Pt[] = [[-w / 2, 0], [w / 2, 0], ...head(w, h, shape)];
    for (let i = 1; i + 1 < L.length; i++) m.tri([u + L[0][0], v + L[0][1], off], [u + L[i][0], v + L[i][1], off], [u + L[i + 1][0], v + L[i + 1][1], off]);
  }
  m.add(b, color);
}

/** The dressed stones round an arched opening, `bw` wide and standing `out` from the wall. About 60 triangles. Call inside `onFace`. */
export function archFrame(b: Builder, u: number, v: number, w: number, h: number, color: number, shape: 'round' | 'pointed' = 'round', bw = 0.2, out = 0.1): void {
  const I: Pt[] = [[w / 2, 0], ...head(w, h, shape), [-w / 2, 0]], O: Pt[] = [[w / 2 + bw, 0], ...head(w + bw * 2, h + bw, shape), [-w / 2 - bw, 0]];
  const A = [new Mesh(), new Mesh()], E = new Mesh(), p = (q: Pt, z: number): Vec3 => [u + q[0], v + q[1], z];
  for (let i = 0; i + 1 < I.length; i++) {
    A[i % 2].quad(p(O[i], out), p(O[i + 1], out), p(I[i + 1], out), p(I[i], out));
    E.quad(p(I[i], out), p(I[i + 1], out), p(I[i + 1], 0), p(I[i], 0));
    E.quad(p(O[i + 1], out), p(O[i], out), p(O[i], 0), p(O[i + 1], 0));
  }
  A[0].add(b, color);
  A[1].add(b, tint(color, -0.03));
  E.add(b, tint(color, -0.06));
}

/**
 * Field stones or coursed blocks laid on a face from u0 to u1 and v0 to v1, two triangles a stone. The wall
 * behind is the mortar. `rough` 0 is squared coursing, 1 rubble. Call inside `onFace`.
 */
export function stoneSkin(b: Builder, u0: number, u1: number, v0: number, v1: number, color: number, o: { stone?: number; course?: number; rough?: number; off?: number; key?: string } = {}): void {
  const { stone = 0.62, course = 0.36, rough = 1, off = 0.035 } = o;
  const rnd = mulberry32(Math.floor(trait(b, `stones ${o.key ?? ''}${u0.toFixed(1)}${v0.toFixed(1)}`) * 1e6) + 7);
  const A = [new Mesh(), new Mesh(), new Mesh()], n = Math.max(1, Math.round((v1 - v0) / course)), c = (v1 - v0) / n, g = 0.02 + rough * 0.015;
  for (let j = 0; j < n; j++) {
    const y = v0 + j * c;
    for (let u = u0; u < u1 - 0.05; ) {
      let e = Math.min(u1, u + stone * (0.6 + rnd() * 0.8));
      if (u1 - e < stone * 0.35) e = u1;
      const k = () => rnd() * 0.07 * rough;
      A[Math.floor(rnd() * 3)].quad([u + g + k(), y + g + k(), off], [e - g - k(), y + g + k(), off], [e - g - k(), y + c - g - k(), off], [u + g + k(), y + c - g - k(), off]);
      u = e;
    }
  }
  A[0].add(b, color);
  A[1].add(b, tint(color, 0.03));
  A[2].add(b, tint(color, -0.035));
}

/** The ends of the beams that carry a roof, in a row from u0 to u1 at height v: 10 triangles each. Call inside `onFace`. */
export function beamEnds(b: Builder, u0: number, u1: number, v: number, spacing = 0.8, out = 0.22, color: number = P.oak): void {
  const n = Math.max(2, Math.round(Math.abs(u1 - u0) / spacing) + 1), r = 0.075, L = new Mesh(), E = new Mesh();
  for (let i = 0; i < n; i++) {
    const u = u0 + ((u1 - u0) * i) / (n - 1), y = v + (i % 3) * 0.02;
    const c: Pt[] = [[u - r, y], [u, y - r], [u + r, y], [u, y + r]];
    for (let k = 0; k < 4; k++) { const [p, q] = [c[k], c[(k + 1) % 4]]; L.quad([p[0], p[1], -0.05], [q[0], q[1], -0.05], [q[0], q[1], out], [p[0], p[1], out]); }
    E.quad([c[0][0], c[0][1], out], [c[1][0], c[1][1], out], [c[2][0], c[2][1], out], [c[3][0], c[3][1], out]);
  }
  L.add(b, color);
  E.add(b, tint(color, 0.1));
}

/** A square-headed door: a plank leaf, or the dark of an open doorway, between jambs and under a lintel. Call inside `onFace`; (u, v) is the middle of its sill. */
export function door(b: Builder, u: number, v: number, w: number, h: number, o: { leaf?: number; jamb?: number; lintel?: number; jw?: number; out?: number } = {}): void {
  const { jamb = P.oak, jw = 0.14, out = 0.1 } = o;
  flats(b, [[u, v, w, h]], o.leaf ?? SHADE, 0.05);
  if (o.leaf !== undefined) flats(b, [[u - w / 6, v, 0.03, h], [u + w / 6, v, 0.03, h], [u, v + h * 0.22, w, 0.08], [u, v + h * 0.72, w, 0.08]], tint(o.leaf, -0.09), 0.065);
  for (const s of [1, -1]) bx(b, u + s * (w / 2 + jw / 2) - jw / 2, u + s * (w / 2 + jw / 2) + jw / 2, v, v + h, -0.12, out, jamb);
  bx(b, u - w / 2 - jw * 1.6, u + w / 2 + jw * 1.6, v + h, v + h + 0.18, -0.15, out + 0.03, o.lintel ?? jamb);
}

/** Small dark openings high in a wall, each in a flat frame: 4 triangles. Call inside `onFace`. */
export function holes(b: Builder, rects: Rect[], frame: number = P.oak, dark: number = SHADE): void {
  if (!rects.length) return;
  flats(b, rects.map(([u, v, w, h]): Rect => [u, v - 0.07, w + 0.16, h + 0.16]), frame, 0.045);
  flats(b, rects, dark, 0.06);
}

/**
 * Windows of the last two centuries, 18 triangles each: a pane with its bar in a light frame, and a pair of
 * louvred shutters folded back against the wall (or, for the indices in `shut`, closed over it). Call inside `onFace`.
 */
export function shuttered(b: Builder, rects: Rect[], shutter: number, frame: number, o: { shut?: number[]; pane?: number } = {}): void {
  const L: Rect[] = [], D: Rect[] = [], G: Rect[] = [], F: Rect[] = [], M: Rect[] = [];
  rects.forEach(([u, v, w, h], i) => {
    F.push([u, v - 0.1, w + 0.2, h + 0.2]);
    const shut = o.shut?.includes(i);
    if (!shut) { G.push([u, v, w, h]); M.push([u, v, 0.06, h]); }
    for (const s of [1, -1]) {
      const x = shut ? u + (s * w) / 4 : u + s * (w * 0.75 + 0.08), k = w / 2 - 0.02;
      L.push([x, v, k, h]);
      D.push([x, v + 0.1, k - 0.14, h * 0.4 - 0.06], [x, v + h * 0.5, k - 0.14, h * 0.5 - 0.1]);
    }
  });
  flats(b, F, frame, 0.03);
  flats(b, G, o.pane ?? P.windowDark, 0.045);
  flats(b, M, frame, 0.06);
  flats(b, L, shutter, 0.075);
  flats(b, D, tint(shutter, 0.045), 0.085);
}

/** A room as built by `room`. */
export interface Room {
  x0: number;
  x1: number;
  z0: number;
  z1: number;
  y0: number;
  /** Height of the walls, with the parapet. */
  h: number;
  lean: number;
  /** Height above the ground of the roof you can stand on. */
  roof: number;
}

export interface RoomOpts {
  /** The foot of the walls (default 0: the ground). */
  y0?: number;
  /** How far the walls lean in, in metres per metre (default 0.012). */
  lean?: number;
  /** How far the roof lies below the wall top (default 0.4). */
  parapet?: number;
  /** Leave the roof off and show the inside, down to a floor at this height. The outside does not change. */
  open?: number;
  /** Colour of the roof, or of the floor when open (default a little darker than the wall). */
  floor?: number;
  /** With `open`, leave out the floor too, over a hole dug in the ground. */
  bare?: boolean;
  /** Colour of the inside faces when open. */
  inside?: number;
  /** Height of the field-stone footing (default 0: none), and the colour of its stones. */
  foot?: number;
  stone?: number;
  /** Which faces show their stones, two triangles each: a list of sides (the footing alone), or with `all` the whole height. */
  show?: Side[];
  all?: boolean;
  /** Settings for the stones. */
  lay?: { stone?: number; course?: number; rough?: number };
  /** How uneven the wall top is (default 0.05 m either way), and how far it dips between the corners (default 0.04). */
  uneven?: number;
  dip?: number;
  /** Thickness of the wall at the top (default 0.32). */
  t?: number;
  /** A name, so that two rooms of one house differ. */
  key?: string;
}

/**
 * A room, a storey or a range with its flat roof: corners rubbed round, a slightly uneven top with a soft
 * edge, and the roof inside a low parapet. x may be given in either order. h is the height of the walls
 * with the parapet. 90 to 150 triangles, and two for each stone shown.
 */
export function room(b: Builder, xa: number, xb: number, z0: number, z1: number, h: number, color: number, o: RoomOpts = {}): Room {
  const x0 = Math.min(xa, xb), x1 = Math.max(xa, xb);
  const { y0 = 0, lean = 0.012, parapet = 0.4, uneven = 0.05, dip = 0.04, t = 0.32, foot = 0, stone = P.fieldStone } = o;
  const rnd = mulberry32(Math.floor(trait(b, `room ${o.key ?? ''}${z0.toFixed(1)}`) * 1e6) + 3);
  const c = 0.12; // the rubbed corner
  const line: { x: number; z: number; sx: number; sz: number; top: number }[] = [];
  const run = (ax: number, az: number, bxx: number, bz: number, sx: number, sz: number, ex: number, ez: number) => {
    const len = Math.hypot(bxx - ax, bz - az), n = Math.max(1, Math.round(len / 3.3));
    for (let i = 0; i <= n; i++) {
      const s = i / n, end = i === 0 || i === n, wob = end ? 0.5 : i % 2 ? -0.3 : 0.3;
      line.push({
        x: ax + (bxx - ax) * s, z: az + (bz - az) * s,
        sx: sx || (i === 0 ? -ex : i === n ? ex : 0), sz: sz || (i === 0 ? -ez : i === n ? ez : 0),
        top: h + (wob + (rnd() - 0.5) * 1.2) * uneven - dip * 4 * s * (1 - s),
      });
    }
  };
  run(x0 + c, z1, x1 - c, z1, 0, 1, 1, 0);
  run(x1, z1 - c, x1, z0 + c, 1, 0, 0, -1);
  run(x1 - c, z0, x0 + c, z0, 0, -1, -1, 0);
  run(x0, z0 + c, x0, z1 - c, -1, 0, 0, 1);
  const roof = y0 + h - parapet, level = o.open !== undefined ? o.open - y0 : h - parapet;
  const p = (i: number, y: number, inset: number): Vec3 => {
    const q = line[i % line.length];
    return [q.x - q.sx * inset, y0 + y, q.z - q.sz * inset];
  };
  const S = new Mesh(), W = new Mesh(), U = new Mesh(), I = new Mesh(), F = new Mesh();
  const mid: Vec3 = [(x0 + x1) / 2, y0 + level, (z0 + z1) / 2], e = 0.12, out = foot ? 0.03 : 0;
  for (let i = 0; i < line.length; i++) {
    const j = i + 1, a = line[i].top, d = line[j % line.length].top;
    if (foot) S.quad(p(i, 0, -out), p(j, 0, -out), p(j, foot, lean * foot), p(i, foot, lean * foot));
    W.quad(p(i, foot, lean * foot), p(j, foot, lean * foot), p(j, d - e, lean * (d - e)), p(i, a - e, lean * (a - e)));
    U.quad(p(i, a - e, lean * (a - e)), p(j, d - e, lean * (d - e)), p(j, d, lean * d + 0.07), p(i, a, lean * a + 0.07));
    U.quad(p(i, a, lean * a + 0.07), p(j, d, lean * d + 0.07), p(j, d - 0.03, lean * d + t), p(i, a - 0.03, lean * a + t));
    I.quad(p(i, a - 0.03, lean * a + t), p(j, d - 0.03, lean * d + t), p(j, level, lean * d + t), p(i, level, lean * a + t));
    F.tri(p(i, level, lean * a + t), p(j, level, lean * d + t), mid);
  }
  S.add(b, tint(stone, -0.09));
  W.add(b, color);
  U.add(b, tint(color, 0.035));
  I.add(b, o.open !== undefined ? (o.inside ?? tint(color, 0.02)) : tint(color, -0.045));
  if (!o.bare) F.add(b, o.floor ?? tint(color, -0.03));
  const k: Room = { x0, x1, z0, z1, y0, h, lean, roof };
  for (const side of o.show ?? [])
    onFace(b, k, side, (u) => {
      const wide = side === '+z' || side === '-z', a = wide ? u(x0) : u(z0), d = wide ? u(x1) : u(z1);
      const e = 0.06 + (o.all ? lean * h : 0);
      stoneSkin(b, Math.min(a, d) + e, Math.max(a, d) - e, 0.02, o.all ? h - 0.18 : foot, stone, { key: side + (o.key ?? ''), off: 0.04, ...o.lay });
    });
  return k;
}

/**
 * Work on one face of a room: inside `fn` x runs to the right as you look at the wall, y up it and z out
 * of it, and the frame leans with the wall. `u` turns a place on the plot (x for the front and back, z for
 * the sides) into the x of this frame.
 */
export function onFace(b: Builder, k: Room, side: Side, fn: (u: (w: number) => number) => void): void {
  const at: Vec3 = side === '+z' ? [0, k.y0, k.z1] : side === '-z' ? [0, k.y0, k.z0] : side === '+x' ? [k.x1, k.y0, 0] : [k.x0, k.y0, 0];
  b.group({ at, rotY: facingAngle(side), rot: [-k.lean, 0, 0] }, () => fn((w) => (side === '+z' || side === '-x' ? w : -w)));
}

/** Work on a plain vertical face through (x, z), as `onFace` does. */
export function onPlane(b: Builder, side: Side, at: number, fn: (u: (w: number) => number) => void, y0 = 0): void {
  onFace(b, { x0: at, x1: at, z0: at, z1: at, y0, h: 0, lean: 0, roof: 0 }, side, fn);
}

/**
 * A free-standing wall from (xa, za) to (xb, zb) with a rounded and uneven top. `foot` metres of it are
 * field stone; `show` 1 draws the stones on the face to the left as you walk it, -1 on the right, 2 on both.
 */
export function yardWall(b: Builder, xa: number, za: number, xb: number, zb: number, h: number, color: number, o: { t?: number; foot?: number; stone?: number; show?: 0 | 1 | -1 | 2; all?: boolean; lay?: { stone?: number; course?: number; rough?: number }; key?: string; y0?: number } = {}): void {
  const { t = 0.4, foot = 0, stone = P.fieldStone, y0 = 0 } = o;
  const rnd = mulberry32(Math.floor(trait(b, `wall ${o.key ?? ''}${za}`) * 1e6) + 5);
  const len = Math.hypot(xb - xa, zb - za), n = Math.max(1, Math.round(len / 2.3)), dx = (xb - xa) / len, dz = (zb - za) / len;
  const S = new Mesh(), W = new Mesh(), U = new Mesh();
  // the ring runs from the right-hand foot over the top to the left-hand foot
  const ring = (i: number): Vec3[] => {
    const s = i / n, y = h + (rnd() - 0.5) * 0.14, x = xa + (xb - xa) * s, z = za + (zb - za) * s;
    const q = (k: number, v: number): Vec3 => [x - dz * k, y0 + v, z + dx * k];
    return [q(t / 2, 0), q(t / 2, foot), q(t * 0.46, y - 0.1), q(0, y), q(-t * 0.46, y - 0.1), q(-t / 2, foot), q(-t / 2, 0)];
  };
  let a = ring(0);
  const cap = (r: Vec3[]) => { for (let i = 1; i < 6; i++) W.tri(r[0], r[i], r[i + 1]); };
  cap(a);
  for (let i = 1; i <= n; i++) {
    const c = ring(i);
    for (let k = 0; k < 6; k++) {
      if (!foot && (k === 0 || k === 5)) continue;
      (k === 0 || k === 5 ? S : k === 1 || k === 4 ? W : U).quad(a[k], c[k], c[k + 1], a[k + 1]);
    }
    a = c;
  }
  cap(a);
  S.add(b, tint(stone, -0.09));
  W.add(b, color);
  U.add(b, tint(color, 0.035));
  for (const s of [1, -1]) {
    if (!(o.show === 2 || o.show === s)) continue;
    const nx = dz * s, nz = -dx * s;
    b.group({ at: [(xa + xb) / 2 + (nx * t) / 2, y0, (za + zb) / 2 + (nz * t) / 2], rotY: Math.atan2(nx, nz) }, () => stoneSkin(b, -len / 2 + 0.04, len / 2 - 0.04, 0.02, o.all ? h - 0.15 : foot, stone, { key: `w${s}${o.key ?? ''}`, off: 0.02, ...o.lay }));
  }
}

/** A solid flight of n steps, w wide, climbing `rise` over `run` toward local -Z from `at`, the middle of its foot. 8 triangles a step. */
export function flight(b: Builder, w: number, rise: number, run: number, n: number, color: number, at: Vec3, rotY = 0): void {
  const T = new Mesh(), m = new Mesh(), X = w / 2;
  for (let i = 0; i < n; i++) {
    const y = (rise * i) / n, y1 = (rise * (i + 1)) / n, z = (-run * i) / n, z1 = (-run * (i + 1)) / n;
    m.quad([-X, y, z], [X, y, z], [X, y1, z], [-X, y1, z]);
    T.quad([-X, y1, z], [X, y1, z], [X, y1, z1], [-X, y1, z1]);
    for (const s of [1, -1]) m.quad([s * X, 0, z], [s * X, 0, z1], [s * X, y1, z1], [s * X, y1, z]);
  }
  m.quad([-X, 0, -run], [X, 0, -run], [X, rise, -run], [-X, rise, -run]);
  m.add(b, tint(color, -0.04), { at, rotY });
  T.add(b, tint(color, 0.03), { at, rotY });
}

/** A round pot with a dark mouth: 41 triangles. */
export function jar(b: Builder, at: Vec3, r: number, color: number = P.terracotta, tall = 1): void {
  return b.loose(() => {
    const h = r * 2.3 * tall;
    b.lathe([[r * 0.45, 0], [r, h * 0.5], [r * 0.9, h * 0.74], [r * 0.5, h * 0.93]], color, { at, segs: 6, ...Q });
    const m = new Mesh(), p = (i: number): Vec3 => [at[0] + Math.sin((i / 5) * Math.PI * 2) * r * 0.58, at[1] + h * 0.94, at[2] + Math.cos((i / 5) * Math.PI * 2) * r * 0.58];
    for (let i = 0; i < 5; i++) m.tri([at[0], at[1] + h * 0.94, at[2]], p(i), p(i + 1));
    m.add(b, tint(color, -0.2));
  });
}

/** An open fire: a ring of ash, a few sticks, a glow and its light. */
export function fire(b: Builder, at: Vec3, r = 0.35): void {
  return b.loose(() => {
    b.cyl(r * 1.4, 0.1, 0x7d7468, { at, segs: 7, ...Q });
    for (const a of [0.3, 1.9]) b.beam([at[0] - Math.cos(a) * r, at[1] + 0.12, at[2] - Math.sin(a) * r], [at[0] + Math.cos(a) * r, at[1] + 0.24, at[2] + Math.sin(a) * r], 0.07, 0.07, P.bark, Q);
    b.cone(r * 0.45, r * 0.8, P.windowLit, { at: [at[0], at[1] + 0.1, at[2]], segs: 4, ...Q });
    b.light(at, 2.8, 0xff8a3c);
  });
}

/** A ring of stones round a hole in the ground (a grain pit, a sunk jar), dark inside or stopped with a lid. */
export function pit(b: Builder, at: Vec3, r: number, color: number, lid?: number): void {
  const m = new Mesh(), n = 9, y = at[1], p = (i: number, k: number, v: number): Vec3 => { const a = (i / n) * Math.PI * 2; return [at[0] + Math.sin(a) * r * k, y + v, at[2] + Math.cos(a) * r * k]; };
  for (let i = 0; i < n; i++) {
    const h = 0.14 + ((i * 5) % 3) * 0.03, a = i + 0.06, d = i + 0.94;
    m.quad(p(a, 1.3, 0), p(d, 1.3, 0), p(d, 1.24, h), p(a, 1.24, h)).quad(p(a, 1.24, h), p(d, 1.24, h), p(d, 0.92, h), p(a, 0.92, h));
  }
  m.add(b, color);
  b.cyl(r, lid === undefined ? 0.03 : 0.12, lid ?? SHADE, { at, segs: 9, ...Q });
}

/** A ladder of two poles from its foot to its head: 84 triangles. */
export function ladder(b: Builder, p0: Vec3, p1: Vec3, w = 0.5, rungs = 5): void {
  return b.loose(() => {
    const yaw = Math.atan2(p1[0] - p0[0], p1[2] - p0[2]), dx = Math.cos(yaw) * (w / 2), dz = -Math.sin(yaw) * (w / 2);
    for (const s of [1, -1]) b.beam([p0[0] + s * dx, p0[1], p0[2] + s * dz], [p1[0] + s * dx, p1[1], p1[2] + s * dz], 0.08, 0.08, P.oak, Q);
    for (let i = 1; i <= rungs; i++) {
      const t = i / (rungs + 1), c: Vec3 = [p0[0] + (p1[0] - p0[0]) * t, p0[1] + (p1[1] - p0[1]) * t, p0[2] + (p1[2] - p0[2]) * t];
      b.beam([c[0] - dx, c[1], c[2] - dz], [c[0] + dx, c[1], c[2] + dz], 0.05, 0.05, P.oak, Q);
    }
  });
}

/** Four thin posts (48 triangles) and the sheet they carry: a mat or cloth that sags a little, or a vine whose leaves lie uneven. */
export function shelter(b: Builder, xa: number, xb: number, z0: number, z1: number, y: number, h: number, color: number = P.reed, leafy = false): void {
  const x0 = Math.min(xa, xb), x1 = Math.max(xa, xb);
  for (const x of [x0 + 0.12, x1 - 0.12]) for (const z of [z0 + 0.12, z1 - 0.12]) bx(b, x - 0.05, x + 0.05, y, y + h, z - 0.05, z + 0.05, P.oak);
  const M = [new Mesh(), new Mesh()], D = new Mesh(), n = leafy ? 5 : 3, k = leafy ? 4 : 1, Y = y + h, e = 0.2;
  const p = (i: number, j: number): Vec3 => [
    x0 - e + ((x1 - x0 + e * 2) * i) / n + (leafy ? Math.sin(i * 3.1 + j * 1.7) * 0.18 : 0),
    Y + (leafy ? 0.12 + Math.sin(i * 2.3 + j * 4.1) * 0.14 : j ? 0.05 : -0.06 * Math.sin((i / n) * Math.PI)),
    z1 + e - ((z1 - z0 + e * 2) * j) / k + (leafy ? Math.sin(i * 1.9 + j * 2.9) * 0.18 : 0)];
  for (let i = 0; i < n; i++)
    for (let j = 0; j < k; j++) M[leafy ? (i * 3 + j * 5) % 2 : 0].quad(p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1));
  for (let i = 0; i < n; i++)
    for (const j of [0, k]) { const a = p(i, j), c = p(i + 1, j), l = leafy ? 0.3 : 0.16; D.quad(a, c, [c[0], c[1] - l * (i % 2 ? 1 : 0.6), c[2]], [a[0], a[1] - l, a[2]]); }
  const roof = () => {
    M[0].add(b, color);
    M[1].add(b, tint(color, -0.04));
    D.add(b, tint(color, -0.08));
  };
  if (leafy) b.lasting(roof); else roof();
}

/** A crop spread to dry on a mat: 4 triangles. */
export function drying(b: Builder, x: number, z: number, y: number, w: number, d: number, crop: number): void {
  return b.loose(() => {
    floors(b, [[x - w / 2, x + w / 2, z - d / 2, z + d / 2]], y + 0.03, P.reed);
    floors(b, [[x - w * 0.42, x + w * 0.42, z - d * 0.38, z + d * 0.38]], y + 0.055, crop);
  });
}

/** Washing on a line between two points: coloured cloths, two triangles each. `poles` is how far down the poles at its ends reach (0: none). */
export function washing(b: Builder, p0: Vec3, p1: Vec3, colors: number[], key: string, poles = 0): void {
  return b.loose(() => {
    b.beam(p0, p1, 0.02, 0.02, P.oakDark, Q);
    if (poles) for (const p of [p0, p1]) bx(b, p[0] - 0.035, p[0] + 0.035, p[1] - poles, p[1] + 0.12, p[2] - 0.035, p[2] + 0.035, P.oak);
    const n = colors.length, k = Math.floor(trait(b, key) * n), W = [0.75, 0.5, 0.9, 0.6];
    const len = Math.hypot(p1[0] - p0[0], p1[2] - p0[2]), ux = (p1[0] - p0[0]) / len, uz = (p1[2] - p0[2]) / len;
    colors.forEach((_, i) => {
      const t = (i + 0.6) / (n + 0.2), h = 0.6 + ((i + k) % 3) * 0.22, w = W[(i + k) % 4] / 2;
      const x = p0[0] + (p1[0] - p0[0]) * t, y = p0[1] + (p1[1] - p0[1]) * t, z = p0[2] + (p1[2] - p0[2]) * t;
      new Mesh().quad([x - ux * w, y - h, z - uz * w], [x + ux * w, y - h + 0.05, z + uz * w], [x + ux * w, y, z + uz * w], [x - ux * w, y, z - uz * w]).add(b, colors[(i + k) % n]);
    });
  });
}

/** A saddle quern: a dark slab with its rubbing stone. */
export function quern(b: Builder, at: Vec3, rotY = 0): void {
  return b.loose(() => {
    b.box(0.36, 0.18, 0.7, P.citadelStone, { at, rotY, ...Q });
    b.box(0.42, 0.09, 0.15, tint(P.citadelStone, 0.08), { at: [at[0], at[1] + 0.18, at[2]], rotY, ...Q });
  });
}


// ---------------------------------------------------------------- pieces made for Greece

/** Flat stones set aslant, right and left in alternate courses, as in houses of the third millennium BC at Lerna. Two triangles a stone. Call inside `onFace`. */
export function herringbone(b: Builder, u0: number, u1: number, v0: number, v1: number, color: number, o: { course?: number; pitch?: number; off?: number; key?: string } = {}): void {
  const { course = 0.21, pitch = 0.27, off = 0.045 } = o, rnd = mulberry32(Math.floor(trait(b, `herring ${o.key ?? ''}`) * 1e6) + 11);
  const A = [new Mesh(), new Mesh()], n = Math.max(1, Math.round((v1 - v0) / course)), c = (v1 - v0) / n, lean = c * 0.85, m = Math.floor((u1 - u0 - lean) / pitch);
  for (let j = 0; j < n; j++) {
    const lo = j % 2 ? lean : 0, hi = j % 2 ? 0 : lean, y = v0 + j * c;
    for (let i = 0; i < m; i++) {
      const u = u0 + ((u1 - u0 - lean) * i) / m, w = pitch * (0.62 + rnd() * 0.2);
      A[rnd() < 0.5 ? 0 : 1].quad([u + lo, y + 0.02, off], [u + lo + w, y + 0.02, off], [u + hi + w, y + c - 0.02, off], [u + hi, y + c - 0.02, off]);
    }
  }
  A[0].add(b, color);
  A[1].add(b, tint(color, -0.045));
}

/** A wall along a bent line of (x, z) points, h high, with `foot` metres of stone at its base. The left-hand side as you walk it is the outside. 8 triangles a length. */
export function bentWall(b: Builder, line: Pt[], h: number, t: number, color: number, o: { foot?: number; stone?: number; closed?: boolean; inside?: number; y0?: number } = {}): void {
  const { foot = 0.5, stone = P.fieldStone, closed = false, y0 = 0 } = o, n = line.length, m = closed ? n : n - 1;
  const at = (i: number): Pt => line[((i % n) + n) % n];
  const nor = (i: number): Pt => {
    const p = closed || i > 0 ? at(i - 1) : at(i), q = closed || i < n - 1 ? at(i + 1) : at(i), dx = q[0] - p[0], dz = q[1] - p[1], l = Math.hypot(dx, dz);
    return [dz / l, -dx / l];
  };
  const pt = (i: number, y: number, k: number): Vec3 => { const a = at(i), q = nor(closed ? ((i % n) + n) % n : i); return [a[0] + q[0] * k, y0 + y, a[1] + q[1] * k]; };
  const S = new Mesh(), W = new Mesh(), I = new Mesh(), T = new Mesh(), e = t / 2;
  for (let i = 0; i < m; i++) {
    S.quad(pt(i, 0, e + 0.05), pt(i + 1, 0, e + 0.05), pt(i + 1, foot, e + 0.05), pt(i, foot, e + 0.05)).quad(pt(i, foot, e + 0.05), pt(i + 1, foot, e + 0.05), pt(i + 1, foot, e), pt(i, foot, e));
    W.quad(pt(i, foot, e), pt(i + 1, foot, e), pt(i + 1, h, e), pt(i, h, e));
    I.quad(pt(i + 1, 0, -e), pt(i, 0, -e), pt(i, h, -e), pt(i + 1, h, -e));
    T.quad(pt(i, h, e), pt(i + 1, h, e), pt(i + 1, h, -e), pt(i, h, -e));
  }
  if (!closed) for (const i of [0, n - 1]) { S.quad(pt(i, 0, -e), pt(i, 0, e + 0.05), pt(i, foot, e + 0.05), pt(i, foot, -e)); W.quad(pt(i, foot, -e), pt(i, foot, e), pt(i, h, e), pt(i, h, -e)); }
  S.add(b, stone);
  W.add(b, color);
  I.add(b, o.inside ?? tint(color, 0.03));
  T.add(b, tint(color, 0.05));
}

/**
 * A steep thatched roof over a house whose ridge runs along z from zr0 to zr1. Behind zr0 (and before zr1
 * unless `gable`) it runs down over a round end `deep` metres deep. `a` is the half-width of the walls, y their
 * top. `half` leaves off the +x side and shows the poles there. About 150 triangles.
 */
export function thatch(b: Builder, a: number, zr0: number, zr1: number, y: number, rise: number, color: number, o: { deep?: number; over?: number; gable?: boolean; half?: boolean; thick?: number } = {}): void {
  const { deep = a, over = 0.5, gable = false, half = false, thick = 0.26 } = o, k = rise / a, X = a + over, D = deep + over, n = 6, ye = y - (over - 0.36) * k;
  type E = { e: Pt; r: number };
  const L: E[] = [];
  const arc = (z: number, s: 1 | -1) => { for (let i = 0; i <= n; i++) { const q = (i / n) * Math.PI; L.push({ e: [s * Math.cos(q) * X, z - s * Math.sin(q) * D], r: z }); } };
  // from the front right-hand corner back along +x, round the end and forward along -x
  if (gable) L.push({ e: [X, zr1 + 0.35], r: zr1 + 0.35 });
  else L.push({ e: [X, zr1], r: zr1 });
  arc(zr0, 1);
  if (gable) L.push({ e: [-X, zr1 + 0.35], r: zr1 + 0.35 });
  else arc(zr1, -1);
  const M = [new Mesh(), new Mesh(), new Mesh()], U = new Mesh(), wob = (i: number) => Math.sin(i * 2.7) * 0.05;
  const at = (q: E, i: number, t: number, d: number): Vec3 => [q.e[0] * (1 - t), ye + (rise + over * k) * t + Math.sin(t * Math.PI) * 0.12 + d + (t ? 0 : wob(i)), q.e[1] * (1 - t) + q.r * t];
  for (let i = 0; i + 1 < L.length; i++) {
    const p = L[i], q = L[i + 1];
    if (Math.hypot(p.e[0] - q.e[0], p.e[1] - q.e[1]) < 0.01) continue;
    if (half && p.e[0] + q.e[0] > 0.1) continue;
    const step = [0, 0.36, 0.7, 1];
    for (let j = 0; j < 3; j++) M[j].quad(at(p, i, step[j], thick), at(q, i + 1, step[j], thick), at(q, i + 1, step[j + 1], thick), at(p, i, step[j + 1], thick));
    U.quad(at(p, i, 0, 0), at(q, i + 1, 0, 0), at(q, i + 1, 0, thick), at(p, i, 0, thick)).quad(at(p, i, 0, 0), at(q, i + 1, 0, 0), at(q, i + 1, 1, 0), at(p, i, 1, 0));
  }
  if (gable) for (const s of half ? [-1] : [1, -1]) {
    const q = s > 0 ? L[0] : L[L.length - 1], i = s > 0 ? 0 : L.length - 1;
    U.quad(at(q, i, 0, 0), at(q, i, 0, thick), at(q, i, 1, thick), at(q, i, 1, 0));
  }
  M[0].add(b, tint(color, -0.03));
  M[1].add(b, color);
  M[2].add(b, tint(color, 0.03));
  U.add(b, tint(color, -0.12));
  const yr = y + rise + 0.36 * k;
  b.beam([0, yr + thick + 0.02, zr0 - 0.1], [0, yr + thick + 0.02, zr1 + (gable ? 0.4 : 0.1)], 0.42, 0.2, tint(color, -0.07), Q);
  if (half) {
    const m = Math.max(2, Math.round((zr1 - zr0) / 1.3));
    for (let i = 0; i <= m; i++) { const z = zr0 + ((zr1 - zr0) * i) / m; b.beam([a + 0.2, y + 0.1, z], [0, yr, z], 0.1, 0.1, P.oak, Q); }
    b.beam([a, y + 0.02, zr0], [a, y + 0.02, zr1], 0.12, 0.12, P.oak, Q);
  }
}

/** A storey or a range from x0 to x1 (either order) and z0 to z1: one box when closed, four walls `t` thick round a floor when `open`. */
export function block(b: Builder, xa: number, xb: number, y0: number, y1: number, z0: number, z1: number, color: number, o: { open?: boolean; t?: number; inside?: number; floor?: number; foot?: number; stone?: number } = {}): void {
  const x0 = Math.min(xa, xb), x1 = Math.max(xa, xb), { t = 0.42, foot = 0 } = o;
  if (!o.open) bx(b, x0, x1, y0, y1, z0, z1, color);
  else {
    const W = new Mesh(), I = new Mesh(), T = new Mesh(), O: Pt[] = [[x0, z1], [x1, z1], [x1, z0], [x0, z0]], N: Pt[] = [[x0 + t, z1 - t], [x1 - t, z1 - t], [x1 - t, z0 + t], [x0 + t, z0 + t]];
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4, [p, q, r, s] = [O[i], O[j], N[j], N[i]];
      W.quad([p[0], y0, p[1]], [q[0], y0, q[1]], [q[0], y1, q[1]], [p[0], y1, p[1]]);
      T.quad([p[0], y1, p[1]], [q[0], y1, q[1]], [r[0], y1, r[1]], [s[0], y1, s[1]]);
      I.quad([r[0], y0, r[1]], [s[0], y0, s[1]], [s[0], y1, s[1]], [r[0], y1, r[1]]);
    }
    W.add(b, color);
    I.add(b, o.inside ?? tint(color, 0.03));
    T.add(b, tint(color, 0.06));
    floors(b, [[x0 + t, x1 - t, z0 + t, z1 - t]], y0 + 0.04, o.floor ?? P.earth);
  }
  if (foot) bx(b, x0 - 0.05, x1 + 0.05, y0, y0 + foot, z1 - 0.1, z1 + 0.05, o.stone ?? P.rubble);
  if (foot) bx(b, x0 - 0.05, x1 + 0.05, y0, y0 + foot, z0 - 0.05, z0 + 0.1, o.stone ?? P.rubble);
}

/** The roof round a small court, sloping inwards from walls at yOut to an open middle at yIn. `skip` leaves off sides. About 90 triangles. */
export function courtRoof(b: Builder, out: Rect, inn: Rect, yOut: number, yIn: number, color: number, skip: Side[] = []): void {
  const [ox0, ox1, oz0, oz1] = [Math.min(out[0], out[1]), Math.max(out[0], out[1]), out[2], out[3]], [ix0, ix1, iz0, iz1] = [Math.min(inn[0], inn[1]), Math.max(inn[0], inn[1]), inn[2], inn[3]];
  const O: Pt[] = [[ox0, oz1], [ox1, oz1], [ox1, oz0], [ox0, oz0]], N: Pt[] = [[ix0, iz1], [ix1, iz1], [ix1, iz0], [ix0, iz0]], names: Side[] = ['+z', '+x', '-z', '-x'];
  const A = new Mesh(), E = new Mesh(), C = new Mesh(), t = 0.12, mixp = (p: Pt, q: Pt, k: number): Pt => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];
  for (let i = 0; i < 4; i++) {
    if (skip.includes(names[i])) continue;
    const j = (i + 1) % 4, v = (p: Pt, y: number): Vec3 => [p[0], y, p[1]];
    A.quad(v(O[i], yOut + t), v(O[j], yOut + t), v(N[j], yIn + t), v(N[i], yIn + t));
    E.quad(v(O[i], yOut), v(O[j], yOut), v(N[j], yIn), v(N[i], yIn)).quad(v(N[i], yIn), v(N[j], yIn), v(N[j], yIn + t), v(N[i], yIn + t));
    const n = Math.max(3, Math.round(Math.hypot(N[i][0] - N[j][0], N[i][1] - N[j][1]) / 0.6));
    for (let k = 0; k <= n; k++) {
      const p = mixp(O[i], O[j], k / n), q = mixp(N[i], N[j], k / n), e = 0.07, along = i % 2 === 0 ? 0 : 1, s = (r: Pt, d: number): Pt => (along ? [r[0], r[1] + d] : [r[0] + d, r[1]]);
      C.quad(v(s(p, -e), yOut + t), v(s(q, -e), yIn + t), v(q, yIn + t + 0.11), v(p, yOut + t + 0.11)).quad(v(p, yOut + t + 0.11), v(q, yIn + t + 0.11), v(s(q, e), yIn + t), v(s(p, e), yOut + t));
    }
  }
  A.add(b, tint(color, -0.045));
  E.add(b, tint(color, -0.16));
  C.add(b, tint(color, 0.035));
}

/** A round wooden post on a flat stone: 40 triangles. */
export function post(b: Builder, x: number, z: number, y0: number, y1: number, r = 0.1, color: number = P.oak, foot: number | false = P.porosStone): void {
  if (foot !== false) bx(b, x - r * 1.9, x + r * 1.9, y0, y0 + 0.12, z - r * 1.9, z + r * 1.9, foot);
  b.cyl(r, y1 - y0, color, { at: [x, y0, z], segs: 6, ...Q });
}

/** A light railing of uprights and two rails between two points at height y: two triangles a bar. */
export function railing(b: Builder, p0: Pt, p1: Pt, y: number, h: number, color: number, step = 0.2, bar = 0.03): void {
  const m = new Mesh(), len = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]), n = Math.max(1, Math.round(len / step)), dx = (p1[0] - p0[0]) / len, dz = (p1[1] - p0[1]) / len;
  const q = (a: number, c: number, v0: number, v1: number) => m.quad([p0[0] + dx * a, y + v0, p0[1] + dz * a], [p0[0] + dx * c, y + v0, p0[1] + dz * c], [p0[0] + dx * c, y + v1, p0[1] + dz * c], [p0[0] + dx * a, y + v1, p0[1] + dz * a]);
  for (let i = 0; i <= n; i++) q((len * i) / n - bar / 2, (len * i) / n + bar / 2, 0, h);
  q(0, len, h - 0.06, h);
  q(0, len, 0.06, 0.11);
  m.add(b, color);
}

/** A low domed clay oven with a lit mouth toward +Z of its frame: about 60 triangles. */
export function oven(b: Builder, at: Vec3, rotY: number, r: number, color: number): void {
  b.group({ at, rotY }, () => {
    bx(b, -r * 1.15, r * 1.15, 0, 0.45, -r * 1.1, r * 1.1, P.rubble);
    b.lathe([[r, 0], [r * 0.93, r * 0.45], [r * 0.6, r * 0.8], [0, r * 0.95]], color, { at: [0, 0.45, 0], segs: 7, ...Q });
    bx(b, -r * 0.45, r * 0.45, 0.45, 0.45 + r * 0.62, r * 0.6, r * 1.02, tint(color, -0.05));
    archFlats(b, [[0, 0.47, r * 0.6, r * 0.5]], SHADE, 'round', r * 1.03);
    flats(b, [[0, 0.48, r * 0.35, r * 0.18]], P.windowLit, r * 1.045);
  });
  b.light([at[0] + Math.sin(rotY) * r * 1.6, 0, at[2] + Math.cos(rotY) * r * 1.6], 2.2, 0xff8a3c);
}

/** A bed or couch: a wooden frame with a coloured cover and a pillow at the end `head`. 32 triangles. */
export function bed(b: Builder, xa: number, xb: number, z0: number, z1: number, y: number, cover: number, head: Side = '-z', wood: number = P.oak): void {
  return b.loose(() => {
    const x0 = Math.min(xa, xb), x1 = Math.max(xa, xb), p = 0.3;
    bx(b, x0, x1, y, y + 0.36, z0, z1, wood);
    bx(b, x0 + 0.04, x1 - 0.04, y + 0.36, y + 0.46, z0 + 0.04, z1 - 0.04, cover);
    const r: Rect = head === '-z' ? [x0 + 0.08, x1 - 0.08, z0 + 0.08, z0 + p] : head === '+z' ? [x0 + 0.08, x1 - 0.08, z1 - p, z1 - 0.08] : head === '-x' ? [x0 + 0.08, x0 + p, z0 + 0.08, z1 - 0.08] : [x1 - p, x1 - 0.08, z0 + 0.08, z1 - 0.08];
    floors(b, [r], y + 0.5, 0xe6dcc6);
  });
}

/** A table on two boards: 30 triangles. */
export function table(b: Builder, x: number, z: number, w: number, d: number, y: number, h = 0.72, wood: number = P.oak): void {
  return b.loose(() => {
    bx(b, x - w / 2, x + w / 2, y + h - 0.07, y + h, z - d / 2, z + d / 2, wood);
    for (const s of [1, -1]) bx(b, x + s * (w / 2 - 0.12) - 0.05, x + s * (w / 2 - 0.12) + 0.05, y, y + h - 0.07, z - d / 2 + 0.05, z + d / 2 - 0.05, tint(wood, -0.03));
  });
}

/** A painted band round the foot of the walls inside a room (x0..x1, z0..z1), h high, on the sides named. */
export function dado(b: Builder, xa: number, xb: number, z0: number, z1: number, y: number, h: number, color: number, sides: Side[] = ['-z', '-x', '+x']): void {
  const x0 = Math.min(xa, xb), x1 = Math.max(xa, xb), e = 0.02, m = new Mesh();
  if (sides.includes('-z')) m.quad([x0, y, z0 + e], [x1, y, z0 + e], [x1, y + h, z0 + e], [x0, y + h, z0 + e]);
  if (sides.includes('+z')) m.quad([x1, y, z1 - e], [x0, y, z1 - e], [x0, y + h, z1 - e], [x1, y + h, z1 - e]);
  if (sides.includes('-x')) m.quad([x0 + e, y, z1], [x0 + e, y, z0], [x0 + e, y + h, z0], [x0 + e, y + h, z1]);
  if (sides.includes('+x')) m.quad([x1 - e, y, z0], [x1 - e, y, z1], [x1 - e, y + h, z1], [x1 - e, y + h, z0]);
  m.add(b, color);
}
