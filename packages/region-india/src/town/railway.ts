import { Bag } from '../lineages/gate/shared';
import { P, mix, type Builder, type SiteProp } from '@ah/kit';
import { STATION, TRACK, X, Z } from './plan';

/*
 * The railway: a single metre-gauge line of 1875, east and west along z -480; two broad-gauge tracks
 * from 1904, when the main line comes; and the branch of 1884, south along x 215 over the iron bridge.
 * The station plot draws its own length of track. On the bridge and at its two ends the rails lie in
 * the road. The branch is closed in 2007, relaid to the broad gauge and opened again in 2009; its wires are of 2020.
 */
type P2 = [number, number];
const TOP = 0.43;
/** Where the lines leave the map: past the haze. */
const FAR = 1040;
const BALLAST = mix(mix(P.gravel, P.concreteDark, 0.3), P.oakDark, 0.25);
const flat = { jitter: false } as const;

function track(b: Builder, a: P2, c: P2, gauge: number, sunk = false): void {
  // (far from the town the sleepers are left out: nobody comes near enough to count them)
  if (!sunk && Math.abs(a[1] - c[1]) < 1 && Math.abs(c[0] - a[0]) > 400) {
    const s = Math.sign(c[0] - a[0]);
    const near = Math.abs(a[0]) < Math.abs(c[0]) ? a : c;
    const mid: P2 = [near[0] + (near === a ? s : -s) * 380, near[1]];
    track(b, near, mid, gauge);
    plain(b, mid, near === a ? c : a, gauge);
    return;
  }
  const L = Math.hypot(c[0] - a[0], c[1] - a[1]);
  b.group({ at: [(a[0] + c[0]) / 2, 0, (a[1] + c[1]) / 2], rotY: Math.atan2(c[0] - a[0], c[1] - a[1]) }, () => {
    if (!sunk) b.box(gauge + 1.3, 0.24, L + 0.3, BALLAST, flat);
    for (const s of [-1, 1]) b.box(0.08, sunk ? 0.12 : 0.17, L, P.steel, { at: [(s * gauge) / 2, sunk ? 0 : 0.24, 0], ...flat });
    if (!sunk) {
      // (a sleeper shows its top and its two long sides)
      const T = new Bag();
      const w = gauge / 2 + 0.45;
      for (let z = -L / 2 + 0.5; z < L / 2; z += 2.4) {
        T.quad([-w, 0.28, z + 0.13], [w, 0.28, z + 0.13], [w, 0.28, z - 0.13], [-w, 0.28, z - 0.13]);
        T.quad([-w, 0.22, z + 0.13], [w, 0.22, z + 0.13], [w, 0.28, z + 0.13], [-w, 0.28, z + 0.13]);
        T.quad([w, 0.22, z - 0.13], [-w, 0.22, z - 0.13], [-w, 0.28, z - 0.13], [w, 0.28, z - 0.13]);
      }
      T.add(b, P.oakDark);
    }
  });
}
function plain(b: Builder, a: P2, c: P2, gauge: number): void {
  const w = Math.abs(c[0] - a[0]);
  const at = (a[0] + c[0]) / 2;
  b.box(w, 0.24, gauge + 1.3, BALLAST, { at: [at, 0, a[1]], ...flat });
  for (const s of [-1, 1]) b.box(w, 0.17, 0.08, P.steel, { at: [at, 0.24, a[1] + (s * gauge) / 2], ...flat });
}
/** Roads over the line on the level: x, half the width, since, until. */
const CROSSINGS: { id: string; x: number; half: number; since: number }[] = [
  { id: 'sarai', x: X.sarai, half: 3.2, since: 1875 },
  { id: 'tank', x: X.tankLane, half: 3.2, since: 1875 },
  { id: 'estate', x: X.bridge, half: 4.4, since: 1967 },
];
const DECK = mix(P.oakDark, P.earth, 0.3);

const line = (id: string, since: number, until: number | undefined, tracks: [number, P2[]][], gauge: number): SiteProp => {
  const p: SiteProp = {
    id,
    since,
    build(b) {
      for (const [z, runs] of tracks) for (const [x0, x1] of runs) track(b, [x0, z], [x1, z], gauge);
    },
  };
  if (until !== undefined) p.until = until;
  return p;
};
const crossing = (c: (typeof CROSSINGS)[number], since: number, until: number | undefined, zs: number[], gauge: number): SiteProp => {
  const p: SiteProp = {
    id: `railway-crossing-${c.id}-${since}`,
    since,
    build(b) {
      const mid = (zs[0] + zs[zs.length - 1]) / 2;
      const w = Math.abs(zs[0] - zs[zs.length - 1]) / 2 + gauge / 2 + 1.1;
      b.box(c.half * 2, TOP - 0.03, w * 2, DECK, { at: [c.x, 0, mid], ...flat });
      for (const s of [-1, 1]) for (const [d, h] of [[0.4, 0.28], [1.1, 0.14]]) b.box(c.half * 2, h, 0.8, DECK, { at: [c.x, 0, mid + s * (w + d)], ...flat });
      // the gates: striped bars standing open beside the road
      const g = P.white;
      for (const s of [-1, 1]) {
        b.box(0.22, 1.5, 0.22, P.lakhauri, { at: [c.x + s * (c.half + 0.6), 0, mid + s * (w + 2)], ...flat });
        b.beam([c.x + s * (c.half + 0.6), 1.2, mid + s * (w + 2)], [c.x + s * (c.half + 0.6), 1.2 + (since > 1950 ? 5.5 : 0), mid + s * (w + 2 + (since > 1950 ? 1 : 5.5))], 0.1, 0.14, g, flat);
      }
    },
  };
  if (until !== undefined) p.until = until;
  return p;
};

/** The branch: from the station's east end round to the river, and on beyond it. */
const curve = (z: number): P2[] => [[STATION.x + 40, z], [172, z + 0.6], [190, z + 4.6], [204, z + 13], [212, z + 25], [X.rail, z + 40], [X.rail, -46]];
const branch = (id: string, since: number, until: number | undefined, z: number, x0: number, gauge = 1): SiteProp => {
  const p: SiteProp = {
    id,
    since,
    build(b) {
      const pts = curve(z);
      pts[0] = [x0, z];
      for (let i = 0; i + 1 < pts.length; i++) track(b, pts[i], pts[i + 1], gauge);
      // the highway and the Mall are crossed on the level; by the bridge the rails lie in the road
      for (const [cz, h] of [[Z.highway, 7.4], [Z.mall, 4.2]]) b.box(5.4, TOP - 0.03, h * 2, DECK, { at: [X.rail, 0, cz], ...flat });
      track(b, [X.rail, -46], [X.rail, -30.4], gauge, true);
    },
  };
  if (until !== undefined) p.until = until;
  return p;
};

/** Beyond the river the line goes on to the south, over low fields. */
const south = (id: string, since: number, until: number | undefined, gauge: number): SiteProp => {
  const p: SiteProp = {
    id,
    since,
    build(b) {
      track(b, [X.rail, 30.4], [X.rail, 46], gauge, true);
      track(b, [X.rail, 46], [X.rail, 420], gauge);
      track(b, [X.rail, 420], [X.rail + 10, 560], gauge);
      track(b, [X.rail + 10, 560], [X.rail + 60, 780], gauge);
      track(b, [X.rail + 60, 780], [X.rail + 160, FAR], gauge);
    },
  };
  if (until !== undefined) p.until = until;
  return p;
};
const branchWires: SiteProp = {
  id: 'catenary-branch',
  since: 2020,
  build(b) {
    for (const [z0, z1] of [[-430, -46], [60, 560]]) {
      for (let z = z0 + 8; z < z1; z += 50) {
        if (Math.abs(z - Z.highway) < 12 || Math.abs(z - Z.mall) < 9 || Math.abs(z - 346) < 24) continue;
        b.box(0.22, 6.9, 0.22, P.steel, { at: [X.rail + 2.7, 0, z], ...flat });
        b.box(3, 0.1, 0.1, P.steel, { at: [X.rail + 1.3, 6.4, z], ...flat });
      }
      for (const y of [5.5, 6.3]) b.box(0.04, 0.04, z1 - z0 - (z0 > 0 ? 140 : 0), P.black, { at: [X.rail, y, (z0 + z1 - (z0 > 0 ? 140 : 0)) / 2], ...flat });
    }
  },
};

const poles: SiteProp = {
  id: 'railway-telegraph',
  since: 1876,
  until: 1995,
  build(b) {
    for (let x = -FAR + 15; x < FAR; x += 45) {
      if (Math.abs(x - STATION.x) < 60 || CROSSINGS.some((c) => Math.abs(x - c.x) < 6) || Math.abs(x + 209) < 3) continue;
      b.cyl(0.1, 6.4, P.oakDark, { at: [x, 0, STATION.z - 13.6], segs: 5, ...flat });
      for (const y of [5.4, 6]) b.box(0.1, 0.1, 1.5, P.oakDark, { at: [x, y, STATION.z - 13.6], ...flat });
    }
  },
};
const catenary: SiteProp = {
  id: 'catenary',
  since: 1985,
  build(b) {
    const mid = (TRACK.near + TRACK.far) / 2;
    for (let x = -FAR + 20; x < FAR; x += 50) {
      if (Math.abs(x - STATION.x) < 48 || CROSSINGS.some((c) => Math.abs(x - c.x) < 7) || Math.abs(x - 232) < 12) continue;
      for (const s of [-1, 1]) b.box(0.24, 7, 0.24, P.steel, { at: [x, 0, mid + s * 4.7], ...flat });
      b.box(0.2, 0.3, 9.6, P.steel, { at: [x, 6.7, mid], ...flat });
    }
    for (const [x0, x1] of [[-FAR, STATION.x - 40], [STATION.x + 40, FAR]]) for (const z of [TRACK.near, TRACK.far]) for (const y of [5.6, 6.5]) b.box(x1 - x0, 0.04, 0.04, P.black, { at: [(x0 + x1) / 2, y, z], ...flat });
  },
};

export const railProps: SiteProp[] = [
  line('railway-first', 1875, 1904, [[TRACK.first, [[-FAR, STATION.x - 23], [STATION.x + 23, FAR]]]], 1),
  line('railway-main', 1904, undefined, [[TRACK.near, [[-FAR, STATION.x - 40], [STATION.x + 40, FAR]]], [TRACK.far, [[-FAR, STATION.x - 40], [STATION.x + 40, FAR]]]], 1.676),
  branch('railway-branch-first', 1884, 1904, TRACK.first, STATION.x + 30),
  branch('railway-branch', 1904, 2007, TRACK.near, STATION.x + 40),
  branch('railway-branch-broad', 2009, undefined, TRACK.near, STATION.x + 40, 1.676),
  south('railway-branch-south', 1884, 2007, 1),
  south('railway-branch-south-broad', 2009, undefined, 1.676),
  ...CROSSINGS.slice(0, 2).flatMap((c) => [crossing(c, 1875, 1904, [TRACK.first], 1), crossing(c, 1904, undefined, [TRACK.near, TRACK.far], 1.676)]),
  crossing(CROSSINGS[2], 1967, 2000, [TRACK.near, TRACK.far], 1.676),
  { id: 'railway-siding', since: 1886, until: 1996, build: (b) => track(b, [-110, -471], [-10, -471], 1.2) },
  poles,
  catenary,
  branchWires,
];
