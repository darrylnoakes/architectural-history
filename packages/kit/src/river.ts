import { P } from './palette';
import { smoothstep } from './noise';
import type { RiverIsland, RiverStream, WindingRiver } from './types';

/**
 * A river (or brook) that winds: its centre line smoothed out of the points of `WindingRiver.path`,
 * and quick answers to "how far is the water's edge", "how deep is the channel" and "how high does
 * the water stand" anywhere in the land. `riverField(site.river)` gives the field of a site's river;
 * regions use it in their relief, to set plots and paths beside the water, and for scenery.
 *
 * Everything is told in metres. `s` is the distance along a course in the direction it flows, side
 * +1 is the right bank looking downstream and -1 the left, and `e` is the distance from the water's
 * edge: negative in the water, positive on the land.
 */

/** Height of the water of a river that says nothing else, in metres. */
export const RIVER_WATER_Y = -1.2;
/** How far from the water the ground is still shaped by the river. */
const REACH = 46;
const BLOCK = 320;
const CELL = 20;

/** One line of water as sampled: the river itself (course 0), then each stream. */
export interface Course {
  /** Samples along the line: position, half width, distance along, direction, and how hard it bends (-1 to 1, + to the right). */
  n: number;
  x: Float64Array;
  z: Float64Array;
  half: Float64Array;
  s: Float64Array;
  dx: Float64Array;
  dz: Float64Array;
  bend: Float64Array;
  /** Height of the banks and of the water at each sample. */
  bank: Float64Array;
  water: Float64Array;
  /** 1 where the right (bit 0) or left (bit 1) side is a quay. */
  quay: Uint8Array;
  /** Depth of the bed below the banks. */
  depth: number;
  stream: RiverStream | null;
  settled: boolean;
}

/** What the river is at a point. */
export interface RiverSample {
  /** Distance from the edge of the water: negative in it. */
  e: number;
  /** Distance from the nearest shore of an island, negative on it (Infinity without one). */
  island: number;
  course: number;
  s: number;
  side: 1 | -1;
  half: number;
  /** How strongly this side is the inside (+) or the outside (-) of a bend, -1 to 1. */
  inner: number;
  /** Height of the water here, and of the top of the bank. */
  water: number;
  bank: number;
  quay: boolean;
}

function newSample(): RiverSample {
  return { e: Infinity, island: Infinity, course: 0, s: 0, side: 1, half: 0, inner: 0, water: RIVER_WATER_Y, bank: 0, quay: false };
}

/** Centripetal Catmull-Rom through the points, in even steps: no kinks, no loops on tight bends. */
function smooth(pts: readonly (readonly [number, number, number])[], step: number): [number, number, number][] {
  const out: [number, number, number][] = [];
  const P0 = (i: number): readonly [number, number, number] => {
    if (i < 0) return [2 * pts[0][0] - pts[1][0], 2 * pts[0][1] - pts[1][1], pts[0][2]];
    const m = pts.length - 1;
    if (i > m) return [2 * pts[m][0] - pts[m - 1][0], 2 * pts[m][1] - pts[m - 1][1], pts[m][2]];
    return pts[i];
  };
  for (let i = 0; i < pts.length - 1; i++) {
    const [a, b, c, d] = [P0(i - 1), P0(i), P0(i + 1), P0(i + 2)];
    const k = (p: readonly number[], q: readonly number[]) => Math.max(1e-4, Math.sqrt(Math.hypot(q[0] - p[0], q[1] - p[1])));
    const t1 = k(a, b);
    const t2 = t1 + k(b, c);
    const t3 = t2 + k(c, d);
    const n = Math.max(1, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / step));
    for (let j = 0; j < n; j++) {
      const t = t1 + ((t2 - t1) * j) / n;
      const mixed = (q: 0 | 1) => {
        const A1 = ((t1 - t) * a[q] + t * b[q]) / t1;
        const A2 = ((t2 - t) * b[q] + (t - t1) * c[q]) / (t2 - t1);
        const A3 = ((t3 - t) * c[q] + (t - t2) * d[q]) / (t3 - t2);
        const B1 = ((t2 - t) * A1 + t * A2) / t2;
        const B2 = ((t3 - t) * A2 + (t - t1) * A3) / (t3 - t1);
        return ((t2 - t) * B1 + (t - t1) * B2) / (t2 - t1);
      };
      const u = j / n;
      out.push([mixed(0), mixed(1), b[2] + (c[2] - b[2]) * u * u * (3 - 2 * u)]);
    }
  }
  const e = pts[pts.length - 1];
  out.push([e[0], e[1], e[2]]);
  return out;
}

const lerp = (a: Float64Array, i: number, t: number) => a[i] + (a[i + 1] - a[i]) * t;

export class RiverField {
  readonly courses: Course[] = [];
  /** The islands, each laid along the stream unless it says otherwise. */
  readonly islands: RiverIsland[];
  private blocks = new Map<number, Int32Array>();
  private cells = new Map<number, Int32Array>();
  private relief: ((x: number, z: number) => number) | null = null;
  private lastX = NaN;
  private lastZ = NaN;
  private last = newSample();
  private ready = false;
  /** How far up a slope of the inside of a bend reaches, and how much bare mud lies at the water. */
  readonly slip: number;
  readonly mud: number;

  constructor(readonly spec: WindingRiver) {
    this.slip = spec.banks?.slip ?? 1;
    this.mud = spec.banks?.mud ?? 0;
    // the river runs on in a straight line past both ends of its path, to beyond the horizon
    const path = spec.path.map((p) => [p[0], p[1], p[2]] as [number, number, number]);
    if (path.length < 2) throw new Error('a winding river needs at least two points');
    const on = (a: [number, number, number], b: [number, number, number]): [number, number, number] => {
      const len = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1;
      const far = Math.max(0, 2100 - Math.hypot(a[0], a[1]));
      return [a[0] + ((a[0] - b[0]) / len) * far, a[1] + ((a[1] - b[1]) / len) * far, a[2]];
    };
    const m = path.length - 1;
    const [head, tail] = [on(path[0], path[1]), on(path[m], path[m - 1])];
    if (Math.hypot(head[0] - path[0][0], head[1] - path[0][1]) > 60) path.unshift(head);
    if (Math.hypot(tail[0] - path[path.length - 1][0], tail[1] - path[path.length - 1][1]) > 60) path.push(tail);
    this.courses.push(this.sampled(path, 3, spec.depth ?? 2.4, null));
    for (const st of spec.streams ?? []) this.courses.push(this.sampled(st.path, 2, st.depth ?? 1.1, st));
    const main = this.courses[0];
    for (const w of spec.weirs ?? []) {
      const at = this.along(w.at[0], w.at[1]);
      for (let i = 0; i < main.n; i++) if (main.s[i] < at) main.water[i] += w.drop ?? 0.5;
    }
    this.islands = (spec.islands ?? []).map((isl) => ({ ...isl, turn: isl.turn ?? Math.PI / 2 - this.beside(this.along(isl.at[0], isl.at[1]), 1, 0).flow }));
    for (const q of spec.quays ?? []) {
      const c = this.courses[q.stream === undefined ? 0 : q.stream + 1];
      const ci = this.courses.indexOf(c);
      const [a, b] = [this.along(q.from[0], q.from[1], ci), this.along(q.to[0], q.to[1], ci)];
      for (let i = 0; i < c.n; i++) if (c.s[i] >= Math.min(a, b) - 4 && c.s[i] <= Math.max(a, b) + 4) c.quay[i] |= q.side === 'right' ? 1 : 2;
    }
  }

  private sampled(path: readonly (readonly [number, number, number])[], step: number, depth: number, stream: RiverStream | null): Course {
    const pts = smooth(path, step);
    const n = pts.length;
    const f = () => new Float64Array(n);
    const c: Course = { n, x: f(), z: f(), half: f(), s: f(), dx: f(), dz: f(), bend: f(), bank: f(), water: f().fill(RIVER_WATER_Y), quay: new Uint8Array(n), depth, stream, settled: !stream };
    pts.forEach(([x, z, h], i) => {
      c.x[i] = x;
      c.z[i] = z;
      c.half[i] = h;
      if (i) c.s[i] = c.s[i - 1] + Math.hypot(x - pts[i - 1][0], z - pts[i - 1][1]);
      const [p, q] = [pts[Math.max(0, i - 1)], pts[Math.min(n - 1, i + 1)]];
      const len = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      c.dx[i] = (q[0] - p[0]) / len;
      c.dz[i] = (q[1] - p[1]) / len;
    });
    // the bend at a sample is the turn over a stretch of about its own width either side
    for (let i = 0; i < n; i++) {
      const w = Math.max(1, Math.round((c.half[i] * 1.2) / step));
      const [a, b] = [Math.max(0, i - w), Math.min(n - 1, i + w)];
      const turn = Math.atan2(c.dx[a] * c.dz[b] - c.dz[a] * c.dx[b], c.dx[a] * c.dx[b] + c.dz[a] * c.dz[b]);
      c.bend[i] = Math.max(-1, Math.min(1, (turn / Math.max(1, c.s[b] - c.s[a])) * c.half[i] * 4.2));
    }
    // (eased, so that the shape of the bank grows into a bend and out of it)
    for (let k = 0; k < 3; k++) for (let i = 1; i < n - 1; i++) c.bend[i] = (c.bend[i - 1] + 2 * c.bend[i] + c.bend[i + 1]) / 4;
    return c;
  }

  /** Length of a course in metres (the river's own by default). */
  length(course = 0): number {
    const c = this.courses[course];
    return c.s[c.n - 1];
  }

  /** Tell the field the lie of the land, so that its streams can run down from the hills. */
  on(relief: (x: number, z: number) => number): this {
    if (this.relief !== relief) {
      this.relief = relief;
      this.ready = false;
      this.lastX = NaN;
      for (const c of this.courses) c.settled = !c.stream;
    }
    return this;
  }

  /** (A region's relief may itself ask how far the water is, so this is done before any question is answered.) */
  private settleAll() {
    this.ready = true;
    for (let k = 0; k < this.courses.length; k++) if (!this.courses[k].settled) this.settle(k);
    this.lastX = NaN;
  }

  /** Work out how high each stream's banks and water stand along it: falling all the way, and never below what it joins. */
  private settle(ci: number) {
    const c = this.courses[ci];
    c.settled = true;
    const relief = this.relief;
    const free = c.stream?.fall ?? Math.min(1.2, 0.35 + Math.max(...c.half) * 0.12);
    const still = !!c.stream?.still;
    const top = new Float64Array(c.n);
    for (let i = 0; i < c.n; i++) top[i] = Math.max(0, relief ? relief(c.x[i], c.z[i]) : 0);
    if (still) top.fill(Math.min(...top));
    else {
      for (let i = 1; i < c.n; i++) top[i] = Math.min(top[i], top[i - 1]);
      for (let k = 0; k < 6; k++) for (let i = 1; i < c.n - 1; i++) top[i] = (top[i - 1] + 2 * top[i] + top[i + 1]) / 4;
    }
    c.bank.set(top);
    for (let i = 0; i < c.n; i++) c.water[i] = top[i] - free;
    // where an end lies in other water the level eases to that water's
    const ends: [number, 1 | -1][] = [[c.n - 1, -1], [0, 1]];
    for (const [at, dir] of ends) {
      const into = this.levelOf(c.x[at], c.z[at], ci);
      if (into === null) continue;
      const len = c.stream?.still ? 0 : Math.min(c.s[c.n - 1] * 0.45, 42);
      for (let i = at; i >= 0 && i < c.n; i += dir) {
        const k = 1 - smoothstep(6, 6 + len, Math.abs(c.s[i] - c.s[at]));
        if (k <= 0) break;
        c.water[i] += (Math.min(c.water[i], into) - c.water[i]) * k;
        c.bank[i] *= 1 - k;
      }
    }
    if (!still) for (let i = 1; i < c.n; i++) c.water[i] = Math.min(c.water[i], Math.max(c.water[i - 1], this.levelAtEnd(ci)));
  }

  private levelAtEnd(ci: number): number {
    const c = this.courses[ci];
    return c.water[c.n - 1];
  }

  /** The water level of another course at a point that lies in it (or null if it is dry there). */
  private levelOf(x: number, z: number, not: number): number | null {
    for (let k = 0; k < this.courses.length; k++) {
      if (k === not) continue;
      const c = this.courses[k];
      if (k > not && !c.settled) continue;
      if (!c.settled) this.settle(k);
      for (let i = 0; i < c.n; i++) if (Math.hypot(c.x[i] - x, c.z[i] - z) < c.half[i] + 1.5) return c.water[i];
    }
    return null;
  }

  // ---------------------------------------------------------------- finding the nearest water

  private static key(i: number, j: number): number {
    return (i + 4096) * 8192 + (j + 4096);
  }

  private best: Float64Array | null = null;
  private dist = new Float64Array(0);

  /** The stretches, out of `from`, that may be the nearest of their course to some point of a square. */
  private gather(cx: number, cz: number, rho: number, from: Int32Array | null): Int32Array {
    const all = this.courses;
    if (!from) {
      let total = 0;
      for (const c of all) total += c.n - 1;
      from = new Int32Array(total * 2);
      let k = 0;
      for (let ci = 0; ci < all.length; ci++)
        for (let i = 0; i < all[ci].n - 1; i++) {
          from[k++] = ci;
          from[k++] = i;
        }
    }
    const m = from.length / 2;
    if (this.dist.length < m) this.dist = new Float64Array(m + 64);
    const dist = this.dist;
    const best = (this.best ??= new Float64Array(all.length)).fill(Infinity);
    for (let k = 0; k < m; k++) {
      const c = all[from[k * 2]];
      const i = from[k * 2 + 1];
      const ax = c.x[i];
      const az = c.z[i];
      const dx = c.x[i + 1] - ax;
      const dz = c.z[i + 1] - az;
      let t = ((cx - ax) * dx + (cz - az) * dz) / (dx * dx + dz * dz || 1);
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = cx - ax - dx * t;
      const pz = cz - az - dz * t;
      const d = Math.sqrt(px * px + pz * pz) - c.half[i] - (c.half[i + 1] - c.half[i]) * t;
      dist[k] = d;
      if (d < best[from[k * 2]]) best[from[k * 2]] = d;
    }
    let nearest = Infinity;
    for (const d of best) if (d < nearest) nearest = d;
    const out: number[] = [];
    for (let k = 0; k < m; k++) {
      const ci = from[k * 2];
      if (dist[k] > best[ci] + rho * 2.5) continue;
      // a course neither near enough to shape the ground here nor the nearest of all does not count
      if (best[ci] > REACH + rho * 2.5 && best[ci] > nearest + rho * 2.5) continue;
      out.push(ci, from[k * 2 + 1]);
    }
    return Int32Array.from(out);
  }

  private around(x: number, z: number): Int32Array {
    const i = Math.floor(x / CELL);
    const j = Math.floor(z / CELL);
    const key = RiverField.key(i, j);
    let c = this.cells.get(key);
    if (c) return c;
    const bi = Math.floor(x / BLOCK);
    const bj = Math.floor(z / BLOCK);
    const bk = RiverField.key(bi, bj);
    let b = this.blocks.get(bk);
    if (!b) this.blocks.set(bk, (b = this.gather((bi + 0.5) * BLOCK, (bj + 0.5) * BLOCK, BLOCK * 0.7072, null)));
    this.cells.set(key, (c = this.gather((i + 0.5) * CELL, (j + 0.5) * CELL, CELL * 0.7072, b)));
    return c;
  }

  /** How far back from the water the top of the bank is: `inner` is 1 inside a hard bend, -1 outside it, 0 on a straight. */
  bankRun(inner: number, half: number, quay = false): number {
    if (quay) return 0.9;
    const b = Math.min(1.6, Math.abs(inner) * this.slip);
    const base = Math.min(2.6, 0.9 + half * 0.25) + this.mud;
    return inner > 0 ? base + b * Math.min(12, half * 0.85) : base * (1 - 0.55 * Math.min(1, b));
  }

  /** How far into the water the bed shelves before it is at its full depth, on a straight. */
  shelfRun(half: number, quay = false): number {
    return quay ? 0.7 : Math.min(2.5, half * 0.7) + this.mud * 0.5;
  }

  /** How deep the channel is cut at a place, and the shape of the ground beside it. */
  private cutAt(c: Course, e: number, u: number, bend: number, half: number, free: number, quay: boolean): number {
    const b = quay ? 0 : Math.abs(bend) * this.slip;
    const within = u < 0;
    if (e >= 0) {
      const w = this.bankRun(within ? Math.abs(bend) : -Math.abs(bend), half, quay);
      if (e >= w) return 0;
      const t = 1 - e / w;
      return free * (within ? t ** (1 + 0.5 * b) : t);
    }
    const deep = Math.max(0.15, c.depth - free);
    const shelf = this.shelfRun(half, quay);
    const plain = Math.min(1, -e / shelf);
    if (b < 0.01) return free + deep * plain;
    const k = Math.min(1, b);
    const bent = Math.min(Math.min(1, (u + 1) / 1.3) ** 1.2, Math.min(1, ((1 - u) * half) / Math.min(1.3, half * 0.5)));
    return free + deep * (plain + (Math.max(0.03, bent) - plain) * k);
  }

  // where the last point asked about lies: for each course near it, the nearest stretch, the place on
  // it, how far off it is and how far its edge
  private hits = 0;
  private hitCourse = new Int32Array(64);
  private hitSeg = new Int32Array(64);
  private hitT = new Float64Array(64);
  private hitD = new Float64Array(64);
  private hitE = new Float64Array(64);

  private locate(x: number, z: number) {
    if (!this.ready) this.settleAll();
    if (x === this.lastX && z === this.lastZ) return;
    this.lastX = x;
    this.lastZ = z;
    const near = this.around(x, z);
    const out = this.last;
    let hits = 0;
    let first = 0;
    let k = 0;
    while (k < near.length) {
      const ci = near[k];
      const c = this.courses[ci];
      let best = Infinity;
      let bi = 0;
      let bt = 0;
      let bd = 0;
      for (; k < near.length && near[k] === ci; k += 2) {
        const i = near[k + 1];
        const ax = c.x[i];
        const az = c.z[i];
        const dx = c.x[i + 1] - ax;
        const dz = c.z[i + 1] - az;
        let t = ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = x - ax - dx * t;
        const pz = z - az - dz * t;
        const d = Math.sqrt(px * px + pz * pz);
        const e = d - c.half[i] - (c.half[i + 1] - c.half[i]) * t;
        if (e < best) {
          best = e;
          bi = i;
          bt = t;
          bd = d;
        }
      }
      this.hitCourse[hits] = ci;
      this.hitSeg[hits] = bi;
      this.hitT[hits] = bt;
      this.hitD[hits] = bd;
      this.hitE[hits] = best;
      if (best < this.hitE[first]) first = hits;
      hits++;
    }
    this.hits = hits;
    const ci = this.hitCourse[first];
    const c = this.courses[ci];
    const i = this.hitSeg[first];
    const t = this.hitT[first];
    const side = (c.x[i + 1] - c.x[i]) * (z - c.z[i]) - (c.z[i + 1] - c.z[i]) * (x - c.x[i]) >= 0 ? 1 : -1;
    out.e = this.hitE[first];
    out.course = ci;
    out.s = lerp(c.s, i, t);
    out.side = side;
    out.half = lerp(c.half, i, t);
    out.inner = lerp(c.bend, i, t) * side;
    out.water = lerp(c.water, i, t);
    out.bank = lerp(c.bank, i, t);
    out.quay = !!(c.quay[i] & c.quay[i + 1] & (side > 0 ? 1 : 2));
    out.island = Infinity;
    if (out.e < 2) for (const isl of this.islands) out.island = Math.min(out.island, islandEdge(isl, x, z));
  }

  /** The height of the ground at (x, z), given its height `h` before the river's valley and channel are cut into it. */
  carve(x: number, z: number, h: number): number {
    this.locate(x, z);
    let drop = 0;
    for (let k = 0; k < this.hits; k++) {
      const e = this.hitE[k];
      if (e >= REACH) continue;
      const c = this.courses[this.hitCourse[k]];
      const i = this.hitSeg[k];
      const t = this.hitT[k];
      const half = lerp(c.half, i, t);
      const bank = lerp(c.bank, i, t);
      // the ground beside the water is level; the hills begin a little way back
      const reach = c.stream ? Math.min(28, 7 + half * 3) : 28;
      h = bank + (h - bank) * smoothstep(2, 2 + reach, e);
      if (e >= 20) continue;
      const side = (c.x[i + 1] - c.x[i]) * (z - c.z[i]) - (c.z[i + 1] - c.z[i]) * (x - c.x[i]) >= 0 ? 1 : -1;
      const bend = lerp(c.bend, i, t);
      // (u: -1 at the edge inside the bend, 0 in the middle, +1 at the edge outside it)
      const u = ((bend >= 0 ? -side : side) * this.hitD[k]) / Math.max(0.1, half);
      const quay = !!(c.quay[i] & c.quay[i + 1] & (side > 0 ? 1 : 2));
      drop = Math.max(drop, this.cutAt(c, e, u, bend, half, bank - lerp(c.water, i, t), quay));
    }
    h -= drop;
    const out = this.last;
    if (out.island < 12)
      for (const isl of this.islands) {
        const e = islandEdge(isl, x, z);
        if (e > 12) continue;
        const bar = isl.kind === 'bar';
        const top = bar ? out.water + 0.42 : -0.12 + 0.3 * smoothstep(1, Math.max(2, isl.width * 0.4), -e);
        const up = e < 0 ? Math.min(top, out.water - e * (bar ? Math.max(0.3, 1.8 / isl.width) : 0.75)) : out.water - e * (bar ? 0.14 : 0.6);
        if (up > h) h = up;
      }
    return h;
  }

  /** What the river is at (x, z). The object returned is the field's own: read it before the next question. */
  at(x: number, z: number): RiverSample {
    this.locate(x, z);
    return this.last;
  }

  /** Distance from (x, z) to the edge of the nearest water: negative in the water, positive on land (islands too). */
  edge(x: number, z: number): number {
    this.locate(x, z);
    const q = this.last;
    return q.e < 0 && q.island < Infinity ? Math.max(q.e, -q.island) : q.e;
  }

  /** How far along a course the point of it nearest to (x, z) lies. */
  along(x: number, z: number, course = 0): number {
    const c = this.courses[course];
    let best = Infinity;
    let s = 0;
    for (let i = 0; i < c.n - 1; i++) {
      const dx = c.x[i + 1] - c.x[i];
      const dz = c.z[i + 1] - c.z[i];
      const t = Math.max(0, Math.min(1, ((x - c.x[i]) * dx + (z - c.z[i]) * dz) / (dx * dx + dz * dz || 1)));
      const d = Math.hypot(x - c.x[i] - dx * t, z - c.z[i] - dz * t);
      if (d < best) {
        best = d;
        s = c.s[i] + (c.s[i + 1] - c.s[i]) * t;
      }
    }
    return s;
  }

  /**
   * A place by the water: `s` metres along a course and `e` metres out from the edge of the water on
   * one side (negative: in the water). `yaw` turns a model's front (+Z) towards the water, and `flow` points +Z downstream.
   */
  beside(s: number, side: 1 | -1, e: number, course = 0): { x: number; z: number; yaw: number; flow: number; half: number } {
    const c = this.courses[course];
    let [a, b] = [0, c.n - 1];
    while (b - a > 1) {
      const m = (a + b) >> 1;
      if (c.s[m] <= s) a = m;
      else b = m;
    }
    const t = Math.max(0, Math.min(1, (s - c.s[a]) / (c.s[b] - c.s[a] || 1)));
    const at = (v: Float64Array) => v[a] + (v[b] - v[a]) * t;
    const half = at(c.half);
    const [dx, dz] = [at(c.dx), at(c.dz)];
    const l = Math.hypot(dx, dz) || 1;
    // right of the flow is (-dz, dx)
    const [nx, nz] = [(-dz / l) * side, (dx / l) * side];
    const d = half + e;
    return { x: at(c.x) + nx * d, z: at(c.z) + nz * d, yaw: Math.atan2(-nx, -nz), flow: Math.atan2(dx / l, dz / l), half };
  }

  /** A line that keeps `e` metres from the water along one side, from `s0` to `s1`: for a towpath, a hedge, a row of plots. */
  line(s0: number, s1: number, side: 1 | -1, e: number, o: { step?: number; course?: number } = {}): [number, number][] {
    const n = Math.max(1, Math.round(Math.abs(s1 - s0) / (o.step ?? 8)));
    const out: [number, number][] = [];
    for (let i = 0; i <= n; i++) {
      const p = this.beside(s0 + ((s1 - s0) * i) / n, side, e, o.course);
      // (on the inside of a tight bend the line would fold back over itself: those points are left out)
      if (this.at(p.x, p.z).e < e - 0.6) continue;
      out.push([p.x, p.z]);
    }
    return out;
  }
}

/** Distance from the shore of an island, negative on it. */
export function islandEdge(isl: RiverIsland, x: number, z: number): number {
  const dx = x - isl.at[0];
  const dz = z - isl.at[1];
  const [a, c] = [isl.length / 2, isl.width / 2];
  const far = Math.hypot(dx, dz);
  if (far > a + 14) return far - a;
  const turn = isl.turn ?? 0;
  const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
  const u = (dx * cos + dz * sin) / a;
  const v = (-dx * sin + dz * cos) / c;
  // blunt upstream, drawn out to a point downstream, its shore a little uneven
  const taper = 1 - 0.28 * u - 0.16 * u * u;
  const w = v / Math.max(0.35, taper);
  const r0 = Math.hypot(u, w);
  if (r0 < 1e-3) return -Math.min(a, c);
  const r = r0 * (1 + 0.05 * Math.sin(u * 7 + isl.at[0]) * (v > 0 ? 1 : -1));
  // (how fast r grows here, so that the answer is in metres on every side of a long thin island)
  const slope = Math.hypot(u / a, w / (c * Math.max(0.35, taper))) / r0;
  return Math.max(-Math.min(a, c), (r - 1) / slope);
}

const fields = new WeakMap<WindingRiver, RiverField>();
/** The field of a winding river: made once, and shared by the region, the kit's pieces and the engine. */
export function riverField(river: WindingRiver): RiverField {
  let f = fields.get(river);
  if (!f) fields.set(river, (f = new RiverField(river)));
  return f;
}

/**
 * Points for `WindingRiver.path` along a river given by a function of x: for a region that keeps its
 * river where it was by the town (the bridges and quays stand there) and lets it wind beyond.
 */
export function riverPath(z: (x: number) => number, half: number | ((x: number) => number), x0: number, x1: number, step = 30): [number, number, number][] {
  const n = Math.max(1, Math.round(Math.abs(x1 - x0) / step));
  return Array.from({ length: n + 1 }, (_, i) => {
    const x = x0 + ((x1 - x0) * i) / n;
    return [x, z(x), typeof half === 'number' ? half : half(x)] as [number, number, number];
  });
}

/** The colours of a river's bed and banks, filled in with those of a lowland river. */
export function riverColours(river: WindingRiver) {
  const b = river.banks ?? {};
  return { bar: b.bar ?? 0xb9ad8c, earth: b.earth ?? 0x8d7755, bed: b.bed ?? 0x6f6c50, mudTone: b.mudTone ?? 0x80745c, deep: b.deep ?? 0x3f7f97, shallow: b.shallow ?? 0x86b3a8, foam: P.white };
}
