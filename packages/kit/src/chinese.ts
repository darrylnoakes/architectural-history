import * as THREE from 'three';
import { Builder, facingAngle, type Facing, type Opts } from './builder';
import { P, tint } from './palette';
import { IDENT, Tris, bargeBoard, frame, oniPlaque, GEGYO, prof, q, softEdge, tbar, tbox, tflat, topMatrix, tprism, tstrip, type Frame, type V, type V2 } from './tris';
import { mulberry32 } from './rng';

/**
 * Chinese roofs and details: the curved roof, eave skirts, bracket sets, lattice, moon gates, fire
 * gables, terraces, timber columns and tiled copings. They are methods of `Builder` like the rest
 * (`b.curvedRoof(...)`); this file only keeps them apart from the European primitives. Every one of
 * them builds its triangles by hand and adds them as one or two pieces, so they stay cheap.
 *
 * Shared vocabulary (see docs/BUILDING_GUIDE.md, "Chinese roofs and details"):
 *  - `sag`: how much the slope sinks below a straight line ("raise and fold"): 0 straight (Han),
 *    about 0.2 gentle (Tang), 0.35 to 0.5 steep at the top and flat at the eave (Ming and Qing).
 *  - `upturn`: how far the eave corners rise above the straight eave line, in metres (0 for Han).
 *  - `sweep`: how much of each eave the rise spreads over: 1 = the whole eave curves (Tang), 0.4 =
 *    only the outer fifths each side, steep at the tip (the Jiangnan "tender corner").
 *  - `flare`: how far the corners also reach out in plan, in metres (default half the upturn).
 */

// ------------------------------------------------------------------ the curved slope

/**
 * How much of the corner rise a point gets, from its distance `dc` (metres, along its row) from the
 * corner: 1 at the corner, falling to 0 at `len` from it. Measured in metres, so the two eaves that
 * meet at a corner curve alike however long each is.
 */
function cornerE(dc: number, len: number): number {
  if (dc >= len) return 0;
  return Math.pow(1 - Math.max(0, dc) / len, 2.2);
}

/** How much of the corner rise reaches a row at u: all of it at the eave (u0), none from `reach` up. */
function band(u: number, u0: number, reach: number): number {
  if (u <= u0) return 1;
  if (u >= reach) return 0;
  const k = (reach - u) / (reach - u0);
  return k * k;
}

interface SlopeCtx {
  h: number;
  t: number;
  sag: number;
  up: number;
  /** Length of eave over which the corner rise spreads, in metres. */
  sweep: number;
  reach: number;
  flare: number;
  u0: number;
  /** Below the wall line, let the slope ease off towards the eave (the long front slope of a nagare roof). */
  ease?: boolean;
  /** Fall of the eave from the wall line to its edge, in metres, in place of carrying the slope on. */
  drop?: number;
}

/** How a nagare roof's long front slope starts at the wall line and how much it flattens on the way out. */
const EASE = [0.78, 0.36];

/** Height of a slope's top surface at u, before any corner lift. */
function slopeY(X: SlopeCtx, u: number): number {
  if (X.ease && u < 0) return X.h * (1 - X.sag) * EASE[0] * (u - (EASE[1] / X.u0) * u * u) + X.t;
  if (X.drop !== undefined && u < 0) return (-X.drop * u) / X.u0 + X.t;
  return X.h * prof(u, X.sag) + X.t;
}

/** One row of a slope: its height parameter u, the middle of the row in plan, and how far it runs each way. */
interface Row {
  u: number;
  c: V2;
  hl: number;
  hr: number;
}

/**
 * One face of a curved roof, as a grid of rows (eave first) by columns. `n` is its outward normal
 * in plan, `tv` the direction along its rows, `tan` the slope of its corners (1 for a rectangle,
 * tan(π/N) for an N-gon); `lift` says which ends are corners that rise. Every point's height and
 * corner lift depend only on (u, s), so two faces meeting on a hip agree exactly and leave no gap.
 */
function slope(T: Tris, X: SlopeCtx, n: V2, tv: V2, tan: number, rows: Row[], cols: number, lift: [boolean, boolean], ext = 0): V[][] {
  const grid: V[][] = [];
  for (const r of rows) {
    const line: V[] = [];
    for (let j = 0; j <= cols; j++) {
      // columns gather towards the corners, where the eave curves most
      const s = Math.sin((((j / cols) * 2 - 1) * Math.PI) / 2);
      const half = s < 0 ? r.hl : r.hr;
      const along = s * half;
      const e = (s < 0 ? lift[0] : lift[1]) ? cornerE((1 - Math.abs(s)) * half, X.sweep) * band(r.u, X.u0, X.reach) : 0;
      const k = X.flare * e;
      const ox = n[0] + tv[0] * s * tan;
      const oz = n[1] + tv[1] * s * tan;
      line.push([
        r.c[0] + tv[0] * along + k * ox + n[0] * ext,
        slopeY(X, r.u) + X.up * e,
        r.c[1] + tv[1] * along + k * oz + n[1] * ext,
      ]);
    }
    grid.push(line);
  }
  for (let i = 0; i + 1 < grid.length; i++) {
    for (let j = 0; j < cols; j++) T.quad(grid[i][j], grid[i][j + 1], grid[i + 1][j + 1], grid[i + 1][j]);
  }
  return grid;
}

/** The eave board: a strip hanging `fh` below the first row of a slope grid. */
function fascia(T: Tris, line: V[], fh: number) {
  for (let j = 0; j + 1 < line.length; j++) {
    const a = line[j];
    const b = line[j + 1];
    T.quad(a, b, [b[0], b[1] - fh, b[2]], [a[0], a[1] - fh, a[2]]);
  }
}

/** The tip of a hip ridge carried on past the corner and up: the upswept corner horn. */
function horned(pts: V[], horn: number): V[] {
  if (horn <= 0 || pts.length < 2) return pts;
  const p = pts[pts.length - 1];
  const q = pts[pts.length - 2];
  const dx = p[0] - q[0];
  const dz = p[2] - q[2];
  const l = Math.hypot(dx, dz) || 1;
  return [...pts, [p[0] + (dx / l) * horn * 0.45, p[1] + horn, p[2] + (dz / l) * horn * 0.45]];
}

/** Ridge-end ornaments, as outlines in ridge heights: x outward from the ridge end, y up from the ridge foot. */
const RIDGE_ENDS: Record<'curl' | 'owl' | 'dragon' | 'shachi', V2[]> = {
  // shachi (Japanese castle keeps): a fish standing on its head, its body arched and its forked tail in the air
  shachi: [[-0.95, 0.9], [-0.9, 0.35], [-0.6, 0], [0.4, 0], [0.62, 0.7], [0.6, 1.4], [0.4, 2.1], [0.62, 2.7], [0.98, 3.05], [0.6, 3.2], [0.22, 2.95], [0.1, 3.5], [-0.2, 3.75], [-0.18, 3.2], [-0.05, 2.6], [-0.1, 2.0], [0, 1.5], [-0.35, 1.35], [-0.25, 1.05]],
  // Jiangnan: the ridge's end sweeps up into a horn
  curl: [[-1.1, 0], [0.3, 0], [0.75, 0.45], [1.1, 1.35], [1.15, 2.3], [0.85, 2.15], [0.55, 1.35], [0.15, 1.0], [-1.1, 1.0]],
  // chiwei, "owl's tail" (Tang to Song): a tall fin whose tip curls back over the ridge
  owl: [[-0.9, 0], [0.45, 0], [0.62, 1.2], [0.58, 2.4], [0.38, 3.2], [0.05, 3.6], [-0.3, 3.35], [-0.15, 2.95], [-0.45, 2.65], [-0.6, 1.9], [-0.9, 1.0]],
  // chiwen, "dragon mouth" (Ming and Qing): a block biting the ridge with a tail curled outward
  dragon: [[-1.0, 0], [0.5, 0], [0.5, 2.4], [0.9, 2.85], [0.6, 3.3], [0.15, 3.0], [-0.35, 3.1], [-0.8, 2.6], [-0.55, 2.1], [-1.0, 1.75], [-0.6, 1.35], [-1.0, 1.0]],
};

// ------------------------------------------------------------------ Japanese options of the roofs

/** One face of a roof, for what is laid on it or hung under it: where its rows lie and how far they run. */
interface Face {
  n: V2;
  tv: V2;
  tan: number;
  /** Distance of the row at u from the centre, along n. */
  dist: (u: number) => number;
  /** How far the row at u runs to the left (-1) or right (1). */
  half: (u: number, side: number) => number;
  /** For a point beyond the wall's end at `along`, the u at which the row's end reaches it (its hip). */
  hipU: (along: number) => number;
  lift: [boolean, boolean];
}

/** A point on a face, at `along` metres from its middle: the same formula as `slope`, so it lies on it. */
function facePoint(X: SlopeCtx, F: Face, along: number, u: number, dy: number): V {
  const half = Math.max(1e-6, F.half(u, Math.sign(along)));
  const s = Math.max(-1, Math.min(1, along / half));
  const e = (s < 0 ? F.lift[0] : F.lift[1]) ? cornerE((1 - Math.abs(s)) * half, X.sweep) * band(u, X.u0, X.reach) : 0;
  const k = X.flare * e;
  const c = F.dist(u);
  return [F.n[0] * c + F.tv[0] * along + k * (F.n[0] + F.tv[0] * s * F.tan), slopeY(X, u) + X.up * e + dy, F.n[1] * c + F.tv[1] * along + k * (F.n[1] + F.tv[1] * s * F.tan)];
}

/** Places for rafters or tile ribs along a face: evenly spaced, a half-space in from each end. */
function rowOf(len: number, spacing: number): number[] {
  const n = Math.max(1, Math.round(len / spacing));
  return Array.from({ length: n }, (_, i) => ((i + 0.5) / n - 0.5) * len);
}

/** Rafters under an eave, parallel to one another (the Japanese way), each stopping at the hip near a corner. */
function rafterRow(T: Tris, X: SlopeCtx, F: Face, len: number, spacing: number, fh: number, uIn: number, uOut: number, parts: number) {
  const w = 0.045, hgt = 0.11;
  for (const p of rowOf(len, spacing)) {
    const u1 = Math.min(uIn, F.hipU(Math.abs(p)));
    if (u1 - uOut < 0.02) continue;
    const pts: V[] = [];
    for (let i = 0; i <= parts; i++) pts.push(facePoint(X, F, p, u1 + ((uOut - u1) * i) / parts, -fh));
    const o = (v: V, side: number, drop: number): V => [v[0] + F.tv[0] * side * w, v[1] - drop, v[2] + F.tv[1] * side * w];
    for (let i = 0; i < parts; i++) {
      const a = pts[i], b = pts[i + 1];
      T.quad(o(a, -1, hgt), o(a, 1, hgt), o(b, 1, hgt), o(b, -1, hgt));
      for (const s of [1, -1]) T.quad(o(a, s, 0), o(b, s, 0), o(b, s, hgt), o(a, s, hgt));
    }
    const b = pts[parts];
    T.quad(o(b, -1, 0), o(b, 1, 0), o(b, 1, hgt), o(b, -1, hgt));
  }
}

/** Raised ribs running down a slope: the rows of round cover tiles of a temple or castle roof. */
function ribRow(T: Tris, X: SlopeCtx, F: Face, len: number, spacing: number, us: number[], uTop: (along: number) => number) {
  const w = 0.075, hgt = 0.075;
  for (const p of rowOf(len, spacing)) {
    const top = uTop(Math.abs(p));
    const rows = us.filter((u) => u < top - 0.02);
    if (!rows.length || top - rows[0] < 0.03) continue;
    rows.push(top);
    const pts = rows.map((u) => facePoint(X, F, p, u, 0));
    const o = (v: V, side: number, up: number): V => [v[0] + F.tv[0] * side * w, v[1] + up, v[2] + F.tv[1] * side * w];
    for (let i = 0; i + 1 < pts.length; i++) {
      for (const s of [1, -1]) T.quad(o(pts[i], s, 0), o(pts[i + 1], s, 0), o(pts[i + 1], 0, hgt), o(pts[i], 0, hgt));
    }
    T.tri(o(pts[0], -1, 0), o(pts[0], 1, 0), o(pts[0], 0, hgt));
  }
}

export type RoofForm = 'hip' | 'xieshan' | 'xuanshan' | 'yingshan' | 'pyramid';
export type RidgeEnd = 'none' | 'curl' | 'owl' | 'dragon' | 'oni' | 'shachi';

/** Options shared by the curved roof and the eave skirt (see the file comment). */
export interface CurveOpts {
  /** How much the slope sinks below straight: 0 (Han) to about 0.5 (late Qing). */
  sag?: number;
  /** Rise of the eave corners in metres. 0 for Han; 0.3 to 0.5 Tang; 0.8 to 1.6 Jiangnan from the Song. */
  upturn?: number;
  /** How much of each eave the rise spreads over, 0.1 to 1 (default 0.6). */
  sweep?: number;
  /** How far up the slope the corner lift reaches, as a fraction of the rise (default 0.15; 0.4 for Tang). */
  reach?: number;
  /** How far the corners reach out in plan, in metres (default half the upturn). */
  flare?: number;
  /** Covering thickness (default 0.18). */
  thick?: number;
  /** Rows along each slope (default 4). */
  segs?: number;
  /** Colour of the ridges (default the roof colour). */
  ridgeColor?: number;
  /** Tiled ridges on the hips (default true, except a flush gable). */
  hips?: boolean;
  /** Height of the horn the hip ridges end in at each upswept corner (default 0.4 × upturn). */
  horn?: number;
  // --- for Japanese roofs (see docs/BUILDING_GUIDE.md, "Japanese roofs and details")
  /** Bulge the slope slightly outward instead of sagging (mukuri): 0.05 to 0.2, in place of `sag`. */
  mukuri?: number;
  /**
   * A thick covering of bark or shingle with a rounded edge this deep (0.15 to 0.4 m) in place of
   * the thin tile edge. Sets `thick` too unless that is given.
   */
  edge?: number;
  /** Colour of that edge (default the roof colour, a little lighter: the cut ends of the bark). */
  edgeColor?: number;
  /** Colour of a boarded underside to the eaves, in timber or plaster (none: the tiles' underside shows). */
  soffit?: number;
  /** Rafters under the eaves this far apart (0.4 to 0.9 m); about 8 triangles each. Needs `soffit`, whose colour they take. */
  rafters?: number;
  /** Raised ribs down the slopes this far apart (0.5 to 0.9 m): the round cover tiles of a temple or castle roof. About 16 triangles each. */
  ribs?: number;
  /** Colour of the ribs (default the roof colour, a little lighter). */
  ribColor?: number;
}

export interface CurvedRoofOpts extends Opts, CurveOpts {
  /**
   * 'hip' (wudian), 'xieshan' (hip-and-gable, the default), 'xuanshan' (gable with overhanging
   * ends), 'yingshan' (flush gable: the ends are walls), 'pyramid' (cuanjian, see `sides`).
   */
  form?: RoofForm;
  /** Direction of the main ridge (default along the longer side). */
  ridge?: 'x' | 'z';
  /** Eave overhang beyond the wall line, horizontally (default 1.0; Tang 2 to 3). */
  overhang?: number;
  /** Overhang of the roof past the gable at the ends ('xuanshan', 'xieshan'; default 0.45). */
  verge?: number;
  /** 'xieshan': the fraction of the rise at which the hipped skirt gives way to the gable (default 0.42). */
  gableAt?: number;
  /** 'hip': length of the main ridge (default: the hips all have the pitch of the long slopes). */
  ridgeLen?: number;
  /** Main ridge height and width (defaults 0.42 and 0.3). */
  ridgeH?: number;
  ridgeW?: number;
  /** Ornaments at the ends of the main ridge (default 'curl'). Japan: 'oni' (end tiles, on the hips too) or 'shachi' (the fish of a castle keep). */
  ridgeEnds?: RidgeEnd;
  /** Colour of the gable triangles of 'xieshan' and 'xuanshan', and the gable walls of 'yingshan' (default the roof colour). */
  wall?: number;
  /** Thickness of the 'yingshan' gable walls (default 0.36). */
  gableT?: number;
  /** 'pyramid': number of sides, 4 (over w × d) or 5 to 12 (regular, w across the flats). */
  sides?: number;
  /** 'pyramid': height of the finial (default 0.15 × w, at least 0.5; 0 for none). */
  finial?: number;
  // --- for Japanese roofs
  /** Colour of bargeboards (hafu) under the verges of a gable ('xieshan', 'xuanshan'); none if not given. */
  barge?: number;
  /** Height of the bargeboards (default 0.3). */
  bargeH?: number;
  /** A carved pendant (gegyo) at the peak of the bargeboards (default true with `barge`). */
  gegyo?: boolean;
  /** Colour of a lattice of square timbers over the gable triangle (kitsune-goshi), 'xieshan' and 'xuanshan'. */
  gableGrid?: number;
  /**
   * How far the eave edge falls below the wall line, in metres, instead of following the slope down:
   * deep Japanese eaves lie flatter than the roof above them (default: about 0.8 of the slope's foot).
   */
  drop?: number;
  /** 'xuanshan': carry the front (+Z) slope this much further out than `overhang`, easing off as it goes (the nagare shrine roof). */
  front?: number;
  /** Section of the main ridge: 'plain' (a box, the default) or 'noshi' (stacked flat tiles under a round cap). */
  ridgeForm?: 'plain' | 'noshi';
  /** Colour of the ridge-end ornaments (default the ridge colour): gold for the fish of a great keep. */
  ridgeEndColor?: number;
}

export interface SkirtOpts extends Opts, CurveOpts {
  /** Number of sides of a regular core (w across the flats); default 4: a w × d rectangle. */
  sides?: number;
  /** Rectangle only: build these sides and no others (default all four). Corners between two chosen sides are mitred and rise. */
  only?: ('+z' | '-z' | '+x' | '-x')[];
}

export interface BracketOpts extends Opts {
  /** Number of sides of a regular ring (w across the flats); default 4: a w × d rectangle. */
  sides?: number;
  /** Rectangle only: these sides only (default all four). */
  only?: ('+z' | '-z' | '+x' | '-x')[];
  /** 1 to 3 tiers of projecting arms (default 2). */
  tiers?: number;
  /** Width of the bearing block, which scales the whole set (default 0.3; Tang 0.5 to 0.6, Qing 0.2 to 0.25). */
  size?: number;
  /** Target distance between sets; each side is divided evenly, corner to corner (default 5 × size). */
  spacing?: number;
  /**
   * Rectangle only: the column lines (as from `bays`) along X for the front and back, and along Z
   * for the sides. A set then stands on every column ("column-head sets") with `perBay` more spaced
   * evenly in each bay ("intercolumnar sets"), instead of following `spacing`.
   */
  xs?: number[];
  zs?: number[];
  /** Intercolumnar sets in each bay when `xs`/`zs` are given (default 1). */
  perBay?: number;
  /** How far the top tier reaches out from the line (default size × (0.5 + 0.7 × tiers)). */
  projection?: number;
  /** A flat plate under the sets (default true). */
  plate?: boolean;
  /** The outer beam the top tier carries, which the eave rests on (default true). */
  beam?: boolean;
  /** Diagonal sets at the corners where two chosen sides meet (default true). */
  corners?: boolean;
  /** Scale the band to this total height. */
  height?: number;
}

export interface LatticeOpts extends Opts {
  facing?: Facing;
  /** 'grid' (square), 'diamond', 'bars' (upright bars, the Tang window), 'ice' (cracked ice). Default 'grid'. */
  pattern?: 'grid' | 'diamond' | 'bars' | 'ice';
  /** Openings across and up the lattice (default from the size, about 0.17 m each). */
  cells?: [number, number];
  /** What fills the openings: `P.paperWindow` (default), `P.shellWindow`, `P.windowDark` for a dark void, or null to see through. */
  backing?: number | null;
  /** 'rect' (w × h, the default) or 'circle' (w across; h is ignored). */
  shape?: 'rect' | 'circle';
  /** Width of the frame (default 0.07). */
  border?: number;
  /** Width of the lattice bars (default 0.025; 0.045 for 'bars'). */
  bar?: number;
  /** The fraction of the height that is solid boarding below a waist rail: about 0.35 for a door leaf (default 0). */
  lower?: number;
  /** Bars and frame drawn as flat strips without their edges: a third of the triangles, for houses repeated all over a town. */
  flat?: boolean;
  /** Seed of the 'ice' pattern (default 1): leaves with the same seed match. */
  seed?: number;
  /**
   * Settings for the Japanese kinds, which anything given explicitly overrides: 'shoji' (a wide grid
   * of thin bars on white paper), 'koshi' (the fine upright lattice of a town-house front, dark
   * behind: give `backing: null` to see through it, `P.shojiPaper` for paper) and 'mushiko' (the thick
   * plastered bars of a low upper storey's slot window, in the wall's colour).
   */
  preset?: 'shoji' | 'koshi' | 'mushiko';
}

/** The settings behind each `LatticeOpts.preset`, for a window or leaf w × h. */
function latticePreset(name: 'shoji' | 'koshi' | 'mushiko', w: number, h: number): LatticeOpts {
  if (name === 'shoji') return { pattern: 'grid', backing: P.shojiPaper, border: 0.05, bar: 0.018, cells: [Math.max(2, Math.round(w / 0.3)), Math.max(2, Math.round(h / 0.26))] };
  if (name === 'koshi') return { pattern: 'bars', backing: P.windowDark, border: 0.06, bar: 0.04, cells: [Math.max(3, Math.round(w / 0.095)), 1] };
  return { pattern: 'bars', backing: P.windowDark, border: 0.07, bar: 0.085, cells: [Math.max(2, Math.round(w / 0.2)), 1] };
}

export interface MoonGateOpts extends Opts {
  facing?: Facing;
  /** 'round' (default), 'octagon' or 'vase'. */
  shape?: 'round' | 'octagon' | 'vase';
  /** Width of the opening (default 0.75 × h, at most 2.4). */
  open?: number;
  /** Height of the opening: 'vase' only (default 1.25 × open). */
  openH?: number;
  /**
   * Height of the bottom of the opening above the ground. Below 0 the opening is cut off flat by the
   * ground, leaving a threshold: the default, -0.06 × open for 'round' (a threshold about half the
   * opening wide), 0 for the others.
   */
  sill?: number;
  /** Colour of a stone or brick surround to the opening (none if not given). */
  surround?: number;
  /** Width of the surround (default 0.14). */
  surroundW?: number;
  /** Colour of a tiled coping along the top (none if not given). */
  coping?: number;
}

export interface CopingOpts extends Opts {
  /** Colour of the ridge along the top (default the coping colour). */
  ridge?: number;
  /** How far the cap overhangs the wall each side (default 0.12) and how high it rises (default 0.16). */
  overhang?: number;
  rise?: number;
  /** Small upturned ends to the ridge (default true). */
  curl?: boolean;
}

export interface StepGableOpts extends Opts {
  facing?: Facing;
  /** 'horse' (stepped "horse-head" wall, default) or 'guanyin' (the curved "Guanyin's hood"). */
  form?: 'horse' | 'guanyin';
  /** 'horse': number of levels, odd: 3 (default) or 5. */
  steps?: number;
  /** How far the wall stands above the roof behind it (default 0.75 horse, 1.1 guanyin). */
  rise?: number;
  /** Sag of the roof it covers, so it clears it (default 0.3). */
  sag?: number;
  /** Wall thickness (default 0.36). */
  t?: number;
  /** How far the wall runs on past the front and back walls, to close the ends of the eaves (default 0.45). */
  extend?: number;
  /** Colour of the tiled copings (default `P.greyTile`). */
  coping?: number;
}

export interface TerraceOpts extends Opts {
  /** 'plain' (a box with a paved top) or 'sumeru' (the moulded base with a waist). Default 'plain'. */
  profile?: 'plain' | 'sumeru';
  /** Colour of the paving on top (default `color`). */
  top?: number;
  /** Flights of steps down from these sides, centred (or `{ side, w, at }` with an offset along the side). */
  stairs?: (Facing | { side: '+z' | '-z' | '+x' | '-x'; w?: number; at?: number })[];
  /** Width of the flights (default the smaller of 3 m and 40% of the side). */
  stairW?: number;
  /** Colour of the steps (default `color`). */
  stairColor?: number;
  /** Colour of a balustrade round the edge, open at the stairs (none if not given). */
  balustrade?: number;
  /** Balustrade height (default 0.85). */
  railH?: number;
}

export interface PillarOpts extends Opts {
  /** Colour of the stone base under each column (default `P.jinshanGranite`; null for none). */
  base?: number | null;
  /** Height of the drum base (default 0.22). */
  baseH?: number;
  /** 'all' columns of the grid (default) or the 'perimeter' only. */
  only?: 'all' | 'perimeter';
  /** Facets of each column (default 8). */
  segs?: number;
}

declare module './builder' {
  interface Builder {
    /**
     * The Chinese roof over a w (X) × d (Z) rectangle at the wall line, rising h from `at` (the top of
     * the columns or walls, where the eave purlin sits) to the ridge. The slopes sag (`sag`), the eaves
     * overhang (`overhang`) and turn up at the corners (`upturn`, `sweep`, `flare`); `form` picks
     * hip, hip-and-gable (default), overhanging gable, flush gable or pyramid. One piece for the
     * covering, one for the ridges and ornaments (`ridgeColor`), one for the gables (`wall`).
     * About 450 to 700 triangles with the default `segs`.
     */
    curvedRoof(w: number, d: number, h: number, color: number, o?: CurvedRoofOpts): this;
    /**
     * A pent roof projecting `depth` from the faces of a core and falling h: the eaves of each pagoda
     * storey, the lower eave of a double-eaved hall, a veranda, a canal-side arcade. The core is a w × d
     * rectangle (choose sides with `only`) or a regular polygon (`sides`, w across the flats). `at` is
     * the centre of the core at the height of the skirt's eave edge; it meets the core h higher.
     * Curves as `curvedRoof`. About 50 to 90 triangles per side.
     */
    eaveSkirt(w: number, d: number, depth: number, h: number, color: number, o?: SkirtOpts): this;
    /**
     * Bracket sets (dougong) standing on a w × d rectangle (or a ring of `sides`) of beams, each set
     * projecting outward from the line: a bearing block, `tiers` of crossed arms stepping out, and a
     * beam along the top for the eave. `at` is the centre at the foot of the band. Choose sides with
     * `only`. One piece; each set costs 30 to 70 triangles. Total height: `bracketBandHeight(o)`.
     */
    bracketBand(w: number, d: number, color: number, o?: BracketOpts): this;
    /**
     * A lattice window or door leaf w × h on a wall surface (`at` is the bottom centre on the
     * surface, `facing` the way it faces): a frame in `color`, a pattern of bars, and a backing of
     * paper, shell, a dark void or nothing. Backings of `P.paperWindow`, `P.shellWindow` and
     * `P.windowDark` are panes: some are lit at night. `lower` gives a door leaf its boarded lower part.
     */
    lattice(w: number, h: number, color: number, o?: LatticeOpts): this;
    /**
     * A garden wall w long, h high and t thick with a round (or octagonal, or vase-shaped) opening
     * through it, standing on `at` and facing `facing`. `surround` frames the opening, `coping` caps
     * the wall with tiles.
     */
    moonGate(w: number, h: number, t: number, color: number, o?: MoonGateOpts): this;
    /**
     * The fire-break gable wall of a Jiangnan house, rising above the roof it ends: stepped
     * "horse-head" levels with a tiled coping and an upturned end on each, or the curved "Guanyin's
     * hood". d is the depth of the house it closes (front wall to back wall), eaveH and ridgeH the
     * heights of its eaves and ridge above `at`. The wall's face looks along `facing`.
     */
    stepGable(d: number, eaveH: number, ridgeH: number, color: number, o?: StepGableOpts): this;
    /**
     * A platform w × d, h high, standing on the ground at `at`: plain, or the moulded "Sumeru" base;
     * flights of steps on chosen sides; a balustrade round the edge. The top is walkable.
     */
    terrace(w: number, d: number, h: number, color: number, o?: TerraceOpts): this;
    /**
     * Round timber columns of radius r and height h on drum-shaped stone bases, one at every crossing
     * of the column lines `xs` and `zs` (see `bays`), or only round the edge. `at` is the floor
     * level at the centre.
     */
    pillars(xs: number[], zs: number[], r: number, h: number, color: number, o?: PillarOpts): this;
    /**
     * A tiled cap along the top of a wall `len` long (along X) and `w` thick: two small slopes and a
     * ridge with turned-up ends. `at` is the middle of the wall top.
     */
    coping(len: number, w: number, color: number, o?: CopingOpts): this;
  }
}

/**
 * Column lines for bays of the given widths, centred on 0: `bays([3.6, 4.4, 3.6])` gives
 * [-5.8, -2.2, 2.2, 5.8]. Use them for `pillars`, and for the doors and walls between.
 */
export function bays(widths: number[]): number[] {
  const total = widths.reduce((a, b) => a + b, 0);
  const out = [-total / 2];
  for (const w of widths) out.push(out[out.length - 1] + w);
  return out;
}

/**
 * How high the top of a `curvedRoof` stands above the roof's `at`, at a distance `z` from the ridge
 * line, for a roof with half-span `d / 2` and rise h (give it the same options as the roof): for
 * setting a dormer gable, a smoke vent or a chimney on a slope, or a post or a beam under an eave (take
 * off the covering's depth: `edge`, or about 0.22 for tile). Beyond `d / 2` it follows the eave; on
 * a roof with `front`, a positive z is the front. Ignores corner lift.
 */
export function curvedRoofHeight(d: number, h: number, z: number, o?: CurvedRoofOpts): number {
  const c = d / 2;
  const front = z > 0 ? (o?.front ?? 0) : 0;
  return slopeY(
    {
      h,
      t: o?.thick ?? o?.edge ?? 0.18,
      sag: o?.mukuri ? -Math.min(0.4, o.mukuri) : Math.min(0.9, Math.max(0, o?.sag ?? 0.35)),
      up: 0,
      sweep: 1,
      reach: 0,
      flare: 0,
      u0: -((o?.overhang ?? 1) + front) / c,
      ease: front > 0,
      drop: o?.drop,
    },
    1 - Math.abs(z) / c,
  );
}

/** The height of a bracket band built with these options (see `Builder.bracketBand`). */
export function bracketBandHeight(o?: BracketOpts): number {
  if (o?.height) return o.height;
  const s = o?.size ?? 0.3;
  const k = Math.min(3, Math.max(1, Math.round(o?.tiers ?? 2)));
  return s * ((o?.plate ?? true ? 0.28 : 0) + 0.45 + (k - 1) * 0.5 + 0.42 + (o?.beam ?? true ? 0.4 : 0));
}

const SIDE_ORDER = ['+z', '+x', '-z', '-x'] as const;


// ------------------------------------------------------------------ curvedRoof

function curvedRoof(this: Builder, w: number, d: number, h: number, color: number, o?: CurvedRoofOpts): Builder {
  const form = o?.form ?? 'xieshan';
  const alongZ = (o?.ridge ?? (d > w ? 'z' : 'x')) === 'z';
  const L = alongZ ? d : w;
  const S = alongZ ? w : d;
  const a = L / 2;
  const c = S / 2;
  const ov = o?.overhang ?? 1.0;
  const up = o?.upturn ?? 0;
  const edge = o?.edge;
  const t = o?.thick ?? edge ?? 0.18;
  const lean = this.lean; // (see `Builder.lean`)
  const segs = Math.max(2, Math.round(o?.segs ?? (lean ? 3 : 4)));
  const rH = o?.ridgeH ?? 0.42;
  const rW = o?.ridgeW ?? 0.3;
  const ridgeColor = o?.ridgeColor ?? color;
  const wallColor = o?.wall ?? color;
  const hips = o?.hips ?? form !== 'yingshan';
  const horn = up > 0 ? (o?.horn ?? up * 0.4) : 0;
  const sides = form === 'pyramid' ? Math.max(4, Math.round(o?.sides ?? 4)) : 4;
  const X: SlopeCtx = {
    h,
    t,
    sag: o?.mukuri ? -Math.min(0.4, o.mukuri) : Math.min(0.9, Math.max(0, o?.sag ?? 0.35)),
    up,
    sweep: Math.min(1, Math.max(0.05, o?.sweep ?? 0.6)) * (form === 'pyramid' && sides > 4 ? (w / 2 + ov) * Math.tan(Math.PI / sides) : Math.min(a, c) + ov),
    reach: o?.reach ?? 0.15,
    flare: o?.flare ?? up * 0.5,
    u0: 0,
    drop: o?.drop,
  };
  const fh = edge ?? t * 0.9 + 0.06; // depth of the eave board
  // where no corner rises, a row is one straight line, and an eave with its own fall is one plane
  const flat = this.trim && up === 0;
  const eaves = flat && o?.drop !== undefined ? 1 : 2;
  /** Points of a hip line for its ridge: every row at and below the wall line, every other one above. */
  const hipDrop = 0.06 + (X.sag * h) / (segs * segs); // the ridge skips rows, so bed it deeper into the sagging slope
  const thin = (pts: V[], us: number[]) => pts.filter((_, i) => us[i] <= 1e-6 || i === pts.length - 1 || (i - us.findIndex((u) => u > 1e-6)) % 2 === 1);
  const roof = new Tris();
  const ridges = new Tris();
  const gables = new Tris();
  // Japanese options: soft edges, boarded eaves with rafters, tile ribs, bargeboards, gable lattice
  const edges = new Tris();
  const soffits = new Tris();
  const ribs = new Tris();
  const barges = new Tris();
  const ends2 = new Tris();
  const landed = edge !== undefined || o?.soffit !== undefined || o?.barge !== undefined;
  const oni = o?.ridgeEnds === 'oni' || o?.ridgeEnds === 'shachi';
  const onEave = (line: V[], n: V2, tv: V2) => {
    if (edge === undefined) fascia(roof, line, fh);
    else softEdge(edges, line, n, edge, [[-tv[0], -tv[1]], tv]);
  };
  /** The board under the eave rows (u <= 0) of a slope's grid. */
  const under = (g: V[][], rows: number) => {
    if (o?.soffit === undefined) return;
    for (let i = 0; i < rows; i++) for (let j = 0; j + 1 < g[i].length; j++) {
      const f = (v: V): V => [v[0], v[1] - fh, v[2]];
      soffits.quad(f(g[i][j]), f(g[i][j + 1]), f(g[i + 1][j + 1]), f(g[i + 1][j]));
    }
  };
  /** Everything at a gable's verge: its edge, the boarded strip under it, the bargeboard and its pendant. `line` runs eave to ridge. */
  const verges = (line: V[], side: number, xWall: number, n: V2, fromEave: boolean) => {
    if (edge !== undefined) softEdge(edges, line, [side, 0], edge, [fromEave ? n : null, null]);
    if (o?.soffit !== undefined) {
      for (let i = 0; i + 1 < line.length; i++) {
        const a = line[i], b = line[i + 1];
        soffits.quad([a[0], a[1] - fh, a[2]], [b[0], b[1] - fh, b[2]], [side * xWall, b[1] - fh, b[2]], [side * xWall, a[1] - fh, a[2]]);
      }
    }
    if (o?.barge !== undefined) {
      const bh = o.bargeH ?? 0.3;
      const inset = edge !== undefined ? 0.1 : 0.04;
      bargeBoard(barges, line, side, inset, fh - 0.02, bh);
      const top = line[line.length - 1];
      if ((o.gegyo ?? true) && n[1] > 0) {
        const k = bh * 0.8;
        tprism(barges, (u, v, ww) => [side * ww, v, u], GEGYO.map(([u, v]) => [u * k, top[1] - fh - bh * 0.45 + v * k] as V2), Math.abs(top[0]) - inset - 0.03, Math.abs(top[0]) - inset + 0.07);
      }
    }
  };
  /** The lattice over a gable triangle: `wallX` its plane, zg its half-width at height u0. */
  const grid = (side: number, wallX: number, ub: number) => {
    if (o?.gableGrid === undefined) return;
    const zg = c * (1 - ub);
    const yb = h * prof(ub, X.sag);
    const yAt = (z: number) => h * prof(1 - Math.abs(z) / c, X.sag);
    const f: Frame = (x, y, z) => [side * (wallX + z), y, x];
    const nV = Math.max(2, Math.round((zg * 2) / 0.32));
    for (let i = 1; i < nV; i++) {
      const z = -zg + (i * 2 * zg) / nV;
      if (this.trim) barges.quad(f(z - 0.03, yb, 0.05), f(z + 0.03, yb, 0.05), f(z + 0.03, yAt(z), 0.05), f(z - 0.03, yAt(z), 0.05));
      else tbar(barges, f, z, yb, z, yAt(z), 0.06, 0, 0.05);
    }
    const nH = Math.max(1, Math.floor((h - yb) / 0.36));
    for (let j = 1; j <= nH; j++) {
      const y = yb + (j * (h - yb)) / (nH + 1);
      let z = zg;
      while (z > 0 && yAt(z) < y) z -= 0.02;
      if (this.trim) barges.quad(f(-z, y - 0.025, 0.04), f(z, y - 0.025, 0.04), f(z, y + 0.025, 0.04), f(-z, y + 0.025, 0.04));
      else tbar(barges, f, -z, y, z, y, 0.05, 0, 0.04);
    }
  };
  const rowsU = (u0: number, top = 1) => {
    const us = u0 < 0 ? (eaves === 1 || (lean && up < 0.3) ? [u0] : [u0, u0 * 0.5]) : [];
    for (let i = 0; i <= segs; i++) us.push((i / segs) * top);
    return us;
  };
  const yRidge = h + t; // top of the covering at the ridge
  const sink = Math.min(0.3, rW * 0.5 * ((h * (1 + X.sag)) / c) + 0.02);
  let ridgeEnd = 0; // half-length of the main ridge, 0 for none
  let finial = 0;

  this.group({ at: o?.at, rotY: (o?.rotY ?? 0) + (alongZ ? Math.PI / 2 : 0), rot: o?.rot }, () => {
    if (form === 'pyramid' && sides > 4) {
      // a regular polygon: w across the flats at the wall line
      const N = sides;
      const Rw = w / 2;
      const tan = Math.tan(Math.PI / N);
      X.u0 = -ov / Rw;
      const us = rowsU(X.u0);
      const cols = Math.max(2, segs - 1);
      for (let i = 0; i < N; i++) {
        const phi = (i / N) * Math.PI * 2;
        const n: V2 = [Math.sin(phi), Math.cos(phi)];
        const tv: V2 = [Math.cos(phi), -Math.sin(phi)];
        const rows = us.map((u) => {
          const rho = Rw * (1 - u);
          return { u, c: [n[0] * rho, n[1] * rho] as V2, hl: rho * tan, hr: rho * tan };
        });
        const g = slope(roof, X, n, tv, tan, rows, cols, [true, true]);
        if (edge === undefined) fascia(roof, g[0], fh);
        else softEdge(edges, g[0], n, edge, [[-tv[0] * tan, -tv[1] * tan], [tv[0] * tan, tv[1] * tan]]);
        under(g, 2);
        if (hips) tstrip(ridges, horned(thin(g.map((r) => r[cols]), us).reverse(), horn), rW * 0.7, rH * 0.55, hipDrop);
      }
      finial = o?.finial ?? Math.max(0.5, w * 0.15);
    } else {
      const pyramid = form === 'pyramid';
      const gableForm = form === 'xuanshan' || form === 'yingshan';
      X.u0 = -ov / c;
      // the end slopes: their run e (from the end wall in to the end of the ridge)
      const r = pyramid ? 0 : form === 'hip' && o?.ridgeLen !== undefined ? Math.min(a, o.ridgeLen / 2) : Math.max(0, a - c);
      const e = Math.max(1e-3, a - r);
      const verge = form === 'yingshan' ? 0 : o?.verge ?? 0.45;
      const ug = form === 'xieshan' ? Math.min(0.85, Math.max(0.15, o?.gableAt ?? 0.42)) : 1;
      const xg = a - ug * e; // xieshan: where the gable stands
      const colsLong = flat || (lean && up === 0) ? 1 : lean ? (up < 0.3 ? 3 : 6) : Math.max(4, segs * 2 + 1);
      const colsUp = flat || lean ? 1 : 4; // (the upper slope of a xieshan roof, whose ends do not rise)
      const colsEnd = flat ? 1 : Math.max(3, segs + 1);

      if (gableForm) {
        // two slopes running the full length; the ends do not rise unless asked
        const xe = a + verge;
        for (const side of [1, -1]) {
          const long = side === 1 && (o?.front ?? 0) > 0;
          X.u0 = long ? -(ov + (o?.front ?? 0)) / c : -ov / c;
          X.ease = long;
          const us = long ? [X.u0, X.u0 * 0.75, X.u0 * 0.5, X.u0 * 0.25, ...rowsU(0)] : rowsU(X.u0);
          const n: V2 = [0, side];
          const tv: V2 = [side, 0];
          const rows = us.map((u) => ({ u, c: [0, side * c * (1 - u)] as V2, hl: xe, hr: xe }));
          const g = slope(roof, X, n, tv, 1, rows, colsLong, [true, true]);
          onEave(g[0], n, tv);
          const F: Face = { n, tv, tan: 1, dist: (u) => c * (1 - u), half: () => xe, hipU: () => 1, lift: [true, true] };
          under(g, long ? 4 : eaves);
          if (o?.soffit !== undefined && o.rafters) rafterRow(soffits, X, F, xe * 2 - 0.3, o.rafters, fh, 0, X.u0 * 0.94, long ? 4 : up > 0 ? 2 : 1);
          if (o?.ribs) ribRow(ribs, X, F, xe * 2 - rW, o.ribs, us, () => 0.97);
          for (const j of form === 'yingshan' ? [] : [0, colsLong]) verges(g.map((row) => row[j]), Math.sign(g[0][j][0]), a - 0.06, n, true);
          for (const j of form === 'yingshan' ? [] : [0, colsLong]) {
            // the verge board, and (xuanshan) a tiled ridge down the verge
            const line = g.map((row) => row[j]);
            for (let i = 0; i + 1 < line.length && edge === undefined; i++) {
              const p0 = line[i], p1 = line[i + 1];
              roof.quad(p0, p1, [p1[0], p1[1] - fh, p1[2]], [p0[0], p0[1] - fh, p0[2]]);
            }
            if (hips) {
              const inset = Math.sign(line[0][0]) * rW * 0.4;
              const down = line.slice(1).map((p) => [p[0] - inset, p[1], p[2]] as V).reverse();
              tstrip(ridges, down, rW * 0.7, rH * 0.5, 0.06);
              if (oni) oniPlaque(ends2, down[down.length - 1], 0, side, rH * 0.6);
            }
          }
        }
        ridgeEnd = xe;
        // the ends: a gable infill under an overhanging roof, or a flush gable wall rising through it
        const lip = form === 'yingshan' ? t + 0.08 : 0;
        const curve: V2[] = [];
        for (const u of rowsU(0)) curve.push([c * (1 - u), h * prof(u, X.sag) + lip]);
        for (const u of rowsU(0).reverse().slice(1)) curve.push([-c * (1 - u), h * prof(u, X.sag) + lip]);
        const zE = c + 0.12;
        const prof2: V2[] = form === 'yingshan' ? [[-zE, 0], [zE, 0], [zE, lip], ...curve, [-zE, lip]] : curve;
        const gt = form === 'yingshan' ? o?.gableT ?? 0.36 : 0.12;
        const xo = form === 'yingshan' ? a : a - 0.06;
        for (const side of [1, -1]) {
          if (form === 'yingshan') tprism(gables, (u, v, ww) => [side * ww, v, u], prof2, xo - gt, xo);
          else {
            tflat(gables, (u, v, ww) => [side * ww, v, u], prof2, xo);
            grid(side, xo, 0);
          }
        }
      } else {
        const us = rowsU(X.u0, 1).filter((u) => u < ug - 1e-6);
        us.push(ug);
        // the long slopes: hipped up to ug, then (xieshan) running out over the gable to the verge
        for (const side of [1, -1]) {
          const n: V2 = [0, side];
          const tv: V2 = [side, 0];
          const lower = us.map((u) => ({ u, c: [0, side * c * (1 - u)] as V2, hl: a - u * e, hr: a - u * e }));
          const g = slope(roof, X, n, tv, 1, lower, colsLong, [true, true]);
          onEave(g[0], n, tv);
          const F: Face = { n, tv, tan: 1, dist: (u) => c * (1 - u), half: (u) => (form === 'xieshan' && u > ug ? xg + verge : a - u * e), hipU: (p) => (a - p) / e, lift: [true, true] };
          under(g, eaves);
          if (o?.soffit !== undefined && o.rafters) rafterRow(soffits, X, F, (a - X.u0 * e) * 2, o.rafters, fh, 0, X.u0 * 0.94, up > 0 ? 2 : 1);
          if (o?.ribs) ribRow(ribs, X, F, (a - X.u0 * e) * 2, o.ribs, rowsU(X.u0), (p) => (form === 'xieshan' && p <= xg + verge - rW * 1.4 ? 0.97 : Math.min(0.97, (a - p) / e)));
          if (form === 'xieshan') {
            const upper = [ug, ...rowsU(0).filter((u) => u > ug + 1e-6)].map((u) => ({ u, c: [0, side * c * (1 - u)] as V2, hl: xg + verge, hr: xg + verge }));
            const gu = slope(roof, X, n, tv, 1, upper, colsUp, [false, false]);
            // Japanese verges come right down to the hips: fill the corner between the upper slope and the hip
            const uh = landed ? Math.max(0, ug - verge / e) : ug;
            const FU: Face = { n, tv, tan: 1, dist: (u) => c * (1 - u), half: () => xg + verge, hipU: () => 1, lift: [false, false] };
            if (landed) {
              const at = (p: number, u: number, dy = 0) => facePoint(X, FU, p, u, dy);
              for (const k of [1, -1]) {
                roof.tri(at(k * (a - ug * e), ug), at(k * (xg + verge), ug), at(k * (xg + verge), uh));
                roof.tri(at(k * (xg - 0.3), ug, -0.02), at(k * (xg + verge - 0.03), ug, -0.02), at(k * (xg + verge - 0.03), Math.max(0, uh - 0.05), -0.02));
              }
              // a strip behind the joint of the two parts, whose columns do not match
              roof.quad(at(-xg, ug - 0.05, -0.02), at(xg, ug - 0.05, -0.02), at(xg, ug + 0.05, -0.02), at(-xg, ug + 0.05, -0.02));
            }
            for (const j of [0, colsUp]) {
              const line = gu.map((row) => row[j]);
              if (landed) line.unshift(facePoint(X, FU, (j === 0 ? -1 : 1) * (xg + verge), uh, 0));
              verges(line, Math.sign(line[0][0]), xg, n, false);
              for (let i = 0; i + 1 < line.length && edge === undefined; i++) {
                const p0 = line[i], p1 = line[i + 1];
                roof.quad(p0, p1, [p1[0], p1[1] - fh, p1[2]], [p0[0], p0[1] - fh, p0[2]]);
              }
              if (hips) {
                const inset = Math.sign(line[0][0]) * rW * 0.45;
                tstrip(ridges, line.map((p) => [p[0] - inset, p[1], p[2]] as V).reverse(), rW * 0.7, rH * 0.5, 0.06);
              }
            }
          }
        }
        // the end slopes, hipped
        for (const side of [1, -1]) {
          const n: V2 = [side, 0];
          const tv: V2 = [0, -side];
          const rows = us.map((u) => ({ u, c: [side * (a - u * e), 0] as V2, hl: c * (1 - u), hr: c * (1 - u) }));
          const g = slope(roof, X, n, tv, 1, rows, colsEnd, [true, true]);
          onEave(g[0], n, tv);
          const F: Face = { n, tv, tan: 1, dist: (u) => a - u * e, half: (u) => c * (1 - u), hipU: (p) => 1 - p / c, lift: [true, true] };
          under(g, eaves);
          if (o?.soffit !== undefined && o.rafters) rafterRow(soffits, X, F, (c + ov) * 2, o.rafters, fh, 0, X.u0 * 0.94, up > 0 ? 2 : 1);
          if (o?.ribs) ribRow(ribs, X, F, (c + ov) * 2, o.ribs, us, (p) => Math.min(ug, 1 - p / c));
          if (hips) {
            for (const j of [0, colsEnd]) {
              const line = thin(g.map((row) => row[j]), us).reverse();
              if (form === 'xieshan' && landed) {
                // start the hip ridge at the foot of the verge ridge, which stands on the hip
                const uh = Math.max(0, ug - (verge - rW * 0.45) / e);
                const k = Math.sign(line[line.length - 1][2]) || 1;
                while (line.length > 2 && Math.abs(line[0][0]) < xg + verge - rW * 0.45) line.shift();
                line.unshift([side * (a - uh * e), slopeY(X, uh), k * c * (1 - uh)]);
              } else if (form === 'xieshan') {
                // carry the hip ridge out to the foot of the verge ridge, under the overhanging gable
                const p = line[0];
                line.unshift([side * (xg + verge - rW * 0.45), p[1], p[2]]);
              }
              tstrip(ridges, horned(line, horn), rW * 0.7, rH * 0.55, hipDrop);
              if (oni) {
                const p = line[line.length - 1], r2 = line[line.length - 2];
                oniPlaque(ends2, p, p[0] - r2[0], p[2] - r2[2], rH * 0.62);
              }
            }
          }
          if (form === 'xieshan') {
            // the gable triangle standing on the top of the hipped end, under the long slopes
            const zg = c * (1 - ug);
            const yb = h * prof(ug, X.sag);
            const pts: V2[] = [[-zg, yb], [zg, yb]];
            const ups = rowsU(0).filter((u) => u > ug + 1e-6);
            for (const u of ups) pts.push([c * (1 - u), h * prof(u, X.sag)]);
            for (const u of ups.reverse().slice(1)) pts.push([-c * (1 - u), h * prof(u, X.sag)]);
            tflat(gables, (u, v, ww) => [side * ww, v, u], pts, xg);
            grid(side, xg, ug);
          }
        }
        ridgeEnd = form === 'xieshan' ? xg + verge : r > 0.3 ? r : 0;
        if (pyramid || ridgeEnd === 0) finial = o?.finial ?? (pyramid ? Math.max(0.5, Math.min(w, d) * 0.15) : 0);
      }
    }

    // the main ridge and its end ornaments
    if (ridgeEnd > 0) {
      const y0 = yRidge - sink;
      if (o?.ridgeForm === 'noshi') {
        // courses of flat tiles, stepping in, under a wider round cap
        const y1 = yRidge + rH * 0.75, H = y1 - yRidge, w2 = rW / 2;
        tprism(ridges, (u, v, ww) => [ww, v, u], [[-w2 * 1.15, y0], [w2 * 1.15, y0], [w2, yRidge + H * 0.55], [w2 * 1.25, yRidge + H * 0.6], [w2 * 0.85, y1], [0, y1 + H * 0.22], [-w2 * 0.85, y1], [-w2 * 1.25, yRidge + H * 0.6], [-w2, yRidge + H * 0.55]], -ridgeEnd, ridgeEnd);
      } else tbox(ridges, IDENT, -ridgeEnd, ridgeEnd, y0, yRidge + rH * 0.75, -rW / 2, rW / 2, true, false);
      const ends = o?.ridgeEnds ?? 'curl';
      if (ends === 'oni' || ends === 'shachi') {
        for (const side of [1, -1]) oniPlaque(ends2, [side * (ridgeEnd + 0.02), yRidge - sink * 0.5, 0], side, 0, rH * 0.95);
      }
      if (ends !== 'none' && ends !== 'oni') {
        const shape = RIDGE_ENDS[ends];
        const k = rH * 0.75 + sink;
        const th = ends === 'curl' ? rW / 2 : rW * 0.6;
        if (ends === 'shachi') {
          for (const side of [1, -1]) tprism(ends2, (u, v, ww) => [side * (ridgeEnd - k * 0.35 + u * k * 0.8), yRidge + rH * 0.6 + v * k * 0.8, ww * (1.25 - v * 0.2)], shape, -th * 0.75, th * 0.75);
        } else for (const side of [1, -1]) {
          tprism(ridges, (u, v, ww) => [side * (ridgeEnd + u * k), y0 + v * k, ww], shape, -th, th);
        }
      }
    }
    if (finial > 0) {
      const fp: V2[] = [[0.26, 0], [0.12, 0.28], [0.3, 0.5], [0.06, 0.8], [0, 1]];
      const steps = 6;
      for (let i = 0; i + 1 < fp.length; i++) {
        for (let j = 0; j < steps; j++) {
          const a0 = (j / steps) * Math.PI * 2, a1 = ((j + 1) / steps) * Math.PI * 2;
          const p = (k: number, ang: number): V => [Math.sin(ang) * fp[k][0] * finial * 0.5, yRidge - 0.1 + fp[k][1] * finial, Math.cos(ang) * fp[k][0] * finial * 0.5];
          ridges.quad(p(i, a0), p(i, a1), p(i + 1, a1), p(i + 1, a0));
        }
      }
    }
    this.add(roof.geometry(), color, q(o));
    if (!ridges.empty) this.add(ridges.geometry(), ridgeColor, q(o));
    if (!gables.empty) this.add(gables.geometry(), wallColor, q(o));
    if (!edges.empty) this.add(edges.geometry(), o?.edgeColor ?? tint(color, 0.06), q(o));
    if (!soffits.empty) this.add(soffits.geometry(), o?.soffit ?? color, q(o));
    if (!ribs.empty) this.add(ribs.geometry(), o?.ribColor ?? tint(color, 0.03), q(o));
    if (!barges.empty) this.add(barges.geometry(), o?.barge ?? o?.gableGrid ?? color, q(o));
    if (!ends2.empty) this.add(ends2.geometry(), o?.ridgeEndColor ?? ridgeColor, q(o));
  });
  return this;
}

// ------------------------------------------------------------------ eaveSkirt

interface Side {
  n: V2;
  tv: V2;
  dist: number;
  hl: number;
  tan: number;
  mitreL: boolean;
  mitreR: boolean;
}

/** The faces of a rectangular (with `only`) or regular polygonal core, in order round it. */
function coreSides(w: number, d: number, sides: number | undefined, only: string[] | undefined): Side[] {
  const N = Math.max(3, Math.round(sides ?? 4));
  if (N === 4) {
    const sel = new Set<string>(only ?? SIDE_ORDER);
    const out: Side[] = [];
    SIDE_ORDER.forEach((name, i) => {
      if (!sel.has(name)) return;
      const phi = (i * Math.PI) / 2;
      out.push({
        n: [Math.round(Math.sin(phi)), Math.round(Math.cos(phi))],
        tv: [Math.round(Math.cos(phi)), -Math.round(Math.sin(phi))],
        dist: i % 2 === 0 ? d / 2 : w / 2,
        hl: i % 2 === 0 ? w / 2 : d / 2,
        tan: 1,
        mitreL: sel.has(SIDE_ORDER[(i + 3) % 4]),
        mitreR: sel.has(SIDE_ORDER[(i + 1) % 4]),
      });
    });
    return out;
  }
  const tan = Math.tan(Math.PI / N);
  const out: Side[] = [];
  for (let i = 0; i < N; i++) {
    const phi = (i / N) * Math.PI * 2;
    out.push({ n: [Math.sin(phi), Math.cos(phi)], tv: [Math.cos(phi), -Math.sin(phi)], dist: w / 2, hl: (w / 2) * tan, tan, mitreL: true, mitreR: true });
  }
  return out;
}

function eaveSkirt(this: Builder, w: number, d: number, depth: number, h: number, color: number, o?: SkirtOpts): Builder {
  const up = o?.upturn ?? 0;
  const segs = Math.max(2, Math.round(o?.segs ?? (this.lean ? 2 : 4)));
  const X: SlopeCtx = {
    h,
    t: o?.thick ?? o?.edge ?? 0.16,
    sag: o?.mukuri ? -Math.min(0.4, o.mukuri) : Math.min(0.9, Math.max(0, o?.sag ?? 0.35)),
    up,
    sweep: 0,
    reach: o?.reach ?? 0.4,
    flare: o?.flare ?? up * 0.5,
    u0: 0,
  };
  const horn = up > 0 ? (o?.horn ?? up * 0.4) : 0;
  const hips = o?.hips ?? true;
  const fh = o?.edge ?? X.t * 0.9 + 0.05;
  const us: number[] = [];
  for (let i = 0; i <= segs; i++) us.push(Math.pow(i / segs, 1.35));
  const roof = new Tris();
  const ridges = new Tris();
  const edges = new Tris();
  const soffits = new Tris();
  const ribs = new Tris();
  const all = coreSides(w, d, o?.sides, o?.only);
  X.sweep = Math.min(1, Math.max(0.05, o?.sweep ?? 0.6)) * (Math.min(...all.map((s) => s.hl)) + depth);
  this.group({ at: o?.at, rotY: o?.rotY, rot: o?.rot }, () => {
    for (const s of all) {
      const rows = us.map((u) => {
        const off = depth * (1 - u);
        return {
          u,
          c: [s.n[0] * (s.dist + off), s.n[1] * (s.dist + off)] as V2,
          hl: s.hl + (s.mitreL ? off * s.tan : 0),
          hr: s.hl + (s.mitreR ? off * s.tan : 0),
        };
      });
      const cols = Math.max(4, Math.min(12, Math.round((s.hl * 2 + depth) / 1.2)));
      const g = slope(roof, X, s.n, s.tv, s.tan, rows, cols, [s.mitreL, s.mitreR]);
      const endL: V2 = s.mitreL ? [-s.tv[0] * s.tan, -s.tv[1] * s.tan] : [-s.tv[0], -s.tv[1]];
      const endR: V2 = s.mitreR ? [s.tv[0] * s.tan, s.tv[1] * s.tan] : s.tv;
      if (o?.edge === undefined) fascia(roof, g[0], fh);
      else {
        softEdge(edges, g[0], s.n, o.edge, [endL, endR]);
        if (!s.mitreL) softEdge(edges, g.map((r) => r[0]), endL, o.edge, [s.n, null]);
        if (!s.mitreR) softEdge(edges, g.map((r) => r[cols]), endR, o.edge, [s.n, null]);
      }
      const F: Face = {
        n: s.n,
        tv: s.tv,
        tan: s.tan,
        dist: (u) => s.dist + depth * (1 - u),
        half: (u, side) => s.hl + ((side < 0 ? s.mitreL : s.mitreR) ? depth * (1 - u) * s.tan : 0),
        hipU: (p) => (p <= s.hl ? 1 : 1 - (p - s.hl) / (depth * s.tan)),
        lift: [s.mitreL, s.mitreR],
      };
      if (o?.soffit !== undefined) {
        const low = (v: V): V => [v[0], v[1] - fh, v[2]];
        for (let i = 0; i + 1 < g.length; i++) for (let j = 0; j < cols; j++) soffits.quad(low(g[i][j]), low(g[i][j + 1]), low(g[i + 1][j + 1]), low(g[i + 1][j]));
        if (!s.mitreL || !s.mitreR) {
          // close the open end between the tiles and the boards
          for (const j of [...(s.mitreL ? [] : [0]), ...(s.mitreR ? [] : [cols])]) {
            for (let i = 0; i + 1 < g.length && o.edge === undefined; i++) roof.quad(g[i][j], g[i + 1][j], low(g[i + 1][j]), low(g[i][j]));
          }
        }
        if (o.rafters) {
          const over = (s.mitreL && s.mitreR ? depth * s.tan * 2 : 0);
          rafterRow(soffits, X, F, s.hl * 2 + over - 0.2, o.rafters, fh, 1, 0.06, 2);
        }
      }
      if (o?.ribs) ribRow(ribs, X, F, s.hl * 2 + (s.mitreL && s.mitreR ? depth * s.tan * 2 : 0) - 0.2, o.ribs, us, (p) => Math.min(1, F.hipU(p)));
      if (hips && s.mitreR) tstrip(ridges, horned(g.map((r) => r[cols]).reverse(), horn), 0.2, 0.16, 0.05);
    }
    this.add(roof.geometry(), color, q(o));
    if (!ridges.empty) this.add(ridges.geometry(), o?.ridgeColor ?? color, q(o));
    if (!edges.empty) this.add(edges.geometry(), o?.edgeColor ?? tint(color, 0.06), q(o));
    if (!soffits.empty) this.add(soffits.geometry(), o?.soffit ?? color, q(o));
    if (!ribs.empty) this.add(ribs.geometry(), o?.ribColor ?? tint(color, 0.03), q(o));
  });
  return this;
}

// ------------------------------------------------------------------ bracketBand

function bracketBand(this: Builder, w: number, d: number, color: number, o?: BracketOpts): Builder {
  const s = o?.size ?? 0.3;
  const k = Math.min(3, Math.max(1, Math.round(o?.tiers ?? 2)));
  const proj = o?.projection ?? s * (0.5 + 0.7 * k);
  const spacing = o?.spacing ?? s * 5;
  const plate = o?.plate ?? true;
  const beam = o?.beam ?? true;
  const corners = o?.corners ?? true;
  const vs = o?.height ? o.height / bracketBandHeight({ ...o, height: undefined }) : 1;
  const pH = (plate ? 0.28 * s : 0) * vs;
  const douH = 0.45 * s * vs;
  const tierH = 0.5 * s * vs;
  const armH = 0.42 * s * vs;
  const yTier = (i: number) => pH + douH + i * tierH;
  const yTop = yTier(k - 1) + armH;
  const beamH = 0.4 * s * vs;
  const T = new Tris();

  const cluster = (f: Frame, pj: number) => {
    // the bearing block (its foot on the plate, its back in the wall: neither is drawn)
    const a = f(-0.5 * s, pH, 0.5 * s), b2 = f(0.5 * s, pH, 0.5 * s), c2 = f(0.5 * s, pH + douH, 0.5 * s), d2 = f(-0.5 * s, pH + douH, 0.5 * s);
    const e2 = f(-0.5 * s, pH, -0.5 * s), g2 = f(0.5 * s, pH, -0.5 * s), h2 = f(0.5 * s, pH + douH, -0.5 * s), k2 = f(-0.5 * s, pH + douH, -0.5 * s);
    T.quad(a, b2, c2, d2);
    T.quad(b2, g2, h2, c2);
    T.quad(e2, a, d2, k2);
    // the crosswise arms, wider tier by tier: face, top and underside only
    for (let i = 0; i < k; i++) {
      const hw = s * (0.85 + 0.45 * i);
      const y0 = yTier(i), y1 = y0 + armH, z0 = -0.22 * s, z1 = 0.22 * s;
      T.quad(f(-hw, y0, z1), f(hw, y0, z1), f(hw, y1, z1), f(-hw, y1, z1));
      T.quad(f(-hw, y1, z1), f(hw, y1, z1), f(hw, y1, z0), f(-hw, y1, z0));
      T.quad(f(-hw, y0, z0), f(hw, y0, z0), f(hw, y0, z1), f(-hw, y0, z1));
    }
    // the arms stepping out tier by tier, seen from the side
    const pts: V2[] = [[-0.2 * s, yTier(0)]];
    for (let i = 0; i < k; i++) {
      const z = (pj * (i + 1)) / k;
      pts.push([z, yTier(i)]);
      pts.push([z, i + 1 < k ? yTier(i + 1) : yTop]);
    }
    pts.push([-0.2 * s, yTop]);
    tprism(T, (u, v, ww) => f(ww, v, u), pts, -0.22 * s, 0.22 * s);
  };

  this.group({ at: o?.at, rotY: o?.rotY, rot: o?.rot }, () => {
    for (const side of coreSides(w, d, o?.sides, o?.only)) {
      const yaw = Math.atan2(side.n[0], side.n[1]);
      const c: V = [side.n[0] * side.dist, 0, side.n[1] * side.dist];
      const f = frame(c, yaw);
      const len = side.hl * 2;
      const n = Math.max(1, Math.round(len / spacing));
      // plate and outer beam along the side, mitred into the corners that turn
      const eL = side.mitreL ? s * 0.55 : 0;
      const eR = side.mitreR ? s * 0.55 : 0;
      if (plate) tbox(T, f, -side.hl - eL, side.hl + eR, 0, pH, -0.55 * s, 0.55 * s, true, true);
      if (beam) {
        const z0 = proj - 0.35 * s;
        const bL = side.mitreL ? (proj - 0.35 * s) * side.tan : 0;
        const bR = side.mitreR ? (proj + 0.0 * s) * side.tan : 0;
        tbox(T, f, -side.hl - bL, side.hl + bR, yTop, yTop + beamH, z0, proj, true, true);
      }
      // where the sets stand along this side, left corner to right corner
      let at: number[] = [];
      const lines = side.n[0] === 0 ? o?.xs : o?.zs;
      if (lines && lines.length > 1 && !o?.sides) {
        const k2 = side.n[0] === 0 ? side.tv[0] : side.tv[1];
        const ls = lines.map((v) => v * k2).sort((p, r) => p - r);
        const per = Math.max(0, Math.round(o?.perBay ?? 1));
        ls.forEach((v, i) => {
          at.push(v);
          if (i + 1 < ls.length) for (let j = 1; j <= per; j++) at.push(v + ((ls[i + 1] - v) * j) / (per + 1));
        });
        at = at.filter((v) => Math.abs(v) < side.hl - 0.05);
        at = [-side.hl, ...at, side.hl];
      } else for (let i = 0; i <= n; i++) at.push(-side.hl + (i * len) / n);
      for (let i = 0; i < at.length; i++) {
        const x = at[i];
        if (i === 0 && side.mitreL) continue; // the previous side's corner set stands here
        if (i === at.length - 1 && side.mitreR) {
          if (!corners) continue;
          // a corner set, projecting along the diagonal
          const dir: V2 = [side.n[0] + side.tv[0] * side.tan, side.n[1] + side.tv[1] * side.tan];
          const l = Math.hypot(dir[0], dir[1]);
          cluster(frame(f(x, 0, 0), Math.atan2(dir[0], dir[1])), proj * l);
          continue;
        }
        cluster(frame(f(x, 0, 0), yaw), proj);
      }
    }
    this.add(T.geometry(), color, q(o));
  });
  return this;
}

// ------------------------------------------------------------------ lattice

/** The part of the line q + t·v inside the box or circle, as a pair of points, or null. */
function clipLine(qx: number, qy: number, vx: number, vy: number, box: [number, number, number, number] | null, circle: [number, number, number] | null): [number, number, number, number] | null {
  let t0 = -Infinity;
  let t1 = Infinity;
  if (box) {
    const [x0, x1, y0, y1] = box;
    for (const [p, v, lo, hi] of [[qx, vx, x0, x1], [qy, vy, y0, y1]] as const) {
      if (Math.abs(v) < 1e-9) {
        if (p < lo || p > hi) return null;
      } else {
        let a = (lo - p) / v;
        let b = (hi - p) / v;
        if (a > b) [a, b] = [b, a];
        t0 = Math.max(t0, a);
        t1 = Math.min(t1, b);
      }
    }
  }
  if (circle) {
    const [cx, cy, R] = circle;
    const dx = qx - cx, dy = qy - cy;
    const A = vx * vx + vy * vy;
    const B = 2 * (dx * vx + dy * vy);
    const C = dx * dx + dy * dy - R * R;
    const disc = B * B - 4 * A * C;
    if (disc <= 0) return null;
    const sq = Math.sqrt(disc);
    t0 = Math.max(t0, (-B - sq) / (2 * A));
    t1 = Math.min(t1, (-B + sq) / (2 * A));
  }
  if (!(t1 > t0)) return null;
  return [qx + vx * t0, qy + vy * t0, qx + vx * t1, qy + vy * t1];
}

function lattice(this: Builder, w: number, h: number, color: number, o?: LatticeOpts): Builder {
  if (o?.preset) o = { ...latticePreset(o.preset, w, h), ...o };
  const pattern = o?.pattern ?? 'grid';
  const round = o?.shape === 'circle';
  if (round) h = w;
  const border = o?.border ?? Math.min(0.07, w * 0.1);
  const bw = o?.bar ?? (pattern === 'bars' ? 0.045 : 0.025);
  const backing = o?.backing === undefined ? P.paperWindow : o.backing;
  const lower = round ? 0 : Math.min(0.7, Math.max(0, o?.lower ?? 0));
  // (the slats of a paper screen are too thin for their edges to show; the bars of a shop front are not)
  const thin = this.trim && pattern === 'grid' && bw < 0.035;
  const F = new Tris();
  const B = new Tris();
  const K = new Tris();
  const zF0 = -0.03, zF1 = 0.085; // frame
  const zB0 = 0.032, zB1 = 0.068; // bars, clear in front of the backing
  // the opening the pattern fills
  const x0 = -w / 2 + border, x1 = w / 2 - border;
  const y0 = lower > 0 ? lower * h + border / 2 : border;
  const y1 = h - border;
  const R = w / 2 - border;
  const cy = h / 2;
  const box: [number, number, number, number] | null = round ? null : [x0, x1, y0, y1];
  const circ: [number, number, number] | null = round ? [0, cy, R] : null;
  const ow = round ? 2 * R : x1 - x0;
  const oh = round ? 2 * R : y1 - y0;
  const cell = pattern === 'bars' ? 0.13 : pattern === 'ice' ? 0.26 : 0.17;
  const [cols, rows] = o?.cells ?? [Math.max(2, Math.round(ow / cell)), Math.max(2, Math.round(oh / cell))];
  const bx0 = round ? -R : x0, by0 = round ? cy - R : y0;

  this.group({ at: o?.at, rotY: facingAngle(o?.facing) + (o?.rotY ?? 0), rot: o?.rot }, () => {
    // frame
    if (round) {
      const N = 18;
      for (let i = 0; i < N; i++) {
        const a0 = (i / N) * Math.PI * 2, a1 = ((i + 1) / N) * Math.PI * 2;
        const p = (r: number, a: number, z: number): V => [Math.sin(a) * r, cy + Math.cos(a) * r, z];
        F.quad(p(R, a0, zF1), p(w / 2, a0, zF1), p(w / 2, a1, zF1), p(R, a1, zF1));
        F.quad(p(w / 2, a0, zF0), p(w / 2, a1, zF0), p(w / 2, a1, zF1), p(w / 2, a0, zF1));
        F.quad(p(R, a0, zF0), p(R, a1, zF0), p(R, a1, zF1), p(R, a0, zF1));
      }
    } else {
      tbox(F, IDENT, -w / 2, x0, 0, h, zF0, zF1, false, true);
      tbox(F, IDENT, x1, w / 2, 0, h, zF0, zF1, false, true);
      tbox(F, IDENT, x0, x1, y1, h, zF0, zF1, false, false);
      tbox(F, IDENT, x0, x1, 0, border, zF0, zF1, false, true);
      if (lower > 0) {
        // the boarded lower part, a waist rail over it, and a raised panel in it
        tbox(F, IDENT, x0, x1, lower * h - border / 2, y0, zF0, zF1, false, true);
        tbox(F, IDENT, x0, x1, border, lower * h - border / 2, zF0, 0.03, false, false);
        const m = Math.min(0.08, (x1 - x0) * 0.15);
        tbox(F, IDENT, x0 + m, x1 - m, border + m, lower * h - border / 2 - m, 0.02, 0.05, false, false);
      }
    }
    // the pattern
    const line = (qx: number, qy: number, vx: number, vy: number) => {
      const seg = clipLine(qx, qy, vx, vy, box, circ);
      if (!seg) return;
      if (!thin) return void tbar(B, IDENT, seg[0], seg[1], seg[2], seg[3], bw, zB0, zB1);
      const [ax, ay, bx, by] = seg;
      const l = Math.hypot(bx - ax, by - ay);
      const [u, v] = [(-(by - ay) / l) * (bw / 2), ((bx - ax) / l) * (bw / 2)];
      B.quad([ax - u, ay - v, zB1], [bx - u, by - v, zB1], [bx + u, by + v, zB1], [ax + u, ay + v, zB1]);
    };
    const dx = ow / cols, dy = oh / rows;
    if (pattern === 'grid' || pattern === 'bars') {
      for (let i = 1; i < cols; i++) line(bx0 + i * dx, by0, 0, 1);
      if (pattern === 'grid') for (let j = 1; j < rows; j++) line(bx0, by0 + j * dy, 1, 0);
    } else if (pattern === 'diamond') {
      for (let i = -rows - 1; i <= cols + 1; i++) {
        line(bx0 + (i + 0.5) * dx, by0, dx, dy);
        line(bx0 + (i + 0.5) * dx + rows * dx, by0, -dx, dy);
      }
    } else {
      // cracked ice: a jittered net of points, each cell split by a random diagonal or none
      const rnd = mulberry32((o?.seed ?? 1) * 4099 + 7);
      const P2: V2[][] = [];
      for (let i = 0; i <= cols; i++) {
        P2.push([]);
        for (let j = 0; j <= rows; j++) {
          const ex = i === 0 || i === cols, ey = j === 0 || j === rows;
          let u = (i + (ex ? 0 : (rnd() - 0.5) * 0.7)) / cols;
          let v = (j + (ey ? 0 : (rnd() - 0.5) * 0.7)) / rows;
          if (ex && !ey) v = (j + (rnd() - 0.5) * 0.5) / rows;
          if (ey && !ex) u = (i + (rnd() - 0.5) * 0.5) / cols;
          if (round) {
            const a = u * 2 - 1, b = v * 2 - 1;
            P2[i].push([a * Math.sqrt(1 - (b * b) / 2) * R, cy + b * Math.sqrt(1 - (a * a) / 2) * R]);
          } else P2[i].push([x0 + u * ow, y0 + v * oh]);
        }
      }
      const seg = (p: V2, r: V2) => tbar(B, IDENT, p[0], p[1], r[0], r[1], bw, zB0, zB1);
      for (let i = 0; i <= cols; i++) {
        for (let j = 0; j <= rows; j++) {
          if (i < cols && j > 0 && j < rows) seg(P2[i][j], P2[i + 1][j]);
          if (j < rows && i > 0 && i < cols) seg(P2[i][j], P2[i][j + 1]);
          if (i < cols && j < rows) {
            const r = rnd();
            if (r < 0.35) seg(P2[i][j], P2[i + 1][j + 1]);
            else if (r < 0.7) seg(P2[i + 1][j], P2[i][j + 1]);
          }
        }
      }
    }
    if (backing !== null) {
      if (round) {
        const N = 18;
        for (let i = 0; i < N; i++) {
          const a0 = (i / N) * Math.PI * 2, a1 = ((i + 1) / N) * Math.PI * 2;
          K.tri([0, cy, 0.02], [Math.sin(a0) * (R + 0.02), cy + Math.cos(a0) * (R + 0.02), 0.02], [Math.sin(a1) * (R + 0.02), cy + Math.cos(a1) * (R + 0.02), 0.02]);
        }
      } else tbox(K, IDENT, x0 - 0.01, x1 + 0.01, y0 - 0.01, y1 + 0.01, -0.02, 0.02, true, true);
    }
    const flat = (o?.flat ?? this.lean) && backing !== null;
    if (flat) for (const T of [F, B, K]) T.frontOnly();
    this.add(F.geometry(), color, { jitter: false, mat: o?.mat });
    if (!B.empty) this.add(B.geometry(), color, { jitter: false, mat: o?.mat });
    if (backing !== null) this.add(K.geometry(), backing, { jitter: false, mat: o?.mat, glow: o?.glow });
  });
  return this;
}

// ------------------------------------------------------------------ moonGate

/** Keep the part of a polygon at or above y = 0. */
function clipGround(pts: V2[]): V2[] {
  const out: V2[] = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % pts.length];
    if (a[1] >= 0) out.push(a[1] < 1e-4 ? [a[0], 0] : a);
    if (a[1] >= 0 !== b[1] >= 0 && Math.abs(a[1]) > 1e-4 && Math.abs(b[1]) > 1e-4) {
      const t = a[1] / (a[1] - b[1]);
      out.push([a[0] + (b[0] - a[0]) * t, 0]);
    }
  }
  return out;
}

/** For an anticlockwise outline standing on the ground: its edge from the left foot, over the top, to the right foot. */
function overTop(pts: V2[]): V2[] {
  let iL = -1, iR = -1;
  pts.forEach((p, i) => {
    if (p[1] > 1e-6) return;
    if (iL < 0 || p[0] < pts[iL][0]) iL = i;
    if (iR < 0 || p[0] > pts[iR][0]) iR = i;
  });
  const out: V2[] = [];
  for (let i = iR; ; i = (i + 1) % pts.length) {
    out.push(pts[i]);
    if (i === iL) break;
  }
  return out.reverse();
}

function moonGate(this: Builder, w: number, h: number, t: number, color: number, o?: MoonGateOpts): Builder {
  const shape = o?.shape ?? 'round';
  const ow = o?.open ?? Math.min(2.4, h * 0.75);
  const sill = o?.sill ?? (shape === 'round' ? -0.06 * ow : 0);
  const sw = o?.surroundW ?? 0.14;
  const outline = (grow: number): V2[] => {
    const pts: V2[] = [];
    if (shape === 'vase') {
      const oh = o?.openH ?? ow * 1.25;
      // half-widths up the height of the opening: foot, body, shoulder, neck, lip
      const vp: V2[] = [[0.3, 0], [0.36, 0.08], [0.5, 0.33], [0.44, 0.56], [0.22, 0.72], [0.2, 0.8], [0.27, 0.9], [0.22, 1]];
      const k = 1 + (2 * grow) / ow;
      const cyv = sill + oh / 2;
      const P1 = vp.map(([x, y]) => [x * ow * k, cyv + (y * oh - oh / 2) * k] as V2);
      for (const p of P1) pts.push(p);
      for (const p of [...P1].reverse()) pts.push([-p[0], p[1]]);
      return pts;
    }
    const N = shape === 'octagon' ? 8 : 24;
    const r = ow / 2 + grow;
    const rr = shape === 'octagon' ? r / Math.cos(Math.PI / 8) : r;
    const off = shape === 'octagon' ? Math.PI / 8 : 0;
    for (let i = 0; i < N; i++) {
      const a = -Math.PI / 2 + off + (i / N) * Math.PI * 2;
      pts.push([Math.cos(a) * rr, sill + ow / 2 + Math.sin(a) * rr]);
    }
    return pts;
  };
  const raw = outline(0);
  const grounded = Math.min(...raw.map((p) => p[1])) <= 0.01;
  // an opening that only touches the ground at a point needs a threshold to stand in
  const drop = grounded && clipGround(raw).filter((p) => p[1] < 1e-4).length < 2 ? 0.03 * ow : 0;
  const shape2 = (grow: number) => outline(grow).map(([x, y]) => [x, y - drop] as V2);
  const hole = shape2(0);
  this.group({ at: o?.at, rotY: facingAngle(o?.facing) + (o?.rotY ?? 0), rot: o?.rot }, () => {
    const Q = q(o);
    if (grounded) {
      const cut = overTop(clipGround(hole));
      this.extrude([[-w / 2, 0], ...cut, [w / 2, 0], [w / 2, h], [-w / 2, h]], t, color, Q);
      if (o?.surround !== undefined) {
        const outer = overTop(clipGround(shape2(sw)));
        this.extrude([...outer, ...[...cut].reverse()], t + 0.06, o.surround, Q);
      }
    } else {
      this.extrude([[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]], t, color, { ...Q, holes: [hole] });
      if (o?.surround !== undefined) this.extrude(shape2(sw), t + 0.06, o.surround, { ...Q, holes: [hole] });
    }
    if (o?.coping !== undefined) this.coping(w, t, o.coping, { at: [0, h, 0], mat: o?.mat, jitter: o?.jitter });
  });
  return this;
}

// ------------------------------------------------------------------ coping

/** The cap's section across a wall `w` thick: a low gable over an overhang, from its eaves up. */
function capSection(w: number, ov: number, rise: number, lean = false): V2[] {
  const W = w / 2 + ov;
  if (lean) return [[-W, -0.02], [0, 0.05 + rise], [W, -0.02]];
  return [[-W, -0.02], [-W, 0.05], [0, 0.05 + rise], [W, 0.05], [W, -0.02], [w / 2, -0.06], [-w / 2, -0.06]];
}

/** A small upturned tile end, as an outline: x outward from where it starts, y up. */
const TILE_END: V2[] = [[-0.3, 0], [0.12, 0], [0.32, 0.12], [0.44, 0.36], [0.4, 0.46], [0.24, 0.3], [0.06, 0.2], [-0.3, 0.16]];

function coping(this: Builder, len: number, w: number, color: number, o?: CopingOpts): Builder {
  const ov = o?.overhang ?? 0.12;
  const rise = o?.rise ?? 0.16;
  const cap = new Tris();
  const ridge = new Tris();
  const end = 0.08;
  this.group({ at: o?.at, rotY: o?.rotY, rot: o?.rot }, () => {
    tprism(cap, (u, v, ww) => [ww, v, u], capSection(w, ov, rise, this.lean), -len / 2 - end, len / 2 + end);
    const ry = 0.05 + rise - 0.03;
    tbox(ridge, IDENT, -len / 2 - end, len / 2 + end, ry, ry + 0.12, -0.07, 0.07, true, false);
    if (o?.curl ?? true) {
      for (const side of [1, -1]) tprism(ridge, (u, v, ww) => [side * (len / 2 + end + u * 0.8), ry + v * 0.8, ww], TILE_END, -0.07, 0.07);
    }
    this.add(cap.geometry(), color, q(o));
    this.add(ridge.geometry(), o?.ridge ?? color, q(o));
  });
  return this;
}

// ------------------------------------------------------------------ stepGable

function stepGable(this: Builder, d: number, eaveH: number, ridgeH: number, color: number, o?: StepGableOpts): Builder {
  const form = o?.form ?? 'horse';
  const t = o?.t ?? 0.36;
  const sag = o?.sag ?? 0.3;
  const cop = o?.coping ?? P.greyTile;
  const hd = d / 2 + (o?.extend ?? 0.45);
  const roofAt = (x: number) => eaveH + (ridgeH - eaveH) * prof(1 - Math.min(1, Math.abs(x) / (d / 2)), sag);
  const caps = new Tris();
  const ov = 0.12, capRise = 0.16;
  const section = capSection(t, ov, capRise, this.lean);
  const tip = this.lean ? [TILE_END[0], TILE_END[2], TILE_END[3], TILE_END[5]] : TILE_END;
  this.group({ at: o?.at, rotY: facingAngle(o?.facing) + (o?.rotY ?? 0), rot: o?.rot }, () => {
    if (form === 'guanyin') {
      const rise = o?.rise ?? 1.1;
      const yLow = eaveH + 0.35;
      const yTop = ridgeH + rise;
      const N = this.lean ? 8 : 18;
      const top: V2[] = [];
      for (let i = 0; i <= N; i++) {
        const x = hd - (i / N) * d;
        const v = 1 - Math.abs(x) / hd;
        const g = (1 - Math.cos(v * Math.PI)) / 2;
        top.push([x, Math.max(yLow + (yTop - yLow) * g, roofAt(x) + 0.4)]);
      }
      this.extrude([[-hd, 0], [hd, 0], ...top], t, color, q(o));
      // the coping follows the curve, set square to it
      const W = t / 2 + ov;
      const pts: { e: V; r: V; l: V; lo: V; ro: V }[] = top.map((p, i) => {
        const a = top[Math.max(0, i - 1)], b = top[Math.min(N, i + 1)];
        const dx = b[0] - a[0], dy = b[1] - a[1];
        const l = Math.hypot(dx, dy);
        const nx = -dy / l, ny = dx / l;
        const s = ny < 0 ? -1 : 1; // normal pointing up
        const nX = nx * s, nY = ny * s;
        return {
          e: [p[0] + nX * (0.05 + capRise), p[1] + nY * (0.05 + capRise), 0],
          l: [p[0] + nX * 0.05, p[1] + nY * 0.05, -W],
          r: [p[0] + nX * 0.05, p[1] + nY * 0.05, W],
          lo: [p[0] - nX * 0.02, p[1] - nY * 0.02, -W],
          ro: [p[0] - nX * 0.02, p[1] - nY * 0.02, W],
        };
      });
      for (let i = 0; i < N; i++) {
        const A = pts[i], Bp = pts[i + 1];
        caps.quad(A.l, Bp.l, Bp.e, A.e);
        caps.quad(A.e, Bp.e, Bp.r, A.r);
        if (this.lean) continue; // (the coping's thin edges)
        caps.quad(A.lo, Bp.lo, Bp.l, A.l);
        caps.quad(A.r, Bp.r, Bp.ro, A.ro);
      }
      for (const side of [1, -1]) {
        tprism(caps, (u, v, ww) => [side * (hd - 0.1 + u * 0.7), yLow - 0.05 + v * 0.7, ww], tip, -0.1, 0.1);
      }
    } else {
      const m = Math.max(1, Math.round(((o?.steps ?? 3) - 1) / 2));
      const rise = o?.rise ?? 0.75;
      const c0 = hd * (1.2 / (m + 1.2));
      const zs: number[] = [];
      for (let k = 0; k <= m; k++) zs.push(k === 0 ? c0 : c0 + (k * (hd - c0)) / m);
      const ys: number[] = zs.map((_, k) => roofAt(k === 0 ? 0 : zs[k - 1]) + rise);
      const pts: V2[] = [[-hd, 0], [hd, 0]];
      for (let k = m; k >= 1; k--) pts.push([zs[k], ys[k]], [zs[k - 1], ys[k]]);
      pts.push([zs[0], ys[0]], [-zs[0], ys[0]]);
      for (let k = 1; k <= m; k++) pts.push([-zs[k - 1], ys[k]], [-zs[k], ys[k]]);
      this.extrude(pts, t, color, q(o));
      // a tiled coping on each level, with a horse head at each free end
      const W2 = t / 2 + 0.02;
      const level = (x0: number, x1: number, y: number, heads: number[]) => {
        tprism(caps, (u, v, ww) => [ww, y + v, u], section, x0, x1);
        for (const side of heads) {
          const xe = side > 0 ? x1 : x0;
          if (!this.lean) tbox(caps, IDENT, xe - 0.16 * side - 0.12, xe - 0.16 * side + 0.12, y - 0.28, y, -t / 2 - 0.04, t / 2 + 0.04, true, true);
          tprism(caps, (u, v, ww) => [xe + side * (u - 0.1) * 0.85, y + 0.04 + v * 0.85, ww], tip, -W2, W2);
        }
      };
      level(-zs[0] - ov, zs[0] + ov, ys[0], [1, -1]);
      for (let k = 1; k <= m; k++) {
        level(zs[k - 1], zs[k] + ov, ys[k], [1]);
        level(-zs[k] - ov, -zs[k - 1], ys[k], [-1]);
      }
    }
    this.add(caps.geometry(), cop, q(o));
  });
  return this;
}

// ------------------------------------------------------------------ terrace

function terrace(this: Builder, w: number, d: number, h: number, color: number, o?: TerraceOpts): Builder {
  const top = o?.top ?? color;
  const profile = o?.profile ?? 'plain';
  const stairColor = o?.stairColor ?? color;
  const railH = o?.railH ?? 0.85;
  const Q = q(o);
  // the flights: side, width, offset along the side
  const flights = (o?.stairs ?? []).map((s) => {
    const side = (typeof s === 'object' ? s.side : s) as string;
    const across = side === '+z' || side === '-z' ? w : d;
    const sw = (typeof s === 'object' ? s.w : undefined) ?? o?.stairW ?? Math.min(3, across * 0.4);
    return { side, sw, at: (typeof s === 'object' ? s.at : undefined) ?? 0 };
  });
  this.group({ at: o?.at, rotY: o?.rotY, rot: o?.rot }, () => {
    const T = new Tris();
    const slab = Math.min(0.16, h * 0.25);
    if (profile === 'sumeru') {
      // foot, lower moulding, the deep waist, upper moulding, top slab
      const bands: [number, number][] = [[0.14, 0], [0.16, 0.06], [0.36, 0.16], [0.16, 0.06], [0.18, -0.03]];
      let y = 0;
      for (const [f, inset] of bands) {
        const hh = f * h;
        tbox(T, IDENT, -w / 2 + inset, w / 2 - inset, y, y + hh, -d / 2 + inset, d / 2 - inset, true, false);
        y += hh;
      }
      this.add(T.geometry(), color, Q);
    } else {
      tbox(T, IDENT, -w / 2, w / 2, 0, h - slab, -d / 2, d / 2, true, false);
      this.add(T.geometry(), color, Q);
      const U = new Tris();
      tbox(U, IDENT, -w / 2 - 0.04, w / 2 + 0.04, h - slab, h, -d / 2 - 0.04, d / 2 + 0.04, true, false);
      this.add(U.geometry(), top, Q);
    }
    if (profile === 'sumeru') {
      const U = new Tris();
      tbox(U, IDENT, -w / 2 + 0.02, w / 2 - 0.02, h - 0.01, h + 0.005, -d / 2 + 0.02, d / 2 - 0.02, false, false);
      this.add(U.geometry(), top, Q);
    }
    // flights of steps with sloping side stones
    const steps = Math.max(1, Math.round(h / 0.15));
    const run = steps * 0.3;
    for (const fl of flights) {
      const ang = facingAngle(fl.side as Facing);
      const edge = fl.side === '+z' || fl.side === '-z' ? d / 2 : w / 2;
      this.group({ rotY: ang }, () => {
        this.stairs(fl.sw, h, run, steps, stairColor, { at: [fl.at, 0, edge + run / 2], ...Q });
        const S = new Tris();
        for (const s of [1, -1]) {
          const x = fl.at + s * (fl.sw / 2 + 0.15);
          tprism(S, (u, v, ww) => [ww, v, u], [[edge - 0.02, 0], [edge + run + 0.1, 0], [edge + run + 0.1, 0.12], [edge, h + 0.02], [edge - 0.02, h + 0.02]], x - 0.15, x + 0.15);
        }
        this.add(S.geometry(), stairColor, Q);
      });
    }
    // balustrade: posts and panels, open where the stairs come up
    if (o?.balustrade !== undefined) {
      const R = new Tris();
      const inset = 0.15;
      for (const side of SIDE_ORDER) {
        const ang = facingAngle(side);
        const along = side === '+z' || side === '-z' ? w / 2 - inset : d / 2 - inset;
        const edge = (side === '+z' || side === '-z' ? d / 2 : w / 2) - inset;
        const gaps = flights.filter((f) => f.side === side).map((f) => [f.at - f.sw / 2 - 0.15, f.at + f.sw / 2 + 0.15]).sort((p, r) => p[0] - r[0]);
        const runs: [number, number][] = [];
        let x = -along;
        for (const [g0, g1] of gaps) {
          if (g0 > x + 0.3) runs.push([x, g0]);
          x = Math.max(x, g1);
        }
        if (along > x + 0.3) runs.push([x, along]);
        const f = frame([0, h, 0], ang);
        const fe: Frame = (px, py, pz) => f(px, py, pz + edge);
        for (const [r0, r1] of runs) {
          const n = Math.max(1, Math.ceil((r1 - r0) / 1.7));
          for (let i = 0; i <= n; i++) {
            const px = r0 + ((r1 - r0) * i) / n;
            // corner posts are shared with the next side
            if (i === 0 && Math.abs(px + along) < 1e-6) continue;
            tbox(R, fe, px - 0.1, px + 0.1, 0, railH + 0.14, -0.1, 0.1, true, false);
          }
          tbox(R, fe, r0, r1, railH - 0.1, railH, -0.07, 0.07, true, true);
          tbox(R, fe, r0, r1, 0.08, railH * 0.62, -0.04, 0.04, true, true);
        }
      }
      // a railing is a wall, though the terrace under it be solid ground
      this.fabric(() => this.add(R.geometry(), o.balustrade!, Q));
    }
    // the top can be walked on: decks live in the building's own frame
    const m = topMatrix(this);
    const p = new THREE.Vector3(0, 0, 0).applyMatrix4(m);
    const e = new THREE.Euler().setFromRotationMatrix(new THREE.Matrix4().extractRotation(m), 'YXZ');
    this.deck(w, d, p.y + h, { at: [p.x, 0, p.z], rotY: e.y });
  });
  return this;
}

// ------------------------------------------------------------------ pillars

function pillars(this: Builder, xs: number[], zs: number[], r: number, h: number, color: number, o?: PillarOpts): Builder {
  const segs = o?.segs ?? 8;
  const base = o?.base === undefined ? P.jinshanGranite : o.base;
  const bh = o?.baseH ?? 0.22;
  const perim = o?.only === 'perimeter';
  const Q = q(o);
  this.group({ at: o?.at, rotY: o?.rotY, rot: o?.rot }, () => {
    const cols = new Tris();
    const bases = new Tris();
    const ring = (T: Tris, x: number, z: number, y0: number, y1: number, r0: number, r1: number, cap: boolean) => {
      for (let j = 0; j < segs; j++) {
        const a0 = ((j + 0.5) / segs) * Math.PI * 2, a1 = ((j + 1.5) / segs) * Math.PI * 2;
        const p = (rr: number, a: number, y: number): V => [x + Math.sin(a) * rr, y, z + Math.cos(a) * rr];
        T.quad(p(r0, a0, y0), p(r0, a1, y0), p(r1, a1, y1), p(r1, a0, y1));
        if (cap) T.tri([x, y1, z], p(r1, a0, y1), p(r1, a1, y1));
      }
    };
    xs.forEach((x, i) =>
      zs.forEach((z, j) => {
        if (perim && i > 0 && i < xs.length - 1 && j > 0 && j < zs.length - 1) return;
        if (base !== null) ring(bases, x, z, 0, bh, r * 1.5, r * 1.22, true);
        ring(cols, x, z, base !== null ? bh - 0.02 : 0, h, r, r * 0.94, false);
      }),
    );
    if (base !== null) this.add(bases.geometry(), base, Q);
    this.add(cols.geometry(), color, Q);
  });
  return this;
}

Object.assign(Builder.prototype, { curvedRoof, eaveSkirt, bracketBand, lattice, moonGate, stepGable, terrace, pillars, coping });
