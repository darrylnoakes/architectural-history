import { P, type BuildingDef } from '@ah/kit';

/** Placeholder: the exemplar for the China region is written here. */
export const jiangnanHall: BuildingDef = {
  id: 'jiangnan-hall',
  name: 'Three-bay hall',
  style: 'Ming, Jiangnan',
  date: 'c. 1550',
  summary: 'Placeholder.',
  materials: ['timber'],
  lookFor: [],
  build(b) {
    b.box(10, 4, 7, P.white);
  },
};

// TEMPORARY while the preview server has not seen kit-demo.ts (remove before finishing)
export * from './kit-demo';
