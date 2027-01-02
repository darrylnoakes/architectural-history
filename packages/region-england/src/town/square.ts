import { P, tint, type SiteProp } from '@ah/kit';
import { MARKET_LINES, beyond, routes } from './centre';
import { beside, streetLength, type P2 } from './plan';
import { Layers, frame, lowCar, rng, type Fr } from './small';

/*
 * What stands about in the market place: pens for the sheep on market day, the pump over the town well, posts to keep wheels off
 * the footway, a trough for the drovers' beasts, and in the age of the car the cars themselves, until the middle was
 * given back to people on foot.
 */
type Lie = (x: number, z: number) => number;
const prop = (id: string, since: number, until: number | undefined, draw: (L: Layers, at: (x: number, z: number, rotY?: number, up?: number) => Fr, lie: Lie) => void): SiteProp => ({
  id,
  since,
  ...(until === undefined ? {} : { until }),
  build(b, ground) {
    const L = new Layers();
    draw(L, (x, z, rotY = 0, up = 0.16) => frame(x, ground(x, z) + up, z, rotY), ground);
    L.add(b);
  },
});
const WALK = 0.23;

/** Along the kerb of the market place, every `step` metres, but not across the ways in. */
function kerbside(step: number, back: number): { x: number; z: number; rotY: number }[] {
  const out: { x: number; z: number; rotY: number }[] = [];
  for (const line of Object.values(MARKET_LINES)) {
    const inner = beyond(line, -back);
    const len = streetLength(inner);
    for (let s = 1.4; s < len - 1; s += step) out.push(beside(inner, s, 0.001));
  }
  return out;
}

const SHEEP = [0xe6dfcd, 0xdcd3bd, 0x4a443e];
const pens = (from: number, to: number): SiteProp =>
  prop('pens', from, to, (L, at) => {
    const q = rng(12);
    for (const x of [-11, -7.6, -4.2]) {
      const f = at(x, -12.6);
      const wood = P.oakSilver;
      for (const z of [-1.5, 1.5]) for (const y of [0.25, 0.6, 0.95]) L.box(wood, f, -1.55, 1.55, y, y + 0.08, z - 0.03, z + 0.03);
      for (const e of [-1.55, 1.55]) for (const y of [0.25, 0.6, 0.95]) L.box(wood, f, e - 0.03, e + 0.03, y, y + 0.08, -1.5, 1.5);
      for (const e of [-1.55, 0, 1.55]) for (const z of [-1.5, 1.5]) L.box(wood, f, e - 0.05, e + 0.05, 0, 1.15, z - 0.05, z + 0.05, false);
      for (let i = 0; i < 5; i++) {
        const s = at(x - 1 + (i % 3) * 0.95, -13.3 + Math.floor(i / 3) * 1.2, q() * 6);
        const c = SHEEP[Math.floor(q() * 2.2)];
        L.box(c, s, -0.24, 0.24, 0.32, 0.82, -0.45, 0.45);
        L.box(SHEEP[2], s, -0.11, 0.11, 0.62, 0.92, 0.42, 0.72);
        for (const u of [-0.15, 0.15]) for (const z of [-0.32, 0.32]) L.box(SHEEP[2], s, u - 0.04, u + 0.04, 0, 0.34, z - 0.04, z + 0.04, false);
      }
    }
  });

const parked = (id: string, age: Parameters<typeof lowCar>[3], since: number, until: number | undefined, colors: number[], share: number, rows: [number, number, number][]): SiteProp =>
  prop(id, since, until, (L, at) => {
    const q = rng(since);
    for (const [z, x0, x1] of rows)
      for (let x = x0; x <= x1; x += 2.7) {
        if (since > 1940) {
          const f = at(x - 1.35, z, 0, 0.16);
          const T = L.of(P.white);
          T.quad(f(-0.05, 0.015, 2.5), f(0.05, 0.015, 2.5), f(0.05, 0.015, -2.5), f(-0.05, 0.015, -2.5));
        }
        if (q() < share) lowCar(L, at(x, z + (q() - 0.5) * 0.5, q() < 0.5 ? 0 : Math.PI, 0.17), colors[Math.floor(q() * colors.length)], age);
      }
  });

/** A way across the carriageway for people on foot, in the white bars of 1951. */
function zebra(L: Layers, lie: Lie, way: P2[], s: number, half: number): void {
  for (let u = -half + 0.35; u < half - 0.2; u += 1.05) {
    const q = ([[s - 1.3, u], [s + 1.3, u], [s + 1.3, u + 0.5], [s - 1.3, u + 0.5]] as const).map(([a, o]): [number, number, number] => { const p = beside(way, a, o || 0.001); return [p.x, lie(p.x, p.z) + 0.195, p.z]; });
    L.of(P.white).quad(q[3], q[2], q[1], q[0]);
    L.of(P.white).quad(q[0], q[1], q[2], q[3]);
  }
}

export const squareProps: SiteProp[] = [
  // (the sheep and cattle went to a market by the station when the railway came)
  pens(1180, 1866),
  prop('market-pump', 1693, undefined, (L, at) => {
    const f = at(7.2, -12.5);
    L.box(P.limestone, f, -1.3, 1.3, -0.2, 0.18, -1, 1);
    L.box(P.limestone, f, -0.32, 0.32, 0.18, 2.1, -0.32, 0.32);
    L.box(tint(P.limestone, 0.04), f, -0.42, 0.42, 2.1, 2.3, -0.42, 0.42);
    L.box(P.limestone, f, -0.2, 0.2, 2.3, 2.7, -0.2, 0.2);
    L.box(P.castIron, f, 0.32, 0.9, 1.75, 1.82, -0.04, 0.04);
    L.box(P.castIron, f, -0.05, 0.05, 1, 1.12, 0.32, 0.62);
    L.box(P.ragstone, f, -0.55, 0.55, 0.18, 0.62, 0.38, 0.95);
  }),
  prop('market-posts', 1776, 1926, (L, at) => {
    for (const p of kerbside(3.4, 2.3)) L.box(P.castIron, at(p.x, p.z, p.rotY, WALK), -0.09, 0.09, -0.1, 0.95, -0.09, 0.09);
  }),
  // given by the Metropolitan Drinking Fountain and Cattle Trough Association, which took up troughs in 1867
  prop('cattle-trough', 1872, undefined, (L, at) => {
    const f = at(9.2, -15.6, 1.5);
    L.box(P.granite, f, -1.5, 1.5, 0.28, 0.85, -0.42, 0.42, false);
    for (const x of [-1.05, 1.05]) L.box(tint(P.granite, -0.05), f, x - 0.2, x + 0.2, -0.1, 0.28, -0.32, 0.32);
    L.box(0x4f6e78, f, -1.38, 1.38, 0.7, 0.72, -0.3, 0.3);
    for (const z of [-0.36, 0.36]) L.box(P.granite, f, -1.5, 1.5, 0.84, 0.88, z - 0.07, z + 0.07);
  }),
  prop('market-benches', 1937, undefined, (L, at) => {
    for (const [x, z, t] of [[-24.3, 1.5, Math.PI / 2], [-24.5, -12, Math.PI / 2], [-16, 8.3, Math.PI], [18, -3.5, -Math.PI / 2], [-12, -38.3, 0]] as const) {
      const f = at(x, z, t, WALK);
      for (const u of [-0.75, 0.75]) L.box(P.castIron, f, u - 0.04, u + 0.04, 0, 0.45, -0.25, 0.22);
      L.box(P.oak, f, -0.9, 0.9, 0.43, 0.49, -0.24, 0.24);
      L.box(P.oak, f, -0.9, 0.9, 0.62, 0.92, -0.29, -0.24);
    }
  }),
  parked('cars-market-thirties', 'thirties', 1927, 1957, [0x1c1c1e, 0x2a2420, 0x26303a, 0x1f3326], 0.55, [[-12.6, -11.4, 5.5]]),
  parked('cars-market-sixties', 'sixties', 1957, 1988, [P.cladRed, 0x7fa3b8, P.cream, 0x5d7a52, 0xd9d4c6, 0x34495e], 0.8, [[-12.6, -11.4, 5.5], [4, -6, 2.5]]),
  parked('cars-market-later', 'modern', 1988, 1997, [0xc9ced2, 0xf0efea, 0x30343a, 0x3f6f9c, 0xa33a34], 0.85, [[-12.6, -11.4, 5.5], [4, -6, 2.5]]),
  prop('crossing-market', 1952, undefined, (L, _at, lie) => {
    zebra(L, lie, routes[0].pts, 30, routes[0].half);
    zebra(L, lie, routes[0].pts, 72, routes[0].half);
  }),
  // the middle paved for people on foot, with young trees, seats and posts
  prop('market-garden-trees', 1997, undefined, (L, at) => {
    const q = rng(97);
    for (const x of [-12, -6.5, -1, 4.5]) {
      const f = at(x, -12.6);
      L.box(0x4a4d50, f, -0.7, 0.7, 0.01, 0.05, -0.7, 0.7);
      L.box(P.oak, f, -0.09, 0.09, 0, 2.5, -0.09, 0.09, false);
      // a round crown of two or three clumps
      for (let i = 0; i < 3; i++) {
        const [u, v, y, s] = [(q() - 0.5) * 1.3, (q() - 0.5) * 1.3, 3.5 + i * 0.45, 1.35 - i * 0.12];
        const G = L.of([0x6f9450, 0x7da05a, 0x64883f][i]);
        const level = (e: number, r: number) => Array.from({ length: 7 }, (_, k) => f(u + Math.cos(k * 0.8976 + i) * s * r, y + e * s, v + Math.sin(k * 0.8976 + i) * s * r));
        const rings = [level(-0.62, 0.72), level(0.1, 1), level(0.7, 0.66)];
        const [t, b] = [f(u, y + s * 0.95, v), f(u, y - s * 0.85, v)];
        for (let k = 0; k < 7; k++) {
          const e = (k + 1) % 7;
          G.tri(rings[0][k], rings[0][e], b);
          G.tri(rings[2][e], rings[2][k], t);
          for (const [lo, hi] of [[rings[0], rings[1]], [rings[1], rings[2]]]) G.quad(lo[e], lo[k], hi[k], hi[e]);
        }
      }
      if (x < 4) {
        const s = at(x + 2.7, -12.6);
        L.box(P.granite, s, -1, 1, 0, 0.42, -0.25, 0.25);
        L.box(P.oak, s, -1, 1, 0.42, 0.48, -0.27, 0.27);
      }
    }
  }),
  prop('market-bollards', 1997, undefined, (L, at) => {
    for (const p of kerbside(4.2, 2.25)) {
      const f = at(p.x, p.z, p.rotY, WALK);
      L.box(0x3a3d40, f, -0.08, 0.08, -0.1, 0.9, -0.08, 0.08);
      L.box(0xc9ced2, f, -0.085, 0.085, 0.74, 0.8, -0.085, 0.085);
    }
  }),
];
