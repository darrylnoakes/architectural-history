import type { Lineage, Plot } from '@ah/kit';
import { CHANNELS } from './water';
import { highways, relief } from './highway';
import { HSR } from './railway';
import { OUT } from './plan';
import { rivers } from './river';
import { roads } from './roads';

/*
 * Which ground outside the walls is taken, and in which years, so that the houses, trees and ponds of the site keep off
 * the plots, the roads, the railways and the water.
 */
type P2 = readonly [number, number];
interface Taken {
  x: number;
  z: number;
  w: number;
  d: number;
  cos: number;
  sin: number;
  from: number;
  to: number;
  /** Kept clear of houses and woods, but a tree of a yard may stand there. */
  soft?: boolean;
}
const list: Taken[] = [];
const add = (x: number, z: number, w: number, d: number, rot: number, from: number, to: number, soft = false) => {
  list.push({ x, z, w: w / 2, d: d / 2, cos: Math.cos(rot), sin: Math.sin(rot), from, to, soft });
};
const box = (x0: number, x1: number, z0: number, z1: number, from: number, to = Infinity) => add((x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0, 0, from, to);
const strip = (pts: readonly P2[], half: number, from = -Infinity, to = Infinity): void => {
  for (let i = 0; i + 1 < pts.length; i++) {
    const [[ax, az], [bx, bz]] = [pts[i], pts[i + 1]];
    add((ax + bx) / 2, (az + bz) / 2, Math.hypot(bx - ax, bz - az) + half * 0.8, half * 2, Math.atan2(-(bz - az), bx - ax), from, to);
  }
};
/** Keeps a place for something the site lays out. */
export const place = (x: number, z: number, w: number, d: number, rot: number, from: number, to = Infinity) => {
  add(x, z, w, d, rot, from, to);
  return { x, z, w, d, rot, from, to };
};

/** Buildings larger than their lineage's plot: half the width and half the depth, by the start of the plot's id. */
const OVERSIZE: [string, number, number][] = [
  ['home-tower', 15, 15], ['home-walkup', 16.6, 10.4], ['station-coach', 23, 15], ['station-high-speed', 45, 26], ['market-mall', 35, 30], ['temple-new', 30, 40.5], ['stage-arts', 28, 25.5], ['yamen-civic', 40, 30],
  ['silk-filature', 25, 18.6], ['silk-state', 25, 20.3], ['silk-park', 30.3, 20.5], ['lane-unit', 22, 7], ['lane-estate', 22, 15], ['lane-village', 24, 18.4], ['farm-commune', 22, 18], ['inn-tower', 18, 18],
  ['school-mission', 24, 24], ['school-big-roof', 26, 20], ['stage-club', 22, 20], ['station-railway', 24, 14], ['silk-township', 24, 20], ['mansion-villa', 15, 16], ['mansion-lake', 16, 18],
];
/** Called once by the site with its plots (taken from there, so that this file does not import the plots and they it). */
export function takePlots(plots: Plot[], lineages: Lineage[], years: (p: Plot, l: Lineage) => [number, number]): void {
  for (const p of plots) {
    const l = lineages.find((k) => k.id === p.lineage);
    if (!l) continue;
    const big = OVERSIZE.find(([id]) => p.id.startsWith(id));
    const [w, d] = big ? [big[1] * 2, big[2] * 2] : l.plotSize;
    const [from, to] = years(p, l);
    add(p.x, p.z, Math.max(w, l.plotSize[0] * 0.8), Math.max(d, l.plotSize[1] * 0.8), p.rotY, from, to);
  }
}

const HALF = { main: 6.2, lane: 4.6, path: 2.6, highway: 9 };
for (const r of roads) strip(r.pts, HALF[r.kind], r.since, r.until);
for (const c of CHANNELS) box(c.dig.x0 - 2, c.dig.x1 + 2, c.dig.z0 - 2, c.dig.z1 + 2, c.since ?? -Infinity);
// the walled city is laid out by its own files
box(-212, 212, -257, 237, -514);
box(-1500, 1500, OUT.railZ[1] - 6.5, OUT.railZ[0] + 5, 1904);
box(-1500, 1500, HSR.z0 - 3, HSR.z1 + 3, 2009);
// the square of the civic centre, and the lake of the new district
box(430, 510, -70, -38, 2006);
box(462, 628, 72, 193, 2005);

// the roads of each age: circles along them, on a grid
const CELL = 40;
const key = (i: number, j: number) => i * 4096 + j;
const works = [...highways].map(([from, plan]) => {
  const grid = new Map<number, { x: number; z: number; r: number }[]>();
  for (const c of plan.clearings(relief, 3))
    for (let i = Math.floor((c.x - c.r - 16) / CELL); i <= Math.floor((c.x + c.r + 16) / CELL); i++)
      for (let j = Math.floor((c.z - c.r - 16) / CELL); j <= Math.floor((c.z + c.r + 16) / CELL); j++) {
        const g = grid.get(key(i, j));
        if (g) g.push(c);
        else grid.set(key(i, j), [c]);
      }
  return { from: from as number, grid };
});
const until = (i: number) => works[i + 1]?.from ?? Infinity;
/** Whether a place lies within `m` metres of the highways at any time in some years. */
export const onHighway = (x: number, z: number, m = 0, from = -Infinity, to = Infinity): boolean =>
  works.some((w, i) => w.from < to && until(i) > from && (w.grid.get(key(Math.floor(x / CELL), Math.floor(z / CELL))) ?? []).some((c) => Math.hypot(c.x - x, c.z - z) < c.r + m));

const hit = (t: Taken, x: number, z: number, m: number): boolean => {
  const [dx, dz] = [x - t.x, z - t.z];
  return Math.abs(dx * t.cos - dz * t.sin) < t.w + m && Math.abs(dx * t.sin + dz * t.cos) < t.d + m;
};
const meet = (a: Taken, c: Taken, m: number): boolean => {
  for (const p of [a, c])
    for (const [ux, uz] of [[p.cos, -p.sin], [p.sin, p.cos]]) {
      const reach = [a, c].reduce((t, q) => t + q.w * Math.abs(q.cos * ux - q.sin * uz) + q.d * Math.abs(q.sin * ux + q.cos * uz), 0);
      if (Math.abs((a.x - c.x) * ux + (a.z - c.z) * uz) >= reach + m) return false;
    }
  return true;
};

/** For a stretch of years, whether a point has `m` metres of free ground round it. */
export const freeIn = (from: number, to: number): ((x: number, z: number, m: number) => boolean) => {
  const here = list.filter((t) => t.from < to && t.to > from);
  return (x, z, m) => rivers.edge(x, z) > m + 1.5 && !onHighway(x, z, m, from, to) && !here.some((t) => hit(t, x, z, m));
};

/** How long a lot may stand from a given year: until something else takes its ground, or null if it is taken already. */
export function lotUntil(x: number, z: number, w: number, d: number, rot: number, from: number, water = 5): number | null {
  const me: Taken = { x, z, w: w / 2, d: d / 2, cos: Math.cos(rot), sin: Math.sin(rot), from, to: Infinity };
  let end = Infinity;
  for (const t of list) {
    if (t.soft || t.to <= from || t.from >= end) continue;
    // (most are far off)
    const far = t.w + t.d + me.w + me.d;
    if (Math.abs(t.x - x) > far || Math.abs(t.z - z) > far || !meet(me, t, -0.2)) continue;
    if (t.from <= from) return null;
    end = t.from;
  }
  for (const u of [-1, 0, 1]) for (const v of [-1, 0, 1]) {
    const [lx, lz] = [(u * w) / 2, (v * d) / 2];
    const [px, pz] = [x + me.cos * lx + me.sin * lz, z - me.sin * lx + me.cos * lz];
    if (rivers.edge(px, pz) < water) return null;
    works.forEach((k, i) => {
      if (k.from < end && until(i) > from && onHighway(px, pz, 0, k.from, k.from + 0.5)) end = Math.min(end, k.from);
    });
  }
  return end > from ? end : null;
}
/** Take the ground of a lot, for good or for a time. */
export const take = (x: number, z: number, w: number, d: number, rot: number, from: number, to: number): void => add(x, z, w, d, rot, from, to);
