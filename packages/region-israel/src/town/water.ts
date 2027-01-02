import { P, mix, type Builder, type SiteProp, type Vec3 } from '@ah/kit';
import { CROSSINGS, X, field } from './plan';
import { Bag, Layers, lowTree, rng } from './small';
import { ground } from './plan';

/*
 * The wadi's bed. The engine fills the whole channel with water at y -1.2; for most of the year a wadi of the plain is
 * a bed of gravel with a thread of water in it, so a sheet of gravel covers it but for the thread. The bridges' plots
 * lay their own length of bed, and before they are built a dated piece lies there.
 */
const BED = -1.05;
const GRAVEL = P.wadiGravel;
const DAMP = mix(P.wadiGravel, P.mud, 0.35);
const wander = (x: number) => 1.7 * Math.sin(x * 0.047) + 0.8 * Math.sin(x * 0.4);
const C = field.courses[0];
/** A section of the bed at a point of its line, from its north side to its south side. */
function section(x: number, z: number, dx: number, dz: number, half: number): Vec3[] {
  // (near a crossing the thread runs as the plot's own does)
  const calm = Math.min(1, ...CROSSINGS.map((c) => Math.max(0, (Math.abs(x - c) - 10) / 30)));
  const t = 0.8 * Math.sin((x - Math.round(x / 400) * 400) * 0.4) * (1 - calm) * 0.6 + wander(x) * calm * (half / 6);
  const e = half + 0.8;
  const h = 0.05 * Math.sin(x * 1.3);
  return ([[-e, -0.98], [t - 1.3, BED + h], [t - 0.3, BED - 0.4], [t + 0.3, BED - 0.4], [t + 1.3, BED - h], [e, -0.98]] as [number, number][]).map(([o, y]) => [x + dz * o, y, z - dx * o]);
}
/** The bed between two places of the wadi, given by their x. */
function bed(b: Builder, x0: number, x1: number, step: number): void {
  const [G, D] = [new Bag(), new Bag()];
  const at = (x: number): Vec3[] => {
    let i = 0;
    while (i < C.n - 2 && C.x[i + 1] > x) i++; // (it flows west)
    const t = Math.min(1, Math.max(0, (x - C.x[i]) / (C.x[i + 1] - C.x[i] || 1)));
    const on = (a: Float64Array) => a[i] + (a[i + 1] - a[i]) * t;
    return section(x, on(C.z), on(C.dx), on(C.dz), on(C.half));
  };
  const places = [x0];
  let last = x0;
  for (let i = C.n - 1; i >= 0; i--) if (C.x[i] > last + 0.2 && C.x[i] < x1 - 0.2 && (Math.hypot(C.x[i] - last, 0) > step * Math.abs(C.dx[i]))) places.push((last = C.x[i]));
  places.push(x1);
  let p = at(places[0]);
  for (const x of places.slice(1)) {
    const q = at(x);
    for (const [k, T] of [[0, G], [1, D], [3, D], [4, G]] as const) T.quad(p[k], p[k + 1], q[k + 1], q[k]);
    p = q;
  }
  G.add(b, GRAVEL);
  D.add(b, DAMP);
}
/** Half the length of bed that each bridge's plot lays, less the last metre and a half, which sinks under this one. */
const GAP = { trunk: 7.3, rail: 5.3, motorway: 15.3, fast: 6.3 };
const FAR = 1500;
const gap = (id: string, x: number, half: number, until: number): SiteProp => ({ id: `water-bed-${id}`, until, build: (b) => bed(b, x - half, x + half, 4) });

/** Oleander, tamarisk and plane along the banks. */
const thicket: SiteProp = {
  id: 'slopes-wadi-thicket',
  build(b) {
    const [L, r] = [new Layers(), rng(41)];
    for (let s = field.along(660, -300); s < field.along(-660, -318); s += 8) {
      const [k, h, side, e] = [r(), r(), r() < 0.5 ? 1 : -1, r()];
      if (k > 0.66) continue;
      const { x, z } = field.beside(s + e * 6, side as 1 | -1, 2 + e * 2.6);
      if (CROSSINGS.some((c) => Math.abs(x - c) < 30)) continue;
      if (k < 0.5) lowTree(L, 'bush', x, ground(x, z), z, 1.4 + h * 1.6, h);
      else if (z < -290) lowTree(L, h < 0.5 ? 'fig' : 'street', x, ground(x, z), z, 5 + h * 4, h);
    }
    L.add(b);
  },
};
export const waterProps: SiteProp[] = [
  {
    id: 'water-bed',
    build(b) {
      bed(b, -FAR, -700, 40);
      bed(b, -700, X.fast - GAP.fast, 5);
      bed(b, X.fast + GAP.fast, X.rail - GAP.rail, 5);
      bed(b, X.rail + GAP.rail, X.trunk - GAP.trunk, 5);
      bed(b, X.trunk + GAP.trunk, X.motorway - GAP.motorway, 5);
      bed(b, X.motorway + GAP.motorway, 700, 5);
      bed(b, 700, FAR, 40);
    },
  },
  gap('rail', X.rail, GAP.rail, 1892),
  gap('motorway', X.motorway, GAP.motorway, 1978),
  gap('fast', X.fast, GAP.fast, 2018),
  thicket,
];
