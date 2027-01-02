import { P, ROADS, SIGNS, mix, roadworks, type RoadPlan, type RoadStyle, type SiteProp } from '@ah/kit';
import { LINK, MAIN, ROUND } from './fastlines';
import { BRIDGES, relief, river, type P2 } from './plan';

/*
 * The fast roads between the new town and the terrace.
 *
 * 1969  the new national road from Corinth to Patras: one carriageway 14 m wide, a lane and a wide hard shoulder each
 *       way, blue signs, no barrier. It goes over the harbour road on a bridge.
 * 2014  the motorway on the same line (this length opened in August 2014, the whole road in April 2017): two lanes and a
 *       hard shoulder each way, barrier, green signs, a toll station on the east, and one junction, a diamond. A link road
 *       joins it to a roundabout on the coast road and another on the old road to the west. The bridge over the torrent is
 *       a plot of its own (`viaduct`), which stands between the two parts of the road here.
 *
 * The lamps are pieces of their own, for they change while the road stays: sodium until 2019, white after (the year is a
 * guess).
 */
const DUST = mix(P.rendzinaSoil, P.summerGrass, 0.35);
const V = BRIDGES.motorway;
/** The height of the viaduct's deck, and half its length. */
const DECK = { y: 8.2, half: 30 };
const NATIONAL: RoadStyle = { ...ROADS.country, lane: 3.75, shoulder: 3.25, edgeLines: true, verge: 1.4, lift: 0.3, grade: 0.045, rail: 'none' };
const MOTORWAY: RoadStyle = { ...ROADS.motorway, lanes: 2, lane: 3.75, shoulder: 3, strip: 0.5, median: 2.2, medianKind: 'concrete', verge: 1, lift: 0.4, grade: 0.045 };
const LINKED: RoadStyle = { ...ROADS.country, lane: 3.5, shoulder: 0.6, edgeLines: true, verge: 1.2, lift: 0.14, rail: 'none' };
const base = { side: 'right' as const, grass: DUST };
const waters = (river.path as [number, number, number][]).filter(([, z]) => z < 70 && z > -125).map(([x, z]): P2 => [x, z]);

export const national: RoadPlan = roadworks({ ...base, age: '1970s', signs: SIGNS.blue, seed: 51 }, (w) => {
  const harbour = w.keep([[0, -150], [0, -50]], 5, { y: 0.75, clear: 4.8 });
  const torrent = w.keep(waters, 10, { y: -1, clear: 2.4 });
  const r = w.road(MAIN, { id: 'national', style: NATIONAL, radius: 420, over: [harbour, torrent] });
  for (const [x, z, d] of [[420, -98, 1], [190, -86, -1], [-240, -56, 1], [-420, -42, -1]] as const) w.verge(r, [x, z], d, { w: 3, h: 1.8 });
  w.markers(r, { every: 200 });
});

const split = MAIN.findIndex(([x]) => x < V.x);
export const motorway: RoadPlan = roadworks({ ...base, age: 'modern', signs: SIGNS.green, seed: 52 }, (w) => {
  const harbour = w.keep([[0, -150], [0, -50]], 5, { y: 0.75, clear: 5 });
  const link = w.road(LINK, { id: 'link', style: LINKED, radius: [90, 110], join: 'both' });
  const east = w.road([...MAIN.slice(0, split), [V.x + DECK.half, V.z]], {
    id: 'east', style: MOTORWAY, radius: 380, over: [harbour, link], hold: [[V.x + DECK.half, V.z, DECK.y], [V.x + DECK.half + 20, V.z, DECK.y]],
  });
  w.road([[V.x - DECK.half, V.z], ...MAIN.slice(split)], { id: 'west', style: MOTORWAY, radius: 420, hold: [[V.x - DECK.half, V.z, DECK.y], [V.x - DECK.half - 20, V.z, DECK.y]] });
  w.diamond(east, link, { control: 'stop', run: 0.4, length: 200, at: 58 });
  w.tollPlaza(east, [620, -98.4], { booths: 4 });
  w.gantry(east, [90, -94], 1, { exit: true });
  w.gantry(east, [-470, -48], -1, { exit: true });
  w.gantry(east, [420, -92.8], -1, {});
  w.markers(east, { every: 100 });
  const [cx, cz] = ROUND.coast;
  w.roundabout(cx, cz, [[[-364, cz], [cx, cz]], [[-280, cz], [cx, cz]], [[cx, -281], [cx, cz]], [[cx, -203], [cx, cz]]], { radius: ROUND.r });
  const [vx, vz] = ROUND.west;
  w.roundabout(vx, vz, [[[-421, BRIDGES.west.z], [vx, vz]], [[-332, 159.3], [vx, vz]], [[-368, 117], [vx, vz]]], { radius: ROUND.r });
});
/** What stands in the way of a road: to be empty. */
export const roadProblems = (): string[] => [
  ...national.problems(relief).map((t) => `national road: ${t}`),
  ...motorway.problems(relief).map((t) => `motorway: ${t}`),
];

const [SODIUM, LED] = [0xffa845, 0xeef3ff];
const lamps = (since: number, until: number | undefined, light: number): SiteProp =>
  motorway.extraProp(`lamps-motorway-${since}`, since, until, (w) => {
    for (const q of w.ways) {
      const o = { age: 'modern' as const, light };
      if (q.id === 'east') w.lamps(q, { ...o, every: 46, where: 'median', from: q.line.beside(40, -94).s, to: q.line.beside(-480, -48).s });
      if (q.id === 'link') w.lamps(q, { ...o, every: 38, where: 'right' });
    }
  });
export const highwayProps: SiteProp[] = [
  national.prop('motorway-first', 1969, 2014),
  motorway.prop('motorway', 2014),
  lamps(2014, 2019, SODIUM),
  lamps(2019, undefined, LED),
];
/** Traffic, for the end of the props: its chances must not move the others. */
export const highwayTraffic: SiteProp[] = [
  national.trafficProp('cars-national-1969', 1969, 1990, { age: '1970s', gap: 95 }),
  national.trafficProp('cars-national-1990', 1990, 2014, { age: 'modern', gap: 70 }),
  motorway.trafficProp('cars-motorway-2014', 2014, undefined, { age: 'modern', gap: 90 }),
];
