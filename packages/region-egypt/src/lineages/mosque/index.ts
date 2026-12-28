import { P, type Lineage } from '@ah/kit';
import { renewedBy } from '../../ends';
import { palmMosque } from './01-palm-mosque';
import { minaretMosque } from './02-minaret-mosque';
import { madrasa } from './03-madrasa';
import { mamlukMosque } from './04-mamluk-mosque';
import { saintShrine } from './05-saint-shrine';
import { stateMosque } from './06-state-mosque';
import { cornerMosque } from './07-corner-mosque';

/*
 * Four places share this lineage. The Friday mosque is one building on one plot: 01, 02 and 04 (the
 * last two share court, arcades and minaret). The saint's shrine 05 becomes the state mosque 06 round
 * the same tomb chamber. The madrasa 03 and the corner mosque 07 stand on ground of their own.
 */
const lineage: Lineage = {
  id: 'mosque',
  kind: 'worship',
  name: 'Mosque, Madrasa and Shrine',
  role: 'The Friday mosque, begun with palm trunks and old columns and enlarged under later dynasties, with the law school, the saint’s tomb and the prayer room under the flats.',
  plotSize: [36, 46],
  ground: P.desertSand,
  stages: [
    { from: 680, builtUntil: 900, end: renewedBy(1085), def: palmMosque },
    { from: 1085, builtUntil: 1200, def: minaretMosque },
    {
      from: 1310,
      builtUntil: 1345,
      end: {
        year: 1600,
        fate: 'ruin',
        note: 'By about 1600 the school’s endowment had long been lost and its halls had fallen in; people took the stone and brick for their houses. The year is a convention. None of the schools of medieval Qus is standing.',
      },
      def: madrasa,
    },
    { from: 1335, builtUntil: 1400, def: mamlukMosque },
    { from: 1760, builtUntil: 1850, end: renewedBy(1948), def: saintShrine },
    { from: 1948, builtUntil: 1975, def: stateMosque },
    { from: 1995, def: cornerMosque },
  ],
};

export default lineage;
