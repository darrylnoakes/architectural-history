import { P, ROADS, SIGNS, mix, roadworks, type RoadPlan, type RoadStyle, type SiteProp } from '@ah/kit';
import { Bag } from '../lineages/gate/shared';
import { STATION, TOLL, X, Z, type P2 } from './plan';

/*
 * The fast roads: the by-pass north of the railway, the bridge over the lines, and the expressway on the south bank.
 *
 * 1958  the through traffic leaves the town's main road for a by-pass (the district gazetteer describes it as open in
 *       1961: one narrow carriageway with earth on both sides, where the trucks make way for one another).
 * 1972  it is two lanes wide, with a white broken line.
 * 2000  four lanes with a planted median (the works between Delhi and Agra ran from 1992 to April 2000), traffic lights
 *       at the estate road, and yellow middle lines on two-way roads, by the code of practice of 1997. In the same year
 *       the road over the railway: two lanes on piers, from the old main road round to the estate road, at 1 in 20.
 * 2012  the expressway, opened that August: three lanes each way of concrete between fences, tolls, no crossing on the
 *       level. It passes over the branch line, the roads to the villages and has one junction here, a trumpet.
 * 2016  six lanes on the by-pass, with a service road on each side for the tractors, scooters and shops. It is carried
 *       over the estate road and the tank lane between upright walls (the contract is of 2012; the year is a guess).
 *
 * The lamps are pieces of their own, for they change while the road stays.
 */
type Age = 1958 | 1972 | 2000 | 2016;

const E = 1060;
export const BYPASS: P2[] = [[-E, -566], [-560, -602], [-362, -613], [-80, -606], [60, -605], [250, -603], [X.bridge, -608], [500, -638], [610, -670], [E, -752]];
const DUST = mix(P.earth, P.grassDry, 0.45);
const WORN = mix(0x565250, P.soil, 0.25);
const ONE_LANE: RoadStyle = { ...ROADS.countryOld, lane: 2.1, shoulder: 0, centre: 'none', edgeLines: false, verge: 2.4, surface: WORN, lift: 0.16, rail: 'none' };
const TWO_LANE: RoadStyle = { ...ROADS.country, lane: 3.5, shoulder: 0, edgeLines: false, verge: 2.4, lift: 0.18, dash: [3, 4.5], rail: 'none' };
const FOUR: RoadStyle = { ...ROADS.highwayIN, lane: 3.5, shoulder: 1.5, median: 4, verge: 1.6, lift: 0.3, dash: [1.5, 3], rail: 'none' };
const SIX: RoadStyle = { ...ROADS.highwayIN, planting: 14, lanes: 3, shoulder: 1.5, median: 3, verge: 0, lift: 0.3, dash: [3, 6], sides: 'wall', rail: 'none', deck: 'box', depth: 1.3, girder: P.concrete };
const SERVICE: RoadStyle = { ...ROADS.slip, lane: 5.5, shoulder: 0, strip: 0, edgeLines: false, verge: 0.6, lift: 0.14, rail: 'none' };
/** From the middle of the six lanes to the middle of a service road. */
const BESIDE = 19.6;
const STREET: RoadStyle = { ...ROADS.street, middle: 0xe2b23a, dash: [3, 4.5] };
const LINKED: RoadStyle = { ...ROADS.elevated, way: 'single', lanes: 2, lane: 3.5, shoulder: 0.5, strip: 0, median: 0, medianKind: 'none', centre: 'double', middle: 0xe2b23a, edgeLines: true, depth: 1, lift: 0.07, grade: 0.05, pier: 'hammerhead' };
const CONCRETE: RoadStyle = { ...ROADS.expressway, posts: 12, lanes: 3, lane: 3.75, shoulder: 3, strip: 0.75, median: 6, medianKind: 'grass', edgeLines: true, joints: false, dash: [3, 6], grade: 0.03, hard: undefined, lift: 0.5, girder: P.concrete, deck: 'box', parapet: 'concrete' };

const base = { side: 'left' as const, grass: DUST };
/** The by-pass at each of its four widths. */
function bypass(age: Age): RoadPlan {
  return roadworks({ ...base, age: age < 1970 ? '1950s' : age < 1990 ? '1970s' : 'modern', signs: age < 2000 ? SIGNS.white : SIGNS.green, seed: 31 }, (w) => {
    if (age < 2000) {
      const r = w.road(BYPASS, { id: 'bypass', style: age === 1958 ? ONE_LANE : TWO_LANE, radius: 500 });
      for (const [x, z, d] of [[420, -622, -1], [330, -600, 1], [-410, -606, 1], [-310, -616, -1]] as const) w.verge(r, [x, z], d, { w: 2, h: 1, look: { color: SIGNS.white } });
      w.markers(r, { every: 200 });
      return;
    }
    if (age === 2000) {
      const r = w.road(BYPASS, { id: 'bypass', style: FOUR, radius: 500 });
      const cross = w.road([[X.bridge, -574], [X.bridge, -646]], { id: 'estate', style: STREET, level: [r], join: 'both' });
      w.crossroads(r, cross, { corner: 10, control: 'signals' });
      for (const [x, z, d] of [[250, -597, 1], [520, -652, -1]] as const) w.gantry(r, [x, z], d, { arm: true });
      for (const [x, z, d] of [[-460, -603, 1], [-250, -617, -1]] as const) w.verge(r, [x, z], d, { w: 3, h: 1.8 });
      w.markers(r, { every: 200 });
      return;
    }
    const under = [X.tankLane, X.bridge].map((x) => w.keep([[x, -560], [x, -660]], 4.6, { y: 0.06, clear: 5 }));
    const r = w.road(BYPASS, { id: 'bypass', style: SIX, radius: 500, over: under, grade: 0.03 });
    for (const s of [1, -1] as const) {
      const from = r.line.beside(-640, -598).s;
      const to = r.line.beside(640, -676).s;
      const at = (t: number, off: number): P2 => {
        const q = r.line.at(t);
        return [q.x - q.tz * off * s, q.z + q.tx * off * s];
      };
      const pts: P2[] = [at(from - 70, 17.8)];
      for (let t = from; t <= to; t += (to - from) / 36) pts.push(at(t, BESIDE));
      pts.push(at(to + 70, 17.8));
      w.road(s > 0 ? pts : pts.reverse(), { id: `service-${s > 0 ? 'south' : 'north'}`, style: SERVICE, radius: 400 });
    }
    for (const [x, z, d] of [[180, -600, 1], [590, -670, -1], [-560, -598, 1], [-170, -612, -1]] as const) w.gantry(r, [x, z], d, { exit: true });
    w.markers(r, { every: 200 });
  });
}

/** The road over the railway lines. The gates at the estate road are shut for good when it opens. */
export const OVER: P2[] = [[158, Z.highway], [160, -424], [236, -484], [330, -552], [X.bridge, -566]];
export const overbridge: RoadPlan = roadworks({ ...base, age: 'modern', signs: SIGNS.green, seed: 32 }, (w) => {
  const branch = w.keep([[172, STATION.z - 6], [190, STATION.z - 1.4], [204, STATION.z + 7], [212, STATION.z + 19], [X.rail, STATION.z + 34]], 2.6, { y: 0.43, clear: 5.1, radius: 1 });
  const main = w.keep([[150, STATION.z - 8.3], [340, STATION.z - 8.3]], 6, { y: 0.43, clear: 6.3 });
  w.road(OVER, { id: 'overbridge', style: LINKED, radius: [70, 70, 200], over: [branch, main], viaduct: 3.4, join: 'both' });
});

/** The expressway: in from the west, a trumpet for the town, its toll station, then high over everything to the river at x 660. */
export const JUNCTION: P2[] = [[X.bank, 262], [-300, 262], [-450, 198], [-612, 142], [-618, 400], [-622, 570]];
export const EXPRESS_WEST: P2[] = [[-E - 200, 440], [-800, 420], [-460, 408], [-290, 330], [TOLL - 21.8, Z.express]];
export const EXPRESS_EAST: P2[] = [[TOLL + 21.8, Z.express], [120, 332], [X.bridge, 346], [560, 338], [650, 240], [X.express, 110], [X.express, 30]];
export const EXPRESS_NORTH: P2[] = [[X.express, -30], [X.express, -96], [690, -190], [E, -300]];
export const expressway: RoadPlan = roadworks({ ...base, age: 'modern', signs: SIGNS.blue, seed: 33 }, (w) => {
  const west = w.road(EXPRESS_WEST, { id: 'west', style: CONCRETE, radius: [3000, 3000, 420, 300, 400], join: 'end' });
  const stem: RoadStyle = { ...ROADS.avenue, posts: 12, lanes: 1, lane: 3.75, shoulder: 1, strip: 0.3, median: 1.6, walk: undefined, verge: 1.2, edgeLines: true, rail: 'steel', deck: 'girder', girder: P.concrete, depth: 1.45, grade: 0.05 };
  w.trumpet(west, JUNCTION, { join: 'start', loop: 42, radius: [600, 300, 300, 62, 400, 400], style: stem });
  const ways = [
    w.keep([[X.bazaar, 290], [X.bazaar, 370]], 2, { y: 0.05, clear: 3.6 }),
    w.keep([[X.bank, 290], [X.bank, 390]], 5.4, { y: 0.06, clear: 5 }),
    w.keep([[X.rail, 290], [X.rail, 390]], 2.8, { y: 0.43, clear: 6.3 }),
    w.keep([[X.bridge, 280], [X.bridge, 400]], 5.4, { y: 0.06, clear: 5 }),
  ];
  const m = w.road(EXPRESS_EAST, {
    id: 'east', style: CONCRETE, radius: [900, 900, 300, 260, 400], over: ways, join: 'both',
  });
  w.road(EXPRESS_NORTH, { id: 'north', style: CONCRETE, radius: [240, 400], join: 'start' });
  w.gantry(west, [-900, 336], 1, { exit: true });
  w.gantry(west, [-330, 322], -1, { exit: true });
  w.markers(m, { every: 100 });
});

const AGES: [Age, number, number | undefined][] = [[1958, 1958, 1972], [1972, 1972, 2000], [2000, 2000, 2016], [2016, 2016, undefined]];
export const bypasses = new Map(AGES.map(([a]) => [a, bypass(a)]));
export const roadProblems = (): string[] => [
  ...AGES.flatMap(([a]) => bypasses.get(a)!.problems(() => 0).map((t) => `by-pass ${a}: ${t}`)),
  ...overbridge.problems(() => 0).map((t) => `overbridge: ${t}`),
  ...expressway.problems(() => 0).map((t) => `expressway: ${t}`),
];

/** The land between the ramps of the junction belongs to the road: rough grass, not fields. */
const infield: SiteProp = {
  id: 'highway-infield',
  since: 2012,
  build(b) {
    const pts = expressway.on(() => 0).ways.filter((q) => /^trumpet/.test(q.id)).flatMap((q) => Array.from({ length: 24 }, (_, i) => q.line.at((q.length * i) / 23)));
    pts.sort((p, q) => p.x - q.x || p.z - q.z);
    const half = (list: typeof pts) => {
      const out: typeof pts = [];
      for (const q of list) {
        while (out.length > 1 && (out[out.length - 1].x - out[out.length - 2].x) * (q.z - out[out.length - 2].z) - (out[out.length - 1].z - out[out.length - 2].z) * (q.x - out[out.length - 2].x) <= 0) out.pop();
        out.push(q);
      }
      return out.slice(0, -1);
    };
    const rim = [...half(pts), ...half([...pts].reverse())];
    const T = new Bag();
    for (let i = 1; i + 1 < rim.length; i++) T.tri([rim[0].x, 0.05, rim[0].z], [rim[i + 1].x, 0.05, rim[i + 1].z], [rim[i].x, 0.05, rim[i].z]);
    T.add(b, mix(P.grassDry, P.earth, 0.3));
  },
};

const SODIUM = 0xffa845;
const LED = 0xeef3ff;
const lamps = (id: string, plan: RoadPlan, since: number, until: number | undefined, light: number): SiteProp =>
  plan.extraProp(`lamps-${id}-${since}`, since, until, (w) => {
    for (const q of w.ways) {
      const o = { age: 'modern' as const, light, pole: P.giSheet };
      if (q.id === 'bypass') w.lamps(q, { ...o, every: 44, where: 'median', from: q.line.beside(190, -600).s, to: q.line.beside(560, -654).s });
      if (q.id === 'overbridge') w.lamps(q, { ...o, every: 34, where: 'left' });
      if (q.id === 'east') w.lamps(q, { ...o, every: 48, where: 'median', from: q.line.beside(300, 346).s, to: q.line.beside(480, 340).s });
    }
  });

export const highwayProps: SiteProp[] = [
  ...AGES.map(([a, from, to]) => bypasses.get(a)!.prop(`highway-bypass-${from}`, from, to)),
  overbridge.prop('highway-overbridge', 2000),
  expressway.prop('highway-expressway', 2012),
  infield,
  lamps('bypass', bypasses.get(2000)!, 2000, 2016, SODIUM),
  lamps('bypass', bypasses.get(2016)!, 2016, undefined, LED),
  lamps('overbridge', overbridge, 2000, 2016, SODIUM),
  lamps('overbridge', overbridge, 2016, undefined, LED),
  lamps('expressway', expressway, 2012, undefined, LED),
];
