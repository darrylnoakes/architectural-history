import { P, mix, tint, type Builder, type SiteProp } from '@ah/kit';
import './fill';
import { ground, sandy, shore } from './plan';
import { Layers, frame } from './small';
import { free, reserve, rng } from './taken';

/*
 * What lies round an Indian town that is neither house nor field: orchards of mango in rows, which the officers'
 * lists of the nineteenth century count by the hundred and the towns of today have mostly built over; ponds; brick
 * kilns, each a ring of trenches round its chimney; and, since the land was freed for sale, plots walled off and
 * waiting. Their ground is reserved here, so fields and trees keep off it.
 */
const NOW = 2026;
const flat = { jitter: false } as const;
const prop = (id: string, since: number, until: number, build: (b: Builder) => void): SiteProp => ({ id, since, ...(until < NOW ? { until } : {}), build });

interface Grove {
  id: string;
  x: number;
  z: number;
  w: number;
  d: number;
  a: number;
  since: number;
  until: number;
  /** Metres between the trees, and how high they are. */
  step: number;
  h: number;
}
const GROVES: Grove[] = [
  // the company's garden and the orchards behind the courts
  { id: 'company-bagh', x: 318, z: -240, w: 62, d: 44, a: 0, since: 1835, until: 1968, step: 10.5, h: 7.5 },
  { id: 'maidan', x: 470, z: -250, w: 40, d: 66, a: 0, since: 1850, until: 1974, step: 11, h: 8 },
  { id: 'east', x: 596, z: -248, w: 96, d: 84, a: 0.03, since: 1826, until: NOW, step: 12, h: 8 },
  { id: 'fort', x: -158, z: -262, w: 54, d: 34, a: 0, since: 1590, until: 1955, step: 9.5, h: 7 },
  { id: 'monument', x: -160, z: -150, w: 30, d: 74, a: 0, since: 1610, until: NOW, step: 10, h: 7.5 },
  { id: 'west', x: -560, z: -190, w: 70, d: 56, a: 0.2, since: 1200, until: 1890, step: 11, h: 8 },
  { id: 'canal-west', x: -470, z: -500, w: 88, d: 60, a: -0.06, since: 1660, until: 2007, step: 12, h: 8.5 },
  { id: 'canal-east', x: 250, z: -700, w: 84, d: 40, a: 0.05, since: 1540, until: NOW, step: 11, h: 8 },
  { id: 'north', x: -250, z: -770, w: 96, d: 62, a: 0.1, since: 1420, until: NOW, step: 12, h: 8.5 },
  { id: 'north-far', x: 120, z: -830, w: 110, d: 70, a: -0.1, since: 900, until: NOW, step: 13, h: 9 },
  { id: 'north-west', x: -600, z: -850, w: 130, d: 70, a: 0.2, since: 1100, until: NOW, step: 13, h: 9 },
  { id: 'south', x: -310, z: 232, w: 76, d: 62, a: 0.05, since: 800, until: 2009, step: 12, h: 8.5 },
  { id: 'south-far', x: -60, z: 470, w: 110, d: 76, a: -0.08, since: 1300, until: NOW, step: 13, h: 9 },
  { id: 'south-east', x: 520, z: 440, w: 120, d: 80, a: 0.1, since: 1500, until: NOW, step: 13, h: 9 },
  { id: 'early', x: -190, z: -380, w: 70, d: 54, a: 0.04, since: -260, until: 1180, step: 11, h: 8 },
  { id: 'early-east', x: 40, z: -210, w: 80, d: 70, a: -0.05, since: -200, until: 1190, step: 12, h: 8.5 },
  { id: 'early-far', x: 330, z: -260, w: 96, d: 76, a: 0.08, since: 120, until: 1790, step: 12.5, h: 9 },
];
/** Each tree of a grove stands as long as its ground is free. */
const groves: SiteProp[] = GROVES.map((g, n) => {
  const f = frame(g.x, 0, g.z, g.a);
  const r = rng(300 + n);
  const list: [number, number, number][] = [];
  for (let u = -g.w / 2 + 2; u <= g.w / 2; u += g.step) for (let v = -g.d / 2 + 2; v <= g.d / 2; v += g.step) {
    const [x, , z] = f(u + (r() - 0.5) * 1.6, 0, v + (r() - 0.5) * 1.6);
    const size = g.h * (0.8 + r() * 0.4);
    if (r() < 0.05 || !free(x, z, 2.6, g.since, g.until) || sandy(x, z) > 0 || shore(x, z) < 6) continue;
    list.push([x, z, size]);
  }
  for (const [x, z] of list) reserve(x, z, 7, 7, 0, g.since, g.until);
  return prop(`grove-${g.id}`, g.since, g.until, (b) => {
    const L = new Layers();
    list.forEach(([x, z, h], i) => {
      const q = frame(x, ground(x, z), z, i);
      const [w, y] = [h * 0.37, h * 0.34];
      L.box(P.bark, q, -0.17, 0.17, 0, y + 0.3, -0.17, 0.17);
      // a broad low crown, six-sided, of two rings
      const T = L.of(tint(mix(P.leafDark, P.leaf, 0.22), (i % 3) * 0.022));
      const ring = (k: number, rad: number, up: number) => q(Math.cos((k * Math.PI) / 3) * rad, up, -Math.sin((k * Math.PI) / 3) * rad);
      for (let k = 0; k < 6; k++) {
        T.tri(ring(k + 1, w * 0.72, y), ring(k, w * 0.72, y), q(0, y + 0.1, 0));
        T.quad(ring(k, w * 0.72, y), ring(k + 1, w * 0.72, y), ring(k + 1, w, y + h * 0.24), ring(k, w, y + h * 0.24));
        T.quad(ring(k, w, y + h * 0.24), ring(k + 1, w, y + h * 0.24), ring(k + 1, w * 0.55, y + h * 0.5), ring(k, w * 0.55, y + h * 0.5));
        T.tri(ring(k, w * 0.55, y + h * 0.5), ring(k + 1, w * 0.55, y + h * 0.5), q(0, y + h * 0.58, 0));
      }
    });
    L.add(b);
  });
});

/** Land sold in strips: a low wall round each, an iron gate, here and there the first courses of a house or a heap of bricks. */
const COLONIES: [x0: number, x1: number, z0: number, z1: number, since: number][] = [
  [130, 262, -578, -548, 2009], [-350, -226, -582, -552, 2012], [-640, -470, -395, -346, 2015], [-600, -400, 196, 246, 2018],
];
const colonies: SiteProp[] = COLONIES.map(([x0, x1, z0, z1, since], n) => {
  const r = rng(500 + n);
  const list: { x: number; z: number; w: number; d: number; k: number }[] = [];
  const deep = Math.min(15, (z1 - z0) / Math.max(1, Math.round((z1 - z0) / 14)));
  for (let z = z0 + deep / 2; z < z1; z += deep + (list.length % 2 ? 0 : 0.01)) for (let x = x0; x < x1; ) {
    const w = 7 + r() * 3.5;
    const q = { x: x + w / 2, z, w, d: deep - 1.2, k: Math.floor(r() * 7) };
    x += w;
    if (r() < 0.16) continue;
    if ([-0.5, 0, 0.5].every((e) => [-0.5, 0, 0.5].every((g) => free(q.x + e * q.w * 0.96, q.z + g * q.d, 0.15, since, NOW)))) list.push(q);
  }
  for (const q of list) reserve(q.x, q.z, q.w, q.d, 0, since, NOW);
  return prop(`plots-${since}`, since, NOW, (b) => {
    const L = new Layers();
    for (const q of list) {
      const f = frame(q.x, ground(q.x, q.z), q.z, q.k % 2 ? Math.PI : 0);
      const [a, c, t] = [q.w / 2 - 0.05, q.d / 2, 0.12];
      const brick = q.k % 3 ? tint(P.rajBrick, 0.03) : tint(P.concrete, 0.04);
      const h = 1.1 + (q.k % 4) * 0.22;
      // the ground is no longer ploughed: weeds and dust
      L.of(mix(P.earth, P.grassDry, 0.35 + (q.k % 3) * 0.2)).quad(f(-a, 0.06, c + 1), f(a, 0.06, c + 1), f(a, 0.06, -c), f(-a, 0.06, -c));
      // (a wall is its two faces and its top: the ends are in the corners)
      const T = L.of(brick);
      const wall = (x0: number, z0: number, x1: number, z1: number) => {
        const k = t / Math.hypot(x1 - x0, z1 - z0);
        const [nx, nz] = [(z1 - z0) * k, (x0 - x1) * k];
        T.quad(f(x0 + nx, 0, z0 + nz), f(x1 + nx, 0, z1 + nz), f(x1 + nx, h, z1 + nz), f(x0 + nx, h, z0 + nz));
        T.quad(f(x1, 0, z1), f(x0, 0, z0), f(x0, h, z0), f(x1, h, z1));
        T.quad(f(x0 + nx, h, z0 + nz), f(x1 + nx, h, z1 + nz), f(x1, h, z1), f(x0, h, z0));
      };
      wall(-a, -c, a, -c);
      wall(-a, c, -a, -c);
      wall(a, -c, a, c);
      wall(1.3, c, a, c);
      wall(-a, c, -1.3, c);
      if (q.k % 4) L.box([P.doorBlue, P.rust, P.doorGreen][q.k % 3], f, -1.3, 1.3, 0.1, h + 0.25, c - 0.1, c - 0.04);
      if (q.k === 2 || q.k === 5) {
        // the plinth, and stubs of the columns
        L.box(P.concrete, f, -a + 1, a - 1, 0, 0.5, -c + 1.2, c - 3.5);
        for (const x of [-a + 1.3, a - 1.3]) for (const z of [-c + 1.5, c - 3.8]) L.box(P.concreteWhite, f, x - 0.14, x + 0.14, 0.5, 1.7, z - 0.14, z + 0.14);
      } else if (q.k === 4) L.box(P.rajBrick, f, -1.2, 1, 0, 0.9, -0.6, 0.6);
    }
    L.add(b);
  });
});

/** Kilns for the town's bricks: clay pits, rows of green bricks drying, and the ring of trenches fired round the year. */
const kiln = (id: string, x: number, z: number, a: number, since: number, until: number, tall: number): SiteProp => {
  reserve(x, z, 82, 54, a, since, until);
  return prop(`kiln-${id}`, since, until, (b) => {
    const f = frame(x, ground(x, z), z, a);
    const L = new Layers();
    const ring = (s: number, half: number, rad: number, y: number, k: number, n: number) => {
      const t = (k / n) * Math.PI * 2;
      return f(Math.sign(Math.cos(t) || 1) * half + Math.cos(t) * rad * s, y, Math.sin(t) * rad * s);
    };
    const N = 20;
    const bank = L.of(mix(P.terracotta, P.earth, 0.6));
    const fired = L.of(mix(P.rajBrick, P.terracotta, 0.4));
    for (let k = 0; k < N; k++) {
      const band = (T: typeof bank, s0: number, y0: number, s1: number, y1: number) => T.quad(ring(s0, 12, 15, y0, k + 1, N), ring(s0, 12, 15, y0, k, N), ring(s1, 12, 15, y1, k, N), ring(s1, 12, 15, y1, k + 1, N));
      band(bank, 1.3, 0, 1.05, 1.9);
      band(bank, 1.05, 1.9, 1, 1.9);
      band(fired, 1, 1.5, 0.66, 1.5);
      band(bank, 0.66, 1.9, 0.5, 1.9);
      band(bank, 0.5, 1.9, 0.001, 1.9);
    }
    const [cx, cy, cz] = f(0, 1.9, 0);
    b.cyl(1.5, tall, P.rajBrick, { at: [cx, cy, cz], rTop: 0.8, segs: 10 });
    b.cyl(0.95, 0.7, P.limewashOld, { at: [cx, cy + tall - 2.4, cz], segs: 10, ...flat });
    for (let i = 0; i < 9; i++) for (let k = 0; k < 2; k++) L.box(i % 3 ? mix(P.mudWall, P.earth, 0.3) : P.rajBrick, f, -38 + k * 9.5, -30 + k * 9.5, 0, 0.85, -22 + i * 1.9 - (k ? 0 : 0.4), -21.1 + i * 1.9 - (k ? 0 : 0.4));
    for (let i = 0; i < 6; i++) L.box(P.rajBrick, f, 31 + (i % 2) * 3.6, 34 + (i % 2) * 3.6, 0, 1.4, -18 + i * 3, -16 + i * 3);
    L.box(mix(P.dungFloor, P.black, 0.5), f, 30, 37, 0, 1.1, 8, 14);
    L.add(b);
  });
};
const kilns: SiteProp[] = [kiln('north', -520, -796, 0.15, 1893, NOW, 16), kiln('south', 250, 560, -0.3, 1926, NOW, 18), kiln('west', -742, 268, 0.4, 1968, NOW, 22), kiln('east', 560, -860, -0.1, 1957, NOW, 24)];

export const outskirtProps: SiteProp[] = [...groves, ...colonies, ...kilns];
