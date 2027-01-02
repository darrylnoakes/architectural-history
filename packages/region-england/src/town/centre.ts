import { P, tint, type SiteProp } from '@ah/kit';
import { STREETS, beside, part, streetLength, type P2 } from './plan';
import { Layers, crown, rng } from './small';

/*
 * The middle of the town: the building lines round the market place and along the streets that lead into it, and the
 * ground between them. The houses stand on these lines (`houses.ts`, `plots.ts`); the market place is one wedge, and
 * each street runs into it with its own width. What the ground is made of goes by age: trodden earth, then gravel,
 * then cobbles with a kennel down the middle, then setts and flagged footways with kerbs once the town had paving
 * commissioners (most towns got them by their own Act between 1760 and 1800), then tarmac, then new paving.
 */

/** Half the width of a street between its houses. */
export const LINE = { main: 5.9, lane: 4.8 };
/** From when houses stand close along these lines: the market was laid out by the Norman lord. */
export const FOUNDED = 1120;

export const HIGH: P2[] = [[0, 65], [-2, 48], [0, 24]];

interface Way {
  id: string;
  pts: P2[];
  /** Metres to the building lines. */
  half: number;
  /** Half the carriageway once there is one. */
  car: number;
  main: boolean;
  since: number;
  /** Stretches of its left or right side where a lane comes in: [side, from, to]. */
  mouths: [1 | -1, number, number][];
}
const high = part(HIGH, 0.5, 35.2);
const ways: Way[] = [
  { id: 'high', pts: high, half: LINE.main, car: 3.4, main: true, since: FOUNDED, mouths: [] },
  { id: 'west', pts: part(STREETS.west, 1, 74), half: LINE.main, car: 3.4, main: true, since: FOUNDED, mouths: [] },
  { id: 'north', pts: part(STREETS.north, 9, 68), half: LINE.main, car: 3.4, main: true, since: FOUNDED, mouths: [] },
  { id: 'east', pts: part(STREETS.east, 6.5, 100), half: LINE.main, car: 3.4, main: true, since: FOUNDED, mouths: [] },
  { id: 'church', pts: part(STREETS.church, 15, streetLength(STREETS.church)), half: LINE.lane, car: 2.2, main: false, since: FOUNDED, mouths: [] },
  { id: 'priory', pts: STREETS.priory, half: LINE.lane, car: 2.4, main: false, since: FOUNDED, mouths: [] },
  { id: 'mill', pts: part(STREETS.mill, 0, 60), half: LINE.lane, car: 2.4, main: false, since: FOUNDED, mouths: [] },
];

/** Streets that are paved in the same way from wall to wall, though their houses stand less close (`houses.ts`). */
const OUTER: Way[] = [{ id: 'london', pts: part(STREETS.london, 11.6, 60), half: 5.5, car: 3.4, main: true, since: FOUNDED, mouths: [] }];

/** The edge of a street `off` metres to its left (right if negative), a point for each of its samples. */
export interface Sample { s: number; x: number; z: number; nx: number; nz: number }
export function samples(pts: P2[], step = 1.4): Sample[] {
  const len = streetLength(pts);
  const cuts = new Set<number>([0, len]);
  let at = 0;
  for (let i = 1; i < pts.length; i++) cuts.add((at += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])));
  const base = [...cuts].sort((a, b) => a - b).filter((v, i, l) => !i || v - l[i - 1] > 0.05);
  const out: number[] = [];
  base.forEach((v, i) => {
    if (i) {
      const n = Math.max(1, Math.round((v - base[i - 1]) / step));
      for (let k = 1; k < n; k++) out.push(base[i - 1] + ((v - base[i - 1]) * k) / n);
    }
    out.push(v);
  });
  const point = (s: number): P2 => {
    let left = s;
    for (let i = 0; i + 1 < pts.length; i++) {
      const [[ax, az], [bx, bz]] = [pts[i], pts[i + 1]];
      const l = Math.hypot(bx - ax, bz - az);
      if (left <= l || i === pts.length - 2) return [ax + ((bx - ax) * left) / l, az + ((bz - az) * left) / l];
      left -= l;
    }
    return pts[0];
  };
  return out.map((s) => {
    const [p, a, b] = [point(s), point(Math.max(0, s - 0.6)), point(Math.min(len, s + 0.6))];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return { s, x: p[0], z: p[1], nx: (b[1] - a[1]) / l, nz: -(b[0] - a[0]) / l };
  });
}
const way = (id: string): Way => ways.find((w) => w.id === id)!;
const corner = (id: string, side: 1 | -1, end = false): P2 => {
  const w = way(id);
  const l = samples(w.pts);
  const p = end ? l[l.length - 1] : l[0];
  return [p.x + p.nx * w.half * side, p.z + p.nz * w.half * side];
};

/**
 * The building lines of the market place, each with the open ground on its right as it is walked, and together with the
 * mouths of the streets between them its whole outline.
 */
export const MARKET_LINES = {
  west: [corner('high', 1, true), [-8.6, 9.5], [-26, 9.5], corner('west', 1)] as P2[],
  north: [corner('west', -1), [-19.6, -39.4], [4.4, -39.4], corner('north', 1)] as P2[],
  church: [corner('north', -1), corner('church', 1)] as P2[],
  east: [corner('church', -1), corner('east', 1)] as P2[],
  south: [corner('east', -1), [9.4, 13.9], corner('high', -1, true)] as P2[],
};
export const MARKET: P2[] = Object.values(MARKET_LINES).flat();

// ------------------------------------------------------------------ laid down

type V = [number, number, number];
type Lie = (x: number, z: number) => number;
/** The ground tones of one surface, strewn so that it does not lie like paper. */
const tones = (c: number, n = 0.007): number[] => [c, tint(c, n), tint(c, -n), c];
const pickTone = (l: number[], x: number, z: number): number => l[Math.floor(Math.abs(Math.sin(x * 12.99 + z * 78.23) * 43758.5)) % l.length];

const CAR_Y = 0.16;
const WALK_Y = 0.23;

interface Look {
  /** The carriageway and the open market, the footways (none: one surface from wall to wall), the kerb, the channel. */
  road: number[];
  field: number[];
  walk?: number[];
  kerb?: number;
  channel?: number;
  /** A channel down the middle, as streets had before they had kerbs. */
  kennel?: boolean;
  lines?: boolean;
}
const LOOKS = {
  earth: { road: tones(0x7f6c52), field: tones(0x857258, 0.01), channel: 0x75634b, kennel: true },
  gravel: { road: tones(0x8f8068), field: tones(0x95866d, 0.01), channel: 0x837560, kennel: true },
  cobble: { road: tones(0x8d877a), field: tones(0x918b7e, 0.011), channel: 0x7d776b, kennel: true },
  setts: { road: tones(0x77746d), field: tones(0x807c74, 0.009), walk: tones(0xb5b0a3), kerb: 0xcac5b8, channel: 0x62605a },
  tarmac: { road: tones(0x5c5b5a, 0.003), field: tones(0x807c74, 0.009), walk: tones(0xb8b4a9), kerb: 0xcdc9bd, channel: 0x6c6a66 },
  lined: { road: tones(0x4d4f53, 0.003), field: tones(0x58595c, 0.003), walk: tones(0xbcb9b0), kerb: 0xd2cfc5, channel: 0x5d5f62, lines: true },
  modern: { road: tones(0x4d4f53, 0.003), field: tones(0xb9a58c, 0.009), walk: tones(0xc6c0b2), kerb: 0xdad5c9, channel: 0x8f8a80, lines: true },
} satisfies Record<string, Look>;
type Age = keyof typeof LOOKS;

export const flat = (L: Layers, c: number, a: V, b: V, d: V, e: V): void => {
  // (seen from above whichever way round it was drawn)
  const up = (b[0] - a[0]) * (d[2] - a[2]) - (b[2] - a[2]) * (d[0] - a[0]);
  if (up < 0) L.of(c).quad(a, b, d, e);
  else L.of(c).quad(e, d, b, a);
};

/** One street from building line to building line, and half a metre in under the houses. */
function layWay(L: Layers, lie: Lie, w: Way, look: Look): void {
  const line = samples(w.pts);
  const under = 1.1;
  const at = (p: Sample, off: number, y: number): V => {
    const [x, z] = [p.x + p.nx * off, p.z + p.nz * off];
    return [x, lie(x, z) + y, z];
  };
  const H = w.half + under;
  for (let i = 0; i + 1 < line.length; i++) {
    const [p, q] = [line[i], line[i + 1]];
    const strip = (c: number, a: number, b: number, y: number) => flat(L, c, at(p, a, y), at(q, a, y), at(q, b, y), at(p, b, y));
    const tone = (l: number[], off: number) => pickTone(l, p.x + off, p.z);
    if (!look.walk) {
      const k = 0.32;
      for (const [a, b] of [[-H, -4.3], [-4.3, -2.6], [-2.6, -k], [k, 2.6], [2.6, 4.3], [4.3, H]]) strip(tone(look.road, a), a, b, CAR_Y);
      strip(look.channel!, -k, k, CAR_Y - 0.02);
      continue;
    }
    const c = w.car;
    for (const [a, b] of [[-c + 0.35, -c / 2], [-c / 2, 0], [0, c / 2], [c / 2, c - 0.35]]) strip(tone(look.road, a), a, b, CAR_Y);
    for (const side of [1, -1] as const) {
      const m = (p.s + q.s) / 2;
      if (w.mouths.some(([s, a, b]) => s === side && m > a && m < b)) {
        strip(tone(look.road, side), side * (c - 0.35), side * w.half, CAR_Y);
        continue;
      }
      strip(look.channel!, side * (c - 0.35), side * c, CAR_Y);
      strip(look.kerb!, side * c, side * (c + 0.22), WALK_Y);
      const half = (c + 0.22 + H) / 2;
      strip(tone(look.walk, side * 4), side * (c + 0.22), side * half, WALK_Y);
      strip(tone(look.walk, side * 5), side * half, side * H, WALK_Y);
      const [a, b] = [at(p, side * c, CAR_Y - 0.03), at(q, side * c, CAR_Y - 0.03)];
      const [u, v] = [at(p, side * c, WALK_Y), at(q, side * c, WALK_Y)];
      if (side > 0) L.of(look.kerb!).quad(a, b, v, u);
      else L.of(look.kerb!).quad(b, a, u, v);
    }
    if (look.lines && w.main && i % 5 < 2) strip(P.white, -0.06, 0.06, CAR_Y + 0.015);
  }
}

/** The part of a convex outline that lies inside a triangle. */
function clip(shape: P2[], tri: P2[]): P2[] {
  let out = shape;
  const area = (tri[1][0] - tri[0][0]) * (tri[2][1] - tri[0][1]) - (tri[1][1] - tri[0][1]) * (tri[2][0] - tri[0][0]);
  for (let i = 0; i < 3 && out.length; i++) {
    const [[ax, az], [bx, bz]] = [tri[i], tri[(i + 1) % 3]];
    const side = ([x, z]: P2) => ((bx - ax) * (z - az) - (bz - az) * (x - ax)) * Math.sign(area);
    const next: P2[] = [];
    out.forEach((p, k) => {
      const q = out[(k + 1) % out.length];
      const [u, v] = [side(p), side(q)];
      if (u >= 0) next.push(p);
      if (u * v < 0) next.push([p[0] + ((q[0] - p[0]) * u) / (u - v), p[1] + ((q[1] - p[1]) * u) / (u - v)]);
    });
    out = next;
  }
  return out;
}
/** An outline cut into triangles, ear by ear. */
function ears(pts: P2[]): P2[][] {
  const l = pts.slice();
  const cross = (a: P2, b: P2, c: P2) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  const turn = Math.sign(l.reduce((n, p, i) => n + p[0] * l[(i + 1) % l.length][1] - l[(i + 1) % l.length][0] * p[1], 0));
  const out: P2[][] = [];
  for (let guard = 0; l.length > 3 && guard < 400; guard++)
    for (let i = 0; i < l.length; i++) {
      const [a, b, c] = [l[(i + l.length - 1) % l.length], l[i], l[(i + 1) % l.length]];
      if (cross(a, b, c) * turn <= 1e-6) continue;
      if (l.some((p) => p !== a && p !== b && p !== c && cross(a, b, p) * turn >= 0 && cross(b, c, p) * turn >= 0 && cross(c, a, p) * turn >= 0)) continue;
      out.push([a, b, c]);
      l.splice(i, 1);
      break;
    }
  return [...out, l];
}
const EARS = ears(MARKET);

/** The roads through the market place once there were carriageways in it: by the east side, and round by the west. */
export const THROUGH: [P2[], number][] = [
  [[[-0.6, 31.5], [1.6, 17], [9.6, 3.5], [14.6, -9], [15.8, -24], [12.6, -38], [11.1, -48]], 3.3],
  [[[9.6, 3.5], [14, 7.4], [20.5, 7.7]], 3.3],
  [[[1.6, 17], [-9.5, 4.8], [-18.4, -3], [-19.6, -14], [-19.2, -28], [-24.5, -36.2]], 2.7],
];
/** A line through these points without their corners. */
function eased(pts: P2[]): P2[] {
  let l = pts;
  for (let n = 0; n < 2; n++) l = [l[0], ...l.slice(0, -1).flatMap((p, i): P2[] => { const q = l[i + 1]; return [[p[0] * 0.75 + q[0] * 0.25, p[1] * 0.75 + q[1] * 0.25], [p[0] * 0.25 + q[0] * 0.75, p[1] * 0.25 + q[1] * 0.75]]; }), l[l.length - 1]];
  return l;
}
export const routes = THROUGH.map(([pts, half]) => ({ pts: eased(pts), half }));

const within = (shape: P2[][], x: number, z: number): boolean => shape.some((t) => t.every(([ax, az], i) => {
  const [bx, bz] = t[(i + 1) % 3];
  const [cx, cz] = t[(i + 2) % 3];
  return ((bx - ax) * (z - az) - (bz - az) * (x - ax)) * ((bx - ax) * (cz - az) - (bz - az) * (cx - ax)) >= 0;
}));
/** Worn and mended places, a stone here and there, and before there were carriageways the tracks the carts had worn. */
function strew(L: Layers, y: (x: number, z: number) => number, look: Look, carriageway: boolean): void {
  const r = rng(1771);
  const [lo, hi] = [tint(look.field[0], -0.022), tint(look.field[0], 0.02)];
  for (let i = 0; i < 620; i++) {
    const [x, z] = [-27 + r() * 54, -44 + r() * 73];
    const big = r() < 0.25;
    const [w, d, t] = [(big ? 0.9 : 0.25) + r() * 0.4, (big ? 0.5 : 0.16) + r() * 0.2, r() * 3];
    const c = r() < 0.55 ? lo : hi;
    if (!within(carriageway ? ISLAND_EARS : EARS, x, z)) continue;
    const q = [[-w, -d], [w, -d * 0.6], [w * 0.8, d], [-w * 0.7, d * 0.8]].map(([u, v]): V => { const [a, b] = [x + u * Math.cos(t) - v * Math.sin(t), z + u * Math.sin(t) + v * Math.cos(t)]; return [a, y(a, b) + 0.012, b]; });
    flat(L, c, q[0], q[1], q[2], q[3]);
  }
  if (carriageway) return;
  const track = tint(look.field[0], look.walk ? -0.02 : -0.035);
  routes.forEach((w, k) => {
    const line = samples(w.pts, 2.2);
    for (let i = 0; i + 1 < line.length; i++) for (const side of [-0.85, 0.85]) {
      const [p, q] = [line[i], line[i + 1]];
      const at = (s: Sample, off: number): V => { const [a, b] = [s.x + s.nx * off, s.z + s.nz * off]; return [a, y(a, b) + 0.016 + k * 0.004, b]; };
      flat(L, track, at(p, side - 0.2), at(q, side - 0.2), at(q, side + 0.2), at(p, side + 0.2));
    }
  });
}

/** The middle of the market once traffic went round it, up to the inn's footway. */
const ISLAND: P2[] = [[8.7, -36.6], [11.4, -24], [10.9, -10], [7.4, -2.6], [3.2, 4.6], [-0.6, 9.2], [-6.9, 4.1], [-14.6, -3.4], [-16.4, -14], [-16, -27], [-16.5, -36.6]];
const ISLAND_EARS = ears(ISLAND);

function layMarket(L: Layers, lie: Lie, look: Look, carriageway: boolean): void {
  const y = (x: number, z: number) => lie(x, z) + CAR_Y;
  const [xs, zs] = [MARKET.map((p) => p[0]), MARKET.map((p) => p[1])];
  const cell = 3.1;
  for (let x = Math.min(...xs); x < Math.max(...xs); x += cell)
    for (let z = Math.min(...zs); z < Math.max(...zs); z += cell)
      for (const t of EARS) {
        const s = clip([[x, z], [x + cell, z], [x + cell, z + cell], [x, z + cell]], t);
        for (let i = 1; i + 1 < s.length; i++) {
          const v = [s[0], s[i], s[i + 1]].map(([a, b]): V => [a, y(a, b), b]);
          const up = (v[1][0] - v[0][0]) * (v[2][2] - v[0][2]) - (v[1][2] - v[0][2]) * (v[2][0] - v[0][0]);
          const T = L.of((carriageway ? look.road : look.field)[0]);
          if (up < 0) T.tri(v[0], v[1], v[2]);
          else T.tri(v[0], v[2], v[1]);
        }
      }
  if (carriageway) {
    // the middle, a little raised behind a flush kerb
    const up = (x: number, z: number, e = 0.03): V => [x, lie(x, z) + CAR_Y + e, z];
    for (const t of ISLAND_EARS) flat(L, look.field[0], up(...t[0]), up(...t[1]), up(...t[2]), up(...t[2]));
    ISLAND.forEach((p, i) => {
      const q = ISLAND[(i + 1) % ISLAND.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const [nx, nz] = [((q[1] - p[1]) / l) * 0.14, (-(q[0] - p[0]) / l) * 0.14];
      flat(L, look.kerb!, up(p[0] - nx, p[1] - nz, 0.036), up(q[0] - nx, q[1] - nz, 0.036), up(q[0] + nx, q[1] + nz, 0.036), up(p[0] + nx, p[1] + nz, 0.036));
    });
    if (look.lines) for (const r of routes) {
      const line = samples(r.pts, 2);
      for (let i = 2; i + 3 < line.length; i += 3) {
        const at = (s: Sample, off: number): V => up(s.x + s.nx * off, s.z + s.nz * off, 0.02);
        flat(L, P.white, at(line[i], -0.06), at(line[i + 1], -0.06), at(line[i + 1], 0.06), at(line[i], 0.06));
      }
    }
  }
  strew(L, (x, z) => y(x, z) + (carriageway ? 0.03 : 0), look, carriageway);
  if (!look.walk) return;
  for (const line of Object.values(MARKET_LINES)) {
    const wide = 2.5;
    // the footway along the houses: each corner carried in by as much from both of its sides
    const inner = line.map((p, i): P2 => {
      const dir = (a: P2, b: P2): P2 => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
      const u = i ? dir(line[i - 1], p) : dir(p, line[1]);
      const v = i + 1 < line.length ? dir(p, line[i + 1]) : u;
      const [n, m] = [[-u[1], u[0]], [-v[1], v[0]]];
      const k = 1 + n[0] * m[0] + n[1] * m[1];
      return [p[0] + ((n[0] + m[0]) / k) * wide, p[1] + ((n[1] + m[1]) / k) * wide];
    });
    for (let i = 0; i + 1 < line.length; i++) {
      const n = Math.max(1, Math.round(Math.hypot(line[i + 1][0] - line[i][0], line[i + 1][1] - line[i][1]) / 2.6));
      const at = (a: P2, b: P2, t: number, u: number): V => { const [x, z] = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; return [x, lie(x, z) + u, z]; };
      for (let k = 0; k < n; k++) {
        const [t, e] = [k / n, (k + 1) / n];
        const q = [at(line[i], line[i + 1], t, WALK_Y), at(line[i], line[i + 1], e, WALK_Y), at(inner[i], inner[i + 1], e, WALK_Y), at(inner[i], inner[i + 1], t, WALK_Y)];
        flat(L, pickTone(look.walk, q[0][0], q[0][2]), q[0], q[1], q[2], q[3]);
        const [c, d] = [at(inner[i], inner[i + 1], t, 0.08), at(inner[i], inner[i + 1], e, 0.08)];
        const out = (m: V, v: V): V => { const l = Math.hypot(m[0] - v[0], m[2] - v[2]); const [a, b] = [m[0] + ((m[0] - v[0]) / l) * 0.38, m[2] + ((m[2] - v[2]) / l) * 0.38]; return [a, lie(a, b) + CAR_Y + 0.008, b]; };
        const base = (m: V): V => [m[0], lie(m[0], m[2]) + CAR_Y + 0.008, m[2]];
        flat(L, look.channel!, base(q[3]), base(q[2]), out(q[2], q[1]), out(q[3], q[0]));
        L.of(look.kerb!).quad(q[3], q[2], d, c);
        L.of(look.kerb!).quad(c, d, q[2], q[3]);
      }
    }
  }
}

/** Strips of ground behind the building lines where nothing stands on them: the houses' feet stand on paving, not in grass. */
function layAprons(L: Layers, lie: Lie, look: Look): void {
  const c = (look.walk ?? look.road)[0];
  for (const line of Object.values(MARKET_LINES))
    for (let i = 0; i + 1 < line.length; i++) {
      const [[ax, az], [bx, bz]] = [line[i], line[i + 1]];
      const l = Math.hypot(bx - ax, bz - az);
      const [nx, nz] = [(bz - az) / l, -(bx - ax) / l];
      const y = look.walk ? WALK_Y : CAR_Y;
      const at = (x: number, z: number): V => [x, lie(x, z) + y - 0.004, z];
      flat(L, c, at(ax, az), at(bx, bz), at(bx + nx * 1.1, bz + nz * 1.1), at(ax + nx * 1.1, az + nz * 1.1));
    }
}

const AGES: [Age, number, number | undefined][] = [['earth', FOUNDED, 1290], ['gravel', 1290, 1545], ['cobble', 1545, 1771], ['setts', 1771, 1908], ['tarmac', 1908, 1946], ['lined', 1946, 1997], ['modern', 1997, undefined]];
export const pavingProps: SiteProp[] = AGES.flatMap(([age, since, until]): SiteProp[] => {
  const look: Look = LOOKS[age];
  const span = (d: number) => ({ since: since + (since === FOUNDED ? 0 : d), ...(until ? { until: until + d } : {}) });
  return [
    {
      id: `paving-market-${age}`,
      ...span(0),
      build(b, ground) {
        const L = new Layers();
        layMarket(L, crown(ground), look, age !== 'earth' && age !== 'gravel' && age !== 'cobble' && age !== 'setts');
        layAprons(L, crown(ground), look);
        L.add(b, true);
      },
    },
    // (the side streets a few years after the market)
    ...([['streets', ['high', 'west', 'north', 'east', 'london'], 2], ['lanes', ['church', 'priory', 'mill'], 5]] as const).map(([name, ids, late]): SiteProp => ({
      id: `paving-${name}-${age}`,
      ...span(late),
      build(b, ground) {
        const L = new Layers();
        for (const w of [...ways, ...OUTER]) if ((ids as readonly string[]).includes(w.id)) layWay(L, crown(ground), w, look);
        L.add(b, true);
      },
    })),
  ];
});

// the lanes that come into the High Street start at its building line, and its kerb opens for them
for (const [id, side] of [['priory', 1], ['mill', -1]] as const) {
  const lane = way(id);
  const line = samples(high, 0.5);
  const dir = lane.pts[1];
  let best = line[0];
  for (const p of line) if (Math.abs((p.x - lane.pts[0][0]) * (dir[1] - lane.pts[0][1]) - (p.z - lane.pts[0][1]) * (dir[0] - lane.pts[0][0])) < Math.abs((best.x - lane.pts[0][0]) * (dir[1] - lane.pts[0][1]) - (best.z - lane.pts[0][1]) * (dir[0] - lane.pts[0][0]))) best = p;
  way('high').mouths.push([side, best.s - lane.car, best.s + lane.car]);
  lane.pts = part(lane.pts, LINE.main + Math.hypot(best.x - lane.pts[0][0], best.z - lane.pts[0][1]) - 0.3, streetLength(lane.pts));
}

/** A line `off` metres to the left of another (to its right if negative), its corners kept. */
export function beyond(pts: P2[], off: number): P2[] {
  const dir = (a: P2, b: P2): P2 => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; };
  return pts.map((p, i): P2 => {
    const u = i ? dir(pts[i - 1], p) : dir(p, pts[1]);
    const v = i + 1 < pts.length ? dir(p, pts[i + 1]) : u;
    const k = 1 + u[0] * v[0] + u[1] * v[1];
    return [p[0] + ((u[0] + v[0]) / k) * off, p[1] + ((u[1] + v[1]) / k) * off];
  });
}

/** Every building line of the middle of the town, with the open ground on its right as it is walked. */
export const FRONTS: { id: string; line: P2[] }[] = [
  ...Object.entries(MARKET_LINES).map(([id, line]) => ({ id: `market-${id}`, line })),
  ...ways.flatMap((w) => [
    { id: `${w.id}-left`, line: beyond(w.pts, w.half) },
    { id: `${w.id}-right`, line: beyond(w.pts, -w.half).reverse() },
  ]),
];

/** A place behind a building line: `s` metres along it and `back` metres in, turned to face the open ground. */
export const onLine = (line: P2[], s: number, back: number): { x: number; z: number; rotY: number } => beside(line, s, back);
