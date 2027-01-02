export * from './types';
export * from './palette';
export * from './rng';
export * from './builder';
export * from './chinese';
export * from './japanese';
export * from './indian';
export * from './egyptian';
export * from './levantine';
export * from './greek';
export * from './noise';
export * from './props';
export * from './japanese-props';
export * from './indian-props';
export * from './egyptian-props';
export * from './levantine-props';
export * from './greek-props';
export * from './circuit';
export * from './cut';
export * from './night';
export * from './ruin';

import { Builder, type Built } from './builder';
import { makeRuin, type RuinOpts } from './ruin';
import type { BuildingDef } from './types';

/** The year of the latest of a building's revisions made by `year`, or -Infinity if it is still as built. */
export function revisionYear(def: BuildingDef, year: number): number {
  let at = -Infinity;
  for (const r of def.revisions ?? []) if (r.year <= year && r.year > at) at = r.year;
  return at;
}

/**
 * Build a building definition into a ready-to-add THREE.Group. `cutaway` is for buildings that can
 * open themselves up to show the inside: on by default, off for the townscape. `year` picks which of
 * its `revisions` are in force (none by default: the building as first built).
 */
export function construct(def: BuildingDef, seed = 1, variant = 0, cutaway = true, year = -Infinity): Built {
  const b = new Builder(seed, variant, cutaway, revisionYear(def, year));
  def.build(b);
  return b.finish();
}

/**
 * The ruin of a building: what is left of it `years` after it was abandoned (see `ruin.ts`). `year`
 * is when that was, so that it is wrecked with the revisions it had by then.
 */
export function constructRuin(def: BuildingDef, seed = 1, variant = 0, year = -Infinity, opts: Omit<RuinOpts, 'materials' | 'seed'> = {}): Built {
  const b = new Builder(seed, variant, false, revisionYear(def, year));
  def.build(b);
  const plan = b.ruinPlan();
  const whole = b.finish();
  const ruin = makeRuin(plan, whole, { ...opts, materials: def.materials, seed });
  whole.object.traverse((o) => (o as { geometry?: { dispose(): void } }).geometry?.dispose());
  return ruin;
}
