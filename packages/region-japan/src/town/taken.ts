import { riverField } from '@ah/kit';
import { lineages } from '../lineages';
import { plots } from '../plots';
import { builtGround, fieldProps, laid, type Built } from './fields';
import { relief } from './highway';
import { RIVER, shore } from './plan';
import { roads } from './roads';

/*
 * Which ground is taken, and in which years: by plots, streets, moats, railways, highways and filler (`BUILT`), and by
 * the paddies. What the site plants itself asks here.
 */
export const BUILT: Built[] = builtGround(plots, lineages, 2025, roads);
/** The paddies, laid out on what is left. */
export const paddies = fieldProps(BUILT);

const CELL = 48;
type Index = Map<number, Built[]>;
const key = (i: number, j: number) => i * 4096 + j;
function index(list: Built[]): Index {
  const m: Index = new Map();
  for (const r of list) {
    if (r.x0 > 2000 || r.x1 < -400) continue;
    for (let i = Math.floor((r.x0 + 2000) / CELL); i <= Math.floor((r.x1 + 2000) / CELL); i++)
      for (let j = Math.floor((r.z0 + 2000) / CELL); j <= Math.floor((r.z1 + 2000) / CELL); j++) {
        const k = key(i, j);
        const a = m.get(k);
        if (a) a.push(r);
        else m.set(k, [r]);
      }
  }
  return m;
}
const built = index(BUILT);
const farmed = index(laid);
const near = (m: Index, x: number, z: number, r: number): Built[] => {
  const out = new Set<Built>();
  for (const dx of [-r, r]) for (const dz of [-r, r]) for (const q of m.get(key(Math.floor((x + dx + 2000) / CELL), Math.floor((z + dz + 2000) / CELL))) ?? []) if (x + r > q.x0 && x - r < q.x1 && z + r > q.z0 && z - r < q.z1) out.add(q);
  return [...out];
};

const river = riverField(RIVER);
/** Metres from the edge of the water (less than nothing in it). */
export const fromRiver = (x: number, z: number): number => river.at(x, z).e;
export const dryLand = (x: number, z: number, m = 4): boolean => fromRiver(x, z) > m && x > shore(z) + m;

/** The years in which a circle of ground is free of everything, as [from, to] spans; `crops` false leaves the paddies out of it. */
export function freeYears(x: number, z: number, r: number, crops = true): [number, number][] {
  const taken = [...near(built, x, z, r), ...(crops ? near(farmed, x, z, r) : [])].map((q): [number, number] => [q.from, q.to]).sort((a, b) => a[0] - b[0]);
  const out: [number, number][] = [];
  let at = -Infinity;
  for (const [from, to] of taken) {
    if (from > at) out.push([at, from]);
    at = Math.max(at, to);
  }
  if (at < Infinity) out.push([at, Infinity]);
  return out;
}
export const freeIn = (x: number, z: number, r: number, from: number, to: number, crops = true): boolean => freeYears(x, z, r, crops).some(([a, b]) => a <= from && b >= to);
export const height = relief;
