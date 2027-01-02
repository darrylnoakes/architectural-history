import type { Builder } from './builder';

export type Vec3 = [number, number, number];

/** Something worth noticing on a building. `at` is in building-local metres and drives the in-world callout. */
export interface Feature {
  label: string;
  note: string;
  at?: Vec3;
}

export interface BuildingDef {
  /** Unique within the region, kebab-case, e.g. "wealden-hall-house". */
  id: string;
  /** Plain name of the building type, e.g. "Wealden hall house". */
  name: string;
  /** Architectural style or tradition, e.g. "Late medieval vernacular". */
  style: string;
  /** Display date, e.g. "c. 1420". */
  date: string;
  /** Two to four sentences: what it is, why it looks like this, what changed since its predecessor. */
  summary: string;
  /** Short list of the main materials. */
  materials: string[];
  /** Three to five things to look for, ideally each with an `at` anchor. */
  lookFor: Feature[];
  /** Real building this is modelled on, if it is a landmark cameo. */
  modelledOn?: string;
  /** Ids from the region's `influences` list that shaped this building. */
  influences?: string[];
  /**
   * Small later alterations to the same building, oldest first: it keeps its name, its text and its
   * place in the lineage, and `build` asks `b.since(year)` to draw the altered pieces. In the town
   * only those pieces change. Use it for the kind of change that does not make a new building: a
   * drawbridge replaced by a fixed bridge, shutters added, a road surfaced. `note` is shown on the
   * card from that year on.
   */
  revisions?: { year: number; note: string }[];
  /**
   * Leave out the triangles of the model that nobody can see: what lies inside its solid boxes (`b.box`) or flat
   * against them, and the undersides of what stands on the ground. Nothing else changes.
   */
  trim?: boolean;
  build(b: Builder): void;
}

/** What becomes of a building type when its time is up on a plot that has not already replaced it. */
export interface StageEnd {
  /** The year it goes out of use. */
  year: number;
  /**
   * ruin = abandoned and left standing roofless until something new is built;
   * cleared = pulled down, the plot left open until something new is built;
   * renew = rebuilt at once as the next building in the lineage (no plot keeps it longer than this).
   */
  fate: 'ruin' | 'cleared' | 'renew';
  /** For a renewal: the plots are rebuilt one by one over this many years from `year` on, not all at once. */
  spread?: number;
  /** One or two sentences on what happened, shown on the card while the plot stands ruined or empty. */
  note?: string;
}

export interface Stage {
  /** Year this building first replaces its predecessor (negative = BC). */
  from: number;
  /**
   * The last year buildings of this type were still being put up. Plots that lag behind the fashion
   * adopt it some way between `from` and this. Defaults to the year the next stage begins.
   */
  builtUntil?: number;
  /** Set when the type did not simply last until it was replaced. Types without it are durable. */
  end?: StageEnd;
  def: BuildingDef;
}

/**
 * What a plot is for. Lineage ids and names belong to their region; the kind is shared, so the
 * family home of one region can be set beside the family home of another.
 */
export type BuildingKind =
  | 'home'
  | 'workers'
  | 'elite'
  | 'worship'
  | 'power'
  | 'market'
  | 'work'
  | 'crossing'
  | 'culture'
  | 'hospitality'
  | 'farm'
  | 'defence'
  | 'transport'
  | 'castle'
  | 'monastery'
  | 'office';

export const KINDS: Record<BuildingKind, { label: string; blurb: string }> = {
  home: { label: 'Family home', blurb: 'The house of an ordinary, middling household' },
  workers: { label: 'Workers’ housing', blurb: 'Homes of labourers and the poor' },
  elite: { label: 'Great house', blurb: 'The home of the richest household in town' },
  worship: { label: 'Place of worship', blurb: 'The sacred site and its buildings' },
  power: { label: 'Seat of power', blurb: 'Where whoever rules the town lives or governs' },
  market: { label: 'Market', blurb: 'Where the town buys and sells' },
  work: { label: 'Workplace', blurb: 'Where the town makes things' },
  crossing: { label: 'River crossing', blurb: 'Fords and bridges' },
  culture: { label: 'Leisure and learning', blurb: 'Baths, theatres, halls and the like' },
  hospitality: { label: 'Inn', blurb: 'Food, drink and a bed for the night' },
  farm: { label: 'Farm', blurb: 'Rural buildings at the edge of the town' },
  defence: { label: 'Walls and gates', blurb: 'What kept the town safe, and marked where it ended' },
  transport: { label: 'Station', blurb: 'Where the railway and its successors arrive' },
  castle: { label: 'Castle and château', blurb: 'The lord’s stronghold, and the country house it turned into' },
  monastery: { label: 'Abbey', blurb: 'A religious community and its buildings' },
  office: { label: 'Bank and office', blurb: 'Where money is kept and business is done' },
};

export interface Lineage {
  id: string;
  name: string;
  kind: BuildingKind;
  /** One line on what this plot is and whose story it tells. */
  role: string;
  /** Maximum footprint [width along X, depth along Z] in metres. */
  plotSize: [number, number];
  /** If a river crosses the plot: the [z0, z1] band it occupies in plot-local metres. */
  river?: [number, number];
  /**
   * Colour of the open ground the lineage's buildings are shown on by themselves (the library, the
   * lineage street, the gallery), if not grass: sand for a desert region. With it, no line of
   * woodland trees is planted behind the street.
   */
  ground?: number;
  stages: Stage[];
}

export type StreetSurface = 'track' | 'paved' | 'mud' | 'cobble' | 'setts' | 'macadam' | 'tarmac';

export interface Era {
  id: string;
  name: string;
  from: number;
  to: number;
  /** A few words under the era name. */
  tagline: string;
  /** Three or four sentences on what drives the architecture of the period. */
  summary: string;
  /** Short bullets: characteristic forms and ideas. */
  traits: string[];
  materials: string[];
  /** UI accent colour for the era band (sRGB hex). */
  color: number;
  /** Hints for the landscape renderer. */
  env: {
    streets: StreetSurface;
    /** Colour of the line painted down the middle of the streets, if not white. */
    streetLine?: number;
    /** 0 = open farmland, 1 = wildwood. */
    treeCover: number;
    /** Ground colour inside the settlement. */
    ground: number;
    /** Colour of farmland around the settlement. */
    fields: number;
    /** Rough radius of the built-up area in metres, measured from the site's centre. */
    extent: number;
    /**
     * Where the built-up ground lies, for a town that is not one round patch about the site's centre:
     * each entry is [x, z, radius] in world metres, and the ground is the settlement's inside any of
     * them. `extent` still says how far out the farmland reaches. A fourth number, 0..1, says how much
     * of that ground is trodden or paved rather than grass, for the close-built middle of an old town
     * (without it the grass shows through more and more towards the rim).
     */
    built?: [number, number, number, number?][];
    /** Size of one field in the farmland, [width, length] in metres. Long thin cells read as strips. */
    fieldSize?: [number, number];
    /**
     * The colours of the patchwork of fields, if not the default mix of `fields` with English greens
     * and stubble: each field takes one of them, the first ones most often.
     */
    fieldTones?: number[];
    /**
     * How much of the open land round the settlement is laid out in fields, 0..1 (default 1). Low for
     * people who garden in clearings and do not plough: the land then stays grass and woodland.
     */
    farmed?: number;
    /** How the fields are laid out and what parts one from the next. */
    fieldStyle?: FieldStyle;
    /** Farmland inside a box [x0, z0, x1, z1] that is laid out otherwise than the rest: land enclosed before its neighbours. */
    fieldPart?: { within: [number, number, number, number]; fieldSize?: [number, number]; fieldStyle?: FieldStyle };
    /** Changes to the fields within the era, each from its own year on and in order: open fields laid out, or enclosed. */
    fieldChanges?: ({ from: number } & Pick<Era['env'], 'fieldSize' | 'fieldTones' | 'fieldStyle' | 'fieldPart'>)[];
    /**
     * The ground between the buildings: the plots behind and beside them, trodden yards, verges and
     * the paths to the doors, painted from where the plots and the roads are. See `GroundStyle`.
     */
    groundStyle?: GroundStyle;
  };
}

/** The fields of an era. Their sizes and colours are `fieldSize` and `fieldTones`. */
export interface FieldStyle {
  /** 0 = ruled straight (surveyed land), 1 = the uneven sizes and bowed edges of old land (default 0.5). */
  wander?: number;
  /**
   * What lies on the line between two fields, painted on the ground: a balk of rough grass (the
   * default), a dark hedge bank, a wet ditch, a pale stone wall, or nothing.
   */
  edge?: 'balk' | 'hedge' | 'ditch' | 'wall' | 'none';
  /** Width of that line in metres (default 1.1 for a balk, 2.2 for a hedge, 1.6 for a ditch, 1 for a wall). */
  edgeWidth?: number;
  /** How plainly the lines of the plough or the drill show, 0..1 (default 0.5). */
  furrows?: number;
  /** Width of the headland at the ends of each field, where the plough turns (default 4 m; 0 for none). */
  headland?: number;
}

/** The ground of the settlement in an era. All strengths are 0..1. */
export interface GroundStyle {
  /** How strongly the whole of it shows: 0 leaves the ground its one flat colour (default 1). */
  strength?: number;
  /**
   * What lies behind and beside the houses: trodden earth and scrub, kitchen gardens in beds, lawns
   * with borders, paving, or bare sand and dust. Several are mixed, one to each plot. Chosen from
   * the era's streets if not given.
   */
  plots?: ('yard' | 'kitchen' | 'lawn' | 'rough' | 'paved' | 'dust')[];
  /** How far each plot's ground reaches beyond its building, in metres (default 13). */
  reach?: number;
  /** Trodden earth round the buildings, from the feet of people and animals. */
  wear?: number;
  /** A strip along each road: grass where the street is paved, trampled mud where it is not. */
  verge?: number;
  /** Paths from the front of each building to the nearest road. */
  paths?: number;
  /** How plainly the line between one plot and the next shows (a fence, a hedge, a ditch). */
  bounds?: number;
  /** Colours to use in place of the usual ones. */
  earth?: number;
  lawn?: number;
  path?: number;
}

export interface Influence {
  id: string;
  year: number;
  /** in = an idea arriving; out = an idea exported; home = a home-grown development. */
  dir: 'in' | 'out' | 'home';
  /** Where it came from or went to, e.g. "Île-de-France". */
  place: string;
  /** Region id this could link to once that region exists. */
  region?: string;
  title: string;
  text: string;
  /** Where on the globe the idea came from or went to: [latitude, longitude]. */
  at?: [number, number];
}

/** Where a lineage stands in the town. Local +Z (the building's front) is rotated by rotY. */
export interface Plot {
  id: string;
  lineage: string;
  x: number;
  z: number;
  rotY: number;
  seed: number;
  /** The plot is empty before this year (used for suburbs that appear late). */
  since?: number;
  /**
   * The plot is cleared for good in this year: whatever stands on it is pulled down and nothing is
   * built there again (a gate of a town wall that is demolished and not replaced on that spot).
   */
  until?: number;
  /**
   * How far this plot lags behind the fashion, 0..1: it adopts each new stage this fraction of the
   * way through the years that type was being built, so neighbours do not all rebuild in the same year.
   */
  lag?: number;
  /**
   * Years after the end of a type that is renewed when its time is up (`end.fate` 'renew') at which this plot is renewed
   * (default 0, all plots in the one year). It spreads the rebuilding of a street over a generation.
   */
  late?: number;
  /**
   * Building id at which this plot stops rebuilding: the survivor that still stands in the modern town.
   * Only durable types (stages with no `end`) can be kept.
   */
  keep?: string;
  /** Building ids this plot never has: it goes straight from the stage before to the stage after. */
  skip?: string[];
  /**
   * A disaster that struck this plot and not its neighbours (shellfire, a bomb, a great fire):
   * whatever stood here in that year is left a ruin until the plot is next rebuilt. A plot that is
   * struck goes on to the later stages of its lineage; give it `keep` only for a building put up
   * after the disaster.
   *
   * Two things can happen to the ruin before the lineage's next stage comes, if a year is given for
   * them: the same building is put up again as it was (`rebuilt`), or the ruin is carted away and
   * the plot lies open until then (`cleared`). The earlier of the two counts; a year that is not
   * after the disaster and before the next stage is ignored. What was `rebuilt` can be struck
   * once more (`again`), and is then a ruin until the next stage.
   */
  struck?: { year: number; note: string; rebuilt?: number; cleared?: number; again?: { year: number; note: string } };
  /**
   * How many years a ruin stands on this plot before it is carted away, if nothing is built there
   * sooner: for mud brick in a town that is lived in, where a ruin is dug for its earth and does
   * not stand for a thousand years as one of stone in the desert does. The plot then lies open
   * until its next stage.
   */
  ruinFor?: number;
  /** The plot shown first when the lineage is referred to. */
  hero?: boolean;
}

/** A street or country road. It follows the ground; where it meets the river a bridge plot takes over. */
export interface Road {
  id: string;
  /** Polyline of [x, z] points. */
  pts: [number, number][];
  /**
   * main = a through street; lane = a side street; highway = four lanes with a divider down the
   * middle; path = a footpath, towpath or farm track, which is never kerbed or flagged: bare earth
   * until roads are tarred, then a narrow strip of that.
   */
  kind: 'main' | 'lane' | 'highway' | 'path';
  /** Width of its carriageway in metres, in place of the one its kind has in each age. */
  width?: number;
  /**
   * false: a street that never has a raised pavement. Where the main streets have a line down the middle it has a
   * white line along each side instead, to keep a strip for walkers.
   */
  pavement?: false;
  /** Laid out in this year (omit for roads as old as the town). */
  since?: number;
  /** Built over or closed in this year. */
  until?: number;
}

export type TreeKind = 'round' | 'conifer' | 'poplar' | 'bush' | 'cypress' | 'pine' | 'olive' | 'palm' | 'acacia';

/**
 * Something in the landscape that is not a plot building: a standing stone, a viaduct, street lamps,
 * parked cars. `build` works in world metres; `ground(x, z)` gives the height of the land there.
 */
export interface SiteProp {
  id: string;
  since?: number;
  until?: number;
  /**
   * Set when a walker must not pass through it (a town wall, say). The prop then declares its solid
   * parts with `b.collider(...)`, in world metres and outside any `b.group`.
   */
  solid?: boolean;
  build(b: Builder, ground: (x: number, z: number) => number): void;
}

/** A river of one width whose centre line is a function of x: it can swing, but never turn back. */
export interface StraightRiver {
  /** z of the centre line at a given x. */
  z(x: number): number;
  /** Half the width of the channel. */
  half: number;
  path?: undefined;
}

/**
 * A river that really winds: its centre line is a path that may double back on itself, with its own
 * width at every point. Brooks run down into it, islands part it, and its banks are low and gravelly
 * inside a bend and steep outside. `riverField(river)` answers questions about it (how far is the
 * water, where is a place beside it); `riverPath` makes points from a function of x.
 */
export interface WindingRiver {
  /**
   * The centre line, in the direction the water flows: [x, z, half the width of the water]. It is
   * smoothed through the points and runs on straight beyond both ends. Points about half a bend
   * apart are enough; make them closer where the line must be exact (at a bridge).
   */
  path: [number, number, number][];
  /** Depth of the bed below the banks (default 2.4; the water stands 1.2 below them). */
  depth?: number;
  /** Brooks, side channels and cut-off bends. */
  streams?: RiverStream[];
  /** How coarsely the ground and the water along it are cut into triangles: 1 (the default) puts points about 2 m apart in the town. */
  grain?: number;
  /** Islands and bars. Widen the river at them, or its arms will be too narrow. */
  islands?: RiverIsland[];
  /** Places where the water drops: everything upstream stands higher by `drop` (default 0.5 m; the banks are at 0). `weir` in the kit builds one. */
  weirs?: { at: [number, number]; drop?: number }[];
  /** Stretches with a straight built edge. The bank is steep there in every year; the wall itself stands from `since`. */
  quays?: RiverQuay[];
  banks?: {
    /** How far the low bank inside a bend spreads, 0..2 (default 1; 0 for the even banks of a canal). */
    slip?: number;
    /** Metres of bare mud between the water and the grass: an estuary, or a river low in the dry season. */
    mud?: number;
    /** Colours: the bars inside bends, the cut earth outside them, the bed, mud, and deep and shallow water. */
    bar?: number;
    earth?: number;
    bed?: number;
    mudTone?: number;
    deep?: number;
    shallow?: number;
  };
}

export interface RiverStream {
  /**
   * The centre line from where it rises to where it joins: [x, z, half width]. An end that lies in
   * the river (or an earlier stream) takes its level from it, so a side channel has both ends there.
   * In the hills a brook runs down a small valley of its own.
   */
  path: [number, number, number][];
  /** Depth of its bed below its banks (default 1.1). */
  depth?: number;
  /** How far its water stands below its banks (default 0.4 to 1.2, by width). */
  fall?: number;
  /** Standing water, all at one level: an oxbow cut off from the river, a fish pond. */
  still?: boolean;
}

export interface RiverIsland {
  at: [number, number];
  length: number;
  width: number;
  /** An eyot is an island of earth as high as the banks nearly; a bar is gravel or sand just above the water (default eyot). */
  kind?: 'eyot' | 'bar';
  /** Angle of its length from +x towards +z; along the stream if not given. */
  turn?: number;
}

export interface RiverQuay {
  /** Its two ends: the nearest points of the bank are taken. */
  from: [number, number];
  to: [number, number];
  /** Which bank, looking downstream. */
  side: 'left' | 'right';
  since?: number;
  until?: number;
  /** stone = squared masonry with a coping, rubble = rough stone, timber = piles and planks, concrete, brick. */
  style?: 'stone' | 'rubble' | 'timber' | 'concrete' | 'brick';
  /** Width of the paved strip behind the edge (default 3). */
  width?: number;
  /** The stream it stands on, by its place in `streams` (the river itself if not given). */
  stream?: number;
}

/**
 * The ground the town stands on. World axes: +x east, +z south, y up; the main square is near the
 * origin and the river, if there is one, flows roughly along x.
 */
export interface Site {
  /** Middle of the area the camera may roam, and its radius in metres. */
  centre: [number, number];
  radius: number;
  river?: StraightRiver | WindingRiver;
  /**
   * Open water beyond the river: a lake or the sea. A sheet of water at river level (-1.2 m) is
   * laid over this rectangle, and it shows wherever the relief falls below that level inside it:
   * the shore is the relief's to draw. The river runs into it without banks; no trees grow in it.
   */
  lake?: { x0: number; z0: number; x1: number; z1: number };
  /** Height of the natural ground in metres, before the river channel is cut into it. */
  relief(x: number, z: number): number;
  /**
   * How fertile the ground is at a point, 0..1 (1 everywhere if not given). Where it is 0 nothing is
   * farmed in any era and the open ground is `barren` instead of grass: the desert beside the Nile.
   * `year` is the middle of the era being painted (not given when a question is about all ages), for
   * land that is taken out of the plough, such as the ground inside a motorway junction.
   */
  fertile?(x: number, z: number, year?: number): number;
  /** The floor of woods the site plants itself: its color, and how much of it shows at a point (0..1) in the middle of an era. Nothing is farmed there. */
  woodFloor?: { color: number; at(x: number, z: number, year: number): number };
  /** The colours of barren ground: sand, the gravel that lies on it in patches, and the rock of high ground. */
  barren?: [number, number, number];
  roads: Road[];
  /**
   * How the streets are finished, where a country's differ. `dash` is the centre line of a main street at a place,
   * the painted length and the gap after it in metres (by default 3 and 6 on each straight piece); the
   * pattern then runs on through the bends and stops at squares and other main streets. `clip` keeps the pavements of one
   * street out of the carriageway of the next where they meet. `surface` gives a street (by its id) or a square (`square-`
   * and its place in the list) a surface of its own in a year, such as the paved market of a town whose lanes are still
   * earth; nothing means the age's own. `earth` is the colour of tracks, paths and streets of trodden earth, where the soil
   * is not brown, and `stone` that of macadam roads where the stone is not grey.
   */
  streets?: { earth?: number; stone?: number; dash?: (x: number, z: number) => [number, number]; clip?: boolean; surface?: (id: string, year: number) => StreetSurface | undefined };
  /** Open paved spaces, as rectangles. */
  squares: { x0: number; x1: number; z0: number; z1: number; since?: number }[];
  /** The colour of open grassland, where it is not the green of a wet country (the usual): straw and scrub. */
  grass?: number;
  /** The woodland mix, most common first. `share` values are relative. */
  trees: { kind: TreeKind; share: number }[];
  /**
   * The area with earthworks (town ditches and the like): the ground is meshed finely enough there
   * to be dug into shape. Without it only the middle of the town is fine.
   */
  detail?: {
    x0: number;
    z0: number;
    x1: number;
    z1: number;
    /** How much wider each cell of the land is than the last, away from this area (default 1.05). More makes the far land coarser and lighter to draw: level country can take 1.09. */
    grow?: number;
  };
  /**
   * Smaller areas with earthworks that lie outside `detail` (a castle on its hill, a moated house in
   * the plain): each gets a fine patch of ground of its own, let into the coarser land round it.
   * `step` is the size of the patch's cells in metres (1.5 if not given): a large patch whose digs
   * all have straight edges square to the axes can afford a coarser one. Two numbers are the sizes along x
   * and z: a canal that runs along z needs no fine steps that way. With `weld`, level ground that
   * nothing is dug in is drawn in blocks of 6 by 6 cells (a third of the triangles).
   */
  detailPatches?: {
    x0: number;
    z0: number;
    x1: number;
    z1: number;
    step?: number | [number, number];
    weld?: boolean;
    /** Keep the cells fine only where x (and z) lies in one of these ranges, and `coarse` metres wide between them (default 14): for moats and ditches square to the axes with level ground between. */
    fine?: { x: [number, number][]; z: [number, number][]; coarse?: number };
  }[];
  /**
   * Length in metres of the pieces a road is laid in where the ground is level (12 suits a plain). Without it every road
   * is laid in short pieces wherever anything in the town is dug.
   */
  roadStep?: number;
  /** Places trees never grow (beyond roads, plots, squares and the river, which are kept clear anyway). */
  clearings?: { x: number; z: number; r: number }[];
  props: SiteProp[];
  /** Ground and fields for every era that does not say itself (`Era.env.groundStyle`, `Era.env.fieldStyle`). */
  groundStyle?: GroundStyle;
  fieldStyle?: FieldStyle;
  /** Wind turbines: each [x, z]. They are the one thing in the landscape that moves. */
  turbines?: { since: number; at: [number, number][] };
  /** Where the camera starts: the point it looks at, its distance, and its angles. */
  view?: { target: [number, number, number]; distance: number; azimuth: number; polar: number };
}

export interface Region {
  id: string;
  name: string;
  /** Where the town stands, for the world map: [latitude, longitude]. */
  location: [number, number];
  /** e.g. "A market town on a river". */
  subtitle: string;
  /** The welcome shown when the region is first opened: a headline and two or three sentences. */
  intro: { title: string; text: string };
  start: number;
  end: number;
  eras: Era[];
  influences: Influence[];
  lineages: Lineage[];
  plots: Plot[];
  site: Site;
}
