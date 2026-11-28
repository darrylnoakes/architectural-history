import type { Lineage } from '@ah/kit';
import { templeBank } from './01-temple-bank';
import { victorianBank } from './02-victorian-bank';
import { tallOfficeBuilding } from './03-tall-office-building';
import { artDecoTower } from './04-art-deco-tower';
import { corporateTower } from './05-corporate-tower';
import { glassOffice } from './06-glass-office';

const lineage: Lineage = {
  id: 'office',
  name: 'The Bank and the Tower',
  kind: 'office',
  role: 'Where money is kept and business done: a bank dressed as a temple, and then offices piled as high as steel and elevators allow.',
  plotSize: [24, 26],
  stages: [
    { from: 1834, builtUntil: 1855, def: templeBank },
    { from: 1878, builtUntil: 1895, def: victorianBank },
    { from: 1903, builtUntil: 1920, def: tallOfficeBuilding },
    { from: 1928, builtUntil: 1931, def: artDecoTower },
    {
      from: 1972,
      builtUntil: 1980,
      end: {
        year: 2019,
        fate: 'cleared',
        note:
          'The steel company went bankrupt in 2001, and its tower stood empty from 2007. Early on 19 May 2019 it was brought down with explosives in about sixteen seconds, as Martin Tower was in Bethlehem, and the site was sold for building.',
      },
      def: corporateTower,
    },
    { from: 2015, def: glassOffice },
  ],
};

export default lineage;
