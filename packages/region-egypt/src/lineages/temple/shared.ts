import * as THREE from 'three';
import { P, mix, tint, type Builder, type Vec3 } from '@ah/kit';

/*
 * Shared pieces of "Temple".
 *
 * One axis, x = 0, for five thousand years, the door at +Z towards the river (north in the town).
 *  - `newKingdomTemple` stands in `pylon-temple` and `walled-temple`.
 *  - `enclosure` (the wavy brick wall), `firstBirthHouse` and `sacredLake` come in with or before
 *    `walled-temple` and stay to the end.
 *  - `greatTemple`, `romanBirthHouse`, `stoneGate` and `basilica` are the late temple, one building in
 *    four states: 'new', 'closed', 'buried', 'cleared'. A state changes colours and adds or leaves off
 *    pieces, and never moves one.
 * Everything is placed from fixed numbers and `hash`, never from b.rand(), so that what survives stays put.
 */

export type State = 'new' | 'closed' | 'buried' | 'cleared';

// ------------------------------------------------------------------ hand-built triangles

export type Frame = (x: number, y: number, z: number) => Vec3;

/** A bag of triangles added to the model as one piece. */
export class Tri {
  readonly p: number[] = [];
  tri(a: Vec3, b: Vec3, c: Vec3): void {
    this.p.push(...a, ...b, ...c);
  }
  quad(a: Vec3, b: Vec3, c: Vec3, d: Vec3): void {
    this.tri(a, b, c);
    this.tri(a, c, d);
  }
  /** A box in a frame, without its underside unless asked. */
  box(f: Frame, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, bottom = false): void {
    const a = f(x0, y0, z1), b = f(x1, y0, z1), c = f(x1, y1, z1), d = f(x0, y1, z1);
    const e = f(x0, y0, z0), g = f(x1, y0, z0), h = f(x1, y1, z0), k = f(x0, y1, z0);
    this.quad(a, b, c, d);
    this.quad(d, c, h, k);
    this.quad(b, g, h, c);
    this.quad(e, a, d, k);
    this.quad(g, e, k, h);
    if (bottom) this.quad(e, g, b, a);
  }
  put(b: Builder, color: number, o?: { jitter?: boolean; glow?: boolean; mat?: 'matte' | 'glass' }): void {
    if (!this.p.length) return;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.computeVertexNormals();
    b.add(g, color, o);
  }
}

/** A frame at (ox, oy, oz) turned `a` about Y: local +z points along (sin a, cos a). */
export function frame(ox: number, oy: number, oz: number, a = 0): Frame {
  const c = Math.cos(a), s = Math.sin(a);
  return (x, y, z) => [ox + c * x + s * z, oy + y, oz - s * x + c * z];
}

/** A fixed pseudo-random number 0..1 for a pair of numbers: the same on every plot. */
export function hash(i: number, j = 0): number {
  const h = Math.sin(i * 127.1 + j * 311.7) * 43758.5453;
  return h - Math.floor(h);
}

const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const smooth = (v: number) => { const t = clamp(v); return t * t * (3 - 2 * t); };

/** Rows of flat relief panels on a face given as a frame (x along it, y up, z out). */
export function relief(b: Builder, f: Frame, w: number, y0: number, y1: number, cols: number, rows: number, colors: number[], up = 0.03, g = 0.09): void {
  const bags = colors.map(() => new Tri());
  const cw = w / cols, ch = (y1 - y0) / rows;
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const x = -w / 2 + i * cw, y = y0 + j * ch;
    bags[(i * 3 + j * 5) % colors.length].quad(f(x + g, y + g, up), f(x + cw - g, y + g, up), f(x + cw - g, y + ch - g, up), f(x + g, y + ch - g, up));
  }
  bags.forEach((t, i) => t.put(b, colors[i], { jitter: false }));
}

/** Rough patches where the lower reliefs were cut away with chisels. */
function hacked(b: Builder, f: Frame, w: number, y0: number, y1: number, n: number, seed: number, color: number): void {
  const T = new Tri();
  for (let i = 0; i < n; i++) {
    const x = -w / 2 + (w * (i + 0.2 + 0.6 * hash(seed, i))) / n, y = y0 + (y1 - y0) * hash(seed + 3, i), r = 0.35 + 0.35 * hash(seed + 5, i);
    const k = 6;
    for (let j = 0; j < k; j++) {
      const q = (m: number): Vec3 => { const a = (m / k) * Math.PI * 2, rr = r * (0.65 + 0.6 * hash(seed + i, m % k)); return f(x + Math.cos(a) * rr * 0.8, y + Math.sin(a) * rr * 1.25, 0.05); };
      T.tri(f(x, y, 0.05), q(j), q(j + 1));
    }
  }
  T.put(b, color, { jitter: false });
}

/** The stain the rubbish left on a wall: solid to about y0, with a ragged upper edge at y1. */
function stain(T: Tri, f: Frame, w: number, y0: number, y1: number, seed: number): void {
  const n = Math.max(3, Math.round(w / 2.2));
  const top = (i: number) => y1 - (y1 - y0) * 0.6 * hash(seed, i);
  for (let i = 0; i < n; i++) {
    const a = -w / 2 + (w * i) / n, c = -w / 2 + (w * (i + 1)) / n;
    T.quad(f(a, y0, 0.045), f(c, y0, 0.045), f(c, top(i + 1), 0.045), f(a, top(i), 0.045));
  }
}

// ------------------------------------------------------------------ paint

export interface Paint { stone: number; pale: number; blue: number; red: number; yellow: number; green: number; teal: number; soot: number }

/** The painter's range, bright on a new temple and nearly gone from an old one. */
export function paint(state: State): Paint {
  const stone = state === 'new' ? P.silsilaSandstone : state === 'closed' ? tint(P.silsilaSandstone, -0.015) : state === 'buried' ? tint(P.silsilaSandstone, -0.035) : P.silsilaSandstone;
  const k = state === 'new' ? 0 : state === 'closed' ? 0.55 : 0.8;
  const f = (c: number) => mix(c, stone, k);
  return {
    stone, pale: tint(stone, 0.045), blue: f(P.egyptianBlue), red: f(P.reliefRed), yellow: f(P.reliefYellow), green: f(P.reliefGreen), teal: f(P.faienceBlue),
    soot: state === 'new' ? P.egyptianBlue : mix(0x3a3129, stone, 0.12),
  };
}
const leavesOf = (c: Paint) => [c.blue, c.pale, c.red, c.pale, c.green, c.pale];
/**
 * The colours of relief seen from a little way off: mostly pale ground, the paint worn into the stone.
 * Always seven of them, so that a wall of relief is made of the same pieces in every state.
 */
export const reliefOf = (c: Paint) => {
  const m = (v: number, k: number) => mix(v, c.pale, k);
  return [c.pale, m(c.yellow, 0.45), m(c.red, 0.5), tint(c.pale, 0.03), m(c.teal, 0.55), m(c.yellow, 0.7), m(c.red, 0.72)];
};

// ------------------------------------------------------------------ small mud-brick buildings

/** Bags for a crowd of cheap mud houses, so that the whole village is a few pieces. */
export class Village {
  private readonly bags = new Map<number, Tri>();
  constructor(private readonly b: Builder) {}
  of(c: number): Tri {
    let t = this.bags.get(c);
    if (!t) this.bags.set(c, (t = new Tri()));
    return t;
  }
  /** One flat-roofed room: about 50 triangles. Its door is on local +z, turned `a`. `y` is the ground, and it goes `sink` below. */
  room(x: number, y: number, z: number, w: number, d: number, h: number, a: number, color: number, o: { door?: boolean; win?: number; sink?: number; ruin?: boolean } = {}): this {
    const f = frame(x, y, z, a), T = this.of(color), R = this.of(tint(color, 0.035)), D = this.of(tint(P.nileMud, -0.12));
    const s = o.sink ?? 0.8, lean = 0.035, p = 0.42, t = 0.28, H = h + p;
    const c = (sx: number, sz: number, v: number, inn = 0): Vec3 => f(sx * (w / 2 - lean * v - inn), v, sz * (d / 2 - lean * v - inn));
    const Q: [number, number][] = [[-1, 1], [1, 1], [1, -1], [-1, -1]];
    const low = o.ruin ? h * 0.3 : h;
    for (let i = 0; i < 4; i++) {
      const [ax, az] = Q[i], [bx, bz] = Q[(i + 1) % 4], ha = o.ruin ? H * (0.35 + 0.5 * hash(x, i)) : H, hb = o.ruin ? H * (0.35 + 0.5 * hash(x, (i + 1) % 4)) : H;
      T.quad(c(ax, az, -s), c(bx, bz, -s), c(bx, bz, hb), c(ax, az, ha));
      R.quad(c(ax, az, ha), c(bx, bz, hb), c(bx, bz, hb, t), c(ax, az, ha, t));
      T.quad(c(bx, bz, low, t), c(ax, az, low, t), c(ax, az, ha, t), c(bx, bz, hb, t));
    }
    if (!o.ruin) R.quad(c(-1, 1, h, t), c(1, 1, h, t), c(1, -1, h, t), c(-1, -1, h, t));
    else return this;
    const face = (u: number, v: number, dw: number, dh: number, bag: Tri) => {
      const z0 = (vv: number) => d / 2 - lean * vv + 0.04;
      bag.quad(f(u - dw / 2, v, z0(v)), f(u + dw / 2, v, z0(v)), f(u + dw / 2, v + dh, z0(v + dh)), f(u - dw / 2, v + dh, z0(v + dh)));
    };
    if (o.door !== false) {
      face(w * 0.12, -0.05, 0.85, 1.75, D);
      const L = this.of(P.palmLog);
      L.box(f, w * 0.12 - 0.62, w * 0.12 + 0.62, 1.7, 1.84, d / 2 - 0.1, d / 2 + 0.05);
      for (let i = 0; i < 4; i++) { const u = -w / 2 + (w * (i + 0.5)) / 4; L.box(f, u - 0.07, u + 0.07, h - 0.16, h - 0.02, d / 2 - 0.2, d / 2 + 0.16, true); }
    }
    for (let i = 0; i < (o.win ?? 1); i++) face(-w * 0.24 + i * w * 0.52, h * 0.62, 0.4, 0.32, D);
    return this;
  }
  /** A yard wall from point to point. */
  wall(x0: number, z0: number, x1: number, z1: number, y: number, h: number, color: number, t = 0.35, sink = 0.8): this {
    const L = Math.hypot(x1 - x0, z1 - z0), f = frame((x0 + x1) / 2, y, (z0 + z1) / 2, Math.atan2(-(z1 - z0), x1 - x0));
    this.of(color).box(f, -L / 2, L / 2, -sink, h, -t / 2, t / 2);
    return this;
  }
  /** A bread oven: a low mud dome with a black mouth. */
  oven(x: number, y: number, z: number, a: number, r = 0.6): this {
    const f = frame(x, y, z, a), T = this.of(P.mudPlasterNile), n = 7;
    const ring = (k: number, j: number): Vec3 => { const t = (j / n) * Math.PI * 2, rr = r * [1, 0.82, 0][k]; return f(Math.sin(t) * rr, r * [-0.3, 0.75, 1.15][k], Math.cos(t) * rr); };
    for (let j = 0; j < n; j++) { T.quad(ring(0, j), ring(0, j + 1), ring(1, j + 1), ring(1, j)); T.tri(ring(1, j), ring(1, j + 1), ring(2, j)); }
    this.of(tint(P.nileMud, -0.16)).quad(f(-0.2, 0.08, r + 0.02), f(0.2, 0.08, r + 0.02), f(0.18, 0.42, r - 0.07), f(-0.18, 0.42, r - 0.07));
    return this;
  }
  /** Pigeon pots: rows of jars laid in a low block of mud on a roof. */
  pots(x: number, y: number, z: number, a: number, n = 5): this {
    const f = frame(x, y, z, a), w = n * 0.5;
    this.of(P.mudPlasterNile).box(f, -w / 2, w / 2, 0, 1.35, -0.4, 0.4);
    const D = this.of(tint(P.nileMud, -0.16)), J = this.of(P.terracotta);
    for (let j = 0; j < 2; j++) for (let i = 0; i < n; i++) {
      const u = -w / 2 + (i + 0.5) * 0.5, v = 0.38 + j * 0.55;
      for (const [T, r, e] of [[J, 0.19, 0.42], [D, 0.12, 0.44]] as const) for (let k = 0; k < 4; k++) {
        const q = (m: number): Vec3 => f(u + Math.cos((m + 0.5) * 1.5708) * r, v + Math.sin((m + 0.5) * 1.5708) * r, e);
        if (k < 2) T.tri(q(k * 2), q(k * 2 + 1), q(k * 2 + 2));
      }
    }
    return this;
  }
  /** Bundles of straw and fuel. */
  stack(x: number, y: number, z: number, w = 1.6): this {
    this.of(P.wheatStubble).box(frame(x, y, z, hash(x, z) * 0.6), -w / 2, w / 2, -0.2, 0.7, -0.5, 0.5);
    return this;
  }
  put(): void {
    // fuel stacked on a roof or by a wall is gone from the ruin
    for (const [c, t] of this.bags) {
      if (c === P.wheatStubble) this.b.loose(() => t.put(this.b, c));
      else t.put(this.b, c);
    }
  }
}

// ------------------------------------------------------------------ the precinct

/** The brick wall of Nectanebo's time: outer edge 72 x 90 m (z -48 to 42), 7 m thick, 9 m high, a gap for the gate on the axis. */
export const WALL = { x: 32.5, z0: -44.5, z1: 38.5, t: 6.4, h: 9 };

export function enclosure(b: Builder, state: State): void {
  const { x, z0, z1, t, h } = WALL;
  if (state === 'buried' || state === 'cleared') ridge(b);
  else {
    const o = { low: true, wave: 0.5, section: 12 }, c = P.mudBrickEgypt;
    b.wavyWall(72, h, t, c, { at: [0, 0, z1], gate: { w: 7.8 }, ...o });
    b.wavyWall(72, h, t, c, { at: [0, 0, z0], ...o });
    b.sym((s) => b.wavyWall(z1 - z0 - 5, h, t, c, { at: [s * x, 0, (z0 + z1) / 2], rotY: Math.PI / 2, ...o, section: 13 }));
  }
  if (state === 'buried') return;
  b.sym((s) => {
    b.collider(32, t, { at: [s * 20, 0, z1] });
    b.collider(t, z1 - z0, { at: [s * x, 0, (z0 + z1) / 2] });
  });
  b.collider(72, t, { at: [0, 0, z0] });
}

/** The same wall after a thousand winters: a melted ridge with a few standing lengths, its courses still waving. */
function ridge(b: Builder): void {
  const { x, z0, z1 } = WALL, T = new Tri(), J = new Tri(), U = new Tri();
  const run = (f: Frame, a: number, c: number, sd: number) => {
    const n = Math.round((c - a) / 3.9), X = (i: number) => a + ((c - a) * i) / n;
    const H = (i: number) => {
      const u = X(i) + sd * 37, w = Math.sin(u * 0.13 + sd) + 0.7 * Math.sin(u * 0.29 + sd * 2);
      // every run comes down to one height at the corners, so that the ends meet
      const L = Math.max(Math.abs(a), Math.abs(c)), k = smooth((Math.abs(X(i)) - L + 9) / 6);
      return Math.max(2.4, Math.min(7.9, 4.9 + 1.9 * w + 1.1 * (hash(i, sd) - 0.5))) * (1 - k) + 4.7 * k;
    };
    const wave = (i: number, v: number) => v + 0.4 * Math.sin(X(i) * 0.36 + sd);
    for (let i = 0; i < n; i++) {
      const p = (k: number, y: number, o: number): Vec3 => f(X(k), y, o), h0 = H(i), h1 = H(i + 1);
      for (const s of [1, -1]) {
        const side = (k: number, y: number, hh: number) => s * (3.45 - 0.09 * y - 0.35 * (y / hh) ** 3);
        T.quad(p(i, 0, side(i, 0, h0)), p(i + 1, 0, side(i + 1, 0, h1)), p(i + 1, h1 * 0.84, side(i + 1, h1 * 0.84, h1)), p(i, h0 * 0.84, side(i, h0 * 0.84, h0)));
        U.quad(p(i, h0 * 0.84, side(i, h0 * 0.84, h0)), p(i + 1, h1 * 0.84, side(i + 1, h1 * 0.84, h1)), p(i + 1, h1, s * 1.1), p(i, h0, s * 1.1));
        for (const v of [1.9, 4.1]) {
          const y0 = wave(i, v), y1 = wave(i + 1, v);
          if (y0 > h0 * 0.78 || y1 > h1 * 0.78) continue;
          J.quad(p(i, y0, side(i, y0, h0) + s * 0.05), p(i + 1, y1, side(i + 1, y1, h1) + s * 0.05), p(i + 1, y1 + 0.2, side(i + 1, y1 + 0.2, h1) + s * 0.05), p(i, y0 + 0.2, side(i, y0 + 0.2, h0) + s * 0.05));
        }
      }
      U.quad(p(i, h0, 1.1), p(i + 1, h1, 1.1), p(i + 1, h1, -1.1), p(i, h0, -1.1));
    }
    for (const [i, h] of [[0, H(0)], [n, H(n)]]) T.quad(f(X(i), 0, 3.45), f(X(i), 0, -3.45), f(X(i), h, -1.1), f(X(i), h, 1.1));
  };
  run(frame(0, 0, z1), 4.6, 35.8, 1);
  run(frame(0, 0, z1), -35.8, -4.6, 2);
  run(frame(0, 0, z0), -35.8, 35.8, 3);
  run(frame(x, 0, -3, Math.PI / 2), -39, 39, 4);
  run(frame(-x, 0, -3, Math.PI / 2), -39, 39, 5);
  T.put(b, P.mudBrickEgypt);
  U.put(b, mix(P.mudBrickEgypt, P.mudBrickPale, 0.5));
  J.put(b, tint(P.mudBrickEgypt, -0.07));
}

/** A plain column with a four-sided capital for the rows behind, about 45 triangles. */
function blockColumn(T: Tri, C: Tri, x: number, y: number, z: number, r: number, h: number): void {
  const yc = y + h * 0.66, n = 6;
  for (let k = 0; k < n; k++) {
    const q = (m: number, rr: number, v: number): Vec3 => [x + Math.sin((m / n) * 6.2832) * rr, v, z + Math.cos((m / n) * 6.2832) * rr];
    T.quad(q(k, r, y), q(k + 1, r, y), q(k + 1, r * 0.88, yc), q(k, r * 0.88, yc));
  }
  const f = frame(x, 0, z);
  C.box(f, -r * 1.12, r * 1.12, yc, y + h * 0.83, -r * 1.12, r * 1.12, true);
  C.box(f, -r * 0.8, r * 0.8, y + h * 0.83, y + h * 0.965, -r * 0.8, r * 0.8);
  T.box(f, -r, r, y + h * 0.965, y + h, -r, r, true);
}

/** The stone gate in the river side: the plain one of the thirtieth dynasty, or the taller Roman one with relief. */
export function stoneGate(b: Builder, state: State, roman: boolean): void {
  const c = paint(state), z = WALL.z1, W = 8.2, D = 7.9, H = roman ? 11 : 9.6, dw = 3.2, dh = roman ? 7.4 : 6.6;
  const batter = { front: 0.05, back: 0.05, side: 0 };
  b.batterWall(W, H, D, roman ? c.stone : P.thebanLimestone, {
    at: [0, 0, z], batter, torus: true, cavetto: H * 0.13, leaves: leavesOf(c), cavettoOnly: ['+z', '-z'], disc: { w: 3.4, color: c.blue, spot: c.red },
    door: { w: dw, h: dh, through: true, cavetto: false, frame: c.pale },
  });
  if (roman) for (const s of [1, -1]) for (const e of [1, -1]) relief(b, (x, y, o) => [s * (2.95) + x * e, y, z + e * (D / 2 - 0.05 * y + o)], 1.5, 0.9, 9.6, 1, 6, reliefOf(c));
  // leaves of cedar, folded back against the sides of the passage
  if (state === 'new') b.sym((s) => b.box(0.14, dh * 0.95, dw * 0.46, P.cedarMast, { at: [s * (dw / 2 - 0.1), 0, z - 1.4], jitter: false }));
  b.sym((s) => b.collider((W - dw) / 2, D, { at: [s * (dw / 2 + W / 2) / 2, 0, z] }));
}

export const LAKE = { x: 21.4, z: -26, w: 9.4, d: 13 };

/** The sacred lake beside the temple: stone sides, steps at one end, water at the level of the river. */
export function sacredLake(b: Builder, state: State): void {
  b.tank(LAKE.w, LAKE.d, 2.1, {
    at: [LAKE.x, 0, LAKE.z], sides: ['+z', '-z'], riser: 0.24, tread: 0.4, every: 0, margin: 1.8, water: state === 'cleared' ? 1.75 : 1.2,
    color: P.silsilaSandstoneDark, paving: P.silsilaSandstone, waterColor: P.nileWater, kerb: 0.5,
  });
}

// ------------------------------------------------------------------ the New Kingdom temple

/** The pylon temple: pylon, court, columned hall and sanctuary, 50 m from z = -37 to 13. */
export function newKingdomTemple(b: Builder): void {
  const c = paint('new'), leaves = leavesOf(c), stone = c.stone, wash = tint(P.limewashNile, -0.03);
  const colors = [mix(c.yellow, wash, 0.45), mix(c.red, wash, 0.45), tint(wash, -0.04), mix(c.teal, wash, 0.55), mix(c.yellow, wash, 0.75)];
  // ---- the pylon, limewashed so that the colours tell, with its four masts
  b.pylon(24, 13, 4.6, wash, {
    at: [0, 0, 10.5], masts: 4, mastH: 17.5, pennants: [P.reliefRed, P.linenSail], relief: colors, leaves: [c.blue, wash, c.red, wash],
    gate: { w: 2.8, h: 5.8, color: P.aswanGranite, leaf: P.cedarMast, disc: true },
  });
  // ---- the court: side walls, and a covered walk on papyrus columns down both sides
  const zc = 1.6, dc = 13.4, H = 6.4;
  b.sym((s) => {
    b.batterWall(dc, H, 1.3, stone, { at: [s * 10.2, 0, zc], rotY: (s * Math.PI) / 2, batter: { front: 0.05 }, cavetto: 0.7, cavettoOnly: ['+z'], torus: true });
    relief(b, (x, y, o) => [s * (10.85 - 0.05 * y + o), y, zc - s * x], 11.6, 0.9, 5.6, 9, 3, reliefOf(c));
    b.egyptColumn(0.62, 5.2, c.pale, { at: [s * 6.5, 0.25, 0], xs: [0], zs: [-3.2, 0, 3.2, 6.4], capColor: c.green, capColor2: c.yellow, bands: [c.red, c.blue], shaftBand: c.yellow, low: true });
    b.box(1.15, 0.7, 12.6, c.pale, { at: [s * 6.5, 5.45, 1.7] });
    b.box(4.0, 0.35, 12.6, stone, { at: [s * 7.95, 6.15, 1.7] });
    b.cavetto(12.6, 0.55, stone, { at: [s * 5.95, 6.15, 1.7], facing: s > 0 ? '-x' : '+x', low: true });
  });
  b.box(20, 0.25, 13, tint(c.pale, 0.02), { at: [0, 0, 1.6] });
  // ---- the columned hall: a broad block, its middle aisle raised with stone grilles for windows
  const hz = -12, hd = 14, hh = 7.2, hw = 21;
  if (b.cutaway) {
    // shown open: the roof is off, and the columns of the hall can be seen
    b.sym((s) => {
      b.batterWall(hd, hh, 1.4, stone, { at: [s * (hw / 2 - 0.7), 0, hz], rotY: (s * Math.PI) / 2, batter: { front: 0.05 }, torus: true });
      b.batterWall(8.9, hh, 1.4, stone, { at: [s * 6.05, 0, hz + hd / 2 - 0.7], batter: { front: 0.05 }, torus: true });
      b.batterWall(8.9, hh, 1.2, stone, { at: [s * 6.05, 0, hz - hd / 2 + 0.6], batter: 0 });
      b.egyptColumn(0.62, 6.2, c.pale, { at: [s * 6.2, 0.2, hz], xs: [-1.5, 1.8], zs: [-3.4, 0, 3.4], low: true, capColor: c.green, bands: [c.red, c.blue], shaftBand: c.yellow });
      b.egyptColumn(0.72, 8.4, c.pale, { at: [s * 1.95, 0.2, hz], zs: [-3.6, 0, 3.6], form: 'papyrus-open', capColor: c.green, capColor2: c.teal, bands: [c.red, c.blue, c.yellow], shaftBand: c.yellow });
      b.box(1.2, 0.6, hd - 0.6, c.pale, { at: [s * 1.95, 8.6, hz] });
    });
    b.box(3.4, hh - 4.6, 1.4, stone, { at: [0, 4.6, hz + hd / 2 - 0.75] });
    b.box(hw - 1, 0.2, hd - 1, c.pale, { at: [0, 0, hz] });
  } else {
    b.batterWall(hw, hh, hd, stone, { at: [0, 0, hz], batter: 0.05, cavetto: 0.85, torus: true, door: { w: 2.2, h: 4.6, color: P.cedarMast, frame: P.aswanGranite, disc: true, cavetto: true } });
    b.batterWall(6.4, 2.1, hd - 1.6, c.pale, { at: [0, hh + 0.4, hz], batter: 0.02, cavetto: 0.5, torus: true });
    const G = new Tri();
    b.sym((s) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const z = hz - 4.8 + i * 3.2 - 0.6 + j * 0.4; G.quad([s * 3.2, hh + 1.05, z - 0.12], [s * 3.2, hh + 1.05, z + 0.12], [s * 3.18, hh + 2.1, z + 0.12], [s * 3.18, hh + 2.1, z - 0.12]); } });
    G.put(b, tint(stone, -0.36), { jitter: false });
  }
  b.sym((s) => {
    relief(b, (x, y, o) => [s * (10.5 - 0.05 * y + o), y, hz - s * x], 12.2, 0.9, 6.2, 9, 3, reliefOf(c));
    relief(b, (x, y, o) => [s * 5.4 + x, y, hz + hd / 2 - 0.05 * y + o], 5.6, 0.9, 5.4, 4, 3, reliefOf(c));
  });
  // ---- the rooms of the god: lower again, the boat shrine and the sanctuary under one roof
  const sz = -28, sd = 18;
  b.batterWall(17, 5.6, sd, stone, { at: [0, 0, sz], batter: 0.05, cavetto: 0.7, torus: true });
  b.batterWall(6.4, 0.9, 13, c.pale, { at: [0, 5.9, sz], batter: 0.02 });
  b.sym((s) => relief(b, (x, y, o) => [s * (8.5 - 0.05 * y + o), y, sz - s * x], 15.6, 0.8, 4.8, 11, 3, reliefOf(c)));
  relief(b, (x, y, o) => [-x, y, sz - sd / 2 + 0.05 * y - o], 14.6, 0.8, 4.8, 9, 3, reliefOf(c));
  // ---- in front: obelisks of pink granite, one on each side of the way
  b.lasting(() => b.sym((s) => b.obelisk(9.4, P.aswanGranite, { at: [s * 3.9, 0, 15.6], tip: P.giltElectrum, marks: tint(P.aswanGranite, -0.12), plinthColor: P.aswanGranite })));
  // ---- solid for walkers, open along the axis as far as the hall
  b.sym((s) => {
    b.collider(10.4, 4.6, { at: [s * 6.9, 0, 10.5] });
    b.collider(1.3, dc, { at: [s * 10.2, 0, zc] });
    b.collider(1.2, 1.2, { at: [s * 3.9, 0, 15.6] });
  });
  b.collider(21, 32, { at: [0, 0, -21] });
}

/** Long vaulted stores of mud brick on the -X side. */
export function templeStores(b: Builder): void {
  b.brickVault(3.3, 12, 1.7, P.mudBrickEgypt, { at: [-21.6, 0, -27], n: 4, walls: 1.7, front: { kind: 'door', w: 0.9, h: 1.8 }, low: true, wallColor: P.mudPlasterNile });
  b.collider(13.2, 12, { at: [-21.6, 0, -27] });
}

/** Houses of the priests and a yard, on the -X side of the temple. */
export function priestsHouses(b: Builder): void {
  const V = new Village(b), a = Math.PI / 2;
  V.room(-25.2, 0, -11, 5, 6.4, 3, a, P.limewashNile, { win: 2 }).room(-25.2, 0, -4.4, 5.6, 6.2, 5.4, a, P.mudPlasterNile, { win: 2 }).room(-25, 0, 2, 5, 5.6, 2.9, a, P.limewashNile, { win: 1 });
  V.room(-24.6, 3.3, -11.8, 2.8, 2.6, 2.1, a, P.limewashNile, { win: 0, sink: 0.3 });
  V.wall(-22, 5.2, -16.4, 5.2, 0, 1.7, P.mudPlasterNile).wall(-16.4, 5.2, -16.4, -1.4, 0, 1.7, P.mudPlasterNile).wall(-16.4, -4, -16.4, -14.2, 0, 1.7, P.mudPlasterNile).wall(-16.4, -14.2, -28, -14.2, 0, 1.7, P.mudPlasterNile);
  V.oven(-18, 0, -12.6, 0).oven(-19.6, 0, -12.7, 0).stack(-18.2, 0, 3.8);
  V.put();
  b.collider(6, 20, { at: [-25.2, 0, -4.4] });
}

// ------------------------------------------------------------------ the birth houses

/** The birth house of Nectanebo's time: at right angles to the axis, its porch towards it (x 15.5 to 28, z 13.8 to 21.8). */
export function firstBirthHouse(b: Builder, state: State): void {
  const c = paint(state);
  b.group({ at: [21.75, 0, 17.8], rotY: -Math.PI / 2 }, () => {
    b.batterWall(8, 4.7, 9.1, c.stone, { at: [0, 0, -1.7], batter: 0.06, torus: true, cavetto: 0.7, door: { w: 1.3, h: 2.8, color: P.cedarMast, frame: c.pale, disc: { color: c.blue, spot: c.red } } });
    b.sym((s) => {
      relief(b, (x, y, o) => [s * (4 - 0.06 * y + o), y, -1.7 - s * x], 7.8, 0.8, 4.1, 6, 2, reliefOf(c));
      b.batterWall(0.9, 4.1, 3.4, c.stone, { at: [s * 3.45, 0, 4.4], batter: 0.03 });
      b.egyptColumn(0.36, 4.1, c.pale, { at: [s * 1.15, 0, 5.6], form: 'papyrus-open', low: true, capColor: c.green, bands: [c.red, c.blue] });
      b.batterWall(1.5, 1.9, 0.3, c.pale, { at: [s * 2.25, 0, 5.6], batter: 0 });
    });
    b.box(7.6, 0.6, 3.5, c.pale, { at: [0, 4.1, 4.4] });
    b.cavetto(7.6, 0.6, c.stone, { at: [0, 4.7, 4.4], d: 3.5, only: ['+z', '+x', '-x'], low: true });
    if (state === 'cleared' || state === 'closed') b.sym((s) => hacked(b, (x, y, o) => [s * (4 - 0.06 * y + o), y, -1.7 - s * x], 7.6, 1.0, 2.6, 5, 40 + s, tint(c.stone, -0.07)));
  });
  if (state !== 'buried') b.collider(12.5, 8, { at: [21.75, 0, 17.8] });
}

/** The larger birth house of Trajan's time: a closed sanctuary in a walk of columns (x 10 to 28.4, z 23.4 to 33.8). */
export function romanBirthHouse(b: Builder, state: State): void {
  const c = paint(state), base = 0.9, X = 4.3, Z = 8.2, r = 0.42, colH = 4.9;
  b.group({ at: [19.2, 0, 28.6], rotY: -Math.PI / 2 }, () => {
    b.box(X * 2 + 1.8, base, Z * 2 + 2, c.stone);
    b.stairs(2.4, base, 1.3, 4, c.pale, { at: [0, 0, Z + 1.6] });
    b.batterWall(5.4, 6.3, 12.4, c.stone, { at: [0, base, -1.6], batter: 0.05, torus: true, cavetto: 0.7, door: { w: 1.3, h: 3, color: P.cedarMast, frame: c.pale, disc: { color: c.blue, spot: c.red } } });
    b.sym((s) => relief(b, (x, y, o) => [s * (2.7 - 0.05 * (y - base) + o), y, -1.6 - s * x], 11.6, base + 0.7, base + 4.6, 7, 3, reliefOf(c)));
    const zs = [-Z, -4.92, -1.64, 1.64, 4.92, Z];
    b.sym((s) => {
      for (const z of [-Z, Z]) b.batterWall(1.05, colH, 1.05, c.stone, { at: [s * X, base, z], batter: 0.02 });
      b.egyptColumn(r, colH, c.pale, { at: [s * 1.45, base, Z], form: 'composite', variety: 1, low: true, capColor: c.green, capColor2: c.teal, bands: [c.red, c.blue], abacusColor: c.pale });
      b.egyptColumn(r, colH, c.pale, { at: [s * X, base, 0], zs: zs.slice(1, 5), form: 'composite', low: true, capColor: c.green, capColor2: c.teal, abacusColor: c.pale });
      b.egyptColumn(r, colH, c.pale, { at: [s * 1.45, base, -Z], form: 'composite', low: true, capColor: c.green, capColor2: c.teal, abacusColor: c.pale });
      // plain half-height walls between the columns
      for (let i = 0; i < 5; i++) b.box(0.3, 2.1, 3.28 - 0.8, c.stone, { at: [s * X, base, (zs[i] + zs[i + 1]) / 2] });
      for (const z of [-Z, Z]) b.box(1.9, 2.1, 0.3, c.stone, { at: [s * 2.85, base, z] });
      b.box(0.95, 0.65, Z * 2 - 0.95, c.pale, { at: [s * X, base + colH, 0] });
    });
    b.box(2.1, 2.1, 0.3, c.stone, { at: [0, base, -Z] });
    for (const z of [-Z, Z]) b.box(X * 2 + 0.95, 0.65, 0.95, c.pale, { at: [0, base + colH, z] });
    const y = base + colH + 0.65, W = X * 2 + 0.95, D = Z * 2 + 0.95;
    b.box(W, 0.25, 4.1, c.stone, { at: [0, y, D / 2 - 2.05] });
    b.box(W, 0.25, 1.2, c.stone, { at: [0, y, -D / 2 + 0.6] });
    b.sym((s) => b.box(2.35, 0.25, D - 5.3, c.stone, { at: [s * (W / 2 - 1.175), y, -1.45] }));
    b.cavetto(W, 0.8, c.stone, { at: [0, y, 0], d: D, lid: false, low: true });
  });
  if (state !== 'buried') b.collider(18.4, 10.4, { at: [19.2, 0, 28.6] });
}

// ------------------------------------------------------------------ the great late temple

/** Heights every state and every house on the roof is set from. */
export const GREAT = { roof: 8.2, frontRoof: 10.7, colBase: 0.3 };

export interface GreatOpts {
  /** The columned front hall, added under Tiberius. */
  pronaos: boolean;
  /** Whether Lelorrain's hole is in the roof chapel, and whether new slabs close it and the other gaps. */
  hole?: boolean;
  mended?: boolean;
  /** The hole closed again with the plaster copy of the zodiac: a darker panel in the ceiling slabs. */
  copy?: boolean;
  /** One ceiling of the front hall cleaned from black to blue. */
  cleaned?: boolean;
}

/** Sandstone, 50 m from z = -37 to 13: the temple proper, its high outer wall with the corridor behind, and the front hall. */
export function greatTemple(b: Builder, state: State, o: GreatOpts): void {
  const c = paint(state), old = state !== 'new', leaves = leavesOf(c), rel = reliefOf(c), R = GREAT.roof;
  const dark = tint(c.stone, -0.38);
  // ---- the house of the god: hall, halls of offerings, sanctuary and its ring of chapels, one block
  const NW = 18.4, ND = 34, nb = 0.05;
  b.batterWall(NW, R, ND, c.stone, { at: [0, 0, 0.6 - ND / 2], batter: nb, torus: true, door: { w: 2.4, h: 5, color: old ? dark : P.cedarMast, frame: c.pale, disc: { color: c.blue, spot: c.red }, reveal: 0.9 } });
  b.cavetto(NW - 2 * nb * R, 0.9, c.stone, { at: [0, R, 0.6 - ND / 2], d: ND - 2 * nb * R, lid: false, low: true });
  b.sym((s) => relief(b, (x, y, u) => [s * 5.3 + x, y, 0.6 - nb * y + u], 6.4, 0.9, 7.2, 4, 4, rel));
  // ---- the high outer wall, plain but for its relief, with the corridor between
  const X = 12, Z0 = -37, H = 6.7, wt = 0.06, th = 1.25;
  {
    const T = new Tri(), I = new Tri(), U = new Tri();
    const out = (sx: number, back: boolean, y: number): Vec3 => [sx * (X - wt * y), y, back ? Z0 + wt * y : 0];
    const inn = (sx: number, back: boolean, y: number): Vec3 => [sx * (X - th), y, back ? Z0 + th : 0];
    const path: [number, boolean][] = [[1, false], [1, true], [-1, true], [-1, false]];
    for (let i = 0; i < 3; i++) {
      const p = path[i], q = path[i + 1];
      T.quad(out(...p, 0), out(...q, 0), out(...q, H), out(...p, H));
      I.quad(inn(...q, 0), inn(...p, 0), inn(...p, H), inn(...q, H));
      U.quad(out(...p, H), out(...q, H), inn(...q, H), inn(...p, H));
    }
    for (const s of [1, -1]) T.quad([s * X, 0, 0], [s * 9, 0, 0], [s * 9, H, 0], [s * (X - wt * H), H, 0]);
    T.put(b, c.stone); I.put(b, tint(c.stone, -0.04)); U.put(b, c.pale);
  }
  const tx = (X - wt * H) * 2, z0 = Z0 + wt * H;
  b.cavetto(tx, 0.75, c.stone, { at: [0, H, z0 / 2], d: -z0, only: ['+x', '-x', '-z'], lid: false, low: true });
  const flank = (s: number): Frame => (x, y, u) => [s * (X - wt * y + u), y, Z0 / 2 - s * x];
  const rear: Frame = (x, y, u) => [-x, y, Z0 + wt * y - u];
  b.sym((s) => relief(b, flank(s), 34, 1.0, 6.0, 15, 3, rel));
  // the back wall: rows of offering bearers either side, and in the middle the emblem people outside could pray to
  b.sym((s) => relief(b, (x, y, u) => rear(s * 6.9 + x, y, u), 7.4, 1.0, 6.0, 4, 3, rel));
  relief(b, rear, 4.4, 1.0, 5.6, 1, 1, [c.pale]);
  relief(b, rear, 2.2, 2.4, 4.6, 1, 1, [c.yellow], 0.07);
  // lion spouts, which throw the rare rain clear of the reliefs
  const L = new Tri();
  b.sym((s) => { for (let i = 0; i < 5; i++) { const x = -14 + i * 7; L.box(flank(s), x - 0.24, x + 0.24, 6.1, 6.6, 0, 0.95, true); } });
  L.put(b, c.pale);
  // ---- on the roof: stair heads, two chapels of Osiris, the raised roof of the inner hall, and the kiosk
  const top = tint(c.pale, 0.015);
  b.batterWall(6.2, 2.3, 9.4, c.stone, { at: [-4.7, R, -26], batter: 0.03, torus: true, door: { w: 1, h: 1.7, color: dark, cavetto: false } });
  b.batterWall(3.6, 2.1, 6.4, c.stone, { at: [6.2, R, -5.6], batter: 0.03, torus: true, door: { w: 0.95, h: 1.7, color: dark, cavetto: false } });
  b.batterWall(3.4, 1.7, 5.4, c.stone, { at: [-6.4, R, -6], batter: 0.03, door: { w: 0.95, h: 1.5, color: dark, cavetto: false } });
  b.batterWall(6.4, 0.7, 9.6, top, { at: [0, R, -8], batter: 0.02 });
  {
    const k: Vec3 = [4.6, R, -27], e = 2.7, xs = [-e, -0.9, 0.9, e];
    b.box(e * 2 + 0.9, 0.18, e * 2 + 0.9, c.pale, { at: k });
    const KS = new Tri(), KC = new Tri();
    for (const u of xs) for (const v of xs) if (Math.abs(u) === e || Math.abs(v) === e) blockColumn(KS, KC, k[0] + u, R + 0.18, k[2] + v, 0.31, 3);
    KS.put(b, tint(c.pale, 0.01)); KC.put(b, mix(c.pale, c.yellow, 0.35));
    const S = new Tri(), f = frame(k[0], R + 0.18, k[2]);
    for (let i = 0; i < 3; i++) for (const s of [1, -1]) {
      const a = xs[i] + 0.27, d = xs[i + 1] - 0.27;
      if (!(i === 1 && s === 1)) S.box(f, a, d, 0, 1.3, s * e - 0.12, s * e + 0.12);
      S.box(f, s * e - 0.12, s * e + 0.12, 0, 1.3, a, d);
    }
    for (const s of [1, -1]) { S.box(f, -e - 0.32, e + 0.32, 3, 3.4, s * e - 0.32, s * e + 0.32, true); S.box(f, s * e - 0.32, s * e + 0.32, 3, 3.4, -e + 0.32, e - 0.32, true); }
    S.put(b, c.pale);
    b.cavetto(e * 2 + 0.64, 0.5, c.stone, { at: [k[0], R + 3.58, k[2]], d: e * 2 + 0.64, lid: false, low: true });
  }
  // ---- the front hall: solid sides, six columns across and four deep, half-height walls between the front ones
  if (o.pronaos) {
    const W = 26, FH = 10.3, D = 13, y0 = GREAT.colBase, pb = 0.045, colH = 9;
    b.box(W - 1, y0, D + 0.6, c.pale, { at: [0, 0, D / 2 + 0.4] });
    b.sym((s) => {
      b.batterWall(D, FH, 1.9, c.stone, { at: [s * (W / 2 - 0.95), 0, D / 2 + 0.25], rotY: (s * Math.PI) / 2, batter: { front: pb, side: 0.02 }, torus: true });
      relief(b, (x, y, u) => [s * (W / 2 - pb * y + u), y, D / 2 + 0.25 - s * x], 11.6, 1.0, 9.2, 6, 5, rel);
    });
    const xs = [2.15, 5.65, 9.0], zs = [12.1, 8.9, 5.7, 2.5];
    b.sym((s) => {
      xs.forEach((x) => b.egyptColumn(0.82, colH, c.pale, { at: [s * x, y0, zs[0]], form: 'hathor', capColor: tint(c.pale, 0.03), capColor2: c.blue, bands: [c.red, c.blue], shaftBand: c.yellow }));
    });
    const RS = new Tri(), RC = new Tri();
    for (const z of state === 'buried' ? zs.slice(1, 2) : zs.slice(1)) for (const x of xs) for (const s of [1, -1]) blockColumn(RS, RC, s * x, y0, z, 0.8, colH);
    RS.put(b, c.pale); RC.put(b, tint(c.pale, 0.03));
    const line = [-11.75, ...xs.map((x) => -x).reverse(), ...xs, 11.75];
    // (under the mound they would never be seen)
    if (state !== 'buried') b.screenWall(0, 4.3, c.stone, { at: [0, y0, zs[0]], xs: line, gap: 0.72, t: 0.5, door: true, doorH: 6.6, doorColor: c.pale, panel: [c.teal, c.yellow], frieze: c.yellow });
    // beams over each row, the slabs above, and the wall that carries the roof over the older front behind
    for (const z of zs) b.box(W - 3.2, 1, 1.25, c.pale, { at: [0, y0 + colH, z] });
    b.box(W - 2.6, 0.4, D - 0.5, top, { at: [0, FH, D / 2 + 0.25] });
    b.box(W - 1.4, FH - 6.3, 0.7, c.stone, { at: [0, 6.3, 0.62] });
    zs.slice(0, 3).forEach((z, i) => b.box(W - 4, 0.05, 1.8, i === 0 && o.cleaned ? P.egyptianBlue : c.soot, { at: [0, FH - 0.07, z - 1.6], jitter: false }));
    b.cavetto(W - 2 * pb * FH, 1.4, c.stone, { at: [0, FH, D / 2 + 0.25], d: D - 0.4, lid: false, leaves, leafW: 1.2, low: true, disc: { w: 4.2, color: c.yellow, spot: c.red } });
    if (old && state !== 'buried') {
      b.sym((s) => hacked(b, (x, y, u) => [s * (W / 2 - pb * y + u), y, D / 2 - s * x], 11, 1.2, 4.2, 7, 11 + s, tint(c.stone, -0.075)));
      // the smooth fields of the front walls, roughened too
      const F = new Tri();
      line.slice(0, -1).forEach((x, i) => { if (i === 3) return; const m = (x + line[i + 1]) / 2, w = 0.75; for (let k = 0; k < 3; k++) { const u = m + (hash(i, k) - 0.5) * 0.8, v = 1.3 + k * 0.75; F.quad([u - w / 2, v, 12.42], [u + w * 0.4, v + 0.12, 12.42], [u + w / 2, v + 0.7, 12.42], [u - w * 0.3, v + 0.6, 12.42]); } });
      F.put(b, tint(c.stone, -0.07), { jitter: false });
    }
  }
  // ---- what the later centuries did
  if (old && state !== 'buried') b.sym((s) => hacked(b, flank(s), 33, 1.2, 4.0, 15, 21 + s, tint(c.stone, -0.075)));
  if (state === 'cleared') {
    const T = new Tri();
    b.sym((s) => {
      stain(T, flank(s), 36, 3.6, 5.6, 3 + s);
      stain(T, (x, y, u) => [s * (13 - 0.045 * y + u), y, 6.75 - s * x], 12.4, 3.9, 5.6, 8 + s);
    });
    stain(T, rear, 23, 3.8, 5.8, 17);
    T.put(b, mix(P.nileMud, c.stone, 0.55), { jitter: false });
  }
  const gap = (w: number, d: number, x: number, y: number, z: number) => b.box(w, 0.05, d, o.mended ? tint(P.thebanLimestone, 0.02) : tint(c.stone, -0.45), { at: [x, y, z], jitter: false });
  if (state === 'buried' || state === 'cleared') {
    if (state === 'cleared') { gap(2.2, 4.6, 6.3, R, -17); gap(1.6, 3.4, -7.0, R, -15.5); }
    if (o.hole && !o.copy) b.box(2.5, 0.05, 2.5, tint(c.stone, -0.45), { at: [-4.7, R + 2.3, -27.2], jitter: false });
    if (o.hole && o.copy) {
      b.box(2.9, 0.05, 2.9, tint(P.thebanLimestone, 0.02), { at: [-4.7, R + 2.3, -27.2], jitter: false });
      b.box(2.5, 0.05, 2.5, mix(c.stone, c.soot, 0.55), { at: [-4.7, R + 2.33, -27.2], jitter: false });
    }
  }
  // ---- walkers: the outer wall is solid, the front hall open through its doorway
  if (state === 'buried') return;
  b.collider(24, 37.6, { at: [0, 0, -18.2] });
  if (o.pronaos) b.sym((s) => {
    b.collider(1.9, 13, { at: [s * 12.05, 0, 6.75] });
    b.collider(10, 0.8, { at: [s * 6.4, 0, 12.1] });
  });
}

// ------------------------------------------------------------------ the basilica built of temple stone

export const BASILICA = { x: -17.8, z: 22.6, L: 21, W: 12.4, h: 5.2 };

/** A small church across the forecourt: door to the axis, three-apsed sanctuary at the far end, inside straight outer walls. */
export function basilica(b: Builder, state: State, roofed: boolean): void {
  const { x, z, L, W, h } = BASILICA;
  const stone = state === 'closed' ? mix(P.silsilaSandstone, P.thebanLimestone, 0.45) : mix(P.silsilaSandstone, P.thebanLimestone, 0.3), pale = tint(stone, 0.04), t = 0.8;
  // local frame: +z is the door end, towards the axis of the temple; the altar is at -z
  b.group({ at: [x, 0, z], rotY: Math.PI / 2 }, () => {
    const F = frame(0, 0, 0), T = new Tri(), D = new Tri(), C = new Tri(), I = new Tri();
    T.box(F, -W / 2, W / 2, 0, h, -L / 2, -L / 2 + t);
    for (const s of [1, -1]) {
      T.box(F, s > 0 ? W / 2 - t : -W / 2, s > 0 ? W / 2 : -W / 2 + t, 0, h, -L / 2 + t, L / 2 - t);
      T.box(F, s > 0 ? 0.9 : -W / 2, s > 0 ? W / 2 : -0.9, 0, h, L / 2 - t, L / 2);
      // small high windows
      for (let i = 0; i < 5; i++) { const u = -2.8 + i * 2.6; D.quad([s * (W / 2 + 0.02), 3.5, u - 0.28], [s * (W / 2 + 0.02), 3.5, u + 0.28], [s * (W / 2 + 0.02), 4.4, u + 0.28], [s * (W / 2 + 0.02), 4.4, u - 0.28]); }
      D.quad([s * 3.7 - 0.3, 3.3, L / 2 + 0.02], [s * 3.7 + 0.3, 3.3, L / 2 + 0.02], [s * 3.7 + 0.3, 4.3, L / 2 + 0.02], [s * 3.7 - 0.3, 4.3, L / 2 + 0.02]);
    }
    T.box(F, -0.9, 0.9, 2.9, h, L / 2 - t, L / 2, true);
    T.put(b, stone); D.put(b, tint(stone, -0.4), { jitter: false });
    // door frame made from two reused jambs with relief on them, now sideways
    b.sym((s) => b.box(0.4, 2.9, 0.25, pale, { at: [s * 1.05, 0, L / 2 + 0.1] }));
    b.box(2.7, 0.45, 0.28, pale, { at: [0, 2.9, L / 2 + 0.1] });
    relief(b, (u, v, q) => [-3.6 + u, v, L / 2 + q], 2.6, 0.5, 1.5, 3, 1, [mix(P.reliefRed, stone, 0.7), mix(P.faienceBlue, stone, 0.7)]);
    // columns of the nave, five on a side
    for (const s of [1, -1]) for (let i = 0; i < 5; i++) {
      const u = 7.4 - i * 2.35, g = [s * 2.6, 0, u] as Vec3;
      C.box((a, v, q) => [g[0] + a, v, g[2] + q], -0.38, 0.38, 0, 0.3, -0.38, 0.38);
      for (let k = 0; k < 6; k++) {
        const q = (m: number, r: number, v: number): Vec3 => [g[0] + Math.sin((m / 6) * 6.2832) * r, v, g[2] + Math.cos((m / 6) * 6.2832) * r];
        C.quad(q(k, 0.27, 0.3), q(k + 1, 0.27, 0.3), q(k + 1, 0.23, 3.2), q(k, 0.23, 3.2));
        C.quad(q(k, 0.23, 3.2), q(k + 1, 0.23, 3.2), q(k + 1, 0.42, 3.75), q(k, 0.42, 3.75));
      }
      C.tri([g[0] - 0.4, 3.75, g[2] - 0.4], [g[0] + 0.4, 3.75, g[2] - 0.4], [g[0], 3.75, g[2] + 0.4]);
    }
    C.put(b, pale);
    // the clover of three apses, thick-walled, within the rectangle
    const c0: Vec3 = [0, 0, -6.7], r = 2.35, H3 = 4.4;
    for (const a0 of [Math.PI, Math.PI / 2, -Math.PI / 2]) {
      const cx = c0[0] + Math.sin(a0) * 1.55, cz = c0[2] + Math.cos(a0) * 1.05, n = 7;
      for (let k = 0; k < n; k++) {
        const q = (m: number, rr: number, v: number): Vec3 => { const a = a0 - Math.PI / 2 + (m / n) * Math.PI; return [cx + Math.sin(a) * rr, v, cz + Math.cos(a) * rr]; };
        I.quad(q(k, r - 0.45, 0), q(k + 1, r - 0.45, 0), q(k + 1, r - 0.45, H3), q(k, r - 0.45, H3));
        I.quad(q(k, r, 0), q(k + 1, r, 0), q(k + 1, r, H3), q(k, r, H3));
        I.quad(q(k, r - 0.45, H3), q(k + 1, r - 0.45, H3), q(k + 1, r, H3), q(k, r, H3));
      }
    }
    I.put(b, tint(stone, 0.02));
    b.box(W - 1.6, 0.14, L - 1.6, tint(pale, 0.02), { jitter: false });
    if (roofed) {
      const clay = P.mudPlasterNile;
      b.sym((s) => b.box(3.3, 0.35, 15.6, clay, { at: [s * (W / 2 - 1.75), h, 2.5] }));
      b.sym((s) => b.box(0.55, 2.4, 13.2, stone, { at: [s * 2.6, 3.75 + 0.05, 3.4] }));
      const N = new Tri();
      b.sym((s) => { for (let i = 0; i < 5; i++) { const u = -1.6 + i * 2.35; N.quad([s * 2.895, 5.62, u - 0.25], [s * 2.895, 5.62, u + 0.25], [s * 2.895, 6.1, u + 0.25], [s * 2.895, 6.1, u - 0.25]); } });
      N.put(b, tint(stone, -0.42), { jitter: false });
      b.box(5.75, 1.05, 0.5, stone, { at: [0, h, L / 2 - 0.35] });
      b.box(6.6, 0.2, 14.2, P.palmLog, { at: [0, 6.2, 3.3] });
      b.gable(6.6, 14.2, 0.95, clay, { at: [0, 6.38, 3.3], ridge: 'z', overhang: 0.1, thick: 0.12, wall: stone });
      // the sanctuary: a square lantern with a low pyramid roof, half-domes hidden by the flat roof round it
      b.box(W - 0.4, 0.35, 5.4, clay, { at: [0, h, -7.7] });
      b.box(5, 2.1, 4.6, stone, { at: [0, h + 0.1, -6.5] });
      b.pyramid(5, 4.6, 1.1, clay, { at: [0, h + 2.2, -6.5], overhang: 0.2 });
      b.sym((s) => b.panel(0.6, 0.9, tint(stone, -0.42), { at: [s * 2.5, h + 0.85, -6.5], facing: s > 0 ? '+x' : '-x' }));
    }
  });
  if (state !== 'buried') {
    b.sym((s) => b.collider(L, t, { at: [x, 0, z + s * (W / 2 - t / 2)] }));
    b.collider(6.4, W, { at: [x - L / 2 + 3.2, 0, z] });
    b.sym((s) => b.collider(t, W / 2 - 0.9, { at: [x + L / 2 - t / 2, 0, z + s * (W / 4 + 0.45)] }));
  }
}

// ------------------------------------------------------------------ the mound

/** Height of the rubbish at a point when the temple was a village (up to about 5 m, a little more against the back wall). */
export function buriedHeight(x: number, z: number): number {
  const edge = smooth((36.2 - Math.abs(x)) / 9.5) * smooth((48.4 + z) / 9) * smooth((41.9 - z) / 10);
  const lump = 0.45 * Math.sin(x * 0.33 + 1.3) * Math.cos(z * 0.27) + 0.3 * Math.sin(z * 0.61 + x * 0.17);
  let h = (5.0 + lump) * edge;
  if (z < 0) h += 1.15 * smooth(-z / 6) * smooth((22 - Math.abs(x)) / 9) * edge; // it leans against the temple's sides
  // a trodden way in through the gate, and the hollow the diggers of old earth have left on the -X side
  const way = smooth(1 - Math.abs(x) / 5.5) * smooth((z - 16) / 10);
  h *= 1 - 0.3 * way;
  const pit = Math.exp(-(((x + 16.6) / 4.2) ** 2) - ((z + 19) / 4.4) ** 2);
  h *= 1 - 0.88 * pit;
  return Math.max(0, h);
}

/** Height of what the diggers left standing: the rim against the broken wall, cut back unevenly. */
export function rimHeight(x: number, z: number): number {
  const wob = 1.4 * Math.sin(z * 0.31) + 0.9 * Math.sin(z * 0.83 + 1);
  // the inner edge of the cut, side by side: tight where something stands near the wall
  const west = z > 11 ? 28.6 : z > 6 ? 28.6 - (11 - z) * 1.3 : 21.4 + wob;
  const east = z > 11 || z < -15 ? 28.7 : 22.6 + wob;
  const inX = x < 0 ? -x - west : x - east, inBack = -39.2 - z, inFront = Math.abs(x) > 7 ? z - 35 : -9;
  const inside = Math.max(inX, inBack, inFront);
  const cut = smooth(inside / 2.6);
  const out = smooth((36.2 - Math.abs(x)) / 5) * smooth((48.3 + z) / 5) * smooth((41.9 - z) / 4);
  const lump = 0.4 * Math.sin(x * 0.4 + z * 0.23) + 0.3 * Math.sin(z * 0.57);
  return Math.max(0, (4.5 + lump) * cut * out);
}

/** The surface of a mound as a net of triangles in three earths. Cells for which `skip` is true are left out. */
export function mound(b: Builder, height: (x: number, z: number) => number, step: number, skip: (x: number, z: number) => boolean): void {
  const nx = Math.round(72 / step), nz = Math.round(96 / step), sx = 72 / nx, sz = 96 / nz;
  const cols = [P.mudBrickPale, tint(P.mudBrickPale, -0.03), mix(P.mudBrickPale, P.nileMud, 0.3)], bags = cols.map(() => new Tri());
  const pt = (i: number, j: number): Vec3 => { const x = -36 + i * sx, z = -48 + j * sz, h = height(x, z); return [x, h > 0.05 ? h : -0.04, z]; };
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const q = [pt(i, j), pt(i, j + 1), pt(i + 1, j + 1), pt(i + 1, j)] as const;
    if (q.every((v) => v[1] <= 0) || skip(-36 + (i + 0.5) * sx, -48 + (j + 0.5) * sz)) continue;
    const steep = Math.max(...q.map((v) => v[1])) - Math.min(...q.map((v) => v[1])) > step * 0.6;
    const T = bags[steep ? 2 : hash(i, j) < 0.4 ? 1 : 0];
    if ((i + j) % 2) { T.tri(q[0], q[1], q[2]); T.tri(q[0], q[2], q[3]); } else { T.tri(q[0], q[1], q[3]); T.tri(q[1], q[2], q[3]); }
  }
  b.solid(() => bags.forEach((t, i) => t.put(b, cols[i])));
}
