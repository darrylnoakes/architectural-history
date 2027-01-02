import { ROADS, SIGNS, roadworks, type RoadPlan, type RoadStyle, type SiteProp } from '@ah/kit';
import { part, nearest, lengthOf } from './lines';
import { CANAL, RAIL, RIVER, relief, type P2 } from './plan';
import { INDUSTRIE_ARM, NEW_PARIS, RING_SINCE, ROCADE, ROCADE_SINCE, ROUTE_DE_FLANDRE, ROUTE_DE_REIMS_EST, ROUTE_OUEST, RUE_DE_L_INDUSTRIE, endsOf } from './roads';

/*
 * The fast roads. The by-pass (rocade) of 1978 has two lanes each way and no crossing on the level: it goes over the
 * railway, the canal, the river and the road from the west on one long bank with bridges, and over the road to Flanders
 * at a diamond junction. At its two ends it meets the old roads at traffic lights, and from 1986 at roundabouts: these
 * spread through France after the rule of 1984 gave way to the traffic on the ring. The signs are
 * blue at first and, from about 1983 under the scheme of 1982, green on the main roads; blue is for motorways.
 *
 * Lines: between the lanes 3 m of paint and 10 m of gap; beside the hard shoulder 39 m and 13 m, and 20 m and 6 m near the
 * slip roads; unbroken along the median.
 */
const dual: RoadStyle = { ...ROADS.motorway, shoulder: 2, strip: 0.5, median: 3, dash: [3, 10], edgeDash: { run: [39, 13], near: [20, 6] } };
const country: RoadStyle = { ...ROADS.country, dash: [3, 10] };
const GREEN_SINCE = 1983;
const WEST: P2 = ROCADE[0];
const EAST: P2 = ROCADE[ROCADE.length - 1];

/** The stretch of an old road that one of these roads crosses, from one end of the engine's street to the other. */
const between = (id: string, pts: P2[]): P2[] => {
  const [a, b] = endsOf(id);
  const line = part(pts, nearest(pts, ...a).s, nearest(pts, ...b).s);
  return line.filter((_, i) => i === 0 || i === line.length - 1 || i % 2 === 0);
};
/** The road to Paris at the south end and the road to Reims at the east end, in two arms each. */
const arms = (id: string, pts: P2[], at: P2): [P2[], P2[]] => {
  const all = between(id, pts);
  const cut = nearest(all, ...at).s;
  return [[...part(all, 0, cut - 12), at], [...part(all, cut + 12, lengthOf(all)).reverse(), at]];
};

const bypass = (ring: boolean, green = true): RoadPlan =>
  roadworks({ side: 'right', age: ring ? 'modern' : '1970s', signs: green ? SIGNS.green : SIGNS.blue, seed: 31 }, (w) => {
    const near = (p: readonly number[]) => p[0] < -250 && p[0] > -700;
    const rail = w.keep(RAIL.filter(near), 4.2, { y: 0.45, clear: 5.8 });
    const canal = w.keep(CANAL.pts.filter(near), CANAL.half + 3.4, { y: 0.8, clear: 4.2 });
    const river = w.keep(RIVER.path.filter(near).map((p): P2 => [p[0], p[1]]), 13, { y: -1, clear: 5.6 });
    const west = w.road(between('route-ouest', ROUTE_OUEST), { id: 'route-ouest', style: country, radius: 260, join: 'both' });
    const flandre = w.road(between('route-de-flandre', ROUTE_DE_FLANDRE), { id: 'route-de-flandre', style: country, radius: 300, join: 'both' });
    const ends = [
      { at: WEST, arms: arms('new-paris-road', NEW_PARIS, WEST) },
      { at: EAST, arms: arms('route-de-reims-est', ROUTE_DE_REIMS_EST, EAST) },
    ];
    const rings = ring ? ends.map((e) => w.roundabout(e.at[0], e.at[1], e.at === EAST ? [...e.arms, [...part(RUE_DE_L_INDUSTRIE, INDUSTRIE_ARM, lengthOf(RUE_DE_L_INDUSTRIE) - 22), EAST]] : e.arms, { radius: 24, lanes: 2, style: country, island: 'garden', crossings: false })) : [];
    const through = ring ? [] : ends.map((e, i) => w.road([...e.arms[0].slice(0, -1), ...[...e.arms[1]].reverse()], { id: `end-${i}`, style: country, radius: 200, join: 'both' }));
    const main = w.road(ROCADE, { id: 'rocade', style: dual, radius: 250, over: [rail, canal, river, west, flandre], from: ring ? rings[0].ring : through[0], to: ring ? rings[1].ring : through[1], hold: [[-384, -322, 17]] });
    if (!ring) for (const t of through) w.crossroads(t, main, { crossings: false });
    w.diamond(main, flandre, { at: 46, length: 160, control: ring ? 'none' : 'stop' });
    w.markers(main, { every: 60 });
    w.gantry(main, [-300, -350], 1, { exit: true });
    w.gantry(main, [210, -378], -1, { exit: true });
    w.verge(main, [-438, -30], 1);
    w.verge(main, [425, -130], -1);
  });

/** Roads are laid on land levelled for the later of the two plans; they differ only at the ends. */
export const latePlan = bypass(true);
const late = latePlan;
const early = bypass(false, false);
const middle = bypass(false);
/** The land with the by-pass's bed levelled into it, which is how it has lain since before the town: no one can tell. */
export const land = late.level(relief);

export const motorwayProps: SiteProp[] = [
  early.prop('rocade', ROCADE_SINCE, GREEN_SINCE),
  middle.prop('rocade-panneaux-verts', GREEN_SINCE, RING_SINCE),
  late.prop('rocade-et-giratoires', RING_SINCE),
  early.trafficProp('rocade-traffic-1978', ROCADE_SINCE, RING_SINCE, { age: '1970s', gap: 95 }),
  late.trafficProp('rocade-traffic-1986', RING_SINCE, 2000, { age: '1990s', gap: 80 }),
  late.trafficProp('rocade-traffic-2000', 2000, undefined, { age: 'modern', gap: 70 }),
];
export const roadProblems = (): string[] => [...early.problems(land).map((p) => `1978: ${p}`), ...late.problems(land).map((p) => `1986: ${p}`)];
