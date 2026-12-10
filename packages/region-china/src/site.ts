import type { Site } from '@ah/kit';

/**
 * The ground the town stands on. A placeholder: flat ground at water level and nothing else, so the
 * region type-checks and the gallery can show its buildings. The town planner replaces it with the
 * walled city, its moat, the Grand Canal and the canals and streets inside (see "The town plan" in
 * docs/LINEAGES-china.md). World axes: +x east, +z south.
 */
export const site: Site = {
  centre: [0, 0],
  radius: 400,
  relief: () => 0,
  roads: [],
  squares: [],
  trees: [
    { kind: 'round', share: 3 },
    { kind: 'bush', share: 2 },
    { kind: 'poplar', share: 1 },
  ],
  props: [],
};
