import type { Lineage } from '@ah/kit';
import { tissage } from './01-tissage';
import { tissageReconstruit } from './01b-tissage-reconstruit';
import { zoneArtisanale } from './02-zone-artisanale';
import { plateformeLogistique } from './03-plateforme-logistique';

const lineage: Lineage = {
  id: 'usine',
  name: 'L’Usine',
  kind: 'work',
  role: 'Industry that never needed the river: a steam weaving mill by the railway and the mill rebuilt in concrete after the Great War, then the coloured sheds of a zone artisanale and a logistics box by the rocade.',
  plotSize: [40, 28],
  stages: [
    // the woollen trade of Reims built its steam weaving sheds until the eve of the war
    { from: 1882, builtUntil: 1912, def: tissage },
    // rebuilt with war damages on the ground of a mill shelled in 1915, on the old lines
    { from: 1921, builtUntil: 1930, def: tissageReconstruit },
    // on a plot of its own in the zone d'activités by the main road
    { from: 1976, builtUntil: 1998, def: zoneArtisanale },
    // on a plot of its own near the rocade
    { from: 2005, def: plateformeLogistique },
  ],
};

export default lineage;
