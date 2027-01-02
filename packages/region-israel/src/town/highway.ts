import { P, ROADS, SIGNS, mix, roadworks, type RoadPlan, type RoadStyle, type SiteProp } from '@ah/kit';
import { X, Z, relief as land, type P2 } from './plan';
import { Bag } from './small';

/*
 * The motorway and its junction, outside the plot that draws the bridge over the wadi.
 *
 * 1978  the new section between the coast and the hills opens: two lanes each way, with room on the hard shoulders for
 *       a third, and no crossing on the level. It passes over the old road from the coast, comes down to the plain and
 *       goes over the road to the estates and the villages at a diamond junction, the kind of the first junctions of
 *       that road (Latrun, Ben Shemen before 1999). Stop signs at the ends of the slip roads.
 * 1991  traffic lights there, and sodium lamps (both years are guesses).
 * 2015  three lanes each way, as on the bridge, white lamps, sound walls towards the houses.
 *
 * Signs are white on blue on a motorway. The outer edge of the road is yellow, every other line is white.
 */
type Age = 1978 | 1991 | 2015;
const E = 1080;
export const LINK_Z = 530;
/** Where the street of the engine ends and the country road through the junction begins. */
export const LINK_X = 290;
const LINK: P2[] = [[LINK_X, LINK_Z], [X.motorway, LINK_Z], [497, LINK_Z], [495, 610], [480, 700], [466, 790], [462, 930], [462, E]];
/** Where the farm track east of the town passes beneath, in the world. */
const FARM_Z = 236.4;
const DUST = mix(P.rendzinaSoil, P.bathaScrub, 0.5);
const TAR = mix(P.asphalt, P.concreteDark, 0.15);
const YELLOW = 0xe2b23a;
/** Half the width of the paving is 14.6 m in both, like that of the bridge. */
const two: RoadStyle = { ...ROADS.motorway, surface: TAR, lanes: 2, lane: 3.6, strip: 1.6, shoulder: 5.2, median: 1.2, medianKind: 'steel', outerLine: YELLOW, dash: [3, 9], depth: 1.1, grade: 0.035, verge: 1, lift: 0.25, slope: 1.25 };
const three: RoadStyle = { ...two, lanes: 3, strip: 1, shoulder: 2.2 };
const country: RoadStyle = { ...ROADS.country, surface: TAR, lane: 3.6, shoulder: 1.2, edgeLines: true, outerLine: YELLOW, dash: [3, 9], lift: 0.16 };

const plan = (age: Age): RoadPlan =>
  roadworks({ side: 'right', age: age === 1978 ? '1970s' : 'modern', grass: DUST, signs: SIGNS.blue, seed: 31 }, (w) => {
    const style = age === 2015 ? three : two;
    const jaffa = w.keep([[X.motorway - 60, Z.jaffa], [X.motorway + 60, Z.jaffa]], 5.6, { y: 0.07, clear: 4.7 });
    // (the farm track goes under it)
    const farm = w.keep([[X.motorway - 60, FARM_Z], [X.motorway + 60, FARM_Z]], 2.4, { y: 0.05, clear: 3.9 });
    const link = w.road(LINK, { id: 'link', style: country, radius: [300, 30, 200, 300, 400, 400], join: 'start' });
    const south = w.road([[X.motorway, -270], [X.motorway, 300], [X.motorway, 760], [X.motorway - 30, E]], { id: 'south', style, radius: 1200, over: [jaffa, farm, link], hold: [[X.motorway, -265, 5.9]] });
    const north = w.road([[X.motorway, -330], [X.motorway, -700], [X.motorway + 40, -E]], { id: 'north', style, radius: 1200, hold: [[X.motorway, -335, 5.9]] });
    w.diamond(south, link, { at: 46, control: age === 1978 ? 'stop' : 'signals' });
    w.gantry(south, [X.motorway, 180], 1, { exit: true });
    w.gantry(south, [X.motorway, 880], -1, { exit: true });
    w.verge(north, [X.motorway, -520], 1);
    w.verge(south, [X.motorway, 20], -1);
    for (const r of [south, north]) w.markers(r, { every: 100 });
    if (age === 2015) for (const [side, a, c] of [[1, -140, 60], [1, 240, 330]] as const) w.soundWall(south, side, a + 270, c + 270, { color: mix(P.stoneCladding, P.rendzinaSoil, 0.3) });
  });

const AGES: [Age, number, number | undefined][] = [[1978, 1978, 1991], [1991, 1991, 2015], [2015, 2015, undefined]];
const plans = new Map(AGES.map(([a]) => [a, plan(a)]));
/** The land with the beds of these roads levelled into it. */
export const relief = plans.get(2015)!.level(land, 16);
export const roadProblems = (): string[] => AGES.flatMap(([a]) => plans.get(a)!.problems(relief).map((t) => `${a}: ${t}`));
/** Circles along them, for what must keep clear. */
export const roadLand = plans.get(2015)!.clearings(relief, 3);

/** The land between the slip roads belongs to the road: stones, dry grass and oleander, no fields. */
const infield: SiteProp = {
  id: 'motorway-infield',
  since: 1978,
  build(b) {
    const T = new Bag();
    const slips = plans.get(2015)!.on(relief).ways.filter((q) => /slip/.test(q.id)).flatMap((q) => Array.from({ length: 80 }, (_, i) => q.line.at((q.length * i) / 79)));
    /** How far the slip roads reach from the middle at a distance along the motorway. */
    const half = (z: number, side: number) => Math.max(20, ...slips.filter((q) => Math.abs(q.z - z) < 6 && (q.x - X.motorway) * side > 0).map((q) => Math.abs(q.x - X.motorway) + 3));
    for (const [a, c] of [[LINK_Z - 190, LINK_Z - 5], [LINK_Z + 5, LINK_Z + 190]])
      for (let i = 0; i < 20; i++) {
        const [u, v] = [a + ((c - a) * i) / 20, a + ((c - a) * (i + 1)) / 20];
        T.quad([X.motorway - half(v, -1), 0.05, v], [X.motorway + half(v, 1), 0.05, v], [X.motorway + half(u, 1), 0.05, u], [X.motorway - half(u, -1), 0.05, u]);
      }
    T.add(b, DUST);
  },
};

const SODIUM = 0xffa845;
const LED = 0xeef3ff;
const lamps = (age: Age, since: number, until: number | undefined, light: number): SiteProp =>
  plans.get(age)!.extraProp(`lamps-motorway-${since}`, since, until, (w) => {
    for (const q of w.ways) {
      const o = { age: 'modern' as const, light, pole: P.giSheet };
      if (q.id === 'south') {
        w.lamps(q, { ...o, every: 48, where: 'median', from: 20, to: 230 });
        w.lamps(q, { ...o, every: 48, where: 'median', from: 560, to: 1040 });
      }
      if (q.id === 'north') w.lamps(q, { ...o, every: 48, where: 'median', from: 10, to: 110 });
      if (q.id === 'link') w.lamps(q, { ...o, every: 38, where: 'right', from: 10, to: 200 });
    }
  });

export const highwayProps: SiteProp[] = [
  ...AGES.map(([a, from, to]) => plans.get(a)!.prop(`motorway-${from}`, from, to)),
  infield,
  lamps(1991, 1991, 2015, SODIUM),
  lamps(2015, 2015, undefined, LED),
  plans.get(1978)!.trafficProp('cars-motorway-1978', 1978, 1991, { age: '1970s', gap: 130 }),
  plans.get(1991)!.trafficProp('cars-motorway-1991', 1991, 2015, { age: '1990s', gap: 90 }),
  plans.get(2015)!.trafficProp('cars-motorway-2015', 2015, undefined, { age: 'modern', gap: 80 }),
];
