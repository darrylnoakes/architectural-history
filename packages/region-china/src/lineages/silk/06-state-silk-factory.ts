import type { BuildingDef } from '@ah/kit';
import { FACTORY, stateFactory } from './shared';

/*
 * A state silk factory of the work-unit years, 1958 (stands alone, 50 × 40): saw-tooth weaving sheds
 * lit from the north, a three-storey office block, a water tower, bicycle sheds and a compound wall
 * entered through a gate under a slogan and a red star. The same compound becomes the creative park
 * of 2012 (`stateFactory(b, true)`).
 */

const { SHED, OFFICE, TOWER, WALL } = FACTORY;

export const stateSilkFactory: BuildingDef = {
  id: 'state-silk-factory',
  name: 'State silk factory',
  style: 'Mao era, industrial',
  date: '1958',
  summary:
    'In the 1950s the private filatures and weaving shops were merged into state and collective factories, and new ones were built outside the old town: each a work unit (danwei) that employed, housed, fed and schooled its workers and kept their records, behind a wall with one gate. ' +
    'The weaving sheds are single-storey halls under saw-tooth roofs whose glazed faces look north, so the looms have an even light without the glare and heat of the sun. ' +
    'The office block, the water tower and the gate under a slogan and a red star are of the same plain brick and cement render, built in the year of the Great Leap Forward, when output was to be multiplied.',
  materials: ['brick', 'cement render', 'reinforced concrete', 'steel-framed windows', 'glass'],
  modelledOn: 'Generic. Saw-tooth weaving sheds of this kind were built in textile mills all over China in the 1950s, many to Soviet or East European standard designs',
  influences: ['soviet-model'],
  lookFor: [
    { label: 'Saw-tooth roof', note: 'A row of ridges, each with an upright glazed face toward the north and a solid slope toward the south: even daylight for the looms without direct sun.', at: [SHED.x1, SHED.H + 2.4, SHED.z0 + 2.2] },
    { label: 'Slogan gate', note: 'The work unit’s only entrance, under a red board with a slogan in white and a red star; the gatekeeper checked everyone in and out.', at: [0, 5.2, WALL.zf + 0.4] },
    { label: 'Water tower', note: 'A concrete shaft carrying a tank, for drinking water, fire fighting and the humidifiers that kept the weaving sheds damp enough for silk.', at: [TOWER.x, 20, TOWER.z + 3.2] },
    { label: 'Office block', note: 'Three storeys of brick under a flat roof, where the factory’s managers and its Party committee sat.', at: [OFFICE.x, 9.5, OFFICE.z + OFFICE.D / 2 + 0.5] },
    { label: 'Bicycle shed', note: 'Rows of black bicycles under a lean-to by the gate: most workers lived in the factory’s own housing nearby and rode in.', at: [14, 1.4, WALL.zf - 1.4] },
  ],
  build(b) {
    stateFactory(b, false);
  },
};
