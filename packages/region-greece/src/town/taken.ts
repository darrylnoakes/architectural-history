import { plots } from '../plots';
import { ROCK, X, Z, knoll, riverZ, rock, terrace } from './plan';
import { roads } from './roads';
import { block, sizeOf, stays, strips, type Block } from './sizes';
import { WALLED } from './wallground';

/*
 * What ground is taken, and when. The groves, the fields, the yards and everything strewn about ask here before they
 * are placed, so nothing in the landscape has to be moved when a plot, a road or a wall is.
 */
interface Taken extends Block {
  from: number;
  to: number;
  home?: boolean;
  /** Ground of a grove or a yard: other scenery keeps off it. */
  soft?: boolean;
}
const list: Taken[] = [];
for (const p of plots)
  for (const s of stays(p)) {
    const [w, d] = sizeOf(p.lineage, s.stage);
    list.push({ ...block(p.x, p.z, w, d, p.rotY), from: s.from, to: s.to, home: p.lineage === 'home' || p.lineage === 'farm' || (p.lineage === 'quarter' && s.stage !== 'polykatoikia') });
  }
const HALF = { main: 5.6, lane: 4.4, path: 1.6, highway: 16 };
for (const r of roads) for (const b of strips(r.pts, HALF[r.kind])) list.push({ ...b, w: b.w + HALF[r.kind] * 0.6, from: r.since ?? -Infinity, to: r.until ?? Infinity });
for (const w of WALLED) list.push({ ...w.b, from: w.from, to: w.to });
/** Keeps a piece of ground. */
export const reserve = (x: number, z: number, w: number, d: number, rotY: number, from: number, to: number, soft = false): void => {
  list.push({ ...block(x, z, w, d, rotY), from, to, soft });
};
// the railways and the motorway with their banks
reserve(0, Z.rail, 1500, 9, 0, 1885, Infinity);
reserve(0, Z.suburban, 1500, 16, 0, 2005, Infinity);
reserve(0, Z.suburban, 240, 34, 0, 2005, Infinity);
reserve(0, Z.motorway, 1500, 33, 0, 1969, Infinity);
reserve(0, Z.motorway, 330, 46, 0, 1969, Infinity);
reserve(-385, -160, 100, 100, 0, 2008, Infinity);
reserve(-262, -234, 262, 17, 0, 2008, Infinity);
reserve(-285, -192, 110, 8, 0, 2008, Infinity);
reserve(X.viaduct, 210, 56, 740, 0, 2008, Infinity);
// the main square, and the ground before the great spring
reserve(147.5, -370.5, 47, 36, 0, 1858, Infinity);
reserve(50, -14, 26, 24, 0, -2700, Infinity);

const hit = (t: Taken, x: number, z: number, m: number): boolean => {
  const [dx, dz] = [x - t.x, z - t.z];
  return Math.abs(dx * t.cos - dz * t.sin) < t.w + m && Math.abs(dx * t.sin + dz * t.cos) < t.d + m;
};
/** On the lip of the terrace, or on the sides of the knoll or the rock. */
export const steep = (x: number, z: number): boolean => {
  const t = terrace(x, z);
  const [k, r] = [knoll(x, z), rock(x, z)];
  return (t > 0.02 && t < 0.98 && z < 284) || (t > 0.02 && z > 257 && z < 284) || (k > 0.3 && k < 17.7) || (r > 0.5 && r < ROCK.h - 0.4);
};
/** Which circles of ground are free all through these years. The bed of the torrent and steep slopes never are. */
export const freeIn = (from: number, to: number, o?: { slopes?: boolean; hard?: boolean }): ((x: number, z: number, m: number) => boolean) => {
  const here = list.filter((t) => t.from < to && t.to > from && !(o?.hard && t.soft));
  return (x, z, m) => {
    if (Math.abs(z - riverZ(x)) < 9 + m) return false;
    if (!o?.slopes && (steep(x - m, z) || steep(x + m, z) || steep(x, z - m) || steep(x, z + m))) return false;
    return !here.some((t) => hit(t, x, z, m));
  };
};
/** Is a house or a farm standing within `m` of a point in these years? */
export const nearIn = (from: number, to: number): ((x: number, z: number, m: number) => boolean) => {
  const homes = list.filter((t) => t.home && t.from < to && t.to > from);
  return (x, z, m) => homes.some((t) => hit(t, x, z, m));
};
