import type { Site } from '@ah/kit';

/*
 * A placeholder: level ground with the river running along z = 0, wide enough for the bridge plots
 * (channel z -8 to 8). The planner replaces it with the lake shore, the castle hill, the streets and
 * the scenery; see "The town plan" in docs/LINEAGES-japan.md. World axes: +x east, +z south.
 */
export const site: Site = {
  centre: [0, 0],
  radius: 600,
  river: { z: () => 0, half: 8 },
  relief: () => 0,
  roads: [],
  squares: [],
  trees: [
    { kind: 'round', share: 3 },
    { kind: 'pine', share: 3 },
    { kind: 'conifer', share: 3 },
    { kind: 'bush', share: 1 },
  ],
  props: [],
};
