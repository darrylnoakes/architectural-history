import type { Region, Lineage } from '@ah/kit';
import { eras } from './eras';
import { influences } from './influences';
import { plots } from './plots';
import { site } from './site';
import home from './lineages/home';
import quarter from './lineages/quarter';
import mansion from './lineages/mansion';
import temple from './lineages/temple';
import church from './lineages/church';
import monastery from './lineages/monastery';
import mosque from './lineages/mosque';
import tomb from './lineages/tomb';
import citadel from './lineages/citadel';
import gate from './lineages/gate';
import market from './lineages/market';
import hall from './lineages/hall';
import theatre from './lineages/theatre';
import bath from './lineages/bath';
import water from './lineages/water';
import harbour from './lineages/harbour';
import works from './lineages/works';
import farm from './lineages/farm';
import inn from './lineages/inn';
import school from './lineages/school';
import station from './lineages/station';
import bridge from './lineages/bridge';

export { eras, influences, plots };

/** In the town the hidden faces of boxes are left out. A house that is opened, and a ruin, are built whole. */
const light = (l: Lineage): Lineage => ({ ...l, stages: l.stages.map((s) => ({ ...s, def: { ...s.def, build: (b) => s.def.build(b.skipHidden()) } })) });

export const greece: Region = {
  id: 'greece',
  name: 'Greece',
  location: [37.9, 22.9],
  subtitle: 'A city-state under its rock by the gulf',
  intro: {
    title: 'A city-state in the Peloponnese',
    text: 'Follow a town between a citadel rock and the gulf from a house with a tiled roof about 2400 BC to flats with awnings: a king’s hall, the first stone temples, a Roman colony, small domed churches, a castle with three gates, and a grid of streets by the sea.',
  },
  start: -2700,
  end: 2025,
  eras,
  influences,
  lineages: [home, quarter, mansion, temple, church, monastery, mosque, tomb, citadel, gate, market, hall, theatre, bath, water, harbour, works, farm, inn, school, station, bridge].map(light),
  plots,
  site,
};

export default greece;
