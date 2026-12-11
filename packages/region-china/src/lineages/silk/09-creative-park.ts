import type { BuildingDef } from '@ah/kit';
import { FACTORY, stateFactory } from './shared';

/*
 * The state factory of 1958 reused as a creative park, 2012 (the same model, `stateFactory(b, true)`):
 * the sheds painted and their gable ends glazed, glass shopfronts along their south side for cafés and
 * studios, café tables in the yard, shared bicycles in the old bicycle shed, the slogan gate kept.
 */

const { SHED, TOWER, WALL } = FACTORY;

export const creativePark: BuildingDef = {
  id: 'creative-park',
  name: 'Creative park',
  style: 'Contemporary reuse of a 1950s factory',
  date: '2012',
  summary:
    'When the state silk industry shrank in the 1990s and 2000s, its factories closed or moved out to the industrial parks, and the old compounds, now near the middle of a much bigger city, were turned into “creative industry parks” of design studios, galleries, offices and cafés. ' +
    'The saw-tooth sheds suit studios well: high, open and evenly lit. Their walls are painted, their gable ends opened up with glass, and shopfronts let into their south side. ' +
    'The slogan gate and the red star are kept as decoration, and the factory is now remembered as heritage rather than work.',
  materials: ['the 1958 brick and concrete', 'new glazing in steel frames', 'paint', 'timber decking'],
  modelledOn:
    'Generic. Former textile mills reused in this way include M50 on Moganshan Road, Shanghai, and many smaller parks in the cities of Jiangnan',
  lookFor: [
    { label: 'Glazed gable ends', note: 'The ends of the saw-tooth sheds have been opened up with big panes of glass, so the old structure shows from outside.', at: [SHED.x1 + 0.2, 4.5, (SHED.z0 + SHED.z1) / 2] },
    { label: 'Saw-tooth roof', note: 'The north-light roof of the weaving sheds, kept: its even light suits studios and galleries as well as it suited looms.', at: [SHED.x0 + 4, SHED.H + 2.4, SHED.z0 + 2.2] },
    { label: 'Café shopfronts', note: 'Glass fronts and thin steel canopies let into the south side of the sheds for cafés and shops.', at: [8.5, 2.5, SHED.z1 + 0.6] },
    { label: 'Slogan gate', note: 'The gate of the work unit, kept with its slogan board and red star as a reminder of what the place was.', at: [0, 5.2, WALL.zf + 0.4] },
    { label: 'Water tower', note: 'The factory’s water tower, no longer used, kept as a landmark of the park.', at: [TOWER.x, 20, TOWER.z + 3.2] },
  ],
  build(b) {
    stateFactory(b, true);
  },
};
