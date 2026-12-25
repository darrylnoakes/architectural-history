import type { Site } from '@ah/kit';

/*
 * A placeholder: level ground and a straight river along x. The town planner replaces it (see "The town
 * plan" in docs/LINEAGES-india.md). World axes: +x east, +z south; the old town is on the north bank.
 */
export const site: Site = {
  centre: [0, 0],
  radius: 400,
  river: { z: () => 0, half: 24 },
  relief: () => 0,
  roads: [],
  squares: [],
  trees: [
    { kind: 'round', share: 5 },
    { kind: 'bush', share: 3 },
  ],
  props: [],
};
