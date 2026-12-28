import { Builder, type Facing, type Opts } from './builder';
// mixed in after the Indian pieces: domes, arches and merlons are shared with them
import './indian';
import { archCurve, archOver, notched, openingOutline, type IndianArch } from './arches';
import { domeSection, scaled } from './domes';
import { flagMast } from './egyptian-props';
import { P, tint } from './palette';
import { mulberry32 } from './rng';
import {
  Bags, IDENT, SIDES, TAU, Tris, colliderHere, colorOf, courses, frame, jaliBars, place, put, q, runs, surf, tbox, tflat, tprism, turn,
  type Frame, type Side, type V, type V2,
} from './tris';

/**
 * Egyptian and Cairene building: battered walls with the roll and the hollow cornice, pylons, plant
 * columns, screen walls, pyramids, niched and wavy brick walls, mud vaults, domes and silos, wind
 * catchers, pigeon towers, striped masonry and turned-wood windows. Methods of `Builder` like the
 * rest. See docs/BUILDING_GUIDE.md, "Egyptian and Cairene building", and the exemplar
 * packages/region-egypt/src/extras/birth-house.ts. Minarets, domes, portals and merlons for Cairo
 * are options of the Indian methods (`minaret`, `indoDome`, `pishtaq`, `kangura`).
 */

// ------------------------------------------------------------------ options

/** How far each face leans in, as metres per metre of height: one figure, or front and back apart from the ends. */
export type Batter = number | { front?: number; back?: number; side?: number };

export interface WallPanel {
  /** Which face (default '+z'), and the middle of the panel's foot on it: x to the right as you look at that face, y up. */
  side?: Side;
  at: V2;
  w: number;
  h: number;
  /** One colour, or several repeated over a `grid`. */
  color: number | number[];
  /** Divide it into columns and rows of flat panels with a little wall showing between. */
  grid?: [number, number];
}

export interface CavettoOpts extends Opts {
  facing?: Facing;
  /** Wrap it round a box len × d (the size of the wall top): `at` is then the centre of that top. */
  d?: number;
  /** With `d`: the sides that have it (default all four). Corners between two of them are mitred. */
  only?: Side[];
  /** How far the top overhangs the wall (default 0.5 h). */
  reach?: number;
  /** The roll along its foot (default true), or its colour. It takes the lowest sixth of h. */
  roll?: boolean | number;
  /** Colours of the painted leaves on the hollow, repeated along it (none if not given), and the width of one (default 0.36 h, at least 0.16). */
  leaves?: number[];
  leafW?: number;
  /** A winged disc over a door, only as a flat lozenge with a round spot: true, or its colours, width and place along the front. */
  disc?: boolean | { color?: number; spot?: number; w?: number; x?: number };
  /** Close the top (default true). With `d`, false leaves the middle open, so that the cornice stands round a roof like a parapet. */
  lid?: boolean;
  /** Fewer facets, for small or repeated ones. */
  low?: boolean;
}

export interface BatterDoor {
  w: number;
  h: number;
  /** Offset from the middle of the front, to the right. */
  x?: number;
  /** Colour seen in the opening (default a dark tint of the wall), or the colour of closed leaves. */
  color?: number;
  /** Depth of the reveal (default 0.5). */
  reveal?: number;
  /** Colour of the raised jambs and lintel (default a lighter tint; false for none). */
  frame?: number | false;
  /** A small hollow cornice over the lintel (default true), painted like the big one if `leaves` is given, and its disc. */
  cavetto?: boolean;
  disc?: CavettoOpts['disc'];
  /** Open right through to the back face: a gate. */
  through?: boolean;
}

export interface BatterWallOpts extends Opts {
  /** Lean of the faces (default 0.1, about 1 in 10, on all four). */
  batter?: Batter;
  /** The roll moulding down the corners (and, without a cornice, along the top): true or its colour. */
  torus?: boolean | number;
  torusR?: number;
  /** The hollow cornice ON TOP of h: true (default size), or its height. */
  cavetto?: boolean | number;
  cavettoOnly?: Side[];
  cavettoColor?: number;
  leaves?: number[];
  disc?: CavettoOpts['disc'];
  door?: BatterDoor;
  /** Flat panels of colour on the faces, for painted relief. Never figures. */
  panels?: WallPanel[];
  /** Bands of colour running round the block (or on `sides`): the height of the foot, the height of the band. */
  bands?: { y: number; h: number; color: number; sides?: Side[] }[];
  /** Draw the joints of the masonry courses this far apart (none by default). */
  courses?: number;
  /** Round off the top edge like a mastaba of brick, or leave it flat (default). */
  top?: number;
}

export interface PylonOpts extends Opts {
  batter?: Batter;
  /** The clear opening of the gate, and its colours: w (default about w / 9) and h (default 0.42 h). */
  gate?: { w?: number; h?: number; color?: number; leaf?: number; disc?: CavettoOpts['disc'] };
  /** Number of flagstaffs in all: 0 (default), 2, 4 or 8. Their height (default 1.3 h) and the pennants' colours. */
  masts?: 0 | 2 | 4 | 8;
  mastH?: number;
  mastColor?: number;
  pennants?: number[];
  torus?: boolean | number;
  /** Height of the cornice (default 0.1 h, between 0.45 and 1.5 m) and its painted leaves. */
  cavetto?: number;
  leaves?: number[];
  /** Flat panels of colour on the fronts of the towers, between the flagstaffs: the colours, repeated. */
  relief?: number[];
  courses?: number;
  /** Height of a parapet round the tops of the towers (none by default). */
  parapet?: number;
  /** Small windows high in the front that light the stairs (default true for h over 8). */
  slots?: boolean;
  /** Make the two towers solid for walkers and the gate passable. */
  collide?: boolean;
}

export type EgyptColumnForm =
  | 'papyrus-bud' | 'papyrus-open' | 'palm' | 'lotus' | 'composite' | 'hathor' | 'polygonal' | 'square' | 'tent-pole';

export interface EgyptColumnOpts extends Opts {
  /** Default 'papyrus-bud'. See the guide for which belongs to which century. */
  form?: EgyptColumnForm;
  /** Repeat it at every crossing of these lines (as `b.pillars` does), or round the edge only. */
  xs?: number[];
  zs?: number[];
  only?: 'perimeter';
  /** The low round disc it stands on: false for none, or its colour (default true; none for 'square' and 'tent-pole'). */
  base?: boolean | number;
  /** Height of the square block between capital and beam (default by form: tall for 'composite'); 0 for none. */
  abacus?: number;
  /** Colour of the capital, a second one for its alternate parts, and of the abacus. */
  capColor?: number;
  capColor2?: number;
  abacusColor?: number;
  /** Colours of the ties round the neck, from the lowest up. */
  bands?: number[];
  /** A broad painted band round the middle of the shaft. */
  shaftBand?: number;
  /** 'polygonal': 8 or 16 (default) sides. */
  sides?: 8 | 16;
  /** Which of the five 'composite' capitals: a row or grid counts on from it, so that neighbours differ. */
  variety?: number;
  /** Under about 60 triangles, for halls full of them and rows seen from far off. */
  low?: boolean;
}

export interface ScreenWallOpts extends Opts {
  facing?: Facing;
  t?: number;
  /** Centres of the columns along the wall: a panel is built between each two, `gap` clear of their centres (the shaft's radius less a little). `len` is then ignored. */
  xs?: number[];
  gap?: number;
  /** The bay with the doorway: true for the middle one, or its number. Without `xs` it is cut in the middle of `len`. */
  door?: boolean | number;
  doorW?: number;
  /** Height of the door jambs (default 1.65 h); their lintel is broken: only two stubs reach in from the sides. */
  doorH?: number;
  doorColor?: number;
  /** The row of plain blocks on top that stands for the frieze of cobras (default true), or its colour. */
  frieze?: boolean | number;
  leaves?: number[];
  /** A flat panel of colour on each face, as an outer and an inner colour. */
  panel?: number | [number, number];
}

export interface ObeliskOpts extends Opts {
  /** Width at the foot (default h / 9.5). */
  w?: number;
  /** Colour of the little pyramid on top (`P.giltElectrum` where it was sheathed). */
  tip?: number;
  /** Height of the plinth (default 0.09 h; it is part of h) and its colour. */
  plinth?: number;
  plinthColor?: number;
  /** Colour of a column of plain strokes down each face. */
  marks?: number;
}

export interface EgyptPyramidOpts extends Opts {
  /** 'stepped' or 'smooth' (default). */
  form?: 'stepped' | 'smooth';
  /** 'stepped': number of steps (default 3) and the lean of the risers (default 0.16). */
  steps?: number;
  batter?: number;
  /** Colour of the capstone, and its height as a fraction of h (default 0.16). */
  capstone?: number;
  capH?: number;
  /** A small niche in the front face: true or the colour inside it. */
  niche?: boolean | number;
  /** 0 to 1: robbed and weathered, its top gone and its foot in rubble. */
  ruin?: number;
  rubble?: number;
  /** Depth of the plan if it is not square. */
  d?: number;
}

export interface NicheWallOpts extends Opts {
  facing?: Facing;
  /** Wrap it round a solid block len × d: `at` is the centre of its foot. */
  d?: number;
  only?: Side[];
  /** Distance between niches (default 1.7). */
  pitch?: number;
  /** Depth of the innermost recess (default 0.24 of the pitch). */
  depth?: number;
  /** Compound niches, a recess within a recess (default), or 'simple' ones at half the cost. */
  niche?: 'compound' | 'simple';
  /** Height of the plain foot and of the plain band over the niches (default 0.35 and 0.1 h). */
  foot?: number;
  head?: number;
  /** Colours painted on the piers and in the recesses, in turn. */
  paint?: number[];
  batter?: number;
  topColor?: number;
}

export interface WavyWallOpts extends Opts {
  /** Length of a section (default 9). */
  section?: number;
  /** How far the courses sag or swell in the middle of a section (default 0.055 h). */
  wave?: number;
  batter?: number;
  /** Colour of the shaded joints between groups of courses (default a darker tint). */
  joint?: number;
  /** A gap in the wall, or a stone gate standing in it: `at` along the wall, w the clear opening, and with `stone` a gate of that colour, `h` high. */
  gate?: { at?: number; w?: number; h?: number; stone?: number; leaves?: number[]; disc?: CavettoOpts['disc'] };
  /** 0 to 1: the top worn down to an uneven line. */
  ruin?: number;
  /** Half the triangles, for the far sides of a precinct. */
  low?: boolean;
  /** Make it solid for walkers, open at the gate. */
  collide?: boolean;
}

export interface VaultEnd {
  kind?: 'open' | 'wall' | 'door' | 'window';
  /** Size of the door or window. */
  w?: number;
  h?: number;
  color?: number;
  shape?: IndianArch;
}

export interface BrickVaultOpts extends Opts {
  axis?: 'x' | 'z';
  /** 'parabolic' (the Nubian vault, default), 'round' or 'pointed'. */
  profile?: 'parabolic' | 'round' | 'pointed';
  /** Number of vaults side by side (default 1). Each is w wide over all, so the row is n × w. */
  n?: number;
  /** Height of the walls they stand on (default 0) and thickness of wall and vault (default 0.3). */
  walls?: number;
  t?: number;
  /** The end facing +Z and the one behind (default 'open' and 'wall'). */
  front?: VaultEnd | VaultEnd['kind'];
  back?: VaultEnd | VaultEnd['kind'];
  /** Show this many of the leaning rings of bricks as low ribs. */
  rings?: number;
  wallColor?: number;
  low?: boolean;
}

export interface MudDomeOpts extends Opts {
  /** 'hemisphere', 'pointed' or 'parabolic' (tall, the Nubian and Fathy dome; the default). */
  profile?: 'hemisphere' | 'pointed' | 'parabolic';
  /** Height of the dome as a multiple of its radius (default 0.95, 1.15 and 1.45). */
  rise?: number;
  /**
   * How the square becomes round: 'octagon' (a low eight-sided drum over squinches, default), 'horns' (the
   * same with hollow sides and upturned points, as on the Fatimid tombs of Aswan), 'stepped' (corners
   * cut back in steps: Mamluk stone) or 'none' (the dome sits straight on the walls).
   */
  zone?: 'octagon' | 'horns' | 'stepped' | 'none';
  zoneH?: number;
  /** Number of flutes round the dome. */
  ribs?: number;
  domeColor?: number;
  /** Rows of small vents or pottery tubes in the dome (none by default). */
  vents?: number;
  /** An opening in the faces: on which sides (default the front), its shape and size. `through` leaves all of them open: a canopy tomb. */
  opening?: false | { sides?: Side[]; shape?: IndianArch; w?: number; h?: number; sill?: number; color?: number; through?: boolean };
  /** A small knob on the crown. */
  finial?: boolean | number;
  /** Lean of the walls (default 0.02). */
  batter?: number;
  low?: boolean;
}

export interface MalqafOpts extends Opts {
  /** The side it opens to, which should be the plot's north. */
  facing?: Facing;
  /** 'scoop' (a box with a sloping lid, default) or 'vent' (the low triangular roof vent of a New Kingdom house). */
  kind?: 'scoop' | 'vent';
  d?: number;
  /** Colour of the timber bars across the mouth. */
  bars?: number;
}

export interface PigeonTowerOpts extends Opts {
  /** 'round' (default) or 'square'. */
  form?: 'round' | 'square';
  /** Several towers built together. */
  cluster?: number;
  top?: 'dome' | 'flat';
  /** Radius at the top as a fraction of r (default 0.62). */
  taper?: number;
  /** Rows of perches (default about one to every 0.9 m) and their colour. */
  rows?: number;
  perch?: number;
  /** Colour of painted bands (the upper part is often whitewashed), or none. */
  bands?: number;
  low?: boolean;
}

export interface SiloOpts extends Opts {
  /** 'beehive' (a round granary, default) or 'bin' (the big jar-shaped mud bin of a village house). */
  form?: 'beehive' | 'bin';
  /** The hatch near the top and the little door at the foot (default true). */
  hatch?: boolean;
  door?: boolean;
  segs?: number;
}

export interface MudRoofOpts extends Opts {
  /** How far the ends of the palm logs show (default 0.2) and the distance between them (default 0.55); the sides they show on (default front and back). */
  logs?: number;
  spacing?: number;
  only?: Side[];
  logColor?: number;
  /** Height of the parapet (default 0.35; 0 for none). */
  parapet?: number;
  t?: number;
}

export interface AblaqOpts extends Opts {
  facing?: Facing;
  /** Height of a course (default 0.42; not below 0.3, or it shimmers far off). */
  course?: number;
  /** Stripe all four sides of a box w × d, h high; `at` is then the centre of its foot. The box itself is drawn too. */
  d?: number;
  /** An opening in the middle for the stripes to stop at: its width, height and shape, with striped voussoirs round it. */
  open?: { w: number; h: number; shape?: IndianArch; color?: number };
}

export interface MashrabiyaOpts extends Opts {
  facing?: Facing;
  /** 'bobbin' (crossing bars with a turned bead at each crossing, default) or 'diagonal' (cheaper). */
  pattern?: 'bobbin' | 'diagonal';
  cell?: number;
  /** What is seen through it (default `P.windowDark`: some are lit at night), or null for none. */
  backing?: number | null;
  /** The little projecting niche for the water jar (default false). */
  jar?: boolean;
  /** 'slope' (a sloping board hood, default), 'flat' or 'none'. */
  hood?: 'slope' | 'flat' | 'none';
  /** Height of the brackets under it (default 0.6 d; 0 for none). */
  bracketH?: number;
  bracketColor?: number;
}

declare module './builder' {
  interface Builder {
    /**
     * A block w × h × d (at the foot) whose faces lean in: the body of a pylon tower, shrine, mastaba, gate
     * or temple wall. A cornice stands on top of h: `batterTop` gives the size and height of the top.
     * 10 triangles plain, about 60 with the roll, 160 with roll and cornice.
     */
    batterWall(w: number, h: number, d: number, color: number, o?: BatterWallOpts): this;
    /**
     * The hollow cornice with the roll under it, h high in all, standing on a wall top. Straight: `at` is the
     * middle of its foot on the wall face, `len` its length. Round a block: give `d`. About 30 triangles a side.
     */
    cavetto(len: number, h: number, color: number, o?: CavettoOpts): this;
    /**
     * A temple front: two leaning towers and a lower gate between them. w is the width of the foot, h the
     * height to the top of the cornices, d the depth. About 450 triangles, 800 with flagstaffs and panels.
     */
    pylon(w: number, h: number, d: number, color: number, o?: PylonOpts): this;
    /** An Egyptian column, r the radius of its shaft, h the height from the floor to the underside of the beam. 220 to 370 triangles, 50 to 80 `low`; the plain polygonal form 130, a square pier about 10. */
    egyptColumn(r: number, h: number, color: number, o?: EgyptColumnOpts): this;
    /** The half-height wall between the columns of a Ptolemaic or Roman front, h high to the top of its frieze. 150 to 300 triangles a bay with its frieze and painted cornice. */
    screenWall(len: number, h: number, color: number, o?: ScreenWallOpts): this;
    /** An obelisk h high in all, on its plinth. About 30 triangles. */
    obelisk(h: number, color: number, o?: ObeliskOpts): this;
    /** A stepped or smooth pyramid on a square of side w (`pyramid` is the plain pyramid roof). 30 to 60 triangles, about 400 ruined. */
    egyptPyramid(w: number, h: number, color: number, o?: EgyptPyramidOpts): this;
    /** A mud-brick wall face of tall recesses, the "palace facade", straight or round a block. 16 triangles a niche, 8 if 'simple'. */
    nicheWall(len: number, h: number, color: number, o?: NicheWallOpts): this;
    /** The brick enclosure wall of a temple, `len` along X, in sections whose courses sag and swell in turn. About 150 triangles a section, 60 `low`. */
    wavyWall(len: number, h: number, thick: number, color: number, o?: WavyWallOpts): this;
    /** A mud-brick barrel vault, or a row of them, w wide over all and rising h over its walls; it runs `len` along Z. 80 to 200 triangles each. */
    brickVault(w: number, len: number, h: number, color: number, o?: BrickVaultOpts): this;
    /** A cube w wide and h high with a dome on it. `mudDomeHeight` gives its full height. 400 to 620 triangles with a zone and an opening. */
    mudDome(w: number, h: number, color: number, o?: MudDomeOpts): this;
    /** A wind catcher on a roof, w wide and h high, its mouth towards `facing`. 15 to 60 triangles. */
    malqaf(w: number, h: number, color: number, o?: MalqafOpts): this;
    /** A pigeon tower of radius r at the foot. About 470 triangles, 60 `low`. */
    pigeonTower(r: number, h: number, color: number, o?: PigeonTowerOpts): this;
    /** A round mud granary, or a jar-shaped mud bin. 140 to 210 triangles. */
    silo(r: number, h: number, color: number, o?: SiloOpts): this;
    /** The flat roof of a mud house, w × d over the walls: palm logs showing under the edge, mud on top, a low parapet. `at` is the wall top. 8 triangles a log end. */
    mudRoof(w: number, d: number, color: number, o?: MudRoofOpts): this;
    /** Striped masonry on a wall face, or all round a box. 4 triangles a course. */
    ablaq(w: number, h: number, colorA: number, colorB: number, o?: AblaqOpts): this;
    /**
     * A window of turned wood: a bay projecting d from the wall on brackets, or with d = 0 a flat screen.
     * `at` is the middle of its floor on the wall. 400 to 800 triangles, a screen about 250.
     */
    mashrabiya(w: number, h: number, d: number, color: number, o?: MashrabiyaOpts): this;
  }
}

// ------------------------------------------------------------------ battered faces

type Four = [number, number, number, number]; // the four sides, in the order of SIDES

const batters = (v: Batter | undefined, dflt: number): Four => {
  if (typeof v === 'number' || v === undefined) {
    const n = v ?? dflt;
    return [n, n, n, n];
  }
  const s = v.side ?? 0;
  return [v.front ?? 0, s, v.back ?? 0, s];
};

/** One leaning face of a block: a point at x along it, y up and n out from it, and where its two edges are at a height. */
interface Face {
  p: Frame;
  x0: (y: number) => number;
  x1: (y: number) => number;
  /** Distance of the face from the middle at the ground, and its lean. */
  dist: number;
  bt: number;
}

function blockFaces(w: number, d: number, bt: Four): Face[] {
  return SIDES.map((_, i) => {
    const f = frame([0, 0, 0], (i * Math.PI) / 2);
    const dist = (i % 2 ? w : d) / 2, hl = (i % 2 ? d : w) / 2;
    const l = bt[(i + 3) % 4], r = bt[(i + 1) % 4];
    return { p: (x, y, n) => f(x, y, dist - bt[i] * y + n), x0: (y) => -hl + l * y, x1: (y) => hl - r * y, dist, bt: bt[i] };
  });
}

interface Hole { x0: number; x1: number; y0: number; y1: number }

/** A leaning face from the ground to H with rectangular holes left in it (their x ranges must not overlap). */
function pierced(T: Tris, F: Face, H: number, holes: Hole[]) {
  type Edge = (y: number) => number;
  const strip = (l: Edge, r: Edge, y0: number, y1: number) => {
    if (y1 - y0 > 1e-4) T.quad(F.p(l(y0), y0, 0), F.p(r(y0), y0, 0), F.p(r(y1), y1, 0), F.p(l(y1), y1, 0));
  };
  let left: Edge = F.x0;
  for (const h of [...holes].sort((a, b) => a.x0 - b.x0)) {
    const l: Edge = () => h.x0, r: Edge = () => h.x1;
    strip(left, l, 0, H);
    strip(l, r, 0, h.y0);
    strip(l, r, h.y1, H);
    left = r;
  }
  strip(left, F.x1, 0, H);
}

/** The sides, head and foot of a hole, going in to `deep` metres behind the foot of the face (an upright plane). */
function reveal(T: Tris, F: Face, h: Hole, deep: number, back?: Tris) {
  const o = (x: number, y: number) => F.p(x, y, 0), i = (x: number, y: number) => F.p(x, y, F.bt * y - deep);
  for (const x of [h.x0, h.x1]) T.quad(o(x, h.y0), i(x, h.y0), i(x, h.y1), o(x, h.y1));
  T.quad(o(h.x0, h.y1), o(h.x1, h.y1), i(h.x1, h.y1), i(h.x0, h.y1));
  if (h.y0 > 1e-4) T.quad(o(h.x0, h.y0), o(h.x1, h.y0), i(h.x1, h.y0), i(h.x0, h.y0));
  if (back) back.quad(i(h.x0, h.y0), i(h.x1, h.y0), i(h.x1, h.y1), i(h.x0, h.y1));
}

/** A flat rectangle on a leaning face, `up` proud of it. */
function plate(T: Tris, F: Face, x0: number, x1: number, y0: number, y1: number, up: number) {
  T.quad(F.p(x0, y0, up), F.p(x1, y0, up), F.p(x1, y1, up), F.p(x0, y1, up));
}

/** A raised slab on a leaning face, with its edges. */
function slabOn(T: Tris, F: Face, x0: number, x1: number, y0: number, y1: number, up: number) {
  plate(T, F, x0, x1, y0, y1, up);
  const e = (ax: number, ay: number, bx: number, by: number) => T.quad(F.p(ax, ay, up), F.p(bx, by, up), F.p(bx, by, 0), F.p(ax, ay, 0));
  e(x0, y0, x0, y1);
  e(x1, y0, x1, y1);
  e(x0, y1, x1, y1);
  if (y0 > 0.01) e(x0, y0, x1, y0);
}

/** Flat panels of colour, sunk in look: each has a thin line of shadow under its upper edge. */
function panelsOn(B: Bags, F: Face, p: WallPanel, up = 0.02) {
  const cols = Array.isArray(p.color) ? p.color : [p.color];
  const [nx, ny] = p.grid ?? [1, 1];
  const gx = nx > 1 ? Math.min(0.14, (p.w / nx) * 0.12) : 0, gy = ny > 1 ? Math.min(0.14, (p.h / ny) * 0.12) : 0;
  const cw = (p.w - gx * (nx - 1)) / nx, ch = (p.h - gy * (ny - 1)) / ny;
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const x = p.at[0] - p.w / 2 + i * (cw + gx), y = p.at[1] + j * (ch + gy);
    // a different run of colours on each row, so that they do not stand in columns
    const c = cols[(i + j * (cols.length > 2 ? 2 : 1)) % cols.length];
    const s = Math.min(0.05, ch * 0.08);
    plate(B.of(c), F, x, x + cw, y, y + ch - s, up);
    plate(B.of(tint(c, -0.13)), F, x, x + cw, y + ch - s, y + ch, up);
  }
}

/** A round bar between two points. */
function rod(T: Tris, p: V, r: V, rad: number, sides = 6) {
  for (let j = 0; j < sides; j++) {
    const c = (v: V, k: number): V => [v[0] + Math.sin((k / sides) * TAU) * rad, v[1], v[2] + Math.cos((k / sides) * TAU) * rad];
    T.quad(c(p, j), c(p, j + 1), c(r, j + 1), c(r, j));
  }
}

// ------------------------------------------------------------------ the hollow cornice

/** The profile of a cornice h high: [out from the wall, up]. Upright at the foot, then a quarter-hollow sweeping out to an upright fillet. */
function hollow(h: number, reach: number, y0: number, rows: number): V2[] {
  const fillet = (h - y0) * 0.2, H = h - y0 - fillet, th = 1.42;
  const pr: V2[] = [];
  for (let i = 0; i <= rows; i++) {
    const a = (i / rows) * th;
    pr.push([(reach * (1 - Math.cos(a))) / (1 - Math.cos(th)), y0 + (H * Math.sin(a)) / Math.sin(th)]);
  }
  return pr;
}

interface CavettoIn {
  reach?: number;
  roll?: number | false;
  leaves?: number[];
  leafW?: number;
  disc?: CavettoOpts['disc'];
  lid?: boolean;
  low?: boolean;
}

/** A cornice on the runs of `R` (as from `runs`), its foot at y. */
function cavettoT(B: Bags, color: number, R: ReturnType<typeof runs>, y: number, h: number, o: CavettoIn, box?: V2) {
  const rr = o.roll === false ? 0 : h * 0.085, y0 = rr * 2;
  const reach = o.reach ?? h * 0.5, rows = o.low ? 3 : 4;
  const pr = hollow(h, reach, y0, rows);
  const T = B.of(color);
  R.forEach(({ f, hl, mL, mR }, ri) => {
    const p = (s: number, out: number, v: number): V => f(s * hl + (s < 0 ? (mL ? s * out : 0) : mR ? s * out : 0), y + v, out);
    // the hollow, whole or as a row of painted leaves
    const n = o.leaves ? Math.max(3, Math.round((hl * 2) / (o.leafW ?? Math.max(0.16, h * 0.36)))) : 1;
    for (let j = 0; j < n; j++) {
      const a = -1 + (2 * j) / n, c = -1 + (2 * (j + 1)) / n;
      const bag = o.leaves ? B.of(o.leaves[j % o.leaves.length]) : T;
      for (let i = 0; i < rows; i++) bag.quad(p(a, pr[i][0], pr[i][1]), p(c, pr[i][0], pr[i][1]), p(c, pr[i + 1][0], pr[i + 1][1]), p(a, pr[i + 1][0], pr[i + 1][1]));
    }
    // the upright fillet along the top, standing a little forward
    const e = pr[rows], out = e[0] + h * 0.03, L = B.of(tint(color, 0.03));
    L.quad(p(-1, e[0], e[1]), p(1, e[0], e[1]), p(1, out, e[1]), p(-1, out, e[1]));
    L.quad(p(-1, out, e[1]), p(1, out, e[1]), p(1, out, h), p(-1, out, h));
    L.quad(p(-1, out, h), p(1, out, h), p(1, 0, h), p(-1, 0, h));
    // round an open roof, its upright inner face
    if (o.lid === false) T.quad(p(-1, 0, 0), p(1, 0, 0), p(1, 0, h), p(-1, 0, h));
    // the ends of a run that does not turn a corner
    const cut: V2[] = [[0, y0], ...pr, [out, e[1]], [out, h], [0, h]];
    for (const [s, m] of [[-1, mL], [1, mR]] as const) if (!m) tflat(T, (u, v, w) => p(w, u, v), cut.slice(1), s);
    if (rr) {
      const K = B.of(typeof o.roll === 'number' ? o.roll : tint(color, 0.02));
      const m = o.low ? 4 : 5, c = (k: number): V2 => [Math.sin((k / m) * Math.PI) * rr * 1.5, rr - Math.cos((k / m) * Math.PI) * rr];
      for (let k = 0; k < m; k++) {
        const [a0, b0] = c(k), [a1, b1] = c(k + 1);
        K.quad(p(-1, a0, b0), p(1, a0, b0), p(1, a1, b1), p(-1, a1, b1));
      }
      for (const [s, mm] of [[-1, mL], [1, mR]] as const) if (!mm) tflat(K, (u, v, w) => p(w, u, v), Array.from({ length: m + 1 }, (_, k) => c(k)), s);
    }
    if (o.disc && ri === 0) {
      const d = o.disc === true ? {} : o.disc;
      const W = Math.min(d.w ?? h * 3.4, hl * 1.7), x0 = d.x ?? 0;
      // a point on the hollow at a share of its height, a hair in front of it
      const at = (x: number, t: number, up: number): V => {
        const s = Math.max(0, Math.min(1, t)) * rows, i = Math.min(rows - 1, Math.floor(s)), g = s - i;
        return f(x0 + x, y + pr[i][1] + (pr[i + 1][1] - pr[i][1]) * g - up * 0.4, pr[i][0] + (pr[i + 1][0] - pr[i][0]) * g + up);
      };
      const wing = B.of(d.color ?? P.egyptianBlue), spot = B.of(d.spot ?? P.reliefRed);
      const m = 5, half = (i: number) => (W / 2) * Math.sin((i / m) * Math.PI) ** 0.8, row = (i: number) => 0.16 + (0.68 * i) / m;
      for (let i = 0; i < m; i++) wing.quad(at(-half(i), row(i), 0.025), at(half(i), row(i), 0.025), at(half(i + 1), row(i + 1), 0.025), at(-half(i + 1), row(i + 1), 0.025));
      const rd = h * 0.24;
      for (let k = 0; k < 8; k++) {
        const e = (j: number): V => at(Math.sin((j / 8) * TAU) * rd, 0.5 + Math.cos((j / 8) * TAU) * 0.33, 0.06);
        spot.tri(e(k), e(k + 1), at(0, 0.5, 0.075));
      }
    }
  });
  if (box && o.lid !== false) B.of(tint(color, 0.03)).quad([-box[0] / 2, y + h, box[1] / 2], [box[0] / 2, y + h, box[1] / 2], [box[0] / 2, y + h, -box[1] / 2], [-box[0] / 2, y + h, -box[1] / 2]);
}

function cavetto(this: Builder, len: number, h: number, color: number, o?: CavettoOpts): Builder {
  const B = new Bags();
  const roll = o?.roll === false ? false : typeof o?.roll === 'number' ? o.roll : undefined;
  cavettoT(B, color, runs(len, o?.d, o?.only), 0, h, { ...o, roll }, o?.d === undefined ? undefined : [len, o.d]);
  place(this, o, () => B.flush(this, o));
  return this;
}

/** The usual height of a cornice on a wall h high. */
const cornice = (h: number, v: boolean | number | undefined): number => (typeof v === 'number' ? v : v ? Math.max(0.32, Math.min(1.5, h * 0.12)) : 0);

/** The top of a `batterWall`: its width and depth there, and its height with the cornice. Give the same options. */
export function batterTop(w: number, h: number, d: number, o?: BatterWallOpts): { w: number; d: number; y: number } {
  const b = batters(o?.batter, 0.1);
  return { w: w - (b[1] + b[3]) * h, d: d - (b[0] + b[2]) * h, y: h + cornice(h, o?.cavetto) + (o?.top ?? 0) };
}

/** A block with all its dressing into bags. `extra` holes are cut in the front and left for the caller to line. */
function battered(B: Bags, w: number, h: number, d: number, color: number, o: BatterWallOpts, extra: Hole[] = []): Face[] {
  const bt = batters(o.batter, 0.1);
  const F = blockFaces(w, d, bt), T = B.of(color);
  const ch = cornice(h, o.cavetto);
  const door = o.door;
  const hole: Hole | null = door ? { x0: (door.x ?? 0) - door.w / 2, x1: (door.x ?? 0) + door.w / 2, y0: 0, y1: door.h } : null;
  F.forEach((f, i) => {
    const back = hole && door!.through && i === 2 ? [{ x0: -hole.x1, x1: -hole.x0, y0: 0, y1: hole.y1 }] : [];
    pierced(T, f, h, i === 0 ? [...(hole ? [hole] : []), ...extra] : back);
  });
  const tw = w - (bt[1] + bt[3]) * h, td = d - (bt[0] + bt[2]) * h, cx = ((bt[3] - bt[1]) * h) / 2, cz = ((bt[2] - bt[0]) * h) / 2;
  const L: V = [cx, h, cz];
  if (o.top) {
    // a brick mastaba's top: rounded off towards the edges
    const n = 3, e = Math.min(tw, td) * 0.42;
    const ring = (i: number): V[] => {
      const a = (i / n) * (Math.PI / 2), s = e * (1 - Math.cos(a)), y = h + o.top! * Math.sin(a);
      return [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([sx, sz]) => [L[0] + sx * (tw / 2 - s), y, L[2] + sz * (td / 2 - s)] as V);
    };
    for (let i = 0; i < n; i++) {
      const a = ring(i), c = ring(i + 1);
      for (let k = 0; k < 4; k++) T.quad(a[k], a[(k + 1) % 4], c[(k + 1) % 4], c[k]);
    }
    const c = ring(n);
    T.quad(c[0], c[1], c[2], c[3]);
  } else T.quad([L[0] - tw / 2, h, L[2] + td / 2], [L[0] + tw / 2, h, L[2] + td / 2], [L[0] + tw / 2, h, L[2] - td / 2], [L[0] - tw / 2, h, L[2] - td / 2]);
  if (o.courses) {
    const J = B.of(tint(color, -0.055)), n = Math.round(h / o.courses);
    for (let k = 1; k < n; k++) for (const [i, f] of F.entries()) {
      const y = (h * k) / n, e = 0.028;
      // broken at the openings of the front
      const cuts = i === 0 ? [...(hole ? [hole] : []), ...extra].filter((q0) => y > q0.y0 && y < q0.y1).sort((a, b) => a.x0 - b.x0) : [];
      let x = f.x0(y);
      for (const c of cuts) {
        plate(J, f, x, c.x0, y - e, y + e, 0.012);
        x = c.x1;
      }
      if (!(i === 2 && door?.through && y < door.h)) plate(J, f, x, f.x1(y), y - e, y + e, 0.012);
    }
  }
  const torus = colorOf(o.torus, tint(color, 0.02));
  if (torus !== undefined) {
    const r = o.torusR ?? Math.max(0.045, Math.min(0.17, h * 0.019)), K = B.of(torus);
    for (const [k, f] of F.entries()) {
      const a = f.p(f.x1(0), 0, 0), c = f.p(f.x1(h), h, 0);
      // no roll where the block stands upright against another (both faces square)
      if (bt[k] === 0 && bt[(k + 1) % 4] === 0 && o.torus === undefined) continue;
      rod(K, a, c, r);
    }
    if (!ch) for (const f of F) {
      const a = f.p(f.x0(h), h, 0), c = f.p(f.x1(h), h, 0);
      for (let k = 0; k < 5; k++) {
        const e = (v: V, j: number): V => {
          const u = -0.6 + (j / 5) * Math.PI * 1.35, out = Math.cos(u) * r, up = Math.sin(u) * r;
          const n0 = f.p(0, 0, 1), n1 = f.p(0, 0, 0);
          return [v[0] + (n0[0] - n1[0]) * out, v[1] + up, v[2] + (n0[2] - n1[2]) * out];
        };
        K.quad(e(a, k), e(c, k), e(c, k + 1), e(a, k + 1));
      }
    }
  }
  for (const b of o.bands ?? []) SIDES.forEach((s, i) => {
    if (b.sides && !b.sides.includes(s)) return;
    const f = F[i], bag = B.of(b.color), up = 0.018, y1 = b.y + b.h;
    const cut = i === 0 && hole && b.y < hole.y1 + 0.3 ? hole : null;
    const m = cut && door!.frame !== false ? door!.w * 0.24 : 0;
    const strip = (l: (y: number) => number, r: (y: number) => number) => bag.quad(f.p(l(b.y), b.y, up), f.p(r(b.y), b.y, up), f.p(r(y1), y1, up), f.p(l(y1), y1, up));
    if (cut) {
      strip(f.x0, () => cut.x0 - m);
      strip(() => cut.x1 + m, f.x1);
    } else strip(f.x0, f.x1);
  });
  for (const p of o.panels ?? []) panelsOn(B, F[SIDES.indexOf(p.side ?? '+z')], p);
  if (door && hole) {
    const f = F[0], inside = tint(color, -0.06);
    if (door.through) {
      // straight through to the face behind, which may lean too
      const N = B.of(inside), b = F[2];
      const front = (x: number, y: number) => f.p(x, y, 0), rear = (x: number, y: number) => b.p(-x, y, 0);
      for (const x of [hole.x0, hole.x1]) N.quad(front(x, 0), rear(x, 0), rear(x, door.h), front(x, door.h));
      N.quad(front(hole.x0, door.h), front(hole.x1, door.h), rear(hole.x1, door.h), rear(hole.x0, door.h));
    } else reveal(B.of(inside), f, hole, (door.reveal ?? 0.5) + f.bt * door.h * 0.5, B.of(door.color ?? tint(color, -0.42)));
    if (door.frame !== false) {
      const fc = door.frame ?? tint(color, 0.045), jw = door.w * 0.24, lh = door.h * 0.17, up = Math.max(0.05, door.w * 0.05);
      const J = B.of(fc);
      for (const g of door.through ? [f, F[2]] : [f]) {
        const m = g === f ? 1 : -1;
        for (const s of [1, -1]) {
          const e = m * (s > 0 ? hole.x1 : hole.x0), a = m * s;
          slabOn(J, g, a > 0 ? e : e - jw, a > 0 ? e + jw : e, 0, door.h, up);
        }
        const xa = Math.min(m * hole.x0, m * hole.x1) - jw, xb = Math.max(m * hole.x0, m * hole.x1) + jw;
        slabOn(J, g, xa, xb, door.h, door.h + lh, up);
        if (door.cavetto !== false) {
          // the small cornice stands on the lintel, on an upright base of its own
          const cy = door.h + lh, c0 = Math.max(0.16, door.h * 0.15);
          const g0: Frame = (x, y, z) => g.p((xa + xb) / 2 + x, cy, z + up);
          const F0: Frame = (x, y, z) => { const v = g0(x, 0, z); return [v[0], y, v[2]]; };
          cavettoT(B, fc, [{ f: F0, hl: (xb - xa) / 2, mL: false, mR: false }], cy, c0, { leaves: o.leaves, disc: m > 0 ? door.disc : undefined, low: true, leafW: c0 * 0.36 });
          // and fills the wedge that the lean of the wall leaves behind it
          const z = g.bt * c0 + 0.02;
          J.quad(F0(-(xb - xa) / 2, cy + c0, 0), F0((xb - xa) / 2, cy + c0, 0), F0((xb - xa) / 2, cy + c0, -z - up), F0(-(xb - xa) / 2, cy + c0, -z - up));
          for (const s of [1, -1]) J.quad(F0((s * (xb - xa)) / 2, cy, 0), F0((s * (xb - xa)) / 2, cy + c0, 0), F0((s * (xb - xa)) / 2, cy + c0, -z - up), F0((s * (xb - xa)) / 2, cy, -up));
        }
      }
    }
  }
  if (ch) {
    const R = runs(tw, td, o.cavettoOnly).map((r) => ({ ...r, f: ((x, y, z) => { const v = r.f(x, y, z); return [v[0] + L[0], v[1], v[2] + L[2]]; }) as Frame }));
    const C0 = new Bags();
    cavettoT(C0, o.cavettoColor ?? color, R, h, ch, { leaves: o.leaves, disc: o.disc, roll: torus === undefined ? undefined : torus });
    // the lid: the whole top, level with the fillet
    const T0 = C0.of(tint(o.cavettoColor ?? color, 0.03));
    T0.quad([L[0] - tw / 2, h + ch, L[2] + td / 2], [L[0] + tw / 2, h + ch, L[2] + td / 2], [L[0] + tw / 2, h + ch, L[2] - td / 2], [L[0] - tw / 2, h + ch, L[2] - td / 2]);
    // sides left without a cornice still need the wall behind it
    if (o.cavettoOnly) for (const [i, s] of SIDES.entries()) if (!o.cavettoOnly.includes(s)) {
      const f = F[i], a = f.p(f.x0(h), h, 0), c = f.p(f.x1(h), h, 0);
      T.quad(a, c, [c[0], h + ch, c[2]], [a[0], h + ch, a[2]]);
    }
    B.take(C0);
  }
  return F;
}

function batterWall(this: Builder, w: number, h: number, d: number, color: number, o?: BatterWallOpts): Builder {
  const B = new Bags();
  battered(B, w, h, d, color, o ?? {});
  place(this, o, () => B.flush(this, o));
  return this;
}

// ------------------------------------------------------------------ pylon

function pylon(this: Builder, w: number, h: number, d: number, color: number, o?: PylonOpts): Builder {
  const bt = batters(o?.batter, 0.09);
  const ch = o?.cavetto ?? Math.max(0.45, Math.min(1.5, h * 0.1));
  const H = h - ch;
  const gw = o?.gate?.w ?? Math.max(1.1, w / 9), gh = o?.gate?.h ?? h * 0.42;
  const gap = gw * 1.9; // at the ground: the opening and its jambs
  const tw = (w - gap) / 2, X = gap / 2 + tw / 2;
  const batter = { front: bt[0], back: bt[2], side: bt[1] };
  const masts = o?.masts ?? 0, per = masts / 2;
  const slots = o?.slots ?? h > 8;
  const torus = o?.torus ?? true;
  place(this, o, () => {
    const flat: Face[] = [];
    for (const s of [-1, 1]) {
      // ---- one tower: the grooves for its flagstaffs are cut into the front from the ground up
      const gW = Math.max(0.36, Math.min(1.0, tw * 0.085)), gy = H * 0.74;
      const cx = Array.from({ length: per }, (_, i) => (per === 1 ? 0 : -tw * 0.27 + (tw * 0.54 * i) / (per - 1)));
      const holes: Hole[] = cx.map((x) => ({ x0: x - gW / 2, x1: x + gW / 2, y0: 0, y1: gy }));
      const B = new Bags();
      const F = battered(B, tw, H, d, color, { batter, torus, courses: o?.courses, cavetto: ch, leaves: o?.leaves }, holes);
      flat.push(F[0]);
      const shade = B.of(tint(color, -0.12));
      for (const g of holes) reveal(shade, F[0], g, gW * 0.9 + bt[0] * gy * 0.35, shade);
      if (slots) for (const x of per ? cx : [-tw * 0.22, tw * 0.22]) {
        const y = H * 0.84, e = Math.max(0.1, gW * 0.28);
        plate(B.of(tint(color, -0.4)), F[0], x - e, x + e, y, y + e * 2.4, 0.02);
      }
      if (o?.relief) {
        // panels in the strips of wall between the grooves, over a plain foot
        const y0 = H * 0.13, y1 = H * 0.7;
        const edges = [F[0].x0(y1) + tw * 0.05, ...holes.flatMap((g) => [g.x0 - tw * 0.03, g.x1 + tw * 0.03]), F[0].x1(y1) - tw * 0.05];
        const rows = Math.max(2, Math.round((y1 - y0) / Math.max(0.9, H * 0.15)));
        for (let i = 0; i < edges.length; i += 2) {
          const pw = edges[i + 1] - edges[i];
          if (pw < 0.5) continue;
          const n = Math.max(1, Math.round(pw / (((y1 - y0) / rows) * 0.8)));
          const c = o.relief;
          panelsOn(B, F[0], { at: [(edges[i] + edges[i + 1]) / 2, y0], w: pw, h: y1 - y0, color: c.map((_, k) => c[(k + i + (s > 0 ? 1 : 0)) % c.length]), grid: [n, rows] });
        }
      }
      this.group({ at: [s * X, 0, 0] }, () => {
        B.flush(this, o);
        const mh = o?.mastH ?? h * 1.3;
        for (const x of cx) {
          // the mast stands in the mouth of its groove and leaves the leaning wall behind as it rises
          const z = d / 2 - gW * 0.36;
          flagMast(this, mh, [x, 0, z], { color: o?.mastColor, pennants: o?.pennants, r: Math.min(gW * 0.28, mh * 0.016) });
          const reach = z - (d / 2 - bt[0] * gy * 0.97);
          if (reach > 0) this.box(gW * 0.8, 0.16, reach + 0.3, o?.mastColor ?? P.cedarMast, { at: [x, gy * 0.97, z - reach / 2 + 0.1], jitter: false });
        }
        if (o?.parapet) {
          const t = batterTop(tw, H, d, { batter }), p = 0.3, e = 2 * ch * 0.5;
          for (const k of [1, -1]) {
            this.box(t.w + e, o.parapet, p, color, { at: [0, h, k * ((t.d + e) / 2 - p / 2)], jitter: false });
            this.box(p, o.parapet, t.d + e - p * 2, color, { at: [k * ((t.w + e) / 2 - p / 2), h, 0], jitter: false });
          }
        }
      });
      if (o?.collide) colliderHere(this, s * X, 0, tw, d);
    }
    // ---- the gate: a block of its own, wide enough at its top to close the widening gap between the towers
    const gH = Math.min(H * 0.8, gh * 1.3), gc = Math.max(0.35, gH * 0.13), W = gap + 2 * bt[1] * (gH + gc) + 0.1;
    this.batterWall(W, gH, d * 0.94 , color, {
      batter: { front: 0.03, back: 0.03, side: 0 }, cavetto: gc, cavettoOnly: ['+z', '-z'], leaves: o?.leaves, disc: o?.gate?.disc,
      door: { w: gw, h: gh, through: true, frame: o?.gate?.color, cavetto: false }, courses: o?.courses, ...q(o),
    });
    if (o?.gate?.leaf !== undefined) for (const s of [1, -1]) this.box(gw * 0.48, gh * 0.96, 0.12, o.gate.leaf, { at: [s * gw * 0.43, 0, -d * 0.1], rotY: s * 1.35, jitter: false });
  });
  return this;
}

// ------------------------------------------------------------------ columns

/** One column into bags, standing at (x, z) on y 0. */
function columnT(B: Bags, x: number, z: number, r: number, h: number, color: number, o: EgyptColumnOpts, variety: number) {
  const form = o.form ?? 'papyrus-bud', low = o.low ?? false;
  const cap = o.capColor ?? color, cap2 = o.capColor2 ?? tint(cap, o.capColor === undefined ? 0.035 : -0.07);
  const T = B.of(color), f = frame([x, 0, z], 0);
  const hasBase = o.base ?? !(form === 'square' || form === 'tent-pole');
  const bh = hasBase === false ? 0 : r * (form === 'polygonal' ? 0.25 : 0.42);
  const ABA: Record<EgyptColumnForm, V2> = { // height, half-width
    'papyrus-bud': [0.7, 0.86], 'papyrus-open': [0.7, 0.86], palm: [0.6, 0.86], lotus: [0.6, 0.72], composite: [1.6, 0.8], hathor: [0.35, 1.0], polygonal: [0.55, 1.06], square: [0, 1], 'tent-pole': [0, 1],
  };
  const ah = o.abacus ?? ABA[form][0] * r, aw = ABA[form][1] * r;
  const top = h - ah; // the head of the capital
  if (bh) {
    const K = B.of(typeof hasBase === 'number' ? hasBase : tint(color, 0.02)), R = r * 1.42;
    turn(K, [[R, 0], [R * 0.95, bh], [0, bh]], low ? 6 : 14, x, z);
  }
  if (ah > 0) tbox(B.of(o.abacusColor ?? color), f, -aw, aw, top, h, -aw, aw, true, true);
  const u = top - bh; // shaft and capital together
  /** The ties round the neck, just under the capital. */
  const ties = (y: number, rr: number, segs: number) => {
    const cs = o.bands ?? (low ? [] : [tint(color, -0.05)]);
    const t = Math.min(r * 0.2, (r * 0.9) / Math.max(1, cs.length));
    cs.forEach((c, i) => turn(B.of(c), [[rr * 1.045, 0], [rr * 1.045, t * 0.9]], segs, x, z, y - t * (cs.length - i)));
  };
  const middle = (rr: number, segs: number, mod?: (k: number) => number) => {
    if (o.shaftBand === undefined) return;
    surf(B.of(o.shaftBand), 1, segs, (i, k) => [rr * 1.02 * (mod ? mod(k) : 1), bh + u * (i ? 0.62 : 0.34)], x, z);
  };
  if (form === 'square') {
    turn(T, [[r * Math.SQRT2, bh], [r * Math.SQRT2, top], [0, top]], 4, x, z);
    if (o.bands) o.bands.forEach((c, i) => turn(B.of(c), [[r * 1.015 * Math.SQRT2, 0], [r * 1.015 * Math.SQRT2, r * 0.2]], 4, x, z, top - r * 0.24 * (o.bands!.length - i) - r * 0.2));
    if (o.shaftBand !== undefined) turn(B.of(o.shaftBand), [[r * 1.012 * Math.SQRT2, bh + u * 0.34], [r * 1.012 * Math.SQRT2, bh + u * 0.62]], 4, x, z);
    return;
  }
  if (form === 'polygonal') {
    const n = low ? 8 : (o.sides ?? 16);
    turn(T, [[r, bh], [r * 0.86, top]], n, x, z);
    if (o.bands) ties(top - r * 0.12, r * 0.875, n);
    middle(r * 0.94, n);
    return;
  }
  if (form === 'tent-pole') {
    // thin below and swelling towards the top, a turned pole copied in stone, with a bell upside down
    turn(T, [[r * 0.72, 0], [r * 1.0, u * 0.82], [r * 0.7, u * 0.84], [r * 1.35, u * 0.88], [r * 1.2, u * 0.98], [r * 0.7, top], [0, top]], low ? 6 : 10, x, z);
    return;
  }
  if (form === 'papyrus-bud' || form === 'lotus') {
    // a bundle of stems tied under the buds: eight for papyrus, four stout ones for lotus
    const stems = form === 'lotus' ? 4 : 8, segs = low ? 6 : stems * (form === 'lotus' ? 4 : 2);
    const groove = low ? undefined : form === 'lotus' ? (k: number) => [1, 0.97, 0.78, 0.97][k % 4] : (k: number) => (k % 2 ? 0.87 : 1);
    const ch = Math.min(u * 0.24, r * (form === 'lotus' ? 2.5 : 3.3)), ys = bh, yn = top - ch;
    const wob = (pr: V2[], bag: Tris) => surf(bag, pr.length - 1, segs, (i, k) => [pr[i][0] * (groove ? groove(k) : 1), pr[i][1]], x, z);
    // drawn in sharply at the foot, widest a little above it, then tapering
    wob(low ? [[r * 0.98, ys], [r * 0.8, yn]] : form === 'lotus' ? [[r * 0.98, ys], [r * 0.84, yn]] : [[r * 0.74, ys], [r * 1.02, ys + u * 0.08], [r * 0.82, yn]], T);
    if (!low && form === 'papyrus-bud') {
      // the sheath leaves painted or cut round the foot
      surf(B.of(o.capColor ?? tint(color, -0.035)), 1, 16, (i, k) => [i ? r * (k % 2 ? 1.04 : 0.93) : r * 1.0, ys + u * (i ? (k % 2 ? 0.05 : 0.17) : 0.04)], x, z);
    }
    middle(r * 0.95, segs, groove);
    ties(yn, r * 0.82, low ? 6 : 12);
    const bud: V2[] = low ? [[r * 0.86, yn], [r * 1.12, yn + ch * 0.22], [r * 0.7, top]] : form === 'lotus' ? [[r * 0.84, yn], [r * 1.16, yn + ch * 0.3], [r * 1.18, yn + ch * 0.45], [r * 0.7, top]] : [[r * 0.84, yn], [r * 1.12, yn + ch * 0.16], [r * 1.16, yn + ch * 0.28], [r * 0.74, top]];
    wob(bud, B.of(cap));
    if (!low) {
      // the sepals: pointed blades standing against the buds (spread wide for lotus)
      const n = stems, S = B.of(cap2), sp = form === 'lotus' ? 1.34 : 1.2;
      for (let i = 0; i < n; i++) {
        const a = ((i + (form === 'lotus' ? 0.5 : 0)) / n) * TAU, wd = (Math.PI / n) * 0.8;
        const p = (da: number, rr: number, y: number): V => [x + Math.sin(a + da) * rr, y, z + Math.cos(a + da) * rr];
        const y1 = yn + ch * (form === 'lotus' ? 0.78 : 0.5), ym = yn + ch * 0.24;
        const L = p(-wd, r * 0.86, yn), R = p(wd, r * 0.86, yn), M = p(0, r * 1.21, ym), E = p(0, r * sp, y1);
        S.tri(L, R, M);
        S.tri(L, M, E);
        S.tri(M, R, E);
      }
    }
    // the flat head under the abacus
    if (ah <= 0) turn(B.of(cap), [[r * 0.74, top], [0, top]], 8, x, z);
    return;
  }
  // ---- the round shaft of all the others
  const segs = low ? 6 : 12;
  if (form === 'hathor') {
    // a square block (its four sides were faces: here plain), a band under it, and a small shrine on top
    const ch = Math.min(u * 0.34, r * 3.9), yn = top - ch, b0 = ch * 0.5;
    turn(T, [[r, bh], [r * 0.88, yn]], segs, x, z);
    middle(r * 0.95, segs);
    ties(yn, r * 0.88, segs);
    const C = B.of(cap), D = B.of(cap2), s = Math.SQRT2;
    turn(C, [[r * 0.9 * s, yn], [r * 1.12 * s, yn + b0 * 0.12], [r * 1.08 * s, yn + b0], [0, yn + b0]], 4, x, z);
    turn(D, [[r * 1.15 * s, yn + b0 * 0.12], [r * 1.15 * s, yn + b0 * 0.3]], 4, x, z);
    const y1 = yn + b0, sh = ch - b0, w0 = r * 0.82;
    turn(C, low ? [[w0 * s, y1], [w0 * 0.94 * s, y1 + sh]] : [[w0 * s, y1], [w0 * 0.94 * s, y1 + sh * 0.7], [w0 * 0.94 * s, y1 + sh * 0.8], [w0 * 1.02 * s, y1 + sh * 0.92], [w0 * 1.2 * s, y1 + sh * 0.95], [w0 * 1.2 * s, y1 + sh], [0, y1 + sh]], 4, x, z);
    if (!low) for (let k = 0; k < 4; k++) {
      const g = frame([x, 0, z], (k * Math.PI) / 2), zz = w0 + 0.012;
      D.quad(g(-w0 * 0.42, y1, zz), g(w0 * 0.42, y1, zz), g(w0 * 0.38, y1 + sh * 0.56, w0 * 0.96 + 0.012), g(-w0 * 0.38, y1 + sh * 0.56, w0 * 0.96 + 0.012));
      B.of(tint(cap, -0.3)).quad(g(-w0 * 0.2, y1 + 0.01, zz + 0.012), g(w0 * 0.2, y1 + 0.01, zz + 0.012), g(w0 * 0.18, y1 + sh * 0.44, w0 * 0.97 + 0.024), g(-w0 * 0.18, y1 + sh * 0.44, w0 * 0.97 + 0.024));
    }
    return;
  }
  const ch = Math.min(u * 0.26, r * (form === 'palm' ? 3.2 : form === 'composite' ? 2.7 : 2.8)), yn = top - ch, rn = r * 0.84;
  turn(T, form === 'papyrus-open' && !low ? [[r * 0.84, bh], [r, bh + u * 0.05], [rn, yn]] : [[r, bh], [rn, yn]], segs, x, z);
  middle(r * 0.95, segs);
  ties(yn, rn, segs);
  /** A flaring cup of leaves or flowers: `lobes` waves round its rim, `deep` how far they are cut in. */
  const cup = (bag: Tris, y0: number, y1: number, ra: number, rb: number, lobes: number, deep: number, scallop: number, off: number, n: number, rows: number, bend: number, shut = true) => {
    // three points to a lobe: two for its broad round tip and one for the cleft beside it
    const wave = (k: number) => (lobes ? Math.pow(0.5 - 0.5 * Math.cos(((k / n) * lobes + off) * TAU), 1.6) : 0);
    surf(bag, rows + (shut ? 1 : 0), n, (i, k) => {
      const t = Math.min(1, i / rows), g = wave(k);
      // the last row closes the top under the abacus
      if (i > rows) return [0, y1 - (y1 - y0) * 0.05];
      return [(ra + (rb - ra) * Math.pow(t, bend)) * (1 - deep * g * Math.pow(t, 0.7)), y0 + (y1 - y0) * t * (1 - scallop * g * t)];
    }, x, z, 0, 0);
  };
  const C = B.of(cap), D = B.of(cap2);
  if (form === 'papyrus-open') {
    // a wide bell like an open umbel, with long pointed leaves up its foot
    cup(C, yn, top, rn, r * 2.0, 0, 0, 0, 0, low ? 6 : 16, low ? 2 : 4, 2.7, !low);
    if (!low) for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU, e = 0.3;
      const p = (da: number, t: number): V => {
        const rr = (rn + (r * 2.0 - rn) * Math.pow(t, 2.7)) * 1.03 + 0.01;
        return [x + Math.sin(a + da) * rr, yn + ch * t, z + Math.cos(a + da) * rr];
      };
      D.tri(p(-e, 0), p(e, 0), p(-e * 0.7, 0.35));
      D.tri(p(e, 0), p(e * 0.7, 0.35), p(-e * 0.7, 0.35));
      D.tri(p(-e * 0.7, 0.35), p(e * 0.7, 0.35), p(0, 0.74));
    }
    return;
  }
  if (form === 'palm') {
    // eight or nine fronds standing upright, their tips curling over
    if (low) {
      cup(C, yn, top, rn * 1.02, r * 1.5, 0, 0, 0, 0, 6, 2, 1.8, false);
      return;
    }
    const n = 9;
    const pr: V2[] = [[rn * 1.02, yn], [r * 0.98, yn + ch * 0.45], [r * 1.18, yn + ch * 0.78], [r * 1.45, yn + ch * 0.96], [r * 1.58, yn + ch * 0.9]];
    surf(C, 4, n * 2, (i, k) => {
      const g = k % 2; // the cleft between two fronds
      return [pr[i][0] * (g ? [1, 0.88, 0.8, 0.7, 0.62][i] : 1), pr[i][1] - (g ? ch * [0, 0, 0, 0.06, 0.02][i] : 0)];
    }, x, z, 0, 0);
    // a lighter rib up the back of each, and the shaded top
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU, e = 0.05;
      for (let j = 0; j < 2; j++) {
        const p = (da: number, m: number): V => [x + Math.sin(a + da) * (pr[m][0] + 0.02), pr[m][1], z + Math.cos(a + da) * (pr[m][0] + 0.02)];
        D.quad(p(-e, j), p(e, j), p(e, j + 1), p(-e, j + 1));
      }
    }
    turn(C, [[r * 1.12, top - ch * 0.08], [0, top]], 9, x, z);
    return;
  }
  // ---- composite: a bell built of tiers of flowers and leaves, five kinds
  if (low) {
    cup(variety % 2 ? D : C, yn, top, rn, r * 1.85, 0, 0, 0, 0, 6, 2, 1.9 + (variety % 3) * 0.3, false);
    return;
  }
  const v = ((variety % 5) + 5) % 5;
  const y = (t: number) => yn + ch * t;
  const th = 1 / 6; // starts each lobe on the edge of its tip
  if (v === 0) {
    // four great umbels with four small ones below, between them
    cup(D, y(0), y(0.5), rn, r * 1.5, 4, 0.34, 0.16, 0.5, 16, 2, 1.5, false);
    cup(C, y(0.1), y(1), rn * 0.98, r * 2.0, 4, 0.36, 0.05, 0, 16, 3, 2.1);
  } else if (v === 1) {
    // eight equal umbels over a collar of leaves
    cup(D, y(0), y(0.44), rn, r * 1.3, 8, 0.2, 0.34, 0.5, 16, 2, 1.3, false);
    cup(C, y(0.05), y(1), rn * 0.98, r * 1.92, 8, 0.24, 0.04, th, 24, 3, 2.3);
  } else if (v === 2) {
    // three tiers, one above another, each wider
    cup(D, y(0), y(0.38), rn, r * 1.26, 8, 0.2, 0.22, 0, 16, 1, 1.3, false);
    cup(C, y(0.2), y(0.68), rn, r * 1.58, 8, 0.2, 0.18, 0.5, 16, 1, 1.5, false);
    cup(D, y(0.4), y(1), r * 0.95, r * 1.92, 8, 0.22, 0.05, th, 24, 2, 1.7);
  } else if (v === 3) {
    // a plain open bell with a ring of tall pointed leaves
    cup(C, y(0), y(1), rn, r * 1.95, 0, 0, 0, 0, 16, 4, 2.6);
    cup(D, y(0), y(0.7), rn * 1.06, r * 1.42, 8, 0.1, 0.55, 0, 16, 2, 2.0, false);
  } else {
    // upright fronds gathered below into a tied bunch
    cup(D, y(0), y(0.5), rn, r * 1.16, 8, 0.12, 0.36, 0.5, 16, 2, 1.0, false);
    cup(C, y(0.08), y(1), rn * 0.98, r * 1.66, 8, 0.3, 0.07, th, 24, 3, 1.9);
  }
}

function egyptColumn(this: Builder, r: number, h: number, color: number, o?: EgyptColumnOpts): Builder {
  const xs = o?.xs ?? [0], zs = o?.zs ?? [0], B = new Bags();
  let n = o?.variety ?? 0;
  xs.forEach((x, i) => zs.forEach((z, j) => {
    if (o?.only === 'perimeter' && i > 0 && i < xs.length - 1 && j > 0 && j < zs.length - 1) return;
    columnT(B, x, z, r, h, color, o ?? {}, n);
    n += 1;
  }));
  place(this, o, () => B.flush(this, o));
  return this;
}

// ------------------------------------------------------------------ screen walls

function screenWall(this: Builder, len: number, h: number, color: number, o?: ScreenWallOpts): Builder {
  const t = o?.t ?? Math.max(0.24, h * 0.16);
  const fr = colorOf(o?.frieze ?? true, tint(color, 0.02));
  const fh = fr === undefined ? 0 : h * 0.13, ch = h * 0.16, body = h - fh - ch;
  const B = new Bags(), T = B.of(color);
  const bays: V2[] = [];
  const gap = o?.gap ?? 0;
  if (o?.xs) for (let i = 0; i + 1 < o.xs.length; i++) bays.push([o.xs[i] + gap, o.xs[i + 1] - gap]);
  else bays.push([-len / 2, len / 2]);
  const door = o?.door === undefined || o.door === false ? -1 : o.door === true ? Math.floor((bays.length - 1) / 2) : o.door;
  /** One stretch of the wall. */
  const panel = (a: number, b: number) => {
    if (b - a < 0.08) return;
    const c = (a + b) / 2, hw = (b - a) / 2;
    tbox(T, IDENT, a, b, 0, body, -t / 2, t / 2, true, false);
    const R = [1, -1].map((s) => ({ f: frame([c, 0, (s * t) / 2], s > 0 ? 0 : Math.PI), hl: hw, mL: false, mR: false }));
    cavettoT(B, color, R, body, ch, { leaves: o?.leaves, leafW: ch * 0.6, reach: ch * 0.42, low: true });
    T.quad([a, h - fh, t / 2], [b, h - fh, t / 2], [b, h - fh, -t / 2], [a, h - fh, -t / 2]);
    if (o?.panel !== undefined && hw > 0.35) {
      const [c1, c2] = Array.isArray(o.panel) ? o.panel : [o.panel, tint(o.panel, 0.08)];
      for (const { f } of R) {
        const m = Math.min(0.16, hw * 0.16), y0 = body * 0.14, y1 = body * 0.9;
        const pl = (bag: Tris, e: number, up: number) => bag.quad(f(-hw + m + e, y0 + e, up), f(hw - m - e, y0 + e, up), f(hw - m - e, y1 - e, up), f(-hw + m + e, y1 - e, up));
        pl(B.of(c1), 0, 0.018);
        pl(B.of(c2), Math.min(0.09, hw * 0.14), 0.03);
      }
    }
    if (fr !== undefined) {
      // the frieze: upright blocks, each a little narrower at the head
      const K = B.of(fr), n = Math.max(2, Math.round((hw * 2) / Math.max(0.16, fh * 0.85))), s = (hw * 2) / n, e = s * 0.37, zt = t * 0.5;
      for (let i = 0; i < n; i++) {
        const x = a + (i + 0.5) * s, y0 = h - fh, y1 = h;
        const p = (sx: number, sz: number, up: boolean): V => [x + sx * e * (up ? 0.7 : 1), up ? y1 : y0, sz * zt * (up ? 0.7 : 1)];
        for (const [ax, az, bx, bz] of [[-1, 1, 1, 1], [1, 1, 1, -1], [1, -1, -1, -1], [-1, -1, -1, 1]]) K.quad(p(ax, az, false), p(bx, bz, false), p(bx, bz, true), p(ax, az, true));
        K.quad(p(-1, 1, true), p(1, 1, true), p(1, -1, true), p(-1, -1, true));
      }
    }
  };
  bays.forEach(([a, b], i) => {
    if (i !== door) {
      panel(a, b);
      return;
    }
    // the doorway: tall jambs, and of the lintel only the two ends, so that a shrine could be carried through
    const c = (a + b) / 2, dw = Math.min(o?.doorW ?? (b - a) * 0.6, b - a - 0.3), jw = Math.min(0.42, Math.max(0.22, dw * 0.24)), jh = o?.doorH ?? h * 1.65;
    const J = B.of(o?.doorColor ?? tint(color, 0.035)), jt = t * 1.35, stub = dw * 0.2, lh = jh * 0.11, cc = jh * 0.1;
    panel(a, c - dw / 2 - jw);
    panel(c + dw / 2 + jw, b);
    for (const s of [1, -1]) {
      const x0 = c + (s * dw) / 2, x1 = x0 + s * jw, xi = x0 - s * stub;
      const lo = Math.min(x0, x1), hi = Math.max(x0, x1);
      tbox(J, IDENT, lo, hi, 0, jh, -jt / 2, jt / 2, true, false);
      tbox(J, IDENT, Math.min(xi, x0), Math.max(xi, x0), jh - lh, jh, -jt / 2, jt / 2, true, true);
      const a0 = Math.min(xi, x1), a1 = Math.max(xi, x1);
      cavettoT(B, o?.doorColor ?? tint(color, 0.035), [1, -1].map((e) => ({ f: frame([(a0 + a1) / 2, 0, (e * jt) / 2], e > 0 ? 0 : Math.PI), hl: (a1 - a0) / 2, mL: false, mR: false })), jh, cc, { leaves: o?.leaves, low: true, leafW: cc * 0.4 });
      J.quad([a0, jh + cc, jt / 2], [a1, jh + cc, jt / 2], [a1, jh + cc, -jt / 2], [a0, jh + cc, -jt / 2]);
      for (const x of [a0, a1]) J.quad([x, jh, -jt / 2], [x, jh, jt / 2], [x, jh + cc, jt / 2], [x, jh + cc, -jt / 2]);
    }
  });
  place(this, o, () => B.flush(this, o));
  return this;
}

// ------------------------------------------------------------------ obelisks and pyramids

function obelisk(this: Builder, h: number, color: number, o?: ObeliskOpts): Builder {
  const w = o?.w ?? h / 9.5, pl = o?.plinth ?? h * 0.09, s = Math.SQRT2;
  const tipH = w * 1.15, body = h - pl - tipH, wt = w * 0.68;
  const T = new Tris(), C = new Tris(), M = new Tris(), K = new Tris();
  if (pl > 0) {
    turn(K, [[w * 1.05 * s, 0], [w * 1.05 * s, pl * 0.3], [w * 0.8 * s, pl * 0.32], [w * 0.76 * s, pl], [0, pl]], 4);
  }
  turn(T, [[(w / 2) * s, pl], [(wt / 2) * s, pl + body]], 4);
  turn(C, [[(wt / 2) * s, pl + body], [0, h]], 4);
  if (o?.marks !== undefined) {
    // plain strokes of uneven length down the middle of each face: never writing
    const rnd = mulberry32(Math.round(h * 37) + 5);
    const F = blockFaces(w, w, batters((w - wt) / 2 / body, 0));
    for (const f of F) for (let y = body * 0.97; y > body * 0.1; y -= w * 0.36) {
      const e = w * (0.06 + rnd() * 0.12), c = (rnd() - 0.5) * w * 0.1, v = w * (0.05 + rnd() * 0.07);
      const p = (a: number, b: number): V => { const g = f.p(a, b, 0.012); return [g[0], g[1] + pl, g[2]]; };
      M.quad(p(c - e, y - v), p(c + e, y - v), p(c + e, y + v), p(c - e, y + v));
    }
  }
  place(this, o, () => {
    put(this, K, o?.plinthColor ?? color, o);
    put(this, T, color, o);
    put(this, C, o?.tip ?? color, o);
    put(this, M, o?.marks ?? color, o);
  });
  return this;
}

/** A ragged number between 0 and 1 for the corner (i, j) of a worn surface. */
const ragged = (i: number, j: number, s: number) => {
  const v = Math.sin(i * 127.1 + j * 311.7 + s * 74.7) * 43758.5453;
  return v - Math.floor(v);
};

function egyptPyramid(this: Builder, w: number, h: number, color: number, o?: EgyptPyramidOpts): Builder {
  const d = o?.d ?? w, stepped = o?.form === 'stepped', n = Math.max(1, Math.round(o?.steps ?? 3)), lean = o?.batter ?? 0.16;
  const T = new Tris(), C = new Tris(), N = new Tris(), R = new Tris(), L = new Tris();
  /** The share of the half-width left at each height, as a line from the foot up. */
  const line: V2[] = [];
  const m = Math.min(w, d) / 2;
  if (stepped) {
    const sh = h / n, inn = (lean * sh) / m, tread = (1 - 0.22 - inn * n) / Math.max(1, n - 0.0);
    let e = 1;
    for (let i = 0; i < n; i++) {
      line.push([e, i * sh], [e - inn, (i + 1) * sh]);
      e -= inn + tread;
    }
  } else line.push([1, 0], [0, h]);
  const ring = (k: number, y: number): V[] => {
    const c = m * (1 - k); // set in by the same distance on every side
    return [[-w / 2 + c, y, d / 2 - c], [w / 2 - c, y, d / 2 - c], [w / 2 - c, y, -d / 2 + c], [-w / 2 + c, y, -d / 2 + c]];
  };
  if (!o?.ruin) {
    const cut = o?.capstone !== undefined && !stepped ? h * (1 - (o.capH ?? 0.16)) : h;
    if (stepped) {
      line.forEach(([k, y], i) => {
        const a = ring(k, y), nx = line[i + 1];
        if (nx) {
          const c = ring(nx[0], nx[1]), bag = i % 2 ? L : T;
          for (let j = 0; j < 4; j++) bag.quad(a[j], a[(j + 1) % 4], c[(j + 1) % 4], c[j]);
        } else L.quad(a[0], a[1], a[2], a[3]);
      });
    } else {
      const a = ring(1, 0), c = ring(1 - cut / h, cut), tip = ring(0, h);
      for (let j = 0; j < 4; j++) {
        if (cut < h) {
          T.quad(a[j], a[(j + 1) % 4], c[(j + 1) % 4], c[j]);
          C.quad(c[j], c[(j + 1) % 4], tip[(j + 1) % 4], tip[j]);
        } else T.quad(a[j], a[(j + 1) % 4], tip[(j + 1) % 4], tip[j]);
      }
    }
    if (o?.niche) {
      // a little framed recess half way up the front, for a stela
      const s = m / h, y = h * 0.34, nw = Math.max(0.3, w * 0.12), nh = nw * 1.6, z = (v: number) => d / 2 - (stepped ? 0 : s * v) + 0.0;
      const f: Frame = (x, v, up) => [x, v, z(y) + up];
      tbox(T, f, -nw * 0.85, nw * 0.85, y - nw * 0.1, y + nh + nw * 0.35, -s * (nh + nw * 0.6), 0.06, false, true);
      N.quad(f(-nw / 2, y, 0.075), f(nw / 2, y, 0.075), f(nw / 2, y + nh, 0.075), f(-nw / 2, y + nh, 0.075));
    }
  } else {
    // ---- worn: the same outline drawn as a coarse net, its corners knocked in and its head gone
    const ru = Math.min(1, o.ruin), top = h * (1 - 0.32 * ru), per = 5, sd = this.seed;
    const kAt = (y: number) => {
      for (let i = 1; i < line.length; i++) if (line[i][1] >= y - 1e-6 && line[i][1] > line[i - 1][1]) {
        const [a, ya] = line[i - 1], [b, yb] = line[i];
        return a + ((b - a) * (y - ya)) / (yb - ya);
      }
      return 0;
    };
    const lv: V2[] = [];
    const steps = stepped ? n * 3 : 7;
    for (let i = 0; i <= steps; i++) {
      const y = (top * i) / steps;
      const k = kAt(y);
      if (stepped && i > 0 && Math.abs(kAt(Math.max(0, y - 1e-3)) - k) < 1e-6) lv.push([k, y]);
      else lv.push([k, y]);
    }
    const pt = (i: number, side: number, j: number): V => {
      const [k, y] = lv[i], R4 = ring(k, y), A = R4[side % 4], E = R4[(side + 1) % 4], u = j / per;
      // corners go first, and more towards the top
      const g = ragged(i, (((side * per + j) % (4 * per)) + 4 * per) % (4 * per), sd), c = u < 0.01 || u > 0.99 ? 1 : 0;
      const inn = 1 - ru * (0.05 + 0.16 * g + 0.1 * c) * (0.35 + (0.9 * i) / steps);
      return [(A[0] + (E[0] - A[0]) * u) * inn, i === 0 ? 0 : Math.max(0, y - ru * g * (h / steps) * 0.7), (A[2] + (E[2] - A[2]) * u) * inn];
    };
    for (let i = 0; i < steps; i++) for (let s = 0; s < 4; s++) for (let j = 0; j < per; j++) (ragged(i, s * per + j, sd + 3) < 0.3 ? L : T).quad(pt(i, s, j), pt(i, s, j + 1), pt(i + 1, s, j + 1), pt(i + 1, s, j));
    for (let s = 0; s < 4; s++) for (let j = 0; j < per; j++) T.tri(pt(steps, s, j), pt(steps, s, j + 1), [0, top * 0.985, 0]);
    // the skirt of fallen stone and sand round its foot
    for (let s = 0; s < 4; s++) for (let j = 0; j < per; j++) {
      const e = (jj: number, out: boolean): V => {
        const R4 = ring(1, 0), A = R4[s], E = R4[(s + 1) % 4], u = jj / per, g = ragged(s * per + jj === 4 * per ? 0 : s * per + jj, 9, sd);
        const k = out ? 1 + ru * (0.1 + 0.1 * g) : 0.84;
        return [(A[0] + (E[0] - A[0]) * u) * k, out ? 0.02 : h * ru * (0.1 + 0.12 * g), (A[2] + (E[2] - A[2]) * u) * k];
      };
      R.quad(e(j, true), e(j + 1, true), e(j + 1, false), e(j, false));
    }
  }
  place(this, o, () => {
    put(this, R, o?.rubble ?? P.desertGravel, o);
    put(this, T, color, o);
    put(this, L, tint(color, 0.03), o);
    put(this, C, o?.capstone ?? color, o);
    put(this, N, typeof o?.niche === 'number' ? o.niche : tint(color, -0.35), o);
  });
  return this;
}

// ------------------------------------------------------------------ niched and wavy walls

function nicheWall(this: Builder, len: number, h: number, color: number, o?: NicheWallOpts): Builder {
  const pitch = o?.pitch ?? 1.7, foot = o?.foot ?? 0.35, head = o?.head ?? h * 0.1, bt = o?.batter ?? 0.03;
  const B = new Bags(), T = B.of(color), y0 = foot, y1 = h - head;
  const box = o?.d !== undefined;
  const R = runs(len, o?.d, o?.only);
  R.forEach(({ f, hl, mL, mR }) => {
    const L = hl * 2, n = Math.max(1, Math.round((L - pitch * 0.4) / pitch)), p = L / n;
    const dp = o?.depth ?? p * 0.24, lean = (x: number, y: number) => (Math.abs(Math.abs(x) - hl) < 1e-6 ? x - Math.sign(x) * ((x < 0 ? mL : mR) ? bt * y : 0) : x);
    const at = (x: number, y: number, z: number): V => f(lean(x, y), y, z - bt * y);
    const face = (bag: Tris, xa: number, za: number, xb: number, zb: number) => bag.quad(at(xa, y0, za), at(xb, y0, zb), at(xb, y1, zb), at(xa, y1, za));
    // the plan of the face from left to right: pier, recess, pier
    const compound = (o?.niche ?? 'compound') === 'compound';
    const w1 = p * (compound ? 0.62 : 0.42), w2 = p * 0.28, d1 = compound ? dp * 0.5 : dp;
    let x = -hl;
    const paint = (i: number) => (o?.paint ? B.of(o.paint[i % o.paint.length]) : T);
    const shade = B.of(tint(color, -0.1));
    for (let i = 0; i < n; i++) {
      const c = -hl + (i + 0.5) * p, a = c - w1 / 2, b = c + w1 / 2;
      face(T, x, 0, a, 0);
      if (compound) {
        const a2 = c - w2 / 2, b2 = c + w2 / 2;
        face(T, a, 0, a, -d1);
        face(paint(i), a, -d1, a2, -d1);
        face(T, a2, -d1, a2, -dp);
        face(shade, a2, -dp, b2, -dp);
        face(T, b2, -dp, b2, -d1);
        face(paint(i), b2, -d1, b, -d1);
        face(T, b, -d1, b, 0);
      } else {
        face(T, a, 0, a, -d1);
        face(o?.paint ? paint(i) : shade, a, -d1, b, -d1);
        face(T, b, -d1, b, 0);
      }
      x = b;
    }
    face(T, x, 0, hl, 0);
    // the plain foot and head, the ledge at the foot of the recesses and the soffit over them
    T.quad(at(-hl, 0, 0), at(hl, 0, 0), at(hl, y0, 0), at(-hl, y0, 0));
    T.quad(at(-hl, y1, 0), at(hl, y1, 0), at(hl, h, 0), at(-hl, h, 0));
    if (foot > 0) T.quad(at(-hl, y0, 0), at(hl, y0, 0), f(hl - dp, y0, -dp), f(-hl + dp, y0, -dp));
    shade.quad(at(-hl, y1, 0), at(hl, y1, 0), f(hl - dp, y1, -dp), f(-hl + dp, y1, -dp));
    if (!box) B.of(o?.topColor ?? tint(color, 0.03)).quad(at(-hl, h, 0), at(hl, h, 0), f(hl, h, -dp - 0.3), f(-hl, h, -dp - 0.3));
  });
  if (box) {
    const X = len / 2 - bt * h, Z = o!.d! / 2 - bt * h;
    B.of(o?.topColor ?? tint(color, 0.03)).quad([-X, h, Z], [X, h, Z], [X, h, -Z], [-X, h, -Z]);
    // plain faces on the sides without niches
    if (o?.only) SIDES.forEach((s, i) => {
      if (o.only!.includes(s)) return;
      const F = blockFaces(len, o.d!, [bt, bt, bt, bt])[i];
      pierced(T, F, h, []);
    });
  }
  place(this, o, () => B.flush(this, o));
  return this;
}

function wavyWall(this: Builder, len: number, h: number, thick: number, color: number, o?: WavyWallOpts): Builder {
  const amp = o?.wave ?? h * 0.055, bt = o?.batter ?? 0.09, low = o?.low ?? false, ruin = o?.ruin ?? 0;
  const B = new Bags(), T = B.of(color), J = B.of(o?.joint ?? tint(color, -0.06)), U = B.of(tint(color, 0.03)), E = B.of(tint(color, -0.03));
  const g = o?.gate, gw = g ? (g.w ?? 3) : 0, gx = g?.at ?? 0;
  const jamb = g?.stone !== undefined ? Math.max(0.8, gw * 0.42) : 0; // masonry of the gate each side of the opening
  const stretches: V2[] = g ? [[-len / 2, gx - gw / 2 - jamb], [gx + gw / 2 + jamb, len / 2]] : [[-len / 2, len / 2]];
  const step = Math.min(0.3, thick * 0.08);
  let k = 0;
  place(this, o, () => {
    for (const [a, b] of stretches) {
      if (b - a < 0.3) continue;
      const n = Math.max(1, Math.round((b - a) / (o?.section ?? 9)));
      if (o?.collide) colliderHere(this, (a + b) / 2, 0, b - a, thick);
      for (let i = 0; i < n; i++, k++) {
        const x0 = a + ((b - a) * i) / n, x1 = a + ((b - a) * (i + 1)) / n, sgn = k % 2 ? 1 : -1;
        const half = thick / 2 + (k % 2 ? step : 0), C = ruin ? (low ? 8 : 10) : low ? 4 : 6;
        // groups of courses as broad bands with a thin shaded joint between
        const vs: [number, number][] = [];
        const G = low ? 2 : 4;
        for (let j = 0; j < G; j++) vs.push([j / G, (j + 0.88) / G], [(j + 0.88) / G, (j + 1) / G]);
        const X = (c: number) => x0 + ((x1 - x0) * c) / C;
        // two slow waves out of step, and only a little raggedness on top of them
        const worn = (c: number) => { const m = X(c) + this.seed * 7; return 1 - ruin * (0.3 + 0.16 * Math.sin(m * 0.47) + 0.12 * Math.sin(m * 1.13 + 2) + 0.1 * ragged(Math.round(X(c) * 3), 5, this.seed)); };
        const Y = (c: number, v: number) => {
          const u = (2 * c) / C - 1;
          return (v * h + amp * sgn * (1 - u * u) * Math.sqrt(v)) * (ruin ? 1 - (1 - worn(c)) * v * v : 1);
        };
        const pt = (c: number, v: number, s: number): V => {
          const y = Y(c, v);
          return [X(c), y, s * (half - bt * y)];
        };
        vs.forEach(([v0, v1], j) => {
          for (let c = 0; c < C; c++) for (const s of [1, -1]) (j % 2 ? J : T).quad(pt(c, v0, s), pt(c + 1, v0, s), pt(c + 1, v1, s), pt(c, v1, s));
        });
        for (let c = 0; c < C; c++) U.quad(pt(c, 1, 1), pt(c + 1, 1, 1), pt(c + 1, 1, -1), pt(c, 1, -1));
        // each section is a block of its own: its two ends
        for (const c of [0, C]) E.quad(pt(c, 0, 1), pt(c, 0, -1), pt(c, 1, -1), pt(c, 1, 1));
      }
    }
    B.flush(this, o);
    if (g?.stone !== undefined) {
      const gh = g.h ?? h * 1.02, dw = gw, dh = gh * 0.68, W = gw + jamb * 2, D = thick * 1.12;
      this.batterWall(W, gh * 0.89, D, g.stone, {
        at: [gx, 0, 0], batter: { front: 0.05, back: 0.05, side: 0 }, torus: true, cavetto: gh * 0.11, leaves: g.leaves, disc: g.disc,
        door: { w: dw, h: dh, through: true, cavetto: false }, ...q(o),
      });
      if (o?.collide) for (const s of [1, -1]) colliderHere(this, gx + s * (gw / 2 + jamb / 2), 0, jamb, D);
    }
  });
  return this;
}

// ------------------------------------------------------------------ vaults

/** The curve of a vault from the left springing over to the right, half-span a and rise h, in 2n steps. */
function vaultCurve(profile: 'parabolic' | 'round' | 'pointed', a: number, h: number, n: number): V2[] {
  if (profile === 'pointed') return archCurve('pointed', a, h, n);
  return Array.from({ length: 2 * n + 1 }, (_, i) => {
    const c = -Math.cos((i / (2 * n)) * Math.PI);
    return [c * a, h * (profile === 'round' ? Math.sqrt(Math.max(0, 1 - c * c)) : 1 - c * c)] as V2;
  });
}

function brickVault(this: Builder, w: number, len: number, h: number, color: number, o?: BrickVaultOpts): Builder {
  const n = Math.max(1, Math.round(o?.n ?? 1)), wh = o?.walls ?? 0, t = Math.min(w * 0.2, o?.t ?? 0.3), k = o?.low ? 3 : 5;
  const profile = o?.profile ?? 'parabolic';
  const outer = vaultCurve(profile, w / 2, h, k), inner = vaultCurve(profile, w / 2 - t, h - t * 0.8, k);
  const end = (e: BrickVaultOpts['front'], d: VaultEnd['kind']): VaultEnd => (typeof e === 'object' ? { kind: 'wall', ...e } : { kind: e ?? d });
  const B = new Bags(), wc = o?.wallColor ?? color, W = B.of(wc), V0 = B.of(color), Z = len / 2;
  const inside = B.of(tint(color, -0.16));
  for (let i = 0; i < n; i++) {
    const cx = (i - (n - 1) / 2) * w;
    for (let j = 0; j + 1 < outer.length; j++) {
      const [a, ya] = outer[j], [b, yb] = outer[j + 1];
      V0.quad([cx + a, wh + ya, Z], [cx + b, wh + yb, Z], [cx + b, wh + yb, -Z], [cx + a, wh + ya, -Z]);
    }
    let seen = false; // whether the inside can be looked into
    for (const [s, e] of [[1, end(o?.front, 'open')], [-1, end(o?.back, 'wall')]] as const) {
      const z = s * Z, f: Frame = (x, y, u) => [cx + x * s, y, z + s * u];
      if (e.kind === 'open') {
        seen = true;
        // the thickness of the shell and of the walls under it
        for (let j = 0; j + 1 < outer.length; j++) V0.quad(f(outer[j][0], wh + outer[j][1], 0), f(outer[j + 1][0], wh + outer[j + 1][1], 0), f(inner[j + 1][0], wh + inner[j + 1][1], 0), f(inner[j][0], wh + inner[j][1], 0));
        if (wh) for (const m of [1, -1]) W.quad(f((m * w) / 2, 0, 0), f(m * (w / 2 - t), 0, 0), f(m * (w / 2 - t), wh, 0), f((m * w) / 2, wh, 0));
        continue;
      }
      const top: V2[] = outer.map(([x, y]) => [x, wh + y]);
      const line: V2[] = wh ? [[-w / 2, 0], ...top, [w / 2, 0]] : top;
      if (e.kind === 'door') {
        const A = archOver(e.w ?? Math.min(0.9, w * 0.34), e.h ?? Math.min(1.9, (wh + h) * 0.62), { shape: e.shape ?? 'round' });
        const d = openingOutline(A, 0, 0).reverse(), r = Math.min(0.3, t);
        tflat(W, f, [...line, ...d], 0);
        for (let j = 0; j + 1 < d.length; j++) inside.quad(f(d[j][0], d[j][1], 0), f(d[j + 1][0], d[j + 1][1], 0), f(d[j + 1][0], d[j + 1][1], -r), f(d[j][0], d[j][1], -r));
        tflat(B.of(e.color ?? tint(wc, -0.4)), f, d, -r);
      } else {
        tflat(W, f, line, 0);
        if (e.kind === 'window') {
          const A = archOver(e.w ?? w * 0.16, e.h ?? w * 0.26, { shape: e.shape ?? 'round' });
          tflat(B.of(e.color ?? P.windowDark), f, openingOutline(A, 0, wh + h * 0.42), 0.02);
        }
      }
    }
    if (seen) {
      for (let j = 0; j + 1 < inner.length; j++) inside.quad([cx + inner[j][0], wh + inner[j][1], Z], [cx + inner[j + 1][0], wh + inner[j + 1][1], Z], [cx + inner[j + 1][0], wh + inner[j + 1][1], -Z], [cx + inner[j][0], wh + inner[j][1], -Z]);
      if (wh) for (const m of [1, -1]) inside.quad([cx + m * (w / 2 - t), 0, Z], [cx + m * (w / 2 - t), 0, -Z], [cx + m * (w / 2 - t), wh, -Z], [cx + m * (w / 2 - t), wh, Z]);
      // a closed far end seen from within
      if (end(o?.back, 'wall').kind !== 'open') tflat(inside, (x, y, u) => [cx + x, y, u], [...(wh ? [[-w / 2 + t, 0] as V2] : []), ...inner.map(([x, y]) => [x, wh + y] as V2), ...(wh ? [[w / 2 - t, 0] as V2] : [])], -Z + 0.03);
    }
    if (o?.rings) {
      // rings of bricks set leaning against the back wall
      const lean = h * 0.32, K = B.of(tint(color, 0.035)), rw = Math.min(0.22, (len / o.rings) * 0.3), up = 1.02;
      for (let r = 0; r < o.rings; r++) {
        const z = -Z + rw + ((len - rw * 2) * (r + 0.6)) / o.rings;
        const p = (j: number, u: number, m: number): V => {
          const [x, y] = outer[j];
          return [cx + x * m, wh + y * m + (m > 1 ? 0.012 : 0), Math.max(-Z, Math.min(Z, z + u - (lean * y) / h + lean * 0.4))];
        };
        for (let j = 0; j + 1 < outer.length; j++) {
          K.quad(p(j, 0, up), p(j + 1, 0, up), p(j + 1, rw, up), p(j, rw, up));
          for (const u of [0, rw]) K.quad(p(j, u, up), p(j + 1, u, up), p(j + 1, u, 0.99), p(j, u, 0.99));
        }
      }
    }
  }
  if (wh) for (const m of [1, -1]) W.quad([(m * n * w) / 2, 0, Z], [(m * n * w) / 2, 0, -Z], [(m * n * w) / 2, wh, -Z], [(m * n * w) / 2, wh, Z]);
  this.group({ at: o?.at, rotY: (o?.rotY ?? 0) + (o?.axis === 'x' ? Math.PI / 2 : 0), rot: o?.rot }, () => B.flush(this, o));
  return this;
}

// ------------------------------------------------------------------ domes on a cube

const MUD_RISE = { hemisphere: 0.95, pointed: 1.15, parabolic: 1.45 };
const zoneOf = (w: number, o?: MudDomeOpts) => ((o?.zone ?? 'octagon') === 'none' ? 0 : (o?.zoneH ?? w * (o?.zone === 'stepped' ? 0.2 : o?.zone === 'horns' ? 0.22 : 0.13)));
const domeR = (w: number, h: number, o?: MudDomeOpts) => (w / 2 - (o?.batter ?? 0.02) * h) * (o?.zone === 'horns' ? 0.84 : 0.9);

/** Height of a `mudDome` from the ground to the crown of its dome. Give the same options. */
export function mudDomeHeight(w: number, h: number, o?: MudDomeOpts): number {
  return h + zoneOf(w, o) + domeR(w, h, o) * (o?.rise ?? MUD_RISE[o?.profile ?? 'parabolic']);
}

function mudDome(this: Builder, w: number, h: number, color: number, o?: MudDomeOpts): Builder {
  const bt = o?.batter ?? 0.02, profile = o?.profile ?? 'parabolic', low = o?.low ?? w < 2.2;
  const B = new Bags(), T = B.of(color), dc = o?.domeColor ?? color;
  const op = o?.opening === false ? null : (o?.opening ?? {});
  const sides = op?.through ? SIDES : (op?.sides ?? ['+z']);
  const F = blockFaces(w, w, [bt, bt, bt, bt]);
  const W2 = w / 2 - bt * h; // half the width at the wall top
  const sill = op?.sill ?? 0;
  const A = op ? archOver(op.w ?? Math.min(w * (op.through ? 0.6 : 0.34), op.through ? 9 : 1.3), op.h ?? Math.min(h * 0.8, op.through ? 9 : 2.3), { shape: op.shape ?? 'round' }) : null;
  F.forEach((f, i) => {
    if (!A || !sides.includes(SIDES[i])) {
      pierced(T, f, h, []);
      return;
    }
    // the wall as an outline with the arch cut out of its foot; below a window, a plain strip
    const x0 = f.x0(0), x1 = f.x1(0);
    const pts = notched(x0, x1, sill, h, { ...A, ys: sill + A.ys }, [0]).map(([x, y]) => (Math.abs(Math.abs(x) - w / 2) < 1e-6 ? [x - Math.sign(x) * bt * y, y] : [x, y]) as V2);
    tflat(T, (u, v) => f.p(u, v, 0), pts, 0);
    if (sill > 0) T.quad(f.p(x0, 0, 0), f.p(x1, 0, 0), f.p(x1 - bt * sill, sill, 0), f.p(x0 + bt * sill, sill, 0));
    const line = openingOutline(A, 0, sill), t = op!.through ? Math.min(0.5, w * 0.12) : Math.min(0.3, w * 0.08);
    const N = B.of(tint(color, op!.through ? -0.04 : -0.08));
    for (let j = 0; j + 1 < line.length; j++) N.quad(f.p(line[j][0], line[j][1], 0), f.p(line[j + 1][0], line[j + 1][1], 0), f.p(line[j + 1][0], line[j + 1][1], -t), f.p(line[j][0], line[j][1], -t));
    if (op!.through) tflat(N, (u, v) => f.p(u, v, -t), notched(x0 + t, x1 - t, 0, h - 0.05, A, [0]), 0);
    else tflat(B.of(op!.color ?? tint(color, -0.42)), (u, v) => f.p(u, v, -t), line, 0);
  });
  T.quad([-W2, h, W2], [W2, h, W2], [W2, h, -W2], [-W2, h, -W2]);
  if (op?.through) T.quad([-W2, h - 0.06, W2], [W2, h - 0.06, W2], [W2, h - 0.06, -W2], [-W2, h - 0.06, -W2]);
  const zone = o?.zone ?? 'octagon', zh = zoneOf(w, o), r = domeR(w, h, o);
  const oct = 1 / Math.cos(Math.PI / 8);
  if (zone === 'octagon') turn(T, [[r * 1.05 * oct, h], [r * 1.03 * oct, h + zh], [r * 0.9 * oct, h + zh]], 8);
  else if (zone === 'horns') {
    // eight hollow sides whose corners run up into points
    const n = 8 * 4, R = W2 * 1.0;
    const bend = (k: number) => { const m = Math.abs(((k % 4) + 4) % 4 - 2) / 2; return m * m; }; // 1 at a corner, 0 in the middle of a side
    surf(T, 3, n, (i, k) => {
      const e = bend(k);
      if (i === 0) return [R * (0.94 + 0.1 * e), h];
      if (i === 1) return [R * (0.88 + 0.13 * e), h + zh * (0.55 + 0.1 * e)];
      if (i === 2) return [R * (0.9 + 0.22 * e * e), h + zh * (0.82 + 0.62 * e * e)];
      return [r * 0.98, h + zh * 0.86];
    }, 0, 0, 0, 4 / 2);
  } else if (zone === 'stepped') {
    // the corners of the square cut back in three steps until it is eight-sided
    const m = 3, c1 = W2 * (2 - Math.SQRT2);
    for (let i = 0; i < m; i++) {
      const c = (c1 * (i + 1)) / m, e = W2 * (1 - 0.012 * (i + 1)), y0 = h + (zh * i) / m, y1 = h + (zh * (i + 1)) / m;
      const pts: V2[] = [[-e + c, e], [e - c, e], [e, e - c], [e, -e + c], [e - c, -e], [-e + c, -e], [-e, -e + c], [-e, e - c]];
      for (let j = 0; j < 8; j++) {
        const a = pts[j], d = pts[(j + 1) % 8];
        T.quad([a[0], y0, a[1]], [d[0], y0, d[1]], [d[0], y1, d[1]], [a[0], y1, a[1]]);
      }
      tflat(T, (u, v, y) => [u, y, v], pts, y1);
    }
  }
  const y = h + zh, rise = o?.rise ?? MUD_RISE[profile], rows = low ? 4 : w < 5 ? 6 : 9;
  const sec: V2[] = profile === 'parabolic' ? Array.from({ length: rows + 1 }, (_, i) => {
    // steep sides, a full round crown: a catenary stood on end
    const c = Math.cos((i / rows) * (Math.PI / 2));
    return [c, rise * (1 - Math.pow(c, 2.3))] as V2;
  }) : domeSection(profile === 'pointed' ? 'pointed' : 'hemisphere', rise, 0, rows);
  const S = scaled(sec, r, r), ribs = o?.ribs ?? 0, segs = ribs ? ribs * 2 : low ? 10 : w < 5 ? 16 : 24;
  surf(B.of(dc), rows, segs, (i, k) => [S[i][0] * (ribs && k % 2 ? 0.88 : 1), S[i][1]], 0, 0, y);
  if (o?.vents) {
    const N = B.of(tint(dc, -0.45)), K = B.of(P.terracotta);
    for (let j = 0; j < o.vents; j++) {
      const t = 0.4 + (0.42 * j) / Math.max(1, o.vents), c = Math.sqrt(Math.max(0, 1 - t)), m = j % 2 ? 6 : 8;
      const at = (tt: number): V2 => { const s = tt * rows, i = Math.min(rows - 1, Math.floor(s)), g = s - i; return [S[i][0] + (S[i + 1][0] - S[i][0]) * g, S[i][1] + (S[i + 1][1] - S[i][1]) * g]; };
      const [rr, yy] = at(t * 0.95), e = Math.max(0.05, r * 0.045);
      void c;
      for (let i = 0; i < m; i++) {
        // a short tube of pottery let into the shell
        const a = ((i + 0.5 * (j % 2)) / m) * TAU, f = frame([Math.sin(a) * rr, y + yy, Math.cos(a) * rr], a);
        const q0 = (g: number, z: number): V => f(Math.sin((g / 5) * TAU) * e, Math.cos((g / 5) * TAU) * e, z);
        for (let g = 0; g < 5; g++) K.quad(q0(g, -e), q0(g + 1, -e), q0(g + 1, e * 1.4), q0(g, e * 1.4));
        for (let g = 1; g < 4; g++) N.tri(q0(0, e * 1.2), q0(g, e * 1.2), q0(g + 1, e * 1.2));
      }
    }
  }
  const fin = colorOf(o?.finial, dc);
  if (fin !== undefined) turn(B.of(fin), [[r * 0.1, 0], [r * 0.13, r * 0.08], [r * 0.05, r * 0.16], [0, r * 0.32]], 6, 0, 0, y + rise * r - r * 0.02);
  place(this, o, () => B.flush(this, o));
  return this;
}

// ------------------------------------------------------------------ on the roofs, and round about

function malqaf(this: Builder, w: number, h: number, color: number, o?: MalqafOpts): Builder {
  const B = new Bags(), T = B.of(color), D = B.of(tint(color, -0.42));
  const vent = o?.kind === 'vent', d = o?.d ?? w * (vent ? 1.2 : 1), t = Math.min(0.14, w * 0.12), Z = d / 2, X = w / 2;
  const low = vent ? 0 : h * 0.3; // the height of the back
  const Y = (z: number) => low + (h - low) * ((z + Z) / d);
  for (const s of [1, -1]) {
    // the two cheeks, outside and in
    T.quad([s * X, 0, -Z], [s * X, 0, Z], [s * X, Y(Z), Z], [s * X, Y(-Z), -Z]);
    D.quad([s * (X - t), 0, -Z], [s * (X - t), 0, Z], [s * (X - t), Y(Z) - t, Z], [s * (X - t), Math.max(0, Y(-Z) - t), -Z]);
    T.quad([s * X, 0, Z], [s * (X - t), 0, Z], [s * (X - t), h, Z], [s * X, h, Z]);
  }
  if (low) T.quad([-X, 0, -Z], [X, 0, -Z], [X, low, -Z], [-X, low, -Z]);
  // the lid, lapping a little over its cheeks and lip
  const e = 0.05, L = B.of(tint(color, 0.035)), up = 0.07, z0 = -Z - e, z1 = Z + e * 2;
  const p = (x: number, z: number, v: number): V => [x, Y(z) + v, z];
  L.quad(p(-X - e, z0, up), p(X + e, z0, up), p(X + e, z1, up), p(-X - e, z1, up));
  D.quad(p(-X - e, z0, 0), p(X + e, z0, 0), p(X + e, z1, 0), p(-X - e, z1, 0));
  for (const [xa, za, xb, zb] of [[-X - e, z1, X + e, z1], [X + e, z1, X + e, z0], [X + e, z0, -X - e, z0], [-X - e, z0, -X - e, z1]]) L.quad(p(xa, za, 0), p(xb, zb, 0), p(xb, zb, up), p(xa, za, up));
  D.quad([-X + t, 0, -Z + t], [X - t, 0, -Z + t], [X - t, Math.max(0.01, Y(-Z + t) - 0.02), -Z + t], [-X + t, Math.max(0.01, Y(-Z + t) - 0.02), -Z + t]);
  if (o?.bars !== undefined) {
    const K = B.of(o.bars), n = Math.max(2, Math.round(w / 0.32));
    for (let i = 1; i < n; i++) tbox(K, IDENT, -X + (w * i) / n - 0.025, -X + (w * i) / n + 0.025, 0, h - 0.02, Z - 0.09, Z - 0.04, false, false);
    tbox(K, IDENT, -X + t, X - t, h * 0.48, h * 0.48 + 0.06, Z - 0.1, Z - 0.03, false, true);
  }
  place(this, o, () => B.flush(this, o));
  return this;
}

function pigeonTower(this: Builder, r: number, h: number, color: number, o?: PigeonTowerOpts): Builder {
  const low = o?.low ?? false, sq = o?.form === 'square', taper = o?.taper ?? 0.62, top = o?.top ?? 'dome';
  const N = Math.max(1, Math.round(o?.cluster ?? 1)), B = new Bags();
  const pc = o?.perch ?? P.palmLog;
  for (let c = 0; c < N; c++) {
    // a cluster stands on a ring, its members of slightly different height
    const ca = (c / N) * TAU + 0.5, cr = N === 1 ? 0 : N === 2 ? r * 0.9 : (r * 0.96) / Math.sin(Math.PI / N);
    const cx = Math.sin(ca) * cr, cz = Math.cos(ca) * cr, H = h * (N === 1 ? 1 : 0.86 + 0.14 * ragged(c, 2, this.seed));
    const segs = sq ? 4 : low ? 8 : 14, k = sq ? Math.SQRT2 : 1;
    const dome = top === 'dome' ? r * taper * 0.95 : 0.0, body = H - dome;
    const R = (y: number) => r * (1 - (1 - taper) * (y / body)) * k;
    turn(B.of(color), [[R(0), 0], [R(body), body]], segs, cx, cz);
    if (dome) {
      const m = low ? 2 : 4;
      surf(B.of(o?.bands ?? color), m, segs, (i) => [R(body) * Math.cos((i / m) * (Math.PI / 2)) * (i === 0 ? 1.0 : 1), body + dome * Math.sin((i / m) * (Math.PI / 2))], cx, cz);
    } else turn(B.of(tint(color, 0.03)), [[R(body), body], [R(body) * 1.05, body], [R(body) * 1.05, body + 0.16], [0, body + 0.16]], segs, cx, cz);
    if (o?.bands !== undefined) for (const [a, e] of [[0.5, 0.56], [0.84, 1]] as V2[]) turn(B.of(o.bands), [[R(body * a) * 1.012, body * a], [R(body * e) * 1.012, body * e]], segs, cx, cz);
    // rows of perches: sticks driven through the wall, with the mouths of pots between them
    const rows = o?.rows ?? (low ? 2 : Math.max(3, Math.round((body * 0.62) / 0.9))), S = B.of(pc), D = B.of(tint(color, -0.45));
    const st = Math.max(0.24, r * 0.26);
    for (let j = 0; j < rows; j++) {
      const y = body * 0.34 + (body * 0.58 * j) / Math.max(1, rows - 1), m = low ? 5 : sq ? 8 : 9;
      for (let i = 0; i < m; i++) {
        const a = ((i + (j % 2) * 0.5) / m) * TAU;
        // on a square tower the sticks stand square to its faces
        const side = Math.round(a / (Math.PI / 2)) * (Math.PI / 2), yaw = sq ? side : a;
        const off = sq ? Math.tan(a - side) * R(y) * 0.7 * 0.8 : 0, rr = sq ? R(y) / k : R(y) * 0.99;
        const f = frame([cx + Math.sin(yaw) * rr, y, cz + Math.cos(yaw) * rr], yaw);
        if (low) {
          S.quad(f(off - 0.05, 0, -0.02), f(off + 0.05, 0, -0.02), f(off + 0.05, 0.02, st), f(off - 0.05, 0.02, st));
          continue;
        }
        const e = 0.03;
        S.quad(f(off - e, 0, 0), f(off + e, 0, 0), f(off + e, 0, st), f(off - e, 0, st));
        S.quad(f(off - e, 0, 0), f(off, e * 1.8, 0), f(off, e * 1.8, st), f(off - e, 0, st));
        S.quad(f(off + e, 0, 0), f(off, e * 1.8, 0), f(off, e * 1.8, st), f(off + e, 0, st));
        S.tri(f(off - e, 0, st), f(off + e, 0, st), f(off, e * 1.8, st));
        // a triangular hole or a pot mouth over each stick
        const g = 0.09;
        D.tri(f(off - g, 0.12, 0.02), f(off + g, 0.12, 0.02), f(off, 0.12 + g * 1.8, 0.02 - g * 0.2));
      }
    }
  }
  place(this, o, () => B.flush(this, o));
  return this;
}

function silo(this: Builder, r: number, h: number, color: number, o?: SiloOpts): Builder {
  const B = new Bags(), segs = o?.segs ?? 12, dark = tint(color, -0.4);
  if (o?.form === 'bin') {
    // a great jar of mud and chaff on a low foot, wide at the shoulder, with a lid
    turn(B.of(color), [[r * 0.72, 0], [r * 0.72, h * 0.06], [r * 0.66, h * 0.08], [r * 0.95, h * 0.5], [r, h * 0.68], [r * 0.86, h * 0.84], [r * 0.52, h * 0.92], [r * 0.52, h * 0.95]], segs);
    turn(B.of(tint(color, 0.04)), [[r * 0.6, h * 0.95], [r * 0.6, h * 0.98], [0, h]], segs);
    if (o?.door !== false) B.of(dark).quad([-r * 0.13, h * 0.12, r * 0.75], [r * 0.13, h * 0.12, r * 0.75], [r * 0.13, h * 0.12 + r * 0.26, r * 0.82], [-r * 0.13, h * 0.12 + r * 0.26, r * 0.82]);
  } else {
    const rows = 6, R = (v: number) => r * Math.pow(Math.max(0, 1 - Math.pow(v, 2.1)), 0.62);
    surf(B.of(color), rows, segs, (i) => { const v = 1 - Math.pow(1 - i / rows, 1.35); return [R(v), v * h]; });
    /** A framed opening lying on the curve, between two heights. */
    const hole = (v0: number, v1: number, w: number) => {
      const p = (x: number, vv: number, up: number): V => { const v = Math.max(0, vv); return [x, v * h, Math.sqrt(Math.max(0, R(v) ** 2 - x * x)) + up]; };
      const m = w * 0.32, dv = m / h;
      B.of(tint(color, 0.05)).quad(p(-w / 2 - m, v0 - dv, 0.05), p(w / 2 + m, v0 - dv, 0.05), p(w / 2 + m, v1 + dv, 0.07), p(-w / 2 - m, v1 + dv, 0.07));
      B.of(dark).quad(p(-w / 2, v0, 0.08), p(w / 2, v0, 0.08), p(w / 2, v1, 0.1), p(-w / 2, v1, 0.1));
    };
    if (o?.hatch !== false) hole(0.72, 0.72 + Math.min(0.12, (r * 0.34) / h), r * 0.34);
    if (o?.door !== false) hole(0.05, 0.05 + Math.min(0.2, (r * 0.5) / h), r * 0.4);
  }
  place(this, o, () => B.flush(this, o));
  return this;
}

function mudRoof(this: Builder, w: number, d: number, color: number, o?: MudRoofOpts): Builder {
  const B = new Bags(), reach = o?.logs ?? 0.2, only = o?.only ?? ['+z', '-z'], t = o?.t ?? 0.28, ph = o?.parapet ?? 0.35, slab = 0.22, rl = 0.075;
  const L = B.of(o?.logColor ?? P.palmLog);
  SIDES.forEach((s, i) => {
    if (!only.includes(s) || reach <= 0) return;
    const a = (i * Math.PI) / 2, dist = (i % 2 ? w : d) / 2, hl = (i % 2 ? d : w) / 2 - 0.3, f = frame([Math.sin(a) * dist, -rl * 1.9, Math.cos(a) * dist], a);
    const n = Math.max(2, Math.round((hl * 2) / (o?.spacing ?? 0.55)) + 1);
    // only the ends show: half-logs, their undersides and faces
    const c = (k: number): V2 => [Math.cos((k / 5) * TAU + 0.3) * rl, Math.sin((k / 5) * TAU + 0.3) * rl];
    for (let j = 0; j < n; j++) {
      const x = -hl + (2 * hl * j) / (n - 1);
      for (let k = 0; k < 5; k++) L.quad(f(x + c(k)[0], c(k)[1], -0.02), f(x + c(k + 1)[0], c(k + 1)[1], -0.02), f(x + c(k + 1)[0], c(k + 1)[1], reach), f(x + c(k)[0], c(k)[1], reach));
      for (let k = 1; k < 4; k++) B.of(tint(o?.logColor ?? P.palmLog, 0.1)).tri(f(x + c(0)[0], c(0)[1], reach), f(x + c(k)[0], c(k)[1], reach), f(x + c(k + 1)[0], c(k + 1)[1], reach));
    }
  });
  const T = B.of(color), X = w / 2 + 0.03, Z = d / 2 + 0.03;
  tbox(T, IDENT, -X, X, 0, slab + ph, -Z, Z, true, true);
  if (ph > 0) {
    // the top of the box is the top of the parapet: the roof lies inside it
    const U = B.of(tint(color, 0.04)), D = B.of(tint(color, -0.05)), y = slab + ph, x = X - t, z = Z - t;
    T.p.splice(18, 18); // the closed top of the box
    for (const [a, b, c, e] of [[-X, X, z, Z], [-X, X, -Z, -z], [-X, -x, -z, z], [x, X, -z, z]]) U.quad([a, y, e], [b, y, e], [b, y, c], [a, y, c]);
    U.quad([-x, slab, z], [x, slab, z], [x, slab, -z], [-x, slab, -z]);
    for (const s of [1, -1]) {
      D.quad([-x, slab, s * z], [x, slab, s * z], [x, y, s * z], [-x, y, s * z]);
      D.quad([s * x, slab, -z], [s * x, slab, z], [s * x, y, z], [s * x, y, -z]);
    }
  }
  place(this, o, () => B.flush(this, o));
  return this;
}

// ------------------------------------------------------------------ striped masonry and turned wood

function ablaq(this: Builder, w: number, h: number, colorA: number, colorB: number, o?: AblaqOpts): Builder {
  const c = Math.max(0.2, o?.course ?? 0.42), B = new Bags(), a = B.of(colorA), b = B.of(colorB);
  const A = o?.open ? archOver(o.open.w, o.open.h, { shape: o.open.shape ?? 'pointed' }) : undefined;
  place(this, o, () => {
    if (o?.d !== undefined) this.box(w, h, o.d - 0.0, colorA, { ...q(o), jitter: false });
    const faces: [Frame, number][] = o?.d === undefined ? [[IDENT, w / 2]] : SIDES.map((_, i) => [frame([Math.sin((i * Math.PI) / 2) * (i % 2 ? w : o.d!) / 2, 0, Math.cos((i * Math.PI) / 2) * (i % 2 ? w : o.d!) / 2], (i * Math.PI) / 2), (i % 2 ? o.d! : w) / 2]);
    faces.forEach(([f, hw], i) => {
      const open = i === 0 ? A : undefined;
      if (o?.d === undefined) courses(a, f, hw, 0, h, c, 0.025, open, 0);
      courses(b, f, hw, 0, h, c, 0.025, open, 1);
    });
    B.flush(this, o);
    if (A && o?.open) {
      // the voussoirs: wedges of the two colours in turn, standing a little forward
      const bw = Math.max(0.18, A.a * 0.26), V1 = new Tris(), V2_ = new Tris();
      const n = Math.max(7, Math.round((A.a * 3.2) / 0.36) | 1);
      const outer = A.curve.map(([x, y], i, L) => {
        const p = L[Math.max(0, i - 1)], r = L[Math.min(L.length - 1, i + 1)], l = Math.hypot(r[0] - p[0], r[1] - p[1]) || 1;
        return [x - ((r[1] - p[1]) / l) * bw, y + ((r[0] - p[0]) / l) * bw] as V2;
      });
      const m = A.curve.length - 1;
      const at = (L: V2[], t: number): V2 => { const s = t * m, i = Math.min(m - 1, Math.floor(s)), g = s - i; return [L[i][0] + (L[i + 1][0] - L[i][0]) * g, L[i][1] + (L[i + 1][1] - L[i][1]) * g]; };
      for (let i = 0; i < n; i++) {
        const T = i % 2 ? V2_ : V1, t0 = i / n, t1 = (i + 1) / n;
        // two facets each, so that they follow the curve
        for (const [u0, u1] of [[t0, (t0 + t1) / 2], [(t0 + t1) / 2, t1]]) {
          const p0 = at(A.curve, u0), p1 = at(A.curve, u1), r0 = at(outer, u0), r1 = at(outer, u1);
          T.quad([p0[0], A.ys + p0[1], 0.06], [p1[0], A.ys + p1[1], 0.06], [r1[0], A.ys + r1[1], 0.06], [r0[0], A.ys + r0[1], 0.06]);
        }
      }
      this.group({ at: [0, 0, o.d === undefined ? 0 : o.d / 2] }, () => {
        put(this, V1, colorB, o);
        put(this, V2_, colorA, o);
        if (o.open!.color !== undefined) {
          const D = new Tris();
          tflat(D, IDENT, openingOutline(A, 0, 0), 0.02);
          put(this, D, o.open!.color, o);
        }
      });
    }
  });
  return this;
}

/** A grid of thin turned bars with a bead at every crossing. */
function bobbins(T: Tris, f: Frame, x0: number, x1: number, y0: number, y1: number, cell: number, z: number) {
  const nx = Math.max(2, Math.round((x1 - x0) / cell)), ny = Math.max(2, Math.round((y1 - y0) / cell)), sx = (x1 - x0) / nx, sy = (y1 - y0) / ny, e = cell * 0.085, r = cell * 0.27;
  for (let i = 1; i < nx; i++) T.quad(f(x0 + i * sx - e, y0, z), f(x0 + i * sx + e, y0, z), f(x0 + i * sx + e, y1, z), f(x0 + i * sx - e, y1, z));
  for (let j = 1; j < ny; j++) T.quad(f(x0, y0 + j * sy - e, z), f(x1, y0 + j * sy - e, z), f(x1, y0 + j * sy + e, z), f(x0, y0 + j * sy + e, z));
  for (let i = 1; i < nx; i++) for (let j = 1; j < ny; j++) {
    const x = x0 + i * sx, y = y0 + j * sy;
    T.quad(f(x - r, y, z + 0.006), f(x, y - r, z + 0.006), f(x + r, y, z + 0.006), f(x, y + r, z + 0.006));
  }
}

function mashrabiya(this: Builder, w: number, h: number, d: number, color: number, o?: MashrabiyaOpts): Builder {
  const B = new Bags(), T = B.of(color), G = B.of(tint(color, 0.055)), K = B.of(tint(color, -0.04));
  const pattern = o?.pattern ?? 'bobbin', cell = o?.cell ?? Math.max(0.13, Math.sqrt((w * h) / 150));
  const back = o?.backing === undefined ? P.windowDark : o.backing;
  const pw = Math.max(0.055, Math.min(0.1, w * 0.045)), box = d > 0;
  const D = Math.max(0, d), dep = box ? D : 0.1;
  const y0 = box ? h * 0.24 : pw, yt = h - pw, ym = y0 + (yt - y0) * 0.72; // sill, head, and the rail between the fine screen and the open one above it
  const screens = (f: Frame, x0: number, x1: number, bays: number) => {
    const s = (x1 - x0) / bays;
    for (let i = 0; i < bays; i++) {
      const a = x0 + i * s + pw * 0.45, b = x0 + (i + 1) * s - pw * 0.45;
      if (pattern === 'bobbin') bobbins(G, f, a, b, y0, ym, cell, -0.02);
      else jaliBars(G, f, a, b, y0, ym, 'diagonal', cell * 1.15, cell * 0.2, -0.02, false);
      jaliBars(G, f, a, b, ym + pw * 0.8, yt, 'diagonal', Math.max(cell * 1.9, (yt - ym) * 0.7), cell * 0.16, -0.02, false);
      if (i) tbox(T, f, x0 + i * s - pw * 0.45, x0 + i * s + pw * 0.45, 0, h, -pw * 0.6, 0.012, false, false);
    }
    tbox(T, f, x0, x1, ym, ym + pw * 0.8, -pw * 0.6, 0.008, false, true);
    tbox(T, f, x0, x1, yt, h, -pw * 0.6, 0.008, false, true);
    // the boarded foot, in panels
    tbox(T, f, x0, x1, 0, y0, -pw * 0.6, 0, false, false);
    if (box) for (let i = 0; i < bays; i++) K.quad(f(x0 + i * s + pw, y0 * 0.2, 0.01), f(x0 + (i + 1) * s - pw, y0 * 0.2, 0.01), f(x0 + (i + 1) * s - pw, y0 * 0.82, 0.01), f(x0 + i * s + pw, y0 * 0.82, 0.01));
  };
  const X = w / 2;
  const front = frame([0, 0, dep], 0);
  screens(front, -X + pw, X - pw, Math.max(1, Math.round(w / 0.95)));
  for (const s of [1, -1]) tbox(T, IDENT, s > 0 ? X - pw : -X, s > 0 ? X : -X + pw, 0, h, dep - pw, dep + 0.015, true, false);
  if (box) {
    for (const s of [1, -1]) screens(frame([s * X, 0, D / 2], (s * Math.PI) / 2), -D / 2, D / 2 - pw * 0.5, Math.max(1, Math.round(D / 0.95)));
    tbox(T, IDENT, -X - 0.05, X + 0.05, -0.1, 0.0, 0, D + 0.05, false, true);
    tbox(T, IDENT, -X, X, h - 0.02, h, 0, D, false, true);
    const bh = o?.bracketH ?? D * 0.6;
    if (bh > 0) {
      const C = B.of(o?.bracketColor ?? color), n = w > 2.2 ? 4 : w > 1.3 ? 3 : 2;
      for (let i = 0; i < n; i++) tprism(C, (u, v, x) => [-X + pw + ((w - pw * 2) * i) / (n - 1) + x, v, u], [[0, -0.1 - bh], [D * 0.3, -0.1 - bh * 0.8], [D * 0.55, -0.1 - bh * 0.35], [D * 0.95, -0.1 - bh * 0.18], [D * 0.95, -0.1], [0, -0.1]], -pw * 0.7, pw * 0.7);
    }
    if (o?.jar) {
      // a small box standing out from the middle of the front, where porous jars cooled in the draught
      const jw = Math.min(0.62, w * 0.36), jd = Math.min(0.34, D * 0.7), a = y0 - 0.12, e = Math.min(ym, a + jw * 1.5), f: Frame = (x, y, z) => [x, y, D + z];
      tbox(T, f, -jw / 2, jw / 2, a - 0.07, a, 0, jd, false, true);
      tbox(T, f, -jw / 2, jw / 2, e, e + 0.06, 0, jd, false, true);
      for (const s of [1, -1]) tbox(T, f, s > 0 ? jw / 2 - 0.04 : -jw / 2, s > 0 ? jw / 2 : -jw / 2 + 0.04, a, e, jd - 0.04, jd, true, false);
      jaliBars(G, f, -jw / 2 + 0.04, jw / 2 - 0.04, a, e, 'diagonal', cell * 1.2, cell * 0.2, jd - 0.02, false);
      for (const s of [1, -1]) jaliBars(G, frame([(s * jw) / 2, 0, D + jd / 2], (s * Math.PI) / 2), -jd / 2, jd / 2, a, e, 'diagonal', cell * 1.2, cell * 0.2, -0.01, false);
      if (back !== null) K.quad(f(-jw / 2 + 0.04, a, 0.03), f(jw / 2 - 0.04, a, 0.03), f(jw / 2 - 0.04, e, 0.03), f(-jw / 2 + 0.04, e, 0.03));
      tprism(T, (u, v, x) => f(x, v, u), [[0, a - 0.07], [jd * 0.9, a - 0.07], [0, a - 0.07 - jd * 0.9]], -jw * 0.3, jw * 0.3);
      T.quad(f(-jw * 0.56, e + 0.06, jd * 1.12), f(jw * 0.56, e + 0.06, jd * 1.12), f(jw * 0.5, e + 0.24, 0), f(-jw * 0.5, e + 0.24, 0));
    }
    const hood = o?.hood ?? 'slope', e = Math.min(0.32, D * 0.45);
    if (hood === 'flat') tbox(T, IDENT, -X - e * 0.6, X + e * 0.6, h, h + 0.1, 0, D + e, false, true);
    else if (hood === 'slope') {
      const up = D * 0.42, a: V[] = [[-X - e, h - 0.04, D + e], [X + e, h - 0.04, D + e], [X + e * 0.3, h + up, 0], [-X - e * 0.3, h + up, 0]], bl: V = [-X - e, h - 0.04, 0], br: V = [X + e, h - 0.04, 0];
      T.quad(a[0], a[1], a[2], a[3]);
      T.tri(a[1], br, a[2]);
      T.tri(bl, a[0], a[3]);
      T.quad(bl, br, a[1], a[0]);
      // the cut fringe hanging from its edge
      tbox(K, IDENT, -X - e, X + e, h - 0.2, h - 0.03, D + e - 0.03, D + e + 0.005, true, true);
      for (const s of [1, -1]) tbox(K, IDENT, s * (X + e) - 0.018, s * (X + e) + 0.018, h - 0.2, h - 0.03, 0, D + e - 0.03, true, true);
    }
  } else tbox(T, IDENT, -X, X, 0, pw, 0, dep, false, true);
  place(this, o, () => {
    B.flush(this, o);
    if (back !== null) {
      // the dark behind: one sheet folded round the three sides, so that it is lit or dark as a whole
      const S = new Tris(), m = pw * 0.75, z = dep - 0.06;
      S.quad([-X + m, y0, z], [X - m, y0, z], [X - m, yt, z], [-X + m, yt, z]);
      if (box) for (const s of [1, -1]) S.quad([s * (X - m), y0, z], [s * (X - m), y0, 0.01], [s * (X - m), yt, 0.01], [s * (X - m), yt, z]);
      put(this, S, back, { ...o, jitter: false });
    }
  });
  return this;
}

Object.assign(Builder.prototype, { batterWall, cavetto, pylon, egyptColumn, screenWall, obelisk, egyptPyramid, nicheWall, wavyWall, brickVault, mudDome, malqaf, pigeonTower, silo, mudRoof, ablaq, mashrabiya });
