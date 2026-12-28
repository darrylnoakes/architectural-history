import * as THREE from 'three';
import { P, hash2, smoothstep, valueNoise, type CutSample, type Era, type Road } from '@ah/kit';
import { STREET_STYLES, WATER_Y, pathColor, roadWidth, type Land, type Rect, type StreetStyle } from './land';

// Heights of the street layers above the ground. They must stack in this order: the depth offsets on
// their materials only settle ties at a distance and cannot be relied on to reorder them close up.
const PAVE_Y = 0.04;
const SQUARE_Y = 0.05;
const ROAD_Y = 0.07;
const LINE_Y = 0.09;

const SPAN = 1700;

/**
 * Grid lines along one axis: evenly spaced at `fine` between a and b (where the town and its
 * earthworks are), then wider and wider out to the horizon.
 */
function gridLines(centre: number, a: number, b: number, fine: number, grow: number): Float32Array {
  const out: number[] = [];
  const n = Math.max(1, Math.round((b - a) / fine));
  for (let i = 0; i <= n; i++) out.push(a + ((b - a) * i) / n);
  for (const dir of [-1, 1]) {
    let x = dir < 0 ? a : b;
    let step = fine;
    while (Math.abs(x - centre) < SPAN) {
      step = Math.min(80, step * grow);
      x += dir * step;
      out.push(x);
    }
  }
  return Float32Array.from(out.sort((p, q) => p - q));
}

const c1 = new THREE.Color();
const c2 = new THREE.Color();
const c3 = new THREE.Color();
const c4 = new THREE.Color();
// (the land is painted from a dozen colours, at every vertex: each is worked out of its hex code once)
const linear = new Map<number, THREE.Color>();
const hex = (h: number, into: THREE.Color) => {
  let c = linear.get(h);
  if (!c) linear.set(h, (c = new THREE.Color().setHex(h, THREE.SRGBColorSpace)));
  return into.copy(c);
};

function groundColour(land: Land, x: number, z: number, h: number, era: Era, out: THREE.Color) {
  const d = land.riverDist(x, z);
  const r = Math.hypot(x - land.site.centre[0], z - land.site.centre[1]);
  const env = era.env;
  const nz = valueNoise(x * 0.02, z * 0.02);

  // farmland
  const a = 0.35;
  const u = x * Math.cos(a) + z * Math.sin(a);
  const v = -x * Math.sin(a) + z * Math.cos(a);
  const [cw, cl] = env.fieldSize ?? [78, 62];
  // alternate the strip direction block by block so the open fields look like furlongs
  const block = hash2(Math.floor(u / 130) + 7, Math.floor(v / 130) - 3) > 0.5;
  const fu = Math.floor((block ? u : v) / cw);
  const fv = Math.floor((block ? v : u) / cl);
  const pick = hash2(fu * 1.31 + 3.1, fv * 2.17 - 1.7);
  const fieldTones = env.fieldTones ?? [env.fields, P.meadow, P.grassDry, P.crop, 0x93885f, P.grass, env.fields, P.meadow];
  const tone = fieldTones[Math.floor(pick * pick * fieldTones.length) % fieldTones.length];
  hex(tone, c1);
  hex(P.grass, c2).offsetHSL(0, -0.05, -0.05 + nz * 0.05);
  // barren ground (the desert): sand with patches of gravel, where the site says nothing grows
  const fertile = land.site.fertile ? Math.min(1, Math.max(0, land.site.fertile(x, z))) : 1;
  const barren = land.site.barren;
  if (barren && fertile < 1) {
    hex(barren[0], c4);
    hex(barren[1], c3);
    c4.lerp(c3, smoothstep(0.45, 0.8, valueNoise(x * 0.011 + 31, z * 0.011 - 17)) * 0.7);
    c4.offsetHSL(0, 0, (nz - 0.5) * 0.04);
    c2.lerp(c4, 1 - fertile);
  }
  const farmR = env.extent + 60 + 330 * (1 - env.treeCover * 0.85);
  const farmed = fertile * (env.farmed ?? 1) * (1 - smoothstep(farmR * 0.8, farmR * 1.15, r + nz * 60));
  c2.lerp(c1, farmed * 0.85);

  // the built-up area: one round patch about the site's centre, or the patches the era lists
  hex(env.ground, c1);
  hex(P.grass, c3);
  if (barren && fertile < 1) c3.lerp(c4, 1 - fertile);
  let core = 0;
  let inTown = 0;
  if (env.built) {
    for (const [bx, bz, e] of env.built) {
      const rb = Math.hypot(x - bx, z - bz);
      const t = 1 - smoothstep(e * 0.72, e * 1.08, rb + (nz - 0.5) * 34);
      if (t <= 0) continue;
      // (at its rim a patch is as faint as any patch gets, so the strongest of them changes smoothly)
      inTown = Math.max(inTown, t);
      core = Math.max(core, 0.3 + 0.45 * (1 - smoothstep(25, e, rb)));
    }
  } else {
    core = 0.3 + 0.45 * (1 - smoothstep(25, env.extent, r));
    inTown = 1 - smoothstep(env.extent * 0.72, env.extent * 1.08, r + (nz - 0.5) * 34);
  }
  c3.lerp(c1, core);
  c2.lerp(c3, inTown);

  // high ground is rougher and darker (in the desert it is bare rock)
  hex(0x7f9858, c1);
  if (barren && fertile < 1) c1.lerp(hex(barren[2], c3), 1 - fertile);
  c2.lerp(c1, smoothstep(5, 34, h) * 0.6);

  // river bed and banks
  const half = land.riverHalf;
  if (d < half + 3) {
    hex(0x7a7458, c1);
    c2.lerp(c1, 1 - smoothstep(half - 1.5, half + 3, d));
  }
  // lake bed, and a strand of sand and mud along the shore
  const k = land.site.lake;
  if (k && x > k.x0 && x < k.x1 && z > k.z0 && z < k.z1) {
    const g = land.site.relief(x, z);
    if (g < 0.6) {
      hex(0x8b8466, c1);
      c2.lerp(c1, 1 - smoothstep(WATER_Y, 0.6, g));
      hex(0x5d6a5c, c1);
      c2.lerp(c1, 1 - smoothstep(WATER_Y - 2.5, WATER_Y, g));
    }
  }
  out.copy(c2);
}

/** A polyline moved sideways by `d` metres (to its left for positive d), segment by segment. */
function offsetLine(pts: [number, number][], d: number): [number, number][] {
  return pts.map(([x, z], i) => {
    const [ax, az] = pts[Math.max(0, i - 1)];
    const [bx, bz] = pts[Math.min(pts.length - 1, i + 1)];
    const len = Math.hypot(bx - ax, bz - az) || 1;
    return [x - ((bz - az) / len) * d, z + ((bx - ax) / len) * d] as [number, number];
  });
}

function ribbon(
  /** The ground the ribbon is laid on, and what has been dug out of it. */
  land: Pick<Land, 'natural' | 'cuts'>,
  pts: [number, number][],
  width: number,
  lift: number,
  out: { pos: number[]; idx: number[] },
  flatUntil = 0,
  /** Width of the widest layer laid along the same line: every layer lies in its plane, so they stack cleanly on a slope. */
  span = width,
) {
  // resample the polyline every few metres so it follows the ground and stops at a ditch
  const samples: [number, number][] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, az] = pts[i];
    const [bx, bz] = pts[i + 1];
    const len = Math.hypot(bx - ax, bz - az);
    // in short steps near anything dug, so the road stops close to the lip
    const cb = land.cuts.bounds;
    const near = cb && Math.max(ax, bx) > cb[0] - 4 && Math.min(ax, bx) < cb[2] + 4 && Math.max(az, bz) > cb[1] - 4 && Math.min(az, bz) < cb[3] + 4;
    const steps = Math.max(1, Math.ceil(len / (near ? 0.8 : 4)));
    for (let s = 0; s < steps; s++) samples.push([ax + ((bx - ax) * s) / steps, az + ((bz - az) * s) / steps]);
  }
  samples.push(pts[pts.length - 1]);
  const base = out.pos.length / 3;
  for (let i = 0; i < samples.length; i++) {
    const [x, z] = samples[i];
    const p = samples[Math.max(0, i - 1)];
    const q = samples[Math.min(samples.length - 1, i + 1)];
    let tx = q[0] - p[0];
    let tz = q[1] - p[1];
    const tl = Math.hypot(tx, tz) || 1;
    tx /= tl;
    tz /= tl;
    const nx = -tz;
    const nzz = tx;
    // the ground at the two edges of the widest layer, lifted if it bulges between them
    const half = Math.max(span, width) / 2;
    const yl = Math.max(flatUntil, land.natural(x - nx * half, z - nzz * half));
    const yr = Math.max(flatUntil, land.natural(x + nx * half, z + nzz * half));
    const bulge = Math.max(0, Math.max(flatUntil, land.natural(x, z)) - (yl + yr) / 2);
    for (const s of [-1, 1]) {
      const px = x + (nx * s * width) / 2;
      const pz = z + (nzz * s * width) / 2;
      const t = 0.5 + (s * width) / (4 * half);
      out.pos.push(px, yl + (yr - yl) * t + bulge + lift, pz);
    }
  }
  for (let i = 0; i < samples.length - 1; i++) {
    // where the ground has been dug away the road stops: a gate's own bridge carries it over
    if (!land.cuts.empty && land.cuts.depth((samples[i][0] + samples[i + 1][0]) / 2, (samples[i][1] + samples[i + 1][1]) / 2) > 0.05) continue;
    const a = base + i * 2;
    out.idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
  }
}

interface Strip {
  pos: number[];
  idx: number[];
}

/** One street as laid: its layers, and the box of ground it lies on. */
interface Laid {
  box: Rect;
  road: Strip;
  pave: Strip;
  lines: Strip;
  paths: Strip;
}

/** Add one strip's triangles to another. */
function append(to: Strip, from: Strip) {
  const base = to.pos.length / 3;
  for (let i = 0; i < from.pos.length; i++) to.pos.push(from.pos[i]);
  for (let i = 0; i < from.idx.length; i++) to.idx.push(from.idx[i] + base);
}

function quad(x0: number, z0: number, x1: number, z1: number, y: number, out: { pos: number[]; idx: number[] }) {
  const b = out.pos.length / 3;
  out.pos.push(x0, y, z0, x1, y, z0, x0, y, z1, x1, y, z1);
  out.idx.push(b, b + 2, b + 1, b + 1, b + 2, b + 3);
}

function meshFrom(data: { pos: number[]; idx: number[] }, mat: THREE.Material): THREE.Mesh {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(data.pos, 3));
  g.setIndex(data.idx);
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, mat);
  m.receiveShadow = true;
  return m;
}

/**
 * One gridded sheet of ground: its vertices, the colours it is fading between and, where the ground
 * is being dug or filled, the heights it is moving between. The land is one big sheet, with small
 * finer ones let into it wherever earthworks lie outside its own fine part.
 */
class Sheet {
  readonly mesh: THREE.Mesh;
  private natY: Float32Array;
  private yFrom: Float32Array;
  private yTo: Float32Array;
  private colFrom: Float32Array;
  private colTo: Float32Array;
  private moving = false;
  /**
   * The vertices (first and last, in the order they are stored) that are part-way through a change
   * of colour or height, or null when the sheet is at rest. A pond dug in one yard touches a few
   * rows of one sheet: only those are worked each frame and sent to the graphics card.
   */
  private span: [number, number] | null = null;
  /** Where each cell's two triangles are in the index, or -1 for a cell left out. */
  private slot: Int32Array;
  private nx: number;
  private nz: number;
  /** Cells left out of this sheet (as index ranges), where a finer sheet is let in. */
  private holes: [number, number, number, number][] = [];
  /** True for a vertex on the rim of a let-in sheet: it must stay on the edge of the land round it. */
  private rim: Uint8Array;

  constructor(
    private land: Land,
    readonly xs: Float32Array,
    readonly zs: Float32Array,
    material: THREE.Material,
    /** For a let-in sheet: the height of the land round it along its rim. */
    rimY?: (x: number, z: number) => number,
  ) {
    const NX = (this.nx = xs.length);
    const NZ = (this.nz = zs.length);
    const pos = new Float32Array(NX * NZ * 3);
    this.natY = new Float32Array(NX * NZ);
    this.rim = new Uint8Array(NX * NZ);
    for (let j = 0; j < NZ; j++) {
      for (let i = 0; i < NX; i++) {
        const k = j * NX + i;
        const edge = !!rimY && (i === 0 || j === 0 || i === NX - 1 || j === NZ - 1);
        this.rim[k] = edge ? 1 : 0;
        pos[k * 3] = xs[i];
        pos[k * 3 + 1] = this.natY[k] = edge ? rimY!(xs[i], zs[j]) : land.natural(xs[i], zs[j]);
        pos[k * 3 + 2] = zs[j];
      }
    }
    this.yFrom = Float32Array.from(this.natY);
    this.yTo = Float32Array.from(this.natY);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setIndex(new THREE.BufferAttribute(new Uint32Array((NX - 1) * (NZ - 1) * 6), 1));
    this.colFrom = new Float32Array(pos.length);
    this.colTo = new Float32Array(pos.length);
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(pos.length), 3));
    this.mesh = new THREE.Mesh(g, material);
    this.mesh.receiveShadow = true;
    this.slot = new Int32Array((NX - 1) * (NZ - 1));
    this.triangulate();
  }

  /** The rectangle of whole cells that covers `r`, and leave those cells out of this sheet from now on. */
  open(r: Rect): Rect {
    const lo = (a: Float32Array, v: number) => {
      let i = 0;
      while (i < a.length - 2 && a[i + 1] <= v) i++;
      return i;
    };
    const hi = (a: Float32Array, v: number) => {
      let i = a.length - 1;
      while (i > 1 && a[i - 1] >= v) i--;
      return i;
    };
    const i0 = lo(this.xs, r.x0);
    const i1 = hi(this.xs, r.x1);
    const j0 = lo(this.zs, r.z0);
    const j1 = hi(this.zs, r.z1);
    this.holes.push([i0, i1, j0, j1]);
    this.triangulate();
    return { x0: this.xs[i0], x1: this.xs[i1], z0: this.zs[j0], z1: this.zs[j1] };
  }

  /** Height of this sheet's own surface along one of its grid lines (between two of its vertices). */
  edgeHeight(x: number, z: number): number {
    const at = (a: Float32Array, v: number) => {
      let i = 0;
      while (i < a.length - 2 && a[i + 1] < v) i++;
      return i;
    };
    const i = at(this.xs, x);
    const j = at(this.zs, z);
    const u = Math.min(1, Math.max(0, (x - this.xs[i]) / (this.xs[i + 1] - this.xs[i])));
    const v = Math.min(1, Math.max(0, (z - this.zs[j]) / (this.zs[j + 1] - this.zs[j])));
    const y = (ii: number, jj: number) => this.natY[jj * this.nx + ii];
    // on a grid line one of u, v is 0 or 1, so this is the straight edge between two vertices
    return (y(i, j) * (1 - u) + y(i + 1, j) * u) * (1 - v) + (y(i, j + 1) * (1 - u) + y(i + 1, j + 1) * u) * v;
  }

  /** Whether (x, z) lies on this sheet. */
  covers(x: number, z: number): boolean {
    return x >= this.xs[0] && x <= this.xs[this.nx - 1] && z >= this.zs[0] && z <= this.zs[this.nz - 1];
  }

  /** Height of this sheet's own surface at (x, z) before anything is dug: its triangles, not the land they approximate. */
  surface(x: number, z: number): number {
    const at = (a: Float32Array, v: number) => {
      let lo = 0;
      let hi = a.length - 2;
      while (lo < hi) {
        const mid = (lo + hi + 1) >> 1;
        if (a[mid] <= v) lo = mid;
        else hi = mid - 1;
      }
      return lo;
    };
    const i = at(this.xs, x);
    const j = at(this.zs, z);
    const u = Math.min(1, Math.max(0, (x - this.xs[i]) / (this.xs[i + 1] - this.xs[i])));
    const v = Math.min(1, Math.max(0, (z - this.zs[j]) / (this.zs[j + 1] - this.zs[j])));
    const a = this.natY[j * this.nx + i];
    const b = this.natY[j * this.nx + i + 1];
    const c = this.natY[(j + 1) * this.nx + i];
    const d = this.natY[(j + 1) * this.nx + i + 1];
    // the same diagonal as triangulate() takes
    if (Math.abs(a - d) < Math.abs(b - c)) return u > v ? a + (b - a) * u + (d - b) * v : a + (c - a) * v + (d - c) * u;
    return u + v < 1 ? a + (b - a) * u + (c - a) * v : d + (c - d) * (1 - u) + (b - d) * (1 - v);
  }

  /** Work out the colours for an era and, if the ground has been dug or filled, its new heights. */
  repaint(era: Era, dug: boolean) {
    const pos = this.mesh.geometry.attributes.position as THREE.BufferAttribute;
    const col = this.mesh.geometry.attributes.color as THREE.BufferAttribute;
    const arr = pos.array as Float32Array;
    // start the change from whatever is on screen now
    this.colFrom.set(col.array as Float32Array);
    const c = new THREE.Color();
    const cc = new THREE.Color();
    const cuts = this.land.cuts;
    const s: CutSample = { depth: 0, color: undefined, weight: 0 };
    for (let i = 0; i < pos.count; i++) {
      const x = arr[i * 3];
      const z = arr[i * 3 + 2];
      groundColour(this.land, x, z, this.natY[i], era, c);
      // (ground still on its way to a new height carries on from where it has got to)
      if (dug || this.moving) this.yFrom[i] = arr[i * 3 + 1];
      if (dug) this.yTo[i] = this.natY[i];
      if (!cuts.empty && !this.rim[i] && cuts.sample(x, z, s).depth > 0) {
        // the bottom of a ditch takes its own colour, or lies in shade
        if (s.color !== undefined) c.lerp(cc.setHex(s.color, THREE.SRGBColorSpace), s.weight);
        else c.multiplyScalar(1 - 0.22 * s.weight);
        this.yTo[i] = this.natY[i] - s.depth;
      }
      this.colTo[i * 3] = c.r;
      this.colTo[i * 3 + 1] = c.g;
      this.colTo[i * 3 + 2] = c.b;
    }
    this.span = [0, pos.count - 1];
    if (dug) {
      this.moving = true;
      this.triangulate();
    }
  }

  /**
   * The ground has been dug or filled inside `rects` and nowhere else: work out the heights and
   * colours of the vertices there, and leave the rest of the sheet as it is. False if none of it is
   * on this sheet.
   */
  dig(era: Era, rects: readonly Rect[]): boolean {
    const NX = this.nx;
    const NZ = this.nz;
    // the grid lines either side of a stretch (a to b), so the cells along its edges are taken in
    const range = (g: Float32Array, a: number, b: number): [number, number] | null => {
      if (b < g[0] || a > g[g.length - 1]) return null;
      let lo = 0;
      while (lo < g.length - 1 && g[lo + 1] < a) lo++;
      let hi = g.length - 1;
      while (hi > 0 && g[hi - 1] > b) hi--;
      return [lo, hi];
    };
    const spans: [number, number, number, number][] = [];
    for (const r of rects) {
      const ri = range(this.xs, r.x0, r.x1);
      const rj = range(this.zs, r.z0, r.z1);
      if (ri && rj) spans.push([ri[0], ri[1], rj[0], rj[1]]);
    }
    if (!spans.length) return false;
    const pos = this.mesh.geometry.attributes.position as THREE.BufferAttribute;
    const col = this.mesh.geometry.attributes.color as THREE.BufferAttribute;
    const arr = pos.array as Float32Array;
    // start the change from whatever is on screen now
    this.colFrom.set(col.array as Float32Array);
    for (let i = 0; i < pos.count; i++) this.yFrom[i] = arr[i * 3 + 1];
    const c = new THREE.Color();
    const cc = new THREE.Color();
    const cuts = this.land.cuts;
    const s: CutSample = { depth: 0, color: undefined, weight: 0 };
    let lo = this.span ? this.span[0] : Infinity;
    let hi = this.span ? this.span[1] : -Infinity;
    for (const [i0, i1, j0, j1] of spans) {
      for (let j = j0; j <= j1; j++) {
        for (let i = i0; i <= i1; i++) {
          const k = j * NX + i;
          const x = this.xs[i];
          const z = this.zs[j];
          groundColour(this.land, x, z, this.natY[k], era, c);
          this.yTo[k] = this.natY[k];
          if (!cuts.empty && !this.rim[k] && cuts.sample(x, z, s).depth > 0) {
            if (s.color !== undefined) c.lerp(cc.setHex(s.color, THREE.SRGBColorSpace), s.weight);
            else c.multiplyScalar(1 - 0.22 * s.weight);
            this.yTo[k] = this.natY[k] - s.depth;
          }
          this.colTo[k * 3] = c.r;
          this.colTo[k * 3 + 1] = c.g;
          this.colTo[k * 3 + 2] = c.b;
        }
      }
      lo = Math.min(lo, j0 * NX + i0);
      hi = Math.max(hi, j1 * NX + i1);
      this.triangulate([Math.max(0, i0 - 1), Math.min(NX - 2, i1), Math.max(0, j0 - 1), Math.min(NZ - 2, j1)]);
    }
    this.span = [lo, hi];
    this.moving = true;
    return true;
  }

  /**
   * Split each cell along whichever diagonal is the more level in the ground as it is going to be, so
   * the lip of a ditch running across the grid comes out as a clean crease and not a row of steps.
   */
  private triangulate(only?: [number, number, number, number]) {
    const index = this.mesh.geometry.index!;
    const idx = index.array as Uint32Array;
    const y = this.yTo;
    const NX = this.nx;
    const write = (i: number, j: number, k: number) => {
      const a = j * NX + i;
      const b = a + 1;
      const c = a + NX;
      const d = c + 1;
      if (Math.abs(y[a] - y[d]) < Math.abs(y[b] - y[c])) {
        idx[k++] = a;
        idx[k++] = c;
        idx[k++] = d;
        idx[k++] = a;
        idx[k++] = d;
        idx[k++] = b;
      } else {
        idx[k++] = a;
        idx[k++] = c;
        idx[k++] = b;
        idx[k++] = b;
        idx[k++] = c;
        idx[k++] = d;
      }
    };
    if (only) {
      // a few cells only: each keeps its place in the index, and just those rows are sent again
      const [i0, i1, j0, j1] = only;
      let lo = Infinity;
      let hi = -Infinity;
      for (let j = j0; j <= j1; j++) {
        for (let i = i0; i <= i1; i++) {
          const k = this.slot[j * (NX - 1) + i];
          if (k < 0) continue;
          write(i, j, k);
          lo = Math.min(lo, k);
          hi = Math.max(hi, k + 6);
        }
      }
      if (hi > lo) {
        index.addUpdateRange(lo, hi - lo);
        index.needsUpdate = true;
      }
      return;
    }
    let k = 0;
    for (let j = 0; j < this.nz - 1; j++) {
      for (let i = 0; i < NX - 1; i++) {
        const hole = this.holes.some(([i0, i1, j0, j1]) => i >= i0 && i < i1 && j >= j0 && j < j1);
        this.slot[j * (NX - 1) + i] = hole ? -1 : k;
        if (hole) continue;
        write(i, j, k);
        k += 6;
      }
    }
    this.mesh.geometry.setDrawRange(0, k);
    index.clearUpdateRanges();
    index.needsUpdate = true;
  }

  /** Put the colours, and the heights if the ground is being dug or filled, where they are going. */
  settle() {
    this.blend(1);
    this.moving = false;
    this.span = null;
  }

  /** Part-way (k from 0 to 1) between the old colours and heights and the new. */
  blend(k: number) {
    if (!this.span) return;
    const [lo, hi] = this.span;
    const n = hi - lo + 1;
    const col = this.mesh.geometry.attributes.color as THREE.BufferAttribute;
    const arr = col.array as Float32Array;
    if (k >= 1) arr.set(this.colTo.subarray(lo * 3, (hi + 1) * 3), lo * 3);
    else for (let i = lo * 3; i < (hi + 1) * 3; i++) arr[i] = this.colFrom[i] + (this.colTo[i] - this.colFrom[i]) * k;
    col.addUpdateRange(lo * 3, n * 3);
    col.needsUpdate = true;
    if (this.moving) {
      const pos = this.mesh.geometry.attributes.position as THREE.BufferAttribute;
      const p = pos.array as Float32Array;
      for (let i = lo; i <= hi; i++) p[i * 3 + 1] = k >= 1 ? this.yTo[i] : this.yFrom[i] + (this.yTo[i] - this.yFrom[i]) * k;
      pos.addUpdateRange(lo * 3, n * 3);
      pos.needsUpdate = true;
    }
  }

  get isMoving(): boolean {
    return this.moving;
  }
}

/** Evenly spaced lines from a to b, about `step` apart. */
function evenLines(a: number, b: number, step: number): Float32Array {
  const n = Math.max(1, Math.round((b - a) / step));
  return Float32Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
}

/** The land: relief, field patterns that change with the era, the river, and the streets. */
export class Terrain {
  readonly group = new THREE.Group();
  /** The ground: the land as a whole, and any finer sheets let into it. */
  private sheets: Sheet[] = [];
  private groundMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, flatShading: true });
  private cutsVersion = 0;
  private blend = 1;
  private roadGroup = new THREE.Group();
  private roadMat = new THREE.MeshStandardMaterial({ roughness: 1, color: 0xffffff, side: THREE.DoubleSide });
  private paveMat = new THREE.MeshStandardMaterial({ roughness: 1, color: 0xffffff, side: THREE.DoubleSide });
  private lineMat = new THREE.MeshStandardMaterial({ roughness: 1, color: 0xe9e6da, side: THREE.DoubleSide });
  private pathMat = new THREE.MeshStandardMaterial({ roughness: 1, color: 0xffffff, side: THREE.DoubleSide });
  private water: THREE.Mesh;
  private eraId = '';
  private roadKey = '';
  /** Each street as it was last laid, by id, so that a pond dug in a yard relays only the streets beside it. */
  private laid = new Map<string, Laid>();

  constructor(private land: Land) {
    const [cx, cz] = land.site.centre;
    // fine enough to shape a ditch where the site says there are earthworks, coarser elsewhere
    const d = land.site.detail;
    const xs = d ? gridLines(cx, d.x0, d.x1, 1.5, 1.05) : gridLines(cx, cx - 110, cx + 110, 2, 1.035);
    const zs = d ? gridLines(cz, d.z0, d.z1, 1.5, 1.05) : gridLines(cz, cz - 110, cz + 110, 2, 1.035);
    const main = new Sheet(land, xs, zs, this.groundMat);
    this.sheets.push(main);
    // earthworks beyond the fine part of the land get a fine sheet of their own, let into it
    for (const want of land.site.detailPatches ?? []) {
      const r = main.open(want);
      const step = want.step ?? 1.5;
      this.sheets.push(new Sheet(land, evenLines(r.x0, r.x1, step), evenLines(r.z0, r.z1, step), this.groundMat, (x, z) => main.edgeHeight(x, z)));
    }
    for (const sh of this.sheets) this.group.add(sh.mesh);

    // river surface: a ribbon a little wider than the channel
    const w = { pos: [] as number[], idx: [] as number[] };
    const lake = land.site.lake;
    if (land.site.river) {
      const pts: [number, number][] = [];
      const xs: number[] = [];
      for (let x = -1500; x <= 1500; x += 20) xs.push(x);
      // the ribbon stops at the edge of the lake's sheet, so that two waters never lie one on the other
      if (lake) xs.push(lake.x0, lake.x1);
      xs.sort((a, b) => a - b);
      for (const x of xs) pts.push([x, land.riverZ(x)]);
      for (const [x, z] of pts) {
        w.pos.push(x, WATER_Y, z - land.riverHalf - 3.5, x, WATER_Y, z + land.riverHalf + 3.5);
      }
      for (let i = 0; i < pts.length - 1; i++) {
        const mx = (pts[i][0] + pts[i + 1][0]) / 2;
        const mz = (pts[i][1] + pts[i + 1][1]) / 2;
        if (lake && mx > lake.x0 && mx < lake.x1 && mz > lake.z0 && mz < lake.z1) continue;
        const a = i * 2;
        w.idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
      }
    }
    if (lake) {
      const a = w.pos.length / 3;
      w.pos.push(lake.x0, WATER_Y, lake.z0, lake.x0, WATER_Y, lake.z1, lake.x1, WATER_Y, lake.z0, lake.x1, WATER_Y, lake.z1);
      w.idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
    this.water = meshFrom(
      w,
      new THREE.MeshStandardMaterial({
        color: new THREE.Color().setHex(0x5f9bb0, THREE.SRGBColorSpace),
        roughness: 0.18,
        metalness: 0.25,
        transparent: true,
        opacity: 0.9,
      }),
    );
    this.group.add(this.water);
    this.group.add(this.roadGroup);
  }

  /**
   * Height of the ground as it is drawn at (x, z), before anything is dug. Far from the town the
   * mesh is coarse and cuts the corners of the land it stands for: it lies above the true ground in
   * a hollow and below it on a crest.
   */
  surface(x: number, z: number): number {
    for (let i = this.sheets.length - 1; i > 0; i--) if (this.sheets[i].covers(x, z)) return this.sheets[i].surface(x, z);
    return this.sheets[0].surface(x, z);
  }

  /**
   * Repaint the land and relay the streets for an era. `year` decides which lanes exist yet. When
   * only the digging has changed (a building with a pond or a ditch has come or gone), only the
   * ground round it is worked again, and only the streets that pass it.
   */
  setEra(era: Era, year: number, instant: boolean) {
    const squares = this.land.site.squares.filter((q) => (q.since ?? -Infinity) <= year).length;
    const lanes = this.land.roadsAt(year).map((r) => r.id).join(',');
    const dug = this.land.cutsVersion !== this.cutsVersion;
    this.cutsVersion = this.land.cutsVersion;
    const where = dug ? this.land.dirty.splice(0) : [];
    // (how finely a street is laid depends on the box round everything dug: if that moves, lay them all)
    const key = era.id + '|' + lanes + '|' + squares + '|' + (this.land.cuts.bounds?.join(',') ?? '');
    if (key !== this.roadKey) {
      this.roadKey = key;
      this.laid.clear();
      this.buildRoads(era, year);
    } else if (dug) this.buildRoads(era, year, where);
    if (era.id !== this.eraId) {
      this.eraId = era.id;
      for (const sh of this.sheets) sh.repaint(era, dug);
    } else if (dug) {
      let any = false;
      for (const sh of this.sheets) any = sh.dig(era, where) || any;
      if (!any) return;
    } else {
      // nothing new: but a change still under way is finished at once if asked
      if (instant && this.blend < 1) {
        this.blend = 1;
        for (const sh of this.sheets) sh.settle();
      }
      return;
    }
    this.blend = instant ? 1 : 0;
    if (instant) for (const sh of this.sheets) sh.settle();
  }

  /**
   * Lay the streets. With `where`, the streets are as they were except that the ground has been dug
   * or filled in those places: only the streets that pass them are laid again.
   */
  private buildRoads(era: Era, year: number, where?: readonly Rect[]) {
    for (const child of [...this.roadGroup.children]) {
      (child as THREE.Mesh).geometry.dispose();
      this.roadGroup.remove(child);
    }
    const st = STREET_STYLES[era.env.streets];
    this.roadMat.color.setHex(st.color, THREE.SRGBColorSpace);
    this.paveMat.color.setHex(st.pavementColor || st.color, THREE.SRGBColorSpace);
    const road = { pos: [] as number[], idx: [] as number[] };
    const pave = { pos: [] as number[], idx: [] as number[] };
    const lines = { pos: [] as number[], idx: [] as number[] };
    const paths = { pos: [] as number[], idx: [] as number[] };
    this.pathMat.color.setHex(pathColor(era.env.streets), THREE.SRGBColorSpace);
    // A street lies on the ground as it is drawn: where the coarse mesh far from the town bridges a
    // hollow, on the mesh, so that it does not sink out of sight under it.
    const land = { cuts: this.land.cuts, natural: (x: number, z: number) => Math.max(this.land.natural(x, z), this.surface(x, z)) };
    const standing = new Set<string>();
    for (const r of this.land.roadsAt(year)) {
      standing.add(r.id);
      let part = this.laid.get(r.id);
      if (!part || where?.some((q) => q.x1 >= part!.box.x0 && q.x0 <= part!.box.x1 && q.z1 >= part!.box.z0 && q.z0 <= part!.box.z1) || !where) {
        part = this.layRoad(land, r, st);
        this.laid.set(r.id, part);
      }
      append(road, part.road);
      append(pave, part.pave);
      append(lines, part.lines);
      append(paths, part.paths);
    }
    for (const id of [...this.laid.keys()]) if (!standing.has(id)) this.laid.delete(id);
    // the squares: once streets have pavements they are flagged over rather than left as carriageway
    for (const sq of this.land.site.squares) {
      if ((sq.since ?? -Infinity) > year) continue;
      const y = this.land.height((sq.x0 + sq.x1) / 2, (sq.z0 + sq.z1) / 2);
      if (st.pavement) quad(sq.x0 - 1, sq.z0 - 1, sq.x1 + 1, sq.z1 + 1, y + SQUARE_Y, pave);
      else quad(sq.x0, sq.z0, sq.x1, sq.z1, y + ROAD_Y, road);
    }
    if (road.idx.length) this.roadGroup.add(meshFrom(road, this.roadMat));
    if (pave.idx.length) this.roadGroup.add(meshFrom(pave, this.paveMat));
    if (lines.idx.length) this.roadGroup.add(meshFrom(lines, this.lineMat));
    if (paths.idx.length) this.roadGroup.add(meshFrom(paths, this.pathMat));
    // The layers lie at their own heights, so near the camera they order themselves. A constant
    // nudge in depth settles ties far away, where the depth buffer cannot tell centimetres apart.
    // (No slope-scaled offset: it pulls the streets in front of anything a model lays on the ground
    // within a hand's breadth of them, such as the cobbles of a market place.)
    for (const [mat, units] of [[this.paveMat, -2], [this.pathMat, -3], [this.roadMat, -4], [this.lineMat, -6]] as const) {
      mat.polygonOffset = true;
      mat.polygonOffsetFactor = 0;
      mat.polygonOffsetUnits = units;
    }
  }

  /** One street laid on the ground as it is now: its carriageway, pavements, painted lines, or the path it is. */
  private layRoad(land: Pick<Land, 'natural' | 'cuts'>, r: Road, st: StreetStyle): Laid {
    const road = { pos: [] as number[], idx: [] as number[] };
    const pave = { pos: [] as number[], idx: [] as number[] };
    const lines = { pos: [] as number[], idx: [] as number[] };
    const paths = { pos: [] as number[], idx: [] as number[] };
    // (the ground a street lies on, with room to spare: anything dug inside this box may break it)
    const reach = roadWidth(r.kind, st) / 2 + st.pavement + 6;
    const box = { x0: Infinity, z0: Infinity, x1: -Infinity, z1: -Infinity };
    for (const [x, z] of r.pts) {
      box.x0 = Math.min(box.x0, x - reach);
      box.x1 = Math.max(box.x1, x + reach);
      box.z0 = Math.min(box.z0, z - reach);
      box.z1 = Math.max(box.z1, z + reach);
    }
    const part: Laid = { box, road, pave, lines, paths };
    const w = roadWidth(r.kind, st);
    if (r.kind === 'path') {
      // a path has no kerbs; it lies just under the streets it meets
      ribbon(land, r.pts, w, SQUARE_Y, paths);
      return part;
    }
    // the carriageway lies above the pavement strip it runs along, so near or far it is what you see
    if (st.pavement) ribbon(land, r.pts, w + st.pavement * 2, PAVE_Y, pave);
    ribbon(land, r.pts, w, ROAD_Y, road, 0, w + st.pavement * 2);
    if (r.kind === 'highway') {
      // four lanes: a solid divider down the middle and a dashed line between the two lanes each way
      const span = w + st.pavement * 2;
      ribbon(land, r.pts, 0.5, LINE_Y, lines, 0, span);
      for (const side of [-1, 1]) {
        const off = offsetLine(r.pts, (side * w) / 4);
        for (let i = 0; i < off.length - 1; i++) {
          const [ax, az] = off[i];
          const [bx, bz] = off[i + 1];
          const len = Math.hypot(bx - ax, bz - az);
          const n = Math.floor(len / 9);
          for (let k = 0; k < n; k++) {
            const t0 = (k * 9 + 2) / len;
            const t1 = (k * 9 + 5) / len;
            ribbon(land, [[ax + (bx - ax) * t0, az + (bz - az) * t0], [ax + (bx - ax) * t1, az + (bz - az) * t1]], 0.16, LINE_Y, lines, 0, span);
          }
        }
      }
      return part;
    }
    if (st.lines && r.kind === 'main') {
      // dashed centre line
      for (let i = 0; i < r.pts.length - 1; i++) {
        const [ax, az] = r.pts[i];
        const [bx, bz] = r.pts[i + 1];
        const len = Math.hypot(bx - ax, bz - az);
        const n = Math.floor(len / 9);
        for (let k = 0; k < n; k++) {
          const t0 = (k * 9 + 2) / len;
          const t1 = (k * 9 + 5) / len;
          ribbon(
            land,
            [
              [ax + (bx - ax) * t0, az + (bz - az) * t0],
              [ax + (bx - ax) * t1, az + (bz - az) * t1],
            ],
            0.16,
            LINE_Y,
            lines,
            0,
            w + st.pavement * 2,
          );
        }
      }
    }
    return part;
  }

  dispose() {
    this.group.traverse((o) => (o as THREE.Mesh).geometry?.dispose());
    for (const m of [this.roadMat, this.paveMat, this.lineMat, this.pathMat, this.groundMat, this.water.material]) (m as THREE.Material).dispose();
  }

  update(dt: number) {
    if (this.blend >= 1) return;
    this.blend = Math.min(1, this.blend + dt / (this.sheets.some((sh) => sh.isMoving) ? 0.7 : 1.1));
    if (this.blend >= 1) {
      for (const sh of this.sheets) sh.settle();
      return;
    }
    const k = this.blend * this.blend * (3 - 2 * this.blend);
    for (const sh of this.sheets) sh.blend(k);
  }
}
