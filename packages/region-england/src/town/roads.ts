import type { Road, Site } from '@ah/kit';
import { LONDON_ARM, LONDON_FAR, NORTH_ARM, PARK_AND_RIDE_ARM, SOUTH_JUNCTION, VILLAGE_ARM } from './bypass';
import { BROOK_CROSSING, STREETS, part, streetLength, type P2 } from './plan';

/*
 * The streets and roads, with their years.
 *
 * The line over the bridge and north and south out of the town is the Roman road's; the High Street bends off it
 * where people walked round the fallen buildings. West Street, East Street and the lanes to the church, the priory and
 * the mill are as old as what they lead to. Back lanes came behind the burgage plots, farm lanes with the
 * enclosure, the railway quarter's streets from 1850, and each age after that laid its own on the fields.
 */
const r = (id: string, kind: Road['kind'], pts: P2[], since?: number, until?: number): Road => {
  const road: Road = { id, kind, pts };
  if (since !== undefined) road.since = since;
  if (until !== undefined) road.until = until;
  return road;
};
const all = (k: keyof typeof STREETS) => STREETS[k];
/** Half a lane at its widest: how far one runs on past another to fill the corner. */
const CORNER = 2.5;
/** (the roads out run on past the haze) */
const far: P2[] = [[70, -900], [84, -1600]];

/** How far along West Street and the road beyond it the brook is crossed. */
const BROOK_AT = ((w: P2[]) => {
  const i = w.findIndex(([x]) => x < BROOK_CROSSING[0]);
  return streetLength(w.slice(0, i)) + Math.hypot(BROOK_CROSSING[0] - w[i - 1][0], BROOK_CROSSING[1] - w[i - 1][1]);
})(STREETS.west);

const laid: Road[] = [
  // ---- the old road
  r('high-street', 'main', [[0, 65], [-2, 48], [0, 24]]),
  r('high-street-old', 'main', [[0, 24], [1, 5]], undefined, 1120),
  r('north-road', 'main', [...STREETS.north.slice(0, 5), NORTH_ARM]),
  r('north-road-far', 'main', [NORTH_ARM, [54, -380], [63, -440], [69, -560], ...far], undefined, 1972),
  r('london-road', 'main', [...STREETS.london.slice(0, 8), LONDON_ARM]),
  r('london-road-far', 'main', [LONDON_ARM, STREETS.london[8], SOUTH_JUNCTION, LONDON_FAR], undefined, 1972),
  r('london-road-beyond', 'main', [LONDON_FAR, [-96, 800], [-110, 1000], [-130, 1600]]),
  // (the bridge over the brook carries its own roadway)
  r('west-road', 'main', part(all('west'), 0, BROOK_AT - 11)),
  r('west-road-hill', 'main', [...part(all('west'), BROOK_AT + 11, streetLength(all('west'))), [-900, -330], [-1550, -560]]),
  r('east-road', 'main', [...all('east'), [900, 34], [1550, 70]]),
  // ---- the lanes of the old town
  r('church-lane', 'lane', all('church')),
  r('priory-lane', 'lane', all('priory')),
  r('mill-lane', 'lane', part(all('mill'), 0, 78)),
  // (the cart track to the longhouse, ploughed out when the holding was given up)
  r('farm-track', 'path', [[-112, -52], [-112, -44]], 1150, 1400),
  r('bury-lane', 'path', [[53, -46], [50, -66], [46, -90], [19, -98]], 1120),
  // behind the plots on the west side of the North Road and round the castle's ground
  r('row-lane', 'lane', all('row'), 1575),
  // ---- the country
  r('farm-lane', 'lane', all('farmLane'), 1790),
  r('enclosure-road', 'path', [[150, 279], [176, 300], [180, 345], [150, 400], [60, 430], [-37, 420]], 1790),
  r('hill-lane', 'path', all('hill'), 1140, 1936),
  r('hill-road', 'lane', all('hill'), 1936),
  r('village-lane', 'path', [[66, -500], [140, -515], VILLAGE_ARM, [330, -620], [520, -640]], 1250, 1972),
  r('village-road', 'lane', [VILLAGE_ARM, [330, -620], [520, -640]], 1972),
  // ---- the railway age
  // (the way from the wharf up to the bridge, which the first stretch of Station Road took over)
  r('wharf-lane', 'lane', part(all('station'), 140, 250), 1768, 1848),
  r('station-road-east', 'lane', part(all('station'), 140, 250), 1848),
  r('station-road-end', 'lane', part(all('station'), 250, streetLength(all('station'))), 1862),
  r('station-road-town', 'lane', part(all('station'), 68, 140), 1850),
  r('station-road-terraces', 'lane', part(all('station'), 0, 68), 1863),
  r('station-approach', 'lane', all('stationApproach'), 1848),
  r('station-way', 'lane', [[-5, 156.5], [33, 156.5]], 1848, 1865),
  r('goods-lane', 'lane', all('goodsLane'), 1850),
  r('mill-lane-east', 'lane', part(all('mill'), 78, streetLength(all('mill'))), 1850),
  r('mill-end', 'lane', part(all('millEnd'), 0, 62), 1850),
  r('mill-end-east', 'lane', part(all('millEnd'), 62, streetLength(all('millEnd'))), 1866),
  r('west-street', 'lane', [[-140, 104 - CORNER], [-140, 152 + CORNER]], 1865),
  r('east-street', 'lane', all('eastStreet'), 1862),
  r('albert-street', 'lane', all('albert'), 1865),
  r('east-street-south', 'lane', part(all('eastStreetSouth'), 0, 27.5), 1878),
  r('east-street-works-gate', 'lane', part(all('eastStreetSouth'), 27.5, 45), 1878, 1998),
  r('gasworks-lane', 'lane', [[-140, 153], [-142, 161], [-158, 171]], 1865, 2016),
  r('cemetery-drive', 'path', [[-300, -88], [-300, -73]], 1857),
  // ---- between the wars
  r('haig-avenue', 'lane', all('haig'), 1921),
  r('kingsway', 'highway', all('kingsway'), 1934),
  // ---- after the war
  r('victory-road', 'lane', part(all('victory'), 0, 62), 1946),
  r('ashfield-road', 'lane', all('ashfield'), 1949),
  r('coronation-avenue', 'lane', all('coronation'), 1954),
  r('beech-drive', 'lane', all('beech'), 1962),
  r('larch-close', 'lane', all('larch'), 1966),
  r('rowan-way', 'lane', all('rowan'), 1963),
  r('riverside-way', 'lane', all('riverside'), 1963),
  r('estate-road', 'lane', all('estate'), 1966),
  r('kestrel-close', 'lane', all('kestrel'), 1978),
  r('heron-close', 'lane', all('heron'), 1978),
  r('wren-close', 'lane', all('wren'), 1983),
  r('depot-road', 'lane', all('depot'), 1982),
  r('northgate', 'main', all('northgate'), 1984),
  r('victory-road-west', 'lane', part(all('victory'), 60, streetLength(all('victory'))), 1990),
  r('foundry-close', 'lane', all('foundry'), 1999),
  r('foundry-path', 'path', all('foundryPath'), 2009),
  r('park-and-ride', 'lane', [PARK_AND_RIDE_ARM, [-158, 567.5], [-164, 573], [-165, 584.9]], 2003),
  r('mallard-way', 'lane', all('mallard'), 2003),
  r('heather-close', 'lane', all('heather'), 2003),
  r('teal-close', 'lane', all('teal'), 2004),
  r('coot-close', 'lane', all('coot'), 2005),
  r('orchard-close', 'lane', all('orchard'), 2012),
  r('willow-close', 'lane', all('willow'), 2012),
  r('meadow-way', 'lane', all('meadow'), 2014),
];

/**
 * A lane that comes out of a main road starts inside its kerb and not on its middle: laid over the main road on a slope, its
 * pavements would show through the carriageway.
 */
const KERB = 2.3;
const onMain = ([x, z]: P2): boolean =>
  laid.some((m) => m.kind === 'main' && m.pts.some(([bx, bz], i) => {
    if (!i) return false;
    const [ax, az] = m.pts[i - 1];
    const t = Math.min(1, Math.max(0, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / ((bx - ax) ** 2 + (bz - az) ** 2)));
    return Math.hypot(x - ax - (bx - ax) * t, z - az - (bz - az) * t) < 1.3;
  }));
export const roads: Road[] = laid.map((road) => {
  if (road.kind !== 'lane') return road;
  const pts = road.pts as P2[];
  const len = streetLength(pts);
  const [a, b] = [onMain(pts[0]) ? KERB : 0, onMain(pts[pts.length - 1]) ? KERB : 0];
  return a || b ? { ...road, pts: part(pts, a, len - b) } : road;
});

/**
 * The market place, as far as the engine's upright squares can fill its wedge: the paving of `centre.ts` covers them from
 * the founding of the market on.
 */
export const SQUARES: Site['squares'] = [
  { x0: -23, x1: 21.6, z0: -38, z1: -14 },
  { x0: -17, x1: 19, z0: -14, z1: 6 },
  { x0: -25, x1: -17, z0: -14, z1: 6, since: 1120 },
  { x0: -7, x1: 7, z0: 6, z1: 22, since: 1120 },
];
