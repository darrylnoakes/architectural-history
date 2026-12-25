import { P, type BuildingDef } from '@ah/kit';

/** Placeholder so the gallery finds the Japan region before its exemplar is written. */
export const shoinHouse: BuildingDef = {
  id: 'shoin-house',
  name: 'Placeholder',
  style: 'none',
  date: 'none',
  summary: 'A box. It is replaced by the Japan exemplar.',
  materials: ['timber'],
  lookFor: [],
  build(b) {
    b.box(4, 3, 4, P.oak, { at: [0, 0, 0] });
  },
};
