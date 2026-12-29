import type { Lineage } from '@ah/kit';
import { babylon586, quake1068, renewedBy, revolt135 } from '../../ends';
import { rockWinepress } from './01-rock-winepress';
import { oilWorks } from './02-oil-works';
import { undergroundPress } from './03-underground-press';
import { wineFactory } from './04-wine-factory';
import { dyeWorks } from './05-dye-works';
import { soapWorks } from './06-soap-works';
import { colonyWinery } from './07-colony-winery';
import { factory } from './08-factory';

const lineage: Lineage = {
  id: 'works',
  kind: 'work',
  name: 'Press, Soap Works and Factory',
  role: 'What the town made from its olives, its grapes and its chalk, and what its factories make now.',
  plotSize: [30, 34],
  stages: [
    { from: -3300, end: renewedBy(-680), def: rockWinepress },
    { from: -680, end: babylon586, def: oilWorks },
    { from: -200, end: revolt135, def: undergroundPress },
    {
      from: 480,
      end: {
        year: 700,
        fate: 'ruin',
        note:
          'In the seventh century the overseas trade in the wine of Gaza and Ashkelon came to an end. The usual explanation is that the Persian occupation of 614 to 628 and the Arab conquest of the 630s cut the country off from its markets in Constantinople and the West; some scholars see the decline beginning in the sixth century. Large presses went out of use one by one. Wine went on being made for local Christians and Jews in smaller presses. The year is a convention.',
      },
      def: wineFactory,
    },
    { from: 780, end: quake1068, def: dyeWorks },
    { from: 1750, builtUntil: 1900, def: soapWorks },
    { from: 1890, builtUntil: 1910, def: colonyWinery },
    { from: 1955, builtUntil: 1975, def: factory },
  ],
};

export default lineage;
