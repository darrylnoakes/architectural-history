import type { Lineage } from '@ah/kit';
import { renewedBy, rising1857 } from '../../ends';
import { assemblyHall } from './01-assembly-hall';
import { dynasticShrine } from './02-dynastic-shrine';
import { diwan } from './03-diwan';
import { faujdarsHall } from './04-faujdars-hall';
import { collectorate } from './05-collectorate';
import { districtCourts } from './06-district-courts';
import { developmentOffice } from './07-development-office';
import { corporationOffice } from './08-corporation-office';

/*
 * The first four stages belong to three different towns and stand on plots of their own; the collectorate
 * and the courts share one compound in the civil lines (60 x 46 and 72 x 50), though they are two
 * buildings: nothing of the first survives the fire of 1857. The offices of 1964 and 2018 stand alone.
 */
const lineage: Lineage = {
  id: 'court',
  name: 'Court and Collectorate',
  kind: 'power',
  role: 'Where the town is governed and taxed: an assembly hall, the shrine of a dynasty, the halls of the Sultan’s and the Mughal emperor’s officers, the Company’s collectorate, the district courts and the offices of the republic.',
  plotSize: [44, 40],
  stages: [
    { from: -280, builtUntil: 50, end: renewedBy(130), def: assemblyHall },
    {
      from: 110,
      builtUntil: 150,
      end: {
        year: 350,
        fate: 'ruin',
        note:
          'The kings’ statues were found in 1911 and 1912 broken and thrown about, and one very large one had been smashed to pieces. It was done on purpose, but by whom and when is not known: nothing much later than the Kushan kings was found there, so probably not long after their rule ended. 350 is a convention. ' +
          'For centuries afterwards villagers dug the ruin for its bricks.',
      },
      def: dynasticShrine,
    },
    { from: 1340, builtUntil: 1520, end: renewedBy(1600), def: diwan },
    { from: 1585, builtUntil: 1650, def: faujdarsHall },
    { from: 1832, builtUntil: 1850, end: rising1857, def: collectorate },
    { from: 1861, builtUntil: 1910, def: districtCourts },
    { from: 1964, builtUntil: 1985, def: developmentOffice },
    { from: 2018, def: corporationOffice },
  ],
};

export default lineage;
