import { P, type BuildingDef } from '@ah/kit';

/** Placeholder. It is replaced by the India kit demos. */
export const domeFormsDemo: BuildingDef = {
  id: 'dome-forms-demo',
  name: 'Placeholder',
  style: 'none',
  date: 'none',
  summary: 'A box. It is replaced by the India kit demos.',
  materials: ['stone'],
  lookFor: [],
  build(b) {
    b.box(4, 3, 4, P.oak, { at: [0, 0, 0] });
  },
};
