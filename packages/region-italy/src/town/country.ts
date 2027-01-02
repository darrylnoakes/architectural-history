import { P, mix, tint, type Builder, type SiteProp, type Vec3 } from '@ah/kit';
import { field } from './plan';
import { RAIL } from './railway';
import { block } from './sizes';
import { COUNTRY } from './scenery';
import { Layers, frame, type Fr } from './small';
import { free } from './taken';
import { ground } from './works';

/*
 * The plain beyond the fields of `scenery.ts`, out to where the haze takes it, drawn for little: each field is a sheet
 * of its own colour laid on the ground, with a line of trees along some edges, copses, and a farm here and there. It
 * changes with the same ages as the nearer country: oak wood and clearings, the squares of the Roman colony, the strips
 * of the Middle Ages, the small farms with their rows of elms and mulberries, and the wide fields of today.
 */
type Sown = 'corn' | 'plough' | 'grass' | 'maize' | 'sunflowers' | 'vines' | 'poplars' | 'wood';
interface Age {
  from: number;
  to: number;
  size: [number, number];
  sown: [Sown, number][];
  /** Share of field edges with trees along them, and of fields with a farm. */
  rows: number;
  farms: number;
  /** How far out the nearer country reaches. */
  inner: number;
}
const END = 2026;
const AGES: Age[] = [
  { from: -760, to: -185, size: [92, 86], sown: [['wood', 5], ['grass', 2.6], ['corn', 1.6], ['plough', 1]], rows: 0.15, farms: 0.03, inner: 560 },
  { from: -185, to: 588, size: [88, 88], sown: [['corn', 3.4], ['plough', 2], ['grass', 2.2], ['vines', 1.4], ['wood', 0.9]], rows: 0.5, farms: 0.13, inner: 610 },
  { from: 588, to: 1048, size: [96, 92], sown: [['wood', 3.8], ['grass', 3.6], ['corn', 1.3], ['plough', 0.8]], rows: 0.16, farms: 0.03, inner: 560 },
  { from: 1048, to: 1478, size: [70, 92], sown: [['corn', 3], ['plough', 2], ['grass', 2.6], ['wood', 1.3], ['vines', 0.8]], rows: 0.34, farms: 0.05, inner: 610 },
  { from: 1478, to: 1966, size: [74, 88], sown: [['corn', 3.2], ['plough', 1.8], ['grass', 1.8], ['vines', 1.6], ['wood', 0.5]], rows: 0.62, farms: 0.17, inner: 635 },
  { from: 1966, to: END, size: [112, 96], sown: [['corn', 2.6], ['plough', 1.7], ['grass', 1.7], ['maize', 1.4], ['sunflowers', 0.9], ['vines', 1.1], ['poplars', 0.9], ['wood', 0.4]], rows: 0.3, farms: 0.12, inner: 615 },
];
const OUT = 1180;
const SOIL = mix(P.earth, P.crop, 0.3);
const COLOR: Record<Sown, number> = {
  corn: mix(P.crop, P.leaf, 0.28), plough: SOIL, grass: mix(P.meadow, P.leaf, 0.12), maize: mix(P.leaf, P.leafDark, 0.45), sunflowers: mix(0xd8b03c, P.leaf, 0.45), vines: mix(P.meadow, P.crop, 0.45), poplars: mix(P.meadow, P.leaf, 0.3), wood: mix(P.meadow, P.leafDark, 0.35),
};
const hash = (x: number, z: number, n = 0): number => {
  const v = Math.sin(x * 12.9898 + z * 78.233 + n * 37.719) * 43758.5453;
  return v - Math.floor(v);
};
const rail = (x: number, z: number): boolean => {
  const i = RAIL.findIndex((p) => p[0] >= x);
  return i > 0 && Math.abs(z - RAIL[i][1]) < 16;
};

/** A tree of four or ten triangles. */
function far(L: Layers, kind: 'tall' | 'round' | 'oak' | 'cypress', x: number, z: number, h: number, k: number): void {
  const f = frame(x, ground(x, z) - 0.2, z, k * 6);
  if (kind === 'tall') return void L.heap(k < 0.5 ? mix(P.leaf, P.olive, 0.3) : mix(P.leaf, P.leafDark, 0.35), f, 0, 0, [[0.07 * h, 0.1 * h], [0.1 * h, 0.4 * h], [0, h]], 4);
  if (kind === 'cypress') return void L.heap(P.cypress, f, 0, 0, [[0.09 * h, 0], [0, h]], 5);
  const color = kind === 'oak' ? mix(P.leafDark, k < 0.5 ? P.leaf : P.olive, 0.3) : mix(P.leaf, P.leafDark, 0.2 + k * 0.4);
  L.heap(color, f, 0, 0, [[0.3 * h, 0.12 * h], [0.5 * h, 0.5 * h], [0.22 * h, 0.92 * h], [0, h]], 5, 0.9);
}
/** A farmhouse with its barn: walls, tiled roofs and the dark of the doors. */
function farm(L: Layers, x: number, z: number, turn: number, k: number, roman: boolean): void {
  const wall = mix(P.intonacoOchre, [P.plaster, P.cotto, P.pietraForte][Math.floor(k * 3)], 0.4);
  const house = (f: Fr, w: number, d: number, h: number) => {
    L.box(wall, f, -w, w, -1, h, -d, d);
    const R = L.of(tint(P.coppi, (k - 0.5) * 0.08));
    const [a, c, t] = [w + 0.5, d + 0.5, h + d * 0.42];
    const [A, B, C, D, p, q]: Vec3[] = [f(-a, h, c), f(a, h, c), f(a, h, -c), f(-a, h, -c), f(-w + d, t, 0), f(w - d, t, 0)];
    R.quad(A, B, q, p);
    R.quad(C, D, p, q);
    R.tri(B, C, q);
    R.tri(D, A, p);
    const T = L.of(P.windowDark);
    for (const s of [1, -1]) for (const u of [-0.6, 0, 0.6]) {
      const o = (v: number, y: number): Vec3 => f(s * (u * w + v), y, s * (d + 0.05));
      if (h > 4) T.quad(o(-0.5, h - 2.2), o(0.5, h - 2.2), o(0.5, h - 0.8), o(-0.5, h - 0.8));
      if (u >= 0) T.quad(o(-0.6, 0), o(0.6, 0), o(0.6, 2.2), o(-0.6, 2.2));
    }
  };
  const f = frame(x, ground(x, z), z, turn);
  house(f, 7.5, 4.6, roman ? 3.6 : 6.4);
  const g = f(13, 0, 6);
  house(frame(g[0], ground(g[0], g[2]), g[2], turn + Math.PI / 2), 5.5, 3.4, 3.4);
  for (const [u, v] of [[-10, 5], [-11, -4], [18, -6]]) {
    const p = f(u, 0, v);
    far(L, k < 0.6 ? 'cypress' : 'round', p[0], p[2], k < 0.6 ? 10 : 7, hash(u, v, k));
  }
}

function plain(L: Layers, c: Age, side: 0 | 1, last: number): void {
  const [W, D] = c.size;
  const total = c.sown.reduce((a, q) => a + q[1], 0);
  const first = c.from;
  // (the nearer country keeps its own fields, whole)
  const nearer = COUNTRY.filter((q) => q.from < last && q.to + 8 > first);
  const near = (x: number, z: number) => nearer.some((q) => Math.hypot((Math.floor(x / q.size[0]) + 0.5) * q.size[0], (Math.floor(z / q.size[1]) + 0.5) * q.size[1] - 60) <= q.reach);
  const open = (x: number, z: number, w: number, d: number, m: number) => ![[0, 0], [-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]].some(([a, c]) => near(x + a * (w + 3), z + c * (d + 3))) && field.at(x, z).e > Math.max(w, d) / 2 + 6 && !rail(x, z) && free(block(x, z, w, d, 0), first, last, m);
  for (let i = Math.floor(-OUT / W); i * W < OUT; i++) for (let j = Math.floor(-OUT / D); j * D < OUT; j++) {
    const [x, z] = [(i + 0.5) * W, (j + 0.5) * D];
    const r = Math.hypot(x, z - 60);
    if (r < c.inner - 40 || r > OUT || (x < 0 ? 0 : 1) !== side) continue;
    const h = ground(x, z);
    if (h > 13) continue;
    let t = hash(i, j, c.from) * total;
    let sown: Sown = 'grass';
    for (const [n, share] of c.sown) if ((t -= share) <= 0) {
      sown = n;
      break;
    }
    // the sheet, in nine pieces that leave out what a road, the river or a steep bank takes
    const shade = tint(COLOR[sown], (hash(i, j, 3) - 0.5) * 0.09);
    const T = L.of(shade);
    const [w, d] = [(W - 3.5) / 3, (D - 3.5) / 3];
    // (held a little above the ground, whose own mesh is coarse out here)
    const p = (u: number, v: number): Vec3 => [u, ground(u, v) + 0.3 + Math.max(0, r - 600) * 0.0009, v];
    for (let a = -1; a <= 1; a++) for (let e = -1; e <= 1; e++) {
      const [u, v] = [x + a * w, z + e * d];
      const q = [p(u - w / 2, v + d / 2), p(u + w / 2, v + d / 2), p(u + w / 2, v - d / 2), p(u - w / 2, v - d / 2)];
      const m = ground(u, v);
      if (q.some((s) => Math.abs(s[1] - m) > 2.6) || Math.abs((q[0][1] + q[2][1]) / 2 - m) > 0.7 || !open(u, v, w, d, 1)) continue;
      if (sown !== 'wood') T.quad(q[0], q[1], q[2], q[3]);
      if (sown === 'vines') for (let y = -d / 2 + 3; y < d / 2 - 2; y += 6.5) {
        const [l0, l1] = [p(u - w / 2 + 1, v + y), p(u + w / 2 - 1, v + y)];
        for (const s of [1, -1]) {
          const g = (o: Vec3, up: number, out: number): Vec3 => [o[0], o[1] + up, o[2] + out * s];
          const V = L.of(mix(P.leaf, P.leafDark, 0.3));
          if (s > 0) V.quad(g(l0, 0, 0.9), g(l1, 0, 0.9), g(l1, 1.9, 0), g(l0, 1.9, 0));
          else V.quad(g(l1, 0, 0.9), g(l0, 0, 0.9), g(l0, 1.9, 0), g(l1, 1.9, 0));
        }
      }
      if (sown === 'poplars') for (const s of [-0.25, 0.25]) for (const y of [-0.25, 0.25]) far(L, 'tall', u + s * w, v + y * d, 13 + hash(i, j, 5) * 5, hash(u + s, v + y));
      if (sown === 'wood') for (let n = 0; n < 2; n++) {
        const k = hash(u, v, n + 8);
        far(L, 'oak', u + (k - 0.5) * w, v + (((k * 17) % 1) - 0.5) * d, 9 + k * 5, k);
      }
    }
    if (sown !== 'wood' && hash(i, j, 11) < c.farms && h < 6 && open(x, z, 44, 40, 3)) farm(L, x, z, (hash(i, j, 12) - 0.5) * 1.4, hash(i, j, 13), c.from === -185);
    // trees along the ditches
    const k = hash(i, j, 21);
    if (k < c.rows) {
      const across = (k * 53) % 1 < 0.45;
      const kind = first >= 1478 && (k * 31) % 1 < (first >= 1966 ? 0.75 : 0.35) ? 'tall' : 'round';
      const step = kind === 'tall' ? 9 : 11;
      for (let s = step / 2; s < (across ? W : D); s += step) {
        const [u, v] = across ? [x - W / 2 + s, z - D / 2] : [x - W / 2, z - D / 2 + s];
        const g = hash(u, v, 23);
        if (g > 0.1 && open(u, v, 5, 5, 2)) far(L, kind, u, v, kind === 'tall' ? 13 + g * 4 : 5.5 + g * 2.5, g);
      }
    }
  }
}

/** The last fields between the railway and the new streets, in strips, until Viale Europa is laid over them in 1956. */
function strips(L: Layers): void {
  const kinds: Sown[] = ['corn', 'plough', 'grass', 'vines', 'grass', 'corn'];
  for (let i = -9; i < 7; i++) for (let j = 0; j < 4; j++) {
    const [x, z] = [i * 22 + (j % 2) * 7, 268 + j * 38];
    const c = tint(COLOR[kinds[Math.floor(hash(i, j, 41) * 6)]], (hash(i, j, 42) - 0.5) * 0.08);
    for (let n = -1; n <= 1; n++) {
      const v = z + n * 12;
      if (!free(block(x, v, 21, 12, 0), 1945, 1954, 1, ['garden'])) continue;
      const y = (u: number, w: number): Vec3 => [u, ground(u, w) + 0.05, w];
      L.of(c).quad(y(x - 10.5, v + 6), y(x + 10.5, v + 6), y(x + 10.5, v - 6), y(x - 10.5, v - 6));
    }
  }
}

const one = (id: string, since: number, until: number | undefined, draw: (L: Layers) => void): SiteProp => ({
  id, since, until,
  build(b: Builder) {
    const L = new Layers();
    draw(L);
    L.add(b);
  },
});
export const countryProps: SiteProp[] = [
  // (the two sides of the plain change a few years apart)
  ...AGES.flatMap((c): SiteProp[] => ([0, 1] as const).map((s) => {
    const at = (y: number) => (y <= -760 || y >= END ? y : y + s * 4);
    return one(`country-far-${c.from}-${s + 1}`, at(c.from), c.to >= END ? undefined : at(c.to), (L) => plain(L, c, s, at(c.to)));
  })),
  one('country-last-fields', 1945, 1954, strips),
];
