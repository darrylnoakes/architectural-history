import type { BuildingDef } from '@ah/kit';
import { FRONT_Z, HALL_Z, POOL_Z, SX, TX, mingCompound, mingRevisions } from './shared';

/*
 * The Ming temple and school, front (south, +Z) to back, as in the Song stage: the stone
 * lattice-star gate, the pool, the Dacheng gate, the court with its ginkgos, the Dacheng hall on its
 * terrace; on the west the school gate behind a stone archway, the students' rooms and the Minglun
 * hall; the garden behind both.
 */
export const greatCompletionHall: BuildingDef = {
  id: 'great-completion-hall',
  name: 'Hall of Great Completion',
  style: 'Ming',
  date: '1474',
  summary:
    'The prefectural temple and school rebuilt in the Ming manner. The hall of Confucius, called the Hall of Great Completion (Dacheng dian) since 1104, was rebuilt in 1474: seven bays wide under a double-eaved hip roof, the roof of the highest rank, which rank rules kept for palaces and the greatest temples; few halls of Confucius have it. ' +
    'The temple took the colours of state worship: red walls and red columns, a terrace with a stone balustrade, a stone lattice-star gate (built here in 1373), and a stone archway at the school gate for the town’s successful examination candidates. ' +
    'The school (west) kept its own axis, with the students’ rooms and the Hall of Illuminating Relations (Minglun tang) where the students were taught, in the dark timber and white plaster of Jiangnan.',
  materials: ['China fir, lacquered red and brown', 'red-washed brick', 'grey tiles', 'Lake Tai limestone', 'granite'],
  modelledOn:
    'The Suzhou Confucian temple and prefectural school, whose Dacheng hall (seven bays, double-eaved hip roof) was rebuilt in 1474 and whose stone lattice-star gate dates from 1373. Reduced and simplified; the positions of the buildings are generic.',
  influences: ['sumptuary-law'],
  revisions: [
    {
      year: 1966,
      note: 'In 1966 Red Guards smashed the images and tablets in the hall; the temple was closed and its halls used as stores, and slogans went up along the front wall.',
    },
    {
      year: 1985,
      note: 'Restored, the temple reopened in 1985 as the Suzhou Museum of Inscribed Stones (as here): steles from across the city, among them the Song star chart and the Pingjiang map of 1229, stand in its galleries and halls.',
    },
  ],
  lookFor: [
    {
      label: 'Double-eaved hip roof',
      note: 'Two tiers of eaves and four hipped slopes (wudian): the highest rank of roof, kept for palaces and the greatest temples, and rare even for a hall of Confucius.',
      at: [TX + 6.2, 11.0, HALL_Z + 1.4],
    },
    {
      label: 'Terrace and moon terrace',
      note: 'The hall stands on a moulded stone base with a balustrade; the lower platform in front (yuetai) is where the dances and music of the spring and autumn sacrifices were performed.',
      at: [TX - 5.4, 1.6, HALL_Z + 8.0],
    },
    {
      label: 'Lattice-star gate (lingxing men)',
      note: 'Six stone posts with cloud caps and lattice between: a form of gate first used at imperial altars, set at the front of every Confucian temple.',
      at: [TX + 3.6, 5.4, FRONT_Z + 0.6],
    },
    {
      label: 'Half-moon pool and bridge',
      note: 'Its name recalls the schools of the Zhou lords (pangong), which stood beside a half-ring of water; a student admitted to a government school was said to have “entered the pool” (ru pan).',
      at: [TX + 3.0, 0.8, POOL_Z + 3.0],
    },
    {
      label: 'Memorial archway (paifang)',
      note: 'A stone archway in front of the school gate, its panel carved with the names or titles of local men who had passed the higher examinations.',
      at: [SX, 6.6, 26.6],
    },
  ],
  build(b) {
    mingCompound(b, { garden: true });
    mingRevisions(b);
  },
};
