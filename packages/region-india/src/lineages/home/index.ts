import type { Lineage } from '@ah/kit';
import { renewedBy } from '../../ends';
import { roundHut } from './01-round-hut';
import { ringWellHouse } from './02-ring-well-house';
import { courtHouseKushan } from './03-court-house-kushan';
import { mudHouse } from './04-mud-house';
import { lakhauriHouse } from './05-lakhauri-house';
import { carvedHouse } from './06-carved-house';
import { terrazzoHouse } from './07-terrazzo-house';
import { builderFloor } from './08-builder-floor';

const lineage: Lineage = {
  id: 'home',
  name: 'Town House',
  kind: 'home',
  role: 'One ordinary household of the town: a round hut of reeds and mud, brick and mud houses round a court, a front of carved stone, and at last flats on a concrete frame with water tanks on the roof.',
  plotSize: [9, 18],
  stages: [
    { from: -600, end: renewedBy(-230), def: roundHut },
    { from: -250, end: renewedBy(130), def: ringWellHouse },
    { from: 100, builtUntil: 300, end: renewedBy(680), def: courtHouseKushan },
    { from: 650, builtUntil: 1600, end: renewedBy(1660), def: mudHouse },
    { from: 1640, def: lakhauriHouse },
    { from: 1820, builtUntil: 1920, def: carvedHouse },
    { from: 1962, def: terrazzoHouse },
    { from: 2010, def: builderFloor },
  ],
};

export default lineage;
