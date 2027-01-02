import type { Lineage } from '@ah/kit';
import home from './home';
import nagaya from './nagaya';
import residence from './residence';
import shrine from './shrine';
import temple from './temple';
import castle from './castle';
import office from './office';
import market from './market';
import works from './works';
import bridge from './bridge';
import school from './school';
import theatre from './theatre';
import inn from './inn';
import station from './station';
import farm from './farm';
import gate from './gate';
import bank from './bank';

export const lineages: Lineage[] = [home, nagaya, residence, shrine, temple, castle, office, market, works, bridge, school, theatre, inn, station, farm, gate, bank];

// The town has hundreds of houses, so no model carries what nobody can see.
for (const l of lineages) for (const s of l.stages) s.def.trim = true;
