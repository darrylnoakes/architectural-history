import type { Lineage } from '@ah/kit';
import { dispossession } from '../../ends';
import { longhouse } from './01-longhouse';
import { georgianMansion } from './02-georgian-mansion';
import { federalMansion } from './03-federal-mansion';
import { greekRevivalMansion } from './04-greek-revival-mansion';
import { italianateVilla } from './05-italianate-villa';
import { beauxArtsMansion } from './06-beaux-arts-mansion';
import { colonialRevivalMansion } from './07-colonial-revival-mansion';
import { organicHouse } from './08-organic-house';
import { postmodernHouse } from './09-postmodern-house';
import { glassPavilionHouse } from './10-glass-pavilion-house';

const lineage: Lineage = {
  id: 'mansion',
  name: 'The Mansion',
  kind: 'elite',
  role: 'The largest household in the place, from a Lenape longhouse of several families to an architect’s glass house: where each new fashion arrives first.',
  plotSize: [26, 28],
  stages: [
    { from: 1000, builtUntil: 1730, end: dispossession, def: longhouse },
    { from: 1768, builtUntil: 1790, def: georgianMansion },
    { from: 1803, builtUntil: 1825, def: federalMansion },
    { from: 1836, builtUntil: 1855, def: greekRevivalMansion },
    { from: 1861, builtUntil: 1880, def: italianateVilla },
    { from: 1897, builtUntil: 1912, def: beauxArtsMansion },
    { from: 1914, builtUntil: 1930, def: colonialRevivalMansion },
    { from: 1937, builtUntil: 1958, def: organicHouse },
    { from: 1964, builtUntil: 1990, def: postmodernHouse },
    { from: 2012, def: glassPavilionHouse },
  ],
};

export default lineage;
