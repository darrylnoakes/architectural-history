import type { Lineage } from '@ah/kit';
import { renewedBy } from '../../ends';
import { thatchedBungalow } from './01-thatched-bungalow';
import { flatRoofedBungalow } from './02-flat-roofed-bungalow';
import { pwdBungalow } from './03-pwd-bungalow';
import { decoHouse } from './04-deco-house';
import { kothi } from './05-kothi';
import { farmhouse } from './06-farmhouse';

/*
 * The first five stages share one compound: its boundary, gates, trees and servants' lines are the same
 * code with the same numbers (see `layout` in shared.ts) and the house changes inside it.
 * Thatch was renewed every few years, and Growse still saw thatched bungalows here about 1880, so the
 * first stage does not end for all plots in 1857: the planner strikes chosen ones with `rising1857`.
 * The farmhouse stands alone on its own 70 x 90 m by the highway.
 */
const lineage: Lineage = {
  id: 'bungalow',
  name: 'Bungalow and Civil Lines',
  kind: 'elite',
  role: 'The house that stands alone in its compound: a thatched hut from Bengal enlarged for Company officers, which becomes the standard house of officials, then of lawyers and doctors, and at last of anyone with money and a wall.',
  plotSize: [56, 72],
  stages: [
    { from: 1806, builtUntil: 1850, end: renewedBy(1890), def: thatchedBungalow },
    { from: 1840, builtUntil: 1870, def: flatRoofedBungalow },
    { from: 1878, builtUntil: 1920, def: pwdBungalow },
    { from: 1936, builtUntil: 1955, def: decoHouse },
    { from: 1992, def: kothi },
    { from: 2014, def: farmhouse },
  ],
};

export default lineage;
