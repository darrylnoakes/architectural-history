import { P, mix, tipTruck, utilityPole, type Builder, type SiteProp } from '@ah/kit';
import { Bag } from '../lineages/gate/shared';
import { X, Z, bend, cornicheZ, ground } from './plan';

/*
 * The railway of 1897: a single line of standard gauge from the east along z 126.7, on the level between
 * the town and the desert; west of the temple it turns north on a curve of 150 m and climbs an embankment
 * across the fields to the bridge, whose rails lie 4.76 m up at its two ends; beyond the river it comes down
 * again and turns west along the desert. From 1985 there is a second track through the station. The
 * station plot draws its own length of both.
 *
 * With it come the telegraph, the narrow gauge that brings cane to the sugar factory, and since the High
 * Dam the pylons along the fields.
 */
type P2 = [number, number];
const RAIL = 0.43;
const BALLAST = mix(mix(P.gravel, P.desertGravel, 0.5), P.concreteDark, 0.2);
const EARTH = mix(P.desertGravel, P.nileMud, 0.35);
const flat = { jitter: false } as const;
export const STATION = { x: 225, z: 120.3 };

interface Pt {
  x: number;
  z: number;
  /** Height of the ground the ballast lies on. */
  y: number;
}
const arc = (cx: number, cz: number, r: number, a0: number, a1: number, n: number): P2[] => Array.from({ length: n + 1 }, (_, i) => {
  const a = a0 + ((a1 - a0) * i) / n;
  return [cx + Math.cos(a) * r, cz + Math.sin(a) * r] as P2;
});
const level = (l: P2[], y: (x: number, z: number) => number): Pt[] => l.map(([x, z]) => ({ x, z, y: y(x, z) }));
const up = (z: number) => 4.33 * Math.min(1, Math.max(0, (-38 - z) / 215));
const Y0 = 0.02;
const EASTERN: Pt[] = level(bend([[1400, 112], [1150, 134], [900, 141], [700, 136], [600, 128.5], [540, Z.rail], [500, Z.rail]], 26).concat([[STATION.x + 27, Z.rail]]), (x, z) => ground(x, z) + Y0);
const CURVE: P2[] = arc(-305, Z.rail - 150, 150, Math.PI / 2, Math.PI, 14);
const WESTERN: Pt[] = level([[STATION.x - 27, Z.rail], ...CURVE], () => Y0);
const CLIMB: Pt[] = level([[X.bridge, Z.rail - 150], ...[-38, -60, -90, -120, -150, -174].map((z): P2 => [X.bridge, z])], (_x, z) => Y0 + up(z));
const TO_BRIDGE: Pt[] = level([-186, -215, -253, -275].map((z): P2 => [X.bridge, z]), (_x, z) => Y0 + up(z));
// (beyond the bridge it bends north with the inside of the river's next curve)
const BEYOND: Pt[] = bend([[X.bridge, -425], [X.bridge, -470], [-462, -520], [-500, -610], [-570, -730], [-690, -900], [-820, -1080]], 22).map(([x, z]) => ({ x, z, y: Math.max(ground(x, z) + 0.05, 4.33 - ((-425 - z) / 75) * 0.5) }));

/** A line of track through its points: ballast, sleepers in twos, rails, and the embankment under it where it is raised. */
function track(b: Builder, pts: Pt[], gauge: number, o?: { ballast?: boolean; foot?: number }): void {
  const [B, S, R, T] = [new Bag(), new Bag(), new Bag(), new Bag()];
  const g = gauge / 2;
  const w = gauge < 1 ? 0.8 : 1.55;
  const h = gauge < 1 ? 0.06 : 0.18;
  const n = pts.length;
  const dir = pts.map((_, i) => {
    const [p, q] = [pts[Math.max(0, i - 1)], pts[Math.min(n - 1, i + 1)]];
    const l = Math.hypot(q.x - p.x, q.z - p.z);
    return [(q.x - p.x) / l, (q.z - p.z) / l];
  });
  const at = (i: number, s: number, y: number): [number, number, number] => [pts[i].x - dir[i][1] * s, pts[i].y + y, pts[i].z + dir[i][0] * s];
  const strip = (K: Bag, i: number, sec: P2[]) => {
    for (let k = 0; k + 1 < sec.length; k++) K.quad(at(i, sec[k + 1][0], sec[k + 1][1]), at(i + 1, sec[k + 1][0], sec[k + 1][1]), at(i + 1, sec[k][0], sec[k][1]), at(i, sec[k][0], sec[k][1]));
  };
  for (let i = 0; i + 1 < n; i++) {
    if (o?.ballast !== false) strip(B, i, [[-w, 0], [-w + 0.25, h], [w - 0.25, h], [w, 0]]);
    for (const s of [-g, g]) strip(R, i, [[s - 0.05, h], [s - 0.05, h + 0.25], [s + 0.05, h + 0.25], [s + 0.05, h]]);
    const L = Math.hypot(pts[i + 1].x - pts[i].x, pts[i + 1].z - pts[i].z);
    const m = Math.floor(L / 2.6);
    const [ux, uz] = [(pts[i + 1].x - pts[i].x) / L, (pts[i + 1].z - pts[i].z) / L];
    for (let k = 0; k < m; k++) {
      const t = ((k + 0.5) / m) * L;
      const y = pts[i].y + ((pts[i + 1].y - pts[i].y) * t) / L + h + 0.05;
      const p = (a: number, s: number): [number, number, number] => [pts[i].x + ux * (t + a) - uz * s, y, pts[i].z + uz * (t + a) + ux * s];
      const e = gauge * 0.85;
      S.quad(p(-0.14, -e), p(-0.14, e), p(0.14, e), p(0.14, -e));
    }
    // the embankment
    const ha = pts[i].y - ground(pts[i].x, pts[i].z);
    const hb = pts[i + 1].y - ground(pts[i + 1].x, pts[i + 1].z);
    if (Math.max(ha, hb) > 0.12) {
      const sec = (j: number, d: number): [number, number, number][] => [at(j, -3.3 - d * 0.78, -d - 0.05), at(j, -3.3, 0), at(j, 3.3, 0), at(j, 3.3 + d * 0.78, -d - 0.05)];
      const [A, C] = [sec(i, Math.max(0, ha)), sec(i + 1, Math.max(0, hb))];
      for (let k = 0; k < 3; k++) T.quad(A[k + 1], C[k + 1], C[k], A[k]);
      for (const [E, on] of [[A, i === 0], [C, i === n - 2]] as const) if (on) {
        T.quad(E[0], E[1], E[2], E[3]);
        T.quad(E[3], E[2], E[1], E[0]);
      }
    }
  }
  T.add(b, EARTH);
  B.add(b, BALLAST);
  S.add(b, P.oakDark);
  R.add(b, P.steel);
}
const flatTrack = (b: Builder, l: P2[], gauge: number, ballast = true) => track(b, level(l, (x, z) => ground(x, z) + 0.02), gauge, { ballast });

/** Over the canal: a deck of two iron girders on abutments of brick. */
const canalBridge = (b: Builder) => {
  const y0 = Y0 + up(-174);
  const [zm, L] = [(-174 - 186) / 2, 12.4];
  for (const s of [-1, 1]) {
    b.box(6.8, y0 + 0.4, 1.4, P.redBrickInfill, { at: [X.bridge, -0.45, zm + s * 6.4], ...flat });
    b.box(0.3, 1.1, L, P.castIron, { at: [X.bridge + s * 1.7, y0 - 0.5, zm], ...flat });
    b.box(0.08, 0.17, L, P.steel, { at: [X.bridge + s * 0.7175, y0 + 0.26, zm], ...flat });
  }
  b.box(3.3, 0.12, L, P.oakDark, { at: [X.bridge, y0 + 0.14, zm], ...flat });
};

const PLANK = mix(P.oakDark, P.desertGravel, 0.45);
/** Roads over the line on the level: x, half the road's width, since. */
const CROSSINGS: [string, number, number, number, number | undefined][] = [
  ['dike', X.dike, 1.6, 1897, undefined], ['west', X.west, 1.6, 1897, 1985], ['west', X.west, 4, 1985, undefined], ['south', X.main, 3.4, 1897, undefined], ['avenue', X.avenue, 1.6, 1897, undefined], ['barrage', X.barrage, 5, 1930, undefined],
];
const crossing = ([id, x, half, since, until]: (typeof CROSSINGS)[number]): SiteProp => {
  const p: SiteProp = {
    id: `railway-crossing-${id}-${since}`,
    since,
    build(b) {
      const wide = half > 2;
      b.box(half * 2, RAIL - 0.04, 3.4, PLANK, { at: [x, 0, Z.rail], ...flat });
      for (const s of [-1, 1]) for (const [d, h] of [[2.1, 0.28], [2.9, 0.15]]) b.box(half * 2, h, 0.8, PLANK, { at: [x, 0, Z.rail + s * d], ...flat });
      if (!wide) return;
      const late = since > 1950;
      for (const s of [-1, 1]) {
        const px = x + s * (half + 0.9);
        b.box(0.22, 1.3, 0.22, P.whitewash, { at: [px, 0, Z.rail + s * 4.6], ...flat });
        b.beam([px, 1.15, Z.rail + s * 4.6], late ? [px - s * 0.6, 5.6, Z.rail + s * 4.6] : [px + s * 0.3, 1.2, Z.rail + s * 9.8], 0.1, 0.12, P.whitewash, flat);
      }
      if (late || id === 'south') b.box(2, 2.3, 2, mix(P.stuccoIvory, P.desertSand, 0.3), { at: [x + half + 3.2, 0, Z.rail - 5], ...flat });
    },
  };
  if (until !== undefined) p.until = until;
  return p;
};
const westRoadCrossing: SiteProp = {
  id: 'railway-crossing-fields',
  since: 1897,
  build(b) {
    b.box(3.4, RAIL - 0.04, 3.6, PLANK, { at: [X.bridge, 0, Z.westRoad], ...flat });
    for (const s of [-1, 1]) b.box(1, 0.2, 3.4, PLANK, { at: [X.bridge + s * 2.1, 0, Z.westRoad], ...flat });
  },
};

const LINE: Pt[][] = [EASTERN, WESTERN, CLIMB, TO_BRIDGE, BEYOND];
/** The line from east to west as points, and the height of its rails at the bank west of the town. */
export const railLine: P2[] = LINE.flat().map((p): P2 => [p.x, p.z]);
export const railTop = (z: number): number => Y0 + up(z) + RAIL;
const telegraph: SiteProp = {
  id: 'telegraph-poles',
  since: 1897,
  until: 1995,
  build(b) {
    const T = new Bag();
    for (let x = -300; x < 700; x += 46) {
      if (Math.abs(x - STATION.x) < 36 || CROSSINGS.some((c) => Math.abs(x - c[1]) < 7)) continue;
      b.cyl(0.1, 6.2, P.palmLog, { at: [x, 0, Z.rail + 7.4], segs: 5, ...flat });
      for (const y of [5.2, 5.8]) b.box(0.1, 0.1, 1.4, P.palmLog, { at: [x, y, Z.rail + 7.4], ...flat });
    }
    T.add(b, P.black);
  },
};

const NG = 0.6;
/** (it crosses the canal road where that road, since 1945, has not yet begun to climb the railway's bank) */
const CX = -400;
const CANE: P2[] = [[-377, -251.4], [-380, -251], ...arc(-380, -231, 20, -Math.PI / 2, -Math.PI, 5), [CX, -189.5]];
const CANE2: P2[] = [[CX, -170.5], [CX, -106], [CX, -94], [CX, -44]];
const cane: SiteProp = {
  id: 'railway-cane',
  since: 1896,
  build(b) {
    flatTrack(b, CANE, NG, false);
    flatTrack(b, CANE2, NG, false);
    // its bridge over the canal, and planks where it crosses the roads
    b.box(1.9, 0.3, 19, P.castIron, { at: [CX, -0.26, Z.canal], ...flat });
    b.box(1.9, 0.3, 8, P.castIron, { at: [CX, -0.29, -100], ...flat });
    for (const s of [-1, 1]) b.box(0.07, 0.25, 19, P.steel, { at: [CX + s * NG / 2, 0.06, Z.canal], ...flat });
    for (const [z, h] of [[-217, 5.4], [Z.canalRoad, 4]]) b.box(2.4, 0.2, h * 2, PLANK, { at: [CX, 0, z], ...flat });
    flatTrack(b, [[-293, -248.6], [-284, -248.6]], NG, false);
    // wagons of cane by the fields: the truck's load is painted green
    for (const z of [-60, -112]) tipTruck(b, [CX, 0.05, z], 0, { n: 3, track: 1, load: P.caneGreen });
  },
};

/** Lattice pylons of the high-voltage line from the dam, along the fields and to the smelter. */
const pylon = (b: Builder, x: number, z: number, y: number, h: number, alongX: boolean) => {
  const c = P.steel;
  b.group({ at: [x, y, z], rotY: alongX ? 0 : Math.PI / 2 }, () => {
    for (const s of [-1, 1]) for (const t of [-1, 1]) b.beam([s * 1.7, 0, t * 1.7], [s * 0.35, h, t * 0.35], 0.16, 0.16, c, flat);
    for (let i = 0; i < 4; i++) {
      const [a, d] = [(h * i) / 4, (h * (i + 1)) / 4];
      const r = (y1: number) => 1.7 - (1.35 * y1) / h;
      for (const t of [-1, 1]) {
        b.beam([-r(a), a, t * r(a)], [r(d), d, t * r(d)], 0.09, 0.09, c, flat);
        b.beam([t * r(a), a, r(a)], [t * r(d), d, -r(d)], 0.09, 0.09, c, flat);
      }
    }
    for (const [yy, w] of [[h * 0.72, 4.6], [h * 0.86, 3.7], [h * 0.99, 2.8]]) b.box(0.3, 0.25, w * 2, c, { at: [0, yy, 0], ...flat });
  });
};
const span = (b: Builder, a: [number, number, number], c: [number, number, number], h: number, alongX: boolean) => {
  const N = 3;
  for (const [yy, w] of [[h * 0.72, 4.4], [h * 0.86, 3.5], [h * 0.99, 2.6]])
    for (const s of [-1, 1]) {
      const p = (t: number): [number, number, number] => [a[0] + (c[0] - a[0]) * t + (alongX ? 0 : s * w), a[1] + (c[1] - a[1]) * t + yy - 0.8 - 5 * 4 * t * (1 - t) * 0.7, a[2] + (c[2] - a[2]) * t + (alongX ? s * w : 0)];
      for (let i = 0; i < N; i++) b.beam(p(i / N), p((i + 1) / N), 0.05, 0.05, P.castIron, flat);
    }
};
const pylons: SiteProp = {
  id: 'pylons',
  since: 1967,
  build(b) {
    const at: [number, number][] = [];
    for (let x = -640; x <= 760; x += 100) at.push([x, 160]);
    at.forEach(([x, z], i) => {
      const y = ground(x, z);
      pylon(b, x, z, y - 0.2, 24, true);
      if (i) span(b, [at[i - 1][0], ground(at[i - 1][0], z), z], [x, y, z], 24, true);
    });
  },
};
const streetPoles: SiteProp = {
  id: 'poles-electric',
  since: 1935,
  build(b) {
    for (const [x0, x1, line, side] of [[-150, 460, () => Z.railStreet, 6.2], [-250, 460, cornicheZ, -6.3], [216, 460, () => Z.new, 5.2]] as const)
      for (let x = x0; x < x1; x += 57) {
        if ([X.main, X.avenue, X.second, X.west, X.foot, X.barrage].some((c) => Math.abs(x - c) < 8) || (line === cornicheZ && Math.abs(x + 110) < 8)) continue;
        const z = line(x);
        utilityPole(b, 'concrete', [x, ground(x, z + side), z + side], Math.PI / 2, { h: 8.5, wires: 0, lamp: true });
      }
  },
};

export const railProps: SiteProp[] = [
  {
    id: 'railway-main',
    since: 1897,
    build(b) {
      for (const l of LINE) track(b, l, 1.435);
    },
  },
  { id: 'railway-bridge-canal', since: 1897, build: canalBridge },
  {
    id: 'railway-loop',
    since: 1985,
    build(b) {
      const z = Z.rail2;
      flatTrack(b, [[STATION.x + 27, z], [STATION.x + 62, z], [STATION.x + 96, Z.rail]], 1.435);
      flatTrack(b, [[STATION.x - 27, z], [STATION.x - 62, z], [STATION.x - 96, Z.rail]], 1.435);
    },
  },
  ...CROSSINGS.map(crossing),
  westRoadCrossing,
  telegraph,
  cane,
  pylons,
  streetPoles,
];
