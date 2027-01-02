import { P, ROADS, SIGNS, mix, roadworks, type RoadPlan, type RoadStyle } from '@ah/kit';
import { PORTAL, field, relief, south, type P2 } from './plan';
import { roads, ROUND } from './roads';
import { RAIL } from './railway';

/*
 * The fast roads, each with the junctions of its kind.
 *
 * The autostrada (its two carriageways open with its toll station in 1962: the Autostrada del Sole, Milan to Naples, was
 * built from 1956 to 1964) comes out of a tunnel in the northern hills, crosses the river plain on a long viaduct and
 * goes on south. Its one junction is a trumpet, as at nearly every Italian toll station: everybody passes the one plaza.
 * The signs on it are blue at first, like those of any main road, and green after the ministry's circular of 20 December
 * 1969 (here from 1971, when the boards have been changed); on the approach road and the toll station they are green from
 * the start.
 *
 * The tangenziale of 1972 is a main road with two carriageways, not a motorway, so its signs are blue. It leaves the
 * motorway's approach road at the west end of Viale Europa, goes round the south of the town, over the river and the
 * railway, and ends on the eastern road. A diamond joins it to the road south. Both its ends are crossroads with
 * traffic lights until 1998; Italian towns take to roundabouts in the 1990s.
 */
const TURF = mix(P.meadow, 0x9a9a5a, 0.25);
export const MOTORWAY_YEAR = 1962;
export const RING_YEAR = 1972;

const pts = (id: string): P2[] => roads.find((r) => r.id === id)!.pts;
/** The river's line near a place, for bridges to clear. */
function water(x: number, z: number, reach = 110): { line: P2[]; half: number } {
  const c = field.courses[0];
  const line: P2[] = [];
  let half = 0;
  for (let i = 0; i < c.n; i += 5) if (Math.hypot(c.x[i] - x, c.z[i] - z) < reach) {
    line.push([c.x[i], c.z[i]]);
    half = Math.max(half, c.half[i]);
  }
  return { line, half };
}
const near = (line: P2[], x: number, z: number, reach: number): P2[] => line.filter((p) => Math.hypot(p[0] - x, p[1] - z) < reach);

const LINK: RoadStyle = { ...ROADS.autostrada, lanes: 1, lane: 3.75, shoulder: 1.6, strip: 0.5, median: 2.4, verge: 1.2 };

export const autostrada: RoadPlan = roadworks({ side: 'right', age: '1970s', signs: SIGNS.green, grass: TURF, seed: 61 }, (w) => {
  const r = water(-598, -46);
  const river = w.keep(r.line, r.half + 2, { y: -1, clear: 6, piers: true, radius: 60 });
  const road = w.keep(near(pts('decumanus-west-road'), -590, -140, 140), 5.5, { y: 0.1, clear: 5.2, radius: 60 });
  const rail = w.keep(near(RAIL, -590, 250, 160), 5, { y: 0.4, clear: 6.4, radius: 200 });
  const m = w.road([[PORTAL.x, PORTAL.z + 3], [-566, -150], [-592, 20], [-612, 220], [-622, 420], [-646, 640], [-760, 960]], {
    id: 'autostrada', style: 'autostrada', radius: 700, over: [river, road, rail], viaduct: [[-566, -176], [-603, 150]],
    hold: [[PORTAL.x - 2, PORTAL.z + 20, PORTAL.y], [-592, 20, 11]],
  });
  const a: P2[] = [[-322, 277], [-352, 284.5]];
  w.road(a, { id: 'approach', style: LINK, join: 'start', radius: 400 });
  const s = w.trumpet(m, [[-352, 284.5], [-382, 292], [-384, 400], [-388, 530], [-440, 590], [-540, 596], [-660, 596], [-820, 592]], { style: LINK, loop: 42, radius: [34, 200, 60, 60, 400, 400] });
  if (s) {
    w.tollPlaza(s, [-385.5, 412], { booths: 3 });
  }
  w.gantry(m, [-606, 120], 1, { exit: true, apart: true });
  w.verge(m, [-650, 690], -1, { apart: true });
  w.verge(s ?? m, [-383, 340], 1);
});

/** The road round the south of the town, from Viale Europa to the eastern road. */
export const TANGENZIALE: P2[] = [[-262, 322], [-284, 478], [80, 478], [430, 472], [606, 440], [646, 240], [640, 60]];
export const tangenziale: RoadPlan = roadworks({ side: 'right', age: '1970s', signs: SIGNS.blue, grass: TURF, seed: 62 }, (w) => {
  const r = water(437, 474);
  const river = w.keep(r.line, r.half + 2, { y: -1, clear: 5, piers: false, radius: 60 });
  const rail = w.keep(near(RAIL, 644, 194, 130), 5, { y: 2.2, clear: 6.4, radius: 300 });
  const s = w.road([[98, 360], [100, 420], [100, 540], [72, 620], [10, 710], [-14, 900]], { id: 'strada-sud', style: 'country', join: 'start', radius: 260 });
  const style: RoadStyle = { ...ROADS.motorway, lane: 3.5, shoulder: 1.75, median: 2.2, verge: 1.2 };
  const t = w.road(TANGENZIALE, { id: 'tangenziale', style, radius: [105, 4000, 900, 170, 900], join: 'both', over: [s, river, rail] });
  w.diamond(t, s, { at: 66, length: 200, control: 'stop' });
  w.gantry(t, [-150, 470], 1, { exit: true });
  w.gantry(t, [310, 469], -1, { exit: true });
  w.lamps(t, { every: 44, from: 20, to: 120 });
});

// ------------------------------------------------------------------ the roundabouts

const W0 = south(-262, 262);
const E0: P2 = [650, -21];
const europa = pts('viale-europa');
export const roundabouts: RoadPlan = roadworks({ side: 'right', age: 'modern', signs: SIGNS.blue, grass: TURF, seed: 63 }, (w) => {
  const mid: P2 = [W0.x, W0.z];
  w.roundabout(mid[0], mid[1], [[europa[0], mid], [[-322, 277], mid], [[-262, 322], mid], [[-262, 222], mid]], { radius: 19, style: 'street', island: 'garden' });
  w.roundabout(E0[0], E0[1], [[[596, -14], E0], [[706, -6], E0], [[640, 60], E0]], { radius: 20, style: 'country', island: 'grass' });
});

const plans: [RoadPlan, number][] = [[autostrada, MOTORWAY_YEAR], [tangenziale, RING_YEAR], [roundabouts, ROUND]];
/** The land with the bumps taken out of it along the fast roads. */
export const ground = plans.reduce((g, [p]) => p.level(g, 26), relief);
export const roadClearings = plans.flatMap(([p]) => p.clearings(relief));
export const roadProblems = (): string[] => plans.flatMap(([p]) => p.problems(ground));

export const roadProps = [
  autostrada.prop('road-autostrada', MOTORWAY_YEAR),
  autostrada.signsProp('road-autostrada-signs-blue', SIGNS.blue, MOTORWAY_YEAR, 1971),
  autostrada.signsProp('road-autostrada-signs-green', SIGNS.green, 1971),
  tangenziale.prop('road-tangenziale', RING_YEAR),
  roundabouts.prop('road-roundabouts', ROUND),
  // the traffic of each age (the motor years begin with the Seicento of 1955 and the Cinquecento of 1957)
  autostrada.trafficProp('traffic-autostrada-1', MOTORWAY_YEAR, 1984, { age: '1970s', gap: 110 }),
  autostrada.trafficProp('traffic-autostrada-2', 1984, 2001, { age: '1990s', gap: 100 }),
  autostrada.trafficProp('traffic-autostrada-3', 2001, undefined, { age: 'modern', gap: 84 }),
  tangenziale.trafficProp('traffic-tangenziale-1', RING_YEAR, 1985, { age: '1970s', gap: 110 }),
  tangenziale.trafficProp('traffic-tangenziale-2', 1985, 2002, { age: '1990s', gap: 100 }),
  tangenziale.trafficProp('traffic-tangenziale-3', 2002, undefined, { age: 'modern', gap: 92 }),
  roundabouts.trafficProp('traffic-roundabouts', ROUND, undefined, { age: 'modern', gap: 50 }),
];
export const roadPatches = (): { auto: ReturnType<RoadPlan['patches']>; ring: ReturnType<RoadPlan['patches']> } => ({ auto: autostrada.patches(), ring: tangenziale.patches() });
