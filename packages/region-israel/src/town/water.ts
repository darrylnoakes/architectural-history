import { P, mix, type Builder, type SiteProp, type Vec3 } from '@ah/kit';
import { CROSSINGS, RIVER_HALF, X, riverZ } from './plan';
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
function bed(b: Builder, x0: number, x1: number, step: number): void {
  const [G, D] = [new Bag(), new Bag()];
  const n = Math.max(1, Math.round((x1 - x0) / step));
  const sec = (x: number): Vec3[] => {
    // (near a crossing the thread runs as the plot's own does)
    const calm = Math.min(1, ...CROSSINGS.map((c) => Math.max(0, (Math.abs(x - c) - 10) / 30)));
    const t = 0.8 * Math.sin((x - Math.round(x / 400) * 400) * 0.4) * (1 - calm) * 0.6 + wander(x) * calm;
    const z = riverZ(x);
    const e = RIVER_HALF + 0.8;
    const h = 0.05 * Math.sin(x * 1.3);
    return ([[-e, -0.98], [t - 1.3, BED + h], [t - 0.3, BED - 0.4], [t + 0.3, BED - 0.4], [t + 1.3, BED - h], [e, -0.98]] as [number, number][]).map(([o, y]) => [x, y, z + o]);
  };
  let p = sec(x0);
  for (let i = 1; i <= n; i++) {
    const q = sec(x0 + ((x1 - x0) * i) / n);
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
    for (let x = -640; x < 640; x += 9) {
      const [k, h, s] = [r(), r(), r() < 0.5 ? 1 : -1];
      const px = x + r() * 7;
      if (k > 0.62 || CROSSINGS.some((c) => Math.abs(px - c) < 27)) continue;
      const pz = riverZ(px) + s * (RIVER_HALF + 1.6 + r() * 1.6);
      if (k < 0.5) lowTree(L, 'bush', px, ground(px, pz), pz, 1.4 + h * 1.6, h);
      else if (s < 0) lowTree(L, 'fig', px, ground(px, pz), pz, 5 + h * 4, h);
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
