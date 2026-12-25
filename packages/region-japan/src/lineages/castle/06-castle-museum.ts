import type { BuildingDef } from '@ah/kit';
import { castle } from './site';

export const castleMuseum: BuildingDef = {
  id: 'castle-museum',
  name: 'Castle and museum',
  style: 'Early Edo castle with a rebuilt palace',
  date: 'keep 1606, palace rebuilt 1987',
  summary:
    'In 1987 the city opened a museum on the site of the palace, built to look from outside as the palace had. Excavation, old plans and photographs gave the shape. ' +
    'The galleries are of reinforced concrete behind plaster and tile, while the lord’s private rooms and their garden are remade in timber and paper. The Noh stage is the old one: it spent about a century at shrines and was brought back. ' +
    'Above it the keep is a National Treasure, one of twelve that survive in Japan from before the Meiji period, and it has been floodlit at night since 1947.',
  materials: ['timber and plaster (the keep)', 'reinforced concrete (the galleries)', 'cypress', 'smoked tiles', 'paper screens'],
  modelledOn:
    'Hikone Castle and the Hikone Castle Museum, which opened in February 1987. The plan of the palace is shortened, and the ticket booth and railings are generic.',
  revisions: [{ year: 1996, note: 'A repair of the keep that began in 1993 is finished: the roofs are relaid, the plaster is white again and the fittings of the curved gables have new gold leaf.' }],
  lookFor: [
    { label: 'Noh stage', note: 'Built in 1800, it is the one original building of the palace. It stands under its own roof in an open court, and the lord watched from the hall across the gravel.', at: [-22, 0.75, 29.55] },
    { label: 'Rebuilt entrance hall', note: 'The porch with its curved gable stands where the old one stood. Behind it the building is a modern museum with a climate-controlled store.', at: [-11.5, 3.6, 44.35] },
    { label: 'Garden of the private rooms', note: 'Excavated and laid out again round its pond, with the help of old drawings.', at: [-34, 0.4, 27.4] },
    { label: 'Three-storey keep', note: 'Visitors climb it by stairs almost as steep as ladders. It has been a National Treasure since 1952.', at: [2, 18.6, -20.8] },
    { label: 'Cherry trees', note: 'The trees planted in 1934 are mostly the Somei-yoshino kind, which is often said to live only sixty or seventy years. Volunteers feed the old ones, and gaps are replanted.', at: [-14.5, 8.8, 4.9] },
  ],
  build(b) {
    castle(b, 'museum');
  },
};
