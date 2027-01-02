import { P, mix, smoothstep, tint, utilityPole, type Builder, type SiteProp } from '@ah/kit';
import { AVENUES, X, Z, ground, type P2 } from './plan';
import { Bag, Layers, flat, frame } from './small';

/*
 * The railways and the motorway, outside the plots that draw their own lengths.
 *
 * The metre-gauge line of 1885 runs east and west along z -300; it has been out of use since 2011. The suburban line of
 * 2005 has two tracks of standard gauge at z -250.2 and -246, and goes over the harbour road on a bridge 5.4 m up.
 * The motorway of 1969 runs along z -210 and crosses the harbour road 5.9 m up. The new road to the south, of 2008,
 * leaves it at the west by a junction on two levels, goes over the west road and the viaduct's plot 8.2 m up, and
 * enters the hills by two tunnels. At the junction the way from Athens to the south leaves on the right, climbs beside
 * the motorway and turns left over it on a bridge; the way from the south to Athens comes down on the south side and
 * joins from the right. Nothing crosses on the level. (Nobody turns between the west and the south here.)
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
const metre = (id: string, since: number, until: number | undefined, rail: number, ballast: number): SiteProp => ({
  id, since, ...(until === undefined ? {} : { until }),
  build(b) {
    for (const [a, c] of [[-FAR - 60, X.station - 22], [X.station + 22, FAR + 60]]) track(b, steps(a, c, 24).map((x) => ({ x, z: Z.rail, y: onGround(x, Z.rail) })), { gauge: 1, rail, ballast, sleeper: P.oakDark });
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
/** Height of the suburban tracks: up to the bridge over the harbour road and down again. */
const subY = (x: number) => 0.72 + (SUB_Y - 0.72) * Math.min(1, Math.max(0, (Math.abs(x) < 9 ? 1 : 1 - (Math.abs(x) - 9) / 190)));
const PALE = tint(P.concrete, 0.05);
const suburban: SiteProp = {
  id: 'railway-suburban', since: 2005,
  build(b) {
    const L = new Layers();
    const xs = [...steps(-FAR - 60, -199, 8), ...steps(-199, -9, 6).slice(1), ...steps(-9, 9, 1).slice(1), ...steps(9, 199, 6).slice(1), ...steps(199, T_ST - 30, 3).slice(1)];
    const east = steps(T_ST + 30, FAR + 60, 10);
    for (const l of [xs, east]) {
      for (const z of [-250.2, -246]) track(b, l.map((x) => ({ x, z, y: Math.abs(x) < 200 ? subY(x) : onGround(x, z) })), { gauge: 1.435, rail: P.steel, ballast: BALLAST, sleeper: P.concrete });
    }
    for (const l of [steps(-199, -9, 6), steps(9, 199, 6)]) {
      const pts = l.map((x) => ({ x, z: Z.suburban, y: subY(x) }));
      const n = sides(pts);
      ribbon(L.of(BALLAST), pts, n, -5.2, 5.2, 0);
      bank(L.of(EARTH), pts, n, 5.2, 1.3);
    }
    const f = frame(0, 0, Z.suburban);
    L.box(PALE, f, -9, 9, SUB_Y - 0.95, SUB_Y - 0.02, -5.4, 5.4);
    L.of(tint(PALE, -0.08)).quad([-9, SUB_Y - 0.95, Z.suburban - 5.4], [9, SUB_Y - 0.95, Z.suburban - 5.4], [9, SUB_Y - 0.95, Z.suburban + 5.4], [-9, SUB_Y - 0.95, Z.suburban + 5.4]);
    for (const s of [-1, 1]) {
      L.box(tint(PALE, -0.04), f, s * 8.2 - 0.9, s * 8.2 + 0.9, -0.2, SUB_Y - 0.9, -11.5, 11.5);
      L.box(PALE, f, -9.6, 9.6, SUB_Y, SUB_Y + 1, s * 5.25 - 0.12, s * 5.25 + 0.12);
    }
    L.add(b);
  },
};
const wires: SiteProp = {
  id: 'railway-suburban-wires', since: 2010,
  build(b) {
    const L = new Layers();
    const y = (x: number) => (Math.abs(x) < 200 ? subY(x) : onGround(x, Z.suburban));
    const l = [...steps(-660, -20, 15), ...steps(20, 310, 7), ...steps(400, 660, 6)];
    for (const x of l) for (const s of [-1, 1]) {
      const f = frame(x, y(x), Z.suburban, s > 0 ? 0 : Math.PI);
      L.box(P.steel, f, -0.12, 0.12, -0.3, 7.5, 4.5, 4.75);
      L.box(P.steel, f, -0.05, 0.05, 6.6, 6.7, 1.9, 4.5);
      L.box(P.steel, f, -0.05, 0.05, 5.95, 6.6, 2.05, 2.15);
    }
    for (let i = 0; i + 1 < l.length; i++) {
      if (l[i] < T_ST && l[i + 1] > T_ST) continue;
      for (const z of [-250.2, -246]) for (const h of [5.95, 7]) b.beam([l[i], y(l[i]) + h, z], [l[i + 1], y(l[i + 1]) + h, z], 0.05, 0.05, P.castIron, flat);
    }
    L.add(b);
  },
};

// ------------------------------------------------------------------ the motorway

const ROAD_Y = 5.9;
const HALF = 14.6;
const OVER = 12;
export const motorwayY = (x: number) => 0.8 + (ROAD_Y - 0.8) * Math.min(1, Math.max(0, 1 - (Math.abs(x) - OVER) / 150));
/** The steel barrier down the middle of a road. */
function barrier(L: Layers, pts: Pt[]): void {
  const n = sides(pts);
  const T = L.of(P.steel);
  for (let i = 0; i + 1 < pts.length; i++) for (const s of [-0.35, 0.35]) {
    const at = (k: number, dy: number): V => [pts[k].x + n[k][0] * s, pts[k].y + dy, pts[k].z + n[k][1] * s];
    const e = [at(i, 0.45), at(i + 1, 0.45), at(i + 1, 0.78), at(i, 0.78)];
    T.quad(e[0], e[1], e[2], e[3]);
    T.quad(e[3], e[2], e[1], e[0]);
  }
}
/** The carriageways along a line of points, on a bank or over a bridge; `noLeft`, `noRight`: no line along that edge. */
function carriages(L: Layers, pts: Pt[], banked: boolean, o: { noLeft?: boolean; noRight?: boolean } = {}): void {
  const n = sides(pts);
  const tar = mix(P.asphalt, P.concreteDark, 0.15);
  for (const s of [-1, 1]) {
    const [a, c] = s > 0 ? [0.6, HALF] : [-HALF, -0.6];
    ribbon(L.of(tar), pts, n, a, c, 0);
    ribbon(L.of(P.white), pts, n, s * 2 - 0.08, s * 2 + 0.08, 0.03);
    if (!(s > 0 ? o.noRight : o.noLeft)) ribbon(L.of(P.white), pts, n, s * 12.4 - 0.08, s * 12.4 + 0.08, 0.03);
  }
  ribbon(L.of(banked ? EARTH : P.concrete), pts, n, -0.6, 0.6, 0.02);
  for (let i = 0; i + 1 < pts.length; i++) {
    const [p, q] = [pts[i], pts[i + 1]];
    const at = (t: number, s: number, dy: number): V => [p.x + (q.x - p.x) * t + (n[i][0] + (n[i + 1][0] - n[i][0]) * t) * s, p.y + (q.y - p.y) * t + dy, p.z + (q.z - p.z) * t + (n[i][1] + (n[i + 1][1] - n[i][1]) * t) * s];
    const m = Math.max(1, Math.round(Math.hypot(q.x - p.x, q.z - p.z) / 12));
    for (let k = 0; k < m; k++) for (const s of [-9, -5.5, 5.5, 9]) {
      const [u, v] = [(k + 0.2) / m, (k + 0.55) / m];
      L.of(P.white).quad(at(u, s + 0.07, 0.03), at(v, s + 0.07, 0.03), at(v, s - 0.07, 0.03), at(u, s - 0.07, 0.03));
    }
  }
  if (banked) bank(L.of(EARTH), pts, n, HALF, 1.1);
}
/** A bridge of concrete under the carriageways, over an opening of half the width `half`, along a straight line. */
function overpass(L: Layers, x: number, z: number, y: number, half: number, turn: number): void {
  const f = frame(x, 0, z, turn);
  L.box(P.concrete, f, -half, half, y - 1.05, y - 0.03, -14.9, 14.9);
  const T = L.of(tint(P.concrete, -0.08));
  T.quad(f(-half, y - 1.05, -14.9), f(half, y - 1.05, -14.9), f(half, y - 1.05, 14.9), f(-half, y - 1.05, 14.9));
  for (const s of [-1, 1]) {
    L.box(tint(P.concrete, -0.04), f, s * (half + 0.2) - 0.6, s * (half + 0.2) + 0.6, -0.2, y - 0.05, -14.6 - (y - 0.8) * 1.1, 14.6 + (y - 0.8) * 1.1);
    L.box(P.concrete, f, -half - 1, half + 1, y, y + 0.9, s * 14.75 - 0.15, s * 14.75 + 0.15);
  }
}
const mainPt = (x: number): Pt => ({ x, z: Z.motorway, y: Math.abs(x) < 170 ? motorwayY(x) : Math.max(0.05, ground(x, Z.motorway)) + 0.1 });
const HIGH = 8.2;
const VX = X.viaduct;
export const TUNNEL_Z = 508;
/** Where the two ways of the junction become the two carriageways of the road to the south, and its height from there. */
export const JOIN_Z = -100;
export const southY = (z: number): number => HIGH - 1.8 * Math.min(1, Math.max(0, (110 - z) / (110 - JOIN_Z)));

/**
 * The junction. Each of its two ways is a line of points along its left edge, in the direction of the traffic, with its
 * width at each: it opens out of the motorway's edge, or closes into it, as one more lane, and is a carriageway of
 * the road to the south at its other end.
 */
export interface Slip extends Pt {
  w: number;
  /** Square to the way, to its right: so that two lengths meet without a gap. */
  n?: P2;
}
const WIDE = 9;
const FULL = HALF - 0.6;
/** Where the lane to the south opens and is whole, and where the lane from the south is whole and has closed. */
const [OUT0, OUT1, IN0, IN1] = [-150, -215, VX + 0.6 + 94.5, -235];
const DECK = 7.2;
const [OVER_X, OVER_Z, OVER_R] = [-337.6, -130.8, 95.5];
const rad = (deg: number) => (deg * Math.PI) / 180;
const overPt = (deg: number): Slip => ({ x: OVER_X - OVER_R * Math.sin(rad(deg)), z: OVER_Z - OVER_R * Math.cos(rad(deg)), y: deg < 57 ? DECK : DECK + (southY(JOIN_Z) - DECK) * ((deg - 57) / 51), w: WIDE });
/** A rise that starts and ends gently. */
const ease = (t: number) => 0.5 * t + 0.5 * t * t * (3 - 2 * t);
/** The bridge runs from 6.5 to 57 degrees of the curve, on a pillar at the verge and one in the middle of the motorway. */
const BRIDGE = [6.5, 17, 37.6, 57];
const climb = (x: number): number => mainPt(OUT1).y + (DECK - mainPt(OUT1).y) * ease(Math.min(1, (OUT1 - x) / (OUT1 - overPt(BRIDGE[0]).x)));
const edgeN = Z.motorway - HALF;
const edgeS = Z.motorway + HALF;
const OUT_LANE: Slip[] = [OUT0, -162, OUT1].map((x) => ({ ...mainPt(x), z: edgeN, w: (WIDE * (OUT0 - x)) / (OUT0 - OUT1) }));
const OUT_CLIMB: Slip[] = [...steps(OUT1, OVER_X, 10).map((x) => ({ x, z: edgeN - (OVER_R - OVER_Z + edgeN) * smoothstep(0, 40, OUT1 - x), y: climb(x), w: WIDE })), { ...overPt(BRIDGE[0]), y: DECK }];
const OUT_BRIDGE: Slip[] = [...steps(BRIDGE[0], BRIDGE[2], 5), ...steps(BRIDGE[2], BRIDGE[3], 3).slice(1)].map(overPt);
const OUT_DOWN: Slip[] = [...steps(BRIDGE[3], 90, 5).map(overPt), ...steps(OVER_Z, JOIN_Z, 3).slice(1).map((z): Slip => {
  const t = (z - OVER_Z) / (JOIN_Z - OVER_Z);
  const e = smoothstep(0, 1, t);
  return { x: OVER_X - OVER_R + (VX - 0.6 - OVER_X + OVER_R) * e, z, y: overPt(90).y + (southY(JOIN_Z) - overPt(90).y) * t, w: WIDE + (FULL - WIDE) * e };
})];
const IN_CURVE: Slip[] = [{ x: VX + 0.6, z: JOIN_Z, y: southY(JOIN_Z), w: FULL }, ...steps(0, 90, 14).map((deg): Slip => ({
  x: IN0 - 94.5 * Math.cos(rad(deg)), z: JOIN_Z - 0.9 - 94.5 * Math.sin(rad(deg)),
  y: mainPt(IN0).y + (southY(JOIN_Z) - mainPt(IN0).y) * ease(1 - deg / 90), w: FULL + (WIDE - FULL) * smoothstep(0, 32, deg),
}))];
const IN_LANE: Slip[] = [IN0, IN1].map((x) => ({ ...mainPt(x), z: edgeS, w: (WIDE * (IN1 - x)) / (IN1 - IN0) }));
{
  const way = [...OUT_CLIMB, ...OUT_BRIDGE.slice(1), ...OUT_DOWN.slice(1)];
  const n = sides(way);
  way.forEach((p, i) => { p.n = n[i]; });
  OUT_BRIDGE[0].n = OUT_CLIMB[OUT_CLIMB.length - 1].n;
  OUT_DOWN[0].n = OUT_BRIDGE[OUT_BRIDGE.length - 1].n;
}
/** The lengths of the junction on which traffic has its two lanes. */
export const SLIPS: Slip[][] = [[...OUT_CLIMB, ...OUT_BRIDGE.slice(1), ...OUT_DOWN.slice(1, 6)], IN_CURVE.slice(6)];

type Side = 'bank' | 'wall' | 'none';
/** One way of the junction, with what holds it up on its left and on its right, and a steel rail where it is high. */
function slip(L: Layers, pts: Slip[], left: Side, right: Side, o: { lines?: boolean; slope?: number } = {}): void {
  const n = sides(pts).map((v, i) => pts[i].n ?? v);
  const at = (i: number, s: number, dy: number): V => [pts[i].x + n[i][0] * s, pts[i].y + dy, pts[i].z + n[i][1] * s];
  const strip = (color: number, s0: (p: Slip) => number, s1: (p: Slip) => number, dy: number) => {
    for (let i = 0; i + 1 < pts.length; i++) L.of(color).quad(at(i, s1(pts[i]), dy), at(i + 1, s1(pts[i + 1]), dy), at(i + 1, s0(pts[i + 1]), dy), at(i, s0(pts[i]), dy));
  };
  strip(mix(P.asphalt, P.concreteDark, 0.15), () => 0, (p) => p.w, 0);
  // (a lane that opens from the motorway laps a little over its edge, so that no seam shows)
  if (o.lines === false) strip(mix(P.asphalt, P.concreteDark, 0.15), () => -0.5, () => 0.2, 0.01);
  // the lines keep to those of the carriageways where it is as wide as they are
  const wide = (p: Slip) => Math.max(0, (p.w - WIDE) / (FULL - WIDE));
  const lineR = (p: Slip) => p.w - 1.2 - wide(p);
  const lineL = (p: Slip) => 0.6 + 0.8 * wide(p);
  strip(P.white, (p) => lineR(p) - 0.08, (p) => lineR(p) + 0.08, 0.03);
  if (o.lines !== false) {
    strip(P.white, (p) => lineL(p) - 0.08, (p) => lineL(p) + 0.08, 0.03);
    for (let i = 0; i + 1 < pts.length; i++) {
      const [p, q] = [pts[i], pts[i + 1]];
      if (p.w > WIDE + 0.1 || q.w > WIDE + 0.1) continue;
      const m = Math.max(1, Math.round(Math.hypot(q.x - p.x, q.z - p.z) / 12));
      const on = (t: number, s: number): V => { const [a, c] = [at(i, s, 0.03), at(i + 1, s, 0.03)]; return [a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t, a[2] + (c[2] - a[2]) * t]; };
      for (let k = 0; k < m; k++) L.of(P.white).quad(on((k + 0.2) / m, 4.27), on((k + 0.55) / m, 4.27), on((k + 0.55) / m, 4.13), on((k + 0.2) / m, 4.13));
    }
  }
  for (const s of [-1, 1]) {
    const how = s < 0 ? left : right;
    if (how === 'none') continue;
    const off = (i: number) => (s < 0 ? 0 : pts[i].w);
    const foot = (i: number): V => {
      const [x, , z] = at(i, off(i) + s * 2, 0);
      const h = Math.max(0, pts[i].y - ground(x, z));
      return at(i, off(i) + (how === 'wall' ? 0 : s * (h * (o.slope ?? 1.1) + 0.3)), -h - 0.15);
    };
    const T = L.of(how === 'wall' ? tint(P.concrete, -0.04) : EARTH);
    for (let i = 0; i + 1 < pts.length; i++) {
      const [a, b, c, d] = [foot(i), foot(i + 1), at(i + 1, off(i + 1), 0), at(i, off(i), 0)];
      if (s > 0) T.quad(a, b, c, d);
      else T.quad(d, c, b, a);
      if (pts[i].y < 2 || pts[i + 1].y < 2) continue;
      const e = off(i) - s * 0.3;
      const g = off(i + 1) - s * 0.3;
      const R = [at(i, e, 0.45), at(i + 1, g, 0.45), at(i + 1, g, 0.78), at(i, e, 0.78)];
      L.of(P.steel).quad(R[0], R[1], R[2], R[3]);
      L.of(P.steel).quad(R[3], R[2], R[1], R[0]);
    }
  }
}
/** The bridge over the motorway: a girder that follows the curve, its two ends, and its pillars. */
function flyover(L: Layers): void {
  const pts = OUT_BRIDGE;
  const n = pts.map((p) => p.n!);
  const at = (i: number, s: number, dy: number): V => [pts[i].x + n[i][0] * s, pts[i].y + dy, pts[i].z + n[i][1] * s];
  const [pale, dark] = [L.of(P.concrete), L.of(tint(P.concrete, -0.08))];
  // the section from the left breast wall, under the girder, to the right one
  const cut: P2[] = [[0.3, 0.02], [0.3, 0.9], [-0.1, 0.9], [-0.1, -0.45], [2, -1.2], [WIDE - 2, -1.2], [WIDE + 0.1, -0.45], [WIDE + 0.1, 0.9], [WIDE - 0.3, 0.9], [WIDE - 0.3, 0.02]];
  for (let i = 0; i + 1 < pts.length; i++)
    for (let k = 0; k + 1 < cut.length; k++) {
      const [[s, y], [t, v]] = [cut[k], cut[k + 1]];
      (k > 2 && k < 6 ? dark : pale).quad(at(i, s, y), at(i + 1, s, y), at(i + 1, t, v), at(i, t, v));
    }
  // the ends of the banks, held by walls
  const last = pts.length - 1;
  const low = (x: number, z: number) => ground(x, z) - 0.3;
  const wall = L.of(tint(P.concrete, -0.04));
  for (const i of [0, last]) {
    const top = at(i, 0, -0.03);
    const end = at(i, WIDE, -0.03);
    const h = pts[i].y - ground(pts[i].x, pts[i].z);
    const [b0, b1] = [[top[0], low(top[0], top[2]), top[2]], [end[0], low(end[0], end[2]), end[2]]] as V[];
    const toe = (s: number): V => { const [x, , z] = at(i, s, 0); return [x, low(x, z), z]; };
    // (the left side of the climb is a wall already)
    const [l, r] = [i ? toe(-0.3 - h * 1.1) : b0, toe(WIDE + 0.3 + h * (i ? 1.1 : 0.9))];
    const faces: V[][] = [[b0, b1, end, top], [b1, r, end, end], ...(i ? [[l, b0, top, top]] : [])];
    for (const [a, b, c, d] of faces) if (i) wall.quad(d, c, b, a); else wall.quad(a, b, c, d);
  }
  for (const [deg, r] of [[BRIDGE[1], 0.65], [BRIDGE[2], 0.5]]) {
    const p = overPt(deg);
    const [x, z] = [p.x - Math.sin(rad(deg)) * (WIDE / 2), p.z - Math.cos(rad(deg)) * (WIDE / 2)];
    const y = ground(x, z) - 0.2;
    L.heap(tint(P.concrete, -0.03), frame(x, y, z), 0, 0, [[r, 0], [r, DECK - 1.15 - y]], 12);
  }
  // the pillar in the middle stands in a guard of concrete, where the steel barrier stops
  L.box(P.concrete, frame(PILLAR_X, mainPt(PILLAR_X).y, Z.motorway), -3, 3, -0.3, 0.85, -0.58, 0.58);
}
const PILLAR_X = overPt(BRIDGE[2]).x - Math.sin(rad(BRIDGE[2])) * (WIDE / 2);
/** The lines along the motorway's edges, and the barrier, where the junction is not made yet. */
const beforeJunction: SiteProp = {
  id: 'motorway-first-lines', since: 1969, until: 2008,
  build(b) {
    const L = new Layers();
    const line = (xs: number[], s: number) => { const l = xs.map(mainPt); ribbon(L.of(P.white), l, sides(l), s * 12.4 - 0.08, s * 12.4 + 0.08, 0.03); };
    line([OUT1, -162, OUT0], -1);
    line([IN0, IN1], 1);
    barrier(L, [PILLAR_X - 3, PILLAR_X + 3].map(mainPt));
    L.add(b);
  },
};
const motorway: SiteProp = {
  id: 'motorway-carriageways', since: 1969,
  build(b) {
    const L = new Layers();
    const east = [...steps(OVER, 162, 5), ...steps(162, 1000, 10).slice(1)];
    const near = steps(OUT0, -OVER, 4);
    carriages(L, steps(-1000, IN0, 8).map(mainPt), true);
    carriages(L, [IN0, IN1].map(mainPt), true, { noRight: true });
    carriages(L, [IN1, OUT1].map(mainPt), true);
    carriages(L, [OUT1, -162, OUT0].map(mainPt), true, { noLeft: true });
    carriages(L, near.map(mainPt), true);
    carriages(L, [-OVER, OVER].map(mainPt), false);
    carriages(L, east.map(mainPt), true);
    for (const l of [steps(-1000, PILLAR_X - 3, 8), [PILLAR_X + 3, ...steps(-370, -162, 4), ...near], [-OVER, OVER], east]) barrier(L, l.map(mainPt));
    overpass(L, 0, Z.motorway, ROAD_Y, OVER, 0);
    L.add(b);
  },
};
const WEST_ROAD = 156.8;
const southRoad: SiteProp = {
  id: 'motorway-south', since: 2008,
  build(b) {
    const L = new Layers();
    const pt = (z: number): Pt => ({ x: VX, z, y: HIGH });
    slip(L, OUT_LANE, 'none', 'bank', { lines: false });
    slip(L, OUT_CLIMB, 'wall', 'bank', { slope: 0.9 });
    slip(L, OUT_BRIDGE, 'none', 'none');
    slip(L, OUT_DOWN, 'bank', 'bank');
    slip(L, IN_CURVE, 'bank', 'bank');
    slip(L, IN_LANE, 'none', 'bank', { lines: false });
    flyover(L);
    // broken lines between the motorway and the lanes that open from it and close into it
    for (const [x0, x1, z] of [[OUT1, OUT0, -12.4], [IN0, IN1, 12.4]]) for (let x = x0; x < x1; x += 6) {
      const e = (px: number, s: number): V => [px, mainPt(px).y + 0.03, Z.motorway + z + s];
      L.of(P.white).quad(e(x, 0.12), e(x + 3, 0.12), e(x + 3, -0.12), e(x, -0.12));
    }
    const first = steps(JOIN_Z, 110, 4).map((z): Pt => ({ x: VX, z, y: southY(z) }));
    carriages(L, first, true);
    barrier(L, first);
    carriages(L, steps(110, WEST_ROAD - 9, 2).map(pt), true);
    barrier(L, steps(110, WEST_ROAD - 9, 2).map(pt));
    carriages(L, [WEST_ROAD - 9, WEST_ROAD + 9].map(pt), false);
    barrier(L, [WEST_ROAD - 9, WEST_ROAD + 9].map(pt));
    overpass(L, VX, WEST_ROAD, HIGH, 9, Math.PI / 2);
    carriages(L, steps(WEST_ROAD + 9, Z.torrent - 30, 4).map(pt), true);
    barrier(L, steps(WEST_ROAD + 9, Z.torrent - 30, 4).map(pt));
    carriages(L, steps(Z.torrent + 30, TUNNEL_Z, 8).map(pt), true);
    barrier(L, steps(Z.torrent + 30, TUNNEL_Z, 8).map(pt));
    // the ends of the banks at the viaduct
    for (const e of [-1, 1]) for (const s of [-1, 1]) {
      const z = Z.torrent + e * 30.05;
      const low = ground(VX + s * HALF, z) - 0.3;
      const [q, t, c]: V[] = [[VX + s * HALF, HIGH, z], [VX + s * (HALF + (HIGH - low) * 1.1), low, z], [VX + s * HALF, low, z]];
      const T = L.of(tint(P.concrete, -0.04));
      T.quad(c, t, q, q);
      T.quad(q, q, t, c);
    }
    // the tunnels' front, in the hill
    const f = frame(VX, HIGH, TUNNEL_Z, Math.PI);
    for (const [x0, x1] of [[-20, -13.6], [-1.6, 1.6], [13.6, 20]]) L.box(P.concrete, f, x0, x1, -8, 7.4, -3, 0.5);
    L.box(P.concrete, f, -13.6, 13.6, 6.2, 7.4, -3, 0.5);
    for (const s of [-1, 1]) L.of(P.black).quad(f(s * 7.6 - 6, 0, -0.4), f(s * 7.6 + 6, 0, -0.4), f(s * 7.6 + 6, 6.2, -0.4), f(s * 7.6 - 6, 6.2, -0.4));
    L.box(tint(P.concrete, -0.05), f, -20.4, 20.4, 7.4, 7.9, -3.4, 0.8);
    // the first lengths of the tunnels are covered over with earth, back to where the hill is higher than they are
    const top = HIGH + 7.3;
    const cover = L.of(mix(EARTH, P.bathaScrub, 0.6));
    const cut = (z: number) => {
      const y = (x: number) => Math.max(top, ground(x, z) - 0.3);
      const toe = (s: number) => { let d = 20; while (d < 40 && top - (d - 20) * 0.8 > ground(VX + s * d, z) - 0.2) d += 0.5; return VX + s * d; };
      const [l, r] = [toe(-1), toe(1)];
      return [[l, Math.min(top, ground(l, z) - 0.3), z], [VX - 20, y(VX - 20), z], [VX, y(VX) + 0.6, z], [VX + 20, y(VX + 20), z], [r, Math.min(top, ground(r, z) - 0.3), z]] as V[];
    };
    const zs = steps(TUNNEL_Z + 1, 572, 9).map(cut);
    for (let i = 0; i + 1 < zs.length; i++) for (let k = 0; k < 4; k++) cover.quad(zs[i + 1][k], zs[i][k], zs[i][k + 1], zs[i + 1][k + 1]);
    // wing walls hold its two ends
    for (const s of [0, 1]) {
      const [p, q] = s ? [zs[0][3], zs[0][4]] : [zs[0][0], zs[0][1]];
      const low = Math.min(p[1], q[1]) - 1;
      const [a, c]: V[] = [[p[0], low, p[2]], [q[0], low, q[2]]];
      L.of(P.concrete).quad(c, a, p, q);
    }
    L.add(b);
  },
};

// ------------------------------------------------------------------ power and light

const PYLON_Z = -84;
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
        if (uz && [Z.quay, Z.coast, Z.inland, Z.rail, Z.suburban, Z.motorway, Z.isthmus].some((c) => Math.abs(z - c) < 15)) continue;
        utilityPole(b, style, [x, ground(x, z), z], ux ? 0 : Math.PI / 2, { h: 8, wires: 0, lamp: true });
      }
    }
  },
});
export const railProps: SiteProp[] = [
  metre('railway-metre', 1885, 2011, P.steel, BALLAST),
  metre('railway-metre-disused', 2011, undefined, RUST, mix(BALLAST, WEEDS, 0.55)),
  ...CROSSINGS.map(crossing),
  telegraph,
  suburban,
  wires,
  motorway,
  southRoad, beforeJunction,
  pylons,
  poles('new-town', 1932, 'concrete', [[0, Z.coast, 413, Z.coast, 4.6], [0, Z.quay, 413, Z.quay, 4.6]]),
  poles('harbour-road', 1955, 'concrete', [[0, -330, 0, -80, 4.7]]),
];
