import type { Lineage } from '@ah/kit';
import { pilgrimHostel } from './01-pilgrim-hostel';
import { postKhan } from './02-post-khan';
import { townKhan } from './03-town-khan';
import { coachHotel } from './04-coach-hotel';
import { gardenHotel } from './05-garden-hotel';

const lineage: Lineage = {
  id: 'inn',
  kind: 'hospitality',
  name: 'Khan, Hospice and Hotel',
  role: 'A bed for the night on the road to Jerusalem, for pilgrims, merchants, coach passengers and drivers.',
  plotSize: [36, 40],
  stages: [
    {
      from: 520,
      builtUntil: 600,
      end: {
        year: 749,
        fate: 'ruin',
        note: 'After the conquest of the 630s fewer pilgrims came by sea from the west, and from about 715 the business of the district moved to the new town of Ramla. When the last hostel closed is not known. The year is that of a great earthquake, which did less damage on the plain than along the Jordan.',
      },
      def: pilgrimHostel,
    },
    {
      from: 1320,
      builtUntil: 1400,
      end: {
        year: 1600,
        fate: 'ruin',
        note: 'The relay of post horses broke down after Timur took Damascus in 1401, but caravans went on using the khans of the road, some of them well into the 1500s. Without a governor or a foundation to pay for repairs the vaults fell in one by one. Surveyors of the 1870s and 1880s found the khan at Jaljuliya in ruins.',
      },
      def: postKhan,
    },
    { from: 1800, builtUntil: 1860, def: townKhan },
    { from: 1872, builtUntil: 1900, def: coachHotel },
    { from: 1935, builtUntil: 1948, def: gardenHotel },
  ],
};

export default lineage;
