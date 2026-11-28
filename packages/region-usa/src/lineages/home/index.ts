import type { Lineage } from '@ah/kit';
import { dispossession, renewedBy } from '../../ends';
import { wigwam } from './01-wigwam';
import { logHouse } from './02-log-house';
import { stoneHouse } from './03-stone-house';
import { federalRowHouse } from './04-federal-row-house';
import { greekRevivalHouse } from './05-greek-revival-house';
import { italianateHouse } from './06-italianate-house';
import { queenAnneHouse } from './07-queen-anne-house';
import { foursquare } from './08-foursquare';

const lineage: Lineage = {
  id: 'home',
  name: 'The Family Home',
  kind: 'home',
  role: 'One ordinary household, from a Lenape bark house to a log house, a brick row, a porch on a streetcar street and a lawn in the suburbs.',
  plotSize: [16, 20],
  stages: [
    { from: 1000, end: dispossession, def: wigwam },
    { from: 1741, builtUntil: 1765, end: renewedBy(1800), def: logHouse },
    { from: 1768, builtUntil: 1800, def: stoneHouse },
    { from: 1805, builtUntil: 1835, def: federalRowHouse },
    { from: 1842, builtUntil: 1860, def: greekRevivalHouse },
    { from: 1868, builtUntil: 1885, def: italianateHouse },
    { from: 1890, builtUntil: 1905, def: queenAnneHouse },
    { from: 1911, builtUntil: 1925, def: foursquare },
  ],
};

export default lineage;
