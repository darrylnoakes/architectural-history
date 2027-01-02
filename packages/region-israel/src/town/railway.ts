import { P, mix, tint, utilityPole, type Builder, type SiteProp } from '@ah/kit';
import { X, Z, ground, type P2 } from './plan';
import { Bag, Layers, flat, frame } from './small';
import { plant } from './taken';

/*
 * The railways and the motorway, outside the plots that draw their own lengths.
 *
 * The line of 1892 runs north and south along x -480, on the metre gauge to 1920 and on the standard gauge after
 * that. It crosses the wadi 1.25 m above the plain, so it has a low bank on either side of the bridge. North of the
 * junction it has been out of use since 2003. The fast line of 2018 runs along x -590: on the level through its
 * station, then up a bank and a viaduct over the Jaffa road to the plots over the wadi, whose rails lie 13 m up.
 * The motorway of 1978 crosses the wadi and the Jaffa road 5.9 m up.
 */
const FAR = 690;
const RAIL = 0.43;
const BALLAST = mix(P.gravel, P.concreteDark, 0.25);
const EARTH = mix(P.rendzinaSoil, P.bathaScrub, 0.45);
const RUST = mix(P.castIron, P.terracotta, 0.4);
const WEEDS = mix(P.summerGrass, P.oliveLeaf, 0.4);
interface Pt {
  x: number;
  z: number;
  /** Height the ballast lies at. */
  y: number;
}
interface TrackOpts {
  gauge: number;
  rail?: number;
  /** Half the width of the top of the bank (3.3), and whether there is a bank at all. */
  bank?: number | false;
  ballast?: number;
}
/** A line of track through its points: ballast, sleepers in twos, rails, and the bank under it where it is raised. */
function track(b: Builder, pts: Pt[], o: TrackOpts): void {
  const [B, S, R, T] = [new Bag(), new Bag(), new Bag(), new Bag()];
  const [g, w, h, n] = [o.gauge / 2, 1.5, 0.18, pts.length];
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
    strip(B, i, [[-w, 0], [-w + 0.25, h], [w - 0.25, h], [w, 0]]);
    for (const s of [-g, g]) strip(R, i, [[s - 0.05, h], [s - 0.05, h + 0.25], [s + 0.05, h + 0.25], [s + 0.05, h]]);
    const L = Math.hypot(pts[i + 1].x - pts[i].x, pts[i + 1].z - pts[i].z);
    const m = Math.floor(L / 2.6);
    const [ux, uz] = [(pts[i + 1].x - pts[i].x) / L, (pts[i + 1].z - pts[i].z) / L];
    for (let k = 0; k < m; k++) {
      const t = ((k + 0.5) / m) * L;
      const y = pts[i].y + ((pts[i + 1].y - pts[i].y) * t) / L + h + 0.05;
      const p = (a: number, s: number): [number, number, number] => [pts[i].x + ux * (t + a) - uz * s, y, pts[i].z + uz * (t + a) + ux * s];
      const e = o.gauge * 0.85;
      S.quad(p(-0.14, -e), p(-0.14, e), p(0.14, e), p(0.14, -e));
    }
    if (o.bank === false) continue;
    const top = o.bank ?? 2.5;
    const [ha, hb] = [i, i + 1].map((j) => pts[j].y - ground(pts[j].x, pts[j].z));
    if (Math.max(ha, hb) > 0.12) {
      const sec = (j: number, d: number): [number, number, number][] => [at(j, -top - d * 1.5, -d - 0.05), at(j, -top, 0), at(j, top, 0), at(j, top + d * 1.5, -d - 0.05)];
      const [A, C] = [sec(i, Math.max(0, ha)), sec(i + 1, Math.max(0, hb))];
      for (let k = 0; k < 3; k++) T.quad(A[k + 1], C[k + 1], C[k], A[k]);
      for (const [E, on] of [[A, i === 0], [C, i === n - 2]] as const) if (on) {
        T.quad(E[0], E[1], E[2], E[3]);
        T.quad(E[3], E[2], E[1], E[0]);
      }
    }
  }
  T.add(b, EARTH);
  B.add(b, o.ballast ?? BALLAST);
  S.add(b, P.oakDark);
  R.add(b, o.rail ?? P.steel);
}
/** Points along a line of track on the plain, close together so that it lies on the ground. */
const lie = (l: P2[]): Pt[] => l.map(([x, z]) => ({ x, z, y: Math.max(0.02, ground(x, z) + 0.02) }));

// ------------------------------------------------------------------ the line of 1892

/** The bank up to the bridge over the wadi: its rails lie 1.7 m up. */
const up = (z: number) => 0.02 + 1.25 * Math.min(1, Math.max(0, (Math.abs(z - Z.wadi) < 24 ? 1 : 1 - (Math.abs(z - Z.wadi) - 24) / 78)));
const along = (zs: number[]): Pt[] => zs.map((z) => ({ x: X.rail, z, y: up(z) }));
const NORTH: Pt[][] = [along([-111, -160, -198, -224, -250, -276]), along([-324, -350, -376, -402, -500, -FAR])];
const line = (id: string, since: number, until: number | undefined, parts: Pt[][], o: TrackOpts): SiteProp => {
  const p: SiteProp = { id, since, build: (b) => parts.forEach((l) => track(b, l, o)) };
  if (until !== undefined) p.until = until;
  return p;
};
const PLANK = mix(P.oakDark, P.gravel, 0.45);
/** Roads over the line on the level: where, half the road's width, years, and whether it has barriers. */
const CROSSINGS: [string, number, number, number, boolean][] = [['jaffa-road', Z.jaffa, 3.6, 1892, true], ['works', Z.works, 2.4, 1955, false], ['beyond', -340, 1.4, 1892, false]];
const crossing = ([id, z, half, since, gates]: (typeof CROSSINGS)[number]): SiteProp => ({
  id: `railway-crossing-${id}`,
  since,
  build(b) {
    const y = up(z) + RAIL - 0.04;
    const L = new Layers();
    L.box(PLANK, frame(X.rail, 0, z), -1.8, 1.8, -0.2, y, -half, half);
    // the road ramps up to it on both sides
    const T = L.of(gates ? mix(P.gravel, P.rendzinaSoil, 0.4) : mix(P.earth, P.summerGrass, 0.3));
    const run = 1.8 + Math.max(2.6, y * 9);
    for (const s of [-1, 1]) {
      const [a, c] = s > 0 ? [half, -half] : [-half, half];
      T.quad([X.rail + s * run, 0.03, z + a], [X.rail + s * run, 0.03, z + c], [X.rail + s * 1.8, y, z + c], [X.rail + s * 1.8, y, z + a]);
      for (const q of [-1, 1]) {
        const p: [number, number, number][] = [[X.rail + s * run, 0.03, z + q * half], [X.rail + s * 1.8, y, z + q * half], [X.rail + s * 1.8, 0, z + q * half]];
        T.tri(p[0], p[1], p[2]);
        T.tri(p[2], p[1], p[0]);
      }
    }
    L.add(b);
    if (!gates) return;
    for (const s of [-1, 1]) {
      b.box(0.22, 1.3, 0.22, P.whitewash, { at: [X.rail + s * 5, 0, z + s * (half + 0.9)], ...flat });
      b.beam([X.rail + s * 5, 1.15, z + s * (half + 0.9)], [X.rail + s * 5, 5.2, z + s * (half - 0.2)], 0.1, 0.12, P.whitewash, flat);
    }
    b.box(2.2, 2.6, 2.2, P.limestone, { at: [X.rail + 7, 0, z - half - 3.4], ...flat });
    b.box(2.7, 0.16, 2.7, P.terracotta, { at: [X.rail + 7, 2.6, z - half - 3.4], ...flat });
  },
});
/** A loop from a side track of the junction back to the line. */
const loop = (x: number, z0: number, z1: number): Pt[] => {
  const n = 7;
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    const s = t * t * (3 - 2 * t);
    return { x: x + (X.rail - x) * s, z: z0 + (z1 - z0) * t, y: 0.02 };
  });
};
const [WEST_TRACK, EAST_TRACK] = [-484.7, -470.1];
const junctionLoops = (id: string, since: number, until: number | undefined, l: Pt[][]) => line(id, since, until, l, { gauge: 1.435, bank: false });
const SIDING = Z.works - 4.75 - 25.2 - 22.9;
const sidings: SiteProp = {
  id: 'railway-sidings',
  since: 1955,
  build(b) {
    // each factory's plot draws its own length; a curve leads from the line to it
    const curve = (x1: number): Pt[] =>
      Array.from({ length: 10 }, (_, i) => {
        const a = (i / 9) * (Math.PI / 2);
        const [rx, rz] = [Math.abs(x1 - X.rail), 40];
        return { x: X.rail + Math.sign(x1 - X.rail) * rx * (1 - Math.cos(a)), z: SIDING + 40 - rz * Math.sin(a), y: up(SIDING + 40 - rz * Math.sin(a)) * (1 - i / 9) + 0.02 };
      });
    for (const x1 of [-436, -510]) track(b, curve(x1), { gauge: 1.435, bank: 2.2 });
  },
};
const telegraph: SiteProp = {
  id: 'telegraph-poles',
  since: 1892,
  until: 1985,
  build(b) {
    for (let z = -640; z < 680; z += 44) {
      const x = X.rail - 6.6;
      if ((z > -116 && z < -54) || (z > 12 && z < 106) || Math.abs(z - Z.wadi) < 14 || [Z.jaffa, Z.works, -340].some((c) => Math.abs(z - c) < 6)) continue;
      const y = ground(x, z) - 0.2;
      b.cyl(0.1, 6.4, P.oakDark, { at: [x, y, z], segs: 5, ...flat });
      for (const h of [5.3, 5.9]) b.box(1.4, 0.1, 0.1, P.oakDark, { at: [x, y + h, z], ...flat });
    }
  },
};

// ------------------------------------------------------------------ the fast line of 2018

const [F0, F1] = [66, -60];
/** Height of its ballast: up from the level at the station's end to the viaduct over the wadi. */
const fastY = (z: number) => 0.02 + (13 - RAIL - 0.02) * Math.min(1, Math.max(0, (F0 - z) / (F0 + 204)));
const fastPts = (zs: number[], x: number): Pt[] => zs.map((z) => ({ x, z, y: fastY(z) }));
const TRACKS = [X.fast - 2.1, X.fast + 2.1];
const steps = (a: number, c: number, n: number) => Array.from({ length: n + 1 }, (_, i) => a + ((c - a) * i) / n);
const PALE = tint(P.concrete, 0.05);
const mast = (L: Layers, z: number, y: number) => {
  for (const s of [-1, 1]) {
    const f = frame(X.fast + s * 5.1, y, z, s > 0 ? 0 : Math.PI);
    L.box(P.steel, f, -0.13, 0.13, 0, 7.5, -0.13, 0.13);
    L.box(P.steel, f, -3, 0, 6.6, 6.7, -0.05, 0.05);
    L.box(P.steel, f, -3.1, -2.9, 5.7, 6.6, -0.05, 0.05);
  }
};
const fast: SiteProp = {
  id: 'railway-fast',
  since: 2018,
  build(b) {
    const L = new Layers();
    const south = steps(150, FAR, 12);
    for (const x of TRACKS) {
      track(b, south.map((z) => ({ x, z, y: 0.02 })), { gauge: 1.435, bank: false });
      track(b, fastPts(steps(F0, F1, 6), x), { gauge: 1.435, bank: false });
      track(b, fastPts(steps(F1, -204, 5), x), { gauge: 1.435, bank: false });
      track(b, fastPts(steps(-332, -900, 8), x), { gauge: 1.435, bank: false });
    }
    // the side tracks of the station run back into the line
    for (const [x, x1] of [[-578.5, TRACKS[1]], [-601.5, TRACKS[0]]])
      for (const [z0, z1] of [[150, 214]]) track(b, steps(0, 1, 7).map((t) => ({ x: x + (x1 - x) * t * t * (3 - 2 * t), z: z0 + (z1 - z0) * t, y: 0.02 })), { gauge: 1.435, bank: false });
    // the bank
    const T = L.of(EARTH);
    const S = L.of(BALLAST);
    const zs = steps(F0, F1, 6);
    for (let i = 0; i < 6; i++) {
      const [p, q] = [zs[i], zs[i + 1]];
      const [hp, hq] = [fastY(p), fastY(q)];
      const c = (s: number, z: number, h: number, foot: boolean): [number, number, number] => [X.fast + s * (5.6 + (foot ? h * 1.3 : 0)), foot ? -0.1 : h, z];
      T.quad(c(1, p, hp, true), c(1, q, hq, true), c(1, q, hq, false), c(1, p, hp, false));
      T.quad(c(-1, q, hq, true), c(-1, p, hp, true), c(-1, p, hp, false), c(-1, q, hq, false));
      S.quad(c(-1, p, hp, false), c(1, p, hp, false), c(1, q, hq, false), c(-1, q, hq, false));
    }
    // the abutment, and the viaduct on its piers
    const hA = fastY(F1);
    L.box(PALE, frame(X.fast, 0, F1), -13, 13, -0.2, hA * 0.55, -0.8, 0.8);
    L.box(PALE, frame(X.fast, 0, F1), -7.5, 7.5, -0.2, hA + 0.05, -0.8, 0.8);
    const deck = (z0: number, z1: number, n: number) => {
      const D = L.of(PALE);
      const l = steps(z0, z1, n);
      for (let i = 0; i < n; i++) {
        const sec = (z: number): [number, number, number][] => {
          const y = fastY(z);
          return [[X.fast + 5.5, y, z], [X.fast + 5.5, y - 0.45, z], [X.fast + 2.9, y - 0.8, z], [X.fast + 2.4, y - 2.1, z], [X.fast - 2.4, y - 2.1, z], [X.fast - 2.9, y - 0.8, z], [X.fast - 5.5, y - 0.45, z], [X.fast - 5.5, y, z]];
        };
        const [p, q] = [sec(l[i]), sec(l[i + 1])];
        for (let k = 0; k < 8; k++) D.quad(p[k], p[(k + 1) % 8], q[(k + 1) % 8], q[k]);
        for (const s of [-1, 1]) {
          const x = X.fast + s * 5.4;
          const y = (z: number) => fastY(z);
          for (const r of [0, 1]) {
            const e: [number, number, number][] = [[x, y(l[i]), l[i]], [x, y(l[i + 1]), l[i + 1]], [x, y(l[i + 1]) + 1.1, l[i + 1]], [x, y(l[i]) + 1.1, l[i]]];
            if (r) D.quad(e[0], e[1], e[2], e[3]);
            else D.quad(e[3], e[2], e[1], e[0]);
          }
        }
      }
    };
    deck(F1, -204, 5);
    deck(-332, -900, 8);
    const piers = [...[-82, -103.5, -125, -146.5, -173.5, -194].map((z) => z), ...steps(-342.7, -897, 26)];
    for (const z of piers) L.box(tint(PALE, -0.03), frame(X.fast, 0, z), -2.2, 2.2, -0.5, fastY(z) - 2.05, -1, 1);
    for (const z of [...steps(172, 672, 10), 42, 8, -26, -52, -84, -118, -146, -186, ...steps(-350, -850, 10)]) mast(L, z, z > F0 ? 0 : fastY(z));
    // the wires over both tracks
    const wires: [number, number][][] = [[[150, 672]], [[66, -204]], [[-332, -900]]];
    for (const [[z0, z1]] of wires) for (const x of TRACKS) for (const h of [5.75, 7.05]) b.beam([x, fastY(z0) + h, z0], [x, fastY(z1) + h, z1], 0.05, 0.05, P.castIron, flat);
    L.add(b);
  },
};

// ------------------------------------------------------------------ the motorway of 1978

const ROAD_Y = 5.9;
const MW = X.motorway;
/** Height of its carriageways: level over the wadi and the Jaffa road, and down to the plain on both sides. */
const roadY = (z: number) => 0.07 + (ROAD_Y - 0.07) * Math.min(1, Math.max(0, z > Z.wadi ? (12 - z) / 152 : (z + 470) / 140));
const OVER: [number, number] = [-172, -148];
const motorway: SiteProp = {
  id: 'motorway-carriageways',
  since: 1978,
  build(b) {
    const L = new Layers();
    const tar = mix(P.asphalt, P.concreteDark, 0.15);
    const pt = (x: number, y: number, z: number): [number, number, number] => [MW + x, y, z];
    const run = (zs: number[], bank: boolean) => {
      for (let i = 0; i + 1 < zs.length; i++) {
        const [p, q] = [zs[i], zs[i + 1]]; // from south to north
        const [hp, hq] = [roadY(p), roadY(q)];
        const flatTo = (c: number, x0: number, x1: number, dy: number) => L.of(c).quad(pt(x0, hp + dy, p), pt(x1, hp + dy, p), pt(x1, hq + dy, q), pt(x0, hq + dy, q));
        for (const s of [-1, 1]) {
          const [a, c] = s > 0 ? [0.6, 14.6] : [-14.6, -0.6];
          flatTo(tar, a, c, 0);
          flatTo(P.white, s * 2 - 0.08, s * 2 + 0.08, 0.02);
          flatTo(P.white, s * 12.4 - 0.08, s * 12.4 + 0.08, 0.02);
        }
        flatTo(bank ? EARTH : P.concrete, -0.6, 0.6, 0.02);
        // the broken lines between the lanes
        const n = Math.max(1, Math.round((p - q) / 12));
        for (let k = 0; k < n; k++) for (const x of [-9, -5.5, 5.5, 9]) {
          const [u, v] = [p + ((q - p) * (k + 0.2)) / n, p + ((q - p) * (k + 0.55)) / n];
          L.of(P.white).quad(pt(x - 0.07, roadY(u) + 0.03, u), pt(x + 0.07, roadY(u) + 0.03, u), pt(x + 0.07, roadY(v) + 0.03, v), pt(x - 0.07, roadY(v) + 0.03, v));
        }
        // the steel rail down the middle
        for (const x of [-0.35, 0.35]) {
          const e = [pt(x, hp + 0.45, p), pt(x, hq + 0.45, q), pt(x, hq + 0.78, q), pt(x, hp + 0.78, p)];
          L.of(P.steel).quad(e[0], e[1], e[2], e[3]);
          L.of(P.steel).quad(e[3], e[2], e[1], e[0]);
        }
        if (bank && Math.max(hp, hq) > 0.2) {
          const foot = (h: number) => 14.7 + Math.min(2.2, h) * 0.6 + Math.max(0, h - 1.5) * 0.35;
          for (const s of [-1, 1]) {
            const e = [pt(s * foot(hp), -0.1, p), pt(s * foot(hq), -0.1, q), pt(s * 14.6, hq, q), pt(s * 14.6, hp, p)];
            if (s > 0) L.of(EARTH).quad(e[0], e[1], e[2], e[3]);
            else L.of(EARTH).quad(e[3], e[2], e[1], e[0]);
          }
        }
      }
    };
    run(steps(1000, 12, 8), true);
    run(steps(12, OVER[1], 5), true);
    run(steps(OVER[0], -270, 3), true);
    run(steps(-330, -470, 5), true);
    run(steps(-470, -1000, 5), true);
    run([OVER[1], OVER[0]], false);
    L.add(b);
  },
};
/** The bridge that carries it over the Jaffa road. */
const overJaffa: SiteProp = {
  id: 'overpass-jaffa',
  since: 1978,
  build(b) {
    const L = new Layers();
    const f = frame(MW, 0, 0);
    L.box(P.concrete, f, -14.9, 14.9, ROAD_Y - 1.05, ROAD_Y - 0.02, OVER[0], OVER[1]);
    const under = L.of(tint(P.concrete, -0.08));
    under.quad([MW - 14.9, ROAD_Y - 1.05, OVER[0]], [MW + 14.9, ROAD_Y - 1.05, OVER[0]], [MW + 14.9, ROAD_Y - 1.05, OVER[1]], [MW - 14.9, ROAD_Y - 1.05, OVER[1]]);
    for (const z of [OVER[0] - 0.4, OVER[1] + 0.4]) L.box(tint(P.concrete, -0.04), f, -17, 17, -0.2, ROAD_Y - 0.04, z - 0.6, z + 0.6);
    for (const z of [Z.jaffa - 7.4, Z.jaffa + 7.4]) for (const x of [-11, -4, 4, 11]) L.box(P.concrete, f, x - 0.45, x + 0.45, -0.2, ROAD_Y - 1, z - 0.45, z + 0.45);
    for (const s of [-1, 1]) L.box(P.concrete, f, s * 14.75 - 0.15, s * 14.75 + 0.15, ROAD_Y, ROAD_Y + 0.9, OVER[0] - 1, OVER[1] + 1);
    L.add(b);
  },
};

// ------------------------------------------------------------------ power

/** Lattice pylons of the high-voltage line, south of the estates. */
const PYLON_Z = 384;
const PYLON_X = steps(-650, 440, 11);
for (const x of PYLON_X) plant(x, PYLON_Z, 3, 1958, Infinity);
const pylons: SiteProp = {
  id: 'pylons',
  since: 1958,
  build(b) {
    const T = new Bag();
    const h = 24;
    const xs = PYLON_X;
    for (const x of xs) {
      const y = ground(x, PYLON_Z) - 0.2;
      for (const s of [-1, 1]) for (const t of [-1, 1]) b.beam([x + s * 1.7, y, PYLON_Z + t * 1.7], [x + s * 0.35, y + h, PYLON_Z + t * 0.35], 0.15, 0.15, P.steel, flat);
      for (let i = 0; i < 4; i++) {
        const r = (v: number) => 1.7 - (1.35 * v) / 4;
        const [a, d] = [y + (h * i) / 4, y + (h * (i + 1)) / 4];
        for (const t of [-1, 1]) {
          b.beam([x - r(i), a, PYLON_Z + t * r(i)], [x + r(i + 1), d, PYLON_Z + t * r(i + 1)], 0.09, 0.09, P.steel, flat);
          b.beam([x + t * r(i), a, PYLON_Z + r(i)], [x + t * r(i + 1), d, PYLON_Z - r(i + 1)], 0.09, 0.09, P.steel, flat);
        }
      }
      for (const [v, w] of [[0.72, 4.6], [0.86, 3.7], [0.99, 2.8]]) T.box(frame(x, y, PYLON_Z), -0.15, 0.15, h * v, h * v + 0.25, -w, w);
    }
    T.add(b, P.steel);
    for (let i = 0; i + 1 < xs.length; i++)
      for (const [v, w] of [[0.72, 4.4], [0.86, 3.5]]) for (const s of [-1, 1]) {
        const p = (t: number): [number, number, number] => {
          const x = xs[i] + (xs[i + 1] - xs[i]) * t;
          return [x, ground(xs[i], PYLON_Z) * (1 - t) + ground(xs[i + 1], PYLON_Z) * t + h * v - 0.8 - 14 * t * (1 - t), PYLON_Z + s * w];
        };
        for (let k = 0; k < 3; k++) b.beam(p(k / 3), p((k + 1) / 3), 0.05, 0.05, P.castIron, flat);
      }
  },
};
/** Lamps on poles along the main streets, from the years when the current came. */
type PoleLine = [x0: number, z0: number, x1: number, z1: number, off: number];
const poles = (id: string, since: number, lines: PoleLine[], skip: number[] = []): SiteProp => {
  const at: [number, number, number][] = [];
  for (const [x0, z0, x1, z1, off] of lines) {
    const D = Math.hypot(x1 - x0, z1 - z0);
    const [ux, uz] = [(x1 - x0) / D, (z1 - z0) / D];
    for (let t = 14; t < D - 6; t += 43) {
      const [x, z] = [x0 + ux * t - uz * off, z0 + uz * t + ux * off];
      // clear of the mouths of side streets, and of the corner of the colony's yards
      if (ux && [X.trunk, X.east, X.west, X.avenue, X.cardo, X.station, -143, ...skip].some((c) => Math.abs(x - c) < 7)) continue;
      if (uz && [Z.back, Z.north, Z.church, Z.market, Z.south, Z.estate, Z.farms, Z.estate2, Z.colony, Z.jaffa].some((c) => Math.abs(z - c) < 7.5)) continue;
      at.push([x, z, ux ? 0 : Math.PI / 2]);
      plant(x, z, 0.4, since, Infinity);
    }
  }
  return {
    id: `poles-${id}`,
    since,
    build(b) {
      for (const [x, z, turn] of at) utilityPole(b, 'concrete', [x, ground(x, z), z], turn, { h: 8, wires: 0, lamp: true });
    },
  };
};

export const railProps: SiteProp[] = [
  line('railway-metre', 1892, 1920, [along([FAR, 420, 200, 98, 22, -61]), ...NORTH], { gauge: 1 }),
  line('railway-south', 1920, undefined, [along([FAR, 420, 200, 98])], { gauge: 1.435 }),
  line('railway-north', 1920, 2003, [along([22, -61]), ...NORTH], { gauge: 1.435 }),
  line('railway-north-disused', 2003, undefined, [along([22, -61]), ...NORTH], { gauge: 1.435, rail: RUST, ballast: mix(BALLAST, WEEDS, 0.55) }),
  junctionLoops('railway-junction', 1920, undefined, [loop(EAST_TRACK, 98, 158), loop(WEST_TRACK, 98, 158)]),
  junctionLoops('railway-junction-north', 1920, 2003, [loop(EAST_TRACK, 22, -34)]),
  junctionLoops('railway-junction-west', 1920, 1948, [loop(WEST_TRACK, 22, -34)]),
  ...CROSSINGS.map(crossing),
  sidings,
  telegraph,
  fast,
  motorway,
  overJaffa,
  pylons,
  poles('old-town', 1936, [[-440, Z.jaffa, 100, Z.jaffa, 5.1], [X.trunk, -150, X.trunk, 80, 5.1]]),
  poles('estates', 1957, [[-250, Z.estate, 88, Z.estate, 5.9], [-250, Z.estate2, 88, Z.estate2, 5.9], [X.avenue, -150, X.avenue, 316, 5.9], [X.trunk, 90, X.trunk, 400, 5.9]]),
];
