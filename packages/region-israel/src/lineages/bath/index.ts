import type { Lineage } from '@ah/kit';
import { quake749 } from '../../ends';
import { romanBath } from './01-roman-bath';
import { hammam } from './02-hammam';
import { cinema } from './03-cinema';
import { cultureHouse } from './04-culture-house';
import { sportsCentre } from './05-sports-centre';

const lineage: Lineage = {
  id: 'bath',
  kind: 'culture',
  name: 'Bath, Cinema and Culture Hall',
  role: 'Where the town went to wash, meet and be entertained.',
  plotSize: [28, 32],
  // the last three are different buildings on their own plots: see the planner's note
  stages: [
    { from: 230, builtUntil: 320, end: quake749, def: romanBath },
    { from: 1330, builtUntil: 1750, def: hammam },
    { from: 1934, builtUntil: 1956, def: cinema },
    { from: 1958, builtUntil: 1975, def: cultureHouse },
    { from: 1992, def: sportsCentre },
  ],
};

export default lineage;
