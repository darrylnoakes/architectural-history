import type { Lineage, Plot } from '@ah/kit';
import home from '../lineages/home';
import quarter from '../lineages/quarter';
import mansion from '../lineages/mansion';
import temple from '../lineages/temple';
import church from '../lineages/church';
import monastery from '../lineages/monastery';
import mosque from '../lineages/mosque';
import tomb from '../lineages/tomb';
import citadel from '../lineages/citadel';
import gate from '../lineages/gate';
import market from '../lineages/market';
import hall from '../lineages/hall';
import theatre from '../lineages/theatre';
import bath from '../lineages/bath';
import water from '../lineages/water';
import harbour from '../lineages/harbour';
import works from '../lineages/works';
import farm from '../lineages/farm';
import inn from '../lineages/inn';
import school from '../lineages/school';
import station from '../lineages/station';
import bridge from '../lineages/bridge';

/*
 * What ground each building really takes, and in which years a plot is taken. A plot's own size is its lineage's; the
 * stages that stand alone are larger or smaller than that. The house rows (plots.ts) and the scenery (taken.ts) both
 * ask here.
 */
export const LINEAGES: Record<string, Lineage> = Object.fromEntries([home, quarter, mansion, temple, church, monastery, mosque, tomb, citadel, gate, market, hall, theatre, bath, water, harbour, works, farm, inn, school, station, bridge].map((l) => [l.id, l]));

/** Stages that are larger than their lineage's plot, or much smaller: the ground each really takes. */
const SIZE: Record<string, [number, number]> = {
  'citadel-shrine': [14, 12], 'podium-temple': [28, 60], 'apsidal-temple': [24, 40], 'tiled-house-of-hera': [24, 44],
  'martyr-basilica': [46, 118], 'cross-in-square': [15, 18], 'cloisonne-church': [18, 20], 'moerbeke-church': [18, 20], 'low-church': [14, 19],
  'latin-cloister': [40, 44], 'great-tholos': [26, 52],
  'forum-arch': [22, 9], 'south-stoa': [82, 26], supermarket: [40, 34],
  'house-of-tiles': [21, 32], 'hypostyle-hall': [36, 40], 'julian-basilica': [36, 40], 'konak-house': [35, 35], 'kapodistrias-barracks': [60, 50], 'town-hall': [35, 34], prefecture: [36, 35],
  'rock-theatre': [44, 40], 'great-theatre': [90, 80], 'roman-theatre': [90, 80], odeion: [64, 58], 'summer-cinema': [30, 34], 'culture-hall': [35, 39],
  stadium: [44, 200], 'late-bath': [17, 15], 'byzantine-bath': [11, 18], hammam: [22, 15],
  'citadel-cistern': [20, 13], aqueduct: [60, 6], 'hadji-fountain': [30, 17],
  dragway: [60, 12], 'ship-sheds': [30, 40], canal: [60, 40],
  'motorway-viaduct': [32, 60], 'suburban-station': [60, 26], 'posting-station': [32, 24],
  'villa-farm': [60, 50], 'sanctuary-guest-house': [39, 39], 'roman-tavern': [20, 17], 'kafeneio-hotel': [22, 23], 'xenia-hotel': [63, 29],
  'courtyard-mosque': [22, 26],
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
