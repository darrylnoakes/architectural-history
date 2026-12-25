import { P, type BuildingDef } from '@ah/kit';

/** Placeholder so the gallery finds the India region before its exemplar is written. */
export const sandstonePavilion: BuildingDef = {
  id: 'sandstone-pavilion',
  name: 'Placeholder',
  style: 'none',
  date: 'none',
  summary: 'A box. It is replaced by the India exemplar.',
  materials: ['stone'],
  lookFor: [],
  build(b) {
    b.box(4, 3, 4, P.oak, { at: [0, 0, 0] });
  },
};
