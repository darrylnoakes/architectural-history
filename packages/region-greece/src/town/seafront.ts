import { P, lamp, mix, tint, type SiteProp, type Vec3 } from '@ah/kit';
import { plots } from '../plots';
import { X, ground, type P2 } from './plan';
import { block, sizeOf, stays } from './sizes';
import { Layers, frame, lowTree, rng, type Fr } from './small';
import { reserve } from './taken';

/*
 * The edge of the new town by the water: a quay of squared stone from the 1880s, a promenade with palms and the tables
 * of the cafes, the fishing boats with their nets, and in our time a ferry with its ramp down.
 */
const END = 2026;
const LEVEL = 0.86;
const SEA = -1.2;
/** The line of the quay's edge; its back lies along the pavement of the street by the sea. */
const EDGE: P2[] = [[-8, -342.5], [250, -342.5], [330, -346], [404, -338]];
const BACK = -317;
const edgeAt = (x: number): number => {
  for (let i = 0; i + 1 < EDGE.length; i++) if (x <= EDGE[i + 1][0]) return EDGE[i][1] + ((EDGE[i + 1][1] - EDGE[i][1]) * (x - EDGE[i][0])) / (EDGE[i + 1][0] - EDGE[i][0]);
  return EDGE[EDGE.length - 1][1];
};
/** Ground on the quay that plots take up: the promenade is left out there. */
const gaps = (from: number, to: number): P2[] =>
  plots.filter((p) => p.z < -318 && p.x > -20 && p.x < 410).flatMap((p) =>
    stays(p).filter((t) => t.from < to && t.to > from).map((t): P2 => {
      const b = block(p.x, p.z, ...sizeOf(p.lineage, t.stage), p.rotY);
      const w = Math.abs(b.cos) * b.w + Math.abs(b.sin) * b.d;
      return [p.x - w - 0.3, p.x + w + 0.3];
    }));
const within = (x: number, l: P2[], m = 0) => l.some(([a, c]) => x > a - m && x < c + m);

const quay = (id: string, a: number, c: number, x0: number, x1: number, stone: number, top: number): SiteProp => {
  const cut = gaps(a, c);
  return {
    id: `quay-${id}`, since: a, until: c,
    build(b) {
      const L = new Layers();
      const at = (x: number, y: number, z: number): Vec3 => [x, y, z];
      const xs = [x0, x1, ...EDGE.map((e) => e[0]), ...cut.flat()].filter((x) => x >= x0 && x <= x1).sort((p, q) => p - q);
      for (let i = 0; i + 1 < xs.length; i++) {
        const [u, v] = [xs[i], xs[i + 1]];
        if (v - u < 0.5 || within((u + v) / 2, cut)) continue;
        const n = Math.ceil((v - u) / 12);
        for (let k = 0; k < n; k++) {
          const [p, q] = [u + ((v - u) * k) / n, u + ((v - u) * (k + 1)) / n];
          const [zp, zq] = [edgeAt(p), edgeAt(q)];
          L.of(tint(top, (k % 2) * 0.015)).quad(at(p, LEVEL, BACK), at(q, LEVEL, BACK), at(q, LEVEL, zq + 0.9), at(p, LEVEL, zp + 0.9));
          for (const e of [0.25, 0.5, 0.75]) L.of(tint(top, -0.07)).quad(at(p, LEVEL + 0.045, BACK + (zp - BACK) * e), at(q, LEVEL + 0.045, BACK + (zq - BACK) * e), at(q, LEVEL + 0.045, BACK + (zq - BACK) * e - 0.22), at(p, LEVEL + 0.045, BACK + (zp - BACK) * e - 0.22));
          L.of(tint(top, -0.07)).quad(at(p, LEVEL + 0.046, BACK), at(p + 0.22, LEVEL + 0.046, BACK), at(p + 0.22, LEVEL + 0.046, zp + 0.9), at(p, LEVEL + 0.046, zp + 0.9));
          // the coping, the face down into the water, the step at the back
          L.of(stone).quad(at(p, LEVEL + 0.06, zp + 0.9), at(q, LEVEL + 0.06, zq + 0.9), at(q, LEVEL + 0.06, zq), at(p, LEVEL + 0.06, zp));
          L.of(stone).quad(at(p, LEVEL, zp + 0.9), at(q, LEVEL, zq + 0.9), at(q, LEVEL + 0.06, zq + 0.9), at(p, LEVEL + 0.06, zp + 0.9));
          L.of(stone).quad(at(q, -3.6, zq), at(p, -3.6, zp), at(p, LEVEL + 0.06, zp), at(q, LEVEL + 0.06, zq));
          L.of(mix(stone, P.mud, 0.5)).quad(at(q, -3.6, zq - 0.03), at(p, -3.6, zp - 0.03), at(p, SEA + 0.3, zp - 0.03), at(q, SEA + 0.3, zq - 0.03));
          L.of(stone).quad(at(p, 0, BACK), at(q, 0, BACK), at(q, LEVEL, BACK), at(p, LEVEL, BACK));
        }
        for (const [x, s] of [[u, -1], [v, 1]]) {
          const z = edgeAt(x);
          const T = L.of(stone);
          if (s < 0) T.quad(at(x, -3.6, z), at(x, -3.6, BACK), at(x, LEVEL, BACK), at(x, LEVEL, z));
          else T.quad(at(x, -3.6, BACK), at(x, -3.6, z), at(x, LEVEL, z), at(x, LEVEL, BACK));
        }
        // bollards and iron rings
        for (let x = u + 6; x < v - 2; x += 14) L.heap(P.castIron, frame(x, LEVEL + 0.06, edgeAt(x) + 0.55), 0, 0, [[0.2, 0], [0.15, 0.32], [0.24, 0.4], [0, 0.48]], 6);
      }
      L.add(b);
    },
  };
};

/** A table under its shade with two or four chairs. */
function table(L: Layers, f: Fr, shade: number | null, four: boolean, chair: number): void {
  L.box(P.marble, f, -0.38, 0.38, 0.7, 0.75, -0.38, 0.38);
  L.box(P.castIron, f, -0.05, 0.05, 0, 0.7, -0.05, 0.05);
  for (const [x, z] of four ? [[-0.8, 0], [0.8, 0], [0, -0.8], [0, 0.8]] : [[-0.8, 0], [0.8, 0]]) {
    L.box(chair, f, x - 0.2, x + 0.2, 0.36, 0.44, z - 0.2, z + 0.2);
    const [u, v] = [Math.sign(x) * 0.2, Math.sign(z) * 0.2];
    L.box(chair, f, x + u - (u ? 0.02 : 0.2), x + u + (u ? 0.02 : 0.2), 0, 0.85, z + v - (v ? 0.02 : 0.2), z + v + (v ? 0.02 : 0.2));
  }
  if (shade === null) return;
  L.box(P.oak, f, 0.5, 0.55, 0, 2.5, 0.5, 0.55);
  L.heap(shade, f, 0.5, 0.5, [[1.5, 2.1], [0, 2.65]], 8);
  L.heap(tint(shade, -0.1), f, 0.5, 0.5, [[0, 2.63], [1.5, 2.09]], 8);
}
/** The tables of a cafe under one long canvas roof. */
function terrace(L: Layers, x0: number, x1: number, z0: number, z1: number, y: number, canvas: number, seed: number, modern: boolean): void {
  const r = rng(seed);
  const f = frame(0, y, 0);
  const chair = modern ? [P.oak, 0xe9e5da, 0x4e5a60][seed % 3] : P.oak;
  const roof = modern && seed % 2 === 0;
  for (let x = x0 + 1.4; x < x1 - 1; x += 2.7) for (let z = z0 + 1.4; z < z1 - 1; z += 2.7) if (r() > 0.14) table(L, frame(x + r() * 0.3, y, z + r() * 0.3, r() * 1.5), roof ? null : canvas, r() < 0.6, chair);
  if (!roof) return;
  for (const x of [x0, (x0 + x1) / 2, x1]) for (const z of [z0, z1]) L.box(P.white, f, x - 0.05, x + 0.05, 0, 2.7, z - 0.05, z + 0.05);
  const T = [L.of(canvas), L.of(tint(canvas, -0.1))];
  T[0].quad([x0 - 0.3, y + 2.6, z1 + 0.3], [x1 + 0.3, y + 2.6, z1 + 0.3], [x1 + 0.3, y + 3.1, z0 - 0.3], [x0 - 0.3, y + 3.1, z0 - 0.3]);
  T[1].quad([x0 - 0.3, y + 3.09, z0 - 0.3], [x1 + 0.3, y + 3.09, z0 - 0.3], [x1 + 0.3, y + 2.59, z1 + 0.3], [x0 - 0.3, y + 2.59, z1 + 0.3]);
}
const SHADES = [0xe8dcc0, 0xc9cfc4, 0xb5793f, 0x7f9aa0];
const promenade = (a: number, c: number): SiteProp => {
  const cut = gaps(a, c);
  return {
    id: `promenade-${a}`, since: a, until: c,
    build(b) {
      const [L, r] = [new Layers(), rng(a)];
      const grown = Math.min(1, 0.5 + (a - 1931) / 80);
      for (let x = 12; x < 400; x += 11.8) {
        const [k, h] = [r(), r()];
        if (within(x, cut, 3)) continue;
        // a bed of earth in a kerb, and a palm in it
        const f = frame(x, LEVEL, -322);
        L.box(P.limestone, f, -0.8, 0.8, 0, 0.14, -0.8, 0.8);
        lowTree(L, k < 0.75 ? 'palm' : 'street', x, LEVEL + 0.1, -322, (k < 0.75 ? 7.5 : 6) * grown * (0.85 + h * 0.3), h);
        L.box(P.oakDark, frame(x + 5, LEVEL, -333.5), -0.9, 0.9, 0.36, 0.46, -0.25, 0.25);
        L.box(P.castIron, frame(x + 5, LEVEL, -333.5), -0.7, 0.7, 0, 0.36, -0.05, 0.05);
      }
      for (let x = 20; x < 400; x += 26) if (!within(x, cut, 2)) lamp(b, a < 1960 ? 'gas' : 'modern', [x, LEVEL, edgeAt(x) + 2.4], Math.PI);
      const cafes: P2[] = [[38, 20], [66, 16], [92, 14], [232, 18], [258, 16], [284, 14], [316, 20], [346, 14]];
      cafes.forEach(([x, w], i) => {
        if (a < 1960 && i % 3) return;
        if (!within(x, cut, 1) && !within(x + w, cut, 1)) terrace(L, x, x + w, -331.4, -325.4, LEVEL, SHADES[i % 4], i + 3, a > 1960);
      });
      L.add(b);
    },
  };
};

/** A fishing boat of wood with a low wheelhouse, lying in the water. */
function trawler(L: Layers, f: Fr, len: number, hull: number, k: number): void {
  const [h, w] = [len / 2, len * 0.17];
  const ring = (y: number, s: number): Vec3[] => [f(-h * 0.92 * s, y + 0.25, 0), f(-h * 0.6, y + 0.06, w * s), f(h * 0.3, y, w * s), f(h * 0.75, y + 0.2, w * 0.55 * s), f(h * (0.86 + s * 0.14), y + 0.5, 0), f(h * 0.75, y + 0.2, -w * 0.55 * s), f(h * 0.3, y, -w * s), f(-h * 0.6, y + 0.06, -w * s)];
  const [low, mid, top] = [ring(-0.3, 0.72), ring(0.45, 0.95), ring(0.8, 1)];
  for (let i = 0; i < 8; i++) {
    const j = (i + 1) % 8;
    L.of(hull).quad(low[i], low[j], mid[j], mid[i]);
    L.of([0x2f5f8a, 0xb5482f, 0x3d6b4a, 0xd9a83c][Math.floor(k * 4)]).quad(mid[i], mid[j], top[j], top[i]);
    L.of(P.oak).tri(f(0, 0.62, 0), [mid[i][0], mid[i][1] + 0.15, mid[i][2]], [mid[j][0], mid[j][1] + 0.15, mid[j][2]]);
  }
  L.box(P.white, f, -h * 0.55, -h * 0.1, 0.6, 2.2, -w * 0.55, w * 0.55);
  L.box(P.windowDark, f, -h * 0.13, -h * 0.085, 1.4, 1.95, -w * 0.45, w * 0.45);
  L.box([0x2f5f8a, P.oak][k < 0.5 ? 0 : 1], f, -h * 0.58, -h * 0.05, 2.2, 2.3, -w * 0.62, w * 0.62);
  L.box(P.oak, f, h * 0.24, h * 0.24 + 0.1, 0.6, 3.6, -0.05, 0.05);
  L.heap(k < 0.5 ? 0xc9a23c : 0xa8553f, f, h * 0.05, 0, [[0.6, 0.6], [0.5, 1], [0, 1.1]], 6);
}
/** Boats side by side along the quay with their sterns to it, and nets in heaps on the stone. */
const fleet = (a: number, c: number, spots: P2[]): SiteProp => ({
  id: `boats-fleet-${a}`, since: a, until: c,
  build(b) {
    const [L, r] = [new Layers(), rng(a + 5)];
    for (const [x0, x1] of spots)
      for (let x = x0; x < x1; x += 4.6 + r() * 1.6) {
        const [k, h, q] = [r(), r(), r()];
        const len = 7 + h * 4;
        trawler(L, frame(x, SEA, edgeAt(x) - len / 2 - 1.4, Math.PI / 2 + (q - 0.5) * 0.12), len, k < 0.75 ? P.white : mix(P.oak, P.terracotta, 0.3), q);
        if (q < 0.5) L.heap([0xc9a23c, 0xa8553f, 0x6b8a92][Math.floor(k * 3)], frame(x + 1, LEVEL + 0.06, edgeAt(x) + 2), 0, 0, [[0.9, 0], [0.7, 0.4], [0, 0.6]], 7, 0.7);
      }
    L.add(b);
  },
});
/** A ferry of our time, open at both ends, with its ramp down on the quay. */
const ferry: SiteProp = {
  id: 'boats-ferry', since: 1972, until: END,
  build(b) {
    const L = new Layers();
    // its bow at the quay, the rest out over the water
    const f = frame(372, SEA, edgeAt(372) - 27.5, 0);
    const [w, h] = [6.4, 24];
    const T = L.of(0x24506f);
    const red = L.of(0x8a3b30);
    const out = (y: number, s: number): Vec3[] => [f(-w * s, y, h - 2), f(-w * s, y, -h + 7), f(-w * 0.45 * s, y, -h), f(w * 0.45 * s, y, -h), f(w * s, y, -h + 7), f(w * s, y, h - 2), f(w * 0.8 * s, y, h), f(-w * 0.8 * s, y, h)];
    const [l0, l1, l2, l3] = [out(-1.2, 0.9), out(0.5, 1), out(2, 1), out(3.1, 1)];
    for (let i = 0; i < 8; i++) {
      const j = (i + 1) % 8;
      red.quad(l0[j], l0[i], l1[i], l1[j]);
      T.quad(l1[j], l1[i], l2[i], l2[j]);
      if (i !== 6) {
        L.of(P.white).quad(l2[j], l2[i], l3[i], l3[j]);
        L.of(0xdfe3e2).quad(l2[i], l2[j], l3[j], l3[i]);
      }
    }
    L.of(0x56636a).quad(f(-w, 2, h), f(w, 2, h), f(w, 2, -h), f(-w, 2, -h));
    L.of(0x56636a).quad(f(-3, 2, h), f(-3, 2.1 - 0.08, h + 5), f(3, 2.1 - 0.08, h + 5), f(3, 2, h));
    L.of(0x7c868a).quad(f(-3, 2.02, h), f(3, 2.02, h), f(3, 2.14, h + 5), f(-3, 2.14, h + 5));
    // the saloon across the deck on legs, the bridge over it, the funnels
    for (const s of [-1, 1]) L.box(P.white, f, s * w - (s > 0 ? 1.4 : 0), s * w + (s > 0 ? 0 : 1.4), 2, 6.4, -14, 6);
    L.box(P.white, f, -w, w, 6.4, 8.9, -15, 4);
    for (const s of [-1, 1]) L.box(P.windowDark, f, s * w - 0.02, s * w + 0.02, 7.3, 8.2, -14, 3);
    L.box(P.windowDark, f, -w + 0.8, w - 0.8, 7.3, 8.2, 3.98, 4.03);
    L.box(0x24506f, f, -w - 0.05, w + 0.05, 6.55, 6.8, -15.05, 4.05);
    L.box(P.white, f, -3.4, 3.4, 8.9, 11.3, -3, 2);
    L.box(P.windowDark, f, -3.2, 3.2, 9.9, 10.8, 1.98, 2.04);
    for (const s of [-1, 1]) L.box(0xd19a2e, f, s * 3.4 - 0.7, s * 3.4 + 0.7, 8.9, 11.6, -12.5, -10.5);
    L.box(P.white, f, -0.08, 0.08, 11.3, 15, -0.6, -0.44);
    for (const [x, z, c] of [[-3.4, 12, 0xb9bdbd], [-0.4, 14, 0x8f2f2a], [3, 10, 0x34506e], [3.1, 17, P.white]]) {
      L.box(c, f, x - 0.85, x + 0.85, 2.3, 3, z - 2, z + 2);
      L.box(P.windowDark, f, x - 0.75, x + 0.75, 3, 3.5, z - 1.3, z + 0.9);
    }
    L.add(b);
  },
};
/** Tables out in the square, under the trees: on the side of the street by the coast road. */
const squareCafe = (a: number, c: number): SiteProp => ({
  id: `square-cafe-${a}`, since: a, until: c,
  build(b) {
    const L = new Layers();
    const y = ground(148, -240) + 0.075;
    terrace(L, 131, 143, -234, -229.5, y, SHADES[a % 4], a < 1950 ? 5 : 7, a > 1960);
    terrace(L, 152, 166, -234, -229.5, y, SHADES[(a + 1) % 4], a < 1950 ? 9 : 8, a > 1960);
    L.add(b);
  },
});

const PART: P2 = [X.station - 60, 300];
reserve(198, -330, 412, 26, 0, 1886, END, true);
export const seafrontProps: SiteProp[] = [
  quay('steamers', 1886, 1931, ...PART, mix(P.limestone, P.fieldStone, 0.3), mix(P.limestone, P.rendzinaSoil, 0.35)),
  quay('town', 1931, END, -8, 404, mix(P.limestone, P.concrete, 0.5), P.paving),
  promenade(1931, 1968), promenade(1968, END),
  fleet(1931, 1972, [[60, 104], [240, 276]]), fleet(1972, END, [[14, 120], [236, 300]]),
  ferry,
  squareCafe(1890, 1931), squareCafe(1931, 1965), squareCafe(1965, END),
];
