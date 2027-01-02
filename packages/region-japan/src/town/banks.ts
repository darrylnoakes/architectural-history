import { P, mix, tint, type Builder, type SiteProp } from '@ah/kit';
import { soup } from '../lineages/farm/shared';
import { FOUNDED, HIGHWAY, OLD_BED, RIVER, X, Z } from './plan';
import { roads } from './roads';
import { dryLand, freeIn, fromRiver } from './taken';
import { Layers, between, rng, tree } from './small';

/*
 * What keeps the river in its bed, the arm of it that was closed in 1603, and the strip between the streets and the fronts.
 *
 * Before the castle town the river came to the lake in two arms. The northern one was stopped when the town was laid
 * out over it, and the other was banked: first low earth banks, higher ones after the floods of the 17th century, with
 * bamboo planted on them to hold the soil. Between 1962 and 1970 the sides were faced with concrete blocks.
 */
type P2 = [number, number];
type P3 = [number, number, number];

/** The river's path as points every few metres, with the way across at each. */
const COURSE = (() => {
  const out: { x: number; z: number; nx: number; nz: number; half: number }[] = [];
  const p = RIVER.path;
  for (let i = 0; i + 1 < p.length; i++) {
    const [a, c] = [p[i], p[i + 1]];
    const L = Math.hypot(c[0] - a[0], c[1] - a[1]);
    for (let s = 0; s < L; s += 7) {
      const t = s / L;
      out.push({ x: a[0] + (c[0] - a[0]) * t, z: a[1] + (c[1] - a[1]) * t, nx: -(c[1] - a[1]) / L, nz: (c[0] - a[0]) / L, half: a[2] + (c[2] - a[2]) * t });
    }
  }
  return out;
})();
/** Distance out from the middle on one side to a given distance from the water's edge. */
function out(c: (typeof COURSE)[number], side: number, d: number): P2 {
  let r = c.half - 2;
  while (r < c.half + 24 && fromRiver(c.x + c.nx * side * r, c.z + c.nz * side * r) < d) r += 0.4;
  return [c.x + c.nx * side * r, c.z + c.nz * side * r];
}
const LIMIT: P2 = [-205, 1060];
const BRIDGES = [-60, HIGHWAY, X.station];
const inTown = (x: number) => x < 290;
/** Where a bank may stand: clear of the bridges, the railway, the highways and the quays. */
const open = (x: number, z: number, from: number) => !BRIDGES.some((c) => Math.abs(x - c) < 11) && freeIn(x, z, 1.5, from, from + 1, false) && dryLand(x, z, 1);

/** Strips along both sides of the river: at each point of the course a profile [distance from the water, height][]. */
function strips(L: Layers, from: number, profile: (x: number) => [number, number, number][] | null, years = from): void {
  for (const side of [1, -1]) {
    let last: P3[] | null = null;
    let tone: number[] = [];
    for (const c of COURSE) {
      const pr = c.x > LIMIT[0] && c.x < LIMIT[1] ? profile(c.x) : null;
      const row = pr?.map(([d, y]): P3 => {
        const [x, z] = out(c, side, d);
        return [x, y, z];
      });
      const ok = row && open((row[0][0] + row[row.length - 1][0]) / 2, (row[0][2] + row[row.length - 1][2]) / 2, years);
      if (ok && last && last.length === row.length) for (let i = 0; i + 1 < row.length; i++) {
        const T = L.of(tone[i]);
        if (side > 0) T.quad(last[i], row[i], row[i + 1], last[i + 1]);
        else T.quad(row[i], last[i], last[i + 1], row[i + 1]);
      }
      last = ok ? row : null;
      tone = pr?.map((q) => q[2]) ?? [];
    }
  }
}
const TURF = mix(P.grass, P.moss, 0.35);
const levee = (id: string, since: number, until: number | undefined, h: (x: number) => number): SiteProp => {
  const p: SiteProp = {
    id, since,
    build(b: Builder) {
      const L = new Layers();
      strips(L, since, (x) => {
        // (in the town there are only six metres between the water and the gardens)
        const w = inTown(x) ? 0.55 : 1;
        const t = h(x);
        return [[0.9, 0, tint(TURF, 0.02)], [0.9 + 2.2 * w * Math.max(0.8, t), t, mix(P.earth, TURF, 0.35)], [2.4 + 2.8 * w * Math.max(0.8, t), t, tint(TURF, -0.02)], [2.4 + 5 * w * Math.max(0.8, t), 0, TURF]];
      });
      L.add(b);
    },
  };
  if (until !== undefined) p.until = until;
  return p;
};
const facing = (id: string, since: number, x0: number, x1: number): SiteProp => ({
  id, since,
  build(b) {
    const L = new Layers();
    strips(L, since, (x) => (x < x0 || x > x1 ? null : [[-0.3, -1.15, P.concreteDark], [0.5, 0.05, P.concrete], [0.92 + (inTown(x) ? 1.15 : 3.4), inTown(x) ? 1.13 : 1.83, P.concreteWhite], [1.3 + (inTown(x) ? 1.15 : 3.4), inTown(x) ? 1.14 : 1.84, P.concrete]]));
    L.add(b);
  },
});

/** Bamboo on the banks upstream of the town, thinned when they were faced. */
const grovesOnBank = (id: string, since: number, until: number | undefined, every: number): SiteProp => {
  const p: SiteProp = {
    id, since,
    build(b) {
      const L = new Layers();
      const r = rng(since);
      COURSE.forEach((c, i) => {
        if (c.x < 330 || c.x > 1040 || Math.sin(i / 9) < 0.1) return;
        for (const side of [1, -1]) {
          if ((i + (side > 0 ? 1 : 0)) % every) continue;
          const [x, z] = out(c, side, between(r, 9.5, 12.5));
          if (freeIn(x, z, 3, since, until ?? 2025, false) && dryLand(x, z, 5)) tree(L, r, 'bamboo', x, 0, z, between(r, 7, 11));
        }
      });
      L.add(b);
    },
  };
  if (until !== undefined) p.until = until;
  return p;
};

// ------------------------------------------------------------------ the arm that was closed

/** Shallow water between gravel and reeds, in the line the streets of the town were later laid across. */
const oldArm: SiteProp = {
  id: 'river-old-arm', until: FOUNDED,
  build(b) {
    const L = new Layers();
    const pts: P2[] = [];
    for (let i = 0; i + 1 < OLD_BED.length; i++) {
      const [[ax, az], [bx, bz]] = [OLD_BED[i], OLD_BED[i + 1]];
      const n = Math.ceil(Math.hypot(bx - ax, bz - az) / 9);
      for (let k = 0; k < n; k++) {
        const t = k / n;
        const w = Math.sin((i + t) * 2.1) * 7;
        pts.push([ax + (bx - ax) * t + w * 0.4, az + (bz - az) * t + w]);
      }
    }
    const near = (x: number, z: number) => roads.some((q) => (q.since ?? -Infinity) < FOUNDED && q.pts.some(([ax, az], k) => {
      const e = q.pts[k + 1];
      if (!e) return false;
      const l2 = (e[0] - ax) ** 2 + (e[1] - az) ** 2;
      const t = Math.max(0, Math.min(1, ((x - ax) * (e[0] - ax) + (z - az) * (e[1] - az)) / l2));
      return Math.hypot(x - ax - t * (e[0] - ax), z - az - t * (e[1] - az)) < 8;
    }));
    const r = rng(1603);
    const water: number[] = [];
    const edge = (i: number, h: number, y: number): [P3, P3] => {
      const [a, c] = [pts[Math.max(0, i - 1)], pts[Math.min(pts.length - 1, i + 1)]];
      const l = Math.hypot(c[0] - a[0], c[1] - a[1]);
      const [nx, nz] = [-(c[1] - a[1]) / l, (c[0] - a[0]) / l];
      const [x, z] = pts[i];
      return [[x + nx * h, y, z + nz * h], [x - nx * h, y, z - nz * h]];
    };
    const width = (i: number) => 4.6 + 1.7 * Math.sin(i * 0.83) + 0.9 * Math.sin(i * 1.9);
    for (let i = 0; i + 1 < pts.length; i++) {
      const [x, z] = pts[i];
      const ford = near(x, z) || near(...pts[i + 1]);
      const [g0, g1] = [edge(i, width(i) + 3, 0.05), edge(i + 1, width(i + 1) + 3, 0.05)];
      L.of(mix(P.gravel, P.mud, 0.35)).quad(g0[0], g1[0], g1[1], g0[1]);
      if (ford) continue;
      const [w0, w1] = [edge(i, width(i), 0.09), edge(i + 1, width(i + 1), 0.09)];
      water.push(...w0[0], ...w1[0], ...w1[1], ...w0[0], ...w1[1], ...w0[1]);
      for (const s of [0, 1]) for (let k = 0; k < 4; k++) {
        const t = r();
        const [px, pz] = [g0[s][0] + (g1[s][0] - g0[s][0]) * t + between(r, -1.2, 1.2), g0[s][2] + (g1[s][2] - g0[s][2]) * t + between(r, -1.2, 1.2)];
        const a = r() * 3.14;
        const [dx, dz, h] = [Math.cos(a) * 0.9, Math.sin(a) * 0.9, between(r, 1.2, 2.1)];
        const T = L.of(mix(P.reed, P.paddyGreen, 0.55));
        T.tri([px - dx, 0, pz - dz], [px + dx, 0, pz + dz], [px + dx * 0.6, h, pz + dz * 0.6]);
        T.tri([px + dx, 0, pz + dz], [px - dx, 0, pz - dz], [px - dx * 0.5, h * 0.9, pz - dz * 0.5]);
      }
      if (i % 4 === 1 && Math.abs(z) > 30) tree(L, r, 'willow', g0[i % 2][0], 0, g0[i % 2][2], between(r, 5, 8));
    }
    L.add(b);
    soup(b, water, P.water, { mat: 'glass' });
  },
};

// ------------------------------------------------------------------ between the street and the houses

/** Streets lined with houses front to front: [axis, line, from, to, half the street, distance of the fronts, from which year]. */
const FRONTS: ['x' | 'z', number, number, number, number, number, number][] = [
  ['x', Z.s1, -190, 104, 5, 7.3, FOUNDED + 8],
  ['z', X.main, -309, -96, 5, 7.3, FOUNDED + 9],
  ['z', X.second, -247, -96, 4, 5.7, 1640],
  ['x', Z.s2e, 120, 208, 4, 6, 1640],
  ['x', Z.s3, 120, 206, 4, 6.5, 1650],
  ['z', HIGHWAY, 24, 126, 5, 7, 1660],
  ['x', Z.foot, -190, 80, 4, 5, 1614],
  ['z', X.station, -336, -30, 5, 6.2, 1895],
  ['x', Z.foot, 120, 198, 4, 5, 1615],
];
/** Trodden earth up to the eaves with a stone gutter under their drip; paved with concrete when the streets are. */
function apron(b: Builder, [axis, line, u0, u1, half, front, since]: (typeof FRONTS)[number], paved: boolean, from: number, to: number): void {
  const L = new Layers();
  const earth = mix(P.gravel, P.earth, 0.55);
  const open2 = (u: number, s: number) => {
    const [x, z] = axis === 'x' ? [u, line + (s * (half + front)) / 2] : [line + (s * (half + front)) / 2, u];
    return !roads.some((q) => !((q.since ?? -Infinity) >= to || (q.until ?? Infinity) <= from) && q.pts.some(([ax, az], k) => {
      const e = q.pts[k + 1];
      if (!e || (axis === 'x' ? Math.abs(az - line) < 0.1 && Math.abs(e[1] - line) < 0.1 : Math.abs(ax - line) < 0.1 && Math.abs(e[0] - line) < 0.1)) return false;
      const l2 = (e[0] - ax) ** 2 + (e[1] - az) ** 2;
      const t = Math.max(0, Math.min(1, ((x - ax) * (e[0] - ax) + (z - az) * (e[1] - az)) / l2));
      return Math.hypot(x - ax - t * (e[0] - ax), z - az - t * (e[1] - az)) < (q.kind === 'main' ? 5.6 : q.kind === 'lane' ? 4.6 : 2);
    }));
  };
  const at = (u: number, c: number, y: number): P3 => (axis === 'x' ? [u, y, line + c] : [line + c, y, u]);
  const flat = (color: number, a: number, z: number, c0: number, c1: number, y: number) => {
    const T = L.of(color);
    const q: [P3, P3, P3, P3] = [at(a, c0, y), at(z, c0, y), at(z, c1, y), at(a, c1, y)];
    if ((axis === 'x') === c1 < c0) T.quad(...q);
    else T.quad(q[3], q[2], q[1], q[0]);
  };
  for (const s of [-1, 1]) {
    let a: number | null = null;
    for (let u = u0; u < u1 + 3; u += 1.5) {
      const ok = u <= u1 && open2(u, s);
      if (ok && a === null) a = u;
      if (!ok && a !== null) {
        if (u - a > 4) {
          flat(paved ? mix(P.concrete, P.tarmac, 0.12) : earth, a, u - 1.5, s * (paved ? half - 0.4 : half - 1.7), s * front, 0.045);
          // the gutter: a dark line between two kerbs
          flat(paved ? P.concreteWhite : P.ishigaki, a, u - 1.5, s * (front - 1.25), s * (front - 0.6), 0.075);
          flat(mix(P.mud, P.black, 0.5), a, u - 1.5, s * (front - 1.06), s * (front - 0.8), 0.085);
        }
        a = null;
      }
    }
  }
  L.add(b);
}
const PAVED = [1956, 1955, 1961, 1958, 1963, 1959, 1964, 1957, 1966];
const aprons: SiteProp[] = FRONTS.flatMap((f, i): SiteProp[] => [
  { id: `streets-front-${i + 1}-earth`, since: f[6], until: PAVED[i], build: (b) => apron(b, f, false, f[6], PAVED[i]) },
  { id: `streets-front-${i + 1}-paved`, since: PAVED[i], build: (b) => apron(b, f, true, PAVED[i], Infinity) },
]);

export const bankProps: SiteProp[] = [
  oldArm,
  levee('river-bank-1605', 1605, 1634, () => 0.7),
  levee('river-bank-1634', 1634, undefined, (x) => (inTown(x) ? 1.1 : 1.8)),
  facing('river-facing-1', 1962, -230, 290),
  facing('river-facing-2', 1966, 290, 620),
  facing('river-facing-3', 1970, 620, 1060),
  grovesOnBank('bamboo-banks', 1640, 1966, 2),
  grovesOnBank('bamboo-banks-last', 1966, undefined, 5),
  ...aprons,
];
