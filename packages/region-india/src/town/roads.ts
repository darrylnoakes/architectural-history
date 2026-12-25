import type { Road } from '@ah/kit';
import { BENDS, FAR, LANES, X, Z } from './plan';

/*
 * The streets and roads, with their years.
 *
 * The oldest is the northern road along z -330, with the street from its gate to the landing (x -305).
 * The second town has the bazaar street (x 22) from the bridge of boats to the gate, and lanes that
 * bend (the first stretch of each is trodden out in the sultanate); footpaths cut between them. The civil lines have wide straight roads from 1803. Every road
 * ends at a bridge plot's edge (z 30 either side of the river) or on another road. The highway is
 * widened in 1999, so everything along it stands 8 m back from the first.
 */
const r = (id: string, kind: Road['kind'], pts: [number, number][], since?: number, until?: number): Road => {
  const road: Road = { id, kind, pts };
  if (since !== undefined) road.since = since;
  if (until !== undefined) road.until = until;
  return road;
};
const END = 30;
const bend = (z: number, x0: number, x1: number): [number, number][] => {
  const at = (x: number) => {
    for (let i = 0; i + 1 < BENDS.length; i++) {
      const [a, p] = BENDS[i];
      const [b, q] = BENDS[i + 1];
      if (x >= a && x <= b) return p + ((q - p) * (x - a)) / (b - a);
    }
    return 0;
  };
  return [x0, ...BENDS.map((k) => k[0]).filter((x) => x > x0 && x < x1), x1].map((x) => [x, z + at(x)]);
};
const NEW = 1560;

export const roads: Road[] = [
  // ---- the northern road, the emperors' road, the national highway
  r('imperial-road', 'main', [[-FAR, Z.highway], [FAR, Z.highway]], undefined, 1999),
  r('national-highway', 'highway', [[-FAR, Z.highway], [FAR, Z.highway]], 1999),
  // ---- the first town
  r('old-street', 'lane', [[X.landing, -END], [X.landing, Z.highway]], undefined, 700),
  r('old-street-late', 'path', [[X.landing, -END], [X.landing, Z.highway]], 700, 1610),
  r('old-street-mound', 'path', [[X.landing, -71], [X.landing, Z.highway]], 1610),
  r('landing-south', 'lane', [[X.landing, END], [X.landing, Z.south]], undefined, 1600),
  r('mound-w1', 'path', [[-402, -133], [X.landing, -133]], -260, 1330),
  r('mound-w2', 'path', [[-412, -80], [X.landing, -80]], undefined, 1480),
  r('mound-e1', 'path', [[X.landing, -165], [-226, -165]], -260, 1100),
  r('mound-e2', 'path', [[X.landing, -117], [-226, -117]], -300, 800),
  r('mound-e3', 'path', [[X.landing, -71], [-212, -71]]),
  r('mound-road', 'path', [[X.landing, -165], [-226, -165]], 1964),
  r('monument-path', 'path', [[-338.6, -124], [X.landing, -124]], 1906),
  r('temple-path', 'path', [[-240, Z.highway], [-240, -254]], -150),
  r('stupa-path', 'path', [[X.landing, -288], [-321, -288]], -240),
  // ---- the garrison town and the second town
  r('bazaar-street', 'main', [[X.bazaar, -END], [X.bazaar, Z.highway]], 1310),
  r('crossing-south', 'main', [[X.bazaar, END], [X.bazaar, Z.south]], 1570, 1900),
  r('fort-lane', 'lane', [[X.fortLane, -95], [X.fortLane, Z.highway]], 1206),
  r('fort-road', 'lane', [[-178, -95], [X.temple, -95]], 1240),
  r('river-lane', 'lane', [[-88, Z.river], [57, Z.river]], NEW),
  r('old-mosque-lane', 'lane', [[X.fortLane, -166], [X.bazaar, -166]], 1206),
  r('madrasa-lane', 'lane', [[X.fortLane, -240], [X.bazaar, -240]], 1206),
  r('old-mosque-path', 'path', [[-50, -166], [-50, -240]], 1206),
  r('weavers-lane', 'lane', [[X.fortLane, -131], [X.temple, -131]], 1206),
  r('red-temple-lane', 'lane', [[X.temple, Z.river], [X.temple, -166]], NEW),
  r('mansion-lane', 'lane', [[X.temple, -105], [X.bazaar, -105]], 1600),
  ...LANES.map((z, i) => r(`lane-${i + 1}`, 'lane', bend(z, X.bazaar, X.bank), [1640, 1640, 1560, 1560, 1600][i])),
  // the qasba's lanes, trodden out along the same lines before the town grew east
  r('qasba-lane-3', 'lane', bend(LANES[2], X.bazaar, 124), 1255, NEW),
  r('qasba-lane-2', 'lane', bend(LANES[1], X.bazaar, 116), 1320, 1640),
  r('qasba-lane-4', 'lane', bend(LANES[3], X.bazaar, 124), 1345, NEW),
  r('qasba-lane-1', 'lane', bend(LANES[0], X.bazaar, 116), 1395, 1640),
  r('qasba-lane-5', 'lane', bend(LANES[4], X.bazaar, 116), 1420, 1600),
  r('qasba-cut', 'path', [[116, -70], [116, -258]], 1450, 1600),
  r('cut-1', 'path', [[116, -70], [116, -258]], 1600),
  r('cut-2', 'path', [[116, Z.river], [116, -70]], 1600),
  r('bank-road', 'main', [[X.bank, Z.highway], [X.bank, -66], [X.rail, -46], [X.rail, -END]], 1700),
  r('bank-road-south', 'main', [[X.rail, END], [X.rail, 46], [X.bank, 66], [X.bank, FAR]], 1884),
  r('south-lane', 'path', [[-460, Z.south], [540, Z.south]], -580, 2008),
  r('south-lane-west', 'path', [[-460, Z.south], [X.bank, Z.south]], 2008),
  r('south-lane-east', 'path', [[X.bridge, Z.south], [540, Z.south]], 2008),
  r('crossing-far', 'path', [[X.bazaar, Z.south], [X.bazaar, FAR]], 1570),
  r('west-lane', 'path', [[-520, Z.highway], [-520, -80]], 90, 1760),
  r('west-lane-late', 'path', [[-480, Z.highway], [-480, -250], [-520, -222], [-520, -80]], 1760),
  r('sarai-lane', 'lane', [[X.sarai, Z.highway], [X.sarai, Z.canalLane]], 1330),
  r('tank-lane', 'lane', [[X.tankLane, Z.highway], [X.tankLane, Z.canalLane]], 1760),
  r('north-lane', 'path', [[-560, Z.canalLane], [360, Z.canalLane]], 100),
  r('north-track', 'path', [[-120, Z.highway], [-120, Z.canalLane]], 100, 1500),
  // ---- the civil station
  r('mall', 'main', [[X.bank, Z.mall], [640, Z.mall]], 1803),
  r('civil-road', 'main', [[X.civil, Z.highway], [X.civil, -36]], 1803),
  r('company-road', 'lane', [[X.civil, Z.civil], [X.canton, Z.civil]], 1806),
  r('bridge-road-old', 'main', [[X.bridge, Z.highway], [X.bridge, Z.civil]], 1806),
  r('cantonment-road', 'main', [[X.canton, Z.highway], [X.canton, -60]], 1806),
  // ---- the railway age
  r('station-road', 'main', [[X.sarai, Z.station], [198, Z.station]], 1871),
  r('mill-road', 'lane', [[X.sarai, Z.mill], [X.colony, Z.mill]], 1885),
  // ---- after 1947
  r('colony-road', 'lane', [[X.colony, Z.mill], [X.tankLane, Z.mill]], 1949),
  r('colony-lane', 'lane', [[X.colony, Z.highway], [X.colony, Z.mill]], 1949),
  r('bridge-road', 'main', [[X.bridge, Z.civil], [X.bridge, -END]], 1962),
  r('bridge-road-south', 'main', [[X.bridge, END], [X.bridge, Z.express]], 1962),
  r('estate-road', 'main', [[X.bridge, Z.highway], [X.bridge, Z.canalLane], [360, Z.canalLane]], 1967),
  r('estate-lane', 'main', [[X.bridge, Z.estate], [660, Z.estate]], 1967),
  // ---- after 1991
  r('new-colony-lane', 'lane', [[X.sarai, -540], [-112, -540]], 1994),
  r('expressway-west', 'highway', [[-FAR, Z.express], [113.2, Z.express]], 2012),
  r('expressway-east', 'highway', [[156.8, Z.express], [530, Z.express], [585, 316], [628, 282], [652, 232], [X.express, 176], [X.express, END]], 2012),
  r('expressway-north', 'highway', [[X.express, -END], [X.express, -90], [672, -146], [706, -196], [FAR, -232]], 2012),
];
