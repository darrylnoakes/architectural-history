import type { BuildingDef } from '@ah/kit';
import { castle } from './site';

export const castlePark: BuildingDef = {
  id: 'castle-park',
  name: 'Castle turned park',
  style: 'Early Edo castle, partly cleared',
  date: '1606, cleared in the 1870s',
  summary:
    'The domains were abolished in 1871, and most castles were sold for their timber. At Hikone scaffolding is said to have been up already when the keep was spared in 1878, during a journey of the emperor past the lake; Okuma Shigenobu, a minister travelling with him, is usually given the credit. ' +
    'The palace, the plastered walls and most of the turrets went all the same. Grass grew over the terraces, the plaster of the keep came away in patches, and the palace site became open ground for drill and later for sport. ' +
    'In the twentieth century the hill became a public park and the keep a protected monument.',
  materials: ['granite and chert', 'timber frame', 'weathered lime plaster', 'smoked tiles', 'turf'],
  modelledOn:
    'Hikone Castle between the 1870s and the 1980s. Photographs of 1876 show the palace still standing, and it was gone soon after. The spread of the bare patches on the plaster is a guess.',
  revisions: [
    { year: 1934, note: 'About a thousand cherry trees are planted round the castle on the proposal of a town councillor, Yoshida Shigejiro.' },
    { year: 1960, note: 'A full repair, begun in 1957, ends. With the keep partly taken apart, carpenters’ marks showed that much of its frame came from an older and larger keep, probably the one at Otsu. The plaster and tiles are renewed.' },
  ],
  lookFor: [
    { label: 'Bare plaster', note: 'Where the white coat has fallen the clay shows, and grey patches mark old repairs. The repair that ended in 1960 made the walls white again.', at: [-4.3, 14.9, -19.5] },
    { label: 'Fitted wall, corner down (otoshi-zumi)', note: 'The left half of this wall was laid again in 1854 with squared stones standing on their corners. The right half keeps the older, rougher courses.', at: [14, 2.75, 8.9] },
    { label: 'Footings of the palace', note: 'The posts of the halls stood on flat stones. When the timber was sold the stones stayed, and later guided the excavators.', at: [-14.4, 0.25, 41] },
    { label: 'Balance-beam turret (Tenbin-yagura)', note: 'One of the few turrets kept. The plastered walls that ran on from both its ends are gone.', at: [22, 7.6, 7.6] },
  ],
  build(b) {
    castle(b, 'park');
  },
};
