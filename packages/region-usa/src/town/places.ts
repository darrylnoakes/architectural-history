import { P, bandstand, cemetery, footbridge, sportsGround, tint, type SiteProp, type Vec3 } from '@ah/kit';
import { curve, stations, water, type P2 } from './plan';
import { Layers, between, carAge, frame, house, parked, pick, rng, tree, type Fr } from './small';
import { PLACES, freeIn } from './taken';

/*
 * The bigger pieces of ground that are neither street nor house lot: the burial ground, the gas works, ball field and golf
 * course, the airfield, the school with its stadium, and the parking that came with the car. Each has its rectangle in
 * `PLACES` (taken.ts), which keeps houses and woods off it.
 */
type Lie = (x: number, z: number) => number;
type Place = (typeof PLACES)[keyof typeof PLACES];
const on = (lie: Lie, q: Place, x = 0, z = 0, turn = 0): Fr => {
  const [X, , Z] = frame(q.x, 0, q.z, q.rot)(x, 0, z);
  return frame(X, lie(X, Z), Z, q.rot + turn);
};

/** A flat piece of ground laid over the land in a frame: [x0, x1] by [z0, z1], in squares of about `step`. */
function drape(L: Layers, lie: Lie, color: number, q: { x: number; z: number; rot: number }, x0: number, x1: number, z0: number, z1: number, up = 0.08, step = 12): void {
  const T = L.of(color);
  const f = frame(q.x, 0, q.z, q.rot);
  const [n, m] = [Math.max(1, Math.ceil((x1 - x0) / step)), Math.max(1, Math.ceil((z1 - z0) / step))];
  const p = (i: number, j: number): Vec3 => {
    const [x, , z] = f(x0 + ((x1 - x0) * i) / n, 0, z0 + ((z1 - z0) * j) / m);
    return [x, lie(x, z) + up, z];
  };
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) T.quad(p(i, j + 1), p(i + 1, j + 1), p(i + 1, j), p(i, j));
}
/** A round patch: a green, a tee, a bunker. */
function disc(L: Layers, lie: Lie, color: number, x: number, z: number, rx: number, rz: number, turn: number, up: number, n = 9): void {
  const T = L.of(color);
  const p = (k: number): Vec3 => {
    const a = (k / n) * 6.2832;
    const [u, v] = [Math.sin(a) * rx * (1 + 0.14 * Math.sin(a * 2 + turn)), Math.cos(a) * rz];
    const [X, Z] = [x + Math.cos(turn) * u + Math.sin(turn) * v, z - Math.sin(turn) * u + Math.cos(turn) * v];
    return [X, lie(X, Z) + up, Z];
  };
  for (let k = 0; k < n; k++) T.tri([x, lie(x, z) + up, z], p(k), p(k + 1));
}

/** A parking lot: asphalt, painted bays in double rows along x with lanes between, and cars in a share of the bays. */
function lot(L: Layers, lie: Lie, r: () => number, q: Place, fill: number, cars: number | null): void {
  const [w, d] = [q.w / 2, q.d / 2];
  if (cars === null) {
    drape(L, lie, P.tarmac, q, -w, w, -d, d, 0.1, 12);
    const T = L.of(P.white);
    const f = frame(q.x, 0, q.z, q.rot);
    let islands = 0;
    bays(q, (x, z) => {
      const p = (a: number, c: number): Vec3 => {
        const [X, , Z] = f(x + a, 0, z + c);
        return [X, lie(X, Z) + 0.14, Z];
      };
      T.quad(p(-1.46, 2.3), p(-1.34, 2.3), p(-1.34, -2.3), p(-1.46, -2.3));
    }, (x, z) => {
      const g = on(lie, q, x, z, 0);
      L.box(0xb9b6ac, g, -1.3, 1.3, -0.1, 0.2, -4.7, 4.7, false);
      L.of(P.grass).quad(g(-1.3, 0.2, 4.7), g(1.3, 0.2, 4.7), g(1.3, 0.2, -4.7), g(-1.3, 0.2, -4.7));
      const k = islands++;
      if (k % 2) {
        // a light pole with a lamp to each side
        L.stem(0x6a6560, g(0, 0.2, 0), g(0, 10.5, 0), 0.14, 0.09, 4);
        for (const m of [-1.3, 1.3]) {
          L.box(0x4f4b47, g, m - 0.35, m + 0.35, 10.4, 10.6, -0.35, 0.35);
          L.of(P.windowLit).quad(g(m - 0.3, 10.38, -0.3), g(m + 0.3, 10.38, -0.3), g(m + 0.3, 10.38, 0.3), g(m - 0.3, 10.38, 0.3));
        }
        L.box(0x4f4b47, g, -1, 1, 10.45, 10.55, -0.05, 0.05);
      } else {
        const [X, Y, Z] = g(0, 0.2, 0);
        tree(L, r, 'sapling', X, Y, Z, between(r, 5, 7.5));
      }
    });
    for (const [u, v] of pens(q)) {
      // a pen for the carts in two bays
      const g = on(lie, q, u, v, 0);
      for (const m of [-1.1, 1.1]) {
        for (const h of [0.5, 1]) L.wire(0x9aa0a2, g(m, h, -2.2), g(m, h, 2.2), 0.04);
        for (const e of [-2.2, 2.2]) L.stem(0x9aa0a2, g(m, 0, e), g(m, 1.05, e), 0.05, 0.05, 3);
      }
      L.box(0xa9aeb0, g, -0.85, -0.2, 0.45, 1, -2, 1.2);
      L.box(0xa9aeb0, g, 0.2, 0.85, 0.45, 1, -2, -0.2);
      L.box(0xc9483a, g, -1.1, 1.1, 2, 2.5, -2.25, -2.15);
      L.stem(0x9aa0a2, g(0, 0, -2.2), g(0, 2, -2.2), 0.05, 0.05, 3);
    }
    return;
  }
  const age = carAge(cars);
  bays(q, (x, z, turn) => {
    if (r() < fill) parked(L, on(lie, q, x, z, turn), age, r);
  });
}
/** Whether a lot is so big that it is broken up by islands. */
const wide = (q: Place) => q.w * q.d > 5000;
/** The pens for shopping carts, each in place of one parking bay. */
const pens = (q: Place): P2[] => (wide(q) ? [[-0.22, 1], [0.2, 2], [-0.05, 3]].map(([u, v]): P2 => [-q.w / 2 + 2.4 + Math.round((u + 0.5) * q.w / 2.8) * 2.8, -q.d / 2 + 1 + v * 17 + 2.5]) : []);
function bays(q: Place, fn: (x: number, z: number, turn: number) => void, island?: (x: number, z: number) => void): void {
  const [w, d] = [q.w / 2, q.d / 2];
  for (let z = -d + 1; z + 5 <= d; z += 17) for (const row of [0, 1]) {
    const c = z + row * 5.1 + 2.5;
    if (c + 2.5 > d) continue;
    let n = 0;
    for (let x = -w + 2.4; x + 1.5 <= w; x += 2.8) {
      // (the first bay of a double row, the last, and one in ten between, are an island with a tree)
      if (wide(q) && (n++ % 10 === 0 || x + 4.3 > w)) {
        if (!row) island?.(x, z + 5.05);
      } else if (!pens(q).some((p) => Math.abs(p[0] - x) < 1.5 && Math.abs(p[1] - c) < 1)) fn(x, c, row ? Math.PI : 0);
    }
  }
}
const layered = (id: string, since: number, until: number | undefined, fn: (L: Layers, lie: Lie, r: () => number) => void): SiteProp => ({
  id,
  since,
  ...(until === undefined ? {} : { until }),
  build(b, ground) {
    const L = new Layers();
    fn(L, ground, rng(since + id.length * 3));
    L.add(b);
  },
});
/** The paving of a lot, and its cars decade by decade. */
function parking(id: string, q: Place, fill: number): SiteProp[] {
  const end = Math.min(q.to, 2026);
  const from = [q.from, ...[1970, 1988, 1998, 2011].filter((y) => y > q.from + 3 && y < end - 3), end];
  return [
    layered(`parking-lot-${id}`, q.from, q.to < 2026 ? q.to : undefined, (L, lie, r) => lot(L, lie, r, q, 0, null)),
    ...from.slice(0, -1).map((y, i) => layered(`cars-at-${id}-${y}`, y, from[i + 1] >= 2026 ? undefined : from[i + 1], (L, lie, r) => lot(L, lie, r, q, fill, y + 2))),
  ];
}

/** Light towers over a field. */
const tower = (L: Layers, f: Fr, h: number) => {
  L.stem(0x8a9296, f(0, 0, 0), f(0, h, 0), 0.28, 0.14, 4);
  L.box(0xe4e6df, f, -1.8, 1.8, h - 1.4, h + 0.4, 0.1, 0.35);
};
/** A bank of plank seats looking to +z. */
function bleachers(L: Layers, f: Fr, half: number, rows: number): void {
  for (let i = 0; i < rows; i++) L.box(i % 2 ? 0xa9aeb0 : 0x98a0a3, f, -half, half, i ? 0.3 + i * 0.4 : 0, 0.5 + i * 0.42, -i * 0.8 - 0.8, -i * 0.8);
}

// ------------------------------------------------------------------ the golf course

/** Nine holes: tee, bend, green. */
const HOLES: P2[][] = [
  [[-362, -322], [-368, -378], [-356, -430]],
  [[-376, -456], [-420, -462], [-466, -450]],
  [[-492, -430], [-500, -388], [-488, -340]],
  [[-470, -318], [-432, -322], [-398, -336]],
  [[-396, -358], [-400, -396], [-392, -428]],
  [[-418, -438], [-424, -396], [-420, -352]],
  [[-446, -344], [-450, -388], [-446, -430]],
  [[-466, -424], [-470, -388], [-466, -352]],
  [[-456, -302], [-412, -302], [-376, -308]],
];

const WILLOWS = 0x86a55c;

export const placeProps: SiteProp[] = [
  {
    // the Star on South Mountain: a steel star set up on the ridge in the 1930s and lit every night
    id: 'mountain-star',
    since: 1937,
    build(b, ground) {
      // (beside the road over the mountain, which climbs past its foot)
      const x = 72;
      const z = 452;
      const y = ground(x, z);
      b.group({ at: [x, y, z], rotY: Math.PI }, () => {
        for (const s of [-1, 1]) {
          b.beam([s * 7, 0, 0], [s * 3, 20, 0], 0.5, 0.5, P.steel);
          b.beam([s * 7, 0, 0], [-s * 3, 12, 0], 0.25, 0.25, P.steel);
        }
        b.box(6.4, 0.4, 0.4, P.steel, { at: [0, 19.8, 0] });
        const R = 12;
        const pts: [number, number][] = [];
        for (let i = 0; i < 10; i++) {
          const a = Math.PI / 2 + (i * Math.PI) / 5;
          const r = i % 2 ? R * 0.42 : R;
          pts.push([Math.cos(a) * r, Math.sin(a) * r]);
        }
        for (let i = 0; i < 10; i++) {
          const [ax, ay] = pts[i];
          const [bx, by] = pts[(i + 1) % 10];
          b.beam([ax, 22 + ay, 0.4], [bx, 22 + by, 0.4], 0.5, 0.5, P.windowLit, { jitter: false });
        }
      });
    },
  },
  {
    // the gravel drive from Orchard Lane to the house in the woods, which stands back among the trees (the house
    // lays the rest of it, over its own bridge)
    id: 'house-drive',
    since: 1937,
    build(b, ground) {
      b.box(3.0, 0.05, 15.8, P.gravel, { at: [-160.4, ground(-160.4, -374), -374.1], jitter: false });
    },
  },
  {
    // the burial ground on the hill, laid out when the churchyards in the town were full
    id: 'cemetery',
    since: 1851,
    build(b, ground) {
      const q = PLACES.cemetery;
      cemetery(b, ground, [q.x, q.z + 8], 0, 50, 40, { style: 'victorian', seed: 4, fill: 0.62 });
      const L = new Layers();
      const r = rng(1851);
      const f = (x: number, z: number) => on(ground, q, x, z);
      for (const s of [-1, 1]) for (let z = -26; z < 30; z += 11) {
        const [x, y, zz] = f(s * 27, z)(0, 0, 0);
        tree(L, r, r() < 0.5 ? 'spruce' : 'shade', x, y, zz, between(r, 8, 12));
      }
      // the gate lodge
      house(L, f(-18, 24), 'cabin', r);
      L.add(b);
    },
  },
  layered('gasworks', 1855, 1954, (L, lie) => {
    const q = PLACES.gasworks;
    const f = on(lie, q, 6, 0);
    // the holder in its iron guide frame, the retort house, and its stack
    const ring = (r: number, k: number, n = 14): P2 => [Math.sin((k / n) * 6.2832) * r, Math.cos((k / n) * 6.2832) * r];
    for (let k = 0; k < 14; k++) {
      const [a, c] = [ring(8.4, k), ring(8.4, k + 1)];
      L.of(0x5d6a66).quad(f(a[0], 0, a[1]), f(c[0], 0, c[1]), f(c[0], 8.5, c[1]), f(a[0], 8.5, a[1]));
      L.of(0x6b7874).tri(f(0, 9.9, 0), f(a[0], 8.5, a[1]), f(c[0], 8.5, c[1]));
      if (k % 2) continue;
      const [u, v] = [ring(9.3, k), ring(9.3, k + 2)];
      L.stem(0x3b4240, f(u[0], 0, u[1]), f(u[0], 13, u[1]), 0.22, 0.16, 4);
      for (const y of [6.6, 12.8]) L.wire(0x3b4240, f(u[0], y, u[1]), f(v[0], y, v[1]), 0.12);
    }
    const g = on(lie, q, -12, -1);
    L.box(0x8d4f42, g, -5, 5, -0.3, 5.6, -11, 11, false);
    L.gable(0x54504c, 0x8d4f42, g, -5, 5, -11, 11, 5.6, 3, true);
    L.stem(0x94574a, g(0, 0, -13), g(0, 21, -13), 1.1, 0.75, 7);
    for (let z = -8; z < 10; z += 4) L.face(P.windowDark, g, 1, 5.04, -z - 0.8, -z + 0.8, 1.6, 4);
  }),
  {
    // the works' own ball field at the foot of the mountain: every mill town had its industrial league
    id: 'ballfield',
    since: 1912,
    build(b, ground) {
      const q = PLACES.ballfield;
      sportsGround(b, ground, 'baseball', [q.x + 8, q.z], Math.PI / 2, { scale: 0.66 });
      const L = new Layers();
      bleachers(L, on(ground, q, 30, -22, 0.6), 7, 4);
      bleachers(L, on(ground, q, 30, 24, 2.5), 7, 4);
      L.add(b);
    },
  },
  layered('golf-course', 1922, undefined, (L, lie, r) => {
    for (const [n, h] of HOLES.entries()) {
      const line = curve(h, 11);
      const T = L.of(0x8fbb62);
      const p = (i: number, off: number): Vec3 => {
        const a = stations(line, 1e6, Math.min(0.2 + i * 11, 1e5))[0] ?? { x: line[line.length - 1][0], z: line[line.length - 1][1], yaw: 0 };
        const [x, , z] = frame(a.x, 0, a.z, a.yaw)(off, 0, 0);
        return [x, lie(x, z) + 0.1, z];
      };
      const last = line.length - 2;
      for (let i = 1; i < last; i++) {
        const w = (k: number) => (k === 1 || k === last ? 4 : 7.5 + 2 * Math.sin(k * 1.7 + n));
        for (const [a, c] of [[-1, 0], [0, 1]]) T.quad(p(i + 1, a * w(i + 1)), p(i, a * w(i)), p(i, c * w(i)), p(i + 1, c * w(i + 1)));
      }
      const [[tx, tz], , [gx, gz]] = h;
      disc(L, lie, 0x9cc56c, tx, tz, 3, 4.5, n, 0.14, 7);
      disc(L, lie, 0xa6d07a, gx, gz, 7.5, 6.2, n * 1.3, 0.16);
      for (const k of [0, 1]) disc(L, lie, 0xe3d6ac, gx + Math.sin(n * 2.1 + k * 2.6) * 10, gz + Math.cos(n * 2.1 + k * 2.6) * 9, 3.4, 2.1, n + k, 0.18, 7);
      const y = lie(gx, gz);
      L.wire(P.white, [gx, y, gz], [gx, y + 2.4, gz], 0.03);
      L.stem(P.white, [gx, y, gz], [gx, y + 2.4, gz], 0.03, 0.03, 3);
      L.of(0xc23a32).quad([gx, y + 1.9, gz], [gx + 0.8, y + 2.1, gz], [gx + 0.8, y + 2.1, gz + 0.01], [gx, y + 2.4, gz]);
    }
    // trees between the fairways
    const ok = (x: number, z: number) => HOLES.every((h) => curve(h, 11).every(([a, c]) => Math.hypot(a - x, c - z) > 13.5));
    for (let i = 0; i < 260; i++) {
      const [x, , z] = frame(PLACES.golf.x, 0, PLACES.golf.z, PLACES.golf.rot)(between(r, -92, 92), 0, between(r, -97, 97));
      if (ok(x, z) && freeIn(1700, 1900, true)(x, z, 3)) tree(L, r, r() < 0.2 ? 'spruce' : 'wood', x, lie(x, z), z, between(r, 8, 15));
    }
    // the clubhouse
    house(L, frame(-352, lie(-352, -302), -302, Math.PI / 2), 'colonial', r, P.white);
  }),
  // a grass field and one hangar from 1934, paved when the airline comes
  layered('airfield-grass', 1934, 1950, (L, lie) => {
    drape(L, lie, 0x94b268, PLACES.airfield, -178, 178, -13, 13, 0.1, 22);
  }),
  layered('airfield-runway', 1950, undefined, (L, lie) => {
    const q = PLACES.airfield;
    drape(L, lie, P.tarmac, q, -178, 178, -11, 11, 0.12, 22);
    for (let x = -150; x < 150; x += 20) drape(L, lie, P.white, q, x, x + 10, -0.3, 0.3, 0.17, 12);
    for (const s of [-1, 1]) for (let z = -9; z < 10; z += 3) drape(L, lie, P.white, q, s * 168 - 6, s * 168 + 6, z, z + 1.3, 0.17, 12);
    // the apron in front of the terminal
    drape(L, lie, 0xb5b1a6, { x: -560, z: -262, rot: 0.1 }, -34, 34, -19, 7, 0.16, 5);
    drape(L, lie, 0xb5b1a6, { x: -560, z: -262, rot: 0.1 }, 18, 32, -27, -19, 0.16, 5);
  }),
  layered('airfield-hangar', 1934, undefined, (L, lie) => {
    const f = on(lie, PLACES.hangar, 0, 2, Math.PI);
    const n = 7;
    const p = (k: number): P2 => [-Math.cos((k / n) * Math.PI) * 15, 3.5 + Math.sin((k / n) * Math.PI) * 6.5];
    for (let k = 0; k < n; k++) {
      const [a, c] = [p(k), p(k + 1)];
      L.of(0x8d9a9c).quad(f(a[0], a[1], 12), f(a[0], a[1], -12), f(c[0], c[1], -12), f(c[0], c[1], 12));
      for (const z of [12, -12]) L.of(0xc9c6b8).tri(f(0, 3.5, z), f(a[0], a[1], z), f(c[0], c[1], z)), L.of(0xc9c6b8).tri(f(0, 3.5, z), f(c[0], c[1], z), f(a[0], a[1], z));
    }
    L.box(0xc9c6b8, f, -15, 15, -0.3, 3.5, -12, 12, false);
    L.face(0x3d4446, f, 0, 12.05, -10, 10, 0, 6);
  }),
  layered('airfield-planes', 1950, undefined, (L, lie) => {
    for (const [x, z, t, k] of [[-572, -268, 2.4, 1], [-492, -274, 0.6, 0.55], [-476, -272, 0.5, 0.55]] as const) plane(L, frame(x, lie(x, z), z, t), k);
  }),
  layered('water-tower', 1956, undefined, (L, lie) => {
    // a steel ball on a stalk for the subdivision
    const f = on(lie, PLACES.waterTower);
    const C = 0xc2d4dc;
    L.stem(C, f(0, 0, 0), f(0, 22, 0), 2, 1.3, 10);
    L.stem(C, f(0, 22, 0), f(0, 25.6, 0), 1.3, 4, 10);
    for (const [y0, r0, y1, r1] of [[25.6, 4, 28.5, 6], [28.5, 6, 31.5, 6.4], [31.5, 6.4, 34.5, 5], [34.5, 5, 37, 0.3]]) L.stem(C, f(0, y0, 0), f(0, y1, 0), r0, r1, 10);
  }),

  // ------------------------------------------------------------------ the school
  layered('high-school', 1951, undefined, (L, lie, r) => {
    const f = on(lie, PLACES.school);
    const brick = 0xb0745a;
    L.box(brick, f, -29, 6, -0.4, 7.4, -12, 2, false);
    L.box(0x8e8e88, f, -28.7, 5.7, 6.9, 7, -11.7, 1.7);
    L.box(tint(brick, -0.05), f, 6, 29, -0.4, 10.4, -14, 8, false);
    L.box(0x8e8e88, f, 6.3, 28.7, 9.9, 10, -13.7, 7.7);
    for (const s of [0, 2]) for (const y of [1, 4.4]) for (let x = -27; x < 3; x += 5) L.face(r() < 0.3 ? P.windowLit : P.glassDark, f, s, s ? 12.04 : 2.04, s ? -x - 4 : x, s ? -x : x + 4, y, y + 2);
    L.box(0xd9d4c6, f, 0.5, 6, -0.4, 4, 2, 7);
    L.face(P.glassDark, f, 0, 7.05, 1.2, 5.3, 0, 3);
    L.face(P.glassDark, f, 0, 8.05, 9, 26, 6.6, 8.8);
    L.stem(P.white, f(-4, 0, 9), f(-4, 10, 9), 0.08, 0.05, 4);
    L.of(0xb5403a).quad(f(-4, 8.6, 9), f(-2, 8.5, 9), f(-2, 9.8, 9), f(-4, 9.9, 9));
  }),
  layered('football-field', 1951, undefined, (L, lie) => {
    // a gridiron, 120 yards by 53 and a third, with its lines every ten yards; lit, because high-school games are on Friday nights
    const q = PLACES.football;
    const [a, e] = [24.4, 54.9];
    for (let i = 0; i < 12; i++) drape(L, lie, i === 0 || i === 11 ? 0x7c3a36 : i % 2 ? 0x7fae58 : 0x76a551, q, -a, a, -e + i * 9.15, -e + (i + 1) * 9.15, 0.1, 17);
    for (let i = 1; i < 12; i++) drape(L, lie, P.white, q, -a, a, -e + i * 9.15 - 0.12, -e + i * 9.15 + 0.12, 0.15, 17);
    for (const s of [-1, 1]) {
      drape(L, lie, P.white, q, s * a - 0.12, s * a + 0.12, -e, e, 0.15, 28);
      const g = on(lie, q, 0, s * e);
      L.stem(0xe2c94a, g(0, 0, 0), g(0, 3, 0), 0.12, 0.12, 4);
      L.wire(0xe2c94a, g(-3.55, 3, 0), g(3.55, 3, 0), 0.09);
      for (const x of [-3.55, 3.55]) L.stem(0xe2c94a, g(x, 3, 0), g(x, 9, 0), 0.08, 0.06, 4);
      bleachers(L, on(lie, q, s * 28, 0, -s * Math.PI / 2), s < 0 ? 26 : 18, s < 0 ? 9 : 5);
      for (const z of [-36, 36]) tower(L, on(lie, q, s * 30, z, -s * Math.PI / 2), 19);
    }
    // the press box
    const f = on(lie, q, -36.6, 0, Math.PI / 2);
    L.box(0xe6e3d8, f, -7, 7, 0, 6.6, -1.4, 0.6);
    L.face(P.glassDark, f, 0, 0.65, -6.4, 6.4, 4.7, 5.9);
  }),

  // ------------------------------------------------------------------ parking, and what it came with
  ...parking('walnut', PLACES.lotWalnut, 0.55),
  ...parking('front', PLACES.lotFront, 0.5),
  ...parking('market', PLACES.lotMarket, 0.6),
  ...parking('mall', PLACES.mallLot, 0.5),
  ...parking('big-box', PLACES.bigBoxLot, 0.42),
  ...parking('offices', PLACES.officeLot, 0.6),
  ...parking('church', PLACES.churchLot, 0.3),
  {
    id: 'big-box-store',
    since: 1997,
    solid: true,
    build(b, ground) {
      const L = new Layers();
      const q = PLACES.bigBox;
      const [w, d] = house(L, on(ground, q), 'box', rng(1), 0xbfb6a2);
      b.collider(w * 2, d * 2, { at: [q.x, 0, q.z], rotY: q.rot });
      L.add(b);
    },
  },
  ...(['anchorWest', 'anchorEast'] as const).map((k): SiteProp => ({
    // the department stores at the two ends of the mall, which drew the shoppers past everything between
    id: `mall-anchor-${PLACES[k].from}`,
    since: PLACES[k].from,
    solid: true,
    build(b, ground) {
      const L = new Layers();
      const q = PLACES[k];
      const f = on(ground, q);
      const wall = k === 'anchorWest' ? 0xc8b79a : 0xa9785e;
      L.box(wall, f, -18, 18, -0.3, 10, -19, 17, false);
      L.box(0x9a9a94, f, -17.7, 17.7, 9.4, 9.5, -18.7, 16.7);
      L.box(tint(wall, 0.08), f, -6, 6, -0.3, 11.4, 17, 18.6);
      L.face(P.glassDark, f, 0, 18.65, -4.6, 4.6, 0, 3.2);
      L.face(k === 'anchorWest' ? 0xa33a34 : 0x2f5a8a, f, 0, 18.65, -4.2, 4.2, 7.2, 9.2);
      for (const x of [-9, 3, 11]) L.box(0x8d9192, f, x - 1.5, x + 1.5, 9.5, 11, -8, -4);
      b.collider(36, 37, { at: [q.x, 0, q.z - 0.5], rotY: q.rot });
      L.add(b);
    },
  })),
  ...(['officesA', 'officesB'] as const).map((k): SiteProp => ({
    id: `office-park-${PLACES[k].from}`,
    since: PLACES[k].from,
    solid: true,
    build(b, ground) {
      const L = new Layers();
      const q = PLACES[k];
      const [w, d] = house(L, on(ground, q), 'offices', rng(q.from));
      b.collider(w * 2, d * 2, { at: [q.x, 0, q.z], rotY: q.rot });
      L.add(b);
    },
  })),
  layered('truck-trailers', 2016, undefined, (L, lie, r) => {
    // trailers waiting at the docks of the warehouse
    for (let i = 0; i < 7; i++) {
      const f = on(lie, PLACES.truckYard, -6 + i * 5.2, 0);
      L.box(pick(r, [0xe8e8e4, 0xe8e8e4, 0x3f5f84, 0xb8bcc0]), f, -1.25, 1.25, 1.1, 4, -6, 6);
      L.box(0x26262a, f, -1, 1, 0, 1.1, -5.4, -3);
      L.box(0x26262a, f, -0.3, 0.3, 0, 1.1, 3, 3.4);
    }
  }),
  layered('scrapyard', 1948, 2004, (L, lie, r) => {
    const q = PLACES.scrapyard;
    for (let i = 0; i < 46; i++) {
      const [x, z] = [between(r, -25, 25), between(r, -6, 6)];
      const f = on(lie, q, x, z, r() * 3);
      const h = between(r, 0.5, 1.3);
      L.box(pick(r, [0x7a4a34, 0x8a5a3c, 0x5f5a56, 0x6b3f30, 0x4b5a62]), f, -1, 1, 0, h, -1.9, 1.9);
      if (r() < 0.55) L.box(pick(r, [0x7a4a34, 0x5f5a56, 0x8a3a30]), f, -0.9, 0.9, h, h + 1, -1.7, 1.5);
    }
    const f = on(lie, q, 14, 0);
    L.box(0xb5842f, f, -1.6, 1.6, 0.4, 2.8, -2, 2);
    L.wire(0x3a3a3c, f(0, 2.4, 1.6), f(-3, 12, 9), 0.18);
    L.wire(0x2a2a2c, f(-3, 12, 9), f(-3, 3, 9), 0.03);
  }),

  // ------------------------------------------------------------------ the parks by the river
  {
    // the park on the island below the town, reached by a footbridge from the river road
    id: 'island-park',
    since: 1913,
    build(b, ground) {
      const [x, z] = [438, 211];
      bandstand(b, ground, [x, z], 0.4, { r: 3 });
    },
  },
  {
    id: 'island-bridge',
    since: 1913,
    build(b, ground) {
      const s = water.along(428, 232);
      const far = water.beside(s, 1, 0);
      footbridge(b, ground, 'iron', [far.x, far.z], islandSide([far.x, far.z]), { w: 2.2, rise: 0.8 });
    },
  },
  layered('willows-by-the-river', 1890, undefined, (L, lie, r) => {
    const ok = freeIn(1890, 2030, true);
    for (const side of [-1, 1] as const) for (let s = water.along(-640, 0); s < water.along(860, 210); s += between(r, 11, 24)) {
      const p = water.beside(s, side, between(r, 3, 6));
      if (Math.abs(p.x) < 15 || !ok(p.x, p.z, 1.6)) continue;
      tree(L, r, 'shade', p.x, lie(p.x, p.z), p.z, between(r, 7, 12), r() < 0.4 ? WILLOWS : undefined);
    }
  }),
];

/** The nearest point of the island to one on the river bank, a little inland. */
function islandSide([x, z]: P2): P2 {
  const [cx, cz] = [438, 211];
  const d = Math.hypot(cx - x, cz - z);
  for (let t = 3; t < d; t += 0.5) {
    const q: P2 = [x + ((cx - x) * t) / d, z + ((cz - z) * t) / d];
    if (water.edge(...q) > 0.6) return q;
  }
  return [cx, cz];
}

/** An airliner or a light plane, its nose to +z. */
function plane(L: Layers, f: Fr, k: number): void {
  const g: Fr = (x, y, z) => f(x * k, y * k, z * k);
  L.stem(0xdfe3e5, g(0, 2.6, -9), g(0, 2.2, -2), 0.3, 1.1, 6);
  for (let i = 0; i < 6; i++) {
    const p = (j: number, z: number, r: number): Vec3 => g(Math.sin((j / 6) * 6.283) * r, 2.3 + Math.cos((j / 6) * 6.283) * r, z);
    L.of(0xdfe3e5).quad(p(i, -9, 0.35), p(i + 1, -9, 0.35), p(i + 1, 5, 1.15), p(i, 5, 1.15));
    L.of(0xdfe3e5).tri(p(i, 5, 1.15), p(i + 1, 5, 1.15), g(0, 2.1, 8));
  }
  L.box(0xcfd4d6, g, -13, 13, 1.5, 1.75, 0, 3);
  L.box(0xcfd4d6, g, -4.4, 4.4, 2.7, 2.85, -9, -7.4);
  L.box(0x2f5a8a, g, -0.12, 0.12, 2.6, 6, -9.4, -7.2);
  for (const x of [-4.2, 4.2]) L.box(0x9aa2a6, g, x - 0.55, x + 0.55, 1.1, 2.1, 0.6, 4.6);
  for (const [x, z] of [[-1.8, 1], [1.8, 1], [0, 6]]) L.box(0x26262a, g, x - 0.2, x + 0.2, 0, 1.6, z - 0.3, z + 0.3);
}
