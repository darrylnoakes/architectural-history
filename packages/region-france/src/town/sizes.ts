import type { Lineage, Plot } from '@ah/kit';
import abbaye from '../lineages/abbaye';
import atelier from '../lineages/atelier';
import auberge from '../lineages/auberge';
import cathedrale from '../lineages/cathedrale';
import chateau from '../lineages/chateau';
import faubourg from '../lineages/faubourg';
import gare from '../lineages/gare';
import halles from '../lineages/halles';
import hotel from '../lineages/hotel';
import maison from '../lineages/maison';
import pont from '../lineages/pont';
import pouvoir from '../lineages/pouvoir';
import remparts from '../lineages/remparts';
import spectacles from '../lineages/spectacles';
import usine from '../lineages/usine';

/*
 * What ground each building really takes, and in which years. A plot's own size is its lineage's; some stages fill only
 * part of it, and the big boxes of the last fifty years spill over it. The streets' plots, the houses between them and the
 * scenery all ask here.
 */
export const LINEAGES: Record<string, Lineage> = Object.fromEntries([abbaye, atelier, auberge, cathedrale, chateau, faubourg, gare, halles, hotel, maison, pont, pouvoir, remparts, spectacles, usine].map((l) => [l.id, l]));

/** Stages that do not fill their plot, or overrun it: [left, right, back, front] of its middle. */
const SIZE: Record<string, [number, number, number, number]> = {
  'cathedral-group': [-17, 17, -40, 33], 'carolingian-cathedral': [-17, 17, -40, 33],
  'frankish-palace': [-32, 22, -31, 22],
  intendance: [-1, 22, -15, 22], prefecture: [0, 22, -15, 22], 'cite-administrative': [0, 22, -22, 22], 'civic-centre': [0, 22, -20, 22],
  'concrete-market': [-17, 17, -16, 16], hypermarket: [-21, 13, -11, 14], 'zone-commerciale': [-31, 31, -23, 23], 'market-today': [-17, 17, -19, 19],
  'potters-quarter': [-18, 18, -15, 11], 'drapers-works': [-18, 18, -17, 11], 'spinning-mill': [-18, 18, -16, 11], 'iron-frame-mill': [-18, 18, -24, 11], 'concrete-workshop': [-18, 18, -19, 11],
  tissage: [-20, 21, -14, 15], 'tissage-reconstruit': [-20, 20, -14, 18], 'zone-artisanale': [-20, 20, -14, 20], 'plateforme-logistique': [-34, 32, -22, 29],
  'jeu-de-paume': [-20, 20, -7, 7], 'grand-theatre': [-12, 12, -16, 18], museum: [-17, 17, -14, 16], cirque: [-16, 16, -17, 18], 'carnegie-library': [-14, 14, -14, 13], 'maison-de-la-culture': [-18, 18, -18, 13],
  'gare-tgv': [-36, 36, -12, 13],
  'vauban-gate': [-15, 15, -8, 17],
};
export const boxOf = (lineage: string, stage: string): [number, number, number, number] => {
  const [w, d] = LINEAGES[lineage].plotSize;
  return SIZE[stage] ?? [-w / 2, w / 2, -d / 2, d / 2];
};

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
/** A block given by the edges of its box about a point. */
export const boxed = (x: number, z: number, [x0, x1, z0, z1]: [number, number, number, number], rotY: number): Block => {
  const [c, s, u, v] = [Math.cos(rotY), Math.sin(rotY), (x0 + x1) / 2, (z0 + z1) / 2];
  return { x: x + u * c + v * s, z: z - u * s + v * c, w: (x1 - x0) / 2, d: (z1 - z0) / 2, cos: c, sin: s };
};
/** Whether two of them share ground, with a margin of `m` metres (less than 0 lets them overlap a little). */
export function meet(a: Block, c: Block, m = 0): boolean {
  const [ex, ez] = [a.x - c.x, a.z - c.z];
  const far = Math.hypot(a.w, a.d) + Math.hypot(c.w, c.d) + m;
  if (ex * ex + ez * ez > far * far) return false;
  for (const p of [a, c])
    for (const [ux, uz] of [[p.cos, -p.sin], [p.sin, p.cos]]) {
      const reach = (q: Block) => q.w * Math.abs(q.cos * ux - q.sin * uz) + q.d * Math.abs(q.sin * ux + q.cos * uz);
      if (Math.abs(ex * ux + ez * uz) >= reach(a) + reach(c) + m) return false;
    }
  return true;
}
/** The lengths of a road as rectangles, `half` metres to each side. */
export const strips = (pts: [number, number][], half: number, out = half): Block[] =>
  pts.slice(1).map(([bx, bz], i) => {
    const [ax, az] = pts[i];
    const len = Math.hypot(bx - ax, bz - az);
    const [nx, nz] = [-(bz - az) / len, (bx - ax) / len];
    const m = (half - out) / 2;
    return block((ax + bx) / 2 + nx * m, (az + bz) / 2 + nz * m, len + 0.4, half + out, Math.atan2(-(bz - az), bx - ax));
  });
