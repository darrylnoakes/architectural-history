import type { Lineage } from '@ah/kit';
import { templeBank } from './01-temple-bank';
import { victorianBank } from './02-victorian-bank';
import { tallOfficeBuilding } from './03-tall-office-building';
import { artDecoTower } from './04-art-deco-tower';
import { corporateTower } from './05-corporate-tower';
import { glassOffice } from './06-glass-office';

/*
 * Six different buildings, nothing kept from one to the next. The first four stand on the downtown
 * plot (24 x 26, street on +Z). corporate-tower stands alone on a 40 x 40 site of lawn and parking at
 * the edge of town (road on +Z, parking along both sides) and is imploded in 2019 (its `end`); a plot
 * that should show it standing empty afterwards needs `skip: ['glass-office']`. glass-office stands
 * alone downtown, inside 24 x 26, street on +Z.
 */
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
          'The steel company went bankrupt in 2001, and its tower stood empty from 2007. Early on 19 May 2019 it was brought down with explosives in about sixteen seconds, as Martin Tower was in Bethlehem, and the site was cleared for new building.',
      },
      def: corporateTower,
    },
    { from: 2015, def: glassOffice },
  ],
};

export default lineage;
