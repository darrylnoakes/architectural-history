import { P, ROADS, mix, roadworks, type RoadPlan, type RoadStyle, type SiteProp, type Way } from '@ah/kit';
import { RIVER, WATER, X, Z, relief } from './plan';
import { railLine, railTop } from './railway';

/*
 * The roads of the motor age, which the streets of roads.ts run into. Traffic keeps to the right.
 *
 * 1945  the agricultural road, the main road up the valley, gets its first asphalt: on the canal's bank through the town, and
 *       on lines of its own beyond both ends of it. West of the town it climbs the railway's bank to a level crossing.
 * 1960  a white middle line.
 * 1968  the desert road to the Red Sea is paved, one lane each way.
 * 1985  the agricultural road has two lanes each way east of the town.
 * 2010  the Red Sea road likewise (the first part of the real one opened that year), from a roundabout at the new town.
 * 2017  a road over the railway joins the two (as at Nag Hammadi, May 2017: 500 m long, 6 m clear).
 * 2021  the Nile axis (as at Qus, opened that year: two lanes each way, 21 m wide, over the river, the railway, the canal and
 *       the agricultural road), with two roundabouts under it, and a toll gate on the desert side.
 *
 * Typical choices, for which no source was found: the years 1945, 1960, 1968 and 1985, the shape of the
 * junctions, where the toll gate stands, all lengths of dashes, and the colours of signs and lamps. Green signs on
 * the desert roads and blue on the others follow a driving guide.
 */
type P2 = [number, number];
const VERGE = mix(mix(P.nileMud, P.desertSand, 0.4), P.berseemGreen, 0.2);
const BLUE = 0x1f4f8f;
const GREEN = 0x1f6b45;

/** One lane each way, without shoulders to speak of. */
const old: RoadStyle = { ...ROADS.country, lane: 3.1, shoulder: 0.3, edgeLines: false, centre: 'none', slope: 1.3, rail: 'none', verge: 1 };
const lined: RoadStyle = { ...old, centre: 'broken', dash: [3, 6] };
const desert: RoadStyle = { ...ROADS.country, lane: 3.4, shoulder: 0.7, edgeLines: false, dash: [3, 6], slope: 1.6, rail: 'none', verge: 1 };
/** The widened agricultural road, with a kerbed strip in the middle. */
const wide: RoadStyle = { ...ROADS.avenue, lane: 3.3, walk: undefined, shoulder: 0.7, strip: 0.3, median: 2, verge: 1.2, lift: 0.2, dash: [3, 6], slope: 1.5 };
const fast: RoadStyle = { ...ROADS.motorway, lane: 3.6, shoulder: 1.6, strip: 0.5, median: 2, medianKind: 'concrete', inner: 0xd9a92e, dash: [3, 9], verge: 1.2, slope: 1.6, pier: 'hammerhead', deck: 'box' };
const over: RoadStyle = { ...ROADS.country, lane: 3.6, shoulder: 0.6, edgeLines: true, dash: [3, 9], slope: 1.5, pier: 'hammerhead', deck: 'box' };

/** Where the agricultural road leaves the town's street on the canal's bank, in the west and in the east. */
const TOWN_W: P2 = [-330, Z.canalRoad];
const TOWN_E: P2 = [X.barrage, Z.canalRoad];
/** Its level crossing on the railway's bank. */
export const WEST_CROSSING: P2 = [X.bridge, -161];
const AGRI_WEST: P2[] = [TOWN_W, [-395, -162.5], WEST_CROSSING, [-520, -162], [-620, -161], [-740, -138], [-960, -92], [-1500, -40]];
const AGRI_A: P2[] = [TOWN_E, [498, -157], [590, -128]];
const AGRI_B: P2[] = [[850, -94], [1000, -74], [1250, -40], [1620, -10]];
/** The two roundabouts under the axis. */
const WEST_RING: P2 = [642, -112];
const EAST_RING: P2 = [758, -106];
/** The desert road: from the barrage's road along the edge of the sand, then past the end of the hill into the wide valley. */
const EDGE: P2 = [X.barrage, Z.edge];
const TOWN_RING: P2 = [636, 186];
const AXIS_RING: P2 = [930, 290];
const DESERT_A: P2[] = [EDGE, [488, 160], [545, 181], TOWN_RING];
const DESERT_B: P2[] = [TOWN_RING, [800, 184], [880, 208], AXIS_RING];
const DESERT_C: P2[] = [AXIS_RING, [1060, 296], [1250, 296], [1750, 306]];
/** The axis: the river is straight for the width of its bridge. */
const AXIS: P2[] = [[800, -1500], [770, -1200], [712, -620], [700, -480], [700, 60], [701, 246], [780, 291], AXIS_RING];
/** The road over the railway, and what becomes of the old desert road when it is open: a street of the new town. */
const OVER: P2[] = [[507, -164], [503, -120], [501, -20], [504, 70], [516, 132], [552, 177], TOWN_RING];
export const BOULEVARD: P2[] = [[636, 312], [636, 250], TOWN_RING];
const TOWN_ROAD: P2[] = [EDGE, [486, 157], [528, 190], [572, 237], [640, 238]];

const near = (x0: number, x1: number) => railLine.filter(([x, z]) => x > x0 && x < x1 && z > 90);

const west = (style: RoadStyle, age: '1950s' | '1970s'): RoadPlan =>
  roadworks({ side: 'right', age, signs: BLUE, grass: VERGE, seed: 11 }, (w) => {
    w.road(AGRI_WEST, { id: 'agri-west', style, radius: 260, join: 'start', hold: [[...WEST_CROSSING, railTop(WEST_CROSSING[1])]], grade: 0.065 });
  });

type Since = 1945 | 1960 | 1968 | 1985 | 2010 | 2017 | 2021;
const east = (since: Since): RoadPlan =>
  roadworks({ side: 'right', age: since < 1960 ? '1950s' : since < 1985 ? '1970s' : since < 2010 ? '1990s' : 'modern', signs: since < 2010 ? BLUE : GREEN, grass: VERGE, seed: 13 }, (w) => {
    const farm = since < 1960 ? old : since < 1985 ? lined : wide;
    const blue = { look: { color: BLUE } } as const;
    let agri: Way;
    let under: Way | undefined;
    let rings: [Way, Way] | undefined;
    if (since < 2021) {
      agri = w.road([...AGRI_A, [700, -108], ...AGRI_B], { id: 'agri', style: farm, radius: 300, join: 'start' });
    } else {
      const o = { radius: 19, style: wide, island: 'garden', crossings: false } as const;
      const a = w.roundabout(...WEST_RING, [[...AGRI_A, WEST_RING]], { ...o, roads: [{ id: 'agri', radius: 200 }] });
      const b = w.roundabout(...EAST_RING, [[...[...AGRI_B].reverse(), EAST_RING], [WEST_RING, EAST_RING]], { ...o, roads: [{ id: 'agri-far', radius: 300 }, { id: 'agri-under', from: a.ring, join: undefined }] });
      [agri, under, rings] = [a.arms[0], b.arms[1], [a.ring, b.ring]];
    }
    if (since >= 1960) w.verge(agri, [556, -142], 1, { w: 2.6, h: 1.5, off: 1.4, ...blue });
    if (since < 1968) return;
    if (since < 2010) {
      const road = w.road([...DESERT_A, ...DESERT_B.slice(1), ...DESERT_C.slice(1)], { id: 'desert', style: desert, radius: 160, join: 'start' });
      w.verge(road, [600, 184], 1, { w: 2.8, h: 1.7, off: 1.4, ...blue });
      return;
    }
    const rail = w.keep(near(440, 1000), 3, { y: 0.65, clear: 6 });
    const way = since < 2017 ? DESERT_A : OVER;
    const town = w.roundabout(...TOWN_RING, [way, BOULEVARD, ...(since < 2021 ? [[...[...DESERT_C].reverse(), ...[...DESERT_B].reverse().slice(1)]] : [])], {
      radius: 26, lanes: 2, style: desert, island: 'garden', crossings: false,
      roads: [since < 2017 ? { id: 'desert' } : { id: 'over', style: over, from: agri, join: undefined, over: [rail], radius: 110, grade: 0.06, viaduct: 4.2, corner: 12 }, { id: 'boulevard', style: wide, join: undefined }, { id: 'desert-far', style: fast, radius: 160, join: undefined }],
    });
    if (since >= 2017) w.road(TOWN_ROAD, { id: 'town-road', style: desert, radius: 60, grade: 0.1, join: 'start', to: town.arms[1] });
    if (since < 2021 || !under || !rings) {
      const road = town.arms[2];
      for (const d of [1, -1] as const) w.gantry(road, [820, 190], d);
      return;
    }
    const stream = w.keep(RIVER.path.filter(([x]) => x > 560 && x < 1000).map(([x, z]): P2 => [x, z]), 58, { y: WATER, clear: 9.5, piers: true });
    const canal = w.keep([[560, Z.canal], [860, Z.canal]], 8, { y: 0.4, clear: 4.5 });
    const sand = w.keep([[650, 185], [700, 184.6], [780, 184]], 9.5, { y: 3.4, clear: 5.2 });
    const south = w.roundabout(...AXIS_RING, [AXIS, DESERT_B, [...DESERT_C].reverse()], {
      radius: 28, lanes: 2, style: fast, island: 'garden', crossings: false,
      roads: [{ id: 'axis', over: [stream, canal, under, rail, sand], radius: [400, 400, 400, 400, 400, 150, 130], viaduct: 4.5, join: undefined, grade: 0.045 }, { id: 'desert-dual', from: town.ring, join: undefined, radius: 160 }, { id: 'desert-far', join: undefined, radius: 400 }],
    });
    const axis = south.arms[0];
    // (the slip roads stand on piers where they pass over the old canal and its dikes)
    for (const q of w.dumbbell(axis, rings, { run: 0.5, length: 150 })) {
      const wet = Array.from({ length: Math.floor(q.length) }, (_, s) => s).filter((s) => Math.abs(q.line.at(s).z - Z.canal) < 17);
      if (wet.length) q.viaducts.push([wet[0], wet[wet.length - 1]]);
    }
    w.tollPlaza(south.arms[2], [1150, 296], { booths: 3 });
    w.gantry(axis, [700, -330], 1, { exit: true });
    w.gantry(axis, [704, 170], -1, { exit: true });
    w.gantry(south.arms[2], [1010, 294], 1);
    w.verge(agri, [596, -124], 1, { w: 3, h: 2, off: 1.2, ...blue });
  });

const westOld = west(old, '1950s');
const westLined = west(lined, '1970s');
const YEARS: Since[] = [1945, 1960, 1968, 1985, 2010, 2017, 2021];
const plans = new Map(YEARS.map((y) => [y, east(y)]));
const until = (y: Since): number | undefined => YEARS[YEARS.indexOf(y) + 1];
/** The ways as they lie today, for the props that keep off them. */
export const waysOf = (y: Since): Way[] => plans.get(y)!.on(relief).ways;
export const westWays = (): Way[] => westLined.on(relief).ways;
export const EAST_YEARS = YEARS;

const AGE = (y: number) => (y < 1965 ? '1950s' : y < 1985 ? '1970s' : y < 2005 ? '1990s' : 'modern') as '1950s' | '1970s' | '1990s' | 'modern';
const cars = (y: Since, from: number, to: number | undefined, gap: number): SiteProp => plans.get(y)!.trafficProp(`highway-cars-${from}`, from, to, { age: AGE(from), gap });
export const highwayProps: SiteProp[] = [
  westOld.prop('highway-west-1945', 1945, 1960),
  westLined.prop('highway-west-1960', 1960),
  ...YEARS.map((y) => plans.get(y)!.prop(`highway-east-${y}`, y, until(y))),
  westOld.trafficProp('highway-cars-west-1945', 1945, 1965, { age: '1950s', gap: 230 }),
  westLined.trafficProp('highway-cars-west-1965', 1965, 1985, { age: '1970s', gap: 150 }),
  westLined.trafficProp('highway-cars-west-1985', 1985, 2005, { age: '1990s', gap: 120 }),
  westLined.trafficProp('highway-cars-west-2005', 2005, undefined, { age: 'modern', gap: 110 }),
  cars(1945, 1945, 1960, 240), cars(1960, 1960, 1968, 200), cars(1968, 1968, 1985, 170), cars(1985, 1985, 2010, 120), cars(2010, 2010, 2017, 110), cars(2017, 2017, 2021, 110), cars(2021, 2021, undefined, 105),
];
/** Lamps of the years: orange sodium, then white LED, which the country changed to between 2014 and about 2022. */
const SODIUM = 0xffa845;
const LED = 0xf3f6ff;
const lamps = (y: Since, from: number, to: number | undefined, light: number): SiteProp =>
  plans.get(y)!.extraProp(`highway-columns-${from}`, from, to, (w) => {
    const o = { age: 'modern', light, pole: P.steel } as const;
    for (const q of w.ways) {
      if (q.id === 'agri') w.lamps(q, { ...o, every: 44, to: Math.min(q.length, 330) });
      if (q.id === 'boulevard' || q.id === 'over') w.lamps(q, { ...o, every: 42, where: q.id === 'over' ? 'right' : 'median' });
      if (q.id === 'desert-dual' || q.id === 'desert-far') w.lamps(q, { ...o, every: 48, where: 'both', from: Math.max(0, q.length - 330) });
      if (q.id === 'axis') w.lamps(q, { ...o, every: 46, where: 'both', from: 980 });
    }
  });
highwayProps.push(lamps(1985, 1985, 2010, SODIUM), lamps(2010, 2010, 2017, SODIUM), lamps(2017, 2017, 2021, SODIUM), lamps(2021, 2021, undefined, LED));
export const highwayProblems = (): string[] => [
  ...westLined.problems(relief).map((p) => `west: ${p}`),
  ...YEARS.flatMap((y) => plans.get(y)!.problems(relief).map((p) => `${y}: ${p}`)),
];
