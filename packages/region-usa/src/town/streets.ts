import { P, tint, type SiteProp } from '@ah/kit';
import { ROAD_EAST, THIRD_Z, beside, shifted, stations, type P2 } from './plan';
import { roads } from './roads';
import { Layers, between, carAge, frame, parked, rng, tree, wagon, type Fr } from './small';
import { freeIn, onHighway } from './taken';

/*
 * What stands and moves in the streets: the square with its pump, flag and monument, lamps (gas, then bulbs, then cobra heads), poles and wires, the trolley,
 * shade trees, wagons, and cars at the kerb that change with the decade.
 */
type Lie = (x: number, z: number) => number;
const street = (id: string): P2[] => roads.find((q) => q.id === id)!.pts;
/** A stretch of a street, from one station to another, with a point every dozen metres so that it keeps to the ground. */
export function stretch(pts: readonly P2[], from = 0, to = Infinity, step = 12): P2[] {
  const L = pts.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);
  const end = Math.min(L, to);
  const n = Math.max(1, Math.round((end - from) / step));
  return Array.from({ length: n + 1 }, (_, i) => {
    const p = stations(pts, 1e6, Math.min(L - 0.01, Math.max(0.01, from + ((end - from) * i) / n)))[0];
    return [p.x, p.z];
  });
}

const layered = (id: string, since: number, until: number | undefined, fn: (L: Layers, lie: Lie, r: () => number) => void): SiteProp => ({
  id,
  since,
  ...(until === undefined ? {} : { until }),
  build(b, ground) {
    const L = new Layers();
    fn(L, ground, rng(since + id.length));
    L.add(b);
  },
});

// ------------------------------------------------------------------ lamps

/** [x, z, way it faces]. */
const lampSpots: [number, number, number][] = [];
for (const z of [-196, -164, -132, -100, -68, -44, 44, 64, 90, 146]) lampSpots.push([4.8, z, -Math.PI / 2]);
for (const z of [-180, -148, -116, -84, -52, 54, 80, 140, 158]) lampSpots.push([-4.8, z, Math.PI / 2]);
for (const x of [-196, -164, -132, -100, -68, -44, 44, 70, 114, 140, 172, 204]) lampSpots.push([x, 4.8, Math.PI]);
for (const x of [-180, -148, -116, -84, -52, 56, 92, 124, 156, 188]) lampSpots.push([x, -4.8, 0]);
for (const [x, z] of [[-34, -34], [34, -34], [-34, 34], [34, 34]]) lampSpots.push([x, z, Math.atan2(-x, -z)]);

function gas(L: Layers, f: Fr): void {
  L.stem(P.castIron, f(0, 0, 0), f(0, 3.1, 0), 0.09, 0.05, 4);
  L.stem(P.windowLit, f(0, 3.1, 0), f(0, 3.6, 0), 0.12, 0.2, 4);
  L.stem(P.castIron, f(0, 3.6, 0), f(0, 3.85, 0), 0.25, 0.02, 4);
}
/** An electric lamp of the 1890s: a bulb under a dished reflector, hung from a scrolled arm on an iron post. */
function pendant(L: Layers, f: Fr): void {
  L.stem(P.castIron, f(0, 0, 0), f(0, 4.6, 0), 0.1, 0.06, 4);
  L.wire(P.castIron, f(0, 4.4, 0), f(0, 4.75, 1.1), 0.04);
  L.stem(0x3a4a42, f(0, 4.45, 1.1), f(0, 4.7, 1.1), 0.34, 0.06, 5);
  L.stem(P.windowLit, f(0, 4.28, 1.1), f(0, 4.45, 1.1), 0.05, 0.13, 4);
}
/** The iron standards with a globe of milk glass that towns put up along their best streets in the 1910s: the White Way. */
function globe(L: Layers, f: Fr): void {
  const C = 0x35443c;
  L.stem(C, f(0, 0, 0), f(0, 0.7, 0), 0.26, 0.14, 6);
  L.stem(C, f(0, 0.7, 0), f(0, 3.5, 0), 0.11, 0.08, 6);
  L.stem(0xf6ecd0, f(0, 3.5, 0), f(0, 3.85, 0), 0.12, 0.27, 6);
  L.stem(0xf6ecd0, f(0, 3.85, 0), f(0, 4.25, 0), 0.27, 0.08, 6);
}
/** The bent arm and flat head of a lamp of the 1950s and after. */
function cobra(L: Layers, f: Fr, h = 8): void {
  L.stem(0x9aa0a2, f(0, 0, 0), f(0, h, 0), 0.1, 0.06, 4);
  L.wire(0x9aa0a2, f(0, h, 0), f(0, h + 0.35, 1.9), 0.05);
  const g = frame(...f(0, h + 0.25, 2.2), 0);
  L.box(0xd9d9cf, g, -0.22, 0.22, 0, 0.14, -0.22, 0.22);
  L.of(P.windowLit).quad(g(-0.2, -0.02, -0.2), g(0.2, -0.02, -0.2), g(0.2, -0.02, 0.2), g(-0.2, -0.02, 0.2));
}
/** Lamps along the lesser streets, one every 40 m, on alternate sides. */
const LESSER = ['second-street', 'west-street', 'walnut-street', 'walnut-street-west', 'walnut-street-east', 'third-street-north', 'race-street', 'second-street-north', 'west-street-north', 'college-avenue', 'front-street-west', 'front-street-east', 'third-street', 'fourth-street', 'fifth-street', 'polk-street', 'webster-street', 'works-street', 'mill-street', 'furnace-street', 'forge-street', 'highland-avenue', 'summit-street', 'race-street-north', 'west-street-hill', 'sycamore-lane', 'meadow-drive', 'robin-lane', 'cherry-lane'];
const half = (id: string) => (roads.find((q) => q.id === id)!.kind === 'main' ? 4.8 : 3.8);
function lesser(L: Layers, lie: Lie, year: number, draw: (L: Layers, f: Fr) => void, every: number): void {
  for (const id of LESSER) {
    const o = half(id);
    stations(street(id), every, 19).forEach((p, i) => {
      const s = i % 2 ? 1 : -1;
      const f0 = frame(p.x, 0, p.z, p.yaw);
      const [x, , z] = f0(s * o, 0, 0);
      const since = roads.find((q) => q.id === id)!.since ?? 0;
      if (since > year || Math.abs(z - 200) < 9 || !(clearOfStreets(x, z, id) && !onHighway(x, z, 1))) return;
      draw(L, frame(x, lie(x, z) + 0.05, z, p.yaw - (s * Math.PI) / 2));
    });
  }
}
/** Not in the mouth of another street. */
function clearOfStreets(x: number, z: number, own: string, m = 4.5): boolean {
  return !roads.some((q) => q.id !== own && q.until === undefined && q.pts.slice(1).some(([bx, bz], i) => {
    const [ax, az] = q.pts[i];
    const [dx, dz] = [bx - ax, bz - az];
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
    return Math.hypot(ax + dx * t - x, az + dz * t - z) < m;
  }));
}
// ------------------------------------------------------------------ wires

const POLE = 0x5e4a3a;
/** Poles along a line with three wires over them. */
function poles(L: Layers, lie: Lie, line: P2[], gap: number, h: number, ok: (x: number, z: number) => boolean = () => true): void {
  let last: [number, number, number][] | null = null;
  for (const p of stations(line, gap, 2)) {
    if (!ok(p.x, p.z)) continue;
    const f = frame(p.x, lie(p.x, p.z), p.z, p.yaw);
    L.stem(POLE, f(0, 0, 0), f(0, h, 0), 0.14, 0.09, 4);
    L.box(POLE, f, -1, 1, h - 0.9, h - 0.78, -0.05, 0.05);
    const ends = [-0.85, 0.15, 0.85].map((k) => f(k, h - 0.72, 0));
    if (last) ends.forEach((e, i) => L.wire(0x2a2a2c, last![i], e, 0.018));
    last = ends;
  }
}

// ------------------------------------------------------------------ the trolley

const SWING = { out: 9.2, run: 28 };
/** The track: up Main Street, round the east side of the monument, down to the bridge; and a branch out along Market Street. */
const MAIN_TRACK: P2[] = [
  ...stretch([[0, -330], [0, -SWING.run]], 0, Infinity, 12).slice(0, -1),
  ...Array.from({ length: 21 }, (_, i): P2 => {
    const z = -SWING.run + (i / 20) * 2 * SWING.run;
    return [(SWING.out * (1 + Math.cos((Math.PI * z) / SWING.run))) / 2, z];
  }),
  ...stretch([[0, SWING.run], [0, 99]]).slice(1),
];
function streetRails(L: Layers, lie: Lie, line: P2[], y = 0.14): void {
  const T = L.of(0x3a3c40);
  for (const o of [-0.72, 0.72]) for (let i = 0; i + 1 < line.length; i++) {
    const p = (k: number, off: number): [number, number, number] => {
      const [x, z] = beside(line, k, off);
      return [x, lie(...line[k]) + y, z];
    };
    T.quad(p(i, o - 0.05), p(i, o + 0.05), p(i + 1, o + 0.05), p(i + 1, o - 0.05));
  }
  for (let i = 0; i + 1 < line.length; i++) L.wire(0x2a2a2c, [line[i][0], lie(...line[i]) + 5.6, line[i][1]], [line[i + 1][0], lie(...line[i + 1]) + 5.6, line[i + 1][1]], 0.02);
}
function streetcar(L: Layers, f: Fr, color: number, long: boolean): void {
  const h = long ? 6 : 4.3;
  L.box(0x2a2a2c, f, -1.1, 1.1, 0.25, 0.8, -h + 0.5, h - 0.5);
  L.box(color, f, -1.2, 1.2, 0.8, 2.75, -h, h, false);
  L.box(P.cream, f, -1.28, 1.28, 2.75, 3, -h - 0.2, h + 0.2);
  L.box(P.cream, f, -0.7, 0.7, 3, 3.3, -h + 0.6, h - 0.6);
  for (const s of [1, 3]) for (let z = -h + 0.6; z < h - 1; z += 1.25) L.face(P.windowDark, f, s, 1.23, z, z + 1, 1.6, 2.5);
  for (const s of [0, 2]) L.face(P.windowDark, f, s, h + 0.03, -0.9, 0.9, 1.6, 2.5);
  L.wire(P.iron, f(0, 3.3, 0.5), f(0, 5.55, -2.4), 0.03);
}

// ------------------------------------------------------------------ at the kerb

/** Streets with parked cars, and how many of ten places are taken. */
const PARKED: [string, number][] = [
  ['main-street-south', 6], ['market-street-west', 6], ['market-street-east', 6], ['front-street-west', 3], ['front-street-east', 4], ['second-street', 4], ['west-street', 4], ['walnut-street', 4], ['walnut-street-west', 3], ['walnut-street-east', 3],
  ['race-street', 3], ['third-street-north', 3], ['second-street-north', 3], ['west-street-north', 3], ['college-avenue', 4], ['third-street', 5], ['fourth-street', 4], ['fifth-street', 4], ['polk-street', 3], ['webster-street', 3], ['works-street', 3], ['south-main', 5],
  ['highland-avenue', 3], ['summit-street', 3], ['mill-street', 4], ['furnace-street', 4], ['sycamore-lane', 1], ['meadow-drive', 1], ['robin-lane', 1], ['cherry-lane', 1],
];
function kerb(L: Layers, lie: Lie, r: () => number, year: number, share: number): void {
  const age = carAge(year);
  for (const [id, n] of [...PARKED, ['north-road', 4] as [string, number]]) {
    const q = roads.find((k) => k.id === id)!;
    if ((q.since ?? 0) > year || (q.until ?? 9999) < year + 8) continue;
    const o = q.kind === 'main' ? 2.55 : 1.55;
    stations(q.pts, 6.6, 7).forEach((p) => {
      // (a lane has room for cars on one side only, and the trolley keeps the middle of Main Street clear)
      for (const s of q.kind === 'main' ? [-1, 1] : [1]) {
        if (r() > (n / 10) * share) continue;
        const f0 = frame(p.x, 0, p.z, p.yaw);
        const [x, , z] = f0(s * o, 0, 0);
        // (nobody parks on a railroad crossing or on the ramps up to it; at Works Street the yard is crossed too)
        if ((z > 189.5 && z < (id === 'works-street' ? 218.5 : 210.5)) || Math.abs(x + 250) < 8.5 || (id === 'south-main' && z > 300) || (id === 'north-road' && z > -36) || !clearOfStreets(x, z, id, 7) || onHighway(x, z, 2)) continue;
        parked(L, frame(x, lie(x, z) + 0.12, z, p.yaw + (s < 0 ? 0 : Math.PI)), age, r);
      }
    });
  }
}

/** Wagons, carts and carriages on the roads, until the motor truck. [street, metres along, way: 1 or -1, covered] */
const WAGONS: [string, number, 1 | -1, boolean][] = [
  ['market-street-west', 40, 1, false], ['road-west', 60, -1, true], ['road-west', 230, 1, true], ['front-street-west', 150, 1, false], ['market-street-east', 60, 1, false], ['road-east', 120, -1, true], ['main-street-south', 30, 1, false], ['north-road', 250, 1, false],
  ['south-main', 60, -1, false], ['front-street-east', 120, -1, false], ['third-street', 90, 1, false], ['third-street', 330, -1, false], ['second-street', 90, 1, false], ['college-avenue', 130, 1, false], ['road-east', 330, 1, false],
];

// ------------------------------------------------------------------ shade trees

const SHADED = ['college-avenue', 'highland-avenue', 'summit-street', 'race-street-north', 'west-street-hill', 'walnut-street', 'walnut-street-west', 'walnut-street-east', 'race-street', 'second-street-north', 'west-street-north', 'third-street-north'];

const SIGNBOARDS: [number, 1 | -1, number][] = [[24, 1, 0xc9483a], [222, -1, 0x3f6f9c], [300, 1, 0xd9a43a], [404, -1, 0x5d7a52]];

export const streetProps: SiteProp[] = [
  // ============================================================ the square
  {
    // the town pump, where the square's water came from until the pipes were laid
    id: 'town-pump',
    since: 1745,
    until: 1880,
    build(b) {
      b.group({ at: [24, 0, 22] }, () => {
        b.box(1.6, 0.25, 1.6, P.fieldstone);
        b.box(0.34, 1.7, 0.34, P.oakSilver, { at: [0, 0.25, 0] });
        b.beam([0, 1.7, 0], [0.2, 1.2, 1.1], 0.08, 0.08, P.iron);
        b.box(0.12, 0.12, 0.5, P.iron, { at: [0, 1.2, -0.35] });
        b.box(1.5, 0.4, 0.6, P.oak, { at: [0, 0.25, -1] });
      });
    },
  },
  {
    // the courthouse came down in 1862; a monument to the county's Civil War dead took its place
    id: 'soldiers-monument',
    since: 1874,
    build(b) {
      const g = P.granite;
      b.cyl(7.5, 0.3, P.paving, { segs: 16 });
      b.box(7, 0.5, 7, g, { at: [0, 0.3, 0] });
      b.box(5.4, 0.5, 5.4, g, { at: [0, 0.8, 0] });
      b.box(3.6, 3, 3.6, tint(g, 0.04), { at: [0, 1.3, 0] });
      b.box(4.2, 0.4, 4.2, g, { at: [0, 4.3, 0] });
      b.cyl(0.85, 11, tint(g, 0.05), { at: [0, 4.7, 0], rTop: 0.68, segs: 10 });
      b.box(2, 0.5, 2, g, { at: [0, 15.7, 0] });
      b.figure({ at: [0, 16.2, 0], color: P.bronze });
      for (const [dx, dz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) b.figure({ at: [dx * 2.7, 1.3, dz * 2.7], color: P.bronze, rotY: Math.atan2(dx, dz) });
      // an iron railing round it
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        b.cyl(0.05, 1, P.castIron, { at: [Math.cos(a) * 7.2, 0.3, Math.sin(a) * 7.2], segs: 4 });
      }
    },
  },
  {
    // with the courthouse gone the square is planted: four lawns with shade trees, paths between them to the monument
    id: 'square-green',
    since: 1874,
    build(b) {
      const L = new Layers();
      const r = rng(1874);
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          b.box(19, 0.14, 19, tint(P.grass, 0.02), { at: [sx * 19.5, 0.02, sz * 19.5], jitter: false });
          b.box(19.6, 0.1, 19.6, P.granite, { at: [sx * 19.5, 0, sz * 19.5], jitter: false });
          tree(L, r, 'shade', sx * 23, 0.1, sz * 23, between(r, 10, 13));
          tree(L, r, 'shade', sx * 15, 0.1, sz * 24.5, between(r, 8, 11));
          // a bench facing the monument
          b.group({ at: [sx * 11.2, 0.16, sz * 11.2], rotY: Math.atan2(-sx, -sz) }, () => {
            b.box(1.8, 0.08, 0.5, P.oak, { at: [0, 0.4, 0] });
            b.box(1.8, 0.5, 0.06, P.oak, { at: [0, 0.45, -0.26] });
            for (const s of [-0.8, 0.8]) b.box(0.08, 0.4, 0.5, P.castIron, { at: [s, 0, 0] });
          });
        }
      }
      L.add(b);
    },
  },
  {
    id: 'flagpole',
    since: 1777,
    build(b) {
      b.group({ at: [-7, 0, 9] }, () => {
        b.cyl(0.09, 13, P.white, { segs: 6, rTop: 0.05 });
        b.sphere(0.14, P.gold, { at: [0, 13, 0], segs: 6 });
        b.box(2.6, 1.5, 0.04, 0xb5403a, { at: [1.35, 11.3, 0], jitter: false });
        b.box(1.1, 0.8, 0.05, 0x34466e, { at: [0.6, 12, 0], jitter: false });
        for (let i = 0; i < 3; i++) b.box(1.5, 0.11, 0.05, P.white, { at: [1.9, 12.1 + i * 0.23 - 0.12, 0], jitter: false });
        for (let i = 0; i < 3; i++) b.box(2.6, 0.11, 0.05, P.white, { at: [1.35, 11.42 + i * 0.23, 0], jitter: false });
      });
    },
  },

  // ============================================================ lamps and wires
  // gas from the works of 1855 until the electric plant that runs the trolleys; then bulbs, which lit the streets until the
  // first cobra heads at the end of the 1950s
  layered('gas-lamps', 1856, 1893, (L, lie) => {
    for (const [x, z, q] of lampSpots) if (z < 105) gas(L, frame(x, lie(x, z), z, q));
  }),
  layered('gas-lamps-south', 1880, 1893, (L, lie) => {
    for (const [x, z, q] of lampSpots) if (z > 105) gas(L, frame(x, lie(x, z), z, q));
  }),
  layered('electric-lamps', 1893, 1914, (L, lie) => {
    for (const [x, z, q] of lampSpots) pendant(L, frame(x, lie(x, z), z, q));
  }),
  layered('globe-lamps', 1914, 1958, (L, lie) => {
    for (const [x, z, q] of lampSpots) globe(L, frame(x, lie(x, z), z, q));
  }),
  layered('electric-lamps-side-streets', 1901, 1959, (L, lie) => lesser(L, lie, 1901, pendant, 41)),
  layered('street-lights', 1958, undefined, (L, lie) => {
    lampSpots.filter((_, i) => i % 2 === 0).forEach(([x, z, q]) => cobra(L, frame(x, lie(x, z), z, q)));
  }),
  layered('street-lights-side-streets', 1959, undefined, (L, lie) => lesser(L, lie, 1957, (k, f) => cobra(k, f, 7), 55)),
  // telephone and electric wires arrive in the 1880s and never leave
  layered('utility-poles', 1886, undefined, (L, lie) => {
    poles(L, lie, [[-4.95, -44], [-4.95, -322]], 36, 8.6);
    poles(L, lie, [[4.95, 42], [4.95, 97]], 36, 8.6);
    poles(L, lie, [[42, -4.95], [209, -4.95]], 36, 8.6);
    poles(L, lie, [[-42, 4.95], [-209, 4.95]], 36, 8.6);
    poles(L, lie, [[-230, THIRD_Z - 5.9], [240, THIRD_Z - 5.9]], 36, 8.6, (x) => Math.abs(x) > 12 && Math.abs(x + 108) > 8);
  }),
  layered('utility-poles-suburb', 1912, undefined, (L, lie) => {
    poles(L, lie, [[-210, -210.1], [212, -210.1]], 36, 8.6, (x) => Math.abs(x) > 8 && Math.abs(Math.abs(x) - 108) > 5);
    poles(L, lie, shifted(stretch(street('highland-avenue'), 10), -4.7), 36, 8.6, (x) => Math.abs(x + 108) > 8);
    poles(L, lie, shifted(stretch(street('summit-street'), 10, 206), 4.7), 36, 8.6, (x) => Math.abs(x + 108) > 8);
    poles(L, lie, shifted(stretch(street('fourth-street'), 10), 4.7), 37, 8.6, (x) => [-108, 0, 96].every((k) => Math.abs(x - k) > 8));
    poles(L, lie, shifted(stretch(street('mill-street'), 8, 260), 4.7), 36, 8.6);
  }),
  layered('utility-poles-east', 1926, 1955, (L, lie) => poles(L, lie, shifted(ROAD_EAST, 6.2).slice(0, 4), 40, 8.6)),
  layered('utility-poles-strip', 1955, undefined, (L, lie) => {
    const ok = freeIn(1955, 2030, true);
    poles(L, lie, shifted(ROAD_EAST, 14.5).slice(0, 2), 38, 9.4, (x, z) => ok(x, z, 0.6));
  }),
  layered('utility-poles-west', 1924, undefined, (L, lie) => {
    const ok = freeIn(1924, 2030, true);
    poles(L, lie, shifted(street('road-west'), -6.4).slice(0, 6), 40, 8.6, (x, z) => x > -720 && ok(x, z, 0.5));
  }),
  layered('utility-poles-subdivision', 1953, undefined, (L, lie) => {
    poles(L, lie, shifted(stretch(street('meadow-drive'), 20, 620, 20), 5), 42, 8, (x, z) => clearOfStreets(x, z, 'meadow-drive', 5));
    poles(L, lie, shifted(stretch(street('sycamore-lane'), 12, 196, 20), 5), 42, 8);
  }),

  // ============================================================ trolleys
  // electric streetcars, from the square up Main Street to the top of the hill, out along Market Street and down to the river
  layered('trolley', 1893, 1953, (L, lie) => {
    streetRails(L, lie, MAIN_TRACK);
    streetRails(L, lie, stretch([[SWING.out, 0], [214, 0]]));
    // (north of College Avenue the poles of the wire stand midway between the shade trees, and clear of the lamps all the way)
    for (const z of [-302, -266, -230, -184, -138, -92, -50]) {
      const y = lie(5.7, z);
      L.stem(P.castIron, [5.7, y, z], [5.7, y + 6, z], 0.09, 0.07, 4);
      L.wire(0x2a2a2c, [0, y + 5.75, z], [5.7, y + 5.75, z], 0.02);
    }
    for (const s of [-1, 1]) {
      L.stem(P.castIron, [10.3, 0, s * 14], [10.3, 6, s * 14], 0.09, 0.07, 4);
      L.wire(0x2a2a2c, [4.6, 5.75, s * 14], [10.3, 5.75, s * 14], 0.02);
    }
    streetcar(L, frame(0, lie(0, -150) + 0.1, -150, 0), 0xc9a23a, false);
    streetcar(L, frame(0, lie(0, -290) + 0.1, -290, 0), 0xa8482f, true);
    streetcar(L, frame(150, 0.1, 0, Math.PI / 2), 0xc9a23a, true);
  }),
  // the covered bridge was too narrow for the cars: the line reaches Third Street when the steel bridge opens (which lays its own track)
  layered('trolley-south-side', 1896, 1953, (L, lie) => {
    streetRails(L, lie, stretch([[0, 133], [0, THIRD_Z]]));
    L.stem(P.castIron, [5.7, 0, 156], [5.7, 6, 156], 0.09, 0.07, 4);
    L.wire(0x2a2a2c, [0, 5.75, 156], [5.7, 5.75, 156], 0.02);
  }),

  // ============================================================ on the road
  ...([[1746, 1800, 6], [1800, 1860, 11], [1860, 1914, 15]] as const).map(([from, to, n]) =>
    layered(`carts-${from}`, from, to, (L, lie, r) => {
      for (const [id, s, way, cover] of WAGONS.slice(0, n)) {
        const p = stations(stretch(street(id)), 1e6, s + (from % 23))[0];
        if (!p || (roads.find((q) => q.id === id)!.since ?? 0) > from + 5) continue;
        const f0 = frame(p.x, 0, p.z, p.yaw + (way < 0 ? Math.PI : 0));
        const [x, , z] = f0(-1.6, 0, 0);
        wagon(L, frame(x, lie(x, z) + 0.06, z, p.yaw + (way < 0 ? Math.PI : 0)), r, cover && from < 1850);
      }
    }),
  ),
  ...([[1914, 1930, 0.3], [1930, 1946, 0.55], [1946, 1958, 0.8], [1958, 1970, 1], [1970, 1988, 1], [1988, 1998, 1], [1998, 2012, 1.1], [2012, undefined, 1.1]] as [number, number | undefined, number][]).map(([from, to, share]) =>
    layered(`cars-${from}`, from, to, (L, lie, r) => kerb(L, lie, r, from + 2, share)),
  ),

  // ============================================================ shade trees and signs
  // elms along the streetcar streets, planted on the verge when the lots were sold. The elm disease came with a load of
  // logs in 1930 and took the trees of these towns street by street between about 1950 and 1975; maples and planes were
  // set in their place, and have grown up since
  ...([['elms', 0, 1895, 1956], ['elms', 1, 1895, 1969], ['saplings', 0, 1959, 1984], ['saplings', 1, 1972, 1997], ['maples', 0, 1984, undefined], ['maples', 1, 1997, undefined]] as ['elms' | 'saplings' | 'maples', 0 | 1, number, number | undefined][]).map(([sort, half2, from, to]) => layered(`street-trees-${sort}-${half2}`, from, to, (L, lie) => {
    const r = rng(1895 + half2);
    const put = (x: number, z: number) => tree(L, r, sort === 'saplings' ? 'sapling' : 'shade', x, lie(x, z), z, sort === 'elms' ? between(r, 10, 14) : sort === 'saplings' ? between(r, 4.5, 7) : between(r, 8, 11.5));
    if (!half2) for (let z = -239; z >= -311; z -= 18) for (const s of [-1, 1]) put(s * 5.6, z);
    for (const [n, id] of SHADED.entries()) {
      if (n % 2 !== half2) continue;
      const o = half(id) + 0.8;
      for (const p of stations(street(id), 18, 15)) for (const s of [-1, 1]) {
        const f = frame(p.x, 0, p.z, p.yaw);
        const [x, , z] = f(s * o, 0, 0);
        // (none along the ballpark, whose grandstand stands on the street line, or in the mouths of streets and alleys)
        if ((z < -218 && z > -225 && x > 128 && x < 192) || Math.abs(Math.abs(x) - 29) < 7 || Math.abs(x) < 11 || !clearOfStreets(x, z, id, 7)) continue;
        put(x, z);
      }
    }
  })),
  // (no strip of a subdivision was without its row of young trees: Levitt planted them himself)
  layered('trees-subdivision', 1957, undefined, (L, lie, r) => {
    for (const id of ['sycamore-lane', 'meadow-drive', 'robin-lane', 'lark-lane', 'cherry-lane', 'wren-court'])
      for (const p of stations(street(id), 21, 24)) for (const s of [-1, 1]) {
        const [x, , z] = frame(p.x, 0, p.z, p.yaw)(s * 5.2, 0, 0);
        if (!clearOfStreets(x, z, id, 8) || r() < 0.15) continue;
        tree(L, r, 'sapling', x, lie(x, z), z, between(r, 6, 9));
      }
  }),
  layered('billboards', 1950, undefined, (L, lie) => {
    const ok = freeIn(1950, 2030, true);
    for (const [s, side, c] of SIGNBOARDS) {
      const p = stations(ROAD_EAST, 1e6, s)[0];
      for (const off of [14.5, 17, 20]) {
        const [x, , z] = frame(p.x, 0, p.z, p.yaw)(-side * off, 0, 0);
        if (!ok(x, z, 3.9)) continue;
        const f = frame(x, lie(x, z), z, p.yaw + (side > 0 ? Math.PI : 0) + side * 0.25);
        for (const k of [-2.6, 2.6]) L.box(0x4a4036, f, k - 0.12, k + 0.12, 0, 4.4, -0.3, -0.1);
        L.box(P.white, f, -3.8, 3.8, 4.2, 7.4, -0.1, 0.1);
        L.face(c, f, 0, 0.13, -3.5, 3.5, 4.45, 7.15);
        L.face(tint(c, 0.25), f, 0, 0.16, -3.1, -0.6, 4.9, 6.7);
        L.face(P.white, f, 0, 0.16, 0, 3, 5.4, 6.1);
        break;
      }
    }
  }),
];
