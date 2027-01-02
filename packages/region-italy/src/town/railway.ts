import { P, mix, tint, type Builder, type SiteProp, type Vec3 } from '@ah/kit';
import { type P2 } from './plan';
import { Layers, flat, frame } from './small';

/*
 * The railway of 1864: a double line past the south of the town. It comes up the plain from the south-west, runs level
 * and straight by the station, climbs a low bank to cross the river on a lattice girder bridge, and goes on east.
 * The station plot lays its own two tracks between x -20 and 20; the line runs up to them from either side.
 */
export const RAIL_Z = 193.625;
const HALF_GAP = 1.125;
/** The middle of the line, west to east. */
export const RAIL: P2[] = (() => {
  const out: P2[] = [];
  for (let x = -1400; x <= 1400; x += x > -470 && x < 640 ? 10 : 25) {
    // straight through the town, then away round the foot of the southern hills on the west
    const w = Math.max(0, -250 - x);
    const e = Math.max(0, x - 610);
    out.push([x, RAIL_Z + (w * w) / 5600 / (1 + w / 900) + (e * e) / 5200]);
  }
  return out;
})();
/** Height of the ballast's foot over the plain: a bank up to the river bridge and down from it. */
const ease = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
export const railUp = (x: number): number => 2.3 * ease((x - 306) / 90) * (1 - 0.35 * ease((x - 640) / 200));
/** The river bridge: from abutment to abutment. */
export const RAIL_BRIDGE: [number, number] = [396, 436];

const BALLAST = 0x8d8778;
const at = (i: number, off: number, y: number): Vec3 => {
  const [a, b] = [RAIL[Math.max(0, i - 1)], RAIL[Math.min(RAIL.length - 1, i + 1)]];
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return [RAIL[i][0] - ((b[1] - a[1]) / l) * off, y, RAIL[i][1] + ((b[0] - a[0]) / l) * off];
};

function line(b: Builder, ground: (x: number, z: number) => number): void {
  const L = new Layers();
  const [bed, turf, rail, sleeper] = [L.of(BALLAST), L.of(mix(P.meadow, 0x8f8f5a, 0.3)), L.of(P.steel), L.of(0x5a4c40)];
  for (let i = 0; i + 1 < RAIL.length; i++) {
    const [x0, x1] = [RAIL[i][0], RAIL[i + 1][0]];
    const spans = x0 < -20 && x1 > -20 ? [[x0, -20]] : x0 < 20 && x1 > 20 ? [[20, x1]] : x0 >= -20 && x1 <= 20 ? [] : [[x0, x1]];
    if (!spans.length) continue;
    const bridge = x1 > RAIL_BRIDGE[0] && x0 < RAIL_BRIDGE[1];
    const g = (k: number) => Math.max(0, ground(RAIL[k][0], RAIL[k][1]));
    const [u0, u1] = [g(i) + railUp(x0), g(i + 1) + railUp(x1)];
    const p = (k: 0 | 1, off: number, y: number): Vec3 => at(i + k, off, (k ? u1 : u0) + y);
    const strip = (T: typeof bed, o0: number, y0: number, o1: number, y1: number) => T.quad(p(0, o1, y1), p(1, o1, y1), p(1, o0, y0), p(0, o0, y0));
    if (!bridge) {
      strip(bed, -2.6, 0.18, 2.6, 0.18);
      strip(bed, -3.5, -0.05, -2.6, 0.18);
      strip(bed, 2.6, 0.18, 3.5, -0.05);
      const run = (k: 0 | 1) => 3.5 + Math.max(0, railUp(k ? x1 : x0)) * 1.5 + 0.2;
      if (railUp(x0) + railUp(x1) > 0.02) for (const s of [1, -1]) {
        const q = (k: 0 | 1, f: boolean): Vec3 => at(i + k, s * (f ? run(k) : 3.5), f ? g(i + k) - 0.15 : (k ? u1 : u0) - 0.05);
        if (s > 0) turf.quad(q(0, true), q(1, true), q(1, false), q(0, false));
        else turf.quad(q(0, false), q(1, false), q(1, true), q(0, true));
      }
    }
    for (const t of [-HALF_GAP, HALF_GAP]) for (const s of [-0.7175, 0.7175]) {
      strip(rail, t + s - 0.05, 0.43, t + s + 0.05, 0.43);
      if (Math.abs(x0) < 460) {
        strip(rail, t + s - 0.05, 0.28, t + s - 0.05, 0.43);
        strip(rail, t + s + 0.05, 0.43, t + s + 0.05, 0.28);
      }
    }
    if (Math.abs(x0) < 730) {
      const n = Math.round((x1 - x0) / 1.25);
      for (let j = 0; j < n; j++) {
        const f = (v: Vec3, w: Vec3, t: number): Vec3 => [v[0] + (w[0] - v[0]) * t, v[1] + (w[1] - v[1]) * t, v[2] + (w[2] - v[2]) * t];
        const [a, c] = [j / n, j / n + 0.26 / (x1 - x0)];
        for (const t of [-HALF_GAP, HALF_GAP]) sleeper.quad(f(p(0, t + 1.05, 0.3), p(1, t + 1.05, 0.3), a), f(p(0, t + 1.05, 0.3), p(1, t + 1.05, 0.3), c), f(p(0, t - 1.05, 0.3), p(1, t - 1.05, 0.3), c), f(p(0, t - 1.05, 0.3), p(1, t - 1.05, 0.3), a));
      }
    }
  }
  L.add(b);
}

/** Lattice girders on stone piers, as the railway companies built them in the 1860s. */
function riverBridge(b: Builder): void {
  const [x0, x1] = RAIL_BRIDGE;
  const y = railUp(416);
  const iron = 0x6d7a78;
  const L = new Layers();
  const f = frame(0, y, RAIL_Z);
  const long = x1 - x0;
  L.box(tint(iron, -0.05), f, x0 - 1, x1 + 1, -0.35, 0.16, -3.3, 3.3);
  for (const z of [-3.2, 3.2]) {
    for (const [a, c] of [[-0.5, -0.25], [2.5, 2.75]]) L.box(iron, f, x0 - 1, x1 + 1, a, c, z - 0.22, z + 0.22);
    const n = 20;
    const T = L.of(iron);
    for (let i = 0; i < n; i++) for (const [p, q] of [[0, 1], [1, 0]]) {
      const [a, c] = [x0 + (long * (i + p)) / n, x0 + (long * (i + q)) / n];
      for (const s of [0.05, -0.05]) {
        const quad: Vec3[] = [f(a - 0.09, -0.3, z + s), f(a + 0.09, -0.3, z + s), f(c + 0.09, 2.55, z + s), f(c - 0.09, 2.55, z + s)];
        if (s > 0) T.quad(quad[0], quad[1], quad[2], quad[3]);
        else T.quad(quad[1], quad[0], quad[3], quad[2]);
      }
    }
    for (let i = 0; i <= 4; i++) L.box(tint(iron, 0.03), f, x0 + (long * i) / 4 - 0.15, x0 + (long * i) / 4 + 0.15, -0.5, 2.75, z - 0.26, z + 0.26);
  }
  L.add(b);
  // one pier in the river and an abutment on each bank, of rusticated stone
  const stone = tint(P.pietraForte, 0.02);
  b.box(2.2, y + 3.4, 8.4, stone, { at: [416, -3.9, RAIL_Z], ...flat });
  for (const s of [-1, 1]) b.cyl(1.1, y + 3.4, stone, { at: [416, -3.9, RAIL_Z + s * 4.2], segs: 10, ...flat });
  for (const s of [-1, 1]) b.box(5, y + 2.4, 9, stone, { at: [s < 0 ? x0 - 2.2 : x1 + 2.2, -2.9, RAIL_Z], ...flat });
}

const wires = (b: Builder, ground: (x: number, z: number) => number): void => {
  const L = new Layers();
  let last: [Vec3, Vec3] | null = null;
  for (let i = 2; i < RAIL.length - 2; i += 1) {
    const [x, z] = RAIL[i];
    if (Math.abs(x) > 1000 || (Math.round(x / 10) * 10) % 50 !== 0) continue;
    const y = Math.max(0, ground(x, z)) + railUp(x);
    const c = at(i, 0, y);
    if (Math.abs(x) >= 30) {
      const [p, q] = [at(i, -3.9, 0), at(i, 3.9, 0)];
      const f = frame(c[0], y, c[2], Math.atan2(-(q[0] - p[0]), q[2] - p[2]) * -1);
      L.box(P.steel, f, -0.09, 0.09, -0.4 - railUp(x), 7.4, -3.99, -3.81);
      L.box(P.steel, f, -0.05, 0.05, 6.75, 6.87, -3.9, 2);
    }
    const now: [Vec3, Vec3] = [at(i, -HALF_GAP, y + 6.1), at(i, HALF_GAP, y + 6.1)];
    if (last) for (const k of [0, 1]) {
      const [u, v] = [last[k], now[k]];
      const T = L.of(P.iron);
      T.quad([u[0], u[1] - 0.03, u[2]], [v[0], v[1] - 0.03, v[2]], [v[0], v[1] + 0.03, v[2]], [u[0], u[1] + 0.03, u[2]]);
      T.quad([v[0], v[1] - 0.03, v[2]], [u[0], u[1] - 0.03, u[2]], [u[0], u[1] + 0.03, u[2]], [v[0], v[1] + 0.03, v[2]]);
    }
    last = now;
  }
  L.add(b);
};

export const railProps: SiteProp[] = [
  { id: 'railway', since: 1864, build: line },
  { id: 'railway-river-bridge', since: 1864, solid: true, build: riverBridge },
  // electrified between the wars
  { id: 'catenary', since: 1935, build: wires },
];
