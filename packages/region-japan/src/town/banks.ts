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

/** Streets lined with houses front to front: [axis, line, from, to, half the carriageway (0: the street has pavements), distance of the fronts, from which year]. */
const FRONTS: ['x' | 'z', number, number, number, number, number, number][] = [
  ['x', Z.s1, -190, 104, 3.2, 7, FOUNDED + 8],
  ['z', X.main, -309, -96, 0, 7, FOUNDED + 9],
  ['z', X.second, -247, -84, 2.5, 5.3, 1640],
  ['x', Z.s2e, 120, 208, 2.5, 5.3, 1640],
  ['x', Z.s3, 120, 206, 2.5, 5.6, 1650],
  ['z', HIGHWAY, 24, 126, 2.75, 6.9, 1660],
  ['x', Z.foot, -190, 80, 1.8, 3.2, 1614],
  ['z', X.station, -336, -30, 0, 6.2, 1895],
  ['x', Z.foot, 96, 198, 1.8, 3.2, 1615],
];
/** Trodden earth up to the eaves with a stone gutter under their drip; paved with concrete when the streets are. */
function apron(b: Builder, [axis, line, u0, u1, half, front, since]: (typeof FRONTS)[number], paved: boolean, from: number, to: number): void {
  const L = new Layers();
  // (nearly the colour of the trodden way: the earth ran from wall to wall)
  const earth = from < STONED ? mix(0x7d6a50, P.gravel, 0.07) : mix(0x6f6b64, P.gravel, 0.1);
  const inner = half ? half - 0.1 : paved ? 5.1 : 2;
  const open2 = (u: number, s: number) => {
    const [x, z] = axis === 'x' ? [u, line + (s * (inner + front)) / 2] : [line + (s * (inner + front)) / 2, u];
    return !roads.some((q) => !((q.since ?? -Infinity) >= to || (q.until ?? Infinity) <= from) && q.pts.some(([ax, az], k) => {
      const e = q.pts[k + 1];
      if (!e || (axis === 'x' ? Math.abs(az - line) < 0.1 && Math.abs(e[1] - line) < 0.1 : Math.abs(ax - line) < 0.1 && Math.abs(e[0] - line) < 0.1)) return false;
      const l2 = (e[0] - ax) ** 2 + (e[1] - az) ** 2;
      const t = Math.max(0, Math.min(1, ((x - ax) * (e[0] - ax) + (z - az) * (e[1] - az)) / l2));
      return Math.hypot(x - ax - t * (e[0] - ax), z - az - t * (e[1] - az)) < (q.width ? q.width / 2 + 0.3 : q.kind === 'main' ? 5.4 : q.kind === 'lane' ? 2.9 : 1.4);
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
          flat(paved ? mix(P.tarmac, P.concrete, 0.72) : earth, a, u - 1.5, s * inner, s * front, 0.045);
          // the gutter under the drip of the eaves, between two rows of stones; later under concrete lids
          const g = front - 0.55;
          if (paved) {
            flat(tint(P.concrete, 0.03), a, u - 1.5, s * (g - 0.25), s * (g + 0.25), 0.075);
            for (let k = a + 3; k < u - 2; k += 6) flat(P.steel, k, k + 0.5, s * (g - 0.2), s * (g + 0.2), 0.085);
          } else {
            flat(mix(P.ishigaki, earth, 0.45), a, u - 1.5, s * (g - 0.24), s * (g + 0.24), 0.07);
            flat(mix(P.ishigaki, P.black, 0.55), a, u - 1.5, s * (g - 0.11), s * (g + 0.11), 0.08);
          }
        }
        a = null;
      }
    }
  }
  L.add(b);
}
/** When the streets of the town get a crust of broken stone. */
const STONED = 1868;
const PAVED = [1956, 1955, 1961, 1958, 1963, 1959, 1964, 1957, 1966];
const aprons: SiteProp[] = FRONTS.flatMap((f, i): SiteProp[] => [
  ...(f[6] < STONED ? [{ id: `paving-front-${i + 1}-earth`, since: f[6], until: STONED, build: (b: Builder) => apron(b, f, false, f[6], STONED) }] : []),
  { id: `paving-front-${i + 1}-gravel`, since: Math.max(f[6], STONED), until: PAVED[i], build: (b) => apron(b, f, false, Math.max(f[6], STONED), PAVED[i]) },
  { id: `paving-front-${i + 1}-paved`, since: PAVED[i], build: (b) => apron(b, f, true, PAVED[i], Infinity) },
]);

/** The river before it is banked: bars of gravel and sand, beds of reeds, willows leaning over the edge. */
const wild: SiteProp = {
  id: 'river-wild', until: 1605,
  build(b) {
    const L = new Layers();
    const r = rng(1602);
    const bar = (i: number, side: number) => Math.sin(i / 5.5 + side * 2) + 0.5 * Math.sin(i / 2.7);
    COURSE.forEach((c, i) => {
      const next = COURSE[i + 1];
      if (!next || c.x < LIMIT[0] || c.x > 560 || (next.x - c.x) ** 2 + (next.z - c.z) ** 2 > 90) return;
      for (const side of [1, -1]) {
        const here = open(...out(c, side, 1.5), 1500);
        if (!here) continue;
        const k = bar(i, side);
        if (k > 0.3 && open(...out(next, side, 1.5), 1500)) {
          const w = (q: number) => 0.4 + 2.6 * Math.max(0, bar(q, side));
          const p = (q: (typeof COURSE)[number], d: number, y: number): P3 => {
            const [x, z] = out(q, side, d);
            return [x, y, z];
          };
          const row: [P3, P3, P3, P3] = [p(c, 0.2, -0.95), p(c, w(i), 0.06), p(next, w(i + 1), 0.06), p(next, 0.2, -0.95)];
          L.of(tint(0xcbbf9f, between(r, -0.02, 0.03))).quad(...((side > 0 ? row : row.reverse()) as [P3, P3, P3, P3]));
        } else if (k < 0) for (let j = 0; j < 7; j++) {
          const [x, z] = out(c, side, between(r, -0.6, 2.6));
          const [u, a, h] = [between(r, -3, 3), r() * 3.14, between(r, 1.3, 2.2)];
          const [dx, dz] = [Math.cos(a) * 0.9, Math.sin(a) * 0.9];
          const T = L.of(mix(P.reed, P.paddyGreen, j % 2 ? 0.55 : 0.3));
          const [px, pz] = [x - c.nz * -u, z - c.nx * u];
          T.tri([px - dx, -0.9, pz - dz], [px + dx, -0.9, pz + dz], [px + dx * 0.6, h - 0.5, pz + dz * 0.6]);
          T.tri([px + dx, -0.9, pz + dz], [px - dx, -0.9, pz - dz], [px - dx * 0.5, h - 0.6, pz - dz * 0.5]);
        }
        if (i % 5 === (side > 0 ? 1 : 3) && r() < 0.75) {
          const [x, z] = out(c, side, between(r, 3.5, 7));
          if (freeIn(x, z, 2, 250, 1600, false)) tree(L, r, r() < 0.7 ? 'willow' : 'bush', x, 0, z, between(r, 4, 7));
        }
      }
    });
    L.add(b);
  },
};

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
  wild,
];
