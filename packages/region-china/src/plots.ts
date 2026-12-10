import type { Plot } from '@ah/kit';

/**
 * The town plan: which lineage stands where. Empty until the town planner lays it out (see "The town
 * plan" in docs/LINEAGES-china.md). The region joins the app's map once this has plots in it; until
 * then its buildings can be written and reviewed in the gallery.
 */
export const plots: Plot[] = [];
