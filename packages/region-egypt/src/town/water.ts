import { P, mix, tint, type Builder, type SiteProp } from '@ah/kit';
import { Bag } from '../lineages/gate/shared';
import { BASIN, CANAL_HALF, FAR, RIVER_HALF, RIVER_Z, WATER, X, Z, ground, riverZ } from './plan';

/*
 * Water and what lies beside it: the trunk canal of the basins along z -180 and the dike of its spoil,
 * the harbour basin of the ancient town with its canal to the river, the culverts and bridges that carry
 * the roads over them, the sandbanks in the river and the mud and sand along its edge.
 *
 * The field plots of the `water` lineage dig their own length of the canal and draw its water, so the
 * canal's own sheet stops at their edges; its bed is dug on beneath them.
 */
const flat = { jitter: false } as const;
const NILE = P.nileWater;
export const sheet = (b: Builder, x0: number, x1: number, z0: number, z1: number, y: number, color: number = NILE) => b.box(x1 - x0, 0.04, z1 - z0, color, { at: [(x0 + x1) / 2, y - 0.04, (z0 + z1) / 2], mat: 'glass', ...flat });

/** The field plots along the canal (28 m wide), and the runs of water between them. */
export const FIELD_PLOTS = [-520, -176];
const runs = (from: number, to: number, holes: [number, number][]): [number, number][] => {
  const out: [number, number][] = [];
  let at = from;
  for (const [a, c] of holes) {
    out.push([at, a]);
    at = c;
  }
  out.push([at, to]);
  return out;
};
const canal: SiteProp = {
  id: 'canal',
  since: -2900,
  build(b) {
    const h = CANAL_HALF + 1.4;
    b.trench(-FAR, FAR, Z.canal - h, Z.canal + h, 2.3, { slope: 2.4, color: P.floodSilt });
    for (const [a, c] of runs(-FAR, FAR, FIELD_PLOTS.map((x): [number, number] => [x - 14, x + 14]))) sheet(b, a, c, Z.canal - h + 0.9, Z.canal + h - 0.9, WATER, mix(NILE, P.nileFlood, 0.12));
  },
};

/** A bank of earth along a line, its top `top` wide and `h` high. */
export function bank(T: Bag, a: [number, number], c: [number, number], h: number, top: number, foot: number): void {
  const L = Math.hypot(c[0] - a[0], c[1] - a[1]);
  const [ux, uz] = [(c[0] - a[0]) / L, (c[1] - a[1]) / L];
  const [nx, nz] = [-uz, ux];
  const n = Math.max(1, Math.round(L / 22));
  const p = (t: number, s: number, y: number): [number, number, number] => {
    const [x, z] = [a[0] + ux * t + nx * s, a[1] + uz * t + nz * s];
    return [x, ground(x, z) + y, z];
  };
  for (let i = 0; i < n; i++) {
    const [t0, t1] = [(L * i) / n, (L * (i + 1)) / n];
    // (the crest wavers a little)
    const [h0, h1] = [h * (0.88 + 0.12 * Math.sin(t0 / 9 + a[0])), h * (0.88 + 0.12 * Math.sin(t1 / 9 + a[0]))];
    const sec = (t: number, y: number) => [p(t, foot / 2, -0.05), p(t, top / 2, y), p(t, -top / 2, y), p(t, -foot / 2, -0.05)];
    const [A, B] = [sec(t0, h0), sec(t1, h1)];
    for (let k = 0; k < 3; k++) T.quad(A[k], B[k], B[k + 1], A[k + 1]);
    if (i === 0) T.quad(A[0], A[1], A[2], A[3]);
    if (i === n - 1) T.quad(B[3], B[2], B[1], B[0]);
  }
}
const SPOIL = mix(mix(P.floodSilt, P.desertSand, 0.5), P.berseemGreen, 0.18);
const dikes: SiteProp = {
  id: 'dikes',
  since: -2900,
  build(b) {
    const T = new Bag();
    // the canal's own bank, on its north side, open where a road or a field plot meets it
    const z = Z.canal - 8.4;
    for (const [x0, x1] of [[-700, -536], [-504, -466], [-404, -286], [-218, -194], [-158, -118], [-102, -76], [-52, 42], [274, 456], [477, 700]]) bank(T, [x0, z], [x1, z], 0.75, 1.8, 6);
    // the cross dikes that part one basin from the next
    for (const [x, z0, z1] of [[X.dike - 4.4, -159, -36], [X.dike - 4.4, -24, 94], [-396, -159, -36], [-396, -24, 66]]) bank(T, [x, z0], [x, z1], 0.8, 1.7, 5.6);
    T.add(b, SPOIL);
  },
};
const dikesEast: SiteProp = {
  id: 'dikes-east',
  since: -2400,
  until: 1890,
  build(b) {
    const T = new Bag();
    bank(T, [58, Z.canal - 8.4], [250, Z.canal - 8.4], 0.75, 1.8, 6);
    for (const [x, z0, z1] of [[334, -160, -54], [334, -46, 138], [540, -160, -54], [540, -46, 138]]) bank(T, [x, z0], [x, z1], 0.8, 1.7, 5.6);
    T.add(b, SPOIL);
  },
};

const W = 4.6; // half the harbour canal
const harbour: SiteProp = {
  id: 'canal-harbour',
  since: -3500,
  until: 880,
  build(b) {
    const mud = P.floodSilt;
    const x = X.harbour;
    const zr = RIVER_Z + RIVER_HALF;
    b.dig([[x - W - 1.6, zr - 6], [x + W + 1.6, zr - 6], [x + W + 1.6, BASIN.z0 + 6], [x - W - 1.6, BASIN.z0 + 6]], 2.4, { slope: 2.6, color: mud, open: [0, 2] });
    const B = BASIN;
    b.dig([[B.x0, B.z0], [B.x1 - 5, B.z0 - 2], [B.x1, B.z0 + 8], [B.x1 - 2, B.z1 - 3], [B.x1 - 10, B.z1], [B.x0 + 8, B.z1 - 1], [B.x0 - 1, B.z1 - 9]], 2.4, { slope: 5, color: mud });
    // (one level with the river's own sheet, and stopping short of it)
    sheet(b, x - W, x + W, zr + 3.4, B.z0 + 3, WATER, NILE);
    sheet(b, B.x0 + 1.5, B.x1 - 1.5, B.z0 + 3, B.z1 - 2, WATER, NILE);
  },
};
/** Reeds along the harbour and the river: tufts of a few blades, cheap. */
function reeds(b: Builder, spots: [number, number, number][], color: number): void {
  const T = new Bag();
  for (const [x, z, n] of spots)
    for (let i = 0; i < n; i++) {
      const [a, r, h] = [b.rand() * 6.28, b.rand() * 1.5, 1.4 + b.rand() * 1.3];
      const [px, pz] = [x + Math.cos(a) * r * 1.6, z + Math.sin(a) * r * 0.6];
      const y = Math.max(-1.5, ground(px, pz));
      const [dx, dz] = [Math.cos(a * 3) * 0.16, Math.sin(a * 3) * 0.16];
      const top: [number, number, number] = [px + Math.cos(a) * 0.35, y + h, pz + Math.sin(a) * 0.35];
      T.tri([px - dx, y, pz - dz], [px + dx, y, pz + dz], top);
      T.tri([px + dx, y, pz + dz], [px - dx, y, pz - dz], top);
    }
  T.add(b, color);
}
const harbourReeds: SiteProp = {
  id: 'reeds-harbour',
  since: -3500,
  until: 880,
  build(b) {
    const s: [number, number, number][] = [];
    for (let i = 0; i < 26; i++) {
      const z = -286 + i * 4.8;
      if (z > -159 || Math.abs(z - Z.bank) < 4 || Math.abs(z - Z.canal) < 8 || Math.abs(z - Z.canalRoad) < 5) continue;
      s.push([X.harbour + (i % 2 ? 1 : -1) * (W + 0.6), z, 9]);
    }
    for (let i = 0; i < 14; i++) s.push([BASIN.x0 + 4 + (i * 7) % 44, i % 3 ? BASIN.z0 + 1.6 : BASIN.z1 - 1.6, 10]);
    reeds(b, s, P.papyrusGreen);
  },
};
const riverReeds: SiteProp = {
  id: 'reeds-river',
  build(b) {
    const s: [number, number, number][] = [];
    for (let i = 0; i < 46; i++) {
      const x = -640 + i * 28 + (i * 37) % 13;
      if ([[-455, 24], [-335, 48], [-205, 22], [-140, 14], [-110, 20], [-64, 14], [0, 22], [24, 22], [60, 26], [130, 18], [345, 28], [468, 20]].some(([c, h]) => Math.abs(x - c) < h)) continue;
      s.push([x, riverZ(x) + RIVER_HALF + 0.4, 10]);
    }
    for (let i = 0; i < 40; i++) {
      const x = -630 + i * 32 + (i * 23) % 17;
      if ([-455, -110, 468].some((c) => Math.abs(x - c) < 20)) continue;
      s.push([x, riverZ(x) - RIVER_HALF - 0.4, 10]);
    }
    reeds(b, s, mix(P.papyrusGreen, P.berseemGreen, 0.4));
  },
};

/** What was the harbour, after 880: a long damp hollow of better ground, garden beds and a few reeds. */
const silted: SiteProp = {
  id: 'gardens-harbour',
  since: 880,
  until: 1975,
  build(b) {
    const T = new Bag();
    const U = new Bag();
    const beds = (x0: number, x1: number, z0: number, z1: number, nx: number, nz: number) => {
      const [w, d] = [(x1 - x0) / nx, (z1 - z0) / nz];
      for (let i = 0; i < nx; i++)
        for (let k = 0; k < nz; k++) {
          const B = (i * 3 + k * 5) % 4 === 0 ? U : T;
          B.quad([x0 + i * w + 0.35, 0.16, z0 + (k + 1) * d - 0.35], [x0 + (i + 1) * w - 0.35, 0.16, z0 + (k + 1) * d - 0.35], [x0 + (i + 1) * w - 0.35, 0.16, z0 + k * d + 0.35], [x0 + i * w + 0.35, 0.16, z0 + k * d + 0.35]);
        }
    };
    beds(-93, -47, -153, -126, 7, 4);
    T.add(b, P.berseemGreen);
    U.add(b, mix(P.floodSilt, P.nileMud, 0.4));
  },
};

/** A road carried over a canal: an earth or stone culvert, a deck of palm logs before the Greeks. */
function crossing(b: Builder, x: number, z: number, alongX: boolean, half: number, span: number, style: 'log' | 'brick' | 'concrete'): void {
  const c = style === 'log' ? P.palmLog : style === 'brick' ? P.romanBrickEgypt : P.concreteRaw;
  const top = style === 'log' ? tint(SPOIL, -0.03) : style === 'brick' ? mix(P.nileMud, P.desertSand, 0.4) : 0x55524c;
  const L = span * 2 + 3.4;
  b.group({ at: [x, 0, z], rotY: alongX ? Math.PI / 2 : 0 }, () => {
    b.box(half * 2, 0.5, L, c, { at: [0, -0.42, 0], ...flat });
    b.box(half * 2 - 0.3, 0.06, L + 0.6, top, { at: [0, 0.07, 0], ...flat });
    // piers, and a low parapet but for the logs
    for (const s of style === 'log' ? [-1.6, 1.6] : [0]) b.box(half * 2, 2, style === 'log' ? 0.35 : 0.9, c, { at: [0, -2.4, s], ...flat });
    if (style !== 'log') for (const s of [-1, 1]) b.box(0.35, 0.95, L, tint(c, 0.03), { at: [s * (half - 0.1), 0, 0], ...flat });
  });
}
/** The roads over the trunk canal: id, x, the years, half the road's width, what it is made of. */
const OVER: [string, number, number, number | undefined, number, 'log' | 'brick' | 'concrete'][] = [
  ['dike', X.dike, -2400, -100, 1.6, 'log'], ['dike', X.dike, -100, 1905, 1.9, 'brick'], ['dike', X.dike, 1905, undefined, 2, 'concrete'],
  ['temple', X.temple, -2900, -1400, 2.2, 'log'], ['temple', X.temple, -1400, 1964, 3.2, 'brick'], ['temple', X.temple, 1964, undefined, 4.6, 'concrete'],
  ['main', X.main, -2900, -30, 2.4, 'log'], ['main', X.main, -30, 1905, 3, 'brick'], ['main', X.main, 1905, undefined, 4.6, 'concrete'],
  ['avenue', X.avenue, 1826, 1930, 3.8, 'brick'], ['avenue', X.avenue, 1930, undefined, 5.6, 'concrete'],
  ['barrage', X.barrage, 1930, undefined, 5.6, 'concrete'],
];
const bridges: SiteProp[] = OVER.map(([id, x, since, until, half, style]) => {
  const p: SiteProp = { id: `bridge-${id}${since}`, since, build: (b) => crossing(b, x, Z.canal, false, half, CANAL_HALF + 1.4, style) };
  if (until !== undefined) p.until = until;
  return p;
});
const harbourBridges: SiteProp = {
  id: 'bridge-harbour',
  since: -3500,
  until: 880,
  build(b) {
    for (const z of [Z.bank, Z.canalRoad]) crossing(b, X.harbour, z, true, 1.6, W + 1.6, 'log');
  },
};

/** Sandbanks: low lenses in the river, long with the stream; more and larger ones since the dam. */
const bars = (id: string, since: number | undefined, until: number | undefined, listed: [number, number, number, number][], color: number): SiteProp => {
  const p: SiteProp = {
    id,
    build(b) {
      for (const [x, z, l, w] of listed) b.blob(1, color, { at: [x, WATER - 0.1, z], stretch: [l, 0.5, w], ...flat });
    },
  };
  if (since !== undefined) p.since = since;
  if (until !== undefined) p.until = until;
  return p;
};
const SAND = mix(P.floodSilt, P.desertSand, 0.62);
const BARS: [number, number, number, number][] = [[-560, -372, 42, 7], [-250, -378, 48, 8], [-225, -370, 26, 6], [250, -376, 52, 8], [285, -368, 24, 5], [590, -372, 40, 7]];

/** The strand: silt and sand between the water and the fields, with a wavering edge. */
const strand: SiteProp = {
  id: 'water-strand',
  build(b) {
    const T = new Bag();
    for (const side of [1, -1])
      for (let x = -FAR; x < FAR; x += 9) {
        const e = (u: number) => 4.4 + 2.2 * Math.sin(u / 31 + side) + 1.3 * Math.sin(u / 11);
        const p = (u: number, d: number): [number, number, number] => [u, 0.06, riverZ(u) + side * (RIVER_HALF + d)];
        const q = [p(x, 2.6), p(x + 9, 2.6), p(x + 9, 2.6 + Math.max(0.6, e(x + 9))), p(x, 2.6 + Math.max(0.6, e(x)))];
        if (side > 0) T.quad(q[3], q[2], q[1], q[0]);
        else T.quad(q[0], q[1], q[2], q[3]);
      }
    T.add(b, SAND);
  },
};

export const waterProps: SiteProp[] = [
  harbour,
  canal,
  dikes,
  dikesEast,
  harbourReeds,
  riverReeds,
  silted,
  ...bridges,
  harbourBridges,
  bars('water-sandbanks', undefined, 1965, BARS, SAND),
  bars('water-sandbanks-late', 1965, undefined, [...BARS.map(([x, z, l, w]): [number, number, number, number] => [x, z, l * 1.15, w * 1.2]), [40, -380, 34, 6]], mix(SAND, P.papyrusGreen, 0.4)),
  strand,
];
