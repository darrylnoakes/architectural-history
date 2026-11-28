import type { Region } from '@ah/kit';
import { eras } from './eras';
import { influences } from './influences';
import { plots } from './plots';
import { site } from './site';
import home from './lineages/home';
import row from './lineages/row';
import mansion from './lineages/mansion';
import church from './lineages/church';
import courthouse from './lineages/courthouse';
import mainstreet from './lineages/mainstreet';
import office from './lineages/office';
import works from './lineages/works';
import crossing from './lineages/crossing';
import culture from './lineages/culture';
import tavern from './lineages/tavern';
import depot from './lineages/depot';
import farm from './lineages/farm';

export { eras, influences, plots };

export const usa: Region = {
  id: 'usa',
  name: 'United States',
  location: [40.6, -75.4],
  subtitle: 'A town that becomes a city',
  intro: {
    title: 'One valley, ten centuries',
    text:
      'This is a river valley in eastern Pennsylvania. For seven centuries it is a Lenape hamlet of bark houses. Then the land is taken, a town is surveyed on a grid, ' +
      'and in under three hundred years it goes from log houses to a city of steel mills and skyscrapers, spreads out along its highways, and has to decide what to do with what the mills left behind.',
  },
  start: 1000,
  end: 2025,
  eras,
  influences,
  lineages: [home, row, mansion, church, courthouse, mainstreet, office, works, crossing, culture, tavern, depot, farm],
  plots,
  site,
};

export default usa;
