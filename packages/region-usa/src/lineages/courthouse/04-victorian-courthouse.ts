import type { BuildingDef } from '@ah/kit';
import { COLS, COL_Z, CUPOLA_Z, PODIUM, TOWER, WING, courthouseCore, clockTower, victorianWings } from './helpers';

export const victorianCourthouse: BuildingDef = {
  id: 'victorian-courthouse',
  name: 'County courthouse, enlarged',
  style: 'Second Empire',
  date: '1871',
  summary:
    'Thirty years on, the county has more people, more lawsuits and more records than the temple can hold, so it is enlarged rather than replaced. ' +
    'The portico and the old courtroom are kept, but a wing goes up on each side in pressed red brick with brownstone trim, under the steep mansard roof that the new Louvre in Paris had made the sign of an up-to-date public building. ' +
    'The cupola gives way to a tall clock tower, and the courthouse becomes the landmark of the town and its public clock. ' +
    'The old and new parts do not match, and nobody minded: buildings were added to in the latest style as money allowed.',
  materials: ['stuccoed brick (1839)', 'pressed red brick', 'brownstone trim', 'slate in coloured bands', 'cast-iron cresting', 'painted timber'],
  lookFor: [
    { label: 'The old portico', note: 'The Ionic portico of 1839 is kept as the main entrance, so the enlarged courthouse still has a Greek temple at its centre.', at: [COLS[4], 7, COL_Z + 0.6] },
    { label: 'Mansard roof', note: 'A steep roof with a flat top, broken by dormer windows, gives a full extra storey under the slates. Bands of differently coloured slate run round it.', at: [WING.x1 - 1, WING.top + 2.6, WING.z1 - 0.2] },
    { label: 'Clock tower', note: 'A brick tower with four dials replaces the cupola: in an age of railroad timetables the courthouse clock set the town’s time.', at: [0, (TOWER.belfry + TOWER.clock) / 2 + 1.5, CUPOLA_Z + TOWER.w / 2 + 0.3] },
    { label: 'Iron cresting', note: 'A cast-iron railing of spikes and finials runs along the top of each roof, a mass-produced ornament bought from a foundry catalogue.', at: [-(WING.x0 + WING.x1) / 2, WING.top + 0.6 + WING.roof + 0.4, WING.z1 - 0.8] },
    { label: 'Arched window hoods', note: 'Brownstone hoods over tall two-over-two windows: by 1871 big panes of glass were cheap enough for the small panes to go.', at: [-(WING.x1 - 2.4), PODIUM + 4.3, WING.z1 + 0.2] },
  ],
  modelledOn:
    'No single building. The kept older courthouse enlarged with new wings follows the story of the old Lehigh County Courthouse in Allentown (begun 1814, enlarged in 1864 in the Italianate manner and again in 1880 to 1881 and 1914 to 1916), though its forms differ; the mansard wings and clock tower are generic Second Empire',
  influences: ['mansard'],
  build(b) {
    courthouseCore(b);
    victorianWings(b);
    clockTower(b);
  },
};
