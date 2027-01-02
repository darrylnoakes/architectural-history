import { P, mix, tint, valueNoise, type Builder, type SiteProp, type Vec3 } from '@ah/kit';
import { CONVENT, PORTAL, ROCCA, SPUR, field, type P2 } from './plan';
import { roads } from './roads';
import { block } from './sizes';
import { Bag, Layers, cart, frame, goat, lowTree, rng, straw, wood, type Fr, type LowTree } from './small';
import { beside, free, post, reserve, spans, type Kind } from './taken';
import { ground } from './works';

/*
 * The country round the town, by age.
 *
 * The plain is first cleared in patches among oak woods. The Romans rule it into squares for their colonists
 * (centuriation) and train vines up rows of field trees, the arbustum. Much of it goes back to wood and pasture after
 * the sixth century. From the twelfth the vines on living trees (vite maritata, here on field maple and elm, from
 * about 1550 on mulberry too, whose leaves feed the silkworms; before that there are few) line the strips of corn again, and on the hills the olives
 * stand on terraces with dry walls. From the fifteenth the land is let in farms of one family each, and a farmhouse
 * (casa colonica) stands on each. All that lasts until the 1950s, when the families leave for the factories within ten
 * years. Since then there are wide bare fields, close rows of vines on wires, and blocks of poplars by the river.
 */
const END = 2026;
const BUILT: Kind[] = ['plot', 'house'];
const put = (L: Layers, kind: LowTree, x: number, z: number, h: number, k: number) => lowTree(L, kind, x, ground(x, z), z, h, k);
/** A chance number belonging to a place. */
const hash = (x: number, z: number, n = 0): number => {
  const v = Math.sin(x * 12.9898 + z * 78.233 + n * 37.719) * 43758.5453;
  return v - Math.floor(v);
};

// ------------------------------------------------------------------ houses in the country

/** A plain block of a house with a roof of four slopes, front to local +z. */
function box(L: Layers, f: Fr, x0: number, x1: number, z0: number, z1: number, h: number, wall: number, roof: number, o?: { rows?: number; cols?: number; rise?: number; base?: number; shutters?: number; arches?: number }): void {
  const b0 = o?.base ?? 0;
  L.box(wall, f, x0, x1, b0 - 0.8, h, z0, z1);
  const [e, rise] = [0.5, o?.rise ?? Math.min(x1 - x0, z1 - z0) * 0.2];
  const R = L.of(roof);
  const [a0, a1, c0, c1] = [x0 - e, x1 + e, z0 - e, z1 + e];
  const long = x1 - x0 >= z1 - z0;
  const inset = Math.min(a1 - a0, c1 - c0) / 2;
  const [p, q]: [Vec3, Vec3] = long ? [f(a0 + inset, h + rise, (c0 + c1) / 2), f(a1 - inset, h + rise, (c0 + c1) / 2)] : [f((a0 + a1) / 2, h + rise, c1 - inset), f((a0 + a1) / 2, h + rise, c0 + inset)];
  const [A, B, C, D] = [f(a0, h, c1), f(a1, h, c1), f(a1, h, c0), f(a0, h, c0)];
  if (long) {
    R.quad(A, B, q, p);
    R.quad(C, D, p, q);
    R.tri(B, C, q);
    R.tri(D, A, p);
  } else {
    R.tri(A, B, p);
    R.quad(B, C, q, p);
    R.tri(C, D, q);
    R.quad(D, A, p, q);
  }
  const dark = L.of(P.windowDark);
  const rows = o?.rows ?? 2;
  const cols = o?.cols ?? 3;
  for (let i = 0; i < rows; i++) for (const s of [1, -1]) for (let j = 0; j < cols; j++) {
    const m = x0 + ((x1 - x0) * (j + 0.5)) / cols;
    const v = b0 + (i * (h - b0)) / rows + 0.9;
    const z = s > 0 ? z1 + 0.04 : z0 - 0.04;
    const low = i === 0 && s > 0;
    if (low && o?.arches && j < o.arches) {
      dark.quad(f(m - 1.1, b0, z), f(m + 1.1, b0, z), f(m + 1.1, b0 + 1.9, z), f(m - 1.1, b0 + 1.9, z));
      dark.tri(f(m - 1.1, b0 + 1.9, z), f(m + 1.1, b0 + 1.9, z), f(m, b0 + 2.9, z));
      continue;
    }
    const d: Vec3[] = low && j === cols >> 1 ? [f(m - 0.6, b0, z), f(m + 0.6, b0, z), f(m + 0.6, b0 + 2.2, z), f(m - 0.6, b0 + 2.2, z)] : [f(m - 0.45, v, z), f(m + 0.45, v, z), f(m + 0.45, v + 1.25, z), f(m - 0.45, v + 1.25, z)];
    if (s > 0) dark.quad(d[0], d[1], d[2], d[3]);
    else dark.quad(d[1], d[0], d[3], d[2]);
    if (o?.shutters && s > 0 && i > 0) for (const t of [-0.7, 0.7]) L.of(o.shutters).quad(f(m + t - 0.24, v, z + 0.02), f(m + t + 0.24, v, z + 0.02), f(m + t + 0.24, v + 1.25, z + 0.02), f(m + t - 0.24, v + 1.25, z + 0.02));
  }
}
const COPPI = tint(P.coppi, -0.03);

/** A farm of one family: the house with its dovecote, stable and barn, the threshing floor and the stacks round their poles. */
function farm(b: Builder, L: Layers, x: number, z: number, turn: number, k: number, age: 'villa' | 'old' | 'worked' | 'empty' | 'mended'): void {
  const y = ground(x, z);
  const f = frame(x, y, z, turn);
  const at = (u: number, v: number, t = 0): Fr => {
    const p = f(u, 0, v);
    return frame(p[0], ground(p[0], p[2]), p[2], turn + t);
  };
  if (age === 'villa') {
    // a Roman farm: a house round a court, with its press room, and a store sunk with jars
    const w = mix(P.plaster, P.intonacoOchre, 0.3);
    box(L, f, -13, 13, -11, -5, 4.2, w, P.coppi, { rows: 1, cols: 6 });
    box(L, f, -13, -7.5, -4.5, 9, 3.6, w, P.coppi, { rows: 1, cols: 1, rise: 1.1 });
    box(L, f, 7.5, 13, -4.5, 9, 3.6, w, P.coppi, { rows: 1, cols: 1, rise: 1.1 });
    for (let i = -2; i <= 2; i++) L.heap(P.travertine, f, i * 2.8, -3.4, [[0.25, 0], [0.2, 2.9]], 6);
    L.box(P.coppi, f, -7.4, 7.4, 2.9, 3.15, -4.9, -2.9);
    for (let i = 0; i < 6; i++) L.heap(P.terracotta, f, -3.6 + (i % 3) * 1.5, 4 + Math.floor(i / 3) * 1.5, [[0.5, 0], [0.55, 0.35], [0.3, 0.5]], 7);
    b.collider(27, 7, { at: [f(0, 0, -8)[0], y, f(0, 0, -8)[2]], rotY: turn });
    return;
  }
  const wall = age === 'old' ? mix(P.rubble, P.pietraForte, 0.5) : k < 0.5 ? mix(P.pietraForte, P.rubble, 0.35) : mix(P.intonacoOchre, P.plaster, 0.45);
  const roof = age === 'empty' ? mix(P.coppi, 0x7d7460, 0.4) : COPPI;
  box(L, f, -7, 6, -4.5, 4.5, 6.6, wall, roof, { arches: k < 0.6 ? 2 : 1, cols: 4, shutters: age === 'mended' ? P.shutterGreen : undefined });
  if (age !== 'old' && k > 0.25) box(L, f, -2.4, 1.6, -2, 2, 10, wall, roof, { base: 7, rows: 1, cols: 2, rise: 1 });
  L.box(tint(wall, -0.04), f, -11.5, -7, -0.6, 3.1, -4.5, 2.5);
  L.of(roof).quad(f(-12, 2.9, 2.9), f(-7, 4.4, 2.9), f(-7, 4.4, -4.9), f(-12, 2.9, -4.9));
  // the barn across the yard
  const g = at(13, 3, -Math.PI / 2);
  if (age !== 'old') {
    box(L, g, -4.5, 4.5, -3, 3, 4.6, tint(wall, 0.02), roof, { rows: 1, cols: 3, arches: 2 });
    b.collider(9, 6, { at: [f(13, 0, 3)[0], y, f(13, 0, 3)[2]], rotY: turn - Math.PI / 2 });
  }
  b.collider(13, 9, { at: [f(-0.5, 0, 0)[0], y, f(-0.5, 0, 0)[2]], rotY: turn });
  const yard = L.of(mix(P.earth, P.gravel, 0.4));
  const c = f(2, 0.07, 9);
  for (let i = 0; i < 9; i++) {
    const p = (q: number): Vec3 => f(2 + Math.cos((q / 9) * Math.PI * -2) * 6.5, 0.07, 9.3 + Math.sin((q / 9) * Math.PI * -2) * 4.3);
    yard.tri(c, p(i), p(i + 1));
  }
  if (age === 'worked' || age === 'old') {
    const s = at(-5, 11);
    straw(L, s, 1.5);
    L.box(P.oakDark, s, -0.06, 0.06, 2, 4, -0.06, 0.06);
    if (k > 0.4) straw(L, at(-9.5, 8.5), 1.1);
    wood(L, at(5, 5.4));
    cart(L, at(4, 11, k * 4), k > 0.5 ? P.thatch : null);
    for (let i = 0; i < 3; i++) goat(L, at(-1 + i * 2.1, 8.4 + Math.sin(i * 3) * 1.6, i * 2), i === 1 ? 0x8a7258 : 0xe4dcc8);
  }
  if (age === 'mended') {
    // holidays on the farm: agriturismo is a law of 1985, and the pool comes soon after
    const q = at(-2, 14);
    // (on a terrace level with the highest of the ground under it)
    const up = Math.max(...[-5.6, 0, 5.6].flatMap((u) => [-3, 0, 3].map((v) => ground(q(u, 0, v)[0], q(u, 0, v)[2])))) - q(0, 0, 0)[1];
    L.box(P.travertine, q, -5.6, 5.6, -1.2, up + 0.12, -3, 3);
    L.of(0x5fb4c4).quad(q(-5, up + 0.16, 2.4), q(5, up + 0.16, 2.4), q(5, up + 0.16, -2.4), q(-5, up + 0.16, -2.4));
  }
  const green = (u: number, v: number, kind: LowTree, h: number, s: number) => {
    const p = f(u, 0, v);
    put(L, kind, p[0], p[2], h, s);
  };
  green(-13.5, 5, 'cypress', 11, k);
  green(8.5, -6.5, 'cypress', 12.5, k + 0.3);
  green(-8, -8, age === 'mended' ? 'umbrella' : 'oak', 8, k + 0.5);
  green(3, -7.5, 'fruit', 4.5, k + 0.7);
}
/** Where the farms stand: on small rises off the roads, apart from each other. */
interface Farm {
  x: number;
  z: number;
  turn: number;
  k: number;
  years: [number, number][];
}
const FARMS: Farm[] = [];
{
  const r = rng(811);
  for (let n = 0; n < 1500 && FARMS.length < 26; n++) {
    const [x, z, t, k] = [-620 + r() * 1230, -300 + r() * 900, r(), r()];
    if (Math.abs(x) < 190 && z > -170 && z < 190) continue;
    if (ground(x, z) > 9 || FARMS.some((q) => Math.hypot(q.x - x, q.z - z) < 125)) continue;
    const turn = (t - 0.5) * 1.1;
    const b = block(x + 1, z + 1, 30, 30, turn);
    if (Math.abs(ground(x - 11, z) - ground(x + 12, z)) + Math.abs(ground(x, z - 7) - ground(x, z + 12)) > 1.6) continue;
    const years = spans(b, 1440, END, 1);
    if (!years.length || years[0][0] > 1440 || years[0][1] < 1850) continue;
    FARMS.push({ x, z, turn, k, years });
    reserve(b, 1440, years[0][1], 'thing');
  }
}
const VILLAS = FARMS.filter((q, i) => i % 3 === 0 && free(block(q.x, q.z, 30, 26, q.turn), -150, 480, 1)).slice(0, 7);

// ------------------------------------------------------------------ terraces

/** Hill slopes cut into terraces: on each hill a few walls along the slope, turned to the south. */
function terraces(L: Layers, year: number): void {
  const wall = mix(P.rubble, P.pietraForte, 0.4);
  for (const [h, half, rings] of [[ROCCA, 1.25, [0.9, 0.78, 0.66, 0.55]], [CONVENT, 1.35, [0.9, 0.79, 0.68, 0.57]], [SPUR, 1.2, [0.92, 0.8, 0.68]]] as const)
    for (const [n, q] of rings.entries()) {
      const R = h.r * q;
      const steps = Math.round((R * half * 2) / 5);
      for (let i = 0; i < steps; i++) {
        const [a0, a1] = [-half + (i / steps) * 2 * half, -half + ((i + 1) / steps) * 2 * half];
        const p = (a: number): P2 => [h.x + Math.sin(a) * R, h.z + Math.cos(a) * R];
        const [A, B] = [p(a0), p(a1)];
        const m: P2 = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
        if (!free(block(m[0], m[1], 6, 2, (a0 + a1) / 2), year, year + 40, 0.5) || beside(m[0], m[1], 24, 2025, BUILT)) continue;
        const [ya, yb] = [ground(...A), ground(...B)];
        if (hash(A[0], A[1]) > 0.06) {
          const T = L.of(hash(i, n) < 0.5 ? wall : tint(wall, 0.03));
          const inn = (v: P2): P2 => [v[0] - (Math.sin(a0) * 1.4), v[1] - Math.cos(a0) * 1.4];
          const [C, D] = [inn(A), inn(B)];
          const top = 0.75;
          T.quad([A[0], ya - 0.5, A[1]], [B[0], yb - 0.5, B[1]], [B[0], yb + top, B[1]], [A[0], ya + top, A[1]]);
          T.quad([A[0], ya + top, A[1]], [B[0], yb + top, B[1]], [D[0], yb + top - 0.05, D[1]], [C[0], ya + top - 0.05, C[1]]);
        }
        // the olives behind the wall, and a cypress now and then
        const u: P2 = [m[0] - Math.sin(a0) * 4.6, m[1] - Math.cos(a0) * 4.6];
        const k = hash(m[0], m[1], 3);
        if (k > 0.18 && free(block(u[0], u[1], 2, 2, 0), year, year + 40, 1)) put(L, k > 0.95 ? 'cypress' : 'olive', u[0], u[1], k > 0.95 ? 8 + k * 2 : 3.4 + k * 1.3, k);
      }
    }
}

// ------------------------------------------------------------------ fields

type Crop = 'vite' | 'corn' | 'vines' | 'olives' | 'orchard' | 'poplars' | 'pasture' | 'wood' | 'hedge' | 'stooks' | 'sunflowers' | 'maize' | 'glass';
type Mix = [Crop, number][];
interface Country {
  from: number;
  to: number;
  /** The size of a field, east to west and north to south. */
  size: P2;
  crops: Mix;
  /** How much of the plain and of the hills is wood. */
  wood: number;
  reach: number;
}
export const COUNTRY: Country[] = [
  { from: -760, to: -190, size: [44, 40], crops: [['wood', 4], ['corn', 2], ['pasture', 2.5], ['olives', 0.3]], wood: 0.62, reach: 560 },
  { from: -190, to: 260, size: [56, 56], crops: [['vite', 3.4], ['corn', 2], ['olives', 1], ['orchard', 0.7], ['stooks', 1.2], ['hedge', 1]], wood: 0.42, reach: 620 },
  { from: 260, to: 580, size: [56, 56], crops: [['vite', 2.2], ['corn', 2], ['pasture', 2], ['olives', 0.8], ['wood', 0.8], ['hedge', 1]], wood: 0.46, reach: 600 },
  { from: 580, to: 1040, size: [48, 46], crops: [['wood', 3.2], ['pasture', 3.4], ['corn', 1.4], ['vite', 0.5], ['olives', 0.3]], wood: 0.6, reach: 560 },
  { from: 1040, to: 1290, size: [40, 52], crops: [['vite', 2], ['corn', 2], ['pasture', 1.6], ['stooks', 1], ['olives', 0.6], ['wood', 0.9], ['hedge', 1.2]], wood: 0.48, reach: 600 },
  { from: 1290, to: 1470, size: [40, 52], crops: [['vite', 3], ['corn', 1.6], ['pasture', 1.3], ['stooks', 1], ['olives', 0.9], ['orchard', 0.4], ['hedge', 1]], wood: 0.42, reach: 620 },
  { from: 1470, to: 1550, size: [42, 56], crops: [['vite', 4.4], ['stooks', 1.1], ['corn', 1], ['olives', 1], ['orchard', 0.6], ['hedge', 0.5]], wood: 0.38, reach: 640 },
  { from: 1550, to: 1680, size: [42, 56], crops: [['vite', 4.4], ['stooks', 1.1], ['corn', 1], ['olives', 1], ['orchard', 0.6], ['hedge', 0.5]], wood: 0.38, reach: 640 },
  { from: 1680, to: 1750, size: [42, 56], crops: [['vite', 4.6], ['stooks', 1], ['corn', 0.9], ['olives', 1], ['orchard', 0.7], ['hedge', 0.5]], wood: 0.36, reach: 640 },
  // (maize, known since the 1500s, takes a small share of the corn land in the eighteenth century: polenta)
  { from: 1750, to: 1872, size: [42, 56], crops: [['vite', 4.6], ['stooks', 1], ['corn', 0.5], ['maize', 0.4], ['olives', 1], ['orchard', 0.7], ['hedge', 0.5]], wood: 0.36, reach: 640 },
  { from: 1872, to: 1932, size: [44, 58], crops: [['vite', 4.4], ['stooks', 1.1], ['corn', 0.5], ['maize', 0.5], ['olives', 0.9], ['orchard', 0.8], ['hedge', 0.4]], wood: 0.36, reach: 640 },
  { from: 1932, to: 1959, size: [44, 58], crops: [['vite', 4], ['stooks', 1.1], ['corn', 0.7], ['maize', 0.6], ['olives', 0.9], ['orchard', 0.9], ['poplars', 0.5]], wood: 0.38, reach: 640 },
  { from: 1959, to: 1978, size: [62, 70], crops: [['vite', 1.3], ['corn', 2], ['maize', 1.4], ['vines', 1], ['olives', 0.7], ['orchard', 0.9], ['poplars', 1]], wood: 0.42, reach: 615 },
  { from: 1978, to: 1999, size: [66, 74], crops: [['corn', 2], ['maize', 1.6], ['sunflowers', 0.9], ['vines', 1.5], ['olives', 0.8], ['orchard', 0.8], ['poplars', 1.1], ['glass', 0.4]], wood: 0.47, reach: 615 },
  { from: 1999, to: END, size: [66, 74], crops: [['corn', 1.8], ['maize', 1.2], ['sunflowers', 1], ['vines', 1.8], ['olives', 1], ['orchard', 0.7], ['poplars', 0.9], ['glass', 0.5], ['hedge', 0.4]], wood: 0.5, reach: 615 },
];
const GREEN = mix(P.leaf, P.olive, 0.25);

function countryside(L: Layers, c: Country, quarter: number): void {
  const [W, D] = c.size;
  const total = c.crops.reduce((a, q) => a + q[1], 0);
  const { from } = c;
  // (the four quarters change a couple of years after one another)
  const [first, last] = [from + (from < -700 ? 0 : quarter * 2), c.to + quarter * 2];
  const part = (x: number, z: number) => (x < 0 ? 0 : 1) + (z < 60 ? 0 : 2);
  const clear = (x: number, z: number, m: number) => {
    const e = field.at(x, z).e;
    return e > 7 && free(block(x, z, m, m, 0), first, last, 0.6, ['garden']) && !houses(x, z, 27);
  };
  const houses = (x: number, z: number, m: number) => beside(x, z, m, first + 1, BUILT) || beside(x, z, m, (first + last) >> 1, BUILT) || beside(x, z, m, last - 1, BUILT);
  const tree = (kind: LowTree, x: number, z: number, h: number, m = 2.4) => {
    // (an oak spreads wide, and is kept that much farther from roads and walls)
    if (clear(x, z, kind === 'oak' ? Math.max(m, h * 0.72) : m)) put(L, kind, x, z, h, hash(x, z, 5));
  };
  for (let gx = Math.ceil(-c.reach / W); gx * W < c.reach; gx++) for (let gz = Math.ceil((60 - c.reach) / D); gz * D < 60 + c.reach; gz++) {
    const [x, z] = [(gx + 0.5) * W, (gz + 0.5) * D];
    if (part(x, z) !== quarter || Math.hypot(x, z - 60) > c.reach) continue;
    if (Math.abs(x) < 150 && z > -130 && z < 85) continue;
    const h = ground(x, z);
    if (h > 26) continue;
    let t = hash(gx, gz, from) * total;
    let crop: Crop = 'corn';
    for (const [n, share] of c.crops) if ((t -= share) <= 0) {
      crop = n;
      break;
    }
    if (h > 5 && crop !== 'wood' && crop !== 'pasture') crop = hash(gx, gz, 9) < 0.66 ? 'olives' : from >= 1959 ? 'vines' : 'pasture';
    // (poplars like the wet ground by the river)
    if (from >= 1932 && crop !== 'wood' && h < 1 && field.at(x, z).e < 62 && field.at(x, z).e > 20 && hash(gx, gz, 4) < 0.45) crop = 'poplars';
    if (houses(x, z, 26)) continue;
    const row = (z1: number, step: number, kind: (k: number) => LowTree, high: (k: number) => number, vine: boolean) => {
      let last: P2 | null = null;
      for (let u = x - W / 2 + 2.5; u < x + W / 2 - 1; u += step) {
        const k = hash(u, z1, 2);
        if (k < 0.05 || !clear(u, z1, 3.4)) {
          last = null;
          continue;
        }
        const y = ground(u, z1);
        put(L, kind(k), u, z1, high(k), k);
        if (vine && last) {
          // the vine hung from tree to tree
          const y0 = ground(...last);
          const m: P2 = [(last[0] + u) / 2, z1];
          const T = L.of(GREEN);
          for (const s of [1, -1]) {
            const q = (X: number, Y: number, up: number): Vec3 => [X, Y + up, z1 + (up > 1.4 ? 0 : s * 0.3)];
            const quads: [Vec3, Vec3, Vec3, Vec3][] = [[q(last[0], y0, 1.35), q(m[0], (y + y0) / 2, 0.8), q(m[0], (y + y0) / 2, 1.5), q(last[0], y0, 2.2)], [q(m[0], (y + y0) / 2, 0.8), q(u, y, 1.35), q(u, y, 2.2), q(m[0], (y + y0) / 2, 1.5)]];
            for (const g of quads) if (s > 0) T.quad(g[0], g[1], g[2], g[3]);
            else T.quad(g[1], g[0], g[3], g[2]);
          }
        }
        last = [u, z1];
      }
    };
    const sheet = (color: number, high: number) => {
      // a standing crop, as a low thick mat with its edge showing
      const [a, d] = [W / 2 - 3, D / 2 - 3];
      if (!free(block(x, z, a * 2, d * 2, 0), first, last, 1, ['garden']) || [-1, -0.5, 0, 0.5, 1].some((u) => [-1, -0.5, 0, 0.5, 1].some((v) => field.at(x + u * a, z + v * d).e < 7 || houses(x + u * a, z + v * d, 27)))) return false;
      // (sown in three strips, each with its own shade)
      const n = 3;
      for (let i = 0; i < n; i++) {
        const c = tint(color, (hash(gx + i, gz, 15) - 0.5) * 0.07);
        const [T, S] = [L.of(c), L.of(tint(c, -0.07))];
        const [u0, u1] = [x - a + (2 * a * i) / n + 0.5, x - a + (2 * a * (i + 1)) / n - 0.5];
        for (let j = 0; j < n; j++) {
          const [v0, v1] = [z - d + (2 * d * j) / n, z - d + (2 * d * (j + 1)) / n];
          const p = (u: number, v: number, up: number): Vec3 => [u, ground(u, v) + up, v];
          T.quad(p(u0, v1, high), p(u1, v1, high), p(u1, v0, high), p(u0, v0, high));
          S.quad(p(u1, v1, -0.2), p(u1, v0, -0.2), p(u1, v0, high), p(u1, v1, high));
          S.quad(p(u0, v0, -0.2), p(u0, v1, -0.2), p(u0, v1, high), p(u0, v0, high));
          if (j === n - 1) S.quad(p(u0, v1, -0.2), p(u1, v1, -0.2), p(u1, v1, high), p(u0, v1, high));
          if (j === 0) S.quad(p(u1, v0, -0.2), p(u0, v0, -0.2), p(u0, v0, high), p(u1, v0, high));
        }
      }
      return true;
    };
    switch (crop) {
      case 'vite': {
        const silk = from >= 1550 ? 0.62 : from >= 1470 ? 0.95 : 1;
        const kind = (k: number): LowTree => (k > silk ? 'mulberry' : k > 0.3 ? 'elm' : 'fruit');
        for (const v of [-0.5, -0.17, 0.17]) row(z + v * D + 1, 7.2, kind, (k) => 3.6 + k * 1.4, true);
        break;
      }
      case 'corn':
        if (from >= 1959 || hash(gx, gz, 7) < 0.4) sheet(mix(P.crop, P.leaf, hash(gx, gz, 8) * 0.5), 0.55);
        break;
      case 'maize':
        sheet(mix(P.leaf, P.leafDark, 0.3 + hash(gx, gz, 8) * 0.3), 1.9);
        break;
      case 'sunflowers':
        sheet(mix(0xd8b03c, P.leaf, 0.42), 1.35);
        break;
      case 'stooks':
        for (let u = -W / 2 + 6; u < W / 2 - 3; u += 8) for (let v = -D / 2 + 6; v < D / 2 - 3; v += 9) {
          const [X, Z] = [x + u + hash(u, v) * 2, z + v];
          if (clear(X, Z, 1)) L.heap(mix(P.crop, P.thatch, 0.5), frame(X, ground(X, Z) - 0.1, Z), 0, 0, [[0.75, 0], [0.5, 0.9], [0.75, 1.4], [0, 1.7]], 5);
        }
        break;
      case 'vines':
        // close rows on posts and wires
        for (let v = -D / 2 + 3; v < D / 2 - 2; v += 3.4) {
          const seg = 18;
          for (let u = -W / 2 + 3; u + seg <= W / 2 - 2; u += seg) {
            const [X0, X1, Z] = [x + u, x + u + seg - 0.5, z + v];
            if (!clear(X0 + 2, Z, 3.5) || !clear(X1 - 2, Z, 3.5)) continue;
            const [y0, y1] = [ground(X0, Z), ground(X1, Z)];
            const T = L.of(hash(u, v) < 0.5 ? GREEN : mix(P.leaf, P.leafDark, 0.3));
            T.quad([X0, y0 + 0.5, Z + 0.3], [X1, y1 + 0.5, Z + 0.3], [X1, y1 + 1.75, Z + 0.12], [X0, y0 + 1.75, Z + 0.12]);
            T.quad([X1, y1 + 0.5, Z - 0.3], [X0, y0 + 0.5, Z - 0.3], [X0, y0 + 1.75, Z - 0.12], [X1, y1 + 1.75, Z - 0.12]);
            T.quad([X0, y0 + 1.75, Z + 0.12], [X1, y1 + 1.75, Z + 0.12], [X1, y1 + 1.75, Z - 0.12], [X0, y0 + 1.75, Z - 0.12]);
            L.of(P.oakSilver).quad([X0 - 0.3, y0, Z], [X0 - 0.15, y0, Z], [X0 - 0.15, y0 + 2, Z], [X0 - 0.3, y0 + 2, Z]);
            L.of(P.oakSilver).quad([X0 - 0.15, y0, Z], [X0 - 0.3, y0, Z], [X0 - 0.3, y0 + 2, Z], [X0 - 0.15, y0 + 2, Z]);
          }
        }
        break;
      case 'olives':
      case 'orchard': {
        const s = crop === 'olives' ? 9.4 : 7.4;
        for (let u = -W / 2 + 4; u < W / 2 - 2; u += s) for (let v = -D / 2 + 4; v < D / 2 - 2; v += s) {
          const k = hash(x + u, z + v, 6);
          if (k > 0.08) tree(crop === 'olives' ? 'olive' : 'fruit', x + u + k, z + v + (k * 7) % 1, crop === 'olives' ? 3.8 + k : 3.6 + k * 0.7);
        }
        break;
      }
      case 'poplars':
        for (let u = -W / 2 + 4; u < W / 2 - 2; u += 8) for (let v = -D / 2 + 4; v < D / 2 - 2; v += 8) tree('poplar', x + u, z + v, 11 + hash(gx, gz, 3) * 6, 1.6);
        break;
      case 'glass': {
        if (!free(block(x, z, 36, 30, 0), first, last, 2, ['garden']) || h > 1 || field.at(x, z).e < 30) break;
        for (let i = 0; i < 3; i++) {
          const f = frame(x, ground(x, z), z - 9 + i * 9);
          const T = L.of(0xdfe8e6);
          const n = 6;
          for (let j = 0; j < n; j++) {
            const [a0, a1] = [(j / n) * Math.PI, ((j + 1) / n) * Math.PI];
            T.quad(f(-16, Math.sin(a0) * 2.9, Math.cos(a0) * 3.6), f(16, Math.sin(a0) * 2.9, Math.cos(a0) * 3.6), f(16, Math.sin(a1) * 2.9, Math.cos(a1) * 3.6), f(-16, Math.sin(a1) * 2.9, Math.cos(a1) * 3.6));
            for (const s of [-16, 16]) T.tri(f(s, 0, 0), f(s, Math.sin(s > 0 ? a0 : a1) * 2.9, Math.cos(s > 0 ? a0 : a1) * 3.6), f(s, Math.sin(s > 0 ? a1 : a0) * 2.9, Math.cos(s > 0 ? a1 : a0) * 3.6));
          }
        }
        break;
      }
      case 'pasture': {
        const n = 3 + Math.floor(hash(gx, gz, 1) * 6);
        for (let i = 0; i < n; i++) {
          const [X, Z] = [x + (hash(gx, i, 11) - 0.5) * 20, z + (hash(gz, i, 12) - 0.5) * 18];
          if (clear(X, Z, 1)) goat(L, frame(X, ground(X, Z), Z, i * 1.9), i % 5 ? 0xe9e1cf : 0x6f5b48);
        }
        tree('oak', x + W * 0.36, z - D * 0.3, 8);
        tree('bush', x - W * 0.3, z + D * 0.3, 1.6);
        break;
      }
      case 'wood':
        for (let u = -W / 2 + 2; u < W / 2; u += 6.4) for (let v = -D / 2 + 2; v < D / 2; v += 6.4) {
          const k = hash(x + u, z + v, 13);
          if (k > 0.2) tree(k > 0.88 ? 'bush' : 'oak', x + u + k * 3, z + v + ((k * 13) % 1) * 3, k > 0.88 ? 2 + ((k * 31) % 1) : 6 + k * 3.6);
        }
        break;
      case 'hedge':
        break;
    }
    // a hedge or a line of trees along some field edges
    const e = hash(gx, gz, 21);
    if (crop === 'hedge' || e < 0.3) {
      const big: LowTree = from < 1932 ? 'elm' : 'poplar';
      for (let v = -D / 2; v < D / 2; v += 5.2) {
        const k = hash(x, z + v, 22);
        if (k > 0.55) tree(big, x - W / 2, z + v, big === 'poplar' ? 9 + k * 5 : 6 + k * 2, 3.6);
        else tree('bush', x - W / 2, z + v, 1.5 + k, 2);
      }
    }
  }
}

// ------------------------------------------------------------------ the woods on the hills

/** One crown of a wood: a skirt in shade and a lighter cap, both pulled out of round so that no two are alike. */
function crown(under: Bag, cap: Bag, x: number, y: number, z: number, r: number, h: number, n: number, k: number): void {
  const p = (i: number, s: number, up: number): Vec3 => {
    const a = ((i % n) / n + k) * Math.PI * 2;
    const q = r * s * (0.8 + 0.4 * ((k * 91 + (i % n) * 0.618) % 1));
    return [x + Math.cos(a) * q, y + up * h * (0.88 + 0.24 * ((k * 57 + (i % n) * 0.382) % 1)), z - Math.sin(a) * q];
  };
  const top: Vec3 = [x + r * 0.3 * Math.cos(k * 40), y + h, z + r * 0.3 * Math.sin(k * 40)];
  for (let i = 0; i < n; i++) {
    under.quad(p(i, 0.75, 0), p(i + 1, 0.75, 0), p(i + 1, 1, 0.6), p(i, 1, 0.6));
    cap.tri(p(i, 1, 0.6), p(i + 1, 1, 0.6), top);
  }
}
/** A wood seen from the valley: crowns only, of some fifteen triangles each, in looser clumps with distance. */
function woods(L: Layers, share: number, half: 0 | 1): void {
  const [dark, mid, light] = [mix(P.leafDark, P.olive, 0.25), mix(P.leafDark, P.leaf, 0.35), mix(P.leaf, P.olive, 0.4)];
  for (let ring = 0; ring < 3; ring++) {
    const [r0, r1, step] = [[0, 520, 11.5], [520, 900, 21], [900, 1350, 40]][ring];
    for (let x = -r1; x < r1; x += step) for (let z = -r1; z < r1; z += step) {
      const k = hash(x, z, 31);
      const [X, Z] = [x + k * step, z + ((k * 17) % 1) * step];
      const d = Math.hypot(X, Z - 20);
      if (d < r0 || d >= r1 || (X < 0 ? 0 : 1) !== half) continue;
      const h = ground(X, Z);
      if (h < 9) continue;
      // (woods keep to the upper slopes, and lie in patches)
      const n = valueNoise(X * 0.0085 + 11, Z * 0.0085 - 7);
      const near = [ROCCA, CONVENT, SPUR].some((q) => Math.hypot(X - q.x, Z - q.z) < q.r * 0.98);
      if (near || n > share + Math.min(0.28, (h - 9) / 110)) continue;
      if (!free(block(X, Z, 3, 3, 0), -700, END, 2)) continue;
      if (ring === 0 && k > 0.9) {
        put(L, k > 0.95 ? 'cypress' : 'umbrella', X, Z, 11 + k * 3, k);
        continue;
      }
      for (let i = 0; i < [1, k > 0.5 ? 2 : 1, 2][ring]; i++) {
        const q = (k * 37 + i * 0.618) % 1;
        const [u, v] = [X + (i ? Math.cos(i * 2.2 + k * 6) * step * 0.42 : 0), Z + (i ? Math.sin(i * 2.2 + k * 6) * step * 0.42 : 0)];
        const r = (ring === 0 ? 4.7 : ring === 1 ? 7.4 : 12) * (0.72 + q * 0.5) * (i ? 0.85 : 1);
        const tone = q < 0.35 ? dark : q < 0.75 ? mid : light;
        crown(L.of(tint(tone, -0.035)), L.of(tint(tone, 0.02)), u, ground(u, v) - 0.7, v, r, r * (1.25 + q * 0.5) * (ring === 2 ? 0.7 : 1), ring === 2 ? 4 : 5, q);
      }
    }
  }
}

// ------------------------------------------------------------------ buildings on the hills

function convent(b: Builder, L: Layers, year: number): void {
  const [x, z] = [CONVENT.x, CONVENT.z];
  const f = frame(x, ground(x, z), z, 0.28);
  const stone = mix(P.pietraForte, P.rubble, 0.35);
  const wall = year < 1700 ? stone : mix(P.intonacoCream, P.pietraForte, 0.25);
  // the friars' church, its bell wall or tower, and two ranges round a cloister
  box(L, f, -13, -5, -13, 11, 9, stone, COPPI, { rows: 1, cols: 1, rise: 2.4 });
  L.heap(P.windowDark, frame(...f(-9, 0, 11.05), 0.28), 0, 0, [[0.05, 6.2], [0.9, 6.9], [0.05, 7.6]], 8, 0.1);
  box(L, f, -3.5, 12, -13, -7, 6.4, wall, COPPI, { cols: 6 });
  box(L, f, 7, 13, -6.5, 8, 6.4, wall, COPPI, { cols: 2 });
  box(L, f, -4.6, 6.6, 4.5, 8, 3.6, wall, COPPI, { rows: 1, cols: 4, rise: 1 });
  for (let i = 0; i < 5; i++) for (const s of [0, 1]) {
    const [u, v] = s ? [6.2, -5.4 + i * 2.2] : [-3.4 + i * 2.2, -6.2];
    L.heap(P.travertine, f, u, v, [[0.16, 0], [0.14, 2.4]], 5);
  }
  L.of(COPPI).quad(f(-4.4, 2.5, -5.4), f(6.6, 2.5, -5.4), f(6.6, 3.3, -7), f(-4.4, 3.3, -7));
  L.of(mix(P.grass, P.meadow, 0.4)).quad(f(-4, 0.08, 4), f(5.6, 0.08, 4), f(5.6, 0.08, -5), f(-4, 0.08, -5));
  L.heap(P.travertine, f, 0.8, -0.6, [[0.8, 0], [0.8, 0.8]], 8);
  const t = year < 1320 ? 13 : 19;
  L.box(stone, f, -4.9, -1.6, -1, t, -12.6, -9.3);
  for (const s of [1, -1]) L.of(P.windowDark).quad(f(-3.25 - 0.55 * s, t - 3, s > 0 ? -9.26 : -12.64), f(-3.25 + 0.55 * s, t - 3, s > 0 ? -9.26 : -12.64), f(-3.25 + 0.55 * s, t - 1, s > 0 ? -9.26 : -12.64), f(-3.25 - 0.55 * s, t - 1, s > 0 ? -9.26 : -12.64));
  for (let i = 0; i < 4; i++) {
    const c: Vec3[] = [f(-5.1, t, -9.1), f(-1.4, t, -9.1), f(-1.4, t, -12.8), f(-5.1, t, -12.8)];
    L.of(COPPI).tri(c[i], c[(i + 1) % 4], f(-3.25, t + 2.2, -10.95));
  }
  for (const [u, v, w, d] of [[-9, -1, 8, 24], [4.2, -10, 15.5, 6], [10, 0.7, 6, 14.5], [1, 6.2, 11.2, 3.5]]) b.collider(w, d, { at: f(u, 0, v), rotY: 0.28 });
  // the friars' orchard before the door
  for (let u = -14; u <= 18; u += 8) for (const v of [17, 24, 31, 38]) {
    const p = f(u, 0, v + Math.sin(u) * 1.2);
    if (free(block(p[0], p[2], 2, 2, 0), year, year + 30, 1, ['thing'])) put(L, 'olive', p[0], p[2], 3.8 + ((u + v) % 3) * 0.3, (u + 20) / 50);
  }
  for (const [i, [u, v]] of ([[-16, 13], [-16, 6], [-16, -1], [-2, 13], [4, 12], [16, 10], [16, 3], [16, -5]] as P2[]).entries()) {
    const p = f(u, 0, v);
    put(L, 'cypress', p[0], p[2], 9 + ((i * 7) % 5), i / 9);
  }
}
/** The villa on its spur: a broad plain house with a belvedere, over a terrace with clipped hedges and lemon pots. */
function villa(b: Builder, L: Layers, year: number): void {
  const [x, z] = [SPUR.x, SPUR.z];
  const f = frame(x, ground(x, z), z, -0.18);
  const wall = year < 1760 ? mix(P.intonacoCream, P.plaster, 0.4) : mix(P.intonacoOchre, P.intonacoCream, 0.45);
  box(L, f, -14, 14, -10, 2, 9.4, wall, COPPI, { rows: 3, cols: 7, shutters: year > 1760 ? P.shutterGreen : undefined });
  box(L, f, -4, 4, -8, 0, 13, wall, COPPI, { base: 9.6, rows: 1, cols: 3, rise: 1.3 });
  box(L, f, -24, -15, -9, -3, 4.6, tint(wall, -0.03), COPPI, { rows: 1, cols: 3, arches: 3 });
  L.box(P.travertine, f, -3, 3, -0.6, 0.35, 2, 4);
  b.collider(28, 12, { at: f(0, 0, -4), rotY: -0.18 });
  b.collider(9, 6, { at: f(-19.5, 0, -6), rotY: -0.18 });
  L.of(P.gravel).quad(f(-15, 0.08, 20), f(15, 0.08, 20), f(15, 0.08, 4), f(-15, 0.08, 4));
  const box1 = mix(P.leafDark, P.leaf, 0.15);
  for (const u of [-9, 9]) for (const v of [8, 15.5]) {
    for (const [a0, a1, c0, c1] of [[-4, 4, -2.6, -2.1], [-4, 4, 2.1, 2.6], [-4, -3.5, -2.1, 2.1], [3.5, 4, -2.1, 2.1]]) L.box(box1, f, u + a0, u + a1, 0, 0.6, v + c0, v + c1);
    L.heap(box1, f, u, v, [[0.7, 0], [0.7, 0.7], [0, 1.5]], 7);
  }
  L.heap(P.travertine, f, 0, 12, [[2.2, 0], [2.2, 0.5], [0.3, 0.5], [0.3, 1.6], [0.9, 1.7], [0, 1.8]], 10);
  for (let i = -3; i <= 3; i++) if (i) {
    L.heap(P.terracotta, f, i * 4.4, 19.4, [[0.3, 0], [0.5, 0.7]], 6);
    L.heap(mix(P.leaf, P.leafDark, 0.3), f, i * 4.4, 19.4, [[0.3, 0.7], [0.8, 1.5], [0, 2.2]], 6);
  }
  const s = mix(P.rubble, P.pietraForte, 0.5);
  L.box(s, f, -16, -1.5, -2.5, 0.8, 20.6, 21.1);
  L.box(s, f, 1.5, 16, -2.5, 0.8, 20.6, 21.1);
  for (const [u, v, k] of [[-18, 4, 0], [18, 4, 1], [-18, 12, 2], [18, 12, 3], [-18, 20, 4], [18, 20, 5]]) {
    const p = f(u, 0, v);
    put(L, 'cypress', p[0], p[2], 11 + (k % 3), k / 7);
  }
  for (const [u, v] of [[20, -8], [-4, -16], [8, -17], [-15, -17]]) {
    const p = f(u, 0, v);
    put(L, 'umbrella', p[0], p[2], year < 1700 ? 8 : 13, u / 31 + 0.7);
  }
}

// ------------------------------------------------------------------ tombs along the consular road

/** The Romans bury their dead outside the gates, along the roads (the Twelve Tables forbid it within the city). */
const TOMBS: [number, number, number, number][] = [];
{
  const north = roads.find((r) => r.id === 'cardo-gate')!.pts as P2[];
  const east = roads.find((r) => r.id === 'decumanus-east-road')!.pts as P2[];
  const west = roads.find((r) => r.id === 'decumanus-west-road')!.pts as P2[];
  for (const pts of [north, east.slice(0, 3), west.slice(0, 3)]) for (let i = 0; i + 1 < pts.length; i++) {
    const [a, c] = [pts[i], pts[i + 1]];
    const l = Math.hypot(c[0] - a[0], c[1] - a[1]);
    const u: P2 = [(c[0] - a[0]) / l, (c[1] - a[1]) / l];
    for (let d = 20; d < l; d += 13) for (const s of [1, -1]) {
      const k = hash(a[0] + d, s, 41);
      const off = 9.5 + k * 2;
      const [x, z] = [a[0] + u[0] * d - u[1] * s * off, a[1] + u[1] * d + u[0] * s * off];
      const face = Math.atan2(u[1] * s, -u[0] * s);
      if (k > 0.25 && free(block(x, z, 5, 5, face), -60, 620, 0.4)) TOMBS.push([x, z, face, (k * 7) % 1]);
    }
  }
}
function tombs(b: Builder, L: Layers, ruined: boolean): void {
  for (const [x, z, face, k] of TOMBS) {
    if (ruined && (k * 5) % 1 < 0.55) continue;
    const f = frame(x, ground(x, z), z, face);
    const c = [P.travertine, P.cotto, mix(P.tufa, P.travertine, 0.4), P.marble][Math.floor(k * 4)];
    const cut = ruined ? 0.55 : 1;
    b.collider(3.6, 3.6, { at: [x, ground(x, z), z], rotY: face });
    if (k < 0.26) {
      L.heap(c, f, 0, 0, [[1.9, 0], [1.9, 2.4 * cut], [ruined ? 1.2 : 1.9, 2.5 * cut]], 10);
      if (!ruined) L.heap(mix(P.grass, P.leafDark, 0.3), f, 0, 0, [[1.8, 2.4], [0, 3.6]], 10);
    } else if (k < 0.56) {
      L.box(c, f, -1.7, 1.7, -0.3, 3.1 * cut, -1.7, 1.7);
      if (!ruined) {
        L.of(P.coppi).quad(f(-2, 3.1, 2), f(2, 3.1, 2), f(2, 4.1, 0), f(-2, 4.1, 0));
        L.of(P.coppi).quad(f(2, 3.1, -2), f(-2, 3.1, -2), f(-2, 4.1, 0), f(2, 4.1, 0));
        for (const s of [1, -1]) L.of(c).tri(f(s * 1.7, 3.1, s * 1.7), f(s * 1.7, 3.1, -s * 1.7), f(s * 1.7, 3.95, 0));
        L.of(P.oakDark).quad(f(-0.5, 0, 1.73), f(0.5, 0, 1.73), f(0.5, 1.9, 1.73), f(-0.5, 1.9, 1.73));
      }
    } else if (k < 0.8) {
      L.box(c, f, -1.3, 1.3, -0.3, 1.4, -1, 1);
      L.box(tint(c, 0.04), f, -0.95, 0.95, 1.4, 3.3 * cut, -0.7, 0.7);
      if (!ruined) L.box(tint(c, 0.02), f, -1.15, 1.15, 3.3, 3.55, -0.9, 0.9);
    } else L.box(P.marble, f, -0.5, 0.5, -0.3, 1.7 * cut, -0.15, 0.15);
  }
}

/** The mouths of the motorway's tunnel, in a wall of concrete against the hill. */
function portal(b: Builder, L: Layers): void {
  const y = PORTAL.y;
  const f = frame(PORTAL.x, y, PORTAL.z + 1, -0.12);
  const c = P.concrete;
  L.box(c, f, -19, 19, -3, 10.5, -3, 0);
  L.box(tint(c, 0.04), f, -19.5, 19.5, 10.5, 11.1, -3.4, 0.5);
  for (const u of [-7.2, 7.2]) {
    const T = L.of(0x17181a);
    const n = 10;
    for (let i = 0; i < n; i++) {
      const p = (q: number): Vec3 => f(u + Math.cos((q / n) * Math.PI) * 5.7, 1.6 + Math.sin((q / n) * Math.PI) * 5.6, 0.06);
      T.tri(f(u, 1.6, 0.06), p(i), p(i + 1));
      const q = (k: number, e: number): Vec3 => f(u + Math.cos((k / n) * Math.PI) * e, 1.6 + Math.sin((k / n) * Math.PI) * e, 0.5);
      L.of(P.concreteWhite).quad(q(i, 5.75), q(i, 6.35), q(i + 1, 6.35), q(i + 1, 5.75));
    }
    T.quad(f(u - 5.7, -0.5, 0.06), f(u + 5.7, -0.5, 0.06), f(u + 5.7, 1.6, 0.06), f(u - 5.7, 1.6, 0.06));
  }
  for (const s of [1, -1]) L.box(tint(c, -0.04), f, s > 0 ? 18 : -19, s > 0 ? 19 : -18, -3, 6, 0, 12);
  b.collider(38, 3, { at: f(0, 0, -1.5), rotY: -0.12 });
}

// ------------------------------------------------------------------ rows of trees along the roads

interface Row {
  road: string;
  kind: LowTree;
  off: number;
  gap: number;
  from: number;
  to?: number;
  h: number;
  /** Its size when it is first planted, as a part of its full size. */
  young?: number;
  sides?: (1 | -1)[];
  start?: number;
}
/**
 * The cypresses up to the villas; the plane trees and limes of the walks that take the place of the walls (1880s) and
 * of the avenue to the station; the poplars planted along the country roads in Napoleon's time, most of them felled for
 * the motor car in the 1960s; the umbrella pines of the Fascist years and after.
 */
const ROWS: Row[] = [
  { road: 'cardo-north', kind: 'cypress', off: 6.6, gap: 9.5, from: 1560, h: 12 },
  { road: 'cardo-gate', kind: 'cypress', off: 6.6, gap: 9.5, from: 1560, to: 1880, h: 12, start: 30 },
  { road: 'hill-path', kind: 'cypress', off: 3.2, gap: 11, from: 1500, to: 1905, h: 10 },
  { road: 'convent-road', kind: 'cypress', off: 4.8, gap: 9, from: 1500, h: 11 },
  { road: 'boulevard-north', kind: 'plane', off: 6.9, gap: 10, from: 1882, h: 13 },
  { road: 'boulevard-ring', kind: 'plane', off: 6.9, gap: 10, from: 1882, h: 13 },
  { road: 'boulevard-east', kind: 'plane', off: 6.9, gap: 10, from: 1882, h: 13 },
  { road: 'viale-delle-mura', kind: 'plane', off: 5.3, gap: 9, from: 1885, h: 13 },
  { road: 'viale', kind: 'lime', off: 6.6, gap: 10, from: 1868, h: 9 },
  { road: 'via-roma', kind: 'lime', off: 6.6, gap: 9, from: 1868, h: 8 },
  { road: 'viale-east', kind: 'lime', off: 6.6, gap: 10, from: 1890, h: 9 },
  { road: 'lungofiume-south', kind: 'plane', off: 2.6, gap: 10, from: 1893, h: 11, sides: [1] },
  { road: 'lungofiume', kind: 'plane', off: 5, gap: 10, from: 1890, h: 11, sides: [-1] },
  { road: 'viale-dei-villini', kind: 'lime', off: 5.2, gap: 11, from: 1907, h: 8 },
  { road: 'via-della-borgata', kind: 'umbrella', off: 5.2, gap: 14, from: 1930, h: 12 },
  { road: 'viale-west', kind: 'umbrella', off: 6.8, gap: 13, from: 1930, h: 12 },
  { road: 'viale-europa', kind: 'umbrella', off: 6.8, gap: 12, from: 1958, h: 12 },
  { road: 'via-dei-tigli', kind: 'lime', off: 5.2, gap: 11, from: 1967, h: 8 },
  { road: 'via-dei-campi', kind: 'lime', off: 5.2, gap: 12, from: 1978, h: 7 },
  { road: 'via-dei-tigli-est', kind: 'lime', off: 6.6, gap: 12, from: 1974, h: 7 },
  { road: 'via-dei-ciliegi', kind: 'fruit', off: 5.1, gap: 9, from: 1987, h: 5 },
  { road: 'via-dell-artigianato', kind: 'poplar', off: 7, gap: 11, from: 1976, h: 12 },
  { road: 'decumanus-west-road', kind: 'poplar', off: 7, gap: 10, from: 1810, to: 1966, h: 15, start: 40 },
  { road: 'decumanus-east-road', kind: 'poplar', off: 7, gap: 10, from: 1810, to: 1966, h: 15, start: 40 },
  { road: 'new-south-road-2', kind: 'poplar', off: 7, gap: 10, from: 1868, to: 1964, h: 14 },
  { road: 'decumanus-west-road', kind: 'umbrella', off: 7.5, gap: 16, from: 1968, h: 11, start: 110 },
  { road: 'decumanus-east-road', kind: 'umbrella', off: 7.5, gap: 16, from: 1969, h: 11, start: 30 },
];
/** Each row's trees are drawn young, and again full grown some decades on. */
const rowProps: SiteProp[] = ROWS.flatMap((w, n): SiteProp[] => {
  const road = roads.find((r) => r.id === w.road)!;
  const to = Math.min(w.to ?? END, road.until ?? END);
  const from = Math.max(w.from, road.since ?? -900);
  const spots: [number, number, number, number, number][] = [];
  const pts = road.pts as P2[];
  let s = w.start ?? 6;
  let long = 0;
  for (let i = 0; i + 1 < pts.length; i++) {
    const [a, c] = [pts[i], pts[i + 1]];
    const l = Math.hypot(c[0] - a[0], c[1] - a[1]);
    const u: P2 = [(c[0] - a[0]) / l, (c[1] - a[1]) / l];
    for (; s < long + l; s += w.gap) for (const q of w.sides ?? ([1, -1] as const)) {
      const d = s - long;
      const [x, z] = [a[0] + u[0] * d - u[1] * q * w.off, a[1] + u[1] * d + u[0] * q * w.off];
      if (field.at(x, z).e < 3) continue;
      for (const [p, e] of post(x, z, w.road, from, to, w.kind === 'plane' ? 1.6 : 1.2)) if (e - p > 12) spots.push([x, z, p, e, hash(x, z, 51)]);
    }
    long += l;
  }
  for (const [x, z, p, e] of spots) reserve(block(x, z, 1.4, 1.4, 0), p, e, 'thing');
  // (a tree may go before the rest, where something is built: those are drawn in props of their own)
  const marks = [...new Set(spots.flatMap((q) => [q[2], q[3]]))].concat(to - from > 60 ? [from + 32] : []).sort((a, c) => a - c).filter((v, i, all) => !i || v !== all[i - 1]);
  const out: SiteProp[] = [];
  for (let i = 0; i + 1 < marks.length; i++) {
    const list = spots.filter((q) => q[2] <= marks[i] && q[3] >= marks[i + 1]);
    if (!list.length) continue;
    const size = Math.min(1, 0.45 + (marks[i] - from) / 55);
    out.push({ id: `row-${n}-${i}`, since: marks[i], until: marks[i + 1] >= END ? undefined : marks[i + 1], build: (b) => {
      const L = new Layers();
      for (const [x, z, , , k] of list) put(L, w.kind, x, z, w.h * size * (0.85 + k * 0.3), k);
      L.add(b);
    } });
  }
  return out;
});

// ------------------------------------------------------------------ the public garden

/** The public garden of the new quarter, between the river and the avenue: gravel walks, a bandstand, palms and cedars. */
const PARK = { x0: 166, x1: 288, z0: 104, z1: 128 };
function garden(b: Builder, L: Layers, year: number): void {
  const lawn = L.of(mix(P.grass, P.meadow, 0.35));
  const walk = L.of(P.gravel);
  const clear = (x: number, z: number, m: number) => free(block(x, z, m, m, 0), year, year + 20, 0.3, ['garden']) && field.at(x, z).e > 3.5;
  for (let x = PARK.x0; x < PARK.x1; x += 4) for (let z = PARK.z0 - 8; z < PARK.z1; z += 4) if (clear(x + 2, z + 2, 4)) {
    const c = z + 2;
    const path = Math.abs(c - 115 - 3 * Math.sin(x / 15)) < 2.1 || Math.hypot(x + 2 - 226, c - 114) < 9;
    (path ? walk : lawn).quad([x, 0.06, z + 4], [x + 4, 0.06, z + 4], [x + 4, 0.06, z], [x, 0.06, z]);
  }
  for (let x = PARK.x0 + 3; x < PARK.x1; x += 8.5) for (let z = PARK.z0 - 6; z < PARK.z1; z += 7) {
    const k = hash(x, z, 61);
    const [X, Z] = [x + k * 3, z + ((k * 11) % 1) * 3];
    if (k < 0.3 || Math.hypot(X - 226, Z - 114) < 10 || Math.abs(Z - 115 - 3 * Math.sin(X / 15)) < 2.6 || !clear(X, Z, 2)) continue;
    const grown = Math.min(1, 0.5 + (year - 1888) / 70);
    put(L, k < 0.55 ? 'plane' : k < 0.72 ? 'umbrella' : k < 0.86 ? 'lime' : 'pine', X, Z, (10 + k * 4) * grown, k);
  }
  const f = frame(226, 0, 114);
  if (clear(226, 114, 7)) {
    L.heap(P.travertine, f, 0, 0, [[3.4, 0], [3.4, 0.8], [0, 0.8]], 8);
    for (let i = 0; i < 8; i++) L.heap(0x3f5c4a, f, Math.cos((i / 8) * 6.283 + 0.39) * 3, Math.sin((i / 8) * 6.283 + 0.39) * 3, [[0.09, 0.8], [0.07, 3.8]], 4);
    L.heap(0x5f7d72, f, 0, 0, [[3.7, 3.7], [1.4, 4.9], [0, 5.6]], 8);
    b.collider(6, 6, { at: [226, 0, 114] });
  }
  for (const x of [184, 200, 212, 240, 256, 270]) {
    const z = 115 + 3 * Math.sin(x / 15) + 3;
    if (clear(x, z, 1)) L.box(P.oak, frame(x, 0, z), -0.9, 0.9, 0.35, 0.45, -0.22, 0.22);
  }
}
reserve(block((PARK.x0 + PARK.x1) / 2, (PARK.z0 + PARK.z1) / 2 - 3, PARK.x1 - PARK.x0, PARK.z1 - PARK.z0 + 6, 0), 1888, END, 'garden');

// ------------------------------------------------------------------ the props

const plain = (id: string, since: number, until: number | undefined, draw: (L: Layers, b: Builder) => void, solid = false): SiteProp => ({
  id, since, until, solid,
  build(b) {
    const L = new Layers();
    draw(L, b);
    L.add(b);
  },
});
/** The woods are drawn anew only when they shrink or grow for good. */
const WOODS: [number, number][] = [[-760, 0.64], [-120, 0.46], [620, 0.6], [1150, 0.46], [1540, 0.36], [1965, 0.44]];
export const sceneryProps: SiteProp[] = [
  ...WOODS.flatMap(([since, share], i): SiteProp[] => ([0, 1] as const).map((h) => plain(`woods-${i + 1}-${h ? 'east' : 'west'}`, since + h * 9, WOODS[i + 1] ? WOODS[i + 1][0] + h * 9 : undefined, (L) => woods(L, share, h)))),
  ...COUNTRY.flatMap((c): SiteProp[] => [0, 1, 2, 3].map((q) => plain(`country-${c.from}-${q + 1}`, c.from + (c.from < -700 ? 0 : q * 2), c.to >= END ? undefined : c.to + q * 2, (L) => countryside(L, c, q)))),
  plain('terraces-1', 1130, 1470, (L) => terraces(L, 1130)),
  plain('terraces-2', 1470, 1905, (L) => terraces(L, 1470)),
  plain('terraces-3', 1905, undefined, (L) => terraces(L, 1906)),
  // the friars come in the 1230s and settle outside the walls, as Franciscans do at first
  plain('convent-1', 1238, 1320, (L, b) => convent(b, L, 1238), true),
  plain('convent-2', 1320, 1735, (L, b) => convent(b, L, 1320), true),
  plain('convent-3', 1735, undefined, (L, b) => convent(b, L, 1735), true),
  plain('villa-1', 1565, 1765, (L, b) => villa(b, L, 1565), true),
  plain('villa-2', 1765, undefined, (L, b) => villa(b, L, 1765), true),
  plain('tombs', -55, 480, (L, b) => tombs(b, L, false), true),
  plain('tombs-ruined', 480, 1010, (L, b) => tombs(b, L, true), true),
  plain('tunnel-portal', 1962, undefined, (L, b) => portal(b, L), true),
  ...VILLAS.map((q, i): SiteProp => plain(`villa-rustica-${i + 1}`, -110 + i * 17, 420 + i * 13, (L, b) => farm(b, L, q.x, q.z, q.turn, q.k, 'villa'), true)),
  ...FARMS.flatMap((q, i): SiteProp[] => {
    const end = q.years[0][1];
    const first = 1445 + ((i * 37) % 230);
    // one farm in three falls empty for good; the rest are mended for townspeople and guests
    const marks: [number, Parameters<typeof farm>[6]][] = [[first, 'old'], [first + 140, 'worked'], [1957 + (i % 7), 'empty'], ...(i % 3 ? ([[1984 + ((i * 5) % 21), 'mended']] as [number, 'mended'][]) : [])];
    return marks.filter(([y]) => y < end).map(([y, age], j, all) => plain(`farm-${i + 1}-${age}`, y, Math.min(end, all[j + 1]?.[0] ?? END) >= END ? undefined : Math.min(end, all[j + 1]?.[0] ?? END), (L, b) => farm(b, L, q.x, q.z, q.turn, q.k, age), true));
  }),
  ...rowProps,
  plain('public-garden-1', 1888, 1926, (L, b) => garden(b, L, 1890)),
  plain('public-garden-2', 1926, 1964, (L, b) => garden(b, L, 1927)),
  plain('public-garden-3', 1964, undefined, (L, b) => garden(b, L, 1968)),
];
export const counts = { farms: FARMS.length, villas: VILLAS.length, tombs: TOMBS.length };
