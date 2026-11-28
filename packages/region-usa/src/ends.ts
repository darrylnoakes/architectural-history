import type { StageEnd } from '@ah/kit';

/**
 * The end of the Lenape hamlet. In 1737 the sons of William Penn produced an unsigned deed of 1686
 * and hired three runners to "walk" its bounds; in 1742 the Lenape of the Forks of the Delaware
 * were ordered to leave. The town plan clears their plots for good in the same year.
 */
export const dispossession: StageEnd = {
  year: 1740,
  fate: 'cleared',
  note:
    'In 1737 the sons of William Penn claimed this valley under an old and doubtful deed, measured by three hired runners: the Walking Purchase. ' +
    'By 1742 the Lenape who lived here had been ordered out. Most moved west, to the Susquehanna, then the Ohio country and beyond; ' +
    'their nations live today in Oklahoma, Wisconsin and Ontario.',
};

/** A type that was simply rebuilt in the newer manner once it had had its day. */
export const renewedBy = (year: number): StageEnd => ({ year, fate: 'renew' });
