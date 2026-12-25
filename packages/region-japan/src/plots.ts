import type { Plot } from '@ah/kit';

/*
 * The town plan: which lineage stands where. Empty until the planner lays it out; a region with no
 * plots does not appear in the app, and its buildings are reviewed in the gallery. The outline of the
 * plan is under "The town plan" in docs/LINEAGES-japan.md.
 */
export const plots: Plot[] = [];
