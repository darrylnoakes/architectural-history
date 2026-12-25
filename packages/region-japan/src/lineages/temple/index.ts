import type { Lineage } from '@ah/kit';
import { renewedBy } from '../../ends';
import { hakuhoTemple } from './01-hakuho-temple';
import { tangHall } from './02-tang-hall';

const lineage: Lineage = {
  id: 'temple',
  name: 'Buddhist Temple',
  kind: 'monastery',
  role: 'Buddhism comes with tiled roofs and red columns from the continent and is made Japanese in timber and bark: from a cloister with a pagoda to the great tiled hall of a parish.',
  plotSize: [48, 64],
  stages: [
    { from: 675, builtUntil: 710, def: hakuhoTemple, end: renewedBy(790) },
    { from: 760, builtUntil: 800, def: tangHall },
  ],
};

export default lineage;
