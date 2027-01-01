import * as THREE from 'three';
import { P, mix, tint, type Builder } from '@ah/kit';

/*
 * Helpers for Spring, Fountain and Aqueduct, and the parts of the great spring that four stages share.
 *
 * The great spring (`spring-caves`, `peirene-court`, `peirene-triconch`, `fountain-dig`) is one place. The rock, the
 * six chambers, the basins and the tanks are drawn here once with fixed numbers, so that they stay where they are
 * while the fronts and courts before them change. The court is at y = 0. +Z is north and down the slope, +X is west;
 * the archaeologists' Chamber I is the one furthest to +X.
 *
 *   z  9.6         north side of the Roman court (its apse goes on to 15.6)
 *   z -4.4         face of the rock and of the Roman front
 *   z -4.6..-7.0   six chambers under the ledge
 *   z -7.25..-8.7  dipping basins
 *   z -9.1..-13.3  four tanks (20 to 26 m long in fact)
 *   z -13.3..-16   solid rock; its top is a terrace 4.6 m above the court
 */

export type V = [number, number, number];
export type V2 = [number, number];
/** x0, x1, y0, y1, z0, z1. */
export type Bx = [number, number, number, number, number, number];
type Look = { mat?: 'matte' | 'glass'; jitter?: boolean; glow?: boolean };
export const J = { jitter: false as const };
export const PI = Math.PI;

/** A fixed ragged number between 0 and 1. */
export const hash = (i: number, j = 0): number => {
  const v = Math.sin(i * 127.1 + j * 311.7 + 9.1) * 43758.5453;
  return v - Math.floor(v);
};

/** A bag of triangles that becomes one piece of the model. `frame` moves and turns whatever is put in after it. */
export class Bag {
  p: number[] = [];
  private f = [0, 0, 0, 1, 0];
  frame(x = 0, y = 0, z = 0, r = 0): this { this.f = [x, y, z, Math.cos(r), Math.sin(r)]; return this; }
  private v([X, Y, Z]: V): void { const [x, y, z, c, s] = this.f; this.p.push(x + c * X + s * Z, y + Y, z - s * X + c * Z); }
  tri(a: V, b: V, c: V): void { this.v(a); this.v(b); this.v(c); }
  quad(a: V, b: V, c: V, d: V): void { this.tri(a, b, c); this.tri(a, c, d); }
  /** A box without its underside. */
  box([x0, x1, y0, y1, z0, z1]: Bx): void {
    this.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]);
    this.quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]);
    this.quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]);
    this.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]);
    this.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]);
  }
  private flat(line: V2[], holes: V2[][], to: (a: V2) => V): void {
    const v = (l: V2[]) => l.map(([a, c]) => new THREE.Vector2(a, c)), all = [line, ...holes].flat();
    for (const [i, j, k] of THREE.ShapeUtils.triangulateShape(v(line), holes.map(v))) this.tri(to(all[i]), to(all[j]), to(all[k]));
  }
  /** A level shape at height y, its outline and holes as [x, z]. */
  sheet(line: V2[], y: number, holes: V2[][] = []): void { this.flat(line, holes, ([x, z]) => [x, y, z]); }
  /** An upright shape at depth z, its outline and holes as [x, y]. */
  face(line: V2[], z: number, holes: V2[][] = [], k = 1): void { this.flat(line, holes, ([x, y]) => [x * k, y, z]); }
  /** Upright walls on a plan outline from y0 to y1, leaving out the edges in `skip` (edge i runs from point i to the next). */
  walls(line: V2[], y0: number, y1: number, skip: number[] = []): void {
    line.forEach(([x, z], i) => {
      if (skip.includes(i)) return;
      const [X, Z] = line[(i + 1) % line.length];
      this.quad([x, y0, z], [X, y0, Z], [X, y1, Z], [x, y1, z]);
    });
  }
  put(b: Builder, color: number, o: Look = J): void {
    if (!this.p.length) return;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.computeVertexNormals();
    b.add(g, color, o);
  }
}

/** Many boxes of one colour in one piece. */
export function boxes(b: Builder, list: readonly Bx[], color: number, o: Look = J): void {
  const B = new Bag();
  for (const x of list) B.box(x);
  B.put(b, color, o);
}
export const rect = (x0: number, x1: number, z0: number, z1: number): V2[] => [[x0, z1], [x1, z1], [x1, z0], [x0, z0]];

export const WATERS = mix(P.water, P.cisternPlaster, 0.2);
/** A flat sheet of water. */
export function pool(b: Builder, lines: V2[][], y: number, color: number = WATERS): void {
  const T = new Bag();
  for (const l of lines) T.sheet(l, y);
  T.put(b, color, { mat: 'glass', jitter: false });
}

/** A jar with a neck and a small foot, h high. */
export function jar(b: Builder, h: number, at: V, color: number = P.terracotta): void {
  return b.loose(() => {
    b.lathe([[h * 0.16, 0], [h * 0.36, h * 0.5], [h * 0.3, h * 0.72], [h * 0.12, h * 0.84], [h * 0.17, h]], color, { at, segs: 7, jitter: false });
  });
}

/** An iron railing along a line of points: posts, two rails, and thin bars if `bars`. */
export function railing(b: Builder, pts: readonly V2[], h: number, color: number, o: { y?: number; step?: number; bars?: number } = {}): void {
  const T = new Bag(), y = o.y ?? 0;
  for (let i = 0; i + 1 < pts.length; i++) {
    const [ax, az] = pts[i], [cx, cz] = pts[i + 1], len = Math.hypot(cx - ax, cz - az), n = Math.max(1, Math.round(len / (o.step ?? 2)));
    T.frame(ax, y, az, -Math.atan2(cz - az, cx - ax));
    for (let k = i ? 1 : 0; k <= n; k++) T.box([(len * k) / n - 0.035, (len * k) / n + 0.035, 0, h, -0.035, 0.035]);
    for (const f of [0.5, 0.97]) T.box([0, len, h * f - 0.02, h * f + 0.02, -0.02, 0.02]);
    if (o.bars) for (let u = o.bars; u < len; u += o.bars) T.quad([u - 0.012, 0.08, 0], [u + 0.012, 0.08, 0], [u + 0.012, h * 0.97, 0], [u - 0.012, h * 0.97, 0]);
  }
  T.put(b, color);
}

// ---------------------------------------------------------------- walls with niches, half-columns, bands

/** An opening w wide and h high in all, its foot at `sill`, its middle at x. */
export interface Hole { x: number; w: number; h: number; sill?: number; flat?: boolean }
/** Its outline from the left foot over the head to the right foot. */
export function outline(o: Hole, n = 6): V2[] {
  const a = o.w / 2, y = o.sill ?? 0, s = y + o.h - a;
  if (o.flat) return [[o.x - a, y], [o.x - a, y + o.h], [o.x + a, y + o.h], [o.x + a, y]];
  return [[o.x - a, y], ...Array.from({ length: n + 1 }, (_, i): V2 => [o.x - a * Math.cos((i / n) * PI), s + a * Math.sin((i / n) * PI)]), [o.x + a, y]];
}

/**
 * One length of wall in the frame the bags are set to: its face at z = 0 looking to +Z, its body going back by t, x from
 * -w/2 to w/2. The face goes into F, the insides of niches into N, the back, the top and the ends into O. `top` gives a
 * broken upper edge as points from left to right. `flare` widens the back, for a length in a curved wall.
 */
export function wall(F: Bag, N: Bag, O: Bag, w: number, h: number, t: number, o: { niches?: Hole[]; doors?: Hole[]; through?: Hole[]; top?: V2[]; flare?: number; ends?: boolean; deep?: number; seg?: number } = {}): void {
  const a = w / 2, top = o.top ?? [[-a, h], [a, h]], k = 1 + (o.flare ?? 0) * t, deep = o.deep ?? 0.45;
  const line = (y0: V2[]): V2[] => [[-a, 0], ...y0, [a, 0], ...[...top].reverse()];
  const doors = [...(o.doors ?? [])].sort((p, q) => p.x - q.x).flatMap((d) => outline(d, o.seg));
  const fits = (q: Hole) => { const y = (q.sill ?? 0) + q.h; return top.every(([x, v], i) => { const n = top[Math.min(i + 1, top.length - 1)], m = top[Math.max(i - 1, 0)]; return v > y + 0.12 || (Math.max(x, n[0]) < q.x - q.w / 2 || Math.min(x, m[0]) > q.x + q.w / 2); }); };
  const niches = (o.niches ?? []).filter(fits).map((q) => outline(q, o.seg)), through = (o.through ?? []).filter(fits).map((q) => outline(q, o.seg));
  F.face(line(doors), 0, [...niches, ...through]);
  O.face(line(doors), -t, through, k);
  const edge = (B: Bag, [x, y]: V2, [X, Y]: V2, d: number, f = 1) => B.quad([x, y, 0], [X, Y, 0], [X * f, Y, -d], [x * f, y, -d]);
  for (let i = 0; i + 1 < top.length; i++) edge(O, top[i], top[i + 1], t, k);
  if (o.ends !== false) { edge(O, [-a, 0], top[0], t, k); edge(O, [a, 0], top[top.length - 1], t, k); }
  for (const d of o.doors ?? []) { const l = outline(d, o.seg); for (let i = 0; i + 1 < l.length; i++) edge(N, l[i], l[i + 1], t, k); }
  for (const l of through) l.forEach((p, i) => edge(N, p, l[(i + 1) % l.length], t, k));
  for (const l of niches) { l.forEach((p, i) => edge(N, p, l[(i + 1) % l.length], deep)); N.face(l, -deep); }
}

/**
 * Blocks picked out on a wall's outer face (`back`, at depth t) or on its inner one, in the frame the two bags are set to. They keep
 * below `h`, or below the lowest point of a broken top, and clear of openings.
 */
export function blocks(A: Bag, B: Bag, w: number, h: number, z: number, seed: number, o: { k?: number; clear?: Hole[]; course?: number; stone?: number; top?: V2[] } = {}): void {
  const { k = 1, clear = [], course = 0.62, stone = 1.25, top } = o, W = w * k, n = Math.floor(h / course);
  const lid = (u: number) => { if (!top) return h; for (let i = 0; i + 1 < top.length; i++) if (u >= top[i][0] - 0.01 && u <= top[i + 1][0] + 0.01) return top[i][1] + ((u - top[i][0]) / (top[i + 1][0] - top[i][0])) * (top[i + 1][1] - top[i][1]); return 0; };
  for (let j = 0; j < n; j++) {
    const y0 = j * course + 0.02, y1 = (j + 1) * course - 0.02;
    for (let x = -W / 2, i = 0; x < W / 2 - 0.05; i++) {
      let e = Math.min(W / 2, x + stone * (0.6 + 0.8 * hash(i + seed * 3, j)));
      if (W / 2 - e < 0.3) e = W / 2;
      const a = x + 0.02, c = e - 0.02;
      x = e;
      if (hash(j + seed, i) < 0.3 || Math.min(lid(a / k), lid(c / k)) < y1) continue;
      if (clear.some((q) => c > q.x * k - q.w / 2 && a < q.x * k + q.w / 2 && y1 > (q.sill ?? 0) && y0 < (q.sill ?? 0) + q.h)) continue;
      (hash(i, j + seed * 5) < 0.5 ? A : B).quad([a, y0, z], [c, y0, z], [c, y1, z], [a, y1, z]);
    }
  }
}

/** A half-column standing against the plane z = 0 of the bag's frame, base and capital included. */
export function halfColumn(B: Bag, x: number, y: number, r: number, h: number, order: 'doric' | 'ionic', n = 5): void {
  const cap = r * (order === 'doric' ? 1.1 : 0.95), base = order === 'ionic' ? r * 0.7 : 0, R = r * 0.84;
  const ring = (q: number, u: number, i: number): V => [x - q * Math.cos((i / n) * PI), u, q * Math.sin((i / n) * PI)];
  const drum = (q0: number, u0: number, q1: number, u1: number) => { for (let i = 0; i < n; i++) B.quad(ring(q0, u0, i), ring(q0, u0, i + 1), ring(q1, u1, i + 1), ring(q1, u1, i)); };
  drum(r, y + base, R, y + h - cap);
  if (base) B.box([x - r * 1.3, x + r * 1.3, y, y + base, 0, r * 1.3]);
  if (order === 'doric') { drum(R, y + h - cap, r * 1.2, y + h - cap * 0.5); B.box([x - r * 1.25, x + r * 1.25, y + h - cap * 0.5, y + h, 0, r * 1.25]); }
  else {
    B.box([x - r * 1.15, x + r * 1.15, y + h - cap * 0.45, y + h, 0, r * 1.15]);
    for (const s of [1, -1]) B.box([x + s * r * 1.02 - r * 0.32, x + s * r * 1.02 + r * 0.32, y + h - cap, y + h - cap * 0.35, 0, r * 1.05]);
  }
}

/** An entablature on a wall: beam, frieze and cornice as three strips from x0 to x1. */
export function bands(B: Bag, D: Bag, x0: number, x1: number, y: number, h: number, out = 0.3): void {
  B.box([x0, x1, y, y + h * 0.36, 0, out * 0.42]);
  D.box([x0, x1, y + h * 0.36, y + h * 0.74, 0, out * 0.34]);
  B.box([x0 - out * 0.4, x1 + out * 0.4, y + h * 0.74, y + h, 0, out]);
}

// ---------------------------------------------------------------- the great spring

export const ZF = -4.4, XE = 7.3, PITCH = (XE * 2) / 6, CEIL = 2.5, LEDGE = 4.6, LEVEL = -0.4, COURT = 9.6;
const SILL = 0.6, BED = -1.9, ZP = -7, ZB = -8.7, ZT = -9.1, ZE = -13.3;
export const ROCK = tint(mix(P.wadiGravel, P.porosStone, 0.35), -0.07);
export const MARL = mix(P.rendzinaSoil, P.porosStone, 0.4);
export const POROS = tint(P.porosStone, 0.02);
const PLASTER = tint(P.cisternPlaster, 0.03);

/** The two hollows that every stage of the spring digs: basins and tanks under the ledge, and the sunk basin of the court. */
export function digSpring(b: Builder, sunk = true): void {
  b.dig([[-9, -5.5], [9, -5.5], [9, -15], [-9, -15]], -BED + 0.15, { slope: 1.6, color: MARL });
  if (sunk) b.dig([[-4.8, 9.6], [4.8, 9.6], [4.8, -4.8], [-4.8, -4.8]], 1.4, { slope: 1.7, color: MARL });
}

/**
 * The rock with its chambers, basins and tanks. `open` takes the rock off the eastern half (-X). `walls`: 'four' is the
 * first porch of five pillars, 'six' the chambers. `screen` adds the small columns at the back of each chamber.
 */
export function springRock(b: Builder, o: { open: boolean; walls: 'four' | 'six'; screen?: 'plain' | 'ionic'; top?: 'grass' | 'paved'; filled?: boolean; worn?: boolean; low?: number }): void {
  const open = o.open, X0 = open ? 0 : -XE, C = new Bag(), M = new Bag(), S = new Bag(), W = new Bag(), T = new Bag(), D = new Bag();

  // ---- the outside: marl below, the hard shelf above, a terrace on top
  const front: V2[] = [[XE, ZF], [8.4, -4.55], [9.7, -4.4], [11, -5.0], [12.4, -5.3], [13.5, -6.6], [14.3, -8.6], [14.2, -12], [14.4, -15.6]];
  const mirror: V2[] = front.map(([x, z], i): V2 => [-x + (i ? (hash(i, 2) - 0.5) * 0.4 : 0), z]).reverse();
  const foot = ([x, z]: V2): V2 => [Math.max(-14.95, Math.min(14.95, Math.abs(x) < 8 ? x : x * 1.035)), Math.abs(x) < 8 ? z : Math.max(-15.95, z + 0.35)];
  for (const l of [front, mirror]) for (let i = 0; i + 1 < l.length; i++) {
    const p = l[i], q = l[i + 1], fp = foot(p), fq = foot(q), mid = ([x, z]: V2, f: V2): V2 => [(x + f[0]) / 2, (z + f[1]) / 2 - 0.12], mp = mid(p, fp), mq = mid(q, fq);
    M.quad([fp[0], -0.1, fp[1]], [fq[0], -0.1, fq[1]], [mq[0], CEIL, mq[1]], [mp[0], CEIL, mp[1]]);
    C.quad([p[0], CEIL, p[1] + 0.1], [q[0], CEIL, q[1] + 0.1], [q[0], LEDGE, q[1]], [p[0], LEDGE, p[1]]);
    C.quad([p[0], CEIL, p[1] + 0.1], [q[0], CEIL, q[1] + 0.1], [mq[0], CEIL, mq[1]], [mp[0], CEIL, mp[1]]);
  }
  { const [a, c] = [front[front.length - 1], mirror[0]], fa = foot(a), fc = foot(c); C.quad([fa[0], -0.1, fa[1]], [fc[0], -0.1, fc[1]], [c[0], LEDGE, c[1]], [a[0], LEDGE, a[1]]); }
  // the lip of the shelf over the chambers
  C.quad([X0, CEIL, ZF], [XE, CEIL, ZF], [XE, LEDGE, ZF], [X0, LEDGE, ZF]);
  S.quad([X0, CEIL, ZF], [XE, CEIL, ZF], [XE, CEIL, ZB], [X0, CEIL, ZB]);
  const plate: V2[] = [...front, ...mirror, ...(open ? ([[-XE, ZE], [0, ZE], [0, ZF]] as V2[]) : [])];
  T.sheet(plate, LEDGE);

  // ---- underground: the walls of the hollow, the floors, the wall between basins and tanks
  W.walls(rect(-XE, XE, ZE, ZP), BED, 0.1, [0]);
  M.walls([[XE, ZP], [XE, ZE], [-XE, ZE], [-XE, ZP]], 0.1, CEIL, [3]);
  if (open) { C.quad([0, CEIL, ZF], [0, CEIL, ZE], [0, LEDGE, ZE], [0, LEDGE, ZF]); C.quad([0, CEIL, ZE], [-XE, CEIL, ZE], [-XE, LEDGE, ZE], [0, LEDGE, ZE]); C.quad([-XE, CEIL, ZE], [-XE, CEIL, ZF], [-XE, LEDGE, ZF], [-XE, LEDGE, ZE]); }
  W.sheet(rect(-XE, XE, ZE, ZP), BED);
  for (const s of [1, -1]) M.quad([s * XE, 0, ZF], [s * XE, 0, ZP], [s * XE, CEIL, ZP], [s * XE, CEIL, ZF]);
  const tank = XE / 2, half = 0.98, roof = 0.85;
  // the front of the tanks, with four mouths
  const mouths = [-1.5, -0.5, 0.5, 1.5].map((k): Hole => ({ x: k * tank, w: half * 2, h: roof - BED, flat: true }));
  const cutTop = (x0: number, x1: number, y1: number) => {
    const l: V2[] = [[x0, BED]];
    for (const m of mouths) if (m.x > x0 && m.x < x1) l.push([m.x - half, BED], [m.x - half, roof], [m.x + half, roof], [m.x + half, BED]);
    l.push([x1, BED], [x1, y1], [x0, y1]);
    M.face(l, ZB); M.face(l, ZT);
  };
  if (open) { cutTop(0, XE, CEIL); cutTop(-XE, 0, 1.0); } else cutTop(-XE, XE, CEIL);
  for (const m of mouths) {
    const seen = !(open && m.x < 0);
    for (const s of [1, -1]) W.quad([m.x + s * half, BED, ZB], [m.x + s * half, BED, ZE], [m.x + s * half, roof, ZE], [m.x + s * half, roof, ZB]);
    if (seen) M.quad([m.x - half, roof, ZB], [m.x + half, roof, ZB], [m.x + half, roof, ZE], [m.x - half, roof, ZE]);
    else {
      M.quad([m.x - half, roof, ZT], [m.x + half, roof, ZT], [m.x + half, roof, ZB], [m.x - half, roof, ZB]);
      M.quad([m.x - half, 1, ZT], [m.x + half, 1, ZT], [m.x + half, 1, ZB], [m.x - half, 1, ZB]);
      // the funnel high in the back wall that let the water in
      D.quad([m.x - 0.3, 0.1, ZE + 0.02], [m.x + 0.3, 0.1, ZE + 0.02], [m.x + 0.45, roof, ZE + 0.02], [m.x - 0.45, roof, ZE + 0.02]);
    }
  }
  if (open) {
    // the marl left between the opened tanks, cut off level
    for (const [x0, x1] of [[-XE, -1.5 * tank - half], [-1.5 * tank + half, -0.5 * tank - half], [-0.5 * tank + half, 0]]) M.sheet(rect(x0, x1, ZE, ZB), 1.0);
    for (const m of mouths) if (m.x < 0) for (const s of [1, -1]) M.quad([m.x + s * half, roof, ZT], [m.x + s * half, roof, ZE], [m.x + s * half, 1, ZE], [m.x + s * half, 1, ZT]);
    M.quad([0, 1, ZB], [0, 1, ZE], [0, CEIL, ZE], [0, CEIL, ZB]);
  }

  // ---- the parapet of the basins, worn by jars, and two cross walls in the water
  const sill = new Bag();
  sill.box([-XE, XE, BED, SILL - (o.worn ? 0.06 : 0), ZP - 0.25, ZP]);
  if (o.worn) for (let i = 0; i < 6; i++) for (const s of [1, -1]) sill.box([-XE + PITCH * (i + 0.5) + s * 0.62 - 0.2, -XE + PITCH * (i + 0.5) + s * 0.62 + 0.2, SILL - 0.07, SILL - 0.02, ZP - 0.26, ZP + 0.01]);
  for (const x of [4.2, 0.12]) sill.box([x - 0.12, x + 0.12, BED, SILL - 0.1, ZB, ZP - 0.25]);
  sill.put(b, PLASTER);
  pool(b, [rect(-XE, 0, ZB, ZP - 0.25), rect(0.24, 4.08, ZB, ZP - 0.25), rect(4.32, XE, ZB, ZP - 0.25), ...mouths.map((m) => rect(m.x - half, m.x + half, ZE, ZB))], LEVEL);

  // ---- the chambers
  const low = o.low ?? CEIL, B = new Bag(), F = new Bag();
  const h = (x: number) => (open && x < 0.01 ? low : CEIL);
  F.sheet(rect(-XE - 0.2, XE + 0.2, ZP, ZF + 0.35), 0.1);
  F.quad([-XE - 0.2, 0, ZF + 0.35], [XE + 0.2, 0, ZF + 0.35], [XE + 0.2, 0.1, ZF + 0.35], [-XE - 0.2, 0.1, ZF + 0.35]);
  if (o.walls === 'four') {
    for (let k = 0; k < 5; k++) { const x = -XE + k * tank, e = k === 0 ? 0.3 : k === 4 ? -0.3 : 0; B.box([x + e - 0.3, x + e + 0.3, 0.1, h(x), ZF - 0.75, ZF - 0.15]); }
    for (const s of [1, -1]) B.box([s > 0 ? XE - 0.25 : -XE, s > 0 ? XE : -XE + 0.25, 0.1, h(s), ZP - 0.25, ZF - 0.75]);
  } else for (let k = 0; k <= 6; k++) {
    const x = -XE + k * PITCH, e = k === 0 ? 0.17 : k === 6 ? -0.17 : 0;
    B.box([x + e - 0.17, x + e + 0.17, 0.1, h(x), ZP - 0.1, ZF - 0.15]);
    B.box([x + e - 0.24, x + e + 0.24, 0.1, h(x), ZF - 0.5, ZF - 0.12]); // the anta at the front
  }
  if (o.screen) for (let k = 0; k < 6; k++) {
    const x = -XE + (k + 0.5) * PITCH, z = ZP - 0.12, w = PITCH / 2 - 0.15;
    if (o.screen === 'ionic') {
      b.orderColumn(0.135, 1.42, P.stucco, { at: [x, SILL, z], order: 'ionic', detail: 'low', ...J });
      for (const s of [1, -1]) B.box([x + s * (w - 0.07) - 0.09, x + s * (w - 0.07) + 0.09, SILL, 2.02, z - 0.12, z + 0.13]);
      B.box([x - w, x + w, 2.02, 2.2, z - 0.12, z + 0.14]);
      D.box([x - w, x + w, 2.2, 2.32, z - 0.11, z + 0.12]);
      B.box([x - w, x + w, 2.32, CEIL - 0.005, z - 0.13, z + 0.24]);
    } else {
      B.box([x - 0.14, x + 0.14, SILL, 2.2, z - 0.14, z + 0.12]);
      B.box([x - w, x + w, 2.2, CEIL - 0.005, z - 0.13, z + 0.13]);
    }
  }
  B.put(b, o.screen === 'ionic' ? P.stucco : POROS);
  F.put(b, tint(P.porosStone, -0.06));
  b.solid(() => {
    C.put(b, ROCK);
    M.put(b, MARL);
    S.put(b, tint(ROCK, -0.08));
  });
  W.put(b, PLASTER);
  D.put(b, tint(P.cisternPlaster, -0.3));
  b.solid(() => T.put(b, o.top === 'paved' ? tint(P.wadiGravel, -0.02) : mix(P.summerGrass, P.bathaScrub, 0.45)));
  // rocks fallen from the shelf
  for (const [x, z, r] of [[9.4, -3.9, 0.5], [12.6, -4.6, 0.7], [-9.9, -3.9, 0.6], [-13.4, -5.4, 0.55]] as const) b.solid(() => b.blob(r, tint(ROCK, -0.03), { at: [x, r * 0.35, z], stretch: [1.2, 0.8, 1], detail: 0, ...J }));
  // pebbles standing out of the shelf
  const Q = new Bag();
  for (let i = 0; i < 46; i++) {
    const x = X0 + 0.3 + (XE - X0 - 0.6) * hash(i, 1), y = CEIL + 0.15 + 1.75 * hash(i, 2), r = 0.07 + 0.12 * hash(i, 3);
    Q.frame(x, y, ZF + 0.035);
    Q.quad([-r, -r * 0.4, 0], [r * 0.3, -r * 0.8, 0], [r, r * 0.4, 0], [-r * 0.4, r * 0.8, 0]);
  }
  b.solid(() => Q.put(b, tint(P.rubble, 0.05)));

  b.deck(XE * 2, 3, 0.1, { at: [0, 0, -5.6] });
  b.deck(27, 2.6, LEDGE, { at: [0, 0, -14.6] });
  if (!open) b.deck(27, 9, LEDGE, { at: [0, 0, -9.5] });
  b.sym((s) => b.collider(6.6, 10.6, { at: [s * 10.7, 0, -10.6] }));
  b.collider(14.6, 9, { at: [0, 0, -11.5] });
}

/** Middle of chamber k (0 to 5) from the east (-X), numbered VI to I by the archaeologists. */
export const chamber = (k: number): number => -XE + (k + 0.5) * PITCH;
const ARCH = { w: 1.45, sill: 0.8, top: 2.5 }, LOW = 4, HIGH = 6.45;

/** The Roman front: six arches between Doric half-columns, a second storey with Ionic ones. The sills turn the chambers into basins. */
export function romanFront(b: Builder, o: { open: boolean; face: number; trim: number; stone?: number; frieze?: number; ruined?: boolean; brick?: number; water?: boolean }): void {
  const F = new Bag(), N = new Bag(), O = new Bag(), B = new Bag(), D = new Bag(), K = new Bag(), t = 0.55, stone = o.stone ?? POROS;
  const spans: [number, number][] = [[-XE - 0.35, 0], [0, XE + 0.35]];
  for (const [x0, x1] of spans) {
    const cut = o.open && x0 < 0, m = (x0 + x1) / 2, w = x1 - x0;
    for (const G of [F, N, O]) G.frame(m, 0, ZF + t);
    const arches = [0, 1, 2, 3, 4, 5].map(chamber).filter((x) => x > x0 && x < x1).map((x): Hole => ({ x: x - m, w: ARCH.w, h: ARCH.top - ARCH.sill, sill: ARCH.sill }));
    if (cut) {
      wall(F, N, O, w, ARCH.sill, t);
      // what is left of the piers
      for (let k = 0; k <= 3; k++) { const x = -XE + k * PITCH, e0 = k ? x - 0.49 : -XE - 0.35, e1 = k === 3 ? 0 : x + 0.49; O.frame(); O.box([e0, e1, ARCH.sill, 1.5, ZF, ZF + t]); }
    } else {
      const brk: V2[] | undefined = o.ruined ? (x0 < 0 ? [[-w / 2, 4.1], [-2.2, 4.4], [-1.9, 5.1], [0.6, 5.0], [0.9, 4.3], [w / 2, 4.4]] : [[-w / 2, 4.4], [-1.6, 4.5], [-1.3, 5.7], [1.7, 5.9], [2.2, 5.1], [w / 2, 5.2]]) : undefined;
      wall(F, N, O, w, HIGH, t, { through: arches, top: brk });
    }
    for (const G of [B, D, K]) G.frame(0, 0, ZF + t);
    const top = (x: number) => (o.ruined ? (x > 2 ? 5.7 : 0) : HIGH);
    if (!cut) {
      bands(B, D, x0, x1, 3.42, LOW - 3.42, 0.34);
      if (!o.ruined) { B.box([x0, x1, LOW, LOW + 0.18, 0, 0.16]); bands(B, D, x0, x1, 5.98, HIGH - 5.98, 0.32); }
    }
    B.box([x0, x1, ARCH.sill - 0.12, ARCH.sill, 0, 0.1]);
    for (let k = 0; k <= 6; k++) {
      const x = -XE + k * PITCH;
      if (k === 3 ? x0 < 0 : x < x0 || x > x1) continue;
      B.box([x - 0.32, x + 0.32, 0, ARCH.sill, 0, 0.36]);
      if (cut && k < 3) { B.frame(0, 0, ZF + t); for (let i = 0; i < 5; i++) { const p = (j: number, y: number): V => [x - 0.21 * Math.cos((j / 5) * PI), y, 0.21 * Math.sin((j / 5) * PI)]; B.quad(p(i, ARCH.sill), p(i + 1, ARCH.sill), p(i + 1, 1.5), p(i, 1.5)); } B.tri([x - 0.21, 1.5, 0], [x + 0.21, 1.5, 0], [x, 1.5, 0.2]); continue; }
      halfColumn(B, x, ARCH.sill, 0.21, 3.42 - ARCH.sill, 'doric');
      if (top(x) > 5.5 && (!o.ruined || (x > 2 && x < 5))) halfColumn(B, x, LOW + 0.18, 0.185, (o.ruined ? 5.5 : 5.98) - LOW - 0.18, 'ionic');
    }
    // arches narrowed in late times
    if (o.brick !== undefined) for (const a of arches) {
      if (cut) continue;
      const g = outline({ x: a.x + m, w: a.w, h: a.h, sill: a.sill }), i = outline({ x: a.x + m, w: a.w - 0.5, h: a.h - 0.25, sill: a.sill });
      for (let k = 0; k + 1 < g.length; k++) { K.quad([...g[k], -0.12] as V, [...g[k + 1], -0.12] as V, [...i[k + 1], -0.12] as V, [...i[k], -0.12] as V); K.quad([...i[k], -0.12] as V, [...i[k + 1], -0.12] as V, [...i[k + 1], -0.5] as V, [...i[k], -0.5] as V); }
    }
  }
  F.put(b, o.face);
  N.put(b, tint(o.face, -0.05));
  O.put(b, tint(stone, -0.03));
  B.put(b, o.trim);
  D.put(b, o.frieze ?? tint(o.trim, -0.04));
  K.put(b, o.brick ?? P.brickRed);
  // the step for people drawing water
  boxes(b, [[-XE, XE, 0, 0.24, ZF + t + 0.36, ZF + t + 0.7]], tint(o.trim, -0.04));
  if (o.water !== false) pool(b, [0, 1, 2, 3, 4, 5].map((k) => rect(chamber(k) - PITCH / 2 + 0.17, chamber(k) + PITCH / 2 - 0.17, ZP, ZF)), 0.52);
  b.collider(15.4, 1, { at: [0, 0, ZF + 0.4] });
}

export const SUNK = { x: 3, z0: -2.7, z1: 8.2, floor: -1.2 };
/** Paving of the court with the sunk basin in it: steps at the north end, a channel along the other sides, fourteen spouts. */
export function sunkBasin(b: Builder, o: { line: V2[]; paving: number; wall: number; flow?: boolean; pool?: boolean; y?: number }): void {
  const { x: X, z0, z1, floor } = SUNK, y = o.y ?? 0.06, A = new Bag(), W = new Bag(), R = new Bag(), S = new Bag();
  A.sheet(o.line, y, [rect(-X, X, z0, z1)]);
  A.put(b, o.paving);
  W.walls(rect(-X, X, z0, z1), floor - 0.12, y);
  W.sheet(rect(-X, X, z0, z1), floor);
  W.put(b, o.wall);
  if (o.pool) {
    // the later round pool: the corners of the old basin filled up
    const n = 20, ring = (r: number): V2[] => Array.from({ length: n }, (_, i): V2 => [r * Math.cos((i / n) * PI * 2), 2.75 + r * Math.sin((i / n) * PI * 2)]);
    const inner = ring(2.62), outer = ring(2.98), line: V2[] = rect(-X, X, z0, z1);
    S.sheet(line, y + 0.02, [outer]);
    S.put(b, tint(P.rubble, 0.02));
    R.walls(inner, floor, 0.42); R.walls(outer, y, 0.42); R.sheet(outer, 0.42, [inner]);
    R.put(b, tint(P.porosStone, 0.03));
    pool(b, [inner], 0.12);
    b.collider(6, 6, { at: [0, 0, 2.75] });
    b.deck(14.6, 14, y, { at: [0, 0, 2.6] });
    return;
  }
  for (let i = 0; i < 5; i++) S.box([-X + 0.01, X - 0.01, floor, y - 0.02 - 0.24 * (i + 1) + 0.04, z1 - 0.34 * (i + 1), z1 - 0.34 * i]);
  S.put(b, tint(o.paving, 0.03));
  if (o.flow !== false) {
    const f = floor + 0.03, e = z1 - 1.75;
    pool(b, [[[-X, e], [-X, z0], [X, z0], [X, e], [X - 0.3, e], [X - 0.3, z0 + 0.3], [-X + 0.3, z0 + 0.3], [-X + 0.3, e]]], f);
    const L = new Bag(), G = new Bag();
    const spout = (x: number, z: number, r: number) => { L.frame(x, 0, z, r); L.box([-0.09, 0.09, -0.5, -0.32, 0, 0.12]); G.frame(x, 0, z, r); G.quad([-0.025, -0.42, 0.12], [0.025, -0.42, 0.12], [0.035, f, 0.24], [-0.035, f, 0.24]); };
    for (let i = 0; i < 5; i++) for (const s of [1, -1]) spout(s * X, z0 + 1.1 + i * 1.5, s > 0 ? -PI / 2 : PI / 2);
    for (let i = 0; i < 4; i++) spout(-2.1 + i * 1.4, z0, 0);
    L.put(b, tint(o.paving, -0.12));
    G.put(b, tint(P.water, 0.2));
  }
  b.sym((s) => b.deck(4.3, 14, y, { at: [s * 5.15, 0, 2.6] }));
  b.deck(6, 1.6, y, { at: [0, 0, z0 - 0.9] });
  b.deck(6, 1.4, y, { at: [0, 0, z1 + 0.7] });
}

/** Points where the straight parts of the triconch court meet its apses, and the sizes of the apses. */
const AP = { r: 3.75, back: 1.35, t: 0.85, n: 7 };
const SX = XE + 0.05, MZ = 2.6; // inner face of the side walls, middle of the side apses

/** The court with three apses. `tops` gives broken heights for a ruin; `open` cuts the west and north sides down below the niches. */
export function triconch(b: Builder, o: { open: boolean; h: number; face: number; band?: number; stone: number; floor: number; ruined?: boolean }): void {
  const F = new Bag(), N = new Bag(), O = new Bag(), B = new Bag(), D = new Bag(), S = new Bag(), S1 = new Bag(), S2 = new Bag(), I1 = new Bag(), I2 = new Bag(), CUT = 1.3;
  let id = 0;
  let x0 = 0, z0 = 0, r0 = 0;
  const all = (x: number, y: number, z: number, r: number) => { x0 = x; z0 = z; r0 = r; for (const G of [F, N, O, B, D, S1, S2, I1, I2]) G.frame(x, y, z, r); };
  const piece = (w: number, side: string, p: { doors?: Hole[]; niche?: boolean; flare?: number; ends?: boolean; t?: number } = {}) => {
    const low = o.open && side !== 'e', h = low ? CUT : o.h, t = p.t ?? AP.t;
    // the broken top is one ragged line running on from piece to piece
    const at = (u: number): V2 => { const X = x0 + Math.cos(r0) * u, Z = z0 - Math.sin(r0) * u, m = side === 'n' ? 3.9 : 4.5; return [u, m + (side === 'n' ? 0.7 : 1.1) * Math.sin(X * 0.55 + Z * 0.75 + 1) + 0.35 * Math.sin(X * 1.9 - Z * 1.6)]; };
    const top: V2[] | undefined = o.ruined && !low ? [-0.5, -0.2, 0.15, 0.5].map((q) => at(q * w)) : undefined;
    const doors = (p.doors ?? []).filter((d) => !low || (d.flat = true)).map((d) => (low ? { ...d, h: CUT - 0.001 } : d));
    if (low && doors.length) for (const [a, c] of [[-w / 2, doors[0].x - doors[0].w / 2], [doors[0].x + doors[0].w / 2, w / 2]]) O.box([a, c, 0, CUT, -t, 0]);
    else wall(F, N, O, w, h, t, { doors, niches: p.niche && !low ? [{ x: 0, w: 1.05, h: 2.1, sill: 1.4 }] : [], flare: p.flare, ends: p.ends, top });
    id++;
    // stones: outside always, inside only where the marble has gone
    if (!(low && doors.length)) {
      blocks(S1, S2, w, h, -t - 0.02, id, { k: 1 + (p.flare ?? 0) * t, clear: doors, top });
      if (o.band === undefined && !low) blocks(I1, I2, w, h, 0.015, id + 40, { clear: [...doors, ...(p.niche ? [{ x: 0, w: 1.05, h: 2.1, sill: 1.4 }] : [])], top, course: 0.46, stone: 0.9 });
    }
    if (o.band !== undefined && !low) {
      D.box([-w / 2, w / 2, 0.02, 0.3, 0, 0.06]);
      for (const G of [B]) { G.box([-w / 2, w / 2, 1.24, 1.38, 0, 0.09]); G.box([-w / 2, w / 2, o.h - 0.42, o.h, 0, 0.26]); }
      if (!doors.length) D.quad([-w * 0.4, 0.4, 0.02], [w * 0.4, 0.4, 0.02], [w * 0.4, 1.14, 0.02], [-w * 0.4, 1.14, 0.02]);
      if (p.niche) { D.quad([-w * 0.42, 3.9, 0.02], [w * 0.42, 3.9, 0.02], [w * 0.42, o.h - 0.55, 0.02], [-w * 0.42, o.h - 0.55, 0.02]); }
    }
  };
  // mouths of the apses: [x, z of the middle of the mouth, direction in which the apse goes back]
  const sides: [number, number, number, string][] = [[SX, MZ, -PI / 2, 'w'], [-SX, MZ, PI / 2, 'e'], [0, COURT, PI, 'n']];
  for (const [mx, mz, r, side] of sides) {
    // local frame: -Z goes back into the apse
    const c = Math.cos(r), s = Math.sin(r), to = (x: number, z: number): V2 => [mx + c * x + s * z, mz - s * x + c * z];
    for (const q of [1, -1]) { const [x, z] = to(q * (AP.r - 0.015), -AP.back / 2); all(x, 0, z, r - (q * PI) / 2); piece(AP.back, side, { ends: false }); }
    const da = PI / AP.n, w = 2 * AP.r * Math.sin(da / 2), ap = AP.r * Math.cos(da / 2);
    for (let i = 0; i < AP.n; i++) {
      const a = -PI / 2 + (i + 0.5) * da, [x, z] = to(ap * Math.sin(a), -AP.back - ap * Math.cos(a));
      all(x, 0, z, r - a);
      piece(w, side, { niche: i % 2 === 1, flare: 1 / ap, ends: o.ruined });
    }
    // the floor of the apse, one step up
    const fl: V2[] = [to(-AP.r, 0), ...Array.from({ length: AP.n + 1 }, (_, i): V2 => to(-AP.r * Math.cos(i * da), -AP.back - AP.r * Math.sin(i * da))), to(AP.r, 0)];
    S.sheet(fl, 0.24);
    S.quad([...to(-AP.r, 0), 0].slice(0, 1).concat(0, to(-AP.r, 0)[1]) as V, [to(AP.r, 0)[0], 0, to(AP.r, 0)[1]], [to(AP.r, 0)[0], 0.24, to(AP.r, 0)[1]], [to(-AP.r, 0)[0], 0.24, to(-AP.r, 0)[1]]);
  }
  // the straight pieces at the corners
  const len = MZ - AP.r - (ZF + 0.55), len2 = COURT - MZ - AP.r;
  for (const s of [1, -1]) {
    const side = s > 0 ? 'w' : 'e', r = (-s * PI) / 2;
    all(s * SX, 0, ZF + 0.55 + len / 2, r); piece(len, side, { t: 1 });
    all(s * SX, 0, COURT - len2 / 2, r); piece(len2, side, { t: 1 });
    all(s * (SX + AP.r) / 2 + s * 0.5, 0, COURT, PI); piece(SX - AP.r + 1, 'n', { doors: [{ x: 0, w: 1.1, h: 2.6 }], t: 1 });
  }
  F.put(b, o.face);
  N.put(b, tint(o.face, -0.09));
  O.put(b, o.stone);
  S1.put(b, tint(o.stone, 0.035)); S2.put(b, tint(o.stone, -0.035)); I1.put(b, tint(o.face, 0.035)); I2.put(b, tint(o.face, -0.035));
  B.put(b, tint(o.face, 0.02));
  if (o.band !== undefined) D.put(b, o.band);
  S.put(b, o.floor);
  // solid
  for (const [mx, mz, , side] of sides) {
    if (side === 'n') { b.collider(9, 0.9, { at: [0, 0, 15.1] }); b.sym((s) => b.collider(0.9, 4.6, { at: [s * 4.2, 0, 12.2] })); }
    else { const s = Math.sign(mx); b.collider(0.9, 7.4, { at: [s * 12.9, 0, mz] }); for (const q of [1, -1]) b.collider(4.6, 0.9, { at: [s * 10, 0, mz + q * 4.2] }); }
  }
  b.sym((s) => { b.collider(1, 3.2, { at: [s * 7.8, 0, -2.4] }); b.collider(1, 3.4, { at: [s * 7.8, 0, 8.4] }); b.collider(1.4, 1, { at: [s * 4.6, 0, 10.1] }); b.collider(1.7, 1, { at: [s * 7.2, 0, 10.1] }); });
  b.deck(7.5, 5, 0.24, { at: [0, 0, 12.1] });
  b.sym((s) => b.deck(5, 7.5, 0.24, { at: [s * 9.85, 0, MZ] }));
}
/** Outline of the floor of the court. */
export const COURT_LINE: V2[] = rect(-SX, SX, ZF + 0.5, COURT);
