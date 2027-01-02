import type { Region } from '@ah/kit';
import { eras } from './eras';
import { influences } from './influences';
import { plots } from './plots';
import { lean } from './lean';
import { site } from './site';
import home from './lineages/home';
import lane from './lineages/lane';
import mansion from './lineages/mansion';
import temple from './lineages/temple';
import pagoda from './lineages/pagoda';
import yamen from './lineages/yamen';
import market from './lineages/market';
import silk from './lineages/silk';
import bridge from './lineages/bridge';
import school from './lineages/school';
import inn from './lineages/inn';
import stage from './lineages/stage';
import wall from './lineages/wall';
import station from './lineages/station';
import farm from './lineages/farm';

export { eras, influences, plots };

export const china: Region = {
  id: 'china',
  name: 'China',
  location: [31.3, 120.6],
  subtitle: 'A walled town on a canal',
  intro: {
    title: 'A town on the Grand Canal',
    text:
      'This is a town of Jiangnan, the wet, rich country south of the lower Yangtze, on the Grand Canal. For two and a half thousand years its people build in timber on platforms, round courtyards, under tiled roofs that begin to curve after the Han, ' +
      'and rebuild the same types each time fire, war or decay takes them, so that a temple founded in the sixth century stands in a hall of the 1880s. ' +
      'Then, within a lifetime, the walls come down, the work units go up, and the town becomes a city of towers that restores its old streets.',
  },
  start: -600,
  end: 2025,
  eras,
  influences,
  lineages: [home, lane, mansion, temple, pagoda, yamen, market, silk, bridge, school, inn, stage, wall, station, farm].map(lean),
  plots,
  site,
};

export default china;
