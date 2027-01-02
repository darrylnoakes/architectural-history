import { P, ROADS, SIGNS, roadworks, type RoadStyle, type SiteProp } from '@ah/kit';
import { RIVER, type P2 } from './plan';
import { Layers } from './small';

/*
 * The by-pass of 1972, a primary route and not a motorway: a dual carriageway with one-metre hard strips in place of
 * hard shoulders, direction signs white on green (the signs of 1965). It takes the traffic of the old road off
 * the High Street: from a roundabout over the new road on the North Road, down the east side of the town on a
 * bank over the road east, between the piers of the viaduct, over the river, to a roundabout on London Road.
 */
// (over 40 mph the lane line is a 2 m mark and a 7 m gap; the reserve is plain grass: a steel barrier came late to all-purpose roads)
const DUAL: RoadStyle = { ...ROADS.motorwayUK, lanes: 2, shoulder: 1, strip: 0.6, median: 5, medianKind: 'grass', grade: 0.045 };
export const BYPASS: P2[] = [[84, -1600], [70, -900], [70, -392], [403, -52], [403, 232], [236, 424], [-50, 548]];
/** Where it meets the North Road, and where it ends on London Road. */
export const NORTH_JUNCTION: P2 = [75.5, -472];
export const SOUTH_JUNCTION: P2 = [-50, 548];
/** Where the town's own roads stop and the junctions' arms begin. */
export const NORTH_ARM: P2 = [44.2, -316];
export const LONDON_ARM: P2 = [-39.8, 440];
export const VILLAGE_ARM: P2 = [215, -560];
export const PARK_AND_RIDE_ARM: P2 = [-150, 566];
export const LONDON_FAR: P2 = [-74, 680];

export const bypass = roadworks({ side: 'left', age: '1970s', signs: SIGNS.green, grass: P.grass, seed: 72 }, (w) => {
  const east = w.keep([[300, -33.3], [405, -30], [500, -14]], 6, { y: 0.5, clear: 5.3 });
  const river = w.keep(RIVER.path.slice(24, 29).map(([x, z]) => [x, z] as P2), 11, { y: -1.2, clear: 3.6, radius: 120 });
  const south = w.roundabout(SOUTH_JUNCTION[0], SOUTH_JUNCTION[1], [BYPASS, [LONDON_ARM, SOUTH_JUNCTION], [LONDON_FAR, SOUTH_JUNCTION], [PARK_AND_RIDE_ARM, SOUTH_JUNCTION]], {
    radius: 27, lanes: 2, style: 'country', island: 'garden', crossings: false,
    roads: [{ id: 'bypass', style: DUAL, join: undefined, radius: [380, 420, 300, 420], over: [east, river] }],
  });
  const main = south.arms[0];
  w.ringOver(main, [[NORTH_ARM, [24, -425], NORTH_JUNCTION], [VILLAGE_ARM, [150, -520], NORTH_JUNCTION]], { at: NORTH_JUNCTION, radius: 50, style: 'country' });
  for (const [s, dir] of [[150, 1], [1010, 1], [620, -1], [1250, -1]] as const) w.verge(main, s, dir, { w: 5.2, h: 3, look: { color: SIGNS.green } });
});

/** The steel barrier down the middle, put up in the years when they were added to busy dual carriageways. */
export const barrier: SiteProp = {
  id: 'bypass-barrier',
  since: 1988,
  build(b, ground) {
    bypass.problems(ground); // (lays the road out)
    const L = new Layers();
    for (const w of bypass.on(ground).ways) {
      if (w.style.way !== 'dual' || w.length < 600) continue;
      const shut = (s: number) => [...w.noBarrier, ...w.noMedian].some(([a, c]) => s > a - 9 && s < c + 1);
      for (let s = 320; s + 8 < w.length; s += 8) {
        if (shut(s)) continue;
        const [p, q] = [(u: number, y: number) => w.pt(s, u, y), (u: number, y: number) => w.pt(s + 8, u, y)];
        const S = L.of(P.steel);
        for (const u of [-0.16, 0.16]) {
          S.quad(p(u, 0.44), q(u, 0.44), q(u, 0.76), p(u, 0.76));
          S.quad(p(u, 0.76), q(u, 0.76), q(u, 0.44), p(u, 0.44));
        }
        S.quad(p(0.16, 0.76), q(0.16, 0.76), q(-0.16, 0.76), p(-0.16, 0.76));
        S.quad(p(-0.16, 0.76), q(-0.16, 0.76), q(0.16, 0.76), p(0.16, 0.76));
        const [g, h] = [w.pt(s, -0.06, 0), w.pt(s, 0.06, 0)];
        L.of(P.steel).quad(g, h, w.pt(s, 0.06, 0.6), w.pt(s, -0.06, 0.6));
        L.of(P.steel).quad(h, g, w.pt(s, -0.06, 0.6), w.pt(s, 0.06, 0.6));
      }
    }
    L.add(b);
  },
};
