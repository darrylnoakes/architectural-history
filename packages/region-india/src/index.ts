import type { Lineage, Region } from '@ah/kit';
import { eras } from './eras';
import { influences } from './influences';
import { plots } from './plots';
import { site } from './site';
import home from './lineages/home';
import basti from './lineages/basti';
import haveli from './lineages/haveli';
import bungalow from './lineages/bungalow';
import temple from './lineages/temple';
import stupa from './lineages/stupa';
import mosque from './lineages/mosque';
import fort from './lineages/fort';
import gate from './lineages/gate';
import court from './lineages/court';
import bazaar from './lineages/bazaar';
import works from './lineages/works';
import bridge from './lineages/bridge';
import tank from './lineages/tank';
import school from './lineages/school';
import sarai from './lineages/sarai';
import station from './lineages/station';
import farm from './lineages/farm';

export { eras, influences, plots };

/** Every building without the faces nobody can see: a third of them in rooms and courts built of boxes. */
const light = (l: Lineage): Lineage => ({
  ...l,
  stages: l.stages.map((s) => ({ ...s, def: { ...s.def, build: (b) => s.def.build(b.skipHidden()) } })),
});

export const india: Region = {
  id: 'india',
  name: 'India',
  location: [27.5, 77.7],
  subtitle: 'A pilgrim town on a river',
  intro: {
    title: 'A pilgrim town on the Yamuna',
    text:
      'This is a town of Braj, the country on the river Yamuna between Delhi and Agra. It begins about 600 BC as a few round huts on the high bank, and becomes in turn a walled city under the Mauryas, a capital of the Kushan kings, a holy place of Krishna, a halt on the Mughal highway and a British district town. ' +
      'Two ways of building meet here: posts, beams and carved stone, and after 1200 the arch and the dome. Much of what the world calls Indian architecture comes from their marriage. ' +
      'Stupas, temples, mosques, bungalows and marble towers stand within a walk of each other; wars and orders have pulled many down, and pilgrims have kept coming back.',
  },
  start: -600,
  end: 2025,
  eras,
  influences,
  lineages: [home, basti, haveli, bungalow, temple, stupa, mosque, fort, gate, court, bazaar, works, bridge, tank, school, sarai, station, farm].map(light),
  plots,
  site,
};

export default india;
