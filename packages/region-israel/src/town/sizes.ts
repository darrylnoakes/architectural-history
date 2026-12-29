import type { Lineage, Plot } from '@ah/kit';
import bath from '../lineages/bath';
import bridge from '../lineages/bridge';
import church from '../lineages/church';
import farm from '../lineages/farm';
import fort from '../lineages/fort';
import gate from '../lineages/gate';
import hall from '../lineages/hall';
import home from '../lineages/home';
import inn from '../lineages/inn';
import market from '../lineages/market';
import mosque from '../lineages/mosque';
import quarter from '../lineages/quarter';
import school from '../lineages/school';
import station from '../lineages/station';
import synagogue from '../lineages/synagogue';
import temple from '../lineages/temple';
import tomb from '../lineages/tomb';
import villa from '../lineages/villa';
import water from '../lineages/water';
import works from '../lineages/works';

/*
 * What ground each building really takes, and in which years a plot is taken. A plot's own size is its
 * lineage's; the stages that stand alone are larger or smaller than that. The house rows (plots.ts) and the
 * scenery (taken.ts) both ask here.
 */
export const LINEAGES: Record<string, Lineage> = Object.fromEntries([home, quarter, villa, temple, synagogue, church, mosque, tomb, gate, fort, water, bridge, market, inn, works, farm, hall, bath, school, station].map((l) => [l.id, l]));

/** Stages that are larger than their lineage's plot, or much smaller: the ground each really takes. */
const SIZE: Record<string, [number, number]> = {
  'balcony-block': [18, 20], 'wall-houses': [30, 17], 'colony-street': [43.6, 34], 'railway-bungalows': [44, 33], 'transit-camp': [60, 44], 'walkup-estate': [60, 46], 'slab-estate': [56, 40], 'renewal-tower': [50, 44],
  'grove-mansion': [40, 41], 'garden-villa': [44, 40], 'podium-temple': [28, 39],
  'colony-synagogue': [24, 32], 'estate-synagogues': [36, 26], 'concrete-synagogue': [34, 34],
  'friars-hospice': [40, 36], 'latin-church': [44, 40], 'crossroads-mosque': [31, 29],
  'roman-mausoleum': [17, 19], 'domed-shrine': [26, 28], 'war-cemetery': [60, 44], 'soldiers-cemetery': [49, 40],
  'casemate-fort': [40, 41], 'crusader-keep': [44, 41], 'road-fort': [56, 56], 'road-tower': [18, 16], 'police-fort': [72, 60],
  'arched-cistern': [30, 30], 'grove-well': [34, 34], 'colony-tower': [20, 20], 'pumping-station': [50, 40],
  'girder-bridge': [15, 48], 'motorway-bridge': [34, 60], 'rail-viaduct': [16, 64],
  'market-hall': [40, 34], 'shopping-centre': [44, 40], mall: [80, 66],
  'coach-hotel': [40, 33], 'garden-hotel': [34, 30], 'post-khan': [38, 40],
  'colony-winery': [58, 43], factory: [70, 50],
  'village-farm': [40, 40], 'templer-farm': [44, 37], 'training-farm': [44, 40], stockade: [85, 70], 'kibbutz-farm': [85, 70],
  'basilica-hall': [32, 48], 'governors-palace': [48, 47], saraya: [36, 30], 'town-hall': [50, 44],
  cinema: [26, 40], 'culture-house': [50, 44], 'sports-centre': [60, 50],
  'fountain-school': [22, 16], 'mission-school': [36, 32], 'colony-school': [32, 30], 'government-school': [44, 34], 'estate-school': [56, 46], library: [46, 40],
  'railway-station': [50, 34], junction: [76, 56], 'bus-station': [44, 40], 'fast-station': [84, 50],
};
export const sizeOf = (lineage: string, stage: string): [number, number] => SIZE[stage] ?? LINEAGES[lineage].plotSize;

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

/** A rectangle of ground turned as a plot is. */
export interface Block {
  x: number;
  z: number;
  /** Half sizes along its own two axes, and its turn. */
  w: number;
  d: number;
  cos: number;
  sin: number;
}
export const block = (x: number, z: number, w: number, d: number, rotY: number): Block => ({ x, z, w: w / 2, d: d / 2, cos: Math.cos(rotY), sin: Math.sin(rotY) });
/** Whether two of them share ground, with a margin of `m` metres (less than 0 lets them overlap a little). */
export function meet(a: Block, c: Block, m = 0): boolean {
  for (const p of [a, c])
    for (const [ux, uz] of [[p.cos, -p.sin], [p.sin, p.cos]]) {
      const reach = [a, c].reduce((t, q) => t + q.w * Math.abs(q.cos * ux - q.sin * uz) + q.d * Math.abs(q.sin * ux + q.cos * uz), 0);
      if (Math.abs((a.x - c.x) * ux + (a.z - c.z) * uz) >= reach + m) return false;
    }
  return true;
}
/** The lengths of a road as rectangles, `half` metres to each side. */
export const strips = (pts: [number, number][], half: number): Block[] =>
  pts.slice(1).map(([bx, bz], i) => {
    const [ax, az] = pts[i];
    return block((ax + bx) / 2, (az + bz) / 2, Math.hypot(bx - ax, bz - az), half * 2, Math.atan2(-(bz - az), bx - ax));
  });
