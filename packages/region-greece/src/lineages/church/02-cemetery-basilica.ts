import type { BuildingDef } from '@ah/kit';
import { P } from '@ah/kit';
import { CX, TX, TZ, WV, ZE, ZN, cemeteryChurch } from './basilica';
import { cross } from './shared';

export const cemeteryBasilica: BuildingDef = {
  id: 'cemetery-basilica',
  name: 'Basilica among the graves',
  style: 'Early Byzantine basilica',
  date: 'about AD 500',
  summary:
    'A church in the old cemetery by a town gate. The high middle hall, the nave, has windows above the roofs of two lower aisles. Heavy piers carry it, not columns. The excavators wondered whether fear of earthquakes was the reason. ' +
    'Families paid to be buried beside a saint, so graves and tomb rooms crowd against the walls. On the south side a chapel with three round niches stands over a large vaulted tomb. ' +
    'Burial here went on into the 7th century, after the church itself was damaged.',
  materials: ['flat Roman brick with courses of cut stone', 'scored lime plaster', 'marble screens and floors', 'timber roof with clay tiles'],
  modelledOn:
    'The basilica at Kraneion, near the Kenchrean gate of Corinth, found in 1928 by Rhys Carpenter and F. J. de Waele, and dug again by Demetrios Pallas in the 1970s. The real one was 63 by 23 metres; this model is about half as long. Joseph Shelley dated it before AD 500; the 6th century is now often given. Walls above the floor, windows and roofs are restored. The wall paintings are assumed. The church of the martyr Kodratos, north of the town, dug by E. G. Stikas from 1961, was another of the kind.',
  influences: ['constantine-basilica'],
  lookFor: [
    { label: 'Raised nave', note: 'The middle hall stands higher than the aisles and is lit from windows over their roofs.', at: [CX - 2.8, 7.3, -1] },
    { label: 'Apse', note: 'The half-round end, to the east. The clergy sat on a bench along its wall with the bishop’s seat in the middle.', at: [CX, 3.4, ZE - 3] },
    { label: 'Chapel with three niches', note: 'Built with the church. The tomb under its south niche took many burials. It was first given to the founder or a martyr; a later study calls it a family tomb.', at: [TX + 1.6, 1.4, TZ] },
    { label: 'Tile graves', note: 'Leaning roof tiles over a body were the common grave. Better ones were vaulted in brick or closed with a marble slab.', at: [5.4, 0.5, -1.2] },
    { label: 'Piers', note: 'Thick piers on a raised base part the nave from the aisles. In Greek basilicas of the time columns were usual.', at: [CX + 2.75, 2, 1.8] },
  ],
  build(b) {
    cemeteryChurch(b, false);
    cross(b, 0.9, P.bronze, [CX, 10.6, 10.2]);
    b.collider(WV * 2, ZN - ZE + 3, { at: [CX, 0, (ZN + ZE - 3) / 2] }).collider(4.6, 5.6, { at: [6.2, 0, TZ] });
    b.light([CX, 0, 16.2], 2.6, 0xffc890);
  },
};
