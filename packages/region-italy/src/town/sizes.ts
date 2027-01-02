import type { Lineage, Plot } from '@ah/kit';
import bridge from '../lineages/bridge';
import duomo from '../lineages/duomo';
import fountain from '../lineages/fountain';
import home from '../lineages/home';
import market from '../lineages/market';
import officina from '../lineages/officina';
import osteria from '../lineages/osteria';
import palazzo from '../lineages/palazzo';
import power from '../lineages/power';
import spectacle from '../lineages/spectacle';
import station from '../lineages/station';
import tenement from '../lineages/tenement';
import walls from '../lineages/walls';
import work from '../lineages/work';

/*
 * What ground each building really takes, and in which years. The houses between the plots (fabric.ts), the gardens
 * and everything strewn about (taken.ts) ask here.
 */
export const LINEAGES: Record<string, Lineage> = Object.fromEntries([home, tenement, palazzo, duomo, power, market, work, officina, bridge, spectacle, osteria, walls, station, fountain].map((l) => [l.id, l]));

/** Stages larger than their lineage's plot: [width, front (+z), back (-z)] from the plot's middle. */
const SIZE: Record<string, [number, number, number]> = {
  'villette-a-schiera': [18, 12.5, 9], 'cooperative-flats': [26, 10.6, 8], 'centro-commerciale': [78, 31.6, 24], capannone: [41, 21.5, 14], 'logistics-hub': [64, 29.6, 22],
  'glass-factory': [37, 12, 12], 'bastion-gate': [31, 23, 8], 'hydro-plant': [38, 14, 11],
};
/** Width of a stage, and how far it reaches before and behind its plot's middle. */
export function sizeOf(lineage: string, stage: string): { w: number; front: number; back: number } {
  const s = SIZE[stage];
  if (s) return { w: s[0], front: s[1], back: s[2] };
  const [w, d] = LINEAGES[lineage].plotSize;
  return { w, front: d / 2, back: d / 2 };
}

export interface Stay {
  stage: string;
  from: number;
  to: number;
}
/** What stands on a plot, and when, its ruins included. This follows `plotSchedule` in the engine. */
export function stays(plot: Plot): Stay[] {
  const stages = LINEAGES[plot.lineage].stages;
  const lag = plot.lag ?? 0;
  const list: { i: number; from: number }[] = [];
  for (let i = 0; i < stages.length; i++) {
    const st = stages[i];
    if (plot.skip?.includes(st.def.id)) continue;
    const window = (st.builtUntil ?? stages[i + 1]?.from ?? 2025) - st.from;
    let from = Math.round(st.from + (i === 0 && plot.since === undefined ? 0 : lag * Math.max(0, window)));
    if (plot.since !== undefined && from < plot.since) continue;
    const prev = list[list.length - 1];
    if (prev) {
      const end = stages[prev.i].end;
      if (end?.fate === 'renew') from = Math.max(st.from, Math.min(from, end.year));
      if (from <= prev.from) continue;
    }
    if (st.end && st.end.fate !== 'renew' && st.end.year <= from) continue;
    list.push({ i, from });
    if (st.def.id === plot.keep) break;
  }
  return list.flatMap(({ i, from }, k): Stay[] => {
    const end = stages[i].end;
    let to = list[k + 1]?.from ?? Infinity;
    if (end && end.fate === 'cleared') to = Math.min(to, end.year);
    if (end && end.fate === 'ruin' && plot.ruinFor !== undefined) to = Math.min(to, end.year + plot.ruinFor);
    if (plot.struck?.cleared !== undefined && plot.struck.year >= from && plot.struck.year < to) to = Math.min(to, plot.struck.cleared);
    to = Math.min(to, plot.until ?? Infinity);
    return to > from ? [{ stage: stages[i].def.id, from, to }] : [];
  });
}

/** A rectangle of ground turned as a plot is: half sizes along its own two axes, and its turn. */
export interface Block {
  x: number;
  z: number;
  w: number;
  d: number;
  cos: number;
  sin: number;
}
export const block = (x: number, z: number, w: number, d: number, rotY: number): Block => ({ x, z, w: w / 2, d: d / 2, cos: Math.cos(rotY), sin: Math.sin(rotY) });
/** Whether two of them share ground, with a margin of `m` metres (less than 0 lets them overlap a little). */
export function meet(a: Block, c: Block, m = 0): boolean {
  const reach = Math.hypot(a.w, a.d) + Math.hypot(c.w, c.d) + m;
  if (Math.abs(a.x - c.x) > reach || Math.abs(a.z - c.z) > reach) return false;
  for (const p of [a, c])
    for (const [ux, uz] of [[p.cos, -p.sin], [p.sin, p.cos]]) {
      const r = (q: Block) => q.w * Math.abs(q.cos * ux - q.sin * uz) + q.d * Math.abs(q.sin * ux + q.cos * uz);
      if (Math.abs((a.x - c.x) * ux + (a.z - c.z) * uz) >= r(a) + r(c) + m) return false;
    }
  return true;
}
/** The lengths of a road as rectangles, `half` metres to each side. */
export const strips = (pts: [number, number][], half: number): Block[] =>
  pts.slice(1).map(([bx, bz], i) => {
    const [ax, az] = pts[i];
    return block((ax + bx) / 2, (az + bz) / 2, Math.hypot(bx - ax, bz - az), half * 2, Math.atan2(-(bz - az), bx - ax));
  });
