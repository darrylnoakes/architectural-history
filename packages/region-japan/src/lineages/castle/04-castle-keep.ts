import type { BuildingDef } from '@ah/kit';
import { castle } from './site';
const s = { style: 'x', date: 'x', summary: 'x', materials: [], lookFor: [] };
export const castleKeep: BuildingDef = { id: 'castle-keep', name: 'x', ...s, revisions: [{ year: 1622, note: 'a' }, { year: 1800, note: 'a' }, { year: 1854, note: 'b' }], build(b) { castle(b, 'edo'); } };
export const castlePark: BuildingDef = { id: 'castle-park', name: 'x', ...s, revisions: [{ year: 1934, note: 'a' }, { year: 1960, note: 'a' }], build(b) { castle(b, 'park'); } };
export const castleMuseum: BuildingDef = { id: 'castle-museum', name: 'x', ...s, revisions: [{ year: 1996, note: 'a' }], build(b) { castle(b, 'museum'); } };
