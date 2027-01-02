import type { Region } from '@ah/kit';
import { eras } from './eras';
import { influences } from './influences';
import { plots } from './plots';
import { site } from './site';
import home from './lineages/home';
import quarter from './lineages/quarter';
import villa from './lineages/villa';
import temple from './lineages/temple';
import church from './lineages/church';
import mosque from './lineages/mosque';
import tomb from './lineages/tomb';
import fort from './lineages/fort';
import gate from './lineages/gate';
import water from './lineages/water';
import harbour from './lineages/harbour';
import market from './lineages/market';
import works from './lineages/works';
import farm from './lineages/farm';
import hall from './lineages/hall';
import school from './lineages/school';
import inn from './lineages/inn';
import station from './lineages/station';

/** Every model leaves out what lies hidden in its own walls: a good part of them stand in the town many times over. */
const lineages = [home, quarter, villa, temple, church, mosque, tomb, fort, gate, water, harbour, market, works, farm, hall, school, inn, station].map((l) => ({ ...l, stages: l.stages.map((s) => ({ ...s, def: { ...s.def, trim: true } })) }));

export { eras, influences, plots };

export const egypt: Region = {
  id: 'egypt',
  name: 'Egypt',
  location: [26.1, 32.6],
  subtitle: 'A town on the Nile',
  intro: {
    title: 'A town on the Nile',
    text:
      'This is a town of Upper Egypt, on the bend where the Nile turns west for a while on its way north. It begins about 3500 BC as a village of reed and mud at the edge of the flood. ' +
      'For five thousand years people here build their houses of river mud and keep stone for the gods and the dead, so the houses are renewed a hundred times while the temple stands, is closed, is buried and is dug out again. ' +
      'Pharaohs, Greeks, Romans, monks, caliphs, sultans and khedives leave their work beside it, often in one another’s stones. In 1964 the river floods for the last time, and the town walks out across its fields.',
  },
  start: -3500,
  end: 2025,
  eras,
  influences,
  lineages,
  plots,
  site,
};

export default egypt;
