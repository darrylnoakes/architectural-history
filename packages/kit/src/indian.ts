import * as THREE from 'three';
import { Builder, facingAngle, type Facing, type Opts } from './builder';
// mixed in after the others: `ghatSteps` and the demos lean on nothing here, but the order keeps `Builder` whole
import './japanese';
import { P, mix, tint } from './palette';
import { mulberry32 } from './rng';
import { IDENT, Tris, frame, q, tbar, tbox, tflat, topMatrix, tprism, type Frame, type V, type V2 } from './tris';

/**
 * Indian domes, towers and details: domes and their finials, temple spires, arches and arcades,
 * portals, kiosks, stone eaves, balcony windows, minarets, pierced screens, stupa railings and
 * gateways, merlons, flights of steps down to water. They are methods of `Builder` like the rest
 * (`b.indoDome(...)`). See docs/BUILDING_GUIDE.md, "Indian domes, towers and details", and the
 * exemplar packages/region-india/src/extras/sandstone-pavilion.ts.
 */

type Side = '+z' | '-z' | '+x' | '-x';
/** Anticlockwise from the front, seen from above: each side's right-hand neighbour is the next. */
const SIDES: Side[] = ['+z', '+x', '-z', '-x'];
const TAU = Math.PI * 2;

// ------------------------------------------------------------------ options

export type DomeProfile = 'hemisphere' | 'shallow' | 'pointed' | 'bulb';
export type DomeFinial = 'kalash' | 'lotus-spike' | 'crescent' | 'harmika' | 'none';

export interface IndoDomeOpts extends Opts {
  /**
   * 'hemisphere' (stupas, the first Sultanate domes), 'shallow' (the saucer of Tughluq and Lodi
   * mosques), 'pointed' (Sultanate and Lodi tombs, Akbar; the default) or 'bulb' (Mughal from about
   * 1630: it swells out beyond its drum and comes to a point).
   */
  profile?: DomeProfile;
  /** Height of the dome as a multiple of r (default 1, 0.55, 1.08 and 1.5 for the four profiles). */
  rise?: number;
  /** 'bulb': how far it swells beyond the drum, as a fraction of r (default 0.14; 0.08 slight, 0.25 and more in the 1700s). */
  swell?: number;
  /** The drum it stands on: a height, or its height, shape, radius and colour. `sides: 8` is octagonal; 0 or none given is round. */
  drum?: number | { h: number; sides?: number; r?: number; color?: number };
  /** A band of glazed tile or paint round the drum (or round the foot of the dome if there is no drum). */
  band?: number;
  /** A second colour for every other panel of that band. */
  band2?: number;
  /** The collar of petals lying on the crown at the foot of the finial: true, false or its colour (default true for 'bulb'). */
  lotus?: boolean | number;
  /** Number of ribs (gadroons) running up the dome (default none). */
  ribs?: number;
  finial?: DomeFinial;
  finialColor?: number;
  /** Height of the finial (default about 0.45 r); for 'harmika' the height of box and mast together (default 0.9 r). */
  finialH?: number;
  /** 'harmika': number of parasol discs on the mast (default 3; the earliest stupas 1). */
  parasols?: number;
  /** Facets round the dome, and rows up it (default from the size: 8 and 5 for a kiosk, 28 and 13 for a great dome). */
  segs?: number;
  rows?: number;
}

export type SpireForm = 'latina' | 'phamsana';

export interface ShikharaOpts extends Opts {
  /** 'latina' (the curved Nagara spire, default) or 'phamsana' (a stepped pyramid of slabs, for a hall or porch). */
  form?: SpireForm;
  /** 'phamsana': the depth of the roof if it is not square. */
  d?: number;
  /** 'latina': 1 or 2 raised steps in the middle of each face (default 1; 2 for a bigger or later tower). */
  ratha?: 1 | 2;
  /** Number of storeys (bhumi) marked by grooves, or of slabs of a 'phamsana' roof (default from the height). */
  storeys?: number;
  /** Width at the shoulder as a fraction of the base (default 0.46). */
  top?: number;
  /** How the faces bow: 1 is a straight pyramid, 2.3 (the default) stands nearly upright and then turns in fast. */
  curve?: number;
  /** Smaller half-spires leaning on the faces: 1 on the middle of each face, 2 at the corners as well. The plan, walls too, is then 1.4 w across. */
  shekhari?: 0 | 1 | 2;
  /** The modern version: no storey grooves, crisp smooth bands. */
  smooth?: boolean;
  /** An arched gable on the front at the foot of the spire (sukanasa), over the porch: true or its colour. */
  antefix?: boolean | number;
  /**
   * Carry the same plan, offsets and all, down as the walls of the sanctum: their height, or height
   * and colour. `at` is then the foot of the walls and h counts from their top.
   */
  wall?: number | { h: number; color?: number; plinth?: boolean };
  /** Colour of the ribbed cushion (amalaka; default the spire's). */
  amalaka?: number;
  /** Colour of the pot finial (default the spire's: stone; `P.kalashGold` where gilt). */
  finialColor?: number;
  /** 'phamsana': what stands on top: 'bell' (default) or 'kalash'. */
  crown?: 'bell' | 'kalash';
}

export type IndianArch = 'corbel' | 'pointed' | 'four-centred' | 'ogee' | 'cusped' | 'round' | 'segmental' | 'flat';

/** Options shared by `archway`, `arcade` and `pishtaq`. */
export interface ArchStyle {
  /**
   * 'four-centred' (Mughal, the default), 'pointed' (two-centred, Sultanate), 'ogee' (with a small
   * upturned tip: Sultanate and Lodi), 'cusped' (Shah Jahan and after), 'corbel' (stepped courses),
   * 'round' and 'segmental' (colonial) or 'flat' (a lintel).
   */
  shape?: IndianArch;
  /** Height of the curved part (default a fraction of the opening's width that suits the shape). */
  rise?: number;
  /** 'cusped': number of foils, an odd number (default 5, 7 or 9 by width). 'corbel': steps each side (default 4). */
  cusps?: number;
}

export interface ArchwayOpts extends Opts, ArchStyle {
  facing?: Facing;
  /** Thickness of the wall (default 0.4). */
  t?: number;
  /** Width of the opening (default: 0.62 of the slab; in an arcade what the piers leave) and its height to the tip (default 0.82 h). */
  open?: number;
  openH?: number;
  /** Raise the openings above the foot of the wall: windows (default 0). */
  sill?: number;
  /** Fill the arch with a recessed wall of this colour: a blind arch or niche. */
  blind?: number;
  /** A sheet across the back of the openings: `P.windowDark` for a dark interior (some are lit at night). */
  back?: number;
  /** A raised rectangular frame round each arch (the alfiz): true or its colour. */
  frame?: boolean | number;
  /** Colour of the spandrels, the two corners between the arch and its frame. */
  spandrel?: number;
  /** A raised band following the curve of the arch, in this colour. */
  surround?: number;
  /** Colour of a round boss in each spandrel. */
  boss?: number;
  /** Repeat frame, spandrels and bosses on the back face too. */
  both?: boolean;
}

export interface ArcadeOpts extends ArchwayOpts {
  /** Width of the piers (default 0.24 of a bay; 0.34 m for columns). */
  pier?: number;
  /**
   * 'plain' masonry (default), 'column' (square posts with bracket capitals), 'coupled' (pairs of
   * them), 'baluster' (Shah Jahan's swelling column), 'coupled-baluster', or 'round' (a colonial column).
   */
  piers?: 'plain' | 'column' | 'coupled' | 'baluster' | 'coupled-baluster' | 'round';
  /** Colour of those columns (default the wall's). */
  pierColor?: number;
}

export interface PishtaqOpts extends Opts, ArchStyle {
  facing?: Facing;
  /** Width and height of the great arch (default 0.6 w and 0.8 h). */
  open?: number;
  openH?: number;
  /** Depth of the recess (default the lesser of 0.75 d and half the opening). */
  recess?: number;
  /** 'niche' (a half-dome over a half-octagon, the default) or 'flat'. */
  recessForm?: 'niche' | 'flat';
  /** Colour inside the recess (default the portal's, a little lighter). */
  inside?: number;
  /** The doorway in the back of the recess (default 0.42 of the opening wide), or false. `through` opens it right through the building: a gate. */
  door?: false | { w?: number; h?: number; shape?: IndianArch; color?: number; through?: boolean };
  /** A window above the doorway: false, or its colour (default `P.windowDark`). */
  window?: false | number;
  /** Colour of a band for an inscription or tile, up both sides and across the top. */
  band?: number;
  /** Colour of abstract marks along that band. */
  bandMarks?: number;
  spandrel?: number;
  surround?: number;
  boss?: number;
  /** Slender shafts at the two front corners, ending in buds (guldasta): true or their colour. */
  shafts?: boolean | number;
  /** A row of merlons along the top: true or their colour. */
  kangura?: boolean | number;
  /** Small kiosks along the top of the front (2 at the corners, or more), in this dome colour if a colour is given with `kioskColor`. */
  kiosks?: number;
  kioskColor?: number;
}

export interface ChhatriOpts extends Opts {
  /** Number of pillars and sides: 4 (default), 6 or 8. */
  sides?: 4 | 6 | 8;
  /** What covers it: a dome (default), a curved bangla roof (4 sides only) or a stone pyramid. */
  roof?: 'dome' | 'bangla' | 'pyramid';
  /** The dome's profile (default 'pointed'; 'bulb' from Shah Jahan on), colour and finial. */
  profile?: DomeProfile;
  swell?: number;
  domeColor?: number;
  finial?: DomeFinial;
  finialColor?: number;
  lotus?: boolean | number;
  ribs?: number;
  /** Arches between the pillars (default none; cusped on a cenotaph). */
  arches?: IndianArch;
  /** Height of the plinth (default 0.06 h). */
  plinth?: number;
  /** How far the eave reaches out (default 0.2 w). */
  eave?: number;
  /** Width of a pillar (default 0.1 w, or 0.085 w with six or eight). */
  post?: number;
  /** More facets, brackets under the eave, bases (default when w is 2.4 m or more). */
  detailed?: boolean;
}

export interface ChhajjaOpts extends Opts {
  facing?: Facing;
  /** Wrap it round a box len × d instead of running along one wall: `at` is then the centre of the box. */
  d?: number;
  /** With `d`: the sides that have it (default all four). Corners between two of them are mitred. */
  only?: Side[];
  /** How far the outer edge falls (default 0.38 × depth). */
  drop?: number;
  thick?: number;
  /** Distance between brackets (default 0.9), or the number on a straight run with `brackets`; 0 for none. */
  spacing?: number;
  brackets?: number;
  /** Height of the brackets below the eave, their width and colour (default 0.75 × depth, 0.12, the eave's). */
  bracketH?: number;
  bracketW?: number;
  bracketColor?: number;
  /** 'corbel' (a stepped, rounded block, the default) or 'strut' (a slanting S-curved brace). */
  bracketForm?: 'corbel' | 'strut';
  /** A flat thin concrete slab with no brackets (after about 1950). */
  concrete?: boolean;
}

export interface JharokhaOpts extends Opts {
  facing?: Facing;
  /** How far it projects (default 0.45 w). */
  depth?: number;
  /** 'dome', 'bangla' or 'flat' (default 'bangla'). */
  roof?: 'dome' | 'bangla' | 'flat';
  roofColor?: number;
  /** Arch between the front posts (default 'cusped'). */
  arch?: IndianArch;
  /** What is seen through the openings (default `P.windowDark`), or null to leave them open. */
  back?: number | null;
  /** Colour of pierced screens filling the openings (none if not given). */
  jali?: number;
  /** Colour of the carved panel below the sill (default a little darker). */
  panel?: number;
  /** Height of the brackets underneath (default 0.35 w). */
  bracketH?: number;
  finialColor?: number;
}

export interface BanglaRoofOpts extends Opts {
  /** 'chau-chala' (four curved slopes, the default) or 'do-chala' (two, with curved gable ends). */
  form?: 'chau-chala' | 'do-chala';
  /** How far the eave droops from its middle to its corners (default 0.16 w), and the ridge to its ends (default 0.09 w). */
  droop?: number;
  bow?: number;
  overhang?: number;
  thick?: number;
  /** Colour of the wall that fills in under the curved eave (default the roof's). */
  wall?: number;
  /** Number of pot finials along the ridge (default 3; 0 for none) and their colour. */
  finials?: number;
  finialColor?: number;
  segs?: number;
}

export interface MinaretOpts extends Opts {
  /** 'tapered' (Sultanate), 'turret' (Tughluq corner buttress), 'mughal' (the default) or 'modern'. */
  form?: 'tapered' | 'turret' | 'mughal' | 'modern';
  /** Radius at the top as a fraction of r (default 0.5, 0.6, 0.72, 0.85 for the four forms). */
  taper?: number;
  /** Number of balconies (default 2, none, 2, 2). On a 'mughal' tower the kiosk stands on one more. */
  balconies?: number;
  /** 'tapered': the shaft's section: 'mixed' (round and angular flutes in turn, the default), 'angular', 'round' or 'plain'. */
  flutes?: 'mixed' | 'angular' | 'round' | 'plain';
  /** 'mughal' and 'modern': facets of the shaft (default 8 and 12; 12 also for a 'turret'). */
  segs?: number;
  /** Colour of rings round the shaft, and how many to a stage (default 3). */
  bands?: number;
  bandsPer?: number;
  /** Colour of the dome or bulb on top (default the shaft's), the balconies and the finial. */
  capColor?: number;
  balconyColor?: number;
  finialColor?: number;
  finial?: DomeFinial;
  /** 'modern': four loudspeakers below the top. */
  speakers?: boolean;
}

export interface JaliOpts extends Opts {
  facing?: Facing;
  /** 'hex' (honeycomb), 'star' (eight-pointed stars and crosses, the default), 'diagonal' (a square grid on its corner) or 'brick' (staggered open brickwork). */
  pattern?: 'hex' | 'star' | 'diagonal' | 'brick';
  /** Size of one unit of the pattern in metres (default grows with the screen, so that a big one stays cheap). */
  cell?: number;
  /** Width of the stone between the holes (default 0.16 of a cell, 0.085 for 'star'; for 'brick' the size of the openings follows the cell). */
  bar?: number;
  /** Width of the frame (default 0.07; 0 for none). */
  border?: number;
  /** What is seen through it: `P.windowDark` (default; lit or dark as a whole at night), or null to see through. */
  backing?: number | null;
  /** Give the bars thickness, for a screen seen close to or at a slant (about three times the triangles). */
  deep?: boolean;
}

export interface VedikaOpts extends Opts {
  /** Distance between posts (default 0.85 h). */
  spacing?: number;
  /** 'square' (default) or 'octagon' posts. */
  section?: 'square' | 'octagon';
  /** Colour of round medallions on both faces of the posts. */
  medallions?: number;
  /** Bend the railing into a ring of this radius round `at` (`len` is then ignored). */
  radius?: number;
  /** Ring only: openings at these angles (radians; 0 is the front, π/2 is +X), `gapW` metres wide (default 2). */
  gaps?: number[];
  gapW?: number;
  /** Colour of the coping (default the railing's). */
  coping?: number;
}

export interface ToranaOpts extends Opts {
  facing?: Facing;
  /** The earlier timber gateway: round posts, plain beams, no rolled ends. */
  timber?: boolean;
  /** Number of architraves (default 3; 1 to 3). */
  beams?: number;
  /** Width of a post (default 0.075 h). */
  post?: number;
  /** How far the beams run past the posts (default 0.34 w). */
  reach?: number;
  /** The wheel and tridents that stood on top, as plain shapes (default true for stone). */
  crest?: boolean;
  /** Colour of carved panels on posts and beams (none if not given). */
  relief?: number;
}

export interface KanguraOpts extends Opts {
  facing?: Facing;
  /** 'pointed' (Mughal leaves, the default), 'rounded' or 'stepped'. */
  form?: 'pointed' | 'rounded' | 'stepped';
  /** Go round a box len × d (the outer faces) instead of along a line; `at` is then the centre of its top. */
  d?: number;
  only?: Side[];
  /** Follow a circle of this radius instead (`len` is ignored), or part of it: `start` and `sweep` in radians, 0 at the front. */
  radius?: number;
  start?: number;
  sweep?: number;
  /** Distance between merlons (default 0.72 h) and their thickness (default 0.3 h, at least 0.08). */
  spacing?: number;
  t?: number;
  /** Height of the plain strip they stand on (default 0.22 h). */
  base?: number;
}

export interface GhatOpts extends Opts {
  /** The way the steps go down (default '+z'). `at` is the middle of the top edge, at ground level. */
  facing?: Facing;
  color?: number;
  /** Height and depth of a step (default 0.18 and 0.36; steeper for a stepwell). */
  riser?: number;
  tread?: number;
  /** A landing after every this many steps (default 8; 0 for none), `landing` metres deep (default 1.6). */
  every?: number;
  landing?: number;
  /** Octagonal bastions: true for one at each end, or their places along the flight (metres from its middle). */
  burj?: boolean | number[];
  /** Radius of a bastion (default 2.2), how far down the flight its centre stands (default 0.5 of the run), and the height of its top above `at` (default 0). */
  burjR?: number;
  burjAt?: number;
  burjTop?: number;
  /** Colour of a low parapet round the bastions. */
  parapet?: number;
  /** Side walls: their thickness, and height above ground (default none; `{ t: 0.6, h: 0.8 }` for a stepwell). */
  walls?: { t?: number; h?: number; color?: number };
  /** Water level below `at` (default 1.2, the river's): steps below it are stained green. */
  water?: number;
  /** Cut the ground away for the flight, with a paved strip round it. The lower end is left open to the river, or with `walls` closed (a stepwell). */
  dig?: boolean;
  /** Draw a sheet of water this far out from the foot of the flight. */
  sheet?: number;
}

export interface TankOpts extends Opts {
  color?: number;
  /** The sides with steps (default all four); the others are plain walls. */
  sides?: Side[];
  riser?: number;
  tread?: number;
  every?: number;
  landing?: number;
  /** Depth of the water's surface below the ground (default depth − 0.8), or false for a dry tank. */
  water?: number | false;
  waterColor?: number;
  /** Width of the paved margin round the edge (default 2; it hides the slope of the cut, so not less than 1.6). */
  margin?: number;
  paving?: number;
  /** Octagonal bastions in the corners, of this radius, their tops level with the paving. */
  burjR?: number;
  /** A low kerb or parapet round the edge, open where there are steps: its height. */
  kerb?: number;
}

export interface BracketPillarOpts extends Opts {
  /** Repeat it at every crossing of these lines (as `b.pillars` does), or round the edge only. */
  xs?: number[];
  zs?: number[];
  only?: 'perimeter';
  /**
   * 'square' (default), 'octagon', 'mixed' (square below, then eight-sided, then round: temples), or
   * 'baluster' (Shah Jahan: a swelling shaft on a pot, with a leaf capital).
   */
  section?: 'square' | 'octagon' | 'mixed' | 'baluster';
  /** The arms of the capital: 'cross' (four ways, default), 'x' or 'z' (two), or 'none'. */
  arms?: 'cross' | 'x' | 'z' | 'none';
  /** How far each arm reaches from the centre (default 2 × w) and the height of the capital (default 1.3 × w). */
  reach?: number;
  capH?: number;
  /** Height of the square base (default 0.9 × w; 0 for none) and its colour. */
  base?: number;
  baseColor?: number;
  /** A plainer shaft and capital at under half the triangles, for a hall full of pillars. */
  low?: boolean;
}

declare module './builder' {
  interface Builder {
    /**
     * A dome of radius r at its foot, standing on `at` (the foot of its drum if it has one): plain,
     * ribbed or tiled, hemispherical, shallow, pointed or bulbous, with its finial. `indoDomeHeight`
     * gives its height. About 110 triangles for a kiosk, 500 to 900 for a great dome.
     */
    indoDome(r: number, color: number, o?: IndoDomeOpts): this;
    /**
     * The tower of a North Indian temple, or the stepped roof of its hall, on a square of side w at
     * `at` (the wall top). h is the whole height to the tip of the finial. The raised bands in the
     * middle of the faces stand a little outside w; `wall` carries the same plan down to the ground.
     * 500 to 1,200 triangles; 'phamsana' about 250; each row of half-spires adds about 900.
     */
    shikhara(w: number, h: number, color: number, o?: ShikharaOpts): this;
    /** A wall w wide and h high, standing on `at`, with one arched opening. 60 to 150 triangles. */
    archway(w: number, h: number, color: number, o?: ArchwayOpts): this;
    /**
     * A wall `len` long and h high with a run of n arched openings between piers, standing on `at` and
     * facing `facing`. About 40 to 70 triangles a bay plain, 100 more with columns.
     */
    arcade(len: number, h: number, n: number, color: number, o?: ArcadeOpts): this;
    /**
     * The great framed portal: a block w × h × d whose front is almost filled by a deep arched
     * recess with a smaller doorway in it. `at` is the centre of its foot. 250 to 700 triangles.
     */
    pishtaq(w: number, h: number, d: number, color: number, o?: PishtaqOpts): this;
    /**
     * A domed kiosk on 4, 6 or 8 pillars, w across its plinth and h high to the foot of the finial.
     * About 230 triangles small, 600 to 1,500 with arches.
     */
    chhatri(w: number, h: number, color: number, o?: ChhatriOpts): this;
    /**
     * A thin sloping stone eave `len` long reaching `depth` out from a wall, on carved brackets. `at`
     * is the middle of the line where it meets the wall; brackets hang below it. With `d` it goes
     * round a box. About 25 triangles a bracket.
     */
    chhajja(len: number, depth: number, color: number, o?: ChhajjaOpts): this;
    /**
     * A projecting balcony window w wide and h high (floor to eave) on brackets. `at` is the middle
     * of its floor on the wall surface; the brackets hang below. About 350 to 550 triangles.
     */
    jharokha(w: number, h: number, color: number, o?: JharokhaOpts): this;
    /**
     * The curved roof of a Bengal hut in stone or plaster, over walls w × d whose level top is at `at`.
     * It rises h to the middle of the ridge. About 350 triangles.
     */
    banglaRoof(w: number, d: number, h: number, color: number, o?: BanglaRoofOpts): this;
    /** A minaret of radius r at the foot and height h without its finial. 200 to 900 triangles. */
    minaret(r: number, h: number, color: number, o?: MinaretOpts): this;
    /** A pierced screen w × h on a wall surface or in an opening, placed like `window`. 150 to 500 triangles. */
    jali(w: number, h: number, color: number, o?: JaliOpts): this;
    /** The stone railing of a stupa: `len` long along X, or a ring with `radius`. About 45 triangles a post. */
    vedika(len: number, h: number, color: number, o?: VedikaOpts): this;
    /** The gateway of a stupa: w between post centres, h to the top of the highest beam. About 450 triangles. */
    torana(w: number, h: number, color: number, o?: ToranaOpts): this;
    /** A row of merlons h high on a wall top, `len` long along X, round a box or round a bastion. 14 to 22 triangles each. */
    kangura(len: number, h: number, color: number, o?: KanguraOpts): this;
    /**
     * A broad flight of steps w wide going down `drop` metres from the ground at `at` towards
     * `facing`. Walkable. `ghatRun` gives how far it reaches. 10 triangles a step; a bastion about 60.
     */
    ghatSteps(w: number, drop: number, o?: GhatOpts): this;
    /**
     * A tank w × d (the opening at ground level) and `depth` deep, stepped or walled on each side: it
     * digs the ground, builds the sides, paves the margin and lays the water. `at` is its centre.
     */
    tank(w: number, d: number, depth: number, o?: TankOpts): this;
    /** A stone post w wide and h high with a bracket capital, or a row or grid of them. About 70 triangles each. */
    bracketPillar(w: number, h: number, color: number, o?: BracketPillarOpts): this;
  }
}

// ------------------------------------------------------------------ shared geometry

/** Run `fn` at the option's place, turned to its `facing`. */
function place(b: Builder, o: (Opts & { facing?: Facing }) | undefined, fn: () => void) {
  b.group({ at: o?.at, rotY: facingAngle(o?.facing) + (o?.rotY ?? 0), rot: o?.rot }, fn);
}

/** Add a bag of triangles if there is anything in it. */
function put(b: Builder, T: Tris, color: number, o?: Opts) {
  if (!T.empty) b.add(T.geometry(), color, q(o));
}

/** A colour option that may be `true` for "the default". */
function colorOf(v: boolean | number | undefined, dflt: number): number | undefined {
  return v === true ? dflt : v === false || v === undefined ? undefined : v;
}

/**
 * Turn a profile of [radius, height] round a vertical axis at (cx, cz). A flat side faces +Z. Rows at
 * the axis make points, not slivers. `mod` changes the radius with the facet corner's number (ribs).
 */
function turn(T: Tris, pr: V2[], segs: number, cx = 0, cz = 0, y0 = 0, mod?: (k: number) => number, a0 = 0, sweep = TAU) {
  const full = Math.abs(sweep - TAU) < 1e-6;
  const p = (r: number, y: number, k: number): V => {
    const a = full ? ((k + 0.5) / segs) * TAU : a0 + (k / segs) * sweep;
    const rr = r * (mod ? mod(k % segs) : 1);
    return [cx + Math.sin(a) * rr, y0 + y, cz + Math.cos(a) * rr];
  };
  for (let i = 0; i + 1 < pr.length; i++) {
    const [r0, h0] = pr[i], [r1, h1] = pr[i + 1];
    if (r0 < 1e-4 && r1 < 1e-4) continue;
    for (let k = 0; k < segs; k++) {
      if (r1 < 1e-4) T.tri(p(r0, h0, k), p(r0, h0, k + 1), [cx, y0 + h1, cz]);
      else if (r0 < 1e-4) T.tri([cx, y0 + h0, cz], p(r1, h1, k + 1), p(r1, h1, k));
      else T.quad(p(r0, h0, k), p(r0, h0, k + 1), p(r1, h1, k + 1), p(r1, h1, k));
    }
  }
}

/** Radius of the corners of a regular polygon `w` across its flats. */
const circum = (w: number, sides: number) => w / 2 / Math.cos(Math.PI / sides);

/** The turned pot finial, in heights and radii of 1: pots stacked under a spike. */
const KALASH: V2[] = [[0.75, 0], [0.8, 0.05], [0.36, 0.1], [0.82, 0.2], [1, 0.3], [0.8, 0.41], [0.34, 0.49], [0.5, 0.54], [0.3, 0.6], [0.44, 0.67], [0.28, 0.75], [0.08, 0.82], [0, 1]];
const KALASH_LOW: V2[] = [[0.5, 0], [1, 0.26], [0.32, 0.48], [0.46, 0.62], [0, 1]];
/** The Mughal finial: an upturned lotus, a bead, a second and third bead and a long spike. */
const LOTUS_SPIKE: V2[] = [[0.95, 0], [1, 0.05], [0.5, 0.11], [0.3, 0.18], [0.72, 0.27], [0.34, 0.37], [0.16, 0.42], [0.42, 0.5], [0.16, 0.57], [0.11, 0.62], [0.26, 0.68], [0.08, 0.75], [0, 1]];
const LOTUS_LOW: V2[] = [[0.9, 0], [0.34, 0.16], [0.7, 0.28], [0.18, 0.46], [0.36, 0.56], [0, 1]];

const scaled = (pr: V2[], r: number, h: number): V2[] => pr.map(([a, b]) => [a * r, b * h]);

/** An arch's curve, as points from the left springer (−a, 0) over the tip (0, rise) to the right one (a, 0). */
function archCurve(shape: IndianArch, a: number, rise: number, n: number, cusps?: number): V2[] {
  const both = (right: V2[]): V2[] => {
    // `right` runs from (a, 0) up to (0, rise)
    const left = right.map(([x, y]) => [-x, y] as V2);
    return [...left, ...right.slice(0, -1).reverse()];
  };
  if (shape === 'flat' || rise <= 0) return [[-a, 0], [a, 0]];
  if (shape === 'round') return both(Array.from({ length: n + 1 }, (_, i) => [a * Math.cos((i / n) * (Math.PI / 2)), rise * Math.sin((i / n) * (Math.PI / 2))] as V2));
  if (shape === 'segmental') {
    const R = (a * a + rise * rise) / (2 * rise), phi = Math.asin(Math.min(1, a / R));
    return both(Array.from({ length: n + 1 }, (_, i) => [R * Math.sin(phi * (1 - i / n)), R * Math.cos(phi * (1 - i / n)) - (R - rise)] as V2));
  }
  if (shape === 'pointed') {
    const R = (a * a + rise * rise) / (2 * a), phi = Math.atan2(rise, R - a);
    return both(Array.from({ length: n + 1 }, (_, i) => [(a - R) + R * Math.cos((i / n) * phi), R * Math.sin((i / n) * phi)] as V2));
  }
  if (shape === 'corbel') {
    // stepped courses following a pointed arch, closed by a short lintel
    const k = cusps ?? 4;
    const env = (y: number) => a * Math.pow(Math.max(0, 1 - y / (rise * 1.12)), 0.62);
    const right: V2[] = [[a, 0]];
    for (let i = 1; i <= k; i++) {
      const y = (rise * i) / k, x0 = right[right.length - 1][0];
      right.push([x0, y]);
      if (i < k) right.push([env(y), y]);
    }
    const left = right.map(([x, y]) => [-x, y] as V2);
    return [...left, ...right.reverse()];
  }
  if (shape === 'ogee') {
    // a pointed arch whose last fifth turns up into a tip
    const r1 = a * 0.62, th = 0.98;
    const px = a - r1 + r1 * Math.cos(th), py = Math.min(rise * 0.72, r1 * Math.sin(th) * (rise / a) * 0.84);
    const m = Math.max(3, Math.ceil(n * 0.55));
    const right: V2[] = [];
    for (let i = 0; i <= m; i++) right.push([a - r1 + r1 * Math.cos((i / m) * th), (Math.sin((i / m) * th) / Math.sin(th)) * py]);
    const k = Math.max(3, n - m + 1);
    // carry the curve on at the slope the haunch left it, then bend it up
    const slope = (Math.cos(th) / Math.sin(th)) * (py / (r1 * Math.sin(th)));
    const c1: V2 = [px * 0.42, py + px * 0.58 * slope];
    const c2: V2 = [px * 0.1, Math.min(rise * 0.93, c1[1] + (rise - c1[1]) * 0.38)];
    for (let i = 1; i <= k; i++) {
      const t = i / k, s = 1 - t;
      right.push([s * s * s * px + 3 * s * s * t * c1[0] + 3 * s * t * t * c2[0], s * s * s * py + 3 * s * s * t * c1[1] + 3 * s * t * t * c2[1] + t * t * t * rise]);
    }
    return both(right);
  }
  if (shape === 'cusped') return cusped(a, rise, cusps ?? (a < 0.6 ? 5 : a < 1.5 ? 7 : 9), Math.max(3, Math.round(n / 3)));
  // four-centred: a tight arc at the haunch, then an almost straight run to the tip
  const r1 = a * 0.42;
  const riseAt = (th: number) => r1 * Math.sin(th) + (a - r1 + r1 * Math.cos(th)) / Math.tan(th);
  let lo = 0.35, hi = 1.5;
  for (let i = 0; i < 30; i++) {
    const m = (lo + hi) / 2;
    if (riseAt(m) > rise) lo = m;
    else hi = m;
  }
  const th = (lo + hi) / 2;
  const m = Math.max(3, Math.round(n * 0.6)), k = Math.max(2, n - m);
  const right: V2[] = [];
  for (let i = 0; i <= m; i++) right.push([a - r1 + r1 * Math.cos((i / m) * th), r1 * Math.sin((i / m) * th)]);
  const [px, py] = right[m];
  for (let i = 1; i <= k; i++) {
    const t = i / k, bulge = Math.sin(t * Math.PI) * a * 0.022;
    right.push([px * (1 - t) + bulge * Math.cos(th), py + (rise - py) * t + bulge * Math.sin(th)]);
  }
  return both(right);
}

/** Points spaced evenly by length along a polyline: n + 1 of them, each with the outward normal there. */
function evenly(line: V2[], ts: number[]): { p: V2; n: V2 }[] {
  const L = [0];
  for (let i = 1; i < line.length; i++) L.push(L[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
  const total = L[L.length - 1];
  return ts.map((t) => {
    const s = t * total;
    let i = 1;
    while (i < line.length - 1 && L[i] < s) i++;
    const f = (s - L[i - 1]) / Math.max(1e-9, L[i] - L[i - 1]);
    const [ax, ay] = line[i - 1], [bx, by] = line[i];
    const l = Math.hypot(bx - ax, by - ay) || 1;
    // the arch runs left to right over the top, so its outside is on the left of the way it goes
    return { p: [ax + (bx - ax) * f, ay + (by - ay) * f] as V2, n: [-(by - ay) / l, (bx - ax) / l] as V2 };
  });
}

/** A multifoil arch: `foils` lobes whose tops touch a four-centred arch, with cusps pointing inward between them. */
function cusped(a: number, rise: number, foils: number, k: number): V2[] {
  const N = Math.max(3, foils % 2 ? foils : foils + 1);
  const env = archCurve('four-centred', a, rise, 24);
  const len = env.reduce((s, v, i) => (i ? s + Math.hypot(v[0] - env[i - 1][0], v[1] - env[i - 1][1]) : 0), 0);
  // the lobe at the crown is a little wider than the rest
  const wts = Array.from({ length: N }, (_, i) => (i === (N - 1) / 2 ? 1.25 : i === 0 || i === N - 1 ? 0.9 : 1));
  const sum = wts.reduce((s, v) => s + v, 0);
  const cuts = [0];
  for (const v of wts) cuts.push(cuts[cuts.length - 1] + v / sum);
  const depth = (len / N) * 0.3;
  const cusp = evenly(env, cuts).map(({ p, n }, i) => (i === 0 || i === N ? p : ([p[0] - n[0] * depth, p[1] - n[1] * depth] as V2)));
  const out: V2[] = [cusp[0]];
  for (let i = 0; i < N; i++) {
    const [ax, ay] = cusp[i], [bx, by] = cusp[i + 1];
    const c = Math.hypot(bx - ax, by - ay), nx = -(by - ay) / c, ny = (bx - ax) / c;
    if (i === (N - 1) / 2) {
      // the crown: two half-lobes meeting in a point
      const tip: V2 = [0, rise];
      for (const [p0, p1] of [[cusp[i], tip], [tip, cusp[i + 1]]] as [V2, V2][]) {
        const l = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]), mx = -(p1[1] - p0[1]) / l, my = (p1[0] - p0[0]) / l;
        for (let j = 1; j <= k; j++) {
          const t = j / k, s = Math.sin(t * Math.PI) * l * 0.2;
          out.push([p0[0] + (p1[0] - p0[0]) * t + mx * s, p0[1] + (p1[1] - p0[1]) * t + my * s]);
        }
      }
      continue;
    }
    const sag = i === 0 || i === N - 1 ? depth * 0.55 : depth * 1.02;
    for (let j = 1; j <= k; j++) {
      const t = j / k, s = Math.pow(Math.sin(t * Math.PI), 0.8) * sag;
      out.push(j === k ? [bx, by] : [ax + (bx - ax) * t + nx * s, ay + (by - ay) * t + ny * s]);
    }
  }
  return out;
}

/** The usual height of the curve of each arch, for an opening of width 1. */
const RISE: Record<IndianArch, number> = { corbel: 0.52, pointed: 0.62, 'four-centred': 0.45, ogee: 0.6, cusped: 0.5, round: 0.5, segmental: 0.15, flat: 0 };

/** The arch over an opening `w` wide and `h` high to its tip: the height of the springing and the curve. */
function archOver(w: number, h: number, s: ArchStyle | undefined, dflt: IndianArch = 'four-centred'): { a: number; ys: number; curve: V2[]; rise: number; shape: IndianArch } {
  const shape = s?.shape ?? dflt;
  const rise = Math.min(h * 0.92, s?.rise ?? RISE[shape] * w);
  const n = w < 0.7 ? 5 : w < 1.6 ? 7 : w < 3 ? 9 : 12;
  return { a: w / 2, ys: h - rise, curve: archCurve(shape, w / 2, rise, n, s?.cusps), rise, shape };
}

/** Outline of a plain opening (door leaf, blind arch, dark sheet) from its foot up. */
function openingOutline(A: ReturnType<typeof archOver>, x: number, y0: number): V2[] {
  const pts: V2[] = [];
  if (A.ys > 1e-3) pts.push([x - A.a, y0], ...A.curve.map(([u, v]) => [x + u, y0 + A.ys + v] as V2), [x + A.a, y0]);
  else pts.push(...A.curve.map(([u, v]) => [x + u, y0 + v] as V2));
  return pts;
}

/** Outline of a wall from y0 to y1, notched from below by arches springing at `ys`, one at each x. */
function notched(x0: number, x1: number, y0: number, y1: number, A: { ys: number; curve: V2[]; a: number }, xs: number[]): V2[] {
  const pts: V2[] = [[x0, y0]];
  const add = (p: V2) => {
    const l = pts[pts.length - 1];
    if (Math.hypot(l[0] - p[0], l[1] - p[1]) > 1e-4) pts.push(p);
  };
  for (const x of xs) {
    add([x - A.a, y0]);
    for (const [u, v] of A.curve) add([x + u, Math.max(y0, A.ys + v)]);
    add([x + A.a, y0]);
  }
  add([x1, y0]);
  add([x1, y1]);
  add([x0, y1]);
  return pts;
}

const FLAT = (f: Frame) => (u: number, v: number, w: number) => f(u, v, w);

/** Frame, spandrels, band and bosses of one arch on a wall face at z, facing +Z of the frame `f`. */
function dressArch(b: Builder, A: ReturnType<typeof archOver>, f: Frame, x: number, y0: number, top: number, side: number, color: number, o: { frame?: boolean | number; spandrel?: number; surround?: number; boss?: number } & Opts) {
  // `side`: room beside the opening, `top`: height of the frame's top edge
  const fr = colorOf(o.frame, color);
  const fw = Math.min(side * 0.5, Math.max(0.07, A.a * 0.13));
  const X = A.a + side;
  const inX = fr !== undefined ? X - fw : X, inTop = fr !== undefined ? top - fw : top;
  if (o.spandrel !== undefined) {
    const S = new Tris();
    tflat(S, FLAT(f), notched(x - inX, x + inX, y0 + A.ys, inTop, { ...A, ys: y0 + A.ys }, [x]), 0.022);
    put(b, S, o.spandrel, o);
  }
  if (fr !== undefined) {
    const F = new Tris();
    for (const s of [1, -1]) tbox(F, f, x + (s > 0 ? X - fw : -X), x + (s > 0 ? X : -X + fw), y0, top, 0, 0.055, false, false);
    tbox(F, f, x - X + fw, x + X - fw, top - fw, top, 0, 0.055, false, true);
    put(b, F, fr === color ? tint(color, 0.02) : fr, o);
  }
  if (o.surround !== undefined && A.shape !== 'flat') {
    // from the arch's edge out to a smooth curve a little larger
    const bw = Math.max(0.05, A.a * 0.14);
    const smooth = A.shape === 'cusped' || A.shape === 'corbel' ? 'four-centred' : A.shape;
    const outer = archCurve(smooth, A.a + bw, A.rise + bw * 1.25, 24);
    const n = A.curve.length;
    const ts = Array.from({ length: n }, (_, i) => i / (n - 1));
    const O = evenly(outer, ts).map((e) => e.p);
    const I = A.shape === 'cusped' || A.shape === 'corbel' ? A.curve : evenly(A.curve, ts).map((e) => e.p);
    const B = new Tris();
    const p = (v: V2, z: number): V => f(x + v[0], y0 + A.ys + v[1], z);
    for (let i = 0; i + 1 < n; i++) {
      B.quad(p(I[i], 0.045), p(I[i + 1], 0.045), p(O[i + 1], 0.045), p(O[i], 0.045));
      B.quad(p(O[i], 0.045), p(O[i + 1], 0.045), p(O[i + 1], 0), p(O[i], 0));
    }
    put(b, B, o.surround, o);
  }
  if (o.boss !== undefined) {
    const B = new Tris();
    const r = Math.min(A.a * 0.13, 0.32);
    const bx = A.a * 0.74, by = y0 + A.ys + A.rise * 0.86;
    for (const s of [1, -1]) {
      const c = (k: number, rr: number, z: number): V => f(x + s * bx + Math.sin(((k + 0.5) / 8) * TAU) * rr, by + Math.cos(((k + 0.5) / 8) * TAU) * rr, z);
      for (let k = 0; k < 8; k++) {
        B.quad(c(k, r, 0.02), c(k + 1, r, 0.02), c(k + 1, r * 0.75, 0.075), c(k, r * 0.75, 0.075));
        B.tri(c(k, r * 0.75, 0.075), c(k + 1, r * 0.75, 0.075), f(x + s * bx, by, 0.09));
      }
    }
    put(b, B, o.boss, o);
  }
}

// ------------------------------------------------------------------ posts

/** A square, octagonal or balustered post with a bracket capital, into one bag. (x, z) its centre. */
/** `tprism` without its last `hidden` edges, which lie against a wall or under a slab. */
function bracketPrism(T: Tris, pt: (u: number, v: number, w: number) => V, pts: V2[], w0: number, w1: number, hidden = 2) {
  tflat(T, pt, pts, w0);
  tflat(T, pt, pts, w1);
  for (let i = 0; i + hidden < pts.length; i++) {
    const a = pts[i], b = pts[i + 1];
    T.quad(pt(a[0], a[1], w0), pt(b[0], b[1], w0), pt(b[0], b[1], w1), pt(a[0], a[1], w1));
  }
}

function post(T: Tris, x: number, z: number, w: number, y0: number, h: number, o: { section?: BracketPillarOpts['section']; arms?: BracketPillarOpts['arms']; reach?: number; capH?: number; base?: number; low?: boolean }) {
  const sec = o.section ?? 'square';
  const arms = o.arms ?? 'cross';
  const capH = arms === 'none' ? 0 : Math.min(h * 0.3, o.capH ?? w * 1.3);
  const bh = Math.min(h * 0.2, o.base ?? w * 0.9);
  const top = h - capH;
  const f = frame([x, y0, z], 0);
  const s8 = 1 / Math.cos(Math.PI / 8), s4 = Math.SQRT2;
  if (bh > 0) tbox(T, f, -w * 0.72, w * 0.72, 0, bh, -w * 0.72, w * 0.72, true, false);
  if (sec === 'baluster') {
    // a pot of leaves, a swelling shaft, a ring and a spreading leaf capital under a square block
    const u = top - bh, r = w / 2;
    const pr: V2[] = [[r * 1.15, 0], [r * 1.35, 0.06], [r * 0.85, 0.13], [r * 1.12, 0.3], [r * 1.0, 0.55], [r * 0.72, 0.8], [r * 0.95, 0.83], [r * 0.72, 0.86], [r * 1.2, 0.95], [r * 1.3, 1]];
    turn(T, (o.low ? [0, 1, 2, 3, 5, 8, 9].map((i) => pr[i]) : pr).map(([a, b]) => [a, b * u] as V2), o.low ? 6 : 8, x, z, y0 + bh);
  } else if (sec === 'mixed') {
    const u = top - bh;
    tbox(T, f, -w / 2, w / 2, bh, bh + u * 0.36, -w / 2, w / 2, true, false);
    turn(T, [[(w / 2) * s8, 0], [(w / 2) * s8, u * 0.3]], 8, x, z, y0 + bh + u * 0.36);
    turn(T, [[(w / 2) * 0.98, 0], [(w / 2) * 0.94, u * 0.24], [(w / 2) * 1.2, u * 0.27], [(w / 2) * 1.2, u * 0.34]], 10, x, z, y0 + bh + u * 0.66);
  } else {
    const n = sec === 'octagon' ? 8 : 4, k = sec === 'octagon' ? s8 : s4;
    if (o.low) turn(T, [[(w / 2) * k, 0], [(w / 2) * k * 0.92, top - bh]], n, x, z, y0 + bh);
    else {
      // a collar below the capital
      const c = (top - bh) * 0.9;
      turn(T, [[(w / 2) * k, 0], [(w / 2) * k * 0.94, c], [(w / 2) * k * 1.14, c + w * 0.08], [(w / 2) * k * 1.14, top - bh]], n, x, z, y0 + bh);
    }
  }
  if (arms !== 'none') {
    const R = o.reach ?? w * 2, hw = w * 0.42;
    const y = top, H = capH;
    // each arm: a stepped, rounded corbel seen from the side; the block between them
    const side: V2[] = o.low ? [[0, 0], [w * 0.55, 0], [R, H * 0.62], [R, H], [0, H]] : [[0, 0], [w * 0.55, 0], [w * 0.62, H * 0.16], [R * 0.62, H * 0.3], [R * 0.72, H * 0.52], [R * 0.95, H * 0.6], [R, H * 0.76], [R, H], [0, H]];
    const yaws = arms === 'cross' ? [0, 1, 2, 3] : arms === 'z' ? [0, 2] : [1, 3];
    for (const k of yaws) {
      const g = frame([x, y0 + y, z], (k * Math.PI) / 2);
      bracketPrism(T, (u, v, ww) => g(ww, v, u), side, -hw, hw);
    }
  }
}

function bracketPillar(this: Builder, w: number, h: number, color: number, o?: BracketPillarOpts): Builder {
  const xs = o?.xs ?? [0], zs = o?.zs ?? [0];
  const T = new Tris(), B = new Tris();
  const bh = Math.min(h * 0.2, o?.base ?? w * 0.9);
  const ownBase = o?.baseColor !== undefined && bh > 0;
  xs.forEach((x, i) =>
    zs.forEach((z, j) => {
      if (o?.only === 'perimeter' && i > 0 && i < xs.length - 1 && j > 0 && j < zs.length - 1) return;
      if (ownBase) {
        tbox(B, IDENT, x - w * 0.72, x + w * 0.72, 0, bh, z - w * 0.72, z + w * 0.72, true, false);
        post(T, x, z, w, bh, h - bh, { ...o, base: 0 });
      } else post(T, x, z, w, 0, h, { ...o, base: bh });
    }),
  );
  place(this, o, () => {
    put(this, B, o?.baseColor ?? color, o);
    put(this, T, color, o);
  });
  return this;
}

// ------------------------------------------------------------------ domes

/** The dome's section, foot to crown, as [radius, height] with a dome radius of 1. */
function domeSection(profile: DomeProfile, rise: number, swell: number, rows: number): V2[] {
  const pr: V2[] = [];
  if (profile === 'bulb') {
    // out from the neck to the widest point, then over a full shoulder and up into the point
    const R = 1 + swell;
    const yb = rise * (0.2 + 0.32 * Math.min(0.4, swell));
    const lower = Math.max(2, Math.round(rows * 0.3));
    for (let i = 0; i <= lower; i++) {
      const t = (i / lower) * (Math.PI / 2);
      pr.push([1 + swell * Math.sin(t), yb * (1 - Math.cos(t))]);
    }
    // cubic: upright at the widest point, slightly hollow just below the tip
    const c1: V2 = [R, yb + (rise - yb) * 0.66], c2: V2 = [R * 0.36, yb + (rise - yb) * 0.8];
    const up = rows - lower;
    for (let i = 1; i <= up; i++) {
      const t = 1 - Math.pow(1 - i / up, 1.15), s = 1 - t;
      pr.push([s * s * s * R + 3 * s * s * t * c1[0] + 3 * s * t * t * c2[0], s * s * s * yb + 3 * s * s * t * c1[1] + 3 * s * t * t * c2[1] + t * t * t * rise]);
    }
    pr[pr.length - 1] = [0, rise];
    return pr;
  }
  if (profile === 'pointed' && rise > 1) {
    const R = (1 + rise * rise) / 2, phi = Math.atan2(rise, R - 1);
    for (let i = 0; i <= rows; i++) pr.push([1 - R + R * Math.cos((i / rows) * phi), R * Math.sin((i / rows) * phi)]);
  } else for (let i = 0; i <= rows; i++) pr.push([Math.cos((i / rows) * (Math.PI / 2)), rise * Math.sin((i / rows) * (Math.PI / 2))]);
  pr[pr.length - 1] = [0, rise];
  return pr;
}

const DOME_RISE: Record<DomeProfile, number> = { hemisphere: 1, shallow: 0.55, pointed: 1.08, bulb: 1.5 };

function domeFinialH(r: number, o?: IndoDomeOpts): number {
  const kind = o?.finial ?? 'kalash';
  if (kind === 'none') return 0;
  return o?.finialH ?? (kind === 'harmika' ? 0.9 * r : Math.max(0.28, 0.46 * r));
}

/** Height of an `indoDome` from the foot of its drum to its crown, or (with `finial` true) to the tip of the finial. Give the same options. */
export function indoDomeHeight(r: number, o?: IndoDomeOpts, finial = false): number {
  const dh = typeof o?.drum === 'number' ? o.drum : (o?.drum?.h ?? 0);
  return dh + (o?.rise ?? DOME_RISE[o?.profile ?? 'pointed']) * r + (finial ? domeFinialH(r, o) : 0);
}

/** A finial standing at y on the axis (cx, cz), `h` high, `rad` its widest radius. */
function finialT(T: Tris, kind: DomeFinial, cx: number, cz: number, y: number, h: number, rad: number, low: boolean) {
  if (kind === 'none' || kind === 'harmika') return;
  if (kind === 'crescent') {
    turn(T, low ? [[rad * 0.5, 0], [rad * 0.8, h * 0.12], [rad * 0.14, h * 0.26], [rad * 0.12, h * 0.62]] : [[rad * 0.6, 0], [rad * 0.9, h * 0.1], [rad * 0.3, h * 0.2], [rad * 0.55, h * 0.29], [rad * 0.14, h * 0.38], [rad * 0.12, h * 0.62]], low ? 5 : 8, cx, cz, y);
    // a thin crescent standing on the pole, its horns up
    const R = h * 0.2, c = y + h * 0.8, pts: V2[] = [];
    const n = low ? 6 : 9;
    for (let i = 0; i <= n; i++) {
      const a = -2.35 + (4.7 * i) / n;
      pts.push([Math.sin(a) * R, -Math.cos(a) * R]);
    }
    for (let i = n - 1; i > 0; i--) {
      const a = -2.35 + (4.7 * i) / n;
      pts.push([Math.sin(a) * R * 0.76, -Math.cos(a) * R * 0.76 + R * 0.2]);
    }
    tprism(T, (u, v, w) => [cx + u, c + v, cz + w], pts, -h * 0.018, h * 0.018);
    return;
  }
  const pr = kind === 'kalash' ? (low ? KALASH_LOW : KALASH) : low ? LOTUS_LOW : LOTUS_SPIKE;
  turn(T, scaled(pr, rad, h), low ? 5 : 10, cx, cz, y);
}

/** A collar of petals lying on a turned surface given by `sec` (crown last), from radius `r1` up to the crown. */
function lotusCollar(T: Tris, sec: V2[], r: number, cx: number, cz: number, y: number, r1: number, petals: number, lift: number) {
  // the height of the surface at a radius, read down from the crown
  const at = (rr: number): number => {
    for (let i = sec.length - 1; i > 0; i--) if (sec[i - 1][0] >= rr) {
      const [a0, h0] = sec[i - 1], [a1, h1] = sec[i];
      return h0 + ((h1 - h0) * (a0 - rr)) / Math.max(1e-9, a0 - a1);
    }
    return sec[0][1];
  };
  const top = sec[sec.length - 1][1];
  const n = petals * 2;
  const p = (k: number, rr: number, up: number): V => {
    const a = (k / n) * TAU;
    return [cx + Math.sin(a) * rr * r, y + (Math.min(top, at(rr)) + up) * r, cz + Math.cos(a) * rr * r];
  };
  for (let k = 0; k < n; k++) {
    const rA = k % 2 ? r1 * 0.78 : r1, rB = k % 2 ? r1 : r1 * 0.78;
    // the petal's face, plump in the middle, and its thin lower edge
    T.quad(p(k, rA, lift * 0.8), p(k + 1, rB, lift * 0.8), p(k + 1, r1 * 0.45, lift * 1.7), p(k, r1 * 0.45, lift * 1.7));
    T.tri(p(k, r1 * 0.45, lift * 1.7), p(k + 1, r1 * 0.45, lift * 1.7), [cx, y + (top + lift * 1.2) * r, cz]);
    T.quad(p(k, rA, -0.01), p(k + 1, rB, -0.01), p(k + 1, rB, lift * 0.8), p(k, rA, lift * 0.8));
  }
}

function indoDome(this: Builder, r: number, color: number, o?: IndoDomeOpts): Builder {
  const profile = o?.profile ?? 'pointed';
  const rise = o?.rise ?? DOME_RISE[profile];
  const swell = o?.swell ?? 0.14;
  const low = r < 0.9;
  const segs0 = o?.segs ?? (low ? 8 : r < 2 ? 16 : r < 4 ? 24 : 32);
  const rows = o?.rows ?? (low ? (profile === 'bulb' ? 6 : 4) : r < 2 ? 9 : 14);
  const ribs = o?.ribs ?? 0;
  const segs = ribs ? ribs * (low ? 2 : 4) : segs0;
  const depth = ribs ? Math.min(0.09, 1.1 / ribs) : 0;
  const mod = ribs ? (low ? (k: number) => (k % 2 ? 1 : 1 - depth) : (k: number) => 1 - depth * [1, 0.18, 0, 0.18][k % 4]) : undefined;
  const drum = typeof o?.drum === 'number' ? { h: o.drum } : o?.drum;
  const kind = o?.finial ?? 'kalash';
  const sec = domeSection(profile, rise, swell, rows);
  const y = drum?.h ?? 0;
  const fh = domeFinialH(r, o);
  place(this, o, () => {
    const D = new Tris(), S = new Tris(), F = new Tris(), L = new Tris(), M = new Tris();
    if (drum) {
      const sides = drum.sides || segs0;
      // a round drum just wider than the dome; an eight-sided one across the flats
      const dr = drum.r ?? r * 1.05;
      const R = drum.sides ? dr / Math.cos(Math.PI / sides) : dr;
      const lip = Math.min(drum.h * 0.14, r * 0.07);
      turn(D, [[R, 0], [R, drum.h - lip], [R * 1.05, drum.h - lip], [R * 1.05, drum.h], [r * 0.9, drum.h]], sides);
      if (o?.band !== undefined) {
        const b0 = drum.h * 0.34, b1 = drum.h * 0.76, k1 = 1.012;
        for (const [bag, odd] of [[S, 0], [M, 1]] as const) {
          const n = sides < 12 ? sides * 4 : sides;
          for (let k = 0; k < n; k++) {
            if (o.band2 !== undefined ? k % 2 !== odd : odd) continue;
            // on an eight-sided drum the panels lie along the flats
            const q0 = (j: number, yy: number): V => {
              const side = Math.floor((j * sides) / n + 1e-9), t = (j * sides) / n - side;
              const c = (m: number): V2 => [Math.sin(((m + 0.5) / sides) * TAU) * R * k1, Math.cos(((m + 0.5) / sides) * TAU) * R * k1];
              const A = c(side), B = c(side + 1);
              return [A[0] + (B[0] - A[0]) * t, yy, A[1] + (B[1] - A[1]) * t];
            };
            bag.quad(q0(k, b0), q0(k + 1, b0), q0(k + 1, b1), q0(k, b1));
          }
        }
      }
    } else if (o?.band !== undefined) turn(S, [[r * 1.02, 0], [r * 1.02, r * 0.16], [r * 0.95, r * 0.16]], segs0);
    const body = new Tris();
    turn(body, scaled(sec, r, r), segs, 0, 0, y, mod);
    put(this, D, drum?.color ?? color, o);
    put(this, S, o?.band ?? color, o);
    put(this, M, o?.band2 ?? color, o);
    put(this, body, color, o);
    const lotus = colorOf(o?.lotus ?? (profile === 'bulb'), tint(color, 0.03));
    if (lotus !== undefined && kind !== 'harmika') {
      if (low) turn(L, [[r * 0.4, (rise - 0.1) * r], [r * 0.34, (rise + 0.03) * r], [0, (rise + 0.08) * r]], 8, 0, 0, y);
      else lotusCollar(L, sec, r, 0, 0, y, profile === 'bulb' ? 0.44 : 0.36, r < 2 ? 10 : 16, 0.025);
      put(this, L, lotus, o);
    }
    if (kind === 'harmika') {
      // the square railed box on the levelled crown, with the mast and its parasols
      const s = r * 0.27, bh = s * 0.95;
      const yb = y + rise * r * Math.sqrt(Math.max(0, 1 - Math.pow((s * 1.25) / r, 2)));
      const f = frame([0, yb, 0], 0);
      const core = new Tris();
      tbox(core, f, -s * 0.72, s * 0.72, -r * 0.06, bh * 0.9, -s * 0.72, s * 0.72, true, false);
      put(this, core, tint(o?.finialColor ?? color, -0.1), o);
      for (let k = 0; k < 4; k++) {
        const g = frame([0, yb, 0], (k * Math.PI) / 2);
        const n = low ? 3 : 5;
        for (let i = 0; i < n; i++) {
          const x = -s + (2 * s * i) / (n - 1);
          tbox(F, g, x - s * 0.09, x + s * 0.09, -r * 0.06, bh, s * 0.86, s * 1.02, false, false);
        }
        for (const v of low ? [0.45] : [0.22, 0.5]) tbox(F, g, -s, s, bh * v, bh * (v + 0.15), s * 0.86, s * 0.97, false, true);
      }
      tbox(F, f, -s * 1.12, s * 1.12, bh * 0.86, bh, -s * 1.12, s * 1.12, true, true);
      const mast = fh - bh - (yb - y - rise * r) , n = o?.parasols ?? 3;
      const m = Math.max(r * 0.2, mast);
      turn(F, [[r * 0.03, 0], [r * 0.022, m]], 6, 0, 0, yb + bh);
      for (let i = 0; i < n; i++) {
        const yy = yb + bh + m * (n === 1 ? 0.86 : 0.34 + (0.6 * i) / (n - 1));
        const rr = r * (n === 1 ? 0.3 : 0.29 - (0.16 * i) / (n - 1));
        turn(F, [[rr, 0], [rr * 1.02, r * 0.02], [rr * 0.3, r * 0.06], [0, r * 0.07]], low ? 8 : 14, 0, 0, yy);
        turn(F, [[0, 0], [rr, 0]], low ? 8 : 14, 0, 0, yy);
      }
      put(this, F, o?.finialColor ?? tint(color, 0.03), o);
    } else if (kind !== 'none') {
      finialT(F, kind, 0, 0, y + (rise + (lotus !== undefined ? 0.02 : -0.02)) * r, fh, fh * (kind === 'kalash' ? 0.21 : 0.17), low);
      put(this, F, o?.finialColor ?? P.kalashGold, { ...o, jitter: false });
    }
  });
  return this;
}

// ------------------------------------------------------------------ temple towers

/** The ribbed cushion stone on a spire: `r` its radius, `h` its height, standing at y. */
function amalakaT(T: Tris, x: number, z: number, y: number, r: number, h: number, ribs: number) {
  const mod = (k: number) => (k % 2 ? 0.9 : 1);
  turn(T, ribs < 10 ? [[r * 0.62, 0], [r, h * 0.38], [r * 0.9, h * 0.74], [r * 0.5, h], [0, h]] : [[r * 0.6, 0], [r * 0.9, h * 0.16], [r, h * 0.42], [r * 0.95, h * 0.68], [r * 0.74, h * 0.9], [r * 0.5, h], [0, h]], ribs * 2, x, z, y, mod);
}

interface Spire {
  w: number;
  h: number;
  ratha: 1 | 2;
  storeys: number;
  top: number;
  curve: number;
  smooth: boolean;
}

/** Half-width of a latina spire at height fraction v, as a fraction of its foot. */
const spireW = (S: Spire, v: number) => 1 - (1 - S.top) * (0.12 * v + 0.88 * Math.pow(v, S.curve));

/** The bands across one face: from, to (fractions of the half-width) and how far they stand out. */
function rathaBands(ratha: 1 | 2): { u0: number; u1: number; n: number }[] {
  return ratha === 1
    ? [{ u0: -1, u1: -0.46, n: 1 }, { u0: 0.46, u1: 1, n: 1 }, { u0: -0.46, u1: 0.46, n: 1.12 }]
    : [{ u0: -1, u1: -0.62, n: 1 }, { u0: 0.62, u1: 1, n: 1 }, { u0: -0.62, u1: -0.3, n: 1.08 }, { u0: 0.3, u1: 0.62, n: 1.08 }, { u0: -0.3, u1: 0.3, n: 1.17 }];
}

/** The body of a latina spire on (x, z), foot at y. The corner bands go in `T`, the middle ones in `M`. */
function spireT(T: Tris, M: Tris, S: Spire, x: number, z: number, y: number, faces: number[] = [0, 1, 2, 3], discs?: Tris) {
  const hw = S.w / 2;
  const bands = rathaBands(S.ratha);
  const last = bands.length - 1;
  /** Rows of a band as [height fraction, scale]: storeys with a drawn-in joint between them. */
  const storeyRows: [number, number][] = [];
  if (S.smooth) for (let i = 0; i <= 12; i++) storeyRows.push([i / 12, 1]);
  else
    for (let j = 0; j < S.storeys; j++) {
      const v0 = j / S.storeys, dv = 1 / S.storeys;
      storeyRows.push([v0, 1.0], [v0 + dv * 0.74, 1.0], [v0 + dv * 0.8, 0.945], [v0 + dv, 0.945]);
    }
  const plain: [number, number][] = Array.from({ length: 11 }, (_, i) => [i / 10, 1]);
  for (const k of faces) {
    const f = frame([x, y, z], (k * Math.PI) / 2);
    bands.forEach((bd, bi) => {
      const mid = bi === last;
      const bag = mid ? M : T;
      const rows = mid ? plain : storeyRows;
      const pt = (i: number, u: number, n: number): V => {
        const [v, s] = rows[i];
        const c = hw * spireW(S, v);
        // the joint draws the face in, and at the corner the face beside it too
        const uu = Math.abs(u) === 1 ? u * s : u;
        return f(uu * c, v * S.h, n * c * (n > 0.9 ? s : 1));
      };
      for (let i = 0; i + 1 < rows.length; i++) {
        bag.quad(pt(i, bd.u0, bd.n), pt(i, bd.u1, bd.n), pt(i + 1, bd.u1, bd.n), pt(i + 1, bd.u0, bd.n));
        // returns where the band stands out from its neighbour
        if (Math.abs(bd.u0) !== 1 && (mid || bd.u0 < 0)) bag.quad(pt(i, bd.u0, bd.n), pt(i + 1, bd.u0, bd.n), pt(i + 1, bd.u0, 0.89), pt(i, bd.u0, 0.89));
        if (Math.abs(bd.u1) !== 1 && (mid || bd.u1 > 0)) bag.quad(pt(i, bd.u1, bd.n), pt(i + 1, bd.u1, bd.n), pt(i + 1, bd.u1, 0.89), pt(i, bd.u1, 0.89));
      }
      // close the head of the band at the shoulder
      const e = rows.length - 1;
      bag.quad(pt(e, bd.u0, bd.n), pt(e, bd.u1, bd.n), f(bd.u1 * hw * S.top * 0.4, S.h, 0), f(bd.u0 * hw * S.top * 0.4, S.h, 0));
    });
  }
  // little ribbed discs at the corners of every third storey
  if (discs && !S.smooth) {
    for (let j = 2; j < S.storeys; j += 3) {
      const v = (j + 0.86) / S.storeys, c = hw * spireW(S, v), r = hw * 0.17 * spireW(S, v) + hw * 0.03;
      for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) turn(discs, [[r * 0.7, 0], [r, r * 0.22], [r, r * 0.4], [r * 0.6, r * 0.6], [0, r * 0.6]], 8, x + sx * (c - r * 0.72), z + sz * (c - r * 0.72), y + v * S.h - r * 0.3);
    }
  }
}

function phamsana(b: Builder, w: number, d: number, h: number, color: number, o?: ShikharaOpts) {
  const T = new Tris(), F = new Tris();
  const n = o?.storeys ?? Math.max(3, Math.round(h / 0.42));
  const crownH = h * 0.34, body = h - crownH;
  const m = Math.min(w, d);
  // each slab: an upright edge under a sloping top, with a recess beneath it
  const dh = body / n;
  const cut = (m / 2) * 0.8;
  const f = IDENT;
  const box = (hx: number, hz: number, y0: number, hx1: number, hz1: number, y1: number) => {
    const p = (sx: number, sz: number, t: 0 | 1): V => f(sx * (t ? hx1 : hx), t ? y1 : y0, sz * (t ? hz1 : hz));
    const c: [number, number][] = [[-1, 1], [1, 1], [1, -1], [-1, -1]];
    for (let i = 0; i < 4; i++) {
      const [ax, az] = c[i], [bx, bz] = c[(i + 1) % 4];
      T.quad(p(ax, az, 0), p(bx, bz, 0), p(bx, bz, 1), p(ax, az, 1));
    }
  };
  for (let i = 0; i < n; i++) {
    const s0 = (cut * i) / n, s1 = (cut * (i + 1)) / n, y = i * dh;
    const out = i === 0 ? m * 0.05 : 0;
    const hx = w / 2 - s0 + out, hz = d / 2 - s0 + out;
    const ix = w / 2 - s1, iz = d / 2 - s1;
    if (i === 0) box(w / 2 - 0.02, d / 2 - 0.02, y, hx, hz, y);
    box(hx, hz, y, hx, hz, y + dh * 0.26);
    box(hx, hz, y + dh * 0.26, ix - m * 0.012, iz - m * 0.012, y + dh * 0.72);
    box(ix - m * 0.012, iz - m * 0.012, y + dh * 0.72, ix - m * 0.012, iz - m * 0.012, y + dh);
    // the underside of the next slab's lip
    if (i + 1 < n) box(ix - m * 0.012, iz - m * 0.012, y + dh, ix, iz, y + dh);
  }
  const tx = w / 2 - cut, tz = d / 2 - cut;
  T.quad([-tx, body, tz], [tx, body, tz], [tx, body, -tz], [-tx, body, -tz]);
  const r = Math.min(tx, tz);
  if ((o?.crown ?? 'bell') === 'bell') {
    // the bell (ghanta): a neck, a ribbed bell and a small cushion
    turn(T, [[r * 0.8, 0], [r * 0.8, crownH * 0.12], [r * 1.25, crownH * 0.16], [r * 1.2, crownH * 0.28], [r * 0.85, crownH * 0.42], [r * 0.4, crownH * 0.52], [0, crownH * 0.52]], 16, 0, 0, body, (k) => (k % 2 ? 0.93 : 1));
    turn(F, scaled(KALASH_LOW, r * 0.62, crownH * 0.52), 8, 0, 0, body + crownH * 0.48);
  } else turn(F, scaled(KALASH, r * 0.95, crownH), 8, 0, 0, body);
  put(b, T, color, o);
  put(b, F, o?.finialColor ?? tint(color, 0.03), o);
}

function shikhara(this: Builder, w: number, h: number, color: number, o?: ShikharaOpts): Builder {
  place(this, o, () => {
    if (o?.form === 'phamsana') {
      phamsana(this, w, o.d ?? w, h, color, o);
      return;
    }
    const smooth = o?.smooth ?? false;
    const top = o?.top ?? 0.46;
    const ratha = o?.ratha ?? 1;
    const T = new Tris(), M = new Tris(), A = new Tris(), F = new Tris(), W = new Tris();
    const wall = typeof o?.wall === 'number' ? { h: o.wall } : o?.wall;
    const y = wall?.h ?? 0;
    const crown = (hw: number, n: number, x: number, z: number, y0: number, fin: Tris) => {
      // shoulder slab, neck, ribbed cushion, its cap and the pot; returns nothing, all scaled by hw
      turn(A, [[hw * 0.7, 0], [hw * 0.62, hw * 0.24]], n < 10 ? 8 : 14, x, z, y0);
      amalakaT(A, x, z, y0 + hw * 0.2, hw * 1.02, hw * 0.6, n);
      turn(A, [[hw * 0.62, 0], [hw * 0.36, hw * 0.16], [0, hw * 0.18]], n < 10 ? 8 : 14, x, z, y0 + hw * 0.76);
      turn(fin, scaled(n < 10 ? KALASH_LOW : KALASH, hw * 0.4, hw * 1.15), n < 10 ? 6 : 10, x, z, y0 + hw * 0.88);
    };
    const hwTop = (w / 2) * top;
    const body = h - hwTop * 2.03;
    const S: Spire = { w, h: body, ratha, storeys: o?.storeys ?? Math.max(5, Math.min(12, Math.round(body / 0.75))), top, curve: o?.curve ?? 2.3, smooth };
    spireT(T, M, S, 0, 0, y, [0, 1, 2, 3], A);
    crown(hwTop, w < 1.6 ? 8 : 18, 0, 0, y + body, F);
    // the leaning half-spires (urushringa)
    const sub = (x: number, z: number, sw: number, sh: number) => {
      const st = 0.44;
      const S2: Spire = { ...S, w: sw, h: sh - (sw / 2) * st * 2.03, ratha: 1, top: st, storeys: Math.max(4, Math.round(S.storeys * 0.6)) };
      spireT(T, M, S2, x, z, y);
      crown((sw / 2) * st, 8, x, z, y + S2.h, F);
    };
    if (o?.shekhari) {
      const e = w * 0.43;
      for (let k = 0; k < 4; k++) sub(Math.round(Math.sin((k * Math.PI) / 2)) * e, Math.round(Math.cos((k * Math.PI) / 2)) * e, w * 0.52, h * 0.64);
      if (o.shekhari === 2) for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) sub(sx * w * 0.41, sz * w * 0.41, w * 0.32, h * 0.4);
    }
    const mid = smooth ? tint(color, 0.02) : tint(color, 0.035);
    put(this, T, color, o);
    put(this, M, mid, o);
    put(this, A, o?.amalaka ?? color, o);
    put(this, F, o?.finialColor ?? tint(color, 0.03), o);
    const af = colorOf(o?.antefix, mid);
    if (af !== undefined) {
      // the arched gable over the porch, its two shoulders stepping down
      const G = new Tris(), k = w * 0.32, g = h * 0.3;
      const zf = (w / 2) * 1.2 + 0.05;
      const out: V2[] = [[-k, 0], [k, 0], [k, g * 0.16], [k * 0.86, g * 0.2], [k * 0.95, g * 0.36], [k * 0.74, g * 0.62], [k * 0.4, g * 0.78], [k * 0.14, g * 0.86], [0, g], [-k * 0.14, g * 0.86], [-k * 0.4, g * 0.78], [-k * 0.74, g * 0.62], [-k * 0.95, g * 0.36], [-k * 0.86, g * 0.2], [-k, g * 0.16]];
      tprism(G, (u, v, ww) => [u, y + v, ww], out, w * 0.2, zf);
      put(this, G, af, o);
      const N = new Tris();
      const ring = (rr: number, i: number, z: number): V => [Math.sin(((i + 0.5) / 12) * TAU) * rr, y + g * 0.43 + Math.cos(((i + 0.5) / 12) * TAU) * rr, z];
      for (let i = 0; i < 12; i++) {
        N.quad(ring(g * 0.24, i, zf + 0.06), ring(g * 0.24, i + 1, zf + 0.06), ring(g * 0.17, i + 1, zf + 0.06), ring(g * 0.17, i, zf + 0.06));
        N.quad(ring(g * 0.24, i, zf + 0.06), ring(g * 0.24, i + 1, zf + 0.06), ring(g * 0.24, i + 1, zf), ring(g * 0.24, i, zf));
      }
      put(this, N, tint(af, -0.06), o);
    }
    if (wall) {
      // the sanctum walls on the same plan, with a moulded foot and a cornice
      const wc = wall.color ?? color, hw = w / 2;
      const course = (y0: number, y1: number, out: number) => {
        for (let k = 0; k < 4; k++) {
          const f = frame([0, 0, 0], (k * Math.PI) / 2);
          for (const bd of rathaBands(ratha)) {
            const u0 = bd.u0 === -1 ? -hw - out : bd.u0 * hw - out * Math.sign(-bd.u0) * (bd.u0 < 0 && bd.u1 > 0 ? 1 : 0);
            const u1 = bd.u1 === 1 ? hw + out : bd.u1 * hw + (bd.u0 < 0 && bd.u1 > 0 ? out : 0);
            tbox(W, f, u0, u1, y0, y1, hw * 0.4, bd.n * hw + out, false, true);
          }
          // the half-spires stand on projections of the wall
          if (o?.shekhari) tbox(W, f, -w * 0.262 - out, w * 0.262 + out, y0, y1, hw * 0.8, w * 0.7 + out, false, true);
        }
      };
      const ph = wall.plinth === false ? 0 : Math.min(wall.h * 0.24, w * 0.22);
      if (ph) {
        course(0, ph * 0.3, w * 0.075);
        course(ph * 0.3, ph * 0.5, w * 0.05);
        course(ph * 0.5, ph * 0.78, w * 0.025);
        course(ph * 0.78, ph, w * 0.05);
      }
      course(ph, wall.h, 0);
      if (!smooth) course(wall.h * 0.6, wall.h * 0.65, w * 0.018);
      course(wall.h - w * 0.075, wall.h - w * 0.035, w * 0.045);
      course(wall.h - w * 0.035, wall.h, w * 0.025);
      put(this, W, wc, o);
    }
  });
  return this;
}

// ------------------------------------------------------------------ arches

function arcadeOf(b: Builder, len: number, h: number, n: number, open: number, pw: number, color: number, o: ArcadeOpts) {
  const t = o.t ?? 0.4;
  const openH = Math.min(h - 0.05, o.openH ?? h * 0.82);
  const sill = Math.min(openH * 0.7, o.sill ?? 0);
  const A = archOver(open, openH - sill, o);
  const pitch = open + pw;
  const xs = Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * pitch);
  const piers = o.piers ?? 'plain';
  const T = new Tris(), C = new Tris();
  const id = FLAT(IDENT);
  const L = len / 2;
  if (piers === 'plain') {
    tprism(T, id, notched(-L, L, sill, h, { ...A, ys: sill + A.ys }, xs), -t / 2, t / 2);
    if (sill > 0) tbox(T, IDENT, -L, L, 0, sill, -t / 2, t / 2, true, false);
  } else {
    // the wall starts at the springing and stands on columns
    tprism(T, id, notched(-L, L, A.ys, h, A, xs), -t / 2, t / 2);
    const px = Array.from({ length: n + 1 }, (_, i) => (i - n / 2) * pitch);
    for (const x of px) {
      const two = piers === 'coupled' || piers === 'coupled-baluster';
      const w = Math.min(t * 0.72, two ? pw * 0.4 : pw * 0.72);
      for (const e of two ? [-1, 1] : [0]) {
        const cx = x + e * pw * 0.26;
        if (piers === 'round') turn(C, [[w * 0.66, 0], [w * 0.66, A.ys * 0.05], [w * 0.5, A.ys * 0.06], [w * 0.42, A.ys * 0.92], [w * 0.66, A.ys * 0.96], [w * 0.66, A.ys]], 10, cx, 0);
        else if (piers.endsWith('baluster')) post(C, cx, 0, w, 0, A.ys, { section: 'baluster', arms: 'none', base: w * 0.6, low: n > 7 });
        else post(C, cx, 0, w, 0, A.ys, { arms: two ? 'z' : 'cross', reach: two ? t * 0.5 : Math.min(open * 0.2, w * 1.4) + pw * 0.2, capH: Math.min(A.ys * 0.12, w), base: w * 0.7, low: n > 7 });
      }
      // the impost block the arches spring from
      tbox(C, IDENT, x - pw / 2 - 0.02, x + pw / 2 + 0.02, A.ys - 0.07, A.ys + 0.02, -t / 2 - 0.02, t / 2 + 0.02, true, true);
    }
  }
  put(b, T, color, o);
  put(b, C, o.pierColor ?? color, o);
  for (const [col, z] of [[o.blind, -t * 0.12], [o.back, -t / 2 + 0.015]] as const) {
    if (col === undefined) continue;
    const S = new Tris();
    for (const x of xs) tflat(S, id, openingOutline(A, x, sill), z);
    put(b, S, col, o);
  }
  const y0 = piers === 'plain' ? sill : A.ys;
  const dress = { frame: o.frame, spandrel: o.spandrel, surround: o.surround, boss: o.boss, ...q(o) };
  if (o.frame || o.spandrel !== undefined || o.surround !== undefined || o.boss !== undefined) {
    const side = n > 1 ? pw / 2 - 0.005 : Math.min(pw, open * 0.24);
    const top = Math.min(h - 0.03, sill + A.ys + A.rise + Math.max(0.12, Math.min(side, (h - openH) * 0.6)));
    const A2 = piers === 'plain' ? A : { ...A, ys: 0 };
    for (const s of o.both ? [1, -1] : [1]) {
      const f = frame([0, 0, (s * t) / 2], s > 0 ? 0 : Math.PI);
      for (const x of xs) dressArch(b, A2, f, x, y0, top, side, color, dress);
    }
  }
}

function archway(this: Builder, w: number, h: number, color: number, o?: ArchwayOpts): Builder {
  const open = Math.min(w - 0.04, o?.open ?? w * 0.62);
  place(this, o, () => arcadeOf(this, w, h, 1, open, (w - open) / 2, color, { ...o, piers: 'plain' }));
  return this;
}

function arcade(this: Builder, len: number, h: number, n: number, color: number, o?: ArcadeOpts): Builder {
  const N = Math.max(1, Math.round(n));
  const two = o?.piers === 'coupled' || o?.piers === 'coupled-baluster';
  let pw = o?.pier ?? ((o?.piers ?? 'plain') === 'plain' ? (len / N) * 0.24 : two ? 0.56 : 0.34);
  if (o?.open !== undefined) pw = o.pier ?? Math.max(0.05, (len - N * o.open) / (N + 1));
  const open = o?.open ?? (len - (N + 1) * pw) / N;
  place(this, o, () => arcadeOf(this, len, h, N, open, pw, color, o ?? {}));
  return this;
}

// ------------------------------------------------------------------ pishtaq

function pishtaq(this: Builder, w: number, h: number, d: number, color: number, o?: PishtaqOpts): Builder {
  const open = o?.open ?? w * 0.6, openH = o?.openH ?? h * 0.8;
  const A = archOver(open, openH, o);
  const zf = d / 2;
  const rec = Math.min(d * 0.94, o?.recess ?? Math.min(d * 0.75, open * 0.5));
  const zb = zf - rec;
  const inside = o?.inside ?? tint(color, 0.03);
  const niche = (o?.recessForm ?? 'niche') === 'niche';
  place(this, o, () => {
    const T = new Tris();
    const id = FLAT(IDENT);
    const door = o?.door === false ? null : (o?.door ?? {});
    const dw = door?.w ?? open * 0.42, dh = door?.h ?? Math.min(openH * 0.5, dw * 2);
    const D = archOver(dw, dh, { shape: door?.shape ?? (A.shape === 'cusped' ? 'cusped' : A.shape) });
    // the front part with the great arch cut through it, and the solid behind (pierced if a gate)
    // with a niche only the front plate has the arch's own outline: the hollow behind it is a little wider
    const plate = niche ? Math.min(rec * 0.35, Math.max(0.12, w * 0.035)) : rec;
    const wide = niche ? { ...A, a: A.a * 1.05, curve: archCurve('four-centred', A.a * 1.05, A.rise * 1.1, 12) } : A;
    tprism(T, id, notched(-w / 2, w / 2, 0, h, A, [0]), zf - plate, zf);
    if (niche) tprism(T, id, notched(-w / 2, w / 2, 0, h, { ...wide, a: wide.a * 1.01, curve: archCurve('four-centred', wide.a * 1.01, A.rise * 1.12, 12) }, [0]), zb, zf - plate);
    if (d - rec > 0.02) {
      if (door?.through) tprism(T, id, notched(-w / 2, w / 2, 0, h, D, [0]), -d / 2, zb);
      else tbox(T, IDENT, -w / 2, w / 2, 0, h, -d / 2, zb, true, false);
    }
    put(this, T, color, o);
    const N = new Tris();
    const zi = zb + 0.012;
    if (niche) {
      // a half-octagon that closes over in a half-dome, following a smooth arch just outside the opening
      const env = archCurve('four-centred', wide.a, A.rise * 1.1, 14).slice(0, 15);
      const z0 = zf - plate + 0.02, deep = z0 - zb - 0.014;
      const plan: V2[] = [[-1, 0], [-0.84, 0.62], [-0.52, 1], [0.52, 1], [0.84, 0.62], [1, 0]];
      const at = (i: number, k: number): V => {
        const [x, y] = env[i];
        const c = Math.max(0, -x / wide.a);
        return [plan[k][0] * -x, A.ys + y, z0 - deep * plan[k][1] * Math.pow(c, 0.85)];
      };
      const rows = env.length;
      for (let k = 0; k + 1 < plan.length; k++) {
        const a0 = at(0, k), b0 = at(0, k + 1);
        if (k !== 2) N.quad([a0[0], 0, a0[2]], [b0[0], 0, b0[2]], b0, a0);
        for (let i = 0; i + 1 < rows; i++) {
          if (i + 1 === rows - 1) N.tri(at(i, k), at(i, k + 1), at(i + 1, k));
          else N.quad(at(i, k), at(i, k + 1), at(i + 1, k + 1), at(i + 1, k));
        }
      }
      // the back wall under the vault, with room left for the doorway
      const X = wide.a * 0.525;
      if (door) tflat(N, id, notched(-X, X, 0, A.ys, { ...D, a: Math.min(D.a, X * 0.92) }, [0]), zi);
      else tflat(N, id, [[-X, 0], [X, 0], [X, A.ys], [-X, A.ys]], zi);
      // a moulding at the springing
      for (let k = 0; k + 1 < plan.length; k++) {
        const a = at(0, k), c = at(0, k + 1);
        const g = 0.94;
        N.quad([a[0], A.ys - 0.06, a[2]], [c[0], A.ys - 0.06, c[2]], [c[0] * g, A.ys, z0 + (c[2] - z0) * g], [a[0] * g, A.ys, z0 + (a[2] - z0) * g]);
        N.quad([a[0], A.ys + 0.06, a[2]], [c[0], A.ys + 0.06, c[2]], [c[0] * g, A.ys, z0 + (c[2] - z0) * g], [a[0] * g, A.ys, z0 + (a[2] - z0) * g]);
      }
    } else if (!door?.through) tflat(N, id, openingOutline(A, 0, 0), zi);
    put(this, N, inside, o);
    if (door && !door.through) {
      const L = new Tris();
      tflat(L, id, openingOutline(D, 0, 0), zi + 0.01);
      put(this, L, door.color ?? P.oakDark, o);
    }
    if (door) dressArch(this, D, frame([0, 0, zi], 0), 0, 0, dh + dw * 0.16, dw * 0.16, inside, { frame: true, ...q(o) });
    const win = o?.window ?? P.windowDark;
    if (win !== false && A.ys > dh + dw * 0.9) {
      const ww = dw * 0.62, wh = Math.min(dw * 0.8, (A.ys - dh) * 0.6), y0 = dh + (A.ys - dh - wh) * 0.6;
      const WA = archOver(ww, wh, { shape: D.shape });
      const L = new Tris();
      tflat(L, id, openingOutline(WA, 0, y0), zi + 0.01);
      put(this, L, win, o);
      dressArch(this, WA, frame([0, 0, zi], 0), 0, y0, y0 + wh + ww * 0.14, ww * 0.14, inside, { frame: true, ...q(o) });
    }
    // the face: band, frame round the arch, spandrels
    const room = w / 2 - A.a;
    const bw = o?.band !== undefined ? room * 0.42 : 0;
    const topRoom = h - openH;
    const f = frame([0, 0, zf], 0);
    if (o?.band !== undefined) {
      const B = new Tris(), K = new Tris();
      const x0 = w / 2 - room * 0.2 - bw, x1 = w / 2 - room * 0.2;
      const yt = h - topRoom * 0.24, tb = Math.min(bw, topRoom * 0.4);
      for (const s of [1, -1]) tbox(B, f, s > 0 ? x0 : -x1, s > 0 ? x1 : -x0, h * 0.06, yt, 0, 0.035, false, true);
      tbox(B, f, -x0, x0, yt - tb, yt, 0, 0.035, false, true);
      if (o.bandMarks !== undefined) {
        const rnd = mulberry32(this.seed * 31 + Math.round(w * 100));
        const mark = (u: number, along: boolean, s: number) => {
          // strokes of uneven length and thickness: the look of a written band, with nothing written in it
          const l = 0.03 + rnd() * 0.1, c = (rnd() - 0.5) * 0.6, m = 0.08 + rnd() * rnd() * 0.32;
          if (along) {
            const y = yt - tb / 2 + c * tb * 0.6;
            K.quad(f(u - l * 0.5, y - tb * m, 0.045), f(u + l * 0.5, y - tb * m, 0.045), f(u + l * 0.5, y + tb * m, 0.045), f(u - l * 0.5, y + tb * m, 0.045));
          } else {
            const x = s * ((x0 + x1) / 2) + c * bw * 0.6;
            K.quad(f(x - bw * m, u - l * 0.5, 0.045), f(x + bw * m, u - l * 0.5, 0.045), f(x + bw * m, u + l * 0.5, 0.045), f(x - bw * m, u + l * 0.5, 0.045));
          }
        };
        const step = Math.max(0.13, h / 56);
        for (let y = h * 0.06 + step; y < yt - tb * 0.6; y += step) for (const s of [1, -1]) mark(y, false, s);
        for (let x = -x0 + step / 2; x < x0; x += step) mark(x, true, 1);
      }
      put(this, B, o.band, o);
      if (o.bandMarks !== undefined) put(this, K, o.bandMarks, o);
    }
    const side = room - (bw ? room * 0.2 + bw + 0.03 : room * 0.3);
    dressArch(this, A, f, 0, 0, openH + Math.min(side * 1.1, topRoom * (bw ? 0.34 : 0.6)), side, color, { frame: true, spandrel: o?.spandrel, surround: o?.surround, boss: o?.boss, ...q(o) });
    const sh = colorOf(o?.shafts, color);
    if (sh !== undefined) {
      const S = new Tris();
      const r = Math.max(0.07, w * 0.026), H = h * 1.04 + r * 2;
      for (const s of [1, -1]) {
        turn(S, [[r * 1.5, 0], [r * 1.5, h * 0.03], [r, h * 0.045], [r, H]], 8, s * (w / 2), zf);
        turn(S, [[r, 0], [r * 1.7, r * 1.0], [r * 1.0, r * 1.7], [r * 1.5, r * 2.8], [r * 1.25, r * 4], [0, r * 6]], 8, s * (w / 2), zf, H);
      }
      put(this, S, sh, o);
    }
    const kg = colorOf(o?.kangura, color);
    if (kg !== undefined) this.kangura(w, Math.max(0.35, h * 0.06), kg, { at: [0, h, 0], d, ...q(o) });
    if (o?.kiosks) {
      const n = o.kiosks, kw = Math.min((w / n) * 0.62, d * 0.8, w * 0.16);
      for (let i = 0; i < n; i++) this.chhatri(kw, kw * 1.75, color, { at: [n === 1 ? 0 : -w / 2 + kw * 0.7 + ((w - kw * 1.4) * i) / (n - 1), h, zf - kw * 0.75], domeColor: o.kioskColor, ...q(o) });
    }
  });
  return this;
}

// ------------------------------------------------------------------ chhajja

/** The sides of a box len × d, or the one side of a straight run, as frames looking outward with half-lengths and mitres. */
function runs(len: number, d: number | undefined, only: Side[] | undefined): { f: Frame; hl: number; mL: boolean; mR: boolean }[] {
  if (d === undefined) return [{ f: IDENT, hl: len / 2, mL: false, mR: false }];
  const has = (s: Side) => !only || only.includes(s);
  return SIDES.flatMap((s, i) => {
    if (!has(s)) return [];
    const along = i % 2 === 0;
    const a = (i * Math.PI) / 2, dist = (along ? d : len) / 2;
    return [{ f: frame([Math.sin(a) * dist, 0, Math.cos(a) * dist], a), hl: (along ? len : d) / 2, mL: has(SIDES[(i + 3) % 4]), mR: has(SIDES[(i + 1) % 4]) }];
  });
}

/** A carved bracket under an eave, its back to the wall: top at y, reaching z0 to `reach`, `h` tall. */
function eaveBracket(T: Tris, f: Frame, x: number, top: (z: number) => number, reach: number, h: number, w: number, form: 'corbel' | 'strut') {
  const pt = (u: number, v: number, ww: number) => f(x + ww, v, u);
  if (form === 'strut') {
    // an S-curved brace from low on the wall to the outer edge of the eave
    const e = reach, y0 = top(0) - h, y1 = top(e);
    const k = h * 0.16;
    tprism(T, pt, [[0, y0], [e * 0.26, y0 + (y1 - y0) * 0.1], [e * 0.5, y0 + (y1 - y0) * 0.52], [e * 0.94, y1 - k * 0.5], [e, y1], [e * 0.6, top(e * 0.6)], [e * 0.3, y0 + (y1 - y0) * 0.52], [0, y0 + k * 1.6]], -w / 2, w / 2);
  } else bracketPrism(T, pt, [[0, top(0) - h], [reach * 0.2, top(0) - h * 0.94], [reach * 0.42, top(0) - h * 0.58], [reach * 0.72, top(reach) - h * 0.3], [reach, top(reach) - h * 0.16], [reach, top(reach)], [0, top(0)]], -w / 2, w / 2);
}

function chhajja(this: Builder, len: number, depth: number, color: number, o?: ChhajjaOpts): Builder {
  const flat = o?.concrete ?? false;
  const drop = o?.drop ?? (flat ? 0 : depth * 0.38);
  const th = o?.thick ?? (flat ? 0.09 : Math.max(0.045, Math.min(0.09, depth * 0.09)));
  const bh = o?.bracketH ?? depth * 0.75, bw = o?.bracketW ?? Math.min(0.16, Math.max(0.05, depth * 0.16));
  const spacing = o?.spacing ?? (flat ? 0 : 0.9);
  const T = new Tris(), B = new Tris();
  for (const { f, hl, mL, mR } of runs(len, o?.d, o?.only)) {
    const g: Frame = f;
    const eL = mL ? depth : 0, eR = mR ? depth : 0;
    const y = (z: number) => (-drop * z) / depth;
    const p = (s: number, z: number, up: number): V => g(s < 0 ? -hl - (eL * z) / depth : hl + (eR * z) / depth, y(z) + up, z);
    T.quad(p(-1, 0, th), p(1, 0, th), p(1, depth, th), p(-1, depth, th));
    T.quad(p(-1, 0, 0), p(1, 0, 0), p(1, depth, 0), p(-1, depth, 0));
    // the front edge, with a small lip hanging below it
    const lip = flat ? 0 : th * 0.6;
    T.quad(p(-1, depth, -lip), p(1, depth, -lip), p(1, depth, th), p(-1, depth, th));
    for (const [s, m] of [[-1, mL], [1, mR]] as const) if (!m) T.quad(p(s, 0, 0), p(s, depth, 0), p(s, depth, th), p(s, 0, th));
    if (spacing <= 0 && !o?.brackets) continue;
    const reach = depth * 0.78;
    const n = Math.max(2, o?.brackets ?? Math.round((hl * 2) / spacing) + 1);
    const inset = Math.min(hl * 0.5, bw * 0.5 + 0.02);
    for (let i = 0; i < n; i++) eaveBracket(B, g, -hl + inset + ((hl * 2 - inset * 2) * i) / (n - 1), y, reach, bh, bw, o?.bracketForm ?? 'corbel');
    // a diagonal one under a corner
    if (mR) {
      const c = g(hl, 0, 0), a = g(hl + 1, 0, 1), yaw = Math.atan2(a[0] - c[0], a[2] - c[2]);
      const D = frame(c, yaw);
      eaveBracket(B, D, 0, (z) => y(z / Math.SQRT2), reach * Math.SQRT2, bh, bw, o?.bracketForm ?? 'corbel');
    }
  }
  place(this, o, () => {
    put(this, T, color, o);
    put(this, B, o?.bracketColor ?? color, o);
  });
  return this;
}

// ------------------------------------------------------------------ bangla roof

function banglaRoof(this: Builder, w: number, d: number, h: number, color: number, o?: BanglaRoofOpts): Builder {
  const four = (o?.form ?? 'chau-chala') === 'chau-chala';
  const ov = o?.overhang ?? Math.min(0.5, w * 0.12);
  const droop = o?.droop ?? w * 0.16, bow = o?.bow ?? w * 0.09;
  const th = o?.thick ?? Math.max(0.05, Math.min(0.14, w * 0.03));
  const small = w < 2.2;
  const N = o?.segs ?? (small ? 8 : w < 7 ? 10 : 14), M = small ? 4 : w < 7 ? 5 : 6;
  const X = w / 2 + ov, Z = d / 2 + ov;
  // the ridge: nearly the whole length on two slopes, pulled in on four
  const R = four ? Math.max(X - Z * 0.72, X * 0.3) : X;
  const lip = -th * 0.3;
  /** Height at v (0 eave, 1 ridge) and s along the side (−1 to 1): the slope is full, and droops to its ends. */
  const y = (v: number, s: number) => lip + droop + (h - droop) * (1.42 * v - 0.42 * v * v) - (droop * (1 - v) + bow * v) * s * s;
  const T = new Tris(), F = new Tris(), W = new Tris();
  const pt = (k: number, v: number, s: number, up = 0): V => {
    const hx = X + (R - X) * v, hz = Z * (1 - v);
    if (k === 0) return [s * hx, y(v, s) + up, hz];
    if (k === 2) return [-s * hx, y(v, s) + up, -hz];
    const e = k === 1 ? 1 : -1;
    // the ends curve only at the eave: up the slope they close on the end of the ridge
    return [e * hx, y(v, 0) - bow * v - droop * (1 - v) * s * s + up, -e * s * hz];
  };
  for (const k of four ? [0, 1, 2, 3] : [0, 2]) {
    const n = k % 2 ? Math.max(6, Math.round(N * 0.66)) : N;
    const S = (j: number) => Math.sin((((j / n) * 2 - 1) * Math.PI) / 2) * 0.35 + ((j / n) * 2 - 1) * 0.65;
    for (let j = 0; j < n; j++) {
      const a = S(j), c = S(j + 1);
      for (let i = 0; i < M; i++) {
        const v0 = i / M, v1 = (i + 1) / M;
        if (k % 2 && i === M - 1) T.tri(pt(k, v0, a), pt(k, v0, c), pt(k, 1, 0));
        else T.quad(pt(k, v0, a), pt(k, v0, c), pt(k, v1, c), pt(k, v1, a));
      }
      // the thick edge, and the underside back to the wall line
      T.quad(pt(k, 0, a), pt(k, 0, c), pt(k, 0, c, -th), pt(k, 0, a, -th));
      const vi = Math.min(0.45, (ov + 0.02) / (k % 2 ? X - R || 1 : Z));
      const inn = (s: number): V => { const q0 = pt(k, 0, s, -th); const g = pt(k, vi, s); return [g[0], q0[1] + 0.001, g[2]]; };
      T.quad(pt(k, 0, a, -th), pt(k, 0, c, -th), inn(c), inn(a));
      // the wall between the level wall top and the curved eave
      const hx = w / 2, hz = d / 2;
      const base = (s: number): V => (k === 0 ? [s * hx, 0, hz] : k === 2 ? [-s * hx, 0, -hz] : k === 1 ? [hx, 0, -s * hz] : [-hx, 0, s * hz]);
      const A = base(a), C = base(c);
      // (the wall is shorter than the eave, so at the same place along it the eave is less far round its curve)
      const m = k % 2 ? hz / Z : hx / X;
      const ta = y(0, a * m) - th * 0.4, tc = y(0, c * m) - th * 0.4;
      if (ta > 0.005 || tc > 0.005) W.quad(A, C, [C[0], Math.max(0, tc), C[2]], [A[0], Math.max(0, ta), A[2]]);
    }
  }
  if (!four) {
    // the curved gable ends: the edge of the roof and the wall under it
    for (const e of [1, -1]) {
      for (let i = 0; i < M; i++) for (const s of [1, -1]) {
        const p = (v: number, up: number, x: number): V => [e * x, y(v, 1) + up, s * Z * (1 - v)];
        const v0 = i / M, v1 = (i + 1) / M;
        T.quad(p(v0, 0, X), p(v1, 0, X), p(v1, -th, X), p(v0, -th, X));
        T.quad(p(v0, -th, X), p(v1, -th, X), p(v1, -th, w / 2 - 0.02), p(v0, -th, w / 2 - 0.02));
        const zc = (v: number) => Math.min(d / 2, Z * (1 - v));
        const g = (v: number, top: boolean): V => [e * (w / 2), top ? Math.max(0, y(v, 1) - th * 0.5) : 0, s * zc(v)];
        W.quad(g(v0, false), g(v1, false), g(v1, true), g(v0, true));
      }
    }
  }
  const nf = o?.finials ?? 3;
  const fh = Math.max(0.22, Math.min(0.9, h * 0.45));
  for (let i = 0; i < nf; i++) {
    const s = nf === 1 ? 0 : (i / (nf - 1)) * 2 - 1;
    const x = s * R * (four ? 0.94 : 0.8);
    const k = i === (nf - 1) / 2 ? 1.15 : 1;
    turn(F, scaled(small || k === 1 ? KALASH_LOW : KALASH, fh * 0.2 * k, fh * k), small || k === 1 ? 6 : 8, x, 0, y(1, x / (R || 1)) - 0.03);
  }
  place(this, o, () => {
    put(this, T, color, o);
    put(this, W, o?.wall ?? color, o);
    put(this, F, o?.finialColor ?? P.kalashGold, o);
  });
  return this;
}

// ------------------------------------------------------------------ chhatri

function chhatri(this: Builder, w: number, h: number, color: number, o?: ChhatriOpts): Builder {
  const sides = o?.sides ?? 4;
  const big = o?.detailed ?? w >= 2.4;
  const plinth = o?.plinth ?? h * 0.06;
  const pw = o?.post ?? w * (sides === 4 ? 0.1 : 0.085);
  const roof = sides === 4 ? (o?.roof ?? 'dome') : o?.roof === 'bangla' ? 'dome' : (o?.roof ?? 'dome');
  const profile = o?.profile ?? 'pointed';
  // the dome takes about two fifths of the height; the pillars what is left
  const r = (w / 2) * (sides === 4 ? 0.8 : 0.84);
  const dh = roof === 'dome' ? DOME_RISE[profile] * r : roof === 'bangla' ? w * 0.34 : w * 0.42;
  const drumH = roof === 'dome' ? r * 0.2 : 0;
  const beam = Math.max(0.08, w * 0.07);
  const roofY = h - dh - drumH; // top of the slab over the beams
  const eave = o?.eave ?? w * 0.2;
  const eaveT = Math.max(0.03, w * 0.022);
  const eaveDrop = eave * 0.42;
  const postTop = roofY - beam - eaveT;
  const cut = 1 / Math.cos(Math.PI / sides);
  const inW = w - pw * 1.7; // across the pillars' centre lines
  place(this, o, () => {
    const T = new Tris(), E = new Tris();
    const rot = sides === 4;
    turn(T, [[(w / 2) * cut, 0], [(w / 2) * cut, plinth], [0, plinth]], sides);
    const corner = (k: number): V2 => {
      const a = ((k + 0.5) / sides) * TAU, R = (inW / 2) * cut;
      return [Math.sin(a) * R, Math.cos(a) * R];
    };
    for (let k = 0; k < sides; k++) {
      const [x, z] = corner(k);
      if (big) post(T, x, z, pw, plinth, postTop - plinth, { section: rot ? 'square' : 'octagon', arms: o?.arches || !rot ? 'none' : 'cross', reach: pw * 1.7, capH: pw * 1.3 });
      else {
        turn(T, [[pw * 0.7, 0], [pw * 0.62, postTop - plinth]], 4, x, z, plinth);
      }
    }
    // the beams on the pillars, closed above by the slab
    const bO = (inW / 2 + pw * 0.62) * cut, bI = (inW / 2 - pw * 0.62) * cut;
    turn(T, [[bI, postTop], [bO, postTop], [bO, roofY]], sides);
    turn(T, [[0, postTop + beam * 0.5], [bI, postTop + beam * 0.5], [bI, postTop]], sides);
    // the sloping eave
    const e0 = bO * 0.98, e1 = (inW / 2 + pw * 0.6 + eave) * cut;
    turn(E, [[e0, roofY - eaveT], [e1, roofY - eaveT - eaveDrop], [e1, roofY - eaveDrop], [e0, roofY], [0, roofY]], sides);
    if (big) {
      const n = sides === 4 ? Math.max(3, Math.round(inW / 0.6)) : 2;
      for (let k = 0; k < sides; k++) {
        const a = (k / sides) * TAU, dist = inW / 2 + pw * 0.62;
        const f = frame([Math.sin(a) * dist, 0, Math.cos(a) * dist], a);
        const hl = (inW / 2 + pw * 0.62) * Math.tan(Math.PI / sides) * 0.96;
        for (let i = 0; i < n; i++) eaveBracket(T, f, n === 1 ? 0 : -hl + (2 * hl * i) / (n - 1), (z) => roofY - eaveT - (eaveDrop * z) / eave, eave * 0.7, beam + eave * 0.3, pw * 0.5, 'corbel');
      }
    }
    put(this, T, color, o);
    put(this, E, tint(color, 0.02), o);
    if (o?.arches) {
      // thin arched slabs between the pillars
      const span = inW * Math.tan(Math.PI / sides) - pw * 0.9;
      const ah = Math.min((postTop - plinth) * 0.5, RISE[o.arches] * span + span * 0.16);
      const A = archOver(span * 0.96, ah - span * 0.12, { shape: o.arches });
      const S = new Tris();
      for (let k = 0; k < sides; k++) {
        const a = (k / sides) * TAU;
        const f = frame([Math.sin(a) * (inW / 2), postTop - ah, Math.cos(a) * (inW / 2)], a);
        tprism(S, FLAT(f), notched(-span / 2 - pw * 0.1, span / 2 + pw * 0.1, 0, ah + 0.01, A, [0]), -pw * 0.28, pw * 0.28);
      }
      put(this, S, color, o);
    }
    const dc = o?.domeColor ?? color;
    if (roof === 'dome') this.indoDome(r, dc, { at: [0, roofY, 0], profile, swell: o?.swell, drum: { h: drumH, r: r * 1.03, color }, lotus: o?.lotus, ribs: o?.ribs, finial: o?.finial, finialColor: o?.finialColor, ...q(o) });
    else if (roof === 'bangla') this.banglaRoof(inW, inW * 0.94, dh, dc, { at: [0, roofY - 0.01, 0], overhang: eave * 0.55, droop: w * 0.14, wall: color, finialColor: o?.finialColor, ...q(o) });
    else {
      const p = new Tris();
      turn(p, [[bO * 0.9, 0], [bO * 0.8, dh * 0.2], [bO * 0.1, dh], [0, dh]], sides, 0, 0, roofY);
      put(this, p, dc, o);
      const g = new Tris();
      turn(g, scaled(KALASH_LOW, w * 0.07, w * 0.28), 6, 0, 0, h - 0.02);
      put(this, g, o?.finialColor ?? P.kalashGold, o);
    }
  });
  return this;
}

// ------------------------------------------------------------------ jharokha

function jharokha(this: Builder, w: number, h: number, color: number, o?: JharokhaOpts): Builder {
  const dp = o?.depth ?? w * 0.45;
  const bh = o?.bracketH ?? w * 0.35;
  const roof = o?.roof ?? 'bangla';
  const back = o?.back === undefined ? P.windowDark : o.back;
  const pw = Math.max(0.06, w * 0.065);
  const slab = Math.max(0.07, w * 0.06);
  const sill = h * 0.32;
  const eave = w * 0.2;
  const id = FLAT(IDENT);
  place(this, o, () => {
    const T = new Tris(), N = new Tris();
    // floor slab, brackets, posts
    tbox(T, IDENT, -w / 2 - 0.04, w / 2 + 0.04, -slab, 0, 0, dp + 0.04, false, true);
    const nb = w > 1.8 ? 4 : 3;
    for (let i = 0; i < nb; i++) eaveBracket(T, IDENT, -w / 2 + pw + ((w - pw * 2) * i) / (nb - 1), () => -slab, dp * 0.92, bh, pw * 1.3, 'corbel');
    for (const s of [1, -1]) tbox(T, IDENT, s * (w / 2) - (s > 0 ? pw : 0), s * (w / 2) + (s > 0 ? 0 : pw), 0, h, dp - pw, dp, true, false);
    // the parapet panel, and the arched openings above it on three sides
    const front = frame([0, 0, dp - pw * 0.5], 0);
    const sideF = (s: number) => frame([s * (w / 2 - pw * 0.5), 0, dp / 2 - pw * 0.25], (s * Math.PI) / 2);
    const faces: [Frame, number][] = [[front, w - pw * 2], [sideF(1), dp - pw * 0.5], [sideF(-1), dp - pw * 0.5]];
    const shape = o?.arch ?? 'cusped';
    for (const [f, span] of faces) {
      const wide = f === front;
      const A = archOver(wide ? span * 0.96 : span - pw * 1.4, (h - sill) * 0.86, { shape: wide || shape !== 'cusped' ? shape : 'cusped', cusps: wide ? undefined : 5 });
      tprism(T, FLAT(f), notched(-span / 2, span / 2, sill, h, { ...A, ys: sill + A.ys }, [0]), -pw * 0.3, pw * 0.3);
      tbox(T, f, -span / 2, span / 2, 0, sill, -pw * 0.3, pw * 0.3, false, false);
      tbox(T, f, -span / 2 - pw * (wide ? 1 : 0), span / 2 + pw * (wide ? 1 : 0.2), sill - 0.035, sill + 0.03, -pw * 0.4, pw * 0.72, false, true);
      // the carved panel under the sill, as a sunk field of raised lozenges
      const m = Math.max(1, Math.round(span / (sill * 0.8)));
      for (let i = 0; i < m; i++) {
        const cx = -span / 2 + (span * (i + 0.5)) / m, a = (span / m) * 0.36, c = sill * 0.32, cy = sill * 0.47;
        const z = pw * 0.3;
        const v: V[] = [f(cx - a, cy, z + 0.004), f(cx, cy - c, z + 0.004), f(cx + a, cy, z + 0.004), f(cx, cy + c, z + 0.004)];
        const mid = f(cx, cy, z + 0.03);
        for (let j = 0; j < 4; j++) N.tri(v[j], v[(j + 1) % 4], mid);
      }
      if (o?.jali !== undefined) {
        const J = new Tris();
        jaliBars(J, f, -A.a, A.a, sill, sill + (h - sill) * 0.86, 'diagonal', Math.max(0.09, span / 9), 0.02, -pw * 0.12, false);
        put(this, J, o.jali, o);
      }
    }
    put(this, T, color, o);
    put(this, N, o?.panel ?? tint(color, -0.05), o);
    if (back !== null) {
      const K = new Tris();
      tflat(K, id, [[-w / 2 + pw, sill * 0.2], [w / 2 - pw, sill * 0.2], [w / 2 - pw, h * 0.98], [-w / 2 + pw, h * 0.98]], 0.02);
      put(this, K, back, o);
    }
    const L = new Tris();
    tbox(L, IDENT, -w / 2, w / 2, h, h + 0.05, 0, dp, false, true);
    put(this, L, color, o);
    this.chhajja(w, eave, tint(color, 0.02), { at: [0, h - 0.02, dp / 2], d: dp, only: ['+x', '+z', '-x'], spacing: 0, ...q(o) });
    const rc = o?.roofColor ?? color;
    if (roof === 'bangla') this.banglaRoof(w, dp, w * 0.36, rc, { at: [0, h + 0.05, dp / 2], overhang: 0.05, droop: w * 0.15, wall: color, finialColor: o?.finialColor, ...q(o) });
    else if (roof === 'dome') {
      this.box(w * 0.94, w * 0.07, dp * 0.94, color, { at: [0, h + 0.05, dp / 2], ...q(o) });
      // half of a ribbed dome, squeezed to the depth of the bay
      this.group({ at: [0, h + 0.05 + w * 0.07, dp / 2], scale: [1, 1, Math.min(1, dp / w)] }, () => this.indoDome(w * 0.44, rc, { profile: 'bulb', swell: 0.08, rise: 0.95, finialColor: o?.finialColor, finialH: w * 0.24, ...q(o) }));
    }
  });
  return this;
}

// ------------------------------------------------------------------ minarets

/** A gallery round a shaft: its flaring underside, floor and parapet. */
function balconyT(T: Tris, r: number, y: number, out: number, segs: number, ph: number) {
  const R = r + out;
  turn(T, [[r * 0.98, -out * 1.25], [r + out * 0.24, -out * 0.95], [r + out * 0.3, -out * 0.62], [r + out * 0.68, -out * 0.42], [r + out * 0.74, -out * 0.16], [R, -out * 0.1], [R, 0], [r * 0.9, 0]], segs, 0, 0, y);
  turn(T, [[R * 0.985, 0], [R * 0.985, ph], [R * 0.985 - 0.09, ph], [R * 0.985 - 0.09, 0]], segs, 0, 0, y);
}

function minaret(this: Builder, r: number, h: number, color: number, o?: MinaretOpts): Builder {
  const form = o?.form ?? 'mughal';
  place(this, o, () => {
    const T = new Tris(), B = new Tris(), K = new Tris(), C = new Tris(), F = new Tris();
    const taper = o?.taper ?? (form === 'tapered' ? 0.5 : form === 'turret' ? 0.6 : form === 'mughal' ? 0.72 : 0.85);
    const rt = r * taper;
    if (form === 'tapered') {
      const nb = o?.balconies ?? 2;
      const fl = o?.flutes ?? 'mixed';
      const m = 16; // flanges round the shaft
      const segs = fl === 'plain' ? 24 : m * 4;
      // the section: sharp flanges and round ones in turn, as on the lowest stage of the Qutb Minar
      const mod = fl === 'plain' ? undefined : (k: number) => {
        const j = k % 4, sharp = fl === 'angular' || (fl === 'mixed' && Math.floor(k / 4) % 2 === 0);
        return sharp ? [0.9, 0.95, 1, 0.95][j] : [0.9, 0.975, 0.995, 0.975][j];
      };
      const topH = r * 1.0;
      // storeys shorten as they rise
      const wts = Array.from({ length: nb + 1 }, (_, i) => Math.pow(0.68, i));
      const sum = wts.reduce((a, v) => a + v, 0);
      const body = h - topH;
      const rAt = (y: number) => r + (rt - r) * (y / body);
      let y = 0;
      turn(T, [[r * 1.14, 0], [r * 1.14, r * 0.35], [r * 1.02, r * 0.5]], 16);
      for (let i = 0; i <= nb; i++) {
        const y1 = y + (body * wts[i]) / sum, step = Math.pow(0.95, i);
        turn(T, [[rAt(y) * step, 0], [rAt(y1) * step, y1 - y]], segs, 0, 0, y, mod);
        for (const u of o?.bands !== undefined ? [0.35, 0.68] : []) turn(B, [[rAt(y + (y1 - y) * u) * step * 1.015, 0], [rAt(y + (y1 - y) * u) * step * 1.035, r * 0.05], [rAt(y + (y1 - y) * u) * step * 1.035, r * 0.26], [rAt(y + (y1 - y) * u) * step * 1.0, r * 0.31]], fl === 'plain' ? 24 : 32, 0, 0, y + (y1 - y) * u);
        if (i < nb) balconyT(K, rAt(y1) * step, y1, r * 0.4, 24, r * 0.32);
        y = y1;
      }
      const e = rAt(body) * Math.pow(0.95, nb);
      turn(K, [[e * 0.98, -e * 0.25], [e * 1.2, 0], [e * 1.2, e * 0.2], [0, e * 0.2]], 16, 0, 0, body);
      // a small open lantern under a low dome
      turn(T, [[e * 0.78, 0], [e * 0.78, topH * 0.5], [e * 0.95, topH * 0.55], [e * 0.95, topH * 0.62]], 12, 0, 0, body + e * 0.2 - 0.01);
      turn(C, scaled(domeSection('shallow', 0.62, 0, 5), e * 0.86, e * 0.86), 12, 0, 0, body + e * 0.2 + topH * 0.62);
      if ((o?.finial ?? 'none') !== 'none') finialT(F, o!.finial!, 0, 0, body + e * 0.2 + topH * 0.62 + e * 0.5, r * 0.6, r * 0.14, r < 0.9);
    } else if (form === 'turret') {
      const segs = o?.segs ?? 12;
      const body = h * 0.86;
      const rAt = (y: number) => r + (rt - r) * (y / body);
      turn(T, [[r, 0], [rt, body]], segs);
      for (let i = 0, n = o?.bandsPer ?? 3; i < n; i++) {
        const y = body * (0.3 + (0.7 * i) / Math.max(1, n - 1)), a = rAt(y);
        turn(B, [[a, -a * 0.06], [a * 1.09, 0], [a * 1.09, a * 0.12], [a * 0.98, a * 0.2]], segs, 0, 0, Math.min(y, body - a * 0.14));
      }
      turn(C, scaled(domeSection('pointed', 1.12, 0, r < 0.7 ? 4 : 6), rt * 0.96, h - body), segs, 0, 0, body + 0.02);
      if (o?.finial && o.finial !== 'none') finialT(F, o.finial, 0, 0, h - 0.02, r * 0.8, r * 0.17, true);
    } else if (form === 'mughal') {
      const segs = o?.segs ?? 8, nb = o?.balconies ?? 2;
      const kw = rt * 2.5, kh = kw * 1.75; // the kiosk on top
      const body = h - kh;
      const rAt = (y: number) => r + (rt - r) * (y / body);
      const cut = 1 / Math.cos(Math.PI / segs);
      turn(T, [[r * 1.3 * cut, 0], [r * 1.3 * cut, r * 0.5], [r * 1.12 * cut, r * 0.62], [r * 1.12 * cut, r * 0.9], [r * cut, r]], segs);
      turn(T, [[r * cut, r], [rt * cut, body]], segs);
      const stages = nb + 1;
      for (let i = 1; i <= stages; i++) {
        const y = (body * i) / stages - (i < stages ? 0 : 0.0);
        balconyT(K, rAt(y) * cut, y, rAt(y) * (i < stages ? 0.55 : 0.62), segs, Math.min(0.85, r * 0.6));
      }
      if (o?.bands !== undefined) {
        const per = o?.bandsPer ?? 3;
        for (let i = 0; i < stages; i++) for (let j = 1; j <= per; j++) {
          const y = (body * (i + j / (per + 1))) / stages;
          if (y < r * 1.1) continue;
          const a = rAt(y) * cut;
          turn(B, [[a, 0], [a * 1.025, 0.01], [a * 1.025, r * 0.24], [a * 0.99, r * 0.25]], segs, 0, 0, y - r * 0.12);
        }
      }
      this.chhatri(kw, kh, color, { at: [0, body, 0], sides: 8, profile: 'bulb', domeColor: o?.capColor, finial: o?.finial ?? 'lotus-spike', finialColor: o?.finialColor, plinth: 0.04, detailed: false, ...q(o) });
    } else {
      const segs = o?.segs ?? 12, nb = o?.balconies ?? 2;
      const lantern = r * 2.6, bulb = rt * 2.4;
      const body = h - lantern - bulb;
      const rAt = (y: number) => r + (rt - r) * (y / body);
      turn(T, [[r * 1.25, 0], [r * 1.25, r * 1.2], [r, r * 1.3], [rt, body]], segs);
      for (let i = 1; i <= nb; i++) {
        const y = (body * (i + (nb === 1 ? 0.6 : 0.4))) / (nb + 0.4), a = rAt(Math.min(y, body));
        // a plain cast slab ring with a thin parapet
        const R = a + r * 0.75;
        turn(K, [[a, -r * 0.3], [R, 0], [R, r * 0.55], [R - 0.07, r * 0.55], [R - 0.07, 0.02], [a * 0.9, 0.02]], segs, 0, 0, Math.min(y, body));
      }
      if (o?.bands !== undefined) for (let j = 1, n = o?.bandsPer ?? 3; j <= n; j++) {
        const y = (body * j) / (n + 0.6), a = rAt(y);
        turn(B, [[a * 1.02, 0], [a * 1.02, r * 0.5]], segs, 0, 0, y - r * 0.8);
      }
      for (let k = 0; k < 6; k++) {
        const a = ((k + 0.5) / 6) * TAU;
        turn(T, [[r * 0.13, 0], [r * 0.13, lantern]], 4, Math.sin(a) * rt * 0.85, Math.cos(a) * rt * 0.85, body);
      }
      turn(K, [[0, 0], [rt * 1.25, 0], [rt * 1.25, r * 0.16], [rt * 0.8, r * 0.18]], segs, 0, 0, body + lantern);
      turn(C, scaled(domeSection('bulb', 1.6, 0.16, 8), rt * 0.86, rt * 0.86), segs, 0, 0, body + lantern + r * 0.16);
      const top = body + lantern + r * 0.16 + rt * 0.86 * 1.6;
      if ((o?.finial ?? 'crescent') !== 'none') finialT(F, o?.finial ?? 'crescent', 0, 0, top - 0.03, r * 2, r * 0.3, true);
      if (o?.speakers) {
        const S = new Tris();
        for (let k = 0; k < 4; k++) {
          const a = (k * Math.PI) / 2 + 0.4, g = frame([Math.sin(a) * (rt + 0.1), body - r * 0.7, Math.cos(a) * (rt + 0.1)], a);
          for (let j = 0; j < 6; j++) {
            const e = (i: number, rr: number, z: number): V => g(Math.sin((i / 6) * TAU) * rr, Math.cos((i / 6) * TAU) * rr, z);
            S.quad(e(j, 0.06, 0), e(j + 1, 0.06, 0), e(j + 1, 0.24, 0.42), e(j, 0.24, 0.42));
          }
        }
        put(this, S, P.cladGrey, o);
      }
    }
    put(this, T, color, o);
    put(this, B, o?.bands ?? tint(color, 0.03), o);
    put(this, K, o?.balconyColor ?? tint(color, 0.02), o);
    put(this, C, o?.capColor ?? color, o);
    put(this, F, o?.finialColor ?? P.kalashGold, o);
  });
  return this;
}

// ------------------------------------------------------------------ jali

/** The part of a segment inside a rectangle, or null. */
function clipSeg(ax: number, ay: number, bx: number, by: number, x0: number, x1: number, y0: number, y1: number): [number, number, number, number] | null {
  let t0 = 0, t1 = 1;
  const dx = bx - ax, dy = by - ay;
  for (const [p, r] of [[-dx, ax - x0], [dx, x1 - ax], [-dy, ay - y0], [dy, y1 - ay]] as const) {
    if (Math.abs(p) < 1e-9) {
      if (r < 0) return null;
    } else {
      const t = r / p;
      if (p < 0) t0 = Math.max(t0, t);
      else t1 = Math.min(t1, t);
    }
  }
  return t1 - t0 > 1e-4 ? [ax + dx * t0, ay + dy * t0, ax + dx * t1, ay + dy * t1] : null;
}

/** The stone between the holes of a screen, filling a rectangle of the frame `f` at height z off its plane. */
function jaliBars(T: Tris, f: Frame, x0: number, x1: number, y0: number, y1: number, pattern: 'hex' | 'star' | 'diagonal', cell: number, bw: number, z: number, deep: boolean) {
  const w = x1 - x0, h = y1 - y0, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  const seg = (ax: number, ay: number, bx: number, by: number) => {
    const c = clipSeg(ax, ay, bx, by, x0, x1, y0, y1);
    if (!c) return;
    if (deep) tbar(T, f, c[0], c[1], c[2], c[3], bw, z - 0.05, z);
    else {
      const l = Math.hypot(c[2] - c[0], c[3] - c[1]);
      if (l < 1e-4) return;
      const px = (-(c[3] - c[1]) / l) * (bw / 2), py = ((c[2] - c[0]) / l) * (bw / 2);
      T.quad(f(c[0] + px, c[1] + py, z), f(c[2] + px, c[3] + py, z), f(c[2] - px, c[3] - py, z), f(c[0] - px, c[1] - py, z));
    }
  };
  if (pattern === 'diagonal') {
    const n = Math.ceil((w + h) / cell / 2) + 1;
    for (let i = -n; i <= n; i++) for (const s of [1, -1]) seg(cx + i * cell - h, cy - s * h, cx + i * cell + h, cy + s * h);
  } else if (pattern === 'hex') {
    // pointed-top honeycomb, `cell` across the flats: each hexagon draws three of its sides
    const R = cell / Math.sqrt(3), dy = R * 1.5;
    const nx = Math.ceil(w / cell / 2) + 1, ny = Math.ceil(h / dy / 2) + 1;
    for (let j = -ny; j <= ny; j++) for (let i = -nx; i <= nx; i++) {
      const x = cx + (i + (j & 1 ? 0.5 : 0)) * cell, y = cy + j * dy;
      seg(x, y + R, x + cell / 2, y + R / 2);
      seg(x + cell / 2, y + R / 2, x + cell / 2, y - R / 2);
      seg(x + cell / 2, y - R / 2, x, y - R);
    }
  } else {
    // eight-pointed stars touching at their points; the crosses are what is left between them
    const nx = Math.max(1, Math.round(w / cell)), ny = Math.max(1, Math.round(h / cell));
    const sx = w / nx, sy = h / ny;
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const x = x0 + (i + 0.5) * sx, y = y0 + (j + 0.5) * sy;
      const p = (k: number): V2 => {
        const a = (k / 16) * TAU, r = k % 2 ? 0.5 * 0.765 * 1.0 : 0.5;
        // the points of two crossed squares: the inner corners lie at 0.765 of the points
        return [x + Math.sin(a) * r * sx, y + Math.cos(a) * r * sy];
      };
      for (let k = 0; k < 16; k++) {
        const a = p(k), b = p(k + 1);
        seg(a[0], a[1], b[0], b[1]);
      }
    }
    for (let i = 0; i <= nx; i++) for (let j = 0; j <= ny; j++) {
      // a small bar ties the stars across each cross
      const x = x0 + i * sx, y = y0 + j * sy, e = 0.146 * sx, g = 0.146 * sy;
      seg(x - e, y - g, x + e, y + g);
      seg(x - e, y + g, x + e, y - g);
    }
  }
}

function jali(this: Builder, w: number, h: number, color: number, o?: JaliOpts): Builder {
  const pattern = o?.pattern ?? 'star';
  const border = o?.border ?? Math.min(0.07, w * 0.1);
  const backing = o?.backing === undefined ? P.windowDark : o.backing;
  const area = w * h;
  const cell = o?.cell ?? (pattern === 'brick' ? Math.max(0.3, Math.sqrt(area / 26)) : pattern === 'star' ? Math.max(0.26, Math.sqrt(area / 9)) : Math.max(0.13, Math.sqrt(area / 48)));
  const x0 = -w / 2 + border, x1 = w / 2 - border, y0 = border, y1 = h - border;
  const T = new Tris(), F = new Tris();
  if (pattern === 'brick') {
    // courses of bricks with gaps between them, each course shifted by half a unit
    const ch = cell * 0.4, rows = Math.max(2, Math.round((y1 - y0) / ch)), rh = (y1 - y0) / rows;
    const n = Math.max(1, Math.round((x1 - x0) / cell)), u = (x1 - x0) / n;
    const len = u * 0.6;
    for (let j = 0; j < rows; j++) {
      const ya = y0 + j * rh, yb = ya + rh;
      for (let i = 0; i <= n; i++) {
        const c = x0 + (i + (j % 2 ? 0.5 : 0)) * u;
        const a = Math.max(x0, c - len / 2), b = Math.min(x1, c + len / 2);
        if (b - a < 0.02) continue;
        const zf = 0.07;
        T.quad([a, ya, zf], [b, ya, zf], [b, yb, zf], [a, yb, zf]);
        // the ends of the brick and the shelf it leaves: the shadows that make it read as openwork
        if (a > x0 + 0.001) T.quad([a, ya, 0.016], [a, ya, zf], [a, yb, zf], [a, yb, 0.016]);
        if (b < x1 - 0.001) T.quad([b, ya, zf], [b, ya, 0.016], [b, yb, 0.016], [b, yb, zf]);
        T.quad([a, yb, zf], [b, yb, zf], [b, yb, 0.016], [a, yb, 0.016]);
        if (o?.deep) T.quad([a, ya, zf], [b, ya, zf], [b, ya, 0.016], [a, ya, 0.016]);
      }
    }
  } else jaliBars(T, IDENT, x0, x1, y0, y1, pattern, cell, o?.bar ?? Math.max(0.018, cell * (pattern === 'star' ? 0.085 : 0.16)), 0.06, o?.deep ?? false);
  if (border > 0) {
    for (const s of [1, -1]) tbox(F, IDENT, s > 0 ? x1 : -w / 2, s > 0 ? w / 2 : x0, 0, h, 0, 0.085, false, true);
    tbox(F, IDENT, x0, x1, 0, border, 0, 0.085, false, true);
    tbox(F, IDENT, x0, x1, h - border, h, 0, 0.085, false, true);
  }
  place(this, o, () => {
    put(this, T, color, o);
    put(this, F, color, o);
    if (backing !== null) {
      const K = new Tris();
      K.quad([x0, y0, 0.012], [x1, y0, 0.012], [x1, y1, 0.012], [x0, y1, 0.012]);
      put(this, K, backing, o);
    }
  });
  return this;
}

// ------------------------------------------------------------------ vedika and torana

function vedika(this: Builder, len: number, h: number, color: number, o?: VedikaOpts): Builder {
  const spacing = o?.spacing ?? h * 0.85;
  const pw = h * 0.17, cw = h * 0.2;
  const capH = h * 0.16, top = h - capH;
  const T = new Tris(), C = new Tris(), M = new Tris();
  const postAt = (f: Frame) => {
    if (o?.section === 'octagon') {
      const c = f(0, 0, 0);
      turn(T, [[(pw / 2) * 1.08, 0], [(pw / 2) * 1.08, top]], 8, c[0], c[2], c[1]);
    } else tbox(T, f, -pw / 2, pw / 2, 0, top, -pw / 2, pw / 2, true, false);
    if (o?.medallions !== undefined) for (const s of [1, -1]) for (const v of [0.52]) {
      const r = pw * 0.46, z = s * (pw / 2 + 0.006);
      const p = (k: number, rr: number, zz: number): V => f(Math.sin(((k + 0.5) / 8) * TAU) * rr, h * v + Math.cos(((k + 0.5) / 8) * TAU) * rr, zz);
      for (let k = 0; k < 8; k++) M.tri(p(k, r, z), p(k + 1, r, z), f(0, h * v, z + s * r * 0.16));
    }
  };
  /** Three lens-shaped bars and the coping between two posts, given their frames' centres. */
  const barsTo = (a: V, b: V, coped: boolean, nA: V2, nB: V2) => {
    const at = (p: V, n: V2, y: number, z: number): V => [p[0] + n[0] * z, y, p[2] + n[1] * z];
    for (const v of [0.24, 0.47, 0.7]) {
      const y = h * v, e = h * 0.088, z = pw * 0.3;
      for (const s of [1, -1]) {
        T.quad(at(a, nA, y - e, 0), at(b, nB, y - e, 0), at(b, nB, y, s * z), at(a, nA, y, s * z));
        T.quad(at(a, nA, y, s * z), at(b, nB, y, s * z), at(b, nB, y + e, 0), at(a, nA, y + e, 0));
      }
    }
    if (coped) coping(a, b, nA, nB);
  };
  const sec: V2[] = [[-cw / 2, 0], [-cw / 2, capH * 0.5], [-cw * 0.3, capH * 0.9], [0, capH], [cw * 0.3, capH * 0.9], [cw / 2, capH * 0.5], [cw / 2, 0]];
  const coping = (a: V, b: V, nA: V2, nB: V2) => {
    const at = (p: V, n: V2, i: number): V => [p[0] + n[0] * sec[i][0], top + sec[i][1], p[2] + n[1] * sec[i][0]];
    for (let i = 0; i < sec.length; i++) {
      const j = (i + 1) % sec.length;
      C.quad(at(a, nA, i), at(b, nB, i), at(b, nB, j), at(a, nA, j));
    }
  };
  const cap = (a: V, n: V2) => {
    const at = (i: number): V => [a[0] + n[0] * sec[i][0], top + sec[i][1], a[2] + n[1] * sec[i][0]];
    for (let i = 1; i + 1 < sec.length; i++) C.tri(at(0), at(i), at(i + 1));
  };
  if (o?.radius !== undefined) {
    const R = o.radius, half = ((o.gapW ?? 2) / 2 + pw / 2) / R;
    // the runs of railing between the openings
    const g = (o.gaps ?? []).map((a) => ((a % TAU) + TAU) % TAU).sort((a, b) => a - b);
    const arcs: [number, number][] = g.length ? g.map((a, i) => [a + half, (i + 1 < g.length ? g[i + 1] : g[0] + TAU) - half]) : [[0, TAU]];
    for (const [a0, a1] of arcs) {
      if (a1 <= a0) continue;
      const n = Math.max(2, Math.round(((a1 - a0) * R) / spacing));
      const P0 = (i: number): { p: V; n: V2; a: number } => {
        const a = a0 + ((a1 - a0) * i) / n;
        return { p: [Math.sin(a) * R, 0, Math.cos(a) * R], n: [Math.sin(a), Math.cos(a)], a };
      };
      for (let i = 0; i <= n; i++) {
        const A = P0(i);
        if (g.length || i < n) postAt(frame(A.p, A.a));
        if (i < n) {
          const B = P0(i + 1);
          barsTo(A.p, B.p, true, A.n, B.n);
        }
      }
      if (g.length) for (const i of [0, n]) cap(P0(i).p, P0(i).n);
    }
  } else {
    const n = Math.max(1, Math.round((len - pw) / spacing));
    const xs = Array.from({ length: n + 1 }, (_, i) => -len / 2 + pw / 2 + ((len - pw) * i) / n);
    const N: V2 = [0, 1];
    xs.forEach((x, i) => {
      postAt(frame([x, 0, 0], 0));
      if (i < n) barsTo([x, 0, 0], [xs[i + 1], 0, 0], false, N, N);
    });
    coping([-len / 2, 0, 0], [len / 2, 0, 0], N, N);
    cap([-len / 2, 0, 0], N);
    cap([len / 2, 0, 0], N);
  }
  place(this, o, () => {
    put(this, T, color, o);
    put(this, C, o?.coping ?? tint(color, 0.02), o);
    put(this, M, o?.medallions ?? color, o);
  });
  return this;
}

function torana(this: Builder, w: number, h: number, color: number, o?: ToranaOpts): Builder {
  const wood = o?.timber ?? false;
  const nb = Math.max(1, Math.min(3, Math.round(o?.beams ?? 3)));
  const pw = o?.post ?? h * 0.075;
  const reach = o?.reach ?? w * 0.34;
  const bh = h * (wood ? 0.05 : 0.068), gap = h * 0.085; // depth of a beam, and the space between two
  const zone = nb * bh + (nb - 1) * gap;
  const y0 = h - zone - h * 0.02; // the foot of the lowest beam
  const capH = wood ? 0 : h * 0.075;
  const T = new Tris(), R = new Tris();
  const X = w / 2, L = X + reach;
  for (const s of [1, -1]) {
    const f = frame([s * X, 0, 0], 0);
    if (wood) turn(T, [[pw * 0.56, 0], [pw * 0.5, h - bh * 0.2]], 8, s * X, 0);
    else {
      tbox(T, f, -pw / 2, pw / 2, 0, y0 - capH, -pw / 2, pw / 2, true, false);
      // the capital, a block of carved animals: only its mass is shown
      tbox(T, f, -pw * 0.66, pw * 0.66, y0 - capH, y0 - capH * 0.82, -pw * 0.62, pw * 0.62, true, true);
      tbox(T, f, -pw * 0.6, pw * 0.6, y0 - capH * 0.82, y0, -pw * 0.56, pw * 0.56, true, false);
      if (o?.relief !== undefined) for (const z of [1, -1]) for (let i = 0; i < 3; i++) {
        const a = (y0 - capH) * (0.3 + i * 0.22), e = (y0 - capH) * 0.09;
        R.quad(f(-pw * 0.36, a - e, z * (pw / 2 + 0.012)), f(pw * 0.36, a - e, z * (pw / 2 + 0.012)), f(pw * 0.36, a + e, z * (pw / 2 + 0.012)), f(-pw * 0.36, a + e, z * (pw / 2 + 0.012)));
      }
    }
  }
  const rise = wood ? 0 : h * 0.028;
  const tb = pw * (wood ? 0.42 : 0.4);
  for (let i = 0; i < nb; i++) {
    const y = y0 + i * (bh + gap);
    const l = L * (1 - i * 0.045);
    // a beam that lifts a little in the middle; its ends roll up in a spiral
    const N = wood ? 1 : 10;
    const bend = (x: number) => rise * (1 - (x / l) * (x / l));
    const p = (x: number, v: number, z: number): V => [x, y + v + bend(x), z];
    for (let j = 0; j < N; j++) {
      const a = -l + (2 * l * j) / N, b = -l + (2 * l * (j + 1)) / N;
      for (const s of [1, -1]) T.quad(p(a, 0, s * tb), p(b, 0, s * tb), p(b, bh, s * tb), p(a, bh, s * tb));
      T.quad(p(a, bh, tb), p(b, bh, tb), p(b, bh, -tb), p(a, bh, -tb));
      T.quad(p(a, 0, tb), p(b, 0, tb), p(b, 0, -tb), p(a, 0, -tb));
    }
    for (const s of [1, -1]) {
      if (wood) {
        T.quad(p(s * l, 0, tb), p(s * l, 0, -tb), p(s * l, bh, -tb), p(s * l, bh, tb));
        continue;
      }
      const r = bh * 0.72, cx = s * (l - r * 0.35), cy = y + bh * 0.5;
      for (let k = 0; k < 10; k++) {
        const e = (m: number, rr: number, z: number): V => [cx + Math.sin((m / 10) * TAU) * rr, cy + Math.cos((m / 10) * TAU) * rr, z];
        T.quad(e(k, r, tb * 1.12), e(k + 1, r, tb * 1.12), e(k + 1, r, -tb * 1.12), e(k, r, -tb * 1.12));
        for (const z of [1, -1]) {
          T.quad(e(k, r, z * tb * 1.12), e(k + 1, r, z * tb * 1.12), e(k + 1, r * 0.7, z * tb * 1.12), e(k, r * 0.7, z * tb * 1.12));
          T.tri(e(k, r * 0.5, z * tb * 1.2), e(k + 1, r * 0.5, z * tb * 1.2), [cx, cy, z * tb * 1.2]);
        }
      }
    }
    if (o?.relief !== undefined) for (const z of [1, -1]) {
      const m = 5;
      for (let j = 0; j < m; j++) {
        const c = -X * 0.86 + (2 * X * 0.86 * j) / (m - 1), e = X * 0.15;
        R.quad(p(c - e, bh * 0.2, z * (tb + 0.012)), p(c + e, bh * 0.2, z * (tb + 0.012)), p(c + e, bh * 0.8, z * (tb + 0.012)), p(c - e, bh * 0.8, z * (tb + 0.012)));
      }
    }
    // the uprights in the space above it
    if (i + 1 < nb) {
      const up = (x: number, k: number) => tbox(T, IDENT, x - k, x + k, y + bh + bend(x) - 0.01, y + bh + gap + rise + 0.01, -tb * 0.8, tb * 0.8, true, false);
      for (const s of [1, -1]) up(s * X, pw * 0.42);
      if (!wood) for (const x of [-0.5, 0, 0.5]) up(x * X, pw * 0.16);
    }
  }
  if (o?.crest ?? !wood) {
    const yt = y0 + (nb - 1) * (bh + gap) + bh + rise;
    const r = h * 0.05;
    // a wheel on a lotus block in the middle, a trident over each post
    tbox(T, IDENT, -r * 0.6, r * 0.6, yt - 0.02, yt + r * 0.5, -tb * 0.7, tb * 0.7, true, false);
    for (let k = 0; k < 12; k++) {
      const e = (m: number, rr: number, z: number): V => [Math.sin((m / 12) * TAU) * rr, yt + r * 1.45 + Math.cos((m / 12) * TAU) * rr, z];
      T.quad(e(k, r, tb * 0.3), e(k + 1, r, tb * 0.3), e(k + 1, r, -tb * 0.3), e(k, r, -tb * 0.3));
      for (const z of [1, -1]) {
        T.quad(e(k, r, z * tb * 0.3), e(k + 1, r, z * tb * 0.3), e(k + 1, r * 0.72, z * tb * 0.3), e(k, r * 0.72, z * tb * 0.3));
        if (k % 2 === 0) T.quad(e(k - 0.2, r * 0.75, z * tb * 0.1), e(k + 0.2, r * 0.75, z * tb * 0.1), e(k + 0.4, r * 0.1, z * tb * 0.1), e(k - 0.4, r * 0.1, z * tb * 0.1));
      }
    }
    for (const s of [1, -1]) {
      const g = (u: number, v: number, z: number): V => [s * X + u, yt - bend0(rise, X, L, nb) + v, z];
      tprism(T, g, [[-r * 0.3, 0], [r * 0.3, 0], [r * 0.3, r * 0.5], [r * 0.95, r * 0.9], [r * 0.85, r * 1.7], [r * 0.5, r * 1.1], [r * 0.16, r * 1.0], [0, r * 1.75], [-r * 0.16, r * 1.0], [-r * 0.5, r * 1.1], [-r * 0.85, r * 1.7], [-r * 0.95, r * 0.9], [-r * 0.3, r * 0.5]], -tb * 0.35, tb * 0.35);
    }
  }
  place(this, o, () => {
    put(this, T, color, o);
    put(this, R, o?.relief ?? color, o);
  });
  return this;
}
/** How much lower the top beam's back is over a post than in the middle. */
const bend0 = (rise: number, X: number, L: number, nb: number) => rise * Math.pow(X / (L * (1 - (nb - 1) * 0.045)), 2) + 0.02;

// ------------------------------------------------------------------ kangura

function kangura(this: Builder, len: number, h: number, color: number, o?: KanguraOpts): Builder {
  const form = o?.form ?? 'pointed';
  const base = o?.base ?? h * 0.22;
  const t = o?.t ?? Math.max(0.08, h * 0.3);
  const spacing = o?.spacing ?? h * 0.72;
  const mh = h - base;
  const T = new Tris();
  /** Outline of one merlon in a cell of width s: a leaf, a rounded tooth or a stepped one. */
  const outline = (s: number): V2[] => {
    const a = s * 0.46;
    if (form === 'stepped') return [[-a, 0], [a, 0], [a, mh * 0.42], [a * 0.62, mh * 0.42], [a * 0.62, mh * 0.72], [a * 0.26, mh * 0.72], [a * 0.26, mh], [-a * 0.26, mh], [-a * 0.26, mh * 0.72], [-a * 0.62, mh * 0.72], [-a * 0.62, mh * 0.42], [-a, mh * 0.42]];
    if (form === 'rounded') return [[-a, 0], [a, 0], [a, mh * 0.58], [a * 0.76, mh * 0.86], [a * 0.3, mh], [-a * 0.3, mh], [-a * 0.76, mh * 0.86], [-a, mh * 0.58]];
    // narrow at the foot, full at the shoulder, drawn to a point
    return h < 0.7 ? [[-a * 0.8, 0], [a * 0.8, 0], [a, mh * 0.42], [0, mh], [-a, mh * 0.42]] : [[-a * 0.78, 0], [a * 0.78, 0], [a, mh * 0.34], [a * 0.72, mh * 0.62], [0, mh], [-a * 0.72, mh * 0.62], [-a, mh * 0.34]];
  };
  const merlon = (f: Frame, s: number, z0: number, z1: number) => {
    const pts = outline(s);
    const pt = (u: number, v: number, w: number) => f(u, v + base, w);
    tflat(T, pt, pts, z0);
    tflat(T, pt, pts, z1);
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      T.quad(pt(a[0], a[1], z0), pt(b[0], b[1], z0), pt(b[0], b[1], z1), pt(a[0], a[1], z1));
    }
  };
  if (o?.radius !== undefined) {
    const R = o.radius, sweep = o.sweep ?? TAU, start = o.start ?? 0;
    const n = Math.max(3, Math.round((sweep * R) / spacing));
    const ring = Math.max(8, n);
    if (base > 0) turn(T, [[R - t, 0], [R - t, base], [R, base], [R, 0]], ring, 0, 0, 0, undefined, start, sweep === TAU ? TAU - 1e-4 : sweep);
    for (let i = 0; i < n; i++) {
      const a = start + ((i + 0.5) / n) * sweep;
      merlon(frame([Math.sin(a) * (R - t * 0.5), 0, Math.cos(a) * (R - t * 0.5)], a), (sweep * R) / n, -t * 0.5, t * 0.46);
    }
  } else {
    const boxed = o?.d !== undefined;
    runs(len, o?.d, o?.only).forEach(({ f, hl }, i) => {
      // on a box the outer face of the merlons is the face of the wall; alternate sides stop short at the corners
      const z1 = boxed ? 0 : t / 2, z0 = z1 - t;
      const e = boxed && i % 2 && (!o?.only || o.only.length > 1) ? hl - t : hl;
      if (base > 0) tbox(T, f, -e, e, 0, base, z0, z1, true, false);
      const n = Math.max(1, Math.round((e * 2) / spacing)), s = (e * 2) / n;
      for (let k = 0; k < n; k++) merlon((x, y, z) => f(x - e + (k + 0.5) * s, y, z), s, z0 + t * 0.06, z1 - t * 0.06);
    });
  }
  place(this, o, () => put(this, T, color, o));
  return this;
}

// ------------------------------------------------------------------ steps down to water

/** Each tread of a flight: how far out it starts and ends, and how far below the top it lies. */
function treads(drop: number, o?: { riser?: number; tread?: number; every?: number; landing?: number }): { z0: number; z1: number; y: number; landing: boolean }[] {
  const n = Math.max(1, Math.round(drop / (o?.riser ?? 0.18)));
  const r = drop / n, t = o?.tread ?? 0.36, every = o?.every ?? 8, land = o?.landing ?? 1.6;
  const out: { z0: number; z1: number; y: number; landing: boolean }[] = [];
  let z = 0;
  for (let i = 1; i <= n; i++) {
    const wide = every > 0 && i % every === 0 && i < n;
    const d = wide ? land : t;
    out.push({ z0: z, z1: z + d, y: -r * i, landing: wide });
    z += d;
  }
  return out;
}

/** How far out from its top edge a flight of `ghatSteps` reaches. Give the same options. (A `tank` has its own defaults: riser 0.2, tread 0.34, every 6, landing 1.2.) */
export function ghatRun(drop: number, o?: { riser?: number; tread?: number; every?: number; landing?: number }): number {
  const T = treads(drop, o);
  return T[T.length - 1].z1;
}

/** A walkable surface given in the current frame of the builder (decks are kept in the building's own). */
function deckHere(b: Builder, x: number, z: number, w: number, d: number, y: number) {
  const m = topMatrix(b);
  const p = new THREE.Vector3(x, y, z).applyMatrix4(m);
  const e = new THREE.Euler().setFromRotationMatrix(new THREE.Matrix4().extractRotation(m), 'YXZ');
  b.deck(w, d, p.y, { at: [p.x, 0, p.z], rotY: e.y });
}

/** An octagonal bastion from y0 up to y1 at (x, z), swelling to a moulding under its flat top. */
function burjT(T: Tris, x: number, z: number, r: number, y0: number, y1: number) {
  const k = 1 / Math.cos(Math.PI / 8);
  turn(T, [[r * 1.1 * k, y0], [r * k, y1 - r * 0.22], [r * 1.07 * k, y1 - r * 0.15], [r * 1.07 * k, y1], [0, y1]], 8, x, z);
}

function ghatSteps(this: Builder, w: number, drop: number, o?: GhatOpts): Builder {
  const color = o?.color ?? P.ghatStone;
  const S = treads(drop, o);
  const run = S[S.length - 1].z1;
  const water = o?.water ?? 1.2;
  const wet = mix(color, P.algaeGreen, 0.55);
  const foot = drop + 0.5; // the masonry goes on below the lowest step
  place(this, o, () => {
    const T = new Tris(), E = new Tris(), C = new Tris();
    let prev = 0;
    for (const s of S) {
      const bag = s.y < -water + 0.32 ? E : s.landing ? C : T;
      bag.quad([-w / 2, s.y, s.z0], [w / 2, s.y, s.z0], [w / 2, prev, s.z0], [-w / 2, prev, s.z0]);
      bag.quad([-w / 2, s.y, s.z0], [w / 2, s.y, s.z0], [w / 2, s.y, s.z1], [-w / 2, s.y, s.z1]);
      for (const e of [1, -1]) bag.quad([(e * w) / 2, -foot, s.z0], [(e * w) / 2, -foot, s.z1], [(e * w) / 2, s.y, s.z1], [(e * w) / 2, s.y, s.z0]);
      deckHere(this, 0, (s.z0 + s.z1) / 2, w, s.z1 - s.z0 + 0.02, s.y);
      prev = s.y;
    }
    E.quad([-w / 2, -foot, run], [w / 2, -foot, run], [w / 2, prev, run], [-w / 2, prev, run]);
    put(this, T, color, o);
    put(this, C, tint(color, 0.03), o);
    put(this, E, wet, o);
    const wt = o?.walls ? (o.walls.t ?? 0.6) : 0;
    if (o?.walls) {
      // retaining walls beside the flight, level along the top
      const W = new Tris(), hh = o.walls.h ?? 0.8, wc = o.walls.color ?? color;
      for (const s of [1, -1]) {
        const a = s > 0 ? w / 2 : -w / 2 - wt, b = a + wt;
        tbox(W, IDENT, a, b, -foot, hh, 0, run, true, false);
        this.box(wt + 0.12, 0.1, run + 0.06, tint(wc, 0.03), { at: [(a + b) / 2, hh, run / 2], ...q(o) });
      }
      put(this, W, wc, o);
    }
    const list = o?.burj === true ? [-w / 2, w / 2] : Array.isArray(o?.burj) ? o!.burj! as number[] : [];
    if (list.length) {
      const B = new Tris(), r = o?.burjR ?? 2.2, z = run * (o?.burjAt ?? 0.5), yt = o?.burjTop ?? 0;
      for (const x of list) {
        burjT(B, x, z, r, -foot, yt);
        // a causeway joins the platform to the bank
        tbox(B, IDENT, x - r * 0.5, x + r * 0.5, -foot, yt - 0.02, -0.05, z, false, false);
        deckHere(this, x, z / 2, r, z, yt - 0.02);
        deckHere(this, x, z, r * 1.7, r * 1.7, yt);
        if (o?.parapet !== undefined) {
          const G = new Tris(), k = 1 / Math.cos(Math.PI / 8), R = r * 1.02;
          // open on the side of the bank
          for (let i = 0; i < 8; i++) {
            if (i === 4) continue;
            const p = (m: number, rr: number, y: number): V => [x + Math.sin(((m - 0.5) / 8) * TAU) * rr * k, y, z + Math.cos(((m - 0.5) / 8) * TAU) * rr * k];
            G.quad(p(i, R, yt), p(i + 1, R, yt), p(i + 1, R, yt + 0.5), p(i, R, yt + 0.5));
            G.quad(p(i, R - 0.2, yt), p(i + 1, R - 0.2, yt), p(i + 1, R - 0.2, yt + 0.5), p(i, R - 0.2, yt + 0.5));
            G.quad(p(i, R, yt + 0.5), p(i + 1, R, yt + 0.5), p(i + 1, R - 0.2, yt + 0.5), p(i, R - 0.2, yt + 0.5));
          }
          put(this, G, o.parapet, o);
        }
      }
      put(this, B, tint(color, -0.02), o);
    }
    if (o?.dig) {
      // the ground can only slope, so the cut starts behind the masonry and paving hides the gap
      const m = 2, X = w / 2 + wt + m, front = run + (o.sheet ?? 0);
      // on a river bank the far edge is open; between walls (a stepwell) it is closed and paved like the rest
      const far = o.walls ? front + m : front;
      this.dig([[-X, -m], [X, -m], [X, far], [-X, far]], foot, { slope: 1.5, color: P.mud, open: o.walls ? undefined : [2] });
      const pave = tint(color, 0.04);
      this.box(X * 2 + 0.3, 0.3, m + 0.15, pave, { at: [0, -0.22, -m / 2 - 0.07], ...q(o) });
      for (const s of [1, -1]) {
        this.box(m + 0.15, 0.3, front, pave, { at: [s * (w / 2 + wt + m / 2 + 0.07), -0.22, front / 2], ...q(o) });
        if (!o.walls) this.box(0.3, foot, front, color, { at: [s * (w / 2 + 0.15), -foot, front / 2], ...q(o) });
      }
      deckHere(this, 0, -m / 2, X * 2, m, 0.08);
      if (o.walls) {
        this.box(X * 2 + 0.3, 0.3, m + 0.15, pave, { at: [0, -0.22, front + m / 2 + 0.07], ...q(o) });
        deckHere(this, 0, front + m / 2, X * 2, m, 0.08);
      }
      for (const s of [1, -1]) deckHere(this, s * (w / 2 + wt + m / 2), front / 2, m, front, 0.08);
    }
    if (o?.sheet) this.box(w + (o.dig ? wt * 2 + 0.6 : 0), 0.03, run + o.sheet - 0.02, P.water, { at: [0, -water - 0.03, (run + o.sheet) / 2], mat: 'glass', jitter: false });
  });
  return this;
}

function tank(this: Builder, w: number, d: number, depth: number, o?: TankOpts): Builder {
  const color = o?.color ?? P.ghatStone;
  const sides = o?.sides ?? SIDES;
  const has = (s: Side) => sides.includes(s);
  const S = treads(depth, { riser: 0.2, tread: 0.34, every: 6, landing: 1.2, ...o });
  const water = o?.water === undefined ? depth - 0.8 : o.water;
  const m = Math.max(1.6, o?.margin ?? 2);
  const wet = mix(color, P.algaeGreen, 0.55);
  // the opening shrinks step by step, but only on the stepped sides
  const at = (z: number) => ({
    x0: -w / 2 + (has('-x') ? z : 0), x1: w / 2 - (has('+x') ? z : 0),
    z0: -d / 2 + (has('-z') ? z : 0), z1: d / 2 - (has('+z') ? z : 0),
  });
  // stop where the sides meet
  const room = Math.min(has('+x') || has('-x') ? (w - 0.6) / ((has('+x') ? 1 : 0) + (has('-x') ? 1 : 0)) : Infinity, has('+z') || has('-z') ? (d - 0.6) / ((has('+z') ? 1 : 0) + (has('-z') ? 1 : 0)) : Infinity);
  const ring = (T: Tris, A: ReturnType<typeof at>, ya: number, B: ReturnType<typeof at>, yb: number) => {
    const c = (R: ReturnType<typeof at>, y: number): V[] => [[R.x0, y, R.z1], [R.x1, y, R.z1], [R.x1, y, R.z0], [R.x0, y, R.z0]];
    const p = c(A, ya), r = c(B, yb);
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      const flat = Math.abs(ya - yb) < 1e-6;
      // no tread on a plain walled side
      if (flat && Math.hypot(p[i][0] - r[i][0], p[i][2] - r[i][2]) < 1e-6 && Math.hypot(p[j][0] - r[j][0], p[j][2] - r[j][2]) < 1e-6) continue;
      T.quad(p[i], p[j], r[j], r[i]);
    }
  };
  place(this, o, () => {
    const T = new Tris(), E = new Tris(), C = new Tris();
    let prev = 0;
    for (const s of S) {
      const bag = water !== false && s.y < -water + 0.3 ? E : s.landing ? C : T;
      const a = at(Math.min(s.z0, room)), b = at(Math.min(s.z1, room));
      ring(bag, a, prev, a, s.y);
      ring(bag, a, s.y, b, s.y);
      const mid = (Math.min(s.z0, room) + Math.min(s.z1, room)) / 2, t = s.z1 - s.z0 + 0.02;
      const M = at(mid);
      if (has('+z')) deckHere(this, (a.x0 + a.x1) / 2, M.z1, a.x1 - a.x0, t, s.y);
      if (has('-z')) deckHere(this, (a.x0 + a.x1) / 2, M.z0, a.x1 - a.x0, t, s.y);
      if (has('+x')) deckHere(this, M.x1, (a.z0 + a.z1) / 2, t, a.z1 - a.z0, s.y);
      if (has('-x')) deckHere(this, M.x0, (a.z0 + a.z1) / 2, t, a.z1 - a.z0, s.y);
      prev = s.y;
    }
    const f = at(Math.min(S[S.length - 1].z1, room));
    (water === false ? T : E).quad([f.x0, -depth, f.z1], [f.x1, -depth, f.z1], [f.x1, -depth, f.z0], [f.x0, -depth, f.z0]);
    put(this, T, color, o);
    put(this, C, tint(color, 0.03), o);
    put(this, E, wet, o);
    if (water !== false) {
      const i = S.findIndex((s) => s.y < -water);
      const a = at(Math.min(i < 0 ? 0 : S[i].z0, room));
      this.box(a.x1 - a.x0 - 0.02, 0.03, a.z1 - a.z0 - 0.02, o?.waterColor ?? mix(P.water, P.algaeGreen, 0.35), { at: [(a.x0 + a.x1) / 2, -water - 0.03, (a.z0 + a.z1) / 2], mat: 'glass', jitter: false });
    }
    // the cut, with a paved margin over its sloping edge
    this.dig([[-w / 2 - m, -d / 2 - m], [w / 2 + m, -d / 2 - m], [w / 2 + m, d / 2 + m], [-w / 2 - m, d / 2 + m]], depth + 0.4, { slope: Math.min(1.5, m - 0.1), color: P.mud });
    const pave = o?.paving ?? tint(color, 0.04);
    for (const s of [1, -1]) {
      this.box(w + m * 2 + 0.3, 0.3, m + 0.15, pave, { at: [0, -0.22, s * (d / 2 + m / 2 + 0.075)], ...q(o) });
      this.box(m + 0.15, 0.3, d, pave, { at: [s * (w / 2 + m / 2 + 0.075), -0.22, 0], ...q(o) });
      deckHere(this, 0, s * (d / 2 + m / 2), w + m * 2, m, 0.08);
      deckHere(this, s * (w / 2 + m / 2), 0, m, d, 0.08);
    }
    if (o?.kerb) {
      const K = new Tris();
      for (const [i, s] of SIDES.entries()) if (!has(s)) {
        const a = (i * Math.PI) / 2, dist = (i % 2 ? w : d) / 2, hl = (i % 2 ? d : w) / 2;
        tbox(K, frame([Math.sin(a) * dist, 0.08, Math.cos(a) * dist], a), -hl, hl, 0, o.kerb, 0.02, 0.32, true, false);
      }
      put(this, K, color, o);
    }
    if (o?.burjR) {
      const B = new Tris(), r = o.burjR;
      for (const sx of [1, -1]) for (const sz of [1, -1]) {
        const x = sx * (w / 2 - r * 0.35), z = sz * (d / 2 - r * 0.35);
        burjT(B, x, z, r, -depth, 0.16);
        deckHere(this, x, z, r * 1.7, r * 1.7, 0.16);
      }
      put(this, B, tint(color, -0.02), o);
    }
  });
  return this;
}

Object.assign(Builder.prototype, { indoDome, shikhara, archway, arcade, pishtaq, chhatri, chhajja, jharokha, banglaRoof, minaret, jali, vedika, torana, kangura, ghatSteps, tank, bracketPillar });
