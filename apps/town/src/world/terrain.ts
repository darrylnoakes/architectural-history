import * as THREE from 'three';
import { P, fieldsIn, mix, riverColours, smoothstep, valueNoise, type CutSample, type Era, type Region, type Road } from '@ah/kit';
import { GroundMap } from './groundmap';
import { groundMaterial } from './groundshader';
import { riverCells, riverMesh, type RiverMesh } from './rivermesh';
import { STREET_STYLES, WATER_Y, carriageway, pathColor, pavementOf, type Land, type Rect, type StreetStyle } from './land';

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

/**
 * How a point of the land is painted: a colour, and how much of each thing that the shader draws shows
 * there (see groundshader.ts): the patchwork of fields, the plots of the town, and its open ground.
 */
interface Paint {
  c: THREE.Color;
  fields: number;
  plots: number;
  open: number;
}

/** Lay a colour over what is there. */
function over(p: Paint, c: THREE.Color, k: number) {
  p.c.lerp(c, k);
  p.fields *= 1 - k;
  p.open *= 1 - k;
}

function groundColour(land: Land, x: number, z: number, h: number, era: Era, out: Paint) {
  const r = Math.hypot(x - land.site.centre[0], z - land.site.centre[1]);
  const env = era.env;
  const nz = valueNoise(x * 0.02, z * 0.02);
  out.plots = 1;
  out.open = 0;

  // grass, which the shader lays the fields over
  hex(land.site.grass ?? P.grass, c2).offsetHSL(0, -0.05, -0.05 + nz * 0.05);
  // barren ground (the desert): sand with patches of gravel, where the site says nothing grows
  const mid = (era.from + era.to) / 2;
  const wood = land.site.woodFloor ? Math.min(1, Math.max(0, land.site.woodFloor.at(x, z, mid))) : 0;
  const fertile = (land.site.fertile ? Math.min(1, Math.max(0, land.site.fertile(x, z, mid))) : 1) * (1 - wood);
  const barren = land.site.barren;
  if (wood > 0) c2.lerp(hex(land.site.woodFloor!.color, c4), wood * (0.7 + nz * 0.3));
  if (barren && fertile < 1) {
    hex(barren[0], c4);
    hex(barren[1], c3);
    c4.lerp(c3, smoothstep(0.45, 0.8, valueNoise(x * 0.011 + 31, z * 0.011 - 17)) * 0.7);
    c4.offsetHSL(0, 0, (nz - 0.5) * 0.04);
    c2.lerp(c4, 1 - fertile);
  }
  const farmR = env.extent + 60 + 330 * (1 - env.treeCover * 0.85);
  const farmed = fertile * (env.farmed ?? 1) * (1 - smoothstep(farmR * 0.8, farmR * 1.15, r + nz * 60));
  out.fields = farmed * 0.85;
  out.c.copy(c2).multiplyScalar(1 - out.fields);

  // the built-up area: one round patch about the site's centre, or the patches the era lists
  hex(env.ground, c1);
  hex(land.site.grass ?? P.grass, c3);
  if (barren && fertile < 1) c3.lerp(c4, 1 - fertile);
  let core = 0;
  let inTown = 0;
  let bare = 0;
  if (env.built) {
    for (const [bx, bz, e, worn] of env.built) {
      const rb = Math.hypot(x - bx, z - bz);
      const t = 1 - smoothstep(e * 0.72, e * 1.08, rb + (nz - 0.5) * 34);
      if (t <= 0) continue;
      // (at its rim a patch is as faint as any patch gets, so the strongest of them changes smoothly)
      inTown = Math.max(inTown, t);
      core = Math.max(core, 0.3 + 0.45 * (1 - smoothstep(25, e, rb)));
      if (worn) bare = Math.max(bare, worn * t);
    }
  } else {
    core = 0.3 + 0.45 * (1 - smoothstep(25, env.extent, r));
    inTown = 1 - smoothstep(env.extent * 0.72, env.extent * 1.08, r + (nz - 0.5) * 34);
  }
  c3.lerp(c1, Math.max(core, bare));
  over(out, c3, inTown);
  // (the shader's patches of grass, and the yards it paints round the plots, keep off ground that is worn bare)
  out.open = inTown * (1 - bare);
  out.plots = 1 - bare;

  // high ground is rougher and darker (in the desert it is bare rock)
  hex(land.site.grass === undefined ? 0x7f9858 : mix(land.site.grass, 0x7f9858, 0.3), c1);
  if (barren && fertile < 1) c1.lerp(hex(barren[2], c3), 1 - fertile);
  over(out, c1, smoothstep(5, 34, h) * 0.6);

  // river bed and banks
  if (land.water) riverBanks(land, x, z, out);
  else {
    const d = land.riverDist(x, z);
    const half = land.riverHalf;
    if (d < half + 3) {
      const k = 1 - smoothstep(half - 1.5, half + 3, d);
      over(out, hex(0x7a7458, c1), k);
      out.plots = 1 - k;
    }
  }
  // lake bed, and a strand of sand and mud along the shore
  const k = land.site.lake;
  if (k && x > k.x0 && x < k.x1 && z > k.z0 && z < k.z1) {
    const g = land.site.relief(x, z);
    if (g < 0.6) {
      const s = 1 - smoothstep(WATER_Y, 0.6, g);
      over(out, hex(0x8b8466, c1), s);
      over(out, hex(0x5d6a5c, c1), 1 - smoothstep(WATER_Y - 2.5, WATER_Y, g));
      out.plots = Math.min(out.plots, 1 - s);
    }
  }
}

/** The bed and the banks of a river that winds: gravel and sand inside a bend, bare earth under the turf outside it. */
function riverBanks(land: Land, x: number, z: number, out: Paint) {
  const w = land.water!;
  const q = w.at(x, z);
  if (q.e > 16) return;
  const tone = riverColours(w.spec);
  const mud = w.mud;
  if (q.e >= 0) {
    const run = w.bankRun(q.inner, q.half, q.quay);
    if (q.e >= run + 0.05) return;
    const t = q.e / run;
    const inside = Math.max(0, q.inner);
    // (at the crest the turf begins at once; a slip-off slope grasses over little by little)
    const bare = inside > 0.12 ? 1 - smoothstep(0.55, 1, t + (valueNoise(x * 0.08, z * 0.08) - 0.5) * 0.45) : 1 - smoothstep(0.8, 1, t);
    hex(tone.earth, c1).lerp(hex(tone.bar, c3), smoothstep(0.1, 0.45, inside));
    if (mud > 0) c1.lerp(hex(tone.mudTone, c3), 1 - smoothstep(mud * 0.7, mud + 1, q.e));
    c1.multiplyScalar(0.95 + 0.08 * valueNoise(x * 0.12, z * 0.12));
    over(out, c1, bare * (q.course > 0 && q.half < 3 ? 0.75 : 1));
    out.plots = Math.min(out.plots, 1 - bare);
    return;
  }
  out.plots = 0;
  if (q.island < 1.2) {
    // an island: turf on an eyot, gravel on a bar
    const isl = w.islands.reduce((a, b) => (Math.hypot(a.at[0] - x, a.at[1] - z) < Math.hypot(b.at[0] - x, b.at[1] - z) ? a : b));
    hex(tone.bar, c1).multiplyScalar(0.96 + 0.1 * valueNoise(x * 0.3, z * 0.3));
    if (isl.kind !== 'bar') c1.lerp(hex(P.meadow, c3), smoothstep(1, 2, -q.island));
    else c1.lerp(hex(0x93a063, c3), 0.5 * smoothstep(isl.width * 0.28, isl.width * 0.45, -q.island));
    over(out, c1, 1 - smoothstep(0, 1.2, q.island));
    if (q.island <= 0) return;
  }
  const deep = smoothstep(0, Math.min(5, q.half * 0.6), -q.e);
  hex(tone.bar, c1).lerp(hex(tone.bed, c3), 0.35 + 0.65 * deep);
  const inside = q.inner > 0 ? q.inner * (1 - smoothstep(q.half * 0.3, q.half, -q.e)) : 0;
  c1.lerp(hex(tone.bar, c3), inside * 0.6);
  if (mud > 0) c1.lerp(hex(tone.mudTone, c3), 0.5);
  over(out, c1, q.island < 1.2 ? smoothstep(0, 1.2, q.island) : 1);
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
  land: Pick<Land, 'natural' | 'cuts'> & { roadStep?: number },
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
    if (land.roadStep) {
      // long steps on level ground, each cut up only where the ground under it is dug or bends
      const n = Math.max(1, Math.ceil(len / land.roadStep));
      for (let k = 0; k < n; k++) {
        const at = (t: number): [number, number] => [ax + ((bx - ax) * (k + t)) / n, az + ((bz - az) * (k + t)) / n];
        const fine = Math.ceil(len / n / 0.8);
        let m = 1;
        if (!land.cuts.empty && Array.from({ length: fine + 1 }, (_, i) => land.cuts.depth(...at(i / fine))).some((d) => d > 0)) m = fine;
        else if ([0.25, 0.5, 0.75].some((t) => Math.abs(land.natural(...at(t)) - land.natural(...at(0)) * (1 - t) - land.natural(...at(1)) * t) > 0.02)) m = Math.ceil(len / n / 3);
        for (let i = 0; i < m; i++) samples.push(at(i / m));
      }
      continue;
    }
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
  const gap = (i: number) => !land.cuts.empty && land.cuts.depth((samples[i][0] + samples[i + 1][0]) / 2, (samples[i][1] + samples[i + 1][1]) / 2) > 0.05;
  // whether the road runs on from one sample to the next in the same plane: such steps are drawn as one
  const V = (i: number, k: number) => out.pos[(base + i * 2) * 3 + k];
  const plain = (i: number, j: number) => {
    const [ax, az] = [samples[i + 1][0] - samples[i][0], samples[i + 1][1] - samples[i][1]];
    const [bx, bz] = [samples[j + 1][0] - samples[j][0], samples[j + 1][1] - samples[j][1]];
    if (Math.abs(ax * bz - az * bx) > 1e-4) return false;
    for (const k of [1, 4]) if (Math.abs(V(j + 1, k) - V(i, k)) > 1e-4 || Math.abs(V(j, k) - V(i, k)) > 1e-4) return false;
    return true;
  };
  for (let i = 0; i < samples.length - 1; i++) {
    // where the ground has been dug away the road stops: a gate's own bridge carries it over
    if (gap(i)) continue;
    let j = i;
    while (j + 2 < samples.length && j - i < 40 && !gap(j + 1) && plain(i, j + 1)) j++;
    const a = base + i * 2;
    const c = base + (j + 1) * 2;
    out.idx.push(a, a + 1, c, a + 1, c + 1, c);
    i = j;
  }
}

/** The carriageway of a street, to ask how far a place is from its middle. */
class Carriageway {
  readonly half: number;
  readonly main: boolean;
  private readonly box: [number, number, number, number];
  constructor(readonly road: Road, st: StreetStyle) {
    this.half = carriageway(road, st) / 2;
    this.main = road.kind === 'main' || road.kind === 'highway';
    const [xs, zs] = [road.pts.map((p) => p[0]), road.pts.map((p) => p[1])];
    this.box = [Math.min(...xs) - 12, Math.min(...zs) - 12, Math.max(...xs) + 12, Math.max(...zs) + 12];
  }
  /** Whether a straight line passes anywhere close to it. */
  near(p: readonly number[], q: readonly number[]): boolean {
    const b = this.box;
    return Math.max(p[0], q[0]) > b[0] && Math.min(p[0], q[0]) < b[2] && Math.max(p[1], q[1]) > b[1] && Math.min(p[1], q[1]) < b[3];
  }
  /** Distance from its middle line; Infinity anywhere well away from it. */
  distance(x: number, z: number): number {
    const b = this.box;
    if (x < b[0] || z < b[1] || x > b[2] || z > b[3]) return Infinity;
    let best = Infinity;
    const pts = this.road.pts;
    for (let i = 0; i + 1 < pts.length; i++) {
      const [ax, az] = pts[i];
      const [dx, dz] = [pts[i + 1][0] - ax, pts[i + 1][1] - az];
      const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
      best = Math.min(best, Math.hypot(x - ax - dx * t, z - az - dz * t));
    }
    return best;
  }
}

/** A line cut into painted marks: `dash` gives their length and the gap after them at a place. Each follows the line's bends. */
function dashesAlong(pts: [number, number][], dash: (x: number, z: number) => [number, number]): [number, number][][] {
  const s = [0];
  for (let i = 1; i < pts.length; i++) s.push(s[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const at = (d: number): [number, number] => {
    let i = 1;
    while (i < pts.length - 1 && s[i] < d) i++;
    const t = (d - s[i - 1]) / (s[i] - s[i - 1] || 1);
    return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * t, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t];
  };
  const out: [number, number][][] = [];
  for (let d = 2; ; ) {
    if (d >= s[s.length - 1]) return out;
    const [mark, gap] = dash(...at(d));
    if (d + mark > s[s.length - 1] - 1) return out;
    out.push([at(d), ...pts.filter((_, i) => s[i] > d + 0.1 && s[i] < d + mark - 0.1), at(d + mark)]);
    d += mark + gap;
  }
}

/** The pavements of a street as a strip on each side, left out where they would lie in the carriageway of another street. */
function footways(land: Pick<Land, 'natural' | 'cuts'>, pts: [number, number][], w: number, pavement: number, others: Carriageway[], out: Strip) {
  const half = w / 2 + pavement;
  const near = others.filter((o) => pts.some((p, i) => i > 0 && o.near(p, pts[i - 1])));
  const close = (x: number, z: number) => near.some((o) => o.distance(x, z) < o.half + half + 2);
  // in short steps past a junction
  const at: [number, number][] = [];
  for (let i = 0; i + 1 < pts.length; i++) {
    const [[ax, az], [bx, bz]] = [pts[i], pts[i + 1]];
    const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az)));
    let last = -4;
    for (let k = 0; k < n; k++) {
      const p: [number, number] = [ax + ((bx - ax) * k) / n, az + ((bz - az) * k) / n];
      if (k === 0 || k - last >= 4 || close(...p)) {
        at.push(p);
        last = k;
      }
    }
  }
  at.push(pts[pts.length - 1]);
  const base = out.pos.length / 3;
  const inside: boolean[] = [];
  at.forEach(([x, z], i) => {
    const [p, q] = [at[Math.max(0, i - 1)], at[Math.min(at.length - 1, i + 1)]];
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
    const [nx, nz] = [-(q[1] - p[1]) / l, (q[0] - p[0]) / l];
    const yl = Math.max(0, land.natural(x - nx * half, z - nz * half));
    const yr = Math.max(0, land.natural(x + nx * half, z + nz * half));
    const bulge = Math.max(0, Math.max(0, land.natural(x, z)) - (yl + yr) / 2);
    const here = close(x, z);
    // (the inner edge tucks a little under the carriageway)
    for (const c of [-half, -w / 2 + 0.1, w / 2 - 0.1, half]) {
      const [px, pz] = [x + nx * c, z + nz * c];
      out.pos.push(px, yl + (yr - yl) * (0.5 + c / (2 * half)) + bulge + PAVE_Y, pz);
      inside.push(here && near.some((o) => o.distance(px, pz) < o.half - 0.05));
    }
  });
  for (let i = 0; i + 1 < at.length; i++) {
    if (!land.cuts.empty && land.cuts.depth((at[i][0] + at[i + 1][0]) / 2, (at[i][1] + at[i + 1][1]) / 2) > 0.05) continue;
    for (const k of [0, 2]) {
      const a = i * 4 + k;
      if (inside[a] && inside[a + 1] && inside[a + 4] && inside[a + 5]) continue;
      out.idx.push(base + a, base + a + 1, base + a + 4, base + a + 1, base + a + 5, base + a + 4);
    }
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

/** Colours and the shader's three measures of each vertex. */
const NV = 3;

/**
 * A piece of ground: its vertices, the colours it is fading between and, where the ground is being
 * dug or filled, the heights it is moving between.
 */
abstract class Ground {
  readonly mesh: THREE.Mesh;
  protected natY: Float32Array;
  protected yFrom: Float32Array;
  protected yTo: Float32Array;
  private colFrom: Float32Array;
  private colTo: Float32Array;
  private landFrom: Float32Array;
  private landTo: Float32Array;
  protected moving = false;
  /**
   * The vertices (first and last, in the order they are stored) that are part-way through a change
   * of colour or height, or null when the sheet is at rest. A pond dug in one yard touches a few
   * rows of one sheet: only those are worked each frame and sent to the graphics card.
   */
  protected span: [number, number] | null = null;
  /** True for a vertex on the rim of a let-in sheet: it must stay on the edge of the land round it. */
  protected rim: Uint8Array;
  protected paint: Paint = { c: new THREE.Color(), fields: 0, plots: 1, open: 0 };
  private cutTone = new THREE.Color();
  private cutAt: CutSample = { depth: 0, color: undefined, weight: 0 };

  constructor(
    protected land: Land,
    pos: Float32Array,
    rim: Uint8Array,
    index: Uint32Array,
    material: THREE.Material,
  ) {
    const n = pos.length / 3;
    this.rim = rim;
    this.natY = new Float32Array(n);
    for (let i = 0; i < n; i++) this.natY[i] = pos[i * 3 + 1];
    this.yFrom = Float32Array.from(this.natY);
    this.yTo = Float32Array.from(this.natY);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setIndex(new THREE.BufferAttribute(index, 1));
    this.colFrom = new Float32Array(pos.length);
    this.colTo = new Float32Array(pos.length);
    this.landFrom = new Float32Array(n * NV);
    this.landTo = new Float32Array(n * NV);
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(pos.length), 3));
    g.setAttribute('land', new THREE.BufferAttribute(new Float32Array(n * NV), NV));
    this.mesh = new THREE.Mesh(g, material);
    this.mesh.receiveShadow = true;
  }

  /** Whether (x, z) lies on this sheet. */
  abstract covers(x: number, z: number): boolean;
  /** Height of this sheet's own surface at (x, z) before anything is dug: its triangles, not the land they approximate. */
  abstract surface(x: number, z: number): number;
  /** Take the digging inside `rects` into account; see `Terrain.setEra`. */
  abstract dig(era: Era, rects: readonly Rect[]): boolean;
  /** Join the vertices up again after their heights have changed. */
  protected relink() {}

  /** Work out what one vertex is fading to, and how high it is going to be. */
  protected work(i: number, x: number, z: number, era: Era) {
    const p = this.paint;
    const cuts = this.land.cuts;
    const s = this.cutAt;
    groundColour(this.land, x, z, this.natY[i], era, p);
    if (!cuts.empty && !this.rim[i] && cuts.sample(x, z, s).depth > 0) {
      // the bottom of a ditch takes its own colour, or lies in shade
      if (s.color !== undefined) over(p, hex(s.color, this.cutTone), s.weight);
      else {
        p.c.multiplyScalar(1 - 0.22 * s.weight);
        p.fields *= 1 - 0.22 * s.weight;
      }
      p.plots *= 1 - Math.min(1, s.weight * 2);
      this.yTo[i] = this.natY[i] - s.depth;
    }
    const k = i * 3;
    this.colTo[k] = p.c.r;
    this.colTo[k + 1] = p.c.g;
    this.colTo[k + 2] = p.c.b;
    this.landTo[k] = p.fields;
    this.landTo[k + 1] = p.plots;
    this.landTo[k + 2] = p.open;
  }

  /** Start the change from whatever is on screen now. */
  protected hold(heights: boolean) {
    const g = this.mesh.geometry.attributes;
    this.colFrom.set(g.color.array as Float32Array);
    this.landFrom.set(g.land.array as Float32Array);
    if (heights) {
      const arr = g.position.array as Float32Array;
      for (let i = 0; i < this.yFrom.length; i++) this.yFrom[i] = arr[i * 3 + 1];
    }
  }

  /** Work out the colours for an era and, if the ground has been dug or filled, its new heights. */
  repaint(era: Era, dug: boolean) {
    const arr = this.mesh.geometry.attributes.position.array as Float32Array;
    // (ground still on its way to a new height carries on from where it has got to)
    this.hold(dug || this.moving);
    if (dug) this.yTo.set(this.natY);
    const n = this.natY.length;
    for (let i = 0; i < n; i++) this.work(i, arr[i * 3], arr[i * 3 + 2], era);
    this.span = [0, n - 1];
    if (dug) {
      this.moving = true;
      this.relink();
    }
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
    const g = this.mesh.geometry.attributes;
    for (const [attr, from, to] of [[g.color, this.colFrom, this.colTo], [g.land, this.landFrom, this.landTo]] as const) {
      const arr = attr.array as Float32Array;
      if (k >= 1) arr.set(to.subarray(lo * 3, (hi + 1) * 3), lo * 3);
      else for (let i = lo * 3; i < (hi + 1) * 3; i++) arr[i] = from[i] + (to[i] - from[i]) * k;
      (attr as THREE.BufferAttribute).addUpdateRange(lo * 3, n * 3);
      attr.needsUpdate = true;
    }
    if (this.moving) {
      const pos = g.position as THREE.BufferAttribute;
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

/**
 * One gridded sheet of ground. The land is one big sheet, with small finer ones let into it wherever
 * earthworks lie outside its own fine part.
 */
class Sheet extends Ground {
  /** Where each cell's two triangles are in the index, or -1 for a cell left out. */
  private slot: Int32Array;
  private nx: number;
  private nz: number;
  /** 1 for a cell left out of this sheet, where a finer sheet is let in. */
  readonly gone: Uint8Array;

  constructor(
    land: Land,
    readonly xs: Float32Array,
    readonly zs: Float32Array,
    material: THREE.Material,
    /** For a let-in sheet: the height of the land round it along its rim. */
    rimY?: (x: number, z: number) => number,
    private weld = false,
  ) {
    const NX = xs.length;
    const NZ = zs.length;
    const pos = new Float32Array(NX * NZ * 3);
    const rim = new Uint8Array(NX * NZ);
    for (let j = 0; j < NZ; j++) {
      for (let i = 0; i < NX; i++) {
        const k = j * NX + i;
        const edge = !!rimY && (i === 0 || j === 0 || i === NX - 1 || j === NZ - 1);
        rim[k] = edge ? 1 : 0;
        pos[k * 3] = xs[i];
        pos[k * 3 + 1] = edge ? rimY!(xs[i], zs[j]) : land.natural(xs[i], zs[j]);
        pos[k * 3 + 2] = zs[j];
      }
    }
    super(land, pos, rim, new Uint32Array((NX - 1) * (NZ - 1) * 6), material);
    this.nx = NX;
    this.nz = NZ;
    this.slot = new Int32Array((NX - 1) * (NZ - 1));
    this.gone = new Uint8Array((NX - 1) * (NZ - 1));
    this.triangulate();
  }

  protected relink() {
    this.triangulate();
  }

  /** Leave out the cells marked 1 in `cells` from now on. */
  openCells(cells: Uint8Array) {
    for (let k = 0; k < cells.length; k++) if (cells[k] === 1) this.gone[k] = 1;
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
    for (let j = j0; j < j1; j++) this.gone.fill(1, j * (this.nx - 1) + i0, j * (this.nx - 1) + i1);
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

  /** What `cells` says of the cell that (x, z) lies in (0 off the sheet). */
  cell(x: number, z: number, cells: Uint8Array): number {
    if (!this.covers(x, z)) return 0;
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
    return cells[at(this.zs, z) * (this.nx - 1) + at(this.xs, x)];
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
    this.hold(true);
    let lo = this.span ? this.span[0] : Infinity;
    let hi = this.span ? this.span[1] : -Infinity;
    for (const [i0, i1, j0, j1] of spans) {
      for (let j = j0; j <= j1; j++) {
        for (let i = i0; i <= i1; i++) {
          const k = j * NX + i;
          this.yTo[k] = this.natY[k];
          this.work(k, this.xs[i], this.zs[j], era);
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
   * Draw each block of 6 by 6 cells that is dead level, before and after the change under way, as one fan. Every
   * vertex of its outline stays, so nothing opens between it and its neighbours. Marks the cells it has drawn and
   * returns how much of the index it has used.
   */
  private joinLevel(idx: Uint32Array, joined: Uint8Array): number {
    const M = 6;
    const NX = this.nx;
    const ring: number[] = [];
    let k = 0;
    for (let j = 0; j + M < this.nz; j += M)
      next: for (let i = 0; i + M < NX; i += M) {
        const at = j * NX + i;
        const h = this.yTo[at];
        for (let v = 0; v <= M; v++)
          for (let u = 0; u <= M; u++) {
            const q = at + v * NX + u;
            if (this.yTo[q] !== h || this.yFrom[q] !== h) continue next;
            if (u < M && v < M && this.gone[(j + v) * (NX - 1) + i + u]) continue next;
          }
        ring.length = 0;
        for (let v = 0; v < M; v++) ring.push(at + v * NX);
        for (let u = 0; u < M; u++) ring.push(at + M * NX + u);
        for (let v = M; v > 0; v--) ring.push(at + v * NX + M);
        for (let u = M; u > 0; u--) ring.push(at + u);
        const mid = at + (M / 2) * NX + M / 2;
        for (let q = 0; q < ring.length; q++) {
          idx[k++] = mid;
          idx[k++] = ring[q];
          idx[k++] = ring[(q + 1) % ring.length];
        }
        for (let v = 0; v < M; v++) joined.fill(1, (j + v) * (NX - 1) + i, (j + v) * (NX - 1) + i + M);
      }
    return k;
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
    if (this.weld) only = undefined;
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
    const joined = this.weld ? new Uint8Array((NX - 1) * (this.nz - 1)) : null;
    if (joined) k = this.joinLevel(idx, joined);
    for (let j = 0; j < this.nz - 1; j++) {
      for (let i = 0; i < NX - 1; i++) {
        const hole = this.gone[j * (NX - 1) + i] === 1;
        this.slot[j * (NX - 1) + i] = hole ? -1 : k;
        if (hole || joined?.[j * (NX - 1) + i]) continue;
        write(i, j, k);
        k += 6;
      }
    }
    this.mesh.geometry.setDrawRange(0, k);
    index.clearUpdateRanges();
    index.needsUpdate = true;
  }
}

/** The ground along a river that winds: triangles whose corners lie along the water (see rivermesh.ts). */
class Bank extends Ground {
  private tris: Uint32Array;
  /** The triangles that reach each square of a coarse grid. */
  private near = new Map<number, number[]>();

  constructor(land: Land, m: RiverMesh, private inside: (x: number, z: number) => boolean, material: THREE.Material) {
    // (only the corners that the ground uses: some of the mesh is water over a finer sheet)
    const at = new Int32Array(m.x.length).fill(-1);
    const keep: number[] = [];
    const index = new Uint32Array(m.ground.length);
    m.ground.forEach((v, i) => {
      if (at[v] < 0) at[v] = keep.push(v) - 1;
      index[i] = at[v];
    });
    const pos = new Float32Array(keep.length * 3);
    const rim = new Uint8Array(keep.length);
    keep.forEach((v, i) => {
      pos[i * 3] = m.x[v];
      pos[i * 3 + 1] = m.y[v];
      pos[i * 3 + 2] = m.z[v];
      rim[i] = m.rim[v];
    });
    super(land, pos, rim, index, material);
    this.tris = index;
  }

  covers(x: number, z: number): boolean {
    return this.inside(x, z);
  }

  private static key(x: number, z: number) {
    return (Math.floor(x / 16) + 4096) * 8192 + Math.floor(z / 16) + 4096;
  }

  surface(x: number, z: number): number {
    const p = this.mesh.geometry.attributes.position.array as Float32Array;
    const T = this.tris;
    if (!this.near.size)
      for (let t = 0; t < T.length; t += 3) {
        const [a, b, c] = [T[t] * 3, T[t + 1] * 3, T[t + 2] * 3];
        const [x0, x1] = [Math.min(p[a], p[b], p[c]), Math.max(p[a], p[b], p[c])];
        const [z0, z1] = [Math.min(p[a + 2], p[b + 2], p[c + 2]), Math.max(p[a + 2], p[b + 2], p[c + 2])];
        for (let i = Math.floor(x0 / 16); i <= Math.floor(x1 / 16); i++)
          for (let j = Math.floor(z0 / 16); j <= Math.floor(z1 / 16); j++) {
            const k = Bank.key(i * 16, j * 16);
            const l = this.near.get(k);
            if (l) l.push(t);
            else this.near.set(k, [t]);
          }
      }
    for (const t of this.near.get(Bank.key(x, z)) ?? []) {
      const [a, b, c] = [T[t], T[t + 1], T[t + 2]];
      const [ax, az, bx, bz, cx, cz] = [p[a * 3], p[a * 3 + 2], p[b * 3], p[b * 3 + 2], p[c * 3], p[c * 3 + 2]];
      const d = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz);
      if (Math.abs(d) < 1e-9) continue;
      const u = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / d;
      const v = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / d;
      if (u < -1e-4 || v < -1e-4 || u + v > 1.0001) continue;
      return this.natY[a] * u + this.natY[b] * v + this.natY[c] * (1 - u - v);
    }
    return this.land.natural(x, z);
  }

  dig(era: Era, rects: readonly Rect[]): boolean {
    const p = this.mesh.geometry.attributes.position.array as Float32Array;
    let lo = this.span ? this.span[0] : Infinity;
    let hi = this.span ? this.span[1] : -Infinity;
    let any = false;
    for (let i = 0; i < this.natY.length; i++) {
      const [x, z] = [p[i * 3], p[i * 3 + 2]];
      if (!rects.some((r) => x > r.x0 - 3 && x < r.x1 + 3 && z > r.z0 - 3 && z < r.z1 + 3)) continue;
      if (!any) this.hold(true);
      any = true;
      this.yTo[i] = this.natY[i];
      this.work(i, x, z, era);
      if (i < lo) lo = i;
      if (i > hi) hi = i;
    }
    if (!any) return false;
    this.span = [lo, hi];
    this.moving = true;
    return true;
  }
}

/** The surface of a river that winds: pale and clear over the shallows, darker where it is deep, white below a weir. */
function riverSurface(land: Land, m: RiverMesh): THREE.Mesh {
  const w = land.water!;
  const tone = riverColours(w.spec);
  const at = new Int32Array(m.x.length).fill(-1);
  const keep: number[] = [];
  const index = new Uint32Array(m.water.length);
  m.water.forEach((v, i) => {
    if (at[v] < 0) at[v] = keep.push(v) - 1;
    index[i] = at[v];
  });
  const pos = new Float32Array(keep.length * 3);
  const col = new Float32Array(keep.length * 4);
  const weirs = (w.spec.weirs ?? []).map((q) => w.along(q.at[0], q.at[1]));
  const c = new THREE.Color();
  keep.forEach((v, i) => {
    const [x, z] = [m.x[v], m.z[v]];
    pos.set([x, m.level[v], z], i * 3);
    const d = m.depth[v];
    hex(tone.shallow, c).lerp(hex(tone.deep, c1), smoothstep(0.1, 1.5, d + (valueNoise(x * 0.06, z * 0.06) - 0.5) * 0.35));
    let alpha = 0.55 + 0.38 * smoothstep(0, 0.9, d);
    if (weirs.length) {
      const q = w.at(x, z);
      if (q.course === 0)
        for (const s of weirs) {
          const below = q.s - s;
          const foam = below < -1 ? 0 : (1 - smoothstep(0.5, 15, below)) * (0.35 + 0.65 * valueNoise(x * 0.9, z * 0.9));
          if (foam > 0) {
            c.lerp(hex(tone.foam, c1), foam * 0.85);
            alpha = Math.max(alpha, 0.9 * foam);
          }
        }
    }
    col.set([c.r, c.g, c.b, alpha], i * 4);
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.BufferAttribute(col, 4));
  g.setIndex(new THREE.BufferAttribute(index, 1));
  g.computeVertexNormals();
  const mesh = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.18, metalness: 0.2, transparent: true }));
  mesh.receiveShadow = true;
  return mesh;
}

/** Evenly spaced lines from a to b, about `step` apart. */
function evenLines(a: number, b: number, step: number): Float32Array {
  const n = Math.max(1, Math.round((b - a) / step));
  return Float32Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
}

/** The same, but `step` apart only inside the given ranges and `coarse` elsewhere. */
function mixedLines(a: number, b: number, step: number, fine: [number, number][], coarse: number): Float32Array {
  const at = [...new Set([a, b, ...fine.flat().filter((v) => v > a + 0.5 && v < b - 0.5)])].sort((p, q) => p - q);
  const out = [a];
  for (let i = 0; i + 1 < at.length; i++) {
    const mid = (at[i] + at[i + 1]) / 2;
    out.push(...evenLines(at[i], at[i + 1], fine.some(([p, q]) => mid > p && mid < q) ? step : coarse).slice(1));
  }
  return Float32Array.from(out);
}

/** The land: relief, field patterns that change with the era, the river, and the streets. */
export class Terrain {
  readonly group = new THREE.Group();
  /** The ground: the land as a whole, and any finer sheets let into it. */
  private sheets: Ground[] = [];
  private skin = groundMaterial();
  private groundMat = this.skin.material;
  /** The plots of the town as they lie on the ground, if the terrain was told of them. */
  private map: GroundMap | null = null;
  /** Seconds until the picture of the plots may be painted again: at speed the years bring a new house every frame. */
  private mapRest = 0;
  private opening = true;
  private mapDue: [Era, number] | null = null;
  private mapYear = NaN;
  /** How far the fields and plots of one era have faded into the next (the shader does it, apart from the colours and heights above). */
  private fade = 1;
  private cutsVersion = 0;
  private blend = 1;
  private roadGroup = new THREE.Group();
  /** A carriageway's and a pavement's material for the era's own surface (''), and for any other a street may have. */
  private streetMat = new Map<string, [THREE.MeshStandardMaterial, THREE.MeshStandardMaterial]>();
  private streetMats(key: string) {
    let m = this.streetMat.get(key);
    if (!m) {
      const make = () => new THREE.MeshStandardMaterial({ roughness: 1, color: 0xffffff, side: THREE.DoubleSide });
      this.streetMat.set(key, (m = [make(), make()]));
    }
    return m;
  }
  private lineMat = new THREE.MeshStandardMaterial({ roughness: 1, color: 0xe9e6da, side: THREE.DoubleSide });
  private pathMat = new THREE.MeshStandardMaterial({ roughness: 1, color: 0xffffff, side: THREE.DoubleSide });
  private water: THREE.Mesh;
  private eraId = '';
  private roadKey = '';
  /** Each street as it was last laid, by id, so that a pond dug in a yard relays only the streets beside it. */
  private laid = new Map<string, Laid>();

  constructor(
    private land: Land,
    region?: Region,
  ) {
    const [cx, cz] = land.site.centre;
    // fine enough to shape a ditch where the site says there are earthworks, coarser elsewhere
    const d = land.site.detail;
    const xs = d ? gridLines(cx, d.x0, d.x1, 1.5, d.grow ?? 1.05) : gridLines(cx, cx - 110, cx + 110, 2, 1.035);
    const zs = d ? gridLines(cz, d.z0, d.z1, 1.5, d.grow ?? 1.05) : gridLines(cz, cz - 110, cz + 110, 2, 1.035);
    const main = new Sheet(land, xs, zs, this.groundMat);
    this.sheets.push(main);
    // earthworks beyond the fine part of the land get a fine sheet of their own, let into it
    for (const want of land.site.detailPatches ?? []) {
      const r = main.open(want);
      const [sx, sz] = typeof want.step === 'object' ? want.step : [want.step ?? 1.5, want.step ?? 1.5];
      const f = want.fine;
      const lines = (a: number, b: number, step: number, at: [number, number][] | undefined) => (at ? mixedLines(a, b, step, at, f?.coarse ?? 14) : evenLines(a, b, step));
      this.sheets.push(new Sheet(land, lines(r.x0, r.x1, sx, f?.x), lines(r.z0, r.z1, sz, f?.z), this.groundMat, (x, z) => main.edgeHeight(x, z), want.weld));
    }
    // the ground and the water along a river that winds are made of triangles of their own
    let river: RiverMesh | null = null;
    if (land.water) {
      const cells = riverCells(land.water, main);
      river = riverMesh(land, land.water, main, cells);
      main.openCells(cells);
      this.sheets.push(new Bank(land, river, (x, z) => main.cell(x, z, cells) === 1, this.groundMat));
      this.group.add(riverSurface(land, river));
    }
    for (const sh of this.sheets) this.group.add(sh.mesh);
    if (region) this.map = new GroundMap(land, region);

    // river surface: a ribbon a little wider than the channel
    const w = { pos: [] as number[], idx: [] as number[] };
    const lake = land.site.lake;
    if (land.site.river && !land.water) {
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
    if (w.idx.length) this.group.add(this.water);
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
  setEra(named: Era, year: number, instant: boolean) {
    const era = fieldsIn(named, year);
    const squares = this.land.site.squares.filter((q) => (q.since ?? -Infinity) <= year).length;
    const own = this.land.site.streets?.surface;
    const lanes = this.land.roadsAt(year).map((r) => (own ? `${r.id}:${own(r.id, year) ?? ''}` : r.id)).join(',');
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
      this.skin.setEra(era, this.land.site);
      this.fade = 0;
      this.skin.blend(0);
      this.paintPlots(era, year);
      for (const sh of this.sheets) sh.repaint(era, dug);
    } else if (dug) {
      this.mapDue = [era, year];
      let any = false;
      for (const sh of this.sheets) any = sh.dig(era, where) || any;
      if (!any) return;
    } else {
      this.mapDue = [era, year];
      // nothing new: but a change still under way is finished at once if asked
      if (instant) {
        if (this.blend < 1) for (const sh of this.sheets) sh.settle();
        this.blend = this.fade = 1;
        this.skin.blend(1);
        this.mapRest = 0;
        this.paintDue();
      }
      return;
    }
    this.blend = instant ? 1 : 0;
    if (instant) {
      for (const sh of this.sheets) sh.settle();
      this.fade = 1;
      this.skin.blend(1);
    }
  }

  /** Bring the picture of the plots up to a year. */
  private paintPlots(era: Era, year: number) {
    this.mapDue = null;
    this.mapYear = year;
    if (!this.map) return;
    // (the first picture is painted over the first few frames, so that the town opens no later for it)
    const first = this.opening;
    this.opening = false;
    if (this.map.setYear(era, year, first) && !first) {
      this.skin.setMap(this.map);
      this.mapRest = 0.35;
    }
  }

  private paintDue() {
    if (this.map?.unfinished) {
      this.map.step();
      if (this.map.unfinished) return;
      this.skin.setMap(this.map);
      this.mapRest = 0;
    }
    if (this.mapDue && this.mapDue[1] !== this.mapYear && this.mapRest <= 0 && this.fade >= 1) this.paintPlots(...this.mapDue);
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
    this.lineMat.color.setHex(era.env.streetLine ?? 0xe9e6da, THREE.SRGBColorSpace);
    // (a street may have a surface of its own, before or after the rest: each surface is a sheet of its own colour)
    const surfaces = new Map<StreetStyle, { road: Strip; pave: Strip }>();
    const sheet = (s: StreetStyle) => {
      let q = surfaces.get(s);
      if (!q) surfaces.set(s, (q = { road: { pos: [], idx: [] }, pave: { pos: [], idx: [] } }));
      return q;
    };
    const own = this.land.site.streets?.surface;
    const styleOf = (id: string): StreetStyle => {
      const s = own?.(id, year);
      return s ? STREET_STYLES[s] : st;
    };
    const lines = { pos: [] as number[], idx: [] as number[] };
    const paths = { pos: [] as number[], idx: [] as number[] };
    const earth = this.land.site.streets?.earth;
    this.pathMat.color.setHex(earth ?? pathColor(era.env.streets), THREE.SRGBColorSpace);
    // A street lies on the ground as it is drawn: where the coarse mesh far from the town bridges a
    // hollow, on the mesh, so that it does not sink out of sight under it.
    const land = { cuts: this.land.cuts, natural: (x: number, z: number) => Math.max(this.land.natural(x, z), this.surface(x, z)), roadStep: this.land.site.roadStep };
    const standing = new Set<string>();
    let crossing: Carriageway[] | undefined;
    for (const r of this.land.roadsAt(year)) {
      standing.add(r.id);
      const rs = styleOf(r.id);
      let part = this.laid.get(r.id);
      if (!part || where?.some((q) => q.x1 >= part!.box.x0 && q.x0 <= part!.box.x1 && q.z1 >= part!.box.z0 && q.z0 <= part!.box.z1) || !where) {
        const others = this.land.site.streets ? (crossing ??= this.land.roadsAt(year).filter((q) => q.kind !== 'path').map((q) => new Carriageway(q, styleOf(q.id)))).filter((c) => c.road !== r) : [];
        // (lines are painted on a street only in an age that paints them)
        part = this.layRoad(land, r, rs === st ? st : { ...rs, lines: rs.lines && st.lines }, others);
        this.laid.set(r.id, part);
      }
      append(sheet(rs).road, part.road);
      append(sheet(rs).pave, part.pave);
      append(lines, part.lines);
      append(paths, part.paths);
    }
    for (const id of [...this.laid.keys()]) if (!standing.has(id)) this.laid.delete(id);
    // the squares: once streets have pavements they are flagged over rather than left as carriageway
    for (const [i, sq] of this.land.site.squares.entries()) {
      if ((sq.since ?? -Infinity) > year) continue;
      const y = this.land.height((sq.x0 + sq.x1) / 2, (sq.z0 + sq.z1) / 2);
      const s = styleOf(`square-${i}`);
      if (s.pavement) quad(sq.x0 - 1, sq.z0 - 1, sq.x1 + 1, sq.z1 + 1, y + SQUARE_Y, sheet(s).pave);
      else quad(sq.x0, sq.z0, sq.x1, sq.z1, y + ROAD_Y, sheet(s).road);
    }
    const mats: (readonly [THREE.MeshStandardMaterial, number])[] = [];
    for (const [s, q] of surfaces) {
      const [carriageway, footway] = this.streetMats(s === st ? '' : String(s.color));
      const { stone } = this.land.site.streets ?? {};
      carriageway.color.setHex((s === STREET_STYLES.macadam ? stone : s === STREET_STYLES.track || s === STREET_STYLES.mud ? earth : undefined) ?? s.color, THREE.SRGBColorSpace);
      footway.color.setHex(s.pavementColor || s.color, THREE.SRGBColorSpace);
      if (q.road.idx.length) this.roadGroup.add(meshFrom(q.road, carriageway));
      if (q.pave.idx.length) this.roadGroup.add(meshFrom(q.pave, footway));
      mats.push([footway, -2], [carriageway, -4]);
    }
    if (lines.idx.length) this.roadGroup.add(meshFrom(lines, this.lineMat));
    if (paths.idx.length) this.roadGroup.add(meshFrom(paths, this.pathMat));
    // The layers lie at their own heights, so near the camera they order themselves. A constant
    // nudge in depth settles ties far away, where the depth buffer cannot tell centimetres apart.
    // (No slope-scaled offset: it pulls the streets in front of anything a model lays on the ground
    // within a hand's breadth of them, such as the cobbles of a market place.)
    for (const [mat, units] of [...mats, [this.pathMat, -3], [this.lineMat, -6]] as const) {
      mat.polygonOffset = true;
      mat.polygonOffsetFactor = 0;
      mat.polygonOffsetUnits = units;
    }
  }

  /** One street laid on the ground as it is now: its carriageway, pavements, painted lines, or the path it is. */
  private layRoad(land: Pick<Land, 'natural' | 'cuts'> & { roadStep?: number }, r: Road, st: StreetStyle, others: Carriageway[]): Laid {
    const road = { pos: [] as number[], idx: [] as number[] };
    const pave = { pos: [] as number[], idx: [] as number[] };
    const lines = { pos: [] as number[], idx: [] as number[] };
    const paths = { pos: [] as number[], idx: [] as number[] };
    // (the ground a street lies on, with room to spare: anything dug inside this box may break it)
    const w = carriageway(r, st);
    const walk = pavementOf(r, st);
    const reach = w / 2 + walk + 6;
    const box = { x0: Infinity, z0: Infinity, x1: -Infinity, z1: -Infinity };
    for (const [x, z] of r.pts) {
      box.x0 = Math.min(box.x0, x - reach);
      box.x1 = Math.max(box.x1, x + reach);
      box.z0 = Math.min(box.z0, z - reach);
      box.z1 = Math.max(box.z1, z + reach);
    }
    const part: Laid = { box, road, pave, lines, paths };
    if (r.kind === 'path') {
      // a path has no kerbs; it lies just under the streets it meets
      ribbon(land, r.pts, w, SQUARE_Y, paths);
      return part;
    }
    // the carriageway lies above the pavement strip it runs along, so near or far it is what you see
    if (walk) {
      if (this.land.site.streets?.clip) footways(land, r.pts, w, walk, others, pave);
      else ribbon(land, r.pts, w + walk * 2, PAVE_Y, pave);
    }
    ribbon(land, r.pts, w, ROAD_Y, road, 0, w + walk * 2);
    if (r.kind === 'highway') {
      // four lanes: a solid divider down the middle and a dashed line between the two lanes each way
      const span = w + walk * 2;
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
    if (st.lines && r.pavement === false) {
      // a white line along each side: between it and the edge people walk
      for (const side of [-1, 1]) ribbon(land, offsetLine(r.pts, side * (w / 2 - 0.55)), 0.13, LINE_Y, lines, 0, w);
    } else if (st.lines && r.kind === 'main') {
      // dashed centre line
      const span = w + walk * 2;
      const dash = this.land.site.streets?.dash;
      if (dash) {
        // in a pattern that runs on from end to end, and stops where another main street or a square is crossed
        const open = (x: number, z: number) =>
          !others.some((o) => o.main && o.distance(x, z) < o.half + 1) && !this.land.site.squares.some((q) => x > q.x0 && x < q.x1 && z > q.z0 && z < q.z1);
        for (const piece of dashesAlong(r.pts, dash)) {
          const [a, b] = [piece[0], piece[piece.length - 1]];
          if (open(a[0], a[1]) && open(b[0], b[1])) ribbon(land, piece, 0.16, LINE_Y, lines, 0, span);
        }
        return part;
      }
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
            span,
          );
        }
      }
    }
    return part;
  }

  dispose() {
    this.map?.dispose();
    this.group.traverse((o) => (o as THREE.Mesh).geometry?.dispose());
    for (const m of [...[...this.streetMat.values()].flat(), this.lineMat, this.pathMat, this.groundMat, this.water.material]) (m as THREE.Material).dispose();
  }

  update(dt: number) {
    this.mapRest -= dt;
    this.paintDue();
    if (this.fade < 1) {
      this.fade = Math.min(1, this.fade + dt / 1.1);
      this.skin.blend(this.fade * this.fade * (3 - 2 * this.fade));
    }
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
