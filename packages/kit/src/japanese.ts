import * as THREE from 'three';
import { Builder, facingAngle, type Facing, type Opts } from './builder';
// the Chinese methods must be mixed in first: these build on `eaveSkirt`, `lattice` and `coping`
import './chinese';
import { P, mix, tint } from './palette';
import { mulberry32 } from './rng';
import { GEGYO, IDENT, Tris, frame, oniPlaque, prof, q, softEdge, tbar, tbox, tflat, topMatrix, tprism, tstrip, type Frame, type V, type V2 } from './tris';

/**
 * Japanese roofs and details: thatch, the undulating gable, dormer gables, torii, castle stonework,
 * plastered walls, verandas and raised floors, shop curtains. They are methods of `Builder` like the
 * rest (`b.thatchRoof(...)`); tiled, bark and shingle roofs are `b.curvedRoof` with the Japanese
 * options described in chinese.ts. See docs/BUILDING_GUIDE.md, "Japanese roofs and details", and the
 * exemplar packages/region-japan/src/extras/shoin-house.ts.
 */

type Side = '+z' | '-z' | '+x' | '-x';
const SIDES: Side[] = ['+z', '+x', '-z', '-x'];

export interface ThatchRoofOpts extends Opts {
  /**
   * 'yosemune' (hipped, the default), 'kirizuma' (gabled), 'irimoya' (hipped below, with a small
   * smoke gable at each end of the ridge above), 'tent' (a pit house: thatch down to the ground).
   */
  form?: 'yosemune' | 'kirizuma' | 'irimoya' | 'tent';
  /** Eave overhang beyond the wall line (default 0.9; not used by 'tent'). */
  overhang?: number;
  /** Depth of the thatch at the eave (default 0.55; 0.3 to 0.9). */
  thick?: number;
  /** How the eave is trimmed: 'square' (the cut face looks out, the default) or 'sloped' (undercut, so it is seen from below). */
  cut?: 'square' | 'sloped';
  /** Radius of the rounded hips in plan at the eave (default 1.1; for 'tent' three quarters of the shorter half-side; the same as that half-side gives a round house). */
  round?: number;
  /** How much the slopes sink (default 0.06) or, below 0, bulge. */
  sag?: number;
  /** Length of the ridge (default: ends a little steeper than the long slopes). */
  ridgeLen?: number;
  /** 'irimoya': the fraction of the rise at which the hipped end gives way to the smoke gable (default 0.62). */
  gableAt?: number;
  /** Overhang past the gables ('kirizuma' 0.6, 'irimoya' 0.35). */
  verge?: number;
  /**
   * What covers the ridge: 'bamboo' (a roll of bark held by bamboo poles and ties, the default),
   * 'boards' (a board saddle held down by crossed timbers), 'chigi' (a shrine: board ridge, billets
   * across it and tall crossed finials at the ends), 'box' (a plain boxed ridge, for sheet metal) or 'none'.
   */
  ridge?: 'bamboo' | 'boards' | 'chigi' | 'box' | 'none';
  ridgeColor?: number;
  /** Number of billets (katsuogi) across a 'chigi' ridge (default about one a metre). */
  billets?: number;
  /** Colour of the gables ('kirizuma', 'irimoya'; default `P.sugiBoard`). */
  wall?: number;
  /** The thatch cased in sheet metal (farmhouses after about 1960): crisp hips, thin edges, lapped courses. Give the sheet's colour as `color`. */
  cased?: boolean;
  /** A lower roof of tile or board round the walls under the thatch: its depth, fall and colour, how far its top lies below `at`, and the sides that have it. */
  skirt?: { depth?: number; h?: number; color?: number; drop?: number; only?: Side[] };
  /** 'tent': the doorway, a small hood of thatch over it (default 1.0 × 1.5 on the front; false for none). */
  door?: false | { w?: number; h?: number; side?: Side };
  /** 'tent': a little roof over the smoke hole (default true). */
  smoke?: boolean;
  /** 'tent': a low bank of earth heaped round the foot, in this colour. */
  bank?: number;
}

/** Options shared by the two gables that stand on a roof or a porch. */
export interface FrontGableOpts extends Opts {
  facing?: Facing;
  /** Covering thickness (default 0.16), or for bark the depth of a rounded edge as on `curvedRoof`. */
  thick?: number;
  edge?: number;
  edgeColor?: number;
  /** Colour of the bargeboard and pendant (default `P.hinokiAged`; null for none). */
  barge?: number | null;
  bargeH?: number;
  /** The carved pendant at the peak (default true). */
  gegyo?: boolean;
  /** Colour of the gable's infill (default `P.shikkui`; null to leave it open). */
  wall?: number | null;
  /** How far behind the front edge the infill stands (default 0.45). */
  recess?: number;
  /** Colour of the boarded underside (default the bargeboard's). */
  soffit?: number;
  /** Colour of the ridge along the top, ending in a small end tile (default a darker roof colour; null for none). */
  ridge?: number | null;
  /** Height of the ridge (default 0.22). */
  ridgeH?: number;
}

export interface KarahafuOpts extends FrontGableOpts {
  /** A pair of posts (or two pairs) under the front, this high, standing below `at`, tied by a beam. */
  posts?: { h: number; color?: number; r?: number; pairs?: 1 | 2; base?: number | null };
}

export interface ChidoriOpts extends FrontGableOpts {
  /** How much the slopes sink (default 0.25). */
  sag?: number;
  /** Colour of a timber lattice over the infill. */
  grid?: number;
}

export interface ToriiOpts extends Opts {
  /**
   * 'shinmei' (straight round timbers, nothing curved), 'myojin' (a curved top lintel over a second
   * one, the tie beam running through the posts; the default) or 'ryobu' (a myojin whose posts are
   * steadied by small ones front and back, for shallow water and soft ground).
   */
  style?: 'shinmei' | 'myojin' | 'ryobu';
  /** Radius of the posts (default 0.055 × h; stone ones a little stouter). */
  r?: number;
  /** Colour of the cap along the top lintel ('myojin', 'ryobu': black on a vermilion torii, default the main colour). */
  cap?: number;
  /** Colour of the collars at the foot of the posts (black, or stone; none if not given). */
  base?: number;
  /** Colour of the little tablet between the lintels (none if not given). Never written on. */
  tablet?: number;
}

export interface StoneBaseOpts extends Opts {
  /**
   * 'nozura' (undressed field stones, big and uneven: before about 1600), 'uchikomi' (faces and
   * edges knocked flat, small stones packed in the gaps: about 1600 on, the default) or 'kirikomi'
   * (squared blocks fitted close: from the 1620s).
   */
  style?: 'nozura' | 'uchikomi' | 'kirikomi';
  /** How far the foot stands out beyond the top on each battered side (default 0.36 × h). */
  batter?: number;
  /** How hollow the slope is: 0 straight, 1 (default 0.7) the "fan" slope that is nearly upright at the top. */
  curve?: number;
  /** Battered sides (default all four). `['+z']` makes a retaining or moat wall `w` long with flat ends. */
  only?: Side[];
  /** Width of an average stone (default 1.15 nozura, 0.95 uchikomi, 0.9 kirikomi). Bigger is cheaper. */
  stone?: number;
  /** Colour of the long-and-short corner stones (default a lighter `color`). */
  corner?: number;
  /** Colour of the top (default an earthy `color`). */
  top?: number;
  /** Colour of moss on some of the lower stones (none if not given). */
  moss?: number;
  /** Make the top walkable (default true). */
  deck?: boolean;
  seed?: number;
}

export interface PlasterWallOpts extends Opts {
  facing?: Facing;
  /** Body colour (default `P.shikkui`; `P.tsuchikabe` for a bare earth wall). */
  color?: number;
  /** Thickness (default 0.45). */
  t?: number;
  /** Height and colour of the stone footing (defaults 0.35 and `P.ishigaki`; 0 for none). */
  footing?: number;
  footingColor?: number;
  /** What covers the top: 'tile' (default), 'board', 'thatch' or 'none'. It stands on top of h. */
  cap?: 'tile' | 'board' | 'thatch' | 'none';
  capColor?: number;
  /** Colour of black boarding over the lower part of both faces, and how much of the wall it covers (default half). */
  boards?: number;
  boardsTo?: number;
  /** The criss-cross of tile and raised plaster (namako) over this fraction of the wall on both faces. */
  namako?: number;
  /** Horizontal white lines in an earth wall (suji-bei, the wall of a high-ranking temple): how many. */
  lines?: number;
  /** Loopholes along the wall: 'mixed' repeats a tall slot for arrows and a square, a triangle and a circle for guns. */
  loopholes?: 'mixed' | ('slot' | 'square' | 'triangle' | 'round')[];
  /** Spacing of the loopholes (default 2.4) and the height of their sills (default 0.85). */
  loopSpacing?: number;
  loopY?: number;
  /** An opening: its width, position along the wall, height, and a small roofed gate in it (`roof: false` leaves a plain gap; `leaves` closes it with doors). */
  gate?: { w?: number; at?: number; h?: number; roof?: boolean; leaves?: boolean; color?: number };
}

export interface VerandaOpts extends Opts {
  /** The sides that have it (default the front). Neighbouring sides meet at the corner. */
  only?: Side[];
  /** Floor level above `at` (default 0.55). */
  h?: number;
  /** Distance between the posts under the outer edge (default 1.9). */
  spacing?: number;
  /** Colour of a rail round the outer edge (none if not given), open where there are steps. */
  rail?: number;
  railH?: number;
  /** Colour of the foundation stones (default `P.ishigaki`; null for none). */
  stones?: number | null;
  /** Colour of the posts (default `color`). */
  post?: number;
  /** Steps up to it: a side, an offset along it, a width; a single stone (`kind: 'stone'`) or timber treads. */
  steps?: { side?: Side; at?: number; w?: number; kind?: 'stone' | 'timber'; color?: number }[];
}

export interface RaisedFloorOpts extends Opts {
  /** Post lines across and along (default evenly spaced about 1.9 m apart). */
  xs?: number[];
  zs?: number[];
  /** Post radius (default 0.13). */
  r?: number;
  /** Square posts instead of round (default false). */
  square?: boolean;
  /** Carry the posts on above the floor to this height over `at`, to hold up the roof (the outer ones only). */
  postsTo?: number;
  postColor?: number;
  /** Colour of rat guards: discs (or squares) of board on the post tops under the floor (none if not given). */
  guards?: number;
  /** Colour of foundation stones under the posts (none: the posts are set in the ground). */
  stones?: number;
  /** Floor thickness (default 0.14). */
  thick?: number;
  /** A way up: a notched log or plank 'ladder', or timber 'steps', at a side. */
  ladder?: { side?: Side; at?: number; kind?: 'ladder' | 'steps'; w?: number; color?: number };
}

export interface NorenOpts extends Opts {
  facing?: Facing;
  /** Number of cloth panels (default about one per 0.4 m). */
  panels?: number;
  /** Colour of the crest (default `P.shikkui`), and its form ('ring', 'diamond', 'bars', 'dot' or 'none'; default 'ring'). */
  crestColor?: number;
  crest?: 'ring' | 'diamond' | 'bars' | 'dot' | 'none';
  /** Put the crest on every panel, or one large across the middle (default). */
  crestEach?: boolean;
  /** Lean the foot out this far: the long sun-screen (hiyoke) pegged down in front of a shop (default 0). */
  out?: number;
  /** Colour of the bamboo pole it hangs from (default `P.bamboo`). */
  pole?: number;
}

declare module './builder' {
  interface Builder {
    /**
     * A thick thatched roof over a w (X) × d (Z) rectangle at the wall line, rising h from `at` (the
     * wall top) to the ridge; the thatch adds `thick` on top. Hipped, gabled, hip-and-gable with
     * smoke gables, or ('tent') a pit house whose thatch reaches the ground: there `at` is the ground,
     * w × d the outside of the foot and h the whole height. The ridge runs along the longer side.
     * 230 to 500 triangles.
     */
    thatchRoof(w: number, d: number, h: number, color: number, o?: ThatchRoofOpts): this;
    /**
     * The undulating gable (karahafu): a roof w across and d deep, running back from its front
     * edge, whose curve rises h, convex in the middle and concave to the ends. `at` is the centre of
     * the w × d rectangle at the level of the eaves, which face the sides; the front looks along
     * `facing`. Over a porch give `posts`; as a gable on a roof's eave let its back run into the
     * slope behind. About 370 triangles, 500 with posts.
     */
    karahafu(w: number, d: number, h: number, color: number, o?: KarahafuOpts): this;
    /**
     * A triangular dormer gable (chidori-hafu) w across, d deep and h high to stand on a roof slope:
     * set `at` (the centre of its w × d base) so that the front stands on the slope, and make d long
     * enough for the back to run into it. `curvedRoofHeight` gives the height of a slope. It is also
     * the plain gabled porch roof. About 240 triangles.
     */
    chidori(w: number, d: number, h: number, color: number, o?: ChidoriOpts): this;
    /**
     * A shrine gateway: w between the centres of the posts, h to the top of the lintel, facing +Z.
     * Nothing blocks a walker except the building's bounding box: call `b.collider` (or
     * `b.noCollide()`) on a building made of little else. About 80 (shinmei), 470 (myojin) or 600 (ryobu) triangles.
     */
    torii(w: number, h: number, color: number, o?: ToriiOpts): this;
    /**
     * Battered castle stonework whose TOP is a w × d rectangle, h above `at` (the foot): keep and
     * turret bases, and with `only: ['+z']` a moat or terrace wall w long. The foot stands out
     * `batter` further on each battered side (see `stoneBaseFoot`). The top is solid and walkable.
     * Each stone costs 2 triangles: a 9 × 8 × 4.5 m base is 500 to 1,000.
     */
    stoneBase(w: number, d: number, h: number, color: number, o?: StoneBaseOpts): this;
    /**
     * A boundary or castle wall of earth and plaster `len` long (along X, facing `facing`) and h high
     * to the underside of its coping, on a stone footing. Loopholes, black boarding, namako
     * pattern, a gate. `at` is the middle of its foot. About 60 triangles plain; loopholes about 30 each.
     */
    plasterWall(len: number, h: number, o?: PlasterWallOpts): this;
    /**
     * The criss-cross of dark square tiles and raised white joints (namako) on a wall surface w × h:
     * placed like `panel` (`at` the bottom centre on the surface, `facing`). `color` is the tile,
     * `joint` the plaster, `cell` the diagonal of a tile (default 0.62).
     */
    namako(w: number, h: number, color: number, o?: Opts & { facing?: Facing; joint?: number; cell?: number }): this;
    /**
     * A raised timber veranda (engawa) `depth` wide along chosen sides of a w × d building, on short
     * posts, its floor `h` above `at` (the centre of the building on the ground). Walkable.
     */
    veranda(w: number, d: number, depth: number, color: number, o?: VerandaOpts): this;
    /**
     * A board floor w × d standing on posts, its top h above `at`: a raised granary or shrine (tall
     * posts, rat guards, a ladder), or the floor of an ordinary timber house (low posts on stones).
     * Walkable.
     */
    raisedFloor(w: number, d: number, h: number, color: number, o?: RaisedFloorOpts): this;
    /**
     * A shop curtain (noren) w × h of split cloth panels hanging from a pole, with an abstract crest.
     * `at` is the bottom centre of the cloth; it hangs just clear of a surface facing `facing`. With
     * `out` it is the long sun-screen pegged down in front of a shop.
     */
    noren(w: number, h: number, color: number, o?: NorenOpts): this;
  }
}

// ------------------------------------------------------------------ thatchRoof

/** A rounded rectangle in plan, half-sides A × C with corner radius R, `k` segments to a corner, at height y. */
function ring(A: number, C: number, R: number, k: number, y: number): V[] {
  const r = Math.max(0.001, Math.min(R, A, C));
  const out: V[] = [];
  const corners: [number, number, number][] = [[1, 1, 0], [1, -1, 1], [-1, -1, 2], [-1, 1, 3]];
  for (const [sx, sz, i] of corners) {
    for (let j = 0; j <= k; j++) {
      // clockwise seen from above, from +z round to +x
      const a = (i + (k ? j / k : 0.5)) * (Math.PI / 2);
      out.push([sx * (A - r) + Math.sin(a) * r * (k ? 1 : Math.SQRT2), y, sz * (C - r) + Math.cos(a) * r * (k ? 1 : Math.SQRT2)]);
    }
  }
  return out;
}

function loft(T: Tris, a: V[], b: V[]) {
  for (let i = 0; i < a.length; i++) {
    const j = (i + 1) % a.length;
    T.quad(a[i], a[j], b[j], b[i]);
  }
}

/** The section of a gabled thatch: half-span c at y0 = 0, ridge h, `ov` of eave, thickness t. [z, y] pairs, closed. */
function thatchSection(c: number, h: number, ov: number, t: number, sag: number, undercut: number): V2[] {
  const s = h / c;
  const under: V2[] = [[0, h], [c, 0], [c + ov - undercut, -(ov - undercut) * s * 0.85]];
  const yl = -ov * s * 0.85;
  const over: V2[] = [[c + ov, yl + t * 0.6], [c + ov - t * 0.15, yl + t]];
  const y3 = yl + t, top = h + t;
  for (const u of [0.35, 0.7]) over.push([(c + ov - t * 0.15) * (1 - u), y3 + (top - y3) * prof(u, sag)]);
  const right = [...under.slice(1), ...over];
  const pts: V2[] = [[0, h], ...right, [0, top]];
  for (const [z, y] of [...right].reverse()) pts.push([-z, y]);
  return pts;
}

function ridgeCover(b: Builder, kind: NonNullable<ThatchRoofOpts['ridge']>, L: number, y: number, slope: number, color: number | undefined, o: Opts | undefined, billets?: number) {
  if (kind === 'none' || L < 0.05) return;
  const Q = q(o);
  const half = Math.atan(slope); // pitch of the slopes under the saddle
  const down = (s: number): V2 => [Math.cos(half) * s, -Math.sin(half) * s];
  if (kind === 'box') {
    const T = new Tris();
    const [z, dy] = down(0.42);
    tprism(T, (u, v, w) => [w, y + v, u], [[-z, dy + 0.02], [-z * 0.75, dy + 0.3], [-0.14, 0.22], [0.14, 0.22], [z * 0.75, dy + 0.3], [z, dy + 0.02]], -L - 0.12, L + 0.12);
    b.add(T.geometry(), color ?? P.steel, Q);
    return;
  }
  const saddle = new Tris();
  const trim = new Tris();
  if (kind === 'bamboo') {
    const [z, dy] = down(0.8);
    const sec: V2[] = [[-z, dy - 0.05], [-z * 1.02, dy + 0.12], [-z * 0.45, dy * 0.45 + 0.2], [-0.12, 0.16], [0.12, 0.16], [z * 0.45, dy * 0.45 + 0.2], [z * 1.02, dy + 0.12], [z, dy - 0.05]];
    tprism(saddle, (u, v, w) => [w, y + v, u], sec, -L - 0.1, L + 0.1);
    b.add(saddle.geometry(), color ?? P.hiwada, Q);
    // bamboo poles along it, and ties across
    for (const [z1, y1] of [[z * 0.62, dy * 0.62 + 0.2], [z * 0.95, dy * 0.95 + 0.14]] as V2[]) {
      for (const s of [1, -1]) tbox(trim, IDENT, -L - 0.2, L + 0.2, y + y1, y + y1 + 0.09, s * z1 - 0.045, s * z1 + 0.045, true, false);
    }
    tbox(trim, IDENT, -L - 0.2, L + 0.2, y + 0.14, y + 0.26, -0.07, 0.07, true, false);
    const n = Math.max(2, Math.round((L * 2) / 1.1));
    for (let i = 0; i <= n; i++) {
      const x = -L + 0.12 + ((L * 2 - 0.24) * i) / n;
      for (const s of [1, -1]) {
        const p: V2[] = [[0, 0.2], [z * 0.45, dy * 0.45 + 0.23], [z * 1.04, dy + 0.15]];
        for (let k = 0; k < 2; k++) trim.quad([x - 0.05, y + p[k][1], s * p[k][0]], [x + 0.05, y + p[k][1], s * p[k][0]], [x + 0.05, y + p[k + 1][1], s * p[k + 1][0]], [x - 0.05, y + p[k + 1][1], s * p[k + 1][0]]);
      }
    }
    b.add(trim.geometry(), P.bamboo, Q);
    return;
  }
  // boards: two planks over the ridge and a cap
  const col = color ?? P.sugiBoard;
  const [z, dy] = down(0.75);
  tprism(saddle, (u, v, w) => [w, y + v, u], [[-z, dy + 0.02], [-z, dy + 0.12], [-0.16, 0.13], [-0.16, 0.24], [0.16, 0.24], [0.16, 0.13], [z, dy + 0.12], [z, dy + 0.02]], -L - 0.1, L + 0.1);
  b.add(saddle.geometry(), col, Q);
  const cross = (x: number, below: number, above: number, w: number) => {
    // two timbers crossing over the ridge, each lying on its slope
    for (const s of [1, -1]) {
      const [zb, yb] = down(below);
      const [za, ya] = down(-above);
      const f: Frame = (a, yy, zz) => [x + s * (w / 2 + 0.005) + zz, y + 0.17 + yy, s * a];
      const p0: V2 = [zb, yb], p1: V2 = [za, ya];
      const nx = Math.sin(half) * w * 0.7, ny = Math.cos(half) * w * 0.7;
      tprism(trim, (u, v, ww) => f(u, v, ww), [[p0[0], p0[1]], [p0[0] + nx, p0[1] + ny], [p1[0] + nx, p1[1] + ny], [p1[0], p1[1]]], -w / 2, w / 2);
    }
  };
  if (kind === 'boards') {
    const n = Math.max(1, Math.round((L * 2) / 1.5));
    for (let i = 0; i <= n; i++) cross(-L + 0.35 + ((L * 2 - 0.7) * i) / n, 1.0, 0.45, 0.13);
  } else {
    // a shrine: crossed finials at the ends, round billets lying across the ridge between them
    for (const s of [1, -1]) cross(s * (L - 0.05), 0.5, 1.35, 0.16);
    const n = billets ?? Math.max(2, Math.round(L * 1.7));
    for (let i = 0; i < n; i++) {
      const x = n === 1 ? 0 : -L * 0.74 + (L * 1.48 * i) / (n - 1);
      for (let j = 0; j < 6; j++) {
        const a0 = (j / 6) * Math.PI * 2, a1 = ((j + 1) / 6) * Math.PI * 2;
        const p = (a: number, zz: number): V => [x + Math.cos(a) * 0.12, y + 0.35 + Math.sin(a) * 0.12, zz];
        trim.quad(p(a0, -0.5), p(a1, -0.5), p(a1, 0.5), p(a0, 0.5));
        for (const zz of [-0.5, 0.5]) trim.tri([x, y + 0.35, zz], p(a0, zz), p(a1, zz));
      }
    }
  }
  b.add(trim.geometry(), tint(col, 0.04), Q);
}

function thatchRoof(this: Builder, w: number, d: number, h: number, color: number, o?: ThatchRoofOpts): Builder {
  const form = o?.form ?? 'yosemune';
  const swap = d > w;
  const a = (swap ? d : w) / 2;
  const c = (swap ? w : d) / 2;
  const cased = o?.cased ?? false;
  const t = o?.thick ?? (cased ? 0.32 : 0.55);
  const sag = Math.max(-0.4, Math.min(0.6, o?.sag ?? (cased ? 0 : 0.06)));
  const k = cased ? 0 : 3;
  const s = h / c;
  const Q = q(o);
  const T = new Tris();
  // the frame has its ridge along X; sides asked for by name are turned with it
  const turn = swap ? Math.PI / 2 : 0;
  this.group({ at: o?.at, rotY: (o?.rotY ?? 0) + turn, rot: o?.rot }, () => {
    if (form === 'tent') {
      const R = o?.round ?? c * 0.75;
      const r = o?.ridgeLen !== undefined ? o.ridgeLen / 2 : Math.max(0.3, a - c * 0.92);
      const cr = 0.22;
      const rows: V[][] = [ring(a, c, R, k, 0), ring(a - t * 0.1, c - t * 0.1, R, k, t * 0.7), ring(a - t * 0.45, c - t * 0.45, R, k, t * 1.15)];
      for (const u of [0.3, 0.62, 1]) {
        const y = t * 1.15 + (h - t * 1.15) * prof(u, sag);
        rows.push(ring((a - t * 0.45) * (1 - u) + r * u, (c - t * 0.45) * (1 - u) + cr * u, R * (1 - u) + cr * u, k, y));
      }
      for (let i = 0; i + 1 < rows.length; i++) loft(T, rows[i], rows[i + 1]);
      const top = rows[rows.length - 1];
      for (let i = 0; i < top.length; i++) T.tri(top[i], top[(i + 1) % top.length], [Math.sign(top[i][0]) * (r - cr) * 0.9, h + cr, 0]);
      this.add(T.geometry(), color, Q);
      if (o?.bank !== undefined) {
        const B = new Tris();
        const g = [ring(a + 0.85, c + 0.85, R + 0.85, k, 0), ring(a + 0.45, c + 0.45, R + 0.45, k, 0.3), ring(a - 0.1, c - 0.1, R, k, 0.34)];
        loft(B, g[0], g[1]);
        loft(B, g[1], g[2]);
        this.add(B.geometry(), o.bank, Q);
      }
      // the doorway: a thatched hood running out of the slope, dark inside
      if (o?.door !== false) {
        const dw = o?.door?.w ?? 1.0, dh = o?.door?.h ?? 1.5;
        const ang = facingAngle(o?.door?.side ?? '+z') - turn;
        const reach = Math.abs(Math.sin(ang)) > 0.7 ? a : c;
        const back = Math.abs(Math.sin(ang)) > 0.7 ? (a - r) : c;
        const hoodH = dw * 0.55;
        const z1 = reach + 0.35;
        const z0 = reach - (back * (dh + hoodH + 0.3)) / h - 0.2;
        this.group({ rotY: ang }, () => {
          const H = new Tris();
          tprism(H, (u, v, ww) => [u, dh + v, ww], thatchSection(dw / 2 + 0.12, hoodH, 0.35, t * 0.55, 0, 0.1), z0, z1);
          this.add(H.geometry(), color, Q);
          const F = new Tris();
          for (const e of [1, -1]) tbox(F, IDENT, e * (dw / 2 + 0.08) - 0.08, e * (dw / 2 + 0.08) + 0.08, 0, dh + 0.06, z1 - 0.42, z1 - 0.26, true, false);
          tbox(F, IDENT, -dw / 2 - 0.16, dw / 2 + 0.16, dh, dh + 0.14, z1 - 0.4, z1 - 0.28, true, true);
          this.add(F.geometry(), P.bark, Q);
          const C2 = new Tris();
          for (const e of [1, -1]) tbox(C2, IDENT, e * (dw / 2 + 0.12) - 0.1, e * (dw / 2 + 0.12) + 0.1, 0, dh, z0, z1 - 0.42, true, false);
          this.add(C2.geometry(), tint(color, -0.06), Q);
          const K = new Tris();
          K.quad([-dw / 2 - 0.1, 0, z1 - 0.6], [dw / 2 + 0.1, 0, z1 - 0.6], [dw / 2 + 0.1, dh, z1 - 0.6], [-dw / 2 - 0.1, dh, z1 - 0.6]);
          K.tri([-dw / 2 - 0.1, dh, z1 - 0.6], [dw / 2 + 0.1, dh, z1 - 0.6], [0, dh + hoodH, z1 - 0.6]);
          this.add(K.geometry(), P.black, { ...Q, jitter: false });
        });
      }
      if (o?.smoke ?? true) {
        // a small gabled cap riding on the ridge, open at its ends
        const L = Math.max(0.55, r * 0.8);
        const S2 = new Tris();
        tprism(S2, (u, v, ww) => [ww, h - 0.3 + v, u], thatchSection(0.42, 0.5, 0.35, t * 0.45, 0, 0.08), -L - 0.25, L + 0.25);
        this.add(S2.geometry(), tint(color, -0.03), Q);
        const K = new Tris();
        for (const e of [1, -1]) tflat(K, (u, v, ww) => [e * ww, h - 0.3 + v, u], [[-0.42, -0.2], [0.42, -0.2], [0.42, 0], [0, 0.5], [-0.42, 0]], L);
        this.add(K.geometry(), P.black, { ...Q, jitter: false });
        ridgeCover(this, o?.ridge ?? 'none', L + 0.25, h - 0.3 + 0.5 + t * 0.45, 1.2, o?.ridgeColor, o);
      } else ridgeCover(this, o?.ridge ?? 'bamboo', r + 0.1, h, h / c, o?.ridgeColor, o);
      return;
    }

    const ov = o?.overhang ?? 0.9;
    const under = (o?.cut ?? 'square') === 'square' ? t * 0.3 : t * 0.95;
    const top = h + t;
    let L = a;
    if (form === 'kirizuma') {
      const verge = o?.verge ?? 0.6;
      tprism(T, (u, v, ww) => [ww, v, u], thatchSection(c, h, ov, t, sag, under), -a - verge, a + verge);
      this.add(T.geometry(), color, Q);
      const G = new Tris();
      for (const e of [1, -1]) tflat(G, (u, v, ww) => [e * ww, v, u], [[-c, 0], [c, 0], [0, h]], a - 0.04);
      this.add(G.geometry(), o?.wall ?? P.sugiBoard, Q);
      L = a + verge;
    } else {
      const R0 = cased ? 0 : (o?.round ?? 1.1);
      const r = o?.ridgeLen !== undefined ? o.ridgeLen / 2 : Math.max(0.3, a - c * 0.8);
      const cr = 0.12;
      const yl = -ov * s * 0.85;
      const A3 = a + ov - t * 0.15, C3 = c + ov - t * 0.15, y3 = yl + t;
      const at = (u: number): V[] => ring(A3 * (1 - u) + r * u, C3 * (1 - u) + cr * u, Math.max(0.02, R0 * (1 - u * 0.75)), k, y3 + (top - y3) * prof(u, sag));
      const rows: V[][] = [ring(a, c, 0.02, k, 0), ring(a + ov - under, c + ov - under, R0, k, yl + under * s * 0.85), ring(a + ov, c + ov, R0, k, yl + t * 0.6)];
      const ug = form === 'irimoya' ? Math.min(0.9, Math.max(0.3, o?.gableAt ?? 0.62)) : 1;
      const us = [0, 0.33, 0.66].map((u) => u * ug);
      if (cased) {
        // lapped sheets: each course steps out a little over the one below
        us.splice(0, 3, 0, 0.2 * ug, 0.4 * ug, 0.6 * ug, 0.8 * ug);
        us.forEach((u, i) => {
          rows.push(at(u));
          const nu = us[i + 1] ?? ug;
          rows.push(at(nu).map(([x, y, z]) => [x, y - 0.055, z] as V));
        });
        rows.push(at(ug));
      } else rows.push(...us.map(at), at(ug));
      // the trimmed eave shows the cut ends of the reed, lighter than the weathered top
      const E = cased ? T : new Tris();
      for (let i = 0; i + 1 < rows.length; i++) loft(i < 2 ? E : T, rows[i], rows[i + 1]);
      if (!cased) this.add(E.geometry(), tint(color, 0.05), Q);
      if (form === 'irimoya') {
        // the gabled top: its slopes carry on in the plane of the hipped part, over a small gable at each end
        const xg = A3 * (1 - ug) + r * ug - 0.12;
        const verge = o?.verge ?? 0.35;
        const cg = C3 * (1 - ug) + cr * ug;
        const yg = y3 + (top - y3) * prof(ug, sag);
        const slopeAt = (u: number): V2 => [C3 * (1 - u) + cr * u, y3 + (top - y3) * prof(u, sag)];
        const lo = slopeAt(Math.max(0, ug - 0.1)), mid = slopeAt((ug + 1) / 2), hi = slopeAt(1);
        const th = t * 0.62;
        const out: V2[] = [lo, [cg, yg], mid, [0, hi[1] + 0.02]];
        const inn: V2[] = [[0, hi[1] - th * 1.25], [cg - th * 0.8, yg - th * 0.45], [lo[0] - th * 0.8, lo[1] - th * 0.45]];
        const sec: V2[] = [...out, ...out.slice(0, -1).reverse().map(([z, y]) => [-z, y] as V2), ...inn.slice(1).reverse().map(([z, y]) => [-z, y] as V2), ...inn];
        tprism(T, (u, v, ww) => [ww, v, u], sec, -xg - verge - 0.12, xg + verge + 0.12);
        const G = new Tris(), K = new Tris();
        const yb = lo[1] - 0.05;
        for (const e of [1, -1]) {
          tflat(G, (u, v, ww) => [e * ww, v, u], [[-cg, yb], [cg, yb], [0, hi[1] - th]], xg);
          // the smoke hole, with a bar or two across it
          const m = 0.55;
          tflat(K, (u, v, ww) => [e * ww, v, u], [[-cg * m, yg + 0.02], [cg * m, yg + 0.02], [0, yg + (hi[1] - th - yg) * (m + 0.14)]], xg + 0.025);
          for (const z of [-0.5, 0, 0.5]) tbox(G, IDENT, Math.min(e * (xg + 0.02), e * (xg + 0.07)), Math.max(e * (xg + 0.02), e * (xg + 0.07)), yg, yg + (hi[1] - th - yg) * (m + 0.14) * (1 - Math.abs(z)), z * cg * m - 0.035, z * cg * m + 0.035, true, false);
        }
        this.add(T.geometry(), color, Q);
        this.add(G.geometry(), o?.wall ?? P.sugiBoard, Q);
        this.add(K.geometry(), P.black, { ...Q, jitter: false });
        L = xg + verge + 0.12;
      } else {
        const last = rows[rows.length - 1];
        for (let i = 1; i + 1 < last.length; i++) T.tri(last[0], last[i], last[i + 1]);
        this.add(T.geometry(), color, Q);
        L = r;
      }
    }
    ridgeCover(this, o?.ridge ?? (cased ? 'box' : 'bamboo'), L, top - 0.02, (top + ov * s) / (c + ov), o?.ridgeColor ?? (cased ? tint(color, -0.05) : undefined), o, o?.billets);
  });
  if (o?.skirt && form !== 'tent') {
    const sk = o.skirt;
    const ov = o?.overhang ?? 0.9;
    const sh = sk.h ?? 0.5;
    const drop = sk.drop ?? ov * s * 0.85 - 0.05;
    this.group({ at: o?.at, rotY: o?.rotY, rot: o?.rot }, () => {
      this.eaveSkirt(w, d, sk.depth ?? ov + 0.5, sh, sk.color ?? P.ibushiTile, { at: [0, -drop - sh, 0], only: sk.only, sag: 0.1, hips: true, ridgeColor: tint(sk.color ?? P.ibushiTile, -0.06), soffit: P.sugiBoard });
    });
  }
  return this;
}

// ------------------------------------------------------------------ karahafu and chidori

/** The curve of a karahafu from its middle (0) to its end (1): 1 at the crown, 0 at the end, with a slight lift at the tip. */
function waveY(s: number): number {
  const c = (1 + Math.cos(Math.PI * Math.pow(s, 1.12))) / 2;
  return c + 0.07 * Math.pow(s, 7);
}

/** A roof running back from a front edge that follows `line` ([x, y] from left to right). Shared by the two gables. */
function frontGable(b: Builder, line: V2[], d: number, color: number, wallBase: number, o: FrontGableOpts | undefined, bargeDefault: number, extra: (T: Tris, zWall: number) => void, gridColor: number | undefined) {
  const edge = o?.edge;
  const t = o?.thick ?? edge ?? 0.16;
  const Q = q(o);
  const barge = o?.barge === undefined ? P.hinokiAged : o.barge;
  const z0 = -d / 2, z1 = d / 2;
  const n = line.length;
  const mid = (n - 1) / 2;
  const top = line.map(([x, y]) => [x, y + t] as V2);
  const roof = new Tris(), edges = new Tris(), under = new Tris(), boards = new Tris(), ridge = new Tris();
  const dep = edge ?? t + 0.04;
  for (let i = 0; i + 1 < n; i++) {
    const a = top[i], c = top[i + 1];
    roof.quad([a[0], a[1], z1], [c[0], c[1], z1], [c[0], c[1], z0], [a[0], a[1], z0]);
    under.quad([a[0], a[1] - dep, z1 - 0.02], [c[0], c[1] - dep, z1 - 0.02], [c[0], c[1] - dep, z0], [a[0], a[1] - dep, z0]);
  }
  const front = top.map(([x, y]) => [x, y, z1] as V);
  const sides: [V[], V2][] = [[[[top[0][0], top[0][1], z1], [top[0][0], top[0][1], z0]], [-1, 0]], [[[top[n - 1][0], top[n - 1][1], z1], [top[n - 1][0], top[n - 1][1], z0]], [1, 0]]];
  if (edge !== undefined) {
    softEdge(edges, front, [0, 1], edge, [[-1, 0], [1, 0]]);
    for (const [l, out] of sides) softEdge(edges, l, out, edge, [[0, 1], null]);
  } else {
    for (const l of [front, sides[0][0], sides[1][0]]) for (let i = 0; i + 1 < l.length; i++) roof.quad(l[i], l[i + 1], [l[i + 1][0], l[i + 1][1] - dep, l[i + 1][2]], [l[i][0], l[i][1] - dep, l[i][2]]);
  }
  if (barge !== null) {
    // the bargeboard follows the curve, set a little back under the edge
    const bh = o?.bargeH ?? bargeDefault;
    const zb = z1 - (edge !== undefined ? 0.12 : 0.05);
    const H = (i: number) => bh * (i === 0 || i === n - 1 ? 0.7 : 1);
    for (let i = 0; i + 1 < n; i++) {
      const a = top[i], c = top[i + 1];
      const p = (v: V2, dy: number, z: number): V => [v[0], v[1] - dep + 0.02 - dy, z];
      boards.quad(p(a, 0, zb), p(c, 0, zb), p(c, H(i + 1), zb), p(a, H(i), zb));
      boards.quad(p(a, H(i), zb), p(c, H(i + 1), zb), p(c, H(i + 1), zb - 0.08), p(a, H(i), zb - 0.08));
      boards.quad(p(a, 0, zb - 0.08), p(c, 0, zb - 0.08), p(c, H(i + 1), zb - 0.08), p(a, H(i), zb - 0.08));
    }
    if (o?.gegyo ?? true) {
      const k = bh * 0.85;
      const ym = top[Math.round(mid)][1] - dep - bh * 0.5;
      tprism(boards, (u, v, ww) => [u, v, ww], GEGYO.map(([u, v]) => [u * k * 1.15, ym + v * k * 0.85] as V2), zb - 0.05, zb + 0.05);
    }
  }
  const zw = z1 - (o?.recess ?? 0.45);
  const wall = o?.wall === undefined ? P.shikkui : o.wall;
  if (wall !== null) {
    const W = new Tris();
    const pts: V2[] = top.filter(([, y]) => y - dep > wallBase + 0.02).map(([x, y]) => [x, y - dep]);
    if (pts.length > 2) {
      const lift = (p: V2): V2 => [p[0], wallBase];
      tflat(W, (u, v, ww) => [u, v, ww], [lift(pts[0]), lift(pts[pts.length - 1]), ...[...pts].reverse()], zw);
      b.add(W.geometry(), wall, Q);
      if (gridColor !== undefined) {
        const f: Frame = (x, y, z) => [x, y, zw + z];
        const x0 = pts[0][0], x1 = pts[pts.length - 1][0];
        const yAt = (x: number) => {
          for (let i = 0; i + 1 < pts.length; i++) if (x >= pts[i][0] && x <= pts[i + 1][0]) return pts[i][1] + ((pts[i + 1][1] - pts[i][1]) * (x - pts[i][0])) / Math.max(1e-6, pts[i + 1][0] - pts[i][0]);
          return wallBase;
        };
        const g = new Tris();
        const nx = Math.max(2, Math.round((x1 - x0) / 0.32));
        for (let i = 1; i < nx; i++) {
          const x = x0 + ((x1 - x0) * i) / nx;
          tbar(g, f, x, wallBase, x, yAt(x), 0.06, 0, 0.05);
        }
        const yTop = Math.max(...pts.map((p) => p[1]));
        const ny = Math.max(1, Math.floor((yTop - wallBase) / 0.36));
        for (let j = 1; j <= ny; j++) {
          const y = wallBase + ((yTop - wallBase) * j) / (ny + 1);
          let x = x1;
          while (x > 0 && yAt(x) < y) x -= 0.02;
          tbar(g, f, -x, y, x, y, 0.05, 0, 0.04);
        }
        b.add(g.geometry(), gridColor, Q);
      }
    }
  }
  extra(boards, zw);
  b.add(roof.geometry(), color, Q);
  b.add(under.geometry(), o?.soffit ?? barge ?? color, Q);
  if (!edges.empty) b.add(edges.geometry(), o?.edgeColor ?? tint(color, 0.06), Q);
  if (!boards.empty) b.add(boards.geometry(), barge ?? P.hinokiAged, Q);
  if (o?.ridge !== null) {
    const rh = o?.ridgeH ?? 0.22;
    const yr = top[Math.round(mid)][1];
    tstrip(ridge, [[0, yr, z1 - 0.1], [0, yr, z0]], rh * 1.5, rh, 0.1);
    oniPlaque(ridge, [0, yr - 0.02, z1 - 0.08], 0, 1, rh * 1.5);
    if (edge === undefined) {
      // on a tiled gable a low ridge follows the front edge as well
      tstrip(ridge, top.map(([x, y]) => [x, y, z1 - 0.16] as V), 0.2, 0.1, 0.05);
    }
    b.add(ridge.geometry(), o?.ridge ?? tint(color, -0.07), Q);
  }
}

function karahafu(this: Builder, w: number, d: number, h: number, color: number, o?: KarahafuOpts): Builder {
  const N = 16;
  const line: V2[] = [];
  for (let i = 0; i <= N; i++) {
    const x = (i / N) * 2 - 1;
    line.push([(x * w) / 2, h * waveY(Math.abs(x))]);
  }
  this.group({ at: o?.at, rotY: facingAngle(o?.facing) + (o?.rotY ?? 0), rot: o?.rot }, () => {
    const ps = o?.posts;
    frontGable(this, line, d, color, 0.02, o, 0.26, (T, zw) => {
      if (!ps) return;
      // the beam under the infill, with a rounded-shouldered strut on it (kaerumata)
      const k = h * 0.32;
      tprism(T, (u, v, ww) => [u, v, ww], [[-k * 1.7, 0], [k * 1.7, 0], [k * 1.35, k * 0.3], [k * 0.6, k * 0.75], [k * 0.35, k * 1.1], [-k * 0.35, k * 1.1], [-k * 0.6, k * 0.75], [-k * 1.35, k * 0.3]], zw + 0.02, zw + 0.12);
    }, undefined);
    if (ps) {
      const r = ps.r ?? 0.12;
      const col = ps.color ?? P.hinokiAged;
      const X = w / 2 - Math.max(0.35, w * 0.12);
      const zf = d / 2 - (o?.recess ?? 0.45);
      const zs = ps.pairs === 2 ? [zf, -d / 2 + 0.45] : [zf];
      const F = new Tris(), S = new Tris();
      for (const z of zs) {
        for (const s of [1, -1]) {
          tbox(F, IDENT, s * X - r, s * X + r, -ps.h, 0, z - r, z + r, true, false);
          tbox(S, IDENT, s * X - r * 1.7, s * X + r * 1.7, -ps.h, -ps.h + 0.14, z - r * 1.7, z + r * 1.7, true, false);
        }
        // the slightly arched tie beam between the posts, its ends run through
        tprism(F, (u, v, ww) => [u, v, ww], [[-X - 0.32, -0.42], [-X, -0.42], [-X * 0.5, -0.36], [X * 0.5, -0.36], [X, -0.42], [X + 0.32, -0.42], [X + 0.32, -0.16], [-X - 0.32, -0.16]], z - r * 0.8, z + r * 0.8);
        tbox(F, IDENT, -w / 2 + 0.1, w / 2 - 0.1, -0.06, 0.1, z - r * 0.9, z + r * 0.9, true, true);
      }
      for (const s of [1, -1]) tbox(F, IDENT, s * X - r * 0.8, s * X + r * 0.8, -0.1, 0.08, -d / 2, zf, false, true);
      this.add(F.geometry(), col, q(o));
      if (ps.base !== null) this.add(S.geometry(), ps.base ?? P.ishigaki, q(o));
    }
  });
  return this;
}

function chidori(this: Builder, w: number, d: number, h: number, color: number, o?: ChidoriOpts): Builder {
  const sag = o?.sag ?? 0.25;
  const line: V2[] = [];
  const n = 4;
  for (let i = -n; i <= n; i++) line.push([(i / n) * (w / 2), h * prof(1 - Math.abs(i) / n, sag)]);
  this.group({ at: o?.at, rotY: facingAngle(o?.facing) + (o?.rotY ?? 0), rot: o?.rot }, () => {
    frontGable(this, line, d, color, 0, o, 0.24, () => {}, o?.grid);
  });
  return this;
}

// ------------------------------------------------------------------ torii

function torii(this: Builder, w: number, h: number, color: number, o?: ToriiOpts): Builder {
  const style = o?.style ?? 'myojin';
  const r = o?.r ?? h * 0.055;
  const T = new Tris(), C = new Tris(), B = new Tris();
  const post = (x0: number, z0: number, y0: number, x1: number, z1: number, y1: number, rr: number, tgt = T, segs = 8) => {
    const p = (x: number, z: number, y: number, k: number, a: number): V => [x + Math.sin(a) * k, y, z + Math.cos(a) * k];
    for (let j = 0; j < segs; j++) {
      const a0 = (j / segs) * Math.PI * 2, a1 = ((j + 1) / segs) * Math.PI * 2;
      tgt.quad(p(x0, z0, y0, rr, a0), p(x0, z0, y0, rr, a1), p(x1, z1, y1, rr * 0.92, a1), p(x1, z1, y1, rr * 0.92, a0));
    }
  };
  this.group({ at: o?.at, rotY: o?.rotY, rot: o?.rot }, () => {
    if (style === 'shinmei') {
      const X = w / 2;
      for (const s of [1, -1]) post(s * X, 0, 0, s * X, 0, h - r * 1.6, r);
      // a round log across the top and a square tie between the posts
      const L = X + Math.max(0.5, w * 0.17), y = h - r * 0.95;
      const p = (x: number, a: number): V => [x, y + Math.cos(a) * r * 0.95, Math.sin(a) * r * 0.95];
      for (let j = 0; j < 8; j++) {
        const a0 = (j / 8) * Math.PI * 2, a1 = ((j + 1) / 8) * Math.PI * 2;
        T.quad(p(-L, a0), p(L, a0), p(L, a1), p(-L, a1));
        for (const s of [1, -1]) T.tri([s * L, y, 0], p(s * L, a0), p(s * L, a1));
      }
      tbox(T, IDENT, -X, X, h * 0.76, h * 0.76 + r * 1.3, -r * 0.42, r * 0.42, true, true);
    } else {
      const lean = h * 0.035;
      const X = w / 2;
      const hl = r * 3.1; // depth of the two lintels together
      const yl = h - hl;
      for (const s of [1, -1]) {
        post(s * (X + lean / 2), 0, 0, s * (X - lean / 2), 0, yl + 0.05, r);
        if (o?.base !== undefined) post(s * (X + lean / 2), 0, 0, s * (X + lean / 2 - 0.02), 0, h * 0.1, r * 1.22, B);
        if (o?.base !== undefined) post(s * (X + lean / 2 - 0.02), 0, h * 0.1, s * (X + lean / 2 - 0.02), 0, h * 0.1 + 0.02, r * 1.12, B);
      }
      // the lintels: straight in the middle, sweeping up to ends cut on the slant
      const L = X + w * 0.24;
      const N = 12;
      const bend = (x: number) => h * 0.055 * Math.pow(Math.max(0, Math.abs(x) / L - 0.15) / 0.85, 2);
      const bar = (tgt: Tris, len: number, y0: number, y1: number, hz: number, slant: number) => {
        const lo: V2[] = [], hi: V2[] = [];
        for (let i = 0; i <= N; i++) {
          const k = (i / N) * 2 - 1;
          lo.push([k * (len - slant), y0 + bend(k * len)]);
          hi.push([k * len, y1 + bend(k * len)]);
        }
        const f = (v: V2, z: number): V => [v[0], v[1], z];
        for (let i = 0; i < N; i++) {
          for (const z of [hz, -hz]) tgt.quad(f(lo[i], z), f(lo[i + 1], z), f(hi[i + 1], z), f(hi[i], z));
          tgt.quad(f(hi[i], hz), f(hi[i + 1], hz), f(hi[i + 1], -hz), f(hi[i], -hz));
          tgt.quad(f(lo[i], hz), f(lo[i + 1], hz), f(lo[i + 1], -hz), f(lo[i], -hz));
        }
        for (const i of [0, N]) tgt.quad(f(lo[i], hz), f(lo[i], -hz), f(hi[i], -hz), f(hi[i], hz));
      };
      bar(T, L * 0.94, yl, yl + hl * 0.42, r * 0.8, r * 0.3); // the second lintel (shimaki)
      bar(T, L, yl + hl * 0.42, yl + hl * 0.8, r * 1.0, r * 0.5); // the top lintel (kasagi)
      bar(o?.cap !== undefined ? C : T, L + r * 0.35, yl + hl * 0.8, h, r * 1.2, r * 0.35); // its cap
      // the tie beam runs through the posts and is wedged; a strut stands in the middle
      const yn = h * 0.72, nh = r * 1.35;
      tbox(T, IDENT, -X - w * 0.15, X + w * 0.15, yn, yn + nh, -r * 0.45, r * 0.45, true, true);
      for (const s of [1, -1]) for (const e of [1, -1]) tbox(T, IDENT, s * X + e * r * 1.25 - r * 0.3, s * X + e * r * 1.25 + r * 0.3, yn + nh * 0.75, yn + nh * 1.3, -r * 0.55, r * 0.55, true, true);
      tbox(T, IDENT, -r * 0.55, r * 0.55, yn + nh, yl + 0.02, -r * 0.4, r * 0.4, true, false);
      if (o?.tablet !== undefined) {
        const K = new Tris();
        tbox(K, IDENT, -r * 1.3, r * 1.3, yn + nh * 1.05, yl + hl * 0.25, r * 0.85, r * 1.15, true, true);
        this.add(K.geometry(), o.tablet, q(o));
      }
      if (style === 'ryobu') {
        const zr = h * 0.2;
        for (const s of [1, -1]) {
          const x = s * (X + lean / 2 - 0.02);
          for (const e of [1, -1]) {
            post(x, e * zr, 0, x, e * (zr - 0.02), h * 0.45, r * 0.62, T, 6);
            tprism(C, (u, v, ww) => [x + ww, h * 0.45 + v, e * zr + u], [[-r * 1.2, 0], [r * 1.2, 0], [0, r * 0.7]], -r * 1.2, r * 1.2);
          }
          for (const y of [h * 0.16, h * 0.35]) tbox(T, IDENT, x - r * 0.28, x + r * 0.28, y, y + r * 0.9, -zr - r * 1.1, zr + r * 1.1, true, true);
        }
      }
    }
    this.add(T.geometry(), color, q(o));
    if (!C.empty) this.add(C.geometry(), o?.cap ?? color, q(o));
    if (!B.empty) this.add(B.geometry(), o?.base ?? color, q(o));
  });
  return this;
}

// ------------------------------------------------------------------ stoneBase

/** The outside width and depth of the foot of a `stoneBase` whose top is w × d and height h (give the same `batter` and `only`). */
export function stoneBaseFoot(w: number, d: number, h: number, o?: StoneBaseOpts): [number, number] {
  const f = o?.batter ?? 0.36 * h;
  const sides = o?.only ?? SIDES;
  const has = (s: Side) => (sides.includes(s) ? f : 0);
  return [w + has('+x') + has('-x'), d + has('+z') + has('-z')];
}

function stoneBase(this: Builder, w: number, d: number, h: number, color: number, o?: StoneBaseOpts): Builder {
  const style = o?.style ?? 'uchikomi';
  const batter = o?.batter ?? 0.36 * h;
  const p = 1 + Math.max(0, Math.min(2, o?.curve ?? 0.7));
  const only = o?.only ?? SIDES;
  const stone = o?.stone ?? (style === 'nozura' ? 1.15 : style === 'uchikomi' ? 0.95 : 0.9);
  const rows = Math.max(2, Math.round(h / (stone * (style === 'kirikomi' ? 0.62 : 0.72))));
  const rough = style === 'nozura' ? 1 : style === 'uchikomi' ? 0.45 : 0.06;
  const gap = style === 'nozura' ? 0.05 : style === 'uchikomi' ? 0.035 : 0.014;
  const rnd = mulberry32((o?.seed ?? 1) * 733 + Math.round(w * 10) + Math.round(d * 10) * 7);
  /** How far the face stands out at height fraction v. */
  const off = (v: number) => batter * Math.pow(1 - v, p);
  const spread = style === 'nozura' ? 0.05 : style === 'uchikomi' ? 0.036 : 0.022;
  const shades = [-2, -1, 0, 1, 2].map((i) => tint(color, i * spread));
  if (o?.moss !== undefined) shades.push(mix(color, o.moss, 0.75));
  const bags = shades.map(() => new Tris());
  const corners = new Tris();
  const back = new Tris();
  const has = (s: Side) => only.includes(s);
  this.group({ at: o?.at, rotY: o?.rotY, rot: o?.rot }, () => {
    SIDES.forEach((side, si) => {
      const alongX = side === '+z' || side === '-z';
      const hw = (alongX ? w : d) / 2, dist = (alongX ? d : w) / 2;
      const f = frame([0, 0, 0], facingAngle(side));
      if (!has(side)) {
        // a flat, upright end: follow the batter of its neighbours
        const L = has(SIDES[(si + 3) % 4]), R = has(SIDES[(si + 1) % 4]);
        for (let i = 0; i < rows; i++) {
          const v0 = i / rows, v1 = (i + 1) / rows;
          back.quad(f(-hw - (L ? off(v0) : 0), v0 * h, dist), f(hw + (R ? off(v0) : 0), v0 * h, dist), f(hw + (R ? off(v1) : 0), v1 * h, dist), f(-hw - (L ? off(v1) : 0), v1 * h, dist));
        }
        return;
      }
      // tv runs to the right of the face seen from outside; SIDES goes round +z, +x, -z, -x
      const L = has(SIDES[(si + 3) % 4]), R = has(SIDES[(si + 1) % 4]);
      const hl = (v: number) => hw + (L ? off(v) : 0);
      const hr = (v: number) => hw + (R ? off(v) : 0);
      /** A point on the face at height v, x along it, standing `z` proud. */
      const at = (x: number, v: number, z: number): V => f(x, v * h, dist + off(v) + z);
      for (let i = 0; i < rows; i++) {
        const v0 = i / rows, v1 = (i + 1) / rows;
        back.quad(at(-hl(v0), v0, 0), at(hr(v0), v0, 0), at(hr(v1), v1, 0), at(-hl(v1), v1, 0));
        // long-and-short corner stones, the two faces of a corner alternating
        const long = (i + si) % 2 === 0;
        const cw = stone * (long ? 1.7 : 0.85);
        const proud = 0.075;
        const g = gap / h;
        const cornerStone = (sgn: number, half: (v: number) => number) => {
          const y0 = v0 + g, y1 = v1 - g;
          // the outer edge runs down the arris itself, so the stones of the two faces meet on it
          const e0 = sgn * (half(y0) + proud), e1 = sgn * (half(y1) + proud);
          const i0 = sgn * (half(y0) - cw), i1 = sgn * (half(y1) - cw);
          corners.quad(at(i0, y0, proud), at(e0, y0, proud), at(e1, y1, proud), at(i1, y1, proud));
          corners.quad(at(i0, y0, 0), at(i0, y0, proud), at(i1, y1, proud), at(i1, y1, 0));
          corners.quad(at(i1, y1, 0), at(e1, y1, 0), at(e1, y1, proud), at(i1, y1, proud));
        };
        if (L) cornerStone(-1, hl);
        if (R) cornerStone(1, hr);
        const x0 = -(hl(v0) + hl(v1)) / 2 + (L ? cw : 0), x1 = (hr(v0) + hr(v1)) / 2 - (R ? cw : 0);
        const span = x1 - x0;
        if (span < 0.15) continue;
        const n = Math.max(1, Math.round(span / stone));
        const js: number[] = [];
        for (let j = 0; j <= n; j++) {
          const jit = j === 0 || j === n ? 0 : (rnd() - 0.5) * (0.35 + rough * 0.5) + (i % 2 ? 0.22 : -0.22);
          js.push(x0 + (span * (j + jit)) / n);
        }
        // ends of a flat-ended wall follow nothing; ends beside corner stones are square
        for (let j = 0; j < n; j++) {
          const a = js[j] + gap, b = js[j + 1] - gap;
          const dv = (1 / rows) * 0.32 * rough;
          const r = () => (rnd() - 0.5) * dv;
          const dx = () => (rnd() - 0.5) * stone * 0.22 * rough;
          const z = 0.035 + rnd() * (0.03 + 0.07 * rough);
          const lo0 = Math.max(0, v0 + g + (i > 0 ? r() : 0)), lo1 = Math.max(0, v0 + g + (i > 0 ? r() : 0));
          const hi0 = Math.min(1, v1 - g + (i < rows - 1 ? r() : 0)), hi1 = Math.min(1, v1 - g + (i < rows - 1 ? r() : 0));
          let shade = Math.floor(rnd() * 5);
          if (o?.moss !== undefined && rnd() < 0.55 * (1 - v0) * (1 - v0)) shade = 5;
          bags[shade].quad(at(a + dx(), lo0, z), at(b + dx(), lo1, z), at(b + dx(), hi1, z), at(a + dx(), hi0, z));
        }
      }
    });
    // the top: solid, a hair above the stones so a building can stand on it
    const X = w / 2 + 0.05, Z = d / 2 + 0.05;
    const topT = new Tris();
    topT.quad([-X, h, Z], [X, h, Z], [X, h, -Z], [-X, h, -Z]);
    this.add(back.geometry(), tint(color, style === 'kirikomi' ? -0.1 : -0.17), q(o));
    bags.forEach((bag, i) => {
      if (!bag.empty) this.add(bag.geometry(), shades[i], q(o));
    });
    if (!corners.empty) this.add(corners.geometry(), o?.corner ?? tint(color, 0.06), q(o));
    this.add(topT.geometry(), o?.top ?? mix(color, P.earth, 0.5), q(o));
    if (o?.deck ?? true) deckAt(this, w, d, h);
  });
  return this;
}

/** A walkable deck in the current frame: decks live in the building's own frame. */
function deckAt(b: Builder, w: number, d: number, y: number, x = 0, z = 0) {
  const m = topMatrix(b);
  const p = new THREE.Vector3(x, y, z).applyMatrix4(m);
  const e = new THREE.Euler().setFromRotationMatrix(new THREE.Matrix4().extractRotation(m), 'YXZ');
  b.deck(w, d, p.y, { at: [p.x, 0, p.z], rotY: e.y });
}

// ------------------------------------------------------------------ plasterWall and namako

/** Raised white joints crossing on the diagonal over a rectangle of dark tiles. */
function namakoOn(T: Tris, J: Tris, f: Frame, x0: number, x1: number, y0: number, y1: number, cell: number) {
  T.quad(f(x0, y0, 0.02), f(x1, y0, 0.02), f(x1, y1, 0.02), f(x0, y1, 0.02));
  const W = x1 - x0, H = y1 - y0;
  const n = Math.max(1, Math.round(W / cell));
  const c = W / n;
  const clip = (qx: number, dir: 1 | -1) => {
    // the line x = qx + dir·s, y = y0 + s, kept inside the rectangle
    let s0 = 0, s1 = H;
    if (dir > 0) {
      s0 = Math.max(s0, x0 - qx);
      s1 = Math.min(s1, x1 - qx);
    } else {
      s0 = Math.max(s0, qx - x1);
      s1 = Math.min(s1, qx - x0);
    }
    if (s1 - s0 > 0.05) tbar(J, f, qx + dir * s0, y0 + s0, qx + dir * s1, y0 + s1, 0.09, 0.02, 0.06);
  };
  const m = Math.ceil(H / c);
  for (let i = -m; i <= n; i++) clip(x0 + i * c + c / 2, 1);
  for (let i = 0; i <= n + m; i++) clip(x0 + i * c + c / 2, -1);
  tbar(J, f, x0, y1, x1, y1, 0.09, 0.0, 0.065);
  tbar(J, f, x0, y0 + 0.045, x1, y0 + 0.045, 0.09, 0.0, 0.065);
}

function namako(this: Builder, w: number, h: number, color: number, o?: Opts & { facing?: Facing; joint?: number; cell?: number }): Builder {
  const T = new Tris(), J = new Tris();
  namakoOn(T, J, IDENT, -w / 2, w / 2, 0, h, o?.cell ?? 0.62);
  this.group({ at: o?.at, rotY: facingAngle(o?.facing) + (o?.rotY ?? 0), rot: o?.rot }, () => {
    this.add(T.geometry(), color, { ...q(o), jitter: false });
    this.add(J.geometry(), o?.joint ?? P.shikkui, { ...q(o), jitter: false });
  });
  return this;
}

function plasterWall(this: Builder, len: number, h: number, o?: PlasterWallOpts): Builder {
  const t = o?.t ?? 0.45;
  const foot = o?.footing ?? 0.35;
  const color = o?.color ?? P.shikkui;
  const cap = o?.cap ?? 'tile';
  const Q = q(o);
  const g = o?.gate;
  const gw = g ? g.w ?? 2.4 : 0;
  const gx = g?.at ?? 0;
  const runs: [number, number][] = g ? [[-len / 2, gx - gw / 2], [gx + gw / 2, len / 2]] : [[-len / 2, len / 2]];
  const body = new Tris(), stone = new Tris(), boards = new Tris(), tiles = new Tris(), joints = new Tris(), holes = new Tris(), rims = new Tris(), stripes = new Tris();
  const capping = (x0: number, x1: number, y: number, wide: number) => {
    const L = x1 - x0, x = (x0 + x1) / 2;
    if (cap === 'tile') {
      const col = o?.capColor ?? P.ibushiTile;
      this.coping(L, wide, col, { at: [x, y, 0], overhang: 0.3, rise: 0.3, curl: false, ridge: tint(col, -0.06), ...Q });
    } else if (cap === 'board') {
      const C = new Tris();
      tprism(C, (u, v, ww) => [ww, y + v, u], [[-wide / 2 - 0.3, -0.02], [-wide / 2 - 0.3, 0.05], [0, 0.32], [wide / 2 + 0.3, 0.05], [wide / 2 + 0.3, -0.02], [0, 0.2]], x0 - 0.08, x1 + 0.08);
      tbox(C, IDENT, x0 - 0.1, x1 + 0.1, y + 0.28, y + 0.36, -0.1, 0.1, true, false);
      this.add(C.geometry(), o?.capColor ?? P.sugiBoard, Q);
    } else if (cap === 'thatch') {
      const C = new Tris();
      tprism(C, (u, v, ww) => [ww, y + v, u], [[-wide / 2 - 0.35, -0.12], [-wide / 2 - 0.4, 0.12], [-0.12, 0.55], [0.12, 0.55], [wide / 2 + 0.4, 0.12], [wide / 2 + 0.35, -0.12]], x0 - 0.12, x1 + 0.12);
      this.add(C.geometry(), o?.capColor ?? P.kayaThatchOld, Q);
    }
  };
  this.group({ at: o?.at, rotY: facingAngle(o?.facing) + (o?.rotY ?? 0), rot: o?.rot }, () => {
    const faces = [frame([0, 0, t / 2], 0), frame([0, 0, -t / 2], Math.PI)];
    runs.forEach(([x0, x1]) => {
      if (x1 - x0 < 0.05) return;
      if (foot > 0) tbox(stone, IDENT, x0 - 0.02, x1 + 0.02, 0, foot, -t / 2 - 0.08, t / 2 + 0.08, true, false);
      tbox(body, IDENT, x0, x1, foot, h, -t / 2, t / 2, true, false);
      const span = h - foot;
      faces.forEach((f, fi) => {
        const a = fi === 0 ? x0 : -x1, b = fi === 0 ? x1 : -x0;
        let y = foot;
        if (o?.boards !== undefined) {
          const y1 = foot + span * (o.boardsTo ?? 0.5);
          // lapped boards held by upright battens
          boards.quad(f(a, y, 0.03), f(b, y, 0.03), f(b, y1, 0.03), f(a, y1, 0.03));
          boards.quad(f(a, y1, 0), f(b, y1, 0), f(b, y1, 0.07), f(a, y1, 0.07));
          tbar(boards, f, a, y1 - 0.04, b, y1 - 0.04, 0.08, 0.03, 0.07);
          const n = Math.max(1, Math.round((b - a) / 0.9));
          for (let i = 0; i <= n; i++) {
            const x = a + 0.03 + ((b - a - 0.06) * i) / n;
            tbar(boards, f, x, y, x, y1 - 0.08, 0.06, 0.03, 0.065);
          }
          y = y1;
        }
        if (o?.namako) namakoOn(tiles, joints, f, a, b, y, Math.min(h, y + span * o.namako), 0.62);
        for (let i = 0; i < (o?.lines ?? 0); i++) {
          const ly = foot + (span * (i + 1)) / ((o?.lines ?? 0) + 1);
          stripes.quad(f(a, ly - 0.04, 0.025), f(b, ly - 0.04, 0.025), f(b, ly + 0.04, 0.025), f(a, ly + 0.04, 0.025));
        }
        if (o?.loopholes) {
          const kinds = o.loopholes === 'mixed' ? (['slot', 'square', 'triangle', 'round'] as const) : o.loopholes;
          const n = Math.max(1, Math.floor((b - a) / (o.loopSpacing ?? 2.4)));
          for (let i = 0; i < n; i++) {
            // the same holes seen from both sides: count them along +X whichever face this is
            const j = fi === 0 ? i : n - 1 - i;
            const kind = kinds[j % kinds.length];
            const cx = a + ((b - a) * (i + 0.5)) / n;
            const ly = o.loopY ?? 0.85;
            const shape = (k: number): V2[] => {
              if (kind === 'slot') return [[-0.09 - k, ly - k], [0.09 + k, ly - k], [0.09 + k, ly + 0.62 + k], [-0.09 - k, ly + 0.62 + k]];
              if (kind === 'square') return [[-0.15 - k, ly - k], [0.15 + k, ly - k], [0.15 + k, ly + 0.3 + k], [-0.15 - k, ly + 0.3 + k]];
              if (kind === 'triangle') return [[-0.2 - k * 1.7, ly - k], [0.2 + k * 1.7, ly - k], [0, ly + 0.35 + k * 2]];
              return Array.from({ length: 8 }, (_, m) => [Math.sin(((m + 0.5) / 8) * Math.PI * 2) * (0.16 + k), ly + 0.16 + Math.cos(((m + 0.5) / 8) * Math.PI * 2) * (0.16 + k)] as V2);
            };
            const z = o?.boards !== undefined ? 0.075 : 0.02;
            tflat(rims, (u, v, ww) => f(cx + u, v, ww), shape(0.05), z);
            tflat(holes, (u, v, ww) => f(cx + u, v, ww), shape(0), z + 0.025);
          }
        }
      });
      capping(x0, x1, h, t);
    });
    if (!stone.empty) this.add(stone.geometry(), o?.footingColor ?? P.ishigaki, Q);
    this.add(body.geometry(), color, Q);
    if (!boards.empty) this.add(boards.geometry(), o?.boards ?? P.yakisugi, Q);
    if (!tiles.empty) {
      this.add(tiles.geometry(), P.namako, { ...Q, jitter: false });
      this.add(joints.geometry(), P.shikkui, { ...Q, jitter: false });
    }
    if (!stripes.empty) this.add(stripes.geometry(), P.shikkui, { ...Q, jitter: false });
    if (!holes.empty) {
      this.add(rims.geometry(), tint(color, -0.08), { ...Q, jitter: false });
      this.add(holes.geometry(), P.black, { ...Q, jitter: false });
    }
    if (g && (g.roof ?? true)) {
      // a gate of two square posts, a lintel and a small gabled roof
      const gh = g.h ?? Math.max(2.3, h - 0.1);
      const col = g.color ?? P.sugiBoard;
      const F = new Tris();
      for (const s of [1, -1]) {
        tbox(F, IDENT, gx + s * (gw / 2 - 0.12) - 0.12, gx + s * (gw / 2 - 0.12) + 0.12, 0, gh, -0.13, 0.13, true, false);
        tbox(F, IDENT, gx + s * (gw / 2 - 0.12) - 0.09, gx + s * (gw / 2 - 0.12) + 0.09, 0, gh - 0.4, -0.95, -0.77, true, false);
        tbox(F, IDENT, gx + s * (gw / 2 - 0.12) - 0.05, gx + s * (gw / 2 - 0.12) + 0.05, gh - 0.75, gh - 0.6, -0.95, 0, true, true);
      }
      tbox(F, IDENT, gx - gw / 2 - 0.35, gx + gw / 2 + 0.35, gh - 0.05, gh + 0.2, -0.16, 0.16, true, true);
      if (g.leaves) {
        for (const s of [1, -1]) {
          const a = gx + (s > 0 ? 0.01 : -gw / 2 + 0.24), b = gx + (s > 0 ? gw / 2 - 0.24 : -0.01);
          tbox(F, IDENT, a, b, 0.08, gh - 0.06, -0.06, 0, true, true);
          for (const y of [0.3, gh * 0.5, gh - 0.4]) tbox(F, IDENT, a, b, y, y + 0.12, 0, 0.04, false, true);
        }
      }
      this.add(F.geometry(), col, Q);
      const rc = o?.capColor ?? (cap === 'board' ? P.sugiBoard : cap === 'thatch' ? P.kayaThatchOld : P.ibushiTile);
      if (cap === 'thatch') this.thatchRoof(gw + 0.2, 1.2, 0.75, rc, { at: [gx, gh + 0.2, -0.2], form: 'kirizuma', overhang: 0.45, verge: 0.4, thick: 0.3 });
      else this.curvedRoof(gw + 0.2, 1.3, 0.6, rc, { at: [gx, gh + 0.2, -0.15], form: 'xuanshan', ridge: 'x', overhang: 0.4, verge: 0.4, sag: 0.15, thick: 0.1, ridgeH: 0.2, ridgeW: 0.18, hips: false, segs: 2, ridgeEnds: cap === 'tile' ? 'oni' : 'none', ridgeColor: tint(rc, -0.06), wall: col });
    }
  });
  return this;
}

// ------------------------------------------------------------------ veranda and raisedFloor

function veranda(this: Builder, w: number, d: number, depth: number, color: number, o?: VerandaOpts): Builder {
  const only = o?.only ?? ['+z'];
  const h = o?.h ?? 0.55;
  const Q = q(o);
  const has = (s: Side) => only.includes(s);
  const floor = new Tris(), posts = new Tris(), stones = new Tris(), rail = new Tris();
  const stoneC = o?.stones === undefined ? P.ishigaki : o.stones;
  const th = 0.07, railH = o?.railH ?? 0.75;
  this.group({ at: o?.at, rotY: o?.rotY, rot: o?.rot }, () => {
    SIDES.forEach((side, si) => {
      if (!has(side)) return;
      const alongX = side === '+z' || side === '-z';
      const hw = (alongX ? w : d) / 2, dist = (alongX ? d : w) / 2;
      const f = frame([0, 0, 0], facingAngle(side));
      // the front and back boards run over the corners, the sides stop short of them
      const L = has(SIDES[(si + 3) % 4]), R = has(SIDES[(si + 1) % 4]);
      const x0 = -hw - (L ? depth : 0), x1 = hw + (R ? depth : 0);
      const fx0 = alongX ? x0 : -hw, fx1 = alongX ? x1 : hw;
      const z1 = dist + depth;
      tbox(floor, f, fx0, fx1, h - th, h, dist, z1, false, true);
      tbox(floor, f, x0, x1, h - 0.2, h - th, z1 - 0.18, z1 - 0.06, true, true);
      const n = Math.max(1, Math.round((x1 - x0) / (o?.spacing ?? 1.9)));
      for (let i = 0; i <= n; i++) {
        const x = x0 + 0.12 + ((x1 - x0 - 0.24) * i) / n;
        if (i === n && R) continue; // the next side has the corner post
        tbox(posts, f, x - 0.06, x + 0.06, 0.06, h - 0.19, z1 - 0.18, z1 - 0.06, true, false);
        if (stoneC !== null) tbox(stones, f, x - 0.16, x + 0.16, 0, 0.1, z1 - 0.28, z1 + 0.04, true, false);
      }
      const gaps = (o?.steps ?? []).filter((s) => (s.side ?? '+z') === side);
      if (o?.rail !== undefined) {
        const runs: [number, number][] = [];
        let x = x0 + 0.08;
        for (const s of [...gaps].sort((p, r2) => (p.at ?? 0) - (r2.at ?? 0))) {
          const w2 = (s.w ?? 1.4) / 2;
          if ((s.at ?? 0) - w2 > x + 0.2) runs.push([x, (s.at ?? 0) - w2]);
          x = (s.at ?? 0) + w2;
        }
        if (x1 - 0.08 > x + 0.2) runs.push([x, x1 - 0.08]);
        for (const [a, b] of runs) {
          const m = Math.max(1, Math.round((b - a) / 1.6));
          for (let i = 0; i <= m; i++) {
            const px = a + ((b - a) * i) / m;
            if (i === m && R && Math.abs(b - x1) < 0.1) continue;
            tbox(rail, f, px - 0.045, px + 0.045, h, h + railH - (i === 0 || i === m ? -0.06 : 0.02), z1 - 0.13, z1 - 0.04, true, false);
          }
          // the three rails; the top one runs on a little past the ends, as a Japanese rail does
          const e0 = Math.abs(a - x0) < 0.1 && L ? -0.0 : 0.16, e1 = Math.abs(b - x1) < 0.1 && R ? 0 : 0.16;
          tbox(rail, f, a - e0, b + e1, h + railH - 0.06, h + railH, z1 - 0.115, z1 - 0.055, true, true);
          tbox(rail, f, a, b, h + railH * 0.55, h + railH * 0.55 + 0.05, z1 - 0.105, z1 - 0.065, true, true);
          tbox(rail, f, a, b, h + 0.06, h + 0.12, z1 - 0.11, z1 - 0.06, true, true);
        }
      }
      for (const s of gaps) {
        const sw = s.w ?? 1.4, sx = s.at ?? 0;
        const kind = s.kind ?? (h > 0.8 ? 'timber' : 'stone');
        this.group({ rotY: facingAngle(side) }, () => {
          if (kind === 'stone') this.box(sw, h * 0.45, 0.6, s.color ?? P.ishigaki, { at: [sx, 0, z1 + 0.34], ...Q });
          else timberSteps(this, sw, h, sx, z1, s.color ?? color, Q);
        });
      }
      const p = f((fx0 + fx1) / 2, 0, dist + depth / 2);
      deckAt(this, alongX ? fx1 - fx0 : depth, alongX ? depth : fx1 - fx0, h, p[0], p[2]);
    });
    this.add(floor.geometry(), color, Q);
    this.add(posts.geometry(), o?.post ?? color, Q);
    if (!stones.empty) this.add(stones.geometry(), stoneC ?? P.ishigaki, Q);
    if (!rail.empty) this.add(rail.geometry(), o?.rail ?? color, Q);
  });
  return this;
}

/** Open timber steps between two strings, climbing h towards an edge at z1. */
function timberSteps(b: Builder, w: number, h: number, x: number, z1: number, color: number, Q: Opts) {
  const T = new Tris();
  const n = Math.max(2, Math.round(h / 0.24));
  const run = n * 0.27;
  for (let i = 0; i < n; i++) {
    const y = (h * (i + 1)) / n - 0.02, z = z1 + run - (i + 0.5) * (run / n);
    tbox(T, IDENT, x - w / 2 + 0.06, x + w / 2 - 0.06, y - 0.07, y, z - 0.17, z + 0.17, true, true);
  }
  for (const s of [1, -1]) {
    const xs = x + s * (w / 2 - 0.03);
    tprism(T, (u, v, ww) => [ww, v, u], [[z1 + run + 0.12, 0], [z1 + run - 0.16, 0], [z1 - 0.02, h - 0.26], [z1 - 0.02, h + 0.02], [z1 + 0.04, h + 0.02]], xs - 0.04, xs + 0.04);
  }
  b.add(T.geometry(), color, Q);
}

function raisedFloor(this: Builder, w: number, d: number, h: number, color: number, o?: RaisedFloorOpts): Builder {
  const even = (len: number) => {
    const n = Math.max(1, Math.round(len / 1.9));
    return Array.from({ length: n + 1 }, (_, i) => -len / 2 + 0.15 + ((len - 0.3) * i) / n);
  };
  const xs = o?.xs ?? even(w), zs = o?.zs ?? even(d);
  const r = o?.r ?? 0.13;
  const th = o?.thick ?? 0.14;
  const pc = o?.postColor ?? color;
  const Q = q(o);
  const P1 = new Tris(), G = new Tris(), S = new Tris(), F = new Tris();
  const tube = (T: Tris, x: number, z: number, y0: number, y1: number, r0: number, segs: number, cap: boolean) => {
    if (o?.square) {
      tbox(T, IDENT, x - r0 * 0.9, x + r0 * 0.9, y0, y1, z - r0 * 0.9, z + r0 * 0.9, true, cap);
      return;
    }
    for (let j = 0; j < segs; j++) {
      const a0 = ((j + 0.5) / segs) * Math.PI * 2, a1 = ((j + 1.5) / segs) * Math.PI * 2;
      const p = (a: number, y: number): V => [x + Math.sin(a) * r0, y, z + Math.cos(a) * r0];
      T.quad(p(a0, y0), p(a1, y0), p(a1, y1), p(a0, y1));
      if (cap) {
        T.tri([x, y1, z], p(a0, y1), p(a1, y1));
        T.tri([x, y0, z], p(a0, y0), p(a1, y0));
      }
    }
  };
  this.group({ at: o?.at, rotY: o?.rotY, rot: o?.rot }, () => {
    const beam = Math.min(0.2, h * 0.3);
    xs.forEach((x, i) =>
      zs.forEach((z, j) => {
        const outer = i === 0 || i === xs.length - 1 || j === 0 || j === zs.length - 1;
        const top = o?.postsTo !== undefined && outer ? o.postsTo : h - th - 0.01;
        if (o?.stones !== undefined) tbox(S, IDENT, x - r * 1.8, x + r * 1.8, 0, Math.min(0.12, h * 0.25), z - r * 1.8, z + r * 1.8, true, false);
        tube(P1, x, z, o?.stones !== undefined ? 0.05 : 0, top, r, 7, false);
        if (o?.guards !== undefined) tube(G, x, z, h - th - beam - 0.09, h - th - beam - 0.01, r * 2.7, 8, true);
      }),
    );
    // bearers on the posts, then the boards
    for (const z of zs) tbox(F, IDENT, -w / 2, w / 2, h - th - beam, h - th, z - 0.09, z + 0.09, true, true);
    tbox(F, IDENT, -w / 2 - 0.05, w / 2 + 0.05, h - th, h, -d / 2 - 0.05, d / 2 + 0.05, true, true);
    this.add(P1.geometry(), pc, Q);
    if (!G.empty) this.add(G.geometry(), o?.guards ?? color, Q);
    if (!S.empty) this.add(S.geometry(), o?.stones ?? P.ishigaki, Q);
    this.add(F.geometry(), color, Q);
    if (o?.ladder) {
      const l = o.ladder;
      const side = l.side ?? '+z';
      const dist = side === '+z' || side === '-z' ? d / 2 : w / 2;
      const col = l.color ?? pc;
      this.group({ rotY: facingAngle(side) }, () => {
        if (l.kind === 'steps') return timberSteps(this, l.w ?? 1.2, h, l.at ?? 0, dist, col, Q);
        // a single thick plank with notches cut in it
        const L = new Tris();
        const run = h * 0.42, lw = (l.w ?? 0.38) / 2, x = l.at ?? 0;
        const n = Math.max(3, Math.round(h / 0.3));
        const pts: V2[] = [[dist + run + 0.02, 0], [dist + run - 0.22, 0], [dist + 0.02 - 0.12, h - 0.02], [dist + 0.1, h + 0.12]];
        for (let i = 1; i < n; i++) {
          // down the upper face, a tread cut into it at each step
          const u = i / n;
          const y = h * (1 - u);
          const z = dist + 0.1 + run * u;
          pts.push([z - 0.1, y], [z + 0.05, y]);
        }
        tprism(L, (u, v, ww) => [x + ww, v, u], pts, -lw, lw);
        this.add(L.geometry(), col, Q);
      });
    }
    deckAt(this, w, d, h);
  });
  return this;
}

// ------------------------------------------------------------------ noren

function noren(this: Builder, w: number, h: number, color: number, o?: NorenOpts): Builder {
  const n = Math.max(1, Math.round(o?.panels ?? w / 0.42));
  const out = o?.out ?? 0;
  const pw = w / n;
  const cloth = new Tris(), crest = new Tris(), pole = new Tris();
  const kind = o?.crest ?? 'ring';
  const z0 = 0.09;
  // each panel hangs in two folds, the foot swinging a little, by turns
  const sway = (i: number) => (i % 2 ? 0.03 : -0.01);
  const surf = (x: number, y: number, dz = 0): V => {
    const v = 1 - y / h; // 0 at the pole, 1 at the foot
    const i = Math.min(n - 1, Math.max(0, Math.floor((x + w / 2) / pw)));
    return [x, y, z0 + out * v + sway(i) * v + dz];
  };
  this.group({ at: o?.at, rotY: facingAngle(o?.facing) + (o?.rotY ?? 0), rot: o?.rot }, () => {
    for (let i = 0; i < n; i++) {
      const x0 = -w / 2 + i * pw + 0.012, x1 = -w / 2 + (i + 1) * pw - 0.012;
      // split below the first quarter: joined cloth above
      const yj = h * (out > 0 ? 0.96 : 0.8);
      cloth.quad(surf(x0, 0), surf(x1, 0), surf(x1, yj), surf(x0, yj));
      cloth.quad(surf(x0 - 0.012, yj), surf(x1 + 0.012, yj), surf(x1 + 0.012, h), surf(x0 - 0.012, h));
    }
    // the crest, drawn on the cloth panel by panel so it hangs with it
    const draw = (cx: number, cy: number, r: number) => {
      // a crest across several panels lies flat, in front of the panels that hang furthest forward
      const flat = (x: number, y: number, dz: number): V => [x, y, z0 + (out + 0.03) * (1 - y / h) + dz];
      const poly = (pts: V2[]) => tflat(crest, (u, v, ww) => (o?.crestEach ? surf : flat)(cx + u, cy + v, ww), pts, 0.015);
      const ringOf = (a: number, m: number): V2[] => Array.from({ length: 12 }, (_, i2) => [Math.sin(((i2 + 0.5) / 12) * Math.PI * 2) * a, Math.cos(((i2 + 0.5) / 12) * Math.PI * 2) * m] as V2);
      if (kind === 'dot') poly(ringOf(r, r));
      else if (kind === 'diamond') poly([[-r, 0], [0, -r], [r, 0], [0, r]]);
      else if (kind === 'bars') for (const k of [-0.6, 0, 0.6]) poly([[-r, k * r - r * 0.16], [r, k * r - r * 0.16], [r, k * r + r * 0.16], [-r, k * r + r * 0.16]]);
      else if (kind === 'ring') {
        const A = ringOf(r, r), B = ringOf(r * 0.72, r * 0.72);
        for (let j = 0; j < 12; j++) {
          const j2 = (j + 1) % 12;
          poly([A[j], A[j2], B[j2], B[j]]);
        }
        poly([[-r * 0.36, 0], [0, -r * 0.36], [r * 0.36, 0], [0, r * 0.36]]);
      }
    };
    if (kind !== 'none') {
      const r = Math.min(h * 0.26, pw * (o?.crestEach ? 0.32 : 0.75), 0.5);
      if (o?.crestEach) for (let i = 0; i < n; i++) draw(-w / 2 + (i + 0.5) * pw, h * 0.45, r);
      else draw(n % 2 ? 0 : pw / 2 > r ? pw / 2 : 0, h * 0.45, r);
    }
    tbox(pole, IDENT, -w / 2 - 0.12, w / 2 + 0.12, h - 0.02, h + 0.035, z0 - 0.03, z0 + 0.03, true, true);
    this.add(cloth.geometry(), color, Q0(o));
    if (!crest.empty) this.add(crest.geometry(), o?.crestColor ?? P.shikkui, Q0(o));
    this.add(pole.geometry(), o?.pole ?? P.bamboo, Q0(o));
  });
  return this;
}
const Q0 = (o?: Opts): Opts => ({ ...q(o), jitter: o?.jitter ?? false });

Object.assign(Builder.prototype, { thatchRoof, karahafu, chidori, torii, stoneBase, plasterWall, namako, veranda, raisedFloor, noren });
