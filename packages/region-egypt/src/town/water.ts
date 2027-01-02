import { P, mix, tint, type Builder, type SiteProp } from '@ah/kit';
import { Bag } from '../lineages/gate/shared';
import { BARS, BASIN, BRANCH, CANAL_ENDS, CANAL_HALF, ISLAND, TRUNK_HALF, WATER, X, Z, bankZ, feederZ, field, ground, shoreS, wet } from './plan';

/*
 * Water and what lies beside it: the canal of the flood basins and the trunk canal that takes its place in 1930, the
 * branch to the western fields, the dikes, the harbour basin of the ancient town with its canal to the river, the culverts
 * and bridges that carry the roads over them; and along the river the margins that the flood leaves bare, the reeds, the
 * weed and the green on its bars.
 *
 * A dig near another one joins it by an edge left `open`.
 */
const flat = { jitter: false } as const;
const NILE = P.nileWater;
const MUDDY = mix(NILE, P.nileFlood, 0.25);
export const sheet = (b: Builder, x0: number, x1: number, z0: number, z1: number, y: number, color: number = NILE) => b.box(x1 - x0, 0.04, z1 - z0, color, { at: [(x0 + x1) / 2, y - 0.04, (z0 + z1) / 2], mat: 'glass', ...flat });
const timed = (id: string, since: number | undefined, until: number | undefined, build: SiteProp['build']): SiteProp => {
  const p: SiteProp = { id, build };
  if (since !== undefined) p.since = since;
  if (until !== undefined) p.until = until;
  return p;
};

type P2 = [number, number];
/** The places along a stretch of the old feeder, close enough together for its bends. */
const along = (x0: number, x1: number): number[] => {
  const n = Math.max(1, Math.round((x1 - x0) / 14));
  return Array.from({ length: n + 1 }, (_, i) => x0 + ((x1 - x0) * i) / n);
};
/** The seasonal feeder: a ditch along `feederZ`, low muddy water in it. */
function feeder(b: Builder, x0: number, x1: number, color: number): void {
  const h = CANAL_HALF + 1.3;
  // (in lengths, so that each vertex of the ground need only ask the nearest few)
  const n = Math.max(1, Math.round((x1 - x0) / 210));
  for (let i = 0; i < n; i++) {
    const xs = along(x0 + ((x1 - x0) * i) / n, x0 + ((x1 - x0) * (i + 1)) / n);
    const pts: P2[] = [...xs.map((x): P2 => [x, feederZ(x) - h]), ...xs.slice().reverse().map((x): P2 => [x, feederZ(x) + h])];
    b.dig(pts, 1.9, { slope: 2.6, color: P.floodSilt, open: [xs.length - 1, pts.length - 1] });
  }
  const T = new Bag();
  const xs = along(x0, x1);
  const w = CANAL_HALF - 0.1;
  for (let i = 0; i + 1 < xs.length; i++) {
    const [a, c] = [xs[i], xs[i + 1]];
    T.quad([a, WATER - 0.02, feederZ(a) + w], [c, WATER - 0.02, feederZ(c) + w], [c, WATER - 0.02, feederZ(c) - w], [a, WATER - 0.02, feederZ(a) - w]);
  }
  T.add(b, color);
  // its two banks, bare silt where the field stops
  const S = new Bag();
  for (let i = 0; i + 1 < xs.length; i++) for (const s of [-1, 1]) {
    const q = (x: number, o: number, y: number): [number, number, number] => [x, y, feederZ(x) + s * o];
    strip(S, [q(xs[i], h + 1.1, 0.07), q(xs[i + 1], h + 1.1, 0.07), q(xs[i + 1], h - 0.1, 0.05), q(xs[i], h - 0.1, 0.05)], s);
    strip(S, [q(xs[i], h - 0.1, 0.05), q(xs[i + 1], h - 0.1, 0.05), q(xs[i + 1], w - 0.15, WATER + 0.02), q(xs[i], w - 0.15, WATER + 0.02)], s);
  }
  S.add(b, BARE);
}
const BARE = mix(P.floodSilt, P.desertSand, 0.42);
const strip = (T: Bag, [a, b, c, d]: [number, number, number][], s: number) => (s > 0 ? T.quad(a, b, c, d) : T.quad(d, c, b, a));
/** The gate at the head of the trunk canal since 1930: a canal of its own from above the barrage. */
export const HEAD = { x: 524, half: 6, z0: -298, z1: -190 };
const TRUNK_EAST = 531;
const canals: SiteProp[] = [
  timed('canal', -2900, 1930, (b) => feeder(b, CANAL_ENDS[0], CANAL_ENDS[1], MUDDY)),
  // (what is left of the old ditch above the new head is a drain)
  timed('canal-drain', 1930, undefined, (b) => feeder(b, TRUNK_EAST + 12, CANAL_ENDS[1], mix(MUDDY, P.papyrusGreen, 0.3))),
  timed('canal-trunk', 1930, undefined, (b) => {
    const h = TRUNK_HALF + 1.4;
    b.trench(CANAL_ENDS[0], TRUNK_EAST, Z.canal - h, Z.canal + h, 2.9, { slope: 2.9, color: P.floodSilt });
    sheet(b, CANAL_ENDS[0], TRUNK_EAST - 1.2, Z.canal - h + 1.2, Z.canal + h - 1.2, WATER + 0.15, mix(NILE, P.nileFlood, 0.12));
  }),
  // the canals were lined with pitched stone and concrete in the national programme of 2020 and after
  timed('canal-lining', 2021, undefined, (b) => {
    const T = new Bag();
    const [o, i] = [TRUNK_HALF + 1.5, TRUNK_HALF - 0.55];
    for (const s of [-1, 1])
      for (let x = CANAL_ENDS[0] + 26; x < TRUNK_EAST - 8; x += 24) {
        const e = Math.min(TRUNK_EAST - 4, x + 24);
        const q = (u: number, d: number, y: number): [number, number, number] => [u, y, Z.canal + s * d];
        const l = [q(x, o, 0.1), q(e, o, 0.1), q(e, i, -1.02), q(x, i, -1.02)] as const;
        const k = [q(x, o + 0.5, 0.1), q(e, o + 0.5, 0.1), q(e, o, 0.1), q(x, o, 0.1)] as const;
        for (const [A, B, C, D] of [l, k]) s > 0 ? T.quad(A, B, C, D) : T.quad(D, C, B, A);
      }
    T.add(b, mix(P.concreteRaw, P.limewashNile, 0.35));
  }),
];
/** The branch to the western fields, dug with the saqiya gardens it waters; a pipe under the canal road feeds it. */
const branch = timed('canal-branch', -2300, undefined, (b) => {
  const { x, z, z0, west, half } = BRANCH;
  const h = half + 1.1;
  b.dig([[x - h, z0], [x + h, z0], [x + h, z + h], [X.bridge + 9, z + h], [X.bridge + 9, z - h], [x - h, z - h]], 1.7, { slope: 2, color: P.floodSilt });
  b.trench(west, X.bridge - 9, z - h, z + h, 1.7, { slope: 2, color: P.floodSilt, closed: true });
  const w = half - 0.1;
  const y = WATER;
  sheet(b, x - w, x + w, z0 + 1.6, z + w, y, MUDDY);
  // (the two field plots draw their own length of it)
  for (const [a, c] of [[X.bridge + 10.6, -314], [-286, x - w], [west + 1.6, -534], [-506, X.bridge - 10.6]]) sheet(b, a, c, z - w, z + w, y, MUDDY);
  const S = new Bag();
  for (const [a, c] of [[X.bridge + 10.6, -314], [-286, x - h], [west + 1.6, -534], [-506, X.bridge - 10.6]])
    for (const s of [-1, 1]) {
      const q = (u: number, o: number, e: number): [number, number, number] => [u, e, z + s * o];
      strip(S, [q(a, h + 1, 0.07), q(c, h + 1, 0.07), q(c, h - 0.1, 0.05), q(a, h - 0.1, 0.05)], s);
      strip(S, [q(a, h - 0.1, 0.05), q(c, h - 0.1, 0.05), q(c, w - 0.15, WATER + 0.02), q(a, w - 0.15, WATER + 0.02)], s);
    }
  S.add(b, BARE);
  for (const [u, v, a] of [[x, z0 - 0.4, 0], [X.bridge + 9.3, z, 1], [X.bridge - 9.3, z, 1]] as const) b.box(a ? 0.7 : h * 2 + 0.6, 1.9, a ? h * 2 + 0.6 : 0.7, P.romanBrickEgypt, { at: [u, -1.7, v], ...flat });
});
/** The head of the trunk canal, above the barrage: three gates of concrete under a road, and the bridge by which the bank road passes over it. */
const head = timed('bridge-canal-head', 1930, undefined, (b) => {
  const { x, half, z0, z1 } = HEAD;
  const h = half + 1.4;
  b.dig([[x - h, z0 + 1], [x + h, z0 + 1], [x + h, z1 - 1], [x - h, z1 - 1]], 2.9, { slope: 2.9, color: P.floodSilt, open: [0, 2] });
  sheet(b, x - h + 1.2, x + h - 1.2, z0 + 1, z1, WATER + 0.15, mix(NILE, P.nileFlood, 0.12));
  const c = mix(P.concreteRaw, P.stuccoIvory, 0.4);
  for (const [z, gates] of [[z0 + 3, true], [z1 + 0.5, false]] as const) {
    b.box(h * 2 + 6, 0.5, 7.4, c, { at: [x, -0.25, z], ...flat });
    for (const s of [-1, 1]) {
      b.box(h * 2 + 6, 0.9, 0.35, tint(c, 0.03), { at: [x, 0.25, z + s * 3.5], ...flat });
      b.box(3, 3, 7.4, c, { at: [x + s * (h + 0.6), -3, z], ...flat });
      b.box(1, 2.7, 7.8, c, { at: [x + s * 2.3, -2.95, z], ...flat });
    }
    if (!gates) continue;
    for (const u of [-4.6, 0, 4.6]) b.box(3.5, 2.2, 0.3, P.castIron, { at: [x + u, -1.9, z - 3.9], ...flat });
    for (const s of [-1, 1]) for (const u of [-6.9, 6.9]) b.box(0.5, 3.4, 0.5, c, { at: [x + u, 0.2, z - 3.3 + s * 0.6], ...flat });
    b.box(15, 0.5, 2, c, { at: [x, 3.5, z - 3.3], ...flat });
    for (const u of [-4.6, 0, 4.6]) b.box(0.9, 0.8, 0.9, P.castIron, { at: [x + u, 4, z - 3.3], ...flat });
  }
});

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
    // the canal's own bank of spoil, on its north side, open where a road meets it
    const z = Z.canal - 11.6;
    for (const [x0, x1] of [[-650, -594], [-586, -466], [-444, -424], [-412, -292], [-218, -118], [-102, -76], [-52, 42], [274, 456], [552, 880]]) bank(T, [x0, z], [x1, z], 0.75, 1.8, 5.4);
    // the cross dikes that part one basin from the next
    for (const [x, z0, z1] of [[X.dike - 4.4, -159, -36], [X.dike - 4.4, -24, 94], [-396, -159, -104], [-396, -96, -36], [-396, -24, 66]]) bank(T, [x, z0], [x, z1], 0.8, 1.7, 5.6);
    T.add(b, SPOIL);
  },
};
const dikesEast: SiteProp = {
  id: 'dikes-east',
  since: -2400,
  until: 1890,
  build(b) {
    const T = new Bag();
    bank(T, [58, Z.canal - 11.6], [250, Z.canal - 11.6], 0.75, 1.8, 5.4);
    for (const [x, z0, z1] of [[334, -160, -54], [334, -46, 138], [551, -160, -54], [551, -46, 138]]) bank(T, [x, z0], [x, z1], 0.8, 1.7, 5.6);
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
    const zr = shoreS(X.harbour);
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
      if (z > -159 || Math.abs(z - bankZ(X.harbour)) < 4 || Math.abs(z - Z.canal) < 8 || Math.abs(z - Z.canalRoad) < 5) continue;
      s.push([X.harbour + (i % 2 ? 1 : -1) * (W + 0.6), z, 9]);
    }
    for (let i = 0; i < 14; i++) s.push([BASIN.x0 + 4 + (i * 7) % 44, i % 3 ? BASIN.z0 + 1.6 : BASIN.z1 - 1.6, 10]);
    reeds(b, s, P.papyrusGreen);
  },
};
/** Places along the river where something is built on the bank, so that no reeds grow there: x and half a width. */
const BUILT: P2[] = [[-455, 24], [-335, 46], [-205, 18], [-142, 14], [-110, 20], [-64, 14], [0, 20], [24, 20], [86, 22], [130, 18], [345, 26], [468, 20], [524, 12], [700, 20]];
/** Spots along both banks, `e` metres from the water, where nothing is built. */
const margin = (gap: number, e: number, side: 1 | -1, keep: (x: number, i: number) => boolean): P2[] => {
  const L = field.length();
  return field.line(120, L - 420, side, e, { step: gap }).filter(([x], i) => !BUILT.some(([c, h]) => Math.abs(x - c) < h) && keep(x, i));
};
const LEFT = -1 as const; // the town's bank: the left one, looking downstream
const RIGHT = 1 as const;
/**
 * Reeds. While the flood scoured the banks each summer they stood in thickets with bare shore between; since the river has run even,
 * after the High Dam, they line both banks, and close the arm behind the island with the weed that drifts into it.
 */
const riverReeds: SiteProp[] = [
  timed('reeds-river', undefined, 1965, (b) => {
    const s: [number, number, number][] = [];
    for (const side of [LEFT, RIGHT] as const) for (const [x, z] of margin(15, 0.5, side, (x, i) => Math.sin(x / 57 + side) + Math.sin(i * 1.7) * 0.6 > 0.35)) s.push([x, z, 9]);
    reeds(b, s, mix(P.papyrusGreen, P.berseemGreen, 0.4));
  }),
  timed('reeds-river-late', 1965, undefined, (b) => {
    const s: [number, number, number][] = [];
    for (const side of [LEFT, RIGHT] as const) for (const [x, z] of margin(10, 0.2, side, (x, i) => Math.sin(x / 57 + side) + Math.sin(i * 1.7) * 0.6 > -0.7)) s.push([x, z, 7]);
    for (const [x, z, l, w] of BARS) for (let i = 0; i < l / 6; i++) s.push([x + (((i * 37) % 100) / 100 - 0.5) * l * 0.8, z + (((i * 61) % 100) / 100 - 0.5) * w * 0.6, 9]);
    for (let i = 0; i < 34; i++) s.push([ISLAND.x - ISLAND.l * 0.46 + i * 6.3, ISLAND.z - ISLAND.w * 0.5 * Math.sqrt(Math.max(0.03, 1 - ((i - 17) / 18) ** 2)) - 0.6, 9]);
    reeds(b, s, mix(P.papyrusGreen, P.berseemGreen, 0.25));
  }),
];
/** A raft of water hyacinth: a flat ragged patch just over the water. Brought to Egypt in the 1880s; thick since the dam (typical choice). */
const weed = (b: Builder, spots: [number, number, number, number][]): void => {
  const T = new Bag();
  for (const [x, z, l, w] of spots) {
    const n = 7;
    const p = (i: number): [number, number, number] => {
      const k = 0.75 + 0.25 * Math.sin(i * 2.3 + x);
      return [x + Math.cos((i / n) * 6.283) * l * k, WATER + 0.07, z - Math.sin((i / n) * 6.283) * w * k];
    };
    for (let i = 0; i < n; i++) T.tri([x, WATER + 0.16, z], p(i), p((i + 1) % n));
  }
  T.add(b, mix(P.papyrusGreen, P.berseemGreen, 0.5));
};
const weeds: SiteProp[] = [
  timed('reeds-weed', 1965, undefined, (b) => {
    const l: [number, number, number, number][] = [];
    for (let i = 0; i < 24; i++) l.push([ISLAND.x - 100 + i * 8.8, ISLAND.z - ISLAND.w / 2 - 8 - ((i * 7) % 5) * 2.2, 5 + (i % 3) * 2, 2.4 + (i % 2)]);
    for (let i = 0; i < 16; i++) {
      const x = -610 + i * 74;
      if (!BUILT.some(([c, h]) => Math.abs(x - c) < h + 8)) l.push([x, shoreS(x) - 4 - (i % 3), 6 + (i % 4), 1.8]);
    }
    weed(b, l);
  }),
];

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
    for (const s of style === 'log' ? [-1.6, 1.6] : span > 6 ? [-2.4, 2.4] : [0]) b.box(half * 2, 2, style === 'log' ? 0.35 : 0.9, c, { at: [0, -2.4, s], ...flat });
    if (style !== 'log') for (const s of [-1, 1]) b.box(0.35, 0.95, L, tint(c, 0.03), { at: [s * (half - 0.1), 0, 0], ...flat });
  });
}
/** The roads over the trunk canal: id, x, the years, half the road's width, what it is made of. */
const OVER: [string, number, number, number | undefined, number, 'log' | 'brick' | 'concrete'][] = [
  ['dike', X.dike, -2400, -100, 1.6, 'log'], ['dike', X.dike, -100, 1930, 1.9, 'brick'], ['dike', X.dike, 1930, undefined, 2, 'concrete'],
  ['foot', -590, -2900, 1930, 1.6, 'log'], ['foot', -590, 1930, undefined, 2, 'concrete'],
  ['temple', X.temple, -2900, -1400, 2.2, 'log'], ['temple', X.temple, -1400, 1930, 3.2, 'brick'], ['temple', X.temple, 1930, undefined, 4.6, 'concrete'],
  ['main', X.main, -2900, -30, 2.4, 'log'], ['main', X.main, -30, 1930, 3, 'brick'], ['main', X.main, 1930, undefined, 4.6, 'concrete'],
  ['avenue', X.avenue, 1826, 1930, 3.8, 'brick'], ['avenue', X.avenue, 1930, undefined, 5.6, 'concrete'],
  ['barrage', X.barrage, 1930, undefined, 5.6, 'concrete'],
];
/** Small crossings of the branch: the dike's path at its head, and the lanes between the fields. */
const SMALL: P2[] = [[-352, BRANCH.z], [-500, BRANCH.z], [-600, BRANCH.z]];
const bridges: SiteProp[] = OVER.map(([id, x, since, until, half, style]) => {
  const p: SiteProp = { id: `bridge-${id}${since}`, since, build: (b) => (since >= 1930 ? crossing(b, x, Z.canal, false, half, TRUNK_HALF + 1.4, style) : crossing(b, x, feederZ(x), false, half, CANAL_HALF + 1.3, style)) };
  if (until !== undefined) p.until = until;
  return p;
});
const harbourBridges: SiteProp = {
  id: 'bridge-harbour',
  since: -3500,
  until: 880,
  build(b) {
    for (const z of [bankZ(X.harbour), Z.canalRoad]) crossing(b, X.harbour, z, true, 1.6, W + 1.6, 'log');
  },
};

const branchBridges = timed('bridge-branch', -100, undefined, (b) => SMALL.forEach(([x, z]) => crossing(b, x, z, false, 1.7, BRANCH.half + 1, 'brick')));
const SAND = mix(P.floodSilt, P.desertSand, 0.62);

/** The strand: silt and sand that the flood leaves bare each year on both banks, in bays wide and narrow; a thin edge of it since the river runs even. */
const strand = (id: string, since: number | undefined, until: number | undefined, wide: number): SiteProp =>
  timed(id, since, until, (b) => {
    const T = new Bag();
    const L = field.length();
    for (const side of [LEFT, RIGHT] as const) {
      const [near, n] = [field.line(90, L - 400, side, 2.2, { step: 9 }), 400];
      const e = (i: number) => wide * (1 + 0.5 * Math.sin(i / 3.4 + side) + 0.32 * Math.sin(i / 1.3));
      for (let i = 0; i + 1 < Math.min(near.length, n); i++) {
        const [[ax, az], [cx, cz]] = [near[i], near[i + 1]];
        const d = Math.hypot(cx - ax, cz - az);
        if (d > 24 || d < 0.5) continue;
        // (outward from the water: to the left or the right of the way the river runs)
        const [nx, nz] = [(-(cz - az) / d) * side, ((cx - ax) / d) * side];
        const q = (x: number, z: number, w: number): [number, number, number] => { const [u, v] = [x + nx * w, z + nz * w]; return [u, ground(u, v) + 0.07, v]; };
        if (wet(ax + nx * 4, az + nz * 4) < 3) continue;
        const k = [q(ax, az, 0), q(cx, cz, 0), q(cx, cz, e(i + 1)), q(ax, az, e(i))] as const;
        if (side > 0) T.quad(k[3], k[2], k[1], k[0]);
        else T.quad(k[0], k[1], k[2], k[3]);
      }
    }
    T.add(b, SAND);
  });

/** The back swamp: the low ground by the desert's edge that the flood reached last and left last; drained about 1890 (typical choice). */
const swamp = timed('reeds-swamp', undefined, 1890, (b) => {
  const [M, W2] = [new Bag(), new Bag()];
  const ring = (T: Bag, k: number, y: number) => {
    const n = 18;
    const p = (i: number): [number, number, number] => {
      const a = (i / n) * 6.283;
      const w = k * (1 + 0.2 * Math.sin(a * 3 + 1) + 0.1 * Math.sin(a * 5));
      return [-592 + Math.cos(a) * 50 * w, y, 113 - Math.sin(a) * 13 * w];
    };
    for (let i = 0; i < n; i++) T.tri([-592, y, 113], p(i), p((i + 1) % n));
  };
  ring(M, 1.1, 0.03);
  ring(W2, 0.86, 0.06);
  M.add(b, mix(P.floodSilt, P.papyrusGreen, 0.25));
  W2.add(b, mix(NILE, P.papyrusGreen, 0.25));
  const s: [number, number, number][] = [];
  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * 6.283;
    const k = 0.92 + 0.14 * Math.sin(i * 2.7);
    s.push([-592 + Math.cos(a) * 50 * k, 113 - Math.sin(a) * 13 * k, 10]);
  }
  reeds(b, s, P.papyrusGreen);
});

export const waterProps: SiteProp[] = [
  harbour,
  ...canals,
  branch,
  head,
  dikes,
  dikesEast,
  harbourReeds,
  ...riverReeds,
  ...weeds,
  swamp,
  silted,
  ...bridges,
  harbourBridges,
  branchBridges,
  strand('water-strand', undefined, 1965, 5),
  strand('water-strand-late', 1965, undefined, 1.6),
];
