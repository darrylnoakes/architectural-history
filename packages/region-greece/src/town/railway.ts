import { P, mix, tint, utilityPole, type Builder, type SiteProp } from '@ah/kit';
import { LINK_X } from './fastlines';
import { AVENUES, PLAIN, X, Z, ground, type P2 } from './plan';
import { Bag, Layers, flat, frame } from './small';

/*
 * The railways, outside the plots that draw their own lengths, with the power line and the lamps in the streets. The fast
 * roads are in highway.ts.
 *
 * The metre-gauge line of 1885 runs east and west along z -170. Trains stopped calling in July 2007 and the line has
 * been out of use since December 2010. The suburban line has two tracks of standard gauge at z -140.2 and -136: open to a
 * new station in September 2005, on to Kiato in July 2007, its wires live in December 2010. It goes over the harbour road
 * and, farther west, over the ground of a road of 2014, on bridges 5.4 m up. Both lines cross the torrent on girders.
 */
const FAR = 690;
const BALLAST = mix(P.gravel, P.concreteDark, 0.25);
const EARTH = mix(P.rendzinaSoil, P.bathaScrub, 0.45);
const RUST = mix(P.castIron, P.terracotta, 0.4);
const WEEDS = mix(P.summerGrass, P.oliveLeaf, 0.4);
interface Pt {
  x: number;
  z: number;
  y: number;
}
type V = [number, number, number];
const steps = (a: number, c: number, n: number) => Array.from({ length: n + 1 }, (_, i) => a + ((c - a) * i) / n);
/** A line of points with the direction square to it at each. */
const sides = (pts: Pt[]): P2[] => pts.map((_, i) => {
  const [p, q] = [pts[Math.max(0, i - 1)], pts[Math.min(pts.length - 1, i + 1)]];
  const l = Math.hypot(q.x - p.x, q.z - p.z);
  return [-(q.z - p.z) / l, (q.x - p.x) / l];
});
/** Draws a flat strip along a line: from offset s0 to s1 (right of the way positive), dy over the line. */
const ribbon = (T: Bag, pts: Pt[], n: P2[], s0: number, s1: number, dy: number) => {
  for (let i = 0; i + 1 < pts.length; i++) {
    const at = (j: number, s: number): V => [pts[j].x + n[j][0] * s, pts[j].y + dy, pts[j].z + n[j][1] * s];
    T.quad(at(i, s1), at(i + 1, s1), at(i + 1, s0), at(i, s0));
  }
};
/** The sides of a bank under a line, from half its width down to the ground. */
const bank = (T: Bag, pts: Pt[], n: P2[], half: number, slope: number) => {
  for (let i = 0; i + 1 < pts.length; i++)
    for (const s of [-1, 1]) {
      const at = (j: number, foot: boolean): V => {
        const h = Math.max(0, pts[j].y - ground(pts[j].x + n[j][0] * s * (half + 2), pts[j].z + n[j][1] * s * (half + 2)));
        const o = s * (half + (foot ? h * slope + 0.3 : 0));
        return [pts[j].x + n[j][0] * o, pts[j].y - (foot ? h + 0.15 : 0), pts[j].z + n[j][1] * o];
      };
      const [a, b, c, d] = [at(i, true), at(i + 1, true), at(i + 1, false), at(i, false)];
      if (s > 0) T.quad(a, b, c, d);
      else T.quad(d, c, b, a);
    }
};

// ------------------------------------------------------------------ railways

function track(b: Builder, pts: Pt[], o: { gauge: number; rail: number; ballast: number; sleeper: number }): void {
  const [B, S, R] = [new Bag(), new Bag(), new Bag()];
  const [g, w, h] = [o.gauge / 2, o.gauge * 1.05, 0.2];
  const n = sides(pts);
  ribbon(B, pts, n, -w, w, h);
  for (let i = 0; i + 1 < pts.length; i++) {
    const at = (j: number, s: number, y: number): V => [pts[j].x + n[j][0] * s, pts[j].y + y, pts[j].z + n[j][1] * s];
    B.quad(at(i, w + 0.4, -0.15), at(i + 1, w + 0.4, -0.15), at(i + 1, w, h), at(i, w, h));
    B.quad(at(i, -w, h), at(i + 1, -w, h), at(i + 1, -w - 0.4, -0.15), at(i, -w - 0.4, -0.15));
    for (const s of [-g, g]) {
      const e = 0.05;
      R.quad(at(i, s + e, h), at(i + 1, s + e, h), at(i + 1, s + e, h + 0.25), at(i, s + e, h + 0.25));
      R.quad(at(i, s - e, h + 0.25), at(i + 1, s - e, h + 0.25), at(i + 1, s - e, h), at(i, s - e, h));
      R.quad(at(i, s + e, h + 0.25), at(i + 1, s + e, h + 0.25), at(i + 1, s - e, h + 0.25), at(i, s - e, h + 0.25));
    }
    const L = Math.hypot(pts[i + 1].x - pts[i].x, pts[i + 1].z - pts[i].z);
    const m = Math.floor(L / 2.4);
    for (let k = 0; k < m; k++) {
      const t = (k + 0.5) / m;
      const p = (a: number, s: number): V => {
        const u = t + a / L;
        return [pts[i].x + (pts[i + 1].x - pts[i].x) * u + n[i][0] * s, pts[i].y + (pts[i + 1].y - pts[i].y) * u + h + 0.05, pts[i].z + (pts[i + 1].z - pts[i].z) * u + n[i][1] * s];
      };
      const e = o.gauge * 0.9;
      S.quad(p(-0.14, e), p(0.14, e), p(0.14, -e), p(-0.14, -e));
    }
  }
  B.add(b, o.ballast);
  S.add(b, o.sleeper);
  R.add(b, o.rail);
}
const onGround = (x: number, z: number) => Math.max(0.05, ground(x, z)) + 0.02;
/** The torrent where each line crosses it: the middle and half the length of the bridge. */
const OVER_METRE = { x: -387, half: 13, y: PLAIN + 0.02 };
const OVER_SUB = { x: -411, half: 17 };
/** A bridge of steel girders on two abutments of stone or concrete, along x. */
const girders = (b: Builder, x: number, half: number, y: number, z: number, wide: number, steel: number, stone: number, deep: number): void => {
  const L = new Layers();
  const f = frame(x, y, z);
  for (const s of [-1, 1]) {
    L.box(steel, f, -half, half, -deep, 0.14, s * wide - 0.16, s * wide + 0.16);
    L.box(stone, f, s * half - 1.2, s * half + 1.2, -y - 2.6, -0.02, -wide - 1.1, wide + 1.1);
  }
  L.box(tint(steel, -0.05), f, -half, half, -0.35, 0.08, -wide, wide);
  L.add(b);
};
const metre = (id: string, since: number, until: number | undefined, rail: number, ballast: number): SiteProp => ({
  id, since, ...(until === undefined ? {} : { until }),
  build(b) {
    const o = { gauge: 1, rail, ballast, sleeper: P.oakDark };
    const at = (l: number[]) => l.map((x) => ({ x, z: Z.rail, y: Math.abs(x - OVER_METRE.x) < OVER_METRE.half + 12 ? OVER_METRE.y : onGround(x, Z.rail) }));
    const [a, c] = [OVER_METRE.x - OVER_METRE.half - 12, OVER_METRE.x + OVER_METRE.half + 12];
    track(b, at([...steps(-FAR - 60, a, 9), ...steps(a, c, 5).slice(1), ...steps(c, X.station - 22, 16).slice(1)]), o);
    track(b, at(steps(X.station + 22, FAR + 60, 24)), o);
    girders(b, OVER_METRE.x, OVER_METRE.half, OVER_METRE.y, Z.rail, 1.5, rail === RUST ? mix(P.castIron, P.terracotta, 0.3) : P.castIron, P.limestone, 0.9);
  },
});
const PLANK = mix(P.oakDark, P.gravel, 0.45);
/** Roads over the line on the level: where, half the width, from when, and whether it has a keeper's hut. */
const CROSSINGS: [string, number, number, number, boolean][] = [['harbour-road', 0, 3.6, 1885, true], ['new-station', 354, 2.5, 2005, false]];
const crossing = ([id, x, half, since, hut]: (typeof CROSSINGS)[number]): SiteProp => ({
  id: `railway-crossing-${id}`, since,
  build(b) {
    const L = new Layers();
    const g = ground(x, Z.rail);
    const f = frame(x, g, Z.rail);
    L.box(PLANK, f, -half, half, -0.2, 0.43, -1.3, 1.3);
    const T = L.of(mix(P.gravel, P.rendzinaSoil, 0.4));
    for (const s of [-1, 1]) {
      const e = (o: number, y: number, w: number): V => [x + w, g + y, Z.rail + s * o];
      const [p, q] = s > 0 ? [half, -half] : [-half, half];
      T.quad(e(5.6, 0.06, q), e(5.6, 0.06, p), e(1.3, 0.42, p), e(1.3, 0.42, q));
      for (const w of [-half, half]) {
        T.tri(e(5.6, 0.06, w), e(1.3, 0.42, w), e(1.3, 0, w));
        T.tri(e(1.3, 0, w), e(1.3, 0.42, w), e(5.6, 0.06, w));
      }
    }
    L.add(b);
    for (const s of [-1, 1]) {
      const [px, pz] = [x + s * (half + 0.9), Z.rail + s * 5];
      b.box(0.22, 1.3, 0.22, P.whitewash, { at: [px, g, pz], ...flat });
      b.beam([px, g + 1.15, pz], [px - s * 0.7, g + 5, pz], 0.1, 0.12, P.whitewash, flat);
    }
    if (!hut) return;
    b.box(2.2, 2.6, 2.2, P.limewash, { at: [x - half - 4, g, Z.rail + 5.4], ...flat });
    b.box(2.7, 0.16, 2.7, P.terracotta, { at: [x - half - 4, g + 2.6, Z.rail + 5.4], ...flat });
  },
});
const telegraph: SiteProp = {
  id: 'telegraph-poles', since: 1885, until: 1995,
  build(b) {
    for (let x = -640; x < 680; x += 44) {
      const z = Z.rail + 5;
      if (Math.abs(x - X.station) < 28 || Math.abs(x) < 12) continue;
      const y = ground(x, z) - 0.2;
      b.cyl(0.1, 6.2, P.oakDark, { at: [x, y, z], segs: 5, ...flat });
      for (const h of [5.1, 5.7]) b.box(0.1, 0.1, 1.4, P.oakDark, { at: [x, y + h, z], ...flat });
    }
  },
};
const SUB_Y = 5.4;
const T_ST = 354;
/** Height of the suburban tracks: up to the bridges over the two roads and down again. */
const subY = (x: number) => 0.72 + (SUB_Y - 0.72) * Math.max(0, ...[0, LINK_X].map((c) => Math.min(1, 1 - (Math.abs(x - c) - 9) / RAMP)));
const RAMP = 150;
const PALE = tint(P.concrete, 0.05);
const TRACKS = [Z.suburban - 2.1, Z.suburban + 2.1];
const suburban: SiteProp = {
  id: 'railway-suburban', since: 2005,
  build(b) {
    const L = new Layers();
    const [w0, w1, w2, w3] = [LINK_X - 9 - RAMP, LINK_X - 9, LINK_X + 9, LINK_X + 9 + RAMP];
    const e0 = -9 - RAMP;
    const [o0, o1] = [OVER_SUB.x - OVER_SUB.half, OVER_SUB.x + OVER_SUB.half];
    const xs = [...steps(-FAR - 60, w0, 5), ...steps(w0, w1, 6).slice(1), w2, ...steps(w2, Math.min(w3, e0), 5).slice(1), ...steps(e0, -9, 5), 9, ...steps(9, 9 + RAMP, 5).slice(1), ...steps(9 + RAMP, T_ST - 30, 5).slice(1)].filter((x, i, l) => !i || x > l[i - 1] + 0.5);
    const east = steps(T_ST + 30, FAR + 60, 10);
    const y = (x: number) => (x < w0 || x > 9 + RAMP ? onGround(x, Z.suburban) : subY(x));
    for (const l of [xs, east]) for (const z of TRACKS) track(b, l.map((x) => ({ x, z, y: y(x) })), { gauge: 1.435, rail: P.steel, ballast: BALLAST, sleeper: P.concrete });
    for (const [l0, l1] of [[w0, o0], [o1, w1], [w2, Math.min(w3, e0)], [e0, -9], [9, 9 + RAMP]]) {
      if (l1 - l0 < 2) continue;
      const pts = steps(l0, l1, 6).map((x) => ({ x, z: Z.suburban, y: subY(x) }));
      const n = sides(pts);
      ribbon(L.of(BALLAST), pts, n, -5.2, 5.2, 0);
      bank(L.of(EARTH), pts, n, 5.2, 1.3);
    }
    for (const x of [0, LINK_X]) {
      const f = frame(x, 0, Z.suburban);
      L.box(PALE, f, -9, 9, SUB_Y - 0.95, SUB_Y - 0.02, -5.4, 5.4);
      L.of(tint(PALE, -0.08)).quad(f(-9, SUB_Y - 0.95, -5.4), f(9, SUB_Y - 0.95, -5.4), f(9, SUB_Y - 0.95, 5.4), f(-9, SUB_Y - 0.95, 5.4));
      for (const s of [-1, 1]) {
        L.box(tint(PALE, -0.04), f, s * 8.2 - 0.9, s * 8.2 + 0.9, -0.2, SUB_Y - 0.9, -11.5, 11.5);
        L.box(PALE, f, -9.6, 9.6, SUB_Y, SUB_Y + 1, s * 5.25 - 0.12, s * 5.25 + 0.12);
      }
    }
    girders(b, OVER_SUB.x, OVER_SUB.half, subY(OVER_SUB.x) - 0.1, Z.suburban, 4.9, PALE, tint(PALE, -0.04), 1.5);
    L.add(b);
  },
};
const wires: SiteProp = {
  id: 'railway-suburban-wires', since: 2010,
  build(b) {
    const L = new Layers();
    const y = (x: number) => (x < LINK_X - 9 - RAMP || x > 9 + RAMP ? onGround(x, Z.suburban) : subY(x));
    const l = [...steps(-660, LINK_X - 20, 8), ...steps(LINK_X + 20, -20, 7), ...steps(20, 310, 7), ...steps(400, 660, 6)];
    for (const x of l) for (const s of [-1, 1]) {
      const f = frame(x, y(x), Z.suburban, s > 0 ? 0 : Math.PI);
      L.box(P.steel, f, -0.12, 0.12, -0.3, 7.5, 4.5, 4.75);
      L.box(P.steel, f, -0.05, 0.05, 6.6, 6.7, 1.9, 4.5);
      L.box(P.steel, f, -0.05, 0.05, 5.95, 6.6, 2.05, 2.15);
    }
    for (let i = 0; i + 1 < l.length; i++) {
      if (l[i] < T_ST && l[i + 1] > T_ST) continue;
      for (const z of TRACKS) for (const h of [5.95, 7]) b.beam([l[i], y(l[i]) + h, z], [l[i + 1], y(l[i + 1]) + h, z], 0.05, 0.05, P.castIron, flat);
    }
    L.add(b);
  },
};

// ------------------------------------------------------------------ power and light

const PYLON_Z = -28;
const pylons: SiteProp = {
  id: 'pylons', since: 1962,
  build(b) {
    const T = new Bag();
    const h = 24;
    const xs = [250, 350, 450, 550, 650];
    for (const x of xs) {
      const y = ground(x, PYLON_Z) - 0.2;
      for (const s of [-1, 1]) for (const t of [-1, 1]) b.beam([x + s * 1.7, y, PYLON_Z + t * 1.7], [x + s * 0.35, y + h, PYLON_Z + t * 0.35], 0.15, 0.15, P.steel, flat);
      for (const [v, w] of [[0.72, 4.6], [0.86, 3.7], [0.99, 2.8]]) T.box(frame(x, y, PYLON_Z), -0.15, 0.15, h * v, h * v + 0.25, -w, w);
      for (const v of [0.25, 0.5]) for (const t of [-1, 1]) T.box(frame(x, y, PYLON_Z), -1.7 + v * 1.35, 1.7 - v * 1.35, h * v, h * v + 0.1, t * (1.7 - v * 1.35) - 0.05, t * (1.7 - v * 1.35) + 0.05);
    }
    T.add(b, P.steel);
    for (let i = 0; i + 1 < xs.length; i++)
      for (const [v, w] of [[0.72, 4.4], [0.86, 3.5]]) for (const s of [-1, 1]) {
        const p = (t: number): V => [xs[i] + (xs[i + 1] - xs[i]) * t, ground(xs[i], PYLON_Z) + h * v - 0.8 - 14 * t * (1 - t), PYLON_Z + s * w];
        for (let k = 0; k < 3; k++) b.beam(p(k / 3), p((k + 1) / 3), 0.05, 0.05, P.castIron, flat);
      }
  },
};
type PoleLine = [x0: number, z0: number, x1: number, z1: number, off: number];
/** Lamps on poles along the streets, from the years when the current came. */
const poles = (id: string, since: number, style: 'concrete' | 'timber', lines: PoleLine[]): SiteProp => ({
  id: `poles-${id}`, since,
  build(b) {
    for (const [x0, z0, x1, z1, off] of lines) {
      const D = Math.hypot(x1 - x0, z1 - z0);
      const [ux, uz] = [(x1 - x0) / D, (z1 - z0) / D];
      for (let t = 14; t < D - 6; t += 43) {
        const [x, z] = [x0 + ux * t - uz * off, z0 + uz * t + ux * off];
        if (ux && [0, -59, ...AVENUES].some((c) => Math.abs(x - c) < 7)) continue;
        if (uz && [Z.quay, Z.coast, Z.inland, Z.rail, Z.suburban, Z.isthmus, -94].some((c) => Math.abs(z - c) < 15)) continue;
        utilityPole(b, style, [x, ground(x, z), z], ux ? 0 : Math.PI / 2, { h: 8, wires: 0, lamp: true });
      }
    }
  },
});
export const railProps: SiteProp[] = [
  metre('railway-metre', 1885, 2010, P.steel, BALLAST),
  metre('railway-metre-disused', 2010, undefined, RUST, mix(BALLAST, WEEDS, 0.55)),
  ...CROSSINGS.map(crossing),
  telegraph,
  suburban,
  wires,
  pylons,
  poles('new-town', 1932, 'concrete', [[0, Z.coast, 413, Z.coast, 4.6], [0, Z.quay, 413, Z.quay, 4.6]]),
  poles('harbour-road', 1955, 'concrete', [[0, -205, 0, -80, 4.7]]),
];
