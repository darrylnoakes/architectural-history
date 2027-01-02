import { Builder, type Facing, type Opts } from './builder';
// mixed in after the Indian and Egyptian pieces: arches, merlons and vault curves are shared with them
import './egyptian';
import { archCurve, archOver, openingOutline, type IndianArch } from './arches';
import { P, mix, tint } from './palette';
import { mulberry32 } from './rng';
import {
  Bags, IDENT, SIDES, TAU, Tris, colliderHere, deckHere, frame, place, put, tbox, tflat, tprism, turn,
  type Frame, type Side, type V, type V2,
} from './tris';
import * as THREE from 'three';

/**
 * Levantine building, about 3300 BC to today: coursed masonry, casemate walls and chambered gates,
 * ramparts, standing stones and altars, rock-cut fronts, pits and pools, mosaics, presses, cross vaults,
 * the central-hall house, and the water towers, stockades and balconies of the twentieth century.
 * Methods of `Builder` like the rest. See docs/BUILDING_GUIDE.md, "Levantine stone, vaults and colonies",
 * and the exemplar packages/region-israel/src/extras/four-room-house.ts.
 */

// ------------------------------------------------------------------ options

/**
 * How a wall is laid:
 *  - 'rubble': field stones of all sizes in thick mortar (any age);
 *  - 'header-stretcher': Iron Age ashlar, two short ends and one long side in turn;
 *  - 'drafted': squared blocks with a sunk margin round a raised face; `boss: 'fine'` (Herodian) or 'rough' (Hasmonean, Crusader);
 *  - 'tooled': small coursed blocks with a rough bulging face, the "tubza" of public buildings after 1920;
 *  - 'block': plain large coursed blocks (Roman to Ottoman);
 *  - 'plain': no stones at all, only the wall.
 */
export type Masonry = 'plain' | 'rubble' | 'header-stretcher' | 'drafted' | 'tooled' | 'block';

export interface MasonryOpts {
  manner?: Masonry;
  /** Height of a course and usual length of a stone (default by manner). Both grow by themselves on a big wall, so that it stays cheap: see `stones`. */
  course?: number;
  stone?: number;
  /** 'drafted': the raised face, 'fine' (flat, default) or 'rough'. */
  boss?: 'fine' | 'rough';
  /** The most stones to draw (default 260). Stones are enlarged until the wall has no more. */
  stones?: number;
  /** A second colour for every other course: striped masonry (ablaq) with its joints showing. */
  stripes?: number;
  /** Colour of the joints (default a darker tint of the stone). */
  joint?: number;
  seed?: number;
}

export interface WallOpening {
  /** The side it is in (default the front), and how far to the right of its middle, seen from outside. */
  side?: Side;
  x?: number;
  /** Height of the sill (0, the default, is a doorway), width, height to the crown and shape ('flat' by default). */
  sill?: number;
  w: number;
  h: number;
  shape?: IndianArch;
  /** What closes it: a colour (default `P.windowDark` for a window, a dark tint of the wall for a door), or null for nothing. */
  color?: number | null;
  /** How far back that stands (default 0.35, or half the thickness of a thin wall). */
  reveal?: number;
  /** Cut right through the wall. */
  through?: boolean;
  /** A raised surround (jambs and head) of this colour. */
  surround?: number;
}

export interface AshlarOpts extends Opts, MasonryOpts {
  facing?: Facing;
  /** The sides laid in stones (default all four); the others stay plain. */
  only?: Side[];
  openings?: WallOpening[];
  /** 0 to 1: the wall broken down to an uneven line (openings are left out above a half). */
  ruin?: number;
  /** Colour of the top. */
  top?: number;
  /** Another material above this height: mud brick or plaster on a stone footing. Openings run through both. */
  upper?: { from: number; color: number };
}

export interface CasemateOpts extends Opts, MasonryOpts {
  facing?: Facing;
  /** 'casemate' (two walls with rooms between, default), 'solid', or 'offset' (solid, its faces stepping in and out). */
  form?: 'casemate' | 'solid' | 'offset';
  /** Thickness in all (default 5; 4 if solid), of the outer wall (1.5) and of the inner one (1.1). */
  t?: number;
  outer?: number;
  inner?: number;
  /** Length of a room, or of a salient of an 'offset' wall (default 6), and the step between salients (0.5). */
  bay?: number;
  step?: number;
  /** Doors into the rooms from the town (−Z) side: true for every room, or the numbers of the rooms from the left as seen from outside. */
  doors?: boolean | number[];
  /** Leave the roof off, so that the rooms show (a ruin has none in any case). */
  roof?: boolean;
  /** The upper part in mud brick: the height where it begins, its colour. */
  brick?: { from?: number; color?: number };
  parapet?: 'plain' | 'merlons' | 'none';
  /** 0 to 1: broken down towards an uneven metre or two. */
  ruin?: number;
  floor?: number;
  collide?: boolean;
}

export interface ChamberGateOpts extends Opts, MasonryOpts {
  facing?: Facing;
  /** Rooms in all, half on each side of the passage (default 6). */
  chambers?: 2 | 4 | 6;
  /** Width and clear height of the passage (default 4.2 and 3.6). */
  passage?: number;
  passageH?: number;
  /** Thickness of the piers along the passage (default a fifth to a tenth of d) and of the long outer walls (default 1.6). */
  pier?: number;
  wall?: number;
  /** The two towers in front: false, or their width, projection and extra height. */
  towers?: false | { w?: number; d?: number; h?: number };
  /** Dressed stone at the ends of the piers and the corners: its colour (default `P.melekeLimestone`), or false. */
  jamb?: number | false;
  /** The head of the gateways: 'flat' beams (default) or an 'arch' (the mud-brick gates of about 1750 BC). */
  head?: 'flat' | 'arch';
  /** Line the piers and the passage with big standing slabs (Middle Bronze Age). */
  slabs?: boolean;
  /** Mud brick above the stone: where it begins (default 1.8) and its colour; false for stone to the top. */
  brick?: false | { from?: number; color?: number };
  benches?: boolean;
  drain?: boolean;
  paving?: number;
  /** false leaves the roof off at full height, to show the plan. */
  roof?: boolean;
  parapet?: 'plain' | 'merlons' | 'none';
  /** A smaller gatehouse in front: how far ahead its middle stands (default d / 2 + 11), and how far to the side. */
  outer?: boolean | { z?: number; x?: number; w?: number; d?: number };
  /** 0 to 1: at 1 the walls stand an uneven metre or two, open to the sky, as excavated. */
  ruin?: number;
  collide?: boolean;
}

export interface RampartOpts extends Opts {
  facing?: Facing;
  /** Width of the flat top (default 6). `at` is the ground under the middle of the top. */
  top?: number;
  /** Slope of the plastered outer face in degrees (default 32), and of the inner bank (default 45; 90 for a rampart built against the mound). */
  angle?: number;
  inner?: number;
  /** The stone wall at the foot of the slope: its height (default 1.6; 0 for none) and thickness. */
  footing?: number;
  footingT?: number;
  /** Colours of the plaster, the earth and the footing. */
  plaster?: number;
  earth?: number;
  stone?: number;
  /** Bend it round a centre: `at` is then that centre, `radius` the middle of the top, `start` and `sweep` angles in radians (0 is the front). `len` is ignored. */
  radius?: number;
  start?: number;
  sweep?: number;
  /** Show the dumped layers of earth and chalk on the cut ends (default true). */
  strata?: boolean;
  /** How the footing wall is laid (default 'rubble'; 'plain' to save about 300 triangles). */
  masonry?: Masonry;
  /** Make the top walkable (default true). */
  deck?: boolean;
}

export interface StandingStoneOpts extends Opts {
  /** 'pillar' (default) or 'slab'; and the head: 'round' (default), 'flat' or 'point'. */
  form?: 'pillar' | 'slab';
  head?: 'round' | 'flat' | 'point';
  /** Width at the foot (default 0.32 h) and depth. */
  w?: number;
  d?: number;
  /** Lean, in metres at the top. */
  lean?: number;
  seed?: number;
}

export interface HornedAltarOpts extends Opts {
  /** Height without the horns (default about w; 1.7 w for an incense altar). */
  h?: number;
  /** 'court' (built of cut blocks, default for w over 0.8) or 'incense' (one small stone with a moulding). */
  form?: 'court' | 'incense';
  horn?: number;
  /** Colour of the burnt hollow on top. */
  hearth?: number;
}

export interface VoluteCapitalOpts extends Opts {
  facing?: Facing;
  h?: number;
  t?: number;
  /** Stand it on a square pier of this height: `at` is then the foot of the pier. */
  pier?: number;
  pierW?: number;
  /** Carve the front only, for a pilaster against a wall. */
  pilaster?: boolean;
  /** Colour of the raised bands (default a lighter tint). */
  relief?: number;
}

export interface PillarRowOpts extends Opts {
  axis?: 'x' | 'z';
  /** Places of the pillars along the row (default evenly, about 1.7 m apart), or their number. */
  xs?: number[];
  n?: number;
  /** Side of a pillar (default 0.42). */
  size?: number;
  /** What stands between them: a low 'wall', stone 'troughs' or nothing. */
  between?: 'wall' | 'troughs' | 'none';
  betweenH?: number;
  /** Bays (from 0) left open to walk through. */
  gaps?: number[];
  /** What they carry: 'timber' beams, 'stone' lintels or nothing, and its colour. */
  lintel?: 'timber' | 'stone' | 'none';
  lintelColor?: number;
  seed?: number;
}

export interface RockDoor {
  /** 'plain' (a low square doorway), 'frame' (set in a sunk frame), 'porch' (two columns between end piers) or 'arch' (a cistern or quarry mouth). */
  kind?: 'plain' | 'frame' | 'porch' | 'arch';
  x?: number;
  w?: number;
  h?: number;
  /** Depth of the opening. */
  deep?: number;
  color?: number;
  /** 'porch': what stands over it: a 'gable', a 'frieze' (a band of plain blocks and discs) or nothing. */
  over?: 'gable' | 'frieze' | 'none';
}

export interface RockFrontOpts extends Opts {
  facing?: Facing;
  door?: RockDoor | RockDoor[] | RockDoor['kind'] | false;
  /** Depth of the outcrop behind the face at the ground (default 1.2 h). */
  d?: number;
  /** Lean of the face, metres per metre (default 0.05). */
  batter?: number;
  /** How ragged it is, 0 (dressed) to 1 (default 0.5). */
  rough?: number;
  /** A sunk forecourt in front: its width, length, depth (cut with `cutPits`), with rock steps at the outer end. */
  court?: { w?: number; d?: number; depth?: number };
  /** Colour of the ground crust round a forecourt and of the top. */
  topColor?: number;
  seed?: number;
}

export interface PitSpec {
  x?: number;
  z?: number;
  w: number;
  d: number;
  depth: number;
  round?: boolean;
  /** Steps down from this side: `w` their width (default the whole side), `at` their offset along it, `riser`. */
  steps?: Side | { side: Side; w?: number; at?: number; riser?: number; tread?: number };
  /** Depth of the water's surface below the ground. */
  water?: number;
  color?: number;
  floor?: number;
  /** Walls left out, where something else stands against that side. */
  skip?: Side[];
  /** Leave the ground closed over it (a cistern, a tunnel): pass `!b.cutaway` to open it only when the building is looked into. `mouth` keeps a small round hole. */
  closed?: boolean;
  mouth?: number;
}

export interface CutPitsOpts extends Opts {
  /** Width of the paved or rocky margin round the holes (default 2, not less than 1.8: it hides the slope of the ground). */
  margin?: number;
  paving?: number;
  /** Colour of the walls of the pits (default a cut-rock tint of the paving). */
  color?: number;
  /** Height of the margin over the ground (default 0.09). */
  lift?: number;
  /** An uneven edge, as of bare rock (default true). */
  rough?: boolean;
  waterColor?: number;
  seed?: number;
}

export type MosaicField = 'plain' | 'grid' | 'scales' | 'medallions' | 'panels' | 'wheel' | 'carpet';
export type MosaicBorder = 'line' | 'twist' | 'wave' | 'meander';

export interface MosaicOpts extends Opts {
  field?: MosaicField;
  /** Bands from the outside in (default `['line', 'twist', 'line']`; `[]` for none) and the width of a wide one. */
  borders?: MosaicBorder[];
  borderW?: number;
  /** Size of the repeat of the field (default by size of floor: it is never let grow dear). */
  cell?: number;
  /** Ground and pattern colours. */
  ground?: number;
  colors?: number[];
  /** Thickness of the panel above `at` (default 0.05). */
  lift?: number;
}

export interface WinePressOpts extends Opts {
  /** 'rock' (cut in bare rock, default under 5 m) or 'built' (plastered masonry). */
  form?: 'rock' | 'built';
  /** The treading floor: a plaster colour, or a mosaic field. */
  floor?: number | MosaicField;
  /** Height of the treading floor (default 0.35 in rock, 0.75 built). */
  h?: number;
  /** A central base for a screw press. */
  press?: boolean;
  /** Collecting vats (default 1; 2 for a big winery), 'round' or 'square', their width and depth. */
  vats?: 1 | 2;
  vat?: 'round' | 'square';
  vatW?: number;
  vatDepth?: number;
  /** A shallow settling vat between the floor and each collecting vat (default true if built). */
  settling?: boolean;
  /** Small compartments for heaped grapes along the sides and back (default none). */
  bins?: number;
  color?: number;
  plaster?: number;
  must?: number | false;
  collide?: boolean;
}

export interface MikvehOpts extends Opts {
  /** A low divider down the steps. */
  divider?: boolean;
  /** Depth of the water's surface below the ground (default 0.55 of the depth), or false for a dry pool. */
  water?: number | false;
  /** A cover over the pool with its doorway at the top of the steps: 'vault', 'flat' or 'none' (default). */
  cover?: 'vault' | 'flat' | 'none';
  plaster?: number;
  color?: number;
  paving?: number;
  margin?: number;
  riser?: number;
}

export interface PressOpts extends Opts {
  /** Colours of stone and timber. */
  stone?: number;
  wood?: number;
  /** Beam press: length of the beam (default 5.4) and number of weights (3); the wall it is anchored in (true draws a stub). */
  len?: number;
  weights?: number;
  wall?: boolean;
  /** Screw press: 'timber' (default) or 'iron' (after about 1870). */
  kind?: 'timber' | 'iron';
}

export type VaultSideKind = 'open' | 'wall' | 'door' | 'window' | 'none';
export interface VaultSide {
  /** 'open' as an arch, a blank 'wall', a wall with a 'door' or a 'window' (or `windows` of them), or 'none': no wall at all, to join another range. */
  kind?: VaultSideKind;
  w?: number;
  h?: number;
  sill?: number;
  shape?: IndianArch;
  color?: number;
  windows?: number;
  /** A window higher up in the same bay (a clerestory, or a light over a door). */
  over?: { w: number; h: number; sill: number; shape?: IndianArch; color?: number };
}

export interface CrossVaultOpts extends Opts, MasonryOpts {
  /**
   * Bays across (X) and deep (Z): numbers, or lists of widths measured pier to pier (then w and d are ignored).
   * w and d are otherwise the size of ONE bay, from the middle of one wall to the middle of the next.
   */
  bays?: [number | number[], number | number[]];
  arch?: 'round' | 'pointed';
  /** Height of the springing (default so that the arch is a half-circle, or a little more if pointed). */
  spring?: number;
  /** Thickness of outer walls and of the piers (default 0.9), and how far the arches between bays stand below the vault (default 0.1). */
  t?: number;
  rib?: number;
  /** Piers with a half-column on each face (Crusader churches). */
  cluster?: boolean;
  /** Each outer side: one setting, or one for each bay (left to right as seen from outside). Default 'wall', and a door in the middle of the front. */
  sides?: Partial<Record<Side, VaultSideKind | VaultSide | (VaultSideKind | VaultSide)[]>>;
  /** 'domed' (each bay swells as a low plastered dome out of a flat roof: houses of 1100 to 1900), 'flat' or 'none' (the bare back of the vault). */
  roof?: 'flat' | 'domed' | 'none';
  swell?: number;
  parapet?: number;
  roofColor?: number;
  inside?: number;
  floor?: number | false;
  /** 0 to 1: vaults fallen and walls broken. */
  ruin?: number;
  /** Bays (counted left to right, front to back) whose roof is left off to show the inside, or true for all. */
  open?: boolean | number[];
  /** Solid walls and piers, free passage through the open arches and doors, and a walkable roof if flat. */
  collide?: boolean;
}

export interface BarrelVaultOpts extends Opts, MasonryOpts {
  arch?: 'round' | 'pointed';
  spring?: number;
  t?: number;
  axis?: 'x' | 'z';
  /** Bays: transverse ribs stand between them (default about one every 4 m). `rib` is their projection (default 0.12; 0 for none). */
  bays?: number;
  rib?: number;
  /** Square holes in the crown, one to a bay: their width. */
  lights?: number;
  /** Shops down both sides (or one): depth, width and height of each, colour of the dark inside. */
  shops?: { d?: number; w?: number; h?: number; color?: number; only?: 'left' | 'right'; counter?: number };
  /** The end facing +Z and the one behind (default 'open' and 'open'). */
  front?: 'open' | 'wall' | 'door' | 'gate' | 'window';
  back?: 'open' | 'wall' | 'door' | 'gate' | 'window';
  /** 'flat' (default) or 'round', the back of the vault showing. */
  roof?: 'flat' | 'round';
  parapet?: number;
  roofColor?: number;
  inside?: number;
  floor?: number | false;
  collide?: boolean;
}

export interface TripleArchOpts extends Opts {
  facing?: Facing;
  shape?: 'pointed' | 'round';
  /** Colour of the colonnettes (default `P.marble`), the glazing bars and the glass. */
  column?: number;
  bars?: number;
  glass?: number;
  /** An iron balcony in front (its floor at the foot of the window): true, or its size and colour. */
  balcony?: boolean | { w?: number; d?: number; color?: number };
  /** Louvred shutters folded back beside it, in this colour. */
  shutters?: number;
  /** Three doors down to the floor (default true with a balcony) or windows with a wall below. */
  doors?: boolean;
}

export interface IronBalconyOpts extends Opts {
  facing?: Facing;
  slab?: number;
  railH?: number;
  spacing?: number;
  brackets?: number;
  /** A small ornament: a ring in every other space. */
  rings?: boolean;
}

export interface WaterTowerOpts extends Opts {
  form?: 'stone' | 'legs' | 'mushroom';
  /** Radius of the tank (default 0.24 h), or half the side of a stone tower (0.2 h). */
  r?: number;
  legs?: number;
  roof?: 'tile' | 'flat';
  roofColor?: number;
  trim?: number;
}

export interface StockadeOpts extends Opts {
  color?: number;
  gravel?: number;
  /** Thickness of the double wall (default 0.4). */
  t?: number;
  gate?: number;
  /** Which corners have a firing post: 4 (default), 2 (opposite ones) or 0. */
  posts?: 0 | 2 | 4;
  /** A barbed wire fence this far outside (none by default). */
  wire?: number;
  collide?: boolean;
}

export interface WatchTowerOpts extends Opts {
  color?: number;
  w?: number;
  roof?: number;
  /** The searchlight, which shines at night (default true), and the way it points. */
  light?: boolean;
  ladder?: boolean;
}

export interface RibbonWindowOpts extends Opts {
  facing?: Facing;
  /** Width of a pane (default 1). */
  pane?: number;
  frame?: number;
  glass?: number;
  /** Depth of the thin hood over it, casting a line of shade (default 0.35; 0 for none). */
  hood?: number;
  hoodColor?: number;
  /** Carry it round the corner at this end by so many metres. */
  turn?: { left?: number; right?: number };
}

export interface BalconyBandOpts extends Opts {
  facing?: Facing;
  /** Which ends are rounded: 'both' (default), 'left', 'right' or 'none'. */
  round?: 'both' | 'left' | 'right' | 'none';
  h?: number;
  /** Height of the long slot under the parapet that lets air through (default 0.22; 0 for none). */
  slot?: number;
  t?: number;
  /** A rail over the parapet, of this colour. */
  rail?: number;
}

export interface StairWindowOpts extends Opts {
  facing?: Facing;
  frame?: number;
  glass?: number;
  /** Distance between the crossbars (default 0.5). */
  step?: number;
  /** A raised surround. */
  surround?: number;
}

export interface SafeRoomOpts extends Opts {
  facing?: Facing;
  floors?: number;
  storey?: number;
  shutter?: number;
  /** Which face has the windows (default '+z'). */
  window?: Side;
}

declare module './builder' {
  interface Builder {
    /**
     * A wall or a whole block w × h × d laid in visible stones, with its openings cut in it. With d = 0 it is only a
     * skin for the face of something else: `at` is then the middle of its foot on that face. Never above about 260
     * stones however large (see `stones`): 2 triangles a stone, 4 if tooled, rubble or finely drafted, 12 rough-bossed.
     */
    ashlar(w: number, h: number, d: number, color: number, o?: AshlarOpts): this;
    /** A town wall `len` along X, outside to +Z: two walls with rooms between, or solid. About 700 triangles for 30 m. */
    casemateWall(len: number, h: number, color: number, o?: CasemateOpts): this;
    /** A town gate w wide and d deep without its towers, h to the roof, with rooms on both sides of the passage. 1,500 to 3,000 triangles. */
    chamberGate(w: number, d: number, h: number, color: number, o?: ChamberGateOpts): this;
    /** An earth bank with a smooth plastered slope to +Z, h high. `rampartRun` gives its width. 60 to 200 triangles. */
    rampart(len: number, h: number, o?: RampartOpts): this;
    /** A rough upright stone. About 50 triangles. */
    standingStone(h: number, color: number, o?: StandingStoneOpts): this;
    /** An altar with four horns, w wide. 60 to 190 triangles. */
    hornedAltar(w: number, color: number, o?: HornedAltarOpts): this;
    /** The capital with two big volutes and a triangle ("proto-Aeolic"), w wide. About 260 triangles, half as a pilaster. */
    voluteCapital(w: number, color: number, o?: VoluteCapitalOpts): this;
    /** A row of squared stone posts of a pillared house or storehouse, `len` along X and h high, with what stands between them. 10 triangles a post, about 25 a bay between. */
    pillarRow(len: number, h: number, color: number, o?: PillarRowOpts): this;
    /** A face of rock w wide and h high looking to +Z, with doorways cut in it; `at` is the foot of the face. 150 to 700 triangles. */
    rockFront(w: number, h: number, color: number, o?: RockFrontOpts): this;
    /**
     * Pits, vats, cisterns and shafts with upright sides, cut in one patch of ground: digs the ground, hides its slopes under a
     * paved or rocky margin, and draws walls, floors, steps and water. About 60 triangles a pit, 12 a step.
     */
    cutPits(pits: PitSpec[], o?: CutPitsOpts): this;
    /** A mosaic floor w × d lying on `at`. 60 to 700 triangles. */
    mosaicFloor(w: number, d: number, o?: MosaicOpts): this;
    /** A wine press w × d in all: the treading floor behind, the vats in front (+Z), cut into the ground. */
    winePress(w: number, d: number, o?: WinePressOpts): this;
    /** A lever press for oil, its beam along Z: anchored behind, weights hanging in front. About 450 triangles. */
    beamPress(o?: PressOpts): this;
    /** A round basin of radius r with its crushing wheel on a pole. About 200 triangles. */
    crushBasin(r: number, o?: PressOpts): this;
    /** A press with a screw, in timber or iron. About 200 triangles. */
    screwPress(o?: PressOpts): this;
    /** A stepped, plastered pool cut in the ground, w wide and d long, entered at +Z. About 150 triangles, 250 covered. */
    mikveh(w: number, d: number, depth: number, o?: MikvehOpts): this;
    /** Cross (groin) vaults: one bay of w × d or a grid of them, h from the floor to the crown. `crossVaultSize` gives the outside. 350 to 500 triangles for one bay, about 250 more for each further one. */
    crossVault(w: number, d: number, h: number, color: number, o?: CrossVaultOpts): this;
    /** A barrel vault w wide between its walls' outer faces and `len` along Z, h to the crown inside: a market street, a cellar, a stable. 300 to 900 triangles. */
    barrelVault(w: number, len: number, h: number, color: number, o?: BarrelVaultOpts): this;
    /** The window of three arches of a central-hall house, w × h in all, on a wall face. About 330 triangles, 600 with balcony and shutters. */
    tripleArch(w: number, h: number, color: number, o?: TripleArchOpts): this;
    /** An iron balcony w wide and d deep; `at` is the middle of its floor on the wall. About 4 triangles a bar. */
    ironBalcony(w: number, d: number, color: number, o?: IronBalconyOpts): this;
    /** A water tower h high to the top of the tank. 200 to 500 triangles. */
    waterTower(h: number, color: number, o?: WaterTowerOpts): this;
    /** The double plank wall of a "tower and stockade" settlement round a yard w × d. About 400 triangles. */
    stockade(w: number, d: number, h: number, o?: StockadeOpts): this;
    /** A timber watch tower, h to its platform. About 450 triangles. */
    watchTower(h: number, o?: WatchTowerOpts): this;
    /** A long band of window; `at` is the middle of its sill on the wall. About 14 triangles a pane. */
    ribbonWindow(len: number, h: number, o?: RibbonWindowOpts): this;
    /** A balcony `len` long and `depth` deep with a solid parapet and rounded ends; `at` is the middle of its floor on the wall. 80 to 200 triangles. */
    balconyBand(len: number, depth: number, color: number, o?: BalconyBandOpts): this;
    /** The tall glazed strip that lights a staircase; `at` is the middle of its foot on the wall. */
    stairWindow(w: number, h: number, o?: StairWindowOpts): this;
    /** A tower of reinforced rooms w × d built against an older block, a small shuttered window to a floor. About 35 triangles a floor. */
    safeRooms(w: number, d: number, color: number, o?: SafeRoomOpts): this;
  }
}

// ------------------------------------------------------------------ faces, openings and stones

/** A point on a wall face: x along it, y up, n out from it. */
type Pt = Frame;

const hash2 = (x: number, y: number, s: number): number => {
  const h = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453;
  return h - Math.floor(h);
};
/** Smooth noise 0..1 over the ground, for broken wall tops. */
function noise2(x: number, z: number, s: number): number {
  const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v);
  const m = (p: number, r: number, t: number) => p + (r - p) * t;
  return m(m(hash2(i, j, s), hash2(i + 1, j, s), a), m(hash2(i, j + 1, s), hash2(i + 1, j + 1, s), a), b);
}
/**
 * The height at which a wall h high still stands at a point. A wall does not wear down like a stair: it
 * stands in stretches, each a few metres long and level along its top, and drops by several courses where
 * one stretch ends; here and there a stone or two is off the top.
 */
function brokenAt(h: number, ruin: number, seed: number): (x: number, z: number) => number {
  const r = Math.max(0, Math.min(1, ruin)), COURSE = 0.22;
  return (x, z) => {
    const n = noise2(x * 0.42, z * 0.42, seed) * 0.7 + noise2(x * 1.3, z * 1.3, seed + 5) * 0.3;
    const low = Math.min(h, 0.45 + 1.9 * n), high = h * (1 - r * (0.25 + 0.55 * (1 - n)));
    // level stretches three courses apart
    let y = Math.round((high + (low - high) * r) / (3 * COURSE)) * 3 * COURSE;
    // and the odd stone missing from the top
    const chip = hash2(Math.round(x * 1.7), Math.round(z * 1.7), seed + 11);
    if (chip < 0.22) y -= COURSE;
    else if (chip > 0.93) y -= 2 * COURSE;
    return Math.max(0.3, Math.min(h, y));
  };
}

/** An opening on a face, ready to be cut out of it: its middle, foot, half-width, springing and curve. */
interface Gap { x: number; y0: number; y1: number; a: number; ys: number; right: V2[]; line: V2[] }

function gapOf(x: number, y0: number, w: number, h: number, shape: IndianArch | undefined): Gap {
  const A = archOver(w, h, { shape: shape ?? 'flat' });
  // the right half of the curve as [half-width, height], from the springing up
  const right = A.curve.filter(([u]) => u >= -1e-6).map(([u, v]) => [u, y0 + A.ys + v] as V2).sort((p, r) => p[1] - r[1] || r[0] - p[0]);
  return { x, y0, y1: y0 + h, a: w / 2, ys: y0 + A.ys, right, line: openingOutline(A, x, y0) };
}
/** Half its width at a height (0 outside it). */
function gapHalf(g: Gap, y: number): number {
  if (y < g.y0 - 1e-6 || y > g.y1 + 1e-6) return 0;
  if (y <= g.ys + 1e-6) return g.a;
  for (let i = 1; i < g.right.length; i++) if (g.right[i][1] >= y - 1e-9) {
    const [xa, ya] = g.right[i - 1], [xb, yb] = g.right[i];
    return yb - ya < 1e-9 ? xb : xa + ((xb - xa) * (y - ya)) / (yb - ya);
  }
  return 0;
}

/** A flat face with openings cut in it. `pts` is its outline from the foot of the left edge anticlockwise; openings on the ground notch it. */
function sheet(T: Tris, p: Pt, pts: V2[], gaps: Gap[], n = 0, foot = 0) {
  const out: V2[] = [pts[0]];
  const down = gaps.filter((g) => g.y0 <= foot + 1e-4).sort((a, b) => a.x - b.x);
  for (const g of down) out.push(...g.line.map(([u, v]) => [u, Math.max(foot, v)] as V2));
  out.push(...pts.slice(1));
  const clean = out.filter((v, i) => i === 0 || Math.hypot(v[0] - out[i - 1][0], v[1] - out[i - 1][1]) > 1e-5);
  const holes = gaps.filter((g) => g.y0 > foot + 1e-4).map((g) => g.line);
  const vec = (l: V2[]) => l.map(([u, v]) => new THREE.Vector2(u, v));
  const all = [clean, ...holes].flat();
  for (const [i, j, k] of THREE.ShapeUtils.triangulateShape(vec(clean), holes.map(vec))) T.tri(p(all[i][0], all[i][1], n), p(all[j][0], all[j][1], n), p(all[k][0], all[k][1], n));
}
/** The sides and head of an opening between two depths. */
function lining(T: Tris, p: Pt, g: Gap, n0: number, n1: number, sill = true) {
  const L = g.line, m = L.length;
  for (let i = 0; i < m; i++) {
    const last = i === m - 1;
    if (last && !sill) break;
    const a = L[i], b = L[(i + 1) % m];
    T.quad(p(a[0], a[1], n0), p(b[0], b[1], n0), p(b[0], b[1], n1), p(a[0], a[1], n1));
  }
}
/** Raised jambs and head round an opening, bw wide and `up` proud. */
function surroundT(T: Tris, p: Pt, g: Gap, bw: number, up: number) {
  const L = g.line, m = L.length;
  const out = L.map((v, i): V2 => {
    if (i === 0) return [v[0] - bw, v[1]];
    if (i === m - 1) return [v[0] + bw, v[1]];
    const a = L[i - 1], c = L[i + 1], n1 = unit(a, v), n2 = unit(v, c);
    // out along the bisector of the two edges
    const bx = n1[0] + n2[0], by = n1[1] + n2[1], l2 = bx * bx + by * by || 1;
    const k = Math.min(2.2, 2 / l2);
    return [v[0] + bx * k * bw, v[1] + by * k * bw];
  });
  for (let i = 0; i + 1 < m; i++) {
    T.quad(p(L[i][0], L[i][1], up), p(L[i + 1][0], L[i + 1][1], up), p(out[i + 1][0], out[i + 1][1], up), p(out[i][0], out[i][1], up));
    T.quad(p(out[i][0], out[i][1], up), p(out[i + 1][0], out[i + 1][1], up), p(out[i + 1][0], out[i + 1][1], 0), p(out[i][0], out[i][1], 0));
    T.quad(p(L[i][0], L[i][1], up), p(L[i + 1][0], L[i + 1][1], up), p(L[i + 1][0], L[i + 1][1], -0.02), p(L[i][0], L[i][1], -0.02));
  }
}
/** The curved head of an opening alone, for a ring of arch stones round it. */
const headOf = (g: Gap): Gap => ({ ...g, line: g.line.slice(1, -1) });
/** The outward normal of an edge of an opening's outline (which runs up the left side and over). */
function unit(a: V2, b: V2): V2 {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
}

const COURSE: Record<Masonry, [number, number]> = { plain: [1, 1], rubble: [0.36, 0.46], 'header-stretcher': [0.5, 1], drafted: [0.62, 1.25], tooled: [0.32, 0.5], block: [0.45, 0.85] };

/** Everything needed to lay stones, worked out once for a whole wall so that the courses run on round its corners. */
interface Lay { manner: Masonry; rough: boolean; course: number; stone: number; color: number; stripes?: number; seed: number }

function layOf(color: number, o: MasonryOpts, area: number, dflt: Masonry): Lay {
  const manner = o.manner ?? dflt, [c0, s0] = COURSE[manner];
  let course = o.course ?? c0, stone = o.stone ?? (o.course ? (s0 / c0) * o.course : s0);
  const cap = o.stones ?? 260, n = area / (course * stone);
  if (n > cap) {
    // keep a course that was asked for, up to a point, and lengthen the stones first
    const k = n / cap, long = Math.min(o.course ? 2.2 : 1.25, k);
    stone *= long * Math.sqrt(k / long);
    course *= Math.sqrt(k / long);
  }
  return { manner, rough: o.boss === 'rough', course, stone, color, stripes: o.stripes, seed: o.seed ?? 1 };
}
/** The colour of the wall behind the stones: their joints. */
const jointOf = (color: number, o: MasonryOpts, dflt: Masonry) => {
  const m = o.manner ?? dflt;
  return o.joint ?? (m === 'plain' ? color : tint(color, m === 'rubble' ? -0.13 : m === 'tooled' ? -0.12 : -0.1));
};

/**
 * Lay stones on a face from x0 to x1 and y0 to y1. They stand a centimetre or two proud of it and leave its colour
 * showing as the joints. `gaps` are left free; `top` gives the broken upper edge; `lean` draws the ends in as they rise.
 */
function lay(B: Bags, p: Pt, x0: number, x1: number, y0: number, y1: number, L: Lay, gaps: Gap[] = [], top?: (x: number) => number, lean = 0) {
  if (L.manner === 'plain' || y1 - y0 < 0.12 || x1 - x0 < 0.1) return;
  const rnd = mulberry32(Math.round((L.seed * 97 + x0 * 13 + x1 * 7 + y0 * 31 + p(0, 0, 0)[0] * 17 + p(0, 0, 0)[2] * 23) * 100) >>> 0);
  const n = Math.max(1, Math.round((y1 - y0) / L.course)), ch = (y1 - y0) / n, m = L.manner;
  const spread = m === 'rubble' ? 0.034 : m === 'tooled' ? 0.026 : 0.018;
  const shade = (c: number, k: number) => tint(c, k * spread);
  const g = m === 'rubble' ? 0.018 : m === 'block' ? 0.02 : m === 'drafted' ? 0.018 : 0.016;
  for (let i = 0; i < n; i++) {
    const a = y0 + i * ch, b = a + ch, mid = (a + b) / 2, col = L.stripes !== undefined && i % 2 ? L.stripes : L.color;
    const X0 = x0 + lean * mid, X1 = x1 - lean * mid;
    // what the openings leave of this course
    let spans: V2[] = [[X0, X1]];
    for (const q of gaps) {
      const e = Math.max(gapHalf(q, a + 0.01), gapHalf(q, b - 0.01), q.y0 > a && q.y0 < b ? q.a : 0, q.y1 > a && q.y1 < b ? gapHalf(q, q.y1 - 0.02) : 0);
      if (e > 0.01) spans = spans.flatMap(([s, t]): V2[] => ((q.x + e <= s || q.x - e >= t ? [[s, t]] : [[s, q.x - e], [q.x + e, t]]) as V2[]).filter(([u, v]) => v - u > 0.05));
    }
    // the joints of the course, laid out from beyond its left end
    const cuts: { at: number; head: boolean }[] = [];
    let x = X0 - (m === 'header-stretcher' ? (i % 3) * ch * 1.1 : (i % 2 ? 0.5 : 0.02) * L.stone + rnd() * L.stone * 0.2), k = i;
    while (x < X1) {
      const head = m === 'header-stretcher' && k % 3 !== 0;
      cuts.push({ at: x, head });
      x += m === 'header-stretcher' ? (head ? 0.62 : 1.76) * L.stone : L.stone * (m === 'rubble' ? 0.6 + rnd() * 0.85 : m === 'block' ? 0.86 + rnd() * 0.28 : 0.7 + rnd() * 0.6);
      k++;
    }
    cuts.push({ at: x, head: false });
    for (const [s, t] of spans) for (let j = 0; j + 1 < cuts.length; j++) {
      let c = Math.max(s, cuts[j].at), d = Math.min(t, cuts[j + 1].at);
      // a sliver at an end is taken into its neighbour
      if (c === s && j + 1 < cuts.length && cuts[j + 1].at - s < L.stone * 0.18) continue;
      if (cuts[j].at > s && cuts[j].at - s < L.stone * 0.18) c = s;
      if (d < c + 0.06) continue;
      if (t - d > 0 && t - d < L.stone * 0.18) d = t;
      if (c > d - 0.06 || (c > s && t - c < L.stone * 0.18)) continue;
      let hi = b;
      if (top) {
        hi = Math.min(b, top(c + 0.02), top(d - 0.02), top((c + d) / 2));
        if (hi - a < ch * 0.45) continue;
      }
      const l = c > s + 1e-6 ? c + g : c, r = d < t - 1e-6 ? d - g : d, lo = a + (i ? g : 0), up = hi - (hi < b ? 0.01 : g);
      const w = r - l, h = up - lo;
      if (w < 0.05 || h < 0.04) continue;
      const sh = Math.floor(rnd() * 5) - 2;
      if (m === 'block' || m === 'header-stretcher') {
        B.of(shade(col, sh + (m === 'header-stretcher' ? (cuts[j].head ? 1.6 : -0.6) : 0))).quad(p(l, lo, 0.02), p(r, lo, 0.02), p(r, up, 0.02), p(l, up, 0.02));
      } else if (m === 'tooled') {
        // a cushion: four facets round a point off its middle
        const T = B.of(shade(col, sh)), c0 = p(l + w * (0.35 + rnd() * 0.3), lo + h * (0.4 + rnd() * 0.35), 0.035 + rnd() * 0.035);
        const q = [p(l, lo, 0.012), p(r, lo, 0.012), p(r, up, 0.012), p(l, up, 0.012)];
        for (let e = 0; e < 4; e++) T.tri(q[e], q[(e + 1) % 4], c0);
      } else if (m === 'drafted') {
        const e = Math.min(0.1, h * 0.17, w * 0.2);
        B.of(shade(col, -1)).quad(p(l, lo, 0.014), p(r, lo, 0.014), p(r, up, 0.014), p(l, up, 0.014));
        const T = B.of(shade(col, sh * 0.5 + 1.5));
        if (!L.rough) T.quad(p(l + e, lo + e, 0.036), p(r - e, lo + e, 0.036), p(r - e, up - e, 0.036), p(l + e, up - e, 0.036));
        else {
          const f = Math.min(0.13, h * 0.2, w * 0.2), z = 0.07 + rnd() * 0.06, J = () => (rnd() - 0.5) * f * 0.9;
          const q = [[l + e, lo + e], [r - e, lo + e], [r - e, up - e], [l + e, up - e]] as V2[];
          const v = [p(q[0][0] + f + J(), q[0][1] + f + J(), z + J() * 0.4), p(q[1][0] - f + J(), q[1][1] + f + J(), z + J() * 0.4), p(q[2][0] - f + J(), q[2][1] - f + J(), z + J() * 0.4), p(q[3][0] + f + J(), q[3][1] - f + J(), z + J() * 0.4)];
          for (let e2 = 0; e2 < 4; e2++) T.quad(p(q[e2][0], q[e2][1], 0.014), p(q[(e2 + 1) % 4][0], q[(e2 + 1) % 4][1], 0.014), v[(e2 + 1) % 4], v[e2]);
          T.quad(v[0], v[1], v[2], v[3]);
        }
      } else {
        // a field stone: six uneven corners, each a little differently proud, so that it catches its own light
        const T = B.of(shade(col, sh)), J = (k2: number) => rnd() * k2, z = () => 0.014 + rnd() * 0.035;
        const q: V[] = [
          p(l + (l > s ? J(w * 0.17) : 0), lo + J(h * 0.12), z()), p(r - (r < t ? J(w * 0.17) : 0), lo + J(h * 0.12), z()), p(r, lo + h * (0.35 + J(0.3)), z()),
          p(r - (r < t ? J(w * 0.2) : 0), up - J(h * 0.12), z()), p(l + (l > s ? J(w * 0.2) : 0), up - J(h * 0.12), z()), p(l, lo + h * (0.35 + J(0.3)), z()),
        ];
        for (let e = 1; e < 5; e++) T.tri(q[0], q[e], q[e + 1]);
        // now and then a chinking stone in the joint
        if (r < t && rnd() < 0.3) {
          const cx = r + g, cy = lo + (rnd() < 0.5 ? 0.02 : h * 0.86), e = 0.05 + rnd() * 0.05;
          B.of(shade(col, 1.6)).quad(p(cx - e, cy, 0.03), p(cx, cy - e * 0.6, 0.03), p(cx + e, cy, 0.03), p(cx, cy + e * 0.7, 0.03));
        }
      }
    }
  }
}

function ashlar(this: Builder, w: number, h: number, d: number, color: number, o: AshlarOpts = {}): Builder {
  const B = new Bags(), only = o.only ?? SIDES, skin = d <= 0, ruin = o.ruin ?? 0;
  const faces = (skin ? ['+z'] : SIDES) as Side[];
  const area = faces.filter((s) => only.includes(s)).reduce((s, f) => s + Math.min(h, o.upper?.from ?? h) * (f === '+z' || f === '-z' ? w : d), 0) * (ruin ? 1 - ruin * 0.5 : 1);
  const L = layOf(color, o, area, 'block'), J = B.of(jointOf(color, o, 'block')), broken = ruin > 0 ? brokenAt(h, ruin, L.seed) : undefined;
  const up = o.upper && o.upper.from < h ? o.upper : undefined, lowH = up ? up.from : h;
  const wallsOf: { side: Side; p: Pt; hw: number }[] = faces.map((side) => {
    const i = SIDES.indexOf(side), a = (i * Math.PI) / 2, dist = skin ? 0 : (i % 2 ? w : d) / 2;
    return { side, p: frame([Math.sin(a) * dist, 0, Math.cos(a) * dist], a), hw: (i % 2 ? d : w) / 2 };
  });
  const list = ruin > 0.5 ? [] : (o.openings ?? []);
  const thick = (s: Side) => (s === '+z' || s === '-z' ? d : w);
  for (const { side, p, hw } of wallsOf) {
    const mine = list.filter((q) => (q.side ?? '+z') === side);
    // an opening that goes through shows on the far face too, mirrored
    const far = SIDES[(SIDES.indexOf(side) + 2) % 4], thru = list.filter((q) => q.through && (q.side ?? '+z') === far).map((q) => ({ ...q, x: -(q.x ?? 0), echo: true }));
    const gs = [...mine.map((q) => ({ q, g: gapOf(q.x ?? 0, q.sill ?? 0, q.w, q.h, q.shape), echo: false })), ...thru.map((q) => ({ q, g: gapOf(q.x, q.sill ?? 0, q.w, q.h, q.shape), echo: true }))];
    const gaps = gs.map((e) => e.g);
    const topAt = broken ? (x: number) => { const v = p(x, 0, -Math.min(0.2, d / 2)); return broken(v[0], v[2]); } : undefined;
    const n = topAt ? Math.max(2, Math.round((hw * 2) / 0.9)) : 1, pts: V2[] = [[-hw, 0], [hw, 0]];
    for (let i = n - 1; i >= 0; i--) {
      const y = topAt ? topAt(-hw + ((i + 0.5) * 2 * hw) / n) : h;
      pts.push([-hw + ((i + 1) * 2 * hw) / n, y], [-hw + (i * 2 * hw) / n, y]);
    }
    const T = up ? B.of(up.color) : only.includes(side) ? J : B.of(color);
    if (!skin || gaps.length === 0 || !gs.some((e) => e.q.through)) sheet(T, p, pts, skin ? [] : gaps);
    if (up) {
      // the footing, a skin over the lower part, stopping at the openings
      const F = only.includes(side) ? J : B.of(color), e = 0.012, piece = (a: number, b: number, y0: number, y1: number) => { if (b - a > 1e-3 && y1 - y0 > 1e-3) F.quad(p(a, y0, e), p(b, y0, e), p(b, y1, e), p(a, y1, e)); };
      let x = -hw;
      const lowTop = topAt ? Math.min(lowH, ...pts.slice(2).map((v) => v[1])) : lowH;
      for (const g of gaps.filter((v) => v.y0 < lowTop).sort((a, b) => a.x - b.x)) { piece(x, g.x - g.a, 0, lowTop); piece(g.x - g.a, g.x + g.a, 0, g.y0); piece(g.x - g.a, g.x + g.a, g.y1, lowTop); x = g.x + g.a; }
      piece(x, hw, 0, lowTop);
    }
    if (only.includes(side)) lay(B, p, -hw, hw, 0, lowH, L, gaps, topAt && ((x) => topAt(-hw + (Math.min(n - 1, Math.max(0, Math.floor(((x + hw) / (2 * hw)) * n))) + 0.5) * (2 * hw) / n)));
    if (broken && !skin && (side === '+z' || side === '+x') && thick(side) >= 0 && (side === '+z' ? w >= d : d > w)) {
      // the broken top, stepping along the longer way
      const t = thick(side);
      let prev = 0;
      for (let i = 0; i < n; i++) {
        const a = -hw + (i * 2 * hw) / n, c = a + (2 * hw) / n, y = topAt!((a + c) / 2);
        J.quad(p(a, y, 0), p(c, y, 0), p(c, y, -t), p(a, y, -t));
        if (i && Math.abs(y - prev) > 1e-3) J.quad(p(a, y, 0), p(a, prev, 0), p(a, prev, -t), p(a, y, -t));
        prev = y;
      }
    }
    for (const { q, g, echo } of gs) {
      const door = (q.sill ?? 0) < 0.01, t = thick(side), deep = q.through ? t : Math.min(q.reveal ?? 0.35, skin ? 0.35 : t / 2);
      if (!skin && !echo) lining(B.of(tint(up ? up.color : color, -0.05)), p, g, 0, -deep, !door);
      if (!q.through && q.color !== null) {
        const P0 = new Tris();
        tflat(P0, (u, v, n0) => p(u, v, n0), g.line, skin ? 0.045 : -deep);
        const c = q.color ?? (door ? tint(color, -0.42) : P.windowDark);
        place(this, o, () => put(this, P0, c, { ...o, jitter: false }));
      }
      if (q.surround !== undefined) surroundT(B.of(q.surround), p, g, Math.min(0.24, q.w * 0.18), 0.075);
    }
  }
  if (!skin && !broken) B.of(o.top ?? tint(up ? up.color : color, 0.02)).quad([-w / 2, h, d / 2], [w / 2, h, d / 2], [w / 2, h, -d / 2], [-w / 2, h, -d / 2]);
  place(this, o, () => B.flush(this, o));
  return this;
}

// ------------------------------------------------------------------ walls on a plan

type Rect = [number, number, number, number]; // x0, x1, z0, z1
interface BlockIn {
  y0?: number;
  h: number;
  color: number;
  /** Broken top (height above the ground at a point). */
  broken?: (x: number, z: number) => number;
  brick?: { from: number; color: number };
  lay?: Lay;
  joint?: number;
  /** Sides not drawn, because another block stands against them, and sides laid in stones (default all drawn). */
  hide?: Side[];
  dress?: Side[];
}

/** One solid length of wall on a plan: stone below, brick above if asked, its top level or broken. */
function block(B: Bags, [x0, x1, z0, z1]: Rect, I: BlockIn) {
  if (x1 - x0 < 1e-3 || z1 - z0 < 1e-3) return;
  const y0 = I.y0 ?? 0, alongX = x1 - x0 >= z1 - z0, L = alongX ? x1 - x0 : z1 - z0;
  const n = I.broken ? Math.max(1, Math.round(L / 1.15)) : 1, stone = B.of(I.joint ?? I.color), brick = I.brick ? B.of(I.brick.color) : stone;
  const from = I.brick ? I.brick.from : Infinity;
  const cell = (i: number): Rect => (alongX ? [x0 + (L * i) / n, x0 + (L * (i + 1)) / n, z0, z1] : [x0, x1, z0 + (L * i) / n, z0 + (L * (i + 1)) / n]);
  const height = (i: number) => {
    const [a, b, c, d] = cell(i);
    return I.broken ? Math.max(y0 + 0.05, Math.min(I.h, I.broken((a + b) / 2, (c + d) / 2))) : I.h;
  };
  const up = (p0: V2, p1: V2, a: number, b: number) => {
    // an upright face, split where stone gives way to brick
    if (b <= a) return;
    const q = (T: Tris, lo: number, hi: number) => { if (hi - lo > 1e-4) T.quad([p0[0], lo, p0[1]], [p1[0], lo, p1[1]], [p1[0], hi, p1[1]], [p0[0], hi, p0[1]]); };
    q(stone, a, Math.min(b, Math.max(a, from)));
    q(brick, Math.max(a, Math.min(b, from)), b);
  };
  const hidden = (s: Side) => I.hide?.includes(s) ?? false;
  // A thick wall that is broken shows how it was built: two faces of laid stone and a core of rubble between
  // them, which has sunk lower. Across its thickness it is cut in three strips, each with its own height.
  const W = alongX ? z1 - z0 : x1 - x0, w0 = alongX ? z0 : x0, cored = !!I.broken && W >= 1.6, face = Math.max(0.45, Math.min(0.9, W * 0.22));
  const cuts = cored ? [w0, w0 + face, w0 + W - face, w0 + W] : [w0, w0 + W], strips = cuts.length - 1;
  const heights = (i: number): number[] => {
    const y = height(i);
    if (!cored) return [y];
    const [a, b, c, d] = cell(i), k = hash2(Math.round((a + b) * 3.1), Math.round((c + d) * 3.1), I.lay?.seed ?? 7), floor = y0 + 0.05;
    const ya = k < 0.3 ? y - 0.22 : y, yb = k > 0.72 ? y - 0.22 : y;
    return [Math.max(floor, ya), Math.max(floor, Math.min(ya, yb) - (k * 7 % 1 < 0.45 ? 0.44 : 0.22)), Math.max(floor, yb)];
  };
  // a point on the plan from its place along the wall and across it
  const at = (u: number, v: number): V2 => (alongX ? [u, v] : [v, u]);
  const rubble = cored ? B.of(tint(I.color, -0.05)) : undefined;
  // `at` mirrors the plan for a wall that runs along z, so its faces are wound the other way
  const side = (p0: V2, p1: V2, a: number, b: number) => (alongX ? up(p0, p1, a, b) : up(p1, p0, a, b));
  let before: number[] | undefined;
  for (let i = 0; i < n; i++) {
    const [a, b, c, d] = cell(i), H = heights(i), u0 = alongX ? a : c, u1 = alongX ? b : d;
    // the two long faces
    const lo = alongX ? '-z' : '-x', hi = alongX ? '+z' : '+x', first = alongX ? '-x' : '-z', last = alongX ? '+x' : '+z';
    if (!hidden(hi)) side(at(u0, cuts[strips]), at(u1, cuts[strips]), y0, H[strips - 1]);
    if (!hidden(lo)) side(at(u1, cuts[0]), at(u0, cuts[0]), y0, H[0]);
    for (let k = 0; k < strips; k++) {
      const y = H[k], T = cored && k === 1 ? rubble! : B.of(tint(y > from ? I.brick!.color : I.color, 0.015));
      const p0 = at(u0, cuts[k + 1]), p1 = at(u1, cuts[k + 1]), p2 = at(u1, cuts[k]), p3 = at(u0, cuts[k]);
      if (alongX) T.quad([p0[0], y, p0[1]], [p1[0], y, p1[1]], [p2[0], y, p2[1]], [p3[0], y, p3[1]]);
      else T.quad([p3[0], y, p3[1]], [p2[0], y, p2[1]], [p1[0], y, p1[1]], [p0[0], y, p0[1]]);
      // the two ends of the wall
      if (i === n - 1 && !hidden(last)) side(at(u1, cuts[k + 1]), at(u1, cuts[k]), y0, y);
      if (i === 0 && !hidden(first)) side(at(u0, cuts[k]), at(u0, cuts[k + 1]), y0, y);
      // the step down to the strip beside it, and to the cell before
      if (k) side(at(u0, cuts[k]), at(u1, cuts[k]), Math.min(y, H[k - 1]), Math.max(y, H[k - 1]));
      if (before) side(at(u0, cuts[k + 1]), at(u0, cuts[k]), Math.min(y, before[k]), Math.max(y, before[k]));
    }
    before = H;
  }
  if (!I.lay) return;
  const top = Math.min(I.h, from);
  for (const s of I.dress ?? SIDES) {
    if (hidden(s)) continue;
    const i = SIDES.indexOf(s), a = (i * Math.PI) / 2, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, dist = (i % 2 ? x1 - x0 : z1 - z0) / 2, hw = (i % 2 ? z1 - z0 : x1 - x0) / 2;
    const p = frame([cx + Math.sin(a) * dist, 0, cz + Math.cos(a) * dist], a);
    const topAt = I.broken ? (u: number) => {
      const v = p(u, 0, 0), t = alongX ? v[0] - x0 : v[2] - z0, across = (alongX ? v[2] : v[0]) - w0;
      const H = heights(Math.max(0, Math.min(n - 1, Math.floor((t / L) * n))));
      return cored ? H[across < face ? 0 : across > W - face ? 2 : 1] : H[0];
    } : undefined;
    lay(B, p, -hw, hw, y0, top, I.lay, [], topAt);
  }
}

/** A round-topped merlon in a frame, its foot at y 0. */
function merlonT(T: Tris, f: Frame, x: number, w: number, h: number, t: number) {
  const k = 5, pts: V2[] = [[x - w / 2, 0], [x + w / 2, 0]];
  for (let i = 0; i <= k; i++) {
    const a = (i / k) * Math.PI;
    pts.push([x + (Math.cos(a) * w) / 2, h - w * 0.42 + Math.sin(a) * w * 0.42]);
  }
  tprism(T, f, pts, -t, 0);
}
/** A parapet along a line of the frame f (outer face at z 0). */
function parapetT(T: Tris, f: Frame, x0: number, x1: number, kind: 'plain' | 'merlons' | 'none', ph = 1.1, t = 0.45) {
  if (kind === 'none' || x1 - x0 < 0.2) return;
  if (kind === 'plain') return void tbox(T, f, x0, x1, 0, ph, -t, 0, true, false);
  tbox(T, f, x0, x1, 0, ph * 0.5, -t, 0, true, false);
  const n = Math.max(1, Math.round((x1 - x0) / 1.7)), s = (x1 - x0) / n;
  for (let i = 0; i < n; i++) merlonT(T, (x, y, z) => f(x, y + ph * 0.5, z), x0 + (i + 0.5) * s, s * 0.6, ph * 0.95, t);
}

function casemateWall(this: Builder, len: number, h: number, color: number, o: CasemateOpts = {}): Builder {
  const form = o.form ?? 'casemate', solid = form !== 'casemate', t = o.t ?? (solid ? 4 : 5), to = o.outer ?? Math.min(1.5, t * 0.32), ti = o.inner ?? Math.min(1.1, t * 0.24);
  const ruin = o.ruin ?? 0, X = len / 2, Z = t / 2, B = new Bags();
  const brick = o.brick && { from: o.brick.from ?? Math.min(2, h * 0.45), color: o.brick.color ?? P.mudBrickCanaan };
  const n = Math.max(1, Math.round(len / (o.bay ?? 6))), bay = len / n, step = form === 'offset' ? (o.step ?? 0.5) : 0;
  const stoneH = brick ? Math.min(h, brick.from) : h;
  const L = layOf(color, { stones: 300, ...o }, len * stoneH * 2 * (ruin ? 0.6 : 1), 'rubble'), joint = jointOf(color, o, 'rubble');
  const I: BlockIn = { h, color, joint, lay: L, brick, broken: ruin > 0 ? brokenAt(h, ruin, o.seed ?? 1) : undefined };
  const roofed = !ruin && o.roof !== false, over = 0.32;
  const topC = brick ? brick.color : P.mudPlasterLevant, floor = o.floor ?? mix(P.rendzinaSoil, P.mudPlasterLevant, 0.5);
  if (solid) {
    // salients and recesses: each length stands forward or back of the next, on both faces
    for (let i = 0; i < n; i++) {
      const e = step ? (i % 2 ? step : 0) : 0;
      block(B, [-X + i * bay, -X + (i + 1) * bay, -Z - e + step, Z - e], { ...I, dress: ['+z', '-z', ...(i === 0 ? ['-x'] : []), ...(i === n - 1 ? ['+x'] : [])] as Side[] });
    }
  } else {
    const doorW = 0.95, doorH = Math.min(1.9, h - 0.5), at = o.doors === true ? Array.from({ length: n }, (_, i) => i) : Array.isArray(o.doors) ? o.doors : [];
    block(B, [-X, X, Z - to, Z], { ...I, dress: ruin || !roofed ? ['+z', '-z', '+x', '-x'] : ['+z', '+x', '-x'] });
    // the inner wall, broken by its doors
    let x = -X;
    for (const i of [...at].sort((a, b) => a - b)) {
      const c = -X + (i + 0.5) * bay, a = c - doorW / 2;
      block(B, [x, a, -Z, -Z + ti], { ...I, dress: ['-z', '-x'] });
      if (!ruin) block(B, [a, a + doorW, -Z, -Z + ti], { ...I, lay: undefined, y0: doorH, color: brick?.color ?? color, joint: brick?.color ?? joint, brick: undefined });
      if (!ruin) tbox(B.of(P.cedarBeam), IDENT, a - 0.25, a + doorW + 0.25, doorH - 0.02, doorH + 0.16, -Z - 0.03, -Z + ti, false, true);
      tbox(B.of(tint(color, 0.03)), IDENT, a, a + doorW, 0, 0.12, -Z - 0.05, -Z + ti, true, false);
      x = a + doorW;
    }
    block(B, [x, X, -Z, -Z + ti], { ...I, dress: ['-z', '+x'] });
    // cross walls
    const tc = Math.min(1, to * 0.7);
    for (let i = 0; i <= n; i++) {
      const c = i === 0 ? -X + tc / 2 : i === n ? X - tc / 2 : -X + i * bay;
      block(B, [c - tc / 2, c + tc / 2, -Z + ti, Z - to], { ...I, hide: ['+z', '-z'], dress: ruin || !roofed ? ['+x', '-x'] : i === 0 ? ['-x'] : i === n ? ['+x'] : [] });
    }
    B.of(floor).quad([-X, 0.06, Z - to], [X, 0.06, Z - to], [X, 0.06, -Z + ti], [-X, 0.06, -Z + ti]);
  }
  let walk = h;
  if (!ruin && (roofed || solid)) {
    // the walk along the top, and its parapet on the outer side
    if (!solid) {
      tbox(B.of(topC), IDENT, -X, X, h - 0.02, h + over, -Z - 0.08, Z, true, true);
      walk = h + over;
      const E = B.of(P.palmLog), m = Math.round(len / 1.1);
      for (let i = 0; i < m; i++) {
        const c = -X + ((i + 0.5) * len) / m;
        tbox(E, IDENT, c - 0.07, c + 0.07, h - 0.02, h + 0.12, -Z - 0.26, -Z, true, true);
      }
    }
    const T = B.of(topC);
    for (let i = 0; i < (step ? n : 1); i++) {
      const e = step ? (i % 2 ? step : 0) : 0, a = step ? -X + i * bay : -X, b = step ? a + bay : X;
      parapetT(T, (u, v, w) => [u, v + walk - 0.01, w + Z - e], a, b, o.parapet ?? 'plain');
    }
  }
  place(this, o, () => {
    B.flush(this, o);
    if (!ruin && (roofed || solid)) deckHere(this, 0, -0.2, len, t - 0.4, walk);
    if (o.collide) {
      if (solid) colliderHere(this, 0, 0, len, t);
      else {
        colliderHere(this, 0, Z - to / 2, len, to);
        colliderHere(this, 0, -Z + ti / 2, len, ti);
        this.sym((s) => colliderHere(this, s * (X - 0.4), 0, 0.8, t));
      }
    }
  });
  return this;
}

function chamberGate(this: Builder, w: number, d: number, h: number, color: number, o: ChamberGateOpts = {}): Builder {
  const k = (o.chambers ?? 6) / 2, pw = o.passage ?? 4.2, ph = Math.min(h - 0.7, o.passageH ?? 3.6), ruin = o.ruin ?? 0;
  const tp = o.pier ?? Math.min(2.2, Math.max(1, (d / (2 * k + 1)) * 0.82)), tw = o.wall ?? Math.min(1.8, (w - pw) * 0.13);
  const X = w / 2, Z = d / 2, px = pw / 2, wx = X - tw, B = new Bags();
  const cd = (d - (k + 1) * tp) / k; // clear depth of a chamber
  const seed = o.seed ?? 1, broken = ruin > 0 ? brokenAt(h, ruin, seed) : undefined;
  const brick = o.brick === false ? undefined : { from: o.brick?.from ?? 1.8, color: o.brick?.color ?? P.mudPlasterLevant };
  const jamb = o.jamb === false ? undefined : (o.jamb ?? P.melekeLimestone);
  const stoneH = Math.min(h, brick?.from ?? h);
  const L = layOf(color, { stones: 680, ...o }, stoneH * (2 * d + 2 * (w - pw) + 4 * k * (wx - px)) * (ruin ? 1.2 : 0.9), 'rubble'), joint = jointOf(color, o, 'rubble');
  const J: Lay | undefined = jamb === undefined ? undefined : { ...L, manner: 'header-stretcher', course: 0.45, stone: 0.8, color: jamb };
  const I: BlockIn = { h, color, joint, lay: L, brick, broken };
  const open = ruin > 0 || o.roof === false;
  const jw = jamb === undefined ? 0 : Math.min(0.75, (wx - px) * 0.25), mirror = (s: number, a: number, b: number): [number, number] => (s > 0 ? [a, b] : [-b, -a]);
  const inn = (s: number): Side => (s > 0 ? '-x' : '+x'), outw = (s: number): Side => (s > 0 ? '+x' : '-x');
  const towers = o.towers === false ? null : { w: 4.8, d: 3, h: 1.8, ...(o.towers ?? {}) };
  const twd = towers ? Math.min(towers.w, X - px) : 0;
  for (const s of [1, -1]) {
    block(B, [...mirror(s, wx, X), -Z, Z] as Rect, { ...I, dress: open ? [outw(s), inn(s), '+z', '-z'] : [outw(s), '+z', '-z'] });
    for (let i = 0; i <= k; i++) {
      const z1 = Z - i * (tp + cd), z0 = z1 - tp, ends: Side[] = open ? ['+z', '-z'] : i === 0 ? ['+z', '-z'] : ['+z', '-z'];
      block(B, [...mirror(s, px + jw, wx), z0, z1] as Rect, { ...I, hide: [outw(s), ...(jw ? [inn(s)] : [])], dress: ends });
      if (jw) block(B, [...mirror(s, px, px + jw), z0, z1] as Rect, { ...I, color: jamb!, joint: tint(jamb!, -0.1), lay: J, hide: [outw(s)], dress: [inn(s), '+z', '-z'] });
      if (o.slabs) {
        // big slabs on edge along the ends of the piers, uneven at the top
        const S = B.of(tint(jamb ?? color, 0.02)), m = Math.max(1, Math.round(tp / 1.1));
        for (let j = 0; j < m; j++) {
          const a = z0 + (tp * j) / m + 0.04, b = z0 + (tp * (j + 1)) / m - 0.04, sh = Math.min(h - 0.2, 1.65 + 0.35 * hash2(i, j + s, seed)), [x0, x1] = mirror(s, px - 0.32, px);
          tbox(S, IDENT, x0, x1, 0, sh, a, b, true, false);
        }
      }
    }
    if (o.benches !== false) for (let i = 0; i < k; i++) {
      // a plastered bench round three sides of each room
      const z1 = Z - tp - i * (tp + cd), z0 = z1 - cd, T = B.of(P.limePlasterLevant), bw = Math.min(0.5, cd * 0.2), bh = 0.42;
      const [a, b] = mirror(s, wx - bw, wx), [e, f] = mirror(s, px + jw + 0.1, wx - bw);
      tbox(T, IDENT, a, b, 0, bh, z0, z1, true, false);
      tbox(T, IDENT, e, f, 0, bh, z0, z0 + bw, true, false);
      tbox(T, IDENT, e, f, 0, bh, z1 - bw, z1, true, false);
    }
    if (towers) {
      const th = h + (ruin ? 0 : towers.h), R: Rect = [...mirror(s, px + 0.25, px + 0.25 + twd - 0.25), Z, Z + towers.d] as Rect;
      block(B, R, { ...I, h: th, brick, hide: ['-z'], dress: ['+z', '+x', '-x'] });
      if (jw && J) for (const c of [1, -1]) {
        // dressed corners
        const cx = c > 0 ? R[1] : R[0], [a, b] = c > 0 ? [cx - 0.75, cx + 0.03] : [cx - 0.03, cx + 0.75];
        block(B, [a, b, R[3] - 0.75, R[3] + 0.03], { ...I, h: Math.min(th, stoneH), brick: undefined, color: jamb!, joint: tint(jamb!, -0.1), lay: J, dress: ['+z', c > 0 ? '+x' : '-x'], broken: broken && ((x, z) => broken(x, z) + 0.22) });
      }
      if (!ruin) {
        // the tower goes on up behind, over the first pier
        const back: Rect = [R[0], R[1], Z - tp, Z];
        block(B, back, { ...I, y0: h, h: th, lay: undefined, brick: brick && { ...brick, from: 0 }, hide: ['+z'] });
        const T = B.of(brick?.color ?? color), pk = o.parapet ?? 'merlons', zc = (Z - tp + Z + towers.d) / 2, tl = towers.d + tp, cx = (R[0] + R[1]) / 2, ww = R[1] - R[0];
        for (let i = 0; i < 4; i++) {
          const a = (i * Math.PI) / 2, dist = (i % 2 ? ww : tl) / 2, hl = (i % 2 ? tl : ww) / 2 - (i % 2 ? 0.45 : 0);
          parapetT(T, frame([cx + Math.sin(a) * dist, th - 0.01, zc + Math.cos(a) * dist], a), -hl, hl, pk);
        }
      }
    }
  }
  // the ground: a paved passage and beaten chamber floors
  const pave = o.paving ?? tint(P.rendzinaSoil, 0.04), zf = Z + (towers ? towers.d : 0) + 0.6;
  for (const s of [1, -1]) {
    const [a, b] = mirror(s, px, wx);
    B.of(tint(P.mudPlasterLevant, -0.03)).quad([a, 0.05, Z], [b, 0.05, Z], [b, 0.05, -Z], [a, 0.05, -Z]);
  }
  tbox(B.of(pave), IDENT, -px, px, -0.05, 0.08, -Z - 0.6, zf, true, false);
  tbox(B.of(tint(jamb ?? color, 0.03)), IDENT, -px, px, 0.08, 0.2, Z - tp * 0.55, Z - tp * 0.55 + 0.6, true, false); // threshold
  if (o.drain !== false) {
    // a covered drain down the middle, its slabs missing here and there
    const D = B.of(tint(P.rendzinaSoil, -0.28)), S = B.of(tint(color, 0.04)), z0 = -Z - 0.5, z1 = zf - 0.05, m = Math.round((z1 - z0) / 0.85);
    D.quad([-0.32, 0.09, z1], [0.32, 0.09, z1], [0.32, 0.09, z0], [-0.32, 0.09, z0]);
    for (let i = 0; i < m; i++) if (ruin ? hash2(i, 3, seed) > 0.35 * ruin : true) {
      const a = z0 + ((z1 - z0) * i) / m, b = a + (z1 - z0) / m - 0.06;
      if (b > Z - tp * 0.55 - 0.02 && a < Z - tp * 0.55 + 0.62) continue;
      tbox(S, IDENT, -0.5, 0.5, 0.05, 0.13, a, b, true, false);
    }
  }
  const wallC = brick?.color ?? color;
  if (!ruin) {
    // the heads over the passage at every pair of piers, and over the mouths of the rooms
    const H = B.of(wallC), arch = o.head === 'arch';
    for (let i = 0; i <= k; i++) {
      const z1 = Z - i * (tp + cd), z0 = z1 - tp;
      if (arch) {
        const g = gapOf(0, 0, pw, ph, 'round'), f: Pt = (x, y, n) => [x, y, z1 + n];
        const outline: V2[] = [[-px - 0.001, g.ys], ...g.line.slice(1, -1), [px + 0.001, g.ys], [px + 0.001, h], [-px - 0.001, h]];
        tprism(H, f, outline, -tp, 0);
      } else {
        tbox(H, IDENT, -px, px, ph + 0.28, h, z0, z1, true, true);
        const m = Math.max(2, Math.round(tp / 0.5));
        for (let j = 0; j < m; j++) tbox(B.of(P.cedarBeam), IDENT, -px - 0.3, px + 0.3, ph, ph + 0.28, z0 + (tp * (j + 0.12)) / m, z0 + (tp * (j + 0.88)) / m, true, true);
      }
      if (i < k) for (const s of [1, -1]) {
        const [a, b] = mirror(s, px + 0.02, px + 0.5);
        tbox(H, IDENT, a, b, ph + 0.24, h, z0 - cd, z0, true, true);
        tbox(B.of(P.cedarBeam), IDENT, a, b, ph, ph + 0.24, z0 - cd - (arch ? 0 : 0.2), z0 + (arch ? 0 : 0.2), true, true);
      }
    }
    if (o.roof !== false) {
      const T = B.of(tint(wallC, 0.03));
      tbox(T, IDENT, -X, X, h, h + 0.3, -Z, Z, true, true);
      const pk = o.parapet ?? 'merlons', P0 = B.of(wallC), y = h + 0.29;
      const at = (i: number) => frame([Math.sin((i * Math.PI) / 2) * (i % 2 ? X : Z), y, Math.cos((i * Math.PI) / 2) * (i % 2 ? X : Z)], (i * Math.PI) / 2);
      parapetT(P0, at(1), -Z + 0.45, Z - 0.45, pk);
      parapetT(P0, at(3), -Z + 0.45, Z - 0.45, pk);
      parapetT(P0, at(2), -X, X, pk);
      // the front between and beside the towers
      const e = towers ? px + 0.25 : X;
      parapetT(P0, at(0), -e, e, pk);
      if (towers && X - (px + twd) > 0.3) for (const s of [1, -1]) parapetT(P0, at(0), ...mirror(s, px + twd, X), pk);
    }
  }
  place(this, o, () => {
    B.flush(this, o);
    if (o.collide) for (const s of [1, -1]) {
      colliderHere(this, s * (wx + tw / 2), 0, tw, d);
      for (let i = 0; i <= k; i++) colliderHere(this, s * (px + (wx - px) / 2), Z - i * (tp + cd) - tp / 2, wx - px, tp);
      if (towers) colliderHere(this, s * (px + 0.125 + twd / 2), Z + towers.d / 2, twd, towers.d);
    }
    if (o.outer) {
      const g = typeof o.outer === 'object' ? o.outer : {};
      this.chamberGate(g.w ?? Math.min(w, pw + 9), g.d ?? d * 0.5, h * 0.85, color, { ...o, at: [g.x ?? 0, 0, g.z ?? d / 2 + (towers ? towers.d : 0) + 8 + (g.d ?? d * 0.5) / 2], facing: undefined, rotY: 0, rot: undefined, outer: false, chambers: 2, towers: false, seed: seed + 1 });
    }
  });
  return this;
}

// ------------------------------------------------------------------ ramparts

/** How far a `rampart` reaches from the middle of its top: outward (with the footing wall) and inward. */
export function rampartRun(h: number, o?: RampartOpts): { out: number; back: number } {
  const top = o?.top ?? 6, a = ((o?.angle ?? 32) * Math.PI) / 180, b = ((o?.inner ?? 45) * Math.PI) / 180, f = o?.footing ?? 1.6;
  return { out: top / 2 + Math.max(0, h - f) / Math.tan(a) + (f > 0 ? (o?.footingT ?? 0.9) : 0), back: top / 2 + (b > 1.55 ? 0 : h / Math.tan(b)) };
}

function rampart(this: Builder, len: number, h: number, o: RampartOpts = {}): Builder {
  const B = new Bags(), top = o.top ?? 6, a = ((o.angle ?? 32) * Math.PI) / 180, f = Math.min(h * 0.6, o.footing ?? 1.6), ft = o.footingT ?? 0.9;
  const out = top / 2 + Math.max(0, h - f) / Math.tan(a), back = rampartRun(h, o).back;
  const earth = o.earth ?? P.rendzinaSoil, plaster = o.plaster ?? P.limePlasterLevant, stone = o.stone ?? P.mizziLimestone;
  const R = o.radius, sweep = o.sweep ?? Math.PI / 2, start = o.start ?? -sweep / 2;
  const n = R === undefined ? Math.max(1, Math.round(len / 5)) : Math.max(3, Math.ceil((sweep * (R + out)) / 5));
  // a point of the section (u out from the middle of the top, y up) at a step along the bank
  const at = (i: number, u: number, y: number): V => {
    if (R === undefined) return [-len / 2 + (len * i) / n, y, u];
    const g = start + (sweep * i) / n;
    return [Math.sin(g) * (R + u), y, Math.cos(g) * (R + u)];
  };
  const crest = 0.18; // the edge of the plaster shows as a thin lip
  for (let i = 0; i < n; i++) {
    const q = (T: Tris, u0: number, y0: number, u1: number, y1: number) => T.quad(at(i, u0, y0), at(i + 1, u0, y0), at(i + 1, u1, y1), at(i, u1, y1));
    q(B.of(tint(earth, 0.02)), top / 2 - 0.4, h, -top / 2, h);
    // the slope, in two fields with a faint patch now and then
    const mid = 0.45 + 0.1 * hash2(i, 1, 3), um = top / 2 + (out - top / 2) * mid, ym = h - (h - f) * mid;
    q(B.of(tint(plaster, 0.012 * (i % 2 ? 1 : -1))), um, ym, top / 2, h + 0.02);
    q(B.of(tint(plaster, -0.02 + 0.014 * (i % 2 ? -1 : 1))), out, f, um, ym);
    q(B.of(plaster), top / 2, h + 0.02, top / 2 - 0.4, h + 0.02 - crest * 0);
    if (f > 0) {
      const S = B.of(tint(stone, i % 2 ? 0.01 : -0.015));
      q(S, out + ft, 0, out + ft, f);
      q(B.of(tint(stone, 0.03)), out + ft, f, out - 0.1, f);
      if (o.masonry !== 'plain') {
        // its stones, laid on the chord of each length
        const a0 = at(i, out + ft, 0), b0 = at(i + 1, out + ft, 0), l = Math.hypot(b0[0] - a0[0], b0[2] - a0[2]);
        lay(B, frame([(a0[0] + b0[0]) / 2, 0, (a0[2] + b0[2]) / 2], Math.atan2(-(b0[2] - a0[2]), b0[0] - a0[0])), -l / 2, l / 2, 0, f, { ...layOf(stone, { stones: 160, stone: 0.7, course: 0.5 }, l * n * f, 'rubble'), manner: o.masonry ?? 'rubble', seed: i + 1 });
      }
    }
    q(B.of(earth), -top / 2, h, -back, 0);
  }
  const cut: V2[] = [[out, 0], [out, f], [top / 2, h], [-top / 2, h], [-back, 0]];
  for (const i of [0, n]) {
    tflat(B.of(tint(earth, -0.05)), (u, y) => at(i, u, y), cut, 0);
    if (f > 0) tflat(B.of(tint(stone, -0.03)), (u, y) => at(i, u, y), [[out, 0], [out + ft, 0], [out + ft, f], [out, f]], 0);
    if (o.strata !== false) for (let k = 0; k < 4; k++) {
      // layers tipped from the inner side outward, dark earth and white chalk in turn
      const y0 = h * (0.1 + k * 0.22), y1 = y0 + h * 0.08, e = i ? 0.02 : -0.02;
      const right = (y: number) => (y <= f ? out : out - (y - f) / Math.tan(a)) - 0.4, left = (y: number) => -back + (back - top / 2) * (y / h) + 0.4;
      const p = (u: number, y: number): V => { const v = at(i, u, y), w = at(i ? n - 1 : 1, u, y), l = Math.hypot(v[0] - w[0], v[2] - w[2]) || 1; return [v[0] + ((v[0] - w[0]) / l) * Math.abs(e), v[1], v[2] + ((v[2] - w[2]) / l) * Math.abs(e)]; };
      const lo = Math.max(0.05, y0 - h * 0.07);
      B.of(k % 2 ? P.nariChalk : tint(earth, -0.12)).quad(p(left(lo), lo), p(right(y0), y0), p(right(y1), y1), p(left(lo + h * 0.08), lo + h * 0.08));
    }
  }
  place(this, o, () => {
    B.flush(this, o);
    if (o.deck !== false) for (let i = 0; i < (R === undefined ? 1 : n); i++) {
      if (R === undefined) deckHere(this, 0, 0, len, top, h);
      else {
        const g = start + (sweep * (i + 0.5)) / n;
        this.group({ at: [Math.sin(g) * R, 0, Math.cos(g) * R], rotY: g }, () => deckHere(this, 0, 0, (sweep * (R + top / 2)) / n + 0.3, top, h));
      }
    }
  });
  return this;
}

// ------------------------------------------------------------------ stones, altars and capitals

function standingStone(this: Builder, h: number, color: number, o: StandingStoneOpts = {}): Builder {
  const slab = o.form === 'slab', w = o.w ?? h * (slab ? 0.42 : 0.32), d = o.d ?? w * (slab ? 0.36 : 0.72), head = o.head ?? 'round', seed = o.seed ?? Math.round(h * 100);
  const rnd = mulberry32(seed * 131 + 7), T = new Tris(), m = 7, lean = o.lean ?? (rnd() - 0.5) * h * 0.05, turnBy = rnd() * 0.5;
  // rings from the ground up: width as a share of the foot, and height
  const top: V2[] = head === 'flat' ? [[0.8, 0.94], [0.72, 1]] : head === 'point' ? [[0.7, 0.8], [0.4, 0.95], [0.12, 1]] : [[0.82, 0.84], [0.62, 0.95], [0.28, 1]];
  const rows: V2[] = [[1, -0.02], [1.04, 0.2], [0.93, 0.52], ...top];
  const wob = Array.from({ length: m }, () => 0.86 + rnd() * 0.28), rings = rows.map(([k, v], i) => Array.from({ length: m }, (_, j): V => {
    const a = ((j + turnBy) / m) * TAU, s = Math.sin(a), c = Math.cos(a), sq = 1 / Math.pow(Math.pow(Math.abs(s), 3) + Math.pow(Math.abs(c), 3), 1 / 3);
    const r = k * wob[j] * (1 + (rnd() - 0.5) * 0.12) * sq;
    return [(s * r * w) / 2 + lean * v, v * h * (i > 2 ? 1 - rnd() * 0.02 : 1), (c * r * d) / 2];
  }));
  for (let i = 0; i + 1 < rings.length; i++) for (let j = 0; j < m; j++) T.quad(rings[i][j], rings[i][(j + 1) % m], rings[i + 1][(j + 1) % m], rings[i + 1][j]);
  const r = rings[rings.length - 1];
  for (let j = 1; j + 1 < m; j++) T.tri(r[0], r[j], r[j + 1]);
  place(this, o, () => put(this, T, color, o));
  return this;
}

function hornedAltar(this: Builder, w: number, color: number, o: HornedAltarOpts = {}): Builder {
  const court = (o.form ?? (w > 0.8 ? 'court' : 'incense')) === 'court', h = o.h ?? (court ? w : w * 1.7), hr = o.horn ?? w * (court ? 0.17 : 0.24), B = new Bags(), X = w / 2;
  const T = B.of(color);
  if (court) {
    // three courses of big blocks, the joints of one over the middles of the next
    const n = 3, J = B.of(tint(color, -0.12));
    tbox(J, IDENT, -X + 0.02, X - 0.02, 0, h - 0.01, -X + 0.02, X - 0.02, true, false);
    for (let i = 0; i < n; i++) for (let s = 0; s < 4; s++) {
      const f = frame([0, 0, 0], (s * Math.PI) / 2), y0 = (h * i) / n + (i ? 0.012 : 0), y1 = (h * (i + 1)) / n - 0.012, cut = (i + s) % 2 ? 0.12 * w : -0.14 * w;
      B.of(tint(color, 0.016 * (((i * 5 + s * 3) % 4) - 1.5))).quad(f(-X, y0, X), f(cut - 0.012, y0, X), f(cut - 0.012, y1, X), f(-X, y1, X));
      B.of(tint(color, 0.016 * (((i * 3 + s * 7) % 4) - 1.5))).quad(f(cut + 0.012, y0, X), f(X, y0, X), f(X, y1, X), f(cut + 0.012, y1, X));
    }
  } else {
    // one stone: a waist, a double moulding, and the block that carries the horns
    const pr: V2[] = [[1, 0], [1, 0.1], [0.8, 0.13], [0.76, 0.62], [0.96, 0.66], [0.96, 0.71], [0.86, 0.73], [0.86, 0.76], [1, 0.8], [1, 1]];
    turn(T, pr.map(([a, b]) => [a * X * Math.SQRT2, b * h] as V2), 4);
  }
  T.quad([-X, h, X], [X, h, X], [X, h, -X], [-X, h, -X]);
  // the horns: each rises from its corner, upright outside and hollow towards the middle
  for (const sx of [1, -1]) for (const sz of [1, -1]) {
    const p = (u: number, y: number, v: number): V => [sx * (X - u * hr), h + y * hr, sz * (X - v * hr)];
    const tip = p(0.12, 1.15, 0.12), a = p(0, 0, 0), b = p(1.1, 0, 0), c = p(1.1, 0, 1.1), d = p(0, 0, 1.1), ma = p(0.02, 0.62, 0.02), mb = p(0.5, 0.45, 0.02), mc = p(0.5, 0.4, 0.5), md = p(0.02, 0.45, 0.5);
    T.quad(a, b, mb, ma); T.quad(b, c, mc, mb); T.quad(c, d, md, mc); T.quad(d, a, ma, md);
    for (const [u, v] of [[ma, mb], [mb, mc], [mc, md], [md, ma]] as [V, V][]) T.tri(u, v, tip);
  }
  const e = X * 0.55;
  B.of(o.hearth ?? tint(P.mosaicBlack, 0.08)).quad([-e, h + 0.012, e], [e, h + 0.012, e], [e, h + 0.012, -e], [-e, h + 0.012, -e]);
  place(this, o, () => B.flush(this, o));
  return this;
}

function voluteCapital(this: Builder, w: number, color: number, o: VoluteCapitalOpts = {}): Builder {
  const h = o.h ?? w * 0.46, t = o.t ?? w * 0.42, pw = o.pierW ?? w * 0.46, B = new Bags(), y0 = o.pier ?? 0;
  const T = B.of(color), K = B.of(o.relief ?? tint(color, 0.05)), D = B.of(tint(color, -0.09));
  if (o.pier) {
    tbox(T, IDENT, -pw / 2, pw / 2, 0, y0, -t / 2, t / 2, true, false);
    tbox(K, IDENT, -pw / 2 - 0.03, pw / 2 + 0.03, 0, h * 0.14, -t / 2 - 0.03, t / 2 + 0.03, true, false);
  }
  const f: Pt = (x, y, n) => [x, y0 + y, n];
  // the slab: narrow at its foot, two round ends, a flat top
  const R = h * 0.4, cx = w / 2 - R, cy = h * 0.47, pts: V2[] = [[-pw / 2, 0], [pw / 2, 0]];
  const arc = (s: number, a0: number, a1: number, k: number) => Array.from({ length: k + 1 }, (_, i): V2 => { const a = a0 + ((a1 - a0) * i) / k; return [s * (cx + Math.cos(a) * R), cy + Math.sin(a) * R]; });
  pts.push(...arc(1, -1.9, 1.15, 9), [w * 0.4, h], [-w * 0.4, h], ...arc(-1, 1.15, -1.9, 9));
  tprism(T, f, pts, -t / 2, t / 2);
  tbox(K, f, -w * 0.43, w * 0.43, h * 0.9, h, -t / 2 - 0.02, t / 2 + 0.02, true, true);
  const band = Math.max(0.018, h * 0.075), up = Math.max(0.018, w * 0.022);
  for (const m of o.pilaster ? [1] : [1, -1]) {
    const g: Pt = (x, y, n) => f(x * m, y, m * (t / 2 + n));
    for (const s of [1, -1]) {
      // the volute: a band that leaves the point of the triangle, swings out over the end and rolls in
      const turns = 1.55, k = 20, path: V2[] = [[s * w * 0.02, h * 0.1], [s * w * 0.08, h * 0.52]];
      for (let i = 0; i <= k; i++) {
        const u = i / k, a = Math.PI * 0.86 - u * turns * TAU, r = (R - band * 0.7) * Math.pow(1 - u, 0.8) + band * 0.4;
        path.push([s * (cx + Math.cos(a) * r), cy + Math.sin(a) * r]);
      }
      for (let i = 0; i + 1 < path.length; i++) {
        const nrm = (j: number): V2 => { const a = path[Math.max(0, j - 1)], b = path[Math.min(path.length - 1, j + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; };
        const wd = (j: number) => (band / 2) * (1 - 0.45 * (j / path.length)), a = path[i], b = path[i + 1], na = nrm(i), nb = nrm(i + 1), wa = wd(i), wb = wd(i + 1);
        K.quad(g(a[0] - na[0] * wa, a[1] - na[1] * wa, up), g(b[0] - nb[0] * wb, b[1] - nb[1] * wb, up), g(b[0] + nb[0] * wb, b[1] + nb[1] * wb, up), g(a[0] + na[0] * wa, a[1] + na[1] * wa, up));
        for (const e of [1, -1]) K.quad(g(a[0] + e * na[0] * wa, a[1] + e * na[1] * wa, up), g(b[0] + e * nb[0] * wb, b[1] + e * nb[1] * wb, up), g(b[0] + e * nb[0] * wb, b[1] + e * nb[1] * wb, 0), g(a[0] + e * na[0] * wa, a[1] + e * na[1] * wa, 0));
      }
    }
    // the triangle in the middle, raised, with a sunk field
    tprism(K, g, [[-w * 0.15, h * 0.06], [w * 0.15, h * 0.06], [0, h * 0.72]], 0, up * 1.4);
    tflat(D, g, [[-w * 0.095, h * 0.11], [w * 0.095, h * 0.11], [0, h * 0.54]], up * 1.4 + 0.006);
  }
  place(this, o, () => B.flush(this, o));
  return this;
}

function pillarRow(this: Builder, len: number, h: number, color: number, o: PillarRowOpts = {}): Builder {
  const B = new Bags(), s = o.size ?? 0.42, n = o.n ?? Math.max(2, Math.round(len / 1.7) + 1), xs = o.xs ?? Array.from({ length: n }, (_, i) => -len / 2 + s / 2 + ((len - s) * i) / (n - 1));
  const rnd = mulberry32((o.seed ?? 1) * 313 + Math.round(len * 10)), between = o.between ?? 'none', bh = o.betweenH ?? 0.65;
  for (const x of xs) {
    // one stone, roughly squared: no two quite alike
    const T = B.of(tint(color, (rnd() - 0.5) * 0.05)), c = (sx: number, sz: number, y: number, k: number): V => [x + sx * (s / 2) * (k - rnd() * 0.12), y, sz * (s / 2) * (k - rnd() * 0.12)];
    const ring = (y: number, k: number) => [c(-1, 1, y, k), c(1, 1, y, k), c(1, -1, y, k), c(-1, -1, y, k)], a = ring(0, 1.08), b = ring(h * 0.55, 1), d = ring(h, 0.94);
    for (let i = 0; i < 4; i++) {
      T.quad(a[i], a[(i + 1) % 4], b[(i + 1) % 4], b[i]);
      T.quad(b[i], b[(i + 1) % 4], d[(i + 1) % 4], d[i]);
    }
    T.quad(d[0], d[1], d[2], d[3]);
  }
  for (let i = 0; i + 1 < xs.length; i++) {
    if (between === 'none' || o.gaps?.includes(i)) continue;
    const a = xs[i] + s / 2 - 0.03, b = xs[i + 1] - s / 2 + 0.03, w = b - a;
    if (between === 'wall') {
      const L: Lay = { manner: 'rubble', rough: false, course: bh / 2, stone: Math.max(0.4, w / 3), color, seed: (o.seed ?? 1) + i };
      block(B, [a, b, -s * 0.4, s * 0.4], { h: bh, color, joint: tint(color, -0.13), lay: L, hide: ['+x', '-x'] });
    } else {
      // a trough: a block hollowed out, on a low footing
      const T = B.of(tint(color, 0.02)), t = 0.09, z = s * 0.52;
      tbox(B.of(tint(color, -0.08)), IDENT, a, b, 0, bh * 0.45, -z * 0.8, z * 0.8, true, false);
      for (const e of [1, -1]) tbox(T, IDENT, a, b, bh * 0.45, bh, e > 0 ? z - t : -z, e > 0 ? z : -z + t, true, true);
      for (const [p, q] of [[a, a + t], [b - t, b]]) tbox(T, IDENT, p, q, bh * 0.45, bh, -z + t, z - t, true, true);
      B.of(tint(color, -0.16)).quad([a, bh * 0.62, z - t], [b, bh * 0.62, z - t], [b, bh * 0.62, -z + t], [a, bh * 0.62, -z + t]);
    }
  }
  const lin = o.lintel ?? 'timber';
  if (lin !== 'none') {
    const c = o.lintelColor ?? (lin === 'timber' ? P.cedarBeam : tint(color, 0.02)), T = B.of(c), x0 = xs[0] - s / 2, x1 = xs[xs.length - 1] + s / 2;
    if (lin === 'timber') for (const e of [1, -1]) tbox(T, IDENT, x0 - 0.06, x1 + 0.06, h - 0.01, h + 0.2, e * s * 0.24 - 0.09, e * s * 0.24 + 0.09, true, true);
    else for (let i = 0; i + 1 < xs.length; i++) tbox(T, IDENT, i ? xs[i] + 0.012 : x0, i + 2 < xs.length ? xs[i + 1] - 0.012 : x1, h - 0.01, h + 0.28 + 0.03 * hash2(i, 0, 2), -s * 0.46, s * 0.46, true, true);
  }
  this.group({ at: o.at, rotY: (o.rotY ?? 0) + (o.axis === 'z' ? -Math.PI / 2 : 0), rot: o.rot }, () => B.flush(this, o));
  return this;
}

// ------------------------------------------------------------------ cut ground

/** A closed outline of a hole in the ground, anticlockwise from above, as [x, z]. */
const holeLine = (p: PitSpec, mouth = false): V2[] => {
  const x = p.x ?? 0, z = p.z ?? 0;
  if (p.round || mouth) {
    const rx = mouth ? p.mouth! / 2 : p.w / 2, rz = mouth ? p.mouth! / 2 : p.d / 2, n = mouth ? 10 : 16;
    return Array.from({ length: n }, (_, i) => { const a = ((i + 0.5) / n) * TAU; return [x + Math.sin(a) * rx, z + Math.cos(a) * rz] as V2; });
  }
  return [[x - p.w / 2, z + p.d / 2], [x + p.w / 2, z + p.d / 2], [x + p.w / 2, z - p.d / 2], [x - p.w / 2, z - p.d / 2]];
};

function cutPits(this: Builder, pits: PitSpec[], o: CutPitsOpts = {}): Builder {
  if (!pits.length) return this;
  const m = Math.max(1.8, o.margin ?? 2), lift = o.lift ?? 0.09, pave = o.paving ?? P.nariChalk, rock = o.color ?? tint(pave, -0.05), B = new Bags(), rnd = mulberry32((o.seed ?? 1) * 991 + 5);
  const X0 = Math.min(...pits.map((p) => (p.x ?? 0) - p.w / 2)) - m, X1 = Math.max(...pits.map((p) => (p.x ?? 0) + p.w / 2)) + m;
  const Z0 = Math.min(...pits.map((p) => (p.z ?? 0) - p.d / 2)) - m, Z1 = Math.max(...pits.map((p) => (p.z ?? 0) + p.d / 2)) + m;
  // the edge of the margin
  let edge: V2[] = [[X0, Z1], [X1, Z1], [X1, Z0], [X0, Z0]];
  if (o.rough !== false) edge = edge.flatMap((a, i) => {
    const b = edge[(i + 1) % 4], n = Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.6)), l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l;
    return Array.from({ length: n }, (_, k): V2 => { const t = k / n, e = k ? (rnd() - 0.35) * 0.55 : 0.1; return [a[0] + (b[0] - a[0]) * t + nx * e, a[1] + (b[1] - a[1]) * t + nz * e]; });
  });
  const holes = pits.filter((p) => !p.closed).map((p) => holeLine(p)).concat(pits.filter((p) => p.closed && p.mouth).map((p) => holeLine(p, true)));
  const vec = (l: V2[]) => l.map(([u, v]) => new THREE.Vector2(u, v)), all = [edge, ...holes].flat(), T = B.of(pave);
  for (const [i, j, k] of THREE.ShapeUtils.triangulateShape(vec(edge), holes.map(vec))) T.tri([all[i][0], lift, all[i][1]], [all[j][0], lift, all[j][1]], [all[k][0], lift, all[k][1]]);
  // its rim runs out into the ground
  edge.forEach((a, i) => {
    const b = edge[(i + 1) % edge.length], cx = (X0 + X1) / 2, cz = (Z0 + Z1) / 2, e = (v: V2): V => { const l = Math.hypot(v[0] - cx, v[1] - cz) || 1, k = lift * 1.4 + 0.1; return [v[0] + ((v[0] - cx) / l) * k, -0.12, v[1] + ((v[1] - cz) / l) * k]; };
    B.of(tint(pave, -0.02)).quad([a[0], lift, a[1]], [b[0], lift, b[1]], e(b), e(a));
  });
  const decks: [number, number, number, number, number][] = [], waters: { line: V2[]; y: number }[] = [];
  let deep = 0;
  for (const p of pits) {
    deep = Math.max(deep, p.depth);
    const c = p.color ?? rock, W = B.of(tint(c, -0.03)), x = p.x ?? 0, z = p.z ?? 0, D = -p.depth;
    if (p.closed) {
      if (p.mouth) {
        // a short neck and darkness below
        const L = holeLine(p, true), K = B.of(tint(c, -0.42));
        L.forEach((a, i) => { const b = L[(i + 1) % L.length]; W.quad([a[0], lift, a[1]], [b[0], lift, b[1]], [b[0], -0.6, b[1]], [a[0], -0.6, a[1]]); });
        tflat(K, (u, v, w) => [u, w, v], L, -0.6);
      }
      continue;
    }
    const L = holeLine(p), full = L.length === 4 ? SIDES : undefined;
    L.forEach((a, i) => {
      const b = L[(i + 1) % L.length];
      if (full && p.skip?.includes(full[i])) return;
      B.of(tint(c, -0.03 - 0.02 * (i % 2))).quad([a[0], D, a[1]], [b[0], D, b[1]], [b[0], lift, b[1]], [a[0], lift, a[1]]);
    });
    tflat(B.of(p.floor ?? tint(c, -0.06)), (u, v, w) => [u, w, v], L, D);
    if (p.depth > 0.3) decks.push([x, z, p.w, p.d, D]);
    if (p.steps) {
      const st = typeof p.steps === 'string' ? { side: p.steps } : p.steps, i = SIDES.indexOf(st.side), along = i % 2 ? p.w : p.d, across = i % 2 ? p.d : p.w;
      const n = Math.max(2, Math.round(p.depth / (st.riser ?? 0.25))), r = p.depth / n, td = Math.min(st.tread ?? 0.32, (along * 0.92) / (n - 1)), a = (i * Math.PI) / 2, sw = st.w ?? across, off = st.at ?? 0;
      const f = frame([x + (Math.sin(a) * along) / 2, 0, z + (Math.cos(a) * along) / 2], a);
      for (let k = 1; k < n; k++) {
        const S = B.of(tint(c, k % 2 ? 0.015 : -0.01)), y = -k * r, x0 = off - sw / 2, x1 = off + sw / 2, z1 = -(k - 1) * td, z0 = -k * td;
        S.quad(f(x0, y, z1), f(x1, y, z1), f(x1, y, z0), f(x0, y, z0));
        S.quad(f(x0, y - r, z0), f(x1, y - r, z0), f(x1, y, z0), f(x0, y, z0));
        if (sw < across - 0.05) for (const e of [x0, x1]) S.quad(f(e, D, z1), f(e, D, z0), f(e, y, z0), f(e, y, z1));
        const q = f(off, 0, (z0 + z1) / 2);
        decks.push([q[0], q[2], i % 2 ? td + 0.02 : sw, i % 2 ? sw : td + 0.02, y]);
      }
    }
    if (p.water !== undefined) waters.push({ line: L, y: -p.water });
  }
  // the ground to walk on, in strips between the holes
  const open = pits.filter((p) => !p.closed), zs = [...new Set([Z0, Z1, ...open.flatMap((p) => [(p.z ?? 0) - p.d / 2, (p.z ?? 0) + p.d / 2])])].sort((a, b) => a - b);
  for (let j = 0; j + 1 < zs.length; j++) {
    const a = zs[j], b = zs[j + 1], c = (a + b) / 2;
    if (b - a < 0.02) continue;
    let spans: V2[] = [[X0, X1]];
    for (const p of open) if (Math.abs(c - (p.z ?? 0)) < p.d / 2) {
      const l = (p.x ?? 0) - p.w / 2, r = (p.x ?? 0) + p.w / 2;
      spans = spans.flatMap(([s, t]): V2[] => (r <= s || l >= t ? [[s, t]] : ([[s, l], [r, t]] as V2[]).filter(([u, v]) => v - u > 0.02)));
    }
    for (const [s, t] of spans) decks.push([(s + t) / 2, c, t - s, b - a, lift]);
  }
  place(this, o, () => {
    B.flush(this, o);
    for (const w of waters) {
      const S = new Tris();
      tflat(S, (u, v, y) => [u, y, v], w.line, w.y);
      this.add(S.geometry(), o.waterColor ?? mix(P.water, P.cisternPlaster, 0.25), { mat: 'glass', jitter: false });
    }
    this.dig([[X0, Z0], [X1, Z0], [X1, Z1], [X0, Z1]], deep + 0.4, { slope: m - 0.3, color: tint(rock, -0.1) });
    for (const [x, z, w, d, y] of decks) deckHere(this, x, z, w, d, y);
  });
  return this;
}

function rockFront(this: Builder, w: number, h: number, color: number, o: RockFrontOpts = {}): Builder {
  const B = new Bags(), rough = o.rough ?? 0.5, bat = o.batter ?? 0.05, dep = o.d ?? h * 1.2, rnd = mulberry32((o.seed ?? 1) * 577 + 11);
  const list: RockDoor[] = o.door === false ? [] : Array.isArray(o.door) ? o.door : [typeof o.door === 'object' ? o.door : { kind: o.door ?? 'plain' }];
  const cd = o.court ? { w: o.court.w ?? Math.min(w * 0.7, 5), d: o.court.d ?? 4, depth: o.court.depth ?? 1.6 } : undefined, y0 = cd ? -cd.depth : 0;
  const doors = list.map((e) => {
    const kind = e.kind ?? 'plain', dw = e.w ?? { plain: 0.75, frame: 0.8, porch: 4, arch: 2 }[kind], dh = e.h ?? { plain: 1.1, frame: 1.3, porch: 2.5, arch: 2.2 }[kind];
    const ex = kind === 'frame' ? 0.38 : kind === 'porch' ? 0.5 : 0.3, over = kind === 'porch' ? (e.over === 'none' ? 0.35 : e.over === 'frieze' ? 1 : 0.55 + dw * 0.17) : ex + 0.1;
    return { kind, x: e.x ?? 0, w: dw, h: dh, deep: e.deep ?? { plain: 0.9, frame: 0.8, porch: 1.7, arch: 2.4 }[kind], color: e.color ?? tint(color, -0.42), over: e.over ?? 'gable', hw: dw / 2 + ex, top: y0 + dh + over };
  });
  const lean = (y: number) => -bat * Math.max(0, y - y0);
  // the face: a grid of facets, dressed flat round the doorways
  const cuts = (a: number, b: number, step: number, must: number[]) => {
    const s = [a, ...must.filter((v) => v > a + 0.05 && v < b - 0.05), b].sort((p, r) => p - r), out: number[] = [];
    for (let i = 0; i + 1 < s.length; i++) { const n = Math.max(1, Math.round((s[i + 1] - s[i]) / step)); for (let k = 0; k < n; k++) out.push(s[i] + ((s[i + 1] - s[i]) * k) / n); }
    return [...out, b];
  };
  const step = Math.max(0.9, Math.sqrt((w * h) / 70)), xs = cuts(-w / 2, w / 2, step, doors.flatMap((e) => [e.x - e.hw, e.x + e.hw]));
  const lowTop = Math.max(h * 0.62, ...doors.map((e) => e.top + 0.15)), ys = cuts(y0, lowTop, step, [...doors.map((e) => e.top), ...(cd ? [0] : [])]);
  const inZone = (x: number, y: number) => doors.some((e) => Math.abs(x - e.x) < e.hw + 1e-3 && y < e.top + 1e-3);
  const topY = xs.map((x) => Math.max(lowTop + 0.12, h * (1 - rough * 0.32 * rnd()) - (Math.abs(x) > w * 0.42 ? h * 0.12 * rough : 0)));
  const face = xs.map((x, i) => [...ys, topY[i]].map((y, j): V => {
    const n = inZone(x, y) ? 0 : (rnd() - 0.45) * 0.5 * rough + (j > ys.length - 1 ? -0.25 * rough : 0);
    return [x, y + (j > 0 && j < ys.length && !inZone(x, y) && y > 0.01 ? (rnd() - 0.5) * step * 0.3 * rough : 0), lean(y) + n];
  }));
  for (let i = 0; i + 1 < xs.length; i++) for (let j = 0; j + 1 < face[i].length; j++) {
    const cx = (xs[i] + xs[i + 1]) / 2, cy = j + 1 < ys.length ? (ys[j] + ys[j + 1]) / 2 : 1e9;
    if (inZone(cx, cy)) continue;
    if (cd && ys[j + 1] <= 1e-3 && Math.abs(cx) > cd.w / 2 + step) continue;
    const a = face[i][j], b = face[i + 1][j], c = face[i + 1][j + 1], d = face[i][j + 1], T = B.of(tint(color, (Math.floor(rnd() * 5) - 2) * 0.014));
    if (rnd() < 0.5) T.quad(a, b, c, d);
    else { T.tri(a, b, d); T.tri(b, c, d); }
  }
  // the mass behind it
  const top = B.of(o.topColor ?? tint(color, -0.03)), last = face.map((f) => f[f.length - 1]);
  const back = [0.4, 1].map((k) => xs.map((x, i): V => [x * (1 - 0.1 * k), k === 1 ? -0.05 : topY[i] * (0.72 + rnd() * 0.16), -dep * k - 0.4]));
  const rows = [last, ...back];
  for (let r = 0; r + 1 < rows.length; r++) for (let i = 0; i + 1 < xs.length; i++) top.quad(rows[r][i], rows[r][i + 1], rows[r + 1][i + 1], rows[r + 1][i]);
  for (const s of [0, xs.length - 1]) {
    const E: V = [(s ? 1 : -1) * (w / 2 + h * 0.42), -0.05, -dep * 0.32], line = [...face[s].filter((v) => v[1] > -0.02 || !cd), ...back.map((r) => r[s])];
    for (let i = 0; i + 1 < line.length; i++) B.of(tint(color, i % 2 ? -0.015 : 0.01)).tri(line[i], line[i + 1], E);
  }
  const p: Pt = (x, y, n) => [x, y, lean(y) + n], dark: { T: Tris; c: number }[] = [];
  for (const e of doors) {
    const S = B.of(tint(color, 0.025)), at: Pt = (x, y, n) => p(e.x + x, y, n), box: V2[] = [[-e.hw, y0], [e.hw, y0], [e.hw, e.top], [-e.hw, e.top]], In = B.of(tint(color, -0.1));
    const hole = (g: Gap, n: number, deep: number) => {
      lining(In, at, g, n, -deep, true);
      const K = new Tris();
      tflat(K, at, g.line, -deep);
      dark.push({ T: K, c: e.color });
    };
    if (e.kind === 'plain' || e.kind === 'arch') {
      const g = gapOf(0, y0, e.w, e.h, e.kind === 'arch' ? 'round' : 'flat');
      sheet(S, at, box, [g], 0, y0);
      hole(g, 0, e.deep);
    } else if (e.kind === 'frame') {
      const g1 = gapOf(0, y0, e.w + 0.42, e.h + 0.22, 'flat'), g = gapOf(0, y0, e.w, e.h, 'flat'), r = 0.18;
      sheet(S, at, box, [g1], 0, y0);
      lining(In, at, g1, 0, -r, false);
      sheet(B.of(tint(color, 0.04)), at, [[-e.w / 2 - 0.21, y0], [e.w / 2 + 0.21, y0], [e.w / 2 + 0.21, y0 + e.h + 0.22], [-e.w / 2 - 0.21, y0 + e.h + 0.22]], [g], -r, y0);
      hole(g, -r, e.deep);
    } else {
      const g = gapOf(0, y0, e.w, e.h, 'flat'), C = B.of(tint(color, 0.05)), r = Math.min(0.24, e.w * 0.065);
      sheet(S, at, box, [g], 0, y0);
      lining(In, at, g, 0, -e.deep, true);
      const di = gapOf(0, y0, Math.min(1, e.w * 0.24), Math.min(1.7, e.h * 0.62), 'flat');
      sheet(In, at, [[-e.w / 2, y0], [e.w / 2, y0], [e.w / 2, y0 + e.h], [-e.w / 2, y0 + e.h]], [di], -e.deep, y0);
      const K = new Tris();
      tflat(K, at, di.line, -e.deep + 0.015);
      dark.push({ T: K, c: e.color });
      surroundT(C, (x, y, n) => at(x, y, n - e.deep), di, 0.12, 0.05);
      // two columns between end piers
      for (const s of [1, -1]) {
        const x = (s * e.w) / 6, z = -r - 0.1;
        turn(C, [[r * 1.25, 0], [r * 1.25, 0.1], [r, 0.14], [r * 0.84, e.h - 0.3], [r * 1.25, e.h - 0.16]], 10, e.x + x, z, y0);
        tbox(C, (a, b, c) => [e.x + x + a, b, z + c], -r * 1.35, r * 1.35, y0 + e.h - 0.16, y0 + e.h + 0.01, -r * 1.35, r * 1.35, true, true);
        const a = s > 0 ? e.w / 2 : -e.w / 2 - 0.3;
        tbox(C, at, a, a + 0.3, y0, y0 + e.h, -0.1, 0.06, false, false);
        tbox(C, at, a - 0.04, a + 0.34, y0 + e.h - 0.16, y0 + e.h, -0.1, 0.1, false, true);
      }
      const yb = y0 + e.h, X = e.w / 2 + 0.36;
      tbox(C, at, -X, X, yb, yb + 0.26, -0.1, 0.07, false, true);
      if (e.over === 'gable') {
        const gh = e.w * 0.17, D2 = B.of(tint(color, -0.05));
        tflat(D2, at, [[-X, yb + 0.26], [X, yb + 0.26], [0, yb + 0.3 + gh]], 0.02);
        for (const s of [1, -1]) tprism(C, at, [[s * (X + 0.05), yb + 0.26], [s * (X - 0.4), yb + 0.26], [0, yb + 0.18 + gh], [0, yb + 0.34 + gh]], 0, 0.15);
        tbox(C, at, -X - 0.05, X + 0.05, yb + 0.2, yb + 0.3, 0, 0.15, false, true);
      } else if (e.over === 'frieze') {
        const n = Math.max(3, Math.round(e.w / 0.8) | 1), s = (2 * X) / n;
        for (let i = 0; i < n; i++) {
          const x = -X + (i + 0.5) * s;
          for (const k of [-1, 0, 1]) tbox(C, at, x - s / 2 + 0.06 + k * 0.075 - 0.028, x - s / 2 + 0.06 + k * 0.075 + 0.028, yb + 0.29, yb + 0.68, 0, 0.09, false, false);
          const pts = Array.from({ length: 10 }, (_, j): V2 => [x + 0.06 + Math.sin((j / 10) * TAU) * 0.13, yb + 0.485 + Math.cos((j / 10) * TAU) * 0.13]);
          tprism(C, at, pts, 0, 0.06);
        }
        tbox(C, at, -X - 0.08, X + 0.08, yb + 0.7, yb + 0.84, 0, 0.2, false, true);
      }
    }
  }
  place(this, o, () => {
    B.flush(this, o);
    for (const { T, c } of dark) put(this, T, c, { ...o, jitter: false });
    if (cd) this.cutPits([
      { z: cd.d / 2 - 0.12, w: cd.w, d: cd.d + 0.24, depth: cd.depth, skip: ['-z'], steps: { side: '+z', w: Math.min(cd.w, 1.5) }, color },
      ...doors.map((e): PitSpec => ({ x: e.x, z: -e.deep / 2 - 0.25, w: e.hw * 2, d: e.deep + 0.2, depth: cd.depth, skip: SIDES, color })),
    ], { paving: o.topColor ?? tint(color, -0.02), seed: o.seed });
  });
  return this;
}

function mikveh(this: Builder, w: number, d: number, depth: number, o: MikvehOpts = {}): Builder {
  const pl = o.plaster ?? P.cisternPlaster, stone = o.color ?? P.mizziLimestone, cover = o.cover ?? 'none', riser = o.riser ?? 0.26, n = Math.max(2, Math.round(depth / riser));
  place(this, o, () => {
    this.cutPits([{ w, d, depth, steps: { side: '+z', riser, tread: Math.min(0.34, (d * 0.72) / (n - 1)) }, water: o.water === false ? undefined : (o.water ?? depth * 0.5), color: pl }], { paving: o.paving ?? P.nariChalk, margin: o.margin, rough: o.paving === undefined });
    const B = new Bags(), td = Math.min(0.34, (d * 0.72) / (n - 1));
    if (o.divider) {
      // a low plastered ridge down the middle of the steps
      const T = B.of(tint(pl, 0.05)), r = depth / n, m = n - 1, line = Array.from({ length: m + 1 }, (_, k): V2 => [d / 2 - k * td, -k * r]);
      for (let k = 0; k < m; k++) tprism(T, (u, v, x) => [x, v, u], [[line[k][0], line[k][1] - r], [line[k][0], line[k][1] + 0.16], [line[k + 1][0], line[k + 1][1] + 0.16], [line[k + 1][0], line[k + 1][1] - r]], -0.09, 0.09);
    }
    if (cover !== 'none') {
      // the cover starts over the third step, so that the way down stays open
      const z1 = d / 2 - Math.min(td * 2.2, d * 0.2), z0 = -d / 2 - 0.4, X = w / 2 + 0.4, wh = cover === 'vault' ? 0.9 : 1.9, rise = cover === 'vault' ? X * 0.95 : 0.3, S = B.of(stone);
      const line: V2[] = cover === 'vault' ? archCurve('round', X, rise, 8).map(([x, y]) => [x, wh + y]) : [[-X, wh + rise], [X, wh + rise]];
      const door = gapOf(0, 0, Math.min(w * 0.7, 1.3), Math.min(wh + rise - 0.35, 1.8), 'round'), inner = tint(pl, -0.12), dk = tint(pl, -0.42);
      sheet(S, (x, y, k) => [x, y, z1 + k], [[-X, 0], [X, 0], ...line.slice().reverse()], [door], 0, 0);
      sheet(B.of(inner), (x, y, k) => [x, y, z1 + k], [[-X, 0], [X, 0], ...line.slice().reverse()], [door], -0.3, 0);
      lining(S, (x, y, k) => [x, y, z1 + k], door, 0, -0.3, false);
      tflat(S, (x, y, k) => [x, y, k], [[-X, 0], [X, 0], ...line.slice().reverse()], z0);
      for (const s of [1, -1]) S.quad([s * X, 0, z1], [s * X, 0, z0], [s * X, line[0][1], z0], [s * X, line[0][1], z1]);
      for (let i = 0; i + 1 < line.length; i++) B.of(tint(stone, 0.03)).quad([line[i][0], line[i][1], z1], [line[i + 1][0], line[i + 1][1], z1], [line[i + 1][0], line[i + 1][1], z0], [line[i][0], line[i][1], z0]);
      // the inside, plastered and dark towards the back
      const k = 0.88, il = line.map(([x, y]): V2 => [x * k, cover === 'vault' ? y - 0.22 : y - 0.25]);
      for (let i = 0; i + 1 < il.length; i++) B.of(inner).quad([il[i][0], il[i][1], z1 - 0.3], [il[i + 1][0], il[i + 1][1], z1 - 0.3], [il[i + 1][0], il[i + 1][1], z0 + 0.1], [il[i][0], il[i][1], z0 + 0.1]);
      for (const s of [1, -1]) B.of(inner).quad([s * X * k, 0, z1 - 0.3], [s * X * k, 0, z0 + 0.1], [s * X * k, il[0][1], z0 + 0.1], [s * X * k, il[0][1], z1 - 0.3]);
      tflat(B.of(dk), (x, y, q) => [x, y, q], [[-X * k, 0], [X * k, 0], ...il.slice().reverse()], z0 + 0.1);
    }
    B.flush(this, o);
  });
  return this;
}

// ------------------------------------------------------------------ mosaics

function mosaicFloor(this: Builder, w: number, d: number, o: MosaicOpts = {}): Builder {
  const B = new Bags(), lift = o.lift ?? 0.05, ground = o.ground ?? P.mosaicWhite, C = o.colors ?? [P.mosaicRed, P.mosaicBlack, P.mosaicOchre, P.mosaicBlue], col = (i: number) => C[((i % C.length) + C.length) % C.length];
  // every level stands a centimetre above the one below, enough to keep them apart from the air
  const y = (k: number) => lift + 0.011 * k;
  const flat = (c: number, k: number, pts: V2[]) => { const T = B.of(c); for (let i = 1; i + 1 < pts.length; i++) T.tri([pts[0][0], y(k), pts[0][1]], [pts[i][0], y(k), pts[i][1]], [pts[i + 1][0], y(k), pts[i + 1][1]]); };
  const rect = (c: number, k: number, x0: number, x1: number, z0: number, z1: number) => flat(c, k, [[x0, z1], [x1, z1], [x1, z0], [x0, z0]]);
  const seg = (c: number, k: number, ax: number, az: number, bx: number, bz: number, t: number) => { const l = Math.hypot(bx - ax, bz - az) || 1, px = (-(bz - az) / l) * (t / 2), pz = ((bx - ax) / l) * (t / 2); flat(c, k, [[ax + px, az + pz], [bx + px, bz + pz], [bx - px, bz - pz], [ax - px, az - pz]]); };
  const ring = (c: number, k: number, cx: number, cz: number, r0: number, r1: number, n: number, a0 = 0, sw = TAU) => {
    const T = B.of(c), p = (r: number, i: number): V => { const a = a0 + (i / n) * sw; return [cx + Math.sin(a) * r, y(k), cz + Math.cos(a) * r]; };
    for (let i = 0; i < n; i++) if (r0 > 1e-4) T.quad(p(r1, i), p(r1, i + 1), p(r0, i + 1), p(r0, i)); else T.tri(p(r1, i), p(r1, i + 1), [cx, y(k), cz]);
  };
  const frameOf = (c: number, k: number, x: number, z: number, t: number, cx = 0, cz = 0) => {
    rect(c, k, cx - x, cx + x, cz + z - t, cz + z); rect(c, k, cx - x, cx + x, cz - z, cz - z + t);
    rect(c, k, cx - x, cx - x + t, cz - z + t, cz + z - t); rect(c, k, cx + x - t, cx + x, cz - z + t, cz + z - t);
  };
  tbox(B.of(ground), IDENT, -w / 2, w / 2, -0.04, lift, -d / 2, d / 2, true, false);
  let X = w / 2 - Math.min(0.12, Math.min(w, d) * 0.03), Z = d / 2 - Math.min(0.12, Math.min(w, d) * 0.03);
  const bw = o.borderW ?? Math.max(0.12, Math.min(0.42, Math.min(w, d) * 0.06));
  for (const kind of o.borders ?? ['line', 'twist', 'line']) {
    if (Math.min(X, Z) < bw * 2) break;
    if (kind === 'line') {
      const t = bw * 0.24;
      frameOf(P.mosaicBlack, 1, X, Z, t);
      X -= t * 2; Z -= t * 2;
      continue;
    }
    const per = Math.max(bw * (kind === 'meander' ? 1.5 : 1.15), (4 * (X + Z)) / 110);
    if (kind === 'twist') frameOf(tint(P.mosaicBlack, 0.12), 1, X, Z, bw);
    for (const [ax, az, dx, dz, L] of [[-X, Z, 1, 0, 2 * X], [X, Z, 0, -1, 2 * Z], [X, -Z, -1, 0, 2 * X], [-X, -Z, 0, 1, 2 * Z]] as const) {
      // (u along the side, v in from its outer edge)
      const at = (u: number, v: number): V2 => [ax + dx * u + dz * v, az + dz * u - dx * v], run = L - bw, n = Math.max(1, Math.round(run / per)), s = run / n;
      for (let i = 0; i < n; i++) {
        const u = i * s;
        if (kind === 'twist') flat(col(i % 2 ? 2 : 0), 2, [at(u + s * 0.02, bw * 0.86), at(u + s * 0.3, bw * 0.14), at(u + s * 1.0, bw * 0.14), at(u + s * 0.72, bw * 0.86)]);
        else if (kind === 'wave') { flat(col(0), 1, [at(u, bw * 0.95), at(u + s, bw * 0.95), at(u + s * 0.86, bw * 0.45), at(u + s * 0.4, bw * 0.12), at(u + s * 0.52, bw * 0.5), at(u + s * 0.3, bw * 0.72)]); }
        else {
          const t = bw * 0.17, a = bw * 0.1, b = bw * 0.9;
          for (const [u0, u1, v0, v1] of [[0, 0.5 * s, a, a + t], [0.5 * s - t, 0.5 * s, a + t, b - t], [0.5 * s - t, s + t * 0.0, b - t, b], [s - t, s, a, b - t]]) flat(col(0), 1, [at(u + u0, v0), at(u + u1, v0), at(u + u1, v1), at(u + u0, v1)]);
          rect(col(1), 1, ...(() => { const [px, pz] = at(u + s * 0.25 - t / 2, bw * 0.62), e = t * 0.9; return [px - e, px + e, pz - e, pz + e] as const; })());
        }
      }
    }
    X -= bw * 1.25; Z -= bw * 1.25;
  }
  const field = o.field ?? 'grid', area = 4 * X * Z, size = (dflt: number, cap: number) => Math.max(o.cell ?? dflt, Math.sqrt(area / cap));
  if (field === 'grid') {
    const c = size(0.7, 90), n = Math.max(1, Math.round((2 * X) / c)), m = Math.max(1, Math.round((2 * Z) / c)), sx = (2 * X) / n, sz = (2 * Z) / m, t = Math.min(0.07, c * 0.08);
    // the lines run the whole way across; a small bud sits in each lozenge
    for (let i = -m; i <= n; i++) for (const s of [1, -1]) {
      let u0 = i, v0 = 0, u1 = i + m, v1 = m;
      if (u0 < 0) { v0 = -u0; u0 = 0; }
      if (u1 > n) { v1 -= u1 - n; u1 = n; }
      if (u1 - u0 < 0.5) continue;
      seg(col(0), 1, -X + u0 * sx, s * (-Z + v0 * sz), -X + u1 * sx, s * (-Z + v1 * sz), t);
    }
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const cx = -X + (i + 0.5) * sx, cz = -Z + j * sz, e = c * 0.13; if (j) flat(col((i + j) % 2 ? 1 : 2), 1, [[cx, cz + e], [cx + e, cz], [cx, cz - e], [cx - e, cz]]); }
  } else if (field === 'scales') {
    const c = size(0.62, 60), n = Math.max(2, Math.round((2 * X) / c)), sx = (2 * X) / n, m = Math.max(2, Math.round((2 * Z) / (sx * 0.5))), sz = (2 * Z) / m, r = sx / 2, t = Math.min(0.07, sx * 0.09);
    for (let j = 0; j < m; j++) for (let i = 0; i <= n - (j % 2 ? 0 : 1); i++) {
      const cx = -X + (i + (j % 2 ? 0 : 0.5)) * sx, cz = Z - j * sz, k = 6, dir = -1;
      const pts: V2[] = [];
      for (let q = 0; q <= k; q++) { const a = (q / k) * Math.PI, x = cx + Math.cos(a) * r, z = cz + dir * Math.sin(a) * sz; if (Math.abs(x) <= X + 1e-3) pts.push([x, z]); }
      for (let q = 0; q + 1 < pts.length; q++) seg(col(1), 1, pts[q][0], pts[q][1], pts[q + 1][0], pts[q + 1][1], t);
      if (Math.abs(cx) < X - r * 0.5) flat(col(j % 3 === 0 ? 0 : j % 3 === 1 ? 2 : 3), 1, [[cx, cz - sz * 0.16], [cx + r * 0.3, cz - sz * 0.62], [cx, cz - sz * 0.84], [cx - r * 0.3, cz - sz * 0.62]]);
    }
  } else if (field === 'medallions') {
    const c = size(1.1, 26), n = Math.max(1, Math.round((2 * X) / c)), m = Math.max(1, Math.round((2 * Z) / c)), sx = (2 * X) / n, sz = (2 * Z) / m, R = Math.min(sx, sz) * 0.47;
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
      const cx = -X + (i + 0.5) * sx, cz = -Z + (j + 0.5) * sz, a = hash2(i, j, 3), g = col(i * 3 + j * 5), e = R * 0.52;
      ring(col(2), 1, cx, cz, R * 0.84, R, 12);
      // an uneven patch, no more than a hint of the bird or beast that would be there
      flat(g, 1, [[cx - e, cz + e * (0.1 + a * 0.3)], [cx - e * 0.2, cz + e * 0.55], [cx + e * 0.8, cz + e * 0.35], [cx + e, cz - e * (0.2 + a * 0.4)], [cx + e * 0.1, cz - e * 0.6], [cx - e * 0.7, cz - e * 0.35]]);
      if (i && j) flat(col(1), 1, [[cx - sx / 2, cz - sz / 2 + R * 0.24], [cx - sx / 2 + R * 0.24, cz - sz / 2], [cx - sx / 2, cz - sz / 2 - R * 0.24], [cx - sx / 2 - R * 0.24, cz - sz / 2]]);
    }
  } else if (field === 'wheel') {
    const R0 = Math.min(X, Z), t = R0 * 0.045, R = R0 * 0.93;
    frameOf(col(1), 1, R0, R0, t);
    for (let i = 0; i < 12; i++) ring(col([0, 2, 3, 2][i % 4]), 1, 0, 0, R * 0.44, R * 0.9, 3, (i / 12) * TAU + 0.02, TAU / 12 - 0.04);
    ring(col(1), 1, 0, 0, R * 0.92, R * 0.97, 32); ring(col(1), 1, 0, 0, R * 0.38, R * 0.42, 20); ring(col(2), 1, 0, 0, 0, R * 0.26, 12);
    for (const sx of [1, -1]) for (const sz of [1, -1]) flat(col(sx * sz > 0 ? 0 : 3), 1, [[sx * R0 * 0.88, sz * R0 * 0.88], [sx * R0 * 0.88, sz * R0 * 0.58], [sx * R0 * 0.74, sz * R0 * 0.74], [sx * R0 * 0.58, sz * R0 * 0.88]]);
    // what is left of a long floor goes to two plain panels
    const over = Math.max(X, Z) - R0;
    if (over > 0.5) for (const s of [1, -1]) { const e = over / 2, c = s * (R0 + e); if (Z > X) { frameOf(col(0), 1, X, e * 0.88, t, 0, c); for (let i = -1; i <= 1; i++) flat(col(i ? 3 : 2), 1, [[i * X * 0.55, c + e * 0.5], [i * X * 0.55 + e * 0.5, c], [i * X * 0.55, c - e * 0.5], [i * X * 0.55 - e * 0.5, c]]); } else { frameOf(col(0), 1, e * 0.88, Z, t, c, 0); for (let i = -1; i <= 1; i++) flat(col(i ? 3 : 2), 1, [[c, i * Z * 0.55 + e * 0.5], [c + e * 0.5, i * Z * 0.55], [c, i * Z * 0.55 - e * 0.5], [c - e * 0.5, i * Z * 0.55]]); } }
  } else if (field === 'panels') {
    // a big square with an octagon in the middle, bands of framed rectangles either side
    const long = Z >= X, U = long ? X : Z, V0 = long ? Z : X, S = Math.min(U, V0 * 0.62), t = Math.min(0.09, U * 0.05), put2 = (c: number, k: number, pts: V2[]) => flat(c, k, long ? pts : pts.map(([a, b]) => [b, a] as V2));
    const fr = (c: number, k: number, cu: number, cv: number, hu: number, hv: number) => (long ? frameOf(c, k, hu, hv, t, cu, cv) : frameOf(c, k, hv, hu, t, cv, cu)), oct = (r: number): V2[] => Array.from({ length: 8 }, (_, i) => [Math.sin(((i + 0.5) / 8) * TAU) * r, Math.cos(((i + 0.5) / 8) * TAU) * r] as V2);
    fr(col(1), 1, 0, 0, U, S);
    put2(col(0), 1, oct(S * 0.98)); put2(ground, 2, oct(S * 0.86)); put2(col(2), 3, oct(S * 0.56)); put2(ground, 4, oct(S * 0.46)); put2(col(3), 5, [[-S * 0.22, S * 0.1], [S * 0.05, S * 0.24], [S * 0.26, -S * 0.04], [-S * 0.04, -S * 0.2]]);
    for (const a of [1, -1]) for (const b of [1, -1]) put2(col(3), 1, [[a * U * 0.93, b * S * 0.93], [a * U * 0.93, b * S * 0.62], [a * U * 0.7, b * S * 0.93]]);
    const e = (V0 - S) / 2;
    if (e > 0.3) for (const s of [1, -1]) {
      const n = Math.max(2, Math.round(U / Math.max(e, 0.7)));
      for (let i = 0; i < n; i++) {
        const cu = -U + ((i + 0.5) * 2 * U) / n, cv = s * (S + e), hu = (U / n) * 0.9, hv = e * 0.88;
        fr(col(i), 1, cu, cv, hu, hv);
        put2(col(i + 1), 1, [[cu, cv + hv * 0.62], [cu + hu * 0.62, cv], [cu, cv - hv * 0.62], [cu - hu * 0.62, cv]]);
        put2(ground, 2, [[cu, cv + hv * 0.3], [cu + hu * 0.3, cv], [cu, cv - hv * 0.3], [cu - hu * 0.3, cv]]);
      }
    }
  } else if (field === 'carpet') {
    const c = size(0.8, 64), n = Math.max(1, Math.round((2 * X) / c)), m = Math.max(1, Math.round((2 * Z) / c)), sx = (2 * X) / n, sz = (2 * Z) / m;
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
      const cx = -X + (i + 0.5) * sx, cz = -Z + (j + 0.5) * sz, lz = (c2: number, k: number, e: number) => flat(c2, k, [[cx, cz + sz * e], [cx + sx * e, cz], [cx, cz - sz * e], [cx - sx * e, cz]]);
      lz(col(i + j), 1, 0.47); lz(ground, 2, 0.32); lz(col(i + j + 1), 3, 0.17);
      if (i && j) rect(col(2), 1, cx - sx / 2 - sx * 0.09, cx - sx / 2 + sx * 0.09, cz - sz / 2 - sz * 0.09, cz - sz / 2 + sz * 0.09);
    }
  }
  place(this, o, () => B.flush(this, { jitter: false, ...o }));
  return this;
}

// ------------------------------------------------------------------ presses

function winePress(this: Builder, w: number, d: number, o: WinePressOpts = {}): Builder {
  const rock = (o.form ?? (w < 5 ? 'rock' : 'built')) === 'rock', nv = o.vats ?? 1, round = (o.vat ?? (rock ? 'round' : 'square')) === 'round';
  const h = o.h ?? (rock ? 0.35 : 0.75), color = o.color ?? (rock ? P.nariChalk : P.mizziLimestone), pl = o.plaster ?? (rock ? tint(color, 0.03) : P.cisternPlaster);
  const vw = o.vatW ?? Math.min(2.2, Math.max(0.8, w * (rock ? 0.32 : 0.2))), vd = o.vatDepth ?? (rock ? 0.8 : 1.6), settle = o.settling ?? !rock, must = o.must === undefined ? P.barnRed : o.must;
  const front = vw + (settle ? 1 : 0.35), td = d - front, zt = -d / 2 + td / 2, vz = d / 2 - vw / 2, xsV = nv === 2 ? [-w * 0.25, w * 0.25] : [0];
  place(this, o, () => {
    const B = new Bags();
    const pits: PitSpec[] = [];
    for (const x of xsV) {
      pits.push({ x, z: vz, w: vw, d: vw, depth: vd, round, color: pl, water: must === false ? undefined : vd * 0.62, steps: !rock && vd > 1 ? { side: '+z', w: vw * 0.32, at: vw * 0.32, riser: 0.32, tread: 0.24 } : undefined });
      if (settle) pits.push({ x, z: vz - vw / 2 - 0.48, w: 0.62, d: 0.5, depth: 0.45, color: pl, water: must === false ? undefined : 0.24 });
    }
    if (rock) {
      // the whole press sunk in a low outcrop: floor, channel and vat are hollows of different depths
      pits.push({ z: zt, w, d: td, depth: 0.02, color: pl, floor: typeof o.floor === 'number' ? o.floor : tint(pl, 0.02) });
      this.cutPits(pits, { paving: color, lift: h, margin: 1.8, seed: 3, waterColor: must === false ? undefined : must });
      // the channel from the floor to each vat
      if (!settle) for (const x of xsV) tbox(B.of(tint(color, -0.2)), IDENT, x - 0.09, x + 0.09, h - 0.1, h + 0.012, zt + td / 2 - 0.02, vz - vw / 2 + 0.03, true, false);
      B.flush(this, o);
      if (typeof o.floor === 'string') this.mosaicFloor(w - 0.1, td - 0.1, { at: [0, 0, zt], field: o.floor });
      return void (o.press && this.box(0.8, 0.22, 0.8, tint(color, 0.05), { at: [0, 0, zt] }));
    }
    this.cutPits(pits, { paving: tint(color, 0.02), margin: 1.8, rough: false, waterColor: must === false ? undefined : must });
    const S = B.of(color), rim = 0.3, fw = o.bins ? w - 2.6 : w, fd = o.bins ? td - 1.3 : td, fz = o.bins ? zt + 0.65 : zt, joint = tint(color, -0.1);
    // the raised floor in its low wall
    tbox(B.of(joint), IDENT, -fw / 2, fw / 2, -0.1, h, fz - fd / 2, fz + fd / 2, true, false);
    const L = layOf(color, { course: 0.38, stones: 120 }, h * 2 * (fw + fd), 'block');
    for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2, dist = (i % 2 ? fw : fd) / 2, hl = (i % 2 ? fd : fw) / 2; lay(B, frame([Math.sin(a) * dist, 0, fz + Math.cos(a) * dist], a), -hl, hl, 0.08, h, L); }
    for (const [x0, x1, z0, z1] of [[-fw / 2, fw / 2, fz + fd / 2 - rim, fz + fd / 2], [-fw / 2, fw / 2, fz - fd / 2, fz - fd / 2 + rim], [-fw / 2, -fw / 2 + rim, fz - fd / 2 + rim, fz + fd / 2 - rim], [fw / 2 - rim, fw / 2, fz - fd / 2 + rim, fz + fd / 2 - rim]]) tbox(S, IDENT, x0, x1, h - 0.02, h + 0.24, z0, z1, true, false);
    for (const x of xsV) {
      // the spout through the front wall, and its stain
      tbox(B.of(tint(color, -0.3)), IDENT, x - 0.09, x + 0.09, h + 0.02, h + 0.16, fz + fd / 2 - rim - 0.01, fz + fd / 2 + 0.012, false, true);
      tbox(B.of(tint(color, 0.05)), IDENT, x - 0.14, x + 0.14, h - 0.08, h + 0.02, fz + fd / 2, fz + fd / 2 + 0.3, false, true);
    }
    const iw = fw - rim * 2, idp = fd - rim * 2;
    B.flush(this, o);
    if (typeof o.floor === 'number') this.box(iw, 0.05, idp, o.floor, { at: [0, h, fz] });
    else this.mosaicFloor(iw, idp, { at: [0, h, fz], field: o.floor ?? 'plain', borders: o.floor && o.floor !== 'plain' ? undefined : [] , lift: 0.03 });
    if (o.press ?? w > 7) {
      // a square bedding stone with the socket of the screw, in the middle of the floor
      const K = new Bags();
      tbox(K.of(tint(color, 0.05)), IDENT, -0.75, 0.75, h, h + 0.2, fz - 0.75, fz + 0.75, true, false);
      tflat(K.of(tint(color, -0.4)), (u, v, y) => [u, y, fz + v], [[-0.3, -0.12], [-0.12, -0.12], [-0.12, -0.3], [0.12, -0.3], [0.12, -0.12], [0.3, -0.12], [0.3, 0.12], [0.12, 0.12], [0.12, 0.3], [-0.12, 0.3], [-0.12, 0.12], [-0.3, 0.12]], h + 0.212);
      K.flush(this, o);
    }
    if (o.bins) {
      // compartments along both sides and the back
      const K = new Bags(), n = Math.max(3, o.bins), nb = Math.max(1, Math.round(n * 0.4)), ns = Math.max(1, Math.round((n - nb) / 2)), y = h + 0.55;
      const bin = (cx: number, cz: number, bw: number, bd: number, open: Side) => {
        for (const s of SIDES) if (s !== open) { const i = SIDES.indexOf(s), a = (i * Math.PI) / 2, dist = (i % 2 ? bw : bd) / 2, hl = (i % 2 ? bd : bw) / 2; tbox(K.of(tint(color, i % 2 ? 0.01 : -0.01)), frame([cx + Math.sin(a) * dist, 0, cz + Math.cos(a) * dist], a), -hl, hl, 0, y, -0.2, 0, true, false); }
        tbox(K.of(pl), IDENT, cx - bw / 2 + 0.05, cx + bw / 2 - 0.05, 0, h + 0.05, cz - bd / 2 + 0.05, cz + bd / 2 - 0.05, true, false);
      };
      for (let i = 0; i < ns; i++) for (const s of [1, -1]) bin(s * (fw / 2 + 0.65), fz - fd / 2 + ((i + 0.5) * fd) / ns, 1.3, fd / ns, s > 0 ? '-x' : '+x');
      for (let i = 0; i < nb; i++) bin(-fw / 2 + ((i + 0.5) * fw) / nb, fz - fd / 2 - 0.65, fw / nb, 1.3, '+z');
      K.flush(this, o);
    }
    deckHere(this, 0, fz, fw, fd, h + 0.05);
    if (o.collide) colliderHere(this, 0, fz, fw, fd);
  });
  return this;
}

/** A stack of flat woven baskets of pulp. */
function basketsT(B: Bags, y: number, r: number, n: number, z = 0) {
  for (let i = 0; i < n; i++) turn(B.of(i % 2 ? P.reedMat : tint(P.reedMat, -0.06)), [[r * 0.86, 0], [r, 0.05], [r * 0.86, 0.1], [0, 0.1]], 10, 0, z, y + i * 0.1);
}

function beamPress(this: Builder, o: PressOpts = {}): Builder {
  const L = o.len ?? 5.4, n = o.weights ?? 3, stone = o.stone ?? P.mizziLimestone, wood = o.wood ?? P.cedarBeam, B = new Bags(), S = B.of(stone), W = B.of(wood);
  const zb = -L / 2, bed = zb + L * 0.27, free = L / 2, y0 = 1.25, y1 = 1.5, at = (z: number) => y0 + ((y1 - y0) * (z - zb)) / L;
  if (o.wall !== false) {
    // the wall with the niche that holds the butt of the beam down
    const T = B.of(tint(stone, -0.1)), p: Pt = (x, y, k) => [x, y, zb + 0.12 + k], g = gapOf(0, y0 - 0.32, 0.56, 0.66, 'flat');
    sheet(T, p, [[-1.1, 0], [1.1, 0], [1.1, 2.3], [-1.1, 2.3]], [g]);
    lining(B.of(tint(stone, -0.2)), p, g, 0, -0.4);
    tflat(B.of(tint(stone, -0.4)), p, g.line, -0.4);
    lay(B, p, -1.1, 1.1, 0, 2.3, { manner: 'rubble', rough: false, course: 0.38, stone: 0.5, color: stone, seed: 4 }, [g]);
    tbox(T, IDENT, -1.1, 1.1, 0, 2.3, zb - 0.55, zb + 0.119, true, false);
  }
  // the bed with its ring groove and lip
  turn(S, [[0.72, 0], [0.72, 0.4], [0.62, 0.4], [0.58, 0.34], [0.5, 0.34], [0.46, 0.4], [0, 0.4]], 14, 0, bed);
  tbox(S, IDENT, -0.1, 0.1, 0.24, 0.36, bed + 0.66, bed + 0.95, true, true);
  basketsT(B, 0.4, 0.44, 6, bed);
  tbox(W, IDENT, -0.38, 0.38, 1.0, at(bed) - 0.12, bed - 0.3, bed + 0.3, true, true);
  // the vat in front of it: a stone ring round dark oil
  turn(B.of(tint(stone, 0.03)), [[0.42, 0], [0.42, 0.22], [0.3, 0.22], [0.3, 0.12]], 12, 0, bed + 1.2);
  turn(B.of(mix(P.mosaicOchre, P.oliveLeaf, 0.5)), [[0.3, 0.13], [0, 0.13]], 12, 0, bed + 1.2);
  // the beam: a trunk, thicker at the wall
  const ring = (z: number, r: number): V[] => Array.from({ length: 6 }, (_, i) => [Math.sin(((i + 0.5) / 6) * TAU) * r, at(z) + Math.cos(((i + 0.5) / 6) * TAU) * r, z]);
  const R = [ring(zb - 0.2, 0.2), ring(0, 0.18), ring(free, 0.13)];
  for (let i = 0; i < 2; i++) for (let j = 0; j < 6; j++) W.quad(R[i][j], R[i][(j + 1) % 6], R[i + 1][(j + 1) % 6], R[i + 1][j]);
  for (let j = 1; j < 5; j++) W.tri(R[2][0], R[2][j], R[2][j + 1]);
  const rope = B.of(P.reedMat);
  for (let i = 0; i < n; i++) {
    const z = free - 0.18 - i * 0.72, yb = at(z);
    turn(B.of(tint(stone, i % 2 ? -0.03 : 0.01)), [[0.27, 0.2], [0.3, 0.32], [0.24, 0.72], [0.12, 0.84], [0, 0.84]], 8, 0, z);
    turn(B.of(tint(stone, -0.05)), [[0.27, 0.2], [0, 0.2]], 8, 0, z);
    for (const s of [1, -1]) tbox(B.of(tint(stone, -0.42)), IDENT, s * 0.2 - 0.045, s * 0.2 + 0.045, 0.6, 0.7, z - 0.05, z + 0.05, true, true);
    for (const s of [1, -1]) rope.quad([s * 0.2 - 0.018, 0.66, z], [s * 0.2 + 0.018, 0.66, z], [s * 0.14 + 0.018, yb, z], [s * 0.14 - 0.018, yb, z]);
    tbox(rope, IDENT, -0.17, 0.17, yb - 0.16, yb + 0.16, z - 0.03, z + 0.03, true, true);
  }
  place(this, o, () => B.flush(this, o));
  return this;
}

function crushBasin(this: Builder, r: number, o: PressOpts = {}): Builder {
  const stone = o.stone ?? P.basaltGalilee, wood = o.wood ?? P.cedarBeam, B = new Bags(), S = B.of(stone), h = 0.62, wr = r * 0.42, ww = r * 0.24;
  turn(S, [[r * 0.94, 0], [r, h], [r * 0.88, h], [r * 0.8, h - 0.18], [0, h - 0.18]], 16);
  turn(B.of(mix(P.basaltGalilee, P.oliveLeaf, 0.55)), [[r * 0.8, h - 0.165], [r * 0.2, h - 0.165]], 16);
  // the post, the pole and the wheel standing on edge
  turn(B.of(wood), [[0.09, h - 0.2], [0.08, h + wr * 2.1], [0, h + wr * 2.1]], 6);
  const wy = h - 0.17 + wr, T = B.of(tint(stone, 0.05)), n = 14, x0 = r * 0.5 - ww / 2, x1 = x0 + ww, p = (i: number, x: number): V => [x, wy + Math.cos((i / n) * TAU) * wr, Math.sin((i / n) * TAU) * wr];
  for (let i = 0; i < n; i++) { T.quad(p(i, x0), p(i + 1, x0), p(i + 1, x1), p(i, x1)); T.tri(p(i, x1), p(i + 1, x1), [x1 + 0.02, wy, 0]); T.tri(p(i, x0), p(i + 1, x0), [x0 - 0.02, wy, 0]); }
  tbox(B.of(wood), IDENT, -0.12, r + 1.5, wy - 0.055, wy + 0.055, -0.055, 0.055, true, true);
  place(this, o, () => B.flush(this, o));
  return this;
}

function screwPress(this: Builder, o: PressOpts = {}): Builder {
  const iron = o.kind === 'iron', stone = o.stone ?? P.mizziLimestone, wood = o.wood ?? P.cedarBeam, B = new Bags(), S = B.of(stone), metal = P.iron, c = iron ? metal : wood, W = B.of(c), H = iron ? 2 : 2.5, X = iron ? 0.52 : 0.8;
  turn(S, [[0.62, 0], [0.62, 0.36], [0.54, 0.36], [0.5, 0.31], [0, 0.31]], 12);
  tbox(S, IDENT, -0.08, 0.08, 0.2, 0.33, 0.56, 0.84, true, true);
  for (const s of [1, -1]) {
    if (iron) turn(W, [[0.05, 0], [0.05, H]], 6, s * X, 0);
    else tbox(W, IDENT, s * X - 0.12, s * X + 0.12, 0, H, -0.14, 0.14, true, false);
  }
  tbox(W, IDENT, -X - 0.2, X + 0.2, H - (iron ? 0.18 : 0.42), H + 0.02, -0.17, 0.17, true, true);
  if (!iron) tbox(W, IDENT, -X - 0.3, X + 0.3, 0, 0.16, -0.2, 0.2, true, false);
  basketsT(B, 0.32, 0.44, 5);
  tbox(W, IDENT, -0.42, 0.42, 0.83, 0.97, -0.26, 0.26, true, true);
  // the screw: a shaft with its thread drawn as rings that lean
  const r = iron ? 0.045 : 0.085, y0 = 0.95, y1 = H + 0.4, m = 9, T = B.of(tint(c, 0.1));
  turn(W, [[r, y0], [r, y1], [0, y1]], 7);
  for (let i = 0; i < m; i++) {
    const y = y0 + 0.35 + ((y1 - y0 - 0.4) * i) / m, k = 7, q = (j: number, rr: number, u: number): V => { const a = (j / k) * TAU; return [Math.sin(a) * rr, y + u + Math.sin(a) * 0.035, Math.cos(a) * rr]; };
    for (let j = 0; j < k; j++) { T.quad(q(j, r, 0), q(j + 1, r, 0), q(j + 1, r * 1.45, 0.03), q(j, r * 1.45, 0.03)); T.quad(q(j, r * 1.45, 0.03), q(j + 1, r * 1.45, 0.03), q(j + 1, r, 0.06), q(j, r, 0.06)); }
  }
  if (iron) turn(T, [[0.42, y1 - 0.1], [0.42, y1 - 0.05], [0.36, y1 - 0.05], [0.36, y1 - 0.1], [0.42, y1 - 0.1]], 12);
  tbox(T, IDENT, -(iron ? 0.4 : 0.75), iron ? 0.4 : 0.75, iron ? y1 - 0.1 : 1.12, iron ? y1 - 0.05 : 1.2, -0.04, 0.04, true, true);
  place(this, o, () => B.flush(this, o));
  return this;
}

// ------------------------------------------------------------------ cross vaults

interface VaultPlan { xs: number[]; zs: number[]; t: number; spring: number; H: number; w: number; d: number }

function vaultPlan(w: number, d: number, h: number, o: CrossVaultOpts): VaultPlan {
  const list = (n: number | number[] | undefined, s: number) => (Array.isArray(n) ? n : Array.from({ length: Math.max(1, Math.round(n ?? 1)) }, () => s));
  const line = (l: number[]) => { const sum = l.reduce((a, v) => a + v, 0), out = [-sum / 2]; for (const v of l) out.push(out[out.length - 1] + v); return out; };
  const xs = line(list(o.bays?.[0], w)), zs = line(list(o.bays?.[1], d)), t = o.t ?? 0.9;
  const least = Math.min(...xs.slice(1).map((v, i) => v - xs[i]), ...zs.slice(1).map((v, i) => v - zs[i])) - t;
  const rise = Math.min(h * 0.72, (least / 2) * (o.arch === 'pointed' ? 1.22 : 1)), roof = o.roof ?? 'flat';
  return { xs, zs, t, spring: o.spring ?? h - rise, H: h + (roof === 'flat' ? 0.45 : roof === 'domed' ? 0.35 : 0.3), w: xs[xs.length - 1] - xs[0] + t, d: zs[zs.length - 1] - zs[0] + t };
}

/** The outside of a `crossVault` with the same settings: width, depth, height of its flat roof, and the middles of the piers. */
export function crossVaultSize(w: number, d: number, h: number, o: CrossVaultOpts = {}): { w: number; d: number; roof: number; xs: number[]; zs: number[]; spring: number } {
  const p = vaultPlan(w, d, h, o);
  return { w: p.w, d: p.d, roof: p.H, xs: p.xs, zs: p.zs, spring: p.spring };
}

/** The right half of a vault's curve as [share of the half-span, share of the rise], from the springing to the crown. */
const unitCurve = (arch: 'round' | 'pointed', a: number, rise: number, n: number): V2[] => archCurve(arch, a, rise, n).slice(0, n + 1).map(([x, y]) => [-x / a, y / rise] as V2);

function crossVault(this: Builder, w: number, d: number, h: number, color: number, o: CrossVaultOpts = {}): Builder {
  const plan = vaultPlan(w, d, h, o), { xs, zs, t, spring, H } = plan, nx = xs.length - 1, nz = zs.length - 1, arch = o.arch ?? 'round', roof = o.roof ?? 'flat', B = new Bags();
  const rise = h - spring, rib = o.rib ?? 0.1, ruin = o.ruin ?? 0, seed = o.seed ?? 1, k = nx * nz > 8 ? 6 : 8, inside = o.inside ?? P.vaultPlaster, joint = jointOf(color, o, 'plain');
  const X = plan.w / 2, Z = plan.d / 2, idx = (i: number, j: number) => (nz - 1 - j) * nx + i; // numbered left to right from the front
  const fallen = (i: number, j: number) => ruin > 0 && hash2(i * 1.7 + 0.3, j * 2.3 + 0.7, seed) < ruin * 0.95;
  const lifted = (i: number, j: number) => o.open === true || (Array.isArray(o.open) && o.open.includes(idx(i, j)));
  const bare = (i: number, j: number) => fallen(i, j) || lifted(i, j);
  const V0 = B.of(inside), V1 = B.of(tint(inside, -0.035)), R = B.of(tint(inside, -0.06)), broken = brokenAt(H, Math.min(1, ruin + 0.25), seed);
  // ---- the webs: in each quarter the vault is a slice of one barrel, cut off along the groins
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const cx = (xs[i] + xs[i + 1]) / 2, cz = (zs[j] + zs[j + 1]) / 2, a = (xs[i + 1] - xs[i] - t) / 2, b = (zs[j + 1] - zs[j] - t) / 2, C = unitCurve(arch, Math.min(a, b), rise, k);
    if (bare(i, j)) continue;
    const y = (v: number) => spring + rise * v;
    for (const [S, along] of [[V0, true], [V1, false]] as const) for (const m of [1, -1]) for (const s of [1, -1]) for (let q = 0; q < k; q++) {
      const [u0, v0] = C[q], [u1, v1] = C[q + 1];
      // from the groin, where both shares are equal, out to the wall
      const at = (u: number, v: number, e: number): V => (along ? [cx + s * u * a, y(v), cz + m * e * b] : [cx + m * e * a, y(v), cz + s * u * b]);
      if (u1 < 1e-6) { S.tri(at(u0, v0, u0), at(u0, v0, 1), at(0, 1, 1)); S.tri(at(u0, v0, u0), at(0, 1, 1), at(0, 1, 0)); }
      else S.quad(at(u0, v0, u0), at(u0, v0, 1), at(u1, v1, 1), at(u1, v1, u1));
    }
  }
  // ---- the arches between the bays, a little lower than the vault at the crown
  const band = (T: Tris, f: Pt, a: number, half: number, r0: number, walls: [boolean, boolean]) => {
    // f: x across the opening, y up, n through it; soffit at the arch curve lowered by the rib
    const C = unitCurve(arch, a, rise, k);
    for (const s of [1, -1]) for (let q = 0; q < k; q++) {
      const p = (i: number, n: number): V => f(s * C[i][0] * a, spring + (rise - r0) * C[i][1], n), v = (i: number, n: number): V => f(s * C[i][0] * a, spring + rise * C[i][1] + (walls[n > 0 ? 0 : 1] ? 0 : 0.32), n);
      T.quad(p(q, half), p(q + 1, half), p(q + 1, -half), p(q, -half));
      for (const e of [half, -half]) T.quad(p(q, e), p(q + 1, e), v(q + 1, e), v(q, e));
    }
  };
  for (let i = 0; i < nx; i++) for (let j = 1; j < nz; j++) {
    const l = bare(i, j - 1), r = bare(i, j);
    if (l && r && !lifted(i, j)) continue;
    band(R, (x, y, n) => [(xs[i] + xs[i + 1]) / 2 + x, y, zs[j] + n], (xs[i + 1] - xs[i] - t) / 2, t / 2, rib, [!r, !l]);
  }
  for (let j = 0; j < nz; j++) for (let i = 1; i < nx; i++) {
    const l = bare(i - 1, j), r = bare(i, j);
    if (l && r && !lifted(i, j)) continue;
    band(R, (x, y, n) => [xs[i] + n, y, (zs[j] + zs[j + 1]) / 2 + x], (zs[j + 1] - zs[j] - t) / 2, t / 2, rib, [!r, !l]);
  }
  // ---- the piers in the middle
  const shaft = (cx: number, cz: number, faces: Side[]) => {
    if (!o.cluster) return;
    const r = t * 0.26, C = B.of(tint(color, 0.03));
    for (const s of faces) {
      const i = SIDES.indexOf(s), a = (i * Math.PI) / 2, px = cx + Math.sin(a) * (t / 2 - r * 0.15), pz = cz + Math.cos(a) * (t / 2 - r * 0.15);
      turn(C, [[r * 1.3, 0], [r * 1.3, 0.22], [r, 0.3], [r, spring - 0.42], [r * 1.35, spring - 0.12], [r * 1.35, spring + 0.02], [0, spring + 0.02]], 8, px, pz);
    }
  };
  for (let i = 1; i < nx; i++) for (let j = 1; j < nz; j++) {
    const up = bare(i, j) && bare(i - 1, j) && bare(i, j - 1) && bare(i - 1, j - 1) && ruin > 0 ? Math.min(spring, broken(xs[i], zs[j]) + 0.8) : spring + rise * 0.55;
    tbox(B.of(o.cluster ? color : tint(inside, -0.02)), IDENT, xs[i] - t / 2, xs[i] + t / 2, 0, up, zs[j] - t / 2, zs[j] + t / 2, true, false);
    if (!o.cluster && up > spring) tbox(B.of(tint(inside, -0.05)), IDENT, xs[i] - t / 2 - 0.05, xs[i] + t / 2 + 0.05, spring - 0.14, spring, zs[j] - t / 2 - 0.05, zs[j] + t / 2 + 0.05, true, true);
    shaft(xs[i], zs[j], SIDES);
  }
  // ---- the outer walls
  const glass: { T: Tris; c: number }[] = [], blocks: [number, number, number, number][] = [];
  const dflt = (s: Side, i: number, n: number): VaultSide => ({ kind: s === '+z' && i === Math.floor(n / 2) && !o.sides?.['+z'] ? 'door' : 'wall' });
  const L = layOf(color, o, 2 * (plan.w + plan.d) * H * (ruin ? 0.7 : 1), 'plain'), O = B.of(joint), top = B.of(tint(color, 0.02));
  const skirt = roof === 'none' || ruin > 0;
  const isNone = (s: Side, i: number) => { const v = o.sides?.[s], e = Array.isArray(v) ? v[i] : v; return (typeof e === 'object' ? e.kind : e) === 'none'; };
  for (const [si, side] of SIDES.entries()) {
    const alongX = si % 2 === 0, n = alongX ? nx : nz, ax = alongX ? xs : zs, a0 = (si * Math.PI) / 2, dist = (alongX ? Z : X) - t / 2, hw = alongX ? X : Z;
    const f = frame([Math.sin(a0) * dist, 0, Math.cos(a0) * dist], a0); // n = 0 in the middle of the wall
    const flip = side === '+x' || side === '-z', cuts = flip ? ax.map((v) => -v).reverse() : ax;
    const bayAt = (i: number): [number, number] => { const q = flip ? n - 1 - i : i; return side === '+z' ? [q, nz - 1] : side === '-z' ? [q, 0] : side === '+x' ? [nx - 1, q] : [0, q]; };
    const spec = Array.from({ length: n }, (_, i): VaultSide => { const v = o.sides?.[side]; if (v === undefined) return dflt(side, i, n); const e = Array.isArray(v) ? (v[i] ?? 'wall') : v; return typeof e === 'string' ? { kind: e } : e; });
    const gapsOf = (i: number): { g: Gap; open: boolean; color?: number }[] => {
      const e = spec[i], a = (cuts[i + 1] - cuts[i] - t) / 2, c = (cuts[i] + cuts[i + 1]) / 2, out: { g: Gap; open: boolean; color?: number }[] = [];
      if (e.kind === 'open') {
        const aw = Math.min(a, (e.w ?? a * 2) / 2), C = unitCurve(arch, a, rise, k), rr = rise - rib, line: V2[] = [...C.map(([u, v]) => [-u * aw, spring + rr * v] as V2), ...C.slice(0, -1).reverse().map(([u, v]) => [u * aw, spring + rr * v] as V2)];
        const g: Gap = { x: c, y0: 0, y1: spring + rr, a: aw, ys: spring, right: C.map(([u, v]) => [u * aw, spring + rr * v] as V2), line: [[c - aw, 0], ...line.map(([u, v]) => [c + u, v] as V2), [c + aw, 0]] };
        out.push({ g, open: true });
      } else if (e.kind === 'door') out.push({ g: gapOf(c, 0, e.w ?? 1.1, Math.min(e.h ?? 2.1, h - 0.4), e.shape ?? (arch === 'pointed' ? 'pointed' : 'segmental')), open: false, color: e.color ?? P.doorGreenLevant });
      else if (e.kind === 'window') {
        const q = e.windows ?? 1, ww = e.w ?? 0.7;
        for (let m = 0; m < q; m++) out.push({ g: gapOf(c + (m - (q - 1) / 2) * ww * 1.7, e.sill ?? Math.max(0.9, spring * 0.7), ww, e.h ?? 1.1, e.shape ?? (arch === 'pointed' ? 'pointed' : 'round')), open: false, color: e.color ?? P.windowDark });
      }
      if (e.over) out.push({ g: gapOf(c, e.over.sill, e.over.w, e.over.h, e.over.shape ?? arch), open: false, color: e.over.color ?? P.windowDark });
      return out;
    };
    // stretches of wall between bays that have none
    const runsOf: [number, number][] = [];
    for (let i = 0; i < n; i++) if (spec[i].kind !== 'none') { const last = runsOf[runsOf.length - 1]; if (last && last[1] === i) last[1] = i + 1; else runsOf.push([i, i + 1]); }
    for (const [i0, i1] of runsOf) {
      const x0 = i0 === 0 ? -hw : cuts[i0] - t / 2, x1 = i1 === n ? hw : cuts[i1] + t / 2, all = Array.from({ length: i1 - i0 }, (_, q) => gapsOf(i0 + q)).flat();
      // the upper edge: level, or following the bare back of the vault, or broken where a bay has fallen
      const edge: V2[] = [], low = spring + rise * 0.5;
      for (let i = i0; i < i1; i++) {
        const a = i === i0 ? x0 : cuts[i], b = i === i1 - 1 ? x1 : cuts[i + 1], [bi, bj] = bayAt(i), down = fallen(bi, bj), c = (cuts[i] + cuts[i + 1]) / 2, half = (cuts[i + 1] - cuts[i]) / 2;
        if (down) {
          const m = Math.max(2, Math.round((b - a) / 0.8)), crown = Math.max(0, ...gapsOf(i).map((e) => e.g.y1));
          for (let q = 0; q < m; q++) {
            const u0 = a + ((b - a) * q) / m, u1 = a + ((b - a) * (q + 1)) / m, um = (u0 + u1) / 2, v = f(um, 0, 0), inGap = gapsOf(i).some((e) => Math.abs(um - e.g.x) < e.g.a + 0.45);
            const yv = Math.min(H, Math.max(broken(v[0], v[2]), inGap ? crown + 0.25 : 0));
            edge.push([u0, yv], [u1, yv]);
          }
        } else if (!skirt) edge.push([a, H], [b, H]);
        else {
          const C = unitCurve(arch, half, rise, k), pts: V2[] = [...C.map(([u, v]) => [c - u * half, v] as V2), ...C.slice(0, -1).reverse().map(([u, v]) => [c + u * half, v] as V2)];
          const ys = pts.map(([u, v]): V2 => [u, Math.max(low, spring + rise * v + 0.3)]);
          if (a < ys[0][0]) edge.push([a, ys[0][1]]);
          edge.push(...ys);
          if (b > ys[ys.length - 1][0]) edge.push([b, ys[ys.length - 1][1]]);
        }
      }
      const tidy = edge.filter((v, i) => i === 0 || Math.hypot(v[0] - edge[i - 1][0], v[1] - edge[i - 1][1]) > 1e-4), gaps = all.map((e) => e.g);
      sheet(O, f, [[x0, 0], [x1, 0], ...tidy.slice().reverse()], gaps, t / 2);
      const topAt = (x: number) => { for (let i = 1; i < tidy.length; i++) if (x <= tidy[i][0] + 1e-6 && tidy[i][0] > tidy[i - 1][0] + 1e-6) return tidy[i - 1][1] + ((tidy[i][1] - tidy[i - 1][1]) * (x - tidy[i - 1][0])) / (tidy[i][0] - tidy[i - 1][0]); return tidy[tidy.length - 1][1]; };
      lay(B, (u, v, m) => f(u, v, m + t / 2), x0, x1, 0, Math.max(...tidy.map((v) => v[1])), L, gaps, skirt ? topAt : undefined);
      // the top of the wall, and its ends if it stops short
      for (let i = 0; i + 1 < tidy.length; i++) { const a = tidy[i], b = tidy[i + 1]; if (skirt || true) top.quad(f(a[0], a[1], t / 2), f(b[0], b[1], t / 2), f(b[0], b[1], -t / 2), f(a[0], a[1], -t / 2)); }
      for (const [e, own, x] of [[i0 > 0, i0, x0], [i1 < n, i1, x1]] as const) if (e && own >= 0) O.quad(f(x, 0, t / 2), f(x, 0, -t / 2), f(x, topAt(x), -t / 2), f(x, topAt(x), t / 2));
      // inside, bay by bay
      for (let i = i0; i < i1; i++) {
        const c = (cuts[i] + cuts[i + 1]) / 2, a = (cuts[i + 1] - cuts[i] - t) / 2, [bi, bj] = bayAt(i), C = unitCurve(arch, a, rise, k), mine = gapsOf(i), gone = bare(bi, bj);
        const arcv: V2[] = [...C.map(([u, v]) => [c - u * a, spring + rise * v] as V2), ...C.slice(0, -1).reverse().map(([u, v]) => [c + u * a, spring + rise * v] as V2)];
        const up: V2[] = gone ? (() => { const xl = c - a, xr = c + a, ins = tidy.filter(([u]) => u > xl + 1e-3 && u < xr - 1e-3); return [[xl, topAt(xl + 1e-3)], ...ins, [xr, topAt(xr - 1e-3)]] as V2[]; })() : arcv;
        sheet(B.of(tint(inside, si % 2 ? -0.03 : 0)), f, [[c - a, 0], [c + a, 0], ...up.slice().reverse()], mine.map((e) => e.g), -t / 2);
        for (const e of mine) {
          if (L.manner !== 'plain' && e.g.ys < e.g.y1 - 0.05) surroundT(B.of(tint(color, 0.03)), (u, v, m) => f(u, v, m + t / 2), headOf(e.g), e.open ? Math.min(0.42, t * 0.5) : 0.2, 0.045);
          lining(e.open ? R : B.of(tint(color, 0.02)), f, e.g, t / 2, e.open ? -t / 2 : -t / 2, e.g.y0 > 0.01);
          if (e.open) continue;
          const T = new Tris();
          tflat(T, f, e.g.line, 0);
          glass.push({ T, c: e.color! });
        }
        const e = spec[i], hole = mine.find((v) => v.g.y0 < 0.01);
        const seg = (u0: number, u1: number) => { if (u1 - u0 > 0.05) { const p = f((u0 + u1) / 2, 0, 0); blocks.push([p[0], p[2], alongX ? u1 - u0 : t, alongX ? t : u1 - u0]); } };
        const l0 = i === i0 ? x0 : cuts[i], l1 = i === i1 - 1 ? x1 : cuts[i + 1];
        if (hole && (e.kind === 'open' || e.kind === 'door')) { seg(l0, hole.g.x - hole.g.a); seg(hole.g.x + hole.g.a, l1); } else seg(l0, l1);
      }
    }
    for (let i = 1; i < n; i++) if (spec[i].kind !== 'none' && spec[i - 1].kind !== 'none') { const p = f(cuts[i], 0, 0); shaft(p[0], p[2], [SIDES[(si + 2) % 4]]); }
    // parapets
    if (!ruin && roof !== 'none') {
      const ph = o.parapet ?? (roof === 'domed' ? 0.28 : 0.55), pt = Math.min(0.4, t);
      if (ph > 0) for (const [i0, i1] of runsOf) {
        const x0 = i0 === 0 ? -hw : cuts[i0] - t / 2, x1 = i1 === n ? hw : cuts[i1] + t / 2;
        // neighbours that carry a parapet of their own take the corner on the long sides
        const e0 = !alongX && i0 === 0 && !isNone(SIDES[(si + 3) % 4], 0) ? pt : 0, e1 = !alongX && i1 === n && !isNone(SIDES[(si + 1) % 4], 0) ? pt : 0;
        tbox(B.of(o.manner && o.manner !== 'plain' ? tint(color, -0.02) : color), f, x0 + e0, x1 - e1, H - 0.02, H + ph, t / 2 - pt, t / 2, true, false);
      }
    }
  }
  // ---- the roof
  const rc = o.roofColor ?? P.vaultPlaster, RT = B.of(rc), px = (i: number) => (i === 0 ? -X : i === nx ? X : xs[i]), pz = (j: number) => (j === 0 ? -Z : j === nz ? Z : zs[j]);
  let holed = false;
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const cx = (xs[i] + xs[i + 1]) / 2, cz = (zs[j] + zs[j + 1]) / 2, a = (xs[i + 1] - xs[i]) / 2, b = (zs[j + 1] - zs[j]) / 2;
    if (fallen(i, j)) { holed = true; continue; }
    if (skirt) {
      // the bare back of the vault, 0.3 m outside it
      const C = unitCurve(arch, Math.min(a, b), rise, k), y = (v: number) => Math.max(spring + rise * 0.5, spring + rise * v + 0.3);
      for (const along of [true, false]) for (const m of [1, -1]) for (const s of [1, -1]) for (let q = 0; q < k; q++) {
        const [u0, v0] = C[q], [u1, v1] = C[q + 1], at = (u: number, v: number, e: number): V => (along ? [cx + s * u * a, y(v), cz + m * e * b] : [cx + m * e * a, y(v), cz + s * u * b]);
        RT.quad(at(u0, v0, u0), at(u0, v0, 1), at(u1, v1, 1), at(u1, v1, u1));
      }
      continue;
    }
    const x0 = px(i), x1 = px(i + 1), z0 = pz(j), z1 = pz(j + 1);
    if (lifted(i, j)) {
      holed = true;
      // the cut edge round the opened bay
      const E = B.of(tint(rc, -0.03)), hx = a - t / 2, hz = b - t / 2;
      for (const [p, q, r, s] of [[x0, x1, cz + hz, z1], [x0, x1, z0, cz - hz], [x0, cx - hx, cz - hz, cz + hz], [cx + hx, x1, cz - hz, cz + hz]]) E.quad([p, H, s], [q, H, s], [q, H, r], [p, H, r]);
      for (const m of [1, -1]) {
        if (m > 0 ? j + 1 < nz : j > 0) E.quad([cx - hx, spring, cz + m * hz], [cx + hx, spring, cz + m * hz], [cx + hx, H, cz + m * hz], [cx - hx, H, cz + m * hz]);
        if (m > 0 ? i + 1 < nx : i > 0) E.quad([cx + m * hx, spring, cz - hz], [cx + m * hx, spring, cz + hz], [cx + m * hx, H, cz + hz], [cx + m * hx, H, cz - hz]);
      }
      continue;
    }
    if (roof === 'flat') { RT.quad([x0, H, z1], [x1, H, z1], [x1, H, z0], [x0, H, z0]); continue; }
    // a low plastered swelling over each bay, square at its foot and round at the top
    const sw = o.swell ?? Math.min(a, b) * 0.4, m = 20, n = 5, rows = Array.from({ length: n + 1 }, (_, q) => Array.from({ length: m }, (_, c): V => {
      const an = ((c + 0.5) / m) * TAU, s = Math.sin(an), e = Math.cos(an), u = 1 - q / n, sq = 1 / Math.pow(Math.pow(Math.abs(s), 5) + Math.pow(Math.abs(e), 5), 0.2), r = u * (1 + (sq - 1) * u);
      return [cx + s * r * (a - 0.12), H + sw * Math.pow(Math.max(0, 1 - u * u), 0.8), cz + e * r * (b - 0.12)];
    }));
    for (let q = 0; q < n; q++) for (let c = 0; c < m; c++) { const e = (c + 1) % m; if (q === n - 1) RT.tri(rows[q][c], rows[q][e], [cx, H + sw, cz]); else RT.quad(rows[q][c], rows[q][e], rows[q + 1][e], rows[q + 1][c]); }
    const F = B.of(tint(rc, -0.03));
    F.quad([x0, H, z1], [x1, H, z1], [x1, H, z0], [x0, H, z0]);
  }
  if (o.floor !== false) { const y = 0.05; B.of(o.floor ?? tint(P.mizziLimestone, 0.02)).quad([-X + 0.02, y, Z - 0.02], [X - 0.02, y, Z - 0.02], [X - 0.02, y, -Z + 0.02], [-X + 0.02, y, -Z + 0.02]); }
  place(this, o, () => {
    B.flush(this, o);
    for (const { T, c } of glass) put(this, T, c, { ...o, jitter: false });
    if (!ruin && roof === 'flat' && !holed) deckHere(this, 0, 0, plan.w, plan.d, H);
    if (o.collide) {
      for (const [x, z, cw, cd] of blocks) colliderHere(this, x, z, cw, cd);
      for (let i = 1; i < nx; i++) for (let j = 1; j < nz; j++) colliderHere(this, xs[i], zs[j], t, t);
    }
  });
  return this;
}

function barrelVault(this: Builder, w: number, len: number, h: number, color: number, o: BarrelVaultOpts = {}): Builder {
  const B = new Bags(), sh = o.shops, sd = sh ? (sh.d ?? 2) : 0, t = o.t ?? 0.8, tw = t + sd, a = w / 2 - tw, arch = o.arch ?? 'pointed', rise = Math.min(h * 0.75, a * (arch === 'pointed' ? 1.25 : 1)), spring = o.spring ?? h - rise, ri = h - spring;
  const X = w / 2, Z = len / 2, H = h + 0.4, k = 9, inside = o.inside ?? P.vaultPlaster, n = Math.max(1, o.bays ?? Math.round(len / 4)), bay = len / n, lw = o.lights ?? 0, roof = o.roof ?? 'flat', rib = o.rib ?? 0.12;
  const C = unitCurve(arch, a, ri, k), full: V2[] = [...C.map(([u, v]) => [-u * a, spring + ri * v] as V2), ...C.slice(0, -1).reverse().map(([u, v]) => [u * a, spring + ri * v] as V2)];
  // the crown is split so that square holes can be left in it
  const yAt = (x: number) => { for (let i = 1; i < full.length; i++) if (x <= full[i][0] + 1e-9) { const p = full[i - 1], q = full[i]; return p[1] + ((q[1] - p[1]) * (x - p[0])) / (q[0] - p[0]); } return spring; };
  const curve = lw ? [...full.filter(([x]) => Math.abs(x) > lw / 2 + 0.02 || x === 0), [-lw / 2, yAt(-lw / 2)] as V2, [lw / 2, yAt(lw / 2)] as V2].sort((p, q) => p[0] - q[0]) : full;
  const cz = (i: number) => Z - (i + 0.5) * bay, S = B.of(inside), I2 = B.of(tint(inside, -0.05));
  for (let i = 0; i + 1 < curve.length; i++) {
    const [x0, y0] = curve[i], [x1, y1] = curve[i + 1], mid = lw > 0 && Math.abs((x0 + x1) / 2) < lw / 2;
    const zs = mid ? [Z, ...Array.from({ length: n }, (_, j) => [cz(j) + lw / 2, cz(j) - lw / 2]).flat(), -Z] : [Z, -Z];
    for (let j = 0; j < zs.length; j += 2) S.quad([x0, y0, zs[j]], [x1, y1, zs[j]], [x1, y1, zs[j + 1]], [x0, y0, zs[j + 1]]);
  }
  if (rib > 0) for (let i = 0; i <= n; i++) {
    // ribs standing between the bays, and against the ends
    const z = Z - i * bay, rw = 0.28, z1 = Math.min(Z, z + rw), z0 = Math.max(-Z, z - rw), q = 1 - rib / a, T = I2, L = full.map(([x, y]) => [x * q, y > spring + 1e-6 ? spring + (y - spring) * (1 - rib / ri) : y] as V2);
    const line: V2[] = [[-a * q, 0], ...L, [a * q, 0]], outer: V2[] = [[-a, 0], ...full, [a, 0]];
    for (let j = 0; j + 1 < line.length; j++) {
      T.quad([line[j][0], line[j][1], z1], [line[j + 1][0], line[j + 1][1], z1], [line[j + 1][0], line[j + 1][1], z0], [line[j][0], line[j][1], z0]);
      for (const e of [z1, z0]) if (Math.abs(e) < Z - 1e-6) T.quad([line[j][0], line[j][1], e], [line[j + 1][0], line[j + 1][1], e], [outer[j + 1][0], outer[j + 1][1], e], [outer[j][0], outer[j][1], e]);
    }
  }
  const glass: { T: Tris; c: number }[] = [];
  const L0 = layOf(color, o, 2 * (w + len) * H, 'plain'), O = B.of(jointOf(color, o, 'plain'));
  for (const s of [1, -1]) {
    // the inner face of a side wall, with its shops, and the outer one
    const f = frame([s * a, 0, 0], (-s * Math.PI) / 2), has = sh && sh.only !== (s > 0 ? 'left' : 'right');
    const gs = has ? Array.from({ length: n }, (_, i) => gapOf(-Z + (i + 0.5) * bay, 0, sh.w ?? bay * 0.68, Math.min(sh.h ?? spring + 0.9, spring - 0.08 > 1.9 ? spring - 0.08 : 99), arch === 'pointed' ? 'pointed' : 'round')).map((g) => (g.y1 > spring - 0.05 ? gapOf(g.x, 0, g.a * 2, spring - 0.08, 'segmental') : g)) : [];
    sheet(B.of(tint(inside, -0.02)), f, [[-Z, 0], [Z, 0], [Z, spring], [-Z, spring]], gs, 0);
    for (const g of gs) {
      lining(B.of(tint(inside, -0.12)), f, g, 0, -sd, false);
      const T = new Tris();
      tflat(T, f, g.line, -sd);
      glass.push({ T, c: sh!.color ?? tint(inside, -0.44) });
      if (sh!.counter !== undefined) tbox(B.of(sh!.counter), f, g.x - g.a, g.x + g.a * 0.3, 0, 0.75, -0.55, -0.02, true, false);
      B.of(tint(P.mizziLimestone, -0.06)).quad(f(g.x - g.a, 0.06, 0), f(g.x + g.a, 0.06, 0), f(g.x + g.a, 0.06, -sd), f(g.x - g.a, 0.06, -sd));
    }
    const of = frame([s * X, 0, 0], (s * Math.PI) / 2), top = roof === 'flat' ? H : spring + ri * 0.45;
    sheet(O, of, [[-Z, 0], [Z, 0], [Z, top], [-Z, top]], []);
    lay(B, of, -Z, Z, 0, top, L0);
    if (roof === 'flat' && (o.parapet ?? 0.5) > 0) tbox(B.of(color), of, -Z, Z, H - 0.02, H + (o.parapet ?? 0.5), -0.35, 0, true, false);
  }
  const rc = o.roofColor ?? P.vaultPlaster;
  if (roof === 'flat') {
    const T = B.of(rc), vec = (l: V2[]) => l.map(([u, v]) => new THREE.Vector2(u, v)), rect: V2[] = [[-X, Z], [X, Z], [X, -Z], [-X, -Z]], hs = lw ? Array.from({ length: n }, (_, i): V2[] => [[-lw / 2, cz(i) + lw / 2], [lw / 2, cz(i) + lw / 2], [lw / 2, cz(i) - lw / 2], [-lw / 2, cz(i) - lw / 2]]) : [], all = [rect, ...hs].flat();
    for (const [i, j, m] of THREE.ShapeUtils.triangulateShape(vec(rect), hs.map(vec))) T.tri([all[i][0], H, all[i][1]], [all[j][0], H, all[j][1]], [all[m][0], H, all[m][1]]);
    for (const q of hs) q.forEach((p, i) => {
      // a kerb round each hole, and its shaft
      const r = q[(i + 1) % 4], y = Math.min(yAt(-lw / 2), h);
      T.quad([p[0], y, p[1]], [r[0], y, r[1]], [r[0], H + 0.22, r[1]], [p[0], H + 0.22, p[1]]);
      const e = (v: V2): V2 => [v[0] * 1.35, cz(0) && v[1] + Math.sign(v[1] - (q[0][1] + q[2][1]) / 2) * lw * 0.175];
      const p2 = e(p), r2 = e(r);
      T.quad([p[0], H + 0.22, p[1]], [r[0], H + 0.22, r[1]], [r2[0], H + 0.22, r2[1]], [p2[0], H + 0.22, p2[1]]);
      T.quad([p2[0], H, p2[1]], [r2[0], H, r2[1]], [r2[0], H + 0.22, r2[1]], [p2[0], H + 0.22, p2[1]]);
    });
  } else {
    const q = X / a, low = spring + ri * 0.45, T = B.of(rc), oc = full.map(([x, y]): V2 => [x * q, Math.max(low, y + 0.35)]);
    for (let i = 0; i + 1 < oc.length; i++) T.quad([oc[i][0], oc[i][1], Z], [oc[i + 1][0], oc[i + 1][1], Z], [oc[i + 1][0], oc[i + 1][1], -Z], [oc[i][0], oc[i][1], -Z]);
  }
  for (const [s, kind] of [[1, o.front ?? 'open'], [-1, o.back ?? 'open']] as const) {
    const f = frame([0, 0, s * Z], s > 0 ? 0 : Math.PI), q = X / a, low = spring + ri * 0.45;
    const upper: V2[] = roof === 'flat' ? [[X, H], [-X, H]] : full.map(([x, y]): V2 => [x * q, Math.max(low, y + 0.35)]).reverse();
    const r = 1 - (rib > 0 ? rib / a : 0), oc = full.map(([x, y]) => [x * r, y > spring + 1e-6 ? spring + (y - spring) * (1 - (rib > 0 ? rib / ri : 0)) : y] as V2);
    const g: Gap | undefined = kind === 'open' ? { x: 0, y0: 0, y1: h - rib, a: a * r, ys: spring, right: oc.filter(([x]) => x >= -1e-6).reverse(), line: [[-a * r, 0], ...oc, [a * r, 0]] }
      : kind === 'door' ? gapOf(0, 0, Math.min(1.2, a), Math.min(2.2, h * 0.7), arch) : kind === 'gate' ? gapOf(0, 0, Math.min(a * 1.4, 3.2), Math.min(h * 0.8, 3.8), arch) : kind === 'window' ? gapOf(0, spring + ri * 0.2, a * 0.5, ri * 0.55, arch) : undefined;
    sheet(O, f, [[-X, 0], [X, 0], ...upper], g ? [g] : []);
    lay(B, f, -X, X, 0, roof === 'flat' ? H : low, L0, g ? [g] : []);
    if (roof === 'flat' && (o.parapet ?? 0.5) > 0) tbox(B.of(color), f, -X + 0.35, X - 0.35, H - 0.02, H + (o.parapet ?? 0.5), -0.35, 0, true, false);
    if (g && L0.manner !== 'plain') surroundT(B.of(tint(color, 0.03)), f, headOf(g), 0.4, 0.045);
    if (kind !== 'open') {
      if (g) lining(I2, f, g, 0, -0.3, kind === 'window');
      if (g && kind !== 'gate') { const T = new Tris(); tflat(T, f, g.line, -0.15); glass.push({ T, c: kind === 'window' ? P.windowDark : P.doorGreenLevant }); }
      sheet(I2, f, [[-a, 0], [a, 0], ...full.slice().reverse()], g ? [g] : [], -0.3);
    }
  }
  if (o.floor !== false) B.of(o.floor ?? tint(P.mizziLimestone, -0.03)).quad([-a, 0.05, Z], [a, 0.05, Z], [a, 0.05, -Z], [-a, 0.05, -Z]);
  this.group({ at: o.at, rotY: (o.rotY ?? 0) + (o.axis === 'x' ? Math.PI / 2 : 0), rot: o.rot }, () => {
    B.flush(this, o);
    for (const { T, c } of glass) put(this, T, c, { ...o, jitter: false });
    if (roof === 'flat' && !lw) deckHere(this, 0, 0, w, len, H);
    if (o.collide) for (const s of [1, -1]) colliderHere(this, s * (X - tw / 2), 0, tw, len);
  });
  return this;
}

// ------------------------------------------------------------------ the central-hall house

function ironBalcony(this: Builder, w: number, d: number, color: number, o: IronBalconyOpts = {}): Builder {
  const B = new Bags(), T = B.of(color), S = B.of(o.slab ?? P.stoneCladding), rh = o.railH ?? 0.95, X = w / 2, e = 0.012;
  tbox(S, IDENT, -X - 0.05, X + 0.05, -0.1, 0, 0, d + 0.05, false, true);
  const nb = o.brackets ?? Math.max(2, Math.round(w / 1.2)), run = (f: Frame, l: number) => {
    const n = Math.max(2, Math.round(l / (o.spacing ?? 0.16)));
    for (let i = 0; i <= n; i++) {
      const x = -l / 2 + (l * i) / n;
      // a bar seen from every side for four triangles
      T.quad(f(x - e, 0, 0), f(x + e, 0, 0), f(x + e, rh, 0), f(x - e, rh, 0));
      T.quad(f(x, 0, -e), f(x, 0, e), f(x, rh, e), f(x, rh, -e));
      if (o.rings && i < n && i % 2 === 0) { const cx = x + l / n / 2, r = Math.min(0.07, (l / n) * 0.48), y = rh * 0.62, k = 8; for (let j = 0; j < k; j++) { const p = (q: number, rr: number): V => f(cx + Math.sin((q / k) * TAU) * rr, y + Math.cos((q / k) * TAU) * rr, 0); T.quad(p(j, r), p(j + 1, r), p(j + 1, r * 0.72), p(j, r * 0.72)); } }
    }
    tbox(T, f, -l / 2, l / 2, rh, rh + 0.04, -0.025, 0.025, true, true);
    for (const y of [0.07, rh - 0.14]) tbox(T, f, -l / 2, l / 2, y, y + 0.022, -0.012, 0.012, true, true);
  };
  run(frame([0, 0, d - 0.03], 0), w);
  for (const s of [1, -1]) run(frame([s * X, 0, (d - 0.03) / 2], (s * Math.PI) / 2), d - 0.03);
  for (let i = 0; i < nb; i++) {
    const x = -X + 0.15 + ((w - 0.3) * i) / Math.max(1, nb - 1), k = 6, bh = d * 0.62, pts: V2[] = [];
    for (let j = 0; j <= k; j++) { const a = (j / k) * (Math.PI / 2); pts.push([d * 0.86 * (1 - Math.cos(a)), -0.1 - bh * (1 - Math.sin(a))]); }
    for (let j = 0; j < k; j++) { const p = pts[j], q = pts[j + 1]; for (const u of [-0.02, 0.02]) T.quad([x + u, p[1], p[0]], [x + u, q[1], q[0]], [x + u, q[1] - 0.05, q[0] + 0.03], [x + u, p[1] - 0.05, p[0] + 0.03]); T.quad([x - 0.02, p[1] - 0.05, p[0] + 0.03], [x + 0.02, p[1] - 0.05, p[0] + 0.03], [x + 0.02, q[1] - 0.05, q[0] + 0.03], [x - 0.02, q[1] - 0.05, q[0] + 0.03]); }
  }
  place(this, o, () => B.flush(this, o));
  return this;
}

/** A leaf of louvred shutter standing on a wall, its foot at y0. */
function louvreT(B: Bags, f: Frame, x0: number, x1: number, y0: number, y1: number, color: number, z = 0.05) {
  const T = B.of(color), D = B.of(tint(color, -0.14)), n = Math.max(4, Math.round((y1 - y0) / 0.2)), b = 0.06;
  tbox(T, f, x0, x1, y0, y1, 0, z - 0.012, false, true);
  D.quad(f(x0 + b, y0 + b, z - 0.006), f(x1 - b, y0 + b, z - 0.006), f(x1 - b, y1 - b, z - 0.006), f(x0 + b, y1 - b, z - 0.006));
  for (let i = 0; i < n; i++) { const a = y0 + b + ((y1 - y0 - 2 * b) * i) / n, h = ((y1 - y0 - 2 * b) / n) * 0.62; T.quad(f(x0 + b, a, z + 0.012), f(x1 - b, a, z + 0.012), f(x1 - b, a + h, z), f(x0 + b, a + h, z)); }
}

function tripleArch(this: Builder, w: number, h: number, color: number, o: TripleArchOpts = {}): Builder {
  const B = new Bags(), cw = Math.min(0.24, w * 0.07), aw = (w - 2 * cw) / 3, shape = o.shape ?? 'pointed', bal = o.balcony, doors = o.doors ?? !!bal, up = 0.2;
  const gs = [-1, 0, 1].map((i) => gapOf(i * (aw + cw), 0, aw, h, shape)), T = B.of(color), bw = Math.min(0.24, w * 0.08), g0 = gs[0], ys = g0.ys, X = w / 2;
  const col = B.of(o.column ?? P.marble), bars = B.of(o.bars ?? P.white), f: Pt = IDENT, panes: Tris[] = [];
  // the raised stone round all three, following the arches over the top
  const out: V2[] = [[-X - bw, 0], [X + bw, 0], [X + bw, h + bw * 0.9], [-X - bw, h + bw * 0.9]];
  const holes = gs.map((g) => ({ ...g }));
  // between the arches the stone stands only above the springing: below it are the two thin columns
  const inner: V2[] = [];
  gs.forEach((g, i) => { const l = g.line.slice(1, -1); inner.push(...(i === 0 ? [g.line[0]] : []), ...l, ...(i === 2 ? [g.line[g.line.length - 1]] : [])); });
  const outline: V2[] = [out[0], ...inner, out[1], out[2], out[3]], clean = outline.filter((v, i) => i === 0 || Math.hypot(v[0] - outline[i - 1][0], v[1] - outline[i - 1][1]) > 1e-5);
  const faces = THREE.ShapeUtils.triangulateShape(clean.map(([u, v]) => new THREE.Vector2(u, v)), []);
  for (const [i, j, k] of faces) T.tri(f(clean[i][0], clean[i][1], up), f(clean[j][0], clean[j][1], up), f(clean[k][0], clean[k][1], up));
  clean.forEach((a, i) => { const b = clean[(i + 1) % clean.length]; T.quad(f(a[0], a[1], up), f(b[0], b[1], up), f(b[0], b[1], 0), f(a[0], a[1], 0)); });
  for (const g of holes) {
    const P0 = new Tris();
    tflat(P0, f, g.line, 0.085);
    panes.push(P0);
    const b = 0.045, z0 = 0.088, z1 = 0.125;
    // frame, one upright and crossbars; doors get a solid panel at the foot
    for (let i = 0; i + 1 < g.line.length; i++) { const p = g.line[i], q = g.line[i + 1], s = (v: V2): V2 => [g.x + (v[0] - g.x) * (1 - (2 * b) / aw), v[1] - (v[1] > ys ? b * 1.2 : 0)]; bars.quad(f(p[0], p[1], z1), f(q[0], q[1], z1), f(...s(q), z1), f(...s(p), z1)); }
    tbox(bars, f, g.x - b * 0.4, g.x + b * 0.4, 0, h - 0.03, z0, z1 - 0.004, false, false);
    tbox(bars, f, g.x - aw / 2, g.x + aw / 2, ys - b * 0.6, ys + b * 0.6, z0, z1 + 0.004, false, true);
    const n = Math.max(1, Math.round(ys / 0.75));
    for (let i = 1; i < n; i++) tbox(bars, f, g.x - aw / 2, g.x + aw / 2, (ys * i) / n - b * 0.3, (ys * i) / n + b * 0.3, z0, z1, false, true);
    if (doors) tbox(bars, f, g.x - aw / 2 + 0.01, g.x + aw / 2 - 0.01, 0, Math.min(0.6, ys * 0.3), z0, z1 - 0.008, false, false);
  }
  for (const s of [1, -1]) {
    const x = (s * (aw + cw)) / 2, r = cw * 0.3;
    turn(col, [[r * 1.7, 0], [r * 1.7, 0.08], [r * 1.15, 0.13], [r, 0.18], [r * 0.88, ys - 0.24], [r * 1.05, ys - 0.22], [r * 1.65, ys - 0.07]], 8, x, up * 0.62);
    tbox(col, f, x - cw / 2, x + cw / 2, ys - 0.07, ys + 0.01, 0, up + 0.015, false, true);
  }
  if (!doors) tbox(T, f, -X - bw - 0.06, X + bw + 0.06, -0.14, 0, 0, up + 0.1, false, true);
  if (o.shutters !== undefined) for (const s of [1, -1]) { const x0 = s > 0 ? X + bw + 0.03 : -X - bw - 0.03 - aw * 0.95; louvreT(B, f, x0, x0 + aw * 0.95, 0, ys + 0.05, o.shutters, 0.12); }
  place(this, o, () => {
    B.flush(this, o);
    for (const p of panes) put(this, p, o.glass ?? P.windowDark, { ...o, jitter: false });
    if (bal) { const b = typeof bal === 'object' ? bal : {}; this.ironBalcony(b.w ?? w + bw * 2 + 0.5, b.d ?? 1, b.color ?? P.iron, { at: [0, 0, 0] }); }
  });
  return this;
}

// ------------------------------------------------------------------ colonies

/** A ladder up a face: two rails and rungs. */
function ladderT(T: Tris, f: Frame, w: number, y0: number, y1: number, z = 0) {
  for (const s of [1, -1]) tbox(T, f, (s * w) / 2 - 0.025, (s * w) / 2 + 0.025, y0, y1, z, z + 0.05, true, false);
  for (let y = y0 + 0.35; y < y1 - 0.1; y += 0.42) T.quad(f(-w / 2, y, z + 0.03), f(w / 2, y, z + 0.03), f(w / 2, y + 0.05, z + 0.03), f(-w / 2, y + 0.05, z + 0.03));
}
/** A strut from p to q, square in section. */
function strut(T: Tris, p: V, q: V, w: number) {
  const a = new THREE.Vector3(...q).sub(new THREE.Vector3(...p)).normalize(), u = new THREE.Vector3(0, 1, 0).cross(a);
  if (u.lengthSq() < 1e-6) u.set(1, 0, 0);
  u.normalize().multiplyScalar(w / 2);
  const v = a.clone().cross(u).normalize().multiplyScalar(w / 2), c = (o: V, s: number, t: number): V => [o[0] + u.x * s + v.x * t, o[1] + u.y * s + v.y * t, o[2] + u.z * s + v.z * t], k: V2[] = [[1, 1], [1, -1], [-1, -1], [-1, 1]];
  for (let i = 0; i < 4; i++) { const m = k[i], n = k[(i + 1) % 4]; T.quad(c(p, ...m), c(p, ...n), c(q, ...n), c(q, ...m)); }
}

function waterTower(this: Builder, h: number, color: number, o: WaterTowerOpts = {}): Builder {
  const form = o.form ?? 'legs', B = new Bags(), T = B.of(color), D = B.of(tint(color, -0.08)), I = B.of(P.iron), trim = o.trim ?? tint(color, 0.05);
  let dark: Tris | undefined;
  if (form === 'stone') {
    // a square tower of cut stone with the tank room on top, standing out a little on a moulding
    const r = o.r ?? h * 0.2, hb = h * 0.62, L: Lay = { manner: 'tooled', rough: false, course: 0.72, stone: 1.4, color, seed: 3 }, J = B.of(tint(color, -0.12)), K = B.of(trim);
    dark = new Tris();
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2, f = frame([Math.sin(a) * r, 0, Math.cos(a) * r], a), g = frame([Math.sin(a) * (r + 0.18), 0, Math.cos(a) * (r + 0.18)], a);
      const gaps = i === 0 ? [gapOf(0, 0, 0.95, 2.1, 'round'), gapOf(0, hb * 0.62, 0.6, 1.1, 'round')] : [gapOf(0, hb * 0.62, 0.6, 1.1, 'round')], top = [gapOf(-r * 0.48, hb + (h - hb) * 0.34, r * 0.34, (h - hb) * 0.4, 'round'), gapOf(r * 0.48, hb + (h - hb) * 0.34, r * 0.34, (h - hb) * 0.4, 'round')];
      sheet(J, f, [[-r, 0], [r, 0], [r, hb], [-r, hb]], gaps);
      lay(B, f, -r, r, 0, hb, L, gaps);
      sheet(B.of(tint(color, 0.02)), g, [[-r - 0.18, hb + 0.28], [r + 0.18, hb + 0.28], [r + 0.18, h], [-r - 0.18, h]], top);
      for (const [q, fr] of [...gaps.map((v) => [v, f] as const), ...top.map((v) => [v, g] as const)]) { lining(D, fr, q, 0, -0.2); tflat(dark, fr, q.line, -0.2); surroundT(K, fr, q, 0.12, 0.05); }
    }
    turn(K, [[r * Math.SQRT2, hb - 0.12], [(r + 0.3) * Math.SQRT2, hb + 0.12], [(r + 0.3) * Math.SQRT2, hb + 0.28], [(r + 0.17) * Math.SQRT2, hb + 0.28]], 4);
    turn(K, [[(r + 0.18) * Math.SQRT2, h - 0.22], [(r + 0.38) * Math.SQRT2, h - 0.06], [(r + 0.38) * Math.SQRT2, h + 0.04], [0, h + 0.04]], 4);
    if ((o.roof ?? 'tile') === 'tile') turn(B.of(o.roofColor ?? P.marseillesTile), [[(r + 0.62) * Math.SQRT2, h + 0.02], [0, h + 0.02 + r * 0.72]], 4);
    else turn(B.of(o.roofColor ?? trim), [[(r + 0.2) * Math.SQRT2, h + 0.04], [(r + 0.2) * Math.SQRT2, h + 0.5], [r * Math.SQRT2, h + 0.5], [r * Math.SQRT2, h + 0.1]], 4);
  } else if (form === 'legs') {
    const r = o.r ?? h * 0.24, n = o.legs ?? 6, th = Math.min(h * 0.34, r * 1.35), y0 = h - th, lr = r * 0.84, a = (i: number) => ((i + 0.5) / n) * TAU, at = (i: number, y: number, k = 1): V => { const sp = 1 + 0.1 * (1 - y / y0); return [Math.sin(a(i)) * lr * k * sp, y, Math.cos(a(i)) * lr * k * sp]; };
    for (let i = 0; i < n; i++) strut(T, at(i, 0), at(i, y0), Math.max(0.26, h * 0.026));
    const m = Math.max(1, Math.round(y0 / 3.6));
    for (let j = 1; j <= m; j++) { const y = (y0 * j) / (m + 0.35); for (let i = 0; i < n; i++) strut(D, at(i, y), at(i + 1, y), Math.max(0.2, h * 0.018)); }
    turn(T, [[0, y0 - 0.02], [lr * 0.6, y0 - 0.02], [r * 0.99, y0 + 0.18], [r * 1.03, y0 + 0.2], [r * 1.03, y0 + 0.42], [r, y0 + 0.44], [r, h - 0.2], [r * 1.06, h - 0.18], [r * 1.06, h]], 20);
    turn(B.of(trim), [[r * 1.06, h], [r * 0.3, h + r * 0.2], [r * 0.3, h + r * 0.3], [0, h + r * 0.36]], 20);
    turn(D, [[0.13, 0], [0.13, y0]], 6);
    const f = frame([0, 0, r + 0.02], 0);
    ladderT(I, (x, y, z) => f(x, y, z), 0.42, 0, h, 0.03);
  } else {
    const r = o.r ?? h * 0.24, rs = Math.max(0.55, r * 0.26), y0 = h - r * 1.05;
    turn(T, [[rs * 1.35, 0], [rs * 1.06, h * 0.1], [rs, h * 0.3], [rs, y0 - 0.1], [rs * 1.25, y0 + r * 0.06], [r * 0.62, y0 + r * 0.4], [r * 0.95, y0 + r * 0.72], [r, y0 + r * 0.78], [r, h - 0.12], [r * 1.02, h - 0.1], [r * 1.02, h]], 24);
    turn(B.of(trim), [[r * 1.02, h], [r * 0.2, h + r * 0.12], [r * 0.2, h + r * 0.26], [0, h + r * 0.26]], 24);
    for (let i = 0; i < 24; i += 2) {
      // shallow ribs of the shuttering under the bowl
      const p = (rr: number, y: number, w: number): V => { const a = ((i + 0.5) / 24) * TAU + w; return [Math.sin(a) * rr, y, Math.cos(a) * rr]; };
      D.quad(p(rs * 1.3, y0 + r * 0.05, -0.05), p(rs * 1.3, y0 + r * 0.05, 0.05), p(r * 0.965, y0 + r * 0.71, 0.03), p(r * 0.965, y0 + r * 0.71, -0.03));
    }
    dark = new Tris();
    dark.quad([-0.4, 0, rs * 1.4], [0.4, 0, rs * 1.4], [0.4, 2, rs * 1.22], [-0.4, 2, rs * 1.22]);
  }
  place(this, o, () => { B.flush(this, o); if (dark) put(this, dark, form === 'stone' ? P.windowDark : P.iron, { ...o, jitter: false, glow: false }); });
  return this;
}

/** Upright boards on a face, drawn as one sheet with thin dark gaps. */
function boardsT(B: Bags, f: Frame, x0: number, x1: number, y0: number, y1: number, color: number, z = 0, flat = false, step = 0.24) {
  B.of(color).quad(f(x0, y0, z), f(x1, y0, z), f(x1, y1, z), f(x0, y1, z));
  const D = B.of(tint(color, -0.13)), L = flat ? y1 - y0 : x1 - x0, n = Math.min(60, Math.max(2, Math.round(L / step)));
  for (let i = 1; i < n; i++) { const u = (L * i) / n, e = 0.014; if (flat) D.quad(f(x0, y0 + u - e, z + 0.012), f(x1, y0 + u - e, z + 0.012), f(x1, y0 + u + e, z + 0.012), f(x0, y0 + u + e, z + 0.012)); else D.quad(f(x0 + u - e, y0, z + 0.012), f(x0 + u + e, y0, z + 0.012), f(x0 + u + e, y1, z + 0.012), f(x0 + u - e, y1, z + 0.012)); }
}

function stockade(this: Builder, w: number, d: number, h: number, o: StockadeOpts = {}): Builder {
  const c = o.color ?? P.stockadeTimber, t = o.t ?? 0.4, gate = o.gate ?? 3, B = new Bags(), G = B.of(o.gravel ?? P.wadiGravel), D = B.of(tint(c, -0.1)), np = o.posts ?? 4;
  const cols: [number, number, number, number][] = [];
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2, along = i % 2 === 0, dist = (along ? d : w) / 2, hl = (along ? w : d) / 2, f = frame([Math.sin(a) * dist, 0, Math.cos(a) * dist], a);
    for (const [x0, x1] of i === 0 ? [[-hl, -gate / 2], [gate / 2, hl]] : [[-hl, hl]]) {
      boardsT(B, f, x0, x1, 0, h, c, 0, true, 0.2);
      boardsT(B, (x, y, z) => f(x, y, -t - z), x0, x1, 0, h, tint(c, -0.03), 0, true, 0.2);
      // the gravel shows between the two skins
      G.quad(f(x0, h - 0.05, 0), f(x1, h - 0.05, 0), f(x1, h - 0.05, -t), f(x0, h - 0.05, -t));
      for (const e of [x0, x1]) D.quad(f(e, 0, 0), f(e, 0, -t), f(e, h, -t), f(e, h, 0));
      const n = Math.max(1, Math.round((x1 - x0) / 2.4));
      for (let k = 0; k <= n; k++) { const x = x0 + 0.06 + ((x1 - x0 - 0.12) * k) / n; for (const z of [0.012, -t - 0.09]) tbox(D, f, x - 0.05, x + 0.05, 0, h + 0.05, z, z + 0.08, true, false); }
      const p = f((x0 + x1) / 2, 0, -t / 2);
      cols.push([p[0], p[2], along ? x1 - x0 : t, along ? t : x1 - x0]);
    }
  }
  // the gate: two boarded leaves, one standing open
  for (const s of [1, -1]) { const f = frame([(s * gate) / 2, 0, d / 2 - t / 2], s > 0 ? Math.PI * 0.62 : 0), x = s > 0 ? [0, gate / 2 - 0.03] : [0, gate / 2 - 0.03]; boardsT(B, f, x[0], x[1], 0.06, h * 0.95, tint(c, 0.04)); boardsT(B, (u, v, z) => f(u, v, -0.05 - z), x[0], x[1], 0.06, h * 0.95, tint(c, -0.02)); }
  const slits: Tris = new Tris(), posts = np === 4 ? [[1, 1], [1, -1], [-1, 1], [-1, -1]] : np === 2 ? [[1, 1], [-1, -1]] : [];
  for (const [sx, sz] of posts) {
    // a small boarded firing post standing out from the corner
    const s = 1.7, ph = h + 0.5, cx = sx * (w / 2 + 0.35), cz = sz * (d / 2 + 0.35);
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2, f = frame([cx + (Math.sin(a) * s) / 2, 0, cz + (Math.cos(a) * s) / 2], a);
      boardsT(B, f, -s / 2, s / 2, 0, ph, tint(c, 0.015), 0, true, 0.22);
      slits.quad(f(-0.4, 1.35, 0.03), f(0.4, 1.35, 0.03), f(0.4, 1.5, 0.03), f(-0.4, 1.5, 0.03));
    }
    tbox(B.of(P.tinSheet), IDENT, cx - s / 2 - 0.12, cx + s / 2 + 0.12, ph, ph + 0.07, cz - s / 2 - 0.12, cz + s / 2 + 0.12, true, true);
    cols.push([cx, cz, s, s]);
  }
  if (o.wire) {
    const X = w / 2 + o.wire, Z = d / 2 + o.wire, W = B.of(P.iron);
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2, along = i % 2 === 0, f = frame([Math.sin(a) * (along ? Z : X), 0, Math.cos(a) * (along ? Z : X)], a), hl = along ? X : Z, n = Math.max(2, Math.round((hl * 2) / 3.2));
      for (let k = 0; k < n; k++) { const x = -hl + (2 * hl * k) / n; if (i === 0 && Math.abs(x) < gate * 0.6) continue; tbox(D, f, x - 0.04, x + 0.04, 0, 1.4, -0.04, 0.04, true, false); }
      for (const y of [0.35, 0.7, 1.05, 1.35]) for (const [p, q] of i === 0 ? [[-hl, -gate * 0.6], [gate * 0.6, hl]] : [[-hl, hl]]) W.quad(f(p, y, 0), f(q, y, 0), f(q, y + 0.02, 0), f(p, y + 0.02, 0));
    }
  }
  place(this, o, () => { B.flush(this, o); put(this, slits, P.solarGlass, { ...o, jitter: false }); if (o.collide) for (const [x, z, a, b] of cols) colliderHere(this, x, z, a, b); });
  return this;
}

function watchTower(this: Builder, h: number, o: WatchTowerOpts = {}): Builder {
  const c = o.color ?? P.stockadeTimber, w = o.w ?? 2.2, B = new Bags(), T = B.of(c), D = B.of(tint(c, -0.08)), foot = w * 0.72, top = w * 0.42, r = (y: number) => foot + ((top - foot) * y) / h, m = Math.max(2, Math.round(h / 2.4));
  const K: V2[] = [[1, 1], [1, -1], [-1, -1], [-1, 1]], at = (i: number, y: number): V => [K[i % 4][0] * r(y), y, K[i % 4][1] * r(y)];
  for (let i = 0; i < 4; i++) {
    strut(T, at(i, 0), at(i, h), 0.17);
    for (let j = 0; j < m; j++) { const y0 = (h * j) / m, y1 = (h * (j + 1)) / m; strut(D, at(i, y0 + 0.1), at(i + 1, y1 - 0.05), 0.09); strut(D, at(i + 1, y0 + 0.1), at(i, y1 - 0.05), 0.09); if (j) strut(D, at(i, y0), at(i + 1, y0), 0.1); }
  }
  const X = w / 2, wh = 1, ph = 2.15;
  tbox(T, IDENT, -X - 0.1, X + 0.1, h, h + 0.12, -X - 0.1, X + 0.1, true, true);
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2, f = frame([Math.sin(a) * X, h + 0.12, Math.cos(a) * X], a);
    boardsT(B, f, -X, X, 0, wh, c, 0, true, 0.2);
    boardsT(B, (x, y, z) => f(x, y, -0.06 - z), -X, X, 0, wh, tint(c, -0.05), 0, true, 0.34);
    tbox(D, f, -X - 0.02, X + 0.02, wh, wh + 0.06, -0.1, 0.04, true, true);
    tbox(D, f, X - 0.1, X, 0, ph, -0.1, 0, true, false);
  }
  const e = X + 0.35, y = h + 0.12 + ph, R = B.of(o.roof ?? P.tinSheet), v: V[] = [[-e, y, e], [e, y, e], [e, y, -e], [-e, y, -e]], ap: V = [0, y + 0.55, 0];
  for (let i = 0; i < 4; i++) R.tri(v[i], v[(i + 1) % 4], ap);
  B.of(tint(o.roof ?? P.tinSheet, -0.1)).quad(v[0], v[1], v[2], v[3]);
  if (o.ladder !== false) { const f = frame([0, 0, -r(0)], Math.PI), lean = (r(0) - r(h)) / h; ladderT(D, (x, yy, z) => f(x, yy, z - lean * yy + 0.05), 0.45, 0, h + 0.1); }
  place(this, o, () => {
    B.flush(this, o);
    if (o.light !== false) {
      // the searchlight on a post over the roof
      const L = new Tris(), M = new Tris(), ly = y + 0.95, k = 12, p = (i: number, rr: number, z: number): V => [Math.sin((i / k) * TAU) * rr, ly + Math.cos((i / k) * TAU) * rr, z];
      tbox(M, IDENT, -0.05, 0.05, y + 0.4, ly - 0.2, -0.05, 0.05, true, false);
      for (let i = 0; i < k; i++) { M.quad(p(i, 0.3, 0.2), p(i + 1, 0.3, 0.2), p(i + 1, 0.2, -0.2), p(i, 0.2, -0.2)); M.tri(p(i, 0.2, -0.2), p(i + 1, 0.2, -0.2), [0, ly, -0.24]); L.tri(p(i, 0.27, 0.17), p(i + 1, 0.27, 0.17), [0, ly, 0.17]); }
      put(this, M, P.iron, o);
      this.add(L.geometry(), P.windowLit, { jitter: false });
      this.light([0, ly, 1.2], 14, 0xfff0cc);
    }
  });
  return this;
}

// ------------------------------------------------------------------ the International Style and after

function ribbonWindow(this: Builder, len: number, h: number, o: RibbonWindowOpts = {}): Builder {
  const B = new Bags(), F = B.of(o.frame ?? P.steel), panes: Tris[] = [], hood = o.hood ?? 0.35, HC = B.of(o.hoodColor ?? P.whiteCityPlaster);
  const run = (f: Frame, l: number) => {
    const n = Math.max(1, Math.round(l / (o.pane ?? 1))), s = l / n;
    for (let i = 0; i < n; i++) { const T = new Tris(), a = -l / 2 + i * s; T.quad(f(a, 0, 0.03), f(a + s, 0, 0.03), f(a + s, h, 0.03), f(a, h, 0.03)); panes.push(T); }
    for (let i = 0; i <= n; i++) { const x = -l / 2 + i * s; tbox(F, f, x - 0.03, x + 0.03, 0, h, 0, 0.07, false, false); }
    for (const y of [-0.03, h - 0.03]) tbox(F, f, -l / 2 - 0.03, l / 2 + 0.03, y, y + 0.06, 0, 0.08, false, true);
  };
  run(IDENT, len);
  const L = o.turn?.left ?? 0, R = o.turn?.right ?? 0;
  if (R) run(frame([len / 2, 0, -R / 2], Math.PI / 2), R);
  if (L) run(frame([-len / 2, 0, -L / 2], -Math.PI / 2), L);
  if (hood > 0) {
    const y = h + 0.05, x0 = -len / 2 - (L ? hood : 0.05), x1 = len / 2 + (R ? hood : 0.05);
    tbox(HC, IDENT, x0, x1, y, y + 0.09, 0, hood, true, true);
    if (R) tbox(HC, IDENT, len / 2, len / 2 + hood, y, y + 0.09, -R, 0, true, true);
    if (L) tbox(HC, IDENT, -len / 2 - hood, -len / 2, y, y + 0.09, -L, 0, true, true);
  }
  tbox(HC, IDENT, -len / 2 - 0.05, len / 2 + 0.05, -0.1, -0.03, 0, 0.12, false, true);
  place(this, o, () => { B.flush(this, o); for (const p of panes) put(this, p, o.glass ?? P.windowDark, { ...o, jitter: false }); });
  return this;
}

function balconyBand(this: Builder, len: number, depth: number, color: number, o: BalconyBandOpts = {}): Builder {
  const B = new Bags(), T = B.of(color), h = o.h ?? 0.95, slot = o.slot ?? 0.22, t = o.t ?? 0.12, X = len / 2, round = o.round ?? 'both', r = Math.min(depth, len / 2) * 0.96, k = 8;
  // the plan of the edge, from the wall at the left out and round to the wall at the right, with its normals
  const path: { p: V2; n: V2 }[] = [], corner = (s: number, on: boolean): { p: V2; n: V2 }[] => (on ? Array.from({ length: k + 1 }, (_, i) => { const a = (i / k) * (Math.PI / 2); return { p: [s * (X - r + Math.cos(a) * r), depth - r + Math.sin(a) * r] as V2, n: [s * Math.cos(a), Math.sin(a)] as V2 }; }) : [{ p: [s * X, depth] as V2, n: [s, 1] as V2 }]);
  path.push({ p: [-X, 0], n: [-1, 0] }, ...corner(-1, round === 'both' || round === 'left'), ...corner(1, round === 'both' || round === 'right').reverse(), { p: [X, 0], n: [1, 0] });
  const at = (i: number, inn: number, y: number): V => [path[i].p[0] - path[i].n[0] * inn, y, path[i].p[1] - path[i].n[1] * inn], m = path.length;
  const strip = (S: Tris, i0: number, y0: number, i1: number, y1: number) => { for (let i = 0; i + 1 < m; i++) S.quad(at(i, i0, y0), at(i + 1, i0, y0), at(i + 1, i1, y1), at(i, i1, y1)); };
  // the slab
  strip(T, 0, -0.18, 0, 0);
  const flat = (y: number, S: Tris) => tflat(S, (u, v, w) => [u, w, v], path.map((e) => e.p), y);
  flat(0, B.of(tint(color, -0.03))); flat(-0.18, B.of(tint(color, -0.05)));
  // a line of shade under the parapet, which stands on small posts
  const y0 = slot > 0 ? slot : 0, D = B.of(tint(color, -0.4));
  if (slot > 0) {
    let run = 0;
    for (let i = 0; i + 1 < m; i++) {
      const a = path[i].p, b = path[i + 1].p, l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 1.3));
      for (let q = 0; q < n; q++) { run += l / n; if (l / n < 0.6 && run < 1) continue; run = 0; const u = (q + 0.5) / n, x = a[0] + (b[0] - a[0]) * u - path[i].n[0] * t * 0.5, z = a[1] + (b[1] - a[1]) * u - path[i].n[1] * t * 0.5; tbox(D, IDENT, x - 0.03, x + 0.03, 0, slot, z - 0.03, z + 0.03, true, false); }
    }
    strip(B.of(tint(color, -0.12)), 0, y0, t, y0);
  }
  strip(T, 0, y0, 0, h); strip(T, t, y0, t, h); strip(B.of(tint(color, 0.02)), 0, h, t, h);
  if (o.rail !== undefined) { const S = B.of(o.rail), y = h + 0.14; strip(S, t * 0.3, y, t * 0.3, y + 0.04); strip(S, t * 0.7, y, t * 0.7, y + 0.04); strip(S, t * 0.3, y + 0.04, t * 0.7, y + 0.04); for (let i = 1; i + 1 < m; i += 2) { const v = at(i, t * 0.5, 0); tbox(S, IDENT, v[0] - 0.015, v[0] + 0.015, h, y, v[2] - 0.015, v[2] + 0.015, true, false); } }
  place(this, o, () => { B.flush(this, o); deckHere(this, 0, depth / 2, len, depth, 0); });
  return this;
}

function stairWindow(this: Builder, w: number, h: number, o: StairWindowOpts = {}): Builder {
  const B = new Bags(), F = B.of(o.frame ?? P.steel), n = Math.max(2, Math.round(h / (o.step ?? 0.5))), cols = Math.max(1, Math.round(w / 0.7)), panes: Tris[] = [], g = 3;
  for (let i = 0; i < n; i += g) { const T = new Tris(), a = (h * i) / n, b = (h * Math.min(n, i + g)) / n; T.quad([-w / 2, a, 0.03], [w / 2, a, 0.03], [w / 2, b, 0.03], [-w / 2, b, 0.03]); panes.push(T); }
  for (let i = 0; i <= n; i++) { const y = (h * i) / n; tbox(F, IDENT, -w / 2, w / 2, y - 0.02, y + 0.02, 0, 0.065, false, true); }
  for (let i = 0; i <= cols; i++) { const x = -w / 2 + (w * i) / cols; tbox(F, IDENT, x - 0.025, x + 0.025, 0, h, 0, 0.07, false, false); }
  if (o.surround !== undefined) { const S = B.of(o.surround), e = 0.14; for (const s of [1, -1]) tbox(S, IDENT, s > 0 ? w / 2 : -w / 2 - e, s > 0 ? w / 2 + e : -w / 2, -e, h + e, 0, 0.16, false, true); tbox(S, IDENT, -w / 2, w / 2, h, h + e, 0, 0.16, false, true); tbox(S, IDENT, -w / 2, w / 2, -e, 0, 0, 0.16, false, true); }
  place(this, o, () => { B.flush(this, o); for (const p of panes) put(this, p, o.glass ?? P.windowDark, { ...o, jitter: false }); });
  return this;
}

function safeRooms(this: Builder, w: number, d: number, color: number, o: SafeRoomOpts = {}): Builder {
  const n = o.floors ?? 4, s = o.storey ?? 2.9, B = new Bags(), T = B.of(color), D = B.of(tint(color, -0.2)), i = SIDES.indexOf(o.window ?? '+z'), a = (i * Math.PI) / 2, dist = (i % 2 ? w : d) / 2, sh = B.of(o.shutter ?? P.steel);
  tbox(T, IDENT, -w / 2, w / 2, 0, n * s + 0.6, -d / 2, d / 2, true, false);
  for (let k = 0; k < n; k++) {
    const f = frame([Math.sin(a) * dist, k * s, Math.cos(a) * dist], a);
    // the joint between two rooms cast one on the other
    if (k) for (let q = 0; q < 4; q++) { const b = (q * Math.PI) / 2, e = (q % 2 ? w : d) / 2, hl = (q % 2 ? d : w) / 2, g = frame([Math.sin(b) * e, k * s, Math.cos(b) * e], b); D.quad(g(-hl, -0.03, 0.012), g(hl, -0.03, 0.012), g(hl, 0.03, 0.012), g(-hl, 0.03, 0.012)); }
    // a small opening with its steel shutter slid half across
    tbox(B.of(tint(color, 0.04)), f, -0.62, 0.62, 0.95, 2.15, 0, 0.06, false, true);
    D.quad(f(-0.5, 1.05, 0.066), f(0.5, 1.05, 0.066), f(0.5, 2.05, 0.066), f(-0.5, 2.05, 0.066));
    tbox(sh, f, -0.02, 1.02, 1, 2.1, 0.07, 0.12, true, true);
    tbox(D, f, -0.62, 1.1, 2.12, 2.17, 0.06, 0.14, false, true);
  }
  place(this, o, () => B.flush(this, o));
  return this;
}

Object.assign(Builder.prototype, { ashlar, casemateWall, chamberGate, rampart, standingStone, hornedAltar, voluteCapital, pillarRow, rockFront, cutPits, mosaicFloor, winePress, beamPress, crushBasin, screwPress, mikveh, crossVault, barrelVault, tripleArch, ironBalcony, waterTower, stockade, watchTower, ribbonWindow, balconyBand, stairWindow, safeRooms });
