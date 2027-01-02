import * as THREE from 'three';
import { P, tint, type Builder, type Vec3 } from '@ah/kit';

/*
 * Helpers of the inn lineage: a bag of triangles, rows of arches and shuttered windows, iron rails, a
 * strip of river along the front (+Z) of a plot, cheap domes, and the furniture of gardens and yards.
 */

export type Pt = [number, number];
export type Fr = (x: number, y: number, z: number) => Vec3;

/** Turn about the vertical so that local +Z looks to a side. */
export const YAW = { '+z': 0, '+x': Math.PI / 2, '-z': Math.PI, '-x': -Math.PI / 2 } as const;
export type SideName = keyof typeof YAW;
export const RING: SideName[] = ['+z', '+x', '-z', '-x'];

/** A local frame at `o` turned `yaw`: x to the right seen from outside, y up, z outward. */
export function fr(o: Vec3, yaw = 0): Fr {
  const c = Math.cos(yaw), s = Math.sin(yaw);
  return (x, y, z) => [o[0] + c * x + s * z, o[1] + y, o[2] - s * x + c * z];
}

/** The frame of one face of a block w × d centred on (cx, cz), z = 0 on the face. */
export function faceOf(cx: number, cz: number, w: number, d: number, side: SideName, y = 0): { f: Fr; len: number } {
  const yaw = YAW[side], k = side === '+z' || side === '-z' ? d / 2 : w / 2;
  return { f: fr([cx + Math.sin(yaw) * k, y, cz + Math.cos(yaw) * k], yaw), len: side === '+z' || side === '-z' ? w : d };
}

/** Triangles put together by hand and added as one piece. */
export class Bag {
  private p: number[] = [];
  tri(a: Vec3, b: Vec3, c: Vec3): this {
    this.p.push(...a, ...b, ...c);
    return this;
  }
  quad(a: Vec3, b: Vec3, c: Vec3, d: Vec3): this {
    return this.tri(a, b, c).tri(a, c, d);
  }
  /** A box in a frame, without its underside unless asked: 10 or 12 triangles. */
  box(f: Fr, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, under = false): this {
    this.quad(f(x0, y0, z1), f(x1, y0, z1), f(x1, y1, z1), f(x0, y1, z1));
    this.quad(f(x1, y0, z0), f(x0, y0, z0), f(x0, y1, z0), f(x1, y1, z0));
    this.quad(f(x1, y0, z1), f(x1, y0, z0), f(x1, y1, z0), f(x1, y1, z1));
    this.quad(f(x0, y0, z0), f(x0, y0, z1), f(x0, y1, z1), f(x0, y1, z0));
    this.quad(f(x0, y1, z1), f(x1, y1, z1), f(x1, y1, z0), f(x0, y1, z0));
    if (under) this.quad(f(x0, y0, z0), f(x1, y0, z0), f(x1, y0, z1), f(x0, y0, z1));
    return this;
  }
  /** A flat rectangle standing on a wall face, `z` in front of it, y its foot. */
  pane(f: Fr, x: number, y: number, w: number, h: number, z = 0.03): this {
    return this.quad(f(x - w / 2, y, z), f(x + w / 2, y, z), f(x + w / 2, y + h, z), f(x - w / 2, y + h, z));
  }
  /** A flat arch-headed opening on a wall face. */
  arch(f: Fr, x: number, y: number, w: number, h: number, z = 0.03, shape: ArchKind = 'round'): this {
    const c = curve(w, shape), rise = Math.max(...c.map((p) => p[1])), s = y + h - rise;
    this.pane(f, x, y, w, h - rise, z);
    for (let i = 1; i + 2 < c.length + 1; i++) this.tri(f(x + c[0]![0], s, z), f(x + c[i]![0], s + c[i]![1], z), f(x + c[i + 1]![0], s + c[i + 1]![1], z));
    return this;
  }
  /** A level rectangle. */
  flat(x0: number, x1: number, y: number, z0: number, z1: number): this {
    return this.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]);
  }
  add(b: Builder, color: number, o?: { at?: Vec3; rotY?: number; jitter?: boolean; glow?: boolean }): void {
    if (!this.p.length) return;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.computeVertexNormals();
    b.add(g, color, { jitter: false, ...o });
  }
}

// ------------------------------------------------------------------ arches

export type ArchKind = 'round' | 'pointed' | 'segmental' | 'flat';

/** The curve of an arch of the given span from its left springing to its right, y from the springing. */
function curve(open: number, shape: ArchKind): Pt[] {
  const a = open / 2;
  if (shape === 'flat') return [[-a, 0], [a, 0]];
  if (shape === 'pointed') return [[-a, 0], [-a * 0.86, a * 0.56], [-a * 0.5, a * 0.94], [0, a * 1.2], [a * 0.5, a * 0.94], [a * 0.86, a * 0.56], [a, 0]];
  const n = 6, k = shape === 'segmental' ? 0.36 : 1;
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = Math.PI - (i / n) * Math.PI;
    return [Math.cos(t) * a, Math.sin(t) * a * k] as Pt;
  });
}

/** A wall `len` long with n arched openings down to its foot, or to `sill`. About 34 triangles a bay. `at` is the middle of its foot. */
export function arches(b: Builder, len: number, h: number, n: number, color: number, o: { at: Vec3; rotY?: number; open: number; openH: number; t?: number; shape?: ArchKind; centres?: number[] }): void {
  const c = curve(o.open, o.shape ?? 'round'), rise = Math.max(...c.map((p) => p[1])), s = o.openH - rise;
  const xs = o.centres ?? Array.from({ length: n }, (_, i) => -len / 2 + (len * (i + 0.5)) / n);
  const pts: Pt[] = [[-len / 2, 0]];
  for (const x of xs) pts.push([x - o.open / 2, 0], ...c.map(([u, v]) => [x + u, s + v] as Pt), [x + o.open / 2, 0]);
  pts.push([len / 2, 0], [len / 2, h], [-len / 2, h]);
  b.extrude(pts, o.t ?? 0.4, color, { at: o.at, rotY: o.rotY });
}

/** The raised band following an arch, on a wall face; with `other` every second stone goes into that bag. */
export function archBand(T: Bag, f: Fr, x: number, y: number, open: number, openH: number, w: number, shape: ArchKind, z = 0.05, other?: Bag): void {
  const c = curve(open, shape), rise = Math.max(...c.map((p) => p[1])), s = y + openH - rise, k = (open + 2 * w) / open;
  const fine: Pt[] = [];
  for (let i = 0; i + 1 < c.length; i++) fine.push(c[i]!, [(c[i]![0] + c[i + 1]![0]) / 2, (c[i]![1] + c[i + 1]![1]) / 2]);
  fine.push(c[c.length - 1]!);
  const line = other ? fine : c;
  for (let i = 0; i + 1 < line.length; i++) {
    const p = line[i]!, r = line[i + 1]!, B = other && i % 2 ? other : T;
    B.quad(f(x + p[0], s + p[1], z), f(x + r[0], s + r[1], z), f(x + r[0] * k, s + r[1] * k, z), f(x + p[0] * k, s + p[1] * k, z));
  }
}

// ------------------------------------------------------------------ windows and rails

/** The bags of a front with shuttered windows: each colour becomes one piece. */
export class Front {
  pane = new Bag();
  frame = new Bag();
  leaf = new Bag();
  slat = new Bag();
  /** One tall window with its surround and two louvred leaves folded back: about 40 triangles. `far` leaves out the slats and glazing bars, for backs and sides. */
  window(f: Fr, x: number, y: number, w: number, h: number, o?: { leaves?: 'open' | 'closed' | 'none'; hood?: boolean; plain?: boolean; far?: boolean }): this {
    const mode = o?.leaves ?? 'open', l = w / 2;
    if (!o?.plain) this.frame.pane(f, x, y - 0.12, w + 0.3, h + 0.27, 0.035);
    if (o?.hood) this.frame.box(f, x - w / 2 - 0.25, x + w / 2 + 0.25, y + h + 0.16, y + h + 0.3, 0, 0.18, true);
    this.frame.box(f, x - w / 2 - 0.12, x + w / 2 + 0.12, y - 0.14, y, 0, 0.12, !o?.far);
    if (mode !== 'closed') {
      this.pane.pane(f, x, y, w, h, 0.05);
      if (!o?.far) this.frame.pane(f, x, y, 0.06, h, 0.07).pane(f, x, y + h * 0.68, w, 0.06, 0.07);
    }
    if (mode === 'none') return this;
    for (const s of [-1, 1]) {
      const c = mode === 'closed' ? x + (s * l) / 2 : x + s * (w / 2 + l / 2 + 0.02);
      this.leaf.quad(f(c - l / 2, y, 0.09), f(c + l / 2, y, 0.09), f(c + l / 2, y + h, 0.09), f(c - l / 2, y + h, 0.09));
      if (!o?.far) this.slat.pane(f, c, y + 0.12, l - 0.18, h * 0.42, 0.1).pane(f, c, y + h * 0.54, l - 0.18, h * 0.4, 0.1);
    }
    return this;
  }
  add(b: Builder, frame: number, leaf: number, pane: number = P.windowDark): void {
    this.frame.add(b, frame);
    this.leaf.add(b, leaf);
    this.slat.add(b, tint(leaf, -0.07));
    this.pane.add(b, pane);
  }
}

/** An iron or timber rail along a line of a frame: two bars and thin uprights of two triangles. */
export function rail(T: Bag, f: Fr, x0: number, x1: number, y: number, h: number, step = 0.34): void {
  T.box(f, x0, x1, y + h - 0.06, y + h, -0.03, 0.03, true);
  T.pane(f, (x0 + x1) / 2, y + 0.1, x1 - x0, 0.05, 0);
  const n = Math.max(1, Math.round((x1 - x0) / step));
  for (let i = 0; i <= n; i++) T.pane(f, x0 + ((x1 - x0) * i) / n, y, i % 6 ? 0.035 : 0.07, h, 0);
}

/** Blocks standing on a line: a balustrade seen from a distance, or merlons. */
export function posts(T: Bag, f: Fr, x0: number, x1: number, y: number, h: number, w: number, t: number, step: number, z = 0): void {
  const n = Math.max(1, Math.round((x1 - x0) / step));
  for (let i = 0; i < n; i++) {
    const x = x0 + ((i + 0.5) * (x1 - x0)) / n;
    T.box(f, x - w / 2, x + w / 2, y, y + h, z - t / 2, z + t / 2);
  }
}

/** A wall round a flat roof, `t` thick, on the edge of a rectangle w × d. 48 triangles. */
export function parapet(b: Builder, w: number, d: number, h: number, color: number, at: Vec3, t = 0.28, jitter = true): void {
  const T = new Bag(), X = w / 2, Z = d / 2;
  const ring: [number, number][] = [[-1, 1], [1, 1], [1, -1], [-1, -1]];
  for (let i = 0; i < 4; i++) {
    const p = ring[i]!, q = ring[(i + 1) % 4]!;
    const o = (s: Pt, y: number, k: number): Vec3 => [s[0] * (X - k), y, s[1] * (Z - k)];
    T.quad(o(p, 0, 0), o(q, 0, 0), o(q, h, 0), o(p, h, 0));
    T.quad(o(p, h, 0), o(q, h, 0), o(q, h, t), o(p, h, t));
    T.quad(o(p, 0, t), o(q, 0, t), o(q, h, t), o(p, h, t));
  }
  T.add(b, color, { at, jitter });
}

// ------------------------------------------------------------------ the river

/**
 * The river along the front (+Z) edge of a plot, `W` wide: a cut from the bank's face at z = `face` out to
 * `front`, open on three sides, with a sheet of water at -1.2. The ground is lowered from 2 m behind the
 * face, and the bank's own top (y = 0) covers that strip. In the town this must lie on the Nile's own edge.
 */
export function riverFront(b: Builder, W: number, face: number, front: number, o: { bank: number; top: number }): void {
  const edge = face - 2, depth = 2.4;
  b.dig([[W / 2, front], [-W / 2, front], [-W / 2, edge], [W / 2, edge]], depth, { color: P.nileMud, open: [0, 1, 3] });
  b.box(W, 0.04, front - face, P.nileWater, { at: [0, -1.24, (face + front) / 2], mat: 'glass', jitter: false });
  b.box(W, depth, 2, o.top, { at: [0, -depth, face - 1], jitter: false });
  b.box(W, depth - 0.1, 0.12, o.bank, { at: [0, -depth, face + 0.05], jitter: false });
}

/** A gangplank with rope rails, from a bank at y0 to a deck at y1. */
export function plank(b: Builder, x: number, z0: number, y0: number, z1: number, y1: number, color: number = P.palmLog): void {
  return b.loose(() => {
    b.beam([x, y0 + 0.04, z0], [x, y1 + 0.04, z1], 0.75, 0.08, color, { jitter: false });
    for (let i = 1; i < 6; i++) {
      const t = i / 6;
      b.box(0.72, 0.05, 0.06, tint(color, -0.08), { at: [x, y0 + (y1 - y0) * t + 0.07, z0 + (z1 - z0) * t], jitter: false });
    }
  });
}

// ------------------------------------------------------------------ domes and roofs

/** A shallow or tall mud dome on a low eight-sided drum, over a square w. About 130 triangles. */
export function lowDome(b: Builder, w: number, color: number, at: Vec3, o?: { rise?: number; drum?: number; segs?: number }): void {
  const r = w * 0.46, h = r * (o?.rise ?? 0.95), dr = o?.drum ?? 0.4, n = 5;
  b.cyl(w * 0.53, dr, color, { at, segs: 8, rTop: w * 0.5, rotY: Math.PI / 8 });
  const p: Pt[] = Array.from({ length: n + 1 }, (_, i) => {
    const t = (i / n) * (Math.PI / 2);
    return [r * Math.cos(t), dr + h * Math.pow(Math.sin(t), 0.92)];
  });
  b.lathe(p, color, { at, segs: o?.segs ?? 12 });
}

/** A barrel vault from x to x (axis along local Z unless turned), as a solid prism with closed ends: about 40 triangles. */
export function barrel(b: Builder, w: number, len: number, rise: number, color: number, at: Vec3, rotY = 0): void {
  const pts: Pt[] = [];
  for (let i = 0; i <= 8; i++) {
    const t = Math.PI * (1 - i / 8);
    pts.push([(Math.cos(t) * w) / 2, Math.sin(t) * rise]);
  }
  b.extrude(pts, len, color, { at, rotY });
}

// ------------------------------------------------------------------ gardens and yards

/** A round masonry well with a kerb and dark water or shadow inside, and a beam over it for the rope. About 110 triangles. */
export function well(b: Builder, r: number, at: Vec3, color: number, o?: { h?: number; beam?: boolean; segs?: number }): void {
  const h = o?.h ?? 0.75;
  b.group({ at }, () => {
    b.lathe([[r + 0.45, 0], [r + 0.4, h], [r, h], [r - 0.05, 0.06]], color, { segs: o?.segs ?? 12 });
    b.cyl(r, 0.08, tint(P.nileMud, -0.24), { segs: o?.segs ?? 12, jitter: false });
    if (o?.beam === false) return;
    for (const x of [-r - 0.2, r + 0.2]) b.box(0.2, h + 1.6, 0.2, P.palmLog, { at: [x, 0, 0] });
    b.box(r * 2 + 1, 0.18, 0.18, P.palmLog, { at: [0, h + 1.5, 0] });
    b.box(0.04, h + 1.1, 0.04, P.reedMat, { at: [0.1, 0.4, 0.1], jitter: false });
    b.cyl(0.16, 0.34, P.oakDark, { at: [0.1, 0.62, 0.1], rTop: 0.22, segs: 6 });
  });
}

/** Bales, sacks or jars in a heap. `colors` are taken in turn. 10 triangles each. */
export function bales(b: Builder, at: Vec3, rotY: number, n: number, colors: number[], s = 0.62): void {
  return b.loose(() => {
    const bags = colors.map(() => new Bag());
    const f = fr([0, 0, 0]);
    const row = Math.ceil(n * 0.62);
    for (let i = 0; i < n; i++) {
      const up = i >= row, k = up ? i - row : i, x = (k - (up ? n - row - 1 : row - 1) / 2) * (s * 1.5), z = (i % 2) * 0.06;
      bags[i % colors.length]!.box(f, x - s * 0.7, x + s * 0.7, up ? s * 0.72 : 0, up ? s * 1.42 : s * 0.7, z - s * 0.5, z + s * 0.5);
    }
    bags.forEach((T, i) => T.add(b, colors[i]!, { at, rotY }));
  });
}

/** A cane chair, or with `table` two of them at a round table. 40 or 130 triangles. */
export function caneSet(b: Builder, at: Vec3, rotY: number, color: number, cloth: number): void {
  return b.loose(() => {
    const T = new Bag();
    for (const s of [-1, 1]) {
      const f = fr([s * 0.85, 0, 0], s > 0 ? -Math.PI / 2 : Math.PI / 2);
      T.box(f, -0.28, 0.28, 0.12, 0.42, -0.26, 0.28).box(f, -0.28, 0.28, 0.42, 0.95, -0.3, -0.22);
    }
    T.add(b, color, { at, rotY });
    b.group({ at, rotY }, () => b.cyl(0.42, 0.7, cloth, { segs: 8, rTop: 0.45, jitter: false }));
  });
}

/** A mound of bougainvillea or a clipped bush. */
export function bloom(b: Builder, r: number, at: Vec3, color: number, stretch: Vec3 = [1, 0.8, 1]): void {
  return b.lasting(() => {
    b.blob(r, color, { at: [at[0], at[1] + r * stretch[1] * 0.75, at[2]], stretch });
  });
}

export const BOUGAINVILLEA = 0xb0407a;
export const POOL = 0x4fb3c4;

/** A sun lounger, along local Z. */
export function lounger(T: Bag, x: number, y: number, z: number, yaw: number): void {
  const f = fr([x, y, z], yaw);
  T.box(f, -0.32, 0.32, 0.26, 0.36, -0.55, 0.95, true);
  T.quad(f(-0.32, 0.34, -0.5), f(0.32, 0.34, -0.5), f(0.32, 0.85, -1.05), f(-0.32, 0.85, -1.05));
}

/** An umbrella of palm ribs or canvas on a post. About 30 triangles. */
export function shade(b: Builder, at: Vec3, r: number, color: number, h = 2.2): void {
  return b.loose(() => {
    b.group({ at }, () => {
      b.box(0.09, h, 0.09, P.palmLog);
      b.cone(r, r * 0.42, color, { at: [0, h - 0.1, 0], segs: 8 });
    });
  });
}
