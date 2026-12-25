import { type BuildingDef } from '@ah/kit';
import { BELL_AT, DRUM_AT, HALL, HALL_ROOF_Y, KURI, PORCH_F, parish } from './parish';

export const parishTemple: BuildingDef = {
  id: 'parish-temple',
  name: 'Parish temple of the townspeople',
  style: 'Edo, True Pure Land',
  date: 'c. 1652',
  summary:
    'A temple of the True Pure Land school (Jodo Shinshu), the faith of much of Omi, in the temple row at the edge of the new castle town. ' +
    'In the course of the seventeenth century every household came to be registered with a temple, as proof that it was not Christian, and this gave each temple a parish and a steady income. ' +
    'The school puts preaching before ritual: most of the great hall is one floor of mats for the congregation, open to the front through sliding screens, with the altar behind. ' +
    'The roof is of heavy tile again, the posts plain, and the show is in the deep porch, in carving, and in the towers and gate that parishioners paid for. In the 1870s the state took back the lands that temples had held by grant, and since then most have leaned on their parishes.',
  materials: ['zelkova and cypress, unpainted', 'grey clay tiles', 'white lime plaster', 'paper screens', 'granite', 'bronze bell'],
  modelledOn:
    'Daitsu-ji at Nagahama, much reduced: its main hall and great reception hall were moved there between 1652 and 1654, by tradition from Higashi Hongan-ji in Kyoto and before that from Fushimi castle, with the support of the lord of Hikone. Its great two-storey gate was begun in 1808 and finished about 1840. The drum tower, which many larger temples of the school have, is a general type.',
  lookFor: [
    { label: 'Tiled hip-and-gable roof', note: 'Rows of round tiles over flat ones, laid on clay: a load of many tonnes that helps to hold the frame down.', at: [4, HALL_ROOF_Y + 2.9, HALL.z + 4.6] },
    { label: 'Porch (kohai) with elephant-nosed beams', note: 'The roof runs out over the steps on two posts, and the beam ends are carved as curling trunks (kibana), a taste that came with the styles of the thirteenth century.', at: [5.5, 3.5, PORCH_F - 0.8] },
    { label: 'Bell tower (shoro)', note: 'An open frame of leaning posts; the bell has no clapper and is struck from outside by a swinging beam.', at: [BELL_AT[0] - 1.9, 3.3, BELL_AT[2] + 1.9] },
    { label: 'Priests’ house (kuri)', note: 'The family of the priest, who in this school had long been free to marry, lives behind the big plastered gable of the kitchen.', at: [KURI.x, 4.6, KURI.z + KURI.d / 2 + 0.6] },
    { label: 'Drum tower', note: 'A small white turret like a castle’s: its drum called the parish to services.', at: [DRUM_AT[0] + 2.2, 5.0, DRUM_AT[2] + 0.5] },
  ],
  revisions: [
    { year: 1840, note: 'The plain front gate has been replaced by a carved gate of two storeys, paid for by the parishioners and years in the making.' },
    { year: 1942, note: 'The bell has gone, given up under the wartime ordinance for collecting metal like those of most temples. Stones hang in its place to keep the weight on the frame.' },
    { year: 1949, note: 'A new bell has been cast with the parish’s money and hangs in the old tower.' },
  ],
  build(b) {
    parish(b, {
      bigGate: b.since(1840),
      bell: b.since(1949) ? 'new' : b.since(1942) ? 'stones' : 'old',
      retiled: false,
      modern: false,
    });
  },
};
