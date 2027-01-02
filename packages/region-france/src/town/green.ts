import { P, carPark, mix, type Builder, type SiteProp } from '@ah/kit';
import { homes } from './fabric';
import { CASTRUM_BOX } from './plan';
import { level, type Spread } from './places';
import { CITE_JARDIN } from './roads';
import { block } from './sizes';
import { Layers, lowCar, PAINT, rng } from './small';
import { free, hits, take } from './taken';
import { tree } from './trees';
import { yard, type Yard } from './yards';

/*
 * The ground left over within the blocks, which every age used in its own way: closes, orchards and kitchen gardens until
 * the nineteenth century, workshops round paved yards after it, lawns, garages and car parks from the 1950s.
 */
const END = Infinity;

// (the green of the garden suburb stays open)
take(block(CITE_JARDIN.x, CITE_JARDIN.z, CITE_JARDIN.rx * 1.5, CITE_JARDIN.rz * 1.5, 0), CITE_JARDIN.since, END, 'garden');

type Use = 'strips' | 'orchard' | 'close' | 'court' | 'garages' | 'parking' | 'lawn' | 'grove';
/** The ages of the ground behind the houses: the borders come at other years in every quarter. */
const AGES: { from: number; to: number; uses: [Use, number][]; strip: Yard['use'] }[] = [
  { from: -40, to: 268, uses: [['strips', 3], ['orchard', 2], ['close', 1]], strip: 'early' },
  { from: 560, to: 1120, uses: [['strips', 2], ['orchard', 2], ['close', 3]], strip: 'early' },
  { from: 1120, to: 1410, uses: [['strips', 4], ['orchard', 2], ['close', 2]], strip: 'kitchen' },
  { from: 1410, to: 1700, uses: [['strips', 4], ['orchard', 3], ['close', 1]], strip: 'kitchen' },
  { from: 1700, to: 1856, uses: [['strips', 4], ['orchard', 2], ['grove', 1]], strip: 'kitchen' },
  { from: 1856, to: 1948, uses: [['court', 4], ['strips', 3], ['orchard', 1]], strip: 'kitchen' },
  { from: 1948, to: END, uses: [['parking', 2], ['garages', 2], ['lawn', 4], ['strips', 2]], strip: 'lawn' },
];
const SIZES: [number, number][] = [[24, 20], [17, 15], [12, 11], [8, 8]];
const C = CASTRUM_BOX;
interface Patch {
  s: Spread;
  use: Use;
  strip: Yard['use'];
  seed: number;
}
const groups = new Map<string, { since: number; until: number; list: Patch[] }>();
AGES.forEach((age, n) => {
  // (ground is used where someone lives: within a stone's throw of a house of that age)
  const lived = new Set<number>();
  const mid = Math.min(2000, (age.from + Math.min(age.to, 2025)) / 2);
  for (const h of homes) if (h.since <= mid + 20 && h.until > mid - 20) for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) lived.add((Math.round(h.x / 14) + i + 100) * 1000 + Math.round(h.z / 14) + j + 100);
  const cite = n === 1;
  for (const [w, d] of SIZES)
    for (let x = -208; x <= 340; x += w > 15 ? 6 : 4)
      for (let z = -330; z <= 440; z += w > 15 ? 6 : 4) {
        if (!lived.has((Math.round(x / 14) + 100) * 1000 + Math.round(z / 14) + 100)) continue;
        if (cite && (x < C.west + 4 || x > C.east - 4 || z < C.north + 4 || z > C.south - 4)) continue;
        // six quarters, each with its own years
        const quarter = (Math.floor((x + 300) / 90) * 3 + Math.floor((z + 400) / 90) * 5) % 8;
        const shift = quarter * (age.from > 1840 ? 4 : 7);
        const from = age.from + shift;
        const to = age.to === END ? END : age.to + quarter * (age.to > 1840 ? 4 : 7);
        if (hits(block(x, z, 2, 2, 0), from, to, 1)) continue;
        const b = block(x, z, w, d, 0);
        if (!free(b, from, to, 0.5, 2.5) || level(b) > 1 + w * 0.09) continue;
        const r = rng(x * 31 + z * 7 + n * 1013 + 50000);
        let k = r() * age.uses.reduce((t, u) => t + u[1], 0);
        let use = age.uses.find((u) => (k -= u[1]) < 0)![0];
        if (use === 'parking' && w < 17) use = 'garages';
        if ((use === 'court' || use === 'garages') && w > 20) use = use === 'court' ? 'strips' : 'parking';
        take(b, from, to, 'garden');
        const key = `${n}-${quarter}`;
        if (!groups.has(key)) groups.set(key, { since: from, until: to, list: [] });
        groups.get(key)!.list.push({ s: { ...b, rotY: 0 }, use, strip: age.strip, seed: Math.floor(r() * 1e6) });
      }
});

/** A frame that lies on the slope of its ground. */
const lying = (x: number, z: number, w: number, d: number, g: (x: number, z: number) => number) => {
  const sx = (g(x + w / 2, z) - g(x - w / 2, z)) / w;
  const sz = (g(x, z + d / 2) - g(x, z - d / 2)) / d;
  const y0 = g(x, z);
  return (u: number, y: number, v: number): [number, number, number] => [x + u, y0 + y + sx * u + sz * v, z + v];
};
function fill(b: Builder, L: Layers, p: Patch, g: (x: number, z: number) => number): void {
  const r = rng(p.seed);
  const [w, d] = [p.s.w * 2, p.s.d * 2];
  const f = lying(p.s.x, p.s.z, w, d, g);
  const [a, c] = [w / 2, d / 2];
  const rail = (color: number, h: number) => {
    for (const s of [-1, 1]) {
      L.box(color, f, -a, a, -0.4, h, s * c - 0.07, s * c + 0.07);
      L.box(color, f, s * a - 0.07, s * a + 0.07, -0.4, h, -c, s > 0 ? c - 3 : c);
    }
  };
  switch (p.use) {
    case 'strips': {
      const n = Math.max(1, Math.round(w / 7));
      for (let i = 0; i < n; i++) yard(L, { f: (u, y, v) => f(u - a + (w * (i + 0.5)) / n, y, v + c), w: w / n - 0.1, d, use: p.strip, seed: p.seed + i });
      break;
    }
    case 'orchard': {
      const gap = 5;
      rail(p.strip === 'early' ? P.oakSilver : mix(P.craie, P.gravel, 0.35), p.strip === 'early' ? 0.9 : 1.5);
      for (let x = -a + gap / 2; x < a; x += gap) for (let z = -c + gap / 2; z < c; z += gap) if (r() > 0.1) tree(L, f, x + r() * 0.6, z + r() * 0.6, 3.6 + r() * 1.4, 'fruit', r());
      break;
    }
    case 'grove': {
      // the garden of a town house: lawns, clipped edges, a few big trees
      rail(P.craie, 2);
      L.box(mix(P.grass, P.leaf, 0.3), f, -a + 1.4, a - 1.4, -0.3, 0.06, -c + 1.4, c - 1.4);
      for (const s of [-1, 1]) L.box(mix(P.leaf, P.leafDark, 0.6), f, -a + 1.2, a - 1.2, 0, 0.5, s * (c - 1.4) - 0.2, s * (c - 1.4) + 0.2);
      for (const [x, z] of [[-a * 0.55, -c * 0.5], [a * 0.5, -c * 0.45], [-a * 0.4, c * 0.5], [a * 0.6, c * 0.4]]) if (r() > 0.2) tree(L, f, x, z, 7 + r() * 4, 'lime', r());
      break;
    }
    case 'close': {
      rail(P.oakSilver, 1);
      const beast = [0x8b4a32, 0xe2dccb, 0xd8a894, 0x4b3528][Math.floor(r() * 4)];
      for (let i = 0; i < 2 + w / 7; i++) {
        const [x, z, t] = [(r() - 0.5) * w * 0.7, (r() - 0.5) * d * 0.7, r() * 6];
        const [co, si] = [Math.cos(t), Math.sin(t)];
        const q = (u: number, y: number, v: number) => f(x + u * co + v * si, y, z - u * si + v * co);
        L.box(beast, q, -0.22, 0.22, 0.3, 0.85, -0.6, 0.5);
        L.box(beast, q, -0.12, 0.12, 0.5, 1, 0.5, 0.85);
      }
      tree(L, f, a * 0.5, -c * 0.5, 6 + r() * 3, 'oak', r());
      if (r() < 0.6) L.heap(0xb3a75f, f, -a * 0.5, c * 0.3, [[1.5, 0], [1.4, 1.4], [0, 2.7]], 7);
      break;
    }
    case 'court': {
      // a yard of workshops with north lights, a stack of crates and a cart shed
      L.box(P.cobble, f, -a, a, -0.3, 0.05, -c, c);
      const s = r() < 0.5 ? -1 : 1;
      const wall = r() < 0.7 ? mix(P.briqueNord, 0xa08a74, 0.34) : P.enduitGris;
      const roof = r() < 0.5 ? P.ardoise : mix(P.tuilePlate, 0x7d6350, 0.38);
      const shop = (x0: number, x1: number, z0: number, z1: number, h: number) => {
        L.box(wall, f, x0, x1, -0.5, h, z0, z1);
        const T = L.of(roof);
        const m = (z0 + z1) / 2;
        T.quad(f(x0 - 0.2, h - 0.1, z1 + 0.3), f(x1 + 0.2, h - 0.1, z1 + 0.3), f(x1 + 0.2, h + 1.7, m), f(x0 - 0.2, h + 1.7, m));
        T.quad(f(x1 + 0.2, h - 0.1, z0 - 0.3), f(x0 - 0.2, h - 0.1, z0 - 0.3), f(x0 - 0.2, h + 1.7, m), f(x1 + 0.2, h + 1.7, m));
        for (const x of [x0, x1]) L.of(wall).tri(...((x === x1 ? [f(x, h, z1), f(x, h, z0), f(x, h + 1.65, m)] : [f(x, h, z0), f(x, h, z1), f(x, h + 1.65, m)]) as [[number, number, number], [number, number, number], [number, number, number]]));
        for (let x = x0 + 0.8; x < x1 - 1.4; x += 2.6) L.of(P.windowDark).pane(f, x, x + 1.7, 0.9, h - 0.5, z1 + 0.03);
      };
      shop(-a + 0.3, a - 0.3, -c + 0.3, -c + Math.min(6, d * 0.42), 3.6);
      if (d > 13) L.box(wall, f, s > 0 ? a - 4 : -a + 0.3, s > 0 ? a - 0.3 : -a + 4, -0.5, 2.9, 0.5, c - 0.4);
      L.box(P.oak, f, -s * a * 0.6 - 0.8, -s * a * 0.6 + 0.8, 0.05, 1.2, c * 0.5 - 0.7, c * 0.5 + 0.7);
      L.box(P.oakDark, f, -s * a * 0.2 - 0.5, -s * a * 0.2 + 0.5, 0.05, 0.9, c * 0.6 - 0.5, c * 0.6 + 0.5);
      break;
    }
    case 'garages': {
      // a row of lock-up garages of the 1960s behind the houses
      L.box(0x7b7d7c, f, -a, a, -0.3, 0.05, -c, c);
      const n = Math.floor((w - 0.6) / 2.8);
      L.box(0xcfc9ba, f, -a + 0.3, -a + 0.3 + n * 2.8, -0.4, 2.5, -c + 0.3, -c + Math.min(5.4, d * 0.6));
      L.box(0x8a8d8c, f, -a + 0.2, -a + 0.4 + n * 2.8, 2.5, 2.65, -c + 0.2, -c + Math.min(5.6, d * 0.6 + 0.2));
      for (let i = 0; i < n; i++) L.of([0x5f7d8c, 0x7d8f7a, 0xb9b4a4, 0x8a5a44][Math.floor(r() * 4)]).pane(f, -a + 0.5 + i * 2.8, -a + 2.9 + i * 2.8, 0.1, 2.2, -c + Math.min(5.4, d * 0.6) + 0.03);
      if (d > 9) lowCar(L, (u, y, v) => f(u + a * 0.3, y + 0.05, v + c * 0.45), PAINT.eighties[Math.floor(r() * 7)], 'eighties');
      break;
    }
    case 'parking':
      carPark(b, g, [p.s.x, p.s.z], 0, w - 1, 16, { age: '1990s', fill: 0.65, seed: p.seed % 1000 });
      for (const x of [-a * 0.6, 0, a * 0.6]) if (d > 18) tree(L, f, x, c - 1, 5 + r() * 2, 'plane', r());
      break;
    case 'lawn': {
      L.box(mix(P.grass, P.leaf, 0.25), f, -a + 0.3, a - 0.3, -0.3, 0.05, -c + 0.3, c - 0.3);
      for (let i = 0; i < w / 5; i++) tree(L, f, (r() - 0.5) * (w - 4), (r() - 0.5) * (d - 4), 5 + r() * 5, (['lime', 'plane', 'fruit'] as const)[Math.floor(r() * 3)], r());
      for (const s of [-1, 1]) L.box(mix(P.hedge, P.leafDark, 0.3), f, -a, a, 0, 1.2, s * (c - 0.2) - 0.3, s * (c - 0.2) + 0.3);
      break;
    }
  }
}
export const insideProps: SiteProp[] = [...groups].map(([key, c]): SiteProp => ({
  id: `yards-${key}`,
  since: c.since,
  ...(c.until < END ? { until: c.until } : {}),
  solid: true,
  build(b, ground) {
    const L = new Layers();
    for (const p of c.list) {
      fill(b, L, p, ground);
      if (p.use === 'court' || p.use === 'garages') b.collider(p.s.w * 2 - 0.6, Math.min(6, p.s.d * 0.84), { at: [p.s.x, 0, p.s.z - p.s.d + Math.min(6, p.s.d * 0.84) / 2 + 0.3] });
    }
    L.add(b);
  },
}));
