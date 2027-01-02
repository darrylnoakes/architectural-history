import { P, mix, type SiteProp, type Vec3 } from '@ah/kit';
import { BRANCH, BRANCH_GONE, BRANCH_X, CANAL, MAIN_LINE, RAIL_Z, beside, curve, shifted, stations, type P2 } from './plan';
import { Layers, frame, pick, rng, type Fr } from './small';

/*
 * The railroads. The main line of 1855 keeps to the level south bank; its two tracks are as far apart as those the depot
 * lays across its own plot, which fill the gap left here. The branch of 1903 turns off it in a tight curve, crosses river
 * and canal, and is a trail from 2013. The yard by the steel works has four sidings, and a spur to the ore trestle.
 */
type Lie = (x: number, z: number) => number;
const BALLAST = 0x8a8377;
const TIE = 0x5a4c40;
const DEPOT = { x0: 20, x1: 60 };
const PAIR = [-1.125, 1.125];

/** A track along a line: a bed of stone, ties every `tie` metres (none if 0), two rails. 26 triangles to a length of line, 2 to a tie. */
function track(L: Layers, lie: Lie, line: P2[], tie: number, bridge?: (x: number, z: number) => boolean): void {
  const B = L.of(BALLAST);
  const S = L.of(P.steel);
  const on = (i: number, off: number, up: number): [number, number, number] => {
    const [x, z] = beside(line, i, off);
    return [x, lie(line[i][0], line[i][1]) + up, z];
  };
  for (let i = 0; i + 1 < line.length; i++) {
    const over = bridge?.((line[i][0] + line[i + 1][0]) / 2, (line[i][1] + line[i + 1][1]) / 2);
    const q = (T: typeof B, a: number, ya: number, c: number, yc: number) => T.quad(on(i, a, ya), on(i, c, yc), on(i + 1, c, yc), on(i + 1, a, ya));
    if (!over) {
      q(B, -1.8, -0.15, -1.25, 0.2);
      q(B, -1.25, 0.2, 1.25, 0.2);
      q(B, 1.25, 0.2, 1.8, -0.15);
    }
    for (const k of [-0.7175, 0.7175]) {
      q(S, k - 0.045, 0.28, k - 0.045, 0.43);
      q(S, k - 0.045, 0.43, k + 0.045, 0.43);
      q(S, k + 0.045, 0.43, k + 0.045, 0.28);
    }
  }
  if (!tie) return;
  const T = L.of(TIE);
  for (const p of stations(line, tie)) {
    if (Math.hypot(p.x - 60, p.z + 20) > 560) continue;
    const f = frame(p.x, lie(p.x, p.z), p.z, p.yaw);
    T.quad(f(-1.15, 0.27, 0.13), f(1.15, 0.27, 0.13), f(1.15, 0.27, -0.13), f(-1.15, 0.27, -0.13));
  }
}

/**
 * A planked crossing of a street `half` wide at a point of a line, and what warns of it on both sides: nothing at first, a
 * painted board from the middle of the century, the white crossbuck from about 1890.
 */
function crossing(L: Layers, lie: Lie, x: number, z: number, yaw: number, half: number, tracks: number, warn: 'planks' | 'board' | 'buck' | 'all' = 'all'): void {
  const f = frame(x, lie(x, z), z, yaw);
  if (warn === 'planks' || warn === 'all') {
    L.box(0x6a5a48, f, -tracks / 2, tracks / 2, 0.05, 0.42, -half, half);
    // the street is ramped up to the rails on both sides
    const y0 = lie(x, z);
    const T = L.of(0x5c5a57);
    for (const m of [-1, 1]) {
      const at = (u: number, v: number, top: boolean): Vec3 => {
        const [X, Y, Z] = f(m * u, 0.42, m * v);
        return [X, top ? Y : Y - 0.42 + lie(X, Z) - y0 + 0.1, Z];
      };
      const [n, o] = [tracks / 2, tracks / 2 + 4.5];
      T.quad(at(n, half, true), at(o, half, false), at(o, -half, false), at(n, -half, true));
      for (const v of [half, -half]) {
        const foot: Vec3 = [at(n, v, true)[0], at(n, v, true)[1] - 0.45, at(n, v, true)[2]];
        if (v > 0) T.tri(foot, at(o, v, false), at(n, v, true));
        else T.tri(foot, at(n, v, true), at(o, v, false));
      }
    }
  }
  if (warn === 'planks') return;
  for (const s of [-1, 1]) {
    const g = frame(...f(s * (tracks / 2 + 2.4), 0, s * (half + 1.5)), yaw + (s > 0 ? Math.PI / 2 : -Math.PI / 2));
    L.stem(P.white, g(0, 0, 0), g(0, 3.3, 0), 0.08, 0.07, 4);
    if (warn === 'board') {
      for (const s2 of [0, 2]) L.face(P.white, g, s2, 0.1, -1.1, 1.1, 2.5, 3.2);
      for (const s2 of [0, 2]) L.face(0x2b2d30, g, s2, 0.12, -0.9, 0.9, 2.72, 2.98);
      continue;
    }
    for (const a of [1, -1]) {
      const p = (u: number, v: number): [number, number, number] => g((u * 0.82 - v * 0.57) * a, 2.9 + u * 0.57 + v * 0.82, 0.09);
      for (const turn of [1, -1]) L.of(P.white).quad(p(-0.8 * turn, -0.11), p(0.8 * turn, -0.11), p(0.8 * turn, 0.11), p(-0.8 * turn, 0.11));
    }
  }
}

const LINE = curve(MAIN_LINE, 12);
const upTo = (pts: P2[], x0: number, x1: number): P2[] => pts.filter(([x]) => x > x0 + 0.5 && x < x1 - 0.5);
/** The two parts of the main line on either side of the depot's own track. */
const WEST: P2[] = [...upTo(LINE, -1400, DEPOT.x0 - 6), [DEPOT.x0, RAIL_Z]];
const EAST: P2[] = [[DEPOT.x1, RAIL_Z], ...upTo(LINE, DEPOT.x1 + 6, 1400)];
const BRANCH_LINE = curve(BRANCH, 7);
/** Where the rails that the river bridge lays for itself begin and end. */
const [NORTH_END, SOUTH_END] = [110, 144];
/** Sidings between the main line and the works, each leaving the one before it. */
const SIDINGS: P2[][] = [5.6, 9.4].map((off, i) => curve([[64 + i * 10, RAIL_Z + (i ? 5.6 : 1.1)], [80 + i * 10, RAIL_Z + off * (i ? 0.84 : 0.5)], [96 + i * 10, RAIL_Z + off], [170, RAIL_Z + off], [216 - i * 8, RAIL_Z + off + 0.4], [240 - i * 8, RAIL_Z + off - 1.5 + i * 0.6]], 8));

// ------------------------------------------------------------------ rolling stock

/** A railroad car, its length along z: 10 to 14 m. 40 to 60 triangles. */
function car(L: Layers, f: Fr, kind: 'hopper' | 'box' | 'caboose' | 'coach' | 'tank', c: number): void {
  const up = 1.15;
  L.box(0x2c2a29, f, -1.1, 1.1, 0.5, 1, -4.6, -2.8);
  L.box(0x2c2a29, f, -1.1, 1.1, 0.5, 1, 2.8, 4.6);
  if (kind === 'hopper') {
    L.box(c, f, -1.5, 1.5, up, 3.2, -5.4, 5.4);
    L.box(0x232323, f, -1.3, 1.3, 3.2, 3.5, -5, 5);
  } else if (kind === 'tank') {
    L.box(0x2c2a29, f, -1.2, 1.2, up - 0.1, up + 0.1, -5.4, 5.4);
    for (let k = 0; k < 8; k++) {
      const p = (j: number, z: number): [number, number, number] => f(Math.sin((j / 8) * 6.283) * 1.3, 2.5 + Math.cos((j / 8) * 6.283) * 1.3, z);
      L.of(c).quad(p(k, -5), p(k + 1, -5), p(k + 1, 5), p(k, 5));
      for (const z of [-5, 5]) L.of(c).tri(f(0, 2.5, z), p(k, z), p(k + 1, z));
    }
  } else {
    L.box(c, f, -1.5, 1.5, up, 3.9, -5.6, 5.6);
    L.box(0x4a4745, f, -1.62, 1.62, 3.9, 4.1, -5.7, 5.7);
    if (kind === 'caboose') L.box(c, f, -1, 1, 4.1, 5, -1, 1.2);
    if (kind === 'coach') for (const s of [1, 3]) L.face(P.windowLit, f, s, 1.53, -5, 5, 2.3, 3.2);
    if (kind === 'box') for (const s of [1, 3]) L.face(0x3b2d28, f, s, 1.53, -1.1, 1.1, 1.3, 3.7);
  }
}
function engine(L: Layers, f: Fr, steam: boolean, c: number): void {
  if (steam) {
    L.box(0x1f1f21, f, -1.2, 1.2, 0.7, 1.2, -3.4, 5.6);
    for (let k = 0; k < 8; k++) {
      const p = (j: number, z: number): [number, number, number] => f(Math.sin((j / 8) * 6.283) * 1.05, 2.35 + Math.cos((j / 8) * 6.283) * 1.05, z);
      L.of(0x26262a).quad(p(k, -1), p(k + 1, -1), p(k + 1, 5.4), p(k, 5.4));
      L.of(0x3a3a3e).tri(f(0, 2.35, 5.4), p(k, 5.4), p(k + 1, 5.4));
    }
    L.stem(0x1c1c1e, f(0, 3.2, 4.6), f(0, 4.7, 4.6), 0.3, 0.42, 6);
    L.box(0x1f1f21, f, -0.35, 0.35, 3.2, 3.9, 1.6, 2.4);
    L.box(0x26262a, f, -1.45, 1.45, 1.2, 4, -3.3, -1);
    L.box(0x1f1f21, f, -1.4, 1.4, 1, 3, -9.6, -4);
    for (const z of [-1.9, 0, 1.9]) for (const s of [-1, 1]) for (let k = 0; k < 8; k++) {
      const p = (j: number): [number, number, number] => f(s * 1.25, 1.15 + Math.sin((j / 8) * 6.283) * 0.8, z + Math.cos((j / 8) * 6.283) * 0.8);
      L.of(0x3b3b3d).tri(f(s * 1.25, 1.15, z), p(k), p(k + 1));
    }
  } else {
    L.box(0x232325, f, -1.4, 1.4, 0.6, 1.5, -7, 7);
    L.box(c, f, -1.15, 1.15, 1.5, 3.8, -6.6, 4.2);
    L.box(c, f, -1.5, 1.5, 1.5, 4.5, 3, 5.6);
    L.face(0x2b3338, f, 0, 5.64, -1.2, 1.2, 3.3, 4.2);
    L.box(c, f, -1.2, 1.2, 1.5, 2.9, 5.6, 7);
  }
}
/** A train standing on a line, its engine first, from `s` metres along it. */
function train(L: Layers, lie: Lie, line: P2[], s: number, back: boolean, cars: Parameters<typeof car>[2][], steam: boolean, r: () => number, paint: number[]): void {
  const at = (q: number) => stations(line, 1e5, q)[0];
  const put = (q: number) => {
    const p = at(q);
    return frame(p.x, lie(p.x, p.z) + 0.43, p.z, p.yaw + (back ? Math.PI : 0));
  };
  const dir = back ? 1 : -1;
  engine(L, put(s), steam, paint[0]);
  cars.forEach((k, i) => car(L, put(s + dir * ((steam ? 16.5 : 13.6) + i * 12)), k, pick(r, paint)));
}

const COAL = [0x5a3a32, 0x4a4644, 0x3c3a3a];
const stock = (id: string, since: number, until: number, fn: (L: Layers, lie: Lie, r: () => number) => void): SiteProp => ({
  id,
  since,
  until,
  build(b, ground) {
    const L = new Layers();
    fn(L, ground, rng(since));
    L.add(b);
  },
});
const two = (line: P2[], k: 0 | 1) => shifted(line, PAIR[k]);
const hoppers = (n: number) => [...Array<'hopper'>(n).fill('hopper'), 'caboose' as const];

export const railProps: SiteProp[] = [
  {
    id: 'railroad',
    since: 1855,
    build(b, ground) {
      const L = new Layers();
      for (const line of [WEST, EAST]) for (const k of [0, 1] as const) track(L, ground, two(line, k), 1.5);
      crossing(L, ground, 0, RAIL_Z, Math.PI / 2, 3.6, 6.4, 'planks');
      L.add(b);
    },
  },
  ...([['board', 1862, 1890], ['buck', 1890, undefined]] as ['board' | 'buck', number, number | undefined][]).map(
    ([warn, since, until]): SiteProp => ({
      id: `railroad-crossing-warning-${since}`,
      since,
      ...(until === undefined ? {} : { until }),
      build(b, ground) {
        const L = new Layers();
        crossing(L, ground, 0, RAIL_Z, Math.PI / 2, 3.6, 6.4, warn);
        L.add(b);
      },
    }),
  ),
  ...([[-108, 1888], [-200, 1892], [96, 1900]] as [number, number][]).map(
    ([x, since]): SiteProp => ({
      id: `railroad-crossing-${since}`,
      since,
      build(b, ground) {
        const L = new Layers();
        crossing(L, ground, x, RAIL_Z, Math.PI / 2, 2.7, 6.4);
        L.add(b);
      },
    }),
  ),
  {
    id: 'railroad-yard',
    since: 1907,
    build(b, ground) {
      const L = new Layers();
      for (const s of SIDINGS) track(L, ground, s, 1.8);
      crossing(L, ground, 96, RAIL_Z + 7.5, Math.PI / 2, 2.7, 7);
      L.add(b);
    },
  },
  {
    // telegraph poles follow the line from the start
    id: 'telegraph',
    since: 1855,
    until: 1978,
    build(b, ground) {
      const L = new Layers();
      const line = shifted(LINE, -5.4).filter(([x]) => x > -860 && x < 940);
      let last: [number, number, number][] | null = null;
      for (const p of stations(line, 42)) {
        if ((p.x > 8 && p.x < 74) || [-108, -200, 96].some((x) => Math.abs(p.x - x) < 4)) {
          last = null;
          continue;
        }
        const f = frame(p.x, ground(p.x, p.z), p.z, p.yaw);
        L.stem(TIE, f(0, 0, 0), f(0, 7.4, 0), 0.14, 0.1, 4);
        L.box(TIE, f, -1.1, 1.1, 6.6, 6.72, -0.05, 0.05);
        const ends = [-1, 1].map((k) => f(k, 6.75, 0));
        if (last) ends.forEach((e, i) => L.wire(0x2a2a2c, last![i], e, 0.02));
        last = ends;
      }
      L.add(b);
    },
  },
  stock('railroad-trains-1856', 1856, 1898, (L, lie, r) => {
    train(L, lie, two(WEST, 0), 1236, false, ['box', 'box', 'coach', 'coach'], true, r, [0x6a3a30, 0x4f4a3c]);
    train(L, lie, two(EAST, 1), 300, true, hoppers(5), true, r, COAL);
  }),
  stock('railroad-trains-1898', 1898, 1953, (L, lie, r) => {
    train(L, lie, two(WEST, 0), 1210, false, ['coach', 'coach', 'coach', 'coach'], true, r, [0x3f2f2a]);
    train(L, lie, two(EAST, 1), 262, true, hoppers(13), true, r, COAL);
  }),
  stock('railroad-trains-1953', 1953, 1984, (L, lie, r) => {
    train(L, lie, two(WEST, 1), 1190, false, ['box', 'hopper', 'tank', 'box', 'hopper', 'hopper', 'box', 'caboose'], false, r, [0x8a2f2a, 0x6a4a3a, 0x3f5a6a, 0x5a5a56]);
  }),
  stock('railroad-trains-1984', 1984, 2026, (L, lie, r) => {
    train(L, lie, two(EAST, 1), 240, true, ['box', 'tank', 'hopper', 'box', 'box', 'tank', 'hopper', 'box', 'box'], false, r, [0x2f4f8a, 0xb0653a, 0x7a7d80, 0x8a3a30]);
  }),
  stock('railroad-cars-yard', 1908, 1995, (L, lie, r) => {
    SIDINGS.forEach((s, i) => stations(s, 11.6, 42 + i * 8).slice(0, 11).forEach((p, k) => {
      if (r() < 0.24 || Math.abs(p.x - 96) < 10) return;
      car(L, frame(p.x, lie(p.x, p.z) + 0.43, p.z, p.yaw), k % 5 === 3 ? 'box' : 'hopper', pick(r, COAL));
    }));
  }),

  // ------------------------------------------------------------------ the branch
  {
    id: 'branch-line',
    since: 1903,
    until: BRANCH_GONE,
    build(b, ground) {
      const L = new Layers();
      // (the bridge over the river lays its own)
      const parts: P2[][] = [[...BRANCH_LINE.filter(([, z]) => z > SOUTH_END + 2), [BRANCH_X, SOUTH_END]], [[BRANCH_X, NORTH_END], [BRANCH_X, 104.6], [BRANCH_X, 89.4], ...BRANCH_LINE.filter(([, z]) => z < 88)]];
      for (const q of parts) track(L, ground, q, 1.5, (_, z) => Math.abs(z - 97) < 7.5);
      for (let z = 97 - 7; z <= 97 + 7; z += 0.9) L.box(TIE, frame(BRANCH_X, 0, z), -1.2, 1.2, 0.12, 0.27, -0.12, 0.12);
      for (const [z, half] of CROSSED) crossing(L, ground, BRANCH_X, z, Math.PI, half, 2.8);
      L.add(b);
    },
  },
  {
    // the main line over the brook from the mountain: a stone culvert of two arches under the ballast
    id: 'railroad-brook-bridge',
    since: 1855,
    build(b, ground) {
      const [x, z] = [-369, 195.5];
      const y = ground(x - 9, z);
      b.group({ at: [x, 0, z], rotY: -0.12 }, () => {
        for (const s of [-1, 1]) {
          b.box(11, 0.7, 0.6, P.fieldstone, { at: [0, y - 0.25, s * 4.1] });
          for (const k of [-4.6, 0, 4.6]) b.box(1.3, 2.6, 0.9, P.fieldstone, { at: [k, y - 2.8, s * 4] });
        }
        b.box(11, 0.5, 8.2, P.fieldstone, { at: [0, y - 0.55, 0] });
      });
    },
  },
  {
    // the girders that carry the branch, and later the trail, over the canal
    id: 'branch-canal-bridge',
    since: 1903,
    build(b) {
      const z = canalAt(BRANCH_X);
      for (const s of [-1, 1]) {
        b.box(0.3, 0.9, 16, P.rustDark, { at: [BRANCH_X + s * 1.5, -0.86, z] });
        b.box(4.2, 2.2, 1.2, P.fieldstone, { at: [BRANCH_X, -2.1, z + s * 7.6] });
      }
      b.box(3.2, 0.14, 16, 0x6a5a48, { at: [BRANCH_X, -0.06, z], jitter: false });
    },
  },
  {
    // the branch lifted, as a trail: three metres of stone dust on the old roadbed
    id: 'rail-trail',
    since: BRANCH_GONE,
    build(b, ground) {
      const L = new Layers();
      const T = L.of(mix(P.gravel, P.sand, 0.35));
      const near = (z: number) => CROSSED.some(([c, half]) => Math.abs(z - c) < half + 1.7) || Math.abs(z - canalAt(BRANCH_X)) < 8 || (z > 109 && z < 147);
      const line = BRANCH_LINE.filter(([, z]) => z < 176 && z > -760);
      for (let i = 0; i + 1 < line.length; i++) {
        if (near((line[i][1] + line[i + 1][1]) / 2)) continue;
        const p = (k: number, off: number): [number, number, number] => {
          const [x, z] = beside(line, k, off);
          return [x, ground(...line[k]) + 0.09, z];
        };
        T.quad(p(i, -1.5), p(i, 1.5), p(i + 1, 1.5), p(i + 1, -1.5));
      }
      L.add(b);
    },
  },
  {
    id: 'trail-canal-bridge',
    since: BRANCH_GONE,
    build(b) {
      const z0 = canalAt(BRANCH_X);
      b.box(3.4, 0.08, 16, P.larch, { at: [BRANCH_X, 0.08, z0], jitter: false });
      for (const s of [-1, 1]) {
        b.box(0.06, 0.06, 16, P.steel, { at: [BRANCH_X + s * 1.6, 1.15, z0], jitter: false });
        for (let z = z0 - 8; z <= z0 + 8; z += 2) b.box(0.06, 1.1, 0.06, P.steel, { at: [BRANCH_X + s * 1.6, 0.1, z], jitter: false });
      }
    },
  },
];

/** Where the branch meets the streets on the level: [z, half the width of the street]. */
const CROSSED: [number, number][] = [[66.5, 3.6], [-3.2, 3.6]];
export function canalAt(x: number): number {
  const line = curve(CANAL, 4);
  return line.reduce((a, c) => (Math.abs(c[0] - x) < Math.abs(a[0] - x) ? c : a))[1];
}
