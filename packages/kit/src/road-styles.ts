import { P, mix, tint } from './palette';

/** Cross-sections of roads by country and age, and the colours they are made of. */

/** The colour of the engine's tarred streets, so that a road of the kit runs on into one without a seam. */
export const TAR = 0x4c4e52;
/** The colour of the lines the engine paints. */
export const PAINT = 0xe9e6da;
export const YELLOW = 0xd9a92e;
/** Worn concrete paving of the first motorways. */
export const SLAB = 0xa3a199;
export const CONCRETE = P.concrete;
export const SHADE = tint(P.concrete, -0.08);

export type MedianKind = 'grass' | 'planted' | 'steel' | 'concrete' | 'paint' | 'kerb' | 'none';
export type RailKind = 'steel' | 'timber' | 'concrete' | 'none';

export interface RoadStyle {
  /** dual = a carriageway each way with a median; single = one carriageway for both; oneway = a slip road or a ring. */
  way: 'dual' | 'single' | 'oneway';
  /** Lanes each way of a dual road; all the lanes of the others. */
  lanes: number;
  /** Width of a lane, 3.65 m on a motorway. */
  lane: number;
  /** Hard shoulder on the outer side of the lanes (0 for none). */
  shoulder: number;
  /** Paved strip on the inner side: beside the median, or to the left of a slip road. */
  strip: number;
  /** Width of the median between the two paved edges. */
  median: number;
  medianKind: MedianKind;
  /** Metres between the shrubs of a planted median. Default 9. */
  planting?: number;
  /** Metres between the posts of a steel or timber guard rail. Default 6. */
  posts?: number;
  surface: number;
  /** Colour of the hard shoulder, if not that of the lanes. */
  hard?: number;
  line: number;
  /** Colour of the line beside the median (yellow in the United States). */
  inner?: number;
  /** Colour of the line beside the hard shoulder, if not `line` (yellow in Israel). */
  outerLine?: number;
  /** Painted length and gap of the lines between lanes. */
  dash: [number, number];
  /** Middle line of a single road. */
  centre?: 'broken' | 'double' | 'none';
  /** Colour of that middle line, if not `line` (yellow in the United States since the early 1970s). */
  middle?: number;
  edgeLines: boolean;
  /** Painted length and gap of the outer edge lines, and within 150 m of a slip road; unbroken if not given. */
  edgeDash?: { run: [number, number]; near: [number, number] };
  /** Joints across concrete paving. */
  joints?: boolean;
  /** Grass beside the paving before the bank falls away. */
  verge: number;
  /** A raised footway beside the paving, this wide. */
  walk?: number;
  /** bank = earth slopes; wall = upright walls with a breast wall on top. */
  sides: 'bank' | 'wall';
  /** Run of a bank for each metre it falls. */
  slope: number;
  /** Guard rail where the road stands high. */
  rail: RailKind;
  parapet: 'concrete' | 'steel' | 'stone';
  deck: 'girder' | 'box' | 'slab';
  /** Colour of the girders. */
  girder: number;
  /** Depth of a bridge from the road's surface to its underside. */
  depth: number;
  pier: 'hammerhead' | 'columns' | 'wall';
  /** wall = an upright abutment with wing walls; spill = an earth slope under the end span. */
  abutment: 'wall' | 'spill';
  /** Steepest climb, as a fraction. */
  grade: number;
  /** Height of the surface over the ground. */
  lift: number;
}

const base: RoadStyle = {
  way: 'dual', lanes: 2, lane: 3.65, shoulder: 3, strip: 0.9, median: 4, medianKind: 'steel', surface: TAR, line: PAINT, dash: [3, 6],
  edgeLines: true, verge: 1.5, sides: 'bank', slope: 1.7, rail: 'steel', parapet: 'concrete', deck: 'girder', girder: CONCRETE, depth: 1.45,
  pier: 'columns', abutment: 'wall', grade: 0.045, lift: 0.35,
};
const style = (o: Partial<RoadStyle>, from: RoadStyle = base): RoadStyle => ({ ...from, ...o });
const GREEN_STEEL = mix(0x4f6f5a, P.steel, 0.35);

const single = style({ way: 'single', lanes: 2, lane: 3.5, shoulder: 0.6, strip: 0, median: 0, medianKind: 'none', centre: 'broken', grade: 0.055, lift: 0.2, depth: 1.25, verge: 1.2 });
const slip = style({ way: 'oneway', lanes: 1, lane: 4, shoulder: 2.2, strip: 1.1, median: 0, medianKind: 'none', grade: 0.065, verge: 1.2, depth: 1.4, deck: 'box', pier: 'hammerhead' });

/**
 * Ready-made cross-sections. Take one and change what differs: `{ ...ROADS.motorway, lanes: 3 }`.
 *
 * - `motorway`: two lanes and a hard shoulder each way, steel barrier: Europe since about 1965
 * - `motorwayUK`: three lanes each way, from 1959
 * - `dual1935`: a British dual carriageway of the thirties: concrete, planted median, no shoulders
 * - `parkway`: an American parkway of 1935 to 1955: narrow, a broad planted median, stone parapets
 * - `expressway`: the American expressway of 1950 to 1965: concrete paving, grass median, steel girders on columns
 * - `interstate`: two lanes each way, wide grass median, yellow inner lines, earth slopes under the bridges
 * - `freeway`: an interstate through a town: three lanes each way and a concrete barrier
 * - `autostrada`: the Italian motorway of 1960, without full shoulders
 * - `expresswayJP`, `highwayIN`: the narrower sections of Japan and of India's national highways
 * - `elevated`: an urban expressway on piers, with breast walls and no shoulders
 * - `flyover`: the carriageways that climb over a city crossing, between upright walls
 * - `avenue`: a dual city street with kerbs; `street` and `country`: two lanes (`countryOld`: with stone bridges and timber rails, before 1950); `street4`: four lanes, no median
 * - `slip`, `slip2`: slip roads of one and two lanes; `ring`: the carriageway of a roundabout
 */
export const ROADS = {
  motorway: base,
  motorwayUK: style({ lanes: 3, dash: [2, 7] }),
  dual1935: style({ lanes: 2, lane: 3.05, shoulder: 0.3, strip: 0.3, median: 4.6, medianKind: 'planted', surface: SLAB, edgeLines: false, joints: true, dash: [1.8, 4.5], rail: 'none', deck: 'girder', parapet: 'stone', lift: 0.2, pier: 'wall' }),
  parkway: style({ lanes: 2, lane: 3.35, shoulder: 0.6, strip: 0.3, median: 8, medianKind: 'planted', surface: SLAB, joints: true, edgeLines: false, rail: 'timber', parapet: 'stone', pier: 'wall', dash: [4.5, 7.5], lift: 0.25 }),
  expressway: style({ lanes: 2, shoulder: 2.6, strip: 0.6, median: 6, medianKind: 'grass', surface: SLAB, hard: mix(TAR, P.gravel, 0.3), joints: true, edgeLines: false, girder: GREEN_STEEL, parapet: 'steel', dash: [4.5, 7.5], grade: 0.05 }),
  interstate: style({ lanes: 2, shoulder: 3, strip: 1.2, median: 11, medianKind: 'grass', inner: YELLOW, abutment: 'spill', dash: [3, 9] }),
  freeway: style({ lanes: 3, shoulder: 3, strip: 1.5, median: 0.7, medianKind: 'concrete', inner: YELLOW, dash: [3, 9] }),
  autostrada: style({ lanes: 2, lane: 3.75, shoulder: 1.2, strip: 0.4, median: 3, medianKind: 'planted', dash: [4, 7] }),
  expresswayJP: style({ lanes: 2, lane: 3.6, shoulder: 2.5, strip: 0.75, median: 3, dash: [6, 9], pier: 'hammerhead', deck: 'box' }),
  highwayIN: style({ lanes: 2, lane: 3.5, shoulder: 1.5, strip: 0.5, median: 4, medianKind: 'planted', hard: mix(TAR, P.soil, 0.3), dash: [3, 6], lift: 0.5 }),
  elevated: style({ lanes: 2, lane: 3.5, shoulder: 0.9, strip: 0.5, median: 0.7, medianKind: 'concrete', sides: 'wall', verge: 0, deck: 'box', pier: 'hammerhead', depth: 2, rail: 'none' }),
  flyover: style({ lanes: 2, lane: 3.5, shoulder: 0.25, strip: 0.25, median: 0.6, medianKind: 'concrete', sides: 'wall', verge: 0, deck: 'box', pier: 'hammerhead', depth: 1.9, rail: 'none', lift: 0.07 }),
  avenue: style({ lanes: 2, lane: 3.4, shoulder: 0, strip: 0.2, median: 4.2, medianKind: 'kerb', edgeLines: false, walk: 2.4, verge: 0, lift: 0.07, dash: [3, 6], rail: 'none', depth: 1.2 }),
  street4: style({ way: 'single', lanes: 4, lane: 3.4, shoulder: 0, strip: 0, median: 0, medianKind: 'none', centre: 'double', edgeLines: false, walk: 2.2, verge: 0, lift: 0.07, rail: 'none', depth: 1.2 }),
  street: style({ shoulder: 0, edgeLines: false, walk: 1.7, verge: 0, lift: 0.07, rail: 'none' }, single),
  country: single,
  countryOld: style({ rail: 'timber', parapet: 'stone', deck: 'slab', pier: 'wall', shoulder: 0.4, lane: 3.1, edgeLines: false, depth: 1.3 }, single),
  slip,
  slip2: style({ lanes: 2, lane: 3.65 }, slip),
  ring: style({ way: 'oneway', lanes: 2, lane: 4.2, shoulder: 0.6, strip: 0.6, median: 0, medianKind: 'none', dash: [1.5, 2.5], depth: 1.4, deck: 'box', lift: 0.2 }),
} satisfies Record<string, RoadStyle>;
export type RoadStyleName = keyof typeof ROADS;
