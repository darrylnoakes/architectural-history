import * as THREE from 'three';
import type { Cut } from './cut';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { P } from './palette';
import { GLOW_PANE, GLOW_SELF, GLOW_WALL, addGlow, getPoolMaterial } from './night';
import { mulberry32 } from './rng';
import type { Vec3 } from './types';

export type MatKind = 'matte' | 'glass';
export type Facing = '+z' | '-z' | '+x' | '-x' | number;
export type ArchShape = 'rect' | 'round' | 'pointed' | 'segmental' | 'circle';

export interface Opts {
  /** Position of the primitive's base centre (x, y of its bottom, z). Default [0, 0, 0]. */
  at?: Vec3;
  /** Rotation about the vertical axis, radians. */
  rotY?: number;
  /** Full Euler rotation [x, y, z] in radians, applied after rotY. Rarely needed. */
  rot?: Vec3;
  /** 'glass' gives a glossy, reflective surface. Default 'matte'. */
  mat?: MatKind;
  /** Set false to stop the tiny per-piece lightness variation. */
  jitter?: boolean;
  /**
   * What the piece does at night. By default the palette decides: anything painted `P.windowLit`,
   * `P.neonRed` or `P.neonBlue` shines; of the panes painted `P.windowDark` or `P.glassDark` some
   * have a light on behind them; walls of `'glass'` are lit bay by bay. Give true to make a piece
   * of any other colour shine as a light, or false to keep one dark (the windows of a parked car).
   */
  glow?: boolean;
  /**
   * Give false to keep a piece out of the soft shading that darkens the lowest two metres of a model: for
   * anything laid on the ground in world metres that must be the colour it says (a road that runs on into one
   * the engine draws, or climbs from the plain to a bridge).
   */
  shade?: boolean;
}

/** How much of its colour a point keeps at a height: the lowest two metres are darkened so that a model sits in the ground. */
const contactShade = (y: number): number => {
  const t = Math.min(1, Math.max(0, y / 2.2));
  return 0.84 + 0.16 * t * t * (3 - 2 * t);
};

export interface Collider {
  x: number;
  z: number;
  w: number;
  d: number;
  rotY: number;
}

export interface Deck {
  x: number;
  z: number;
  w: number;
  d: number;
  rotY: number;
  /** Height of the walkable surface at the centre. */
  y: number;
  /** Optional hump: height at the two Z ends (deck is a parabola between). */
  yEnds?: number;
}

/**
 * One piece of a model (a box, a roof, a run of railings): where its vertices lie in the merged mesh
 * of its material, and a fingerprint of its shape and position. Two versions of a building are
 * compared piece by piece, so that only what differs has to change when one replaces the other.
 */
export interface Part {
  kind: MatKind;
  /** Fingerprint of the vertices' positions: equal for a piece that has not moved or changed. */
  key: string;
  /** First vertex and number of vertices in the merged mesh of this material. */
  start: number;
  count: number;
  /** The middle of its footprint and its bottom and top, for growing and shrinking it in place. */
  cx: number;
  cz: number;
  y0: number;
  y1: number;
}

export interface Built {
  object: THREE.Group;
  /** Every piece of the model, in the order built (see `Part`). */
  parts: Part[];
  bounds: THREE.Box3;
  colliders: Collider[];
  decks: Deck[];
  /** Hollows the model digs into the ground it stands on (see `Builder.dig`). */
  cuts: Cut[];
  triangles: number;
  /** True if the building asked whether to cut itself open (see `Builder.cutaway`): it has two forms. */
  hasCutaway: boolean;
}

/** The fingerprint and extent of one piece, from its finished (placed) geometry. */
export function fingerprint(a: ArrayLike<number>, kind: MatKind): Part {
  const n = a.length / 3;
  let h1 = 0;
  let h2 = 0;
  let x0 = Infinity;
  let x1 = -Infinity;
  let z0 = Infinity;
  let z1 = -Infinity;
  let y0 = Infinity;
  let y1 = -Infinity;
  for (let i = 0; i < a.length; i += 3) {
    const x = a[i];
    const y = a[i + 1];
    const z = a[i + 2];
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
    if (z < z0) z0 = z;
    if (z > z1) z1 = z;
    // to the nearest half centimetre, and summed so the order of the vertices does not matter
    const qx = Math.round(x * 200) | 0;
    const qy = Math.round(y * 200) | 0;
    const qz = Math.round(z * 200) | 0;
    let v = Math.imul(qx, 73856093) ^ Math.imul(qy, 19349663) ^ Math.imul(qz, 83492791);
    v = Math.imul(v ^ (v >>> 15), 2246822519);
    h1 = (h1 + v) | 0;
    h2 = (h2 + Math.imul(v ^ (v >>> 13), 3266489917)) | 0;
  }
  return { kind, key: `${kind[0]}${n}:${h1}:${h2}`, start: 0, count: n, cx: (x0 + x1) / 2, cz: (z0 + z1) / 2, y0, y1 };
}

const FACING: Record<string, number> = {
  '+z': 0,
  '+x': Math.PI / 2,
  '-z': Math.PI,
  '-x': -Math.PI / 2,
};

export function facingAngle(f: Facing | undefined): number {
  if (f === undefined) return 0;
  return typeof f === 'number' ? f : FACING[f];
}

let _materials: Record<MatKind, THREE.Material> | null = null;

/** The colours that are lights in themselves, the colours of glazing, and the colours of glass walls. */
const SELF_LIT = new Set<number>([P.windowLit, P.neonRed, P.neonBlue]);
export const PANES = new Set<number>([P.windowDark, P.glassDark, P.paperWindow, P.shellWindow, P.glassBlue, P.shojiPaper]);
const GLASS_WALLS = new Set<number>([P.glass, P.glassDark, P.glassGreen, P.windowDark, P.glassBlue, P.mirrorGlass]);
/** The share of windows with a light on at night. */
const LIT_SHARE = 0.4;

/**
 * Light the windows of a piece painted as glazing: each separate pane in it (the triangles that
 * touch one another) is lit or dark as a whole, chosen from where it is, so the same building is
 * always lit the same way.
 */
function litPanes(g: THREE.BufferGeometry, seed: number): Float32Array {
  const pos = g.attributes.position.array as ArrayLike<number>;
  const n = pos.length / 3;
  const parent = new Int32Array(n);
  const first = new Map<string, number>();
  for (let i = 0; i < n; i++) {
    const key = `${Math.round(pos[i * 3] * 100)},${Math.round(pos[i * 3 + 1] * 100)},${Math.round(pos[i * 3 + 2] * 100)}`;
    const j = first.get(key);
    if (j === undefined) {
      first.set(key, i);
      parent[i] = i;
    } else parent[i] = j;
  }
  const find = (i: number): number => {
    while (parent[i] !== i) {
      parent[i] = parent[parent[i]];
      i = parent[i];
    }
    return i;
  };
  for (let t = 0; t + 2 < n; t += 3) {
    const a = find(t);
    const b = find(t + 1);
    const c = find(t + 2);
    parent[b] = a;
    parent[c] = a;
  }
  // the middle of each pane decides it
  const sum = new Map<number, [number, number, number, number]>();
  for (let i = 0; i < n; i++) {
    const r = find(i);
    let s = sum.get(r);
    if (!s) sum.set(r, (s = [0, 0, 0, 0]));
    s[0] += pos[i * 3];
    s[1] += pos[i * 3 + 1];
    s[2] += pos[i * 3 + 2];
    s[3]++;
  }
  const lit = new Map<number, boolean>();
  for (const [r, [x, y, z, k]] of sum) {
    const h = Math.sin(Math.round((x / k) * 10) * 12.9898 + Math.round((y / k) * 10) * 78.233 + Math.round((z / k) * 10) * 37.719 + seed * 4.37) * 43758.5453;
    lit.set(r, h - Math.floor(h) < LIT_SHARE);
  }
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) if (lit.get(find(i))) out[i] = GLOW_PANE;
  return out;
}

/** The two shared materials every building uses. One draw call per material per building. */
export function getMaterials(): Record<MatKind, THREE.Material> {
  if (!_materials) {
    _materials = {
      matte: new THREE.MeshStandardMaterial({
        vertexColors: true,
        flatShading: true,
        roughness: 0.92,
        metalness: 0,
        side: THREE.DoubleSide,
      }),
      glass: new THREE.MeshStandardMaterial({
        vertexColors: true,
        flatShading: true,
        roughness: 0.12,
        metalness: 0.35,
        envMapIntensity: 1.2,
        side: THREE.DoubleSide,
      }),
    };
    addGlow(_materials.matte, 'kit-matte');
    addGlow(_materials.glass, 'kit-glass');
  }
  return _materials;
}

/**
 * What becomes of a piece when its building is abandoned. `gone`: carried off. `slab`: a floor, a
 * ceiling, a roof, or what stood on one: it has fallen in, and lies about as rubble. `whole`: it
 * outlives the building. `mass`: a low broad solid or living rock, weathered but not broken. `fabric`:
 * walls, columns and what is fixed to them, which break down.
 */
export type RuinState = 'gone' | 'slab' | 'whole' | 'mass' | 'fabric';

/** A piece of a building as its ruin needs to know it (see `Builder.ruinPlan` and `ruin.ts`). */
export interface RuinPiece {
  state: RuinState;
  /** Its triangles (x, y, z of each corner), and its one colour, linear and as it was given. */
  pos: Float32Array;
  rgb: [number, number, number];
  hex: number;
  glass: boolean;
  roof: 'cover' | 'fill' | null;
  x0: number; x1: number; y0: number; y1: number; z0: number; z1: number;
  /** Height of the solid ground it stands on, or stands on something that stands on. */
  base: number;
  /** Where that ground is of more than one height: how high it is at a point. */
  ground?: (x: number, z: number) => number;
  /** It touches the ground at one end only: a flight of stairs, a raking shore. */
  leans: boolean;
}

/** Every piece of a building, sorted by what becomes of it, and the solid ground they stand on. */
export interface RuinPlan {
  pieces: RuinPiece[];
  bounds: THREE.Box3;
  /** Top of the solid ground at a point, or -Infinity where there is only the earth. */
  solidTop: (x: number, z: number) => number;
}

/**
 * Whether a piece is a bar that does not stand upright: a rafter, a purlin, a ridge piece, a tie rod.
 * It is long one way and under 0.45 m the other two, whichever way it points, so its own axes are found
 * first (the three directions its corners spread along).
 */
function isBar(g: THREE.BufferGeometry): boolean {
  const p = g.attributes.position.array as Float32Array, n = p.length / 3;
  if (n < 3 || n > 600) return false;
  let mx = 0, my = 0, mz = 0;
  for (let i = 0; i < n; i++) { mx += p[i * 3]; my += p[i * 3 + 1]; mz += p[i * 3 + 2]; }
  mx /= n; my /= n; mz /= n;
  // how the corners spread: a symmetric 3 × 3 matrix, turned until its off-diagonal parts are gone
  const a = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  for (let i = 0; i < n; i++) {
    const d = [p[i * 3] - mx, p[i * 3 + 1] - my, p[i * 3 + 2] - mz];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) a[r][c] += d[r] * d[c];
  }
  const v = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  for (let sweep = 0; sweep < 8; sweep++) {
    for (const [i, j] of [[0, 1], [0, 2], [1, 2]]) {
      if (Math.abs(a[i][j]) < 1e-12) continue;
      const t = 0.5 * Math.atan2(2 * a[i][j], a[i][i] - a[j][j]), c = Math.cos(t), s = Math.sin(t);
      for (let k = 0; k < 3; k++) { const x = a[k][i], y = a[k][j]; a[k][i] = c * x + s * y; a[k][j] = -s * x + c * y; }
      for (let k = 0; k < 3; k++) { const x = a[i][k], y = a[j][k]; a[i][k] = c * x + s * y; a[j][k] = -s * x + c * y; }
      for (let k = 0; k < 3; k++) { const x = v[k][i], y = v[k][j]; v[k][i] = c * x + s * y; v[k][j] = -s * x + c * y; }
    }
  }
  // the length of the piece along each of its own axes
  const len = [0, 1, 2].map((k) => {
    let lo = Infinity, hi = -Infinity;
    for (let i = 0; i < n; i++) {
      const d = (p[i * 3] - mx) * v[0][k] + (p[i * 3 + 1] - my) * v[1][k] + (p[i * 3 + 2] - mz) * v[2][k];
      if (d < lo) lo = d;
      if (d > hi) hi = d;
    }
    return hi - lo;
  });
  const long = len.indexOf(Math.max(...len)), thin = len.filter((_, k) => k !== long);
  return len[long] > 1.5 && thin[0] < 0.45 && thin[1] < 0.45 && Math.abs(v[1][long]) < 0.8;
}

/** What `add` knows of a piece when it is made; the rest is settled when the building is finished. */
interface RuinNote { fate: 'fabric' | 'loose' | 'lasting' | 'solid'; group: number; roof: 'cover' | 'fill' | null; hex: number }

/**
 * How much of a piece's surface stands upright (within about 68° of it), from 0 to 1, and how much
 * surface it has in all. A wall is nearly all upright; a roof covering, whatever it was built with, is
 * nearly all slope; a set of rafters has very little surface for the room it takes up.
 */
function uprightShare(g: THREE.BufferGeometry): { upright: number; area: number } {
  const p = g.attributes.position.array as Float32Array;
  let up = 0, all = 0;
  for (let i = 0; i + 8 < p.length; i += 9) {
    const ax = p[i + 3] - p[i], ay = p[i + 4] - p[i + 1], az = p[i + 5] - p[i + 2];
    const bx = p[i + 6] - p[i], by = p[i + 7] - p[i + 1], bz = p[i + 8] - p[i + 2];
    const nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx, area = Math.hypot(nx, ny, nz);
    all += area;
    if (Math.abs(ny) <= 0.38 * area) up += area;
  }
  return { upright: all > 0 ? up / all : 1, area: all / 2 };
}

/** A height asked for again and again, looked up once for each quarter of a metre. */
function coarse(f: (x: number, z: number) => number): (x: number, z: number) => number {
  const known = new Map<number, number>();
  return (x, z) => {
    const i = Math.round(x * 4), j = Math.round(z * 4), k = (i + 4096) * 8192 + j;
    let y = known.get(k);
    if (y === undefined) known.set(k, (y = f(i / 4, j / 4)));
    return y;
  };
}

/** A piece narrower than this in plan goes whole when what it stood on has gone. */
const RUIN_SMALL = 4;
/** A piece whose foot is higher than this is upstairs: its floors and roof slopes go, and if it is thin and flat all of it goes. */
const RUIN_UPPER = 0.9;

/** Trace an opening (door or window outline) on a path, left jamb up, over the head, right jamb down. */
function traceOpening(
  path: THREE.Path,
  xc: number,
  y0: number,
  w: number,
  h: number,
  shape: ArchShape,
  moveFirst: boolean,
) {
  const a = w / 2;
  if (shape === 'circle') {
    path.absarc(xc, y0 + a, a, 0, Math.PI * 2, false);
    return;
  }
  if (moveFirst) path.moveTo(xc - a, y0);
  else path.lineTo(xc - a, y0);
  if (shape === 'rect') {
    path.lineTo(xc - a, y0 + h);
    path.lineTo(xc + a, y0 + h);
  } else if (shape === 'round') {
    const hs = Math.max(0, h - a);
    path.lineTo(xc - a, y0 + hs);
    path.absarc(xc, y0 + hs, a, Math.PI, 0, true);
  } else {
    // pointed (two-centred) or segmental (shallow, single-centred)
    if (shape === 'segmental') {
      const rise = Math.min(h * 0.5, w * 0.18);
      const hs = h - rise;
      const R = (a * a + rise * rise) / (2 * rise);
      const cy = y0 + hs - (R - rise);
      const phi = Math.asin(a / R);
      path.lineTo(xc - a, y0 + hs);
      path.absarc(xc, cy, R, Math.PI / 2 + phi, Math.PI / 2 - phi, true);
    } else {
      const rise = Math.min(h * 0.6, w * 0.866);
      const hs = h - rise;
      const R = (a * a + rise * rise) / (2 * a);
      const phi = Math.atan2(rise, R - a);
      path.lineTo(xc - a, y0 + hs);
      path.absarc(xc + (R - a), y0 + hs, R, Math.PI, Math.PI - phi, true);
      path.absarc(xc - (R - a), y0 + hs, R, phi, 0, true);
    }
  }
  path.lineTo(xc + a, y0);
}

/**
 * Whether a piece has something facing upward over a point: if so, a face turned down there is an underside. If not it
 * is a sheet that was laid face down (a pond, a stretch of road), which is drawn from both sides and does show.
 */
function roofed(p: ArrayLike<number>): (x: number, y: number, z: number) => boolean {
  let tops: number[] | null = null; // [x0, x1, z0, z1, highest] of every face turned up
  return (x, y, z) => {
    if (!tops) {
      tops = [];
      for (let i = 0; i + 8 < p.length; i += 9) {
        const [ax, az, bx, bz] = [p[i + 3] - p[i], p[i + 5] - p[i + 2], p[i + 6] - p[i], p[i + 8] - p[i + 2]];
        if (az * bx - ax * bz < 1e-7) continue;
        tops.push(Math.min(p[i], p[i + 3], p[i + 6]), Math.max(p[i], p[i + 3], p[i + 6]), Math.min(p[i + 2], p[i + 5], p[i + 8]), Math.max(p[i + 2], p[i + 5], p[i + 8]), Math.max(p[i + 1], p[i + 4], p[i + 7]));
      }
    }
    for (let i = 0; i < tops.length; i += 5) if (x >= tops[i] - 1e-4 && x <= tops[i + 1] + 1e-4 && z >= tops[i + 2] - 1e-4 && z <= tops[i + 3] + 1e-4 && tops[i + 4] > y + 0.002) return true;
    return false;
  };
}

/**
 * Procedural building builder.
 *
 * Conventions (all generators rely on these):
 *  - Units are metres. +Y is up. The ground is y = 0.
 *  - The building's FRONT faces +Z. +X is to the right when you stand in front looking at it... from
 *    behind (i.e. standard right-handed axes). Centre the building on the origin.
 *  - `at` always names the centre of a primitive's BASE (its lowest face), so things stack naturally:
 *    a 3 m wall at y 0 carries a roof `at: [0, 3, 0]`.
 *  - Every primitive is merged into one mesh per material, so use as many pieces as the design needs,
 *    within reason (a building should stay under roughly 6,000 triangles).
 */
export class Builder {
  private stack: THREE.Matrix4[] = [new THREE.Matrix4()];
  private buckets: Record<MatKind, THREE.BufferGeometry[]> = { matte: [], glass: [] };
  private rng: () => number;
  private _colliders: Collider[] = [];
  private _decks: Deck[] = [];
  private _cuts: Cut[] = [];
  private _parts: Record<MatKind, Part[]> = { matte: [], glass: [] };
  private _lights: { x: number; y: number; z: number; r: number; color: number }[] = [];
  private _noCollide = false;
  /** Build every face, seen or not: for a ruin, which is broken open, and for a building that opens itself up. Set it before building. */
  whole = false;
  /** Whether anything has been left out for being hidden. */
  get thinned(): boolean {
    return this.trim || this._culled;
  }
  private _culled = false;
  /** Leave out what can never be seen (see `BuildingDef.trim`). Set it before building. */
  trim = false;
  private _solids: [number, number, number, number, number, number][] = [];

  /**
   * Set at the start of a build for a house that stands in a town many times over: Chinese roofs take
   * fewer rows and columns, and lattices are drawn as flat strips, without the edges of their bars.
   * With `cullHidden` at the end it takes off about half the triangles; from the street it looks the same.
   */
  lean = false;
  private _fate: 'fabric' | 'loose' | 'lasting' | 'solid' = 'fabric';
  /** Which outermost `lasting` call a piece was made in (0: none), so that a tree is judged as one thing. */
  private _lastingId = 0;
  private _lastingCount = 0;
  /** Set while a roof method adds its pieces: 'cover' goes from a ruin, 'fill' stays but carries nothing. */
  private _roof: 'cover' | 'fill' | null = null;

  constructor(
    public readonly seed = 1,
    /** 0 for the hero plot; other plots get 1, 2, 3… Use it (or rand()) to vary repeated buildings. */
    public readonly variant = 0,
    private readonly _cutaway = true,
    /** The year of the latest revision of the building in force (see `since`), -Infinity as built. */
    private readonly _revision = -Infinity,
  ) {
    this.rng = mulberry32(seed * 7919 + 13);
  }

  /**
   * True if the building is being built as altered in `year` or later. `year` must be one of the
   * years in the definition's `revisions`: the same model, title and text, with a small change (a
   * drawbridge replaced by a fixed bridge, a road surfaced with asphalt). Build everything else
   * exactly the same either way, so that only the altered pieces change in the town.
   */
  since(year: number): boolean {
    return this._revision >= year;
  }

  /**
   * Leave out what can never be seen, as `BuildingDef.trim` does, for a model that is not a building (a row of lamps)
   * or for a whole region at once. Call it before building.
   */
  skipHidden(): this {
    if (!this.whole) this.trim = true;
    return this;
  }

  private _askedCutaway = false;
  /**
   * Whether to leave part of the building off so its inside can be studied (the roof of a theatre,
   * a corner of a mill). True wherever a building is shown on its own or selected; false in the
   * townscape, where it must look as it really did. A building with nothing to show inside never
   * needs to ask. Everything outside the cut must be identical in both forms.
   */
  get cutaway(): boolean {
    this._askedCutaway = true;
    return this._cutaway;
  }

  // ---------------------------------------------------------------- utilities

  /** Deterministic random number 0..1 (seeded per plot). */
  rand(): number {
    return this.rng();
  }

  /** Random number between a and b. */
  range(a: number, b: number): number {
    return a + this.rng() * (b - a);
  }

  /** Pick one item at random. */
  pick<T>(items: readonly T[]): T {
    return items[Math.floor(this.rng() * items.length) % items.length];
  }

  /** True with the given probability. */
  chance(p: number): boolean {
    return this.rng() < p;
  }

  private top(): THREE.Matrix4 {
    return this.stack[this.stack.length - 1];
  }

  private localMatrix(o: Opts | undefined, extraRotY = 0): THREE.Matrix4 {
    const m = this.top().clone();
    const at = o?.at ?? [0, 0, 0];
    m.multiply(new THREE.Matrix4().makeTranslation(at[0], at[1], at[2]));
    const ry = (o?.rotY ?? 0) + extraRotY;
    if (ry) m.multiply(new THREE.Matrix4().makeRotationY(ry));
    if (o?.rot) {
      m.multiply(
        new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(o.rot[0], o.rot[1], o.rot[2], 'YXZ')),
      );
    }
    return m;
  }

  /**
   * Run `fn` inside a moved/rotated/scaled frame. Everything built inside is positioned relative to it.
   * Scale must be positive.
   */
  group(o: { at?: Vec3; rotY?: number; rot?: Vec3; scale?: number | Vec3 }, fn: () => void): this {
    const m = this.localMatrix(o);
    if (o.scale !== undefined) {
      const s = typeof o.scale === 'number' ? [o.scale, o.scale, o.scale] : o.scale;
      m.multiply(new THREE.Matrix4().makeScale(s[0], s[1], s[2]));
    }
    this.stack.push(m);
    try {
      fn();
    } finally {
      this.stack.pop();
    }
    return this;
  }

  /** Call fn(+1) then fn(-1): the easy way to build symmetrical pairs. Multiply your x by the sign. */
  sym(fn: (side: 1 | -1) => void): this {
    fn(1);
    fn(-1);
    return this;
  }

  /**
   * What is built inside `fn` is not part of the fabric: people, animals, goods, cloth, furniture in the
   * open, carts, cars and boats. It is as it always was while the building is in use, and it is gone
   * from the building's ruin, whole. Without this a ruin keeps its shoppers for a hundred years, cut
   * off at the knee. Loose wins: a tree in a tub on a cart goes with the cart, and a woman at a lasting
   * well goes though the well stays.
   */
  loose<T>(fn: () => T): T {
    return this.fated('loose', fn);
  }

  /**
   * What is built inside `fn` outlives the building and stands whole in its ruin, unweathered: a tree,
   * a hedge, a statue, a gravestone, a well head, a standing stone, water.
   */
  lasting<T>(fn: () => T): T {
    return this.fated('lasting', fn);
  }

  /**
   * What is built inside `fn` is solid ground, however high: living rock, an earth bank, a mound, the
   * filled podium of a temple, a terrace and the fill behind its wall. A ruin does not break it down,
   * and whatever stands on it is measured from its top, so a castle on its rock falls into stumps on
   * the rock. (A low broad platform needs no marking: the builder knows one when it sees it. Mark
   * what is taller than a man.) Do not wrap a building's own walls in this, or they never fall.
   */
  solid<T>(fn: () => T): T {
    return this.fated('solid', fn);
  }

  /**
   * What is built inside `fn` is a wall again, though it is drawn among solid ground: the parapet on
   * a bank, the balustrade round a terrace. It breaks down as walls do, and stands on the solid
   * ground beside it. Outside `solid` this changes nothing, so a helper that draws both a platform
   * and its railing can say which is which without knowing how it will be called.
   */
  fabric<T>(fn: () => T): T {
    return this.fated('fabric', fn);
  }

  /** All four give back whatever `fn` gives back, so the body of a helper can be wrapped whole. */
  private fated<T>(fate: 'loose' | 'lasting' | 'solid' | 'fabric', fn: () => T): T {
    const was = this._fate, id = this._lastingId;
    // loose wins over everything; a tree or a statue on the rock is still lasting; and only solid
    // ground is turned back into walls
    if (fate === 'fabric') { if (was === 'solid') this._fate = 'fabric'; }
    else if (was !== 'loose' && !(fate === 'solid' && was === 'lasting')) this._fate = fate;
    if (fate === 'lasting' && was === 'fabric') this._lastingId = ++this._lastingCount;
    try {
      return fn();
    } finally {
      this._fate = was;
      this._lastingId = id;
    }
  }

  /** Add any THREE geometry directly (advanced). It is transformed by the current frame and `o`. */
  add(geom: THREE.BufferGeometry, color: number, o?: Opts, extraRotY = 0): this {
    let g = geom.index ? geom.toNonIndexed() : geom;
    g.userData.box = geom.userData.box;
    g.applyMatrix4(this.localMatrix(o, extraRotY));
    const c = new THREE.Color().setHex(color, THREE.SRGBColorSpace);
    if (o?.jitter !== false) c.offsetHSL(0, 0, (this.rng() - 0.5) * 0.035);
    const n = g.attributes.position.count;
    const arr = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      // (a piece kept out of the shading is made brighter here by as much as `finish` darkens it)
      const k = o?.shade === false ? 1 / contactShade(g.attributes.position.getY(i)) : 1;
      arr[i * 3] = c.r * k;
      arr[i * 3 + 1] = c.g * k;
      arr[i * 3 + 2] = c.b * k;
    }
    g.setAttribute('color', new THREE.BufferAttribute(arr, 3));
    if (g.attributes.uv) g.deleteAttribute('uv');
    if (!g.attributes.normal) g.computeVertexNormals();
    for (const name of Object.keys(g.attributes)) {
      if (name !== 'position' && name !== 'normal' && name !== 'color') g.deleteAttribute(name);
    }
    const kind = o?.mat ?? 'matte';
    // what the piece does after dark (see `Opts.glow`)
    let glow: Float32Array;
    if (o?.glow === false) glow = new Float32Array(n);
    else if (o?.glow === true || SELF_LIT.has(color)) glow = new Float32Array(n).fill(GLOW_SELF);
    else if (kind === 'glass') glow = new Float32Array(n).fill(GLASS_WALLS.has(color) ? GLOW_WALL : 0);
    else if (PANES.has(color)) glow = litPanes(g, this.seed);
    else glow = new Float32Array(n);
    g.setAttribute('glow', new THREE.BufferAttribute(glow, 1));
    // what becomes of the piece in a ruin is settled when every piece is known (see `ruinPlan`)
    g.computeBoundingBox();
    g.userData.ruin = { fate: this._fate, group: this._fate === 'lasting' ? this._lastingId : 0, roof: this._roof, hex: color } satisfies RuinNote;
    this._parts[kind].push(fingerprint(g.attributes.position.array as ArrayLike<number>, kind));
    this.buckets[kind].push(g);
    if (g !== geom) geom.dispose();
    return this;
  }

  // ---------------------------------------------------------------- solids

  /** Box w (X) × h (Y) × d (Z), sitting on `at`. */
  box(w: number, h: number, d: number, color: number, o?: Opts): this {
    const g = this.slab(w, h, d);
    g.translate(0, h / 2, 0);
    g.userData.box = !this.trim; // (see `cullHidden`; a trimmed box may have lost its thin edges)
    if (this.trim && o?.mat !== 'glass') {
      // a box square to the axes hides whatever lies inside it
      const e = this.localMatrix(o).elements;
      const square = [0, 1, 2].every((i) => [0, 1, 2].filter((j) => Math.abs(e[i * 4 + j]) > 1e-4).length === 1);
      if (square) {
        const c = new THREE.Box3(new THREE.Vector3(-w / 2, 0, -d / 2), new THREE.Vector3(w / 2, h, d / 2)).applyMatrix4(this.localMatrix(o));
        this._solids.push([c.min.x, c.max.x, c.min.y, c.max.y, c.min.z, c.max.z]);
      }
    }
    return this.add(g, color, o);
  }

  /** A box; when trimming, a board thinner than 3.5 cm is its two faces only, for its edges do not show. */
  private slab(w: number, h: number, d: number): THREE.BoxGeometry {
    const g = new THREE.BoxGeometry(w, h, d);
    const size = [w, h, d];
    const thin = size.indexOf(Math.min(...size));
    // (a slender bar keeps all its sides)
    if (this.trim && size[thin] <= 0.035 && size.filter((v) => v <= 0.06).length === 1) {
      const i = g.index!.array as Uint16Array;
      g.setIndex([...i.slice(thin * 12, thin * 12 + 12)]);
    }
    return g;
  }

  /**
   * Take out the triangles nobody can see: those that lie inside one of the model's solid boxes or flat against it
   * (the back of a panel on a wall), and the undersides of what stands on the ground.
   */
  private trimmed(g: THREE.BufferGeometry): THREE.BufferGeometry {
    const E = 0.002;
    const p = g.attributes.position.array as Float32Array;
    const n = g.attributes.normal.array as Float32Array;
    g.computeBoundingBox();
    const { min, max } = g.boundingBox!;
    const near = this._solids.filter((s) => s[0] - E < max.x && s[1] + E > min.x && s[2] - E < max.y && s[3] + E > min.y && s[4] - E < max.z && s[5] + E > min.z);
    const over = roofed(p);
    const keep: number[] = [];
    const tris = p.length / 9;
    for (let t = 0; t < tris; t++) {
      const i = t * 9;
      const y = Math.max(p[i + 1], p[i + 4], p[i + 7]);
      if (n[i + 1] < -0.99 && y < 0.6 && max.y > y + 0.015 && over((p[i] + p[i + 3] + p[i + 6]) / 3, y, (p[i + 2] + p[i + 5] + p[i + 8]) / 3)) continue;
      let hidden = false;
      for (const s of near) {
        let inside = true;
        for (let k = 0; k < 9 && inside; k++) {
          const a = k % 3;
          inside = p[i + k] > s[a * 2] - E && p[i + k] < s[a * 2 + 1] + E;
        }
        if (!inside) continue;
        // (a face on the surface of the box and turned outward is the box's own)
        let own = false;
        for (let f = 0; f < 6 && !own; f++) {
          const a = f >> 1;
          own = n[i + a] * (f & 1 ? 1 : -1) > 0.5 && [0, 3, 6].every((k) => Math.abs(p[i + k + a] - s[f]) < E * 2);
        }
        if (!own) {
          hidden = true;
          break;
        }
      }
      if (!hidden) keep.push(t);
    }
    if (keep.length === tris) return g;
    const out = new THREE.BufferGeometry();
    for (const [name, a] of Object.entries(g.attributes) as [string, THREE.BufferAttribute][]) {
      const size = a.itemSize * 3;
      const to = new Float32Array(keep.length * size);
      keep.forEach((t, k) => to.set((a.array as Float32Array).subarray(t * size, (t + 1) * size), k * size));
      out.setAttribute(name, new THREE.BufferAttribute(to, a.itemSize));
    }
    g.dispose();
    return out;
  }

  /** Vertical cylinder of radius r, sitting on `at`. Give `rTop` for a taper, `segs` for facet count. */
  cyl(r: number, h: number, color: number, o?: Opts & { rTop?: number; segs?: number }): this {
    const g = new THREE.CylinderGeometry(o?.rTop ?? r, r, h, o?.segs ?? 12);
    g.translate(0, h / 2, 0);
    return this.add(g, color, o);
  }

  /** Horizontal cylinder (a log, pipe, barrel vault) of radius r and length len along X, centred on `at` + r. */
  log(r: number, len: number, color: number, o?: Opts & { segs?: number; axis?: 'x' | 'z' }): this {
    const g = new THREE.CylinderGeometry(r, r, len, o?.segs ?? 10);
    g.rotateZ(Math.PI / 2);
    g.translate(0, r, 0);
    return this.add(g, color, o, o?.axis === 'z' ? Math.PI / 2 : 0);
  }

  /** Cone of base radius r, sitting on `at`. segs = 4 gives a square pyramid (rotated 45°). */
  cone(r: number, h: number, color: number, o?: Opts & { segs?: number }): this {
    const g = new THREE.ConeGeometry(r, h, o?.segs ?? 12);
    g.translate(0, h / 2, 0);
    return this.add(g, color, o);
  }

  /** Sphere centred on `at`. */
  sphere(r: number, color: number, o?: Opts & { segs?: number }): this {
    return this.add(new THREE.SphereGeometry(r, o?.segs ?? 10, Math.max(4, (o?.segs ?? 10) - 4)), color, o);
  }

  /** Low-poly blob (tree crown, bush, boulder) centred on `at`, optionally squashed/stretched. */
  blob(r: number, color: number, o?: Opts & { stretch?: Vec3; detail?: number }): this {
    const g = new THREE.IcosahedronGeometry(r, o?.detail ?? 1);
    if (o?.stretch) g.scale(o.stretch[0], o.stretch[1], o.stretch[2]);
    return this.add(g, color, o);
  }

  /** Hemispherical dome of radius r sitting on `at`. `squash` scales its height (1 = hemisphere). */
  dome(r: number, color: number, o?: Opts & { squash?: number; segs?: number }): this {
    const g = new THREE.SphereGeometry(r, o?.segs ?? 16, 6, 0, Math.PI * 2, 0, Math.PI / 2);
    g.scale(1, o?.squash ?? 1, 1);
    return this.add(g, color, o);
  }

  /**
   * Half-cylinder vault or barrel roof: spans `w` across, runs `len` along `axis`
   * (default 'z'), rising w/2 × squash. Sits on `at`.
   */
  vault(w: number, len: number, color: number, o?: Opts & { axis?: 'x' | 'z'; squash?: number; segs?: number }): this {
    const g = new THREE.CylinderGeometry(w / 2, w / 2, len, o?.segs ?? 12, 1, false, 0, Math.PI);
    // cylinder axis is Y; the half we keep bulges toward +X. Lay it down along Z with the bulge up.
    g.rotateZ(Math.PI / 2); // bulge now toward +Y, axis along X
    g.rotateY(Math.PI / 2); // axis along Z
    g.scale(1, o?.squash ?? 1, 1);
    return this.add(g, color, o, o?.axis === 'x' ? Math.PI / 2 : 0);
  }

  // ---------------------------------------------------------------- roofs

  /**
   * Pitched (gable) roof covering a w (X) × d (Z) rectangle, rising h, sitting on `at` (wall-top level).
   * `ridge` is the direction the ridge line runs: 'x' (default) puts the triangular gable ends at ±X
   * and the slopes facing front and back; 'z' puts a gable end on the front.
   * `overhang` extends the eaves and verges outward (eaves drop slightly below `at`).
   * `wall` colours the two triangular gable-end walls (give the wall material so the gable reads as
   * masonry or plaster under the roof edge); without it they take the roof colour.
   * `thick` is the roof covering thickness: about 0.15 for slate or tile, 0.4 or more for thatch.
   */
  gable(
    w: number,
    d: number,
    h: number,
    color: number,
    o?: Opts & { ridge?: 'x' | 'z'; overhang?: number; wall?: number; thick?: number },
  ): this {
    const ov = o?.overhang ?? 0;
    const alongX = (o?.ridge ?? 'x') === 'x';
    const span = alongX ? d : w;
    const run = alongX ? w : d;
    const len = run + ov * 2;
    const half = span / 2;
    const drop = (ov * h) / half;
    const t = (o?.thick ?? 0.16) * Math.hypot(half, h) / half; // vertical thickness
    const s = new THREE.Shape();
    s.moveTo(-half - ov, -drop);
    s.lineTo(0, h);
    s.lineTo(half + ov, -drop);
    s.lineTo(half + ov, -drop + t);
    s.lineTo(0, h + t);
    s.lineTo(-half - ov, -drop + t);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: len, bevelEnabled: false });
    g.translate(0, 0, -len / 2);
    const rot = alongX ? Math.PI / 2 : 0;
    this._roof = 'cover';
    this.add(g, color, o, rot);
    this._roof = 'fill';
    const tri = new THREE.Shape();
    tri.moveTo(-half, 0);
    tri.lineTo(half, 0);
    tri.lineTo(0, h);
    tri.closePath();
    const fill = new THREE.ExtrudeGeometry(tri, { depth: run, bevelEnabled: false });
    fill.translate(0, 0, -run / 2);
    this.add(fill, o?.wall ?? color, o, rot);
    this._roof = null;
    return this;
  }

  /**
   * Hipped roof over a w × d rectangle, rising h. The ridge runs along the longer side.
   * `ridge` sets the ridge length (default: long side minus short side; 0 gives a pyramid).
   */
  hip(w: number, d: number, h: number, color: number, o?: Opts & { ridge?: number; overhang?: number }): this {
    const ov = o?.overhang ?? 0;
    const swap = d > w;
    const L = (swap ? d : w) + ov * 2;
    const S = (swap ? w : d) + ov * 2;
    const r = Math.max(0, Math.min(L, o?.ridge ?? L - S)) / 2;
    const drop = ov > 0 ? (ov * h) / (S / 2) : 0;
    const y0 = -drop;
    const A = [-L / 2, y0, -S / 2];
    const B = [L / 2, y0, -S / 2];
    const C = [L / 2, y0, S / 2];
    const D = [-L / 2, y0, S / 2];
    const R1 = [-r, h, 0];
    const R2 = [r, h, 0];
    const tris = [D, C, R2, D, R2, R1, B, A, R1, B, R1, R2, C, B, R2, A, D, R1, A, B, C, A, C, D];
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(tris.flat()), 3));
    g.computeVertexNormals();
    this._roof = 'cover';
    this.add(g, color, o, swap ? Math.PI / 2 : 0);
    this._roof = null;
    return this;
  }

  /** Four-sided pyramid roof over a w × d rectangle. */
  pyramid(w: number, d: number, h: number, color: number, o?: Opts & { overhang?: number }): this {
    return this.hip(w, d, h, color, { ...o, ridge: 0 });
  }

  /**
   * Mono-pitch (lean-to) roof or wedge over a w × d rectangle. `high` names the side that is h tall;
   * the opposite side is at zero height. Default '-z' (high at the back).
   */
  shed(w: number, d: number, h: number, color: number, o?: Opts & { high?: '+z' | '-z' | '+x' | '-x' }): this {
    const high = o?.high ?? '-z';
    const alongZ = high === '+z' || high === '-z';
    const span = alongZ ? d : w;
    const len = alongZ ? w : d;
    const s = new THREE.Shape();
    // profile in XY: high edge at -X
    s.moveTo(-span / 2, 0);
    s.lineTo(span / 2, 0);
    s.lineTo(-span / 2, h);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: len, bevelEnabled: false });
    g.translate(0, 0, -len / 2);
    // profile X -> world axis so that the high edge lands on the requested side
    const rot = high === '-x' ? 0 : high === '+x' ? Math.PI : high === '-z' ? -Math.PI / 2 : Math.PI / 2;
    this._roof = 'fill';
    this.add(g, color, o, rot);
    this._roof = null;
    return this;
  }

  // ---------------------------------------------------------------- profiles

  /**
   * Extrude a 2D outline. `points` are [x, y] pairs in the XY plane (y up); the solid is `depth` thick,
   * centred on Z at `at`. Use it for gable walls, pediments, stepped or curved gables, buttress profiles,
   * anything with a silhouette. `holes` are further outlines cut through it.
   */
  extrude(points: [number, number][], depth: number, color: number, o?: Opts & { holes?: [number, number][][] }): this {
    const s = new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)));
    for (const h of o?.holes ?? []) s.holes.push(new THREE.Path(h.map(([x, y]) => new THREE.Vector2(x, y))));
    const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 6 });
    g.translate(0, 0, -depth / 2);
    return this.add(g, color, o);
  }

  /**
   * Spin a profile around the vertical axis. `profile` is [radius, height] pairs from bottom to top.
   * Use it for spires, turned columns, domes, cupolas, chimneys, cooling towers. `start` and `sweep`
   * (radians) make only part of the turn: an apse, an exedra, a curved bank or a bow front.
   */
  lathe(profile: [number, number][], color: number, o?: Opts & { segs?: number; start?: number; sweep?: number }): this {
    const g = new THREE.LatheGeometry(
      profile.map(([r, y]) => new THREE.Vector2(Math.max(0.0001, r), y)),
      o?.segs ?? 12,
      o?.start ?? 0,
      o?.sweep ?? Math.PI * 2,
    );
    return this.add(g, color, o);
  }

  /**
   * A straight bar of any cross-section w × h running from p0 to p1 (both [x, y, z]): rafters, braces,
   * struts, flying buttresses, cables, railings, anything that is not upright or level.
   */
  beam(p0: Vec3, p1: Vec3, w: number, h: number, color: number, o?: { mat?: MatKind; jitter?: boolean }): this {
    const dx = p1[0] - p0[0];
    const dy = p1[1] - p0[1];
    const dz = p1[2] - p0[2];
    const len = Math.hypot(dx, dy, dz);
    if (len < 1e-6) return this;
    const yaw = Math.atan2(dx, dz);
    const pitch = Math.atan2(dy, Math.hypot(dx, dz));
    const mid: Vec3 = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, (p0[2] + p1[2]) / 2];
    this.group({ at: mid, rotY: yaw, rot: [-pitch, 0, 0] }, () => {
      this.add(this.slab(w, h, len), color, o);
    });
    return this;
  }

  // ---------------------------------------------------------------- wall details

  /**
   * A thin raised panel on a wall: windows, doors, plaques, shutters, clock faces, string courses.
   * `at` is the bottom centre of the panel ON the wall surface; `facing` is the way the wall faces.
   * It stands `depth` proud of the wall (default 0.06). Shapes: 'rect', 'round' (round-headed),
   * 'pointed' (Gothic), 'segmental' (shallow arch), 'circle' (w is the diameter, h ignored).
   */
  panel(
    w: number,
    h: number,
    color: number,
    o?: Opts & { facing?: Facing; shape?: ArchShape; depth?: number },
  ): this {
    const depth = o?.depth ?? 0.06;
    if (this.trim && depth <= 0.05 && w > 0 && (o?.shape ?? 'rect') === 'rect') {
      const g = new THREE.PlaneGeometry(w, h);
      g.translate(0, h / 2, depth);
      return this.add(g, color, { jitter: false, ...o }, facingAngle(o?.facing));
    }
    const s = new THREE.Shape();
    traceOpening(s, 0, 0, w, h, o?.shape ?? 'rect', true);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: depth + 0.03, bevelEnabled: false, curveSegments: 5 });
    g.translate(0, 0, -0.03);
    return this.add(g, color, { jitter: false, ...o }, facingAngle(o?.facing));
  }

  /**
   * A window with a frame: a `frame`-coloured surround with a darker glazed panel inside it.
   * Same placement rules as panel(). `bars` adds glazing bars: [columns, rows] of panes.
   */
  window(
    w: number,
    h: number,
    o?: Opts & {
      facing?: Facing;
      shape?: ArchShape;
      frame?: number;
      glass?: number;
      border?: number;
      bars?: [number, number];
    },
  ): this {
    const frame = o?.frame ?? P.white;
    const glass = o?.glass ?? P.windowDark;
    const border = o?.border ?? Math.min(0.12, w * 0.12);
    const shape = o?.shape ?? 'rect';
    const at = o?.at ?? [0, 0, 0];
    const ang = facingAngle(o?.facing) + (o?.rotY ?? 0);
    this.group({ at, rotY: ang }, () => {
      this.panel(w, h, frame, { shape, depth: 0.05 });
      const iw = w - border * 2;
      const ih = shape === 'circle' ? iw : h - border * 2;
      // (a pane and its bars stand a centimetre or two proud: without their edges they look the same)
      const flat = this.trim && shape === 'rect' && o?.mat !== 'glass';
      const face = (pw: number, ph: number, color: number, x: number, y: number, z: number) => {
        const g = new THREE.PlaneGeometry(pw, ph);
        g.translate(x, y + ph / 2, z);
        this.add(g, color, { jitter: false });
      };
      if (flat) face(iw, ih, glass, 0, border, 0.075);
      else this.panel(iw, ih, glass, { at: [0, border, 0], shape, depth: 0.075, mat: o?.mat });
      const bars = o?.bars;
      if (bars) {
        const [cols, rows] = bars;
        const t = Math.min(0.05, iw * 0.06);
        for (let i = 1; i < cols; i++) {
          if (flat) face(t, ih, frame, -iw / 2 + (iw * i) / cols, border, 0.09);
          else this.panel(t, ih, frame, { at: [-iw / 2 + (iw * i) / cols, border, 0], depth: 0.09 });
        }
        const straight = shape === 'rect' ? ih : ih - (shape === 'round' ? iw / 2 : iw * 0.5);
        for (let j = 1; j < rows; j++) {
          const y = border + (ih * j) / rows;
          if (shape !== 'rect' && y - border > straight) continue;
          if (flat) face(iw, t, frame, 0, y, 0.09);
          else this.panel(iw, t, frame, { at: [0, y, 0], depth: 0.09 });
        }
      }
    });
    return this;
  }

  /**
   * A wall slab pierced by a row of identical openings: arcades, cloisters, bridges, viaducts,
   * loggias, market-hall undercrofts. The slab is w wide, h tall and t thick, standing on `at`,
   * facing `facing`. `openings` arches of openW × openH (openH measured to the apex) are spaced
   * evenly; `sill` raises them off the ground (0 = walk-through).
   */
  archWall(
    w: number,
    h: number,
    t: number,
    color: number,
    o: Opts & {
      facing?: Facing;
      openings: number;
      openW: number;
      openH: number;
      shape?: ArchShape;
      sill?: number;
    },
  ): this {
    const n = Math.max(1, Math.floor(o.openings));
    const shape = o.shape ?? 'round';
    const sill = o.sill ?? 0;
    const pitch = w / n;
    const s = new THREE.Shape();
    if (sill <= 0 && shape !== 'circle') {
      s.moveTo(-w / 2, 0);
      for (let i = 0; i < n; i++) traceOpening(s, -w / 2 + (i + 0.5) * pitch, 0, o.openW, o.openH, shape, false);
      s.lineTo(w / 2, 0);
      s.lineTo(w / 2, h);
      s.lineTo(-w / 2, h);
      s.closePath();
    } else {
      s.moveTo(-w / 2, 0);
      s.lineTo(w / 2, 0);
      s.lineTo(w / 2, h);
      s.lineTo(-w / 2, h);
      s.closePath();
      for (let i = 0; i < n; i++) {
        const hole = new THREE.Path();
        traceOpening(hole, -w / 2 + (i + 0.5) * pitch, sill, o.openW, o.openH, shape, true);
        hole.closePath();
        s.holes.push(hole);
      }
    }
    const g = new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false, curveSegments: 6 });
    g.translate(0, 0, -t / 2);
    return this.add(g, color, o, facingAngle(o.facing));
  }

  /**
   * Exposed timber framing on a wall rectangle w × h. `at` is the bottom centre of the rectangle on the
   * wall surface. `studs` = number of vertical posts between the two corner posts, `rails` = horizontal
   * rails between sill and top plate. `brace`: 'corner' diagonals in the end bays, 'saltire' crosses,
   * 'herringbone' zigzag infill, 'curved' for the big arched braces of early frames.
   */
  frame(
    w: number,
    h: number,
    color: number,
    o?: Opts & {
      facing?: Facing;
      studs?: number;
      rails?: number;
      brace?: 'none' | 'corner' | 'saltire' | 'herringbone';
      beam?: number;
      depth?: number;
    },
  ): this {
    const beam = o?.beam ?? 0.16;
    const depth = o?.depth ?? 0.07;
    const studs = o?.studs ?? 3;
    const rails = o?.rails ?? 1;
    const brace = o?.brace ?? 'none';
    const at = o?.at ?? [0, 0, 0];
    const ang = facingAngle(o?.facing) + (o?.rotY ?? 0);
    const opt = { jitter: false as const, mat: o?.mat };
    const bar = (x0: number, y0: number, x1: number, y1: number) => {
      const len = Math.hypot(x1 - x0, y1 - y0);
      const a = Math.atan2(x1 - x0, y1 - y0); // angle from vertical
      this.group({ at: [(x0 + x1) / 2, (y0 + y1) / 2, 0], rot: [0, 0, -a] }, () => {
        const g = new THREE.BoxGeometry(beam, len, depth + 0.03);
        g.translate(0, 0, depth / 2 - 0.015);
        this.add(g, color, opt);
      });
    };
    this.group({ at, rotY: ang }, () => {
      const xs: number[] = [];
      for (let i = 0; i <= studs + 1; i++) xs.push(-w / 2 + beam / 2 + ((w - beam) * i) / (studs + 1));
      const ys: number[] = [];
      for (let j = 0; j <= rails + 1; j++) ys.push(beam / 2 + ((h - beam) * j) / (rails + 1));
      for (const x of xs) bar(x, 0, x, h);
      for (const y of ys) bar(-w / 2, y, w / 2, y);
      if (brace === 'corner' || brace === 'saltire') {
        for (let j = 0; j < ys.length - 1; j++) {
          bar(xs[0], ys[j], xs[1], ys[j + 1]);
          bar(xs[xs.length - 1], ys[j], xs[xs.length - 2], ys[j + 1]);
          if (brace === 'saltire') {
            bar(xs[1], ys[j], xs[0], ys[j + 1]);
            bar(xs[xs.length - 2], ys[j], xs[xs.length - 1], ys[j + 1]);
          }
        }
      } else if (brace === 'herringbone') {
        for (let i = 0; i < xs.length - 1; i++) {
          for (let j = 0; j < ys.length - 1; j++) {
            if ((i + j) % 2 === 0) bar(xs[i], ys[j], xs[i + 1], ys[j + 1]);
            else bar(xs[i + 1], ys[j], xs[i], ys[j + 1]);
          }
        }
      }
    });
    return this;
  }

  /** Battlements around the top of a w × d rectangle. `at` is the wall-top centre. */
  crenel(w: number, d: number, color: number, o?: Opts & { merlonW?: number; merlonH?: number; t?: number }): this {
    const mw = o?.merlonW ?? 0.7;
    const mh = o?.merlonH ?? 0.8;
    const t = o?.t ?? 0.4;
    this.group({ at: o?.at, rotY: o?.rotY }, () => {
      const side = (len: number, fixed: number, alongX: boolean) => {
        const n = Math.max(2, Math.round(len / (mw * 2)));
        const pitch = len / n;
        for (let i = 0; i <= n; i++) {
          const p = -len / 2 + i * pitch;
          const bw = Math.min(mw, pitch * 0.55);
          if (alongX) this.box(bw, mh, t, color, { at: [p, 0, fixed], jitter: false, mat: o?.mat });
          else this.box(t, mh, bw, color, { at: [fixed, 0, p], jitter: false, mat: o?.mat });
        }
      };
      side(w - t, d / 2 - t / 2, true);
      side(w - t, -d / 2 + t / 2, true);
      side(d - t, w / 2 - t / 2, false);
      side(d - t, -w / 2 + t / 2, false);
    });
    return this;
  }

  // ---------------------------------------------------------------- assemblies

  /**
   * A classical column standing on `at`: shaft radius r, total height h.
   * order: 'plain' (a post), 'tuscan', 'doric', 'ionic', 'corinthian'.
   */
  column(
    r: number,
    h: number,
    color: number,
    o?: Opts & { order?: 'plain' | 'tuscan' | 'doric' | 'ionic' | 'corinthian'; segs?: number },
  ): this {
    const order = o?.order ?? 'tuscan';
    const segs = o?.segs ?? 10;
    this.group({ at: o?.at, rotY: o?.rotY }, () => {
      const q = { jitter: false as const, mat: o?.mat };
      if (order === 'plain') {
        this.cyl(r, h, color, { segs, ...q });
        return;
      }
      const baseH = order === 'doric' ? 0 : h * 0.05;
      const capH = order === 'corinthian' ? h * 0.13 : h * 0.07;
      if (baseH) this.cyl(r * 1.3, baseH, color, { segs, ...q });
      this.cyl(r, h - baseH - capH, color, { at: [0, baseH, 0], rTop: r * 0.84, segs, ...q });
      const y = h - capH;
      if (order === 'corinthian') {
        this.cyl(r * 0.86, capH * 0.8, color, { at: [0, y, 0], rTop: r * 1.35, segs, ...q });
        this.box(r * 2.9, capH * 0.2, r * 2.9, color, { at: [0, y + capH * 0.8, 0], ...q });
      } else if (order === 'ionic') {
        this.box(r * 2.9, capH * 0.45, r * 2.2, color, { at: [0, y + capH * 0.55, 0], ...q });
        for (const s of [-1, 1]) {
          this.log(capH * 0.5, r * 2.3, color, { at: [s * r * 1.25, y, 0], axis: 'z', segs: 8, ...q });
        }
      } else {
        this.cyl(r * 0.86, capH * 0.5, color, { at: [0, y, 0], rTop: r * 1.3, segs, ...q });
        this.box(r * 2.8, capH * 0.5, r * 2.8, color, { at: [0, y + capH * 0.5, 0], ...q });
      }
    });
    return this;
  }

  /** A centred row of `n` columns `spacing` apart, along `axis` (default 'x'). */
  colonnade(
    n: number,
    spacing: number,
    r: number,
    h: number,
    color: number,
    o?: Opts & { axis?: 'x' | 'z'; order?: 'plain' | 'tuscan' | 'doric' | 'ionic' | 'corinthian' },
  ): this {
    this.group({ at: o?.at, rotY: o?.rotY }, () => {
      for (let i = 0; i < n; i++) {
        const p = (i - (n - 1) / 2) * spacing;
        this.column(r, h, color, { at: o?.axis === 'z' ? [0, 0, p] : [p, 0, 0], order: o?.order, mat: o?.mat });
      }
    });
    return this;
  }

  /**
   * A flight of steps w wide, climbing h over a run of d. The lowest step is at the +Z (front) edge and
   * it climbs toward -Z, so it leads up to a front door. Rotate with rotY for other directions.
   */
  stairs(w: number, h: number, d: number, steps: number, color: number, o?: Opts): this {
    this.group({ at: o?.at, rotY: o?.rotY }, () => {
      const run = d / steps;
      for (let i = 0; i < steps; i++) {
        this.box(w, (h * (i + 1)) / steps, run, color, {
          at: [0, 0, d / 2 - (i + 0.5) * run],
          jitter: false,
          mat: o?.mat,
        });
      }
    });
    return this;
  }

  /** A chimney stack: a shaft with a slightly wider cap and optional pots. `at` is its base. */
  chimney(w: number, h: number, d: number, color: number, o?: Opts & { pots?: number; potColor?: number }): this {
    this.group({ at: o?.at, rotY: o?.rotY }, () => {
      this.box(w, h, d, color);
      this.box(w + 0.14, 0.14, d + 0.14, color, { at: [0, h - 0.02, 0] });
      const pots = o?.pots ?? 0;
      for (let i = 0; i < pots; i++) {
        const x = pots === 1 ? 0 : -w / 2 + 0.22 + ((w - 0.44) * i) / (pots - 1);
        this.cyl(0.11, 0.42, o?.potColor ?? P.terracotta, { at: [x, h + 0.12, 0], rTop: 0.09, segs: 6 });
      }
    });
    return this;
  }

  /**
   * A simple tree of total height h standing on `at`. kind: 'round', 'conifer', 'poplar', 'bush',
   * and for the Mediterranean 'cypress' (a dark spindle), 'pine' (an umbrella pine) and 'olive'.
   */
  tree(
    h: number,
    o?: Opts & { kind?: 'round' | 'conifer' | 'poplar' | 'bush' | 'cypress' | 'pine' | 'olive' | 'palm' | 'acacia'; color?: number },
  ): this {
    const kind = o?.kind ?? 'round';
    const col =
      o?.color ??
      (kind === 'conifer' ? P.leafDark : kind === 'cypress' ? P.cypress : kind === 'pine' ? P.leafDark : kind === 'olive' ? P.olive : kind === 'palm' ? 0x5f7d48 : kind === 'acacia' ? 0x77854f : P.leaf);
    this.lasting(() => this.group({ at: o?.at, rotY: this.rng() * 6.28 }, () => {
      if (kind === 'bush') {
        this.blob(h * 0.6, col, { at: [0, h * 0.45, 0], stretch: [1.2, 0.8, 1.2] });
        return;
      }
      if (kind === 'conifer') {
        this.cyl(h * 0.035, h * 0.3, P.bark, { segs: 5 });
        this.cone(h * 0.24, h * 0.5, col, { at: [0, h * 0.2, 0], segs: 7 });
        this.cone(h * 0.18, h * 0.42, col, { at: [0, h * 0.45, 0], segs: 7 });
        this.cone(h * 0.11, h * 0.3, col, { at: [0, h * 0.7, 0], segs: 7 });
        return;
      }
      if (kind === 'cypress') {
        this.cyl(h * 0.025, h * 0.14, P.bark, { segs: 5 });
        this.blob(h * 0.11, col, { at: [0, h * 0.55, 0], stretch: [1, 4.1, 1] });
        return;
      }
      if (kind === 'pine') {
        this.cyl(h * 0.04, h * 0.78, P.bark, { segs: 5, rTop: h * 0.028 });
        this.blob(h * 0.34, col, { at: [0, h * 0.86, 0], stretch: [1.25, 0.42, 1.25] });
        return;
      }
      if (kind === 'olive') {
        this.cyl(h * 0.07, h * 0.4, 0x7a6a58, { segs: 5, rTop: h * 0.05 });
        this.blob(h * 0.36, col, { at: [0, h * 0.64, 0], stretch: [1.2, 0.8, 1.2] });
        this.blob(h * 0.22, col, { at: [-h * 0.2, h * 0.52, h * 0.08] });
        return;
      }
      if (kind === 'palm') {
        // a date palm: a thin bare trunk and a head of fronds, the upper ones rising and the lower drooping
        const H = h * 0.8;
        this.cyl(h * 0.026, H, 0x8a7558, { segs: 5, rTop: h * 0.02 });
        for (let i = 0; i < 11; i++) {
          const low = i >= 5;
          this.group({ at: [0, H, 0], rotY: i * 2.4 }, () => {
            this.cone(h * (low ? 0.055 : 0.048), h * (low ? 0.31 : 0.27), col, { rot: [low ? 1.95 : 1.05, 0, 0], segs: 3 });
          });
        }
        return;
      }
      if (kind === 'acacia') {
        // a thorn tree of the desert edge: a short forked trunk and a wide flat head
        this.cyl(h * 0.05, h * 0.5, 0x6f5f4c, { segs: 5, rTop: h * 0.035 });
        this.blob(h * 0.42, col, { at: [0, h * 0.62, 0], stretch: [1.35, 0.4, 1.35] });
        return;
      }
      if (kind === 'poplar') {
        this.cyl(h * 0.03, h * 0.25, P.bark, { segs: 5 });
        this.blob(h * 0.16, col, { at: [0, h * 0.58, 0], stretch: [1, 2.7, 1] });
        return;
      }
      this.cyl(h * 0.045, h * 0.45, P.bark, { segs: 5, rTop: h * 0.03 });
      this.blob(h * 0.3, col, { at: [0, h * 0.66, 0], stretch: [1.15, 0.95, 1.15] });
      this.blob(h * 0.2, col, { at: [h * 0.16, h * 0.56, h * 0.06], detail: this.lean ? 0 : 1 });
    }));
    return this;
  }

  /** A person-sized figure (1.7 m) for scale. Used by the gallery, rarely by buildings. */
  figure(o?: Opts & { color?: number }): this {
    this.loose(() => this.group({ at: o?.at, rotY: o?.rotY }, () => {
      this.cyl(0.2, 1.35, o?.color ?? P.doorBlue, { rTop: 0.16, segs: 6, jitter: false });
      this.sphere(0.16, 0xe0b89a, { at: [0, 1.53, 0], segs: 6, jitter: false });
    }));
    return this;
  }

  // ---------------------------------------------------------------- gameplay hints

  /**
   * Walkers cannot pass through a building's bounding box by default. If the building has a courtyard,
   * an open undercroft or several separate masses, call collider() once per solid block instead:
   * each is a w × d rectangle centred on `at` (only x and z are used).
   */
  collider(w: number, d: number, o?: { at?: Vec3; rotY?: number }): this {
    this._colliders.push({ x: o?.at?.[0] ?? 0, z: o?.at?.[2] ?? 0, w, d, rotY: o?.rotY ?? 0 });
    return this;
  }

  /**
   * Nothing here blocks walkers (open stalls, a ford, a ruin). This also throws away every collider()
   * the build declares, so do not call both: declaring one collider already replaces the bounding box.
   */
  noCollide(): this {
    this._noCollide = true;
    return this;
  }

  /**
   * A surface walkers can stand on above ground level (a bridge deck, a raised terrace, a motte top).
   * w × d rectangle centred on `at` (x, z); y is the height. For a hump-backed bridge give `yEnds`
   * (height at the two Z ends) and `y` (height at the crown).
   */
  deck(w: number, d: number, y: number, o?: { at?: Vec3; rotY?: number; yEnds?: number }): this {
    this._decks.push({ x: o?.at?.[0] ?? 0, z: o?.at?.[2] ?? 0, w, d, rotY: o?.rotY ?? 0, y, yEnds: o?.yEnds });
    return this;
  }

  /**
   * A lamp's pool of light on the ground at night: a soft disc of radius `r` centred on `at`
   * (give the point on the ground under the lamp). It shows only after dark.
   */
  light(at: Vec3, r: number, color: number = 0xffd9a0): this {
    const v = new THREE.Vector3(at[0], at[1], at[2]).applyMatrix4(this.top());
    this._lights.push({ x: v.x, y: v.y, z: v.z, r, color });
    return this;
  }

  /**
   * Dig a hollow into the ground: a ditch, a moat, a sunken yard. `pts` is its outline (x, z) in the
   * current frame; the ground inside is lowered by `depth`, sloping down from the edges over `slope`
   * metres (default 1.5). Wherever the model is shown the ground is reshaped to match, so build
   * whatever stands in or beside the hollow down to -depth.
   *
   * The ground cannot make a vertical face: it changes height over a metre or two. For a hollow with
   * walled sides, carry the outline about 2 m behind the face of the wall and draw the wall (and
   * something over the strip behind it) yourself. `open` lists edges with no slope (edge i runs from
   * point i to point i + 1), where the hollow carries on into the next cut. `color` paints the bottom.
   */
  dig(pts: [number, number][], depth: number, o?: { slope?: number; color?: number; open?: number[] }): this {
    const m = this.top();
    const v = new THREE.Vector3();
    this._cuts.push({
      pts: pts.map(([x, z]) => {
        v.set(x, 0, z).applyMatrix4(m);
        return [v.x, v.z] as [number, number];
      }),
      depth,
      slope: o?.slope ?? 1.5,
      color: o?.color,
      open: o?.open,
    });
    return this;
  }

  /** A straight ditch along X from x0 to x1 between z0 and z1, its two ends open to carry on. */
  trench(x0: number, x1: number, z0: number, z1: number, depth: number, o?: { slope?: number; color?: number; closed?: boolean }): this {
    return this.dig(
      [[x0, z0], [x1, z0], [x1, z1], [x0, z1]],
      depth,
      { slope: o?.slope, color: o?.color, open: o?.closed ? undefined : [1, 3] },
    );
  }

  /** The pools of light the model's lamps throw on the ground: one mesh, drawn only at night. */
  private pools(): THREE.Mesh {
    // brightest under the lamp, fading fast and then slowly out to nothing at the edge
    const RINGS: [number, number][] = [[0, 1], [0.28, 0.55], [0.6, 0.16], [1, 0]];
    const pos: number[] = [];
    const col: number[] = [];
    const c = new THREE.Color();
    for (const l of this._lights) {
      // (small pools need fewer sides; only models that save triangles elsewhere, see `skipHidden`)
      const SEGS = this.trim ? (l.r < 8 ? 8 : 10) : 16;
      c.setHex(l.color, THREE.SRGBColorSpace).multiplyScalar(0.34);
      const y = l.y + 0.16;
      const at = (ring: number, i: number) => {
        const a = (i / SEGS) * Math.PI * 2;
        const [f, k] = RINGS[ring];
        pos.push(l.x + Math.sin(a) * l.r * f, y, l.z + Math.cos(a) * l.r * f);
        col.push(c.r * k, c.g * k, c.b * k);
      };
      for (let ring = 0; ring < RINGS.length - 1; ring++) {
        for (let i = 0; i < SEGS; i++) {
          at(ring, i);
          at(ring + 1, i);
          at(ring + 1, i + 1);
          if (ring === 0) continue;
          at(ring, i);
          at(ring + 1, i + 1);
          at(ring, i + 1);
        }
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    const mesh = new THREE.Mesh(g, getPoolMaterial());
    mesh.userData.kind = 'light';
    mesh.renderOrder = 3;
    mesh.raycast = () => {};
    return mesh;
  }

  // ---------------------------------------------------------------- output

  /**
   * Throw away the triangles nobody can see: those lying wholly inside one of the model's own boxes
   * (the backs of panels against a wall, the ends of beams, the top of a wall under its coping) and
   * those facing down onto the ground. Call it last. Worth it for a model that stands in a town many
   * times over; nothing that shows is changed.
   */
  cullHidden(): this {
    if (this.whole) return this;
    this._culled = true;
    // the matte boxes: a point inside one is closer to its middle than half its size along all three axes
    const boxes: { c: THREE.Vector3; ax: THREE.Vector3[]; h: number[]; r: number }[] = [];
    const v = new THREE.Vector3();
    for (const g of this.buckets.matte) {
      if (!g.userData.box) continue;
      const pos = g.attributes.position;
      const nor = g.attributes.normal;
      const c = new THREE.Vector3();
      for (let i = 0; i < 36; i++) c.add(v.fromBufferAttribute(pos, i));
      c.multiplyScalar(1 / 36);
      const ax = [0, 12, 24].map((i) => new THREE.Vector3().fromBufferAttribute(nor, i).normalize());
      const h = ax.map((a, k) => Math.abs(v.fromBufferAttribute(pos, k * 12).sub(c).dot(a)));
      // (a thin sheet hides nothing)
      if (Math.min(...h) > 0.03) boxes.push({ c, ax, h, r: Math.hypot(...h) });
    }
    const A = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
    const n = new THREE.Vector3();
    const mid = new THREE.Vector3();
    for (const kind of ['matte', 'glass'] as MatKind[]) {
      this.buckets[kind].forEach((g, gi) => {
        const pos = g.attributes.position;
        const part = this._parts[kind][gi];
        const near = boxes.filter((q) => q.c.y + q.r > part.y0 && q.c.y - q.r < part.y1);
        const over = roofed(pos.array);
        const keep: number[] = [];
        for (let i = 0; i < pos.count; i += 3) {
          for (let k = 0; k < 3; k++) A[k].fromBufferAttribute(pos, i + k);
          n.subVectors(A[1], A[0]).cross(v.subVectors(A[2], A[0]));
          const area = n.length();
          if (area < 1e-9) continue;
          n.multiplyScalar(1 / area);
          mid.copy(A[0]).add(A[1]).add(A[2]).multiplyScalar(1 / 3);
          const top = Math.max(A[0].y, A[1].y, A[2].y);
          if (n.y < -0.98 && top < 0.06 && over(mid.x, top, mid.z)) continue;
          // a hair in front of the face, and a hair in from its edges, so that a face laid against a box counts as inside it
          for (const p of A) p.lerp(mid, 0.01).addScaledVector(n, 0.006);
          const hidden = near.some((q) => mid.distanceToSquared(q.c) < q.r * q.r && A.every((p) => q.ax.every((a, k) => Math.abs(v.subVectors(p, q.c).dot(a)) < q.h[k])));
          if (!hidden) keep.push(i);
        }
        if (keep.length * 3 === pos.count) return;
        for (const name of Object.keys(g.attributes)) {
          const old = g.attributes[name] as THREE.BufferAttribute;
          const size = old.itemSize;
          const arr = new Float32Array(keep.length * 3 * size);
          keep.forEach((i, k) => arr.set((old.array as Float32Array).subarray(i * size, (i + 3) * size), k * 3 * size));
          g.setAttribute(name, new THREE.BufferAttribute(arr, size));
        }
        part.count = keep.length * 3;
        part.key += `:${part.count}`;
      });
      // (an empty piece has nothing to draw)
      const full = this.buckets[kind].map((g) => g.attributes.position.count > 0);
      this.buckets[kind] = this.buckets[kind].filter((_, i) => full[i]);
      this._parts[kind] = this._parts[kind].filter((_, i) => full[i]);
    }
    return this;
  }

  /**
   * Decide what becomes of every piece in a ruin, and write it on the piece (the `ruin` attribute: the
   * middle of the piece on the ground, in centimetres; a mark or the height of its foot; and the
   * height of the solid ground it stands on, from which its foot and the cut are measured, with how
   * tall the building stood in its lowest three bits).
   *
   * - Loose pieces go. Lasting ones stand whole, if they stand on the ground or on solid ground.
   * - Solid ground is not cut: whatever is marked `solid`, and a low broad solid lying on the ground
   *   or on solid ground (a platform, a podium, steps, the next step, a floor laid on a platform).
   *   Only walls break down.
   * - Whatever stands on solid ground is measured from its top, so a column on a podium is a stump
   *   on the podium. What a standing piece carries is measured from the same ground as the piece.
   *   Solid ground must be under the piece, not only at its corners: under three quarters of a floor,
   *   half of a wall. A deck between two banks spans the gap and falls. A small piece also stands on
   *   a low base that outlasts the cut (a strip of stylobate, a kerb).
   * - Upstairs, floors and flat roofs go, and so do roof coverings (whatever is nearly all slope) and
   *   long timbers that do not stand upright or lie on standing fabric. Whatever else is upstairs
   *   stays only if something that still stands carries it: a piece that stood on a floor, on a roof
   *   or on nothing goes with them. Nothing is left hanging in the air.
   * - What stays is cut at the ragged height by the shader, which also takes a small piece whole when
   *   the wall under it has gone.
   */
  ruinPlan(): RuinPlan {
    type Piece = { g: THREE.BufferGeometry; bb: THREE.Box3; glass: boolean; note: RuinNote; small: boolean; mark: RuinState; base: number; flat: boolean; split: boolean };
    const pieces: Piece[] = [];
    for (const kind of ['matte', 'glass'] as MatKind[]) {
      for (const g of this.buckets[kind]) {
        const bb = g.boundingBox!;
        pieces.push({ g, bb, glass: kind === 'glass', note: g.userData.ruin as RuinNote, small: Math.max(bb.max.x - bb.min.x, bb.max.z - bb.min.z) < RUIN_SMALL, mark: 'fabric', base: 0, flat: true, split: false });
      }
    }
    // what can carry something: found by the squares of ground it covers
    const CELL = 4, grid = new Map<number, Piece[]>(), wide: Piece[] = [];
    const cells = (bb: THREE.Box3, m: number) => [Math.floor((bb.min.x - m) / CELL), Math.floor((bb.max.x + m) / CELL), Math.floor((bb.min.z - m) / CELL), Math.floor((bb.max.z + m) / CELL)];
    const carry = (p: Piece) => {
      const [x0, x1, z0, z1] = cells(p.bb, 0.7);
      if ((x1 - x0 + 1) * (z1 - z0 + 1) > 64) { wide.push(p); return; }
      for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) {
        const k = x * 8192 + z, list = grid.get(k);
        if (list) list.push(p); else grid.set(k, [p]);
      }
    };

    /** How high the top of a solid is at a point (`m` is how far beyond its edge still counts), or -Infinity where it is not under the point. */
    const surface = (q: Piece, x: number, z: number, m: number): number => {
      const b = q.bb;
      if (x < b.min.x - m || x > b.max.x + m || z < b.min.z - m || z > b.max.z + m) return -Infinity;
      if (q.flat) return b.max.y;
      // rock and banks are not boxes: look at the faces themselves, and a little way in from an edge
      const a = q.g.attributes.position.array as Float32Array, cx = (b.min.x + b.max.x) / 2, cz = (b.min.z + b.max.z) / 2;
      for (const [px, pz] of [[x, z], [x + Math.sign(cx - x) * m, z], [x, z + Math.sign(cz - z) * m], [x + Math.sign(cx - x) * m, z + Math.sign(cz - z) * m]]) {
        let top = -Infinity;
        for (let i = 0; i + 8 < a.length; i += 9) {
          const x0 = a[i] - px, z0 = a[i + 2] - pz, x1 = a[i + 3] - px, z1 = a[i + 5] - pz, x2 = a[i + 6] - px, z2 = a[i + 8] - pz;
          const d0 = x0 * z1 - x1 * z0, d1 = x1 * z2 - x2 * z1, d2 = x2 * z0 - x0 * z2;
          if ((d0 < 0 || d1 < 0 || d2 < 0) && (d0 > 0 || d1 > 0 || d2 > 0)) continue;
          const sum = d0 + d1 + d2;
          if (Math.abs(sum) < 1e-7) continue;
          const y = (d1 * a[i + 1] + d2 * a[i + 4] + d0 * a[i + 7]) / sum;
          if (y > top) top = y;
        }
        if (top > -Infinity) return top;
      }
      return -Infinity;
    };
    /** Whether the top of a solid is one level face the size of the solid (then its box says how high it is everywhere). */
    const flatTop = (p: Piece): boolean => {
      const a = p.g.attributes.position.array as Float32Array, top = p.bb.max.y - 0.03;
      let area = 0;
      for (let i = 0; i + 8 < a.length; i += 9) {
        if (a[i + 1] < top || a[i + 4] < top || a[i + 7] < top) continue;
        area += Math.abs((a[i + 3] - a[i]) * (a[i + 8] - a[i + 2]) - (a[i + 6] - a[i]) * (a[i + 5] - a[i + 2])) / 2;
      }
      return area > 0.97 * (p.bb.max.x - p.bb.min.x) * (p.bb.max.z - p.bb.min.z);
    };
    const solid = (p: Piece) => { p.mark = 'mass'; p.flat = flatTop(p); carry(p); };
    /**
     * Points spread under a piece (x, z pairs): along every edge at its foot and in the middle of every
     * face of its underside. Its corners alone do not say what is under the length of it.
     */
    const underside = (p: Piece): number[] => {
      const pos = p.g.attributes.position.array as Float32Array, top = p.bb.min.y + 0.12, all: number[] = [];
      for (let o = 0; o + 8 < pos.length; o += 9) {
        let low = 0;
        for (let v = 0; v < 3; v++) {
          const a = o + v * 3, c = o + ((v + 1) % 3) * 3;
          if (pos[a + 1] > top) continue;
          low++;
          if (pos[c + 1] > top) continue;
          for (const t of [0.25, 0.5, 0.75]) all.push(pos[a] + (pos[c] - pos[a]) * t, pos[a + 2] + (pos[c + 2] - pos[a + 2]) * t);
        }
        if (low === 3) all.push((pos[o] + pos[o + 3] + pos[o + 6]) / 3, (pos[o + 2] + pos[o + 5] + pos[o + 8]) / 3);
      }
      if (all.length <= 240) return all;
      const few: number[] = [], skip = Math.ceil(all.length / 240);
      for (let k = 0; k < all.length / 2; k += skip) few.push(all[k * 2], all[k * 2 + 1]);
      return few;
    };
    /**
     * The solid ground a piece stands on or in (a platform, a podium, rock): how high its top is under
     * the piece, how much of the piece's foot is over it, and whether its middle is. Nothing (`share`
     * 0) if less than half of the foot is over solid ground.
     */
    /** How high the solid ground is that a piece stands on or in, at a point under it (-Infinity where there is none). */
    const groundAt = (p: Piece, reach: number) => {
      const foot = p.bb.min.y, head = p.bb.max.y, m = p.small ? 0.45 : 0.7;
      return (x: number, z: number): number => {
        let top = -Infinity;
        const see = (q: Piece) => {
          if (q === p || q.mark !== 'mass' || q.bb.max.y < foot - reach) return;
          const y = surface(q, x, z, m);
          // it stands on the solid or rises out of it: not something buried in it, or far above it
          if (y > top && y >= foot - reach && y < head - 0.02) top = y;
        };
        grid.get(Math.floor(x / CELL) * 8192 + Math.floor(z / CELL))?.forEach(see);
        wide.forEach(see);
        return top;
      };
    };
    const ground = (p: Piece, reach = 0.35): { base: number; share: number; mid: boolean; split: boolean } => {
      const foot = p.bb.min.y, head = p.bb.max.y, at = groundAt(p, reach);
      const mid = at((p.bb.min.x + p.bb.max.x) / 2, (p.bb.min.z + p.bb.max.z) / 2);
      if (p.small) return mid > -Infinity ? { base: mid, share: 1, mid: true, split: false } : { base: 0, share: 0, mid: false, split: false };
      const pos = p.g.attributes.position.array as Float32Array, n = pos.length / 3, step = Math.max(1, Math.floor(n / 160));
      let feet = 0, on = 0, low = Infinity, high = -Infinity;
      for (let i = 0; i < n; i += step) {
        if (pos[i * 3 + 1] > foot + 0.12) continue;
        feet++;
        const y = at(pos[i * 3], pos[i * 3 + 2]);
        if (y > -Infinity) { on++; if (y < low) low = y; if (y > high) high = y; }
      }
      if (on === 0 || on * 2 < feet) return { base: 0, share: 0, mid: false, split: false };
      // and under the whole of its underside, not only at its corners: a deck that rests on a bank at
      // each end spans the gap between them, it does not stand on them
      const under = underside(p);
      let held = 0;
      for (let k = 0; k < under.length; k += 2) if (at(under[k], under[k + 1]) > -Infinity) held++;
      const faces = under.length / 2;
      // a floor must lie on it nearly everywhere; a wall may stand half on it
      if (held < (head - foot < 0.6 ? 0.75 : 0.5) * faces) return { base: 0, share: 0, mid: false, split: false };
      // the ground under it is of two heights: it runs down a slope, or stands across a step, or half off a platform
      const split = high - low > 0.3 || (on < feet && low - Math.max(0, Math.min(foot, low)) > 0.3);
      return { base: low, share: faces ? Math.min(on / feet, held / faces) : on / feet, mid: mid > -Infinity, split };
    };

    /** What still stands and carries the piece, under it or beside it as a wall carries a window; nothing if it stood on a floor, a roof or the air. */
    const carrier = (p: Piece): Piece | null => {
      const foot = p.bb.min.y, cx = (p.bb.min.x + p.bb.max.x) / 2, cz = (p.bb.min.z + p.bb.max.z) / 2;
      // what a carrier's own ground is to the piece it carries
      const under = (q: Piece) => (q.mark === 'mass' ? Math.min(q.bb.max.y, foot) : q.base);
      if (!p.small) {
        // a large piece is carried where its foot is: most of the points it stands on must have something under them
        const pos = p.g.attributes.position.array as Float32Array, n = pos.length / 3, step = Math.max(1, Math.floor(n / 400));
        const holders = new Map<Piece, number>();
        let feet = 0, held = 0;
        for (let i = 0; i < n; i += step) {
          if (pos[i * 3 + 1] > foot + 0.12) continue;
          const vx = pos[i * 3], vz = pos[i * 3 + 2];
          const holds = (q: Piece) => q !== p && q.bb.min.y < foot - 0.02 && q.bb.max.y > foot - 0.35
            && vx > q.bb.min.x - 0.7 && vx < q.bb.max.x + 0.7 && vz > q.bb.min.z - 0.7 && vz < q.bb.max.z + 0.7;
          feet++;
          const q = grid.get(Math.floor(vx / CELL) * 8192 + Math.floor(vz / CELL))?.find(holds) ?? wide.find(holds);
          if (q) { held++; holders.set(q, (holders.get(q) ?? 0) + 1); }
        }
        if (held * 2 < feet || held === 0) return null;
        let best: Piece | null = null, most = 0;
        for (const [q, k] of holders) if (k > most || (k === most && best && under(q) > under(best))) { best = q; most = k; }
        // solid ground holds a piece up for good, so it must be under the piece, not only at its ends:
        // a deck between two banks is carried by them as a beam is, and falls
        const hold: Piece | null = best;
        if (hold && hold.mark === 'mass') {
          const under = underside(p);
          let over = 0;
          for (let k = 0; k < under.length; k += 2) {
            // (where it comes up to the foot of the piece: the slope of a bank is not under a gallery on its crest)
            if (surface(hold, under[k], under[k + 1], 0.7) >= foot - 0.35) over++;
          }
          const faces = under.length / 2;
          if (over * 2 < faces) {
            // then it is carried as any wall is, by the best of the walls under it
            best = null; most = 0;
            for (const [q, k] of holders) if (q.mark !== 'mass' && k > most) { best = q; most = k; }
          }
        }
        return best;
      }
      const ok = (q: Piece) => {
        if (q === p || q.bb.min.y > foot - 0.02 || q.bb.max.y < foot - 0.35) return false;
        if (q.note.roof === 'fill') return false;
        const inX = Math.min(cx - q.bb.min.x, q.bb.max.x - cx), inZ = Math.min(cz - q.bb.min.z, q.bb.max.z - cz);
        if (inX < -0.45 || inZ < -0.45) return false;
        // rock and banks are not boxes: the slope of a bank is not under what stands out over it
        if (q.mark === 'mass' && !q.flat && surface(q, cx, cz, 0.45) < foot - 0.35) return false;
        // at one of its faces, or on its wall head; deep inside it stood on a floor or a roof, which is gone
        // (or on a low base that outlasts the cut: a strip of stylobate, a kerb, a plinth course)
        return Math.min(inX, inZ) < 0.6 || ((q.small || q.mark === 'mass' || q.bb.max.y - q.base <= 0.6) && foot > q.bb.max.y - 0.35);
      };
      let best: Piece | null = null;
      const see = (q: Piece) => { if (ok(q) && (!best || under(q) > under(best))) best = q; };
      const [x0, x1, z0, z1] = cells(p.bb, 0.45);
      for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) grid.get(x * 8192 + z)?.forEach(see);
      wide.forEach(see);
      return best;
    };

    /**
     * Whether a level timber lies on standing fabric along its length, as a log lies on the log under
     * it and a wall plate on its wall. A beam across a room is held at its ends only, and goes. Gives
     * back what it lies on.
     */
    const laid = (p: Piece): Piece | null => {
      const foot = p.bb.min.y, x = p.bb.max.x - p.bb.min.x, z = p.bb.max.z - p.bb.min.z, cx = (p.bb.min.x + p.bb.max.x) / 2, cz = (p.bb.min.z + p.bb.max.z) / 2;
      const holders = new Map<Piece, number>();
      let held = 0;
      for (let k = 0; k < 7; k++) {
        const t = (k + 0.5) / 7 - 0.5, px = x > z ? cx + t * x : cx, pz = x > z ? cz : cz + t * z;
        const under = (q: Piece) => q !== p && !q.note.roof && q.bb.max.y > foot - 0.12 && q.bb.max.y < foot + 0.1
          && px > q.bb.min.x - 0.15 && px < q.bb.max.x + 0.15 && pz > q.bb.min.z - 0.15 && pz < q.bb.max.z + 0.15;
        const q = grid.get(Math.floor(px / CELL) * 8192 + Math.floor(pz / CELL))?.find(under) ?? wide.find(under);
        if (q) { held++; holders.set(q, (holders.get(q) ?? 0) + 1); }
      }
      if (held < 5) return null;
      let best: Piece | null = null, most = 0;
      for (const [q, k] of holders) if (k > most) { best = q; most = k; }
      return best;
    };

    /** A roof covering built by hand (nearly all slope), or a spread of rafters or trusses: it goes with the roof. */
    const loft = (p: Piece) => {
      const { upright, area } = uprightShare(p.g), x = p.bb.max.x - p.bb.min.x, y = p.bb.max.y - p.bb.min.y, z = p.bb.max.z - p.bb.min.z;
      return upright < 0.2 || (Math.min(x, z) > 0.5 && area < 0.25 * 2 * (x * y + y * z + z * x));
    };

    const fabric: Piece[] = [];
    for (const p of pieces) {
      if (p.note.fate === 'loose') p.mark = 'gone';
      else if (p.glass) p.mark = 'slab'; // the glass is out, and carries nothing
      else if (p.note.fate === 'lasting') p.mark = 'whole';
      else fabric.push(p);
    }
    // from the lowest up, so that what is under a piece has been settled before it
    fabric.sort((a, b) => a.bb.min.y - b.bb.min.y);

    // first the solid ground: what is marked as such, and a low broad solid lying on the ground or on
    // solid ground (a platform, a podium, steps, the next step on them, a floor laid on one)
    const walls: Piece[] = [];
    for (const p of fabric) {
      const { bb } = p, h = bb.max.y - bb.min.y, broad = Math.min(bb.max.x - bb.min.x, bb.max.z - bb.min.z) >= 2.5;
      if (p.note.fate === 'solid') { solid(p); continue; }
      if (bb.min.y < 0.3) {
        if (broad && bb.max.y <= 1.7) solid(p); else walls.push(p);
        continue;
      }
      // only what is broad passes solid ground on: a plank or a moulding lying on a platform is not a platform
      if (h > 1.7 || !broad) { walls.push(p); continue; }
      const g = ground(p);
      if (g.share >= 0.9 && g.mid && bb.min.y - g.base < 0.3) solid(p);
      else walls.push(p);
    }
    // then everything else
    for (const p of walls) {
      const { bb, note } = p, h = bb.max.y - bb.min.y, g = ground(p);
      if (g.share > 0) { p.base = g.base; p.split = g.split; }
      const foot = Math.max(0, bb.min.y - p.base), x = bb.max.x - bb.min.x, z = bb.max.z - bb.min.z;
      // a log, a plate or a rail lying level: long and narrow
      const timber = h < 0.6 && Math.min(x, z) < 0.7 && Math.max(x, z) > 1.5;
      const on = (q: Piece | null) => {
        if (q) { p.base = q.mark === 'mass' ? Math.min(q.bb.max.y, bb.min.y) : q.base; p.mark = 'fabric'; carry(p); }
        else p.mark = 'slab';
      };
      if (timber && foot > 0.6) on(note.roof ? null : laid(p));
      else if (!p.small && h < 0.6 && foot > 0.6) p.mark = 'slab'; // a floor that spanned a room has fallen in
      else if (foot <= RUIN_UPPER) { p.mark = 'fabric'; carry(p); }
      else if (note.roof === 'cover' || isBar(p.g) || loft(p)) p.mark = 'slab';
      else on(carrier(p));
    }
    // a tree on a roof terrace goes with the roof: what is lasting must stand on the ground or on solid ground
    const groups = new Map<number, Piece[]>();
    for (const p of pieces) if (p.note.fate === 'lasting') { const l = groups.get(p.note.group); if (l) l.push(p); else groups.set(p.note.group, [p]); }
    for (const list of groups.values()) {
      const lowest = list.reduce((a, b) => (b.bb.min.y < a.bb.min.y ? b : a));
      if (lowest.bb.min.y <= RUIN_UPPER || ground(lowest, 1).share > 0) continue;
      // or within the bounds of a solid that reaches up to it (a bush on the rim of a rock-cut court)
      const foot = lowest.bb.min.y, cx = (lowest.bb.min.x + lowest.bb.max.x) / 2, cz = (lowest.bb.min.z + lowest.bb.max.z) / 2;
      const by = (q: Piece) => q.mark === 'mass' && q.bb.min.y < foot && q.bb.max.y > foot - 1
        && cx > q.bb.min.x - 0.7 && cx < q.bb.max.x + 0.7 && cz > q.bb.min.z - 0.7 && cz < q.bb.max.z + 0.7;
      if (grid.get(Math.floor(cx / CELL) * 8192 + Math.floor(cz / CELL))?.some(by) || wide.some(by)) continue;
      for (const p of list) p.mark = 'gone';
    }

    /**
     * Whether a piece leans: a flight of stairs on its strings, a raking shore, a flying buttress. It
     * touches down at one end only, so where a stretch of wall stands tall the cut would keep its high
     * end and nothing under that. A leaning piece is kept no higher than the stumps are.
     */
    const leans = (p: Piece): boolean => {
      const { bb } = p, x = bb.max.x - bb.min.x, z = bb.max.z - bb.min.z, along = x > z ? 0 : 2, len = Math.max(x, z);
      if (bb.max.y - bb.min.y < 1.2 || len < 1.2) return false;
      const pos = p.g.attributes.position.array as Float32Array, lo = along ? bb.min.z : bb.min.x;
      let a = Infinity, c = -Infinity;
      for (let i = 0; i < pos.length; i += 3) {
        if (pos[i + 1] > bb.min.y + 0.12) continue;
        const t = pos[i + along] - lo;
        if (t < a) a = t;
        if (t > c) c = t;
      }
      // its foot is under less than half of its length, and all at one end
      if (!(c - a < 0.5 * len && (c < 0.55 * len || a > 0.45 * len))) return false;
      // and its other end is off the ground by a good part of its height: a facing of separate stones
      // whose lowest happens to lie at one end does not lean
      const low = c < 0.55 * len;
      let far = Infinity;
      for (let i = 0; i < pos.length; i += 3) {
        const t = pos[i + along] - lo;
        if ((low ? t > 0.7 * len : t < 0.3 * len) && pos[i + 1] < far) far = pos[i + 1];
      }
      return far - bb.min.y >= 0.4 * (bb.max.y - bb.min.y);
    };

    const bounds = new THREE.Box3();
    for (const p of pieces) bounds.union(p.bb);
    const out: RuinPiece[] = pieces.map((p) => {
      const c = p.g.attributes.color.array as Float32Array, { min, max } = p.bb, fabric = p.mark === 'fabric';
      const piece: RuinPiece = {
        state: p.mark, pos: p.g.attributes.position.array as Float32Array, rgb: [c[0], c[1], c[2]], hex: p.note.hex, glass: p.glass, roof: p.note.roof,
        x0: min.x, x1: max.x, y0: min.y, y1: max.y, z0: min.z, z1: max.z, base: p.base, leans: fabric && leans(p),
      };
      // A wall that runs down a slope or stands across a step has ground of more than one height under
      // it. Measured from the lowest, its uphill end would be cut off below the ground.
      if (p.split && !p.small && fabric) {
        const at = groundAt(p, 0.35), off = Math.max(0, Math.min(p.bb.min.y, p.base));
        piece.ground = coarse((x, z) => { const y = at(x, z); return y === -Infinity ? off : y; });
      }
      return piece;
    });
    const solidTop = coarse((x: number, z: number): number => {
      let top = -Infinity;
      const see = (q: Piece) => { if (q.mark === 'mass') top = Math.max(top, surface(q, x, z, 0)); };
      grid.get(Math.floor(x / CELL) * 8192 + Math.floor(z / CELL))?.forEach(see);
      wide.forEach(see);
      return top;
    });
    return { pieces: out, bounds, solidTop };
  }

  finish(): Built {
    const mats = getMaterials();
    const object = new THREE.Group();
    const bounds = new THREE.Box3();
    let triangles = 0;
    for (const kind of ['matte', 'glass'] as MatKind[]) {
      let list = this.buckets[kind];
      if (!list.length) continue;
      if (this.trim) {
        list = list.map((g, i) => {
          const t = this.trimmed(g);
          this._parts[kind][i].count = t.attributes.position.count;
          return t;
        });
      }
      const merged = mergeGeometries(list, false);
      for (const g of list) g.dispose();
      this.buckets[kind] = [];
      if (!merged) continue;
      if (kind === 'matte') {
        // soft contact shading: darken the lowest metre or two so buildings sit in the ground
        const pos = merged.attributes.position;
        const col = merged.attributes.color;
        for (let i = 0; i < pos.count; i++) {
          const f = contactShade(pos.getY(i));
          col.setXYZ(i, col.getX(i) * f, col.getY(i) * f, col.getZ(i) * f);
        }
      }
      merged.computeBoundingBox();
      merged.computeBoundingSphere();
      bounds.union(merged.boundingBox!);
      triangles += merged.attributes.position.count / 3;
      const mesh = new THREE.Mesh(merged, mats[kind]);
      mesh.userData.kind = kind;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      object.add(mesh);
    }
    if (this._lights.length) object.add(this.pools());
    let colliders = this._colliders;
    if (this._noCollide) colliders = [];
    else if (!colliders.length && !bounds.isEmpty()) {
      const c = bounds.getCenter(new THREE.Vector3());
      const s = bounds.getSize(new THREE.Vector3());
      colliders = [{ x: c.x, z: c.z, w: s.x, d: s.z, rotY: 0 }];
    }
    // where each piece lies in the merged mesh of its material
    const parts: Part[] = [];
    for (const kind of ['matte', 'glass'] as MatKind[]) {
      let start = 0;
      for (const p of this._parts[kind]) {
        p.start = start;
        start += p.count;
        parts.push(p);
      }
    }
    return { object, parts, bounds, colliders, decks: this._decks, cuts: this._cuts, triangles, hasCutaway: this._askedCutaway };
  }
}
