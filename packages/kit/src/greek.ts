import { Builder, type Facing, type Opts } from './builder';
// mixed in after the Levantine pieces, whose wall faces and stones are shared
import './levantine';
import type { MasonryOpts, WallOpening } from './levantine';
import { brokenAt, gapOf, hash2, headOf, lay, layOf, lining, sheet, surroundT, type Gap, type Pt } from './masonry';
import { P, tint } from './palette';
import { mulberry32 } from './rng';
import { Bags, SIDES, TAU, Tris, colliderHere, frame, place, put, runs, strut, tbox, tflat, tprism, tstrip, turn, type Frame, type Side, type V, type V2 } from './tris';

/**
 * Greek building, about 1400 BC to today: walls of great stones, corbelled vaults and beehive tombs, the
 * Mycenaean hearth and its columns, the Doric, Ionic and Corinthian orders with their entablature, pediment and
 * tiled roof, the theatre, Byzantine brick-framed stone and the tiled dome, the projecting upper room of the
 * Ottoman period and the awning. Methods of `Builder` like the rest. See docs/BUILDING_GUIDE.md, "Greek orders,
 * great stones and domes", and packages/region-greece/src/extras/kit-demo.ts.
 */

// ------------------------------------------------------------------ options

export interface CyclopeanOpening extends Omit<WallOpening, 'shape' | 'surround'> {
  /** 'flat' (default) under a monolithic lintel, or 'corbel': sides that lean in to a point, with no lintel. */
  shape?: 'flat' | 'corbel';
  /** The single block over a flat opening: true (default), its height and how far it runs past each side, or false. */
  lintel?: boolean | { h?: number; over?: number; color?: number };
  /** The empty triangle above the lintel that keeps weight off it: true, or its height and the colour of the slab that fills it (null for an open hole). */
  relief?: boolean | { h?: number; fill?: number | null };
  /** A single upright block at each side (the four-block gate). */
  jambs?: boolean;
}

export interface CyclopeanOpts extends Opts {
  facing?: Facing;
  /**
   * 'cyclopean' (default): rough boulders to 2 m with small stones between them, about 1400 to 1200 BC;
   * 'polygonal': many-sided blocks fitted closely, no small stones, about 700 to 300 BC;
   * 'coursed': sawn blocks of conglomerate in level courses, for Mycenaean gates and tombs.
   */
  manner?: 'cyclopean' | 'polygonal' | 'coursed';
  /** Usual length and height of a stone (default 1.35 × 0.95, 0.95 × 0.75 and 1.7 × 0.8 m). */
  stone?: number;
  course?: number;
  /** The most stones to draw on the whole piece (default 110). They grow until there are no more. */
  stones?: number;
  /** The sides laid in stones (default all four). */
  only?: Side[];
  openings?: CyclopeanOpening[];
  /** 0 to 1: the wall broken down to an uneven line (openings are left out above a half). */
  ruin?: number;
  joint?: number;
  top?: number;
  seed?: number;
}

export interface CorbelVaultOpts extends Opts {
  /** Thickness of the side walls (default 1.2) and height of the block over the point (default 0.8). */
  t?: number;
  over?: number;
  /** Height at which the sides begin to step in (default a third of h), and number of steps (default one every 0.45 m, 4 to 10). */
  spring?: number;
  steps?: number;
  /** How the outer faces are laid (default 'plain'). */
  manner?: 'plain' | 'cyclopean' | 'polygonal' | 'coursed';
  /** false leaves the outside off: only the lining, to go into an opening of another wall. */
  body?: boolean;
  back?: 'open' | 'wall';
  /** Leave this side off, to look in: pass `b.cutaway ? '+x' : undefined`. */
  cut?: '+x' | '-x';
  floor?: number | false;
  inside?: number;
  seed?: number;
  collide?: boolean;
}

export interface TholosTombOpts extends Opts {
  facing?: Facing;
  /** The unroofed passage: length (default 2.4 r) and width (default 0.8 r). */
  dromos?: { len?: number; w?: number };
  /** The doorway: width (default 0.37 r), height (default 0.41 h), depth of the passage through the wall (default 0.5 r). */
  door?: { w?: number; h?: number; deep?: number };
  /** Height of the front over the doorway (default 0.8 h). */
  front?: number;
  /** The slab that fills the relieving triangle (default null, open and dark). */
  relief?: number | null;
  /** Half-columns of this colour beside the door. */
  columns?: number;
  /** The mound: radius at the ground (default 1.8 r) and height (default 1.1 h). The banks beside the passage stay within that radius. */
  mound?: { r?: number; h?: number };
  earth?: number;
  /** Take a slice out of the mound and the chamber on the +X side to show the inside: pass `b.cutaway`. */
  open?: boolean;
  inside?: number;
  floor?: number;
  seed?: number;
  collide?: boolean;
}

export interface MegaronHearthOpts extends Opts {
  /** false draws the columns alone. */
  hearth?: boolean;
  /** Centres of the columns [x, z] (default four, in a square round the hearth); `[]` for none. */
  columns?: [number, number][];
  /** Distance between the four columns, centre to centre (default 2 r + 1.7). */
  spacing?: number;
  /** Height of the columns with base and capital (default 4) and radius at the top of the shaft (default 0.055 h). */
  h?: number;
  colR?: number;
  /** Colours: shaft, capital, the hearth's plaster, the painted flames on its rim. */
  shaft?: number;
  cap?: number;
  plaster?: number;
  flame?: number;
}

export type GreekOrder = 'doric' | 'ionic' | 'corinthian';
/** 'archaic' about 600 to 500 BC: thick shafts, wide flat capitals. 'classical' about 480 to 330 BC. 'hellenistic' after: slender, small straight capitals. */
export type DoricAge = 'archaic' | 'classical' | 'hellenistic';

export interface OrderColumnOpts extends Opts {
  facing?: Facing;
  order?: GreekOrder;
  /** Doric only (default 'classical'). */
  age?: DoricAge;
  /** 'low': eight sides, for second rows and distant stoas. 'normal' (default): twelve flat sides. 'high': true flutes, for a single showpiece. */
  detail?: 'low' | 'normal' | 'high';
  /** Suggest the flutes at 'normal' by shading every other side (default true); false for a smooth shaft. At 'high', their number (default 20 Doric, 24 others). */
  flutes?: boolean | number;
  /** Swelling of the shaft at mid-height, as a share of r (default by age: 0.045, 0.018, 0.01). 0 for a straight taper. */
  entasis?: number;
  /** Number of drums, each a slightly different shade (default 1: a monolith). At 'normal' no more than three bands are drawn, at 'low' one. */
  drums?: number;
  /** Colour of the capital and base (default that of the shaft). */
  cap?: number;
  /** false for a bare shaft. */
  capital?: boolean;
  /** A square slab under an Ionic or Corinthian base (Roman and later). */
  plinth?: boolean;
  /** Snapped off at this height, with no capital. */
  broken?: number;
  seed?: number;
}

export interface EntablaturePaint { triglyph?: number; metope?: number; taenia?: number; mutule?: number; dentil?: number; frieze?: number }

export interface EntablatureOpts extends Opts {
  /** 'doric' (default) or 'ionic', which also serves Corinthian columns. */
  order?: 'doric' | 'ionic';
  /** Centres of the columns along the sides: with it the entablature goes round a rectangle, without it is a straight run facing +Z. */
  zs?: number[];
  /** With `zs`: the sides that are built (default all four). */
  only?: Side[];
  /** Thickness of the beam (default 0.5 h); its middle stands over the column centres. */
  t?: number;
  /** Triglyphs between two columns (default as many as leave the metopes about square: 1 on a temple, 2 or 3 on a wide stoa). */
  between?: number;
  /** Colours of the painted parts, or false for bare stone. By default blue triglyphs and mutules and a red band, as before AD 400. */
  paint?: false | EntablaturePaint;
  /** What is there (default all three): a ruin may keep only its 'architrave'. */
  parts?: ('architrave' | 'frieze' | 'cornice')[];
  /** 'low' leaves out the pegs, the mutules and the dentils. */
  detail?: 'low' | 'normal';
}

export interface PedimentOpts extends Opts {
  facing?: Facing;
  /** Thickness from front to back behind the sunk field (default 0.4), and how far the cornice stands out in front of it (default 0.035 w, at most 0.6). */
  d?: number;
  out?: number;
  /** Height of the raking cornice (default 0.035 w, between 0.14 and 0.6). */
  band?: number;
  /** Colour of the sunk field (default a shade darker than the stone). */
  field?: number;
  /** A level cornice at the foot, for a pediment on a plain wall. Not needed on a `b.entablature`. */
  ledge?: boolean;
  /** Plain shapes on the peak and the two corners. */
  ornaments?: 'none' | 'palmette' | 'disc';
  ornament?: number;
}

export interface TileRoofOpts extends Opts {
  form?: 'gable' | 'hip' | 'shed';
  /** 'corinthian' (default): flat pans, angled covers. 'laconian': curved. */
  system?: 'corinthian' | 'laconian';
  /** 'low' for repeated houses: a plain roof with at most eight ridges to a slope. */
  detail?: 'low' | 'normal';
  /** Gable: direction of the ridge line (default 'x', as `b.gable`). Hip: length of the ridge (default long side less short side). Shed: the high side (default '-z'). */
  ridge?: 'x' | 'z';
  ridgeLen?: number;
  high?: Side;
  overhang?: number;
  thick?: number;
  /** Colour of the triangular end walls of a gable or shed (default the tile), or false for none, where a pediment stands. */
  wall?: number | false;
  /** Distance between the rows of cover tiles (default 0.66, or 0.42 laconian). It grows on a big roof: see `rows`. */
  pitch?: number;
  /** The most rows of covers on the whole roof (default 130). */
  rows?: number;
  /** Upright ornaments along the eaves: true for every eave, or a list of sides. */
  antefixes?: boolean | Side[];
  antefix?: number;
  /** Colour of the cover and ridge tiles (default a lighter shade). */
  cover?: number;
}

export interface CaveaOpts extends Opts {
  facing?: Facing;
  /** Angle of the seating in degrees (default 200; 180 or less for a Roman theatre). */
  arc?: number;
  /** Depth and height of a row (default 0.76 and 0.36 m). */
  rowD?: number;
  rowH?: number;
  /** Wedges of the lower part (default 12, an even number is best); the upper part has twice as many. */
  wedges?: number;
  /** Rows of the upper part, above the cross-aisle (default none), and width of the aisle (default 1.9). */
  upper?: number;
  aisle?: number;
  /** The most steps to draw (default 28). A bigger theatre draws each step for two or three rows. */
  steps?: number;
  /** End walls: colour (default a shade of the stone), or false. */
  walls?: number | false;
  /** The bank of earth behind: width at the ground (default the height), colour; false if the hill is there already. */
  bank?: false | { w?: number; color?: number };
  /** 0 to 1: rows robbed out, the earth showing. */
  ruin?: number;
  stair?: number;
  seed?: number;
  /** Solid seating and a free floor for walkers. */
  collide?: boolean;
}

export interface CloisonneOpening extends WallOpening {
  /** One, two or three arched lights side by side in the width w, with small columns between (default 1). */
  lights?: 1 | 2 | 3;
}

export interface CloisonneOpts extends Opts {
  facing?: Facing;
  only?: Side[];
  /** Height and length of a stone with its bricks (default 0.36 and 0.46), and the most stones to draw (default 260). */
  course?: number;
  stone?: number;
  stones?: MasonryOpts['stones'];
  /** Colour of the thin bricks (default `P.brickOrange`). */
  brick?: number;
  /** Height of the base of large reused blocks (default 0.9; 0 for none), its colour, and big slabs set as crosses in it. */
  base?: number;
  baseColor?: number;
  crosses?: boolean;
  /** Heights of the courses of brick set cornerwise (default one, under the top; `[]` for none). */
  dogtooth?: number[];
  openings?: CloisonneOpening[];
  /** Glazed bowls set in a row near the top: their colours. */
  bowls?: number[];
  /** Raise the front and back into gables by this much. */
  gable?: number;
  ruin?: number;
  top?: number;
  seed?: number;
}

export interface TileDomeOpts extends Opts {
  /** Colours: the tiles (default `P.coppi`), the corner colonnettes and window frames (default `P.marble`; false for none), the brick arches. */
  tile?: number;
  column?: number | false;
  brick?: number;
  /** Sides of the drum (default 8). */
  sides?: number;
  /** Rise of the dome over the tops of the eaves (default 0.55 r). */
  rise?: number;
  /** Width and height of the window in each side (default 0.42 of the side and 0.7 h). */
  window?: { w?: number; h?: number; color?: number } | false;
  /** Eaves 'arched' over each side (default) or 'flat'. */
  eaves?: 'arched' | 'flat';
  finial?: 'cross' | 'none';
  finialColor?: number;
}

export interface SachnisiOpts extends Opts {
  facing?: Facing;
  /** What carries it: 'curved' struts (default), 'straight' ones, short 'brackets', or 'none'. */
  support?: 'curved' | 'straight' | 'brackets' | 'none';
  /** How far down the wall the struts begin (default 1.1 times the projection). */
  drop?: number;
  /** Windows across the front (default one every 0.95 m) and on each side (default 1). */
  windows?: number;
  sideWindows?: number;
  /** 'sash' (default) or 'shutters', closed. */
  kind?: 'sash' | 'shutters';
  timber?: number;
  shutter?: number;
  /** Colour of its own tiled roof (default `P.coppi`); false where the main roof covers it. `eave` is its overhang (default 0.7). */
  roof?: number | false;
  eave?: number;
}

export interface AwningOpts extends Opts {
  facing?: Facing;
  /** How far the front edge hangs below the back one (default 0.32 of its reach). */
  drop?: number;
  /** Height of the flap along the front (default 0.22; 0 for none). */
  valance?: number;
  /** A second colour for every other strip. */
  stripe?: number;
  arm?: number;
}

declare module './builder' {
  interface Builder {
    /** A wall face or block w × h × d of very large stones, laid like `b.ashlar` (d = 0 is only a skin). For a face 8 × 4 m: 540 triangles in boulders, 300 polygonal, 60 to 100 coursed. */
    cyclopean(w: number, h: number, d: number, color: number, o?: CyclopeanOpts): this;
    /** A passage `len` along Z, w wide and h high to its point, closed by courses that step inwards. No arch stones. About 230 triangles; up to 2,100 with its outside in boulders. */
    corbelVault(w: number, len: number, h: number, color: number, o?: CorbelVaultOpts): this;
    /** A beehive tomb: a chamber of radius r and height h in an earth mound, entered from +Z by an open passage. `at` is the middle of the chamber floor. About 1,000 triangles, 1,600 open. */
    tholosTomb(r: number, h: number, color: number, o?: TholosTombOpts): this;
    /** A round plastered hearth of radius r with four columns that taper downwards. About 180 triangles and 120 a column. */
    megaronHearth(r: number, o?: MegaronHearthOpts): this;
    /** A Greek column, r at the foot of the shaft and h high with base and capital. `orderSize` gives true proportions. 108 triangles Doric, about 200 Ionic or Corinthian; 44 to 94 'low'; 530 to 1,100 'high'. */
    orderColumn(r: number, h: number, color: number, o?: OrderColumnOpts): this;
    /** Architrave, frieze and cornice over columns at `xs` (and `zs`), h high in all. `at` is the level of the capitals' tops. About 25 triangles a triglyph and 60 a side; 60 to 340 a side Ionic. */
    entablature(xs: number[], h: number, color: number, o?: EntablatureOpts): this;
    /** A triangular gable w wide over its cornice and h high, its field sunk; `at` is the middle of its foot on the plane of the field. About 40 triangles, 140 to 180 with ornaments. */
    pediment(w: number, h: number, color: number, o?: PedimentOpts): this;
    /** A pitched roof over a w × d rectangle, rising h, with rows of pan and cover tiles. 50 to 170 triangles 'low'; otherwise 110 to 700 on a house and never more than about 1,600. */
    tileRoof(w: number, d: number, h: number, color: number, o?: TileRoofOpts): this;
    /** Theatre seating round an open side at +Z: the first row at radius r, `rows` rows. `at` is the middle of the round floor. About 3,000 triangles for 20 rows, 4,800 for a full theatre of 55. */
    cavea(r: number, rows: number, color: number, o?: CaveaOpts): this;
    /** Byzantine wall: squared stones framed one by one in thin brick, on a base of large blocks. Used like `b.ashlar`. About 600 triangles for 8 × 4 m with a window. */
    cloisonne(w: number, h: number, d: number, color: number, o?: CloisonneOpts): this;
    /** A domed drum of radius r (to the middle of a side) with arched eaves; h is the height of its corners. About 1,550 triangles, 1,200 with flat eaves and no columns. `tileDomeHeight` gives the top. */
    tileDome(r: number, h: number, color: number, o?: TileDomeOpts): this;
    /** An upper room w wide and h high carried out over the street by `out`; `at` is the middle of its floor on the wall. About 270 triangles. */
    sachnisi(w: number, h: number, out: number, color: number, o?: SachnisiOpts): this;
    /** A canvas awning w wide reaching `out` from the wall; `at` is the middle of its top edge on the wall. About 40 triangles, 90 striped. */
    awning(w: number, out: number, color: number, o?: AwningOpts): this;
  }
}

// ------------------------------------------------------------------ walls: one block or skin, its openings and broken top

interface FaceIn { side: Side; p: Pt; hw: number; gaps: Gap[]; topAt?: (x: number) => number }
interface Hole { side: Side; g: Gap; sill: boolean; deep: number; color: number | null; shade?: number }

/** The four faces of a block (or one skin) with holes cut in them, and what the holes show. `dress` lays the stones. */
function wallBody(b: Builder, w: number, h: number, d: number, o: Opts & { facing?: Facing; only?: Side[]; ruin?: number; top?: number }, I: { color: number; joint: number; seed: number; gable?: number; holes: Hole[]; dress(B: Bags, f: FaceIn): void }) {
  const B = new Bags(), only = o.only ?? SIDES, skin = d <= 0, ruin = o.ruin ?? 0, broken = ruin > 0 ? brokenAt(h, ruin, I.seed) : undefined, J = B.of(I.joint), G = ruin ? 0 : I.gable ?? 0;
  // a broken top is one line of steps along the longer side, the same on both faces
  const long = Math.max(w, d), cells = Math.max(2, Math.round(long / 1.1));
  for (const side of (skin ? ['+z'] : SIDES) as Side[]) {
    const i = SIDES.indexOf(side), a = (i * Math.PI) / 2, dist = skin ? 0 : (i % 2 ? w : d) / 2, hw = (i % 2 ? d : w) / 2, p = frame([Math.sin(a) * dist, 0, Math.cos(a) * dist], a);
    const mine = I.holes.filter((q) => q.side === side), gaps = mine.map((q) => q.g), n = broken && (w >= d) === (i % 2 === 0) ? cells : 1;
    const at = broken && ((x: number) => { const k = Math.max(0, Math.min(n - 1, Math.floor(((x + hw) / (2 * hw)) * n))), v = p(-hw + ((k + 0.5) * 2 * hw) / n, 0, 0), u = w >= d ? v[0] : v[2]; return Math.min(h, broken((Math.max(0, Math.min(cells - 1, Math.floor((u / long + 0.5) * cells))) + 0.5) * (long / cells) * 1.7, 0)); });
    const peak = G && i % 2 === 0, pts: V2[] = [[-hw, 0], [hw, 0]];
    if (at) for (let k = n - 1; k >= 0; k--) { const y = at(-hw + ((k + 0.5) * 2 * hw) / n); pts.push([-hw + ((k + 1) * 2 * hw) / n, y], [-hw + (k * 2 * hw) / n, y]); }
    else if (peak) pts.push([hw, h], [0, h + G], [-hw, h]);
    else pts.push([hw, h], [-hw, h]);
    const dressed = only.includes(side);
    // a skin lies on a wall that is there already: its openings are drawn on the face
    sheet(dressed ? J : B.of(I.color), p, pts, skin ? gaps.filter((_, k) => mine[k].color === null) : gaps);
    if (dressed) I.dress(B, { side, p, hw, gaps, topAt: at ?? (peak ? (x) => h + G * (1 - Math.abs(x) / hw) : undefined) });
    for (const q of mine) {
      if (!skin) lining(B.of(q.shade ?? tint(I.color, -0.06)), p, q.g, 0, -q.deep, q.sill);
      if (q.color === null) continue;
      const T = new Tris();
      tflat(T, p, q.g.line, skin ? 0.03 : -q.deep);
      place(b, o, () => put(b, T, q.color!, { ...o, jitter: false }));
    }
    if (at && !skin && side === (w >= d ? '+z' : '+x')) {
      const t = w >= d ? d : w, J = B.of(tint(I.color, -0.05));
      for (let k = 0, prev = 0; k < n; k++) {
        const x0 = -hw + (k * 2 * hw) / n, x1 = x0 + (2 * hw) / n, y = at((x0 + x1) / 2);
        J.quad(p(x0, y, 0), p(x1, y, 0), p(x1, y, -t), p(x0, y, -t));
        if (k && Math.abs(y - prev) > 1e-3) J.quad(p(x0, y, 0), p(x0, prev, 0), p(x0, prev, -t), p(x0, y, -t));
        prev = y;
      }
    }
  }
  if (!skin && !broken) {
    const T = B.of(o.top ?? tint(I.color, 0.02)), X = w / 2, Z = d / 2;
    if (G) for (const s of [1, -1]) T.quad([s * X, h, Z], [0, h + G, Z], [0, h + G, -Z], [s * X, h, -Z]);
    else T.quad([-X, h, Z], [X, h, Z], [X, h, -Z], [-X, h, -Z]);
  }
  place(b, o, () => B.flush(b, o));
}
/** Holes cut through a block appear on the far face too. */
function throughs(holes: (Hole & { through?: boolean })[], w: number, d: number): Hole[] {
  return holes.flatMap((q) => {
    if (!q.through) return [q];
    const i = SIDES.indexOf(q.side), t = i % 2 ? w : d, flip = (l: V2[]): V2[] => l.map(([x, y]) => [-x, y] as V2).reverse();
    return [{ ...q, color: null, deep: t }, { ...q, color: null, deep: 0.001, side: SIDES[(i + 2) % 4], g: { ...q.g, x: -q.g.x, line: flip(q.g.line) } }];
  });
}

// ------------------------------------------------------------------ great stones

type Poly = V2[];
/** The part of a convex polygon on the side of a line where nx·x + ny·y <= c. */
function clipHalf(poly: Poly, nx: number, ny: number, c: number): Poly {
  const out: Poly = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length], da = nx * a[0] + ny * a[1] - c, db = nx * b[0] + ny * b[1] - c;
    if (da <= 0) out.push(a);
    if ((da < 0 && db > 0) || (da > 0 && db < 0)) { const t = da / (da - db); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
  }
  return out;
}
const areaOf = (p: Poly) => { let s = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; s += a[0] * b[1] - b[0] * a[1]; } return s / 2; };
/** What is left of a convex polygon outside a convex obstacle: convex pieces. */
function without(poly: Poly, hole: Poly): Poly[] {
  const H = areaOf(hole) < 0 ? [...hole].reverse() : hole, out: Poly[] = [];
  let rest = poly;
  for (let i = 0; i < H.length && rest.length > 2; i++) {
    const a = H[i], b = H[(i + 1) % H.length], nx = b[1] - a[1], ny = a[0] - b[0], c = nx * a[0] + ny * a[1];
    const part = clipHalf(rest, -nx, -ny, -c);
    if (part.length > 2) out.push(part);
    rest = clipHalf(rest, nx, ny, c);
  }
  // nothing of the obstacle inside: keep the stone whole
  return rest.length > 2 && Math.abs(areaOf(rest)) > 1e-4 ? out : [poly];
}

/** Irregular stones over a face: boulders with small stones between them, or many-sided blocks fitted together. */
function greatStones(B: Bags, p: Pt, hw: number, y0: number, y1: number, color: number, fitted: boolean, sw: number, sh: number, seed: number, holes: Poly[], topAt?: (x: number) => number) {
  if (y1 - y0 < 0.2 || hw < 0.1) return;
  const rnd = mulberry32(Math.round(seed * 977 + hw * 131 + p(0, 0, 0)[0] * 17 + p(0, 0, 0)[2] * 41) >>> 0), ny = Math.max(1, Math.round((y1 - y0) / sh)), nx = Math.max(1, Math.round((hw * 2) / sw)), ch = (y1 - y0) / ny, cw = (hw * 2) / nx, k = ch / cw, j = fitted ? 0.62 : 0.5;
  const pts: V2[] = [];
  for (let i = -1; i <= ny; i++) for (let m = -1; m <= nx; m++) pts.push([-hw + (m + (i & 1 ? 0.95 : 0.45) + (rnd() - 0.5) * j) * cw, y0 + (i + 0.5 + (rnd() - 0.5) * j) * ch]);
  const seen = new Set<string>();
  for (const [cx, cy] of pts) {
    let cell: Poly = [[-hw, y0], [hw, y0], [hw, y1], [-hw, y1]];
    for (const [qx, qy] of pts) {
      const dx = (qx - cx) * k, dy = qy - cy, l = dx * dx + dy * dy;
      if (l < 1e-9 || l > ch * ch * 12) continue;
      // nearer to this stone's middle than to its neighbour's, measured with long stones made square
      cell = clipHalf(cell, dx * k, dy, dx * k * ((cx + qx) / 2) + dy * ((cy + qy) / 2));
      if (cell.length < 3) break;
    }
    if (cell.length < 3) continue;
    const corners = cell;
    let parts: Poly[] = [cell];
    for (const h of holes) parts = parts.flatMap((q) => without(q, h));
    for (let q of parts) {
      if (topAt) { const xs = q.map((v) => v[0]), a = Math.min(...xs), c = Math.max(...xs); q = clipHalf(q, 0, 1, Math.min(topAt(a + 0.01), topAt((a + c) / 2), topAt(c - 0.01))); }
      // corners that fall together after clipping are one corner
      q = q.filter((v, i) => { const u = q[(i + q.length - 1) % q.length]; return Math.hypot(v[0] - u[0], v[1] - u[1]) > 0.04; });
      const A = Math.abs(areaOf(q));
      if (q.length < 3 || A < cw * ch * 0.035) continue;
      const mx = q.reduce((s, v) => s + v[0], 0) / q.length, my = q.reduce((s, v) => s + v[1], 0) / q.length, gap = fitted ? 0.018 : 0.05, T = B.of(tint(color, (Math.floor(rnd() * 5) - 2) * 0.022));
      const toward = (v: V2, g: number, f = 1): V2 => { const l = Math.hypot(v[0] - mx, v[1] - my) || 1, e = Math.max(0.25, 1 - g / l) * f; return [mx + (v[0] - mx) * e, my + (v[1] - my) * e]; };
      const rim = q.map((v) => toward(v, gap)), n = q.length;
      if (fitted) {
        const z = 0.045 + rnd() * 0.03, c = p(mx + (rnd() - 0.5) * cw * 0.25, my + (rnd() - 0.5) * ch * 0.25, z);
        for (let i = 0; i < n; i++) T.tri(p(rim[i][0], rim[i][1], 0.025), p(rim[(i + 1) % n][0], rim[(i + 1) % n][1], 0.025), c);
      } else {
        const z = Math.min(0.22, Math.sqrt(A) * 0.17), inn = q.map((v) => { const [x, y] = toward(v, gap, 0.6 + rnd() * 0.12); return p(x, y, z * (0.75 + rnd() * 0.5)); }), out = rim.map((v) => p(v[0], v[1], 0.015));
        for (let i = 0; i < n; i++) T.quad(out[i], out[(i + 1) % n], inn[(i + 1) % n], inn[i]);
        for (let i = 1; i + 1 < n; i++) T.tri(inn[0], inn[i], inn[i + 1]);
      }
    }
    if (fitted) continue;
    // small stones wedged where three boulders meet
    for (const [x, y] of corners) {
      const key = `${Math.round(x * 20)},${Math.round(y * 20)}`;
      if (seen.has(key)) continue;
      seen.add(key);
      const e = 0.09 + rnd() * 0.09;
      if (rnd() < 0.45 || Math.abs(x) > hw - e * 1.4 || y < y0 + e || y > y1 - e || (topAt && y > Math.min(topAt(x - e), topAt(x + e)) - e)) continue;
      if (holes.some((h) => { const s = areaOf(h) < 0 ? -1 : 1; return h.every((a, i) => { const c = h[(i + 1) % h.length]; return s * ((c[0] - a[0]) * (y - a[1]) - (c[1] - a[1]) * (x - a[0])) > -e * 1.3 * Math.hypot(c[0] - a[0], c[1] - a[1]); }); })) continue;
      const a0 = rnd() * 1.5, T = B.of(tint(color, 0.05)), c = p(x, y, 0.11 + rnd() * 0.04), v = [0, 1, 2, 3].map((i) => { const a = a0 + (i / 4) * TAU, r = e * (0.8 + rnd() * 0.5); return p(x + Math.cos(a) * r * 1.3, y + Math.sin(a) * r, 0.02); });
      for (let i = 0; i < 4; i++) T.tri(v[i], v[(i + 1) % 4], c);
    }
  }
}

/** Relief-triangle, corbelled opening or lintel as a gap in a wall. */
const triGap = (x: number, y0: number, a: number, h: number): Gap => ({ x, y0, y1: y0 + h, a, ys: y0, right: [[a, y0], [0, y0 + h]], line: [[x - a, y0], [x, y0 + h], [x + a, y0]] });
function corbelGap(x: number, y0: number, w: number, h: number): Gap {
  const a = w / 2, ys = y0 + h * 0.36;
  return { x, y0, y1: y0 + h, a, ys, right: [[a, ys], [0, y0 + h]], line: [[x - a, y0], [x - a, ys], [x, y0 + h], [x + a, ys], [x + a, y0]] };
}
const STONE = { cyclopean: [1.35, 0.95], polygonal: [0.95, 0.75], coursed: [1.7, 0.8] } as const;

function cyclopean(this: Builder, w: number, h: number, d: number, color: number, o: CyclopeanOpts = {}): Builder {
  const manner = o.manner ?? 'cyclopean', only = o.only ?? SIDES, skin = d <= 0, ruin = o.ruin ?? 0, seed = o.seed ?? 1, joint = o.joint ?? tint(color, manner === 'cyclopean' ? -0.2 : -0.13);
  const area = (skin ? w : (SIDES.filter((s) => only.includes(s)).reduce((s, f) => s + (f === '+z' || f === '-z' ? w : d), 0))) * h * (1 - ruin * 0.4);
  const grow = Math.sqrt(Math.max(1, area / ((o.stone ?? STONE[manner][0]) * (o.course ?? STONE[manner][1])) / (o.stones ?? 110))), sw = (o.stone ?? STONE[manner][0]) * grow, sh = (o.course ?? STONE[manner][1]) * grow;
  const list = ruin > 0.5 ? [] : o.openings ?? [], blocks: { side: Side; x0: number; x1: number; y0: number; y1: number; color: number }[] = [], extra: { side: Side; g: Gap }[] = [];
  const holes = throughs(list.flatMap((q): (Hole & { through?: boolean })[] => {
    const side = q.side ?? '+z', x = q.x ?? 0, y0 = q.sill ?? 0, corbel = q.shape === 'corbel', g = corbel ? corbelGap(x, y0, q.w, q.h) : gapOf(x, y0, q.w, q.h, 'flat');
    const t = side === '+z' || side === '-z' ? d : w, deep = Math.min(q.reveal ?? 0.7, skin ? 0.35 : t / 2), dark = tint(color, -0.45);
    const res: (Hole & { through?: boolean })[] = [{ side, g, sill: y0 > 0.01, deep, color: q.color === undefined ? dark : q.color, through: q.through }];
    if (corbel) return res;
    const L = q.lintel === false ? undefined : typeof q.lintel === 'object' ? q.lintel : {}, over = L?.over ?? q.w * 0.42, lh = L ? L.h ?? Math.max(0.4, q.w * 0.34) : 0, yl = y0 + q.h;
    if (L) blocks.push({ side, x0: x - q.w / 2 - over, x1: x + q.w / 2 + over, y0: yl, y1: yl + lh, color: L.color ?? tint(color, 0.04) });
    if (q.jambs) for (const s of [1, -1]) { const e = x + (s * q.w) / 2, jw = q.w * 0.24; blocks.push({ side, x0: Math.min(e, e + s * jw), x1: Math.max(e, e + s * jw), y0, y1: yl, color: L?.color ?? tint(color, 0.04) }); }
    if (q.relief) {
      const R = typeof q.relief === 'object' ? q.relief : {}, rh = Math.min(R.h ?? q.w * 1.15, h - yl - lh - 0.15);
      if (rh > 0.2) res.push({ side, g: triGap(x, yl + lh, q.w / 2 + over * 0.45, rh), sill: true, deep: R.fill == null ? deep : 0.22, color: R.fill === undefined ? dark : R.fill });
    }
    return res;
  }), w, d);
  for (const k of blocks) extra.push({ side: k.side, g: gapOf((k.x0 + k.x1) / 2, k.y0, k.x1 - k.x0, k.y1 - k.y0, 'flat') });
  const L = layOf(color, { manner: 'block', course: sh, stone: sw, stones: 9999, seed }, area, 'block');
  wallBody(this, w, h, d, o, {
    color, joint, seed, holes,
    dress: (B, f) => {
      const more = [...f.gaps, ...extra.filter((e) => e.side === f.side).map((e) => e.g)];
      if (manner === 'coursed') lay(B, f.p, -f.hw, f.hw, 0, h, L, more, f.topAt);
      else greatStones(B, f.p, f.hw, 0, h, color, manner === 'polygonal', sw, sh, seed + SIDES.indexOf(f.side), more.map((g) => g.line), f.topAt);
      for (const k of blocks) if (k.side === f.side) tbox(B.of(k.color), f.p, k.x0 + 0.015, k.x1 - 0.015, k.y0 + 0.015, k.y1 - 0.015, 0, manner === 'cyclopean' ? 0.16 : 0.09, false, true);
    },
  });
  return this;
}

/** The stepped inside of a corbelled vault from the left foot over the point to the right foot: [x, y] corners. */
function corbelLine(a: number, h: number, ys: number, n: number): V2[] {
  const R: V2[] = [[a, 0]];
  for (let i = 0; i < n; i++) {
    // the sides lean in slowly at first; the last gap is closed by a cap stone
    const t = i / n, x = a * (1 - Math.pow(t, 1.15)), x2 = a * (1 - Math.pow((i + 1) / n, 1.15)), y = ys + (h - ys) * t;
    if (i === 0) R.push([a, ys + (h - ys) / n]);
    else R.push([x, y], [x, y + (h - ys) / n]);
    if (i === n - 1) R.push([Math.min(x2, 0), y + (h - ys) / n]);
  }
  return [...R].reverse().slice(1).map(([x, y]) => [-x, y] as V2).reverse().concat(R.slice().reverse()).filter((v, i, l) => i === 0 || Math.hypot(v[0] - l[i - 1][0], v[1] - l[i - 1][1]) > 1e-4);
}

function corbelVault(this: Builder, w: number, len: number, h: number, color: number, o: CorbelVaultOpts = {}): Builder {
  const B = new Bags(), a = w / 2, t = o.t ?? 1.2, H = h + (o.over ?? 0.8), Z = len / 2, X = a + t, ys = o.spring ?? h / 3, n = o.steps ?? Math.max(4, Math.min(10, Math.round((h - ys) / 0.45))), body = o.body !== false, cut = o.cut === '+x' ? 1 : o.cut === '-x' ? -1 : 0, inside = o.inside ?? tint(color, -0.05), manner = o.manner ?? 'plain';
  const line = corbelLine(a, h, ys, n), side = (x: number) => (x > 1e-6 ? 1 : x < -1e-6 ? -1 : 0), seg = Math.max(1, Math.min(4, Math.round(len / 3)));
  for (let i = 0; i + 1 < line.length; i++) {
    const p = line[i], q = line[i + 1], s = side(p[0] + q[0]);
    if (cut && s === cut) continue;
    const flat = Math.abs(p[1] - q[1]) < 1e-4;
    if (flat) B.of(tint(inside, -0.06)).quad([p[0], p[1], Z], [q[0], q[1], Z], [q[0], q[1], -Z], [p[0], p[1], -Z]);
    else for (let k = 0; k < seg; k++) { const z0 = -Z + (len * k) / seg, z1 = z0 + len / seg; B.of(tint(inside, (Math.floor(hash2(i, k, o.seed ?? 1) * 3) - 1) * 0.022)).quad([p[0], p[1], z1], [q[0], q[1], z1], [q[0], q[1], z0], [p[0], p[1], z0]); }
  }
  if (o.floor !== false) B.of(o.floor ?? tint(color, -0.08)).quad([-a, 0.02, Z], [a, 0.02, Z], [a, 0.02, -Z], [-a, 0.02, -Z]);
  const back = o.back ?? 'open';
  if (back === 'wall') { const T = B.of(tint(inside, -0.05)), half = line.filter((v) => !cut || side(v[0]) !== cut); tflat(T, (x, y, z) => [x, y, z], cut ? [...half, [0, 0]] : line, -Z + 0.02); }
  if (body) {
    const T = B.of(manner === 'plain' ? color : tint(color, -0.16)), x0 = cut < 0 ? 0 : -X, x1 = cut > 0 ? 0 : X;
    // the two ends: the wall round the stepped opening
    const inner = cut ? line.filter((v) => side(v[0]) !== cut) : line;
    for (const z of [Z, -Z]) {
      const ring: V2[] = cut > 0 ? [[x0, 0], ...inner, [0, H], [x0, H]] : cut < 0 ? [...inner, [x1, 0], [x1, H], [0, H]] : [[x0, 0], ...inner, [x1, 0], [x1, H], [x0, H]];
      tflat(T, (x, y, zz) => [x, y, zz], ring, z);
    }
    for (const s of [1, -1]) if (s !== cut) T.quad([s * X, 0, Z], [s * X, 0, -Z], [s * X, H, -Z], [s * X, H, Z]);
    B.of(tint(color, 0.02)).quad([x0, H, Z], [x1, H, Z], [x1, H, -Z], [x0, H, -Z]);
    if (cut) { const v = line.filter((q2) => Math.abs(q2[0]) < 1e-4); T.quad([0, v.length ? v[0][1] : h, Z], [0, H, Z], [0, H, -Z], [0, v.length ? v[0][1] : h, -Z]); }
  }
  // the faces of the stepping courses at the front, each a long block, so that the closing reads from outside
  const F = B.of(tint(color, 0.035));
  for (const z of back === 'open' ? [Z, -Z] : [Z]) for (let i = 0; i < n; i++) for (const s of [1, -1]) {
    if (s === cut) continue;
    const y0 = ys + ((h - ys) * i) / n, y1 = ys + ((h - ys) * (i + 1)) / n, xi = a * (1 - Math.pow(i / n, 1.15)), xo = Math.min(X, xi + Math.max(0.5, a * 0.55) * (0.85 + hash2(i, s, 3) * 0.5)), e = z > 0 ? 0.05 : -0.05;
    F.quad([s * xi, y0 + 0.012, z + e], [s * xo, y0 + 0.012, z + e], [s * xo, y1 - 0.012, z + e], [s * xi, y1 - 0.012, z + e]);
    F.quad([s * xi, y0, z + e], [s * xi, y1, z + e], [s * xi, y1, z], [s * xi, y0, z]);
  }
  place(this, o, () => {
    B.flush(this, o);
    if (body && manner !== 'plain') {
      for (const s of [1, -1] as const) if (s !== cut) this.cyclopean(len, H, 0, color, { at: [s * X, 0, 0], facing: s > 0 ? '+x' : '-x', manner, seed: o.seed, stones: 36 });
      if (!cut) {
        this.cyclopean(X * 2, H, 0, color, { at: [0, 0, Z + 0.002], manner, seed: (o.seed ?? 1) + 5, stones: 20, openings: [{ w, h, shape: 'corbel', color: null }] });
        if (back === 'open') this.cyclopean(X * 2, H, 0, color, { at: [0, 0, -Z - 0.002], facing: '-z', manner, seed: (o.seed ?? 1) + 6, stones: 20, openings: [{ w, h, shape: 'corbel', color: null }] });
      }
    }
    if (o.collide) for (const s of [1, -1]) colliderHere(this, s * (a + t / 2), 0, t, len);
  });
  return this;
}

function tholosTomb(this: Builder, r: number, h: number, color: number, o: TholosTombOpts = {}): Builder {
  const B = new Bags(), dl = o.dromos?.len ?? r * 2.4, dw = (o.dromos?.w ?? r * 0.8) / 2, gw = o.door?.w ?? r * 0.37, gh = o.door?.h ?? h * 0.41, fh = o.front ?? h * 0.8, deep = o.door?.deep ?? r * 0.5;
  const mr = o.mound?.r ?? r * 1.8, mh = o.mound?.h ?? h * 1.1, earth = o.earth ?? P.bathaScrub, soil = tint(P.terraRossa, 0.03), open = !!o.open, t = Math.min(1.4, (mr - r) * 0.4), Zf = Math.sqrt(Math.max(0, r * r - (gw * gw) / 4)) + deep, seed = o.seed ?? 1, inside = o.inside ?? tint(color, -0.02);
  // the profile of the mound: a spreading foot, steep half way up, a rounded top. It must clear the chamber
  const prof: V2[] = [[1, 0], [0.86, 0.1], [0.74, 0.28], [0.6, 0.54], [0.46, 0.77], [0.26, 0.94], [0, 1]];
  const heap = (k: number): V2 => [mr * prof[k][0], mh * prof[k][1]];
  const pol = (rad: number, y: number, a: number): V => [Math.sin(a) * rad, y, Math.cos(a) * rad];
  // the slice taken out when it is open, on the +X side, and the notch of the passage in front
  const c0 = 0.62, c1 = 2.5, wall = 0.9, half = dw + wall, aN = Math.asin(Math.min(0.95, half / Zf)), segs = 28, E = B.of(earth);
  const arcs: V2[] = open ? [[aN, c0], [c1, TAU - aN]] : [[aN, TAU - aN]];
  for (const [a0, a1] of arcs) {
    const n = Math.max(2, Math.round(((a1 - a0) / TAU) * segs));
    for (let i = 0; i < n; i++) for (let k = 0; k < 6; k++) {
      const x = a0 + ((a1 - a0) * i) / n, y = a0 + ((a1 - a0) * (i + 1)) / n, p = heap(k), q = heap(k + 1);
      if (k === 5) E.tri(pol(p[0], p[1], x), pol(p[0], p[1], y), pol(0, q[1], x)); else E.quad(pol(p[0], p[1], x), pol(p[0], p[1], y), pol(q[0], q[1], y), pol(q[0], q[1], x));
    }
  }
  // over the front the heap comes forward to the top of the facade
  const yF = Math.min(fh + 0.25, mh * 0.9), nk = 5, ks = Math.min(5, Math.max(1, prof.findIndex((v) => v[1] * mh >= yF)));
  for (let i = 0; i < nk; i++) {
    const a = -aN + (2 * aN * i) / nk, c = -aN + (2 * aN * (i + 1)) / nk, fx = (q: number): V => [Math.max(-half, Math.min(half, Math.tan(q) * Zf)), yF, Zf];
    const q = heap(ks);
    E.quad(fx(a), fx(c), pol(q[0], q[1], c), pol(q[0], q[1], a));
    for (let k = ks; k < 6; k++) { const p = heap(k), g = heap(k + 1); if (k === 5) E.tri(pol(p[0], p[1], a), pol(p[0], p[1], c), [0, mh, 0]); else E.quad(pol(p[0], p[1], a), pol(p[0], p[1], c), pol(g[0], g[1], c), pol(g[0], g[1], a)); }
  }
  for (const s of [1, -1]) {
    // the edge of the mound where the front cuts into it
    const line: V[] = [];
    for (let k = 0; k <= ks; k++) { const v = heap(k); line.push(pol(v[0], v[1], s * aN)); }
    const top: V = [s * half, yF, Zf], low: V = [s * half, 0, Zf];
    for (let k = 0; k + 1 < line.length; k++) E.tri(line[k], line[k + 1], top);
    E.tri(low, line[0], top);
  }
  // ---- the passage: two walls that rise towards the front, earth banked behind them
  const z1 = Zf + dl, C = layOf(color, { manner: 'block', course: Math.max(0.55, fh / 15), stone: Math.max(1.3, dl / 15), stones: 9999, seed }, 1, 'block'), jc = tint(color, -0.12), yOut = 0.5;
  const rise = (z: number) => yOut + (fh - yOut) * Math.pow(Math.max(0, Math.min(1, (z1 - z) / dl)), 0.9), nz = 6;
  for (const s of [1, -1]) {
    const f = frame([s * dw, 0, Zf + dl / 2], s > 0 ? -Math.PI / 2 : Math.PI / 2), hl = dl / 2, zOf = (x: number) => f(x, 0, 0)[2], line: V2[] = [];
    for (let i = 0; i <= nz; i++) { const x = -hl + (dl * i) / nz; line.push([x, rise(zOf(x))]); }
    sheet(B.of(jc), f, [[-hl, 0], [hl, 0], ...[...line].reverse()], []);
    lay(B, f, -hl, hl, 0, fh, C, [], (x) => rise(zOf(x)));
    for (let i = 0; i < nz; i++) {
      const [xa, ya] = line[i], [xb, yb] = line[i + 1], za = zOf(xa), zb = zOf(xb), foot = (y: number, z: number): number => Math.min(half + y * 1.15 + 0.3, Math.max(half + 0.3, z < mr ? Math.sqrt(mr * mr - z * z) : mr));
      B.of(tint(color, 0.02)).quad([s * dw, ya, za], [s * dw, yb, zb], [s * half, yb, zb], [s * half, ya, za]);
      E.quad([s * half, ya, za], [s * half, yb, zb], [s * foot(yb, zb), 0, zb], [s * foot(ya, za), 0, za]);
      if (i === (s > 0 ? nz - 1 : 0)) { const y = s > 0 ? yb : ya; B.of(jc).quad([s * dw, 0, z1], [s * half, 0, z1], [s * half, y, z1], [s * dw, y, z1]); E.tri([s * half, 0, z1], [s * foot(y, z1), 0, z1], [s * half, y, z1]); }
    }
  }
  B.of(o.floor ?? tint(P.wadiGravel, 0.02)).quad([-dw, 0.03, z1], [dw, 0.03, z1], [dw, 0.03, Zf], [-dw, 0.03, Zf]);
  // ---- the front: doorway, lintel, relieving triangle
  const F = frame([0, 0, Zf], 0), lh = gh * 0.17, over = Math.min(gw * 0.5, dw - gw / 2 - 0.05), door = gapOf(0, 0, gw, gh, 'flat'), rel = triGap(0, gh + lh, gw * 0.52, Math.min(gw * 1.35, fh - gh - lh - 0.3)), lin = gapOf(0, gh, gw + over * 2, lh, 'flat');
  sheet(B.of(jc), F, [[-dw, 0], [dw, 0], [dw, fh], [-dw, fh]], [door, rel]);
  lay(B, F, -dw, dw, 0, fh, C, [door, rel, lin]);
  B.of(tint(color, 0.02)).quad([-half, fh, Zf], [half, fh, Zf], [half, yF, Zf - 0.05], [-half, yF, Zf - 0.05]);
  tbox(B.of(tint(color, 0.05)), F, -gw / 2 - over, gw / 2 + over, gh, gh + lh, 0, 0.1, false, true);
  for (const [i, e] of [0.16, 0.36].entries()) surroundT(B.of(tint(color, 0.05)), F, { ...door, a: gw / 2 + e - 0.08, line: door.line.map(([x, y]) => [x + Math.sign(x) * (e - 0.12), y > 0.1 ? y + e - 0.12 : y] as V2) }, 0.1, 0.07 - i * 0.03);
  lining(B.of(tint(color, -0.1)), F, rel, 0, -0.45);
  const dark = new Tris(), slab = new Tris();
  tflat(o.relief != null ? slab : dark, F, rel.line, o.relief != null ? -0.12 : -0.45);
  // the way through the wall, seen from outside: sides, lintel, and dark beyond (or the chamber itself)
  lining(B.of(tint(color, -0.06)), F, door, 0, open ? -deep : -deep * 0.8, false);
  B.of(tint(color, -0.12)).quad([-gw / 2, 0.02, Zf], [gw / 2, 0.02, Zf], [gw / 2, 0.02, Zf - deep], [-gw / 2, 0.02, Zf - deep]);
  if (!open) tflat(dark, F, door.line, -deep * 0.8);
  if (o.columns !== undefined) for (const s of [1, -1]) {
    // half-columns, a little thicker above, on a square block
    const x = s * (gw / 2 + 0.62), T = B.of(o.columns), cr = Math.min(0.3, gw * 0.11);
    tbox(B.of(tint(color, 0.03)), F, x - cr * 1.5, x + cr * 1.5, 0, 0.3, 0, cr * 1.6, false, false);
    turn(T, [[cr * 0.85, 0.3], [cr, gh], [cr * 1.5, gh + cr * 0.5], [cr * 1.5, gh + cr * 0.9], [cr * 1.25, gh + cr * 1.2]], 10, x, Zf + 0.02);
    tbox(T, F, x - cr * 1.5, x + cr * 1.5, gh + cr * 1.2, gh + cr * 1.8, 0, cr * 1.6, false, true);
  }
  // ---- the chamber: rings of stone, each a little further in
  if (open) {
    const nr = 14, rad = (k: number) => { const u = k / nr; return r * Math.sqrt(Math.max(0, 1 - Math.pow(u, 1.7))); }, a0 = c1, sweep = TAU - (c1 - c0), n = 22, doorA = Math.asin(gw / 2 / r);
    for (let k = 0; k < nr; k++) {
      const y0 = (h * k) / nr, y1 = (h * (k + 1)) / nr, r0 = rad(k), r1 = rad(k + 1), T = B.of(tint(inside, k % 2 ? -0.03 : 0.015));
      for (let i = 0; i < n; i++) {
        let x = a0 + (sweep * i) / n, y = a0 + (sweep * (i + 1)) / n;
        // the doorway
        if (y1 <= gh + (h / nr) * 0.5) { const lo = TAU - doorA, hi = TAU + doorA; if (x >= lo && y <= hi) continue; if (x < lo && y > lo) { if (y > hi) T.quad(pol(r0, y0, hi), pol(r0, y0, y), pol(r1, y1, y), pol(r1, y1, hi)); y = lo; } else if (x < hi && y > hi) x = hi; }
        if (r1 < 1e-3) T.tri(pol(r0, y0, x), pol(r0, y0, y), [0, y1, 0]); else T.quad(pol(r0, y0, x), pol(r0, y0, y), pol(r1, y1, y), pol(r1, y1, x));
      }
      // the wall cut through at the two edges of the slice
      for (const a of [c0, c1]) B.of(tint(color, k % 2 ? 0 : 0.045)).quad(pol(r0, y0, a), pol(r0 + t, y0, a), pol(r1 + t, y1, a), pol(r1, y1, a));
    }
    const T = B.of(soil);
    for (const a of [c0, c1]) for (let k = 0; k < 6; k++) {
      // the heap in section, from the back of the stones to its surface
      const p = heap(k), q = heap(k + 1), at2 = (y: number) => (y >= h ? 0 : rad((y / h) * nr) + t);
      T.quad(pol(Math.min(at2(p[1]), p[0]), p[1], a), pol(p[0], p[1], a), pol(q[0], q[1], a), pol(Math.min(at2(q[1]), q[0]), q[1], a));
    }
    turn(B.of(o.floor ?? tint(P.wadiGravel, 0.02)), [[r + t, 0.04], [0, 0.04]], 24);
  }
  place(this, o, () => {
    B.flush(this, o);
    put(this, dark, tint(color, -0.5), { ...o, jitter: false, glow: false });
    if (o.relief != null) put(this, slab, o.relief, o);
    if (o.collide) for (const s of [1, -1]) { colliderHere(this, s * (dw + wall / 2), Zf + dl / 2, wall, dl); colliderHere(this, s * (gw / 2 + mr * 0.42), 0, mr * 0.84, Zf * 2); }
  });
  return this;
}

/** The Mycenaean column: narrower at the foot, a cushion and a square slab on top. */
function taperColumn(B: Bags, x: number, z: number, h: number, r: number, shaft: number, cap: number, stone: number) {
  const ch = r * 1.9;
  turn(B.of(stone), [[r * 1.45, 0], [r * 1.4, r * 0.4], [0, r * 0.4]], 10, x, z);
  turn(B.of(shaft), [[r * 0.8, r * 0.4], [r, h - ch]], 10, x, z);
  turn(B.of(cap), [[r * 1.02, h - ch], [r * 1.12, h - ch * 0.84], [r * 1.62, h - ch * 0.62], [r * 1.5, h - ch * 0.32]], 10, x, z);
  tbox(B.of(cap), frame([x, 0, z], 0), -r * 1.6, r * 1.6, h - ch * 0.32, h, -r * 1.6, r * 1.6, true, true);
}

function megaronHearth(this: Builder, r: number, o: MegaronHearthOpts = {}): Builder {
  const B = new Bags(), h = o.h ?? 4, cr = o.colR ?? h * 0.055, s = (o.spacing ?? r * 2 + 1.7) / 2, plaster = o.plaster ?? P.stucco, flame = o.flame ?? P.frescoRed;
  if (o.hearth !== false) {
    const n = 20, T = B.of(plaster), p = (k: number, rr: number, y: number): V => [Math.sin((k / n) * TAU) * rr, y, Math.cos((k / n) * TAU) * rr];
    turn(T, [[r, 0], [r * 0.98, 0.22], [r * 0.72, 0.22], [r * 0.7, 0.13]], n);
    turn(B.of(tint(P.citadelStone, -0.25)), [[r * 0.7, 0.14], [0, 0.17]], n);
    // the painted rim: a ring of flames, and dabs down the side
    for (let k = 0; k < n; k++) {
      B.of(flame).tri(p(k + 0.12, r * 0.95, 0.228), p(k + 0.88, r * 0.95, 0.228), p(k + 0.8, r * 0.77, 0.228));
      if (k % 2 === 0) B.of(P.egyptianBlue).quad(p(k + 0.2, r * 1.006, 0.05), p(k + 0.8, r * 1.006, 0.05), p(k + 0.8, r * 0.998, 0.16), p(k + 0.2, r * 0.998, 0.16));
    }
  }
  for (const [x, z] of o.columns ?? [[s, s], [s, -s], [-s, -s], [-s, s]]) taperColumn(B, x, z, h, cr, o.shaft ?? P.frescoRed, o.cap ?? P.egyptianBlue, P.porosStone);
  place(this, o, () => B.flush(this, o));
  return this;
}

// ------------------------------------------------------------------ the orders

interface Shape { slim: number; taper: number; ent: number; abacus: number; cap: number; slab: number; ech: V2[] }
/** In lower radii: half-width of the abacus, height of the capital and of its slab, and the curve of the cushion under it. `slim` is height in lower diameters. */
const DORIC: Record<DoricAge, Shape> = {
  archaic: { slim: 4.2, taper: 0.75, ent: 0.045, abacus: 1.3, cap: 1, slab: 0.44, ech: [[0.75, 0], [1.12, 0.26], [1.27, 0.56]] },
  classical: { slim: 5.5, taper: 0.78, ent: 0.018, abacus: 1.07, cap: 0.86, slab: 0.38, ech: [[0.78, 0], [0.98, 0.34], [1.03, 0.48]] },
  hellenistic: { slim: 6.8, taper: 0.83, ent: 0.01, abacus: 1.01, cap: 0.76, slab: 0.32, ech: [[0.83, 0], [0.95, 0.32], [0.97, 0.44]] },
};
const IONIC = { slim: 9, taper: 0.85, ent: 0.014, base: 0.95, cap: 0.98 };
const CORINTHIAN = { slim: 10, taper: 0.86, ent: 0.014, base: 0.95, cap: 2.25 };

/** Usual proportions of a column h high: radius at the foot and the top of the shaft, full width of the abacus, height of the capital, and a fitting height for the entablature. */
export function orderSize(h: number, o: { order?: GreekOrder; age?: DoricAge } = {}): { r: number; top: number; abacus: number; cap: number; entablature: number } {
  const order = o.order ?? 'doric';
  if (order === 'doric') { const s = DORIC[o.age ?? 'classical'], r = h / s.slim / 2; return { r, top: r * s.taper, abacus: r * s.abacus * 2, cap: r * s.cap, entablature: h * (o.age === 'archaic' ? 0.42 : o.age === 'hellenistic' ? 0.26 : 0.33) }; }
  const s = order === 'ionic' ? IONIC : CORINTHIAN, r = h / s.slim / 2;
  return { r, top: r * s.taper, abacus: r * (order === 'ionic' ? 2.3 : 2.8), cap: r * s.cap, entablature: h * 0.22 };
}

/** A shaft from y0 to y1. Its sides are flat; every other one is shaded, or at 'high' the flutes are cut. */
function shaftT(B: Bags, r: number, taper: number, ent: number, y0: number, y1: number, H: number, sides: number, rows: number, color: number, o: { shade?: boolean; flutes?: number; fillet?: boolean; drums: number; seed: number; ragged?: boolean }) {
  const rad = (y: number) => { const t = (y - y0) / (H - y0); return r * (1 + (taper - 1) * t + ent * 4 * t * (1 - t)); };
  const rnd = mulberry32(o.seed * 311 + 5), ring: V2[] = [];
  // the corners of the plan as [angle, radius]
  if (o.flutes) for (let k = 0; k < o.flutes; k++) { const a = TAU / o.flutes; if (o.fillet) ring.push([(k - 0.1) * a, 1], [(k + 0.1) * a, 1], [(k + 0.5) * a, 0.9]); else ring.push([k * a, 1], [(k + 0.5) * a, 0.92]); }
  else for (let k = 0; k < sides; k++) ring.push([((k + 0.5) / sides) * TAU, 1]);
  const n = ring.length, tear = o.ragged ? ring.map(([a]) => (Math.sin(a + o.seed * 2.1) * 0.42 - 0.3 + (rnd() - 0.5) * 0.22) * r) : undefined, at = (k: number, y: number, last: boolean): V => { const [a, f] = ring[k % n], yy = last && tear ? y + tear[k % n] : y, q = rad(Math.min(yy, H)) * f; return [Math.sin(a) * q, yy, Math.cos(a) * q]; };
  const m = Math.max(rows, o.drums);
  for (let i = 0; i < m; i++) {
    const a = y0 + ((y1 - y0) * i) / m, c = y0 + ((y1 - y0) * (i + 1)) / m, tone = o.drums > 1 ? tint(color, (hash2(Math.floor((i * o.drums) / m), o.seed, 3) - 0.5) * 0.06) : color, T = B.of(tone), D = o.shade ? B.of(tint(tone, -0.035)) : T;
    for (let k = 0; k < n; k++) (k % 2 ? D : T).quad(at(k, a, false), at(k + 1, a, false), at(k + 1, c, i === m - 1), at(k, c, i === m - 1));
  }
  if (tear) for (let k = 0; k < n; k++) B.of(tint(color, 0.05)).tri(at(k, y1, true), at(k + 1, y1, true), [0, y1 - r * 0.3, 0]);
}

/** A roll of an Ionic capital, its axis along Z, with the spiral marked on both ends. */
function voluteT(B: Bags, x: number, y: number, R: number, z: number, color: number, segs: number, marked: boolean) {
  const T = B.of(color), p = (k: number, rr: number, zz: number): V => [x + Math.sin((k / segs) * TAU) * rr, y + Math.cos((k / segs) * TAU) * rr, zz];
  for (let k = 0; k < segs; k++) T.quad(p(k, R, z), p(k + 1, R, z), p(k + 1, R, -z), p(k, R, -z));
  for (const s of [1, -1]) {
    for (let k = 1; k + 1 < segs; k++) T.tri(p(0, R, s * z), p(k, R, s * z), p(k + 1, R, s * z));
    if (!marked) continue;
    const D = B.of(tint(color, -0.17)), e = s * (z + 0.03 * R), g = s * (z + 0.05 * R), q = (a: number, rr: number, zz: number): V => [x + Math.sin(a) * rr, y + Math.cos(a) * rr, zz];
    D.quad(q(0.2, R * 0.72, e), q(1.77, R * 0.72, e), q(3.34, R * 0.72, e), q(4.91, R * 0.72, e));
    T.quad(q(0.9, R * 0.44, g), q(2.47, R * 0.44, g), q(4.04, R * 0.44, g), q(5.61, R * 0.44, g));
  }
}

function orderColumn(this: Builder, r: number, h: number, color: number, o: OrderColumnOpts = {}): Builder {
  const order = o.order ?? 'doric', det = o.detail ?? 'normal', low = det === 'low', high = det === 'high', sides = low ? 8 : 12, B = new Bags(), cc = o.cap ?? color, C = B.of(cc), capital = o.capital !== false && o.broken === undefined, S = DORIC[o.age ?? 'classical'];
  const F = order === 'doric' ? S : order === 'ionic' ? IONIC : CORINTHIAN, taper = F.taper, base = order === 'doric' ? 0 : IONIC.base * r, foot = base && o.plinth ? r * 0.3 : 0, y0 = base + foot, capH = capital ? F.cap * r : 0, y1 = h - capH, I = (x: number, y: number, z: number): V => [x, y, z];
  const flutes = high && o.flutes !== false ? (typeof o.flutes === 'number' ? o.flutes : order === 'doric' ? 20 : 24) : undefined, cs = high ? 20 : sides;
  shaftT(B, r, taper, o.entasis ?? F.ent, y0, o.broken !== undefined ? Math.min(y1, Math.max(y0 + r, o.broken)) : y1, h - F.cap * r, sides, low ? 1 : high ? 4 : 2, color, { shade: !low && !high && o.flutes !== false, flutes, fillet: order !== 'doric', drums: Math.max(1, Math.min(o.drums ?? 1, high ? 99 : low ? 1 : 3)), seed: o.seed ?? 1, ragged: o.broken !== undefined });
  if (foot) tbox(C, I, -r * 1.4, r * 1.4, 0, foot, -r * 1.4, r * 1.4, true, false);
  if (base) turn(C, (low ? [[1.34, 0], [1.05, 0.95]] : high ? [[1.36, 0], [1.42, 0.13], [1.34, 0.3], [1.12, 0.38], [1.1, 0.56], [1.2, 0.62], [1.23, 0.72], [1.16, 0.85], [1.0, 0.95]] : [[1.38, 0], [1.38, 0.34], [1.1, 0.52], [1.18, 0.95]]).map(([a, y]) => [a * r, foot + y * r] as V2), high ? 20 : low ? 8 : 10);
  if (capital && order === 'doric') {
    const e = low ? [S.ech[0], S.ech[2]] : high ? [S.ech[0], [S.ech[0][0] + 0.03, 0.03], [S.ech[0][0] + 0.03, 0.07], S.ech[1], [(S.ech[1][0] + S.ech[2][0]) / 2 + 0.03, (S.ech[1][1] + S.ech[2][1]) / 2], S.ech[2]] : S.ech;
    turn(C, (e as V2[]).map(([a, y]) => [a * r, y1 + y * r] as V2), cs);
    // the square slab: its top is under the beam
    const A = S.abacus * r;
    tbox(C, I, -A, A, h - S.slab * r, h, -A, A, true, true);
  } else if (capital && order === 'ionic') {
    const ab = 0.16 * r, R = 0.46 * r, xv = 0.98 * r, y = h - ab - R, z = 0.92 * r;
    tbox(C, I, -1.15 * r, 1.15 * r, h - ab, h, -1.02 * r, 1.02 * r, true, true);
    // the band that joins the two rolls, and the round cushion below it
    C.quad(I(-xv, h - ab - 0.42 * r, z), I(xv, h - ab - 0.42 * r, z), I(xv, h - ab, z), I(-xv, h - ab, z));
    C.quad(I(-xv, h - ab - 0.42 * r, -z), I(xv, h - ab - 0.42 * r, -z), I(xv, h - ab, -z), I(-xv, h - ab, -z));
    C.quad(I(-xv, h - ab - 0.42 * r, z), I(xv, h - ab - 0.42 * r, z), I(xv, h - ab - 0.42 * r, -z), I(-xv, h - ab - 0.42 * r, -z));
    if (high) turn(C, [[taper * r, y1], [1.02 * r, y1 + 0.22 * r], [0.98 * r, h - ab - 0.42 * r]], 20);
    for (const s of [1, -1]) voluteT(B, s * xv, y, R, z * 1.03, cc, high ? 12 : low ? 5 : 7, !low);
    if (!high) shaftT(B, taper * r, 1, 0, y1, h - ab - 0.42 * r, h, low ? 6 : 6, 1, cc, { drums: 1, seed: 1 });
  } else if (capital) {
    const H = capH, ab = 0.3 * r, bell = B.of(tint(cc, -0.07)), n = 8, p = (a: number, q: number, y: number): V => [Math.sin(a) * q * r, y, Math.cos(a) * q * r], A = 1.42, mid = 1.08;
    turn(bell, [[taper * r, y1], [1.08 * r, h - ab]], low ? 6 : 8);
    if (low) turn(C, [[0.88 * r, y1], [1.3 * r, y1 + H * 0.52]], 6);
    else for (const [row, f0, f1] of [[0, 0, 0.36], [1, 0.22, 0.68]] as const) for (let k = 0; k < n; k++) {
      // a leaf stands against the bell and its tip curls over
      const a = ((k + row * 0.5) / n) * TAU, w = 0.3, b0 = 0.9 + f0 * 0.12, b1 = 1.0 + f1 * 0.2, ya = y1 + H * f0, yb = y1 + H * f1;
      C.quad(p(a - w, b0, ya), p(a + w, b0, ya), p(a + w * 0.72, b1, yb), p(a - w * 0.72, b1, yb));
      C.tri(p(a - w * 0.72, b1, yb), p(a + w * 0.72, b1, yb), p(a, b1 + 0.26, yb - H * 0.09));
      if (high) { C.tri(p(a - w, b0, ya), p(a, b0 + 0.1, ya), p(a, b1 + 0.05, yb)); C.tri(p(a + w, b0, ya), p(a, b0 + 0.1, ya), p(a, b1 + 0.05, yb)); }
    }
    // the slab, hollowed on each side, on four small scrolls at its corners
    const c8 = (k: number, y: number): V => { const a = (k * TAU) / 8; return k % 2 ? p(a, A * Math.SQRT2 * 0.93, y) : p(a, mid, y); };
    for (let k = 0; k < 8; k++) { C.quad(c8(k, h - ab), c8(k + 1, h - ab), c8(k + 1, h), c8(k, h)); C.tri(c8(k, h - ab), c8(k + 1, h - ab), [0, h - ab, 0]); }
    if (!low) for (let k = 1; k < 8; k += 2) { const a = (k * TAU) / 8, w = 0.17; C.quad(p(a - w, 1.05, y1 + H * 0.56), p(a + w, 1.05, y1 + H * 0.56), p(a + w * 0.6, A * 1.24, h - ab), p(a - w * 0.6, A * 1.24, h - ab)); }
  }
  place(this, o, () => B.flush(this, { ...o, jitter: o.jitter ?? false }));
  return this;
}

/** Heights of the three parts of an entablature h high, and how far its cornice stands out from the face of the beam: for the roof that goes on it. */
export function entablatureSize(h: number, o: { order?: 'doric' | 'ionic' } = {}): { architrave: number; frieze: number; cornice: number; out: number } {
  return o.order === 'ionic' ? { architrave: h * 0.4, frieze: h * 0.32, cornice: h * 0.28, out: h * 0.29 } : { architrave: h * 0.41, frieze: h * 0.41, cornice: h * 0.18, out: h * 0.25 };
}

function entablature(this: Builder, xs: number[], h: number, color: number, o: EntablatureOpts = {}): Builder {
  const B = new Bags(), order = o.order ?? 'doric', low = o.detail === 'low', t = o.t ?? h * 0.5, X = [...xs].sort((a, c) => a - c), Zs = o.zs && [...o.zs].sort((a, c) => a - c), cx = (X[0] + X[X.length - 1]) / 2, cz = Zs ? (Zs[0] + Zs[Zs.length - 1]) / 2 : 0;
  const L = X[X.length - 1] - X[0] + t, D = Zs ? Zs[Zs.length - 1] - Zs[0] + t : undefined, z0 = Zs ? 0 : t / 2, has = (p: 'architrave' | 'frieze' | 'cornice') => !o.parts || o.parts.includes(p), S = entablatureSize(h, { order }), ya = S.architrave, yf = ya + S.frieze;
  const paint = o.paint === false ? {} : order === 'doric' ? { triglyph: P.egyptianBlue, mutule: P.egyptianBlue, taenia: P.frescoRed, ...o.paint } : { dentil: P.egyptianBlue, ...o.paint } as EntablaturePaint, pale = tint(color, 0.02), dark = tint(color, -0.05);
  const sides = runs(L, D, o.only), names = D === undefined ? (['+z'] as Side[]) : SIDES.filter((s) => !o.only || o.only.includes(s)), out = S.out;
  // [out from the face, height, colour of the strip that leads to the next point]
  type Pro = [number, number, number][];
  const arch: Pro = order === 'doric' ? [[-t, 0, dark], [0, 0, color], [0, ya * 0.9, paint.taenia ?? pale], [h * 0.022, ya * 0.9, paint.taenia ?? pale], [h * 0.022, ya, pale], [0, ya, color]]
    : low ? [[-t, 0, dark], [0, 0, color], [h * 0.02, ya, color], [0, ya, color]] : [[-t, 0, dark], [0, 0, color], [0, ya * 0.3, pale], [h * 0.012, ya * 0.3, color], [h * 0.012, ya * 0.62, pale], [h * 0.024, ya * 0.62, color], [h * 0.024, ya * 0.9, pale], [h * 0.05, ya, pale], [0, ya, color]];
  const fr: Pro = [[-t, ya, dark], [0, ya, order === 'doric' ? paint.metope ?? tint(color, 0.03) : paint.frieze ?? color], [0, yf, color]];
  const cor: Pro = order === 'doric' ? [[-t, yf, dark], [0, yf, color], [h * 0.03, yf + h * 0.035, dark], [out * 0.9, yf + h * 0.012, color], [out * 0.9, yf + h * 0.11, pale], [out, yf + h * 0.13, pale], [out, h, pale], [-t, h, color]]
    : [[-t, yf, dark], [0, yf, paint.dentil ?? dark], [h * 0.04, yf + h * 0.015, paint.dentil ?? dark], [h * 0.04, yf + h * 0.095, dark], [out * 0.82, yf + h * 0.11, color], [out * 0.82, yf + h * 0.2, pale], [out, h, pale], [-t, h, color]];
  const list = ([['architrave', arch], ['frieze', fr], ['cornice', cor]] as const).filter(([n]) => has(n));
  let dents = 0;
  sides.forEach(({ f: f0, hl, mL, mR }, i) => {
    const f: Frame = (x, y, z) => { const v = f0(x, y, z + z0); return [v[0] + cx, v[1], v[2] + cz]; }, e = (u: number, s: 1 | -1) => s * (hl + ((s < 0 ? mL : mR) ? u : 0));
    for (const [, pr] of list) {
      const n = pr.length;
      for (let j = 0; j < n; j++) {
        // the inner face closes the ring; faces where two parts lie on one another are left out
        const [u, y, c] = pr[j], [v, w] = pr[(j + 1) % n], flat = Math.abs(y - w) < 1e-6;
        if (flat && y > 1e-6 && y < h - 1e-6 && Math.min(u, v) <= -t + 1e-6 && !o.parts) continue;
        B.of(j === n - 1 ? dark : c).quad(f(e(u, -1), y, u), f(e(u, 1), y, u), f(e(v, 1), w, v), f(e(v, -1), w, v));
      }
      for (const s of [1, -1] as const) if (!(s < 0 ? mL : mR)) tflat(B.of(color), (u, y, x) => f(x, y, u), pr.map(([u, y]) => [u, y] as V2), s * hl);
    }
    // ---- the row of triglyphs, one over each column, those at the ends moved out to the corners
    const side = names[i], axis = side === '+z' || side === '-z' ? X.map((x) => x - cx) : Zs!.map((z) => z - cz), cs = (side === '-z' || side === '+x' ? axis.map((v) => -v).reverse() : axis);
    if (order === 'doric' && has('frieze')) {
      const fh = S.frieze, tw0 = fh * 0.6, gap = cs.length > 1 ? (cs[cs.length - 1] - cs[0]) / (cs.length - 1) : hl * 2, m = o.between ?? Math.max(1, Math.round(gap / (tw0 + fh)) - 1), tw = Math.min(tw0, (gap / (m + 1)) * 0.46);
      const c = cs.map((v, k) => (k === 0 ? -hl + tw / 2 : k === cs.length - 1 ? hl - tw / 2 : v)), all: number[] = [];
      c.forEach((v, k) => { all.push(v); if (k + 1 < c.length) for (let q = 1; q <= m; q++) all.push(v + ((c[k + 1] - v) * q) / (m + 1)); });
      const G = B.of(paint.triglyph ?? tint(color, -0.02)), K = B.of(tint(paint.triglyph ?? color, -0.12)), E = B.of(paint.taenia ?? pale), M = B.of(paint.mutule ?? dark), q = (T: Tris, x0: number, x1: number, y0: number, y1: number, z: number) => T.quad(f(x0, y0, z), f(x1, y0, z), f(x1, y1, z), f(x0, y1, z)), pz = h * 0.03;
      for (const x of all) {
        const a = x - tw / 2;
        if (low) { q(G, a, a + tw, ya, yf, pz * 0.6); continue; }
        // three upright bars over a dark ground
        q(K, a, a + tw, ya, yf, pz * 0.35);
        for (let k = 0; k < 3; k++) q(G, a + tw * (0.03 + k * 0.34), a + tw * (0.03 + k * 0.34 + 0.26), ya, yf, pz);
        if (has('architrave')) {
          const y = ya * 0.9, d = h * 0.03;
          E.quad(f(a, y - d, pz * 0.75), f(a + tw, y - d, pz * 0.75), f(a + tw, y, pz * 0.75), f(a, y, pz * 0.75));
          for (let k = 0; k < 6; k++) { const g = a + (tw * (k + 0.5)) / 6, e2 = tw * 0.062; B.of(pale).tri(f(g - e2, y - d * 2.1, pz * 0.7), f(g + e2, y - d * 2.1, pz * 0.7), f(g, y - d * 0.9, pz * 0.7)); }
        }
      }
      // sloping slabs under the cornice, over every triglyph and every metope
      if (!low && has('cornice')) all.forEach((x, k) => { for (const u of k + 1 < all.length ? [x, (x + all[k + 1]) / 2] : [x]) { const a = u - tw * 0.46, c2 = u + tw * 0.46, o0 = h * 0.045, o1 = out * 0.84, yy = (z: number) => yf + h * (0.035 - 0.023 * (z / (out * 0.9))) - h * 0.022; M.quad(f(a, yy(o0), o0), f(c2, yy(o0), o0), f(c2, yy(o1), o1), f(a, yy(o1), o1)); M.quad(f(a, yy(o1), o1), f(c2, yy(o1), o1), f(c2, yy(o1) + h * 0.022, o1), f(a, yy(o1) + h * 0.022, o1)); } });
    } else if (order === 'ionic' && !low && has('cornice')) {
      const n = Math.max(4, Math.min(Math.round((hl * 2) / (h * 0.085)), Math.max(8, Math.floor(200 / sides.length)))), s = (hl * 2 + h * 0.08) / n, T = B.of(pale);
      dents += n;
      for (let k = 0; k < n; k++) { const a = -hl - h * 0.04 + (k + 0.2) * s, c = a + s * 0.6, y0 = yf + h * 0.02, y1 = yf + h * 0.095, z1 = h * 0.095; T.quad(f(a, y0, z1), f(c, y0, z1), f(c, y1, z1), f(a, y1, z1)); T.quad(f(a, y0, z1), f(c, y0, z1), f(c, y0, h * 0.04), f(a, y0, h * 0.04)); }
    }
  });
  place(this, o, () => B.flush(this, { ...o, jitter: o.jitter ?? false }));
  return this;
}

/** The rise of a roof or gable over a span at a pitch in degrees (Greek temples: 12 to 15). */
export const pitchRise = (span: number, degrees: number): number => (span / 2) * Math.tan((degrees * Math.PI) / 180);

const PALMETTE: V2[] = [[-0.34, 0], [0.34, 0], [0.5, 0.5], [0.3, 0.86], [0, 1.05], [-0.3, 0.86], [-0.5, 0.5]];

function pediment(this: Builder, w: number, h: number, color: number, o: PedimentOpts = {}): Builder {
  const B = new Bags(), X = w / 2, d = o.d ?? 0.4, out = o.out ?? Math.min(0.6, w * 0.035), bh = o.band ?? Math.max(0.14, Math.min(0.6, w * 0.035)), k = X / h, I: Frame = (x, y, z) => [x, y, z], T = B.of(color), S = B.of(tint(color, 0.03));
  // a chevron between two depths below the line of the roof
  const chev = (C: Tris, a: number, c: number, z0: number, z1: number) => tprism(C, I, [[-X + a * k, 0], [-X + c * k, 0], [0, h - c], [X - c * k, 0], [X - a * k, 0], [0, h - a]], z0, z1);
  chev(S, 0, bh * 0.42, -d, out);
  chev(T, bh * 0.42, bh, -d, out * 0.72);
  B.of(o.field ?? tint(color, -0.08)).tri([-X + bh * k, 0, 0], [X - bh * k, 0, 0], [0, h - bh, 0]);
  if (o.ledge) tbox(S, I, -X, X, -bh * 0.8, 0, -d, out, true, true);
  if (o.ornaments && o.ornaments !== 'none') {
    const C = B.of(o.ornament ?? tint(color, 0.05)), u = Math.max(0.28, Math.min(1.5, h * 0.4)), disc: V2[] = Array.from({ length: 10 }, (_, i) => [Math.sin((i / 10) * TAU) * 0.5, 0.5 - Math.cos((i / 10) * TAU) * 0.5]), form = o.ornaments === 'disc' ? disc : PALMETTE;
    for (const [x, y, s] of [[0, h, 1], [-X + u * 0.24, u * 0.24 / k, 0.72], [X - u * 0.24, u * 0.24 / k, 0.72]]) {
      tbox(C, I, x - u * 0.24 * s, x + u * 0.24 * s, y - u * 0.2, y + u * 0.16 * s, -u * 0.06, out * 0.8, true, false);
      tprism(C, I, form.map(([a, c]) => [x + a * u * s, y + (0.12 + c * 0.9) * u * s] as V2), out * 0.4 - 0.05 * u, out * 0.4 + 0.05 * u);
    }
  }
  place(this, o, () => B.flush(this, o));
  return this;
}

// ------------------------------------------------------------------ the tiled roof

/** One slope: a trapezium from the eave (half-width E) to the top (half-width U), its foot `run` out and its top `rise` up. */
interface Slope { f: Frame; E: number; U0: number; U1: number; run: number; z0: number; y0: number; rise: number; side: Side; main: boolean }

function tileRoof(this: Builder, w0: number, d0: number, h: number, color: number, o: TileRoofOpts = {}): Builder {
  const B = new Bags(), form = o.form ?? 'gable', ov = o.overhang ?? 0.35, th = o.thick ?? 0.12, low = o.detail === 'low', lac = o.system === 'laconian', cover = B.of(o.cover ?? tint(color, 0.035)), pan = B.of(tint(color, -0.045)), under = B.of(tint(color, -0.16)), S: Slope[] = [];
  const turned = form === 'gable' ? o.ridge === 'z' : form === 'hip' ? d0 > w0 : false, w = turned ? d0 : w0, d = turned ? w0 : d0, X = w / 2 + ov, Z = d / 2 + ov, named = (s: Side): Side => (turned ? SIDES[(SIDES.indexOf(s) + 1) % 4] : s), yaw = (s: Side) => (SIDES.indexOf(s) * Math.PI) / 2, at0 = (s: Side) => frame([0, 0, 0], yaw(s));
  let half = 0;
  if (form === 'gable') { const k = h / (d / 2); half = X; for (const s of ['+z', '-z'] as Side[]) S.push({ f: at0(s), E: X, U0: -X, U1: X, run: Z, z0: Z, y0: -ov * k, rise: h + ov * k, side: named(s), main: true }); }
  else if (form === 'hip') {
    half = Math.max(0, Math.min(w - 0.1, o.ridgeLen ?? w - d)) / 2;
    const k = h / (d / 2), y0 = -ov * k;
    for (const s of ['+z', '-z'] as Side[]) S.push({ f: at0(s), E: X, U0: -half, U1: half, run: Z, z0: Z, y0, rise: h - y0, side: named(s), main: true });
    for (const s of ['+x', '-x'] as Side[]) S.push({ f: at0(s), E: Z, U0: 0, U1: 0, run: X - half, z0: X, y0, rise: h - y0, side: named(s), main: false });
  } else {
    // a shed slopes down from its high side to the opposite eave
    const low0 = SIDES[(SIDES.indexOf(o.high ?? '-z') + 2) % 4], along = low0 === '+z' || low0 === '-z', L = (along ? w : d) / 2 + ov, R = along ? d : w, k = h / R;
    S.push({ f: at0(low0), E: L, U0: -L, U1: L, run: R + ov, z0: R / 2 + ov, y0: -ov * k, rise: h + ov * k, side: low0, main: true });
  }
  const pitch0 = o.pitch ?? (lac ? 0.42 : 0.66), length = S.reduce((s, q) => s + q.E * 2, 0), most = low ? Infinity : o.rows ?? 130, pitch = Math.max(pitch0, length / most), hr = lac ? 0.085 : 0.095;
  for (const q of S) {
    const len = Math.hypot(q.run, q.rise), ny = q.run / len, nz = q.rise / len, pt = (x: number, u: number, n: number): V => q.f(x, q.y0 + q.rise * u + n * ny, q.z0 - q.run * u + n * nz), L = (u: number) => -q.E + (q.U0 + q.E) * u, R = (u: number) => q.E + (q.U1 - q.E) * u;
    const strip = (T: Tris, u0: number, u1: number, n0: number, n1: number) => T.quad(pt(L(u0), u0, n0), pt(R(u0), u0, n0), pt(R(u1), u1, n1), pt(L(u1), u1, n1));
    const rows = low ? 1 : Math.max(2, Math.min(12, Math.round(len / 0.85))), step = low ? 0 : 0.035;
    for (let i = 0; i < rows; i++) {
      const u0 = i / rows, u1 = (i + 1) / rows;
      strip(pan, u0, u1, th + step, th);
      if (i && !low) pan.quad(pt(L(u0), u0, th), pt(R(u0), u0, th), pt(R(u0), u0, th + step), pt(L(u0), u0, th + step));
    }
    // underside and the edge of the eave
    strip(under, 0, 1, 0, 0);
    cover.quad(pt(-q.E, 0, 0), pt(q.E, 0, 0), pt(q.E, 0, th + step), pt(-q.E, 0, th + step));
    if (form !== 'hip') for (const s of [L, R]) cover.quad(pt(s(0), 0, 0), pt(s(1), 1, 0), pt(s(1), 1, th + step), pt(s(0), 0, th + step));
    // the rows of covers, ending where they meet a hip
    const n = Math.max(2, low ? Math.min(q.main ? 8 : 4, Math.round((q.E * 2) / 1.2)) : Math.round((q.E * 2) / pitch)), s = (q.E * 2) / n, cw = low ? Math.min(0.17, s * 0.2) : Math.min(0.13, s * 0.24), hh = low ? hr * 1.25 : hr;
    for (let i = 0; i <= n; i++) {
      const edge = form !== 'hip', x = edge ? -q.E + cw + ((q.E * 2 - cw * 2) * i) / n : -q.E + (i + 0.5) * s;
      if (!edge && i === n) break;
      const u = x < q.U0 ? (x + q.E) / (q.U0 + q.E) : x > q.U1 ? (q.E - x) / (q.E - q.U1) : 1;
      if (u < 0.04) continue;
      const m = th + step * 0.3, g = (e: number, v: number, z: number) => pt(x + e, v, m + z);
      if (lac && !low) {
        cover.quad(g(-cw, 0, 0), g(-cw, u, 0), g(-cw * 0.5, u, hh), g(-cw * 0.5, 0, hh));
        cover.quad(g(-cw * 0.5, 0, hh), g(-cw * 0.5, u, hh), g(cw * 0.5, u, hh), g(cw * 0.5, 0, hh));
        cover.quad(g(cw * 0.5, 0, hh), g(cw * 0.5, u, hh), g(cw, u, 0), g(cw, 0, 0));
        cover.quad(g(-cw, 0, 0), g(cw, 0, 0), g(cw * 0.5, 0, hh), g(-cw * 0.5, 0, hh));
      } else {
        cover.quad(g(-cw, 0, 0), g(-cw, u, 0), g(0, u, hh * 1.1), g(0, 0, hh * 1.1));
        cover.quad(g(0, 0, hh * 1.1), g(0, u, hh * 1.1), g(cw, u, 0), g(cw, 0, 0));
        cover.tri(g(-cw, 0, 0), g(cw, 0, 0), g(0, 0, hh * 1.1));
      }
    }
    if (o.antefixes && (o.antefixes === true || o.antefixes.includes(q.side))) {
      const T = B.of(o.antefix ?? tint(color, 0.08)), ap = Math.max(low ? 0.62 : pitch, length / 130), an = Math.max(2, low ? Math.round((q.E * 2) / ap) : n), aw = Math.min(0.13, ((q.E * 2) / an) * 0.32), ah = aw * 2.3;
      for (let i = 0; i <= an; i++) {
        const x = form === 'hip' ? -q.E + (i + 0.5) * ((q.E * 2) / an) : -q.E + aw + ((q.E * 2 - aw * 2) * i) / an;
        if (form === 'hip' && i === an) break;
        const v = (a: number, y: number): V => q.f(x + a * aw, q.y0 + th * 0.4 + y * ah, q.z0 + th * nz + 0.012);
        T.quad(v(-0.75, 0), v(0.75, 0), v(1, 0.6), v(-1, 0.6));
        T.tri(v(-1, 0.6), v(1, 0.6), v(0, 1.05));
      }
    }
  }
  // ridge and hips, and the triangles of wall under a gable
  const top = h + th * 0.9, rw = low ? 0.34 : 0.38;
  if (form !== 'shed') {
    if (half > 0.05) tstrip(cover, [[-half, top, 0], [half, top, 0]], rw, 0.13, 0.05);
    if (form === 'hip') for (const sx of [1, -1]) for (const sz of [1, -1]) tstrip(cover, [[sx * X, -ov * (h / (d / 2)) + th * 0.9, sz * Z], [sx * half, top, 0]], rw * 0.85, 0.13, 0.04);
  }
  if (o.wall !== false && form !== 'hip') {
    const W = B.of(o.wall ?? tint(color, -0.02));
    if (form === 'gable') for (const s of [1, -1]) W.tri([(s * w) / 2, 0, -d / 2], [(s * w) / 2, 0, d / 2], [(s * w) / 2, h, 0]);
    else { const q = S[0], L = q.E - ov, R = q.run - ov; for (const s of [1, -1]) W.tri(q.f(s * L, 0, R / 2), q.f(s * L, 0, -R / 2), q.f(s * L, h, -R / 2)); W.quad(q.f(-L, 0, -R / 2), q.f(L, 0, -R / 2), q.f(L, h, -R / 2), q.f(-L, h, -R / 2)); }
  }
  place(this, { ...o, rotY: (o.rotY ?? 0) + (turned ? Math.PI / 2 : 0) }, () => B.flush(this, o));
  return this;
}

// ------------------------------------------------------------------ the theatre

/** Height and outer radius of the seating of `b.cavea`, and the radius and level of its cross-aisle. */
export function caveaSize(r: number, rows: number, o: CaveaOpts = {}): { h: number; r: number; aisle: { r: number; y: number } } {
  const rd = o.rowD ?? 0.76, rh = o.rowH ?? 0.36, up = o.upper ?? 0, aw = up ? o.aisle ?? 1.9 : 0;
  return { h: (rows + up) * rh + (up ? rh * 2 : 0), r: r + (rows + up) * rd + aw, aisle: { r: r + rows * rd, y: rows * rh } };
}

function cavea(this: Builder, r: number, rows: number, color: number, o: CaveaOpts = {}): Builder {
  const B = new Bags(), arc = ((o.arc ?? 200) * Math.PI) / 180, rd = o.rowD ?? 0.76, rh = o.rowH ?? 0.36, up = o.upper ?? 0, wedges = Math.max(1, o.wedges ?? 12), size = caveaSize(r, rows, o), ruin = o.ruin ?? 0, seed = o.seed ?? 1, sw = (o.stair ?? 0.8) / 2;
  // an even number of facets to a wedge, so that the upper stairs can fall between the lower ones
  const per = Math.max(up ? 2 : 1, Math.round((arc / wedges) * (180 / Math.PI) / 10)), n = wedges * (up && per % 2 ? per + 1 : per), a0 = Math.PI - arc / 2, ang = (k: number) => a0 + (arc * k) / n, pt = (q: number, y: number, a: number): V => [Math.sin(a) * q, y, Math.cos(a) * q];
  const most = Math.max(6, o.steps ?? 28), all = rows + up, f = Math.min(1, most / all), nl = Math.max(1, Math.round(rows * f)), nu = up ? Math.max(1, Math.round(up * f)) : 0, earth = (o.bank ? o.bank.color : undefined) ?? P.bathaScrub;
  const treads: { r0: number; r1: number; y0: number; y1: number; upper: boolean; aisle?: boolean }[] = [];
  for (let i = 0; i < nl; i++) treads.push({ r0: r + (rows * rd * i) / nl, r1: r + (rows * rd * (i + 1)) / nl, y0: (rows * rh * i) / nl, y1: (rows * rh * (i + 1)) / nl, upper: false });
  if (up) {
    const A = size.aisle, aw = o.aisle ?? 1.9, b0 = A.r + aw, yb = A.y + rh * 2;
    treads.push({ r0: A.r, r1: b0, y0: A.y, y1: A.y, upper: true, aisle: true });
    for (let i = 0; i < nu; i++) treads.push({ r0: b0 + (up * rd * i) / nu, r1: b0 + (up * rd * (i + 1)) / nu, y0: i ? yb + (up * rh * i) / nu : A.y, y1: yb + (up * rh * (i + 1)) / nu, upper: true });
  }
  const gone = (i: number, k: number) => ruin > 0 && !treads[i].aisle && hash2(Math.floor(k / 2), Math.floor(i / 2), seed) * 0.6 + hash2(k, i, seed + 3) * 0.4 < ruin * (0.45 + (0.75 * i) / treads.length);
  const T = B.of(color), R = B.of(tint(color, -0.075)), G = B.of(tint(earth, -0.03)), K = B.of(tint(color, 0.05));
  treads.forEach((s, i) => {
    for (let k = 0; k < n; k++) {
      const a = ang(k), c = ang(k + 1);
      if (gone(i, k)) { G.quad(pt(s.r0, s.y0, a), pt(s.r0, s.y0, c), pt(s.r1, s.y1, c), pt(s.r1, s.y1, a)); continue; }
      if (s.y1 > s.y0) R.quad(pt(s.r0, s.y0, a), pt(s.r0, s.y0, c), pt(s.r0, s.y1, c), pt(s.r0, s.y1, a));
      (s.aisle ? K : T).quad(pt(s.r0, s.y1, a), pt(s.r0, s.y1, c), pt(s.r1, s.y1, c), pt(s.r1, s.y1, a));
    }
    if (s.aisle) return;
    // the stairs: a half-step in front of each riser, on the line between two wedges
    const m = s.upper ? wedges * 2 : wedges, dep = (s.r1 - s.r0) * 0.6, H = (s.y1 - s.y0) * 0.55;
    for (let k = 0; k <= m; k++) {
      const seg = (k * n) / m;
      if (gone(i, Math.min(n - 1, seg)) || (i > 0 && gone(i - 1, Math.min(n - 1, seg)))) continue;
      const q = frame([0, 0, 0], ang(seg)), x0 = k === 0 ? 0 : -sw, x1 = k === m ? 0 : sw, y = s.y0;
      K.quad(q(x0, y + 0.02, s.r0 - dep), q(x1, y + 0.02, s.r0 - dep), q(x1, y + H, s.r0 - dep * 0.35), q(x0, y + H, s.r0 - dep * 0.35));
      K.quad(q(x0, y + H, s.r0 - dep * 0.35), q(x1, y + H, s.r0 - dep * 0.35), q(x1, y + H, s.r0 + 0.02), q(x0, y + H, s.r0 + 0.02));
    }
  });
  const H = size.h, Ro = size.r, w = color, wc = o.walls === false ? undefined : o.walls ?? tint(w, -0.03);
  if (o.bank !== false) {
    const bw = o.bank?.w ?? H, E = B.of(earth), m = Math.max(8, Math.round(n / 2)), an = (k: number) => a0 + (arc * k) / m;
    // a path along the top, then the slope, rounded at its foot
    const pr: V2[] = [[Ro, H], [Ro + 1.2, H + 0.05], [Ro + 1.2 + bw * 0.45, H * 0.42], [Ro + 1.2 + bw, 0]];
    for (let k = 0; k < m; k++) for (let j = 0; j + 1 < pr.length; j++) E.quad(pt(pr[j][0], pr[j][1], an(k)), pt(pr[j][0], pr[j][1], an(k + 1)), pt(pr[j + 1][0], pr[j + 1][1], an(k + 1)), pt(pr[j + 1][0], pr[j + 1][1], an(k)));
    for (const a of [a0, a0 + arc]) tflat(E, (q, y) => pt(q, y, a), [[Ro, 0], pr[3], pr[2], pr[1], pr[0]], 0);
  }
  // the ends: a wall that climbs with the seats, or the earth cut off
  for (const s of [1, -1]) {
    const f1 = frame([0, 0, 0], s > 0 ? a0 : a0 + arc), t = 0.9, over = wc === undefined ? 0 : 0.45, line: V2[] = up ? [[Ro, H + over], [size.aisle.r + (o.aisle ?? 1.9), size.aisle.y + rh * 3 + over], [size.aisle.r, size.aisle.y + over], [r, rh + over]] : [[Ro, H + over], [r, rh + over]];
    const poly: V2[] = [[r, 0], [Ro, 0], ...line];
    if (wc === undefined) tflat(B.of(tint(earth, -0.04)), (q, y, x) => f1(x, y, q), poly, 0);
    else tprism(B.of(wc), (q, y, x) => f1(x, y, q), poly, 0, -s * t);
  }
  place(this, o, () => {
    B.flush(this, o);
    if (o.collide) { const m = Math.max(6, Math.round(arc / 0.4)), wd = 2 * Math.tan(arc / m / 2) * ((r + Ro) / 2 + 1); for (let k = 0; k < m; k++) { const a = a0 + (arc * (k + 0.5)) / m, q = (r + Ro) / 2 + 0.6; this.group({ at: [Math.sin(a) * q, 0, Math.cos(a) * q], rotY: a }, () => colliderHere(this, 0, 0, wd, Ro - r + 1.2)); } }
  });
  return this;
}

// ------------------------------------------------------------------ Byzantine brick and stone

function cloisonne(this: Builder, w: number, h: number, d: number, color: number, o: CloisonneOpts = {}): Builder {
  const brick = o.brick ?? P.brickOrange, seed = o.seed ?? 1, skin = d <= 0, only = o.only ?? SIDES, ruin = o.ruin ?? 0, base = Math.min(h, o.base ?? 0.9), bc = o.baseColor ?? P.porosStone, G = ruin ? 0 : o.gable ?? 0, bw = 0.13, cw = 0.12;
  const perim = skin ? w : SIDES.filter((s) => only.includes(s)).reduce((s, f) => s + (f === '+z' || f === '-z' ? w : d), 0), c0 = o.course ?? 0.36, s0 = o.stone ?? 0.46, grow = Math.sqrt(Math.max(1, (perim * (h - base) + w * G) / (c0 * s0) / (o.stones ?? 260))), course = c0 * grow, stone = s0 * grow;
  const teeth = [...(o.dogtooth ?? (ruin ? [] : [h - 0.22]))].sort((a, c) => a - c), list = ruin > 0.5 ? [] : o.openings ?? [], frames: { side: Side; x: number; y0: number; w: number; h: number; lights: Gap[]; a: number }[] = [];
  const holes = throughs(list.flatMap((q): (Hole & { through?: boolean })[] => {
    const side = q.side ?? '+z', n = q.lights ?? 1, y0 = q.sill ?? 0, a = (q.w - cw * (n - 1)) / n, door = y0 < 0.01, t = side === '+z' || side === '-z' ? d : w;
    const lights = Array.from({ length: n }, (_, i) => gapOf((q.x ?? 0) + (i - (n - 1) / 2) * (a + cw), y0, a, q.h - (n === 3 && i !== 1 ? a * 0.45 : 0), q.shape ?? 'round'));
    frames.push({ side, x: q.x ?? 0, y0, w: q.w, h: q.h, lights, a });
    return lights.map((g) => ({ side, g, sill: !door, deep: Math.min(q.reveal ?? 0.25, skin ? 0.3 : t / 2), color: q.color === undefined ? (door ? tint(P.oak, -0.12) : P.windowDark) : q.color, shade: tint(brick, -0.04), through: q.through }));
  }), w, d);
  wallBody(this, w, h, d, o, {
    color, joint: brick, seed, gable: G, holes,
    dress: (B, f) => {
      const mine = frames.filter((q) => q.side === f.side), free = mine.map((q) => gapOf(q.x, q.y0, q.w + bw * 2, q.h + bw * 0.9, 'flat')), rnd = mulberry32((seed * 61 + SIDES.indexOf(f.side) * 17) >>> 0), topY = f.topAt && !ruin ? h + G : h;
      // ---- the base: large blocks, on a ground of their own
      if (base > 0.1) {
        const J = B.of(tint(bc, -0.14)), J2 = f.topAt && ruin ? (x: number) => Math.min(base, f.topAt!(x)) : undefined;
        let x = -f.hw;
        const doors = free.filter((g) => g.y0 < base).sort((a, c) => a.x - c.x), piece = (a: number, c: number, y0: number, y1: number) => { if (c - a > 0.02 && y1 - y0 > 0.02) J.quad(f.p(a, y0, 0.006), f.p(c, y0, 0.006), f.p(c, y1, 0.006), f.p(a, y1, 0.006)); };
        const bt = J2 ? Math.min(...Array.from({ length: 12 }, (_, i) => J2(-f.hw + ((i + 0.5) / 12) * f.hw * 2))) : base;
        for (const g of doors) { piece(x, g.x - g.a, 0, bt); piece(g.x - g.a, g.x + g.a, 0, g.y0); x = g.x + g.a; }
        piece(x, f.hw, 0, bt);
        lay(B, f.p, -f.hw, f.hw, 0, bt, layOf(bc, { manner: 'block', course: base / Math.max(1, Math.round(base / 0.5)), stone: 1.05, seed, stones: 999 }, 1, 'block'), doors);
        if (o.crosses && !ruin) {
          const n = Math.floor((f.hw * 2) / 2.3), C = B.of(tint(bc, 0.05));
          for (let i = 0; i < n; i++) { const cx = -f.hw + ((i + 0.5) * f.hw * 2) / n; if (doors.some((g) => Math.abs(g.x - cx) < g.a + 0.62)) continue; const q = (a: number, c: number, e: number, g: number, z: number) => C.quad(f.p(cx + a, e, z), f.p(cx + c, e, z), f.p(cx + c, g, z), f.p(cx + a, g, z)); q(-0.2, 0.2, 0.02, base + 0.1, 0.045); q(-0.58, -0.2, base * 0.38, base * 0.74, 0.045); q(0.2, 0.58, base * 0.38, base * 0.74, 0.045); }
        }
      }
      // ---- the framed stones, the brick showing round each
      const edge = (y: number) => (G && f.topAt && y > h ? f.hw * (1 - (y - h) / G) : f.hw), jh = Math.min(0.05, course * 0.13), jv = Math.min(0.055, stone * 0.12), th = 0.15;
      const slots = teeth.filter((y) => y > base && y + th < topY + 0.02), bands: V2[] = [];
      let y = base;
      for (const s of slots) { bands.push([y, s]); y = s + th; }
      bands.push([y, topY]);
      let row = 0;
      for (const [b0, b1] of bands) {
        const n = Math.round((b1 - b0) / course);
        for (let i = 0; i < n; i++, row++) {
          const lo = b0 + ((b1 - b0) * i) / n + jh / 2, hi = b0 + ((b1 - b0) * (i + 1)) / n - jh / 2, e = edge(hi);
          let spans: V2[] = e > 0.1 ? [[-e, e]] : [];
          for (const g of free) if (g.y0 < hi && g.y1 > lo) spans = spans.flatMap(([a, c]): V2[] => ((g.x + g.a <= a || g.x - g.a >= c ? [[a, c]] : [[a, g.x - g.a], [g.x + g.a, c]]) as V2[]).filter(([a2, c2]) => c2 - a2 > 0.12));
          for (const [a, c] of spans) {
            const m = Math.max(1, Math.round((c - a) / stone)), st = (c - a) / m;
            let l = a;
            for (let j = 0; j < m; j++) {
              const nx = j === m - 1 ? c : a + (j + 1) * st + (rnd() - 0.5) * st * 0.34, x0 = l + (j ? jv / 2 : 0.015), x1 = nx - (j === m - 1 ? 0.015 : jv / 2);
              l = nx;
              let top = hi;
              if (ruin && f.topAt) { top = Math.min(hi, f.topAt(x0), f.topAt(x1)); if (top - lo < course * 0.45) continue; }
              B.of(tint(color, (Math.floor(rnd() * 5) - 2) * 0.02)).quad(f.p(x0, lo, 0.014), f.p(x1, lo, 0.014), f.p(x1, top, 0.014), f.p(x0, top, 0.014));
            }
          }
        }
      }
      // ---- bricks set cornerwise, their points in a line
      for (const s of slots) {
        const e = edge(s + th), D = B.of(tint(brick, -0.17)), K = B.of(tint(brick, 0.03));
        let spans: V2[] = [[-e, e]];
        for (const g of free) if (g.y0 < s + th && g.y1 > s) spans = spans.flatMap(([a, c]): V2[] => ((g.x + g.a <= a || g.x - g.a >= c ? [[a, c]] : [[a, g.x - g.a], [g.x + g.a, c]]) as V2[]).filter(([a2, c2]) => c2 - a2 > 0.2));
        for (const [a, c] of spans) {
          const n = Math.max(1, Math.min(Math.round((c - a) / 0.26), 44)), st = (c - a) / n;
          D.quad(f.p(a, s, 0.008), f.p(c, s, 0.008), f.p(c, s + th, 0.008), f.p(a, s + th, 0.008));
          for (let i = 0; i < n; i++) { const x = a + i * st, m = x + st / 2, y0 = s + 0.025, y1 = s + th - 0.025; K.quad(f.p(x + st * 0.12, y0, 0.01), f.p(m, y0, 0.07), f.p(m, y1, 0.07), f.p(x + st * 0.12, y1, 0.01)); K.quad(f.p(m, y0, 0.07), f.p(x + st * 0.88, y0, 0.01), f.p(x + st * 0.88, y1, 0.01), f.p(m, y1, 0.07)); }
        }
      }
      // ---- brick arches and small columns of the windows, bowls
      for (const q of mine) {
        for (const g of q.lights) surroundT(B.of(tint(brick, 0.02)), f.p, q.lights.length > 1 ? headOf(g) : g, q.lights.length > 1 ? cw * 0.5 : bw, 0.035);
        if (q.lights.length > 1) {
          const X = q.w / 2, ys = q.lights[0].ys;
          for (const s of [1, -1]) B.of(tint(brick, 0.02)).quad(f.p(q.x + s * X, q.y0, 0.03), f.p(q.x + s * (X + bw), q.y0, 0.03), f.p(q.x + s * (X + bw), ys, 0.03), f.p(q.x + s * X, ys, 0.03));
          for (let i = 1; i < q.lights.length; i++) { const x = q.x - X + i * (q.a + cw) - cw / 2, c = B.of(P.marble); tbox(c, f.p, x - cw * 0.36, x + cw * 0.36, q.y0, ys - 0.12, -0.03, 0.045, false, false); tbox(c, f.p, x - cw * 0.6, x + cw * 0.6, ys - 0.12, ys, -0.05, 0.065, false, true); }
        }
      }
      if (o.bowls?.length && !ruin) {
        const n = Math.max(1, Math.min(o.bowls.length > 3 ? o.bowls.length : 9, Math.floor((f.hw * 2) / 1.6))), y2 = (slots.length ? slots[slots.length - 1] : h) - 0.34;
        for (let i = 0; i < n; i++) {
          const x = -f.hw + ((i + 0.5) * f.hw * 2) / n;
          if (free.some((g) => Math.abs(g.x - x) < g.a + 0.2 && g.y1 > y2 - 0.2 && g.y0 < y2 + 0.2)) continue;
          for (const [rr, z, c] of [[0.17, 0.02, tint(brick, 0.02)], [0.13, 0.034, o.bowls[i % o.bowls.length]]] as const) tflat(B.of(c), f.p, Array.from({ length: 8 }, (_, k) => [x + Math.sin((k / 8) * TAU) * rr, y2 + Math.cos((k / 8) * TAU) * rr] as V2), z);
        }
      }
    },
  });
  return this;
}

/** A round-headed gap of six straight pieces, for small windows. */
function smallArch(y0: number, w: number, h: number): Gap {
  const a = w / 2, ys = y0 + h - a, q = [0, 1, 2, 3].map((i): V2 => [a * Math.cos((i / 6) * Math.PI), ys + a * Math.sin((i / 6) * Math.PI)]);
  return { x: 0, y0, y1: y0 + h, a, ys, right: q, line: [[-a, y0], ...q.map(([x, y]): V2 => [-x, y]), ...q.slice(0, 3).reverse(), [a, y0]] };
}

/** Height of the top of a `b.tileDome`'s tiles above its foot. */
export function tileDomeHeight(r: number, h: number, o: TileDomeOpts = {}): number {
  const s = r * Math.tan(Math.PI / (o.sides ?? 8));
  return h + (o.eaves === 'flat' ? 0 : s * 0.8) + (o.rise ?? r * 0.55);
}

function tileDome(this: Builder, r: number, h: number, color: number, o: TileDomeOpts = {}): Builder {
  const B = new Bags(), n = Math.max(6, o.sides ?? 8), s = r * Math.tan(Math.PI / n), tile = o.tile ?? P.coppi, brick = o.brick ?? P.brickOrange, col = o.column === false ? undefined : o.column ?? P.marble, arched = o.eaves !== 'flat', K = 6, cw = Math.min(0.13, s * 0.2), out = Math.max(0.14, r * 0.12), ar = arched ? s * 0.8 : 0, th = 0.1, panes = new Tris();
  const win = o.window === false ? undefined : { w: s * 2 * 0.42, h: h * 0.7, color: P.windowDark, ...o.window };
  // the line of the eaves over one side: up from the corner, over the window, down
  const eave = (k: number): V2 => { const u = -1 + (2 * k) / K; return [u * s, h + ar * Math.sqrt(Math.max(0, 1 - u * u)) * (arched ? 1 : 0)]; }, crown = h + ar, top = crown + (o.rise ?? r * 0.55);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU, f = frame([Math.sin(a) * r, 0, Math.cos(a) * r], a), T = B.of(color), line = Array.from({ length: K + 1 }, (_, k) => eave(k)), g = win && smallArch(Math.max(0.1, (h - win.h) * 0.75), win.w, win.h);
    sheet(T, f, [[-s, 0], [s, 0], ...(arched ? [...line].reverse() : [[s, h], [-s, h]] as V2[])], g ? [g] : []);
    if (g) { lining(B.of(tint(brick, -0.05)), f, g, 0, -0.16); tflat(panes, f, g.line, -0.16); surroundT(B.of(brick), f, headOf(g), Math.min(0.14, s * 0.2), 0.035); }
    // a brick band under the eaves, standing out a little
    const E = B.of(tint(brick, -0.04)), D = B.of(tint(tile, -0.1));
    for (let k = 0; k < K; k++) {
      const p = line[k], q = line[k + 1], e = (v: V2, z: number, dy = 0): V => { const m = 1 + (z / r); return f(v[0] * m, v[1] + dy, z); };
      E.quad(e(p, 0, -0.16), e(q, 0, -0.16), e(q, out * 0.45, -0.02), e(p, out * 0.45, -0.02));
      D.quad(e(p, out * 0.45, -0.02), e(q, out * 0.45, -0.02), e(q, out, 0), e(p, out, 0));
      B.of(tint(tile, 0.02)).quad(e(p, out, 0), e(q, out, 0), e(q, out, th), e(p, out, th));
    }
    // the tiles: each side's little arch runs up into the dome and fades
    const rowsN = 4, at = (k: number, j: number): V => {
      const [x, y] = line[k], t = j / rowsN, q = 1 - t, m = 1 + out / r, dome = crown + (top - crown) * Math.sqrt(Math.max(0, 1 - q * q)), yy = j === 0 ? y + th : dome + (y - crown) * Math.pow(q, 2.2) * 0.85 + th;
      return f(x * m * q, yy, (r + out) * q - r);
    };
    for (let j = 0; j < rowsN; j++) for (let k = 0; k < K; k++) { const Q = B.of(tint(tile, (k + j) % 2 ? 0.015 : -0.02)); if (j === rowsN - 1) Q.tri(at(k, j), at(k + 1, j), at(0, rowsN)); else Q.quad(at(k, j), at(k + 1, j), at(k + 1, j + 1), at(k, j + 1)); }
    if (col !== undefined) {
      // a small column at the corner
      const R = r / Math.cos(Math.PI / n), c = a + Math.PI / n, x = Math.sin(c) * R, z = Math.cos(c) * R, C = B.of(col);
      turn(C, [[cw, 0], [cw * 0.95, h - cw * 2.6], [cw * 1.7, h - cw * 0.6], [cw * 1.7, h]], 6, x, z);
    }
  }
  place(this, o, () => {
    B.flush(this, o);
    put(this, panes, win?.color ?? P.windowDark, { ...o, jitter: false });
    if (o.finial === 'cross') { const c = o.finialColor ?? P.iron, k = Math.max(0.5, r * 0.45), q = { jitter: false as const }; this.box(0.07, k + 0.15, 0.07, c, { at: [0, top, 0], ...q }); this.box(k * 0.62, 0.07, 0.07, c, { at: [0, top + k * 0.66, 0], ...q }); }
  });
  return this;
}

// ------------------------------------------------------------------ the projecting room and the awning

function sachnisi(this: Builder, w: number, h: number, out: number, color: number, o: SachnisiOpts = {}): Builder {
  const B = new Bags(), X = w / 2, wood = o.timber ?? P.oakSilver, W = B.of(wood), T = B.of(color), I: Frame = (x, y, z) => [x, y, z], support = o.support ?? 'curved', shut = o.kind === 'shutters', panes = new Tris(), sill = h * 0.34, wh = h * 0.5;
  // floor beams, the plastered box, the posts and rails of its frame
  tbox(W, I, -X - 0.05, X + 0.05, -0.2, 0.02, 0, out + 0.07, false, true);
  tbox(T, I, -X, X, 0.02, h, 0, out, false, false);
  for (const y of [sill - 0.1, sill + wh]) tbox(W, I, -X - 0.035, X + 0.035, y, y + 0.1, 0, out + 0.035, false, true);
  for (const s of [1, -1]) tbox(W, I, s * X - 0.07, s * X + 0.07, 0.02, h, out - 0.07, out + 0.045, true, false);
  const bay = (f: Frame, hw: number, n: number) => {
    const s = (hw * 2) / n, ww = Math.min(0.85, s * 0.74);
    for (let i = 0; i < n; i++) {
      const x = -hw + (i + 0.5) * s, q = (Q: Tris, x0: number, x1: number, y0: number, y1: number, z: number) => Q.quad(f(x0, y0, z), f(x1, y0, z), f(x1, y1, z), f(x0, y1, z));
      if (shut) {
        const S = B.of(o.shutter ?? P.shutterGreen), D = B.of(tint(o.shutter ?? P.shutterGreen, -0.1));
        for (const e of [1, -1]) { q(S, x + Math.min(0, e * ww / 2) + 0.01, x + Math.max(0, e * ww / 2) - 0.01, sill, sill + wh, 0.045); for (let k = 0; k < 2; k++) q(D, x + Math.min(0, (e * ww) / 2) + 0.06, x + Math.max(0, (e * ww) / 2) - 0.06, sill + wh * (0.06 + k * 0.48), sill + wh * (0.46 + k * 0.48), 0.052); }
      } else {
        q(W, x - ww / 2 - 0.05, x + ww / 2 + 0.05, sill, sill + wh, 0.03);
        q(panes, x - ww / 2, x + ww / 2, sill + 0.05, sill + wh - 0.05, 0.04);
        const L = B.of(P.white);
        q(L, x - ww / 2, x + ww / 2, sill + wh * 0.5 - 0.03, sill + wh * 0.5 + 0.03, 0.052);
        q(L, x - 0.018, x + 0.018, sill + 0.05, sill + wh - 0.05, 0.05);
      }
    }
  };
  bay(frame([0, 0, out], 0), X - 0.08, Math.max(1, o.windows ?? Math.round(w / 0.95)));
  const side = o.sideWindows ?? 1;
  if (side > 0 && out > 0.55) for (const s of [1, -1]) bay(frame([s * X, 0, out / 2], (s * Math.PI) / 2), out / 2 - 0.07, side);
  if (support !== 'none') {
    const n = Math.max(2, Math.round(w / 1.5) + 1), dr = o.drop ?? (support === 'brackets' ? out * 0.45 : out * 1.1);
    for (let i = 0; i < n; i++) {
      const x = -X + 0.12 + ((w - 0.24) * i) / (n - 1);
      if (support === 'straight') { strut(W, [x, -0.2 - dr, 0.02], [x, -0.2, out * 0.88], 0.14); continue; }
      if (support === 'brackets') { for (let k = 0; k < 2; k++) tbox(W, I, x - 0.08, x + 0.08, -0.2 - dr * (0.5 * (k + 1)), -0.2 - dr * 0.5 * k, 0, out * (0.8 - 0.36 * k), false, true); continue; }
      // a curved strut, hollow side outwards: it leaves the wall upright and meets the floor nearly level
      const m = 5, p = (k: number, e: number): V2 => { const a = (k / m) * (Math.PI / 2); return [out * 0.92 - (out * 0.92 + e) * Math.cos(a) + e, -0.2 - (dr + e) + (dr + e) * Math.sin(a)]; };
      for (let k = 0; k < m; k++) { const [z0, y0] = p(k, 0), [z1, y1] = p(k + 1, 0), [u0, v0] = [z0 - 0.02, y0 + 0.15], [u1, v1] = [z1 - 0.02, Math.min(-0.2, y1 + 0.15)]; for (const e of [0.06, -0.06]) W.quad([x + e, y0, z0], [x + e, y1, z1], [x + e, v1, Math.max(0, u1)], [x + e, v0, Math.max(0, u0)]); W.quad([x - 0.06, y0, z0], [x + 0.06, y0, z0], [x + 0.06, y1, z1], [x - 0.06, y1, z1]); }
    }
  }
  if (o.roof !== false) {
    const c = o.roof ?? P.coppi, e = o.eave ?? 0.7, Z = out + e, U = X + e, rise = Z * 0.36, R = B.of(c), y = h + 0.02, n = Math.max(3, Math.round(w / 0.8)), K = B.of(tint(c, 0.05)), dx = Math.min(U * 0.9, Z);
    // three slopes against the wall, rows of covers on the front one, boards under the eaves
    R.quad([-U, y, Z], [U, y, Z], [U - dx, y + rise, 0], [-U + dx, y + rise, 0]);
    for (const s of [1, -1]) R.tri([s * U, y, 0], [s * U, y, Z], [s * (U - dx), y + rise, 0]);
    B.of(tint(wood, -0.05)).quad([-U, y - 0.04, Z], [U, y - 0.04, Z], [U, y - 0.04, 0], [-U, y - 0.04, 0]);
    tbox(W, I, -U, U, y - 0.08, y + 0.03, Z - 0.05, Z + 0.01, false, false);
    for (const s of [1, -1]) tbox(W, I, s > 0 ? U - 0.05 : -U, s > 0 ? U : -U + 0.05, y - 0.08, y + 0.03, 0, Z, false, false);
    for (let i = 0; i <= n; i++) { const x = -U + (U * 2 * i) / n, u = Math.min(1, (U - Math.abs(x)) / dx); if (u < 0.08) continue; const g = (a: number, v: number, z: number): V => [x + a, y + rise * v + z, Z * (1 - v) + z * 0.3]; K.quad(g(-0.08, 0, 0), g(-0.08, u, 0), g(0, u, 0.09), g(0, 0, 0.09)); K.quad(g(0, 0, 0.09), g(0, u, 0.09), g(0.08, u, 0), g(0.08, 0, 0)); }
  }
  place(this, o, () => { B.flush(this, o); put(this, panes, P.windowDark, { ...o, jitter: false }); });
  return this;
}

function awning(this: Builder, w: number, out: number, color: number, o: AwningOpts = {}): Builder {
  const B = new Bags(), X = w / 2, drop = o.drop ?? out * 0.32, va = o.valance ?? 0.22, n = o.stripe === undefined ? 1 : Math.max(3, Math.round(w / 0.4) | 1), arm = B.of(o.arm ?? P.aluminium), sag = 0.05 * out;
  for (let i = 0; i < n; i++) {
    const T = B.of(i % 2 ? o.stripe! : color), x0 = -X + (w * i) / n, x1 = x0 + w / n;
    // the cloth hangs a little between its two edges
    T.quad([x0, -drop / 2 - sag, out / 2], [x1, -drop / 2 - sag, out / 2], [x1, 0, 0.04], [x0, 0, 0.04]);
    T.quad([x0, -drop, out], [x1, -drop, out], [x1, -drop / 2 - sag, out / 2], [x0, -drop / 2 - sag, out / 2]);
    if (va) T.quad([x0, -drop - va, out + 0.01], [x1, -drop - va, out + 0.01], [x1, -drop, out], [x0, -drop, out]);
  }
  strut(arm, [-X, -drop - 0.02, out - 0.02], [X, -drop - 0.02, out - 0.02], 0.04);
  for (const s of [1, -1]) strut(arm, [s * (X - 0.06), -drop - Math.min(0.5, out * 0.35), 0.02], [s * (X - 0.06), -drop - 0.03, out - 0.03], 0.035);
  tbox(arm, (x, y, z) => [x, y, z], -X, X, -0.05, 0.06, 0, 0.1, false, true);
  place(this, o, () => B.flush(this, o));
  return this;
}

Object.assign(Builder.prototype, { cyclopean, corbelVault, tholosTomb, megaronHearth, orderColumn, entablature, pediment, tileRoof, cavea, cloisonne, tileDome, sachnisi, awning });
