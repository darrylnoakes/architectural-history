import { P, barStones, bankTrees, mix, reedBed, riverBoat, weir, type Builder, type SiteProp } from '@ah/kit';
import { WEIR, bank, field, river, type P2 } from './plan';
import { roads } from './roads';
import { block } from './sizes';
import { Layers, frame } from './small';
import { beside, free } from './taken';
import { ground } from './works';

/*
 * The river's own things: the weir, reeds and willows on the soft banks, stones on the bars, and the boats of each age.
 * The river carries corn, timber and stone in flat boats until the railway takes the trade in 1864; the renaioli, who
 * dig sand and gravel out of the bed with long scoops, work on until the 1950s. Women wash linen at the edge until there
 * are machines. Today there are rowing boats.
 */
/** The edge of the water between two places along it, on a side, leaving out where a town is at the bank in those years. */
function edge(s0: number, s1: number, side: 1 | -1, e: number, from: number, to: number): P2[][] {
  const c = field.courses[0];
  const out: P2[][] = [[]];
  for (let i = 0; i < c.n; i += 3) {
    if (c.s[i] < s0 || c.s[i] > s1) continue;
    const q = field.beside(c.s[i], side, e, 0);
    // (looked at far enough back that the water itself is not in the way)
    const o = Math.max(3, 4.2 - e);
    const clear = free(block(q.x - c.dz[i] * side * o, q.z + c.dx[i] * side * o, 3, 3, 0), from, to, 1, ['garden']) || !(Math.abs(q.x) < 180 && q.z < 130);
    if (clear) out[out.length - 1].push([q.x, q.z]);
    else if (out[out.length - 1].length) out.push([]);
  }
  return out.filter((l) => l.length > 4);
}
const c0 = field.courses[0];
const sAt = (x: number, z: number): number => {
  let b = 0;
  for (let i = 0; i < c0.n; i++) if (Math.hypot(c0.x[i] - x, c0.z[i] - z) < Math.hypot(c0.x[b] - x, c0.z[b] - z)) b = i;
  return c0.s[b];
};
const S = { far: sAt(-640, -120), west: sAt(-190, 82), town: sAt(-104, 89), town2: sAt(150, 81), east: sAt(414, 190), south: sAt(500, 560) };

function banks(b: Builder, from: number, to: number): void {
  let n = 0;
  for (const side of [1, -1] as const) {
    for (const l of [...edge(S.far, S.west, side, 5.2, from, to), ...edge(S.town2 + 30, S.south, side, 5.2, from, to)]) {
      const dry = l.filter(([x, z]) => free(block(x, z, 6, 6, 0), from, to, 2) && !beside(x, z, 20, to - 1, ['plot', 'house']));
      if (dry.length > 4) bankTrees(b, ground, dry, { gap: from < 1950 ? 12 : 11, h: 8, seed: 300 + n++, bushes: 0.5 });
    }
  }
  for (const [x0, z0, x1, z1, side] of [[-300, 130, -232, 94, -1], [-210, 88, -150, 81, 1], [200, 75, 250, 84, -1], [404, 150, 414, 178, 1], [414, 240, 404, 300, 1], [-560, -20, -520, -8, 1]] as const) {
    const run = edge(sAt(x0, z0), sAt(x1, z1), side, -0.5, from, to);
    for (const l of run) reedBed(b, l, { w: 2, h: 1.7, density: 0.35, seed: 340 + n++ });
  }
}
/** The two stretches that get stone quays under King Umberto: [from, to, side, year]. */
const QUAYS = river.quays!.map((q): [number, number, 1 | -1, number] => {
  const [a, c] = [sAt(q.from[0], q.from[1]), sAt(q.to[0], q.to[1])];
  return [Math.min(a, c), Math.max(a, c), q.side === 'left' ? -1 : 1, q.since!];
});
/**
 * The same stretches before that: a bank of earth and gravel going down into the water, with reeds on it; from the
 * thirteenth century held by stakes and boards, where the town comes down to the river.
 */
function softBanks(b: Builder, from: number, n: number): void {
  const L = new Layers();
  const [s0, s1, side, to] = QUAYS[n];
  const earth = mix(0x9a8057, P.meadow, 0.3);
  const turf = mix(0x9a8057, P.meadow, 0.65);
  const shingle = mix(0xcdbf9f, 0x9a8057, 0.45);
  let seed = 360 + n * 20;
  for (const way of edge(s0 - 3, s1 + 3, side, 0, from, to)) {
    // (in steps of a metre and a half)
    const l = way.flatMap((p, i): P2[] => {
      const q = way[i + 1];
      if (!q) return [p];
      const m = Math.max(1, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 1.6));
      return Array.from({ length: m }, (_, j): P2 => [p[0] + ((q[0] - p[0]) * j) / m, p[1] + ((q[1] - p[1]) * j) / m]);
    });
    const rows = l.map(([x, z], i) => {
      const [p, q] = [l[Math.max(0, i - 1)], l[Math.min(l.length - 1, i + 1)]];
      const d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const [u, v] = [(-(q[1] - p[1]) / d) * side, ((q[0] - p[0]) / d) * side];
      const k = 0.75 + Math.sin(x * 0.31) * 0.25 + Math.sin(x * 0.83) * 0.15;
      return { x, z, at: (o: number, y: number): [number, number, number] => [x + u * o, y, z + v * o], k };
    });
    for (let i = 0; i + 1 < rows.length; i++) {
      const [A, B] = [rows[i], rows[i + 1]];
      // (the end of the weir is built into the bank)
      if (Math.abs(A.x - 48) < 3.6) continue;
      const face = (T: ReturnType<typeof L.of>, o0: (k: number) => number, y0: number, o1: (k: number) => number, y1: number) => {
        const q = [A.at(o0(A.k), y0), B.at(o0(B.k), y0), B.at(o1(B.k), y1), A.at(o1(A.k), y1)];
        if (side > 0) T.quad(q[3], q[2], q[1], q[0]);
        else T.quad(q[0], q[1], q[2], q[3]);
      };
      face(L.of(shingle), (k) => -3.4 * k, -1.7, (k) => -1.8 * k, -1);
      face(L.of(earth), (k) => -1.8 * k, -1, (k) => -0.6 * k, -0.25);
      face(L.of(turf), (k) => -0.6 * k, -0.25, () => 1, 0.04);
      if (from >= 1210) {
        L.box(P.oakSilver, frame(A.at(-2.1, 0)[0], 0, A.at(-2.1, 0)[2]), -0.09, 0.09, -2, -0.45 - A.k * 0.2, -0.09, 0.09);
        const q = [A.at(-2, -1.5), B.at(-2, -1.5), B.at(-2, -0.8), A.at(-2, -0.8)];
        for (const t of [q, [q[1], q[0], q[3], q[2]]]) L.of(mix(P.oakSilver, P.bark, 0.35)).quad(t[0], t[1], t[2], t[3]);
      }
    }
    if (from < 1210) for (let i = 2; i + 9 < l.length; i += 14) reedBed(b, rows.slice(i, i + 8).map((q): P2 => [q.at(-2.4, 0)[0], q.at(-2.4, 0)[2]]), { w: 1.5, h: 1.5, density: 0.35, seed: seed++ });
  }
  L.add(b);
}
/** Boulders and bushes where the straight edge of a quay meets the river's own bank. */
function quayEnds(b: Builder): void {
  const L = new Layers();
  for (const [s0, s1, side] of QUAYS) for (const [s, t] of [[s0, -1], [s1, 1]] as const) for (let i = 0; i < 9; i++) {
    const k = (i * 0.618) % 1;
    const q = field.beside(s + t * (i * 1.1 - 2.5), side, -1.1 + k * 2.2, 0);
    if (!free(block(q.x, q.z, 1, 1, 0), -760, 2026, 0.5, ['garden'])) continue;
    L.heap(mix(P.pietraForte, P.rubble, k), frame(q.x, -1.5 + Math.max(0, q.half > 0 ? k * 1.1 : 0), q.z, k * 6), 0, 0, [[0.9 + k * 0.5, 0], [0.75 + k * 0.4, 0.45 + k * 0.3], [0, 0.75 + k * 0.4]], 6, 0.8);
  }
  L.add(b);
}
const boat = (x: number, side: 1 | -1, off: number, turn = 0): { at: P2; yaw: number } => {
  const q = bank(x, side, off);
  return { at: [q.x, q.z], yaw: q.rotY + Math.PI / 2 + turn };
};
function boats(b: Builder, year: number): void {
  const put = (kind: Parameters<typeof riverBoat>[1], x: number, side: 1 | -1, off: number, o: Parameters<typeof riverBoat>[4] = {}, turn = 0) => {
    const q = boat(x, side, off, turn);
    riverBoat(b, kind, q.at, q.yaw, { level: -1.2, ...o });
  };
  if (year < 1864) {
    put('punt', -62, -1, -2.6, { seed: 3 });
    put('barge', -92, -1, -4.2, { cargo: P.oak, seed: 5 });
    put('punt', -150, 1, -2.2, { seed: 7 });
    if (year > 1050) put('barge', 22, 1, -4, { cargo: P.thatch, seed: 9 });
    if (year > 1200) put('punt', 178, 1, -4, { seed: 12 });
  } else if (year < 1958) {
    for (const [x, s, o] of [[-130, 1, -4], [-168, -1, -5], [196, 1, -4]] as const) put('punt', x, s, o, { cargo: P.gravel, seed: 20 + x });
    put('rowing', 72, 1, -3, { seed: 31 });
  } else {
    for (const x of [64, 69, 100]) put('rowing', x, 1, -2.4, { color: [0xb7453a, 0x35557a, 0xe8e6de][x % 3], seed: x });
    put('rowing', -84, 1, -6, { seed: 44 }, 0.3);
  }
}
/** Linen spread on the bank, a plank to kneel on. */
function washing(b: Builder): void {
  const L = new Layers();
  for (const [x, side] of [[-128, 1], [-190, -1], [186, 1]] as const) {
    const q = bank(x, side, 5);
    const f = frame(q.x, ground(q.x, q.z), q.z, q.rotY);
    for (let i = 0; i < 5; i++) L.of([P.white, 0xe9e1cf, 0xd8cdb8][i % 3]).quad(f(-5 + i * 2.1, 0.12, 1), f(-3.6 + i * 2.1, 0.12, 1), f(-3.6 + i * 2.1, 0.12, -0.8), f(-5 + i * 2.1, 0.12, -0.8));
  }
  L.add(b);
}
/** Small bridges of stone where the roads cross the brook and the ditch: one arch, with a parapet on each side. */
const CULVERTS: [x: number, z: number, along: P2, wide: number, since: number, until?: number][] = [];
for (const [id, wide] of [['decumanus-west-road', 7.4], ['decumanus-east-road', 7.4], ['mill-path', 3], ['via-della-borgata', 5]] as const) {
  const road = roads.find((r) => r.id === id)!;
  for (let i = 0; i + 1 < road.pts.length; i++) {
    const [a, c] = [road.pts[i], road.pts[i + 1]];
    const l = Math.hypot(c[0] - a[0], c[1] - a[1]);
    const u: P2 = [(c[0] - a[0]) / l, (c[1] - a[1]) / l];
    let best = 9;
    let at: P2 | null = null;
    for (let s = 0; s < l; s += 0.5) {
      const q = field.at(a[0] + u[0] * s, a[1] + u[1] * s);
      if (q.course > 0 && q.e < 0 && q.e < best) [best, at] = [q.e, [a[0] + u[0] * s, a[1] + u[1] * s]];
    }
    if (at) CULVERTS.push([at[0], at[1], u, wide, Math.max(-300, road.since ?? -300), road.until]);
  }
}
function culvert(b: Builder, [x, z, u, wide]: (typeof CULVERTS)[number]): void {
  const L = new Layers();
  const f = frame(x, 0, z, Math.atan2(-u[1], u[0]));
  const stone = mix(P.pietraForte, P.rubble, 0.4);
  L.box(stone, f, -5.5, 5.5, -0.5, 0.055, -wide / 2, wide / 2);
  for (const s of [1, -1]) {
    L.box(stone, f, -6, 6, -0.5, 0.95, s * (wide / 2 + 0.2) - 0.2, s * (wide / 2 + 0.2) + 0.2);
    L.box(stone, f, s > 0 ? 3 : -5.6, s > 0 ? 5.6 : -3, -3, -0.5, -wide / 2 - 0.3, wide / 2 + 0.3);
  }
  L.add(b);
}
/** Before the stone ones, split trunks laid side by side over the brook. */
function planks(b: Builder): void {
  const L = new Layers();
  for (const [x, z, u, wide, since] of CULVERTS) if (since === -300) {
    const f = frame(x, 0, z, Math.atan2(-u[1], u[0]));
    for (const s of [1, -1]) L.box(P.bark, f, -5.5, 5.5, -0.35, -0.1, s * 1.5 - 0.16, s * 1.5 + 0.16);
    for (let i = -11; i < 11; i++) L.box(mix(P.oakSilver, P.bark, 0.3 + ((i * 7) & 3) * 0.12), f, i * 0.5 + 0.03, i * 0.5 + 0.47, -0.1, 0.075, -wide * 0.32, wide * 0.32);
  }
  L.add(b);
}
const AGES: [number, number][] = [[-760, 560], [560, 1210], [1210, 1864], [1864, 1958], [1958, 2026]];
export const waterProps: SiteProp[] = [
  // (the mills are on the river from the first colony: a weir of boulders, in the Middle Ages one of dressed stone)
  { id: 'weir-1', since: -760, until: 1150, build: (b) => weir(b, river, WEIR, { style: 'rubble', seed: 2 }) },
  { id: 'weir-2', since: 1150, build: (b) => weir(b, river, WEIR, { style: 'stone', seed: 2 }) },
  ...QUAYS.flatMap((q, n): SiteProp[] => [-760, 560, 1210].map((since, i, all) => ({ id: `banks-town-${n + 1}-${i + 1}`, since, until: all[i + 1] ?? q[3], build: (b) => softBanks(b, since, n) }))),
  { id: 'banks-quay-ends', build: quayEnds },
  { id: 'bar-stones', build: (b) => river.islands!.forEach((i, n) => barStones(b, ground, [i.at[0], i.at[1]], (i.length ?? 30) * 0.7, (i.width ?? 8) * 0.5, { seed: 70 + n, color: mix(P.gravel, P.rubble, 0.4) })) },
  ...AGES.map(([since, until], i): SiteProp => ({ id: `banks-${i + 1}`, since, until: until >= 2026 ? undefined : until, build: (b) => banks(b, since, until) })),
  ...([[-700, 1060], [1060, 1864], [1864, 1958], [1958, 2026]] as P2[]).map(([since, until], i): SiteProp => ({ id: `boats-${i + 1}`, since, until: until >= 2026 ? undefined : until, build: (b) => boats(b, since) })),
  { id: 'brook-bridge-planks', until: -300, build: planks },
  ...CULVERTS.map((c, i): SiteProp => ({ id: `brook-bridge-${i + 1}`, since: c[4], until: c[5], build: (b) => culvert(b, c) })),
  { id: 'washing-place', since: 1020, until: 1955, build: washing },
];
