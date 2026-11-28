import type { BuildingDef } from '@ah/kit';
import { G, RX, X0, X1, ZF, buildSaloon } from './04-corner-saloon';

export const brewpub: BuildingDef = {
  id: 'brewpub',
  name: 'Brewpub',
  style: 'Restoration and reuse',
  date: '2013',
  summary:
    'The corner saloon of 1895 is pouring beer again, now brewed on the spot. After the mills closed it stood empty for years above a boarded front; then historic tax credits and the craft-beer boom made it worth restoring. ' +
    'The brick has been cleaned and repointed, the cornice and turret repaired, and the windows of the old barroom opened up so that people on the sidewalk can watch the brewing in the stainless-steel tanks behind them. ' +
    'Many small breweries reopened after Repeal, but by the 1970s nearly all had closed or been bought up; in the 1980s the law again let a brewery sell its own beer at its own bar, and old saloons like this one make natural homes for them. The yard is now a beer garden under strings of lights.',
  materials: ['cleaned red brick', 'restored cast iron', 'stainless steel', 'brick pavers'],
  lookFor: [
    { label: 'Brewing tanks', note: 'Stainless-steel fermenters behind the opened-up front windows, put on show to the street.', at: [0.3, 2.6, ZF - 0.4] },
    { label: 'Beer garden', note: 'The old yard paved, with picnic tables under festoon lights strung from the wall.', at: [-7.6, 3.6, 6.4] },
    { label: 'Grain silo', note: 'A steel bin for malted barley, the one piece of brewery plant too big to go indoors.', at: [-4.6, 5.4, -8.8] },
    { label: 'Painted wall sign', note: 'A new sign painted on the party wall with the brewer’s star, the old emblem of the brewing trade.', at: [X0 - 0.2, G + 2.4, 2.0] },
    { label: 'Restored front', note: 'The cast-iron front, cornice and turret of 1895 repaired rather than replaced.', at: [(RX + X1) / 2, G - 0.4, ZF + 0.3] },
  ],
  influences: ['preservation'],
  build(b) {
    buildSaloon(b, true);
  },
};
