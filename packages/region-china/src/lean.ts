import type { Lineage } from '@ah/kit';

/**
 * The town has more than two hundred buildings standing at once, most of them houses of a few types,
 * so the repeated ones are built the lean way (see `Builder.lean`): every plot but the first of its
 * lineage, which is the one shown in the studio. Faces that nothing can see are dropped from all.
 */
export function lean(lineage: Lineage): Lineage {
  return {
    ...lineage,
    stages: lineage.stages.map((s) => ({
      ...s,
      def: {
        ...s.def,
        build(b) {
          b.lean = b.variant !== 0;
          s.def.build(b);
          b.cullHidden();
        },
      },
    })),
  };
}
