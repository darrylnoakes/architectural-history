import type { Lineage, Region } from '@ah/kit';
import { eras } from './eras';
import { influences } from './influences';
import { plots } from './plots';
import { site } from './site';
import home from './lineages/home';
import quarter from './lineages/quarter';
import villa from './lineages/villa';
import temple from './lineages/temple';
import synagogue from './lineages/synagogue';
import church from './lineages/church';
import mosque from './lineages/mosque';
import tomb from './lineages/tomb';
import gate from './lineages/gate';
import fort from './lineages/fort';
import water from './lineages/water';
import bridge from './lineages/bridge';
import market from './lineages/market';
import inn from './lineages/inn';
import works from './lineages/works';
import farm from './lineages/farm';
import hall from './lineages/hall';
import bath from './lineages/bath';
import school from './lineages/school';
import station from './lineages/station';

/** Faces that lie against other solids are left out of every building: nobody can see them, and the town has hundreds. */
const light = (l: Lineage): Lineage => ({ ...l, stages: l.stages.map((s) => ({ ...s, def: { ...s.def, build: (b) => s.def.build(b.skipHidden()) } })) });

export { eras, influences, plots };

export const israel: Region = {
  id: 'israel',
  name: 'Israel',
  location: [31.9, 34.9],
  subtitle: 'A crossroads town below the hills',
  intro: {
    title: 'A crossroads town below the hills',
    text:
      'This is a town where the hills of Judaea come down to the plain, and the road from Egypt to Damascus meets the road from the sea to Jerusalem. It begins about 3300 BC on a hill above a spring, and for three thousand years it is rebuilt on its own ruins. ' +
      'Under Rome it moves down to the crossroads; the caliphs lay out a new town beside it, which later shrinks to a knot of vaulted lanes. Canaanites, Israelites, Greeks, Jews, Samaritans, Christians and Muslims have all built here, often with one another’s stones. ' +
      'The last century and a half brings orange groves, farming colonies, a railway, a war in which most of the town’s Arab inhabitants are expelled, immigration, and the housing estates and towers of today.',
  },
  start: -3300,
  end: 2025,
  eras,
  influences,
  lineages: [home, quarter, villa, temple, synagogue, church, mosque, tomb, gate, fort, water, bridge, market, inn, works, farm, hall, bath, school, station].map(light),
  plots,
  site,
};

export default israel;
