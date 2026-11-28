import type { BuildingDef } from '@ah/kit';
import { CH, COLS, COL_Z, CUPOLA_TOP, CUPOLA_Z, EAVES, PORT_Z, RISE, SIDE_BAYS, courthouseCore, cupola } from './helpers';

export const greekRevivalCourthouse: BuildingDef = {
  id: 'greek-revival-courthouse',
  name: 'County courthouse',
  style: 'Greek Revival',
  date: '1839',
  summary:
    'The county has outgrown the little courthouse in the square and builds a new one on Main Street, dressed as a Greek temple. ' +
    'In the 1830s Americans saw their republic as the heir of Athenian democracy, and the temple front, copied from engraved plates of the Parthenon and the Erechtheum, became the sign of a public building. ' +
    'Marble was beyond a county budget, so the walls are brick covered in stucco, scored with lines and painted to pass for cut stone; the columns are brick or timber plastered and painted white. ' +
    'Offices for the county’s records fill the ground floor and the courtroom takes the whole of the floor above, lit by tall windows down both sides.',
  materials: ['brick, stuccoed and scored to look like stone', 'painted timber and plaster columns', 'standing-seam tin roof', 'marble steps', 'green-painted shutters'],
  lookFor: [
    { label: 'Ionic portico', note: 'Six columns with scrolled (Ionic) capitals carry the entablature and pediment, the front of a Greek temple.', at: [COLS[1], 8, COL_Z + 0.6] },
    { label: 'Pediment', note: 'The low triangular gable over the portico, with a round window in its face (the tympanum).', at: [0, EAVES + RISE * 0.45, PORT_Z + 0.5] },
    { label: 'Scored stucco', note: 'The brick walls are plastered and ruled with lines like the joints between stone blocks, a cheap imitation of masonry.', at: [CH.x1 + 0.1, 4.2, SIDE_BAYS[2] + 1.1] },
    { label: 'Courtroom windows', note: 'The tall shuttered windows of the upper floor light the courtroom, which runs the length of the building.', at: [CH.x1 + 0.2, 8.6, SIDE_BAYS[3]] },
    { label: 'Cupola', note: 'An open octagonal lantern on the ridge, holding the court bell that called people to sessions.', at: [0, CUPOLA_TOP - 1.5, CUPOLA_Z + 1.4] },
  ],
  influences: ['greek-revival'],
  build(b) {
    courthouseCore(b);
    cupola(b);
  },
};
