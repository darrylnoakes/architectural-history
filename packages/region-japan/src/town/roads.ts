import type { Road } from '@ah/kit';
import { FOUNDED, GATE, HIGHWAY, HIGHWAY_SOUTH, X, Z } from './plan';

/*
 * The streets and roads, with their years. The highway is the oldest: it runs north and south at
 * x = 88 and crosses the river there. Until 1603 it runs straight on over the fields; from then it
 * enters the castle town by the masugata gate, whose trap turns it east, goes north up the main
 * street (x = 112) and comes back to its old line beyond the outer moat. A road stops of itself at
 * the lip of anything dug, so every crossing of a moat has a bridge in water.ts; at the river each
 * road is broken for a bridge plot (the shore road for the bridge in water.ts).
 *
 * Country lanes keep to the lines of the land grid (jori) of about 710, 109 m apart: x = -130, -21,
 * 88, 415 and z = 166, 275.
 *
 * The national road of 1959, the expressway and its toll road, and the ring road of 1979 are built by highway.ts; the
 * streets here run up to them.
 */
type P2 = [number, number];
const r = (id: string, kind: Road['kind'], pts: [number, number][], since?: number, until?: number): Road => {
  const road: Road = { id, kind, pts };
  if (since !== undefined) road.since = since;
  if (until !== undefined) road.until = until;
  return road;
};

/** A lane of the fields: a cart track until it is widened for lorries. */
const WIDENED = 1932;
const country = (id: string, pts: [number, number][]): Road[] => [narrow(2.2, r(`${id}-track`, 'path', wander(pts, 1.5, 90, id.length), 710, WIDENED)), narrow(4, r(id, 'lane', pts, WIDENED))];

/** A street with a width of its own, and without a raised pavement unless it says so. */
const narrow = (width: number, q: Road): Road => ({ ...q, pavement: false, width });
/** The same, as wide as its age makes it. */
const bare = (q: Road): Road => ({ ...q, pavement: false });
/** A way that was walked and not laid out: it swings `amp` metres to either side between its ends. */
function wander(pts: P2[], amp: number, wave: number, seed: number): P2[] {
  const out: P2[] = [];
  for (let i = 0; i + 1 < pts.length; i++) {
    const [[ax, az], [bx, bz]] = [pts[i], pts[i + 1]];
    const L = Math.hypot(bx - ax, bz - az);
    const n = Math.max(1, Math.round(L / 12));
    for (let k = 0; k < n; k++) {
      const s = (L * k) / n;
      // (still at the ends, which meet other ways)
      const o = amp * Math.min(1, s / 30, (L - s) / 30) * (0.65 * Math.sin((s / wave) * 6.283 + seed) + 0.35 * Math.sin((s / wave) * 16.1 + seed * 2.7));
      out.push([ax + ((bx - ax) * s) / L - ((bz - az) / L) * o, az + ((bz - az) * s) / L + ((bx - ax) / L) * o]);
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}

const FAR = 1400;
const BRIDGE = 20; // the bridge plots reach this far either side of the river's middle

/** When the straight roads of the state are laid out. */
const STATE = 700;
const NORTH: P2[] = [[HIGHWAY, -375], [HIGHWAY, -560], [60, -700], [-60, -860], [-120, -FAR]];

export const roads: Road[] = [
  // ---- the highway
  // (a footpath at first; about 700 the state lays its roads out straight, and they stay four to six metres wide)
  narrow(1.8, r('highway-path-south', 'path', wander(HIGHWAY_SOUTH, 5, 170, 1), undefined, STATE)),
  narrow(1.8, r('highway-path-north', 'path', wander([[HIGHWAY, -BRIDGE], [HIGHWAY, -375]], 11, 150, 2), undefined, STATE)),
  narrow(1.8, r('highway-path-far', 'path', wander(NORTH, 9, 170, 3), undefined, STATE)),
  narrow(5, r('highway-old-south', 'main', wander(HIGHWAY_SOUTH, 1.2, 210, 1), STATE, 1607)),
  narrow(5, r('highway-old-north', 'main', wander([[HIGHWAY, -BRIDGE], [HIGHWAY, -375]], 2.4, 190, 2), STATE, FOUNDED + 3)),
  narrow(5.5, r('highway-south', 'main', HIGHWAY_SOUTH, 1607)),
  narrow(5.5, r('highway-north', 'main', NORTH, STATE)),
  narrow(5.5, r('highway-gate', 'main', [[HIGHWAY, -BRIDGE], [HIGHWAY, GATE.z + 18]], FOUNDED + 3)),
  r('gate-first-road', 'main', [[HIGHWAY, GATE.z + 18], [HIGHWAY, GATE.z - 4.7], [GATE.x + 18, GATE.z - 4.7]], FOUNDED + 3, 1608),
  r('main-street', 'main', [[GATE.x + 18, GATE.z - 4.7], [X.main, GATE.z - 4.7], [X.main, -345], [HIGHWAY, -375]], FOUNDED + 3),
  r('gate-bypass', 'main', [[X.main, GATE.z - 4.7], [X.main, Z.foot], [HIGHWAY, Z.foot]], 1885),
  // ---- the town of 1603
  narrow(6.4, r('harbour-street', 'main', [[-200, Z.s1], [X.main, Z.s1]], FOUNDED + 1)),
  bare(r('harbour-street-east', 'lane', [[X.main, Z.s1e], [214, Z.s1e]], FOUNDED + 5)),
  bare(r('castle-approach', 'lane', [[-165, Z.s1], [-165, -184]], FOUNDED + 1)),
  bare(r('samurai-street', 'lane', [[-96, Z.s2], [X.main, Z.s2]], FOUNDED + 2)),
  r('samurai-moat-path', 'path', [[-98, Z.s2], [-98, Z.n]], FOUNDED + 2),
  bare(r('north-road', 'lane', [[-98, Z.n], [X.main, Z.n]], FOUNDED + 3)),
  bare(r('moat-lane', 'lane', [[-20, Z.s1], [-20, Z.s2]], FOUNDED + 2)),
  bare(r('second-street', 'lane', [[X.second, -81], [X.second, Z.s3]], FOUNDED + 6)),
  bare(r('station-street-west', 'lane', [[X.main, Z.s2e], [213, Z.s2e]], FOUNDED + 6)),
  bare(r('temple-street', 'lane', [[X.main, Z.s3], [213, Z.s3]], FOUNDED + 9)),
  narrow(3.6, r('foot-lane', 'lane', [[-195, Z.foot], [205, Z.foot]], FOUNDED + 7)),
  narrow(3.6, r('south-lane', 'lane', [[-60, Z.s1], [-60, -BRIDGE]], 1650)),
  narrow(3.4, r('quay-lane', 'lane', [[-195, Z.foot], [-195, -20]], 1790)),
  // and a path along the back of their blocks, on the bank of the moat and on that of the river
  narrow(1.6, r('foot-moat-path', 'path', [[-195, -63.7], [78, -63.7]], 1616)),
  narrow(1.6, r('foot-moat-path-east', 'path', [[96, -63.7], [215, -63.7]], 1621)),
  // (paved for walkers with the concrete banks of 1962: yards.ts)
  narrow(1.5, r('foot-river-path-west', 'path', [[-188, -17.6], [-65, -17.6]], 1617, 1962)),
  narrow(1.5, r('foot-river-path', 'path', [[-55, -17.6], [80, -17.6]], 1620, 1962)),
  narrow(1.5, r('foot-river-path-east', 'path', [[96, -17.6], [207, -17.6]], 1623, 1962)),
  // the alleys of the foot soldiers' quarter, which seldom meet across the lane (four go under the houses of the 1980s)
  ...([[-155.5, -63.7, 1611], [-117, -63.7, 1616, 1979], [-36, -63.7, 1613, 1983], [-135, -18.6, 1617], [-96.5, -18.6, 1612, 1987], [-14, -18.6, 1615, 1980], [204.5, -63.7, 1620]] as [number, number, number, number?][]).map(([x, z, since, until], i) => narrow(1.8, r(`foot-alley-${i + 1}`, 'path', [[x, Z.foot], [x, z]], since, until))),
  // ---- the old country
  bare(r('shrine-road', 'lane', [[HIGHWAY, Z.shrine], [450, Z.shrine]], -100)),
  narrow(1.8, r('landing-path', 'path', wander([[HIGHWAY, Z.foot], [-196, Z.foot]], 4, 110, 4), 700, FOUNDED + 7)),
  narrow(1.8, r('castle-path', 'path', wander([[HIGHWAY, Z.s1], [-165, Z.s1], [-165, -184]], 5, 120, 5), 1340, FOUNDED + 1)),
  bare(r('temple-road', 'lane', [[HIGHWAY, 137], [200, 137]], 675, 1090)),
  bare(r('village-lane', 'lane', [[8, 138], [8, 36]], 1350)),
  bare(r('village-lane-out', 'lane', [[8, 138], [8, 166]], 1350)),
  narrow(1.4, r('village-path', 'path', wander([[8, 166], [8, 126], [8, 108], [8, 58]], 2, 60, 6), undefined, 1350)),
  narrow(1.4, r('field-path', 'path', wander([[HIGHWAY, 166], [-172, 166]], 6, 120, 7), undefined, 710)),
  narrow(1.1, r('bronze-path', 'path', wander([[8, 146], [-62, 146], [-62, 84], [-80, 84]], 2, 50, 8), 40, 230)),
  narrow(1.5, r('tomb-path', 'path', wander([[HIGHWAY, 311], [200, 311]], 2, 60, 9), 360)),
  ...country('grid-z166', [[-172, 166], [287, 166]]),
  ...country('grid-z166-east', [[287, 166], [476, 166]]),
  narrow(2.2, r('hamlet-track', 'path', wander([[476, 166], [758, 166]], 2.5, 110, 10), 1420, 1957)),
  narrow(2, r('grid-z275', 'path', wander([[-172, 275], [150, 275]], 1.4, 90, 11), 710, 1974)),
  narrow(2, r('grid-x-130', 'path', wander([[-130, 40], [-130, 315]], 1.4, 90, 12), 710)),
  narrow(2, r('grid-x-21', 'path', wander([[-21, 166], [-21, 310]], 1.4, 90, 13), 710, 1974)),
  ...country('grid-x415', [[415, 30], [415, 308]]),
  // ---- the lake station's road, and the steamer pier
  bare(r('lake-station-road', 'lane', [[HIGHWAY, -388], [-204, -388], [-204, -346]], 1882)),
  // ---- the railway age
  r('station-street', 'main', [[213, Z.s2e], [X.station, Z.s2e]], 1889),
  bare(r('moat-street', 'lane', [[X.moatStreet, -124], [X.moatStreet, -316]], 1890)),
  r('station-road', 'main', [[X.station, Z.shrine], [X.station, -BRIDGE]], 1889),
  r('station-road-south', 'main', [[X.station, BRIDGE], [X.station, 166]], 1924),
  bare(r('station-road-far', 'main', [[X.station, 166], [X.station, 372]], 1979)),
  bare(r('east-road', 'main', [[X.station, Z.east], [X.mill, Z.east]], 1895)),
  bare(r('east-road-2', 'main', [[X.mill, Z.east], [432, Z.east]], 1895)),
  bare(r('east-road-end', 'main', [[432, Z.east], [520, Z.east]], 1895, 1959)),
  bare(r('mill-road', 'lane', [[X.mill, -20], [X.mill, Z.shrine]], 1895)),
  // ---- the shore south of the river
  bare(r('shore-road', 'lane', [[-195, -20], [-195, -9]], 1934)),
  bare(r('shore-road-south', 'main', [[-195, 9], [-195, 30], [-186, 48], [-186, 166]], 1934)),
  bare(r('shore-road-far', 'main', [[-186, 166], [-178, 185], [-178, Z.ring]], 1988)),
  bare(r('south-lane-far', 'lane', [[-60, BRIDGE], [-60, 166]], 1650)),
  // ---- high growth and after
  bare(r('east-road-3', 'main', [[520, Z.east], [700, Z.east], [738, -108]], 1959)),
  bare(r('danchi-road', 'lane', [[X.mill, Z.danchi], [432, Z.danchi]], 1957)),
  bare(r('shinkansen-road', 'main', [[X.shink, Z.east], [X.shink, -245]], 1964)),
  bare(r('estate-lane-1', 'lane', [[X.mill, -285], [X.east, -285]], 1977)),
  bare(r('estate-lane-2', 'lane', [[X.mill, -325], [X.east, -325]], 1984)),
  bare(r('estate-lane-south', 'lane', [[HIGHWAY, 100], [190, 100]], 1979)),
  // ---- lanes of the large fields of 1970 to 1979
  bare(r('field-lane-1', 'lane', [[X.station, 372], [430, 384], [455, 386]], 1979)),
  bare(r('field-lane-2', 'lane', [[-178, 430], [84, 430]], 1974)),
  r('museum-path', 'path', [[450, Z.shrine], [466, -406], [466, -424]], 1997),
  bare(r('suburb-lane', 'lane', [[X.station, 53], [130, 53]], 1966)),
  bare(r('factory-road', 'lane', [[X.mill, 40], [X.mill, 166]], 1961)),
];
