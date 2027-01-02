import { riverBoat, tint, type SiteProp } from '@ah/kit';
import { curve, stations, water, type P2 } from './plan';
import { Layers, frame } from './small';

/*
 * On the river: the boats of each age, and the floodwall. The flood of August 1955, when two hurricanes came within a week
 * of each other, drowned the low streets of every town on these rivers; the wall along the south bank is the answer to it.
 */
const wallLine: P2[] = curve(
  Array.from({ length: 24 }, (_, i): P2 => {
    const s = water.along(-226, 150) + i * 21;
    const p = water.beside(s, 1, 3.6);
    return [p.x, p.z];
  }),
  7,
);
const boats = (id: string, since: number, until: number | undefined, kind: Parameters<typeof riverBoat>[1], at: [number, number, number][]): SiteProp => ({
  id: `boats-${id}`,
  since,
  ...(until === undefined ? {} : { until }),
  build(b) {
    at.forEach(([x, off, turn], i) => {
      const s = water.along(x, 120);
      const p = water.beside(s, 1, 0);
      const m = water.beside(s, 1, -p.half + off);
      riverBoat(b, kind, [m.x, m.z], m.flow + turn, { seed: i + since, cargo: kind === 'raft' ? false : undefined });
    });
  },
});

export const riverProps: SiteProp[] = [
  boats('dugouts', 1000, 1741, 'dugout', [[-62, 7, 1.5], [72, 5, 1.7], [140, -3, 0.2], [-170, 2, 3.3]]),
  // flat boats of flour going down to Philadelphia, and rafts of pine from the upper river
  boats('flatboats', 1762, 1832, 'lighter', [[-180, 2, 1.57], [230, -3, 1.6]]),
  boats('rowing', 1880, 1940, 'rowing', [[330, 4, 1.2], [398, 9, 1.9], [-330, -3, 1.5]]),
  boats('launches', 1950, undefined, 'launch', [[-420, 3, 1.5], [760, -4, 1.7]]),
  {
    id: 'floodwall',
    since: 1962,
    build(b, ground) {
      const L = new Layers();
      const C = L.of(0xb9b5a8);
      const D = L.of(tint(0xb9b5a8, -0.06));
      const H = 1.7;
      const T = 0.22;
      const gap = (x: number) => Math.abs(x) < 9.5 || Math.abs(x + 250) < 9;
      for (let i = 0; i + 1 < wallLine.length; i++) {
        const [a, c] = [wallLine[i], wallLine[i + 1]];
        if (gap((a[0] + c[0]) / 2) || gap(a[0]) || gap(c[0])) continue;
        const k = Math.hypot(c[0] - a[0], c[1] - a[1]);
        const [nx, nz] = [((c[1] - a[1]) / k) * T, (-(c[0] - a[0]) / k) * T];
        const p = (q: P2, s: number, y: number): [number, number, number] => [q[0] + nx * s, Math.max(-0.2, ground(q[0], q[1])) + y, q[1] + nz * s];
        C.quad(p(c, 1, -0.8), p(a, 1, -0.8), p(a, 1, H), p(c, 1, H));
        C.quad(p(a, -1, -0.8), p(c, -1, -0.8), p(c, -1, H), p(a, -1, H));
        D.quad(p(a, 1, H), p(a, -1, H), p(c, -1, H), p(c, 1, H));
        C.quad(p(a, -1, -0.8), p(a, 1, -0.8), p(a, 1, H), p(a, -1, H));
        C.quad(p(c, 1, -0.8), p(c, -1, -0.8), p(c, -1, H), p(c, 1, H));
      }
      // the two storm drains through it, with their flap gates
      for (const q of stations(wallLine, 150, 70)) {
        const f = frame(q.x, ground(q.x, q.z), q.z, q.yaw);
        L.box(0x4a5054, f, -0.5, 0.5, -0.6, 0.5, -0.7, 0.7);
      }
      L.add(b);
    },
  },
];
export const WALL = wallLine;
