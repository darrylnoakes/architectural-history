import * as THREE from 'three';
import { fingerprint, getMaterials, PANES, type Built, type Collider, type Part, type RuinPiece, type RuinPlan } from './builder';
import { mulberry32 } from './rng';
import { hash2, smoothstep, valueNoise } from './noise';

/**
 * What a building turns into when it is abandoned, as real geometry: an ordinary model made out of
 * the pieces of the building that stood there.
 *
 * Every wall is taken apart into a slab with a front, a back, and a thickness, whatever it was drawn
 * as (a solid box becomes four walls round an open floor). Its windows and doors, which were only
 * panels stuck on its face, become holes through it. It is broken down to a ragged top, stone by
 * stone, course by course, or washed down to a soft ridge, as its material does. Columns snap, some
 * stand, and what still has two columns under it still carries its beam. What fell lies where it
 * fell: a bank of rubble inside and along the foot of the walls, loose blocks, column drums, tiles
 * and timbers. Then, in a wet country, it grows over; in a dry one the sand blows in.
 */
export interface RuinOpts {
  /** What the building was made of (`BuildingDef.materials`): decides how it comes down. */
  materials?: readonly string[];
  /** Years since it was abandoned. Fresh wreck, roofless shell, broken walls, then low stumps and mounds. */
  years?: number;
  /** A dry country: sand and bleaching in place of moss, grass and ivy. */
  dry?: boolean;
  seed?: number;
}

/** How far gone a ruin is: 0 a fresh wreck, 1 a roofless shell, 2 broken walls, 3 stumps and mounds. */
export type RuinAge = 0 | 1 | 2 | 3;
/** The years at which a ruin passes from one age to the next. */
export const RUIN_AGES = [14, 90, 420];
export function ruinAge(years: number): RuinAge {
  return (years < RUIN_AGES[0] ? 0 : years < RUIN_AGES[1] ? 1 : years < RUIN_AGES[2] ? 2 : 3) as RuinAge;
}

type Kind = 'stone' | 'brick' | 'earth' | 'timber' | 'concrete';

/** What the walls are made of, by the first material in the list that says so. */
function wallKind(materials: readonly string[] | undefined): Kind {
  const list = materials ?? [];
  // walls of mud on a footing of stone come down as mud
  if (/field stone|footing/i.test(list[0] ?? '') && list.slice(1, 3).some((m) => /mud brick|clay and straw/i.test(m))) return 'earth';
  for (const m of list) {
    const s = m.toLowerCase();
    if (/footing|foundation|roof|tile|thatch|paint|floor|cramps/.test(s) && !/brick|mud|earth wall/.test(s)) continue;
    if (/mud|adobe|cob|rammed|earth|sun-dried|unbaked|clay and straw|daub/.test(s) && !/fired|earth paint|earth plaster|lime plaster on earth/.test(s)) return 'earth';
    if (/reinforced|steel|concrete$|cement/.test(s)) return 'concrete';
    if (/brick/.test(s)) return 'brick';
    if (/stone|marble|granite|travertine|tufa|flint|limestone|masonry|ashlar|chalk|rubble/.test(s)) return 'stone';
    if (/timber|wood|oak|pine|fir|cypress|cedar|frame|bamboo|post|plank|board|log/.test(s)) return 'timber';
  }
  return 'stone';
}

interface Habit {
  /** How much of its height a wall keeps on average at each age, and how much that varies. */
  mean: [number, number, number, number];
  sway: [number, number, number, number];
  /** Height of the steps the top breaks in, and how long one is. 0: it washes down smoothly. */
  course: number;
  cell: number;
  /** Thickness of a wall that was drawn as a solid block. */
  wall: number;
  /** Size of a fallen block. */
  block: [number, number, number];
  blocks: number;
}
const HABITS: Record<Kind, Habit> = {
  stone: { mean: [0.88, 0.62, 0.38, 0.19], sway: [0.3, 0.55, 0.55, 0.34], course: 0.34, cell: 0.62, wall: 0.58, block: [0.62, 0.34, 0.42], blocks: 1 },
  brick: { mean: [0.88, 0.66, 0.34, 0.15], sway: [0.3, 0.5, 0.5, 0.28], course: 0.24, cell: 0.5, wall: 0.45, block: [0.5, 0.26, 0.36], blocks: 0.9 },
  concrete: { mean: [0.97, 0.9, 0.6, 0.35], sway: [0.14, 0.25, 0.45, 0.4], course: 0.4, cell: 1.1, wall: 0.3, block: [0.9, 0.24, 0.7], blocks: 0.5 },
  earth: { mean: [0.8, 0.5, 0.22, 0.12], sway: [0.35, 0.45, 0.28, 0.14], course: 0, cell: 0.85, wall: 0.62, block: [0.4, 0.24, 0.34], blocks: 0.3 },
  timber: { mean: [0.5, 0.24, 0.09, 0.05], sway: [0.7, 0.4, 0.1, 0.06], course: 0.3, cell: 0.9, wall: 0.24, block: [0.4, 0.14, 0.3], blocks: 0.25 },
};

type RGB = [number, number, number];
const lin = (hex: number): RGB => {
  const c = new THREE.Color().setHex(hex, THREE.SRGBColorSpace);
  return [c.r, c.g, c.b];
};
const mix = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const mul = (a: RGB, k: number): RGB => [a[0] * k, a[1] * k, a[2] * k];
const lum = (a: RGB) => a[0] * 0.3 + a[1] * 0.55 + a[2] * 0.15;

const MOSS = lin(0x5b6b38);
const GRASS = [lin(0x6f8746), lin(0x7f9450), lin(0x8a9459)];
const IVY = [lin(0x4a5f38), lin(0x566c40)];
const MUD = lin(0xa98f6c);
const SAND = lin(0xcfb88a);
const SOOT = lin(0x2b2724);
const TIMBER_OLD = lin(0x7c7264);
const CORE = lin(0xa89c86);

/** Collects triangles into parts, as the builder does. */
class Out {
  pos: number[] = [];
  col: number[] = [];
  parts: Part[] = [];
  private from = 0;
  tri(a: number[], b: number[], c: number[], k: RGB) {
    this.pos.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
    this.col.push(k[0], k[1], k[2], k[0], k[1], k[2], k[0], k[1], k[2]);
  }
  quad(a: number[], b: number[], c: number[], d: number[], k: RGB) {
    this.tri(a, b, c, k);
    this.tri(a, c, d, k);
  }
  /** Close the piece being drawn. */
  end() {
    const n = this.pos.length / 3 - this.from;
    if (n <= 0) return;
    const p = fingerprint(this.pos.slice(this.from * 3), 'matte');
    p.start = this.from;
    this.parts.push(p);
    this.from += n;
  }
  /** Take away whatever touches nothing that reaches the ground: nothing in a ruin hangs in the air. */
  ground() {
    const p = Float32Array.from(this.pos), C = 0.3;
    let x0 = Infinity, y0 = Infinity, z0 = Infinity, x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
    for (let i = 0; i < p.length; i += 3) {
      if (p[i] < x0) x0 = p[i]; if (p[i] > x1) x1 = p[i];
      if (p[i + 1] < y0) y0 = p[i + 1]; if (p[i + 1] > y1) y1 = p[i + 1];
      if (p[i + 2] < z0) z0 = p[i + 2]; if (p[i + 2] > z1) z1 = p[i + 2];
    }
    if (!p.length) return;
    // (the room it fills, in small cells with an empty one all round)
    const nx = Math.ceil((x1 - x0) / C) + 3, ny = Math.ceil((y1 - y0) / C) + 3, nz = Math.ceil((z1 - z0) / C) + 3, room = new Uint8Array(nx * ny * nz);
    const at = (x: number, y: number, z: number) => (Math.floor((y - y0) / C + 1) * nz + Math.floor((z - z0) / C + 1)) * nx + Math.floor((x - x0) / C + 1);
    // (what lies on the ground or under it needs no looking at)
    const low = (t: number) => p[t + 1] < 0.05 && p[t + 4] < 0.05 && p[t + 7] < 0.05;
    for (let t = 0; t < p.length; t += 9) {
      if (low(t)) continue;
      const ax = p[t + 3] - p[t], ay = p[t + 4] - p[t + 1], az = p[t + 5] - p[t + 2], bx = p[t + 6] - p[t], by = p[t + 7] - p[t + 1], bz = p[t + 8] - p[t + 2];
      const n = Math.max(1, Math.ceil(Math.sqrt(Math.max(ax * ax + ay * ay + az * az, bx * bx + by * by + bz * bz, (ax - bx) ** 2 + (ay - by) ** 2 + (az - bz) ** 2)) / (C * 0.9)));
      for (let i = 0; i <= n; i++) for (let j = 0; i + j <= n; j++) { const u = i / n, v = j / n; room[at(p[t] + ax * u + bx * v, p[t + 1] + ay * u + by * v, p[t + 2] + az * u + bz * v)] = 1; }
    }
    // spread from what is at the ground or under it
    // (from a cell to the eighteen that share a face or an edge with it)
    const next: number[] = [];
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let c = -1; c <= 1; c++) if (Math.abs(a) + Math.abs(b) + Math.abs(c) < 3) next.push((a * nz + b) * nx + c);
    const todo: number[] = [], top = Math.min(ny - 2, Math.floor((0.35 - y0) / C + 1));
    for (let k = (top + 1) * nz * nx - 1; k >= 0; k--) if (room[k]) { room[k] = 2; todo.push(k); }
    while (todo.length) {
      const k = todo.pop()!;
      for (let i = 0; i < next.length; i++) { const q = k + next[i]; if (room[q] === 1) { room[q] = 2; todo.push(q); } }
    }
    const pos: number[] = [], col: number[] = [], parts = this.parts;
    this.parts = []; this.from = 0;
    const was = this.col;
    this.pos = pos; this.col = col;
    for (const q of parts) {
      const before = pos.length / 3;
      for (let t = q.start * 3; t < (q.start + q.count) * 3; t += 9) {
        if (!low(t) && room[at(p[t], p[t + 1], p[t + 2])] === 1) continue;
        for (let i = 0; i < 9; i++) { pos.push(p[t + i]); col.push(was[t + i]); }
      }
      const n = pos.length / 3 - before;
      if (n === q.count) { q.start = before; this.parts.push(q); this.from = before + n; } else if (n) this.end();
    }
  }
  /** A box lying about: middle of its base, size, turned by `yaw`, tipped by `pitch` and `roll`. */
  box(x: number, y: number, z: number, w: number, h: number, d: number, yaw: number, pitch: number, roll: number, k: RGB) {
    const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(pitch, yaw, roll, 'YXZ'));
    const e = m.elements, v: number[][] = [];
    for (let i = 0; i < 8; i++) {
      const a = (i & 1 ? w : -w) / 2, b = i & 2 ? h : 0, c = (i & 4 ? d : -d) / 2;
      v.push([x + e[0] * a + e[4] * b + e[8] * c, y + e[1] * a + e[5] * b + e[9] * c, z + e[2] * a + e[6] * b + e[10] * c]);
    }
    const top = mul(k, 1.05);
    this.quad(v[2], v[6], v[7], v[3], top);
    this.quad(v[4], v[5], v[7], v[6], k);
    this.quad(v[1], v[0], v[2], v[3], k);
    this.quad(v[5], v[1], v[3], v[7], k);
    this.quad(v[0], v[4], v[6], v[2], k);
  }
  /** A drum of a column lying on its side. */
  drum(x: number, y: number, z: number, r: number, len: number, yaw: number, k: RGB) {
    const c = Math.cos(yaw), s = Math.sin(yaw), N = 8, ring: number[][][] = [[], []];
    for (let e = 0; e < 2; e++) for (let i = 0; i < N; i++) {
      const a = ((i + 0.5) / N) * Math.PI * 2, l = (e - 0.5) * len, q = Math.cos(a) * r;
      ring[e].push([x + c * l - s * q, y + r * 0.92 + Math.sin(a) * r, z + s * l + c * q]);
    }
    for (let i = 0; i < N; i++) this.quad(ring[0][i], ring[1][i], ring[1][(i + 1) % N], ring[0][(i + 1) % N], k);
    const end = mul(k, 1.08);
    for (let e = 0; e < 2; e++) for (let i = 1; i < N - 1; i++) this.tri(ring[e][0], ring[e][i], ring[e][i + 1], end);
  }
  /** A bush: a squashed lump with a flat foot. */
  bush(x: number, y: number, z: number, r: number, h: number, k: RGB, turn: number) {
    const N = 6, rim: number[][] = [], mid: number[][] = [];
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2 + turn, j = 0.8 + 0.4 * hash2(i + turn * 7, r * 13);
      rim.push([x + Math.cos(a) * r * 0.75, y - 0.05, z + Math.sin(a) * r * 0.75]);
      mid.push([x + Math.cos(a + 0.4) * r * j, y + h * 0.5, z + Math.sin(a + 0.4) * r * j]);
    }
    const top = [x + r * 0.15, y + h, z - r * 0.1];
    for (let i = 0; i < N; i++) {
      const n = (i + 1) % N, s = 0.9 + 0.2 * hash2(i * 3.1, turn);
      this.quad(rim[i], rim[n], mid[n], mid[i], mul(k, 0.8 * s));
      this.tri(mid[i], mid[n], top, mul(k, 1.05 * s));
    }
  }
  /** A tuft of grass or a weed: three blades. */
  tuft(x: number, y: number, z: number, h: number, k: RGB, turn: number) {
    for (let i = 0; i < 3; i++) {
      const a = turn + i * 2.1, c = Math.cos(a), s = Math.sin(a), w = h * 0.3;
      this.tri([x - s * w, y - 0.03, z + c * w], [x + s * w, y - 0.03, z - c * w], [x + c * h * 0.45, y + h, z + s * h * 0.45], mul(k, 0.9 + i * 0.08));
    }
  }
}

/** Part of a wall at one place along it: from `a` up to `b`, at the left edge of a strip and at the right. */
interface Span { a0: number; b0: number; a1: number; b1: number }

/** One upright face of a piece, in its own measures: `u` along it, `y` up. */
interface Face {
  piece: RuinPiece;
  /** The way it faces, and how far along that way it is at height `yr`; `lean` is how much farther for each metre up. */
  nx: number; nz: number; d: number; lean: number; yr: number;
  /** The way `u` runs. */
  tx: number; tz: number;
  /** Triangles as (u, y) pairs, six numbers each. */
  tris: number[];
  u0: number; u1: number; y0: number; y1: number;
  area: number;
}

function facesOf(p: RuinPiece): { faces: Face[]; upright: number } {
  const a = p.pos, groups = new Map<number, Face>();
  let up = 0, all = 0;
  for (let i = 0; i + 8 < a.length; i += 9) {
    const ax = a[i + 3] - a[i], ay = a[i + 4] - a[i + 1], az = a[i + 5] - a[i + 2];
    const bx = a[i + 6] - a[i], by = a[i + 7] - a[i + 1], bz = a[i + 8] - a[i + 2];
    let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx;
    const len = Math.hypot(nx, ny, nz);
    if (len < 1e-7) continue;
    nx /= len; ny /= len; nz /= len;
    all += len / 2;
    if (Math.abs(ny) > 0.5) continue;
    up += len / 2;
    const flat = Math.hypot(nx, nz), hx = nx / flat, hz = nz / flat, lean = -ny / flat;
    const yr = p.y0, off = hx * a[i] + hz * a[i + 2] - lean * (a[i + 1] - yr);
    // (rounded with a margin, so that a face made of several triangles stays one)
    const key = ((Math.round(hx * 12) + 16) * 32 + Math.round(hz * 12) + 16) * 1048576 + (Math.round(lean * 10) + 32) * 8192 + Math.round(off * 12) + 4096;
    let f = groups.get(key);
    if (!f) {
      for (const g of groups.values()) if (g.nx * hx + g.nz * hz > 0.997 && Math.abs(g.d - off) < 0.03 && Math.abs(g.lean - lean) < 0.03) { f = g; break; }
      if (!f) f = { piece: p, nx: hx, nz: hz, d: off, lean, yr, tx: -hz, tz: hx, tris: [], u0: Infinity, u1: -Infinity, y0: Infinity, y1: -Infinity, area: 0 };
      groups.set(key, f);
    }
    f.area += len / 2;
    for (let v = 0; v < 3; v++) {
      const u = a[i + v * 3] * f.tx + a[i + v * 3 + 2] * f.tz, y = a[i + v * 3 + 1];
      f.tris.push(u, y);
      if (u < f.u0) f.u0 = u;
      if (u > f.u1) f.u1 = u;
      if (y < f.y0) f.y0 = y;
      if (y > f.y1) f.y1 = y;
    }
  }
  const faces = [...new Set(groups.values())].filter((f) => f.u1 - f.u0 > 0.02 && f.y1 - f.y0 > 0.02);
  faces.sort((m, n) => n.area - m.area);
  return { faces, upright: all ? up / all : 0 };
}

/** What a set of (u, y) triangles covers between two places along it, as spans from the lowest up. */
function spansAt(tris: number[], ua: number, ub: number, flip: number): Span[] {
  const um = (ua + ub) / 2, out: Span[] = [];
  for (let i = 0; i < tris.length; i += 6) {
    const u0 = tris[i] * flip, u1 = tris[i + 2] * flip, u2 = tris[i + 4] * flip;
    const lo = Math.min(u0, u1, u2), hi = Math.max(u0, u1, u2);
    if (um <= lo || um >= hi) continue;
    // the two edges over the middle of the strip, carried to its two ends
    const l = Math.max(lo, ua), r = Math.min(hi, ub);
    let n = 0, a0 = 0, a1 = 0, am = 0, b0 = 0, b1 = 0, bm = 0;
    for (let e = 0; e < 3; e++) {
      const f = e === 2 ? 0 : e + 1, p = e === 0 ? u0 : e === 1 ? u1 : u2, q = f === 0 ? u0 : f === 1 ? u1 : u2;
      if ((p < um) === (q < um)) continue;
      const y = tris[i + e * 2 + 1], k = (tris[i + f * 2 + 1] - y) / (q - p);
      if (n++ === 0) { a0 = y + (l - p) * k; a1 = y + (r - p) * k; am = y + (um - p) * k; } else { b0 = y + (l - p) * k; b1 = y + (r - p) * k; bm = y + (um - p) * k; }
    }
    if (n < 2) continue;
    out.push(am <= bm ? { a0, a1, b0, b1 } : { a0: b0, a1: b1, b0: a0, b1: a1 });
  }
  if (out.length < 2) return out;
  out.sort((m, n) => m.a0 + m.a1 - n.a0 - n.a1);
  const merged = [out[0]];
  for (let i = 1; i < out.length; i++) {
    const t = merged[merged.length - 1], s = out[i];
    if (s.a0 + s.a1 <= t.b0 + t.b1 + 0.02) {
      if (s.b0 + s.b1 > t.b0 + t.b1) { t.b0 = s.b0; t.b1 = s.b1; }
    } else merged.push(s);
  }
  return merged;
}

const thick = (s: Span) => (s.b0 + s.b1 - s.a0 - s.a1) / 2;

/** Take one set of spans out of another. */
function without(list: Span[], cut: Span): Span[] {
  const out: Span[] = [];
  for (const s of list) {
    if (cut.a0 + cut.a1 >= s.b0 + s.b1 || cut.b0 + cut.b1 <= s.a0 + s.a1) { out.push(s); continue; }
    const low = { a0: s.a0, a1: s.a1, b0: Math.max(s.a0, Math.min(s.b0, cut.a0)), b1: Math.max(s.a1, Math.min(s.b1, cut.a1)) };
    const high = { a0: Math.min(s.b0, Math.max(s.a0, cut.b0)), a1: Math.min(s.b1, Math.max(s.a1, cut.b1)), b0: s.b0, b1: s.b1 };
    if (thick(low) > 0.02) out.push(low);
    if (thick(high) > 0.02) out.push(high);
  }
  return out;
}

/** The line a wall stands on: walls above one another, and the mouldings on them, break along one top. */
interface Line {
  nx: number; nz: number; d: number; u0: number; u1: number;
  y0: number; id: number;
  /** Highest top of any wall on it, and the ground it is measured from. */
  base: (x: number, z: number) => number;
  tall: number; mast: number; known: Map<number, number>; raw: Map<number, number>;
  color: RGB;
}

/** A wall ready to be broken. */
interface Slab { face: Face; t: number; line: Line; trim: boolean; layers: number; hollow: boolean; beam?: boolean }

interface Hole { face: Face; whole: boolean }

export function makeRuin(plan: RuinPlan, like: Built, o: RuinOpts = {}): Built {
  const seed = o.seed ?? 1, dry = !!o.dry, years = o.years ?? 120, age = ruinAge(years);
  const kind = wallKind(o.materials), habit = { ...HABITS[kind] };
  const rng = mulberry32(seed * 9973 + 71);
  const range = (a: number, b: number) => a + (b - a) * rng();
  const sx = (seed % 97) * 3.7, sz = (seed % 89) * 5.3;
  const out = new Out();

  const wet = !dry && age > 0;
  /** What years in the open do to a colour. */
  const weather = (c: RGB, soot = 0): RGB => {
    const g = lum(c);
    let r: RGB = dry ? mix(c, [g * 1.06, g * 0.98, g * 0.84], [0.1, 0.25, 0.4, 0.5][age]) : mix(c, [g * 0.97, g * 0.98, g * 0.9], [0.1, 0.25, 0.42, 0.5][age]);
    // the plaster goes, and mud is the colour of the ground it came from
    if (kind === 'earth' && age > 1) r = mix(r, mul(MUD, 0.75 + 0.5 * Math.min(1, g * 2)), age === 2 ? 0.45 : 0.65);
    r = mul(r, dry ? 0.98 : [0.95, 0.9, 0.86, 0.84][age]);
    return soot ? mix(r, SOOT, soot) : r;
  };
  const core = (c: RGB): RGB => mix(c, kind === 'earth' || kind === 'timber' ? mul(c, 0.9) : CORE, kind === 'brick' ? 0.25 : 0.45);

  // --------------------------------------------------------------- sorting the pieces
  const slabs: Slab[] = [];
  const pillars: { p: RuinPiece; facets: number }[] = [];
  const bits: RuinPiece[] = [];
  const panes: Face[] = [];
  const doors: Face[] = [];
  const thin: { f: Face; t: number }[] = [];
  const roofs: RuinPiece[] = [];
  const keep: RuinPiece[] = [];
  const beams: { f: Face; t: number }[] = [];
  const walls: { f: Face; t: number; layers: number; hollow: boolean }[] = [];

  // a block with a roof of its own is a room, however narrow, and not a thick wall
  const lids = plan.pieces.filter((p) => p.state === 'slab' && Math.min(p.x1 - p.x0, p.z1 - p.z0) > 1.5);
  const lidded = (p: RuinPiece) => {
    const x = (p.x0 + p.x1) / 2, z = (p.z0 + p.z1) / 2;
    return lids.some((q) => x > q.x0 && x < q.x1 && z > q.z0 && z < q.z1 && q.y1 > p.y1 - 0.5 && (q.x1 - q.x0) * (q.z1 - q.z0) > 0.5 * (p.x1 - p.x0) * (p.z1 - p.z0));
  };
  for (const p of plan.pieces) {
    if (p.glass || PANES.has(p.hex)) {
      if (p.state === 'gone' && !p.glass) continue;
      const f = facesOf(p).faces;
      if (f.length) panes.push(f[0]);
      continue;
    }
    if (p.state === 'whole') { keep.push(p); continue; }
    if (p.state === 'mass') { keep.push(p); continue; }
    if (p.state === 'slab') {
      // (a beam or a frieze on columns stays while the columns under it do)
      const a = Math.min(p.x1 - p.x0, p.z1 - p.z0), b = Math.max(p.x1 - p.x0, p.z1 - p.z0);
      if (!p.roof && a < 1.6 && a > 0.3 && b > 2 && p.y1 - p.y0 > 0.25 && p.y1 - p.y0 < 2.5) { const f = facesOf(p).faces[0]; if (f && Math.abs(f.lean) < 0.05) { beams.push({ f, t: a }); continue; } }
      roofs.push(p);
      continue;
    }
    if (p.state !== 'fabric') continue;
    const w = p.x1 - p.x0, d = p.z1 - p.z0, h = p.y1 - p.y0, wide = Math.max(w, d);
    if (p.roof === 'cover') { roofs.push(p); continue; }
    const { faces, upright } = facesOf(p);
    if (!faces.length || upright < 0.2) { if (h < 1 || wide < 1.5) bits.push(p); else roofs.push(p); continue; }
    if (p.leans) { pillars.push({ p, facets: 0 }); continue; }
    const panel = Math.min(w, d) < 0.3 && ((h > 1.4 && wide > 0.6) || (h > 0.35 && wide > 0.3 && lum(p.rgb) < 0.13));
    if (!panel && wide < 0.9 && h < 1.1 && p.y0 - p.base > 0.3) { bits.push(p); continue; }
    if ((wide < 1.7 && !panel) || (wide < 3.4 && faces.length > 5 && Math.min(w, d) > 0.7 * wide)) { pillars.push({ p, facets: faces.length }); continue; }
    const used = new Set<Face>();
    for (const f of faces) {
      if (used.has(f)) continue;
      const width = f.u1 - f.u0, tall = f.y1 - f.y0;
      if (f.area < 0.12) { used.add(f); continue; }
      // its other side
      let back: Face | null = null, t = Infinity;
      for (const g of faces) {
        if (g === f || f.nx * g.nx + f.nz * g.nz > -0.96) continue;
        const over = Math.min(f.u1, -g.u0) - Math.max(f.u0, -g.u1);
        if (over < 0.5 * Math.min(width, g.u1 - g.u0)) continue;
        const mid = (Math.max(f.y0, g.y0) + Math.min(f.y1, g.y1)) / 2;
        const gap = f.d + f.lean * (mid - f.yr) + g.d + g.lean * (mid - g.yr);
        if (gap > 0.005 && gap < t) { t = gap; back = g; }
      }
      if (!back && Math.min(w, d) < 0.15) { used.add(f); thin.push({ f, t: 0.06 }); continue; }
      const stout = t < 1.5 || (!lidded(p) && ((t < 3.6 && width > 4 * t && tall > 0.5 * t) || (t < 7 && width > 1.6 * t && tall > 1.3 * t && Math.abs(f.lean) > 0.03)));
      if (back && stout) {
        used.add(back);
        // the ends of the wall are drawn with it
        for (const g of faces) if (g !== f && g !== back && g.u1 - g.u0 < t * 1.2 && Math.abs(f.nx * g.nx + f.nz * g.nz) < 0.5) used.add(g);
        if (t < 0.34) thin.push({ f, t });
        else walls.push({ f, t, layers: t > 1.15 ? 3 : 1, hollow: false });
      } else if (width > 0.25) walls.push({ f, t: Math.min(habit.wall, t / 2 - 0.02, width > 2 ? 9 : width * 0.45), layers: 1, hollow: true });
      used.add(f);
    }
  }

  // --------------------------------------------------------------- the lines walls stand on
  const lines: Line[] = [];
  const lineOf = (f: Face, t: number, far: number, make: boolean): Line | null => {
    const d = f.d - t / 2;
    let best: Line | null = null, near = far;
    for (const l of lines) {
      const dot = l.nx * f.nx + l.nz * f.nz;
      if (Math.abs(dot) < 0.985) continue;
      const gap = Math.abs(l.d * dot - d), a = dot > 0 ? f.u0 : -f.u1, b = dot > 0 ? f.u1 : -f.u0;
      if (gap >= near || Math.min(b, l.u1) - Math.max(a, l.u0) < Math.min(0.3, (b - a) / 2)) continue;
      near = gap; best = l;
    }
    if (!best && make) {
      best = { nx: f.nx, nz: f.nz, d, u0: f.u0, u1: f.u1, y0: f.y0, id: lines.length + 1, base: f.piece.ground ?? (() => f.piece.base), tall: f.y1 - f.y0, mast: Math.max(4.5, 3.2 * (f.area / Math.max(1, f.y1 - f.y0))), known: new Map(), raw: new Map(), color: f.piece.rgb };
      lines.push(best);
    } else if (best && make) {
      const same = best.nx * f.nx + best.nz * f.nz > 0;
      best.u0 = Math.min(best.u0, same ? f.u0 : -f.u1);
      best.u1 = Math.max(best.u1, same ? f.u1 : -f.u0);
    }
    return best;
  };
  walls.sort((a, b) => a.f.y0 - b.f.y0 || b.f.area - a.f.area);
  for (const w of walls) slabs.push({ face: w.f, t: w.t, line: lineOf(w.f, w.t, 0.75, true)!, trim: false, layers: w.layers, hollow: w.hollow });
  /** Facings drawn stone by stone, or band by band in short lengths: kept or dropped a stone at a time. */
  const skins: { f: Face; line: Line }[] = [];
  for (const { f, t } of thin) {
    const host = lineOf(f, t, 1.1, false);
    if (host) {
      const c = f.piece, w = f.u1 - f.u0, h = f.y1 - f.y0, foot = c.y0 - c.base;
      // a dark panel the size of a door, at the foot of a wall, was a door
      const dark = lum(c.rgb) / Math.max(0.02, lum(host.color));
      if (t < 0.24 && w > 0.65 && w < 4.2 && h > 1.6 && h < 5.5 && foot < 1.4 && dark < 0.72 && f.area > 0.7 * w * h) { doors.push(f); continue; }
      // and a darker one higher up was a window, a shutter, a loft door, or the dark of an opening
      if (t < 0.24 && w > 0.28 && w < 4.2 && h > 0.28 && h < 5.5 && dark < 0.45 && f.area > 0.5 * w * h) { panes.push(f); continue; }
      if (t < 0.13 && w / (f.tris.length / 12) < 1.5 && f.tris.length > 24) { skins.push({ f, line: host }); continue; }
      slabs.push({ face: f, t, line: host, trim: true, layers: 1, hollow: false });
    } else slabs.push({ face: f, t, line: lineOf(f, t, 0.2, true)!, trim: false, layers: 1, hollow: false });
  }

  for (const { f, t } of beams) slabs.push({ face: f, t, line: lineOf(f, t, 0.1, true)!, trim: false, layers: 1, hollow: false, beam: true });

  // a great building is seen from farther off: its walls break in longer steps, so that a ruin never
  // costs much more to draw than the building did
  let run = 0;
  for (const s of slabs) run += (s.face.u1 - s.face.u0) * (s.trim ? 0.5 : s.layers > 1 ? 2.2 : 1);
  habit.cell = Math.max(habit.cell, Math.min(2.4, run / Math.max(70, Math.min(260, like.triangles / 18))));
  if (habit.course) habit.course *= Math.sqrt(habit.cell / HABITS[kind].cell);

  // --------------------------------------------------------------- windows and doors become holes
  const holes: Hole[] = [];
  const dropped = new Set<Face>();
  const inside = (a: Face, b: Face, m: number): boolean => {
    const dot = a.nx * b.nx + a.nz * b.nz;
    if (Math.abs(dot) < 0.97) return false;
    const u0 = dot > 0 ? a.u0 : -a.u1, u1 = dot > 0 ? a.u1 : -a.u0;
    return u0 > b.u0 - m && u1 < b.u1 + m && a.y0 > b.y0 - m && a.y1 < b.y1 + m;
  };
  const apart = (a: Face, b: Face) => {
    const dot = a.nx * b.nx + a.nz * b.nz;
    return Math.abs(a.d * dot - b.d);
  };
  for (const list of [panes, doors]) for (const f of list) {
    let edge = f;
    for (const s of slabs) {
      if (!s.trim || s.t > 0.3 || dropped.has(s.face)) continue;
      const g = s.face;
      if (apart(f, g) > 0.3) continue;
      // the frame round it goes with it, and so do its bars
      if (inside(f, g, 0.01) && g.u1 - g.u0 < f.u1 - f.u0 + 0.42 && g.y1 - g.y0 < f.y1 - f.y0 + 0.42) { dropped.add(g); if (g.area > edge.area) edge = g; }
      else if (inside(g, f, 0.04) && g.area < f.area) dropped.add(g);
      // (a casement or a grille drawn as a ring or a net of bars)
      else if (inside(g, f, 0.35) && g.area < 0.5 * (g.u1 - g.u0) * (g.y1 - g.y0)) dropped.add(g);
    }
    holes.push({ face: plain(edge), whole: list === doors });
  }

  // --------------------------------------------------------------- how high the walls stand
  /** The top of the walls that stood at each place, in cells of a metre. */
  const tallMap = new Map<number, number>();
  const cellKey = (x: number, z: number) => Math.floor(x + 2048) * 4096 + Math.floor(z + 2048);
  const raise = (m: Map<number, number>, x: number, z: number, y: number) => { const k = cellKey(x, z), v = m.get(k); if (v === undefined || v < y) m.set(k, y); };
  let high = 0;
  for (const s of slabs) {
    if (s.trim && s.t < 0.2) continue;
    const f = s.face, n = Math.max(1, Math.ceil((f.u1 - f.u0) / 0.7)), mid = f.d - s.t / 2;
    for (let i = 0; i < n; i++) {
      const u = f.u0 + ((i + 0.5) / n) * (f.u1 - f.u0), x = f.nx * mid + f.tx * u, z = f.nz * mid + f.tz * u;
      const sp = spansAt(f.tris, u - 0.01, u + 0.01, 1), top = sp.length ? sp[sp.length - 1].b0 : f.y1, h = top - s.line.base(x, z);
      raise(tallMap, x, z, h);
      if (h > high) high = h;
    }
  }
  const tallAt = (x: number, z: number) => {
    let t = 0;
    for (const [i, j] of [[0, 0], [0.55, 0], [-0.55, 0], [0, 0.55], [0, -0.55]]) t = Math.max(t, tallMap.get(cellKey(x + i, z + j)) ?? 0);
    return t;
  };
  const box = plan.bounds, bw = box.max.x - box.min.x, bd = box.max.z - box.min.z;
  // where the walls were breached, and where a stretch of them held
  const size = Math.max(4, Math.min(60, Math.hypot(bw, bd)));
  const spots = (n: number, r0: number, r1: number) => {
    const list: [number, number, number][] = [];
    for (let i = 0; i < n && lines.length; i++) {
      const l = lines[Math.floor(rng() * lines.length)], u = range(l.u0, l.u1);
      list.push([l.nx * l.d - l.nz * u, l.nz * l.d + l.nx * u, range(r0, r1)]);
    }
    return list;
  };
  const gaps = spots(age === 0 ? 1 : Math.min(6, 1 + Math.round(size / 14)), 1.5, 2 + size * 0.09);
  const holds = spots(Math.min(5, 1 + Math.round(size / 16)), 2, 2.5 + size * 0.11);
  const grand = kind !== 'earth' && kind !== 'timber' ? smoothstep(7, 16, high) * 0.16 : 0;
  const wide = 0.16 * Math.sqrt(11 / Math.max(11, size * 0.6));
  /** What share of its height a wall keeps at a place (more than one: all of it). */
  const share = (x: number, z: number) => {
    let f = habit.mean[age] + grand + habit.sway[age] * (valueNoise(x * wide + sx, z * wide + sz) * 1.5 - 0.75) + 0.12 * (valueNoise(x * 0.9 + sz, z * 0.9 + sx) - 0.5);
    for (const [gx, gz, r] of gaps) f -= 0.55 * (1 - smoothstep(r * 0.35, r, Math.hypot(x - gx, z - gz)));
    for (const [gx, gz, r] of holds) f += [0.3, 0.38, 0.42, 0.3][age] * (kind === 'earth' ? 0.55 : 1) * (1 - smoothstep(r * 0.3, r, Math.hypot(x - gx, z - gz)));
    return f;
  };
  // corners hold each other up
  const corners: [number, number][] = [];
  for (let i = 0; i < lines.length && lines.length < 160; i++) for (let j = i + 1; j < lines.length; j++) {
    const a = lines[i], b = lines[j], det = a.nx * b.nz - a.nz * b.nx;
    if (Math.abs(det) < 0.6) continue;
    const x = (a.d * b.nz - b.d * a.nz) / det, z = (b.d * a.nx - a.d * b.nx) / det;
    const ua = -a.nz * x + a.nx * z, ub = -b.nz * x + b.nx * z;
    if (ua > a.u0 - 1 && ua < a.u1 + 1 && ub > b.u0 - 1 && ub < b.u1 + 1) corners.push([x, z]);
  }
  const corner = (x: number, z: number) => {
    let c = 0;
    for (const [cx, cz] of corners) { const d = Math.abs(x - cx) + Math.abs(z - cz); if (d < 2.4) c = Math.max(c, 1 - d / 2.4); }
    return c;
  };
  const heightAt = (l: Line, k: number): number => {
    let h = l.known.get(k);
    if (h !== undefined) return h;
    h = rawAt(l, k);
    // (a stretch two stones wide does not stand far above what is beside it; at a corner it steps down along both walls)
    const c = habit.cell;
    if (l.u1 - l.u0 > 4 * c) {
      const r = (i: number) => ((k + i + 0.5) * c < l.u0 || (k + i + 0.5) * c > l.u1 ? 0 : rawAt(l, k + i));
      const a = r(-2), b = r(-1), d = r(1), e = r(2);
      h = Math.min(h, Math.max(Math.min(a, b), Math.min(b, d), Math.min(d, e)) + 0.9);
    } else if (l.u1 - l.u0 > 1.5 * c) {
      // (nor do the four corners of a narrow tower stand as four posts)
      const r = (i: number) => ((k + i + 0.5) * c < l.u0 || (k + i + 0.5) * c > l.u1 ? 0 : rawAt(l, k + i));
      h = Math.min(h, Math.max(r(-1), r(1)) + 1.3);
    }
    l.known.set(k, h);
    return h;
  };
  const rawAt = (l: Line, k: number): number => {
    let h = l.raw.get(k);
    if (h !== undefined) return h;
    const u = (k + 0.5) * habit.cell, x = l.nx * l.d - l.nz * u, z = l.nz * l.d + l.nx * u, tall = tallAt(x, z) || l.tall;
    let f = share(x, z) + 0.16 * corner(x, z);
    // (the higher a wall stood the more of it has come down, and the more evenly: a lone finger of masonry does not stand like a mast)
    if (tall > 11) f = habit.mean[age] + grand + (f - habit.mean[age] - grand) * (11 / tall);
    const most = tall > 14 ? Math.min(22, 14 + (tall - 14) * 0.3) : tall;
    if (f > 0.97 && most === tall && tall <= l.mast) h = 1000;
    else {
      f = Math.max(0.03, f);
      h = Math.min(f * most, l.mast);
      const c = habit.course;
      if (c) h = Math.round(h / c + (hash2(k * 1.7 + sx, l.id * 3.1) - 0.5) * 1.25) * c;
      h = Math.max(h, [0.5, 0.35, 0.22, 0.12][age] + 0.25 * hash2(k * 2.3, l.id + sz));
    }
    l.raw.set(k, h);
    return h;
  };
  /** The top of what stands on a line, above its ground, at a place along it. */
  const topAt = (l: Line, u: number): number => {
    const q = u / habit.cell;
    if (habit.course) return heightAt(l, Math.floor(q));
    const k = Math.floor(q - 0.5), t = q - 0.5 - k;
    return heightAt(l, k) * (1 - t) + heightAt(l, k + 1) * t;
  };

  // --------------------------------------------------------------- breaking the walls
  /** The top of whatever still stands at each place, to say what can carry something. */
  const stand = new Map<number, number>();
  const standKey = (x: number, z: number) => Math.floor((x + 1024) * 2) * 8192 + Math.floor((z + 1024) * 2);
  const standing = (x: number, z: number) => {
    let y = -Infinity;
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) y = Math.max(y, stand.get(standKey(x + i * 0.4, z + j * 0.4)) ?? -Infinity);
    return y;
  };
  const built = (x: number, z: number, y: number) => { const k = standKey(x, z), v = stand.get(k); if (v === undefined || v < y) stand.set(k, y); };
  /** What still stands in a walker's way: every wall and post left higher than one can step over. */
  const solid: Collider[] = [];
  /** Where fabric fell from, for the rubble: place, the way the wall faced, how much came down, and its colour. */
  const fell: { x: number; z: number; nx: number; nz: number; v: number; c: RGB; base: number }[] = [];

  /** Bare timber rots away, and iron is carried off. */
  const rotten = (p: RuinPiece) => {
    if (kind === 'timber') return false;
    const dark = lum(p.rgb);
    // (a grille, a bracket or a lamp up on a wall goes with the first winters, and no scrap of it is left)
    const fitting = age > 0 && dark < 0.045 && p.y0 - p.base > 0.5 && Math.min(p.x1 - p.x0, p.y1 - p.y0, p.z1 - p.z0) < 0.12 && Math.max(p.x1 - p.x0, p.y1 - p.y0, p.z1 - p.z0) < 2.5;
    return fitting || ((wooden(p.rgb) || dark < 0.022) && hash2(p.x0 * 3.1 + sx, p.z0 * 3.1 + p.y0) < [0.25, 0.6, 0.95, 1][age]);
  };

  // columns and posts first: what rests on them asks whether they stand
  const posts: { x: number; z: number; y0: number; y1: number; r: number; base: number; list: { p: RuinPiece; facets: number }[] }[] = [];
  const hosted: { p: RuinPiece; facets: number; line: Line; u: number }[] = [];
  const hostOf = (p: RuinPiece, m: number): { line: Line; u: number } | null => {
    const x = (p.x0 + p.x1) / 2, z = (p.z0 + p.z1) / 2, r = Math.min(p.x1 - p.x0, p.z1 - p.z0) / 2;
    let best: { line: Line; u: number } | null = null, near = m + r;
    for (const l of lines) {
      const gap = Math.abs(l.nx * x + l.nz * z - l.d), u = -l.nz * x + l.nx * z;
      if (gap < near && u > l.u0 - 0.3 && u < l.u1 + 0.3) { near = gap; best = { line: l, u }; }
    }
    return best;
  };
  for (const e of pillars) {
    const { p } = e, x = (p.x0 + p.x1) / 2, z = (p.z0 + p.z1) / 2, r = Math.max(p.x1 - p.x0, p.z1 - p.z0) / 2;
    if (p.leans) continue;
    const host = hostOf(p, 0.45);
    if (host) { hosted.push({ ...e, ...host }); continue; }
    const near = posts.find((q) => Math.hypot(q.x - x, q.z - z) < 0.35);
    if (near) { near.list.push(e); near.y0 = Math.min(near.y0, p.y0); near.y1 = Math.max(near.y1, p.y1); if (p.y0 - p.base < 0.6) near.base = p.base; if (p.y1 - p.y0 > 1) near.r = r; }
    else posts.push({ x, z, y0: p.y0, y1: p.y1, r, base: p.base, list: [e] });
  }

  /** Cut a piece off at a slanting plane and close the break. */
  const snap = (p: RuinPiece, y: number, ax: number, az: number, c: RGB) => {
    const a = p.pos, cx = (p.x0 + p.x1) / 2, cz = (p.z0 + p.z1) / 2, rim: number[][] = [];
    const over = (i: number) => a[i + 1] - y - (a[i] - cx) * ax - (a[i + 2] - cz) * az;
    for (let i = 0; i + 8 < a.length; i += 9) {
      const pts: number[][] = [];
      for (let v = 0; v < 3; v++) {
        const s = i + v * 3, e = i + ((v + 1) % 3) * 3, ds = over(s), de = over(e);
        if (ds <= 0) pts.push([a[s], a[s + 1], a[s + 2]]);
        if ((ds <= 0) !== (de <= 0)) {
          const t = ds / (ds - de), q = [a[s] + (a[e] - a[s]) * t, a[s + 1] + (a[e + 1] - a[s + 1]) * t, a[s + 2] + (a[e + 2] - a[s + 2]) * t];
          pts.push(q); rim.push(q);
        }
      }
      for (let v = 1; v + 1 < pts.length; v++) out.tri(pts[0], pts[v], pts[v + 1], c);
    }
    if (rim.length > 2) {
      // (what is cut is nearly always round or square: the break is closed as a fan round its middle)
      const mx = rim.reduce((s, q) => s + q[0], 0) / rim.length, mz = rim.reduce((s, q) => s + q[2], 0) / rim.length;
      const ring = rim.map((q) => ({ q, a: Math.atan2(q[2] - mz, q[0] - mx) })).sort((m, n) => m.a - n.a).filter((q, i, l) => i === 0 || q.a - l[i - 1].a > 0.01);
      const top = core(c), my = y + (mx - cx) * ax + (mz - cz) * az + 0.05;
      for (let i = 0; i < ring.length; i++) out.tri([mx, my, mz], ring[i].q, ring[(i + 1) % ring.length].q, wet ? mix(top, MOSS, 0.35) : top);
    }
  };
  const asIs = (p: RuinPiece, c: RGB) => {
    const a = p.pos;
    for (let i = 0; i + 8 < a.length; i += 9) out.tri([a[i], a[i + 1], a[i + 2]], [a[i + 3], a[i + 4], a[i + 5]], [a[i + 6], a[i + 7], a[i + 8]], c);
    out.end();
  };
  const fallWay = range(0, Math.PI * 2);
  const drums: [number, number, number, number, number, number, RGB][] = [];
  for (const q of posts) {
    if (q.list.every((e) => rotten(e.p))) continue;
    const h = q.y1 - q.base;
    if (q.y0 - q.base > 0.9) continue; // stood on a floor or a beam that has gone
    const luck = hash2(q.x * 3.3 + sx, q.z * 3.3 + sz), f = share(q.x, q.z) + (luck - 0.5) * 0.35;
    let top = Infinity;
    if (h > 1.5 && f < [0.55, 0.62, 0.6, 0.56][age]) top = q.base + Math.max(0.2, h * Math.min(0.85, (0.1 + 0.8 * hash2(q.z * 5.1, q.x * 2.7 + sx)) * [1.2, 1, 0.9, 0.6][age]));
    else if (h <= 1.5 && luck < [0, 0.15, 0.4, 0.55][age]) continue;
    // (a post as slender as a mast does not stand alone)
    if (h > Math.max(5, Math.min(13, 26 * q.r))) top = Math.min(top, q.base + Math.max(3, Math.min(8, 16 * q.r)) * (0.6 + 0.6 * luck));
    if (kind === 'timber' && age > 1) top = Math.min(top, q.base + 0.4 * luck);
    const ax = (luck - 0.5) * 0.5, az = (hash2(q.x, q.z * 7) - 0.5) * 0.5;
    for (const { p } of q.list) {
      const c = weather(p.rgb);
      if (p.y0 >= top - 0.02) continue;
      if (p.y1 <= top) asIs(p, c);
      else { snap(p, top, ax, az, c); out.end(); }
    }
    built(q.x, q.z, Math.min(top, q.y1));
    if (Math.min(top, q.y1) - q.base > 0.7) solid.push({ x: q.x, z: q.z, w: q.r * 1.8, d: q.r * 1.8, rotY: 0 });
    const round = q.list.some((e) => e.facets > 5);
    if (top < q.y1 && round && q.r > 0.17 && h > 2.2 && rng() < [1, 0.85, 0.6, 0.35][age]) {
      const r = Math.min(q.r, 1.1), way = fallWay + range(-0.25, 0.25), len = Math.max(0.5, r * 1.9), n = Math.min(5, Math.floor((q.y1 - top) / len));
      let s = r + 0.5;
      const shaft = weather(q.list.find((e) => e.facets > 5)!.p.rgb);
      for (let i = 0; i < n; i++) {
        if (rng() < 0.75) drums.push([q.x + Math.cos(way) * (s + len / 2), q.z + Math.sin(way) * (s + len / 2), r * 0.94, len * 0.92, way + range(-0.14, 0.14), q.base, shaft]);
        s += len + range(0.02, 0.3);
      }
    }
  }
  for (const { p } of pillars) if (p.leans) { snap(p, p.base + 0.9, 0.05, 0.05, weather(p.rgb)); out.end(); }

  // the walls, from the lowest up
  // (and what is stuck on them after them, for it stays only where the wall behind it does)
  const stuck = (s: Slab) => s.trim && s.t < 0.3;
  slabs.sort((a, b) => +stuck(a) - +stuck(b) || a.face.y0 - b.face.y0);
  const strip = (s: Slab, off: number, t: number, tops: (u: number, h: number) => number, outer: boolean, inner: boolean) => {
    const f = s.face, l = s.line, c = f.piece.rgb, dot = f.nx * l.nx + f.nz * l.nz > 0 ? 1 : -1;
    const mine = holes.filter((h) => {
      const k = h.face.nx * f.nx + h.face.nz * f.nz;
      if (Math.abs(k) < 0.97) return false;
      const gap = h.face.d * k - f.d;
      if (gap > 0.6 || gap < -(s.hollow ? 0.35 : s.t + 0.4)) return false;
      const a = k > 0 ? h.face.u0 : -h.face.u1, b = k > 0 ? h.face.u1 : -h.face.u0;
      return b > f.u0 && a < f.u1 && h.face.y1 > f.y0 && h.face.y0 < f.y1;
    }).map((h) => ({ h, k: h.face.nx * f.nx + h.face.nz * f.nz > 0 ? 1 : -1 }));
    // a beam, a frieze, a wall over an arcade: what is under it decides whether it is there
    const at = (u: number): [number, number] => [f.nx * (f.d - s.t / 2) + f.tx * u, f.nz * (f.d - s.t / 2) + f.tz * u];
    const ground = (u: number) => { const [x, z] = at(u); return l.base(x, z); };
    const cuts: number[] = [f.u0, f.u1];
    const mark = (u: number) => { if (u > f.u0 + 0.004 && u < f.u1 - 0.004) cuts.push(u); };
    for (let i = 0; i < f.tris.length; i += 2) mark(f.tris[i]);
    for (const { h, k } of mine) for (let i = 0; i < h.face.tris.length; i += 2) mark(h.face.tris[i] * k);
    // (the top is broken only where it steps, and steps below the top of this piece: the rest is drawn in one)
    const steps = (k: number) => {
      const a = heightAt(l, k), b = heightAt(l, habit.course ? k - 1 : k + 1), low = Math.min(a, b), u = dot * k * habit.cell;
      return low - 0.1 < f.y1 - ground(Math.max(f.u0, Math.min(f.u1, u))) && (!habit.course || Math.abs(a - b) > 0.02);
    };
    const phase = habit.course ? 0 : 0.5, k0 = Math.ceil((dot > 0 ? f.u0 : -f.u1) / habit.cell - phase), k1 = Math.floor((dot > 0 ? f.u1 : -f.u0) / habit.cell - phase);
    for (let k = k0; k <= k1; k++) if (steps(k)) mark(dot * k * habit.cell + dot * phase * habit.cell);
    cuts.sort((m, n) => m - n);
    const us: number[] = [cuts[0]];
    for (const u of cuts) if (u - us[us.length - 1] > 0.006) us.push(u);
    const n = us.length - 1;
    if (n < 1) return;
    const high = f.y0 - ground((f.u0 + f.u1) / 2) > 0.7;
    // how much of its foot has something standing under it
    let borne = 0, span = 0;
    const carried: boolean[] = [];
    for (let i = 0; i < n; i++) {
      const u = (us[i] + us[i + 1]) / 2, [x, z] = at(u), y = high ? standing(x, z) : Infinity;
      carried[i] = y > f.y0 - 0.45;
      const w = us[i + 1] - us[i];
      span += w;
      if (high && (tallMap.size === 0 || carried[i])) borne += w;
    }
    const beam = !!s.beam || (high && !s.trim && borne < 0.72 * span && posts.length > 1);
    const cols: Span[][] = [];
    for (let i = 0; i < n; i++) {
      const ua = us[i], ub = us[i + 1], um = (ua + ub) / 2;
      let list = spansAt(f.tris, ua, ub, 1);
      for (const { h, k } of mine) for (const cut of spansAt(h.face.tris, ua, ub, k)) {
        if (h.whole) { const g = ground(um); if (cut.a0 - g < 1.3) { cut.a0 -= 0.15; cut.a1 -= 0.15; } }
        list = without(list, cut);
      }
      if (!beam || f.y1 - f.y0 > 2.5) { // (a wall on a row of arches is carried like a beam and breaks like a wall)
        const g = ground(um), v = l.nx * f.nx + l.nz * f.nz > 0 ? 1 : -1;
        const ha = g + tops(ua, topAt(l, v * (habit.course ? um : ua))), hb = g + tops(ub, topAt(l, v * (habit.course ? um : ub)));
        const tilt = habit.course ? (hash2(Math.floor(v * um / habit.cell) * 1.3, l.id) - 0.5) * 0.16 : 0;
        const lost = list.length ? Math.max(0, list[list.length - 1].b0 - Math.max(ha, list[0].a0)) : 0;
        if (lost > 0.3 && outer && !s.trim) {
          const [x, z] = at(um);
          fell.push({ x, z, nx: f.nx, nz: f.nz, v: lost * (ub - ua) * Math.min(1.2, s.t), c, base: g });
        }
        list = list.map((e) => ({ a0: e.a0, a1: e.a1, b0: Math.max(e.a0, Math.min(e.b0, ha - tilt)), b1: Math.max(e.a1, Math.min(e.b1, hb + tilt)) })).filter((e) => thick(e) > (s.trim ? 0.02 : 0.05));
      }
      if (stuck(s)) {
        const [x, z] = at(um), y = standing(x, z) + 0.2;
        list = list.filter((e) => Math.max(e.a0, e.a1) < y - 0.3).map((e) => ({ a0: e.a0, a1: e.a1, b0: Math.min(e.b0, y), b1: Math.min(e.b1, y) }));
      }
      cols.push(list);
    }
    // nothing hangs in the air: what has no wall under it must be held at both its ends, and not span too far
    const held = (i: number, e: Span): boolean => (high ? carried[i] && e.a0 < f.y0 + 0.5 : e.a0 - ground(us[i]) < 0.75);
    const touch = (a: Span, b: Span) => a.b1 > b.a0 + 0.05 && a.a1 < b.b0 - 0.05;
    const beside = (u: number, e: Span) => { const [x, z] = at(u); return standing(x, z) > Math.min(e.b0, e.a0 + 0.6); };
    const seen = new Set<Span>();
    for (let i = 0; i < n; i++) for (const first of cols[i]) {
      if (seen.has(first) || held(i, first)) continue;
      // all that hangs together is judged together: the piers and panels over a wide shop window are one wall
      const group: [number, Span][] = [[i, first]];
      seen.add(first);
      let left = false, right = false, a = i, b = i;
      for (let g = 0; g < group.length; g++) {
        const [k, e] = group[g];
        if (k < a) a = k;
        if (k > b) b = k;
        if (k === 0) left ||= beside(us[0] - 0.35, e);
        else for (const q of cols[k - 1]) if (touch(q, e)) { if (held(k - 1, q)) left = true; else if (!seen.has(q)) { seen.add(q); group.push([k - 1, q]); } }
        if (k === n - 1) right ||= beside(us[n] + 0.35, e);
        else for (const q of cols[k + 1]) if (touch(e, q)) { if (held(k + 1, q)) right = true; else if (!seen.has(q)) { seen.add(q); group.push([k + 1, q]); } }
      }
      const w = us[b + 1] - us[a];
      if (!((left && right && w < 5.5) || ((left || right) && w < 0.55))) for (const [k, q] of group) cols[k] = cols[k].filter((m) => m !== q);
    }
    // draw what is left
    const P = (u: number, y: number, back: boolean): number[] => {
      const d = f.d + f.lean * (y - f.yr) - off - (back ? t : 0);
      return [f.nx * d + f.tx * u, y, f.nz * d + f.tz * u];
    };
    const face = weather(c), stuff = core(face), lit = mul(stuff, 1.06), rough = s.hollow ? mix(stuff, face, 0.35) : face;
    const shade = (i: number, k: RGB) => mul(k, 0.95 + 0.1 * hash2(i * 1.31 + l.id, i * 3.7 + sx));
    const cell = (i: number) => Math.floor(((us[i] + us[i + 1]) / 2) / habit.cell);
    for (let i = 0; i < n; i++) {
      const ua = us[i], ub = us[i + 1];
      for (const e of cols[i]) {
        const A = P(ua, e.a0, false), B = P(ub, e.a1, false), C = P(ub, e.b1, false), D = P(ua, e.b0, false);
        const A2 = P(ua, e.a0, true), B2 = P(ub, e.a1, true), C2 = P(ub, e.b1, true), D2 = P(ua, e.b0, true);
        const k = cell(i);
        if (outer) out.quad(A, B, C, D, face);
        if (inner && !(s.trim && t < 0.34)) out.quad(B2, A2, D2, C2, rough);
        const green = wet && !s.trim ? smoothstep(0.35, 0.75, valueNoise(D[0] * 0.8 + sx, D[2] * 0.8)) * [0, 0.45, 0.75, 0.85][age] : 0;
        out.quad(D, C, C2, D2, green ? mix(shade(k, lit), hash2(k, 3) < 0.5 ? MOSS : GRASS[0], green) : shade(k, lit));
        if (e.a0 + e.a1 > 2 * ground(ua) + 0.1 && !(s.trim && t < 0.12)) out.quad(A, A2, B2, B, mul(stuff, 0.85));
        if (!s.trim || t > 0.3) { const [x, z] = at((ua + ub) / 2); built(x, z, Math.min(e.b0, e.b1)); if (ub - ua > 0.8) { const [x1, z1] = at(ua + 0.2), [x2, z2] = at(ub - 0.2); built(x1, z1, e.b0); built(x2, z2, e.b1); } }
      }
    }
    if (outer && !s.trim) {
      const inWay = (i: number) => { const g = ground((us[i] + us[i + 1]) / 2); return cols[i].some((e) => e.a0 - g < 1.5 && Math.max(e.b0, e.b1) - g > 0.7); };
      for (let i = 0; i < n; i++) {
        if (!inWay(i)) continue;
        const ua = us[i];
        while (i + 1 < n && inWay(i + 1)) i++;
        const [x, z] = at((ua + us[i + 1]) / 2);
        if (us[i + 1] - ua > 0.15) solid.push({ x, z, w: us[i + 1] - ua, d: Math.max(0.15, s.t), rotY: Math.atan2(-f.tz, f.tx) });
      }
    }
    // the upright ends: where a strip stands beside nothing, or beside something lower
    for (let i = 0; i <= n; i++) {
      const u = us[i], L = i > 0 ? cols[i - 1].map((e) => [e.a1, e.b1]) : [], R = i < n ? cols[i].map((e) => [e.a0, e.b0]) : [];
      for (const [from, take, way] of [[L, R, 1], [R, L, -1]] as [number[][], number[][], number][]) {
        let rest = from.map((e) => [e[0], e[1]]);
        for (const q of take) {
          const next: number[][] = [];
          for (const e of rest) {
            if (q[1] <= e[0] || q[0] >= e[1]) { next.push(e); continue; }
            if (q[0] > e[0]) next.push([e[0], q[0]]);
            if (q[1] < e[1]) next.push([q[1], e[1]]);
          }
          rest = next;
        }
        for (const [y0, y1] of rest) {
          if (y1 - y0 < (s.trim && t < 0.12 ? 0.3 : 0.05)) continue;
          const A = P(u, y0, false), B = P(u, y1, false), C = P(u, y1, true), D = P(u, y0, true), k = shade(cell(Math.min(i, n - 1)), i === 0 || i === n ? face : stuff);
          if (way > 0) out.quad(A, D, C, B, k); else out.quad(D, A, B, C, k);
        }
      }
    }
    // ivy over the old walls of a wet country
    if (wet && outer && !s.trim && age > 0 && f.u1 - f.u0 > 1.5 && !f.lean) {
      const climb = (u: number) => {
        const [x, z] = at(u), j = Math.round(u * 1.6);
        return (valueNoise(x * 0.33 + sz + 9, z * 0.33 + sx) + 0.16 * (hash2(j, l.id + 5) - 0.5) - [1, 0.7, 0.56, 0.58][age]) * 13;
      };
      const P = (u: number, y: number, o2: number): number[] => { const d = f.d - off + o2; return [f.nx * d + f.tx * u, y, f.nz * d + f.tz * u]; };
      for (let i = 0; i < n; i++) {
        const e = cols[i][0], w = us[i + 1] - us[i];
        if (!e || e.a0 - ground((us[i] + us[i + 1]) / 2) > 0.3) continue;
        // it spreads from its roots to a ragged edge, thick below and thin where it is still climbing
        const m = Math.max(1, Math.round(w / 0.7));
        for (let j = 0; j < m; j++) {
          const ta = j / m, tb = (j + 1) / m, ua = us[i] + w * ta, ub = us[i] + w * tb, ra = climb(ua), rb = climb(ub);
          if (ra < 0.2 && rb < 0.2) continue;
          const fa = e.a0 + (e.a1 - e.a0) * ta, fb = e.a0 + (e.a1 - e.a0) * tb, ya = Math.min(e.b0 + (e.b1 - e.b0) * ta + 0.06, fa + Math.max(0, ra)), yb = Math.min(e.b0 + (e.b1 - e.b0) * tb + 0.06, fb + Math.max(0, rb));
          const k = mul(IVY[Math.round(ua * 1.6) & 1], 0.8 + 0.4 * hash2(Math.round(ua * 2.3), l.id + 8)), ma = (fa + ya) / 2, mb = (fb + yb) / 2, q = 0.12 + 0.12 * hash2(Math.round(ua * 2.3), l.id), r = 0.12 + 0.12 * hash2(Math.round(ub * 2.3), l.id);
          out.quad(P(ua, fa, 0.14), P(ub, fb, 0.14), P(ub, mb, r), P(ua, ma, q), mul(k, 0.85));
          out.quad(P(ua, ma, q), P(ub, mb, r), P(ub, yb, 0.02), P(ua, ya, 0.02), k);
        }
      }
    }
  };
  for (const s of slabs) {
    if (dropped.has(s.face) || (s.t < 0.3 && rotten(s.face.piece))) continue;
    // (a screen of thin bars or fins across a front does not outlive what it was fixed to, nor do the bare edges of its floors)
    const g = s.face, wide = g.u1 - g.u0, tall = g.y1 - g.y0;
    if (age > 0 && wide > 3 && tall > 1 && g.y1 - g.piece.base > 2.5 && g.area < (s.t < 0.45 ? 0.4 : 0.05) * wide * tall) continue;
    if (s.layers === 1) strip(s, 0, s.t, (_u, h) => h, true, true);
    else {
      // a thick wall is two skins and a core of rubble, and they do not break level with one another
      const skin = Math.min(0.5, s.t * 0.28), id = s.line.id;
      const worn = (k: number, most: number) => (u: number, h: number) => Math.max(0.15, h - most * hash2(Math.floor(u / habit.cell) + k * 31, id + k));
      strip(s, 0, skin, (_u, h) => h, true, false);
      strip(s, skin, s.t - 2 * skin, worn(1, Math.min(1, 0.25 * high)), false, false);
      strip(s, s.t - skin, skin, worn(2, Math.min(1.6, 0.35 * high)), false, true);
    }
    out.end();
  }
  for (const { f, line } of skins) {
    const a = f.piece.pos, c = weather(f.piece.rgb), same = line.nx * f.nx + line.nz * f.nz > 0 ? 1 : -1;
    const near = holes.filter((h) => inside(h.face, f, 0.6) && apart(h.face, f) < 0.6).map((h) => ({ h: h.face, k: h.face.nx * f.nx + h.face.nz * f.nz > 0 ? 1 : -1 }));
    for (let i = 0; i + 8 < a.length; i += 9) {
      const x = (a[i] + a[i + 3] + a[i + 6]) / 3, z = (a[i + 2] + a[i + 5] + a[i + 8]) / 3, y = (a[i + 1] + a[i + 4] + a[i + 7]) / 3, u = x * f.tx + z * f.tz;
      if (Math.max(a[i + 1], a[i + 4], a[i + 7]) > line.base(x, z) + topAt(line, u * same) + 0.03) continue;
      if (near.some(({ h, k }) => u * k > h.u0 && u * k < h.u1 && y > h.y0 && y < h.y1)) continue;
      out.tri([a[i], a[i + 1], a[i + 2]], [a[i + 3], a[i + 4], a[i + 5]], [a[i + 6], a[i + 7], a[i + 8]], c);
    }
    out.end();
  }
  // what stood against a wall breaks with it
  for (const { p, line, u } of hosted) {
    const c = weather(p.rgb), y = line.base((p.x0 + p.x1) / 2, (p.z0 + p.z1) / 2) + topAt(line, u);
    if (rotten(p) || p.y0 >= y - 0.1 || holes.some((h) => within(p, h.face))) continue;
    if (p.y1 <= y + 0.05) asIs(p, c);
    else { snap(p, y - 0.02, 0, 0, c); out.end(); }
  }
  for (const p of bits) {
    const x = (p.x0 + p.x1) / 2, z = (p.z0 + p.z1) / 2, host = hostOf(p, 0.5), foot = p.y0 - p.base;
    if (rotten(p) || holes.some((h) => within(p, h.face))) continue;
    if (host) { if (p.y1 - host.line.base(x, z) > topAt(host.line, host.u) + 0.04) continue; }
    else if (foot > 0.3 && standing(x, z) < p.y0 - 0.12) continue;
    else if (foot <= 0.3 && hash2(x * 4, z * 4) < [0, 0.2, 0.45, 0.6][age]) continue;
    asIs(p, weather(p.rgb));
  }
  for (const p of keep) asIs(p, p.state === 'whole' ? p.rgb : weather(p.rgb));

  // --------------------------------------------------------------- what fell
  let total = 0;
  for (const e of fell) total += e.v;
  // the ground a place stands on, and whether it was under a roof
  const ground = (x: number, z: number) => { const y = plan.solidTop(x, z); return y > -Infinity ? Math.max(0, y) : 0; };
  const pad = 0.8, gw = bw + 2 * pad, gd = bd + 2 * pad;
  const step = Math.max(0.75, Math.min(3, Math.sqrt((gw * gd) / Math.max(260, Math.min(800, like.triangles / 7))))), nx = Math.max(3, Math.floor(gw / step) + 1), nz = Math.max(3, Math.floor(gd / step) + 1);
  const gx0 = (box.min.x + box.max.x - (nx - 1) * step) / 2, gz0 = (box.min.z + box.max.z - (nz - 1) * step) / 2;
  const heap = new Float32Array(nx * nz), roofed = new Uint8Array(nx * nz);
  let tile: RGB | null = null, most = 0;
  for (const p of roofs) {
    const a = (p.x1 - p.x0) * (p.z1 - p.z0);
    if (a > most && p.roof === 'cover') { most = a; tile = p.rgb; }
    if (a < 3) continue;
    // (a ring of seats or a yard's four ranges drawn as one piece does not roof what it goes round)
    let plan = 0;
    for (let i = 0; i + 8 < p.pos.length; i += 9) plan += Math.abs((p.pos[i + 3] - p.pos[i]) * (p.pos[i + 8] - p.pos[i + 2]) - (p.pos[i + 6] - p.pos[i]) * (p.pos[i + 5] - p.pos[i + 2])) / 2;
    if (plan < 0.55 * a) continue;
    for (let i = Math.max(0, Math.ceil((p.x0 - gx0) / step)); i <= Math.min(nx - 1, Math.floor((p.x1 - gx0) / step)); i++)
      for (let j = Math.max(0, Math.ceil((p.z0 - gz0) / step)); j <= Math.min(nz - 1, Math.floor((p.z1 - gz0) / step)); j++) roofed[j * nx + i] = 1;
  }
  const bulk = { stone: 0.75, brick: 0.8, concrete: 0.5, earth: 1.15, timber: 0.5 }[kind] * [0.9, 1, 0.9, 0.8][age];
  for (const e of fell) {
    // it falls both ways, more of it inwards
    for (const [o2, k] of [[0.9, 0.35], [-0.9, 0.65]]) {
      const x = (e.x + e.nx * o2 - gx0) / step, z = (e.z + e.nz * o2 - gz0) / step, i = Math.floor(x), j = Math.floor(z), fx = x - i, fz = z - j;
      for (const [di, dj, w] of [[0, 0, (1 - fx) * (1 - fz)], [1, 0, fx * (1 - fz)], [0, 1, (1 - fx) * fz], [1, 1, fx * fz]]) {
        const a = i + di, b = j + dj;
        if (a > 0 && a < nx - 1 && b > 0 && b < nz - 1) heap[b * nx + a] += (e.v * k * w * bulk) / (step * step);
      }
    }
  }
  for (let pass = 0; pass < 2; pass++) {
    const was = heap.slice();
    for (let j = 1; j < nz - 1; j++) for (let i = 1; i < nx - 1; i++) {
      const k = j * nx + i;
      heap[k] = was[k] * 0.4 + (was[k - 1] + was[k + 1] + was[k - nx] + was[k + nx]) * 0.15;
    }
  }
  const limit = Math.min(2.4, 0.5 + high * 0.13), ys = new Float32Array(nx * nz), gs = new Float32Array(nx * nz);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const k = j * nx + i, x = gx0 + i * step, z = gz0 + j * step;
    let h = limit * (1 - Math.exp(-heap[k] / limit));
    if (roofed[k]) h += (kind === 'timber' ? 0.16 : 0.24) * [1, 1, 1.1, 1.2][age];
    h = h * (0.45 + 1.1 * valueNoise(x * 0.75 + sx, z * 0.75 + sz)) - (roofed[k] ? 0.06 : 0.14);
    if (i === 0 || j === 0 || i === nx - 1 || j === nz - 1) h = -0.1;
    gs[k] = ground(x, z);
    ys[k] = gs[k] + Math.max(-0.12, h);
  }
  const mound = (x: number, z: number) => {
    const a = Math.max(0, Math.min(nx - 1.001, (x - gx0) / step)), b = Math.max(0, Math.min(nz - 1.001, (z - gz0) / step)), i = Math.floor(a), j = Math.floor(b), fx = a - i, fz = b - j, k = j * nx + i;
    const g = ground(x, z), h = (q: number) => ys[q] - gs[q];
    return g + Math.max(0, (h(k) * (1 - fx) + h(k + 1) * fx) * (1 - fz) + (h(k + nx) * (1 - fx) + h(k + nx + 1) * fx) * fz);
  };
  // the colour of the rubble is that of the walls it came from
  const sum: RGB = [0, 0, 0];
  for (const e of fell) for (let i = 0; i < 3; i++) sum[i] += e.c[i] * e.v;
  const rubble = weather(total ? mul(sum, 1 / total) : CORE), loose = mix(rubble, core(rubble), 0.6), tiles = tile ? weather(tile) : loose;
  const gone = [0, 0.3, 0.72, 0.93][age];
  for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const k = j * nx + i, q = [k, k + 1, k + nx + 1, k + nx];
    const lo = Math.min(gs[q[0]], gs[q[1]], gs[q[2]], gs[q[3]]), hi = Math.max(gs[q[0]], gs[q[1]], gs[q[2]], gs[q[3]]);
    if (hi - lo > 0.25 || q.every((e) => ys[e] - gs[e] <= 0.015)) continue;
    const V = q.map((e) => [gx0 + (e % nx) * step, ys[e], gz0 + Math.floor(e / nx) * step]);
    const turn = (i + j) & 1;
    for (const t of turn ? [[0, 3, 1], [1, 3, 2]] : [[0, 2, 1], [0, 3, 2]]) {
      if (t.every((e) => ys[q[e]] - gs[q[e]] <= 0.01)) continue;
      const x = (V[t[0]][0] + V[t[1]][0] + V[t[2]][0]) / 3, z = (V[t[0]][2] + V[t[1]][2] + V[t[2]][2]) / 3, r = hash2(x * 5.1 + sx, z * 5.1);
      let c = mix(loose, mul(loose, 0.82), r);
      if (roofed[k] && tile && kind !== 'earth' && valueNoise(x * 0.6 + 4, z * 0.6 + sz) > 0.5) c = mix(c, tiles, 0.55);
      if (age === 0 && valueNoise(x * 0.4 + sz, z * 0.4) > 0.55) c = mix(c, SOOT, 0.5);
      const over = smoothstep(1 - gone - 0.12, 1 - gone + 0.2, valueNoise(x * 0.45 + sz, z * 0.45 + sx) * 0.7 + 0.3 * r);
      c = dry ? mix(c, SAND, over * 0.75) : mix(c, GRASS[Math.floor(r * 2.99)], over);
      out.tri(V[t[0]], V[t[1]], V[t[2]], c);
    }
  }
  out.end();

  // blocks, where the walls came down
  /** Whether a round thing of radius `r` lies within the bounds of the building. */
  const lies = (x: number, z: number, r: number) => x - r > box.min.x && x + r < box.max.x && z - r > box.min.z && z + r < box.max.z;
  const pickFall = () => {
    let r = rng() * total;
    for (const e of fell) { r -= e.v; if (r <= 0) return e; }
    return fell[fell.length - 1];
  };
  if (fell.length) {
    const n = Math.round(Math.min(Math.max(26, Math.min(90, like.triangles / 60)), 6 + total * 0.9) * habit.blocks * [1, 1, 0.75, 0.5][age]);
    for (let i = 0; i < n; i++) {
      const e = pickFall(), far = Math.pow(rng(), 1.6) * (1.2 + Math.min(4, high * 0.28)), side = rng() < 0.45 ? 1 : -1;
      const x = e.x + e.nx * side * (0.45 + far) + range(-0.5, 0.5), z = e.z + e.nz * side * (0.45 + far) + range(-0.5, 0.5);
      const s = range(0.6, 1.25), [w, h, d] = habit.block;
      if (ground(x, z) > e.base + 0.5 || x < box.min.x || z < box.min.z || x > box.max.x || z > box.max.z) continue;
      const c = weather(rng() < 0.55 ? e.c : core(e.c));
      const flat = rng() < 0.6;
      out.box(x, mound(x, z) - h * s * (flat ? 0.28 : 0.4), z, w * s, h * s, d * s, rng() * 6.3, flat ? range(-0.12, 0.12) : range(-0.7, 0.7), flat ? range(-0.12, 0.12) : range(-0.5, 0.5), wet && rng() < 0.35 * age ? mix(c, MOSS, 0.5) : mul(c, range(0.92, 1.06)));
      if (i % 6 === 5) out.end();
    }
    out.end();
  }
  for (const [x, z, r, len, yaw, base, c] of drums) {
    const g = ground(x, z);
    if (g > base + 0.4 || !lies(x, z, Math.max(r, len / 2) - 0.6)) continue;
    out.drum(x, g - 0.06 * r, z, r, len, yaw, mul(c, range(0.94, 1.04)));
    out.end();
  }
  // the timbers of the roof, while they last
  if (roofs.length && age < 3 && kind !== 'concrete') {
    const big = roofs.filter((p) => (p.x1 - p.x0) * (p.z1 - p.z0) > 5);
    const n = big.length ? Math.round(Math.min(16, 3 + (bw * bd) / 22) * [1, 0.8, 0.25][age] * (kind === 'timber' ? 1.6 : 1)) : 0;
    for (let i = 0; i < n; i++) {
      const p = big[Math.floor(rng() * big.length)], len = Math.min(range(2, 5), 0.7 * Math.max(p.x1 - p.x0, p.z1 - p.z0));
      const x = range(p.x0 + 0.6, p.x1 - 0.6), z = range(p.z0 + 0.6, p.z1 - 0.6), g = mound(x, z), yaw = rng() * 6.3, tip = rng() < 0.35 ? range(0.2, 0.55) : range(-0.04, 0.1);
      const half = (Math.sin(tip) * len) / 2, burnt = age === 0 && rng() < 0.7;
      if (Math.abs(ground(x, z) - p.base) > 2.5 || !lies(x, z, len * 0.45 * Math.max(Math.abs(Math.cos(yaw)), Math.abs(Math.sin(yaw))) - 0.5)) continue;
      out.box(x, g + half + 0.02, z, len, 0.17, 0.2, yaw, 0, tip, burnt ? mul(SOOT, range(0.9, 1.5)) : mul(TIMBER_OLD, range(0.8, 1.1)));
    }
    out.end();
  }
  // posts of a timber building that outlive its walls a while
  if (kind === 'timber' && age < 3) for (const s of slabs) {
    const f = s.face, w = f.u1 - f.u0;
    if (s.trim || w < 1.6 || f.y1 - f.y0 < 1.5 || f.y0 - f.piece.base > 0.9) continue;
    const n = Math.max(1, Math.round(w / 2.2));
    for (let i = 0; i <= n; i++) {
      const u = f.u0 + 0.12 + (i / n) * (w - 0.24), x = f.nx * (f.d - 0.12) + f.tx * u, z = f.nz * (f.d - 0.12) + f.tz * u, r = hash2(x * 2.9 + sx, z * 2.9 + sz);
      if (r < [0.1, 0.3, 0.6][age]) continue;
      const h = (f.y1 - f.y0) * Math.min(1, [0.5, 0.35, 0.15][age] + r * [0.6, 0.5, 0.25][age]);
      out.box(x, f.y0 - 0.1, z, 0.2, h, 0.2, Math.atan2(f.tx, f.tz), (r - 0.5) * 0.14, (hash2(z, x) - 0.5) * 0.14, age === 0 ? mul(SOOT, 1.3) : mul(TIMBER_OLD, 0.75 + 0.3 * r));
    }
    out.end();
  }

  // --------------------------------------------------------------- what grows
  const plants = Math.min(dry ? 14 : 46, Math.round((bw * bd) ** 0.62 * [0, 0.9, 1.5, 1.5][age] * (dry ? 0.25 : 1)));
  for (let i = 0; i < plants; i++) {
    let x = range(box.min.x - 1, box.max.x + 1), z = range(box.min.z - 1, box.max.z + 1);
    if (fell.length && rng() < 0.7) { const e = pickFall(), q = range(0.3, 1.8) * (rng() < 0.5 ? 1 : -1); x = e.x + e.nx * q + range(-0.6, 0.6); z = e.z + e.nz * q + range(-0.6, 0.6); }
    if (standing(x, z) > ground(x, z) + 0.3 || !lies(x, z, 0)) continue;
    const y = mound(x, z), r = rng();
    if (!dry && r > 0.94 && age > 1) {
      // a young tree has seeded itself
      const h = range(1.6, 3.4), c = GRASS[0];
      out.box(x, y - 0.1, z, 0.13, h * 0.6, 0.13, r * 9, 0.04, 0.05, mul(TIMBER_OLD, 0.7));
      out.bush(x, y + h * 0.4, z, h * 0.33, h * 0.62, mul(c, 0.85), r * 20);
    } else if (r > (dry ? 0.5 : 0.62)) out.bush(x, y, z, range(0.3, 0.75), range(0.3, 0.85), dry ? lin(0x8b8a58) : mul(IVY[1], range(0.95, 1.35)), r * 20);
    else for (let k = 0; k < 3; k++) out.tuft(x + range(-0.5, 0.5), mound(x, z), z + range(-0.5, 0.5), range(0.2, 0.5), dry ? lin(0xb5a468) : GRASS[k], r * 9 + k);
    out.end();
  }

  // --------------------------------------------------------------- the model
  out.ground();
  const n = out.pos.length / 3, pos = new Float32Array(out.pos), col = new Float32Array(out.col), nor = new Float32Array(n * 3);
  for (let i = 0; i < n * 3; i += 9) {
    const ax = pos[i + 3] - pos[i], ay = pos[i + 4] - pos[i + 1], az = pos[i + 5] - pos[i + 2], bx2 = pos[i + 6] - pos[i], by = pos[i + 7] - pos[i + 1], bz = pos[i + 8] - pos[i + 2];
    const x = ay * bz - az * by, y = az * bx2 - ax * bz, z = ax * by - ay * bx2, l = Math.hypot(x, y, z) || 1;
    for (let v = 0; v < 9; v += 3) { nor[i + v] = x / l; nor[i + v + 1] = y / l; nor[i + v + 2] = z / l; }
  }
  for (let i = 0; i < n; i++) {
    // the same soft shade at the foot of the walls as on a building in use
    const t = Math.min(1, Math.max(0, pos[i * 3 + 1] / 2.2)), f = 0.88 + 0.12 * t * t * (3 - 2 * t);
    col[i * 3] *= f; col[i * 3 + 1] *= f; col[i * 3 + 2] *= f;
  }
  // trees, graves and banks stand as they did, and one can still walk up to what is on solid ground
  const whole = plan.pieces.filter((p) => p.state === 'whole');
  const kept = like.colliders.filter((c) => ground(c.x, c.z) > 0.9 || whole.some((p) => c.x > p.x0 && c.x < p.x1 && c.z > p.z0 && c.z < p.z1 && p.y1 > 0.7 && c.w * c.d < 2 * (p.x1 - p.x0) * (p.z1 - p.z0) + 1));
  const decks = like.decks.filter((d) => Math.abs(ground(d.x, d.z) - (d.yEnds === undefined ? d.y : (d.y + d.yEnds) / 2)) < 0.6);
  // (a facing or a pier inside a wall that already stops a walker adds nothing)
  const blocks = solid.filter((c, i) => {
    const ux = (Math.cos(c.rotY) * c.w) / 2, uz = (-Math.sin(c.rotY) * c.w) / 2;
    return !solid.some((o, j) => {
      if (i === j || o.w * o.d < c.w * c.d || (o.w * o.d === c.w * c.d && j > i)) return false;
      const cos = Math.cos(o.rotY), sin = Math.sin(o.rotY), inside = (x: number, z: number) => Math.abs((x - o.x) * cos - (z - o.z) * sin) < o.w / 2 + 0.15 && Math.abs((x - o.x) * sin + (z - o.z) * cos) < o.d / 2 + 0.2;
      return inside(c.x - ux, c.z - uz) && inside(c.x + ux, c.z + uz);
    });
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.setAttribute('glow', new THREE.BufferAttribute(new Float32Array(n), 1));
  g.computeBoundingBox();
  g.computeBoundingSphere();
  const mesh = new THREE.Mesh(g, getMaterials().matte);
  mesh.userData.kind = 'matte';
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  const object = new THREE.Group();
  object.add(mesh);
  return { object, parts: out.parts, bounds: g.boundingBox!.clone(), colliders: [...blocks, ...kept], decks, cuts: like.cuts, triangles: n / 3, hasCutaway: false };
}

/** An opening with an arched head drawn with fewer corners: one cut through a wall need not be rounder than that. */
function plain(f: Face): Face {
  const w = f.u1 - f.u0;
  if (f.tris.length < 30 || w > 2.4) return f;
  const us = [0.002, 0.2 * w, 0.5 * w, 0.8 * w, w - 0.002].map((u) => f.u0 + u), tris: number[] = [];
  const at = us.map((u) => { const s = spansAt(f.tris, u - 0.001, u + 0.001, 1); return s.length === 1 ? [s[0].a0, s[0].b0] : null; });
  if (at.some((e) => !e)) return f;
  for (let i = 0; i < 4; i++) {
    const [a0, b0] = at[i]!, [a1, b1] = at[i + 1]!, p = us[i], q = us[i + 1];
    tris.push(p, a0, q, a1, q, b1, p, a0, q, b1, p, b0);
  }
  return { ...f, tris };
}

/** Whether a colour is that of bare timber: it rots out of a stone building long before the walls go. */
function wooden(c: RGB): boolean {
  return lum(c) < 0.17 && c[0] > c[1] && c[1] > c[2] && c[0] < 2.1 * c[1] && c[0] > 1.5 * c[2];
}

/** Whether a small piece lies within an opening. */
function within(p: RuinPiece, f: Face): boolean {
  const x = (p.x0 + p.x1) / 2, z = (p.z0 + p.z1) / 2, y = (p.y0 + p.y1) / 2, u = x * f.tx + z * f.tz;
  return Math.abs(x * f.nx + z * f.nz - f.d) < 0.5 && u > f.u0 - 0.02 && u < f.u1 + 0.02 && y > f.y0 && y < f.y1;
}
